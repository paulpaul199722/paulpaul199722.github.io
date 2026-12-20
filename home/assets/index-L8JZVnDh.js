const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/vendor-three-core-B6RfmmMb.js"])))=>i.map(i=>d[i]);
import{At as e,Bn as t,Bt as n,D as r,Dn as i,E as a,Et as o,Fn as s,Gn as c,H as l,Kn as u,L as d,Mn as f,N as p,Nt as m,Ot as h,Pn as g,S as _,Sn as v,Tn as y,V as b,Vt as x,ar as S,c as C,d as w,dt as T,et as E,f as D,ft as O,j as k,kt as A,l as j,lt as M,m as N,mt as P,o as F,or as I,p as L,pt as R,s as z,sr as B,tt as V,vt as H,z as U}from"./vendor-three-core-B6RfmmMb.js";import{a as W,i as G,n as K,r as q,t as J}from"./vendor-three-addons-V8nWFGx6.js";import{t as Y}from"./vendor-three-Drew2hq-.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var X={version:`2.0.0`,title:`ChillPark 3D Personal HQ Island`,coordinateSystem:{threeUp:`Y`,blenderUp:`Z`,formula:`blenderPos = [threePos.x, -threePos.z, threePos.y] (matches Blender glTF export_yup=True)`},assets:{desktopGlb:`/home/models/island_world.glb`,mobileGlb:`/home/models/island_world_mobile.glb`,desktopLightmap:`/home/textures/island_lightmap.webp`,mobileLightmap:`/home/textures/island_lightmap_mobile.webp`,waterNormal:`/home/textures/water_normal.webp`},budgets:{desktopGlbMaxBytes:4718592,mobileGlbMaxBytes:2569011,desktopLightmapMaxBytes:996147,mobileLightmapMaxBytes:389120,mobileColdPayloadMaxBytes:4194304,mobileMaxDrawCalls:120,desktopMaxDrawCalls:150,mobileMaxPrograms:48},island:{widthX:26,depthZ:22,seaLevelY:0,plinthBottomY:-1.6,tiers:{waterfront:.75,ridge:1.65,crown:2.55,apex:3.1},sdfLobes:[{id:`main`,cx:0,cz:0,rx:13,rz:11,sminK:2.2},{id:`onsen_promontory`,cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{id:`south_jetty`,cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}]},materials:{Mat_Basalt_Plinth:{hex:`#1E2228`,roughness:.86,metallic:0,lightmapped:!0,family:`terrain`},Mat_Basalt_Paver:{hex:`#2B3038`,roughness:.8,metallic:0,lightmapped:!0,family:`terrain`},Mat_Travertine_Wall:{hex:`#D8CEC0`,roughness:.74,metallic:0,lightmapped:!0,family:`arch`},Mat_Cedar_Slat:{hex:`#9A663F`,roughness:.64,metallic:0,lightmapped:!0,family:`arch`},Mat_Oak_Deck:{hex:`#6B4B32`,roughness:.68,metallic:0,lightmapped:!0,family:`arch`},Mat_Bronze_Frame:{hex:`#2A2623`,roughness:.38,metallic:.88,lightmapped:!0,family:`arch`},Mat_Glass_LowIron:{hex:`#D7E6E4`,roughness:.06,metallic:.05,alpha:.32,lightmapped:!1,family:`glass`},Mat_Terracotta_Accent:{hex:`#B85136`,roughness:.72,metallic:0,lightmapped:!0,family:`arch`},Mat_Foliage_Atlas:{hex:`#486043`,roughness:.78,metallic:0,alphaCutoff:.45,lightmapped:!1,family:`foliage`},Mat_Water_Onsen:{hex:`#3B8A8C`,roughness:.1,metallic:.04,alpha:.82,lightmapped:!1,family:`glass`},Mat_Emissive_Warm:{hex:`#FFB969`,roughness:.9,metallic:0,emissiveStrength:2.2,lightmapped:!1,family:`emissive`},Mat_Emissive_Signal:{hex:`#34D399`,roughness:.4,metallic:0,emissiveStrength:2,lightmapped:!1,family:`emissive`},Mat_Metal_Silver:{hex:`#C8CFD8`,roughness:.24,metallic:.85,lightmapped:!1,family:`arch`},Mat_Brass_Warm:{hex:`#C9A45C`,roughness:.3,metallic:.9,lightmapped:!1,family:`arch`},Mat_Miniature_Enamel:{hex:`#FFFFFF`,roughness:.46,metallic:.06,lightmapped:!1,vertexColors:!0,family:`miniature`}},overview:{stationIndex:0,id:`overview`,cameraDesktop:{pos:[22.8,10.6,23.6],target:[0,2.75,-.6]},mobileDistanceMultiplier:1.76,mobileTargetOffsetY:-.75,copy:{zh:{shortLabel:`全島總覽`,title:`ChillPark 微縮主嶼`,summary:`六座建築地標立於玄武岩海島，隨日夜與四季靜靜呼吸。`,cta:`探索六大地標`},en:{shortLabel:`Overview`,title:`ChillPark Island`,summary:`Six architectural landmarks resting on a basalt sanctuary, shifting softly with tide, light, and season.`,cta:`Explore Landmarks`}}},landmarks:[{stationIndex:1,id:`hq`,route:`/`,collection:`Col_Landmark_HQ`,tier:`crown`,threePos:[.4,2.55,.2],blenderPos:[.4,-.2,2.55],footprint:[6.8,5.2],peakY:6.2,hitbox:{center:[.4,4.15,.2],size:[6.4,3.3,4.8]},meltZone:[.4,2.55,.2,5.8],cameraDesktop:{pos:[5,6.2,9.6],target:[.4,3.85,.2]},mobileDistanceMultiplier:1.26,pivots:[{name:`Pivot_HQ_GlassDoor`,threePos:[.4,3.65,2.15],blenderPos:[.4,-2.15,3.65],motion:`slide_x`,amplitude:1.35},{name:`Pivot_HQ_Beacon`,threePos:[2.2,5.65,-.8],blenderPos:[2.2,.8,5.65],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`主嶼指揮閣`,title:`主嶼指揮閣`,summary:`懸挑雪松屋簷俯瞰海灣，掌管全港泊車即時搜尋與路線比較。`,mechanicLabel:`展開玻璃廳與海港風標`,cta:`前往 ChillPark ↗`},en:{shortLabel:`ChillPark HQ`,title:`ChillPark Main Pavilion`,summary:`Cantilevered cedar eaves overlooking the cove — headquarters for Hong Kong live parking search.`,mechanicLabel:`Slide Atrium & Sweep Vane`,cta:`Open ChillPark ↗`}}},{stationIndex:2,id:`jp`,route:`/jp/`,collection:`Col_Landmark_JP`,tier:`ridge`,threePos:[-7.6,1.65,-2.2],blenderPos:[-7.6,2.2,1.65],footprint:[5.4,4.6],peakY:5.5,hitbox:{center:[-7.6,3.55,-2.2],size:[6,4,5.2]},meltZone:[-7.6,1.65,-2.2,6.2],cameraDesktop:{pos:[-13.4,5.8,4.2],target:[-7.6,3.15,-2.2]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],motion:`tip_z`,amplitude:-.56},{name:`Pivot_JP_RopewayCar`,threePos:[-7.6,4.85,-3.55],blenderPos:[-7.6,3.55,4.85],motion:`glide_x`,amplitude:1.6}],copy:{zh:{shortLabel:`仙台藏王湯屋`,title:`仙台·藏王湯屋`,summary:`檜木飛簷映照火山露天湯池，收錄東北雪國行程與選宿手冊。`,mechanicLabel:`傾倒鹿威與啟動纜車`,cta:`打開冬日旅程手冊 ↗`},en:{shortLabel:`Sendai Onsen`,title:`Sendai & Zao Onsen Pavilion`,summary:`Sweeping cedar eaves over a volcanic rotenburo pool, housing the Tohoku winter journey and hotel guide.`,mechanicLabel:`Tip Shishi-Odoshi & Glide Ropeway`,cta:`Open Trip Guide ↗`}}},{stationIndex:3,id:`ielts8`,route:`/ielts8/`,collection:`Col_Landmark_IELTS`,tier:`apex`,threePos:[-3.8,3.1,-6.4],blenderPos:[-3.8,6.4,3.1],footprint:[3.8,3.8],peakY:9.8,hitbox:{center:[-3.8,6.45,-6.4],size:[4.4,6.9,4.4]},meltZone:[-3.8,3.1,-6.4,4.5],cameraDesktop:{pos:[5.6,9.4,3.8],target:[-3.8,6.3,-6.4]},mobileDistanceMultiplier:1.28,pivots:[{name:`Pivot_IELTS_Louvers_L`,threePos:[-4.75,5.85,-4.65],blenderPos:[-4.75,4.65,5.85],motion:`swing_y`,amplitude:-.78},{name:`Pivot_IELTS_Louvers_R`,threePos:[-2.85,5.85,-4.65],blenderPos:[-2.85,4.65,5.85],motion:`swing_y`,amplitude:.78},{name:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`學術書塔`,title:`學術書塔`,summary:`洞石與垂木交織的島嶼燈塔，每日十分鐘精進 IELTS 8.0 詞彙與寫作。`,mechanicLabel:`開啟百葉書窗與渾儀`,cta:`進入每日詞彙訓練 ↗`},en:{shortLabel:`Library Tower`,title:`IELTS 8 Archival Tower`,summary:`Travertine and vertical-cedar campanile crowned by an armillary beacon for daily IELTS 8.0 study.`,mechanicLabel:`Open Louvers & Spin Armillary`,cta:`Open Study Folio ↗`}}},{stationIndex:4,id:`1takepass`,route:`/1takepass/`,collection:`Col_Landmark_1TP`,tier:`ridge`,threePos:[7.8,1.65,-2.6],blenderPos:[7.8,2.6,1.65],footprint:[6,4.4],peakY:5.4,hitbox:{center:[7.8,3.45,-2.6],size:[6.4,3.9,4.8]},meltZone:[7.8,1.65,-2.6,5.4],cameraDesktop:{pos:[14.4,6,4.4],target:[7.8,3.1,-2.6]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_1TP_Car`,threePos:[7.8,3.18,-2.92],blenderPos:[7.8,2.92,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],motion:`signal_cycle`,amplitude:1}],copy:{zh:{shortLabel:`駕考天橋館`,title:`都市駕考天橋館`,summary:`弧形洞石高架橋橫越東岸岩隙，收錄三百題 1A 自動波筆試與路標庫。`,mechanicLabel:`轉綠燈並駛過天橋`,cta:`開始 1A 筆試練習 ↗`},en:{shortLabel:`Driving Overpass`,title:`Urban Driving Overpass`,summary:`Curved travertine hillside flyover and glazed study lounge with 300 HK 1A driving exam questions.`,mechanicLabel:`Green Signal & Run Coupe`,cta:`Start 1A Practice ↗`}}},{stationIndex:5,id:`workout`,route:`/workout/`,collection:`Col_Landmark_Workout`,tier:`waterfront`,threePos:[6.8,.75,4.4],blenderPos:[6.8,-4.4,.75],footprint:[5,4],peakY:4.5,hitbox:{center:[6.8,2.6,4.4],size:[5.4,3.8,4.4]},meltZone:[6.8,.75,4.4,4.8],cameraDesktop:{pos:[13.2,5,11.4],target:[6.8,2.3,4.4]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Workout_Skylight`,threePos:[6.8,3.65,4.05],blenderPos:[6.8,-4.05,3.65],motion:`tilt_x`,amplitude:.49},{name:`Pivot_Workout_Dial`,threePos:[6.8,2.55,5.75],blenderPos:[6.8,-5.75,2.55],motion:`sweep_z`,amplitude:-6.283185}],copy:{zh:{shortLabel:`日光健身室`,title:`日光玻璃健身室`,summary:`鋸齒天窗引入海岸晨光，以精準六十分鐘訓練計時器刻畫每日節奏。`,mechanicLabel:`開啟鋸齒天窗與計時盤`,cta:`啟動訓練計時器 ↗`},en:{shortLabel:`Athletic Studio`,title:`Sunlit Glass Athletic Studio`,summary:`Sawtooth north-light studio cantilevered over the waterfront deck for 60-minute interval workouts.`,mechanicLabel:`Open Skylight & Sweep Timer`,cta:`Launch Workout Timer ↗`}}},{stationIndex:6,id:`pillsreminder`,route:`/pillsreminder/`,collection:`Col_Landmark_Pills`,tier:`waterfront`,threePos:[-6.4,.75,4.8],blenderPos:[-6.4,-4.8,.75],footprint:[4.6,3.8],peakY:4.6,hitbox:{center:[-6.4,2.65,4.8],size:[5,4,4.2]},meltZone:[-6.4,.75,4.8,5],cameraDesktop:{pos:[-12.4,4.8,11.8],target:[-6.4,2.2,4.8]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Pills_Vent_L`,threePos:[-6.85,3.85,4.8],blenderPos:[-6.85,-4.8,3.85],motion:`tilt_z`,amplitude:.42},{name:`Pivot_Pills_Vent_R`,threePos:[-5.95,3.85,4.8],blenderPos:[-5.95,-4.8,3.85],motion:`tilt_z`,amplitude:-.42}],copy:{zh:{shortLabel:`草本溫室`,title:`靜謐草本溫室`,summary:`黑銅拱架覆蓋琉璃花房，以溫和清晰節律陪伴每日服藥與照護紀錄。`,mechanicLabel:`升起溫室蝶翼天窗`,cta:`檢視四日食藥表 ↗`},en:{shortLabel:`Apothecary`,title:`Botanical Apothecary Greenhouse`,summary:`Ribbed bronze conservatory over a travertine reflection pond keeping calm daily medication logs.`,mechanicLabel:`Lift Butterfly Ridge Vents`,cta:`Open Dose Schedule ↗`}}}],ambientPivots:[{name:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],motion:`bob_water`,amplitude:.06},{name:`Pivot_Star_Ferry`,threePos:[16.34,0,14.11],blenderPos:[16.34,-14.11,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_Harbor_Sailboat`,threePos:[-14.44,0,12.95],blenderPos:[-14.44,-12.95,0],motion:`harbor_orbit`,amplitude:1},{name:`Pivot_JP_Noren`,threePos:[-7.22,3.83,-1.5],blenderPos:[-7.22,1.5,3.83],motion:`sway_x`,amplitude:.12},{name:`Pivot_JP_RopewayCar_B`,threePos:[-7.6,4.85,-4.05],blenderPos:[-7.6,4.05,4.85],motion:`glide_x`,amplitude:-1.6},{name:`Pivot_1TP_Bus`,threePos:[8.648,3.18,-2.204],blenderPos:[8.648,2.204,3.18],motion:`arc_car`,amplitude:-1},{name:`Pivot_1TP_Taxi`,threePos:[6.462,3.18,-2.814],blenderPos:[6.462,2.814,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],motion:`spin_y`,amplitude:3.49},{name:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],motion:`swing_y`,amplitude:.52},{name:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],motion:`tip_z`,amplitude:.45},{name:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],motion:`spin_y`,amplitude:12.566},{name:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],motion:`swing_y`,amplitude:-.18},{name:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],motion:`slide_x`,amplitude:.28},{name:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],motion:`tip_z`,amplitude:.08},{name:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],motion:`spin_y`,amplitude:6.283},{name:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],motion:`spin_y`,amplitude:6.283}],cutawayRoofs:[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}],codexProps:[{id:`harbor_skiff`,stationIndex:0,nodeName:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],hitbox:[2.5,.95,1.35],cameraPos:[5.4,2.35,13.8],cameraTarget:[2.2,.24,10.2],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`泊岸雪松小艇`,titleEn:`Moored Harbor Skiff`,storyZh:`繫於南碼頭東灣的手工雪松木艇，隨海港潮汐輕輕起伏，見證每日啟航的靜謐時刻。`,storyEn:`Hand-built in clinker cedar along the east cove, rising gently with every harbor tide.`},{id:`star_ferry_bell`,stationIndex:0,nodeName:`Pivot_Jetty_HarborBell`,threePos:[-1.05,1.48,9.95],blenderPos:[-1.05,-9.95,1.48],hitbox:[.65,1.05,.65],cameraPos:[-3.85,2.55,13.1],cameraTarget:[-1.05,1.38,9.95],indoor:!1,requiresCutaway:!1,sfx:`bell`,titleZh:`維港碼頭銅鐘`,titleEn:`Star Ferry Harbor Bell`,storyZh:`懸於潮汐碼頭盡頭的鑄銅報時鐘，清脆鐘聲喚起天星小輪靠岸時的舊日海港情懷。`,storyEn:`Cast in marine brass at the jetty pierhead, echoing classic Victoria Harbour crossings.`},{id:`plaza_compass`,stationIndex:0,nodeName:`Pivot_Plaza_CompassNeedle`,threePos:[0,.78,7.25],blenderPos:[0,-7.25,.78],hitbox:[1.3,.35,1.3],cameraPos:[1.85,3.65,10.65],cameraTarget:[0,.8,7.25],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`南岸黃銅羅盤`,titleEn:`South Plaza Compass Rose`,storyZh:`鑲嵌於南廣場玄武岩地磚中央的方位羅盤，指針恆指正北，為初臨海島的旅人引路。`,storyEn:`Set flush into the basalt arrival quay, anchoring every heading across the sanctuary.`},{id:`hq_vinyl`,stationIndex:1,nodeName:`Pivot_HQ_Vinyl`,threePos:[-.38,3.485,-1.52],blenderPos:[-.38,1.52,3.485],hitbox:[.65,.42,.55],cameraPos:[1.45,5.45,2.65],cameraTarget:[-.38,3.44,-1.52],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`主嶼黑膠唱盤`,titleEn:`HQ Spinning Vinyl Turntable`,storyZh:`置於指揮閣北側木櫃上的胡桃木唱盤，唱針輕落即隨心境切換爐火、微雨與午夜樂章。`,storyEn:`A drop of its brass tonearm shifts the pavilion between hearth, rain, and lo-fi moods.`},{id:`hq_monitors`,stationIndex:1,nodeName:`Screen_HQ_Left`,threePos:[2.32,3.83,.54],blenderPos:[2.32,-.54,3.83],hitbox:[.65,.58,1.35],cameraPos:[-.95,6.35,2.75],cameraTarget:[2.2,3.8,.54],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`指揮閣雙螢幕桌`,titleEn:`HQ Live Dual-Monitor Desk`,storyZh:`面向海灣的實木工作檯配以雙螢幕顯示器，即時呈現全港泊車動態與海島氣象讀數。`,storyEn:`Twin angled displays overlook the harbor, streaming live Hong Kong parking and coastal weather.`},{id:`hq_espresso`,stationIndex:1,nodeName:`Prop_HQ_EspressoCarafe`,threePos:[2.08,3.68,-1.46],blenderPos:[2.08,1.46,3.68],hitbox:[.85,.55,.65],cameraPos:[4.35,5.45,1.95],cameraTarget:[2.08,3.62,-1.46],indoor:!0,requiresCutaway:!0,sfx:`tap`,titleZh:`手沖咖啡玻璃壺`,titleEn:`Espresso Bar Carafe`,storyZh:`置於指揮閣東北角吧檯的手沖咖啡壺，晨間微熱蒸氣為規劃行程的一天揭開序幕。`,storyEn:`Warm steam curls from the walnut espresso counter, marking the calm morning ritual.`},{id:`jp_shishi`,stationIndex:2,nodeName:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],hitbox:[.9,.85,.75],cameraPos:[-12.2,3.95,2.15],cameraTarget:[-9.1,2.25,-.75],indoor:!1,requiresCutaway:!1,sfx:`mechanic`,titleZh:`竹製驚鹿添水`,titleEn:`Bamboo Shishi-Odoshi`,storyZh:`湯池畔承接山泉的青竹鹿威，注滿傾瀉敲擊玄武岩的清響，令整個庭園瞬間靜謐。`,storyEn:`Fed by warm mineral runoff beside the rotenburo, each bamboo knock stills the courtyard.`},{id:`jp_omikuji`,stationIndex:2,nodeName:`Prop_JP_OmikujiBox`,threePos:[-6.18,2.39,-2.86],blenderPos:[-6.18,2.86,2.39],hitbox:[.55,.65,.55],cameraPos:[-10.1,7.35,.35],cameraTarget:[-6.18,2.39,-2.86],indoor:!0,requiresCutaway:!0,sfx:`omikuji`,titleZh:`湯屋木製御神籤筒`,titleEn:`Onsen Omikuji Box`,storyZh:`靜置於湯屋榻榻米茶室的六角雪松籤筒，輕搖一籤即可為東北雪國之旅占卜吉運。`,storyEn:`Resting beside the tatami chabudai, this hexagonal cedar shaker draws fortunes for Tohoku travels.`},{id:`ielts_armillary`,stationIndex:3,nodeName:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],hitbox:[1.25,1.25,1.25],cameraPos:[.35,10.1,-2.45],cameraTarget:[-3.8,8.95,-6.4],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`書塔黃銅渾天儀`,titleEn:`Golden Armillary Sphere`,storyZh:`高踞學術書塔頂層八角燈樓的黃銅渾天儀，日夜緩緩運轉，如燈塔般守護每日詞彙修煉。`,storyEn:`Crowned inside the tower's octagonal lantern, keeping steady rhythm with daily IELTS study.`},{id:`ielts_telescope`,stationIndex:3,nodeName:`Pivot_IELTS_Telescope`,threePos:[-2.78,8.95,-5.38],blenderPos:[-2.78,5.38,8.95],hitbox:[.78,.95,.78],cameraPos:[.95,9.75,-2.1],cameraTarget:[-2.78,8.85,-5.38],indoor:!1,requiresCutaway:!1,sfx:`tap`,titleZh:`書塔天臺黃銅望遠鏡`,titleEn:`Library Brass Telescope`,storyZh:`架設於書塔東南觀星露臺的折射式黃銅望遠鏡，能將維港夜色與遠岸星光盡收眼底。`,storyEn:`Mounted on the southeast travertine parapet, sweeping from harbor lights to winter constellations.`},{id:`otp_gantry`,stationIndex:4,nodeName:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],hitbox:[.95,1.65,1.65],cameraPos:[12.55,5.25,1.15],cameraTarget:[8.6,4.08,-2.2],indoor:!1,requiresCutaway:!1,sfx:`correct`,titleZh:`高架橋交通燈架`,titleEn:`1TakePass Traffic Gantry`,storyZh:`橫跨東岸弧形高架橋的懸臂交通燈架，一轉翠綠即放行銀色轎跑，重現香港駕考實景。`,storyEn:`Spanning the curved east viaduct, its emerald signal clears traffic across a miniature HK road test.`},{id:`otp_camera`,stationIndex:4,nodeName:`Pivot_1TP_CameraTripod`,threePos:[5.45,2.42,-.05],blenderPos:[5.45,.05,2.42],hitbox:[.68,.95,.68],cameraPos:[8.45,3.65,3.1],cameraTarget:[5.45,2.35,-.05],indoor:!1,requiresCutaway:!1,sfx:`shutter`,titleZh:`復古底片相機腳架`,titleEn:`Vintage Camera Tripod`,storyZh:`立於東岸景觀平臺的雙鏡復古相機與三腳架，專為捕捉天橋跑車與黃昏海面剪影而設。`,storyEn:`Poised on the east ridge overlook, framing golden-hour reflections along the curving flyover.`},{id:`workout_rower`,stationIndex:5,nodeName:`Pivot_Workout_RowingErg`,threePos:[5.71,1.26,5.08],blenderPos:[5.71,-5.08,1.26],hitbox:[1.5,.75,.65],cameraPos:[9.2,4.2,8.6],cameraTarget:[5.71,1.26,5.08],indoor:!0,requiresCutaway:!0,sfx:`mechanic`,titleZh:`室內水阻划船機`,titleEn:`Workout Rowing Ergometer`,storyZh:`設於日光玻璃健身室南翼的精鋼划船機，每一下順暢拉槳皆與外牆六十分鐘計時盤共鳴。`,storyEn:`Aligned beneath the sawtooth north-light bay, pacing the studio's sixty-minute interval rhythm.`},{id:`workout_guitar`,stationIndex:5,nodeName:`Pivot_Workout_Guitar`,threePos:[5.02,1.38,5.9],blenderPos:[5.02,-5.9,1.38],hitbox:[.55,.92,.55],cameraPos:[3.45,2.55,9.75],cameraTarget:[5.02,1.38,5.9],indoor:!1,requiresCutaway:!1,sfx:`chime`,titleZh:`海畔木結他架`,titleEn:`Acoustic Guitar Stand`,storyZh:`靠立於健身室南面煙燻橡木露臺的原聲木結他，訓練過後輕撥數聲和弦，讓脈搏隨海風平復。`,storyEn:`Waiting on the sunlit waterfront deck for unhurried sunset chords after training.`},{id:`pills_sundial`,stationIndex:6,nodeName:`Pivot_Pills_Sundial`,threePos:[-4.02,1.44,6.28],blenderPos:[-4.02,-6.28,1.44],hitbox:[.65,.98,.65],cameraPos:[-2.35,2.85,10.15],cameraTarget:[-4.02,1.36,6.28],indoor:!1,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`溫室花園黃銅日晷`,titleEn:`Apothecary Sundial`,storyZh:`矗立於草本溫室南畔步道的洞石黃銅日晷，隨日光斜影精準標記每日定時服藥與補水節律。`,storyEn:`Standing beside the reflection pond, tracing quiet daylight reminders for hydration and care.`},{id:`pills_mortar`,stationIndex:6,nodeName:`Pivot_Pills_HerbMortar`,threePos:[-6.44,1.7,4.58],blenderPos:[-6.44,-4.58,1.7],hitbox:[.62,.52,.62],cameraPos:[-6.44,2.6,8.75],cameraTarget:[-6.44,1.7,4.58],indoor:!0,requiresCutaway:!1,sfx:`glass_chime`,titleZh:`琉璃草本發光石臼`,titleEn:`Glowing Herb Mortar`,storyZh:`置於溫室中央橡木工作檯的火山岩藥臼，微暖琥珀草本光暈伴隨輕磨節奏，撫慰每日身心。`,storyEn:`Carved from dark basalt at the heart of the conservatory, honoring calm daily wellness rituals.`}],cinemaTourWaypoints:[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}]},ee=`modulepreload`,te=function(e){return`/home/`+e},Z={},ne={},Q=function(e){return e.pathname.endsWith(`.css`)},re=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ie=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=te(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=Q(i);return re(Z,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?ne[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ee,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete ne[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(ne[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},ae=()=>typeof navigator<`u`&&`audioSession`in navigator?navigator.audioSession:null;function oe(e){try{let e=ae();e&&(e.type=`ambient`)}catch{}try{e.resume().catch(()=>{});let t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.onended=()=>t.disconnect(),t.start(0)}catch{}}function se(e){let t=typeof window<`u`?window:null,n=typeof document<`u`?document:null,r=`idle`,i=!1,a=null,o=null,s=null,c=null,l=null,u=0,d=null,f=!1,p=!1,m=t=>{!p&&r!==t&&e(r=t)},h=()=>{d!==null&&(clearTimeout(d),d=null)},g=()=>!p&&i&&!!a&&!n?.hidden,_=e=>{!t||f===e||e&&p||(f=e,e?t.addEventListener(`pointerdown`,b,{capture:!0,once:!0}):t.removeEventListener(`pointerdown`,b,{capture:!0}))},v=()=>{if(!g()||!a)return;let e=a.state;if(e===`running`){if(_(!1),o?.setMuted(!1),o?.fadeIn(200),m(`on`),u>0&&o){let e=Date.now()<=u;u=0,e&&o.playFireworksFinale()}}else(e===`interrupted`||e===`suspended`)&&(o?.fadeOut(100),m(`interrupted`),_(!0))},y=async()=>{g()&&a&&(await a.resume().catch(()=>{}),v())};function b(){f=!1,g()&&a&&(oe(a),y())}let x=()=>{ae()?.state===`active`&&y()},S=()=>{h(),!p&&a&&i&&(n?.hidden?(o?.fadeOut(180),d=setTimeout(()=>{d=null,n.hidden&&a?.state===`running`&&a.suspend().catch(()=>{})},220)):y())},C=(e,r)=>{e[r](`statechange`,v),ae()?.[r]?.(`statechange`,x),n?.[r](`visibilitychange`,S),t?.[r](`pageshow`,S)},w=()=>{if(p||!t)return null;if(!a){let e=t.AudioContext||t.webkitAudioContext;if(!e)return null;a=new e,C(a,`addEventListener`)}return i=!0,_(!1),h(),oe(a),a},T=async e=>{let t=o??await(s??=ie(()=>import(`./islandAudioEngine-Dv4xZ4yr.js`).then(t=>p||a!==e?null:(o=t.mountIslandAudio(e,c??{}),c&&o.update(c),l!==null&&o.setVinylMood(l),o)),[]).catch(()=>(s=null,null)));!p&&a&&a===e&&(t?i?(t.setVinylMood(l),n?.hidden?S():a.state===`running`?v():await y()):(u=0,t.setVinylMood(null),t.setMuted(!0),m(`muted`)):(i=!1,u=0,m(`idle`)))};return{async toggle(){if(p||!t)return;if(i&&r===`on`){i=!1,u=0,_(!1),h(),o?.setMuted(!0),m(`muted`);return}let e=w();e&&await T(e)},sync(e){c=e,o?.update(e)},playSfx(e){!p&&r===`on`&&o&&a?.state===`running`&&o.playSfx(e)},setVinylMood(e){if(p)return;if(l=e,e===null){o?.setVinylMood(null);return}let t=w();t&&(o?(o.setVinylMood(e),n?.hidden?S():t.state===`running`?v():y()):T(t))},playFireworksFinale(){if(p||!t||n?.hidden||r===`muted`)return;if(o&&a&&i){if(a.state===`running`){u=0,o.playFireworksFinale();return}u=Date.now()+2500,oe(a),y();return}let e=w();e&&(u=Date.now()+2500,T(e))},getState:()=>r,dispose(){if(p)return;p=!0,i=!1,l=null,u=0,h(),_(!1);let e=a;a=null,e&&C(e,`removeEventListener`),o?.dispose(),o=null,e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var ce=34,le=36,ue=M.degToRad(52),de=36,fe=52,pe=450,me=1.08,he=.35,ge=.85,_e=-.65,et=.72,tt=.62,nt=6,rt=3,it=2/.3,at=225e-6,ot=1e-4,st=new I(0,1,0);function ct(e,t,n){return e<t?t:e>n?n:e}function lt(e,t,n,r,i){let a=r*i,o=1/(1+a+.48*a*a+.235*a*a*a),s=e.x-t.x,c=e.y-t.y,l=e.z-t.z,u=(n.x+r*s)*i,d=(n.y+r*c)*i,f=(n.z+r*l)*i;n.x=(n.x-r*u)*o,n.y=(n.y-r*d)*o,n.z=(n.z-r*f)*o,e.x=t.x+(s+u)*o,e.y=t.y+(c+d)*o,e.z=t.z+(l+f)*o}function ut(e,t){let n=Math.max(.1,e/Math.max(1,t));if(t<=pe&&n>=1)return le;if(n>=1.2)return ce;if(n<.85)return ct(M.radToDeg(2*Math.atan(Math.tan(ue*.5)/n)),de,fe);let r=(n-.85)/.35;return M.lerp(42,ce,r)}function $(e,t){for(let n=0;n<e.landmarks.length;n+=1)if(e.landmarks[n].stationIndex===t)return e.landmarks[n];return e.landmarks[t-1]??null}function dt(e,t,n,r,i){let a=new q(e,t);a.enableDamping=!0,a.dampingFactor=.065,a.zoomSpeed=.85,a.enablePan=!1,a.minPolarAngle=.28,a.maxPolarAngle=1.38,a.minDistance=nt,a.maxDistance=68;let o=Math.max(1,t.clientWidth||(typeof window<`u`?window.innerWidth:1440)),s=Math.max(1,t.clientHeight||(typeof window<`u`?window.innerHeight:900)),c=typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,l=o<768||c,u=!1;a.rotateSpeed=l?tt:et;let d=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,f=d?d.matches:!1,p=new I,m=new I,h=new I,g=new I,_=new I,v=new I,y=new I,b=new I,x=new I,S=new I,C=new I,w=new I,T=new I,E=new I,D=new I,O=!1,k=!1,A=!1,j=!1,N=0,P=0,F=`overview`,L=`overview`,R=!1,z=0,B=0,V=0,H=0;function U(){y.lengthSq()>0&&(e.position.sub(y),y.set(0,0,0))}function W(){S.copy(e.position),C.copy(a.target),a.enableDamping=!1,a.update(0),e.position.copy(S),a.target.copy(C),a.update(0),a.enableDamping=!0}function G(e,t,r,i,a){let c=e>0?$(n,e):null,u=c?c.cameraDesktop:n.overview.cameraDesktop,d=c?c.mobileDistanceMultiplier:n.overview.mobileDistanceMultiplier;i.set(u.pos[0],u.pos[1],u.pos[2]),a.set(u.target[0],u.target[1],u.target[2]);let f=Math.max(.1,o/Math.max(1,s)),p=s<=pe&&f>=1,m=f<.85,h=f>=1.2&&!p,g=1,_=0,v=0;if(p)g=me,v=r&&t===`focus`?ge:0;else if(m)g=d,_=t===`focus`&&e>0?_e:n.overview.mobileTargetOffsetY;else if(h)v=r&&t===`focus`?he:0;else{let i=ct((f-.85)/.35,0,1);if(l){let r=t===`focus`&&e>0?_e:n.overview.mobileTargetOffsetY;g=M.lerp(d,1,i),_=M.lerp(r,0,i)}else v=r&&t===`focus`?he:0}g!==1&&(D.subVectors(i,a).multiplyScalar(g),i.copy(a).add(D)),_!==0&&(a.y+=_),v!==0&&(w.subVectors(a,i).normalize(),T.crossVectors(w,st),T.lengthSq()>1e-6&&(T.normalize(),a.addScaledVector(T,v)))}let K=!1,J=!1,Y=!1,X=!1;function ee(t,n){k=!1,K=!1,h.set(0,0,0),g.set(0,0,0),V=0,H=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),W(),N=t,P=t,L=n,F=n,i(t,n)}function te(e,t,n){n||f?ee(e,t):(U(),W(),k||(h.set(0,0,0),g.set(0,0,0)),P=e,L=t,F=t,k=!0)}function Z(){R||(X&&(X=!1,Y=!1,W()),k=!1,J=!1,K=!1,h.set(0,0,0),g.set(0,0,0),A=!0,j=!0,r())}function ne(){A=!1}function Q(e){(f=e.matches)&&(U(),V=0,H=0)}return a.addEventListener(`start`,Z),a.addEventListener(`end`,ne),d&&typeof d.addEventListener==`function`&&d.addEventListener(`change`,Q),e.aspect=o/s,e.fov=ut(o,s),e.updateProjectionMatrix(),G(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),W(),{controls:a,flyToStation:function(t,r,i=!1){if(R)return;let o=ct(Math.round(t),0,n.landmarks.length);r===`focus`&&F===`overview`?(_.copy(e.position).sub(y),v.copy(a.target),O=!0):r===`overview`&&(O=!1),u=r===`focus`&&o>0,j=!1,K=!1,J=!1,Y=!1,X=!1,a.minDistance=nt,G(o,r,u,p,m),te(o,r,i)},flyToPose:function(t,n,r=!1){R||(!O&&F===`overview`&&(_.copy(e.position).sub(y),v.copy(a.target),O=!0),u=!1,j=!1,K=!1,Y=!1,X=!1,a.minDistance=rt,p.set(t[0],t[1],t[2]),m.set(n[0],n[1],n[2]),r||f?(k=!1,J=!1,h.set(0,0,0),g.set(0,0,0),V=0,H=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),W()):(U(),W(),k||(h.set(0,0,0),g.set(0,0,0)),J=!0,k=!0))},applyExternalPose:function(t,n){R||(X||(U(),W()),k=!1,J=!1,K=!1,h.set(0,0,0),g.set(0,0,0),V=0,H=0,y.set(0,0,0),a.minDistance=nt,e.position.copy(t),a.target.copy(n),e.lookAt(a.target),e.updateMatrixWorld(),Y=!0,X=!0)},returnFromFocus:function(e=!1){R||(u=!1,j=!1,J=!1,Y=!1,X=!1,a.minDistance=nt,O?(p.copy(_),m.copy(v),O=!1,K=!0):(K=!1,G(0,`overview`,!1,p,m)),te(0,`overview`,e))},handleResize:function(t,n,r,i){if(R)return;let c=o,d=s,h=u,g=l;if(o=Math.max(1,t),s=Math.max(1,n),l=r,u=i,a.rotateSpeed=r?tt:et,e.aspect=o/s,e.fov=ut(o,s),e.updateProjectionMatrix(),k){!K&&!J&&G(P,L,u,p,m);return}let _=g!==r||Math.abs(c-o)>2||Math.abs(d-s)>2;h!==u&&F===`focus`&&N>0&&!j?(K=!1,G(N,`focus`,u,p,m),te(N,`focus`,f)):_&&N===0&&F===`overview`&&!j&&(U(),G(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),W())},update:function(t,n,r){if(R)return!1;if(Y)return Y=!1,!0;X&&(X=!1,W());let o=t>0?Math.min(t,.05):.016;b.copy(e.position),x.copy(a.target),U();let s=!1;if(k){lt(e.position,p,h,it,o),lt(a.target,m,g,it,o);let t=e.position.distanceToSquared(p),n=a.target.distanceToSquared(m);if(t<at&&n<ot){e.position.copy(p),a.target.copy(m),h.set(0,0,0),g.set(0,0,0);let t=J;if(k=!1,J=!1,K=!1,W(),s=!0,!t){N=P;let e=L;F=e,i(N,e)}}else e.lookAt(a.target)}else a.update(o);if(f)V=0,H=0;else if(!r){let e=k||A?0:z,t=k||A?0:B,n=1-Math.exp(-5.5*o);V+=(e-V)*n,H+=(t-H)*n,Math.abs(e-V)<1e-4&&(V=e),Math.abs(t-H)<1e-4&&(H=t)}if(Math.abs(V)>1e-5||Math.abs(H)>1e-5){let t=e.position.distanceTo(a.target),n=Math.min(.42,t*.013),r=Math.min(.24,t*.008);w.subVectors(a.target,e.position).normalize(),T.crossVectors(w,st),T.lengthSq()>1e-6?T.normalize():T.set(1,0,0),E.crossVectors(T,w).normalize(),y.set(0,0,0).addScaledVector(T,V*n).addScaledVector(E,H*r),e.position.add(y),e.lookAt(a.target)}return k||s||b.distanceToSquared(e.position)>1e-10||x.distanceToSquared(a.target)>1e-10},isFlying:()=>k,setPointerParallax:function(e,t){Number.isFinite(e)&&Number.isFinite(t)&&(z=ct(e,-1,1),B=ct(t,-1,1))},dispose:function(){R||(R=!0,k=!1,U(),a.removeEventListener(`start`,Z),a.removeEventListener(`end`,ne),d&&typeof d.removeEventListener==`function`&&d.removeEventListener(`change`,Q),a.dispose())}}}var ft=1.22,pt=1.18,mt=-.14,ht=.85,gt=[`pointerdown`,`wheel`,`touchstart`,`keydown`],_t=[{pos:[22.8,10.6,23.6],target:[0,2.8,-.6]},{pos:[4.5,5.2,18.2],target:[1.2,2.1,4.2]},{pos:[-13.2,5.4,13],target:[-6.4,2.3,4.8]},{pos:[-17.6,6.4,2.6],target:[-7.6,3.2,-2.2]},{pos:[-14.8,9.8,-11.8],target:[-4.2,5.8,-5.6]},{pos:[-1.8,11.4,-17.4],target:[-3.4,6.2,-5.4]},{pos:[13.2,8.2,-13.6],target:[7.2,3.4,-2.6]},{pos:[18.4,6.4,-.4],target:[7.8,3.1,-2.4]},{pos:[15.4,5.6,11.8],target:[6.8,2.4,4.4]},{pos:[12,8.4,17.6],target:[.4,3.8,.2]}];function en(e){if(!Number.isFinite(e))return 18;let t=(e%24+24)%24;return t===0?0:t}function tn(e,t){return typeof t==`number`&&Number.isFinite(t)&&t>0?t<ht:e?typeof window<`u`&&window.innerHeight>0&&window.innerWidth<768?window.innerWidth/window.innerHeight<ht:!0:!1}function nn(e,t){let n=function(e){let t=e.cinemaTourWaypoints;return Array.isArray(t)&&t.length>=3?t:_t}(e),r=n.map(e=>new I(e.pos[0],e.pos[1],e.pos[2])),i=n.map(e=>new I(e.target[0],e.target[1],e.target[2])),a=new D(r,!0,`centripetal`,.5),o=new D(i,!0,`centripetal`,.5);a.arcLengthDivisions=240,o.arcLengthDivisions=240,a.updateArcLengths(),o.updateArcLengths();let s=new I,c=!1,l=0,u=18;function d(){c&&(c=!1,t?.onStop?.())}return{durationSec:36,start:function(e){u=en(e),l=0,c=!0},stop:d,isActive:function(){return c},sample:function(e,t,n,r){c&&Number.isFinite(e)&&e>0&&(l+=e);let i=(l%36+36)%36/36;return a.getPointAt(i,t),o.getPointAt(i,n),tn(r)&&(s.subVectors(t,n).multiplyScalar(ft),t.copy(n).add(s)),{timeOfDay:en(u+i*24),progress:i}},attachCancelListeners:function(e,t){if(typeof window>`u`)return()=>void 0;let n=n=>{c&&(t&&t(n)||(d(),e?.()))},r={capture:!0,passive:!0};for(let e=0;e<gt.length;e+=1)window.addEventListener(gt[e],n,r);return()=>{for(let e=0;e<gt.length;e+=1)window.removeEventListener(gt[e],n,r)}}}}function rn(e,t,n){let[r,i,a]=e.cameraPos,[o,s,c]=e.cameraTarget;if(!tn(t,n))return{pos:[r,i,a],target:[o,s,c]};let l=r-o,u=i-s,d=a-c;return{pos:[o+l*pt,s+u*pt,c+d*pt],target:[o,s+mt,c]}}var an=1,on=8,sn=350,cn=900,ln=256,un=324,dn=50;function fn(e,t,n,r,i,a,o,s){let c=new R({visible:!1,depthWrite:!1,colorWrite:!1}),l=[],u=[],d=new Map,f=[];for(let e=0;e<r.landmarks.length;e+=1){let t=r.landmarks[e],[i,a,o]=t.hitbox.center,[s,f,p]=t.hitbox.size,m=new z(s,f,p),h=new O(m,c);h.name=`PickProxy_${t.id}`,h.position.set(i,a,o),h.visible=!0,h.layers.set(an),h.userData.landmarkId=t.id,h.matrixAutoUpdate=!1,h.updateMatrix(),h.updateMatrixWorld(!0),n.add(h),l.push(h);let g=new I(i,a,o);u.push({id:t.id,pos:g}),d.set(t.id,g)}let p=r.codexProps??[];for(let e=0;e<p.length;e+=1){let t=p[e],[n,r,i]=t.threePos,[a,o,s]=t.hitbox,c=a*.5,l=o*.5,u=s*.5;f.push({id:t.id,requiresCutaway:!!t.requiresCutaway,center:new I(n,r,i),box:new F(new I(n-c,r-l,i-u),new I(n+c,r+l,i+u))})}let m=new v;m.layers.set(an);let h=new S,g=new I,_=new I,y=[],b=new Set,x=null,C=0,w=0,T=0,E=0,D=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,k=!1,A=!1,j=0,M=0,N=-1/0,P=null,L=null,B=!1,V=!1,H=()=>s?.isCutawayOpen?.()??!1;function U(t,n){let r=t!==null||n!==null;r!==B&&(B=r,e.style.cursor=r?`pointer`:``),t!==P&&(P=t,o?.(t)),n!==L&&(L=n,s?.onHoverCodexChange?.(n))}function W(n,r){let i=e.getBoundingClientRect();if(i.width<=0||i.height<=0)return null;let a=n-i.left,o=r-i.top;return h.set(a/i.width*2-1,-(o/i.height)*2+1),t.updateMatrixWorld(),m.setFromCamera(h,t),{localX:a,localY:o,width:i.width,height:i.height}}function G(e){let t=null,n=1/0;for(let r=0;r<f.length;r+=1){let i=f[r];if(i.requiresCutaway&&!e)continue;let a=m.ray.intersectBox(i.box,_);if(a===null)continue;let o=m.ray.origin.distanceToSquared(a);o<n&&(n=o,t=i.id)}return t}function K(e,n,r,i,a){let o=null,s=cn;for(let c=0;c<f.length;c+=1){let l=f[c];if(l.requiresCutaway&&!a||(g.copy(l.center).project(t),g.z<-1||g.z>1))continue;let u=(g.x*.5+.5)*r,d=(-g.y*.5+.5)*i,p=u-e,m=d-n,h=p*p+m*m;h<=s&&(s=h,o={id:l.id,distSq:h,requiresCutaway:l.requiresCutaway,center:l.center})}return o}function q(){if(y.length=0,m.intersectObjects(l,!1,y),y.length>0){let e=y[0].object.userData.landmarkId;if(e)return e}return null}function J(e,n,r,i){let a=null,o=cn;for(let s=0;s<u.length;s+=1){let c=u[s];if(g.copy(c.pos).project(t),g.z<-1||g.z>1)continue;let l=(g.x*.5+.5)*r,d=(-g.y*.5+.5)*i,f=l-e,p=d-n,m=f*f+p*p;m<=o&&(o=m,a=c.id)}return a}function Y(e,n,r,i=!1){let a=W(e,n);if(!a)return null;let o=G(r);if(o!==null)return{kind:`codex`,id:o};let s=q();if(i){let e=K(a.localX,a.localY,a.width,a.height,r);if(e!==null){if(s===null||e.requiresCutaway&&r||t.position.distanceToSquared(e.center)<un)return{kind:`codex`,id:e.id};let n=d.get(s);if(n){g.copy(n).project(t);let r=(g.x*.5+.5)*a.width,i=(-g.y*.5+.5)*a.height,o=(r-a.localX)*(r-a.localX)+(i-a.localY)*(i-a.localY);if(e.distSq<=ln&&e.distSq<o)return{kind:`codex`,id:e.id}}}}if(s!==null)return{kind:`landmark`,id:s};if(i){let e=J(a.localX,a.localY,a.width,a.height);if(e!==null)return{kind:`landmark`,id:e}}return null}function X(e){V||(e.pointerType!==`mouse`||e.button===0)&&(b.add(e.pointerId),b.size===1?(x=e.pointerId,C=e.clientX,w=e.clientY,T=performance.now(),E=1):b.size>E&&(E=b.size))}function ee(e){if(V)return;let t=b.has(e.pointerId)&&e.pointerId===x&&E===1;if(b.delete(e.pointerId),b.size===0&&(x=null,E=0),!t)return;let n=Math.hypot(e.clientX-C,e.clientY-w),r=performance.now()-T;if(n>=on||r>=sn)return;let i=e.pointerType!==`mouse`,o=Y(e.clientX,e.clientY,H(),i);o!==null&&(o.kind===`codex`?s?.onPickCodexProp?.(o.id):a(o.id))}function te(e){b.has(e.pointerId)&&(b.delete(e.pointerId),e.pointerId===x&&(x=null),b.size===0&&(E=0))}function Z(){b.clear(),x=null,E=0}function ne(e){V||e.pointerType===`mouse`&&(!D||D.matches)&&(j=e.clientX,M=e.clientY,k=!0,A=!0)}function Q(){k=!1,A=!1,U(null,null)}return e.addEventListener(`pointerdown`,X),e.addEventListener(`pointerup`,ee),e.addEventListener(`pointercancel`,te),e.addEventListener(`pointermove`,ne),e.addEventListener(`pointerleave`,Q),typeof window<`u`&&(window.addEventListener(`pointerup`,te),window.addEventListener(`pointercancel`,te),window.addEventListener(`blur`,Z)),{updateHover:function(){if(V||!k||!A||i()||b.size>0)return;let e=performance.now();if(e-N<dn)return;N=e,A=!1;let t=Y(j,M,H(),!1);t===null?U(null,null):t.kind===`codex`?U(null,t.id):U(t.id,null)},pickCodexProp:function(e,t,n,r=!0){let i=W(e,t);if(!i)return null;let a=G(n);if(a!==null)return a;if(!r)return null;let o=K(i.localX,i.localY,i.width,i.height,n);return o?o.id:null},pickCodexOrLandmark:Y,dispose:function(){if(!V){V=!0,e.removeEventListener(`pointerdown`,X),e.removeEventListener(`pointerup`,ee),e.removeEventListener(`pointercancel`,te),e.removeEventListener(`pointermove`,ne),e.removeEventListener(`pointerleave`,Q),typeof window<`u`&&(window.removeEventListener(`pointerup`,te),window.removeEventListener(`pointercancel`,te),window.removeEventListener(`blur`,Z)),(B||P!==null||L!==null)&&(P=null,L=null,B=!1,e.style.cursor=``);for(let e=0;e<l.length;e+=1){let t=l[e];n.remove(t),t.geometry.dispose()}l.length=0,u.length=0,d.clear(),f.length=0,y.length=0,b.clear(),c.dispose()}}}}var pn=0,mn=6,hn=90,gn=380,_n=240,er=16,tr=400;function nr(e){if(!e||typeof e!=`object`||!(`tagName`in e))return!1;let t=e,n=typeof t.tagName==`string`?t.tagName.toUpperCase():``;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||!!t.isContentEditable}function rr(e,t){return t===1?e*er:t===2?e*tr:e}function ir(e,t,n,r,i){let a=!1,o=0,s=-1/0,c=0;function l(e){if(a)return;let r=t(),i=Math.max(pn,Math.min(mn,r+e));i!==r&&n(i)}function u(e){if(a||e.ctrlKey)return;e.stopPropagation(),e.preventDefault();let t=rr(e.deltaX,e.deltaMode),n=rr(e.deltaY,e.deltaMode),r=Math.abs(n)>=Math.abs(t)?n:t;if(r===0)return;let i=performance.now();if(i-s<gn)o=0,c=i;else if((i-c>_n||o!==0&&Math.sign(r)!==Math.sign(o))&&(o=0),c=i,o+=r,Math.abs(o)>=hn){let e=o>0?1:-1;o=0,s=i,l(e)}}function d(e){if(a||e.ctrlKey||e.metaKey||e.altKey||nr(e.target))return;let t=e.key;if(t===`0`)e.preventDefault(),n(0);else if(t.length===1&&t>=`1`&&t<=`7`)e.preventDefault(),n(Number(t)-1);else if(t===`ArrowUp`)e.preventDefault(),l(-1);else if(t===`ArrowDown`)e.preventDefault(),l(1);else if(t===`Escape`){if(e.repeat)return;e.preventDefault(),r()}else if(t===`m`||t===`M`){if(e.repeat)return;e.preventDefault(),i()}}return e.addEventListener(`wheel`,u,{passive:!1}),typeof window<`u`&&window.addEventListener(`keydown`,d),{step:l,dispose:function(){a||(a=!0,e.removeEventListener(`wheel`,u),typeof window<`u`&&window.removeEventListener(`keydown`,d))}}}var ar=[{key:`dawn`,phase:.22},{key:`noon`,phase:.5},{key:`golden`,phase:.76},{key:`night`,phase:.86}],or={zh:{brandSub:`微縮主嶼`,seasons:{0:`春`,1:`夏`,2:`秋`,3:`冬`},seasonFull:{0:`春季`,1:`夏季`,2:`秋季`,3:`冬季`},timeStops:{midnight:`宵`,dawn:`晨`,noon:`晝`,golden:`昏`,night:`夜`},quality:{eco:`流暢`,ultra:`精細`},audio:{idle:`音效`,on:`音效開`,muted:`靜音`,interrupted:`輕觸恢復`},weatherSync:`實時天氣`,weatherFallback:`香港實時`,codexBtn:`圖鑑`,toolsBtn:`工具`,cutawayLabel:`建築剖面`,cutawayOn:`剖面已開`,cutawayOff:`剖面已關`,cinemaTourLabel:`電影巡航`,cinemaTourActiveBanner:`巡航中 · 點擊任意處結束`,postcardLabel:`明信片`,postcardSaving:`正在製作明信片`,postcardSaved:`已儲存海島明信片`,postcardFailed:`明信片製作失敗`,codexTitle:`島嶼探索圖鑑`,codexSubtitle:`探索散落海島內外的十六件微縮藏品`,codexDiscovered:`已發現`,codexUndiscovered:`未發現`,codexInspect:`檢視藏品`,codexJumpLandmark:`前往地標`,codexCutawayHint:`需開啟剖面`,codexNewToast:`發現藏品`,codexAllUnlockedToast:`十六件藏品全數解鎖 · 煙花慶典展開`,codexReplayFireworks:`重播煙花慶典`,codexReset:`重置進度`,codexResetConfirm:`再按確認重置`,closeLabel:`關閉`,microHqTitle:`黑膠氛圍唱盤`,microJpTitle:`湯屋御神籤`,microIeltsTitle:`每日 Band 8 詞卡`,microOtpTitle:`1A 筆試快答`,microWorkoutTitle:`60 秒伸展計時`,microPillsTitle:`4-4-6 靜心呼吸`,portal:{replayMechanic:`重播機關`,backToOverview:`返回總覽`,close:`關閉`,dragToClose:`向下滑動關閉面板`},aria:{topBar:`主嶼頂部控制列`,brandHome:`返回 ChillPark 全島總覽`,chapterRail:`海島地標章節導覽`,atmosphereBar:`四季與日夜氣候控制`,atmosphereToggle:`展開或收合氣候控制`,timeSlider:`調整日夜光影時刻`,qualityToggle:`切換畫質模式（流暢或精細）`,audioToggle:`切換海島環境音效`,langToggle:`切換介面語言（繁體中文或英文）`,weatherToggle:`切換香港實時天氣同步`,portalRegion:`地標詳情面板`,announceStation:(e,t)=>e===0?`已返回全島總覽`:`已聚焦第 ${e} 站：${t}`}},en:{brandSub:`Island HQ`,seasons:{0:`Spr`,1:`Sum`,2:`Aut`,3:`Win`},seasonFull:{0:`Spring`,1:`Summer`,2:`Autumn`,3:`Winter`},timeStops:{midnight:`Late`,dawn:`Dawn`,noon:`Noon`,golden:`Dusk`,night:`Night`},quality:{eco:`Eco`,ultra:`Ultra`},audio:{idle:`Sound`,on:`Sound`,muted:`Muted`,interrupted:`Tap Audio`},weatherSync:`Live Weather`,weatherFallback:`HK Live`,codexBtn:`Codex`,toolsBtn:`Tools`,cutawayLabel:`Cutaway`,cutawayOn:`Cutaway On`,cutawayOff:`Cutaway Off`,cinemaTourLabel:`Cinema Tour`,cinemaTourActiveBanner:`Touring · Tap anywhere to exit`,postcardLabel:`Postcard`,postcardSaving:`Saving Postcard`,postcardSaved:`Postcard Saved`,postcardFailed:`Postcard Failed`,codexTitle:`Island Codex`,codexSubtitle:`Explore 16 miniature artifacts hidden across the island`,codexDiscovered:`Discovered`,codexUndiscovered:`Undiscovered`,codexInspect:`Inspect`,codexJumpLandmark:`Open Landmark`,codexCutawayHint:`Cutaway`,codexNewToast:`Discovered`,codexAllUnlockedToast:`All 16 Unlocked · Island Fireworks`,codexReplayFireworks:`Replay Fireworks`,codexReset:`Reset Progress`,codexResetConfirm:`Tap Again to Reset`,closeLabel:`Close`,microHqTitle:`Vinyl Ambience`,microJpTitle:`Onsen Omikuji`,microIeltsTitle:`Band 8 Word Folio`,microOtpTitle:`1A Flash Quiz`,microWorkoutTitle:`60s Stretch Timer`,microPillsTitle:`4-4-6 Calm Breath`,portal:{replayMechanic:`Replay Mechanic`,backToOverview:`Back to Overview`,close:`Close`,dragToClose:`Swipe down to close panel`},aria:{topBar:`Island control bar`,brandHome:`Return to ChillPark Island Overview`,chapterRail:`Island landmark chapters`,atmosphereBar:`Season and diurnal atmosphere controls`,atmosphereToggle:`Toggle atmosphere controls`,timeSlider:`Adjust day and night light phase`,qualityToggle:`Toggle quality tier between Eco and Ultra`,audioToggle:`Toggle ambient island audio`,langToggle:`Switch interface language between Traditional Chinese and English`,weatherToggle:`Toggle live Hong Kong weather sync`,portalRegion:`Landmark portal panel`,announceStation:(e,t)=>e===0?`Returned to Island Overview`:`Focused station ${e}: ${t}`}}};function sr(e){return or[e]}function cr(e){let t=(e%1+1)%1;return t>=.16&&t<.34?`dawn`:t>=.34&&t<.67?`noon`:t>=.67&&t<.81?`golden`:t>=.81&&t<.94?`night`:`midnight`}function lr(e){let t=Math.max(0,Math.min(99,Math.trunc(e)));return t<10?`0${t}`:String(t)}var ur=Math.PI*2,dr=Math.PI*(3-Math.sqrt(5)),fr=9.5,pr=1400,mr=800;function hr(e){return e<0?0:e>1?1:e}function gr(e,t,n){let r=hr((n-e)/(t-e));return r*r*(3-2*r)}function _r(e){let t=hr(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function ei(e){let t=1-hr(e);return 1-t*t*t*t}function ti(e){return .5-.5*Math.cos(Math.PI*hr(e))}function ni(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}var ri=`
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
`,ii=`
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
`,ai=`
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
`,oi=`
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
`,si=[{origin:[.8,8.8,10.4],burstTime:.55,lifeDur:3.3,speed:6.4,dragK:2.08,gravity:3.35,share:.175,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[10.8,8.6,3.6],burstTime:1.75,lifeDur:3.2,speed:6.2,dragK:2.12,gravity:3.2,share:.175,primaryHex:`#FB7185`,accentHex:`#FEF3C7`,tipHex:`#FCD34D`},{origin:[-10.4,9.4,3.2],burstTime:2.85,lifeDur:3.3,speed:6.8,dragK:2.06,gravity:3.45,share:.175,primaryHex:`#34D399`,accentHex:`#FEF3C7`,tipHex:`#34D399`},{origin:[3.6,9.6,-9.8],burstTime:4.05,lifeDur:3.5,speed:7.2,dragK:2.04,gravity:3.65,share:.175,primaryHex:`#FEF3C7`,accentHex:`#FCD34D`,tipHex:`#FB7185`},{origin:[.2,9,.8],burstTime:5.3,lifeDur:3.98,speed:8,dragK:2.06,gravity:4.1,share:.3,primaryHex:`#FCD34D`,accentHex:`#FEF3C7`,tipHex:`#34D399`}],ci={harbor_skiff:.06,star_ferry_bell:.785,plaza_compass:.785,hq_vinyl:3.465,hq_monitors:3.435,hq_espresso:3.595,jp_shishi:2.14,jp_omikuji:2.1,ielts_armillary:8.33,ielts_telescope:8.33,otp_gantry:1.64,otp_camera:1.68,workout_rower:.99,workout_guitar:.99,pills_sundial:.785,pills_mortar:1.68};function li(e){let t=e.length,n=Math.max(1,t),r=new i(.24,.34,28);r.rotateX(-Math.PI/2);let a=new Float32Array(n),o=new Float32Array(n),c=new Float32Array(n);for(let n=0;n<t;n+=1)a[n]=0,o[n]=+!e[n].requiresCutaway,c[n]=n*.61803398875%1;let u=new b(a,1),d=new b(o,1),f=new b(c,1);r.setAttribute(`aState`,u),r.setAttribute(`aVis`,d),r.setAttribute(`aPhase`,f);let p={value:0},m=new s({vertexShader:ri,fragmentShader:ii,uniforms:{uTime:p},transparent:!0,depthWrite:!1,blending:2,side:2});m.customProgramCacheKey=()=>`cp-codex-ring-v2`;let h=new l(r,m,n);h.name=`CP_Codex_Rings`,h.count=t,h.castShadow=!1,h.receiveShadow=!1,h.frustumCulled=!1,h.renderOrder=11,h.visible=t>0;let g=new T;for(let n=0;n<t;n+=1){let t=e[n],[r,i,a]=t.threePos,o=ci[t.id]??i+.04;g.makeTranslation(r,o,a),h.setMatrixAt(n,g)}return h.instanceMatrix.needsUpdate=!0,{mesh:h,material:m,uTime:p,stateBuf:a,visBuf:o,stateAttr:u,visAttr:d}}function ui(t){let n=t?mr:pr,r=ni(20261221),i=new Float32Array(n*3),a=new Float32Array(n*3),o=new Float32Array(n*3),c=new Float32Array(n*4),l=new Float32Array(n*4),u=new N,d=new N,f=new N,p=new N(`#FB7185`),m=new N,h=[0,.045,.105,.18],g=h.length,_=0;for(let e=0;e<si.length;e+=1){let t=si[e],s=n-_,v=e<si.length-1?Math.min(s,Math.floor(n*t.share)):s;u.set(t.primaryHex),d.set(t.accentHex),f.set(t.tipHex);let y=Math.min(10,Math.max(4,Math.floor(v*.05)));for(let e=0;e<y&&_<n;e+=1){let n=_*3,a=_*4,s=e/y*.22;i[n]=t.origin[0],i[n+1]=t.origin[1],i[n+2]=t.origin[2],o[n]=d.r,o[n+1]=d.g,o[n+2]=d.b,c[a]=t.burstTime,c[a+1]=t.lifeDur,c[a+2]=s,c[a+3]=r(),l[a]=225,l[a+1]=t.dragK,l[a+2]=-1,l[a+3]=t.gravity,_+=1}let b=Math.max(0,v-y),x=Math.max(1,Math.floor(b/g)),S=Math.min(n,_+b);for(let n=0;n<x&&_<S;n+=1){let s=1-(n+.5)/x*2,v=Math.sqrt(Math.max(0,1-s*s)),y=n*dr+e*1.37,b=(r()-.5)*.16,C=(r()-.5)*.16,w=(r()-.5)*.16,T=Math.cos(y)*v+b,E=s+C,D=Math.sin(y)*v+w,O=1/Math.max(.001,Math.hypot(T,E,D));T*=O,E*=O,D*=O;let k=n%5==0,A=e===4&&n%7==0,j=k?.52+r()*.16:.86+r()*.28,M=t.speed*j,N=T*M,P=E*M+(k?.4:.9),F=D*M,I=r(),L=t.lifeDur*(k?.78:.9+r()*.1),R=t.dragK*(k?1.15:.92+r()*.16),z=t.gravity*(.9+r()*.22);A?m.copy(p):k?m.copy(d):n%3==0?m.copy(f):m.copy(u);let B=.88+r()*.26;for(let e=0;e<g&&_<S;e+=1){let n=_*3,r=_*4;i[n]=t.origin[0],i[n+1]=t.origin[1],i[n+2]=t.origin[2],a[n]=N,a[n+1]=P,a[n+2]=F,o[n]=m.r,o[n+1]=m.g,o[n+2]=m.b,c[r]=t.burstTime,c[r+1]=L,c[r+2]=h[e],c[r+3]=I,l[r]=(e===0?255:175-e*24)*B,l[r+1]=R,l[r+2]=e===0?1:Math.max(.25,.72-e*.18),l[r+3]=z,_+=1}}for(;_<S;){let e=_*3,n=_*4,s=r()*ur,u=(r()*2-1)*.8,f=t.speed*(.35+r()*.35);i[e]=t.origin[0],i[e+1]=t.origin[1],i[e+2]=t.origin[2],a[e]=Math.cos(s)*Math.sqrt(1-u*u)*f,a[e+1]=u*f+.5,a[e+2]=Math.sin(s)*Math.sqrt(1-u*u)*f,o[e]=d.r,o[e+1]=d.g,o[e+2]=d.b,c[n]=t.burstTime,c[n+1]=t.lifeDur*.75,c[n+2]=0,c[n+3]=r(),l[n]=210,l[n+1]=t.dragK*1.1,l[n+2]=.9,l[n+3]=t.gravity*.85,_+=1}}let v=new j;v.setAttribute(`position`,new C(i,3)),v.setAttribute(`aVelocity`,new C(a,3)),v.setAttribute(`aColor`,new C(o,3)),v.setAttribute(`aMeta`,new C(c,4)),v.setAttribute(`aStyle`,new C(l,4));let y=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(1,window.devicePixelRatio):1,b={value:-1},x=new s({vertexShader:ai,fragmentShader:oi,uniforms:{uBurstAge:b,uPixelRatio:{value:Math.min(y,t?1.5:2)}},transparent:!0,depthWrite:!1,blending:2});x.customProgramCacheKey=()=>`cp-fireworks-v2`;let S=new e(v,x);return S.name=`CP_Fireworks`,S.visible=!0,S.castShadow=!1,S.receiveShadow=!1,S.frustumCulled=!1,S.renderOrder=14,{points:S,material:x,uBurstAge:b}}function di(e){switch(e){case`star_ferry_bell`:return{duration:2.6,restoreKind:`rot_z`};case`plaza_compass`:return{duration:2.3,restoreKind:`rot_y`};case`otp_camera`:return{duration:2.1,restoreKind:`rot_xy`};case`workout_guitar`:return{duration:1.6,restoreKind:`rot_z`};case`workout_rower`:return{duration:2.7,restoreKind:`pos_x`};case`pills_sundial`:return{duration:2.2,restoreKind:`rot_y`};case`pills_mortar`:return{duration:2,restoreKind:`rot_y`};case`ielts_telescope`:return{duration:2.6,restoreKind:`rot_y`};case`hq_espresso`:return{duration:1.7,restoreKind:`espresso`};case`jp_omikuji`:return{duration:1.35,restoreKind:`omikuji`};case`harbor_skiff`:return{duration:1.4,restoreKind:`scale`};case`ielts_armillary`:return{duration:1.5,restoreKind:`scale`};case`hq_monitors`:return{duration:.95,restoreKind:`scale`};case`otp_gantry`:return{duration:1,restoreKind:`scale`};default:return{duration:1.1,restoreKind:`scale`}}}function fi(e){e.matrixAutoUpdate||e.updateMatrix()}function pi(e){let t=e.obj;if(t){switch(e.restoreKind){case`rot_z`:t.rotation.z=e.rz;break;case`rot_y`:t.rotation.y=e.ry;break;case`rot_xy`:t.rotation.x=e.rx,t.rotation.y=e.ry;break;case`pos_x`:t.position.x=e.px;break;case`espresso`:t.position.y=e.py,t.rotation.z=e.rz;break;case`omikuji`:t.position.y=e.py,t.rotation.x=e.rx,t.rotation.z=e.rz;break;case`scale`:t.scale.set(e.sx,e.sy,e.sz)}fi(t)}}function mi(e){let t=e.obj;if(!t)return;let n=e.age,r=hr(n/e.duration),i=gr(0,.08,r)*(1-gr(.88,1,r));switch(e.id){case`star_ferry_bell`:{let i=.45*Math.sin(n*11.5)*Math.exp(-n*1.45)*(1-gr(.9,1,r));t.rotation.z=e.rz+i;break}case`plaza_compass`:{let n=ur*2*ei(r),i=.16*Math.sin(r*Math.PI*5)*Math.exp(-r*4)*gr(.45,.72,r)*(1-gr(.9,1,r));t.rotation.y=e.ry+n+i;break}case`otp_camera`:{let n=0;n=r<.34?-.22*_r(r/.34):r<.5?-.22:r<.78?-.22+.38*_r((r-.5)/.28):.16*(1-_r((r-.78)/.22));let i=Math.exp(-(((r-.42)/.05)**2))*-.025;t.rotation.x=e.rx+i,t.rotation.y=e.ry+n;break}case`workout_guitar`:{let i=(.095*Math.sin(n*16)*Math.exp(-n*2.5)+.03*Math.sin(n*6.5)*Math.exp(-n*1.8))*(1-gr(.88,1,r));t.rotation.z=e.rz+i;break}case`workout_rower`:{let n=r*Math.PI*6,a=Math.sin(n-.32*Math.sin(n))*.28*i;t.position.x=e.px+a;break}case`pills_sundial`:t.rotation.y=e.ry+ur*_r(r);break;case`pills_mortar`:t.rotation.y=e.ry+ur*2*ti(r);break;case`ielts_telescope`:{let n=0;n=r<.32?.42*_r(r/.32):r<.72?.42-.84*_r((r-.32)/.4):-.42*(1-_r((r-.72)/.28)),t.rotation.y=e.ry+n;break}case`hq_espresso`:{let n=Math.sin(r*Math.PI),i=n**.85*.032,a=n**1.15*.24;t.position.y=e.py+i,t.rotation.z=e.rz+a;break}case`jp_omikuji`:{let i=Math.exp(-n*3.1)*(1-gr(.86,1,r));t.position.y=e.py+Math.sin(r*Math.PI)*.042*Math.exp(-n*1.2),t.rotation.z=e.rz+Math.sin(n*24)*.22*i,t.rotation.x=e.rx+Math.cos(n*20.5)*.1*i;break}default:{let i=e.id===`ielts_armillary`?.075:e.id===`jp_shishi`?.065:e.id===`harbor_skiff`||e.id===`hq_vinyl`?.055:.045,a=e.id===`ielts_armillary`?6.8:e.id===`harbor_skiff`?7.5:10.5,o=1+i*Math.sin(n*a)*Math.exp(-n*2.6)*(1-gr(.86,1,r));t.scale.set(e.sx*o,e.sy*o,e.sz*o)}}fi(t)}function hi(e,t,n){return t.pivots.get(n)??t.root.getObjectByName(n)??e.getObjectByName(n)??null}function gi(e,t,n,r){let i=n.codexProps??[],a=li(i),o=ui(r);e.add(a.mesh),e.add(o.points);let s=[],c=new Map;for(let n=0;n<i.length;n+=1){let r=i[n],a=hi(e,t,r.nodeName),o=di(r.id),l={id:r.id,obj:a,restoreKind:o.restoreKind,duration:o.duration,active:!1,age:0,px:a?a.position.x:0,py:a?a.position.y:0,pz:a?a.position.z:0,rx:a?a.rotation.x:0,ry:a?a.rotation.y:0,rz:a?a.rotation.z:0,sx:a?a.scale.x:1,sy:a?a.scale.y:1,sz:a?a.scale.z:1};s.push(l),c.set(r.id,l)}let l=!1,u=-1,d=!1;return{update:function(e,t,n,r,c){if(d)return;let f=Number.isFinite(e)&&e>0?Math.min(e,.05):0,p=hr(Number.isFinite(c)?c:0);a.uTime.value=Number.isFinite(t)?t:0;let m=!1,h=!1;for(let e=0;e<i.length;e+=1){let t=i[e],o=r===t.id?2:+!!n.has(t.id),s=t.requiresCutaway?gr(.35,.72,p):1;Math.abs(a.stateBuf[e]-o)>1e-4&&(a.stateBuf[e]=o,m=!0),Math.abs(a.visBuf[e]-s)>1e-4&&(a.visBuf[e]=s,h=!0)}m&&(a.stateAttr.needsUpdate=!0),h&&(a.visAttr.needsUpdate=!0);for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&t.obj&&(t.age+=f,t.age>=t.duration?(t.active=!1,t.age=0,pi(t)):mi(t))}l&&((u+=f)>=fr?(l=!1,u=-1,o.uBurstAge.value=-1):o.uBurstAge.value=u)},triggerPropMotion:function(e){if(d)return;let t=c.get(e);t&&t.obj&&(t.active=!0,t.age=0,mi(t))},launchFireworks:function(){d||(l=!0,u=0,o.uBurstAge.value=0)},isFireworksActive:function(){return l},dispose:function(){if(!d){d=!0,l=!1,u=-1,o.uBurstAge.value=-1;for(let e=0;e<s.length;e+=1){let t=s[e];t.active&&(t.active=!1,pi(t))}a.mesh.removeFromParent(),a.mesh.geometry.dispose(),a.material.dispose(),o.points.removeFromParent(),o.points.geometry.dispose(),o.material.dispose(),c.clear(),s.length=0}}}}var _i=Math.PI*2,ea=7.8,ta=-2.6,na=3.12,ra=.06,ia=2.55,aa=.48,oa=.88,sa=oa*2,ca=.835,la=-.34,ua=.36,da=1/11.6,fa=1/14.2,pa=.42,ma=.5,ha=.04,ga=4.6,_a=16,eo=11.5,to=1.55,no=_i/22,ro=.85,io=.38,ao=.3,oo=new N(0xf59e0b),so=new N(3462041),co=[{name:`Pivot_Roof_HQ_Cutaway`,landmarkId:`hq`,threePos:[.4,5.12,.12],blenderPos:[.4,-.12,5.12],liftY:3.6,leadSouthZ:0},{name:`Pivot_Roof_JP_Cutaway`,landmarkId:`jp`,threePos:[-7.22,4.03,-2.5],blenderPos:[-7.22,2.5,4.03],liftY:3.6,leadSouthZ:1.15},{name:`Pivot_Roof_Workout_Cutaway`,landmarkId:`workout`,threePos:[6.8,3.3,4.3],blenderPos:[6.8,-4.3,3.3],liftY:3.6,leadSouthZ:0}];function lo(e){return e<0?0:e>1?1:e}function uo(e,t,n){let r=lo((n-e)/(t-e));return r*r*(3-2*r)}function fo(e){let t=lo(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function po(e){let t=e%1;return t<0?t+1:t}function mo(e,t){return(`namedNodes`in e?e.namedNodes:void 0)?.get(t)??e.pivots.get(t)??e.root.getObjectByName(t)??null}function ho(e){let t=new Set,n=mo(e,`Emissive_1TP_Signal`);if(n instanceof O){let e=Array.isArray(n.material)?n.material:[n.material];for(let n=0;n<e.length;n+=1){let r=e[n];r instanceof H&&t.add(r)}}let r=e.emissiveMaterials.get(`Emissive_1TP_Signal`);r&&t.add(r);let i=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return i&&t.add(i),Array.from(t)}function go(e,t){let n=ia,r=2*aa*e,i=1/Math.hypot(n,r);t.x=ea+ia*e,t.z=ta+aa*e*e,t.tx=n*i,t.tz=r*i,t.nx=-t.tz,t.nz=t.tx}function _o(e){return e.direction===1?-.88+sa*e.u:oa-sa*e.u}function es(e,t){if(t)return 1;let n=_o(e);if(e.direction===1){let e=ha-n;return e>=-.02&&e<=.28?uo(.01,.28,e):1}let r=n-ma;return r>=-.02&&r<=.26?uo(.01,.26,r):1}function ts(e,t,n){let r=e.vel,i=t<e.vel?7.5:4.2,a=1-Math.exp(-i*n);e.vel+=(t-e.vel)*a,e.vel<1e-4&&t<1e-4&&(e.vel=0),e.u=po(e.u+e.vel*n);let o=n>1e-5?(e.vel-r)/n:0,s=Math.max(-.022,Math.min(.024,o*.085));e.pitch+=(s-e.pitch)*(1-Math.exp(-9*n))}function ns(e,t,n){if(!e.obj)return;let r=_o(e);go(r,t);let i=t.x+t.nx*e.laneOffset,a=t.z+t.nz*e.laneOffset,o=Math.max(.001,uo(oa,ca,Math.abs(r))),s=e.vel<.004?.0012*Math.sin(n*18+e.laneOffset*10):0,c=na+ra*o+s,l=t.tx*e.direction,u=t.tz*e.direction,d=Math.atan2(-u,l);e.obj.position.set(i,c,a),e.obj.rotation.set(0,d,e.pitch),e.obj.scale.set(e.baseScaleX*o,e.baseScaleY*o,e.baseScaleZ*o)}function rs(e,t,n,r,i,a){let o=mo(e,t);return{obj:o,u:po(n),vel:i,pitch:0,baseScaleX:o?o.scale.x:1,baseScaleY:o?o.scale.y:1,baseScaleZ:o?o.scale.z:1,laneOffset:r,baseSpeed:i,direction:a}}function is(e,t,n){let r=mo(e,t);return{obj:r,px:r?r.position.x:n[0],py:r?r.position.y:n[1],pz:r?r.position.z:n[2],rx:r?r.rotation.x:0,ry:r?r.rotation.y:0,rz:r?r.rotation.z:0}}function as(e,t){let n=t.cutawayRoofs&&t.cutawayRoofs.length>0?t.cutawayRoofs:co,r=[];for(let t=0;t<n.length;t+=1){let i=n[t],a=mo(e,i.name);r.push({obj:a,px:a?a.position.x:i.threePos[0],py:a?a.position.y:i.threePos[1],pz:a?a.position.z:i.threePos[2],liftY:Number.isFinite(i.liftY)?i.liftY:3.6,leadSouthZ:Number.isFinite(i.leadSouthZ)?i.leadSouthZ:0})}return r}function os(e,t){let n=rs(e,`Pivot_1TP_Car`,.25,la,da,-1),r=rs(e,`Pivot_1TP_Taxi`,.75,la,da,-1),i=rs(e,`Pivot_1TP_Bus`,.68,ua,fa,1),a=is(e,`Pivot_JP_RopewayCar`,[-7.6,4.85,-3.55]),o=is(e,`Pivot_JP_RopewayCar_B`,[-7.6,4.85,-4.05]),s=as(e,t),c=ho(e),l={x:0,z:0,tx:1,tz:0,nx:0,nz:1},u=new N,d=c.map(e=>e.emissiveIntensity),f=!1,p=0,m=-1,h=0,g=!1,_=1,v=-1;return{setCutaway:function(e){f=!!e},isCutawayOpen:function(){return f},getCutawayProgress:function(){return p},pulseTrafficGreen:function(){h=ga},update:function(e,t,y){let b=e>0?Math.min(e,.05):0;h>0&&b>0&&(h=Math.max(0,h-b));let x=h>0,S=(t%_a+_a)%_a<eo,C=x?!0:y===void 0?S:y,w=+!!C;if(b>0?_+=(w-_)*(1-Math.exp(-8.5*b)):_=w,c.length>0&&(Math.abs(_-v)>.002||x||g)){if(x&&!g){for(let e=0;e<c.length;e+=1)d[e]=c[e].emissiveIntensity;g=!0}v=_,u.copy(oo).lerp(so,_);let e=x?lo(h/.8):0,n=x?(.55+.35*Math.sin(t*8))*e:0;for(let e=0;e<c.length;e+=1){let t=c[e];t.emissive.copy(u),t.color.copy(u),x?t.emissiveIntensity=d[e]+n:g&&(t.emissiveIntensity=d[e])}!x&&g&&(g=!1)}let T=x?1.65:1;if(b>0){let e=po(r.u-n.u),t=po(n.u-r.u),a=uo(.41,.48,e),o=uo(.41,.48,t),s=C?1+Math.max(-.08,Math.min(.08,(e-.5)*.45)):1,c=C?1+Math.max(-.08,Math.min(.08,(t-.5)*.45)):1,l=n.baseSpeed*T*s*Math.min(a,es(n,C)),u=r.baseSpeed*T*c*Math.min(o,es(r,C)),d=i.baseSpeed*T*es(i,C);ts(n,l,b),ts(r,u,b),ts(i,d,b),po(r.u-n.u)<pa?n.u=po(r.u-pa):po(n.u-r.u)<pa&&(r.u=po(n.u-pa))}ns(n,l,t),ns(r,l,t),ns(i,l,t);let E=Math.sin(t*no),D=to*E,O=-D,k=-1.55*no*no*E,A=-k,j=Math.max(-.14,Math.min(.14,.032*Math.sin(t*1.15)+.013*Math.sin(t*2.17+.7)-k*.22)),M=Math.max(-.14,Math.min(.14,.03*Math.sin(t*1.11+1.4)+.012*Math.sin(t*2.09+2.1)-A*.22));a.obj&&(a.obj.position.set(a.px+D,a.py,a.pz),a.obj.rotation.set(a.rx,a.ry,a.rz+j)),o.obj&&(o.obj.position.set(o.px+O,o.py,o.pz),o.obj.rotation.set(o.rx,o.ry,o.rz+M));let N=+!!f;if(b>0&&p!==N){let e=b/ro;p=p<N?Math.min(N,p+e):Math.max(N,p-e)}if(p!==m){m=p;for(let e=0;e<s.length;e+=1){let t=s[e];if(t.obj){if(t.leadSouthZ>0){let e=fo(lo(p/io)),n=fo(lo((p-ao)/.7));t.obj.position.set(t.px,t.py+t.liftY*n,t.pz+t.leadSouthZ*e)}else{let e=fo(p);t.obj.position.set(t.px,t.py+t.liftY*e,t.pz)}}}}}}}var ss=Math.PI/180,cs=[{phase:0,skyZenith:new N(`#060B15`),skyMid:new N(`#0C1628`),horizonColor:new N(`#132033`),sunGlowColor:new N(`#4B6B96`),daySkyTint:new N(`#5A7BA8`),nightWarmTint:new N(`#FFB15E`),sunAzimuthDeg:-165,sunElevDeg:-42,moonAzimuthDeg:42,moonElevDeg:38,daySkyWeight:.09,nightWarmWeight:1.85,nightStarWeight:1,waterIrradiance:.22,sunIntensity:.52,interiorWarmth:1.75},{phase:.165,skyZenith:new N(`#070D19`),skyMid:new N(`#0F1B30`),horizonColor:new N(`#18273E`),sunGlowColor:new N(`#53729C`),daySkyTint:new N(`#6080AC`),nightWarmTint:new N(`#FFB15E`),sunAzimuthDeg:108,sunElevDeg:-18,moonAzimuthDeg:-16,moonElevDeg:22,daySkyWeight:.1,nightWarmWeight:1.78,nightStarWeight:.94,waterIrradiance:.24,sunIntensity:.54,interiorWarmth:1.7},{phase:.22,skyZenith:new N(`#2C3E58`),skyMid:new N(`#7C7682`),horizonColor:new N(`#E6A87C`),sunGlowColor:new N(`#FFBE85`),daySkyTint:new N(`#D9C0A8`),nightWarmTint:new N(`#FFB86B`),sunAzimuthDeg:82,sunElevDeg:10,moonAzimuthDeg:-105,moonElevDeg:-14,daySkyWeight:.55,nightWarmWeight:.65,nightStarWeight:.12,waterIrradiance:.7,sunIntensity:1.6,interiorWarmth:.75},{phase:.5,skyZenith:new N(`#3B6FA8`),skyMid:new N(`#7EA9CE`),horizonColor:new N(`#BFD5E6`),sunGlowColor:new N(`#FFF4DE`),daySkyTint:new N(`#DCEBFF`),nightWarmTint:new N(`#FFC88A`),sunAzimuthDeg:40,sunElevDeg:58,moonAzimuthDeg:-140,moonElevDeg:-48,daySkyWeight:1,nightWarmWeight:.12,nightStarWeight:0,waterIrradiance:1.08,sunIntensity:2.22,interiorWarmth:.15},{phase:.76,skyZenith:new N(`#2E4A70`),skyMid:new N(`#8C6E6E`),horizonColor:new N(`#E89254`),sunGlowColor:new N(`#FFA152`),daySkyTint:new N(`#E2B78F`),nightWarmTint:new N(`#FFB563`),sunAzimuthDeg:-76,sunElevDeg:11,moonAzimuthDeg:108,moonElevDeg:-6,daySkyWeight:.6,nightWarmWeight:.78,nightStarWeight:.08,waterIrradiance:.76,sunIntensity:2.2,interiorWarmth:.8},{phase:.86,skyZenith:new N(`#0D1B32`),skyMid:new N(`#1D3251`),horizonColor:new N(`#2F4A6E`),sunGlowColor:new N(`#7496C4`),daySkyTint:new N(`#7E9EC7`),nightWarmTint:new N(`#FFB25B`),sunAzimuthDeg:-96,sunElevDeg:-4,moonAzimuthDeg:78,moonElevDeg:20,daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}],ls=new N(`#2B9692`),us=new N(`#24A49B`),ds=new N(`#268386`),fs=new N(`#347C8B`),ps=new N(`#081E32`),ms=hs();function hs(){return{timePhase:.86,skyZenith:new N,skyMid:new N,horizonColor:new N,sunGlowColor:new N,daySkyTint:new N,nightWarmTint:new N,sunDir:new I(0,1,0),moonDir:new I(0,1,0),daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}}function gs(e){return e<=0?0:e>=1?1:e}function _s(e,t,n){let r=gs((n-e)/(t-e));return r*r*(3-2*r)}function ec(e,t,n){return e+(t-e)*n}function tc(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}function nc(e,t,n){let r=t*ss,i=n*ss,a=Math.cos(i);e.set(Math.sin(r)*a,Math.sin(i),Math.cos(r)*a).normalize()}function rc(e,t){let n=t??hs(),r=(e%1+1)%1;n.timePhase=r;let i=cs.length,a=i-1;for(let e=0;e<i&&r>=cs[e].phase;e++)a=e;let o=(a+1)%i,s=cs[a],c=cs[o],l=o===0?1-s.phase+c.phase:c.phase-s.phase,u=r>=s.phase?r-s.phase:1-s.phase+r,d=l>1e-5?gs(u/l):0,f=d*d*(3-2*d);return n.skyZenith.copy(s.skyZenith).lerp(c.skyZenith,f),n.skyMid.copy(s.skyMid).lerp(c.skyMid,f),n.horizonColor.copy(s.horizonColor).lerp(c.horizonColor,f),n.sunGlowColor.copy(s.sunGlowColor).lerp(c.sunGlowColor,f),n.daySkyTint.copy(s.daySkyTint).lerp(c.daySkyTint,f),n.nightWarmTint.copy(s.nightWarmTint).lerp(c.nightWarmTint,f),nc(n.sunDir,tc(s.sunAzimuthDeg,c.sunAzimuthDeg,f),ec(s.sunElevDeg,c.sunElevDeg,f)),nc(n.moonDir,tc(s.moonAzimuthDeg,c.moonAzimuthDeg,f),ec(s.moonElevDeg,c.moonElevDeg,f)),n.daySkyWeight=ec(s.daySkyWeight,c.daySkyWeight,f),n.nightWarmWeight=ec(s.nightWarmWeight,c.nightWarmWeight,f),n.nightStarWeight=ec(s.nightStarWeight,c.nightStarWeight,f),n.waterIrradiance=ec(s.waterIrradiance,c.waterIrradiance,f),n.sunIntensity=ec(s.sunIntensity,c.sunIntensity,f),n.interiorWarmth=ec(s.interiorWarmth,c.interiorWarmth,f),n}function ic(e){let t=[];for(let n=0;n<6;n++){let r=e.landmarks[n];if(r){let[e,n,i,a]=r.meltZone,o=Math.max(a,.25);t.push(new B(e,n,i,1/(o*o)))}else t.push(new B(0,-100,0,1))}let n={uTime:{value:0},uTimePhase:{value:.86},uSunDir:{value:new I(-.98,-.07,-.1)},uMoonDir:{value:new I(.92,.34,.19)},uSkyZenith:{value:new N(`#0D1B32`)},uSkyMid:{value:new N(`#1D3251`)},uHorizonColor:{value:new N(`#2F4A6E`)},uSunGlowColor:{value:new N(`#7496C4`)},uDaySkyTint:{value:new N(`#7E9EC7`)},uNightWarmTint:{value:new N(`#FFB25B`)},uEnvWeights:{value:new B(.28,1.15,.62,0)},uSeason:{value:0},uSeasonWeights:{value:new B(1,0,0,0)},uWeather:{value:new B(0,0,0,.45)},uWindDir:{value:new S(.84,.54).normalize()},uMeltZones:{value:t},uWaterIrradiance:{value:.38},uNormalStrength:{value:.48},uShallowWaterColor:{value:ls.clone()},uDeepWaterColor:{value:ps.clone()},uBakedAOStrength:{value:.85}};return ac(n,.86,!1),oc(n,0,0,.25),n}function ac(e,t,n){let r=rc(t,ms);e.uTimePhase.value=r.timePhase,e.uSunDir.value.copy(r.sunDir),e.uMoonDir.value.copy(r.moonDir),e.uSkyZenith.value.copy(r.skyZenith),e.uSkyMid.value.copy(r.skyMid),e.uHorizonColor.value.copy(r.horizonColor),e.uSunGlowColor.value.copy(r.sunGlowColor),e.uDaySkyTint.value.copy(r.daySkyTint),e.uNightWarmTint.value.copy(r.nightWarmTint);let i=n?.35*r.nightWarmWeight:0;e.uEnvWeights.value.set(r.daySkyWeight,r.nightWarmWeight,r.nightStarWeight,i),e.uWaterIrradiance.value=r.waterIrradiance}function oc(e,t,n,r){let i=(t%4+4)%4;e.uSeason.value=i;let a=Math.min(Math.abs(+i),4-Math.abs(+i)),o=Math.min(Math.abs(i-1),4-Math.abs(i-1)),s=Math.min(Math.abs(i-2),4-Math.abs(i-2)),c=Math.min(Math.abs(i-3),4-Math.abs(i-3)),l=_s(1,0,a),u=_s(1,0,o),d=_s(1,0,s),f=_s(1,0,c);e.uSeasonWeights.value.set(l,u,d,f);let p=_s(.08,.88,f),m=_s(.05,.85,f),h=gs(n),g=gs(r),_=Math.min(2,Math.max(.15,.35+g*1.35+f*.16+d*.1));e.uWeather.value.set(p,m,h,_),e.uNormalStrength.value=.44+g*.22+h*.08,e.uShallowWaterColor.value.setRGB(ls.r*l+us.r*u+ds.r*d+fs.r*f,ls.g*l+us.g*u+ds.g*d+fs.g*f,ls.b*l+us.b*u+ds.b*d+fs.b*f)}var sc=Math.PI*2,cc=10,lc=6,uc=8,dc=[{cx:0,cz:0,rx:14.8,rz:13.4,baseY:9,tiltAmp:.65,tiltPhase:.4,bobAmp:.16,dir:-1,period:34,phase:.3,scale:1.04,flapSpeed:4.1},{cx:-.6,cz:-.3,rx:16.8,rz:15.2,baseY:10.6,tiltAmp:.78,tiltPhase:1.7,bobAmp:.18,dir:-1,period:40,phase:1.65,scale:.96,flapSpeed:3.8},{cx:.5,cz:.4,rx:13.4,rz:12.6,baseY:8.2,tiltAmp:.48,tiltPhase:2.9,bobAmp:.14,dir:1,period:31,phase:2.85,scale:1,flapSpeed:4.3},{cx:-.3,cz:.5,rx:18.6,rz:16.8,baseY:11.9,tiltAmp:.72,tiltPhase:4.1,bobAmp:.18,dir:-1,period:46,phase:3.95,scale:1.08,flapSpeed:3.6},{cx:.4,cz:-.5,rx:15.8,rz:14.2,baseY:9.8,tiltAmp:.6,tiltPhase:5.2,bobAmp:.15,dir:1,period:37,phase:5.1,scale:.93,flapSpeed:4},{cx:-.7,cz:.2,rx:19,rz:17.4,baseY:12.3,tiltAmp:.5,tiltPhase:.9,bobAmp:.14,dir:-1,period:50,phase:.95,scale:1.02,flapSpeed:3.7},{cx:.2,cz:.3,rx:13,rz:12.6,baseY:7.95,tiltAmp:.34,tiltPhase:2.1,bobAmp:.12,dir:-1,period:29,phase:2.15,scale:.94,flapSpeed:4.4},{cx:-.5,cz:-.6,rx:17.6,rz:15.8,baseY:11.2,tiltAmp:.68,tiltPhase:3.4,bobAmp:.16,dir:1,period:43,phase:4.55,scale:1.05,flapSpeed:3.9},{cx:.6,cz:0,rx:15.2,rz:13.8,baseY:8.7,tiltAmp:.54,tiltPhase:4.8,bobAmp:.15,dir:-1,period:35,phase:5.75,scale:.91,flapSpeed:4.2},{cx:-.2,cz:.6,rx:18.2,rz:16.4,baseY:12.1,tiltAmp:.58,tiltPhase:1.2,bobAmp:.16,dir:1,period:48,phase:3.3,scale:1,flapSpeed:3.75}],fc=[{cx:-8.76,cy:2.055,cz:-1.38,rx:.48,rz:.16,length:.22,period:13,phase:0,wiggleSpeed:8,variety:0},{cx:-8.76,cy:2.052,cz:-1.38,rx:.45,rz:.15,length:.21,period:14.5,phase:1.57,wiggleSpeed:7.4,variety:1},{cx:-8.76,cy:2.058,cz:-1.38,rx:.47,rz:.15,length:.22,period:15.8,phase:3.14,wiggleSpeed:7.1,variety:2},{cx:-8.76,cy:2.054,cz:-1.38,rx:.44,rz:.14,length:.2,period:13.8,phase:4.71,wiggleSpeed:8.4,variety:3},{cx:-7.78,cy:.838,cz:6.24,rx:.34,rz:.14,length:.2,period:11.5,phase:.4,wiggleSpeed:8.6,variety:0},{cx:-7.78,cy:.836,cz:6.24,rx:.32,rz:.13,length:.19,period:12.8,phase:3.54,wiggleSpeed:7.9,variety:1},{cx:-5.005,cy:.838,cz:6.24,rx:.33,rz:.14,length:.2,period:12,phase:1.1,wiggleSpeed:8.2,variety:2},{cx:-5.005,cy:.836,cz:6.24,rx:.31,rz:.13,length:.19,period:13.4,phase:4.24,wiggleSpeed:7.6,variety:3}],pc={rx:19.8,rz:16.8,period:76,dir:-1,phase0:.78,sternOffset:.86,wakeLen:4.6,wakeWidth:1.95},mc={rx:16.2,rz:13.9,period:62,dir:1,phase0:2.34,sternOffset:.64,wakeLen:3.3,wakeWidth:1.32};function hc(e){return e<0?0:e>1?1:e}function gc(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.sin(e*.24+t*.19+n*1.05),o=Math.cos(e*.17-t*.29+n*.82);return(a*.62+o*.38)*i}function _c(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.24,o=-Math.sin(e*.17-t*.29+n*.82)*.17;return(a*.62+o*.38)*i}function el(e,t,n,r){let i=.036+.022*Math.min(2,Math.max(0,r)),a=Math.cos(e*.24+t*.19+n*1.05)*.19,o=Math.sin(e*.17-t*.29+n*.82)*.29;return(a*.62+o*.38)*i}var tl=class{pos=[];col=[];tmpColor=new N;tri(e,t,n,r){this.tmpColor.setHex(r,f);let{r:i,g:a,b:o}=this.tmpColor;this.pos.push(e[0],e[1],e[2],t[0],t[1],t[2],n[0],n[1],n[2]),this.col.push(i,a,o,i,a,o,i,a,o)}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}loftZ(e,t,n,r){let i=e[0].length;for(let n=0;n<e.length-1;n+=1){let r=e[n],a=e[n+1],o=t[n]??t[t.length-1];for(let e=0;e<i;e+=1){let t=(e+1)%i;this.quad(r[e],r[t],a[t],a[e],o)}}let a=e[0],o=e[e.length-1];for(let e=1;e<i-1;e+=1)this.tri(a[0],a[e+1],a[e],n),this.tri(o[0],o[e],o[e+1],r)}build(){let e=new j;return e.setAttribute(`position`,new k(this.pos,3)),e.setAttribute(`color`,new k(this.col,3)),e.computeVertexNormals(),e}};function nl(){let e=new tl,t=0xf2eee6,n=2501168,r=[[-.17,.004,.012,.008],[-.08,.002,.036,.028],[.03,0,.048,.038],[.12,.012,.032,.026],[.175,.024,.024,.023],[.215,.022,.012,.012]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r,e],[n,t,e]]);e.loftZ(r,[t,t,t,t,t],t,t);let i=[0,.018,.268],a=r[r.length-1];for(let t=0;t<4;t+=1)e.tri(a[t],a[(t+1)%4],i,0xd89a3c);e.loftZ([[[0,.007,-.245],[-.056,.004,-.245],[0,.001,-.245],[.056,.004,-.245]],[[0,.01,-.15],[-.016,.004,-.15],[0,-.003,-.15],[.016,.004,-.15]]],[t],t,t);let o=[[.036,.014,.086,-.074,.013],[.195,.048,.098,-.062,.01],[.32,.036,.022,-.106,.007],[.42,.012,-.056,-.132,.003]],s=[7569290,4937057,n],c=[t,t,n];for(let t of[1,-1]){let r=o.map(([e,n,r,i,a])=>{let o=t*e,s=.5*(r+i);return[[o,n,r],[o,n+a,s],[o,n,i],[o,n-a*.55,s]]});for(let n=0;n<r.length-1;n+=1){let i=r[n],a=r[n+1];for(let r=0;r<4;r+=1){let o=(r+1)%4,l=r<2?s[n]:c[n];t>0?e.quad(i[r],a[r],a[o],i[o],l):e.quad(i[r],i[o],a[o],a[r],l)}}let i=r[r.length-1];t>0?(e.tri(i[0],i[2],i[1],n),e.tri(i[0],i[3],i[2],n)):(e.tri(i[0],i[1],i[2],n),e.tri(i[0],i[2],i[3],n))}return e.build()}function rl(){let e=new tl,t=0xf25c2a,n=0xf6f2ea,r=0xeab308,i=2042167,a=[[-.36,0,.016,.022],[-.2,.002,.048,.046],[-.02,.006,.088,.07],[.18,.008,.108,.078],[.36,.004,.076,.056],[.5,-.002,.026,.022]].map(([e,t,n,r])=>[[0,t+r,e],[-n,t,e],[0,t-r*.78,e],[n,t,e]]),o=[i,n,t,r,t];for(let t=0;t<a.length-1;t+=1){let r=a[t],i=a[t+1],s=o[t];for(let t=0;t<4;t+=1){let a=(t+1)%4,o=t===0||t===3?s:n;e.quad(r[t],r[a],i[a],i[t],o)}}let s=a[0],c=a[a.length-1];e.tri(s[0],s[2],s[1],i),e.tri(s[0],s[3],s[2],i),e.tri(c[0],c[1],c[2],t),e.tri(c[0],c[2],c[3],t);let l=[0,.02,-.35],u=[0,-.018,-.35],d=[0,.002,-.43],f=[0,.072,-.5],p=[0,-.056,-.49],m=[-.01,.002,-.36],h=[.01,.002,-.36];e.tri(l,m,f,n),e.tri(m,d,f,n),e.tri(m,u,p,n),e.tri(m,p,d,n),e.tri(l,f,h,n),e.tri(h,f,d,n),e.tri(h,p,u,n),e.tri(h,d,p,n);for(let t of[1,-1]){let r=[t*.088,-.014,.22],i=[t*.072,-.018,.06],a=[t*.225,-.024,.04],o=[t*.165,-.016,.17];t>0?(e.quad(r,o,a,i,n),e.quad(r,i,a,o,n)):(e.quad(r,i,a,o,n),e.quad(r,o,a,i,n))}let g=[0,.076,.14],_=[0,.056,-.14],v=[0,.118,-.06],y=[-.008,.068,0],b=[.008,.068,0];return e.tri(g,y,v,r),e.tri(y,_,v,r),e.tri(g,v,b,r),e.tri(b,v,_,r),e.build()}var il=`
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
`,al=`
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;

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
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ol=`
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
`,sl=`
uniform vec3 uSunDir;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;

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

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,cl=`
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
`,ll=`
uniform float uTime;
uniform vec3 uHorizonColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;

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

  gl_FragColor = vec4(foamTint, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function ul(e,t,n){let r=e.pivots.get(n)??e.root.getObjectByName(n)??t.getObjectByName(n)??null;return r&&(r.matrixAutoUpdate=!0),r}function dl(e,t,n){let i=new d;i.name=`CP_Ecology_Group`;let a={value:0},o={value:new I(.4,.6,.6).normalize()},c={value:new N(`#1D3251`)},u={value:new N(`#2F4A6E`)},f={value:new N(`#7496C4`)},p={value:new N(`#FFB25B`)},g={value:new B(.18,1.6,.68,0)},_={value:.34},v={value:.45},y={value:1},x=nl(),S=new Float32Array(30);for(let e=0;e<cc;e+=1){let t=dc[e];S[e*3]=t.phase/sc%1,S[e*3+1]=t.flapSpeed,S[e*3+2]=e*1.37}x.setAttribute(`aFlapData`,new b(S,3));let C=new s({name:`Mat_CP_Seagull`,vertexShader:il,fragmentShader:al,vertexColors:!0,uniforms:{uTime:a,uFlapRateScale:y,uSunDir:o,uSkyMid:c,uHorizonColor:u,uSunGlowColor:f,uNightWarmTint:p,uEnvWeights:g},transparent:!1,depthWrite:!0,side:0});C.customProgramCacheKey=()=>`cp-seagull-v2`;let w=new l(x,C,cc);w.name=`CP_Seagull_Flock`,w.count=n?lc:cc,w.frustumCulled=!1,w.castShadow=!1,w.receiveShadow=!1;let E=rl(),D=new Float32Array(24);for(let e=0;e<uc;e+=1){let t=fc[e];D[e*3]=t.phase/sc%1,D[e*3+1]=t.wiggleSpeed,D[e*3+2]=t.variety}E.setAttribute(`aSwimData`,new b(D,3));let O=new s({name:`Mat_CP_Koi`,vertexShader:ol,fragmentShader:sl,vertexColors:!0,uniforms:{uTime:a,uSunDir:o,uSkyMid:c,uHorizonColor:u,uSunGlowColor:f,uNightWarmTint:p,uEnvWeights:g},transparent:!1,depthWrite:!0,side:0});O.customProgramCacheKey=()=>`cp-koi-v2`;let k=new l(E,O,uc);k.name=`CP_Koi_School`,k.count=uc,k.frustumCulled=!1,k.castShadow=!1,k.receiveShadow=!1,k.renderOrder=0;let A=function(){let e=new h(1,1,8,2);return e.rotateX(-Math.PI/2),e.translate(-.5,0,0),e}(),j=new s({name:`Mat_CP_Vessel_Wakes`,vertexShader:cl,fragmentShader:ll,uniforms:{uTime:a,uWindStrength:v,uHorizonColor:u,uNightWarmTint:p,uEnvWeights:g,uWaterIrradiance:_},transparent:!0,depthWrite:!1,blending:1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2});j.customProgramCacheKey=()=>`cp-wake-v2`;let M=new l(A,j,2);M.name=`CP_Vessel_Wakes`,M.count=2,M.frustumCulled=!1,M.castShadow=!1,M.receiveShadow=!1,M.renderOrder=1,i.add(w,k,M),e.add(i);let P=ul(t,e,`Pivot_Star_Ferry`),F=ul(t,e,`Pivot_Harbor_Sailboat`),L=ul(t,e,`Pivot_JP_Noren`);P&&(P.rotation.order=`YZX`),F&&(F.rotation.order=`YZX`);let R=L?L.rotation.x:0,z=rc(.86),V=new I,H=new m,U=new I,W=new r(0,0,0,`YXZ`),G=new T,K=0,q=0,J=!1;function Y(e,t,n,r,i,a){let o=sc/n.period*n.dir,s=n.phase0+r*o,c=Math.cos(s),l=Math.sin(s),u=n.rx*c,d=n.rz*l,f=-n.rx*l*o,p=n.rz*c*o,m=Math.hypot(f,p)||1,h=f/m,g=p/m,_=Math.atan2(-p,f);if(e){let t=gc(u,d,r,i),n=_c(u,d,r,i),o=el(u,d,r,i),s=(n*h+o*g)*.65,c=-(n*-g+o*h)*.75+a;e.position.set(u,t,d),e.rotation.set(c,_,s)}V.set(u-h*n.sternOffset,.035,d-g*n.sternOffset),W.set(0,_,0,`YXZ`),H.setFromEuler(W),U.set(n.wakeLen,1,n.wakeWidth),G.compose(V,H,U),M.setMatrixAt(t,G)}let X=0,ee=.86,te,Z=0;function ne(e,t){for(let n=0;n<t;n+=1){let t=dc[n],r=sc/t.period*t.dir,i=t.phase+e*r,a=Math.cos(i),o=Math.sin(i),s=t.rx+K,c=t.rz+K*.9,l=t.cx+s*a,u=t.cz+c*o,d=i+t.tiltPhase,f=e*.55+t.phase*2,p=t.baseY+q+t.tiltAmp*Math.sin(d)+t.bobAmp*Math.sin(f),m=-s*o*r,h=c*a*r,g=t.tiltAmp*Math.cos(d)*r+t.bobAmp*.55*Math.cos(f),_=Math.hypot(m,h)||1,v=Math.atan2(m,h),y=-Math.atan2(g,_)*.85,b=t.dir*(.22+.04*Math.sin(d));V.set(l,p,u),W.set(y,v,b,`YXZ`),H.setFromEuler(W),U.set(t.scale,t.scale,t.scale),G.compose(V,H,U),w.setMatrixAt(n,G)}w.instanceMatrix.needsUpdate=!0}function Q(e,t,n,r,i=0){if(J)return;X=t,ee=n,te=r,Z=i;let s=e>0?Math.min(e,.1):.016,l=rc(Number.isFinite(n)?((n>1.001?n/24:n)%1+1)%1:.86,z),d=hc(r?.rainWeight??(r&&`rain`in r?r.rain:void 0)??0),m=hc(r?.windNorm??(r&&`wind`in r?r.wind:void 0)??.25),h=(i%4+4)%4,b=hc(1-Math.min(Math.abs(h-3),4-Math.abs(h-3))),x=Math.min(2,Math.max(.15,.35+m*1.35+b*.16));a.value=t,o.value.copy(l.sunDir),c.value.copy(l.skyMid),u.value.copy(l.horizonColor),f.value.copy(l.sunGlowColor),p.value.copy(l.nightWarmTint),g.value.set(l.daySkyWeight,l.nightWarmWeight,l.nightStarWeight,0),_.value=l.waterIrradiance,v.value=x;let S=Math.max(d>.5?(d-.5)*2:0,l.nightStarWeight>.65?(l.nightStarWeight-.65)/.35:0),C=1-Math.exp(-1.8*s);K+=(S*1.8-K)*C,q+=(b*.32-q)*C,y.value=1-S*.24,ne(t,w.count);for(let e=0;e<uc;e+=1){let n=fc[e],r=sc/n.period,i=n.phase+t*r,a=n.cx+n.rx*Math.sin(i),o=n.cz+n.rz*Math.sin(2*i),s=n.cy+Math.sin(t*.85+n.phase*2.3)*.003,c=n.rx*Math.cos(i)*r,l=2*n.rz*Math.cos(2*i)*r,u=Math.atan2(c,l);V.set(a,s,o),W.set(0,u,0,`YXZ`),H.setFromEuler(W),U.set(n.length,n.length,n.length),G.compose(V,H,U),k.setMatrixAt(e,G)}k.instanceMatrix.needsUpdate=!0,Y(P,0,pc,t,x,0);let T=.075+.068*m+.022*Math.sin(t*.65+.5);if(Y(F,1,mc,t,x,T),M.instanceMatrix.needsUpdate=!0,L){let e=(.048+.082*m+.026*d)*(1+b*.14),n=.36*(.5+.5*Math.sin(t*.47+.9))+.62*Math.sin(t*1.65)+.28*Math.sin(t*3.12+.85)+.11*Math.sin(t*5.3+2.1);L.rotation.x=R+n*e}}return ne(0,cc),Q(.016,X,ee,te,Z),{group:i,update:Q,setTier:function(e){J||(w.count=e?lc:cc,e||ne(X,cc))},dispose:function(){J||(J=!0,x.dispose(),C.dispose(),E.dispose(),O.dispose(),A.dispose(),j.dispose(),i.clear(),i.removeFromParent())}}}var fl=1.05,pl=.68,ml=2500,hl=1/30,gl=2,_l=1.5;function eu(e){return e===`ultra`?gl:_l}function tu(){return typeof window>`u`||!Number.isFinite(window.devicePixelRatio)?1:Math.max(1,window.devicePixelRatio)}function nu(){if(typeof window>`u`)return`eco`;let e=new URLSearchParams(window.location.search).get(`quality`);if(e===`eco`||e===`ultra`)return e;let t=typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,n=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent),r=navigator.maxTouchPoints>1&&window.innerWidth<1024;return t||n||r?`eco`:`ultra`}function ru(e,t){let n=tu(),r=new W({canvas:e,powerPreference:t===`ultra`?`high-performance`:`default`,antialias:t===`eco`&&n<=1.25,alpha:!1,depth:!0,stencil:!1,preserveDrawingBuffer:!1});r.outputColorSpace=f,r.toneMapping=6,r.toneMappingExposure=fl,r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0,r.info.autoReset=!1;let i=r.getContext(),a=i.getParameter(i.MAX_RENDERBUFFER_SIZE)||0,s=!!r.extensions.get(`EXT_color_buffer_half_float`),c=a>=4096&&s,l=t===`ultra`&&c?`ultra`:`eco`,d=new g,p=Math.max(1,e.clientWidth||window.innerWidth||1),m=Math.max(1,e.clientHeight||window.innerHeight||1),h=new o(34,p/m,.25,420),_=new u;typeof document<`u`&&_.connect(document);let v=null,y=null,b=0,x=Math.min(n,eu(l)),S=!0,C=!1,w=!1,T=!1,E=!1,D=performance.now(),O=performance.now(),k=0,A=60,j=0,M=0,N=0,P=null,F={dt:0,elapsed:0,frameMs:16.67,isIdle:!1,tier:l};function I(){v&&=(v.dispose(),null);let e=new G(r),t=new K;v=e.fromScene(t,.04),d.environment=v.texture,d.environmentIntensity=pl,t.dispose(),e.dispose()}function L(){y&&=(y.dispose(),null)}function R(){h.aspect=p/m,h.updateProjectionMatrix(),r.setPixelRatio(x),y?y.setSize(p,m,!1):r.setSize(p,m,!1)}async function z(e){let{createDesktopComposer:t}=await ie(async()=>{let{createDesktopComposer:e}=await import(`./postprocessingVendor-pegC6ltN.js`);return{createDesktopComposer:e}},__vite__mapDeps([0]));w||C||e!==b||(L(),y=t(r,d,h),r.toneMapping=0,r.toneMappingExposure=fl,R())}function B(){D=performance.now(),k=0,E=!1}function V(){S=!0,r.shadowMap.needsUpdate=!0}function H(e=0){w||C||(S&&=(r.shadowMap.needsUpdate=!0,!1),r.info.reset(),y?y.render(e):r.render(d,h),j=r.info.render.calls,M=r.info.render.triangles,N=r.info.programs?.length??0)}function U(e){if(w||C||typeof document<`u`&&document.hidden)return;_.update(e);let t=Math.min(Math.max(_.getDelta(),0),.1),n=performance.now(),r=!T&&n-D>ml;E=r;let i=t;if(r){if((k+=t)<hl)return;k=Math.min(k-hl,hl*.5),i=Math.min(Math.max((n-O)/1e3,.004),.1)}O=n;let a=i*1e3,o=i>.001?Math.min(120,1/i):60;A+=(o-A)*.12,F.dt=i,F.elapsed=_.getElapsed(),F.frameMs=a,F.isIdle=r,F.tier=l,P&&P(F),H(i)}function q(){P=null,r.setAnimationLoop(null)}function J(e){e.preventDefault(),C=!0;try{L()}catch{y=null}}function Y(){w||(C=!1,I(),R(),l===`ultra`&&z(++b),V(),B())}return I(),R(),e.addEventListener(`webglcontextlost`,J,!1),e.addEventListener(`webglcontextrestored`,Y,!1),{renderer:r,scene:d,camera:h,timer:_,getQualityTier:()=>l,setQualityTier:async function(e){let t=e===`ultra`&&c?`ultra`:`eco`,n=++b;return l=t,x=Math.min(tu(),eu(t)),t===`ultra`?await z(n):(L(),r.toneMapping=6,r.toneMappingExposure=fl,R()),V(),B(),l},resize:function(e,t){p=Math.max(1,Math.round(e)),m=Math.max(1,Math.round(t));let n=eu(l);x=Math.max(1,Math.min(x,tu(),n)),R()},setDpr:function(e){if(!Number.isFinite(e))return;let t=Math.min(tu(),eu(l)),n=Math.max(1,Math.min(e,t));Math.abs(n-x)<.01||(x=n,R())},markActive:B,setBusy:function(e){T=e,e&&B()},markShadowDirty:V,prewarm:async function(e=d,t=h){w||C||l===`ultra`&&!y&&(await z(++b),w||C)||(await r.compileAsync(e,t),w||C||(r.shadowMap.needsUpdate=!0,S=!1,r.info.reset(),y&&e===d&&t===h?y.render(0):r.render(e,t),j=r.info.render.calls,M=r.info.render.triangles,N=r.info.programs?.length??0))},start:function(e){w||(P=e,l===`ultra`&&!y&&!C&&z(++b),B(),r.setAnimationLoop(U))},stop:q,renderOnce:H,getTelemetry:function(){return{calls:j,triangles:M,programs:N,fps:Math.round(A*10)/10,isIdle:E,tier:l,dpr:x}},dispose:function(){w||(w=!0,b+=1,q(),e.removeEventListener(`webglcontextlost`,J),e.removeEventListener(`webglcontextrestored`,Y),L(),v&&=(v.dispose(),null),d.environment=null,_.disconnect(),_.dispose(),r.dispose())}}}var iu=Math.PI*2,au=new N(0xf59e0b),ou=new N(3462041),su=16,cu=11.5;function lu(e){return e<0?0:e>1?1:e}function uu(e){let t=lu(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function du(e){let t=1-lu(e);return 1-t*t*t}function fu(e,t,n,r){let i=n*r,a=1/(1+i+.48*i*i+.235*i*i*i),o=e.value-t,s=(e.velocity+n*o)*r;return e.velocity=(e.velocity-n*s)*a,e.value=t+(o+s)*a,e.value}function pu(e,t,n,r){let i=e.pivots.get(n)??e.root.getObjectByName(n)??null,a=t.get(n);return{obj:i,amp:a?a.amplitude:r,px:i?i.position.x:0,py:i?i.position.y:0,pz:i?i.position.z:0,rx:i?i.rotation.x:0,ry:i?i.rotation.y:0,rz:i?i.rotation.z:0,sx:i?i.scale.x:1,sy:i?i.scale.y:1,sz:i?i.scale.z:1}}function mu(e,t){let n=new Set,r=e=>{e&&e.traverse(e=>{if(e.name!==`Emissive_1TP_Signal`)return;let t=e;if(!t.isMesh)return;let r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t&&t.isMeshStandardMaterial&&n.add(t)}})};r(t),n.size===0&&r(e.root);let i=e.emissiveMaterials.get(`Emissive_1TP_Signal`);i&&n.add(i);let a=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return a&&n.add(a),Array.from(n)}function hu(e,t){let n=new Map;for(let t=0;t<e.landmarks.length;t+=1){let r=e.landmarks[t].pivots;for(let e=0;e<r.length;e+=1)n.set(r[e].name,r[e])}for(let t=0;t<e.ambientPivots.length;t+=1){let r=e.ambientPivots[t];n.set(r.name,r)}let r=pu(t,n,`Pivot_HQ_GlassDoor`,1.35),i=pu(t,n,`Pivot_HQ_Beacon`,iu),a=pu(t,n,`Pivot_JP_ShishiOdoshi`,-.56),o=pu(t,n,`Pivot_IELTS_Louvers_L`,-.78),s=pu(t,n,`Pivot_IELTS_Louvers_R`,.78),c=pu(t,n,`Pivot_IELTS_Armillary`,iu),l=pu(t,n,`Pivot_1TP_SignalGantry`,1),u=pu(t,n,`Pivot_Workout_Skylight`,.49),d=pu(t,n,`Pivot_Workout_Dial`,-iu),f=pu(t,n,`Pivot_Pills_Vent_L`,.42),p=pu(t,n,`Pivot_Pills_Vent_R`,-.42),m=pu(t,n,`Pivot_Dock_Boat`,.06),h=mu(t,l.obj),g=new N,_=0,v={value:0,velocity:0},y=0,b={value:0,velocity:0},x=!1,S=0,C=0,w={value:0,velocity:0},T=0,E=0,D={value:0,velocity:0},O=!1,k=0,A=!0,j=0,M={value:0,velocity:0},P=0,F={value:0,velocity:0},I={value:0,velocity:0},L=null,R=0,z=0,B=`idle`,V={value:0,velocity:0};return{trigger:function(e){switch(e){case`hq`:_=4.5,y+=i.amp;break;case`jp`:x=!0,S=0;break;case`ielts8`:C=5,E+=c.amp;break;case`1takepass`:O=!0,k=0,A=!0;break;case`workout`:j=4.5,L===null&&(P+=d.amp);break;case`pillsreminder`:z=5}},setWorkoutStretchProgress:function(e){if(e===null||!Number.isFinite(e)){L!==null&&(L=null,F.value=R,F.velocity=0,P=Math.round(R/iu)*iu);return}let t=lu(e);L===null&&(I.value=R%iu,I.velocity=0),L=t},setPillsBreathPhase:function(e){B=e},isSignalGreen:function(){return A},update:function(e,t,n){let N=e>0?Math.min(e,.05):.016;if(m.obj){let e=m.amp/.06,n=(.042*Math.sin(t*1.15)+.018*Math.sin(t*1.93+1.1))*e,r=.028*Math.sin(t*1.07+.4)+.012*Math.cos(t*1.85),i=.045*Math.sin(t*.89+1.7)+.016*Math.sin(t*1.62),a=.032*Math.sin(t*.41+.8);m.obj.position.set(m.px,m.py+n,m.pz),m.obj.rotation.set(m.rx+r,m.ry+a,m.rz+i)}_>0&&(_=Math.max(0,_-N));let H=fu(v,_>0?r.amp:0,7.2,N);r.obj&&r.obj.position.set(r.px+H,r.py,r.pz);let U=fu(b,y,4.6,N);if(i.obj){let e=.3*Math.sin(t*.42)+.14*Math.sin(t*.91+.6);i.obj.rotation.set(i.rx,i.ry+e+U,i.rz)}let W=0;if(x){if((S+=N)>=1.45)x=!1,S=0;else if(S<.58)W=a.amp*function(e){let t=lu(e);return t*t}(S/.58);else if(S<.78)W=a.amp;else if(S<1.12)W=a.amp*(1-du((S-.78)/.34));else{let e=(S-1.12)/.32999999999999985;W=Math.sin(e*Math.PI*2)*Math.exp(-e*4.5)*.055}}a.obj&&a.obj.rotation.set(a.rx,a.ry,a.rz+W),C>0&&(C=Math.max(0,C-N));let G=fu(w,+(C>0),6,N);o.obj&&o.obj.rotation.set(o.rx,o.ry+o.amp*G,o.rz),s.obj&&s.obj.rotation.set(s.rx,s.ry+s.amp*G,s.rz),T=(T+N*.2)%iu;let K=fu(D,E,3.8,N);if(c.obj){let e=.028*Math.sin(t*.36);c.obj.rotation.set(c.rx+e,c.ry+T+K,c.rz)}let q=(t%su+su)%su,J=0,Y=0;if(J=q<.38?du(q/.38):q<11.12?1:q<cu?1-uu((q-11.12)/.38):0,A=q<cu,O){if((k+=N)>=4.6)O=!1,k=0;else{let e=k;if(e<.38)J=Math.max(J,du(e/.38)),Y=Math.sin(e/.38*Math.PI),A=!0;else if(e<3.65)J=1,Y=.25+.15*Math.sin((e-.38)*6),A=!0;else{let t=1-uu((e-3.65)/.9499999999999997);J=Math.max(J,t),A=J>=.5}}}let X=n<.24||n>.76?1.15:.92;g.copy(au).lerp(ou,J);let ee=(1.65+J*1.15+Y*1.1)*X;for(let e=0;e<h.length;e+=1){let t=h[e];t.emissive.copy(g),t.color.copy(g),t.emissiveIntensity=ee}l.obj&&(l.obj.position.set(l.px,l.py,l.pz),l.obj.rotation.set(l.rx,l.ry,l.rz)),j>0&&(j=Math.max(0,j-N));let te=fu(M,j>0?u.amp:0,6.8,N),Z;u.obj&&u.obj.rotation.set(u.rx+te,u.ry,u.rz),R=Z=L===null?fu(F,P,4.4,N):fu(I,d.amp*L,7.5,N),d.obj&&d.obj.rotation.set(d.rx,d.ry,d.rz+Z),z>0&&(z=Math.max(0,z-N));let ne=0,Q=5.8;z>0?(ne=1,Q=5.8):B===`inhale`?(ne=1,Q=2.2):B===`hold`?(ne=1,Q=4):B===`exhale`&&(ne=0,Q=1.6);let re=fu(V,ne,Q,N);f.obj&&f.obj.rotation.set(f.rx,f.ry,f.rz+f.amp*re),p.obj&&p.obj.rotation.set(p.rx,p.ry,p.rz+p.amp*re)}}}var gu=[{phase:0,keyColor:new N(`#7ca3cf`),keyIntensity:.52,elevDeg:38,azimDeg:215,hemiSky:new N(`#192c4a`),hemiGround:new N(`#09101a`),hemiIntensity:.11,hearthIntensity:7.4,fogColor:new N(`#0e192a`),fogDensity:.0086,envIntensity:.11,emissiveScale:2.75,haloOpacity:.52},{phase:.165,keyColor:new N(`#80a6d2`),keyIntensity:.55,elevDeg:28,azimDeg:185,hemiSky:new N(`#1d3252`),hemiGround:new N(`#0b121e`),hemiIntensity:.12,hearthIntensity:7,fogColor:new N(`#132136`),fogDensity:.0085,envIntensity:.12,emissiveScale:2.65,haloOpacity:.5},{phase:.22,keyColor:new N(`#ffd0a0`),keyIntensity:1.65,elevDeg:14,azimDeg:82,hemiSky:new N(`#d9b59d`),hemiGround:new N(`#2d2524`),hemiIntensity:.18,hearthIntensity:2.8,fogColor:new N(`#d6a17c`),fogDensity:.008,envIntensity:.36,emissiveScale:1.25,haloOpacity:.22},{phase:.5,keyColor:new N(`#fff7ea`),keyIntensity:2.22,elevDeg:58,azimDeg:38,hemiSky:new N(`#c8dff5`),hemiGround:new N(`#3c3a36`),hemiIntensity:.26,hearthIntensity:.35,fogColor:new N(`#bfd5e6`),fogDensity:.005,envIntensity:.58,emissiveScale:.25,haloOpacity:0},{phase:.76,keyColor:new N(`#ffa659`),keyIntensity:2.25,elevDeg:14,azimDeg:285,hemiSky:new N(`#e3a273`),hemiGround:new N(`#2c211d`),hemiIntensity:.2,hearthIntensity:3.6,fogColor:new N(`#dc8e56`),fogDensity:.0072,envIntensity:.42,emissiveScale:1.55,haloOpacity:.28},{phase:.86,keyColor:new N(`#7ca3d4`),keyIntensity:.68,elevDeg:20,azimDeg:235,hemiSky:new N(`#2a456b`),hemiGround:new N(`#111620`),hemiIntensity:.14,hearthIntensity:6.2,fogColor:new N(`#233a59`),fogDensity:.008,envIntensity:.18,emissiveScale:2.38,haloOpacity:.46}],_u=[{pos:[-1.94,3.29,.35],scale:1.55,hex:0xffb969},{pos:[.4,4.35,.15],scale:1.9,hex:0xffb969},{pos:[2.2,6.11,-.8],scale:.9,hex:3462041},{pos:[-7.81,2.8,-1.25],scale:1.85,hex:0xffb969},{pos:[-7.6,2.35,.28],scale:1.05,hex:0xffb969},{pos:[-3.8,6.1,-6.4],scale:1.75,hex:0xffb969},{pos:[-3.8,8.95,-6.4],scale:1.3,hex:0xffd08a},{pos:[7.8,2.46,-2.58],scale:1.45,hex:0xffb969},{pos:[8.6,4.07,-2.61],scale:.95,hex:3462041},{pos:[6.8,2.15,4.9],scale:1.55,hex:0xffb969},{pos:[-6.4,2.44,4.44],scale:1.65,hex:0xffb969},{pos:[.15,1.85,4.45],scale:1.25,hex:0xffb969},{pos:[-.22,2.11,3.35],scale:.95,hex:0xffb969},{pos:[3.18,.37,10.6],scale:.85,hex:0xffb969}],ed=34,td=1e3/15,nd=Math.PI/180;function rd(){if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255, 255, 255, 0.78)`),n.addColorStop(.28,`rgba(255, 232, 198, 0.34)`),n.addColorStop(.62,`rgba(255, 196, 130, 0.08)`),n.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new w(e);return r.colorSpace=f,r.needsUpdate=!0,r}}let e=new Uint8Array([255,255,255,255]),t=new _(e,1,1);return t.needsUpdate=!0,t}function id(){let e=new h(1,1),t=rd(),n=new R({map:t,color:0xffffff,transparent:!0,opacity:.4,blending:2,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1});n.customProgramCacheKey=()=>`cp-halo-billboard-v1`,n.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`vec4 haloCenter = vec4( 0.0, 0.0, 0.0, 1.0 );
      float haloScale = 1.0;
      #ifdef USE_INSTANCING
        haloCenter = instanceMatrix * haloCenter;
        haloScale = length( instanceMatrix[0].xyz );
      #endif
      vec4 mvPosition = modelViewMatrix * haloCenter;
      mvPosition.xy += transformed.xy * haloScale;
      gl_Position = projectionMatrix * mvPosition;`)};let r=new l(e,n,_u.length);r.name=`SinglePass_Glow_Halos`,r.castShadow=!1,r.receiveShadow=!1,r.frustumCulled=!1,r.renderOrder=3;let i=new T,a=new I,o=new m,s=new I,c=new N;for(let e=0;e<_u.length;e+=1){let t=_u[e];a.set(t.pos[0],t.pos[1],t.pos[2]),s.setScalar(t.scale),i.compose(a,o,s),r.setMatrixAt(e,i),c.setHex(t.hex),r.setColorAt(e,c)}return r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),r.updateMatrix(),r.matrixAutoUpdate=!1,{mesh:r,material:n,texture:t}}function ad(e,t){let n=new a(`#84a9d9`,.85);n.name=`Key_Celestial_Light`,n.castShadow=!0,n.shadow.mapSize.setScalar(t===`ultra`?2048:1024),n.shadow.camera.left=-20,n.shadow.camera.right=20,n.shadow.camera.top=20,n.shadow.camera.bottom=-20,n.shadow.camera.near=4,n.shadow.camera.far=72,n.shadow.camera.updateProjectionMatrix(),n.shadow.normalBias=.025,n.shadow.bias=-2e-4,n.shadow.radius=t===`ultra`?2.4:1.9,n.shadow.intensity=.72,n.target.position.set(0,1.5,0),e.add(n),e.add(n.target);let r=new U(`#35527a`,`#171c26`,.18);r.name=`Ambient_Hemi_Light`,e.add(r);let i=new A(`#ffb463`,4.6,13,2);i.name=`HQ_Hearth_PointLight`,i.castShadow=!1,i.position.set(.4,3.55,.2),e.add(i);let o=new p(`#1b2d47`,.0085);e.fog=o;let{mesh:s,material:c,texture:l}=id();s.visible=t===`eco`,e.add(s);let u=[],d=new I(0,1,0),f=new I,m=t,h=1.88,g=-1,_=-1/0;function v(e){if(!(Math.abs(e-g)<1e-4)){g=e;for(let t=0;t<u.length;t+=1){let n=u[t];n.emissiveIntensity=n.name===`Mat_Emissive_Signal`?Math.max(.45,e*.88):e}}}function y(t,a,l,u){let p=(t%1+1)%1,g=gu.length,y=g-1,b=0;for(let e=0;e<g;e+=1)p>=gu[e].phase&&(y=e,b=(e+1)%g);let x=gu[y],S=gu[b],C=b===0?1-x.phase+S.phase:S.phase-x.phase,w=p>=x.phase?p-x.phase:1-x.phase+p,T=function(e){let t=e<0?0:e>1?1:e;return t*t*(3-2*t)}(C>1e-5?w/C:0);l!==m&&(m=l,n.shadow.mapSize.setScalar(l===`ultra`?2048:1024),n.shadow.radius=l===`ultra`?2.4:1.9,n.shadow.map&&(n.shadow.map.dispose(),n.shadow.map=null),u(),_=performance.now());let E=(x.elevDeg+(S.elevDeg-x.elevDeg)*T)*nd,D=function(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}(x.azimDeg,S.azimDeg,T)*nd,O=Math.cos(E);f.set(Math.sin(D)*O,Math.sin(E),Math.cos(D)*O),n.position.set(f.x*ed,f.y*ed+1.5,f.z*ed),n.color.lerpColors(x.keyColor,S.keyColor,T),n.intensity=x.keyIntensity+(S.keyIntensity-x.keyIntensity)*T,r.color.lerpColors(x.hemiSky,S.hemiSky,T),r.groundColor.lerpColors(x.hemiGround,S.hemiGround,T),r.intensity=x.hemiIntensity+(S.hemiIntensity-x.hemiIntensity)*T,i.intensity=x.hearthIntensity+(S.hearthIntensity-x.hearthIntensity)*T;let k=a<0?0:a>1?1:a;o.color.lerpColors(x.fogColor,S.fogColor,T);let A=x.fogDensity+(S.fogDensity-x.fogDensity)*T;o.density=A+k*.0085,e.environmentIntensity=x.envIntensity+(S.envIntensity-x.envIntensity)*T,h=x.emissiveScale+(S.emissiveScale-x.emissiveScale)*T,v(h);let j=x.haloOpacity+(S.haloOpacity-x.haloOpacity)*T;if(c.opacity=j,s.visible=l===`eco`&&j>.02,d.dot(f)<.99995){let e=performance.now();e-_>=td&&(d.copy(f),_=e,u())}}return y(.86,0,t,()=>{}),{sunLight:n,hemiLight:r,hearthLight:i,fog:o,glowHalos:s,setEmissiveMaterials:function(e){u.length=0;let t=new Set,n=e instanceof Map?e.values():e;for(let e of n)t.has(e)||(t.add(e),u.push(e));g=-1,v(h)},getEmissiveScale:()=>h,update:y,dispose:function(){n.removeFromParent(),n.target.removeFromParent(),r.removeFromParent(),i.removeFromParent(),s.removeFromParent(),n.shadow.map&&(n.shadow.map.dispose(),n.shadow.map=null),s.geometry.dispose(),l.dispose(),c.dispose(),u.length=0}}}var od=384,sd=192,cd=192,ld=384,ud=192,dd=1/1.5,fd=3.49,pd=Math.PI*2,md=16,hd=`#0F141A`,gd=`#141C26`,_d=`#1B2533`,ef=`rgba(148, 163, 184, 0.22)`,tf=`rgba(148, 163, 184, 0.08)`,nf=`#F1F5F9`,rf=`#94A3B8`,af=`#64748B`,of=`#F59E0B`,sf=`#FCD34D`,cf=`#34D399`,lf=`#38BDF8`,uf=[`CTR`,`TST`,`CWB`,`KTN`],df=[180,140,160,120],ff=[`SPRING`,`SUMMER`,`AUTUMN`,`WINTER`],pf=[`#F9A8D4`,`#34D399`,`#F59E0B`,`#93C5FD`],mf=Array.from({length:60},(e,t)=>t<10?`0${t}`:`${t}`),hf=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,gf=`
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
`;function _f(e,t){let n=new s({name:t<.25?`Mat_Screen_HQ_Left`:`Mat_Screen_HQ_Right`,side:0,transparent:!1,depthWrite:!0,fog:!1,toneMapped:!0,uniforms:{uMap:{value:e},uHalf:{value:t},uBrightness:{value:1.04}},vertexShader:hf,fragmentShader:gf});return n.customProgramCacheKey=()=>`cp-screen-v2`,n}function ep(){let e=new Uint8Array([15,20,26,255,15,20,26,255]),t=new _(e,2,1,x);return t.flipY=!1,t.colorSpace=f,t.minFilter=E,t.magFilter=E,t.wrapS=L,t.wrapT=L,t.needsUpdate=!0,t}function tp(e){return e<0?0:e>1?1:e}function np(e,t){let n=e.weatherCode;return n>=95&&n<=99?`storm`:e.rainWeight>=.25||n>=51&&n<=67||n>=80&&n<=82?`rain`:e.mistWeight>=.4||n===45||n===48?`mist`:n===2||n===3?`cloud`:(e.source===`fallback`?t>=.22&&t<=.78:e.isDay)?`sun`:`moon`}function rp(e,t){if(e.labelEn&&e.source!==`fallback`)return e.labelEn.toUpperCase();switch(t){case`sun`:return`CLEAR`;case`moon`:return`CLEAR NIGHT`;case`cloud`:return`CLOUDY`;case`mist`:return`MIST`;case`rain`:return`RAIN`;case`storm`:return`STORM`}}function ip(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function ap(e,t,n,r,i){e.fillStyle=i,e.beginPath();let a=6.5*r,o=8.2*r,s=6.2*r;e.moveTo(t-8*r+a,n+2*r),e.arc(t-8*r,n+2*r,a,0,pd),e.moveTo(t-+r+o,n-3*r),e.arc(t-+r,n-3*r,o,0,pd),e.moveTo(t+8*r+s,n+1*r),e.arc(t+8*r,n+1*r,s,0,pd),e.fill(),e.fillRect(t-9*r,n+1*r,18*r,7.5*r)}function op(e,t,n,r){if(e.save(),e.lineCap=`round`,e.lineJoin=`round`,r===`sun`){e.strokeStyle=sf,e.lineWidth=2.4;for(let r=0;r<8;r+=1){let i=r*pd/8,a=Math.cos(i),o=Math.sin(i);e.beginPath(),e.moveTo(t+a*12,n+o*12),e.lineTo(t+a*17.5,n+o*17.5),e.stroke()}e.fillStyle=of,e.beginPath(),e.arc(t,n,8.5,0,pd),e.fill()}else if(r===`moon`)e.fillStyle=`#FDE68A`,e.beginPath(),e.arc(t-1,n,11,0,pd),e.fill(),e.fillStyle=gd,e.beginPath(),e.arc(t+4.8,n-2.8,9.2,0,pd),e.fill(),e.fillStyle=`#FDE68A`,e.fillRect(t+9.5,n-8.5,2.6,2.6),e.fillRect(t+12.5,n+3.5,2,2);else if(r===`cloud`)ap(e,t,n+1,1.05,`#CBD5E1`);else if(r===`mist`)ap(e,t,n-5,.8,`#94A3B8`),e.strokeStyle=`#CBD5E1`,e.lineWidth=2.4,e.beginPath(),e.moveTo(t-14,n+6),e.lineTo(t+12,n+6),e.moveTo(t-10,n+11.5),e.lineTo(t+15,n+11.5),e.moveTo(t-13,n+17),e.lineTo(t+6,n+17),e.stroke();else if(r===`rain`){ap(e,t,n-5,.92,`#94A3B8`),e.strokeStyle=lf,e.lineWidth=2.4;for(let r=-1;r<=1;r+=1){let i=t+r*7.5;e.beginPath(),e.moveTo(i+1.5,n+6),e.lineTo(i-2.5,n+15.5),e.stroke()}}else ap(e,t,n-6,.92,`#94A3B8`),e.strokeStyle=sf,e.lineWidth=2.6,e.beginPath(),e.moveTo(t+1,n+3),e.lineTo(t-4,n+10.5),e.lineTo(t+1.5,n+10.5),e.lineTo(t-2.5,n+18),e.stroke(),e.strokeStyle=lf,e.lineWidth=2,e.beginPath(),e.moveTo(t-10,n+7),e.lineTo(t-12.5,n+14),e.moveTo(t+10,n+7),e.lineTo(t+7.5,n+14),e.stroke();e.restore()}function sp(e,t,n,r,i,a,o,s){e.save(),e.beginPath(),e.rect(0,0,cd,sd),e.clip(),e.scale(.5,1),e.fillStyle=hd,e.fillRect(0,0,ld,ud),e.strokeStyle=tf,e.lineWidth=1;for(let t=64;t<ld;t+=64)e.beginPath(),e.moveTo(t,38),e.lineTo(t,184),e.stroke();ip(e,6,6,372,180,7),e.strokeStyle=ef,e.lineWidth=1.4,e.stroke();let c=!(o&1);e.fillStyle=c?cf:`#10B981`,e.beginPath(),e.arc(22,23,4.2,0,pd),e.fill(),e.font=`700 15px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=nf,e.fillText(`CHILLPARK // HK`,34,24);let l=Math.floor(Date.now()/6e4)+480,u=(Math.floor(l/60)%24+24)%24,d=(l%60+60)%60,f=c?`:`:` `;e.textAlign=`right`,e.fillStyle=sf,e.fillText(`${mf[u]}${f}${mf[d]} HKT`,366,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke();let p=.14*Math.sin((i-.32)*pd),m=0,h=0;for(let e=0;e<4;e+=1){let t=e===0?.44:e===1?.62:e===2?.36:.74,r=.11*Math.sin(a*(.28+e*.09)+e*1.9)+.05*Math.cos(a*(.61+e*.11)+e*.7),i=tp(t-p+r);n[e]=i,h+=i*.25,m+=Math.round(i*df[e])}if(s){let e=r.length;for(let t=0;t<e-1;t+=1)r[t]=r[t+1];r[e-1]=h}e.font=`700 12px ui-monospace, SFMono-Regular, Menlo, monospace`;for(let t=0;t<4;t+=1){let r=52+t*16,i=n[t],a=i>=.42?cf:of;e.textAlign=`left`,e.fillStyle=rf,e.fillText(uf[t],18,r),ip(e,62,r-4.5,248,9,3),e.fillStyle=_d,e.fill();let o=Math.max(8,248*i);ip(e,62,r-4.5,o,9,3),e.fillStyle=a,e.fill(),e.fillStyle=nf,e.fillRect(62+o-3,r-4.5,2.5,9),e.textAlign=`right`,e.fillStyle=a,e.fillText(`${Math.round(i*100)}%`,366,r)}ip(e,16,114,352,64,6),e.fillStyle=gd,e.fill(),e.strokeStyle=ef,e.lineWidth=1,e.stroke(),e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=af,e.fillText(`LIVE BAY TREND`,26,127),e.textAlign=`right`,e.fillStyle=cf,e.fillText(`${m} BAYS OPEN`,358,127),e.strokeStyle=tf,e.lineWidth=1,e.beginPath(),e.moveTo(26,153.5),e.lineTo(358,153.5),e.stroke();let g=r.length,_=332/(g-1);e.beginPath();for(let t=0;t<g;t+=1){let n=26+t*_,i=171-tp(r[t])*35;t===0?e.moveTo(n,i):e.lineTo(n,i)}e.lineTo(358,171),e.lineTo(26,171),e.closePath(),e.fillStyle=t??`rgba(245, 158, 11, 0.22)`,e.fill(),e.beginPath();let v=26,y=171;for(let t=0;t<g;t+=1)v=26+t*_,y=171-tp(r[t])*35,t===0?e.moveTo(v,y):e.lineTo(v,y);e.strokeStyle=of,e.lineWidth=2.4,e.lineJoin=`round`,e.stroke(),e.fillStyle=`rgba(52, 211, 153, 0.35)`,e.beginPath(),e.arc(v,y,5.5,0,pd),e.fill(),e.fillStyle=cf,e.beginPath(),e.arc(v,y,3,0,pd),e.fill(),e.restore()}function cp(e,t,n,r,i,a,o,s,c,l){e.save(),e.beginPath(),e.rect(cd,0,cd,sd),e.clip(),e.translate(cd,0),e.scale(.5,1),e.fillStyle=hd,e.fillRect(0,0,ld,ud),ip(e,6,6,372,180,7),e.strokeStyle=ef,e.lineWidth=1.4,e.stroke(),e.fillStyle=of,e.beginPath(),e.arc(22,23,3.8,0,pd),e.fill(),e.font=`700 14px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textBaseline=`middle`,e.textAlign=`left`,e.fillStyle=nf,e.fillText(`OBSERVATORY`,34,24);let u=ff[i]??`SPRING`,d=pf[i]??cf;ip(e,278,13,88,20,4),e.fillStyle=gd,e.fill(),e.strokeStyle=d,e.lineWidth=1.2,e.stroke(),e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`center`,e.fillStyle=d,e.fillText(u,322,24),e.strokeStyle=`rgba(245, 158, 11, 0.30)`,e.lineWidth=1.2,e.beginPath(),e.moveTo(16,38),e.lineTo(368,38),e.stroke(),ip(e,16,46,214,62,6),e.fillStyle=gd,e.fill(),e.strokeStyle=ef,e.lineWidth=1,e.stroke();let f=np(r,c);op(e,48,77,f);let p=r.tempC===null?`--°C`:`${Math.round(r.tempC)}°C`;e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=nf,e.fillText(p,80,68);let m=rp(r,f);e.font=`700 11px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=f===`rain`||f===`storm`?lf:sf,e.fillText(m,80,91),e.font=`600 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`right`,e.fillStyle=af,e.fillText(`${Math.round(r.windKmh)} KM/H`,220,91),ip(e,238,46,130,62,6),e.fillStyle=gd,e.fill(),e.strokeStyle=ef,e.lineWidth=1,e.stroke();let h=Math.max(0,Math.min(md,Math.round(a))),g=h>=md;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=rf,e.fillText(`CODEX`,250,60),e.font=`700 22px ui-monospace, SFMono-Regular, Menlo, monospace`,e.fillStyle=g?cf:sf,e.fillText(`${h}/${md}`,250,81),ip(e,250,96,106,5,2.5),e.fillStyle=_d,e.fill(),h>0&&(ip(e,250,96,Math.max(6,106*h/md),5,2.5),e.fillStyle=g?cf:of,e.fill()),ip(e,16,114,352,64,6),e.fillStyle=gd,e.fill(),e.strokeStyle=ef,e.lineWidth=1,e.stroke();let _=o!==null,v=o===`hearth`?`AUDIO // HEARTH`:o===`rain`?`AUDIO // RAIN`:o===`lofi`?`AUDIO // LO-FI`:`AUDIO // STANDBY`,y=o===`hearth`?of:o===`rain`?lf:o===`lofi`?cf:af;e.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,e.textAlign=`left`,e.fillStyle=y,e.fillText(v,26,127);let b=_||s>.35;e.textAlign=`right`,e.fillStyle=b?sf:af,e.fillText(b?`33.3 RPM`:`0.0 RPM`,358,127);let x=4.6;for(let r=0;r<8;r+=1){let i=.08;if(_){let e=2.3+r*.78,t=4.1+(7-r)*.55,n=o===`hearth`?.92-r*.06:o===`rain`?.62+.28*Math.sin(r/7*Math.PI):.85-Math.abs(r-2.5)*.07;i=tp(.18+(.5+.34*Math.sin(l*e+r*1.37)+.22*Math.cos(l*t-r*.91))*n*.82)}let a=t[r],s=a+(i-a)*(_?.72:.55);t[r]=s,n[r]=s>n[r]?s:Math.max(s,n[r]-.12);let c=26+r*42.5,u=_?Math.max(1,Math.round(s*5)):0;for(let t=0;t<5;t+=1){let n=171-(t+1)*x-t*2;e.fillStyle=t<u?t>=4?sf:t>=2?y:cf:t===0&&!_?`#243244`:_d,e.fillRect(c,n,34,x)}if(_&&n[r]>.15){let t=171-tp(n[r])*33;e.fillStyle=nf,e.fillRect(c,Math.max(136,t-2),34,2)}}e.restore()}function lp(e,t,n){e&&e.traverse(e=>{e instanceof O&&(n.push({mesh:e,original:e.material}),e.material=t,e.castShadow=!1,e.receiveShadow=!1)})}var up={source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴`,labelEn:`Clear`,updatedAt:0};function dp(e,t){let n=null,r,i=null;if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=od,e.height=sd;let t=e.getContext(`2d`);if(t){n=t;let a=new w(e);a.flipY=!1,a.colorSpace=f,a.generateMipmaps=!1,a.minFilter=E,a.magFilter=E,a.wrapS=L,a.wrapT=L,r=a,(i=n.createLinearGradient(0,136,0,171)).addColorStop(0,`rgba(245, 158, 11, 0.34)`),i.addColorStop(1,`rgba(245, 158, 11, 0.02)`)}else r=ep()}else r=ep();let a=_f(r,0),o=_f(r,.5),s=[],c=e.getObjectByName(`Screen_HQ_Left`)??t.root.getObjectByName(`Screen_HQ_Left`)??null,l=e.getObjectByName(`Screen_HQ_Right`)??t.root.getObjectByName(`Screen_HQ_Right`)??null;lp(c,a,s),lp(l,o,s);let u=t.pivots.get(`Pivot_HQ_Vinyl`)??e.getObjectByName(`Pivot_HQ_Vinyl`)??t.root.getObjectByName(`Pivot_HQ_Vinyl`)??null;u&&(u.matrixAutoUpdate=!0);let d=u?u.rotation.y:0,p=new Float32Array(4),m=new Float32Array(20);for(let e=0;e<m.length;e+=1)m[e]=.5+.09*Math.sin(e*.45);let h=new Float32Array(8),g=new Float32Array(8);n&&(sp(n,i,p,m,.86,0,0,!1),cp(n,h,g,up,0,0,null,0,.86,0),r.needsUpdate=!0);let _=!1,v=!1,y=0,b=0,x=null,S=null,C=-1,T=-99999,D=-1,O=!0,k=-1,A=-1,j=-1,M=0,N=0,P=0,F=!1;return{update:function(e,t,s,c){if(_)return;let l=e>0?e<.1?e:.1:0,f=s.musicMood??null,w=f===`hearth`||f===`rain`||f===`lofi`;F=w;let E=s.reducedMotion?0:l;if(E>0){P>.002?P*=Math.exp(-1.9*E):P=0;let e=(w?fd:0)+P,t=e>M?P>.4?6.5:2.8:1.65;M+=(e-M)*(1-Math.exp(-t*E)),!w&&P===0&&M<.004&&(M=0),u&&M>0&&(N=(N+M*E)%pd,u.rotation.y=d-N)}let I=Math.sin((s.timePhase-.25)*pd),L=.96+.22*(I>0?I:0);if(a.uniforms.uBrightness.value=L,o.uniforms.uBrightness.value=L,!n)return;let R=s.weather,z=R.tempC===null?-9999:Math.round(R.tempC*10),B=function(e){let t=Number.isFinite(e.targetSeason)?e.targetSeason:Math.round(e.season);return(Math.round(t)%4+4)%4}(s),V=(Math.round(s.season)%4+4)%4,H=s.discoveredIds?s.discoveredIds.length:0,U=!v||f!==x||R!==S||R.weatherCode!==C||z!==T||R.updatedAt!==D||R.isDay!==O||B!==k||V!==A||H!==j,W=!1,G=!1;U?(W=!0,G=!v,y=0):c||(y+=l)>=dd&&(W=!0,G=!s.reducedMotion,(y-=dd)>=dd&&(y=0)),W&&(v=!0,x=f,S=R,C=R.weatherCode,T=z,D=R.updatedAt,O=R.isDay,k=B,A=V,j=H,G&&(b=b+1&65535),sp(n,i,p,m,s.timePhase,t,b,G),cp(n,h,g,R,B,H,f,M,s.timePhase,t),r.needsUpdate=!0)},triggerVinylNudge:function(){_||(P=F?1.85:fd)},dispose:function(){if(!_){_=!0;for(let e=0;e<s.length;e+=1){let t=s[e];t.mesh.material=t.original}s.length=0,a.dispose(),o.dispose(),r.dispose(),n=null,i=null}}}}var fp=210,pp=96,mp=160,hp=72,gp=108,_p=54,em=-2.03,tm=6.08,nm=.35;function rm(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function im(e){return e<0?0:e>1?1:e}function am(e,t,n){let r=im((n-e)/(t-e));return r*r*(3-2*r)}var om=`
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
`,sm=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec4 uEnvWeights;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;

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
  float alpha = shapeMask * smoothstep(0.02, 0.22, vSeasonActive) * rainAtten * mix(diurnalDim, 0.78, wWi);
  if (alpha < 0.02) discard;

  vec3 baseCol = cSakura * wSp + cMaple * wAu + cSnow * wWi;
  vec3 ambientLit = mix(uSkyMid * 0.48 + uNightWarmTint * 0.18, vec3(0.96), clamp(uEnvWeights.x * 1.1 + 0.12, 0.0, 1.0));
  gl_FragColor = vec4(baseCol * ambientLit, alpha);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,cm=`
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
`,lm=`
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
`,um=`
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
`,dm=`
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;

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
  } else if (vKind < 1.5) {
    vec3 daySmoke = mix(vec3(0.56, 0.55, 0.53), uHorizonColor * 0.90, 0.30);
    vec3 twilightSmoke = mix(uSkyMid * 0.48 + vec3(0.16, 0.17, 0.20), uNightWarmTint * 0.62, 0.42);
    vec3 smokeCol = mix(twilightSmoke, daySmoke, dayMix);
    float flueEmber = (1.0 - smoothstep(0.0, 0.30, vLife)) * clamp(uEnvWeights.y * 0.45 + 0.12, 0.0, 0.85);
    col = smokeCol + uNightWarmTint * (flueEmber * 0.36);
  } else {
    col = mix(uHorizonColor * 0.92, uSkyMid * 0.85 + vec3(0.12), 0.35);
  }

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function fm(e,t,n,r,i,a){let o=new h(1,1);o.setAttribute(`aHomePos`,new b(r,3)),o.setAttribute(`aSeed`,new b(i,4));let s=new l(o,a,t);s.name=e,s.count=n,s.frustumCulled=!1,s.renderOrder=e===`CP_Night_Glow`?12:10;let c=new T;for(let e=0;e<t;e+=1)s.setMatrixAt(e,c);return s.instanceMatrix.needsUpdate=!0,s}function pm(e,t,n){let r=rm(20261220),i=new d;i.name=`CP_Particle_Pools`;let a=e.landmarks.find(e=>e.id===`jp`),o=e.landmarks.find(e=>e.id===`hq`),c=e.landmarks.find(e=>e.id===`pillsreminder`),l=a?a.threePos[0]:-7.6,u=a?a.threePos[1]+.35:2,f=a?a.threePos[2]:-2.2,p=new Float32Array(630),m=new Float32Array(840);for(let e=0;e<fp;e+=1){p[e*3]=(r()*2-1)*11.5,p[e*3+1]=.5+r()*10.5,p[e*3+2]=(r()*2-1)*9.5;let t=e*.61803398875%1;m[e*4]=r(),m[e*4+1]=.45+r()*.95,m[e*4+2]=.72+r()*.68,m[e*4+3]=t}let h=new s({vertexShader:om,fragmentShader:sm,uniforms:{uTime:t.uTime,uSeasonWeights:t.uSeasonWeights,uWeather:t.uWeather,uWindDir:t.uWindDir,uEnvWeights:t.uEnvWeights,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint},transparent:!0,depthWrite:!1,blending:1,side:2}),g=fm(`CP_Seasonal_Drifters`,fp,n?pp:fp,p,m,h),_=new Float32Array(480),v=new Float32Array(640),y=[o?[o.threePos[0],o.threePos[1]+.55,o.threePos[2]]:[.4,3.1,.2],c?[c.threePos[0],c.threePos[1]+.85,c.threePos[2]]:[-6.4,1.6,4.8],[l-.8,u+.15,f+.6]];for(let e=0;e<mp;e+=1){let t=(e*.61803398875+.17)%1;if(t>=.72){let t=y[e%y.length];_[e*3]=t[0]+(r()*2-1)*1.45,_[e*3+1]=t[1]+r()*.45,_[e*3+2]=t[2]+(r()*2-1)*1.35}else{let t=r()*Math.PI*2,n=Math.sqrt(r())*11.8;_[e*3]=Math.cos(t)*n,_[e*3+1]=1+r()*3.2,_[e*3+2]=Math.sin(t)*n*.88}v[e*4]=r(),v[e*4+1]=.5+r()*.85,v[e*4+2]=.75+r()*.65,v[e*4+3]=t}let b={value:new S(0,0)},x=new s({vertexShader:cm,fragmentShader:lm,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uGlowWeights:b},transparent:!0,depthWrite:!1,blending:2,side:2}),C=fm(`CP_Night_Glow`,mp,n?hp:mp,_,v,x),w=new Float32Array(324),T=new Float32Array(432);for(let e=0;e<gp;e+=1){let t=e%3,n=e/3|0,i;if(t===0){i=r()*.32;let t=n%3!=0,a=t?l-1.05:l,o=t?f+.92:f;w[e*3]=a+(r()*2-1)*.85,w[e*3+1]=u+r()*.2,w[e*3+2]=o+(r()*2-1)*.68,T[e*4+2]=.85+r()*.65}else if(t===1)i=.36+r()*.28,w[e*3]=em+(r()*2-1)*.13,w[e*3+1]=tm+(r()*2-1)*.03,w[e*3+2]=nm+(r()*2-1)*.13,T[e*4+2]=.82+r()*.56;else{i=.68+r()*.3;let t=n*.61803398875%1*Math.PI*2+r()*.25,a=12.6+r()*4.2,o=10.8+r()*3.8;w[e*3]=Math.cos(t)*a,w[e*3+1]=.35+r()*1.05,w[e*3+2]=Math.sin(t)*o,T[e*4+2]=.9+r()*.6}T[e*4]=t===1?(n*.61803398875+.13)%1:r(),T[e*4+1]=.45+r()*.85,T[e*4+3]=i}let E={value:new I(.65,.15,.62)},D=new s({vertexShader:um,fragmentShader:dm,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uVaporWeights:E},transparent:!0,depthWrite:!1,blending:1,side:2});D.customProgramCacheKey=()=>`cp-vapor-v2`;let O=fm(`CP_Vapor_Mist`,gp,n?_p:gp,w,T,D);i.add(g,C,O);let k=.65,A=.62;return{group:i,update:function(e,n,r){let i=e>0?Math.min(e,.1):.016,a=t.uSeasonWeights.value,o=t.uEnvWeights.value,s=t.uWeather.value,c=t.uTimePhase.value,l=s.z,u=a.x+a.z+a.w;g.visible=Math.max(u,l>.04?l:0)>.004;let d=o.z,f=o.y,p=d>.05&&l<.5?am(.05,.24,d)*am(.5,.12,l)*(.42+.58*im(a.x+a.y+a.z*.6)):0,m=am(.04,.24,f+d)*am(.85,.22,l)*(.58+.42*a.w);b.value.set(p,m),C.visible=Math.max(p,m)>.004;let h=im(a.w+d*.8),_=r===`jp`?1.8:1,v=1+.8*h,y=Math.min(.62*Math.max(_,v)*(r===`jp`?1.15:1),1.95),x=1-Math.exp(-3.5*i);k+=(y-k)*x;let S=.62*a.x+.38*a.y+.64*a.z+.96*a.w,w=1+.3*im(f*.58+d*.52),T=r===`hq`?1.2:1,D=1-.55*am(.35,.95,l),j=Math.min(S*w*T*D,1.45);A+=(j-A)*x;let M=Math.abs(c-.24),N=Math.exp(-(M/.11*(M/.11)))*.85,P=am(.04,.65,l)*.9,F=d*.22,I=im(Math.max(N,P,F));E.value.set(k,I,A),O.visible=Math.max(k,I,A)>.004},setTier:function(e){g.count=e?pp:fp,C.count=e?hp:mp,O.count=e?_p:gp},dispose:function(){g.geometry.dispose(),h.dispose(),C.geometry.dispose(),x.dispose(),O.geometry.dispose(),D.dispose(),i.clear()}}}var mm=2/46,hm=19.5,gm=14,_m=45,eh=90,th=45,nh=1,rh=.25,ih=120;function ah(e,t){let n=Math.max(nh,t);return e<nh?nh:e>n?n:e}function oh(e){return Math.round(e*100)/100}function sh(e,t){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(nh,window.devicePixelRatio):nh,r=ah(Math.min(n,e),e),i=oh(r),a=16.67,o=0,s=0;function c(e){let n=oh(ah(e,r));Math.abs(n-i)<.01||(i=n,s=0,t(i))}return{sample:function(e,t){return t||!Number.isFinite(e)||e<=0||e>ih||(o+=1,s+=1,a+=(e-a)*mm,o<th)||(a>hm&&s>=_m&&i>nh?(c(i-rh),a=17):a<gm&&s>=eh&&i<r&&(c(i+rh),a=16)),i},setDprCap:function(e){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(nh,window.devicePixelRatio):nh;r=ah(Math.min(n,e),e),a=16.67,o=0,s=0;let c=oh(r);Math.abs(c-i)>=.01&&(i=c,t(i))},reset:function(){a=16.67,o=0,s=0},getCurrentDpr:function(){return i},getEmaMs:function(){return a}}}var ch=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong`,lh=`chillpark_hk_weather_v1`,uh=9e5,dh=72e5,fh=3500;function ph(e,t,n){return e<t?t:e>n?n:e}function mh(){try{let e=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,hour12:!1}).formatToParts(new Date),t=12,n=0;for(let r=0;r<e.length;r+=1){let i=e[r];if(i.type===`hour`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(t=e%24)}else if(i.type===`minute`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(n=e%60)}}return{hour:t,minute:n}}catch{let e=new Date;return{hour:(e.getUTCHours()+8)%24,minute:e.getUTCMinutes()}}}function hh(e,t){return e===0||e===1?{rainWeight:0,mistWeight:0,labelZh:`晴`,labelEn:`Clear`}:e===2||e===3?{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}:e===45||e===48?{rainWeight:0,mistWeight:.55,labelZh:`薄霧`,labelEn:`Mist`}:e>=51&&e<=57?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:e>=61&&e<=67||e>=80&&e<=82?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:e>=95&&e<=99?{rainWeight:1,mistWeight:.6,labelZh:`雷雨`,labelEn:`Storm`}:t>=2.5?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:t>0?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}}function gh(e){if(!e||typeof e!=`object`)return!1;let t=e;return typeof t.temperature_2m==`number`&&Number.isFinite(t.temperature_2m)&&typeof t.weather_code==`number`&&Number.isFinite(t.weather_code)&&typeof t.wind_speed_10m==`number`&&Number.isFinite(t.wind_speed_10m)&&typeof t.precipitation==`number`&&Number.isFinite(t.precipitation)&&(t.is_day===0||t.is_day===1)}function _h(e,t,n){let r=hh(e.weather_code,e.precipitation),i=Math.max(0,e.wind_speed_10m);return{source:t,tempC:Math.round(e.temperature_2m*10)/10,weatherCode:e.weather_code,windKmh:Math.round(i*10)/10,rainWeight:r.rainWeight,mistWeight:r.mistWeight,windNorm:ph(i/35,.1,1),isDay:e.is_day===1,labelZh:r.labelZh,labelEn:r.labelEn,updatedAt:n}}function eg(){try{if(typeof window>`u`||!window.localStorage)return null;let e=window.localStorage.getItem(lh);if(!e)return null;let t=JSON.parse(e);if(!t||typeof t!=`object`)return null;let n=t;return typeof n.fetchedAt!=`number`||!Number.isFinite(n.fetchedAt)||!gh(n.current)?null:{fetchedAt:n.fetchedAt,current:n.current}}catch{return null}}function tg(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(lh,JSON.stringify(e))}catch{}}function ng(){let{hour:e}=mh(),t=e>=6&&e<18;return{source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:e>=5&&e<=8?.2:.08,windNorm:ph(10/35,.1,1),isDay:t,labelZh:`香港實時`,labelEn:`HK Live`,updatedAt:Date.now()}}function rg(e){let t=!1,n=!1,r=null,i=null,a=null;function o(n){t||e(n)}function s(){i!==null&&(clearTimeout(i),i=null),r&&=(r.abort(),null)}async function c(){if(t)return ng();s();let e=new AbortController;r=e,i=setTimeout(()=>{e.abort()},fh);try{let t=await fetch(ch,{signal:e.signal,cache:`no-store`});if(!t.ok)throw Error(`non-ok`);let n=await t.json();if(!n||!gh(n.current))throw Error(`invalid-payload`);let r=Date.now();tg({fetchedAt:r,current:n.current});let i=_h(n.current,`live`,r);return o(i),i}catch{let e=eg(),t=e?Date.now()-e.fetchedAt:-1;if(e&&t>=0&&t<=dh){let t=_h(e.current,`cache`,e.fetchedAt);return o(t),t}let n=ng();return o(n),n}finally{r===e&&(i!==null&&(clearTimeout(i),i=null),r=null)}}return{start:function(){if(t||n)return;n=!0;let e=Date.now(),r=eg();if(r){let t=e-r.fetchedAt;t>=0&&t<uh?o(_h(r.current,`cache`,r.fetchedAt)):(t>=0&&t<=dh&&o(_h(r.current,`cache`,r.fetchedAt)),c())}else c();a=setInterval(()=>{t||typeof document<`u`&&document.hidden||c()},uh)},refresh:c,getFallbackSnapshot:function(){return ng()},dispose:function(){t||(t=!0,s(),a!==null&&(clearInterval(a),a=null))}}}var ig=new Set([`Mat_Metal_Silver`,`Mat_Brass_Warm`,`Mat_Miniature_Enamel`]),ag=new Set([`Screen_HQ_Left`,`Screen_HQ_Right`,`Prop_JP_OmikujiBox`,`Prop_HQ_EspressoCarafe`,`Prop_Pills_Sundial`,`Emissive_1TP_Signal`]);function og(e,t,n){let r=e;for(;r&&r!==t;){if(n.has(r.name)||r.name.startsWith(`Pivot_`))return!0;r=r.parent}return!1}function sg(e){return e===`Mat_Glass_LowIron`||e===`Mat_Water_Onsen`}function cg(e){return e.name.startsWith(`Mat_Emissive_`)?!0:e.emissive.r>.001||e.emissive.g>.001||e.emissive.b>.001}function lg(e,t){return t.name===`Mat_Foliage_Atlas`||e.name.startsWith(`Foliage_`)}function ug(e,t){let n=e;for(let e of Object.keys(n)){let r=n[e];typeof r==`object`&&r&&`isTexture`in r&&r.isTexture===!0&&t.add(r)}}function dg(e,t,n,r,i,a,o,s,c){let l=!1;return()=>{if(l)return;l=!0;let u=new Set,d=new Set,f=new Set([t,n]);e.traverse(e=>{if(!(e instanceof O))return;e.geometry&&u.add(e.geometry);let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e&&(d.add(e),ug(e,f));e.customDepthMaterial&&(d.add(e.customDepthMaterial),ug(e.customDepthMaterial,f))});for(let e of u)e.dispose();for(let e of f)e.dispose();for(let e of d)e.dispose();e.removeFromParent(),r.clear(),i.clear(),a.clear(),o.length=0,s.length=0,c.length=0}}async function fg(e,t,n){let r=e=>{n&&n(Math.max(0,Math.min(1,e)))};r(.02),await Y.ready,r(.06);let i=t===`ultra`?e.assets.desktopGlb:e.assets.mobileGlb,a=t===`ultra`?e.assets.desktopLightmap:e.assets.mobileLightmap,o=e.assets.waterNormal,s=new J;s.setMeshoptDecoder(Y);let l=new c,u=0,d=0,f=0,p=()=>{r(.06+u*.68+d*.18+f*.06)},[m,h,g]=await Promise.all([s.loadAsync(i,e=>{e.lengthComputable&&e.total>0&&(u=Math.min(1,e.loaded/e.total),p())}),l.loadAsync(a).then(e=>(d=1,p(),e)),l.loadAsync(o).then(e=>(f=1,p(),e))]);(function(e){e.channel=1,e.flipY=!1,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=V,e.magFilter=E,e.wrapS=L,e.wrapT=L,e.needsUpdate=!0})(h),function(e){e.wrapS=y,e.wrapT=y,e.colorSpace=``,e.generateMipmaps=!0,e.minFilter=V,e.magFilter=E,e.needsUpdate=!0}(g);let _=m.scene;_.name=`ChillPark_Island_Root`,_.updateMatrixWorld(!0);let v=new Set;for(let t of e.landmarks)for(let e of t.pivots)v.add(e.name);for(let t of e.ambientPivots)v.add(t.name);if(e.cutawayRoofs)for(let t of e.cutawayRoofs)v.add(t.name);let b=new Set(ag);for(let e of v)b.add(e);if(e.codexProps)for(let t of e.codexProps)t.nodeName&&b.add(t.nodeName);let x=e.materials,S=new Map,C=new Map,w=new Map,T=[],D=new Set,k=new Set;_.traverse(e=>{v.has(e.name)?(S.set(e.name,e),C.set(e.name,e)):b.has(e.name)?C.set(e.name,e):e.name.startsWith(`Pivot_`)&&!(e instanceof O)&&(S.set(e.name,e),C.set(e.name,e));let t=og(e,_,v);if(e!==_&&!t&&!b.has(e.name)&&(e.updateMatrix(),e.matrixAutoUpdate=!1),!(e instanceof O))return;let n=Array.isArray(e.material)?e.material:[e.material],r=!!e.geometry?.getAttribute(`uv1`),i=!!e.geometry?.attributes?.color;for(let t of n)t instanceof H&&(i&&!t.vertexColors&&(t.vertexColors=!0,t.needsUpdate=!0),cg(t)?(t.name&&w.set(t.name,t),e.name===`Emissive_1TP_Signal`&&w.set(`Emissive_1TP_Signal`,t),e.castShadow=!1,e.receiveShadow=!1):sg(t.name)?(t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,k.add(t),e.castShadow=!1,e.receiveShadow=t.name===`Mat_Water_Onsen`,e.renderOrder=t.name===`Mat_Water_Onsen`?1:2):lg(e,t)?(t.alphaTest=t.alphaTest>0?t.alphaTest:.45,t.side=2,T.push(e),e.castShadow=!e.name.includes(`Reeds`),e.receiveShadow=!0):t.name===`Mat_Miniature_Enamel`?(t.lightMap=null,t.aoMap=null,i&&(t.vertexColors=!0),t.needsUpdate=!0,e.castShadow=!0,e.receiveShadow=!0):(e.castShadow=!0,e.receiveShadow=!0,ig.has(t.name)||x?.[t.name]?.lightmapped===!1?(t.lightMap=null,t.aoMap=null):r&&(t.aoMap=null,D.add(t))))});let A=Array.from(D),j=Array.from(k),M={root:_,pivots:S,namedNodes:C,emissiveMaterials:w,foliageMeshes:T,lightmappedMaterials:A,glassMaterials:j,tierLoaded:t,dispose:dg(_,h,g,S,C,w,T,A,j)};return r(1),{world:M,lightmapTex:h,waterNormalTex:g}}var pg=new WeakSet,mg=`
uniform float uTime;
uniform vec4 uWeather;
uniform vec2 uWindDir;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`,hg=`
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
`,gg=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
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
`,_g=`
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
`,e_=`
if ( uWeather.y > 0.004 && vDeciduousMask > 0.45 && vCardSeed < uWeather.y * 0.78 ) {
  discard;
}
#include <alphatest_fragment>
`;function t_(e,t){let r=new P({depthPacking:n,map:e,alphaTest:.45,side:2});return r.vertexColors=!0,r.customProgramCacheKey=()=>`cp-foliage-depth-v1`,r.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${mg}
${e.vertexShader}`.replace(`#include <begin_vertex>`,hg),e.fragmentShader=`
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;

${e.fragmentShader}`.replace(`#include <alphatest_fragment>`,e_)},r.needsUpdate=!0,r}function n_(e,t,n){e.vertexColors=!0,e.alphaTest=.45,e.side=2,e.alphaToCoverage=!n,pg.has(e)||(pg.add(e),e.customProgramCacheKey=()=>`cp-foliage-v1`,e.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uSeasonWeights=t.uSeasonWeights,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${mg}
varying vec3 vFoliageWorldNormal;
${e.vertexShader}`.replace(`#include <begin_vertex>`,hg).replace(`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec3 cpFolWn = objectNormal;
#ifdef USE_INSTANCING
  cpFolWn = mat3( instanceMatrix ) * cpFolWn;
#endif
vFoliageWorldNormal = normalize( mat3( modelMatrix ) * cpFolWn );
`),e.fragmentShader=`${gg}
${e.fragmentShader}`.replace(`#include <color_fragment>`,_g).replace(`#include <alphatest_fragment>`,e_)},e.needsUpdate=!0)}function r_(e,t,n){let r=new Map;for(let i=0;i<e.length;i++){let a=e[i],o=Array.isArray(a.material)?a.material:[a.material],s=null;for(let e=0;e<o.length;e++){let r=o[e];r instanceof H&&(n_(r,t,n),s===null&&r.map&&(s=r.map))}let c=r.get(s);c||(c=t_(s,t),r.set(s,c)),a.customDepthMaterial=c}}var i_=new WeakSet,a_=`
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,o_=`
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
`,s_=`
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec4 uMeltZones[ 6 ];
uniform float uBakedAOStrength;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,c_=`
float cpBakedAo = 1.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec3 cpLm = texture2D( lightMap, vLightMapUv ).rgb;
    cpBakedAo = mix( 1.0, cpLm.r, uBakedAOStrength );
    vec3 cpDayIrr = cpLm.g * uDaySkyTint * uEnvWeights.x * 2.35;
    vec3 cpWarmIrr = cpLm.b * uNightWarmTint * ( uEnvWeights.y + uEnvWeights.w ) * 3.35;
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
`,l_=`
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  reflectedLight.indirectDiffuse *= cpBakedAo;
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float cpDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( cpDotNV, cpBakedAo, material.roughness );
  #endif
#endif
`,u_=`
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,d_=`
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
#include <opaque_fragment>
`;function f_(e,t,n){if(e.aoMap=null,e.lightMap=t,e.lightMapIntensity=1,i_.has(e))return;i_.add(e);let r=e.name===`Mat_Basalt_Plinth`||e.name===`Mat_Basalt_Paver`,i=r?`cp-terrain-v1`:`cp-arch-v1`,a=function(e){return`
#include <color_fragment>
float cpSnowMask = 0.0;
float cpWetMask = 0.0;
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
if ( uWeather.z > 0.004 ) {
  float cpUpWet = smoothstep( 0.22, 0.85, vCpWorldNormal.y );
  cpWetMask = clamp( cpUpWet * uWeather.z * ( 1.0 - cpSnowMask ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, ${e?`0.68`:`0.84`}, cpWetMask );
}
`}(r),o=function(e){return`
#include <roughnessmap_fragment>
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uWeather.z > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, ${e?`0.24`:`0.36`}, cpWetMask );
}
`}(r);e.customProgramCacheKey=()=>i,e.onBeforeCompile=e=>{e.uniforms.uDaySkyTint=n.uDaySkyTint,e.uniforms.uNightWarmTint=n.uNightWarmTint,e.uniforms.uEnvWeights=n.uEnvWeights,e.uniforms.uWeather=n.uWeather,e.uniforms.uMeltZones=n.uMeltZones,e.uniforms.uBakedAOStrength=n.uBakedAOStrength,e.vertexShader=`${a_}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,o_),e.fragmentShader=`${s_}
${e.fragmentShader}`.replace(`#include <color_fragment>`,a).replace(`#include <roughnessmap_fragment>`,o).replace(`#include <lights_fragment_maps>`,c_).replace(`#include <aomap_fragment>`,l_)},e.needsUpdate=!0}function p_(e,t){e.transparent=!0,e.depthWrite=!1,e.side=2,e.forceSinglePass=!0,e.aoMap=null,e.name===`Mat_Glass_LowIron`?(e.roughness=.05,e.metalness=.04,e.opacity=.16):e.name===`Mat_Water_Onsen`&&(e.roughness=.09,e.metalness=.04,e.opacity=.82),i_.has(e)||(i_.add(e),e.customProgramCacheKey=()=>`cp-glass-v1`,e.onBeforeCompile=e=>{e.uniforms.uSkyMid=t.uSkyMid,e.uniforms.uHorizonColor=t.uHorizonColor,e.uniforms.uWaterIrradiance=t.uWaterIrradiance,e.vertexShader=`${a_}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,o_),e.fragmentShader=`${u_}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,d_)},e.needsUpdate=!0)}function m_(e,t,n,r){t.channel=1,t.flipY=!1,t.colorSpace=``;for(let r=0;r<e.lightmappedMaterials.length;r++)f_(e.lightmappedMaterials[r],t,n);r_(e.foliageMeshes,n,r);for(let t=0;t<e.glassMaterials.length;t++)p_(e.glassMaterials[t],n)}var h_=`
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,g_=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec4 uEnvWeights;

varying vec3 vLocalDir;

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = smoothstep(0.26, 0.02, dist) * present;
  float twinkle = 0.72 + 0.28 * sin(uTime * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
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

  // 3-stop architectural diurnal atmospheric gradient
  float midBlend = smoothstep(0.02, 0.28, elev);
  float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
  vec3 sky = mix(uHorizonColor, uSkyMid, midBlend);
  sky = mix(sky, uSkyZenith, zenithBlend);

  // Subtle horizon atmospheric scattering veil
  float horizonBand = exp(-max(dir.y, 0.0) * 9.5);
  sky = mix(sky, uHorizonColor, horizonBand * 0.42);

  // Solar Mie aureole + disc
  vec3 sunD = normalize(uSunDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float sunVis = smoothstep(-0.14, 0.08, sunD.y);
  float aboveHorizon = smoothstep(0.02, 0.14, dir.y);
  float sunMie = pow(sunDot, 7.0) * 0.22 + pow(sunDot, 42.0) * 0.52;
  float sunDisc = smoothstep(0.9986, 0.9995, sunDot) * smoothstep(-0.01, 0.07, sunD.y) * 1.4;
  sky += uSunGlowColor * (sunMie * sunVis + sunDisc) * aboveHorizon;

  // Lunar halo + crisp moon disc at twilight & night
  vec3 moonD = normalize(uMoonDir);
  float moonDot = max(dot(dir, moonD), 0.0);
  float moonVis = smoothstep(-0.04, 0.14, moonD.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  float moonHalo = pow(moonDot, 16.0) * 0.16 + pow(moonDot, 140.0) * 0.38;
  float moonDisc = smoothstep(0.9991, 0.9996, moonDot) * 0.95;
  sky += vec3(0.68, 0.80, 0.98) * (moonHalo + moonDisc) * moonVis * aboveHorizon;

  // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
  if (uEnvWeights.z > 0.004) {
    float starMask = smoothstep(0.05, 0.32, dir.y) * uEnvWeights.z;
    float moonClear = 1.0 - smoothstep(0.994, 0.999, moonDot);

    vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
    float bandDist = abs(dot(dir, galNormal));
    float band = exp(-pow(bandDist, 1.55) * 9.5);
    float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
    float darkRift = 1.0 - 0.52 * exp(-pow(bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0), 2.0));
    vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

    vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65);
    float galBoost = 1.0 + band * 0.65;
    sky += (milkyWay + stars * galBoost * moonClear) * starMask;
  }

  // Exact horizon clamp for dir.y <= 0.02 matching Ocean outer skirt seamlessly
  float clampMask = smoothstep(0.02, 0.085, dir.y);
  sky = mix(uHorizonColor, sky, clampMask);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function __(e){let n=new t(280,32,16),r=new s({name:`Mat_SkyDome`,side:1,depthWrite:!1,fog:!1,uniforms:{uTime:e.uTime,uSunDir:e.uSunDir,uMoonDir:e.uMoonDir,uSkyZenith:e.uSkyZenith,uSkyMid:e.uSkyMid,uHorizonColor:e.uHorizonColor,uSunGlowColor:e.uSunGlowColor,uEnvWeights:e.uEnvWeights},vertexShader:h_,fragmentShader:g_});r.customProgramCacheKey=()=>`cp-sky-v1`;let i=new O(n,r);return i.name=`Sky_Dome`,i.frustumCulled=!1,i.renderOrder=-10,i.castShadow=!1,i.receiveShadow=!1,i}var e1=`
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
  float eastCove = sdEllipse(p, vec2(2.95, 10.05), vec2(2.25, 2.05));
  float westCove = sdEllipse(p, vec2(-2.95, 10.05), vec2(2.05, 1.90));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(0.0, 9.85), vec2(1.50, 1.60));
  d = smin(d, jettyCore, 0.25);

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + 0.18;
}
`,t1=`
uniform float uTime;
uniform vec4 uWeather;
${e1}

varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = sdIsland(wp.xz);
  float shoreDamp = smoothstep(0.0, 3.6, max(d, 0.0));
  float farDamp = 1.0 - smoothstep(55.0, 195.0, length(wp.xz));
  float swellAmp = (0.036 + 0.022 * clamp(uWeather.w, 0.0, 2.0)) * shoreDamp * farDamp;

  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y += (w1 * 0.62 + w2 * 0.38) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,n1=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform float uNormalStrength;
uniform vec3 uShallowWaterColor;
uniform vec3 uDeepWaterColor;
uniform sampler2D uWaterNormalMap;
${e1}

varying vec3 vWorldPos;

vec3 evalSkyReflection(vec3 reflDir) {
  float h = clamp(reflDir.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.30, h));
  sky = mix(sky, uSkyZenith, pow(smoothstep(0.16, 0.90, h), 0.78));
  float sunDot = max(dot(reflDir, normalize(uSunDir)), 0.0);
  float sunVis = smoothstep(-0.12, 0.08, uSunDir.y);
  sky += uSunGlowColor * pow(sunDot, 12.0) * 0.45 * sunVis;
  return sky;
}

void main() {
  vec2 p = vWorldPos.xz;
  float distXZ = length(p);
  float d = sdIsland(p);

  // Dual scrolling tangent-space normal maps at prime-ratio scales & speeds
  vec2 uv1 = p * 0.095 + uTime * vec2(0.022, 0.015);
  vec2 uv2 = p * 0.165 - uTime * vec2(0.017, 0.026);
  vec3 n1 = texture(uWaterNormalMap, uv1).xyz * 2.0 - 1.0;
  vec3 n2 = texture(uWaterNormalMap, uv2).xyz * 2.0 - 1.0;

  float farMask = smoothstep(28.0, 145.0, distXZ);
  float nStrength = uNormalStrength * mix(1.0, 0.22, farMask);
  vec3 N = normalize(vec3((n1.x + n2.x) * nStrength, 1.0, (n1.y + n2.y) * nStrength));

  // Beer-Lambert coastal jade/teal -> pelagic Prussian navy absorption
  float openDist = max(d, 0.0);
  float depth = openDist * 0.42 + smoothstep(0.0, 12.0, openDist) * 3.5;
  vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);
  vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * uWaterIrradiance;

  // Subtle sunlit shallow caustic shimmer hugging volcanic coves
  float caustic = smoothstep(0.32, 0.92, 0.5 + 0.5 * sin(n1.x * 7.5 + n2.y * 6.5 - uTime * 1.4));
  bodyCol += uShallowWaterColor * (caustic * smoothstep(4.2, 0.2, openDist) * 0.14 * uWaterIrradiance);

  // Warm 2450K coastal bounce shimmer at twilight & midnight near island harbor
  float islandGlow = smoothstep(11.0, 0.2, openDist) * clamp(uEnvWeights.y, 0.0, 1.5);
  float shimmer = 0.55 + 0.45 * abs(n1.x + n2.y);
  bodyCol += uNightWarmTint * (islandGlow * shimmer * 0.045);

  // Schlick Fresnel sky reflection + crisp sun/moon specular glitter
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NoV = max(dot(N, V), 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);
  vec3 reflCol = evalSkyReflection(reflect(-V, N));

  vec3 Lsun = normalize(uSunDir);
  float sunSpecVis = smoothstep(-0.08, 0.12, Lsun.y);
  vec3 Hsun = normalize(Lsun + V);
  float sunGlitter = pow(max(dot(N, Hsun), 0.0), 220.0) * 2.1 + pow(max(dot(N, Hsun), 0.0), 36.0) * 0.14;

  vec3 Lmoon = normalize(uMoonDir);
  float moonSpecVis = smoothstep(0.02, 0.22, Lmoon.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  vec3 Hmoon = normalize(Lmoon + V);
  float moonGlitter = pow(max(dot(N, Hmoon), 0.0), 170.0) * 0.72;

  vec3 col = mix(bodyCol, reflCol, clamp(F * 0.92, 0.0, 0.94));
  col += uSunGlowColor * (sunGlitter * sunSpecVis) + vec3(0.68, 0.82, 1.0) * (moonGlitter * moonSpecVis);

  // Organic lacy shoreline foam (normal-warped breakup, zero cartoon concentric rings)
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float warpedDist = max(openDist + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = smoothstep(0.46, 0.0, warpedDist) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * smoothstep(1.95, 0.12, openDist) * lacyNoise * 0.38;
  float foam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance;
  col = mix(col, foamTint, foam * 0.44);

  // Zero-seam radial fade into uHorizonColor before AgX tone mapping & sRGB encode
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, uHorizonColor, horizonFade);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,r1=[4,7.5,10,11.4,12.6,13.8,15,16.4,18,20,22.5,25.5,29,34,45,64,96,142,196,250];function i1(e=72){let t=r1.length,n=1+t*e,r=new Float32Array(n*3),i=new Float32Array(n*3),a=new Float32Array(n*2);r[0]=0,r[1]=0,r[2]=0,i[0]=0,i[1]=1,i[2]=0,a[0]=.5,a[1]=.5;let o=r1[t-1],s=1;for(let n=0;n<t;n++){let t=r1[n];for(let n=0;n<e;n++){let c=n/e*Math.PI*2,l=Math.cos(c)*t,u=Math.sin(c)*t;r[s*3]=l,r[s*3+1]=0,r[s*3+2]=u,i[s*3]=0,i[s*3+1]=1,i[s*3+2]=0,a[s*2]=.5+l/(2*o),a[s*2+1]=.5+u/(2*o),s++}}let c=[];for(let t=0;t<e;t++){let n=1+t,r=1+(t+1)%e;c.push(0,r,n)}for(let n=0;n<t-1;n++){let t=1+n*e,r=1+(n+1)*e;for(let n=0;n<e;n++){let i=(n+1)%e,a=t+n,o=t+i,s=r+n,l=r+i;c.push(a,o,s,o,l,s)}}let l=new j;return l.setAttribute(`position`,new C(r,3)),l.setAttribute(`normal`,new C(i,3)),l.setAttribute(`uv`,new C(a,2)),l.setIndex(c),l.computeBoundingSphere(),l}function a1(e,t,n){n.wrapS=y,n.wrapT=y,n.colorSpace=``;let r=e.island.sdfLobes,i=r[0]??{cx:0,cz:0,rx:13,rz:11,sminK:2.2},a=r[1]??{cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},o=r[2]??{cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8},c=i1(72),l=new s({name:`Mat_Ocean_Water`,transparent:!1,depthWrite:!0,fog:!1,uniforms:{uTime:t.uTime,uSunDir:t.uSunDir,uMoonDir:t.uMoonDir,uSkyZenith:t.uSkyZenith,uSkyMid:t.uSkyMid,uHorizonColor:t.uHorizonColor,uSunGlowColor:t.uSunGlowColor,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uWeather:t.uWeather,uWaterIrradiance:t.uWaterIrradiance,uNormalStrength:t.uNormalStrength,uShallowWaterColor:t.uShallowWaterColor,uDeepWaterColor:t.uDeepWaterColor,uWaterNormalMap:{value:n},uSdfLobe0:{value:new B(i.cx,i.cz,i.rx,i.rz)},uSdfLobe1:{value:new B(a.cx,a.cz,a.rx,a.rz)},uSdfLobe2:{value:new B(o.cx,o.cz,o.rx,o.rz)},uSdfSmoothK:{value:new I(i.sminK,a.sminK,o.sminK)}},vertexShader:t1,fragmentShader:n1});l.customProgramCacheKey=()=>`cp-water-v1`;let u=new O(c,l);return u.name=`Ocean_Water`,u.position.y=e.island.seaLevelY,u.frustumCulled=!1,u.castShadow=!1,u.receiveShadow=!1,u}var o1=`chillpark_home_prefs_v1`,s1=`chillpark_codex_v2`,c1=.86,l1=.001,u1=Array.isArray(X.codexProps)?X.codexProps.map(e=>e.id):[],d1=new Set(u1),f1=u1.length,p1=[null,`hq`,`jp`,`ielts8`,`1takepass`,`workout`,`pillsreminder`],m1={hq:1,jp:2,ielts8:3,"1takepass":4,workout:5,pillsreminder:6};function h1(e){let t=(e%1+1)%1;return t===0?0:t}function g1(e){return e===0||e===1||e===2||e===3}function _1(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&g1(t)?t:null}function e0(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=6?t:null}function t0(e){return e===`1`||e===`true`?!0:e===`0`||e===`false`?!1:null}function n0(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=f1?t:null}function r0(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r=0;r<e.length;r+=1){let i=e[r];typeof i==`string`&&d1.has(i)&&!t.has(i)&&(t.add(i),n.push(i))}return n}function i0(){try{if(typeof window>`u`||!window.localStorage)return[];let e=window.localStorage.getItem(s1);if(!e)return[];let t=JSON.parse(e);if(Array.isArray(t))return r0(t);if(t&&typeof t==`object`){let e=t;if(Array.isArray(e.found))return r0(e.found);if(Array.isArray(e.discoveredIds))return r0(e.discoveredIds)}return[]}catch{return[]}}function a0(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(s1,JSON.stringify({v:2,found:e,celebrated:f1>0&&e.length>=f1,updatedAt:Date.now()}))}catch{}}function o0(){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.removeItem(s1)}catch{}}function s0(){try{if(typeof window>`u`||!window.localStorage)return{};let e=window.localStorage.getItem(o1);if(!e)return{};let t=JSON.parse(e);if(!t||typeof t!=`object`)return{};let n={};return(t.lang===`zh`||t.lang===`en`)&&(n.lang=t.lang),(t.quality===`eco`||t.quality===`ultra`)&&(n.quality=t.quality),g1(t.targetSeason)&&(n.targetSeason=t.targetSeason),n}catch{return{}}}function c0(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(o1,JSON.stringify(e))}catch{}}function l0(){if(typeof window>`u`||!window.location)return{quality:null,lang:null,timePhase:null,season:null,station:null,cutaway:null,cinemaTour:null,codexCount:null};let e=new URLSearchParams(window.location.search),t=e.get(`quality`),n=e.get(`lang`),r=e.get(`time`),i=r!==null&&r!==``?Number(r):NaN;return{quality:t===`eco`||t===`ultra`?t:null,lang:n===`zh`||n===`en`?n:null,timePhase:Number.isFinite(i)?h1(i):null,season:_1(e.get(`season`)),station:e0(e.get(`station`)),cutaway:t0(e.get(`cutaway`)),cinemaTour:t0(e.get(`tour`)),codexCount:n0(e.get(`codex`))}}function u0(e,t){return e===t||e.source===t.source&&e.tempC===t.tempC&&e.weatherCode===t.weatherCode&&e.windKmh===t.windKmh&&e.rainWeight===t.rainWeight&&e.mistWeight===t.mistWeight&&e.windNorm===t.windNorm&&e.isDay===t.isDay&&e.labelZh===t.labelZh&&e.labelEn===t.labelEn&&e.updatedAt===t.updatedAt}function d0(e,t){let n=s0(),r=l0(),i={...n},a=r.season??n.targetSeason??0,o=r.station??0,s=p1[o]??null,c=r.codexCount===null?i0():u1.slice(0,r.codexCount),l=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,u={ready:!1,mode:`boot`,station:o,focusedLandmark:s,lang:r.lang??n.lang??`zh`,quality:r.quality??n.quality??e,isMobileViewport:typeof window<`u`&&window.innerWidth<768,timePhase:r.timePhase??c1,season:a,targetSeason:a,weatherSyncEnabled:!0,weather:t,audioState:`idle`,mechanicPulseCount:{hq:0,jp:0,ielts8:0,"1takepass":0,workout:0,pillsreminder:0},reducedMotion:l?l.matches:!1,cutaway:r.cutaway??!1,cinemaTour:r.cinemaTour??!1,discoveredIds:c,activeCodexId:null,musicMood:null,fireworksActive:!1},d=new Set;function f(e){let t=u;u=e;for(let e of d)e(u,t)}return l&&typeof l.addEventListener==`function`&&l.addEventListener(`change`,e=>{if(u.reducedMotion===e.matches)return;let t=e.matches?u.targetSeason:u.season;f({...u,reducedMotion:e.matches,season:t})}),{getState:()=>u,subscribe(e){return d.add(e),()=>{d.delete(e)}},setReady(e){if(u.ready===e)return;let t=e&&u.mode===`boot`?u.focusedLandmark===null?`overview`:`focus`:u.mode;f({...u,ready:e,mode:t})},setMode(e){if(e===`overview`){if(u.mode===`overview`&&u.station===0&&u.focusedLandmark===null)return;f({...u,mode:`overview`,station:0,focusedLandmark:null})}else u.mode!==e&&f({...u,mode:e})},setStation(e,t=!1){let n=Math.max(0,Math.min(6,Math.round(e))),r=n>0&&t?p1[n]:null,i=u.mode===`boot`?`boot`:n===0?`overview`:t?`focus`:`rail_scrub`;(u.station!==n||u.focusedLandmark!==r||u.mode!==i)&&f({...u,station:n,focusedLandmark:r,mode:i})},focusLandmark(e){let t=e===null?0:m1[e],n=u.mode===`boot`?`boot`:e===null?`overview`:`focus`;(u.focusedLandmark!==e||u.station!==t||u.mode!==n)&&f({...u,focusedLandmark:e,station:t,mode:n})},triggerMechanic(e){f({...u,mechanicPulseCount:{...u.mechanicPulseCount,[e]:u.mechanicPulseCount[e]+1}})},setLang(e){u.lang!==e&&(i.lang=e,c0(i),f({...u,lang:e}))},setQuality(e){u.quality!==e&&(i.quality=e,c0(i),f({...u,quality:e}))},setMobileViewport(e){u.isMobileViewport!==e&&f({...u,isMobileViewport:e})},setTimePhase(e){if(!Number.isFinite(e))return;let t=h1(e);Math.abs(t-u.timePhase)<1e-6||f({...u,timePhase:t})},setSeasonTarget(e){let t=u.reducedMotion?e:u.season,n=u.targetSeason!==e;(n||u.season!==t)&&(n&&(i.targetSeason=e,c0(i)),f({...u,targetSeason:e,season:t}))},stepSeasonContinuous(e){let t=(u.season%4+4)%4,n=u.targetSeason,r=(n-t+6)%4-2;if(r<=-2+1e-9&&(r=2),Math.abs(r)<l1){u.season!==n&&f({...u,season:n});return}if(u.reducedMotion){f({...u,season:n});return}if(!Number.isFinite(e)||e<=0)return;let i=r*(1-Math.exp(-3.6*(e>.1?.1:e))),a=Math.abs(r-i)<l1?n:((t+i)%4+4)%4;a!==u.season&&f({...u,season:a})},setWeatherSyncEnabled(e){u.weatherSyncEnabled!==e&&f({...u,weatherSyncEnabled:e})},setWeather(e){u0(u.weather,e)||f({...u,weather:e})},setAudioState(e){u.audioState!==e&&f({...u,audioState:e})},setCutaway(e){let t=!!e;!!u.cutaway!==t&&f({...u,cutaway:t})},toggleCutaway(){let e=!u.cutaway;return f({...u,cutaway:e}),e},setCinemaTour(e){let t=!!e;!!u.cinemaTour!==t&&f({...u,cinemaTour:t})},toggleCinemaTour(){let e=!u.cinemaTour;return f({...u,cinemaTour:e}),e},discoverCodex(e){let t=u.discoveredIds??[];if(!d1.has(e)||t.includes(e))return{isNew:!1,completedNow:!1,total:t.length};let n=t.length,r=[...t,e],i=r.length,a=f1>0&&n===f1-1&&i===f1;return a0(r),f({...u,discoveredIds:r}),{isNew:!0,completedNow:a,total:i}},resetCodex(){o0(),(u.discoveredIds??[]).length!==0&&f({...u,discoveredIds:[]})},setActiveCodex(e){let t=e!==null&&d1.has(e)?e:null;(u.activeCodexId??null)!==t&&f({...u,activeCodexId:t})},setMusicMood(e){let t=e!==null&&(e===`hearth`||e===`rain`||e===`lofi`)?e:null;(u.musicMood??null)!==t&&f({...u,musicMood:t})},setFireworksActive(e){let t=!!e;!!u.fireworksActive!==t&&f({...u,fireworksActive:t})}}}var f0=`http://www.w3.org/2000/svg`,p0=64,m0=.45,h0=.22;function g0(e){let t=document.createElementNS(f0,`svg`);t.setAttribute(`class`,`hud-icon`),t.setAttribute(`viewBox`,`0 0 16 16`),t.setAttribute(`aria-hidden`,`true`);for(let n=0;n<e.length;n+=1){let r=document.createElementNS(f0,`path`);r.setAttribute(`d`,e[n]),t.appendChild(r)}return t}function _0(e,t,n){let r=new Map;for(let e=0;e<t.landmarks.length;e+=1){let n=t.landmarks[e];r.set(n.id,n)}let i=document.createElement(`div`);i.className=`mobile-sheet-backdrop`,i.setAttribute(`aria-hidden`,`true`);let a=document.createElement(`aside`);a.className=`portal-sheet`,a.setAttribute(`data-portal-sheet`,``),a.setAttribute(`role`,`region`),a.setAttribute(`aria-modal`,`false`),a.setAttribute(`aria-hidden`,`true`),a.setAttribute(`aria-labelledby`,`portal-sheet-title`),a.tabIndex=-1;let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`sheet-drag-pill`,o.appendChild(s);let c=document.createElement(`div`);c.className=`portal-body portal-sheet-body`;let l=document.createElement(`div`);l.className=`portal-header`;let u=document.createElement(`div`);u.className=`portal-title-group`;let d=document.createElement(`h2`);d.className=`portal-title`,d.id=`portal-sheet-title`;let f=document.createElement(`span`);f.className=`portal-route tnum`,u.append(d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`portal-close`,p.setAttribute(`data-sheet-close`,``),p.appendChild(g0([`M4 4L12 12`,`M12 4L4 12`])),l.append(u,p);let m=document.createElement(`p`);m.className=`portal-summary`;let h=document.createElement(`div`);h.className=`portal-actions`;let g=document.createElement(`button`);g.type=`button`,g.className=`portal-replay`,g.setAttribute(`data-replay-mechanic`,``),g.appendChild(g0([`M13 8a5 5 0 1 1-1.4-3.46`,`M13 3v3.5H9.5`]));let _=document.createElement(`span`);g.appendChild(_);let v=document.createElement(`div`);v.className=`portal-micro`,v.setAttribute(`data-portal-micro`,``);let y=document.createElement(`a`);y.className=`portal-cta`,y.setAttribute(`data-portal-cta`,``),y.href=`/`;let b=document.createElement(`span`);y.append(b,g0([`M4.5 11.5L11.5 4.5`,`M6 4.5H11.5V10`])),h.append(g,v,y),c.append(l,m,h),a.append(o,c),e.append(i,a);let x=null,S=null,C=!1,w=null,T=!1,E=null,D=0,O=0,k=0,A=0,j=0;function M(){A=0,j=0,a.classList.remove(`is-dragging`),a.style.setProperty(`--dy`,`0px`)}function N(){C&&n.onClose()}function P(){C&&n.onClose()}function F(){x!==null&&n.onReplayMechanic(x)}function I(e){if(C&&E===null&&(e.button===0||e.pointerType!==`mouse`)){E=e.pointerId,D=e.clientY,O=e.clientY,k=e.timeStamp,A=0,j=0,a.classList.add(`is-dragging`);try{o.setPointerCapture(e.pointerId)}catch{}}}function L(e){if(E===null||e.pointerId!==E)return;let t=e.clientY-D,n=Math.max(1,e.timeStamp-k);j=(e.clientY-O)/n,O=e.clientY,k=e.timeStamp,A=t<0?t*h0:t,a.style.setProperty(`--dy`,`${A.toFixed(1)}px`)}function R(e,t){if(E===null||e.pointerId!==E)return;let r=E;E=null;try{o.hasPointerCapture(r)&&o.releasePointerCapture(r)}catch{}let i=!t&&(A>p0||j>m0);M(),i&&C&&n.onClose()}function z(e){R(e,!1)}function B(e){R(e,!0)}function V(e){if(!C||e.key!==`Tab`)return;let t=a.querySelectorAll(`button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])`),n=[];for(let e=0;e<t.length;e+=1)t[e].offsetParent!==null&&n.push(t[e]);if(n.length===0)return;let r=n[0],i=n[n.length-1],o=document.activeElement;e.shiftKey&&(o===r||o===a)?(e.preventDefault(),i.focus()):!e.shiftKey&&o===i&&(e.preventDefault(),r.focus())}return i.addEventListener(`click`,N),p.addEventListener(`click`,P),g.addEventListener(`click`,F),o.addEventListener(`pointerdown`,I),o.addEventListener(`pointermove`,L),o.addEventListener(`pointerup`,z),o.addEventListener(`pointercancel`,B),a.addEventListener(`keydown`,V),{sync:function(e,t){if(T||e===x&&t===S)return;let s=sr(t),l=e!==null&&r.has(e),u=t!==S,h=e!==x;if(u&&(p.setAttribute(`aria-label`,s.portal.close),_.textContent=s.portal.replayMechanic,a.setAttribute(`aria-label`,s.aria.portalRegion),o.setAttribute(`title`,s.portal.dragToClose)),l&&e!==null&&(h||u)){let n=r.get(e);if(n){let e=n.copy[t];d.textContent=e.title,f.textContent=n.route,m.textContent=e.summary,_.textContent=e.mechanicLabel||s.portal.replayMechanic,g.setAttribute(`title`,e.mechanicLabel),g.setAttribute(`aria-label`,`${s.portal.replayMechanic}${t===`zh`?`：`:`: `}${e.mechanicLabel}`),y.setAttribute(`href`,n.route),b.textContent=e.cta.replace(/\s*[↗→]\s*$/u,``).trim()}}let D=C?x:null,O=l?e:null;if(l!==C){if(C=l,l){let e=document.activeElement;w=e instanceof HTMLElement&&!a.contains(e)?e:null,M(),c.scrollTop=0,i.classList.add(`is-open`),a.classList.add(`is-open`),a.setAttribute(`aria-hidden`,`false`),queueMicrotask(()=>{!T&&C&&a.focus({preventScroll:!0})})}else{E=null,M(),i.classList.remove(`is-open`),a.classList.remove(`is-open`),a.setAttribute(`aria-hidden`,`true`);let e=w;w=null,e&&e.isConnected&&e.focus({preventScroll:!0})}}else l&&h&&(c.scrollTop=0);x=e,S=t,n.onLandmarkChange&&(O!==D||O!==null&&u)&&n.onLandmarkChange(O,v,t)},getMicroSlot:function(){return v},dispose:function(){T||(T=!0,C&&n.onLandmarkChange&&n.onLandmarkChange(null,v,S??`zh`),i.removeEventListener(`click`,N),p.removeEventListener(`click`,P),g.removeEventListener(`click`,F),o.removeEventListener(`pointerdown`,I),o.removeEventListener(`pointermove`,L),o.removeEventListener(`pointerup`,z),o.removeEventListener(`pointercancel`,B),a.removeEventListener(`keydown`,V),i.remove(),a.remove())}}}var ev=`http://www.w3.org/2000/svg`,tv=[0,1,2,3],nv=2600;function rv(e,t,n,r){let i=sr(e)[t];return typeof i==`string`&&i.length>0?i:e===`zh`?n:r}function iv(e,t=``){let n=document.createElementNS(ev,`svg`);n.setAttribute(`class`,t?`hud-icon ${t}`:`hud-icon`),n.setAttribute(`viewBox`,`0 0 16 16`),n.setAttribute(`aria-hidden`,`true`);for(let t=0;t<e.length;t+=1){let r=document.createElementNS(ev,`path`);r.setAttribute(`d`,e[t]),n.appendChild(r)}return n}function av(e){return Number.isFinite(e)?e<0?0:e>.99?.99:e:.86}function ov(e,t,n){e.replaceChildren();let r=document.createElement(`header`);r.className=`hud-topbar`;let i=document.createElement(`div`);i.className=`hud-brand-pill`;let a=document.createElement(`button`);a.type=`button`,a.className=`hud-brand-btn`,a.append(iv([`M2 12.5H14`,`M3.5 11L6 8.5H10.5L12.5 11`,`M6.5 8.5V4H8.5V8.5`,`M8.5 6.5H12`]));let o=document.createElement(`span`);o.className=`hud-brand-name`,o.textContent=`ChillPark`;let s=document.createElement(`span`);s.className=`hud-brand-sub`,a.append(o,s);let c=document.createElement(`span`);c.className=`hud-divider`,c.setAttribute(`aria-hidden`,`true`);let l=document.createElement(`div`);l.className=`hud-weather-badge`,l.setAttribute(`data-live`,`false`);let u=document.createElement(`span`);u.className=`hud-weather-dot`,u.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hud-weather-text tnum`,l.append(u,d),i.append(a,c,l);let f=document.createElement(`div`);f.className=`hud-utility-pill`;let p=document.createElement(`button`);p.id=`hud-codex-btn`,p.type=`button`,p.className=`hud-util-btn hud-codex-btn`,p.setAttribute(`aria-haspopup`,`dialog`);let m=document.createElement(`span`);m.className=`hud-codex-label`;let h=document.createTextNode(` `),g=document.createElement(`span`);g.className=`hud-codex-count tnum`,g.textContent=`0/${t.codexProps?.length||16}`,p.append(m,h,g);let _=document.createElement(`button`);_.id=`hud-tools-btn`,_.type=`button`,_.className=`hud-util-btn hud-tools-btn`,_.setAttribute(`aria-haspopup`,`menu`),_.setAttribute(`aria-expanded`,`false`),_.setAttribute(`aria-controls`,`hud-tools-popover`);let v=document.createElement(`span`);v.className=`hud-tools-label`;let y=iv([`M4.5 6.2L8 9.8L11.5 6.2`],`hud-tools-chevron`);_.append(v,y);let b=document.createElement(`button`);b.type=`button`,b.className=`hud-util-btn`,b.setAttribute(`data-quality-toggle`,``),b.setAttribute(`aria-pressed`,`false`),b.appendChild(iv([`M8 2.2L13.2 5.2L8 8.2L2.8 5.2Z`,`M2.8 8.2L8 11.2L13.2 8.2`,`M2.8 11L8 14L13.2 11`],`hud-quality-icon`));let x=document.createElement(`span`);b.appendChild(x);let S=document.createElement(`button`);S.type=`button`,S.className=`hud-util-btn hud-audio-btn`,S.setAttribute(`data-audio-toggle`,``),S.setAttribute(`aria-pressed`,`false`),S.setAttribute(`data-audio-state`,`idle`),S.append(iv([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 5.6A3.2 3.2 0 0 1 11.2 10.4`,`M12.9 3.8A5.6 5.6 0 0 1 12.9 12.2`],`hud-audio-icon-on`),iv([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 6.2L14 9`,`M14 6.2L11.2 9`],`hud-audio-icon-off`));let C=document.createElement(`span`);C.className=`hud-audio-label`,S.appendChild(C);let w=document.createElement(`button`);w.type=`button`,w.className=`hud-util-btn`,w.setAttribute(`data-lang-toggle`,``);let T=document.createElement(`span`);T.className=`hud-lang-seg`;let E=document.createElement(`span`);E.className=`hud-lang-code`,E.textContent=`繁`;let D=document.createElement(`span`);D.className=`hud-lang-sep`,D.textContent=`/`,D.setAttribute(`aria-hidden`,`true`);let O=document.createElement(`span`);O.className=`hud-lang-code`,O.textContent=`EN`,T.append(E,D,O),w.appendChild(T),f.append(p,_,b,S,w),r.append(i,f);let k=document.createElement(`div`);k.className=`hud-dock`;let A=document.createElement(`section`);A.className=`hud-atmosphere`;let j=document.createElement(`div`);j.className=`hud-seasons`,j.setAttribute(`role`,`group`);let M=[];for(let e=0;e<tv.length;e+=1){let t=tv[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-season-btn`,n.setAttribute(`data-season`,String(t)),n.setAttribute(`aria-pressed`,`false`),j.appendChild(n),M.push(n)}let N=document.createElement(`span`);N.className=`hud-divider`,N.setAttribute(`aria-hidden`,`true`);let P=document.createElement(`div`);P.className=`hud-time-group`;let F=document.createElement(`span`);F.className=`hud-time-readout`;let I=document.createElement(`span`),L=document.createElement(`span`);L.className=`hud-time-clock tnum`,F.append(I,L);let R=document.createElement(`input`);R.type=`range`,R.className=`hud-time-slider`,R.min=`0`,R.max=`0.99`,R.step=`0.01`,R.value=`0.86`,R.setAttribute(`data-time-slider`,``);let z=document.createElement(`div`);z.className=`hud-time-presets`;let B=[];for(let e=0;e<ar.length;e+=1){let t=ar[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-preset-btn`,n.setAttribute(`data-time-preset`,t.phase.toFixed(2)),z.appendChild(n),B.push(n)}P.append(F,R,z);let V=document.createElement(`span`);V.className=`hud-divider`,V.setAttribute(`aria-hidden`,`true`);let H=document.createElement(`button`);H.type=`button`,H.className=`hud-weather-toggle`,H.setAttribute(`data-weather-toggle`,``),H.setAttribute(`aria-pressed`,`false`),H.appendChild(iv([`M4.5 11.5H11.8A2.4 2.4 0 0 0 12 6.7A3.6 3.6 0 0 0 5.1 5.6A2.9 2.9 0 0 0 4.5 11.5Z`]));let U=document.createElement(`span`);U.className=`hud-weather-toggle-label`,H.appendChild(U),A.append(j,N,P,V,H);let W=document.createElement(`button`);W.type=`button`,W.className=`hud-atmo-trigger`,W.setAttribute(`data-atmo-popover-toggle`,``),W.setAttribute(`aria-expanded`,`false`),W.appendChild(iv([`M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5`,`M4.1 4.1L5.2 5.2M10.8 10.8L11.9 11.9M11.9 4.1L10.8 5.2M5.2 10.8L4.1 11.9`,`M8 5.5A2.5 2.5 0 1 0 8 10.5A2.5 2.5 0 1 0 8 5.5Z`]));let G=document.createElement(`nav`);G.className=`hud-rail`;let K=[],q=[],J=1+t.landmarks.length;for(let e=0;e<J;e+=1){let t=document.createElement(`button`);t.type=`button`,t.className=`hud-station-btn`,t.setAttribute(`data-station`,String(e));let n=document.createElement(`span`);n.className=`hud-station-code tnum`,n.textContent=lr(e);let r=document.createElement(`span`);r.className=`hud-station-label`,t.append(n,r),G.appendChild(t),K.push(t),q.push(r)}k.append(A,G,W);let Y=document.createElement(`div`);Y.id=`hud-tools-popover`,Y.className=`hud-tools-popover`,Y.setAttribute(`role`,`menu`),Y.setAttribute(`aria-hidden`,`true`);let X=document.createElement(`button`);X.id=`tool-cutaway-btn`,X.type=`button`,X.className=`hud-tool-row`,X.setAttribute(`role`,`menuitemcheckbox`),X.setAttribute(`aria-checked`,`false`),X.appendChild(iv([`M2.5 6.8L8 3L13.5 6.8`,`M4 8V13H12V8`,`M6.5 13V9.5H9.5V13`]));let ee=document.createElement(`span`);ee.className=`hud-tool-label`;let te=document.createElement(`span`);te.className=`hud-tool-state`,X.append(ee,te);let Z=document.createElement(`button`);Z.id=`tool-tour-btn`,Z.type=`button`,Z.className=`hud-tool-row`,Z.setAttribute(`role`,`menuitemcheckbox`),Z.setAttribute(`aria-checked`,`false`),Z.appendChild(iv([`M3 5.2H10.5V10.8H3Z`,`M10.5 7L13.5 5.4V10.6L10.5 9`]));let ne=document.createElement(`span`);ne.className=`hud-tool-label`;let Q=document.createElement(`span`);Q.className=`hud-tool-state`,Z.append(ne,Q);let re=document.createElement(`button`);re.id=`tool-postcard-btn`,re.type=`button`,re.className=`hud-tool-row`,re.setAttribute(`role`,`menuitem`),re.appendChild(iv([`M2.5 4.8H5.4L6.5 3.4H9.5L10.6 4.8H13.5V12.2H2.5Z`,`M8 6.4A2.1 2.1 0 1 0 8 10.6A2.1 2.1 0 1 0 8 6.4Z`]));let ie=document.createElement(`span`);ie.className=`hud-tool-label`;let ae=document.createElement(`span`);ae.className=`hud-tool-state tnum`,ae.textContent=`2x PNG`,re.append(ie,ae),Y.append(X,Z,re);let oe=document.createElement(`button`);oe.id=`cinema-tour-banner`,oe.type=`button`,oe.className=`cinema-tour-banner`,oe.setAttribute(`aria-hidden`,`true`),oe.tabIndex=-1;let se=document.createElement(`span`);se.className=`cinema-tour-dot`,se.setAttribute(`aria-hidden`,`true`);let ce=document.createElement(`span`);oe.append(se,ce);let le=document.createElement(`aside`);le.id=`codex-story-pill`,le.className=`codex-story-pill`,le.setAttribute(`role`,`region`),le.setAttribute(`aria-hidden`,`true`);let ue=document.createElement(`div`);ue.className=`codex-story-head`;let de=document.createElement(`div`);de.className=`codex-story-meta`;let fe=document.createElement(`span`);fe.className=`codex-story-badge tnum`;let pe=document.createElement(`h3`);pe.className=`codex-story-title`,de.append(fe,pe);let me=document.createElement(`button`);me.type=`button`,me.className=`codex-story-close`,me.appendChild(iv([`M4 4L12 12`,`M12 4L4 12`])),ue.append(de,me);let he=document.createElement(`p`);he.className=`codex-story-text`;let ge=document.createElement(`div`);ge.className=`codex-story-foot`;let _e=document.createElement(`span`);_e.className=`codex-story-landmark`;let et=document.createElement(`button`);et.type=`button`,et.className=`codex-story-jump`,ge.append(_e,et),le.append(ue,he,ge);let tt=document.createElement(`div`);tt.id=`hud-toast`,tt.className=`hud-toast`,tt.setAttribute(`role`,`status`),tt.setAttribute(`aria-live`,`polite`),tt.setAttribute(`aria-hidden`,`true`);let nt=document.createElement(`div`);nt.className=`sr-only`,nt.setAttribute(`role`,`status`),nt.setAttribute(`aria-live`,`polite`),nt.setAttribute(`aria-atomic`,`true`),e.append(r,Y,oe,le,tt,k,nt);let rt=_0(e,t,{onClose:n.onCloseFocus,onReplayMechanic:n.onReplayMechanic,onLandmarkChange:n.onPortalLandmarkChange}),it=new Map,at=t.codexProps??[],ot=at.length>0?at.length:16;for(let e=0;e<at.length;e+=1)it.set(at[e].id,at[e]);let st=document.getElementById(`lcp-preloader`),ct=document.getElementById(`lcp-progress-fill`),lt=st?.querySelector(`.lcp-track`)??null,ut=document.getElementById(`meta-theme-color`),$=null,dt=-1,ft=!1,pt=null,mt=null,ht=!1,gt=!1,_t=0,en=null,tn=!1;function nn(e){ht!==e&&(ht=e,A.classList.toggle(`is-popover-open`,e),W.setAttribute(`aria-expanded`,e?`true`:`false`))}function rn(e){gt!==e&&(gt=e,Y.classList.toggle(`is-open`,e),Y.setAttribute(`aria-hidden`,e?`false`:`true`),_.setAttribute(`aria-expanded`,e?`true`:`false`),e?(document.addEventListener(`pointerdown`,an,!0),document.addEventListener(`keydown`,on)):(document.removeEventListener(`pointerdown`,an,!0),document.removeEventListener(`keydown`,on)))}function an(e){if(!gt)return;let t=e.target;t&&(Y.contains(t)||_.contains(t))||rn(!1)}function on(e){gt&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),rn(!1),_.focus({preventScroll:!0}))}let sn=()=>n.onSelectStation(0),cn=()=>{rn(!1),n.onOpenCodex?.()},ln=()=>rn(!gt),un=()=>{rn(!1),n.onToggleCutaway?.()},dn=()=>{rn(!1),n.onToggleCinemaTour?.()},fn=()=>{rn(!1),n.onCapturePostcard?.()},pn=()=>{n.onToggleCinemaTour?.()},mn=()=>{n.onCloseCodexStory?.()},hn=()=>{n.onJumpCodexLandmark?n.onJumpCodexLandmark(_t,en):_t>0&&n.onSelectStation(_t)},gn=()=>n.onToggleQuality(),_n=()=>n.onToggleAudio(),er=()=>n.onToggleLang(),tr=()=>n.onToggleWeatherSync(),nr=()=>nn(!ht),rr=()=>{let e=Number.parseFloat(R.value);Number.isFinite(e)&&n.onTimePhaseChange(av(e))},ir=e=>{let t=e.target?.closest(`[data-station]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-station`)??``,10);Number.isFinite(r)&&r>=0&&r<J&&n.onSelectStation(r)},ur=e=>{let t=e.target?.closest(`[data-season]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-season`)??``,10);(r===0||r===1||r===2||r===3)&&n.onSeasonSelect(r)},dr=e=>{let t=e.target?.closest(`[data-time-preset]`);if(!t)return;let r=Number.parseFloat(t.getAttribute(`data-time-preset`)??``);Number.isFinite(r)&&n.onTimePhaseChange(av(r))};a.addEventListener(`click`,sn),p.addEventListener(`click`,cn),_.addEventListener(`click`,ln),X.addEventListener(`click`,un),Z.addEventListener(`click`,dn),re.addEventListener(`click`,fn),oe.addEventListener(`click`,pn),me.addEventListener(`click`,mn),et.addEventListener(`click`,hn),b.addEventListener(`click`,gn),S.addEventListener(`click`,_n),w.addEventListener(`click`,er),H.addEventListener(`click`,tr),W.addEventListener(`click`,nr),R.addEventListener(`input`,rr),G.addEventListener(`click`,ir),j.addEventListener(`click`,ur),z.addEventListener(`click`,dr);function fr(e){if(tn||ft)return;let t=Math.max(0,Math.min(100,Math.round(e)));t!==dt&&(dt=t,ct&&ct.style.setProperty(`--p`,(t/100).toFixed(2)),lt&&lt.setAttribute(`aria-valuenow`,String(t)))}function pr(e,n){if(e<=0)return t.overview.copy[n].title;let r=t.landmarks[e-1];return r?r.copy[n].title:t.overview.copy[n].title}return{railElement:G,sync:function(e){if(tn)return;let n=av(e.timePhase),i=Math.round(n*100),o=`${e.weather.source}|${e.weather.tempC??``}|${e.weather.weatherCode}|${e.weather.labelZh}|${e.weather.labelEn}`,c=function(e){let t=(e%1+1)%1;return t>=.32&&t<=.68?`#8fa8be`:t>=.18&&t<.32||t>.68&&t<=.84?`#1b2636`:`#0c1118`}(n),u=e.cutaway??!1,f=e.cinemaTour??!1,h=e.discoveredIds?.length??0,y=e.activeCodexId??null;if($!==null&&$.station===e.station&&$.mode===e.mode&&$.focusedLandmark===e.focusedLandmark&&$.lang===e.lang&&$.targetSeason===e.targetSeason&&$.timeBucket===i&&$.weatherSyncEnabled===e.weatherSyncEnabled&&$.weatherKey===o&&$.audioState===e.audioState&&$.quality===e.quality&&$.themeColor===c&&$.reducedMotion===e.reducedMotion&&$.cutaway===u&&$.cinemaTour===f&&$.discoveredCount===h&&$.activeCodexId===y)return;let T=sr(e.lang),D=$===null||$.lang!==e.lang,k=$===null||$.station!==e.station,j=$===null||$.targetSeason!==e.targetSeason,N=$===null||$.timeBucket!==i,P=$===null||$.weatherSyncEnabled!==e.weatherSyncEnabled,F=$===null||$.weatherKey!==o,z=$===null||$.quality!==e.quality,V=$===null||$.audioState!==e.audioState,J=$===null||$.mode!==e.mode,Y=$===null||$.focusedLandmark!==e.focusedLandmark,re=$===null||$.themeColor!==c,ae=$===null||$.cutaway!==u,se=$===null||$.cinemaTour!==f,ue=$===null||$.discoveredCount!==h,de=$===null||$.activeCodexId!==y;if(D){let n=e.lang===`zh`?`zh-Hant`:`en`;document.documentElement.lang!==n&&(document.documentElement.lang=n),r.setAttribute(`aria-label`,T.aria.topBar),a.setAttribute(`aria-label`,T.aria.brandHome),s.textContent=T.brandSub,G.setAttribute(`aria-label`,T.aria.chapterRail),A.setAttribute(`aria-label`,T.aria.atmosphereBar),W.setAttribute(`aria-label`,T.aria.atmosphereToggle),R.setAttribute(`aria-label`,T.aria.timeSlider),b.setAttribute(`aria-label`,T.aria.qualityToggle),S.setAttribute(`aria-label`,T.aria.audioToggle),w.setAttribute(`aria-label`,T.aria.langToggle),H.setAttribute(`aria-label`,T.aria.weatherToggle),U.textContent=T.weatherSync,E.classList.toggle(`is-current`,e.lang===`zh`),O.classList.toggle(`is-current`,e.lang===`en`),q[0].textContent=t.overview.copy[e.lang].shortLabel;for(let n=0;n<t.landmarks.length;n+=1)q[n+1].textContent=t.landmarks[n].copy[e.lang].shortLabel;for(let e=0;e<tv.length;e+=1){let t=tv[e];M[e].textContent=T.seasons[t],M[e].setAttribute(`aria-label`,T.seasonFull[t])}for(let e=0;e<ar.length;e+=1)B[e].textContent=T.timeStops[ar[e].key];let i=rv(e.lang,`codexTitle`,`島嶼探索圖鑑`,`Island Codex`);m.textContent=rv(e.lang,`codexBtn`,`圖鑑`,`Codex`),p.setAttribute(`aria-label`,i),v.textContent=rv(e.lang,`toolsBtn`,`工具`,`Tools`),_.setAttribute(`aria-label`,v.textContent),ee.textContent=rv(e.lang,`cutawayLabel`,`建築剖面`,`Cutaway`),ne.textContent=rv(e.lang,`cinemaTourLabel`,`電影巡航`,`Cinema Tour`),ie.textContent=rv(e.lang,`postcardLabel`,`明信片`,`Postcard`),ce.textContent=rv(e.lang,`cinemaTourActiveBanner`,`巡航中·點擊任意處結束`,`Touring · Tap anywhere to exit`),me.setAttribute(`aria-label`,rv(e.lang,`closeLabel`,`關閉`,`Close`)),et.textContent=rv(e.lang,`codexJumpLandmark`,`前往地標`,`Open Landmark`)}if(k){$!==null&&K[$.station]&&(K[$.station].classList.remove(`is-active`),K[$.station].removeAttribute(`aria-current`));let t=K[e.station];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-current`,`true`),$!==null&&e.isMobileViewport&&t.scrollIntoView({behavior:e.reducedMotion?`auto`:`smooth`,inline:`center`,block:`nearest`}))}if(j){$!==null&&M[$.targetSeason]&&(M[$.targetSeason].classList.remove(`is-active`),M[$.targetSeason].setAttribute(`aria-pressed`,`false`));let t=M[e.targetSeason];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-pressed`,`true`))}if(N||D){let e=cr(n);I.textContent=T.timeStops[e],L.textContent=function(e){let t=(e%1+1)%1,n=Math.round(t*1440)%1440,r=Math.floor(n/60),i=n%60;return`${r<10?`0${r}`:String(r)}:${i<10?`0${i}`:String(i)}`}(n);let t=(i/100).toFixed(2);R.value!==t&&(R.value=t);for(let e=0;e<ar.length;e+=1){let t=ar[e],r=t.key===`night`?n>=.8||n<.14:Math.abs(t.phase-n)<.05;B[e].classList.toggle(`is-active`,r)}}if(P){let t=e.weatherSyncEnabled;H.classList.toggle(`is-active`,t),H.setAttribute(`aria-pressed`,t?`true`:`false`),l.setAttribute(`data-live`,t?`true`:`false`)}if((F||D)&&(d.textContent=function(e,t){let n=t===`zh`?e.labelZh:e.labelEn,r=or[t].weatherFallback,i=n||r;return e.tempC!==null&&Number.isFinite(e.tempC)?`${Math.round(e.tempC)}° ${i}`:i}(e.weather,e.lang)),(z||D)&&(x.textContent=T.quality[e.quality],b.setAttribute(`aria-pressed`,e.quality===`ultra`?`true`:`false`)),(V||D)&&(C.textContent=T.audio[e.audioState],S.setAttribute(`data-audio-state`,e.audioState),S.setAttribute(`aria-pressed`,e.audioState===`on`?`true`:`false`)),J||Y||D){let t=e.mode===`focus`?e.focusedLandmark:null;t!==null&&ht&&nn(!1),rt.sync(t,e.lang)}if(ue||D){let e=Math.max(0,Math.min(ot,h));g.textContent=`${e}/${ot}`,p.classList.toggle(`is-complete`,e>=ot)}if((ae||D)&&(X.classList.toggle(`is-active`,u),X.setAttribute(`aria-checked`,u?`true`:`false`),te.textContent=u?rv(e.lang,`cutawayOn`,`已開`,`On`):rv(e.lang,`cutawayOff`,`關閉`,`Off`)),(se||D)&&(Z.classList.toggle(`is-active`,f),Z.setAttribute(`aria-checked`,f?`true`:`false`),Q.textContent=f?e.lang===`zh`?`巡航中`:`Active`:e.lang===`zh`?`啟動`:`Start`,oe.classList.toggle(`is-visible`,f),oe.setAttribute(`aria-hidden`,f?`false`:`true`),oe.tabIndex=f?0:-1),(ae||se)&&_.classList.toggle(`has-active`,u||f),de||ue||D){let n=y?it.get(y)??null:null;if(n){fe.textContent=`${Math.max(0,Math.min(ot,h))} / ${ot}`,pe.textContent=e.lang===`zh`?n.titleZh:n.titleEn,he.textContent=e.lang===`zh`?n.storyZh:n.storyEn;let r=n.stationIndex>0?t.landmarks.find(e=>e.stationIndex===n.stationIndex)??null:null;_t=n.stationIndex,en=r?r.id:null,_e.textContent=r?r.copy[e.lang].shortLabel:e.lang===`zh`?`南岸海港`:`Harbor Quay`,et.hidden=n.stationIndex<=0,le.classList.add(`is-open`),le.setAttribute(`aria-hidden`,`false`)}else _t=0,en=null,le.classList.remove(`is-open`),le.setAttribute(`aria-hidden`,`true`)}re&&ut&&ut.getAttribute(`content`)!==c&&ut.setAttribute(`content`,c),$!==null&&(k||Y)&&(nt.textContent=T.aria.announceStation(e.station,pr(e.station,e.lang))),$={station:e.station,mode:e.mode,focusedLandmark:e.focusedLandmark,lang:e.lang,targetSeason:e.targetSeason,timeBucket:i,weatherSyncEnabled:e.weatherSyncEnabled,weatherKey:o,audioState:e.audioState,quality:e.quality,themeColor:c,reducedMotion:e.reducedMotion,cutaway:u,cinemaTour:f,discoveredCount:h,activeCodexId:y}},hidePreloader:function(){if(tn||ft||(fr(100),ft=!0,!st))return;st.classList.add(`is-hidden`);let e=$?.reducedMotion===!0||typeof window<`u`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=()=>{pt=null,st.style.display=`none`,st.setAttribute(`aria-hidden`,`true`)};e?t():pt=setTimeout(t,280)},setPreloaderProgress:fr,showToast:function(e){!tn&&e&&(tt.textContent=e,tt.classList.add(`is-visible`),tt.setAttribute(`aria-hidden`,`false`),mt!==null&&clearTimeout(mt),mt=setTimeout(()=>{mt=null,tn||(tt.classList.remove(`is-visible`),tt.setAttribute(`aria-hidden`,`true`))},nv))},getPortalMicroSlot:rt.getMicroSlot,closeToolsPopover:function(){rn(!1)},dispose:function(){tn||(tn=!0,pt!==null&&(clearTimeout(pt),pt=null),mt!==null&&(clearTimeout(mt),mt=null),rn(!1),a.removeEventListener(`click`,sn),p.removeEventListener(`click`,cn),_.removeEventListener(`click`,ln),X.removeEventListener(`click`,un),Z.removeEventListener(`click`,dn),re.removeEventListener(`click`,fn),oe.removeEventListener(`click`,pn),me.removeEventListener(`click`,mn),et.removeEventListener(`click`,hn),b.removeEventListener(`click`,gn),S.removeEventListener(`click`,_n),w.removeEventListener(`click`,er),H.removeEventListener(`click`,tr),W.removeEventListener(`click`,nr),R.removeEventListener(`input`,rr),G.removeEventListener(`click`,ir),j.removeEventListener(`click`,ur),z.removeEventListener(`click`,dr),rt.dispose(),e.replaceChildren())}}}var sv=X,cv=2,lv=1.5,uv=5200,dv=sv.codexProps?.length??16,fv=new Map;for(let e of sv.codexProps??[])fv.set(e.id,e);var pv=new Set([`tap`,`rail`,`fly`,`dismiss`,`mechanic`,`bell`,`omikuji`,`correct`,`wrong`,`shutter`,`glass_chime`,`chime`,`page`,`chime_done`]),mv={source:`fallback`,tempC:null,weatherCode:0,windKmh:9,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴朗`,labelEn:`Clear`,updatedAt:0};function hv(e){if(e<=0)return null;let t=sv.landmarks.find(t=>t.stationIndex===e);return t?t.id:sv.landmarks[e-1]?.id??null}(function(){let e=document.getElementById(`island-canvas`),t=document.getElementById(`hud-root`),n=document.getElementById(`app-shell`)??e?.parentElement??document.body;if(!e||!t)return;let r=nu(),i=null,a=rg(e=>{i?.setWeather(e)}),o=d0(r,a.getFallbackSnapshot());i=o;let s=se(e=>{o.setAudioState(e)}),c=ru(e,o.getState().quality),l=c.getQualityTier();l!==o.getState().quality&&o.setQuality(l);let u=ic(sv),d=ad(c.scene,l),f=__(u);c.scene.add(f);let p=sh(l===`ultra`?cv:lv,e=>{c.setDpr(e)}),m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=0,E=!1,D=new Set(o.getState().discoveredIds??[]),O=nn(sv),k=new I,A=new I,j={rain:0,mist:.08,wind:.25},M=!1,N=0,P=!1,F=0,L=-1/0,R=!1,z=-1/0,B=-1,V=null,U=-1,W=-1,G=-1,K=-1;function q(e,t=!1){let n=e.quality===`eco`,{rain:r,mist:i,wind:a}=e.weatherSyncEnabled?{rain:e.weather.rainWeight,mist:e.weather.mistWeight,wind:e.weather.windNorm}:{rain:0,mist:.08,wind:.25};(t||Math.abs(e.timePhase-B)>1e-5||e.quality!==V||Math.abs(i-K)>1e-4)&&(ac(u,e.timePhase,n),d.update(e.timePhase,i,e.quality,c.markShadowDirty),B=e.timePhase,V=e.quality,K=i),(t||Math.abs(e.season-U)>1e-5||Math.abs(r-W)>1e-4||Math.abs(a-G)>1e-4)&&(oc(u,e.season,r,a),U=e.season,W=r,G=a)}function J(e){e.weatherSyncEnabled?s.sync(e):s.sync({...e,weather:mv})}function Y(e){c.markActive(),N=performance.now()+uv,o.triggerMechanic(e),g?.trigger(e),e===`1takepass`&&v?.pulseTrafficGreen(),s.playSfx(`mechanic`)}function X(e){c.markActive(),o.setMusicMood(e),s.setVinylMood(e),y?.triggerVinylNudge()}function ee(e){c.markActive(),o.setCutaway(e),v?.setCutaway(e),c.markShadowDirty()}function te(e){if(c.markActive(),e){de.closeToolsPopover(),x?.close();let e=o.getState();e.activeCodexId!==null&&o.setActiveCodex(null),(e.focusedLandmark!==null||e.station!==0)&&o.focusLandmark(null)}o.setCinemaTour(e)}function Z(){c.markActive(),b?.launchFireworks(),s.playFireworksFinale(),o.setFireworksActive(!0),de.showToast(sr(o.getState().lang).codexAllUnlockedToast)}async function ne(e){c.markActive(),o.setQuality(e);let t=await c.setQualityTier(e);t!==o.getState().quality&&o.setQuality(t);let n=t===`eco`;if(h?.setTier(n),_?.setTier(n),m)for(let e=0;e<m.foliageMeshes.length;e+=1){let t=m.foliageMeshes[e],r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t instanceof H&&(t.alphaToCoverage=!n)}}return p.setDprCap(n?lv:cv),q(o.getState(),!0),t}let Q=dt(c.camera,e,sv,()=>{c.markActive();let e=o.getState().mode;(e===`flying`||e===`rail_scrub`)&&o.setMode(`overview`)},(e,t)=>{if(t===`focus`&&e>0){o.setStation(e,!0);let t=hv(e);t&&Y(t)}else o.setMode(`overview`)});Q.controls.addEventListener(`start`,()=>{M=!0,c.markActive()}),Q.controls.addEventListener(`end`,()=>{M=!1});function re(e,t=!1){let n=Math.max(0,Math.min(sv.landmarks.length,Math.round(e)));c.markActive(),o.getState().cinemaTour&&o.setCinemaTour(!1),o.getState().activeCodexId!==null&&o.setActiveCodex(null),n===0?(o.setStation(0,!1),Q.flyToStation(0,`overview`,t),Q.isFlying()&&o.setMode(`flying`)):(o.setStation(n,!1),Q.flyToStation(n,`focus`,t),Q.isFlying()&&(o.setMode(`flying`),s.playSfx(`fly`)))}function ae(e=!1){let t=o.getState();t.activeCodexId!==null&&o.setActiveCodex(null),(t.focusedLandmark!==null||t.station!==0||t.mode!==`overview`)&&(c.markActive(),s.playSfx(`dismiss`),o.focusLandmark(null),Q.returnFromFocus(e),Q.isFlying()&&o.setMode(`flying`))}function oe(e){var t;let n=fv.get(e);if(!n)return;c.markActive(),de.closeToolsPopover(),o.getState().cinemaTour&&o.setCinemaTour(!1),n.requiresCutaway&&!o.getState().cutaway&&ee(!0),(o.getState().focusedLandmark!==null||o.getState().station!==n.stationIndex)&&o.setStation(n.stationIndex,!1);let r=o.discoverCodex(n.id);o.setActiveCodex(n.id),b?.triggerPropMotion(n.id),n.id===`hq_vinyl`?y?.triggerVinylNudge():n.id===`jp_shishi`?g?.trigger(`jp`):n.id===`otp_gantry`?(g?.trigger(`1takepass`),v?.pulseTrafficGreen()):n.id===`ielts_armillary`&&g?.trigger(`ielts8`),s.playSfx((t=n.sfx,pv.has(t)?t:`tap`));let i=(he||window.innerWidth||1)/Math.max(1,ge||window.innerHeight||1),a=rn(n,o.getState().isMobileViewport,i);if(Q.flyToPose(a.pos,a.target),r.completedNow)Z();else if(r.isNew){let e=o.getState().lang,t=e===`zh`?n.titleZh:n.titleEn;de.showToast(`${sr(e).codexNewToast} · ${t} (${r.total}/${dv})`)}}async function ce(){return x||(S||=ie(()=>import(`./v2-codex-drawer-Co02Ddym.js`).then(e=>{let n=e.createCodexDrawer(sv,{onSelectProp(e){oe(e)},onReplayFireworks(){Z()},onResetCodex(){s.playSfx(`dismiss`),o.resetCodex(),o.setActiveCodex(null),o.setFireworksActive(!1)},onClose(){s.playSfx(`dismiss`)}},t??void 0);return x=n,n}),[]))}async function le(){c.markActive(),s.playSfx(`tap`),de.closeToolsPopover(),o.getState().cinemaTour&&o.setCinemaTour(!1),(await ce()).open(o.getState())}async function ue(){if(E)return null;E=!0,c.markActive(),s.playSfx(`shutter`),de.showToast(sr(o.getState().lang).postcardSaving);try{let{capturePostcard:e}=await ie(async()=>{let{capturePostcard:e}=await import(`./v2-postcard-DQy-PNxk.js`);return{capturePostcard:e}},[]),t=o.getState(),n=await e({renderer:c.renderer,renderFrame:()=>c.renderOnce(0),state:t,discoveredCount:t.discoveredIds?.length??0,totalCodex:dv});return de.showToast(sr(o.getState().lang).postcardSaved),n}catch{return de.showToast(sr(o.getState().lang).postcardFailed),null}finally{E=!1}}let de=ov(t,sv,{onSelectStation(e){s.playSfx(e===0?`dismiss`:`rail`),re(e,!1)},onCloseFocus(){ae(!1)},onReplayMechanic(e){Y(e)},onTimePhaseChange(e){c.markActive(),o.setTimePhase(e)},onSeasonSelect(e){c.markActive(),s.playSfx(`tap`),o.setSeasonTarget(e)},onToggleWeatherSync(){c.markActive(),s.playSfx(`tap`),o.setWeatherSyncEnabled(!o.getState().weatherSyncEnabled)},onToggleQuality(){s.playSfx(`tap`),ne(o.getState().quality===`ultra`?`eco`:`ultra`)},onToggleLang(){c.markActive(),s.playSfx(`tap`),o.setLang(o.getState().lang===`zh`?`en`:`zh`)},onToggleAudio(){c.markActive(),s.toggle()},onOpenCodex(){le()},onToggleCutaway(){s.playSfx(`tap`),ee(!o.getState().cutaway)},onToggleCinemaTour(){s.playSfx(`tap`),te(!o.getState().cinemaTour)},onCapturePostcard(){ue()},onCloseCodexStory(){c.markActive(),s.playSfx(`dismiss`),o.setActiveCodex(null)},onJumpCodexLandmark(e){o.setActiveCodex(null),e>0&&(s.playSfx(`rail`),re(e,!1))},onPortalLandmarkChange:function(e,t,n){let r=++T;if(e!==`workout`&&g?.setWorkoutStretchProgress(null),e!==`pillsreminder`&&g?.setPillsBreathPhase(`idle`),e===null){C?.unmount();return}let i=t=>{if(r!==T)return;let i=o.getState();i.mode===`focus`&&i.focusedLandmark===e&&t.mount(e,n,i.musicMood??null)};C?i(C):(w||=ie(()=>import(`./v2-micro-widgets-C4F1Cc5c.js`).then(e=>{let n=e.createMicroWidgetHost(t,{onSetVinylMood(e){X(e)},onPlaySfx(e){s.playSfx(e)},onWorkoutDialProgress(e){c.markActive(),g?.setWorkoutStretchProgress(e)},onBreathPhase(e){c.markActive(),g?.setPillsBreathPhase(e)}});return C=n,n}),[])).then(i)}});ir(de.railElement,()=>o.getState().station,e=>{s.playSfx(e===0?`dismiss`:`rail`),re(e,!1)},function(){if(x?.isOpen()){x.close(),s.playSfx(`dismiss`);return}if(document.getElementById(`hud-tools-popover`)?.classList.contains(`is-open`)){de.closeToolsPopover(),s.playSfx(`dismiss`);return}let e=o.getState();e.activeCodexId===null?e.cinemaTour?(te(!1),s.playSfx(`dismiss`)):performance.now()-z<80||ae(!1):(o.setActiveCodex(null),s.playSfx(`dismiss`))},()=>{c.markActive(),s.toggle()});let fe=fn(e,c.camera,c.scene,sv,()=>M,e=>{c.markActive(),s.playSfx(`tap`);let t=o.getState();if(t.mode===`focus`&&t.focusedLandmark===e){Y(e);return}let n=function(e){let t=sv.landmarks.find(t=>t.id===e);return t?t.stationIndex:0}(e);n>0&&re(n,!1)},void 0,{isCutawayOpen:()=>!!o.getState().cutaway,onPickCodexProp:e=>oe(e)});O.attachCancelListeners(()=>{o.getState().cinemaTour&&o.setCinemaTour(!1)},e=>{if(e.type===`keydown`&&e.key===`Escape`){let e=o.getState(),t=document.getElementById(`hud-tools-popover`)?.classList.contains(`is-open`)??!1;return x?.isOpen()||t||e.activeCodexId!==null?!0:(z=performance.now(),!1)}let t=e.target instanceof Element?e.target:null;return!!(t&&t.closest(`#cinema-tour-banner`))});function pe(e){let t=!!e.cinemaTour;t&&!O.isActive()?(de.closeToolsPopover(),x?.close(),O.start(e.timePhase*24),c.markActive()):!t&&O.isActive()&&O.stop()}o.subscribe((e,t)=>{if(e.discoveredIds!==t.discoveredIds){D.clear();let t=e.discoveredIds??[];for(let e=0;e<t.length;e+=1)D.add(t[e])}!!e.cutaway!=!!t.cutaway&&v?.setCutaway(!!e.cutaway),!!e.cinemaTour!=!!t.cinemaTour&&pe(e),e.musicMood!==t.musicMood&&C?.setMusicMood(e.musicMood??null),e.lang!==t.lang&&C?.setLang(e.lang),de.sync(e),x?.update(e),J(e),q(e)});let me=o.getState();de.sync(me),J(me),q(me,!0);let he=0,ge=0,_e=null;function et(e,t){let n=Math.max(1,Math.round(e)),r=Math.max(1,Math.round(t));he=n,ge=r;let i=n<768;o.setMobileViewport(i),c.resize(n,r);let a=o.getState();Q.handleResize(n,r,i,a.mode===`focus`&&a.focusedLandmark!==null)}et(n.clientWidth||window.innerWidth,n.clientHeight||window.innerHeight),typeof ResizeObserver<`u`&&new ResizeObserver(e=>{let t=e[e.length-1]?.contentRect;if(!t)return;let n=Math.round(t.width),r=Math.round(t.height);Math.abs(n-he)<=2&&Math.abs(r-ge)<=2||(_e!==null&&clearTimeout(_e),_e=setTimeout(()=>{_e=null,et(n,r)},120))}).observe(n);let tt=typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,nt=()=>c.markActive();window.addEventListener(`pointerdown`,nt,{passive:!0}),window.addEventListener(`wheel`,nt,{passive:!0}),window.addEventListener(`touchstart`,nt,{passive:!0}),window.addEventListener(`keydown`,nt,{passive:!0}),e.addEventListener(`pointermove`,e=>{if(c.markActive(),e.pointerType!==`mouse`||tt&&!tt.matches)return;let t=he||window.innerWidth||1,n=ge||window.innerHeight||1;Q.setPointerParallax(e.clientX/t*2-1,-(e.clientY/n)*2+1)},{passive:!0}),e.addEventListener(`pointerleave`,()=>{Q.setPointerParallax(0,0)}),window.__CHILLPARK_DEBUG__={getTelemetry:()=>({...c.getTelemetry(),emaMs:Math.round(p.getEmaMs()*100)/100}),getState:()=>o.getState(),selectStation:(e,t=!1)=>re(e,t),closeFocus:(e=!1)=>ae(e),setTimePhase:e=>{c.markActive(),o.setTimePhase(e),q(o.getState(),!0),c.markShadowDirty()},setSeason:(e,t=!1)=>{if(c.markActive(),o.setSeasonTarget(e),t){for(let t=0;t<60&&o.getState().season!==e;t+=1)o.stepSeasonContinuous(.1);q(o.getState(),!0)}},setQuality:e=>ne(e),setLang:e=>{c.markActive(),o.setLang(e)},triggerMechanic:e=>Y(e),setCutaway:e=>ee(e),setCinemaTour:e=>te(e),discoverCodex:e=>{c.markActive();let t=o.discoverCodex(e);return t.completedNow&&Z(),t},inspectCodex:e=>oe(e),openCodexDrawer:()=>le(),launchFireworks:()=>Z(),capturePostcard:()=>ue(),setVinylMood:e=>X(e),getV2Stats:()=>{let e=o.getState(),t=c.getTelemetry();return{cutaway:!!e.cutaway,cutawayProgress:v?.getCutawayProgress()??0,cinemaTour:!!e.cinemaTour,discoveredCount:e.discoveredIds?.length??0,activeCodexId:e.activeCodexId??null,musicMood:e.musicMood??null,fireworksActive:!!(e.fireworksActive||b?.isFireworksActive()),drawCalls:t.calls,programs:t.programs,triangles:t.triangles,isIdle:t.isIdle}}};function rt(e,t){e.weatherSyncEnabled?(t.rain=e.weather.rainWeight,t.mist=e.weather.mistWeight,t.wind=e.weather.windNorm):(t.rain=0,t.mist=.08,t.wind=.25)}(async function(){let e=o.getState().quality,{world:t,lightmapTex:n,waterNormalTex:r}=await fg(sv,e,e=>de.setPreloaderProgress(8+e*80));m=t,c.scene.add(t.root);let i=e===`eco`;m_(t,n,u,i),d.setEmissiveMaterials(t.emissiveMaterials);let s=a1(sv,u,r);c.scene.add(s),h=pm(sv,u,i),c.scene.add(h.group),g=hu(sv,t),_=dl(c.scene,t,i),v=os(t,sv),y=dp(c.scene,t),b=gi(c.scene,t,sv,i);let l=o.getState();if(v.setCutaway(!!l.cutaway),l.cutaway){for(let e=0;e<20;e+=1)v.update(.05,0,!0);F=v.getCutawayProgress()}l.station>0&&Q.flyToStation(l.station,`focus`,!0),q(l,!0),rt(l,j),h.update(.016,0,l.focusedLandmark),g.update(.016,0,l.timePhase),v.update(.016,0,g.isSignalGreen()),_.update(.016,0,l.timePhase,j,l.season),y.update(.016,0,l,!1),b.update(.016,0,D,l.activeCodexId??null,v.getCutawayProgress()),de.setPreloaderProgress(94),await c.prewarm(c.scene,c.camera),c.renderOnce(0),de.hidePreloader(),o.setReady(!0),a.start(),o.getState().cinemaTour&&pe(o.getState()),c.start(e=>{o.stepSeasonContinuous(e.dt);let t=o.getState(),n=!!(t.cinemaTour&&O.isActive());if(n){let n=O.sample(e.dt,k,A,t.isMobileViewport);Q.applyExternalPose(k,A),o.setTimePhase(n.timeOfDay/24)}let r=o.getState(),i=r.reducedMotion?0:e.dt,a=r.reducedMotion?0:e.elapsed;r.reducedMotion||(u.uTime.value=e.elapsed);let s=performance.now(),l=Math.abs(r.season-r.targetSeason)>.001,d=v?.getCutawayProgress()??0,f=Math.abs(d-+!!r.cutaway)>.001,m=b?.isFireworksActive()??!1;r.fireworksActive&&!m&&o.setFireworksActive(!1);let x=Q.isFlying()||n||l||f||m||s<N;x!==P&&(P=x,c.setBusy(x)),Q.update(e.dt,e.elapsed,e.isIdle),fe.updateHover(),q(r),h?.update(i,e.elapsed,r.focusedLandmark),g?.update(i,a,r.timePhase);let S=F,C=r.reducedMotion?f?e.dt:0:e.dt;v?.update(C,a,g?.isSignalGreen());let w=v?.getCutawayProgress()??0;Math.abs(w-S)>1e-4?(F=w,R=!0,s-L>=66&&(L=s,c.markShadowDirty())):R&&(R=!1,c.markShadowDirty()),rt(r,j),_?.update(i,a,r.timePhase,j,r.season),y?.update(e.dt,e.elapsed,r,e.isIdle),b?.update(m?e.dt:i,a,D,r.activeCodexId??null,w),p.sample(e.frameMs,e.isIdle)})})().catch(()=>{de.hidePreloader(),o.setReady(!0)})})();export{sr as t};