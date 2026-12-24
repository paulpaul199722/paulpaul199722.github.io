# Christmas Eve Route · Unreal source project

This folder is the desktop rendering source for `/2026xmas/`.

## Division of work

- Unreal Engine 5.9 produces high-quality landmark assets, cinematic intro footage, and desktop renders.
- The published page stays Three.js + MapLibre + OpenStreetMap/OpenFreeMap for real-time interaction.
- iPhone Safari keeps the procedural Three.js fallback and only loads optional Unreal exports when the device budget allows.

## Planned export contract

- `Content/Landmarks/*.glb` is the source for optional Three.js landmark replacements.
- `Content/Cinematics/*.mp4` is the desktop intro/finale footage source.
- Keep final web exports compressed and outside the initial mobile code path.

## Route anchors

- Kai Tak
- Victoria Harbour
- Wan Chai
- Lee Tung Avenue
- Central / Statue Square

The project is intentionally a minimal Blueprint project so it opens on macOS without a compiler toolchain.
