# `/home/` 編輯級 Three.js 建築桌面標本設計總綱

> **適用範圍：** `/Users/paul/Dev/paulpaul199722.github.io/home/`（零構建靜態 GitHub Pages 個人主頁）。  
> **上游依據：** 嚴格繼承 [ANTI_AI_SLOP_MANIFESTO.md](./ANTI_AI_SLOP_MANIFESTO.md) 全文約束，整合 Wave 1 十項專題研究（`#112`–`#121`）與 Wave 2 鎖定介面契約（`#122`）。  
> **核心目標：** 以「建築事務所桌面實體模型（Architectural Desk Specimens）」取代泛濫的賽博龐克 3D 裝飾，將四個日常工具（`/ielts8/`、`/1takepass/`、`/workout/`、`/pillsreminder/`）轉化為可檢視、會落地、零待機耗電、且離線或停用 WebGL 時無縫退回建築線稿 SVG 的博物館標本台。

---

## 1. 美學憲章與五大鐵律

### 1.1 獨立工作室視覺參照（非賽博龐克）
1. **Corentin Bernadou（Awwwards SOTD）：** 嚴謹瑞士版式網格與紙面色系，Three.js 幾何體棲息於編輯欄位內，絕不覆蓋或搶奪正文閱讀權。
2. **Garden Eight（東京／哥本哈根，Awwwards SOTM）：** 日式負空間（間）配合啞光、具重量感的實體物件，以比例與光影承載質感而非發光特效。
3. **Teenage Engineering：** 工程規格表搭配單一可轉動實體機件，由擴散柔光棚（`PMREM`）照明、具柔和接地影與紮實阻尼手感。

### 1.2 十大 Three.js「AI 味」硬禁令（觸犯即退件）
1. 預設幾何加發光（`TorusKnot`、懸浮圓球／立方體配霓虹或彩虹色散著色器）。
2. 科幻星空粒子（`Points`）、旋轉線框地球、發光網格地面或扭曲液態球。
3. 泛光與後處理拐杖（`UnrealBloomPass`、色差、掃描線、重霧掩蓋簡陋建模）。
4. 全螢幕 3D 壓在中文正文後方（破壞 APCA `|Lc| >= 60` 與 WCAG `>= 4.5:1` 閱讀對比）。
5. **黑灰畫布矩形框（Box Edge）：** 不透明背景或未羽化陰影邊緣，在 `#F1F0ED`／`#161D1A` 紙面上切出明顯方框。
6. 永動浮動與待機燒電（`Math.sin(t)` 漂浮、持續自轉、無休眠 `requestAnimationFrame`）。
7. 無倒角塑膠感（尖銳零倒角立方體、單一 `roughness: 0.5`、無柔光棚、缺 `ACESFilmicToneMapping`）。
8. 四色高飽和彩虹對打，或深色模式淪為螢光綠霓虹。
9. 阻塞首屏繪製的 3D 載入、畫布掛載引發 CLS 跳動、或行動端拖曳劫持垂直捲動。
10. 無退回機制、離線或停用 WebGL 噴出 `console.error`、`<canvas>` 搶奪鍵盤焦點、或無視 `prefers-reduced-motion: reduce`。

### 1.3 `/home/` 編輯級 Three.js 五大鐵律
*色票錨點鎖定自 `home/styles.css`：淺色底紙 `--paper-canvas` `#FBFAF8`（`oklch(0.985 0.003 95)`）／凹面標本台 `--paper-recessed` `#F1F0ED`（`oklch(0.955 0.004 95)`）／牛津松綠 `--pine` `#025134`（`oklch(0.385 0.085 161)`）；深色底紙 `#0F1411`（`oklch(0.185 0.010 164)`）／凹面 `#161D1A`（`oklch(0.222 0.011 164)`）／松綠 `#79CEA2`（`oklch(0.785 0.105 160)`）。*

1. **一處焦點，安靜版面：** 3D 僅限於左側 `.dossier` 標本台，絕不侵入右側無框文字清單；`1280×800` 首屏四個工具必須完整可見。
2. **先造型、再材質、後光影：** 四件物件全部對應 Paul 真實日常用品，採統一博物館模型比例、實體倒角與高解析向量貼圖，共享 6 種紀律化材質。
3. **雙主題無縫紙面接地：** 透明預乘畫布（`alpha: true, premultipliedAlpha: true`）疊加徑向羽化接地影，淺色為暖日光攝影棚、深色為低眩光夜間棚燈配受控輪廓反光板，畫布外緣與紙面色差 `ΔRGB <= 2/255`。
4. **靜止即完全不動，有意圖才受控響應：** 待機 `0 fps`（無常駐 `rAF`）；切換工具與拖曳檢視使用閉式臨界阻尼彈簧（零過沖），完成後 `< 800ms` 內自動休眠；減少動態模式下 `0ms` 單幀定格。
5. **首屏 0ms 不阻塞、0.000 CLS、靜態 SVG 零誤差退回：** 內嵌單線寬建築 SVG 佔據完全相同的版位即時繪製，Three.js 於首次繪製後延遲動態 `import()`；任一故障情境靜默保留 SVG（`0` 條 `console.error`）。

