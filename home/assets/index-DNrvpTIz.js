const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-three-core-CwB4u4tM.js"])))=>i.map(i=>d[i]);
import{At as e,B as t,Bn as n,C as r,Cn as i,D as a,Dt as o,En as s,Fn as c,H as l,Ht as u,In as d,Kn as f,M as p,Nn as m,O as h,On as g,Ot as _,P as v,Pt as y,R as b,U as x,Vn as S,Vt as C,b as w,c as T,cr as E,d as D,f as O,ft as k,ht as A,jt as j,kt as M,l as N,m as P,mt as F,nt as I,o as L,or as R,p as z,pt as B,qn as V,s as H,sr as U,tt as W,ut as G,yt as K}from"./vendor-three-core-CwB4u4tM.js";import{a as ee,i as q,n as J,r as te,t as ne}from"./vendor-three-addons-Drfc-GLi.js";import{t as re}from"./vendor-three-Drew2hq-.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var Y={version:`3.0.0`,title:`ChillPark 3D Personal HQ Island`,coordinateSystem:{threeUp:`Y`,blenderUp:`Z`,formula:`blenderPos = [threePos.x, -threePos.z, threePos.y] (matches Blender glTF export_yup=True)`},assets:{desktopGlb:`/home/models/island_world.glb`,mobileGlb:`/home/models/island_world_mobile.glb`,desktopLightmap:`/home/textures/island_lightmap.webp`,mobileLightmap:`/home/textures/island_lightmap_mobile.webp`,waterNormal:`/home/textures/water_normal.webp`},budgets:{desktopGlbMaxBytes:4718592,mobileGlbMaxBytes:2569011,desktopLightmapMaxBytes:996147,mobileLightmapMaxBytes:389120,mobileColdPayloadMaxBytes:4194304,mobileMaxDrawCalls:120,desktopMaxDrawCalls:150,mobileMaxPrograms:48},island:{widthX:26,depthZ:22,seaLevelY:0,plinthBottomY:-1.6,tiers:{waterfront:.75,ridge:1.65,crown:2.55,apex:3.1},sdfLobes:[{id:`main`,cx:0,cz:0,rx:13,rz:11,sminK:2.2},{id:`onsen_promontory`,cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{id:`south_jetty`,cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}]},materials:{Mat_Basalt_Plinth:{hex:`#1E2228`,roughness:.86,metallic:0,lightmapped:!0,family:`terrain`},Mat_Basalt_Paver:{hex:`#2B3038`,roughness:.8,metallic:0,lightmapped:!0,family:`terrain`},Mat_Travertine_Wall:{hex:`#D8CEC0`,roughness:.74,metallic:0,lightmapped:!0,family:`arch`},Mat_Cedar_Slat:{hex:`#9A663F`,roughness:.64,metallic:0,lightmapped:!0,family:`arch`},Mat_Oak_Deck:{hex:`#6B4B32`,roughness:.68,metallic:0,lightmapped:!0,family:`arch`},Mat_Bronze_Frame:{hex:`#2A2623`,roughness:.38,metallic:.88,lightmapped:!0,family:`arch`},Mat_Glass_LowIron:{hex:`#D7E6E4`,roughness:.06,metallic:.05,alpha:.32,lightmapped:!1,family:`glass`},Mat_Terracotta_Accent:{hex:`#B85136`,roughness:.72,metallic:0,lightmapped:!0,family:`arch`},Mat_Foliage_Atlas:{hex:`#486043`,roughness:.78,metallic:0,alphaCutoff:.45,lightmapped:!1,family:`foliage`},Mat_Water_Onsen:{hex:`#3B8A8C`,roughness:.1,metallic:.04,alpha:.82,lightmapped:!1,family:`glass`},Mat_Emissive_Warm:{hex:`#FFB969`,roughness:.9,metallic:0,emissiveStrength:2.2,lightmapped:!1,family:`emissive`},Mat_Emissive_Signal:{hex:`#34D399`,roughness:.4,metallic:0,emissiveStrength:2,lightmapped:!1,family:`emissive`},Mat_Metal_Silver:{hex:`#C8CFD8`,roughness:.24,metallic:.85,lightmapped:!1,family:`arch`},Mat_Brass_Warm:{hex:`#C9A45C`,roughness:.3,metallic:.9,lightmapped:!1,family:`arch`},Mat_Miniature_Enamel:{hex:`#FFFFFF`,roughness:.46,metallic:.06,lightmapped:!1,vertexColors:!0,family:`miniature`}},overview:{stationIndex:0,id:`overview`,cameraDesktop:{pos:[22.8,10.6,23.6],target:[0,2.75,-.6]},mobileDistanceMultiplier:1.76,mobileTargetOffsetY:-.75,copy:{zh:{shortLabel:`全島總覽`,title:`ChillPark 微縮主嶼`,summary:`六座建築地標立於玄武岩海島，隨日夜與四季靜靜呼吸。`,cta:`探索六大地標`},en:{shortLabel:`Overview`,title:`ChillPark Island`,summary:`Six architectural landmarks resting on a basalt sanctuary, shifting softly with tide, light, and season.`,cta:`Explore Landmarks`}}},landmarks:[{stationIndex:1,id:`hq`,route:`/`,collection:`Col_Landmark_HQ`,tier:`crown`,threePos:[.4,2.55,.2],blenderPos:[.4,-.2,2.55],footprint:[6.8,5.2],peakY:6.2,hitbox:{center:[.4,4.15,.2],size:[6.4,3.3,4.8]},meltZone:[.4,2.55,.2,5.8],cameraDesktop:{pos:[5,6.2,9.6],target:[.4,3.85,.2]},mobileDistanceMultiplier:1.26,pivots:[{name:`Pivot_HQ_GlassDoor`,threePos:[.4,3.65,2.15],blenderPos:[.4,-2.15,3.65],motion:`slide_x`,amplitude:1.35},{name:`Pivot_HQ_Beacon`,threePos:[2.2,5.65,-.8],blenderPos:[2.2,.8,5.65],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`主嶼指揮閣`,title:`主嶼指揮閣`,summary:`懸挑雪松屋簷俯瞰海灣，掌管全港泊車即時搜尋與路線比較。`,mechanicLabel:`展開玻璃廳與海港風標`,cta:`前往 ChillPark ↗`},en:{shortLabel:`ChillPark HQ`,title:`ChillPark Main Pavilion`,summary:`Cantilevered cedar eaves overlooking the cove — headquarters for Hong Kong live parking search.`,mechanicLabel:`Slide Atrium & Sweep Vane`,cta:`Open ChillPark ↗`}}},{stationIndex:2,id:`jp`,route:`/jp/`,collection:`Col_Landmark_JP`,tier:`ridge`,threePos:[-7.6,1.65,-2.2],blenderPos:[-7.6,2.2,1.65],footprint:[5.4,4.6],peakY:5.5,hitbox:{center:[-7.6,3.55,-2.2],size:[6,4,5.2]},meltZone:[-7.6,1.65,-2.2,6.2],cameraDesktop:{pos:[-13.4,5.8,4.2],target:[-7.6,3.15,-2.2]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],motion:`tip_z`,amplitude:-.56},{name:`Pivot_JP_RopewayCar`,threePos:[-7.6,4.85,-3.55],blenderPos:[-7.6,3.55,4.85],motion:`glide_x`,amplitude:1.6}],copy:{zh:{shortLabel:`仙台藏王湯屋`,title:`仙台·藏王湯屋`,summary:`檜木飛簷映照火山露天湯池，收錄東北雪國行程與選宿手冊。`,mechanicLabel:`傾倒鹿威與啟動纜車`,cta:`打開冬日旅程手冊 ↗`},en:{shortLabel:`Sendai Onsen`,title:`Sendai & Zao Onsen Pavilion`,summary:`Sweeping cedar eaves over a volcanic rotenburo pool, housing the Tohoku winter journey and hotel guide.`,mechanicLabel:`Tip Shishi-Odoshi & Glide Ropeway`,cta:`Open Trip Guide ↗`}}},{stationIndex:3,id:`ielts8`,route:`/ielts8/`,collection:`Col_Landmark_IELTS`,tier:`apex`,threePos:[-3.8,3.1,-6.4],blenderPos:[-3.8,6.4,3.1],footprint:[3.8,3.8],peakY:9.8,hitbox:{center:[-3.8,6.45,-6.4],size:[4.4,6.9,4.4]},meltZone:[-3.8,3.1,-6.4,4.5],cameraDesktop:{pos:[5.6,9.4,3.8],target:[-3.8,6.3,-6.4]},mobileDistanceMultiplier:1.28,pivots:[{name:`Pivot_IELTS_Louvers_L`,threePos:[-4.75,5.85,-4.65],blenderPos:[-4.75,4.65,5.85],motion:`swing_y`,amplitude:-.78},{name:`Pivot_IELTS_Louvers_R`,threePos:[-2.85,5.85,-4.65],blenderPos:[-2.85,4.65,5.85],motion:`swing_y`,amplitude:.78},{name:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`學術書塔`,title:`學術書塔`,summary:`洞石與垂木交織的島嶼燈塔，每日十分鐘精進 IELTS 8.0 詞彙與寫作。`,mechanicLabel:`開啟百葉書窗與渾儀`,cta:`進入每日詞彙訓練 ↗`},en:{shortLabel:`Library Tower`,title:`IELTS 8 Archival Tower`,summary:`Travertine and vertical-cedar campanile crowned by an armillary beacon for daily IELTS 8.0 study.`,mechanicLabel:`Open Louvers & Spin Armillary`,cta:`Open Study Folio ↗`}}},{stationIndex:4,id:`1takepass`,route:`/1takepass/`,collection:`Col_Landmark_1TP`,tier:`ridge`,threePos:[7.8,1.65,-2.6],blenderPos:[7.8,2.6,1.65],footprint:[6,4.4],peakY:5.4,hitbox:{center:[7.8,3.45,-2.6],size:[6.4,3.9,4.8]},meltZone:[7.8,1.65,-2.6,5.4],cameraDesktop:{pos:[14.4,6,4.4],target:[7.8,3.1,-2.6]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_1TP_Car`,threePos:[7.8,3.18,-2.92],blenderPos:[7.8,2.92,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],motion:`signal_cycle`,amplitude:1}],copy:{zh:{shortLabel:`駕考天橋館`,title:`都市駕考天橋館`,summary:`弧形洞石高架橋橫越東岸岩隙，收錄三百題 1A 自動波筆試與路標庫。`,mechanicLabel:`轉綠燈並駛過天橋`,cta:`開始 1A 筆試練習 ↗`},en:{shortLabel:`Driving Overpass`,title:`Urban Driving Overpass`,summary:`Curved travertine hillside flyover and glazed study lounge with 300 HK 1A driving exam questions.`,mechanicLabel:`Green Signal & Run Coupe`,cta:`Start 1A Practice ↗`}}},{stationIndex:5,id:`workout`,route:`/workout/`,collection:`Col_Landmark_Workout`,tier:`waterfront`,threePos:[6.8,.75,4.4],blenderPos:[6.8,-4.4,.75],footprint:[5,4],peakY:4.5,hitbox:{center:[6.8,2.6,4.4],size:[5.4,3.8,4.4]},meltZone:[6.8,.75,4.4,4.8],cameraDesktop:{pos:[13.2,5,11.4],target:[6.8,2.3,4.4]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Workout_Skylight`,threePos:[6.8,3.65,4.05],blenderPos:[6.8,-4.05,3.65],motion:`tilt_x`,amplitude:.49},{name:`Pivot_Workout_Dial`,threePos:[6.8,2.55,5.75],blenderPos:[6.8,-5.75,2.55],motion:`sweep_z`,amplitude:-6.283185}],copy:{zh:{shortLabel:`日光健身室`,title:`日光玻璃健身室`,summary:`鋸齒天窗引入海岸晨光，以精準六十分鐘訓練計時器刻畫每日節奏。`,mechanicLabel:`開啟鋸齒天窗與計時盤`,cta:`啟動訓練計時器 ↗`},en:{shortLabel:`Athletic Studio`,title:`Sunlit Glass Athletic Studio`,summary:`Sawtooth north-light studio cantilevered over the waterfront deck for 60-minute interval workouts.`,mechanicLabel:`Open Skylight & Sweep Timer`,cta:`Launch Workout Timer ↗`}}},{stationIndex:6,id:`pillsreminder`,route:`/pillsreminder/`,collection:`Col_Landmark_Pills`,tier:`waterfront`,threePos:[-6.4,.75,4.8],blenderPos:[-6.4,-4.8,.75],footprint:[4.6,3.8],peakY:4.6,hitbox:{center:[-6.4,2.65,4.8],size:[5,4,4.2]},meltZone:[-6.4,.75,4.8,5],cameraDesktop:{pos:[-12.4,4.8,11.8],target:[-6.4,2.2,4.8]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Pills_Vent_L`,threePos:[-6.85,3.85,4.8],blenderPos:[-6.85,-4.8,3.85],motion:`tilt_z`,amplitude:.42},{name:`Pivot_Pills_Vent_R`,threePos:[-5.95,3.85,4.8],blenderPos:[-5.95,-4.8,3.85],motion:`tilt_z`,amplitude:-.42}],copy:{zh:{shortLabel:`草本溫室`,title:`靜謐草本溫室`,summary:`黑銅拱架覆蓋琉璃花房，以溫和清晰節律陪伴每日服藥與照護紀錄。`,mechanicLabel:`升起溫室蝶翼天窗`,cta:`檢視四日食藥表 ↗`},en:{shortLabel:`Apothecary`,title:`Botanical Apothecary Greenhouse`,summary:`Ribbed bronze conservatory over a travertine reflection pond keeping calm daily medication logs.`,mechanicLabel:`Lift Butterfly Ridge Vents`,cta:`Open Dose Schedule ↗`}}}],ambientPivots:[{name:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],motion:`bob_water`,amplitude:.06},{name:`Pivot_Star_Ferry`,threePos:[16.34,0,14.11],blenderPos:[16.34,-14.11,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_Harbor_Sailboat`,threePos:[-14.44,0,12.95],blenderPos:[-14.44,-12.95,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_HK_Junk`,threePos:[-22.7,0,1.79],blenderPos:[-22.7,-1.79,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_JP_Noren`,threePos:[-7.22,3.83,-1.5],blenderPos:[-7.22,1.5,3.83],motion:`sway_x`,amplitude:.12},{name:`Pivot_JP_RopewayCar_B`,threePos:[-7.6,4.85,-4.05],blenderPos:[-7.6,4.05,4.85],motion:`glide_x`,amplitude:-1.6},{name:`Pivot_1TP_Bus`,threePos:[8.648,3.18,-2.204],blenderPos:[8.648,2.204,3.18],motion:`arc_car`,amplitude:-1},{name:`Pivot_1TP_Taxi`,threePos:[6.462,3.18,-2.814],blenderPos:[6.462,2.814,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],motion:`spin_y`,amplitude:3.49},{name:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],motion:`swing_y`,amplitude:.52},{name:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],motion:`tip_z`,amplitude:.45},{name:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],motion:`spin_y`,amplitude:12.566},{name:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],motion:`swing_y`,amplitude:-.18},{name:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],motion:`slide_x`,amplitude:.28},{name:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],motion:`tip_z`,amplitude:.08},{name:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],motion:`spin_y`,amplitude:6.283},{name:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],motion:`spin_y`,amplitude:6.283}],cutawayRoofs:[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}],codexProps:[{id:`harbor_skiff`,stationIndex:0,nodeName:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],hitbox:[2.5,.95,1.35],cameraPos:[5.4,2.35,13.8],cameraTarget:[2.2,.24,10.2],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`泊岸雪松小艇`,titleEn:`Moored Harbor Skiff`,storyZh:`繫於南碼頭東灣的手工雪松木艇，隨海港潮汐輕輕起伏，見證每日啟航的靜謐時刻。`,storyEn:`Hand-built in clinker cedar along the east cove, rising gently with every harbor tide.`},{id:`star_ferry_bell`,stationIndex:0,nodeName:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],hitbox:[.65,1.05,.65],cameraPos:[-3.85,2.55,13.1],cameraTarget:[-1.05,1.38,9.95],indoor:!1,requiresCutaway:!1,sfx:`bell`,titleZh:`維港碼頭銅鐘`,titleEn:`Star Ferry Harbor Bell`,storyZh:`懸於潮汐碼頭盡頭的鑄銅報時鐘，清脆鐘聲喚起天星小輪靠岸時的舊日海港情懷。`,storyEn:`Cast in marine brass at the jetty pierhead, echoing classic Victoria Harbour crossings.`},{id:`plaza_compass`,stationIndex:0,nodeName:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],hitbox:[1.3,.35,1.3],cameraPos:[1.85,3.65,10.65],cameraTarget:[0,.8,7.25],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`南岸黃銅羅盤`,titleEn:`South Plaza Compass Rose`,storyZh:`鑲嵌於南廣場玄武岩地磚中央的方位羅盤，指針恆指正北，為初臨海島的旅人引路。`,storyEn:`Set flush into the basalt arrival quay, anchoring every heading across the sanctuary.`},{id:`hq_vinyl`,stationIndex:1,nodeName:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],hitbox:[.65,.42,.55],cameraPos:[1.45,5.45,2.65],cameraTarget:[-.38,3.44,-1.52],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`主嶼黑膠唱盤`,titleEn:`HQ Spinning Vinyl Turntable`,storyZh:`置於指揮閣北側木櫃上的胡桃木唱盤，唱針輕落即隨心境切換爐火、微雨與午夜樂章。`,storyEn:`A drop of its brass tonearm shifts the pavilion between hearth, rain, and lo-fi moods.`},{id:`hq_monitors`,stationIndex:1,nodeName:`Screen_HQ_Left`,threePos:[2.32,3.83,.54],blenderPos:[2.32,-.54,3.83],hitbox:[.65,.58,1.35],cameraPos:[-.95,6.35,2.75],cameraTarget:[2.2,3.8,.54],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`指揮閣雙螢幕桌`,titleEn:`HQ Live Dual-Monitor Desk`,storyZh:`面向海灣的實木工作檯配以雙螢幕顯示器，即時呈現全港泊車動態與海島氣象讀數。`,storyEn:`Twin angled displays overlook the harbor, streaming live Hong Kong parking and coastal weather.`},{id:`hq_espresso`,stationIndex:1,nodeName:`Prop_HQ_EspressoCarafe`,threePos:[2.08,3.68,-1.46],blenderPos:[2.08,1.46,3.68],hitbox:[.85,.55,.65],cameraPos:[4.35,5.45,1.95],cameraTarget:[2.08,3.62,-1.46],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`手沖咖啡玻璃壺`,titleEn:`Espresso Bar Carafe`,storyZh:`置於指揮閣東北角吧檯的手沖咖啡壺，晨間微熱蒸氣為規劃行程的一天揭開序幕。`,storyEn:`Warm steam curls from the walnut espresso counter, marking the calm morning ritual.`},{id:`jp_shishi`,stationIndex:2,nodeName:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],hitbox:[.9,.85,.75],cameraPos:[-12.2,3.95,2.15],cameraTarget:[-9.1,2.25,-.75],indoor:!1,requiresCutaway:!1,sfx:`mechanic`,titleZh:`竹製驚鹿添水`,titleEn:`Bamboo Shishi-Odoshi`,storyZh:`湯池畔承接山泉的青竹鹿威，注滿傾瀉敲擊玄武岩的清響，令整個庭園瞬間靜謐。`,storyEn:`Fed by warm mineral runoff beside the rotenburo, each bamboo knock stills the courtyard.`},{id:`jp_omikuji`,stationIndex:2,nodeName:`Prop_JP_OmikujiBox`,threePos:[-6.18,2.39,-2.86],blenderPos:[-6.18,2.86,2.39],hitbox:[.55,.65,.55],cameraPos:[-10.1,7.35,.35],cameraTarget:[-6.18,2.39,-2.86],indoor:!0,requiresCutaway:!0,sfx:`omikuji`,titleZh:`湯屋木製御神籤筒`,titleEn:`Onsen Omikuji Box`,storyZh:`靜置於湯屋榻榻米茶室的六角雪松籤筒，輕搖一籤即可為東北雪國之旅占卜吉運。`,storyEn:`Resting beside the tatami chabudai, this hexagonal cedar shaker draws fortunes for Tohoku travels.`},{id:`ielts_armillary`,stationIndex:3,nodeName:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],hitbox:[1.25,1.25,1.25],cameraPos:[.35,10.1,-2.45],cameraTarget:[-3.8,8.95,-6.4],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`書塔黃銅渾天儀`,titleEn:`Golden Armillary Sphere`,storyZh:`高踞學術書塔頂層八角燈樓的黃銅渾天儀，日夜緩緩運轉，如燈塔般守護每日詞彙修煉。`,storyEn:`Crowned inside the tower's octagonal lantern, keeping steady rhythm with daily IELTS study.`},{id:`ielts_telescope`,stationIndex:3,nodeName:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],hitbox:[.78,.95,.78],cameraPos:[.95,9.75,-2.1],cameraTarget:[-2.78,8.85,-5.38],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`書塔天臺黃銅望遠鏡`,titleEn:`Library Brass Telescope`,storyZh:`架設於書塔東南觀星露臺的折射式黃銅望遠鏡，能將維港夜色與遠岸星光盡收眼底。`,storyEn:`Mounted on the southeast travertine parapet, sweeping from harbor lights to winter constellations.`},{id:`otp_gantry`,stationIndex:4,nodeName:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],hitbox:[.95,1.65,1.65],cameraPos:[12.55,5.25,1.15],cameraTarget:[8.6,4.08,-2.2],indoor:!1,requiresCutaway:!1,sfx:`correct`,titleZh:`高架橋交通燈架`,titleEn:`1TakePass Traffic Gantry`,storyZh:`橫跨東岸弧形高架橋的懸臂交通燈架，一轉翠綠即放行銀色轎跑，重現香港駕考實景。`,storyEn:`Spanning the curved east viaduct, its emerald signal clears traffic across a miniature HK road test.`},{id:`otp_camera`,stationIndex:4,nodeName:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],hitbox:[.68,.95,.68],cameraPos:[8.45,3.65,3.1],cameraTarget:[5.45,2.35,-.05],indoor:!1,requiresCutaway:!1,sfx:`shutter`,titleZh:`復古底片相機腳架`,titleEn:`Vintage Camera Tripod`,storyZh:`立於東岸景觀平臺的雙鏡復古相機與三腳架，專為捕捉天橋跑車與黃昏海面剪影而設。`,storyEn:`Poised on the east ridge overlook, framing golden-hour reflections along the curving flyover.`},{id:`workout_rower`,stationIndex:5,nodeName:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],hitbox:[1.5,.75,.65],cameraPos:[9.2,4.2,8.6],cameraTarget:[5.71,1.26,5.08],indoor:!0,requiresCutaway:!0,sfx:`mechanic`,titleZh:`室內水阻划船機`,titleEn:`Workout Rowing Ergometer`,storyZh:`設於日光玻璃健身室南翼的精鋼划船機，每一下順暢拉槳皆與外牆六十分鐘計時盤共鳴。`,storyEn:`Aligned beneath the sawtooth north-light bay, pacing the studio's sixty-minute interval rhythm.`},{id:`workout_guitar`,stationIndex:5,nodeName:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],hitbox:[.55,.92,.55],cameraPos:[3.45,2.55,9.75],cameraTarget:[5.02,1.38,5.9],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`海畔木結他架`,titleEn:`Acoustic Guitar Stand`,storyZh:`靠立於健身室南面煙燻橡木露臺的原聲木結他，訓練過後輕撥數聲和弦，讓脈搏隨海風平復。`,storyEn:`Waiting on the sunlit waterfront deck for unhurried sunset chords after training.`},{id:`pills_sundial`,stationIndex:6,nodeName:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],hitbox:[.65,.98,.65],cameraPos:[-2.35,2.85,10.15],cameraTarget:[-4.02,1.36,6.28],indoor:!1,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`溫室花園黃銅日晷`,titleEn:`Apothecary Sundial`,storyZh:`矗立於草本溫室南畔步道的洞石黃銅日晷，隨日光斜影精準標記每日定時服藥與補水節律。`,storyEn:`Standing beside the reflection pond, tracing quiet daylight reminders for hydration and care.`},{id:`pills_mortar`,stationIndex:6,nodeName:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],hitbox:[.62,.52,.62],cameraPos:[-6.44,2.6,8.75],cameraTarget:[-6.44,1.7,4.58],indoor:!0,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`琉璃草本發光石臼`,titleEn:`Glowing Herb Mortar`,storyZh:`置於溫室中央橡木工作檯的火山岩藥臼，微暖琥珀草本光暈伴隨輕磨節奏，撫慰每日身心。`,storyEn:`Carved from dark basalt at the heart of the conservatory, honoring calm daily wellness rituals.`}],cinemaTourWaypoints:[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}],waterfallAnchor:[-13.85,.78,-.35]},ie=`modulepreload`,ae=function(e){return`/home/`+e},X={},oe={},Z=function(e){return e.pathname.endsWith(`.css`)},se=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ce=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=ae(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=Z(i);return se(X,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?oe[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ie,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete oe[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(oe[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},le=()=>typeof navigator<`u`&&`audioSession`in navigator?navigator.audioSession:null;function ue(e){try{let e=le();e&&(e.type=`ambient`)}catch{}try{e.resume().catch(()=>{});let t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.onended=()=>t.disconnect(),t.start(0)}catch{}}function de(e){let t=typeof window<`u`?window:null,n=typeof document<`u`?document:null,r=`idle`,i=!1,a=null,o=null,s=null,c=null,l=NaN,u=NaN,d=null,f=0,p=null,m=!1,h=!1,g=t=>{!h&&r!==t&&e(r=t)},_=()=>{p!==null&&(clearTimeout(p),p=null)},v=()=>!h&&i&&!!a&&!n?.hidden,y=e=>{!t||m===e||e&&h||(m=e,e?t.addEventListener(`pointerdown`,S,{capture:!0,once:!0}):t.removeEventListener(`pointerdown`,S,{capture:!0}))},b=()=>{if(!v()||!a)return;let e=a.state;if(e===`running`){if(y(!1),o?.setMuted(!1),o?.fadeIn(200),o&&Number.isFinite(l)&&Number.isFinite(u)&&o.updateSpatial(l,u),g(`on`),f>0&&o){let e=Date.now()<=f;f=0,e&&o.playFireworksFinale()}}else(e===`interrupted`||e===`suspended`)&&(o?.fadeOut(100),g(`interrupted`),y(!0))},x=async()=>{v()&&a&&(await a.resume().catch(()=>{}),b())};function S(){m=!1,v()&&a&&(ue(a),x())}let C=()=>{le()?.state===`active`&&x()},w=()=>{_(),!h&&a&&i&&(n?.hidden?(o?.fadeOut(180),p=setTimeout(()=>{p=null,n.hidden&&a?.state===`running`&&a.suspend().catch(()=>{})},220)):x())},T=(e,r)=>{e[r](`statechange`,b),le()?.[r]?.(`statechange`,C),n?.[r](`visibilitychange`,w),t?.[r](`pageshow`,w)},E=()=>{if(h||!t)return null;if(!a){let e=t.AudioContext||t.webkitAudioContext;if(!e)return null;a=new e,T(a,`addEventListener`)}return i=!0,y(!1),_(),ue(a),a},D=async e=>{let t=o??await(s??=ce(()=>import(`./islandAudioEngine-D4cN3tFU.js`).then(t=>h||a!==e?null:(o=t.mountIslandAudio(e,c??{}),c&&o.update(c),Number.isFinite(l)&&Number.isFinite(u)&&o.updateSpatial(l,u),d!==null&&o.setVinylMood(d),o)),[]).catch(()=>(s=null,null)));!h&&a&&a===e&&(t?i?(t.setVinylMood(d),n?.hidden?w():a.state===`running`?b():await x()):(f=0,t.setVinylMood(null),t.setMuted(!0),g(`muted`)):(i=!1,f=0,g(`idle`)))};return{async toggle(){if(h||!t)return;if(i&&r===`on`){i=!1,f=0,y(!1),_(),o?.setMuted(!0),g(`muted`);return}let e=E();e&&await D(e)},sync(e){c=e,o?.update(e)},updateSpatial(e,t){h||(l=e,u=t,r===`on`&&o&&a?.state===`running`&&o.updateSpatial(e,t))},playSfx(e){!h&&r===`on`&&o&&a?.state===`running`&&o.playSfx(e)},setVinylMood(e){if(h)return;if(d=e,e===null){o?.setVinylMood(null);return}let t=E();t&&(o?(o.setVinylMood(e),n?.hidden?w():t.state===`running`?b():x()):D(t))},playFireworksFinale(){if(h||!t||n?.hidden||r===`muted`)return;if(o&&a&&i){if(a.state===`running`){f=0,o.playFireworksFinale();return}f=Date.now()+2500,ue(a),x();return}let e=E();e&&(f=Date.now()+2500,D(e))},getState:()=>r,dispose(){if(h)return;h=!0,i=!1,l=NaN,u=NaN,d=null,f=0,_(),y(!1);let e=a;a=null,e&&T(e,`removeEventListener`),o?.dispose(),o=null,e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var fe=34,pe=36,me=G.degToRad(52),he=36,ge=52,_e=450,et=1.08,tt=.35,nt=.85,rt=-.65,it=.72,at=.62,ot=6,Q=3,st=2/.3,ct=225e-6,lt=1e-4,ut=2.2,dt=5.5,ft=G.degToRad(16),pt=4.5,mt=.45,ht=[`pointerdown`,`wheel`,`touchstart`,`keydown`],gt={capture:!0,passive:!0},_t=new U(0,1,0);function en(e,t,n){return e<t?t:e>n?n:e}function tn(e,t,n,r,i){let a=r*i,o=1/(1+a+.48*a*a+.235*a*a*a),s=e.x-t.x,c=e.y-t.y,l=e.z-t.z,u=(n.x+r*s)*i,d=(n.y+r*c)*i,f=(n.z+r*l)*i;n.x=(n.x-r*u)*o,n.y=(n.y-r*d)*o,n.z=(n.z-r*f)*o,e.x=t.x+(s+u)*o,e.y=t.y+(c+d)*o,e.z=t.z+(l+f)*o}function nn(e,t){let n=Math.max(.1,e/Math.max(1,t));if(t<=_e&&n>=1)return pe;if(n>=1.2)return fe;if(n<.85)return en(G.radToDeg(2*Math.atan(Math.tan(me*.5)/n)),he,ge);let r=(n-.85)/.35;return G.lerp(42,fe,r)}function rn(e,t){for(let n=0;n<e.landmarks.length;n+=1)if(e.landmarks[n].stationIndex===t)return e.landmarks[n];return e.landmarks[t-1]??null}function an(e,t,n,r,i){let a=new te(e,t);a.enableDamping=!0,a.dampingFactor=.065,a.zoomSpeed=.85,a.enablePan=!1,a.minPolarAngle=.28,a.maxPolarAngle=1.46,a.minDistance=ot,a.maxDistance=68;let o=Math.max(1,t.clientWidth||(typeof window<`u`?window.innerWidth:1440)),s=Math.max(1,t.clientHeight||(typeof window<`u`?window.innerHeight:900)),c=typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,l=o<768||c,u=!1;a.rotateSpeed=l?at:it;let d=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,f=d?d.matches:!1,p=new U,m=new U,h=new U,g=new U,_=new U,v=new U,y=new U,b=new U,x=new U,S=new U,C=new U,w=new U,T=new U,E=new U,D=new U,O=new U,k=new U,A=new U,j=!1,M=!1,N=0,P=0,F=0,I=0,L=0,R=0,z=0,B=!1,V=!1,H=!1,W=!1,K=!1,ee=0,q=0,J=`overview`,ne=`overview`,re=!1,Y=0,ie=0,ae=0,X=0;function oe(){y.lengthSq()>0&&(e.position.sub(y),y.set(0,0,0))}function Z(){S.copy(e.position),C.copy(a.target),a.enableDamping=!1,a.update(0),e.position.copy(S),a.target.copy(C),a.update(0),a.enableDamping=!0}function se(t){let n=P+(F-P)*t,r=L-I;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;let i=I+r*t,o=R+(z-R)*t;a.target.lerpVectors(O,A,t),e.position.set(a.target.x+n*Math.sin(i),o,a.target.z+n*Math.cos(i)),e.lookAt(a.target)}function ce(){de()}function le(){if(!(B||typeof window>`u`)){B=!0;for(let e=0;e<ht.length;e+=1)window.addEventListener(ht[e],ce,gt)}}function ue(){if(B&&typeof window<`u`){B=!1;for(let e=0;e<ht.length;e+=1)window.removeEventListener(ht[e],ce,gt)}}function de(){let e=M||j;M=!1,j=!1,N=0,ue(),e&&!re&&(oe(),h.set(0,0,0),g.set(0,0,0),Z())}function fe(){if(re)return!1;if(ue(),M=!1,N=0,f)return j=!1,oe(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z(),!1;pe(0,`overview`,!1,k,A);let t=k.x-A.x,n=k.z-A.z;return F=Math.hypot(t,n),L=Math.atan2(t,n),z=k.y,P=F+dt,I=L+ft,R=z+pt,O.set(A.x,A.y+mt,A.z),oe(),ae=0,X=0,h.set(0,0,0),g.set(0,0,0),H=!1,he=!1,me=!1,ge=!1,an=!1,K=!1,ee=0,q=0,J=`overview`,ne=`overview`,a.minDistance=ot,p.copy(k),m.copy(A),se(0),Z(),j=!0,!0}function pe(e,t,r,i,a){let c=e>0?rn(n,e):null,u=c?c.cameraDesktop:n.overview.cameraDesktop,d=c?c.mobileDistanceMultiplier:n.overview.mobileDistanceMultiplier;i.set(u.pos[0],u.pos[1],u.pos[2]),a.set(u.target[0],u.target[1],u.target[2]);let f=Math.max(.1,o/Math.max(1,s)),p=s<=_e&&f>=1,m=f<.85,h=f>=1.2&&!p,g=1,_=0,v=0;if(p)g=et,v=r&&t===`focus`?nt:0;else if(m)g=d,_=t===`focus`&&e>0?rt:n.overview.mobileTargetOffsetY;else if(h)v=r&&t===`focus`?tt:0;else{let i=en((f-.85)/.35,0,1);if(l){let r=t===`focus`&&e>0?rt:n.overview.mobileTargetOffsetY;g=G.lerp(d,1,i),_=G.lerp(r,0,i)}else v=r&&t===`focus`?tt:0}g!==1&&(D.subVectors(i,a).multiplyScalar(g),i.copy(a).add(D)),_!==0&&(a.y+=_),v!==0&&(w.subVectors(a,i).normalize(),T.crossVectors(w,_t),T.lengthSq()>1e-6&&(T.normalize(),a.addScaledVector(T,v)))}let me=!1,he=!1,ge=!1,an=!1;function $(t,n){H=!1,me=!1,h.set(0,0,0),g.set(0,0,0),ae=0,X=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),Z(),ee=t,q=t,ne=n,J=n,i(t,n)}function on(e,t,n){n||f?$(e,t):(oe(),Z(),H||(h.set(0,0,0),g.set(0,0,0)),q=e,ne=t,J=t,H=!0)}function sn(){re||(de(),an&&(an=!1,ge=!1,Z()),H=!1,he=!1,me=!1,h.set(0,0,0),g.set(0,0,0),W=!0,K=!0,r())}function cn(){W=!1}function ln(e){(f=e.matches)&&((M||j)&&de(),oe(),ae=0,X=0)}return a.addEventListener(`start`,sn),a.addEventListener(`end`,cn),d&&typeof d.addEventListener==`function`&&d.addEventListener(`change`,ln),e.aspect=o/s,e.fov=nn(o,s),e.updateProjectionMatrix(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z(),{controls:a,flyToStation:function(t,r,i=!1){if(re)return;de();let o=en(Math.round(t),0,n.landmarks.length);r===`focus`&&J===`overview`?(_.copy(e.position).sub(y),v.copy(a.target),V=!0):r===`overview`&&(V=!1),u=r===`focus`&&o>0,K=!1,me=!1,he=!1,ge=!1,an=!1,a.minDistance=ot,pe(o,r,u,p,m),on(o,r,i)},flyToPose:function(t,n,r=!1){re||(de(),!V&&J===`overview`&&(_.copy(e.position).sub(y),v.copy(a.target),V=!0),u=!1,K=!1,me=!1,ge=!1,an=!1,a.minDistance=Q,p.set(t[0],t[1],t[2]),m.set(n[0],n[1],n[2]),r||f?(H=!1,he=!1,h.set(0,0,0),g.set(0,0,0),ae=0,X=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),Z()):(oe(),Z(),H||(h.set(0,0,0),g.set(0,0,0)),he=!0,H=!0))},applyExternalPose:function(t,n){re||(de(),an||(oe(),Z()),H=!1,he=!1,me=!1,h.set(0,0,0),g.set(0,0,0),ae=0,X=0,y.set(0,0,0),a.minDistance=ot,e.position.copy(t),a.target.copy(n),e.lookAt(a.target),e.updateMatrixWorld(),ge=!0,an=!0)},returnFromFocus:function(e=!1){re||(de(),u=!1,K=!1,he=!1,ge=!1,an=!1,a.minDistance=ot,V?(p.copy(_),m.copy(v),V=!1,me=!0):(me=!1,pe(0,`overview`,!1,p,m)),on(0,`overview`,e))},prepareOpeningGlide:fe,startOpeningGlide:function(){re||(f?(M=!1,j=!1,N=0,ue(),oe(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z()):(j||fe())&&(j=!1,N=0,M=!0,le()))},cancelOpeningGlide:de,isOpeningGliding:()=>M,handleResize:function(t,n,r,i){if(re)return;let c=o,d=s,h=u,g=l;if(o=Math.max(1,t),s=Math.max(1,n),l=r,u=i,a.rotateSpeed=r?at:it,e.aspect=o/s,e.fov=nn(o,s),e.updateProjectionMatrix(),M){pe(0,`overview`,!1,k,A),p.copy(k),m.copy(A);let e=k.x-A.x,t=k.z-A.z;F=Math.hypot(e,t),L=Math.atan2(e,t),z=k.y;let n=en(N/ut,0,1);se(1-(1-n)*(1-n)*(1-n));return}if(j){fe();return}if(H){!me&&!he&&pe(q,ne,u,p,m);return}let _=g!==r||Math.abs(c-o)>2||Math.abs(d-s)>2;h!==u&&J===`focus`&&ee>0&&!K?(me=!1,pe(ee,`focus`,u,p,m),on(ee,`focus`,f)):_&&ee===0&&J===`overview`&&!K&&(oe(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z())},update:function(t,n,r){if(re)return!1;if(ge)return ge=!1,!0;an&&(an=!1,Z());let o=t>0?Math.min(t,.05):.016;b.copy(e.position),x.copy(a.target),oe();let s=!1;if(M){N+=o;let t=en(N/ut,0,1),n=1-t;se(1-n*n*n),t>=1&&(e.position.copy(k),a.target.copy(A),h.set(0,0,0),g.set(0,0,0),M=!1,N=0,ue(),Z(),s=!0)}else if(H){tn(e.position,p,h,st,o),tn(a.target,m,g,st,o);let t=e.position.distanceToSquared(p),n=a.target.distanceToSquared(m);if(t<ct&&n<lt){e.position.copy(p),a.target.copy(m),h.set(0,0,0),g.set(0,0,0);let t=he;if(H=!1,he=!1,me=!1,Z(),s=!0,!t){ee=q;let e=ne;J=e,i(ee,e)}}else e.lookAt(a.target)}else a.update(o),e.position.y<1.2&&(e.position.y=1.2,e.lookAt(a.target));if(f)ae=0,X=0;else if(!r){let e=H||M||W?0:Y,t=H||M||W?0:ie,n=1-Math.exp(-5.5*o);ae+=(e-ae)*n,X+=(t-X)*n,Math.abs(e-ae)<1e-4&&(ae=e),Math.abs(t-X)<1e-4&&(X=t)}if(Math.abs(ae)>1e-5||Math.abs(X)>1e-5){let t=e.position.distanceTo(a.target),n=Math.min(.42,t*.013),r=Math.min(.24,t*.008);w.subVectors(a.target,e.position).normalize(),T.crossVectors(w,_t),T.lengthSq()>1e-6?T.normalize():T.set(1,0,0),E.crossVectors(T,w).normalize(),y.set(0,0,0).addScaledVector(T,ae*n).addScaledVector(E,X*r),e.position.add(y),e.lookAt(a.target)}return H||M||s||b.distanceToSquared(e.position)>1e-10||x.distanceToSquared(a.target)>1e-10},isFlying:()=>H||M,setPointerParallax:function(e,t){Number.isFinite(e)&&Number.isFinite(t)&&(Y=en(e,-1,1),ie=en(t,-1,1))},dispose:function(){re||(re=!0,H=!1,M=!1,j=!1,N=0,ue(),oe(),a.removeEventListener(`start`,sn),a.removeEventListener(`end`,cn),d&&typeof d.removeEventListener==`function`&&d.removeEventListener(`change`,ln),a.dispose())}}}var $=1.22,on=1.18,sn=-.14,cn=.85,ln=[`pointerdown`,`wheel`,`touchstart`,`keydown`],un=[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}];function dn(e){if(!Number.isFinite(e))return 18;let t=(e%24+24)%24;return t===0?0:t}function fn(e,t){return typeof t==`number`&&Number.isFinite(t)&&t>0?t<cn:e?typeof window<`u`&&window.innerHeight>0&&window.innerWidth<768?window.innerWidth/window.innerHeight<cn:!0:!1}function pn(e,t){let n=function(e){let t=e.cinemaTourWaypoints;return Array.isArray(t)&&t.length>=3?t:un}(e),r=n.map(e=>new U(e.pos[0],e.pos[1],e.pos[2])),i=n.map(e=>new U(e.target[0],e.target[1],e.target[2])),a=new O(r,!0,`centripetal`,.5),o=new O(i,!0,`centripetal`,.5);a.arcLengthDivisions=240,o.arcLengthDivisions=240,a.updateArcLengths(),o.updateArcLengths();let s=new U,c=!1,l=0,u=18;function d(){c&&(c=!1,t?.onStop?.())}return{durationSec:36,start:function(e){u=dn(e),l=0,c=!0},stop:d,isActive:function(){return c},sample:function(e,t,n,r){c&&Number.isFinite(e)&&e>0&&(l+=e);let i=(l%36+36)%36/36;return a.getPointAt(i,t),o.getPointAt(i,n),fn(r)&&(s.subVectors(t,n).multiplyScalar($),t.copy(n).add(s)),{timeOfDay:dn(u+i*24),progress:i}},attachCancelListeners:function(e,t){if(typeof window>`u`)return()=>void 0;let n=n=>{c&&(t&&t(n)||(d(),e?.()))},r={capture:!0,passive:!0};for(let e=0;e<ln.length;e+=1)window.addEventListener(ln[e],n,r);return()=>{for(let e=0;e<ln.length;e+=1)window.removeEventListener(ln[e],n,r)}}}}function mn(e,t,n){let[r,i,a]=e.cameraPos,[o,s,c]=e.cameraTarget;if(!fn(t,n))return{pos:[r,i,a],target:[o,s,c]};let l=r-o,u=i-s,d=a-c;return{pos:[o+l*on,s+u*on,c+d*on],target:[o,s+sn,c]}}var hn=[{cx:0,cz:0,rx:13,rz:11,sminK:2.2},{cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}],gn={cx:2.95,cz:10.05,rx:2.25,rz:2.05},_n={cx:-2.95,cz:10.05,rx:2.05,rz:1.9},er={cx:0,cz:9.85,rx:1.5,rz:1.6,sminK:.25},tr=.18,nr=[hn[0],hn[1],hn[2]];function rr(e,t,n){let r=.5+.5*(t-e)/Math.max(n,.001),i=r<=0?0:r>=1?1:r;return t+(e-t)*i-n*i*(1-i)}function ir(e,t,n,r,i,a){let o=Math.max(i,.01),s=Math.max(a,.01),c=(e-n)/o,l=(t-r)/s,u=Math.hypot(c,l);if(u<1e-4)return-Math.min(o,s);let d=Math.hypot(c/o,l/s);return u*(u-1)/Math.max(d,1e-4)}function ar(e,t){let[n,r,i]=nr,a=ir(e,t,n.cx,n.cz,n.rx,n.rz),o=ir(e,t,r.cx,r.cz,r.rx,r.rz),s=ir(e,t,i.cx,i.cz,i.rx,i.rz),c=rr(a,o,r.sminK);c=rr(c,s,i.sminK);let l=Math.atan2(-t,e);c+=.14*Math.cos(8*l+.35)+.06*Math.cos(16*l-.5);let u=ir(e,t,gn.cx,gn.cz,gn.rx,gn.rz),d=ir(e,t,_n.cx,_n.cz,_n.rx,_n.rz);c=Math.max(c,-u),c=Math.max(c,-d);let f=ir(e,t,er.cx,er.cz,er.rx,er.rz);return(c=rr(c,f,er.sminK))+tr}var or=`
uniform vec4 uSdfLobe0;
uniform vec4 uSdfLobe1;
uniform vec4 uSdfLobe2;
uniform vec3 uSdfSmoothK;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdEllipse(vec2 p, vec2 c, vec2 r) {
  vec2 q = (p - c) / max(r, vec2(0.01));
  float k0 = length(q);
  if (k0 < 1e-4) return -min(r.x, r.y);
  float k1 = length(q / max(r, vec2(0.01)));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Returns signed distance in meters outside the sea-level basalt shoreline (0 at cliff edge)
float sdIsland(vec2 p) {
  float d0 = sdEllipse(p, uSdfLobe0.xy, uSdfLobe0.zw);
  float d1 = sdEllipse(p, uSdfLobe1.xy, uSdfLobe1.zw);
  float d2 = sdEllipse(p, uSdfLobe2.xy, uSdfLobe2.zw);
  float d = smin(d0, d1, uSdfSmoothK.y);
  d = smin(d, d2, uSdfSmoothK.z);

  // Synced with build_terrain.py octagonal basalt faceting (Blender y = -Three.z)
  float ang = atan(-p.y, p.x);
  d += 0.14 * cos(8.0 * ang + 0.35) + 0.06 * cos(16.0 * ang - 0.5);

  // Synced East & West harbor coves flanking South Tidal Jetty + pier core
  float eastCove = sdEllipse(p, vec2(${gn.cx.toFixed(2)}, ${gn.cz.toFixed(2)}), vec2(${gn.rx.toFixed(2)}, ${gn.rz.toFixed(2)}));
  float westCove = sdEllipse(p, vec2(${_n.cx.toFixed(2)}, ${_n.cz.toFixed(2)}), vec2(${_n.rx.toFixed(2)}, ${_n.rz.toFixed(2)}));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(${er.cx.toFixed(2)}, ${er.cz.toFixed(2)}), vec2(${er.rx.toFixed(2)}, ${er.rz.toFixed(2)}));
  d = smin(d, jettyCore, ${er.sminK.toFixed(2)});

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + ${tr.toFixed(2)};
}
`,sr=`
uniform float uTime;
uniform vec4 uWeather;
uniform float uBlueprintMix;
${or}

varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = sdIsland(wp.xz);
  float shoreDamp = smoothstep(0.0, 3.6, max(d, 0.0));
  float farDamp = 1.0 - smoothstep(55.0, 195.0, length(wp.xz));
  float rainW = clamp(uWeather.z, 0.0, 1.0);
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float swellAmp = (0.036 + 0.022 * windW + rainW * 0.032) * shoreDamp * farDamp * (1.0 - uBlueprintMix * 0.75);

  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  float w3 = sin(wp.x * 0.51 - wp.z * 0.44 + uTime * 1.95) * rainW * 0.35;
  wp.y += (w1 * 0.58 + w2 * 0.36 + w3) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,cr=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform float uWaterIrradiance;
uniform float uNormalStrength;
uniform vec3 uShallowWaterColor;
uniform vec3 uDeepWaterColor;
uniform float uBlueprintMix;
uniform float uNightWeight;
uniform float uCloudCover;
uniform vec4 uRipples[4];
uniform sampler2D uWaterNormalMap;
${or}

varying vec3 vWorldPos;

vec3 evalSkyReflection(vec3 reflDir, float cloudW) {
  float h = clamp(reflDir.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.30, h));
  sky = mix(sky, uSkyZenith, pow(smoothstep(0.16, 0.90, h), 0.78));
  float sunDot = max(dot(reflDir, normalize(uSunDir)), 0.0);
  float sunVis = smoothstep(-0.08, 0.06, uSunDir.y);
  sky += uSunGlowColor * pow(sunDot, 12.0) * 0.56 * sunVis * mix(1.0, 0.62, cloudW);
  float moonDot = max(dot(reflDir, normalize(uMoonDir)), 0.0);
  float moonVis = smoothstep(0.0, 0.075, uMoonDir.y) * smoothstep(0.08, 0.55, uNightWeight);
  sky += vec3(0.62, 0.78, 0.98) * pow(moonDot, 16.0) * 0.28 * moonVis * mix(1.0, 0.62, cloudW);
  return sky;
}

// Trowbridge-Reitz GGX NDF + Schlick-GGX Smith G1 micro-facet specular shimmer
float evalGGX(vec3 N, vec3 V, vec3 L, float rough) {
  float NoL = max(dot(N, L), 0.0);
  if (NoL <= 0.0001) return 0.0;
  vec3 Hsum = L + V;
  float hLen = length(Hsum);
  if (hLen <= 1e-4) return 0.0;
  vec3 H = Hsum / hLen;
  float NoH = max(dot(N, H), 0.0);
  float NoV = max(dot(N, V), 0.001);
  float r2 = rough * rough;
  float a2 = r2 * r2;
  float dn = NoH * NoH * (a2 - 1.0) + 1.0;
  float k = (rough + 1.0) * (rough + 1.0) * 0.125;
  float D = a2 / (3.14159265 * dn * dn + 1e-5);
  float G = (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  return min(D * G / (4.0 * NoV * max(NoL, 0.05) + 1e-4), 7.5);
}

void main() {
  vec2 p = vWorldPos.xz;
  float distXZ = length(p);
  float d = sdIsland(p);
  float openDist = max(d, 0.0);
  float rainW = clamp(uWeather.z, 0.0, 1.0);
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float nightW = clamp(uNightWeight, 0.0, 1.0);
  float cloudW = clamp(uCloudCover, 0.0, 1.0);

  // Dual scrolling tangent-space normal maps at prime-ratio scales & speeds (2 fetches total)
  vec2 uv1 = p * 0.095 + uTime * vec2(0.022, 0.015);
  vec2 uv2 = p * 0.165 - uTime * vec2(0.017, 0.026);
  vec3 n1 = texture(uWaterNormalMap, uv1).xyz * 2.0 - 1.0;
  vec3 n2 = texture(uWaterNormalMap, uv2).xyz * 2.0 - 1.0;

  // 4-slot interactive click ripple rings (speed ~3.8 m/s, wavelength ~1.15m, Gaussian front)
  vec2 rGrad = vec2(0.0);
  float rFoam = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rip = uRipples[i];
    float strength = rip.w;
    float age = uTime - rip.z;
    if (age < 0.0 || age > 3.2 || strength <= 0.01) continue;
    vec2 diff = p - rip.xy;
    float rDist = length(diff);
    float delta = rDist - age * 3.8;
    if (abs(delta) < 2.2) {
      float centerDamp = smoothstep(0.0, 0.18, rDist);
      float lifeFade = smoothstep(0.0, 0.10, age) * smoothstep(3.2, 2.50, age) * exp(-age * 0.92);
      float env = exp(-delta * delta * 1.35) * lifeFade * strength * centerDamp;
      float phase = delta * 5.4636;
      vec2 radial = diff / max(rDist, 0.001);
      rGrad += radial * (-cos(phase) * 0.44 * env);
      rFoam += smoothstep(0.28, 0.96, sin(phase)) * env * 0.58;
    }
  }
  float openWaterMask = smoothstep(-0.18, 0.08, d);
  rGrad *= openWaterMask;
  rFoam *= openWaterMask;

  float farMask = smoothstep(28.0, 145.0, distXZ);
  float nStrength = uNormalStrength * (1.0 + rainW * 0.24) * mix(1.0, 0.22, farMask);
  vec2 baseGrad = (n1.xy + n2.xy) * nStrength;
  vec3 N = normalize(vec3(baseGrad.x + rGrad.x, 1.0, baseGrad.y + rGrad.y));
  vec3 nGlint = normalize(vec3(baseGrad.x * 1.45 + rGrad.x, 1.0, baseGrad.y * 1.45 + rGrad.y));

  // Beer-Lambert coastal jade/teal -> pelagic Prussian navy absorption
  float depth = openDist * 0.42 + smoothstep(0.0, 12.0, openDist) * 3.5;
  vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);
  float stormShade = mix(1.0, 0.80, rainW * 0.65);
  vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * (uWaterIrradiance * stormShade);

  // Warm 2450K coastal bounce shimmer at twilight & midnight near island harbor
  float islandGlow = smoothstep(11.0, 0.2, openDist) * clamp(uEnvWeights.y, 0.0, 1.5);

  // Dual-layer animated underwater caustics along submerged basalt shelf (0 < sdf < 3.4m)
  if (d > -0.18 && openDist < 3.45 && uBlueprintMix < 0.95) {
    float tC = mod(uTime, 3600.0);
    vec2 q = p - N.xz * (0.28 + openDist * 0.12);
    vec2 p1 = q * 1.85 + vec2(tC * 0.42, -tC * 0.31);
    vec2 p2 = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.45 + vec2(-tC * 0.35, tC * 0.48);
    float c1 = abs(sin(p1.x + sin(p1.y * 1.3 + tC)) + cos(p1.y + cos(p1.x * 1.2 - tC)));
    float c2 = abs(sin(p2.x + sin(p2.y * 1.25 - tC * 0.9)) + cos(p2.y + cos(p2.x * 1.15 + tC * 0.85)));
    float caus = pow(clamp(1.0 - min(c1, c2) * 0.58, 0.0, 1.0), 4.0);
    float reefMask = smoothstep(3.4, 0.35, openDist) * openWaterMask;
    float causLight = 0.26 * uWaterIrradiance * (1.0 - nightW * 0.55) * (1.0 - cloudW * 0.30) + 0.07 * islandGlow;
    vec3 causTint = mix(uShallowWaterColor * 1.45, vec3(0.45, 0.92, 0.88), 0.35);
    bodyCol += causTint * (caus * reefMask * causLight);
  }

  float shimmer = 0.55 + 0.45 * abs(n1.x + n2.y);
  bodyCol += uNightWarmTint * (islandGlow * shimmer * 0.045);

  // Schlick Fresnel sky reflection + GGX micro-facet sun & moon glitter trails
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NoV = max(dot(N, V), 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);
  vec3 reflCol = evalSkyReflection(reflect(-V, N), cloudW);

  float cloudAtten = mix(1.0, 0.62, cloudW);
  float crestSparkle = smoothstep(0.18, 0.72, abs(n1.x - n2.y) + abs(n1.y + n2.x));
  vec3 Lsun = normalize(uSunDir);
  float sunSpecVis = smoothstep(-0.04, 0.065, Lsun.y);
  float sunTight = 0.0;
  float sunGlitter = 0.0;
  if (sunSpecVis > 0.002) {
    sunTight = evalGGX(nGlint, V, Lsun, 0.028);
    sunGlitter = (sunTight * (0.95 + 1.15 * crestSparkle) + evalGGX(nGlint, V, Lsun, 0.068) * 0.72 + evalGGX(N, V, Lsun, 0.18) * 0.24)
               * sunSpecVis * (1.0 - rainW * 0.45) * cloudAtten;
  }

  vec3 Lmoon = normalize(uMoonDir);
  float moonSpecVis = smoothstep(0.005, 0.075, Lmoon.y) * smoothstep(0.08, 0.55, nightW);
  float moonTight = 0.0;
  float moonGlitter = 0.0;
  if (moonSpecVis > 0.002) {
    moonTight = evalGGX(nGlint, V, Lmoon, 0.032);
    moonGlitter = (moonTight * (0.68 + 0.85 * crestSparkle) + evalGGX(nGlint, V, Lmoon, 0.078) * 0.48 + evalGGX(N, V, Lmoon, 0.19) * 0.16)
                * moonSpecVis * (1.0 - rainW * 0.42) * cloudAtten;
  }

  vec3 col = mix(bodyCol, reflCol, clamp(F * 0.92, 0.0, 0.94));
  vec3 sunGlintCol = mix(uSunGlowColor, vec3(1.55, 1.38, 1.05), clamp(sunTight * 0.35, 0.0, 0.65));
  vec3 moonGlintCol = mix(vec3(0.68, 0.82, 1.0), vec3(1.18, 1.28, 1.42), clamp(moonTight * 0.35, 0.0, 0.60));
  col += sunGlintCol * sunGlitter + moonGlintCol * moonGlitter;

  // Organic lacy shoreline foam + rain/wind whitecap flecks + click-ripple crest highlights
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float warpedDist = max(openDist + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = smoothstep(0.46, 0.0, warpedDist) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * smoothstep(1.95, 0.12, openDist) * lacyNoise * 0.38;
  float shoreFoam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);

  float whitecap = 0.0;
  if (rainW > 0.01 && uBlueprintMix < 0.95) {
    float chopCrest = 0.5 + 0.5 * (n1.x - n2.y);
    float windBoost = mix(0.78, 1.22, clamp((windW - 0.35) / 1.45, 0.0, 1.0));
    whitecap = smoothstep(0.76 - rainW * 0.14, 0.94, chopCrest)
             * smoothstep(2.0, 12.0, openDist) * (1.0 - farMask) * rainW * windBoost * 0.42;
  }

  float foam = clamp(shoreFoam + whitecap + rFoam, 0.0, 1.0);
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance;
  col = mix(col, foamTint, foam * 0.44);
  col += mix(uHorizonColor + vec3(0.28), vec3(0.75, 0.88, 0.98), 0.45) * (rFoam * 0.22 * (1.0 - uBlueprintMix));

  // Architectural Blueprint bathymetry (fwidth-AA 3-lobe SDF contours + Cartesian drafting grid)
  vec3 bpHorizon = vec3(0.0070, 0.0356, 0.1070);
  if (uBlueprintMix > 0.004) {
    vec3 bpNear = vec3(0.0034, 0.0137, 0.0423); // #0B1F3A Linear-sRGB
    vec3 bpMid = vec3(0.0052, 0.0242, 0.0762);  // #102B4E Linear-sRGB
    vec3 bpSea = mix(bpNear, bpMid, smoothstep(0.0, 48.0, openDist));

    float fwD = max(fwidth(d), 0.025);
    float bpFade = (1.0 - smoothstep(38.0, 120.0, distXZ)) * smoothstep(-0.35, -0.05, d);

    float cShore = (1.0 - smoothstep(0.0, fwD * 1.85, abs(d))) * 0.85;
    float c2 = (1.0 - smoothstep(0.0, fwD * 1.35, abs(d - 2.0))) * 0.56;
    float c45 = (1.0 - smoothstep(0.0, fwD * 1.25, abs(d - 4.5))) * 0.48;
    float c8 = (1.0 - smoothstep(0.0, fwD * 1.25, abs(d - 8.0))) * 0.44;
    float c14 = (1.0 - smoothstep(0.0, fwD * 1.30, abs(d - 14.0))) * 0.42;
    float outerStep = abs(fract((openDist - 14.0) / 6.0 + 0.5) - 0.5) * 6.0;
    float cOuter = (1.0 - smoothstep(0.0, fwD * 1.15, outerStep)) * smoothstep(16.5, 19.0, openDist) * 0.22;
    float contours = max(max(max(c2, c45), max(c8, c14)), cOuter) * bpFade;

    vec2 gridCoord = p / 8.0;
    vec2 gDist = abs(fract(gridCoord + 0.5) - 0.5);
    vec2 gFw = max(fwidth(gridCoord), vec2(0.002));
    vec2 gLine = 1.0 - smoothstep(vec2(0.0), gFw * 1.25, gDist);
    float cartGrid = max(gLine.x, gLine.y) * exp(-distXZ * 0.020) * 0.14;
    float crossX = (1.0 - smoothstep(0.0, gFw.y * 1.35, gDist.y)) * smoothstep(0.060, 0.042, gDist.x);
    float crossZ = (1.0 - smoothstep(0.0, gFw.x * 1.35, gDist.x)) * smoothstep(0.060, 0.042, gDist.y);
    float crossTicks = max(crossX, crossZ) * exp(-distXZ * 0.022) * 0.26;
    float gridLayer = (cartGrid + crossTicks) * bpFade;

    vec3 chalkInk = vec3(0.42, 0.72, 0.98);
    vec3 shoreInk = vec3(0.70, 0.90, 1.00);
    bpSea += chalkInk * (clamp(contours + gridLayer, 0.0, 0.85) + rFoam * 0.65);
    bpSea += shoreInk * (cShore * bpFade);
    col = mix(col, bpSea, uBlueprintMix);
  }

  // Zero-seam radial fade into horizon (diurnal or Blueprint) before AgX & sRGB encode
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, mix(uHorizonColor, bpHorizon, uBlueprintMix), horizonFade);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,lr=[4,7.5,10,11.4,12.6,13.8,15,16.4,18,20,22.5,25.5,29,34,45,64,96,142,196,250];function ur(e=72){let t=lr.length,n=1+t*e,r=new Float32Array(n*3),i=new Float32Array(n*3),a=new Float32Array(n*2);r[0]=0,r[1]=0,r[2]=0,i[0]=0,i[1]=1,i[2]=0,a[0]=.5,a[1]=.5;let o=lr[t-1],s=1;for(let n=0;n<t;n++){let t=lr[n];for(let n=0;n<e;n++){let c=n/e*Math.PI*2,l=Math.cos(c)*t,u=Math.sin(c)*t;r[s*3]=l,r[s*3+1]=0,r[s*3+2]=u,i[s*3]=0,i[s*3+1]=1,i[s*3+2]=0,a[s*2]=.5+l/(2*o),a[s*2+1]=.5+u/(2*o),s++}}let c=[];for(let t=0;t<e;t++){let n=1+t,r=1+(t+1)%e;c.push(0,r,n)}for(let n=0;n<t-1;n++){let t=1+n*e,r=1+(n+1)*e;for(let n=0;n<e;n++){let i=(n+1)%e,a=t+n,o=t+i,s=r+n,l=r+i;c.push(a,o,s,o,l,s)}}let l=new N;return l.setAttribute(`position`,new T(r,3)),l.setAttribute(`normal`,new T(i,3)),l.setAttribute(`uv`,new T(a,2)),l.setIndex(c),l.computeBoundingSphere(),l}function dr(e,t,n){n.wrapS=s,n.wrapT=s,n.colorSpace=``;let r=e.island.sdfLobes,i=r[0]??hn[0],a=r[1]??hn[1],o=r[2]??hn[2];nr=[i,a,o];let c=ur(72),l=new d({name:`Mat_Ocean_Water`,transparent:!1,depthWrite:!0,fog:!1,uniforms:{uTime:t.uTime,uSunDir:t.uSunDir,uMoonDir:t.uMoonDir,uSkyZenith:t.uSkyZenith,uSkyMid:t.uSkyMid,uHorizonColor:t.uHorizonColor,uSunGlowColor:t.uSunGlowColor,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uWeather:t.uWeather,uWaterIrradiance:t.uWaterIrradiance,uNormalStrength:t.uNormalStrength,uShallowWaterColor:t.uShallowWaterColor,uDeepWaterColor:t.uDeepWaterColor,uBlueprintMix:t.uBlueprintMix,uNightWeight:t.uNightWeight,uCloudCover:t.uCloudCover,uRipples:t.uRipples,uWaterNormalMap:{value:n},uSdfLobe0:{value:new E(i.cx,i.cz,i.rx,i.rz)},uSdfLobe1:{value:new E(a.cx,a.cz,a.rx,a.rz)},uSdfLobe2:{value:new E(o.cx,o.cz,o.rx,o.rz)},uSdfSmoothK:{value:new U(i.sminK,a.sminK,o.sminK)}},vertexShader:sr,fragmentShader:cr});l.customProgramCacheKey=()=>`cp-water-v3`;let u=new B(c,l);return u.name=`Ocean_Water`,u.position.y=e.island.seaLevelY,u.frustumCulled=!1,u.castShadow=!1,u.receiveShadow=!1,u}var fr=1,pr=8,mr=350,hr=900,gr=256,_r=324,ei=50,ti=64,ni=135,ri=.25,ii=new _(new U(0,1,0),0);function ai(e,t,r,a,o,s,c,l){let u=new F({visible:!1,depthWrite:!1,colorWrite:!1}),d=[],f=[],p=new Map,m=new Map,h=[],g=new Map,_=[];for(let e=0;e<a.landmarks.length;e+=1){let t=a.landmarks[e],[n,i,o]=t.hitbox.center,[s,c,l]=t.hitbox.size,h=new H(s,c,l),g=new B(h,u);g.name=`PickProxy_${t.id}`,g.position.set(n,i,o),g.visible=!0,g.layers.set(fr),g.userData.landmarkId=t.id,g.matrixAutoUpdate=!1,g.updateMatrix(),g.updateMatrixWorld(!0),r.add(g),d.push(g);let _=new U(n,i,o);f.push({id:t.id,pos:_}),p.set(t.id,_),m.set(t.id,{kind:`landmark`,id:t.id})}let v=a.codexProps??[];for(let e=0;e<v.length;e+=1){let t=v[e],[n,r,i]=t.threePos,[a,o,s]=t.hitbox,c=a*.5,l=o*.5,u=s*.5;h.push({id:t.id,requiresCutaway:!!t.requiresCutaway,center:new U(n,r,i),box:new L(new U(n-c,r-l,i-u),new U(n+c,r+l,i+u))}),g.set(t.id,{kind:`codex`,id:t.id})}let y=new i;y.layers.set(fr);let b=new R,x=new U,S=new U,C=new U,w=new U,T={localX:0,localY:0,width:0,height:0},E={id:``,distSq:1/0,requiresCutaway:!1,center:new U},D=[],O=new Set,k=null,A=0,j=0,M=0,N=0,P=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,I=!1,z=!1,V=0,W=0,G=NaN,K=NaN,ee=-1/0,q=null,J=null,te=null,ne=!1,re=!1,Y=1/0,ie=()=>l?.isCutawayOpen?.()??!1;function ae(){for(let e=0;e<_.length;e+=1){let t=_[e];t.object.updateWorldMatrix(!0,!1),t.object.getWorldPosition(t.center),t.center.y+=t.yOffset,t.sphere.radius=t.radius}}function X(){return te!==null||q!==null||J!==null||ne}function oe(t,n,r){let i=t!==null&&t.kind===`landmark`?t.id:null,a=t!==null&&t.kind===`codex`?t.id:null,o=t!==null;o!==ne&&(ne=o,e.style.cursor=o?`pointer`:``),i!==q&&(q=i,c?.(i)),a!==J&&(J=a,l?.onHoverCodexChange?.(a));let s=t!==te,u=n!==G||r!==K;te=t,t===null?s&&(G=NaN,K=NaN,l?.onHoverTarget?.(null,n,r)):(s||u)&&(G=n,K=r,l?.onHoverTarget?.(t,n,r))}function Z(){oe(null,V,W)}function se(n,r){let i=e.getBoundingClientRect();if(i.width<=0||i.height<=0)return!1;let a=n-i.left,o=r-i.top;return b.set(a/i.width*2-1,-(o/i.height)*2+1),t.updateMatrixWorld(),y.setFromCamera(b,t),T.localX=a,T.localY=o,T.width=i.width,T.height=i.height,!0}function ce(e){let t=null,n=1/0;for(let r=0;r<h.length;r+=1){let i=h[r];if(i.requiresCutaway&&!e)continue;let a=y.ray.intersectBox(i.box,S);if(a===null)continue;let o=y.ray.origin.distanceToSquared(a);o<n&&(n=o,t=i.id)}return t}function le(e,n,r,i,a){let o=!1,s=hr;for(let c=0;c<h.length;c+=1){let l=h[c];if(l.requiresCutaway&&!a||(x.copy(l.center).project(t),x.z<-1||x.z>1))continue;let u=(x.x*.5+.5)*r,d=(-x.y*.5+.5)*i,f=u-e,p=d-n,m=f*f+p*p;m<=s&&(s=m,E.id=l.id,E.distSq=m,E.requiresCutaway=l.requiresCutaway,E.center.copy(l.center),o=!0)}return o?E:null}function ue(){if(Y=1/0,_.length===0)return null;let e=null,t=1/0;for(let n=0;n<_.length;n+=1){let r=_[n],i=y.ray.intersectSphere(r.sphere,C);if(i===null)continue;let a=y.ray.origin.distanceToSquared(i);a<t&&(t=a,e=r)}return Y=t,e}function de(e,n,r,i){if(_.length===0)return null;let a=null,o=hr;for(let s=0;s<_.length;s+=1){let c=_[s];if(x.copy(c.center).project(t),x.z<-1||x.z>1)continue;let l=(x.x*.5+.5)*r,u=(-x.y*.5+.5)*i,d=l-e,f=u-n,p=d*d+f*f;p<=o&&(o=p,a=c)}return a}function fe(){if(D.length=0,y.intersectObjects(d,!1,D),D.length>0){let e=D[0].object.userData.landmarkId;if(e)return e}return null}function pe(e,n,r,i){let a=null,o=hr;for(let s=0;s<f.length;s+=1){let c=f[s];if(x.copy(c.pos).project(t),x.z<-1||x.z>1)continue;let l=(x.x*.5+.5)*r,u=(-x.y*.5+.5)*i,d=l-e,p=u-n,m=d*d+p*p;m<=o&&(o=m,a=c.id)}return a}function me(e,n,r){if(n===null||e.requiresCutaway&&r||t.position.distanceToSquared(e.center)<_r)return!0;let i=p.get(n);if(!i)return!1;x.copy(i).project(t);let a=(x.x*.5+.5)*T.width,o=(-x.y*.5+.5)*T.height,s=(a-T.localX)*(a-T.localX)+(o-T.localY)*(o-T.localY);return e.distSq<=gr&&e.distSq<s}function he(e,t,n){if(!se(e,t))return null;let r=ce(n);if(r!==null)return g.get(r)??null;ae();let i=ue(),a=fe();return i!==null&&(a===null||D.length===0||Y<=D[0].distance*D[0].distance)?i.hoverTarget:a===null?null:m.get(a)??null}function ge(e){re||(e.pointerType!==`mouse`||e.button===0)&&(O.add(e.pointerId),O.size===1?(k=e.pointerId,A=e.clientX,j=e.clientY,M=performance.now(),N=1):O.size>N&&(N=O.size))}function _e(e){if(re)return;let n=O.has(e.pointerId)&&e.pointerId===k&&N===1;if(O.delete(e.pointerId),O.size===0&&(k=null,N=0),!n)return;let r=Math.hypot(e.clientX-A,e.clientY-j),i=performance.now()-M;if(r>=pr||i>=mr||!se(e.clientX,e.clientY))return;let a=ie(),o=e.pointerType!==`mouse`,c=ce(a);if(c!==null){l?.onPickCodexProp?.(c);return}ae();let u=ue(),d=fe(),f=D.length>0?D[0].distance*D[0].distance:1/0,p=u!==null&&(d===null||Y<=f)?u:null;if(o&&p===null){let e=le(T.localX,T.localY,T.width,T.height,a);if(e!==null&&me(e,d,a)){l?.onPickCodexProp?.(e.id);return}}if(p!==null)l?.onPickVessel?.(p.id,p.center.x,p.center.z);else{if(o){let e=de(T.localX,T.localY,T.width,T.height);if(e!==null&&(d===null||t.position.distanceToSquared(e.center)<=f)){l?.onPickVessel?.(e.id,e.center.x,e.center.z);return}}if(d!==null)s(d);else{if(o){let e=pe(T.localX,T.localY,T.width,T.height);if(e!==null){s(e);return}}if(l?.onPickOcean){let e=y.ray.intersectPlane(ii,w);e!==null&&Math.hypot(e.x,e.z)<=ni&&ar(e.x,e.z)>ri&&l.onPickOcean(e.x,e.z)}}}}function et(e){O.has(e.pointerId)&&(O.delete(e.pointerId),e.pointerId===k&&(k=null),O.size===0&&(N=0))}function tt(){O.clear(),k=null,N=0,I=!1,z=!1,X()&&Z()}function nt(t){re||t.pointerType===`mouse`&&P&&P.matches&&(t.clientY<ti||t.target!==e?(I=!1,z=!1,X()&&Z()):(V=t.clientX,W=t.clientY,I=!0,z=!0))}function rt(t){re||t.pointerType===`mouse`&&P&&P.matches&&(t.clientY<ti||t.target!==e)&&(I=!1,z=!1,X()&&Z())}function it(){I=!1,z=!1,Z()}return e.addEventListener(`pointerdown`,ge),e.addEventListener(`pointerup`,_e),e.addEventListener(`pointercancel`,et),e.addEventListener(`pointermove`,nt),e.addEventListener(`pointerleave`,it),typeof window<`u`&&(window.addEventListener(`pointermove`,rt,{passive:!0}),window.addEventListener(`pointerup`,et),window.addEventListener(`pointercancel`,et),window.addEventListener(`blur`,tt)),{updateHover:function(){if(re)return;if(!P||!P.matches||l?.isHoverSuppressed?.()){z=!1,X()&&Z();return}if(o()||O.size>0){X()&&Z();return}if(!I||!z)return;let e=performance.now();e-ee<ei?te!==null&&oe(te,V,W):(ee=e,z=!1,oe(he(V,W,ie()),V,W))},registerVessels:function(e){_.length=0;for(let t=0;t<e.length;t+=1){let r=e[t],i=new U;_.push({id:r.id,object:r.object,radius:r.radius,yOffset:r.yOffset,center:i,sphere:new n(i,r.radius),hoverTarget:{kind:`vessel`,id:r.id}})}},pickCodexProp:function(e,t,n,r=!0){if(!se(e,t))return null;let i=ce(n);if(i!==null)return i;if(!r)return null;let a=le(T.localX,T.localY,T.width,T.height,n);return a?a.id:null},pickCodexOrLandmark:function(e,t,n,r=!1){if(!se(e,t))return null;let i=ce(n);if(i!==null)return{kind:`codex`,id:i};let a=fe();if(r){let e=le(T.localX,T.localY,T.width,T.height,n);if(e!==null&&me(e,a,n))return{kind:`codex`,id:e.id}}if(a!==null)return{kind:`landmark`,id:a};if(r){let e=pe(T.localX,T.localY,T.width,T.height);if(e!==null)return{kind:`landmark`,id:e}}return null},dispose:function(){if(!re){re=!0,e.removeEventListener(`pointerdown`,ge),e.removeEventListener(`pointerup`,_e),e.removeEventListener(`pointercancel`,et),e.removeEventListener(`pointermove`,nt),e.removeEventListener(`pointerleave`,it),typeof window<`u`&&(window.removeEventListener(`pointermove`,rt),window.removeEventListener(`pointerup`,et),window.removeEventListener(`pointercancel`,et),window.removeEventListener(`blur`,tt)),X()&&(q=null,J=null,te=null,ne=!1,e.style.cursor=``);for(let e=0;e<d.length;e+=1){let t=d[e];r.remove(t),t.geometry.dispose()}d.length=0,f.length=0,p.clear(),m.clear(),h.length=0,g.clear(),_.length=0,D.length=0,O.clear(),u.dispose()}}}}var oi=0,si=6,ci=90,li=380,ui=240,di=16,fi=400;function pi(e){if(!e||typeof e!=`object`||!(`tagName`in e))return!1;let t=e,n=typeof t.tagName==`string`?t.tagName.toUpperCase():``;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||!!t.isContentEditable}function mi(e,t){return t===1?e*di:t===2?e*fi:e}function hi(e,t,n,r,i,a){let o=typeof a==`function`?a:a?.onToggleZen,s=!1,c=0,l=-1/0,u=0;function d(e){if(s)return;let r=t(),i=Math.max(oi,Math.min(si,r+e));i!==r&&n(i)}function f(e){if(s||e.ctrlKey)return;e.stopPropagation(),e.preventDefault();let t=mi(e.deltaX,e.deltaMode),n=mi(e.deltaY,e.deltaMode),r=Math.abs(n)>=Math.abs(t)?n:t;if(r===0)return;let i=performance.now();if(i-l<li)c=0,u=i;else if((i-u>ui||c!==0&&Math.sign(r)!==Math.sign(c))&&(c=0),u=i,c+=r,Math.abs(c)>=ci){let e=c>0?1:-1;c=0,l=i,d(e)}}function p(e){if(s||e.ctrlKey||e.metaKey||e.altKey||pi(e.target))return;let t=e.key;if(t===`0`)e.preventDefault(),n(0);else if(t.length===1&&t>=`1`&&t<=`7`)e.preventDefault(),n(Number(t)-1);else if(t===`ArrowUp`)e.preventDefault(),d(-1);else if(t===`ArrowDown`)e.preventDefault(),d(1);else if(t===`Escape`){if(e.repeat)return;e.preventDefault(),r()}else if(t===`m`||t===`M`){if(e.repeat)return;e.preventDefault(),i()}else if((t===`h`||t===`H`)&&o){if(e.repeat)return;e.preventDefault(),o()}}return e.addEventListener(`wheel`,f,{passive:!1}),typeof window<`u`&&window.addEventListener(`keydown`,p),{step:d,dispose:function(){s||(s=!0,e.removeEventListener(`wheel`,f),typeof window<`u`&&window.removeEventListener(`keydown`,p))}}}var gi=[{key:`dawn`,phase:.22},{key:`noon`,phase:.5},{key:`golden`,phase:.76},{key:`night`,phase:.86}],_i={zh:{brandSub:`微縮主嶼`,seasons:{0:`春`,1:`夏`,2:`秋`,3:`冬`},seasonFull:{0:`春季`,1:`夏季`,2:`秋季`,3:`冬季`},timeStops:{midnight:`宵`,dawn:`晨`,noon:`晝`,golden:`昏`,night:`夜`},quality:{eco:`流暢`,ultra:`精細`},audio:{idle:`音效`,on:`音效開`,muted:`靜音`,interrupted:`輕觸恢復`},weatherSync:`實時天氣`,weatherFallback:`香港實時`,codexBtn:`圖鑑`,toolsBtn:`工具`,cutawayLabel:`建築剖面`,cutawayOn:`剖面已開`,cutawayOff:`剖面已關`,cinemaTourLabel:`電影巡航`,cinemaTourActiveBanner:`巡航中 · 點擊任意處結束`,postcardLabel:`明信片`,postcardSaving:`正在製作明信片`,postcardSaved:`已儲存海島明信片`,postcardFailed:`明信片製作失敗`,codexTitle:`島嶼探索圖鑑`,codexSubtitle:`探索散落海島內外的十六件微縮藏品`,codexDiscovered:`已發現`,codexUndiscovered:`未發現`,codexInspect:`檢視藏品`,codexJumpLandmark:`前往地標`,codexCutawayHint:`需開啟剖面`,codexNewToast:`發現藏品`,codexAllUnlockedToast:`十六件藏品全數解鎖 · 煙花慶典展開`,codexReplayFireworks:`重播煙花慶典`,codexReset:`重置進度`,codexResetConfirm:`再按確認重置`,closeLabel:`關閉`,microHqTitle:`黑膠氛圍唱盤`,microJpTitle:`湯屋御神籤`,microIeltsTitle:`每日 Band 8 詞卡`,microOtpTitle:`1A 筆試快答`,microWorkoutTitle:`60 秒伸展計時`,microPillsTitle:`4-4-6 靜心呼吸`,blueprintLabel:`建築藍圖`,blueprintOn:`已開`,blueprintOff:`關閉`,zenLabel:`純淨畫幅`,zenRestoreLabel:`顯示介面`,hoverLandmarkHint:`點擊聚焦`,hoverCodexHint:`探索藏品`,vesselFerryName:`天星小輪`,vesselFerryHint:`鳴笛致意`,vesselFerryToast:`天星小輪 · 橫渡維港`,vesselJunkName:`赤帆古帆船`,vesselJunkHint:`鳴鐘致意`,vesselJunkToast:`赤帆古帆船 · 巡航外灣`,vesselSailName:`海灣帆船`,vesselSailHint:`揚帆致意`,vesselSailToast:`海灣帆船 · 乘風破浪`,portal:{replayMechanic:`重播機關`,backToOverview:`返回總覽`,close:`關閉`,dragToClose:`向下滑動關閉面板`},aria:{topBar:`主嶼頂部控制列`,brandHome:`返回 ChillPark 全島總覽`,chapterRail:`海島地標章節導覽`,atmosphereBar:`四季與日夜氣候控制`,atmosphereToggle:`展開或收合氣候控制`,timeSlider:`調整日夜光影時刻`,qualityToggle:`切換畫質模式（流暢或精細）`,audioToggle:`切換海島環境音效`,langToggle:`切換介面語言（繁體中文或英文）`,weatherToggle:`切換香港實時天氣同步`,portalRegion:`地標詳情面板`,announceStation:(e,t)=>e===0?`已返回全島總覽`:`已聚焦第 ${e} 站：${t}`}},en:{brandSub:`Island HQ`,seasons:{0:`Spr`,1:`Sum`,2:`Aut`,3:`Win`},seasonFull:{0:`Spring`,1:`Summer`,2:`Autumn`,3:`Winter`},timeStops:{midnight:`Late`,dawn:`Dawn`,noon:`Noon`,golden:`Dusk`,night:`Night`},quality:{eco:`Eco`,ultra:`Ultra`},audio:{idle:`Sound`,on:`Sound`,muted:`Muted`,interrupted:`Tap Audio`},weatherSync:`Live Weather`,weatherFallback:`HK Live`,codexBtn:`Codex`,toolsBtn:`Tools`,cutawayLabel:`Cutaway`,cutawayOn:`Cutaway On`,cutawayOff:`Cutaway Off`,cinemaTourLabel:`Cinema Tour`,cinemaTourActiveBanner:`Touring · Tap anywhere to exit`,postcardLabel:`Postcard`,postcardSaving:`Saving Postcard`,postcardSaved:`Postcard Saved`,postcardFailed:`Postcard Failed`,codexTitle:`Island Codex`,codexSubtitle:`Explore 16 miniature artifacts hidden across the island`,codexDiscovered:`Discovered`,codexUndiscovered:`Undiscovered`,codexInspect:`Inspect`,codexJumpLandmark:`Open Landmark`,codexCutawayHint:`Cutaway`,codexNewToast:`Discovered`,codexAllUnlockedToast:`All 16 Unlocked · Island Fireworks`,codexReplayFireworks:`Replay Fireworks`,codexReset:`Reset Progress`,codexResetConfirm:`Tap Again to Reset`,closeLabel:`Close`,microHqTitle:`Vinyl Ambience`,microJpTitle:`Onsen Omikuji`,microIeltsTitle:`Band 8 Word Folio`,microOtpTitle:`1A Flash Quiz`,microWorkoutTitle:`60s Stretch Timer`,microPillsTitle:`4-4-6 Calm Breath`,blueprintLabel:`Blueprint`,blueprintOn:`On`,blueprintOff:`Off`,zenLabel:`Zen View`,zenRestoreLabel:`Show Interface`,hoverLandmarkHint:`Click to focus`,hoverCodexHint:`Inspect relic`,vesselFerryName:`Star Ferry`,vesselFerryHint:`Sound horn`,vesselFerryToast:`Star Ferry · Crossing Victoria Harbour`,vesselJunkName:`Crimson Junk`,vesselJunkHint:`Ring bell`,vesselJunkToast:`Crimson Junk · Cruising Outer Bay`,vesselSailName:`Harbor Sailboat`,vesselSailHint:`Salute`,vesselSailToast:`Harbor Sailboat · Catching the Breeze`,portal:{replayMechanic:`Replay Mechanic`,backToOverview:`Back to Overview`,close:`Close`,dragToClose:`Swipe down to close panel`},aria:{topBar:`Island control bar`,brandHome:`Return to ChillPark Island Overview`,chapterRail:`Island landmark chapters`,atmosphereBar:`Season and diurnal atmosphere controls`,atmosphereToggle:`Toggle atmosphere controls`,timeSlider:`Adjust day and night light phase`,qualityToggle:`Toggle quality tier between Eco and Ultra`,audioToggle:`Toggle ambient island audio`,langToggle:`Switch interface language between Traditional Chinese and English`,weatherToggle:`Toggle live Hong Kong weather sync`,portalRegion:`Landmark portal panel`,announceStation:(e,t)=>e===0?`Returned to Island Overview`:`Focused station ${e}: ${t}`}}};function ea(e){return _i[e]}function ta(e){let t=(e%1+1)%1;return t>=.16&&t<.34?`dawn`:t>=.34&&t<.67?`noon`:t>=.67&&t<.81?`golden`:t>=.81&&t<.94?`night`:`midnight`}function na(e){let t=Math.max(0,Math.min(99,Math.trunc(e)));return t<10?`0${t}`:String(t)}var ra=Math.PI*2,ia=Math.PI*(3-Math.sqrt(5)),aa=9.5,oa=1400,sa=800;function ca(e){return e<0?0:e>1?1:e}function la(e,t,n){let r=ca((n-e)/(t-e));return r*r*(3-2*r)}function ua(e){let t=ca(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function da(e){let t=1-ca(e);return 1-t*t*t*t}function fa(e){return .5-.5*Math.cos(Math.PI*ca(e))}function pa(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}var ma=`
attribute float aState;
attribute float aVis;
attribute float aPhase;

uniform float uTime;

varying float vRadial;
varying float vAngle;
varying float vState;
varying float vVis;
varying float vPhase;

void main() {
  vState = aState;
  vVis = aVis;
  vPhase = aPhase;

  if (aVis <= 0.001) {
    vRadial = 0.0;
    vAngle = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float r = length(position.xz);
  vRadial = clamp((r - 0.24) / 0.10, 0.0, 1.0);
  vAngle = atan(position.z, position.x);

  float ph = aPhase * 6.2831853;
  float isUndiscovered = 1.0 - step(0.5, aState);
  float isDiscovered = step(0.5, aState) * (1.0 - step(1.5, aState));
  float isActive = step(1.5, aState);

  float breathScale =
    isUndiscovered * (1.0 + 0.10 * sin(uTime * 2.3 + ph)) +
    isDiscovered * (0.94 + 0.025 * sin(uTime * 1.15 + ph)) +
    isActive * (1.18 + 0.06 * sin(uTime * 3.6 + ph));

  float liftY =
    isUndiscovered * (0.014 * (0.5 + 0.5 * sin(uTime * 2.1 + ph))) +
    isDiscovered * 0.004 +
    isActive * (0.024 + 0.012 * sin(uTime * 3.2 + ph));

  vec3 localPos = vec3(
    position.x * breathScale,
    position.y + liftY,
    position.z * breathScale
  );

  vec4 mvPos = vec4(localPos, 1.0);
  #ifdef USE_INSTANCING
    mvPos = instanceMatrix * mvPos;
  #endif

  gl_Position = projectionMatrix * modelViewMatrix * mvPos;
}
`,ha=`
uniform float uTime;

varying float vRadial;
varying float vAngle;
varying float vState;
varying float vVis;
varying float vPhase;

void main() {
  if (vVis <= 0.001) discard;

  float edgeFade = sin(vRadial * 3.14159265);
  float coreBand = pow(max(edgeFade, 0.0001), 1.65);
  float dMid = (vRadial - 0.5) * 5.2;
  float razorCore = exp(-dMid * dMid);

  float ph = vPhase * 6.2831853;
  float isUndiscovered = 1.0 - step(0.5, vState);
  float isDiscovered = step(0.5, vState) * (1.0 - step(1.5, vState));
  float isActive = step(1.5, vState);

  float sweepSlow = 0.72 + 0.28 * sin(vAngle * 2.0 - uTime * 1.9 + ph);
  float sweepFast = 0.68 + 0.32 * sin(vAngle * 3.0 - uTime * 4.2 + ph);

  float goldPulse = 0.64 + 0.36 * sin(uTime * 2.3 + ph);
  vec3 colGold = mix(vec3(1.10, 0.68, 0.22), vec3(1.75, 1.42, 0.76), razorCore);
  float alphaGold = (coreBand * 0.58 + razorCore * 0.42) * goldPulse * sweepSlow;

  float jadeBreath = 0.78 + 0.22 * sin(uTime * 1.15 + ph);
  vec3 colJade = mix(vec3(0.18, 0.78, 0.56), vec3(0.48, 0.98, 0.78), razorCore);
  float alphaJade = (coreBand * 0.20 + razorCore * 0.14) * jadeBreath;

  float activePulse = 0.85 + 0.15 * sin(uTime * 3.6 + ph);
  vec3 colActive = mix(vec3(1.38, 1.06, 0.44), vec3(2.10, 1.92, 1.38), razorCore);
  colActive += vec3(0.12, 0.36, 0.26) * (1.0 - razorCore) * sweepFast;
  float alphaActive = (coreBand * 0.82 + razorCore * 0.58) * activePulse * sweepFast;

  vec3 col = colGold * isUndiscovered + colJade * isDiscovered + colActive * isActive;
  float alpha = (alphaGold * isUndiscovered + alphaJade * isDiscovered + alphaActive * isActive) * vVis;
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ga=`
attribute vec3 aVelocity;
attribute vec3 aColor;
attribute vec4 aMeta;
attribute vec4 aStyle;

uniform float uBurstAge;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSparkle;

const float COMET_DURATION = 0.55;

void main() {
  if (uBurstAge < 0.0) {
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vHead = 0.0;
    vSparkle = 0.0;
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float burstTime = aMeta.x;
  float lifeDur = aMeta.y;
  float trailLag = aMeta.z;
  float seed = aMeta.w;
  float age = uBurstAge - burstTime;
  float isComet = step(aStyle.z, -0.5);

  vec3 worldPos = position;
  float alpha = 0.0;
  float ptScale = aStyle.x;
  float headFlag = max(aStyle.z, 0.0);
  float sparkle = 1.0;
  vec3 tint = aColor;

  if (isComet > 0.5) {
    float tComet = age - trailLag;
    if (tComet >= -COMET_DURATION && tComet < 0.04) {
      float u = clamp((tComet + COMET_DURATION) / COMET_DURATION, 0.0, 1.0);
      float climb = 1.0 - pow(max(1.0 - u, 0.0001), 2.2);
      float wobble = 0.14 * (1.0 - u);
      worldPos = vec3(
        position.x + sin(u * 14.0 + seed * 6.283185) * wobble,
        mix(0.8, position.y, climb),
        position.z + cos(u * 12.0 + seed * 6.283185) * wobble
      );
      float tailFade = 1.0 - clamp(trailLag / 0.24, 0.0, 1.0);
      float endFade = 1.0 - smoothstep(0.0, 0.04, tComet);
      alpha = smoothstep(0.0, 0.08, u) * (0.35 + 0.65 * tailFade) * endFade;
      headFlag = tailFade * 0.9;
      tint = mix(vec3(1.15, 0.68, 0.24), vec3(1.85, 1.68, 1.28), tailFade);
      ptScale *= (0.45 + 0.65 * tailFade);
    }
  } else {
    float t = age - trailLag;
    if (t >= 0.0 && t < lifeDur) {
      float k = aStyle.y;
      float g = aStyle.w;
      float oneMinusExp = 1.0 - exp(-k * t);
      vec3 dragDisp = (aVelocity / k) * oneMinusExp;
      float gravDrop = (g / k) * (t - oneMinusExp / k);
      float breeze = 0.13 * t * t * sin(seed * 6.283185 + t * 1.1);
      worldPos = position + dragDisp + vec3(breeze, -gravDrop, breeze * 0.6);

      float uLife = t / lifeDur;
      float fadeIn = smoothstep(0.0, 0.035, uLife);
      float fadeOut = pow(max(1.0 - uLife, 0.0001), 1.65);
      float trailRatio = clamp(trailLag / 0.20, 0.0, 1.0);
      float trailGain = mix(1.0, 0.34, trailRatio);

      vec3 coolEmber = vec3(1.05, 0.56, 0.16);
      float coolMix = clamp(uLife * 0.58 + trailRatio * 0.42, 0.0, 0.85);
      tint = mix(aColor, coolEmber, coolMix * (1.0 - 0.35 * headFlag));
      tint *= (1.0 + 0.85 * exp(-t * 9.5) * headFlag);

      float wave = 0.5 + 0.5 * sin(uBurstAge * (15.0 + seed * 19.0) + seed * 62.83185);
      float w2 = wave * wave;
      float glint = w2 * w2 * wave;
      sparkle = mix(1.0, 0.42 + 0.58 * wave + 0.85 * glint * headFlag, smoothstep(0.22, 0.58, uLife));

      alpha = fadeIn * fadeOut * trailGain * sparkle;
      ptScale *= mix(1.12, 0.48, uLife) * mix(1.0, 0.55, trailRatio);
    }
  }

  if (alpha <= 0.004) {
    vColor = vec3(0.0);
    vAlpha = 0.0;
    vHead = 0.0;
    vSparkle = 0.0;
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
  gl_Position = projectionMatrix * mvPos;
  gl_PointSize = clamp((ptScale * uPixelRatio) / max(1.0, -mvPos.z), 1.5, 44.0);
  vColor = tint;
  vAlpha = clamp(alpha, 0.0, 1.0);
  vHead = headFlag;
  vSparkle = sparkle;
}
`,_a=`
varying vec3 vColor;
varying float vAlpha;
varying float vHead;
varying float vSparkle;

void main() {
  if (vAlpha <= 0.004) discard;

  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float core = exp(-r * r * 10.5);
  float halo = pow(max(1.0 - r, 0.0001), 2.4) * 0.58;
  float crossH = exp(-abs(p.y) * 11.0) * exp(-abs(p.x) * 2.8);
  float crossV = exp(-abs(p.x) * 11.0) * exp(-abs(p.y) * 2.8);
  float starCross = (crossH + crossV) * 0.42 * vHead;

  float shape = core * 1.35 + halo + starCross;
  float alpha = clamp(shape * vAlpha, 0.0, 1.0);
  if (alpha <= 0.004) discard;

  vec3 hotCore = vec3(2.2, 2.05, 1.72);
  vec3 rgb = mix(vColor * 1.45, hotCore, clamp(core * 0.72 * (0.45 + 0.55 * vHead), 0.0, 0.85));
  rgb *= (0.85 + 0.25 * clamp(vSparkle, 0.0, 1.6));

  gl_FragColor = vec4(rgb, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,eo=[{origin:[.8,7.5,10.4],burstTime:.55,lifeDur:3.3,speed:6.4,dragK:2.08,gravity:3.35,share:.175,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[10.8,8.6,3.6],burstTime:1.75,lifeDur:3.2,speed:6.2,dragK:2.12,gravity:3.2,share:.175,primaryHex:`#FB7185`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[-10.4,9.4,3.2],burstTime:2.85,lifeDur:3.3,speed:6.8,dragK:2.06,gravity:3.45,share:.175,primaryHex:`#34D399`,accentHex:`#FEF3C7`,tipHex:`#34D399`},{origin:[3.6,9.6,-9.8],burstTime:4.05,lifeDur:3.5,speed:7.2,dragK:2.04,gravity:3.65,share:.175,primaryHex:`#FEF3C7`,accentHex:`#FCD34D`,tipHex:`#FB7185`},{origin:[.2,9,.8],burstTime:5.3,lifeDur:3.98,speed:8,dragK:2.06,gravity:4.1,share:.3,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#34D399`}],to={harbor_skiff:.06,star_ferry_bell:.785,plaza_compass:.785,hq_vinyl:3.465,hq_monitors:3.562,hq_espresso:3.595,jp_shishi:2.14,jp_omikuji:2.1,ielts_armillary:8.33,ielts_telescope:8.33,otp_gantry:1.64,otp_camera:1.68,workout_rower:.99,workout_guitar:.99,pills_sundial:.785,pills_mortar:1.68};function no(e){let t=e.length,n=Math.max(1,t),r=new g(.24,.34,28);r.rotateX(-Math.PI/2);let i=new Float32Array(n),a=new Float32Array(n),o=new Float32Array(n);for(let n=0;n<t;n+=1)i[n]=0,a[n]=+!e[n].requiresCutaway,o[n]=n*.61803398875%1;let s=new l(i,1),c=new l(a,1),u=new l(o,1);r.setAttribute(`aState`,s),r.setAttribute(`aVis`,c),r.setAttribute(`aPhase`,u);let f={value:0},p=new d({vertexShader:ma,fragmentShader:ha,uniforms:{uTime:f},transparent:!0,depthWrite:!1,blending:2,side:2});p.customProgramCacheKey=()=>`cp-codex-ring-v2`;let m=new x(r,p,n);m.name=`CP_Codex_Rings`,m.count=t,m.castShadow=!1,m.receiveShadow=!1,m.frustumCulled=!1,m.renderOrder=11,m.visible=t>0;let h=new k;for(let n=0;n<t;n+=1){let t=e[n],[r,i,a]=t.threePos,o=to[t.id]??i+.04;h.makeTranslation(r,o,a),m.setMatrixAt(n,h)}return m.instanceMatrix.needsUpdate=!0,{mesh:m,material:p,uTime:f,stateBuf:i,visBuf:a,stateAttr:s,visAttr:c}}function ro(e){let t=e?sa:oa,n=pa(20261221),r=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t*3),o=new Float32Array(t*4),s=new Float32Array(t*4),c=new P,l=new P,u=new P,f=new P(`#FB7185`),p=new P,m=[0,.045,.105,.18],h=m.length,g=0;for(let e=0;e<eo.length;e+=1){let d=eo[e],_=t-g,v=e<eo.length-1?Math.min(_,Math.floor(t*d.share)):_;c.set(d.primaryHex),l.set(d.accentHex),u.set(d.tipHex);let y=Math.min(10,Math.max(4,Math.floor(v*.05)));for(let e=0;e<y&&g<t;e+=1){let t=g*3,i=g*4,c=e/y*.22;r[t]=d.origin[0],r[t+1]=d.origin[1],r[t+2]=d.origin[2],a[t]=l.r,a[t+1]=l.g,a[t+2]=l.b,o[i]=d.burstTime,o[i+1]=d.lifeDur,o[i+2]=c,o[i+3]=n(),s[i]=225,s[i+1]=d.dragK,s[i+2]=-1,s[i+3]=d.gravity,g+=1}let b=Math.max(0,v-y),x=Math.max(1,Math.floor(b/h)),S=Math.min(t,g+b);for(let t=0;t<x&&g<S;t+=1){let _=1-(t+.5)/x*2,v=Math.sqrt(Math.max(0,1-_*_)),y=t*ia+e*1.37,b=(n()-.5)*.16,C=(n()-.5)*.16,w=(n()-.5)*.16,T=Math.cos(y)*v+b,E=_+C,D=Math.sin(y)*v+w,O=1/Math.max(.001,Math.hypot(T,E,D));T*=O,E*=O,D*=O;let k=t%5==0,A=e===4&&t%7==0,j=k?.52+n()*.16:.86+n()*.28,M=d.speed*j,N=T*M,P=E*M+(k?.4:.9),F=D*M,I=n(),L=d.lifeDur*(k?.78:.9+n()*.1),R=d.dragK*(k?1.15:.92+n()*.16),z=d.gravity*(.9+n()*.22);A?p.copy(f):k?p.copy(l):t%3==0?p.copy(u):p.copy(c);let B=.88+n()*.26;for(let e=0;e<h&&g<S;e+=1){let t=g*3,n=g*4;r[t]=d.origin[0],r[t+1]=d.origin[1],r[t+2]=d.origin[2],i[t]=N,i[t+1]=P,i[t+2]=F,a[t]=p.r,a[t+1]=p.g,a[t+2]=p.b,o[n]=d.burstTime,o[n+1]=L,o[n+2]=m[e],o[n+3]=I,s[n]=(e===0?255:175-e*24)*B,s[n+1]=R,s[n+2]=e===0?1:Math.max(.25,.72-e*.18),s[n+3]=z,g+=1}}for(;g<S;){let e=g*3,t=g*4,c=n()*ra,u=(n()*2-1)*.8,f=d.speed*(.35+n()*.35);r[e]=d.origin[0],r[e+1]=d.origin[1],r[e+2]=d.origin[2],i[e]=Math.cos(c)*Math.sqrt(1-u*u)*f,i[e+1]=u*f+.5,i[e+2]=Math.sin(c)*Math.sqrt(1-u*u)*f,a[e]=l.r,a[e+1]=l.g,a[e+2]=l.b,o[t]=d.burstTime,o[t+1]=d.lifeDur*.75,o[t+2]=0,o[t+3]=n(),s[t]=210,s[t+1]=d.dragK*1.1,s[t+2]=.9,s[t+3]=d.gravity*.85,g+=1}}let _=new N;_.setAttribute(`position`,new T(r,3)),_.setAttribute(`aVelocity`,new T(i,3)),_.setAttribute(`aColor`,new T(a,3)),_.setAttribute(`aMeta`,new T(o,4)),_.setAttribute(`aStyle`,new T(s,4));let v=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(1,window.devicePixelRatio):1,y={value:-1},b=new d({vertexShader:ga,fragmentShader:_a,uniforms:{uBurstAge:y,uPixelRatio:{value:Math.min(v,e?1.5:2)}},transparent:!0,depthWrite:!1,blending:2});b.customProgramCacheKey=()=>`cp-fireworks-v2`;let x=new j(_,b);return x.name=`CP_Fireworks`,x.visible=!0,x.castShadow=!1,x.receiveShadow=!1,x.frustumCulled=!1,x.renderOrder=14,{points:x,material:b,uBurstAge:y}}function io(e){switch(e){case`star_ferry_bell`:return{duration:2.6,restoreKind:`rot_z`};case`plaza_compass`:return{duration:2.3,restoreKind:`rot_y`};case`otp_camera`:return{duration:2.1,restoreKind:`rot_xy`};case`workout_guitar`:return{duration:1.6,restoreKind:`rot_z`};case`workout_rower`:return{duration:2.7,restoreKind:`pos_x`};case`pills_sundial`:return{duration:2.2,restoreKind:`rot_y`};case`pills_mortar`:return{duration:2,restoreKind:`rot_y`};case`ielts_telescope`:return{duration:2.6,restoreKind:`rot_y`};case`hq_espresso`:return{duration:1.7,restoreKind:`espresso`};case`jp_omikuji`:return{duration:1.35,restoreKind:`omikuji`};case`harbor_skiff`:return{duration:1.4,restoreKind:`scale`};case`ielts_armillary`:return{duration:1.5,restoreKind:`scale`};case`hq_monitors`:return{duration:.95,restoreKind:`scale`};case`otp_gantry`:return{duration:1,restoreKind:`scale`};default:return{duration:1.1,restoreKind:`scale`}}}function ao(e){e.matrixAutoUpdate||e.updateMatrix()}function oo(e){let t=e.obj;if(t){switch(e.restoreKind){case`rot_z`:t.rotation.z=e.rz;break;case`rot_y`:t.rotation.y=e.ry;break;case`rot_xy`:t.rotation.x=e.rx,t.rotation.y=e.ry;break;case`pos_x`:t.position.x=e.px;break;case`espresso`:t.position.y=e.py,t.rotation.z=e.rz;break;case`omikuji`:t.position.y=e.py,t.rotation.x=e.rx,t.rotation.z=e.rz;break;case`scale`:t.scale.set(e.sx,e.sy,e.sz)}ao(t)}}function so(e){let t=e.obj;if(!t)return;let n=e.age,r=ca(n/e.duration),i=la(0,.08,r)*(1-la(.88,1,r));switch(e.id){case`star_ferry_bell`:{let i=.45*Math.sin(n*11.5)*Math.exp(-n*1.45)*(1-la(.9,1,r));t.rotation.z=e.rz+i;break}case`plaza_compass`:{let n=ra*2*da(r),i=.16*Math.sin(r*Math.PI*5)*Math.exp(-r*4)*la(.45,.72,r)*(1-la(.9,1,r));t.rotation.y=e.ry+n+i;break}case`otp_camera`:{let n=0;n=r<.34?-.22*ua(r/.34):r<.5?-.22:r<.78?-.22+.38*ua((r-.5)/.28):.16*(1-ua((r-.78)/.22));let i=Math.exp(-(((r-.42)/.05)**2))*-.025;t.rotation.x=e.rx+i,t.rotation.y=e.ry+n;break}case`workout_guitar`:{let i=(.095*Math.sin(n*16)*Math.exp(-n*2.5)+.03*Math.sin(n*6.5)*Math.exp(-n*1.8))*(1-la(.88,1,r));t.rotation.z=e.rz+i;break}case`workout_rower`:{let n=r*Math.PI*6,a=Math.sin(n-.32*Math.sin(n))*.28*i;t.position.x=e.px+a;break}case`pills_sundial`:t.rotation.y=e.ry+ra*ua(r);break;case`pills_mortar`:t.rotation.y=e.ry+ra*2*fa(r);break;case`ielts_telescope`:{let n=0;n=r<.32?.42*ua(r/.32):r<.72?.42-.84*ua((r-.32)/.4):-.42*(1-ua((r-.72)/.28)),t.rotation.y=e.ry+n;break}case`hq_espresso`:{let n=Math.sin(r*Math.PI),i=n**.85*.032,a=n**1.15*.24;t.position.y=e.py+i,t.rotation.z=e.rz+a;break}case`jp_omikuji`:{let i=Math.exp(-n*3.1)*(1-la(.86,1,r));t.position.y=e.py+Math.sin(r*Math.PI)*.042*Math.exp(-n*1.2),t.rotation.z=e.rz+Math.sin(n*24)*.22*i,t.rotation.x=e.rx+Math.cos(n*20.5)*.1*i;break}default:{let i=e.id===`ielts_armillary`?.075:e.id===`jp_shishi`?.065:e.id===`harbor_skiff`||e.id===`hq_vinyl`?.055:.045,a=e.id===`ielts_armillary`?6.8:e.id===`harbor_skiff`?7.5:10.5,o=1+i*Math.sin(n*a)*Math.exp(-n*2.6)*(1-la(.86,1,r));t.scale.set(e.sx*o,e.sy*o,e.sz*o)}}ao(t)}function co(e,t,n){return t.pivots.get(n)??t.root.getObjectByName(n)??e.getObjectByName(n)??null}function lo(e,t,n,r){let i=n.codexProps??[],a=no(i),o=ro(r);e.add(a.mesh),e.add(o.points);let s=[],c=new Map;for(let n=0;n<i.length;n+=1){let r=i[n],a=co(e,t,r.nodeName),o=io(r.id),l={id:r.id,obj:a,restoreKind:o.restoreKind,duration:o.duration,active:!1,age:0,px:a?a.position.x:0,py:a?a.position.y:0,pz:a?a.position.z:0,rx:a?a.rotation.x:0,ry:a?a.rotation.y:0,rz:a?a.rotation.z:0,sx:a?a.scale.x:1,sy:a?a.scale.y:1,sz:a?a.scale.z:1};s.push(l),c.set(r.id,l)}let l=!1,u=-1,d=!1;return{update:function(e,t,n,r,c){if(d)return;let f=Number.isFinite(e)&&e>0?Math.min(e,.05):0,p=ca(Number.isFinite(c)?c:0);a.uTime.value=Number.isFinite(t)?t:0;let m=!1,h=!1;for(let e=0;e<i.length;e+=1){let t=i[e],o=r===t.id?2:+!!n.has(t.id),s=t.requiresCutaway?la(.35,.72,p):1;Math.abs(a.stateBuf[e]-o)>1e-4&&(a.stateBuf[e]=o,m=!0),Math.abs(a.visBuf[e]-s)>1e-4&&(a.visBuf[e]=s,h=!0)}m&&(a.stateAttr.needsUpdate=!0),h&&(a.visAttr.needsUpdate=!0);for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&t.obj&&(t.age+=f,t.age>=t.duration?(t.active=!1,t.age=0,oo(t)):so(t))}l&&((u+=f)>=aa?(l=!1,u=-1,o.uBurstAge.value=-1):o.uBurstAge.value=u)},triggerPropMotion:function(e){if(d)return;let t=c.get(e);t&&t.obj&&(t.active=!0,t.age=0,so(t))},launchFireworks:function(){d||(l=!0,u=0,o.uBurstAge.value=0)},isFireworksActive:function(){return l},dispose:function(){if(!d){d=!0,l=!1,u=-1,o.uBurstAge.value=-1;for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&(t.active=!1,oo(t))}a.mesh.removeFromParent(),a.mesh.geometry.dispose(),a.material.dispose(),o.points.removeFromParent(),o.points.geometry.dispose(),o.material.dispose(),c.clear(),s.length=0}}}}var uo=Math.PI*2,fo=7.8,po=-2.6,mo=3.12,ho=.06,go=2.55,_o=.48,es=.88,ts=es*2,ns=.835,rs=-.34,is=.36,as=1/11.6,os=1/14.2,ss=.42,cs=.5,ls=.04,us=4.6,ds=16,fs=11.5,ps=1.55,ms=uo/22,hs=.85,gs=.38,_s=.3,ec=new P(0xf59e0b),tc=new P(3462041),nc=[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}];function rc(e){return e<0?0:e>1?1:e}function ic(e,t,n){let r=rc((n-e)/(t-e));return r*r*(3-2*r)}function ac(e){let t=rc(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function oc(e){let t=e%1;return t<0?t+1:t}function sc(e,t){return(`namedNodes`in e?e.namedNodes:void 0)?.get(t)??e.pivots.get(t)??e.root.getObjectByName(t)??null}function cc(e){let t=new Set,n=sc(e,`Emissive_1TP_Signal`);if(n instanceof B){let e=Array.isArray(n.material)?n.material:[n.material];for(let n=0;n<e.length;n+=1){let r=e[n];r instanceof K&&t.add(r)}}let r=e.emissiveMaterials.get(`Emissive_1TP_Signal`);r&&t.add(r);let i=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return i&&t.add(i),Array.from(t)}function lc(e,t){let n=go,r=2*_o*e,i=1/Math.hypot(n,r);t.x=fo+go*e,t.z=po+_o*e*e,t.tx=n*i,t.tz=r*i,t.nx=-t.tz,t.nz=t.tx}function uc(e){return e.direction===1?-.88+ts*e.u:es-ts*e.u}function dc(e,t){if(t)return 1;let n=uc(e);if(e.direction===1){let e=ls-n;return e>=-.02&&e<=.28?ic(.01,.28,e):1}let r=n-cs;return r>=-.02&&r<=.26?ic(.01,.26,r):1}function fc(e,t,n){let r=e.vel,i=t<e.vel?7.5:4.2,a=1-Math.exp(-i*n);e.vel+=(t-e.vel)*a,e.vel<1e-4&&t<1e-4&&(e.vel=0),e.u=oc(e.u+e.vel*n);let o=n>1e-5?(e.vel-r)/n:0,s=Math.max(-.022,Math.min(.024,o*.085));e.pitch+=(s-e.pitch)*(1-Math.exp(-9*n))}function pc(e,t,n){if(!e.obj)return;let r=uc(e);lc(r,t);let i=t.x+t.nx*e.laneOffset,a=t.z+t.nz*e.laneOffset,o=Math.max(.001,ic(es,ns,Math.abs(r))),s=e.vel<.004?.0012*Math.sin(n*18+e.laneOffset*10):0,c=mo+ho*o+s,l=t.tx*e.direction,u=t.tz*e.direction,d=Math.atan2(-u,l);e.obj.position.set(i,c,a),e.obj.rotation.set(0,d,e.pitch),e.obj.scale.set(e.baseScaleX*o,e.baseScaleY*o,e.baseScaleZ*o)}function mc(e,t,n,r,i,a){let o=sc(e,t);return{obj:o,u:oc(n),vel:i,pitch:0,baseScaleX:o?o.scale.x:1,baseScaleY:o?o.scale.y:1,baseScaleZ:o?o.scale.z:1,laneOffset:r,baseSpeed:i,direction:a}}function hc(e,t,n){let r=sc(e,t);return{obj:r,px:r?r.position.x:n[0],py:r?r.position.y:n[1],pz:r?r.position.z:n[2],rx:r?r.rotation.x:0,ry:r?r.rotation.y:0,rz:r?r.rotation.z:0}}function gc(e,t){let n=t.cutawayRoofs&&t.cutawayRoofs.length>0?t.cutawayRoofs:nc,r=[];for(let t=0;t<n.length;t+=1){let i=n[t],a=sc(e,i.name);r.push({obj:a,px:a?a.position.x:i.threePos[0],py:a?a.position.y:i.threePos[1],pz:a?a.position.z:i.threePos[2],liftY:Number.isFinite(i.liftY)?i.liftY:3.6,leadSouthZ:Number.isFinite(i.leadSouthZ)?i.leadSouthZ:0})}return r}function _c(e,t){let n=mc(e,`Pivot_1TP_Car`,.25,rs,as,-1),r=mc(e,`Pivot_1TP_Taxi`,.75,rs,as,-1),i=mc(e,`Pivot_1TP_Bus`,.68,is,os,1),a=hc(e,`Pivot_JP_RopewayCar`,[-7.6,4.85,-3.55]),o=hc(e,`Pivot_JP_RopewayCar_B`,[-7.6,4.85,-4.05]),s=gc(e,t),c=cc(e),l={x:0,z:0,tx:1,tz:0,nx:0,nz:1},u=new P,d=c.map(e=>e.emissiveIntensity),f=!1,p=0,m=-1,h=0,g=!1,_=1,v=-1;return{setCutaway:function(e){f=!!e},isCutawayOpen:function(){return f},getCutawayProgress:function(){return p},pulseTrafficGreen:function(){h=us},update:function(e,t,y){let b=e>0?Math.min(e,.05):0;h>0&&b>0&&(h=Math.max(0,h-b));let x=h>0,S=(t%ds+ds)%ds<fs,C=x?!0:y===void 0?S:y,w=+!!C;if(b>0?_+=(w-_)*(1-Math.exp(-8.5*b)):_=w,c.length>0&&(Math.abs(_-v)>.002||x||g)){if(x&&!g){for(let e=0;e<c.length;e+=1)d[e]=c[e].emissiveIntensity;g=!0}v=_,u.copy(ec).lerp(tc,_);let e=x?rc(h/.8):0,n=x?(.55+.35*Math.sin(t*8))*e:0;for(let e=0;e<c.length;e+=1){let t=c[e];t.emissive.copy(u),t.color.copy(u),x?t.emissiveIntensity=d[e]+n:g&&(t.emissiveIntensity=d[e])}!x&&g&&(g=!1)}let T=x?1.65:1;if(b>0){let e=oc(r.u-n.u),t=oc(n.u-r.u),a=ic(.41,.48,e),o=ic(.41,.48,t),s=C?1+Math.max(-.08,Math.min(.08,(e-.5)*.45)):1,c=C?1+Math.max(-.08,Math.min(.08,(t-.5)*.45)):1,l=n.baseSpeed*T*s*Math.min(a,dc(n,C)),u=r.baseSpeed*T*c*Math.min(o,dc(r,C)),d=i.baseSpeed*T*dc(i,C);fc(n,l,b),fc(r,u,b),fc(i,d,b),oc(r.u-n.u)<ss?n.u=oc(r.u-ss):oc(n.u-r.u)<ss&&(r.u=oc(n.u-ss))}pc(n,l,t),pc(r,l,t),pc(i,l,t);let E=Math.sin(t*ms),D=ps*E,O=-D,k=-1.55*ms*ms*E,A=-k,j=Math.max(-.14,Math.min(.14,.032*Math.sin(t*1.15)+.013*Math.sin(t*2.17+.7)-k*.22)),M=Math.max(-.14,Math.min(.14,.03*Math.sin(t*1.11+1.4)+.012*Math.sin(t*2.09+2.1)-A*.22));a.obj&&(a.obj.position.set(a.px+D,a.py,a.pz),a.obj.rotation.set(a.rx,a.ry,a.rz+j)),o.obj&&(o.obj.position.set(o.px+O,o.py,o.pz),o.obj.rotation.set(o.rx,o.ry,o.rz+M));let N=+!!f;if(b>0&&p!==N){let e=b/hs;p=p<N?Math.min(N,p+e):Math.max(N,p-e)}if(p!==m){m=p;for(let e=0;e<s.length;e+=1){let t=s[e];if(t.obj){if(t.leadSouthZ>0){let e=ac(rc(p/gs)),n=ac(rc((p-_s)/.7));t.obj.position.set(t.px,t.py+t.liftY*n,t.pz+t.leadSouthZ*e)}else{let e=ac(p);t.obj.position.set(t.px,t.py+t.liftY*e,t.pz)}}}}}}}var el=Math.PI/180,tl=[{phase:0,skyZenith:new P(`#060B15`),skyMid:new P(`#0C1628`),horizonColor:new P(`#132033`),sunGlowColor:new P(`#4B6B96`),daySkyTint:new P(`#5A7BA8`),nightWarmTint:new P(`#FFB15E`),sunAzimuthDeg:-165,sunElevDeg:-42,moonAzimuthDeg:-148,moonElevDeg:7.6,daySkyWeight:.09,nightWarmWeight:1.85,nightStarWeight:1,waterIrradiance:.22,sunIntensity:.52,interiorWarmth:1.75},{phase:.165,skyZenith:new P(`#070D19`),skyMid:new P(`#0F1B30`),horizonColor:new P(`#18273E`),sunGlowColor:new P(`#53729C`),daySkyTint:new P(`#6080AC`),nightWarmTint:new P(`#FFB15E`),sunAzimuthDeg:108,sunElevDeg:-18,moonAzimuthDeg:-122,moonElevDeg:6.4,daySkyWeight:.1,nightWarmWeight:1.78,nightStarWeight:.94,waterIrradiance:.24,sunIntensity:.54,interiorWarmth:1.7},{phase:.22,skyZenith:new P(`#2C3E58`),skyMid:new P(`#7C7682`),horizonColor:new P(`#E6A87C`),sunGlowColor:new P(`#FFBE85`),daySkyTint:new P(`#D9C0A8`),nightWarmTint:new P(`#FFB86B`),sunAzimuthDeg:82,sunElevDeg:10,moonAzimuthDeg:-105,moonElevDeg:-14,daySkyWeight:.55,nightWarmWeight:.65,nightStarWeight:.12,waterIrradiance:.7,sunIntensity:1.6,interiorWarmth:.75},{phase:.5,skyZenith:new P(`#3B6FA8`),skyMid:new P(`#7EA9CE`),horizonColor:new P(`#BFD5E6`),sunGlowColor:new P(`#FFF4DE`),daySkyTint:new P(`#DCEBFF`),nightWarmTint:new P(`#FFC88A`),sunAzimuthDeg:40,sunElevDeg:58,moonAzimuthDeg:-140,moonElevDeg:-48,daySkyWeight:1,nightWarmWeight:.12,nightStarWeight:0,waterIrradiance:1.08,sunIntensity:2.22,interiorWarmth:.15},{phase:.76,skyZenith:new P(`#2E4A70`),skyMid:new P(`#8C6E6E`),horizonColor:new P(`#E89254`),sunGlowColor:new P(`#FFA152`),daySkyTint:new P(`#E2B78F`),nightWarmTint:new P(`#FFB563`),sunAzimuthDeg:-124,sunElevDeg:5.4,moonAzimuthDeg:-158,moonElevDeg:-5,daySkyWeight:.6,nightWarmWeight:.78,nightStarWeight:.08,waterIrradiance:.76,sunIntensity:2.2,interiorWarmth:.8},{phase:.86,skyZenith:new P(`#0D1B32`),skyMid:new P(`#1D3251`),horizonColor:new P(`#2F4A6E`),sunGlowColor:new P(`#7496C4`),daySkyTint:new P(`#7E9EC7`),nightWarmTint:new P(`#FFB25B`),sunAzimuthDeg:-130,sunElevDeg:-4,moonAzimuthDeg:-146,moonElevDeg:5.2,daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}],nl=new P(`#2B9692`),rl=new P(`#24A49B`),il=new P(`#268386`),al=new P(`#347C8B`),ol=new P(`#081E32`),sl=cl();function cl(){return{timePhase:.86,skyZenith:new P,skyMid:new P,horizonColor:new P,sunGlowColor:new P,daySkyTint:new P,nightWarmTint:new P,sunDir:new U(0,1,0),moonDir:new U(0,1,0),daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}}function ll(e){return e<=0?0:e>=1?1:e}function ul(e,t,n){let r=ll((n-e)/(t-e));return r*r*(3-2*r)}function dl(e,t,n){return e+(t-e)*n}function fl(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}function pl(e,t,n){let r=t*el,i=n*el,a=Math.cos(i);e.set(Math.sin(r)*a,Math.sin(i),Math.cos(r)*a).normalize()}function ml(e,t){let n=t??cl(),r=(e%1+1)%1;n.timePhase=r;let i=tl.length,a=i-1;for(let e=0;e<i&&r>=tl[e].phase;e++)a=e;let o=(a+1)%i,s=tl[a],c=tl[o],l=o===0?1-s.phase+c.phase:c.phase-s.phase,u=r>=s.phase?r-s.phase:1-s.phase+r,d=l>1e-5?ll(u/l):0,f=d*d*(3-2*d);return n.skyZenith.copy(s.skyZenith).lerp(c.skyZenith,f),n.skyMid.copy(s.skyMid).lerp(c.skyMid,f),n.horizonColor.copy(s.horizonColor).lerp(c.horizonColor,f),n.sunGlowColor.copy(s.sunGlowColor).lerp(c.sunGlowColor,f),n.daySkyTint.copy(s.daySkyTint).lerp(c.daySkyTint,f),n.nightWarmTint.copy(s.nightWarmTint).lerp(c.nightWarmTint,f),pl(n.sunDir,fl(s.sunAzimuthDeg,c.sunAzimuthDeg,f),dl(s.sunElevDeg,c.sunElevDeg,f)),pl(n.moonDir,fl(s.moonAzimuthDeg,c.moonAzimuthDeg,f),dl(s.moonElevDeg,c.moonElevDeg,f)),n.daySkyWeight=dl(s.daySkyWeight,c.daySkyWeight,f),n.nightWarmWeight=dl(s.nightWarmWeight,c.nightWarmWeight,f),n.nightStarWeight=dl(s.nightStarWeight,c.nightStarWeight,f),n.waterIrradiance=dl(s.waterIrradiance,c.waterIrradiance,f),n.sunIntensity=dl(s.sunIntensity,c.sunIntensity,f),n.interiorWarmth=dl(s.interiorWarmth,c.interiorWarmth,f),n}function hl(e){let t=[];for(let n=0;n<6;n++){let r=e.landmarks[n];if(r){let[e,n,i,a]=r.meltZone,o=Math.max(a,.25);t.push(new E(e,n,i,1/(o*o)))}else t.push(new E(0,-100,0,1))}let n={uTime:{value:0},uTimePhase:{value:.86},uSunDir:{value:new U(-.98,-.07,-.1)},uMoonDir:{value:new U(.92,.34,.19)},uSkyZenith:{value:new P(`#0D1B32`)},uSkyMid:{value:new P(`#1D3251`)},uHorizonColor:{value:new P(`#2F4A6E`)},uSunGlowColor:{value:new P(`#7496C4`)},uDaySkyTint:{value:new P(`#7E9EC7`)},uNightWarmTint:{value:new P(`#FFB25B`)},uEnvWeights:{value:new E(.28,1.15,.62,0)},uSeason:{value:0},uSeasonWeights:{value:new E(1,0,0,0)},uWeather:{value:new E(0,0,0,.45)},uWindDir:{value:new R(.84,.54).normalize()},uMeltZones:{value:t},uWaterIrradiance:{value:.38},uNormalStrength:{value:.48},uShallowWaterColor:{value:nl.clone()},uDeepWaterColor:{value:ol.clone()},uBakedAOStrength:{value:.85},uBlueprintMix:{value:0},uRainWetness:{value:0},uCloudCover:{value:.28},uNightWeight:{value:.62},uRipples:{value:[new E(0,0,-999,0),new E(0,0,-999,0),new E(0,0,-999,0),new E(0,0,-999,0)]}};return gl(n,.86,!1),_l(n,0,0,.25),n}function gl(e,t,n){let r=ml(t,sl);e.uTimePhase.value=r.timePhase,e.uSunDir.value.copy(r.sunDir),e.uMoonDir.value.copy(r.moonDir),e.uSkyZenith.value.copy(r.skyZenith),e.uSkyMid.value.copy(r.skyMid),e.uHorizonColor.value.copy(r.horizonColor),e.uSunGlowColor.value.copy(r.sunGlowColor),e.uDaySkyTint.value.copy(r.daySkyTint),e.uNightWarmTint.value.copy(r.nightWarmTint);let i=n?.35*r.nightWarmWeight:0;e.uEnvWeights.value.set(r.daySkyWeight,r.nightWarmWeight,r.nightStarWeight,i),e.uNightWeight.value=r.nightStarWeight,e.uWaterIrradiance.value=r.waterIrradiance}function _l(e,t,n,r,i=0){let a=(t%4+4)%4;e.uSeason.value=a;let o=Math.min(Math.abs(+a),4-Math.abs(+a)),s=Math.min(Math.abs(a-1),4-Math.abs(a-1)),c=Math.min(Math.abs(a-2),4-Math.abs(a-2)),l=Math.min(Math.abs(a-3),4-Math.abs(a-3)),u=ul(1,0,o),d=ul(1,0,s),f=ul(1,0,c),p=ul(1,0,l);e.uSeasonWeights.value.set(u,d,f,p);let m=ul(.08,.88,p),h=ul(.05,.85,p),g=ll(n),_=ll(i),v=ll(r);e.uCloudCover.value=ll(.24+_*.42+g*.46);let y=Math.min(2,Math.max(.15,.35+v*1.35+p*.16+f*.1));e.uWeather.value.set(m,h,g,y),e.uNormalStrength.value=.44+v*.22+g*.08,e.uShallowWaterColor.value.setRGB(nl.r*u+rl.r*d+il.r*f+al.r*p,nl.g*u+rl.g*d+il.g*f+al.g*p,nl.b*u+rl.b*d+il.b*f+al.b*p)}var eu=0;function tu(e,t,n,r=1){let i=e.uRipples.value,a=eu%i.length;eu=(a+1)%i.length,i[a].set(t,n,e.uTime.value,Math.max(.1,Math.min(1.5,r)))}var nu=Math.PI*2,ru=10,iu=6,au=8,ou=3,su=[{cx:0,cz:0,rx:14.8,rz:13.4,baseY:9,tiltAmp:.65,tiltPhase:.4,bobAmp:.16,dir:-1,period:34,phase:.3,scale:1.04,flapSpeed:4.1},{cx:-.6,cz:-.3,rx:16.8,rz:15.2,baseY:10.6,tiltAmp:.78,tiltPhase:1.7,bobAmp:.18,dir:-1,period:40,phase:1.65,scale:.96,flapSpeed:3.8},{cx:.5,cz:.4,rx:13.4,rz:12.6,baseY:8.2,tiltAmp:.48,tiltPhase:2.9,bobAmp:.14,dir:1,period:31,phase:2.85,scale:1,flapSpeed:4.3},{cx:-.3,cz:.5,rx:18.6,rz:16.8,baseY:11.9,tiltAmp:.72,tiltPhase:4.1,bobAmp:.18,dir:-1,period:46,phase:3.95,scale:1.08,flapSpeed:3.6},{cx:.4,cz:-.5,rx:15.8,rz:14.2,baseY:9.8,tiltAmp:.6,tiltPhase:5.2,bobAmp:.15,dir:1,period:37,phase:5.1,scale:.93,flapSpeed:4},{cx:-.7,cz:.2,rx:19,rz:17.4,baseY:12.3,tiltAmp:.5,tiltPhase:.9,bobAmp:.14,dir:-1,period:50,phase:.95,scale:1.02,flapSpeed:3.7},{cx:.2,cz:.3,rx:13,rz:12.6,baseY:7.95,tiltAmp:.34,tiltPhase:2.1,bobAmp:.12,dir:-1,period:29,phase:2.15,scale:.94,flapSpeed:4.4},{cx:-.5,cz:-.6,rx:17.6,rz:15.8,baseY:11.2,tiltAmp:.68,tiltPhase:3.4,bobAmp:.16,dir:1,period:43,phase:4.55,scale:1.05,flapSpeed:3.9},{cx:.6,cz:0,rx:15.2,rz:13.8,baseY:8.7,tiltAmp:.54,tiltPhase:4.8,bobAmp:.15,dir:-1,period:35,phase:5.75,scale:.91,flapSpeed:4.2},{cx:-.2,cz:.6,rx:18.2,rz:16.4,baseY:12.1,tiltAmp:.58,tiltPhase:1.2,bobAmp:.16,dir:1,period:48,phase:3.3,scale:1,flapSpeed:3.75}],cu=[{cx:-8.76,cy:2.055,cz:-1.38,rx:.48,rz:.16,length:.22,period:13,phase:0,wiggleSpeed:8,variety:0},{cx:-8.76,cy:2.052,cz:-1.38,rx:.45,rz:.15,length:.21,period:14.5,phase:1.57,wiggleSpeed:7.4,variety:1},{cx:-8.76,cy:2.058,cz:-1.38,rx:.47,rz:.15,length:.22,period:15.8,phase:3.14,wiggleSpeed:7.1,variety:2},{cx:-8.76,cy:2.054,cz:-1.38,rx:.44,rz:.14,length:.2,period:13.8,phase:4.71,wiggleSpeed:8.4,variety:3},{cx:-7.78,cy:.838,cz:6.24,rx:.34,rz:.14,length:.2,period:11.5,phase:.4,wiggleSpeed:8.6,variety:0},{cx:-7.78,cy:.836,cz:6.24,rx:.32,rz:.13,length:.19,period:12.8,phase:3.54,wiggleSpeed:7.9,variety:1},{cx:-5.005,cy:.838,cz:6.24,rx:.33,rz:.14,length:.2,period:12,phase:1.1,wiggleSpeed:8.2,variety:2},{cx:-5.005,cy:.836,cz:6.24,rx:.31,rz:.13,length:.19,period:13.4,phase:4.24,wiggleSpeed:7.6,variety:3}],lu={rx:19.8,rz:16.8,period:76,dir:-1,phase0:.78,sternOffset:.86,wakeLen:4.6,wakeWidth:1.95},uu={rx:16.2,rz:13.9,period:62,dir:1,phase0:2.34,sternOffset:.64,wakeLen:3.3,wakeWidth:1.32},du={rx:22.8,rz:19.6,period:94,dir:1,phase0:3.05,sternOffset:.9,wakeLen:4.3,wakeWidth:1.78};function fu(e){return e<0?0:e>1?1:e}function pu(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.sin(e*.24+t*.19+n*1.05),o=Math.cos(e*.17-t*.29+n*.82);return(a*.62+o*.38)*i}function mu(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.24,o=-Math.sin(e*.17-t*.29+n*.82)*.17;return(a*.62+o*.38)*i}function hu(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.19,o=Math.sin(e*.17-t*.29+n*.82)*.29;return(a*.62+o*.38)*i}var gu=class{pos=[];col=[];tmpColor=new P;tri(e,t,n,r){this.tmpColor.setHex(r,m);let{r:i,g:a,b:o}=this.tmpColor;this.pos.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2]),this.col.push(i,a,o,i,a,o,i,a,o)}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}loftZ(e,t,n,r){let i=e[0].length;for(let n=0;n<e.length-1;n+=1){let r=e[n],a=e[n+1],o=t[n]??t[t.length-1];for(let e=0;e<i;e+=1){let t=(e+1)%i;this.quad(r[e],r[t],a[t],a[e],o)}}let a=e[0],o=e[e.length-1];for(let e=1;e<i-1;e+=1)this.tri(a[0],a[e+1],a[e],n),this.tri(o[0],o[e],o[e+1],r)}build(){let e=new N;return e.setAttribute(`position`,new p(this.pos,3)),e.setAttribute(`color`,new p(this.col,3)),e.computeVertexNormals(),e}};function _u(){let e=new gu,t=0xf2eee6,n=2501168,r=[[-.17,.004,.012,.008],[-.08,.002,.036,.028],[.03,0,.048,.038],[.12,.012,.032,.026],[.175,.024,.024,.023],[.215,.022,.012,.012]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r,e],[n,t,e]]);e.loftZ(r,[t,t,t,t,t],t,t);let i=[0,.018,.268],a=r[r.length-1];for(let t=0;t<4;t+=1)e.tri(a[t],a[(t+1)%4],i,0xd89a3c);e.loftZ([[[0,.007,-.245],[-.056,.004,-.245],[0,.001,-.245],[.056,.004,-.245]],[[0,.01,-.15],[-.016,.004,-.15],[0,-.003,-.15],[.016,.004,-.15]]],[t],t,t);let o=[[.036,.014,.086,-.074,.013],[.195,.048,.098,-.062,.01],[.32,.036,.022,-.106,.007],[.42,.012,-.056,-.132,.003]],s=[7569290,4937057,n],c=[t,t,n];for(let t of[1,-1]){let r=o.map(([e,n,r,i,a])=>{let o=t*e,s=.5*(r+i);return[[o,n,r],[o,n+a,s],[o,n,i],[o,n-a*.55,s]]});for(let n=0;n<r.length-1;n+=1){let i=r[n],a=r[n+1];for(let r=0;r<4;r+=1){let o=(r+1)%4,l=r<2?s[n]:c[n];t>0?e.quad(i[r],a[r],a[o],i[o],l):e.quad(i[r],i[o],a[o],a[r],l)}}let i=r[r.length-1];t>0?(e.tri(i[0],i[2],i[1],n),e.tri(i[0],i[3],i[2],n)):(e.tri(i[0],i[1],i[2],n),e.tri(i[0],i[2],i[3],n))}return e.build()}function ed(){let e=new gu,t=0xf25c2a,n=0xf6f2ea,r=0xeab308,i=2042167,a=[[-.36,0,.016,.022],[-.2,.002,.048,.046],[-.02,.006,.088,.07],[.18,.008,.108,.078],[.36,.004,.076,.056],[.5,-.002,.026,.022]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r*.78,e],[n,t,e]]),o=[i,n,t,r,t];for(let t=0;t<a.length-1;t+=1){let r=a[t],i=a[t+1],s=o[t];for(let t=0;t<4;t+=1){let a=(t+1)%4,o=t===0||t===3?s:n;e.quad(r[t],r[a],i[a],i[t],o)}}let s=a[0],c=a[a.length-1];e.tri(s[0],s[2],s[1],i),e.tri(s[0],s[3],s[2],i),e.tri(c[0],c[1],c[2],t),e.tri(c[0],c[2],c[3],t);let l=[0,.02,-.35],u=[0,-.018,-.35],d=[0,.002,-.43],f=[0,.072,-.5],p=[0,-.056,-.49],m=[-.01,.002,-.36],h=[.01,.002,-.36];e.tri(l,m,f,n),e.tri(m,d,f,n),e.tri(m,u,p,n),e.tri(m,p,d,n),e.tri(l,f,h,n),e.tri(h,f,d,n),e.tri(h,p,u,n),e.tri(h,d,p,n);for(let t of[1,-1]){let r=[t*.088,-.014,.22],i=[t*.072,-.018,.06],a=[t*.225,-.024,.04],o=[t*.165,-.016,.17];t>0?(e.quad(r,o,a,i,n),e.quad(r,i,a,o,n)):(e.quad(r,i,a,o,n),e.quad(r,o,a,i,n))}let g=[0,.076,.14],_=[0,.056,-.14],v=[0,.118,-.06],y=[-.008,.068,0],b=[.008,.068,0];return e.tri(g,y,v,r),e.tri(y,_,v,r),e.tri(g,v,b,r),e.tri(b,v,_,r),e.build()}var td=`
attribute vec3 aFlapData; // x = phase, y = flapSpeed, z = glideBias

uniform float uTime;
uniform float uFlapRateScale;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 pos = position;
  float wSpan = abs(pos.x);
  float spanNorm = clamp(wSpan / 0.42, 0.0, 1.0);

  // Rhythmic wingbeats alternating with graceful coastal thermal glides
  float glideCycle = sin(uTime * 0.42 + aFlapData.x * 12.56637 + aFlapData.z);
  float glideGate = smoothstep(0.16, 0.72, glideCycle);
  float phase = uTime * aFlapData.y * uFlapRateScale + aFlapData.x * 6.283185;
  float innerBeat = sin(phase);
  float outerBeat = sin(phase - spanNorm * 0.85);
  float flapY = mix(innerBeat, outerBeat, spanNorm) * mix(0.032, 0.21, glideGate) * (spanNorm * sqrt(spanNorm));
  float glideArch = -0.026 * (1.0 - glideGate) * spanNorm * spanNorm;

  pos.y += flapY + glideArch;
  pos.x -= sign(pos.x) * abs(flapY) * 0.15 * spanNorm;

  vec3 nrm = normal;
  nrm.x -= sign(pos.x) * flapY * 1.4 * spanNorm;
  nrm = normalize(nrm);

  vec4 localPos = vec4(pos, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    nrm = mat3(instanceMatrix) * nrm;
  #endif

  vec4 wp = modelMatrix * localPos;
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * nrm);
  vColor = color;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,nd=`
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);

  float dayMask = clamp(uEnvWeights.x, 0.0, 1.2);
  float sunVis = smoothstep(-0.10, 0.14, L.y);
  float ndl = max(dot(N, L), 0.0);
  float wrap = clamp((dot(N, L) + 0.35) / 1.35, 0.0, 1.0);

  vec3 skyFill = mix(uHorizonColor * 0.55, uSkyMid * 0.95, clamp(N.y * 0.5 + 0.5, 0.0, 1.0));
  vec3 sunLight = uSunGlowColor * (ndl * 1.15 + wrap * 0.35) * sunVis;
  vec3 nightBounce = uNightWarmTint * (max(-N.y, 0.0) * 0.32 + 0.08) * clamp(uEnvWeights.y, 0.0, 1.8) * 0.35;
  float ndv = 1.0 - max(dot(N, V), 0.0);
  float rim = ndv * ndv * ndv;
  vec3 rimLight = mix(uSkyMid, uSunGlowColor, sunVis) * rim * 0.24;

  vec3 col = vColor * (skyFill * (0.45 + 0.55 * dayMask) + sunLight + nightBounce) + rimLight;
  if (uBlueprintMix > 0.001) {
    vec3 bpGull = vec3(0.014, 0.048, 0.135) + vec3(0.56, 0.86, 0.98) * (0.28 + 0.72 * clamp(rim * 2.2 + max(N.y, 0.0) * 0.35, 0.0, 1.0));
    col = mix(col, bpGull, uBlueprintMix);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,rd=`
attribute vec3 aSwimData; // x = phase, y = wiggleSpeed, z = variety (0..3)

uniform float uTime;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vVariety;

void main() {
  vec3 pos = position;
  vLocalPos = pos;

  // Sinusoidal S-curve tail wiggle anchored at steady head/shoulders (z >= +0.20)
  float tailT = clamp((0.20 - pos.z) / 0.70, 0.0, 1.0);
  float wave = sin(uTime * aSwimData.y + aSwimData.x * 6.283185 + pos.z * 7.8);
  pos.x += wave * 0.095 * tailT * tailT;

  vec3 nrm = normal;
  nrm.x -= cos(uTime * aSwimData.y + aSwimData.x * 6.283185 + pos.z * 7.8) * 0.25 * tailT;
  nrm = normalize(nrm);

  vec4 localPos = vec4(pos, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    nrm = mat3(instanceMatrix) * nrm;
  #endif

  vec4 wp = modelMatrix * localPos;
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * nrm);
  vColor = color;
  vVariety = aSwimData.z;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,id=`
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec3 vColor;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vVariety;

void main() {
  // Canonical Nishikigoi linear-space palette (#F25C2A, #F6F2EA, #EAB308, #1F2937)
  vec3 cVermilion = vec3(0.888, 0.107, 0.023);
  vec3 cIvory     = vec3(0.922, 0.888, 0.823);
  vec3 cGold      = vec3(0.823, 0.451, 0.003);
  vec3 cSumi      = vec3(0.014, 0.022, 0.038);

  float z = vLocalPos.z;
  float dorsal = smoothstep(-0.01, 0.035, vLocalPos.y);
  float headSpot = smoothstep(0.24, 0.36, z) * smoothstep(0.07, 0.01, abs(vLocalPos.x));
  float midSaddle = smoothstep(-0.12, 0.02, z) * (1.0 - smoothstep(0.14, 0.25, z));
  float tailBand = smoothstep(-0.34, -0.22, z) * (1.0 - smoothstep(-0.16, -0.06, z));

  vec3 pattern = vColor;
  if (vVariety < 0.5) {
    // Kohaku: pearl ivory + vermilion crown & dorsal saddle
    pattern = mix(cIvory, cVermilion, clamp((headSpot + midSaddle) * dorsal, 0.0, 1.0));
  } else if (vVariety < 1.5) {
    // Yamabuki Ogon: luminous golden koi with ivory fins
    float finFade = smoothstep(0.09, 0.16, abs(vLocalPos.x)) + smoothstep(-0.34, -0.44, z);
    pattern = mix(cGold, cIvory, clamp(finFade * 0.85 + (1.0 - dorsal) * 0.25, 0.0, 1.0));
  } else if (vVariety < 2.5) {
    // Showa Calico: ivory base + vermilion saddle + sumi ink tail & shoulder spot
    pattern = mix(cIvory, cVermilion, clamp(midSaddle * dorsal, 0.0, 1.0));
    pattern = mix(pattern, cSumi, clamp((tailBand + headSpot * 0.7) * dorsal, 0.0, 1.0));
  } else {
    // Kinsui / Hi-Utsuri: rich vermilion-gold body with sumi ink tail accent
    pattern = mix(cVermilion, cGold, smoothstep(-0.1, 0.35, z) * 0.55);
    pattern = mix(pattern, cSumi, clamp(tailBand * dorsal * 0.85, 0.0, 1.0));
  }
  vec3 albedo = mix(vColor, pattern, 0.78);

  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float sunVis = smoothstep(-0.12, 0.14, L.y);
  float ndl = max(dot(N, L), 0.0);
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0001), 42.0) * 0.45 * sunVis;

  vec3 ambient = mix(uHorizonColor * 0.45, uSkyMid * 0.75 + vec3(0.18), clamp(uEnvWeights.x, 0.0, 1.0));
  vec3 lantern = uNightWarmTint * clamp(uEnvWeights.y, 0.0, 1.8) * 0.42;
  vec3 col = albedo * (ambient + uSunGlowColor * ndl * 0.95 * sunVis + lantern) + vec3(spec);
  if (uBlueprintMix > 0.001) {
    float kRim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    vec3 bpKoi = vec3(0.012, 0.044, 0.125) + vec3(0.56, 0.86, 0.98) * (0.26 + 0.64 * kRim) + vec3(0.92, 0.62, 0.20) * 0.24;
    col = mix(col, bpKoi, uBlueprintMix);
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ad=`
uniform float uTime;
uniform float uWindStrength;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec4 localPos = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
  #endif

  vec4 wp = modelMatrix * localPos;
  // Hug exact ocean swell from waterShader.ts so wakes float cleanly at y = 0.035 + swell (0 z-fighting)
  float swellAmp = 0.036 + 0.022 * clamp(uWindStrength, 0.0, 2.0);
  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y = 0.035 + (w1 * 0.62 + w2 * 0.38) * swellAmp;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,od=`
uniform float uTime;
uniform vec3 uHorizonColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform float uBlueprintMix;

varying vec2 vUv;

void main() {
  // along = 0.0 at stern -> 1.0 at far wake tail; across in [-1, +1] across beam
  float along = 1.0 - vUv.x;
  float across = vUv.y * 2.0 - 1.0;

  // Crisp Kelvin V-chevron foam arms widening aft from vessel stern
  float halfSpread = 0.14 + along * 0.72;
  float armDist = abs(abs(across) - halfSpread);
  float armWidth = mix(28.0, 12.0, along);
  float vArms = exp(-armDist * armDist * armWidth);

  // Inner foaming keel / prop-wash feathering down centerline
  float centerWash = exp(-across * across * 16.0) * (1.0 - along * 0.62) * 0.48;

  // Scrolling transverse wake wavelets & organic lacy breakup
  float ripple = 0.62 + 0.38 * sin(along * 22.0 - uTime * 5.2 + abs(across) * 9.0);
  float lacy = 0.74 + 0.26 * cos(along * 38.0 - uTime * 3.4 - across * 13.0);

  float env = smoothstep(0.0, 0.10, along)
            * (1.0 - smoothstep(0.36, 1.0, along))
            * (1.0 - smoothstep(0.76, 1.0, abs(across)));
  float foam = (vArms * 0.88 * ripple + centerWash * lacy) * env;
  float alpha = clamp(foam * 0.48, 0.0, 0.46);
  if (alpha < 0.006) discard;

  // Match shoreline foam palette from waterShader.ts + subtle twilight lantern glint
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * max(uWaterIrradiance, 0.22);
  foamTint += uNightWarmTint * clamp(uEnvWeights.y, 0.0, 1.5) * 0.04;
  if (uBlueprintMix > 0.001) {
    foamTint = mix(foamTint, vec3(0.52, 0.82, 1.0), uBlueprintMix);
    alpha *= mix(1.0, 0.72, uBlueprintMix);
  }

  gl_FragColor = vec4(foamTint, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function sd(e,t,n){let r=e.pivots.get(n)??e.root.getObjectByName(n)??t.getObjectByName(n)??null;return r&&(r.matrixAutoUpdate=!0),r}function cd(e,t,n){let r=new b;r.name=`CP_Ecology_Group`;let i={value:0},a={value:new U(.4,.6,.6).normalize()},o={value:new P(`#1D3251`)},s={value:new P(`#2F4A6E`)},c={value:new P(`#7496C4`)},u={value:new P(`#FFB25B`)},f={value:new E(.18,1.6,.68,0)},p={value:.34},m={value:.45},g={value:1},_=(e.getObjectByName(`Sky_Dome`)?.material)?.uniforms?.uBlueprintMix??{value:0},v=_u(),S=new Float32Array(30);for(let e=0;e<ru;e+=1){let t=su[e];S[e*3]=t.phase/nu%1,S[e*3+1]=t.flapSpeed,S[e*3+2]=e*1.37}v.setAttribute(`aFlapData`,new l(S,3));let C=new d({name:`Mat_CP_Seagull`,vertexShader:td,fragmentShader:nd,vertexColors:!0,uniforms:{uTime:i,uFlapRateScale:g,uSunDir:a,uSkyMid:o,uHorizonColor:s,uSunGlowColor:c,uNightWarmTint:u,uEnvWeights:f,uBlueprintMix:_},transparent:!1,depthWrite:!0,side:0});C.customProgramCacheKey=()=>`cp-seagull-v2`;let w=new x(v,C,ru);w.name=`CP_Seagull_Flock`,w.count=n?iu:ru,w.frustumCulled=!1,w.castShadow=!1,w.receiveShadow=!1;let T=ed(),D=new Float32Array(24);for(let e=0;e<au;e+=1){let t=cu[e];D[e*3]=t.phase/nu%1,D[e*3+1]=t.wiggleSpeed,D[e*3+2]=t.variety}T.setAttribute(`aSwimData`,new l(D,3));let O=new d({name:`Mat_CP_Koi`,vertexShader:rd,fragmentShader:id,vertexColors:!0,uniforms:{uTime:i,uSunDir:a,uSkyMid:o,uHorizonColor:s,uSunGlowColor:c,uNightWarmTint:u,uEnvWeights:f,uBlueprintMix:_},transparent:!1,depthWrite:!0,side:0});O.customProgramCacheKey=()=>`cp-koi-v2`;let A=new x(T,O,au);A.name=`CP_Koi_School`,A.count=au,A.frustumCulled=!1,A.castShadow=!1,A.receiveShadow=!1,A.renderOrder=0;let j=function(){let e=new M(1,1,8,2);return e.rotateX(-Math.PI/2),e.translate(-.5,0,0),e}(),N=new d({name:`Mat_CP_Vessel_Wakes`,vertexShader:ad,fragmentShader:od,uniforms:{uTime:i,uWindStrength:m,uHorizonColor:s,uNightWarmTint:u,uEnvWeights:f,uWaterIrradiance:p,uBlueprintMix:_},transparent:!0,depthWrite:!1,blending:1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2});N.customProgramCacheKey=()=>`cp-wake-v2`;let F=new x(j,N,ou);F.name=`CP_Vessel_Wakes`,F.count=ou,F.frustumCulled=!1,F.castShadow=!1,F.receiveShadow=!1,F.renderOrder=1,r.add(w,A,F),e.add(r);let I=sd(t,e,`Pivot_Star_Ferry`),L=sd(t,e,`Pivot_HK_Junk`),R=sd(t,e,`Pivot_Harbor_Sailboat`),z=sd(t,e,`Pivot_JP_Noren`);I&&(I.rotation.order=`YZX`),L&&(L.rotation.order=`YZX`),R&&(R.rotation.order=`YZX`);let B=z?z.rotation.x:0,V=[];I&&V.push({id:`star_ferry`,object:I,radius:1.55,yOffset:.55}),L&&V.push({id:`hk_junk`,object:L,radius:1.65,yOffset:.72}),R&&V.push({id:`harbor_sailboat`,object:R,radius:1.25,yOffset:.65});let H=ml(.86),W=new U,G=new y,K=new U,ee=new h(0,0,0,`YXZ`),q=new k,J=0,te=0,ne=!1;function re(e,t,n,r,i,a){let o=nu/n.period*n.dir,s=n.phase0+r*o,c=Math.cos(s),l=Math.sin(s),u=n.rx*c,d=n.rz*l,f=-n.rx*l*o,p=n.rz*c*o,m=Math.hypot(f,p)||1,h=f/m,g=p/m,_=Math.atan2(-p,f);if(e){let t=pu(u,d,r,i),n=mu(u,d,r,i),o=hu(u,d,r,i),s=(n*h+o*g)*.65,c=-(n*-g+o*h)*.75+a;e.position.set(u,t,d),e.rotation.set(c,_,s)}W.set(u-h*n.sternOffset,.035,d-g*n.sternOffset),ee.set(0,_,0,`YXZ`),G.setFromEuler(ee),e?K.set(n.wakeLen,1,n.wakeWidth):K.set(0,0,0),q.compose(W,G,K),F.setMatrixAt(t,q)}let Y=0,ie=.86,ae,X=0;function oe(e,t){for(let n=0;n<t;n+=1){let t=su[n],r=nu/t.period*t.dir,i=t.phase+e*r,a=Math.cos(i),o=Math.sin(i),s=t.rx+J,c=t.rz+J*.9,l=t.cx+s*a,u=t.cz+c*o,d=i+t.tiltPhase,f=e*.55+t.phase*2,p=t.baseY+te+t.tiltAmp*Math.sin(d)+t.bobAmp*Math.sin(f),m=-s*o*r,h=c*a*r,g=t.tiltAmp*Math.cos(d)*r+t.bobAmp*.55*Math.cos(f),_=Math.hypot(m,h)||1,v=Math.atan2(m,h),y=-Math.atan2(g,_)*.85,b=t.dir*(.22+.04*Math.sin(d));W.set(l,p,u),ee.set(y,v,b,`YXZ`),G.setFromEuler(ee),K.set(t.scale,t.scale,t.scale),q.compose(W,G,K),w.setMatrixAt(n,q)}w.instanceMatrix.needsUpdate=!0}function Z(e,t,n,r,l=0){if(ne)return;Y=t,ie=n,ae=r,X=l;let d=e>0?Math.min(e,.1):.016,h=ml(Number.isFinite(n)?((n>1.001?n/24:n)%1+1)%1:.86,H),_=fu(r?.rainWeight??(r&&`rain`in r?r.rain:void 0)??0),v=fu(r?.windNorm??(r&&`wind`in r?r.wind:void 0)??.25),y=(l%4+4)%4,b=fu(1-Math.min(Math.abs(y-3),4-Math.abs(y-3))),x=Math.min(2,Math.max(.15,.35+v*1.35+b*.16));i.value=t,a.value.copy(h.sunDir),o.value.copy(h.skyMid),s.value.copy(h.horizonColor),c.value.copy(h.sunGlowColor),u.value.copy(h.nightWarmTint),f.value.set(h.daySkyWeight,h.nightWarmWeight,h.nightStarWeight,0),p.value=h.waterIrradiance,m.value=x;let S=Math.max(_>.5?(_-.5)*2:0,h.nightStarWeight>.65?(h.nightStarWeight-.65)/.35:0),C=1-Math.exp(-1.8*d);J+=(S*1.8-J)*C,te+=(b*.32-te)*C,g.value=1-S*.24,oe(t,w.count);for(let e=0;e<au;e+=1){let n=cu[e],r=nu/n.period,i=n.phase+t*r,a=n.cx+n.rx*Math.sin(i),o=n.cz+n.rz*Math.sin(2*i),s=n.cy+Math.sin(t*.85+n.phase*2.3)*.003,c=n.rx*Math.cos(i)*r,l=2*n.rz*Math.cos(2*i)*r,u=Math.atan2(c,l);W.set(a,s,o),ee.set(0,u,0,`YXZ`),G.setFromEuler(ee),K.set(n.length,n.length,n.length),q.compose(W,G,K),A.setMatrixAt(e,q)}A.instanceMatrix.needsUpdate=!0,re(I,0,lu,t,x,0);let T=.075+.068*v+.022*Math.sin(t*.65+.5);re(R,1,uu,t,x,T);let E=.038+.042*v+.028*Math.sin(t*.52+1.4);if(re(L,2,du,t,x,E),F.instanceMatrix.needsUpdate=!0,z){let e=(.048+.082*v+.026*_)*(1+b*.14),n=.36*(.5+.5*Math.sin(t*.47+.9))+.62*Math.sin(t*1.65)+.28*Math.sin(t*3.12+.85)+.11*Math.sin(t*5.3+2.1);z.rotation.x=B+n*e}}return oe(0,ru),Z(.016,Y,ie,ae,X),{group:r,update:Z,setTier:function(e){ne||(w.count=e?iu:ru,e||oe(Y,ru))},getVesselTargets:function(){return V},dispose:function(){ne||(ne=!0,V.length=0,v.dispose(),C.dispose(),T.dispose(),O.dispose(),j.dispose(),N.dispose(),r.clear(),r.removeFromParent())}}}var ld=1.05,ud=.68,dd=2500,fd=1/30,pd=2,md=1.5;function hd(e){return e===`ultra`?pd:md}function gd(){return typeof window>`u`||!Number.isFinite(window.devicePixelRatio)?1:Math.max(1,window.devicePixelRatio)}function _d(){if(typeof window>`u`)return`eco`;let e=new URLSearchParams(window.location.search).get(`quality`);if(e===`eco`||e===`ultra`)return e;let t=typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,n=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent),r=navigator.maxTouchPoints>1&&window.innerWidth<1024;return t||n||r?`eco`:`ultra`}function ef(e,t){let n=gd(),r=new ee({canvas:e,powerPreference:t===`ultra`?`high-performance`:`default`,antialias:t===`eco`&&n<=1.25,alpha:!1,depth:!0,stencil:!1,preserveDrawingBuffer:!1});r.outputColorSpace=m,r.toneMapping=6,r.toneMappingExposure=ld,r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0,r.info.autoReset=!1;let i=r.getContext(),a=i.getParameter(i.MAX_RENDERBUFFER_SIZE)||0,s=!!r.extensions.get(`EXT_color_buffer_half_float`),l=a>=4096&&s,u=t===`ultra`&&l?`ultra`:`eco`,d=new c,f=Math.max(1,e.clientWidth||window.innerWidth||1),p=Math.max(1,e.clientHeight||window.innerHeight||1),h=new o(34,f/p,.25,420),g=new V;typeof document<`u`&&g.connect(document);let _=null,v=null,y=0,b=Math.min(n,hd(u)),x=!0,S=!1,C=!1,w=!1,T=!1,E=performance.now(),D=performance.now(),O=0,k=60,A=0,j=0,M=0,N=null,P={dt:0,elapsed:0,frameMs:16.67,isIdle:!1,tier:u};function F(){_&&=(_.dispose(),null);let e=new q(r),t=new J;_=e.fromScene(t,.04),d.environment=_.texture,d.environmentIntensity=ud,t.dispose(),e.dispose()}function I(){v&&=(v.dispose(),null)}function L(){h.aspect=f/p,h.updateProjectionMatrix(),r.setPixelRatio(b),v?v.setSize(f,p,!1):r.setSize(f,p,!1)}async function R(e){let{createDesktopComposer:t}=await ce(async()=>{let{createDesktopComposer:e}=await import(`./postprocessingVendor-BmR-Xy88.js`);return{createDesktopComposer:e}},__vite__mapDeps([0]));C||S||e!==y||(I(),v=t(r,d,h),r.toneMapping=0,r.toneMappingExposure=ld,L())}function z(){E=performance.now(),O=0,T=!1}function B(){x=!0,r.shadowMap.needsUpdate=!0}function H(e=0){C||S||(x&&=(r.shadowMap.needsUpdate=!0,!1),r.info.reset(),v?v.render(e):r.render(d,h),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0)}function U(e){if(C||S||typeof document<`u`&&document.hidden)return;g.update(e);let t=Math.min(Math.max(g.getDelta(),0),.1),n=performance.now(),r=!w&&n-E>dd;T=r;let i=t;if(r){if((O+=t)<fd)return;O=Math.min(O-fd,fd*.5),i=Math.min(Math.max((n-D)/1e3,.004),.1)}D=n;let a=i*1e3,o=i>.001?Math.min(120,1/i):60;k+=(o-k)*.12,P.dt=i,P.elapsed=g.getElapsed(),P.frameMs=a,P.isIdle=r,P.tier=u,N&&N(P),H(i)}function W(){N=null,r.setAnimationLoop(null)}function G(e){e.preventDefault(),S=!0;try{I()}catch{v=null}}function K(){C||(S=!1,F(),L(),u===`ultra`&&R(++y),B(),z())}return F(),L(),e.addEventListener(`webglcontextlost`,G,!1),e.addEventListener(`webglcontextrestored`,K,!1),{renderer:r,scene:d,camera:h,timer:g,getQualityTier:()=>u,setQualityTier:async function(e){let t=e===`ultra`&&l?`ultra`:`eco`,n=++y;return u=t,b=Math.min(gd(),hd(t)),t===`ultra`?await R(n):(I(),r.toneMapping=6,r.toneMappingExposure=ld,L()),B(),z(),u},resize:function(e,t){f=Math.max(1,Math.round(e)),p=Math.max(1,Math.round(t));let n=hd(u);b=Math.max(1,Math.min(b,gd(),n)),L()},setDpr:function(e){if(!Number.isFinite(e))return;let t=Math.min(gd(),hd(u)),n=Math.max(1,Math.min(e,t));Math.abs(n-b)<.01||(b=n,L())},markActive:z,setBusy:function(e){w=e,e&&z()},markShadowDirty:B,prewarm:async function(e=d,t=h){C||S||u===`ultra`&&!v&&(await R(++y),C||S)||(await r.compileAsync(e,t),C||S||(r.shadowMap.needsUpdate=!0,x=!1,r.info.reset(),v&&e===d&&t===h?v.render(0):r.render(e,t),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0))},start:function(e){C||(N=e,u===`ultra`&&!v&&!S&&R(++y),z(),r.setAnimationLoop(U))},stop:W,renderOnce:H,getTelemetry:function(){return{calls:A,triangles:j,programs:M,fps:Math.round(k*10)/10,isIdle:T,tier:u,dpr:b}},dispose:function(){C||(C=!0,y+=1,W(),e.removeEventListener(`webglcontextlost`,G),e.removeEventListener(`webglcontextrestored`,K),I(),_&&=(_.dispose(),null),d.environment=null,g.disconnect(),g.dispose(),r.dispose())}}}var tf=Math.PI*2,nf=new P(0xf59e0b),rf=new P(3462041),af=16,of=11.5;function sf(e){return e<0?0:e>1?1:e}function cf(e){let t=sf(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function lf(e){let t=1-sf(e);return 1-t*t*t}function uf(e,t,n,r){let i=n*r,a=1/(1+i+.48*i*i+.235*i*i*i),o=e.value-t,s=(e.velocity+n*o)*r;return e.velocity=(e.velocity-n*s)*a,e.value=t+(o+s)*a,e.value}function df(e,t,n,r){let i=e.pivots.get(n)??e.root.getObjectByName(n)??null,a=t.get(n);return{obj:i,amp:a?a.amplitude:r,px:i?i.position.x:0,py:i?i.position.y:0,pz:i?i.position.z:0,rx:i?i.rotation.x:0,ry:i?i.rotation.y:0,rz:i?i.rotation.z:0,sx:i?i.scale.x:1,sy:i?i.scale.y:1,sz:i?i.scale.z:1}}function ff(e,t){let n=new Set,r=e=>{e&&e.traverse(e=>{if(e.name!==`Emissive_1TP_Signal`)return;let t=e;if(!t.isMesh)return;let r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t&&t.isMeshStandardMaterial&&n.add(t)}})};r(t),n.size===0&&r(e.root);let i=e.emissiveMaterials.get(`Emissive_1TP_Signal`);i&&n.add(i);let a=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return a&&n.add(a),Array.from(n)}function pf(e,t){let n=new Map;for(let t=0;t<e.landmarks.length;t+=1){let r=e.landmarks[t].pivots;for(let e=0;e<r.length;e+=1)n.set(r[e].name,r[e])}for(let t=0;t<e.ambientPivots.length;t+=1){let r=e.ambientPivots[t];n.set(r.name,r)}let r=df(t,n,`Pivot_HQ_GlassDoor`,1.35),i=df(t,n,`Pivot_HQ_Beacon`,tf),a=df(t,n,`Pivot_JP_ShishiOdoshi`,-.56),o=df(t,n,`Pivot_IELTS_Louvers_L`,-.78),s=df(t,n,`Pivot_IELTS_Louvers_R`,.78),c=df(t,n,`Pivot_IELTS_Armillary`,tf),l=df(t,n,`Pivot_1TP_SignalGantry`,1),u=df(t,n,`Pivot_Workout_Skylight`,.49),d=df(t,n,`Pivot_Workout_Dial`,-tf),f=df(t,n,`Pivot_Pills_Vent_L`,.42),p=df(t,n,`Pivot_Pills_Vent_R`,-.42),m=df(t,n,`Pivot_Dock_Boat`,.06),h=ff(t,l.obj),g=new P,_=0,v={value:0,velocity:0},y=0,b={value:0,velocity:0},x=!1,S=0,C=0,w={value:0,velocity:0},T=0,E=0,D={value:0,velocity:0},O=!1,k=0,A=!0,j=0,M={value:0,velocity:0},N=0,F={value:0,velocity:0},I={value:0,velocity:0},L=null,R=0,z=0,B=`idle`,V={value:0,velocity:0};return{trigger:function(e){switch(e){case`hq`:_=4.5,y+=i.amp;break;case`jp`:x=!0,S=0;break;case`ielts8`:C=5,E+=c.amp;break;case`1takepass`:O=!0,k=0,A=!0;break;case`workout`:j=4.5,L===null&&(N+=d.amp);break;case`pillsreminder`:z=5}},setWorkoutStretchProgress:function(e){if(e===null||!Number.isFinite(e)){L!==null&&(L=null,F.value=R,F.velocity=0,N=Math.round(R/tf)*tf);return}let t=sf(e);L===null&&(I.value=R%tf,I.velocity=0),L=t},setPillsBreathPhase:function(e){B=e},isSignalGreen:function(){return A},update:function(e,t,n){let P=e>0?Math.min(e,.05):.016;if(m.obj){let e=m.amp/.06,n=(.042*Math.sin(t*1.15)+.018*Math.sin(t*1.93+1.1))*e,r=.028*Math.sin(t*1.07+.4)+.012*Math.cos(t*1.85),i=.045*Math.sin(t*.89+1.7)+.016*Math.sin(t*1.62),a=.032*Math.sin(t*.41+.8);m.obj.position.set(m.px,m.py+n,m.pz),m.obj.rotation.set(m.rx+r,m.ry+a,m.rz+i)}_>0&&(_=Math.max(0,_-P));let H=uf(v,_>0?r.amp:0,7.2,P);r.obj&&r.obj.position.set(r.px+H,r.py,r.pz);let U=uf(b,y,4.6,P);if(i.obj){let e=.3*Math.sin(t*.42)+.14*Math.sin(t*.91+.6);i.obj.rotation.set(i.rx,i.ry+e+U,i.rz)}let W=0;if(x){if((S+=P)>=1.45)x=!1,S=0;else if(S<.58)W=a.amp*function(e){let t=sf(e);return t*t}(S/.58);else if(S<.78)W=a.amp;else if(S<1.12)W=a.amp*(1-lf((S-.78)/.34));else{let e=(S-1.12)/.32999999999999985;W=Math.sin(e*Math.PI*2)*Math.exp(-e*4.5)*.055}}a.obj&&a.obj.rotation.set(a.rx,a.ry,a.rz+W),C>0&&(C=Math.max(0,C-P));let G=uf(w,+(C>0),6,P);o.obj&&o.obj.rotation.set(o.rx,o.ry+o.amp*G,o.rz),s.obj&&s.obj.rotation.set(s.rx,s.ry+s.amp*G,s.rz),T=(T+P*.2)%tf;let K=uf(D,E,3.8,P);if(c.obj){let e=.028*Math.sin(t*.36);c.obj.rotation.set(c.rx+e,c.ry+T+K,c.rz)}let ee=(t%af+af)%af,q=0,J=0;if(q=ee<.38?lf(ee/.38):ee<11.12?1:ee<of?1-cf((ee-11.12)/.38):0,A=ee<of,O){if((k+=P)>=4.6)O=!1,k=0;else{let e=k;if(e<.38)q=Math.max(q,lf(e/.38)),J=Math.sin(e/.38*Math.PI),A=!0;else if(e<3.65)q=1,J=.25+.15*Math.sin((e-.38)*6),A=!0;else{let t=1-cf((e-3.65)/.9499999999999997);q=Math.max(q,t),A=q>=.5}}}let te=n<.24||n>.76?1.15:.92;g.copy(nf).lerp(rf,q);let ne=(1.65+q*1.15+J*1.1)*te;for(let e=0;e<h.length;e+=1){let t=h[e];t.emissive.copy(g),t.color.copy(g),t.emissiveIntensity=ne}l.obj&&(l.obj.position.set(l.px,l.py,l.pz),l.obj.rotation.set(l.rx,l.ry,l.rz)),j>0&&(j=Math.max(0,j-P));let re=uf(M,j>0?u.amp:0,6.8,P),Y;u.obj&&u.obj.rotation.set(u.rx+re,u.ry,u.rz),R=Y=L===null?uf(F,N,4.4,P):uf(I,d.amp*L,7.5,P),d.obj&&d.obj.rotation.set(d.rx,d.ry,d.rz+Y),z>0&&(z=Math.max(0,z-P));let ie=0,ae=5.8;z>0?(ie=1,ae=5.8):B===`inhale`?(ie=1,ae=2.2):B===`hold`?(ie=1,ae=4):B===`exhale`&&(ie=0,ae=1.6);let X=uf(V,ie,ae,P);f.obj&&f.obj.rotation.set(f.rx,f.ry,f.rz+f.amp*X),p.obj&&p.obj.rotation.set(p.rx,p.ry,p.rz+p.amp*X)}}}var mf=[{phase:0,keyColor:new P(`#7ca3cf`),keyIntensity:.52,elevDeg:38,azimDeg:215,hemiSky:new P(`#192c4a`),hemiGround:new P(`#09101a`),hemiIntensity:.11,hearthIntensity:7.4,fogColor:new P(`#0e192a`),fogDensity:.0086,envIntensity:.11,emissiveScale:2.75,haloOpacity:.52},{phase:.165,keyColor:new P(`#80a6d2`),keyIntensity:.55,elevDeg:28,azimDeg:185,hemiSky:new P(`#1d3252`),hemiGround:new P(`#0b121e`),hemiIntensity:.12,hearthIntensity:7,fogColor:new P(`#132136`),fogDensity:.0085,envIntensity:.12,emissiveScale:2.65,haloOpacity:.5},{phase:.22,keyColor:new P(`#ffd0a0`),keyIntensity:1.65,elevDeg:14,azimDeg:82,hemiSky:new P(`#d9b59d`),hemiGround:new P(`#2d2524`),hemiIntensity:.18,hearthIntensity:2.8,fogColor:new P(`#d6a17c`),fogDensity:.008,envIntensity:.36,emissiveScale:1.25,haloOpacity:.22},{phase:.5,keyColor:new P(`#fff7ea`),keyIntensity:2.22,elevDeg:58,azimDeg:38,hemiSky:new P(`#c8dff5`),hemiGround:new P(`#3c3a36`),hemiIntensity:.26,hearthIntensity:.35,fogColor:new P(`#bfd5e6`),fogDensity:.005,envIntensity:.58,emissiveScale:.25,haloOpacity:0},{phase:.76,keyColor:new P(`#ffa659`),keyIntensity:2.25,elevDeg:14,azimDeg:285,hemiSky:new P(`#e3a273`),hemiGround:new P(`#2c211d`),hemiIntensity:.2,hearthIntensity:3.6,fogColor:new P(`#dc8e56`),fogDensity:.0072,envIntensity:.42,emissiveScale:1.55,haloOpacity:.28},{phase:.86,keyColor:new P(`#7ca3d4`),keyIntensity:.68,elevDeg:20,azimDeg:235,hemiSky:new P(`#2a456b`),hemiGround:new P(`#111620`),hemiIntensity:.14,hearthIntensity:6.2,fogColor:new P(`#233a59`),fogDensity:.008,envIntensity:.18,emissiveScale:2.38,haloOpacity:.46}],hf=[{pos:[-1.94,3.29,.35],scale:1.55,hex:0xffb969},{pos:[.4,4.35,.15],scale:1.9,hex:0xffb969},{pos:[2.2,6.11,-.8],scale:.9,hex:3462041},{pos:[-7.81,2.8,-1.25],scale:1.85,hex:0xffb969},{pos:[-7.6,2.35,.28],scale:1.05,hex:0xffb969},{pos:[-3.8,6.1,-6.4],scale:1.75,hex:0xffb969},{pos:[-3.8,8.95,-6.4],scale:1.3,hex:0xffd08a},{pos:[7.8,2.46,-2.58],scale:1.45,hex:0xffb969},{pos:[8.6,4.07,-2.61],scale:.95,hex:3462041},{pos:[6.8,2.15,4.9],scale:1.55,hex:0xffb969},{pos:[-6.4,2.44,4.44],scale:1.65,hex:0xffb969},{pos:[.15,1.85,4.45],scale:1.25,hex:0xffb969},{pos:[-.22,2.11,3.35],scale:.95,hex:0xffb969},{pos:[3.18,.37,10.6],scale:.85,hex:0xffb969}],gf=34,_f=1e3/15,ep=Math.PI/180,tp=new P(`#0C2340`);function np(){if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255, 255, 255, 0.78)`),n.addColorStop(.28,`rgba(255, 232, 198, 0.34)`),n.addColorStop(.62,`rgba(255, 196, 130, 0.08)`),n.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new D(e);return r.colorSpace=m,r.needsUpdate=!0,r}}let e=new Uint8Array([255,255,255,255]),t=new r(e,1,1);return t.needsUpdate=!0,t}function rp(){let e=new M(1,1),t=np(),n=new F({map:t,color:0xffffff,transparent:!0,opacity:.4,blending:2,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1});n.customProgramCacheKey=()=>`cp-halo-billboard-v1`,n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`vec4 haloCenter = vec4( 0.0, 0.0, 0.0, 1.0 );
      float haloScale = 1.0;
      #ifdef USE_INSTANCING
        haloCenter = instanceMatrix * haloCenter;
        haloScale = length( instanceMatrix[0].xyz );
      #endif
      vec4 mvPosition = modelViewMatrix * haloCenter;
      mvPosition.xy += transformed.xy * haloScale;
      gl_Position = projectionMatrix * mvPosition;`)};let r=new x(e,n,hf.length);r.name=`SinglePass_Glow_Halos`,r.castShadow=!1,r.receiveShadow=!1,r.frustumCulled=!1,r.renderOrder=3;let i=new k,a=new U,o=new y,s=new U,c=new P;for(let e=0;e<hf.length;e+=1){let t=hf[e];a.set(t.pos[0],t.pos[1],t.pos[2]),s.setScalar(t.scale),i.compose(a,o,s),r.setMatrixAt(e,i),c.setHex(t.hex),r.setColorAt(e,c)}return r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),r.updateMatrix(),r.matrixAutoUpdate=!1,{mesh:r,material:n,texture:t}}function ip(n,r,i){let o=new a(`#84a9d9`,.85);o.name=`Key_Celestial_Light`,o.castShadow=!0,o.shadow.mapSize.setScalar(r===`ultra`?2048:1024),o.shadow.camera.left=-20,o.shadow.camera.right=20,o.shadow.camera.top=20,o.shadow.camera.bottom=-20,o.shadow.camera.near=4,o.shadow.camera.far=72,o.shadow.camera.updateProjectionMatrix(),o.shadow.normalBias=.025,o.shadow.bias=-2e-4,o.shadow.radius=r===`ultra`?2.4:1.9,o.shadow.intensity=.72,o.target.position.set(0,1.5,0),n.add(o),n.add(o.target);let s=new t(`#35527a`,`#171c26`,.18);s.name=`Ambient_Hemi_Light`,n.add(s);let c=new e(`#ffb463`,4.6,13,2);c.name=`HQ_Hearth_PointLight`,c.castShadow=!1,c.position.set(.4,3.55,.2),n.add(c);let l=new v(`#1b2d47`,.0085);n.fog=l;let{mesh:u,material:d,texture:f}=rp();u.visible=r===`eco`,n.add(u);let p=[],m=new U(0,1,0),h=new U,g=new P(`#233a59`),_=.008,y=.46,b=i?i.uBlueprintMix.value:0,x=r,S=1.88,C=-1,w=-1/0;function T(e){let t=e<0?0:e>1?1:e;b=t,l.color.copy(g),t>1e-4&&l.color.lerp(tp,t),l.density=_*(1-.45*t);let n=y*(1-.75*t);d.opacity=n,u.visible=x===`eco`&&n>.02}function E(e){if(!(Math.abs(e-C)<1e-4)){C=e;for(let t=0;t<p.length;t+=1){let n=p[t];n.emissiveIntensity=n.name===`Mat_Emissive_Signal`?Math.max(.45,e*.88):e}}}function D(e,t,r,a,l){let u=(e%1+1)%1,d=mf.length,f=d-1,p=0;for(let e=0;e<d;e+=1)u>=mf[e].phase&&(f=e,p=(e+1)%d);let v=mf[f],C=mf[p],D=p===0?1-v.phase+C.phase:C.phase-v.phase,O=u>=v.phase?u-v.phase:1-v.phase+u,k=function(e){let t=e<0?0:e>1?1:e;return t*t*(3-2*t)}(D>1e-5?O/D:0);r!==x&&(x=r,o.shadow.mapSize.setScalar(r===`ultra`?2048:1024),o.shadow.radius=r===`ultra`?2.4:1.9,o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null),a(),w=performance.now());let A=(v.elevDeg+(C.elevDeg-v.elevDeg)*k)*ep,j=function(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}(v.azimDeg,C.azimDeg,k)*ep,M=Math.cos(A);h.set(Math.sin(j)*M,Math.sin(A),Math.cos(j)*M),o.position.set(h.x*gf,h.y*gf+1.5,h.z*gf),o.color.lerpColors(v.keyColor,C.keyColor,k),o.intensity=v.keyIntensity+(C.keyIntensity-v.keyIntensity)*k,s.color.lerpColors(v.hemiSky,C.hemiSky,k),s.groundColor.lerpColors(v.hemiGround,C.hemiGround,k),s.intensity=v.hemiIntensity+(C.hemiIntensity-v.hemiIntensity)*k,c.intensity=v.hearthIntensity+(C.hearthIntensity-v.hearthIntensity)*k;let N=t<0?0:t>1?1:t;if(g.lerpColors(v.fogColor,C.fogColor,k),_=v.fogDensity+(C.fogDensity-v.fogDensity)*k+N*.0085,n.environmentIntensity=v.envIntensity+(C.envIntensity-v.envIntensity)*k,S=v.emissiveScale+(C.emissiveScale-v.emissiveScale)*k,E(S),y=v.haloOpacity+(C.haloOpacity-v.haloOpacity)*k,T(l===void 0?i?i.uBlueprintMix.value:b:l),m.dot(h)<.99995){let e=performance.now();e-w>=_f&&(m.copy(h),w=e,a())}}return D(.86,0,r,()=>{}),{sunLight:o,hemiLight:s,hearthLight:c,fog:l,glowHalos:u,setEmissiveMaterials:function(e){p.length=0;let t=new Set,n=e instanceof Map?e.values():e;for(let e of n)t.has(e)||(t.add(e),p.push(e));C=-1,E(S)},setBlueprintMix:function(e){let t=e<0?0:e>1?1:e;Math.abs(t-b)<1e-4||T(t)},getEmissiveScale:()=>S,update:D,dispose:function(){o.removeFromParent(),o.target.removeFromParent(),s.removeFromParent(),c.removeFromParent(),u.removeFromParent(),o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null),u.geometry.dispose(),f.dispose(),d.dispose(),p.length=0}}}var ap=384,op=192,sp=192,cp=384,lp=192,up=1/1.5,dp=3.49,fp=Math.PI*2,pp=16,mp=`#0F141A`,hp=`#141C26`,gp=`#1B2533`,_p=`rgba(148, 163, 184, 0.22)`,em=`rgba(148, 163, 184, 0.08)`,tm=`#F1F5F9`,nm=`#94A3B8`,rm=`#64748B`,im=`#F59E0B`,am=`#FCD34D`,om=`#34D399`,sm=`#38BDF8`,cm=[`CTR`,`TST`,`CWB`,`KTN`],lm=[180,140,160,120],um=[`SPRING`,`SUMMER`,`AUTUMN`,`WINTER`],dm=[`#F9A8D4`,`#34D399`,`#F59E0B`,`#93C5FD`],fm=Array.from({length:60},(e,t)=>t<10?`0${t}`:`${t}`),pm=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,mm=`
uniform sampler2D uMap;
uniform float uHalf;
uniform float uBrightness;

varying vec2 vUv;

void main() {
  // Clamp strictly inside texel centers of each half to prevent cross-screen bleed
  float halfTexel = 0.5 / 384.0;
  float u = mix(uHalf + halfTexel, uHalf + 0.5 - halfTexel, clamp(vUv.x, 0.0, 1.0));
  float v = clamp(vUv.y, 0.0, 1.0);

  vec3 texel = texture2D(uMap, vec2(u, v)).rgb;

  // Crisp subtle OLED scanlines (96 lines) + soft bezel edge vignette
  float scan = 0.955 + 0.045 * sin(v * 603.18579);
  vec2 edge = clamp(vUv, 0.0, 1.0) * (1.0 - clamp(vUv, 0.0, 1.0));
  float vig = clamp(pow(max(edge.x * edge.y * 16.0, 0.0001), 0.15), 0.74, 1.0);
  float sheen = (1.0 - v) * (1.0 - vUv.x * 0.45) * 0.009;

  vec3 col = texel * (scan * vig * uBrightness) + vec3(0.014, 0.022, 0.032) * sheen;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function hm(e,t){let n=new d({name:t<.25?`Mat_Screen_HQ_Left`:`Mat_Screen_HQ_Right`,side:0,transparent:!1,depthWrite:!0,fog:!1,toneMapped:!0,uniforms:{uMap:{value:e},uHalf:{value:t},uBrightness:{value:1.04}},vertexShader:pm,fragmentShader:mm});return n.customProgramCacheKey=()=>`cp-screen-v2`,n}function gm(){let e=new Uint8Array([15,20,26,255,15,20,26,255]),t=new r(e,2,1,u);return t.flipY=!1,t.colorSpace=m,t.minFilter=W,t.magFilter=W,t.wrapS=z,t.wrapT=z,t.needsUpdate=!0,t}function _m(e){return e<0?0:e>1?1:e}function eh(e,t){let n=e.weatherCode;return n>=95&&n<=99?`storm`:e.rainWeight>=.25||n>=51&&n<=67||n>=80&&n<=82?`rain`:e.mistWeight>=.4||n===45||n===48?`mist`:n===2||n===3?`cloud`:(e.source===`fallback`?t>=.22&&t<=.78:e.isDay)?`sun`:`moon`}function th(e,t){if(e.labelEn&&e.source!==`fallback`)return e.labelEn.toUpperCase();switch(t){case`sun`:return`CLEAR`;case`moon`:return`CLEAR NIGHT`;case`cloud`:return`CLOUDY`;case`mist`:return`MIST`;case`rain`:return`RAIN`;case`storm`:return`STORM`}}function nh(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function rh(e,t,n,r,i){e.fillStyle=i,e.beginPath();let a=6.5*r,o=8.2*r,s=6.2*r;e.moveTo(t-8*r+a,n+2*r),e.arc(t-8*r,n+2*r,a,0,fp),e.moveTo(t-+r+o,n-3*r),e.arc(t-+r,n-3*r,o,0,fp),e.moveTo(t+8*r+s,n+1*r),e.arc(t+8*r,n+1*r,s,0,fp),e.fill(),e.fillRect(t-9*r,n+1*r,18*r,7.5*r)}function ih(e,t,n,r){if(e.save(),e.lineCap=`round`,e.lineJoin=`round`,r===`sun`){e.strokeStyle=am,e.lineWidth=2.4;for(let r=0;r<8;r+=1){let i=r*fp/8,a=Math.cos(i),o=Math.sin(i);e.beginPath(),e.moveTo(t+a*12,n+o*12),e.lineTo(t+a*17.5,n+o*17.5),e.stroke()}e.fillStyle=im,e.beginPath(),e.arc(t,n,8.5,0,fp),e.fill()}else if(r===`moon`)e.fillStyle=`#FDE68A`,e.beginPath(),e.arc(t-1,n,11,0,fp),e.fill(),e.fillStyle=hp,e.beginPath(),e.arc(t+4.8,n-2.8,9.2,0,fp),e.fill(),e.fillStyle=`#FDE68A`,e.fillRect(t+9.5,n-8.5,2.6,2.6),e.fillRect(t+12.5,n+3.5,2,2);else if(r===`cloud`)rh(e,t,n+1,1.05,`#CBD5E1`);else if(r===`mist`)rh(e,t,n-5,.8,`#94A3B8`),e.strokeStyle=`#CBD5E1`,e.lineWidth=2.4,e.beginPath(),e.moveTo(t-14,n+6),e.lineTo(t+12,n+6),e.moveTo(t-10,n+11.5),e.lineTo(t+15,n+11.5),e.moveTo(t-13,n+17),e.lineTo(t+6,n+17),e.stroke();else if(r===`rain`){rh(e,t,n-5,.92,`#94A3B8`),e.strokeStyle=sm,e.lineWidth=2.4;for(let r=-1;r<=1;r+=1){let i=t+r*7.5;e.beginPath(),e.moveTo(i+1.5,n+6),e.lineTo(i-2.5,n+15.5),e.stroke()}}else rh(e,t,n-6,.92,`#94A3B8`),e.strokeStyle=am,e.lineWidth=2.6,e.beginPath(),e.moveTo(t+1,n+3),e.lineTo(t-4,n+10.5),e.lineTo(t+1.5,n+10.5),e.lineTo(t-2.5,n+18),e.stroke(),e.strokeStyle=sm,e.lineWidth=2,e.beginPath(),e.moveTo(t-10,n+7),e.lineTo(t-12.5,n+14),e.moveTo(t+10,n+7),e.lineTo(t+7.5,n+14),e.stroke();e.restore()}function ah(e,t,n,r,i,a,o,s){e.save(),e.beginPath(),e.rect(0,0,sp,op),e.clip(),e.scale(.5,1),e.fillStyle=mp,e.fillRect(0,0,cp,lp),e.strokeStyle=em,e.lineWidth=1;for(let t=64;t<cp;t+=64)e.beginPath(),e.moveTo(t,38),e.lineTo(t,184),e.stroke();nh(e,6,6,372,180,7),e.strokeStyle=_p,e.lineWidth=1.4,e.stroke();let c=!(o&1);e.fillStyle=c?om:`#10B981`,e.beginPath(),e.arc(22,23,4.2,0,fp),e.fill(),e.font=`700 15px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=tm,e.fillText(`CHILLPARK // HK`,34,24);let l=Math.floor(Date.now()/6e4)+480,u=(Math.floor(l/60)%24+24)%24,d=(l%60+60)%60,f=c?`:`:` `;e.textAlign=`right`,e.fillStyle=am,e.fillText(`${fm[u]}${f}${fm[d]} HKT`,366,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke();let p=.14*Math.sin((i-.32)*fp),m=0,h=0;for(let e=0;e<4;e+=1){let t=e===0?.44:e===1?.62:e===2?.36:.74,r=.11*Math.sin(a*(.28+e*.09)+e*1.9)+.05*Math.cos(a*(.61+e*.11)+e*.7),i=_m(t-p+r);n[e]=i,h+=i*.25,m+=Math.round(i*lm[e])}if(s){let e=r.length;for(let t=0;t<e-1;t+=1)r[t]=r[t+1];r[e-1]=h}e.font=`700 12px ui-monospace, SFMono-Regular, Menlo, monospace`;for(let t=0;t<4;t+=1){let r=52+t*16,i=n[t],a=i>=.42?om:im;e.textAlign=`left`,e.fillStyle=nm,e.fillText(cm[t],18,r),nh(e,62,r-4.5,248,9,3),e.fillStyle=gp,e.fill();let o=Math.max(8,248*i);nh(e,62,r-4.5,o,9,3),e.fillStyle=a,e.fill(),e.fillStyle=tm,e.fillRect(62+o-3,r-4.5,2.5,9),e.textAlign=`right`,e.fillStyle=a,e.fillText(`${Math.round(i*100)}%`,366,r)}nh(e,16,114,352,64,6),e.fillStyle=hp,e.fill(),e.strokeStyle=_p,e.lineWidth=1,e.stroke(),e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=rm,e.fillText(`LIVE BAY TREND`,26,127),e.textAlign=`right`,e.fillStyle=om,e.fillText(`${m} BAYS OPEN`,358,127),e.strokeStyle=em,e.lineWidth=1,e.beginPath(),e.moveTo(26,153.5),e.lineTo(358,153.5),e.stroke();let g=r.length,_=332/(g-1);e.beginPath();for(let t=0;t<g;t+=1){let n=26+t*_,i=171-_m(r[t])*35;t===0?e.moveTo(n,i):e.lineTo(n,i)}e.lineTo(358,171),e.lineTo(26,171),e.closePath(),e.fillStyle=t??`rgba(245, 158, 11, 0.22)`,e.fill(),e.beginPath();let v=26,y=171;for(let t=0;t<g;t+=1)v=26+t*_,y=171-_m(r[t])*35,t===0?e.moveTo(v,y):e.lineTo(v,y);e.strokeStyle=im,e.lineWidth=2.4,e.lineJoin=`round`,e.stroke(),e.fillStyle=`rgba(52, 211, 153, 0.35)`,e.beginPath(),e.arc(v,y,5.5,0,fp),e.fill(),e.fillStyle=om,e.beginPath(),e.arc(v,y,3,0,fp),e.fill(),e.restore()}function oh(e,t,n,r,i,a,o,s,c,l){e.save(),e.beginPath(),e.rect(sp,0,sp,op),e.clip(),e.translate(sp,0),e.scale(.5,1),e.fillStyle=mp,e.fillRect(0,0,cp,lp),nh(e,6,6,372,180,7),e.strokeStyle=_p,e.lineWidth=1.4,e.stroke(),e.fillStyle=im,e.beginPath(),e.arc(22,23,3.8,0,fp),e.fill(),e.font=`700 14px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=tm,e.fillText(`OBSERVATORY`,34,24);let u=um[i]??`SPRING`,d=dm[i]??om;nh(e,278,13,88,20,4),e.fillStyle=hp,e.fill(),e.strokeStyle=d,e.lineWidth=1.2,e.stroke(),e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`center`,e.fillStyle=d,e.fillText(u,322,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke(),nh(e,16,46,214,62,6),e.fillStyle=hp,e.fill(),e.strokeStyle=_p,e.lineWidth=1,e.stroke();let f=eh(r,c);ih(e,48,77,f);let p=r.tempC===null?`--°C`:`${Math.round(r.tempC)}°C`;e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=tm,e.fillText(p,80,68);let m=th(r,f);e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=f===`rain`||f===`storm`?sm:am,e.fillText(m,80,91),e.font=`600 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`right`,e.fillStyle=rm,e.fillText(`${Math.round(r.windKmh)} KM/H`,220,91),nh(e,238,46,130,62,6),e.fillStyle=hp,e.fill(),e.strokeStyle=_p,e.lineWidth=1,e.stroke();let h=Math.max(0,Math.min(pp,Math.round(a))),g=h>=pp;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=nm,e.fillText(`CODEX`,250,60),e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=g?om:am,e.fillText(`${h}/${pp}`,250,81),nh(e,250,96,106,5,2.5),e.fillStyle=gp,e.fill(),h>0&&(nh(e,250,96,Math.max(6,106*h/pp),5,2.5),e.fillStyle=g?om:im,e.fill()),nh(e,16,114,352,64,6),e.fillStyle=hp,e.fill(),e.strokeStyle=_p,e.lineWidth=1,e.stroke();let _=o!==null,v=o===`hearth`?`AUDIO // HEARTH`:o===`rain`?`AUDIO // RAIN`:o===`lofi`?`AUDIO // LO-FI`:`AUDIO // STANDBY`,y=o===`hearth`?im:o===`rain`?sm:o===`lofi`?om:rm;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=y,e.fillText(v,26,127);let b=_||s>.35;e.textAlign=`right`,e.fillStyle=b?am:rm,e.fillText(b?`33.3 RPM`:`0.0 RPM`,358,127);let x=4.6;for(let r=0;r<8;r+=1){let i=.08;if(_){let e=2.3+r*.78,t=4.1+(7-r)*.55,n=o===`hearth`?.92-r*.06:o===`rain`?.62+.28*Math.sin(r/7*Math.PI):.85-Math.abs(r-2.5)*.07;i=_m(.18+(.5+.34*Math.sin(l*e+r*1.37)+.22*Math.cos(l*t-r*.91))*n*.82)}let a=t[r],s=a+(i-a)*(_?.72:.55);t[r]=s,n[r]=s>n[r]?s:Math.max(s,n[r]-.12);let c=26+r*42.5,u=_?Math.max(1,Math.round(s*5)):0;for(let t=0;t<5;t+=1){let n=171-(t+1)*x-t*2;e.fillStyle=t<u?t>=4?am:t>=2?y:om:t===0&&!_?`#243244`:gp,e.fillRect(c,n,34,x)}if(_&&n[r]>.15){let t=171-_m(n[r])*33;e.fillStyle=tm,e.fillRect(c,Math.max(136,t-2),34,2)}}e.restore()}function sh(e,t,n){e&&e.traverse(e=>{e instanceof B&&(n.push({mesh:e,original:e.material}),e.material=t,e.castShadow=!1,e.receiveShadow=!1)})}var ch={source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴`,labelEn:`Clear`,updatedAt:0};function lh(e,t){let n=null,r,i=null;if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=ap,e.height=op;let t=e.getContext(`2d`);if(t){n=t;let a=new D(e);a.flipY=!1,a.colorSpace=m,a.generateMipmaps=!1,a.minFilter=W,a.magFilter=W,a.wrapS=z,a.wrapT=z,r=a,(i=n.createLinearGradient(0,136,0,171)).addColorStop(0,`rgba(245, 158, 11, 0.34)`),i.addColorStop(1,`rgba(245, 158, 11, 0.02)`)}else r=gm()}else r=gm();let a=hm(r,0),o=hm(r,.5),s=[],c=e.getObjectByName(`Screen_HQ_Left`)??t.root.getObjectByName(`Screen_HQ_Left`)??null,l=e.getObjectByName(`Screen_HQ_Right`)??t.root.getObjectByName(`Screen_HQ_Right`)??null;sh(c,a,s),sh(l,o,s);let u=t.pivots.get(`Pivot_HQ_Vinyl`)??e.getObjectByName(`Pivot_HQ_Vinyl`)??t.root.getObjectByName(`Pivot_HQ_Vinyl`)??null;u&&(u.matrixAutoUpdate=!0);let d=u?u.rotation.y:0,f=new Float32Array(4),p=new Float32Array(20);for(let e=0;e<p.length;e+=1)p[e]=.5+.09*Math.sin(e*.45);let h=new Float32Array(8),g=new Float32Array(8);n&&(ah(n,i,f,p,.86,0,0,!1),oh(n,h,g,ch,0,0,null,0,.86,0),r.needsUpdate=!0);let _=!1,v=!1,y=0,b=0,x=null,S=null,C=-1,w=-99999,T=-1,E=!0,O=-1,k=-1,A=-1,j=0,M=0,N=0,P=!1;return{update:function(e,t,s,c){if(_)return;let l=e>0?e<.1?e:.1:0,m=s.musicMood??null,D=m===`hearth`||m===`rain`||m===`lofi`;P=D;let F=s.reducedMotion?0:l;if(F>0){N>.002?N*=Math.exp(-1.9*F):N=0;let e=(D?dp:0)+N,t=e>j?N>.4?6.5:2.8:1.65;j+=(e-j)*(1-Math.exp(-t*F)),!D&&N===0&&j<.004&&(j=0),u&&j>0&&(M=(M+j*F)%fp,u.rotation.y=d-M)}let I=Math.sin((s.timePhase-.25)*fp),L=.96+.22*(I>0?I:0);if(a.uniforms.uBrightness.value=L,o.uniforms.uBrightness.value=L,!n)return;let R=s.weather,z=R.tempC===null?-9999:Math.round(R.tempC*10),B=function(e){let t=Number.isFinite(e.targetSeason)?e.targetSeason:Math.round(e.season);return(Math.round(t)%4+4)%4}(s),V=(Math.round(s.season)%4+4)%4,H=s.discoveredIds?s.discoveredIds.length:0,U=!v||m!==x||R!==S||R.weatherCode!==C||z!==w||R.updatedAt!==T||R.isDay!==E||B!==O||V!==k||H!==A,W=!1,G=!1;U?(W=!0,G=!v,y=0):c||(y+=l)>=up&&(W=!0,G=!s.reducedMotion,(y-=up)>=up&&(y=0)),W&&(v=!0,x=m,S=R,C=R.weatherCode,w=z,T=R.updatedAt,E=R.isDay,O=B,k=V,A=H,G&&(b=b+1&65535),ah(n,i,f,p,s.timePhase,t,b,G),oh(n,h,g,R,B,H,m,j,s.timePhase,t),r.needsUpdate=!0)},triggerVinylNudge:function(){_||(N=P?1.85:dp)},dispose:function(){if(!_){_=!0;for(let e=0;e<s.length;e+=1){let t=s[e];t.mesh.material=t.original}s.length=0,a.dispose(),o.dispose(),r.dispose(),n=null,i=null}}}}var uh=210,dh=96,fh=160,ph=72,mh=108,hh=54,gh=-2.03,_h=6.08,eg=.35;function tg(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function ng(e){return e<0?0:e>1?1:e}function rg(e,t,n){let r=ng((n-e)/(t-e));return r*r*(3-2*r)}var ig=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec2 uWindDir;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vUv = uv;
  vSeed = aSeed;

  float wSpring = uSeasonWeights.x;
  float wAutumn = uSeasonWeights.z;
  float wWinter = uSeasonWeights.w;
  float seasonActive = clamp(wSpring + wAutumn + wWinter, 0.0, 1.0);
  vSeasonActive = seasonActive;

  float rain = uWeather.z;
  float rainMode = step(0.65, aSeed.w) * smoothstep(0.04, 0.14, rain);
  vRainMode = rainMode;

  float phase = aSeed.x;
  float speed = aSeed.y;
  float baseScale = aSeed.z;
  float windStrength = max(uWeather.w, 0.15);

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec3 localOffset;

  if (rainMode > 0.5) {
    float fallRate = 1.65 + speed * 1.15;
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.25 + cycle * 13.5;
    vec2 slant = uWindDir * (0.28 + windStrength * 0.42);
    vec2 xz = aHomePos.xz - slant * (13.75 - yPos);
    xz.x = mod(xz.x + 15.5, 31.0) - 15.5;
    xz.y = mod(xz.y + 13.5, 27.0) - 13.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    vec3 fallDir = normalize(vec3(slant.x, -1.0, slant.y));
    vec3 toCam = normalize(cameraPosition - worldCenter);
    vec3 sRight = normalize(cross(fallDir, toCam) + vec3(0.0001, 0.0, 0.0));
    vec3 sUp = -fallDir;
    float streakW = 0.016 + baseScale * 0.012;
    float streakH = (0.48 + speed * 0.42) * mix(0.75, 1.25, rain);
    localOffset = sRight * (position.x * streakW) + sUp * (position.y * streakH);
  } else {
    float fallRate = (0.048 + speed * 0.036) * mix(1.0, 0.72, wWinter);
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.35 + cycle * 10.6;

    float ang = uTime * (1.2 + speed * 1.4) + phase * 6.283185;
    float flutterX = sin(ang) * 0.55 * wAutumn + cos(ang * 0.85) * 0.42 * wWinter + sin(ang * 0.9) * 0.45 * wSpring;
    float flutterZ = sin(ang * 2.0) * 0.28 * wAutumn + sin(ang * 0.85) * 0.42 * wWinter + cos(ang * 0.75) * 0.38 * wSpring;

    vec2 drift = uWindDir * uTime * (0.24 + windStrength * 0.38) * (0.65 + speed * 0.5);
    vec2 xz = aHomePos.xz + drift + vec2(flutterX, flutterZ);
    xz.x = mod(xz.x + 11.5, 23.0) - 11.5;
    xz.y = mod(xz.y + 9.5, 19.0) - 9.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    float sz = baseScale * (0.082 * wSpring + 0.135 * wAutumn + 0.095 * wWinter) / max(seasonActive, 0.001);
    float spin = uTime * (1.7 + speed * 2.1) + phase * 12.56637;
    float cs = cos(spin);
    float sn = sin(spin);
    float tumble = mix(1.0, 0.36 + 0.64 * abs(sin(spin * 0.73 + aSeed.w * 6.283185)), clamp(wSpring + wAutumn, 0.0, 1.0));

    vec2 q = vec2(position.x * cs - position.y * sn, (position.x * sn + position.y * cs) * tumble);
    localOffset = (camRight * q.x + camUp * q.y) * sz;
  }

  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + localOffset, 1.0);
}
`,ag=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec4 uEnvWeights;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform float uBlueprintMix;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vec2 p = vUv * 2.0 - 1.0;

  if (vRainMode > 0.5) {
    float edgeX = 1.0 - smoothstep(0.15, 1.0, abs(p.x));
    float edgeY = 1.0 - smoothstep(0.08, 1.0, abs(p.y));
    float alpha = edgeX * edgeY * (0.24 + 0.34 * uWeather.z);
    if (alpha < 0.015) discard;
    vec3 rainCol = mix(uHorizonColor, vec3(0.76, 0.86, 0.96), 0.52);
    gl_FragColor = vec4(rainCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  if (vSeasonActive < 0.008) discard;

  float invAct = 1.0 / max(vSeasonActive, 0.001);
  float wSp = uSeasonWeights.x * invAct;
  float wAu = uSeasonWeights.z * invAct;
  float wWi = uSeasonWeights.w * invAct;

  // Sakura heart-oval SDF
  vec2 sp = vec2(p.x * 1.15, p.y - 0.18 * sqrt(abs(p.x) + 0.001));
  float dSakura = length(sp * vec2(1.0, 0.86));
  float mSakura = 1.0 - smoothstep(0.56, 0.86, dSakura);
  vec3 cSakura = mix(vec3(0.94, 0.56, 0.70), vec3(0.99, 0.78, 0.86), 1.0 - smoothstep(0.1, 0.75, dSakura));

  // Autumn maple leaf silhouette SDF
  float aTheta = atan(p.y, p.x + 0.00001);
  float rMaple = length(p);
  float lobes = 0.62 + 0.24 * cos(aTheta * 5.0 - 1.57079) * smoothstep(-0.85, 0.15, p.y);
  float mMaple = 1.0 - smoothstep(lobes - 0.14, lobes + 0.08, rMaple);
  float huePick = fract(vSeed.w * 2.917);
  vec3 cMaple = huePick < 0.45
    ? mix(vec3(0.68, 0.11, 0.08), vec3(0.86, 0.26, 0.10), huePick / 0.45)
    : mix(vec3(0.86, 0.38, 0.10), vec3(0.92, 0.64, 0.14), (huePick - 0.45) / 0.55);

  // Winter radial crystal snowflake SDF
  float sTheta = aTheta;
  float rSnow = rMaple;
  float crystal = 0.54 + 0.30 * abs(cos(sTheta * 3.0));
  float mSnow = (1.0 - smoothstep(0.14, crystal, rSnow)) * 0.82 + (1.0 - smoothstep(0.0, 0.45, rSnow)) * 0.35;
  vec3 cSnow = vec3(0.90, 0.94, 1.0);

  float shapeMask = mSakura * wSp + mMaple * wAu + mSnow * wWi;
  float rainAtten = 1.0 - uWeather.z * 0.45;
  float diurnalDim = mix(0.42, 0.86, clamp(uEnvWeights.x * 1.2 + 0.1, 0.0, 1.0));
  float alpha = shapeMask * smoothstep(0.02, 0.22, vSeasonActive) * rainAtten * mix(diurnalDim, 0.78, wWi) * (1.0 - uBlueprintMix * 0.65);
  if (alpha < 0.02) discard;

  vec3 baseCol = cSakura * wSp + cMaple * wAu + cSnow * wWi;
  vec3 ambientLit = mix(uSkyMid * 0.48 + uNightWarmTint * 0.18, vec3(0.96), clamp(uEnvWeights.x * 1.1 + 0.12, 0.0, 1.0));
  vec3 driftCol = mix(baseCol * ambientLit, vec3(0.55, 0.84, 1.0), uBlueprintMix);
  gl_FragColor = vec4(driftCol, alpha);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,og=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec2 uGlowWeights;

varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float isEmber = step(0.72, aSeed.w);
  vIsEmber = isEmber;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  float sz;
  float pulse;

  if (isEmber > 0.5) {
    float life = fract(phase + uTime * (0.11 + speed * 0.09));
    float swirl = life * 5.4 + phase * 6.283185;
    float radius = 0.14 + life * 0.55;
    vec2 windShift = uWindDir * life * (0.35 + uWeather.w * 0.75);
    worldCenter = aHomePos + vec3(
      cos(swirl) * radius + windShift.x,
      life * 3.5,
      sin(swirl) * radius + windShift.y
    );
    float lifeEnv = smoothstep(0.0, 0.16, life) * (1.0 - smoothstep(0.35, 1.0, life));
    float flicker = 0.65 + 0.35 * sin(uTime * 6.8 + phase * 31.4);
    pulse = lifeEnv * flicker * uGlowWeights.y;
    sz = scale * mix(0.095, 0.045, life) * (0.7 + 0.4 * flicker);
  } else {
    float t = uTime * (0.55 + speed * 0.55);
    float p6 = phase * 6.283185;
    worldCenter = aHomePos + vec3(
      sin(t + p6) * 0.92 + cos(t * 0.47 + p6 * 1.7) * 0.42,
      sin(t * 1.33 + p6 * 2.1) * 0.38,
      cos(t * 0.89 + p6 * 1.3) * 0.92
    );
    float b0 = 0.5 + 0.5 * sin(uTime * (1.7 + speed * 1.4) + phase * 23.0);
    float b2 = b0 * b0;
    float blink = b2 * b2;
    pulse = (0.18 + 0.82 * blink) * uGlowWeights.x;
    sz = scale * (0.11 + 0.075 * blink);
  }

  vPulse = pulse;
  vec3 offset = (camRight * position.x + camUp * position.y) * (sz * step(0.004, pulse));
  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + offset, 1.0);
}
`,sg=`
varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  if (vPulse < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float core = exp(-r * r * 7.5);
  float halo = pow(max(1.0 - r, 0.0001), 2.4) * 0.55;
  float intensity = (core * 1.35 + halo) * vPulse;

  vec3 fireflyCol = mix(vec3(1.15, 0.72, 0.22), vec3(1.85, 1.32, 0.62), core);
  vec3 emberCol = mix(vec3(1.35, 0.42, 0.10), vec3(1.95, 1.08, 0.36), core);
  vec3 col = mix(fireflyCol, emberCol, vIsEmber) * intensity;

  gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,cg=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec3 uVaporWeights;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vKind;
varying float vLife;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float kind = aSeed.w < 0.34 ? 0.0 : (aSeed.w < 0.66 ? 1.0 : 2.0);
  vKind = kind;
  vPhase = phase;
  vLife = 0.5;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec2 sizeXY;

  if (kind < 0.5) {
    float steamGain = uVaporWeights.x;
    float life = fract(phase + uTime * (0.10 + speed * 0.075));
    vLife = life;
    float riseBoost = mix(1.0, 1.32, clamp((steamGain - 0.6) / 1.2, 0.0, 1.0));
    float swirlAng = life * 5.2 + phase * 6.283185;
    float swirlR = 0.16 + life * 0.62;
    vec2 windShift = uWindDir * life * (0.38 + uWeather.w * 0.85);
    worldCenter = aHomePos + vec3(
      cos(swirlAng) * swirlR + windShift.x,
      life * 3.15 * riseBoost,
      sin(swirlAng) * swirlR + windShift.y
    );

    float sz = scale * mix(0.42, 1.82, life) * mix(0.92, 1.18, clamp(steamGain * 0.5, 0.0, 1.0));
    sizeXY = vec2(sz, sz * 1.12);

    float bell = smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.22, 1.0, life));
    vAlpha = clamp(bell * 0.28 * steamGain, 0.0, 0.56);
  } else if (kind < 1.5) {
    float smokeGain = uVaporWeights.z;
    float life = fract(phase + uTime * (0.068 + speed * 0.044));
    vLife = life;
    float curlOsc = sin(uTime * 0.45 + phase * 9.0) * 0.55;
    float swirlAng = life * 4.4 + phase * 6.283185 + curlOsc;
    float safeLife = max(life, 0.0001);
    float swirlR = 0.06 + pow(safeLife, 1.12) * 0.48;
    vec2 windShift = uWindDir * pow(safeLife, 1.35) * (0.95 + uWeather.w * 1.45);
    worldCenter = aHomePos + vec3(
      cos(swirlAng) * swirlR + windShift.x,
      life * 3.5,
      sin(swirlAng) * swirlR + windShift.y
    );

    float smokeVisible = step(0.004, smokeGain);
    float sz = scale * mix(0.24, 1.15, pow(safeLife, 0.82)) * mix(0.90, 1.16, clamp(smokeGain * 0.7, 0.0, 1.0));
    sizeXY = vec2(sz, sz * 1.08) * smokeVisible;

    float bell = smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.32, 1.0, life));
    vAlpha = clamp(bell * 0.34 * smokeGain, 0.0, 0.54);
  } else {
    float mistGain = uVaporWeights.y;
    float angle = atan(aHomePos.z, aHomePos.x) + uTime * (0.018 + speed * 0.016) * (aSeed.w > 0.83 ? 1.0 : -1.0);
    float radius = length(aHomePos.xz) + sin(uTime * 0.22 + phase * 6.283185) * 0.65;
    float bobY = sin(uTime * 0.35 + phase * 9.0) * 0.18;
    worldCenter = vec3(cos(angle) * radius, aHomePos.y + bobY, sin(angle) * radius);

    float breath = 0.88 + 0.18 * sin(uTime * 0.32 + phase * 6.283185);
    float mistVisible = step(0.004, mistGain);
    sizeXY = vec2(scale * 3.8 * breath, scale * 1.45 * breath) * mistVisible;
    vAlpha = clamp(0.24 * mistGain * (0.72 + 0.28 * sin(uTime * 0.4 + phase * 11.0)), 0.0, 0.42);
  }

  vec3 offset = camRight * (position.x * sizeXY.x) + camUp * (position.y * sizeXY.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + offset, 1.0);
}
`,lg=`
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uBlueprintMix;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vKind;
varying float vLife;

void main() {
  if (vAlpha < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x + 0.00001);
  float wisp = 0.84 + 0.12 * sin(ang * 3.0 + vPhase * 18.0) + 0.08 * cos(ang * 5.0 - vPhase * 13.0);
  float soft = 1.0 - smoothstep(0.05, wisp, r);
  float puff = soft * soft * (1.0 - 0.18 * r);
  float alpha = puff * vAlpha;
  if (alpha < 0.006) discard;

  float dayMix = clamp(uEnvWeights.x * 1.1 + 0.1, 0.0, 1.0);
  vec3 col;
  if (vKind < 0.5) {
    vec3 dayVapor = mix(uHorizonColor, vec3(0.95, 0.97, 1.0), 0.52);
    vec3 nightSteam = mix(uSkyMid * 0.55 + vec3(0.16, 0.20, 0.26), uNightWarmTint * 0.65, 0.48);
    col = mix(nightSteam, dayVapor, dayMix);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.42, 0.74, 0.98), uBlueprintMix * 0.85);
      alpha *= (1.0 - uBlueprintMix * 0.55);
    }
  } else if (vKind < 1.5) {
    vec3 daySmoke = mix(vec3(0.56, 0.55, 0.53), uHorizonColor * 0.90, 0.30);
    vec3 twilightSmoke = mix(uSkyMid * 0.48 + vec3(0.16, 0.17, 0.20), uNightWarmTint * 0.62, 0.42);
    vec3 smokeCol = mix(twilightSmoke, daySmoke, dayMix);
    float flueEmber = (1.0 - smoothstep(0.0, 0.30, vLife)) * clamp(uEnvWeights.y * 0.45 + 0.12, 0.0, 0.85);
    col = smokeCol + uNightWarmTint * (flueEmber * 0.36);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.45, 0.76, 0.98), uBlueprintMix);
      alpha *= (1.0 - uBlueprintMix * 0.85);
    }
  } else {
    col = mix(uHorizonColor * 0.92, uSkyMid * 0.85 + vec3(0.12), 0.35);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.38, 0.70, 0.96), uBlueprintMix * 0.85);
      alpha *= (1.0 - uBlueprintMix * 0.65);
    }
  }
  if (alpha < 0.006) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function ug(e,t,n,r,i,a){let o=new M(1,1);o.setAttribute(`aHomePos`,new l(r,3)),o.setAttribute(`aSeed`,new l(i,4));let s=new x(o,a,t);s.name=e,s.count=n,s.frustumCulled=!1,s.renderOrder=e===`CP_Night_Glow`?12:10;let c=new k;for(let e=0;e<t;e+=1)s.setMatrixAt(e,c);return s.instanceMatrix.needsUpdate=!0,s}function dg(e,t,n){let r=tg(20261220),i=new b;i.name=`CP_Particle_Pools`;let a=e.landmarks.find(e=>e.id===`jp`),o=e.landmarks.find(e=>e.id===`hq`),s=e.landmarks.find(e=>e.id===`pillsreminder`),c=a?a.threePos[0]:-7.6,l=a?a.threePos[1]+.35:2,u=a?a.threePos[2]:-2.2,f=new Float32Array(630),p=new Float32Array(840);for(let e=0;e<uh;e+=1){f[e*3]=(r()*2-1)*11.5,f[e*3+1]=.5+r()*10.5,f[e*3+2]=(r()*2-1)*9.5;let t=e*.61803398875%1;p[e*4]=r(),p[e*4+1]=.45+r()*.95,p[e*4+2]=.72+r()*.68,p[e*4+3]=t}let m=new d({vertexShader:ig,fragmentShader:ag,uniforms:{uTime:t.uTime,uSeasonWeights:t.uSeasonWeights,uWeather:t.uWeather,uWindDir:t.uWindDir,uEnvWeights:t.uEnvWeights,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uBlueprintMix:t.uBlueprintMix},transparent:!0,depthWrite:!1,blending:1,side:2}),h=ug(`CP_Seasonal_Drifters`,uh,n?dh:uh,f,p,m),g=new Float32Array(480),_=new Float32Array(640),v=[o?[o.threePos[0],o.threePos[1]+.55,o.threePos[2]]:[.4,3.1,.2],s?[s.threePos[0],s.threePos[1]+.85,s.threePos[2]]:[-6.4,1.6,4.8],[c-.8,l+.15,u+.6]];for(let e=0;e<fh;e+=1){let t=(e*.61803398875+.17)%1;if(t>=.72){let t=v[e%v.length];g[e*3]=t[0]+(r()*2-1)*1.45,g[e*3+1]=t[1]+r()*.45,g[e*3+2]=t[2]+(r()*2-1)*1.35}else{let t=r()*Math.PI*2,n=Math.sqrt(r())*11.8;g[e*3]=Math.cos(t)*n,g[e*3+1]=1+r()*3.2,g[e*3+2]=Math.sin(t)*n*.88}_[e*4]=r(),_[e*4+1]=.5+r()*.85,_[e*4+2]=.75+r()*.65,_[e*4+3]=t}let y={value:new R(0,0)},x=new d({vertexShader:og,fragmentShader:sg,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uGlowWeights:y},transparent:!0,depthWrite:!1,blending:2,side:2}),S=ug(`CP_Night_Glow`,fh,n?ph:fh,g,_,x),C=new Float32Array(324),w=new Float32Array(432);for(let e=0;e<mh;e+=1){let t=e%3,n=e/3|0,i;if(t===0){i=r()*.32;let t=n%3!=0,a=t?c-1.05:c,o=t?u+.92:u;C[e*3]=a+(r()*2-1)*.85,C[e*3+1]=l+r()*.2,C[e*3+2]=o+(r()*2-1)*.68,w[e*4+2]=.85+r()*.65}else if(t===1)i=.36+r()*.28,C[e*3]=gh+(r()*2-1)*.13,C[e*3+1]=_h+(r()*2-1)*.03,C[e*3+2]=eg+(r()*2-1)*.13,w[e*4+2]=.82+r()*.56;else{i=.68+r()*.3;let t=n*.61803398875%1*Math.PI*2+r()*.25,a=12.6+r()*4.2,o=10.8+r()*3.8;C[e*3]=Math.cos(t)*a,C[e*3+1]=.35+r()*1.05,C[e*3+2]=Math.sin(t)*o,w[e*4+2]=.9+r()*.6}w[e*4]=t===1?(n*.61803398875+.13)%1:r(),w[e*4+1]=.45+r()*.85,w[e*4+3]=i}let T={value:new U(.65,.15,.62)},E=new d({vertexShader:cg,fragmentShader:lg,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uBlueprintMix:t.uBlueprintMix,uVaporWeights:T},transparent:!0,depthWrite:!1,blending:1,side:2});E.customProgramCacheKey=()=>`cp-vapor-v2`;let D=ug(`CP_Vapor_Mist`,mh,n?hh:mh,C,w,E);i.add(h,S,D);let O=.65,k=.62;return{group:i,update:function(e,n,r){let i=e>0?Math.min(e,.1):.016,a=t.uSeasonWeights.value,o=t.uEnvWeights.value,s=t.uWeather.value,c=t.uTimePhase.value,l=s.z,u=a.x+a.z+a.w;h.visible=Math.max(u,l>.04?l:0)>.004;let d=o.z,f=o.y,p=d>.05&&l<.5?rg(.05,.24,d)*rg(.5,.12,l)*(.42+.58*ng(a.x+a.y+a.z*.6)):0,m=rg(.04,.24,f+d)*rg(.85,.22,l)*(.58+.42*a.w);y.value.set(p,m),S.visible=Math.max(p,m)>.004;let g=ng(a.w+d*.8),_=r===`jp`?1.8:1,v=1+.8*g,b=Math.min(.62*Math.max(_,v)*(r===`jp`?1.15:1),1.95),x=1-Math.exp(-3.5*i);O+=(b-O)*x;let C=.62*a.x+.38*a.y+.64*a.z+.96*a.w,w=1+.3*ng(f*.58+d*.52),E=r===`hq`?1.2:1,A=1-.55*rg(.35,.95,l),j=Math.min(C*w*E*A,1.45);k+=(j-k)*x;let M=Math.abs(c-.24),N=Math.exp(-(M/.11*(M/.11)))*.85,P=rg(.04,.65,l)*.9,F=d*.22,I=ng(Math.max(N,P,F));T.value.set(O,I,k),D.visible=Math.max(O,I,k)>.004},setTier:function(e){h.count=e?dh:uh,S.count=e?ph:fh,D.count=e?hh:mh},dispose:function(){h.geometry.dispose(),m.dispose(),S.geometry.dispose(),x.dispose(),D.geometry.dispose(),E.dispose(),i.clear()}}}var fg=2/46,pg=19.5,mg=14,hg=45,gg=90,_g=45,e_=1,t_=.25,n_=120;function r_(e,t){let n=Math.max(e_,t);return e<e_?e_:e>n?n:e}function i_(e){return Math.round(e*100)/100}function a_(e,t){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(e_,window.devicePixelRatio):e_,r=r_(Math.min(n,e),e),i=i_(r),a=16.67,o=0,s=0;function c(e){let n=i_(r_(e,r));Math.abs(n-i)<.01||(i=n,s=0,t(i))}return{sample:function(e,t){return t||!Number.isFinite(e)||e<=0||e>n_||(o+=1,s+=1,a+=(e-a)*fg,o<_g)||(a>pg&&s>=hg&&i>e_?(c(i-t_),a=17):a<mg&&s>=gg&&i<r&&(c(i+t_),a=16)),i},setDprCap:function(e){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(e_,window.devicePixelRatio):e_;r=r_(Math.min(n,e),e),a=16.67,o=0,s=0;let c=i_(r);Math.abs(c-i)>=.01&&(i=c,t(i))},reset:function(){a=16.67,o=0,s=0},getCurrentDpr:function(){return i},getEmaMs:function(){return a}}}var o_=[{origin:[-3.8,8.95,-6.4],length:14,baseRadius:2.4,rotSpeed:.28,modeFlag:0,tiltRad:Math.PI*.5-Math.PI/180*11,yawOffset:2.25,hex:`#FFCC7A`,peak:.34},{origin:[.4,4.95,.15],length:2.3,baseRadius:1.35,rotSpeed:0,modeFlag:1,tiltRad:.05,yawOffset:.4,hex:`#FFC074`,peak:.22},{origin:[-6.4,3.85,4.8],length:2.4,baseRadius:1.65,rotSpeed:0,modeFlag:2,tiltRad:.04,yawOffset:-.35,hex:`#FFB866`,peak:.21},{origin:[0,2.55,8.02],length:2.1,baseRadius:1.35,rotSpeed:0,modeFlag:3,tiltRad:.03,yawOffset:0,hex:`#FFD08A`,peak:.23}],s_=`
attribute vec3 aOrigin;
attribute vec4 aColor;
attribute vec4 aParams;
attribute vec2 aOrient;

uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vColor;
varying vec4 vParams;

vec3 rotateX(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}

vec3 rotateY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

void main() {
  vUv = uv;
  vColor = aColor;
  vParams = aParams;

  float coneLen = max(aParams.x, 0.01);
  float baseRad = max(aParams.y, 0.01);
  float rotSpeed = aParams.z;
  float tiltRad = aOrient.x;
  float yaw = uTime * rotSpeed + aOrient.y;

  // Non-uniform scale from unit cone (apex y=0, mouth y=-1) + exact inverse-transpose normal
  vec3 lp = vec3(position.x * baseRad, position.y * coneLen, position.z * baseRad);
  vec3 ln = normalize(vec3(normal.x / baseRad, normal.y / coneLen, normal.z / baseRad));

  lp = rotateY(rotateX(lp, tiltRad), yaw);
  ln = normalize(rotateY(rotateX(ln, tiltRad), yaw));

  vec4 wp = modelMatrix * vec4(aOrigin + lp, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * ln);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,c_=`
uniform float uTime;
uniform vec4 uEnvWeights;
uniform float uNightWeight;
uniform float uRainWetness;
uniform float uBlueprintMix;
uniform float uCutaway;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec4 vColor;
varying vec4 vParams;

void main() {
  float modeFlag = vParams.w;
  float gate = 0.0;

  if (modeFlag < 0.5) {
    // Slot #0: Rotating IELTS Lighthouse beam — fades in cleanly when uNightWeight > 0.25
    gate = smoothstep(0.25, 0.55, uNightWeight);
  } else if (modeFlag < 1.5) {
    // Slot #1: HQ Skylight sunbeam / warm glow shaft — fades cleanly when HQ roof lifts
    float nightGlow = smoothstep(0.22, 1.15, uEnvWeights.y);
    float dayShaft = smoothstep(0.42, 0.98, uEnvWeights.x) * 0.42;
    float cutawayFade = 1.0 - smoothstep(0.10, 0.50, uCutaway);
    gate = max(nightGlow, dayShaft) * cutawayFade;
  } else {
    // Slots #2 & #3: Apothecary Amber Halo & South Jetty Pierhead Beacon
    gate = smoothstep(0.22, 1.15, uEnvWeights.y);
  }

  if (gate < 0.002) discard;

  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float edgeFade = pow(max(abs(dot(N, V)), 0.0001), 1.75);

  float t = clamp(1.0 - vUv.y, 0.0, 1.0);
  float axialFade = smoothstep(0.0, 0.12, t) * pow(max(1.0 - t, 0.0001), 1.8);

  // Seam-free dust shimmer (integer multiples of 2*PI around vUv.x)
  float dust = 0.88
    + 0.08 * sin(vUv.x * 18.849556 + uTime * 0.42 - t * 6.0)
    + 0.04 * cos(vWorldPos.y * 4.7 - uTime * 0.85 + vUv.x * 31.415927);

  float rainScatter = 1.0 + clamp(uRainWetness, 0.0, 1.0) * 0.22;
  float faceWeight = gl_FrontFacing ? 1.0 : 0.72;
  float bpGain = mix(1.0, 0.62, uBlueprintMix);

  float alpha = clamp(edgeFade * axialFade * dust * gate * rainScatter * bpGain * faceWeight, 0.0, 1.0);
  if (alpha < 0.002) discard;

  // Blueprint drafting cyan beam with subtle axial range ticks
  float bpTick = 0.74 + 0.26 * smoothstep(0.84, 0.96, sin(t * 25.132741));
  vec3 bpCol = vec3(0.16, 0.58, 0.96) * bpTick;
  vec3 beamRgb = mix(vColor.rgb, bpCol, uBlueprintMix);

  // Strictly capped < 0.85 linear peak so Ultra HDR Bloom stays velvety and never blows out white
  vec3 outCol = min(beamRgb * vColor.a, vec3(0.82));

  gl_FragColor = vec4(outCol, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,l_=`
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  // Mid-fall ripple strictly pinned to 0 at crest (v=1) & sea splash (v=0)
  float pinMask = sin(clamp(uv.y, 0.0, 1.0) * 3.14159265);
  float flutter = sin(uv.y * 12.0 + uTime * 5.2 + uv.x * 6.2831853) * 0.015 * pinMask;
  vec3 displaced = position + normal * flutter;

  vec4 wp = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,u_=`
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform float uNightWeight;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uBlueprintMix;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

float wfHash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float wfNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = wfHash(i);
  float b = wfHash(i + vec2(1.0, 0.0));
  float c = wfHash(i + vec2(0.0, 1.0));
  float d = wfHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float wfStreak(vec2 p) {
  float n1 = wfNoise(p);
  float n2 = wfNoise(p * vec2(2.1, 1.8) + vec2(3.7, 1.9));
  float ridge = 1.0 - abs(n1 * 2.0 - 1.0);
  return mix(n1 * 0.64 + n2 * 0.36, ridge * ridge, 0.44);
}

void main() {
  // Dual-speed downward scrolling foaming streaks (v=1.0 crest -> v=0.0 sea splash)
  float sA = wfStreak(vec2(vUv.x * 5.8, vUv.y * 2.4 + uTime * 1.18));
  float sB = wfStreak(vec2(vUv.x * 11.5 + 0.41, vUv.y * 4.4 + uTime * 1.85));
  float streaks = smoothstep(0.24, 0.84, sA * 0.60 + sB * 0.40);

  // Frothy sea splash skirt (vUv.y < 0.15) & aerated overflow foam lip (vUv.y > 0.86)
  float splashRipple = 0.72 + 0.28 * sin(vUv.x * 26.0 + uTime * 7.2 + sB * 5.0);
  float baseFoam = (1.0 - smoothstep(0.0, 0.15, vUv.y)) * splashRipple;
  float crestRipple = 0.66 + 0.34 * sin(vUv.x * 20.0 - uTime * 4.6 + sA * 3.2);
  float crestFoam = smoothstep(0.86, 1.0, vUv.y) * crestRipple;
  float foamMask = clamp(streaks * 0.62 + baseFoam * 0.92 + crestFoam * 0.78, 0.0, 1.0);

  // Soft horizontal edge feathering
  float sideFeather = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

  vec3 N = normalize(vWorldNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(max(1.0 - clamp(dot(N, V), 0.0, 1.0), 0.0001), 2.5);

  // Diurnal thermal water palette: backlit emerald-teal by day, moonlit/lantern-kissed glow at night
  float nightW = clamp(uNightWeight, 0.0, 1.0);
  float dayW = clamp((1.0 - nightW * 0.85) * clamp(uEnvWeights.x * 1.15 + 0.10, 0.0, 1.0), 0.0, 1.0);
  float warmAmt = clamp(uEnvWeights.y, 0.0, 1.8);

  vec3 dayBody = mix(vec3(0.09, 0.34, 0.36), vec3(0.18, 0.56, 0.58), clamp(uWaterIrradiance, 0.0, 1.0))
    * mix(vec3(1.0), uDaySkyTint, 0.36);
  vec3 nightBody = vec3(0.05, 0.17, 0.22)
    + uNightWarmTint * (0.065 * warmAmt * (0.45 + 0.55 * vUv.y));
  vec3 waterBody = mix(nightBody, dayBody, dayW);

  vec3 dayFoam = mix(vec3(0.84, 0.94, 0.96), uDaySkyTint * 1.12, 0.26);
  vec3 nightFoam = mix(uSkyMid * 0.68 + vec3(0.16, 0.24, 0.30), uNightWarmTint * 0.82, 0.38 * clamp(warmAmt * 0.6, 0.0, 1.0));
  vec3 foamCol = mix(nightFoam, dayFoam, dayW);

  vec3 rimTint = mix(uHorizonColor * 0.72 + uNightWarmTint * 0.22, vec3(0.82, 0.95, 0.98), dayW);
  float baseMist = smoothstep(0.24, 0.0, vUv.y) * 0.16;

  vec3 liveCol = mix(waterBody, foamCol, foamMask) + rimTint * (fresnel * 0.34 + baseMist * 0.35);
  float liveAlpha = clamp((0.46 + foamMask * 0.48 + fresnel * 0.14) * sideFeather, 0.0, 0.95);

  // Blueprint drafting cyan flow vectors & datum rules (V-chevrons pointing downstream)
  float chevron = (vUv.y * 12.0 + uTime * 2.4 - abs(vUv.x - 0.5) * 2.2) * 6.2831853;
  float flowTicks = smoothstep(0.76, 0.95, sin(chevron));
  float streamLines = smoothstep(0.86, 0.98, abs(cos(vUv.x * 15.707963)));
  float edgeRules = smoothstep(0.18, 0.06, vUv.x) + smoothstep(0.82, 0.94, vUv.x);
  float datumEnds = (1.0 - smoothstep(0.0, 0.08, vUv.y)) + smoothstep(0.92, 1.0, vUv.y);

  vec3 bpCore = vec3(0.014, 0.045, 0.125);
  vec3 bpCol = bpCore
    + vec3(0.24, 0.78, 1.0) * clamp(flowTicks * 0.75 + streamLines * 0.42, 0.0, 1.1)
    + vec3(0.72, 0.92, 1.0) * clamp(edgeRules * 0.35 + datumEnds * 0.45, 0.0, 0.85);
  float bpAlpha = clamp((0.38 + flowTicks * 0.45 + streamLines * 0.25 + datumEnds * 0.30) * sideFeather, 0.0, 0.92);

  vec3 col = mix(liveCol, bpCol, uBlueprintMix);
  float alpha = mix(liveAlpha, bpAlpha, uBlueprintMix);
  if (alpha < 0.008) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function d_(e,t){let n=o_.length,r=new w(.12,1,1,20,1,!0);r.translate(0,-.5,0);let i=new Float32Array(n*3),a=new Float32Array(n*4),o=new Float32Array(n*4),s=new Float32Array(n*2),c=new P;for(let e=0;e<n;e+=1){let t=o_[e];i[e*3]=t.origin[0],i[e*3+1]=t.origin[1],i[e*3+2]=t.origin[2],c.set(t.hex),a[e*4]=c.r,a[e*4+1]=c.g,a[e*4+2]=c.b,a[e*4+3]=t.peak,o[e*4]=t.length,o[e*4+1]=t.baseRadius,o[e*4+2]=t.rotSpeed,o[e*4+3]=t.modeFlag,s[e*2]=t.tiltRad,s[e*2+1]=t.yawOffset}r.setAttribute(`aOrigin`,new l(i,3)),r.setAttribute(`aColor`,new l(a,4)),r.setAttribute(`aParams`,new l(o,4)),r.setAttribute(`aOrient`,new l(s,2));let u=new d({name:`Mat_CP_LightCones`,vertexShader:s_,fragmentShader:c_,uniforms:{uTime:e.uTime,uEnvWeights:e.uEnvWeights,uNightWeight:e.uNightWeight,uRainWetness:e.uRainWetness,uBlueprintMix:e.uBlueprintMix,uCutaway:t},transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,fog:!1});u.customProgramCacheKey=()=>`cp-lightcone-v3`;let f=new x(r,u,n);f.name=`CP_LightCones`,f.visible=!0,f.frustumCulled=!1,f.castShadow=!1,f.receiveShadow=!1,f.renderOrder=6;let p=new k;for(let e=0;e<n;e+=1)f.setMatrixAt(e,p);return f.instanceMatrix.needsUpdate=!0,f.updateMatrix(),f.matrixAutoUpdate=!1,{mesh:f,geometry:r,material:u}}function f_(e,t){let n=t.namedNodes?.get(`Mesh_Onsen_Waterfall`)??e.getObjectByName(`Mesh_Onsen_Waterfall`)??t.root.getObjectByName(`Mesh_Onsen_Waterfall`);if(!n)return null;if(n instanceof B)return n;let r=null;return n.traverse(e=>{!r&&e instanceof B&&(r=e)}),r}function p_(e,t,n){let r={value:0},i=d_(n,r);e.add(i.mesh);let a=new d({name:`Mat_CP_Waterfall_Flow`,vertexShader:l_,fragmentShader:u_,uniforms:{uTime:n.uTime,uDaySkyTint:n.uDaySkyTint,uNightWarmTint:n.uNightWarmTint,uNightWeight:n.uNightWeight,uEnvWeights:n.uEnvWeights,uWaterIrradiance:n.uWaterIrradiance,uSkyMid:n.uSkyMid,uHorizonColor:n.uHorizonColor,uBlueprintMix:n.uBlueprintMix},transparent:!0,depthWrite:!1,depthTest:!0,blending:1,side:2,fog:!1});a.customProgramCacheKey=()=>`cp-waterfall-v3`;let o=f_(e,t),s=null;o&&(s=o.material,o.material=a,o.visible=!0,o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=4);let c=!1;return{update:function(e,t,n){c||(r.value=n<=0?0:n>=1?1:n)},dispose:function(){c||(c=!0,i.mesh.removeFromParent(),i.geometry.dispose(),i.material.dispose(),o&&s&&(o.material=s,s=null),a.dispose())}}}var m_=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong`,h_=`chillpark_hk_weather_v1`,g_=9e5,__=72e5,e1=3500;function t1(e,t,n){return e<t?t:e>n?n:e}function n1(){try{let e=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,hour12:!1}).formatToParts(new Date),t=12,n=0;for(let r=0;r<e.length;r+=1){let i=e[r];if(i.type===`hour`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(t=e%24)}else if(i.type===`minute`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(n=e%60)}}return{hour:t,minute:n}}catch{let e=new Date;return{hour:(e.getUTCHours()+8)%24,minute:e.getUTCMinutes()}}}function r1(e,t){return e===0||e===1?{rainWeight:0,mistWeight:0,labelZh:`晴`,labelEn:`Clear`}:e===2||e===3?{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}:e===45||e===48?{rainWeight:0,mistWeight:.55,labelZh:`薄霧`,labelEn:`Mist`}:e>=51&&e<=57?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:e>=61&&e<=67||e>=80&&e<=82?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:e>=95&&e<=99?{rainWeight:1,mistWeight:.6,labelZh:`雷雨`,labelEn:`Storm`}:t>=2.5?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:t>0?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}}function i1(e){if(!e||typeof e!=`object`)return!1;let t=e;return typeof t.temperature_2m==`number`&&Number.isFinite(t.temperature_2m)&&typeof t.weather_code==`number`&&Number.isFinite(t.weather_code)&&typeof t.wind_speed_10m==`number`&&Number.isFinite(t.wind_speed_10m)&&typeof t.precipitation==`number`&&Number.isFinite(t.precipitation)&&(t.is_day===0||t.is_day===1)}function a1(e,t,n){let r=r1(e.weather_code,e.precipitation),i=Math.max(0,e.wind_speed_10m);return{source:t,tempC:Math.round(e.temperature_2m*10)/10,weatherCode:e.weather_code,windKmh:Math.round(i*10)/10,rainWeight:r.rainWeight,mistWeight:r.mistWeight,windNorm:t1(i/35,.1,1),isDay:e.is_day===1,labelZh:r.labelZh,labelEn:r.labelEn,updatedAt:n}}function o1(){try{if(typeof window>`u`||!window.localStorage)return null;let e=window.localStorage.getItem(h_);if(!e)return null;let t=JSON.parse(e);if(!t||typeof t!=`object`)return null;let n=t;return typeof n.fetchedAt!=`number`||!Number.isFinite(n.fetchedAt)||!i1(n.current)?null:{fetchedAt:n.fetchedAt,current:n.current}}catch{return null}}function s1(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(h_,JSON.stringify(e))}catch{}}function c1(){let{hour:e}=n1(),t=e>=6&&e<18;return{source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:e>=5&&e<=8?.2:.08,windNorm:t1(10/35,.1,1),isDay:t,labelZh:`香港實時`,labelEn:`HK Live`,updatedAt:Date.now()}}function l1(e){let t=!1,n=!1,r=null,i=null,a=null;function o(n){t||e(n)}function s(){i!==null&&(clearTimeout(i),i=null),r&&=(r.abort(),null)}async function c(){if(t)return c1();s();let e=new AbortController;r=e,i=setTimeout(()=>{e.abort()},e1);try{let t=await fetch(m_,{signal:e.signal,cache:`no-store`});if(!t.ok)throw Error(`non-ok`);let n=await t.json();if(!n||!i1(n.current))throw Error(`invalid-payload`);let r=Date.now();s1({fetchedAt:r,current:n.current});let i=a1(n.current,`live`,r);return o(i),i}catch{let e=o1(),t=e?Date.now()-e.fetchedAt:-1;if(e&&t>=0&&t<=__){let t=a1(e.current,`cache`,e.fetchedAt);return o(t),t}let n=c1();return o(n),n}finally{r===e&&(i!==null&&(clearTimeout(i),i=null),r=null)}}return{start:function(){if(t||n)return;n=!0;let e=Date.now(),r=o1();if(r){let t=e-r.fetchedAt;t>=0&&t<g_?o(a1(r.current,`cache`,r.fetchedAt)):(t>=0&&t<=__&&o(a1(r.current,`cache`,r.fetchedAt)),c())}else c();a=setInterval(()=>{t||typeof document<`u`&&document.hidden||c()},g_)},refresh:c,getFallbackSnapshot:function(){return c1()},dispose:function(){t||(t=!0,s(),a!==null&&(clearInterval(a),a=null))}}}var u1=new WeakSet,d1=`
uniform float uTime;
uniform vec4 uWeather;
uniform vec2 uWindDir;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`,f1=`
#include <begin_vertex>
#if defined( USE_COLOR_ALPHA )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( color.a, 0.15, 1.0 );
#elif defined( USE_COLOR )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( 0.35 + position.y * 0.15, 0.2, 1.0 );
#else
  vDeciduousMask = 0.0;
  vSakuraMask = 0.0;
  vCardSeed = 0.5;
  float cpWindWeight = 0.5;
#endif
vec4 cpFolWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  cpFolWp = instanceMatrix * cpFolWp;
#endif
cpFolWp = modelMatrix * cpFolWp;
float cpWindPhase = dot( cpFolWp.xz, uWindDir ) * 0.48 + vCardSeed * 6.283185;
float cpGust = sin( uTime * ( 1.45 + uWeather.w * 0.35 ) + cpWindPhase );
float cpFlutter = sin( uTime * 3.85 + cpFolWp.x * 1.9 - cpFolWp.z * 1.6 + vCardSeed * 12.566 ) * 0.30;
float cpHeightEnv = clamp( 0.38 + cpFolWp.y * 0.14, 0.35, 1.15 );
float cpAmp = cpWindWeight * ( 0.032 + 0.048 * uWeather.w ) * cpHeightEnv;
vec2 cpPerp = vec2( -uWindDir.y, uWindDir.x );
vec2 cpDispXZ = uWindDir * ( ( cpGust * 0.78 + 0.22 ) * cpAmp ) + cpPerp * ( cpFlutter * cpAmp * 0.65 );
transformed.x += cpDispXZ.x;
transformed.z += cpDispXZ.y;
transformed.y -= abs( cpGust ) * cpAmp * 0.22;
`,p1=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform float uBlueprintMix;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
varying vec3 vFoliageWorldPos;
varying vec3 vFoliageWorldNormal;

vec3 linearToOklab( vec3 c ) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  vec3 lms = pow( max( vec3( l, m, s ), 1e-6 ), vec3( 0.33333334 ) );
  return vec3(
    0.2104542553 * lms.x + 0.7936177850 * lms.y - 0.0040720468 * lms.z,
    1.9779984951 * lms.x - 2.4285922050 * lms.y + 0.4505937099 * lms.z,
    0.0259040371 * lms.x + 0.7827717662 * lms.y - 0.8086757660 * lms.z
  );
}

vec3 oklabToLinear( vec3 lab ) {
  vec3 lms = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z
  );
  lms = lms * lms * lms;
  return max( vec3(
     4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.7076147010 * lms.z
  ), 0.0 );
}
`,m1=`
// Intentionally skip default vColor multiply because COLOR_0 encodes botanical masks/seeds
vec3 cpLab = linearToOklab( max( diffuseColor.rgb, vec3( 1e-5 ) ) );
float cpIsDeciduous = step( 0.45, vDeciduousMask );
float cpIsSakura = step( 0.45, vSakuraMask );

// Spring: warm sakura petal blush + fresh luminous spring shoots
vec3 cpSakuraTarget = vec3( clamp( cpLab.x + 0.25, 0.72, 0.90 ), 0.068 + 0.018 * vCardSeed, 0.006 + 0.010 * vCardSeed );
vec3 cpSpringLab = mix( cpLab + vec3( 0.042, -0.014, 0.024 ), mix( cpLab, cpSakuraTarget, 0.86 ), cpIsSakura );

// Summer: lush coastal emerald chlorophyll with subtle per-card tonal relief
vec3 cpSummerLab = cpLab + vec3( ( vCardSeed - 0.5 ) * 0.036, -0.010, 0.008 );

// Autumn: Kyoto maple crimson -> ginkgo gold on deciduous, warm olive undertone on evergreens
vec3 cpMapleLab = vec3( clamp( cpLab.x * 0.92, 0.36, 0.56 ), 0.155, 0.082 );
vec3 cpGinkgoLab = vec3( clamp( cpLab.x * 1.24, 0.62, 0.80 ), 0.032, 0.152 );
vec3 cpAutumnDecid = mix( cpMapleLab, cpGinkgoLab, smoothstep( 0.22, 0.82, vCardSeed ) );
vec3 cpAutumnLab = mix( cpLab + vec3( 0.006, 0.010, 0.022 ), cpAutumnDecid, cpIsDeciduous );

// Winter: cool evergreen needles + subtle upward frost dusting
vec3 cpWinterLab = cpLab + vec3( -0.022, -0.016, -0.030 );
if ( uWeather.x > 0.004 ) {
  float cpFrost = smoothstep( 0.30, 0.86, vFoliageWorldNormal.y ) * uWeather.x * 0.50;
  cpWinterLab = mix( cpWinterLab, vec3( 0.87, -0.006, -0.018 ), cpFrost );
}

vec3 cpFinalLab =
  cpSpringLab * uSeasonWeights.x +
  cpSummerLab * uSeasonWeights.y +
  cpAutumnLab * uSeasonWeights.z +
  cpWinterLab * uSeasonWeights.w;
diffuseColor.rgb = oklabToLinear( cpFinalLab );
`,h1=`
if ( uWeather.y > 0.004 && vDeciduousMask > 0.45 && vCardSeed < uWeather.y * 0.78 ) {
  discard;
}
#include <alphatest_fragment>
`,g1=`
if ( uBlueprintMix > 0.001 ) {
  vec3 bpFolN = normalize( vFoliageWorldNormal );
  if ( !gl_FrontFacing ) bpFolN = -bpFolN;
  vec3 bpFolV = normalize( cameraPosition - vFoliageWorldPos );
  float bpFolRim = smoothstep( 0.18, 0.82, pow( 1.0 - clamp( abs( dot( bpFolN, bpFolV ) ), 0.0, 1.0 ), 2.2 ) );
  float bpFolCrown = 0.78 + 0.22 * clamp( bpFolN.y * 0.5 + 0.5, 0.0, 1.0 ) + ( vCardSeed - 0.5 ) * 0.10;
  vec3 bpFolBase = vec3( 0.015, 0.056, 0.165 ) * bpFolCrown;
  vec3 bpFolEdge = vec3( 0.52, 0.84, 0.99 ) * ( bpFolRim * 0.72 );
  outgoingLight = mix( outgoingLight, bpFolBase + bpFolEdge, uBlueprintMix );
}
#include <opaque_fragment>
`;function _1(e,t){let n=new A({depthPacking:C,map:e,alphaTest:.45,side:2});return n.vertexColors=!0,n.customProgramCacheKey=()=>`cp-foliage-depth-v1`,n.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${d1}
${e.vertexShader}`.replace(`#include <begin_vertex>`,f1),e.fragmentShader=`
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;

${e.fragmentShader}`.replace(`#include <alphatest_fragment>`,h1)},n.needsUpdate=!0,n}function e0(e,t,n){e.vertexColors=!0,e.alphaTest=.45,e.side=2,e.alphaToCoverage=!n,u1.has(e)||(u1.add(e),e.customProgramCacheKey=()=>`cp-foliage-v1`,e.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uSeasonWeights=t.uSeasonWeights,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.uniforms.uBlueprintMix=t.uBlueprintMix,e.vertexShader=`${d1}
varying vec3 vFoliageWorldPos;
varying vec3 vFoliageWorldNormal;
${e.vertexShader}`.replace(`#include <begin_vertex>`,f1).replace(`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 cpFolPosW = vec4( transformed, 1.0 );
vec3 cpFolWn = objectNormal;
#ifdef USE_INSTANCING
  cpFolPosW = instanceMatrix * cpFolPosW;
  cpFolWn = mat3( instanceMatrix ) * cpFolWn;
#endif
cpFolPosW = modelMatrix * cpFolPosW;
vFoliageWorldPos = cpFolPosW.xyz;
vFoliageWorldNormal = normalize( mat3( modelMatrix ) * cpFolWn );
`),e.fragmentShader=`${p1}
${e.fragmentShader}`.replace(`#include <color_fragment>`,m1).replace(`#include <alphatest_fragment>`,h1).replace(`#include <opaque_fragment>`,g1)},e.needsUpdate=!0)}function t0(e,t,n){let r=new Map;for(let i=0;i<e.length;i++){let a=e[i],o=Array.isArray(a.material)?a.material:[a.material],s=null;for(let e=0;e<o.length;e++){let r=o[e];r instanceof K&&(e0(r,t,n),s===null&&r.map&&(s=r.map))}let c=r.get(s);c||(c=_1(s,t),r.set(s,c)),a.customDepthMaterial=c}}var n0=new WeakSet,r0=`
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,i0=`
#include <worldpos_vertex>
vec4 cpWp = vec4( transformed, 1.0 );
vec3 cpWn = objectNormal;
#ifdef USE_BATCHING
  cpWp = batchingMatrix * cpWp;
  cpWn = mat3( batchingMatrix ) * cpWn;
#endif
#ifdef USE_INSTANCING
  cpWp = instanceMatrix * cpWp;
  cpWn = mat3( instanceMatrix ) * cpWn;
#endif
cpWp = modelMatrix * cpWp;
vCpWorldPos = cpWp.xyz;
vCpWorldNormal = normalize( mat3( modelMatrix ) * cpWn );
`,a0=`
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec4 uMeltZones[ 6 ];
uniform float uBakedAOStrength;
uniform float uRainWetness;
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;

float cpHash21( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}

float cpNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix(
    mix( cpHash21( i ), cpHash21( i + vec2( 1.0, 0.0 ) ), f.x ),
    mix( cpHash21( i + vec2( 0.0, 1.0 ) ), cpHash21( i + vec2( 1.0, 1.0 ) ), f.x ),
    f.y
  );
}

float cpPuddleFbm( vec2 p ) {
  return cpNoise2( p * 0.55 ) * 0.65 + cpNoise2( mat2( 0.8, -0.6, 0.6, 0.8 ) * p * 1.35 ) * 0.35;
}
`,o0=`
float cpBakedAo = 1.0;
float cpWarmLm = 0.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec3 cpLm = texture2D( lightMap, vLightMapUv ).rgb;
    cpBakedAo = mix( 1.0, cpLm.r, uBakedAOStrength );
    cpWarmLm = cpLm.b;
    vec3 cpDayIrr = cpLm.g * uDaySkyTint * uEnvWeights.x * 2.35;
    float cpBreath = 1.0 + 0.05 * sin( uTime * 1.45 + vCpWorldPos.x * 0.73 + vCpWorldPos.z * 0.91 )
                                * sin( uTime * 0.68 + vCpWorldPos.y * 1.1 );
    vec3 cpWarmIrr = cpWarmLm * uNightWarmTint * ( uEnvWeights.y + uEnvWeights.w ) * 3.35 * cpBreath * ( 1.0 + 0.16 * cpPuddleMask * uRainWetness );
    irradiance += ( cpDayIrr + cpWarmIrr ) * lightMapIntensity;
  #endif
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
    #if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
      iblIrradiance += getIBLIrradiance( geometryNormal );
    #endif
  #endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
  radiance += iblRadiance;
#endif
`,s0=`
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  reflectedLight.indirectDiffuse *= cpBakedAo;
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float cpDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( cpDotNV, cpBakedAo, material.roughness );
  #endif
#endif
`,c0=`
if ( uRainWetness > 0.004 && cpPuddleMask > 0.004 && uBlueprintMix < 0.995 ) {
  vec3 cpWetN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) cpWetN = -cpWetN;
  vec3 cpWetV = normalize( cameraPosition - vCpWorldPos );
  float cpWetF = pow( 1.0 - max( dot( cpWetN, cpWetV ), 0.0 ), 3.2 );
  float cpRainRip = 0.90 + 0.10 * sin( vCpWorldPos.x * 11.0 + uTime * 5.2 ) * cos( vCpWorldPos.z * 11.0 - uTime * 4.6 );
  vec3 wetSkyRefl = mix( uHorizonColor, uSkyMid, 0.35 ) * ( 0.55 + 0.65 * cpWetF );
  vec3 wetWarmRefl = uNightWarmTint * cpWarmLm * ( 0.85 + 0.90 * cpWetF ) * clamp( uEnvWeights.y, 0.25, 1.8 );
  outgoingLight += ( wetSkyRefl * 0.42 + wetWarmRefl * 0.52 ) * cpRainRip * cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix );
}
if ( uBlueprintMix > 0.001 ) {
  vec3 bpN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) bpN = -bpN;
  vec3 bpV = normalize( cameraPosition - vCpWorldPos );
  vec3 bpPaper = vec3( 0.010, 0.036, 0.105 ) * ( 0.74 + 0.26 * cpBakedAo )
               + vec3( 0.006, 0.016, 0.036 ) * clamp( bpN.y, 0.0, 1.0 );
  float yS = vCpWorldPos.y * 2.0;
  float yLine = ( 1.0 - smoothstep( 0.0, max( fwidth( yS ), 1e-4 ) * 1.35, abs( fract( yS - 0.5 ) - 0.5 ) ) )
              * ( 1.0 - smoothstep( 0.92, 0.99, abs( bpN.y ) ) );
  vec2 gXZ = abs( fract( vCpWorldPos.xz - 0.5 ) - 0.5 ) / max( fwidth( vCpWorldPos.xz ), vec2( 1e-4 ) );
  float deckGrid = ( 1.0 - min( min( gXZ.x, gXZ.y ), 1.0 ) ) * smoothstep( 0.82, 0.96, abs( bpN.y ) ) * 0.26;
  float fresnelChalk = smoothstep( 0.22, 0.78, pow( 1.0 - clamp( abs( dot( bpN, bpV ) ), 0.0, 1.0 ), 2.6 ) ) * 0.80;
  float lmGold = clamp( uBpAccent * 0.55 + cpWarmLm * 0.45, 0.0, 1.0 );
  vec3 bpCol = bpPaper
             + vec3( 0.56, 0.86, 0.98 ) * clamp( yLine * 0.72 + deckGrid + fresnelChalk, 0.0, 1.0 )
             + vec3( 0.92, 0.58, 0.16 ) * ( lmGold * ( 0.35 + 0.45 * fresnelChalk ) );
  outgoingLight = mix( outgoingLight, bpCol, uBlueprintMix );
}
#include <opaque_fragment>
`,l0=`
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,u0=`
if ( uBlueprintMix > 0.001 ) {
  vec3 bpN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) bpN = -bpN;
  vec3 bpV = normalize( cameraPosition - vCpWorldPos );
  vec3 bpPaper = vec3( 0.010, 0.036, 0.105 ) + vec3( 0.006, 0.016, 0.036 ) * clamp( bpN.y, 0.0, 1.0 );
  float yS = vCpWorldPos.y * 2.0;
  float yLine = ( 1.0 - smoothstep( 0.0, max( fwidth( yS ), 1e-4 ) * 1.35, abs( fract( yS - 0.5 ) - 0.5 ) ) )
              * ( 1.0 - smoothstep( 0.92, 0.99, abs( bpN.y ) ) );
  float fresnelChalk = smoothstep( 0.22, 0.78, pow( 1.0 - clamp( abs( dot( bpN, bpV ) ), 0.0, 1.0 ), 2.6 ) ) * 0.80;
  float lmGold = clamp( uBpAccent * 0.30, 0.0, 1.0 );
  vec3 bpCol = bpPaper
             + vec3( 0.56, 0.86, 0.98 ) * clamp( yLine * 0.58 + fresnelChalk, 0.0, 1.0 )
             + vec3( 0.92, 0.58, 0.16 ) * ( lmGold * ( 0.35 + 0.45 * fresnelChalk ) );
  outgoingLight = mix( outgoingLight, bpCol, uBlueprintMix );
}
#include <opaque_fragment>
`,d0=`
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
uniform float uBlueprintMix;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,f0=`
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
if ( uBlueprintMix > 0.001 ) {
  float bpGlassEdge = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 2.2 );
  vec3 bpGlassCol = mix( vec3( 0.012, 0.050, 0.145 ), vec3( 0.22, 0.74, 0.98 ), bpGlassEdge );
  outgoingLight = mix( outgoingLight, bpGlassCol, uBlueprintMix );
  diffuseColor.a = mix( diffuseColor.a, clamp( 0.24 + bpGlassEdge * 0.52, 0.0, 0.86 ), uBlueprintMix );
}
#include <opaque_fragment>
`;function p0(e,t,n){if(e.aoMap=null,e.lightMap=t,e.lightMapIntensity=1,n0.has(e))return;n0.add(e);let r=e.name===`Mat_Basalt_Plinth`||e.name===`Mat_Basalt_Paver`,i=r?`cp-terrain-v3`:`cp-arch-v3`,a=`
#include <color_fragment>
float cpSnowMask = 0.0;
float cpPuddleMask = 0.0;
if ( uWeather.x > 0.004 ) {
  float cpUpMask = smoothstep( 0.54, 0.84, vCpWorldNormal.y );
  float cpSeaGuard = smoothstep( 0.10, 0.40, vCpWorldPos.y );
  float cpEdgeNoise = 0.075 * sin( vCpWorldPos.x * 2.4 + vCpWorldPos.z * 2.1 )
                    + 0.045 * cos( vCpWorldPos.x * 5.3 - vCpWorldPos.z * 4.7 );
  float cpMelt = 0.0;
  for ( int i = 0; i < 6; i++ ) {
    vec3 dp = vCpWorldPos - uMeltZones[ i ].xyz;
    float d2 = dot( dp.xz, dp.xz ) * uMeltZones[ i ].w + ( dp.y * dp.y ) * ( uMeltZones[ i ].w * 0.28 ) + cpEdgeNoise;
    cpMelt = max( cpMelt, smoothstep( 1.0, 0.28, d2 ) );
  }
  cpSnowMask = clamp( cpUpMask * cpSeaGuard * uWeather.x * ( 1.0 - cpMelt * 0.96 ), 0.0, 1.0 );
  float cpMeltRim = smoothstep( 0.12, 0.58, cpMelt ) * ( 1.0 - smoothstep( 0.68, 0.96, cpMelt ) ) * cpUpMask * uWeather.x;
  diffuseColor.rgb *= mix( 1.0, 0.78, cpMeltRim );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.76, 0.82, 0.90 ), cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  float cpNoSnow = 1.0 - smoothstep( 0.12, 0.30, cpSnowMask );
  float cpFlat = smoothstep( 0.65, 0.88, vCpWorldNormal.y );
  float cpFbm = cpPuddleFbm( vCpWorldPos.xz );
  float cpPool = smoothstep( 0.44, 0.66, cpFbm );
  cpPuddleMask = clamp( cpFlat * ( 0.18 + 0.82 * cpPool ) * cpNoSnow * ${r?`1.0`:`0.72`}, 0.0, 1.0 );
  float cpWallDamp = smoothstep( 0.20, 0.65, vCpWorldNormal.y ) * ( 1.0 - cpFlat ) * cpNoSnow;
  diffuseColor.rgb *= mix( 1.0, 0.62, cpPuddleMask * uRainWetness );
  diffuseColor.rgb *= mix( 1.0, ${r?`0.90`:`0.93`}, cpWallDamp * uRainWetness );
}
`,o={value:0};e.customProgramCacheKey=()=>i,e.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uDaySkyTint=n.uDaySkyTint,e.uniforms.uNightWarmTint=n.uNightWarmTint,e.uniforms.uHorizonColor=n.uHorizonColor,e.uniforms.uSkyMid=n.uSkyMid,e.uniforms.uEnvWeights=n.uEnvWeights,e.uniforms.uWeather=n.uWeather,e.uniforms.uMeltZones=n.uMeltZones,e.uniforms.uBakedAOStrength=n.uBakedAOStrength,e.uniforms.uRainWetness=n.uRainWetness,e.uniforms.uBlueprintMix=n.uBlueprintMix,e.uniforms.uBpAccent=o,e.vertexShader=`${r0}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,i0),e.fragmentShader=`${a0}
${e.fragmentShader}`.replace(`#include <color_fragment>`,a).replace(`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.08, cpPuddleMask * uRainWetness );
}
`).replace(`#include <lights_fragment_maps>`,o0).replace(`#include <aomap_fragment>`,s0).replace(`#include <opaque_fragment>`,c0)},e.needsUpdate=!0}function m0(e,t){if(e.aoMap=null,n0.has(e))return;n0.add(e);let n={value:1};e.customProgramCacheKey=()=>`cp-accent-v3`,e.onBeforeCompile=e=>{e.uniforms.uBlueprintMix=t.uBlueprintMix,e.uniforms.uBpAccent=n,e.vertexShader=`${r0}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,i0),e.fragmentShader=`${l0}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,u0)},e.needsUpdate=!0}function h0(e,t){e.transparent=!0,e.depthWrite=!1,e.side=2,e.forceSinglePass=!0,e.aoMap=null,e.name===`Mat_Glass_LowIron`?(e.roughness=.05,e.metalness=.04,e.opacity=.16):e.name===`Mat_Water_Onsen`&&(e.roughness=.09,e.metalness=.04,e.opacity=.82),n0.has(e)||(n0.add(e),e.customProgramCacheKey=()=>`cp-glass-v3`,e.onBeforeCompile=e=>{e.uniforms.uSkyMid=t.uSkyMid,e.uniforms.uHorizonColor=t.uHorizonColor,e.uniforms.uWaterIrradiance=t.uWaterIrradiance,e.uniforms.uBlueprintMix=t.uBlueprintMix,e.vertexShader=`${r0}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,i0),e.fragmentShader=`${d0}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,f0)},e.needsUpdate=!0)}function g0(e,t,n,r){t.channel=1,t.flipY=!1,t.colorSpace=``;for(let r=0;r<e.lightmappedMaterials.length;r++)p0(e.lightmappedMaterials[r],t,n);t0(e.foliageMeshes,n,r);for(let t=0;t<e.glassMaterials.length;t++)h0(e.glassMaterials[t],n);if(e.accentMaterials)for(let t=0;t<e.accentMaterials.length;t++)m0(e.accentMaterials[t],n)}var _0=new Set([`Mat_Metal_Silver`,`Mat_Brass_Warm`,`Mat_Miniature_Enamel`]),ev=new Set([`Screen_HQ_Left`,`Screen_HQ_Right`,`Prop_JP_OmikujiBox`,`Prop_HQ_EspressoCarafe`,`Prop_Pills_Sundial`,`Emissive_1TP_Signal`,`Mesh_Onsen_Waterfall`]);function tv(e,t,n){let r=e;for(;r&&r!==t;){if(n.has(r.name)||r.name.startsWith(`Pivot_`))return!0;r=r.parent}return!1}function nv(e){return e===`Mat_Glass_LowIron`||e===`Mat_Water_Onsen`}function rv(e){return e.name.startsWith(`Mat_Emissive_`)?!0:e.emissive.r>.001||e.emissive.g>.001||e.emissive.b>.001}function iv(e,t){return t.name===`Mat_Foliage_Atlas`||e.name.startsWith(`Foliage_`)}function av(e,t){let n=e;for(let e of Object.keys(n)){let r=n[e];typeof r==`object`&&r&&`isTexture`in r&&r.isTexture===!0&&t.add(r)}}function ov(e,t,n,r,i,a,o,s,c,l){let u=!1;return()=>{if(u)return;u=!0;let d=new Set,f=new Set,p=new Set([t,n]);e.traverse(e=>{if(!(e instanceof B))return;e.geometry&&d.add(e.geometry);let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e&&(f.add(e),av(e,p));e.customDepthMaterial&&(f.add(e.customDepthMaterial),av(e.customDepthMaterial,p))});for(let e of d)e.dispose();for(let e of p)e.dispose();for(let e of f)e.dispose();e.removeFromParent(),r.clear(),i.clear(),a.clear(),o.length=0,s.length=0,c.length=0,l.length=0}}async function sv(e,t,n,r){let i=e=>{n&&n(Math.max(0,Math.min(1,e)))};i(.02),await re.ready,i(.06);let a=t===`ultra`?e.assets.desktopGlb:e.assets.mobileGlb,o=t===`ultra`?e.assets.desktopLightmap:e.assets.mobileLightmap,c=e.assets.waterNormal,l=new ne;l.setMeshoptDecoder(re);let u=new f,d=0,p=0,m=0,h=()=>{i(.06+d*.68+p*.18+m*.06)},[g,_,v]=await Promise.all([l.loadAsync(a,e=>{e.lengthComputable&&e.total>0&&(d=Math.min(1,e.loaded/e.total),h())}),u.loadAsync(o).then(e=>(p=1,h(),e)),u.loadAsync(c).then(e=>(m=1,h(),e))]);(function(e){e.channel=1,e.flipY=!1,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=I,e.magFilter=W,e.wrapS=z,e.wrapT=z,e.needsUpdate=!0})(_),function(e){e.wrapS=s,e.wrapT=s,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=I,e.magFilter=W,e.needsUpdate=!0}(v);let y=g.scene;y.name=`ChillPark_Island_Root`,y.updateMatrixWorld(!0);let b=new Set;for(let t of e.landmarks)for(let e of t.pivots)b.add(e.name);for(let t of e.ambientPivots)b.add(t.name);if(e.cutawayRoofs)for(let t of e.cutawayRoofs)b.add(t.name);let x=new Set(ev);for(let e of b)x.add(e);if(e.codexProps)for(let t of e.codexProps)t.nodeName&&x.add(t.nodeName);let S=e.materials,C=new Map,w=new Map,T=new Map,E=[],D=new Set,O=new Set,k=new Set;y.traverse(e=>{b.has(e.name)?(C.set(e.name,e),w.set(e.name,e)):x.has(e.name)?w.set(e.name,e):e.name.startsWith(`Pivot_`)&&!(e instanceof B)&&(C.set(e.name,e),w.set(e.name,e));let t=tv(e,y,b);if(e!==y&&!t&&!x.has(e.name)&&(e.updateMatrix(),e.matrixAutoUpdate=!1),!(e instanceof B))return;if(e.name===`Mesh_Onsen_Waterfall`){e.castShadow=!1,e.receiveShadow=!1;return}let n=Array.isArray(e.material)?e.material:[e.material],r=!!e.geometry?.getAttribute(`uv1`),i=!!e.geometry?.attributes?.color;for(let t of n)t instanceof K&&(i&&!t.vertexColors&&(t.vertexColors=!0,t.needsUpdate=!0),rv(t)?(t.name&&T.set(t.name,t),e.name===`Emissive_1TP_Signal`&&T.set(`Emissive_1TP_Signal`,t),e.castShadow=!1,e.receiveShadow=!1):nv(t.name)?(t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,O.add(t),e.castShadow=!1,e.receiveShadow=t.name===`Mat_Water_Onsen`,e.renderOrder=t.name===`Mat_Water_Onsen`?1:2):iv(e,t)?(t.alphaTest=t.alphaTest>0?t.alphaTest:.45,t.side=2,E.push(e),e.castShadow=!e.name.includes(`Reeds`),e.receiveShadow=!0):t.name===`Mat_Miniature_Enamel`?(t.lightMap=null,t.aoMap=null,i&&(t.vertexColors=!0),t.needsUpdate=!0,k.add(t),e.castShadow=!0,e.receiveShadow=!0):(e.castShadow=!0,e.receiveShadow=!0,_0.has(t.name)||S?.[t.name]?.lightmapped===!1?(t.lightMap=null,t.aoMap=null,k.add(t)):r?(t.aoMap=null,D.add(t)):(t.lightMap=null,t.aoMap=null,k.add(t))))});for(let e of D)k.delete(e);let A=Array.from(D),j=Array.from(O),M=Array.from(k);if(r)for(let e=0;e<M.length;e+=1)m0(M[e],r);let N={root:y,pivots:C,namedNodes:w,emissiveMaterials:T,foliageMeshes:E,lightmappedMaterials:A,glassMaterials:j,accentMaterials:M,tierLoaded:t,dispose:ov(y,_,v,C,w,T,E,A,j,M)};return i(1),{world:N,lightmapTex:_,waterNormalTex:v}}var cv=`
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,lv=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec2 uWindDir;
uniform float uBlueprintMix;
uniform float uCloudCover;
uniform float uNightWeight;

varying vec3 vLocalDir;

const mat2 CLOUD_ROT = mat2(0.8, 0.6, -0.6, 0.8);
const vec3 BP_HORIZON = vec3(0.0070, 0.0356, 0.1070);
const vec3 BP_ZENITH = vec3(0.0037, 0.0168, 0.0513);

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.66 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.34 * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.57 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(17.3, 9.1);
  v += 0.29 * vnoise(p);
  p = CLOUD_ROT * p * 2.07 + vec2(31.7, 13.4);
  v += 0.14 * vnoise(p);
  return v;
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness, float t) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = smoothstep(0.26, 0.02, dist) * present;
  float twinkle = 0.72 + 0.28 * sin(t * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
  vec3 kelvin = mix(
    vec3(0.72, 0.85, 1.0),
    mix(vec3(0.98, 0.97, 0.94), vec3(1.0, 0.80, 0.58), smoothstep(0.55, 0.95, rnd.y)),
    smoothstep(0.15, 0.70, rnd.y)
  );
  return kelvin * (core * twinkle * brightness);
}

void main() {
  vec3 dir = normalize(vLocalDir);
  float elev = clamp(dir.y, 0.0, 1.0);
  float dirYFW = fwidth(dir.y);
  float t = mod(uTime, 3600.0);
  float snowW = uWeather.x;
  float rainW = uWeather.z;
  float windW = clamp(uWeather.w, 0.0, 2.0);
  float nightW = uNightWeight;
  float bpMix = clamp(uBlueprintMix, 0.0, 1.0);

  vec3 sky = uHorizonColor;
  vec3 sunD = normalize(uSunDir);
  vec3 moonD = normalize(uMoonDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float moonDot = max(dot(dir, moonD), 0.0);
  float sunVis = smoothstep(-0.14, 0.06, sunD.y);
  float moonVis = smoothstep(-0.02, 0.075, moonD.y) * smoothstep(0.08, 0.55, nightW);

  if (bpMix < 0.998) {
    // 3-stop architectural diurnal atmospheric gradient + horizon scattering veil
    float midBlend = smoothstep(0.02, 0.28, elev);
    float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
    sky = mix(uHorizonColor, uSkyMid, midBlend);
    sky = mix(sky, uSkyZenith, zenithBlend);
    sky = mix(sky, uHorizonColor, exp(-max(dir.y, 0.0) * 9.5) * 0.42);

    float aboveH = smoothstep(0.0, 0.055, dir.y);

    // Physical limb-darkened solar core + warm atmospheric Mie aureole (auto-masked below horizon)
    if (sunVis > 0.002 && aboveH > 0.001) {
      float sunCorona = pow(sunDot, 220.0) * 1.25 + pow(sunDot, 36.0) * 0.48 + pow(sunDot, 6.0) * 0.20;
      float sunDiscMask = smoothstep(0.99942, 0.99972, sunDot) * smoothstep(-0.015, 0.04, sunD.y);
      float sunMu = sqrt(clamp((sunDot - 0.99942) / 0.00058, 0.0, 1.0));
      vec3 solarCore = mix(uSunGlowColor * 1.32, vec3(1.68, 1.56, 1.40), pow(sunMu, 0.46)) * (0.74 + 0.26 * sunMu);
      vec3 sunCol = uSunGlowColor * (sunCorona * sunVis * (1.0 - rainW * 0.48))
                  + solarCore * (sunDiscMask * 1.55 * (1.0 - rainW * 0.72));
      sky += sunCol * aboveH;
    }

    // Tangent-projected lunar crescent disc + maria tint + delicate silver-blue Mie corona
    if (moonVis > 0.002 && aboveH > 0.001) {
      float moonHalo = pow(moonDot, 12.0) * 0.19 + pow(moonDot, 84.0) * 0.46;
      vec3 moonCol = vec3(0.62, 0.78, 0.98) * (moonHalo * (1.0 - rainW * 0.55));
      if (moonDot > 0.9985) {
        vec3 mUpRef = abs(moonD.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 mR = normalize(cross(mUpRef, moonD));
        vec3 mU = cross(moonD, mR);
        vec2 mP = vec2(dot(dir, mR), dot(dir, mU)) / 0.0165;
        float r2 = dot(mP, mP);
        float discEdge = 1.0 - smoothstep(0.82, 1.0, r2);
        vec3 mN = vec3(mP, sqrt(max(1.0 - r2, 0.0)));
        float crescent = smoothstep(-0.10, 0.26, dot(mN, normalize(vec3(0.72, 0.28, 0.63))));
        float mare = 0.86 + 0.14 * sin(mP.x * 5.2 + mP.y * 3.7) * cos(mP.y * 4.4 - mP.x * 2.8);
        vec3 lunarTint = mix(vec3(0.78, 0.86, 0.98), vec3(0.98, 0.99, 1.04), mare);
        moonCol += lunarTint * (discEdge * (0.11 + 1.32 * crescent) * mare * (1.0 - rainW * 0.72));
      }
      sky += moonCol * (moonVis * aboveH);
    }

    // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
    if (nightW > 0.004 && dir.y > 0.04) {
      float starMask = smoothstep(0.05, 0.32, dir.y) * nightW * (1.0 - rainW * 0.70);
      float moonClear = 1.0 - smoothstep(0.995, 0.9994, moonDot) * step(0.01, moonVis);

      vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
      float bandDist = abs(dot(dir, galNormal));
      float band = exp(-pow(bandDist, 1.55) * 9.5);
      float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
      float riftArg = bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0);
      float darkRift = 1.0 - 0.52 * exp(-(riftArg * riftArg));
      vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

      vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15, t) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65, t);
      sky += (milkyWay + stars * (1.0 + band * 0.65) * moonClear) * starMask;
    }

    // Midnight shooting stars (~9.2s periodic, ~90.5% 0-ALU early skip)
    if (uNightWeight > 0.55 && dir.y > 0.18 && bpMix < 0.95) {
      float meteorPhase = mod(uTime, 9200.0) / 9.2;
      float locT = fract(meteorPhase);
      if (locT < 0.095) {
        float slot = floor(meteorPhase);
        vec3 rnd = hash33(vec3(slot, slot * 1.73, 4.19));
        vec3 startD = normalize(vec3(rnd.x * 1.6 - 0.8, 0.42 + rnd.y * 0.42, rnd.z * 1.6 - 0.8));
        vec3 velD = normalize(cross(startD, vec3(0.2, 1.0, -0.3)) + vec3(0.0, -0.45, 0.0));
        float u = locT / 0.095;
        vec3 head = normalize(startD + velD * (u * 0.26));
        vec3 toDir = dir - head;
        float proj = clamp(dot(toDir, -velD), 0.0, 0.085);
        float perp = length(toDir + velD * proj);
        float tailT = 1.0 - proj / 0.085;
        float streak = smoothstep(0.0024, 0.0003, perp) * tailT * tailT * sin(u * 3.14159265) * smoothstep(0.18, 0.25, dir.y);
        vec3 meteorTint = mix(vec3(0.62, 0.86, 1.0), vec3(1.55, 1.48, 1.32), tailT);
        sky += meteorTint * (streak * smoothstep(0.55, 0.82, nightW) * (1.0 - rainW * 0.85));
      }
    }

    // Winter-night northern Aurora Borealis curtain (framed cleanly in visible northern horizon-to-mid sky)
    float auroraBand = 0.0;
    if (uWeather.x > 0.35 && uNightWeight > 0.45 && dir.z < -0.05 && dir.y > 0.022 && dir.y < 0.34 && bpMix < 0.95) {
      float aGate = smoothstep(0.35, 0.78, snowW)
                  * smoothstep(0.45, 0.82, nightW)
                  * smoothstep(0.05, 0.35, -dir.z)
                  * smoothstep(0.025, 0.058, dir.y)
                  * (1.0 - smoothstep(0.20, 0.32, dir.y));
      auroraBand = aGate;
      float aX = dir.x / max(-dir.z, 0.25);
      float w1 = 0.080 + 0.018 * sin(aX * 2.2 + t * 0.18) + 0.009 * sin(aX * 5.0 - t * 0.27);
      float w2 = 0.138 + 0.016 * cos(aX * 1.9 - t * 0.14) + 0.008 * sin(aX * 4.2 + t * 0.21);
      float r1 = 0.45 + 0.55 * sin(aX * 22.0 + 2.4 * sin(aX * 5.8 + t * 0.35) - t * 0.42);
      float r2 = 0.45 + 0.55 * cos(aX * 17.0 - 1.9 * cos(aX * 4.6 - t * 0.28) + t * 0.33);
      float d1 = dir.y - w1;
      float d2 = dir.y - w2;
      float s1 = smoothstep(-0.016, 0.012, d1) * exp(-max(d1, 0.0) * 14.5) * r1;
      float s2 = smoothstep(-0.016, 0.012, d2) * exp(-max(d2, 0.0) * 13.5) * r2;
      vec3 colEmerald = vec3(0.034, 0.651, 0.319);
      vec3 colCyan = vec3(0.026, 0.658, 0.521);
      vec3 colViolet = vec3(0.219, 0.262, 0.939);
      vec3 aCol1 = mix(mix(colEmerald, colCyan, smoothstep(0.012, 0.048, d1)), colViolet, smoothstep(0.048, 0.105, d1));
      vec3 aCol2 = mix(mix(colCyan, colViolet, smoothstep(0.010, 0.055, d2)), colViolet * 1.15, smoothstep(0.055, 0.105, d2));
      float latFade = exp(-aX * aX * 0.055);
      sky += (aCol1 * s1 + aCol2 * (s2 * 0.80)) * (0.78 * aGate * latFade * (1.0 - rainW * 0.55));
    }

    // Drifting sculpted 3-octave FBM cloud deck (visible down to horizon ridge dir.y > 0.012)
    if (dir.y > 0.012) {
      vec2 cUv = dir.xz / (dir.y + 0.18);
      vec2 drift = uWindDir * (t * (0.011 + 0.013 * windW));
      float cover = clamp(uCloudCover + rainW * 0.22, 0.18, 0.90);
      float n0 = fbm3(cUv * 0.58 + drift);
      float nWisp = vnoise(cUv * 1.85 - drift * 1.55);
      float thresh = mix(0.50, 0.22, clamp((cover - 0.18) / 0.72, 0.0, 1.0));
      float dens = smoothstep(thresh, thresh + mix(0.14, 0.22, rainW), n0 * 0.80 + nWisp * 0.20);
      if (dens > 0.002) {
        vec2 lOff = (nightW > 0.5 ? moonD.xz : sunD.xz) * 0.18;
        float edgeLit = clamp((n0 - fbm2((cUv + lOff) * 0.58 + drift)) * 3.6 + 0.50, 0.0, 1.0);
        float lowSun = smoothstep(-0.08, 0.10, sunD.y) * (1.0 - smoothstep(0.22, 0.55, sunD.y));
        float twilightW = smoothstep(0.18, 0.50, nightW) * (1.0 - smoothstep(0.72, 0.90, nightW));
        float mie = pow(sunDot, 5.0) * 0.72 + pow(sunDot, 18.0) * 1.05;

        // Crisp sunlit ivory cumulus by noon; luminous amber-peach Mie clouds at Golden Hour; dark slate strata in Storm
        vec3 dayBase = mix(uSkyMid * 0.62, vec3(0.36, 0.22, 0.28), lowSun * 0.58);
        vec3 dayTop = mix(vec3(1.06, 1.05, 1.03), uSunGlowColor * 1.24, lowSun * 0.82);
        vec3 dayCloud = mix(dayBase, dayTop, edgeLit);
        vec3 stormStrata = mix(vec3(0.06, 0.08, 0.13), uHorizonColor * 0.78 + vec3(0.14, 0.16, 0.22), edgeLit * (0.45 + 0.55 * nWisp));
        dayCloud = mix(dayCloud, stormStrata, rainW * 0.82);
        vec3 mieTint = mix(uSunGlowColor, vec3(1.08, 0.42, 0.20), lowSun * 0.50);
        dayCloud += mieTint * (lowSun * 0.32 * edgeLit + mie * (0.34 + 0.52 * lowSun) * (0.45 + 0.55 * edgeLit))
                  * sunVis * (1.0 - rainW * 0.65);

        // Twilight warm coral-gold underlit rims against deep indigo; Night silver-indigo moonlit edges
        vec3 nightBody = mix(uSkyZenith * 0.44, uSkyMid * 0.82, edgeLit * 0.65);
        vec3 twiRim = mix(vec3(0.86, 0.38, 0.24), uNightWarmTint * 0.95, edgeLit) * (0.28 + 0.72 * edgeLit) * (1.0 - rainW * 0.58);
        vec3 moonRim = vec3(0.52, 0.72, 1.0) * (0.24 + 0.88 * edgeLit) * (0.42 + pow(moonDot, 6.0) * 1.15) * moonVis * (1.0 - rainW * 0.52);
        vec3 nightCloud = nightBody + twiRim * (twilightW * 0.44) + moonRim * 0.48;
        nightCloud = mix(nightCloud, mix(vec3(0.05, 0.07, 0.12), uSkyMid * 0.68 + vec3(0.12, 0.14, 0.18), edgeLit * (0.40 + 0.60 * nWisp)), rainW * 0.78);

        vec3 cloudCol = mix(dayCloud, nightCloud, smoothstep(0.12, 0.68, nightW));
        float cloudAlpha = dens * smoothstep(0.014, 0.068, dir.y) * mix(0.80, 0.92, rainW) * (1.0 - auroraBand * 0.34);
        sky = mix(sky, cloudCol, cloudAlpha);
      }
    }
  }

  // Layered 360-degree Hong Kong harbour horizon silhouette (elev in [-0.01, +0.085])
  bool inRidgeBand = dir.y > -0.015 && dir.y < 0.095;
  float az = (inRidgeBand || bpMix > 0.004) ? atan(dir.z, dir.x + 1e-7) : 0.0;
  float bpRidgeLine = 0.0;

  if (inRidgeBand) {
    float farH = clamp(
      (0.022
        + 0.026 * sin(2.0 * az + 0.8)
        + 0.016 * sin(5.0 * az - 1.1)
        + 0.009 * cos(9.0 * az + 2.3)
        + 0.005 * sin(15.0 * az))
      * (0.45 + 0.55 * smoothstep(-0.3, 0.8, -sin(az - 0.4))),
      0.004,
      0.082
    );

    if (bpMix < 0.998) {
      float nearH = clamp(
        0.010
          + 0.015 * sin(3.0 * az - 0.5)
          + 0.009 * cos(7.0 * az + 1.7)
          + 0.005 * sin(13.0 * az - 0.9),
        0.0,
        0.046
      );
      float ridgeAA = max(dirYFW * 1.25, 0.0018);
      float farMask = 1.0 - smoothstep(farH - ridgeAA, farH + ridgeAA, dir.y);
      float nearMask = 1.0 - smoothstep(nearH - ridgeAA, nearH + ridgeAA, dir.y);
      float baseMist = exp(-max(dir.y, 0.0) * 42.0);

      vec3 farTint = mix(mix(uHorizonColor, uSkyMid * 0.62, 0.34), uHorizonColor, baseMist);
      vec3 nearTint = mix(mix(uHorizonColor, uSkyZenith * 0.42 + uSkyMid * 0.25, 0.48), uHorizonColor, baseMist);
      sky = mix(sky, farTint, farMask);
      sky = mix(sky, nearTint, nearMask);

      if (nightW > 0.35 && dir.y > 0.001 && dir.y < 0.018) {
        // Discrete twinkling HK harbour shoreline pinpoint clusters (zero continuous peach stripe)
        vec2 cityGrid = vec2(az * 135.0, dir.y * 420.0);
        vec2 cCell = floor(cityGrid);
        vec2 cF = fract(cityGrid) - 0.5;
        float cRnd = hash21(cCell);
        float cCluster = pow(0.5 + 0.5 * sin(az * 7.0 + 1.1) * cos(az * 13.0 - 0.6), 2.5);
        float cDot = (1.0 - smoothstep(0.06, 0.36, length(cF))) * pow(cRnd, 4.5) * step(0.62, cRnd);
        float cTwinkle = 0.72 + 0.28 * sin(t * (1.8 + cRnd * 3.0) + cRnd * 62.83);
        float cityBand = smoothstep(0.001, 0.004, dir.y) * (1.0 - smoothstep(0.004, 0.016, dir.y));
        float cityGlow = clamp(uEnvWeights.y * 0.28, 0.0, 0.45) * smoothstep(0.35, 0.80, nightW);
        vec3 cityTint = mix(uNightWarmTint, vec3(0.95, 0.96, 1.0), step(0.86, cRnd) * 0.45);
        sky += cityTint * (max(farMask, nearMask) * cityBand * cCluster * cDot * cTwinkle * cityGlow);
      }
    }

    if (bpMix > 0.004) {
      float crestFW = max(dirYFW * 1.15, 0.0008);
      bpRidgeLine = (1.0 - smoothstep(0.0, crestFW, abs(dir.y - farH))) * smoothstep(0.004, 0.012, dir.y);
    }
  }

  // Smooth Architectural Blueprint drafting sky with razor-thin branch-cut-free fwidth celestial hairlines
  if (bpMix > 0.004) {
    vec3 bpSky = mix(BP_HORIZON, BP_ZENITH, pow(elev, 0.75));
    float latWave = sin(12.0 * asin(clamp(dir.y, -0.9999, 0.9999)));
    float latLine = (1.0 - smoothstep(0.0, max(fwidth(latWave) * 1.15, 0.0025), abs(latWave)))
                  * smoothstep(0.008, 0.03, dir.y) * (1.0 - smoothstep(0.96, 0.995, dir.y));
    float lonWave = sin(6.0 * az);
    float lonLine = (1.0 - smoothstep(0.0, max(fwidth(lonWave) * 1.15, 0.0022), abs(lonWave)))
                  * (1.0 - smoothstep(0.78, 0.96, dir.y)) * smoothstep(0.006, 0.025, dir.y);
    float bpArc = max(max(latLine, lonLine) * 0.13, bpRidgeLine * 0.14);
    bpSky += vec3(0.42, 0.68, 0.96) * bpArc;
    sky = mix(sky, bpSky, bpMix);
  }

  // Exact zero-seam horizon clamp matching Ocean outer skirt in natural & Blueprint modes
  vec3 horizonBase = mix(uHorizonColor, BP_HORIZON, bpMix);
  sky = mix(horizonBase, sky, smoothstep(-0.006, 0.008, dir.y));

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function uv(e){let t=new S(280,32,16),n=new d({name:`Mat_SkyDome`,side:1,depthWrite:!1,fog:!1,uniforms:{uTime:e.uTime,uSunDir:e.uSunDir,uMoonDir:e.uMoonDir,uSkyZenith:e.uSkyZenith,uSkyMid:e.uSkyMid,uHorizonColor:e.uHorizonColor,uSunGlowColor:e.uSunGlowColor,uNightWarmTint:e.uNightWarmTint,uEnvWeights:e.uEnvWeights,uWeather:e.uWeather,uWindDir:e.uWindDir,uBlueprintMix:e.uBlueprintMix,uCloudCover:e.uCloudCover,uNightWeight:e.uNightWeight},vertexShader:cv,fragmentShader:lv});n.customProgramCacheKey=()=>`cp-sky-v3`;let r=new B(t,n);return r.name=`Sky_Dome`,r.frustumCulled=!1,r.renderOrder=-10,r.castShadow=!1,r.receiveShadow=!1,r}var dv=`chillpark_home_prefs_v1`,fv=`chillpark_codex_v2`,pv=.86,mv=.001,hv=Array.isArray(Y.codexProps)?Y.codexProps.map(e=>e.id):[],gv=new Set(hv),_v=hv.length,ey=[null,`hq`,`jp`,`ielts8`,`1takepass`,`workout`,`pillsreminder`],ty={hq:1,jp:2,ielts8:3,"1takepass":4,workout:5,pillsreminder:6};function ny(e){let t=(e%1+1)%1;return t===0?0:t}function ry(e){return e===0||e===1||e===2||e===3}function iy(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&ry(t)?t:null}function ay(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=6?t:null}function oy(e){return e===`1`||e===`true`?!0:e===`0`||e===`false`?!1:null}function sy(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=_v?t:null}function cy(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r=0;r<e.length;r+=1){let i=e[r];typeof i==`string`&&gv.has(i)&&!t.has(i)&&(t.add(i),n.push(i))}return n}function ly(){try{if(typeof window>`u`||!window.localStorage)return[];let e=window.localStorage.getItem(fv);if(!e)return[];let t=JSON.parse(e);if(Array.isArray(t))return cy(t);if(t&&typeof t==`object`){let e=t;if(Array.isArray(e.found))return cy(e.found);if(Array.isArray(e.discoveredIds))return cy(e.discoveredIds)}return[]}catch{return[]}}function uy(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(fv,JSON.stringify({v:2,found:e,celebrated:_v>0&&e.length>=_v,updatedAt:Date.now()}))}catch{}}function dy(){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.removeItem(fv)}catch{}}function fy(){try{if(typeof window>`u`||!window.localStorage)return{};let e=window.localStorage.getItem(dv);if(!e)return{};let t=JSON.parse(e);if(!t||typeof t!=`object`)return{};let n={};return(t.lang===`zh`||t.lang===`en`)&&(n.lang=t.lang),(t.quality===`eco`||t.quality===`ultra`)&&(n.quality=t.quality),ry(t.targetSeason)&&(n.targetSeason=t.targetSeason),n}catch{return{}}}function py(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(dv,JSON.stringify(e))}catch{}}function my(){if(typeof window>`u`||!window.location)return{quality:null,lang:null,timePhase:null,season:null,station:null,cutaway:null,cinemaTour:null,codexCount:null,blueprintMode:null,zenMode:null};let e=new URLSearchParams(window.location.search),t=e.get(`quality`),n=e.get(`lang`),r=e.get(`time`),i=r!==null&&r!==``?Number(r):NaN;return{quality:t===`eco`||t===`ultra`?t:null,lang:n===`zh`||n===`en`?n:null,timePhase:Number.isFinite(i)?ny(i):null,season:iy(e.get(`season`)),station:ay(e.get(`station`)),cutaway:oy(e.get(`cutaway`)),cinemaTour:oy(e.get(`tour`)),codexCount:sy(e.get(`codex`)),blueprintMode:oy(e.get(`blueprint`)),zenMode:oy(e.get(`zen`))}}function hy(e,t){return e===t||e.source===t.source&&e.tempC===t.tempC&&e.weatherCode===t.weatherCode&&e.windKmh===t.windKmh&&e.rainWeight===t.rainWeight&&e.mistWeight===t.mistWeight&&e.windNorm===t.windNorm&&e.isDay===t.isDay&&e.labelZh===t.labelZh&&e.labelEn===t.labelEn&&e.updatedAt===t.updatedAt}function gy(e,t){let n=fy(),r=my(),i={...n},a=r.season??n.targetSeason??0,o=r.station??0,s=ey[o]??null,c=r.codexCount===null?ly():hv.slice(0,r.codexCount),l=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,u={ready:!1,mode:`boot`,station:o,focusedLandmark:s,lang:r.lang??n.lang??`zh`,quality:r.quality??n.quality??e,isMobileViewport:typeof window<`u`&&window.innerWidth<768,timePhase:r.timePhase??pv,season:a,targetSeason:a,weatherSyncEnabled:!0,weather:t,audioState:`idle`,mechanicPulseCount:{hq:0,jp:0,ielts8:0,"1takepass":0,workout:0,pillsreminder:0},reducedMotion:l?l.matches:!1,cutaway:r.cutaway??!1,cinemaTour:r.cinemaTour??!1,discoveredIds:c,activeCodexId:null,musicMood:null,fireworksActive:!1,blueprintMode:r.blueprintMode??!1,zenMode:r.zenMode??!1},d=new Set;function f(e){let t=u;u=e;for(let e of d)e(u,t)}return l&&typeof l.addEventListener==`function`&&l.addEventListener(`change`,e=>{if(u.reducedMotion===e.matches)return;let t=e.matches?u.targetSeason:u.season;f({...u,reducedMotion:e.matches,season:t})}),{getState:()=>u,subscribe(e){return d.add(e),()=>{d.delete(e)}},setReady(e){if(u.ready===e)return;let t=e&&u.mode===`boot`?u.focusedLandmark===null?`overview`:`focus`:u.mode;f({...u,ready:e,mode:t})},setMode(e){if(e===`overview`){if(u.mode===`overview`&&u.station===0&&u.focusedLandmark===null)return;f({...u,mode:`overview`,station:0,focusedLandmark:null})}else u.mode!==e&&f({...u,mode:e})},setStation(e,t=!1){let n=Math.max(0,Math.min(6,Math.round(e))),r=n>0&&t?ey[n]:null,i=u.mode===`boot`?`boot`:n===0?`overview`:t?`focus`:`rail_scrub`;(u.station!==n||u.focusedLandmark!==r||u.mode!==i)&&f({...u,station:n,focusedLandmark:r,mode:i})},focusLandmark(e){let t=e===null?0:ty[e],n=u.mode===`boot`?`boot`:e===null?`overview`:`focus`;(u.focusedLandmark!==e||u.station!==t||u.mode!==n)&&f({...u,focusedLandmark:e,station:t,mode:n})},triggerMechanic(e){f({...u,mechanicPulseCount:{...u.mechanicPulseCount,[e]:u.mechanicPulseCount[e]+1}})},setLang(e){u.lang!==e&&(i.lang=e,py(i),f({...u,lang:e}))},setQuality(e){u.quality!==e&&(i.quality=e,py(i),f({...u,quality:e}))},setMobileViewport(e){u.isMobileViewport!==e&&f({...u,isMobileViewport:e})},setTimePhase(e){if(!Number.isFinite(e))return;let t=ny(e);Math.abs(t-u.timePhase)<1e-6||f({...u,timePhase:t})},setSeasonTarget(e){let t=u.reducedMotion?e:u.season,n=u.targetSeason!==e;(n||u.season!==t)&&(n&&(i.targetSeason=e,py(i)),f({...u,targetSeason:e,season:t}))},stepSeasonContinuous(e){let t=(u.season%4+4)%4,n=u.targetSeason,r=(n-t+6)%4-2;if(r<=-2+1e-9&&(r=2),Math.abs(r)<mv){u.season!==n&&f({...u,season:n});return}if(u.reducedMotion){f({...u,season:n});return}if(!Number.isFinite(e)||e<=0)return;let i=r*(1-Math.exp(-3.6*(e>.1?.1:e))),a=Math.abs(r-i)<mv?n:((t+i)%4+4)%4;a!==u.season&&f({...u,season:a})},setWeatherSyncEnabled(e){u.weatherSyncEnabled!==e&&f({...u,weatherSyncEnabled:e})},setWeather(e){hy(u.weather,e)||f({...u,weather:e})},setAudioState(e){u.audioState!==e&&f({...u,audioState:e})},setCutaway(e){let t=!!e;!!u.cutaway!==t&&f({...u,cutaway:t})},toggleCutaway(){let e=!u.cutaway;return f({...u,cutaway:e}),e},setCinemaTour(e){let t=!!e;!!u.cinemaTour!==t&&f({...u,cinemaTour:t})},toggleCinemaTour(){let e=!u.cinemaTour;return f({...u,cinemaTour:e}),e},discoverCodex(e){let t=u.discoveredIds??[];if(!gv.has(e)||t.includes(e))return{isNew:!1,completedNow:!1,total:t.length};let n=t.length,r=[...t,e],i=r.length,a=_v>0&&n===_v-1&&i===_v;return uy(r),f({...u,discoveredIds:r}),{isNew:!0,completedNow:a,total:i}},resetCodex(){dy(),(u.discoveredIds??[]).length!==0&&f({...u,discoveredIds:[]})},setActiveCodex(e){let t=e!==null&&gv.has(e)?e:null;(u.activeCodexId??null)!==t&&f({...u,activeCodexId:t})},setMusicMood(e){let t=e!==null&&(e===`hearth`||e===`rain`||e===`lofi`)?e:null;(u.musicMood??null)!==t&&f({...u,musicMood:t})},setFireworksActive(e){let t=!!e;!!u.fireworksActive!==t&&f({...u,fireworksActive:t})},setBlueprintMode(e){let t=!!e;!!u.blueprintMode!==t&&f({...u,blueprintMode:t})},toggleBlueprintMode(){let e=!u.blueprintMode;return f({...u,blueprintMode:e}),e},setZenMode(e){let t=!!e;!!u.zenMode!==t&&f({...u,zenMode:t})},toggleZenMode(){let e=!u.zenMode;return f({...u,zenMode:e}),e}}}var _y=`http://www.w3.org/2000/svg`,e2=64,t2=.45,n2=.22;function r2(e){let t=document.createElementNS(_y,`svg`);t.setAttribute(`class`,`hud-icon`),t.setAttribute(`viewBox`,`0 0 16 16`),t.setAttribute(`aria-hidden`,`true`);for(let n=0;n<e.length;n+=1){let r=document.createElementNS(_y,`path`);r.setAttribute(`d`,e[n]),t.appendChild(r)}return t}function i2(e,t,n){let r=new Map;for(let e=0;e<t.landmarks.length;e+=1){let n=t.landmarks[e];r.set(n.id,n)}let i=document.createElement(`div`);i.className=`mobile-sheet-backdrop`,i.setAttribute(`aria-hidden`,`true`);let a=document.createElement(`aside`);a.className=`portal-sheet`,a.setAttribute(`data-portal-sheet`,``),a.setAttribute(`role`,`region`),a.setAttribute(`aria-modal`,`false`),a.setAttribute(`aria-hidden`,`true`),a.setAttribute(`aria-labelledby`,`portal-sheet-title`),a.tabIndex=-1;let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`sheet-drag-pill`,o.appendChild(s);let c=document.createElement(`div`);c.className=`portal-body portal-sheet-body`;let l=document.createElement(`div`);l.className=`portal-header`;let u=document.createElement(`div`);u.className=`portal-title-group`;let d=document.createElement(`h2`);d.className=`portal-title`,d.id=`portal-sheet-title`;let f=document.createElement(`span`);f.className=`portal-route tnum`,u.append(d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`portal-close`,p.setAttribute(`data-sheet-close`,``),p.appendChild(r2([`M4 4L12 12`,`M12 4L4 12`])),l.append(u,p);let m=document.createElement(`p`);m.className=`portal-summary`;let h=document.createElement(`div`);h.className=`portal-actions`;let g=document.createElement(`button`);g.type=`button`,g.className=`portal-replay`,g.setAttribute(`data-replay-mechanic`,``),g.appendChild(r2([`M13 8a5 5 0 1 1-1.4-3.46`,`M13 3v3.5H9.5`]));let _=document.createElement(`span`);g.appendChild(_);let v=document.createElement(`div`);v.className=`portal-micro`,v.setAttribute(`data-portal-micro`,``);let y=document.createElement(`a`);y.className=`portal-cta`,y.setAttribute(`data-portal-cta`,``),y.href=`/`;let b=document.createElement(`span`);y.append(b,r2([`M4.5 11.5L11.5 4.5`,`M6 4.5H11.5V10`])),h.append(g,v,y),c.append(l,m,h),a.append(o,c),e.append(i,a);let x=null,S=null,C=!1,w=null,T=!1,E=null,D=0,O=0,k=0,A=0,j=0;function M(){A=0,j=0,a.classList.remove(`is-dragging`),a.style.setProperty(`--dy`,`0px`)}function N(){C&&n.onClose()}function P(){C&&n.onClose()}function F(){x!==null&&n.onReplayMechanic(x)}function I(e){if(C&&E===null&&(e.button===0||e.pointerType!==`mouse`)){E=e.pointerId,D=e.clientY,O=e.clientY,k=e.timeStamp,A=0,j=0,a.classList.add(`is-dragging`);try{o.setPointerCapture(e.pointerId)}catch{}}}function L(e){if(E===null||e.pointerId!==E)return;let t=e.clientY-D,n=Math.max(1,e.timeStamp-k);j=(e.clientY-O)/n,O=e.clientY,k=e.timeStamp,A=t<0?t*n2:t,a.style.setProperty(`--dy`,`${A.toFixed(1)}px`)}function R(e,t){if(E===null||e.pointerId!==E)return;let r=E;E=null;try{o.hasPointerCapture(r)&&o.releasePointerCapture(r)}catch{}let i=!t&&(A>e2||j>t2);M(),i&&C&&n.onClose()}function z(e){R(e,!1)}function B(e){R(e,!0)}function V(e){if(!C||e.key!==`Tab`)return;let t=a.querySelectorAll(`button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])`),n=[];for(let e=0;e<t.length;e+=1)t[e].offsetParent!==null&&n.push(t[e]);if(n.length===0)return;let r=n[0],i=n[n.length-1],o=document.activeElement;e.shiftKey&&(o===r||o===a)?(e.preventDefault(),i.focus()):!e.shiftKey&&o===i&&(e.preventDefault(),r.focus())}return i.addEventListener(`click`,N),p.addEventListener(`click`,P),g.addEventListener(`click`,F),o.addEventListener(`pointerdown`,I),o.addEventListener(`pointermove`,L),o.addEventListener(`pointerup`,z),o.addEventListener(`pointercancel`,B),a.addEventListener(`keydown`,V),{sync:function(e,t){if(T||e===x&&t===S)return;let s=ea(t),l=e!==null&&r.has(e),u=t!==S,h=e!==x;if(u&&(p.setAttribute(`aria-label`,s.portal.close),_.textContent=s.portal.replayMechanic,a.setAttribute(`aria-label`,s.aria.portalRegion),o.setAttribute(`title`,s.portal.dragToClose)),l&&e!==null&&(h||u)){let n=r.get(e);if(n){let e=n.copy[t];d.textContent=e.title,f.textContent=n.route,m.textContent=e.summary,_.textContent=e.mechanicLabel||s.portal.replayMechanic,g.setAttribute(`title`,e.mechanicLabel),g.setAttribute(`aria-label`,`${s.portal.replayMechanic}${t===`zh`?`：`:`: `}${e.mechanicLabel}`),y.setAttribute(`href`,n.route),b.textContent=e.cta.replace(/\s*[↗→]\s*$/u,``).trim()}}let D=C?x:null,O=l?e:null;if(l!==C){if(C=l,l){let e=document.activeElement;w=e instanceof HTMLElement&&!a.contains(e)?e:null,M(),c.scrollTop=0,i.classList.add(`is-open`),a.classList.add(`is-open`),a.setAttribute(`aria-hidden`,`false`),queueMicrotask(()=>{!T&&C&&a.focus({preventScroll:!0})})}else{E=null,M(),i.classList.remove(`is-open`),a.classList.remove(`is-open`),a.setAttribute(`aria-hidden`,`true`);let e=w;w=null,e&&e.isConnected&&e.focus({preventScroll:!0})}}else l&&h&&(c.scrollTop=0);x=e,S=t,n.onLandmarkChange&&(O!==D||O!==null&&u)&&n.onLandmarkChange(O,v,t)},getMicroSlot:function(){return v},dispose:function(){T||(T=!0,C&&n.onLandmarkChange&&n.onLandmarkChange(null,v,S??`zh`),i.removeEventListener(`click`,N),p.removeEventListener(`click`,P),g.removeEventListener(`click`,F),o.removeEventListener(`pointerdown`,I),o.removeEventListener(`pointermove`,L),o.removeEventListener(`pointerup`,z),o.removeEventListener(`pointercancel`,B),a.removeEventListener(`keydown`,V),i.remove(),a.remove())}}}var a2=`http://www.w3.org/2000/svg`,o2=[0,1,2,3],s2=2600;function c2(e,t,n,r){let i=ea(e)[t];return typeof i==`string`&&i.length>0?i:e===`zh`?n:r}function l2(e,t=``){let n=document.createElementNS(a2,`svg`);n.setAttribute(`class`,t?`hud-icon ${t}`:`hud-icon`),n.setAttribute(`viewBox`,`0 0 16 16`),n.setAttribute(`aria-hidden`,`true`);for(let t=0;t<e.length;t+=1){let r=document.createElementNS(a2,`path`);r.setAttribute(`d`,e[t]),n.appendChild(r)}return n}function u2(e){return Number.isFinite(e)?e<0?0:e>.99?.99:e:.86}function d2(e,t,n){e.replaceChildren();let r=document.createElement(`header`);r.className=`hud-topbar`;let i=document.createElement(`div`);i.className=`hud-brand-pill`;let a=document.createElement(`button`);a.type=`button`,a.className=`hud-brand-btn`,a.append(l2([`M2 12.5H14`,`M3.5 11L6 8.5H10.5L12.5 11`,`M6.5 8.5V4H8.5V8.5`,`M8.5 6.5H12`]));let o=document.createElement(`span`);o.className=`hud-brand-name`,o.textContent=`ChillPark`;let s=document.createElement(`span`);s.className=`hud-brand-sub`,a.append(o,s);let c=document.createElement(`span`);c.className=`hud-divider`,c.setAttribute(`aria-hidden`,`true`);let l=document.createElement(`div`);l.className=`hud-weather-badge`,l.setAttribute(`data-live`,`false`);let u=document.createElement(`span`);u.className=`hud-weather-dot`,u.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hud-weather-text tnum`,l.append(u,d),i.append(a,c,l);let f=document.createElement(`div`);f.className=`hud-utility-pill`;let p=document.createElement(`button`);p.id=`hud-codex-btn`,p.type=`button`,p.className=`hud-util-btn hud-codex-btn`,p.setAttribute(`aria-haspopup`,`dialog`);let m=document.createElement(`span`);m.className=`hud-codex-label`;let h=document.createTextNode(` `),g=document.createElement(`span`);g.className=`hud-codex-count tnum`,g.textContent=`0/${t.codexProps?.length||16}`,p.append(m,h,g);let _=document.createElement(`button`);_.id=`hud-tools-btn`,_.type=`button`,_.className=`hud-util-btn hud-tools-btn`,_.setAttribute(`aria-haspopup`,`menu`),_.setAttribute(`aria-expanded`,`false`),_.setAttribute(`aria-controls`,`hud-tools-popover`);let v=document.createElement(`span`);v.className=`hud-tools-label`;let y=l2([`M4.5 6.2L8 9.8L11.5 6.2`],`hud-tools-chevron`);_.append(v,y);let b=document.createElement(`button`);b.type=`button`,b.className=`hud-util-btn`,b.setAttribute(`data-quality-toggle`,``),b.setAttribute(`aria-pressed`,`false`),b.appendChild(l2([`M8 2.2L13.2 5.2L8 8.2L2.8 5.2Z`,`M2.8 8.2L8 11.2L13.2 8.2`,`M2.8 11L8 14L13.2 11`],`hud-quality-icon`));let x=document.createElement(`span`);b.appendChild(x);let S=document.createElement(`button`);S.type=`button`,S.className=`hud-util-btn hud-audio-btn`,S.setAttribute(`data-audio-toggle`,``),S.setAttribute(`aria-pressed`,`false`),S.setAttribute(`data-audio-state`,`idle`),S.append(l2([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 5.6A3.2 3.2 0 0 1 11.2 10.4`,`M12.9 3.8A5.6 5.6 0 0 1 12.9 12.2`],`hud-audio-icon-on`),l2([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 6.2L14 9`,`M14 6.2L11.2 9`],`hud-audio-icon-off`));let C=document.createElement(`span`);C.className=`hud-audio-label`,S.appendChild(C);let w=document.createElement(`button`);w.type=`button`,w.className=`hud-util-btn`,w.setAttribute(`data-lang-toggle`,``);let T=document.createElement(`span`);T.className=`hud-lang-seg`;let E=document.createElement(`span`);E.className=`hud-lang-code`,E.textContent=`繁`;let D=document.createElement(`span`);D.className=`hud-lang-sep`,D.textContent=`/`,D.setAttribute(`aria-hidden`,`true`);let O=document.createElement(`span`);O.className=`hud-lang-code`,O.textContent=`EN`,T.append(E,D,O),w.appendChild(T),f.append(p,_,b,S,w),r.append(i,f);let k=document.createElement(`div`);k.className=`hud-dock`;let A=document.createElement(`section`);A.className=`hud-atmosphere`;let j=document.createElement(`div`);j.className=`hud-seasons`,j.setAttribute(`role`,`group`);let M=[];for(let e=0;e<o2.length;e+=1){let t=o2[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-season-btn`,n.setAttribute(`data-season`,String(t)),n.setAttribute(`aria-pressed`,`false`),j.appendChild(n),M.push(n)}let N=document.createElement(`span`);N.className=`hud-divider`,N.setAttribute(`aria-hidden`,`true`);let P=document.createElement(`div`);P.className=`hud-time-group`;let F=document.createElement(`span`);F.className=`hud-time-readout`;let I=document.createElement(`span`),L=document.createElement(`span`);L.className=`hud-time-clock tnum`,F.append(I,L);let R=document.createElement(`input`);R.type=`range`,R.className=`hud-time-slider`,R.min=`0`,R.max=`0.99`,R.step=`0.01`,R.value=`0.86`,R.setAttribute(`data-time-slider`,``);let z=document.createElement(`div`);z.className=`hud-time-presets`;let B=[];for(let e=0;e<gi.length;e+=1){let t=gi[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-preset-btn`,n.setAttribute(`data-time-preset`,t.phase.toFixed(2)),z.appendChild(n),B.push(n)}P.append(F,R,z);let V=document.createElement(`span`);V.className=`hud-divider`,V.setAttribute(`aria-hidden`,`true`);let H=document.createElement(`button`);H.type=`button`,H.className=`hud-weather-toggle`,H.setAttribute(`data-weather-toggle`,``),H.setAttribute(`aria-pressed`,`false`),H.appendChild(l2([`M4.5 11.5H11.8A2.4 2.4 0 0 0 12 6.7A3.6 3.6 0 0 0 5.1 5.6A2.9 2.9 0 0 0 4.5 11.5Z`]));let U=document.createElement(`span`);U.className=`hud-weather-toggle-label`,H.appendChild(U),A.append(j,N,P,V,H);let W=document.createElement(`button`);W.type=`button`,W.className=`hud-atmo-trigger`,W.setAttribute(`data-atmo-popover-toggle`,``),W.setAttribute(`aria-expanded`,`false`),W.appendChild(l2([`M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5`,`M4.1 4.1L5.2 5.2M10.8 10.8L11.9 11.9M11.9 4.1L10.8 5.2M5.2 10.8L4.1 11.9`,`M8 5.5A2.5 2.5 0 1 0 8 10.5A2.5 2.5 0 1 0 8 5.5Z`]));let G=document.createElement(`nav`);G.className=`hud-rail`;let K=[],ee=[],q=1+t.landmarks.length;for(let e=0;e<q;e+=1){let t=document.createElement(`button`);t.type=`button`,t.className=`hud-station-btn`,t.setAttribute(`data-station`,String(e));let n=document.createElement(`span`);n.className=`hud-station-code tnum`,n.textContent=na(e);let r=document.createElement(`span`);r.className=`hud-station-label`,t.append(n,r),G.appendChild(t),K.push(t),ee.push(r)}k.append(A,G,W);let J=document.createElement(`div`);J.id=`hud-tools-popover`,J.className=`hud-tools-popover`,J.setAttribute(`role`,`menu`),J.setAttribute(`aria-hidden`,`true`);let te=document.createElement(`button`);te.id=`tool-cutaway-btn`,te.type=`button`,te.className=`hud-tool-row`,te.setAttribute(`role`,`menuitemcheckbox`),te.setAttribute(`aria-checked`,`false`),te.appendChild(l2([`M2.5 6.8L8 3L13.5 6.8`,`M4 8V13H12V8`,`M6.5 13V9.5H9.5V13`]));let ne=document.createElement(`span`);ne.className=`hud-tool-label`;let re=document.createElement(`span`);re.className=`hud-tool-state`,te.append(ne,re);let Y=document.createElement(`button`);Y.id=`tool-tour-btn`,Y.type=`button`,Y.className=`hud-tool-row`,Y.setAttribute(`role`,`menuitemcheckbox`),Y.setAttribute(`aria-checked`,`false`),Y.appendChild(l2([`M3 5.2H10.5V10.8H3Z`,`M10.5 7L13.5 5.4V10.6L10.5 9`]));let ie=document.createElement(`span`);ie.className=`hud-tool-label`;let ae=document.createElement(`span`);ae.className=`hud-tool-state`,Y.append(ie,ae);let X=document.createElement(`button`);X.id=`tool-postcard-btn`,X.type=`button`,X.className=`hud-tool-row`,X.setAttribute(`role`,`menuitem`),X.appendChild(l2([`M2.5 4.8H5.4L6.5 3.4H9.5L10.6 4.8H13.5V12.2H2.5Z`,`M8 6.4A2.1 2.1 0 1 0 8 10.6A2.1 2.1 0 1 0 8 6.4Z`]));let oe=document.createElement(`span`);oe.className=`hud-tool-label`;let Z=document.createElement(`span`);Z.className=`hud-tool-state tnum`,Z.textContent=`2x PNG`,X.append(oe,Z);let se=document.createElement(`button`);se.id=`tool-blueprint-btn`,se.type=`button`,se.className=`hud-tool-row`,se.setAttribute(`role`,`menuitemcheckbox`),se.setAttribute(`aria-checked`,`false`),se.appendChild(l2([`M2.5 3H11.5V13H2.5Z`,`M11.5 5H13.5V13H11.5`,`M4.8 8.2L7 6L9.2 8.2`,`M5.4 8.2V10.6H8.6V8.2`]));let ce=document.createElement(`span`);ce.className=`hud-tool-label`;let le=document.createElement(`span`);le.className=`hud-tool-state`,se.append(ce,le);let ue=document.createElement(`button`);ue.id=`tool-zen-btn`,ue.type=`button`,ue.className=`hud-tool-row`,ue.setAttribute(`role`,`menuitem`),ue.appendChild(l2([`M3 6V3.5A0.5 0.5 0 0 1 3.5 3H6`,`M10 3H12.5A0.5 0.5 0 0 1 13 3.5V6`,`M13 10V12.5A0.5 0.5 0 0 1 12.5 13H10`,`M6 13H3.5A0.5 0.5 0 0 1 3 12.5V10`]));let de=document.createElement(`span`);de.className=`hud-tool-label`;let fe=document.createElement(`span`);fe.className=`hud-tool-kbd tnum`,fe.setAttribute(`aria-hidden`,`true`),fe.textContent=`H`,ue.append(de,fe),J.append(te,Y,X,se,ue);let pe=document.createElement(`button`);pe.id=`cinema-tour-banner`,pe.type=`button`,pe.className=`cinema-tour-banner`,pe.setAttribute(`aria-hidden`,`true`),pe.tabIndex=-1;let me=document.createElement(`span`);me.className=`cinema-tour-dot`,me.setAttribute(`aria-hidden`,`true`);let he=document.createElement(`span`);pe.append(me,he);let ge=document.createElement(`aside`);ge.id=`codex-story-pill`,ge.className=`codex-story-pill`,ge.setAttribute(`role`,`region`),ge.setAttribute(`aria-hidden`,`true`);let _e=document.createElement(`div`);_e.className=`codex-story-head`;let et=document.createElement(`div`);et.className=`codex-story-meta`;let tt=document.createElement(`span`);tt.className=`codex-story-badge tnum`;let nt=document.createElement(`h3`);nt.className=`codex-story-title`,et.append(tt,nt);let rt=document.createElement(`button`);rt.type=`button`,rt.className=`codex-story-close`,rt.appendChild(l2([`M4 4L12 12`,`M12 4L4 12`])),_e.append(et,rt);let it=document.createElement(`p`);it.className=`codex-story-text`;let at=document.createElement(`div`);at.className=`codex-story-foot`;let ot=document.createElement(`span`);ot.className=`codex-story-landmark`;let Q=document.createElement(`button`);Q.type=`button`,Q.className=`codex-story-jump`,at.append(ot,Q),ge.append(_e,it,at);let st=document.createElement(`div`);st.id=`hud-toast`,st.className=`hud-toast`,st.setAttribute(`role`,`status`),st.setAttribute(`aria-live`,`polite`),st.setAttribute(`aria-hidden`,`true`);let ct=document.createElement(`button`);ct.id=`hud-zen-restore`,ct.type=`button`,ct.className=`hud-zen-restore`,ct.hidden=!0,ct.tabIndex=-1,ct.setAttribute(`aria-hidden`,`true`),ct.appendChild(l2([`M1.8 8C3.2 5.2 5.4 3.8 8 3.8C10.6 3.8 12.8 5.2 14.2 8C12.8 10.8 10.6 12.2 8 12.2C5.4 12.2 3.2 10.8 1.8 8Z`,`M8 6.1A1.9 1.9 0 1 0 8 9.9A1.9 1.9 0 1 0 8 6.1Z`]));let lt=document.createElement(`div`);lt.id=`hover-beacon`,lt.className=`hover-beacon`,lt.setAttribute(`aria-hidden`,`true`);let ut=document.createElement(`span`);ut.className=`hover-beacon-dot`,ut.setAttribute(`aria-hidden`,`true`);let dt=document.createElement(`span`);dt.className=`hover-beacon-title`;let ft=document.createElement(`span`);ft.className=`hover-beacon-sep`,ft.setAttribute(`aria-hidden`,`true`),ft.textContent=`·`;let pt=document.createElement(`span`);pt.className=`hover-beacon-hint`,lt.append(ut,dt,ft,pt);let mt=document.createElement(`div`);mt.className=`sr-only`,mt.setAttribute(`role`,`status`),mt.setAttribute(`aria-live`,`polite`),mt.setAttribute(`aria-atomic`,`true`),e.append(r,J,pe,ge,st,lt,ct,k,mt);let ht=i2(e,t,{onClose:n.onCloseFocus,onReplayMechanic:n.onReplayMechanic,onLandmarkChange:n.onPortalLandmarkChange}),gt=new Map,_t=t.codexProps??[],en=_t.length>0?_t.length:16;for(let e=0;e<_t.length;e+=1)gt.set(_t[e].id,_t[e]);let tn=document.getElementById(`lcp-preloader`),nn=document.getElementById(`lcp-progress-fill`),rn=tn?.querySelector(`.lcp-track`)??null,an=document.getElementById(`meta-theme-color`),$=null,on=-1,sn=!1,cn=null,ln=null,un=!1,dn=!1,fn=0,pn=null,mn=!1,hn=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,gn=!1,_n=``,er=``,tr=``,nr=0,rr=0,ir=NaN,ar=NaN;function or(){gn&&(gn=!1,lt.classList.remove(`is-visible`))}function sr(e){un!==e&&(un=e,A.classList.toggle(`is-popover-open`,e),W.setAttribute(`aria-expanded`,e?`true`:`false`))}function cr(e){dn!==e&&(dn=e,J.classList.toggle(`is-open`,e),J.setAttribute(`aria-hidden`,e?`false`:`true`),_.setAttribute(`aria-expanded`,e?`true`:`false`),e?(document.addEventListener(`pointerdown`,lr,!0),document.addEventListener(`keydown`,ur)):(document.removeEventListener(`pointerdown`,lr,!0),document.removeEventListener(`keydown`,ur)))}function lr(e){if(!dn)return;let t=e.target;t&&(J.contains(t)||_.contains(t))||cr(!1)}function ur(e){dn&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),cr(!1),_.focus({preventScroll:!0}))}let dr=()=>n.onSelectStation(0),fr=()=>{cr(!1),n.onOpenCodex?.()},pr=()=>cr(!dn),mr=()=>{cr(!1),n.onToggleCutaway?.()},hr=()=>{cr(!1),n.onToggleCinemaTour?.()},gr=()=>{cr(!1),n.onCapturePostcard?.()},_r=()=>{cr(!1),n.onToggleBlueprint?.()},ei=()=>{cr(!1),n.onToggleZen?.()},ti=()=>{n.onToggleZen?.()},ni=()=>{n.onToggleCinemaTour?.()},ri=()=>{n.onCloseCodexStory?.()},ii=()=>{n.onJumpCodexLandmark?n.onJumpCodexLandmark(fn,pn):fn>0&&n.onSelectStation(fn)},ai=()=>n.onToggleQuality(),oi=()=>n.onToggleAudio(),si=()=>n.onToggleLang(),ci=()=>n.onToggleWeatherSync(),li=()=>sr(!un),ui=()=>{let e=Number.parseFloat(R.value);Number.isFinite(e)&&n.onTimePhaseChange(u2(e))},di=e=>{let t=e.target?.closest(`[data-station]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-station`)??``,10);Number.isFinite(r)&&r>=0&&r<q&&n.onSelectStation(r)},fi=e=>{let t=e.target?.closest(`[data-season]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-season`)??``,10);(r===0||r===1||r===2||r===3)&&n.onSeasonSelect(r)},pi=e=>{let t=e.target?.closest(`[data-time-preset]`);if(!t)return;let r=Number.parseFloat(t.getAttribute(`data-time-preset`)??``);Number.isFinite(r)&&n.onTimePhaseChange(u2(r))};a.addEventListener(`click`,dr),p.addEventListener(`click`,fr),_.addEventListener(`click`,pr),te.addEventListener(`click`,mr),Y.addEventListener(`click`,hr),X.addEventListener(`click`,gr),se.addEventListener(`click`,_r),ue.addEventListener(`click`,ei),ct.addEventListener(`click`,ti),pe.addEventListener(`click`,ni),rt.addEventListener(`click`,ri),Q.addEventListener(`click`,ii),b.addEventListener(`click`,ai),S.addEventListener(`click`,oi),w.addEventListener(`click`,si),H.addEventListener(`click`,ci),W.addEventListener(`click`,li),R.addEventListener(`input`,ui),G.addEventListener(`click`,di),j.addEventListener(`click`,fi),z.addEventListener(`click`,pi);function mi(e){if(mn||sn)return;let t=Math.max(0,Math.min(100,Math.round(e)));t!==on&&(on=t,nn&&nn.style.setProperty(`--p`,(t/100).toFixed(2)),rn&&rn.setAttribute(`aria-valuenow`,String(t)))}function hi(e,n){if(e<=0)return t.overview.copy[n].title;let r=t.landmarks[e-1];return r?r.copy[n].title:t.overview.copy[n].title}return{railElement:G,sync:function(e){if(mn)return;let n=u2(e.timePhase),i=Math.round(n*100),o=`${e.weather.source}|${e.weather.tempC??``}|${e.weather.weatherCode}|${e.weather.labelZh}|${e.weather.labelEn}`,c=function(e){let t=(e%1+1)%1;return t>=.32&&t<=.68?`#8fa8be`:t>=.18&&t<.32||t>.68&&t<=.84?`#1b2636`:`#0c1118`}(n),u=e.cutaway??!1,f=e.cinemaTour??!1,h=!!e.blueprintMode,y=!!e.zenMode,T=e.discoveredIds?.length??0,D=e.activeCodexId??null;if($!==null&&$.station===e.station&&$.mode===e.mode&&$.focusedLandmark===e.focusedLandmark&&$.lang===e.lang&&$.targetSeason===e.targetSeason&&$.timeBucket===i&&$.weatherSyncEnabled===e.weatherSyncEnabled&&$.weatherKey===o&&$.audioState===e.audioState&&$.quality===e.quality&&$.themeColor===c&&$.reducedMotion===e.reducedMotion&&$.cutaway===u&&$.cinemaTour===f&&$.blueprintMode===h&&$.zenMode===y&&$.discoveredCount===T&&$.activeCodexId===D)return;let k=ea(e.lang),j=$===null||$.lang!==e.lang,N=$===null||$.station!==e.station,P=$===null||$.targetSeason!==e.targetSeason,F=$===null||$.timeBucket!==i,z=$===null||$.weatherSyncEnabled!==e.weatherSyncEnabled,V=$===null||$.weatherKey!==o,q=$===null||$.quality!==e.quality,J=$===null||$.audioState!==e.audioState,X=$===null||$.mode!==e.mode,Z=$===null||$.focusedLandmark!==e.focusedLandmark,ue=$===null||$.themeColor!==c,fe=$===null||$.cutaway!==u,me=$===null||$.cinemaTour!==f,_e=$===null||$.blueprintMode!==h,et=$===null||$.zenMode!==y,at=$===null||$.discoveredCount!==T,st=$===null||$.activeCodexId!==D;if(j){let n=e.lang===`zh`?`zh-Hant`:`en`;document.documentElement.lang!==n&&(document.documentElement.lang=n),r.setAttribute(`aria-label`,k.aria.topBar),a.setAttribute(`aria-label`,k.aria.brandHome),s.textContent=k.brandSub,G.setAttribute(`aria-label`,k.aria.chapterRail),A.setAttribute(`aria-label`,k.aria.atmosphereBar),W.setAttribute(`aria-label`,k.aria.atmosphereToggle),R.setAttribute(`aria-label`,k.aria.timeSlider),b.setAttribute(`aria-label`,k.aria.qualityToggle),S.setAttribute(`aria-label`,k.aria.audioToggle),w.setAttribute(`aria-label`,k.aria.langToggle),H.setAttribute(`aria-label`,k.aria.weatherToggle),U.textContent=k.weatherSync,E.classList.toggle(`is-current`,e.lang===`zh`),O.classList.toggle(`is-current`,e.lang===`en`),ee[0].textContent=t.overview.copy[e.lang].shortLabel;for(let n=0;n<t.landmarks.length;n+=1)ee[n+1].textContent=t.landmarks[n].copy[e.lang].shortLabel;for(let e=0;e<o2.length;e+=1){let t=o2[e];M[e].textContent=k.seasons[t],M[e].setAttribute(`aria-label`,k.seasonFull[t])}for(let e=0;e<gi.length;e+=1)B[e].textContent=k.timeStops[gi[e].key];let i=c2(e.lang,`codexTitle`,`島嶼探索圖鑑`,`Island Codex`);m.textContent=c2(e.lang,`codexBtn`,`圖鑑`,`Codex`),p.setAttribute(`aria-label`,i),v.textContent=c2(e.lang,`toolsBtn`,`工具`,`Tools`),_.setAttribute(`aria-label`,v.textContent),ne.textContent=c2(e.lang,`cutawayLabel`,`建築剖面`,`Cutaway`),ie.textContent=c2(e.lang,`cinemaTourLabel`,`電影巡航`,`Cinema Tour`),oe.textContent=c2(e.lang,`postcardLabel`,`明信片`,`Postcard`),ce.textContent=c2(e.lang,`blueprintLabel`,`建築藍圖`,`Blueprint`),de.textContent=c2(e.lang,`zenLabel`,`純淨畫幅`,`Zen View`);let o=c2(e.lang,`zenRestoreLabel`,`顯示介面`,`Show Interface`);ct.setAttribute(`aria-label`,o),ct.setAttribute(`title`,o),he.textContent=c2(e.lang,`cinemaTourActiveBanner`,`巡航中·點擊任意處結束`,`Touring · Tap anywhere to exit`),rt.setAttribute(`aria-label`,c2(e.lang,`closeLabel`,`關閉`,`Close`)),Q.textContent=c2(e.lang,`codexJumpLandmark`,`前往地標`,`Open Landmark`)}if(N){$!==null&&K[$.station]&&(K[$.station].classList.remove(`is-active`),K[$.station].removeAttribute(`aria-current`));let t=K[e.station];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-current`,`true`),$!==null&&e.isMobileViewport&&t.scrollIntoView({behavior:e.reducedMotion?`auto`:`smooth`,inline:`center`,block:`nearest`}))}if(P){$!==null&&M[$.targetSeason]&&(M[$.targetSeason].classList.remove(`is-active`),M[$.targetSeason].setAttribute(`aria-pressed`,`false`));let t=M[e.targetSeason];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-pressed`,`true`))}if(F||j){let e=ta(n);I.textContent=k.timeStops[e],L.textContent=function(e){let t=(e%1+1)%1,n=Math.round(t*1440)%1440,r=Math.floor(n/60),i=n%60;return`${r<10?`0${r}`:String(r)}:${i<10?`0${i}`:String(i)}`}(n);let t=(i/100).toFixed(2);R.value!==t&&(R.value=t);for(let e=0;e<gi.length;e+=1){let t=gi[e],r=t.key===`night`?n>=.8||n<.14:Math.abs(t.phase-n)<.05;B[e].classList.toggle(`is-active`,r)}}if(z){let t=e.weatherSyncEnabled;H.classList.toggle(`is-active`,t),H.setAttribute(`aria-pressed`,t?`true`:`false`),l.setAttribute(`data-live`,t?`true`:`false`)}if((V||j)&&(d.textContent=function(e,t){let n=t===`zh`?e.labelZh:e.labelEn,r=_i[t].weatherFallback,i=n||r;return e.tempC!==null&&Number.isFinite(e.tempC)?`${Math.round(e.tempC)}° ${i}`:i}(e.weather,e.lang)),(q||j)&&(x.textContent=k.quality[e.quality],b.setAttribute(`aria-pressed`,e.quality===`ultra`?`true`:`false`)),(J||j)&&(C.textContent=k.audio[e.audioState],S.setAttribute(`data-audio-state`,e.audioState),S.setAttribute(`aria-pressed`,e.audioState===`on`?`true`:`false`)),X||Z||j){let t=e.mode===`focus`?e.focusedLandmark:null;t!==null&&un&&sr(!1),ht.sync(t,e.lang)}if(at||j){let e=Math.max(0,Math.min(en,T));g.textContent=`${e}/${en}`,p.classList.toggle(`is-complete`,e>=en)}if((fe||j)&&(te.classList.toggle(`is-active`,u),te.setAttribute(`aria-checked`,u?`true`:`false`),re.textContent=u?c2(e.lang,`cutawayOn`,`已開`,`On`):c2(e.lang,`cutawayOff`,`關閉`,`Off`)),(me||j)&&(Y.classList.toggle(`is-active`,f),Y.setAttribute(`aria-checked`,f?`true`:`false`),ae.textContent=f?e.lang===`zh`?`巡航中`:`Active`:e.lang===`zh`?`啟動`:`Start`,pe.classList.toggle(`is-visible`,f),pe.setAttribute(`aria-hidden`,f?`false`:`true`),pe.tabIndex=f?0:-1),(_e||j)&&(se.classList.toggle(`is-active`,h),se.setAttribute(`aria-checked`,h?`true`:`false`),le.textContent=h?c2(e.lang,`blueprintOn`,`已開`,`On`):c2(e.lang,`blueprintOff`,`關閉`,`Off`)),(fe||me||_e)&&_.classList.toggle(`has-active`,u||f||h),et&&(document.body.classList.toggle(`is-zen-mode`,y),ct.hidden=!y,ct.tabIndex=y?0:-1,ct.setAttribute(`aria-hidden`,y?`false`:`true`),y&&(dn&&cr(!1),un&&sr(!1),or())),st||at||j){let n=D?gt.get(D)??null:null;if(n){tt.textContent=`${Math.max(0,Math.min(en,T))} / ${en}`,nt.textContent=e.lang===`zh`?n.titleZh:n.titleEn,it.textContent=e.lang===`zh`?n.storyZh:n.storyEn;let r=n.stationIndex>0?t.landmarks.find(e=>e.stationIndex===n.stationIndex)??null:null;fn=n.stationIndex,pn=r?r.id:null,ot.textContent=r?r.copy[e.lang].shortLabel:e.lang===`zh`?`南岸海港`:`Harbor Quay`,Q.hidden=n.stationIndex<=0,ge.classList.add(`is-open`),ge.setAttribute(`aria-hidden`,`false`)}else fn=0,pn=null,ge.classList.remove(`is-open`),ge.setAttribute(`aria-hidden`,`true`)}ue&&an&&an.getAttribute(`content`)!==c&&an.setAttribute(`content`,c),$!==null&&(N||Z)&&(mt.textContent=k.aria.announceStation(e.station,hi(e.station,e.lang))),$={station:e.station,mode:e.mode,focusedLandmark:e.focusedLandmark,lang:e.lang,targetSeason:e.targetSeason,timeBucket:i,weatherSyncEnabled:e.weatherSyncEnabled,weatherKey:o,audioState:e.audioState,quality:e.quality,themeColor:c,reducedMotion:e.reducedMotion,cutaway:u,cinemaTour:f,blueprintMode:h,zenMode:y,discoveredCount:T,activeCodexId:D}},hidePreloader:function(){if(mn||sn||(mi(100),sn=!0,!tn))return;tn.classList.add(`is-hidden`);let e=$?.reducedMotion===!0||typeof window<`u`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=()=>{cn=null,tn.style.display=`none`,tn.setAttribute(`aria-hidden`,`true`)};e?t():cn=setTimeout(t,280)},setPreloaderProgress:mi,showToast:function(e){!mn&&e&&(st.textContent=e,st.classList.add(`is-visible`),st.setAttribute(`aria-hidden`,`false`),ln!==null&&clearTimeout(ln),ln=setTimeout(()=>{ln=null,mn||(st.classList.remove(`is-visible`),st.setAttribute(`aria-hidden`,`true`))},s2))},setHoverBeacon:function(e,t,n){if(mn)return;if(e===null||$?.zenMode===!0||hn!==null&&!hn.matches||window.innerWidth<768||window.innerHeight<500){or();return}if(e.key!==_n||e.title!==er||e.hint!==tr){_n=e.key,er=e.title,tr=e.hint,dt.textContent=e.title,pt.textContent=e.hint;let t=e.hint.length===0;ft.hidden!==t&&(ft.hidden=t),pt.hidden!==t&&(pt.hidden=t);let n=lt.getBoundingClientRect();nr=Math.ceil(n.width)||lt.offsetWidth||168,rr=Math.ceil(n.height)||lt.offsetHeight||30}if(!gn&&(gn=!0,lt.classList.add(`is-visible`),nr<=0||rr<=0)){let e=lt.getBoundingClientRect();nr=Math.ceil(e.width)||lt.offsetWidth||168,rr=Math.ceil(e.height)||lt.offsetHeight||30}let r=window.innerWidth,i=window.innerHeight,a=nr>0?nr:168,o=rr>0?rr:30,s=Math.max(12,r-a-12),c=Math.max(72,i-o-76),l=Math.round(t+16),u=Math.round(n-22),d=l<12?12:l>s?s:l,f=u<72?72:u>c?c:u;(d!==ir||f!==ar)&&(ir=d,ar=f,lt.style.transform=`translate3d(${d}px, ${f}px, 0)`)},isToolsPopoverOpen:function(){return dn},getPortalMicroSlot:ht.getMicroSlot,closeToolsPopover:function(){cr(!1)},dispose:function(){mn||(mn=!0,cn!==null&&(clearTimeout(cn),cn=null),ln!==null&&(clearTimeout(ln),ln=null),cr(!1),or(),document.body.classList.remove(`is-zen-mode`),a.removeEventListener(`click`,dr),p.removeEventListener(`click`,fr),_.removeEventListener(`click`,pr),te.removeEventListener(`click`,mr),Y.removeEventListener(`click`,hr),X.removeEventListener(`click`,gr),se.removeEventListener(`click`,_r),ue.removeEventListener(`click`,ei),ct.removeEventListener(`click`,ti),pe.removeEventListener(`click`,ni),rt.removeEventListener(`click`,ri),Q.removeEventListener(`click`,ii),b.removeEventListener(`click`,ai),S.removeEventListener(`click`,oi),w.removeEventListener(`click`,si),H.removeEventListener(`click`,ci),W.removeEventListener(`click`,li),R.removeEventListener(`input`,ui),G.removeEventListener(`click`,di),j.removeEventListener(`click`,fi),z.removeEventListener(`click`,pi),ht.dispose(),e.replaceChildren())}}}var f2=Y,p2=2,m2=1.5,h2=5200,g2=.75,_2=1.6,e4=4.2,t4=100,n4=.15,r4=f2.waterfallAnchor??[-13.85,.78,-.35],i4=f2.codexProps?.length??16,a4=new Map;for(let e of f2.landmarks)a4.set(e.id,e);var o4=new Map;for(let e of f2.codexProps??[])o4.set(e.id,e);var s4=new Set([`tap`,`rail`,`fly`,`dismiss`,`mechanic`,`bell`,`omikuji`,`correct`,`wrong`,`shutter`,`glass_chime`,`chime`,`page`,`chime_done`,`ferry_horn`,`water_plink`,`gull_call`,`blueprint_toggle`]),c4={source:`fallback`,tempC:null,weatherCode:0,windKmh:9,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴朗`,labelEn:`Clear`,updatedAt:0};function l4(e){if(e<=0)return null;let t=f2.landmarks.find(t=>t.stationIndex===e);return t?t.id:f2.landmarks[e-1]?.id??null}function u4(e){return e.weatherSyncEnabled?{rain:e.weather.rainWeight,mist:e.weather.mistWeight,wind:e.weather.windNorm}:{rain:0,mist:.08,wind:.25}}(function(){let e=document.getElementById(`island-canvas`),t=document.getElementById(`hud-root`),n=document.getElementById(`app-shell`)??e?.parentElement??document.body;if(!e||!t)return;let r=_d(),i=null,a=l1(e=>{i?.setWeather(e)}),o=gy(r,a.getFallbackSnapshot());i=o;let s=de(e=>{o.setAudioState(e)}),c=ef(e,o.getState().quality),l=c.getQualityTier();l!==o.getState().quality&&o.setQuality(l);let u=hl(f2),d=ip(c.scene,l,u),f=uv(u);c.scene.add(f);let p=a_(l===`ultra`?p2:m2,e=>{c.setDpr(e)}),m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=null,E=0,D=!1,O=new Set(o.getState().discoveredIds??[]),k=pn(f2),A=new U,j=new U,M=new U,N={rain:0,mist:.08,wind:.25},P=!1,F=0,I=!1,L=0,R=-1/0,z=!1,B=-1/0,V=+!!o.getState().blueprintMode,H=-1/0,W=NaN,G=NaN,ee=-1,q=null,J=-1,te=-1,ne=-1,re=-1;function Y(e,t=!1){let n=e.quality===`eco`,{rain:r,mist:i,wind:a}=u4(e),o=Math.abs(i-re)>1e-4;(t||Math.abs(e.timePhase-ee)>1e-5||e.quality!==q||o)&&(gl(u,e.timePhase,n),d.update(e.timePhase,i,e.quality,c.markShadowDirty,u.uBlueprintMix.value),ee=e.timePhase,q=e.quality,re=i),(t||Math.abs(e.season-J)>1e-5||Math.abs(r-te)>1e-4||Math.abs(a-ne)>1e-4||o)&&(_l(u,e.season,r,a,i),J=e.season,te=r,ne=a)}function ie(e){e.weatherSyncEnabled?s.sync(e):s.sync({...e,weather:c4})}function ae(e){c.markActive(),F=performance.now()+h2,o.triggerMechanic(e),g?.trigger(e),e===`1takepass`&&v?.pulseTrafficGreen(),s.playSfx(`mechanic`)}function X(e){c.markActive(),o.setMusicMood(e),s.setVinylMood(e),y?.triggerVinylNudge()}function oe(e){c.markActive(),o.setCutaway(e),v?.setCutaway(e),c.markShadowDirty()}function Z(e){if(c.markActive(),e){Q.closeToolsPopover(),S?.close();let e=o.getState();e.activeCodexId!==null&&o.setActiveCodex(null),(e.focusedLandmark!==null||e.station!==0)&&o.focusLandmark(null)}o.setCinemaTour(e)}function se(){c.markActive(),b?.launchFireworks(),s.playFireworksFinale(),o.setFireworksActive(!0),Q.showToast(ea(o.getState().lang).codexAllUnlockedToast)}function le(e){V=+!!e,u.uBlueprintMix.value=V,d.setBlueprintMix(V)}function ue(e,t=!1){c.markActive(),o.setBlueprintMode(e),(t||o.getState().reducedMotion)&&le(e)}function fe(){Q.setHoverBeacon(null,0,0),Q.closeToolsPopover(),S?.close(),o.getState().activeCodexId!==null&&o.setActiveCodex(null)}function pe(e){c.markActive(),e&&fe(),o.setZenMode(e)}function me(){let e=o.toggleZenMode();c.markActive(),s.playSfx(e?`tap`:`dismiss`),e&&fe()}function he(e,t){if(e===null)return null;let n=ea(t);if(e.kind===`landmark`){let r=a4.get(e.id);return r?{key:`lm:${e.id}:${t}`,title:r.copy[t].shortLabel||r.copy[t].title,hint:n.hoverLandmarkHint}:null}if(e.kind===`codex`){let r=o4.get(e.id);return r?{key:`codex:${e.id}:${t}`,title:t===`zh`?r.titleZh:r.titleEn,hint:n.hoverCodexHint}:null}return e.id===`star_ferry`?{key:`vessel:star_ferry:${t}`,title:n.vesselFerryName,hint:n.vesselFerryHint}:e.id===`hk_junk`?{key:`vessel:hk_junk:${t}`,title:n.vesselJunkName,hint:n.vesselJunkHint}:{key:`vessel:harbor_sailboat:${t}`,title:n.vesselSailName,hint:n.vesselSailHint}}function ge(e,t,n){c.markActive();let r=t,i=n;if((r===void 0||i===void 0)&&_){let t=_.getVesselTargets();for(let n=0;n<t.length;n+=1)if(t[n].id===e){t[n].object.updateWorldMatrix(!0,!1),t[n].object.getWorldPosition(M),r=M.x,i=M.z;break}}r!==void 0&&i!==void 0&&Number.isFinite(r)&&Number.isFinite(i)&&tu(u,r,i,.65),s.playSfx(e===`star_ferry`?`ferry_horn`:`bell`);let a=ea(o.getState().lang),l=e===`star_ferry`?a.vesselFerryToast:e===`hk_junk`?a.vesselJunkToast:a.vesselSailToast;Q.showToast(l)}async function _e(e){c.markActive(),o.setQuality(e);let t=await c.setQualityTier(e);t!==o.getState().quality&&o.setQuality(t);let n=t===`eco`;if(h?.setTier(n),_?.setTier(n),_&&st.registerVessels(_.getVesselTargets()),m)for(let e=0;e<m.foliageMeshes.length;e+=1){let t=m.foliageMeshes[e],r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t instanceof K&&(t.alphaToCoverage=!n)}}return p.setDprCap(n?m2:p2),Y(o.getState(),!0),t}let et=an(c.camera,e,f2,()=>{c.markActive();let e=o.getState().mode;(e===`flying`||e===`rail_scrub`)&&o.setMode(`overview`)},(e,t)=>{if(t===`focus`&&e>0){o.setStation(e,!0);let t=l4(e);t&&ae(t)}else o.setMode(`overview`)});et.controls.addEventListener(`start`,()=>{P=!0,c.markActive()}),et.controls.addEventListener(`end`,()=>{P=!1});function tt(e,t=!1){let n=Math.max(0,Math.min(f2.landmarks.length,Math.round(e)));c.markActive(),o.getState().cinemaTour&&o.setCinemaTour(!1),o.getState().activeCodexId!==null&&o.setActiveCodex(null),n===0?(o.setStation(0,!1),et.flyToStation(0,`overview`,t),et.isFlying()&&o.setMode(`flying`)):(o.setStation(n,!1),et.flyToStation(n,`focus`,t),et.isFlying()&&(o.setMode(`flying`),s.playSfx(`fly`)))}function nt(e=!1){let t=o.getState();t.activeCodexId!==null&&o.setActiveCodex(null),(t.focusedLandmark!==null||t.station!==0||t.mode!==`overview`)&&(c.markActive(),s.playSfx(`dismiss`),o.focusLandmark(null),et.returnFromFocus(e),et.isFlying()&&o.setMode(`flying`))}function rt(e){var t;let n=o4.get(e);if(!n)return;c.markActive(),Q.closeToolsPopover(),o.getState().cinemaTour&&o.setCinemaTour(!1),n.requiresCutaway&&!o.getState().cutaway&&oe(!0),(o.getState().focusedLandmark!==null||o.getState().station!==n.stationIndex)&&o.setStation(n.stationIndex,!1);let r=o.discoverCodex(n.id);o.setActiveCodex(n.id),b?.triggerPropMotion(n.id),n.id===`hq_vinyl`?y?.triggerVinylNudge():n.id===`jp_shishi`?g?.trigger(`jp`):n.id===`otp_gantry`?(g?.trigger(`1takepass`),v?.pulseTrafficGreen()):n.id===`ielts_armillary`&&g?.trigger(`ielts8`),s.playSfx((t=n.sfx,s4.has(t)?t:`tap`));let i=(ut||window.innerWidth||1)/Math.max(1,dt||window.innerHeight||1),a=mn(n,o.getState().isMobileViewport,i);if(et.flyToPose(a.pos,a.target),r.completedNow)se();else if(r.isNew){let e=o.getState().lang,t=e===`zh`?n.titleZh:n.titleEn;Q.showToast(`${ea(e).codexNewToast} · ${t} (${r.total}/${i4})`)}}async function it(){return S||(C||=ce(()=>import(`./v2-codex-drawer-ZErRodrd.js`).then(e=>{let n=e.createCodexDrawer(f2,{onSelectProp(e){rt(e)},onReplayFireworks(){se()},onResetCodex(){s.playSfx(`dismiss`),o.resetCodex(),o.setActiveCodex(null),o.setFireworksActive(!1)},onClose(){s.playSfx(`dismiss`)}},t??void 0);return S=n,n}),[]))}async function at(){c.markActive(),s.playSfx(`tap`),Q.closeToolsPopover(),o.getState().cinemaTour&&o.setCinemaTour(!1),(await it()).open(o.getState())}async function ot(){if(D)return null;D=!0,c.markActive(),s.playSfx(`shutter`),Q.showToast(ea(o.getState().lang).postcardSaving);try{let{capturePostcard:e}=await ce(async()=>{let{capturePostcard:e}=await import(`./v2-postcard-DQy-PNxk.js`);return{capturePostcard:e}},[]),t=o.getState(),n=await e({renderer:c.renderer,renderFrame:()=>c.renderOnce(0),state:t,discoveredCount:t.discoveredIds?.length??0,totalCodex:i4});return Q.showToast(ea(o.getState().lang).postcardSaved),n}catch{return Q.showToast(ea(o.getState().lang).postcardFailed),null}finally{D=!1}}let Q=d2(t,f2,{onSelectStation(e){s.playSfx(e===0?`dismiss`:`rail`),tt(e,!1)},onCloseFocus(){nt(!1)},onReplayMechanic(e){ae(e)},onTimePhaseChange(e){c.markActive(),o.setTimePhase(e)},onSeasonSelect(e){c.markActive(),s.playSfx(`tap`),o.setSeasonTarget(e)},onToggleWeatherSync(){c.markActive(),s.playSfx(`tap`),o.setWeatherSyncEnabled(!o.getState().weatherSyncEnabled)},onToggleQuality(){s.playSfx(`tap`),_e(o.getState().quality===`ultra`?`eco`:`ultra`)},onToggleLang(){c.markActive(),s.playSfx(`tap`),o.setLang(o.getState().lang===`zh`?`en`:`zh`)},onToggleAudio(){c.markActive(),s.toggle()},onOpenCodex(){at()},onToggleCutaway(){s.playSfx(`tap`),oe(!o.getState().cutaway)},onToggleCinemaTour(){s.playSfx(`tap`),Z(!o.getState().cinemaTour)},onCapturePostcard(){ot()},onToggleBlueprint(){o.toggleBlueprintMode(),s.playSfx(`blueprint_toggle`),c.markActive()},onToggleZen(){me()},onCloseCodexStory(){c.markActive(),s.playSfx(`dismiss`),o.setActiveCodex(null)},onJumpCodexLandmark(e){o.setActiveCodex(null),e>0&&(s.playSfx(`rail`),tt(e,!1))},onPortalLandmarkChange:function(e,t,n){let r=++E;if(e!==`workout`&&g?.setWorkoutStretchProgress(null),e!==`pillsreminder`&&g?.setPillsBreathPhase(`idle`),e===null){w?.unmount();return}let i=t=>{if(r!==E)return;let i=o.getState();i.mode===`focus`&&i.focusedLandmark===e&&t.mount(e,n,i.musicMood??null)};w?i(w):(T||=ce(()=>import(`./v2-micro-widgets-C4F1Cc5c.js`).then(e=>{let n=e.createMicroWidgetHost(t,{onSetVinylMood(e){X(e)},onPlaySfx(e){s.playSfx(e)},onWorkoutDialProgress(e){c.markActive(),g?.setWorkoutStretchProgress(e)},onBreathPhase(e){c.markActive(),g?.setPillsBreathPhase(e)}});return w=n,n}),[])).then(i)}});hi(Q.railElement,()=>o.getState().station,e=>{s.playSfx(e===0?`dismiss`:`rail`),tt(e,!1)},function(){let e=o.getState();e.zenMode?(pe(!1),s.playSfx(`dismiss`)):S?.isOpen()?(S.close(),s.playSfx(`dismiss`)):Q.isToolsPopoverOpen()?(Q.closeToolsPopover(),s.playSfx(`dismiss`)):e.activeCodexId===null?e.cinemaTour?(Z(!1),s.playSfx(`dismiss`)):performance.now()-B<80||nt(!1):(o.setActiveCodex(null),s.playSfx(`dismiss`))},()=>{c.markActive(),s.toggle()},{onToggleZen:me});let st=ai(e,c.camera,c.scene,f2,()=>P,e=>{c.markActive(),s.playSfx(`tap`);let t=o.getState();if(t.mode===`focus`&&t.focusedLandmark===e){ae(e);return}let n=function(e){let t=f2.landmarks.find(t=>t.id===e);return t?t.stationIndex:0}(e);n>0&&tt(n,!1)},void 0,{isCutawayOpen:()=>!!o.getState().cutaway,onPickCodexProp:e=>rt(e),isHoverSuppressed:()=>{let e=o.getState();return!!(S?.isOpen()||e.mode===`focus`||e.focusedLandmark!==null||Q.isToolsPopoverOpen()||e.activeCodexId!==null||e.zenMode)},onHoverTarget:(e,t,n)=>{Q.setHoverBeacon(he(e,o.getState().lang),t,n)},onPickVessel:(e,t,n)=>ge(e,t,n),onPickOcean:(e,t)=>{S?.isOpen()||Q.isToolsPopoverOpen()||(tu(u,e,t,1),s.playSfx(`water_plink`),c.markActive())}});k.attachCancelListeners(()=>{o.getState().cinemaTour&&o.setCinemaTour(!1)},e=>{if(e.type===`keydown`&&e.key===`Escape`){let e=o.getState();return e.zenMode||S?.isOpen()||Q.isToolsPopoverOpen()||e.activeCodexId!==null?!0:(B=performance.now(),!1)}let t=e.target instanceof Element?e.target:null;return!!(t&&t.closest(`#cinema-tour-banner`))});function ct(e){let t=!!e.cinemaTour;t&&!k.isActive()?(Q.closeToolsPopover(),S?.close(),k.start(e.timePhase*24),c.markActive()):!t&&k.isActive()&&k.stop()}o.subscribe((e,t)=>{if(e.discoveredIds!==t.discoveredIds){O.clear();let t=e.discoveredIds??[];for(let e=0;e<t.length;e+=1)O.add(t[e])}!!e.cutaway!=!!t.cutaway&&v?.setCutaway(!!e.cutaway),!!e.cinemaTour!=!!t.cinemaTour&&ct(e),e.zenMode&&!t.zenMode&&fe(),e.reducedMotion&&(!!e.blueprintMode!=!!t.blueprintMode||!t.reducedMotion)&&le(!!e.blueprintMode),e.musicMood!==t.musicMood&&w?.setMusicMood(e.musicMood??null),e.lang!==t.lang&&w?.setLang(e.lang),Q.sync(e),S?.update(e),ie(e),Y(e)});let lt=o.getState();le(!!lt.blueprintMode),u.uRainWetness.value=u4(lt).rain,Q.sync(lt),ie(lt),Y(lt,!0);let ut=0,dt=0,ft=null;function pt(e,t){let n=Math.max(1,Math.round(e)),r=Math.max(1,Math.round(t));ut=n,dt=r;let i=n<768;o.setMobileViewport(i),c.resize(n,r);let a=o.getState();et.handleResize(n,r,i,a.mode===`focus`&&a.focusedLandmark!==null)}pt(n.clientWidth||window.innerWidth,n.clientHeight||window.innerHeight),typeof ResizeObserver<`u`&&new ResizeObserver(e=>{let t=e[e.length-1]?.contentRect;if(!t)return;let n=Math.round(t.width),r=Math.round(t.height);Math.abs(n-ut)<=2&&Math.abs(r-dt)<=2||(ft!==null&&clearTimeout(ft),ft=setTimeout(()=>{ft=null,pt(n,r)},120))}).observe(n);let mt=typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,ht=()=>c.markActive();window.addEventListener(`pointerdown`,ht,{passive:!0}),window.addEventListener(`wheel`,ht,{passive:!0}),window.addEventListener(`touchstart`,ht,{passive:!0}),window.addEventListener(`keydown`,ht,{passive:!0}),e.addEventListener(`pointermove`,e=>{if(c.markActive(),e.pointerType!==`mouse`||mt&&!mt.matches)return;let t=ut||window.innerWidth||1,n=dt||window.innerHeight||1;et.setPointerParallax(e.clientX/t*2-1,-(e.clientY/n)*2+1)},{passive:!0}),e.addEventListener(`pointerleave`,()=>{et.setPointerParallax(0,0)}),window.__CHILLPARK_DEBUG__={getTelemetry:()=>({...c.getTelemetry(),emaMs:Math.round(p.getEmaMs()*100)/100}),getState:()=>o.getState(),selectStation:(e,t=!1)=>tt(e,t),closeFocus:(e=!1)=>nt(e),setTimePhase:e=>{c.markActive(),o.setTimePhase(e),Y(o.getState(),!0),c.markShadowDirty()},setSeason:(e,t=!1)=>{if(c.markActive(),o.setSeasonTarget(e),t){for(let t=0;t<60&&o.getState().season!==e;t+=1)o.stepSeasonContinuous(.1);Y(o.getState(),!0)}},setQuality:e=>_e(e),setLang:e=>{c.markActive(),o.setLang(e)},triggerMechanic:e=>ae(e),setCutaway:e=>oe(e),setCinemaTour:e=>Z(e),discoverCodex:e=>{c.markActive();let t=o.discoverCodex(e);return t.completedNow&&se(),t},inspectCodex:e=>rt(e),openCodexDrawer:()=>at(),launchFireworks:()=>se(),capturePostcard:()=>ot(),setVinylMood:e=>X(e),getV2Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{cutaway:!!e.cutaway,cutawayProgress:v?.getCutawayProgress()??0,cinemaTour:!!e.cinemaTour,discoveredCount:e.discoveredIds?.length??0,activeCodexId:e.activeCodexId??null,musicMood:e.musicMood??null,fireworksActive:!!(e.fireworksActive||b?.isFireworksActive()),drawCalls:t.calls,programs:t.programs,triangles:t.triangles,isIdle:t.isIdle}},setBlueprintMode:(e,t=!1)=>ue(e,t),setZenMode:e=>pe(e),spawnOceanRipple:(e,t,n=1)=>{tu(u,e,t,n),c.markActive()},triggerVesselTap:e=>ge(e),cancelOpeningGlide:()=>et.cancelOpeningGlide(),getV3Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{blueprintMode:!!e.blueprintMode,blueprintMix:u.uBlueprintMix.value,rainWetness:u.uRainWetness.value,cloudCover:u.uCloudCover.value,nightWeight:u.uNightWeight.value,zenMode:!!e.zenMode,openingGliding:et.isOpeningGliding(),vesselCount:_?.getVesselTargets().length??0,drawCalls:t.calls,programs:t.programs,triangles:t.triangles,isIdle:t.isIdle}}};function gt(e,t){e.weatherSyncEnabled?(t.rain=e.weather.rainWeight,t.mist=e.weather.mistWeight,t.wind=e.weather.windNorm):(t.rain=0,t.mist=.08,t.wind=.25)}window.addEventListener(`pagehide`,e=>{e.persisted||(x?.dispose(),x=null)}),async function(){let e=o.getState().quality,{world:t,lightmapTex:n,waterNormalTex:r}=await sv(f2,e,e=>Q.setPreloaderProgress(8+e*80),u);m=t,c.scene.add(t.root);let i=e===`eco`;g0(t,n,u,i),d.setEmissiveMaterials(t.emissiveMaterials);let l=dr(f2,u,r);c.scene.add(l),h=dg(f2,u,i),c.scene.add(h.group),g=pf(f2,t),_=cd(c.scene,t,i),st.registerVessels(_.getVesselTargets()),v=_c(t,f2),y=lh(c.scene,t),b=lo(c.scene,t,f2,i),x?.dispose(),x=p_(c.scene,t,u);let f=o.getState();if(v.setCutaway(!!f.cutaway),f.cutaway){for(let e=0;e<20;e+=1)v.update(.05,0,!0);L=v.getCutawayProgress()}le(!!f.blueprintMode),gt(f,N),u.uRainWetness.value=N.rain,f.station>0&&et.flyToStation(f.station,`focus`,!0),Y(f,!0),h.update(.016,0,f.focusedLandmark),g.update(.016,0,f.timePhase),v.update(.016,0,g.isSignalGreen()),_.update(.016,0,f.timePhase,N,f.season),y.update(.016,0,f,!1);let S=v.getCutawayProgress();b.update(.016,0,O,f.activeCodexId??null,S),x.update(.016,0,S),Q.setPreloaderProgress(94),await c.prewarm(c.scene,c.camera);let C=o.getState(),w=!C.cutaway&&!C.cinemaTour&&C.station===0&&!C.zenMode&&!C.reducedMotion&&et.prepareOpeningGlide();c.renderOnce(0),Q.hidePreloader(),o.setReady(!0),w&&(et.startOpeningGlide(),c.markActive()),a.start(),o.getState().cinemaTour&&ct(o.getState()),c.start(e=>{o.stepSeasonContinuous(e.dt);let t=o.getState(),n=!!(t.cinemaTour&&k.isActive());if(n){let n=k.sample(e.dt,A,j,t.isMobileViewport);et.applyExternalPose(A,j),o.setTimePhase(n.timeOfDay/24)}let r=o.getState(),i=r.reducedMotion?0:e.dt,a=r.reducedMotion?0:e.elapsed;r.reducedMotion||(u.uTime.value=e.elapsed);let l=performance.now();gt(r,N);let f=N.rain,m=u.uRainWetness.value;if(Math.abs(f-m)>5e-4){if(r.reducedMotion)u.uRainWetness.value=f;else{let t=f>m?_2:e4,n=m+(f-m)*(1-Math.exp(-e.dt/t));u.uRainWetness.value=Math.abs(f-n)<=5e-4?f:n}}else m!==f&&(u.uRainWetness.value=f);let S=!r.reducedMotion&&Math.abs(u.uRainWetness.value-f)>.002,C=!!r.blueprintMode,w=+!!C;r.reducedMotion?V=w:V!==w&&(V=Math.max(0,Math.min(1,V+(C?1:-1)*e.dt/g2)));let T=function(e){let t=e<=0?0:e>=1?1:e;return t<.5?4*t*t*t:1-(-2*t+2)**3/2}(V);Math.abs(T-u.uBlueprintMix.value)>1e-5&&(u.uBlueprintMix.value=T,d.setBlueprintMix(T));let E=!r.reducedMotion&&Math.abs(V-w)>5e-4,D=Math.abs(r.season-r.targetSeason)>.001,M=v?.getCutawayProgress()??0,P=Math.abs(M-+!!r.cutaway)>.001,B=b?.isFireworksActive()??!1;r.fireworksActive&&!B&&o.setFireworksActive(!1);let U=et.isFlying()||n||D||P||E||S||B||l<F;U!==I&&(I=U,c.setBusy(U)),et.update(e.dt,e.elapsed,e.isIdle);let K=c.camera.position,ee=Math.hypot(K.x-r4[0],K.y-r4[1],K.z-r4[2]),q=K.y;(!Number.isFinite(W)||Math.abs(ee-W)>n4||Math.abs(q-G)>n4)&&l-H>=t4&&(H=l,W=ee,G=q,s.updateSpatial(ee,q)),st.updateHover(),Y(r),h?.update(i,e.elapsed,r.focusedLandmark),g?.update(i,a,r.timePhase);let J=L,te=r.reducedMotion?P?e.dt:0:e.dt;v?.update(te,a,g?.isSignalGreen());let ne=v?.getCutawayProgress()??0;Math.abs(ne-J)>1e-4?(L=ne,z=!0,l-R>=66&&(R=l,c.markShadowDirty())):z&&(z=!1,c.markShadowDirty()),_?.update(i,a,r.timePhase,N,r.season),y?.update(e.dt,e.elapsed,r,e.isIdle),b?.update(B?e.dt:i,a,O,r.activeCodexId??null,ne),x?.update(i,a,ne),p.sample(e.frameMs,e.isIdle)})}().catch(()=>{Q.hidePreloader(),o.setReady(!0)})})();export{ea as t};