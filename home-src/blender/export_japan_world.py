#!/usr/bin/env python3
"""Master Exporter & 4-Angle Cycles CPU Verification Renderer for the Japanese Sanctuary.

Orchestrates the two modular Blender 5.3 world builders (`build_japan_landmarks` and
`build_japan_terrain`) under the 7 canonical Empty groups:
  `Japan_Static`, `Japan_Foliage`, `Japan_Emissive`, `Japan_Water`,
  `Japan_Dynamic`, `Col_Japan_Floors`, `Col_Japan_Blockers`

Pipeline stages:
  1. Build clean empty factory scene + force Cycles CPU + OIDN + AgX (never Metal).
  2. Create the 7 canonical root Empty groups at (0, 0, 0) and invoke
     `build_japan_landmarks(layout, groups)` and `build_japan_terrain(layout, groups)`.
  3. Validate all 7 groups, all 8 interactive `Prop_*` world pivots, animated pivots
     (`Shishi_Arm_Pivot`, `Shrine_Suzu_Pivot`), `Koi_Fish_0..4`, `Collectible_Crane_0..7`,
     water planes (`Japan_Koi_Pond_Water`, `Japan_Onsen_Water`), and colliders.
  4. Ensure ALL opaque non-glass materials have zero `Coat Weight`, zero `Sheen Weight`,
     and default `Specular IOR Level` (0.5) so glTF emits lean `MeshStandardMaterial`s.
  5. Apply subtle linear vertex-color ambient grounding / height tinting on uncolored
     static ground/plinth/architecture meshes without altering Koi, foliage, or emissives.
  6. Save editable `home-src/blender/japan_sanctuary.blend` and export
     `home-src/blender/japan_sanctuary_raw.glb` (`export_yup=True`, `export_apply=True`,
     `export_normals=True`, `export_texcoords=True`, `export_attributes=True`).
  7. Unless `--skip-renders`, mount a temporary dark translucent cabin cutout proxy
     at Three.js `X[-4.4..4.4], Y[0..6], Z[-3.2..2.2]` (removed cleanly afterward),
     build a Kyoto-dusk Cycles lighting rig, and render 4 headless CPU verification PNGs:
       - `jp_01_aerial_overview.png`
       - `jp_02_torii_vending_jizo.png`
       - `jp_03_koi_bridge_tea_zen.png`
       - `jp_04_shrine_onsen_bamboo.png`

Usage:
    /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \\
        --python home-src/blender/export_japan_world.py -- \\
        [--skip-renders] [--renders-dir home-src/blender/renders_tmp] [--samples 36]
"""

from __future__ import annotations

import argparse
import json
import math
import re
import struct
import sys
import time
from pathlib import Path
from typing import Any, Iterable

# Ensure sibling builder modules in `home-src/blender/` are importable.
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

HOME_SRC_DIR = SCRIPT_DIR.parent
DEFAULT_LAYOUT_PATH = SCRIPT_DIR / "japan_layout.json"
DEFAULT_CAMERAS_POIS_PATH = SCRIPT_DIR / "cameras_pois_manifest.json"
DEFAULT_BLEND_PATH = SCRIPT_DIR / "japan_sanctuary.blend"
DEFAULT_GLB_PATH = SCRIPT_DIR / "japan_sanctuary_raw.glb"
DEFAULT_RENDERS_DIR = SCRIPT_DIR / "renders_tmp"
DEFAULT_LIGHTMAP_WEBP = HOME_SRC_DIR / "public" / "textures" / "japan_lightmap.webp"
DEFAULT_LIGHTMAP_MOBILE_WEBP = HOME_SRC_DIR / "public" / "textures" / "japan_lightmap_mobile.webp"

CAMERAS_POIS_GROUP_NAME = "Japan_Cameras_POIs"

REQUIRED_SEAMLESS_PBR_MATERIALS: tuple[str, ...] = (
    "Mat_JP_Moss_Ground",
    "Mat_JP_Granite_Stone",
    "Mat_JP_Granite_Dark",
    "Mat_JP_Vermilion_Lacquer",
    "Mat_JP_Cedar_Timber",
    "Mat_JP_Cedar_Dark_Tex",
    "Mat_JP_Kawara_Roof",
    "Mat_JP_Bamboo_Stalk",
)
REQUIRED_ATLAS_MATERIALS: tuple[str, ...] = (
    "Mat_JP_Detail_Atlas",
    "Mat_JP_Detail_Emissive",
    "Mat_JP_Sanctuary_Art",
)
STATIC_BAKED_PBR_MATERIALS: frozenset[str] = frozenset(
    (
        *REQUIRED_SEAMLESS_PBR_MATERIALS,
        "Mat_JP_Detail_Atlas",
        "Mat_JP_Sanctuary_Art",
    )
)

CANONICAL_JAPAN_GROUPS: tuple[str, ...] = (
    "Japan_Static",
    "Japan_Foliage",
    "Japan_Emissive",
    "Japan_Water",
    "Japan_Dynamic",
    "Col_Japan_Floors",
    "Col_Japan_Blockers",
)

EXPECTED_JAPAN_PROP_PIVOTS: dict[str, tuple[float, float, float]] = {
    "Prop_Torii_Gate": (-4.2, 0.0, 12.2),
    "Prop_Vending_Machine": (3.4, 0.0, 10.6),
    "Prop_Jizo_Shrine": (-11.8, 0.0, 10.2),
    "Prop_Tea_Pavilion": (13.4, 0.0, 5.2),
    "Prop_Shishi_Odoshi": (12.0, 0.0, -2.4),
    "Prop_Inari_Shrine": (12.2, 0.60, -12.4),
    "Prop_Ema_Board": (8.6, 0.60, -10.8),
    "Prop_Onsen_Pool": (-12.6, 0.0, -10.8),
}

REQUIRED_LANDMARK_ANIMATED_PIVOTS: tuple[str, ...] = (
    "Shishi_Arm_Pivot",
    "Shrine_Suzu_Pivot",
)

DETAIL_LIVE_PIVOT_BINDINGS: tuple[tuple[str, str], ...] = (
    ("Furin_WindChime_Pivot", "Detail_10_Tea_Furin"),
    ("Ukibune_Sake_Tray_Pivot", "Detail_17_Floating_Sake_Tray"),
)

REQUIRED_ANIMATED_PIVOTS: tuple[str, ...] = (
    *REQUIRED_LANDMARK_ANIMATED_PIVOTS,
    *(pivot for pivot, _mesh in DETAIL_LIVE_PIVOT_BINDINGS),
)

REQUIRED_KOI_NAMES: tuple[str, ...] = tuple(f"Koi_Fish_{i}" for i in range(5))
OPTIONAL_CRANE_NAMES: tuple[str, ...] = tuple(f"Collectible_Crane_{i}" for i in range(8))
REQUIRED_WATER_NAMES: tuple[str, ...] = ("Japan_Koi_Pond_Water", "Japan_Onsen_Water")

DEFAULT_LANTERN_GLOW_POSITIONS: tuple[tuple[str, tuple[float, float, float], float, tuple[float, float, float]], ...] = (
    ("Torii_L", (-6.4, 1.45, 12.8), 55.0, (1.0, 0.50, 0.16)),
    ("Torii_R", (-2.0, 1.45, 12.8), 55.0, (1.0, 0.50, 0.16)),
    ("Path_0", (-1.2, 1.05, 9.4), 38.0, (1.0, 0.54, 0.20)),
    ("Path_1", (6.4, 1.05, 8.8), 38.0, (1.0, 0.54, 0.20)),
    ("Path_2", (9.2, 1.05, 0.6), 38.0, (1.0, 0.54, 0.20)),
    ("Path_3", (11.0, 1.65, -8.8), 42.0, (1.0, 0.54, 0.20)),
    ("Path_4", (13.4, 1.65, -8.8), 42.0, (1.0, 0.54, 0.20)),
    ("Path_5", (-9.8, 1.05, 2.0), 38.0, (1.0, 0.54, 0.20)),
    ("Path_6", (-10.4, 1.05, -7.8), 38.0, (1.0, 0.54, 0.20)),
    ("Path_7", (-14.6, 1.05, -9.8), 45.0, (1.0, 0.54, 0.20)),
    ("Vending", (3.1, 1.25, 11.2), 68.0, (0.95, 0.88, 0.72)),
    ("Chochin", (13.4, 2.35, 5.2), 65.0, (1.0, 0.48, 0.16)),
    ("Inari_L", (10.8, 2.1, -11.6), 55.0, (1.0, 0.50, 0.16)),
    ("Inari_R", (13.6, 2.1, -11.6), 55.0, (1.0, 0.50, 0.16)),
    ("Jizo", (-11.0, 1.1, 10.8), 42.0, (1.0, 0.54, 0.20)),
    ("Onsen_Glow", (-12.6, 0.35, -10.8), 52.0, (0.42, 0.90, 0.85)),
)