---

## 2. 空間佈局決策：Option A 博物館標本台

### 2.1 三種佈局方案對比

| 評估維度 | **Option A（勝出）：左欄 `.dossier` 頂部整合標本台** | Option B：全寬頁首雕塑橫幅 | Option C：全頁背景畫布＋懸浮物件 |
|---|---|---|---|
| **`1280×800` 首屏四工具** | **通過。** 右欄四列完全不受影響（第 4 列底部仍位於 `y = 778–793px`）；原左欄止於 `y ≈ 523px`，騰出 `~255px` 空間容納 `160px` 標本台，左右高度平衡（`~706px` vs `793px`）。 | **失敗。** 頁首橫幅將第 4 列「四日食藥表」推落至 `y > 950px`，違反「作品優先」原則。 | **失敗。** `1280px` 兩側邊距僅 `48px`，無法安放模型；置於正文後方直接破壞閱讀對比。 |
| **文字遮擋與對比** | **零遮擋。** 模型置於凹面紙質標本台（`--paper-recessed`），與排版完全分離。 | 零遮擋，但像行銷 Hero 而非日常工具主頁。 | 高風險，容易干擾繁體中文筆畫識別。 |
| **Hover／Focus 語意連動** | **天然一體。** `.dossier` 本就隨右欄滑過／鍵盤聚焦與香港時段即時切換，整合後形成「實體標本＋路徑＋規格表」完整圖版。 | 與單一工具狀態割裂。 | 「懸浮」違背桌面實體接地概念。 |
| **GPU 負荷與無縫度** | **最佳。** 桌面畫布僅 `~342×160px`（`2×` DPR 約 `0.22M` 像素），省電且邊緣易於完全消隱。 | 畫布寬 `4×`，兩側留白空洞。 | 全視口畫布高達 `~4M` 像素（`20×` 負荷），拖累續航。 |

### 2.2 響應式單一畫布結構與像素預算
全站僅建立**一個** `<div class="specimen-stage" id="specimen-stage">` 置於 `<aside class="dossier">` 最上方（位於 4 個 `.dossier-panel` 之上，以 `1px solid var(--hairline)` 分隔），免去重複 WebGL Context 與 DOM 搬移：

- **桌面雙欄（`>= 60rem`，如 `1280×800`、`1440×900`）：** 標本台高 **`160px`**，下方接 `specimen-caption-bar`（型錄標題＋細指標限定「拖曳檢視」提示）與 4 行 `<dl>` 規格表（`min-block-size: 10.75rem` 防切換高度跳動）；細指標隱藏 `.specimen-tabs`，由右側 1–4 列 Hover／Focus 驅動。左欄總高 **`~706px`**（`<= 760px` 上限），右欄四列止於 **`<= 793px`**，全數位於 `800px` 折線內。
- **平板（`48rem–59.99rem`，如 `768×1024`）：** `.dossier-panel` 隱藏以防與主清單重複；標本台高 **`136px`**，左側展示模型、右側並排標題列與 `2×2` 的 `44px` 切換鈕，避免超寬扁畫布比例。
- **手機（`375×812` 與 `320×568`）：** 隱藏 `.dossier-panel`，呈現緊湊標本台（`375px` 高 **`120px`**、`320px` 高 **`112px`**）配底部單排 `44px` 高的 4 格 `.specimen-tabs`（`IELTS`、`1A 筆試`、`訓練`、`食藥表`）。`375×812` 上 `.dossier` 止於 `y ≈ 392px`，第一工具「`IELTS 8.0 每日 10 分鐘`」完整正文與按鈕於 `y ≈ 412–688px` **100% 位於首屏**；`320px` 下 `0px` 水平捲動。

---

## 3. 四件式建築桌面模型與純程式幾何藍圖

