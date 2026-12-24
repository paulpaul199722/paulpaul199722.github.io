# Christmas Eve Route · Unreal source project

This folder is the desktop rendering source for `/2026xmas/`.

## Division of work

- Unreal Engine 5.9 produces the imported landmark meshes, the desktop cinematic, and deterministic Movie Render Queue frames.
- The published page stays Three.js + MapLibre + OpenStreetMap/OpenFreeMap for real-time interaction.
- iPhone Safari keeps the procedural Three.js fallback and only loads optional Unreal exports when the device budget allows.

## Delivered export contract

- `Content/Landmarks/HKLandmarks_Source.glb` is the Unreal source imported into four static mesh assets.
- `Content/Cinematics/ChristmasEveRoute.umap` contains the night-lit route scene and four composed camera cuts.
- `Content/Cinematics/HKChristmasEve.uasset` is the 24fps, 240-frame level sequence.
- `Content/Cinematics/HKChristmasEve_Render.uasset` is the 1280×720 PNG Movie Render Queue preset.
- `assets/christmas-eve-cinematic.mp4` is encoded from the 240 UE-rendered frames and is loaded on desktop for intro and finale playback.
- The browser loads `assets/hk-landmarks.opt.glb` through Three.js on desktop and mobile. The MP4 is hidden below 960px and with reduced motion enabled.

## Rebuild and render

Run the Unreal Python commandlet with `tools/build_unreal_cinematic.py`, then launch the project with `HKMoviePipelineExecutor` and encode `Rendered/HKChristmasEve.%04d.png` at 24fps with FFmpeg. The checked-in `build-manifest.txt` records the Unreal asset paths and frame range.

## Route anchors

- Kai Tak
- Victoria Harbour
- Wan Chai
- Lee Tung Avenue
- Central / Statue Square

The project is intentionally a minimal Blueprint project so it opens on macOS without a compiler toolchain.
