# Kyoto Sanctuary — Playstyle A + B + C Fusion Art & Blender MCP Pipeline

End-to-end single-source-of-truth workflow uniting:
- **Nano Banana 2D Art & Seamless PBR Enrichment** (`art_manifest.json` v2.0.0 + `enrich-pipeline.mjs`)
- **Playstyle A (Codrops "Blender to Three.js and Back" Tips #2 & #4)** — Bidirectional `Japan_Cameras_POIs` (`Cam_Story_*`, `Cam_Target_*`, `POI_*`) anchors + live split animated pivots (`Furin_WindChime_Pivot`, `Ukibune_Sake_Tray_Pivot`)
- **Playstyle B (`LTSHPjxuwlw` 02:21 + Pitfall #3 AI Mesh Hygiene)** — Dual-mode `mcp_live_sync.py` + `blender-mcp-bridge.mjs` supporting live `uvx mcp-for-blender` (`127.0.0.1:9876`) with automatic headless `/opt/homebrew/bin/blender` fallback
- **Playstyle C (Jesse Zhou Live `CanvasTexture` + Cycles UV2 + Dual-Tier Meshopt GLB)** — Live 1.5 Hz Jihanki showcase (`vendingCanvas.ts`), 2K/1K OIDN Cycles `UVMap_Light` (`TEXCOORD_1`) lightmaps, and `optimize-japan-glb.mjs`

> **中文摘要**：本文件整合 **玩法 A + B + C** 完整管線：
> 1. **Nano Banana 2D 圖集與無縫 PBR**：由 `art_manifest.json`（`v2.0.0`）驅動 `npm run enrich:atlas` 生成 `Sanctuary_Art_Atlas.png`、`sanctuary_art_uv.json` 與 6 組無縫 PBR 貼圖。
> 2. **玩法 B — Blender MCP 即時同步／離線無頭 AI 網格健檢（Pitfall #3）**：透過 `blender-mcp-bridge.mjs` 連接即時 `uvx mcp-for-blender`（`127.0.0.1:9876`）或自動回退本地無頭 `/opt/homebrew/bin/blender`，執行 `mcp_live_sync.py` 檢查破面（non-manifold）、殘留縮放/旋轉、UV0/UV2 重疊與底面中心軸心點（bottom-center pivot），並支援 `bmesh` 非破壞自動修復與 `< 5s` Meshopt 開發版 GLB 匯出。
> 3. **玩法 A — `Cam_Story_*` / `Cam_Target_*` / `POI_*` 雙向同步**：在 Blender `(xb, yb, zb)` 與 Three.js `(xb, zb, -yb)` 之間雙向同步故事鏡頭與互動地標座標至 `cameras_pois_manifest.json`。
> 4. **Cycles UV2 烘焙 + `optimize-japan-glb.mjs` + 玩法 C 即時貼圖**：烘焙 2K/1K OIDN `UVMap_Light` 並打包雙端 Meshopt + WebP GLB（完整保留資料錨點與 `extras`），搭配前端 `vendingCanvas.ts` 實現零額外 Draw Call 的即時自販機螢幕。

---

## End-to-End Playstyle A + B + C Workflow / 完整流程

```text
[0] Nano Banana 2D Concept Plates (home-src/blender/art_pipeline/plates/*.png)
       │  npm run enrich:atlas  (reads art_manifest.json v2.0.0)
       ▼
    Sanctuary_Art_Atlas.png + sanctuary_art_uv.json + textures/pbr/*.png
       │
[1] Playstyle B: AI / Sculpted Mesh Hygiene Audit (LTSHPjxuwlw Pitfall #3)
       │  node home-src/scripts/blender-mcp-bridge.mjs --audit-mesh [--target <Obj> --repair]
       │  (live uvx mcp-for-blender @ 127.0.0.1:9876  OR  headless /opt/homebrew/bin/blender)
       ▼
    Checks: <= max_tris (12,000), 0 non-manifold edges (破面), unit scale & zero rot,
            valid/non-overlapping UV0 & UVMap_Light (UV2), bottom-center pivot (軸心點)
       │
[2] Playstyle A: Cam_Story_* / Cam_Target_* / POI_* Bidirectional Sync (Codrops Tips #2 & #4)
       │  node home-src/scripts/blender-mcp-bridge.mjs --sync-cameras
       │  node home-src/scripts/blender-mcp-bridge.mjs --preview-chapter 0
       ▼
    Blender (xb, yb, zb) <==> Three.js (xb, zb, -yb) in cameras_pois_manifest.json
       │
[3] Fast Live Iteration (< 5s, skips 2K lightmap re-bake) vs Production Cycles UV2 Bake
       ├── Dev (< 5s): node home-src/scripts/blender-mcp-bridge.mjs --fast-export
       └── Prod Bake : /opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \
                         --python home-src/blender/export_japan_world.py
                       -> bakes 2K/1K OIDN UV2 (japan_lightmap[_mobile].webp) + japan_sanctuary_raw.glb
       │
[4] Dual-Tier GLB Optimization & Playstyle C Runtime
       │  node home-src/scripts/optimize-japan-glb.mjs --profile both --json
       ▼
    home-src/public/models/japan_sanctuary.glb & japan_sanctuary_mobile.glb
    (preserves Japan_Cameras_POIs, Cam_Story_*, Cam_Target_*, POI_*, extras, Furin/Ukibune pivots)
    + Three.js runtime: vendingCanvas.ts (1.5 Hz CanvasTexture), japanWorld.ts, cinemaChapters.ts
```

---

## Directory Layout / 目錄結構

```text
home-src/
├── blender/
│   ├── art_manifest.json               # v2.0.0 Single Source of Truth (plates, PBR, atlas, mcpBridge)
│   ├── cameras_pois_manifest.json      # Synced Cam_Story_00..05, Cam_Target_00..05 & POI_* anchors
│   ├── japan_layout.json               # 36m x 34m Sanctuary spatial contract & prop pivots
│   ├── japan_sanctuary.blend           # Master editable Blender 5.3 scene
│   ├── mcp_live_sync.py                # Dual-mode MCP / headless audit, camera sync, preview & fast GLB
│   ├── export_japan_world.py           # Full headless world builder + Cycles UV2 baker + raw GLB exporter
│   ├── bake_japan_lightmap.py          # 2K/1K Cycles OIDN UVMap_Light (TEXCOORD_1) RGB baker
│   ├── art_pipeline/
│   │   ├── README.md                   # This guide
│   │   └── plates/                     # Lossless Nano Banana PNG source plates
│   │       ├── fusuma_gold.png         # Q1: Kyoto Rimpa gold-leaf pine, maple & cranes
│   │       ├── sanctuary_map.png       # Q2: Hand-painted woodblock Kyoto sanctuary map
│   │       ├── karesansui_gravel.png   # Q3: Top-down raked Shirakawa Zen white gravel
│   │       ├── noren_scroll.png        # Q4: Indigo Aizome noren + Sumi-e mountain scroll
│   │       ├── kyoto_moss_stone.png    # Seamless temple moss & mossy Kyoto granite source plate
│   │       └── lacquer_cedar_tile.png  # Seamless urushi lacquer, cedar, kawara tile & bamboo source
│   └── textures/
│       ├── Sanctuary_Art_Atlas.png     # Generated 1024x1024 RGB atlas
│       ├── sanctuary_art_uv.json       # Safe-inset UV0 coords [uMin, vMin, uMax, vMax]
│       └── pbr/                        # Generated 512x512 seamless Japan_*_Albedo.png PBR maps
├── scripts/
│   ├── blender-mcp-bridge.mjs          # Node CLI: live 127.0.0.1:9876 MCP <-> headless Blender bridge
│   ├── enrich-pipeline.mjs             # Atlas + PBR + headless Blender + GLB orchestrator (`npm run enrich`)
│   └── optimize-japan-glb.mjs          # Dual-tier Meshopt + WebP optimizer & strict self-auditor
└── src/scene/
    └── vendingCanvas.ts                # Playstyle C: 1.5 Hz 256x256 live Jihanki CanvasTexture controller
```

---

## Stage-by-Stage Commands / 各階段常用指令

Run from repo root (or adjust relative paths when inside `home-src/`):

### 0. Nano Banana Atlas & Seamless PBR (`npm run enrich`)

```bash
# Rebuild Sanctuary_Art_Atlas.png, sanctuary_art_uv.json, and 6 seamless PBR maps (<180KB DT / <80KB MB)
npm --prefix home-src run enrich:atlas

# Full enrichment: Atlas/PBR -> Headless Blender export + Cycles bake -> Dual GLB optimization
npm --prefix home-src run enrich

# Fast full enrichment skipping verification renders + Vite production build into ../home/
npm --prefix home-src run enrich -- --skip-renders --build
```

### 1. Live `uvx mcp-for-blender` Setup & Bridge Status (Playstyle B)

```bash
# Inspect live MCP socket (127.0.0.1:9876), uvx availability, and headless Blender fallback
node home-src/scripts/blender-mcp-bridge.mjs --status

# Print ready-to-paste `uvx mcp-for-blender` MCP client JSON & Blender 5.3 addon steps
node home-src/scripts/blender-mcp-bridge.mjs --print-mcp-config
```

Minimal MCP server entry for Antigravity / Claude Desktop / Cursor:

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": ["mcp-for-blender"]
    }
  }
}
```

### 2. AI / Sculpted Mesh Hygiene Audit (Pitfall #3)

`mcp_live_sync.audit_ai_mesh_hygiene(obj_name_or_all=None, max_tris=12000, auto_repair=False)` enforces:
- **Triangle budget**: flags meshes exceeding `max_tris` (default `12,000`).
- **Manifold topology (破面)**: counts open boundary edges, multi-face/wire non-manifold edges, loose vertices, and zero-area faces.
- **Residual transforms**: flags non-unit `scale` (`!= 1.0`) or residual `rotation` (`!= 0.0`).
- **UV0 & UV2 (`UVMap_Light`)**: verifies UV0 presence, UV2 presence on baked meshes, `[0, 1]` UV2 bounds, and 2D spatial-hash triangle overlap checks.
- **Bottom-center pivot (軸心點)**: checks local `(center_x, center_y, min_z)` alignment within `0.02m`.
- **`auto_repair=True`**: uses `bmesh` to weld doubles (`0.0001m`), drop loose/zero-area faces, recalculate outward normals, bake residual rotation/scale into mesh data, generate missing triplanar UV0 / packed 3x2 UV2, and shift origin to bottom-center without shifting world geometry.

```bash
# Read-only hygiene audit across japan_sanctuary.blend (auto-uses live MCP or headless Blender)
node home-src/scripts/blender-mcp-bridge.mjs --audit-mesh