### 3.1 共同尺度、倒角與 Three.js r186 建構規範
- **包圍球與接地：** 四件模型全數收斂於直徑 **`~2.2` 世界單位**（半徑 `1.02–1.09`，正規化 `maxDim <= 1.80`），透過 `normalizeSpecimen()` 計算 `Box3` 使底部精準貼齊 **`y = 0.000`**、水平中心對齊 `(0, 0)`。
- **固定機位：** `PerspectiveCamera`（`FOV 28–30°`，俯角約 `25°`，注視點 `(0, 0.36, 0)`），切換工具時視覺體積一致、無裁切。
- **統一雙物件不對稱構圖：** 每組模型均由「1 件主體水平／落地器物＋1 件次要垂直或斜向配件」組成，全數使用圓角倒角（`bevelEnabled: true, bevelSegments: 2–3`）。
- **Three.js r186 關鍵幾何紀律（`home/scene3d-objects.js`）：**
  1. **`mergeClean(geos)` 修正索引衝突：** r186 的 `ExtrudeGeometry` 為 non-indexed，而 `LatheGeometry`／`CylinderGeometry`／`CapsuleGeometry` 為 indexed；合併前必須統一 `toNonIndexed()`、補齊 `uv`、清除多餘屬性，再經 `mergeGeometries` ＋ `mergeVertices(raw, 1e-5)` 並即時 `dispose()` 中間幾何體。
  2. **向量貼花獨立薄片：** 避免在 `ExtrudeGeometry` 端面直接套用 `CanvasTexture`（世界座標 UV 會跑版），一律使用正規化 UV 的 `PlaneGeometry`／`CircleGeometry`／開放柱面貼片，浮出宿體 `+0.002` 單位並開 `polygonOffset: true`（`factor: -1, units: -1`），貼圖設 `SRGBColorSpace` 與 `anisotropy: 4`。
  3. **`CapsuleGeometry` r186 五參數簽名：** `new THREE.CapsuleGeometry(radius, middleHeight, capSegments, radialSegments, heightSegments)`。
  4. **零洩漏釋放 `disposeGroup(root, sharedMaterialSet)`：** 僅釋放標本專屬幾何、專屬貼花材質與 `userData.ownedTextures`，保留 6 種共享庫材質與 `PMREM` 貼圖交由全域 teardown 處理。

### 3.2 四件標本詳細規格

| ID 與主題 | 主體＋伴隨構件（落地 `y = 0.000`） | 專屬 `CanvasTexture` 向量標記 | `heroYaw` | `shadowFootprint` | 幾何 / Draw Call / 三角形 |
|---|---|---|---|---|---|
| **`ielts8`**<br>精裝詞彙書匣 | 展開布面精裝詞彙本（`±3.5°` 雙封面＋圓書脊，牛津松綠布紋）＋雙側 Bézier 拱形書頁塊（微階梯切口）＋松綠絲質燕尾書籤帶垂落紙面＋右上角斜插 2 張 Leitner 詞卡。 | `512×512`：左頁 `B2–C1 · 08` 標頭與週日 80 字書寫格線；右頁詞條結構與松綠邊線；書頁切口橫向紙層細紋。 | `-24°`（切換微偏 `-4°`） | `[0.84, 0.72]` | `4` 幾何<br>`4`（含地 `6`）<br>`~2,136` tris |
| **`1takepass`**<br>香港路牌車道模型 | 左後：陽極鋁法蘭底座＋立柱＋香港官方八角形路牌（背附雙鋁支架）；右前：承襲 `1takepass/scene3d.js` 擠出車身輪廓之 `0.52×` 建築縮尺 1A P 牌房車（牛津松綠緞漆＋石白車頂＋燻黑玻璃＋四輪貼地，零頭燈光暈）。 | `512×512` 圖集：香港交通紅（`#B9292E`）白框雙語「`停 / STOP`」八角牌面、白底紅字 `P` 牌、前白後黃 `1TAKE` 車牌。 | `-26°`（切換微偏 `+4°`） | `[0.90, 0.78]` | `5` 幾何<br>`5`（含地 `7`）<br>`~2,944` tris |
| **`workout`**<br>六角啞鈴與計時錶圈 | 前景斜置鑄鐵石墨六角啞鈴（單平面穩貼 `y = 0` 不滾動＋車削微凸滾花陽極鋁手柄與階梯軸環）；左後 `18°` 後仰機械 60 分鐘桌鐘錶圈（溝紋鋁框＋獨立實體松綠指針投出微影）。 | `512×512`：60 分鐘放射刻度、`0 / 15 / 30 / 45` 等寬數字、牛津松綠 `0–10` 分熱身扇區、啞鈴端面凹刻配重圈。 | `-20°`（切換微偏 `-5°`） | `[0.95, 0.68]` | `5` 幾何<br>`5`（含地 `7`）<br>`~3,148` tris |
| **`pillsreminder`**<br>四格分時藥盒 | 啞光石白 4 格家用分時藥盒（底部嵌入極細牛津松綠飾條）＋ 4 片霧面壓克力翻蓋（1／3／4 格閉合、**第 2 格「午 13」鉸鏈開啟 `40°`**，內含自然斜放的刻痕藥片與雙色膠囊；第 1 格空置示已服）＋右後 `Bactigen` 眼藥水小瓶（零醫療 SaaS 符號）。 | `512×256` 圖集：前緣壓印「`早 09 ✓` · `午 13` · `晚 19` · `夜 23`」；眼藥水瓶淡藍（`#D7E4F3`）紙質環標與 `4× DAILY` 細線。 | `-22°`（切換微偏 `+5°`） | `[0.94, 0.60]` | `4` 幾何<br>`4`（含地 `6`）<br>`~2,512` tris |

