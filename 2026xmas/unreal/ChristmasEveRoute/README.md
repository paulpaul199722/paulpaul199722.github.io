# Christmas Eve Route · Unreal source project

This folder is the desktop rendering source for `/2026xmas/`.

## Division of work

- Unreal Engine 5.9 produces the imported landmark meshes, optional offline cinematic exports, and deterministic Movie Render Queue frames.
- The published page uses Three.js + MapLibre + OpenStreetMap/OpenFreeMap for local, real-time browser rendering. It does not open or fetch the MP4 during normal web use.
- iPhone Safari runs the same real-time route scene with the lightweight GLB when available, then falls back to the procedural Three.js scene if the asset cannot load.

## Delivered export contract

- `Content/Landmarks/HKLandmarks_Source.glb` is the Unreal source imported into four static mesh assets.
- `Content/Cinematics/ChristmasEveRoute.umap` contains the night-lit route scene and four composed camera cuts.
- `Content/Cinematics/HKChristmasEve.uasset` is the 24fps, 240-frame level sequence.
- `Content/Cinematics/HKChristmasEve_Render.uasset` is the 1280×720 PNG Movie Render Queue preset.
- `assets/christmas-eve-cinematic.mp4` is an optional offline export encoded from the 240 UE-rendered frames. It is kept for local review and is not loaded by the public page.
- The browser loads `assets/hk-landmarks.opt.glb` through Three.js on desktop and mobile. The opening flight and route motion are rendered in real time from the local GLB and `assets/hk-route.json`.
- `assets/hk-route.json` is the shared, key-free WGS84 route contract. Each walk or MTR segment is converted into an editor-visible `SplineComponent` with WGS84 longitude/latitude/Z mapped to local Unreal centimetres. The same file is consumed by the web page.

## Rebuild and render

Run the Unreal Python commandlet with `tools/build_unreal_cinematic.py`, then launch the project with `HKMoviePipelineExecutor` and encode `Rendered/HKChristmasEve.%04d.png` at 24fps with FFmpeg. The checked-in `build-manifest.txt` records the Unreal asset paths, frame range, route JSON source and generated spline count. If the route file is unavailable, the build reports `route_source_status=missing` and keeps the older camera fallback without inventing a straight-line pedestrian route.

## Route anchors

- Kai Tak
- Victoria Harbour
- Wan Chai
- Lee Tung Avenue
- Central / Statue Square

The project is intentionally a minimal Blueprint project so it opens on macOS without a compiler toolchain.

## Blender material pass

`tools/retint_hk_landmarks_blender.py` imports the shared GLB into Blender 5.3, retints the former burgundy accent to `MidnightBlue`, smooths the mesh normals, exports the canonical source GLB, and then `gltf-transform optimize --compress meshopt` produces the mobile `hk-landmarks.opt.glb`. Three.js loads that optimized local file at runtime.
