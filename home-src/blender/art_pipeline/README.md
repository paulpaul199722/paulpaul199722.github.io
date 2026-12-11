# Kyoto Sanctuary — Nano Banana Art Enrichment Pipeline

Repeatable single-source-of-truth pipeline converting curated **Nano Banana** 2D concept plates into a dual-tier `Sanctuary_Art_Atlas.png`, Blender 5.3 UV0 world assets, and compressed Desktop/Mobile WebGL GLBs.

> **中文摘要**：本目錄為「AI（Nano Banana）→ 圖集（Atlas）→ Blender 5.3 → 雙端 GLB」可重複美術增強管線。只需將新圖檔放入 `plates/`、在 `art_manifest.json` 登記座標與處理方式，執行 `npm run enrich` 即可一鍵更新 3D 秘境世界。

---

## Directory Layout / 目錄結構

```text
home-src/
├── blender/
│   ├── art_manifest.json               # Single source of truth (plates, tile rects, treatments, WebP budgets)
│   ├── art_pipeline/
│   │   ├── README.md                   # This guide
│   │   └── plates/                     # Lossless PNG source plates (versioned inside repo)
│   │       ├── fusuma_gold.png         # Q1: Kyoto Rimpa gold-leaf pine, maple & cranes
│   │       ├── sanctuary_map.png       # Q2: Hand-painted woodblock Kyoto sanctuary map
│   │       ├── karesansui_gravel.png   # Q3: Top-down raked Shirakawa Zen white gravel
│   │       └── noren_scroll.png        # Q4: Indigo Aizome noren + Sumi-e mountain scroll
│   └── textures/
│       ├── Sanctuary_Art_Atlas.png     # Generated 1024×1024 RGB atlas
│       └── sanctuary_art_uv.json       # Generated safe-inset UV0 coords [uMin, vMin, uMax, vMax]
└── scripts/
    └── enrich-pipeline.mjs             # Repeatable Node/sharp + Blender + GLB orchestrator
```

---

## Quick Commands / 常用指令

Run from `home-src/` (or prepend `home-src/` from repo root):

```bash
# 1. Rebuild Sanctuary_Art_Atlas.png + sanctuary_art_uv.json + verify WebP budgets (<180KB / <80KB)
npm run enrich:atlas

# 2. Full enrichment: Atlas -> Headless Blender export -> Desktop & Mobile GLB optimization
npm run enrich

# 3. Full enrichment skipping Cycles verification renders (fast) + Vite production build to ../home/
npm run enrich -- --skip-renders --build
```

---

## Adding New Artwork / 如何新增 Nano Banana 美術素材

1. **Drop plate into `plates/`（放入圖片）**:
   Save a clean PNG (recommended `512×512` or `1024×1024`) into `home-src/blender/art_pipeline/plates/your_art.png`.
2. **Register in `art_manifest.json`（登記清單）**:
   Add an entry in `plates` and a tile in `tiles` with a non-overlapping `atlasRect: [x, y, w, h]`, a safe mip padding `insetPx` (`6`–`8`), optional `cropPx` / `cropNorm`, and a `treatment` (`plate`, `map_header_calligraphy`, `noren_crest`, `scroll_mount`, or `nobori_banner`).
3. **Run the pipeline（執行管線）**:
   - Run `npm run enrich:atlas` first and inspect `Sanctuary_Art_Atlas.png` + `sanctuary_art_uv.json` (confirm zero tofu glyphs, zero seam bleed, and WebP `< 180 KB` Desktop / `< 80 KB` Mobile).
   - Map your target Blender mesh UV0 to `sanctuary_art_uv.json["tiles"]["<your_tile>"]["uv"]`.
   - Run `npm run enrich -- --skip-renders --build` to regenerate `.blend`, Desktop/Mobile `.glb`, and `home/` static assets.