**全場景總資源預算：** `20` 個 `BufferGeometry`（上限 `<= 30`）、每次活躍 **`6–7` Draw Calls**（上限 `<= 20`）、四件合計 **`~10,744` 三角形**（上限 `<= 15,000`）、共 **`7–8` 張貼圖**（上限 `<= 12`）。

---

## 4. 雙主題 PBR 材質庫、微著色器與無縫接地

### 4.1 透明渲染管線（零框線）
- `new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: isCoarse ? 'default' : 'low-power' })`
- `outputColorSpace = THREE.SRGBColorSpace`、`toneMapping = THREE.ACESFilmicToneMapping`（曝光：淺色 `1.05`／深色 `0.98`）、`shadowMap.enabled = true`、`shadowMap.type = THREE.PCFShadowMap`、`shadowMap.autoUpdate = false`（僅於切換標本或必要時標記 `needsUpdate = true`）、`setClearColor(0x000000, 0)`、`dpr = Math.min(devicePixelRatio || 1, isCoarse ? 1.75 : 2.0)`。
- **不啟用 `EffectComposer` 與任何 Bloom**，保護透明 Alpha 邊緣並省去倍數填充率開銷。

### 4.2 程式化 `PMREMGenerator` 柔光棚與雙主題四燈架
- **零外部 `.hdr`：** 初始化時建立離屏 `studioScene`（`24×18×24` 深灰負反光箱 `#242826 × 0.55`），內置 5 面以 `64×64` 徑向羽化 `alphaMap` 驅動的柔光板：頂燈 `#FFFBF2 × 9.0`、左前主柔光箱 `#FFF5E6 × 14.0`、右冷補光帶 `#E8F0ED × 5.0`、右後輪廓帶 `#DCF0E6 × 12.0`、底石面反光 `#7C7A74 × 1.2`。執行 `pmrem.fromScene(studioScene, 0.04)` 烘焙一次後立即銷毀來源場景與 `pmrem`。
- **r186 `envMapIntensity` 規則：** r186 中若 `material.envMap === null`，個別材質的 `envMapIntensity` 會被忽略；因此 **6 種庫材質與貼花材質均須顯式指定 `envMap: studioEnvTex`**。

| 燈具／參數 | 位置 → 目標 | 淺色模式（`tDark = 0`） | 深色模式（`tDark = 1`） |
|---|---|---|---|
| `hemiLight`（半球光） | `+Y` | 天 `#FDFBF7` / 地 `#E2DFD7`，強度 **`0.78`** | 天 `#B6CFC3` / 地 `#121815`，強度 **`0.46`** |
| `keyLight`（主平行光，投影） | `(-3.2, 5.4, 3.8)` → `(0, 0.3, 0)` | `#FFF9EE`，強度 **`2.25`** | `#EDF3EF`，強度 **`1.95`** |
| `fillLight`（補光） | `(4.2, 2.2, 3.0)` → `(0, 0.3, 0)` | `#EAEFF2`，強度 **`0.62`** | `#8CAEA0`，強度 **`0.48`** |
| `rimLight`（輪廓背光） | `(2.6, 3.4, -4.4)` → `(0, 0.4, 0)` | `#F2F7F4`，強度 **`0.85`** | `#C5E5D6`，強度 **`1.25–1.55`** |
| `scene.environmentIntensity` / `Exposure` | 全域環境與曝光 | **`0.85`** / **`1.05`** | **`0.58`** / **`0.98`** |

*`keyLight` 陰影視錐：`mapSize 1024×1024`、`left/bottom = -1.9`、`right/top = 1.9`、`near = 1.5`、`far = 14.0`、`radius = 3.2`、`bias = -0.0002`、`normalBias = 0.015`。*

### 4.3 六種共享 PBR 材質表（全數 `emissiveIntensity: 0`）