# Targeted Pitfall #3 audit + non-destructive bmesh auto-repair on a new AI mesh
node home-src/scripts/blender-mcp-bridge.mjs --audit-mesh --target My_AI_Lantern --repair --save-blend
```

### 3. Bidirectional Camera & POI Sync + Chapter Look-Dev (Playstyle A)

Converts Blender `(+X, +Y_back, +Z_up)` <-> Three.js/glTF `(+X, +Y_up, +Z_front)` via `Three = (xb, zb, -yb)`:

```bash
# Pull live Cam_Story_*, Cam_Target_*, POI_* Empties from Blender -> cameras_pois_manifest.json
node home-src/scripts/blender-mcp-bridge.mjs --sync-cameras

# Push edited cameras_pois_manifest.json coordinates -> Blender Japan_Cameras_POIs Empties
node home-src/scripts/blender-mcp-bridge.mjs --sync-cameras --direction manifest_to_scene --save-blend

# Snap active Blender render/viewport camera to Cam_Story_02 -> Cam_Target_02
node home-src/scripts/blender-mcp-bridge.mjs --preview-chapter 2
```

### 4. Fast Dev GLB (< 5s) vs Production Cycles UV2 + `optimize-japan-glb.mjs`

```bash
# Fast < 5s Meshopt dev GLB export (preserves extras & UVMap_Light without re-baking 2K Cycles)
node home-src/scripts/blender-mcp-bridge.mjs --fast-export

