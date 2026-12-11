import{At as e,Ct as t,G as n,It as r,K as i,Kn as a,Pt as o,Vn as s,Zn as c,c as l,h as u,l as d,mr as f,o as p,vt as m,wt as h}from"./vendor-three-core-BlQthqEZ.js";import{i as g,r as _}from"./vendor-three-DfP0iWOa.js";import{l as ee}from"./cabin-shaders-BnHVkQmj.js";var v={innerCabinCutoutXZ:{minX:-8.05,maxX:8.05,minZ:-7.55,maxZ:7.55},blenderPlinthCutoutXZ:{minX:-8.02,maxX:8.02,minZ:-7.52,maxZ:7.52},outerEstateBoundsXZ:{minX:-18,maxX:18,minZ:-17,maxZ:17,width:36,depth:34},plinthBox:{min:[-18,-.95,-17],max:[18,0,17]},groundTopY:0,plinthBottomY:-.95,expandedWalkBoundsXZ:{minX:-17.3,maxX:17.3,minZ:-16.3,maxZ:16.3}},y={Japan_Static:{nodeName:`Japan_Static`,purpose:`Outer 36m×34m beveled sanctuary plinth (with central cabin cutout), tobi-ishi stepping stones, Karesansui raked gravel bed, Koi pond basin, Taiko-bashi bridge, Inari terrace/stairs, perimeter boulders, and static landmark structures.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Japan_Foliage:{nodeName:`Japan_Foliage`,purpose:`Arashiyama Moso bamboo grove, weeping sakura canopies, Japanese maple (momiji), and perimeter black pines with shared RGBA alpha-card botanical atlas.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Japan_Emissive:{nodeName:`Japan_Emissive`,purpose:`Warm 2300K stone lantern fire-boxes, tea pavilion washi chochin, retro vending display panel, and submerged onsen rock glow meshes.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Japan_Water:{nodeName:`Japan_Water`,purpose:`UV0-mapped water surfaces for Japan_Koi_Pond_Water and Japan_Onsen_Water driven by custom 1-draw-call reflective/geothermal ShaderMaterials.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Japan_Dynamic:{nodeName:`Japan_Dynamic`,purpose:`Runtime-animated world meshes: 5 swimming Koi_Fish_0..4 and 8 hovering golden Collectible_Crane_0..7 origami cranes.`,castShadow:!1,receiveShadow:!0,visibleInRuntime:!0},Col_Japan_Floors:{nodeName:`Col_Japan_Floors`,purpose:`Invisible smooth walkable collision surfaces for outer sanctuary ground, Taiko-bashi arched bridge ramp, tea pavilion engawa, Inari stone stairs, shrine terrace, and onsen deck.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1},Col_Japan_Blockers:{nodeName:`Col_Japan_Blockers`,purpose:`Invisible low-poly collider boxes for perimeter cliff walls, koi pond/onsen rims, bridge railings, shrine retaining walls, landmark solid bases, and major boulders/trunks.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1}},b=[{id:`torii_plaza`,labelZh:`朱紅鳥居與深夜自販機廣場`,labelEn:`Torii Plaza & Jihanki`,shortLabelZh:`鳥居廣場`,shortLabelEn:`Torii Plaza`,taglineZh:`穿過朱紅明神鳥居，在暖光石燈籠與深夜自販機之間展開京都散步`,taglineEn:`Pass beneath the vermilion Myōjin Torii between glowing lanterns and a midnight jihanki.`,accentHex:`#c93b2b`,boundsXZ:{minX:-15,maxX:6,minZ:8,maxZ:16.5},box3:{min:[-15,0,8],max:[6,6,16.5]},spawnPosition:[-4.2,0,15],spawnLookTarget:[-4.2,1.8,10.5],cameraPos:[-3.2,6.8,22.4],cameraTarget:[-3.8,1.6,11.4],cameraFov:38,propNames:[`Prop_Torii_Gate`,`Prop_Vending_Machine`,`Prop_Jizo_Shrine`],stampIds:[`stamp_torii`,`stamp_vending`,`stamp_jizo`],craneIndices:[0,1,2]},{id:`zen_garden`,labelZh:`錦鯉拱橋・茶室與枯山水`,labelEn:`Koi Pond, Tea Pavilion & Zen Garden`,shortLabelZh:`枯山水茶庭`,shortLabelEn:`Zen Garden`,taglineZh:`踏過朱紅太鼓拱橋，聽鹿威竹筒清脆敲石，細味一碗現刷宇治抹茶`,taglineEn:`Cross the arched Taiko-bashi over swimming koi to whisk Uji matcha beside raked gravel.`,accentHex:`#7ca86e`,boundsXZ:{minX:8.2,maxX:17,minZ:-5.4,maxZ:11.5},box3:{min:[8.2,-.55,-5.4],max:[17,5.5,11.5]},spawnPosition:[9,0,4.8],spawnLookTarget:[13.4,1.4,5.2],cameraPos:[22.2,7.2,8.4],cameraTarget:[12.4,1,2.4],cameraFov:38,propNames:[`Prop_Tea_Pavilion`,`Prop_Shishi_Odoshi`],stampIds:[`stamp_tea`,`stamp_zen`],craneIndices:[3,4]},{id:`inari_shrine`,labelZh:`稻荷神社與繪馬祈願所`,labelEn:`Inari Shrine & Ema Terrace`,shortLabelZh:`稻荷神社`,shortLabelEn:`Inari Shrine`,taglineZh:`沿千本小鳥居拾級而上，搖響本坪鈴抽御神籤，掛上你的日本旅途心願`,taglineEn:`Climb the miniature Senbon Torii steps to ring the brass Suzu bell, draw a fortune, and hang an Ema.`,accentHex:`#d98b38`,boundsXZ:{minX:6.4,maxX:16.6,minZ:-16.2,maxZ:-6.4},box3:{min:[6.4,0,-16.2],max:[16.6,5.8,-6.4]},spawnPosition:[12.2,.6,-8.8],spawnLookTarget:[12.2,2,-12.4],cameraPos:[18.8,7.6,-4.6],cameraTarget:[11.6,1.6,-11.8],cameraFov:38,propNames:[`Prop_Inari_Shrine`,`Prop_Ema_Board`],stampIds:[`stamp_shrine`,`stamp_ema`],craneIndices:[5]},{id:`onsen_grove`,labelZh:`嵐山竹林與露天柚子秘湯`,labelEn:`Bamboo Grove & Yuzu Onsen`,shortLabelZh:`竹林秘湯`,shortLabelEn:`Onsen Grove`,taglineZh:`漫步翠綠嵐山孟宗竹林，走入熱氣氤氳、柚香撲鼻的火山岩露天秘湯`,taglineEn:`Wander through emerald Arashiyama Moso bamboo to a steaming volcanic-rock Yuzu hot spring.`,accentHex:`#5ec7be`,boundsXZ:{minX:-17,maxX:-8.2,minZ:-16,maxZ:5},box3:{min:[-17,0,-16],max:[-8.2,7.5,5]},spawnPosition:[-11,0,-7.2],spawnLookTarget:[-12.6,1,-10.8],cameraPos:[-20.8,7.4,-4.8],cameraTarget:[-12.4,1,-9.2],cameraFov:38,propNames:[`Prop_Onsen_Pool`],stampIds:[`stamp_onsen`],craneIndices:[6,7]}],te={torii_plaza:b[0],zen_garden:b[1],inari_shrine:b[2],onsen_grove:b[3]},x=[{nodeName:`Prop_Torii_Gate`,zoneId:`torii_plaza`,position:[-4.2,0,12.2],rotationYDeg:0,interactionRadius:3.4,stampId:`stamp_torii`,actionType:`toggle_lanterns_bow`,sfxKind:`stamp_hanko`,animatedChildNode:null,labelZh:`朱紅明神鳥居`,labelEn:`Vermilion Myōjin Torii`,verbZh:`行禮並點亮參道石燈籠`,verbEn:`Light sanctuary stone lanterns & bow`,promptZh:`行禮・點亮參道石燈籠`,promptEn:`Bow & Light Lanterns`,inspectPose:{inspectCameraPos:[-4.2,2.35,16.4],inspectCameraTarget:[-4.2,2.05,12.2],fov:46}},{nodeName:`Prop_Vending_Machine`,zoneId:`torii_plaza`,position:[3.4,0,10.6],rotationYDeg:-28,interactionRadius:2.6,stampId:`stamp_vending`,actionType:`dispense_drink`,sfxKind:`vending_clunk`,animatedChildNode:null,labelZh:`深夜復古自販機`,labelEn:`Midnight Retro Jihanki`,verbZh:`投幣買一罐隨機日本熱飲／凍飲`,verbEn:`Dispense random Japanese hot/cold drink`,promptZh:`投幣買日本飲品`,promptEn:`Dispense Drink`,inspectPose:{inspectCameraPos:[2.1,1.35,13],inspectCameraTarget:[3.4,1.05,10.6],fov:42}},{nodeName:`Prop_Jizo_Shrine`,zoneId:`torii_plaza`,position:[-11.8,0,10.2],rotationYDeg:35,interactionRadius:2.7,stampId:`stamp_jizo`,actionType:`offer_jizo_blessing`,sfxKind:`stamp_hanko`,animatedChildNode:null,labelZh:`旅人地藏小祠`,labelEn:`Traveler Jizo Shrine`,verbZh:`獻上山茶花並領取旅途平安祝福`,verbEn:`Offer flowers & receive traveler blessing`,promptZh:`獻花祈福`,promptEn:`Offer Flowers & Bless`,inspectPose:{inspectCameraPos:[-9.8,1.35,12.2],inspectCameraTarget:[-11.8,.75,10.2],fov:42}},{nodeName:`Prop_Tea_Pavilion`,zoneId:`zen_garden`,position:[13.4,0,5.2],rotationYDeg:-90,interactionRadius:3.2,stampId:`stamp_tea`,actionType:`whisk_matcha`,sfxKind:`matcha_whisk`,animatedChildNode:null,labelZh:`臨池宇治茶亭`,labelEn:`Engawa Tea Pavilion`,verbZh:`以竹筅手刷一碗濃郁宇治抹茶`,verbEn:`Whisk Uji Matcha tea ceremony`,promptZh:`手刷宇治抹茶`,promptEn:`Whisk Uji Matcha`,inspectPose:{inspectCameraPos:[10.4,1.75,5.2],inspectCameraTarget:[13.4,1.15,5.2],fov:44}},{nodeName:`Prop_Shishi_Odoshi`,zoneId:`zen_garden`,position:[12,0,-2.4],rotationYDeg:0,interactionRadius:2.6,stampId:`stamp_zen`,actionType:`clack_shishi_odoshi`,sfxKind:`shishi_clack`,animatedChildNode:`Shishi_Arm_Pivot`,labelZh:`枯山水鹿威竹筒`,labelEn:`Shishi-Odoshi Bamboo Fountain`,verbZh:`輕撥竹筒，聆聽清脆「咔噠」敲石聲`,verbEn:`Tip & clack bamboo deer-scarer fountain`,promptZh:`撥動鹿威竹筒`,promptEn:`Clack Bamboo Fountain`,inspectPose:{inspectCameraPos:[9.8,1.35,-.8],inspectCameraTarget:[12,.55,-2.4],fov:40}},{nodeName:`Prop_Inari_Shrine`,zoneId:`inari_shrine`,position:[12.2,.6,-12.4],rotationYDeg:0,interactionRadius:3.3,stampId:`stamp_shrine`,actionType:`ring_bell_omikuji`,sfxKind:`suzu_bell`,animatedChildNode:`Shrine_Suzu_Pivot`,labelZh:`稻荷神社本殿`,labelEn:`Inari Fox Shrine`,verbZh:`搖響黃銅本坪鈴並抽取日本御神籤`,verbEn:`Ring brass Suzu bell & draw Japanese Omikuji fortune slip`,promptZh:`搖鈴抽御神籤`,promptEn:`Ring Bell & Draw Omikuji`,inspectPose:{inspectCameraPos:[12.2,2.45,-8.5],inspectCameraTarget:[12.2,1.95,-12.4],fov:44}},{nodeName:`Prop_Ema_Board`,zoneId:`inari_shrine`,position:[8.6,.6,-10.8],rotationYDeg:28,interactionRadius:2.7,stampId:`stamp_ema`,actionType:`hang_ema`,sfxKind:`stamp_hanko`,animatedChildNode:null,labelZh:`祈願繪馬架`,labelEn:`Ema Wooden Prayer Rack`,verbZh:`寫下並掛上一塊日本旅途心願繪馬`,verbEn:`Hang a Japan trip wish Ema wooden plaque`,promptZh:`掛上祈願繪馬`,promptEn:`Hang Wish Ema`,inspectPose:{inspectCameraPos:[10.6,1.95,-9.2],inspectCameraTarget:[8.6,1.45,-10.8],fov:42}},{nodeName:`Prop_Onsen_Pool`,zoneId:`onsen_grove`,position:[-12.6,0,-10.8],rotationYDeg:0,interactionRadius:3.4,stampId:`stamp_onsen`,actionType:`soak_onsen`,sfxKind:`onsen_splash`,animatedChildNode:null,labelZh:`露天柚子秘湯`,labelEn:`Yuzu Rotenburo Hot Spring`,verbZh:`泡進暖霧繚繞的露天柚子溫泉放鬆身心`,verbEn:`Soak in steaming Yuzu Rotenburo hot spring`,promptZh:`泡露天柚子秘湯`,promptEn:`Soak in Yuzu Onsen`,inspectPose:{inspectCameraPos:[-9.8,2.35,-7.4],inspectCameraTarget:[-12.6,.55,-10.8],fov:46}}],ne={Prop_Torii_Gate:x[0],Prop_Vending_Machine:x[1],Prop_Jizo_Shrine:x[2],Prop_Tea_Pavilion:x[3],Prop_Shishi_Odoshi:x[4],Prop_Inari_Shrine:x[5],Prop_Ema_Board:x[6],Prop_Onsen_Pool:x[7]},S=[{index:0,nodeName:`Collectible_Crane_0`,zoneId:`torii_plaza`,position:[-4.2,1.25,14.4],collectRadius:1.7,titleZh:`初遇之鶴`,titleEn:`Crane of First Steps`,hintZh:`停駐在朱紅明神鳥居正前方的參道入口`,hintEn:`Hovering right before the Vermilion Myōjin Torii gate`},{index:1,nodeName:`Collectible_Crane_1`,zoneId:`torii_plaza`,position:[4.6,1.25,12],collectRadius:1.7,titleZh:`深夜霓虹鶴`,titleEn:`Midnight Jihanki Crane`,hintZh:`在溫暖發光的復古自販機身旁翩然盤旋`,hintEn:`Orbiting beside the softly glowing retro vending machine`},{index:2,nodeName:`Collectible_Crane_2`,zoneId:`torii_plaza`,position:[-10.8,1.25,11.4],collectRadius:1.7,titleZh:`垂櫻守望鶴`,titleEn:`Weeping Sakura Crane`,hintZh:`飄浮於西南角垂櫻花枝與地藏小祠之間`,hintEn:`Drifting beneath the weeping sakura near the Jizo shrine`},{index:3,nodeName:`Collectible_Crane_3`,zoneId:`zen_garden`,position:[10.1,1.85,4.8],collectRadius:1.75,titleZh:`拱橋錦鯉鶴`,titleEn:`Taiko-Bashi Bridge Crane`,hintZh:`高懸在錦鯉池朱紅拱橋最頂端`,hintEn:`Poised above the crest of the arched Taiko-bashi footbridge`},{index:4,nodeName:`Collectible_Crane_4`,zoneId:`zen_garden`,position:[13.2,1.35,-3.4],collectRadius:1.7,titleZh:`枯山白砂鶴`,titleEn:`Karesansui Gravel Crane`,hintZh:`靜靜懸浮於白川枯山水砂紋與鹿威之側`,hintEn:`Floating gently above the raked Shirakawa zen gravel waves`},{index:5,nodeName:`Collectible_Crane_5`,zoneId:`inari_shrine`,position:[14.8,1.85,-13.6],collectRadius:1.75,titleZh:`稻荷雲頂鶴`,titleEn:`Inari Terrace Crane`,hintZh:`藏身於稻荷神社本殿東北側高台後緣`,hintEn:`Perched behind the elevated Inari Fox Shrine sanctuary`},{index:6,nodeName:`Collectible_Crane_6`,zoneId:`onsen_grove`,position:[-12.2,1.25,-1.8],collectRadius:1.7,titleZh:`嵐山竹影鶴`,titleEn:`Arashiyama Bamboo Crane`,hintZh:`穿行於翠綠孟宗竹林的石板小徑中央`,hintEn:`Gliding down the central stone footpath through the Moso bamboo grove`},{index:7,nodeName:`Collectible_Crane_7`,zoneId:`onsen_grove`,position:[-14.2,1.35,-12.6],collectRadius:1.7,titleZh:`柚霧秘湯鶴`,titleEn:`Yuzu Steam Crane`,hintZh:`在露天柚子秘湯的暖白蒸汽中閃爍金光`,hintEn:`Shimmering inside the warm mist above the Yuzu Rotenburo`}],re=[{id:`Torii_Kasuga_L`,kind:`torii_kasuga`,zoneId:`torii_plaza`,position:[-6.4,1.45,12.8],poolY:.02,haloRadius:.88,poolRadius:1.95,colorHex:`#ffb65c`,intensity:1.05,emissiveNodeHint:`Emissive_JP_Lantern_Torii_L`},{id:`Torii_Kasuga_R`,kind:`torii_kasuga`,zoneId:`torii_plaza`,position:[-2,1.45,12.8],poolY:.02,haloRadius:.88,poolRadius:1.95,colorHex:`#ffb65c`,intensity:1.05,emissiveNodeHint:`Emissive_JP_Lantern_Torii_R`},{id:`Path_Yukimi_01`,kind:`path_yukimi`,zoneId:`torii_plaza`,position:[-1.2,1.05,9.4],poolY:.02,haloRadius:.68,poolRadius:1.55,colorHex:`#ffb459`,intensity:.88,emissiveNodeHint:`Emissive_JP_Lantern_Path_01`},{id:`Path_Yukimi_02`,kind:`path_yukimi`,zoneId:`torii_plaza`,position:[6.4,1.05,8.8],poolY:.02,haloRadius:.68,poolRadius:1.55,colorHex:`#ffb459`,intensity:.88,emissiveNodeHint:`Emissive_JP_Lantern_Path_02`},{id:`Path_Yukimi_03`,kind:`path_yukimi`,zoneId:`zen_garden`,position:[9.2,1.05,.6],poolY:.02,haloRadius:.68,poolRadius:1.55,colorHex:`#ffb459`,intensity:.88,emissiveNodeHint:`Emissive_JP_Lantern_Path_03`},{id:`Path_Yukimi_04`,kind:`path_yukimi`,zoneId:`inari_shrine`,position:[11,1.65,-8.8],poolY:.62,haloRadius:.72,poolRadius:1.6,colorHex:`#ffb65c`,intensity:.94,emissiveNodeHint:`Emissive_JP_Lantern_Path_04`},{id:`Path_Yukimi_05`,kind:`path_yukimi`,zoneId:`inari_shrine`,position:[13.4,1.65,-8.8],poolY:.62,haloRadius:.72,poolRadius:1.6,colorHex:`#ffb65c`,intensity:.94,emissiveNodeHint:`Emissive_JP_Lantern_Path_05`},{id:`Path_Yukimi_06`,kind:`path_yukimi`,zoneId:`onsen_grove`,position:[-9.8,1.05,2],poolY:.02,haloRadius:.68,poolRadius:1.55,colorHex:`#ffb459`,intensity:.88,emissiveNodeHint:`Emissive_JP_Lantern_Path_06`},{id:`Path_Yukimi_07`,kind:`path_yukimi`,zoneId:`onsen_grove`,position:[-10.4,1.05,-7.8],poolY:.02,haloRadius:.68,poolRadius:1.55,colorHex:`#ffb459`,intensity:.88,emissiveNodeHint:`Emissive_JP_Lantern_Path_07`},{id:`Path_Yukimi_08`,kind:`path_yukimi`,zoneId:`onsen_grove`,position:[-14.6,1.05,-9.8],poolY:.02,haloRadius:.74,poolRadius:1.75,colorHex:`#ffb65c`,intensity:.95,emissiveNodeHint:`Emissive_JP_Lantern_Onsen`},{id:`Vending_Display`,kind:`vending`,zoneId:`torii_plaza`,position:[3.4,1.15,10.6],poolY:.02,haloRadius:1.05,poolRadius:2.15,colorHex:`#fff1d8`,intensity:1.15,emissiveNodeHint:`Emissive_JP_Vending_Display`},{id:`Tea_Pavilion_Chochin`,kind:`chochin`,zoneId:`zen_garden`,position:[13.4,2.35,5.2],poolY:.34,haloRadius:.92,poolRadius:2.25,colorHex:`#ffae54`,intensity:1.1,emissiveNodeHint:`Emissive_JP_Chochin`},{id:`Inari_Shrine_Lantern_L`,kind:`shrine_lantern`,zoneId:`inari_shrine`,position:[10.8,2.1,-11.6],poolY:.62,haloRadius:.85,poolRadius:1.85,colorHex:`#ffb258`,intensity:1.08,emissiveNodeHint:`Emissive_JP_Lantern_Shrine_L`},{id:`Inari_Shrine_Lantern_R`,kind:`shrine_lantern`,zoneId:`inari_shrine`,position:[13.6,2.1,-11.6],poolY:.62,haloRadius:.85,poolRadius:1.85,colorHex:`#ffb258`,intensity:1.08,emissiveNodeHint:`Emissive_JP_Lantern_Shrine_R`},{id:`Jizo_Lantern`,kind:`jizo_lantern`,zoneId:`torii_plaza`,position:[-11,1.1,10.8],poolY:.02,haloRadius:.66,poolRadius:1.45,colorHex:`#ffb459`,intensity:.86,emissiveNodeHint:`Emissive_JP_Lantern_Jizo`}],C={waterMeshName:`Japan_Koi_Pond_Water`,center:[11.8,-.22,4.9],rx:2.2,rz:2.6,boundsXZ:{minX:8.8,maxX:15.4,minZ:1,maxZ:8.6},waterY:-.16,basinFloorY:-.55,stoneRimY:.04,lilyPadCount:9,lotusBlossomCount:3,koiFish:[{index:0,nodeName:`Koi_Fish_0`,varietyZh:`紅白錦鯉`,varietyEn:`Kohaku`,bodyHex:`#f5f2eb`,accentHex:`#d93822`,orbitPhaseRad:0,orbitRadiusScale:.88,angularSpeedRadPerSec:.34,yOffset:0},{index:1,nodeName:`Koi_Fish_1`,varietyZh:`大正三色`,varietyEn:`Taisho Sanke`,bodyHex:`#f2ede4`,accentHex:`#c8341e`,orbitPhaseRad:1.26,orbitRadiusScale:.72,angularSpeedRadPerSec:.38,yOffset:-.02},{index:2,nodeName:`Koi_Fish_2`,varietyZh:`山吹黃金`,varietyEn:`Yamabuki Ogon`,bodyHex:`#ebb43d`,accentHex:`#f9df8b`,orbitPhaseRad:2.51,orbitRadiusScale:.95,angularSpeedRadPerSec:.31,yOffset:.01},{index:3,nodeName:`Koi_Fish_3`,varietyZh:`昭和三色`,varietyEn:`Showa`,bodyHex:`#25262b`,accentHex:`#dc4524`,orbitPhaseRad:3.77,orbitRadiusScale:.64,angularSpeedRadPerSec:.42,yOffset:-.03},{index:4,nodeName:`Koi_Fish_4`,varietyZh:`丹頂錦鯉`,varietyEn:`Tancho`,bodyHex:`#faf8f4`,accentHex:`#cc291b`,orbitPhaseRad:5.03,orbitRadiusScale:.8,angularSpeedRadPerSec:.36,yOffset:-.01}]},ie={waterMeshName:`Japan_Onsen_Water`,propNodeName:`Prop_Onsen_Pool`,center:[-12.6,0,-10.8],width:5.4,depth:4.6,waterY:.22,steamOrigin:[-12.6,.25,-10.8],yuzuCount:6,emissiveGlowNode:`Emissive_JP_Onsen_Glow`},ae={thresholds:[{id:`Threshold_South_Torii`,position:[-4.2,0,7.5],direction:`+Z`,width:2.6},{id:`Threshold_SouthEast_Vending`,position:[3.4,0,7.5],direction:`+Z`,width:2.2},{id:`Threshold_East_Bridge`,position:[8,0,4.8],direction:`+X`,width:2.2},{id:`Threshold_West_Bamboo`,position:[-8,0,.5],direction:`-X`,width:2},{id:`Threshold_NorthWest_Onsen`,position:[-8,0,-5.5],direction:`-X`,width:2}],taikoBashiBridge:{nodeName:`Japan_Arch_Bridge`,xRange:[8.2,11.8],centerZ:4.8,width:1.55,crestY:.72,eastLandingY:.32},karesansuiZenGarden:{boundsXZ:{minX:9,maxX:15.6,minZ:-5.2,maxZ:-.2},surfaceY:.02,iwakuraStoneCount:3},inariShrineTerrace:{boundsXZ:{minX:6.8,maxX:16.4,minZ:-15.8,maxZ:-8.4},topY:.6,stairsBoundsXZ:{minX:10.8,maxX:13.6,minZ:-8.4,maxZ:-6.6},stairsStartY:0,stairsEndY:.6,senbonToriiPositions:[[12.2,.14,-7],[12.2,.38,-7.8],[12.2,.6,-8.6]]},bambooGrove:{boundsXZ:{minX:-16.2,maxX:-8.8,minZ:-6,maxZ:5.2},clearPathXRange:[-12.6,-10.6],culmCount:34},weepingSakuraTrees:[{id:`Weeping_Sakura_SW`,position:[-13.6,0,12.6],zoneId:`torii_plaza`},{id:`Weeping_Sakura_NE`,position:[15.8,.6,-9.8],zoneId:`inari_shrine`}],perimeterTrees:[{id:`Tree_JP_Momiji_SW`,species:`momiji`,position:[-16,0,14.5]},{id:`Tree_JP_BlackPine_SE`,species:`black_pine`,position:[15.5,0,13.8]},{id:`Tree_JP_Momiji_NE`,species:`momiji`,position:[16,0,-15]},{id:`Tree_JP_BlackPine_NW`,species:`black_pine`,position:[-16.2,0,-14.8]},{id:`Tree_JP_BlackPine_N1`,species:`black_pine`,position:[-2.5,0,-14.8]},{id:`Tree_JP_Momiji_N2`,species:`momiji`,position:[4.5,0,-14.5]}]},w=[{id:`stamp_torii`,propName:`Prop_Torii_Gate`,zoneId:`torii_plaza`,kanji:`鳥`,sealCalligraphy:`明神參道`,vermilionHex:`#c73222`,titleZh:`朱紅鳥居御朱印`,titleEn:`Vermilion Torii Seal`,loreZh:`一禮入聖域，石燈初明處，凡塵與靜謐從此分界。`,loreEn:`One quiet bow beneath cinnabar timber where the lantern-lit sanctuary begins.`},{id:`stamp_vending`,propName:`Prop_Vending_Machine`,zoneId:`torii_plaza`,kanji:`飲`,sealCalligraphy:`深夜自販`,vermilionHex:`#cf3f28`,titleZh:`深夜自販機記念印`,titleEn:`Midnight Jihanki Seal`,loreZh:`街角一盞白光與暖手玉米濃湯，是日本夜行旅人最溫柔的慰藉。`,loreEn:`A glowing street-corner beacon dispensing warm cans into crisp Kyoto night air.`},{id:`stamp_jizo`,propName:`Prop_Jizo_Shrine`,zoneId:`torii_plaza`,kanji:`護`,sealCalligraphy:`旅人地藏`,vermilionHex:`#b82e24`,titleZh:`地藏旅途平安印`,titleEn:`Traveler Jizo Seal`,loreZh:`紅兜映青苔，地藏菩薩靜立垂櫻下，默默守候每一位遠行旅人。`,loreEn:`Clad in a scarlet bib beneath weeping sakura, guarding every traveler along the way.`},{id:`stamp_tea`,propName:`Prop_Tea_Pavilion`,zoneId:`zen_garden`,kanji:`茶`,sealCalligraphy:`宇治一服`,vermilionHex:`#b83526`,titleZh:`臨池宇治茶亭印`,titleEn:`Uji Tea Ceremony Seal`,loreZh:`茶筅輕點翠沫生，一期一會的微苦回甘與錦鯉水影共融。`,loreEn:`Hand-whisked jade foam savored beside koi ripples — ichigo ichie in a single bowl.`},{id:`stamp_zen`,propName:`Prop_Shishi_Odoshi`,zoneId:`zen_garden`,kanji:`禪`,sealCalligraphy:`枯山水音`,vermilionHex:`#a83226`,titleZh:`枯山水鹿威禪印`,titleEn:`Karesansui Zen Seal`,loreZh:`竹筒盈滿傾落，「咔噠」一聲劃破白川砂海，萬念歸於澄明。`,loreEn:`A crisp bamboo clack ripples across raked Shirakawa gravel, quieting every stray thought.`},{id:`stamp_shrine`,propName:`Prop_Inari_Shrine`,zoneId:`inari_shrine`,kanji:`稻`,sealCalligraphy:`稻荷神佑`,vermilionHex:`#d12c1d`,titleZh:`稻荷本殿御朱印`,titleEn:`Inari Sanctuary Seal`,loreZh:`二禮二拍手一禮，黃銅鈴韻響徹千本鳥居，神狐為你銜來吉兆。`,loreEn:`Two bows, two claps, one bow — the brass Suzu rings and the stone kitsune bless your path.`},{id:`stamp_ema`,propName:`Prop_Ema_Board`,zoneId:`inari_shrine`,kanji:`願`,sealCalligraphy:`心願繪馬`,vermilionHex:`#c93a24`,titleZh:`繪馬祈願奉納印`,titleEn:`Wish Ema Plaque Seal`,loreZh:`檜木小牌隨山風輕叩，把下一次飛往日本的夢想穩穩託付雲端。`,loreEn:`Hinoki plaques chime softly in the evening breeze, carrying your next Japan journey skyward.`},{id:`stamp_onsen`,propName:`Prop_Onsen_Pool`,zoneId:`onsen_grove`,kanji:`湯`,sealCalligraphy:`柚子秘湯`,vermilionHex:`#bd3124`,titleZh:`嵐山柚子秘湯印`,titleEn:`Yuzu Rotenburo Seal`,loreZh:`竹影婆娑、柚香浮泉，在熱氣蒸騰的火山石池中洗盡萬里疲憊。`,loreEn:`Fragrant golden yuzu drift across geothermal mist framed by swaying Arashiyama bamboo.`}],oe={stamp_torii:w[0],stamp_vending:w[1],stamp_jizo:w[2],stamp_tea:w[3],stamp_zen:w[4],stamp_shrine:w[5],stamp_ema:w[6],stamp_onsen:w[7]},T=[{id:`omikuji_01`,number:1,slipLabelZh:`第一番`,slipLabelEn:`No. 1`,rankZh:`大吉`,rankEn:`Great Blessing`,rankRomaji:`Daikichi`,accentHex:`#d13423`,poemZh:`曉霧開嵐山，千本朱門映晴光，所行皆遇春。`,poemEn:`Dawn mist parts over Arashiyama; sunlit vermilion gates open onto spring at every turn.`,meaningZh:`天時地利人和齊聚！無論是計畫已久的日本獨旅，還是醞釀中的新目標，此刻正是出發的最佳吉日。`,meaningEn:`Everything aligns in your favor. Whether booking a long-awaited Kyoto escape or starting a bold new chapter, launch now with confidence.`,luckySpotZh:`伏見稻荷大社・清晨四辻展望台`,luckySpotEn:`Fushimi Inari Yotsutsuji Overlook at dawn`,luckyItemZh:`朱紅手繪御朱印帳`,luckyItemEn:`Vermilion cloth-bound Goshuincho`,travelTipZh:`早上七點前踏入千本鳥居，獨享整條灑滿斜陽的無人參道。`,travelTipEn:`Arrive at Senbon Torii before 7:00 AM to stroll the glowing vermilion corridor in peaceful solitude.`},{id:`omikuji_02`,number:2,slipLabelZh:`第二番`,slipLabelEn:`No. 2`,rankZh:`大吉`,rankEn:`Great Blessing`,rankRomaji:`Daikichi`,accentHex:`#d97b29`,poemZh:`錦鯉躍清波，燈火照茶席不歇，遠客得佳緣。`,poemEn:`Koi leap through lantern-lit waters; warm teahouse glow welcomes serendipitous encounters.`,meaningZh:`貴人運與旅途奇遇極旺！一次隨性的轉角探店或溫柔寒暄，將為你帶來意想不到的驚喜與靈感。`,meaningEn:`Serendipity sparkles on your road. Ducking into an unplanned side-street café or warm conversation will bring an unforgettable highlight.`,luckySpotZh:`宇治平等院表參道老字號茶室`,luckySpotEn:`Historic Uji tea house along Byodoin Omotesando`,luckyItemZh:`現刷手造宇治抹茶碗`,luckyItemEn:`Hand-thrown stoneware matcha chawan`,travelTipZh:`別只逛主街——走進鴨川旁的小巷，最美味的烤糰子與手沖咖啡都在那裡。`,travelTipEn:`Step one alley off the Kamo River promenade; the best charcoal-grilled dango and kissaten coffee hide just out of sight.`},{id:`omikuji_03`,number:3,slipLabelZh:`第三番`,slipLabelEn:`No. 3`,rankZh:`中吉`,rankEn:`Middle Blessing`,rankRomaji:`Chūkichi`,accentHex:`#c84b31`,poemZh:`風過翠竹林，一聲鹿威醒夢心，步穩路自寬。`,poemEn:`Breeze rustles emerald bamboo; one crisp shishi-odoshi clack clears the mind and widens the path.`,meaningZh:`步伐沉穩而踏實，不必急於趕路。放慢行程節奏，細細感受風景與茶香，好運自然悄悄跟隨。`,meaningEn:`Steady, unhurried rhythm brings the richest reward. Leave breathing room in your itinerary and fortune will quietly meet you.`,luckySpotZh:`嵐山天龍寺曹源池庭園`,luckySpotEn:`Sogenchi Pond Garden at Tenryu-ji, Arashiyama`,luckyItemZh:`京都竹編工藝茶匙`,luckyItemEn:`Hand-carved Kyoto bamboo chashaku`,travelTipZh:`每天只排兩個重點景點，把下午留給坐在庭園緣廊發呆半小時。`,travelTipEn:`Cap your itinerary at two anchors a day and guard thirty minutes just to sit on a temple engawa.`},{id:`omikuji_04`,number:4,slipLabelZh:`第四番`,slipLabelEn:`No. 4`,rankZh:`中吉`,rankEn:`Middle Blessing`,rankRomaji:`Chūkichi`,accentHex:`#4f9c92`,poemZh:`夜雪浮柚香，秘湯一池融霜寒，明日百事安。`,poemEn:`Yuzu fragrance rises through night steam; one warm soak melts winter frost and steadies tomorrow.`,meaningZh:`身心修復與靈感回充之兆！好好犒賞努力已久的自己，一頓熱食與徹底休息會讓你滿血復活。`,meaningEn:`A sign of deep renewal. Reward your recent effort with unhurried rest and warm comfort food — clarity returns effortlessly.`,luckySpotZh:`箱根或城崎的木造露天溫泉旅館`,luckySpotEn:`Wooden rotenburo ryokan in Hakone or Kinosaki`,luckyItemZh:`今治棉質溫泉小毛巾`,luckyItemEn:`Soft Imabari cotton onsen tenugui`,travelTipZh:`深夜散步時不妨在街角自販機買一罐熱玉米濃湯暖手，幸福感瞬間滿格。`,travelTipEn:`Grab a hot corn soup from a glowing midnight jihanki to warm your palms on the walk back to the ryokan.`},{id:`omikuji_05`,number:5,slipLabelZh:`第五番`,slipLabelEn:`No. 5`,rankZh:`小吉`,rankEn:`Small Blessing`,rankRomaji:`Shōkichi`,accentHex:`#7d9e64`,poemZh:`垂櫻落苔石，小徑深處有清泉，微光亦照人。`,poemEn:`Weeping sakura petals rest on mossy stone; even a modest lantern lights the whole garden path.`,meaningZh:`平凡細節藏著溫柔小確幸！留意身邊微小而美好的片刻，今日的好運往往由一件小事開始。`,meaningEn:`Quiet delights gather in the small details. Notice the little kindnesses around you — they blossom into lasting joy.`,luckySpotZh:`京都哲學之道沿溪石板小徑`,luckySpotEn:`Stone-lined canal walk along Kyoto's Philosopher's Path`,luckyItemZh:`季節限定櫻花和菓子`,luckyItemEn:`Seasonal sakura wagashi sweet`,travelTipZh:`隨身多備幾枚 100 日圓硬幣，參拜賽錢、車站寄物與買自販機飲品都超順手。`,travelTipEn:`Keep a small stash of 100-yen coins handy for shrine offerings, coin lockers, and late-night vending machines.`},{id:`omikuji_06`,number:6,slipLabelZh:`第六番`,slipLabelEn:`No. 6`,rankZh:`小吉`,rankEn:`Small Blessing`,rankRomaji:`Shōkichi`,accentHex:`#b38844`,poemZh:`雨打瓦簷輕，紙傘徐行石階路，靜待雲開時。`,poemEn:`Rain taps gently on dark kawara tiles; walk calmly beneath a paper umbrella until the clouds part.`,meaningZh:`雨天亦是絕美風景！偶爾的延誤或改道並非阻礙，而是引領你看見更詩意景致的巧妙安排。`,meaningEn:`Rain turns cedar and stone luminous. Any brief detour or pause is simply guiding you toward a more poetic view.`,luckySpotZh:`祇園白川與二年坂的雨後石疊道`,luckySpotEn:`Rain-glossed flagstones of Gion Shirakawa & Ninenzaka`,luckyItemZh:`透明便利店雨傘與熱焙茶`,luckyItemEn:`Clear konbini umbrella & hot roasted hojicha`,travelTipZh:`下雨天反而是拍神社與枯山水倒影的最佳時刻，青苔色澤會格外飽滿迷人。`,travelTipEn:`Embrace rainy mornings in Kyoto — wet basalt flagstones and moss gardens glow with cinema-grade color.`},{id:`omikuji_07`,number:7,slipLabelZh:`第七番`,slipLabelEn:`No. 7`,rankZh:`吉`,rankEn:`Good Fortune`,rankRomaji:`Kichi`,accentHex:`#c45e3d`,poemZh:`暮色染楓紅，繪馬輕響寄心願，歸程滿星輝。`,poemEn:`Dusk paints the maples crimson; wish plaques chime gently beneath a canopy of evening stars.`,meaningZh:`心誠則靈、願望漸成！把想達成的目標化為具體小行動，秋收時節將迎來豐碩成果。`,meaningEn:`Sincere intentions take root. Break your dream into gentle, tangible steps and watch it ripen steadily.`,luckySpotZh:`永觀堂或清水寺夜間點燈參道`,luckySpotEn:`Autumn night-illuminated path at Eikando or Kiyomizu-dera`,luckyItemZh:`親筆寫下心願的檜木繪馬`,luckyItemEn:`Hand-inscribed hinoki wish Ema plaque`,travelTipZh:`黃昏「藍調時刻」重遊剛走過的神社，點亮石燈籠後的氛圍截然不同。`,travelTipEn:`Revisit a shrine at blue hour — once the stone lanterns flicker on, familiar cedar and stone feel brand new.`},{id:`omikuji_08`,number:8,slipLabelZh:`第八番`,slipLabelEn:`No. 8`,rankZh:`吉`,rankEn:`Good Fortune`,rankRomaji:`Kichi`,accentHex:`#597ea8`,poemZh:`紙鶴乘風起，八方善緣聚一庭，四季常相伴。`,poemEn:`Origami cranes ride the evening breeze, gathering good ties from every direction across all four seasons.`,meaningZh:`和樂順遂、圓滿調和！北歐木屋的溫暖與京都庭園的雅緻在你心中融為一體，所念皆有回響。`,meaningEn:`Harmony and quiet fulfillment surround you — warmth and stillness balance effortlessly in every season ahead.`,luckySpotZh:`鴨川三角洲跳烏龜石看日落`,luckySpotEn:`Sunset on the Kamo River Delta turtle stepping stones`,luckyItemZh:`金色手作和紙折鶴吊飾`,luckyItemEn:`Golden washi origami crane charm`,travelTipZh:`集齊八枚御朱印或八隻金色紙鶴，就能點亮整座庭園的夜間「燈籠祭典」模式！`,travelTipEn:`Collect all 8 Goshuin stamps or 8 golden origami cranes to unlock the sanctuary-wide Matsuri Lantern Festival!`}],E=[{id:`corn_soup`,nameZh:`熱玉米濃湯`,nameEn:`Corn Soup`,temp:`hot`,priceYen:140,icon:`🌽`,canHex:`#e2b53b`,accentHex:`#c94024`,noteZh:`暖手必備！香甜北海道粟米粒粒分明，深夜漫步一口入魂。`,noteEn:`Velvety Hokkaido sweet corn potage in a piping-hot steel can — the ultimate midnight pocket warmer.`},{id:`uji_matcha_latte`,nameZh:`宇治抹茶拿鐵`,nameEn:`Uji Matcha Latte`,temp:`hot`,priceYen:160,icon:`🍵`,canHex:`#5b8a4d`,accentHex:`#f0e8d5`,noteZh:`石磨京都宇治一番茶配絲滑鮮乳，微苦茶韻溫潤回甘。`,noteEn:`Stone-milled Kyoto Uji first-harvest matcha blended with silky milk and a clean umami finish.`},{id:`boss_craft_coffee`,nameZh:`微糖黑咖啡`,nameEn:`Boss Craft Coffee`,temp:`hot`,priceYen:130,icon:`☕`,canHex:`#33241b`,accentHex:`#c79b57`,noteZh:`日本職人深焙香氣，微甜不膩，為夜間庭園探險注入精神。`,noteEn:`Japanese dark-roast craft coffee with a whisper of sweetness — crisp, smoky, and endlessly soothing.`},{id:`ramune`,nameZh:`彈珠汽水`,nameEn:`Ramune`,temp:`cold`,priceYen:150,icon:`🫧`,canHex:`#63b8e8`,accentHex:`#ffffff`,noteZh:`按下玻璃彈珠「啵」一聲氣泡湧出，瞬間回到京都夏日祭典。`,noteEn:`Pop the glass marble for an icy citrus-fizz rush straight out of a summer Kyoto matsuri.`},{id:`hojicha`,nameZh:`焙茶`,nameEn:`Hojicha`,temp:`hot`,priceYen:130,icon:`🫖`,canHex:`#8d5b34`,accentHex:`#e6c89e`,noteZh:`炭火慢焙茶莖釋放焦糖堅果暖香，低咖啡因最適合深夜品茗。`,noteEn:`Charcoal-roasted Kyoto tea stems with toasted caramel-wood notes — gentle and comforting at midnight.`},{id:`white_peach_cider`,nameZh:`白桃梳打`,nameEn:`White Peach Cider`,temp:`cold`,priceYen:150,icon:`🍑`,canHex:`#f2b5c4`,accentHex:`#fff5f7`,noteZh:`岡山清水白桃果汁佐細緻微氣泡，清甜芳醇如春風拂面。`,noteEn:`Fragrant Okayama white peach nectar lifted by fine sparkling bubbles — crisp, juicy, and floral.`}],se={estateOverview:{position:[24,20.5,25.5],target:[0,1.2,.4],fov:34,minDistance:8.5,maxDistance:52},titleHero:{position:[-12.5,8.8,24.5],target:[-1.6,1.8,6.2],fov:38},initialWalkSpawn:{position:[-4.2,0,15],lookTarget:[-4.2,1.8,10.5],floorY:0}},D={expandedWalkBoundsXZ:v.expandedWalkBoundsXZ,craneAutoCollectRadius:1.7,defaultPropInteractRadius:3,hopImpulseHeight:.42,hopDurationMs:420},O={worldBoundsXZ:v.outerEstateBoundsXZ,innerCabinBoundsXZ:v.innerCabinCutoutXZ,zonePolygons:{torii_plaza:[[-15,8],[6,8],[6,16.5],[-15,16.5]],zen_garden:[[8.2,-5.4],[17,-5.4],[17,11.5],[8.2,11.5]],inari_shrine:[[6.4,-16.2],[16.6,-16.2],[16.6,-6.4],[6.4,-6.4]],onsen_grove:[[-17,-16],[-8.2,-16],[-8.2,5],[-17,5]]},steppingStoneLoop:[[-4.2,7.5],[-4.2,12.2],[3.4,10.6],[8.4,4.8],[13.4,5.2],[12,-2.4],[12.2,-7.5],[12.2,-12.4],[0,-13.8],[-12.6,-10.8],[-11.6,-2],[-11.8,10.2],[-4.2,12.2]]},k={schemaVersion:`1.0.0`,project:`Japandi Open-World Sanctuary — Nordic Cabin & Kyoto Arashiyama Estate`,routeBase:`/home/`,coordinateSystem:ee,estateBounds:v,structuralGroups:y,zones:b,props:x,collectibleCranes:S,lanternGlows:re,waterFeatures:{koiPond:C,onsenPool:ie},terrainFeatures:ae,goshuinStamps:w,cameraPresets:se,walkConstraints:D,minimap:O};function A(e,t){let n=v.innerCabinCutoutXZ;return e>=n.minX&&e<=n.maxX&&t>=n.minZ&&t<=n.maxZ}function j(e,t){let{minX:n,minZ:r,width:i,depth:a}=O.worldBoundsXZ;return[(e-n)/i,(t-r)/a]}function M(e,t,n){let r=e<n.minX?n.minX-e:e>n.maxX?e-n.maxX:0,i=t<n.minZ?n.minZ-t:t>n.maxZ?t-n.maxZ:0;return r*r+i*i}function N(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||A(e,t))return null;let n=v.outerEstateBoundsXZ;if(e<n.minX||e>n.maxX||t<n.minZ||t>n.maxZ)return null;for(let n of b){let r=n.boundsXZ;if(e>=r.minX&&e<=r.maxX&&t>=r.minZ&&t<=r.maxZ)return n.id}let r=b[0].id,i=1/0;for(let n of b){let a=M(e,t,n.boundsXZ);a<i&&(i=a,r=n.id)}return r}var ce=[`Prop_Torii_Gate`,`Prop_Vending_Machine`,`Prop_Jizo_Shrine`,`Prop_Tea_Pavilion`,`Prop_Shishi_Odoshi`,`Prop_Inari_Shrine`,`Prop_Ema_Board`,`Prop_Onsen_Pool`],le=[[-4.2,1.25,14.4],[4.6,1.25,12],[-10.8,1.25,11.4],[10.1,1.85,4.8],[13.2,1.35,-3.4],[14.8,1.85,-13.6],[-12.2,1.25,-1.8],[-14.2,1.35,-12.6]],ue=11.8,de=-.22,fe=4.9,pe=2.1,me=2.4,he=[-12.6,.25,-10.8],ge=44,_e=28,P=24,ve=9,ye=7.45,be=196,F=[{pos:[-6.4,1.45,12.8],groundY:0,haloRadius:.72,poolRadius:1.85,weight:.34,colorMix:.05,group:0},{pos:[-2,1.45,12.8],groundY:0,haloRadius:.72,poolRadius:1.85,weight:.34,colorMix:.05,group:0},{pos:[-1.2,1.05,9.4],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[6.4,1.05,8.8],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[9.2,1.05,.6],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[11,1.65,-8.8],groundY:.6,haloRadius:.64,poolRadius:1.6,weight:.31,colorMix:.05,group:0},{pos:[13.4,1.65,-8.8],groundY:.6,haloRadius:.64,poolRadius:1.6,weight:.31,colorMix:.05,group:0},{pos:[-9.8,1.05,2],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[-10.4,1.05,-7.8],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[-14.6,1.05,-9.8],groundY:0,haloRadius:.68,poolRadius:1.75,weight:.32,colorMix:.12,group:0},{pos:[3.4,1.15,10.6],groundY:0,haloRadius:.96,poolRadius:2.15,weight:.26,colorMix:.85,group:1},{pos:[13.4,2.35,5.2],groundY:.32,haloRadius:.84,poolRadius:2.05,weight:.36,colorMix:.35,group:0},{pos:[10.8,2.1,-11.6],groundY:.6,haloRadius:.72,poolRadius:1.85,weight:.35,colorMix:.28,group:0},{pos:[13.6,2.1,-11.6],groundY:.6,haloRadius:.72,poolRadius:1.85,weight:.35,colorMix:.28,group:0},{pos:[-11,1.1,10.8],groundY:0,haloRadius:.64,poolRadius:1.6,weight:.3,colorMix:.1,group:0}];function xe(e){return e<0?0:e>1?1:e}function Se(e){return Number.isFinite(e)?(e%4+4)%4:2}function Ce(e,t,n){let r=xe((n-e)/(t-e));return r*r*(3-2*r)}function I(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function we(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function L(e){return Array.isArray(e)?e:[e]}function R(e,t){return L(e.material).some(e=>t(e.name||``))}function Te(e){let t=e.name||``,n=e.parent?.name||``;return t.includes(`Glass`)||n.includes(`Glass`)?!0:R(e,e=>e===`Mat_JP_Glass_Vending`||e.startsWith(`Mat_JP_Glass`)||e.startsWith(`Mat_Glass_`))}function Ee(e){let t=e.name||``,n=e.parent?.name||``;return t===`Japan_Koi_Pond_Water`||n===`Japan_Koi_Pond_Water`||t===`Japan_Onsen_Water`||n===`Japan_Onsen_Water`}function De(e,n,r,i){if(i||!(e instanceof t))return e;let a=e.name||``;if(a.includes(`Glass`)||a.includes(`Water`))return e;let o=n.get(e.uuid);if(o)return o;let s=new h({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(s.userData,e.userData),n.set(e.uuid,s),r.add(e),s}function Oe(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof m?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function ke(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof m)return r;let i=null;return r.traverse(e=>{!i&&e instanceof m&&(i=e)}),i}function Ae(e,t){let n=e.name||``,r=`${e.parent?.name||``} ${n} ${t}`;return r.includes(`Crane`)||r.includes(`crane`)?`crane`:r.includes(`Vending`)||r.includes(`vending`)?`vending`:r.includes(`Onsen`)||r.includes(`onsen`)?`onsen`:r.includes(`Lantern`)||r.includes(`Chochin`)||r.includes(`Emissive_JP`)||t.startsWith(`Mat_JP_Emissive`)?`lantern`:null}function je(e,t){let n=t.toLowerCase();if(n.includes(`bark`)||n.includes(`cedar`)||n.includes(`wood`)||n.includes(`trunk`)||n.includes(`stone`)||n.includes(`basalt`)||n.includes(`gold`)||n.includes(`vermilion`)||n.includes(`cloth`)||n.includes(`tatami`)||n.includes(`hinoki`)||n.includes(`soil`))return null;if(n.includes(`sakura`)||n.includes(`blossom`))return`sakura`;if(n.includes(`maple`)||n.includes(`momiji`))return`maple`;if(n.includes(`bamboo`)||n.includes(`take`))return`bamboo`;if(n.includes(`pine`)||n.includes(`matsu`))return`pine`;let r=e.name||``,i=`${e.parent?.name||``} ${r}`.toLowerCase();if(i.includes(`trunk`)||i.includes(`bark`))return null;if(n.includes(`foliage`)||n.includes(`leaf`)||n===``){if(i.includes(`sakura`)||i.includes(`blossom`))return`sakura`;if(i.includes(`maple`)||i.includes(`momiji`))return`maple`;if(i.includes(`bamboo`)||i.includes(`take`))return`bamboo`;if(i.includes(`pine`)||i.includes(`matsu`))return`pine`}return null}function Me(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof c&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ne=`
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uMatsuriBoost;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 0.5 ? uVendingDrive : uLanternDrive;
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? 1.0
    : 1.0 + (0.055 * sin(uTime * 2.7 + seed) + 0.035 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.48);
  vIntensity = baseDrive * weight * flicker * festivalBoost;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius * (0.90 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6));

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft lantern glow halo billboard pulled slightly toward camera
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;
  vec3 billboardCenter = centerWorld + viewDir * min(0.09, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,Pe=`
uniform vec3 uWarmLantern;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  float edgeFeather = smoothstep(1.0, 0.36, r2);
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.1) * edgeFeather * 0.72
    : (exp(-r2 * 6.2) * 0.58 + exp(-r2 * 2.2) * 0.42) * edgeFeather;

  float alpha = min(vIsPool > 0.5 ? 0.36 : 0.48, radial * vIntensity);
  if (alpha <= 0.001) discard;

  vec3 lanternCol = mix(uWarmLantern, uFestivalCoral, clamp(vColorMix * 0.55 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Fe(){let t=F.length*2,r=new o(1,1),a=new Float32Array(t*4),c=new n(a,4);r.setAttribute(`aHaloMeta`,c);let l={uTime:{value:0},uLanternDrive:{value:1},uVendingDrive:{value:1},uMatsuriBoost:{value:0},uReducedMotion:{value:0},uWarmLantern:{value:new u(`#ffb860`)},uFestivalCoral:{value:new u(`#ff7a3c`)},uVendingGlow:{value:new u(`#dff2ff`)}},d=new s({name:`Mat_JP_Glow_Halos`,vertexShader:Ne,fragmentShader:Pe,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),f=new i(r,d,t);f.name=`Japan_Glow_Halos`,f.castShadow=!1,f.receiveShadow=!1,f.frustumCulled=!1,f.renderOrder=4;let p=new e,m=0;for(let e=0;e<F.length;e++){let t=F[e];p.position.set(t.pos[0],t.pos[1],t.pos[2]),p.rotation.set(0,0,0),p.scale.set(1,1,1),p.updateMatrix(),f.setMatrixAt(m,p.matrix),a[m*4]=t.group,a[m*4+1]=t.haloRadius,a[m*4+2]=t.colorMix,a[m*4+3]=t.weight,m+=1,p.position.set(t.pos[0],t.groundY,t.pos[2]),p.updateMatrix(),f.setMatrixAt(m,p.matrix),a[m*4]=t.group,a[m*4+1]=t.poolRadius,a[m*4+2]=t.colorMix,a[m*4+3]=-(t.weight*.65),m+=1}return f.count=m,f.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:f,uniforms:l,dispose:()=>{r.dispose(),d.dispose()}}}var Ie=`
float jpHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float jpValueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = jpHash21(i);
  float b = jpHash21(i + vec2(1.0, 0.0));
  float c = jpHash21(i + vec2(0.0, 1.0));
  float d = jpHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float jpFbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * jpValueNoise(p);
    p = p * 2.05 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;function Le(){let e={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uReducedMotion:{value:0}};return{material:new s({name:`Mat_JP_Koi_Pond_Water_Shader`,uniforms:e,vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8] & approximate UV
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float ringA = sin(dA * 7.8 - t * 1.85) * exp(-dA * 0.34);
        float ringB = sin(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38);

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.2 - t * 1.42;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * 1.85) * exp(-dA * 0.34) * 0.042)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38) * 0.036)
          + dir1 * (cos(w1) * 0.026)
          + dir2 * (cos(w2) * 0.022)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.4);
        float schlick = 0.05 + 0.95 * fresnel;

        // Sleek dark reflective pond water + subtle depth vignette
        float depthVignette = smoothstep(0.15, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.015, 0.038, 0.052);
        vec3 dayDeep = vec3(0.034, 0.095, 0.112);
        vec3 shallowEdge = mix(vec3(0.032, 0.064, 0.072), vec3(0.078, 0.155, 0.152), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.55);

        // Sky / twilight reflection
        vec3 nightSky = vec3(0.085, 0.145, 0.245);
        vec3 daySky = vec3(0.36, 0.52, 0.68);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Warm amber specular glints from Tea Pavilion Chochin [13.4, 2.35, 5.2] & Path Lantern [9.2, 1.05, 0.6]
        vec3 lanternPosA = vec3(13.4, 2.35, 5.2);
        vec3 lanternDirA = normalize(lanternPosA - vWorldPos);
        float specA = pow(max(dot(N, normalize(lanternDirA + V)), 0.0001), 46.0);
        float distAttenA = exp(-length(lanternPosA.xz - vWorldPos.xz) * 0.28);

        vec3 lanternPosB = vec3(9.2, 1.05, 0.6);
        vec3 lanternDirB = normalize(lanternPosB - vWorldPos);
        float specB = pow(max(dot(N, normalize(lanternDirB + V)), 0.0001), 54.0);
        float distAttenB = exp(-length(lanternPosB.xz - vWorldPos.xz) * 0.34);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 72.0) * (0.20 + 0.36 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.18, 0.64, 0.22), vec3(1.25, 0.48, 0.16), uMatsuriBoost * 0.5);
        float lanternStrength = uLanternDrive * (0.65 + 0.45 * uMatsuriBoost);
        vec3 lanternGlints = amberGlintCol * (specA * distAttenA * 0.95 + specB * distAttenB * 0.72) * lanternStrength;

        // Subtle animated caustic shimmer along ripple crests
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.52)
          + skyRefl * (skySpec + crest * 0.04)
          + lanternGlints;
        finalCol *= (1.0 - 0.25 * smoothstep(0.86, 1.05, edgeDist));
        finalCol = min(finalCol, vec3(1.28, 1.08, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.46, 0.84, schlick) + depthVignette * 0.14, 0.44, 0.88);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:e}}function Re(){let e={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uOnsenSteaming:{value:1},uReducedMotion:{value:0}};return{material:new s({name:`Mat_JP_Onsen_Water_Shader`,uniforms:e,vertexShader:`
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uOnsenSteaming;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.4, 1.0, uOnsenSteaming);

        vec2 onsenLocal = (position.xz);
        float wave = sin(onsenLocal.x * 3.5 + uTime * 1.45) * 0.004
                   + cos(onsenLocal.y * 4.1 - uTime * 1.25) * 0.003;
        vec3 nDir = length(normal) > 0.001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 displaced = position + nDir * (wave * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${Ie}

      void main() {
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.35, 1.0, uOnsenSteaming);
        float t = uTime * calm;

        // Centered relative to Prop_Onsen_Pool [-12.6, 0.22, -10.8] (approx 5.4m x 4.6m)
        vec2 poolLocal = (vWorldPos.xz - vec2(-12.6, -10.8)) / vec2(2.35, 1.95);
        float dist = clamp(length(poolLocal), 0.0, 1.15);

        // Steamy swirling geothermal mineral currents
        vec2 swirlUv = poolLocal * 2.2 + vec2(sin(t * 0.35 + poolLocal.y * 1.8), cos(t * 0.31 - poolLocal.x * 1.6)) * 0.28;
        float mineralA = jpFbm3(swirlUv + vec2(t * 0.08, -t * 0.06));
        float mineralB = jpFbm3(swirlUv * 1.65 - vec2(t * 0.11, t * 0.07));
        float mineralSwirl = clamp(mineralA * 0.58 + mineralB * 0.42, 0.0, 1.0);

        // Soft thermal convection rings from bamboo kakehi spout
        float spoutDist = length(vWorldPos.xz - vec2(-13.6, -11.9));
        float spoutRipples = sin(spoutDist * 11.0 - t * 2.4) * exp(-spoutDist * 0.55);

        vec2 grad = (poolLocal / max(length(poolLocal), 0.04)) * cos(dist * 10.0 - t * 1.6) * 0.024
                  + vec2(cos(swirlUv.x * 5.2 + t), sin(swirlUv.y * 5.2 - t)) * 0.022;
        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-grad.x, 0.0, grad.y) * calm * activity);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.2);

        // Milky turquoise-jade geothermal hot spring (nigori-yu)
        vec3 jadeDeep = mix(vec3(0.065, 0.22, 0.23), vec3(0.11, 0.34, 0.34), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.18, 0.48, 0.46), vec3(0.32, 0.66, 0.62), uDayFactor);
        vec3 steamCream = vec3(0.56, 0.78, 0.75);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.42 * activity);

        // Glowing submerged amber/teal rim around boulder shelf
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.18, 0.78, 0.72) * rimBand * 0.52 * activity * pulse;
        vec3 amberSubGlow = vec3(1.02, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.30 + rimBand * 0.38) * activity * pulse * (1.0 - 0.45 * uDayFactor);

        // Specular & cool sky sheen
        vec3 skyRefl = mix(vec3(0.20, 0.34, 0.46), vec3(0.52, 0.70, 0.82), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 64.0) * (0.22 + 0.28 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.38)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08);
        finalCol *= (1.0 - 0.28 * smoothstep(0.86, 1.06, dist));
        finalCol = min(finalCol, vec3(1.22, 1.12, 1.06));

        float alpha = clamp(mix(0.76, 0.94, fresnel) + smoothstep(0.6, 0.95, mineralSwirl) * 0.06, 0.74, 0.96);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:e}}function ze(e){let t=I(742913),n=new d,i=new Float32Array(132),o=new Float32Array(176),c=new Float32Array(176);for(let e=0;e<ge;e++){let n=e/ge*Math.PI*2+(t()-.5)*.45,r=Math.sqrt(t())*1.45,a=Math.cos(n)*r*1.15,s=Math.sin(n)*r*.92;i[e*3]=0,i[e*3+1]=0,i[e*3+2]=0,o[e*4]=(e+t()*.8)/ge,o[e*4+1]=.14+t()*.08,o[e*4+2]=44+t()*28,o[e*4+3]=t()*Math.PI*2,c[e*4]=a,c[e*4+1]=s,c[e*4+2]=.14+t()*.14,c[e*4+3]=t()*Math.PI*2}n.setAttribute(`position`,new l(i,3)),n.setAttribute(`aSteam`,new l(o,4)),n.setAttribute(`aSpawn`,new l(c,4)),n.setDrawRange(0,e?_e:ge),n.boundingSphere=new a(new f(0,.85,0),3.6);let u={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uSteamBoost:{value:1},uOnsenSteaming:{value:1},uReducedMotion:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1}},p=new s({name:`Mat_JP_Onsen_Steam_Points`,uniforms:u,vertexShader:`
      attribute vec4 aSteam;
      attribute vec4 aSpawn;

      uniform float uMotionTime;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vSeed;

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vLife = 0.0;
          vSeed = 0.0;
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.55 * calm + aSteam.w;

        float riseY = pow(max(t, 0.0001), 0.88) * 1.68;
        float driftScale = smoothstep(0.0, 0.65, t);
        vec3 offset = vec3(
          aSpawn.x + (sin(t * 5.4 + w) * aSpawn.z + pow(max(t, 0.0001), 1.3) * 0.26) * driftScale * calm,
          riseY,
          aSpawn.y + (cos(t * 4.8 + aSpawn.w) * aSpawn.z - pow(max(t, 0.0001), 1.25) * 0.14) * driftScale * calm
        );

        vec4 mvPos = modelViewMatrix * vec4(position + offset, 1.0);
        float coldGrow = mix(0.92, 1.24, clamp((uSteamBoost - 1.0) / 0.65, 0.0, 1.0));
        float lifeGrow = 0.55 + 0.72 * pow(max(t, 0.0001), 0.65);
        float distScale = clamp(12.0 / max(1.8, -mvPos.z), 0.35, 2.2);
        gl_PointSize = clamp(aSteam.z * lifeGrow * coldGrow * distScale * uPixelRatio * (0.65 + 0.35 * steamActive), 6.0, 118.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;

      varying float vLife;
      varying float vSeed;

      ${Ie}

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        float radial = smoothstep(0.25, 0.02, r2);
        float lifeEnv = smoothstep(0.0, 0.18, vLife) * pow(max(1.0 - smoothstep(0.26, 1.0, vLife), 0.0001), 1.3);

        vec2 nUv = p * 4.4 + vec2(vSeed * 1.1, vLife * -2.6);
        float vapor = jpFbm3(nUv);
        float wisp = smoothstep(0.26, 0.86, vapor * 0.75 + radial * 0.35);

        float alpha = clamp(radial * lifeEnv * wisp * 0.25 * uSteamBoost * steamActive, 0.0, 0.44);
        if (alpha <= 0.002) discard;

        vec3 warmGeothermal = vec3(0.92, 0.88, 0.82);
        vec3 coolMistNight = vec3(0.68, 0.80, 0.90);
        vec3 dayMist = vec3(0.90, 0.94, 0.97);
        vec3 topCol = mix(coolMistNight, dayMist, uDayFactor);
        vec3 col = mix(warmGeothermal, topCol, smoothstep(0.06, 0.58, vLife));

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:1,toneMapped:!0}),m=new r(n,p);return m.name=`Japan_Onsen_Steam`,m.position.set(he[0],he[1],he[2]),m.renderOrder=12,m.frustumCulled=!1,{points:m,geometry:n,material:p,uniforms:u}}function Be(){let e=I(981731),t=new d,n=new Float32Array(72),i=new Float32Array(72),o=new Float32Array(72);for(let t=0;t<P;t++){let n=t/P*Math.PI*2+(e()-.5)*.3,r=(e()-.2)*Math.PI*.55,a=.65+e()*.95;i[t*3]=Math.cos(n)*Math.cos(r)*a,i[t*3+1]=.45+Math.sin(r)*a*.85,i[t*3+2]=Math.sin(n)*Math.cos(r)*a,o[t*3]=e()*.08,o[t*3+1]=18+e()*14,o[t*3+2]=e()*Math.PI*2}t.setAttribute(`position`,new l(n,3)),t.setAttribute(`aVelocity`,new l(i,3)),t.setAttribute(`aMeta`,new l(o,3)),t.boundingSphere=new a(new f(0,.2,0),2.2);let c={uProgress:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1}},u=new s({name:`Mat_JP_Crane_Burst`,uniforms:c,vertexShader:`
      attribute vec3 aVelocity;
      attribute vec3 aMeta;

      uniform float uProgress;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vTwinkle;

      void main() {
        float t = clamp((uProgress - aMeta.x) / max(1.0 - aMeta.x, 0.01), 0.0, 1.0);
        if (t <= 0.0 || t >= 1.0) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          vTwinkle = 0.0;
          return;
        }

        vec3 pos = aVelocity * t + vec3(0.0, -0.55 * t * t, 0.0);
        vAlpha = smoothstep(0.0, 0.10, t) * pow(1.0 - t, 1.35);
        vTwinkle = 0.55 + 0.45 * sin(t * 22.0 + aMeta.z);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        float distScale = clamp(10.0 / max(1.4, -mvPos.z), 0.45, 2.0);
        gl_PointSize = clamp(aMeta.y * (1.15 - 0.55 * t) * distScale * uPixelRatio, 3.0, 44.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      varying float vAlpha;
      varying float vTwinkle;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        // Crisp 4-point origami gold starlight + soft halo
        float core = exp(-r2 * 28.0);
        float crossStar = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 9.0)
                        + exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 9.0);
        float shape = (core + crossStar * 0.45) * smoothstep(0.25, 0.04, r2);

        vec3 col = mix(vec3(1.18, 0.84, 0.34), vec3(1.22, 0.96, 0.72), vTwinkle);
        float alpha = clamp(shape * vAlpha * vTwinkle, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!0}),p=new r(t,u);return p.name=`Japan_Crane_Sparkle_Burst`,p.renderOrder=14,p.frustumCulled=!1,p.visible=!1,{points:p,geometry:t,material:u,uniforms:c}}var Ve=new u(`#ffb8cf`),He=new u(`#74ae6e`),Ue=new u(`#de6138`),We=new u(`#cbd7e6`),Ge=new u(`#95c26c`),Ke=new u(`#3b7644`),qe=new u(`#d83f20`),Je=new u(`#9aa8b8`),Ye=new u(`#5a8846`),Xe=new u(`#477139`),Ze=new u(`#52683a`),Qe=new u(`#647f76`),$e=new u(`#355e3c`),et=new u(`#284c31`),tt=new u(`#24422c`),nt=new u(`#486862`),z=new u,rt=new f,B=new p,it=new f;function at(e,t,n,r,i,a){let o=e-Math.floor(e),s=o*o*(3-2*o);return e<1?a.lerpColors(t,n,s):e<2?a.lerpColors(n,r,s):e<3?a.lerpColors(r,i,s):a.lerpColors(i,t,s)}async function ot(e,t,n,r){if(t)try{return{gltf:await e.loadAsync(n),variant:`mobile`}}catch{}try{return{gltf:await e.loadAsync(r),variant:`desktop`}}catch{return null}}async function V(e,t){let n=t?.qualityMode===`eco`||t?.qualityMode===void 0&&t?.isMobile===!0,r=we(`models/japan_sanctuary_mobile.glb`,e),i=we(`models/japan_sanctuary.glb`,e),a=null;try{await _.ready;let e=new g;e.setMeshoptDecoder(_),a=await ot(e,n,r,i)}catch{return null}if(!a)return null;let{gltf:o,variant:s}=a,c=o.scene;c.name=`Japan_Sanctuary_Root`,c.updateMatrixWorld(!0);let l={},u=new Set;for(let e of ce){let t=c.getObjectByName(e);t&&(l[e]=t,u.add(t))}let d=c.getObjectByName(`Col_Japan_Floors`)??null,p=c.getObjectByName(`Col_Japan_Blockers`)??null,ee=c.getObjectByName(`Japan_Foliage`)??null,v=c.getObjectByName(`Japan_Dynamic`)??null,y=c.getObjectByName(`Japan_Water`)??null,b=c.getObjectByName(`Japan_Emissive`)??null;d&&(d.visible=!1),p&&(p.visible=!1);let te=[],x=[],ne=new Set,S=new Set,re=new Map,C=new Set,ie=[],ae=new Map,w=[],oe=new Set,T=[],E=(e,t)=>{if(!t)return!1;let n=e;for(;n;){if(n===t)return!0;n=n.parent}return!1},se=e=>{let t=e;for(;t;){if(u.has(t))return!0;t=t.parent}return!1};c.traverse(e=>{if(!(e instanceof m))return;let t=e.name||``,r=e.parent?.name||``,i=E(e,d)||t.startsWith(`Col_Japan_Floor`)||r.startsWith(`Col_Japan_Floor`),a=E(e,p)||t.startsWith(`Col_Japan_Blocker`)||r.startsWith(`Col_Japan_Blocker`);if(i||a){e.visible=!1,e.castShadow=!1,e.receiveShadow=!1,i&&!ne.has(e)?(ne.add(e),te.push(e)):a&&!S.has(e)&&(S.add(e),x.push(e));return}let o=Te(e),s=Ee(e);if(!o&&!s){if(Array.isArray(e.material)){let t=!1,n=e.material.map(e=>{let n=De(e,re,C,!1);return n!==e&&(t=!0),n});t&&(e.material=n)}else if(e.material){let t=De(e.material,re,C,!1);t!==e.material&&(e.material=t)}}if(s){e.castShadow=!1,e.receiveShadow=!1;return}if(o){e.castShadow=!1,e.receiveShadow=!0,e.renderOrder=2;for(let t of L(e.material))t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,t instanceof h&&t.name.includes(`Glass_Vending`)&&(t.vertexColors=!1,t.side=0,e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));return}let c=E(e,b),l=E(e,v),u=t.startsWith(`Collectible_Crane_`)||r.startsWith(`Collectible_Crane_`),f=t.startsWith(`Koi_Fish_`)||r.startsWith(`Koi_Fish_`),g=!1,_=L(e.material),y=[],D=!1;for(let t=0;t<_.length;t++){let r=_[t],i=r.name||``,a=Ae(e,i);if(a!==null&&r instanceof h&&(c||u||i.startsWith(`Mat_JP_Emissive`)||r.emissiveIntensity>.25)){g=!0;let e=`${a}::${r.uuid}`,t=ae.get(e);t||(t=r.clone(),t.name=`${r.name||`Mat_JP_Emissive`}__${a}`,t.toneMapped=n,ae.set(e,t),ie.push({material:t,bucket:a,baseColor:t.emissive.clone(),baseIntensity:Math.max(.6,t.emissiveIntensity||1)})),y.push(t),t!==r&&(D=!0)}else y.push(r)}if(D&&(e.material=Array.isArray(e.material)?y:y[0]),g||c||u||f){e.castShadow=!1,e.receiveShadow=!0;for(let t of L(e.material))t.transparent&&(t.forceSinglePass=!0);return}let O=E(e,ee);for(let t of L(e.material)){if(!(t instanceof h))continue;t.name.includes(`Detail_Atlas`)&&t.map&&!t.emissiveMap&&(t.emissiveMap=t.map,t.emissive.setHex(0),t.emissiveIntensity=0),t.name.includes(`Gold_Brass`)&&t.vertexColors&&(t.vertexColors=!1,t.color.setHex(0xcfa24a),e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));let n=je(e,t.name||``);n&&!oe.has(t)&&(oe.add(t),w.push({material:t,bucket:n})),O&&t.alphaTest>0&&(t.side=2)}let k=`${r} ${t}`;if(e.castShadow=!(k.includes(`Plinth`)||k.includes(`Terrain`)||k.includes(`Ground`)||k.includes(`Gravel`)||k.includes(`Karesansui`)||k.includes(`Stepping`)||k.includes(`Tobi`)||k.includes(`Pebble`)||k.includes(`Moss`)||k.includes(`Basin`)),e.receiveShadow=!0,!l&&!se(e)&&!k.includes(`Japan_Arch_Bridge`)&&!k.includes(`Bridge`)&&!k.includes(`Plinth`)&&!k.includes(`Terrain`)&&!k.includes(`Ground`)&&!k.includes(`Stair`)&&!k.includes(`Terrace`)){let t=e.geometry;if(t&&(t.boundingBox||t.computeBoundingBox(),t.boundingBox&&!t.boundingBox.isEmpty())){B.copy(t.boundingBox).applyMatrix4(e.matrixWorld),B.getCenter(it);let n=B.max.x-B.min.x,r=B.max.z-B.min.z;(O||n<4.5&&r<4.5)&&T.push({mesh:e,cx:it.x,cy:it.y,cz:it.z,culled:!1})}}});for(let e of C)e.dispose();C.clear();let D=ke(y??void 0,c,`Japan_Koi_Pond_Water`),O=Le();D&&(D.material=O.material,D.castShadow=!1,D.receiveShadow=!1,D.renderOrder=2);let k=ke(y??void 0,c,`Japan_Onsen_Water`),A=Re();k&&(k.material=A.material,k.castShadow=!1,k.receiveShadow=!1,k.renderOrder=2);let j=Fe();c.add(j.mesh);let M=ze(n);c.add(M.points);let N=Be(),he=!1,P=ke(l.Prop_Vending_Machine,c,`Vending_Showcase_Glass`),F=ke(b??void 0,c,`Emissive_JP_Onsen_Glow`),I=[];for(let e=0;e<5;e++){let t=Oe(v??void 0,c,`Koi_Fish_${e}`);if(!t)continue;let n=null;if(t.parent&&t.parent!==c){t.parent.updateMatrixWorld(!0);let e=t.parent.matrixWorld.elements;(e[12]!==0||e[13]!==0||e[14]!==0||e[0]!==1||e[5]!==1||e[10]!==1)&&(n=t.parent.matrixWorld.clone().invert())}t.rotation.order=`YXZ`,I.push({node:t,parentInv:n,phaseOffset:e/5*Math.PI*2,speed:.34+e*.045,rxScale:.56+e%3*.19,rzScale:.62+(e+1)%3*.16,figureEightMix:e%2==0?.32:.14,baseY:de-e%3*.015,swimWiggleFreq:7.2+e*.7})}let R=Oe(l.Prop_Shishi_Odoshi,c,`Shishi_Arm_Pivot`),Ne=`x`,Pe=0,Ie=0;if(R){Pe=R.rotation.x,Ie=R.rotation.z;let e=0,t=0;R.traverse(n=>{if(n instanceof m&&n.geometry){n.geometry.boundingBox||n.geometry.computeBoundingBox();let r=n.geometry.boundingBox;r&&!r.isEmpty()&&(e=Math.max(e,r.max.x-r.min.x),t=Math.max(t,r.max.z-r.min.z))}}),(e>0||t>0)&&(Ne=t>=e?`x`:`z`)}let V=Oe(l.Prop_Inari_Shrine,c,`Shrine_Suzu_Pivot`),H=V?V.rotation.x:0,U=V?V.rotation.z:0,W=[],st=le.map(e=>[e[0],e[1],e[2]]),G=new f;for(let e=0;e<8;e++){let t=Oe(v??void 0,c,`Collectible_Crane_${e}`);t&&(t.getWorldPosition(G),Number.isFinite(G.x)&&Number.isFinite(G.z)&&(st[e]=[G.x,G.y,G.z]),t.rotation.order=`YXZ`,W.push({index:e,node:t,baseY:t.position.y,baseRotY:t.rotation.y,baseScaleX:t.scale.x||1,baseScaleY:t.scale.y||1,baseScaleZ:t.scale.z||1,collectProgress:0}))}let ct=new Uint8Array(8),lt=!1,ut=0,K=0,dt=0,q=0,J=0,Y=0,ft=!1,X=0,Z=1,Q=0,$=1,pt=-999,mt=null,ht=null,gt=!1;return{root:c,assetVariant:s,props:l,floorColliderMeshes:te,blockerColliderMeshes:x,cranePositions:st,triggerSuzuBell:()=>{J=1,Y=.04},triggerShishiClack:()=>{q=ye},triggerCraneBurst:e=>{let t=st[Math.max(0,Math.min(7,Math.floor(e)))]??le[0];he||=(c.add(N.points),!0),N.points.position.set(t[0],t[1],t[2]),X=1e-4,ft=!0,N.uniforms.uProgress.value=X,N.points.visible=!0},update:e=>{let t=0;if(!lt)lt=!0,ut=e.time,K=e.time,dt=e.time,Z=+!!e.lanternsLit,Q=+!!e.matsuriFestival,$=+!!e.onsenSteaming,e.dt>0&&(t=Math.min(e.dt,.1));else{let n=e.dt>0?e.dt:Math.max(0,e.time-ut);t=Math.min(Math.max(n,0),.1),ut=e.time}let n=e.reducedMotion?.15:1;K+=t*n;let r=xe(e.dayFactor),i=Se(e.seasonValue),a=i<2?0:i<=3?Ce(2.15,2.95,i):1-Ce(3.05,3.88,i),o=i>=1&&i<=3?1-Math.min(1,Math.abs(i-2)):0,s=e.viewMode===`isometric`;for(let e=0;e<I.length;e++){let t=I[e].node;t.visible===s&&(t.visible=!s)}V&&V.visible===s&&(V.visible=!s),R&&R.visible===s&&(R.visible=!s),P&&P.visible===s&&(P.visible=!s),F&&F.visible===s&&(F.visible=!s);let c=e.viewMode===`interior`&&Math.abs(e.playerPos[0])<4.5&&e.playerPos[2]>-3.4&&e.playerPos[2]<2.2;if(c){gt=!0;let t=e.playerPos[0],n=e.playerPos[1],r=e.playerPos[2];for(let e=0;e<T.length;e++){let i=T[e],a=i.cx-t,o=i.cy-n,s=i.cz-r,c=a*a+o*o+s*s>be;i.culled!==c&&(i.culled=c,i.mesh.visible=!c)}}else if(gt){gt=!1;for(let e=0;e<T.length;e++){let t=T[e];t.culled&&(t.culled=!1,t.mesh.visible=!0)}}let l=+!!e.lanternsLit,u=+!!e.matsuriFestival,d=+!!e.onsenSteaming;if(t>0){let e=1-Math.exp(-t*5);Z+=(l-Z)*e,Q+=(u-Q)*e,$+=(d-$)*e}else Z=l,Q=u,$=d;let f=1-.72*r,p=Z*f,m=.24+.86*(1-r);j.uniforms.uTime.value=K,j.uniforms.uLanternDrive.value=p,j.uniforms.uVendingDrive.value=m,j.uniforms.uMatsuriBoost.value=Q,j.uniforms.uReducedMotion.value=+!!e.reducedMotion,j.mesh.visible=p>.004||m>.004;let h=mt!==e.singlePass;mt=e.singlePass;let g=e.singlePass?.92:1.75;for(let t=0;t<ie.length;t++){let n=ie[t],i=n.material.emissiveMap!==null;if(h&&(n.material.toneMapped=i?!0:e.singlePass),i){let t=.65+.55*(1-r),i=e.singlePass?1.05:1.28;if(n.bucket===`vending`)n.material.emissiveIntensity=Math.min(i,t*1.12);else{let e=Z*(1+.22*Q);n.material.emissiveIntensity=Math.min(i,Math.max(.28,e*t*1.15))}}else if(n.bucket===`lantern`){let e=Z*(.28+.85*(1-r))*(1+.35*Q);n.material.emissiveIntensity=n.baseIntensity*e*g}else if(n.bucket===`vending`){let t=.55+.65*(1-r);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.88:1.35)}else if(n.bucket===`onsen`){let e=.88+.12*Math.sin(K*1.4);n.material.emissiveIntensity=n.baseIntensity*$*e*(.55+.65*(1-r))*g}else{let t=.82+.18*Math.sin(K*2.6);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.95:1.45)}}O.uniforms.uTime.value=K,O.uniforms.uDayFactor.value=r,O.uniforms.uWinterWeight.value=a,O.uniforms.uLanternDrive.value=Z*(.4+.75*(1-r)),O.uniforms.uMatsuriBoost.value=Q,O.uniforms.uReducedMotion.value=+!!e.reducedMotion,A.uniforms.uTime.value=K,A.uniforms.uDayFactor.value=r,A.uniforms.uWinterWeight.value=a,A.uniforms.uOnsenSteaming.value=$,A.uniforms.uReducedMotion.value=+!!e.reducedMotion,ht!==e.isMobile&&(ht=e.isMobile,M.geometry.setDrawRange(0,e.isMobile?_e:ge)),c||(dt+=t*n);let _=1+.45*a+.2*o;if(M.uniforms.uMotionTime.value=dt,M.uniforms.uDayFactor.value=r,M.uniforms.uWinterWeight.value=a,M.uniforms.uSteamBoost.value=_,M.uniforms.uOnsenSteaming.value=$,M.uniforms.uReducedMotion.value=+!!e.reducedMotion,M.uniforms.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1,M.points.visible=$>.004,Math.abs(i-pt)>.002){pt=i;for(let e=0;e<w.length;e++){let t=w[e];t.bucket===`sakura`?at(i,Ve,He,Ue,We,z):t.bucket===`maple`?at(i,Ge,Ke,qe,Je,z):t.bucket===`bamboo`?at(i,Ye,Xe,Ze,Qe,z):at(i,$e,et,tt,nt,z),t.material.color.copy(z)}}if(R){q=(q+t)%ve;let e=0;if(q<ye)e=-.18+q/ye*.34;else{let t=xe((q-ye)/1.5499999999999998);if(t<.2){let n=t/.2;e=.16+n*n*.44}else if(t<.45){let n=(t-.2)/.25;e=.6-.84*Math.sin(n*Math.PI*.5)}else{let n=(t-.45)/.55,r=Math.exp(-n*5.2)*Math.sin(n*Math.PI*3.5)*.14;e=-.24+n*.06+r}}Ne===`x`?R.rotation.x=Pe+e:R.rotation.z=Ie+e}if(V&&J>.001){Y+=t,J*=Math.exp(-t*2.35);let e=J*.42*Math.sin(Y*11.5),n=J*.14*Math.cos(Y*8.4);V.rotation.x=H+e,V.rotation.z=U+n,J<=.001&&(J=0,V.rotation.x=H,V.rotation.z=U)}ct.fill(0);for(let t=0;t<e.collectedCranes.length;t++){let n=e.collectedCranes[t];n>=0&&n<8&&(ct[n]=1)}if(ft&&(X+=t/.85,X>=1?(ft=!1,X=0,N.points.visible=!1):(N.uniforms.uProgress.value=X,N.uniforms.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1)),!c)for(let e=0;e<I.length;e++){let t=I[e],n=K*t.speed+t.phaseOffset,r=pe*t.rxScale,i=me*t.rzScale,a=t.figureEightMix,o=Math.sin(n),s=Math.cos(n),c=Math.sin(n*2),l=Math.cos(n*2),u=ue+r*o,d=fe+i*((1-a)*s+a*c),f=t.baseY+Math.sin(K*1.4+t.phaseOffset)*.012,p=r*s,m=i*(-(1-a)*o+a*2*l),h=Math.atan2(p,m),g=Math.sin(K*t.swimWiggleFreq+t.phaseOffset)*.14;t.parentInv?(rt.set(u,f,d).applyMatrix4(t.parentInv),t.node.position.copy(rt)):t.node.position.set(u,f,d),t.node.rotation.y=h+g,t.node.rotation.z=g*.35}for(let e=0;e<W.length;e++){let n=W[e];if(ct[n.index]===1){if(n.collectProgress<1){n.collectProgress=Math.min(1,n.collectProgress+(t>0?t/.34:1));let e=n.collectProgress,r=e<.3?1+.38*Math.sin(e/.3*Math.PI*.5):1.38*(1-(e-.3)/.7),i=Math.max(1e-4,r);n.node.scale.set(n.baseScaleX*i,n.baseScaleY*i,n.baseScaleZ*i),n.node.position.y=n.baseY+e*.35,n.node.rotation.y+=t*9.5,n.node.visible=n.collectProgress<1}else n.node.visible=!1}else n.collectProgress=0,n.node.visible=!(s&&n.index>=4),n.node.scale.set(n.baseScaleX,n.baseScaleY,n.baseScaleZ),c||(n.node.position.y=n.baseY+Math.sin(K*2.15+n.index*.92)*.085,n.node.rotation.y=n.baseRotY+K*1.15+n.index*.78,n.node.rotation.z=Math.sin(K*1.7+n.index*1.1)*.08)}},dispose:()=>{let e=new Set,t=new Set,n=new Set;c.remove(j.mesh),c.remove(M.points),c.remove(N.points),j.dispose(),O.material.dispose(),A.material.dispose(),M.geometry.dispose(),M.material.dispose(),N.geometry.dispose(),N.material.dispose(),c.traverse(r=>{if(r instanceof m){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of L(r.material))Me(e,t,n)}})}}}var H=`japandi_game_v1`,U=w.length,W=S.length,st=4200,G=new Set(E.map(e=>e.id)),ct=new Map(E.map(e=>[e.id,e])),lt=new Map(T.map(e=>[e.id,e])),ut=[{zh:`「下一次京都賞櫻與紅葉之旅平安順心」`,en:`"A peaceful, sun-drenched return to Kyoto for sakura & autumn leaves"`},{zh:`「平安喜樂，願每個靈感都開花結果」`,en:`"Quiet joy, good health, and every creative spark blooming bright"`},{zh:`「旅途常遇好天氣與巷弄暖光美食」`,en:`"Clear skies on every trip and hidden alleyways full of warm food"`},{zh:`「歲月靜好，常保北歐木屋般的從容與溫暖」`,en:`"Calm seasons ahead, holding onto fireside warmth and gentle focus"`}];function K(e){return typeof e==`string`&&Object.prototype.hasOwnProperty.call(oe,e)}function dt(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r of e)K(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function q(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r of e)typeof r==`number`&&Number.isInteger(r)&&r>=0&&r<W&&!t.has(r)&&(t.add(r),n.push(r));return n.sort((e,t)=>e-t),n}function J(e){if(!Array.isArray(e))return[];let t=new Set,n=[];for(let r of e)typeof r==`string`&&G.has(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function Y(e){return typeof e!=`number`||!Number.isFinite(e)||e<0?0:Math.floor(e)}function ft(){if(typeof window>`u`)return!1;try{let e=new URLSearchParams(window.location.search);return e.get(`nosync`)===`1`||e.get(`skipTitle`)===`1`}catch{return!1}}function X(){if(typeof window>`u`)return{};try{let e=window.localStorage?.getItem(H);if(!e)return{};let t=JSON.parse(e);if(!t||typeof t!=`object`)return{};let n=t,r=dt(n.collectedStamps),i=q(n.collectedCranes),a=J(n.vendingDrinksCollected),o=r.length>=U||i.length>=W||n.matsuriFestivalUnlocked===!0,s=o?typeof n.matsuriFestivalActive!=`boolean`||n.matsuriFestivalActive:!1,c=typeof n.lastOmikujiId==`string`?lt.get(n.lastOmikujiId)??null:null,l=typeof n.lastDrinkId==`string`?ct.get(n.lastDrinkId)??null:null;return{collectedStamps:r,collectedCranes:i,lanternsLit:typeof n.lanternsLit!=`boolean`||n.lanternsLit,onsenSteaming:typeof n.onsenSteaming!=`boolean`||n.onsenSteaming,matchaBrewCount:Y(n.matchaBrewCount),emaHungCount:Y(n.emaHungCount),jizoBlessingCount:Y(n.jizoBlessingCount),lastOmikuji:c,lastDrink:l,vendingDrinksCollected:a,matsuriFestivalUnlocked:o,matsuriFestivalActive:s}}catch{return{}}}function Z(e){if(typeof window<`u`)try{let t={version:1,collectedStamps:e.collectedStamps,collectedCranes:e.collectedCranes,lanternsLit:e.lanternsLit,onsenSteaming:e.onsenSteaming,matchaBrewCount:e.matchaBrewCount,emaHungCount:e.emaHungCount,jizoBlessingCount:e.jizoBlessingCount,lastOmikujiId:e.lastOmikuji?.id??null,lastDrinkId:e.lastDrink?.id??null,vendingDrinksCollected:e.vendingDrinksCollected,matsuriFestivalUnlocked:e.matsuriFestivalUnlocked,matsuriFestivalActive:e.matsuriFestivalActive};window.localStorage?.setItem(H,JSON.stringify(t))}catch{}}function Q(){if(typeof window<`u`)try{window.localStorage?.removeItem(H)}catch{}}function $(e){return{titleDismissed:e,collectedStamps:[],collectedCranes:[],lanternsLit:!0,onsenSteaming:!0,shishiLastClackMs:0,suzubellLastRingMs:0,matchaBrewCount:0,emaHungCount:0,jizoBlessingCount:0,lastOmikuji:null,omikujiModalOpen:!1,lastDrink:null,vendingDrinksCollected:[],passportOpen:!1,activeToast:null,matsuriFestivalUnlocked:!1,matsuriFestivalActive:!1,activeZoneId:null}}function pt(e){for(let t of w)if(!e.collectedStamps.includes(t.id)){let n=ne[t.propName],r=e.collectedStamps.length;return{kind:`stamp`,id:t.id,zoneId:t.zoneId,position:n.position,titleZh:n.labelZh,titleEn:n.labelEn,hintZh:`前往「${n.labelZh}」收集御朱印（${r}/${U}）`,hintEn:`Visit ${n.labelEn} for a Goshuin stamp (${r}/${U})`,completedCount:r,totalCount:U}}for(let t of S)if(!e.collectedCranes.includes(t.index)){let n=e.collectedCranes.length;return{kind:`crane`,id:t.nodeName,zoneId:t.zoneId,position:t.position,titleZh:t.titleZh,titleEn:t.titleEn,hintZh:`尋找金色紙鶴「${t.titleZh}」（${n}/${W}）`,hintEn:`Find Golden Crane: ${t.titleEn} (${n}/${W})`,completedCount:n,totalCount:W}}return e.matsuriFestivalActive?{kind:`free_roam`,id:`sanctuary_free_roam`,zoneId:e.activeZoneId,position:null,titleZh:`燈籠祭典盛開中`,titleEn:`Matsuri Lantern Festival Active`,hintZh:`燈籠祭典盛開中・自由漫步北歐木屋與京都秘境`,hintEn:`Matsuri Festival active — stroll freely across the sanctuary`,completedCount:U+W,totalCount:U+W}:{kind:`festival`,id:`matsuri_festival`,zoneId:null,position:null,titleZh:`點亮燈籠祭典`,titleEn:`Matsuri Lantern Festival`,hintZh:`全收集達成！隨時開啟「燈籠祭典」夜間盛景`,hintEn:`100% Complete! Toggle Matsuri Lantern Festival anytime`,completedCount:U+W,totalCount:U+W}}function mt(){let e=X(),t={...$(ft()),...e},n=new Set,r=1,i=null,a=()=>{for(let e of n)e(t)},o=()=>{i!==null&&(clearTimeout(i),i=null)},s=(e,n=st)=>{o();let s={id:r++,icon:e.icon,titleZh:e.titleZh,titleEn:e.titleEn,...e.subZh===void 0?{}:{subZh:e.subZh},...e.subEn===void 0?{}:{subEn:e.subEn}};if(n>0){let e=s.id;i=setTimeout(()=>{i=null,t.activeToast?.id===e&&(t={...t,activeToast:null},a())},n)}return s},c=e=>(e.collectedStamps.length>=U||e.collectedCranes.length>=W)&&!e.matsuriFestivalUnlocked?{next:{...e,matsuriFestivalUnlocked:!0,matsuriFestivalActive:!0,lanternsLit:!0},justUnlockedFestival:!0}:{next:e,justUnlockedFestival:!1},l=()=>s({icon:`🏮`,titleZh:`解鎖「燈籠祭典」盛景！`,titleEn:`Matsuri Lantern Festival Unlocked!`,subZh:`整座京都秘境暖燈全開，可於介面隨時切換祭典模式`,subEn:`Every sanctuary lantern blazes gold — toggle Festival Mode anytime.`},5600);return{getState:()=>t,subscribe:e=>(n.add(e),()=>{n.delete(e)}),getCurrentObjective:e=>{let n=pt(t);return e===`zh`?n.hintZh:n.hintEn},getCurrentObjectiveTarget:()=>pt(t),dismissTitle:()=>{t.titleDismissed||(t={...t,titleDismissed:!0},a())},collectStamp:e=>{if(!K(e)||t.collectedStamps.includes(e))return!1;let n=oe[e],r=[...t.collectedStamps,e],i={...t,collectedStamps:r},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:n.kanji,titleZh:`獲得御朱印：${n.titleZh}`,titleEn:`Goshuin Collected: ${n.titleEn}`,subZh:`進度 ${r.length}/${U}・${n.sealCalligraphy}`,subEn:`Passport ${r.length}/${U} · ${n.sealCalligraphy}`});return t={...o,activeToast:d},Z(t),a(),!0},collectCrane:e=>{if(!Number.isInteger(e)||e<0||e>=W||t.collectedCranes.includes(e))return!1;let n=S[e],r=[...t.collectedCranes,e].sort((e,t)=>e-t),i={...t,collectedCranes:r},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:`🕊️`,titleZh:`收下金色紙鶴：${n.titleZh}`,titleEn:`Origami Crane Found: ${n.titleEn}`,subZh:`已收集 ${r.length}/${W} 隻祝福折鶴`,subEn:`${r.length}/${W} golden cranes collected`});return t={...o,activeToast:d},Z(t),a(),!0},drawOmikuji:()=>{let e=t.lastOmikuji&&T.length>1?T.filter(e=>e.id!==t.lastOmikuji?.id):T,n=e[Math.floor(Math.random()*e.length)]??T[0],r=!t.collectedStamps.includes(`stamp_shrine`),i=r?[...t.collectedStamps,`stamp_shrine`]:t.collectedStamps,o={...t,collectedStamps:i,suzubellLastRingMs:Date.now(),lastOmikuji:n,omikujiModalOpen:!0,passportOpen:!1},{next:u,justUnlockedFestival:d}=c(o),f=d?l():r?s({icon:oe.stamp_shrine.kanji,titleZh:`搖鈴祈福・抽中「${n.rankZh}」`,titleEn:`Suzu Bell Rung · Drew ${n.rankEn}`,subZh:`同時收錄稻荷本殿御朱印 (${i.length}/${U})`,subEn:`Inari Seal added (${i.length}/${U})`}):t.activeToast;return t={...u,activeToast:f},Z(t),a(),n},dispenseVendingDrink:()=>{let e=E.filter(e=>!t.vendingDrinksCollected.includes(e.id)),n=e.length>0&&Math.random()<.78?e:E,r=t.lastDrink&&n.length>1?n.filter(e=>e.id!==t.lastDrink?.id):n,i=r[Math.floor(Math.random()*r.length)]??E[0],o=t.vendingDrinksCollected.includes(i.id)?t.vendingDrinksCollected:[...t.vendingDrinksCollected,i.id],u=!t.collectedStamps.includes(`stamp_vending`),d=u?[...t.collectedStamps,`stamp_vending`]:t.collectedStamps,f=i.temp===`hot`?`熱飲`:`凍飲`,p=i.temp===`hot`?`HOT`:`COLD`,m={...t,collectedStamps:d,lastDrink:i,vendingDrinksCollected:o},{next:h,justUnlockedFestival:g}=c(m),_=g?l():s({icon:i.icon,titleZh:`哐噹！掉出一罐「${i.nameZh}」（${f} ¥${i.priceYen}）`,titleEn:`Clunk! Dispensed ${i.nameEn} (${p} ¥${i.priceYen})`,subZh:u?`${i.noteZh}｜已蓋自販機印 (${d.length}/${U})`:`${i.noteZh}｜已品嚐 ${o.length}/${E.length} 款`,subEn:u?`${i.noteEn} · Jihanki Seal (${d.length}/${U})`:`${i.noteEn} · ${o.length}/${E.length} tasted`},4800);return t={...h,activeToast:_},Z(t),a(),i},triggerShishiClack:()=>{let e=!t.collectedStamps.includes(`stamp_zen`),n=e?[...t.collectedStamps,`stamp_zen`]:t.collectedStamps,r={...t,collectedStamps:n,shishiLastClackMs:Date.now()},{next:i,justUnlockedFestival:o}=c(r),u=o?l():s({icon:`🎋`,titleZh:`咔噠——鹿威竹筒清脆敲石`,titleEn:`Clack — Shishi-Odoshi Bamboo Fountain`,subZh:e?`已蓋枯山水禪印 (${n.length}/${U})`:`白川砂海歸於寧靜，水聲沁人心脾`,subEn:e?`Karesansui Zen Seal collected (${n.length}/${U})`:`Crisp bamboo resonance echoes across the raked gravel.`});t={...i,activeToast:u},Z(t),a()},triggerMatchaBrew:()=>{let e=t.matchaBrewCount+1,n=!t.collectedStamps.includes(`stamp_tea`),r=n?[...t.collectedStamps,`stamp_tea`]:t.collectedStamps,i={...t,collectedStamps:r,matchaBrewCount:e},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:`🍵`,titleZh:`手刷第 ${e} 碗宇治抹茶`,titleEn:`Whisked Uji Matcha Bowl #${e}`,subZh:n?`一期一會・已蓋茶亭御朱印 (${r.length}/${U})`:`細膩翠沫伴錦鯉池影，微苦茶韻回甘悠長`,subEn:n?`Ichigo ichie · Tea Ceremony Seal (${r.length}/${U})`:`Velvety jade froth savored beside the koi pond.`});t={...o,activeToast:d},Z(t),a()},hangEma:()=>{let e=t.emaHungCount+1,n=ut[(e-1)%ut.length],r=!t.collectedStamps.includes(`stamp_ema`),i=r?[...t.collectedStamps,`stamp_ema`]:t.collectedStamps,o={...t,collectedStamps:i,emaHungCount:e},{next:u,justUnlockedFestival:d}=c(o),f=d?l():s({icon:`🪵`,titleZh:`已掛上第 ${e} 塊祈願繪馬`,titleEn:`Hung Wish Ema Plaque #${e}`,subZh:r?`${n.zh}｜已蓋繪馬印 (${i.length}/${U})`:n.zh,subEn:r?`${n.en} · Ema Seal (${i.length}/${U})`:n.en},4800);t={...u,activeToast:f},Z(t),a()},offerJizoBlessing:()=>{let e=t.jizoBlessingCount+1,n=!t.collectedStamps.includes(`stamp_jizo`),r=n?[...t.collectedStamps,`stamp_jizo`]:t.collectedStamps,i={...t,collectedStamps:r,jizoBlessingCount:e},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:`🌺`,titleZh:`向地藏菩薩獻花祈福`,titleEn:`Offered Flowers at Jizo Shrine`,subZh:n?`願旅途一路平安・已蓋地藏印 (${r.length}/${U})`:`地藏菩薩微笑守護你的每一次探索與遠行`,subEn:n?`Safe travels blessed · Jizo Seal (${r.length}/${U})`:`Warm traveler blessings rest beneath the weeping sakura.`});t={...o,activeToast:d},Z(t),a()},soakOnsen:()=>{let e=!t.collectedStamps.includes(`stamp_onsen`),n=e?[...t.collectedStamps,`stamp_onsen`]:t.collectedStamps,r={...t,collectedStamps:n,onsenSteaming:!0},{next:i,justUnlockedFestival:o}=c(r),u=o?l():s({icon:`♨️`,titleZh:`泡進露天柚子秘湯`,titleEn:`Soaking in Yuzu Rotenburo`,subZh:e?`暖霧柚香洗去疲憊・已蓋秘湯印 (${n.length}/${U})`:`41°C 火山岩秘湯暖煙裊裊，清新柚香隨竹風飄散`,subEn:e?`Citrus steam restores the soul · Onsen Seal (${n.length}/${U})`:`41°C geothermal mist and golden yuzu drift under the bamboo.`});t={...i,activeToast:u},Z(t),a()},toggleOnsenSteam:()=>{let e=!t.onsenSteaming,n=!t.collectedStamps.includes(`stamp_onsen`),r=n?[...t.collectedStamps,`stamp_onsen`]:t.collectedStamps,i={...t,collectedStamps:r,onsenSteaming:e},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:`♨️`,titleZh:e?`柚子秘湯暖霧升騰`:`露天秘湯轉為澄鏡靜水面`,titleEn:e?`Yuzu Onsen Steam Rising`:`Onsen Steam Calmed`,subZh:n?`已蓋柚子秘湯印 (${r.length}/${U})`:e?`溫熱泉水散發清甜柚子香氣`:`火山石池面映照竹林月色`,subEn:n?`Yuzu Onsen Seal collected (${r.length}/${U})`:e?`Warm geothermal mist curls over floating golden yuzu.`:`Still turquoise water mirrors the bamboo canopy.`});t={...o,activeToast:d},Z(t),a()},toggleLanterns:()=>{let e=!t.collectedStamps.includes(`stamp_torii`),n=e?!0:!t.lanternsLit,r=e?[...t.collectedStamps,`stamp_torii`]:t.collectedStamps,i={...t,collectedStamps:r,lanternsLit:n},{next:o,justUnlockedFestival:u}=c(i),d=u?l():s({icon:`⛩️`,titleZh:e?`於朱紅鳥居一禮・點亮全區石燈籠`:n?`已點亮聖域石燈籠`:`已熄滅石燈籠・靜賞月色`,titleEn:e?`Bowed at Torii · Sanctuary Lanterns Lit`:n?`Sanctuary Stone Lanterns Lit`:`Lanterns Dimmed Under Moonlight`,subZh:e?`已蓋朱紅鳥居御朱印 (${r.length}/${U})`:n?`15 盞暖光燈火指引京都庭園小徑`:`再次與鳥居互動即可重新點亮燈火`,subEn:e?`Vermilion Torii Seal collected (${r.length}/${U})`:n?`15 warm sanctuary lanterns illuminate the stone paths.`:`Interact with the Torii again to relight the paths.`});t={...o,activeToast:d},Z(t),a()},toggleMatsuriFestival:e=>{if(!t.matsuriFestivalUnlocked)return;let n=typeof e==`boolean`?e:!t.matsuriFestivalActive;if(n===t.matsuriFestivalActive)return;let r=s({icon:`🏮`,titleZh:n?`開啟「燈籠祭典」夜間盛景`:`返回日常靜謐庭園燈光`,titleEn:n?`Matsuri Lantern Festival On`:`Returned to Quiet Sanctuary Glow`,subZh:n?`全區暖金光暈倍增，祝你旅途常伴星火`:`隨時可於御朱印護照重新啟動祭典模式`,subEn:n?`Golden lantern halos shimmer across the entire estate.`:`Re-enable Festival Mode anytime from your Goshuin Passport.`});t={...t,matsuriFestivalActive:n,lanternsLit:n?!0:t.lanternsLit,activeToast:r},Z(t),a()},setPassportOpen:e=>{t.passportOpen!==e&&(t={...t,passportOpen:e,omikujiModalOpen:!e&&t.omikujiModalOpen},a())},closeOmikuji:()=>{t.omikujiModalOpen&&(t={...t,omikujiModalOpen:!1},a())},setActiveZone:e=>{t.activeZoneId!==e&&(t={...t,activeZoneId:e},a())},showToast:(e,n=st)=>{let r=s(e,n);return t={...t,activeToast:r},a(),r.id},dismissToast:()=>{t.activeToast!==null&&(o(),t={...t,activeToast:null},a())},resetProgress:()=>{o(),Q();let e=t.titleDismissed,n=s({icon:`🔄`,titleZh:`已重置京都秘境探索進度`,titleEn:`Sanctuary Progress Reset`,subZh:`御朱印帳與金色紙鶴已清空，重新展開旅程吧`,subEn:`Goshuin stamps and origami cranes cleared for a fresh journey.`});t={...$(e),activeToast:n},a()},dispose:()=>{o(),n.clear()}}}export{E as _,S as a,j as b,O as c,ae as d,k as f,ie as g,C as h,V as i,x as l,te as m,U as n,w as o,b as p,mt as r,v as s,W as t,ne as u,A as v,N as y};