| 材質鍵名 | 材質類型 | 淺色 sRGB（OKLCH） | 深色 sRGB（OKLCH） | `metalness` / `roughness` | 物理細節層 | `envMapIntensity`（L / D） | 程式紋理（`#112`） |
|---|---|---|---|---|---|---|---|
| `paperCotton` | `MeshPhysicalMaterial` | `#EAE3D5` (`0.918 0.020 84.6°`) | `#DED7C9` (`0.881 0.020 84.6°`) | `0.00` / `0.90` | `sheen: 0.28`, `sheenRoughness: 0.85`, `ior: 1.45`, `specularIntensity: 0.25` | `0.34` / `0.26` | `paperTex` (`bumpScale: 0.004`) |
| `matteCeramic` | `MeshPhysicalMaterial` | `#DCDAD3` (`0.888 0.010 93.6°`) | `#C8CECA` (`0.846 0.009 157.1°`) | `0.00` / `0.68` | `clearcoat: 0.08`, `clearcoatRoughness: 0.55`, `ior: 1.52`, `specularIntensity: 0.50` | `0.52` / `0.40` | `paperTex` (`bumpScale: 0.0025`) |
| `anodizedAluminum` | `MeshStandardMaterial` | `#C4C8C3` (`0.828 0.008 139.4°`) | `#B6BEBA` (`0.794 0.010 164.8°`) | `0.88` / `0.30` | — | `1.12` / `0.88` | `metalTex` (`bumpScale: 0.002`) |
| `pineLacquer` | `MeshPhysicalMaterial` | **`#025134`** (`0.384 0.085 160.7°`) | **`#1B7452`** (`0.499 0.098 162.6°`) | `0.04` / `0.42` | `clearcoat: 0.68`, `clearcoatRoughness: 0.22`, `ior: 1.50`, `specularIntensity: 0.75` | `0.90` / `0.78` | 可選 `paperTex` (`0.0015`) |
| `castGraphite` | `MeshPhysicalMaterial` | `#242926` (`0.275 0.009 159.5°`) | `#37403B` (`0.361 0.015 161.3°`) | `0.38` / `0.56` | `ior: 1.55`, `specularIntensity: 0.55` | `0.68` / `0.85` | `paperTex` (`bumpScale: 0.0055`) |
| `frostedAcrylic` | `MeshPhysicalMaterial` | `#F0EFEA` (`0.952 0.007 97.4°`) | `#D2DCD6` (`0.885 0.013 159.9°`) | `0.00` / `0.36` | `clearcoat: 0.32`, `ior: 1.49`, `transparent: true`, `opacity: 0.48 (L) / 0.44 (D)`, `depthWrite: false`, `renderOrder = 2` | `0.95` / `0.78` | 無（**禁用 `transmission: 1.0`**，避免透明畫布折射黑邊與雙重場景通道） |

### 4.4 克制微著色器與程式紋理
1. **Mulberry32 無縫微紋理（`createSurfaceMaps()`，耗時 `< 2ms`）：** 產生 `256×256`、`NoColorSpace`、`RepeatWrapping` 兩張純灰階貼圖：`paperTex`（`32×32` 週期平鋪棉紙／石膏／鑄鐵微粒）與 `metalTex`（週期正弦水平拉絲鋁紋）。
2. **雙層無縫接地影（位於 `y = 0`，不隨拖曳傾斜）：**
   - **Layer A 方向投影（`y = 0.0005`）：** `PlaneGeometry(4.4, 4.4)` 配 `ShadowMaterial({ toneMapped: false, transparent: true, depthWrite: false, premultipliedAlpha: false })`，淺色 `#161B18`（`opacity: 0.14`）／深色 `#080C0A`（`opacity: 0.28`），並以 `onBeforeCompile`（`customProgramCacheKey: 'radial-shadow-fade'`）乘上 `smoothstep(0.82, 0.44, length(uv * 2.0 - 1.0))` 保證外緣 Alpha 恆為 `0`。
   - **Layer B 聯絡 AO 著色器（`y = 0.001`）：** `PlaneGeometry(3.2, 3.2)` 自訂 `ShaderMaterial`，依標本 `uFootprint` 與落地高度 `uLift` 計算雙瓣本影／半影，邊緣於 `rawD ∈ [0.62, 0.94]` 歸零，加 Interleaved Gradient Noise（`ign`）次位元抖動消除 `#F1F0ED` 8-bit 色帶，淺色 `uOpacity = 0.24`（`#101714`）／深色 `0.54`（`#050807`）。
3. **深色限定天光偏向 Fresnel 輪廓光：** 經 `onBeforeCompile`（`customProgramCacheKey: 'gallery-rim-v1'`）注入共用的 `uRimStrength = 0.13 * tDark`、`uRimColor = 0x90b4a3`、`uRimPower = 3.6`，並乘上 `smoothstep(-0.35, 0.75, dot(rimN, skyDir))` 使僅有受天光的上方倒角出現細膩反光板輪廓；淺色模式 `uRimStrength === 0` 完全關閉，主題切換由 `updateTheme(tDark)` 零重編譯即時更新。

---

## 5. 物理動態、自動休眠與單向事件契約

### 5.1 閉式臨界阻尼彈簧（`ζ = 1.000`，零過沖）
為免 `dt = 50ms` 偶發卡頓導致 Euler 積分發散，一律採用無條件穩定的解析閉式積分（搭配 `THREE.Timer`，停用已棄用的 `THREE.Clock`；每次 `wakeLoop()` 先呼叫 `timer.update()` 並限制 `dt <= 0.05`）：