_EMISSIVE_RE = re.compile(r"(?:^|[_\-\s])(?:emissive|lantern|chochin|vending[_\-\s]?display|crane)(?:$|[_\-\s\d])")
_GLASS_RE = re.compile(r"(?:^|[_\-\s])(?:glass|glazing|window[_\-\s]?pane)(?:$|[_\-\s\d])")
_WATER_RE = re.compile(r"(?:^|[_\-\s])water(?:$|[_\-\s\d])")
_MIRROR_RE = re.compile(r"mirror[_\-\s]?reflective")
_FOLIAGE_MAT_RE = re.compile(
    r"(?:sakura|maple|bamboo[_\-\s]?leaf|foliage|atlas|sanctuary[_\-\s]?art|blossom|bloom|fern|lotus)",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# CLI Parsing
# ---------------------------------------------------------------------------


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    """Parse CLI arguments after `--` when invoked from Blender, or directly."""
    if argv is None:
        raw = sys.argv[1:]
        if "--" in raw:
            raw = raw[raw.index("--") + 1 :]
        elif sys.argv and Path(sys.argv[0]).name.lower().startswith("blender"):
            raw = []
    else:
        raw = list(argv)

    parser = argparse.ArgumentParser(
        description=(
            "Build the 36m x 34m Japanese Sanctuary scene, sanitize PBR materials, "
            "apply subtle vertex-color ambient grounding, save .blend, export raw .glb, "
            "and optionally render 4 headless Cycles CPU verification PNGs."
        )
    )
    parser.add_argument(
        "--skip-renders",
        action="store_true",
        help="Skip rendering the 4 headless Cycles CPU verification PNGs.",
    )
    parser.add_argument(
        "--skip-grounding",
        action="store_true",
        help="Skip applying subtle linear vertex-color ambient grounding.",
    )
    parser.add_argument(
        "--skip-details",
        action="store_true",
        help="Skip dynamic discovery & build of modular detail_01..detail_22 packs.",
    )
    parser.add_argument(
        "--skip-bake",
        action="store_true",
        help="Skip Cycles 2K UV2 lightmap baking (still packs unified UVMap_Light).",
    )
    parser.add_argument(
        "--bake-samples",
        type=int,
        default=48,
        help="Cycles CPU samples per lightmap bake pass (default: 48).",
    )
    parser.add_argument(
        "--bake-res",
        type=int,
        default=2048,
        help="Desktop Cycles lightmap resolution in pixels (default: 2048).",
    )
    parser.add_argument(
        "--lightmap-out",
        type=Path,
        default=DEFAULT_LIGHTMAP_WEBP,
        help="Output path for Desktop 2K RGB WebP lightmap.",
    )
    parser.add_argument(
        "--lightmap-mobile-out",
        type=Path,
        default=DEFAULT_LIGHTMAP_MOBILE_WEBP,
        help="Output path for Mobile 1K RGB WebP lightmap.",
    )
    parser.add_argument(
        "--samples",
        type=int,
        default=36,
        help="Cycles CPU samples per verification PNG (default: 36).",
    )
    parser.add_argument(
        "--render-width",
        type=int,
        default=1280,
        help="Verification render width in pixels (default: 1280).",
    )
    parser.add_argument(
        "--render-height",
        type=int,
        default=800,
        help="Verification render height in pixels (default: 800).",
    )
    parser.add_argument(
        "--layout",
        type=Path,
        default=DEFAULT_LAYOUT_PATH,
        help="Path to japan_layout.json (default: home-src/blender/japan_layout.json).",
    )
    parser.add_argument(
        "--cameras-pois",
        type=Path,
        default=DEFAULT_CAMERAS_POIS_PATH,
        help="Path to cameras_pois_manifest.json (default: home-src/blender/cameras_pois_manifest.json).",
    )
    parser.add_argument(
        "--blend-out",
        type=Path,
        default=DEFAULT_BLEND_PATH,
        help="Output path for editable .blend (default: home-src/blender/japan_sanctuary.blend).",
    )
    parser.add_argument(
        "--glb-out",
        type=Path,
        default=DEFAULT_GLB_PATH,
        help="Output path for raw .glb (default: home-src/blender/japan_sanctuary_raw.glb).",
    )
    parser.add_argument(
        "--renders-dir",
        type=Path,
        default=DEFAULT_RENDERS_DIR,
        help="Output directory for the Cycles verification PNGs.",
    )
    parser.add_argument(
        "--camera-preset",
        choices=("enrichment", "closeup", "overview", "all"),
        default="enrichment",
        help="Verification camera preset: enrichment (en_01..04), closeup (cy_01..04), overview (jp_01..04), or all.",
    )

    args = parser.parse_args(raw)
    args.samples = max(1, int(args.samples))
    args.bake_samples = max(4, int(args.bake_samples))
    args.bake_res = max(256, int(args.bake_res))
    args.render_width = max(64, int(args.render_width))
    args.render_height = max(64, int(args.render_height))
    return args


# ---------------------------------------------------------------------------
# Coordinate & Color Helpers
# ---------------------------------------------------------------------------


def three_to_blender(pos: Iterable[float]) -> tuple[float, float, float]:
    """Map canonical Three.js (+X right, +Y up, +Z front) -> Blender (x, -z, y)."""
    x, y, z = (float(v) for v in pos)
    return (x, -z, y)


def blender_to_three(pos: Iterable[float]) -> tuple[float, float, float]:
    """Map Blender (+X right, +Z up, -Y front) -> Three.js (x, z, -y)."""
    x, y, z = (float(v) for v in pos)
    return (x, z, -y)


def srgb_to_linear(c: float) -> float:
    """Convert an sRGB [0, 1] channel to linear Rec.709."""
    c = max(0.0, min(1.0, float(c)))
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgb(hex_color: str) -> tuple[float, float, float]:
    """Convert `#rrggbb` hex string to linear RGB tuple."""
    h = hex_color.strip().lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Invalid hex color: {hex_color!r}")
    return (
        srgb_to_linear(int(h[0:2], 16) / 255.0),
        srgb_to_linear(int(h[2:4], 16) / 255.0),
        srgb_to_linear(int(h[4:6], 16) / 255.0),
    )


# ---------------------------------------------------------------------------
# Blender 5.3 Safe Helpers & Cycles CPU Configuration
# ---------------------------------------------------------------------------


def ensure_material_nodes(mat: Any) -> Any:
    """Safely access a material's node_tree without triggering Blender 5.3+ warnings."""
    if mat.node_tree is None:
        mat.use_nodes = True
    return mat.node_tree


def ensure_world_nodes(world: Any) -> Any:
    """Safely access a world's node_tree without triggering Blender 5.3+ warnings."""
    if world.node_tree is None:
        world.use_nodes = True
    return world.node_tree


def configure_cycles_cpu(scene: Any, samples: int, exposure: float = -0.05) -> None:
    """Force Cycles CPU + OpenImageDenoise + AgX (NEVER Metal headlessly on macOS)."""
    import bpy

    scene.render.engine = "CYCLES"

    cycles_addon = bpy.context.preferences.addons.get("cycles")
    if cycles_addon is not None:
        prefs = cycles_addon.preferences
        prefs.compute_device_type = "NONE"
        try:
            prefs.get_devices()
        except Exception:
            pass
        for dev in getattr(prefs, "devices", []):
            dev.use = getattr(dev, "type", "") == "CPU"

    scene.cycles.device = "CPU"
    scene.cycles.samples = int(samples)
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    try:
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    except Exception:
        pass
    try:
        scene.cycles.denoising_prefilter = "ACCURATE"
    except Exception:
        pass

    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.transparent_max_bounces = 16
    scene.cycles.volume_bounces = 0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.sample_clamp_direct = 14.0
    scene.cycles.sample_clamp_indirect = 7.0

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = float(exposure)
    scene.view_settings.gamma = 1.0


# ---------------------------------------------------------------------------
# Hierarchy, Material Classification & Validation
# ---------------------------------------------------------------------------


def create_canonical_groups(scene: Any) -> dict[str, Any]:
    """Create the 7 canonical Japanese Sanctuary root Empty groups at (0, 0, 0)."""
    import bpy

    groups: dict[str, Any] = {}
    for name in CANONICAL_JAPAN_GROUPS:
        empty = bpy.data.objects.new(name, None)
        empty.location = (0.0, 0.0, 0.0)
        empty.rotation_euler = (0.0, 0.0, 0.0)
        empty.scale = (1.0, 1.0, 1.0)
        empty.empty_display_type = "PLAIN_AXES"
        empty.empty_display_size = 0.45
        scene.collection.objects.link(empty)
        groups[name] = empty
    return groups


def load_cameras_pois_manifest(manifest_path: Path) -> dict[str, Any]:
    """Load canonical 6 story chapters + 6 Japanese sanctuary POIs from `cameras_pois_manifest.json`."""
    if not manifest_path.is_file():
        raise FileNotFoundError(
            f"Required cameras/POIs manifest not found: {manifest_path}"
        )
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    chapters = data.get("chapters")
    pois = data.get("pois")
    if not isinstance(chapters, list) or len(chapters) != 6:
        raise RuntimeError(
            f"Manifest {manifest_path} must define exactly 6 story chapters (got {len(chapters) if isinstance(chapters, list) else type(chapters).__name__})."
        )
    if not isinstance(pois, list) or len(pois) != 6:
        raise RuntimeError(
            f"Manifest {manifest_path} must define exactly 6 sanctuary POIs (got {len(pois) if isinstance(pois, list) else type(pois).__name__})."
        )
    return data


def build_cameras_and_pois_anchors(scene: Any, manifest: dict[str, Any]) -> dict[str, Any]:
    """Create root Empty `Japan_Cameras_POIs` and spawn 18 Empty anchor children with glTF `extras`.

    Spawns:
      - 6 `Cam_Story_00..05` Empties (`chapterId`, `fov`, `targetNode`, `splineAnchorIndex`, ...)
      - 6 `Cam_Target_00..05` Empties (`chapterId`, `cameraNode`, ...)
      - 6 `POI_01_Torii..POI_06_Onsen` Empties (`poiId`, `chapterId`, `halfExtents`, `fov`, `propNodeName`)
    """
    import bpy
    from mathutils import Matrix

    root_name = str(manifest.get("rootGroupName") or CAMERAS_POIS_GROUP_NAME)
    root = bpy.data.objects.new(root_name, None)
    root.location = (0.0, 0.0, 0.0)
    root.rotation_euler = (0.0, 0.0, 0.0)
    root.scale = (1.0, 1.0, 1.0)
    root.empty_display_type = "PLAIN_AXES"
    root.empty_display_size = 0.45
    scene.collection.objects.link(root)

    spawned_cameras: list[str] = []
    spawned_targets: list[str] = []
    spawned_pois: list[str] = []

    def _spawn_empty(
        name: str,
        pos_three: Iterable[float],
        display_type: str,
        display_size: float,
    ) -> Any:
        obj = bpy.data.objects.new(name, None)
        obj.location = three_to_blender(pos_three)
        obj.rotation_euler = (0.0, 0.0, 0.0)
        obj.scale = (1.0, 1.0, 1.0)
        obj.empty_display_type = display_type
        obj.empty_display_size = display_size
        scene.collection.objects.link(obj)
        obj.parent = root
        obj.matrix_parent_inverse = Matrix.Identity(4)
        return obj

    for ch in manifest["chapters"]:
        chapter_id = str(ch["chapterId"])
        cam_name = str(ch["cameraNode"])
        tgt_name = str(ch["targetNode"])
        fov = float(ch["fov"])

        cam_obj = _spawn_empty(cam_name, ch["pos"], "SINGLE_ARROW", 0.55)
        cam_obj["chapterId"] = chapter_id
        cam_obj["fov"] = fov
        spawned_cameras.append(cam_name)

        tgt_obj = _spawn_empty(tgt_name, ch["target"], "SPHERE", 0.25)
        tgt_obj["chapterId"] = chapter_id
        spawned_targets.append(tgt_name)

    for poi in manifest["pois"]:
        poi_name = str(poi["nodeName"])
        poi_obj = _spawn_empty(poi_name, poi["position"], "CUBE", 0.40)
        poi_obj["poiId"] = str(poi["poiId"])
        poi_obj["chapterId"] = str(poi["chapterId"])
        poi_obj["halfExtents"] = [float(v) for v in poi["halfExtents"]]
        poi_obj["fov"] = float(poi["fov"])
        spawned_pois.append(poi_name)

    total_children = len(spawned_cameras) + len(spawned_targets) + len(spawned_pois)

    print(
        f"\n[Anchors] Spawned `{root_name}` with {total_children} Empty children "
        f"({len(spawned_cameras)} Cam_Story + {len(spawned_targets)} Cam_Target + {len(spawned_pois)} POI)."
    )
    return {
        "root": root,
        "root_name": root_name,
        "cameras": spawned_cameras,
        "targets": spawned_targets,
        "pois": spawned_pois,
        "count": total_children,
    }


def extract_cached_uv2_from_blend(blend_path: Path) -> dict[str, tuple[int, int, int, Any]]:
    """Snapshot baked `UVMap_Light` float32 arrays from an existing `.blend` before `--skip-bake` rebuild.

    Blender 5.3's `bpy.ops.uv.pack_islands(..., shape_method='CONCAVE')` is multithreaded and
    can permute island positions across runs. Preserving the exact baked `UVMap_Light` on
    `--skip-bake` runs keeps every mesh 100% pixel-aligned with the existing Cycles lightmap WebP
    whenever mesh topology is unchanged.
    """
    import bpy
    import numpy as np

    if not blend_path.is_file():
        return {}
    cached: dict[str, tuple[int, int, int, Any]] = {}
    try:
        bpy.ops.wm.open_mainfile(filepath=str(blend_path))
        for obj in bpy.data.objects:
            if obj.type != "MESH" or obj.data is None:
                continue
            uv2 = obj.data.uv_layers.get("UVMap_Light")
            if uv2 is None or len(uv2.data) == 0:
                continue
            arr = np.empty(len(uv2.data) * 2, dtype=np.float32)
            uv2.data.foreach_get("uv", arr)
            cached[obj.name] = (
                len(obj.data.vertices),
                len(obj.data.polygons),
                len(obj.data.loops),
                arr,
            )
    except Exception as exc:
        print(f"[UV2-Preserve] Could not read existing `{blend_path}` ({exc}); will use fresh pack.")
        return {}
    return cached


def restore_cached_uv2_into_scene(cached_uv2: dict[str, tuple[int, int, int, Any]]) -> dict[str, int]:
    """Restore cached `UVMap_Light` arrays if 100% of baked UV2 meshes match topology cleanly."""
    import bpy

    if not cached_uv2:
        return {"restored": 0, "total": 0}

    live_uv2_objs = [
        o
        for o in bpy.data.objects
        if o.type == "MESH" and o.data is not None and o.data.uv_layers.get("UVMap_Light") is not None
    ]
    if len(live_uv2_objs) != len(cached_uv2):
        print(
            f"[UV2-Preserve] Mesh count changed ({len(cached_uv2)} -> {len(live_uv2_objs)}); keeping fresh UV2 pack."
        )
        return {"restored": 0, "total": len(live_uv2_objs)}

    for obj in live_uv2_objs:
        entry = cached_uv2.get(obj.name)
        if entry is None:
            print(f"[UV2-Preserve] Mesh `{obj.name}` not in cached blend; keeping fresh UV2 pack.")
            return {"restored": 0, "total": len(live_uv2_objs)}
        nv, npoly, nloop, _arr = entry
        if (len(obj.data.vertices), len(obj.data.polygons), len(obj.data.loops)) != (nv, npoly, nloop):
            print(
                f"[UV2-Preserve] Topology changed on `{obj.name}`; keeping fresh UV2 pack."
            )
            return {"restored": 0, "total": len(live_uv2_objs)}

    restored = 0
    for obj in live_uv2_objs:
        _nv, _npoly, _nloop, arr = cached_uv2[obj.name]
        uvs = obj.data.uv_layers
        uv2 = uvs["UVMap_Light"]
        uv2.data.foreach_set("uv", arr)
        uvs.active = uvs[0]
        uvs[0].active_render = True
        obj.data.update()
        restored += 1

    print(
        f"[UV2-Preserve] Restored exact baked `UVMap_Light` across {restored}/{len(live_uv2_objs)} meshes "
        f"(100% pixel-aligned with existing Cycles lightmap WebPs)."
    )
    return {"restored": restored, "total": len(live_uv2_objs)}


def reattach_live_detail_pivots(groups: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """Re-parent live animated detail meshes under their `Japan_Dynamic` Empty pivots after UV2 packing.

    `details/__init__.py` reparents detail meshes to `Japan_Static` during detail QA so Cycles
    `bake_japan_lightmap` packs 100% pixel-identical `UVMap_Light` (`TEXCOORD_1`) matching the
    existing lightmap WebPs. Immediately after UV2 packing/baking, this step cleanly restores:
      - `Japan_Dynamic -> Furin_WindChime_Pivot -> Detail_10_Tea_Furin` (local `(0,0,0)`)
      - `Japan_Dynamic -> Ukibune_Sake_Tray_Pivot -> Detail_17_Floating_Sake_Tray` (local `(0,0,0)`)
    while asserting zero world-transform drift and exact local pivot centering.
    """
    import bpy
    from mathutils import Euler, Matrix, Vector

    bpy.context.view_layer.update()
    dynamic_grp = groups.get("Japan_Dynamic") or bpy.data.objects.get("Japan_Dynamic")
    if dynamic_grp is None:
        raise RuntimeError("Cannot reattach live detail pivots: missing `Japan_Dynamic` group!")

    summary: dict[str, dict[str, Any]] = {}
    print("\n[LivePivots] Re-attaching live animated hero pivots under `Japan_Dynamic`:")

    for pivot_name, mesh_name in DETAIL_LIVE_PIVOT_BINDINGS:
        pivot_obj = bpy.data.objects.get(pivot_name)
        mesh_obj = bpy.data.objects.get(mesh_name)
        if pivot_obj is None or pivot_obj.type != "EMPTY":
            raise RuntimeError(f"Missing live Empty pivot `{pivot_name}`!")
        if mesh_obj is None or mesh_obj.type != "MESH" or mesh_obj.data is None:
            raise RuntimeError(f"Missing live hero mesh `{mesh_name}` for pivot `{pivot_name}`!")

        prev_world = mesh_obj.matrix_world.copy()

        # Ensure pivot sits cleanly under Japan_Dynamic with identity parent inverse.
        pivot_world = pivot_obj.matrix_world.copy()
        pivot_obj.parent = dynamic_grp
        pivot_obj.matrix_parent_inverse = Matrix.Identity(4)
        pivot_obj.matrix_world = pivot_world
        bpy.context.view_layer.update()

        # Re-parent mesh directly to its Empty pivot at exact local (0, 0, 0) / identity rot & scale.
        mesh_obj.parent = pivot_obj
        mesh_obj.matrix_parent_inverse = Matrix.Identity(4)
        mesh_obj.location = Vector((0.0, 0.0, 0.0))
        mesh_obj.rotation_euler = Euler((0.0, 0.0, 0.0), "XYZ")
        mesh_obj.scale = Vector((1.0, 1.0, 1.0))
        bpy.context.view_layer.update()

        new_world = mesh_obj.matrix_world.copy()
        trans_drift = (new_world.translation - prev_world.translation).length
        rot_drift = max(
            abs(new_world[r][c] - prev_world[r][c]) for r in range(3) for c in range(3)
        )
        if trans_drift > 1e-4 or rot_drift > 1e-4:
            raise RuntimeError(
                f"Live pivot re-attach drifted `{mesh_name}` under `{pivot_name}`: "
                f"trans_drift={trans_drift:.6f}m, rot_drift={rot_drift:.6f}"
            )

        pivot_bl = tuple(float(v) for v in pivot_obj.matrix_world.translation)
        pivot_three = blender_to_three(pivot_bl)
        if Vector(pivot_bl).length < 0.5:
            raise RuntimeError(
                f"Live pivot `{pivot_name}` has near-zero world position: {pivot_bl}"
            )

        verts_local = [v.co for v in mesh_obj.data.vertices]
        local_min = (
            min(v.x for v in verts_local),
            min(v.y for v in verts_local),
            min(v.z for v in verts_local),
        )
        local_max = (
            max(v.x for v in verts_local),
            max(v.y for v in verts_local),
            max(v.z for v in verts_local),
        )
        local_ctr = tuple(0.5 * (mn + mx) for mn, mx in zip(local_min, local_max))

        if pivot_name == "Furin_WindChime_Pivot":
            # Must hang downward from eave suspension hook (0, 0, 0) in Blender local Z (= Three local Y)
            if not (local_min[2] < -0.55 and local_max[2] <= 0.03 and abs(local_ctr[0]) < 0.08 and abs(local_ctr[1]) < 0.08):
                raise RuntimeError(
                    f"`{mesh_name}` local bounds not hanging cleanly from hook (0,0,0): "
                    f"min={local_min}, max={local_max}"
                )
        elif pivot_name == "Ukibune_Sake_Tray_Pivot":
            # Must sit centered at waterline Three Y = 0.220m with hull straddling local Z = 0
            if abs(pivot_three[1] - 0.220) > 1e-4:
                raise RuntimeError(
                    f"`{pivot_name}` Three.js Y={pivot_three[1]:.5f} != 0.220m waterline!"
                )
            if not (local_min[2] < 0.0 < local_max[2] and abs(local_ctr[0]) < 0.05 and abs(local_ctr[1]) < 0.05):
                raise RuntimeError(
                    f"`{mesh_name}` local bounds not centered around waterline (0,0,0): "
                    f"min={local_min}, max={local_max}"
                )

        tris = sum(max(0, len(p.vertices) - 2) for p in mesh_obj.data.polygons)
        uv_names = [uv.name for uv in mesh_obj.data.uv_layers]
        summary[pivot_name] = {
            "mesh": mesh_name,
            "parent": pivot_obj.parent.name if pivot_obj.parent else None,
            "world_blender": [round(v, 4) for v in pivot_bl],
            "world_three": [round(v, 4) for v in pivot_three],
            "rotation_z_deg": round(math.degrees(pivot_obj.rotation_euler.z), 2),
            "local_min_bl": [round(v, 4) for v in local_min],
            "local_max_bl": [round(v, 4) for v in local_max],
            "tris": tris,
            "uv_layers": uv_names,
            "world_drift_m": round(trans_drift, 6),
        }
        print(
            f"  - {pivot_name:24s} -> {mesh_name:28s} | "
            f"three=({pivot_three[0]:+.3f}, {pivot_three[1]:+.3f}, {pivot_three[2]:+.3f}) | "
            f"local_z=[{local_min[2]:+.3f}..{local_max[2]:+.3f}] | tris={tris} | uvs={uv_names} | drift={trans_drift:.6f}m"
        )

    return summary


def iter_descendants(root_obj: Any) -> list[Any]:
    """Return all descendants of a Blender object in deterministic BFS order."""
    out: list[Any] = []
    queue = list(root_obj.children)
    seen: set[int] = set()
    while queue:
        obj = queue.pop(0)
        ptr = obj.as_pointer()
        if ptr in seen:
            continue
        seen.add(ptr)
        out.append(obj)
        queue.extend(obj.children)
    return out


def get_top_group_name(obj: Any) -> str | None:
    """Return the canonical top-level Empty group name for an object, if any."""
    cur = obj
    while cur is not None:
        if cur.name in CANONICAL_JAPAN_GROUPS:
            return cur.name
        cur = cur.parent
    return None


def material_is_glass(mat: Any) -> bool:
    """Detect transparent display/architectural glass materials."""
    if mat is None:
        return False
    lname = mat.name.lower()
    if _GLASS_RE.search(lname) and "frame" not in lname and "mullion" not in lname:
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_GLASS":
            return True
        if node.type == "BSDF_PRINCIPLED":
            trans = node.inputs.get("Transmission Weight") or node.inputs.get("Transmission")
            alpha = node.inputs.get("Alpha")
            if trans is not None and not trans.is_linked and float(trans.default_value) > 0.35:
                return True
            if alpha is not None and not alpha.is_linked and float(alpha.default_value) < 0.85:
                return True
    return False


def material_is_water(mat: Any) -> bool:
    """Detect dynamic Koi Pond / Onsen water surface materials."""
    if mat is None:
        return False
    return bool(_WATER_RE.search(mat.name.lower()))


def material_is_mirror(mat: Any) -> bool:
    """Detect high-metallic reflective mirror materials."""
    if mat is None:
        return False
    return bool(_MIRROR_RE.search(mat.name.lower()))


def material_is_emissive(mat: Any) -> bool:
    """Detect emissive lantern/vending/onsen/crane materials."""
    if mat is None:
        return False
    if _EMISSIVE_RE.search(mat.name.lower()):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "EMISSION":
            strength = node.inputs.get("Strength")
            if strength is not None and (strength.is_linked or float(strength.default_value) > 0.3):
                return True
        elif node.type == "BSDF_PRINCIPLED":
            em_str = node.inputs.get("Emission Strength")
            if em_str is not None and (em_str.is_linked or float(em_str.default_value) > 0.3):
                return True
    return False


def material_is_alpha_foliage(mat: Any) -> bool:
    """Detect alpha-masked botanical foliage card materials."""
    if mat is None:
        return False
    if mat.name in REQUIRED_SEAMLESS_PBR_MATERIALS or mat.name in REQUIRED_ATLAS_MATERIALS:
        return False
    if _FOLIAGE_MAT_RE.search(mat.name):
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_PRINCIPLED":
            alpha = node.inputs.get("Alpha")
            if alpha is not None and alpha.is_linked:
                return True
    return False


def material_has_image_texture(mat: Any) -> bool:
    """Return True if material uses any image texture (seamless PBR albedo or detail/art atlas)."""
    if mat is None:
        return False
    if mat.name in REQUIRED_SEAMLESS_PBR_MATERIALS or mat.name in REQUIRED_ATLAS_MATERIALS:
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    return any(node.type == "TEX_IMAGE" and getattr(node, "image", None) is not None for node in nt.nodes)


def material_is_metal(mat: Any) -> bool:
    """Return True for high-metallic materials (e.g. Mat_JP_Gold_Brass) that must stay COLOR_0-free."""
    if mat is None:
        return False
    if "gold" in mat.name.lower() or "brass" in mat.name.lower():
        return True
    nt = mat.node_tree
    if nt is None:
        return False
    for node in nt.nodes:
        if node.type == "BSDF_PRINCIPLED":
            m_sock = node.inputs.get("Metallic")
            if m_sock is not None and not m_sock.is_linked and float(m_sock.default_value) >= 0.5:
                return True
    return False


def is_emissive_object(obj: Any) -> bool:
    """Return True if object belongs to Japan_Emissive or uses only emissive materials."""
    if get_top_group_name(obj) == "Japan_Emissive":
        return True
    if obj.name.startswith("Emissive_"):
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats and all(material_is_emissive(m) for m in mats):
            return True
    return False


def is_glass_object(obj: Any) -> bool:
    """Return True if object is transparent glass."""
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats:
            return all(material_is_glass(m) for m in mats)
    lname = obj.name.lower()
    if "glass" in lname and "frame" not in lname and "mullion" not in lname:
        return True
    return False


def is_water_object(obj: Any) -> bool:
    """Return True if object is a dynamic water mesh."""
    if obj.name in REQUIRED_WATER_NAMES or get_top_group_name(obj) == "Japan_Water":
        return True
    if obj.type == "MESH" and obj.data is not None and len(obj.data.materials) > 0:
        mats = [m for m in obj.data.materials if m is not None]
        if mats:
            return all(material_is_water(m) for m in mats)
    if _WATER_RE.search(obj.name.lower()):
        return True
    return False


def ensure_all_groups_export_visible(groups: dict[str, Any]) -> None:
    """Ensure all 7 canonical groups, `Japan_Cameras_POIs`, and descendants are viewport-visible for GLB export."""
    import bpy

    roots = list(groups.values())
    anchors_root = bpy.data.objects.get(CAMERAS_POIS_GROUP_NAME)
    if anchors_root is not None and anchors_root not in roots:
        roots.append(anchors_root)

    for grp in roots:
        grp.hide_viewport = False
        try:
            grp.hide_set(False)
        except Exception:
            pass
        for child in iter_descendants(grp):
            child.hide_viewport = False
            try:
                child.hide_set(False)
            except Exception:
                pass


def set_hierarchy_render_visibility(root_obj: Any, hide_render: bool) -> None:
    """Set `hide_render` on an object and all its descendants."""
    root_obj.hide_render = hide_render
    for child in iter_descendants(root_obj):
        child.hide_render = hide_render


def _resolve_expected_props(layout: dict[str, Any]) -> dict[str, tuple[float, float, float]]:
    """Build expected Prop_* -> Three.js pivot dictionary from layout + canonical defaults."""
    props = dict(EXPECTED_JAPAN_PROP_PIVOTS)
    raw_props = layout.get("props", [])
    if isinstance(raw_props, dict):
        items = [{"nodeName": k, **(v if isinstance(v, dict) else {})} for k, v in raw_props.items()]
    elif isinstance(raw_props, list):
        items = [it for it in raw_props if isinstance(it, dict)]
    else:
        items = []

    for item in items:
        name = item.get("nodeName") or item.get("name")
        anim = item.get("animation")
        pos = (anim.get("pivot") if isinstance(anim, dict) else None) or item.get("pivot") or item.get("position")
        if name and isinstance(pos, (list, tuple)) and len(pos) == 3:
            props[name] = (float(pos[0]), float(pos[1]), float(pos[2]))
    return props


def validate_japan_scene_contract(
    layout: dict[str, Any],
    groups: dict[str, Any],
    *,
    cameras_pois_manifest: dict[str, Any] | None = None,
    include_detail_pivots: bool = True,
) -> dict[str, Any]:
    """Verify all 7 groups, 8 Prop_* pivots, animated pivots, Koi, Cranes, Water, Colliders & Cameras/POIs."""
    import bpy

    bpy.context.view_layer.update()

    print("\n[Validate] Japanese Sanctuary Structural Groups:")
    group_stats: dict[str, dict[str, int]] = {}
    for name in CANONICAL_JAPAN_GROUPS:
        grp = groups.get(name) or bpy.data.objects.get(name)
        if grp is None:
            raise RuntimeError(f"Missing required canonical group Empty: {name}")
        desc = iter_descendants(grp)
        mesh_count = sum(1 for o in desc if o.type == "MESH")
        tri_count = sum(
            sum(max(0, len(p.vertices) - 2) for p in o.data.polygons)
            for o in desc
            if o.type == "MESH" and o.data is not None
        )
        group_stats[name] = {"children": len(desc), "meshes": mesh_count, "tris": tri_count}
        print(f"  - {name:20s}: {len(desc):3d} children ({mesh_count:3d} meshes, ~{tri_count:6d} tris)")

    for col_name in ("Col_Japan_Floors", "Col_Japan_Blockers"):
        if group_stats[col_name]["meshes"] == 0:
            raise RuntimeError(f"Collider group `{col_name}` contains 0 mesh objects!")

    expected_props = _resolve_expected_props(layout)
    missing_nodes: list[str] = []
    pivot_errors: list[str] = []

    print(f"\n[Validate] Interactive Landmarks ({len(expected_props)} Prop_* nodes):")
    for prop_name, spec_pivot in expected_props.items():
        obj = bpy.data.objects.get(prop_name)
        if obj is None:
            missing_nodes.append(prop_name)
            print(f"  - MISSING: {prop_name}")
            continue
        world_three = blender_to_three(obj.matrix_world.translation)
        drift = math.dist(world_three, spec_pivot)
        grp_name = get_top_group_name(obj) or "<unparented>"
        status = "OK" if drift <= 0.05 else "WARN_DRIFT"
        if drift > 0.25:
            pivot_errors.append(
                f"{prop_name} pivot drift {drift:.4f}m (got={world_three}, expected={spec_pivot})"
            )
        print(
            f"  - {prop_name:22s} [{status:10s}] group={grp_name:14s} "
            f"three=({world_three[0]:+.2f}, {world_three[1]:+.2f}, {world_three[2]:+.2f}) "
            f"drift={drift:.4f}m"
        )

    expected_pivots = REQUIRED_ANIMATED_PIVOTS if include_detail_pivots else REQUIRED_LANDMARK_ANIMATED_PIVOTS
    for req_name in (*expected_pivots, *REQUIRED_KOI_NAMES, *REQUIRED_WATER_NAMES):
        obj = bpy.data.objects.get(req_name)
        if obj is None:
            missing_nodes.append(req_name)
            print(f"  - MISSING: {req_name}")

    anchor_count = 0
    if cameras_pois_manifest is not None:
        root_name = str(cameras_pois_manifest.get("rootGroupName") or CAMERAS_POIS_GROUP_NAME)
        anchors_root = bpy.data.objects.get(root_name)
        if anchors_root is None or anchors_root.type != "EMPTY":
            missing_nodes.append(root_name)
        else:
            anchor_children = list(anchors_root.children)
            anchor_count = len(anchor_children)
            if anchor_count != 18:
                raise RuntimeError(
                    f"`{root_name}` must have exactly 18 Empty children (got {anchor_count})."
                )
            for child in anchor_children:
                if child.type != "EMPTY":
                    raise RuntimeError(f"`{root_name}` child `{child.name}` is not an EMPTY ({child.type})!")
            for ch in cameras_pois_manifest["chapters"]:
                for node_key, pos_key in (("cameraNode", "pos"), ("targetNode", "target")):
                    aname = str(ch[node_key])
                    aobj = bpy.data.objects.get(aname)
                    if aobj is None or aobj.parent != anchors_root:
                        missing_nodes.append(aname)
                        continue
                    wt = blender_to_three(aobj.matrix_world.translation)
                    exp = tuple(float(v) for v in ch[pos_key])
                    if math.dist(wt, exp) > 1e-4:
                        pivot_errors.append(f"{aname} anchor drift {math.dist(wt, exp):.5f}m")
            for poi in cameras_pois_manifest["pois"]:
                pname = str(poi["nodeName"])
                pobj = bpy.data.objects.get(pname)
                if pobj is None or pobj.parent != anchors_root:
                    missing_nodes.append(pname)
                    continue
                wt = blender_to_three(pobj.matrix_world.translation)
                exp = tuple(float(v) for v in poi["position"])
                if math.dist(wt, exp) > 1e-4:
                    pivot_errors.append(f"{pname} anchor drift {math.dist(wt, exp):.5f}m")

    present_cranes = [n for n in OPTIONAL_CRANE_NAMES if bpy.data.objects.get(n) is not None]

    if missing_nodes:
        raise RuntimeError(f"Japanese scene contract missing required nodes: {missing_nodes}")
    if pivot_errors:
        raise RuntimeError(f"Japanese Prop_* / Anchor pivot validation failed: {'; '.join(pivot_errors)}")

    total_tris = sum(v["tris"] for v in group_stats.values())
    print(
        f"  - Verified 7/7 groups, {len(expected_props)}/{len(expected_props)} Prop_* nodes, "
        f"{len(expected_pivots)} animated pivots, 5 Koi, {len(present_cranes)} optional Cranes, "
        f"2 water meshes, {anchor_count} Cameras/POIs Empties (~{total_tris:,} total tris)."
    )
    return {
        "groups": group_stats,
        "total_tris": total_tris,
        "optional_cranes": len(present_cranes),
        "anchors": anchor_count,
    }


# ---------------------------------------------------------------------------
# Material Sanitization (Zero Coat Weight / Sheen Weight / Custom Specular)
# ---------------------------------------------------------------------------


def _clear_input_links(nt: Any, sock: Any) -> None:
    if sock is None:
        return
    if sock.is_linked:
        for link in list(sock.links):
            nt.links.remove(link)


def sanitize_japan_materials() -> dict[str, int]:
    """Ensure ALL non-glass/non-water/non-mirror materials have zero Coat/Sheen/Specular ext."""
    import bpy

    sanitized = 0
    skipped_protected = 0
    for mat in bpy.data.materials:
        if material_is_glass(mat) or material_is_water(mat) or material_is_mirror(mat):
            skipped_protected += 1
            continue
        nt = mat.node_tree
        if nt is None:
            continue
        changed = False
        for node in nt.nodes:
            if node.type != "BSDF_PRINCIPLED":
                continue
            for sock_name, target_val in (
                ("Coat Weight", 0.0),
                ("Sheen Weight", 0.0),
                ("Specular IOR Level", 0.5),
                ("IOR", 1.5),
            ):
                sock = node.inputs.get(sock_name)
                if sock is None:
                    continue
                if sock.is_linked:
                    _clear_input_links(nt, sock)
                    changed = True
                if abs(float(sock.default_value) - target_val) > 1e-5:
                    sock.default_value = target_val
                    changed = True
            spec_tint = node.inputs.get("Specular Tint")
            if spec_tint is not None:
                if spec_tint.is_linked:
                    _clear_input_links(nt, spec_tint)
                    changed = True
                cur = tuple(float(c) for c in spec_tint.default_value)
                if len(cur) >= 3 and any(abs(c - 1.0) > 1e-4 for c in cur[:3]):
                    spec_tint.default_value = (1.0, 1.0, 1.0, 1.0)
                    changed = True
        if changed:
            sanitized += 1

    print(
        f"\n[Materials] Audited {len(bpy.data.materials)} materials: "
        f"zeroed Coat/Sheen/Specular on {sanitized} opaque/foliage materials "
        f"(preserved {skipped_protected} glass/water/mirror)."
    )
    return {"total": len(bpy.data.materials), "sanitized": sanitized, "protected": skipped_protected}


# ---------------------------------------------------------------------------
# Subtle Linear Vertex-Color Ambient Grounding / Height Tinting
# ---------------------------------------------------------------------------


def _has_ancestor(obj: Any, names: set[str]) -> bool:
    cur = obj
    while cur is not None:
        if cur.name in names:
            return True
        cur = cur.parent
    return False


def _ensure_active_color_attribute(mesh: Any) -> None:
    """Ensure mesh's active & render color attribute points cleanly to `Col` (or slot 0)."""
    attrs = mesh.color_attributes
    if len(attrs) == 0:
        return
    preferred = attrs.get("Col") or attrs[0]
    attrs.active_color = preferred
    try:
        idx = next(i for i, a in enumerate(attrs) if a == preferred)
        attrs.render_color_index = idx
    except Exception:
        pass


def apply_vertex_color_grounding(groups: dict[str, Any]) -> dict[str, int]:
    """Apply subtle linear vertex-color ambient grounding on uncolored static meshes.

    - Strictly preserves any mesh that already owns `color_attributes` (Koi patterns,
      sculpted boulders, foliage cards).
    - Skips `Col_Japan_*`, `Japan_Water`, `Japan_Emissive`, `Japan_Dynamic`, animated
      pivots (`Shishi_Arm_Pivot`, `Shrine_Suzu_Pivot`), glass, and alpha-masked foliage.
    - Uses `FLOAT_COLOR` (`CORNER` domain) so Blender exports exact linear `COLOR_0`.
    """
    import bpy
    import numpy as np

    bpy.context.view_layer.update()

    skip_ancestors = {
        "Col_Japan_Floors",
        "Col_Japan_Blockers",
        "Japan_Water",
        "Japan_Emissive",
        "Japan_Dynamic",
        *REQUIRED_ANIMATED_PIVOTS,
        *(mesh_name for _pivot, mesh_name in DETAIL_LIVE_PIVOT_BINDINGS),
    }

    tinted_meshes = 0
    preserved_existing = 0
    processed_ptrs: set[int] = set()

    for grp_name in ("Japan_Static", "Japan_Foliage"):
        root = groups.get(grp_name)
        if root is None:
            continue
        for obj in iter_descendants(root):
            if obj.type != "MESH" or obj.data is None or len(obj.data.vertices) == 0:
                continue
            mesh = obj.data
            if len(mesh.color_attributes) > 0:
                _ensure_active_color_attribute(mesh)
                preserved_existing += 1
                continue
            if _has_ancestor(obj, skip_ancestors):
                continue
            if is_emissive_object(obj) or is_glass_object(obj) or is_water_object(obj):
                continue

            mats = [m for m in mesh.materials if m is not None]
            if any(
                material_has_image_texture(m)
                or material_is_metal(m)
                or material_is_alpha_foliage(m)
                or material_is_emissive(m)
                or material_is_glass(m)
                or material_is_water(m)
                for m in mats
            ):
                continue

            mptr = mesh.as_pointer()
            if mptr in processed_ptrs:
                continue
            processed_ptrs.add(mptr)

            n_verts = len(mesh.vertices)
            n_loops = len(mesh.loops)
            if n_loops == 0:
                continue

            local_co = np.empty(n_verts * 3, dtype=np.float32)
            mesh.vertices.foreach_get("co", local_co)
            local_co = local_co.reshape(-1, 3)

            if mesh.users == 1:
                # Evaluate true Blender Z (= Three.js Y) in world space for grounding.
                mat_w = np.asarray(obj.matrix_world, dtype=np.float64)
                world_z = (
                    local_co[:, 0] * mat_w[2, 0]
                    + local_co[:, 1] * mat_w[2, 1]
                    + local_co[:, 2] * mat_w[2, 2]
                    + mat_w[2, 3]
                )
                world_z_min = float(world_z.min())
                # Plinth skirt below Y=0 gets soft gradient [0.84 -> 0.99]; above ground
                # gets gentle 0.91 -> 1.00 contact AO near object base or terrain surface.
                if world_z_min < -0.10:
                    t_skirt = np.clip((world_z + 0.95) / 0.95, 0.0, 1.0)
                    grounding = 0.84 + 0.16 * (t_skirt ** 0.75)
                else:
                    local_base = 0.60 if (world_z_min >= 0.52 and world_z_min <= 0.68) else 0.0
                    h_above = np.maximum(0.0, world_z - max(world_z_min, local_base))
                    t_contact = np.clip(h_above / 0.30, 0.0, 1.0)
                    grounding = 0.91 + 0.09 * (t_contact ** 0.7)
            else:
                # Shared mesh datablocks get local bottom-contact grounding so all instances match.
                local_z = local_co[:, 2]
                z_min = float(local_z.min())
                h_above = np.maximum(0.0, local_z - z_min)
                t_contact = np.clip(h_above / 0.30, 0.0, 1.0)
                grounding = 0.92 + 0.08 * (t_contact ** 0.7)

            # Subtle organic mossy warmth near ground contact, pure white neutral above.
            warm_bias = 1.0 - np.clip((grounding - 0.84) / 0.16, 0.0, 1.0)
            v_rgba = np.empty((n_verts, 4), dtype=np.float32)
            v_rgba[:, 0] = np.clip(grounding * (1.0 - 0.02 * warm_bias), 0.75, 1.0)
            v_rgba[:, 1] = np.clip(grounding, 0.75, 1.0)
            v_rgba[:, 2] = np.clip(grounding * (1.0 - 0.025 * warm_bias), 0.75, 1.0)
            v_rgba[:, 3] = 1.0

            loop_vidx = np.empty(n_loops, dtype=np.int32)
            mesh.loops.foreach_get("vertex_index", loop_vidx)
            loop_rgba = v_rgba[loop_vidx]

            col_attr = mesh.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="CORNER")
            col_attr.data.foreach_set("color", loop_rgba.ravel())
            _ensure_active_color_attribute(mesh)
            mesh.update()
            tinted_meshes += 1

    print(
        f"\n[Grounding] Applied subtle linear vertex-color ambient grounding to {tinted_meshes} "
        f"static meshes (preserved {preserved_existing} pre-colored meshes)."
    )

    for dyn_grp in ("Japan_Dynamic", "Japan_Emissive", "Japan_Water"):
        root = groups.get(dyn_grp)
        if root is None:
            continue
        for obj in iter_descendants(root):
            if obj.type == "MESH" and obj.data is not None and len(obj.data.color_attributes) > 0:
                _ensure_active_color_attribute(obj.data)

    return {"tinted_meshes": tinted_meshes, "preserved_existing": preserved_existing}


# ---------------------------------------------------------------------------
# .blend Save & Raw GLB Export + Inspection
# ---------------------------------------------------------------------------


def _ensure_modifier_single_users(groups: dict[str, Any]) -> int:
    """Make multi-user meshes with active modifiers single-user before export_apply=True."""
    copied = 0
    for grp in groups.values():
        for obj in iter_descendants(grp):
            if obj.type == "MESH" and obj.data is not None and len(obj.modifiers) > 0 and obj.data.users > 1:
                obj.data = obj.data.copy()
                copied += 1
    return copied


def inspect_exported_japan_glb(
    glb_path: Path,
    layout: dict[str, Any],
    *,
    cameras_pois_manifest: dict[str, Any] | None = None,
    include_detail_pivots: bool = True,
) -> dict[str, Any]:
    """Read raw GLB JSON chunk and validate groups, Prop_* nodes, pivots, Cameras/POIs, Koi & Water."""
    data = glb_path.read_bytes()
    if len(data) < 20:
        raise RuntimeError(f"Exported GLB is truncated: {glb_path}")
    magic, version, _ = struct.unpack_from("<III", data, 0)
    if magic != 0x46546C67:
        raise RuntimeError(f"Invalid GLB magic header in {glb_path}")
    chunk_len, chunk_type = struct.unpack_from("<II", data, 12)
    if chunk_type != 0x4E4F534A:
        raise RuntimeError(f"First GLB chunk is not JSON in {glb_path}")
    gltf = json.loads(data[20 : 20 + chunk_len].decode("utf-8"))

    nodes = gltf.get("nodes", [])
    nodes_by_name: dict[str, dict[str, Any]] = {
        str(n.get("name", "")): n for n in nodes if n.get("name")
    }
    node_names = set(nodes_by_name.keys())
    expected_props = _resolve_expected_props(layout)
    expected_pivots = REQUIRED_ANIMATED_PIVOTS if include_detail_pivots else REQUIRED_LANDMARK_ANIMATED_PIVOTS
    required_nodes = (
        *CANONICAL_JAPAN_GROUPS,
        *expected_props.keys(),
        *expected_pivots,
        *REQUIRED_KOI_NAMES,
        *REQUIRED_WATER_NAMES,
    )
    missing = [n for n in required_nodes if n not in node_names]
    if missing:
        raise RuntimeError(f"Exported raw GLB missing required nodes: {missing}")
    if "Debug_Cabin_Cutout_Box" in node_names:
        raise RuntimeError("Exported raw GLB leaked temporary Debug_Cabin_Cutout_Box!")
    leaked_tmp_nodes = sorted(n for n in node_names if n.startswith("_Tmp_JP_") or n.startswith("Debug_Cabin_"))
    if leaked_tmp_nodes:
        raise RuntimeError(f"Exported raw GLB leaked temporary proxy/light nodes: {leaked_tmp_nodes}")

    # Validate `Japan_Cameras_POIs` 18 Empty children, coordinates, and glTF `extras`.
    anchors_verified = 0
    if cameras_pois_manifest is not None:
        root_name = str(cameras_pois_manifest.get("rootGroupName") or CAMERAS_POIS_GROUP_NAME)
        anchor_root_node = nodes_by_name.get(root_name)
        if anchor_root_node is None:
            raise RuntimeError(f"Exported raw GLB missing `{root_name}` root Empty node!")
        if "mesh" in anchor_root_node:
            raise RuntimeError(f"`{root_name}` must be an Empty node (0 meshes)!")
        child_indices = anchor_root_node.get("children", [])
        if len(child_indices) != 18:
            raise RuntimeError(
                f"Exported raw GLB `{root_name}` expected 18 Empty children, got {len(child_indices)}!"
            )
        child_map: dict[str, dict[str, Any]] = {}
        for ci in child_indices:
            cnode = nodes[ci]
            if "mesh" in cnode:
                raise RuntimeError(f"`{root_name}` child `{cnode.get('name')}` must not contain mesh geometry!")
            child_map[str(cnode.get("name", ""))] = cnode

        for ch in cameras_pois_manifest["chapters"]:
            cam_name = str(ch["cameraNode"])
            tgt_name = str(ch["targetNode"])
            cam_node = child_map.get(cam_name)
            tgt_node = child_map.get(tgt_name)
            if cam_node is None or tgt_node is None:
                raise RuntimeError(f"Exported raw GLB missing chapter anchor `{cam_name}` or `{tgt_name}` under `{root_name}`!")
            cam_t = tuple(float(v) for v in cam_node.get("translation", [0.0, 0.0, 0.0]))
            tgt_t = tuple(float(v) for v in tgt_node.get("translation", [0.0, 0.0, 0.0]))
            if math.dist(cam_t, tuple(float(v) for v in ch["pos"])) > 1e-3:
                raise RuntimeError(f"Exported `{cam_name}` translation {cam_t} != expected {ch['pos']}!")
            if math.dist(tgt_t, tuple(float(v) for v in ch["target"])) > 1e-3:
                raise RuntimeError(f"Exported `{tgt_name}` translation {tgt_t} != expected {ch['target']}!")
            cam_extras = cam_node.get("extras") or {}
            if cam_extras.get("chapterId") != ch["chapterId"] or abs(float(cam_extras.get("fov", -1)) - float(ch["fov"])) > 1e-4:
                raise RuntimeError(f"Exported `{cam_name}` extras mismatch: {cam_extras}")
            tgt_extras = tgt_node.get("extras") or {}
            if tgt_extras.get("chapterId") != ch["chapterId"]:
                raise RuntimeError(f"Exported `{tgt_name}` extras mismatch: {tgt_extras}")
            anchors_verified += 2

        for poi in cameras_pois_manifest["pois"]:
            pname = str(poi["nodeName"])
            pnode = child_map.get(pname)
            if pnode is None:
                raise RuntimeError(f"Exported raw GLB missing POI anchor `{pname}` under `{root_name}`!")
            pt = tuple(float(v) for v in pnode.get("translation", [0.0, 0.0, 0.0]))
            if math.dist(pt, tuple(float(v) for v in poi["position"])) > 1e-3:
                raise RuntimeError(f"Exported `{pname}` translation {pt} != expected {poi['position']}!")
            pextras = pnode.get("extras") or {}
            he = pextras.get("halfExtents")
            if (
                pextras.get("poiId") != poi["poiId"]
                or pextras.get("chapterId") != poi["chapterId"]
                or not isinstance(he, list)
                or len(he) != 3
                or abs(float(pextras.get("fov", -1)) - float(poi["fov"])) > 1e-4
            ):
                raise RuntimeError(f"Exported `{pname}` extras mismatch: {pextras}")
            anchors_verified += 1

    # Validate live animated detail pivots (`Furin_WindChime_Pivot`, `Ukibune_Sake_Tray_Pivot`) under `Japan_Dynamic`.
    live_pivots_verified: dict[str, dict[str, Any]] = {}
    if include_detail_pivots:
        dyn_node = nodes_by_name.get("Japan_Dynamic")
        dyn_child_names = {str(nodes[ci].get("name", "")) for ci in (dyn_node or {}).get("children", [])}
        for pivot_name, mesh_name in DETAIL_LIVE_PIVOT_BINDINGS:
            if pivot_name not in dyn_child_names:
                raise RuntimeError(
                    f"Exported raw GLB pivot `{pivot_name}` is not a direct child of `Japan_Dynamic`! (found={sorted(dyn_child_names)})"
                )
            pnode = nodes_by_name[pivot_name]
            pt = tuple(float(v) for v in pnode.get("translation", [0.0, 0.0, 0.0]))
            if math.hypot(pt[0], pt[1], pt[2]) < 0.5:
                raise RuntimeError(f"Exported `{pivot_name}` has near-zero translation: {pt}")
            p_children = [nodes[ci] for ci in pnode.get("children", [])]
            mnode = next((c for c in p_children if c.get("name") == mesh_name), None)
            if mnode is None or "mesh" not in mnode:
                raise RuntimeError(
                    f"Exported `{pivot_name}` missing child mesh `{mesh_name}`! (children={[c.get('name') for c in p_children]})"
                )
            mt = tuple(float(v) for v in mnode.get("translation", [0.0, 0.0, 0.0]))
            if math.hypot(mt[0], mt[1], mt[2]) > 1e-4:
                raise RuntimeError(f"Exported `{mesh_name}` under `{pivot_name}` has non-zero local translation: {mt}")
            live_pivots_verified[pivot_name] = {
                "child": mesh_name,
                "translation": [round(v, 4) for v in pt],
            }

    meshes = gltf.get("meshes", [])
    mats = gltf.get("materials", [])
    uv0_water = 0
    for node in gltf.get("nodes", []):
        if node.get("name") in REQUIRED_WATER_NAMES and "mesh" in node:
            m = meshes[node["mesh"]]
            if any("TEXCOORD_0" in p.get("attributes", {}) for p in m.get("primitives", [])):
                uv0_water += 1
    if uv0_water != len(REQUIRED_WATER_NAMES):
        raise RuntimeError(
            f"Water meshes missing TEXCOORD_0 in raw GLB ({uv0_water}/{len(REQUIRED_WATER_NAMES)})."
        )

    non_glass_exts: list[str] = []
    atlas_mat_indices: dict[int, str] = {}
    seamless_pbr_indices: dict[int, str] = {}
    for idx, m in enumerate(mats):
        mname = str(m.get("name", ""))
        if mname in REQUIRED_ATLAS_MATERIALS:
            atlas_mat_indices[idx] = mname
        if mname in REQUIRED_SEAMLESS_PBR_MATERIALS:
            seamless_pbr_indices[idx] = mname
        if "glass" in mname.lower() or m.get("alphaMode") == "BLEND":
            continue
        exts = set((m.get("extensions") or {}).keys())
        bad = exts & {"KHR_materials_specular", "KHR_materials_clearcoat", "KHR_materials_sheen"}
        if bad:
            non_glass_exts.append(f"{mname}:{sorted(bad)}")

    missing_atlas_mats = [name for name in REQUIRED_ATLAS_MATERIALS if name not in atlas_mat_indices.values()]
    if missing_atlas_mats:
        raise RuntimeError(f"Exported raw GLB missing required atlas materials: {missing_atlas_mats}")

    missing_pbr_mats = [name for name in REQUIRED_SEAMLESS_PBR_MATERIALS if name not in seamless_pbr_indices.values()]
    if missing_pbr_mats:
        raise RuntimeError(f"Exported raw GLB missing required seamless PBR materials: {missing_pbr_mats}")

    vcol_enamel_indices = {
        idx for idx, m in enumerate(mats) if str(m.get("name", "")) == "Mat_JP_Vending_Body"
    }
    textured_no_color0_indices: dict[int, str] = {**atlas_mat_indices, **seamless_pbr_indices}
    color0_leaks: list[str] = []
    missing_uv2_static: list[str] = []
    atlas_prim_count = 0
    seamless_pbr_prim_count = 0
    uv2_prim_count = 0

    for mesh in meshes:
        mesh_name = str(mesh.get("name", "<unnamed>"))
        if mesh_name.startswith("Col_"):
            continue
        mesh_uses_vcol_enamel = any(
            p.get("material") in vcol_enamel_indices for p in mesh.get("primitives", [])
        )
        for prim in mesh.get("primitives", []):
            attrs = prim.get("attributes", {})
            if "TEXCOORD_1" in attrs:
                uv2_prim_count += 1
            m_idx = prim.get("material")
            if m_idx in textured_no_color0_indices:
                m_label = textured_no_color0_indices[m_idx]
                if m_idx in atlas_mat_indices:
                    atlas_prim_count += 1
                if m_idx in seamless_pbr_indices:
                    seamless_pbr_prim_count += 1
                if "TEXCOORD_0" not in attrs:
                    raise RuntimeError(f"Textured primitive in mesh `{mesh_name}` ({m_label}) missing TEXCOORD_0!")
                if "COLOR_0" in attrs and (m_idx in atlas_mat_indices or not mesh_uses_vcol_enamel):
                    color0_leaks.append(f"{mesh_name}({m_label})")
                if m_label in STATIC_BAKED_PBR_MATERIALS and "TEXCOORD_1" not in attrs:
                    missing_uv2_static.append(f"{mesh_name}({m_label})")

    if color0_leaks:
        raise RuntimeError(
            f"Redundant COLOR_0 detected on textured PBR/atlas primitives: {color0_leaks[:12]}"
        )
    if uv2_prim_count == 0:
        raise RuntimeError("Exported raw GLB has 0 TEXCOORD_1 (UVMap_Light) primitives!")
    if missing_uv2_static:
        raise RuntimeError(
            f"Static baked PBR/atlas primitives missing TEXCOORD_1 in raw GLB: {missing_uv2_static[:12]}"
        )

    info = {
        "bytes": len(data),
        "version": version,
        "nodes": len(nodes),
        "meshes": len(meshes),
        "materials": len(mats),
        "textures": len(gltf.get("textures", [])),
        "atlas_materials": sorted(atlas_mat_indices.values()),
        "seamless_pbr_materials": sorted(seamless_pbr_indices.values()),
        "atlas_primitives": atlas_prim_count,
        "seamless_pbr_primitives": seamless_pbr_prim_count,
        "uv2_primitives": uv2_prim_count,
        "non_glass_pbr_exts": non_glass_exts,
        "anchors_verified": anchors_verified,
        "live_pivots_verified": live_pivots_verified,
    }
    print(
        f"  - Raw GLB check: {info['bytes'] / 1024:.1f} KB, {info['nodes']} nodes, "
        f"{info['meshes']} meshes, {info['materials']} materials, {info['textures']} textures, "
        f"pbr_prims={seamless_pbr_prim_count}, atlas_prims={atlas_prim_count}, "
        f"uv2_prims={uv2_prim_count}, anchors={anchors_verified}/18, "
        f"live_pivots={len(live_pivots_verified)} (0 COLOR_0 leaks, {len(non_glass_exts)} PhysExt)"
    )
    if non_glass_exts:
        print(f"  - [warn] Non-glass materials still carry physical extensions: {non_glass_exts}")
    return info


def pack_all_external_images() -> list[dict[str, Any]]:
    """Ensure all file-backed images (6 Japan_*_Albedo + Japan_Detail_Atlas + Sanctuary_Art_Atlas) are packed."""
    import bpy

    packed_info: list[dict[str, Any]] = []
    for img in bpy.data.images:
        if img.source != "FILE":
            continue
        if (
            img.name.startswith("Japan_Detail_Atlas")
            or img.name.startswith("Sanctuary_Art_Atlas")
            or ("_Albedo" in img.name and img.name.startswith("Japan_"))
        ):
            img.colorspace_settings.name = "sRGB"
        if img.packed_file is None:
            try:
                img.pack()
            except Exception as exc:
                raise RuntimeError(f"Failed to pack image `{img.name}` ({img.filepath}): {exc}") from exc
        packed_info.append(
            {
                "name": img.name,
                "size": (int(img.size[0]), int(img.size[1])),
                "colorspace": img.colorspace_settings.name,
                "packed_bytes": len(img.packed_file.data) if img.packed_file is not None else 0,
            }
        )
    try:
        bpy.ops.file.pack_all()
    except Exception:
        pass
    print(f"\n[Textures] Packed {len(packed_info)} image(s):")
    for entry in packed_info:
        print(
            f"  - {entry['name']} ({entry['size'][0]}x{entry['size'][1]}, "
            f"{entry['colorspace']}, {entry['packed_bytes'] / 1024:.1f} KB packed)"
        )
    return packed_info


def save_blend_and_export_glb(
    blend_out: Path,
    glb_out: Path,
    groups: dict[str, Any],
    layout: dict[str, Any],
    *,
    cameras_pois_manifest: dict[str, Any] | None = None,
    include_detail_pivots: bool = True,
) -> dict[str, Any]:
    """Pack external textures, save clean editable `.blend`, and export `japan_sanctuary_raw.glb`."""
    import bpy

    blend_out.parent.mkdir(parents=True, exist_ok=True)
    glb_out.parent.mkdir(parents=True, exist_ok=True)

    ensure_all_groups_export_visible(groups)
    _ensure_modifier_single_users(groups)
    pack_all_external_images()

    print(f"\n[Save] Saving editable .blend -> {blend_out}")
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_out))

    print(f"[Export] Exporting raw GLB -> {glb_out}")
    bpy.ops.export_scene.gltf(
        filepath=str(glb_out),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_attributes=True,
        export_extras=True,
        export_vertex_color="ACTIVE",
        export_materials="EXPORT",
        export_lights=False,
        export_cameras=False,
    )
    return inspect_exported_japan_glb(
        glb_out,
        layout,
        cameras_pois_manifest=cameras_pois_manifest,
        include_detail_pivots=include_detail_pivots,
    )


