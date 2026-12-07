import{$ as e,B as t,Bn as n,Dt as r,F as i,I as a,In as o,L as s,Mn as c,Ot as l,P as u,T as d,Tt as f,Vn as p,_t as m,bn as h,c as g,ct as _,d as v,dt as y,et as b,f as x,ft as S,gt as C,jn as w,kn as T,kt as E,l as D,lt as O,nr as k,o as A,p as j,rr as M,st as N,tr as P,ut as F,yn as I,z as L}from"./vendor-three-core-eThXTdTw.js";import{a as R,i as z,n as B,o as V,r as H,t as U}from"./vendor-three-DXMXbatZ.js";import{a as W,i as G,n as K,o as ee,r as q,s as J,t as te}from"./vendor-postprocessing-BFAE3mia.js";import{t as Y}from"./vendor-bvh-DrMvFpog.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var ne={canonical:`three_gltf_yup`,units:`meters`,handedness:`right`,upAxis:`+Y`,rightAxis:`+X`,frontAxis:`+Z`,originDescription:`Center of diorama plinth top surface (Y = 0.0 is yard gravel ground plane; +Z faces the front viewer).`,blenderMapping:{upAxis:`+Z`,rightAxis:`+X`,frontAxis:`-Y`,positionThreeToBlender:`[x, -z, y]`,positionBlenderToThree:`[x, z, -y]`,dimensionsThreeToBlender:`[sizeX, sizeZ, sizeY]`,boundsThreeToBlender:{x:`[minX, maxX]`,y:`[-maxZ, -minZ]`,z:`[minY, maxY]`},rotationAxisMap:{threeX:`+blenderX`,threeY:`+blenderZ`,threeZ:`-blenderY`},gltfExportFlag:`export_yup=True`}},X={wallThickness:.24,slabThickness:.24,groundFloorY:.28,groundCeilingY:3.04,loftFloorY:3.28,roofMinY:5.75,roofMaxY:6.65,plinth:{box:{min:[-8,-.95,-7.5],max:[8,0,7.5]},width:16,depth:15,thickness:.95,bevelWidth:.12,bevelSegments:3,shadowReveal:{yMin:-.2,yMax:-.16,inset:.04},baseFoot:{yMin:-.95,yMax:-.78,inset:.15},yardGravelBox:{min:[-7.85,-.02,-7.35],max:[7.85,0,7.35]}},foundation:{box:{min:[-4.4,0,-3.2],max:[4.4,.28,2.2]},baseRevealInset:.06,baseRevealHeight:.08},floors:{groundCabin:{box:{min:[-4.4,.2,-3.2],max:[4.4,.28,2.2]},topY:.28},loftMezzanine:{footprint:{min:[-1.4,3.04,-3.2],max:[4.4,3.28,.4]},stairwellCutout:{min:[-.72,3.04,-1.66],max:[.48,3.28,.4]},solidSegments:[{id:`loft_slab_north_bridge`,min:[-1.4,3.04,-3.2],max:[.48,3.28,-1.66]},{id:`loft_slab_west_ledge`,min:[-1.4,3.04,-1.66],max:[-.72,3.28,.4]},{id:`loft_slab_east_bedroom`,min:[.48,3.04,-3.2],max:[4.4,3.28,.4]}],topY:3.28},upperRoofTerrace:{box:{min:[-4.4,3.04,-3.2],max:[-1.4,3.28,-.2]},walkableBox:{min:[-4.22,3.28,-3.02],max:[-1.4,5.5,-.38]},railingHeight:1.05,planterBox:{min:[-4.24,3.28,-1.1],max:[-3.55,3.82,-.38]},topY:3.28},deckFront:{box:{min:[-4.8,.06,2.2],max:[5.6,.24,4.8]},cantileverSupportInset:.45,topY:.24},deckEast:{box:{min:[4.4,.06,-2.4],max:[5.6,.24,2.2]},topY:.24},frontStoneSteps:[{id:`step_upper`,box:{min:[-3.2,.08,4.8],max:[3.6,.16,5.5]},topY:.16,ledStripY:.14},{id:`step_lower`,box:{min:[-3,0,5.5],max:[3.8,.08,6.2]},topY:.08,ledStripY:.06},{id:`step_apron`,box:{min:[-2.6,0,6.2],max:[3.6,.015,7.15]},topY:.015,ledStripY:null}]},roof:{detachableGroup:`Roof_Detachable`,cutawayLiftY:4.8,slopePlane:{referenceZ:-3.85,soffitBaseY:5.75,slopePerMeterZ:.085294,thickness:.32,pitchDegrees:4.88,frontEaveZ:2.95,frontSoffitY:6.33,frontTopY:6.65,snowLipHeight:.08},overhangs:{front:.75,rear:.65,left:.65,right:.65},plates:[{id:`Roof_Main_LoftWing`,footprintXZ:{minX:-2.05,maxX:5.05,minZ:-3.85,maxZ:1.05},usesSlopePlane:!0},{id:`Roof_Main_LivingWing`,footprintXZ:{minX:-5.05,maxX:1.25,minZ:-.85,maxZ:2.95},usesSlopePlane:!0,chimneyCollarCutoutXZ:{minX:-4.3,maxX:-3.54,minZ:.03,maxZ:1.07}},{id:`Roof_Wellness_Canopy`,footprintXZ:{minX:.6,maxX:5.05,minZ:.4,maxZ:2.85},usesSlopePlane:!1,flatYMin:3.04,flatYMax:3.36}]},chimney:{hearthBaseBox:{min:[-4.16,.28,-.05],max:[-3.48,.56,1.05]},fireboxBox:{min:[-4.16,.56,.05],max:[-3.54,1.38,.95]},flueBox:{min:[-4.26,1.38,.07],max:[-3.58,7.25,1.03]},smokeOrigin:[-3.92,7.3,.55],collarClearance:.04},walls:[{id:`Wall_North_Exterior`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,-3.2],max:[4.4,5.81,-2.96]},note:`West segment X:[-4.4,-1.4] rises only to Y=3.28 (Roof Terrace floor) plus 1.05m terrace railing; East segment X:[-1.4,4.4] rises to sloped roof soffit Y=5.81.`,heightZones:[{minX:-4.4,maxX:-1.4,minY:.28,maxY:3.28},{minX:-1.4,maxX:4.4,minY:.28,maxY:5.81}],openings:[{id:`Win_North_Living_High`,type:`window`,min:[-3.6,1.65,-3.2],max:[-2.2,2.75,-2.96],clearWidth:1.4,clearHeight:1.1}]},{id:`Wall_West_Exterior`,kind:`exterior`,axis:`x`,box:{min:[-4.4,.28,-3.2],max:[-4.16,6.27,2.2]},heightZones:[{minZ:-3.2,maxZ:-.2,minY:.28,maxY:3.28},{minZ:-.2,maxZ:2.2,minY:.28,maxY:6.27}],openings:[{id:`Win_West_Vinyl_Bay`,type:`window`,min:[-4.4,.42,-2.6],max:[-4.16,2.88,-.45],clearWidth:2.15,clearHeight:2.46},{id:`Win_West_Living_Corner`,type:`window`,min:[-4.4,.28,1.12],max:[-4.16,6.18,2.08],clearWidth:.96,clearHeight:5.9}]},{id:`Wall_South_Living_Facade`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,1.96],max:[.6,6.27,2.2]},openings:[{id:`Win_South_Living_Left`,type:`window`,min:[-4.16,.28,1.96],max:[-3.48,6.22,2.2],clearWidth:.68,clearHeight:5.94},{id:`Door_Front_Entry`,type:`door`,propId:`Prop_Front_Door`,min:[-3.4,.28,1.96],max:[-2.14,2.7,2.2],clearWidth:1.26,clearHeight:2.42},{id:`Win_South_Living_Transom`,type:`window`,min:[-3.4,2.78,1.96],max:[.48,6.22,2.2],clearWidth:3.88,clearHeight:3.44},{id:`Win_South_Living_StairBay`,type:`window`,min:[-2.04,.28,1.96],max:[.48,2.7,2.2],clearWidth:2.52,clearHeight:2.42}]},{id:`Wall_South_Wellness_Facade`,kind:`exterior`,axis:`z`,box:{min:[.6,.28,1.96],max:[4.4,3.04,2.2]},openings:[{id:`Door_Patio_Sliding`,type:`sliding_door`,propId:`Prop_Patio_Door`,min:[1,.28,1.96],max:[3.7,2.7,2.2],clearWidth:1.3,clearHeight:2.42,frameWidth:2.7}]},{id:`Wall_East_Exterior`,kind:`exterior`,axis:`x`,box:{min:[4.16,.28,-3.2],max:[4.4,6.11,2.2]},heightZones:[{minZ:-3.2,maxZ:.4,minY:.28,maxY:6.11},{minZ:.4,maxZ:2.2,minY:.28,maxY:3.04}],openings:[{id:`Win_East_Study_Picture`,type:`window`,min:[4.16,.95,-2.5],max:[4.4,2.78,-.2],clearWidth:2.3,clearHeight:1.83},{id:`Win_East_Wellness_Glass`,type:`window`,min:[4.16,.28,.55],max:[4.4,2.94,1.96],clearWidth:1.41,clearHeight:2.66},{id:`Win_East_Loft_Panoramic`,type:`window`,min:[4.16,3.28,-2.6],max:[4.4,5.88,.16],clearWidth:2.76,clearHeight:2.6}]},{id:`Wall_Interior_Spine_Ground`,kind:`interior`,axis:`x`,box:{min:[.48,.28,-3.2],max:[.72,3.04,2.2]},openings:[{id:`Portal_Living_Study`,type:`portal`,min:[.48,.28,-2.9],max:[.72,2.73,-1.6],clearWidth:1.3,clearHeight:2.45}]},{id:`Wall_Interior_Study_Wellness`,kind:`interior`,axis:`z`,box:{min:[.72,.28,.28],max:[4.16,3.04,.52]},openings:[{id:`Portal_Study_Wellness`,type:`portal`,min:[.95,.28,.28],max:[2.35,2.73,.52],clearWidth:1.4,clearHeight:2.45}]},{id:`Wall_Loft_South_Panoramic`,kind:`exterior`,axis:`z`,box:{min:[.48,3.28,.16],max:[4.4,6.11,.4]},openings:[{id:`Win_Loft_South_Panoramic`,type:`window`,propId:`Prop_Loft_Blinds`,min:[.64,3.34,.16],max:[4.16,5.9,.4],clearWidth:3.52,clearHeight:2.56}]},{id:`Wall_Loft_West_Terrace`,kind:`exterior`,axis:`x`,box:{min:[-1.4,3.28,-3.2],max:[-1.16,6.08,-.2]},openings:[{id:`Portal_Loft_RoofTerrace`,type:`portal`,min:[-1.4,3.28,-2.9],max:[-1.16,5.53,-1.66],clearWidth:1.24,clearHeight:2.25},{id:`Win_Loft_West_Terrace_Fixed`,type:`window`,min:[-1.4,3.45,-1.52],max:[-1.16,5.6,-.34],clearWidth:1.18,clearHeight:2.15}]},{id:`Wall_Atrium_North_Clerestory`,kind:`exterior`,axis:`z`,box:{min:[-4.4,3.28,-.2],max:[-1.4,6.06,.04]},openings:[{id:`Win_Atrium_Terrace_Clerestory`,type:`window`,min:[-4.16,3.36,-.2],max:[-1.52,5.9,.04],clearWidth:2.64,clearHeight:2.54}]}],glassMullions:{frameWidth:.055,frameDepth:.09,glassThickness:.024,verticalSpacingMax:1.35,transomYGround:2.74,mezzanineBalustrade:{height:1.05,yMin:3.28,yMax:4.33,glassThickness:.02,segments:[{id:`Balustrade_Overlook_South`,start:[-1.4,3.28,.36],end:[-.72,3.28,.36]},{id:`Balustrade_Stairwell_West`,start:[-.72,3.28,.36],end:[-.72,3.28,-1.66]},{id:`Balustrade_Stairwell_East`,start:[.48,3.28,.36],end:[.48,3.28,-1.66]}]}},stairs:{id:`Stairs_Ground_To_Loft`,style:`floating_dark_timber_l_turn`,width:1.2,totalRise:3,riserCount:16,riserHeight:.1875,treadThickness:.055,leg1:{direction:`+X`,treadCount:4,going:.25,slopeDegrees:36.87,zMin:.74,zMax:1.94,xStart:-1.72,xEnd:-.72,yStart:.28,yEnd:1.2175,rampCollider:{startBottom:[-1.97,.28,1.34],endTop:[-.72,1.2175,1.34],width:1.2}},midLanding:{box:{min:[-.72,1.1375,.74],max:[.48,1.2175,1.94]},topY:1.2175},leg2:{direction:`-Z`,treadCount:10,going:.24,slopeDegrees:38,xMin:-.72,xMax:.48,zStart:.74,zEnd:-1.66,yStart:1.2175,yEnd:3.28,rampCollider:{startBottom:[-.12,1.2175,.98],endTop:[-.12,3.28,-1.66],width:1.2}},treads:[{index:1,leg:1,min:[-1.72,.4125,.74],max:[-1.47,.4675,1.94]},{index:2,leg:1,min:[-1.47,.6,.74],max:[-1.22,.655,1.94]},{index:3,leg:1,min:[-1.22,.7875,.74],max:[-.97,.8425,1.94]},{index:4,leg:1,min:[-.97,.975,.74],max:[-.72,1.03,1.94]},{index:5,leg:2,min:[-.72,1.35,.5],max:[.48,1.405,.74]},{index:6,leg:2,min:[-.72,1.5375,.26],max:[.48,1.5925,.5]},{index:7,leg:2,min:[-.72,1.725,.02],max:[.48,1.78,.26]},{index:8,leg:2,min:[-.72,1.9125,-.22],max:[.48,1.9675,.02]},{index:9,leg:2,min:[-.72,2.1,-.46],max:[.48,2.155,-.22]},{index:10,leg:2,min:[-.72,2.2875,-.7],max:[.48,2.3425,-.46]},{index:11,leg:2,min:[-.72,2.475,-.94],max:[.48,2.53,-.7]},{index:12,leg:2,min:[-.72,2.6625,-1.18],max:[.48,2.7175,-.94]},{index:13,leg:2,min:[-.72,2.85,-1.42],max:[.48,2.905,-1.18]},{index:14,leg:2,min:[-.72,3.0375,-1.66],max:[.48,3.0925,-1.42]}],minClearHeadroom:2.54},furnitureFootprints:[{id:`Furn_Living_Rug`,areaId:`living`,walkable:!0,min:[-3.3,.28,-1.3],max:[-1.2,.295,.55]},{id:`Furn_Living_Sofa_Main`,areaId:`living`,walkable:!1,min:[-3.35,.28,-1.4],max:[-1.45,1.04,-.6]},{id:`Furn_Living_Sofa_Chaise`,areaId:`living`,walkable:!1,min:[-1.8,.28,-.6],max:[-1.05,1.04,0]},{id:`Furn_Living_CoffeeTable`,areaId:`living`,walkable:!1,min:[-2.85,.28,-.55],max:[-2.15,.68,.15]},{id:`Furn_Living_VinylConsole`,areaId:`living`,walkable:!1,min:[-3.65,.28,-2.92],max:[-2.45,1.06,-2.42]},{id:`Furn_Study_Desk`,areaId:`study`,walkable:!1,min:[3.26,.28,-2.4],max:[4.1,1.03,-.4]},{id:`Furn_Study_Chair`,areaId:`study`,walkable:!1,min:[2.56,.28,-1.72],max:[3.12,1.2,-1.08]},{id:`Furn_Study_Bookshelf`,areaId:`study`,walkable:!1,min:[1.7,.28,-2.94],max:[3.1,2.48,-2.56]},{id:`Furn_Wellness_Mat`,areaId:`wellness`,walkable:!0,min:[2.35,.28,.72],max:[3.95,.3,1.78]},{id:`Furn_Wellness_Bench`,areaId:`wellness`,walkable:!1,min:[2.85,.28,1.32],max:[3.78,.72,1.66]},{id:`Furn_Wellness_DumbbellRack`,areaId:`wellness`,walkable:!1,min:[2.55,.28,.54],max:[3.55,1.1,.88]},{id:`Furn_Loft_Bed`,areaId:`loft`,walkable:!1,min:[1.55,3.28,-2.92],max:[3.25,3.84,-.88]},{id:`Furn_Loft_Nightstand_West`,areaId:`loft`,walkable:!1,min:[1.06,3.28,-2.94],max:[1.48,3.78,-2.56]},{id:`Furn_Loft_Nightstand_East`,areaId:`loft`,walkable:!1,min:[3.44,3.28,-2.94],max:[3.94,3.78,-2.56]},{id:`Furn_Loft_LedgeConsole`,areaId:`loft`,walkable:!1,min:[-1.36,3.28,-1.62],max:[-.76,3.92,.32]},{id:`Furn_Terrace_LoungeChair`,areaId:`loft`,walkable:!1,min:[-3.65,3.28,-2.45],max:[-2.75,4.08,-1.55]}],soffitDownlights:[{id:`Soffit_Main_01`,position:[-4.2,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_02`,position:[-2.6,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.45},{id:`Soffit_Main_03`,position:[-1,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_04`,position:[.55,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Loft_01`,position:[2,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Loft_02`,position:[3.7,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Wellness_Front_01`,position:[1.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_Front_02`,position:[3.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_East_01`,position:[4.75,3.04,.95],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2},{id:`Soffit_Wellness_East_02`,position:[4.75,3.04,2.05],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2}],gardenBollards:[{id:`Bollard_01`,position:[-4.4,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_02`,position:[-1.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_03`,position:[2.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_04`,position:[4.65,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_05`,position:[6.25,0,2.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_06`,position:[6.25,0,-.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_07`,position:[-5.55,0,2.2],height:.62,radius:.07,lampY:.54},{id:`Bollard_08`,position:[-5.55,0,-2.4],height:.62,radius:.07,lampY:.54}],trees:[{id:`Tree_Pine_NW_Tall`,species:`pine`,position:[-6.35,0,-5.2],height:6.8,trunkRadius:.22,crownRadius:1.55},{id:`Tree_Pine_N_Tall`,species:`pine`,position:[-2.8,0,-5.85],height:7.2,trunkRadius:.24,crownRadius:1.65},{id:`Tree_Birch_NE_Mid`,species:`birch`,position:[2.4,0,-5.6],height:5.4,trunkRadius:.16,crownRadius:1.45},{id:`Tree_Pine_NE_Corner`,species:`pine`,position:[6.1,0,-5.15],height:6.4,trunkRadius:.21,crownRadius:1.5},{id:`Tree_Maple_E_Accent`,species:`maple`,position:[6.45,0,-2.1],height:4.1,trunkRadius:.15,crownRadius:1.35},{id:`Tree_Birch_W_Mid`,species:`birch`,position:[-6.5,0,-.8],height:5.2,trunkRadius:.16,crownRadius:1.4},{id:`Tree_Maple_SW_Low`,species:`maple`,position:[-6.25,0,3.6],height:3.6,trunkRadius:.14,crownRadius:1.25}],shrubs:[{id:`Shrub_SW_Steps`,position:[-4.95,0,5.1],radius:.72,height:.55},{id:`Shrub_SE_Deck`,position:[5.15,0,4.9],radius:.65,height:.48},{id:`Shrub_E_Border`,position:[6.45,0,1.35],radius:.62,height:.45},{id:`Shrub_E_South`,position:[6.55,0,4.25],radius:.55,height:.38},{id:`Shrub_W_Hearth`,position:[-5.5,0,.75],radius:.68,height:.58},{id:`Shrub_NW_Back`,position:[-4.9,0,-4.6],radius:.85,height:.72},{id:`Shrub_N_Center`,position:[0,0,-4.95],radius:.8,height:.65},{id:`Shrub_NE_Back`,position:[4.55,0,-4.75],radius:.76,height:.62}]},re=[{id:`living`,labelEn:`Living & Hearth`,labelZh:`客廳壁爐`,floorLevel:0,box3:{min:[-4.4,.28,-3.2],max:[.6,5.95,2.2]},hotspotAnchor:[-2.2,2.35,1.65],cutawayAnchor:[-2.35,1.45,.15],cameraPos:[-.8,4.6,8.6],cameraTarget:[-2.2,1.65,.2],optimalTempC:[20,24],optimalHumidityPct:[45,60],defaultTempC:22,defaultHumidityPct:52},{id:`study`,labelEn:`Study & Workbench`,labelZh:`書房工作站`,floorLevel:0,box3:{min:[.6,.28,-3.2],max:[4.4,3.04,.4]},hotspotAnchor:[4.35,1.95,-1.35],cutawayAnchor:[2.85,1.55,-1.4],cameraPos:[10.4,3.8,-1.1],cameraTarget:[2.8,1.45,-1.4],optimalTempC:[20,23],optimalHumidityPct:[40,55],defaultTempC:21,defaultHumidityPct:48},{id:`wellness`,labelEn:`Wellness & Gear Corner`,labelZh:`訓練角落`,floorLevel:0,box3:{min:[.6,.28,.4],max:[4.4,3.04,2.2]},hotspotAnchor:[3.05,1.75,2.05],cutawayAnchor:[2.75,1.25,1.2],cameraPos:[7.8,3.9,7.6],cameraTarget:[2.6,1.25,1.2],optimalTempC:[18,22],optimalHumidityPct:[40,55],defaultTempC:19,defaultHumidityPct:46},{id:`loft`,labelEn:`Loft Bedroom`,labelZh:`閣樓睡房`,floorLevel:1,box3:{min:[-4.4,3.28,-3.2],max:[4.4,5.95,.4]},hotspotAnchor:[2.45,4.65,.35],cutawayAnchor:[2.35,4.35,-1.55],cameraPos:[8.8,7.8,7.4],cameraTarget:[1.8,4.15,-1.35],optimalTempC:[18,21],optimalHumidityPct:[45,60],defaultTempC:20,defaultHumidityPct:54},{id:`deck`,labelEn:`Deck & Garden`,labelZh:`戶外露台庭園`,floorLevel:0,box3:{min:[-7.8,0,-7.3],max:[7.8,3.2,7.3]},hotspotAnchor:[.4,1.15,4.55],cutawayAnchor:[.4,1.05,4.2],cameraPos:[7.2,4.2,11.8],cameraTarget:[.2,.85,3.8],optimalTempC:[18,26],optimalHumidityPct:[45,70],defaultTempC:23,defaultHumidityPct:62}],Z={living:re[0],study:re[1],wellness:re[2],loft:re[3],deck:re[4]},ie=[{nodeName:`Prop_Front_Door`,areaId:`deck`,position:[-2.77,1.49,2.08],interactionRadius:2.2,actionType:`toggle_door`,labelEn:`Front Entry Door`,labelZh:`正門玄關木門`,promptEn:`Open / Close Front Door`,promptZh:`開關正門`,animation:{kind:`rotate`,pivot:[-3.38,.28,2.08],axis:`y`,range:[0,1.658],durationMs:650},portals:[]},{nodeName:`Prop_Patio_Door`,areaId:`deck`,position:[1.675,1.49,2.08],interactionRadius:2.4,actionType:`toggle_slide`,labelEn:`Sliding Patio Glass Door`,labelZh:`露台落地玻璃趟門`,promptEn:`Slide Patio Door`,promptZh:`拉開／關上露台玻璃門`,animation:{kind:`translate`,pivot:[1,.28,2.08],axis:`x`,range:[0,1.3],durationMs:700},portals:[]},{nodeName:`Prop_Fireplace`,areaId:`living`,position:[-3.72,.95,.5],interactionRadius:2.4,actionType:`toggle_fireplace`,labelEn:`Basalt Hearth Fireplace`,labelZh:`玄武岩壁爐`,promptEn:`Ignite / Dampen Fireplace`,promptZh:`點燃／熄滅壁爐`,animation:{kind:`emissive_and_particles`,pivot:[-3.82,.72,.5],axis:`y`,range:[0,1],durationMs:900},portals:[]},{nodeName:`Prop_Main_Dimmer`,areaId:`living`,position:[.46,1.38,-1.52],interactionRadius:2,actionType:`cycle_dimmer`,labelEn:`Main Lighting Dimmer`,labelZh:`主燈調光掣`,promptEn:`Cycle Warm Lighting Mood`,promptZh:`切換室內暖光氣氛`,animation:{kind:`rotate`,pivot:[.46,1.38,-1.52],axis:`x`,range:[0,4.712],durationMs:320},portals:[]},{nodeName:`Prop_Vinyl_Player`,areaId:`living`,position:[-3.05,1.08,-2.67],interactionRadius:2.1,actionType:`toggle_audio`,labelEn:`Vinyl Soundscape Turntable`,labelZh:`黑膠唱盤音效`,promptEn:`Play / Pause Cabin Soundscape`,promptZh:`播放／暫停四季氛圍音樂`,animation:{kind:`continuous_spin`,pivot:[-3.05,1.09,-2.67],axis:`y`,range:[0,3.49],durationMs:1800},portals:[]},{nodeName:`Prop_Study_PC`,areaId:`study`,position:[3.82,1.38,-1.4],interactionRadius:2.3,actionType:`open_portal`,labelEn:`Dual-Monitor Workstation`,labelZh:`雙螢幕工作站`,promptEn:`Open ChillPark / 1TakePass`,promptZh:`開啟 ChillPark ／ 1TakePass`,animation:{kind:`emissive_toggle`,pivot:[3.82,1.38,-1.4],axis:`y`,range:[.4,1.4],durationMs:450},portals:[{id:`chillpark`,labelEn:`ChillPark`,labelZh:`ChillPark 主頁`,url:`/`},{id:`onetake`,labelEn:`1TakePass`,labelZh:`1TakePass 學車筆試`,url:`/1takepass/`}]},{nodeName:`Prop_Desk_Lamp`,areaId:`study`,position:[3.78,1.48,-2.18],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Architect Task Lamp`,labelZh:`建築師書檯燈`,promptEn:`Toggle Desk Lamp`,promptZh:`開關書檯燈`,animation:{kind:`emissive_toggle`,pivot:[3.78,1.48,-2.18],axis:`y`,range:[0,1],durationMs:300},portals:[]},{nodeName:`Prop_Loft_Blinds`,areaId:`loft`,position:[2.38,4.6,.12],interactionRadius:2.6,actionType:`toggle_blinds`,labelEn:`Motorized Cedar Blinds`,labelZh:`電動雪松木百葉簾`,promptEn:`Open / Close Loft Blinds`,promptZh:`開合閣樓木百葉簾`,animation:{kind:`rotate_slats`,pivot:[2.38,5.72,.12],axis:`x`,range:[0,1.431],durationMs:850},portals:[]},{nodeName:`Prop_Bedside_Lamp`,areaId:`loft`,position:[3.68,3.98,-2.66],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Warm Globe Bedside Lamp`,labelZh:`暖光球形床頭燈`,promptEn:`Toggle Bedside Lamp`,promptZh:`開關床頭燈`,animation:{kind:`emissive_toggle`,pivot:[3.68,3.98,-2.66],axis:`y`,range:[0,1],durationMs:350},portals:[]},{nodeName:`Prop_Pill_Box`,areaId:`loft`,position:[1.26,3.84,-2.68],interactionRadius:2.1,actionType:`open_portal`,labelEn:`Smart Pill Organizer`,labelZh:`智能食藥盒`,promptEn:`Open PillsReminder`,promptZh:`開啟食藥提醒`,animation:{kind:`rotate`,pivot:[1.26,3.84,-2.76],axis:`x`,range:[0,-1.396],durationMs:420},portals:[{id:`pillsreminder`,labelEn:`PillsReminder`,labelZh:`食藥提醒`,url:`/pillsreminder/`}]},{nodeName:`Prop_Dumbbells`,areaId:`wellness`,position:[3.05,.72,.71],interactionRadius:2.2,actionType:`open_portal`,labelEn:`Steel Dumbbell Rack`,labelZh:`啞鈴訓練架`,promptEn:`Open Workout Tracker`,promptZh:`開啟健身訓練`,animation:{kind:`translate`,pivot:[3.05,.72,.71],axis:`y`,range:[0,.08],durationMs:380},portals:[{id:`workout`,labelEn:`Workout`,labelZh:`健身訓練`,url:`/workout/`}]},{nodeName:`Prop_Garden_Lights`,areaId:`deck`,position:[4.65,.45,5.35],interactionRadius:2.4,actionType:`toggle_garden_lights`,labelEn:`Garden Bollard Uplights`,labelZh:`庭園矮柱燈光`,promptEn:`Toggle Garden Uplights`,promptZh:`開關庭園矮柱燈`,animation:{kind:`emissive_toggle`,pivot:[4.65,.54,5.35],axis:`y`,range:[0,1],durationMs:500},portals:[]},{nodeName:`Prop_Weather_Station`,areaId:`deck`,position:[-4.55,1.35,4.55],interactionRadius:2.4,actionType:`inspect_weather`,labelEn:`Nordic Weather Station`,labelZh:`戶外氣象站`,promptEn:`Inspect Live HK Weather & Seasons`,promptZh:`查看香港即時天氣與四季`,animation:{kind:`continuous_spin`,pivot:[-4.55,1.52,4.55],axis:`y`,range:[0,2.5],durationMs:2e3},portals:[]}],ae={Prop_Front_Door:ie[0],Prop_Patio_Door:ie[1],Prop_Fireplace:ie[2],Prop_Main_Dimmer:ie[3],Prop_Vinyl_Player:ie[4],Prop_Study_PC:ie[5],Prop_Desk_Lamp:ie[6],Prop_Loft_Blinds:ie[7],Prop_Bedside_Lamp:ie[8],Prop_Pill_Box:ie[9],Prop_Dumbbells:ie[10],Prop_Garden_Lights:ie[11],Prop_Weather_Station:ie[12]},oe={Cabin_Static:{nodeName:`Cabin_Static`,purpose:`Permanent architectural shell, beveled obsidian plinth, foundation, interior cedar floors, walls, floating stairs, chimney stack, railings, bollard housings, and static furniture.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Roof_Detachable:{nodeName:`Roof_Detachable`,purpose:`Upper sloped monopitch roof (with chimney collar cutout and warm cedar soffit) + lower wellness pavilion canopy; lifts +4.8m along +Y in Cutaway mode.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Lights_Emissive:{nodeName:`Lights_Emissive`,purpose:`HDR emissive fixtures (10 recessed soffit pods, step LED strips, 8 bollard lamp heads, ceiling coves, lamp globes, monitor screens, hearth embers) driving selective bloom.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Window_Glass:{nodeName:`Window_Glass`,purpose:`Floor-to-ceiling architectural glass panes, sliding/terrace glazing, and mezzanine glass balustrades with low-roughness physical reflections.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Foliage_Crowns:{nodeName:`Foliage_Crowns`,purpose:`Seasonal canopies of pines, birches, maples, shrubs, and roof terrace planter driven by custom uSeason (0..4) shader uniform.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Tree_Trunks:{nodeName:`Tree_Trunks`,purpose:`Dark pine and silver birch trunks/branches isolated from seasonal leaf tinting.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Snow_Overlay:{nodeName:`Snow_Overlay`,purpose:`Winter snow cap geometry on roof eaves, roof terrace ledges, yard mounds, and rocks smoothly blended via uSnowAmount.`,castShadow:!1,receiveShadow:!0,visibleInRuntime:!0},Col_Walkable:{nodeName:`Col_Walkable`,purpose:`Invisible low-poly watertight collision proxy (floors, rampified stair slopes, walls with >=1.24m doorway cutouts, furniture blockers, plinth perimeter guard) indexed by three-mesh-bvh.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1}},se={uvLayerName:`UV2`,gltfTexCoord:`TEXCOORD_1`,threeAttribute:`uv2`,resolution:[2048,2048],colorSpace:`linear`,channels:{R:{name:`AO`,description:`Cycles baked ambient occlusion (0.0 occluded crevice to 1.0 open exposure).`},G:{name:`SkyBounce`,description:`Cycles cool Nordic hemisphere sky bounce GI modulated by uDayFactor and seasonal sky tint.`},B:{name:`InteriorSpill`,description:`Cycles warm 2700K interior and soffit light spill GI modulated by interior dimmer, fireplace warmth, and night contrast.`}}},Q={isometric:{position:[14.5,11.2,15],target:[0,1.8,.2],fov:32,minDistance:8.5,maxDistance:32,minPolarAngle:.32,maxPolarAngle:1.38},cutaway:{position:[11.8,13.8,12.6],target:[0,2.1,-.4],fov:34,roofLiftY:4.8},interiorSpawn:{approachPosition:[-2.77,1.9,4.15],approachTarget:[-2.77,1.8,.6],spawnPosition:[-2.77,1.9,1.25],spawnTarget:[-1.8,1.82,-.6],spawnFloorY:.28,fov:62},areas:{living:{position:[-.8,4.6,8.6],target:[-2.2,1.65,.2],fov:38},study:{position:[10.4,3.8,-1.1],target:[2.8,1.45,-1.4],fov:38},wellness:{position:[7.8,3.9,7.6],target:[2.6,1.25,1.2],fov:38},loft:{position:[8.8,7.8,7.4],target:[1.8,4.15,-1.35],fov:38},deck:{position:[7.2,4.2,11.8],target:[.2,.85,3.8],fov:38}}},ce={eyeHeight:1.62,playerRadius:.34,playerHeight:1.8,stepHeight:.26,walkSpeed:2.8,sprintSpeed:4.4,gravity:-18,minDoorwayWidth:1.1,minDoorwayHeight:2.2,maxStairSlopeDeg:40,minHeadroom:2.2,plinthWalkBoundsXZ:{minX:-7.5,maxX:7.5,minZ:-7,maxZ:7}},le={worldBoundsXZ:{minX:-8,maxX:8,minZ:-7.5,maxZ:7.5,width:16,depth:15},floorSwitchY:2.25,plinthPolygon:[[-8,-7.5],[8,-7.5],[8,7.5],[-8,7.5]],roomPolygons:{living:{floorLevel:0,polygon:[[-4.4,-3.2],[.6,-3.2],[.6,2.2],[-4.4,2.2]]},study:{floorLevel:0,polygon:[[.6,-3.2],[4.4,-3.2],[4.4,.4],[.6,.4]]},wellness:{floorLevel:0,polygon:[[.6,.4],[4.4,.4],[4.4,2.2],[.6,2.2]]},loft:{floorLevel:1,polygon:[[-1.4,-3.2],[4.4,-3.2],[4.4,.4],[-1.4,.4]],terracePolygon:[[-4.4,-3.2],[-1.4,-3.2],[-1.4,-.2],[-4.4,-.2]]},deck:{floorLevel:0,polygon:[[-4.8,2.2],[4.4,2.2],[4.4,-2.4],[5.6,-2.4],[5.6,4.8],[-4.8,4.8]],stepsPolygon:[[-3.2,4.8],[3.6,4.8],[3.8,6.2],[-3,6.2]]}},stairPolygon:[[-1.72,.74],[-.72,.74],[-.72,-1.66],[.48,-1.66],[.48,1.94],[-1.72,1.94]],doorwaySegments:[{id:`Door_Front_Entry`,floorLevel:0,start:[-3.4,2.08],end:[-2.14,2.08]},{id:`Door_Patio_Sliding`,floorLevel:0,start:[1,2.08],end:[2.3,2.08]},{id:`Portal_Living_Study`,floorLevel:0,start:[.6,-2.9],end:[.6,-1.6]},{id:`Portal_Study_Wellness`,floorLevel:0,start:[.95,.4],end:[2.35,.4]},{id:`Portal_Loft_RoofTerrace`,floorLevel:1,start:[-1.28,-2.9],end:[-1.28,-1.66]}]},ue={schemaVersion:`1.0.0`,project:`Modern Nordic Dark-Timber & Glass Split-Level Cabin Diorama`,routeBase:`/home/`,coordinateSystem:ne,architecture:X,areas:re,props:ie,structuralGroups:oe,lightmapSpec:se,cameraPresets:Q,walkConstraints:ce,minimap:le};function de(e,t){let{minX:n,minZ:r,width:i,depth:a}=le.worldBoundsXZ;return[(e-n)/i,(t-r)/a]}function fe(e,t,n){let r=r=>e>=r.min[0]&&e<=r.max[0]&&t>=r.min[1]&&t<=r.max[1]&&n>=r.min[2]&&n<=r.max[2];return t>=X.loftFloorY-.15&&r(Z.loft.box3)?`loft`:r(Z.study.box3)?`study`:r(Z.wellness.box3)?`wellness`:r(Z.living.box3)?`living`:`deck`}var pe=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],me=ue.props.map(e=>e.nodeName),he=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`];function ge(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function _e(e){return Array.isArray(e)?e:[e]}function ve(e,t){return _e(e.material).some(e=>t(e.name||``))}function ye(e,t){return t?!0:ve(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function be(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=_e(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function xe(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Se(e,t,r){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof n&&!r.has(t)&&(r.add(t),t.dispose());e.dispose()}}async function Ce(t,n){let r=ge(`models/nordic_cabin.glb`,t),i=ge(`textures/cabin_lightmap.png`,t),a=0,o=0,s=()=>{n&&n(Math.min(1,Math.max(0,a*.8+o*.2)))};await H.ready;let c=new z;c.setMeshoptDecoder(H);let l=new p,[d,f]=await Promise.all([c.loadAsync(r,e=>{e.lengthComputable&&e.total>0&&(a=Math.min(1,e.loaded/e.total),s())}),l.loadAsync(i,e=>{e.lengthComputable&&e.total>0&&(o=Math.min(1,e.loaded/e.total),s())})]);a=1,o=1,s(),f.name=`cabin_lightmap`,f.colorSpace=``,f.flipY=!1,f.generateMipmaps=!0,f.minFilter=b,f.magFilter=e,f.wrapS=x,f.wrapT=x,f.needsUpdate=!0;let m=d.scene;m.name=`Nordic_Cabin_Root`;let h={};for(let e of pe){let t=m.getObjectByName(e);if(t)h[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new u;t.name=e,m.add(t),h[e]=t}}let g={};for(let e of me){let t=m.getObjectByName(e);if(t)g[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new u;t.name=e,m.add(t),g[e]=t}}let _=m.getObjectByName(`Prop_Vinyl_Platter`)??null,v=m.getObjectByName(`Prop_Pill_Box_Lid`)??null,S=m.getObjectByName(`Prop_Weather_Anemometer`)??null,C=[];m.traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&C.push(e)}),C.sort((e,t)=>e.name.localeCompare(t.name));let w={};for(let e of he)w[e]=[];let T=[],E=new Set,D=new Map;for(let e of pe){let t=h[e],n=ue.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(e=>{if(!(e instanceof y))return;let t=be(e),a=ye(e,r);if(t!==null||i){let n=t??`cove`;E.has(e)||(E.add(e),xe(e,n,D),w[n].push(e),T.push(e)),e.castShadow=!1,e.receiveShadow=!1}else a?(e.castShadow=!1,e.receiveShadow=!1):(e.castShadow=n.castShadow,e.receiveShadow=n.receiveShadow)})}h.Col_Walkable.visible=!1;let O=0;return m.traverse(e=>{e instanceof y&&e.geometry.hasAttribute(`uv1`)&&(O+=1)}),{gltf:d,root:m,lightmapTexture:f,groups:h,props:g,propAnimNodes:{vinylPlatter:_,pillBoxLid:v,weatherAnemometer:S,blindSlats:C},emissives:w,emissiveMeshes:T,uv1MeshCount:O,dispose:()=>{let e=new Set,t=new Set,n=new Set;f.dispose(),n.add(f),m.traverse(r=>{if(r instanceof y){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of _e(r.material))Se(e,t,n)}})}}}var we=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,Te=`
uniform vec3 uVoidColor;
uniform vec3 uMidColor;
uniform vec3 uGlowInner;
uniform vec3 uGlowOuter;
uniform vec3 uFloorBounce;
uniform vec2 uGlowCenter;
uniform vec2 uGlowRadii;
uniform float uGlowStrength;
uniform float uDayFactor;

varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  // Vertical architectural studio gradient (zenith -> horizon -> grounded dark floor).
  float y = clamp(vUv.y, 0.0, 1.0);
  float horizonBand = smoothstep(0.06, 0.62, y);
  float zenithBand = smoothstep(0.48, 1.0, y);

  vec3 nightBase = mix(uVoidColor, uMidColor, horizonBand * 0.68);
  vec3 dayBase = mix(uFloorBounce, uMidColor, smoothstep(0.0, 0.44, y));
  dayBase = mix(dayBase, uVoidColor, zenithBand);

  vec3 col = mix(nightBase, dayBase, uDayFactor);

  // Signature elliptical upper-left luxury bronze / seasonal studio aura.
  vec2 delta = vUv - uGlowCenter;
  // Subtle diagonal tilt so the glow sweeps softly toward the cabin roofline.
  float angle = -0.34;
  float cs = cos(angle);
  float sn = sin(angle);
  vec2 rotDelta = vec2(delta.x * cs - delta.y * sn, delta.x * sn + delta.y * cs);
  vec2 norm = rotDelta / max(uGlowRadii, vec2(0.001));
  float distSq = dot(norm, norm);

  float outerHalo = exp(-distSq * 1.15);
  float innerCore = exp(-distSq * 3.10);
  vec3 glowCol = mix(uGlowOuter, uGlowInner, innerCore);
  col += glowCol * outerHalo * uGlowStrength;

  // Subtle grounded studio bounce beneath the floating plinth silhouette (shifted lower-left per reference).
  vec2 floorDelta = (vUv - vec2(0.32, 0.14)) / vec2(0.42, 0.20);
  float floorMask = exp(-dot(floorDelta, floorDelta) * 1.35);
  col += uFloorBounce * floorMask * mix(0.28, 0.10, uDayFactor);

  // Soft edge framing toward obsidian corners (night) / architectural vignette (day).
  vec2 centered = (vUv - 0.5) * vec2(1.18, 1.08);
  float edgeFalloff = smoothstep(0.32, 0.96, length(centered));
  col *= mix(1.0, mix(0.64, 0.84, uDayFactor), edgeFalloff);

  // Triangular dither in linear space to eliminate dark-gradient 8-bit banding.
  float n1 = hash12(gl_FragCoord.xy);
  float n2 = hash12(gl_FragCoord.xy + vec2(17.13, 41.71));
  col += (n1 - n2) * (0.6 / 255.0);

  // Clamp strictly below selective bloom threshold (1.08) so backdrop never blooms while day sky breathes.
  col = clamp(col, vec3(0.0), vec3(mix(0.78, 0.94, uDayFactor)));

  gl_FragColor = vec4(col, 1.0);
}
`;function Ee(e){return e<0?0:e>1?1:e}function De(e){let t=Ee(e);return t*t*(3-2*t)}function Oe(e){let t=(e%4+4)%4,n=Math.floor(t)%4,r=De(t-Math.floor(t)),i=[0,0,0,0];return i[n]=1-r,i[(n+1)%4]=r,{spring:i[0],summer:i[1],autumn:i[2],winter:i[3]}}function ke(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function Ae(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function je(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function Me(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new v(e);return n.name=`bollard_pool_radial`,n.colorSpace=T,n.wrapS=x,n.wrapT=x,n.needsUpdate=!0,n}function Ne(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new v(e);return n.name=`plinth_contact_shadow`,n.colorSpace=T,n.wrapS=x,n.wrapT=x,n.needsUpdate=!0,n}function Pe(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof m)){t.toneMapped=!1;let e=t.color.clone(),n=r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new j(`#463f38`):r===`hearth`?e.clone():new j(`#1c1b1d`),a=t.emissive.clone();a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new j(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Fe(e,t,n){let r=Math.max(0,t),i=n===void 0?null:Ee(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Ie(e,t,n){let i=new u;i.name=`Cabin_Lighting_Rig`,e.add(i),t.shadowMap.enabled=!0,t.shadowMap.type=1;let o=new R(t);o.compileEquirectangularShader();let s=new B,f=o.fromScene(s,.04);s.dispose(),o.dispose(),e.environment=f.texture,e.environmentIntensity=.1,e.background=null;let p={uVoidColor:{value:new j(`#040406`)},uMidColor:{value:new j(`#0c0b10`)},uGlowInner:{value:new j(`#6c2f13`)},uGlowOuter:{value:new j(`#291207`)},uFloorBounce:{value:new j(`#261208`)},uGlowCenter:{value:new P(.14,.8)},uGlowRadii:{value:new P(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},m=new r(2,2),h=new c({name:`Mat_Backdrop_Void`,vertexShader:we,fragmentShader:Te,uniforms:p,depthWrite:!1,depthTest:!1,toneMapped:!1}),g=new y(m,h);g.name=`Backdrop_Void`,g.frustumCulled=!1,g.renderOrder=-1e3,g.castShadow=!1,g.receiveShadow=!1,i.add(g);let v=new d(9156338,.88);v.name=`Light_Key_Directional`,v.position.set(-11.5,13.5,9.5),v.target.position.set(0,1.4,0),v.castShadow=!0,v.shadow.mapSize.set(2048,2048),v.shadow.camera.left=-11,v.shadow.camera.right=11,v.shadow.camera.top=11,v.shadow.camera.bottom=-11,v.shadow.camera.near=1,v.shadow.camera.far=42,v.shadow.bias=-35e-5,v.shadow.normalBias=.025,v.shadow.radius=2.4,i.add(v),i.add(v.target);let b=new d(8301298,.94);b.name=`Light_Rim_Directional`,b.position.set(-13.5,9.6,-10.2),b.target.position.set(0,2.2,0),b.castShadow=!1,i.add(b),i.add(b.target);let x=new a(2901099,460038,.11);x.name=`Light_Hemisphere_Fill`,i.add(x);let C=new l(0xff6616,8,9.4,2);C.name=`Light_Interior_Hearth`,C.position.set(-3.22,1.04,.5),C.castShadow=!1,i.add(C);let w=new l(0xff9c42,8.4,13.2,2);w.name=`Light_Interior_LivingStudy`,w.position.set(.55,2.55,.18),w.castShadow=!1,i.add(w);let T=new l(0xffb25c,4.4,5.8,2);T.name=`Light_Interior_DeskLamp`,T.position.set(3.52,1.56,-1.96),T.castShadow=!1,i.add(T);let E=new l(0xffa248,7.6,10.5,2);E.name=`Light_Interior_Loft`,E.position.set(2.15,4.48,-1.25),E.castShadow=!1,i.add(E);let D=new l(0xffa754,3.4,6.8,2);D.name=`Light_Exterior_Terrace`,D.position.set(-2.75,4.22,-1.55),D.castShadow=!1,i.add(D);let O=Me(),A=new r(1.85,1.85),M=new S({name:`Mat_Bollard_Light_Pool`,map:O,color:new j(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),N=new u;N.name=`Garden_Bollard_Pools`;let F=[];for(let e of X.gardenBollards){let t=new y(A,M);t.name=`Pool_${e.id}`,t.rotation.x=-Math.PI*.5,t.position.set(e.position[0],e.position[1]+.045,e.position[2]),t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=2,N.add(t),F.push(t)}i.add(N);let I=Ne(),L=new r(23.5,22.5),z=new S({name:`Mat_Plinth_Contact_Shadow`,map:I,transparent:!0,opacity:.72,depthWrite:!1}),V=new y(L,z);V.name=`Plinth_Contact_Shadow`,V.rotation.x=-Math.PI*.5,V.position.set(0,-.955,0),V.castShadow=!1,V.receiveShadow=!1,V.renderOrder=-10,i.add(V);let H=Pe(n),U={spring:{voidColor:new j(`#05060b`),midColor:new j(`#13111c`),glowInner:new j(`#5a2440`),glowOuter:new j(`#220e1e`),floorBounce:new j(`#15101a`)},summer:{voidColor:new j(`#03060c`),midColor:new j(`#0d1626`),glowInner:new j(`#13354f`),glowOuter:new j(`#08182a`),floorBounce:new j(`#0d1421`)},autumn:{voidColor:new j(`#040406`),midColor:new j(`#0c0b10`),glowInner:new j(`#6c2f13`),glowOuter:new j(`#291207`),floorBounce:new j(`#261208`)},winter:{voidColor:new j(`#03060d`),midColor:new j(`#0d1624`),glowInner:new j(`#15365e`),glowOuter:new j(`#0c192c`),floorBounce:new j(`#0e1726`)}},W={spring:{voidColor:new j(`#354f6c`),midColor:new j(`#8ba3b8`),glowInner:new j(`#d4b4a8`),glowOuter:new j(`#6f859c`),floorBounce:new j(`#3b4552`)},summer:{voidColor:new j(`#274d7a`),midColor:new j(`#7da5cc`),glowInner:new j(`#bfd6ea`),glowOuter:new j(`#5a86b3`),floorBounce:new j(`#364556`)},autumn:{voidColor:new j(`#1b2738`),midColor:new j(`#6f5a4c`),glowInner:new j(`#e8a258`),glowOuter:new j(`#5b3c2b`),floorBounce:new j(`#221d1c`)},winter:{voidColor:new j(`#32455c`),midColor:new j(`#869cb3`),glowInner:new j(`#b6cce0`),glowOuter:new j(`#5d748f`),floorBounce:new j(`#374250`)}},G=new j(`#8fb5ee`),K=new j(`#84b0f2`),ee=new j(`#8bb6f2`),q=new j(`#9ec6fc`),J=new j(`#fff1e0`),te=new j(`#fff7ed`),Y=new j(`#ffc482`),ne=new j(`#dcebff`),re=new k(-11.5,13.5,9.5),Z=new k(-10.5,14.2,11),ie=new k(-9.6,16.2,11.4),ae=new k(-13.5,9.8,10.2),oe=new k(-11.2,10.4,12.2),se=new j(`#7eaaf2`),Q=new j(`#c9dcf2`),ce=new j(`#b8d6f7`),le=new j(`#e0bfa0`),ue=new j(`#cde0f7`),de=new j(`#2c446b`),fe=new j(`#070506`),pe=new j(`#b7d0ea`),me=new j(`#a8ccf0`),he=new j(`#d6b99c`),ge=new j(`#c4d8ed`),_e=new j(`#362d26`),ve=new j(`#ff6616`),ye=new j(`#ff9836`),be=new j,xe=new j,Se=new j,Ce=new j,De=new k,Ie=!1,Le=!1,Re=0,ze=1,Be=1,Ve=1,He=e=>{if(Le&&e===Ie)return;Ie=e;let t=e?1024:2048;(v.shadow.mapSize.x!==t||v.shadow.mapSize.y!==t)&&(v.shadow.mapSize.set(t,t),v.shadow.map&&(v.shadow.map.dispose(),v.shadow.map=null),v.shadow.needsUpdate=!0),v.shadow.radius=e?1.8:2.4};return{group:i,keyLight:v,rimLight:b,hemiLight:x,backdropMesh:g,update:t=>{let r=Ee(t.dayFactor),i=Ee(t.mainLightDimmer),a=Ee(t.hearthIntensity),o=Ee(t.blindsOpen),s=Ee(t.cutawayFactor),c=t.time;if(!Le)He(t.isMobile),ze=+!!t.deskLampOn,Be=+!!t.bedsideLampOn,Ve=+!!t.gardenLightsOn,Re=c,Le=!0;else{t.isMobile!==Ie&&He(t.isMobile);let e=Math.min(.1,Math.max(0,c-Re));Re=c;let n=1-Math.exp(-10*e);ze+=(+!!t.deskLampOn-ze)*n,Be+=(+!!t.bedsideLampOn-Be)*n,Ve+=(+!!t.gardenLightsOn-Ve)*n}let l=Oe(t.seasonValue);ke(be,U.spring.voidColor,U.summer.voidColor,U.autumn.voidColor,U.winter.voidColor,l),ke(xe,W.spring.voidColor,W.summer.voidColor,W.autumn.voidColor,W.winter.voidColor,l),p.uVoidColor.value.copy(be).lerp(xe,r),ke(be,U.spring.midColor,U.summer.midColor,U.autumn.midColor,U.winter.midColor,l),ke(xe,W.spring.midColor,W.summer.midColor,W.autumn.midColor,W.winter.midColor,l),p.uMidColor.value.copy(be).lerp(xe,r),ke(be,U.spring.glowInner,U.summer.glowInner,U.autumn.glowInner,U.winter.glowInner,l),ke(xe,W.spring.glowInner,W.summer.glowInner,W.autumn.glowInner,W.winter.glowInner,l),p.uGlowInner.value.copy(be).lerp(xe,r),ke(be,U.spring.glowOuter,U.summer.glowOuter,U.autumn.glowOuter,U.winter.glowOuter,l),ke(xe,W.spring.glowOuter,W.summer.glowOuter,W.autumn.glowOuter,W.winter.glowOuter,l),p.uGlowOuter.value.copy(be).lerp(xe,r),ke(be,U.spring.floorBounce,U.summer.floorBounce,U.autumn.floorBounce,U.winter.floorBounce,l),ke(xe,W.spring.floorBounce,W.summer.floorBounce,W.autumn.floorBounce,W.winter.floorBounce,l),p.uFloorBounce.value.copy(be).lerp(xe,r),p.uDayFactor.value=r;let u=Ae(.92,.86,1.12,.9,l);p.uGlowStrength.value=_.lerp(u,.72,r);let d=l.winter*r*.04;e.environmentIntensity=_.lerp(.1,.46,r)+d+s*.03,ke(be,G,K,ee,q,l),ke(xe,J,te,Y,ne,l),v.color.copy(be).lerp(xe,r),je(De,Z,ie,ae,oe,l),v.position.copy(re).lerp(De,r);let f=Ae(.86,.82,.88,1.14,l),m=Ae(2.85,2.95,3.1,2.75,l);v.intensity=_.lerp(f,m,r),ke(Se,Q,ce,le,ue,l),b.color.copy(se).lerp(Se,r),b.intensity=_.lerp(.94,.84,r),ke(Ce,pe,me,he,ge,l),x.color.copy(de).lerp(Ce,r),x.groundColor.copy(fe).lerp(_e,r),x.intensity=_.lerp(.11,.44,r);let h=1-.58*r,g=1+.11*Math.sin(c*7.3)+.07*Math.sin(c*13.7+1.1)+.04*Math.sin(c*23.1+2.4),y=Ee((g-.82)/.38);C.intensity=a*8*g*(1-.45*r),C.color.copy(ve).lerp(ye,y),C.position.set(-3.22+.04*Math.sin(c*9.1),1.04+.03*Math.sin(c*11.4+.7),.5+.03*Math.cos(c*8.3)),w.intensity=(i*8.4+a*1.15)*h*(1+s*.28),T.intensity=ze*4.4*(1-.48*r);let S=i*.42+Be*.58,O=1+(1-o)*.12;E.intensity=S*7.6*h*O*(1+s*.28),D.intensity=i*3.4*(1-.72*r)*(1-.35*s);let k=1-.82*r,A=Ve*.58*k;if(M.opacity=A,N.visible=A>.008,N.visible){let e=.86+.14*Ve;for(let t=0;t<F.length;t+=1){let n=e*(1+.015*Math.sin(c*1.4+t*.9));F[t].scale.set(n,n,1)}}z.opacity=_.lerp(.68,.84,r);let j=_.lerp(1,.36,r),P=_.lerp(1,.42,r),I=_.lerp(1,.62,r),L=_.lerp(1,.58,r),R=1+.13*Math.sin(c*3.1)+.07*Math.sin(c*7.4+.6),B=1+.2*Math.sin(c*9.5)+.12*Math.sin(c*17.3+.9),V=1+.08*Math.sin(c*5.7)+.05*Math.sin(c*12.1+1.4);Fe(H.hearth,a*3.55*R*I);let X=a>.01;for(let e=0;e<n.emissives.flames.length;e+=1)n.emissives.flames[e].visible=X;Fe(H.flames,a*4.15*B*I,a);let we=1-.58*s;Fe(H.soffit,i*3.45*j*we,i),Fe(H.stepLed,i*3.25*j,i),Fe(H.cove,i*2.85*j,i),Fe(H.dimmerHalo,(.32+.68*i)*2.35*L,.32+.68*i),Fe(H.floorLamp,i*2.95*P,i);let Te=Math.max(Ve*.9,i*.65);Fe(H.deckLantern,Te*2.65*V*j,Te),Fe(H.bollard,Ve*4.9*j,Ve),Fe(H.deskLamp,ze*3.15*P,ze),Fe(H.bedsideLamp,Be*2.95*P,Be);let Me=1+.03*Math.sin(c*1.6);Fe(H.pcScreen,_.lerp(1.92,1.18,r)*Me);let Ne=1+.08*Math.sin(c*1.8);Fe(H.pillLed,2.25*Ne*L);let Pe=1+.1*Math.sin(c*2.2+1);Fe(H.weatherRing,2.45*Pe*L);let Ue=1+.06*Math.sin(c*2.6+.4);Fe(H.vinylLed,2.3*Ue*L)},setQuality:He,dispose:()=>{e.remove(i),e.environment===f.texture&&(e.environment=null),f.dispose(),m.dispose(),h.dispose(),A.dispose(),M.dispose(),O.dispose(),L.dispose(),z.dispose(),I.dispose(),v.shadow.map&&(v.shadow.map.dispose(),v.shadow.map=null)}}}var Le=1.08,Re=.78,ze=1.08,Be=.26,Ve=.62,He=.3,Ue=.48;function We(e,t,n,r){let a=r?.isMobile??!1,o=e.capabilities.isWebGL2,s=a||!o?0:4;e.toneMapping=0,e.toneMappingExposure=r?.exposure??Le;let c=new K(e,{frameBufferType:i,multisampling:s}),l=new G(t,n),u=new te({mipmapBlur:!0,luminanceThreshold:r?.bloomThreshold??ze,luminanceSmoothing:r?.bloomSmoothing??Be,intensity:r?.bloomIntensity??Re,radius:r?.bloomRadius??Ve,resolutionScale:.5}),d=new W({mode:ee.AGX}),f=new J({offset:r?.vignetteOffset??He,darkness:r?.vignetteDarkness??Ue}),p=new q(n,u,d,f);c.addPass(l),c.addPass(p);let m=!1,h=!1;return{composer:c,bloomEffect:u,toneMappingEffect:d,vignetteEffect:f,render:r=>{h||(m?e.render(t,n):c.render(r))},resize:(e,t)=>{if(h)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));c.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(e.toneMappingExposure=t.exposure),t.bloomIntensity!==void 0&&(u.intensity=t.bloomIntensity),t.bloomThreshold!==void 0&&(u.luminanceMaterial.threshold=t.bloomThreshold),t.bloomSmoothing!==void 0&&(u.luminanceMaterial.smoothing=t.bloomSmoothing),t.bloomRadius!==void 0&&(u.mipmapBlurPass.radius=t.bloomRadius),t.vignetteOffset!==void 0&&(f.offset=t.vignetteOffset),t.vignetteDarkness!==void 0&&(f.darkness=t.vignetteDarkness)},setBypass:t=>{m=t,e.toneMapping=t?6:0},isBypassed:()=>m,dispose:()=>{h||(h=!0,u.dispose(),d.dispose(),f.dispose(),p.dispose(),l.dispose(),c.dispose())}}}var Ge=new Set([`Cabin_Static`,`Roof_Detachable`,`Tree_Trunks`]),Ke=new Set([`Lights_Emissive`,`Col_Walkable`]),qe=new j(`#4f76b8`),Je=[new j(`#9cc4f0`),new j(`#86bcf4`),new j(`#a4b8d6`),new j(`#b6d2f5`)],Ye=[.85,.92,.78,.9],Xe=.24,Ze=new j(1,.56,.22),Qe=new j(1,.36,.09),$e=new j,et=new j;function tt(e){return e<0?0:e>1?1:e}function nt(e,t,n){let r=tt((n-e)/(t-e));return r*r*(3-2*r)}function rt(e){return(e%4+4)%4}function it(e){return e<2?0:e<=3?nt(2.15,2.95,e):1-nt(3.05,3.88,e)}function at(e){return e<2.2?0:e<=3?nt(2.3,2.96,e):1-nt(3.04,3.7,e)}var ot=`
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}

float seasonNoise3D( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );

  float n000 = seasonHash31( i + vec3( 0.0, 0.0, 0.0 ) );
  float n100 = seasonHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = seasonHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = seasonHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = seasonHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = seasonHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = seasonHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = seasonHash31( i + vec3( 1.0, 1.0, 1.0 ) );

  float nx00 = mix( n000, n100, f.x );
  float nx10 = mix( n010, n110, f.x );
  float nx01 = mix( n001, n101, f.x );
  float nx11 = mix( n011, n111, f.x );

  float nxy0 = mix( nx00, nx10, f.y );
  float nxy1 = mix( nx01, nx11, f.y );
  return mix( nxy0, nxy1, f.z );
}

float seasonSnowFbm( vec3 p ) {
  return seasonNoise3D( p ) * 0.65 + seasonNoise3D( p * 2.17 + vec3( 13.7, 7.3, 19.1 ) ) * 0.35;
}