| 物理通道 | 作用 | `stiffness (k)` | `damping (2√k)` | `ω_n` | 視覺到位（`t98/t99`） | 收斂 `< 1e-4` |
|---|---|---|---|---|---|---|
| `settleY` | 切換微降落 `+0.12 → 0.00` | **`441`** | **`42`** | `21` | `278 / 316ms` | `617ms` |
| `settleScale` | 實體落座 `0.95 → 1.00` | **`441`** | **`42`** | `21` | `278 / 316ms` | `600ms` |
| `settleYaw` | 方向微轉 `heroYaw - dir·7° → heroYaw` | **`441`** | **`42`** | `21` | `278 / 316ms` | `617ms` |
| `dragYaw`, `dragPitch`（拖曳中） | 手感即時耦合 | **`2500`** | **`100`** | `50` | `117 / 133ms` | — |
| `dragYaw`, `dragPitch`（釋放回正） | 回歸構圖角（`±32° → 0°`，釋放速衰減 `×0.25` 防過沖） | **`324`** | **`36`** | `18` | `324 / 369ms` | `800ms` |
| `themeMix` | 淺色 `0` ↔ 深色 `1` 燈棚過渡 | **`400`** | **`40`** | `20` | `292 / 332ms` | `720ms` |

- **切換編舞（零 X-Ray 透視穿幫）：** 絕不修改實體材質透明度來淡入淡出。切換當幀即時切換 `group.visible`（與左側規格文字 `0ms` 同步），重置 `settleY / settleScale / settleYaw`，以 `uLift` 同步地面陰影微張縮，並僅在畫布層做克制的 `opacity: 0.86 → 1.0` 過渡。
- **球面鏡頭拖曳（零穿地）：** 拖曳事件綁定於 `#specimen-stage`（絕不綁在 `<canvas>`），以球面座標旋轉攝影機繞 `(0, 0.36, 0)` 運轉，夾限 **`±32°` Yaw、`±14°` Pitch**，標本永遠穩坐 `y = 0`。觸控端於 `pointerdown` 不搶 `setPointerCapture`，先待移動超過 `6px` 判斷方向：若 `|dy| >= |dx|` 立即讓位原生垂直捲動；僅在 `|dx| > |dy| * 1.15` 時才捕獲拖曳。
- **需求驅動自動休眠（`0%` 待機燒電）：**
  - 初始化經 `await renderer.compileAsync(scene, camera)` 後，僅同步繪製 **Frame #1** 即停止，不啟動背景迴圈。
  - 當 `!isDragging` 且所有彈簧滿足 `|value - target| < 1e-4 && |velocity| < 1e-4` 時，精確歸位、補繪最後一幀靜止畫面，並立即 `cancelAnimationFrame`（總耗時 `< 800ms`，滿足 Gate 4 `< 1000ms` 要求）。
  - 離屏（`IntersectionObserver`）、分頁隱藏（`visibilitychange`）、`webglcontextlost`、`pagehide` 皆即時停幀；非 bfcache 離頁執行完整 GPU `dispose()`。
- **`prefers-reduced-motion: reduce`：** 切換工具、切換深淺色、或拖曳釋放時，`0ms` 歸位（`<= 2` 幀）並立即停眠。

### 5.2 Wave 2 鎖定模組與事件匯流排契約
- **單一真相來源（`home/app.js`）：** 同步更新 `document.documentElement.dataset.theme`（`"light" | "dark"`）、`document.documentElement.dataset.activeApp`（`"ielts8" | "1takepass" | "workout" | "pillsreminder"`）、`stageEl.dataset.activeApp`、SVG 顯示、型錄標題與 `.specimen-tabs`，再派發 `window` `CustomEvent`：
  - `'paul-home:app-change'`（`{ detail: { id } }`）
  - `'paul-home:theme-change'`（`{ detail: { theme } }`）
  - `'paul-home:scene-ready'` / `'paul-home:scene-fallback'`（由 `scene3d.js` 派發，同步翻轉 `stageEl.dataset.sceneState = "ready" | "fallback"`）
- **`home/scene3d-objects.js` 匯出：** `SPECIMEN_IDS`、`createSurfaceMaps()`、`createMaterialLibrary({ studioEnvTex, paperTex, metalTex, isDark })`、`createSpecimens(materials, { studioEnvTex, maxAnisotropy })`、`disposeGroup(root, sharedMaterialSet)`。
- **`home/scene3d.js` 匯出：** `initHomeSpecimenStage({ stageEl, canvas, gl, contextAttrs, initialApp, initialTheme })`，並掛載唯讀診斷探針 `window.__HOME_3D_DIAG__()` 回傳 `{ activeApp, theme, isSleeping, yawRad, pitchRad, targetYawRad, targetPitchRad, reducedMotion, calls, triangles, geometries, textures, dpr, renderCount }`。

---

## 6. 零構建延遲載入、靜態 SVG 退回與 WCAG 2.2 AA