# Full production Cycles 2K/1K OIDN UV2 bake + raw GLB export
/opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \
  --python home-src/blender/export_japan_world.py -- --skip-renders

# Dual-tier production GLB optimization (Desktop Ultra + Mobile Eco, LockBorder-only, 0 PhysExt)
node home-src/scripts/optimize-japan-glb.mjs --profile both --json
```

---

## Adding New Artwork / 如何新增 Nano Banana 美術素材

1. **Drop plate into `plates/`（放入圖片）**:
   Save a clean PNG (`512x512` or `1024x1024`) into `home-src/blender/art_pipeline/plates/your_art.png`.
2. **Register in `art_manifest.json`（登記清單）**:
   Add an entry in `plates` and a tile in `tiles` with a non-overlapping `atlasRect: [x, y, w, h]`, a safe mip padding `insetPx` (`6`–`8`), optional `cropPx` / `cropNorm`, and a `treatment` (`plate`, `map_header_calligraphy`, `noren_crest`, `scroll_mount`, or `nobori_banner`).
3. **Audit & rebuild（檢查與重建）**:
   - Run `npm --prefix home-src run enrich:atlas` and confirm WebP budgets (`< 180 KB` Desktop / `< 80 KB` Mobile).
   - If you imported an AI-generated 3D mesh, run `blender-mcp-bridge.mjs --audit-mesh --target <YourMesh> --repair` before baking.
   - Run `npm --prefix home-src run enrich -- --skip-renders --build` to bake Cycles UV2, optimize Desktop/Mobile GLBs, and emit production assets to `home/`.
