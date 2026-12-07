# CC0 3D Asset Licenses & Provenance

Every `.glb` file in `home-src/blender/assets_cc0/` is strictly **100% CC0 1.0 Universal (Public Domain Dedication)** — free for personal, educational, and commercial use with zero attribution restrictions, no Royalty-Free (RF) clauses, and no CC-BY obligations.

## Included Asset Packs

| Subdirectory | Pack Name | Author | Official Source URL | GLB Mirror / Distribution | License | Verification Date |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `kenney/` | **Furniture Kit** (140 assets) | Kenney (`kenney.nl`) | https://kenney.nl/assets/furniture-kit | https://github.com/shorepine/kenney/tree/main/3d/furniture | **CC0 1.0 Universal** ([creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)) | 2026-12-07 |
| `kenney/` | **Nature Kit** (330 assets) | Kenney (`kenney.nl`) | https://kenney.nl/assets/nature-kit | https://github.com/shorepine/kenney/tree/main/3d/nature | **CC0 1.0 Universal** ([creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)) | 2026-12-07 |
| `quaternius/` | **Ultimate House Interior Pack** | Quaternius (`quaternius.com`) | https://quaternius.com/packs/ultimatehomeinterior.html | https://github.com/trebeljahr/quaternius-showcase/tree/main/public/glb/house_interior_pack | **CC0 1.0 Universal** ([creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)) | 2026-12-07 |
| `quaternius/` | **Ultimate Nature Pack** | Quaternius (`quaternius.com`) | https://quaternius.com/packs/ultimatenature.html | https://github.com/trebeljahr/quaternius-showcase/tree/main/public/glb/nature_pack | **CC0 1.0 Universal** ([creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/)) | 2026-12-07 |

## License Policy Confirmation
- **Allowed**: CC0 1.0 Universal (Public Domain) only.
- **Excluded**: BlenderKit Royalty-Free (RF), Standard/Editorial licenses, CC-BY, CC-BY-SA, CC-BY-NC, and all commercial/paid packs.
- **Note on Attribution**: Although CC0 requires no attribution, credit to **Kenney (`www.kenney.nl`)** and **Quaternius (`quaternius.com`)** is documented here for full transparency and auditability.

## Blender Import Notes
- All 46 `.glb` files are verified binary glTF 2.0 (`glTF` magic header `0x46546C67`, zero external textures, lightweight vertex/material assets).
- **Scale normalization**: Kenney furniture assets are authored at ~0.5x miniature unit scale (e.g., `desk.glb` height `0.38m`), while Quaternius assets contain FBX-derived `scale: [100, 100, 100]` node transforms yielding mixed raw dimensions (e.g., `Couch_L.glb` `5.61m` wide). Phase 2 Blender `bpy` import scripts should always normalize imported asset bounding boxes to target architectural meter dimensions listed in `manifest.json` and replace/tint materials to fit the Modern Nordic Dark-Timber & Glass palette.