### 6.1 `importmap` 與零報錯延遲載入鏈
- **共享快取 `importmap`：** 在 `home/index.html` 的 `<head>`（必須位於 `<script src="/home/app.js" defer>` 之前）宣告與 `1takepass/index.html` 位元組一致的 `three@0.186.0`（`cdn.jsdelivr.net`，`immutable` 快取），**不放任何 `<script type="module" src="/home/scene3d.js">` 或 `modulepreload`**。
- **首繪後載入＋前置 WebGL2 探測：** `app.js` 完成同步主題、時段提示與 `1–4` 鍵盤直達後，經 `rAF → rAF → requestIdleCallback` 排程啟動。若偵測到使用者點擊連結離頁、`navigator.onLine === false`、`saveData`、`prefers-reduced-data: reduce`、`forced-colors: active`、或 `deviceMemory <= 2`，直接略過 3D 下載。
- **關鍵零報錯守衛：** Three.js r186 在 WebGL 停用時 `new THREE.WebGLRenderer()` 會於拋錯前印出 `console.error`。`app.js` 必須先自行呼叫 `canvas.getContext('webgl2', contextAttrs)`（設 `failIfMajorPerformanceCaveat: false` 以兼容無頭 SwiftShader），若 `gl` 為 `null` 即維持 `data-scene-state="fallback"`，免去下載 306 KB 腳本且保持 **`0` 條 `console.error`**；動態 `import('./scene3d.js')` 以靜默 `try/catch` 包覆。

| 效能與耗電指標 | 硬門檻 | 實作保障 |
|---|---|---|
| 阻塞首屏 3D 流量 | **`0 B`** | 聲明式 `importmap`＋首繪後動態 `import()` |
| 首繪 / LCP / 鍵盤 `1–4` 延遲 | **`0 ms`** | 靜態 HTML/CSS＋內嵌 SVG＋`app.js` 立即就緒 |
| 累計版面位移（CLS） | **`0.000`** | 固定高度 `--stage-h`＋`contain: layout paint`＋`grid-area: 1 / 1` 疊放 |
| 本地 `scene3d*.js` 體積 | **`<= 12 KB` gzip** | 純程式幾何與 Canvas2D（`0` 個 `.glb`/`.hdr`，無 `OrbitControls`） |
| 待機 `rAF` / 收斂休眠時間 | **`0 fps` / `< 800ms`** | 僅於互動排程，靜止即 `cancelAnimationFrame` |
| 記憶體與離頁殘留 | **`< 6 MB` / `0` 洩漏** | `<= 20` 幾何、`<= 8` 貼圖；`pagehide` 完整 `dispose()` |

### 6.2 四張建築線稿 SVG 退回與無障礙保護（WCAG 2.2 AA）
- **極簡建築 SVG（`impeccable detect == []`）：** `#specimen-stage` 內層 `.specimen-fallback` 預置 4 張內嵌 `<svg class="specimen-svg" data-specimen-svg="...">`，每張嚴格控制 **`<= 3` 條統合 `<path>`**（以 `currentColor` 勾勒建築立面輪廓、`var(--pine)` 點出單一重點），天然支援淺／深色與 `forced-colors: active`。
- **狀態機：** `data-scene-state` 預設 `"fallback"`，僅於 `compileAsync` 且 Frame #1 成功繪製後切為 `"ready"`；`webglcontextlost` 發生時立即 `e.preventDefault()`、停幀、翻回 `"fallback"`（`!gl.isContextLost()` 才呼叫 `forceContextLoss()` 防瀏覽器警告），絕無黑框。
- **焦點免疫與觸控無障礙：**
  - `<canvas class="specimen-canvas" id="specimen-canvas" aria-hidden="true" tabindex="-1">` 配 CSS **`pointer-events: none;`**，杜絕點擊把焦點移入 `aria-hidden` 元素（通過 `axe-core` `aria-hidden-focus`）。
  - 行動端 `.specimen-tabs` 採 `role="toolbar" aria-label="預覽工具模型"`＋單一 `Tab` 停靠 roving `tabindex`（`ArrowLeft`/`ArrowRight`/`Home`/`End` 切換，`aria-pressed` 同步），按鈕高 `>= 44px`、`grid-template-columns: repeat(auto-fit, minmax(3.75rem, 1fr))` 確保 `200%` 縮放自動折為 `2×2` 不溢出，啟用態以 `5px` `var(--pine)` 前置圓點配底色標示（禁單側圓角彩條）。
  - `.specimen-stage` 設 **`touch-action: pan-y pinch-zoom;`**，永不攔截單指上下滑動或雙指縮放。

---

## 7. Wave 3 十二點二元驗收標準與測試計畫

Wave 3 須於本機臨時 `127.0.0.1:0` 伺服器以真實無頭 Chromium（Playwright + SwiftShader，結束於 `finally` 關閉）執行全部六套探測，**12 項必須全數 PASS**：

