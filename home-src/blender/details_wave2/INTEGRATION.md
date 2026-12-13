# 京都 Wave 2 超微細彩蛋擴充包（`details_wave2`）整合說明

本目錄包含由 20 位專責 Agent 製作、並經整包幾何／BVH 防撞與 Cycles AgX 視覺審核的 **京都嵐山秘境 Wave 2 微工藝彩蛋模組**（`w2_01` ～ `w2_20`，合計 **40 個網格、12,708 個三角面**，嚴格位於中央木屋禁區 `X[-8.05..8.05] × Z[-7.55..7.55]` 之外及莊園外框 `X[-17.4..17.4] × Z[-16.4..16.4]` 之內）。

為保持對 `main` 主線 `export_japan_world.py` 與既有 `details/*`（Wave 1）零衝突，本擴充包以完全獨立的 Python 套件交付。

---

## 一鍵合併接入方式（合併回 `main` 後執行）

合併回 `main` 後，只需在 [`export_japan_world.py`](../export_japan_world.py) 的 `build_all_details(layout, groups)` 之後加入 2 行（import + 呼叫）即可一鍵掛載全數 20 支 Wave 2 彩蛋、自動硬化材質／法線／`UVMap`、並一同參與 Cycles UV2 光照圖烘焙與雙階 GLB 壓縮：

```python
    from details import build_all_details
    from details_wave2 import build_all_wave2_details

    # ... 既有 Wave 1 掛載 ...
    details_res = build_all_details(layout, groups)
    wave2_res = build_all_wave2_details(layout, groups, mats)  # 一鍵掛載 Wave 2 全部 20 支彩蛋
```

> **提示**：
> - `build_all_wave2_details(layout, groups, mats=None, *, strict_cutout=True)` 與 `details.build_all_details` 採用完全一致的 API 契約；`mats` 可傳入場景材質字典或 `None`（自動收集 `bpy.data.materials`）。
> - 所有固體網格自動掛載於 `groups["Japan_Static"]`（38 個網格），`Emissive_W2_07_Bamboo_Glow` 與 `Emissive_W2_18_Gate_Lanterns` 自動掛載於 `groups["Japan_Emissive"]`（2 個發光網格），全部網格保證 **0 `COLOR_0`**、**0 Physical 擴充**（`Coat=0, Sheen=0, Specular IOR=0.5`）、有效公制 **`UVMap`** 與外向正體積法線。
> - `Mat_JP_Vending_Body` / `Mat_JP_Lotus_Pink` 等帶有頂點色乘法節點的場景材質，於無 `COLOR_0` 網格上會自動切換至對應的無頂點色標準材質（`Mat_JP_Cream_Plaster` / `Mat_JP_Foliage_Pink`），避免 Cycles 烘焙及渲染轉黑。

---

## 全部 20 支模組清單與座標／面數摘要（Three.js 世界座標，單位：公尺）