# ---------------------------------------------------------------------------
# Kyoto Dusk Cycles Rig, Cutout Box & 4-Angle Verification Renders
# ---------------------------------------------------------------------------


def _get_or_create_collection(name: str, parent_col: Any) -> Any:
    import bpy

    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        parent_col.children.link(col)
    return col


def _orient_object_toward(obj: Any, target_bl: tuple[float, float, float]) -> None:
    from mathutils import Vector

    direction = Vector(target_bl) - obj.location
    if direction.length < 1e-6:
        return
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def _set_world_kyoto_dusk(scene: Any) -> None:
    """Configure a clean cool-twilight Kyoto night sky over dark obsidian studio horizon."""
    import bpy

    if scene.world is None:
        scene.world = bpy.data.worlds.new("Japan_World")
    world = scene.world
    world.light_settings.distance = 1.5

    nt = ensure_world_nodes(world)
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    out.location = (620, 0)
    mix_s = nt.nodes.new("ShaderNodeMixShader")
    mix_s.location = (400, 0)
    lp = nt.nodes.new("ShaderNodeLightPath")
    lp.location = (140, 220)

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.location = (140, 60)
    bg_cam.inputs["Color"].default_value = (*hex_to_linear_rgb("#07090f"), 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-560, -140)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    sep.location = (-380, -140)
    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])

    map_r = nt.nodes.new("ShaderNodeMapRange")
    map_r.location = (-200, -140)
    map_r.inputs["From Min"].default_value = -0.15
    map_r.inputs["From Max"].default_value = 0.65
    map_r.clamp = True
    nt.links.new(sep.outputs["Z"], map_r.inputs["Value"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.location = (-10, -140)
    e0 = ramp.color_ramp.elements[0]
    e0.position = 0.0
    e0.color = (*hex_to_linear_rgb("#141b29"), 1.0)
    e1 = ramp.color_ramp.elements[1]
    e1.position = 0.40
    e1.color = (*hex_to_linear_rgb("#486796"), 1.0)
    e2 = ramp.color_ramp.elements.new(0.85)
    e2.color = (*hex_to_linear_rgb("#7ba2da"), 1.0)

    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.location = (200, -140)
    bg_env.inputs["Strength"].default_value = 0.55
    nt.links.new(map_r.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg_env.inputs["Color"])

    nt.links.new(lp.outputs["Is Camera Ray"], mix_s.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_s.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_s.inputs[2])
    nt.links.new(mix_s.outputs["Shader"], out.inputs["Surface"])


def _parse_light_color(color: Any, fallback: tuple[float, float, float] = (1.0, 0.54, 0.20)) -> tuple[float, float, float]:
    if isinstance(color, str) and color.strip().startswith("#"):
        try:
            return hex_to_linear_rgb(color)
        except ValueError:
            return fallback
    if isinstance(color, (list, tuple)) and len(color) >= 3:
        return (float(color[0]), float(color[1]), float(color[2]))
    return fallback


def _build_verification_lighting(scene: Any, layout: dict[str, Any]) -> None:
    """Create temporary Kyoto twilight + lantern point lights for verification renders."""
    import bpy

    light_col = _get_or_create_collection("Rig_Japan_Verify_Lights", scene.collection)

    def _add_sun(name: str, pos_t: tuple[float, float, float], tgt_t: tuple[float, float, float], energy: float, color: tuple[float, float, float], angle_deg: float) -> None:
        ldata = bpy.data.lights.new(name=name, type="SUN")
        ldata.energy = energy
        ldata.color = color
        ldata.angle = math.radians(angle_deg)
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = three_to_blender(pos_t)
        _orient_object_toward(lobj, three_to_blender(tgt_t))
        light_col.objects.link(lobj)

    _add_sun("Light_JP_Moon_Key", (18.0, 24.0, 16.0), (0.0, 0.5, 0.0), 1.45, (0.68, 0.80, 1.0), 18.0)
    _add_sun("Light_JP_Rim_Cool", (-18.0, 16.0, -14.0), (0.0, 0.8, 0.0), 0.95, (0.42, 0.62, 0.96), 22.0)

    glows = layout.get("lanternGlows") or layout.get("lanterns") or []
    if isinstance(glows, list) and glows:
        for idx, g in enumerate(glows):
            if isinstance(g, dict):
                pos = g.get("position") or g.get("pos") or [0.0, 1.0, 0.0]
                color = _parse_light_color(g.get("color"))
                energy = float(g.get("energy", 45.0))
            elif isinstance(g, (list, tuple)) and len(g) >= 3:
                pos = g[:3]
                color = (1.0, 0.54, 0.20)
                energy = 45.0
            else:
                continue
            ldata = bpy.data.lights.new(name=f"Light_JP_Glow_{idx}", type="POINT")
            ldata.energy = energy
            ldata.color = color
            ldata.shadow_soft_size = 0.16
            lobj = bpy.data.objects.new(ldata.name, ldata)
            lobj.location = three_to_blender(pos)
            light_col.objects.link(lobj)
    else:
        for label, pos_t, energy, color in DEFAULT_LANTERN_GLOW_POSITIONS:
            ldata = bpy.data.lights.new(name=f"Light_JP_{label}", type="POINT")
            ldata.energy = energy
            ldata.color = color
            ldata.shadow_soft_size = 0.16
            lobj = bpy.data.objects.new(ldata.name, ldata)
            lobj.location = three_to_blender(pos_t)
            light_col.objects.link(lobj)


    # Gentle close-up accent fill lights (temporary verification rig only; never exported)
    for label, pos_t, energy, color in (
        ("Verify_Torii_Plaque", (-4.2, 3.65, 13.8), 62.0, (1.0, 0.86, 0.68)),
        ("Verify_Inari_Plaque", (12.0, 2.75, -9.2), 75.0, (1.0, 0.84, 0.64)),
        ("Verify_Ema_Front", (9.9, 2.05, -9.7), 62.0, (1.0, 0.84, 0.64)),
        ("Verify_Tea_Tatami", (12.4, 2.05, 4.9), 52.0, (1.0, 0.78, 0.52)),
        ("Verify_Tea_Fusuma", (13.6, 1.55, 4.65), 68.0, (1.0, 0.88, 0.66)),
        ("Verify_Tea_Noren", (10.5, 2.25, 5.55), 58.0, (0.94, 0.90, 0.86)),
        ("Verify_Map_Signboard", (-1.05, 1.78, 14.35), 72.0, (1.0, 0.92, 0.80)),
        ("Verify_Zen_Nobori", (12.2, 2.65, -4.60), 115.0, (1.0, 0.88, 0.72)),
        ("Verify_Onsen_Noren", (-7.35, 2.10, -8.45), 76.0, (0.96, 0.90, 0.80)),
        ("Verify_Jizo_Sculpt", (-10.8, 1.55, 11.4), 56.0, (1.0, 0.86, 0.72)),
    ):
        ldata = bpy.data.lights.new(name=f"Light_JP_{label}", type="POINT")
        ldata.energy = energy
        ldata.color = color
        ldata.shadow_soft_size = 0.35
        lobj = bpy.data.objects.new(ldata.name, ldata)
        lobj.location = three_to_blender(pos_t)
        light_col.objects.link(lobj)


def _create_temp_cabin_cutout_proxy(scene: Any) -> list[Any]:
    """Create dark translucent cabin cutout proxy at Three.js [-4.4..4.4, 0..6, -3.2..2.2].

    Strictly temporary: created only during Cycles verification renders and deleted
    immediately in a `finally:` block (after `.blend` and `.glb` have already exported).
    """
    import bmesh
    import bpy

    created: list[Any] = []
    mat = bpy.data.materials.new("_Tmp_Cabin_Cutout_Mat")
    nt = ensure_material_nodes(mat)
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*hex_to_linear_rgb("#181c24"), 1.0)
    bsdf.inputs["Roughness"].default_value = 0.55
    bsdf.inputs["Alpha"].default_value = 0.42
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Cabin silhouette box: Three.js X in [-4.4, 4.4], Y in [0.0, 6.0], Z in [-3.2, 2.2]
    # -> Blender X in [-4.4, 4.4], Y in [-2.2, 3.2], Z in [0.0, 6.0]
    specs = (
        ("Debug_Cabin_Cutout_Box", (-4.4, 4.4), (-2.2, 3.2), (0.0, 6.0)),
        ("Debug_Cabin_Plinth_Pad", (-7.98, 7.98), (-7.48, 7.48), (-0.94, -0.01)),
    )
    for name, (x0, x1), (y0, y1), (z0, z1) in specs:
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        sx, sy, sz = (x1 - x0), (y1 - y0), (z1 - z0)
        cx, cy, cz = (0.5 * (x0 + x1), 0.5 * (y0 + y1), 0.5 * (z0 + z1))
        for v in bm.verts:
            v.co.x = v.co.x * sx + cx
            v.co.y = v.co.y * sy + cy
            v.co.z = v.co.z * sz + cz
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        obj = bpy.data.objects.new(name, mesh)
        if hasattr(obj, "visible_shadow"):
            obj.visible_shadow = False
        scene.collection.objects.link(obj)
        created.append(obj)

    return created


def _create_verification_cameras(
    scene: Any,
    camera_preset: str = "enrichment",
) -> list[tuple[str, Any, dict[str, Any]]]:
    """Create Cycles verification cameras (4 enrichment close-ups, closeup audit, and/or overview)."""
    import bpy

    cam_col = _get_or_create_collection("Rig_Japan_Verify_Cameras", scene.collection)
    enrichment_specs = [
        {
            "filename": "en_01_tea_fusuma_noren.png",
            "cam_name": "Cam_EN_01_Tea_Fusuma_Noren",
            "pos_three": (10.75, 1.82, 7.25),
            "target_three": (13.55, 1.44, 4.70),
            "fov_deg": 56.0,
        },
        {
            "filename": "en_02_torii_map_vending.png",
            "cam_name": "Cam_EN_02_Torii_Map_Vending",
            "pos_three": (-1.15, 1.55, 16.55),
            "target_three": (-0.65, 1.32, 12.50),
            "fov_deg": 56.0,
        },
        {
            "filename": "en_03_zen_gravel_nobori.png",
            "cam_name": "Cam_EN_03_Zen_Gravel_Nobori",
            "pos_three": (12.15, 2.55, -0.35),
            "target_three": (12.20, 1.25, -8.20),
            "fov_deg": 54.0,
        },
        {
            "filename": "en_04_onsen_noren.png",
            "cam_name": "Cam_EN_04_Onsen_Noren",
            "pos_three": (-6.03, 1.65, -7.85),
            "target_three": (-10.10, 1.15, -10.15),
            "fov_deg": 48.0,
        },
    ]
    closeup_specs = [
        {
            "filename": "cy_01_vending_torii.png",
            "cam_name": "Cam_CY_01_Vending_Torii",
            "pos_three": (-0.55, 2.22, 18.6),
            "target_three": (-0.50, 2.22, 11.4),
            "fov_deg": 48.0,
        },
        {
            "filename": "cy_02_shrine_kitsune_ema.png",
            "cam_name": "Cam_CY_02_Shrine_Kitsune_Ema",
            "pos_three": (12.55, 2.02, -8.22),
            "target_three": (11.85, 1.78, -11.45),
            "fov_deg": 70.0,
        },
        {
            "filename": "cy_03_tea_tatami_chochin.png",
            "cam_name": "Cam_CY_03_Tea_Tatami_Chochin",
            "pos_three": (10.90, 1.72, 4.50),
            "target_three": (13.45, 1.44, 5.20),
            "fov_deg": 54.0,
        },
        {
            "filename": "cy_04_jizo_sculpture.png",
            "cam_name": "Cam_CY_04_Jizo_Sculpture",
            "pos_three": (-11.35, 0.96, 11.72),
            "target_three": (-11.80, 0.84, 10.20),
            "fov_deg": 36.0,
        },
    ]
    overview_specs = [
        {
            "filename": "jp_01_aerial_overview.png",
            "cam_name": "Cam_JP_01_Aerial_Overview",
            "pos_three": (26.5, 22.5, 25.5),
            "target_three": (0.0, 0.4, 0.2),
            "fov_deg": 38.0,
        },
        {
            "filename": "jp_02_torii_vending_jizo.png",
            "cam_name": "Cam_JP_02_Torii_Vending_Jizo",
            "pos_three": (-3.2, 5.2, 24.5),
            "target_three": (-4.2, 1.3, 11.2),
            "fov_deg": 54.0,
        },
        {
            "filename": "jp_03_koi_bridge_tea_zen.png",
            "cam_name": "Cam_JP_03_Koi_Bridge_Tea_Zen",
            "pos_three": (6.0, 8.5, 13.8),
            "target_three": (12.2, 0.8, 2.0),
            "fov_deg": 50.0,
        },
        {
            "filename": "jp_04_shrine_onsen_bamboo.png",
            "cam_name": "Cam_JP_04_Shrine_Onsen_Bamboo",
            "pos_three": (0.0, 14.5, -2.5),
            "target_three": (0.0, 0.8, -11.2),
            "fov_deg": 64.0,
        },
    ]
    if camera_preset == "enrichment":
        specs = enrichment_specs
    elif camera_preset == "overview":
        specs = overview_specs
    elif camera_preset == "closeup":
        specs = closeup_specs
    elif camera_preset == "all":
        specs = enrichment_specs + closeup_specs + overview_specs
    else:
        specs = enrichment_specs

    cameras: list[tuple[str, Any, dict[str, Any]]] = []
    for spec in specs:
        cdata = bpy.data.cameras.new(spec["cam_name"])
        cdata.type = "PERSP"
        cdata.sensor_fit = "VERTICAL"
        cdata.lens_unit = "FOV"
        cdata.angle = math.radians(spec["fov_deg"])
        cdata.clip_start = 0.1
        cdata.clip_end = 180.0

        cobj = bpy.data.objects.new(spec["cam_name"], cdata)
        cobj.location = three_to_blender(spec["pos_three"])
        _orient_object_toward(cobj, three_to_blender(spec["target_three"]))
        cam_col.objects.link(cobj)
        cameras.append((spec["filename"], cobj, spec))

    scene.camera = cameras[0][1]
    return cameras


def render_verification_views(
    scene: Any,
    groups: dict[str, Any],
    layout: dict[str, Any],
    renders_dir: Path,
    render_width: int,
    render_height: int,
    samples: int,
    camera_preset: str = "closeup",
) -> list[Path]:
    """Render headless Cycles CPU AgX verification PNGs with cabin cutout proxy."""
    import bpy

    configure_cycles_cpu(scene, samples=samples, exposure=-0.05)
    scene.render.resolution_x = int(render_width)
    scene.render.resolution_y = int(render_height)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"

    _set_world_kyoto_dusk(scene)
    _build_verification_lighting(scene, layout)
    cameras = _create_verification_cameras(scene, camera_preset=camera_preset)

    # Hide invisible collision geometry from Cycles renders while keeping all visuals visible.
    for grp_name, grp_obj in groups.items():
        hide = grp_name in ("Col_Japan_Floors", "Col_Japan_Blockers")
        set_hierarchy_render_visibility(grp_obj, hide)

    # Disable shadow casting on emissive cores, water planes, and display glass.
    for obj in bpy.data.objects:
        if obj.type == "MESH" and (is_emissive_object(obj) or is_glass_object(obj) or is_water_object(obj)):
            if hasattr(obj, "visible_shadow"):
                obj.visible_shadow = False

    renders_dir.mkdir(parents=True, exist_ok=True)
    rendered_paths: list[Path] = []
    proxy_objs: list[Any] = []

    print(
        f"\n[Render] Rendering {len(cameras)} Cycles CPU AgX verification PNGs "
        f"({render_width}x{render_height}, {samples} samples + OIDN)..."
    )
    try:
        proxy_objs = _create_temp_cabin_cutout_proxy(scene)
        for filename, cam_obj, spec in cameras:
            t_r = time.perf_counter()
            scene.camera = cam_obj
            out_path = renders_dir / filename
            scene.render.filepath = str(out_path)
            print(f"  - Rendering {filename} (cam={spec['pos_three']} -> {spec['target_three']}, fov={spec['fov_deg']}°)...")
            bpy.ops.render.render(write_still=True)
            if not out_path.exists() or out_path.stat().st_size == 0:
                raise RuntimeError(f"Expected verification render not written: {out_path}")
            rendered_paths.append(out_path)
            print(
                f"    -> Saved {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB) "
                f"in {time.perf_counter() - t_r:.1f}s"
            )
    finally:
        for obj in proxy_objs:
            mesh = obj.data
            try:
                bpy.data.objects.remove(obj, do_unlink=True)
            except Exception:
                pass
            if mesh is not None and mesh.users == 0:
                bpy.data.meshes.remove(mesh)
        tmp_mat = bpy.data.materials.get("_Tmp_Cabin_Cutout_Mat")
        if tmp_mat is not None and tmp_mat.users == 0:
            bpy.data.materials.remove(tmp_mat)

    return rendered_paths


# ---------------------------------------------------------------------------
# Main Pipeline Entrypoint
# ---------------------------------------------------------------------------


def run_pipeline(args: argparse.Namespace) -> dict[str, Any]:
    """Orchestrate Japan builders -> validation -> material cleanup -> grounding -> .blend/.glb -> 4 renders."""
    import bpy

    t_total = time.perf_counter()
    print("=" * 76)
    print("Japanese Sanctuary Blender Exporter & Cycles CPU Verification Pipeline")
    print(
        f"  Blender {bpy.app.version_string} | samples={args.samples} | "
        f"bake={args.bake_res}px@{args.bake_samples}spp (skip_bake={args.skip_bake}) | "
        f"skip_renders={args.skip_renders} | skip_grounding={args.skip_grounding}"
    )
    print("=" * 76)

    if args.layout.exists():
        layout = json.loads(args.layout.read_text(encoding="utf-8"))
        print(f"[Layout] Loaded {args.layout}")
    else:
        layout = {}
        print(f"[Layout] Note: {args.layout} not found; passing empty layout {{}} to builders.")

    cameras_pois_manifest = load_cameras_pois_manifest(args.cameras_pois)
    print(
        f"[Anchors] Loaded {args.cameras_pois} "
        f"({len(cameras_pois_manifest['chapters'])} chapters, {len(cameras_pois_manifest['pois'])} POIs)"
    )

    # Lazy-import modular builders so standalone syntax/CLI checks work without Blender/siblings.
    from bake_japan_lightmap import bake_japan_lightmap
    from build_japan_enrichment import build_japan_enrichment
    from build_japan_landmarks import build_japan_landmarks
    from build_japan_terrain import build_japan_terrain
    from details import build_all_details
    from details_wave2 import build_all_wave2_details

    # Snapshot existing baked UVMap_Light when `--skip-bake` is set so existing lightmap WebPs stay 100% aligned.
    cached_uv2 = extract_cached_uv2_from_blend(args.blend_out) if (args.skip_bake and not args.skip_details) else {}

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure_cycles_cpu(scene, samples=args.samples, exposure=-0.05)

    groups = create_canonical_groups(scene)

    print("\n[Build] Running build_japan_landmarks...")
    landmarks_res = build_japan_landmarks(layout, groups)
    print("[Build] Running build_japan_terrain...")
    terrain_res = build_japan_terrain(layout, groups)
    print("[Build] Running build_japan_enrichment...")
    enrichment_res = build_japan_enrichment(
        layout,
        groups,
        {m.name: m for m in bpy.data.materials},
    )
    if args.skip_details:
        print("[Build] Skipping details.build_all_details & details_wave2 (--skip-details set).")
        details_res: dict[str, Any] = {"modules_loaded": 0, "total_meshes": 0, "total_tris": 0}
        wave2_res: dict[str, Any] = {"modules_loaded": 0, "total_meshes": 0, "total_tris": 0}
    else:
        print("[Build] Running details.build_all_details...")
        details_res = build_all_details(layout, groups)
        print("[Build] Running details_wave2.build_all_wave2_details...")
        wave2_res = build_all_wave2_details(layout, groups, {m.name: m for m in bpy.data.materials})

    anchors_res = build_cameras_and_pois_anchors(scene, cameras_pois_manifest)

    contract_res = validate_japan_scene_contract(
        layout,
        groups,
        cameras_pois_manifest=cameras_pois_manifest,
        include_detail_pivots=not args.skip_details,
    )
    mat_res = sanitize_japan_materials()

    grounding_res: dict[str, int] = {"tinted_meshes": 0, "preserved_existing": 0}
    if not args.skip_grounding:
        grounding_res = apply_vertex_color_grounding(groups)

    bake_res = bake_japan_lightmap(
        scene=scene,
        groups=groups,
        layout=layout,
        lightmap_out=args.lightmap_out,
        lightmap_mobile_out=args.lightmap_mobile_out,
        bake_res=args.bake_res,
        bake_samples=args.bake_samples,
        skip_bake=args.skip_bake,
    )

    if args.skip_bake and cached_uv2:
        restore_cached_uv2_into_scene(cached_uv2)

    live_pivots_res: dict[str, dict[str, Any]] = {}
    if not args.skip_details:
        live_pivots_res = reattach_live_detail_pivots(groups)

    glb_res = save_blend_and_export_glb(
        blend_out=args.blend_out,
        glb_out=args.glb_out,
        groups=groups,
        layout=layout,
        cameras_pois_manifest=cameras_pois_manifest,
        include_detail_pivots=not args.skip_details,
    )

    rendered_files: list[Path] = []
    if args.skip_renders:
        print("\n[Render] Skipped (--skip-renders set).")
    else:
        rendered_files = render_verification_views(
            scene=scene,
            groups=groups,
            layout=layout,
            renders_dir=args.renders_dir,
            render_width=args.render_width,
            render_height=args.render_height,
            samples=args.samples,
            camera_preset=args.camera_preset,
        )

    elapsed = time.perf_counter() - t_total
    print("\n" + "=" * 76)
    print(f"[DONE] Japanese Sanctuary export pipeline finished in {elapsed:.1f}s")
    print("=" * 76)

    return {
        "landmarks": landmarks_res,
        "terrain": terrain_res,
        "enrichment": enrichment_res,
        "details": details_res,
        "wave2_details": wave2_res,
        "anchors": {k: v for k, v in anchors_res.items() if k != "root"},
        "live_pivots": live_pivots_res,
        "contract": contract_res,
        "materials": mat_res,
        "grounding": grounding_res,
        "lightmap_bake": bake_res,
        "glb": glb_res,
        "renders": [str(p) for p in rendered_files],
        "elapsed_sec": elapsed,
    }


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    run_pipeline(args)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