| # | 驗收項目 | 二元 PASS 門檻 |
|---|---|---|
| **1** | **紙面無縫接地** | 透明畫布外緣 `2px` 環與 `#F1F0ED`（淺）／`#161D1A`（深）色差 `ΔRGB <= 2/255`（`>= 98%` 像素）；底影於 `85%` 半徑前衰減歸零，零矩形邊框。 |
| **2** | **造型輪廓與資源預算** | 4 件倒角模型與向量標記辨識清晰；`<= 15,000` tris、`<= 20` Draw Calls、`<= 30` 幾何、`<= 12` 貼圖、`dpr <= 2`；非背景覆蓋率 `12%–68%`、`0%` 邊緣裁切。 |
| **3** | **雙主題光影和諧** | `ACESFilmicToneMapping`＋程式柔光棚；主題切換 `<= 300ms`；淺色過曝 `< 3%`、`p90–p10 >= 45`；深色 `p90–p10 >= 42`、輪廓分離 `ΔL >= 18`，零 Bloom 且 `emissiveIntensity <= 0.15`。 |
| **4** | **零待機耗電（自動休眠）** | 外部猴補丁 `requestAnimationFrame` 證明載入、切換與拖曳釋放 `1000ms` 後連續 `2000ms` 內 **`0` 次 `rAF`**；離屏／隱藏分頁即時 `0` 次 `rAF`。 |
| **5** | **零首繪阻塞與 `0.000` CLS** | 延遲動態 `import()`；靜態 SVG 與畫布尺寸完全重合；全流程累計 **`CLS == 0.000`**（`<= 0.001`）；5 秒 CDN 限速下正文與連結 `< 800ms` 可點擊。 |
| **6** | **連動同步與受限拖曳** | Hover／Tab 同步切換 4 件模型（兩兩截圖差異 `> 1.5%`）；`1–4` 鍵直接開啟；拖曳夾限 `|Δyaw| <= 35°`、`|Δpitch| <= 16°` 並於 `<= 1000ms` 無過沖回正休眠；觸控不阻垂直捲動。 |
| **7** | **四重故障優雅退回** | (a) `--disable-webgl`、(b) 攔截 CDN、(c) 觸發 `webglcontextlost`、(d) 停用 JS：皆清楚顯示對應主題 SVG，**`0` `console.error`、`0` `pageerror`**，連結全正常。 |
| **8** | **減少動態合規** | `prefers-reduced-motion: reduce` 下切換工具僅 `<= 2` 幀即停，零連續彈簧與模糊過渡。 |
| **9** | **`impeccable` 零警告與憲章** | 靜態與即時掃描 `impeccable detect home --json == []`；Manifesto §4 全部 10 項門檻維持滿分。 |
| **10** | **5 視口×雙主題與無障礙** | `320×568`、`375×812`、`768×1024`、`1280×800`、`1440×900` ×（淺／深）＋`200%` 縮放：`0px` 水平溢出；`1280×800` 四列與左欄均在折線內；`375×812` 首工具完整可見；觸控 `>= 44×44px`；WCAG AA 與 APCA 全通過。 |
| **11** | **路由 200 與倉庫邊界** | 既有 18 條路由／資源＋新增 `home/scene3d*.js` 全回 HTTP `200`；`git status` 證明 `home/` 外零修改且未執行 `git push`。 |
| **12** | **獨立工作室盲測視覺審核** | 以 `read_file` 實檢全部 11 張截圖（桌面淺色 4 件、桌面深色 2 件、手機淺深 2 件、`320px` 1 件、WebGL OFF 退回淺深 2 件），對照 `threejs-aaa-graphics-builder` 10 類評分須達 **`>= 27/30`（`>= 9.0/10`）**、單類 `>= 2`、零自動失敗項。 |

### Wave 3 自動化測試套件分工（`verify_home_3d.py`）
- **Suite A（WebGL ON）：** 驗 Gates 1–6（外緣 `ΔRGB` 像素掃描、陰影衰減曲線、深色對比、外部 `rAF` 休眠、`__HOME_3D_DIAG__()` 預算、拖曳夾限與鍵盤動線）。
- **Suite B（故障注入）：** 驗 Gate 7 四種退回模式與零錯誤日誌。
- **Suite C（Reduced Motion）：** 驗 Gate 8 單幀定格。
- **Suite D（5 視口×雙主題＋縮放＋觸控＋對比）：** 驗 Gate 10 折線、溢出、`44px` 目標與 WCAG／APCA 計算。
- **Suite E（靜態品質與衛生）：** 驗 Gates 9 & 11（`impeccable` 靜態／即時 `[]`、全路由 HTTP 200、`git diff` 邊界）。
- **Suite F（11 張截圖視覺盲審）：** 輸出完整截圖組供人工以 `read_file` 逐張檢視並打分（Gate 12）。