| 編號 | 模組檔案 | 主題工藝內容 | 掛載群組 | 網格數 | 三角面數 | Three.js 世界包圍盒 `X / Y / Z` |
| :---: | :--- | :--- | :--- | :---: | :---: | :--- |
| 01 | `w2_01_pond_waterwheel.py` | 錦鯉池北岸迷你木水車＋竹引水筧＋石槽 | `Japan_Static` | 2 | 632 | `X[+10.90..+11.36] Y[-0.46..+0.78] Z[+0.98..+2.16]` |
| 02 | `w2_02_stone_critters.py` | 錦鯉池畔花崗岩青蛙 Kaeru（2）＋貓頭鷹 Fukurō（2） | `Japan_Static` | 2 | 624 | `X[+8.40..+15.93] Y[-0.02..+0.27] Z[+2.90..+9.04]` |
| 03 | `w2_03_temple_bell.py` | 北側銅鐘亭（花崗岩基座＋翹角瓦頂＋青銅梵鐘撞木） | `Japan_Static` | 2 | 644 | `X[-6.07..-4.33] Y[-0.03..+2.31] Z[-13.13..-11.67]` |
| 04 | `w2_04_dedication_stakes.py` | 稻荷石垣南腳奉納木牌立札（7 支＋黃銅夾具＋紙垂短冊） | `Japan_Static` | 2 | 640 | `X[+8.48..+10.20] Y[-0.03..+1.17] Z[-8.23..-7.87]` |
| 05 | `w2_05_bonsai_shelf.py` | 南西庭園雙階榫接杉木盆栽架＋3 盆景＋黃銅澆花壺剪刀 | `Japan_Static` | 2 | 648 | `X[-14.76..-13.44] Y[+0.00..+1.32] Z[+6.45..+8.07]` |
| 06 | `w2_06_pond_pebble_bed.py` | 錦鯉池水底三階苔岩平板＋32 顆五色河卵石床 | `Japan_Static` | 2 | 620 | `X[+10.06..+12.94] Y[-0.58..-0.35] Z[+2.42..+6.90]` |
| 07 | `w2_07_bamboo_lights.py` | 3 處草坪邊斜切竹あかり地燈（6 筒＋6 暖光燈芯） | `Japan_Static` / `Japan_Emissive` | 2 | 648 | `X[-8.11..+6.63] Y[-0.01..+0.69] Z[-11.58..+12.72]` |
| 08 | `w2_08_fire_buckets.py` | 竹林東緣小瓦頂杉木消防水桶架＋3 只朱漆雙箍防火桶＋竹勺 | `Japan_Static` | 2 | 634 | `X[-8.87..-8.37] Y[-0.02..+1.16] Z[-1.98..-0.98]` |
| 09 | `w2_09_stone_tea_set.py` | 東南苔石圓桌＋2 石鼓凳＋杉木茶盤朱泥急須茶壺組 | `Japan_Static` | 2 | 632 | `X[+13.26..+15.12] Y[+0.00..+0.71] Z[+10.45..+11.79]` |
| 10 | `w2_10_boundary_bollard.py` | 外環石徑轉折 6 支八角石柱界標＋蓮花帽＋黃銅鐵環 | `Japan_Static` | 2 | 648 | `X[-9.97..+16.54] Y[-0.02..+0.77] Z[-11.77..+14.21]` |
| 11 | `w2_11_indigo_drying.py` | 茶室後方京都藍染晾布架（3 幅波浪垂褶染布）＋摺疊布矮凳竹籃 | `Japan_Static` | 2 | 624 | `X[+16.04..+16.96] Y[-0.03..+1.88] Z[+4.03..+6.27]` |
| 12 | `w2_12_shrine_well.py` | 稻荷西側石垣外古井屋蓋＋木滑輪麻繩雙銅箍水桶 | `Japan_Static` | 2 | 634 | `X[+4.78..+5.98] Y[-0.03..+2.14] Z[-11.36..-10.04]` |
| 13 | `w2_13_eave_charms.py` | 茶室／地藏祠／垂櫻 2 晴天娃娃＋2 朱漆黃銅風鈴短冊 | `Japan_Static` | 2 | 642 | `X[-12.51..+15.42] Y[+1.17..+3.03] Z[+2.64..+12.49]` |
| 14 | `w2_14_gardener_nook.py` | 竹林西側落葉竹編堆肥籠＋A 字園藝工具架竹掃帚木耙提水桶 | `Japan_Static` | 2 | 644 | `X[-15.37..-13.89] Y[-0.02..+1.24] Z[-5.51..-4.65]` |
| 15 | `w2_15_dry_waterfall.py` | 秘湯北側枯滝（Kare-taki）疊層玄武岩乾瀑＋白川流砂扇床 | `Japan_Static` | 2 | 646 | `X[-14.14..-10.77] Y[-0.03..+1.39] Z[-16.11..-14.72]` |
| 16 | `w2_16_stone_culverts.py` | 外緣 4 處跨溝杉木三板小橋＋4 處花崗岩拱券排水暗渠 | `Japan_Static` | 2 | 648 | `X[-16.99..+17.06] Y[-0.03..+0.40] Z[-16.06..+15.74]` |
| 17 | `w2_17_yatsuhashi_pier.py` | 錦鯉池南岸八橋兩段折板賞鯉棧橋＋黃銅螺栓＋花崗岩沓脫石 | `Japan_Static` | 2 | 596 | `X[+10.94..+12.14] Y[-0.56..+0.47] Z[+6.96..+8.98]` |
| 18 | `w2_18_south_gate_posts.py` | 南入口對稱朱漆門柱小瓦頂＋柱頭燈＋兩翼四ツ目垣低柵 | `Japan_Static` / `Japan_Emissive` | 2 | 644 | `X[-7.74..-0.09] Y[-0.03..+1.75] Z[+14.34..+16.30]` |
| 19 | `w2_19_tree_root_beds.py` | 6 棵邊界松楓環狀苔蘚根床＋10 露根岩＋9 松果＋22 落楓葉 | `Japan_Static` | 2 | 618 | `X[-17.11..+16.61] Y[-0.02..+0.76] Z[-15.81..+14.93]` |
| 20 | `w2_20_seasonal_shrubs.py` | 庭園 6 處紫陽花 Ajisai（3）＋山茶花 Tsubaki（3）開花灌木叢 | `Japan_Static` | 2 | 642 | `X[-16.57..+15.25] Y[-0.03..+1.01] Z[-13.61..+14.44]` |
| **總計** | **20 支模組** | **Wave 2 全套微工藝擴充（38 靜態 + 2 發光）** | **`Japan_Static` / `Japan_Emissive`** | **40** | **12,708** | **嚴格於木屋禁區外、莊園 `X[-17.4..17.4]×Z[-16.4..16.4]` 內** |

---

## 獨立整包驗證與 Cycles 審核出圖指令

在完全**不修改** `japan_sanctuary.blend` 的唯讀模式下執行全套驗證與出圖：

```bash
/opt/homebrew/bin/blender --background --factory-startup --python-exit-code 1 \
  --python home-src/blender/details_wave2/verify_wave2_pack.py \
  -- --render-dir /tmp/w60_renders/wave2
```

驗證內容包含：
1. 20/20 模組載入與單支三角面數預算（`350–650 tris`，實測 `596–648 tris`）。
2. 全頂點／邊中點／面心之中央木屋禁區 `X[-8.05..8.05] × Z[-7.55..7.55]` 零侵入、莊園外框 `X[-17.4..17.4] × Z[-16.4..16.4]` 零越界檢查。
3. 20 支模組兩兩之間共 190 對 3D BVH 碰撞檢查（0 碰撞）＋既有京都地標 BVH 檢查（0 非預期穿模）。
4. 零 `COLOR_0`、有效 `UVMap`、零 Physical 擴充、`japan_sanctuary.blend` SHA-256 唯讀防覆寫鎖定。
5. 輸出 3 張 Cycles CPU + OIDN + AgX 高解像度俯瞰審核圖：
   - `w2_01_overview_ne_pond.png`（錦鯉池＋茶室＋稻荷神社）
   - `w2_02_overview_sw_torii_bamboo.png`（南入口＋盆栽架＋嵐山竹林）
   - `w2_03_overview_nw_onsen_bell.png`（溫泉乾瀑＋北側銅鐘亭＋古井）
