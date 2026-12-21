const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-three-core-CwB4u4tM.js"])))=>i.map(i=>d[i]);
import{At as e,B as t,Bn as n,C as r,Cn as i,D as a,Dt as o,En as s,Fn as c,H as l,Ht as u,In as d,Kn as f,M as p,Nn as m,O as h,On as g,Ot as _,P as v,Pt as y,R as b,U as x,Vn as S,Vt as C,b as w,c as T,cr as E,d as D,f as O,ft as k,ht as A,jt as j,kt as M,l as N,m as P,mt as F,nt as I,o as ee,or as L,p as R,pt as z,qn as B,s as V,sr as H,tt as U,ut as te,yt as W}from"./vendor-three-core-CwB4u4tM.js";import{a as ne,i as re,n as G,r as K,t as ie}from"./vendor-three-addons-Drfc-GLi.js";import{t as q}from"./vendor-three-Drew2hq-.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var J={version:`4.0.0`,title:`ChillPark 3D Personal HQ Island`,coordinateSystem:{threeUp:`Y`,blenderUp:`Z`,formula:`blenderPos = [threePos.x, -threePos.z, threePos.y] (matches Blender glTF export_yup=True)`},assets:{desktopGlb:`/home/models/island_world.glb`,mobileGlb:`/home/models/island_world_mobile.glb`,desktopLightmap:`/home/textures/island_lightmap.webp`,mobileLightmap:`/home/textures/island_lightmap_mobile.webp`,waterNormal:`/home/textures/water_normal.webp`},budgets:{desktopGlbMaxBytes:4718592,mobileGlbMaxBytes:2569011,desktopLightmapMaxBytes:996147,mobileLightmapMaxBytes:389120,mobileColdPayloadMaxBytes:4194304,mobileMaxDrawCalls:120,desktopMaxDrawCalls:150,mobileMaxPrograms:48},island:{widthX:26,depthZ:22,seaLevelY:0,plinthBottomY:-1.6,tiers:{waterfront:.75,ridge:1.65,crown:2.55,apex:3.1},sdfLobes:[{id:`main`,cx:0,cz:0,rx:13,rz:11,sminK:2.2},{id:`onsen_promontory`,cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{id:`south_jetty`,cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}]},materials:{Mat_Basalt_Plinth:{hex:`#1E2228`,roughness:.86,metallic:0,lightmapped:!0,family:`terrain`},Mat_Basalt_Paver:{hex:`#2B3038`,roughness:.8,metallic:0,lightmapped:!0,family:`terrain`},Mat_Travertine_Wall:{hex:`#D8CEC0`,roughness:.74,metallic:0,lightmapped:!0,family:`arch`},Mat_Cedar_Slat:{hex:`#9A663F`,roughness:.64,metallic:0,lightmapped:!0,family:`arch`},Mat_Oak_Deck:{hex:`#6B4B32`,roughness:.68,metallic:0,lightmapped:!0,family:`arch`},Mat_Bronze_Frame:{hex:`#2A2623`,roughness:.38,metallic:.88,lightmapped:!0,family:`arch`},Mat_Glass_LowIron:{hex:`#D7E6E4`,roughness:.06,metallic:.05,alpha:.32,lightmapped:!1,family:`glass`},Mat_Terracotta_Accent:{hex:`#B85136`,roughness:.72,metallic:0,lightmapped:!0,family:`arch`},Mat_Foliage_Atlas:{hex:`#486043`,roughness:.78,metallic:0,alphaCutoff:.45,lightmapped:!1,family:`foliage`},Mat_Water_Onsen:{hex:`#3B8A8C`,roughness:.1,metallic:.04,alpha:.82,lightmapped:!1,family:`glass`},Mat_Emissive_Warm:{hex:`#FFB969`,roughness:.9,metallic:0,emissiveStrength:2.2,lightmapped:!1,family:`emissive`},Mat_Emissive_Signal:{hex:`#34D399`,roughness:.4,metallic:0,emissiveStrength:2,lightmapped:!1,family:`emissive`},Mat_Metal_Silver:{hex:`#C8CFD8`,roughness:.24,metallic:.85,lightmapped:!1,family:`arch`},Mat_Brass_Warm:{hex:`#C9A45C`,roughness:.3,metallic:.9,lightmapped:!1,family:`arch`},Mat_Miniature_Enamel:{hex:`#FFFFFF`,roughness:.46,metallic:.06,lightmapped:!1,vertexColors:!0,family:`miniature`}},overview:{stationIndex:0,id:`overview`,cameraDesktop:{pos:[22.8,10.6,23.6],target:[0,2.75,-.6]},mobileDistanceMultiplier:1.76,mobileTargetOffsetY:-.75,copy:{zh:{shortLabel:`全島總覽`,title:`ChillPark 微縮主嶼`,summary:`六座建築地標立於玄武岩海島，隨日夜與四季靜靜呼吸。`,cta:`探索六大地標`},en:{shortLabel:`Overview`,title:`ChillPark Island`,summary:`Six architectural landmarks resting on a basalt sanctuary, shifting softly with tide, light, and season.`,cta:`Explore Landmarks`}}},landmarks:[{stationIndex:1,id:`hq`,route:`/`,collection:`Col_Landmark_HQ`,tier:`crown`,threePos:[.4,2.55,.2],blenderPos:[.4,-.2,2.55],footprint:[6.8,5.2],peakY:6.2,hitbox:{center:[.4,4.15,.2],size:[6.4,3.3,4.8]},meltZone:[.4,2.55,.2,5.8],cameraDesktop:{pos:[5,6.2,9.6],target:[.4,3.85,.2]},mobileDistanceMultiplier:1.26,pivots:[{name:`Pivot_HQ_GlassDoor`,threePos:[.4,3.65,2.15],blenderPos:[.4,-2.15,3.65],motion:`slide_x`,amplitude:1.35},{name:`Pivot_HQ_Beacon`,threePos:[2.2,5.65,-.8],blenderPos:[2.2,.8,5.65],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`主嶼指揮閣`,title:`主嶼指揮閣`,summary:`懸挑雪松屋簷俯瞰海灣，掌管全港泊車即時搜尋與路線比較。`,mechanicLabel:`展開玻璃廳與海港風標`,cta:`前往 ChillPark ↗`},en:{shortLabel:`ChillPark HQ`,title:`ChillPark Main Pavilion`,summary:`Cantilevered cedar eaves overlooking the cove — headquarters for Hong Kong live parking search.`,mechanicLabel:`Slide Atrium & Sweep Vane`,cta:`Open ChillPark ↗`}}},{stationIndex:2,id:`jp`,route:`/jp/`,collection:`Col_Landmark_JP`,tier:`ridge`,threePos:[-7.6,1.65,-2.2],blenderPos:[-7.6,2.2,1.65],footprint:[5.4,4.6],peakY:5.5,hitbox:{center:[-7.6,3.55,-2.2],size:[6,4,5.2]},meltZone:[-7.6,1.65,-2.2,6.2],cameraDesktop:{pos:[-13.4,5.8,4.2],target:[-7.6,3.15,-2.2]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],motion:`tip_z`,amplitude:-.56},{name:`Pivot_JP_RopewayCar`,threePos:[-7.6,4.85,-3.55],blenderPos:[-7.6,3.55,4.85],motion:`glide_x`,amplitude:1.6}],copy:{zh:{shortLabel:`仙台藏王湯屋`,title:`仙台·藏王湯屋`,summary:`檜木飛簷映照火山露天湯池，收錄東北雪國行程與選宿手冊。`,mechanicLabel:`傾倒鹿威與啟動纜車`,cta:`打開冬日旅程手冊 ↗`},en:{shortLabel:`Sendai Onsen`,title:`Sendai & Zao Onsen Pavilion`,summary:`Sweeping cedar eaves over a volcanic rotenburo pool, housing the Tohoku winter journey and hotel guide.`,mechanicLabel:`Tip Shishi-Odoshi & Glide Ropeway`,cta:`Open Trip Guide ↗`}}},{stationIndex:3,id:`ielts8`,route:`/ielts8/`,collection:`Col_Landmark_IELTS`,tier:`apex`,threePos:[-3.8,3.1,-6.4],blenderPos:[-3.8,6.4,3.1],footprint:[3.8,3.8],peakY:9.8,hitbox:{center:[-3.8,6.45,-6.4],size:[4.4,6.9,4.4]},meltZone:[-3.8,3.1,-6.4,4.5],cameraDesktop:{pos:[5.6,9.4,3.8],target:[-3.8,6.3,-6.4]},mobileDistanceMultiplier:1.28,pivots:[{name:`Pivot_IELTS_Louvers_L`,threePos:[-4.75,5.85,-4.65],blenderPos:[-4.75,4.65,5.85],motion:`swing_y`,amplitude:-.78},{name:`Pivot_IELTS_Louvers_R`,threePos:[-2.85,5.85,-4.65],blenderPos:[-2.85,4.65,5.85],motion:`swing_y`,amplitude:.78},{name:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`學術書塔`,title:`學術書塔`,summary:`洞石與垂木交織的島嶼燈塔，每日十分鐘精進 IELTS 8.0 詞彙與寫作。`,mechanicLabel:`開啟百葉書窗與渾儀`,cta:`進入每日詞彙訓練 ↗`},en:{shortLabel:`Library Tower`,title:`IELTS 8 Archival Tower`,summary:`Travertine and vertical-cedar campanile crowned by an armillary beacon for daily IELTS 8.0 study.`,mechanicLabel:`Open Louvers & Spin Armillary`,cta:`Open Study Folio ↗`}}},{stationIndex:4,id:`1takepass`,route:`/1takepass/`,collection:`Col_Landmark_1TP`,tier:`ridge`,threePos:[7.8,1.65,-2.6],blenderPos:[7.8,2.6,1.65],footprint:[6,4.4],peakY:5.4,hitbox:{center:[7.8,3.45,-2.6],size:[6.4,3.9,4.8]},meltZone:[7.8,1.65,-2.6,5.4],cameraDesktop:{pos:[14.4,6,4.4],target:[7.8,3.1,-2.6]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_1TP_Car`,threePos:[7.8,3.18,-2.92],blenderPos:[7.8,2.92,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],motion:`signal_cycle`,amplitude:1}],copy:{zh:{shortLabel:`駕考天橋館`,title:`都市駕考天橋館`,summary:`弧形洞石高架橋橫越東岸岩隙，收錄三百題 1A 自動波筆試與路標庫。`,mechanicLabel:`轉綠燈並駛過天橋`,cta:`開始 1A 筆試練習 ↗`},en:{shortLabel:`Driving Overpass`,title:`Urban Driving Overpass`,summary:`Curved travertine hillside flyover and glazed study lounge with 300 HK 1A driving exam questions.`,mechanicLabel:`Green Signal & Run Coupe`,cta:`Start 1A Practice ↗`}}},{stationIndex:5,id:`workout`,route:`/workout/`,collection:`Col_Landmark_Workout`,tier:`waterfront`,threePos:[6.8,.75,4.4],blenderPos:[6.8,-4.4,.75],footprint:[5,4],peakY:4.5,hitbox:{center:[6.8,2.6,4.4],size:[5.4,3.8,4.4]},meltZone:[6.8,.75,4.4,4.8],cameraDesktop:{pos:[13.2,5,11.4],target:[6.8,2.3,4.4]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Workout_Skylight`,threePos:[6.8,3.65,4.05],blenderPos:[6.8,-4.05,3.65],motion:`tilt_x`,amplitude:.49},{name:`Pivot_Workout_Dial`,threePos:[6.8,2.55,5.75],blenderPos:[6.8,-5.75,2.55],motion:`sweep_z`,amplitude:-6.283185}],copy:{zh:{shortLabel:`日光健身室`,title:`日光玻璃健身室`,summary:`鋸齒天窗引入海岸晨光，以精準六十分鐘訓練計時器刻畫每日節奏。`,mechanicLabel:`開啟鋸齒天窗與計時盤`,cta:`啟動訓練計時器 ↗`},en:{shortLabel:`Athletic Studio`,title:`Sunlit Glass Athletic Studio`,summary:`Sawtooth north-light studio cantilevered over the waterfront deck for 60-minute interval workouts.`,mechanicLabel:`Open Skylight & Sweep Timer`,cta:`Launch Workout Timer ↗`}}},{stationIndex:6,id:`pillsreminder`,route:`/pillsreminder/`,collection:`Col_Landmark_Pills`,tier:`waterfront`,threePos:[-6.4,.75,4.8],blenderPos:[-6.4,-4.8,.75],footprint:[4.6,3.8],peakY:4.6,hitbox:{center:[-6.4,2.65,4.8],size:[5,4,4.2]},meltZone:[-6.4,.75,4.8,5],cameraDesktop:{pos:[-12.4,4.8,11.8],target:[-6.4,2.2,4.8]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Pills_Vent_L`,threePos:[-6.85,3.85,4.8],blenderPos:[-6.85,-4.8,3.85],motion:`tilt_z`,amplitude:.42},{name:`Pivot_Pills_Vent_R`,threePos:[-5.95,3.85,4.8],blenderPos:[-5.95,-4.8,3.85],motion:`tilt_z`,amplitude:-.42}],copy:{zh:{shortLabel:`草本溫室`,title:`靜謐草本溫室`,summary:`黑銅拱架覆蓋琉璃花房，以溫和清晰節律陪伴每日服藥與照護紀錄。`,mechanicLabel:`升起溫室蝶翼天窗`,cta:`檢視四日食藥表 ↗`},en:{shortLabel:`Apothecary`,title:`Botanical Apothecary Greenhouse`,summary:`Ribbed bronze conservatory over a travertine reflection pond keeping calm daily medication logs.`,mechanicLabel:`Lift Butterfly Ridge Vents`,cta:`Open Dose Schedule ↗`}}}],ambientPivots:[{name:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],motion:`bob_water`,amplitude:.06},{name:`Pivot_Star_Ferry`,threePos:[16.34,0,14.11],blenderPos:[16.34,-14.11,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_Harbor_Sailboat`,threePos:[-14.44,0,12.95],blenderPos:[-14.44,-12.95,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_HK_Junk`,threePos:[-22.7,0,1.79],blenderPos:[-22.7,-1.79,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_JP_Noren`,threePos:[-7.22,3.83,-1.5],blenderPos:[-7.22,1.5,3.83],motion:`sway_x`,amplitude:.12},{name:`Pivot_JP_RopewayCar_B`,threePos:[-7.6,4.85,-4.05],blenderPos:[-7.6,4.05,4.85],motion:`glide_x`,amplitude:-1.6},{name:`Pivot_1TP_Bus`,threePos:[8.648,3.18,-2.204],blenderPos:[8.648,2.204,3.18],motion:`arc_car`,amplitude:-1},{name:`Pivot_1TP_Taxi`,threePos:[6.462,3.18,-2.814],blenderPos:[6.462,2.814,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],motion:`spin_y`,amplitude:3.49},{name:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],motion:`swing_y`,amplitude:.52},{name:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],motion:`tip_z`,amplitude:.45},{name:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],motion:`spin_y`,amplitude:12.566},{name:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],motion:`swing_y`,amplitude:-.18},{name:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],motion:`slide_x`,amplitude:.28},{name:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],motion:`tip_z`,amplitude:.08},{name:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],motion:`spin_y`,amplitude:6.283},{name:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],motion:`spin_y`,amplitude:6.283}],cutawayRoofs:[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}],codexProps:[{id:`harbor_skiff`,stationIndex:0,nodeName:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],hitbox:[2.5,.95,1.35],cameraPos:[5.4,2.35,13.8],cameraTarget:[2.2,.24,10.2],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`泊岸雪松小艇`,titleEn:`Moored Harbor Skiff`,storyZh:`繫於南碼頭東灣的手工雪松木艇，隨海港潮汐輕輕起伏，見證每日啟航的靜謐時刻。`,storyEn:`Hand-built in clinker cedar along the east cove, rising gently with every harbor tide.`},{id:`star_ferry_bell`,stationIndex:0,nodeName:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],hitbox:[.65,1.05,.65],cameraPos:[-3.85,2.55,13.1],cameraTarget:[-1.05,1.38,9.95],indoor:!1,requiresCutaway:!1,sfx:`bell`,titleZh:`維港碼頭銅鐘`,titleEn:`Star Ferry Harbor Bell`,storyZh:`懸於潮汐碼頭盡頭的鑄銅報時鐘，清脆鐘聲喚起天星小輪靠岸時的舊日海港情懷。`,storyEn:`Cast in marine brass at the jetty pierhead, echoing classic Victoria Harbour crossings.`},{id:`plaza_compass`,stationIndex:0,nodeName:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],hitbox:[1.3,.35,1.3],cameraPos:[1.85,3.65,10.65],cameraTarget:[0,.8,7.25],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`南岸黃銅羅盤`,titleEn:`South Plaza Compass Rose`,storyZh:`鑲嵌於南廣場玄武岩地磚中央的方位羅盤，指針恆指正北，為初臨海島的旅人引路。`,storyEn:`Set flush into the basalt arrival quay, anchoring every heading across the sanctuary.`},{id:`hq_vinyl`,stationIndex:1,nodeName:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],hitbox:[.65,.42,.55],cameraPos:[1.45,5.45,2.65],cameraTarget:[-.38,3.44,-1.52],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`主嶼黑膠唱盤`,titleEn:`HQ Spinning Vinyl Turntable`,storyZh:`置於指揮閣北側木櫃上的胡桃木唱盤，唱針輕落即隨心境切換爐火、微雨與午夜樂章。`,storyEn:`A drop of its brass tonearm shifts the pavilion between hearth, rain, and lo-fi moods.`},{id:`hq_monitors`,stationIndex:1,nodeName:`Screen_HQ_Left`,threePos:[2.32,3.83,.54],blenderPos:[2.32,-.54,3.83],hitbox:[.65,.58,1.35],cameraPos:[-.95,6.35,2.75],cameraTarget:[2.2,3.8,.54],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`指揮閣雙螢幕桌`,titleEn:`HQ Live Dual-Monitor Desk`,storyZh:`面向海灣的實木工作檯配以雙螢幕顯示器，即時呈現全港泊車動態與海島氣象讀數。`,storyEn:`Twin angled displays overlook the harbor, streaming live Hong Kong parking and coastal weather.`},{id:`hq_espresso`,stationIndex:1,nodeName:`Prop_HQ_EspressoCarafe`,threePos:[2.08,3.68,-1.46],blenderPos:[2.08,1.46,3.68],hitbox:[.85,.55,.65],cameraPos:[4.35,5.45,1.95],cameraTarget:[2.08,3.62,-1.46],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`手沖咖啡玻璃壺`,titleEn:`Espresso Bar Carafe`,storyZh:`置於指揮閣東北角吧檯的手沖咖啡壺，晨間微熱蒸氣為規劃行程的一天揭開序幕。`,storyEn:`Warm steam curls from the walnut espresso counter, marking the calm morning ritual.`},{id:`jp_shishi`,stationIndex:2,nodeName:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],hitbox:[.9,.85,.75],cameraPos:[-12.2,3.95,2.15],cameraTarget:[-9.1,2.25,-.75],indoor:!1,requiresCutaway:!1,sfx:`mechanic`,titleZh:`竹製驚鹿添水`,titleEn:`Bamboo Shishi-Odoshi`,storyZh:`湯池畔承接山泉的青竹鹿威，注滿傾瀉敲擊玄武岩的清響，令整個庭園瞬間靜謐。`,storyEn:`Fed by warm mineral runoff beside the rotenburo, each bamboo knock stills the courtyard.`},{id:`jp_omikuji`,stationIndex:2,nodeName:`Prop_JP_OmikujiBox`,threePos:[-6.18,2.39,-2.86],blenderPos:[-6.18,2.86,2.39],hitbox:[.55,.65,.55],cameraPos:[-10.1,7.35,.35],cameraTarget:[-6.18,2.39,-2.86],indoor:!0,requiresCutaway:!0,sfx:`omikuji`,titleZh:`湯屋木製御神籤筒`,titleEn:`Onsen Omikuji Box`,storyZh:`靜置於湯屋榻榻米茶室的六角雪松籤筒，輕搖一籤即可為東北雪國之旅占卜吉運。`,storyEn:`Resting beside the tatami chabudai, this hexagonal cedar shaker draws fortunes for Tohoku travels.`},{id:`ielts_armillary`,stationIndex:3,nodeName:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],hitbox:[1.25,1.25,1.25],cameraPos:[.35,10.1,-2.45],cameraTarget:[-3.8,8.95,-6.4],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`書塔黃銅渾天儀`,titleEn:`Golden Armillary Sphere`,storyZh:`高踞學術書塔頂層八角燈樓的黃銅渾天儀，日夜緩緩運轉，如燈塔般守護每日詞彙修煉。`,storyEn:`Crowned inside the tower's octagonal lantern, keeping steady rhythm with daily IELTS study.`},{id:`ielts_telescope`,stationIndex:3,nodeName:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],hitbox:[.78,.95,.78],cameraPos:[.95,9.75,-2.1],cameraTarget:[-2.78,8.85,-5.38],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`書塔天臺黃銅望遠鏡`,titleEn:`Library Brass Telescope`,storyZh:`架設於書塔東南觀星露臺的折射式黃銅望遠鏡，能將維港夜色與遠岸星光盡收眼底。`,storyEn:`Mounted on the southeast travertine parapet, sweeping from harbor lights to winter constellations.`},{id:`otp_gantry`,stationIndex:4,nodeName:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],hitbox:[.95,1.65,1.65],cameraPos:[12.55,5.25,1.15],cameraTarget:[8.6,4.08,-2.2],indoor:!1,requiresCutaway:!1,sfx:`correct`,titleZh:`高架橋交通燈架`,titleEn:`1TakePass Traffic Gantry`,storyZh:`橫跨東岸弧形高架橋的懸臂交通燈架，一轉翠綠即放行銀色轎跑，重現香港駕考實景。`,storyEn:`Spanning the curved east viaduct, its emerald signal clears traffic across a miniature HK road test.`},{id:`otp_camera`,stationIndex:4,nodeName:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],hitbox:[.68,.95,.68],cameraPos:[8.45,3.65,3.1],cameraTarget:[5.45,2.35,-.05],indoor:!1,requiresCutaway:!1,sfx:`shutter`,titleZh:`復古底片相機腳架`,titleEn:`Vintage Camera Tripod`,storyZh:`立於東岸景觀平臺的雙鏡復古相機與三腳架，專為捕捉天橋跑車與黃昏海面剪影而設。`,storyEn:`Poised on the east ridge overlook, framing golden-hour reflections along the curving flyover.`},{id:`workout_rower`,stationIndex:5,nodeName:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],hitbox:[1.5,.75,.65],cameraPos:[9.2,4.2,8.6],cameraTarget:[5.71,1.26,5.08],indoor:!0,requiresCutaway:!0,sfx:`mechanic`,titleZh:`室內水阻划船機`,titleEn:`Workout Rowing Ergometer`,storyZh:`設於日光玻璃健身室南翼的精鋼划船機，每一下順暢拉槳皆與外牆六十分鐘計時盤共鳴。`,storyEn:`Aligned beneath the sawtooth north-light bay, pacing the studio's sixty-minute interval rhythm.`},{id:`workout_guitar`,stationIndex:5,nodeName:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],hitbox:[.55,.92,.55],cameraPos:[3.45,2.55,9.75],cameraTarget:[5.02,1.38,5.9],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`海畔木結他架`,titleEn:`Acoustic Guitar Stand`,storyZh:`靠立於健身室南面煙燻橡木露臺的原聲木結他，訓練過後輕撥數聲和弦，讓脈搏隨海風平復。`,storyEn:`Waiting on the sunlit waterfront deck for unhurried sunset chords after training.`},{id:`pills_sundial`,stationIndex:6,nodeName:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],hitbox:[.65,.98,.65],cameraPos:[-2.35,2.85,10.15],cameraTarget:[-4.02,1.36,6.28],indoor:!1,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`溫室花園黃銅日晷`,titleEn:`Apothecary Sundial`,storyZh:`矗立於草本溫室南畔步道的洞石黃銅日晷，隨日光斜影精準標記每日定時服藥與補水節律。`,storyEn:`Standing beside the reflection pond, tracing quiet daylight reminders for hydration and care.`},{id:`pills_mortar`,stationIndex:6,nodeName:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],hitbox:[.62,.52,.62],cameraPos:[-6.44,2.6,8.75],cameraTarget:[-6.44,1.7,4.58],indoor:!0,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`琉璃草本發光石臼`,titleEn:`Glowing Herb Mortar`,storyZh:`置於溫室中央橡木工作檯的火山岩藥臼，微暖琥珀草本光暈伴隨輕磨節奏，撫慰每日身心。`,storyEn:`Carved from dark basalt at the heart of the conservatory, honoring calm daily wellness rituals.`}],cinemaTourWaypoints:[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}],waterfallAnchor:[-13.85,.78,-.35]},ae=`modulepreload`,oe=function(e){return`/home/`+e},Y={},X={},Z=function(e){return e.pathname.endsWith(`.css`)},se=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ce=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=oe(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=Z(i);return se(Y,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?X[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ae,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete X[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(X[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},le=()=>typeof navigator<`u`&&`audioSession`in navigator?navigator.audioSession:null;function ue(e){try{let e=le();e&&(e.type=`ambient`)}catch{}try{e.resume().catch(()=>{});let t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.onended=()=>t.disconnect(),t.start(0)}catch{}}function de(e){let t=typeof window<`u`?window:null,n=typeof document<`u`?document:null,r=`idle`,i=!1,a=null,o=null,s=null,c=null,l=NaN,u=NaN,d=null,f=0,p=null,m=!1,h=!1,g=t=>{!h&&r!==t&&e(r=t)},_=()=>{p!==null&&(clearTimeout(p),p=null)},v=()=>!h&&i&&!!a&&!n?.hidden,y=e=>{!t||m===e||e&&h||(m=e,e?t.addEventListener(`pointerdown`,S,{capture:!0,once:!0}):t.removeEventListener(`pointerdown`,S,{capture:!0}))},b=()=>{if(!v()||!a)return;let e=a.state;if(e===`running`){if(y(!1),o?.setMuted(!1),o?.fadeIn(200),o&&Number.isFinite(l)&&Number.isFinite(u)&&o.updateSpatial(l,u),g(`on`),f>0&&o){let e=Date.now()<=f;f=0,e&&o.playFireworksFinale()}}else(e===`interrupted`||e===`suspended`)&&(o?.fadeOut(100),g(`interrupted`),y(!0))},x=async()=>{v()&&a&&(await a.resume().catch(()=>{}),b())};function S(){m=!1,v()&&a&&(ue(a),x())}let C=()=>{le()?.state===`active`&&x()},w=()=>{_(),!h&&a&&i&&(n?.hidden?(o?.fadeOut(180),p=setTimeout(()=>{p=null,n.hidden&&a?.state===`running`&&a.suspend().catch(()=>{})},220)):x())},T=(e,r)=>{e[r](`statechange`,b),le()?.[r]?.(`statechange`,C),n?.[r](`visibilitychange`,w),t?.[r](`pageshow`,w)},E=()=>{if(h||!t)return null;if(!a){let e=t.AudioContext||t.webkitAudioContext;if(!e)return null;a=new e,T(a,`addEventListener`)}return i=!0,y(!1),_(),ue(a),a},D=async e=>{let t=o??await(s??=ce(()=>import(`./islandAudioEngine-O5699vpY.js`).then(t=>h||a!==e?null:(o=t.mountIslandAudio(e,c??{}),c&&o.update(c),Number.isFinite(l)&&Number.isFinite(u)&&o.updateSpatial(l,u),d!==null&&o.setVinylMood(d),o)),[]).catch(()=>(s=null,null)));!h&&a&&a===e&&(t?i?(t.setVinylMood(d),n?.hidden?w():a.state===`running`?b():await x()):(f=0,t.setVinylMood(null),t.setMuted(!0),g(`muted`)):(i=!1,f=0,g(`idle`)))};return{async toggle(){if(h||!t)return;if(i&&r===`on`){i=!1,f=0,y(!1),_(),o?.setMuted(!0),g(`muted`);return}let e=E();e&&await D(e)},sync(e){c=e,o?.update(e)},updateSpatial(e,t){h||(l=e,u=t,r===`on`&&o&&a?.state===`running`&&o.updateSpatial(e,t))},playSfx(e){!h&&i&&r===`on`&&!n?.hidden&&o&&a?.state===`running`&&o.playSfx(e)},setVinylMood(e){if(h)return;if(d=e,e===null){o?.setVinylMood(null);return}let t=E();t&&(o?(o.setVinylMood(e),n?.hidden?w():t.state===`running`?b():x()):D(t))},playFireworksFinale(){if(h||!t||n?.hidden||r===`muted`)return;if(o&&a&&i){if(a.state===`running`){f=0,o.playFireworksFinale();return}f=Date.now()+2500,ue(a),x();return}let e=E();e&&(f=Date.now()+2500,D(e))},getState:()=>r,dispose(){if(h)return;h=!0,i=!1,l=NaN,u=NaN,d=null,f=0,_(),y(!1);let e=a;a=null,e&&T(e,`removeEventListener`),o?.dispose(),o=null,e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var fe=34,pe=36,me=te.degToRad(52),he=36,ge=52,_e=450,et=1.08,tt=.35,nt=.85,rt=-.65,it=.72,at=.62,ot=6,st=3,ct=2/.3,lt=225e-6,ut=1e-4,dt=2.2,ft=5.5,pt=te.degToRad(16),mt=4.5,ht=.45,gt=[`pointerdown`,`wheel`,`touchstart`,`keydown`],_t={capture:!0,passive:!0},Q=new H(0,1,0);function en(e,t,n){return e<t?t:e>n?n:e}function tn(e,t,n,r,i){let a=r*i,o=1/(1+a+.48*a*a+.235*a*a*a),s=e.x-t.x,c=e.y-t.y,l=e.z-t.z,u=(n.x+r*s)*i,d=(n.y+r*c)*i,f=(n.z+r*l)*i;n.x=(n.x-r*u)*o,n.y=(n.y-r*d)*o,n.z=(n.z-r*f)*o,e.x=t.x+(s+u)*o,e.y=t.y+(c+d)*o,e.z=t.z+(l+f)*o}function nn(e,t){let n=Math.max(.1,e/Math.max(1,t));if(t<=_e&&n>=1)return pe;if(n>=1.2)return fe;if(n<.85)return en(te.radToDeg(2*Math.atan(Math.tan(me*.5)/n)),he,ge);let r=(n-.85)/.35;return te.lerp(42,fe,r)}function rn(e,t){for(let n=0;n<e.landmarks.length;n+=1)if(e.landmarks[n].stationIndex===t)return e.landmarks[n];return e.landmarks[t-1]??null}function an(e,t,n,r,i){let a=new K(e,t);a.enableDamping=!0,a.dampingFactor=.065,a.zoomSpeed=.85,a.enablePan=!1,a.minPolarAngle=.28,a.maxPolarAngle=1.46,a.minDistance=ot,a.maxDistance=68;let o=Math.max(1,t.clientWidth||(typeof window<`u`?window.innerWidth:1440)),s=Math.max(1,t.clientHeight||(typeof window<`u`?window.innerHeight:900)),c=typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,l=o<768||c,u=!1;a.rotateSpeed=l?at:it;let d=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,f=d?d.matches:!1,p=new H,m=new H,h=new H,g=new H,_=new H,v=new H,y=new H,b=new H,x=new H,S=new H,C=new H,w=new H,T=new H,E=new H,D=new H,O=new H,k=new H,A=new H,j=!1,M=!1,N=0,P=0,F=0,I=0,ee=0,L=0,R=0,z=!1,B=!1,V=!1,U=!1,W=!1,ne=0,re=0,G=`overview`,ie=`overview`,q=!1,J=0,ae=0,oe=0,Y=0;function X(){y.lengthSq()>0&&(e.position.sub(y),y.set(0,0,0))}function Z(){S.copy(e.position),C.copy(a.target),a.enableDamping=!1,a.update(0),e.position.copy(S),a.target.copy(C),a.update(0),a.enableDamping=!0}function se(t){let n=P+(F-P)*t,r=ee-I;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;let i=I+r*t,o=L+(R-L)*t;a.target.lerpVectors(O,A,t),e.position.set(a.target.x+n*Math.sin(i),o,a.target.z+n*Math.cos(i)),e.lookAt(a.target)}function ce(){de()}function le(){if(!(z||typeof window>`u`)){z=!0;for(let e=0;e<gt.length;e+=1)window.addEventListener(gt[e],ce,_t)}}function ue(){if(z&&typeof window<`u`){z=!1;for(let e=0;e<gt.length;e+=1)window.removeEventListener(gt[e],ce,_t)}}function de(){let e=M||j;M=!1,j=!1,N=0,ue(),e&&!q&&(X(),h.set(0,0,0),g.set(0,0,0),Z())}function fe(){if(q)return!1;if(ue(),M=!1,N=0,f)return j=!1,X(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z(),!1;pe(0,`overview`,!1,k,A);let t=k.x-A.x,n=k.z-A.z;return F=Math.hypot(t,n),ee=Math.atan2(t,n),R=k.y,P=F+ft,I=ee+pt,L=R+mt,O.set(A.x,A.y+ht,A.z),X(),oe=0,Y=0,h.set(0,0,0),g.set(0,0,0),V=!1,he=!1,me=!1,ge=!1,an=!1,W=!1,ne=0,re=0,G=`overview`,ie=`overview`,a.minDistance=ot,p.copy(k),m.copy(A),se(0),Z(),j=!0,!0}function pe(e,t,r,i,a){let c=e>0?rn(n,e):null,u=c?c.cameraDesktop:n.overview.cameraDesktop,d=c?c.mobileDistanceMultiplier:n.overview.mobileDistanceMultiplier;i.set(u.pos[0],u.pos[1],u.pos[2]),a.set(u.target[0],u.target[1],u.target[2]);let f=Math.max(.1,o/Math.max(1,s)),p=s<=_e&&f>=1,m=f<.85,h=f>=1.2&&!p,g=1,_=0,v=0;if(p)g=et,v=r&&t===`focus`?nt:0;else if(m)g=d,_=t===`focus`&&e>0?rt:n.overview.mobileTargetOffsetY;else if(h)v=r&&t===`focus`?tt:0;else{let i=en((f-.85)/.35,0,1);if(l){let r=t===`focus`&&e>0?rt:n.overview.mobileTargetOffsetY;g=te.lerp(d,1,i),_=te.lerp(r,0,i)}else v=r&&t===`focus`?tt:0}g!==1&&(D.subVectors(i,a).multiplyScalar(g),i.copy(a).add(D)),_!==0&&(a.y+=_),v!==0&&(w.subVectors(a,i).normalize(),T.crossVectors(w,Q),T.lengthSq()>1e-6&&(T.normalize(),a.addScaledVector(T,v)))}let me=!1,he=!1,ge=!1,an=!1;function on(t,n){V=!1,me=!1,h.set(0,0,0),g.set(0,0,0),oe=0,Y=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),Z(),ne=t,re=t,ie=n,G=n,i(t,n)}function sn(e,t,n){n||f?on(e,t):(X(),Z(),V||(h.set(0,0,0),g.set(0,0,0)),re=e,ie=t,G=t,V=!0)}function cn(){q||(de(),an&&(an=!1,ge=!1,Z()),V=!1,he=!1,me=!1,h.set(0,0,0),g.set(0,0,0),U=!0,W=!0,r())}function ln(){U=!1}function un(e){(f=e.matches)&&((M||j)&&de(),X(),oe=0,Y=0)}return a.addEventListener(`start`,cn),a.addEventListener(`end`,ln),d&&typeof d.addEventListener==`function`&&d.addEventListener(`change`,un),e.aspect=o/s,e.fov=nn(o,s),e.updateProjectionMatrix(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z(),{controls:a,flyToStation:function(t,r,i=!1){if(q)return;de();let o=en(Math.round(t),0,n.landmarks.length);r===`focus`&&G===`overview`?(_.copy(e.position).sub(y),v.copy(a.target),B=!0):r===`overview`&&(B=!1),u=r===`focus`&&o>0,W=!1,me=!1,he=!1,ge=!1,an=!1,a.minDistance=ot,pe(o,r,u,p,m),sn(o,r,i)},flyToPose:function(t,n,r=!1){q||(de(),!B&&G===`overview`&&(_.copy(e.position).sub(y),v.copy(a.target),B=!0),u=!1,W=!1,me=!1,ge=!1,an=!1,a.minDistance=st,p.set(t[0],t[1],t[2]),m.set(n[0],n[1],n[2]),r||f?(V=!1,he=!1,h.set(0,0,0),g.set(0,0,0),oe=0,Y=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),Z()):(X(),Z(),V||(h.set(0,0,0),g.set(0,0,0)),he=!0,V=!0))},applyExternalPose:function(t,n){q||(de(),an||(X(),Z()),V=!1,he=!1,me=!1,h.set(0,0,0),g.set(0,0,0),oe=0,Y=0,y.set(0,0,0),a.minDistance=ot,e.position.copy(t),a.target.copy(n),e.lookAt(a.target),e.updateMatrixWorld(),ge=!0,an=!0)},returnFromFocus:function(e=!1){q||(de(),u=!1,W=!1,he=!1,ge=!1,an=!1,a.minDistance=ot,B?(p.copy(_),m.copy(v),B=!1,me=!0):(me=!1,pe(0,`overview`,!1,p,m)),sn(0,`overview`,e))},prepareOpeningGlide:fe,startOpeningGlide:function(){q||(f?(M=!1,j=!1,N=0,ue(),X(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z()):(j||fe())&&(j=!1,N=0,M=!0,le()))},cancelOpeningGlide:de,isOpeningGliding:()=>M,handleResize:function(t,n,r,i){if(q)return;let c=o,d=s,h=u,g=l;if(o=Math.max(1,t),s=Math.max(1,n),l=r,u=i,a.rotateSpeed=r?at:it,e.aspect=o/s,e.fov=nn(o,s),e.updateProjectionMatrix(),M){pe(0,`overview`,!1,k,A),p.copy(k),m.copy(A);let e=k.x-A.x,t=k.z-A.z;F=Math.hypot(e,t),ee=Math.atan2(e,t),R=k.y;let n=en(N/dt,0,1);se(1-(1-n)*(1-n)*(1-n));return}if(j){fe();return}if(V){!me&&!he&&pe(re,ie,u,p,m);return}let _=g!==r||Math.abs(c-o)>2||Math.abs(d-s)>2;h!==u&&G===`focus`&&ne>0&&!W?(me=!1,pe(ne,`focus`,u,p,m),sn(ne,`focus`,f)):_&&ne===0&&G===`overview`&&!W&&(X(),pe(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),Z())},update:function(t,n,r){if(q)return!1;if(ge)return ge=!1,!0;an&&(an=!1,Z());let o=t>0?Math.min(t,.05):.016;b.copy(e.position),x.copy(a.target),X();let s=!1;if(M){N+=o;let t=en(N/dt,0,1),n=1-t;se(1-n*n*n),t>=1&&(e.position.copy(k),a.target.copy(A),h.set(0,0,0),g.set(0,0,0),M=!1,N=0,ue(),Z(),s=!0)}else if(V){tn(e.position,p,h,ct,o),tn(a.target,m,g,ct,o);let t=e.position.distanceToSquared(p),n=a.target.distanceToSquared(m);if(t<lt&&n<ut){e.position.copy(p),a.target.copy(m),h.set(0,0,0),g.set(0,0,0);let t=he;if(V=!1,he=!1,me=!1,Z(),s=!0,!t){ne=re;let e=ie;G=e,i(ne,e)}}else e.lookAt(a.target)}else a.update(o),e.position.y<1.2&&(e.position.y=1.2,e.lookAt(a.target));if(f)oe=0,Y=0;else if(!r){let e=V||M||U?0:J,t=V||M||U?0:ae,n=1-Math.exp(-5.5*o);oe+=(e-oe)*n,Y+=(t-Y)*n,Math.abs(e-oe)<1e-4&&(oe=e),Math.abs(t-Y)<1e-4&&(Y=t)}if(Math.abs(oe)>1e-5||Math.abs(Y)>1e-5){let t=e.position.distanceTo(a.target),n=Math.min(.42,t*.013),r=Math.min(.24,t*.008);w.subVectors(a.target,e.position).normalize(),T.crossVectors(w,Q),T.lengthSq()>1e-6?T.normalize():T.set(1,0,0),E.crossVectors(T,w).normalize(),y.set(0,0,0).addScaledVector(T,oe*n).addScaledVector(E,Y*r),e.position.add(y),e.lookAt(a.target)}return V||M||s||b.distanceToSquared(e.position)>1e-10||x.distanceToSquared(a.target)>1e-10},isFlying:()=>V||M,setPointerParallax:function(e,t){Number.isFinite(e)&&Number.isFinite(t)&&(J=en(e,-1,1),ae=en(t,-1,1))},dispose:function(){q||(q=!0,V=!1,M=!1,j=!1,N=0,ue(),X(),a.removeEventListener(`start`,cn),a.removeEventListener(`end`,ln),d&&typeof d.removeEventListener==`function`&&d.removeEventListener(`change`,un),a.dispose())}}}var on=1.22,sn=1.18,cn=-.14,ln=.85,un=[`pointerdown`,`wheel`,`touchstart`,`keydown`],dn=[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}];function fn(e){if(!Number.isFinite(e))return 18;let t=(e%24+24)%24;return t===0?0:t}function pn(e,t){return typeof t==`number`&&Number.isFinite(t)&&t>0?t<ln:e?typeof window<`u`&&window.innerHeight>0&&window.innerWidth<768?window.innerWidth/window.innerHeight<ln:!0:!1}function mn(e,t){let n=function(e){let t=e.cinemaTourWaypoints;return Array.isArray(t)&&t.length>=3?t:dn}(e),r=n.map(e=>new H(e.pos[0],e.pos[1],e.pos[2])),i=n.map(e=>new H(e.target[0],e.target[1],e.target[2])),a=new O(r,!0,`centripetal`,.5),o=new O(i,!0,`centripetal`,.5);a.arcLengthDivisions=240,o.arcLengthDivisions=240,a.updateArcLengths(),o.updateArcLengths();let s=new H,c=!1,l=0,u=18;function d(){c&&(c=!1,t?.onStop?.())}return{durationSec:36,start:function(e){u=fn(e),l=0,c=!0},stop:d,isActive:function(){return c},sample:function(e,t,n,r){c&&Number.isFinite(e)&&e>0&&(l+=e);let i=(l%36+36)%36/36;return a.getPointAt(i,t),o.getPointAt(i,n),pn(r)&&(s.subVectors(t,n).multiplyScalar(on),t.copy(n).add(s)),{timeOfDay:fn(u+i*24),progress:i}},attachCancelListeners:function(e,t){if(typeof window>`u`)return()=>void 0;let n=n=>{c&&(t&&t(n)||(d(),e?.()))},r={capture:!0,passive:!0};for(let e=0;e<un.length;e+=1)window.addEventListener(un[e],n,r);return()=>{for(let e=0;e<un.length;e+=1)window.removeEventListener(un[e],n,r)}}}}function hn(e,t,n){let[r,i,a]=e.cameraPos,[o,s,c]=e.cameraTarget;if(!pn(t,n))return{pos:[r,i,a],target:[o,s,c]};let l=r-o,u=i-s,d=a-c;return{pos:[o+l*sn,s+u*sn,c+d*sn],target:[o,s+cn,c]}}var gn=[`classic`,`noir`,`fuji`,`kodak`],_n={classic:0,noir:1,fuji:2,kodak:3},er=`
uniform float uFilmGrade;
vec3 applyFilmGrade(vec3 c, float grade, float bpMix) {
  if (grade < 0.5 || bpMix > 0.5) return c;
  float gW = 1.0 - smoothstep(0.15, 0.50, bpMix);
  float lum = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0);
  float t = lum / (lum + 0.35);
  float shW = (1.0 - t) * (1.0 - t);
  float midW = 2.0 * t * (1.0 - t);
  float hiW = t * t;
  vec3 shT; vec3 midT; vec3 hiT; vec3 shLift; float sat; float con;
  if (grade < 1.5) {
    shT = vec3(0.58, 0.98, 1.28); midT = vec3(0.88, 0.97, 1.08); hiT = vec3(1.22, 1.05, 0.80);
    shLift = vec3(0.000, 0.006, 0.014); sat = 0.74; con = 1.24;
  } else if (grade < 2.5) {
    shT = vec3(0.76, 1.07, 1.05); midT = vec3(0.95, 1.03, 0.99); hiT = vec3(1.06, 1.04, 0.97);
    shLift = vec3(0.003, 0.007, 0.006); sat = 0.82; con = 0.98;
  } else {
    shT = vec3(0.96, 0.91, 0.90); midT = vec3(1.10, 1.01, 0.88); hiT = vec3(1.09, 1.02, 0.90);
    shLift = vec3(0.006, 0.003, 0.001); sat = 1.08; con = 1.04;
  }
  vec3 g = mix(vec3(lum), c, sat) * (shT * shW + midT * midW + hiT * hiW) + shLift * shW;
  float cExp = mix(1.0, pow(max(lum, 1e-4) / 0.18, con - 1.0), 1.0 - smoothstep(0.85, 1.80, lum));
  return mix(c, max(g * clamp(cExp, 0.72, 1.32), vec3(0.0)), gW);
}
`,$=`
uniform float uLightningFlash;
vec3 applySurfaceLightning(vec3 col, vec3 worldN, float ao, float wetMask, float bpMix) {
  if (uLightningFlash <= 0.002 || bpMix >= 0.20) return col;
  vec3 nW = normalize(worldN);
  float up = 0.24 + 0.76 * clamp(nW.y * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(max(1.0 - clamp(abs(nW.y), 0.0, 1.0), 1e-5), 1.6) * 0.07;
  float gate = 1.0 - smoothstep(0.0, 0.20, bpMix);
  float wM = clamp(wetMask, 0.0, 1.0);
  float knee = 1.0 / (1.0 + max(dot(col, vec3(0.2126, 0.7152, 0.0722)), 0.0) * 1.8);
  float gain = min(min(uLightningFlash, 1.0) * gate * (up * (0.09 + 0.12 * wM) + rim) * (0.28 + 0.72 * ao), 0.26);
  return col + mix(col * 0.85, vec3(0.56, 0.70, 1.0), 0.34 + 0.38 * wM) * (gain * knee);
}
`,tr=Math.PI/180,nr=[{phase:0,skyZenith:new P(`#060B15`),skyMid:new P(`#0C1628`),horizonColor:new P(`#132033`),sunGlowColor:new P(`#4B6B96`),daySkyTint:new P(`#5A7BA8`),nightWarmTint:new P(`#FFB15E`),sunAzimuthDeg:-165,sunElevDeg:-42,moonAzimuthDeg:-148,moonElevDeg:7.6,daySkyWeight:.09,nightWarmWeight:1.85,nightStarWeight:1,waterIrradiance:.22,sunIntensity:.52,interiorWarmth:1.75},{phase:.165,skyZenith:new P(`#070D19`),skyMid:new P(`#0F1B30`),horizonColor:new P(`#18273E`),sunGlowColor:new P(`#53729C`),daySkyTint:new P(`#6080AC`),nightWarmTint:new P(`#FFB15E`),sunAzimuthDeg:108,sunElevDeg:-18,moonAzimuthDeg:-122,moonElevDeg:6.4,daySkyWeight:.1,nightWarmWeight:1.78,nightStarWeight:.94,waterIrradiance:.24,sunIntensity:.54,interiorWarmth:1.7},{phase:.22,skyZenith:new P(`#2C3E58`),skyMid:new P(`#7C7682`),horizonColor:new P(`#E6A87C`),sunGlowColor:new P(`#FFBE85`),daySkyTint:new P(`#D9C0A8`),nightWarmTint:new P(`#FFB86B`),sunAzimuthDeg:82,sunElevDeg:10,moonAzimuthDeg:-105,moonElevDeg:-14,daySkyWeight:.55,nightWarmWeight:.65,nightStarWeight:.12,waterIrradiance:.7,sunIntensity:1.6,interiorWarmth:.75},{phase:.5,skyZenith:new P(`#3B6FA8`),skyMid:new P(`#7EA9CE`),horizonColor:new P(`#BFD5E6`),sunGlowColor:new P(`#FFF4DE`),daySkyTint:new P(`#DCEBFF`),nightWarmTint:new P(`#FFC88A`),sunAzimuthDeg:40,sunElevDeg:58,moonAzimuthDeg:-140,moonElevDeg:-48,daySkyWeight:1,nightWarmWeight:.12,nightStarWeight:0,waterIrradiance:1.08,sunIntensity:2.22,interiorWarmth:.15},{phase:.76,skyZenith:new P(`#2E4A70`),skyMid:new P(`#8C6E6E`),horizonColor:new P(`#E89254`),sunGlowColor:new P(`#FFA152`),daySkyTint:new P(`#E2B78F`),nightWarmTint:new P(`#FFB563`),sunAzimuthDeg:-124,sunElevDeg:5.4,moonAzimuthDeg:-158,moonElevDeg:-5,daySkyWeight:.6,nightWarmWeight:.78,nightStarWeight:.08,waterIrradiance:.76,sunIntensity:2.2,interiorWarmth:.8},{phase:.86,skyZenith:new P(`#0D1B32`),skyMid:new P(`#1D3251`),horizonColor:new P(`#2F4A6E`),sunGlowColor:new P(`#7496C4`),daySkyTint:new P(`#7E9EC7`),nightWarmTint:new P(`#FFB25B`),sunAzimuthDeg:-130,sunElevDeg:-4,moonAzimuthDeg:-146,moonElevDeg:5.2,daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}],rr=new P(`#2B9692`),ir=new P(`#24A49B`),ar=new P(`#268386`),or=new P(`#347C8B`),sr=new P(`#081E32`),cr=lr();function lr(){return{timePhase:.86,skyZenith:new P,skyMid:new P,horizonColor:new P,sunGlowColor:new P,daySkyTint:new P,nightWarmTint:new P,sunDir:new H(0,1,0),moonDir:new H(0,1,0),daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}}function ur(e){return e<=0?0:e>=1?1:e}function dr(e,t,n){let r=ur((n-e)/(t-e));return r*r*(3-2*r)}function fr(e,t,n){return e+(t-e)*n}function pr(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}function mr(e,t,n){let r=t*tr,i=n*tr,a=Math.cos(i);e.set(Math.sin(r)*a,Math.sin(i),Math.cos(r)*a).normalize()}function hr(e,t){let n=t??lr(),r=(e%1+1)%1;n.timePhase=r;let i=nr.length,a=i-1;for(let e=0;e<i&&r>=nr[e].phase;e++)a=e;let o=(a+1)%i,s=nr[a],c=nr[o],l=o===0?1-s.phase+c.phase:c.phase-s.phase,u=r>=s.phase?r-s.phase:1-s.phase+r,d=l>1e-5?ur(u/l):0,f=d*d*(3-2*d);return n.skyZenith.copy(s.skyZenith).lerp(c.skyZenith,f),n.skyMid.copy(s.skyMid).lerp(c.skyMid,f),n.horizonColor.copy(s.horizonColor).lerp(c.horizonColor,f),n.sunGlowColor.copy(s.sunGlowColor).lerp(c.sunGlowColor,f),n.daySkyTint.copy(s.daySkyTint).lerp(c.daySkyTint,f),n.nightWarmTint.copy(s.nightWarmTint).lerp(c.nightWarmTint,f),mr(n.sunDir,pr(s.sunAzimuthDeg,c.sunAzimuthDeg,f),fr(s.sunElevDeg,c.sunElevDeg,f)),mr(n.moonDir,pr(s.moonAzimuthDeg,c.moonAzimuthDeg,f),fr(s.moonElevDeg,c.moonElevDeg,f)),n.daySkyWeight=fr(s.daySkyWeight,c.daySkyWeight,f),n.nightWarmWeight=fr(s.nightWarmWeight,c.nightWarmWeight,f),n.nightStarWeight=fr(s.nightStarWeight,c.nightStarWeight,f),n.waterIrradiance=fr(s.waterIrradiance,c.waterIrradiance,f),n.sunIntensity=fr(s.sunIntensity,c.sunIntensity,f),n.interiorWarmth=fr(s.interiorWarmth,c.interiorWarmth,f),n}function gr(e){let t=[];for(let n=0;n<6;n++){let r=e.landmarks[n];if(r){let[e,n,i,a]=r.meltZone,o=Math.max(a,.25);t.push(new E(e,n,i,1/(o*o)))}else t.push(new E(0,-100,0,1))}let n={uTime:{value:0},uTimePhase:{value:.86},uSunDir:{value:new H(-.98,-.07,-.1)},uMoonDir:{value:new H(.92,.34,.19)},uSkyZenith:{value:new P(`#0D1B32`)},uSkyMid:{value:new P(`#1D3251`)},uHorizonColor:{value:new P(`#2F4A6E`)},uSunGlowColor:{value:new P(`#7496C4`)},uDaySkyTint:{value:new P(`#7E9EC7`)},uNightWarmTint:{value:new P(`#FFB25B`)},uEnvWeights:{value:new E(.28,1.15,.62,0)},uSeason:{value:0},uSeasonWeights:{value:new E(1,0,0,0)},uWeather:{value:new E(0,0,0,.45)},uWindDir:{value:new L(.84,.54).normalize()},uMeltZones:{value:t},uWaterIrradiance:{value:.38},uNormalStrength:{value:.48},uShallowWaterColor:{value:rr.clone()},uDeepWaterColor:{value:sr.clone()},uBakedAOStrength:{value:.85},uBlueprintMix:{value:0},uRainWetness:{value:0},uCloudCover:{value:.28},uNightWeight:{value:.62},uRipples:{value:[new E(0,0,-999,0),new E(0,0,-999,0),new E(0,0,-999,0),new E(0,0,-999,0)]},uTideOffset:{value:0},uLightningFlash:{value:0},uFilmGrade:{value:0}};return _r(n,.86,!1),ei(n,0,0,.25),n}function _r(e,t,n){let r=hr(t,cr);e.uTimePhase.value=r.timePhase,e.uSunDir.value.copy(r.sunDir),e.uMoonDir.value.copy(r.moonDir),e.uSkyZenith.value.copy(r.skyZenith),e.uSkyMid.value.copy(r.skyMid),e.uHorizonColor.value.copy(r.horizonColor),e.uSunGlowColor.value.copy(r.sunGlowColor),e.uDaySkyTint.value.copy(r.daySkyTint),e.uNightWarmTint.value.copy(r.nightWarmTint);let i=n?.35*r.nightWarmWeight:0;e.uEnvWeights.value.set(r.daySkyWeight,r.nightWarmWeight,r.nightStarWeight,i),e.uNightWeight.value=r.nightStarWeight,e.uWaterIrradiance.value=r.waterIrradiance}function ei(e,t,n,r,i=0){let a=(t%4+4)%4;e.uSeason.value=a;let o=Math.min(Math.abs(+a),4-Math.abs(+a)),s=Math.min(Math.abs(a-1),4-Math.abs(a-1)),c=Math.min(Math.abs(a-2),4-Math.abs(a-2)),l=Math.min(Math.abs(a-3),4-Math.abs(a-3)),u=dr(1,0,o),d=dr(1,0,s),f=dr(1,0,c),p=dr(1,0,l);e.uSeasonWeights.value.set(u,d,f,p);let m=dr(.08,.88,p),h=dr(.05,.85,p),g=ur(n),_=ur(i),v=ur(r);e.uCloudCover.value=ur(.24+_*.42+g*.46);let y=Math.min(2,Math.max(.15,.35+v*1.35+p*.16+f*.1));e.uWeather.value.set(m,h,g,y),e.uNormalStrength.value=.44+v*.22+g*.08,e.uShallowWaterColor.value.setRGB(rr.r*u+ir.r*d+ar.r*f+or.r*p,rr.g*u+ir.g*d+ar.g*f+or.g*p,rr.b*u+ir.b*d+ar.b*f+or.b*p)}var ti=0;function ni(e,t,n,r=1){let i=e.uRipples.value,a=ti%i.length;ti=(a+1)%i.length,i[a].set(t,n,e.uTime.value,Math.max(.1,Math.min(1.5,r)))}var ri=Math.PI*2/14;function ii(e,t){return t?0:Math.sin(e*ri)*.045}var ai={flash:0,strikeStarted:!1},oi=0,si=-1,ci=8.5,li=.88,ui=1337;function di(){return(ui=ui*1664525+0x3c6ef35f>>>0)/4294967296}function fi(e,t,n=!1){let r=Math.min(Math.max(e,0),.1),i=!1;if(n)si=.105,li=.96,ci=7.5+di()*9,i=!0;else if(!t&&si<0)return oi=Math.max(0,oi-r*8),ai.flash=oi,ai.strikeStarted=!1,ai;if(si>=0){if(n||(si+=r),si>.28)si=-1,oi=0;else{let e=(si-.025)/.028,t=Math.exp(-(e*e))*.72,n;if(si<.115){let e=(si-.115)/.024;n=Math.exp(-(e*e))}else n=Math.exp(-(si-.115)/.055);oi=Math.min(1,Math.max(t,n)*li)}}else t&&((ci-=r)<=0?(si=0,li=.68+di()*.32,ci=7.5+di()*9,oi=.38*li,i=!0):oi=Math.max(0,oi-r*8));return ai.flash=oi,ai.strikeStarted=i,ai}var pi=[{cx:0,cz:0,rx:13,rz:11,sminK:2.2},{cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}],mi={cx:2.95,cz:10.05,rx:2.25,rz:2.05},hi={cx:-2.95,cz:10.05,rx:2.05,rz:1.9},gi={cx:0,cz:9.85,rx:1.5,rz:1.6,sminK:.25},_i=.18,ea=[pi[0],pi[1],pi[2]];function ta(e,t,n){let r=.5+.5*(t-e)/Math.max(n,.001),i=r<=0?0:r>=1?1:r;return t+(e-t)*i-n*i*(1-i)}function na(e,t,n,r,i,a){let o=Math.max(i,.01),s=Math.max(a,.01),c=(e-n)/o,l=(t-r)/s,u=Math.hypot(c,l);if(u<1e-4)return-Math.min(o,s);let d=Math.hypot(c/o,l/s);return u*(u-1)/Math.max(d,1e-4)}function ra(e,t){let[n,r,i]=ea,a=na(e,t,n.cx,n.cz,n.rx,n.rz),o=na(e,t,r.cx,r.cz,r.rx,r.rz),s=na(e,t,i.cx,i.cz,i.rx,i.rz),c=ta(a,o,r.sminK);c=ta(c,s,i.sminK);let l=Math.atan2(-t,e);c+=.14*Math.cos(8*l+.35)+.06*Math.cos(16*l-.5);let u=na(e,t,mi.cx,mi.cz,mi.rx,mi.rz),d=na(e,t,hi.cx,hi.cz,hi.rx,hi.rz);c=Math.max(c,-u),c=Math.max(c,-d);let f=na(e,t,gi.cx,gi.cz,gi.rx,gi.rz);return(c=ta(c,f,gi.sminK))+_i}var ia=`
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
  float eastCove = sdEllipse(p, vec2(${mi.cx.toFixed(2)}, ${mi.cz.toFixed(2)}), vec2(${mi.rx.toFixed(2)}, ${mi.rz.toFixed(2)}));
  float westCove = sdEllipse(p, vec2(${hi.cx.toFixed(2)}, ${hi.cz.toFixed(2)}), vec2(${hi.rx.toFixed(2)}, ${hi.rz.toFixed(2)}));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(${gi.cx.toFixed(2)}, ${gi.cz.toFixed(2)}), vec2(${gi.rx.toFixed(2)}, ${gi.rz.toFixed(2)}));
  d = smin(d, jettyCore, ${gi.sminK.toFixed(2)});

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + ${_i.toFixed(2)};
}
`,aa=`
uniform float uTime;
uniform vec4 uWeather;
uniform float uBlueprintMix;
uniform float uTideOffset;
${ia}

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
  wp.y += uTideOffset * farDamp * (1.0 - uBlueprintMix) + (w1 * 0.58 + w2 * 0.36 + w3) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,oa=`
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
uniform float uTideOffset;
uniform float uLightningFlash;
uniform vec4 uRipples[4];
uniform sampler2D uWaterNormalMap;
${ia}
${er}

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

// Analytic wave-distorted warm harbour reflection streak (src = vec4(wx, wz, lightY, baseHalfW); kW = vec2(distFalloffK, weight))
float evalHarborStreak(vec2 p, vec2 camXZ, vec2 vDir2, vec2 nG, float chop, vec4 src, vec2 kW) {
  vec2 toCam = camXZ - src.xy;
  vec2 f = toCam / max(length(toCam), 0.001);
  vec2 r = vec2(-f.y, f.x);
  vec2 q = p - src.xy;
  float s = dot(q, f);
  if (s < -0.6) return 0.0;
  float u = dot(q, r);
  float nLat = dot(nG, r);
  float nLon = dot(nG, f);
  float halfW = src.w + 0.042 * max(s, 0.0);
  float uWarp = u + nLat * (1.85 + 0.24 * max(s, 0.0));
  float lat = exp(-(uWarp * uWarp) / (2.0 * halfW * halfW));
  float halo = exp(-(uWarp * uWarp) / (10.0 * halfW * halfW)) * 0.06;
  vec2 lDir2 = normalize(vec2(max(s, 0.6), src.z));
  float dS = nLon - clamp((vDir2.x - lDir2.x) / max(vDir2.y + lDir2.y, 0.16), -0.45, 0.45);
  float vert = exp(-dS * dS * 8.5) * (0.06 + 0.94 * smoothstep(0.02, 0.42, nLon * 1.8 + chop));
  return (lat * vert + halo * (0.15 + 0.85 * vert)) * smoothstep(-0.6, 1.6, s) * (1.0 / (1.0 + dot(q, q) * kW.x)) * kW.y;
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
      float lifeFade = smoothstep(0.0, 0.10, age) * (1.0 - smoothstep(2.50, 3.2, age)) * exp(-age * 0.92);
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
  float islandGlow = (1.0 - smoothstep(0.2, 11.0, openDist)) * clamp(uEnvWeights.y, 0.0, 1.5);

  // Dual-layer animated underwater caustics along submerged basalt shelf (0 < sdf < 3.4m)
  if (d > -0.18 && openDist < 3.45 && uBlueprintMix < 0.95) {
    float tC = mod(uTime, 3600.0);
    vec2 q = p - N.xz * (0.28 + openDist * 0.12);
    vec2 p1 = q * 1.85 + vec2(tC * 0.42, -tC * 0.31);
    vec2 p2 = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.45 + vec2(-tC * 0.35, tC * 0.48);
    float c1 = abs(sin(p1.x + sin(p1.y * 1.3 + tC)) + cos(p1.y + cos(p1.x * 1.2 - tC)));
    float c2 = abs(sin(p2.x + sin(p2.y * 1.25 - tC * 0.9)) + cos(p2.y + cos(p2.x * 1.15 + tC * 0.85)));
    float caus = pow(clamp(1.0 - min(c1, c2) * 0.58, 0.0, 1.0), 4.0);
    float reefMask = (1.0 - smoothstep(0.35, 3.4, openDist)) * openWaterMask;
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

  // Organic lacy shoreline foam (tide-coupled wash) — evaluated before harbour reflections so foam suppresses glare
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float tideN = clamp(uTideOffset / 0.045, -1.0, 1.0) * (1.0 - uBlueprintMix);
  float warpedDist = max(max(openDist - tideN * 0.12, 0.0) + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = (1.0 - smoothstep(0.0, 0.46 + 0.14 * max(tideN, 0.0), warpedDist)) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * (1.0 - smoothstep(0.12, 1.95, openDist)) * lacyNoise * 0.38;
  float shoreFoam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);

  // V4 Analytic wave-distorted warm harbour reflections across 6 architectural light anchors (0 ALU at Noon/Golden & Blueprint)
  if (uEnvWeights.y > 0.15 && nightW > 0.28 && uBlueprintMix < 0.95 && openWaterMask > 0.002 && distXZ < 62.0) {
    float harborGate = smoothstep(0.15, 0.65, uEnvWeights.y) * smoothstep(0.28, 0.85, nightW) * (1.0 - uBlueprintMix);
    if (harborGate > 0.002) {
      vec2 vDir2 = normalize(vec2(max(length(cameraPosition.xz - p), 0.5), max(cameraPosition.y - vWorldPos.y, 0.5)));
      float chop = (n1.x - n2.y) * 0.55;
      float hSum = 0.0;
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-6.4,  4.8, 2.4, 0.58), vec2(0.0085, 1.00)); // Apothecary
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.0,  8.2, 1.6, 0.74), vec2(0.0080, 1.15)); // South Quay/Stairs
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 6.8,  4.4, 2.2, 0.58), vec2(0.0085, 1.00)); // Workout
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4( 0.4,  0.2, 4.2, 0.85), vec2(0.0050, 1.10)); // HQ Crown
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-7.6, -2.2, 2.7, 0.63), vec2(0.0075, 0.95)); // JP Onsen
      hSum += evalHarborStreak(p, cameraPosition.xz, vDir2, nGlint.xz, chop, vec4(-3.8, -6.4, 6.4, 0.55), vec2(0.0045, 1.20)); // IELTS Tower
      float harborDistFade = 1.0 - smoothstep(48.0, 62.0, distXZ);
      vec3 hTint = mix(uNightWarmTint * 1.05, vec3(1.0, 0.68, 0.28), clamp(hSum * 0.65, 0.0, 1.0));
      col += hTint * (min(hSum, 1.45) * harborGate * openWaterMask * (1.0 - shoreFoam * 0.65) * harborDistFade * mix(0.42, 1.05, F) * mix(1.0, 0.72, rainW) * 0.36);
    }
  }

  // V4 Storm sheet lightning wave-crest & Fresnel illumination (strictly <= 0.42 linear cap)
  if (uLightningFlash > 0.002 && rainW > 0.05 && uBlueprintMix < 0.20) {
    float lMask = uLightningFlash * (1.0 - smoothstep(0.0, 0.20, uBlueprintMix)) * smoothstep(0.15, 0.45, rainW);
    col += vec3(0.66, 0.76, 1.0) * min(lMask * (0.08 + 0.24 * F + 0.16 * smoothstep(0.06, 0.40, length(N.xz))), 0.42);
  }

  // Rain/wind whitecap flecks + click-ripple crest highlights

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
    float crossX = (1.0 - smoothstep(0.0, gFw.y * 1.35, gDist.y)) * (1.0 - smoothstep(0.042, 0.060, gDist.x));
    float crossZ = (1.0 - smoothstep(0.0, gFw.x * 1.35, gDist.x)) * (1.0 - smoothstep(0.042, 0.060, gDist.y));
    float crossTicks = max(crossX, crossZ) * exp(-distXZ * 0.022) * 0.26;
    float gridLayer = (cartGrid + crossTicks) * bpFade;

    vec3 chalkInk = vec3(0.42, 0.72, 0.98);
    vec3 shoreInk = vec3(0.70, 0.90, 1.00);
    bpSea += chalkInk * (clamp(contours + gridLayer, 0.0, 0.85) + rFoam * 0.65);
    bpSea += shoreInk * (cShore * bpFade);
    col = mix(col, bpSea, uBlueprintMix);
  }

  // Zero-seam radial fade into horizon (diurnal or Blueprint), then pre-AgX Film Grade matching skyDome.ts
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, mix(uHorizonColor, bpHorizon, uBlueprintMix), horizonFade);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,sa=[4,7.5,10,11.4,12.6,13.8,15,16.4,18,20,22.5,25.5,29,34,45,64,96,142,196,250];function ca(e=72){let t=sa.length,n=1+t*e,r=new Float32Array(n*3),i=new Float32Array(n*3),a=new Float32Array(n*2);r[0]=0,r[1]=0,r[2]=0,i[0]=0,i[1]=1,i[2]=0,a[0]=.5,a[1]=.5;let o=sa[t-1],s=1;for(let n=0;n<t;n++){let t=sa[n];for(let n=0;n<e;n++){let c=n/e*Math.PI*2,l=Math.cos(c)*t,u=Math.sin(c)*t;r[s*3]=l,r[s*3+1]=0,r[s*3+2]=u,i[s*3]=0,i[s*3+1]=1,i[s*3+2]=0,a[s*2]=.5+l/(2*o),a[s*2+1]=.5+u/(2*o),s++}}let c=[];for(let t=0;t<e;t++){let n=1+t,r=1+(t+1)%e;c.push(0,r,n)}for(let n=0;n<t-1;n++){let t=1+n*e,r=1+(n+1)*e;for(let n=0;n<e;n++){let i=(n+1)%e,a=t+n,o=t+i,s=r+n,l=r+i;c.push(a,o,s,o,l,s)}}let l=new N;return l.setAttribute(`position`,new T(r,3)),l.setAttribute(`normal`,new T(i,3)),l.setAttribute(`uv`,new T(a,2)),l.setIndex(c),l.computeBoundingSphere(),l}function la(e,t,n){n.wrapS=s,n.wrapT=s,n.colorSpace=``;let r=e.island.sdfLobes,i=r[0]??pi[0],a=r[1]??pi[1],o=r[2]??pi[2];ea=[i,a,o];let c=ca(72),l=new d({name:`Mat_Ocean_Water`,transparent:!1,depthWrite:!0,fog:!1,uniforms:{uTime:t.uTime,uSunDir:t.uSunDir,uMoonDir:t.uMoonDir,uSkyZenith:t.uSkyZenith,uSkyMid:t.uSkyMid,uHorizonColor:t.uHorizonColor,uSunGlowColor:t.uSunGlowColor,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uWeather:t.uWeather,uWaterIrradiance:t.uWaterIrradiance,uNormalStrength:t.uNormalStrength,uShallowWaterColor:t.uShallowWaterColor,uDeepWaterColor:t.uDeepWaterColor,uBlueprintMix:t.uBlueprintMix,uNightWeight:t.uNightWeight,uCloudCover:t.uCloudCover,uTideOffset:t.uTideOffset,uLightningFlash:t.uLightningFlash,uFilmGrade:t.uFilmGrade,uRipples:t.uRipples,uWaterNormalMap:{value:n},uSdfLobe0:{value:new E(i.cx,i.cz,i.rx,i.rz)},uSdfLobe1:{value:new E(a.cx,a.cz,a.rx,a.rz)},uSdfLobe2:{value:new E(o.cx,o.cz,o.rx,o.rz)},uSdfSmoothK:{value:new H(i.sminK,a.sminK,o.sminK)}},vertexShader:aa,fragmentShader:oa});l.customProgramCacheKey=()=>`cp-water-v4`;let u=new z(c,l);return u.name=`Ocean_Water`,u.position.y=e.island.seaLevelY,u.frustumCulled=!1,u.castShadow=!1,u.receiveShadow=!1,u}var ua=1,da=8,fa=350,pa=900,ma=256,ha=324,ga=50,_a=64,eo=135,to=.25,no=new _(new H(0,1,0),0);function ro(e,t,r,a,o,s,c,l){let u=new F({visible:!1,depthWrite:!1,colorWrite:!1}),d=[],f=[],p=new Map,m=new Map,h=[],g=new Map,_=[];for(let e=0;e<a.landmarks.length;e+=1){let t=a.landmarks[e],[n,i,o]=t.hitbox.center,[s,c,l]=t.hitbox.size,h=new V(s,c,l),g=new z(h,u);g.name=`PickProxy_${t.id}`,g.position.set(n,i,o),g.visible=!0,g.layers.set(ua),g.userData.landmarkId=t.id,g.matrixAutoUpdate=!1,g.updateMatrix(),g.updateMatrixWorld(!0),r.add(g),d.push(g);let _=new H(n,i,o);f.push({id:t.id,pos:_}),p.set(t.id,_),m.set(t.id,{kind:`landmark`,id:t.id})}let v=a.codexProps??[];for(let e=0;e<v.length;e+=1){let t=v[e],[n,r,i]=t.threePos,[a,o,s]=t.hitbox,c=a*.5,l=o*.5,u=s*.5;h.push({id:t.id,requiresCutaway:!!t.requiresCutaway,center:new H(n,r,i),box:new ee(new H(n-c,r-l,i-u),new H(n+c,r+l,i+u))}),g.set(t.id,{kind:`codex`,id:t.id})}let y=new i;y.layers.set(ua);let b=new L,x=new H,S=new H,C=new H,w=new H,T={localX:0,localY:0,width:0,height:0},E={id:``,distSq:1/0,requiresCutaway:!1,center:new H},D=[],O=new Set,k=null,A=0,j=0,M=0,N=0,P=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,I=!1,R=!1,B=0,U=0,te=NaN,W=NaN,ne=-1/0,re=null,G=null,K=null,ie=!1,q=!1,J=1/0,ae=()=>l?.isCutawayOpen?.()??!1;function oe(){for(let e=0;e<_.length;e+=1){let t=_[e];t.object.updateWorldMatrix(!0,!1),t.object.getWorldPosition(t.center),t.center.y+=t.yOffset,t.sphere.radius=t.radius}}function Y(){return K!==null||re!==null||G!==null||ie}function X(t,n,r){let i=t!==null&&t.kind===`landmark`?t.id:null,a=t!==null&&t.kind===`codex`?t.id:null,o=t!==null;o!==ie&&(ie=o,e.style.cursor=o?`pointer`:``),i!==re&&(re=i,c?.(i)),a!==G&&(G=a,l?.onHoverCodexChange?.(a));let s=t!==K,u=n!==te||r!==W;K=t,t===null?s&&(te=NaN,W=NaN,l?.onHoverTarget?.(null,n,r)):(s||u)&&(te=n,W=r,l?.onHoverTarget?.(t,n,r))}function Z(){X(null,B,U)}function se(n,r){let i=e.getBoundingClientRect();if(i.width<=0||i.height<=0)return!1;let a=n-i.left,o=r-i.top;return b.set(a/i.width*2-1,-(o/i.height)*2+1),t.updateMatrixWorld(),y.setFromCamera(b,t),T.localX=a,T.localY=o,T.width=i.width,T.height=i.height,!0}function ce(e){let t=null,n=1/0;for(let r=0;r<h.length;r+=1){let i=h[r];if(i.requiresCutaway&&!e)continue;let a=y.ray.intersectBox(i.box,S);if(a===null)continue;let o=y.ray.origin.distanceToSquared(a);o<n&&(n=o,t=i.id)}return t}function le(e,n,r,i,a){let o=!1,s=pa;for(let c=0;c<h.length;c+=1){let l=h[c];if(l.requiresCutaway&&!a||(x.copy(l.center).project(t),x.z<-1||x.z>1))continue;let u=(x.x*.5+.5)*r,d=(-x.y*.5+.5)*i,f=u-e,p=d-n,m=f*f+p*p;m<=s&&(s=m,E.id=l.id,E.distSq=m,E.requiresCutaway=l.requiresCutaway,E.center.copy(l.center),o=!0)}return o?E:null}function ue(){if(J=1/0,_.length===0)return null;let e=null,t=1/0;for(let n=0;n<_.length;n+=1){let r=_[n],i=y.ray.intersectSphere(r.sphere,C);if(i===null)continue;let a=y.ray.origin.distanceToSquared(i);a<t&&(t=a,e=r)}return J=t,e}function de(e,n,r,i){if(_.length===0)return null;let a=null,o=pa;for(let s=0;s<_.length;s+=1){let c=_[s];if(x.copy(c.center).project(t),x.z<-1||x.z>1)continue;let l=(x.x*.5+.5)*r,u=(-x.y*.5+.5)*i,d=l-e,f=u-n,p=d*d+f*f;p<=o&&(o=p,a=c)}return a}function fe(){if(D.length=0,y.intersectObjects(d,!1,D),D.length>0){let e=D[0].object.userData.landmarkId;if(e)return e}return null}function pe(e,n,r,i){let a=null,o=pa;for(let s=0;s<f.length;s+=1){let c=f[s];if(x.copy(c.pos).project(t),x.z<-1||x.z>1)continue;let l=(x.x*.5+.5)*r,u=(-x.y*.5+.5)*i,d=l-e,p=u-n,m=d*d+p*p;m<=o&&(o=m,a=c.id)}return a}function me(e,n,r){if(n===null||e.requiresCutaway&&r||t.position.distanceToSquared(e.center)<ha)return!0;let i=p.get(n);if(!i)return!1;x.copy(i).project(t);let a=(x.x*.5+.5)*T.width,o=(-x.y*.5+.5)*T.height,s=(a-T.localX)*(a-T.localX)+(o-T.localY)*(o-T.localY);return e.distSq<=ma&&e.distSq<s}function he(e,t,n){if(!se(e,t))return null;let r=ce(n);if(r!==null)return g.get(r)??null;oe();let i=ue(),a=fe();return i!==null&&(a===null||D.length===0||J<=D[0].distance*D[0].distance)?i.hoverTarget:a===null?null:m.get(a)??null}function ge(e){q||(e.pointerType!==`mouse`||e.button===0)&&(O.add(e.pointerId),O.size===1?(k=e.pointerId,A=e.clientX,j=e.clientY,M=performance.now(),N=1):O.size>N&&(N=O.size))}function _e(e){if(q)return;let n=O.has(e.pointerId)&&e.pointerId===k&&N===1;if(O.delete(e.pointerId),O.size===0&&(k=null,N=0),!n)return;let r=Math.hypot(e.clientX-A,e.clientY-j),i=performance.now()-M;if(r>=da||i>=fa||!se(e.clientX,e.clientY))return;let a=ae(),o=e.pointerType!==`mouse`,c=ce(a);if(c!==null){l?.onPickCodexProp?.(c);return}oe();let u=ue(),d=fe(),f=D.length>0?D[0].distance*D[0].distance:1/0,p=u!==null&&(d===null||J<=f)?u:null;if(o&&p===null){let e=le(T.localX,T.localY,T.width,T.height,a);if(e!==null&&me(e,d,a)){l?.onPickCodexProp?.(e.id);return}}if(p!==null)l?.onPickVessel?.(p.id,p.center.x,p.center.z);else{if(o){let e=de(T.localX,T.localY,T.width,T.height);if(e!==null&&(d===null||t.position.distanceToSquared(e.center)<=f)){l?.onPickVessel?.(e.id,e.center.x,e.center.z);return}}if(d!==null)s(d);else{if(o){let e=pe(T.localX,T.localY,T.width,T.height);if(e!==null){s(e);return}}if(l?.onPickOcean){let e=y.ray.intersectPlane(no,w);e!==null&&Math.hypot(e.x,e.z)<=eo&&ra(e.x,e.z)>to&&l.onPickOcean(e.x,e.z)}}}}function et(e){O.has(e.pointerId)&&(O.delete(e.pointerId),e.pointerId===k&&(k=null),O.size===0&&(N=0))}function tt(){O.clear(),k=null,N=0,I=!1,R=!1,Y()&&Z()}function nt(t){q||t.pointerType===`mouse`&&P&&P.matches&&(t.clientY<_a||t.target!==e?(I=!1,R=!1,Y()&&Z()):(B=t.clientX,U=t.clientY,I=!0,R=!0))}function rt(t){q||t.pointerType===`mouse`&&P&&P.matches&&(t.clientY<_a||t.target!==e)&&(I=!1,R=!1,Y()&&Z())}function it(){I=!1,R=!1,Z()}return e.addEventListener(`pointerdown`,ge),e.addEventListener(`pointerup`,_e),e.addEventListener(`pointercancel`,et),e.addEventListener(`pointermove`,nt),e.addEventListener(`pointerleave`,it),typeof window<`u`&&(window.addEventListener(`pointermove`,rt,{passive:!0}),window.addEventListener(`pointerup`,et),window.addEventListener(`pointercancel`,et),window.addEventListener(`blur`,tt)),{updateHover:function(){if(q)return;if(!P||!P.matches||l?.isHoverSuppressed?.()){R=!1,Y()&&Z();return}if(o()||O.size>0){Y()&&Z();return}if(!I||!R)return;let e=performance.now();e-ne<ga?K!==null&&X(K,B,U):(ne=e,R=!1,X(he(B,U,ae()),B,U))},registerVessels:function(e){_.length=0;for(let t=0;t<e.length;t+=1){let r=e[t],i=new H;_.push({id:r.id,object:r.object,radius:r.radius,yOffset:r.yOffset,center:i,sphere:new n(i,r.radius),hoverTarget:{kind:`vessel`,id:r.id}})}},pickCodexProp:function(e,t,n,r=!0){if(!se(e,t))return null;let i=ce(n);if(i!==null)return i;if(!r)return null;let a=le(T.localX,T.localY,T.width,T.height,n);return a?a.id:null},pickCodexOrLandmark:function(e,t,n,r=!1){if(!se(e,t))return null;let i=ce(n);if(i!==null)return{kind:`codex`,id:i};let a=fe();if(r){let e=le(T.localX,T.localY,T.width,T.height,n);if(e!==null&&me(e,a,n))return{kind:`codex`,id:e.id}}if(a!==null)return{kind:`landmark`,id:a};if(r){let e=pe(T.localX,T.localY,T.width,T.height);if(e!==null)return{kind:`landmark`,id:e}}return null},dispose:function(){if(!q){q=!0,e.removeEventListener(`pointerdown`,ge),e.removeEventListener(`pointerup`,_e),e.removeEventListener(`pointercancel`,et),e.removeEventListener(`pointermove`,nt),e.removeEventListener(`pointerleave`,it),typeof window<`u`&&(window.removeEventListener(`pointermove`,rt),window.removeEventListener(`pointerup`,et),window.removeEventListener(`pointercancel`,et),window.removeEventListener(`blur`,tt)),Y()&&(re=null,G=null,K=null,ie=!1,e.style.cursor=``);for(let e=0;e<d.length;e+=1){let t=d[e];r.remove(t),t.geometry.dispose()}d.length=0,f.length=0,p.clear(),m.clear(),h.length=0,g.clear(),_.length=0,D.length=0,O.clear(),u.dispose()}}}}var io=0,ao=6,oo=90,so=380,co=240,lo=16,uo=400;function fo(e){if(!e||typeof e!=`object`||!(`tagName`in e))return!1;let t=e,n=typeof t.tagName==`string`?t.tagName.toUpperCase():``;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||t.isContentEditable?!0:typeof t.closest==`function`&&!!t.closest(`[contenteditable]:not([contenteditable="false"])`)}function po(e,t){return t===1?e*lo:t===2?e*uo:e}function mo(e,t,n,r,i,a){let o=typeof a==`function`?{onToggleZen:a}:a??{},s=!1,c=0,l=-1/0,u=0;function d(e){if(s)return;let r=t(),i=Math.max(io,Math.min(ao,r+e));i!==r&&n(i)}function f(e){if(s||e.ctrlKey)return;e.stopPropagation(),e.preventDefault();let t=po(e.deltaX,e.deltaMode),n=po(e.deltaY,e.deltaMode),r=Math.abs(n)>=Math.abs(t)?n:t;if(r===0)return;let i=performance.now();if(i-l<so)c=0,u=i;else if((i-u>co||c!==0&&Math.sign(r)!==Math.sign(c))&&(c=0),u=i,c+=r,Math.abs(c)>=oo){let e=c>0?1:-1;c=0,l=i,d(e)}}function p(e){if(s||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||fo(e.target))return;let t=e.key;if(t===`0`){if(e.repeat)return;e.preventDefault(),n(0)}else if(t.length===1&&t>=`1`&&t<=`6`){if(e.repeat)return;e.preventDefault(),n(Number(t))}else if(t===`ArrowUp`||t===`ArrowLeft`)e.preventDefault(),d(-1);else if(t===`ArrowDown`||t===`ArrowRight`)e.preventDefault(),d(1);else if(t===`Escape`){if(e.repeat)return;e.preventDefault(),r()}else if(t===`?`||t===`/`&&e.shiftKey){if(e.repeat)return;o.onToggleShortcutsModal&&(e.preventDefault(),o.onToggleShortcutsModal())}else switch(t.toLowerCase()){case`c`:if(e.repeat)return;o.onToggleCutaway&&(e.preventDefault(),o.onToggleCutaway());return;case`b`:if(e.repeat)return;o.onToggleBlueprint&&(e.preventDefault(),o.onToggleBlueprint());return;case`t`:if(e.repeat)return;o.onToggleCinemaTour&&(e.preventDefault(),o.onToggleCinemaTour());return;case`l`:if(e.repeat)return;o.onReleaseLanterns&&(e.preventDefault(),o.onReleaseLanterns());return;case`f`:if(e.repeat)return;o.onCycleFilmGrade&&(e.preventDefault(),o.onCycleFilmGrade());return;case`h`:if(e.repeat)return;o.onToggleZen&&(e.preventDefault(),o.onToggleZen());return;case`p`:if(e.repeat)return;o.onCapturePostcard&&(e.preventDefault(),o.onCapturePostcard());return;case`m`:if(e.repeat)return;e.preventDefault(),i()}}return e.addEventListener(`wheel`,f,{passive:!1}),typeof window<`u`&&window.addEventListener(`keydown`,p),{step:d,dispose:function(){s||(s=!0,e.removeEventListener(`wheel`,f),typeof window<`u`&&window.removeEventListener(`keydown`,p))}}}var ho=[{key:`dawn`,phase:.22},{key:`noon`,phase:.5},{key:`golden`,phase:.76},{key:`night`,phase:.86}],go={zh:{brandSub:`微縮主嶼`,seasons:{0:`春`,1:`夏`,2:`秋`,3:`冬`},seasonFull:{0:`春季`,1:`夏季`,2:`秋季`,3:`冬季`},timeStops:{midnight:`宵`,dawn:`晨`,noon:`晝`,golden:`昏`,night:`夜`},quality:{eco:`流暢`,ultra:`精細`},audio:{idle:`音效`,on:`音效開`,muted:`靜音`,interrupted:`輕觸恢復`},weatherSync:`實時天氣`,weatherFallback:`香港實時`,codexBtn:`圖鑑`,toolsBtn:`工具`,cutawayLabel:`建築剖面`,cutawayOn:`已開`,cutawayOff:`關閉`,cinemaTourLabel:`電影巡航`,cinemaTourActiveBanner:`巡航中 · 點擊任意處結束`,postcardLabel:`明信片`,postcardSaving:`正在製作明信片`,postcardSaved:`已儲存海島明信片`,postcardFailed:`明信片製作失敗`,codexTitle:`島嶼探索圖鑑`,codexSubtitle:`探索散落海島內外的十六件微縮藏品`,codexDiscovered:`已發現`,codexUndiscovered:`未發現`,codexInspect:`檢視藏品`,codexJumpLandmark:`前往地標`,codexCutawayHint:`需開啟剖面`,codexNewToast:`發現藏品`,codexAllUnlockedToast:`十六件藏品全數解鎖 · 煙花慶典展開`,codexReplayFireworks:`重播煙花慶典`,codexReset:`重置進度`,codexResetConfirm:`再按確認重置`,closeLabel:`關閉`,microHqTitle:`黑膠氛圍唱盤`,microJpTitle:`湯屋御神籤`,microIeltsTitle:`每日 Band 8 詞卡`,microOtpTitle:`1A 筆試快答`,microWorkoutTitle:`60 秒伸展計時`,microPillsTitle:`4-4-6 靜心呼吸`,blueprintLabel:`建築藍圖`,blueprintOn:`已開`,blueprintOff:`關閉`,zenLabel:`純淨畫幅`,zenRestoreLabel:`顯示介面`,hoverLandmarkHint:`點擊聚焦`,hoverCodexHint:`探索藏品`,vesselFerryName:`天星小輪`,vesselFerryHint:`鳴笛致意`,vesselFerryToast:`天星小輪 · 橫渡維港`,vesselJunkName:`赤帆古帆船`,vesselJunkHint:`鳴鐘致意`,vesselJunkToast:`赤帆古帆船 · 巡航外灣`,vesselSailName:`海灣帆船`,vesselSailHint:`揚帆致意`,vesselSailToast:`海灣帆船 · 乘風破浪`,lanternsLabel:`天燈祈願`,lanternsToast:`天燈冉冉升空 · 祈願平安`,filmLabel:`膠片色調`,filmGrades:{classic:`標準底片`,noir:`青金夜港`,fuji:`富士日系`,kodak:`暖陽膠卷`},shortcutsTitle:`快捷鍵一覽`,shortcutsSubtitle:`快速切換海島章節、光影與攝影工具`,shortcutsRows:[{key:`0`,label:`全島總覽`},{key:`1–6`,label:`六大地標`},{key:`↑ / ↓`,label:`上下切換章節`},{key:`C`,label:`建築剖面`},{key:`B`,label:`建築藍圖`},{key:`T`,label:`電影巡航`},{key:`L`,label:`天燈祈願`},{key:`F`,label:`膠片色調`},{key:`H`,label:`純淨畫幅`},{key:`P`,label:`明信片`},{key:`M`,label:`環境音效`},{key:`?`,label:`快捷鍵一覽`},{key:`Esc`,label:`關閉面板`},{key:`拖曳`,label:`自由環繞縮放`}],portal:{replayMechanic:`重播機關`,backToOverview:`返回總覽`,close:`關閉`,dragToClose:`向下滑動關閉面板`},aria:{topBar:`主嶼頂部控制列`,brandHome:`返回 ChillPark 全島總覽`,chapterRail:`海島地標章節導覽`,atmosphereBar:`四季與日夜氣候控制`,atmosphereToggle:`展開或收合氣候控制`,timeSlider:`調整日夜光影時刻`,qualityToggle:`切換畫質模式（流暢或精細）`,audioToggle:`切換海島環境音效`,langToggle:`切換介面語言（繁體中文或英文）`,weatherToggle:`切換香港實時天氣同步`,portalRegion:`地標詳情面板`,announceStation:(e,t)=>e===0?`已返回全島總覽`:`已聚焦第 ${e} 站：${t}`}},en:{brandSub:`Island HQ`,seasons:{0:`Spr`,1:`Sum`,2:`Aut`,3:`Win`},seasonFull:{0:`Spring`,1:`Summer`,2:`Autumn`,3:`Winter`},timeStops:{midnight:`Late`,dawn:`Dawn`,noon:`Noon`,golden:`Dusk`,night:`Night`},quality:{eco:`Eco`,ultra:`Ultra`},audio:{idle:`Sound`,on:`Sound`,muted:`Muted`,interrupted:`Tap Audio`},weatherSync:`Live Weather`,weatherFallback:`HK Live`,codexBtn:`Codex`,toolsBtn:`Tools`,cutawayLabel:`Cutaway`,cutawayOn:`On`,cutawayOff:`Off`,cinemaTourLabel:`Cinema Tour`,cinemaTourActiveBanner:`Touring · Tap anywhere to exit`,postcardLabel:`Postcard`,postcardSaving:`Saving Postcard`,postcardSaved:`Postcard Saved`,postcardFailed:`Postcard Failed`,codexTitle:`Island Codex`,codexSubtitle:`Explore 16 miniature artifacts hidden across the island`,codexDiscovered:`Discovered`,codexUndiscovered:`Undiscovered`,codexInspect:`Inspect`,codexJumpLandmark:`Open Landmark`,codexCutawayHint:`Cutaway`,codexNewToast:`Discovered`,codexAllUnlockedToast:`All 16 Unlocked · Island Fireworks`,codexReplayFireworks:`Replay Fireworks`,codexReset:`Reset Progress`,codexResetConfirm:`Tap Again to Reset`,closeLabel:`Close`,microHqTitle:`Vinyl Ambience`,microJpTitle:`Onsen Omikuji`,microIeltsTitle:`Band 8 Word Folio`,microOtpTitle:`1A Flash Quiz`,microWorkoutTitle:`60s Stretch Timer`,microPillsTitle:`4-4-6 Calm Breath`,blueprintLabel:`Blueprint`,blueprintOn:`On`,blueprintOff:`Off`,zenLabel:`Zen View`,zenRestoreLabel:`Show Interface`,hoverLandmarkHint:`Click to focus`,hoverCodexHint:`Inspect relic`,vesselFerryName:`Star Ferry`,vesselFerryHint:`Sound horn`,vesselFerryToast:`Star Ferry · Crossing Victoria Harbour`,vesselJunkName:`Crimson Junk`,vesselJunkHint:`Ring bell`,vesselJunkToast:`Crimson Junk · Cruising Outer Bay`,vesselSailName:`Harbor Sailboat`,vesselSailHint:`Salute`,vesselSailToast:`Harbor Sailboat · Catching the Breeze`,lanternsLabel:`Sky Lanterns`,lanternsToast:`Sky Lanterns Released`,filmLabel:`Film Look`,filmGrades:{classic:`Classic`,noir:`Noir`,fuji:`Fuji`,kodak:`Kodak`},shortcutsTitle:`Keyboard Shortcuts`,shortcutsSubtitle:`Navigate chapters, atmosphere & camera tools`,shortcutsRows:[{key:`0`,label:`Overview`},{key:`1–6`,label:`Landmarks 1–6`},{key:`↑ / ↓`,label:`Step Chapters`},{key:`C`,label:`Cutaway`},{key:`B`,label:`Blueprint`},{key:`T`,label:`Cinema Tour`},{key:`L`,label:`Sky Lanterns`},{key:`F`,label:`Film Look`},{key:`H`,label:`Zen View`},{key:`P`,label:`Postcard`},{key:`M`,label:`Sound`},{key:`?`,label:`Shortcuts`},{key:`Esc`,label:`Dismiss`},{key:`Drag`,label:`Orbit & Zoom`}],portal:{replayMechanic:`Replay Mechanic`,backToOverview:`Back to Overview`,close:`Close`,dragToClose:`Swipe down to close panel`},aria:{topBar:`Island control bar`,brandHome:`Return to ChillPark Island Overview`,chapterRail:`Island landmark chapters`,atmosphereBar:`Season and diurnal atmosphere controls`,atmosphereToggle:`Toggle atmosphere controls`,timeSlider:`Adjust day and night light phase`,qualityToggle:`Toggle quality tier between Eco and Ultra`,audioToggle:`Toggle ambient island audio`,langToggle:`Switch interface language between Traditional Chinese and English`,weatherToggle:`Toggle live Hong Kong weather sync`,portalRegion:`Landmark portal panel`,announceStation:(e,t)=>e===0?`Returned to Island Overview`:`Focused station ${e}: ${t}`}}};function _o(e){return go[e]}function es(e){let t=(e%1+1)%1;return t>=.16&&t<.34?`dawn`:t>=.34&&t<.67?`noon`:t>=.67&&t<.81?`golden`:t>=.81&&t<.94?`night`:`midnight`}function ts(e){let t=Math.max(0,Math.min(99,Math.trunc(e)));return t<10?`0${t}`:String(t)}var ns=Math.PI*2,rs=Math.PI*(3-Math.sqrt(5)),is=9.5,as=1400,os=800;function ss(e){return e<0?0:e>1?1:e}function cs(e,t,n){let r=ss((n-e)/(t-e));return r*r*(3-2*r)}function ls(e){let t=ss(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function us(e){let t=1-ss(e);return 1-t*t*t*t}function ds(e){return .5-.5*Math.cos(Math.PI*ss(e))}function fs(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}var ps=`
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
`,ms=`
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
`,hs=`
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
`,gs=`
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
`,_s=[{origin:[.8,7.5,10.4],burstTime:.55,lifeDur:3.3,speed:6.4,dragK:2.08,gravity:3.35,share:.175,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[10.8,8.6,3.6],burstTime:1.75,lifeDur:3.2,speed:6.2,dragK:2.12,gravity:3.2,share:.175,primaryHex:`#FB7185`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[-10.4,9.4,3.2],burstTime:2.85,lifeDur:3.3,speed:6.8,dragK:2.06,gravity:3.45,share:.175,primaryHex:`#34D399`,accentHex:`#FEF3C7`,tipHex:`#34D399`},{origin:[3.6,9.6,-9.8],burstTime:4.05,lifeDur:3.5,speed:7.2,dragK:2.04,gravity:3.65,share:.175,primaryHex:`#FEF3C7`,accentHex:`#FCD34D`,tipHex:`#FB7185`},{origin:[.2,9,.8],burstTime:5.3,lifeDur:3.98,speed:8,dragK:2.06,gravity:4.1,share:.3,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#34D399`}],ec={harbor_skiff:.06,star_ferry_bell:.785,plaza_compass:.785,hq_vinyl:3.465,hq_monitors:3.562,hq_espresso:3.595,jp_shishi:2.14,jp_omikuji:2.1,ielts_armillary:8.33,ielts_telescope:8.33,otp_gantry:1.64,otp_camera:1.68,workout_rower:.99,workout_guitar:.99,pills_sundial:.785,pills_mortar:1.68};function tc(e){let t=e.length,n=Math.max(1,t),r=new g(.24,.34,28);r.rotateX(-Math.PI/2);let i=new Float32Array(n),a=new Float32Array(n),o=new Float32Array(n);for(let n=0;n<t;n+=1)i[n]=0,a[n]=+!e[n].requiresCutaway,o[n]=n*.61803398875%1;let s=new l(i,1),c=new l(a,1),u=new l(o,1);r.setAttribute(`aState`,s),r.setAttribute(`aVis`,c),r.setAttribute(`aPhase`,u);let f={value:0},p=new d({vertexShader:ps,fragmentShader:ms,uniforms:{uTime:f},transparent:!0,depthWrite:!1,blending:2,side:2});p.customProgramCacheKey=()=>`cp-codex-ring-v2`;let m=new x(r,p,n);m.name=`CP_Codex_Rings`,m.count=t,m.castShadow=!1,m.receiveShadow=!1,m.frustumCulled=!1,m.renderOrder=11,m.visible=t>0;let h=new k;for(let n=0;n<t;n+=1){let t=e[n],[r,i,a]=t.threePos,o=ec[t.id]??i+.04;h.makeTranslation(r,o,a),m.setMatrixAt(n,h)}return m.instanceMatrix.needsUpdate=!0,{mesh:m,material:p,uTime:f,stateBuf:i,visBuf:a,stateAttr:s,visAttr:c}}function nc(e){let t=e?os:as,n=fs(20261221),r=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t*3),o=new Float32Array(t*4),s=new Float32Array(t*4),c=new P,l=new P,u=new P,f=new P(`#FB7185`),p=new P,m=[0,.045,.105,.18],h=m.length,g=0;for(let e=0;e<_s.length;e+=1){let d=_s[e],_=t-g,v=e<_s.length-1?Math.min(_,Math.floor(t*d.share)):_;c.set(d.primaryHex),l.set(d.accentHex),u.set(d.tipHex);let y=Math.min(10,Math.max(4,Math.floor(v*.05)));for(let e=0;e<y&&g<t;e+=1){let t=g*3,i=g*4,c=e/y*.22;r[t]=d.origin[0],r[t+1]=d.origin[1],r[t+2]=d.origin[2],a[t]=l.r,a[t+1]=l.g,a[t+2]=l.b,o[i]=d.burstTime,o[i+1]=d.lifeDur,o[i+2]=c,o[i+3]=n(),s[i]=225,s[i+1]=d.dragK,s[i+2]=-1,s[i+3]=d.gravity,g+=1}let b=Math.max(0,v-y),x=Math.max(1,Math.floor(b/h)),S=Math.min(t,g+b);for(let t=0;t<x&&g<S;t+=1){let _=1-(t+.5)/x*2,v=Math.sqrt(Math.max(0,1-_*_)),y=t*rs+e*1.37,b=(n()-.5)*.16,C=(n()-.5)*.16,w=(n()-.5)*.16,T=Math.cos(y)*v+b,E=_+C,D=Math.sin(y)*v+w,O=1/Math.max(.001,Math.hypot(T,E,D));T*=O,E*=O,D*=O;let k=t%5==0,A=e===4&&t%7==0,j=k?.52+n()*.16:.86+n()*.28,M=d.speed*j,N=T*M,P=E*M+(k?.4:.9),F=D*M,I=n(),ee=d.lifeDur*(k?.78:.9+n()*.1),L=d.dragK*(k?1.15:.92+n()*.16),R=d.gravity*(.9+n()*.22);A?p.copy(f):k?p.copy(l):t%3==0?p.copy(u):p.copy(c);let z=.88+n()*.26;for(let e=0;e<h&&g<S;e+=1){let t=g*3,n=g*4;r[t]=d.origin[0],r[t+1]=d.origin[1],r[t+2]=d.origin[2],i[t]=N,i[t+1]=P,i[t+2]=F,a[t]=p.r,a[t+1]=p.g,a[t+2]=p.b,o[n]=d.burstTime,o[n+1]=ee,o[n+2]=m[e],o[n+3]=I,s[n]=(e===0?255:175-e*24)*z,s[n+1]=L,s[n+2]=e===0?1:Math.max(.25,.72-e*.18),s[n+3]=R,g+=1}}for(;g<S;){let e=g*3,t=g*4,c=n()*ns,u=(n()*2-1)*.8,f=d.speed*(.35+n()*.35);r[e]=d.origin[0],r[e+1]=d.origin[1],r[e+2]=d.origin[2],i[e]=Math.cos(c)*Math.sqrt(1-u*u)*f,i[e+1]=u*f+.5,i[e+2]=Math.sin(c)*Math.sqrt(1-u*u)*f,a[e]=l.r,a[e+1]=l.g,a[e+2]=l.b,o[t]=d.burstTime,o[t+1]=d.lifeDur*.75,o[t+2]=0,o[t+3]=n(),s[t]=210,s[t+1]=d.dragK*1.1,s[t+2]=.9,s[t+3]=d.gravity*.85,g+=1}}let _=new N;_.setAttribute(`position`,new T(r,3)),_.setAttribute(`aVelocity`,new T(i,3)),_.setAttribute(`aColor`,new T(a,3)),_.setAttribute(`aMeta`,new T(o,4)),_.setAttribute(`aStyle`,new T(s,4));let v=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(1,window.devicePixelRatio):1,y={value:-1},b=new d({vertexShader:hs,fragmentShader:gs,uniforms:{uBurstAge:y,uPixelRatio:{value:Math.min(v,e?1.5:2)}},transparent:!0,depthWrite:!1,blending:2});b.customProgramCacheKey=()=>`cp-fireworks-v2`;let x=new j(_,b);return x.name=`CP_Fireworks`,x.visible=!0,x.castShadow=!1,x.receiveShadow=!1,x.frustumCulled=!1,x.renderOrder=14,{points:x,material:b,uBurstAge:y}}function rc(e){switch(e){case`star_ferry_bell`:return{duration:2.6,restoreKind:`rot_z`};case`plaza_compass`:return{duration:2.3,restoreKind:`rot_y`};case`otp_camera`:return{duration:2.1,restoreKind:`rot_xy`};case`workout_guitar`:return{duration:1.6,restoreKind:`rot_z`};case`workout_rower`:return{duration:2.7,restoreKind:`pos_x`};case`pills_sundial`:return{duration:2.2,restoreKind:`rot_y`};case`pills_mortar`:return{duration:2,restoreKind:`rot_y`};case`ielts_telescope`:return{duration:2.6,restoreKind:`rot_y`};case`hq_espresso`:return{duration:1.7,restoreKind:`espresso`};case`jp_omikuji`:return{duration:1.35,restoreKind:`omikuji`};case`harbor_skiff`:return{duration:1.4,restoreKind:`scale`};case`ielts_armillary`:return{duration:1.5,restoreKind:`scale`};case`hq_monitors`:return{duration:.95,restoreKind:`scale`};case`otp_gantry`:return{duration:1,restoreKind:`scale`};default:return{duration:1.1,restoreKind:`scale`}}}function ic(e){e.matrixAutoUpdate||e.updateMatrix()}function ac(e){let t=e.obj;if(t){switch(e.restoreKind){case`rot_z`:t.rotation.z=e.rz;break;case`rot_y`:t.rotation.y=e.ry;break;case`rot_xy`:t.rotation.x=e.rx,t.rotation.y=e.ry;break;case`pos_x`:t.position.x=e.px;break;case`espresso`:t.position.y=e.py,t.rotation.z=e.rz;break;case`omikuji`:t.position.y=e.py,t.rotation.x=e.rx,t.rotation.z=e.rz;break;case`scale`:t.scale.set(e.sx,e.sy,e.sz)}ic(t)}}function oc(e){let t=e.obj;if(!t)return;let n=e.age,r=ss(n/e.duration),i=cs(0,.08,r)*(1-cs(.88,1,r));switch(e.id){case`star_ferry_bell`:{let i=.45*Math.sin(n*11.5)*Math.exp(-n*1.45)*(1-cs(.9,1,r));t.rotation.z=e.rz+i;break}case`plaza_compass`:{let n=ns*2*us(r),i=.16*Math.sin(r*Math.PI*5)*Math.exp(-r*4)*cs(.45,.72,r)*(1-cs(.9,1,r));t.rotation.y=e.ry+n+i;break}case`otp_camera`:{let n=0;n=r<.34?-.22*ls(r/.34):r<.5?-.22:r<.78?-.22+.38*ls((r-.5)/.28):.16*(1-ls((r-.78)/.22));let i=Math.exp(-(((r-.42)/.05)**2))*-.025;t.rotation.x=e.rx+i,t.rotation.y=e.ry+n;break}case`workout_guitar`:{let i=(.095*Math.sin(n*16)*Math.exp(-n*2.5)+.03*Math.sin(n*6.5)*Math.exp(-n*1.8))*(1-cs(.88,1,r));t.rotation.z=e.rz+i;break}case`workout_rower`:{let n=r*Math.PI*6,a=Math.sin(n-.32*Math.sin(n))*.28*i;t.position.x=e.px+a;break}case`pills_sundial`:t.rotation.y=e.ry+ns*ls(r);break;case`pills_mortar`:t.rotation.y=e.ry+ns*2*ds(r);break;case`ielts_telescope`:{let n=0;n=r<.32?.42*ls(r/.32):r<.72?.42-.84*ls((r-.32)/.4):-.42*(1-ls((r-.72)/.28)),t.rotation.y=e.ry+n;break}case`hq_espresso`:{let n=Math.sin(r*Math.PI),i=n**.85*.032,a=n**1.15*.24;t.position.y=e.py+i,t.rotation.z=e.rz+a;break}case`jp_omikuji`:{let i=Math.exp(-n*3.1)*(1-cs(.86,1,r));t.position.y=e.py+Math.sin(r*Math.PI)*.042*Math.exp(-n*1.2),t.rotation.z=e.rz+Math.sin(n*24)*.22*i,t.rotation.x=e.rx+Math.cos(n*20.5)*.1*i;break}default:{let i=e.id===`ielts_armillary`?.075:e.id===`jp_shishi`?.065:e.id===`harbor_skiff`||e.id===`hq_vinyl`?.055:.045,a=e.id===`ielts_armillary`?6.8:e.id===`harbor_skiff`?7.5:10.5,o=1+i*Math.sin(n*a)*Math.exp(-n*2.6)*(1-cs(.86,1,r));t.scale.set(e.sx*o,e.sy*o,e.sz*o)}}ic(t)}function sc(e,t,n){return t.pivots.get(n)??t.root.getObjectByName(n)??e.getObjectByName(n)??null}function cc(e,t,n,r){let i=n.codexProps??[],a=tc(i),o=nc(r);e.add(a.mesh),e.add(o.points);let s=[],c=new Map;for(let n=0;n<i.length;n+=1){let r=i[n],a=sc(e,t,r.nodeName),o=rc(r.id),l={id:r.id,obj:a,restoreKind:o.restoreKind,duration:o.duration,active:!1,age:0,px:a?a.position.x:0,py:a?a.position.y:0,pz:a?a.position.z:0,rx:a?a.rotation.x:0,ry:a?a.rotation.y:0,rz:a?a.rotation.z:0,sx:a?a.scale.x:1,sy:a?a.scale.y:1,sz:a?a.scale.z:1};s.push(l),c.set(r.id,l)}let l=!1,u=-1,d=!1;return{update:function(e,t,n,r,c){if(d)return;let f=Number.isFinite(e)&&e>0?Math.min(e,.05):0,p=ss(Number.isFinite(c)?c:0);a.uTime.value=Number.isFinite(t)?t:0;let m=!1,h=!1;for(let e=0;e<i.length;e+=1){let t=i[e],o=r===t.id?2:+!!n.has(t.id),s=t.requiresCutaway?cs(.35,.72,p):1;Math.abs(a.stateBuf[e]-o)>1e-4&&(a.stateBuf[e]=o,m=!0),Math.abs(a.visBuf[e]-s)>1e-4&&(a.visBuf[e]=s,h=!0)}m&&(a.stateAttr.needsUpdate=!0),h&&(a.visAttr.needsUpdate=!0);for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&t.obj&&(t.age+=f,t.age>=t.duration?(t.active=!1,t.age=0,ac(t)):oc(t))}l&&((u+=f)>=is?(l=!1,u=-1,o.uBurstAge.value=-1):o.uBurstAge.value=u)},triggerPropMotion:function(e){if(d)return;let t=c.get(e);t&&t.obj&&(t.active=!0,t.age=0,oc(t))},launchFireworks:function(){d||(l=!0,u=0,o.uBurstAge.value=0)},isFireworksActive:function(){return l},dispose:function(){if(!d){d=!0,l=!1,u=-1,o.uBurstAge.value=-1;for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&(t.active=!1,ac(t))}a.mesh.removeFromParent(),a.mesh.geometry.dispose(),a.material.dispose(),o.points.removeFromParent(),o.points.geometry.dispose(),o.material.dispose(),c.clear(),s.length=0}}}}var lc=Math.PI*2,uc=7.8,dc=-2.6,fc=3.12,pc=.06,mc=2.55,hc=.48,gc=.88,_c=gc*2,el=.835,tl=-.34,nl=.36,rl=1/11.6,il=1/14.2,al=.42,ol=.5,sl=.04,cl=4.6,ll=16,ul=11.5,dl=1.55,fl=lc/22,pl=.85,ml=.38,hl=.3,gl=new P(0xf59e0b),_l=new P(3462041),eu=[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}];function tu(e){return e<0?0:e>1?1:e}function nu(e,t,n){let r=tu((n-e)/(t-e));return r*r*(3-2*r)}function ru(e){let t=tu(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function iu(e){let t=e%1;return t<0?t+1:t}function au(e,t){return(`namedNodes`in e?e.namedNodes:void 0)?.get(t)??e.pivots.get(t)??e.root.getObjectByName(t)??null}function ou(e){let t=new Set,n=au(e,`Emissive_1TP_Signal`);if(n instanceof z){let e=Array.isArray(n.material)?n.material:[n.material];for(let n=0;n<e.length;n+=1){let r=e[n];r instanceof W&&t.add(r)}}let r=e.emissiveMaterials.get(`Emissive_1TP_Signal`);r&&t.add(r);let i=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return i&&t.add(i),Array.from(t)}function su(e,t){let n=mc,r=2*hc*e,i=1/Math.hypot(n,r);t.x=uc+mc*e,t.z=dc+hc*e*e,t.tx=n*i,t.tz=r*i,t.nx=-t.tz,t.nz=t.tx}function cu(e){return e.direction===1?-.88+_c*e.u:gc-_c*e.u}function lu(e,t){if(t)return 1;let n=cu(e);if(e.direction===1){let e=sl-n;return e>=-.02&&e<=.28?nu(.01,.28,e):1}let r=n-ol;return r>=-.02&&r<=.26?nu(.01,.26,r):1}function uu(e,t,n){let r=e.vel,i=t<e.vel?7.5:4.2,a=1-Math.exp(-i*n);e.vel+=(t-e.vel)*a,e.vel<1e-4&&t<1e-4&&(e.vel=0),e.u=iu(e.u+e.vel*n);let o=n>1e-5?(e.vel-r)/n:0,s=Math.max(-.022,Math.min(.024,o*.085));e.pitch+=(s-e.pitch)*(1-Math.exp(-9*n))}function du(e,t,n){if(!e.obj)return;let r=cu(e);su(r,t);let i=t.x+t.nx*e.laneOffset,a=t.z+t.nz*e.laneOffset,o=Math.max(.001,nu(gc,el,Math.abs(r))),s=e.vel<.004?.0012*Math.sin(n*18+e.laneOffset*10):0,c=fc+pc*o+s,l=t.tx*e.direction,u=t.tz*e.direction,d=Math.atan2(-u,l);e.obj.position.set(i,c,a),e.obj.rotation.set(0,d,e.pitch),e.obj.scale.set(e.baseScaleX*o,e.baseScaleY*o,e.baseScaleZ*o)}function fu(e,t,n,r,i,a){let o=au(e,t);return{obj:o,u:iu(n),vel:i,pitch:0,baseScaleX:o?o.scale.x:1,baseScaleY:o?o.scale.y:1,baseScaleZ:o?o.scale.z:1,laneOffset:r,baseSpeed:i,direction:a}}function pu(e,t,n){let r=au(e,t);return{obj:r,px:r?r.position.x:n[0],py:r?r.position.y:n[1],pz:r?r.position.z:n[2],rx:r?r.rotation.x:0,ry:r?r.rotation.y:0,rz:r?r.rotation.z:0}}function mu(e,t){let n=t.cutawayRoofs&&t.cutawayRoofs.length>0?t.cutawayRoofs:eu,r=[];for(let t=0;t<n.length;t+=1){let i=n[t],a=au(e,i.name);r.push({obj:a,px:a?a.position.x:i.threePos[0],py:a?a.position.y:i.threePos[1],pz:a?a.position.z:i.threePos[2],liftY:Number.isFinite(i.liftY)?i.liftY:3.6,leadSouthZ:Number.isFinite(i.leadSouthZ)?i.leadSouthZ:0})}return r}function hu(e,t){let n=fu(e,`Pivot_1TP_Car`,.25,tl,rl,-1),r=fu(e,`Pivot_1TP_Taxi`,.75,tl,rl,-1),i=fu(e,`Pivot_1TP_Bus`,.68,nl,il,1),a=pu(e,`Pivot_JP_RopewayCar`,[-7.6,4.85,-3.55]),o=pu(e,`Pivot_JP_RopewayCar_B`,[-7.6,4.85,-4.05]),s=mu(e,t),c=ou(e),l={x:0,z:0,tx:1,tz:0,nx:0,nz:1},u=new P,d=c.map(e=>e.emissiveIntensity),f=!1,p=0,m=-1,h=0,g=!1,_=1,v=-1;return{setCutaway:function(e){f=!!e},isCutawayOpen:function(){return f},getCutawayProgress:function(){return p},pulseTrafficGreen:function(){h=cl},update:function(e,t,y){let b=e>0?Math.min(e,.05):0;h>0&&b>0&&(h=Math.max(0,h-b));let x=h>0,S=(t%ll+ll)%ll<ul,C=x?!0:y===void 0?S:y,w=+!!C;if(b>0?_+=(w-_)*(1-Math.exp(-8.5*b)):_=w,c.length>0&&(Math.abs(_-v)>.002||x||g)){if(x&&!g){for(let e=0;e<c.length;e+=1)d[e]=c[e].emissiveIntensity;g=!0}v=_,u.copy(gl).lerp(_l,_);let e=x?tu(h/.8):0,n=x?(.55+.35*Math.sin(t*8))*e:0;for(let e=0;e<c.length;e+=1){let t=c[e];t.emissive.copy(u),t.color.copy(u),x?t.emissiveIntensity=d[e]+n:g&&(t.emissiveIntensity=d[e])}!x&&g&&(g=!1)}let T=x?1.65:1;if(b>0){let e=iu(r.u-n.u),t=iu(n.u-r.u),a=nu(.41,.48,e),o=nu(.41,.48,t),s=C?1+Math.max(-.08,Math.min(.08,(e-.5)*.45)):1,c=C?1+Math.max(-.08,Math.min(.08,(t-.5)*.45)):1,l=n.baseSpeed*T*s*Math.min(a,lu(n,C)),u=r.baseSpeed*T*c*Math.min(o,lu(r,C)),d=i.baseSpeed*T*lu(i,C);uu(n,l,b),uu(r,u,b),uu(i,d,b),iu(r.u-n.u)<al?n.u=iu(r.u-al):iu(n.u-r.u)<al&&(r.u=iu(n.u-al))}du(n,l,t),du(r,l,t),du(i,l,t);let E=Math.sin(t*fl),D=dl*E,O=-D,k=-1.55*fl*fl*E,A=-k,j=Math.max(-.14,Math.min(.14,.032*Math.sin(t*1.15)+.013*Math.sin(t*2.17+.7)-k*.22)),M=Math.max(-.14,Math.min(.14,.03*Math.sin(t*1.11+1.4)+.012*Math.sin(t*2.09+2.1)-A*.22));a.obj&&(a.obj.position.set(a.px+D,a.py,a.pz),a.obj.rotation.set(a.rx,a.ry,a.rz+j)),o.obj&&(o.obj.position.set(o.px+O,o.py,o.pz),o.obj.rotation.set(o.rx,o.ry,o.rz+M));let N=+!!f;if(b>0&&p!==N){let e=b/pl;p=p<N?Math.min(N,p+e):Math.max(N,p-e)}if(p!==m){m=p;for(let e=0;e<s.length;e+=1){let t=s[e];if(t.obj){if(t.leadSouthZ>0){let e=ru(tu(p/ml)),n=ru(tu((p-hl)/.7));t.obj.position.set(t.px,t.py+t.liftY*n,t.pz+t.leadSouthZ*e)}else{let e=ru(p);t.obj.position.set(t.px,t.py+t.liftY*e,t.pz)}}}}}}}var gu=Math.PI*2,_u=10,ed=6,td=8,nd=3,rd=[{cx:0,cz:0,rx:14.8,rz:13.4,baseY:9,tiltAmp:.65,tiltPhase:.4,bobAmp:.16,dir:-1,period:34,phase:.3,scale:1.04,flapSpeed:4.1},{cx:-.6,cz:-.3,rx:16.8,rz:15.2,baseY:10.6,tiltAmp:.78,tiltPhase:1.7,bobAmp:.18,dir:-1,period:40,phase:1.65,scale:.96,flapSpeed:3.8},{cx:.5,cz:.4,rx:13.4,rz:12.6,baseY:8.2,tiltAmp:.48,tiltPhase:2.9,bobAmp:.14,dir:1,period:31,phase:2.85,scale:1,flapSpeed:4.3},{cx:-.3,cz:.5,rx:18.6,rz:16.8,baseY:11.9,tiltAmp:.72,tiltPhase:4.1,bobAmp:.18,dir:-1,period:46,phase:3.95,scale:1.08,flapSpeed:3.6},{cx:.4,cz:-.5,rx:15.8,rz:14.2,baseY:9.8,tiltAmp:.6,tiltPhase:5.2,bobAmp:.15,dir:1,period:37,phase:5.1,scale:.93,flapSpeed:4},{cx:-.7,cz:.2,rx:19,rz:17.4,baseY:12.3,tiltAmp:.5,tiltPhase:.9,bobAmp:.14,dir:-1,period:50,phase:.95,scale:1.02,flapSpeed:3.7},{cx:.2,cz:.3,rx:13,rz:12.6,baseY:7.95,tiltAmp:.34,tiltPhase:2.1,bobAmp:.12,dir:-1,period:29,phase:2.15,scale:.94,flapSpeed:4.4},{cx:-.5,cz:-.6,rx:17.6,rz:15.8,baseY:11.2,tiltAmp:.68,tiltPhase:3.4,bobAmp:.16,dir:1,period:43,phase:4.55,scale:1.05,flapSpeed:3.9},{cx:.6,cz:0,rx:15.2,rz:13.8,baseY:8.7,tiltAmp:.54,tiltPhase:4.8,bobAmp:.15,dir:-1,period:35,phase:5.75,scale:.91,flapSpeed:4.2},{cx:-.2,cz:.6,rx:18.2,rz:16.4,baseY:12.1,tiltAmp:.58,tiltPhase:1.2,bobAmp:.16,dir:1,period:48,phase:3.3,scale:1,flapSpeed:3.75}],id=[{cx:-8.76,cy:2.055,cz:-1.38,rx:.48,rz:.16,length:.22,period:13,phase:0,wiggleSpeed:8,variety:0},{cx:-8.76,cy:2.052,cz:-1.38,rx:.45,rz:.15,length:.21,period:14.5,phase:1.57,wiggleSpeed:7.4,variety:1},{cx:-8.76,cy:2.058,cz:-1.38,rx:.47,rz:.15,length:.22,period:15.8,phase:3.14,wiggleSpeed:7.1,variety:2},{cx:-8.76,cy:2.054,cz:-1.38,rx:.44,rz:.14,length:.2,period:13.8,phase:4.71,wiggleSpeed:8.4,variety:3},{cx:-7.78,cy:.838,cz:6.24,rx:.34,rz:.14,length:.2,period:11.5,phase:.4,wiggleSpeed:8.6,variety:0},{cx:-7.78,cy:.836,cz:6.24,rx:.32,rz:.13,length:.19,period:12.8,phase:3.54,wiggleSpeed:7.9,variety:1},{cx:-5.005,cy:.838,cz:6.24,rx:.33,rz:.14,length:.2,period:12,phase:1.1,wiggleSpeed:8.2,variety:2},{cx:-5.005,cy:.836,cz:6.24,rx:.31,rz:.13,length:.19,period:13.4,phase:4.24,wiggleSpeed:7.6,variety:3}],ad={rx:19.8,rz:16.8,period:76,dir:-1,phase0:.78,sternOffset:.86,wakeLen:4.6,wakeWidth:1.95},od={rx:16.2,rz:13.9,period:62,dir:1,phase0:2.34,sternOffset:.64,wakeLen:3.3,wakeWidth:1.32},sd={rx:22.8,rz:19.6,period:94,dir:1,phase0:3.05,sternOffset:.9,wakeLen:4.3,wakeWidth:1.78};function cd(e){return e<0?0:e>1?1:e}function ld(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.sin(e*.24+t*.19+n*1.05),o=Math.cos(e*.17-t*.29+n*.82);return(a*.62+o*.38)*i}function ud(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.24,o=-Math.sin(e*.17-t*.29+n*.82)*.17;return(a*.62+o*.38)*i}function dd(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.19,o=Math.sin(e*.17-t*.29+n*.82)*.29;return(a*.62+o*.38)*i}var fd=class{pos=[];col=[];tmpColor=new P;tri(e,t,n,r){this.tmpColor.setHex(r,m);let{r:i,g:a,b:o}=this.tmpColor;this.pos.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2]),this.col.push(i,a,o,i,a,o,i,a,o)}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}loftZ(e,t,n,r){let i=e[0].length;for(let n=0;n<e.length-1;n+=1){let r=e[n],a=e[n+1],o=t[n]??t[t.length-1];for(let e=0;e<i;e+=1){let t=(e+1)%i;this.quad(r[e],r[t],a[t],a[e],o)}}let a=e[0],o=e[e.length-1];for(let e=1;e<i-1;e+=1)this.tri(a[0],a[e+1],a[e],n),this.tri(o[0],o[e],o[e+1],r)}build(){let e=new N;return e.setAttribute(`position`,new p(this.pos,3)),e.setAttribute(`color`,new p(this.col,3)),e.computeVertexNormals(),e}};function pd(){let e=new fd,t=0xf2eee6,n=2501168,r=[[-.17,.004,.012,.008],[-.08,.002,.036,.028],[.03,0,.048,.038],[.12,.012,.032,.026],[.175,.024,.024,.023],[.215,.022,.012,.012]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r,e],[n,t,e]]);e.loftZ(r,[t,t,t,t,t],t,t);let i=[0,.018,.268],a=r[r.length-1];for(let t=0;t<4;t+=1)e.tri(a[t],a[(t+1)%4],i,0xd89a3c);e.loftZ([[[0,.007,-.245],[-.056,.004,-.245],[0,.001,-.245],[.056,.004,-.245]],[[0,.01,-.15],[-.016,.004,-.15],[0,-.003,-.15],[.016,.004,-.15]]],[t],t,t);let o=[[.036,.014,.086,-.074,.013],[.195,.048,.098,-.062,.01],[.32,.036,.022,-.106,.007],[.42,.012,-.056,-.132,.003]],s=[7569290,4937057,n],c=[t,t,n];for(let t of[1,-1]){let r=o.map(([e,n,r,i,a])=>{let o=t*e,s=.5*(r+i);return[[o,n,r],[o,n+a,s],[o,n,i],[o,n-a*.55,s]]});for(let n=0;n<r.length-1;n+=1){let i=r[n],a=r[n+1];for(let r=0;r<4;r+=1){let o=(r+1)%4,l=r<2?s[n]:c[n];t>0?e.quad(i[r],a[r],a[o],i[o],l):e.quad(i[r],i[o],a[o],a[r],l)}}let i=r[r.length-1];t>0?(e.tri(i[0],i[2],i[1],n),e.tri(i[0],i[3],i[2],n)):(e.tri(i[0],i[1],i[2],n),e.tri(i[0],i[2],i[3],n))}return e.build()}function md(){let e=new fd,t=0xf25c2a,n=0xf6f2ea,r=0xeab308,i=2042167,a=[[-.36,0,.016,.022],[-.2,.002,.048,.046],[-.02,.006,.088,.07],[.18,.008,.108,.078],[.36,.004,.076,.056],[.5,-.002,.026,.022]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r*.78,e],[n,t,e]]),o=[i,n,t,r,t];for(let t=0;t<a.length-1;t+=1){let r=a[t],i=a[t+1],s=o[t];for(let t=0;t<4;t+=1){let a=(t+1)%4,o=t===0||t===3?s:n;e.quad(r[t],r[a],i[a],i[t],o)}}let s=a[0],c=a[a.length-1];e.tri(s[0],s[2],s[1],i),e.tri(s[0],s[3],s[2],i),e.tri(c[0],c[1],c[2],t),e.tri(c[0],c[2],c[3],t);let l=[0,.02,-.35],u=[0,-.018,-.35],d=[0,.002,-.43],f=[0,.072,-.5],p=[0,-.056,-.49],m=[-.01,.002,-.36],h=[.01,.002,-.36];e.tri(l,m,f,n),e.tri(m,d,f,n),e.tri(m,u,p,n),e.tri(m,p,d,n),e.tri(l,f,h,n),e.tri(h,f,d,n),e.tri(h,p,u,n),e.tri(h,d,p,n);for(let t of[1,-1]){let r=[t*.088,-.014,.22],i=[t*.072,-.018,.06],a=[t*.225,-.024,.04],o=[t*.165,-.016,.17];t>0?(e.quad(r,o,a,i,n),e.quad(r,i,a,o,n)):(e.quad(r,i,a,o,n),e.quad(r,o,a,i,n))}let g=[0,.076,.14],_=[0,.056,-.14],v=[0,.118,-.06],y=[-.008,.068,0],b=[.008,.068,0];return e.tri(g,y,v,r),e.tri(y,_,v,r),e.tri(g,v,b,r),e.tri(b,v,_,r),e.build()}var hd=`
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
`,gd=`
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
`,_d=`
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
`,ef=`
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
  float headSpot = smoothstep(0.24, 0.36, z) * (1.0 - smoothstep(0.01, 0.07, abs(vLocalPos.x)));
  float midSaddle = smoothstep(-0.12, 0.02, z) * (1.0 - smoothstep(0.14, 0.25, z));
  float tailBand = smoothstep(-0.34, -0.22, z) * (1.0 - smoothstep(-0.16, -0.06, z));

  vec3 pattern = vColor;
  if (vVariety < 0.5) {
    // Kohaku: pearl ivory + vermilion crown & dorsal saddle
    pattern = mix(cIvory, cVermilion, clamp((headSpot + midSaddle) * dorsal, 0.0, 1.0));
  } else if (vVariety < 1.5) {
    // Yamabuki Ogon: luminous golden koi with ivory fins
    float finFade = smoothstep(0.09, 0.16, abs(vLocalPos.x)) + (1.0 - smoothstep(-0.44, -0.34, z));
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
`,tf=`
uniform float uTime;
uniform float uWindStrength;
uniform float uTideOffset;
uniform float uBlueprintMix;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec4 localPos = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
  #endif

  vec4 wp = modelMatrix * localPos;
  // Hug exact ocean swell + V4 coastal tide from waterShader.ts (0 z-fighting)
  float swellAmp = 0.036 + 0.022 * clamp(uWindStrength, 0.0, 2.0);
  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y = 0.035 + uTideOffset * (1.0 - uBlueprintMix) + (w1 * 0.62 + w2 * 0.38) * swellAmp;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,nf=`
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
`;function rf(e,t,n){let r=e.pivots.get(n)??e.root.getObjectByName(n)??t.getObjectByName(n)??null;return r&&(r.matrixAutoUpdate=!0),r}function af(e,t,n,r){let i=new b;i.name=`CP_Ecology_Group`;let a={value:0},o={value:new H(.4,.6,.6).normalize()},s={value:new P(`#1D3251`)},c={value:new P(`#2F4A6E`)},u={value:new P(`#7496C4`)},f={value:new P(`#FFB25B`)},p={value:new E(.18,1.6,.68,0)},m={value:.34},g={value:.45},_={value:1},v=(e.getObjectByName(`Sky_Dome`)?.material)?.uniforms?.uBlueprintMix,S=r?.uBlueprintMix??v??{value:0},C=(e.getObjectByName(`Ocean_Water`)?.material)?.uniforms?.uTideOffset,w=r?.uTideOffset??C??{value:0},T=pd(),D=new Float32Array(30);for(let e=0;e<_u;e+=1){let t=rd[e];D[e*3]=t.phase/gu%1,D[e*3+1]=t.flapSpeed,D[e*3+2]=e*1.37}T.setAttribute(`aFlapData`,new l(D,3));let O=new d({name:`Mat_CP_Seagull`,vertexShader:hd,fragmentShader:gd,vertexColors:!0,uniforms:{uTime:a,uFlapRateScale:_,uSunDir:o,uSkyMid:s,uHorizonColor:c,uSunGlowColor:u,uNightWarmTint:f,uEnvWeights:p,uBlueprintMix:S},transparent:!1,depthWrite:!0,side:0});O.customProgramCacheKey=()=>`cp-seagull-v2`;let A=new x(T,O,_u);A.name=`CP_Seagull_Flock`,A.count=n?ed:_u,A.frustumCulled=!1,A.castShadow=!1,A.receiveShadow=!1;let j=md(),N=new Float32Array(24);for(let e=0;e<td;e+=1){let t=id[e];N[e*3]=t.phase/gu%1,N[e*3+1]=t.wiggleSpeed,N[e*3+2]=t.variety}j.setAttribute(`aSwimData`,new l(N,3));let F=new d({name:`Mat_CP_Koi`,vertexShader:_d,fragmentShader:ef,vertexColors:!0,uniforms:{uTime:a,uSunDir:o,uSkyMid:s,uHorizonColor:c,uSunGlowColor:u,uNightWarmTint:f,uEnvWeights:p,uBlueprintMix:S},transparent:!1,depthWrite:!0,side:0});F.customProgramCacheKey=()=>`cp-koi-v2`;let I=new x(j,F,td);I.name=`CP_Koi_School`,I.count=td,I.frustumCulled=!1,I.castShadow=!1,I.receiveShadow=!1,I.renderOrder=0;let ee=function(){let e=new M(1,1,8,2);return e.rotateX(-Math.PI/2),e.translate(-.5,0,0),e}(),L=new d({name:`Mat_CP_Vessel_Wakes`,vertexShader:tf,fragmentShader:nf,uniforms:{uTime:a,uWindStrength:g,uTideOffset:w,uHorizonColor:c,uNightWarmTint:f,uEnvWeights:p,uWaterIrradiance:m,uBlueprintMix:S},transparent:!0,depthWrite:!1,blending:1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2});L.customProgramCacheKey=()=>`cp-wake-v4`;let R=new x(ee,L,nd);R.name=`CP_Vessel_Wakes`,R.count=nd,R.frustumCulled=!1,R.castShadow=!1,R.receiveShadow=!1,R.renderOrder=1,i.add(A,I,R),e.add(i);let z=rf(t,e,`Pivot_Star_Ferry`),B=rf(t,e,`Pivot_HK_Junk`),V=rf(t,e,`Pivot_Harbor_Sailboat`),U=rf(t,e,`Pivot_JP_Noren`);z&&(z.rotation.order=`YZX`),B&&(B.rotation.order=`YZX`),V&&(V.rotation.order=`YZX`);let te=U?U.rotation.x:0,W=[];z&&W.push({id:`star_ferry`,object:z,radius:1.55,yOffset:.55}),B&&W.push({id:`hk_junk`,object:B,radius:1.65,yOffset:.72}),V&&W.push({id:`harbor_sailboat`,object:V,radius:1.25,yOffset:.65});let ne=hr(.86),re=new H,G=new y,K=new H,ie=new h(0,0,0,`YXZ`),q=new k,J=0,ae=0,oe=!1;function Y(e,t,n,r,i,a,o){let s=gu/n.period*n.dir,c=n.phase0+r*s,l=Math.cos(c),u=Math.sin(c),d=n.rx*l,f=n.rz*u,p=-n.rx*u*s,m=n.rz*l*s,h=Math.hypot(p,m)||1,g=p/h,_=m/h,v=Math.atan2(-m,p);if(e){let t=ld(d,f,r,i),n=ud(d,f,r,i),s=dd(d,f,r,i),c=(n*g+s*_)*.65,l=-(n*-_+s*g)*.75+a;e.position.set(d,t+o,f),e.rotation.set(l,v,c)}re.set(d-g*n.sternOffset,.035+o,f-_*n.sternOffset),ie.set(0,v,0,`YXZ`),G.setFromEuler(ie),e?K.set(n.wakeLen,1,n.wakeWidth):K.set(0,0,0),q.compose(re,G,K),R.setMatrixAt(t,q)}let X=0,Z=.86,se,ce=0;function le(e,t){for(let n=0;n<t;n+=1){let t=rd[n],r=gu/t.period*t.dir,i=t.phase+e*r,a=Math.cos(i),o=Math.sin(i),s=t.rx+J,c=t.rz+J*.9,l=t.cx+s*a,u=t.cz+c*o,d=i+t.tiltPhase,f=e*.55+t.phase*2,p=t.baseY+ae+t.tiltAmp*Math.sin(d)+t.bobAmp*Math.sin(f),m=-s*o*r,h=c*a*r,g=t.tiltAmp*Math.cos(d)*r+t.bobAmp*.55*Math.cos(f),_=Math.hypot(m,h)||1,v=Math.atan2(m,h),y=-Math.atan2(g,_)*.85,b=t.dir*(.22+.04*Math.sin(d));re.set(l,p,u),ie.set(y,v,b,`YXZ`),G.setFromEuler(ie),K.set(t.scale,t.scale,t.scale),q.compose(re,G,K),A.setMatrixAt(n,q)}A.instanceMatrix.needsUpdate=!0}function ue(e,t,n,i,l=0,d){if(oe)return;X=t,Z=n,se=i,ce=l;let h=e>0?Math.min(e,.1):.016,v=hr(Number.isFinite(n)?((n>1.001?n/24:n)%1+1)%1:.86,ne),y=cd(i?.rainWeight??(i&&`rain`in i?i.rain:void 0)??0),b=cd(i?.windNorm??(i&&`wind`in i?i.wind:void 0)??.25),x=(l%4+4)%4,T=cd(1-Math.min(Math.abs(x-3),4-Math.abs(x-3))),E=Math.min(2,Math.max(.15,.35+b*1.35+T*.16));a.value=t,o.value.copy(v.sunDir),s.value.copy(v.skyMid),c.value.copy(v.horizonColor),u.value.copy(v.sunGlowColor),f.value.copy(v.nightWarmTint),p.value.set(v.daySkyWeight,v.nightWarmWeight,v.nightStarWeight,0),m.value=v.waterIrradiance,g.value=E;let D=Math.max(y>.5?(y-.5)*2:0,v.nightStarWeight>.65?(v.nightStarWeight-.65)/.35:0),O=1-Math.exp(-1.8*h);J+=(D*1.8-J)*O,ae+=(T*.32-ae)*O,_.value=1-D*.24,le(t,A.count);for(let e=0;e<td;e+=1){let n=id[e],r=gu/n.period,i=n.phase+t*r,a=n.cx+n.rx*Math.sin(i),o=n.cz+n.rz*Math.sin(2*i),s=n.cy+Math.sin(t*.85+n.phase*2.3)*.003,c=n.rx*Math.cos(i)*r,l=2*n.rz*Math.cos(2*i)*r,u=Math.atan2(c,l);re.set(a,s,o),ie.set(0,u,0,`YXZ`),G.setFromEuler(ie),K.set(n.length,n.length,n.length),q.compose(re,G,K),I.setMatrixAt(e,q)}I.instanceMatrix.needsUpdate=!0,typeof d==`number`&&!r&&!C&&(w.value=d);let k=(typeof d==`number`?d:w.value)*(1-cd(S.value));Y(z,0,ad,t,E,0,k);let j=.075+.068*b+.022*Math.sin(t*.65+.5);Y(V,1,od,t,E,j,k);let M=.038+.042*b+.028*Math.sin(t*.52+1.4);if(Y(B,2,sd,t,E,M,k),R.instanceMatrix.needsUpdate=!0,U){let e=(.048+.082*b+.026*y)*(1+T*.14),n=.36*(.5+.5*Math.sin(t*.47+.9))+.62*Math.sin(t*1.65)+.28*Math.sin(t*3.12+.85)+.11*Math.sin(t*5.3+2.1);U.rotation.x=te+n*e}}return le(0,_u),ue(.016,X,Z,se,ce),{group:i,update:ue,setTier:function(e){oe||(A.count=e?ed:_u,e||le(X,_u))},getVesselTargets:function(){return W},dispose:function(){oe||(oe=!0,W.length=0,T.dispose(),O.dispose(),j.dispose(),F.dispose(),ee.dispose(),L.dispose(),i.clear(),i.removeFromParent())}}}var of=1.05,sf=.68,cf=2500,lf=1/30,uf=2,df=1.5;function ff(e){return e===`ultra`?uf:df}function pf(){return typeof window>`u`||!Number.isFinite(window.devicePixelRatio)?1:Math.max(1,window.devicePixelRatio)}function mf(){if(typeof window>`u`)return`eco`;let e=new URLSearchParams(window.location.search).get(`quality`);if(e===`eco`||e===`ultra`)return e;let t=typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,n=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent),r=navigator.maxTouchPoints>1&&window.innerWidth<1024;return t||n||r?`eco`:`ultra`}function hf(e,t){let n=pf(),r=new ne({canvas:e,powerPreference:t===`ultra`?`high-performance`:`default`,antialias:t===`eco`&&n<=1.25,alpha:!1,depth:!0,stencil:!1,preserveDrawingBuffer:!1});r.outputColorSpace=m,r.toneMapping=6,r.toneMappingExposure=of,r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0,r.info.autoReset=!1;let i=r.getContext(),a=i.getParameter(i.MAX_RENDERBUFFER_SIZE)||0,s=!!r.extensions.get(`EXT_color_buffer_half_float`),l=a>=4096&&s,u=t===`ultra`&&l?`ultra`:`eco`,d=new c,f=Math.max(1,e.clientWidth||window.innerWidth||1),p=Math.max(1,e.clientHeight||window.innerHeight||1),h=new o(34,f/p,.25,420),g=new B;typeof document<`u`&&g.connect(document);let _=null,v=null,y=0,b=Math.min(n,ff(u)),x=!0,S=!1,C=!1,w=!1,T=!1,E=performance.now(),D=performance.now(),O=0,k=60,A=0,j=0,M=0,N=null,P={dt:0,elapsed:0,frameMs:16.67,isIdle:!1,tier:u};function F(){_&&=(_.dispose(),null);let e=new re(r),t=new G;_=e.fromScene(t,.04),d.environment=_.texture,d.environmentIntensity=sf,t.dispose(),e.dispose()}function I(){v&&=(v.dispose(),null)}function ee(){h.aspect=f/p,h.updateProjectionMatrix(),r.setPixelRatio(b),v?v.setSize(f,p,!1):r.setSize(f,p,!1)}async function L(e){let{createDesktopComposer:t}=await ce(async()=>{let{createDesktopComposer:e}=await import(`./postprocessingVendor-BmR-Xy88.js`);return{createDesktopComposer:e}},__vite__mapDeps([0]));C||S||e!==y||(I(),v=t(r,d,h),r.toneMapping=0,r.toneMappingExposure=of,ee())}function R(){E=performance.now(),O=0,T=!1}function z(){x=!0,r.shadowMap.needsUpdate=!0}function V(e=0){C||S||(x&&=(r.shadowMap.needsUpdate=!0,!1),r.info.reset(),v?v.render(e):r.render(d,h),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0)}function H(e){if(C||S||typeof document<`u`&&document.hidden)return;g.update(e);let t=Math.min(Math.max(g.getDelta(),0),.1),n=performance.now(),r=!w&&n-E>cf;T=r;let i=t;if(r){if((O+=t)<lf)return;O=Math.min(O-lf,lf*.5),i=Math.min(Math.max((n-D)/1e3,.004),.1)}D=n;let a=i*1e3,o=i>.001?Math.min(120,1/i):60;k+=(o-k)*.12,P.dt=i,P.elapsed=g.getElapsed(),P.frameMs=a,P.isIdle=r,P.tier=u,N&&N(P),V(i)}function U(){N=null,r.setAnimationLoop(null)}function te(e){e.preventDefault(),S=!0;try{I()}catch{v=null}}function W(){C||(S=!1,F(),ee(),u===`ultra`&&L(++y),z(),R())}return F(),ee(),e.addEventListener(`webglcontextlost`,te,!1),e.addEventListener(`webglcontextrestored`,W,!1),{renderer:r,scene:d,camera:h,timer:g,getQualityTier:()=>u,setQualityTier:async function(e){let t=e===`ultra`&&l?`ultra`:`eco`,n=++y;return u=t,b=Math.min(pf(),ff(t)),t===`ultra`?await L(n):(I(),r.toneMapping=6,r.toneMappingExposure=of,ee()),z(),R(),u},resize:function(e,t){f=Math.max(1,Math.round(e)),p=Math.max(1,Math.round(t));let n=ff(u);b=Math.max(1,Math.min(b,pf(),n)),ee()},setDpr:function(e){if(!Number.isFinite(e))return;let t=Math.min(pf(),ff(u)),n=Math.max(1,Math.min(e,t));Math.abs(n-b)<.01||(b=n,ee())},markActive:R,setBusy:function(e){w=e,e&&R()},markShadowDirty:z,prewarm:async function(e=d,t=h){C||S||u===`ultra`&&!v&&(await L(++y),C||S)||(await r.compileAsync(e,t),C||S||(r.shadowMap.needsUpdate=!0,x=!1,r.info.reset(),v&&e===d&&t===h?v.render(0):r.render(e,t),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0))},start:function(e){C||(N=e,u===`ultra`&&!v&&!S&&L(++y),R(),r.setAnimationLoop(H))},stop:U,renderOnce:V,getTelemetry:function(){return{calls:A,triangles:j,programs:M,fps:Math.round(k*10)/10,isIdle:T,tier:u,dpr:b}},dispose:function(){C||(C=!0,y+=1,U(),e.removeEventListener(`webglcontextlost`,te),e.removeEventListener(`webglcontextrestored`,W),I(),_&&=(_.dispose(),null),d.environment=null,g.disconnect(),g.dispose(),r.dispose())}}}var gf=Math.PI*2,_f=new P(0xf59e0b),ep=new P(3462041),tp=16,np=11.5;function rp(e){return e<0?0:e>1?1:e}function ip(e){let t=rp(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function ap(e){let t=1-rp(e);return 1-t*t*t}function op(e,t,n,r){let i=n*r,a=1/(1+i+.48*i*i+.235*i*i*i),o=e.value-t,s=(e.velocity+n*o)*r;return e.velocity=(e.velocity-n*s)*a,e.value=t+(o+s)*a,e.value}function sp(e,t,n,r){let i=e.pivots.get(n)??e.root.getObjectByName(n)??null,a=t.get(n);return{obj:i,amp:a?a.amplitude:r,px:i?i.position.x:0,py:i?i.position.y:0,pz:i?i.position.z:0,rx:i?i.rotation.x:0,ry:i?i.rotation.y:0,rz:i?i.rotation.z:0,sx:i?i.scale.x:1,sy:i?i.scale.y:1,sz:i?i.scale.z:1}}function cp(e,t){let n=new Set,r=e=>{e&&e.traverse(e=>{if(e.name!==`Emissive_1TP_Signal`)return;let t=e;if(!t.isMesh)return;let r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t&&t.isMeshStandardMaterial&&n.add(t)}})};r(t),n.size===0&&r(e.root);let i=e.emissiveMaterials.get(`Emissive_1TP_Signal`);i&&n.add(i);let a=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return a&&n.add(a),Array.from(n)}function lp(e,t,n){let r=new Map;for(let t=0;t<e.landmarks.length;t+=1){let n=e.landmarks[t].pivots;for(let e=0;e<n.length;e+=1)r.set(n[e].name,n[e])}for(let t=0;t<e.ambientPivots.length;t+=1){let n=e.ambientPivots[t];r.set(n.name,n)}let i=sp(t,r,`Pivot_HQ_GlassDoor`,1.35),a=sp(t,r,`Pivot_HQ_Beacon`,gf),o=sp(t,r,`Pivot_JP_ShishiOdoshi`,-.56),s=sp(t,r,`Pivot_IELTS_Louvers_L`,-.78),c=sp(t,r,`Pivot_IELTS_Louvers_R`,.78),l=sp(t,r,`Pivot_IELTS_Armillary`,gf),u=sp(t,r,`Pivot_1TP_SignalGantry`,1),d=sp(t,r,`Pivot_Workout_Skylight`,.49),f=sp(t,r,`Pivot_Workout_Dial`,-gf),p=sp(t,r,`Pivot_Pills_Vent_L`,.42),m=sp(t,r,`Pivot_Pills_Vent_R`,-.42),h=sp(t,r,`Pivot_Dock_Boat`,.06),g=cp(t,u.obj),_=new P,v=0,y={value:0,velocity:0},b=0,x={value:0,velocity:0},S=!1,C=0,w=0,T={value:0,velocity:0},E=0,D=0,O={value:0,velocity:0},k=!1,A=0,j=!0,M=0,N={value:0,velocity:0},F=0,I={value:0,velocity:0},ee={value:0,velocity:0},L=null,R=0,z=0,B=`idle`,V={value:0,velocity:0};return{trigger:function(e){switch(e){case`hq`:v=4.5,b+=a.amp;break;case`jp`:S=!0,C=0;break;case`ielts8`:w=5,D+=l.amp;break;case`1takepass`:k=!0,A=0,j=!0;break;case`workout`:M=4.5,L===null&&(F+=f.amp);break;case`pillsreminder`:z=5}},setWorkoutStretchProgress:function(e){if(e===null||!Number.isFinite(e)){L!==null&&(L=null,I.value=R,I.velocity=0,F=Math.round(R/gf)*gf);return}let t=rp(e);L===null&&(ee.value=R%gf,ee.velocity=0),L=t},setPillsBreathPhase:function(e){B=e},isSignalGreen:function(){return j},update:function(e,t,r,P){let H=e>0?Math.min(e,.05):.016;if(h.obj){let e=h.amp/.06,r=n?1-rp(n.uBlueprintMix.value):1,i=(typeof P==`number`?P:n?n.uTideOffset.value:0)*r,a=(.042*Math.sin(t*1.15)+.018*Math.sin(t*1.93+1.1))*e,o=.028*Math.sin(t*1.07+.4)+.012*Math.cos(t*1.85),s=.045*Math.sin(t*.89+1.7)+.016*Math.sin(t*1.62),c=.032*Math.sin(t*.41+.8);h.obj.position.set(h.px,h.py+.1+i+a,h.pz),h.obj.rotation.set(h.rx+o,h.ry+c,h.rz+s)}v>0&&(v=Math.max(0,v-H));let U=op(y,v>0?i.amp:0,7.2,H);i.obj&&i.obj.position.set(i.px+U,i.py,i.pz);let te=op(x,b,4.6,H);if(a.obj){let e=.3*Math.sin(t*.42)+.14*Math.sin(t*.91+.6);a.obj.rotation.set(a.rx,a.ry+e+te,a.rz)}let W=0;if(S){if((C+=H)>=1.45)S=!1,C=0;else if(C<.58)W=o.amp*function(e){let t=rp(e);return t*t}(C/.58);else if(C<.78)W=o.amp;else if(C<1.12)W=o.amp*(1-ap((C-.78)/.34));else{let e=(C-1.12)/.32999999999999985;W=Math.sin(e*Math.PI*2)*Math.exp(-e*4.5)*.055}}o.obj&&o.obj.rotation.set(o.rx,o.ry,o.rz+W),w>0&&(w=Math.max(0,w-H));let ne=op(T,+(w>0),6,H);s.obj&&s.obj.rotation.set(s.rx,s.ry+s.amp*ne,s.rz),c.obj&&c.obj.rotation.set(c.rx,c.ry+c.amp*ne,c.rz),E=(E+H*.2)%gf;let re=op(O,D,3.8,H);if(l.obj){let e=.028*Math.sin(t*.36);l.obj.rotation.set(l.rx+e,l.ry+E+re,l.rz)}let G=(t%tp+tp)%tp,K=0,ie=0;if(K=G<.38?ap(G/.38):G<11.12?1:G<np?1-ip((G-11.12)/.38):0,j=G<np,k){if((A+=H)>=4.6)k=!1,A=0;else{let e=A;if(e<.38)K=Math.max(K,ap(e/.38)),ie=Math.sin(e/.38*Math.PI),j=!0;else if(e<3.65)K=1,ie=.25+.15*Math.sin((e-.38)*6),j=!0;else{let t=1-ip((e-3.65)/.9499999999999997);K=Math.max(K,t),j=K>=.5}}}let q=r<.24||r>.76?1.15:.92;_.copy(_f).lerp(ep,K);let J=(1.65+K*1.15+ie*1.1)*q;for(let e=0;e<g.length;e+=1){let t=g[e];t.emissive.copy(_),t.color.copy(_),t.emissiveIntensity=J}u.obj&&(u.obj.position.set(u.px,u.py,u.pz),u.obj.rotation.set(u.rx,u.ry,u.rz)),M>0&&(M=Math.max(0,M-H));let ae=op(N,M>0?d.amp:0,6.8,H),oe;d.obj&&d.obj.rotation.set(d.rx+ae,d.ry,d.rz),R=oe=L===null?op(I,F,4.4,H):op(ee,f.amp*L,7.5,H),f.obj&&f.obj.rotation.set(f.rx,f.ry,f.rz+oe),z>0&&(z=Math.max(0,z-H));let Y=0,X=5.8;z>0?(Y=1,X=5.8):B===`inhale`?(Y=1,X=2.2):B===`hold`?(Y=1,X=4):B===`exhale`&&(Y=0,X=1.6);let Z=op(V,Y,X,H);p.obj&&p.obj.rotation.set(p.rx,p.ry,p.rz+p.amp*Z),m.obj&&m.obj.rotation.set(m.rx,m.ry,m.rz+m.amp*Z)}}}var up=[{phase:0,keyColor:new P(`#7ca3cf`),keyIntensity:.52,elevDeg:38,azimDeg:215,hemiSky:new P(`#192c4a`),hemiGround:new P(`#09101a`),hemiIntensity:.11,hearthIntensity:7.4,fogColor:new P(`#0e192a`),fogDensity:.0086,envIntensity:.11,emissiveScale:2.75,haloOpacity:.52},{phase:.165,keyColor:new P(`#80a6d2`),keyIntensity:.55,elevDeg:28,azimDeg:185,hemiSky:new P(`#1d3252`),hemiGround:new P(`#0b121e`),hemiIntensity:.12,hearthIntensity:7,fogColor:new P(`#132136`),fogDensity:.0085,envIntensity:.12,emissiveScale:2.65,haloOpacity:.5},{phase:.22,keyColor:new P(`#ffd0a0`),keyIntensity:1.65,elevDeg:14,azimDeg:82,hemiSky:new P(`#d9b59d`),hemiGround:new P(`#2d2524`),hemiIntensity:.18,hearthIntensity:2.8,fogColor:new P(`#d6a17c`),fogDensity:.008,envIntensity:.36,emissiveScale:1.25,haloOpacity:.22},{phase:.5,keyColor:new P(`#fff7ea`),keyIntensity:2.22,elevDeg:58,azimDeg:38,hemiSky:new P(`#c8dff5`),hemiGround:new P(`#3c3a36`),hemiIntensity:.26,hearthIntensity:.35,fogColor:new P(`#bfd5e6`),fogDensity:.005,envIntensity:.58,emissiveScale:.25,haloOpacity:0},{phase:.76,keyColor:new P(`#ffa659`),keyIntensity:2.25,elevDeg:14,azimDeg:285,hemiSky:new P(`#e3a273`),hemiGround:new P(`#2c211d`),hemiIntensity:.2,hearthIntensity:3.6,fogColor:new P(`#dc8e56`),fogDensity:.0072,envIntensity:.42,emissiveScale:1.55,haloOpacity:.28},{phase:.86,keyColor:new P(`#7ca3d4`),keyIntensity:.68,elevDeg:20,azimDeg:235,hemiSky:new P(`#2a456b`),hemiGround:new P(`#111620`),hemiIntensity:.14,hearthIntensity:6.2,fogColor:new P(`#233a59`),fogDensity:.008,envIntensity:.18,emissiveScale:2.38,haloOpacity:.46}],dp=[{pos:[-1.94,3.29,.35],scale:1.55,hex:0xffb969},{pos:[.4,4.35,.15],scale:1.9,hex:0xffb969},{pos:[2.2,6.11,-.8],scale:.9,hex:3462041},{pos:[-7.81,2.8,-1.25],scale:1.85,hex:0xffb969},{pos:[-7.6,2.35,.28],scale:1.05,hex:0xffb969},{pos:[-3.8,6.1,-6.4],scale:1.75,hex:0xffb969},{pos:[-3.8,8.95,-6.4],scale:1.3,hex:0xffd08a},{pos:[7.8,2.46,-2.58],scale:1.45,hex:0xffb969},{pos:[8.6,4.07,-2.61],scale:.95,hex:3462041},{pos:[6.8,2.15,4.9],scale:1.55,hex:0xffb969},{pos:[-6.4,2.44,4.44],scale:1.65,hex:0xffb969},{pos:[.15,1.85,4.45],scale:1.25,hex:0xffb969},{pos:[-.22,2.11,3.35],scale:.95,hex:0xffb969},{pos:[3.18,.37,10.6],scale:.85,hex:0xffb969}],fp=34,pp=1e3/15,mp=Math.PI/180,hp=new P(`#0C2340`),gp=new P(`#a8c0ff`);function _p(){if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255, 255, 255, 0.78)`),n.addColorStop(.28,`rgba(255, 232, 198, 0.34)`),n.addColorStop(.62,`rgba(255, 196, 130, 0.08)`),n.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new D(e);return r.colorSpace=m,r.needsUpdate=!0,r}}let e=new Uint8Array([255,255,255,255]),t=new r(e,1,1);return t.needsUpdate=!0,t}function em(){let e=new M(1,1),t=_p(),n=new F({map:t,color:0xffffff,transparent:!0,opacity:.4,blending:2,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1});n.customProgramCacheKey=()=>`cp-halo-billboard-v1`,n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`vec4 haloCenter = vec4( 0.0, 0.0, 0.0, 1.0 );
      float haloScale = 1.0;
      #ifdef USE_INSTANCING
        haloCenter = instanceMatrix * haloCenter;
        haloScale = length( instanceMatrix[0].xyz );
      #endif
      vec4 mvPosition = modelViewMatrix * haloCenter;
      mvPosition.xy += transformed.xy * haloScale;
      gl_Position = projectionMatrix * mvPosition;`)};let r=new x(e,n,dp.length);r.name=`SinglePass_Glow_Halos`,r.castShadow=!1,r.receiveShadow=!1,r.frustumCulled=!1,r.renderOrder=3;let i=new k,a=new H,o=new y,s=new H,c=new P;for(let e=0;e<dp.length;e+=1){let t=dp[e];a.set(t.pos[0],t.pos[1],t.pos[2]),s.setScalar(t.scale),i.compose(a,o,s),r.setMatrixAt(e,i),c.setHex(t.hex),r.setColorAt(e,c)}return r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),r.updateMatrix(),r.matrixAutoUpdate=!1,{mesh:r,material:n,texture:t}}function tm(e){return e>0?e>=1?1:e:0}function nm(n,r,i){let o=new a(`#84a9d9`,.85);o.name=`Key_Celestial_Light`,o.castShadow=!0,o.shadow.mapSize.setScalar(r===`ultra`?2048:1024),o.shadow.camera.left=-20,o.shadow.camera.right=20,o.shadow.camera.top=20,o.shadow.camera.bottom=-20,o.shadow.camera.near=4,o.shadow.camera.far=72,o.shadow.camera.updateProjectionMatrix(),o.shadow.normalBias=.025,o.shadow.bias=-2e-4,o.shadow.radius=r===`ultra`?2.4:1.9,o.shadow.intensity=.72,o.target.position.set(0,1.5,0),n.add(o),n.add(o.target);let s=new t(`#35527a`,`#171c26`,.18);s.name=`Ambient_Hemi_Light`,n.add(s);let c=new e(`#ffb463`,4.6,13,2);c.name=`HQ_Hearth_PointLight`,c.castShadow=!1,c.position.set(.4,3.55,.2),n.add(c);let l=new v(`#1b2d47`,.0085);n.fog=l;let{mesh:u,material:d,texture:f}=em();u.visible=r===`eco`,n.add(u);let p=[],m=new H(0,1,0),h=new H,g=new P(`#233a59`),_=new P(`#7ca3d4`),y=.68,b=.14,x=.008,S=.46,C=i?tm(i.uBlueprintMix.value):0,w=i?i.uBlueprintMix.value:0,T=0,E=-1,D=r,O=1.88,k=-1,A=-1/0;function j(e=!1){let t=i&&i.uBlueprintMix.value!==w?tm(i.uBlueprintMix.value):C,n=tm(T),r=n<=.002||t>=.2?0:n*tm(1-t/.2);!e&&Math.abs(r-E)<1e-5||(E=r,r<=0?(o.intensity=y,o.color.copy(_),s.intensity=b):(o.intensity=y+Math.min(r*.22,.26),o.color.copy(_).lerp(gp,r*.52),s.intensity=b+r*.08))}function M(e){let t=tm(e);C=t,i&&(w=i.uBlueprintMix.value),l.color.copy(g),t>1e-4&&l.color.lerp(hp,t),l.density=x*(1-.45*t);let n=S*(1-.75*t);d.opacity=n,u.visible=D===`eco`&&n>.02}function N(e){if(!(Math.abs(e-k)<1e-4)){k=e;for(let t=0;t<p.length;t+=1){let n=p[t];n.emissiveIntensity=n.name===`Mat_Emissive_Signal`?Math.max(.45,e*.88):e}}}function F(e,t,r,a,l){let u=(e%1+1)%1,d=up.length,f=d-1,p=0;for(let e=0;e<d;e+=1)u>=up[e].phase&&(f=e,p=(e+1)%d);let v=up[f],w=up[p],T=p===0?1-v.phase+w.phase:w.phase-v.phase,E=u>=v.phase?u-v.phase:1-v.phase+u,k=function(e){let t=tm(e);return t*t*(3-2*t)}(T>1e-5?E/T:0);r!==D&&(D=r,o.shadow.mapSize.setScalar(r===`ultra`?2048:1024),o.shadow.radius=r===`ultra`?2.4:1.9,o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null),a(),A=performance.now());let P=(v.elevDeg+(w.elevDeg-v.elevDeg)*k)*mp,F=function(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}(v.azimDeg,w.azimDeg,k)*mp,I=Math.cos(P);h.set(Math.sin(F)*I,Math.sin(P),Math.cos(F)*I),o.position.set(h.x*fp,h.y*fp+1.5,h.z*fp),_.lerpColors(v.keyColor,w.keyColor,k),y=v.keyIntensity+(w.keyIntensity-v.keyIntensity)*k,s.color.lerpColors(v.hemiSky,w.hemiSky,k),s.groundColor.lerpColors(v.hemiGround,w.hemiGround,k),b=v.hemiIntensity+(w.hemiIntensity-v.hemiIntensity)*k,c.intensity=v.hearthIntensity+(w.hearthIntensity-v.hearthIntensity)*k;let ee=t<0?0:t>1?1:t;if(g.lerpColors(v.fogColor,w.fogColor,k),x=v.fogDensity+(w.fogDensity-v.fogDensity)*k+ee*.0085,n.environmentIntensity=v.envIntensity+(w.envIntensity-v.envIntensity)*k,O=v.emissiveScale+(w.emissiveScale-v.emissiveScale)*k,N(O),S=v.haloOpacity+(w.haloOpacity-v.haloOpacity)*k,M(l===void 0?i?i.uBlueprintMix.value:C:l),j(!0),m.dot(h)<.99995){let e=performance.now();e-A>=pp&&(m.copy(h),A=e,a())}}return F(.86,0,r,()=>{}),{sunLight:o,hemiLight:s,hearthLight:c,fog:l,glowHalos:u,setEmissiveMaterials:function(e){p.length=0;let t=new Set,n=e instanceof Map?e.values():e;for(let e of n)t.has(e)||(t.add(e),p.push(e));k=-1,N(O)},setBlueprintMix:function(e){let t=tm(e);Math.abs(t-C)<1e-4||(M(t),j(!1))},setLightningFlash:function(e){T=tm(e),j(!1)},getEmissiveScale:()=>O,update:F,dispose:function(){o.removeFromParent(),o.target.removeFromParent(),s.removeFromParent(),c.removeFromParent(),u.removeFromParent(),o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null),u.geometry.dispose(),f.dispose(),d.dispose(),p.length=0}}}var rm=384,im=192,am=192,om=384,sm=192,cm=1/1.5,lm=3.49,um=Math.PI*2,dm=16,fm=`#0F141A`,pm=`#141C26`,mm=`#1B2533`,hm=`rgba(148, 163, 184, 0.22)`,gm=`rgba(148, 163, 184, 0.08)`,_m=`#F1F5F9`,eh=`#94A3B8`,th=`#64748B`,nh=`#F59E0B`,rh=`#FCD34D`,ih=`#34D399`,ah=`#38BDF8`,oh=[`CTR`,`TST`,`CWB`,`KTN`],sh=[180,140,160,120],ch=[`SPRING`,`SUMMER`,`AUTUMN`,`WINTER`],lh=[`#F9A8D4`,`#34D399`,`#F59E0B`,`#93C5FD`],uh=Array.from({length:60},(e,t)=>t<10?`0${t}`:`${t}`),dh=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,fh=`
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
`;function ph(e,t){let n=new d({name:t<.25?`Mat_Screen_HQ_Left`:`Mat_Screen_HQ_Right`,side:0,transparent:!1,depthWrite:!0,fog:!1,toneMapped:!0,uniforms:{uMap:{value:e},uHalf:{value:t},uBrightness:{value:1.04}},vertexShader:dh,fragmentShader:fh});return n.customProgramCacheKey=()=>`cp-screen-v2`,n}function mh(){let e=new Uint8Array([15,20,26,255,15,20,26,255]),t=new r(e,2,1,u);return t.flipY=!1,t.colorSpace=m,t.minFilter=U,t.magFilter=U,t.wrapS=R,t.wrapT=R,t.needsUpdate=!0,t}function hh(e){return e<0?0:e>1?1:e}function gh(e,t){let n=e.weatherCode;return n>=95&&n<=99?`storm`:e.rainWeight>=.25||n>=51&&n<=67||n>=80&&n<=82?`rain`:e.mistWeight>=.4||n===45||n===48?`mist`:n===2||n===3?`cloud`:(e.source===`fallback`?t>=.22&&t<=.78:e.isDay)?`sun`:`moon`}function _h(e,t){if(e.labelEn&&e.source!==`fallback`)return e.labelEn.toUpperCase();switch(t){case`sun`:return`CLEAR`;case`moon`:return`CLEAR NIGHT`;case`cloud`:return`CLOUDY`;case`mist`:return`MIST`;case`rain`:return`RAIN`;case`storm`:return`STORM`}}function eg(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function tg(e,t,n,r,i){e.fillStyle=i,e.beginPath();let a=6.5*r,o=8.2*r,s=6.2*r;e.moveTo(t-8*r+a,n+2*r),e.arc(t-8*r,n+2*r,a,0,um),e.moveTo(t-+r+o,n-3*r),e.arc(t-+r,n-3*r,o,0,um),e.moveTo(t+8*r+s,n+1*r),e.arc(t+8*r,n+1*r,s,0,um),e.fill(),e.fillRect(t-9*r,n+1*r,18*r,7.5*r)}function ng(e,t,n,r){if(e.save(),e.lineCap=`round`,e.lineJoin=`round`,r===`sun`){e.strokeStyle=rh,e.lineWidth=2.4;for(let r=0;r<8;r+=1){let i=r*um/8,a=Math.cos(i),o=Math.sin(i);e.beginPath(),e.moveTo(t+a*12,n+o*12),e.lineTo(t+a*17.5,n+o*17.5),e.stroke()}e.fillStyle=nh,e.beginPath(),e.arc(t,n,8.5,0,um),e.fill()}else if(r===`moon`)e.fillStyle=`#FDE68A`,e.beginPath(),e.arc(t-1,n,11,0,um),e.fill(),e.fillStyle=pm,e.beginPath(),e.arc(t+4.8,n-2.8,9.2,0,um),e.fill(),e.fillStyle=`#FDE68A`,e.fillRect(t+9.5,n-8.5,2.6,2.6),e.fillRect(t+12.5,n+3.5,2,2);else if(r===`cloud`)tg(e,t,n+1,1.05,`#CBD5E1`);else if(r===`mist`)tg(e,t,n-5,.8,`#94A3B8`),e.strokeStyle=`#CBD5E1`,e.lineWidth=2.4,e.beginPath(),e.moveTo(t-14,n+6),e.lineTo(t+12,n+6),e.moveTo(t-10,n+11.5),e.lineTo(t+15,n+11.5),e.moveTo(t-13,n+17),e.lineTo(t+6,n+17),e.stroke();else if(r===`rain`){tg(e,t,n-5,.92,`#94A3B8`),e.strokeStyle=ah,e.lineWidth=2.4;for(let r=-1;r<=1;r+=1){let i=t+r*7.5;e.beginPath(),e.moveTo(i+1.5,n+6),e.lineTo(i-2.5,n+15.5),e.stroke()}}else tg(e,t,n-6,.92,`#94A3B8`),e.strokeStyle=rh,e.lineWidth=2.6,e.beginPath(),e.moveTo(t+1,n+3),e.lineTo(t-4,n+10.5),e.lineTo(t+1.5,n+10.5),e.lineTo(t-2.5,n+18),e.stroke(),e.strokeStyle=ah,e.lineWidth=2,e.beginPath(),e.moveTo(t-10,n+7),e.lineTo(t-12.5,n+14),e.moveTo(t+10,n+7),e.lineTo(t+7.5,n+14),e.stroke();e.restore()}function rg(e,t,n,r,i,a,o,s){e.save(),e.beginPath(),e.rect(0,0,am,im),e.clip(),e.scale(.5,1),e.fillStyle=fm,e.fillRect(0,0,om,sm),e.strokeStyle=gm,e.lineWidth=1;for(let t=64;t<om;t+=64)e.beginPath(),e.moveTo(t,38),e.lineTo(t,184),e.stroke();eg(e,6,6,372,180,7),e.strokeStyle=hm,e.lineWidth=1.4,e.stroke();let c=!(o&1);e.fillStyle=c?ih:`#10B981`,e.beginPath(),e.arc(22,23,4.2,0,um),e.fill(),e.font=`700 15px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=_m,e.fillText(`CHILLPARK // HK`,34,24);let l=Math.floor(Date.now()/6e4)+480,u=(Math.floor(l/60)%24+24)%24,d=(l%60+60)%60,f=c?`:`:` `;e.textAlign=`right`,e.fillStyle=rh,e.fillText(`${uh[u]}${f}${uh[d]} HKT`,366,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke();let p=.14*Math.sin((i-.32)*um),m=0,h=0;for(let e=0;e<4;e+=1){let t=e===0?.44:e===1?.62:e===2?.36:.74,r=.11*Math.sin(a*(.28+e*.09)+e*1.9)+.05*Math.cos(a*(.61+e*.11)+e*.7),i=hh(t-p+r);n[e]=i,h+=i*.25,m+=Math.round(i*sh[e])}if(s){let e=r.length;for(let t=0;t<e-1;t+=1)r[t]=r[t+1];r[e-1]=h}e.font=`700 12px ui-monospace, SFMono-Regular, Menlo, monospace`;for(let t=0;t<4;t+=1){let r=52+t*16,i=n[t],a=i>=.42?ih:nh;e.textAlign=`left`,e.fillStyle=eh,e.fillText(oh[t],18,r),eg(e,62,r-4.5,248,9,3),e.fillStyle=mm,e.fill();let o=Math.max(8,248*i);eg(e,62,r-4.5,o,9,3),e.fillStyle=a,e.fill(),e.fillStyle=_m,e.fillRect(62+o-3,r-4.5,2.5,9),e.textAlign=`right`,e.fillStyle=a,e.fillText(`${Math.round(i*100)}%`,366,r)}eg(e,16,114,352,64,6),e.fillStyle=pm,e.fill(),e.strokeStyle=hm,e.lineWidth=1,e.stroke(),e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=th,e.fillText(`LIVE BAY TREND`,26,127),e.textAlign=`right`,e.fillStyle=ih,e.fillText(`${m} BAYS OPEN`,358,127),e.strokeStyle=gm,e.lineWidth=1,e.beginPath(),e.moveTo(26,153.5),e.lineTo(358,153.5),e.stroke();let g=r.length,_=332/(g-1);e.beginPath();for(let t=0;t<g;t+=1){let n=26+t*_,i=171-hh(r[t])*35;t===0?e.moveTo(n,i):e.lineTo(n,i)}e.lineTo(358,171),e.lineTo(26,171),e.closePath(),e.fillStyle=t??`rgba(245, 158, 11, 0.22)`,e.fill(),e.beginPath();let v=26,y=171;for(let t=0;t<g;t+=1)v=26+t*_,y=171-hh(r[t])*35,t===0?e.moveTo(v,y):e.lineTo(v,y);e.strokeStyle=nh,e.lineWidth=2.4,e.lineJoin=`round`,e.stroke(),e.fillStyle=`rgba(52, 211, 153, 0.35)`,e.beginPath(),e.arc(v,y,5.5,0,um),e.fill(),e.fillStyle=ih,e.beginPath(),e.arc(v,y,3,0,um),e.fill(),e.restore()}function ig(e,t,n,r,i,a,o,s,c,l){e.save(),e.beginPath(),e.rect(am,0,am,im),e.clip(),e.translate(am,0),e.scale(.5,1),e.fillStyle=fm,e.fillRect(0,0,om,sm),eg(e,6,6,372,180,7),e.strokeStyle=hm,e.lineWidth=1.4,e.stroke(),e.fillStyle=nh,e.beginPath(),e.arc(22,23,3.8,0,um),e.fill(),e.font=`700 14px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=_m,e.fillText(`OBSERVATORY`,34,24);let u=ch[i]??`SPRING`,d=lh[i]??ih;eg(e,278,13,88,20,4),e.fillStyle=pm,e.fill(),e.strokeStyle=d,e.lineWidth=1.2,e.stroke(),e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`center`,e.fillStyle=d,e.fillText(u,322,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke(),eg(e,16,46,214,62,6),e.fillStyle=pm,e.fill(),e.strokeStyle=hm,e.lineWidth=1,e.stroke();let f=gh(r,c);ng(e,48,77,f);let p=r.tempC===null?`--°C`:`${Math.round(r.tempC)}°C`;e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=_m,e.fillText(p,80,68);let m=_h(r,f);e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=f===`rain`||f===`storm`?ah:rh,e.fillText(m,80,91),e.font=`600 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`right`,e.fillStyle=th,e.fillText(`${Math.round(r.windKmh)} KM/H`,220,91),eg(e,238,46,130,62,6),e.fillStyle=pm,e.fill(),e.strokeStyle=hm,e.lineWidth=1,e.stroke();let h=Math.max(0,Math.min(dm,Math.round(a))),g=h>=dm;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=eh,e.fillText(`CODEX`,250,60),e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=g?ih:rh,e.fillText(`${h}/${dm}`,250,81),eg(e,250,96,106,5,2.5),e.fillStyle=mm,e.fill(),h>0&&(eg(e,250,96,Math.max(6,106*h/dm),5,2.5),e.fillStyle=g?ih:nh,e.fill()),eg(e,16,114,352,64,6),e.fillStyle=pm,e.fill(),e.strokeStyle=hm,e.lineWidth=1,e.stroke();let _=o!==null,v=o===`hearth`?`AUDIO // HEARTH`:o===`rain`?`AUDIO // RAIN`:o===`lofi`?`AUDIO // LO-FI`:`AUDIO // STANDBY`,y=o===`hearth`?nh:o===`rain`?ah:o===`lofi`?ih:th;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=y,e.fillText(v,26,127);let b=_||s>.35;e.textAlign=`right`,e.fillStyle=b?rh:th,e.fillText(b?`33.3 RPM`:`0.0 RPM`,358,127);let x=4.6;for(let r=0;r<8;r+=1){let i=.08;if(_){let e=2.3+r*.78,t=4.1+(7-r)*.55,n=o===`hearth`?.92-r*.06:o===`rain`?.62+.28*Math.sin(r/7*Math.PI):.85-Math.abs(r-2.5)*.07;i=hh(.18+(.5+.34*Math.sin(l*e+r*1.37)+.22*Math.cos(l*t-r*.91))*n*.82)}let a=t[r],s=a+(i-a)*(_?.72:.55);t[r]=s,n[r]=s>n[r]?s:Math.max(s,n[r]-.12);let c=26+r*42.5,u=_?Math.max(1,Math.round(s*5)):0;for(let t=0;t<5;t+=1){let n=171-(t+1)*x-t*2;e.fillStyle=t<u?t>=4?rh:t>=2?y:ih:t===0&&!_?`#243244`:mm,e.fillRect(c,n,34,x)}if(_&&n[r]>.15){let t=171-hh(n[r])*33;e.fillStyle=_m,e.fillRect(c,Math.max(136,t-2),34,2)}}e.restore()}function ag(e,t,n){e&&e.traverse(e=>{e instanceof z&&(n.push({mesh:e,original:e.material}),e.material=t,e.castShadow=!1,e.receiveShadow=!1)})}var og={source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴`,labelEn:`Clear`,updatedAt:0};function sg(e,t){let n=null,r,i=null;if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=rm,e.height=im;let t=e.getContext(`2d`);if(t){n=t;let a=new D(e);a.flipY=!1,a.colorSpace=m,a.generateMipmaps=!1,a.minFilter=U,a.magFilter=U,a.wrapS=R,a.wrapT=R,r=a,(i=n.createLinearGradient(0,136,0,171)).addColorStop(0,`rgba(245, 158, 11, 0.34)`),i.addColorStop(1,`rgba(245, 158, 11, 0.02)`)}else r=mh()}else r=mh();let a=ph(r,0),o=ph(r,.5),s=[],c=e.getObjectByName(`Screen_HQ_Left`)??t.root.getObjectByName(`Screen_HQ_Left`)??null,l=e.getObjectByName(`Screen_HQ_Right`)??t.root.getObjectByName(`Screen_HQ_Right`)??null;ag(c,a,s),ag(l,o,s);let u=t.pivots.get(`Pivot_HQ_Vinyl`)??e.getObjectByName(`Pivot_HQ_Vinyl`)??t.root.getObjectByName(`Pivot_HQ_Vinyl`)??null;u&&(u.matrixAutoUpdate=!0);let d=u?u.rotation.y:0,f=new Float32Array(4),p=new Float32Array(20);for(let e=0;e<p.length;e+=1)p[e]=.5+.09*Math.sin(e*.45);let h=new Float32Array(8),g=new Float32Array(8);n&&(rg(n,i,f,p,.86,0,0,!1),ig(n,h,g,og,0,0,null,0,.86,0),r.needsUpdate=!0);let _=!1,v=!1,y=0,b=0,x=null,S=null,C=-1,w=-99999,T=-1,E=!0,O=-1,k=-1,A=-1,j=0,M=0,N=0,P=!1;return{update:function(e,t,s,c){if(_)return;let l=e>0?e<.1?e:.1:0,m=s.musicMood??null,D=m===`hearth`||m===`rain`||m===`lofi`;P=D;let F=s.reducedMotion?0:l;if(F>0){N>.002?N*=Math.exp(-1.9*F):N=0;let e=(D?lm:0)+N,t=e>j?N>.4?6.5:2.8:1.65;j+=(e-j)*(1-Math.exp(-t*F)),!D&&N===0&&j<.004&&(j=0),u&&j>0&&(M=(M+j*F)%um,u.rotation.y=d-M)}let I=Math.sin((s.timePhase-.25)*um),ee=.96+.22*(I>0?I:0);if(a.uniforms.uBrightness.value=ee,o.uniforms.uBrightness.value=ee,!n)return;let L=s.weather,R=L.tempC===null?-9999:Math.round(L.tempC*10),z=function(e){let t=Number.isFinite(e.targetSeason)?e.targetSeason:Math.round(e.season);return(Math.round(t)%4+4)%4}(s),B=(Math.round(s.season)%4+4)%4,V=s.discoveredIds?s.discoveredIds.length:0,H=!v||m!==x||L!==S||L.weatherCode!==C||R!==w||L.updatedAt!==T||L.isDay!==E||z!==O||B!==k||V!==A,U=!1,te=!1;H?(U=!0,te=!v,y=0):c||(y+=l)>=cm&&(U=!0,te=!s.reducedMotion,(y-=cm)>=cm&&(y=0)),U&&(v=!0,x=m,S=L,C=L.weatherCode,w=R,T=L.updatedAt,E=L.isDay,O=z,k=B,A=V,te&&(b=b+1&65535),rg(n,i,f,p,s.timePhase,t,b,te),ig(n,h,g,L,z,V,m,j,s.timePhase,t),r.needsUpdate=!0)},triggerVinylNudge:function(){_||(N=P?1.85:lm)},dispose:function(){if(!_){_=!0;for(let e=0;e<s.length;e+=1){let t=s[e];t.mesh.material=t.original}s.length=0,a.dispose(),o.dispose(),r.dispose(),n=null,i=null}}}}var cg=210,lg=96,ug=160,dg=72,fg=108,pg=54,mg=-2.03,hg=6.08,gg=.35;function _g(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function e_(e){return e<0?0:e>1?1:e}function t_(e,t,n){let r=e_((n-e)/(t-e));return r*r*(3-2*r)}var n_=`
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
`,r_=`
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
`,i_=`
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
    float isSanctuary = 1.0 - step(0.50, aSeed.w);
    float wanderXZ = mix(0.92, 0.48, isSanctuary);
    float wanderY = mix(0.38, 0.24, isSanctuary);
    float wander2 = mix(0.42, 0.22, isSanctuary);
    float t = uTime * (0.55 + speed * 0.55);
    float p6 = phase * 6.283185;
    worldCenter = aHomePos + vec3(
      sin(t + p6) * wanderXZ + cos(t * 0.47 + p6 * 1.7) * wander2,
      sin(t * 1.33 + p6 * 2.1) * wanderY,
      cos(t * 0.89 + p6 * 1.3) * wanderXZ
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
`,a_=`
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

  vec3 fireflyCol = mix(vec3(0.95, 0.88, 0.24), vec3(1.90, 1.72, 0.82), core);
  vec3 emberCol = mix(vec3(1.35, 0.42, 0.10), vec3(1.95, 1.08, 0.36), core);
  vec3 col = mix(fireflyCol, emberCol, vIsEmber) * intensity;

  gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,o_=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec3 uVaporWeights;
uniform float uBlueprintMix;
uniform float uTideOffset;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vKind;
varying float vLife;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float kind = aSeed.w < 0.34 ? 0.0 : (aSeed.w < 0.66 ? 1.0 : (aSeed.w < 0.86 ? 2.0 : 3.0));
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
  } else if (kind < 2.5) {
    float mistGain = uVaporWeights.y;
    float angle = atan(aHomePos.z, aHomePos.x) + uTime * (0.018 + speed * 0.016) * (aSeed.w > 0.76 ? 1.0 : -1.0);
    float radius = length(aHomePos.xz) + sin(uTime * 0.22 + phase * 6.283185) * 0.65;
    float bobY = sin(uTime * 0.35 + phase * 9.0) * 0.18;
    worldCenter = vec3(cos(angle) * radius, aHomePos.y + bobY, sin(angle) * radius);

    float breath = 0.88 + 0.18 * sin(uTime * 0.32 + phase * 6.283185);
    float mistVisible = step(0.004, mistGain);
    sizeXY = vec2(scale * 3.8 * breath, scale * 1.45 * breath) * mistVisible;
    vAlpha = clamp(0.24 * mistGain * (0.72 + 0.28 * sin(uTime * 0.4 + phase * 11.0)), 0.0, 0.42);
  } else {
    float life = fract(phase + uTime * (0.34 + speed * 0.22));
    vLife = life;
    float spread = pow(max(life, 0.0001), 0.72);
    float ang = (phase - 0.5) * 3.14159265 + sin(uTime * 1.4 + phase * 12.0) * 0.35;
    vec2 sprayXZ = vec2(-0.35 - 0.95 * spread, sin(ang) * (0.28 + 0.62 * spread)) + uWindDir * (life * 0.35);
    float arcY = max(0.0, sin(life * 2.35) * (0.72 + speed * 0.35) + life * 0.22);
    worldCenter = aHomePos + vec3(sprayXZ.x, arcY + uTideOffset * (1.0 - uBlueprintMix), sprayXZ.y);

    float sz = scale * mix(0.28, 1.05, spread) * mix(1.0, 0.68, uBlueprintMix);
    sizeXY = vec2(sz * 1.15, sz * 0.92);
    vAlpha = clamp(
      smoothstep(0.0, 0.14, life) * (1.0 - smoothstep(0.32, 1.0, life)) *
      (0.38 + 0.12 * clamp(uVaporWeights.x, 0.0, 1.5)),
      0.0,
      0.52
    );
  }

  vec3 offset = camRight * (position.x * sizeXY.x) + camUp * (position.y * sizeXY.y);
  vec4 wp = modelMatrix * vec4(worldCenter + offset, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,s_=`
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
varying vec3 vWorldPos;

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
  } else if (vKind < 2.5) {
    col = mix(uHorizonColor * 0.92, uSkyMid * 0.85 + vec3(0.12), 0.35);
    alpha *= smoothstep(2.8, 6.2, length(cameraPosition - vWorldPos));
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.38, 0.70, 0.96), uBlueprintMix * 0.85);
      alpha *= (1.0 - uBlueprintMix * 0.65);
    }
  } else {
    float splashSoft = pow(max(1.0 - smoothstep(0.0, wisp * 0.96, r), 1e-5), 2.6) * (1.0 - 0.25 * r);
    alpha = splashSoft * vAlpha * 0.82;
    vec3 nightSplash = mix(uSkyMid * 0.62 + vec3(0.22, 0.30, 0.36), uNightWarmTint * 0.55, 0.22);
    vec3 baseSplash = mix(nightSplash, vec3(0.94, 0.97, 0.99), dayMix);
    col = mix(baseSplash, uHorizonColor * 1.08, 0.35);
    if (uBlueprintMix > 0.001) {
      col = mix(col, vec3(0.42, 0.84, 1.0), uBlueprintMix);
      alpha *= mix(1.0, 0.60, uBlueprintMix);
    }
  }
  if (alpha < 0.006) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function c_(e,t,n,r,i,a){let o=new M(1,1);o.setAttribute(`aHomePos`,new l(r,3)),o.setAttribute(`aSeed`,new l(i,4));let s=new x(o,a,t);s.name=e,s.count=n,s.frustumCulled=!1,s.renderOrder=e===`CP_Night_Glow`?12:10;let c=new k;for(let e=0;e<t;e+=1)s.setMatrixAt(e,c);return s.instanceMatrix.needsUpdate=!0,s}function l_(e,t,n){let r=_g(20261220),i=new b;i.name=`CP_Particle_Pools`;let a=e.landmarks.find(e=>e.id===`jp`),o=e.landmarks.find(e=>e.id===`hq`),s=e.landmarks.find(e=>e.id===`pillsreminder`),c=a?a.threePos[0]:-7.6,l=a?a.threePos[1]+.35:2,u=a?a.threePos[2]:-2.2,f=new Float32Array(630),p=new Float32Array(840);for(let e=0;e<cg;e+=1){f[e*3]=(r()*2-1)*11.5,f[e*3+1]=.5+r()*10.5,f[e*3+2]=(r()*2-1)*9.5;let t=e*.61803398875%1;p[e*4]=r(),p[e*4+1]=.45+r()*.95,p[e*4+2]=.72+r()*.68,p[e*4+3]=t}let m=new d({vertexShader:n_,fragmentShader:r_,uniforms:{uTime:t.uTime,uSeasonWeights:t.uSeasonWeights,uWeather:t.uWeather,uWindDir:t.uWindDir,uEnvWeights:t.uEnvWeights,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uBlueprintMix:t.uBlueprintMix},transparent:!0,depthWrite:!1,blending:1,side:2}),h=c_(`CP_Seasonal_Drifters`,cg,n?lg:cg,f,p,m),g=new Float32Array(480),_=new Float32Array(640),v=[o?[o.threePos[0],o.threePos[1]+.55,o.threePos[2]]:[.4,3.1,.2],s?[s.threePos[0],s.threePos[1]+.85,s.threePos[2]]:[-6.4,1.6,4.8],[c-.8,l+.15,u+.6]],y=0;for(let e=0;e<ug;e+=1){let t=(e*.61803398875+.17)%1;if(t>=.72){let t=v[e%v.length];g[e*3]=t[0]+(r()*2-1)*1.45,g[e*3+1]=t[1]+r()*.45,g[e*3+2]=t[2]+(r()*2-1)*1.35}else{let n=y%10;if(y+=1,n<4)g[e*3]=-6.4+(r()*2-1)*1.95,g[e*3+1]=1+r()*1.1,g[e*3+2]=5.3+(r()*2-1)*1.25,t=t/.72*.48;else if(n<7)g[e*3]=-8.4+(r()*2-1)*2.15,g[e*3+1]=1.9+r()*1.35,g[e*3+2]=-1.1+(r()*2-1)*1.65,t=t/.72*.48;else{let n=r()*Math.PI*2,i=3.5+Math.sqrt(r())*8;g[e*3]=Math.cos(n)*i,g[e*3+1]=1.1+r()*2.6,g[e*3+2]=Math.sin(n)*i*.88,t=.5+t/.72*.21}}_[e*4]=r(),_[e*4+1]=.5+r()*.85,_[e*4+2]=.75+r()*.65,_[e*4+3]=t}let x={value:new L(0,0)},S=new d({vertexShader:i_,fragmentShader:a_,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uGlowWeights:x},transparent:!0,depthWrite:!1,blending:2,side:2}),C=c_(`CP_Night_Glow`,ug,n?dg:ug,g,_,S),w=new Float32Array(324),T=new Float32Array(432);for(let e=0;e<fg;e+=1){let t=e%3,n=e/3|0,i;if(t===0){i=r()*.32;let t=n%3!=0,a=t?c-1.05:c,o=t?u+.92:u;w[e*3]=a+(r()*2-1)*.85,w[e*3+1]=l+r()*.2,w[e*3+2]=o+(r()*2-1)*.68,T[e*4+2]=.85+r()*.65}else if(t===1)i=.36+r()*.28,w[e*3]=mg+(r()*2-1)*.13,w[e*3+1]=hg+(r()*2-1)*.03,w[e*3+2]=gg+(r()*2-1)*.13,T[e*4+2]=.82+r()*.56;else if(n%2==0){let t=n>>1;i=.88+r()*.11,w[e*3]=-14.32+(r()*2-1)*.28,w[e*3+1]=.08+r()*.1,w[e*3+2]=-.35+(r()*2-1)*.36,T[e*4+2]=.78+r()*.42,T[e*4]=t*.61803398875%1,T[e*4+1]=.45+r()*.85,T[e*4+3]=i;continue}else{i=.68+r()*.16;let t=n*.61803398875%1*Math.PI*2+r()*.25,a=12.6+r()*4.2,o=10.8+r()*3.8;w[e*3]=Math.cos(t)*a,w[e*3+1]=.35+r()*1.05,w[e*3+2]=Math.sin(t)*o,T[e*4+2]=.9+r()*.6}T[e*4]=t===1?(n*.61803398875+.13)%1:r(),T[e*4+1]=.45+r()*.85,T[e*4+3]=i}let E={value:new H(.65,.15,.62)},D=new d({vertexShader:o_,fragmentShader:s_,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uBlueprintMix:t.uBlueprintMix,uTideOffset:t.uTideOffset,uVaporWeights:E},transparent:!0,depthWrite:!1,blending:1,side:2});D.customProgramCacheKey=()=>`cp-vapor-v4`;let O=c_(`CP_Vapor_Mist`,fg,n?pg:fg,w,T,D);i.add(h,C,O);let k=.65,A=.62;return{group:i,update:function(e,n,r){let i=e>0?Math.min(e,.1):.016,a=t.uSeasonWeights.value,o=t.uEnvWeights.value,s=t.uWeather.value,c=t.uTimePhase.value,l=s.z,u=a.x+a.z+a.w;h.visible=Math.max(u,l>.04?l:0)>.004;let d=o.z,f=o.y,p=t_(.05,.28,d+f*.35),m=.28*a.x+1.18*a.y+.42*a.z,g=p*(1-t_(.12,.5,l))*m*(1-t.uBlueprintMix.value*.75),_=t_(.04,.24,f+d)*(1-t_(.22,.85,l))*(.58+.42*a.w);x.value.set(g,_),C.visible=Math.max(g,_)>.004;let v=e_(a.w+d*.8),y=r===`jp`?1.8:1,b=1+.8*v,S=Math.min(.62*Math.max(y,b)*(r===`jp`?1.15:1),1.95),w=1-Math.exp(-3.5*i);k+=(S-k)*w;let T=.62*a.x+.38*a.y+.64*a.z+.96*a.w,D=1+.3*e_(f*.58+d*.52),j=r===`hq`?1.2:1,M=1-.55*t_(.35,.95,l),N=Math.min(T*D*j*M,1.45);A+=(N-A)*w;let P=Math.abs(c-.24),F=Math.exp(-(P/.11*(P/.11)))*.85,I=t_(.04,.65,l)*.9,ee=d*.22,L=e_(Math.max(F,I,ee));E.value.set(k,L,A),O.visible=Math.max(k,L,A)>.004},setTier:function(e){h.count=e?lg:cg,C.count=e?dg:ug,O.count=e?pg:fg},dispose:function(){h.geometry.dispose(),m.dispose(),C.geometry.dispose(),S.dispose(),O.geometry.dispose(),D.dispose(),i.clear()}}}var u_=2/46,d_=19.5,f_=14,p_=45,m_=90,h_=45,g_=1,__=.25,e1=120;function t1(e,t){let n=Math.max(g_,t);return e<g_?g_:e>n?n:e}function n1(e){return Math.round(e*100)/100}function r1(e,t){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(g_,window.devicePixelRatio):g_,r=t1(Math.min(n,e),e),i=n1(r),a=16.67,o=0,s=0;function c(e){let n=n1(t1(e,r));Math.abs(n-i)<.01||(i=n,s=0,t(i))}return{sample:function(e,t){return t||!Number.isFinite(e)||e<=0||e>e1||(o+=1,s+=1,a+=(e-a)*u_,o<h_)||(a>d_&&s>=p_&&i>g_?(c(i-__),a=17):a<f_&&s>=m_&&i<r&&(c(i+__),a=16)),i},setDprCap:function(e){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(g_,window.devicePixelRatio):g_;r=t1(Math.min(n,e),e),a=16.67,o=0,s=0;let c=n1(r);Math.abs(c-i)>=.01&&(i=c,t(i))},reset:function(){a=16.67,o=0,s=0},getCurrentDpr:function(){return i},getEmaMs:function(){return a}}}var i1=18,a1=12,o1=14,s1=1.8,c1=5,l1=[[0,1.35,6.8,.85,.12,.45],[-7.6,2.35,.55,.65,.1,.35],[4.4,2.75,1,.55,.12,.55]],u1=[[14.2,3.6,8.8],[-14,3.8,9.2],[16.8,3.5,-1.6],[-16.8,3.9,-2.2],[12.6,4.1,-11.4]];function d1(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function f1(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}function p1(){let e=new w(.14,.095,.34,6,3,!1),t=e.getAttribute(`position`);for(let e=0;e<t.count;e+=1){let n=t.getX(e),r=t.getY(e),i=t.getZ(e);if(Math.hypot(n,i)>.001){let a=Math.min(1,Math.max(0,(r+.17)/.34)),o=1+.18*Math.sin(Math.PI*a**.85);t.setXYZ(e,n*o,r,i*o)}else r>0?t.setY(e,.185):t.setY(e,-.125)}return t.needsUpdate=!0,e.computeVertexNormals(),e}var m1=`
attribute vec3 aReleaseOrigin;
attribute vec4 aAmbientOrigin;
attribute vec4 aMotion;

uniform float uTime;
uniform float uNightWeight;
uniform vec4 uWeather;
uniform vec2 uWindDir;
uniform float uReleaseAge;
uniform float uAmbientRestore;

varying float vLocalH;
varying float vAz;
varying float vAlpha;
varying float vFlicker;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

vec3 rotX(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
}

vec3 rotY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
}

vec3 rotZ(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
}

void main() {
  bool inRelease = (uReleaseAge >= 0.0 && uReleaseAge < 14.0);
  float ph = aMotion.x * 6.2831853;
  float spd = aMotion.z;
  float sc = aMotion.w;
  float vis = 0.0;
  vec3 worldCenter = vec3(0.0);
  float animT = inRelease ? (uTime + uReleaseAge) : uTime;

  if (inRelease) {
    float localAge = uReleaseAge - aMotion.y;
    float flightDur = mix(10.3, 9.8, aMotion.x);
    float u = localAge / flightDur;
    if (u > 0.0 && u < 1.0) {
      vis = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.76, 1.0, u));
      sc *= (0.78 + 0.22 * smoothstep(0.0, 0.14, u));
      float riseY = (11.8 + 4.4 * spd) * pow(u, 0.88);
      vec2 drift = uWindDir * (localAge * (0.26 + uWeather.w * 0.34) * spd);
      vec2 clearOut = normalize(aReleaseOrigin.xz + vec2(0.01, 0.1)) * smoothstep(0.0, 2.2, localAge) * 0.85;
      float tSw = animT * (0.75 + 0.35 * spd) + ph;
      vec2 eddy = vec2(sin(tSw), cos(tSw * 0.83)) * (0.38 * smoothstep(0.0, 0.25, u));
      worldCenter = aReleaseOrigin + vec3(drift.x + clearOut.x + eddy.x, riseY, drift.y + clearOut.y + eddy.y);
    }
  } else {
    float nGate = smoothstep(0.35, 0.58, uNightWeight)
      * (1.0 - smoothstep(0.35, 0.55, uWeather.z))
      * uAmbientRestore
      * aAmbientOrigin.w;
    float cyc = fract(aMotion.x + uTime * (0.036 + 0.010 * spd));
    float yPos = mix(aAmbientOrigin.y, 18.0, cyc);
    vis = nGate * smoothstep(0.0, 0.12, cyc) * (1.0 - smoothstep(0.80, 1.0, cyc));
    vec2 pXZ = aAmbientOrigin.xz + uWindDir * (cyc * (3.2 + uWeather.w * 2.4))
      + vec2(sin(uTime * 0.45 + ph), cos(uTime * 0.39 + ph)) * 0.65;
    float ellip = length(pXZ / vec2(13.8, 11.8));
    float safeR = mix(1.04, 0.0, smoothstep(9.8, 11.2, yPos));
    if (ellip < safeR) pXZ *= safeR / max(ellip, 0.001);
    worldCenter = vec3(pXZ.x, yPos, pXZ.y);
  }

  if (vis < 0.003) {
    vAlpha = 0.0;
    vLocalH = 0.0;
    vAz = 0.0;
    vFlicker = 1.0;
    vWorldPos = vec3(0.0);
    vWorldNormal = vec3(0.0, 1.0, 0.0);
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float yaw = ph + animT * (0.22 + 0.15 * spd);
  float pitch = sin(animT * 1.15 + ph * 2.0) * 0.11;
  float roll = cos(animT * 0.92 + ph * 1.7) * 0.11;
  vec3 lp = rotY(rotX(rotZ(position * sc, roll), pitch), yaw);
  vec3 ln = normalize(rotY(rotX(rotZ(normal, roll), pitch), yaw));

  vec4 wp = modelMatrix * vec4(worldCenter + lp, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * ln);
  vLocalH = clamp((position.y + 0.17) / 0.34, 0.0, 1.0);
  vAz = atan(position.z, position.x);
  vAlpha = vis;
  vFlicker = 0.86 + 0.10 * sin(animT * 6.4 + ph * 9.0) + 0.05 * sin(animT * 13.7 + ph * 17.0);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,h1=`
uniform float uNightWeight;
uniform float uBlueprintMix;
${er}

varying float vLocalH;
varying float vAz;
varying float vAlpha;
varying float vFlicker;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  if (vAlpha < 0.003) discard;

  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  // Translucent Kongming rice-paper gradient: 2200K candle flame core -> golden amber -> crimson-ochre top rim
  float flameCore = pow(max(1.0 - smoothstep(0.0, 0.72, vLocalH), 0.0), 1.65);
  float rib = 1.0 - 0.16 * pow(abs(sin(vAz * 3.0)), 14.0);
  float bodyMid = 1.0 - smoothstep(0.45, 0.96, vLocalH);
  vec3 paperBase = mix(vec3(0.62, 0.14, 0.04), vec3(0.95, 0.44, 0.11), bodyMid);
  vec3 paperCol = mix(paperBase, vec3(1.16, 0.78, 0.30), clamp(flameCore * (0.72 + 0.28 * ndv), 0.0, 1.0)) * rib;

  float hdrGain = mix(0.95, 1.85, smoothstep(0.15, 0.75, uNightWeight)) * vFlicker;
  vec3 liveCol = paperCol * mix(0.75, hdrGain, 0.35 + 0.65 * flameCore);
  float liveAlpha = vAlpha * mix(0.76, 0.95, 0.55 * (1.0 - ndv) + 0.45 * flameCore);

  // Blueprint cyanotype harmony: cool glowing architectural drafting balloons
  vec3 bpCol = vec3(0.03, 0.14, 0.32)
    + vec3(0.28, 0.86, 1.0) * (0.35 + 0.65 * pow(max(1.0 - ndv, 0.0), 1.8) + 2.7 * (1.0 - rib))
    + vec3(0.95, 0.65, 0.20) * (flameCore * 0.35);

  vec3 col = mix(liveCol, bpCol, uBlueprintMix);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);
  float alpha = mix(liveAlpha, vAlpha * 0.88, uBlueprintMix);
  if (alpha < 0.004) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function g1(e,t,n){let r=d1(20261221),i=p1(),a=new Float32Array(54),o=new Float32Array(72),s=new Float32Array(72),c=new Float32Array(i1),u=new Float32Array(i1),f=new Float32Array(i1),p=new Float32Array(i1);for(let e=0;e<i1;e+=1){let t=l1[e%l1.length];a[e*3]=t[0]+(r()*2-1)*t[3],a[e*3+1]=t[1]+(r()*2-1)*t[4],a[e*3+2]=t[2]+(r()*2-1)*t[5];let n=u1[e%u1.length],i=+(e<c1);o[e*4]=n[0],o[e*4+1]=n[1],o[e*4+2]=n[2],o[e*4+3]=i;let l=e*.61803398875%1,d=e/17*3.2+(e===0?0:r()*.25),m=.86+r()*.28,h=.88+r()*.26;s[e*4]=l,s[e*4+1]=d,s[e*4+2]=m,s[e*4+3]=h,f[e]=l,c[e]=d,p[e]=m,u[e]=10.3+-.5*l}i.setAttribute(`aReleaseOrigin`,new l(a,3)),i.setAttribute(`aAmbientOrigin`,new l(o,4)),i.setAttribute(`aMotion`,new l(s,4));let m={value:-1},h={value:1},g=new d({name:`Mat_CP_SkyLanterns`,vertexShader:m1,fragmentShader:h1,uniforms:{uTime:t.uTime,uNightWeight:t.uNightWeight,uWeather:t.uWeather,uWindDir:t.uWindDir,uBlueprintMix:t.uBlueprintMix,uFilmGrade:t.uFilmGrade,uReleaseAge:m,uAmbientRestore:h},transparent:!0,depthWrite:!1,depthTest:!0,blending:1,side:0,fog:!1});g.customProgramCacheKey=()=>`cp-lantern-v4`;let _=new x(i,g,i1);_.name=`CP_SkyLanterns`,_.count=n?a1:i1,_.visible=!0,_.frustumCulled=!1,_.castShadow=!1,_.receiveShadow=!1,_.renderOrder=13;let v=new k;for(let e=0;e<i1;e+=1)_.setMatrixAt(e,v);_.instanceMatrix.needsUpdate=!0,_.updateMatrix(),_.matrixAutoUpdate=!1,e.add(_);let y=-1,b=!1;function S(e){b||(_.count=(typeof e==`string`?e===`eco`:e)?a1:i1)}function C(){return!b&&y>=0&&y<o1}return{mesh:_,releaseLanterns:function(){b||(y=0,m.value=0,h.value=0)},setQuality:S,setTier:function(e){S(e)},update:function(e,t=0){if(b)return;let n=e>0?Math.min(e,.1):0;y>=0?(y+=n)>=o1?(y=-1,m.value=-1):m.value=y:h.value<1&&n>0&&(h.value=Math.min(1,h.value+n/s1))},isWaveActive:C,isReleaseActive:function(){return C()},getActiveCount:function(){if(b)return 0;let e=_.count,n=0;if(y>=0&&y<o1){for(let t=0;t<e;t+=1)y>=c[t]&&y<c[t]+u[t]&&(n+=1);return n}let r=f1(.35,.58,t.uNightWeight.value)*(1-f1(.35,.55,t.uWeather.value.z))*h.value;if(r<.003)return 0;let i=Math.min(c1,e),a=t.uTime.value;for(let e=0;e<i;e+=1){let t=f[e]+a*(.036+.01*p[e]),i=t-Math.floor(t);r*f1(0,.12,i)*(1-f1(.8,1,i))>=.003&&(n+=1)}return n},dispose:function(){b||(b=!0,_.removeFromParent(),i.dispose(),g.dispose())}}}var _1=[{origin:[-3.8,8.95,-6.4],length:14,baseRadius:2.4,rotSpeed:.28,modeFlag:0,tiltRad:Math.PI*.5-Math.PI/180*11,yawOffset:2.25,hex:`#FFCC7A`,peak:.34},{origin:[.4,4.95,.15],length:2.3,baseRadius:1.35,rotSpeed:0,modeFlag:1,tiltRad:.05,yawOffset:.4,hex:`#FFC074`,peak:.22},{origin:[-6.4,3.85,4.8],length:2.4,baseRadius:1.65,rotSpeed:0,modeFlag:2,tiltRad:.04,yawOffset:-.35,hex:`#FFB866`,peak:.21},{origin:[0,2.55,8.02],length:2.1,baseRadius:1.35,rotSpeed:0,modeFlag:3,tiltRad:.03,yawOffset:0,hex:`#FFD08A`,peak:.23}],e0=`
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
`,t0=`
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
`,n0=`
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  // Pin Zone A thermal brook (v >= 0.55), cliff crest (v = 0.55..0.50) & sea splash (v = 0.0) strictly to 0.0
  float zoneB = 1.0 - step(0.515, uv.y);
  float fallMask = zoneB * sin(clamp(uv.y / 0.50, 0.0, 1.0) * 3.14159265);
  float flutter = sin(uv.y * 18.0 + uTime * 5.6 + uv.x * 6.2831853) * 0.015 * fallMask;
  vec3 displaced = position + normal * flutter;

  vec4 wp = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,r0=`
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform float uNightWeight;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uBlueprintMix;
${er}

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
  // Zero-shear dual-speed flow across unified 8x20 Mesh_Onsen_Waterfall:
  // Zone A brook (v in [0.55, 1.0]) -> Crest Lip (v in [0.46, 0.58]) -> Zone B cascade (v in [0.0, 0.48]) -> Splash Base (v < 0.14)
  float cascadeMask = 1.0 - smoothstep(0.47, 0.57, vUv.y);

  float bA = wfStreak(vec2(vUv.x * 4.2, vUv.y * 5.0 + uTime * 0.48));
  float brook = smoothstep(0.32, 0.88, bA) * 0.24;
  float poolLip = smoothstep(0.94, 1.0, vUv.y) * (0.35 + 0.15 * sin(vUv.x * 16.0 - uTime * 3.0));

  float sA = wfStreak(vec2(vUv.x * 6.0, vUv.y * 3.2 + uTime * 1.48));
  float sB = wfStreak(vec2(vUv.x * 12.0 + 0.41, vUv.y * 5.8 + uTime * 2.25));
  float cascadeStreaks = smoothstep(0.22, 0.82, sA * 0.58 + sB * 0.42) * 0.72;

  float lipBand = smoothstep(0.46, 0.52, vUv.y) * (1.0 - smoothstep(0.54, 0.60, vUv.y));
  float crestFoam = lipBand * (0.68 + 0.32 * sin(vUv.x * 22.0 - uTime * 5.4 + sA * 3.5)) * 0.88;

  float splashRipple = 0.74 + 0.26 * sin(vUv.x * 28.0 + uTime * 8.0 + sB * 5.5);
  float baseFoam = (1.0 - smoothstep(0.0, 0.14, vUv.y)) * splashRipple * 0.96;
  float foamMask = clamp(mix(brook + poolLip, cascadeStreaks, cascadeMask) + crestFoam + baseFoam, 0.0, 1.0);

  // Soft horizontal edge feathering + Zone B outer-10% plunge edge mist feather (strictly ascending edge0 < edge1)
  float zoneBFeather = 1.0 - smoothstep(0.48, 0.56, vUv.y);
  float plungeEdge = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
  float sideFeather = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x))
    * mix(1.0, plungeEdge * plungeEdge, zoneBFeather);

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
  float baseMist = (1.0 - smoothstep(0.0, 0.18, vUv.y)) * 0.22;
  float brookSpec = smoothstep(0.62, 0.92, bA) * (1.0 - cascadeMask) * (0.14 + 0.20 * dayW);

  vec3 liveCol = mix(waterBody, foamCol, foamMask) + rimTint * (fresnel * 0.34 + baseMist * 0.35 + brookSpec);
  float baseAlpha = mix(0.38, 0.52, cascadeMask);
  float liveAlpha = clamp((baseAlpha + foamMask * 0.46 + fresnel * 0.14) * sideFeather, 0.0, 0.95);

  // Blueprint drafting cyan flow vectors & cliff-crest datum line (zero phase shear)
  float chevSlow = sin((vUv.y * 10.0 + uTime * 1.1 - abs(vUv.x - 0.5) * 1.8) * 6.2831853);
  float chevFast = sin((vUv.y * 14.0 + uTime * 2.8 - abs(vUv.x - 0.5) * 2.4) * 6.2831853);
  float flowTicks = mix(smoothstep(0.76, 0.95, chevSlow), smoothstep(0.74, 0.94, chevFast), cascadeMask);
  float streamLines = smoothstep(0.86, 0.98, abs(cos(vUv.x * 15.707963)));
  float edgeRules = (1.0 - smoothstep(0.06, 0.18, vUv.x)) + smoothstep(0.82, 0.94, vUv.x);
  float datumEnds = (1.0 - smoothstep(0.0, 0.08, vUv.y)) + smoothstep(0.92, 1.0, vUv.y) + lipBand * 0.65;

  vec3 bpCore = vec3(0.014, 0.045, 0.125);
  vec3 bpCol = bpCore
    + vec3(0.24, 0.78, 1.0) * clamp(flowTicks * 0.75 + streamLines * 0.42, 0.0, 1.1)
    + vec3(0.72, 0.92, 1.0) * clamp(edgeRules * 0.35 + datumEnds * 0.45, 0.0, 0.95);
  float bpAlpha = clamp((0.38 + flowTicks * 0.45 + streamLines * 0.25 + datumEnds * 0.30) * sideFeather, 0.0, 0.92);

  vec3 col = mix(liveCol, bpCol, uBlueprintMix);
  col = applyFilmGrade(col, uFilmGrade, uBlueprintMix);
  float alpha = mix(liveAlpha, bpAlpha, uBlueprintMix);
  if (alpha < 0.008) discard;

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function i0(e,t){let n=_1.length,r=new w(.12,1,1,20,1,!0);r.translate(0,-.5,0);let i=new Float32Array(n*3),a=new Float32Array(n*4),o=new Float32Array(n*4),s=new Float32Array(n*2),c=new P;for(let e=0;e<n;e+=1){let t=_1[e];i[e*3]=t.origin[0],i[e*3+1]=t.origin[1],i[e*3+2]=t.origin[2],c.set(t.hex),a[e*4]=c.r,a[e*4+1]=c.g,a[e*4+2]=c.b,a[e*4+3]=t.peak,o[e*4]=t.length,o[e*4+1]=t.baseRadius,o[e*4+2]=t.rotSpeed,o[e*4+3]=t.modeFlag,s[e*2]=t.tiltRad,s[e*2+1]=t.yawOffset}r.setAttribute(`aOrigin`,new l(i,3)),r.setAttribute(`aColor`,new l(a,4)),r.setAttribute(`aParams`,new l(o,4)),r.setAttribute(`aOrient`,new l(s,2));let u=new d({name:`Mat_CP_LightCones`,vertexShader:e0,fragmentShader:t0,uniforms:{uTime:e.uTime,uEnvWeights:e.uEnvWeights,uNightWeight:e.uNightWeight,uRainWetness:e.uRainWetness,uBlueprintMix:e.uBlueprintMix,uCutaway:t},transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,fog:!1});u.customProgramCacheKey=()=>`cp-lightcone-v3`;let f=new x(r,u,n);f.name=`CP_LightCones`,f.visible=!0,f.frustumCulled=!1,f.castShadow=!1,f.receiveShadow=!1,f.renderOrder=6;let p=new k;for(let e=0;e<n;e+=1)f.setMatrixAt(e,p);return f.instanceMatrix.needsUpdate=!0,f.updateMatrix(),f.matrixAutoUpdate=!1,{mesh:f,geometry:r,material:u}}function a0(e,t){let n=t.namedNodes?.get(`Mesh_Onsen_Waterfall`)??e.getObjectByName(`Mesh_Onsen_Waterfall`)??t.root.getObjectByName(`Mesh_Onsen_Waterfall`);if(!n)return null;if(n instanceof z)return n;let r=null;return n.traverse(e=>{!r&&e instanceof z&&(r=e)}),r}function o0(e,t,n){let r={value:0},i=i0(n,r);e.add(i.mesh);let a=new d({name:`Mat_CP_Waterfall_Flow`,vertexShader:n0,fragmentShader:r0,uniforms:{uTime:n.uTime,uDaySkyTint:n.uDaySkyTint,uNightWarmTint:n.uNightWarmTint,uNightWeight:n.uNightWeight,uEnvWeights:n.uEnvWeights,uWaterIrradiance:n.uWaterIrradiance,uSkyMid:n.uSkyMid,uHorizonColor:n.uHorizonColor,uBlueprintMix:n.uBlueprintMix,uFilmGrade:n.uFilmGrade},transparent:!0,depthWrite:!1,depthTest:!0,blending:1,side:2,fog:!1});a.customProgramCacheKey=()=>`cp-waterfall-v3`;let o=a0(e,t),s=null;o&&(s=o.material,o.material=a,o.visible=!0,o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=4);let c=!1;return{update:function(e,t,n){c||(r.value=n<=0?0:n>=1?1:n)},dispose:function(){c||(c=!0,i.mesh.removeFromParent(),i.geometry.dispose(),i.material.dispose(),o&&s&&(o.material=s,s=null),a.dispose())}}}var s0=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong`,c0=`chillpark_hk_weather_v1`,l0=9e5,u0=72e5,d0=3500;function f0(e,t,n){return e<t?t:e>n?n:e}function p0(){try{let e=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,hour12:!1}).formatToParts(new Date),t=12,n=0;for(let r=0;r<e.length;r+=1){let i=e[r];if(i.type===`hour`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(t=e%24)}else if(i.type===`minute`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(n=e%60)}}return{hour:t,minute:n}}catch{let e=new Date;return{hour:(e.getUTCHours()+8)%24,minute:e.getUTCMinutes()}}}function m0(e,t){return e===0||e===1?{rainWeight:0,mistWeight:0,labelZh:`晴`,labelEn:`Clear`}:e===2||e===3?{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}:e===45||e===48?{rainWeight:0,mistWeight:.55,labelZh:`薄霧`,labelEn:`Mist`}:e>=51&&e<=57?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:e>=61&&e<=67||e>=80&&e<=82?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:e>=95&&e<=99?{rainWeight:1,mistWeight:.6,labelZh:`雷雨`,labelEn:`Storm`}:t>=2.5?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:t>0?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}}function h0(e){if(!e||typeof e!=`object`)return!1;let t=e;return typeof t.temperature_2m==`number`&&Number.isFinite(t.temperature_2m)&&typeof t.weather_code==`number`&&Number.isFinite(t.weather_code)&&typeof t.wind_speed_10m==`number`&&Number.isFinite(t.wind_speed_10m)&&typeof t.precipitation==`number`&&Number.isFinite(t.precipitation)&&(t.is_day===0||t.is_day===1)}function g0(e,t,n){let r=m0(e.weather_code,e.precipitation),i=Math.max(0,e.wind_speed_10m);return{source:t,tempC:Math.round(e.temperature_2m*10)/10,weatherCode:e.weather_code,windKmh:Math.round(i*10)/10,rainWeight:r.rainWeight,mistWeight:r.mistWeight,windNorm:f0(i/35,.1,1),isDay:e.is_day===1,labelZh:r.labelZh,labelEn:r.labelEn,updatedAt:n}}function _0(){try{if(typeof window>`u`||!window.localStorage)return null;let e=window.localStorage.getItem(c0);if(!e)return null;let t=JSON.parse(e);if(!t||typeof t!=`object`)return null;let n=t;return typeof n.fetchedAt!=`number`||!Number.isFinite(n.fetchedAt)||!h0(n.current)?null:{fetchedAt:n.fetchedAt,current:n.current}}catch{return null}}function ev(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(c0,JSON.stringify(e))}catch{}}function tv(){let{hour:e}=p0(),t=e>=6&&e<18;return{source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:e>=5&&e<=8?.2:.08,windNorm:f0(10/35,.1,1),isDay:t,labelZh:`香港實時`,labelEn:`HK Live`,updatedAt:Date.now()}}function nv(e){let t=!1,n=!1,r=null,i=null,a=null;function o(n){t||e(n)}function s(){i!==null&&(clearTimeout(i),i=null),r&&=(r.abort(),null)}async function c(){if(t)return tv();s();let e=new AbortController;r=e,i=setTimeout(()=>{e.abort()},d0);try{let t=await fetch(s0,{signal:e.signal,cache:`no-store`});if(!t.ok)throw Error(`non-ok`);let n=await t.json();if(!n||!h0(n.current))throw Error(`invalid-payload`);let r=Date.now();ev({fetchedAt:r,current:n.current});let i=g0(n.current,`live`,r);return o(i),i}catch{let e=_0(),t=e?Date.now()-e.fetchedAt:-1;if(e&&t>=0&&t<=u0){let t=g0(e.current,`cache`,e.fetchedAt);return o(t),t}let n=tv();return o(n),n}finally{r===e&&(i!==null&&(clearTimeout(i),i=null),r=null)}}return{start:function(){if(t||n)return;n=!0;let e=Date.now(),r=_0();if(r){let t=e-r.fetchedAt;t>=0&&t<l0?o(g0(r.current,`cache`,r.fetchedAt)):(t>=0&&t<=u0&&o(g0(r.current,`cache`,r.fetchedAt)),c())}else c();a=setInterval(()=>{t||typeof document<`u`&&document.hidden||c()},l0)},refresh:c,getFallbackSnapshot:function(){return tv()},dispose:function(){t||(t=!0,s(),a!==null&&(clearInterval(a),a=null))}}}var rv=new WeakSet,iv=`
uniform float uTime;
uniform vec4 uWeather;
uniform vec2 uWindDir;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`,av=`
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
`,ov=`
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
${$}
${er}
`,sv=`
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
`,cv=`
if ( uWeather.y > 0.004 && vDeciduousMask > 0.45 && vCardSeed < uWeather.y * 0.78 ) {
  discard;
}
#include <alphatest_fragment>
`,lv=`
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vFoliageWorldNormal, 0.75, 0.10, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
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
`;function uv(e,t){let n=new A({depthPacking:C,map:e,alphaTest:.45,side:2});return n.vertexColors=!0,n.customProgramCacheKey=()=>`cp-foliage-depth-v1`,n.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${iv}
${e.vertexShader}`.replace(`#include <begin_vertex>`,av),e.fragmentShader=`
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;

${e.fragmentShader}`.replace(`#include <alphatest_fragment>`,cv)},n.needsUpdate=!0,n}function dv(e,t,n){e.vertexColors=!0,e.alphaTest=.45,e.side=2,e.alphaToCoverage=!n,rv.has(e)||(rv.add(e),e.customProgramCacheKey=()=>`cp-foliage-v4`,e.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uSeasonWeights=t.uSeasonWeights,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.uniforms.uBlueprintMix=t.uBlueprintMix,e.uniforms.uTideOffset=t.uTideOffset,e.uniforms.uLightningFlash=t.uLightningFlash,e.uniforms.uFilmGrade=t.uFilmGrade,e.vertexShader=`${iv}
varying vec3 vFoliageWorldPos;
varying vec3 vFoliageWorldNormal;
${e.vertexShader}`.replace(`#include <begin_vertex>`,av).replace(`#include <worldpos_vertex>`,`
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
`),e.fragmentShader=`${ov}
${e.fragmentShader}`.replace(`#include <color_fragment>`,sv).replace(`#include <alphatest_fragment>`,cv).replace(`#include <opaque_fragment>`,lv)},e.needsUpdate=!0)}function fv(e,t,n){let r=new Map;for(let i=0;i<e.length;i++){let a=e[i],o=Array.isArray(a.material)?a.material:[a.material],s=null;for(let e=0;e<o.length;e++){let r=o[e];r instanceof W&&(dv(r,t,n),s===null&&r.map&&(s=r.map))}let c=r.get(s);c||(c=uv(s,t),r.set(s,c)),a.customDepthMaterial=c}}var pv=new WeakSet,mv=`
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,hv=`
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
`,gv=`
uniform float uTime;
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uSunGlowColor;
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
${$}
${er}
`,_v=`
uniform float uTideOffset;
uniform vec3 uShallowWaterColor;
uniform float uWaterIrradiance;
`,ey=`
uniform vec3 uSunDir;
uniform float uNightWeight;
uniform vec2 uArchMicro;
`,ty=`
float cpMossMask = 0.0;
float cpTideWet = 0.0;
float cpBasaltRough = 0.0;
float cpSlope = 1.0 - smoothstep( 0.58, 0.90, abs( vCpWorldNormal.y ) );
float cpStrataY = vCpWorldPos.y * 4.2 + ( cpNoise2( vCpWorldPos.xz * 0.38 ) - 0.5 ) * 0.36;
float cpBand = sin( cpStrataY * 3.14159 ) * 0.55
             + sin( cpStrataY * 7.4 + 1.3 ) * 0.30
             + ( cpNoise2( vec2( cpStrataY * 1.9, ( vCpWorldPos.x - vCpWorldPos.z ) * 0.55 ) ) - 0.5 ) * 0.45;
vec2 cpColUv = vec2( vCpWorldPos.x * 0.85 + vCpWorldPos.z * 0.48, vCpWorldPos.z * 0.85 - vCpWorldPos.x * 0.48 );
float cpColTone = mix( cpNoise2( cpColUv * 1.15 ), cpHash21( floor( cpColUv ) ), 0.45 ) - 0.5;
float cpColSeam = ( 1.0 - smoothstep( 0.0, 0.085, min( fract( cpColUv.x ), 1.0 - fract( cpColUv.x ) ) ) ) * cpSlope;
float cpBasaltLuma = clamp(
  1.0 + ( cpBand * 0.095 + cpColTone * 0.105 - cpColSeam * 0.075 ) * ( 0.35 + 0.65 * cpSlope )
  + ( cpNoise2( vCpWorldPos.xz * 3.1 ) - 0.5 ) * 0.055,
  0.85,
  1.16
);
diffuseColor.rgb *= cpBasaltLuma * mix(
  vec3( 0.96, 0.99, 1.05 ),
  vec3( 1.04, 1.00, 0.96 ),
  clamp( 0.5 + cpColTone * 0.8 + cpBand * 0.35, 0.0, 1.0 )
);
cpBasaltRough = -cpBand * 0.045 + cpColSeam * 0.055;
float cpCrev = ( 1.0 - smoothstep( 0.32, 0.78, cpLm.r ) )
             * smoothstep( 0.35, 0.68, vCpWorldNormal.y )
             * smoothstep( 0.38 + uTideOffset, 0.72 + uTideOffset, vCpWorldPos.y );
cpMossMask = cpCrev
           * ( 0.45 + 0.55 * smoothstep( 0.34, 0.74, cpNoise2( vCpWorldPos.xz * 1.45 + vec2( vCpWorldPos.y * 0.9 ) ) ) )
           * ( 1.0 - uWeather.x * 0.65 )
           * ( 1.0 - uBlueprintMix );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.055, 0.115, 0.042 ), cpMossMask * 0.58 );
float cpTideWave = ( cpNoise2( vCpWorldPos.xz * 1.85 ) - 0.5 ) * 0.05;
float cpTideDry = smoothstep( 0.02 + uTideOffset, 0.56 + uTideOffset, vCpWorldPos.y + cpTideWave );
cpTideWet = ( 1.0 - cpTideDry ) * smoothstep( -0.35, -0.02, vCpWorldPos.y ) * ( 1.0 - uBlueprintMix );
diffuseColor.rgb *= mix( 0.46, 1.0, cpTideDry );
`,ny=`
float cpArchRough = 0.0;
if ( uArchMicro.x > 0.01 ) {
  float cpVW = 1.0 - smoothstep( 0.65, 0.90, abs( vCpWorldNormal.y ) );
  float cpRow = floor( vCpWorldPos.y / 0.45 );
  float cpAlong = ( abs( vCpWorldNormal.x ) > abs( vCpWorldNormal.z ) ? vCpWorldPos.z : vCpWorldPos.x ) / 1.15 + mod( cpRow, 2.0 ) * 0.5;
  float cpBlk = cpHash21( vec2( floor( cpAlong ), cpRow ) ) - 0.5;
  float cpVein = cpNoise2( vec2( cpAlong * 1.6, vCpWorldPos.y * 14.0 + cpBlk * 3.0 ) ) - 0.5;
  float cpJnt = max(
    1.0 - smoothstep( 0.0, 0.032, min( fract( vCpWorldPos.y / 0.45 ), 1.0 - fract( vCpWorldPos.y / 0.45 ) ) ),
    1.0 - smoothstep( 0.0, 0.016, min( fract( cpAlong ), 1.0 - fract( cpAlong ) ) )
  ) * cpVW;
  diffuseColor.rgb *= clamp( 1.0 + ( cpBlk * 0.068 + cpVein * 0.038 - cpJnt * 0.032 ) * uArchMicro.x, 0.955, 1.045 )
                    * mix( vec3( 0.99, 0.995, 1.01 ), vec3( 1.015, 1.00, 0.985 ), clamp( 0.5 + cpBlk, 0.0, 1.0 ) );
  cpArchRough = ( cpVein * 0.05 + cpJnt * 0.04 ) * uArchMicro.x;
} else if ( uArchMicro.y > 0.01 ) {
  float cpDeck = smoothstep( 0.55, 0.85, abs( vCpWorldNormal.y ) );
  vec2 cpGUv = mix(
    vec2( ( vCpWorldPos.x + vCpWorldPos.z ) * 8.5, vCpWorldPos.y * 1.4 ),
    vec2( vCpWorldPos.x * 1.25, vCpWorldPos.z * 7.8 ),
    cpDeck
  );
  float cpPlk = cpHash21( vec2( floor( cpGUv.x * mix( 1.0, 0.5, cpDeck ) ), floor( cpGUv.y * 0.45 ) ) ) - 0.5;
  float cpFib = sin( cpGUv.x * 4.2 + cpNoise2( cpGUv * 1.15 ) * 5.0 ) * 0.5;
  diffuseColor.rgb *= clamp( 1.0 + ( cpPlk * 0.062 + cpFib * 0.032 ) * uArchMicro.y, 0.955, 1.045 )
                    * mix( vec3( 0.985, 0.99, 1.01 ), vec3( 1.02, 0.995, 0.975 ), clamp( 0.5 + cpPlk, 0.0, 1.0 ) );
  cpArchRough = cpFib * 0.04 * uArchMicro.y;
}
`,ry=`
float cpBakedAo = 1.0;
float cpWarmLm = 0.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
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
`,iy=`
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  reflectedLight.indirectDiffuse *= cpBakedAo;
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float cpDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( cpDotNV, cpBakedAo, material.roughness );
  #endif
#endif
`,ay=`
if ( cpTideWet > 0.01 && uBlueprintMix < 0.995 ) {
  vec3 cpTn = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  float cpTOm = max( 1.0 - max( dot( cpTn, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 0.0 );
  outgoingLight += uHorizonColor * ( cpTOm * cpTOm * cpTOm * sqrt( cpTOm ) * cpTideWet * 0.14 );
}
if ( vCpWorldPos.y > -0.05 + uTideOffset && vCpWorldPos.y < 0.52 + uTideOffset && cpTideWet > 0.01 && vCpWorldNormal.y < 0.56 && uWaterIrradiance > 0.25 && uBlueprintMix < 0.995 ) {
  float cpCH = smoothstep( -0.04 + uTideOffset, 0.08 + uTideOffset, vCpWorldPos.y )
             * ( 1.0 - smoothstep( 0.14 + uTideOffset, 0.50 + uTideOffset, vCpWorldPos.y ) )
             * ( 0.25 + 0.75 * cpTideWet );
  float cpCDay = smoothstep( 0.25, 0.85, uWaterIrradiance ) * ( 1.0 - uWeather.z * 0.65 ) * ( 1.0 - uBlueprintMix );
  vec2 cpCUv = vec2( vCpWorldPos.x * 1.35 + vCpWorldPos.z * 1.15, vCpWorldPos.y * 2.6 - uTime * 0.62 );
  float cpC1 = sin( cpCUv.x * 3.1 + sin( cpCUv.y * 2.4 + uTime * 0.85 ) * 1.4 );
  float cpC2 = cos( ( vCpWorldPos.z * 1.45 - vCpWorldPos.x * 1.10 ) * 2.8 - cpCUv.y * 1.9 + uTime * 0.55 );
  float cpCBase = clamp( 1.0 - abs( cpC1 + cpC2 ) * 0.58, 0.0, 1.0 );
  float cpCBase2 = cpCBase * cpCBase;
  float cpShim = ( cpCBase2 * cpCBase2 ) * ( 0.65 + 0.35 * cpNoise2( cpCUv * 1.4 + vec2( uTime * 0.25, 0.0 ) ) );
  vec3 cpCausTint = mix( uShallowWaterColor, mix( uHorizonColor, uSunGlowColor, 0.55 ), 0.25 );
  outgoingLight += cpCausTint * ( cpShim * cpCH * ( 1.0 - smoothstep( 0.25, 0.55, vCpWorldNormal.y ) ) * cpCDay * ( 0.45 + 0.55 * cpBakedAo ) * 0.24 );
}
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, clamp( cpPuddleMask * uRainWetness + cpTideWet * 0.5, 0.0, 1.0 ), uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
`,oy=`
float cpGoldW = smoothstep( -0.08, 0.06, uSunDir.y ) * ( 1.0 - smoothstep( 0.24, 0.52, uSunDir.y ) );
float cpDuskW = smoothstep( 0.20, 0.58, uNightWeight ) * ( 1.0 - smoothstep( 0.78, 0.95, uNightWeight ) );
float cpRimEnv = clamp( cpGoldW + cpDuskW * 0.65, 0.0, 1.0 ) * ( 1.0 - uWeather.z * 0.60 ) * ( 1.0 - uBlueprintMix );
if ( cpRimEnv > 0.01 ) {
  vec3 cpRN = gl_FrontFacing ? normalize( vCpWorldNormal ) : -normalize( vCpWorldNormal );
  float cpROm = max( 1.0 - max( dot( cpRN, normalize( cameraPosition - vCpWorldPos ) ), 0.0 ), 1e-5 );
  float cpRF = pow( cpROm, 3.4 );
  float cpSunA = 0.35 + 0.65 * smoothstep( -0.25, 0.85, dot( cpRN, normalize( uSunDir ) ) );
  outgoingLight += mix( uHorizonColor * 1.15, uSunGlowColor * 1.25, cpGoldW / max( cpGoldW + cpDuskW * 0.65, 1e-3 ) )
                 * ( cpRF * cpSunA * cpRimEnv * ( 0.35 + 0.65 * cpBakedAo ) * 0.26 );
}
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, cpBakedAo, cpPuddleMask * uRainWetness, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
`,sy=`
uniform float uBlueprintMix;
uniform float uBpAccent;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
${$}
${er}
`,cy=`
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, vCpWorldNormal, 0.85, 0.15, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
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
`,ly=`
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
uniform float uBlueprintMix;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
${$}
${er}
`,uy=`
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
outgoingLight = applyFilmGrade(
  applySurfaceLightning( outgoingLight, cpGlassN, 0.90, 0.45, uBlueprintMix ),
  uFilmGrade,
  uBlueprintMix
);
if ( uBlueprintMix > 0.001 ) {
  float bpGlassEdge = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 2.2 );
  vec3 bpGlassCol = mix( vec3( 0.012, 0.050, 0.145 ), vec3( 0.22, 0.74, 0.98 ), bpGlassEdge );
  outgoingLight = mix( outgoingLight, bpGlassCol, uBlueprintMix );
  diffuseColor.a = mix( diffuseColor.a, clamp( 0.24 + bpGlassEdge * 0.52, 0.0, 0.86 ), uBlueprintMix );
}
#include <opaque_fragment>
`;function dy(e){return e===`Mat_Travertine_Wall`?new L(1,0):e===`Mat_Cedar_Slat`?new L(0,1):e===`Mat_Oak_Deck`?new L(0,.85):e===`Mat_Terracotta_Accent`?new L(.35,0):new L(0,0)}function fy(e,t,n){if(e.aoMap=null,e.lightMap=t,e.lightMapIntensity=1,pv.has(e))return;pv.add(e);let r=e.name===`Mat_Basalt_Plinth`||e.name===`Mat_Basalt_Paver`,i=r?`cp-terrain-v4`:`cp-arch-v4`,a=r?_v:ey,o=function(e){let t=e?`0.90`:`0.93`,n=e?`1.0`:`0.72`,r=e?ty:ny,i=e?` * ( 1.0 - cpTideWet )`:``;return`
#include <color_fragment>
vec3 cpLm = vec3( 1.0, 0.5, 0.0 );
#ifdef USE_LIGHTMAP
  cpLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif
${r}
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
    cpMelt = max( cpMelt, 1.0 - smoothstep( 0.28, 1.0, d2 ) );
  }
  cpSnowMask = clamp( cpUpMask * cpSeaGuard * uWeather.x * ( 1.0 - cpMelt * 0.96 )${i}, 0.0, 1.0 );
  float cpMeltRim = smoothstep( 0.12, 0.58, cpMelt ) * ( 1.0 - smoothstep( 0.68, 0.96, cpMelt ) ) * cpUpMask * uWeather.x${i};
  diffuseColor.rgb *= mix( 1.0, 0.78, cpMeltRim );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.76, 0.82, 0.90 ), cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  float cpNoSnow = 1.0 - smoothstep( 0.12, 0.30, cpSnowMask );
  float cpFlat = smoothstep( 0.65, 0.88, vCpWorldNormal.y );
  float cpFbm = cpPuddleFbm( vCpWorldPos.xz );
  float cpPool = smoothstep( 0.44, 0.66, cpFbm );
  cpPuddleMask = clamp( cpFlat * ( 0.18 + 0.82 * cpPool ) * cpNoSnow * ${n}, 0.0, 1.0 );
  float cpWallDamp = smoothstep( 0.20, 0.65, vCpWorldNormal.y ) * ( 1.0 - cpFlat ) * cpNoSnow;
  diffuseColor.rgb *= mix( 1.0, 0.62, cpPuddleMask * uRainWetness );
  diffuseColor.rgb *= mix( 1.0, ${t}, cpWallDamp * uRainWetness );
}
`}(r),s=r?`
#include <roughnessmap_fragment>
roughnessFactor = clamp( roughnessFactor + cpBasaltRough, 0.68, 0.94 );
roughnessFactor = mix( roughnessFactor, 0.92, cpMossMask * 0.50 );
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
roughnessFactor = mix( roughnessFactor, 0.14, cpTideWet * 0.92 );
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.22, cpPuddleMask * uRainWetness );
}
`:`
#include <roughnessmap_fragment>
if ( abs( cpArchRough ) > 1e-4 ) {
  roughnessFactor = clamp( roughnessFactor + cpArchRough, 0.12, 0.95 );
}
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uRainWetness > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.22, cpPuddleMask * uRainWetness );
}
`,c=function(e){return`
if ( uRainWetness > 0.004 && cpPuddleMask > 0.004 && uBlueprintMix < 0.995 ) {
  vec3 cpWetN = normalize( vCpWorldNormal );
  if ( !gl_FrontFacing ) cpWetN = -cpWetN;
  vec3 cpWetV = normalize( cameraPosition - vCpWorldPos );
  float cpWetF = pow( 1.0 - max( dot( cpWetN, cpWetV ), 0.0 ), 3.2 );
  float cpRainRip = 0.90 + 0.10 * sin( vCpWorldPos.x * 11.0 + uTime * 5.2 ) * cos( vCpWorldPos.z * 11.0 - uTime * 4.6 );
  vec3 wetSkyRefl = mix( uHorizonColor, uSkyMid, 0.35 ) * ( 0.55 + 0.65 * cpWetF );
  vec3 wetWarmRefl = uNightWarmTint * cpWarmLm * ( 0.85 + 0.90 * cpWetF ) * clamp( uEnvWeights.y, 0.25, 1.8 );
  float cpWetLum = max( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.0 );
  float cpWetKnee = 1.0 / ( 1.0 + cpWetLum * 1.5 );
  vec3 cpPuddleBoost = ( wetSkyRefl * 0.42 + wetWarmRefl * 0.52 ) * ( cpRainRip * cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix ) * cpWetKnee );
  outgoingLight += min( cpPuddleBoost, vec3( 0.20 ) );
  // Gentle specular highlight shoulder on rain puddles so direct lightning/key GGX never clips to #FFFFFF
  vec3 cpPudOver = max( outgoingLight - vec3( 1.05 ), vec3( 0.0 ) );
  outgoingLight -= cpPudOver * ( cpPudOver / ( cpPudOver + vec3( 0.55 ) ) ) * ( cpPuddleMask * uRainWetness * ( 1.0 - uBlueprintMix ) );
}
${e?ay:oy}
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
`}(r),l={value:0},u={value:dy(e.name)};e.customProgramCacheKey=()=>i,e.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uDaySkyTint=n.uDaySkyTint,e.uniforms.uNightWarmTint=n.uNightWarmTint,e.uniforms.uHorizonColor=n.uHorizonColor,e.uniforms.uSkyMid=n.uSkyMid,e.uniforms.uSunGlowColor=n.uSunGlowColor,e.uniforms.uEnvWeights=n.uEnvWeights,e.uniforms.uWeather=n.uWeather,e.uniforms.uMeltZones=n.uMeltZones,e.uniforms.uBakedAOStrength=n.uBakedAOStrength,e.uniforms.uRainWetness=n.uRainWetness,e.uniforms.uBlueprintMix=n.uBlueprintMix,e.uniforms.uBpAccent=l,e.uniforms.uTideOffset=n.uTideOffset,e.uniforms.uLightningFlash=n.uLightningFlash,e.uniforms.uFilmGrade=n.uFilmGrade,r?(e.uniforms.uShallowWaterColor=n.uShallowWaterColor,e.uniforms.uWaterIrradiance=n.uWaterIrradiance):(e.uniforms.uSunDir=n.uSunDir,e.uniforms.uNightWeight=n.uNightWeight,e.uniforms.uArchMicro=u),e.vertexShader=`${mv}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,hv),e.fragmentShader=`${gv}
${a}
${e.fragmentShader}`.replace(`#include <color_fragment>`,o).replace(`#include <roughnessmap_fragment>`,s).replace(`#include <lights_fragment_maps>`,ry).replace(`#include <aomap_fragment>`,iy).replace(`#include <opaque_fragment>`,c)},e.needsUpdate=!0}function py(e,t){if(e.aoMap=null,pv.has(e))return;pv.add(e);let n={value:1};e.customProgramCacheKey=()=>`cp-accent-v4`,e.onBeforeCompile=e=>{e.uniforms.uBlueprintMix=t.uBlueprintMix,e.uniforms.uBpAccent=n,e.uniforms.uTideOffset=t.uTideOffset,e.uniforms.uLightningFlash=t.uLightningFlash,e.uniforms.uFilmGrade=t.uFilmGrade,e.vertexShader=`${mv}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,hv),e.fragmentShader=`${sy}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,cy)},e.needsUpdate=!0}function my(e,t){e.transparent=!0,e.depthWrite=!1,e.side=2,e.forceSinglePass=!0,e.aoMap=null,e.name===`Mat_Glass_LowIron`?(e.roughness=.05,e.metalness=.04,e.opacity=.16):e.name===`Mat_Water_Onsen`&&(e.roughness=.09,e.metalness=.04,e.opacity=.82),pv.has(e)||(pv.add(e),e.customProgramCacheKey=()=>`cp-glass-v4`,e.onBeforeCompile=e=>{e.uniforms.uSkyMid=t.uSkyMid,e.uniforms.uHorizonColor=t.uHorizonColor,e.uniforms.uWaterIrradiance=t.uWaterIrradiance,e.uniforms.uBlueprintMix=t.uBlueprintMix,e.uniforms.uTideOffset=t.uTideOffset,e.uniforms.uLightningFlash=t.uLightningFlash,e.uniforms.uFilmGrade=t.uFilmGrade,e.vertexShader=`${mv}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,hv),e.fragmentShader=`${ly}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,uy)},e.needsUpdate=!0)}function hy(e,t,n,r){t.channel=1,t.flipY=!1,t.colorSpace=``;for(let r=0;r<e.lightmappedMaterials.length;r++)fy(e.lightmappedMaterials[r],t,n);fv(e.foliageMeshes,n,r);for(let t=0;t<e.glassMaterials.length;t++)my(e.glassMaterials[t],n);if(e.accentMaterials)for(let t=0;t<e.accentMaterials.length;t++)py(e.accentMaterials[t],n)}var gy=new Set([`Mat_Metal_Silver`,`Mat_Brass_Warm`,`Mat_Miniature_Enamel`]),_y=new Set([`Screen_HQ_Left`,`Screen_HQ_Right`,`Prop_JP_OmikujiBox`,`Prop_HQ_EspressoCarafe`,`Prop_Pills_Sundial`,`Emissive_1TP_Signal`,`Mesh_Onsen_Waterfall`]);function e2(e,t,n){let r=e;for(;r&&r!==t;){if(n.has(r.name)||r.name.startsWith(`Pivot_`))return!0;r=r.parent}return!1}function t2(e){return e===`Mat_Glass_LowIron`||e===`Mat_Water_Onsen`}function n2(e){return e.name.startsWith(`Mat_Emissive_`)?!0:e.emissive.r>.001||e.emissive.g>.001||e.emissive.b>.001}function r2(e,t){return t.name===`Mat_Foliage_Atlas`||e.name.startsWith(`Foliage_`)}function i2(e,t){let n=e;for(let e of Object.keys(n)){let r=n[e];typeof r==`object`&&r&&`isTexture`in r&&r.isTexture===!0&&t.add(r)}}function a2(e,t,n,r,i,a,o,s,c,l){let u=!1;return()=>{if(u)return;u=!0;let d=new Set,f=new Set,p=new Set([t,n]);e.traverse(e=>{if(!(e instanceof z))return;e.geometry&&d.add(e.geometry);let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e&&(f.add(e),i2(e,p));e.customDepthMaterial&&(f.add(e.customDepthMaterial),i2(e.customDepthMaterial,p))});for(let e of d)e.dispose();for(let e of p)e.dispose();for(let e of f)e.dispose();e.removeFromParent(),r.clear(),i.clear(),a.clear(),o.length=0,s.length=0,c.length=0,l.length=0}}async function o2(e,t,n,r){let i=e=>{n&&n(Math.max(0,Math.min(1,e)))};i(.02),await q.ready,i(.06);let a=t===`ultra`?e.assets.desktopGlb:e.assets.mobileGlb,o=t===`ultra`?e.assets.desktopLightmap:e.assets.mobileLightmap,c=e.assets.waterNormal,l=new ie;l.setMeshoptDecoder(q);let u=new f,d=0,p=0,m=0,h=()=>{i(.06+d*.68+p*.18+m*.06)},[g,_,v]=await Promise.all([l.loadAsync(a,e=>{e.lengthComputable&&e.total>0&&(d=Math.min(1,e.loaded/e.total),h())}),u.loadAsync(o).then(e=>(p=1,h(),e)),u.loadAsync(c).then(e=>(m=1,h(),e))]);(function(e){e.channel=1,e.flipY=!1,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=I,e.magFilter=U,e.wrapS=R,e.wrapT=R,e.needsUpdate=!0})(_),function(e){e.wrapS=s,e.wrapT=s,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=I,e.magFilter=U,e.needsUpdate=!0}(v);let y=g.scene;y.name=`ChillPark_Island_Root`,y.updateMatrixWorld(!0);let b=new Set;for(let t of e.landmarks)for(let e of t.pivots)b.add(e.name);for(let t of e.ambientPivots)b.add(t.name);if(e.cutawayRoofs)for(let t of e.cutawayRoofs)b.add(t.name);let x=new Set(_y);for(let e of b)x.add(e);if(e.codexProps)for(let t of e.codexProps)t.nodeName&&x.add(t.nodeName);let S=e.materials,C=new Map,w=new Map,T=new Map,E=[],D=new Set,O=new Set,k=new Set;y.traverse(e=>{b.has(e.name)?(C.set(e.name,e),w.set(e.name,e)):x.has(e.name)?w.set(e.name,e):e.name.startsWith(`Pivot_`)&&!(e instanceof z)&&(C.set(e.name,e),w.set(e.name,e));let t=e2(e,y,b);if(e!==y&&!t&&!x.has(e.name)&&(e.updateMatrix(),e.matrixAutoUpdate=!1),!(e instanceof z))return;if(e.name===`Mesh_Onsen_Waterfall`){e.castShadow=!1,e.receiveShadow=!1;return}let n=Array.isArray(e.material)?e.material:[e.material],r=!!e.geometry?.getAttribute(`uv1`),i=!!e.geometry?.attributes?.color;for(let t of n)t instanceof W&&(i&&!t.vertexColors&&(t.vertexColors=!0,t.needsUpdate=!0),n2(t)?(t.name&&T.set(t.name,t),e.name===`Emissive_1TP_Signal`&&T.set(`Emissive_1TP_Signal`,t),e.castShadow=!1,e.receiveShadow=!1):t2(t.name)?(t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,O.add(t),e.castShadow=!1,e.receiveShadow=t.name===`Mat_Water_Onsen`,e.renderOrder=t.name===`Mat_Water_Onsen`?1:2):r2(e,t)?(t.alphaTest=t.alphaTest>0?t.alphaTest:.45,t.side=2,E.push(e),e.castShadow=!e.name.includes(`Reeds`),e.receiveShadow=!0):t.name===`Mat_Miniature_Enamel`?(t.lightMap=null,t.aoMap=null,i&&(t.vertexColors=!0),t.needsUpdate=!0,k.add(t),e.castShadow=!0,e.receiveShadow=!0):(e.castShadow=!0,e.receiveShadow=!0,gy.has(t.name)||S?.[t.name]?.lightmapped===!1?(t.lightMap=null,t.aoMap=null,k.add(t)):r?(t.aoMap=null,D.add(t)):(t.lightMap=null,t.aoMap=null,k.add(t))))});for(let e of D)k.delete(e);let A=Array.from(D),j=Array.from(O),M=Array.from(k);if(r)for(let e=0;e<M.length;e+=1)py(M[e],r);let N={root:y,pivots:C,namedNodes:w,emissiveMaterials:T,foliageMeshes:E,lightmappedMaterials:A,glassMaterials:j,accentMaterials:M,tierLoaded:t,dispose:a2(y,_,v,C,w,T,E,A,j,M)};return i(1),{world:N,lightmapTex:_,waterNormalTex:v}}var s2=`
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,c2=`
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
uniform float uLightningFlash;

varying vec3 vLocalDir;

${er}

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
  float core = (1.0 - smoothstep(0.02, 0.26, dist)) * present;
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

    // Subtle dawn / golden-hour crepuscular horizon warmth hugging low solar azimuth (dir.y in [0, 0.16])
    float crepGate = smoothstep(-0.04, 0.06, sunD.y)
                   * (1.0 - smoothstep(0.24, 0.48, sunD.y))
                   * (1.0 - smoothstep(0.35, 0.65, nightW))
                   * (1.0 - smoothstep(0.0, 0.20, bpMix))
                   * (1.0 - rainW * 0.72);
    if (crepGate > 0.002 && dir.y > 0.0 && dir.y < 0.16) {
      vec2 sFwd = sunD.xz / max(length(sunD.xz), 1e-4);
      vec2 dHoriz = dir.xz / max(length(dir.xz), 1e-4);
      float azDot = max(dot(dHoriz, sFwd), 0.0);
      if (azDot > 0.001) {
        vec2 sRight = vec2(-sFwd.y, sFwd.x);
        float azLat = dot(dHoriz, sRight);
        float crepElev = smoothstep(0.0, 0.045, dir.y) * (1.0 - smoothstep(0.055, 0.16, dir.y));
        float fanAngle = atan(azLat, dir.y + 0.025);
        float rays = 0.84 + 0.16 * (0.5 + 0.5 * sin(fanAngle * 7.0 + 0.6) * cos(fanAngle * 13.0 - 0.9));
        vec3 crepTint = mix(uSunGlowColor, vec3(1.0, 0.58, 0.28), 0.35);
        float crepStrength = crepGate * crepElev * (pow(azDot, 2.8) * 0.13 + pow(azDot, 9.0) * 0.09) * rays;
        sky += crepTint * crepStrength;
      }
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
        float streak = (1.0 - smoothstep(0.0003, 0.0024, perp)) * tailT * tailT * sin(u * 3.14159265) * smoothstep(0.18, 0.25, dir.y);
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
        if (uLightningFlash > 0.002 && rainW > 0.05 && bpMix < 0.20) {
          float lSlot = floor(t * 0.22);
          vec3 lDir = normalize(vec3(
            sin(lSlot * 4.71 + 0.8),
            0.38 + 0.22 * fract(sin(lSlot * 12.989) * 43758.5),
            cos(lSlot * 3.17 - 0.4)
          ));
          float lGate = clamp(uLightningFlash, 0.0, 1.0)
                      * (1.0 - smoothstep(0.0, 0.20, bpMix))
                      * smoothstep(0.15, 0.45, rainW);
          float lAlign = max(dot(dir, lDir), 0.0);
          float lCore = (lAlign * lAlign) * (lAlign * lAlign);
          cloudCol += vec3(0.66, 0.76, 1.0) * min(lGate * (0.14 + 0.31 * lCore) * (0.55 + 0.45 * edgeLit), 0.45);
        }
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
    float bpArc = max(max(latLine * 0.13, lonLine * 0.08), bpRidgeLine * 0.14);
    bpSky += vec3(0.42, 0.68, 0.96) * bpArc;
    sky = mix(sky, bpSky, bpMix);
  }

  // Exact zero-seam horizon clamp matching Ocean outer skirt in natural & Blueprint modes
  vec3 horizonBase = mix(uHorizonColor, BP_HORIZON, bpMix);
  sky = mix(horizonBase, sky, smoothstep(-0.006, 0.008, dir.y));
  sky = applyFilmGrade(sky, uFilmGrade, bpMix);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function l2(e){let t=new S(280,32,16),n=new d({name:`Mat_SkyDome`,side:1,depthWrite:!1,fog:!1,uniforms:{uTime:e.uTime,uSunDir:e.uSunDir,uMoonDir:e.uMoonDir,uSkyZenith:e.uSkyZenith,uSkyMid:e.uSkyMid,uHorizonColor:e.uHorizonColor,uSunGlowColor:e.uSunGlowColor,uNightWarmTint:e.uNightWarmTint,uEnvWeights:e.uEnvWeights,uWeather:e.uWeather,uWindDir:e.uWindDir,uBlueprintMix:e.uBlueprintMix,uCloudCover:e.uCloudCover,uNightWeight:e.uNightWeight,uLightningFlash:e.uLightningFlash,uFilmGrade:e.uFilmGrade},vertexShader:s2,fragmentShader:c2});n.customProgramCacheKey=()=>`cp-sky-v4`;let r=new z(t,n);return r.name=`Sky_Dome`,r.frustumCulled=!1,r.renderOrder=-10,r.castShadow=!1,r.receiveShadow=!1,r}var u2=`chillpark_home_prefs_v1`,d2=`chillpark_codex_v2`,f2=.86,p2=.001,m2=Array.isArray(J.codexProps)?J.codexProps.map(e=>e.id):[],h2=new Set(m2),g2=m2.length,_2=[null,`hq`,`jp`,`ielts8`,`1takepass`,`workout`,`pillsreminder`],e4={hq:1,jp:2,ielts8:3,"1takepass":4,workout:5,pillsreminder:6};function t4(e){let t=(e%1+1)%1;return t===0?0:t}function n4(e){return e===0||e===1||e===2||e===3}function r4(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&n4(t)?t:null}function i4(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=6?t:null}function a4(e){return e===`1`||e===`true`?!0:e===`0`||e===`false`?!1:null}function o4(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=g2?t:null}function s4(e){return e===`classic`||e===`noir`||e===`fuji`||e===`kodak`}function c4(e){if(e===null)return null;let t=e.trim().toLowerCase();return t===``?null:s4(t)?t:t===`0`?gn[0]:t===`1`?gn[1]:t===`2`?gn[2]:t===`3`?gn[3]:null}function l4(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r=0;r<e.length;r+=1){let i=e[r];typeof i==`string`&&h2.has(i)&&!t.has(i)&&(t.add(i),n.push(i))}return n}function u4(){try{if(typeof window>`u`||!window.localStorage)return[];let e=window.localStorage.getItem(d2);if(!e)return[];let t=JSON.parse(e);if(Array.isArray(t))return l4(t);if(t&&typeof t==`object`){let e=t;if(Array.isArray(e.found))return l4(e.found);if(Array.isArray(e.discoveredIds))return l4(e.discoveredIds)}return[]}catch{return[]}}function d4(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(d2,JSON.stringify({v:2,found:e,celebrated:g2>0&&e.length>=g2,updatedAt:Date.now()}))}catch{}}function f4(){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.removeItem(d2)}catch{}}function p4(){try{if(typeof window>`u`||!window.localStorage)return{};let e=window.localStorage.getItem(u2);if(!e)return{};let t=JSON.parse(e);if(!t||typeof t!=`object`)return{};let n={};return(t.lang===`zh`||t.lang===`en`)&&(n.lang=t.lang),(t.quality===`eco`||t.quality===`ultra`)&&(n.quality=t.quality),n4(t.targetSeason)&&(n.targetSeason=t.targetSeason),s4(t.filmGrade)&&(n.filmGrade=t.filmGrade),n}catch{return{}}}function m4(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(u2,JSON.stringify(e))}catch{}}function h4(){if(typeof window>`u`||!window.location)return{quality:null,lang:null,timePhase:null,season:null,station:null,cutaway:null,cinemaTour:null,codexCount:null,blueprintMode:null,zenMode:null,filmGrade:null};let e=new URLSearchParams(window.location.search),t=e.get(`quality`),n=e.get(`lang`),r=e.get(`time`),i=r!==null&&r!==``?Number(r):NaN;return{quality:t===`eco`||t===`ultra`?t:null,lang:n===`zh`||n===`en`?n:null,timePhase:Number.isFinite(i)?t4(i):null,season:r4(e.get(`season`)),station:i4(e.get(`station`)),cutaway:a4(e.get(`cutaway`)),cinemaTour:a4(e.get(`tour`)),codexCount:o4(e.get(`codex`)),blueprintMode:a4(e.get(`blueprint`)),zenMode:a4(e.get(`zen`)),filmGrade:c4(e.get(`film`))}}function g4(e,t){return e===t||e.source===t.source&&e.tempC===t.tempC&&e.weatherCode===t.weatherCode&&e.windKmh===t.windKmh&&e.rainWeight===t.rainWeight&&e.mistWeight===t.mistWeight&&e.windNorm===t.windNorm&&e.isDay===t.isDay&&e.labelZh===t.labelZh&&e.labelEn===t.labelEn&&e.updatedAt===t.updatedAt}function _4(e,t){let n=p4(),r=h4(),i={...n},a=r.season??n.targetSeason??0,o=r.station??0,s=_2[o]??null,c=r.codexCount===null?u4():m2.slice(0,r.codexCount),l=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,u={ready:!1,mode:`boot`,station:o,focusedLandmark:s,lang:r.lang??n.lang??`zh`,quality:r.quality??n.quality??e,isMobileViewport:typeof window<`u`&&window.innerWidth<768,timePhase:r.timePhase??f2,season:a,targetSeason:a,weatherSyncEnabled:!0,weather:t,audioState:`idle`,mechanicPulseCount:{hq:0,jp:0,ielts8:0,"1takepass":0,workout:0,pillsreminder:0},reducedMotion:l?l.matches:!1,cutaway:r.cutaway??!1,cinemaTour:r.cinemaTour??!1,discoveredIds:c,activeCodexId:null,musicMood:null,fireworksActive:!1,blueprintMode:r.blueprintMode??!1,zenMode:r.zenMode??!1,filmGrade:r.filmGrade??n.filmGrade??`classic`},d=new Set;function f(e){let t=u;u=e;for(let e of d)e(u,t)}return l&&typeof l.addEventListener==`function`&&l.addEventListener(`change`,e=>{if(u.reducedMotion===e.matches)return;let t=e.matches?u.targetSeason:u.season;f({...u,reducedMotion:e.matches,season:t})}),{getState:()=>u,subscribe(e){return d.add(e),()=>{d.delete(e)}},setReady(e){if(u.ready===e)return;let t=e&&u.mode===`boot`?u.focusedLandmark===null?`overview`:`focus`:u.mode;f({...u,ready:e,mode:t})},setMode(e){if(e===`overview`){if(u.mode===`overview`&&u.station===0&&u.focusedLandmark===null)return;f({...u,mode:`overview`,station:0,focusedLandmark:null})}else u.mode!==e&&f({...u,mode:e})},setStation(e,t=!1){let n=Math.max(0,Math.min(6,Math.round(e))),r=n>0&&t?_2[n]:null,i=u.mode===`boot`?`boot`:n===0?`overview`:t?`focus`:`rail_scrub`;(u.station!==n||u.focusedLandmark!==r||u.mode!==i)&&f({...u,station:n,focusedLandmark:r,mode:i})},focusLandmark(e){let t=e===null?0:e4[e],n=u.mode===`boot`?`boot`:e===null?`overview`:`focus`;(u.focusedLandmark!==e||u.station!==t||u.mode!==n)&&f({...u,focusedLandmark:e,station:t,mode:n})},triggerMechanic(e){f({...u,mechanicPulseCount:{...u.mechanicPulseCount,[e]:u.mechanicPulseCount[e]+1}})},setLang(e){u.lang!==e&&(i.lang=e,m4(i),f({...u,lang:e}))},setQuality(e){u.quality!==e&&(i.quality=e,m4(i),f({...u,quality:e}))},setMobileViewport(e){u.isMobileViewport!==e&&f({...u,isMobileViewport:e})},setTimePhase(e){if(!Number.isFinite(e))return;let t=t4(e);Math.abs(t-u.timePhase)<1e-6||f({...u,timePhase:t})},setSeasonTarget(e){let t=u.reducedMotion?e:u.season,n=u.targetSeason!==e;(n||u.season!==t)&&(n&&(i.targetSeason=e,m4(i)),f({...u,targetSeason:e,season:t}))},stepSeasonContinuous(e){let t=(u.season%4+4)%4,n=u.targetSeason,r=(n-t+6)%4-2;if(r<=-2+1e-9&&(r=2),Math.abs(r)<p2){u.season!==n&&f({...u,season:n});return}if(u.reducedMotion){f({...u,season:n});return}if(!Number.isFinite(e)||e<=0)return;let i=r*(1-Math.exp(-3.6*(e>.1?.1:e))),a=Math.abs(r-i)<p2?n:((t+i)%4+4)%4;a!==u.season&&f({...u,season:a})},setWeatherSyncEnabled(e){u.weatherSyncEnabled!==e&&f({...u,weatherSyncEnabled:e})},setWeather(e){g4(u.weather,e)||f({...u,weather:e})},setAudioState(e){u.audioState!==e&&f({...u,audioState:e})},setCutaway(e){let t=!!e;!!u.cutaway!==t&&f({...u,cutaway:t})},toggleCutaway(){let e=!u.cutaway;return f({...u,cutaway:e}),e},setCinemaTour(e){let t=!!e;!!u.cinemaTour!==t&&f({...u,cinemaTour:t})},toggleCinemaTour(){let e=!u.cinemaTour;return f({...u,cinemaTour:e}),e},discoverCodex(e){let t=u.discoveredIds??[];if(!h2.has(e)||t.includes(e))return{isNew:!1,completedNow:!1,total:t.length};let n=t.length,r=[...t,e],i=r.length,a=g2>0&&n===g2-1&&i===g2;return d4(r),f({...u,discoveredIds:r}),{isNew:!0,completedNow:a,total:i}},resetCodex(){f4(),(u.discoveredIds??[]).length!==0&&f({...u,discoveredIds:[]})},setActiveCodex(e){let t=e!==null&&h2.has(e)?e:null;(u.activeCodexId??null)!==t&&f({...u,activeCodexId:t})},setMusicMood(e){let t=e!==null&&(e===`hearth`||e===`rain`||e===`lofi`)?e:null;(u.musicMood??null)!==t&&f({...u,musicMood:t})},setFireworksActive(e){let t=!!e;!!u.fireworksActive!==t&&f({...u,fireworksActive:t})},setBlueprintMode(e){let t=!!e;!!u.blueprintMode!==t&&f({...u,blueprintMode:t})},toggleBlueprintMode(){let e=!u.blueprintMode;return f({...u,blueprintMode:e}),e},setZenMode(e){let t=!!e;!!u.zenMode!==t&&f({...u,zenMode:t})},toggleZenMode(){let e=!u.zenMode;return f({...u,zenMode:e}),e},setFilmGrade(e){s4(e)&&(u.filmGrade??`classic`)!==e&&(i.filmGrade=e,m4(i),f({...u,filmGrade:e}))},cycleFilmGrade(){let e=u.filmGrade??`classic`,t=gn[(gn.indexOf(e)+1)%gn.length];return t!==e&&(i.filmGrade=t,m4(i),f({...u,filmGrade:t})),t}}}var e3=`http://www.w3.org/2000/svg`,t3=64,n3=.45,r3=.22;function i3(e){let t=document.createElementNS(e3,`svg`);t.setAttribute(`class`,`hud-icon`),t.setAttribute(`viewBox`,`0 0 16 16`),t.setAttribute(`aria-hidden`,`true`);for(let n=0;n<e.length;n+=1){let r=document.createElementNS(e3,`path`);r.setAttribute(`d`,e[n]),t.appendChild(r)}return t}function a3(e,t,n){let r=new Map;for(let e=0;e<t.landmarks.length;e+=1){let n=t.landmarks[e];r.set(n.id,n)}let i=document.createElement(`div`);i.className=`mobile-sheet-backdrop`,i.setAttribute(`aria-hidden`,`true`);let a=document.createElement(`aside`);a.className=`portal-sheet`,a.setAttribute(`data-portal-sheet`,``),a.setAttribute(`role`,`region`),a.setAttribute(`aria-modal`,`false`),a.setAttribute(`aria-hidden`,`true`),a.setAttribute(`aria-labelledby`,`portal-sheet-title`),a.tabIndex=-1;let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`sheet-drag-pill`,o.appendChild(s);let c=document.createElement(`div`);c.className=`portal-body portal-sheet-body`;let l=document.createElement(`div`);l.className=`portal-header`;let u=document.createElement(`div`);u.className=`portal-title-group`;let d=document.createElement(`h2`);d.className=`portal-title`,d.id=`portal-sheet-title`;let f=document.createElement(`span`);f.className=`portal-route tnum`,u.append(d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`portal-close`,p.setAttribute(`data-sheet-close`,``),p.appendChild(i3([`M4 4L12 12`,`M12 4L4 12`])),l.append(u,p);let m=document.createElement(`p`);m.className=`portal-summary`;let h=document.createElement(`div`);h.className=`portal-actions`;let g=document.createElement(`button`);g.type=`button`,g.className=`portal-replay`,g.setAttribute(`data-replay-mechanic`,``),g.appendChild(i3([`M13 8a5 5 0 1 1-1.4-3.46`,`M13 3v3.5H9.5`]));let _=document.createElement(`span`);g.appendChild(_);let v=document.createElement(`div`);v.className=`portal-micro`,v.setAttribute(`data-portal-micro`,``);let y=document.createElement(`a`);y.className=`portal-cta`,y.setAttribute(`data-portal-cta`,``),y.href=`/`;let b=document.createElement(`span`);y.append(b,i3([`M4.5 11.5L11.5 4.5`,`M6 4.5H11.5V10`])),h.append(g,v,y),c.append(l,m,h),a.append(o,c),e.append(i,a);let x=null,S=null,C=!1,w=null,T=!1,E=null,D=0,O=0,k=0,A=0,j=0;function M(){A=0,j=0,a.classList.remove(`is-dragging`),a.style.setProperty(`--dy`,`0px`)}function N(){C&&n.onClose()}function P(){C&&n.onClose()}function F(){x!==null&&n.onReplayMechanic(x)}function I(e){if(C&&E===null&&(e.button===0||e.pointerType!==`mouse`)){E=e.pointerId,D=e.clientY,O=e.clientY,k=e.timeStamp,A=0,j=0,a.classList.add(`is-dragging`);try{o.setPointerCapture(e.pointerId)}catch{}}}function ee(e){if(E===null||e.pointerId!==E)return;let t=e.clientY-D,n=Math.max(1,e.timeStamp-k);j=(e.clientY-O)/n,O=e.clientY,k=e.timeStamp,A=t<0?t*r3:t,a.style.setProperty(`--dy`,`${A.toFixed(1)}px`)}function L(e,t){if(E===null||e.pointerId!==E)return;let r=E;E=null;try{o.hasPointerCapture(r)&&o.releasePointerCapture(r)}catch{}let i=!t&&(A>t3||j>n3);M(),i&&C&&n.onClose()}function R(e){L(e,!1)}function z(e){L(e,!0)}function B(e){if(!C||e.key!==`Tab`)return;let t=a.querySelectorAll(`button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])`),n=[];for(let e=0;e<t.length;e+=1)t[e].offsetParent!==null&&n.push(t[e]);if(n.length===0)return;let r=n[0],i=n[n.length-1],o=document.activeElement;e.shiftKey&&(o===r||o===a)?(e.preventDefault(),i.focus()):!e.shiftKey&&o===i&&(e.preventDefault(),r.focus())}return i.addEventListener(`click`,N),p.addEventListener(`click`,P),g.addEventListener(`click`,F),o.addEventListener(`pointerdown`,I),o.addEventListener(`pointermove`,ee),o.addEventListener(`pointerup`,R),o.addEventListener(`pointercancel`,z),a.addEventListener(`keydown`,B),{sync:function(e,t){if(T||e===x&&t===S)return;let s=_o(t),l=e!==null&&r.has(e),u=t!==S,h=e!==x;if(u&&(p.setAttribute(`aria-label`,s.portal.close),_.textContent=s.portal.replayMechanic,a.setAttribute(`aria-label`,s.aria.portalRegion),o.setAttribute(`title`,s.portal.dragToClose)),l&&e!==null&&(h||u)){let n=r.get(e);if(n){let e=n.copy[t];d.textContent=e.title,f.textContent=n.route,m.textContent=e.summary,_.textContent=e.mechanicLabel||s.portal.replayMechanic,g.setAttribute(`title`,e.mechanicLabel),g.setAttribute(`aria-label`,`${s.portal.replayMechanic}${t===`zh`?`：`:`: `}${e.mechanicLabel}`),y.setAttribute(`href`,n.route),b.textContent=e.cta.replace(/\s*[↗→]\s*$/u,``).trim()}}let D=C?x:null,O=l?e:null;if(l!==C){if(C=l,l){let e=document.activeElement;w=e instanceof HTMLElement&&!a.contains(e)?e:null,M(),c.scrollTop=0,i.classList.add(`is-open`),a.classList.add(`is-open`),a.setAttribute(`aria-hidden`,`false`),queueMicrotask(()=>{!T&&C&&a.focus({preventScroll:!0})})}else{E=null,M(),i.classList.remove(`is-open`),a.classList.remove(`is-open`),a.setAttribute(`aria-hidden`,`true`);let e=w;w=null,e&&e.isConnected&&e.focus({preventScroll:!0})}}else l&&h&&(c.scrollTop=0);x=e,S=t,n.onLandmarkChange&&(O!==D||O!==null&&u)&&n.onLandmarkChange(O,v,t)},getMicroSlot:function(){return v},dispose:function(){T||(T=!0,C&&n.onLandmarkChange&&n.onLandmarkChange(null,v,S??`zh`),i.removeEventListener(`click`,N),p.removeEventListener(`click`,P),g.removeEventListener(`click`,F),o.removeEventListener(`pointerdown`,I),o.removeEventListener(`pointermove`,ee),o.removeEventListener(`pointerup`,R),o.removeEventListener(`pointercancel`,z),a.removeEventListener(`keydown`,B),i.remove(),a.remove())}}}var o3=`http://www.w3.org/2000/svg`,s3=[0,1,2,3],c3=2600;function l3(e,t,n,r){let i=_o(e)[t];return typeof i==`string`&&i.length>0?i:e===`zh`?n:r}function u3(e,t=``){let n=document.createElementNS(o3,`svg`);n.setAttribute(`class`,t?`hud-icon ${t}`:`hud-icon`),n.setAttribute(`viewBox`,`0 0 16 16`),n.setAttribute(`aria-hidden`,`true`);for(let t=0;t<e.length;t+=1){let r=document.createElementNS(o3,`path`);r.setAttribute(`d`,e[t]),n.appendChild(r)}return n}function d3(e){let t=document.createElement(`span`);return t.className=`hud-tool-kbd tnum`,t.setAttribute(`aria-hidden`,`true`),t.textContent=e,t}function f3(e){return Number.isFinite(e)?e<0?0:e>.99?.99:e:.86}function p3(e,t,n){e.replaceChildren();let r=document.createElement(`header`);r.className=`hud-topbar`;let i=document.createElement(`div`);i.className=`hud-brand-pill`;let a=document.createElement(`button`);a.type=`button`,a.className=`hud-brand-btn`,a.append(u3([`M2 12.5H14`,`M3.5 11L6 8.5H10.5L12.5 11`,`M6.5 8.5V4H8.5V8.5`,`M8.5 6.5H12`]));let o=document.createElement(`span`);o.className=`hud-brand-name`,o.textContent=`ChillPark`;let s=document.createElement(`span`);s.className=`hud-brand-sub`,a.append(o,s);let c=document.createElement(`span`);c.className=`hud-divider`,c.setAttribute(`aria-hidden`,`true`);let l=document.createElement(`div`);l.className=`hud-weather-badge`,l.setAttribute(`data-live`,`false`);let u=document.createElement(`span`);u.className=`hud-weather-dot`,u.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hud-weather-text tnum`,l.append(u,d),i.append(a,c,l);let f=document.createElement(`div`);f.className=`hud-utility-pill`;let p=document.createElement(`button`);p.id=`hud-codex-btn`,p.type=`button`,p.className=`hud-util-btn hud-codex-btn`,p.setAttribute(`aria-haspopup`,`dialog`);let m=document.createElement(`span`);m.className=`hud-codex-label`;let h=document.createTextNode(` `),g=document.createElement(`span`);g.className=`hud-codex-count tnum`,g.textContent=`0/${t.codexProps?.length||16}`,p.append(m,h,g);let _=document.createElement(`button`);_.id=`hud-tools-btn`,_.type=`button`,_.className=`hud-util-btn hud-tools-btn`,_.setAttribute(`aria-haspopup`,`menu`),_.setAttribute(`aria-expanded`,`false`),_.setAttribute(`aria-controls`,`hud-tools-popover`);let v=document.createElement(`span`);v.className=`hud-tools-label`;let y=u3([`M4.5 6.2L8 9.8L11.5 6.2`],`hud-tools-chevron`);_.append(v,y);let b=document.createElement(`button`);b.type=`button`,b.className=`hud-util-btn`,b.setAttribute(`data-quality-toggle`,``),b.setAttribute(`aria-pressed`,`false`),b.appendChild(u3([`M8 2.2L13.2 5.2L8 8.2L2.8 5.2Z`,`M2.8 8.2L8 11.2L13.2 8.2`,`M2.8 11L8 14L13.2 11`],`hud-quality-icon`));let x=document.createElement(`span`);b.appendChild(x);let S=document.createElement(`button`);S.type=`button`,S.className=`hud-util-btn hud-audio-btn`,S.setAttribute(`data-audio-toggle`,``),S.setAttribute(`aria-pressed`,`false`),S.setAttribute(`data-audio-state`,`idle`),S.append(u3([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 5.6A3.2 3.2 0 0 1 11.2 10.4`,`M12.9 3.8A5.6 5.6 0 0 1 12.9 12.2`],`hud-audio-icon-on`),u3([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 6.2L14 9`,`M14 6.2L11.2 9`],`hud-audio-icon-off`));let C=document.createElement(`span`);C.className=`hud-audio-label`,S.appendChild(C);let w=document.createElement(`button`);w.type=`button`,w.className=`hud-util-btn`,w.setAttribute(`data-lang-toggle`,``);let T=document.createElement(`span`);T.className=`hud-lang-seg`;let E=document.createElement(`span`);E.className=`hud-lang-code`,E.textContent=`繁`;let D=document.createElement(`span`);D.className=`hud-lang-sep`,D.textContent=`/`,D.setAttribute(`aria-hidden`,`true`);let O=document.createElement(`span`);O.className=`hud-lang-code`,O.textContent=`EN`,T.append(E,D,O),w.appendChild(T),f.append(p,_,b,S,w),r.append(i,f);let k=document.createElement(`div`);k.className=`hud-dock`;let A=document.createElement(`section`);A.className=`hud-atmosphere`;let j=document.createElement(`div`);j.className=`hud-seasons`,j.setAttribute(`role`,`group`);let M=[];for(let e=0;e<s3.length;e+=1){let t=s3[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-season-btn`,n.setAttribute(`data-season`,String(t)),n.setAttribute(`aria-pressed`,`false`),j.appendChild(n),M.push(n)}let N=document.createElement(`span`);N.className=`hud-divider`,N.setAttribute(`aria-hidden`,`true`);let P=document.createElement(`div`);P.className=`hud-time-group`;let F=document.createElement(`span`);F.className=`hud-time-readout`;let I=document.createElement(`span`),ee=document.createElement(`span`);ee.className=`hud-time-clock tnum`,F.append(I,ee);let L=document.createElement(`input`);L.type=`range`,L.className=`hud-time-slider`,L.min=`0`,L.max=`0.99`,L.step=`0.01`,L.value=`0.86`,L.setAttribute(`data-time-slider`,``);let R=document.createElement(`div`);R.className=`hud-time-presets`;let z=[];for(let e=0;e<ho.length;e+=1){let t=ho[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-preset-btn`,n.setAttribute(`data-time-preset`,t.phase.toFixed(2)),R.appendChild(n),z.push(n)}P.append(F,L,R);let B=document.createElement(`span`);B.className=`hud-divider`,B.setAttribute(`aria-hidden`,`true`);let V=document.createElement(`button`);V.type=`button`,V.className=`hud-weather-toggle`,V.setAttribute(`data-weather-toggle`,``),V.setAttribute(`aria-pressed`,`false`),V.appendChild(u3([`M4.5 11.5H11.8A2.4 2.4 0 0 0 12 6.7A3.6 3.6 0 0 0 5.1 5.6A2.9 2.9 0 0 0 4.5 11.5Z`]));let H=document.createElement(`span`);H.className=`hud-weather-toggle-label`,V.appendChild(H),A.append(j,N,P,B,V);let U=document.createElement(`button`);U.type=`button`,U.className=`hud-atmo-trigger`,U.setAttribute(`data-atmo-popover-toggle`,``),U.setAttribute(`aria-expanded`,`false`),U.appendChild(u3([`M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5`,`M4.1 4.1L5.2 5.2M10.8 10.8L11.9 11.9M11.9 4.1L10.8 5.2M5.2 10.8L4.1 11.9`,`M8 5.5A2.5 2.5 0 1 0 8 10.5A2.5 2.5 0 1 0 8 5.5Z`]));let te=document.createElement(`nav`);te.className=`hud-rail`;let W=[],ne=[],re=1+t.landmarks.length;for(let e=0;e<re;e+=1){let t=document.createElement(`button`);t.type=`button`,t.className=`hud-station-btn`,t.setAttribute(`data-station`,String(e));let n=document.createElement(`span`);n.className=`hud-station-code tnum`,n.textContent=ts(e);let r=document.createElement(`span`);r.className=`hud-station-label`,t.append(n,r),te.appendChild(t),W.push(t),ne.push(r)}k.append(A,te,U);let G=document.createElement(`div`);G.id=`hud-tools-popover`,G.className=`hud-tools-popover`,G.setAttribute(`role`,`menu`),G.setAttribute(`aria-hidden`,`true`);let K=document.createElement(`button`);K.id=`tool-cutaway-btn`,K.type=`button`,K.className=`hud-tool-row`,K.setAttribute(`role`,`menuitemcheckbox`),K.setAttribute(`aria-checked`,`false`),K.appendChild(u3([`M2.5 6.8L8 3L13.5 6.8`,`M4 8V13H12V8`,`M6.5 13V9.5H9.5V13`]));let ie=document.createElement(`span`);ie.className=`hud-tool-label`;let q=document.createElement(`span`);q.className=`hud-tool-state`,K.append(ie,q,d3(`C`));let J=document.createElement(`button`);J.id=`tool-tour-btn`,J.type=`button`,J.className=`hud-tool-row`,J.setAttribute(`role`,`menuitemcheckbox`),J.setAttribute(`aria-checked`,`false`),J.appendChild(u3([`M3 5.2H10.5V10.8H3Z`,`M10.5 7L13.5 5.4V10.6L10.5 9`]));let ae=document.createElement(`span`);ae.className=`hud-tool-label`;let oe=document.createElement(`span`);oe.className=`hud-tool-state`,J.append(ae,oe,d3(`T`));let Y=document.createElement(`button`);Y.id=`tool-postcard-btn`,Y.type=`button`,Y.className=`hud-tool-row`,Y.setAttribute(`role`,`menuitem`),Y.appendChild(u3([`M2.5 4.8H5.4L6.5 3.4H9.5L10.6 4.8H13.5V12.2H2.5Z`,`M8 6.4A2.1 2.1 0 1 0 8 10.6A2.1 2.1 0 1 0 8 6.4Z`]));let X=document.createElement(`span`);X.className=`hud-tool-label`;let Z=document.createElement(`span`);Z.className=`hud-tool-state tnum`,Z.textContent=`2x PNG`,Y.append(X,Z,d3(`P`));let se=document.createElement(`button`);se.id=`tool-blueprint-btn`,se.type=`button`,se.className=`hud-tool-row`,se.setAttribute(`role`,`menuitemcheckbox`),se.setAttribute(`aria-checked`,`false`),se.appendChild(u3([`M2.5 3H11.5V13H2.5Z`,`M11.5 5H13.5V13H11.5`,`M4.8 8.2L7 6L9.2 8.2`,`M5.4 8.2V10.6H8.6V8.2`]));let ce=document.createElement(`span`);ce.className=`hud-tool-label`;let le=document.createElement(`span`);le.className=`hud-tool-state`,se.append(ce,le,d3(`B`));let ue=document.createElement(`button`);ue.id=`tool-zen-btn`,ue.type=`button`,ue.className=`hud-tool-row`,ue.setAttribute(`role`,`menuitem`),ue.appendChild(u3([`M3 6V3.5A0.5 0.5 0 0 1 3.5 3H6`,`M10 3H12.5A0.5 0.5 0 0 1 13 3.5V6`,`M13 10V12.5A0.5 0.5 0 0 1 12.5 13H10`,`M6 13H3.5A0.5 0.5 0 0 1 3 12.5V10`]));let de=document.createElement(`span`);de.className=`hud-tool-label`,ue.append(de,d3(`H`));let fe=document.createElement(`button`);fe.id=`tool-lanterns-btn`,fe.type=`button`,fe.className=`hud-tool-row`,fe.setAttribute(`role`,`menuitem`),fe.appendChild(u3([`M5.3 11.4L4.1 6.6C4.1 4.3 5.8 2.6 8 2.6C10.2 2.6 11.9 4.3 11.9 6.6L10.7 11.4Z`,`M8 7.8V9.8`,`M6.4 13.4H9.6`]));let pe=document.createElement(`span`);pe.className=`hud-tool-label`,fe.append(pe,d3(`L`));let me=document.createElement(`button`);me.id=`tool-film-btn`,me.type=`button`,me.className=`hud-tool-row`,me.setAttribute(`role`,`menuitem`),me.appendChild(u3([`M2.5 3.5H13.5V12.5H2.5Z`,`M5 3.5V12.5`,`M11 3.5V12.5`,`M2.5 6.5H5`,`M2.5 9.5H5`,`M11 6.5H13.5`,`M11 9.5H13.5`]));let he=document.createElement(`span`);he.className=`hud-tool-label`;let ge=document.createElement(`span`);ge.className=`hud-tool-state hud-tool-film-state`,me.append(he,ge,d3(`F`)),G.append(K,J,Y,se,ue,fe,me);let _e=document.createElement(`button`);_e.id=`cinema-tour-banner`,_e.type=`button`,_e.className=`cinema-tour-banner`,_e.setAttribute(`aria-hidden`,`true`),_e.tabIndex=-1;let et=document.createElement(`span`);et.className=`cinema-tour-dot`,et.setAttribute(`aria-hidden`,`true`);let tt=document.createElement(`span`);_e.append(et,tt);let nt=document.createElement(`aside`);nt.id=`codex-story-pill`,nt.className=`codex-story-pill`,nt.setAttribute(`role`,`region`),nt.setAttribute(`aria-hidden`,`true`);let rt=document.createElement(`div`);rt.className=`codex-story-head`;let it=document.createElement(`div`);it.className=`codex-story-meta`;let at=document.createElement(`span`);at.className=`codex-story-badge tnum`;let ot=document.createElement(`h3`);ot.className=`codex-story-title`,it.append(at,ot);let st=document.createElement(`button`);st.type=`button`,st.className=`codex-story-close`,st.appendChild(u3([`M4 4L12 12`,`M12 4L4 12`])),rt.append(it,st);let ct=document.createElement(`p`);ct.className=`codex-story-text`;let lt=document.createElement(`div`);lt.className=`codex-story-foot`;let ut=document.createElement(`span`);ut.className=`codex-story-landmark`;let dt=document.createElement(`button`);dt.type=`button`,dt.className=`codex-story-jump`,lt.append(ut,dt),nt.append(rt,ct,lt);let ft=document.createElement(`div`);ft.id=`hud-toast`,ft.className=`hud-toast`,ft.setAttribute(`role`,`status`),ft.setAttribute(`aria-live`,`polite`),ft.setAttribute(`aria-hidden`,`true`);let pt=document.createElement(`button`);pt.id=`hud-zen-restore`,pt.type=`button`,pt.className=`hud-zen-restore`,pt.hidden=!0,pt.tabIndex=-1,pt.setAttribute(`aria-hidden`,`true`),pt.appendChild(u3([`M1.8 8C3.2 5.2 5.4 3.8 8 3.8C10.6 3.8 12.8 5.2 14.2 8C12.8 10.8 10.6 12.2 8 12.2C5.4 12.2 3.2 10.8 1.8 8Z`,`M8 6.1A1.9 1.9 0 1 0 8 9.9A1.9 1.9 0 1 0 8 6.1Z`]));let mt=document.createElement(`div`);mt.id=`hover-beacon`,mt.className=`hover-beacon`,mt.setAttribute(`aria-hidden`,`true`);let ht=document.createElement(`span`);ht.className=`hover-beacon-dot`,ht.setAttribute(`aria-hidden`,`true`);let gt=document.createElement(`span`);gt.className=`hover-beacon-title`;let _t=document.createElement(`span`);_t.className=`hover-beacon-sep`,_t.setAttribute(`aria-hidden`,`true`),_t.textContent=`·`;let Q=document.createElement(`span`);Q.className=`hover-beacon-hint`,mt.append(ht,gt,_t,Q);let en=document.createElement(`div`);en.id=`hud-shortcuts-backdrop`,en.className=`hud-shortcuts-backdrop`,en.setAttribute(`aria-hidden`,`true`),en.hidden=!0;let tn=document.createElement(`section`);tn.id=`hud-shortcuts-modal`,tn.className=`hud-shortcuts-modal`,tn.setAttribute(`role`,`dialog`),tn.setAttribute(`aria-modal`,`true`),tn.setAttribute(`aria-labelledby`,`hud-shortcuts-title`),tn.setAttribute(`aria-describedby`,`hud-shortcuts-subtitle`),tn.setAttribute(`aria-hidden`,`true`),tn.tabIndex=-1,tn.hidden=!0;let nn=document.createElement(`header`);nn.className=`hud-shortcuts-header`;let rn=document.createElement(`div`);rn.className=`hud-shortcuts-heading`;let an=document.createElement(`h2`);an.id=`hud-shortcuts-title`,an.className=`hud-shortcuts-title`;let on=document.createElement(`p`);on.id=`hud-shortcuts-subtitle`,on.className=`hud-shortcuts-subtitle`,rn.append(an,on);let sn=document.createElement(`button`);sn.id=`hud-shortcuts-close`,sn.type=`button`,sn.className=`hud-shortcuts-close`,sn.appendChild(u3([`M4 4L12 12`,`M12 4L4 12`])),nn.append(rn,sn);let cn=document.createElement(`ul`);cn.className=`hud-shortcuts-grid`;let ln=[];tn.append(nn,cn);let un=document.createElement(`div`);un.className=`sr-only`,un.setAttribute(`role`,`status`),un.setAttribute(`aria-live`,`polite`),un.setAttribute(`aria-atomic`,`true`),e.append(r,G,_e,nt,ft,mt,pt,en,tn,k,un);let dn=a3(e,t,{onClose:n.onCloseFocus,onReplayMechanic:n.onReplayMechanic,onLandmarkChange:n.onPortalLandmarkChange}),fn=new Map,pn=t.codexProps??[],mn=pn.length>0?pn.length:16;for(let e=0;e<pn.length;e+=1)fn.set(pn[e].id,pn[e]);let hn=document.getElementById(`lcp-preloader`),gn=document.getElementById(`lcp-progress-fill`),_n=hn?.querySelector(`.lcp-track`)??null,er=document.getElementById(`meta-theme-color`),$=null,tr=-1,nr=!1,rr=null,ir=null,ar=!1,or=!1,sr=!1,cr=null,lr=0,ur=null,dr=!1,fr=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,pr=!1,mr=``,hr=``,gr=``,_r=0,ei=0,ti=NaN,ni=NaN;function ri(){pr&&(pr=!1,mt.classList.remove(`is-visible`))}function ii(e){ar!==e&&(ar=e,A.classList.toggle(`is-popover-open`,e),U.setAttribute(`aria-expanded`,e?`true`:`false`))}function ai(e){or!==e&&(or=e,G.classList.toggle(`is-open`,e),G.setAttribute(`aria-hidden`,e?`false`:`true`),_.setAttribute(`aria-expanded`,e?`true`:`false`),e?(document.addEventListener(`pointerdown`,li,!0),document.addEventListener(`keydown`,ui)):(document.removeEventListener(`pointerdown`,li,!0),document.removeEventListener(`keydown`,ui)))}function oi(e){if(sr&&!e.isComposing){if(e.key===`Escape`){if(e.repeat)return;e.preventDefault(),e.stopPropagation(),ci()}else e.key===`Tab`&&(e.preventDefault(),sn.focus({preventScroll:!0}))}}function si(e){if(dr&&e)return!1;if(sr===e)return sr;if(sr=e,e){or&&ai(!1),ar&&ii(!1),ri();let e=document.activeElement;cr=e instanceof HTMLElement&&!tn.contains(e)?e:null,en.hidden=!1,en.classList.add(`is-open`),tn.hidden=!1,tn.classList.add(`is-open`),tn.setAttribute(`aria-hidden`,`false`),tn.scrollTop=0,document.addEventListener(`keydown`,oi,!0),queueMicrotask(()=>{!dr&&sr&&tn.focus({preventScroll:!0})})}else{en.classList.remove(`is-open`),en.hidden=!0,tn.classList.remove(`is-open`),tn.setAttribute(`aria-hidden`,`true`),tn.hidden=!0,document.removeEventListener(`keydown`,oi,!0);let e=cr;cr=null,!dr&&e&&e.isConnected&&e.focus({preventScroll:!0})}return sr}function ci(){si(!1)}function li(e){if(!or)return;let t=e.target;t&&(G.contains(t)||_.contains(t))||ai(!1)}function ui(e){or&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),ai(!1),_.focus({preventScroll:!0}))}let di=()=>n.onSelectStation(0),fi=()=>{ai(!1),n.onOpenCodex?.()},pi=()=>ai(!or),mi=()=>{ai(!1),n.onToggleCutaway?.()},hi=()=>{ai(!1),n.onToggleCinemaTour?.()},gi=()=>{ai(!1),n.onCapturePostcard?.()},_i=()=>{ai(!1),n.onToggleBlueprint?.()},ea=()=>{ai(!1),n.onToggleZen?.()},ta=()=>{ai(!1),n.onReleaseLanterns?.()},na=()=>{n.onCycleFilmGrade?.()},ra=()=>{ci()},ia=()=>{n.onToggleZen?.()},aa=()=>{n.onToggleCinemaTour?.()},oa=()=>{n.onCloseCodexStory?.()},sa=()=>{n.onJumpCodexLandmark?n.onJumpCodexLandmark(lr,ur):lr>0&&n.onSelectStation(lr)},ca=()=>n.onToggleQuality(),la=()=>n.onToggleAudio(),ua=()=>n.onToggleLang(),da=()=>n.onToggleWeatherSync(),fa=()=>ii(!ar),pa=()=>{let e=Number.parseFloat(L.value);Number.isFinite(e)&&n.onTimePhaseChange(f3(e))},ma=e=>{let t=e.target?.closest(`[data-station]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-station`)??``,10);Number.isFinite(r)&&r>=0&&r<re&&n.onSelectStation(r)},ha=e=>{let t=e.target?.closest(`[data-season]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-season`)??``,10);(r===0||r===1||r===2||r===3)&&n.onSeasonSelect(r)},ga=e=>{let t=e.target?.closest(`[data-time-preset]`);if(!t)return;let r=Number.parseFloat(t.getAttribute(`data-time-preset`)??``);Number.isFinite(r)&&n.onTimePhaseChange(f3(r))};a.addEventListener(`click`,di),p.addEventListener(`click`,fi),_.addEventListener(`click`,pi),K.addEventListener(`click`,mi),J.addEventListener(`click`,hi),Y.addEventListener(`click`,gi),se.addEventListener(`click`,_i),ue.addEventListener(`click`,ea),fe.addEventListener(`click`,ta),me.addEventListener(`click`,na),en.addEventListener(`click`,ra),sn.addEventListener(`click`,ra),pt.addEventListener(`click`,ia),_e.addEventListener(`click`,aa),st.addEventListener(`click`,oa),dt.addEventListener(`click`,sa),b.addEventListener(`click`,ca),S.addEventListener(`click`,la),w.addEventListener(`click`,ua),V.addEventListener(`click`,da),U.addEventListener(`click`,fa),L.addEventListener(`input`,pa),te.addEventListener(`click`,ma),j.addEventListener(`click`,ha),R.addEventListener(`click`,ga);function _a(e){if(dr||nr)return;let t=Math.max(0,Math.min(100,Math.round(e)));t!==tr&&(tr=t,gn&&gn.style.setProperty(`--p`,(t/100).toFixed(2)),_n&&_n.setAttribute(`aria-valuenow`,String(t)))}function eo(e,n){if(e<=0)return t.overview.copy[n].title;let r=t.landmarks[e-1];return r?r.copy[n].title:t.overview.copy[n].title}return{railElement:te,sync:function(e){var n;if(dr)return;let i=f3(e.timePhase),o=Math.round(i*100),c=`${e.weather.source}|${e.weather.tempC??``}|${e.weather.weatherCode}|${e.weather.labelZh}|${e.weather.labelEn}`,u=function(e){let t=(e%1+1)%1;return t>=.32&&t<=.68?`#8fa8be`:t>=.18&&t<.32||t>.68&&t<=.84?`#1b2636`:`#0c1118`}(i),f=e.cutaway??!1,h=e.cinemaTour??!1,y=!!e.blueprintMode,T=!!e.zenMode,D=(n=e.filmGrade)===`noir`||n===`fuji`||n===`kodak`?n:`classic`,k=e.discoveredIds?.length??0,j=e.activeCodexId??null;if($!==null&&$.station===e.station&&$.mode===e.mode&&$.focusedLandmark===e.focusedLandmark&&$.lang===e.lang&&$.targetSeason===e.targetSeason&&$.timeBucket===o&&$.weatherSyncEnabled===e.weatherSyncEnabled&&$.weatherKey===c&&$.audioState===e.audioState&&$.quality===e.quality&&$.themeColor===u&&$.reducedMotion===e.reducedMotion&&$.cutaway===f&&$.cinemaTour===h&&$.blueprintMode===y&&$.zenMode===T&&$.filmGrade===D&&$.discoveredCount===k&&$.activeCodexId===j)return;let N=_o(e.lang),P=$===null||$.lang!==e.lang,F=$===null||$.station!==e.station,R=$===null||$.targetSeason!==e.targetSeason,B=$===null||$.timeBucket!==o,re=$===null||$.weatherSyncEnabled!==e.weatherSyncEnabled,G=$===null||$.weatherKey!==c,Y=$===null||$.quality!==e.quality,Z=$===null||$.audioState!==e.audioState,ue=$===null||$.mode!==e.mode,fe=$===null||$.focusedLandmark!==e.focusedLandmark,et=$===null||$.themeColor!==u,rt=$===null||$.cutaway!==f,it=$===null||$.cinemaTour!==h,lt=$===null||$.blueprintMode!==y,ft=$===null||$.zenMode!==T,mt=$===null||$.filmGrade!==D,ht=$===null||$.discoveredCount!==k,gt=$===null||$.activeCodexId!==j;if(P){let n=e.lang===`zh`?`zh-Hant`:`en`;document.documentElement.lang!==n&&(document.documentElement.lang=n),r.setAttribute(`aria-label`,N.aria.topBar),a.setAttribute(`aria-label`,N.aria.brandHome),s.textContent=N.brandSub,te.setAttribute(`aria-label`,N.aria.chapterRail),A.setAttribute(`aria-label`,N.aria.atmosphereBar),U.setAttribute(`aria-label`,N.aria.atmosphereToggle),L.setAttribute(`aria-label`,N.aria.timeSlider),b.setAttribute(`aria-label`,N.aria.qualityToggle),S.setAttribute(`aria-label`,N.aria.audioToggle),w.setAttribute(`aria-label`,N.aria.langToggle),V.setAttribute(`aria-label`,N.aria.weatherToggle),H.textContent=N.weatherSync,E.classList.toggle(`is-current`,e.lang===`zh`),O.classList.toggle(`is-current`,e.lang===`en`),ne[0].textContent=t.overview.copy[e.lang].shortLabel;for(let n=0;n<t.landmarks.length;n+=1)ne[n+1].textContent=t.landmarks[n].copy[e.lang].shortLabel;for(let e=0;e<s3.length;e+=1){let t=s3[e];M[e].textContent=N.seasons[t],M[e].setAttribute(`aria-label`,N.seasonFull[t])}for(let e=0;e<ho.length;e+=1)z[e].textContent=N.timeStops[ho[e].key];let i=l3(e.lang,`codexTitle`,`島嶼探索圖鑑`,`Island Codex`);m.textContent=l3(e.lang,`codexBtn`,`圖鑑`,`Codex`),p.setAttribute(`aria-label`,i),v.textContent=l3(e.lang,`toolsBtn`,`工具`,`Tools`),_.setAttribute(`aria-label`,v.textContent),ie.textContent=l3(e.lang,`cutawayLabel`,`建築剖面`,`Cutaway`),ae.textContent=l3(e.lang,`cinemaTourLabel`,`電影巡航`,`Cinema Tour`),X.textContent=l3(e.lang,`postcardLabel`,`明信片`,`Postcard`),ce.textContent=l3(e.lang,`blueprintLabel`,`建築藍圖`,`Blueprint`),de.textContent=l3(e.lang,`zenLabel`,`純淨畫幅`,`Zen View`),pe.textContent=N.lanternsLabel,he.textContent=N.filmLabel,an.textContent=N.shortcutsTitle,on.textContent=N.shortcutsSubtitle,sn.setAttribute(`aria-label`,N.closeLabel);let o=N.shortcutsRows;if(ln.length!==o.length){cn.replaceChildren(),ln.length=0;for(let e=0;e<o.length;e+=1){let e=document.createElement(`li`);e.className=`hud-shortcut-row`;let t=document.createElement(`span`);t.className=`hud-shortcut-label`;let n=document.createElement(`kbd`);n.className=`hud-shortcut-key tnum`,e.append(t,n),cn.appendChild(e),ln.push({kbd:n,label:t})}}for(let e=0;e<o.length;e+=1)ln[e].label.textContent=o[e].label,ln[e].kbd.textContent=o[e].key;let c=l3(e.lang,`zenRestoreLabel`,`顯示介面`,`Show Interface`);pt.setAttribute(`aria-label`,c),pt.setAttribute(`title`,c),tt.textContent=l3(e.lang,`cinemaTourActiveBanner`,`巡航中·點擊任意處結束`,`Touring · Tap anywhere to exit`),st.setAttribute(`aria-label`,l3(e.lang,`closeLabel`,`關閉`,`Close`)),dt.textContent=l3(e.lang,`codexJumpLandmark`,`前往地標`,`Open Landmark`)}if(F){$!==null&&W[$.station]&&(W[$.station].classList.remove(`is-active`),W[$.station].removeAttribute(`aria-current`));let t=W[e.station];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-current`,`true`),$!==null&&e.isMobileViewport&&t.scrollIntoView({behavior:e.reducedMotion?`auto`:`smooth`,inline:`center`,block:`nearest`}))}if(R){$!==null&&M[$.targetSeason]&&(M[$.targetSeason].classList.remove(`is-active`),M[$.targetSeason].setAttribute(`aria-pressed`,`false`));let t=M[e.targetSeason];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-pressed`,`true`))}if(B||P){let e=es(i);I.textContent=N.timeStops[e],ee.textContent=function(e){let t=(e%1+1)%1,n=Math.round(t*1440)%1440,r=Math.floor(n/60),i=n%60;return`${r<10?`0${r}`:String(r)}:${i<10?`0${i}`:String(i)}`}(i);let t=(o/100).toFixed(2);L.value!==t&&(L.value=t);for(let e=0;e<ho.length;e+=1){let t=ho[e],n=t.key===`night`?i>=.8||i<.14:Math.abs(t.phase-i)<.05;z[e].classList.toggle(`is-active`,n)}}if(re){let t=e.weatherSyncEnabled;V.classList.toggle(`is-active`,t),V.setAttribute(`aria-pressed`,t?`true`:`false`),l.setAttribute(`data-live`,t?`true`:`false`)}if((G||P)&&(d.textContent=function(e,t){let n=t===`zh`?e.labelZh:e.labelEn,r=go[t].weatherFallback,i=n||r;return e.tempC!==null&&Number.isFinite(e.tempC)?`${Math.round(e.tempC)}° ${i}`:i}(e.weather,e.lang)),(Y||P)&&(x.textContent=N.quality[e.quality],b.setAttribute(`aria-pressed`,e.quality===`ultra`?`true`:`false`)),(Z||P)&&(C.textContent=N.audio[e.audioState],S.setAttribute(`data-audio-state`,e.audioState),S.setAttribute(`aria-pressed`,e.audioState===`on`?`true`:`false`)),ue||fe||P){let t=e.mode===`focus`?e.focusedLandmark:null;t!==null&&ar&&ii(!1),dn.sync(t,e.lang)}if(ht||P){let e=Math.max(0,Math.min(mn,k));g.textContent=`${e}/${mn}`,p.classList.toggle(`is-complete`,e>=mn)}if((rt||P)&&(K.classList.toggle(`is-active`,f),K.setAttribute(`aria-checked`,f?`true`:`false`),q.textContent=f?l3(e.lang,`cutawayOn`,`已開`,`On`):l3(e.lang,`cutawayOff`,`關閉`,`Off`)),(it||P)&&(J.classList.toggle(`is-active`,h),J.setAttribute(`aria-checked`,h?`true`:`false`),oe.textContent=h?e.lang===`zh`?`巡航中`:`Active`:e.lang===`zh`?`啟動`:`Start`,_e.classList.toggle(`is-visible`,h),_e.setAttribute(`aria-hidden`,h?`false`:`true`),_e.tabIndex=h?0:-1),(lt||P)&&(se.classList.toggle(`is-active`,y),se.setAttribute(`aria-checked`,y?`true`:`false`),le.textContent=y?l3(e.lang,`blueprintOn`,`已開`,`On`):l3(e.lang,`blueprintOff`,`關閉`,`Off`)),(mt||P)&&(me.classList.toggle(`is-active`,D!==`classic`),ge.textContent=N.filmGrades[D]),(rt||it||lt||mt)&&_.classList.toggle(`has-active`,f||h||y||D!==`classic`),ft&&(document.body.classList.toggle(`is-zen-mode`,T),pt.hidden=!T,pt.tabIndex=T?0:-1,pt.setAttribute(`aria-hidden`,T?`false`:`true`),T&&(or&&ai(!1),ar&&ii(!1),sr&&ci(),ri())),gt||ht||P){let n=j?fn.get(j)??null:null;if(n){at.textContent=`${Math.max(0,Math.min(mn,k))} / ${mn}`,ot.textContent=e.lang===`zh`?n.titleZh:n.titleEn,ct.textContent=e.lang===`zh`?n.storyZh:n.storyEn;let r=n.stationIndex>0?t.landmarks.find(e=>e.stationIndex===n.stationIndex)??null:null;lr=n.stationIndex,ur=r?r.id:null,ut.textContent=r?r.copy[e.lang].shortLabel:e.lang===`zh`?`南岸海港`:`Harbor Quay`,dt.hidden=n.stationIndex<=0,nt.classList.add(`is-open`),nt.setAttribute(`aria-hidden`,`false`)}else lr=0,ur=null,nt.classList.remove(`is-open`),nt.setAttribute(`aria-hidden`,`true`)}et&&er&&er.getAttribute(`content`)!==u&&er.setAttribute(`content`,u),$!==null&&(F||fe)&&(un.textContent=N.aria.announceStation(e.station,eo(e.station,e.lang))),$={station:e.station,mode:e.mode,focusedLandmark:e.focusedLandmark,lang:e.lang,targetSeason:e.targetSeason,timeBucket:o,weatherSyncEnabled:e.weatherSyncEnabled,weatherKey:c,audioState:e.audioState,quality:e.quality,themeColor:u,reducedMotion:e.reducedMotion,cutaway:f,cinemaTour:h,blueprintMode:y,zenMode:T,filmGrade:D,discoveredCount:k,activeCodexId:j}},hidePreloader:function(){if(dr||nr||(_a(100),nr=!0,!hn))return;hn.classList.add(`is-hidden`);let e=$?.reducedMotion===!0||typeof window<`u`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=()=>{rr=null,hn.style.display=`none`,hn.setAttribute(`aria-hidden`,`true`)};e?t():rr=setTimeout(t,280)},setPreloaderProgress:_a,showToast:function(e){!dr&&e&&(ft.textContent=e,ft.classList.add(`is-visible`),ft.setAttribute(`aria-hidden`,`false`),ir!==null&&clearTimeout(ir),ir=setTimeout(()=>{ir=null,dr||(ft.classList.remove(`is-visible`),ft.setAttribute(`aria-hidden`,`true`))},c3))},setHoverBeacon:function(e,t,n){if(dr)return;if(e===null||$?.zenMode===!0||sr||fr!==null&&!fr.matches||window.innerWidth<768||window.innerHeight<500){ri();return}if(e.key!==mr||e.title!==hr||e.hint!==gr){mr=e.key,hr=e.title,gr=e.hint,gt.textContent=e.title,Q.textContent=e.hint;let t=e.hint.length===0;_t.hidden!==t&&(_t.hidden=t),Q.hidden!==t&&(Q.hidden=t);let n=mt.getBoundingClientRect();_r=Math.ceil(n.width)||mt.offsetWidth||168,ei=Math.ceil(n.height)||mt.offsetHeight||30}if(!pr&&(pr=!0,mt.classList.add(`is-visible`),_r<=0||ei<=0)){let e=mt.getBoundingClientRect();_r=Math.ceil(e.width)||mt.offsetWidth||168,ei=Math.ceil(e.height)||mt.offsetHeight||30}let r=window.innerWidth,i=window.innerHeight,a=_r>0?_r:168,o=ei>0?ei:30,s=Math.max(12,r-a-12),c=Math.max(72,i-o-76),l=Math.round(t+16),u=Math.round(n-22),d=l<12?12:l>s?s:l,f=u<72?72:u>c?c:u;(d!==ti||f!==ni)&&(ti=d,ni=f,mt.style.transform=`translate3d(${d}px, ${f}px, 0)`)},isToolsPopoverOpen:function(){return or},getPortalMicroSlot:dn.getMicroSlot,closeToolsPopover:function(){ai(!1)},isShortcutsModalOpen:function(){return sr},toggleShortcutsModal:function(){return si(!sr)},closeShortcutsModal:ci,dispose:function(){dr||(dr=!0,rr!==null&&(clearTimeout(rr),rr=null),ir!==null&&(clearTimeout(ir),ir=null),ai(!1),cr=null,si(!1),ri(),document.body.classList.remove(`is-zen-mode`),a.removeEventListener(`click`,di),p.removeEventListener(`click`,fi),_.removeEventListener(`click`,pi),K.removeEventListener(`click`,mi),J.removeEventListener(`click`,hi),Y.removeEventListener(`click`,gi),se.removeEventListener(`click`,_i),ue.removeEventListener(`click`,ea),fe.removeEventListener(`click`,ta),me.removeEventListener(`click`,na),en.removeEventListener(`click`,ra),sn.removeEventListener(`click`,ra),pt.removeEventListener(`click`,ia),_e.removeEventListener(`click`,aa),st.removeEventListener(`click`,oa),dt.removeEventListener(`click`,sa),b.removeEventListener(`click`,ca),S.removeEventListener(`click`,la),w.removeEventListener(`click`,ua),V.removeEventListener(`click`,da),U.removeEventListener(`click`,fa),L.removeEventListener(`input`,pa),te.removeEventListener(`click`,ma),j.removeEventListener(`click`,ha),R.removeEventListener(`click`,ga),dn.dispose(),e.replaceChildren())}}}var m3=J,h3=2,g3=1.5,_3=5200,e6=.75,t6=1.6,n6=4.2,r6=100,i6=.15,a6=m3.waterfallAnchor??[-13.85,.78,-.35],o6=m3.codexProps?.length??16,s6=new Map;for(let e of m3.landmarks)s6.set(e.id,e);var c6=new Map;for(let e of m3.codexProps??[])c6.set(e.id,e);var l6=new Set([`tap`,`rail`,`fly`,`dismiss`,`mechanic`,`bell`,`omikuji`,`correct`,`wrong`,`shutter`,`glass_chime`,`chime`,`page`,`chime_done`,`ferry_horn`,`water_plink`,`gull_call`,`blueprint_toggle`,`lantern_chime`,`thunder_distant`,`camera_film`]);function u6(e){if(typeof e==`number`)return gn[Math.trunc(e)]??null;let t=String(e).trim().toLowerCase();if(t===`classic`||t===`noir`||t===`fuji`||t===`kodak`)return t;let n=Number(t);return Number.isInteger(n)&&n>=0&&n<gn.length?gn[n]:null}var d6={source:`fallback`,tempC:null,weatherCode:0,windKmh:9,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴朗`,labelEn:`Clear`,updatedAt:0};function f6(e){if(e<=0)return null;let t=m3.landmarks.find(t=>t.stationIndex===e);return t?t.id:m3.landmarks[e-1]?.id??null}function p6(e){return e.weatherSyncEnabled?{rain:e.weather.rainWeight,mist:e.weather.mistWeight,wind:e.weather.windNorm}:{rain:0,mist:.08,wind:.25}}(function(){let e=document.getElementById(`island-canvas`),t=document.getElementById(`hud-root`),n=document.getElementById(`app-shell`)??e?.parentElement??document.body;if(!e||!t)return;let r=mf(),i=null,a=nv(e=>{i?.setWeather(e)}),o=_4(r,a.getFallbackSnapshot());i=o;let s=de(e=>{o.setAudioState(e)}),c=hf(e,o.getState().quality),l=c.getQualityTier();l!==o.getState().quality&&o.setQuality(l);let u=gr(m3),d=nm(c.scene,l,u),f=l2(u);c.scene.add(f);let p=r1(l===`ultra`?h3:g3,e=>{c.setDpr(e)}),m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=null,E=null,D=0,O=!1,k=new Set(o.getState().discoveredIds??[]),A=mn(m3),j=new H,M=new H,N=new H,P={rain:0,mist:.08,wind:.25},F=!1,I=0,ee=!1,L=0,R=-1/0,z=!1,B=-1/0,V=+!!o.getState().blueprintMode,U=-1/0,te=NaN,ne=NaN,re=!1,G=null;function K(e){u.uFilmGrade.value=_n[e??`classic`]??0}function ie(){s.getState()===`on`&&(G!==null&&window.clearTimeout(G),G=window.setTimeout(()=>{G=null,s.getState()===`on`&&s.playSfx(`thunder_distant`)},220))}let q=-1,J=null,ae=-1,oe=-1,Y=-1,X=-1;function Z(e,t=!1){let n=e.quality===`eco`,{rain:r,mist:i,wind:a}=p6(e),o=Math.abs(i-X)>1e-4;K(e.filmGrade),(t||Math.abs(e.timePhase-q)>1e-5||e.quality!==J||o)&&(_r(u,e.timePhase,n),d.update(e.timePhase,i,e.quality,c.markShadowDirty,u.uBlueprintMix.value),q=e.timePhase,J=e.quality,X=i),(t||Math.abs(e.season-ae)>1e-5||Math.abs(r-oe)>1e-4||Math.abs(a-Y)>1e-4||o)&&(ei(u,e.season,r,a,i),ae=e.season,oe=r,Y=a)}function se(e){e.weatherSyncEnabled?s.sync(e):s.sync({...e,weather:d6})}function le(e){c.markActive(),I=performance.now()+_3,o.triggerMechanic(e),g?.trigger(e),e===`1takepass`&&v?.pulseTrafficGreen(),s.playSfx(`mechanic`)}function ue(e){c.markActive(),o.setMusicMood(e),s.setVinylMood(e),y?.triggerVinylNudge()}function fe(e){c.markActive(),o.setCutaway(e),v?.setCutaway(e),c.markShadowDirty()}function pe(e){if(c.markActive(),e){Q.closeToolsPopover(),Q.closeShortcutsModal(),C?.close();let e=o.getState();e.activeCodexId!==null&&o.setActiveCodex(null),(e.focusedLandmark!==null||e.station!==0)&&o.focusLandmark(null)}o.setCinemaTour(e)}function me(){c.markActive(),b?.launchFireworks(),s.playFireworksFinale(),o.setFireworksActive(!0),Q.showToast(_o(o.getState().lang).codexAllUnlockedToast)}function he(e){V=+!!e,u.uBlueprintMix.value=V,d.setBlueprintMix(V)}function ge(e,t=!1){c.markActive(),o.setBlueprintMode(e),(t||o.getState().reducedMotion)&&he(e)}function _e(){Q.setHoverBeacon(null,0,0),Q.closeToolsPopover(),Q.closeShortcutsModal(),C?.close(),o.getState().activeCodexId!==null&&o.setActiveCodex(null)}function et(e){c.markActive(),e&&_e(),o.setZenMode(e)}function tt(){let e=o.toggleZenMode();c.markActive(),s.playSfx(e?`tap`:`dismiss`),e&&_e()}function nt(){s.playSfx(`tap`),fe(!o.getState().cutaway)}function rt(){o.toggleBlueprintMode(),s.playSfx(`blueprint_toggle`),c.markActive()}function it(){s.playSfx(`tap`),pe(!o.getState().cinemaTour)}function at(){Q.closeToolsPopover(),S?.releaseLanterns(),c.markActive(),s.playSfx(`lantern_chime`),Q.showToast(_o(o.getState().lang).lanternsToast)}function ot(){let e=o.cycleFilmGrade();K(e),c.markActive(),s.playSfx(`camera_film`);let t=_o(o.getState().lang);return Q.showToast(`${t.filmLabel} · ${t.filmGrades[e]}`),e}function st(){c.markActive(),!Q.isShortcutsModalOpen()&&o.getState().zenMode&&o.setZenMode(!1);let e=Q.toggleShortcutsModal();return s.playSfx(e?`tap`:`dismiss`),e}function ct(e,t){if(e===null)return null;let n=_o(t);if(e.kind===`landmark`){let r=s6.get(e.id);return r?{key:`lm:${e.id}:${t}`,title:r.copy[t].shortLabel||r.copy[t].title,hint:n.hoverLandmarkHint}:null}if(e.kind===`codex`){let r=c6.get(e.id);return r?{key:`codex:${e.id}:${t}`,title:t===`zh`?r.titleZh:r.titleEn,hint:n.hoverCodexHint}:null}return e.id===`star_ferry`?{key:`vessel:star_ferry:${t}`,title:n.vesselFerryName,hint:n.vesselFerryHint}:e.id===`hk_junk`?{key:`vessel:hk_junk:${t}`,title:n.vesselJunkName,hint:n.vesselJunkHint}:{key:`vessel:harbor_sailboat:${t}`,title:n.vesselSailName,hint:n.vesselSailHint}}function lt(e,t,n){c.markActive();let r=t,i=n;if((r===void 0||i===void 0)&&_){let t=_.getVesselTargets();for(let n=0;n<t.length;n+=1)if(t[n].id===e){t[n].object.updateWorldMatrix(!0,!1),t[n].object.getWorldPosition(N),r=N.x,i=N.z;break}}r!==void 0&&i!==void 0&&Number.isFinite(r)&&Number.isFinite(i)&&ni(u,r,i,.65),s.playSfx(e===`star_ferry`?`ferry_horn`:`bell`);let a=_o(o.getState().lang),l=e===`star_ferry`?a.vesselFerryToast:e===`hk_junk`?a.vesselJunkToast:a.vesselSailToast;Q.showToast(l)}async function ut(e){c.markActive(),o.setQuality(e);let t=await c.setQualityTier(e);t!==o.getState().quality&&o.setQuality(t);let n=t===`eco`;if(h?.setTier(n),_?.setTier(n),S?.setQuality(n),_&&en.registerVessels(_.getVesselTargets()),m)for(let e=0;e<m.foliageMeshes.length;e+=1){let t=m.foliageMeshes[e],r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t instanceof W&&(t.alphaToCoverage=!n)}}return p.setDprCap(n?g3:h3),Z(o.getState(),!0),t}let dt=an(c.camera,e,m3,()=>{c.markActive();let e=o.getState().mode;(e===`flying`||e===`rail_scrub`)&&o.setMode(`overview`)},(e,t)=>{if(t===`focus`&&e>0){o.setStation(e,!0);let t=f6(e);t&&le(t)}else o.setMode(`overview`)});dt.controls.addEventListener(`start`,()=>{F=!0,c.markActive()}),dt.controls.addEventListener(`end`,()=>{F=!1});function ft(e,t=!1){let n=Math.max(0,Math.min(m3.landmarks.length,Math.round(e)));c.markActive(),o.getState().cinemaTour&&o.setCinemaTour(!1),o.getState().activeCodexId!==null&&o.setActiveCodex(null),n===0?(o.setStation(0,!1),dt.flyToStation(0,`overview`,t),dt.isFlying()&&o.setMode(`flying`)):(o.setStation(n,!1),dt.flyToStation(n,`focus`,t),dt.isFlying()&&(o.setMode(`flying`),s.playSfx(`fly`)))}function pt(e=!1){let t=o.getState();t.activeCodexId!==null&&o.setActiveCodex(null),(t.focusedLandmark!==null||t.station!==0||t.mode!==`overview`)&&(c.markActive(),s.playSfx(`dismiss`),o.focusLandmark(null),dt.returnFromFocus(e),dt.isFlying()&&o.setMode(`flying`))}function mt(e){var t;let n=c6.get(e);if(!n)return;c.markActive(),Q.closeToolsPopover(),Q.closeShortcutsModal(),o.getState().cinemaTour&&o.setCinemaTour(!1),n.requiresCutaway&&!o.getState().cutaway&&fe(!0),(o.getState().focusedLandmark!==null||o.getState().station!==n.stationIndex)&&o.setStation(n.stationIndex,!1);let r=o.discoverCodex(n.id);o.setActiveCodex(n.id),b?.triggerPropMotion(n.id),n.id===`hq_vinyl`?y?.triggerVinylNudge():n.id===`jp_shishi`?g?.trigger(`jp`):n.id===`otp_gantry`?(g?.trigger(`1takepass`),v?.pulseTrafficGreen()):n.id===`ielts_armillary`&&g?.trigger(`ielts8`),s.playSfx((t=n.sfx,l6.has(t)?t:`tap`));let i=(rn||window.innerWidth||1)/Math.max(1,on||window.innerHeight||1),a=hn(n,o.getState().isMobileViewport,i);if(dt.flyToPose(a.pos,a.target),r.completedNow)me();else if(r.isNew){let e=o.getState().lang,t=e===`zh`?n.titleZh:n.titleEn;Q.showToast(`${_o(e).codexNewToast} · ${t} (${r.total}/${o6})`)}}async function ht(){return C||(w||=ce(()=>import(`./v2-codex-drawer-Bhm9DHcT.js`).then(e=>{let n=e.createCodexDrawer(m3,{onSelectProp(e){mt(e)},onReplayFireworks(){me()},onResetCodex(){s.playSfx(`dismiss`),o.resetCodex(),o.setActiveCodex(null),o.setFireworksActive(!1)},onClose(){s.playSfx(`dismiss`)}},t??void 0);return C=n,n}),[]))}async function gt(){c.markActive(),s.playSfx(`tap`),Q.closeToolsPopover(),Q.closeShortcutsModal(),o.getState().cinemaTour&&o.setCinemaTour(!1),(await ht()).open(o.getState())}async function _t(){if(O)return null;O=!0,c.markActive(),s.playSfx(`shutter`),Q.showToast(_o(o.getState().lang).postcardSaving);try{let{capturePostcard:e}=await ce(async()=>{let{capturePostcard:e}=await import(`./v2-postcard-BhAwOU8z.js`);return{capturePostcard:e}},[]),t=o.getState();K(t.filmGrade);let n=await e({renderer:c.renderer,renderFrame:()=>c.renderOnce(0),state:t,discoveredCount:t.discoveredIds?.length??0,totalCodex:o6,filmGrade:t.filmGrade??`classic`,blueprintMode:!!t.blueprintMode});return Q.showToast(_o(o.getState().lang).postcardSaved),n}catch{return Q.showToast(_o(o.getState().lang).postcardFailed),null}finally{O=!1}}let Q=p3(t,m3,{onSelectStation(e){s.playSfx(e===0?`dismiss`:`rail`),ft(e,!1)},onCloseFocus(){pt(!1)},onReplayMechanic(e){le(e)},onTimePhaseChange(e){c.markActive(),o.setTimePhase(e)},onSeasonSelect(e){c.markActive(),s.playSfx(`tap`),o.setSeasonTarget(e)},onToggleWeatherSync(){c.markActive(),s.playSfx(`tap`),o.setWeatherSyncEnabled(!o.getState().weatherSyncEnabled)},onToggleQuality(){s.playSfx(`tap`),ut(o.getState().quality===`ultra`?`eco`:`ultra`)},onToggleLang(){c.markActive(),s.playSfx(`tap`),o.setLang(o.getState().lang===`zh`?`en`:`zh`)},onToggleAudio(){c.markActive(),s.toggle()},onOpenCodex(){gt()},onToggleCutaway(){nt()},onToggleCinemaTour(){it()},onCapturePostcard(){_t()},onToggleBlueprint(){rt()},onToggleZen(){tt()},onReleaseLanterns(){at()},onCycleFilmGrade(){ot()},onCloseCodexStory(){c.markActive(),s.playSfx(`dismiss`),o.setActiveCodex(null)},onJumpCodexLandmark(e){o.setActiveCodex(null),e>0&&(s.playSfx(`rail`),ft(e,!1))},onPortalLandmarkChange:function(e,t,n){let r=++D;if(e!==`workout`&&g?.setWorkoutStretchProgress(null),e!==`pillsreminder`&&g?.setPillsBreathPhase(`idle`),e===null){T?.unmount();return}let i=t=>{if(r!==D)return;let i=o.getState();i.mode===`focus`&&i.focusedLandmark===e&&t.mount(e,n,i.musicMood??null)};T?i(T):(E||=ce(()=>import(`./v2-micro-widgets-C4F1Cc5c.js`).then(e=>{let n=e.createMicroWidgetHost(t,{onSetVinylMood(e){ue(e)},onPlaySfx(e){s.playSfx(e)},onWorkoutDialProgress(e){c.markActive(),g?.setWorkoutStretchProgress(e)},onBreathPhase(e){c.markActive(),g?.setPillsBreathPhase(e)}});return T=n,n}),[])).then(i)}});mo(Q.railElement,()=>o.getState().station,e=>{s.playSfx(e===0?`dismiss`:`rail`),ft(e,!1)},function(){if(Q.isShortcutsModalOpen()){Q.closeShortcutsModal(),s.playSfx(`dismiss`);return}let e=o.getState();e.zenMode?(et(!1),s.playSfx(`dismiss`)):C?.isOpen()?(C.close(),s.playSfx(`dismiss`)):Q.isToolsPopoverOpen()?(Q.closeToolsPopover(),s.playSfx(`dismiss`)):e.activeCodexId===null?e.cinemaTour?(pe(!1),s.playSfx(`dismiss`)):performance.now()-B<80||pt(!1):(o.setActiveCodex(null),s.playSfx(`dismiss`))},()=>{c.markActive(),s.toggle()},{onToggleCutaway:nt,onToggleBlueprint:rt,onToggleCinemaTour:it,onReleaseLanterns:at,onCycleFilmGrade:ot,onToggleZen:tt,onCapturePostcard:()=>{_t()},onToggleShortcutsModal:st});let en=ro(e,c.camera,c.scene,m3,()=>F,e=>{c.markActive(),s.playSfx(`tap`);let t=o.getState();if(t.mode===`focus`&&t.focusedLandmark===e){le(e);return}let n=function(e){let t=m3.landmarks.find(t=>t.id===e);return t?t.stationIndex:0}(e);n>0&&ft(n,!1)},void 0,{isCutawayOpen:()=>!!o.getState().cutaway,onPickCodexProp:e=>mt(e),isHoverSuppressed:()=>{let e=o.getState();return!!(Q.isShortcutsModalOpen()||C?.isOpen()||e.mode===`focus`||e.focusedLandmark!==null||Q.isToolsPopoverOpen()||e.activeCodexId!==null||e.zenMode)},onHoverTarget:(e,t,n)=>{Q.setHoverBeacon(ct(e,o.getState().lang),t,n)},onPickVessel:(e,t,n)=>lt(e,t,n),onPickOcean:(e,t)=>{Q.isShortcutsModalOpen()||C?.isOpen()||Q.isToolsPopoverOpen()||(ni(u,e,t,1),s.playSfx(`water_plink`),c.markActive())}});A.attachCancelListeners(()=>{o.getState().cinemaTour&&o.setCinemaTour(!1)},e=>{if(e.type===`keydown`){let t=e;if(t.key===`Escape`){let e=o.getState();return Q.isShortcutsModalOpen()||e.zenMode||C?.isOpen()||Q.isToolsPopoverOpen()||e.activeCodexId!==null?!0:(B=performance.now(),!1)}if(!t.ctrlKey&&!t.metaKey&&!t.altKey){let e=t.key.toLowerCase();if(e===`t`||e===`l`||e===`f`||e===`h`||e===`p`||e===`m`||e===`b`||e===`c`||t.key===`?`||t.key===`/`&&t.shiftKey)return!0}}let t=e.target instanceof Element?e.target:null;return!!(t&&(t.closest(`#cinema-tour-banner`)||t.closest(`#hud-shortcuts-modal`)||t.closest(`#hud-shortcuts-backdrop`)))});function tn(e){let t=!!e.cinemaTour;t&&!A.isActive()?(Q.closeToolsPopover(),Q.closeShortcutsModal(),C?.close(),A.start(e.timePhase*24),c.markActive()):!t&&A.isActive()&&A.stop()}o.subscribe((e,t)=>{if(e.discoveredIds!==t.discoveredIds){k.clear();let t=e.discoveredIds??[];for(let e=0;e<t.length;e+=1)k.add(t[e])}!!e.cutaway!=!!t.cutaway&&v?.setCutaway(!!e.cutaway),!!e.cinemaTour!=!!t.cinemaTour&&tn(e),e.zenMode&&!t.zenMode&&_e(),e.reducedMotion&&(!!e.blueprintMode!=!!t.blueprintMode||!t.reducedMotion)&&he(!!e.blueprintMode),e.musicMood!==t.musicMood&&T?.setMusicMood(e.musicMood??null),e.lang!==t.lang&&T?.setLang(e.lang),e.filmGrade!==t.filmGrade&&K(e.filmGrade),Q.sync(e),C?.update(e),se(e),Z(e)});let nn=o.getState();he(!!nn.blueprintMode),K(nn.filmGrade),u.uTideOffset.value=ii(0,nn.reducedMotion),u.uRainWetness.value=p6(nn).rain,Q.sync(nn),se(nn),Z(nn,!0);let rn=0,on=0,sn=null;function cn(e,t){let n=Math.max(1,Math.round(e)),r=Math.max(1,Math.round(t));rn=n,on=r;let i=n<768;o.setMobileViewport(i),c.resize(n,r);let a=o.getState();dt.handleResize(n,r,i,a.mode===`focus`&&a.focusedLandmark!==null)}cn(n.clientWidth||window.innerWidth,n.clientHeight||window.innerHeight),typeof ResizeObserver<`u`&&new ResizeObserver(e=>{let t=e[e.length-1]?.contentRect;if(!t)return;let n=Math.round(t.width),r=Math.round(t.height);Math.abs(n-rn)<=2&&Math.abs(r-on)<=2||(sn!==null&&clearTimeout(sn),sn=setTimeout(()=>{sn=null,cn(n,r)},120))}).observe(n);let ln=typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,un=()=>c.markActive();window.addEventListener(`pointerdown`,un,{passive:!0}),window.addEventListener(`wheel`,un,{passive:!0}),window.addEventListener(`touchstart`,un,{passive:!0}),window.addEventListener(`keydown`,un,{passive:!0}),e.addEventListener(`pointermove`,e=>{if(c.markActive(),e.pointerType!==`mouse`||ln&&!ln.matches)return;let t=rn||window.innerWidth||1,n=on||window.innerHeight||1;dt.setPointerParallax(e.clientX/t*2-1,-(e.clientY/n)*2+1)},{passive:!0}),e.addEventListener(`pointerleave`,()=>{dt.setPointerParallax(0,0)}),window.__CHILLPARK_DEBUG__={getTelemetry:()=>({...c.getTelemetry(),emaMs:Math.round(p.getEmaMs()*100)/100}),getState:()=>o.getState(),selectStation:(e,t=!1)=>ft(e,t),closeFocus:(e=!1)=>pt(e),setTimePhase:e=>{c.markActive(),o.setTimePhase(e),Z(o.getState(),!0),c.markShadowDirty()},setSeason:(e,t=!1)=>{if(c.markActive(),o.setSeasonTarget(e),t){for(let t=0;t<60&&o.getState().season!==e;t+=1)o.stepSeasonContinuous(.1);Z(o.getState(),!0)}},setQuality:e=>ut(e),setLang:e=>{c.markActive(),o.setLang(e)},triggerMechanic:e=>le(e),setCutaway:e=>fe(e),setCinemaTour:e=>pe(e),discoverCodex:e=>{c.markActive();let t=o.discoverCodex(e);return t.completedNow&&me(),t},inspectCodex:e=>mt(e),openCodexDrawer:()=>gt(),launchFireworks:()=>me(),capturePostcard:()=>_t(),setVinylMood:e=>ue(e),getV2Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{cutaway:!!e.cutaway,cutawayProgress:v?.getCutawayProgress()??0,cinemaTour:!!e.cinemaTour,discoveredCount:e.discoveredIds?.length??0,activeCodexId:e.activeCodexId??null,musicMood:e.musicMood??null,fireworksActive:!!(e.fireworksActive||b?.isFireworksActive()),drawCalls:t.calls,programs:t.programs,triangles:t.triangles,isIdle:t.isIdle}},setBlueprintMode:(e,t=!1)=>ge(e,t),setZenMode:e=>et(e),spawnOceanRipple:(e,t,n=1)=>{ni(u,e,t,n),c.markActive()},triggerVesselTap:e=>lt(e),cancelOpeningGlide:()=>dt.cancelOpeningGlide(),getV3Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{blueprintMode:!!e.blueprintMode,blueprintMix:u.uBlueprintMix.value,rainWetness:u.uRainWetness.value,cloudCover:u.uCloudCover.value,nightWeight:u.uNightWeight.value,zenMode:!!e.zenMode,openingGliding:dt.isOpeningGliding(),vesselCount:_?.getVesselTargets().length??0,drawCalls:t.calls,programs:t.programs,triangles:t.triangles,isIdle:t.isIdle}},releaseLanterns:()=>at(),setFilmGrade:e=>function(e){let t=u6(e);t&&(o.setFilmGrade(t),K(t),c.markActive())}(e),cycleFilmGrade:()=>ot(),triggerLightning:()=>function(){re=!0;let e=fi(0,!0,!0);u.uLightningFlash.value=e.flash,d.setLightningFlash(e.flash),e.strikeStarted&&s.getState()===`on`&&ie(),c.markActive(),c.renderOnce(0)}(),toggleShortcutsModal:()=>st(),getV4Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{filmGrade:e.filmGrade??`classic`,lanternsActive:S?.isWaveActive()??!1,lanternCount:S?.getActiveCount()??0,lightningFlash:u.uLightningFlash.value,tideOffset:u.uTideOffset.value,drawCalls:t.calls,programs:t.programs,isIdle:t.isIdle}}};function dn(e,t){e.weatherSyncEnabled?(t.rain=e.weather.rainWeight,t.mist=e.weather.mistWeight,t.wind=e.weather.windNorm):(t.rain=0,t.mist=.08,t.wind=.25)}window.addEventListener(`pagehide`,e=>{e.persisted||(G!==null&&(window.clearTimeout(G),G=null),x?.dispose(),x=null,S?.dispose(),S=null)}),async function(){let e=o.getState().quality,{world:t,lightmapTex:n,waterNormalTex:r}=await o2(m3,e,e=>Q.setPreloaderProgress(8+e*80),u);m=t,c.scene.add(t.root);let i=e===`eco`;hy(t,n,u,i),d.setEmissiveMaterials(t.emissiveMaterials);let l=la(m3,u,r);c.scene.add(l),h=l_(m3,u,i),c.scene.add(h.group),g=lp(m3,t,u),_=af(c.scene,t,i,u),en.registerVessels(_.getVesselTargets()),v=hu(t,m3),y=sg(c.scene,t),b=cc(c.scene,t,m3,i),x?.dispose(),x=o0(c.scene,t,u),S?.dispose(),S=g1(c.scene,u,i);let f=o.getState();if(v.setCutaway(!!f.cutaway),f.cutaway){for(let e=0;e<20;e+=1)v.update(.05,0,!0);L=v.getCutawayProgress()}he(!!f.blueprintMode),K(f.filmGrade);let C=ii(0,f.reducedMotion);u.uTideOffset.value=C,dn(f,P),u.uRainWetness.value=P.rain,f.station>0&&dt.flyToStation(f.station,`focus`,!0),Z(f,!0),h.update(.016,0,f.focusedLandmark),g.update(.016,0,f.timePhase,C),v.update(.016,0,g.isSignalGreen()),_.update(.016,0,f.timePhase,P,f.season,C),y.update(.016,0,f,!1);let w=v.getCutawayProgress();b.update(.016,0,k,f.activeCodexId??null,w),x.update(.016,0,w),S.update(.016,0),Q.setPreloaderProgress(94),await c.prewarm(c.scene,c.camera);let T=o.getState();K(T.filmGrade);let E=!T.cutaway&&!T.cinemaTour&&T.station===0&&!T.zenMode&&!T.reducedMotion&&dt.prepareOpeningGlide();c.renderOnce(0),Q.hidePreloader(),o.setReady(!0),E&&(dt.startOpeningGlide(),c.markActive()),a.start(),o.getState().cinemaTour&&tn(o.getState()),c.start(e=>{o.stepSeasonContinuous(e.dt);let t=o.getState(),n=!!(t.cinemaTour&&A.isActive());if(n){let n=A.sample(e.dt,j,M,t.isMobileViewport);dt.applyExternalPose(j,M),o.setTimePhase(n.timeOfDay/24)}let r=o.getState(),i=r.reducedMotion?0:e.dt,a=r.reducedMotion?0:e.elapsed;r.reducedMotion||(u.uTime.value=e.elapsed);let l=ii(e.elapsed,r.reducedMotion);u.uTideOffset.value=l;let f=performance.now();dn(r,P);let m=P.rain,C=u.uRainWetness.value;if(Math.abs(m-C)>5e-4){if(r.reducedMotion)u.uRainWetness.value=m;else{let t=m>C?t6:n6,n=C+(m-C)*(1-Math.exp(-e.dt/t));u.uRainWetness.value=Math.abs(m-n)<=5e-4?m:n}}else C!==m&&(u.uRainWetness.value=m);let w=!r.reducedMotion&&Math.abs(u.uRainWetness.value-m)>.002,T=!!r.blueprintMode,E=+!!T;r.reducedMotion?V=E:V!==E&&(V=Math.max(0,Math.min(1,V+(T?1:-1)*e.dt/e6)));let D=function(e){let t=e<=0?0:e>=1?1:e;return t<.5?4*t*t*t:1-(-2*t+2)**3/2}(V);Math.abs(D-u.uBlueprintMix.value)>1e-5&&(u.uBlueprintMix.value=D,d.setBlueprintMix(D));let O=!r.reducedMotion&&Math.abs(V-E)>5e-4,N=re;re=!1;let F=P.rain>=.45,B=fi(e.dt,F&&u.uBlueprintMix.value<.2&&!r.reducedMotion,N);u.uLightningFlash.value=B.flash,d.setLightningFlash(B.flash),B.strikeStarted&&s.getState()===`on`&&ie();let H=S?.isWaveActive()??!1;S?.update(H?e.dt:i,a);let W=S?.isWaveActive()??!1;W&&c.markActive();let G=Math.abs(r.season-r.targetSeason)>.001,K=v?.getCutawayProgress()??0,q=Math.abs(K-+!!r.cutaway)>.001,J=b?.isFireworksActive()??!1;r.fireworksActive&&!J&&o.setFireworksActive(!1);let ae=dt.isFlying()||n||G||q||O||w||J||W||f<I;ae!==ee&&(ee=ae,c.setBusy(ae)),dt.update(e.dt,e.elapsed,e.isIdle);let oe=c.camera.position,Y=Math.hypot(oe.x-a6[0],oe.y-a6[1],oe.z-a6[2]),X=oe.y;(!Number.isFinite(te)||Math.abs(Y-te)>i6||Math.abs(X-ne)>i6)&&f-U>=r6&&(U=f,te=Y,ne=X,s.updateSpatial(Y,X)),en.updateHover(),Z(r),h?.update(i,e.elapsed,r.focusedLandmark),g?.update(i,a,r.timePhase,l);let se=L,ce=r.reducedMotion?q?e.dt:0:e.dt;v?.update(ce,a,g?.isSignalGreen());let le=v?.getCutawayProgress()??0;Math.abs(le-se)>1e-4?(L=le,z=!0,f-R>=66&&(R=f,c.markShadowDirty())):z&&(z=!1,c.markShadowDirty()),_?.update(i,a,r.timePhase,P,r.season,l),y?.update(e.dt,e.elapsed,r,e.isIdle),b?.update(J?e.dt:i,a,k,r.activeCodexId??null,le),x?.update(i,a,le),p.sample(e.frameMs,e.isIdle)})}().catch(()=>{Q.hidePreloader(),o.setReady(!0)})})();export{_o as t};