vec3 seasonComputeSnowGlints( vec3 worldPos, vec3 worldNormal, vec3 viewDirW, float mask, float dayFactor ) {
  vec3 keyDir = normalize( vec3( 0.44, 0.79, 0.42 ) );
  vec3 reflDir = reflect( -keyDir, worldNormal );
  vec3 crystalCell = floor( worldPos * 34.0 + viewDirW * 1.45 );
  float cellRand = fract( sin( dot( crystalCell, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 );
  float microFacet = smoothstep( 0.87, 0.995, cellRand );
  float viewSparkle = pow( max( dot( reflDir, viewDirW ), 0.0 ), 18.0 );
  vec3 glintTint = mix( vec3( 0.78, 0.90, 1.0 ), vec3( 1.0, 0.98, 0.95 ), dayFactor );
  float energy = ( viewSparkle * 1.25 + 0.22 ) * microFacet * mask * mix( 0.58, 0.95, dayFactor ) * 1.4;
  return glintTint * energy;
}
`,st=`
vec3 seasonSrgbToLinear( vec3 c ) {
  return pow( max( c, vec3( 0.0 ) ), vec3( 2.2 ) );
}

vec3 seasonLinearToSrgb( vec3 c ) {
  return pow( max( c, vec3( 0.0 ) ), vec3( 1.0 / 2.2 ) );
}

vec3 srgbToOklab( vec3 srgb ) {
  vec3 c = seasonSrgbToLinear( srgb );
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;

  float l_ = pow( max( l, 0.0 ), 1.0 / 3.0 );
  float m_ = pow( max( m, 0.0 ), 1.0 / 3.0 );
  float s_ = pow( max( s, 0.0 ), 1.0 / 3.0 );

  return vec3(
    0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
  );
}

vec3 oklabToLinear( vec3 lab ) {
  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;

  float l = l_ * l_ * l_;
  float m = m_ * m_ * m_;
  float s = s_ * s_ * s_;

  return max( vec3(
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), vec3( 0.0 ) );
}

vec3 oklabToSrgb( vec3 lab ) {
  return seasonLinearToSrgb( oklabToLinear( lab ) );
}

vec3 seasonBlendSrgbOklabLinear( vec3 srgbA, vec3 srgbB, float t ) {
  vec3 lab = mix( srgbToOklab( srgbA ), srgbToOklab( srgbB ), t );
  return oklabToLinear( lab );
}
`;function ct(){let e=X.floors.groundCabin.box,t=X.floors.loftMezzanine.footprint,n=X.roof.slopePlane,r=X.groundCeilingY,i=(e.min[0]+.04).toFixed(3),a=(e.max[0]-.04).toFixed(3),o=(e.min[2]+.04).toFixed(3),s=(e.max[2]-.12).toFixed(3),c=(e.min[1]-.06).toFixed(3),l=(r+.1).toFixed(3),u=(t.min[0]+.04).toFixed(3),d=(t.max[0]-.04).toFixed(3),f=(t.min[2]+.04).toFixed(3),p=(t.max[2]-.12).toFixed(3),m=(r+.04).toFixed(3),h=i,g=s,_=n.referenceZ.toFixed(4);return`
float seasonSdBox( vec3 p, vec3 bMin, vec3 bMax ) {
  vec3 c = 0.5 * ( bMin + bMax );
  vec3 h = 0.5 * ( bMax - bMin );
  vec3 q = abs( p - c ) - h;
  return length( max( q, vec3( 0.0 ) ) ) + min( max( q.x, max( q.y, q.z ) ), 0.0 );
}

// Returns 0.0 strictly inside enclosed warm cabin rooms, 1.0 outside (10cm smooth transition).
float seasonExteriorMask( vec3 wp ) {
  float roofSoffitY = ${n.soffitBaseY.toFixed(4)} + ${n.slopePerMeterZ.toFixed(6)} * ( wp.z - (${_}) ) + 0.04;

  float dGround = seasonSdBox(
    wp,
    vec3( ${i}, ${c}, ${o} ),
    vec3( ${a}, ${l}, ${s} )
  );
  float dLoft = seasonSdBox(
    wp,
    vec3( ${u}, ${m}, ${f} ),
    vec3( ${d}, roofSoffitY, ${p} )
  );
  float dAtrium = seasonSdBox(
    wp,
    vec3( ${h}, ${m}, -0.100 ),
    vec3( 0.560, roofSoffitY, ${g} )
  );

  float dInterior = min( dGround, min( dLoft, dAtrium ) );
  return smoothstep( -0.05, 0.05, dInterior );
}
`}var lt=ct();function ut(e){let t=e.getAttribute(`position`),n=t.count,r=new Int32Array(n);for(let e=0;e<n;e++)r[e]=e;let i=e=>{let t=e;for(;r[t]!==t;)t=r[t];let n=e;for(;r[n]!==t;){let e=r[n];r[n]=t,n=e}return t},a=(e,t)=>{let n=i(e),a=i(t);n!==a&&(r[a]=n)},o=new Map;for(let e=0;e<n;e++){let n=`${Math.round(t.getX(e)*1e3)},${Math.round(t.getY(e)*1e3)},${Math.round(t.getZ(e)*1e3)}`,r=o.get(n);r===void 0?o.set(n,e):a(r,e)}let s=e.getIndex();if(s){let e=s.array;for(let t=0;t+2<e.length;t+=3){let n=e[t],r=e[t+1],i=e[t+2];a(n,r),a(r,i)}}else for(let e=0;e+2<n;e+=3)a(e,e+1),a(e+1,e+2);let c=new Map,l=new Int32Array(n),u=0;for(let e=0;e<n;e++){let t=i(e),n=c.get(t);n===void 0&&(n=u++,c.set(t,n)),l[e]=n}return{componentOf:l,componentCount:u}}function dt(e,t){if(e.hasAttribute(`aFoliageMeta`))return;let n=e.getAttribute(`position`);if(!n)return;e.computeBoundingBox();let r=e.boundingBox,i=r?r.min.y:0,a=r?r.max.y:1,o=Math.max(a-i,.25),s=n.count,c=new Float32Array(s*4),l=t===1||t===2,u=null,d=null;if(l){let t=ut(e);d=t.componentOf;let r=new Float64Array(t.componentCount),i=new Float64Array(t.componentCount),a=new Float64Array(t.componentCount),o=new Uint32Array(t.componentCount);for(let e=0;e<s;e++){let t=d[e];r[t]=r[t]+n.getX(e),i[t]=i[t]+n.getY(e),a[t]=a[t]+n.getZ(e),o[t]=o[t]+1}u=new Float32Array(t.componentCount*3);for(let e=0;e<t.componentCount;e++){let t=1/Math.max(1,o[e]);u[e*3]=r[e]*t,u[e*3+1]=i[e]*t,u[e*3+2]=a[e]*t}}for(let e=0;e<s;e++){let r=n.getX(e),a=n.getY(e),s=n.getZ(e),l=tt((a-i)/o),f=t===3?l*l*.52:.28+.72*l,p=e*4;if(u&&d){let t=d[e];c[p]=u[t*3],c[p+1]=u[t*3+1],c[p+2]=u[t*3+2]}else c[p]=r,c[p+1]=a,c[p+2]=s;c[p+3]=f}e.setAttribute(`aFoliageMeta`,new g(c,4))}function ft(e){if(e.hasAttribute(`aSnowBaseY`))return;let t=e.getAttribute(`position`);if(!t)return;let n=t.count,r=new Float32Array(n),{componentOf:i,componentCount:a}=ut(e);if(a>1){let e=new Float32Array(a);e.fill(1/0);for(let r=0;r<n;r++){let n=i[r],a=t.getY(r);a<e[n]&&(e[n]=a)}for(let t=0;t<n;t++)r[t]=e[i[t]]}else{let e=new Map,i=Array(n);for(let r=0;r<n;r++){let n=`${Math.round(t.getX(r)*500)},${Math.round(t.getZ(r)*500)}`;i[r]=n;let a=t.getY(r),o=e.get(n);(o===void 0||a<o)&&e.set(n,a)}for(let a=0;a<n;a++)r[a]=e.get(i[a])??t.getY(a)}e.setAttribute(`aSnowBaseY`,new g(r,1))}function pt(e,t,n){return e.includes(t)?e.replace(t,n):e}function mt(e,t,n){if(e.userData.__seasonStaticPatched)return;e.userData.__seasonStaticPatched=!0,e.lightMap=t,e.lightMapIntensity=0;let r=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${r}|nordic-season-static-v1`;let i=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{i&&i(e,t),e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uGardenGlow=n.uGardenGlow,e.uniforms.uBlindsOpen=n.uBlindsOpen,e.uniforms.uSkyBounceColor=n.uSkyBounceColor,e.uniforms.uSkyBounceStrength=n.uSkyBounceStrength,e.uniforms.uWarmSpillColor=n.uWarmSpillColor,e.uniforms.uHearthSpillColor=n.uHearthSpillColor,e.vertexShader=pt(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=pt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  seasonWp = batchingMatrix * seasonWp;
#endif
#ifdef USE_INSTANCING
  seasonWp = instanceMatrix * seasonWp;
#endif
seasonWp = modelMatrix * seasonWp;
vSeasonWorldPos = seasonWp.xyz;

vec3 seasonObjNorm = objectNormal;
#ifdef USE_BATCHING
  seasonObjNorm = mat3( batchingMatrix ) * seasonObjNorm;
#endif
#ifdef USE_INSTANCING
  seasonObjNorm = mat3( instanceMatrix ) * seasonObjNorm;
#endif
vec3 seasonWorldNormRaw = mat3( modelMatrix ) * seasonObjNorm;
vSeasonWorldNormal = length( seasonWorldNormRaw ) > 1e-5 ? normalize( seasonWorldNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=pt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGardenGlow;
uniform float uBlindsOpen;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uWarmSpillColor;
uniform vec3 uHearthSpillColor;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${ot}
${lt}
`),e.fragmentShader=pt(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 seasonLm = vec3( 1.0, 0.0, 0.0 );
#ifdef USE_LIGHTMAP
  seasonLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif

vec3 seasonEffNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonEffNormal = -seasonEffNormal;
}

float seasonSnowMask = 0.0;
if ( uWinterWeight > 0.005 ) {
  float seasonExtMask = seasonExteriorMask( vSeasonWorldPos );
  if ( seasonExtMask > 0.001 ) {
    float snowNoise = seasonSnowFbm( vSeasonWorldPos * 1.35 );
    float upDot = dot( seasonEffNormal, vec3( 0.0, 1.0, 0.0 ) );
    float rawSnow = smoothstep( 0.52, 0.78, upDot + snowNoise * 0.16 );
    seasonSnowMask = rawSnow * seasonExtMask * uWinterWeight;

    // Warm radiant micro-melt right outside south floor-to-ceiling windows (Z: 2.0..3.6, X: -4.2..4.2)
    // so dark cedar deck seams peek subtly through snow in the warm window light pool.
    float winZoneX = smoothstep( -4.35, -3.75, vSeasonWorldPos.x ) * smoothstep( 4.35, 3.75, vSeasonWorldPos.x );
    float winZoneZ = smoothstep( 1.95, 2.20, vSeasonWorldPos.z ) * smoothstep( 3.70, 2.40, vSeasonWorldPos.z );
    float winZoneY = 1.0 - smoothstep( 0.75, 1.45, vSeasonWorldPos.y );
    float warmWindowZone = winZoneX * winZoneZ * winZoneY;
    if ( warmWindowZone > 0.001 ) {
      float meltFbm = seasonSnowFbm( vSeasonWorldPos * 2.35 + vec3( 4.1, 0.0, 2.7 ) );
      float meltPattern = smoothstep( 0.24, 0.80, meltFbm );
      float meltDrive = warmWindowZone * ( 0.45 + 0.55 * clamp( uInteriorWarmth * 0.65 + uFireplaceGlow * 0.35, 0.0, 1.0 ) );
      seasonSnowMask *= mix( 1.0, mix( 0.64, 1.0, meltPattern ), meltDrive );
    }

    // Linear crisp cool snow (#eaf2fa -> linear ~0.828, 0.891, 0.956)
    vec3 snowLinearAlbedo = vec3( 0.828, 0.891, 0.956 );
    diffuseColor.rgb = mix( diffuseColor.rgb, snowLinearAlbedo, seasonSnowMask );
  }
}
`),e.fragmentShader=pt(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
`),e.fragmentShader=pt(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
`),e.fragmentShader=pt(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
  irradiance += uSkyBounceColor * ( seasonLm.g * uSkyBounceStrength );
#endif
`),e.fragmentShader=pt(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  // Channel R: Crisp Cycles crevice AO grounding plank seams, stair treads & furniture bases
  float seasonAo = mix( 1.0, clamp( seasonLm.r, 0.0, 1.0 ), 0.84 );
  reflectedLight.indirectDiffuse *= seasonAo;
  reflectedLight.directDiffuse *= mix( 1.0, seasonAo, 0.48 );
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float seasonDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( seasonDotNV, seasonAo, material.roughness );
  #else
    reflectedLight.indirectSpecular *= mix( 1.0, seasonAo, 0.55 );
  #endif

  // Channel B: Dynamic Cycles 2500K molten-gold interior, fireplace, blinds & garden bollard light spill
  float daySpillDamp = mix( 1.0, 0.50, uDayFactor );
  float extSpillZone = seasonExteriorMask( vSeasonWorldPos );
  float hearthDist = length( vSeasonWorldPos - vec3( -3.72, 1.05, 0.50 ) );
  float hearthProximity = smoothstep( 6.4, 0.6, hearthDist );

  // Loft panoramic window spill (upper east exterior + wellness canopy) gated by blinds
  float loftWindowMask = smoothstep( 2.85, 3.25, vSeasonWorldPos.y ) * smoothstep( 0.0, 0.75, vSeasonWorldPos.x ) * extSpillZone;
  float blindsGate = mix( 0.78 + 0.22 * uBlindsOpen, 0.22 + 0.78 * uBlindsOpen, loftWindowMask );

  // Garden bollard / stone step / outer yard zone
  float yardDist = max(
    smoothstep( 3.2, 4.9, vSeasonWorldPos.z ),
    max( smoothstep( 4.35, 5.6, abs( vSeasonWorldPos.x ) ), smoothstep( -3.15, -4.4, vSeasonWorldPos.z ) )
  );

  float interiorTerm = uInteriorWarmth * 2.95 * blindsGate;
  float fireplaceTerm = uFireplaceGlow * ( 0.45 + 2.05 * hearthProximity );
  float gardenTerm = uGardenGlow * ( 0.18 + 1.55 * max( yardDist, extSpillZone * 0.55 ) );
  float totalSpillEnergy = ( interiorTerm + fireplaceTerm + gardenTerm ) * daySpillDamp;

  float hearthColorMix = clamp( uFireplaceGlow * hearthProximity * 0.62, 0.0, 0.65 );
  vec3 spillTint = mix( uWarmSpillColor, uHearthSpillColor, hearthColorMix );
  // Subtle minimum diffuse lift ensures dark basalt steps & Shou Sugi Ban catch visible warm spill
  vec3 spillAlbedo = max( material.diffuseColor, vec3( 0.075, 0.068, 0.062 ) );
  vec3 warmSpillRadiance = spillAlbedo * RECIPROCAL_PI * spillTint * ( seasonLm.b * totalSpillEnergy ) * mix( 1.0, seasonAo, 0.35 );
  reflectedLight.indirectDiffuse += warmSpillRadiance;
#endif

if ( seasonSnowMask > 0.01 ) {
  vec3 seasonViewDirW = normalize( cameraPosition - vSeasonWorldPos );
  reflectedLight.directSpecular += seasonComputeSnowGlints(
    vSeasonWorldPos,
    seasonEffNormal,
    seasonViewDirW,
    seasonSnowMask,
    uDayFactor
  );
  float snowRim = pow( 1.0 - max( dot( seasonEffNormal, seasonViewDirW ), 0.0 ), 2.6 );
  reflectedLight.indirectSpecular += vec3( 0.44, 0.66, 0.96 ) * snowRim * seasonSnowMask * 0.24 * mix( 1.0, 0.45, uDayFactor );
}
`)},e.needsUpdate=!0}function ht(e,t,n){if(e.userData.__seasonFoliagePatched)return;e.userData.__seasonFoliagePatched=!0;let r=+(t===1||t===2),i={value:t},a={value:r},o=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${o}|nordic-season-foliage-v1`;let s=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{s&&s(e,t),e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uSpecies=i,e.uniforms.uIsDeciduous=a,e.vertexShader=pt(e.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aFoliageMeta;

uniform float uTime;
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
`),e.vertexShader=pt(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vec3 foliageClusterCenter = aFoliageMeta.xyz;
float foliageWindWeight = aFoliageMeta.w;
vSeasonTipFactor = foliageWindWeight;

// Deciduous Maples & Birches shrink each leaf cluster around its own twig-tip center in Winter
if ( uIsDeciduous > 0.5 && uDeciduousShrink > 0.001 ) {
  float winterClusterScale = mix( 1.0, 0.18, uDeciduousShrink );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * winterClusterScale;
}

// Smooth root/height-weighted organic wind sway driven by uTime + world position phase
vec3 foliageWorldSeed = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float windAmp = mix( 0.075, 0.04, uDeciduousShrink * uIsDeciduous ) * uWindStrength * foliageWindWeight;
float windPhase = uTime * ( 1.35 + 0.35 * uWindStrength ) + foliageWorldSeed.x * 0.72 + foliageWorldSeed.z * 0.61;
float windGust = sin( windPhase ) + 0.42 * sin( windPhase * 2.13 + foliageWorldSeed.y * 0.85 );
float windCross = cos( windPhase * 0.83 + foliageWorldSeed.z * 0.91 ) * 0.65;
transformed.x += windGust * windAmp;
transformed.z += windCross * windAmp;
transformed.y += sin( windPhase * 1.67 + foliageWorldSeed.x ) * windAmp * 0.22;
`),e.vertexShader=pt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonFolWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonFolWp.xyz;
vec3 seasonFolNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonFolNormRaw ) > 1e-5 ? normalize( seasonFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=pt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uSeason;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;

${ot}
${st}

void seasonGetSpeciesPalette( float species, float tipMix, out vec3 cSpring, out vec3 cSummer, out vec3 cAutumn, out vec3 cWinter ) {
  if ( species < 0.5 ) {
    // 0: Nordic Pine (rich spring green -> deep emerald -> dark evergreen -> frosty winter pine)
    cSpring = mix( vec3( 0.13, 0.31, 0.19 ), vec3( 0.24, 0.47, 0.28 ), tipMix );
    cSummer = mix( vec3( 0.09, 0.23, 0.16 ), vec3( 0.17, 0.36, 0.23 ), tipMix );
    cAutumn = mix( vec3( 0.08, 0.19, 0.14 ), vec3( 0.15, 0.29, 0.20 ), tipMix );
    cWinter = mix( vec3( 0.09, 0.18, 0.16 ), vec3( 0.17, 0.29, 0.26 ), tipMix );
  } else if ( species < 1.5 ) {
    // 1: Accent Maple (rich sakura pink -> lush green -> crimson-amber #c84a1e/#d97724 -> frosted twig bud)
    cSpring = mix( vec3( 0.95, 0.55, 0.72 ), vec3( 0.99, 0.78, 0.86 ), tipMix );
    cSummer = mix( vec3( 0.18, 0.40, 0.21 ), vec3( 0.31, 0.55, 0.29 ), tipMix );
    cAutumn = mix( vec3( 0.784, 0.290, 0.118 ), vec3( 0.851, 0.467, 0.141 ), tipMix );
    cWinter = mix( vec3( 0.36, 0.32, 0.30 ), vec3( 0.76, 0.82, 0.88 ), tipMix );
  } else if ( species < 2.5 ) {
    // 2: Silver Birch (fresh Nordic spring green -> sunlit emerald -> glowing gold #d6a332 -> frosted twig bud)
    cSpring = mix( vec3( 0.43, 0.69, 0.28 ), vec3( 0.61, 0.83, 0.40 ), tipMix );
    cSummer = mix( vec3( 0.24, 0.48, 0.22 ), vec3( 0.40, 0.62, 0.30 ), tipMix );
    cAutumn = mix( vec3( 0.76, 0.52, 0.14 ), vec3( 0.89, 0.72, 0.26 ), tipMix );
    cWinter = mix( vec3( 0.42, 0.40, 0.38 ), vec3( 0.79, 0.85, 0.91 ), tipMix );
  } else {
    // 3: Evergreen Shrubs & Grasses (fresh spring green -> lush emerald -> rich bronze-olive -> frosted evergreen)
    cSpring = mix( vec3( 0.26, 0.50, 0.23 ), vec3( 0.44, 0.67, 0.31 ), tipMix );
    cSummer = mix( vec3( 0.14, 0.31, 0.18 ), vec3( 0.25, 0.46, 0.26 ), tipMix );
    cAutumn = mix( vec3( 0.35, 0.34, 0.16 ), vec3( 0.54, 0.43, 0.21 ), tipMix );
    cWinter = mix( vec3( 0.14, 0.25, 0.20 ), vec3( 0.24, 0.35, 0.30 ), tipMix );
  }
}

vec3 seasonEvalFoliageLinearColor( float seasonWrapped, float species, float tipMix ) {
  vec3 c0, c1, c2, c3;
  seasonGetSpeciesPalette( species, tipMix, c0, c1, c2, c3 );

  float frac = fract( seasonWrapped );
  float blendT = mix( frac, smoothstep( 0.0, 1.0, frac ), 0.30 );

  if ( seasonWrapped < 1.0 ) {
    return seasonBlendSrgbOklabLinear( c0, c1, blendT );
  } else if ( seasonWrapped < 2.0 ) {
    return seasonBlendSrgbOklabLinear( c1, c2, blendT );
  } else if ( seasonWrapped < 3.0 ) {
    return seasonBlendSrgbOklabLinear( c2, c3, blendT );
  }
  return seasonBlendSrgbOklabLinear( c3, c0, blendT );
}
`),e.fragmentShader=pt(e.fragmentShader,`#include <color_fragment>`,`
float seasonWrapped = mod( mod( uSeason, 4.0 ) + 4.0, 4.0 );
float canopyNoise = seasonNoise3D( vSeasonWorldPos * 1.85 );
float tipVariation = clamp( vSeasonTipFactor * 0.65 + canopyNoise * 0.35, 0.0, 1.0 );

vec3 seasonalLinear = seasonEvalFoliageLinearColor( seasonWrapped, uSpecies, tipVariation );

// Preserve per-tuft botanical AO and sunlit variation encoded in COLOR_0 (vColor)
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  float vColLum = clamp( dot( vColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.48, 1.25 );
  // Subtle natural tuft-to-tuft tonal modulation without distorting Oklab sakura/gold hues
  vec3 vColNeutral = mix( vec3( vColLum ), vColor.rgb, 0.22 );
  diffuseColor.rgb = seasonalLinear * vColNeutral;
  #ifdef USE_COLOR_ALPHA
    diffuseColor.a *= vColor.a;
  #endif
#else
  diffuseColor.rgb = seasonalLinear;
#endif

vec3 seasonFolNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonFolNormal = -seasonFolNormal;
}

float foliageFrostMask = 0.0;
if ( uWinterWeight > 0.005 ) {
  float upDot = dot( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ) );
  float frostNoise = seasonSnowFbm( vSeasonWorldPos * 2.2 );
  // Evergreens (pines & shrubs) catch rich crisp snow-dusted tops; shrunken deciduous buds take light frost
  float frostLo = mix( 0.32, 0.18, uIsDeciduous );
  float frostHi = mix( 0.76, 0.68, uIsDeciduous );
  float frostStrength = mix( 0.92, 0.62, uIsDeciduous );
  foliageFrostMask = smoothstep( frostLo, frostHi, upDot + frostNoise * 0.22 ) * uWinterWeight * frostStrength;
  vec3 frostLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, frostLinear, foliageFrostMask );
}
`),e.fragmentShader=pt(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
`),e.fragmentShader=pt(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
if ( foliageFrostMask > 0.02 ) {
  vec3 folViewDirW = normalize( cameraPosition - vSeasonWorldPos );
  reflectedLight.directSpecular += seasonComputeSnowGlints(
    vSeasonWorldPos,
    seasonFolNormal,
    folViewDirW,
    foliageFrostMask * 0.8,
    uDayFactor
  );
  float frostRim = pow( 1.0 - max( dot( seasonFolNormal, folViewDirW ), 0.0 ), 2.4 );
  reflectedLight.indirectSpecular += vec3( 0.45, 0.67, 0.95 ) * frostRim * foliageFrostMask * 0.16 * mix( 1.0, 0.4, uDayFactor );
}
`)},e.needsUpdate=!0}function gt(e,t){if(e.userData.__seasonSnowPatched)return;e.userData.__seasonSnowPatched=!0,e.color.set(`#eaf2fa`),e.roughness=.84,e.metalness=0,e.transparent=!0,e.opacity=0,e.depthWrite=!1;let n=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${n}|nordic-season-snowcap-v1`;let r=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{r&&r(e,n),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uSnowScaleY=t.uSnowScaleY,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=pt(e.vertexShader,`#include <common>`,`
#include <common>
attribute float aSnowBaseY;
uniform float uSnowScaleY;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=pt(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
float capScaleY = mix( 0.001, 1.0, uSnowScaleY );
transformed.y = aSnowBaseY + ( transformed.y - aSnowBaseY ) * capScaleY;
`),e.vertexShader=pt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonSnowWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonSnowWp.xyz;
vec3 seasonSnowNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonSnowNormRaw ) > 1e-5 ? normalize( seasonSnowNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=pt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${ot}
`),e.fragmentShader=pt(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 capNormalW = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  capNormalW = -capNormalW;
}
vec3 capViewDirW = normalize( cameraPosition - vSeasonWorldPos );

// Subtle sparkling snow micro-glints
reflectedLight.directSpecular += seasonComputeSnowGlints(
  vSeasonWorldPos,
  capNormalW,
  capViewDirW,
  uWinterWeight,
  uDayFactor
);

// Cool Nordic moonlight subsurface rim + faint warm cabin glow bounce on nearby drifts
float fresnelRim = pow( 1.0 - max( dot( capNormalW, capViewDirW ), 0.0 ), 2.35 );
vec3 moonSssColor = mix( vec3( 0.46, 0.70, 1.0 ), vec3( 0.74, 0.87, 1.0 ), uDayFactor );
reflectedLight.indirectDiffuse += moonSssColor * fresnelRim * mix( 0.24, 0.11, uDayFactor ) * uWinterWeight;

float cabinGlowDist = length( vSeasonWorldPos.xz - vec2( 0.0, 1.2 ) );
float warmBounce = smoothstep( 8.5, 2.2, cabinGlowDist ) * ( uInteriorWarmth * 0.6 + uFireplaceGlow * 0.4 ) * ( 1.0 - 0.65 * uDayFactor );
reflectedLight.indirectDiffuse += vec3( 1.0, 0.62, 0.30 ) * warmBounce * 0.24 * uWinterWeight;
`)},e.needsUpdate=!0}function _t(e){let t=new C({name:`Mat_Glass_Arch_Refined`,color:new j(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-fresnel-v1`,t.onBeforeCompile=t=>{t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.fragmentShader=pt(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
`),t.fragmentShader=pt(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function vt(e,t){let n=e,r=e.name;for(;n&&n!==t;){if(n.name===`Cabin_Static`||n.name===`Roof_Detachable`||n.name===`Tree_Trunks`||n.name===`Foliage_Crowns`||n.name===`Snow_Overlay`||n.name===`Window_Glass`||n.name===`Lights_Emissive`||n.name===`Col_Walkable`)return n.name;n.name&&(r=n.name),n=n.parent}return r}function yt(e,t){let n=`${e} ${t}`.toLowerCase();return n.includes(`maple`)?1:n.includes(`birch`)?2:n.includes(`shrub`)||n.includes(`grass`)||n.includes(`planter`)?3:0}function bt(e){return e.name===`Mat_Glass_Arch`||e.name===`Mat_Glass_Arch_Refined`}function xt(e){return!!(e.name.startsWith(`Mat_Emissive_`)||e.name===`Mat_Collider`||e instanceof m&&e.emissiveIntensity>.5&&(e.emissive.r>.05||e.emissive.g>.05||e.emissive.b>.05))}function St(e,t){t.channel=1,t.colorSpace=``,t.flipY=!1,t.wrapS=x,t.wrapT=x,t.needsUpdate=!0;let n={uTime:{value:0},uSeason:{value:2},uDayFactor:{value:0},uWinterWeight:{value:0},uDeciduousShrink:{value:0},uSnowScaleY:{value:.001},uWindStrength:{value:1},uInteriorWarmth:{value:1},uFireplaceGlow:{value:1},uGardenGlow:{value:1},uBlindsOpen:{value:1},uSkyBounceColor:{value:qe.clone()},uSkyBounceStrength:{value:Xe},uWarmSpillColor:{value:Ze.clone()},uHearthSpillColor:{value:Qe.clone()},uGlassBaseOpacity:{value:.045},uGlassFresnelBoost:{value:.24}},r=_t(n),i=[r],a=new Set,o=[],s=null,c=0,l=0,u=0,d=0;e.traverse(i=>{if(i.name===`Snow_Overlay`&&(s=i),!(i instanceof y))return;let f=vt(i,e);if(Ke.has(f))return;let p=i.geometry;if(p){if(f===`Window_Glass`)i.material=r,i.castShadow=!1,i.receiveShadow=!1,i.renderOrder=2,d++;else{if(Array.isArray(i.material)){let e=!1,t=i.material.map(t=>bt(t)?(e=!0,r):t);e&&(i.material=t,d++)}else if(i.material&&bt(i.material)){i.material=r,i.castShadow=!1,i.receiveShadow=!1,i.renderOrder=2,d++;return}if(f===`Foliage_Crowns`){let e=Array.isArray(i.material)?i.material:[i.material],t=!1;for(let r of e)if(r instanceof m){let e=yt(r.name,i.name);dt(p,e),ht(r,e,n),t=!0}t&&l++}else if(f===`Snow_Overlay`){ft(p);let e=Array.isArray(i.material)?i.material:[i.material],t=!1;for(let r of e)r instanceof m&&(gt(r,n),a.add(r),t=!0);i.castShadow=!1,i.receiveShadow=!0,i.visible=!1,o.push(i),t&&u++}else if(Ge.has(f)&&p.hasAttribute(`uv1`)){let e=Array.isArray(i.material)?i.material:[i.material],r=!1;for(let i of e)i instanceof m&&!bt(i)&&!xt(i)&&(mt(i,t,n),r=!0);r&&c++}}}}),s&&(s.visible=!1);let f=!1,p=e=>{if(f)return;let t=rt(e.seasonValue),i=tt(e.dayFactor),c=it(t),l=at(t),u=e.windStrength??1;n.uTime.value=e.time,n.uSeason.value=t,n.uDayFactor.value=i,n.uWinterWeight.value=c,n.uDeciduousShrink.value=l,n.uSnowScaleY.value=nt(.015,.85,c),n.uWindStrength.value=Math.max(0,u),n.uInteriorWarmth.value=Math.max(0,e.interiorWarmth),n.uFireplaceGlow.value=Math.max(0,e.fireplaceGlow),n.uGardenGlow.value=Math.max(0,e.gardenGlow),n.uBlindsOpen.value=tt(e.blindsOpen);let d=Math.floor(t)%4,p=(d+1)%4,m=t-Math.floor(t);$e.copy(Je[d]),et.copy(Je[p]),$e.lerp(et,m);let h=Ye[d]*(1-m)+Ye[p]*m;n.uSkyBounceColor.value.copy(qe).lerp($e,i),n.uSkyBounceStrength.value=Xe+(h-Xe)*i;let g=c>.015;s&&(s.visible=g);let _=g?nt(.015,.38,c):0,v=_>.55;for(let e of a)e.opacity=_,e.depthWrite!==v&&(e.depthWrite=v);for(let e of o)e.visible=g;let y=.045+.045*i,b=.24+.1*i;n.uGlassBaseOpacity.value=y,n.uGlassFresnelBoost.value=b,r.opacity=y,r.envMapIntensity=.36+.42*i};return p({time:0,seasonValue:2,dayFactor:0,interiorWarmth:1,fireplaceGlow:1,gardenGlow:1,blindsOpen:1,windStrength:1}),{update:p,getDebugStats:()=>({patchedStatic:c,patchedFoliage:l,patchedSnow:u,patchedGlass:d}),dispose:()=>{if(!f){f=!0;for(let e of i)e.dispose();i.length=0,a.clear(),o.length=0,s=null}}}}var Ct=240,wt=90,Tt=210,Et=650,Dt=14,Ot=40,kt=52,At=new k(-9,0,-8.5),jt=new k(18,11,17),Mt=.14;function Nt(){let e=X.floors.groundCabin.box,t=Z.living.box3,n=X.floors.loftMezzanine.footprint,r=X.floors.upperRoofTerrace.box,i=X.chimney.flueBox,a=X.roof.slopePlane,o=X.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??X.loftFloorY+.08;return{uRoofParams:{value:new M(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new k(e.min[0]-Mt,-.25,e.min[2]-Mt)},uExclGroundMax:{value:new k(e.max[0]+Mt,o+.04,e.max[2]+Mt)},uExclAtriumMin:{value:new k(t.min[0]-Mt,X.groundCeilingY,r.max[2]-Mt)},uExclAtriumMaxXZ:{value:new P(t.max[0]+Mt,t.max[2]+Mt)},uExclLoftMin:{value:new k(n.min[0]-Mt,n.min[1],n.min[2]-Mt)},uExclLoftMaxXZ:{value:new P(n.max[0]+Mt,n.max[2]+Mt)},uExclFlueMin:{value:new k(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new k(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var Pt=`
uniform vec4 uRoofParams;
uniform vec3 uExclGroundMin;
uniform vec3 uExclGroundMax;
uniform vec3 uExclAtriumMin;
uniform vec2 uExclAtriumMaxXZ;
uniform vec3 uExclLoftMin;
uniform vec2 uExclLoftMaxXZ;
uniform vec3 uExclFlueMin;
uniform vec3 uExclFlueMax;

float sdBox3(vec3 p, vec3 bMin, vec3 bMax) {
  vec3 center = 0.5 * (bMin + bMax);
  vec3 halfExt = 0.5 * (bMax - bMin);
  vec3 d = abs(p - center) - halfExt;
  return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0);
}

// Returns 0.0 strictly inside enclosed warm rooms & chimney flue; smooth 0.28m exterior cushion.
float cabinExclusionMask(vec3 p) {
  float roofTopY = uRoofParams.y + uRoofParams.z * (p.z - uRoofParams.x) + uRoofParams.w + 0.05;
  float dGround = sdBox3(p, uExclGroundMin, uExclGroundMax);
  float dAtrium = sdBox3(p, uExclAtriumMin, vec3(uExclAtriumMaxXZ.x, roofTopY, uExclAtriumMaxXZ.y));
  float dLoft   = sdBox3(p, uExclLoftMin,   vec3(uExclLoftMaxXZ.x,   roofTopY, uExclLoftMaxXZ.y));
  float dFlue   = sdBox3(p, uExclFlueMin, uExclFlueMax);
  float dMin = min(min(dGround, dAtrium), min(dLoft, dFlue));
  return smoothstep(0.0, 0.28, dMin);
}
`,Ft=`
mat3 rotateXYZ(vec3 ang) {
  float cx = cos(ang.x);
  float sx = sin(ang.x);
  float cy = cos(ang.y);
  float sy = sin(ang.y);
  float cz = cos(ang.z);
  float sz = sin(ang.z);

  mat3 rx = mat3(
    1.0, 0.0, 0.0,
    0.0,  cx, -sx,
    0.0,  sx,  cx
  );
  mat3 ry = mat3(
     cy, 0.0,  sy,
    0.0, 1.0, 0.0,
    -sy, 0.0,  cy
  );
  mat3 rz = mat3(
     cz, -sz, 0.0,
     sz,  cz, 0.0,
    0.0, 0.0, 1.0
  );
  return ry * rx * rz;
}
`;function It(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Lt(e){return e<0?0:e>1?1:e}function Rt(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=Lt((a-n)/(r-n));return 1-o*o*(3-2*o)}function zt(e,t,n,r){let i=new o(t.clone(),n);e.boundingSphere=i,e.boundingBox=new A(new k(t.x-n,t.y-n,t.z-n),new k(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=i.clone(),r.boundingBox=e.boundingBox.clone())}function Bt(e,t){let n=new F;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Vt(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new D;return r.setAttribute(`position`,new g(e,3)),r.setAttribute(`uv`,new g(t,2)),r.setIndex(new g(n,1)),r.computeVertexNormals(),r}function Ht(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new D;return r.setAttribute(`position`,new g(e,3)),r.setAttribute(`uv`,new g(t,2)),r.setIndex(new g(n,1)),r.computeVertexNormals(),r}function Ut(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new D;return a.setAttribute(`position`,new g(e,3)),a.setAttribute(`uv`,new g(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Wt(e){let n=It(104729),r=Vt(),i=new Float32Array(720),a=new Float32Array(960),o=new Float32Array(960),s=X.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Ct;e++){let t,r,c;if(e<Math.floor(Ct*.35)&&s.length>0){let i=s[e%s.length],a=n()*Math.PI*2,o=n()*(i.crownRadius+1.8);t=i.position[0]+Math.cos(a)*o,c=i.position[2]+Math.sin(a)*o,r=.6+n()*(i.height+2.5)}else t=-8.4+n()*16.8,c=-7.8+n()*15.6,r=n()*10.4;i[e*3]=t,i[e*3+1]=r,i[e*3+2]=c,a[e*4]=n(),a[e*4+1]=.28+n()*.26,a[e*4+2]=.65+n()*.85,a[e*4+3]=1.2+n()*1.6,o[e*4]=.45+n()*.72,o[e*4+1]=.35+n()*.62,o[e*4+2]=.96+n()*.72,o[e*4+3]=n()}r.setAttribute(`aAnchor`,new L(i,3)),r.setAttribute(`aPhase`,new L(a,4)),r.setAttribute(`aDrift`,new L(o,4));let l=new c({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${Pt}
      ${Ft}

      varying vec2 vUv;
      varying float vAlpha;
      varying float vColorMix;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        vUv = uv;
        vColorMix = aDrift.w;

        vec3 volMin = vec3(-8.8, 0.05, -8.2);
        vec3 volSize = vec3(17.6, 10.4, 16.4);

        float calm = mix(1.0, 0.22, uReducedMotion);
        float tPhase = uMotionTime * aPhase.z + aPhase.x * 6.2831853;

        // Prevailing gentle spring breeze + vertical wrap
        vec3 rawPos = aAnchor;
        rawPos.y -= uMotionTime * aPhase.y;
        rawPos.x += uMotionTime * 0.46;
        rawPos.z += uMotionTime * 0.24;

        vec3 wrapped = volMin + mod(rawPos - volMin, volSize);

        // Smooth Lissajous fluttering offset
        vec3 lissajous = vec3(
          sin(tPhase) * aDrift.x + sin(tPhase * 2.13 + 1.1) * 0.16,
          sin(tPhase * 1.68 + 0.5) * 0.14,
          cos(tPhase * 0.87 + 0.7) * aDrift.y + cos(tPhase * 1.91) * 0.12
        ) * calm;

        vec3 worldCenter = wrapped + lissajous;

        // Soft edge fade at volume boundaries + vertical ground/ceiling fade
        float fadeX = smoothstep(0.0, 1.3, wrapped.x - volMin.x) *
                      smoothstep(0.0, 1.3, (volMin.x + volSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.3, wrapped.z - volMin.z) *
                      smoothstep(0.0, 1.3, (volMin.z + volSize.z) - wrapped.z);
        float fadeY = smoothstep(0.05, 0.55, worldCenter.y) *
                      smoothstep(10.45, 8.9, worldCenter.y);

        float excl = cabinExclusionMask(worldCenter);
        float alpha = uSpringWeight * fadeX * fadeZ * fadeY * excl;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vLight = 0.0;
          vWarmSpill = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Tumbling flutter rotation
        float rt = uMotionTime * aPhase.w * calm + aPhase.x * 12.56637;
        vec3 rotAngles = vec3(
          sin(rt * 0.92) * 1.35 + aPhase.x * 3.14159,
          rt * 0.78 + aPhase.x * 6.28318,
          cos(rt * 1.15 + 0.8) * 1.1
        );
        mat3 rotMat = rotateXYZ(rotAngles);

        // Subtle wind flex on petal tips
        vec3 localPos = position;
        localPos.z += sin(rt * 2.4 + uv.y * 3.0) * 0.004 * uv.y * calm;

        float scale = aDrift.z * smoothstep(0.0, 0.25, alpha);
        vec3 worldPos = worldCenter + rotMat * (localPos * scale);
        vec3 worldNormal = normalize(rotMat * normal);

        vec3 keyDir = normalize(vec3(0.45, 0.78, 0.42));
        vLight = 0.52 + 0.48 * abs(dot(worldNormal, keyDir));

        // Subtle warm cabin glass backlight when drifting past lit windows at night
        float cabinDist = length((worldCenter - vec3(0.0, 2.2, 0.3)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.6, 1.45, cabinDist)) * (1.0 - uDayFactor * 0.85);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,fragmentShader:`
      uniform float uDayFactor;

      varying vec2 vUv;
      varying float vAlpha;
      varying float vColorMix;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        if (vAlpha <= 0.002) discard;

        // Soft pastel sakura pink & ivory-cream gradient (linear RGB)
        vec3 sakuraPink = vec3(0.92, 0.48, 0.62);
        vec3 sakuraCream = vec3(0.97, 0.78, 0.83);
        vec3 baseRose = vec3(0.76, 0.25, 0.41);

        vec3 tint = mix(sakuraPink, sakuraCream, vColorMix);
        // Delicate deeper blush near petal stem fading into creamy tip
        tint = mix(baseRose, tint, smoothstep(0.0, 0.42, vUv.y));

        // Night moonlight softness vs fresh daylight crispness (stays below 1.08 bloom threshold)
        vec3 nightMul = vec3(0.84, 0.74, 0.84);
        vec3 dayMul = vec3(0.96, 0.94, 0.96);
        vec3 lit = tint * mix(nightMul, dayMul, uDayFactor) * vLight;

        // Warm 2500K cabin window glow catch
        lit += vec3(0.32, 0.15, 0.05) * vWarmSpill;

        gl_FragColor = vec4(lit, vAlpha * 0.88);
      }
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),u=new t(r,l,Ct);return u.name=`Particles_Spring_Petals`,u.renderOrder=10,Bt(u,Ct),zt(r,new k(0,5.2,0),17.5,u),{mesh:u,geometry:r,material:l}}function Gt(e){let t=It(229937),n=new D,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=X.trees,s=X.shrubs;for(let e=0;e<wt;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new g(r,3)),n.setAttribute(`aOrbit`,new g(i,4)),n.setAttribute(`aPulse`,new g(a,4)),zt(n,new k(0,2.2,0),14);let l=new c({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${Pt}

      varying float vGlow;
      varying float vWarmth;

      void main() {
        vWarmth = aPulse.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float wt = uMotionTime * aOrbit.w + aPulse.x;

        // Gentle organic 3D wandering orbit around tree/shrub/yard anchor
        vec3 offset = vec3(
          sin(wt) * aOrbit.x + cos(wt * 0.47 - aPulse.x) * aOrbit.x * 0.36,
          sin(wt * 1.37 + aPulse.x * 1.7) * aOrbit.y + sin(wt * 0.61) * 0.12,
          cos(wt * 0.89 + aPulse.x * 0.6) * aOrbit.z + sin(wt * 0.53 + 2.1) * aOrbit.z * 0.34
        ) * calm;

        vec3 worldPos = position + offset;
        worldPos.y = max(worldPos.y, 0.25);

        float excl = cabinExclusionMask(worldPos);

        // Bioluminescent rhythmic pulse, strongest at night (1.0 - 0.75 * dayFactor)
        float rawPulse = 0.5 + 0.5 * sin(uMotionTime * aPulse.y + aPulse.x * 3.17);
        float flash = mix(pow(rawPulse, 2.1), 0.62, uReducedMotion * 0.85);
        float nightBoost = 1.0 - 0.75 * uDayFactor;

        vGlow = (0.14 + 0.86 * flash) * nightBoost * uSummerWeight * excl;

        if (vGlow <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
        float distScale = 15.0 / max(1.5, -mvPos.z);
        float size = aPulse.z * distScale * (0.72 + 0.38 * flash) * uPixelRatio;
        gl_PointSize = clamp(size, 2.0, 18.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      varying float vGlow;
      varying float vWarmth;

      void main() {
        if (vGlow <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        float r = sqrt(r2);
        if (r > 0.5) discard;

        // Radial SDF pinpoint core + lush atmospheric bioluminescent halo
        float core = exp(-r2 * 28.0);
        float halo = exp(-r2 * 6.5) * 0.68;
        float edgeMask = smoothstep(0.5, 0.16, r);
        float intensity = (core + halo) * edgeMask * vGlow;

        // HDR warm golden-lime triggers crisp selective bloom (> 1.08 threshold)
        vec3 goldenLime = vec3(2.4, 3.1, 0.70);
        vec3 warmChartreuse = vec3(2.9, 2.75, 0.50);
        vec3 hdrColor = mix(goldenLime, warmChartreuse, vWarmth);

        gl_FragColor = vec4(hdrColor * intensity, intensity);
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),u=new E(n,l);return u.name=`Particles_Summer_Fireflies`,u.renderOrder=14,{points:u,geometry:n,material:l}}function Kt(e){let n=It(389117),r=Ht(),i=new Float32Array(630),a=new Float32Array(840),o=new Float32Array(840),s=new Float32Array(630),l=[new j(`#d86c1c`),new j(`#b12418`),new j(`#e6a227`),new j(`#943916`),new j(`#d64718`)],u=new j,d=X.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Tt;e++){let t,r,c;if(e<Math.floor(Tt*.36)&&d.length>0){let i=d[e%d.length],a=n()*Math.PI*2,o=n()*(i.crownRadius+2.1);t=i.position[0]+Math.cos(a)*o,c=i.position[2]+Math.sin(a)*o,r=.5+n()*(i.height+2.8)}else t=-8.5+n()*17,c=-7.9+n()*15.8,r=n()*10.4;i[e*3]=t,i[e*3+1]=r,i[e*3+2]=c,a[e*4]=n(),a[e*4+1]=.38+n()*.34,a[e*4+2]=.62+n()*.72,a[e*4+3]=1.05+n()*1.45,o[e*4]=.55+n()*.92,o[e*4+1]=.35+n()*.65,o[e*4+2]=.75+n()*.62,o[e*4+3]=n()*Math.PI*2;let f=l[Math.floor(n()*l.length)],p=l[Math.floor(n()*l.length)];u.copy(f).lerp(p,n()*.45),s[e*3]=u.r,s[e*3+1]=u.g,s[e*3+2]=u.b}r.setAttribute(`aAnchor`,new L(i,3)),r.setAttribute(`aPhase`,new L(a,4)),r.setAttribute(`aDrift`,new L(o,4)),r.setAttribute(`aColor`,new L(s,3));let f=new c({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${Pt}
      ${Ft}

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        vUv = uv;
        vColor = aColor;

        vec3 volMin = vec3(-8.8, 0.05, -8.2);
        vec3 volSize = vec3(17.6, 10.4, 16.4);

        float calm = mix(1.0, 0.22, uReducedMotion);
        float gust = 0.55 + 0.45 * sin(uMotionTime * 0.42 + aAnchor.z * 0.35);

        vec3 rawPos = aAnchor;
        rawPos.y -= uMotionTime * aPhase.y;
        rawPos.x += uMotionTime * (0.58 + 0.22 * aDrift.y);
        rawPos.z += uMotionTime * (0.28 + 0.14 * aDrift.y);

        vec3 wrapped = volMin + mod(rawPos - volMin, volSize);

        // Swirling breezy autumn descent arcs
        float swirlT = uMotionTime * aPhase.z + aPhase.x * 6.2831853;
        vec3 swirl = vec3(
          cos(swirlT) * aDrift.x + sin(swirlT * 1.73 + aDrift.w) * 0.25 * gust,
          sin(swirlT * 1.45) * 0.16,
          sin(swirlT * 0.94 + aDrift.w) * aDrift.x * 0.85
        ) * calm;

        vec3 worldCenter = wrapped + swirl;

        float fadeX = smoothstep(0.0, 1.35, wrapped.x - volMin.x) *
                      smoothstep(0.0, 1.35, (volMin.x + volSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.35, wrapped.z - volMin.z) *
                      smoothstep(0.0, 1.35, (volMin.z + volSize.z) - wrapped.z);
        float fadeY = smoothstep(0.05, 0.55, worldCenter.y) *
                      smoothstep(10.45, 8.9, worldCenter.y);

        float excl = cabinExclusionMask(worldCenter);
        float alpha = uAutumnWeight * fadeX * fadeZ * fadeY * excl;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vLight = 0.0;
          vWarmSpill = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Gliding autumn leaf banking & tumbling spin
        float rt = uMotionTime * aPhase.w * calm + aDrift.w;
        vec3 rotAngles = vec3(
          sin(rt * 0.85) * 1.15 + 0.35,
          rt * 0.92 + aPhase.x * 6.28318,
          cos(rt * 1.28) * 0.95
        );
        mat3 rotMat = rotateXYZ(rotAngles);

        float scale = aDrift.z * smoothstep(0.0, 0.25, alpha);
        vec3 worldPos = worldCenter + rotMat * (position * scale);
        vec3 worldNormal = normalize(rotMat * normal);

        vec3 keyDir = normalize(vec3(0.5, 0.74, 0.45));
        vLight = 0.48 + 0.52 * abs(dot(worldNormal, keyDir));

        // Signature Autumn Night warm amber spill near lit cabin glass
        float cabinDist = length((worldCenter - vec3(0.0, 2.2, 0.3)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.58, 1.48, cabinDist)) * (1.0 - uDayFactor * 0.85);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
      }
    `,fragmentShader:`
      uniform float uDayFactor;

      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vLight;
      varying float vWarmSpill;

      void main() {
        if (vAlpha <= 0.002) discard;

        // Subtle midrib darkening & brighter golden-crimson leaf lobe tips
        float centerRib = 1.0 - smoothstep(0.0, 0.14, abs(vUv.x - 0.5));
        float tipLift = smoothstep(0.25, 0.95, vUv.y);
        vec3 leafCol = vColor * (0.88 - 0.14 * centerRib + 0.24 * tipLift);

        // Balanced luminance for dark-luxury night vs crisp golden autumn daylight
        vec3 nightMul = vec3(0.46, 0.40, 0.38);
        vec3 dayMul = vec3(0.95, 0.90, 0.85);
        vec3 lit = leafCol * mix(nightMul, dayMul, uDayFactor) * vLight;

        // Warm 2500K cabin interior glass spill catch
        lit += vec3(0.36, 0.16, 0.04) * vWarmSpill;

        gl_FragColor = vec4(lit, vAlpha * 0.92);
      }
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),p=new t(r,f,Tt);return p.name=`Particles_Autumn_Leaves`,p.renderOrder=11,Bt(p,Tt),zt(r,new k(0,5.2,0),17.5,p),{mesh:p,geometry:r,material:f}}function qt(e){let t=It(541063),n=new D,r=new Float32Array(Et*3),i=new Float32Array(Et*4);for(let e=0;e<Et;e++)r[e*3]=At.x+t()*jt.x,r[e*3+1]=At.y+t()*jt.y,r[e*3+2]=At.z+t()*jt.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new g(r,3)),n.setAttribute(`aSnow`,new g(i,4)),zt(n,new k(0,5.5,0),18);let a=new c({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:At},uVolSize:{value:jt},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${Pt}

      varying float vAlpha;
      varying float vWarmSpill;
      varying float vFlakeSeed;

      void main() {
        vFlakeSeed = aSnow.y;

        float calm = mix(1.0, 0.22, uReducedMotion);

        // Seamless 3D modulo-wrapped falling snow over X:[-9,9], Z:[-8.5,8.5], Y:[0,11]
        vec3 rawPos = position;
        rawPos.y -= uMotionTime * aSnow.x;
        rawPos.x += uMotionTime * 0.34 + sin(uMotionTime * 0.72 + aSnow.y + position.y * 0.45) * aSnow.z * calm;
        rawPos.z += uMotionTime * 0.16 + cos(uMotionTime * 0.58 + aSnow.y * 1.37 + position.x * 0.32) * aSnow.z * 0.85 * calm;

        vec3 wrapped = uVolMin + mod(rawPos - uVolMin, uVolSize);

        // Strict interior cabin exclusion: NEVER snows inside Living, Study, Loft, or Wellness!
        float excl = cabinExclusionMask(wrapped);

        // Smooth edge-fade near all volume borders
        float fadeX = smoothstep(0.0, 1.45, wrapped.x - uVolMin.x) *
                      smoothstep(0.0, 1.45, (uVolMin.x + uVolSize.x) - wrapped.x);
        float fadeZ = smoothstep(0.0, 1.45, wrapped.z - uVolMin.z) *
                      smoothstep(0.0, 1.45, (uVolMin.z + uVolSize.z) - wrapped.z);
        float fadeY = smoothstep(0.0, 0.65, wrapped.y) *
                      smoothstep(uVolSize.y, uVolSize.y - 1.65, wrapped.y);

        float alpha = uWinterWeight * excl * fadeX * fadeZ * fadeY;
        vAlpha = alpha;

        if (alpha <= 0.002) {
          vWarmSpill = 0.0;
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        // Subtle warm cabin glass light catch for snow drifting outside windows
        float cabinDist = length((wrapped - vec3(0.0, 2.3, 0.35)) * vec3(0.18, 0.24, 0.21));
        vWarmSpill = (1.0 - smoothstep(0.62, 1.42, cabinDist)) * (1.0 - uDayFactor * 0.82);

        vec4 mvPos = modelViewMatrix * vec4(wrapped, 1.0);
        float perspectiveSize = aSnow.w * (15.0 / max(1.5, -mvPos.z)) * uPixelRatio;
        // Mobile Safari safety clamp <= 18.0
        gl_PointSize = clamp(perspectiveSize, 1.5, 18.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;

      varying float vAlpha;
      varying float vWarmSpill;
      varying float vFlakeSeed;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        float r = sqrt(r2);
        if (r > 0.5) discard;

        // Soft glowing crystalline radial SDF snowflake
        float angle = atan(p.y, p.x) + vFlakeSeed;
        float crystalMod = 0.90 + 0.10 * cos(angle * 6.0);
        float core = exp(-r2 * 15.0);
        float frostHalo = smoothstep(0.5, 0.08, r) * 0.65 * crystalMod;
        float shape = clamp(core * 0.72 + frostHalo * 0.58, 0.0, 1.0) * smoothstep(0.5, 0.22, r);

        vec3 moonSnow = vec3(0.76, 0.85, 0.98);
        vec3 daySnow = vec3(0.95, 0.97, 1.0);
        vec3 snowCol = mix(moonSnow, daySnow, uDayFactor);
        // Gentle golden amber reflection near lit cabin windows at night
        snowCol = mix(snowCol, vec3(1.0, 0.82, 0.56), vWarmSpill * 0.32);

        gl_FragColor = vec4(snowCol, shape * vAlpha * 0.86);
      }
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new E(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function Jt(e){let n=It(777313),r=X.chimney.fireboxBox,i=ae.Prop_Fireplace.animation.pivot,a=new k(i[0]-.02,r.min[1]+.11,.5*(r.min[2]+r.max[2])),o=new u;o.name=`Particles_Fireplace_Group`,o.position.copy(a);let s=Ut(),l=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),p=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<Dt;e++){let t=p[e];l[e*3]=t[0],l[e*3+1]=t[1],l[e*3+2]=t[2],d[e*4]=t[3],d[e*4+1]=t[4],d[e*4+2]=t[5]*Math.PI/180,d[e*4+3]=n()*Math.PI*2,f[e*3]=-.022-n()*.022,f[e*3+1]=(n()-.5)*.035,f[e*3+2]=4.6+n()*2.8}s.setAttribute(`aFlameOffset`,new L(l,3)),s.setAttribute(`aFlameSpec`,new L(d,4)),s.setAttribute(`aFlameCurve`,new L(f,3));let m=new c({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
      attribute vec3 aFlameOffset;
      attribute vec4 aFlameSpec;
      attribute vec3 aFlameCurve;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vFlicker;

      void main() {
        vUv = uv;
        vSeed = aFlameSpec.w;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);

        // Organic breathing height pulse
        float breathe = 0.90 + 0.14 * sin(uMotionTime * aFlameCurve.z + aFlameSpec.w) * calm
                             + 0.07 * cos(uMotionTime * (aFlameCurve.z * 1.73) - aFlameSpec.w * 1.4) * calm;
        vFlicker = breathe;

        float width = aFlameSpec.x * (0.55 + 0.45 * intensity);
        float height = aFlameSpec.y * pow(intensity, 0.85) * breathe;

        // Rotate base sheet around Y by per-tongue yaw
        float cy = cos(aFlameSpec.z);
        float sy = sin(aFlameSpec.z);
        vec3 scaled = vec3(position.x * width, position.y * height, position.z * width);
        vec3 rotated = vec3(
          scaled.x * cy - scaled.z * sy,
          scaled.y,
          scaled.x * sy + scaled.z * cy
        );

        // Upward-traveling licking turbulence strongest toward flame tip (base stays anchored on logs)
        float tipFactor = pow(uv.y, 1.35);
        float wave1 = sin(uMotionTime * aFlameCurve.z - uv.y * 5.2 + aFlameSpec.w);
        float wave2 = cos(uMotionTime * (aFlameCurve.z * 1.62) - uv.y * 8.4 + aFlameSpec.w * 2.1);

        vec3 localPos = aFlameOffset + rotated;
        localPos.x += (aFlameCurve.x * tipFactor) + (wave1 * 0.024 + wave2 * 0.011) * tipFactor * calm;
        localPos.z += (aFlameCurve.y * tipFactor) + (wave2 * 0.026 - wave1 * 0.010) * tipFactor * calm;

        // Hard-clamp cleanly inside firebox ceiling (lintel bottom is +0.57m above hearthCenter)
        localPos.y = min(localPos.y, 0.52);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
      }
    `,fragmentShader:`
      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vFlicker;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.55;
        for (int i = 0; i < 3; i++) {
          v += amp * valueNoise(p);
          p = p * 2.07 + vec2(1.7, 3.1);
          amp *= 0.48;
        }
        return v;
      }

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) discard;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float scrollT = uMotionTime * 1.95 * calm;

        // Center-weighted flame tongue silhouette carved by upward-scrolling FBM wisps
        float xDist = abs(vUv.x - 0.5) * 2.0;
        vec2 noiseUv = vec2(vUv.x * 2.8 + vSeed * 1.7, vUv.y * 2.6 - scrollT);
        float n = fbm(noiseUv);
        float detail = fbm(noiseUv * 2.1 + vec2(0.0, -scrollT * 0.65));

        float verticalEnvelope = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float lateralMask = 1.0 - smoothstep(0.10, 0.98, xDist + (n - 0.45) * 0.48 * vUv.y);
        float wispCut = smoothstep(0.20 + vUv.y * 0.38, 0.78, n * 0.72 + detail * 0.38);

        float density = verticalEnvelope * lateralMask * wispCut;
        if (density <= 0.01) discard;

        // 1900K-2250K AgX-safe fiery orange-amber (#ff6814) -> deep crimson tips.
        // Keeping blue channel ultra-low (<= 0.028) prevents AgX pastel-pink blowout!
        float heat = clamp((1.0 - vUv.y * 0.88) * (0.65 + 0.45 * density) * (1.0 - xDist * 0.35), 0.0, 1.0);

        vec3 crimsonTip = vec3(0.95, 0.085, 0.001);   // deep fiery crimson-red
        vec3 amberMid   = vec3(2.15, 0.48,  0.005);   // rich 1950K incandescent orange-amber
        vec3 goldCore   = vec3(2.85, 1.15,  0.028);   // white-hot 2250K hearth core

        vec3 flameCol = mix(crimsonTip, amberMid, smoothstep(0.08, 0.56, heat));
        flameCol = mix(flameCol, goldCore, smoothstep(0.56, 0.96, heat));

        // Controlled per-layer additive alpha so 14 overlapping sheets sum cleanly into
        // lush HDR bloom without clipping into flat pink
        float layerAlpha = density * 0.44 * intensity * (0.90 + 0.10 * vFlicker);
        gl_FragColor = vec4(flameCol * layerAlpha, layerAlpha);
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),h=new t(s,m,Dt);h.name=`Particles_Fireplace_Flames`,h.renderOrder=15,Bt(h,Dt),zt(s,new k(0,.28,0),2.2,h),o.add(h);let _=new D,v=new Float32Array(120),y=new Float32Array(160),b=new Float32Array(120);for(let e=0;e<Ot;e++)v[e*3]=(n()-.5)*.22,v[e*3+1]=n()*.04,v[e*3+2]=(n()-.5)*.36,y[e*4]=n(),y[e*4+1]=.42+n()*.52,y[e*4+2]=.025+n()*.055,y[e*4+3]=3.2+n()*4.2,b[e*3]=3.5+n()*4.5,b[e*3+1]=-.04-n()*.05,b[e*3+2]=(n()-.5)*.08;_.setAttribute(`position`,new g(v,3)),_.setAttribute(`aSpark`,new g(y,4)),_.setAttribute(`aSparkDir`,new g(b,3)),zt(_,new k(0,.3,0),2.2);let x=new c({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
      attribute vec4 aSpark;
      attribute vec3 aSparkDir;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vAlpha;

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vLife = 0.0;
          return;
        }

        float calm = mix(1.0, 0.25, uReducedMotion);
        float t = fract(uMotionTime * aSpark.y + aSpark.x);
        vLife = t;

        // Helical upward dance into firebox chimney throat (max +0.50m, safely below lintel bezel)
        float angle = uMotionTime * aSparkDir.x * calm + aSpark.x * 25.1327;
        vec3 localPos = position;
        localPos.y += t * (0.34 + 0.16 * intensity);
        localPos.x += aSparkDir.y * t + cos(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;
        localPos.z += aSparkDir.z * t + sin(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;

        // Keep sparks strictly inside firebox width/depth bounds
        localPos.x = clamp(localPos.x, -0.18, 0.20);
        localPos.z = clamp(localPos.z, -0.26, 0.26);

        float env = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.52, t);
        float twinkle = 0.72 + 0.28 * sin(uMotionTime * 14.0 * calm + aSpark.x * 40.0);
        vAlpha = env * twinkle * intensity;

        vec4 mvPos = modelViewMatrix * vec4(localPos, 1.0);
        float size = aSpark.w * (8.5 / max(1.0, -mvPos.z)) * (1.0 - 0.35 * t) * uPixelRatio;
        gl_PointSize = clamp(size, 1.5, 10.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      varying float vLife;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float dotGlow = exp(-r2 * 24.0) * smoothstep(0.5, 0.18, sqrt(r2));

        // Hot orange-gold spark cooling into glowing ember crimson (near-zero blue for AgX)
        vec3 hotSpark = vec3(2.35, 0.88, 0.025);
        vec3 coolEmber = vec3(1.30, 0.18, 0.003);
        vec3 col = mix(hotSpark, coolEmber, smoothstep(0.15, 0.92, vLife));

        float a = dotGlow * vAlpha;
        gl_FragColor = vec4(col * a, a);
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),S=new E(_,x);return S.name=`Particles_Fireplace_Sparks`,S.renderOrder=16,o.add(S),{group:o,flameMesh:h,sparkPoints:S,geometries:[s,_],materials:[m,x]}}function Yt(e){let n=It(918273),r=X.chimney.smokeOrigin,i=new s(.19,1),a=new Float32Array(208),o=new Float32Array(156);for(let e=0;e<kt;e++){let t=(e+n()*.85)/kt;a[e*4]=t,a[e*4+1]=.095+n()*.038,a[e*4+2]=.82+n()*.56,a[e*4+3]=n()*Math.PI*2,o[e*3]=(n()-.5)*.22,o[e*3+1]=(n()-.5)*.28,o[e*3+2]=n()*Math.PI*2}i.setAttribute(`aSmoke`,new L(a,4)),i.setAttribute(`aNozzle`,new L(o,3));let l=new c({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
      attribute vec4 aSmoke;
      attribute vec3 aNozzle;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uSmokeIntensity;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float intensity = clamp(uSmokeIntensity, 0.0, 1.0);
        if (intensity <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vLife = 0.0;
          vSeed = 0.0;
          vViewNormal = vec3(0.0, 0.0, 1.0);
          vViewDir = vec3(0.0, 0.0, 1.0);
          vLocalDir = vec3(0.0, 1.0, 0.0);
          return;
        }

        // Smooth continuous mod(uTime * speed + aOffset, 1.0) ascent lifecycle
        float t = mod(uMotionTime * aSmoke.y + aSmoke.x, 1.0);
        vLife = t;
        vSeed = aSmoke.w;

        float calm = mix(1.0, 0.28, uReducedMotion);
        float w = uMotionTime * 0.52 * calm + aSmoke.w;

        // Rise 5.4m from chimney flue top with soft thermal deceleration
        float riseY = pow(t, 0.88) * 5.4;

        // Gentle prevailing high-altitude Nordic breeze (+X, -Z away from front camera)
        vec3 windDrift = vec3(
          pow(t, 1.32) * 1.95,
          0.0,
          -pow(t, 1.28) * 1.15
        );

        // 3D curl-like sinusoidal vortex deflection growing gracefully with height
        float eddyGrow = smoothstep(0.0, 0.52, t);
        vec3 curlDrift = vec3(
          sin(t * 5.4 + w) * 0.28 + cos(t * 2.9 - w * 0.7 + aNozzle.z) * 0.18,
          sin(t * 3.7 + aNozzle.z) * 0.11,
          cos(t * 4.8 + w * 0.85) * 0.26 + sin(t * 3.1 + w * 0.6) * 0.16
        ) * eddyGrow * calm;

        vec3 centerOffset = vec3(aNozzle.x, 0.0, aNozzle.y) + vec3(0.0, riseY, 0.0) + windDrift + curlDrift;

        // Scale smoothly along sin(t * PI) blended with natural atmospheric dispersion
        float lifeBell = sin(t * 3.14159265);
        float puffScale = aSmoke.z * (0.42 + 1.55 * pow(t, 0.62)) * (0.38 + 0.62 * lifeBell) * (0.62 + 0.38 * intensity);

        // Soft organic billowing deformation along icosphere surface
        float billow = 1.0 + 0.15 * sin(position.x * 9.5 + w) * cos(position.y * 8.5 - w * 0.8)
                           + 0.10 * sin(position.z * 10.0 + aNozzle.z + t * 4.0);
        vec3 displaced = position * billow * puffScale;

        // Gentle lazy tumble of each puff
        float spin = w * 0.35 + t * 1.4;
        float cs = cos(spin);
        float sn = sin(spin);
        vec3 spunPos = vec3(
          displaced.x * cs - displaced.z * sn,
          displaced.y,
          displaced.x * sn + displaced.z * cs
        );
        vec3 spunNormal = normalize(vec3(
          normal.x * cs - normal.z * sn,
          normal.y,
          normal.x * sn + normal.z * cs
        ));

        vLocalDir = normalize(spunNormal);

        vec4 mvPos = modelViewMatrix * vec4(centerOffset + spunPos, 1.0);
        vViewNormal = normalize(normalMatrix * spunNormal);
        vViewDir = normalize(-mvPos.xyz);

        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uSmokeIntensity;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float intensity = clamp(uSmokeIntensity, 0.0, 1.0);
        if (intensity <= 0.002) discard;

        // Smooth lifecycle envelope sin(t * PI)
        float lifeEnv = pow(max(sin(vLife * 3.14159265), 0.0), 1.3);

        // View-angle Fresnel soft edge feathering completely dissolves low-poly silhouettes
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float edgeFeather = pow(clamp(ndotv, 0.0, 1.0), 1.9);

        // Subtle procedural vapor wisp texture inside each puff
        float wisp = 0.78 + 0.22 * sin(vLocalDir.x * 4.5 + vSeed) * cos(vLocalDir.y * 4.0 - vLife * 5.0);

        // Graceful wispy atmospheric opacity visible against dark winter & autumn night skies
        float alpha = lifeEnv * edgeFeather * wisp * intensity * 0.26;
        if (alpha <= 0.002) discard;

        // Luminous moonlit silver-slate tint with warm hearth under-tint near chimney flue
        vec3 flueWarm = vec3(0.76, 0.58, 0.44);
        vec3 moonSilver = vec3(0.64, 0.72, 0.84);
        vec3 dayMist = vec3(0.75, 0.78, 0.83);

        vec3 nightSmoke = mix(flueWarm, moonSilver, smoothstep(0.04, 0.38, vLife));
        vec3 smokeCol = mix(nightSmoke, dayMist, uDayFactor);

        // Subtle moonlight/sky top-rim shading
        float topRim = 0.78 + 0.22 * clamp(vLocalDir.y * 0.5 + 0.5, 0.0, 1.0);
        smokeCol *= topRim;

        gl_FragColor = vec4(smokeCol, alpha);
      }
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),u=new t(i,l,kt);return u.name=`Particles_Chimney_Smoke`,u.position.set(r[0],r[1],r[2]),u.renderOrder=13,Bt(u,kt),zt(i,new k(.9,2.8,-.5),9.5,u),{mesh:u,geometry:i,material:l}}function Xt(){let e=new u;e.name=`Season_Particles_Root`;let t=Nt(),n={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:t},r=Wt(n),i=Gt(n),a=Kt(n),o=qt(n),s=Jt(n),c=Yt(n);e.add(r.mesh,i.points,a.mesh,o.points,s.group,c.mesh);let l=!1,d=0,f=0,p=1,m=0,h=0;return{group:e,update:e=>{let t=!!e.reducedMotion,u=t?.04:1,g=+!!t,_=Lt(e.hearthIntensity),v=e.fireplaceOn?_:0;if(!l)l=!0,d=e.time,f=e.time,p=u,m=g,h=v;else{let t=e.dt>0?e.dt:Math.max(0,e.time-d),n=Math.min(Math.max(t,0),.1);if(d=e.time,n>0){let t=1-Math.exp(-n*6);if(p+=(u-p)*t,m+=(g-m)*t,f+=n*p,e.fireplaceOn){let e=1-Math.exp(-n*12);h+=(_-h)*e}else{let e=1-Math.exp(-n*5);h+=(0-h)*e,_<h&&(h=_),h<.002&&(h=0)}}else p=u,m=g,h=v}let y=Rt(e.seasonValue,0),b=Rt(e.seasonValue,1),x=Rt(e.seasonValue,2),S=Rt(e.seasonValue,3),C=Lt(e.chimneySmokeIntensity);n.uMotionTime.value=f,n.uDayFactor.value=Lt(e.dayFactor),n.uReducedMotion.value=m,n.uSpringWeight.value=y,n.uSummerWeight.value=b,n.uAutumnWeight.value=x,n.uWinterWeight.value=S,n.uHearthIntensity.value=h,n.uSmokeIntensity.value=C,n.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1,r.mesh.visible=y>.002,i.points.visible=b>.002,a.mesh.visible=x>.002,o.points.visible=S>.002,s.group.visible=h>.002,c.mesh.visible=C>.002},dispose:()=>{r.geometry.dispose(),r.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose();for(let e of s.geometries)e.dispose();for(let e of s.materials)e.dispose();c.geometry.dispose(),c.material.dispose()}}}var Zt=[`spring`,`summer`,`autumn`,`winter`],Qt={spring:0,summer:1,autumn:2,winter:3},$t=[.88,.52,.2,0];function en(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function tn(e){return Number.isFinite(e)?(e%4+4)%4:2}function nn(e){return Math.round(e*10)/10}function rn(e){return Math.round(e)}function an(e,t,n=4){let r=((t-e)%n+n)%n;return r>n*.5?r-n:r}function on(e){let t=tn(e);return{spring:Math.max(0,1-Math.abs(an(t,0,4))),summer:Math.max(0,1-Math.abs(an(t,1,4))),autumn:Math.max(0,1-Math.abs(an(t,2,4))),winter:Math.max(0,1-Math.abs(an(t,3,4)))}}function sn(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function cn(){return typeof window>`u`?!1:window.innerWidth<=768}function ln(e=new Date){let t=e.getMonth();try{let n=new Intl.DateTimeFormat(`en-US`,{month:`numeric`,timeZone:`Asia/Hong_Kong`}).format(e),r=Number.parseInt(n,10);Number.isFinite(r)&&r>=1&&r<=12&&(t=r-1)}catch{}return t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`}function un(e){let t=tn(e);return Zt[Math.round(t)%4]??`autumn`}function dn(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;if(i){let i=e+a*(1-Math.exp(-n*8*r));return Math.abs(t-i)<.001?t:i}return e+a*(1-Math.exp(-n*r))}function fn(e,t){return e?en(.68+.32*en(t.autumn+t.winter,0,1),0,1):0}function pn(e,t){return{tempC:21*e.spring+30*e.summer+18*e.autumn+4*e.winter+(t-.35)*1.4,humidityPct:en(70*e.spring+76*e.summer+58*e.autumn+48*e.winter-(t-.5)*4,30,96)}}function mn(e){let t=e.areas.living,n=`Hearth Idle · Ambient`,r=`壁爐待機 · 恆溫舒適`;e.fireplaceOn?e.frontDoorOpen?(n=`Hearth Lit · Entry Open`,r=`壁爐燃亮 · 正門開啟`):(n=`Hearth Lit · Cozy Warmth`,r=`壁爐燃亮 · 溫暖舒適`):t.tempC<18.2&&(n=`Hearth Off · Cooling`,r=`壁爐已熄 · 室內微涼`);let i=`Screens Active · Low Glare`,a=`雙屏待機 · 柔和微光`;e.deskLampOn&&(i=`Task Lamp On · Focus Ready`,a=`書檯燈亮 · 專注工作`);let o=`Ready for Training`,s=`訓練空間 · 準備就緒`;e.patioDoorOpen&&e.workoutSessionLogged?(o=`Fresh Breeze · Session Logged`,s=`露台通風 · 今日已訓練`):e.patioDoorOpen?(o=`Patio Open · Fresh Airflow`,s=`趟門開啟 · 自然通風`):e.workoutSessionLogged&&(o=`Training Complete · Cool`,s=`今日已訓練 · 舒爽恆溫`);let c=`Dark Rest · Quiet`,l=`柔暗安睡 · 靜謐`;e.bedsideLampOn&&e.loftBlindsOpen>.35?(c=`Warm Lamp · Blinds Open`,l=`床頭暖燈 · 百葉簾開`):e.bedsideLampOn?(c=`Cozy Lamp · Blinds Drawn`,l=`床頭暖燈 · 百葉簾閉`):e.loftBlindsOpen>.35&&(c=`Daylight View · Restful`,l=`全景採光 · 舒眠恆溫`);let u=e.gardenLightsOn?`Bollard Uplights On`:`Quiet Night Deck`,d=e.gardenLightsOn?`庭園矮燈亮 · 戶外露台`:`露台靜謐 · 矮燈已關`;if(e.weather.source===`open-meteo`){let t=e.weather.conditionEn??`Live HK`,n=e.weather.conditionZh??`香港即時`;u=e.gardenLightsOn?`${t} · Bollards On`:`${t} · Outdoor`,d=e.gardenLightsOn?`${n} · 庭園亮燈`:`${n} · 戶外露台`}return{living:{statusTextEn:n,statusTextZh:r},study:{statusTextEn:i,statusTextZh:a},wellness:{statusTextEn:o,statusTextZh:s},loft:{statusTextEn:c,statusTextZh:l},deck:{statusTextEn:u,statusTextZh:d}}}function hn(){return{living:{id:`living`,tempC:22.4,humidityPct:Z.living.defaultHumidityPct,lightOn:!0,statusTextEn:`Hearth Lit · Cozy Warmth`,statusTextZh:`壁爐燃亮 · 溫暖舒適`},study:{id:`study`,tempC:Z.study.defaultTempC,humidityPct:Z.study.defaultHumidityPct,lightOn:!0,statusTextEn:`Task Lamp On · Focus Ready`,statusTextZh:`書檯燈亮 · 專注工作`},wellness:{id:`wellness`,tempC:Z.wellness.defaultTempC,humidityPct:Z.wellness.defaultHumidityPct,lightOn:!0,statusTextEn:`Ready for Training`,statusTextZh:`訓練空間 · 準備就緒`},loft:{id:`loft`,tempC:Z.loft.defaultTempC,humidityPct:Z.loft.defaultHumidityPct,lightOn:!0,statusTextEn:`Warm Lamp · Blinds Open`,statusTextZh:`床頭暖燈 · 百葉簾開`},deck:{id:`deck`,tempC:18,humidityPct:58,lightOn:!0,statusTextEn:`Bollard Uplights On`,statusTextZh:`庭園矮燈亮 · 戶外露台`}}}function gn(){let[e,,t]=Q.interiorSpawn.spawnPosition,[n,,r]=Q.interiorSpawn.spawnTarget;return Math.atan2(n-e,r-t)}function _n(){let e=Q.interiorSpawn.spawnPosition;return{season:`autumn`,seasonValue:2,targetSeasonValue:2,seasonAutoSynced:!1,timeOfDay:`night`,dayFactor:0,weather:{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:18,humidityPct:58,weatherCode:2,isDay:!1,fetchedAt:null,conditionEn:`Crisp Dusk`,conditionZh:`微涼夜色`,iconKey:`partly-cloudy-night`},viewMode:`isometric`,activeAreaId:null,openCardAreaId:null,focusedProp:null,nearbyProp:null,lang:`zh`,audioEnabled:!1,reducedMotion:sn(),portalModalProp:null,frontDoorOpen:!1,patioDoorOpen:!1,fireplaceOn:!0,hearthIntensity:1,chimneySmokeIntensity:1,mainLightDimmer:.88,vinylPlaying:!1,deskLampOn:!0,loftBlindsOpen:.78,bedsideLampOn:!0,gardenLightsOn:!0,pillTakenToday:!1,workoutSessionLogged:!1,areas:hn(),playerPos:[e[0],e[1],e[2]],playerYaw:gn()}}function vn(e){let t=0,n=1/0;for(let r=0;r<$t.length;r++){let i=Math.abs(e-$t[r]);i<n&&(n=i,t=r)}return $t[(t+1)%$t.length]}function yn(e){return typeof e==`boolean`?e:e>.5}function bn(e){let t={..._n(),...e},n=new Set,r=0,i=+(t.viewMode===`cutaway`),a=!1,o=t,s=0,c={living:{tempC:t.areas.living.tempC,humidityPct:t.areas.living.humidityPct},study:{tempC:t.areas.study.tempC,humidityPct:t.areas.study.humidityPct},wellness:{tempC:t.areas.wellness.tempC,humidityPct:t.areas.wellness.humidityPct},loft:{tempC:t.areas.loft.tempC,humidityPct:t.areas.loft.humidityPct},deck:{tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct}},l=()=>{o=t,s=0;for(let e of Array.from(n))e(t)},u=e=>{let t=mn(e),n=e.fireplaceOn||e.mainLightDimmer>.05,r=e.deskLampOn||e.mainLightDimmer>.1,i=e.mainLightDimmer>.08,a=e.bedsideLampOn||e.mainLightDimmer>.15,o=e.gardenLightsOn;return{...e,areas:{living:{...e.areas.living,lightOn:n,...t.living},study:{...e.areas.study,lightOn:r,...t.study},wellness:{...e.areas.wellness,lightOn:i,...t.wellness},loft:{...e.areas.loft,lightOn:a,...t.loft},deck:{...e.areas.deck,lightOn:o,...t.deck}}}},d=e=>{let n=typeof e==`function`?e(t):e;if(!n||Object.keys(n).length===0)return;let r={...t,...n,areas:n.areas?{...t.areas,...n.areas}:t.areas,weather:n.weather?{...t.weather,...n.weather}:t.weather},i=Object.prototype.hasOwnProperty.call(n,`audioEnabled`),o=Object.prototype.hasOwnProperty.call(n,`vinylPlaying`);if(i&&!o?r.vinylPlaying=r.audioEnabled:o&&!i&&(r.audioEnabled=r.vinylPlaying),Object.prototype.hasOwnProperty.call(n,`season`)&&!Object.prototype.hasOwnProperty.call(n,`targetSeasonValue`)&&(r.targetSeasonValue=Qt[r.season],Object.prototype.hasOwnProperty.call(n,`seasonAutoSynced`)||(a=!0)),n.seasonAutoSynced===!0&&(a=!1),n.areas)for(let e of[`living`,`study`,`wellness`,`loft`,`deck`])n.areas[e]&&(c[e].tempC=r.areas[e].tempC,c[e].humidityPct=r.areas[e].humidityPct);t=u(r),l()};return{getState:()=>t,subscribe:e=>(n.add(e),()=>{n.delete(e)}),setState:d,setSeason:(e,t)=>{let n=t?.autoSynced??!1;a=!n,d({season:e,targetSeasonValue:Qt[e],seasonAutoSynced:n})},setSeasonContinuous:e=>{a=!0;let t=Number.isFinite(e)?e>=0&&e<=4?e:tn(e):2;d({seasonValue:t,targetSeasonValue:t,season:un(t),seasonAutoSynced:!1})},setTimeOfDay:e=>{d({timeOfDay:e})},setViewMode:(e,n)=>{let r=n??t.activeAreaId??fe(t.playerPos[0],t.playerPos[1],t.playerPos[2]);d(e===`interior`?{viewMode:e,activeAreaId:r,openCardAreaId:n??null}:{viewMode:e,activeAreaId:n===void 0?null:n,nearbyProp:null})},toggleProp:e=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:!t.frontDoorOpen,focusedProp:e});return;case`Prop_Patio_Door`:d({patioDoorOpen:!t.patioDoorOpen,focusedProp:e});return;case`Prop_Fireplace`:d({fireplaceOn:!t.fireplaceOn,focusedProp:e});return;case`Prop_Main_Dimmer`:d({mainLightDimmer:vn(t.mainLightDimmer),focusedProp:e});return;case`Prop_Vinyl_Player`:{let n=!t.vinylPlaying;d({vinylPlaying:n,audioEnabled:n,focusedProp:e});return}case`Prop_Study_PC`:d({portalModalProp:t.portalModalProp===e?null:e,focusedProp:e});return;case`Prop_Desk_Lamp`:d({deskLampOn:!t.deskLampOn,focusedProp:e});return;case`Prop_Loft_Blinds`:d({loftBlindsOpen:t.loftBlindsOpen>.2?0:1,focusedProp:e});return;case`Prop_Bedside_Lamp`:d({bedsideLampOn:!t.bedsideLampOn,focusedProp:e});return;case`Prop_Pill_Box`:case`Prop_Dumbbells`:d({portalModalProp:t.portalModalProp===e?null:e,focusedProp:e});return;case`Prop_Garden_Lights`:d({gardenLightsOn:!t.gardenLightsOn,focusedProp:e});return;case`Prop_Weather_Station`:d({openCardAreaId:t.openCardAreaId===`deck`?null:`deck`,focusedProp:e});return;default:return e}},setPropValue:(e,n)=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:yn(n)});return;case`Prop_Patio_Door`:d({patioDoorOpen:yn(n)});return;case`Prop_Fireplace`:d({fireplaceOn:yn(n)});return;case`Prop_Main_Dimmer`:{let e=typeof n==`boolean`?n?.88:0:en(n,0,1);d({mainLightDimmer:e});return}case`Prop_Vinyl_Player`:{let e=yn(n);d({vinylPlaying:e,audioEnabled:e});return}case`Prop_Study_PC`:d({portalModalProp:yn(n)?e:null});return;case`Prop_Desk_Lamp`:d({deskLampOn:yn(n)});return;case`Prop_Loft_Blinds`:{let e=typeof n==`boolean`?+!!n:en(n,0,1);d({loftBlindsOpen:e});return}case`Prop_Bedside_Lamp`:d({bedsideLampOn:yn(n)});return;case`Prop_Pill_Box`:d({pillTakenToday:yn(n)});return;case`Prop_Dumbbells`:d({workoutSessionLogged:yn(n)});return;case`Prop_Garden_Lights`:d({gardenLightsOn:yn(n)});return;case`Prop_Weather_Station`:d({openCardAreaId:yn(n)?`deck`:t.openCardAreaId===`deck`?null:t.openCardAreaId});return;default:return e}},stepSimulation:e=>{let n=Number.isFinite(e)?en(e,0,.1):0;if(n<=0)return;r+=n;let d=t.seasonValue,f=an(t.seasonValue,t.targetSeasonValue,4);if(Math.abs(f)>1e-4){let e=t.reducedMotion?36:5,r=f*(1-Math.exp(-e*n));d=Math.abs(f-r)<1e-4?t.targetSeasonValue===4?4:tn(t.targetSeasonValue):tn(t.seasonValue+r)}else t.targetSeasonValue!==4&&(d=tn(t.targetSeasonValue));let p=on(d),m=+(t.timeOfDay===`day`),h=dn(t.dayFactor,m,3.6,n,t.reducedMotion),g=+!!t.fireplaceOn,_=dn(t.hearthIntensity,g,4.2,n,t.reducedMotion),v=fn(t.fireplaceOn,p),y=dn(t.chimneySmokeIntensity,v,1.6,n,t.reducedMotion),b=+(t.viewMode===`cutaway`);i=dn(i,b,5.5,n,t.reducedMotion);let x=pn(p,h),S=x.tempC,C=x.humidityPct;if(t.weather.source===`open-meteo`){let e=p[ln()],n=t.seasonAutoSynced?1:a?.45*e:1;S=x.tempC+(t.weather.tempC-x.tempC)*n,C=x.humidityPct+(t.weather.humidityPct-x.humidityPct)*n}c.deck.tempC=dn(c.deck.tempC,S,.85,n,t.reducedMotion),c.deck.humidityPct=dn(c.deck.humidityPct,C,.85,n,t.reducedMotion);let w=20.4*p.spring+23.6*p.summer+19.5*p.autumn+16.8*p.winter+(t.frontDoorOpen?-.5:0),T=w+(22.4+(t.frontDoorOpen?-.4:0)-w)*_,E=56*p.spring+58*p.summer+55*p.autumn+49*p.winter+(t.frontDoorOpen?(c.deck.humidityPct-54)*.12:0),D=en(E+(52-E)*_,36,78);c.living.tempC=dn(c.living.tempC,T,.45,n,t.reducedMotion),c.living.humidityPct=dn(c.living.humidityPct,D,.45,n,t.reducedMotion);let O=20.8*p.spring+22.4*p.summer+20.8*p.autumn+19.2*p.winter+(t.deskLampOn?.35:0)+_*.35,k=en(48+(3*p.spring+4*p.summer-4*p.winter)-!!t.deskLampOn,35,70);c.study.tempC=dn(c.study.tempC,O,.55,n,t.reducedMotion),c.study.humidityPct=dn(c.study.humidityPct,k,.55,n,t.reducedMotion);let A=19.4*p.spring+21.2*p.summer+19*p.autumn+17.6*p.winter+(t.workoutSessionLogged?.4:0),j=en(46+4*p.spring+5*p.summer-4*p.winter,34,72),M=t.patioDoorOpen?.42:0,N=A+(c.deck.tempC-A)*M,P=en(j+(c.deck.humidityPct-j)*(t.patioDoorOpen?.45:0),30,90);c.wellness.tempC=dn(c.wellness.tempC,N,.6,n,t.reducedMotion),c.wellness.humidityPct=dn(c.wellness.humidityPct,P,.6,n,t.reducedMotion);let F=19.8*p.spring+21.4*p.summer+19.8*p.autumn+18.2*p.winter,I=1.3*t.loftBlindsOpen*h,L=-.7*t.loftBlindsOpen*(1-h)*(p.autumn+p.winter),R=F+I+L+(t.bedsideLampOn?.25:0)+_*.55,z=en(54+(4*p.spring+5*p.summer-5*p.winter)-!!t.bedsideLampOn,36,74);c.loft.tempC=dn(c.loft.tempC,R,.5,n,t.reducedMotion),c.loft.humidityPct=dn(c.loft.humidityPct,z,.5,n,t.reducedMotion);let B={...t,seasonValue:d,dayFactor:h,hearthIntensity:_,chimneySmokeIntensity:y,areas:{living:{...t.areas.living,tempC:nn(c.living.tempC),humidityPct:rn(c.living.humidityPct)},study:{...t.areas.study,tempC:nn(c.study.tempC),humidityPct:rn(c.study.humidityPct)},wellness:{...t.areas.wellness,tempC:nn(c.wellness.tempC),humidityPct:rn(c.wellness.humidityPct)},loft:{...t.areas.loft,tempC:nn(c.loft.tempC),humidityPct:rn(c.loft.humidityPct)},deck:{...t.areas.deck,tempC:nn(c.deck.tempC),humidityPct:rn(c.deck.humidityPct)}}};t=u(B),s+=n;let V=o,H=V.areas.living.tempC!==t.areas.living.tempC||V.areas.living.humidityPct!==t.areas.living.humidityPct||V.areas.living.statusTextEn!==t.areas.living.statusTextEn||V.areas.loft.tempC!==t.areas.loft.tempC||V.areas.loft.humidityPct!==t.areas.loft.humidityPct||V.areas.study.tempC!==t.areas.study.tempC||V.areas.study.humidityPct!==t.areas.study.humidityPct||V.areas.wellness.tempC!==t.areas.wellness.tempC||V.areas.wellness.humidityPct!==t.areas.wellness.humidityPct||V.areas.deck.tempC!==t.areas.deck.tempC||V.areas.deck.humidityPct!==t.areas.deck.humidityPct,U=V.seasonValue!==t.seasonValue&&t.seasonValue===t.targetSeasonValue||V.dayFactor!==t.dayFactor&&(t.dayFactor===0||t.dayFactor===1)||V.hearthIntensity!==t.hearthIntensity&&(t.hearthIntensity===0||t.hearthIntensity===1)||V.chimneySmokeIntensity!==t.chimneySmokeIntensity&&t.chimneySmokeIntensity===0,W=Math.abs(V.seasonValue-t.seasonValue)>=.005||Math.abs(V.dayFactor-t.dayFactor)>=.005||Math.abs(V.hearthIntensity-t.hearthIntensity)>=.005||Math.abs(V.chimneySmokeIntensity-t.chimneySmokeIntensity)>=.005;(H||U||W&&s>=.1)&&l()},getLightingParams:e=>({time:r,seasonValue:t.seasonValue,dayFactor:t.dayFactor,fireplaceOn:t.fireplaceOn,hearthIntensity:t.hearthIntensity,mainLightDimmer:t.mainLightDimmer,deskLampOn:t.deskLampOn,bedsideLampOn:t.bedsideLampOn,gardenLightsOn:t.gardenLightsOn,blindsOpen:t.loftBlindsOpen,cutawayFactor:i,isMobile:e?.isMobile??cn()}),getSeasonWeights:()=>on(t.seasonValue)}}var xn=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Sn(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Cn(e=new Date){return ln(e)}function wn(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Tn(e,t){let n=Cn(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&En(e),n}function En(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:wn())?`day`:`night`;return e.setTimeOfDay(n),n}function Dn(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Sn(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function On(e,t){if(typeof fetch!=`function`){let t=Dn(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(xn,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Sn(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Tn(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&En(e),m}catch{let t=Dn(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function kn(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,On(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var An=.38,jn=.145,Mn=650,Nn=.22,Pn=.24,Fn=.2,In=.03,Ln=5e-4,Rn=4,zn=4096;function Bn(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Vn(e){return Bn(e,0,1)}function Hn(e){return Number.isFinite(e)?(e%4+4)%4:2}function Un(e){let t=Hn(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function Wn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Gn(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function Kn(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*Rn)),r=Math.min(zn,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=Wn(0x9e3779b9^e*0x85ebca6b),n=Wn(0xc2b2ae35^e*668265263),c=Wn(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}Gn(l,a.getChannelData(e),r,.65),Gn(u,o.getChannelData(e),r,.78),Gn(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function qn(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function Jn(){return typeof document<`u`&&document.hidden===!0}function Yn(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=-1/0,s={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0},c=!1,l=!1,u=!1,d=0,f=0,p=new Map;function m(){r!==null&&(clearTimeout(r),r=null)}function h(){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null)}function g(){return n||!e||!t||!s.enabled||Jn()?!1:e.ctx.state===`running`}function _(e,t,n,r){let i=Number.isFinite(t)?t:0,a=p.get(e);a!==void 0&&Math.abs(i-a)<=Ln||(p.set(e,i),e.setTargetAtTime(i,n,r))}function v(){let e=qn();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=Bn(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=Kn(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let D=a(l,1.07),O=i(t.createBiquadFilter());O.type=`bandpass`,O.frequency.value=1650,O.Q.value=.9,o(.17,320,O.frequency);let k=i(t.createGain());k.gain.value=0,D.connect(O),O.connect(k),k.connect(C);let A=i(t.createGain());A.gain.value=0,A.connect(C);let j=i(t.createGain());j.gain.value=1,j.connect(d);let M=a(l,.94),N=i(t.createBiquadFilter());N.type=`bandpass`,N.frequency.value=410,N.Q.value=.58,o(.085,95,N.frequency);let P=i(t.createGain());P.gain.value=0,M.connect(N),N.connect(P),P.connect(j);let F=i(t.createBiquadFilter());F.type=`lowpass`,F.frequency.value=5100,F.Q.value=.6;let I=i(t.createGain());I.gain.value=0,F.connect(I),I.connect(j);let L=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(F)};L(3860,4140,18,.34,-.32),L(4290,4560,21,.26,.34);let R=i(t.createGain());R.gain.value=1,R.connect(d);let z=a(l,.97),B=i(t.createBiquadFilter());B.type=`bandpass`,B.frequency.value=360,B.Q.value=.85,o(.12,125,B.frequency);let V=i(t.createGain());V.gain.value=0,z.connect(B),B.connect(V),V.connect(R);let H=a(c,.92),U=i(t.createBiquadFilter());U.type=`highpass`,U.frequency.value=740,U.Q.value=.65;let W=i(t.createBiquadFilter());W.type=`bandpass`,W.frequency.value=1950,W.Q.value=1.05,o(.18,460,W.frequency);let G=i(t.createGain());G.gain.value=.6,o(.23,.36,G.gain);let K=i(t.createGain());K.gain.value=0,H.connect(U),U.connect(W),W.connect(G),G.connect(K),K.connect(R);let ee=i(t.createGain());ee.gain.value=1,ee.connect(d);let q=a(l,.88),J=i(t.createBiquadFilter());J.type=`bandpass`,J.frequency.value=320,J.Q.value=2.6,o(.075,100,J.frequency);let te=i(t.createGain());te.gain.value=0,q.connect(J),J.connect(te),te.connect(ee);let Y=a(u,.8),ne=i(t.createBiquadFilter());ne.type=`lowpass`,ne.frequency.value=170,ne.Q.value=.6;let X=i(t.createGain());X.gain.value=0,Y.connect(ne),ne.connect(X),X.connect(ee);let re=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(re)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:k,springMistFilter:O,springDropBus:A,summerBus:j,summerBreezeGain:P,summerCricketGain:I,autumnBus:R,autumnBodyGain:V,autumnRustleGain:K,winterBus:ee,winterWhistleFilter:J,winterWhistleGain:te,winterBedGain:X,sources:n,nodes:r}}function y(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=s.isInterior,o=.016+Math.random()*.03,c=Math.random()*3.88,l=r.createBufferSource();l.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let u=r.createBiquadFilter();u.type=`bandpass`,u.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,u.Q.value=1.7+Math.random()*2.3;let d=r.createGain(),f=Bn((.045+Math.random()*.095)*n,.005,.16);d.gain.setValueAtTime(1e-4,i),d.gain.linearRampToValueAtTime(f,i+.0022),d.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=d,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,d.connect(m),p=m),l.connect(u),u.connect(d),p.connect(e.crackleBus),l.onended=()=>{try{l.disconnect(),u.disconnect(),d.disconnect(),m?.disconnect()}catch{}};try{l.start(i,c,o+.012)}catch{}}function b(){if(i!==null||!e||!g()||d<=.02)return;let t=.55+d*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!g()||d<=.02)){if(y(e,.006,.75+d*.35),Math.random()<.24){let t=.022+Math.random()*.042;y(e,t,.45+Math.random()*.25)}b()}},a)}function x(e){let{ctx:t}=e,n=t.currentTime+.008,r=s.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let c=t.createBiquadFilter();c.type=`bandpass`,c.frequency.value=r?720+Math.random()*680:950+Math.random()*980,c.Q.value=3.2+Math.random()*1.8;let l=t.createGain(),u=.014+Math.random()*.02;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(u,n+.005),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let d=l,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,l.connect(f),d=f),o.connect(c),c.connect(l),d.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),c.disconnect(),l.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function S(){if(a!==null||!e||!g()||f<=.08)return;let t=150+Math.random()*340;a=setTimeout(()=>{a=null,!e||!g()||f<=.08||(x(e),S())},t)}function C(){g()?(d>.02?b():i!==null&&(clearTimeout(i),i=null),f>.08?S():a!==null&&(clearTimeout(a),a=null)):h()}function w(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!s.enabled&&!Jn(),p=!!s.fireplaceOn,m=!!s.isInterior;if(!r&&a===c&&p===l&&m===u&&i-o<In)return;o=i,c=a,l=p,u=m;let h=Vn(s.hearthIntensity),g=p?h:0;d=g;let v=Vn(s.dayFactor),y=Un(s.seasonValue);f=y.spring,_(e.masterGain.gain,a?An:0,i,jn);let b=m?158:108,x=m?4200:1550,S=g*(m?.42:.11),w=g*(m?.095:.018),T=g*(m?.28:.048);_(e.rumbleFilter.frequency,b,i,Pn),_(e.crackleWarmFilter.frequency,x,i,Pn),_(e.rumbleGain.gain,S,i,Fn),_(e.emberBodyGain.gain,w,i,Fn),_(e.crackleBus.gain,T,i,Fn);let E=m?.36:1,D=m?.22:1,O=.88+.14*v;_(e.springBreezeGain.gain,y.spring*.15*E*O,i,Nn),_(e.springMistFilter.frequency,m?1150:1650,i,Pn),_(e.springMistGain.gain,y.spring*.065*D,i,Nn),_(e.springDropBus.gain,y.spring*.55*(m?.3:1),i,Nn);let k=1-.65*v;_(e.summerBreezeGain.gain,y.summer*.14*E*(.94+.08*v),i,Nn),_(e.summerCricketGain.gain,y.summer*.032*k*(m?.28:1),i,Nn),_(e.autumnBodyGain.gain,y.autumn*.18*E*O,i,Nn),_(e.autumnRustleGain.gain,y.autumn*.11*D*(.9+.15*v),i,Nn);let A=1-.16*v;_(e.winterWhistleFilter.Q,m?1.65:2.6,i,Pn),_(e.winterWhistleGain.gain,y.winter*(m?.062:.18)*A,i,Nn),_(e.winterBedGain.gain,y.winter*(m?.068:.17)*A,i,Nn),C()}function T(){if(!n&&e){if(Jn())h(),m(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),p.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&s.enabled){m();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),p.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!Jn()&&w(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,T),{async setEnabled(i){if(n)return;if(t=!!i,s={...s,enabled:t},m(),t){if(!e&&(e=v(),!e))return;if(Jn()){w(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||Jn())return;w(!0);return}if(h(),!e)return;w(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},Mn)},update(t){n||(s={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor},e&&w(!1))},dispose(){if(n)return;if(n=!0,t=!1,m(),h(),typeof document<`u`&&document.removeEventListener(`visibilitychange`,T),!e){p.clear();return}let r=e;e=null,p.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}var Xn=[17.2,13.3,17.8],Zn=Q.isometric.target,Qn=Q.isometric.fov,$n=.36,er=1.32,tr=8.5,nr=36,rr=.065,ir=[14.6,18.8,15.2],ar=[0,1.65,-.15],or=Q.cutaway.fov,sr=.26,cr=1.28,lr=7.5,ur=36,dr=.8,fr=.5,pr=43.5,mr=1.18,hr=-.65,gr=46,_r=1.12,vr=74,yr=ce.eyeHeight,br=ce.playerRadius,xr=2.85,Sr=4.1,Cr=1.85,wr=.45,Tr=1.5,Er=.55,Dr=1.25,Or=_.degToRad(62),kr=4,Ar=.0032,jr=.0044,Mr=.12,Nr=6,Pr=4,Fr=.55,Ir=X.roof.cutawayLiftY,Lr=Q.interiorSpawn.fov,Rr={living:{position:Q.interiorSpawn.spawnPosition,target:Q.interiorSpawn.spawnTarget,floorY:X.groundFloorY},study:{position:[1.45,X.groundFloorY+yr,-1.55],target:[3.82,1.42,-1.42],floorY:X.groundFloorY},wellness:{position:[1.55,X.groundFloorY+yr,1.32],target:[3.15,1.08,1.05],floorY:X.groundFloorY},loft:{position:[.55,X.loftFloorY+yr,-2.2],target:[2.4,4.25,-1.6],floorY:X.loftFloorY},deck:{position:[.25,X.floors.deckFront.topY+yr,3.85],target:[-.8,2,1.5],floorY:X.floors.deckFront.topY}};function zr(e,t,n){return e<t?t:e>n?n:e}function Br(e){return e<0?0:e>1?1:e}function Vr(e){let t=Br(e);return t*t*(3-2*t)}function Hr(e,t,n){return Vr((n-e)/(t-e))}function Ur(e){let t=Br(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Wr(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function Gr(e,t){return Wr(t-e)}function Kr(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:zr(Math.asin(zr(t/r,-1,1)),-Or,Or)}}function qr(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function Jr(e){return Array.isArray(e)?e:[e]}function Yr(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();t+=Math.floor(a?a.count/3:i.count/3)}if(t===0)return null;let n=new Float32Array(t*9),r=new k,i=new k,a=new k,o=0;for(let t=0;t<e.length;t++){let s=e[t],c=s.geometry,l=c.getAttribute(`position`);if(!l)continue;s.updateWorldMatrix(!0,!1);let u=s.matrixWorld,d=u.determinant()<0,f=c.getIndex();if(f){let e=Math.floor(f.count/3);for(let t=0;t<e;t++){let e=f.getX(t*3),s=f.getX(t*3+(d?2:1)),c=f.getX(t*3+(d?1:2));r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}else{let e=Math.floor(l.count/3);for(let t=0;t<e;t++){let e=t*3,s=t*3+(d?2:1),c=t*3+(d?1:2);r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}}let s=new D;return s.setAttribute(`position`,new g(n,3)),s.computeBoundingBox(),s.computeBoundingSphere(),{geometry:s,bvh:new Y(s,{strategy:2,maxDepth:24,targetLeafSize:8})}}function Xr(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof y))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of Jr(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof y){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of Jr(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function Zr(e,t,n,r){let i=!1,a=!1;n.root.updateMatrixWorld(!0);let o=[],s=[];n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof y))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?o.push(e):s.push(e)});let c=Yr(o),l=Yr(s),u=n.groups.Roof_Detachable,d=u.position.y,f=Xr(n),p=new U(e,t);p.enableDamping=!0,p.dampingFactor=rr,p.enablePan=!1,p.rotateSpeed=.72,p.zoomSpeed=.85,p.minPolarAngle=$n,p.maxPolarAngle=er,p.minDistance=tr,p.maxDistance=nr;let m=e=>{e===`cutaway`?(p.minPolarAngle=sr,p.maxPolarAngle=cr,p.minDistance=lr,p.maxDistance=ur):(p.minPolarAngle=$n,p.maxPolarAngle=er,p.minDistance=tr,p.maxDistance=nr)},h=()=>{let t=g.copy(e.position),n=v.copy(p.target),r=p.enableDamping;p.enableDamping=!1,p.update(),p.enableDamping=r,e.position.copy(t),p.target.copy(n),e.lookAt(n)},g=new k,v=new k,b=new k,x=new k,S=new k,C=new k,w=new k,T=new A,E=new I(new k,new k(0,-1,0)),D=new k,O=r.getState().viewMode,j=+(O===`cutaway`),M=-1,N=Rr.living,F=Kr(N.target[0]-N.position[0],N.target[1]-N.position[1],N.target[2]-N.position[2]),L=new k(N.position[0],N.floorY,N.position[2]),R=N.floorY+yr,z=F.yaw,B=F.pitch,V=z,H=B,W=new P(0,0),G=null,K=0,ee=new P(0,0),q=null,J=new Set,te=null,Y=0,ne=0,X=0,re=0,ie=!1,oe=0,se=!1,le=!1,ue=0,de=[N.position[0],N.position[1],N.position[2]],pe=z,me=r.getState().activeAreaId,he=e=>{se=e,le!==e&&(le=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},ge=e=>{let t=Br(e);if(Math.abs(t-M)<1e-5)return;M=t;let n=Vr(t)*Ir;u.position.y=d+n;let r=t<.96;u.visible=r;let i=Br(1-Hr(.12,.95,t)),a=t>.001&&r;for(let e=0;e<f.fadeEntries.length;e++){let t=f.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<f.emissiveMeshes.length;e++)f.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-Hr(.2,.94,t));for(let e=0;e<f.snowCaps.length;e++){let t=f.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},_e=(e,t,n)=>{if(!c)return t;let r=t+wr;E.origin.set(e,r,n),E.direction.set(0,-1,0);let i=6.45,a=c.bvh.raycast(E,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<Fr)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=c.bvh.raycast(E,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<Fr)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},ve=(e,t,n,r,i)=>{let a=br,o=a*a;x.set(t.x,n,t.z),T.min.set(t.x-a,n-a,t.z-a),T.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(T),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(C),C.y>=Fr))||(e.closestPointToPoint(x,S),w.subVectors(x,S),w.lengthSq()>=o))return!1;let n=w.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=w.x,u=w.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,x.x=t.x,x.z=t.z,T.min.x=t.x-a,T.max.x=t.x+a,T.min.z=t.z-a,T.max.z=t.z+a}}else{e.getNormal(C),l=C.x,u=C.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,x.x=t.x,x.z=t.z,T.min.x=t.x-a,T.max.x=t.x+a,T.min.z=t.z-a,T.max.z=t.z+a}}return!1}})},ye=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=zr(Math.ceil(n/Mr),1,Nr),i=e/r,a=t/r,o=ce.plinthWalkBoundsXZ,s=o.minX+br,u=o.maxX-br,d=o.minZ+br,f=o.maxZ-br;for(let e=0;e<r;e++){let e=L.x,t=L.y,n=L.z;L.x=zr(L.x+i,s,u),L.z=zr(L.z+a,d,f);let r=t+wr;for(let e=0;e<Pr;e++)l&&(ve(l.bvh,L,t+Er,!1,r),ve(l.bvh,L,t+Dr,!1,r)),c&&(ve(c.bvh,L,t+Er,!0,r),ve(c.bvh,L,t+Dr,!0,r)),L.x=zr(L.x,s,u),L.z=zr(L.z,d,f);let o=_e(L.x,t,L.z);if(o===null||t-o>Tr){L.set(e,t,n);break}L.y=o}},be=()=>{e.position.set(L.x,R,L.z);let t=Math.cos(B);b.set(L.x+Math.sin(z)*t,R+Math.sin(B),L.z+Math.cos(z)*t),e.up.set(0,1,0),e.lookAt(b)},xe=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},Se=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=dr?0:Hr(dr,fr,t)},Ce=e=>{let t=Se();return e===`interior`?_.lerp(Lr,vr,t):e===`cutaway`?_.lerp(or,gr,t):_.lerp(Qn,pr,t)},we=e=>e+Se()*(pr-Qn),Te=e=>{let t=Se();if(e===`cutaway`){let e=new k(...ar),n=new k(...ir),r=_.lerp(1,_r,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:Ce(`cutaway`)}}let n=new k(Zn[0],Zn[1]+hr*t,Zn[2]),r=new k(Xn[0]-Zn[0],Xn[1]-Zn[1],Xn[2]-Zn[2]),i=_.lerp(1,mr,t);return{pos:n.clone().addScaledVector(r,i),target:n,fov:Ce(`isometric`)}},Ee=e.aspect,De=(t,n=4)=>O===`interior`?(e.getWorldDirection(D),t.copy(e.position).addScaledVector(D,n)):t.copy(p.target),Oe=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,ke=t=>{t.kind===`exterior`&&h();let n=e.position.clone(),r=De(new k,4.5),i=Kr(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z);q={kind:t.kind,elapsed:0,duration:Math.max(.01,Oe(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:t.destFloorY??t.endPos.y-yr,destYaw:i.yaw,destPitch:i.pitch}},Ae=t=>{if(!q)return;let n=q;if(q=null,n.kind===`interior_fly`&&t){L.set(n.endPos.x,n.destFloorY,n.endPos.z);let e=_e(L.x,L.y,L.z);e!==null&&(L.y=e),R=L.y+yr,z=n.destYaw,B=n.destPitch,V=z,H=B,xe(n.endFov),be()}else if(n.kind===`interior_look`){e.getWorldDirection(D);let t=Kr(D.x,D.y,D.z);z=t.yaw,B=t.pitch,V=z,H=B}else n.kind===`exterior`&&h()},je=()=>{G=null,K=0},Me=t=>{let n=O===`interior`?e.position.x:L.x,i=O===`interior`?e.position.y:R,o=O===`interior`?e.position.z:L.z,s=fe(n,i,o),c=Math.hypot(n-de[0],i-de[1],o-de[2]),l=Math.abs(Gr(pe,z));if(!(!t&&(O!==`interior`||s===me)&&(ue<.05||c<.03&&l<.025))){ue=0,de[0]=n,de[1]=i,de[2]=o,pe=z,O===`interior`&&(me=s),a=!0;try{O===`interior`?r.setState({playerPos:[n,i,o],playerYaw:z,activeAreaId:s}):r.setState({playerPos:[n,i,o],playerYaw:z})}finally{a=!1}}},Ne=e=>{if(i)return;let t=O,n=e??`living`,o=Rr[n];if(t!==`interior`){a=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{a=!1}}O=`interior`,p.enabled=!1,je(),W.set(0,0),he(!1);let s=new k(...o.position),c=new k(...o.target),l=_e(s.x,o.floorY,s.z)??o.floorY;s.y=l+yr;let u=Kr(c.x-s.x,c.y-s.y,c.z-s.z);L.set(s.x,l,s.z),R=l+yr,z=u.yaw,B=u.pitch,V=z,H=B;let d=t!==`interior`&&n===`living`,f=d?new k(Q.interiorSpawn.approachPosition[0],Q.interiorSpawn.approachPosition[1]+.35,Q.interiorSpawn.approachPosition[2]+.35):null;ke({kind:`interior_fly`,endPos:s,endTarget:c,endFov:Ce(`interior`),duration:d?.95:.72,controlPos:f,destFloorY:l});let m=r.getState();if(m.viewMode!==`interior`||m.activeAreaId!==n){a=!0;try{r.setViewMode(`interior`,n)}finally{a=!1}}me=n,Me(!0)},Pe=e=>{if(i)return;if(e===`interior`){if(O===`interior`)return;Ne(r.getState().activeAreaId??`living`);return}O=e,je(),W.set(0,0),J.clear(),m(e),p.enabled=!0;let t=Te(e);if(ke({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){a=!0;try{r.setViewMode(e,null)}finally{a=!1}}me=null},Fe=()=>{Pe(`isometric`)},Ie=(e,t)=>{if(!i){if(t===!0||t===void 0&&O===`interior`)Ne(e);else{if(O===`interior`){O=`isometric`,m(`isometric`),p.enabled=!0,je(),W.set(0,0),J.clear(),a=!0;try{r.setViewMode(`isometric`,e)}finally{a=!1}}if(O===`cutaway`){let t=Z[e],n=new k(...t.cutawayAnchor),r=n.clone().add(new k(5.8,7.6,6.2));ke({kind:`exterior`,endPos:r,endTarget:n,endFov:Ce(`cutaway`),duration:.72})}else{let t=Q.areas[e];ke({kind:`exterior`,endPos:new k(...t.position),endTarget:new k(...t.target),endFov:we(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){a=!0;try{r.setState({activeAreaId:e})}finally{a=!1}}me=e}}},Le=t=>{if(i)return;let n=ae[t];if(!n)return;let r=new k(...n.position);if(O===`interior`){if(je(),e.position.distanceTo(r)>6.5){let e=Rr[n.areaId],t=new k(...e.position),i=_e(t.x,e.floorY,t.z)??e.floorY;t.y=i+yr,L.set(t.x,i,t.z),R=i+yr;let a=Kr(r.x-t.x,r.y-t.y,r.z-t.z);z=a.yaw,B=a.pitch,V=z,H=B,ke({kind:`interior_fly`,endPos:t,endTarget:r,endFov:Ce(`interior`),duration:.68,destFloorY:i});return}ke({kind:`interior_look`,endPos:e.position.clone(),endTarget:r,endFov:Ce(`interior`),duration:.42,destFloorY:L.y});return}let a=O===`cutaway`?9.5:9.2,o=D.subVectors(e.position,p.target);o.lengthSq()<1e-4&&o.set(.6,.5,.6),o.normalize(),o.y=zr(o.y,.28,.82),o.normalize();let s=r.clone().addScaledVector(o,a);ke({kind:`exterior`,endPos:s,endTarget:r,endFov:O===`cutaway`?Ce(`cutaway`):we(34),duration:.68})},Re=e=>{if(i||O!==`interior`||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;q&&Ae(!0);let t=ce.plinthWalkBoundsXZ,n=zr(e.x,t.minX+br,t.maxX-br),r=zr(e.z,t.minZ+br,t.maxZ-br);G=new k(n,e.y,r),K=0,ee.set(L.x,L.z)},ze=()=>{q&&q.kind===`exterior`&&Ae(!0)},Be=()=>{O!==`interior`&&te===null&&oe===0&&he(!1)},Ve=e=>{i||(e.pointerType===`touch`&&(oe+=1,oe>=2&&O!==`interior`&&he(!0)),O===`interior`?(e.pointerType!==`mouse`||e.button===0)&&te===null&&(te=e.pointerId,Y=e.clientX,ne=e.clientY,X=e.clientX,re=e.clientY,ie=!1):(q&&q.kind===`exterior`&&Ae(!0),te===null&&(e.pointerType!==`mouse`||e.button===0)&&(te=e.pointerId,Y=e.clientX,ne=e.clientY,X=e.clientX,re=e.clientY,ie=!1)))},He=e=>{if(i||te!==e.pointerId)return;let t=e.clientX-Y,n=e.clientY-ne,r=e.clientX-X,a=e.clientY-re;if(X=e.clientX,re=e.clientY,!ie){if(Math.hypot(t,n)<kr)return;ie=!0,he(!0),O===`interior`&&(je(),q&&Ae(!0))}if(O===`interior`){let t=e.pointerType===`touch`?jr:Ar;V=Wr(V-r*t),H=zr(H-a*t,-Or,Or)}},Ue=e=>{e.pointerType===`touch`&&(oe=Math.max(0,oe-1)),te===e.pointerId&&(te=null,ie=!1),te===null&&oe===0&&he(!1)},We=()=>{i||q&&q.kind===`exterior`&&Ae(!0)},Ge=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,Ke=e=>{i||O!==`interior`||e.metaKey||e.ctrlKey||e.altKey||r.getState().portalModalProp===null&&(qr(e.target)||qr(document.activeElement)||Ge(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(J.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(je(),q&&Ae(!0)))))},qe=e=>{J.delete(e.code)},Je=()=>{J.clear(),te=null,oe=0,ie=!1,he(!1)},Ye=()=>{document.hidden&&Je()};p.addEventListener(`start`,ze),p.addEventListener(`end`,Be),t.addEventListener(`pointerdown`,Ve,{passive:!0}),t.addEventListener(`wheel`,We,{passive:!0}),window.addEventListener(`pointermove`,He,{passive:!0}),window.addEventListener(`pointerup`,Ue,{passive:!0}),window.addEventListener(`pointercancel`,Ue,{passive:!0}),window.addEventListener(`keydown`,Ke),window.addEventListener(`keyup`,qe),window.addEventListener(`blur`,Je),document.addEventListener(`visibilitychange`,Ye);let Xe=r.subscribe(e=>{a||i||(e.portalModalProp!==null&&J.size>0&&J.clear(),e.viewMode!==O&&(e.viewMode===`interior`?Ne(e.activeAreaId??`living`):Pe(e.viewMode)))});if(O===`cutaway`){m(`cutaway`);let t=Te(`cutaway`);e.position.copy(t.pos),p.target.copy(t.target),xe(t.fov),p.enabled=!0,p.update()}else if(O===`interior`){let e=Rr[r.getState().activeAreaId??`living`],t=_e(e.position[0],e.floorY,e.position[2])??e.floorY;L.set(e.position[0],t,e.position[2]),R=t+yr;let n=Kr(e.target[0]-e.position[0],e.target[1]-(t+yr),e.target[2]-e.position[2]);z=n.yaw,B=n.pitch,V=z,H=B,p.enabled=!1,xe(Ce(`interior`)),be()}else{m(`isometric`);let t=Te(`isometric`);e.position.copy(t.pos),p.target.copy(t.target),xe(t.fov),p.enabled=!0,p.update()}return ge(j),{update:t=>{if(i)return{cutawayFactor:j,isDragging:!1};let n=Number.isFinite(t)?zr(t,0,.05):0,a=r.getState().reducedMotion;!q&&Math.abs(e.aspect-Ee)>.01&&(Ee=e.aspect,xe(Ce(O)));let o=+(O===`cutaway`),s=o-j;if(Math.abs(s)<5e-4?j=o:(j+=s*(1-Math.exp(-(a?44:5.5)*n)),Math.abs(o-j)<5e-4&&(j=o)),ge(j),q){q.elapsed+=n;let t=Br(q.elapsed/q.duration),r=Ur(t);if(q.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*q.startPos.x+i*q.controlPos.x+a*q.endPos.x,n*q.startPos.y+i*q.controlPos.y+a*q.endPos.y,n*q.startPos.z+i*q.controlPos.z+a*q.endPos.z)}else e.position.lerpVectors(q.startPos,q.endPos,r);b.lerpVectors(q.startTarget,q.endTarget,r);let i=_.lerp(q.startFov,q.endFov,r);if(xe(i),q.kind===`exterior`)p.target.copy(b),e.lookAt(b);else{e.up.set(0,1,0),e.lookAt(b);let t=Kr(b.x-e.position.x,b.y-e.position.y,b.z-e.position.z);z=t.yaw,B=t.pitch,V=z,H=B}if(t>=1){let e=q;if(q=null,e.kind===`exterior`)h();else{L.set(e.endPos.x,e.destFloorY,e.endPos.z);let t=_e(L.x,L.y,L.z);t!==null&&(L.y=t),R=L.y+yr,z=e.destYaw,B=e.destPitch,V=z,H=B,be(),Me(!0)}}else O===`interior`&&(ue+=n,Me(!1));return{cutawayFactor:j,isDragging:se}}if(O!==`interior`)return p.update(),{cutawayFactor:j,isDragging:se};let c=r.getState().portalModalProp!==null;if(!c){let e=J.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!J.has(`KeyQ`)-+!!e;t!==0&&(V=Wr(V+t*Cr*n))}let l=0,u=0;if(!c){let e=(J.has(`KeyW`)||J.has(`ArrowUp`)?1:0)-(J.has(`KeyS`)||J.has(`ArrowDown`)?1:0),t=(J.has(`KeyD`)||J.has(`ArrowRight`)?1:0)-(J.has(`KeyA`)||J.has(`ArrowLeft`)?1:0);if(e!==0||t!==0){let n=Math.hypot(e,t),r=e/n,i=t/n,a=J.has(`ShiftLeft`)||J.has(`ShiftRight`)?Sr:xr,o=Math.sin(z),s=Math.cos(z);l=(o*r-s*i)*a,u=(s*r+o*i)*a}else if(G){let e=G.x-L.x,t=G.z-L.z,r=Math.hypot(e,t);if(r<.22)je();else{let i=xr*(r<.45?zr(r/.45,.3,1):1);if(l=e/r*i,u=t/r*i,!se){let r=Gr(V,Math.atan2(e,t));V=Wr(V+r*(1-Math.exp(-5*n)))}K+=n,K>=.45&&(Math.hypot(L.x-ee.x,L.z-ee.y)<.04?(je(),l=0,u=0):(K=0,ee.set(L.x,L.z)))}}}if(a)z=V,B=H;else{let e=1-Math.exp(-22*n);z=Wr(z+Gr(z,V)*e),B=zr(B+(H-B)*e,-Or,Or)}let d=l!==0||u!==0,f=1-Math.exp(-(a?40:d?14:16)*n);W.x+=(l-W.x)*f,W.y+=(u-W.y)*f,!d&&W.lengthSq()<25e-6&&W.set(0,0),(W.x!==0||W.y!==0)&&ye(W.x*n,W.y*n);let m=L.y+yr,g=m-R;return Math.abs(g)<1e-4||a?R=m:R+=g*(1-Math.exp(-16*n)),be(),ue+=n,Me(!1),{cutawayFactor:j,isDragging:se}},setViewMode:Pe,flyToArea:Ie,enterCabin:Ne,exitToExterior:Fe,focusProp:Le,moveToPoint:Re,getPlayerPose:()=>O===`interior`?{position:[e.position.x,e.position.y,e.position.z],yaw:z,pitch:B}:{position:[L.x,R,L.z],yaw:z,pitch:B},getCutawayFactor:()=>j,dispose:()=>{if(!i){i=!0,Xe(),p.removeEventListener(`start`,ze),p.removeEventListener(`end`,Be),t.removeEventListener(`pointerdown`,Ve),t.removeEventListener(`wheel`,We),window.removeEventListener(`pointermove`,He),window.removeEventListener(`pointerup`,Ue),window.removeEventListener(`pointercancel`,Ue),window.removeEventListener(`keydown`,Ke),window.removeEventListener(`keyup`,qe),window.removeEventListener(`blur`,Je),document.removeEventListener(`visibilitychange`,Ye),Je(),p.dispose(),c?.geometry.dispose(),l?.geometry.dispose();for(let e=0;e<f.ownedClones.length;e++)f.ownedClones[e].dispose()}}}}var Qr=6,$r=32,ei=9,ti=18,ni=2.35,ri=1.65,ii=-.15,ai=.85,oi=.45,si=.18,ci=.08,li=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),ui=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`]),di=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),fi=new j(`#f59e0b`),pi=new j(`#2dd4bf`);function mi(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function hi(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function gi(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function _i(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function vi(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==N.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==N.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function yi(e,t,n,r,i){let a=!1,o=null,s=null;n.root.updateWorldMatrix(!0,!0);let c=new Set(n.emissiveMeshes),l=new Map,u=[],d=new Set,f=[],p=[],g=new Map,v=(e,t)=>{d.has(e)||(d.add(e),l.set(e,t),u.push(e))};for(let e of ie){let t=e.nodeName,r=n.props[t],i=new Map,a=[],o=new Set;r&&r.traverse(e=>{if(!(e instanceof y)||(v(e,t),c.has(e)||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof m)||_i(e))return e;let n=i.get(e);if(n||(n=vi(e,t),i.set(e,n),f.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(p.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(p.push({mesh:e,material:n}),e.material=t)}}),g.set(t,{propName:t,entries:a,tint:ui.has(t)?pi:fi,weight:0,dirty:!1})}for(let e of n.emissives.hearth)v(e,`Prop_Fireplace`);for(let e of n.emissives.flames)v(e,`Prop_Fireplace`);for(let e of n.emissives.dimmerHalo)v(e,`Prop_Main_Dimmer`);let b=n.root.getObjectByName(`Dimmer_Backplate`);b&&b.traverse(e=>{e instanceof y&&v(e,`Prop_Main_Dimmer`)});let x=new Set,S=[],C=[],w=n.groups.Col_Walkable;w&&w.traverse(e=>{e instanceof y&&(S.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&x.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&C.push(e))});let T=new Map,E=new k(...ae.Prop_Front_Door.position),D=new k(...ae.Prop_Patio_Door.position);for(let e of ie)if(e.nodeName===`Prop_Front_Door`)T.set(e.nodeName,[E]);else if(e.nodeName===`Prop_Patio_Door`)T.set(e.nodeName,[D]);else if(e.nodeName===`Prop_Fireplace`)T.set(e.nodeName,[new k(X.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=X.gardenBollards.map(e=>new k(e.position[0],e.lampY,e.position[2]));T.set(e.nodeName,t.length>0?t:[new k(...e.position)])}else T.set(e.nodeName,[new k(...e.position)]);let A=n.props.Prop_Front_Door??null,j=n.props.Prop_Patio_Door??null,M=n.props.Prop_Main_Dimmer??null,{vinylPlatter:N,pillBoxLid:F,weatherAnemometer:I,blindSlats:L}=n.propAnimNodes,R=ae.Prop_Front_Door,z=R.animation.pivot,B=A?A.rotation.y:0,V=R.animation.range[0],H=R.animation.range[1],U=Math.hypot(R.position[0]-z[0],R.position[2]-z[2]),W=ae.Prop_Patio_Door,G=j?j.position.x:W.animation.pivot[0],K=W.animation.range[0],ee=W.animation.range[1],q=W.position[0],J=ae.Prop_Main_Dimmer.animation.range[1],te=M?M.rotation.x:0,Y=ae.Prop_Loft_Blinds.animation.range[1],ne=ae.Prop_Pill_Box.animation.range[0],re=ae.Prop_Pill_Box.animation.range[1],Z=F?F.rotation.x:0,oe=ae.Prop_Vinyl_Player.animation.range[1],se=r.getState(),Q=se.frontDoorOpen?H:V,ce=se.patioDoorOpen?ee:K,le=mi(se.mainLightDimmer)*J,ue=se.vinylPlaying||se.audioEnabled?oe:0,de=se.pillTakenToday||se.portalModalProp===`Prop_Pill_Box`?re:ne,fe=mi(se.loftBlindsOpen),pe=L.map(e=>({node:e,baseY:e.position.y,openProgress:fe}));(()=>{A&&(A.rotation.y=B+Q,E.set(z[0]+U*Math.cos(Q),R.position[1],z[2]-U*Math.sin(Q))),j&&(j.position.x=G+ce,D.set(q+ce,W.position[1],W.position[2])),M&&(M.rotation.x=te+le),F&&(F.rotation.x=Z+de);for(let e=0;e<pe.length;e+=1){let t=pe[e];t.node.rotation.x=_.lerp(Y,ci,t.openProgress),t.node.position.y=t.baseY*(1-si*t.openProgress)}})();let me=new h,he=new P,ge=[],_e=[],ve=new k,ye=new k,be=new k,xe=new k,Se=new O,Ce=new Set,we=null,Te=0,Ee=0,De=0,Oe=!1,ke=0,Ae=e=>{o!==e&&(o=e,t.style.cursor=e?`pointer`:``)},je=(e,n)=>{let r=t.getBoundingClientRect();return r.width<=0||r.height<=0?!1:(he.set((e-r.left)/r.width*2-1,-((n-r.top)/r.height)*2+1),!0)},Me=(t,n,r,i)=>{if(u.length===0||!je(t,n))return null;me.near=0,me.far=r,me.setFromCamera(he,e),ge.length=0,me.intersectObjects(u,!1,ge);for(let e=0;e<ge.length;e+=1){let t=ge[e],n=l.get(t.object);if(n){if(i&&!di.has(n)&&C.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(me.near=.05,me.far=t.distance-e,_e.length=0,me.intersectObjects(C,!1,_e),_e.length>0))continue}return n}}return null},Ne=(t,n)=>{if(!je(t,n))return null;let r=S.length>0?S:null;if(!r||(me.near=.05,me.far=ti,me.setFromCamera(he,e),ge.length=0,me.intersectObjects(r,!1,ge),ge.length===0))return null;let i=ge[0];return!(i.object instanceof y)||x.size>0&&!x.has(i.object)||i.face&&(Se.getNormalMatrix(i.object.matrixWorld),xe.copy(i.face.normal).applyMatrix3(Se).normalize(),xe.y<oi)?null:i.point.clone()},Pe=(e,t,n)=>C.length===0||n<=.16?!1:(me.near=.05,me.far=Math.max(.06,n-.12),me.set(e,t),_e.length=0,me.intersectObjects(C,!1,_e),_e.length>0),Fe=e=>{if(!a){if(li.has(e))r.setState({portalModalProp:e,focusedProp:e}),i?.onOpenPortal?.(e),i?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:case`Prop_Patio_Door`:case`Prop_Fireplace`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Loft_Blinds`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:r.toggleProp(e),i?.onFocusProp?.(e);return;case`Prop_Vinyl_Player`:{r.toggleProp(e);let t=r.getState().audioEnabled;i?.onToggleAudio?.(t),i?.onFocusProp?.(e);return}case`Prop_Weather_Station`:r.setState({openCardAreaId:`deck`,focusedProp:e}),i?.onFocusProp?.(e);return;default:return}}},Ie=e=>{a||e.target!==t||(e.pointerType!==`mouse`||e.button===0)&&(Ce.add(e.pointerId),Ce.size>1?(Oe=!0,we=null):(we=e.pointerId,Te=e.clientX,Ee=e.clientY,De=0,Oe=!1))},Le=e=>{if(a)return;if(we!==null&&e.pointerId===we){let t=Math.hypot(e.clientX-Te,e.clientY-Ee);t>De&&(De=t),De>=Qr&&Ae(null);return}if(e.pointerType===`touch`||Ce.size>0||e.target!==t){e.target!==t&&Ae(null);return}let n=r.getState();if(n.portalModalProp!==null){Ae(null);return}let i=performance.now();if(i-ke<$r)return;ke=i;let o=n.viewMode===`interior`,s=o?ei:1/0,c=Me(e.clientX,e.clientY,s,o);Ae(c)},Re=e=>{if(a)return;Ce.delete(e.pointerId);let n=we!==null&&e.pointerId===we,o=Oe,s=n?Math.max(De,Math.hypot(e.clientX-Te,e.clientY-Ee)):1/0;if(n&&(we=null),Ce.size===0&&(Oe=!1),!n||o||e.target!==t||s>=Qr)return;let c=r.getState();if(c.portalModalProp!==null)return;let l=c.viewMode===`interior`,u=l?ei:1/0,d=Me(e.clientX,e.clientY,u,l);if(d){if(d===`Prop_Front_Door`&&(c.viewMode===`isometric`||c.viewMode===`cutaway`)){c.frontDoorOpen?r.setState({focusedProp:`Prop_Front_Door`}):r.toggleProp(`Prop_Front_Door`),i?.onFocusProp?.(`Prop_Front_Door`),i?.onEnterArea?.(`living`);return}Fe(d)}else if(c.viewMode===`interior`&&i?.onTapFloor){let t=Ne(e.clientX,e.clientY);t&&i.onTapFloor(t)}},ze=e=>{Ce.delete(e.pointerId),we===e.pointerId&&(we=null),Ce.size===0&&(Oe=!1),Ae(null)},Be=()=>{Ae(null)},Ve=e=>{if(a||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||gi(e.target)||gi(document.activeElement))return;let t=r.getState();if(t.portalModalProp!==null)return;let n=t.viewMode===`interior`?s:o;n&&(e.preventDefault(),n===`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(t.frontDoorOpen?r.setState({focusedProp:`Prop_Front_Door`}):r.toggleProp(`Prop_Front_Door`),i?.onFocusProp?.(`Prop_Front_Door`),i?.onEnterArea?.(`living`)):Fe(n))};t.addEventListener(`pointerdown`,Ie),t.addEventListener(`pointermove`,Le),t.addEventListener(`pointerup`,Re),t.addEventListener(`pointercancel`,ze),t.addEventListener(`pointerleave`,Be),window.addEventListener(`keydown`,Ve);let He=t=>{if(t!==`interior`){s!==null&&(s=null),r.getState().nearbyProp!==null&&r.setState({nearbyProp:null});return}e.getWorldPosition(ve),e.getWorldDirection(ye);let n=null,i=1/0;for(let e=0;e<ie.length;e+=1){let t=ie[e],r=T.get(t.nodeName);if(!r||r.length===0)continue;let a=Math.max(t.interactionRadius,ni),o=a*a,s=di.has(t.nodeName);for(let e=0;e<r.length;e+=1){let a=r[e];if(Math.abs(a.y-ve.y)>ri)continue;let c=ve.distanceToSquared(a);if(c>o)continue;let l=Math.sqrt(c),u=1;if(l>1e-4&&(be.subVectors(a,ve).divideScalar(l),u=ye.dot(be),u<ii))continue;let d=l-Math.max(0,u)*ai;d>=i||!s&&l>.25&&Pe(ve,be,l)||(i=d,n=t.nodeName)}}s=n,r.getState().nearbyProp!==n&&r.setState({nearbyProp:n})},Ue=(e,t,n)=>{let r=n?.24:Math.sin(t*4.5)*.14+.22;for(let t of g.values()){if(t.entries.length===0)continue;let i=+(t.propName===o||t.propName===s);if(t.weight!==0||i!==0||t.dirty){if(t.weight=hi(t.weight,i,12,e,n),t.weight<=.002&&i===0){t.weight=0,t.dirty=!1;for(let e=0;e<t.entries.length;e+=1){let n=t.entries[e];n.material.emissive.copy(n.origEmissive),n.material.emissiveIntensity=n.origEmissiveIntensity}}else{t.dirty=!0;let e=r*t.weight;for(let n=0;n<t.entries.length;n+=1){let r=t.entries[n];r.hasOrigEmissive?(r.material.emissive.setRGB(r.origEmissiveScaled.r+t.tint.r*e,r.origEmissiveScaled.g+t.tint.g*e,r.origEmissiveScaled.b+t.tint.b*e),r.material.emissiveIntensity=1):(r.material.emissive.copy(t.tint),r.material.emissiveIntensity=e)}}}}},We=(e,t)=>{let n=r.getState(),i=n.reducedMotion,a=n.frontDoorOpen?H:V;Q!==a&&(Q=hi(Q,a,6.2,e,i),A&&(A.rotation.y=B+Q,E.set(z[0]+U*Math.cos(Q),R.position[1],z[2]-U*Math.sin(Q))));let o=n.patioDoorOpen?ee:K;ce!==o&&(ce=hi(ce,o,5.8,e,i),j&&(j.position.x=G+ce,D.set(q+ce,W.position[1],W.position[2])));let s=mi(n.mainLightDimmer)*J;le!==s&&(le=hi(le,s,11,e,i),M&&(M.rotation.x=te+le));let c=mi(n.loftBlindsOpen),l=pe.length;for(let t=0;t<l;t+=1){let n=pe[t];if(n.openProgress===c)continue;let r=6.4-(l>1?t/(l-1):0)*2.2;n.openProgress=hi(n.openProgress,c,r,e,i),n.node.rotation.x=_.lerp(Y,ci,n.openProgress),n.node.position.y=n.baseY*(1-si*n.openProgress)}if(N){let t=n.vinylPlaying||n.audioEnabled?i?1:oe:0;ue=hi(ue,t,3.8,e,i),ue>1e-4&&(N.rotation.y=(N.rotation.y-ue*e)%(Math.PI*2))}let u=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?re:ne;if(de!==u&&(de=hi(de,u,8.5,e,i),F&&(F.rotation.x=Z+de)),I){let n=r.getSeasonWeights(),a=2.15*n.spring+1.35*n.summer+3.35*n.autumn+4.65*n.winter,o=i?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),s=i?.35:1,c=a*o*s;I.rotation.y=(I.rotation.y+c*e)%(Math.PI*2)}};return{update:(e,t)=>{if(a)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,i=Number.isFinite(t)?t:0,s=r.getState();s.portalModalProp!==null&&o!==null&&Ae(null),We(n,i),He(s.viewMode),Ue(n,i,s.reducedMotion)},triggerProp:Fe,getHoveredProp:()=>o,getNearbyProp:()=>s,dispose:()=>{if(!a){a=!0,t.removeEventListener(`pointerdown`,Ie),t.removeEventListener(`pointermove`,Le),t.removeEventListener(`pointerup`,Re),t.removeEventListener(`pointercancel`,ze),t.removeEventListener(`pointerleave`,Be),window.removeEventListener(`keydown`,Ve),t.style.cursor=``,o=null,s=null;for(let e=0;e<p.length;e+=1){let t=p[e];t.mesh.material=t.material}p.length=0;for(let e=0;e<f.length;e+=1)f[e].dispose();f.length=0}}}}var bi=`http://www.w3.org/2000/svg`,xi=768,Si=16,Ci=78,wi=332,Ti=340,Ei=13,Di=.35;function Oi(e,t,n){return!Number.isFinite(e)||n<t?t:Math.min(n,Math.max(t,e))}function ki(e){return Math.round(e*2)*.5}function Ai(e,t){let n=Math.max(1,Math.min(2,Math.round(t)));return Math.round(e*n)/n}function ji(e){return(Math.round(e*10)/10).toString()}function Mi(e,t,n){if(n){let r=`area.${e.id}`,i=n(r,t);if(i&&i!==r)return i}return t===`zh`?e.labelZh:e.labelEn}function Ni(e,t,n){let r=t.areas[e.id],i=Mi(e,t.lang,n),a=`${r.tempC.toFixed(1)}°C`,o=`${Math.round(r.humidityPct)}%`;return t.lang===`zh`?`${i}（${e.labelEn}），溫度 ${a}，濕度 ${o}`:`${i}, ${a}, ${o} humidity`}function Pi(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hotspots-root`):null,a=typeof document<`u`?document.getElementById(`tethers-svg`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=new k,c=new Map,l=[];if(i&&typeof document<`u`){let n=document.createDocumentFragment(),a=e.getState();for(let e of re){let i=document.createElement(`button`);i.type=`button`,i.className=`hotspot-pin is-hidden`,i.dataset.areaId=e.id,i.setAttribute(`aria-expanded`,`false`),i.setAttribute(`aria-controls`,`telemetry-card-${e.id}`),i.setAttribute(`aria-label`,Ni(e,a,r));let o=document.createElement(`span`);o.className=`hotspot-pin__halo`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`hotspot-pin__dot`,s.setAttribute(`aria-hidden`,`true`);let u=document.createElement(`span`);u.className=`hotspot-pin__label`,u.setAttribute(`aria-hidden`,`true`),u.textContent=Mi(e,a.lang,r),i.append(o,s,u),n.appendChild(i);let d=()=>{t(e.id)};i.addEventListener(`click`,d),l.push({el:i,fn:d}),c.set(e.id,{area:e,button:i,labelEl:u,screenX:0,screenY:0,visible:!1,hasProjected:!1,lastAppliedX:NaN,lastAppliedY:NaN,lastHidden:!0,lastOccluded:!1,lastActive:!1})}i.appendChild(n)}let u=null,d=null,f=null,p=null,m=null;a&&typeof document<`u`&&(u=document.createElementNS(bi,`g`),u.setAttribute(`data-role`,`active-tether`),u.style.display=`none`,d=document.createElementNS(bi,`path`),d.setAttribute(`class`,`tether-line tether-line--active`),m=document.createElementNS(bi,`circle`),m.setAttribute(`class`,`tether-anchor-dot`),m.setAttribute(`r`,`2.2`),f=document.createElementNS(bi,`circle`),f.setAttribute(`class`,`tether-card-ring`),f.setAttribute(`r`,`6.2`),f.setAttribute(`fill`,`#0a0b0f`),f.setAttribute(`stroke`,`rgba(255,255,255,0.26)`),f.setAttribute(`stroke-width`,`1.2`),p=document.createElementNS(bi,`circle`),p.setAttribute(`class`,`tether-card-core`),p.setAttribute(`r`,`2.2`),p.setAttribute(`fill`,`#ffffff`),u.append(d,m,f,p),a.appendChild(u));let h=typeof window<`u`?window.innerWidth:1280,g=typeof window<`u`?window.innerHeight:800,_=``,v=``,y=!1,b=null,x=null,S=wi,C=Ti,w=null,T=null,E=!1,D=NaN,O=NaN,A=!1,j=!1,M=!1,N={topSafeY:72,bottomSafeY:g-70,minimapLeft:h-180,minimapTop:g-180,minimapActive:!1},P=()=>{E=!0},F=()=>{E=!1},I=e=>{e&&(e.removeEventListener(`pointerenter`,P),e.removeEventListener(`pointerleave`,F))},L=()=>{if(typeof document>`u`)return;let e=56,t=g-Si,n=document.getElementById(`hud-top`);if(n){let t=n.getBoundingClientRect();t.height>0&&(e=Math.max(e,t.bottom))}let r=document.getElementById(`hud-controls`);if(r){let n=(r.querySelector(`.hud-season-bar`)??r).getBoundingClientRect();n.height>4&&(n.bottom<g*.45?e=Math.max(e,n.bottom):n.top>g*.55&&(t=Math.min(t,Math.floor(n.top-14))))}N.topSafeY=Math.ceil(e+14),N.bottomSafeY=Math.max(N.topSafeY+120,t);let i=document.getElementById(`minimap-root`);if(i){let e=(i.querySelector(`.minimap-box`)??i).getBoundingClientRect();e.width>12&&e.height>12?(N.minimapLeft=e.left-14,N.minimapTop=e.top-14,N.minimapActive=!0):N.minimapActive=!1}else N.minimapActive=!1},R=()=>{if(!b||!b.isConnected)return;let e=b.offsetWidth,t=b.offsetHeight;e>40&&(S=e),t>40&&(C=t);let n=b.querySelector(`.telemetry-row--temp`);if(n&&n.offsetHeight>10){let e=b.getBoundingClientRect(),t=n.getBoundingClientRect().bottom-e.top;w=t>28&&t<C-28?t:null}else w=null},z=null;if(typeof ResizeObserver<`u`&&typeof document<`u`){z=new ResizeObserver(t=>{if(M)return;let n=!1,r=!1;for(let e of t)if(e.target===b){let t=e.borderBoxSize?.[0],n=t?t.inlineSize:b.offsetWidth,i=t?t.blockSize:b.offsetHeight;n>40&&(S=Math.ceil(n)),i>40&&(C=Math.ceil(i)),R(),r=!0}else n=!0;n&&L(),(n||r)&&U(e.getState(),h,g)});for(let e of[`hud-top`,`hud-controls`,`minimap-root`]){let t=document.getElementById(e);t&&z.observe(t)}}let B=e=>{if(!o||!e)return b&&=(I(b),z?.unobserve(b),null),x=null,T=null,E=!1,A=!1,D=NaN,O=NaN,null;let t=o.querySelector(`.telemetry-card`);return(t!==b||x!==e)&&(b&&(I(b),z?.unobserve(b)),b=t,x!==e&&(x=e,T=null,E=!1,A=!1,D=NaN,O=NaN),j=!1,b&&(b.addEventListener(`pointerenter`,P),b.addEventListener(`pointerleave`,F),z?.observe(b),L(),R())),b},V=()=>{u&&y&&(u.style.display=`none`,y=!1)},H=()=>{u&&!y&&(u.style.display=``,y=!0)},U=(e,t,n)=>{let r=e.openCardAreaId,i=B(r);if(!r||!i){V();return}if(t<xi){V(),j||(i.style.left=``,i.style.top=``,j=!0,A=!1,D=NaN,O=NaN);return}j=!1;let o=S,s=C,l=Oi(N.topSafeY,64,Math.max(64,n-s-Si)),u=Oi(N.bottomSafeY,l+120,n-Si),h=Math.max(Si,t-Si-o),g=Math.max(l,u-s),y=c.get(r);if(!(y&&y.visible&&e.viewMode!==`interior`)||!y){V();let e=ki(Oi(24,Si,h)),t=ki(Oi(l+8,l,g));(e!==D||t!==O)&&(i.style.left=`${e}px`,i.style.top=`${t}px`,D=e,O=t,A=!0);return}let b=y.screenX,x=y.screenY,k=D,M=O;if(!(E&&A)){let e=b+Ci,n=b-Ci-o,r=e+o<=t-Si,a=n>=Si,c;c=T===`left`&&a&&b-(n+o)>=20?`left`:T===`right`&&r&&e-b>=20?`right`:b<t*.46?a?`left`:r?`right`:`left`:r?`right`:a?`left`:`right`,T=c;let u=c===`right`?e:n,d=x-s*.44;if(u=Oi(u,Si,h),d=Oi(d,l,g),N.minimapActive&&u+o>N.minimapLeft&&d+s>N.minimapTop){let e=N.minimapTop-s;e>=l?d=e:a?(T=`left`,u=Oi(n,Si,h)):u=Oi(N.minimapLeft-o,Si,h)}u=ki(Oi(u,Si,h)),d=ki(Oi(d,l,g)),(!A||Math.abs(u-D)>=.5||Math.abs(d-O)>=.5)&&(k=u,M=d,i.style.left=`${k}px`,i.style.top=`${M}px`,D=k,O=M,A=!0)}if(!a||!d||!f||!p||!m)return;let P=`0 0 ${Math.round(t)} ${Math.round(n)}`;P!==_&&(a.setAttribute(`viewBox`,P),_=P);let F,I,L=!0,R=w??s*.44;if(b<=k?(F=k,I=Oi(M+R,M+28,M+s-28)):b>=k+o?(F=k+o,I=Oi(M+R,M+28,M+s-28)):(L=!1,F=Oi(b,k+28,k+o-28),I=x<M+s*.5?M:M+s),L&&Math.abs(I-x)<18){let e=I+22,t=I-22;e<=M+s-28?I=e:t>=M+28&&(I=t)}else if(!L&&Math.abs(F-b)<18){let e=F+22,t=F-22;e<=k+o-28?F=e:t>=k+28&&(F=t)}let z=F-b,U=I-x,W=Math.hypot(z,U);if(W<14){V();return}let G=b+z/W*Ei,K=x+U/W*Ei,ee,q,J,te;if(L){let e=Math.min(Math.abs(F-G)*.52,92),t=F>=G?1:-1;ee=G+t*e,q=K,J=F-t*e,te=I}else{let e=Math.min(Math.abs(I-K)*.52,72),t=I>=K?1:-1;ee=G,q=K+t*e,J=F,te=I-t*e}let Y=`M ${ji(G)} ${ji(K)} C ${ji(ee)} ${ji(q)}, ${ji(J)} ${ji(te)}, ${ji(F)} ${ji(I)}`;if(Y!==v){let e=ji(F),t=ji(I);d.setAttribute(`d`,Y),m.setAttribute(`cx`,ji(G)),m.setAttribute(`cy`,ji(K)),f.setAttribute(`cx`,e),f.setAttribute(`cy`,t),p.setAttribute(`cx`,e),p.setAttribute(`cy`,t),v=Y}H()},W=null,G=null,K=t=>{let n=t.lang!==W,i=t.openCardAreaId!==G,a=t.viewMode===`interior`;for(let e of c.values()){let o=t.openCardAreaId===e.area.id;o!==e.lastActive&&(e.button.classList.toggle(`is-active`,o),e.button.setAttribute(`aria-expanded`,o?`true`:`false`),e.lastActive=o),n&&(e.labelEl.textContent=Mi(e.area,t.lang,r)),(n||i)&&e.button.setAttribute(`aria-label`,Ni(e.area,t,r)),a&&!e.lastHidden&&(e.visible=!1,e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),e.lastHidden=!0)}W=t.lang,G=t.openCardAreaId,(i||a)&&queueMicrotask(()=>{M||U(e.getState(),h,g)})},ee=()=>{typeof window>`u`||M||(h=window.innerWidth,g=window.innerHeight,L(),R(),U(e.getState(),h,g))};typeof window<`u`&&(window.addEventListener(`resize`,ee,{passive:!0}),L());let q=e.subscribe(K);return K(e.getState()),{update:(t,n,r)=>{if(M||n<=0||r<=0)return;(n!==h||r!==g)&&(h=n,g=r,L());let i=e.getState(),a=i.viewMode===`interior`,o=i.viewMode===`cutaway`,l=typeof window<`u`&&window.devicePixelRatio||1;for(let e of c.values()){if(a){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let c=o?e.area.cutawayAnchor:e.area.hotspotAnchor;if(s.set(c[0],c[1],c[2]).project(t),s.z>1||s.z<-1){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let u=(s.x*.5+.5)*n,d=(-s.y*.5+.5)*r;if(!(u>=-44&&u<=n+44&&d>=-44&&d<=r+44)){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let f,p;if(!e.hasProjected)f=ki(u),p=ki(d);else{let t=Math.hypot(u-e.lastAppliedX,d-e.lastAppliedY);t<Di?(f=e.lastAppliedX,p=e.lastAppliedY):t<2.5?(f=Ai(u,l),p=Ai(d,l)):(f=ki(u),p=ki(d))}e.screenX=f,e.screenY=p,e.visible=!0,e.hasProjected=!0,(f!==e.lastAppliedX||p!==e.lastAppliedY)&&(e.button.style.transform=`translate3d(${f}px, ${p}px, 0)`,e.lastAppliedX=f,e.lastAppliedY=p),e.lastHidden&&=(e.button.classList.remove(`is-hidden`),e.button.tabIndex=0,e.button.setAttribute(`aria-hidden`,`false`),!1);let m=i.openCardAreaId!==e.area.id&&p<N.topSafeY-18;m!==e.lastOccluded&&(e.button.classList.toggle(`is-occluded`,m),e.lastOccluded=m)}U(i,n,r)},getAnchorScreenPos:e=>{let t=c.get(e);return t?{x:t.screenX,y:t.screenY,visible:t.visible}:null},dispose:()=>{if(!M){M=!0,q(),typeof window<`u`&&window.removeEventListener(`resize`,ee),z?.disconnect(),z=null,I(b),b=null;for(let{el:e,fn:t}of l)e.removeEventListener(`click`,t),e.remove();l.length=0,c.clear(),u&&(u.remove(),u=null,d=null,f=null,p=null,m=null)}}}}var Fi=14,Ii=8,Li=34,Ri=[`living`,`study`,`loft`,`wellness`,`deck`],zi=[`isometric`,`cutaway`,`interior`],Bi={chillpark:{descEn:`Return to the ChillPark indie app studio hub & showcase.`,descZh:`返回 ChillPark 獨立應用工作室主頁與作品總覽。`,badgeEn:`Studio Hub · /`,badgeZh:`主頁入口 · /`},onetake:{descEn:`Hong Kong Part A driving written test trainer with 300 past-paper questions.`,descZh:`香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。`,badgeEn:`HK Driving · /1takepass/`,badgeZh:`學車筆試 · /1takepass/`},pillsreminder:{descEn:`Daily medication log & gentle reminder schedule synced to your routine.`,descZh:`每日服藥打卡與提醒清單，養成安心規律作息。`,badgeEn:`Health Log · /pillsreminder/`,badgeZh:`食藥提醒 · /pillsreminder/`},workout:{descEn:`Focused strength & conditioning session tracker for daily training.`,descZh:`簡潔專注的重量與體能訓練紀錄，追蹤每次進步。`,badgeEn:`Training · /workout/`,badgeZh:`健身紀錄 · /workout/`}};function Vi(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Hi(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(pointer: coarse)`).matches}catch{return!1}}function Ui(){return typeof window<`u`&&window.innerWidth<768}function Wi(e){try{let t=new Intl.DateTimeFormat(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`,timeZone:`Asia/Hong_Kong`}).formatToParts(e),n=t.find(e=>e.type===`day`)?.value??``,r=t.find(e=>e.type===`month`)?.value??``,i=t.find(e=>e.type===`year`)?.value??``;if(n&&r&&i)return`${n} ${r} ${i}`}catch{}return`${e.getDate()} ${[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`][e.getMonth()]??`Dec`} ${e.getFullYear()}`}function Gi(e){try{return new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e)}catch{return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}}function Ki(e,t,n){let[r,i]=t;return e>=r&&e<=i?`happy`:(e<r?r-e:e-i)<=n?`neutral`:`alert`}function qi(e,t,n){let r=Vi((e-t)/(n-t),0,1);return Vi(Math.round(r*Fi),1,Fi)}function Ji(e){switch(e){case`clear-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;case`clear-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`;case`partly-cloudy-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>`;case`partly-cloudy-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>`;case`cloudy`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>`;case`fog`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>`;case`drizzle`:case`rain`:case`showers`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>`;case`sleet`:case`snow`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>`;case`thunderstorm`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>`}}var Yi=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>`,Xi=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>`,Zi=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>`;function Qi(e){return e===`happy`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>`:e===`neutral`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>`}var $i=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,ea=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`,ta=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>`,na=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,ra=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`,ia=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,aa=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,oa=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>`,sa=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>`,ca=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>`,la=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>`,ua=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,da=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,fa=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>`,pa=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>`,ma=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>`;function ha(e,t,n,r,i){if(e){let r=e(t,n);if(r&&r!==t)return r}return n===`zh`?r:i}function ga(e,t,n){switch(e){case`spring`:return ha(n,`season.spring`,t,`春`,`Spring`);case`summer`:return ha(n,`season.summer`,t,`夏`,`Summer`);case`autumn`:return ha(n,`season.autumn`,t,`秋`,`Autumn`);case`winter`:return ha(n,`season.winter`,t,`冬`,`Winter`)}}function _a(e,t,n){switch(e){case`isometric`:return ha(n,`hud.viewMode.isometric`,t,`微縮全景`,`Diorama`);case`cutaway`:return ha(n,`hud.viewMode.cutaway`,t,`屋頂剖面`,`Cutaway`);case`interior`:return ha(n,`hud.viewMode.interior`,t,`走入木屋`,`Enter Cabin`)}}function va(e,t,n){switch(e){case`exterior`:return ha(n,`area.exterior`,t,`室外全景`,`Exterior`);case`living`:return ha(n,`area.living`,t,`客廳壁爐`,`Living & Hearth`);case`study`:return ha(n,`area.study`,t,`書房工作站`,`Study & Workbench`);case`loft`:return ha(n,`area.loft`,t,`閣樓睡房`,`Loft Bedroom`);case`wellness`:return ha(n,`area.wellness`,t,`訓練角落`,`Wellness Corner`);case`deck`:return ha(n,`area.deck`,t,`戶外露台庭園`,`Deck & Garden`)}}function ya(e,t,n){let r=va(e,t,n);return t===`zh`?e===`deck`?`露台`:r.slice(0,2):r.split(/[&\s]+/)[0]||r}function ba(e,t){let n=t.lang===`zh`;switch(e){case`Prop_Front_Door`:return t.frontDoorOpen?n?`關上正門`:`Close Front Door`:n?`推開正門`:`Open Front Door`;case`Prop_Patio_Door`:return t.patioDoorOpen?n?`關上露台玻璃門`:`Close Patio Door`:n?`拉開露台玻璃門`:`Open Patio Door`;case`Prop_Fireplace`:return t.fireplaceOn?n?`熄滅壁爐`:`Extinguish Fireplace`:n?`點燃壁爐`:`Ignite Fireplace`;case`Prop_Main_Dimmer`:{let e=Math.round(t.mainLightDimmer*100);return n?`切換暖光亮度（${e}%）`:`Cycle Main Dimmer (${e}%)`}case`Prop_Vinyl_Player`:return t.vinylPlaying?n?`暫停黑膠音效`:`Pause Vinyl Soundscape`:n?`播放黑膠音效`:`Play Vinyl Soundscape`;case`Prop_Study_PC`:return n?`打開書房工作站`:`Open Study Portals`;case`Prop_Desk_Lamp`:return t.deskLampOn?n?`關上書檯燈`:`Turn Off Desk Lamp`:n?`開啟書檯燈`:`Turn On Desk Lamp`;case`Prop_Loft_Blinds`:return t.loftBlindsOpen>.2?n?`拉下閣樓百葉簾`:`Close Loft Blinds`:n?`展開閣樓百葉簾`:`Open Loft Blinds`;case`Prop_Bedside_Lamp`:return t.bedsideLampOn?n?`關上床頭燈`:`Turn Off Bedside Lamp`:n?`開啟床頭燈`:`Turn On Bedside Lamp`;case`Prop_Pill_Box`:return n?`打開食藥提醒`:`Open PillsReminder`;case`Prop_Dumbbells`:return n?`打開健身訓練`:`Open Workout Tracker`;case`Prop_Garden_Lights`:return t.gardenLightsOn?n?`關上庭園矮燈`:`Turn Off Garden Uplights`:n?`點亮庭園矮燈`:`Turn On Garden Uplights`;case`Prop_Weather_Station`:return n?`查看香港即時天氣`:`Inspect Live HK Weather`}}function xa(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hud-top`):null,a=typeof document<`u`?document.getElementById(`hud-controls`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=typeof document<`u`?document.getElementById(`prompt-root`):null,c=typeof document<`u`?document.getElementById(`portal-modal-root`):null,l=!1,u=!1,d=!1,f=0,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=null,E=new Map,D=null,O=null,k=null,A=null,j=null,M=null,N=e=>{u=e,a&&a.classList.toggle(`is-open`,u),P&&P.classList.toggle(`is-open`,u),M&&M.setAttribute(`aria-expanded`,u?`true`:`false`)};if(i&&typeof document<`u`){i.textContent=``;let n=document.createElement(`div`);n.className=`hud-pill-bar`;let r=document.createElement(`div`);r.className=`hud-status-group`;let a=document.createElement(`span`);a.className=`hud-date`;let o=document.createElement(`span`);o.textContent=`Nordic Cabin`,o.style.color=`var(--text-primary)`,o.style.fontWeight=`600`;let s=document.createElement(`span`);s.textContent=` · `,s.style.opacity=`0.42`;let c=document.createElement(`span`);c.textContent=`/home`,c.style.color=`var(--text-muted)`,c.style.fontFamily=`var(--font-mono)`,c.style.fontSize=`11px`;let l=document.createElement(`span`);l.textContent=` · `,l.style.opacity=`0.42`,y=document.createElement(`span`),y.className=`tabular-nums`,y.textContent=Wi(new Date),a.append(o,s,c,l,y);let d=document.createElement(`span`);d.className=`hud-divider`,d.setAttribute(`aria-hidden`,`true`),b=document.createElement(`span`),b.className=`hud-weather`,x=document.createElement(`span`),x.className=`hud-weather__icon`,x.setAttribute(`aria-hidden`,`true`),S=document.createElement(`span`),S.className=`tabular-nums`;let f=document.createElement(`span`);f.className=`hud-weather__humidity tabular-nums`,f.style.display=`inline-flex`,f.style.alignItems=`center`,f.style.gap=`2px`,f.innerHTML=Yi,C=document.createElement(`span`),f.appendChild(C),b.append(x,S,f),w=document.createElement(`span`),w.className=`hud-clock tabular-nums`,w.textContent=Gi(new Date),r.append(a,d,b,w);let p=document.createElement(`span`);p.className=`hud-divider`,p.setAttribute(`aria-hidden`,`true`),T=document.createElement(`div`),T.className=`segmented-control`,T.setAttribute(`role`,`group`),T.setAttribute(`aria-label`,`View Mode`);for(let e of zi){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn`,n.dataset.viewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),T.appendChild(n),E.set(e,n)}let m=document.createElement(`span`);m.className=`hud-divider`,m.setAttribute(`aria-hidden`,`true`);let h=document.createElement(`div`);h.className=`hud-utility-group`,D=document.createElement(`button`),D.type=`button`,D.className=`hud-icon-btn`,D.dataset.action=`toggle-time`,D.addEventListener(`click`,()=>{t.onTimeOfDayToggle()}),O=document.createElement(`button`),O.type=`button`,O.className=`hud-icon-btn`,O.dataset.action=`toggle-audio`,O.addEventListener(`click`,()=>{t.onAudioToggle()}),k=document.createElement(`button`),k.type=`button`,k.className=`hud-lang-btn`,k.dataset.action=`toggle-lang`,A=document.createElement(`span`),A.textContent=`中`;let g=document.createElement(`span`);g.textContent=`/`,g.style.opacity=`0.35`,j=document.createElement(`span`),j.textContent=`EN`,k.append(A,g,j),k.addEventListener(`click`,()=>{let t=e.getState().lang;e.setState({lang:t===`zh`?`en`:`zh`})}),M=document.createElement(`button`),M.type=`button`,M.className=`hud-drawer-toggle`,M.dataset.action=`toggle-drawer`,M.setAttribute(`aria-expanded`,`false`),M.setAttribute(`aria-controls`,`hud-controls`),M.innerHTML=ra,M.addEventListener(`click`,()=>{N(!u)}),h.append(D,O,k,M),n.append(r,p,T,m,h),i.appendChild(n)}let P=null,F=null,I=new Map,L=null,R=null,z=new Map,B=null,V=null,H=null,U=null,W=null;if(a&&typeof document<`u`){a.textContent=``,P=document.createElement(`div`),P.className=`hud-season-bar`,F=document.createElement(`div`),F.className=`season-pills`,F.setAttribute(`role`,`group`),F.setAttribute(`aria-label`,`Seasons`);for(let e of Zt){let n=document.createElement(`button`);n.type=`button`,n.className=`season-btn`,n.dataset.season=e,n.setAttribute(`aria-pressed`,`false`);let r=document.createElement(`span`);r.className=`season-btn__dot`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`span`);n.append(r,i),n.addEventListener(`click`,()=>{t.onSeasonSelect(e)}),F.appendChild(n),I.set(e,{btn:n,labelEl:i})}let n=document.createElement(`div`);n.className=`season-slider-wrap`,L=document.createElement(`input`),L.type=`range`,L.className=`season-slider`,L.min=`0`,L.max=`3.99`,L.step=`0.01`,L.value=`2.00`,L.setAttribute(`aria-label`,`Continuous season transition`),L.addEventListener(`pointerdown`,()=>{d=!0}),L.addEventListener(`pointerup`,()=>{d=!1}),L.addEventListener(`pointercancel`,()=>{d=!1}),L.addEventListener(`blur`,()=>{d=!1}),L.addEventListener(`change`,()=>{d=!1,L&&t.onSeasonSlider(Vi(Number(L.value),0,3.99))}),L.addEventListener(`input`,()=>{L&&t.onSeasonSlider(Vi(Number(L.value),0,3.99))}),n.appendChild(L);let r=document.createElement(`span`);r.className=`hud-divider`,r.setAttribute(`aria-hidden`,`true`),R=document.createElement(`div`),R.className=`room-pills`,R.setAttribute(`role`,`group`),R.setAttribute(`aria-label`,`Cabin Areas`);let i=document.createElement(`button`);i.type=`button`,i.className=`room-pill-btn`,i.dataset.room=`exterior`,i.addEventListener(`click`,()=>{t.onExitExterior(),Ui()&&N(!1)}),R.appendChild(i),z.set(`exterior`,i);for(let n of Ri){let r=document.createElement(`button`);r.type=`button`,r.className=`room-pill-btn`,r.dataset.room=n,r.addEventListener(`click`,()=>{let r=e.getState().viewMode===`interior`;t.onSelectArea(n,r),Ui()&&N(!1)}),R.appendChild(r),z.set(n,r)}P.append(F,n,r,R),a.appendChild(P),B=document.createElement(`div`),B.className=`wasd-hint`,B.setAttribute(`aria-hidden`,`true`),B.style.pointerEvents=`none`;let o=e=>{let t=document.createElement(`span`);t.className=`wasd-hint__group`;let n=document.createElement(`kbd`);n.className=`keycap`,n.textContent=e;let r=document.createElement(`span`);return t.append(n,r),B?.appendChild(t),r};V=o(`WASD`),H=o(`Drag`),U=o(`E`),W=o(`Esc`),(document.getElementById(`cabin-main`)??document.body).appendChild(B)}let G=null,K=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`telemetry-btn`,i.dataset.control=e,i.setAttribute(`aria-pressed`,`false`),i.innerHTML=`${t}<span data-role="btn-text"></span>`,i.addEventListener(`click`,n),r.set(e,i),i},ee=e=>{let t=document.createElement(`a`);t.className=`telemetry-portal-link`,t.href=e.url;let n=document.createElement(`span`);return t.appendChild(n),t.insertAdjacentHTML(`beforeend`,aa),{el:t,labelSpan:n,portal:e}},q=(n,r)=>{let i=Z[n],a=document.createElement(`section`);a.id=`telemetry-card-${n}`,a.className=`telemetry-card`,a.dataset.areaId=n,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,i.labelEn),typeof window<`u`&&window.innerWidth>=768&&(a.style.left=`${Math.max(20,window.innerWidth-360)}px`,a.style.top=`88px`);let o=document.createElement(`div`);o.className=`telemetry-card__sheet-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`header`);s.className=`telemetry-card__header`;let c=document.createElement(`div`);c.style.minWidth=`0`,c.style.flex=`1`;let u=document.createElement(`h2`);u.className=`telemetry-card__zone`,u.textContent=i.labelEn;let d=document.createElement(`p`);d.className=`telemetry-card__sub`,d.style.display=`flex`,d.style.alignItems=`center`,d.style.flexWrap=`wrap`,d.style.gap=`6px`;let m=document.createElement(`span`),h=document.createElement(`span`);h.className=`tabular-nums`,h.style.display=`inline-flex`,h.style.alignItems=`center`,h.style.padding=`2px 7px`,h.style.borderRadius=`9999px`,h.style.fontSize=`11px`,h.style.fontWeight=`500`,h.style.lineHeight=`1.2`,d.append(m,h),c.append(u,d);let g=document.createElement(`button`);g.type=`button`,g.className=`telemetry-card__close`,g.innerHTML=ia,g.addEventListener(`click`,()=>{e.setState({openCardAreaId:null})}),s.append(c,g);let _=document.createElement(`div`);_.className=`telemetry-metrics`;let v=(e,t,n,r,i,a)=>{let o=document.createElement(`div`);o.className=`telemetry-row telemetry-row--${e}`;let s=document.createElement(`div`);s.className=`telemetry-row__top`;let c=document.createElement(`div`);c.className=`telemetry-row__meta`,c.innerHTML=r;let l=document.createElement(`div`);l.className=`telemetry-row__titles`;let u=document.createElement(`h3`);u.className=`telemetry-row__title`,u.textContent=t;let d=document.createElement(`p`);d.className=`telemetry-row__subtitle`,d.textContent=n,l.append(u,d),c.appendChild(l);let f=document.createElement(`div`);f.className=`telemetry-row__reading`;let p=document.createElement(`span`);p.className=`telemetry-row__value tabular-nums`;let m=document.createElement(`span`);m.className=`telemetry-row__mood`,m.setAttribute(`aria-hidden`,`true`),f.append(p,m),s.append(c,f);let h=document.createElement(`div`);h.className=`meter-bar ${e===`temp`?`meter-bar--amber`:`meter-bar--cyan`}`,h.setAttribute(`role`,`meter`),h.setAttribute(`aria-label`,t),h.setAttribute(`aria-valuemin`,String(i)),h.setAttribute(`aria-valuemax`,String(a));let g=[];for(let e=0;e<Fi;e++){let e=document.createElement(`span`);e.className=`meter-dot`,h.appendChild(e),g.push(e)}return o.append(s,h),{row:o,valEl:p,moodEl:m,meter:h,dots:g}},y=v(`temp`,`Temperature`,`Optimally: ${i.optimalTempC[0]}–${i.optimalTempC[1]} °C`,Xi,Ii,Li),b=v(`humidity`,`Humidity`,`Optimally: ${i.optimalHumidityPct[0]}–${i.optimalHumidityPct[1]} %`,Zi,0,100);_.append(y.row,b.row);let x=null,S=null,C=null,w=null,T=null,E={areaId:n,rootEl:a,subNameEl:m,statusBadgeEl:h,closeBtn:g,tempValEl:y.valEl,tempMoodEl:y.moodEl,tempMeterEl:y.meter,tempDots:y.dots,humValEl:b.valEl,humMoodEl:b.moodEl,humMeterEl:b.meter,humDots:b.dots,sliderInput:null,sliderLabelEl:null,sliderPctEl:null,sliderProp:null,isDraggingSlider:!1,toggleButtons:new Map,portalLinks:[],ctaBtn:document.createElement(`button`),ctaLabelSpan:document.createElement(`span`),lastTempMood:null,lastHumMood:null,lastTempCount:-1,lastHumCount:-1};if(n===`living`||n===`loft`){w=n===`living`?`Prop_Main_Dimmer`:`Prop_Loft_Blinds`,T=document.createElement(`div`),T.className=`telemetry-row telemetry-row--slider`;let e=document.createElement(`div`);e.style.display=`flex`,e.style.alignItems=`center`,e.style.justifyContent=`space-between`,e.style.gap=`8px`,e.style.marginBottom=`6px`,e.style.fontSize=`var(--text-xs)`,S=document.createElement(`span`),S.style.color=`var(--text-secondary)`,S.style.fontWeight=`500`,C=document.createElement(`span`),C.className=`tabular-nums`,C.style.fontWeight=`600`,C.style.color=n===`living`?`var(--color-amber-300)`:`var(--color-cyan-300)`,e.append(S,C),x=document.createElement(`input`),x.type=`range`,x.className=`season-slider`,x.min=`0`,x.max=`100`,x.step=`1`,x.style.width=`100%`,x.style.background=n===`living`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`;let r=w;x.addEventListener(`pointerdown`,()=>{E.isDraggingSlider=!0}),x.addEventListener(`pointerup`,()=>{E.isDraggingSlider=!1}),x.addEventListener(`pointercancel`,()=>{E.isDraggingSlider=!1}),x.addEventListener(`blur`,()=>{E.isDraggingSlider=!1}),x.addEventListener(`input`,()=>{if(!x)return;let e=Vi(Number(x.value),0,100);C&&(C.textContent=`${Math.round(e)}%`),t.onSetPropValue(r,e/100)}),x.addEventListener(`change`,()=>{if(E.isDraggingSlider=!1,!x)return;let e=Vi(Number(x.value),0,100);t.onSetPropValue(r,e/100)}),T.append(e,x),E.sliderInput=x,E.sliderLabelEl=S,E.sliderPctEl=C,E.sliderProp=w}let D=document.createElement(`div`);if(D.className=`telemetry-card__actions`,n===`living`)D.append(K(`fireplace`,sa,()=>t.onTriggerProp(`Prop_Fireplace`),E.toggleButtons),K(`vinyl`,ca,()=>t.onTriggerProp(`Prop_Vinyl_Player`),E.toggleButtons));else if(n===`study`){D.append(K(`desk-lamp`,la,()=>t.onTriggerProp(`Prop_Desk_Lamp`),E.toggleButtons));for(let e of ae.Prop_Study_PC.portals){let t=ee(e);E.portalLinks.push(t),D.appendChild(t.el)}}else if(n===`loft`){D.append(K(`bedside-lamp`,la,()=>t.onTriggerProp(`Prop_Bedside_Lamp`),E.toggleButtons),K(`pill-status`,ua,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday),E.toggleButtons));for(let e of ae.Prop_Pill_Box.portals){let t=ee(e);E.portalLinks.push(t),D.appendChild(t.el)}}else if(n===`wellness`){D.append(K(`workout-log`,da,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged),E.toggleButtons));for(let e of ae.Prop_Dumbbells.portals){let t=ee(e);E.portalLinks.push(t),D.appendChild(t.el)}}else n===`deck`&&D.append(K(`patio-door`,fa,()=>t.onTriggerProp(`Prop_Patio_Door`),E.toggleButtons),K(`garden-lights`,ma,()=>t.onTriggerProp(`Prop_Garden_Lights`),E.toggleButtons),K(`sync-weather`,pa,()=>{f=Date.now()+2600,t.onSyncLiveWeather(),he(),p!==null&&typeof window<`u`&&window.clearTimeout(p),typeof window<`u`&&(p=window.setTimeout(()=>{p=null,l||he()},2650))},E.toggleButtons));return E.ctaBtn.type=`button`,E.ctaBtn.className=`telemetry-btn telemetry-portal-link--primary`,E.ctaBtn.style.flex=`1 0 100%`,E.ctaBtn.innerHTML=oa,E.ctaBtn.appendChild(E.ctaLabelSpan),E.ctaBtn.addEventListener(`click`,()=>{let r=e.getState();r.viewMode===`interior`&&r.activeAreaId===n?t.onExitExterior():t.onSelectArea(n,!0)}),D.appendChild(E.ctaBtn),a.append(o,s,_),T&&a.appendChild(T),a.appendChild(D),te(E,r),E},J=(e,t,n)=>{if(!e)return;let r=e.querySelector(`[data-role="btn-text"]`);r&&r.textContent!==t&&(r.textContent=t),e.classList.toggle(`is-active`,n),e.setAttribute(`aria-pressed`,n?`true`:`false`)},te=(e,t)=>{let{areaId:n}=e,r=Z[n],i=t.areas[n],a=t.lang===`zh`,o=r.floorLevel===1?a?`2F 閣樓`:`Level 2`:n===`deck`?a?`戶外`:`Outdoor`:a?`1F 地面`:`Level 1`,s=a?`${r.labelZh} · ${o}`:o;e.subNameEl.textContent!==s&&(e.subNameEl.textContent=s);let c=`${i.tempC.toFixed(1)}°C`,l=a?i.statusTextZh:i.statusTextEn,u=`${l.split(` · `)[0]??l} · ${Math.round(i.tempC)}°C`;e.statusBadgeEl.textContent!==u&&(e.statusBadgeEl.textContent=u);let d=n===`living`&&t.fireplaceOn||n===`deck`&&t.gardenLightsOn||n===`loft`&&t.bedsideLampOn||n===`study`&&t.deskLampOn;e.statusBadgeEl.style.background=d?`rgba(245, 158, 11, 0.14)`:`rgba(45, 212, 191, 0.12)`,e.statusBadgeEl.style.border=d?`1px solid rgba(245, 158, 11, 0.30)`:`1px solid rgba(45, 212, 191, 0.28)`,e.statusBadgeEl.style.color=d?`var(--color-amber-300)`:`var(--color-cyan-300)`,e.closeBtn.setAttribute(`aria-label`,a?`關閉資訊卡`:`Close card`),e.tempValEl.textContent!==c&&(e.tempValEl.textContent=c,e.tempMeterEl.setAttribute(`aria-valuenow`,i.tempC.toFixed(1)));let p=Ki(i.tempC,r.optimalTempC,2.5);p!==e.lastTempMood&&(e.tempMoodEl.innerHTML=Qi(p),e.lastTempMood=p);let m=qi(i.tempC,Ii,Li);if(m!==e.lastTempCount){for(let t=0;t<Fi;t++)e.tempDots[t]?.classList.toggle(`is-active`,t<m);e.lastTempCount=m}let h=`${Math.round(i.humidityPct)}%`;e.humValEl.textContent!==h&&(e.humValEl.textContent=h,e.humMeterEl.setAttribute(`aria-valuenow`,String(Math.round(i.humidityPct))));let g=Ki(i.humidityPct,r.optimalHumidityPct,10);g!==e.lastHumMood&&(e.humMoodEl.innerHTML=Qi(g),e.lastHumMood=g);let _=qi(i.humidityPct,0,100);if(_!==e.lastHumCount){for(let t=0;t<Fi;t++)e.humDots[t]?.classList.toggle(`is-active`,t<_);e.lastHumCount=_}if(e.sliderInput&&e.sliderLabelEl&&e.sliderPctEl&&e.sliderProp){let n=e.sliderProp===`Prop_Main_Dimmer`,r=n?a?`室內暖光調光`:`Warm Lights Dimmer`:a?`電動雪松百葉簾`:`Motorized Blinds`;e.sliderLabelEl.textContent!==r&&(e.sliderLabelEl.textContent=r,e.sliderInput.setAttribute(`aria-label`,r));let i=Math.round((n?t.mainLightDimmer:t.loftBlindsOpen)*100);e.isDraggingSlider||(e.sliderInput.value!==String(i)&&(e.sliderInput.value=String(i)),e.sliderPctEl.textContent=`${i}%`)}if(n===`living`)J(e.toggleButtons.get(`fireplace`),t.fireplaceOn?a?`熄滅壁爐`:`Extinguish Hearth`:a?`點燃壁爐`:`Ignite Hearth`,t.fireplaceOn),J(e.toggleButtons.get(`vinyl`),t.vinylPlaying?a?`黑膠播放中`:`Vinyl Playing`:a?`黑膠音效`:`Vinyl Soundscape`,t.vinylPlaying);else if(n===`study`)J(e.toggleButtons.get(`desk-lamp`),t.deskLampOn?a?`書檯燈：亮起`:`Desk Lamp On`:a?`開啟書檯燈`:`Desk Lamp Off`,t.deskLampOn);else if(n===`loft`)J(e.toggleButtons.get(`bedside-lamp`),t.bedsideLampOn?a?`床頭燈：亮起`:`Bedside Lamp On`:a?`開啟床頭燈`:`Bedside Lamp Off`,t.bedsideLampOn),J(e.toggleButtons.get(`pill-status`),t.pillTakenToday?a?`今日已服藥 ✓`:`Dose Taken ✓`:a?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday);else if(n===`wellness`)J(e.toggleButtons.get(`workout-log`),t.workoutSessionLogged?a?`今日已訓練 ✓`:`Workout Logged ✓`:a?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged);else if(n===`deck`){J(e.toggleButtons.get(`patio-door`),t.patioDoorOpen?a?`關上露台門`:`Close Patio Door`:a?`打開露台門`:`Open Patio Door`,t.patioDoorOpen),J(e.toggleButtons.get(`garden-lights`),t.gardenLightsOn?a?`庭園燈：亮起`:`Uplights On`:a?`點亮庭園燈`:`Uplights Off`,t.gardenLightsOn);let n=Date.now()<f;J(e.toggleButtons.get(`sync-weather`),n?a?`已同步香港天氣 ✓`:`HK Weather Synced ✓`:a?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}for(let t of e.portalLinks){let e=a?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}let v=t.viewMode===`interior`&&t.activeAreaId===n?a?`返回室外全景`:`Exit to Exterior`:a?`進入此區 · Enter Room`:`Enter Room`;e.ctaLabelSpan.textContent!==v&&(e.ctaLabelSpan.textContent=v)},Y=null,ne=null,X=null,re=null,ie=e=>{if(!s||typeof document>`u`)return;let n=e.openCardAreaId!==null&&Ui(),r=e.portalModalProp===null&&!n?e.nearbyProp:null;if(!r){Y&&(Y.remove(),Y=null,ne=null,X=null),re=null;return}Y||(Y=document.createElement(`button`),Y.type=`button`,Y.className=`prompt-pill`,Y.addEventListener(`click`,()=>{re&&t.onTriggerProp(re)}),ne=document.createElement(`span`),ne.className=`prompt-pill__key`,ne.setAttribute(`aria-hidden`,`true`),X=document.createElement(`span`),X.className=`prompt-pill__text`,Y.append(ne,X),s.appendChild(Y)),re=r;let i=Hi()?e.lang===`zh`?`點擊`:`Tap`:`E`,a=ba(r,e);ne&&ne.textContent!==i&&(ne.textContent=i),X&&X.textContent!==a&&(X.textContent=a),Y.setAttribute(`aria-label`,`[${i}] ${a}`)},oe=null,se=null,Q=null,ce=null,le=null,ue=()=>{e.getState().portalModalProp!==null&&e.setState({portalModalProp:null})},de=e=>{if(oe&&le){if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),ue();else if(e.key===`Tab`){let t=le.querySelector(`.portal-modal`);if(!t)return;let n=Array.from(t.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`));if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey?a!==r&&t.contains(a)||(e.preventDefault(),i.focus()):a!==i&&t.contains(a)||(e.preventDefault(),r.focus())}}},fe=e=>{if(!ce||!oe)return;let t=e.lang===`zh`;oe===`Prop_Pill_Box`?(ce.textContent=e.pillTakenToday?t?`今日已服藥 ✓`:`Dose Taken Today ✓`:t?`標記今日已服藥`:`Mark Dose Taken`,ce.setAttribute(`aria-pressed`,e.pillTakenToday?`true`:`false`)):oe===`Prop_Dumbbells`&&(ce.textContent=e.workoutSessionLogged?t?`今日已記錄訓練 ✓`:`Workout Logged ✓`:t?`記錄今日訓練`:`Log Workout Session`,ce.setAttribute(`aria-pressed`,e.workoutSessionLogged?`true`:`false`))},pe=n=>{if(!c||typeof document>`u`)return;let r=n.portalModalProp;if(!r){if(oe!==null){oe=null,se=null,ce=null,le=null,c.classList.remove(`is-open`),c.textContent=``,window.removeEventListener(`keydown`,de,!0);let e=Q;Q=null,e&&e.isConnected&&e.focus()}return}if(oe===r&&se===n.lang){fe(n);return}oe===null&&(Q=document.activeElement instanceof HTMLElement?document.activeElement:null,window.addEventListener(`keydown`,de,!0)),oe=r,se=n.lang,ce=null;let i=ae[r],a=Z[i.areaId],o=n.lang===`zh`;c.textContent=``,c.classList.add(`is-open`);let s=document.createElement(`div`);s.className=`portal-modal-backdrop`,s.addEventListener(`click`,e=>{e.target===s&&ue()}),le=s;let l=document.createElement(`div`);l.className=`portal-modal`,l.style.overflow=`hidden`,l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`portal-modal-title`),l.setAttribute(`aria-describedby`,`portal-modal-desc`);let u=document.createElement(`div`);u.style.maxHeight=`calc(min(86dvh, 640px) - 48px)`,u.style.overflowY=`auto`,u.style.overflowX=`hidden`,u.style.padding=`6px`,u.style.margin=`-6px`;let d=document.createElement(`header`);d.className=`portal-modal__header`;let f=document.createElement(`div`),p=document.createElement(`p`);p.className=`portal-modal__eyebrow`,p.textContent=o?`${a.labelZh} · ChillPark 應用入口`:`${a.labelEn} · ChillPark Ecosystem`;let m=document.createElement(`h2`);m.id=`portal-modal-title`,m.className=`portal-modal__title`,m.textContent=o?i.labelZh:i.labelEn,f.append(p,m);let h=document.createElement(`button`);h.type=`button`,h.className=`portal-modal__close`,h.setAttribute(`aria-label`,o?`關閉視窗`:`Close portal`),h.innerHTML=ia,h.addEventListener(`click`,ue),d.append(f,h);let g=document.createElement(`p`);g.id=`portal-modal-desc`,g.className=`portal-modal__desc`,g.textContent=r===`Prop_Study_PC`?o?`透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。`:`Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.`:r===`Prop_Pill_Box`?o?`在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。`:`Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.`:r===`Prop_Dumbbells`?o?`在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。`:`Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.`:o?i.promptZh:i.promptEn;let _=document.createElement(`div`);_.className=`portal-app-grid`;for(let e of i.portals){let t=Bi[e.id],n=document.createElement(`a`);n.className=`portal-app-card`,n.href=e.url;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.justifyContent=`space-between`,r.style.gap=`8px`;let i=document.createElement(`span`);i.className=`portal-app-card__name`,i.textContent=o?e.labelZh:e.labelEn,r.appendChild(i),r.insertAdjacentHTML(`beforeend`,aa);let a=document.createElement(`span`);a.className=`portal-app-card__meta`,a.style.lineHeight=`1.45`,a.textContent=o?t.descZh:t.descEn;let s=document.createElement(`span`);s.className=`portal-app-card__meta`,s.style.color=`var(--color-cyan-300)`,s.style.fontFamily=`var(--font-mono)`,s.textContent=o?t.badgeZh:t.badgeEn,n.append(r,a,s),_.appendChild(n)}let v=document.createElement(`div`);v.className=`portal-modal__actions`,(r===`Prop_Pill_Box`||r===`Prop_Dumbbells`)&&(ce=document.createElement(`button`),ce.type=`button`,ce.className=`portal-modal__btn`,ce.addEventListener(`click`,()=>{let n=e.getState();r===`Prop_Pill_Box`?t.onSetPropValue(`Prop_Pill_Box`,!n.pillTakenToday):t.onSetPropValue(`Prop_Dumbbells`,!n.workoutSessionLogged)}),v.appendChild(ce),fe(n));let y=document.createElement(`button`);y.type=`button`,y.className=`portal-modal__btn`,y.textContent=o?`留於小屋`:`Stay in Cabin`,y.addEventListener(`click`,ue),v.appendChild(y);let b=i.portals[0];if(b){let e=document.createElement(`a`);e.className=`portal-modal__btn portal-modal__btn--primary`,e.href=b.url,e.textContent=o?`前往 ${b.labelZh}`:`Open ${b.labelEn}`,e.insertAdjacentHTML(`beforeend`,aa),v.appendChild(e)}u.append(d,g,_,v),l.appendChild(u),s.appendChild(l),c.appendChild(s),h.focus()},me=()=>{let e=new Date;if(y){let t=Wi(e);y.textContent!==t&&(y.textContent=t)}if(w){let t=Gi(e);w.textContent!==t&&(w.textContent=t)}},he=()=>{if(l)return;let t=e.getState(),n=t.lang===`zh`;if(typeof document<`u`){let e=document.documentElement;e.dataset.season!==t.season&&(e.dataset.season=t.season),e.dataset.time!==t.timeOfDay&&(e.dataset.time=t.timeOfDay),e.dataset.lang!==t.lang&&(e.dataset.lang=t.lang);let r=n?`zh-Hant-HK`:`en`;e.lang!==r&&(e.lang=r),document.body.classList.toggle(`has-open-card`,t.openCardAreaId!==null)}let i=Sn(t.weather.weatherCode,t.weather.isDay),a=t.weather.iconKey??i.iconKey;if(x&&a!==h&&(x.innerHTML=Ji(a),h=a),S){let e=`${Math.round(t.weather.tempC)}°C`;S.textContent!==e&&(S.textContent=e)}if(C){let e=`${Math.round(t.weather.humidityPct)}%`;C.textContent!==e&&(C.textContent=e)}if(b){let e=`${n?t.weather.locationZh:t.weather.locationEn} · ${n?t.weather.conditionZh??i.labelZh:t.weather.conditionEn??i.labelEn} (${t.weather.source===`open-meteo`?n?`即時`:`Live`:n?`模擬`:`Ambient`})`;b.title!==e&&(b.title=e)}let s=t.lang!==g;for(let[e,n]of E){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),s&&(n.textContent=_a(e,t.lang,r))}if(D&&(_!==t.timeOfDay||s)){let e=t.timeOfDay===`day`;_!==t.timeOfDay&&(D.innerHTML=e?$i:ea,_=t.timeOfDay),D.classList.toggle(`is-active`,e),D.setAttribute(`aria-pressed`,e?`true`:`false`);let r=e?n?`切換為夜間模式`:`Switch to Night Mode`:n?`切換為日間模式`:`Switch to Day Mode`;D.setAttribute(`aria-label`,r),D.title=r}if(O&&(v!==t.audioEnabled||s)){v!==t.audioEnabled&&(O.innerHTML=t.audioEnabled?ta:na,v=t.audioEnabled),O.classList.toggle(`is-active`,t.audioEnabled),O.setAttribute(`aria-pressed`,t.audioEnabled?`true`:`false`);let e=t.audioEnabled?n?`靜音四季氛圍音效`:`Mute Ambient Soundscape`:n?`開啟四季氛圍音效`:`Play Ambient Soundscape`;O.setAttribute(`aria-label`,e),O.title=e}if(s&&k&&A&&j){A.style.opacity=n?`1`:`0.45`,j.style.opacity=n?`0.45`:`1`;let e=n?`切換至英文 (EN)`:`Switch to Traditional Chinese (中)`;k.setAttribute(`aria-label`,e),k.title=e}if(s&&M){let e=n?`展開四季與房間控制`:`Toggle season & room controls`;M.setAttribute(`aria-label`,e),M.title=e}for(let[e,n]of I){let i=t.season===e;n.btn.classList.toggle(`is-active`,i),n.btn.setAttribute(`aria-pressed`,i?`true`:`false`),s&&(n.labelEl.textContent=ga(e,t.lang,r))}if(L&&!d){let e=Vi(t.seasonValue,0,3.99).toFixed(2);L.value!==e&&(L.value=e),s&&L.setAttribute(`aria-label`,n?`連續四季過渡滑桿`:`Continuous 4-season transition slider`)}let c=t.openCardAreaId??t.activeAreaId,u=t.viewMode!==`interior`&&c===null;for(let[e,n]of z){let i=e===`exterior`?u:c===e;if(n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),s){let i=va(e,t.lang,r);n.textContent=ya(e,t.lang,r),n.title=i,n.setAttribute(`aria-label`,i)}}if(B){let e=t.viewMode===`interior`;B.classList.toggle(`is-visible`,e),B.setAttribute(`aria-hidden`,e?`false`:`true`),B.style.pointerEvents=e?`auto`:`none`,s&&(V&&(V.textContent=n?`移動`:`Move`),H&&(H.textContent=n?`環視`:`Look`),U&&(U.textContent=n?`互動`:`Interact`),W&&(W.textContent=n?`返回`:`Exit`))}if(s&&(T?.setAttribute(`aria-label`,n?`視角模式`:`View Mode`),F?.setAttribute(`aria-label`,n?`四季切換`:`Seasons`),R?.setAttribute(`aria-label`,n?`快速跳轉房間`:`Cabin Areas`)),g=t.lang,o&&typeof document<`u`){let e=t.openCardAreaId;e?!G||G.areaId!==e?(G&&G.rootEl.remove(),G=q(e,t),o.appendChild(G.rootEl)):te(G,t):G&&=(G.rootEl.remove(),null)}ie(t),pe(t)};typeof window<`u`&&(m=window.setInterval(me,15e3));let ge=e.subscribe(he);return me(),he(),{update:()=>{he()},dispose:()=>{l||(l=!0,ge(),m!==null&&typeof window<`u`&&(window.clearInterval(m),m=null),p!==null&&typeof window<`u`&&(window.clearTimeout(p),p=null),typeof window<`u`&&window.removeEventListener(`keydown`,de,!0),typeof document<`u`&&document.body.classList.remove(`has-open-card`),i&&(i.textContent=``),a&&(a.classList.remove(`is-open`),a.textContent=``),B&&=(B.remove(),null),o&&(o.textContent=``),s&&(s.textContent=``),c&&(c.classList.remove(`is-open`),c.textContent=``),G=null,oe=null,Q=null)}}}var Sa=`http://www.w3.org/2000/svg`,Ca=160,wa=150,Ta=2.3,Ea=`minimap-scoped-styles`,Da=0,Oa={living:{zh:`客廳`,en:`LIV`,posXZ:[-2.75,-1.65],fontSize:8.8},study:{zh:`書房`,en:`STD`,posXZ:[2.15,-1.35],fontSize:8.6},wellness:{zh:`訓練`,en:`WLN`,posXZ:[1.95,1.38],fontSize:8},loft:{zh:`閣樓`,en:`LOFT`,posXZ:[2.45,-1.35],fontSize:8.6},deck:{zh:`露台`,en:`DECK`,posXZ:[.4,3.65],fontSize:8.4}},ka={zh:`天台`,en:`TER`,posXZ:[-2.9,-1.75],fontSize:7.8},Aa=[`living`,`study`,`wellness`,`deck`],ja=[`living`,`study`,`wellness`,`loft`,`deck`];function Ma(e,t){let[n,r]=de(e,t);return[Na(n*Ca),Na(r*wa)]}function Na(e){return Math.round(e*100)/100}function Pa(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Fa(e){return e.map(([e,t])=>{let[n,r]=Ma(e,t);return`${n},${r}`}).join(` `)}function Ia(e,t){let[n,r]=Ma(e[0],e[2]),[i,a]=Ma(t[0],t[2]);return{x:String(Math.min(n,i)),y:String(Math.min(r,a)),width:String(Na(Math.abs(i-n))),height:String(Na(Math.abs(a-r)))}}function $(e,t){let n=document.createElementNS(Sa,e);if(t)for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n}function La(){if(Da+=1,typeof document>`u`||document.getElementById(Ea))return;let e=document.createElement(`style`);e.id=Ea,e.textContent=`
.minimap-shell {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.minimap-header__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.minimap-title {
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.minimap-level-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: 1px solid rgba(45, 212, 191, 0.28);
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.3;
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--ease-glass),
    border-color var(--duration-fast) var(--ease-glass),
    color var(--duration-fast) var(--ease-glass);
}

.minimap-level-badge:hover {
  background: rgba(45, 212, 191, 0.22);
  border-color: var(--color-cyan-400);
}

.minimap-level-opt {
  opacity: 0.44;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-level-opt.is-current {
  opacity: 1;
  color: var(--color-cyan-200);
}

.minimap-shell[data-level="1"] .minimap-level-badge {
  background: rgba(245, 158, 11, 0.16);
  border-color: var(--border-rim-amber);
  color: var(--color-amber-300);
}

.minimap-shell[data-level="1"] .minimap-level-opt.is-current {
  color: var(--color-amber-200);
}

.minimap-level-sep {
  opacity: 0.35;
}

.minimap-collapse-btn {
  display: none;
  position: relative;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}

.minimap-collapse-btn::after {
  content: "";
  position: absolute;
  inset: -8px;
}

.minimap-mobile-toggle {
  display: none;
  pointer-events: auto;
  position: relative;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 36px;
  padding: 0 11px;
  border-radius: var(--radius-pill);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}

.minimap-mobile-toggle::after {
  content: "";
  position: absolute;
  inset: -4px;
}

.minimap-mobile-toggle__dot {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-pill);
  background: var(--color-cyan-400);
  box-shadow: 0 0 8px rgba(45, 212, 191, 0.85);
}

.minimap-shell[data-level="1"] .minimap-mobile-toggle__dot {
  background: var(--color-amber-400);
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.85);
}

.minimap-plinth {
  fill: rgba(7, 8, 11, 0.52);
  stroke: rgba(255, 255, 255, 0.13);
  stroke-width: 0.9;
}

.minimap-grid-line {
  stroke: rgba(255, 255, 255, 0.035);
  stroke-width: 0.6;
  pointer-events: none;
}

.minimap-compass {
  fill: rgba(203, 210, 224, 0.56);
  font-family: var(--font-mono);
  font-size: 7.2px;
  font-weight: 700;
  text-anchor: middle;
  pointer-events: none;
}

.minimap-flora {
  fill: rgba(148, 163, 184, 0.06);
  stroke: rgba(255, 255, 255, 0.08);
  stroke-width: 0.5;
  pointer-events: none;
}

.minimap-footprint-bg {
  fill: rgba(11, 13, 18, 0.62);
  stroke: none;
  pointer-events: none;
}

.minimap-footprint {
  fill: none;
  stroke: rgba(255, 255, 255, 0.36);
  stroke-width: 1.3;
  pointer-events: none;
}

.minimap-furniture {
  fill: rgba(255, 255, 255, 0.045);
  stroke: rgba(255, 255, 255, 0.09);
  stroke-width: 0.55;
  pointer-events: none;
}

.minimap-room.is-lit {
  fill: rgba(245, 158, 11, 0.14);
  stroke: rgba(251, 191, 36, 0.5);
}

.minimap-room.is-lit:hover,
.minimap-room.is-lit:focus-visible {
  fill: rgba(45, 212, 191, 0.18);
  stroke: var(--color-cyan-300);
}

.minimap-room.is-active,
.minimap-room.is-lit.is-active {
  fill: rgba(45, 212, 191, 0.2);
  stroke: var(--color-cyan-400);
  stroke-width: 1.35;
}

.minimap-room:focus-visible,
.minimap-terrace:focus-visible,
.minimap-steps:focus-visible {
  outline: none;
  stroke: var(--color-cyan-300);
  stroke-width: 1.5;
}

.minimap-terrace,
.minimap-steps {
  fill: rgba(255, 255, 255, 0.035);
  stroke: rgba(255, 255, 255, 0.16);
  stroke-width: 0.85;
  cursor: pointer;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-terrace:hover,
.minimap-steps:hover {
  fill: rgba(45, 212, 191, 0.14);
  stroke: var(--color-cyan-400);
}

.minimap-terrace.is-lit,
.minimap-steps.is-lit {
  fill: rgba(245, 158, 11, 0.11);
  stroke: rgba(251, 191, 36, 0.38);
}

.minimap-terrace.is-active {
  fill: rgba(45, 212, 191, 0.18);
  stroke: var(--color-cyan-400);
}

.minimap-stair-outline {
  fill: rgba(255, 255, 255, 0.03);
  stroke: rgba(255, 255, 255, 0.24);
  stroke-width: 0.8;
  pointer-events: none;
}

.minimap-stair-tread {
  stroke: rgba(255, 255, 255, 0.22);
  stroke-width: 0.65;
  pointer-events: none;
}

.minimap-stair-arrow {
  fill: none;
  stroke: rgba(94, 234, 212, 0.65);
  stroke-width: 0.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}

.minimap-door-mask {
  stroke: #0b0d12;
  stroke-width: 2.3;
  stroke-linecap: butt;
  pointer-events: none;
}

.minimap-doorway {
  stroke: rgba(94, 234, 212, 0.72);
  stroke-width: 1.25;
  stroke-linecap: round;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-doorway.is-open {
  stroke: var(--color-amber-300);
  stroke-dasharray: 2.2 1.6;
}

.minimap-loft-hint {
  fill: none;
  stroke: rgba(255, 255, 255, 0.2);
  stroke-width: 0.8;
  stroke-dasharray: 2.4 2.2;
  pointer-events: none;
}

.minimap-room-code {
  font-family: var(--font-sans);
  font-weight: 700;
  letter-spacing: 0.02em;
  text-anchor: middle;
  dominant-baseline: central;
  fill: rgba(245, 246, 248, 0.88);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-room-code.is-highlighted {
  fill: #ffffff;
}

.minimap-level-layer {
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-level-layer.is-hidden {
  display: none;
}

.minimap-level-layer.is-underlay {
  opacity: 0.28;
}

.minimap-level-layer.is-underlay .minimap-room-code,
.minimap-level-layer.is-underlay .minimap-pip-group {
  opacity: 0;
}

.minimap-hearth-halo {
  fill: url(#minimap-ember-glow);
  opacity: 0;
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
}

.minimap-hearth-halo.is-on {
  opacity: 0.92;
  animation: minimapHearthPulse 2.2s ease-in-out infinite;
}

.minimap-hearth-dot {
  fill: rgba(148, 163, 184, 0.28);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-hearth-dot.is-on {
  fill: var(--color-amber-400);
  stroke: #fffbeb;
  stroke-width: 0.7;
}

.minimap-hub-halo {
  fill: url(#minimap-cyan-glow);
  opacity: 0.58;
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-hub-halo.is-boosted {
  opacity: 0.95;
}

.minimap-hub-dot {
  fill: var(--color-cyan-400);
  stroke: rgba(204, 251, 241, 0.9);
  stroke-width: 0.65;
  pointer-events: none;
}

.minimap-lamp-dot {
  fill: rgba(148, 163, 184, 0.22);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-lamp-dot.is-on {
  fill: var(--color-amber-300);
}

.minimap-bollard-ring {
  fill: url(#minimap-bollard-glow);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-bollard-ring.is-on {
  opacity: 0.9;
}

.minimap-bollard-dot {
  fill: rgba(148, 163, 184, 0.3);
  pointer-events: none;
  transition: fill var(--duration-base) var(--ease-glass);
}

.minimap-bollard-dot.is-on {
  fill: var(--color-amber-200);
}

.minimap-player-group {
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-glass);
}

.minimap-player-group.is-other-floor {
  opacity: 0.42;
}

.minimap-player-group.is-overview {
  opacity: 0.56;
}

.minimap-player-group.is-overview .minimap-player-cone {
  fill: url(#minimap-fov-cyan);
}

.minimap-player-group.is-overview .minimap-player-dot {
  fill: rgba(45, 212, 191, 0.88);
  stroke: rgba(255, 255, 255, 0.78);
  stroke-width: 1.1;
}

.minimap-player-group.is-overview .minimap-player-pulse {
  display: none;
}

.minimap-player-group.is-overview .minimap-player-arrow {
  fill: rgba(204, 251, 241, 0.92);
}

.minimap-player-cone {
  fill: url(#minimap-fov-amber);
}

.minimap-player-pulse {
  fill: none;
  stroke: rgba(251, 191, 36, 0.65);
  stroke-width: 0.9;
  animation: minimapPlayerPing 2.4s ease-out infinite;
}

.minimap-player-arrow {
  fill: #fffbeb;
}

.minimap-shell[data-reduced-motion="true"] .minimap-hearth-halo.is-on,
.minimap-shell[data-reduced-motion="true"] .minimap-player-pulse {
  animation: none;
}

@keyframes minimapHearthPulse {
  0%,
  100% {
    opacity: 0.68;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.16);
  }
}

@keyframes minimapPlayerPing {
  0% {
    r: 3.6;
    opacity: 0.85;
  }
  100% {
    r: 9.5;
    opacity: 0;
  }
}

@media (max-width: 767px) {
  .minimap-shell .minimap-box {
    display: none;
  }

  .minimap-shell.is-mobile-expanded .minimap-box {
    display: block;
    width: 146px;
    height: 146px;
    padding: 7px;
  }

  .minimap-shell.is-mobile-expanded .minimap-collapse-btn {
    display: inline-flex;
  }

  .minimap-shell .minimap-mobile-toggle {
    display: inline-flex;
  }

  .minimap-shell.is-mobile-expanded .minimap-mobile-toggle {
    display: none;
  }

  body.has-open-card .minimap-box,
  body.has-open-card .minimap-mobile-toggle {
    pointer-events: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .minimap-hearth-halo.is-on,
  .minimap-player-pulse {
    animation: none !important;
  }
}
`,document.head.appendChild(e)}function Ra(){Da=Math.max(0,Da-1),Da===0&&typeof document<`u`&&document.getElementById(Ea)?.remove()}function za(e){return e===`zh`?`平面雷達`:`RADAR`}function Ba(e,t){let n=Z[e];return t===`zh`?`前往 ${n.labelZh}（${n.labelEn}）`:`Jump to ${n.labelEn}`}function Va(e){let t=Z[e];return`${t.labelEn} · ${t.labelZh}`}function Ha(e,t){return t===`zh`?e===0?`切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）`:`切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）`:e===0?`Switch floorplan level (current: GF, activate for L2 Loft)`:`Switch floorplan level (current: L2 Loft, activate for GF)`}function Ua(e,t,n){let r=t===0?`GF`:`L2`;return n===`zh`?e?`收合平面雷達 (${r})`:`展開平面雷達 (${r})`:e?`Collapse cabin radar (${r})`:`Open cabin radar (${r})`}function Wa(e,t){if(typeof document>`u`)return{update(){},dispose(){}};let n=document.getElementById(`minimap-root`);if(!n)return{update(){},dispose(){}};La(),n.innerHTML=``;let r=e.getState(),i=document.createElement(`div`);i.className=`minimap-shell`,i.setAttribute(`data-level`,`0`),i.setAttribute(`data-mode`,r.viewMode),i.setAttribute(`data-reduced-motion`,String(r.reducedMotion));let a=document.createElement(`div`);a.className=`minimap-box hud-glass`,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,r.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`);let o=document.createElement(`div`);o.className=`minimap-header`;let s=document.createElement(`span`);s.className=`minimap-title`,s.textContent=za(r.lang);let c=document.createElement(`div`);c.className=`minimap-header__actions`;let l=document.createElement(`button`);l.type=`button`,l.className=`minimap-level-badge`,l.setAttribute(`aria-pressed`,`false`);let u=document.createElement(`span`);u.className=`minimap-level-opt is-current`,u.textContent=`GF`;let d=document.createElement(`span`);d.className=`minimap-level-sep`,d.setAttribute(`aria-hidden`,`true`),d.textContent=`/`;let f=document.createElement(`span`);f.className=`minimap-level-opt`,f.textContent=`L2`,l.append(u,d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`minimap-collapse-btn`,p.textContent=`×`,c.append(l,p),o.append(s,c);let m=document.createElement(`button`);m.type=`button`,m.className=`minimap-mobile-toggle hud-glass`,m.setAttribute(`aria-expanded`,`false`);let h=$(`svg`,{viewBox:`0 0 16 16`,width:14,height:14,fill:`none`,"aria-hidden":`true`});h.append($(`circle`,{cx:8,cy:8,r:6,stroke:`currentColor`,"stroke-width":1.25,opacity:.72}),$(`circle`,{cx:8,cy:8,r:2.8,stroke:`currentColor`,"stroke-width":1,opacity:.45}),$(`path`,{d:`M8 8L12.4 4.4`,stroke:`#2dd4bf`,"stroke-width":1.4,"stroke-linecap":`round`}));let g=document.createElement(`span`);g.className=`minimap-mobile-toggle__dot`,g.setAttribute(`aria-hidden`,`true`);let _=document.createElement(`span`);_.textContent=`GF`,m.append(h,g,_);let v=$(`svg`,{class:`minimap-svg`,viewBox:`-4 -4 168 158`,preserveAspectRatio:`xMidYMid meet`,role:`img`,"aria-label":r.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`}),y=$(`defs`),b=$(`linearGradient`,{id:`minimap-fov-amber`,x1:0,y1:0,x2:0,y2:26,gradientUnits:`userSpaceOnUse`});b.append($(`stop`,{offset:`0%`,"stop-color":`#fbbf24`,"stop-opacity":.5}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":.02}));let x=$(`linearGradient`,{id:`minimap-fov-cyan`,x1:0,y1:0,x2:0,y2:24,gradientUnits:`userSpaceOnUse`});x.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":.36}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":.02}));let S=$(`radialGradient`,{id:`minimap-ember-glow`,cx:`50%`,cy:`50%`,r:`50%`});S.append($(`stop`,{offset:`0%`,"stop-color":`#fffbeb`,"stop-opacity":1}),$(`stop`,{offset:`38%`,"stop-color":`#f59e0b`,"stop-opacity":.72}),$(`stop`,{offset:`100%`,"stop-color":`#f97316`,"stop-opacity":0}));let C=$(`radialGradient`,{id:`minimap-bollard-glow`,cx:`50%`,cy:`50%`,r:`50%`});C.append($(`stop`,{offset:`0%`,"stop-color":`#fde68a`,"stop-opacity":.78}),$(`stop`,{offset:`45%`,"stop-color":`#f59e0b`,"stop-opacity":.25}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":0}));let w=$(`radialGradient`,{id:`minimap-cyan-glow`,cx:`50%`,cy:`50%`,r:`50%`});w.append($(`stop`,{offset:`0%`,"stop-color":`#5eead4`,"stop-opacity":.85}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0}));let T=$(`radialGradient`,{id:`minimap-radar-wash`,cx:`50%`,cy:`50%`,r:`54%`});T.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":1}),$(`stop`,{offset:`62%`,"stop-color":`#2dd4bf`,"stop-opacity":.34}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0})),y.append(b,x,S,C,w,T),v.appendChild(y);let E=$(`g`,{class:`minimap-site-layer`}),D=ue.minimap,O=ue.architecture;E.appendChild($(`polygon`,{class:`minimap-plinth`,points:Fa(D.plinthPolygon)})),E.appendChild($(`circle`,{cx:Ca/2,cy:wa/2,r:Na(Math.max(Ca,wa)*.56),fill:`url(#minimap-radar-wash)`,opacity:.05,"pointer-events":`none`}));for(let e of[-4,0,4]){let[t]=Ma(e,0);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:t,y1:0,x2:t,y2:wa}))}for(let e of[-4,0,4]){let[,t]=Ma(0,e);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:0,y1:t,x2:Ca,y2:t}))}let k=$(`text`,{class:`minimap-compass`,x:Ca/2,y:8});k.textContent=`N`,E.appendChild(k);for(let e of O.trees){let[t,n]=Ma(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Na(e.crownRadius*5.2)}))}for(let e of O.shrubs){let[t,n]=Ma(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Na(e.radius*5.5)}))}let A=[];for(let e of O.gardenBollards){let[t,n]=Ma(e.position[0],e.position[2]),r=$(`circle`,{class:`minimap-bollard-ring`,cx:t,cy:n,r:6.2}),i=$(`circle`,{class:`minimap-bollard-dot`,cx:t,cy:n,r:1.4});E.append(r,i),A.push({ring:r,dot:i})}v.appendChild(E);let j={},M={},N=[],P=(e,n,i)=>{if(e.setAttribute(`data-area`,n),i){e.setAttribute(`tabindex`,`0`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,Ba(n,r.lang));let t=$(`title`);t.textContent=Va(n),e.appendChild(t)}let a=e=>{e.stopPropagation()},o=e=>{e.stopPropagation(),t(n,!0)},s=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),t(n,!0))};e.addEventListener(`pointerdown`,a),e.addEventListener(`click`,o),i&&e.addEventListener(`keydown`,s),N.push(()=>{e.removeEventListener(`pointerdown`,a),e.removeEventListener(`click`,o),i&&e.removeEventListener(`keydown`,s)})},F=$(`g`,{class:`minimap-level-layer`,"data-level":`0`}),I=$(`polygon`,{class:`minimap-room`,points:Fa(D.roomPolygons.deck.polygon)});P(I,`deck`,!0),j.deck=I,F.appendChild(I);let L=$(`polygon`,{class:`minimap-steps`,points:Fa(D.roomPolygons.deck.stepsPolygon)});P(L,`deck`,!1),F.appendChild(L);for(let e of O.floors.frontStoneSteps){if(e.id===`step_apron`)continue;let[t,n]=Ma(e.box.min[0],e.box.max[2]),[r]=Ma(e.box.max[0],e.box.max[2]);F.appendChild($(`line`,{x1:t,y1:n,x2:r,y2:n,stroke:`rgba(255, 255, 255, 0.16)`,"stroke-width":.65,"pointer-events":`none`}))}let R=Ia(O.floors.groundCabin.box.min,O.floors.groundCabin.box.max);F.appendChild($(`rect`,{class:`minimap-footprint-bg`,...R}));let z=$(`polygon`,{class:`minimap-room`,points:Fa(D.roomPolygons.living.polygon)});P(z,`living`,!0),j.living=z;let B=$(`polygon`,{class:`minimap-room`,points:Fa(D.roomPolygons.study.polygon)});P(B,`study`,!0),j.study=B;let V=$(`polygon`,{class:`minimap-room`,points:Fa(D.roomPolygons.wellness.polygon)});P(V,`wellness`,!0),j.wellness=V,F.append(z,B,V);for(let e of O.furnitureFootprints)e.areaId!==`loft`&&F.appendChild($(`rect`,{class:`minimap-furniture`,...Ia(e.min,e.max),rx:.7}));F.appendChild($(`rect`,{class:`minimap-footprint`,...R})),F.appendChild($(`rect`,{...Ia(O.chimney.hearthBaseBox.min,O.chimney.hearthBaseBox.max),fill:`rgba(30, 34, 44, 0.9)`,stroke:`rgba(255, 255, 255, 0.25)`,"stroke-width":.7,"pointer-events":`none`})),F.appendChild($(`polygon`,{class:`minimap-stair-outline`,points:Fa(D.stairPolygon)}));for(let e of O.stairs.treads)if(e.leg===1){let[t,n]=Ma(e.min[0],e.min[2]),[,r]=Ma(e.min[0],e.max[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:t,y2:r}))}else{let[t,n]=Ma(e.min[0],e.min[2]),[r]=Ma(e.max[0],e.min[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:r,y2:n}))}let[H,U]=Ma(-.12,.6),[,W]=Ma(-.12,-1.25);F.appendChild($(`path`,{class:`minimap-stair-arrow`,d:`M${H} ${U} L${H} ${W} M${Na(H-2.3)} ${Na(W+2.6)} L${H} ${W} L${Na(H+2.3)} ${Na(W+2.6)}`})),F.appendChild($(`polygon`,{class:`minimap-loft-hint`,points:Fa(D.roomPolygons.loft.polygon)}));let G=null,K=null;for(let e of D.doorwaySegments){if(e.floorLevel!==0)continue;let[t,n]=Ma(e.start[0],e.start[1]),[r,i]=Ma(e.end[0],e.end[1]);F.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i}));let a=$(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id});F.appendChild(a),e.id===`Door_Front_Entry`&&(G=a),e.id===`Door_Patio_Sliding`&&(K=a)}for(let e of Aa){let t=Oa[e],[n,i]=Ma(t.posXZ[0],t.posXZ[1]),a=$(`text`,{class:`minimap-room-code`,x:n,y:i,"font-size":t.fontSize});a.textContent=r.lang===`zh`?t.zh:t.en,M[e]=a,F.appendChild(a)}let ee=$(`g`,{class:`minimap-pip-group`}),q=ae.Prop_Fireplace.position,[J,te]=Ma(q[0],q[2]),Y=$(`circle`,{class:`minimap-hearth-halo`,cx:J,cy:te,r:6.5}),ne=$(`circle`,{class:`minimap-hearth-dot`,cx:J,cy:te,r:2.1}),X=ae.Prop_Vinyl_Player.position,[re,Z]=Ma(X[0],X[2]),ie=$(`circle`,{class:`minimap-lamp-dot`,cx:re,cy:Z,r:1.5}),oe=ae.Prop_Study_PC.position,[se,Q]=Ma(oe[0],oe[2]),ce=$(`circle`,{class:`minimap-hub-halo`,cx:se,cy:Q,r:4.8}),le=$(`circle`,{class:`minimap-hub-dot`,cx:se,cy:Q,r:1.8}),fe=ae.Prop_Desk_Lamp.position,[pe,me]=Ma(fe[0],fe[2]),he=$(`circle`,{class:`minimap-lamp-dot`,cx:pe,cy:me,r:1.5}),[ge,_e]=Ma(3.55,1.35),ve=$(`circle`,{class:`minimap-hub-halo`,cx:ge,cy:_e,r:4.6}),ye=$(`circle`,{class:`minimap-hub-dot`,cx:ge,cy:_e,r:1.75}),be=ae.Prop_Weather_Station.position,[xe,Se]=Ma(be[0],be[2]),Ce=$(`circle`,{class:`minimap-hub-dot`,cx:xe,cy:Se,r:1.6});ee.append(Y,ne,ie,ce,le,he,ve,ye,Ce),F.appendChild(ee);let we=$(`g`,{class:`minimap-level-layer is-hidden`,"data-level":`1`}),Te=$(`polygon`,{class:`minimap-terrace`,points:Fa(D.roomPolygons.loft.terracePolygon)});P(Te,`loft`,!1),we.appendChild(Te),we.appendChild($(`rect`,{class:`minimap-furniture`,...Ia(O.floors.upperRoofTerrace.planterBox.min,O.floors.upperRoofTerrace.planterBox.max)}));let Ee=$(`polygon`,{class:`minimap-room`,points:Fa(D.roomPolygons.loft.polygon)});P(Ee,`loft`,!0),j.loft=Ee,we.appendChild(Ee);for(let e of O.furnitureFootprints)e.areaId===`loft`&&we.appendChild($(`rect`,{class:`minimap-furniture`,...Ia(e.min,e.max),rx:.7}));we.appendChild($(`rect`,{...Ia(O.floors.loftMezzanine.stairwellCutout.min,O.floors.loftMezzanine.stairwellCutout.max),fill:`rgba(7, 8, 11, 0.72)`,stroke:`rgba(94, 234, 212, 0.42)`,"stroke-width":.8,"stroke-dasharray":`2 1.6`,"pointer-events":`none`}));for(let e of D.doorwaySegments){if(e.floorLevel!==1)continue;let[t,n]=Ma(e.start[0],e.start[1]),[r,i]=Ma(e.end[0],e.end[1]);we.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i})),we.appendChild($(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id}))}let[De,Oe]=Ma(ka.posXZ[0],ka.posXZ[1]),ke=$(`text`,{class:`minimap-room-code`,x:De,y:Oe,"font-size":ka.fontSize});ke.textContent=r.lang===`zh`?ka.zh:ka.en,we.appendChild(ke);let Ae=Oa.loft,[je,Me]=Ma(Ae.posXZ[0],Ae.posXZ[1]),Ne=$(`text`,{class:`minimap-room-code`,x:je,y:Me,"font-size":Ae.fontSize});Ne.textContent=r.lang===`zh`?Ae.zh:Ae.en,M.loft=Ne,we.appendChild(Ne);let Pe=$(`g`,{class:`minimap-pip-group`}),Fe=ae.Prop_Pill_Box.position,[Ie,Le]=Ma(Fe[0],Fe[2]),Re=$(`circle`,{class:`minimap-hub-halo`,cx:Ie,cy:Le,r:4.8}),ze=$(`circle`,{class:`minimap-hub-dot`,cx:Ie,cy:Le,r:1.8}),Be=ae.Prop_Bedside_Lamp.position,[Ve,He]=Ma(Be[0],Be[2]),Ue=$(`circle`,{class:`minimap-lamp-dot`,cx:Ve,cy:He,r:1.6});Pe.append(Re,ze,Ue),we.appendChild(Pe);let We=$(`g`,{class:`minimap-player-group is-overview`}),Ge=$(`path`,{class:`minimap-player-cone`,d:`M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z`}),Ke=$(`circle`,{class:`minimap-player-pulse`,cx:0,cy:0,r:6}),qe=$(`circle`,{class:`minimap-player-dot`,cx:0,cy:0,r:3.3}),Je=$(`polygon`,{class:`minimap-player-arrow`,points:`0,5.6 -2,2.4 2,2.4`});We.append(Ge,Ke,qe,Je),v.append(F,we,We),a.append(o,v),i.append(a,m),n.appendChild(i);let Ye=+(r.playerPos[1]>=Ta||r.activeAreaId===`loft`||r.openCardAreaId===`loft`),Xe=!1,Ze=r.playerPos[1]>=Ta,Qe=r.openCardAreaId??r.activeAreaId,$e=r.viewMode,et=``,tt=``,nt=null,rt=null,it=``,at=``,ot=(e,t)=>{let[n,r]=de(e.playerPos[0],e.playerPos[2]),i=`translate(${Math.round(Pa(n,.02,.98)*Ca*10)/10} ${Math.round(Pa(r,.02,.98)*wa*10)/10}) rotate(${Number.isFinite(e.playerYaw)?Math.round(-e.playerYaw*180/Math.PI*10)/10:0})`;i!==et&&(et=i,We.setAttribute(`transform`,i));let a=+(e.playerPos[1]>=Ta),o=e.viewMode!==`interior`,s=!o&&a!==t,c=`${+!!o}:${+!!s}`;c!==tt&&(tt=c,We.classList.toggle(`is-overview`,o),We.classList.toggle(`is-other-floor`,s))},st=(e,t)=>{i.setAttribute(`data-level`,String(e)),l.setAttribute(`aria-pressed`,String(e===1)),l.setAttribute(`aria-label`,Ha(e,t)),u.classList.toggle(`is-current`,e===0),f.classList.toggle(`is-current`,e===1),_.textContent=e===0?`GF`:`L2`,e===0?(F.classList.remove(`is-underlay`),we.classList.add(`is-hidden`),j.loft.setAttribute(`tabindex`,`-1`),j.study.setAttribute(`tabindex`,`0`)):(F.classList.add(`is-underlay`),we.classList.remove(`is-hidden`),j.loft.setAttribute(`tabindex`,`0`),j.study.setAttribute(`tabindex`,`-1`))},ct=()=>{let t=e.getState(),n=t.playerPos[1]>=Ta;n!==Ze&&(Ze=n,Ye=+!!n);let r=t.openCardAreaId??t.activeAreaId;if(r!==Qe&&(Qe=r,r===`loft`?Ye=1:r!==null&&!n&&(Ye=0)),t.viewMode!==$e&&($e=t.viewMode,i.setAttribute(`data-mode`,t.viewMode),t.viewMode===`interior`&&(Ye=n||r===`loft`?1:0)),ot(t,Ye),t.lang!==nt||Ye!==rt){nt=t.lang,rt=Ye,s.textContent=za(t.lang),a.setAttribute(`aria-label`,t.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`),v.setAttribute(`aria-label`,t.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`),p.setAttribute(`aria-label`,t.lang===`zh`?`收合平面雷達`:`Collapse floorplan radar`);for(let e of ja){let n=Oa[e];M[e].textContent=t.lang===`zh`?n.zh:n.en,j[e].setAttribute(`aria-label`,Ba(e,t.lang))}ke.textContent=t.lang===`zh`?ka.zh:ka.en,Te.setAttribute(`aria-label`,Ba(`loft`,t.lang)),L.setAttribute(`aria-label`,Ba(`deck`,t.lang)),st(Ye,t.lang)}let o=`${+!!Xe}:${Ye}:${t.lang}`;o!==at&&(at=o,i.classList.toggle(`is-mobile-expanded`,Xe),m.setAttribute(`aria-expanded`,String(Xe)),m.setAttribute(`aria-label`,Ua(Xe,Ye,t.lang)));let c=t.openCardAreaId??t.activeAreaId,l=[c??``,+!!t.areas.living.lightOn,+!!t.areas.study.lightOn,+!!t.areas.wellness.lightOn,+!!t.areas.loft.lightOn,+!!t.areas.deck.lightOn,+!!t.fireplaceOn,+!!t.vinylPlaying,+!!t.deskLampOn,+!!t.bedsideLampOn,+!!t.gardenLightsOn,+!!t.frontDoorOpen,+!!t.patioDoorOpen,+!!t.workoutSessionLogged,+!!t.pillTakenToday,t.portalModalProp??``,+!!t.reducedMotion].join(`|`);if(l!==it){it=l,i.setAttribute(`data-reduced-motion`,String(t.reducedMotion));for(let e of ja){let n=c===e,r=t.areas[e].lightOn,i=j[e];i.classList.toggle(`is-active`,n),i.classList.toggle(`is-lit`,r),M[e].classList.toggle(`is-highlighted`,n||r)}L.classList.toggle(`is-lit`,t.gardenLightsOn),Te.classList.toggle(`is-lit`,t.areas.loft.lightOn),Te.classList.toggle(`is-active`,c===`loft`),ke.classList.toggle(`is-highlighted`,c===`loft`||t.areas.loft.lightOn),Y.classList.toggle(`is-on`,t.fireplaceOn),ne.classList.toggle(`is-on`,t.fireplaceOn),ie.classList.toggle(`is-on`,t.vinylPlaying),he.classList.toggle(`is-on`,t.deskLampOn),ce.classList.toggle(`is-boosted`,t.portalModalProp===`Prop_Study_PC`||c===`study`),ve.classList.toggle(`is-boosted`,t.workoutSessionLogged||t.portalModalProp===`Prop_Dumbbells`||c===`wellness`),Ue.classList.toggle(`is-on`,t.bedsideLampOn),Re.classList.toggle(`is-boosted`,t.pillTakenToday||t.portalModalProp===`Prop_Pill_Box`||c===`loft`);for(let{ring:e,dot:n}of A)e.classList.toggle(`is-on`,t.gardenLightsOn),n.classList.toggle(`is-on`,t.gardenLightsOn);G?.classList.toggle(`is-open`,t.frontDoorOpen),K?.classList.toggle(`is-open`,t.patioDoorOpen)}},lt=e=>{e.stopPropagation(),Ye=+(Ye===0),rt=null,ct()},ut=e=>{e.stopPropagation()};l.addEventListener(`pointerdown`,ut),l.addEventListener(`click`,lt),N.push(()=>{l.removeEventListener(`pointerdown`,ut),l.removeEventListener(`click`,lt)});let dt=e=>{e.stopPropagation(),Xe=!Xe,ct()},ft=e=>{e.stopPropagation(),Xe=!1,ct()},pt=e=>{e.stopPropagation()};m.addEventListener(`pointerdown`,pt),m.addEventListener(`click`,dt),p.addEventListener(`pointerdown`,pt),p.addEventListener(`click`,ft),N.push(()=>{m.removeEventListener(`pointerdown`,pt),m.removeEventListener(`click`,dt),p.removeEventListener(`pointerdown`,pt),p.removeEventListener(`click`,ft)});let mt=e.subscribe(()=>{ct()});return ct(),{update(){ct()},dispose(){mt();for(let e of N)e();n.innerHTML=``,Ra()}}}var Ga={"app.title":{zh:`Nordic Cabin · /home`,en:`Nordic Cabin · /home`},"app.subtitle":{zh:`四季互動北歐木屋`,en:`4-Season Interactive Sanctuary`},"preloader.ariaLabel":{zh:`正在載入 3D 北歐木屋場景`,en:`Loading 3D cabin diorama`},"preloader.preparing":{zh:`正在準備四季北歐木屋…`,en:`Preparing 4-season Nordic cabin…`},"preloader.loadingModel":{zh:`正在載入 3D 木屋模型與光影貼圖…`,en:`Loading 3D cabin & lightmaps…`},"preloader.compilingShaders":{zh:`正在編譯四季材質與著色器…`,en:`Compiling seasonal shaders…`},"preloader.ready":{zh:`已就緒，正在進入木屋空間…`,en:`Ready — entering cabin sanctuary…`},"fallback.webglUnavailable":{zh:`此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。`,en:`3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.`},"fallback.webglContextLost":{zh:`3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。`,en:`3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.`},"fallback.webglRestored":{zh:`3D 畫面已恢復正常`,en:`3D graphics context restored`},"skipLinks.ariaLabel":{zh:`快速連結與跳至 3D 導覽`,en:`Quick Links and Skip 3D`},"skipLinks.title":{zh:`快速連結`,en:`Quick Links`},"skipLinks.skipTo3d":{zh:`跳至 3D 木屋`,en:`Skip to 3D Cabin`},"skipLinks.chillpark":{zh:`ChillPark`,en:`ChillPark`},"skipLinks.onetake":{zh:`1TakePass`,en:`1TakePass`},"skipLinks.workout":{zh:`Workout`,en:`Workout`},"skipLinks.pillsreminder":{zh:`PillsReminder`,en:`PillsReminder`},"skipLinks.support":{zh:`支援`,en:`Support`},"hud.canvasAria":{zh:`互動四季現代北歐木屋 3D 場景`,en:`Interactive 4-Season Modern Nordic Cabin`},"hud.viewMode.isometric":{zh:`微縮全景`,en:`Diorama`},"hud.viewMode.cutaway":{zh:`屋頂剖面`,en:`Cutaway`},"hud.viewMode.interior":{zh:`走入木屋`,en:`Enter Cabin`},"hud.viewMode.tooltip":{zh:`切換視角模式 (V)`,en:`Cycle View Mode (V)`},"hud.time.day":{zh:`日間`,en:`Day`},"hud.time.night":{zh:`夜間`,en:`Night`},"hud.time.toggle":{zh:`切換日夜光影`,en:`Toggle Day / Night`},"hud.audio.on":{zh:`四季音效：開`,en:`Soundscape: On`},"hud.audio.off":{zh:`四季音效：關`,en:`Soundscape: Off`},"hud.audio.toggle":{zh:`切換四季音效`,en:`Toggle Cabin Soundscape`},"hud.audio.tooltip":{zh:`切換四季音效 (M)`,en:`Toggle Cabin Soundscape (M)`},"hud.lang.button":{zh:`EN`,en:`繁中`},"hud.lang.switch":{zh:`中 / EN`,en:`中 / EN`},"hud.lang.tooltip":{zh:`切換語言：繁體中文 / English`,en:`Switch Language: English / 繁體中文`},"hud.drawer.open":{zh:`季節與房間`,en:`Seasons & Rooms`},"hud.drawer.close":{zh:`收起面板`,en:`Close Panel`},"hud.weather.liveHk":{zh:`香港即時天氣`,en:`Live HK Weather`},"hud.weather.sync":{zh:`同步香港即時天氣`,en:`Sync Live HK Weather`},"hud.weather.fallback":{zh:`微氣候模擬`,en:`Ambient Preset`},"season.spring":{zh:`春`,en:`Spring`},"season.summer":{zh:`夏`,en:`Summer`},"season.autumn":{zh:`秋`,en:`Autumn`},"season.winter":{zh:`冬`,en:`Winter`},"season.springFull":{zh:`春 · 櫻花微雨`,en:`Spring · Cherry Blossom`},"season.summerFull":{zh:`夏 · 螢火夏夜`,en:`Summer · Firefly Night`},"season.autumnFull":{zh:`秋 · 楓葉暖爐`,en:`Autumn · Maple Hearth`},"season.winterFull":{zh:`冬 · 雪夜微光`,en:`Winter · Nordic Snow`},"season.sliderLabel":{zh:`季節過渡`,en:`Season Morph`},"season.sliderAria":{zh:`連續四季過渡滑桿`,en:`Continuous 4-Season Morph Slider`},"area.exterior":{zh:`室外全景`,en:`Exterior`},"area.living":{zh:`客廳壁爐`,en:`Living & Hearth`},"area.study":{zh:`書房工作站`,en:`Study & Workbench`},"area.loft":{zh:`閣樓睡房`,en:`Loft Bedroom`},"area.wellness":{zh:`訓練角落`,en:`Wellness Corner`},"area.deck":{zh:`戶外露台庭園`,en:`Deck & Garden`},"area.enterRoom":{zh:`進入此區`,en:`Enter Room`},"area.enter.living":{zh:`進入客廳`,en:`Enter Living Room`},"area.enter.study":{zh:`進入書房`,en:`Enter Study`},"area.enter.loft":{zh:`前往閣樓`,en:`Go to Loft`},"area.enter.wellness":{zh:`進入訓練角落`,en:`Enter Wellness Corner`},"area.enter.deck":{zh:`步出露台`,en:`Step onto Deck`},"area.closeCard":{zh:`關閉資訊卡`,en:`Close telemetry card`},"telemetry.temperature":{zh:`Temperature`,en:`Temperature`},"telemetry.humidity":{zh:`Humidity`,en:`Humidity`},"telemetry.optimalTempRange":{zh:`Optimally: 20–24 °C`,en:`Optimally: 20–24 °C`},"telemetry.optimalHumidityRange":{zh:`Optimally: 40–60 %`,en:`Optimally: 40–60 %`},"telemetry.optimalPrefix":{zh:`Optimally:`,en:`Optimally:`},"controls.dimmer":{zh:`室內暖光亮度`,en:`Warm Light Dimmer`},"controls.blinds":{zh:`百葉窗開合度`,en:`Cedar Blinds`},"controls.wasd":{zh:`移動`,en:`Move`},"controls.drag":{zh:`拖曳環視`,en:`Drag Look`},"controls.interact":{zh:`互動`,en:`Interact`},"controls.tap":{zh:`點按互動`,en:`Tap`},"controls.escape":{zh:`返回全景`,en:`Overview`},"controls.wasdSummary":{zh:`WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · M 音效 · Esc 返回`,en:`WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · M Audio · Esc Exit`},"minimap.title":{zh:`木屋平面圖`,en:`Floorplan`},"minimap.levelGf":{zh:`GF 地面層`,en:`GF`},"minimap.levelL2":{zh:`L2 閣樓`,en:`L2`},"minimap.toggleLevel":{zh:`切換樓層視圖 (GF / L2)`,en:`Switch Floor Level (GF / L2)`},"prop.frontDoor.name":{zh:`正門玄關木門`,en:`Front Entry Door`},"prop.frontDoor.open":{zh:`打開正門`,en:`Open Front Door`},"prop.frontDoor.close":{zh:`關上正門`,en:`Close Front Door`},"prop.patioDoor.name":{zh:`露台落地玻璃趟門`,en:`Sliding Patio Door`},"prop.patioDoor.open":{zh:`拉開露台趟門`,en:`Slide Patio Door Open`},"prop.patioDoor.close":{zh:`關上露台趟門`,en:`Close Patio Door`},"prop.fireplace.name":{zh:`玄武岩壁爐`,en:`Basalt Hearth Fireplace`},"prop.fireplace.ignite":{zh:`點燃壁爐`,en:`Ignite Fireplace`},"prop.fireplace.extinguish":{zh:`熄滅壁爐`,en:`Extinguish Fireplace`},"prop.mainDimmer.name":{zh:`主燈調光掣`,en:`Main Lighting Dimmer`},"prop.mainDimmer.cycle":{zh:`切換室內暖光亮度`,en:`Cycle Warm Lighting Mood`},"prop.mainDimmer.brighten":{zh:`調亮室內暖光`,en:`Brighten Warm Lights`},"prop.vinylPlayer.name":{zh:`黑膠唱盤音效`,en:`Vinyl Soundscape Turntable`},"prop.vinylPlayer.toggle":{zh:`切換四季音效`,en:`Toggle Seasonal Soundscape`},"prop.vinylPlayer.play":{zh:`切換四季音效`,en:`Play Seasonal Soundscape`},"prop.vinylPlayer.pause":{zh:`暫停四季音效`,en:`Pause Seasonal Soundscape`},"prop.studyPc.name":{zh:`雙螢幕工作站`,en:`Dual-Monitor Workstation`},"prop.studyPc.open":{zh:`打開書房工作站`,en:`Open Study Workstation`},"prop.deskLamp.name":{zh:`建築師書檯燈`,en:`Architect Task Lamp`},"prop.deskLamp.on":{zh:`開啟書檯燈`,en:`Turn On Desk Lamp`},"prop.deskLamp.off":{zh:`關掉書檯燈`,en:`Turn Off Desk Lamp`},"prop.loftBlinds.name":{zh:`電動雪松木百葉窗`,en:`Motorized Cedar Blinds`},"prop.loftBlinds.open":{zh:`展開百葉窗`,en:`Open Cedar Blinds`},"prop.loftBlinds.close":{zh:`合上百葉窗`,en:`Close Cedar Blinds`},"prop.bedsideLamp.name":{zh:`暖光球形床頭燈`,en:`Warm Globe Bedside Lamp`},"prop.bedsideLamp.on":{zh:`開啟床頭燈`,en:`Turn On Bedside Lamp`},"prop.bedsideLamp.off":{zh:`關掉床頭燈`,en:`Turn Off Bedside Lamp`},"prop.pillBox.name":{zh:`智能食藥盒`,en:`Smart Pill Organizer`},"prop.pillBox.open":{zh:`打開四日食藥表`,en:`Open PillsReminder`},"prop.pillBox.markTaken":{zh:`標記今日已服藥`,en:`Mark Dose Taken Today`},"prop.pillBox.taken":{zh:`今日已服藥 ✓`,en:`Dose Logged Today ✓`},"prop.dumbbells.name":{zh:`啞鈴訓練架`,en:`Steel Dumbbell Rack`},"prop.dumbbells.open":{zh:`打開健身訓練計時`,en:`Open Workout Timer`},"prop.dumbbells.log":{zh:`紀錄今日訓練`,en:`Log Today’s Workout`},"prop.dumbbells.logged":{zh:`今日已訓練 ✓`,en:`Workout Logged ✓`},"prop.gardenLights.name":{zh:`庭園矮柱燈光`,en:`Garden Bollard Uplights`},"prop.gardenLights.on":{zh:`開啟庭園矮燈`,en:`Turn On Garden Uplights`},"prop.gardenLights.off":{zh:`關掉庭園矮燈`,en:`Turn Off Garden Uplights`},"prop.weatherStation.name":{zh:`戶外氣象站`,en:`Nordic Weather Station`},"prop.weatherStation.inspect":{zh:`查看香港即時天氣`,en:`Inspect Live HK Weather`},"portal.eyebrow":{zh:`CHILLPARK 生態傳送門`,en:`CHILLPARK ECOSYSTEM PORTAL`},"portal.close":{zh:`關閉視窗`,en:`Close dialog`},"portal.backToCabin":{zh:`返回木屋`,en:`Back to Cabin`},"portal.launchApp":{zh:`立即前往`,en:`Launch App`},"portal.study.title":{zh:`打開書房工作站`,en:`Study Dual-Screen Workstation`},"portal.study.desc":{zh:`從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。`,en:`Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.`},"portal.chillpark.name":{zh:`ChillPark`,en:`ChillPark`},"portal.chillpark.desc":{zh:`香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。`,en:`Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.`},"portal.onetake.name":{zh:`1TakePass`,en:`1TakePass`},"portal.onetake.desc":{zh:`香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。`,en:`Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.`},"portal.pills.title":{zh:`閣樓智能食藥盒`,en:`Loft Smart Pill Organizer`},"portal.pills.name":{zh:`PillsReminder · 四日食藥表`,en:`PillsReminder`},"portal.pills.desc":{zh:`即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。`,en:`Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.`},"portal.workout.title":{zh:`訓練角落啞鈴架`,en:`Wellness Dumbbell Rack`},"portal.workout.name":{zh:`Workout · 60 分鐘訓練計時器`,en:`Workout Timer`},"portal.workout.desc":{zh:`紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。`,en:`Log today’s training session or launch the 60-minute Workout interval training timer.`}};function Ka(e,t){let n=Ga[e];return n?n[t]??n.en:String(e)}var qa={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Ja=[`isometric`,`cutaway`,`interior`],Ya=60,Xa=38,Za=768,Qa=.05,$a=250,eo=20,to=18,no=90;function ro(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function io(e,t=typeof window<`u`?window.devicePixelRatio:1){return Math.max(1,Math.min(Number.isFinite(t)&&t>0?t:1,e?1.5:2))}function ao(e){let t=[Math.round(e*100)/100];for(let e of[1.25,1])t[t.length-1]-e>=.05&&t.push(e);return t[t.length-1]>1&&t.push(1),t}function oo(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function so(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function co(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function lo(e,t){let{preloader:n,progressBar:r,statusEl:i}=so(),a=ro(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function uo(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=so();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),co(!0)}function fo(e,t){if(typeof document>`u`)return;let n=t??oo(),{preloader:r,fallbackCopy:i}=so(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=Ka(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}co(!1)}function po(e=!0){if(typeof document>`u`)return;let{preloader:t}=so(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),co(!0)}function mo(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function ho(e){let{store:t,mobileBreakpointPx:n=Za,fpsThreshold:r=Xa,enablePostBypassFallback:i=!0}=e,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},x=b(),S=ao(io(x)),C=0,w=S[0],T=!1,E=new Float64Array(Ya),D=0,O=0,k=0,A=eo,j=0,M=(e=to)=>{E.fill(0),D=0,O=0,k=0,A=e},N=()=>O===0||k<=0?60:O*1e3/k,P=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=b(),i=io(r);(r!==x||Math.abs(i-S[0])>.02)&&(x=r,S=ao(i),C=Math.min(C,S.length-1),w=S[C],c?.setQuality(x)),o&&(o.setPixelRatio(w),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,w)},F=e=>{A>0?--A:e>$a||(O===Ya?k-=E[D]:O+=1,E[D]=e,k+=e,D=(D+1)%Ya,j>0?--j:O<Ya||N()>=r||(C<S.length-1?(C+=1,w=S[C],P(),M(to),j=no):i&&s&&!s.isBypassed()&&(s.setBypass(!0),c?.setQuality(!0),M(to),j=no)))},I=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},L=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),R=e=>{if(_=null,!L())return;let t=v===null?1e3/60:Math.max(.1,e-v);v=e;let n=Math.min(t/1e3,Qa);y+=n,F(t),l?.(n,y),L()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(R))},z=()=>{L()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(R))},B=null,V=n=>{n.preventDefault(),m=!0,I();let r=t.getState().lang;fo(Ka(`fallback.webglContextLost`,r),r),e.onContextLost?.()},H=()=>{m=!1,po(h),M(to),P(),e.onContextRestored?.(),z()},U=e=>{B!==e&&(B&&(B.removeEventListener(`webglcontextlost`,V),B.removeEventListener(`webglcontextrestored`,H)),B=e,B&&(B.addEventListener(`webglcontextlost`,V,!1),B.addEventListener(`webglcontextrestored`,H,!1),B.hasAttribute(`tabindex`)||B.setAttribute(`tabindex`,`-1`)))};U(a);let W=()=>{typeof document<`u`&&(document.hidden?I():(v=null,M(to),z()))},G=()=>{I()},K=()=>{v=null,M(to),z()},ee=()=>{d||T||(T=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{T=!1,P()}):(T=!1,P()))},q=null;typeof ResizeObserver==`function`&&a&&(q=new ResizeObserver(ee),q.observe(a));let J=null,te=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{J=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==J.matches&&t.setState({reducedMotion:J.matches}),typeof J.addEventListener==`function`?J.addEventListener(`change`,te):typeof J.addListener==`function`&&J.addListener(te)}catch{J=null}let Y=typeof document<`u`?document.getElementById(`skip-links-nav`):null,ne=Y?.querySelector(`.skip-links-nav__title`)??null,X=Y?.querySelector(`.skip-links-nav__list`)??null,re=null,Z=null,ie=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},ae=e=>{if(!Y)return;let t=e??!Y.classList.contains(`is-open`);Y.classList.toggle(`is-open`,t),t&&Y.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},oe=e=>{e.preventDefault(),Y?.classList.remove(`is-open`),ie()};if(X){let e=X.querySelector(`[data-skip-to-3d]`);e?Z=e:typeof document<`u`&&(re=document.createElement(`li`),Z=document.createElement(`a`),Z.className=`skip-links-nav__link`,Z.href=`#cabin-canvas`,Z.setAttribute(`data-skip-to-3d`,`true`),Z.hidden=m,re.hidden=m,re.appendChild(Z),X.insertBefore(re,X.firstChild)),Z?.addEventListener(`click`,oe)}let se=e=>{e.key===`Escape`&&(Y?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),ie())},Q=e=>{if(!Y)return;let t=e.relatedTarget;t&&Y.contains(t)||Y.classList.remove(`is-open`)};Y?.addEventListener(`keydown`,se),Y?.addEventListener(`focusout`,Q);let ce=()=>{if(typeof document>`u`)return;let e=t.getState(),n=document.documentElement;if(n.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,n.dataset.lang=e.lang,n.dataset.season=e.season,n.dataset.time=e.timeOfDay,document.body?.classList.toggle(`has-open-card`,e.openCardAreaId!==null),(a??document.getElementById(`cabin-canvas`))?.setAttribute(`aria-label`,Ka(`hud.canvasAria`,e.lang)),Y){Y.setAttribute(`aria-label`,Ka(`skipLinks.ariaLabel`,e.lang)),ne&&(ne.textContent=Ka(`skipLinks.title`,e.lang)),Z&&(Z.textContent=Ka(`skipLinks.skipTo3d`,e.lang));let t=Y.querySelector(`a[href="/support/"]`);t&&(t.textContent=Ka(`skipLinks.support`,e.lang))}let{preloader:r,statusEl:i,fallbackCopy:o}=so();r&&r.setAttribute(`aria-label`,Ka(`preloader.ariaLabel`,e.lang)),i&&!g&&!h&&(i.textContent=Ka(`preloader.preparing`,e.lang)),o&&(m||document.body?.classList.contains(`webgl-fallback`))&&(o.textContent=Ka(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))};ce();let le=t.subscribe(ce),ue=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(Y?.classList.contains(`is-open`)){Y.classList.remove(`is-open`),ie(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&ie(),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):ie()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||mo(n.target))return;let o=qa[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Ja[(Ja.indexOf(r.viewMode)+1)%Ja.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,W),typeof window<`u`&&(window.addEventListener(`pagehide`,G),window.addEventListener(`pageshow`,K),window.addEventListener(`resize`,ee,{passive:!0}),window.visualViewport?.addEventListener(`resize`,ee,{passive:!0}),window.addEventListener(`keydown`,ue));let de=e=>{d||(e.canvas!==void 0&&(a=e.canvas,U(a),q&&a&&(q.disconnect(),q.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),c?.setQuality(x),P())},fe=e=>{d||(e&&(l=e),f=!0,p=!1,P(),z())};return o&&(c?.setQuality(x),P()),l&&e.autoStart!==!1&&fe(),{attachRenderTargets:de,start:fe,stop:()=>{f=!1,p=!1,I()},pause:()=>{p=!0,I()},resume:()=>{d||(p=!1,M(to),z())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),lo(e,t)},revealCanvas:()=>{h=!0,uo(a)},showWebGLFallback:e=>{fo(e,t.getState().lang)},hideWebGLFallback:()=>{po(h)},toggleSkipLinks:ae,updateSize:P,getCurrentDpr:()=>w,getAverageFps:N,isMobileViewport:()=>x,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,I(),le(),U(null),q?.disconnect(),q=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,W),typeof window<`u`&&(window.removeEventListener(`pagehide`,G),window.removeEventListener(`pageshow`,K),window.removeEventListener(`resize`,ee),window.visualViewport?.removeEventListener(`resize`,ee),window.removeEventListener(`keydown`,ue)),J&&=(typeof J.removeEventListener==`function`?J.removeEventListener(`change`,te):typeof J.removeListener==`function`&&J.removeListener(te),null),Y?.removeEventListener(`keydown`,se),Y?.removeEventListener(`focusout`,Q),Z?.removeEventListener(`click`,oe),re?.remove())}}}function go(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function _o(e,t){return Object.prototype.hasOwnProperty.call(Ga,e)?Ka(e,t):e}function vo(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new V({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=T,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var yo=!1;async function bo(){if(typeof document>`u`||typeof window>`u`)return null;if(yo)return window.__cabinApp??null;yo=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return fo(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=bn(),n=kn(t),r=Yn(),i=null,a=null,o=e=>{t.setState({audioEnabled:e,vinylPlaying:e}),r.setEnabled(e)},s=e=>{i?i.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},c=ho({store:t,canvas:e,autoStart:!1,onFocusArea:e=>{t.getState().viewMode===`interior`?(i?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),i?.flyToArea(e,!1))},onSetViewMode:s,onToggleAudio:o,onContextRestored:()=>{a?.setQuality(c.isMobileViewport())}}),l;try{l=vo(e)}catch{return n(),r.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),c.showWebGLFallback(Ka(`fallback.webglUnavailable`,t.getState().lang)),null}let u=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),d=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720));l.setPixelRatio(c.getCurrentDpr()),l.setSize(u,d,!1);let p=new w,m=new f(Q.isometric.fov,u/d,.1,150);c.setPreloaderProgress(.12,Ka(`preloader.loadingModel`,t.getState().lang));let h;try{h=await Ce(`/home/`,e=>{c.setPreloaderProgress(.12+go(e)*.68)})}catch{return n(),r.dispose(),l.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),c.showWebGLFallback(Ka(`fallback.webglUnavailable`,t.getState().lang)),null}c.setPreloaderProgress(.84,Ka(`preloader.compilingShaders`,t.getState().lang));let g=null,_=null,v=null,y=null,b=null,x=null,S=null;try{p.add(h.root),a=Ie(p,l,h),g=St(h.root,h.lightmapTexture),_=Xt(),p.add(_.group),v=We(l,p,m,{isMobile:c.isMobileViewport()}),c.attachRenderTargets({canvas:e,renderer:l,postPipeline:v,lightingRig:a,onResize:(e,t)=>{u=Math.max(1,e),d=Math.max(1,t),m.aspect=u/d,m.updateProjectionMatrix()}}),i=Zr(m,e,h,t);let n=i;y=yi(m,e,h,t,{onEnterArea:e=>{n.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{r.setEnabled(e)},onTapFloor:e=>{n.moveToPoint(e)}});let f=y;b=Pi(t,e=>{t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},{t:_o}),x=xa(t,{onViewModeChange:s,onSelectArea:(e,r)=>{r?(n.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},onExitExterior:()=>{n.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{t.setSeason(e)},onSeasonSlider:e=>{t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{o(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{On(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{f.triggerProp(e)},onSetPropValue:(e,n)=>{t.setPropValue(e,n),e===`Prop_Vinyl_Player`&&r.setEnabled(t.getState().audioEnabled)}},{t:_o}),S=Wa(t,(e,r)=>{n.flyToArea(e,r),r&&t.setState({openCardAreaId:null})})}catch{return n(),S?.dispose(),x?.dispose(),b?.dispose(),y?.dispose(),i?.dispose(),_?.dispose(),g?.dispose(),a?.dispose(),v?.dispose(),r.dispose(),h.dispose(),l.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),c.showWebGLFallback(Ka(`fallback.webglUnavailable`,t.getState().lang)),null}c.setPreloaderProgress(.96,Ka(`preloader.ready`,t.getState().lang));let C=!1,T=1,E=1,D=t.getState().loftBlindsOpen,O=!1,k=a,A=g,j=_,M=v,N=i,P=y,F=b,I=x,L=S,R=(n,i)=>{t.stepSimulation(n);let{cutawayFactor:a}=N.update(n);P.update(n,i);let o=t.getState(),s=c.isMobileViewport(),l=go(o.mainLightDimmer*.86+(o.deskLampOn?.12:0)+(o.bedsideLampOn?.14:0)),f=+!!o.gardenLightsOn,p=go(o.loftBlindsOpen);if(!C)C=!0,T=l,E=f,D=p;else{let e=o.reducedMotion?40:10,t=1-Math.exp(-e*n),r=o.reducedMotion?40:6.4,i=1-Math.exp(-r*n);T+=(l-T)*t,E+=(f-E)*t,D+=(p-D)*i}let h=o.reducedMotion?1:1+.05*Math.sin(i*7.3)+.03*Math.sin(i*13.7+1.1),g=go(o.hearthIntensity)*h;k.update({...t.getLightingParams({isMobile:s}),time:i,cutawayFactor:a,isMobile:s}),A.update({time:i,seasonValue:o.seasonValue,dayFactor:o.dayFactor,interiorWarmth:T,fireplaceGlow:g,gardenGlow:E,blindsOpen:D,windStrength:o.reducedMotion?.18:1}),j.update({time:i,dt:n,seasonValue:o.seasonValue,dayFactor:o.dayFactor,fireplaceOn:o.fireplaceOn,hearthIntensity:o.hearthIntensity,chimneySmokeIntensity:o.chimneySmokeIntensity,reducedMotion:o.reducedMotion}),r.update({enabled:o.audioEnabled,seasonValue:o.seasonValue,fireplaceOn:o.fireplaceOn,hearthIntensity:o.hearthIntensity,isInterior:o.viewMode===`interior`,dayFactor:o.dayFactor}),m.updateMatrixWorld(!0),M.render(n),F.update(m,u,d),I.update(),L.update(),O||(O=!0,c.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),c.revealCanvas())},z=!1,B=()=>{z||(z=!0,yo=!1,c.dispose(),n(),L.dispose(),I.dispose(),F.dispose(),P.dispose(),N.dispose(),j.dispose(),A.dispose(),k.dispose(),M.dispose(),r.dispose(),h.dispose(),l.dispose(),window.__cabinApp?.dispose===B&&delete window.__cabinApp)},V={store:t,navigation:N,interactions:P,lightingRig:k,postPipeline:M,seasonMaterials:A,particles:j,camera:m,renderer:l,loadedCabin:h,scene:p,audio:r,hotspots:F,hud:I,minimap:L,lifecycle:c,dispose:B};return window.__cabinApp=V,c.start(R),V}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{bo()},{once:!0}):bo());