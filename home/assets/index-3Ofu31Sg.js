import{At as e,Bn as t,Cn as n,D as r,Dt as i,Fn as a,H as o,I as s,L as c,Mn as l,Pn as u,R as d,Sn as f,Tt as p,Un as m,V as h,Vt as g,Wn as _,ar as v,c as y,d as b,dt as x,f as S,ft as C,g as w,ht as T,ir as E,jt as D,kt as O,l as k,lt as A,m as j,mt as M,nt as N,o as P,or as F,p as I,pt as L,tt as ee,ut as R,vt as z,yt as B,z as V,zn as H}from"./vendor-three-core-DkSZIet-.js";import{a as U,i as W,n as te,o as G,r as K,t as ne}from"./vendor-three-KZDbs_op.js";import{a as re,i as ie,n as ae,o as oe,r as se,s as ce,t as le}from"./vendor-postprocessing-DMG-Y9gy.js";import{t as ue}from"./vendor-bvh-DEU-CjN2.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var de={canonical:`three_gltf_yup`,units:`meters`,handedness:`right`,upAxis:`+Y`,rightAxis:`+X`,frontAxis:`+Z`,originDescription:`Center of diorama plinth top surface (Y = 0.0 is yard gravel ground plane; +Z faces the front viewer).`,blenderMapping:{upAxis:`+Z`,rightAxis:`+X`,frontAxis:`-Y`,positionThreeToBlender:`[x, -z, y]`,positionBlenderToThree:`[x, z, -y]`,dimensionsThreeToBlender:`[sizeX, sizeZ, sizeY]`,boundsThreeToBlender:{x:`[minX, maxX]`,y:`[-maxZ, -minZ]`,z:`[minY, maxY]`},rotationAxisMap:{threeX:`+blenderX`,threeY:`+blenderZ`,threeZ:`-blenderY`},gltfExportFlag:`export_yup=True`}},q={wallThickness:.24,slabThickness:.24,groundFloorY:.28,groundCeilingY:3.04,loftFloorY:3.28,roofMinY:5.75,roofMaxY:6.65,plinth:{box:{min:[-8,-.95,-7.5],max:[8,0,7.5]},width:16,depth:15,thickness:.95,bevelWidth:.12,bevelSegments:3,shadowReveal:{yMin:-.2,yMax:-.16,inset:.04},baseFoot:{yMin:-.95,yMax:-.78,inset:.15},yardGravelBox:{min:[-7.85,-.02,-7.35],max:[7.85,0,7.35]}},foundation:{box:{min:[-4.4,0,-3.2],max:[4.4,.28,2.2]},baseRevealInset:.06,baseRevealHeight:.08},floors:{groundCabin:{box:{min:[-4.4,.2,-3.2],max:[4.4,.28,2.2]},topY:.28},loftMezzanine:{footprint:{min:[-1.4,3.04,-3.2],max:[4.4,3.28,.4]},stairwellCutout:{min:[-.72,3.04,-1.66],max:[.48,3.28,.4]},solidSegments:[{id:`loft_slab_north_bridge`,min:[-1.4,3.04,-3.2],max:[.48,3.28,-1.66]},{id:`loft_slab_west_ledge`,min:[-1.4,3.04,-1.66],max:[-.72,3.28,.4]},{id:`loft_slab_east_bedroom`,min:[.48,3.04,-3.2],max:[4.4,3.28,.4]}],topY:3.28},upperRoofTerrace:{box:{min:[-4.4,3.04,-3.2],max:[-1.4,3.28,-.2]},walkableBox:{min:[-4.22,3.28,-3.02],max:[-1.4,5.5,-.38]},railingHeight:1.05,planterBox:{min:[-4.24,3.28,-1.1],max:[-3.55,3.82,-.38]},topY:3.28},deckFront:{box:{min:[-4.8,.06,2.2],max:[5.6,.24,4.8]},cantileverSupportInset:.45,topY:.24},deckEast:{box:{min:[4.4,.06,-2.4],max:[5.6,.24,2.2]},topY:.24},frontStoneSteps:[{id:`step_upper`,box:{min:[-3.2,.08,4.8],max:[3.6,.16,5.5]},topY:.16,ledStripY:.14},{id:`step_lower`,box:{min:[-3,0,5.5],max:[3.8,.08,6.2]},topY:.08,ledStripY:.06},{id:`step_apron`,box:{min:[-2.6,0,6.2],max:[3.6,.015,7.15]},topY:.015,ledStripY:null}]},roof:{detachableGroup:`Roof_Detachable`,cutawayLiftY:4.8,slopePlane:{referenceZ:-3.85,soffitBaseY:5.75,slopePerMeterZ:.085294,thickness:.32,pitchDegrees:4.88,frontEaveZ:2.95,frontSoffitY:6.33,frontTopY:6.65,snowLipHeight:.08},overhangs:{front:.75,rear:.65,left:.65,right:.65},plates:[{id:`Roof_Main_LoftWing`,footprintXZ:{minX:-2.05,maxX:5.05,minZ:-3.85,maxZ:1.05},usesSlopePlane:!0},{id:`Roof_Main_LivingWing`,footprintXZ:{minX:-5.05,maxX:1.25,minZ:-.85,maxZ:2.95},usesSlopePlane:!0,chimneyCollarCutoutXZ:{minX:-4.3,maxX:-3.54,minZ:.03,maxZ:1.07}},{id:`Roof_Wellness_Canopy`,footprintXZ:{minX:.6,maxX:5.05,minZ:.4,maxZ:2.85},usesSlopePlane:!1,flatYMin:3.04,flatYMax:3.36}]},chimney:{hearthBaseBox:{min:[-4.16,.28,-.05],max:[-3.48,.56,1.05]},fireboxBox:{min:[-4.16,.56,.05],max:[-3.54,1.38,.95]},flueBox:{min:[-4.26,1.38,.07],max:[-3.58,7.25,1.03]},smokeOrigin:[-3.92,7.3,.55],collarClearance:.04},walls:[{id:`Wall_North_Exterior`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,-3.2],max:[4.4,5.81,-2.96]},note:`West segment X:[-4.4,-1.4] rises only to Y=3.28 (Roof Terrace floor) plus 1.05m terrace railing; East segment X:[-1.4,4.4] rises to sloped roof soffit Y=5.81.`,heightZones:[{minX:-4.4,maxX:-1.4,minY:.28,maxY:3.28},{minX:-1.4,maxX:4.4,minY:.28,maxY:5.81}],openings:[{id:`Win_North_Living_High`,type:`window`,min:[-3.6,1.65,-3.2],max:[-2.2,2.75,-2.96],clearWidth:1.4,clearHeight:1.1}]},{id:`Wall_West_Exterior`,kind:`exterior`,axis:`x`,box:{min:[-4.4,.28,-3.2],max:[-4.16,6.27,2.2]},heightZones:[{minZ:-3.2,maxZ:-.2,minY:.28,maxY:3.28},{minZ:-.2,maxZ:2.2,minY:.28,maxY:6.27}],openings:[{id:`Win_West_Vinyl_Bay`,type:`window`,min:[-4.4,.42,-2.6],max:[-4.16,2.88,-.45],clearWidth:2.15,clearHeight:2.46},{id:`Win_West_Living_Corner`,type:`window`,min:[-4.4,.28,1.12],max:[-4.16,6.18,2.08],clearWidth:.96,clearHeight:5.9}]},{id:`Wall_South_Living_Facade`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,1.96],max:[.6,6.27,2.2]},openings:[{id:`Win_South_Living_Left`,type:`window`,min:[-4.16,.28,1.96],max:[-3.48,6.22,2.2],clearWidth:.68,clearHeight:5.94},{id:`Door_Front_Entry`,type:`door`,propId:`Prop_Front_Door`,min:[-3.4,.28,1.96],max:[-2.14,2.7,2.2],clearWidth:1.26,clearHeight:2.42},{id:`Win_South_Living_Transom`,type:`window`,min:[-3.4,2.78,1.96],max:[.48,6.22,2.2],clearWidth:3.88,clearHeight:3.44},{id:`Win_South_Living_StairBay`,type:`window`,min:[-2.04,.28,1.96],max:[.48,2.7,2.2],clearWidth:2.52,clearHeight:2.42}]},{id:`Wall_South_Wellness_Facade`,kind:`exterior`,axis:`z`,box:{min:[.6,.28,1.96],max:[4.4,3.04,2.2]},openings:[{id:`Door_Patio_Sliding`,type:`sliding_door`,propId:`Prop_Patio_Door`,min:[1,.28,1.96],max:[3.7,2.7,2.2],clearWidth:1.3,clearHeight:2.42,frameWidth:2.7}]},{id:`Wall_East_Exterior`,kind:`exterior`,axis:`x`,box:{min:[4.16,.28,-3.2],max:[4.4,6.11,2.2]},heightZones:[{minZ:-3.2,maxZ:.4,minY:.28,maxY:6.11},{minZ:.4,maxZ:2.2,minY:.28,maxY:3.04}],openings:[{id:`Win_East_Study_Picture`,type:`window`,min:[4.16,.95,-2.5],max:[4.4,2.78,-.2],clearWidth:2.3,clearHeight:1.83},{id:`Win_East_Wellness_Glass`,type:`window`,min:[4.16,.28,.55],max:[4.4,2.94,1.96],clearWidth:1.41,clearHeight:2.66},{id:`Win_East_Loft_Panoramic`,type:`window`,min:[4.16,3.28,-2.6],max:[4.4,5.88,.16],clearWidth:2.76,clearHeight:2.6}]},{id:`Wall_Interior_Spine_Ground`,kind:`interior`,axis:`x`,box:{min:[.48,.28,-3.2],max:[.72,3.04,2.2]},openings:[{id:`Portal_Living_Study`,type:`portal`,min:[.48,.28,-2.9],max:[.72,2.73,-1.6],clearWidth:1.3,clearHeight:2.45}]},{id:`Wall_Interior_Study_Wellness`,kind:`interior`,axis:`z`,box:{min:[.72,.28,.28],max:[4.16,3.04,.52]},openings:[{id:`Portal_Study_Wellness`,type:`portal`,min:[.95,.28,.28],max:[2.35,2.73,.52],clearWidth:1.4,clearHeight:2.45}]},{id:`Wall_Loft_South_Panoramic`,kind:`exterior`,axis:`z`,box:{min:[.48,3.28,.16],max:[4.4,6.11,.4]},openings:[{id:`Win_Loft_South_Panoramic`,type:`window`,propId:`Prop_Loft_Blinds`,min:[.64,3.34,.16],max:[4.16,5.9,.4],clearWidth:3.52,clearHeight:2.56}]},{id:`Wall_Loft_West_Terrace`,kind:`exterior`,axis:`x`,box:{min:[-1.4,3.28,-3.2],max:[-1.16,6.08,-.2]},openings:[{id:`Portal_Loft_RoofTerrace`,type:`portal`,min:[-1.4,3.28,-2.9],max:[-1.16,5.53,-1.66],clearWidth:1.24,clearHeight:2.25},{id:`Win_Loft_West_Terrace_Fixed`,type:`window`,min:[-1.4,3.45,-1.52],max:[-1.16,5.6,-.34],clearWidth:1.18,clearHeight:2.15}]},{id:`Wall_Atrium_North_Clerestory`,kind:`exterior`,axis:`z`,box:{min:[-4.4,3.28,-.2],max:[-1.4,6.06,.04]},openings:[{id:`Win_Atrium_Terrace_Clerestory`,type:`window`,min:[-4.16,3.36,-.2],max:[-1.52,5.9,.04],clearWidth:2.64,clearHeight:2.54}]}],glassMullions:{frameWidth:.055,frameDepth:.09,glassThickness:.024,verticalSpacingMax:1.35,transomYGround:2.74,mezzanineBalustrade:{height:1.05,yMin:3.28,yMax:4.33,glassThickness:.02,segments:[{id:`Balustrade_Overlook_South`,start:[-1.4,3.28,.36],end:[-.72,3.28,.36]},{id:`Balustrade_Stairwell_West`,start:[-.72,3.28,.36],end:[-.72,3.28,-1.66]},{id:`Balustrade_Stairwell_East`,start:[.48,3.28,.36],end:[.48,3.28,-1.66]}]}},stairs:{id:`Stairs_Ground_To_Loft`,style:`floating_dark_timber_l_turn`,width:1.2,totalRise:3,riserCount:16,riserHeight:.1875,treadThickness:.055,leg1:{direction:`+X`,treadCount:4,going:.25,slopeDegrees:36.87,zMin:.74,zMax:1.94,xStart:-1.72,xEnd:-.72,yStart:.28,yEnd:1.2175,rampCollider:{startBottom:[-1.97,.28,1.34],endTop:[-.72,1.2175,1.34],width:1.2}},midLanding:{box:{min:[-.72,1.1375,.74],max:[.48,1.2175,1.94]},topY:1.2175},leg2:{direction:`-Z`,treadCount:10,going:.24,slopeDegrees:38,xMin:-.72,xMax:.48,zStart:.74,zEnd:-1.66,yStart:1.2175,yEnd:3.28,rampCollider:{startBottom:[-.12,1.2175,.98],endTop:[-.12,3.28,-1.66],width:1.2}},treads:[{index:1,leg:1,min:[-1.72,.4125,.74],max:[-1.47,.4675,1.94]},{index:2,leg:1,min:[-1.47,.6,.74],max:[-1.22,.655,1.94]},{index:3,leg:1,min:[-1.22,.7875,.74],max:[-.97,.8425,1.94]},{index:4,leg:1,min:[-.97,.975,.74],max:[-.72,1.03,1.94]},{index:5,leg:2,min:[-.72,1.35,.5],max:[.48,1.405,.74]},{index:6,leg:2,min:[-.72,1.5375,.26],max:[.48,1.5925,.5]},{index:7,leg:2,min:[-.72,1.725,.02],max:[.48,1.78,.26]},{index:8,leg:2,min:[-.72,1.9125,-.22],max:[.48,1.9675,.02]},{index:9,leg:2,min:[-.72,2.1,-.46],max:[.48,2.155,-.22]},{index:10,leg:2,min:[-.72,2.2875,-.7],max:[.48,2.3425,-.46]},{index:11,leg:2,min:[-.72,2.475,-.94],max:[.48,2.53,-.7]},{index:12,leg:2,min:[-.72,2.6625,-1.18],max:[.48,2.7175,-.94]},{index:13,leg:2,min:[-.72,2.85,-1.42],max:[.48,2.905,-1.18]},{index:14,leg:2,min:[-.72,3.0375,-1.66],max:[.48,3.0925,-1.42]}],minClearHeadroom:2.54},furnitureFootprints:[{id:`Furn_Living_Rug`,areaId:`living`,walkable:!0,min:[-3.3,.28,-1.3],max:[-1.2,.295,.55]},{id:`Furn_Living_Sofa_Main`,areaId:`living`,walkable:!1,min:[-3.35,.28,-1.4],max:[-1.45,1.04,-.6]},{id:`Furn_Living_Sofa_Chaise`,areaId:`living`,walkable:!1,min:[-1.8,.28,-.6],max:[-1.05,1.04,0]},{id:`Furn_Living_CoffeeTable`,areaId:`living`,walkable:!1,min:[-2.85,.28,-.55],max:[-2.15,.68,.15]},{id:`Furn_Living_VinylConsole`,areaId:`living`,walkable:!1,min:[-3.65,.28,-2.92],max:[-2.45,1.06,-2.42]},{id:`Furn_Living_EspressoBar`,areaId:`living`,walkable:!1,min:[-2,.28,-2.94],max:[-1.24,1.06,-2.44]},{id:`Furn_Living_Houseplant_Tall`,areaId:`living`,walkable:!1,min:[-1.13,.28,-2.87],max:[-.71,1.32,-2.45]},{id:`Furn_Study_Desk`,areaId:`study`,walkable:!1,min:[3.26,.28,-2.4],max:[4.1,1.03,-.4]},{id:`Furn_Study_Chair`,areaId:`study`,walkable:!1,min:[2.56,.28,-1.72],max:[3.12,1.2,-1.08]},{id:`Furn_Study_Bookshelf`,areaId:`study`,walkable:!1,min:[1.7,.28,-2.94],max:[3.1,2.48,-2.56]},{id:`Furn_Wellness_Mat`,areaId:`wellness`,walkable:!0,min:[2.35,.28,.72],max:[3.95,.3,1.78]},{id:`Furn_Wellness_Bench`,areaId:`wellness`,walkable:!1,min:[2.85,.28,1.32],max:[3.78,.72,1.66]},{id:`Furn_Wellness_DumbbellRack`,areaId:`wellness`,walkable:!1,min:[2.55,.28,.54],max:[3.55,1.1,.88]},{id:`Furn_Loft_Bed`,areaId:`loft`,walkable:!1,min:[1.55,3.28,-2.92],max:[3.25,3.84,-.88]},{id:`Furn_Loft_Nightstand_West`,areaId:`loft`,walkable:!1,min:[1.06,3.28,-2.94],max:[1.48,3.78,-2.56]},{id:`Furn_Loft_Nightstand_East`,areaId:`loft`,walkable:!1,min:[3.44,3.28,-2.94],max:[3.94,3.78,-2.56]},{id:`Furn_Loft_LedgeConsole`,areaId:`loft`,walkable:!1,min:[-1.36,3.28,-1.62],max:[-.76,3.92,.32]},{id:`Furn_Terrace_Tub`,areaId:`loft`,walkable:!1,min:[-3.96,3.28,-2.74],max:[-2.92,3.92,-1.7]},{id:`Furn_Terrace_LoungeChair`,areaId:`loft`,walkable:!1,min:[-2.57,3.28,-1.37],max:[-1.67,4.08,-.47]},{id:`Furn_Terrace_SideTable`,areaId:`loft`,walkable:!1,min:[-3.01,3.28,-.87],max:[-2.63,3.72,-.49]}],soffitDownlights:[{id:`Soffit_Main_01`,position:[-4.2,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_02`,position:[-2.6,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.45},{id:`Soffit_Main_03`,position:[-1,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_04`,position:[.55,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Loft_01`,position:[2,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Loft_02`,position:[3.7,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Wellness_Front_01`,position:[1.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_Front_02`,position:[3.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_East_01`,position:[4.75,3.04,.95],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2},{id:`Soffit_Wellness_East_02`,position:[4.75,3.04,2.05],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2}],gardenBollards:[{id:`Bollard_01`,position:[-4.4,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_02`,position:[-1.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_03`,position:[2.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_04`,position:[4.65,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_05`,position:[6.25,0,2.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_06`,position:[6.25,0,-.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_07`,position:[-5.55,0,2.2],height:.62,radius:.07,lampY:.54},{id:`Bollard_08`,position:[-5.55,0,-2.4],height:.62,radius:.07,lampY:.54}],trees:[{id:`Tree_Pine_NW_Tall`,species:`pine`,position:[-6.35,0,-5.2],height:6.8,trunkRadius:.22,crownRadius:1.55},{id:`Tree_Pine_N_Tall`,species:`pine`,position:[-2.8,0,-5.85],height:7.2,trunkRadius:.24,crownRadius:1.65},{id:`Tree_Birch_NE_Mid`,species:`birch`,position:[2.4,0,-5.6],height:5.4,trunkRadius:.16,crownRadius:1.45},{id:`Tree_Pine_NE_Corner`,species:`pine`,position:[6.1,0,-5.15],height:6.4,trunkRadius:.21,crownRadius:1.5},{id:`Tree_Maple_E_Accent`,species:`maple`,position:[6.45,0,-2.1],height:4.1,trunkRadius:.15,crownRadius:1.35},{id:`Tree_Birch_W_Mid`,species:`birch`,position:[-6.5,0,-.8],height:5.2,trunkRadius:.16,crownRadius:1.4},{id:`Tree_Maple_SW_Low`,species:`maple`,position:[-6.25,0,3.6],height:3.6,trunkRadius:.14,crownRadius:1.25}],shrubs:[{id:`Shrub_SW_Steps`,position:[-4.95,0,5.1],radius:.72,height:.55},{id:`Shrub_SE_Deck`,position:[5.15,0,4.9],radius:.65,height:.48},{id:`Shrub_E_Border`,position:[6.45,0,1.35],radius:.62,height:.45},{id:`Shrub_E_South`,position:[6.55,0,4.25],radius:.55,height:.38},{id:`Shrub_W_Hearth`,position:[-5.5,0,.75],radius:.68,height:.58},{id:`Shrub_NW_Back`,position:[-4.9,0,-4.6],radius:.85,height:.72},{id:`Shrub_N_Center`,position:[0,0,-4.95],radius:.8,height:.65},{id:`Shrub_NE_Back`,position:[4.55,0,-4.75],radius:.76,height:.62}]},fe=[{id:`living`,labelEn:`Living & Hearth`,labelZh:`客廳壁爐`,floorLevel:0,box3:{min:[-4.4,.28,-3.2],max:[.6,5.95,2.2]},hotspotAnchor:[-2.2,2.35,1.65],cutawayAnchor:[-2.35,1.45,.15],cameraPos:[-.8,4.6,8.6],cameraTarget:[-2.2,1.65,.2],optimalTempC:[20,24],optimalHumidityPct:[45,60],defaultTempC:22,defaultHumidityPct:52},{id:`study`,labelEn:`Study & Workbench`,labelZh:`書房工作站`,floorLevel:0,box3:{min:[.6,.28,-3.2],max:[4.4,3.04,.4]},hotspotAnchor:[4.35,1.95,-1.35],cutawayAnchor:[2.85,1.55,-1.4],cameraPos:[10.4,3.8,-1.1],cameraTarget:[2.8,1.45,-1.4],optimalTempC:[20,23],optimalHumidityPct:[40,55],defaultTempC:21,defaultHumidityPct:48},{id:`wellness`,labelEn:`Wellness & Gear Corner`,labelZh:`訓練角落`,floorLevel:0,box3:{min:[.6,.28,.4],max:[4.4,3.04,2.2]},hotspotAnchor:[3.05,1.75,2.05],cutawayAnchor:[2.75,1.25,1.2],cameraPos:[7.8,3.9,7.6],cameraTarget:[2.6,1.25,1.2],optimalTempC:[18,22],optimalHumidityPct:[40,55],defaultTempC:19,defaultHumidityPct:46},{id:`loft`,labelEn:`Loft Bedroom`,labelZh:`閣樓睡房`,floorLevel:1,box3:{min:[-4.4,3.28,-3.2],max:[4.4,5.95,.4]},hotspotAnchor:[2.45,4.65,.35],cutawayAnchor:[2.35,4.35,-1.55],cameraPos:[8.8,7.8,7.4],cameraTarget:[1.8,4.15,-1.35],optimalTempC:[18,21],optimalHumidityPct:[45,60],defaultTempC:20,defaultHumidityPct:54},{id:`deck`,labelEn:`Deck & Garden`,labelZh:`戶外露台庭園`,floorLevel:0,box3:{min:[-7.8,0,-7.3],max:[7.8,3.2,7.3]},hotspotAnchor:[.4,1.15,4.55],cutawayAnchor:[.4,1.05,4.2],cameraPos:[7.2,4.2,11.8],cameraTarget:[.2,.85,3.8],optimalTempC:[18,26],optimalHumidityPct:[45,70],defaultTempC:23,defaultHumidityPct:62}],pe={living:fe[0],study:fe[1],wellness:fe[2],loft:fe[3],deck:fe[4]},J=[{nodeName:`Prop_Front_Door`,areaId:`deck`,position:[-2.77,1.49,2.08],interactionRadius:2.2,actionType:`toggle_door`,labelEn:`Front Entry Door`,labelZh:`正門玄關木門`,promptEn:`Open / Close Front Door`,promptZh:`開關正門`,animation:{kind:`rotate`,pivot:[-3.38,.28,2.08],axis:`y`,range:[0,1.658],durationMs:650},portals:[],inspectPose:{inspectCameraPos:[-2.35,1.65,4.45],inspectCameraTarget:[-2.77,1.48,2.08],fov:44}},{nodeName:`Prop_Patio_Door`,areaId:`deck`,position:[1.675,1.49,2.08],interactionRadius:2.4,actionType:`toggle_slide`,labelEn:`Sliding Patio Glass Door`,labelZh:`露台落地玻璃趟門`,promptEn:`Slide Patio Door`,promptZh:`拉開／關上露台玻璃門`,animation:{kind:`translate`,pivot:[1,.28,2.08],axis:`x`,range:[0,1.3],durationMs:700},portals:[],inspectPose:{inspectCameraPos:[2.25,1.68,4.55],inspectCameraTarget:[1.85,1.45,2.08],fov:46}},{nodeName:`Prop_Fireplace`,areaId:`living`,position:[-3.72,.95,.5],interactionRadius:2.4,actionType:`toggle_fireplace`,labelEn:`Basalt Hearth Fireplace`,labelZh:`玄武岩壁爐`,promptEn:`Ignite / Dampen Fireplace`,promptZh:`點燃／熄滅壁爐`,animation:{kind:`emissive_and_particles`,pivot:[-3.82,.72,.5],axis:`y`,range:[0,1],durationMs:900},portals:[],inspectPose:{inspectCameraPos:[-1.92,1.35,.62],inspectCameraTarget:[-3.68,1.08,.5],fov:44}},{nodeName:`Prop_Main_Dimmer`,areaId:`living`,position:[.46,1.38,-1.52],interactionRadius:2,actionType:`cycle_dimmer`,labelEn:`Main Lighting Dimmer`,labelZh:`主燈調光掣`,promptEn:`Cycle Warm Lighting Mood`,promptZh:`切換室內暖光氣氛`,animation:{kind:`rotate`,pivot:[.46,1.38,-1.52],axis:`x`,range:[0,4.712],durationMs:320},portals:[],inspectPose:{inspectCameraPos:[-.48,1.42,-1.48],inspectCameraTarget:[.46,1.38,-1.52],fov:40}},{nodeName:`Prop_Vinyl_Player`,areaId:`living`,position:[-3.05,1.08,-2.67],interactionRadius:2.1,actionType:`toggle_audio`,labelEn:`Vinyl Soundscape Turntable`,labelZh:`黑膠唱盤音效`,promptEn:`Play / Pause Cabin Soundscape`,promptZh:`播放／暫停四季氛圍音樂`,animation:{kind:`continuous_spin`,pivot:[-3.05,1.09,-2.67],axis:`y`,range:[0,3.49],durationMs:1800},portals:[],inspectPose:{inspectCameraPos:[-2.78,1.56,-1.68],inspectCameraTarget:[-3.05,1.12,-2.67],fov:40}},{nodeName:`Prop_Study_PC`,areaId:`study`,position:[3.82,1.38,-1.4],interactionRadius:2.3,actionType:`open_portal`,labelEn:`Dual-Monitor Workstation`,labelZh:`雙螢幕工作站`,promptEn:`Open ChillPark / 1TakePass`,promptZh:`開啟 ChillPark ／ 1TakePass`,animation:{kind:`emissive_toggle`,pivot:[3.82,1.38,-1.4],axis:`y`,range:[.4,1.4],durationMs:450},portals:[{id:`chillpark`,labelEn:`ChillPark`,labelZh:`ChillPark 主頁`,url:`/`},{id:`onetake`,labelEn:`1TakePass`,labelZh:`1TakePass 學車筆試`,url:`/1takepass/`}],inspectPose:{inspectCameraPos:[2.18,1.56,-1.32],inspectCameraTarget:[3.82,1.36,-1.4],fov:42}},{nodeName:`Prop_Desk_Lamp`,areaId:`study`,position:[3.78,1.48,-2.18],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Architect Task Lamp`,labelZh:`建築師書檯燈`,promptEn:`Toggle Desk Lamp`,promptZh:`開關書檯燈`,animation:{kind:`emissive_toggle`,pivot:[3.78,1.48,-2.18],axis:`y`,range:[0,1],durationMs:300},portals:[],inspectPose:{inspectCameraPos:[2.45,1.62,-1.65],inspectCameraTarget:[3.78,1.44,-2.18],fov:40}},{nodeName:`Prop_Loft_Blinds`,areaId:`loft`,position:[2.38,4.6,.12],interactionRadius:2.6,actionType:`toggle_blinds`,labelEn:`Motorized Cedar Blinds`,labelZh:`電動雪松木百葉簾`,promptEn:`Open / Close Loft Blinds`,promptZh:`開合閣樓木百葉簾`,animation:{kind:`rotate_slats`,pivot:[2.38,5.72,.12],axis:`x`,range:[0,1.431],durationMs:850},portals:[],inspectPose:{inspectCameraPos:[2.38,4.55,-1.95],inspectCameraTarget:[2.38,4.6,.12],fov:48}},{nodeName:`Prop_Bedside_Lamp`,areaId:`loft`,position:[3.68,3.98,-2.66],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Warm Globe Bedside Lamp`,labelZh:`暖光球形床頭燈`,promptEn:`Toggle Bedside Lamp`,promptZh:`開關床頭燈`,animation:{kind:`emissive_toggle`,pivot:[3.68,3.98,-2.66],axis:`y`,range:[0,1],durationMs:350},portals:[],inspectPose:{inspectCameraPos:[3.35,4.28,-1.52],inspectCameraTarget:[3.68,3.96,-2.66],fov:40}},{nodeName:`Prop_Pill_Box`,areaId:`loft`,position:[1.26,3.84,-2.68],interactionRadius:2.1,actionType:`open_portal`,labelEn:`Smart Pill Organizer`,labelZh:`智能食藥盒`,promptEn:`Open PillsReminder`,promptZh:`開啟食藥提醒`,animation:{kind:`rotate`,pivot:[1.26,3.84,-2.76],axis:`x`,range:[0,-1.396],durationMs:420},portals:[{id:`pillsreminder`,labelEn:`PillsReminder`,labelZh:`食藥提醒`,url:`/pillsreminder/`}],inspectPose:{inspectCameraPos:[1.12,4.24,-1.78],inspectCameraTarget:[1.26,3.84,-2.68],fov:38}},{nodeName:`Prop_Dumbbells`,areaId:`wellness`,position:[3.05,.72,.71],interactionRadius:2.2,actionType:`open_portal`,labelEn:`Steel Dumbbell Rack`,labelZh:`啞鈴訓練架`,promptEn:`Open Workout Tracker`,promptZh:`開啟健身訓練`,animation:{kind:`translate`,pivot:[3.05,.72,.71],axis:`y`,range:[0,.08],durationMs:380},portals:[{id:`workout`,labelEn:`Workout`,labelZh:`健身訓練`,url:`/workout/`}],inspectPose:{inspectCameraPos:[2.25,1.38,1.72],inspectCameraTarget:[3.05,.76,.71],fov:42}},{nodeName:`Prop_Garden_Lights`,areaId:`deck`,position:[4.65,.45,5.35],interactionRadius:2.4,actionType:`toggle_garden_lights`,labelEn:`Garden Bollard Uplights`,labelZh:`庭園矮柱燈光`,promptEn:`Toggle Garden Uplights`,promptZh:`開關庭園矮柱燈`,animation:{kind:`emissive_toggle`,pivot:[4.65,.54,5.35],axis:`y`,range:[0,1],durationMs:500},portals:[],inspectPose:{inspectCameraPos:[3.35,1.25,6.95],inspectCameraTarget:[4.65,.52,5.35],fov:44}},{nodeName:`Prop_Weather_Station`,areaId:`deck`,position:[-4.55,1.35,4.55],interactionRadius:2.4,actionType:`inspect_weather`,labelEn:`Nordic Weather Station`,labelZh:`戶外氣象站`,promptEn:`Inspect Live HK Weather & Seasons`,promptZh:`查看香港即時天氣與四季`,animation:{kind:`continuous_spin`,pivot:[-4.55,1.52,4.55],axis:`y`,range:[0,2.5],durationMs:2e3},portals:[],inspectPose:{inspectCameraPos:[-2.95,1.65,5.85],inspectCameraTarget:[-4.55,1.42,4.55],fov:40}},{nodeName:`Prop_Atrium_Pendant`,areaId:`living`,position:[-2.35,3.45,.65],interactionRadius:2.6,actionType:`toggle_pendant`,labelEn:`Atrium Brass Pendant`,labelZh:`中庭黃銅吊燈`,promptEn:`Toggle Atrium Pendant`,promptZh:`開關中庭黃銅吊燈`,animation:{kind:`emissive_and_sway`,pivot:[-2.35,3.45,.65],axis:`z`,range:[-.035,.035],durationMs:1200},portals:[],inspectPose:{inspectCameraPos:[-3.45,2.65,1.72],inspectCameraTarget:[-2.35,3.48,.65],fov:44}},{nodeName:`Prop_Espresso_Bar`,areaId:`living`,position:[-1.62,1.24,-2.69],interactionRadius:2.3,actionType:`brew_espresso`,labelEn:`Walnut Espresso Bar`,labelZh:`胡桃木意式咖啡吧`,promptEn:`Brew Nordic Espresso`,promptZh:`沖煮一杯意式濃縮咖啡`,animation:{kind:`emissive_and_particles`,pivot:[-1.62,1.06,-2.69],axis:`y`,range:[0,1],durationMs:3500},portals:[],inspectPose:{inspectCameraPos:[-1.38,1.54,-1.62],inspectCameraTarget:[-1.62,1.26,-2.68],fov:38}},{nodeName:`Prop_Wall_Clock`,areaId:`study`,position:[.745,1.88,-.68],interactionRadius:2.3,actionType:`inspect_clock`,labelEn:`Architectural Brass Wall Clock`,labelZh:`黃銅極簡掛鐘`,promptEn:`Inspect Live HK Time / Toggle Sweep`,promptZh:`查看香港實時時間／切換秒針模式`,animation:{kind:`clock_hands`,pivot:[.745,1.88,-.68],axis:`x`,range:[0,6.283],durationMs:1e3},portals:[],inspectPose:{inspectCameraPos:[2.05,1.88,-.68],inspectCameraTarget:[.745,1.88,-.68],fov:36}},{nodeName:`Prop_Terrace_Tub`,areaId:`loft`,position:[-3.44,3.72,-2.22],interactionRadius:2.6,actionType:`toggle_soaking_tub`,labelEn:`Hinoki Cedar Soaking Tub`,labelZh:`檜木露天風呂木桶`,promptEn:`Toggle Soaking Tub Steam & Glow`,promptZh:`開關檜木風呂暖光與蒸氣`,animation:{kind:`emissive_and_particles`,pivot:[-3.44,3.28,-2.22],axis:`y`,range:[0,1],durationMs:800},portals:[],inspectPose:{inspectCameraPos:[-1.88,4.78,-2.05],inspectCameraTarget:[-3.44,3.76,-2.22],fov:44}},{nodeName:`Prop_Wellness_Mirror`,areaId:`wellness`,position:[3.1,1.9,.538],interactionRadius:2.4,actionType:`cycle_mirror_halo`,labelEn:`Backlit Halo Wellness Mirror`,labelZh:`背光氣氛訓練鏡`,promptEn:`Cycle Mirror Halo (Off / Yoga / Training)`,promptZh:`切換背光鏡模式（關／瑜伽／訓練）`,animation:{kind:`emissive_cycle`,pivot:[3.1,1.9,.538],axis:`z`,range:[0,2],durationMs:400},portals:[],inspectPose:{inspectCameraPos:[2.95,1.86,1.86],inspectCameraTarget:[3.1,1.9,.538],fov:54}},{nodeName:`Prop_String_Lights`,areaId:`deck`,position:[.82,1.38,2.22],interactionRadius:2.8,actionType:`toggle_string_lights`,labelEn:`Deck Edison Festoon Lights`,labelZh:`露台愛迪生串燈`,promptEn:`Toggle Deck String Lights`,promptZh:`開關露台愛迪生燈串`,animation:{kind:`emissive_and_sway`,pivot:[.82,1.38,2.22],axis:`z`,range:[-.025,.025],durationMs:600},portals:[],inspectPose:{inspectCameraPos:[2.45,1.75,5.15],inspectCameraTarget:[.65,2.28,2.65],fov:48}}];J.map(e=>e.nodeName);var me={Prop_Front_Door:J[0],Prop_Patio_Door:J[1],Prop_Fireplace:J[2],Prop_Main_Dimmer:J[3],Prop_Vinyl_Player:J[4],Prop_Study_PC:J[5],Prop_Desk_Lamp:J[6],Prop_Loft_Blinds:J[7],Prop_Bedside_Lamp:J[8],Prop_Pill_Box:J[9],Prop_Dumbbells:J[10],Prop_Garden_Lights:J[11],Prop_Weather_Station:J[12],Prop_Atrium_Pendant:J[13],Prop_Espresso_Bar:J[14],Prop_Wall_Clock:J[15],Prop_Terrace_Tub:J[16],Prop_Wellness_Mirror:J[17],Prop_String_Lights:J[18]},he={Cabin_Static:{nodeName:`Cabin_Static`,purpose:`Permanent architectural shell, beveled obsidian plinth, foundation, interior cedar floors, walls, floating stairs, chimney stack, railings, bollard housings, and static furniture.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Roof_Detachable:{nodeName:`Roof_Detachable`,purpose:`Upper sloped monopitch roof (with chimney collar cutout and warm cedar soffit) + lower wellness pavilion canopy; lifts +4.8m along +Y in Cutaway mode.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Lights_Emissive:{nodeName:`Lights_Emissive`,purpose:`HDR emissive fixtures (10 recessed soffit pods, step LED strips, 8 bollard lamp heads, ceiling coves, lamp globes, monitor screens, hearth embers) driving selective bloom.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Window_Glass:{nodeName:`Window_Glass`,purpose:`Floor-to-ceiling architectural glass panes, sliding/terrace glazing, and mezzanine glass balustrades with low-roughness physical reflections.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Foliage_Crowns:{nodeName:`Foliage_Crowns`,purpose:`Seasonal canopies of pines, birches, maples, shrubs, and roof terrace planter driven by custom uSeason (0..4) shader uniform.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Tree_Trunks:{nodeName:`Tree_Trunks`,purpose:`Dark pine and silver birch trunks/branches isolated from seasonal leaf tinting.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Snow_Overlay:{nodeName:`Snow_Overlay`,purpose:`Winter snow cap geometry on roof eaves, roof terrace ledges, yard mounds, and rocks smoothly blended via uSnowAmount.`,castShadow:!1,receiveShadow:!0,visibleInRuntime:!0},Col_Walkable:{nodeName:`Col_Walkable`,purpose:`Invisible low-poly watertight collision proxy (floors, rampified stair slopes, walls with >=1.24m doorway cutouts, furniture blockers, plinth perimeter guard) indexed by three-mesh-bvh.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1}},ge={uvLayerName:`UV2`,gltfTexCoord:`TEXCOORD_1`,threeAttribute:`uv1`,resolution:[2048,2048],colorSpace:`linear`,channels:{R:{name:`AO`,description:`Cycles baked ambient occlusion (0.0 occluded crevice to 1.0 open exposure).`},G:{name:`SkyBounce`,description:`Cycles cool Nordic hemisphere sky bounce GI modulated by uDayFactor and seasonal sky tint.`},B:{name:`InteriorSpill`,description:`Cycles warm 2700K interior and soffit light spill GI modulated by interior dimmer, fireplace warmth, and night contrast.`}}},_e={isometric:{position:[14.5,11.2,15],target:[0,1.8,.2],fov:32,minDistance:8.5,maxDistance:32,minPolarAngle:.32,maxPolarAngle:1.38},cutaway:{position:[11.8,13.8,12.6],target:[0,2.1,-.4],fov:34,roofLiftY:4.8},interiorSpawn:{approachPosition:[-2.77,1.9,4.15],approachTarget:[-2.77,1.8,.6],spawnPosition:[-2.77,1.9,1.25],spawnTarget:[-1.8,1.82,-.6],spawnFloorY:.28,fov:62},areas:{living:{position:[-.8,4.6,8.6],target:[-2.2,1.65,.2],fov:38},study:{position:[10.4,3.8,-1.1],target:[2.8,1.45,-1.4],fov:38},wellness:{position:[7.8,3.9,7.6],target:[2.6,1.25,1.2],fov:38},loft:{position:[8.8,7.8,7.4],target:[1.8,4.15,-1.35],fov:38},deck:{position:[7.2,4.2,11.8],target:[.2,.85,3.8],fov:38}}},ve={eyeHeight:1.62,playerRadius:.34,playerHeight:1.8,stepHeight:.26,walkSpeed:2.8,sprintSpeed:4.4,gravity:-18,minDoorwayWidth:1.1,minDoorwayHeight:2.2,maxStairSlopeDeg:40,minHeadroom:2.2,plinthWalkBoundsXZ:{minX:-7.5,maxX:7.5,minZ:-7,maxZ:7}},ye={worldBoundsXZ:{minX:-8,maxX:8,minZ:-7.5,maxZ:7.5,width:16,depth:15},floorSwitchY:2.25,plinthPolygon:[[-8,-7.5],[8,-7.5],[8,7.5],[-8,7.5]],roomPolygons:{living:{floorLevel:0,polygon:[[-4.4,-3.2],[.6,-3.2],[.6,2.2],[-4.4,2.2]]},study:{floorLevel:0,polygon:[[.6,-3.2],[4.4,-3.2],[4.4,.4],[.6,.4]]},wellness:{floorLevel:0,polygon:[[.6,.4],[4.4,.4],[4.4,2.2],[.6,2.2]]},loft:{floorLevel:1,polygon:[[-1.4,-3.2],[4.4,-3.2],[4.4,.4],[-1.4,.4]],terracePolygon:[[-4.4,-3.2],[-1.4,-3.2],[-1.4,-.2],[-4.4,-.2]]},deck:{floorLevel:0,polygon:[[-4.8,2.2],[4.4,2.2],[4.4,-2.4],[5.6,-2.4],[5.6,4.8],[-4.8,4.8]],stepsPolygon:[[-3.2,4.8],[3.6,4.8],[3.8,6.2],[-3,6.2]]}},stairPolygon:[[-1.72,.74],[-.72,.74],[-.72,-1.66],[.48,-1.66],[.48,1.94],[-1.72,1.94]],doorwaySegments:[{id:`Door_Front_Entry`,floorLevel:0,start:[-3.4,2.08],end:[-2.14,2.08]},{id:`Door_Patio_Sliding`,floorLevel:0,start:[1,2.08],end:[2.3,2.08]},{id:`Portal_Living_Study`,floorLevel:0,start:[.6,-2.9],end:[.6,-1.6]},{id:`Portal_Study_Wellness`,floorLevel:0,start:[.95,.4],end:[2.35,.4]},{id:`Portal_Loft_RoofTerrace`,floorLevel:1,start:[-1.28,-2.9],end:[-1.28,-1.66]}]},be={schemaVersion:`2.0.0`,project:`Modern Nordic Dark-Timber & Glass Split-Level Cabin Diorama`,routeBase:`/home/`,coordinateSystem:de,architecture:q,areas:fe,props:J,structuralGroups:he,lightmapSpec:ge,cameraPresets:_e,walkConstraints:ve,minimap:ye};function xe(e,t){let{minX:n,minZ:r,width:i,depth:a}=ye.worldBoundsXZ;return[(e-n)/i,(t-r)/a]}function Se(e,t,n){let r=r=>e>=r.min[0]&&e<=r.max[0]&&t>=r.min[1]&&t<=r.max[1]&&n>=r.min[2]&&n<=r.max[2];return t>=q.loftFloorY-.15&&r(pe.loft.box3)?`loft`:r(pe.study.box3)?`study`:r(pe.wellness.box3)?`wellness`:r(pe.living.box3)?`living`:`deck`}var Ce=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],we=be.props.map(e=>e.nodeName),Y=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function X(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function Te(e){return Array.isArray(e)?e:[e]}function Ee(e,t){return Te(e.material).some(e=>t(e.name||``))}function De(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||Ee(e,e=>e===`Mat_Int_Glass_Carafe`)}function Oe(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function ke(e,t){return t||De(e)||Oe(e)?!0:Ee(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function Ae(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||Ee(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function je(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||Ee(e,e=>e===`Mat_Terrace_Tub_Water`)}function Me(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof L?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Ne(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof L)return r;let i=null;return r.traverse(e=>{!i&&e instanceof L&&(i=e)}),i}function Pe(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=Te(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function Fe(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Ie(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof m&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}async function Le(e,t){let n=X(`models/nordic_cabin.glb`,e),r=X(`textures/cabin_lightmap.png`,e),i=0,a=0,o=()=>{t&&t(Math.min(1,Math.max(0,i*.8+a*.2)))};await K.ready;let c=new W;c.setMeshoptDecoder(K);let l=new _,[u,d]=await Promise.all([c.loadAsync(n,e=>{e.lengthComputable&&e.total>0&&(i=Math.min(1,e.loaded/e.total),o())}),l.loadAsync(r,e=>{e.lengthComputable&&e.total>0&&(a=Math.min(1,e.loaded/e.total),o())})]);i=1,a=1,o(),d.name=`cabin_lightmap`,d.colorSpace=``,d.flipY=!1,d.generateMipmaps=!0,d.minFilter=N,d.magFilter=ee,d.wrapS=I,d.wrapT=I,d.needsUpdate=!0;let f=u.scene;f.name=`Nordic_Cabin_Root`;let p={};for(let e of Ce){let t=f.getObjectByName(e);if(t)p[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new s;t.name=e,f.add(t),p[e]=t}}let m={};for(let e of we){let t=f.getObjectByName(e);if(t)m[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new s;t.name=e,f.add(t),m[e]=t}}let h=Me(m.Prop_Vinyl_Player,f,`Prop_Vinyl_Platter`),g=Me(m.Prop_Vinyl_Player,f,`Prop_Vinyl_Tonearm`),v=Me(m.Prop_Pill_Box,f,`Prop_Pill_Box_Lid`),y=Me(m.Prop_Weather_Station,f,`Prop_Weather_Anemometer`),b=Me(m.Prop_Wall_Clock,f,`Clock_Hand_Hour`),x=Me(m.Prop_Wall_Clock,f,`Clock_Hand_Minute`),S=Me(m.Prop_Wall_Clock,f,`Clock_Hand_Second`),C=Ne(m.Prop_Terrace_Tub,f,`Terrace_Tub_Water`),w=Ne(m.Prop_Study_PC,f,`Emissive_PC_Screen_L`),T=Ne(m.Prop_Study_PC,f,`Emissive_PC_Screen_R`),E=[];(m.Prop_Loft_Blinds??f).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&E.push(e)}),E.sort((e,t)=>e.name.localeCompare(t.name));let D={};for(let e of Y)D[e]=[];let O=[],k=new Set,A=[],j=new Set,M=new Map;for(let e of Ce){let t=p[e],n=be.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(e=>{if(!(e instanceof L))return;let t=Pe(e),a=je(e),o=Ae(e),s=De(e),c=Oe(e),l=ke(e,r);if(a)e.castShadow=!1,e.receiveShadow=!1,e.userData.skipLightmap=!0,e.geometry.hasAttribute(`uv1`)&&e.geometry.deleteAttribute(`uv1`);else if(o)e.castShadow=!1,e.receiveShadow=!1,e.userData.skipLightmap=!0,e.userData.isReflectiveMirror=!0,e.geometry.hasAttribute(`uv1`)&&e.geometry.deleteAttribute(`uv1`),j.has(e)||(j.add(e),A.push(e));else if(t!==null||i){let n=t??`cove`;k.has(e)||(k.add(e),Fe(e,n,M),D[n].push(e),O.push(e)),e.castShadow=!1,e.receiveShadow=!1}else if(l){if(e.castShadow=!1,e.receiveShadow=!1,r||s||c){e.renderOrder=2,e.userData.skipLightmap=!0;for(let t of Te(e.material))t.transparent=!0,t.depthWrite=!1}}else e.castShadow=n.castShadow,e.receiveShadow=n.receiveShadow})}p.Col_Walkable.visible=!1;let P=0;return f.traverse(e=>{e instanceof L&&!e.userData.skipLightmap&&!je(e)&&!Ae(e)&&e.geometry.hasAttribute(`uv1`)&&(P+=1)}),{gltf:u,root:f,lightmapTexture:d,groups:p,props:m,propAnimNodes:{vinylPlatter:h,vinylTonearm:g,pillBoxLid:v,weatherAnemometer:y,blindSlats:E,clockHandHour:b,clockHandMinute:x,clockHandSecond:S,terraceTubWater:C,pcScreenLeft:w,pcScreenRight:T},emissives:D,emissiveMeshes:O,mirrorMeshes:A,uv1MeshCount:P,dispose:()=>{let e=new Set,t=new Set,n=new Set;d.dispose(),n.add(d),f.traverse(r=>{if(r instanceof L){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of Te(r.material))Ie(e,t,n)}})}}}var Re=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,ze=`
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
`;function Z(e){return e<0?0:e>1?1:e}function Be(e){let t=Z(e);return t*t*(3-2*t)}function Ve(e){let t=(e%4+4)%4,n=Math.floor(t)%4,r=Be(t-Math.floor(t)),i=[0,0,0,0];return i[n]=1-r,i[(n+1)%4]=r,{spring:i[0],summer:i[1],autumn:i[2],winter:i[3]}}function He(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function Ue(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function We(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function Ge(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new b(e);return n.name=`bollard_pool_radial`,n.colorSpace=l,n.wrapS=I,n.wrapT=I,n.needsUpdate=!0,n}function Ke(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new b(e);return n.name=`plinth_contact_shadow`,n.colorSpace=l,n.wrapS=I,n.wrapT=I,n.needsUpdate=!0,n}var qe=`
attribute vec2 aConeMeta;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vConeMeta;

void main() {
  vUv = uv;
  vConeMeta = aConeMeta;

  vec4 localPosition = vec4(position, 1.0);
  vec3 localNormal = normal;

  #ifdef USE_INSTANCING
    localPosition = instanceMatrix * localPosition;
    // Exact inverse-transpose normal for rigid rotation + non-uniform scale instance matrices.
    mat3 instM3 = mat3(instanceMatrix);
    vec3 c0 = instM3[0];
    vec3 c1 = instM3[1];
    vec3 c2 = instM3[2];
    vec3 invSqNorm = vec3(
      dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
      dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
      dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
    );
    localNormal = instM3 * invSqNorm;
  #endif

  vec4 worldPosition = modelMatrix * localPosition;
  vWorldPos = worldPosition.xyz;

  vec3 worldN = mat3(modelMatrix) * localNormal;
  vWorldNormal = length(worldN) > 1e-5 ? normalize(worldN) : vec3(0.0, 1.0, 0.0);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`,Je=`
uniform vec3 uApexColor;
uniform vec3 uBaseColor;
uniform float uSoffitAlpha;
uniform float uSconceAlpha;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vConeMeta;

void main() {
  // vUv.y: 1.0 at apex (fixture bezel), 0.0 at open bottom rim
  float y = clamp(vUv.y, 0.0, 1.0);
  float apexSoft = smoothstep(1.0, 0.72, y);
  float bottomCurve = smoothstep(0.0, 0.96, y);
  float bottomFade = bottomCurve > 0.0 ? pow(bottomCurve, 2.35) : 0.0;
  float verticalAtten = apexSoft * bottomFade;

  // Soft Fresnel edge fade -> 0 at grazing silhouette angles (eliminates hard cone seams)
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  vec3 norm = normalize(vWorldNormal);
  float ndotv = abs(dot(norm, viewDir));
  float fresnelCurve = smoothstep(0.18, 0.88, ndotv);
  float fresnelEdge = fresnelCurve > 0.0 ? pow(fresnelCurve, 2.8) : 0.0;

  float groupAlpha = mix(uSoffitAlpha, uSconceAlpha, vConeMeta.x);
  float alpha = min(0.06, groupAlpha * vConeMeta.y * verticalAtten * fresnelEdge);
  if (alpha <= 0.0005) discard;

  vec3 mistColor = mix(uBaseColor, uApexColor, smoothstep(0.15, 0.95, y));
  gl_FragColor = vec4(mistColor, alpha);
}
`,Ye=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function Xe(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>0)for(let n of e.emissives.soffit){let e=new v;n.getWorldPosition(e),t.push(e)}else for(let e of q.soffitDownlights)t.push(new v(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>0)for(let t of e.emissives.sconces){let e=new v;t.getWorldPosition(e),n.push(e)}else for(let e of Ye)n.push(new v(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),i=new w(1,1,24,1,!0);i.translate(0,-.5,0);let s=new Float32Array(r*2),c=new h(s,2);i.setAttribute(`aConeMeta`,c);let l={uApexColor:{value:new j(`#ffd498`)},uBaseColor:{value:new j(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},u=new a({name:`Mat_Volumetric_Light_Cones`,vertexShader:qe,fragmentShader:Je,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new o(i,u,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new p,m=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(m,f.matrix),s[m*2]=0,s[m*2+1]=a,m+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(m,f.matrix),s[m*2]=1,s[m*2+1]=.95,m+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(m,f.matrix),s[m*2]=1,s[m*2+1]=.82,m+=1;return d.count=m,d.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:d,uniforms:l,dispose:()=>{i.dispose(),u.dispose()}}}var Ze=512,Qe=256,$e=.167,et=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function tt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function nt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function rt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function it(e,t){let n=new b(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=ee,n.magFilter=ee,n.wrapS=I,n.wrapT=I,n.colorSpace=l,n.needsUpdate=!0,n}function at(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof B?i.clone():new B;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function ot(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=Ze,t.height=Qe;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=Ze,r.height=Qe;let i=r.getContext(`2d`),a=it(t,`PC_Dashboard_Left_Live`),o=it(r,`PC_Dashboard_Right_Live`),s=at(e.propAnimNodes.pcScreenLeft,a,`Mat_Emissive_PC_Screen_L__live`),c=at(e.propAnimNodes.pcScreenRight,o,`Mat_Emissive_PC_Screen_R__live`),l=null,u=null;try{l=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),u=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{l=null,u=null}let d=()=>{let e=new Date;if(l&&u){let t=l.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:u.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},f=(e,t)=>{if(!n)return;let r=n,i=Ze,a=Qe,o=e.time,s=Z(e.dayFactor),c=Z(e.mainLightDimmer),l=Z(e.hearthIntensity),u=rt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1;for(let e=32;e<i;e+=32)r.beginPath(),r.moveTo(e,36),r.lineTo(e,a),r.stroke();r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),tt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),tt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,tt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(nt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,tt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:Z((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:Z((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,tt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(tt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;tt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),tt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},p=e=>{if(!i)return;let t=i,n=Ze,r=Qe,a=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),tt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,tt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let o=d();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(a*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(o.hhmm,26,113);let s=t.measureText(o.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${o.ss}`,26+s+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${o.dateStr}  ·  ASIA/HONG_KONG`,28,134),tt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let c=94.6+.3*Math.sin(a*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${c.toFixed(1)}%`,276,171),t.textAlign=`left`,tt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill();let l=t.createLinearGradient(28,179,276,179);l.addColorStop(0,`#2dd4bf`),l.addColorStop(1,`#34d399`),tt(t,28,179,Math.round(c/100*248),7,3.5),t.fillStyle=l,t.fill();let u=et.length,f=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=et[e],r=e===u-1?Z(n+.015*Math.sin(a*1.2)):n,i=28+e*f,o=230-(r-.55)/.45*34;e===0?t.moveTo(i,o):t.lineTo(i,o)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(Z(et[u-1]+.015*Math.sin(a*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),tt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;tt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}tt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},m=!1,h=0,g=0;return{update:(e,t,n)=>{let r=Z(e.dayFactor),i=R.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));s&&(s.clonedMaterial.emissiveIntensity=i),c&&(c.clonedMaterial.emissiveIntensity=i),m?(h+=Math.min(.25,Math.max(0,t)),h<$e||(h%=$e,typeof document<`u`&&document.hidden||(g===0?(f(e,n),a.needsUpdate=!0,g=1):(p(e),o.needsUpdate=!0,g=0)))):(m=!0,f(e,n),p(e),a.needsUpdate=!0,o.needsUpdate=!0)},dispose:()=>{s&&(s.clonedMaterial.map=null,s.clonedMaterial.emissiveMap=null,s.mesh.material=s.originalMaterial,s.clonedMaterial.dispose()),c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),a.dispose(),o.dispose()}}}function st(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof B)){t.toneMapped=r===`pcScreen`;let e=t.color.clone(),n=r===`atriumPendant`?new j(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new j(`#463f38`):r===`stringBulbs`?new j(`#2b2724`):r===`wellnessHalo`?new j(`#202328`):r===`tubLed`?new j(`#182126`):r===`stepLed`?new j(`#231d19`):r===`hearth`?e.clone():new j(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new j(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function ct(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:Z(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function lt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:Z(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function ut(t,n,i){let o=new s;o.name=`Cabin_Lighting_Rig`,t.add(o),n.shadowMap.enabled=!0,n.shadowMap.type=1;let c=new U(n);c.compileEquirectangularShader();let l=new te,u=c.fromScene(l,.04);l.dispose(),c.dispose(),t.environment=u.texture,t.environmentIntensity=.1,t.background=null;let f={uVoidColor:{value:new j(`#040406`)},uMidColor:{value:new j(`#0c0b10`)},uGlowInner:{value:new j(`#6c2f13`)},uGlowOuter:{value:new j(`#291207`)},uFloorBounce:{value:new j(`#261208`)},uGlowCenter:{value:new E(.14,.8)},uGlowRadii:{value:new E(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},p=new O(2,2),m=new a({name:`Mat_Backdrop_Void`,vertexShader:Re,fragmentShader:ze,uniforms:f,depthWrite:!1,depthTest:!1,toneMapped:!1}),h=new L(p,m);h.name=`Backdrop_Void`,h.frustumCulled=!1,h.renderOrder=-1e3,h.castShadow=!1,h.receiveShadow=!1,o.add(h);let g=new r(9156338,.88);g.name=`Light_Key_Directional`,g.position.set(-11.5,13.5,9.5),g.target.position.set(0,1.4,0),g.castShadow=!0,g.shadow.mapSize.set(2048,2048),g.shadow.camera.left=-11,g.shadow.camera.right=11,g.shadow.camera.top=11,g.shadow.camera.bottom=-11,g.shadow.camera.near=1,g.shadow.camera.far=42,g.shadow.bias=-35e-5,g.shadow.normalBias=.025,g.shadow.radius=2.4,o.add(g),o.add(g.target);let _=new r(8301298,.94);_.name=`Light_Rim_Directional`,_.position.set(-13.5,9.6,-10.2),_.target.position.set(0,2.2,0),_.castShadow=!1,o.add(_),o.add(_.target);let y=new d(2901099,460038,.11);y.name=`Light_Hemisphere_Fill`,o.add(y);let b=new e(0xff6616,8,9.4,2);b.name=`Light_Interior_Hearth`,b.position.set(-3.22,1.04,.5),b.castShadow=!1,o.add(b);let x=new e(0xff9c42,8.4,13.2,2);x.name=`Light_Interior_LivingStudy`,x.position.set(.55,2.55,.18),x.castShadow=!1,o.add(x);let S=new e(0xffb25c,4.4,5.8,2);S.name=`Light_Interior_DeskLamp`,S.position.set(3.52,1.56,-1.96),S.castShadow=!1,o.add(S);let C=new e(0xffa248,7.6,10.5,2);C.name=`Light_Interior_Loft`,C.position.set(2.15,4.48,-1.25),C.castShadow=!1,o.add(C);let w=new e(0xffa754,3.4,6.8,2);w.name=`Light_Exterior_Terrace`,w.position.set(-2.75,4.22,-1.55),w.castShadow=!1,o.add(w);let T=new e(0xffaa4d,2.8,9.2,2);T.name=`Light_Exterior_StringLights`,T.position.set(.35,2.38,3.55),T.castShadow=!1,o.add(T);let D=Ge(),k=new O(1.85,1.85),A=new M({name:`Mat_Bollard_Light_Pool`,map:D,color:new j(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),N=new s;N.name=`Garden_Bollard_Pools`;let P=[];for(let e of q.gardenBollards){let t=new L(k,A);t.name=`Pool_${e.id}`,t.rotation.x=-Math.PI*.5,t.position.set(e.position[0],e.position[1]+.045,e.position[2]),t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=2,N.add(t),P.push(t)}o.add(N);let F=Ke(),I=new O(23.5,22.5),ee=new M({name:`Mat_Plinth_Contact_Shadow`,map:F,transparent:!0,opacity:.72,depthWrite:!1}),z=new L(I,ee);z.name=`Plinth_Contact_Shadow`,z.rotation.x=-Math.PI*.5,z.position.set(0,-.955,0),z.castShadow=!1,z.receiveShadow=!1,z.renderOrder=-10,o.add(z);for(let e of i.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof B&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let V=ot(i),H=st(i),W=Xe(i);o.add(W.mesh);let G={spring:{voidColor:new j(`#05060b`),midColor:new j(`#13111c`),glowInner:new j(`#5a2440`),glowOuter:new j(`#220e1e`),floorBounce:new j(`#15101a`)},summer:{voidColor:new j(`#03060c`),midColor:new j(`#0d1626`),glowInner:new j(`#13354f`),glowOuter:new j(`#08182a`),floorBounce:new j(`#0d1421`)},autumn:{voidColor:new j(`#040406`),midColor:new j(`#0c0b10`),glowInner:new j(`#6c2f13`),glowOuter:new j(`#291207`),floorBounce:new j(`#261208`)},winter:{voidColor:new j(`#03060d`),midColor:new j(`#0d1624`),glowInner:new j(`#15365e`),glowOuter:new j(`#0c192c`),floorBounce:new j(`#0e1726`)}},K={spring:{voidColor:new j(`#354f6c`),midColor:new j(`#8ba3b8`),glowInner:new j(`#d4b4a8`),glowOuter:new j(`#6f859c`),floorBounce:new j(`#3b4552`)},summer:{voidColor:new j(`#274d7a`),midColor:new j(`#7da5cc`),glowInner:new j(`#bfd6ea`),glowOuter:new j(`#5a86b3`),floorBounce:new j(`#364556`)},autumn:{voidColor:new j(`#1b2738`),midColor:new j(`#6f5a4c`),glowInner:new j(`#e8a258`),glowOuter:new j(`#5b3c2b`),floorBounce:new j(`#221d1c`)},winter:{voidColor:new j(`#32455c`),midColor:new j(`#869cb3`),glowInner:new j(`#b6cce0`),glowOuter:new j(`#5d748f`),floorBounce:new j(`#374250`)}},ne=new j(`#8fb5ee`),re=new j(`#84b0f2`),ie=new j(`#8bb6f2`),ae=new j(`#9ec6fc`),oe=new j(`#fff1e0`),se=new j(`#fff7ed`),ce=new j(`#ffc482`),le=new j(`#dcebff`),ue=new v(-11.5,13.5,9.5),de=new v(-10.5,14.2,11),fe=new v(-9.6,16.2,11.4),pe=new v(-13.5,9.8,10.2),J=new v(-11.2,10.4,12.2),me=new j(`#7eaaf2`),he=new j(`#c9dcf2`),ge=new j(`#b8d6f7`),_e=new j(`#e0bfa0`),ve=new j(`#cde0f7`),ye=new j(`#2c446b`),be=new j(`#070506`),xe=new j(`#b7d0ea`),Se=new j(`#a8ccf0`),Ce=new j(`#d6b99c`),we=new j(`#c4d8ed`),Y=new j(`#362d26`),X=new j(`#ff4d12`),Te=new j(`#ff6616`),Ee=new j(`#ff9836`),De=new j(`#ffae52`),Oe=new j(`#4be8dc`),ke=new j(`#84df8e`),Ae=new j(`#ffce92`),je=new j(`#e6f2ff`),Me=new j(`#34ebdc`),Ne=new j(`#5be89d`),Pe=new j,Fe=new j,Ie=new j,Le=new j,Be=new v,qe=!1,Je=!1,Ye=0,Ze=1,Qe=1,$e=1,et=1,tt=1,nt=1,rt=1,it=0,at=e=>{if(Je&&e===qe)return;qe=e;let t=e?1024:2048;(g.shadow.mapSize.x!==t||g.shadow.mapSize.y!==t)&&(g.shadow.mapSize.set(t,t),g.shadow.map&&(g.shadow.map.dispose(),g.shadow.map=null),g.shadow.needsUpdate=!0),g.shadow.radius=e?1.8:2.4};return{group:o,keyLight:g,rimLight:_,hemiLight:y,backdropMesh:h,update:e=>{let n=Z(e.dayFactor),r=Z(e.mainLightDimmer),a=Z(e.hearthIntensity),o=Z(e.blindsOpen),s=Z(e.cutawayFactor),c=e.time,l=e.atriumPendantOn!==!1,u=e.terraceTubOn!==!1,d=e.stringLightsOn!==!1,p=e.wellnessMirrorMode??1,m=p===0?0:1,h=+(p===2),v=0;if(!Je)at(e.isMobile),Ze=+!!e.deskLampOn,Qe=+!!e.bedsideLampOn,$e=+!!e.gardenLightsOn,et=+!!l,tt=+!!u,nt=+!!d,rt=m,it=h,Ye=c,Je=!0;else{e.isMobile!==qe&&at(e.isMobile),v=Math.min(.1,Math.max(0,c-Ye)),Ye=c;let t=1-Math.exp(-10*v);Ze+=(+!!e.deskLampOn-Ze)*t,Qe+=(+!!e.bedsideLampOn-Qe)*t,$e+=(+!!e.gardenLightsOn-$e)*t,et+=(+!!l-et)*t,tt+=(+!!u-tt)*t,nt+=(+!!d-nt)*t,rt+=(m-rt)*t,it+=(h-it)*t}let E=Ve(e.seasonValue);He(Pe,G.spring.voidColor,G.summer.voidColor,G.autumn.voidColor,G.winter.voidColor,E),He(Fe,K.spring.voidColor,K.summer.voidColor,K.autumn.voidColor,K.winter.voidColor,E),f.uVoidColor.value.copy(Pe).lerp(Fe,n),He(Pe,G.spring.midColor,G.summer.midColor,G.autumn.midColor,G.winter.midColor,E),He(Fe,K.spring.midColor,K.summer.midColor,K.autumn.midColor,K.winter.midColor,E),f.uMidColor.value.copy(Pe).lerp(Fe,n),He(Pe,G.spring.glowInner,G.summer.glowInner,G.autumn.glowInner,G.winter.glowInner,E),He(Fe,K.spring.glowInner,K.summer.glowInner,K.autumn.glowInner,K.winter.glowInner,E),f.uGlowInner.value.copy(Pe).lerp(Fe,n),He(Pe,G.spring.glowOuter,G.summer.glowOuter,G.autumn.glowOuter,G.winter.glowOuter,E),He(Fe,K.spring.glowOuter,K.summer.glowOuter,K.autumn.glowOuter,K.winter.glowOuter,E),f.uGlowOuter.value.copy(Pe).lerp(Fe,n),He(Pe,G.spring.floorBounce,G.summer.floorBounce,G.autumn.floorBounce,G.winter.floorBounce,E),He(Fe,K.spring.floorBounce,K.summer.floorBounce,K.autumn.floorBounce,K.winter.floorBounce,E),f.uFloorBounce.value.copy(Pe).lerp(Fe,n),f.uDayFactor.value=n;let D=Ue(.92,.86,1.12,.9,E);f.uGlowStrength.value=R.lerp(D,.72,n);let O=E.winter*n*.04;t.environmentIntensity=R.lerp(.1,.46,n)+O+s*.03,He(Pe,ne,re,ie,ae,E),He(Fe,oe,se,ce,le,E),g.color.copy(Pe).lerp(Fe,n),We(Be,de,fe,pe,J,E),g.position.copy(ue).lerp(Be,n);let k=Ue(.86,.82,.88,1.14,E),j=Ue(2.85,2.95,3.1,2.75,E);g.intensity=R.lerp(k,j,n),He(Ie,he,ge,_e,ve,E),_.color.copy(me).lerp(Ie,n),_.intensity=R.lerp(.94,.84,n),He(Le,xe,Se,Ce,we,E),y.color.copy(ye).lerp(Le,n),y.groundColor.copy(be).lerp(Y,n),y.intensity=R.lerp(.11,.44,n);let M=1-.58*n,F=a>.005?a**.78:0,I=a>.01?a**1.55:0,L=.55+.45*I,z=1+L*(.11*Math.sin(c*7.3)+.07*Math.sin(c*13.7+1.1)+.04*Math.sin(c*23.1+2.4)),B=Z((z-.82)/.38),U=.38*F+.62*a;b.intensity=U*8*z*(1-.45*n),Pe.copy(X).lerp(Te,I),b.color.copy(Pe).lerp(Ee,B*(.35+.65*I)),b.position.set(-3.22+.04*L*Math.sin(c*9.1),1.04+.03*L*Math.sin(c*11.4+.7),.5+.03*L*Math.cos(c*8.3)),x.intensity=(r*7.6+et*1.15+U*1.15)*M*(1+s*.28),S.intensity=Ze*4.4*(1-.48*n);let te=r*.42+Qe*.58,q=1+(1-o)*.12;C.intensity=te*7.6*M*q*(1+s*.28),w.intensity=(r*2.25+tt*1.65)*(1-.72*n)*(1-.35*s);let Re=e.isMobile?2.1:2.8;T.intensity=nt*Re*(1-.76*n);let ze=1-.82*n,Ge=$e*.58*ze;if(A.opacity=Ge,N.visible=Ge>.008,N.visible){let e=.86+.14*$e;for(let t=0;t<P.length;t+=1){let n=e*(1+.015*Math.sin(c*1.4+t*.9));P[t].scale.set(n,n,1)}}ee.opacity=R.lerp(.68,.84,n);let Ke=R.lerp(1,.36,n),Xe=R.lerp(1,.42,n),ot=R.lerp(1,.62,n),st=R.lerp(1,.58,n),ut=1+.13*Math.sin(c*3.1)+.07*Math.sin(c*7.4+.6),dt=1+.2*Math.sin(c*9.5)+.12*Math.sin(c*17.3+.9),ft=1+.08*Math.sin(c*5.7)+.05*Math.sin(c*12.1+1.4);ct(H.hearth,F*3.55*ut*ot);let pt=a>.01;for(let e=0;e<i.emissives.flames.length;e+=1)i.emissives.flames[e].visible=pt;ct(H.flames,I*4.15*dt*ot,I);let mt=1-.58*s;ct(H.soffit,r*3.45*Ke*mt,r),ct(H.stepLed,r*2.85*Ke,r),ct(H.cove,r*2.85*Ke,r),ct(H.dimmerHalo,(.32+.68*r)*2.35*st,.32+.68*r),ct(H.floorLamp,r*2.95*Xe,r);let ht=Math.max($e*.9,r*.65);ct(H.deckLantern,ht*2.65*ft*Ke,ht),ct(H.bollard,$e*4.9*Ke,$e),ct(H.deskLamp,Ze*3.15*Xe,Ze),ct(H.bedsideLamp,Qe*2.95*Xe,Qe);let gt=1.85*(.45+.55*r)*R.lerp(1,.58,n);ct(H.atriumPendant,R.lerp(.04,gt,et),et);let _t=R.lerp(1,.72,n);if(e.espressoBrewing){let e=.5+.5*Math.sin(c*7.2);Pe.copy(De).lerp(Oe,e);let t=(1.92+.56*e)*_t;lt(H.espressoLed,Pe,t,1)}else e.espressoCupReady?lt(H.espressoLed,ke,1.6*_t,1):lt(H.espressoLed,De,.9*_t,.85);ct(H.tubLed,R.lerp(2.3,.9,n)*tt,tt),Fe.copy(Ae).lerp(je,it);let vt=R.lerp(2.35,2.55,it),yt=R.lerp(1.55,1.75,it);lt(H.wellnessHalo,Fe,R.lerp(vt,yt,n)*rt,rt);let bt=R.lerp(3,1.15,n);ct(H.stringBulbs,R.lerp(.02,bt,nt),nt);let xt=2.05+.16*Math.sin(c*5.2+.7)+.09*Math.sin(c*11.7+2.1);ct(H.mantelCandles,xt*R.lerp(1,.52,n),1),ct(H.sconces,R.lerp(2.4,.5,n)*$e,$e),V.update(e,v,E);let St=e.pillTakenToday?1+.03*Math.sin(c*1.2):1+.12*Math.sin(c*2.4);Ie.copy(e.pillTakenToday?Ne:Me),lt(H.pillLed,Ie,(e.pillTakenToday?1.85:2.25)*St*st);let Ct=1+.1*Math.sin(c*2.2+1);ct(H.weatherRing,2.45*Ct*st);let wt=e.vinylPlaying===!1?.45:1,Tt=1+.06*Math.sin(c*2.6+.4);ct(H.vinylLed,2.3*wt*Tt*st);let Et=(1-n)*(1-s),Dt=(.25+.75*r)*Z(r/.05),Ot=Math.min(.05,.044*Et*Dt),kt=Math.min(.06,.052*Et*(.25+.75*r)*$e);W.uniforms.uSoffitAlpha.value=Ot,W.uniforms.uSconceAlpha.value=kt,W.mesh.visible=Ot>.002||kt>.002},setQuality:at,dispose:()=>{t.remove(o),t.environment===u.texture&&(t.environment=null),u.dispose(),W.dispose(),V.dispose(),p.dispose(),m.dispose(),k.dispose(),A.dispose(),D.dispose(),I.dispose(),ee.dispose(),F.dispose(),g.shadow.map&&(g.shadow.map.dispose(),g.shadow.map=null)}}}var dt=1.08,ft=.78,pt=1.08,mt=.26,ht=.62,gt=.3,_t=.48;function vt(e,t,n,r){let i=r?.isMobile??!1,a=e.capabilities.isWebGL2,o=i||!a?0:4;e.toneMapping=0,e.toneMappingExposure=r?.exposure??dt;let s=new ae(e,{frameBufferType:c,multisampling:o}),l=new ie(t,n),u=new le({mipmapBlur:!0,luminanceThreshold:r?.bloomThreshold??pt,luminanceSmoothing:r?.bloomSmoothing??mt,intensity:r?.bloomIntensity??ft,radius:r?.bloomRadius??ht,resolutionScale:.5}),d=new re({mode:oe.AGX}),f=new ce({offset:r?.vignetteOffset??gt,darkness:r?.vignetteDarkness??_t}),p=new se(n,u,d,f);s.addPass(l),s.addPass(p);let m=!1,h=!1;return{composer:s,bloomEffect:u,toneMappingEffect:d,vignetteEffect:f,render:r=>{h||(m?e.render(t,n):s.render(r))},resize:(e,t)=>{if(h)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));s.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(e.toneMappingExposure=t.exposure),t.bloomIntensity!==void 0&&(u.intensity=t.bloomIntensity),t.bloomThreshold!==void 0&&(u.luminanceMaterial.threshold=t.bloomThreshold),t.bloomSmoothing!==void 0&&(u.luminanceMaterial.smoothing=t.bloomSmoothing),t.bloomRadius!==void 0&&(u.mipmapBlurPass.radius=t.bloomRadius),t.vignetteOffset!==void 0&&(f.offset=t.vignetteOffset),t.vignetteDarkness!==void 0&&(f.darkness=t.vignetteDarkness)},setBypass:t=>{m=t,e.toneMapping=t?6:0},isBypassed:()=>m,dispose:()=>{h||(h=!0,u.dispose(),d.dispose(),f.dispose(),p.dispose(),l.dispose(),s.dispose())}}}var yt=new Set([`Cabin_Static`,`Roof_Detachable`,`Tree_Trunks`]),bt=new Set([`Lights_Emissive`,`Col_Walkable`]),xt=new j(`#4f76b8`),St=[new j(`#9cc4f0`),new j(`#86bcf4`),new j(`#a4b8d6`),new j(`#b6d2f5`)],Ct=[.85,.92,.78,.9],wt=.24,Tt=new j(1,.56,.22),Et=new j(1,.36,.09),Dt=new j,Ot=new j,kt=new v,At=new v,jt=new v,Mt=new v;function Nt(e){return e<0?0:e>1?1:e}function Pt(e,t,n){let r=Nt((n-e)/(t-e));return r*r*(3-2*r)}function Ft(e){return(e%4+4)%4}function It(e){return e<=.92?1-Pt(.38,.88,e):e>=3.25?Pt(3.3,3.85,e):0}function Lt(e){return e<2?0:e<=3?Pt(2.15,2.95,e):1-Pt(3.05,3.88,e)}function Rt(e){return e<2.2?0:e<=3?Pt(2.3,2.96,e):1-Pt(3.04,3.7,e)}var zt=`
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}
`,Bt=`
${zt}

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
  vec3 grid = worldPos * 240.0 + viewDirW * 1.45;
  vec3 crystalCell = floor( grid );
  float radialFalloff = smoothstep( 0.42, 0.05, length( fract( grid ) - 0.5 ) );
  float cellRand = fract( sin( dot( crystalCell, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 );
  float microFacet = smoothstep( 0.93, 0.996, cellRand ) * radialFalloff;
  float viewSparkle = pow( max( dot( reflDir, viewDirW ), 0.0 ), 18.0 );
  vec3 glintTint = mix( vec3( 0.78, 0.90, 1.0 ), vec3( 1.0, 0.98, 0.95 ), dayFactor );
  float energy = ( viewSparkle * 1.25 + 0.16 ) * microFacet * mask * mix( 0.58, 0.95, dayFactor ) * 0.55;
  return glintTint * energy;
}
`,Vt=`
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
`,Ht=`
vec3 foliageClusterCenter = aFoliageMeta.xyz;
float foliageWindWeight = aFoliageMeta.w;

vec3 foliageCardWorldCenter = ( modelMatrix * vec4( foliageClusterCenter, 1.0 ) ).xyz;
vFoliageCardRand = seasonHash31( floor( foliageCardWorldCenter * 12.0 + vec3( 0.5 ) ) );

// 1) Deciduous winter twig pull-in (gentle contraction around each card's twig center)
if ( uIsDeciduous > 0.5 && uDeciduousShrink > 0.001 ) {
  float winterClusterScale = mix( 1.0, 0.56, uDeciduousShrink );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * winterClusterScale;
}

// 2) Spring micro-bloom gentle blossoming bud growth
if ( uSpecies > 3.5 ) {
  float bloomBudScale = mix( 0.35, 1.0, smoothstep( 0.10, 0.55, uSpringWeight ) );
  transformed = foliageClusterCenter + ( transformed - foliageClusterCenter ) * bloomBudScale;
}

// 3) Scale-safe world-meter organic wind sway + delicate leaf-tip flutter
vec3 foliageWorldSeed = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float baseWorldAmp = uSpecies > 3.5 ? 0.018 : ( uSpecies > 2.5 ? 0.028 : 0.042 );
float windAmpMeters = mix( baseWorldAmp, baseWorldAmp * 0.52, uDeciduousShrink * uIsDeciduous ) * uWindStrength * foliageWindWeight;
float windPhase = uTime * ( 1.32 + 0.34 * uWindStrength ) + foliageWorldSeed.x * 0.72 + foliageWorldSeed.z * 0.61 + vFoliageCardRand * 1.9;
float windGust = sin( windPhase ) + 0.42 * sin( windPhase * 2.13 + foliageWorldSeed.y * 0.85 );
float windCross = cos( windPhase * 0.83 + foliageWorldSeed.z * 0.91 ) * 0.65;
float leafFlutter = sin( uTime * 3.4 + foliageWorldSeed.x * 4.3 + foliageWorldSeed.y * 3.7 + vFoliageCardRand * 6.2831 ) * 0.22;

vec3 worldWindOffset = vec3(
  ( windGust + leafFlutter ) * windAmpMeters,
  sin( windPhase * 1.67 + foliageWorldSeed.x ) * windAmpMeters * 0.22,
  ( windCross - leafFlutter * 0.7 ) * windAmpMeters
);

// Convert world-meter displacement cleanly into quantized local space
mat3 folM3 = mat3( modelMatrix );
vec3 localWindOffset = vec3(
  dot( worldWindOffset, folM3[0] ) / max( dot( folM3[0], folM3[0] ), 1e-6 ),
  dot( worldWindOffset, folM3[1] ) / max( dot( folM3[1], folM3[1] ), 1e-6 ),
  dot( worldWindOffset, folM3[2] ) / max( dot( folM3[2], folM3[2] ), 1e-6 )
);
transformed += localWindOffset;
`,Ut=`
#ifdef USE_ALPHATEST
  float foliageCutoff = alphaTest;
  if ( uSpecies > 3.5 ) {
    foliageCutoff = mix( 1.05, alphaTest, smoothstep( 0.12, 0.44, uSpringWeight ) );
  } else if ( uIsDeciduous > 0.5 && uWinterWeight > 0.01 ) {
    float dropCurve = smoothstep( 0.25, 0.95, uWinterWeight );
    foliageCutoff = mix( alphaTest, 0.96, dropCurve );
    float dropNoise = seasonNoise3D( vSeasonWorldPos * 3.8 + vec3( 5.3, 1.9, 8.7 ) );
    float cardKeep = smoothstep( 0.78, 0.98, vFoliageCardRand );
    diffuseColor.a -= dropCurve * ( ( 1.0 - cardKeep * 0.35 ) * 0.62 + dropNoise * 0.26 );
  }
  #ifdef ALPHA_TO_COVERAGE
    float foliageAlphaFw = max( fwidth( diffuseColor.a ), 0.001 );
    diffuseColor.a = smoothstep( foliageCutoff, foliageCutoff + foliageAlphaFw, diffuseColor.a );
    if ( diffuseColor.a <= 0.001 ) discard;
  #else
    if ( diffuseColor.a < foliageCutoff ) discard;
  #endif
#endif
`,Wt=`
// Returns vec4( dropHeadMask, trailMask, upperCoolRim, lowerWarmGlint )
vec4 seasonGlassRainLayer( vec2 paneXY, float time, float colDensity, float rowHeight, float seedOffset ) {
  vec2 grid = vec2( paneXY.x * colDensity, paneXY.y / max( rowHeight, 0.05 ) );
  float colIdx = floor( grid.x );
  float colHash = seasonHash31( vec3( colIdx, seedOffset, 17.3 ) );
  float colHash2 = seasonHash31( vec3( colIdx + 31.7, seedOffset * 1.7, 9.1 ) );

  float speed = 0.52 + 0.56 * colHash;
  float tFlow = time * speed + colHash2 * 13.7;
  float meander = sin( paneXY.y * 5.6 + colHash * 6.2831 ) * 0.13
                + sin( paneXY.y * 12.8 + colHash2 * 6.2831 ) * 0.055;

  vec2 uv = vec2( fract( grid.x ) - 0.5 + meander, fract( grid.y + tFlow ) );
  float rowIdx = floor( grid.y + tFlow );
  float cellRand = seasonHash31( vec3( colIdx, rowIdx, seedOffset + 5.2 ) );
  float activeDrop = step( 0.44, cellRand );

  float dropY = 0.18 + 0.64 * fract( cellRand * 7.31 );
  vec2 headDelta = vec2( uv.x, ( uv.y - dropY ) * 1.85 );
  float headDist = length( headDelta );
  float headRadius = mix( 0.11, 0.17, fract( cellRand * 19.1 ) );
  float headMask = smoothstep( headRadius, headRadius * 0.24, headDist ) * activeDrop;

  float behindHead = smoothstep( dropY - 0.02, dropY + 0.05, uv.y )
                   * ( 1.0 - smoothstep( dropY + 0.12, min( 0.99, dropY + 0.66 ), uv.y ) );
  float trailWidth = mix( 0.052, 0.020, clamp( ( uv.y - dropY ) * 1.65, 0.0, 1.0 ) );
  float trailCore = smoothstep( trailWidth, trailWidth * 0.15, abs( uv.x ) ) * behindHead * activeDrop;
  float trailBeadCell = fract( uv.y * 14.0 + cellRand * 5.0 ) - 0.5;
  float trailBead = smoothstep( 0.34, 0.08, length( vec2( uv.x * 16.0, trailBeadCell * 1.4 ) ) ) * behindHead * activeDrop;
  float trailMask = max( trailCore * 0.44, trailBead * 0.70 );

  float upperCoolRim = smoothstep( -0.02, 0.085, headDelta.y ) * headMask;
  float lowerWarmGlint = smoothstep( -0.02, 0.085, -headDelta.y ) * headMask;

  return vec4( headMask, trailMask, upperCoolRim, lowerWarmGlint );
}

float seasonGlassRainMicroBeads( vec2 paneXY, float time ) {
  vec2 g = paneXY * 26.0;
  vec2 cell = floor( g );
  vec2 f = fract( g ) - 0.5;
  float r1 = seasonHash31( vec3( cell, 2.3 ) );
  float r2 = seasonHash31( vec3( cell, 8.7 ) );
  float r3 = seasonHash31( vec3( cell, 15.1 ) );
  vec2 offset = ( vec2( r1, r2 ) - 0.5 ) * 0.54;
  float rad = mix( 0.055, 0.145, r3 );
  float pulse = 0.80 + 0.20 * sin( time * 0.55 + r1 * 6.2831 );
  return smoothstep( rad, rad * 0.25, length( f - offset ) ) * step( 0.50, r3 ) * pulse;
}
`;function Gt(){let e=q.floors.groundCabin.box,t=q.floors.loftMezzanine.footprint,n=q.roof.slopePlane,r=q.groundCeilingY,i=(e.min[0]+.04).toFixed(3),a=(e.max[0]-.04).toFixed(3),o=(e.min[2]+.04).toFixed(3),s=(e.max[2]-.12).toFixed(3),c=(e.min[1]-.06).toFixed(3),l=(r+.1).toFixed(3),u=(t.min[0]+.04).toFixed(3),d=(t.max[0]-.04).toFixed(3),f=(t.min[2]+.04).toFixed(3),p=(t.max[2]-.12).toFixed(3),m=(r+.04).toFixed(3),h=i,g=s,_=n.referenceZ.toFixed(4);return`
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
`}var Kt=Gt();function qt(e,t){let n=e.getAttribute(`position`),r=n.count,i=new Float32Array(r*3),a=new Int32Array(r);for(let e=0;e<r;e++)a[e]=e;let o=e=>{let t=e;for(;a[t]!==t;)t=a[t];let n=e;for(;a[n]!==t;){let e=a[n];a[n]=t,n=e}return t},s=(e,t)=>{let n=o(e),r=o(t);n!==r&&(a[r]=n)},c=new Map;for(let e=0;e<r;e++){kt.fromBufferAttribute(n,e).applyMatrix4(t);let r=kt.x,a=kt.y,o=kt.z;i[e*3]=r,i[e*3+1]=a,i[e*3+2]=o;let l=`${Math.round(r*500)},${Math.round(a*500)},${Math.round(o*500)}`,u=c.get(l);u===void 0?c.set(l,e):s(u,e)}let l=e.getIndex();if(l){let e=l.array;for(let t=0;t+2<e.length;t+=3){let n=e[t],r=e[t+1],i=e[t+2];s(n,r),s(r,i)}}else for(let e=0;e+2<r;e+=3)s(e,e+1),s(e+1,e+2);let u=new Map,d=new Int32Array(r),f=0;for(let e=0;e<r;e++){let t=o(e),n=u.get(t);n===void 0&&(n=f++,u.set(t,n)),d[e]=n}return{componentOf:d,componentCount:f,worldPositions:i}}function Jt(e,t,n){if(t.hasAttribute(`aFoliageMeta`))return;let r=t.getAttribute(`position`);if(!r)return;let i=r.count,{componentOf:a,componentCount:o,worldPositions:s}=qt(t,e.matrixWorld),c=1/0,l=-1/0,u=new Float64Array(o),d=new Float64Array(o),f=new Float64Array(o),p=new Float32Array(o),m=new Float32Array(o),h=new Uint32Array(o);p.fill(1/0),m.fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3+1];t<c&&(c=t),t>l&&(l=t);let n=a[e];u[n]=u[n]+r.getX(e),d[n]=d[n]+r.getY(e),f[n]=f[n]+r.getZ(e),t<p[n]&&(p[n]=t),t>m[n]&&(m[n]=t),h[n]=h[n]+1}let g=Math.max(l-c,.25),_=new Float32Array(o*3);for(let e=0;e<o;e++){let t=1/Math.max(1,h[e]);_[e*3]=u[e]*t,_[e*3+1]=d[e]*t,_[e*3+2]=f[e]*t}let v=new Float32Array(i*4),b=n===3||n===4;for(let e=0;e<i;e++){let t=s[e*3+1],n=a[e],r=Nt((t-c)/g),i;if(b){let e=Math.max(m[n]-p[n],.08),a=Nt((t-p[n])/e);i=a*a*(.36+.34*r)}else i=.28+.72*r;let o=e*4;v[o]=_[n*3],v[o+1]=_[n*3+1],v[o+2]=_[n*3+2],v[o+3]=i}t.setAttribute(`aFoliageMeta`,new y(v,4))}function Yt(e,t){if(t.hasAttribute(`aSnowBaseY`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,i=new Float32Array(r),{componentOf:a,componentCount:o,worldPositions:s}=qt(t,e.matrixWorld);if(o>1){let e=new Float32Array(o);e.fill(1/0);for(let t=0;t<r;t++){let r=a[t],i=n.getY(t);i<e[r]&&(e[r]=i)}for(let t=0;t<r;t++)i[t]=e[a[t]]}else{let e=new Map,t=Array(r);for(let i=0;i<r;i++){let r=s[i*3],a=s[i*3+2],o=`${Math.round(r*200)},${Math.round(a*200)}`;t[i]=o;let c=n.getY(i),l=e.get(o);(l===void 0||c<l)&&e.set(o,c)}for(let a=0;a<r;a++)i[a]=e.get(t[a])??n.getY(a)}t.setAttribute(`aSnowBaseY`,new y(i,1))}function Xt(e,t){if(t.hasAttribute(`aPaneMetrics`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,{componentOf:i,componentCount:a,worldPositions:o}=qt(t,e.matrixWorld),s=1/0,c=-1/0,l=1/0,u=-1/0,d=1/0,f=-1/0,p=new Float32Array(a),m=new Float32Array(a),h=new Float32Array(a),g=new Float32Array(a),_=new Float32Array(a),v=new Float32Array(a);p.fill(1/0),m.fill(-1/0),h.fill(1/0),g.fill(-1/0),_.fill(1/0),v.fill(-1/0);for(let e=0;e<r;e++){let t=o[e*3],n=o[e*3+1],r=o[e*3+2],a=i[e];t<p[a]&&(p[a]=t),t>m[a]&&(m[a]=t),n<h[a]&&(h[a]=n),n>g[a]&&(g[a]=n),r<_[a]&&(_[a]=r),r>v[a]&&(v[a]=r),t<s&&(s=t),t>c&&(c=t),n<l&&(l=n),n>u&&(u=n),r<d&&(d=r),r>f&&(f=r)}let b=Math.max(c-s,.25),x=Math.max(u-l,.25),S=Math.max(f-d,.25),C=new Float32Array(r*4);for(let e=0;e<r;e++){let t=o[e*3],n=o[e*3+1],r=o[e*3+2],a=i[e],c=m[a]-p[a],u=g[a]-h[a],f=v[a]-_[a],y,w,T,E;if(u>=.08&&Math.max(c,f)>=.08){let e=c>=f;T=e?c:f,E=u,y=Nt(((e?t:r)-(e?p[a]:_[a]))/T),w=Nt((n-h[a])/E)}else{let e=b>=S;T=e?b:S,E=x,y=Nt(((e?t:r)-(e?s:d))/T),w=Nt((n-l)/E)}let D=e*4;C[D]=y,C[D+1]=w,C[D+2]=T,C[D+3]=E}t.setAttribute(`aPaneMetrics`,new y(C,4))}function Zt(e,t){if(t.hasAttribute(`aStairGlassEdge`))return;let n=t.getAttribute(`position`),r=t.getAttribute(`normal`);if(!n)return;let i=n.count,{componentOf:a,componentCount:o,worldPositions:s}=qt(t,e.matrixWorld),c=new Float32Array(o).fill(1/0),l=new Float32Array(o).fill(-1/0),u=new Float32Array(o).fill(1/0),d=new Float32Array(o).fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3],n=s[e*3+2],r=a[e];t<c[r]&&(c[r]=t),t>l[r]&&(l[r]=t),n<u[r]&&(u[r]=n),n>d[r]&&(d[r]=n)}let f=new Float32Array(o).fill(1/0),p=new Float32Array(o).fill(-1/0),m=new Float32Array(o).fill(1/0),h=new Float32Array(o).fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3],n=s[e*3+1],r=s[e*3+2],i=a[e],o=l[i]-c[i]>=d[i]-u[i];(o?t:r)<.5*(o?c[i]+l[i]:u[i]+d[i])?(n<f[i]&&(f[i]=n),n>p[i]&&(p[i]=n)):(n<m[i]&&(m[i]=n),n>h[i]&&(h[i]=n))}let g=new Float32Array(i*4);for(let t=0;t<i;t++){let n=s[t*3],i=s[t*3+1],o=s[t*3+2],_=a[t],v=l[_]-c[_],y=d[_]-u[_],b=v>=y,x=Math.max(b?v:y,.25),S=Nt(((b?n:o)-(b?c[_]:u[_]))/x),C=f[_]+(m[_]-f[_])*S,w=p[_]+(h[_]-p[_])*S,T=Nt((i-C)/Math.max(w-C,.08)),E=0;r&&(kt.fromBufferAttribute(r,t).transformDirection(e.matrixWorld),Math.abs(b?kt.z:kt.x)<.72&&(E=1));let D=t*4;g[D]=E,g[D+1]=S,g[D+2]=T,g[D+3]=x}t.setAttribute(`aStairGlassEdge`,new y(g,4))}function Qt(e,t,n){return e.includes(t)?e.replace(t,n):e}function $t(e,t,n){if(e.userData.__seasonStaticPatched)return;e.userData.__seasonStaticPatched=!0,e.lightMap=t,e.lightMapIntensity=0,(e.name===`Mat_Basalt_Stone`||e.name===`Mat_Basalt_Charcoal`)&&(e.envMapIntensity=Math.min(e.envMapIntensity,.78),e instanceof z&&(e.specularIntensity=Math.min(e.specularIntensity,.54),e.clearcoat=0));let r=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${r}|nordic-season-static-v2`;let i=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{i&&i(e,t),e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uRainIntensity=n.uRainIntensity,e.uniforms.uStringLightsGlow=n.uStringLightsGlow,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uGardenGlow=n.uGardenGlow,e.uniforms.uBlindsOpen=n.uBlindsOpen,e.uniforms.uSkyBounceColor=n.uSkyBounceColor,e.uniforms.uSkyBounceStrength=n.uSkyBounceStrength,e.uniforms.uWarmSpillColor=n.uWarmSpillColor,e.uniforms.uHearthSpillColor=n.uHearthSpillColor,e.vertexShader=Qt(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Qt(e.vertexShader,`#include <worldpos_vertex>`,`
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
`),e.fragmentShader=Qt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uRainIntensity;
uniform float uStringLightsGlow;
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

${Bt}
${Kt}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 seasonLm = vec3( 1.0, 0.0, 0.0 );
#ifdef USE_LIGHTMAP
  seasonLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif

vec3 seasonEffNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonEffNormal = -seasonEffNormal;
}

float seasonExtMask = seasonExteriorMask( vSeasonWorldPos );
float seasonSnowMask = 0.0;
if ( uWinterWeight > 0.005 && seasonExtMask > 0.001 ) {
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

// Subtle exterior wet darkening only when raining on unfrozen surfaces
float seasonWetMask = 0.0;
if ( uRainIntensity > 0.01 && seasonExtMask > 0.001 ) {
  float wetUp = smoothstep( 0.12, 0.80, dot( seasonEffNormal, vec3( 0.0, 1.0, 0.0 ) ) );
  seasonWetMask = uRainIntensity * seasonExtMask * wetUp * ( 1.0 - seasonSnowMask ) * ( 1.0 - smoothstep( 0.35, 0.85, uWinterWeight ) );
  diffuseColor.rgb *= mix( 1.0, 0.86, seasonWetMask );
}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
roughnessFactor = mix( roughnessFactor, max( 0.16, roughnessFactor * 0.52 ), seasonWetMask * 0.65 );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
  irradiance += uSkyBounceColor * ( seasonLm.g * uSkyBounceStrength );
#endif
`),e.fragmentShader=Qt(e.fragmentShader,`#include <aomap_fragment>`,`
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

  // Channel B: Dynamic Cycles 2500K molten-gold interior, fireplace, blinds, garden & string-lights spill
  float daySpillDamp = mix( 1.0, 0.50, uDayFactor );
  float hearthDist = length( vSeasonWorldPos - vec3( -3.72, 1.05, 0.50 ) );
  float hearthProximity = smoothstep( 6.4, 0.6, hearthDist );

  // Loft panoramic window spill (upper east exterior + wellness canopy) gated by blinds
  float loftWindowMask = smoothstep( 2.85, 3.25, vSeasonWorldPos.y ) * smoothstep( 0.0, 0.75, vSeasonWorldPos.x ) * seasonExtMask;
  float blindsGate = mix( 0.78 + 0.22 * uBlindsOpen, 0.22 + 0.78 * uBlindsOpen, loftWindowMask );

  // Garden bollard / stone step / outer yard zone
  float yardDist = max(
    smoothstep( 3.2, 4.9, vSeasonWorldPos.z ),
    max( smoothstep( 4.35, 5.6, abs( vSeasonWorldPos.x ) ), smoothstep( -3.15, -4.4, vSeasonWorldPos.z ) )
  );

  // Edison string lights warm spill across front/east decks & upper terrace rails
  float deckStringZone = seasonExtMask
    * smoothstep( -5.2, -3.8, vSeasonWorldPos.x ) * smoothstep( 6.0, 4.4, vSeasonWorldPos.x )
    * smoothstep( -3.4, 1.4, vSeasonWorldPos.z ) * smoothstep( 5.6, 2.6, vSeasonWorldPos.z )
    * ( 1.0 - smoothstep( 3.8, 5.0, vSeasonWorldPos.y ) );

  float interiorTerm = uInteriorWarmth * 2.95 * blindsGate;
  float fireplaceTerm = uFireplaceGlow * ( 0.45 + 2.05 * hearthProximity );
  float gardenTerm = uGardenGlow * ( 0.18 + 1.55 * max( yardDist, seasonExtMask * 0.55 ) );
  float stringLightsTerm = uStringLightsGlow * deckStringZone * 0.42;
  float totalSpillEnergy = ( interiorTerm + fireplaceTerm + gardenTerm + stringLightsTerm ) * daySpillDamp;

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
`)},e.needsUpdate=!0}function en(e,t,n,r){if(e.userData.__seasonFoliagePatched)return;e.userData.__seasonFoliagePatched=!0,e.color.setRGB(1,1,1),e.side=2,e.alphaTest=.45,e.transparent=!1,e.alphaToCoverage=!r;let i=+(t===1||t===2),a={value:t},o={value:i},s=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${s}|nordic-season-foliage-v2`;let c=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{c&&c(e,t),e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uSpringWeight=n.uSpringWeight,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uSpecies=a,e.uniforms.uIsDeciduous=o,e.vertexShader=Qt(e.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aFoliageMeta;

uniform float uTime;
uniform float uSpringWeight;
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
varying float vFoliageCardRand;

${zt}
`),e.vertexShader=Qt(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vSeasonTipFactor = aFoliageMeta.w;
${Ht}
`),e.vertexShader=Qt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonFolWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonFolWp.xyz;
vec3 seasonFolNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonFolNormRaw ) > 1e-5 ? normalize( seasonFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uSeason;
uniform float uDayFactor;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
varying float vSeasonTipFactor;
varying float vFoliageCardRand;

${Bt}
${Vt}

void seasonGetSpeciesPalette( float species, float tipMix, out vec3 cSpring, out vec3 cSummer, out vec3 cAutumn, out vec3 cWinter ) {
  if ( species < 0.5 ) {
    // 0: Nordic Pine (rich spring green -> deep emerald -> dark evergreen -> frosty winter pine)
    cSpring = mix( vec3( 0.14, 0.33, 0.20 ), vec3( 0.26, 0.49, 0.29 ), tipMix );
    cSummer = mix( vec3( 0.10, 0.25, 0.17 ), vec3( 0.18, 0.38, 0.24 ), tipMix );
    cAutumn = mix( vec3( 0.09, 0.21, 0.15 ), vec3( 0.16, 0.31, 0.21 ), tipMix );
    cWinter = mix( vec3( 0.10, 0.20, 0.18 ), vec3( 0.19, 0.31, 0.28 ), tipMix );
  } else if ( species < 1.5 ) {
    // 1: Accent Maple (lacy sakura pink -> lush green -> crimson-amber #c84a1e/#d97724 -> frosted twig bud)
    cSpring = mix( vec3( 0.95, 0.56, 0.73 ), vec3( 0.99, 0.80, 0.88 ), tipMix );
    cSummer = mix( vec3( 0.19, 0.42, 0.22 ), vec3( 0.33, 0.57, 0.30 ), tipMix );
    cAutumn = mix( vec3( 0.784, 0.290, 0.118 ), vec3( 0.851, 0.467, 0.141 ), tipMix );
    cWinter = mix( vec3( 0.42, 0.38, 0.36 ), vec3( 0.78, 0.84, 0.90 ), tipMix );
  } else if ( species < 2.5 ) {
    // 2: Silver Birch (fresh Nordic spring green -> sunlit emerald -> glowing gold #d6a332 -> frosted twig bud)
    cSpring = mix( vec3( 0.44, 0.70, 0.29 ), vec3( 0.62, 0.84, 0.41 ), tipMix );
    cSummer = mix( vec3( 0.25, 0.49, 0.23 ), vec3( 0.42, 0.64, 0.31 ), tipMix );
    cAutumn = mix( vec3( 0.77, 0.53, 0.15 ), vec3( 0.90, 0.73, 0.27 ), tipMix );
    cWinter = mix( vec3( 0.46, 0.44, 0.42 ), vec3( 0.80, 0.86, 0.92 ), tipMix );
  } else if ( species < 3.5 ) {
    // 3: Evergreen Shrubs, Ferns & Reeds (fresh spring green -> lush emerald -> rich bronze-olive -> frosted evergreen)
    cSpring = mix( vec3( 0.27, 0.52, 0.24 ), vec3( 0.46, 0.69, 0.32 ), tipMix );
    cSummer = mix( vec3( 0.15, 0.33, 0.19 ), vec3( 0.27, 0.48, 0.27 ), tipMix );
    cAutumn = mix( vec3( 0.36, 0.35, 0.17 ), vec3( 0.56, 0.45, 0.22 ), tipMix );
    cWinter = mix( vec3( 0.15, 0.27, 0.22 ), vec3( 0.26, 0.37, 0.32 ), tipMix );
  } else {
    // 4: Spring Wildflower Micro-Blooms (soft pastel sakura blush & warm cream petals)
    vec3 pastelBloom = mix( vec3( 0.98, 0.78, 0.86 ), vec3( 1.00, 0.95, 0.86 ), tipMix );
    cSpring = pastelBloom;
    cSummer = pastelBloom;
    cAutumn = pastelBloom;
    cWinter = pastelBloom;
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
`),e.fragmentShader=Qt(e.fragmentShader,`#include <color_fragment>`,`
float seasonWrapped = mod( mod( uSeason, 4.0 ) + 4.0, 4.0 );
float canopyNoise = seasonNoise3D( vSeasonWorldPos * 1.85 );
float tipVariation = clamp( vSeasonTipFactor * 0.58 + canopyNoise * 0.28 + vFoliageCardRand * 0.14, 0.0, 1.0 );

vec3 seasonalLinear = seasonEvalFoliageLinearColor( seasonWrapped, uSpecies, tipVariation );

// Preserve Foliage_Botanical_Atlas monochrome leaf-vein/stem-AO already sampled in #include <map_fragment>
vec3 atlasDetail = clamp( diffuseColor.rgb, vec3( 0.22 ), vec3( 1.05 ) );
float foliageAtlasLum = clamp( dot( atlasDetail, vec3( 0.299, 0.587, 0.114 ) ), 0.22, 1.0 );

// For Spring micro-blooms, keep basal stems & sepal leaflets fresh spring green while petals glow pastel sakura/cream
if ( uSpecies > 3.5 ) {
  float petalMask = smoothstep( 0.52, 0.74, foliageAtlasLum );
  vec3 stemGreenLinear = seasonSrgbToLinear( vec3( 0.32, 0.54, 0.26 ) );
  seasonalLinear = mix( stemGreenLinear, seasonalLinear, petalMask );
}

// Multiply atlas veining * Oklab seasonal color * baked per-card COLOR_0 depth (with gentle 1.14 linear balance)
float atlasBalance = 1.14;
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  float vColLum = clamp( dot( vColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.50, 1.22 );
  vec3 vColDepth = mix( vec3( vColLum ), vColor.rgb, 0.20 );
  diffuseColor.rgb = atlasDetail * seasonalLinear * vColDepth * atlasBalance;
  #ifdef USE_COLOR_ALPHA
    diffuseColor.a *= vColor.a;
  #endif
#else
  diffuseColor.rgb = atlasDetail * seasonalLinear * atlasBalance;
#endif

// Smooth outward/upward spherical world normal (keep upward bias on backfaces so snow & lighting never invert dark)
vec3 seasonFolNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  seasonFolNormal = normalize( mix( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ), 0.24 ) );
}

float foliageFrostMask = 0.0;
if ( uWinterWeight > 0.005 && uSpecies < 3.5 ) {
  float upDot = dot( seasonFolNormal, vec3( 0.0, 1.0, 0.0 ) );
  float frostNoise = seasonSnowFbm( vSeasonWorldPos * 2.2 );
  // Evergreens (pines & shrubs) catch crisp snow-dusted tops; surviving deciduous winter twigs take frosty rime
  float frostLo = mix( 0.30, 0.14, uIsDeciduous );
  float frostHi = mix( 0.74, 0.64, uIsDeciduous );
  float frostStrength = mix( 0.92, 0.74, uIsDeciduous );
  foliageFrostMask = smoothstep( frostLo, frostHi, upDot + frostNoise * 0.22 ) * uWinterWeight * frostStrength;
  vec3 frostLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, frostLinear, foliageFrostMask );
}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <alphatest_fragment>`,Ut),e.fragmentShader=Qt(e.fragmentShader,`#include <normal_fragment_begin>`,`
#include <normal_fragment_begin>
if ( !gl_FrontFacing ) {
  #ifndef FLAT_SHADED
    vec3 rawSphericalViewNorm = length( vNormal ) > 1e-5 ? normalize( vNormal ) : normal;
  #else
    vec3 rawSphericalViewNorm = normal;
  #endif
  vec3 viewUpRaw = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 viewUpDir = length( viewUpRaw ) > 1e-5 ? normalize( viewUpRaw ) : vec3( 0.0, 1.0, 0.0 );
  vec3 softBackNorm = normalize( mix( rawSphericalViewNorm, viewUpDir, 0.28 ) );
  normal = normalize( mix( softBackNorm, normal, 0.18 ) );
  nonPerturbedNormal = normal;
}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 folViewRaw = cameraPosition - vSeasonWorldPos;
vec3 folViewDirW = length( folViewRaw ) > 1e-5 ? normalize( folViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float leafTranslucency = ( 1.0 - foliageFrostMask * 0.75 ) * smoothstep( 0.34, 0.96, foliageAtlasLum );

// 1) Subtle sunlit / moonlit backlit leaf-edge subsurface glow
vec3 keyLightDirW = normalize( vec3( -0.56, 0.65, 0.49 ) );
float backKeyAlign = pow( clamp( dot( -folViewDirW, keyLightDirW ), 0.0, 1.0 ), 2.6 );
float wrapKey = clamp( dot( seasonFolNormal, keyLightDirW ) * 0.5 + 0.5, 0.0, 1.0 );
float backfaceLift = gl_FrontFacing ? 0.0 : 0.14;
vec3 sssSkyTint = mix( vec3( 0.44, 0.64, 0.96 ), vec3( 1.15, 0.96, 0.62 ), uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * sssSkyTint
  * ( backKeyAlign * 0.38 + wrapKey * 0.12 + backfaceLift )
  * mix( 0.20, 0.54, uDayFactor ) * leafTranslucency;

// 2) Warm golden backlit edge translucency on foliage catching glowing cabin windows at dusk/night
vec3 fromCabinCenter = vSeasonWorldPos - vec3( 0.0, 1.8, 0.5 );
float cabinDist = max( length( fromCabinCenter ), 0.5 );
float winBackAlign = pow( clamp( dot( fromCabinCenter / cabinDist, folViewDirW ), 0.0, 1.0 ), 2.1 );
float winProximity = smoothstep( 8.6, 2.2, cabinDist );
float warmCabinDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.65 * uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 1.0, 0.62, 0.26 )
  * ( winBackAlign * 0.42 + 0.10 ) * winProximity * warmCabinDrive * leafTranslucency;

// 3) Winter frost crystal micro-glints & cool moonlight rim
if ( foliageFrostMask > 0.02 ) {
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
`)},e.needsUpdate=!0}function tn(e,t,n){let r=new T({depthPacking:g,map:e,alphaTest:.45,side:2});r.name=`Mat_Foliage_Depth_S${t}`;let i=+(t===1||t===2),a={value:t},o={value:i};return r.customProgramCacheKey=()=>`nordic-season-foliage-depth-v2`,r.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uSpringWeight=n.uSpringWeight,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uSpecies=a,e.uniforms.uIsDeciduous=o,e.vertexShader=Qt(e.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aFoliageMeta;

uniform float uTime;
uniform float uSpringWeight;
uniform float uDeciduousShrink;
uniform float uWindStrength;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${zt}
`),e.vertexShader=Qt(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
${Ht}
vSeasonWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
`),e.fragmentShader=Qt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uSeason;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${Bt}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <alphatest_fragment>`,Ut)},r.needsUpdate=!0,r}function nn(e,t){if(e.userData.__seasonSnowPatched)return;e.userData.__seasonSnowPatched=!0,e.color.set(`#eaf2fa`),e.roughness=.84,e.metalness=0,e.transparent=!0,e.opacity=0,e.depthWrite=!1;let n=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${n}|nordic-season-snowcap-v1`;let r=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{r&&r(e,n),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uSnowScaleY=t.uSnowScaleY,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=Qt(e.vertexShader,`#include <common>`,`
#include <common>
attribute float aSnowBaseY;
uniform float uSnowScaleY;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Qt(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
float capScaleY = mix( 0.001, 1.0, uSnowScaleY );
transformed.y = aSnowBaseY + ( transformed.y - aSnowBaseY ) * capScaleY;
`),e.vertexShader=Qt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonSnowWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonSnowWp.xyz;
vec3 seasonSnowNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonSnowNormRaw ) > 1e-5 ? normalize( seasonSnowNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${Bt}
`),e.fragmentShader=Qt(e.fragmentShader,`#include <aomap_fragment>`,`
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
`)},e.needsUpdate=!0}function rn(e){let t=new z({name:`Mat_Glass_Arch_Refined`,color:new j(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-fresnel-v2b`,t.onBeforeCompile=t=>{t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Qt(t.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldNormal;
`),t.vertexShader=Qt(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec3 refinedGlassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( refinedGlassNormRaw ) > 1e-5 ? normalize( refinedGlassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),t.fragmentShader=Qt(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec3 vSeasonWorldNormal;
`),t.fragmentShader=Qt(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function an(e){let t=new z({name:`Mat_Glass_Arch_Refined`,color:new j(`#203142`),transparent:!0,opacity:.075,roughness:.03,metalness:.08,reflectivity:.92,ior:1.52,clearcoat:.92,clearcoatRoughness:.02,envMapIntensity:.58,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-stair-balustrade-v3`,t.onBeforeCompile=t=>{t.uniforms.uDayFactor=e.uDayFactor,t.uniforms.uInteriorWarmth=e.uInteriorWarmth,t.uniforms.uFireplaceGlow=e.uFireplaceGlow,t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Qt(t.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aStairGlassEdge;
varying vec4 vStairGlassEdge;
`),t.vertexShader=Qt(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vStairGlassEdge = aStairGlassEdge;
`),t.fragmentShader=Qt(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec4 vStairGlassEdge;
`),t.fragmentShader=Qt(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float isThinEdge = step( 0.5, vStairGlassEdge.x );
float panelU = clamp( vStairGlassEdge.y, 0.0, 1.0 );
float panelV = clamp( vStairGlassEdge.z, 0.0, 1.0 );
float panelSpan = max( vStairGlassEdge.w, 0.25 );

float edgeDistU = min( panelU, 1.0 - panelU ) * panelSpan;
float edgeDistV = min( panelV, 1.0 - panelV ) * 1.15;
float bevelHairline = ( 1.0 - smoothstep( 0.008, 0.042, min( edgeDistU, edgeDistV ) ) ) * ( 1.0 - isThinEdge );

float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 2.45 );
float warmDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.58 * uDayFactor );

vec3 archGlassTint = mix( vec3( 0.24, 0.36, 0.44 ), vec3( 0.44, 0.34, 0.24 ), warmDrive * 0.52 );
vec3 faceLight = outgoingLight + archGlassTint * ( 0.09 + glassFresnel * 0.48 + bevelHairline * 0.38 );
float faceAlpha = clamp(
  ( uGlassBaseOpacity + 0.032 ) + glassFresnel * ( uGlassFresnelBoost + 0.14 ) + bevelHairline * 0.16,
  0.065,
  0.42
);

// Authentic 16mm laminated starphire polished glass edge catchlight
vec3 starphireEdgeColor = mix( vec3( 0.38, 0.58, 0.64 ), vec3( 0.56, 0.52, 0.44 ), warmDrive * 0.36 )
  * mix( 0.74, 1.05, uDayFactor );
vec3 edgeLight = mix( outgoingLight, starphireEdgeColor, 0.62 );
float edgeAlpha = mix( 0.36, 0.46, uDayFactor );

outgoingLight = min( mix( faceLight, edgeLight, isThinEdge ), vec3( 0.88 ) );
diffuseColor.a = mix( faceAlpha, edgeAlpha, isThinEdge );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function on(e,t){if(e.userData.__seasonMirrorPatched)return;e.userData.__seasonMirrorPatched=!0,e.lightMap=null,e.lightMapIntensity=0,e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58,e instanceof z&&(e.clearcoat=Math.max(e.clearcoat,.45),e.clearcoatRoughness=Math.min(e.clearcoatRoughness||.04,.04),e.reflectivity=1);let n=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${n}|nordic-mirror-reflective-v3b`;let r=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{r&&r(e,n),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=Qt(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Qt(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 mirrorWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = mirrorWp.xyz;
vec3 mirrorNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( mirrorNormRaw ) > 1e-5 ? normalize( mirrorNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),e.fragmentShader=Qt(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.fragmentShader=Qt(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 mirrorNormalW = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
if ( !gl_FrontFacing ) {
  mirrorNormalW = -mirrorNormalW;
}
vec3 mirrorViewRaw = cameraPosition - vSeasonWorldPos;
vec3 mirrorViewDirW = length( mirrorViewRaw ) > 1e-5 ? normalize( mirrorViewRaw ) : vec3( 0.0, 0.0, 1.0 );
vec3 mirrorReflW = reflect( -mirrorViewDirW, mirrorNormalW );

// Tame uniform exterior RoomEnvironment PMREM wash so mirror reads as deep architectural silvered glass
reflectedLight.indirectSpecular *= mix( 0.42, 0.68, uDayFactor );

float mirrorFresnel = pow( clamp( 1.0 - max( dot( mirrorNormalW, mirrorViewDirW ), 0.0 ), 0.0, 1.0 ), 2.6 );
float warmRoomDrive = clamp( uInteriorWarmth * 0.75 + uFireplaceGlow * 0.25, 0.0, 1.0 );

// Local mirror plane coordinates [-1..1] centered on Wellness_Mirror_Frame_Mirror (X=3.10, Y=1.90)
float mU = clamp( ( vSeasonWorldPos.x - 3.10 ) / 0.56, -1.0, 1.0 );
float mV = clamp( ( vSeasonWorldPos.y - 1.90 ) / 0.66, -1.0, 1.0 );
float planeVignette = mix( 0.72, 1.0, 1.0 - 0.35 * dot( vec2( mU, mV ), vec2( mU, mV ) ) );

// 1) Deep smoked-silver glass base -> warm cedar interior room reflection w/ vertical slat & window parallax
float roomAzimuth = mirrorReflW.x / max( abs( mirrorReflW.z ), 0.32 ) + mU * 0.34;
float slatRipple = 0.88 + 0.12 * sin( roomAzimuth * 26.0 );
float windowOpening = ( 1.0 - smoothstep( 0.22, 0.40, abs( roomAzimuth - 0.12 ) ) )
  * smoothstep( -0.22, 0.04, mirrorReflW.y ) * ( 1.0 - smoothstep( 0.26, 0.46, mirrorReflW.y ) );

vec3 floorShadowRefl = mix( vec3( 0.035, 0.022, 0.015 ), vec3( 0.12, 0.095, 0.075 ), uDayFactor );
vec3 warmCedarWallRefl = vec3( 0.30, 0.155, 0.074 ) * ( 0.32 + 0.68 * warmRoomDrive ) * slatRipple;
vec3 ceilingTimberRefl = vec3( 0.18, 0.105, 0.058 ) * ( 0.30 + 0.70 * warmRoomDrive );
vec3 southWindowSkyRefl = mix( vec3( 0.038, 0.068, 0.128 ), vec3( 0.30, 0.42, 0.56 ), uDayFactor );

float wallBand = smoothstep( -0.34, 0.06, mirrorReflW.y );
float ceilBand = smoothstep( 0.20, 0.54, mirrorReflW.y );
vec3 interiorRoomRefl = mix( floorShadowRefl, warmCedarWallRefl, wallBand );
interiorRoomRefl = mix( interiorRoomRefl, ceilingTimberRefl, ceilBand );
interiorRoomRefl = mix( interiorRoomRefl, southWindowSkyRefl, windowOpening * 0.72 );

// 2) Crisp reflected warm overhead ceiling cove-light band
float coveBand = exp( -pow( ( mirrorReflW.y + mV * 0.12 - 0.32 ) * 9.5, 2.0 ) );
vec3 coveReflGlow = vec3( 0.90, 0.56, 0.24 ) * coveBand * ( 0.35 + 0.65 * warmRoomDrive ) * mix( 0.62, 0.26, uDayFactor );

// 3) Two sharp diagonal silvered-glass reflection sweeps (vivid in both oblique 08/14 and front/cutaway 06/10/16)
float diagCoord = ( mU * 0.72 + mV * 0.69 ) + dot( mirrorReflW.xy, vec2( 0.42, 0.36 ) );
float primarySweep = exp( -pow( ( diagCoord - 0.20 ) * 6.4, 2.0 ) ) * 0.36;
float secondarySweep = exp( -pow( ( diagCoord + 0.36 ) * 11.8, 2.0 ) ) * 0.26;
vec3 sweepTint = mix( vec3( 0.92, 0.80, 0.66 ), vec3( 0.92, 0.96, 1.0 ), uDayFactor );
vec3 glassSweeps = sweepTint * ( primarySweep + secondarySweep ) * mix( 0.78, 0.92, uDayFactor );

// 4) Subtle cool-silver Fresnel edge sheen & crisp 45-degree beveled perimeter catchlight
vec3 fresnelSheen = mix( vec3( 0.48, 0.58, 0.70 ), vec3( 0.76, 0.84, 0.94 ), uDayFactor )
  * mirrorFresnel * mix( 0.26, 0.38, uDayFactor );
float bevelFacet = smoothstep( 0.94, 0.72, abs( mirrorNormalW.z ) );
float borderGlow = smoothstep( 0.82, 1.0, max( abs( mU ), abs( mV ) ) ) * 0.12 * warmRoomDrive;
vec3 mirrorBevelGleam = mix( vec3( 0.96, 0.82, 0.64 ), vec3( 0.88, 0.94, 1.0 ), uDayFactor )
  * ( bevelFacet * ( 0.26 + 0.24 * warmRoomDrive + 0.22 * mirrorFresnel ) + borderGlow );

vec3 mirrorSpecAdd = interiorRoomRefl * planeVignette * mix( 0.76, 0.58, uDayFactor )
  + coveReflGlow
  + glassSweeps
  + fresnelSheen
  + mirrorBevelGleam;
reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular + mirrorSpecAdd, vec3( 0.95 ) );
`)},e.needsUpdate=!0}function sn(e){let t=new z({name:`Mat_Glass_Exterior_Weather`,color:new j(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-exterior-weather-v2b`,t.onBeforeCompile=t=>{t.uniforms.uTime=e.uTime,t.uniforms.uDayFactor=e.uDayFactor,t.uniforms.uWinterWeight=e.uWinterWeight,t.uniforms.uRainIntensity=e.uRainIntensity,t.uniforms.uCutawayFactor=e.uCutawayFactor,t.uniforms.uInteriorWarmth=e.uInteriorWarmth,t.uniforms.uFireplaceGlow=e.uFireplaceGlow,t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Qt(t.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aPaneMetrics;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),t.vertexShader=Qt(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vPaneMetrics = aPaneMetrics;
vec4 glassWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = glassWp.xyz;
vec3 glassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( glassNormRaw ) > 1e-5 ? normalize( glassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),t.fragmentShader=Qt(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uRainIntensity;
uniform float uCutawayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${Bt}
${Wt}
`),t.fragmentShader=Qt(t.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
float paneU = clamp( vPaneMetrics.x, 0.0, 1.0 );
float paneV = clamp( vPaneMetrics.y, 0.0, 1.0 );
float paneW = max( vPaneMetrics.z, 0.25 );
float paneH = max( vPaneMetrics.w, 0.25 );
vec2 paneXY = vec2( paneU * paneW, paneV * paneH );
float cutawayGlassAtten = mix( 1.0, 0.65, uCutawayFactor );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );

// --- A. Winter Frost Rim (bottom sill localV < 0.22 & outer corners/edges; central 70%+ crystal clear!) ---
float glassFrostMask = 0.0;
if ( uWinterWeight > 0.005 ) {
  float edgeU = min( paneU, 1.0 - paneU );
  float edgeVBot = paneV;
  float edgeVTop = 1.0 - paneV;

  float frostFbm = seasonSnowFbm( vec3( paneXY * 3.8, ( vSeasonWorldPos.x + vSeasonWorldPos.z ) * 0.45 ) );
  float frostFine = seasonNoise3D( vec3( paneXY * 15.5, 4.7 ) );
  float frostCrystal = frostFbm * 0.64 + frostFine * 0.36;

  // Bottom sill crystalline band strictly capped under localV < 0.22
  float sillReach = 0.195 + ( frostCrystal - 0.5 ) * 0.05;
  float sillMask = 1.0 - smoothstep( 0.015, sillReach, edgeVBot );

  // Delicate outer corner frost (stronger in bottom sill corners, whisper at top corners)
  float botCornerMask = ( 1.0 - smoothstep( 0.0, 0.17, edgeU ) ) * ( 1.0 - smoothstep( 0.0, 0.26, edgeVBot ) );
  float topCornerMask = ( 1.0 - smoothstep( 0.0, 0.14, edgeU ) ) * ( 1.0 - smoothstep( 0.0, 0.11, edgeVTop ) );

  // Hairline perimeter frame frost along outer jambs (< 6% width) & top header (< 5.5% height)
  float jambMask = ( 1.0 - smoothstep( 0.0, 0.062, edgeU + ( 0.52 - frostCrystal ) * 0.028 ) ) * 0.62;
  float headerMask = ( 1.0 - smoothstep( 0.0, 0.055, edgeVTop + ( 0.52 - frostCrystal ) * 0.024 ) ) * 0.48;

  float rawFrost = max( max( sillMask * 0.94, botCornerMask * 0.92 ), max( max( topCornerMask * 0.68, jambMask ), headerMask ) );
  float laceMask = smoothstep( 0.32, 0.78, frostCrystal + rawFrost * 0.42 );
  glassFrostMask = clamp( rawFrost * laceMask, 0.0, 1.0 ) * smoothstep( 0.08, 0.92, uWinterWeight ) * cutawayGlassAtten;
  glassFrostMask *= vertFace;
}

// --- B. Animated Gravity-Drifting Rain Streaks & Condensation Micro-Beads ---
float glassRainMask = 0.0;
float glassRainCoolRim = 0.0;
float glassRainWarmGlint = 0.0;
if ( uRainIntensity > 0.005 ) {
  float rainDrive = uRainIntensity * mix( 1.0, 0.38, smoothstep( 0.45, 0.92, uWinterWeight ) ) * cutawayGlassAtten;
  vec4 rainA = seasonGlassRainLayer( paneXY, uTime, 6.5, 0.62, 1.0 );
  vec4 rainB = seasonGlassRainLayer( paneXY + vec2( 0.037, 0.11 ), uTime * 1.14, 11.5, 0.40, 4.3 );
  float microBeads = seasonGlassRainMicroBeads( paneXY, uTime );

  float edgeCondense = 0.58 + 0.42 * ( 1.0 - smoothstep( 0.0, 0.28, min( paneV, min( paneU, 1.0 - paneU ) ) ) );
  float heads = max( rainA.x, rainB.x * 0.82 );
  float trails = max( rainA.y, rainB.y * 0.78 );
  glassRainMask = clamp( heads * 0.95 + trails * 0.48 + microBeads * 0.36 * edgeCondense, 0.0, 1.0 ) * rainDrive;
  glassRainCoolRim = clamp( rainA.z + rainB.z * 0.75 + microBeads * 0.32 * edgeCondense, 0.0, 1.0 ) * rainDrive;
  glassRainWarmGlint = clamp( rainA.w + rainB.w * 0.75 + microBeads * 0.28 * edgeCondense, 0.0, 1.0 ) * rainDrive;
  glassRainMask *= vertFace;
  glassRainCoolRim *= vertFace;
  glassRainWarmGlint *= vertFace;
}
`),t.fragmentShader=Qt(t.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.62, glassFrostMask );
roughnessFactor = mix( roughnessFactor, 0.018, clamp( glassRainMask, 0.0, 1.0 ) );
`),t.fragmentShader=Qt(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
float baseGlassAlpha = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * cutawayGlassAtten;

float warmInteriorDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.62 * uDayFactor );
vec3 glassViewRaw = cameraPosition - vSeasonWorldPos;
vec3 glassViewDirW = length( glassViewRaw ) > 1e-5 ? normalize( glassViewRaw ) : vec3( 0.0, 0.0, 1.0 );

// Winter Frost Rim radiance & crystalline micro-glints
float frostAlphaAdd = 0.0;
if ( glassFrostMask > 0.004 ) {
  vec3 frostCell = floor( vec3( paneXY * 42.0, 0.0 ) + glassViewDirW * 1.65 );
  float frostGlint = smoothstep( 0.89, 0.995, seasonHash31( frostCell ) ) * glassFrostMask;
  vec3 frostBaseTint = mix( vec3( 0.56, 0.74, 0.94 ), vec3( 0.90, 0.95, 1.0 ), uDayFactor );
  vec3 frostWarmGlow = vec3( 1.0, 0.72, 0.42 ) * warmInteriorDrive * 0.38;
  vec3 frostRadiance = frostBaseTint * mix( 0.46, 0.92, uDayFactor ) + frostWarmGlow + vec3( 0.88, 0.96, 1.0 ) * frostGlint * 0.52;
  outgoingLight = mix( outgoingLight, frostRadiance, clamp( glassFrostMask * 0.78, 0.0, 0.85 ) );
  frostAlphaAdd = glassFrostMask * 0.44;
}

// Rain streaks & condensation beads catching warm interior amber & cool moonlit rim
float rainAlphaAdd = 0.0;
if ( glassRainMask > 0.004 ) {
  vec3 coolMoonRim = vec3( 0.68, 0.85, 1.0 ) * mix( 0.42, 0.78, uDayFactor ) * glassRainCoolRim;
  vec3 warmAmberBead = vec3( 1.0, 0.64, 0.28 ) * ( 0.22 + 0.78 * warmInteriorDrive ) * glassRainWarmGlint * 0.72;
  outgoingLight += coolMoonRim * 0.95 + warmAmberBead * 1.15;
  rainAlphaAdd = clamp( glassRainMask * 0.34, 0.0, 0.34 );
}

outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( baseGlassAlpha + frostAlphaAdd + rainAlphaAdd, 0.03, 0.72 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function cn(e,t){let n=e,r=e.name;for(;n&&n!==t;){if(n.name===`Cabin_Static`||n.name===`Roof_Detachable`||n.name===`Tree_Trunks`||n.name===`Foliage_Crowns`||n.name===`Snow_Overlay`||n.name===`Window_Glass`||n.name===`Lights_Emissive`||n.name===`Col_Walkable`)return n.name;n.name&&(r=n.name),n=n.parent}return r}function ln(e,t){if(e===`Mat_Foliage_Blooms`)return 4;if(e===`Mat_Foliage_Maple`)return 1;if(e===`Mat_Foliage_Birch`)return 2;if(e===`Mat_Foliage_Shrub`)return 3;if(e===`Mat_Foliage_Pine`)return 0;let n=`${e} ${t}`.toLowerCase();return n.includes(`bloom`)?4:n.includes(`maple`)?1:n.includes(`birch`)?2:n.includes(`shrub`)||n.includes(`grass`)||n.includes(`planter`)?3:0}function un(e,t){let n=e;for(;n&&n!==t;){if(n.name===`Prop_Fireplace`||n.name.startsWith(`Prop_Fireplace`))return!0;n=n.parent}return!1}function dn(e,t){let n=t.getIndex(),r=t.getAttribute(`position`);if(!n||!r)return 0;let i=[];if(Array.isArray(e.material)){if(t.groups.length>0)for(let r of t.groups)e.material[r.materialIndex??0]?.name===`Mat_Basalt_Stone`&&i.push([r.start,Math.min(n.count,r.start+r.count)]);else e.material.some(e=>e?.name===`Mat_Basalt_Stone`)&&i.push([0,n.count])}else e.material?.name===`Mat_Basalt_Stone`&&i.push([0,n.count]);if(i.length===0)return 0;let a=n.array,o=e.matrixWorld,s=0;for(let[e,t]of i)for(let n=e;n+2<t;n+=3){let e=a[n],t=a[n+1],i=a[n+2];if(e===t||t===i||e===i||(At.fromBufferAttribute(r,e).applyMatrix4(o),At.y<.268||At.y>.286)||(jt.fromBufferAttribute(r,t).applyMatrix4(o),jt.y<.268||jt.y>.286)||(Mt.fromBufferAttribute(r,i).applyMatrix4(o),Mt.y<.268||Mt.y>.286))continue;let c=Math.max(At.x,jt.x,Mt.x)-Math.min(At.x,jt.x,Mt.x),l=Math.max(At.z,jt.z,Mt.z)-Math.min(At.z,jt.z,Mt.z);(c>2||l>2)&&(a[n]=0,a[n+1]=0,a[n+2]=0,s++)}return s>0&&(n.needsUpdate=!0),s}function fn(e){return e.name===`Glass_Exterior_Panes`||e.parent?.name===`Glass_Exterior_Panes`}function pn(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function mn(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Espresso_Glass_Carafe`||r===`Espresso_Glass_Carafe`||n===`Deck_Lantern_Glass`||r===`Deck_Lantern_Glass`||t!==void 0&&t.name===`Mat_Int_Glass_Carafe`}function hn(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Wellness_Mirror_Frame_Mirror`||r===`Wellness_Mirror_Frame_Mirror`||e.userData.isReflectiveMirror===!0?!0:t?t.name===`Mat_Mirror_Reflective`||t.name.startsWith(`Mat_Mirror_Reflective__`):!1}function gn(e){return e.name===`Mat_Glass_Arch`||e.name===`Mat_Glass_Arch_Refined`||e.name===`Mat_Glass_Exterior_Weather`||e.name===`Mat_Int_Glass_Carafe`}function _n(e){return!!(e.name.startsWith(`Mat_Emissive_`)||e.name===`Mat_Collider`||e.name===`Mat_Terrace_Tub_Water`||e.name===`Mat_Mirror_Reflective`||e.name.startsWith(`Mat_Mirror_Reflective__`)||e instanceof B&&e.emissiveIntensity>.5&&(e.emissive.r>.05||e.emissive.g>.05||e.emissive.b>.05))}function vn(e,t,n){let r=n?.isMobile??!1;e.updateWorldMatrix(!0,!0),e.updateMatrixWorld(!0),t.channel=1,t.colorSpace=``,t.flipY=!1,t.wrapS=I,t.wrapT=I,t.needsUpdate=!0;let i={uTime:{value:0},uSeason:{value:2},uDayFactor:{value:0},uSpringWeight:{value:0},uWinterWeight:{value:0},uDeciduousShrink:{value:0},uSnowScaleY:{value:.001},uWindStrength:{value:1},uRainIntensity:{value:0},uCutawayFactor:{value:0},uStringLightsGlow:{value:1},uInteriorWarmth:{value:1},uFireplaceGlow:{value:1},uGardenGlow:{value:1},uBlindsOpen:{value:1},uSkyBounceColor:{value:xt.clone()},uSkyBounceStrength:{value:wt},uWarmSpillColor:{value:Tt.clone()},uHearthSpillColor:{value:Et.clone()},uGlassBaseOpacity:{value:.045},uGlassFresnelBoost:{value:.24}},a=rn(i),o=an(i),s=sn(i),c=[a,o,s],l=new Map,u=[],d=new Set,f=[],p=[],m=null,h=0,g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=0,w=0,T=(e,t)=>{let n=`${e}::${t?.uuid??`none`}`,r=l.get(n);if(r)return r;let a=tn(t,e,i);return l.set(n,a),c.push(a),a};e.traverse(n=>{if(n.name===`Snow_Overlay`&&(m=n),!(n instanceof L))return;let c=cn(n,e);if(bt.has(c))return;let l=n.geometry;if(l){if(c===`Window_Glass`)fn(n)?(Xt(n,l),n.material=s,x++):pn(n)?(Zt(n,l),n.material=o,S++):n.material=a,n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=2,b++;else{{let e=Array.isArray(n.material)?n.material:[n.material];if(e.some(e=>e&&hn(n,e))){let t=!1;for(let r of e)r instanceof B&&hn(n,r)&&(on(r,i),t=!0);n.castShadow=!1,n.receiveShadow=!1,n.userData.skipLightmap=!0,n.userData.isReflectiveMirror=!0,l.hasAttribute(`uv1`)&&l.deleteAttribute(`uv1`),t&&(p.push(n),C++);return}}if(Array.isArray(n.material)){let e=!1,t=n.material.map(t=>gn(t)||mn(n,t)?(e=!0,a):t);e&&(n.material=t,b++)}else if(n.material&&(gn(n.material)||mn(n,n.material))){n.material=a,n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=2,b++;return}if(c===`Foliage_Crowns`){let e=Array.isArray(n.material)?n.material:[n.material],t=!1,a=null,o=null;for(let s of e)if(s instanceof B){let e=ln(s.name,n.name);Jt(n,l,e),en(s,e,i,r),a===null&&(a=e,o=s.map),e===4&&v++,t=!0}t&&a!==null&&(n.customDepthMaterial=T(a,o),u.push(n),g++,_++)}else if(c===`Snow_Overlay`){Yt(n,l);let e=Array.isArray(n.material)?n.material:[n.material],t=!1;for(let n of e)n instanceof B&&(nn(n,i),d.add(n),t=!0);n.castShadow=!1,n.receiveShadow=!0,n.visible=!1,f.push(n),t&&y++}else if(c===`Cabin_Static`&&!un(n,e)&&(w+=dn(n,l)),yt.has(c)&&l.hasAttribute(`uv1`)){let e=Array.isArray(n.material)?n.material:[n.material],r=!1;for(let n of e)n instanceof B&&!gn(n)&&!_n(n)&&($t(n,t,i),r=!0);r&&h++}}}}),m&&(m.visible=!1);let E=!1,D=e=>{if(E)return;let t=Ft(e.seasonValue),n=Nt(e.dayFactor),r=It(t),c=Lt(t),l=Rt(t),u=e.windStrength??1,h=Nt(e.rainIntensity??0),g=Nt(e.cutawayFactor??0),_=Nt(e.stringLightsGlow??1);i.uTime.value=e.time,i.uSeason.value=t,i.uDayFactor.value=n,i.uSpringWeight.value=r,i.uWinterWeight.value=c,i.uDeciduousShrink.value=l,i.uSnowScaleY.value=Pt(.015,.85,c),i.uWindStrength.value=Math.max(0,u),i.uRainIntensity.value=h,i.uCutawayFactor.value=g,i.uStringLightsGlow.value=_,i.uInteriorWarmth.value=Math.max(0,e.interiorWarmth),i.uFireplaceGlow.value=Math.max(0,e.fireplaceGlow),i.uGardenGlow.value=Math.max(0,e.gardenGlow),i.uBlindsOpen.value=Nt(e.blindsOpen);let v=Math.floor(t)%4,y=(v+1)%4,b=t-Math.floor(t);Dt.copy(St[v]),Ot.copy(St[y]),Dt.lerp(Ot,b);let x=Ct[v]*(1-b)+Ct[y]*b;i.uSkyBounceColor.value.copy(xt).lerp(Dt,n),i.uSkyBounceStrength.value=wt+(x-wt)*n;let S=c>.015;m&&(m.visible=S);let C=S?Pt(.015,.38,c):0,w=C>.55;for(let e of d)e.opacity=C,e.depthWrite!==w&&(e.depthWrite=w);for(let e of f)e.visible=S;let T=.045+.045*n,D=.24+.1*n,O=.36+.42*n;i.uGlassBaseOpacity.value=T,i.uGlassFresnelBoost.value=D,a.opacity=T,a.envMapIntensity=O,o.opacity=T+.03,o.envMapIntensity=.58+.38*n,s.opacity=T,s.envMapIntensity=O;let k=1.58+(1.2-1.58)*n;for(let e of p){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof B&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=k)}};return D({time:0,seasonValue:2,dayFactor:0,interiorWarmth:1,fireplaceGlow:1,gardenGlow:1,blindsOpen:1,windStrength:1,rainIntensity:0,cutawayFactor:0,stringLightsGlow:1}),{update:D,getDebugStats:()=>({patchedStatic:h,patchedFoliage:g,patchedFoliageDepth:_,patchedBlooms:v,patchedSnow:y,patchedGlass:b,patchedExteriorGlass:x,patchedStairGlass:S,patchedMirror:C,collapsedFoundationTris:w}),dispose:()=>{if(!E){E=!0;for(let e of u)e.customDepthMaterial=void 0;u.length=0,l.clear();for(let e of c)e.dispose();c.length=0,d.clear(),f.length=0,p.length=0,m=null}}}}var yn=240,bn=90,xn=210,Sn=650,Cn=14,wn=40,Tn=24,En=52,Dn=28,On=14,kn=90,An=new v(-9,0,-8.5),jn=new v(18,11,17),Mn=.14;function Nn(){let e=q.floors.groundCabin.box,t=pe.living.box3,n=q.floors.loftMezzanine.footprint,r=q.floors.upperRoofTerrace.box,i=q.chimney.flueBox,a=q.roof.slopePlane,o=q.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??q.loftFloorY+.08;return{uRoofParams:{value:new F(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new v(e.min[0]-Mn,-.25,e.min[2]-Mn)},uExclGroundMax:{value:new v(e.max[0]+Mn,o+.04,e.max[2]+Mn)},uExclAtriumMin:{value:new v(t.min[0]-Mn,q.groundCeilingY,r.max[2]-Mn)},uExclAtriumMaxXZ:{value:new E(t.max[0]+Mn,t.max[2]+Mn)},uExclLoftMin:{value:new v(n.min[0]-Mn,n.min[1],n.min[2]-Mn)},uExclLoftMaxXZ:{value:new E(n.max[0]+Mn,n.max[2]+Mn)},uExclFlueMin:{value:new v(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new v(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var Pn=`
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
`,Fn=`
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
`,In=`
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

float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * valueNoise(p);
    p = p * 2.07 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;function Ln(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Rn(e){return e<0?0:e>1?1:e}function zn(e,t,n){let r=Rn((n-e)/(t-e));return r*r*(3-2*r)}function Bn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=Rn((a-n)/(r-n));return 1-o*o*(3-2*o)}function Vn(e,t,n,r){let i=new H(t.clone(),n);e.boundingSphere=i,e.boundingBox=new P(new v(t.x-n,t.y-n,t.z-n),new v(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=i.clone(),r.boundingBox=e.boundingBox.clone())}function Hn(e,t){let n=new C;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Un(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new k;return r.setAttribute(`position`,new y(e,3)),r.setAttribute(`uv`,new y(t,2)),r.setIndex(new y(n,1)),r.computeVertexNormals(),r}function Wn(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new k;return r.setAttribute(`position`,new y(e,3)),r.setAttribute(`uv`,new y(t,2)),r.setIndex(new y(n,1)),r.computeVertexNormals(),r}function Gn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new k;return a.setAttribute(`position`,new y(e,3)),a.setAttribute(`uv`,new y(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Kn(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new k;return a.setAttribute(`position`,new y(e,3)),a.setAttribute(`uv`,new y(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function qn(e){let t=Ln(104729),n=Un(),r=new Float32Array(720),i=new Float32Array(960),s=new Float32Array(960),c=q.trees.filter(e=>e.species!==`pine`);for(let e=0;e<yn;e++){let n,a,o;if(e<Math.floor(yn*.35)&&c.length>0){let r=c[e%c.length],i=t()*Math.PI*2,s=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*s,o=r.position[2]+Math.sin(i)*s,a=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,o=-7.8+t()*15.6,a=t()*10.4;r[e*3]=n,r[e*3+1]=a,r[e*3+2]=o,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,s[e*4]=.45+t()*.72,s[e*4+1]=.35+t()*.62,s[e*4+2]=.96+t()*.72,s[e*4+3]=t()}n.setAttribute(`aAnchor`,new h(r,3)),n.setAttribute(`aPhase`,new h(i,4)),n.setAttribute(`aDrift`,new h(s,4));let l=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${Pn}
      ${Fn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),u=new o(n,l,yn);return u.name=`Particles_Spring_Petals`,u.renderOrder=10,Hn(u,yn),Vn(n,new v(0,5.2,0),17.5,u),{mesh:u,geometry:n,material:l}}function Jn(e){let t=Ln(229937),n=new k,r=new Float32Array(270),i=new Float32Array(360),o=new Float32Array(360),s=q.trees,c=q.shrubs;for(let e=0;e<bn;e++){let n,a,l;if(e<42){let r=s[e%s.length],i=t()*Math.PI*2,o=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*o,l=r.position[2]+Math.sin(i)*o,a=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=c[(e-42)%c.length],i=t()*Math.PI*2,o=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*o,l=r.position[2]+Math.sin(i)*o,a=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),a=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=a,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,o[e*4]=t()*Math.PI*2,o[e*4+1]=.95+t()*1.45,o[e*4+2]=12+t()*8,o[e*4+3]=t()}n.setAttribute(`position`,new y(r,3)),n.setAttribute(`aOrbit`,new y(i,4)),n.setAttribute(`aPulse`,new y(o,4)),Vn(n,new v(0,2.2,0),14);let l=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${Pn}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),u=new D(n,l);return u.name=`Particles_Summer_Fireflies`,u.renderOrder=14,{points:u,geometry:n,material:l}}function Yn(e){let t=Ln(389117),n=Wn(),r=new Float32Array(630),i=new Float32Array(840),s=new Float32Array(840),c=new Float32Array(630),l=[new j(`#d86c1c`),new j(`#b12418`),new j(`#e6a227`),new j(`#943916`),new j(`#d64718`)],u=new j,d=q.trees.filter(e=>e.species!==`pine`);for(let e=0;e<xn;e++){let n,a,o;if(e<Math.floor(xn*.36)&&d.length>0){let r=d[e%d.length],i=t()*Math.PI*2,s=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*s,o=r.position[2]+Math.sin(i)*s,a=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,o=-7.9+t()*15.8,a=t()*10.4;r[e*3]=n,r[e*3+1]=a,r[e*3+2]=o,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,s[e*4]=.55+t()*.92,s[e*4+1]=.35+t()*.65,s[e*4+2]=.75+t()*.62,s[e*4+3]=t()*Math.PI*2;let f=l[Math.floor(t()*l.length)],p=l[Math.floor(t()*l.length)];u.copy(f).lerp(p,t()*.45),c[e*3]=u.r,c[e*3+1]=u.g,c[e*3+2]=u.b}n.setAttribute(`aAnchor`,new h(r,3)),n.setAttribute(`aPhase`,new h(i,4)),n.setAttribute(`aDrift`,new h(s,4)),n.setAttribute(`aColor`,new h(c,3));let f=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${Pn}
      ${Fn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),p=new o(n,f,xn);return p.name=`Particles_Autumn_Leaves`,p.renderOrder=11,Hn(p,xn),Vn(n,new v(0,5.2,0),17.5,p),{mesh:p,geometry:n,material:f}}function Xn(e){let t=Ln(541063),n=new k,r=new Float32Array(Sn*3),i=new Float32Array(Sn*4);for(let e=0;e<Sn;e++)r[e*3]=An.x+t()*jn.x,r[e*3+1]=An.y+t()*jn.y,r[e*3+2]=An.z+t()*jn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new y(r,3)),n.setAttribute(`aSnow`,new y(i,4)),Vn(n,new v(0,5.5,0),18);let o=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:An},uVolSize:{value:jn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${Pn}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new D(n,o);return s.name=`Particles_Winter_Snow`,s.renderOrder=12,{points:s,geometry:n,material:o}}function Zn(e){let t=Ln(777313),n=q.chimney.fireboxBox,r=me.Prop_Fireplace.animation.pivot,i=new v(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),c=new s;c.name=`Particles_Fireplace_Group`,c.position.copy(i);let l=Gn(),u=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),p=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<Cn;e++){let n=p[e];u[e*3]=n[0],u[e*3+1]=n[1],u[e*3+2]=n[2],d[e*4]=n[3],d[e*4+1]=n[4],d[e*4+2]=n[5]*Math.PI/180,d[e*4+3]=t()*Math.PI*2,f[e*3]=-.022-t()*.022,f[e*3+1]=(t()-.5)*.035,f[e*3+2]=4.6+t()*2.8}l.setAttribute(`aFlameOffset`,new h(u,3)),l.setAttribute(`aFlameSpec`,new h(d,4)),l.setAttribute(`aFlameCurve`,new h(f,3));let m=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
      attribute vec3 aFlameOffset;
      attribute vec4 aFlameSpec;
      attribute vec3 aFlameCurve;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vFlicker;
      varying float vRoar;
      varying float vTongueWeight;

      void main() {
        vUv = uv;
        vSeed = aFlameSpec.w;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        // 3-stage hearth transition: Stage 0 (0) off, Stage 1 (~0.45) gentle low flamelets, Stage 2 (~1.0) roaring
        float emberStage = smoothstep(0.02, 0.42, intensity);
        float roar = smoothstep(0.42, 0.92, intensity);
        vRoar = roar;

        // Concentrate Stage 1 low flamelets near the central charred log core; unleash all 14 tongues at Stage 2
        float radial = length(aFlameOffset.xz);
        float isCentral = 1.0 - smoothstep(0.035, 0.13, radial);
        float tongueWeight = mix(0.22 + 0.78 * isCentral, 1.0, roar);
        vTongueWeight = tongueWeight;

        float speedScale = mix(0.62, 1.08, roar);
        float tAnim = uMotionTime * speedScale;

        // Organic breathing height pulse
        float breathe = 0.90 + 0.14 * sin(tAnim * aFlameCurve.z + aFlameSpec.w) * calm
                             + 0.07 * cos(tAnim * (aFlameCurve.z * 1.73) - aFlameSpec.w * 1.4) * calm;
        vFlicker = breathe;

        float ignition = smoothstep(0.0, 0.14, intensity);
        float width = aFlameSpec.x * mix(0.56, 1.0, roar) * (0.65 + 0.35 * tongueWeight) * ignition;
        float heightScale = mix(0.34 * emberStage, 1.0, roar) * (0.45 + 0.55 * tongueWeight) * ignition;
        float height = aFlameSpec.y * heightScale * breathe;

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
        float tipFactor = pow(max(uv.y, 0.0001), 1.35);
        float wave1 = sin(tAnim * aFlameCurve.z - uv.y * 5.2 + aFlameSpec.w);
        float wave2 = cos(tAnim * (aFlameCurve.z * 1.62) - uv.y * 8.4 + aFlameSpec.w * 2.1);
        float turbAmp = mix(0.48, 1.0, roar) * calm;

        vec3 localPos = aFlameOffset + rotated;
        localPos.x += (aFlameCurve.x * tipFactor * mix(0.55, 1.0, roar)) + (wave1 * 0.024 + wave2 * 0.011) * tipFactor * turbAmp;
        localPos.z += (aFlameCurve.y * tipFactor * mix(0.55, 1.0, roar)) + (wave2 * 0.026 - wave1 * 0.010) * tipFactor * turbAmp;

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
      varying float vRoar;
      varying float vTongueWeight;

      ${In}

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) discard;

        float calm = mix(1.0, 0.18, uReducedMotion);
        float scrollT = uMotionTime * mix(1.22, 2.05, vRoar) * calm;

        // Center-weighted flame tongue silhouette carved by upward-scrolling FBM wisps
        float xDist = abs(vUv.x - 0.5) * 2.0;
        vec2 noiseUv = vec2(vUv.x * 2.8 + vSeed * 1.7, vUv.y * 2.6 - scrollT);
        float n = fbm3(noiseUv);
        float detail = fbm3(noiseUv * 2.1 + vec2(0.0, -scrollT * 0.65));

        float verticalEnvelope = smoothstep(0.0, 0.16, vUv.y) * (1.0 - smoothstep(0.12, 1.0, vUv.y));
        float lateralMask = 1.0 - smoothstep(0.10, 0.98, xDist + (n - 0.45) * 0.48 * vUv.y);
        float wispCut = smoothstep(0.20 + vUv.y * 0.38, 0.78, n * 0.72 + detail * 0.38);

        float density = verticalEnvelope * lateralMask * wispCut;
        if (density <= 0.01) discard;

        // 1900K-2250K AgX-safe fiery orange-amber (#ff6814) -> deep crimson tips.
        // Keeping blue channel ultra-low (<= 0.028) prevents AgX pastel-pink blowout!
        float stageHeat = mix(0.66, 1.0, vRoar);
        float heat = clamp((1.0 - vUv.y * 0.88) * (0.65 + 0.45 * density) * (1.0 - xDist * 0.35) * stageHeat, 0.0, 1.0);

        vec3 crimsonTip = vec3(0.95, 0.085, 0.001);   // deep fiery crimson-red
        vec3 amberMid   = vec3(2.15, 0.48,  0.005);   // rich 1950K incandescent orange-amber
        vec3 goldCore   = vec3(2.90, 1.18,  0.028);   // white-hot 2250K hearth core

        vec3 flameCol = mix(crimsonTip, amberMid, smoothstep(0.08, 0.56, heat));
        flameCol = mix(flameCol, goldCore, smoothstep(0.56, 0.96, heat));

        // Controlled per-layer additive alpha: cozy gentle flamelets at Stage 1, vibrant architectural fire at Stage 2
        float stageAlpha = mix(0.25, 0.46, vRoar) * smoothstep(0.0, 0.28, intensity) * vTongueWeight;
        float layerAlpha = density * stageAlpha * (0.90 + 0.10 * vFlicker);
        gl_FragColor = vec4(flameCol * layerAlpha, layerAlpha);
      }
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),g=new o(l,m,Cn);g.name=`Particles_Fireplace_Flames`,g.renderOrder=15,Hn(g,Cn),Vn(l,new v(0,.28,0),2.2,g),c.add(g);let _=new k,b=new Float32Array(120),x=new Float32Array(160),S=new Float32Array(120);for(let e=0;e<wn;e++)b[e*3]=(t()-.5)*.22,b[e*3+1]=t()*.04,b[e*3+2]=(t()-.5)*.36,x[e*4]=t(),x[e*4+1]=.42+t()*.52,x[e*4+2]=.025+t()*.055,x[e*4+3]=3.2+t()*4.2,S[e*3]=3.5+t()*4.5,S[e*3+1]=-.04-t()*.05,S[e*3+2]=(t()-.5)*.08;_.setAttribute(`position`,new y(b,3)),_.setAttribute(`aSpark`,new y(x,4)),_.setAttribute(`aSparkDir`,new y(S,3)),Vn(_,new v(0,.3,0),2.2);let C=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
      attribute vec4 aSpark;
      attribute vec3 aSparkDir;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vAlpha;
      varying float vRoar;

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        if (intensity <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vLife = 0.0;
          vRoar = 0.0;
          return;
        }

        float calm = mix(1.0, 0.25, uReducedMotion);
        float roar = smoothstep(0.42, 0.92, intensity);
        vRoar = roar;

        // Stage 1 (Low Embers): ~25% sparse sleepy ember flecks; Stage 2 (Roaring): all 40 golden sparks
        float activeBudget = mix(0.28, 1.15, roar);
        float sparkGate = 1.0 - smoothstep(activeBudget - 0.10, activeBudget, aSpark.x);
        if (sparkGate <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vLife = 0.0;
          return;
        }

        float speedScale = mix(0.52, 1.08, roar);
        float t = fract(uMotionTime * aSpark.y * speedScale + aSpark.x);
        vLife = t;

        // Helical upward dance into firebox chimney throat (max +0.50m, safely below lintel bezel)
        float angle = uMotionTime * aSparkDir.x * calm + aSpark.x * 25.1327;
        vec3 localPos = position;
        localPos.y += t * mix(0.18, 0.48, roar);
        localPos.x += aSparkDir.y * t + cos(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;
        localPos.z += aSparkDir.z * t + sin(angle) * aSpark.z * (0.4 + 0.6 * t) * calm;

        // Keep sparks strictly inside firebox width/depth bounds
        localPos.x = clamp(localPos.x, -0.18, 0.20);
        localPos.z = clamp(localPos.z, -0.26, 0.26);

        float env = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.52, 1.0, t));
        float twinkle = 0.72 + 0.28 * sin(uMotionTime * 14.0 * calm + aSpark.x * 40.0);
        vAlpha = env * twinkle * smoothstep(0.02, 0.35, intensity) * mix(0.62, 1.0, roar) * sparkGate;

        vec4 mvPos = modelViewMatrix * vec4(localPos, 1.0);
        float size = aSpark.w * (8.5 / max(1.0, -mvPos.z)) * (1.0 - 0.35 * t) * mix(0.82, 1.06, roar) * uPixelRatio;
        gl_PointSize = clamp(size, 1.5, 10.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      varying float vLife;
      varying float vAlpha;
      varying float vRoar;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float dotGlow = exp(-r2 * 24.0) * (1.0 - smoothstep(0.18, 0.5, sqrt(r2)));

        // Stage 1 warm ember sparks vs Stage 2 bright rising golden sparks (near-zero blue for AgX)
        vec3 emberHot = vec3(1.75, 0.42, 0.008);
        vec3 roarGold = vec3(2.60, 1.06, 0.030);
        vec3 hotSpark = mix(emberHot, roarGold, vRoar);
        vec3 coolEmber = vec3(1.28, 0.16, 0.003);
        vec3 col = mix(hotSpark, coolEmber, smoothstep(0.15, 0.92, vLife));

        float a = dotGlow * vAlpha;
        gl_FragColor = vec4(col * a, a);
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),w=new D(_,C);w.name=`Particles_Fireplace_Sparks`,w.renderOrder=16,c.add(w);let T=new k,E=new Float32Array(72),O=new Float32Array(96);for(let e=0;e<Tn;e++){let n=e/Tn*Math.PI*2+t()*.4,r=Math.sqrt(t());E[e*3]=Math.cos(n)*r*.13,E[e*3+1]=-.015+t()*.068,E[e*3+2]=Math.sin(n)*r*.21,O[e*4]=t()*Math.PI*2,O[e*4+1]=1.4+t()*2,O[e*4+2]=6+t()*6.5,O[e*4+3]=t()}T.setAttribute(`position`,new y(E,3)),T.setAttribute(`aCoal`,new y(O,4)),Vn(T,new v(0,.04,0),1.8);let A=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
      attribute vec4 aCoal;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uHearthIntensity;
      uniform float uPixelRatio;

      varying float vGlow;
      varying float vHeat;

      void main() {
        float intensity = clamp(uHearthIntensity, 0.0, 1.0);
        float emberBed = smoothstep(0.01, 0.36, intensity);
        if (emberBed <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vGlow = 0.0;
          vHeat = 0.0;
          return;
        }

        float calm = mix(1.0, 0.22, uReducedMotion);
        float roar = smoothstep(0.42, 0.92, intensity);
        float pulse = 0.5 + 0.5 * sin(uMotionTime * aCoal.y * calm + aCoal.x);
        float slowBreathe = 0.68 + 0.32 * pulse;

        vGlow = emberBed * slowBreathe * mix(0.88, 1.05, roar);
        vHeat = clamp(aCoal.w * 0.45 + pulse * 0.30 + roar * 0.38, 0.0, 1.0);

        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float size = aCoal.z * (7.5 / max(1.0, -mvPos.z)) * (0.86 + 0.22 * pulse) * uPixelRatio;
        gl_PointSize = clamp(size, 2.0, 14.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      varying float vGlow;
      varying float vHeat;

      void main() {
        if (vGlow <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float r = sqrt(r2);
        float core = exp(-r2 * 18.0);
        float halo = exp(-r2 * 6.5) * 0.62;
        float shape = (core + halo) * (1.0 - smoothstep(0.20, 0.5, r));

        // Cozy deep glowing coal crimson -> incandescent orange-amber (AgX-safe ultra-low blue)
        vec3 deepCoal = vec3(1.15, 0.12, 0.002);
        vec3 brightEmber = vec3(2.05, 0.56, 0.012);
        vec3 col = mix(deepCoal, brightEmber, vHeat);

        float a = shape * vGlow * 0.62;
        gl_FragColor = vec4(col * a, a);
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),j=new D(T,A);return j.name=`Particles_Fireplace_Embers`,j.renderOrder=14,c.add(j),{group:c,flameMesh:g,sparkPoints:w,coalPoints:j,geometries:[l,_,T],materials:[m,C,A]}}function Qn(e){let t=Ln(918273),n=q.chimney.smokeOrigin,r=new V(.19,1),i=new Float32Array(208),s=new Float32Array(156);for(let e=0;e<En;e++){let n=(e+t()*.85)/En;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,s[e*3]=(t()-.5)*.22,s[e*3+1]=(t()-.5)*.28,s[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new h(i,4)),r.setAttribute(`aNozzle`,new h(s,3));let c=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),l=new o(r,c,En);return l.name=`Particles_Chimney_Smoke`,l.position.set(n[0],n[1],n[2]),l.renderOrder=13,Hn(l,En),Vn(r,new v(.9,2.8,-.5),9.5,l),{mesh:l,geometry:r,material:c}}function $n(e){return{material:new a({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uTubActive;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;

        vec2 centered = uv - vec2(0.5);
        float radial = clamp(length(centered) * 2.0, 0.0, 1.0);
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.36, 1.0, uTubActive);

        // Pin perimeter flush against Hinoki cedar staves while gently breathing at center
        float rimPin = 1.0 - smoothstep(0.80, 0.98, radial);
        float wave = sin(radial * 14.0 - uTime * 2.2) * 0.0018
                   + sin(centered.x * 20.0 + centered.y * 16.0 + uTime * 1.75) * 0.0009;
        vec3 displaced = position + normalize(normal) * (wave * rimPin * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uTubActive;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec2 p = vUv - vec2(0.5);
        float pLen = length(p);
        float dist = clamp(pLen * 2.0, 0.0, 1.0);

        float calm = mix(1.0, 0.16, uReducedMotion);
        float activity = mix(0.42, 1.0, uTubActive);
        float t = uTime;

        // Layer 1: Concentric gentle thermal convection ripples radiating outward
        float concentric = sin(dist * 26.0 - t * 2.2);
        float dConcentric = cos(dist * 26.0 - t * 2.2) * 26.0;
        vec2 gradR = (p / max(pLen, 0.015)) * 2.0;

        // Layer 2: Dual diagonal capillary micro-shimmer waves
        vec2 dirA = vec2(0.82, 0.57);
        vec2 dirB = vec2(-0.61, 0.79);
        float phaseA = dot(p, dirA) * 44.0 + t * 1.95 + concentric * 0.42;
        float phaseB = dot(p, dirB) * 58.0 - t * 2.45 + sin(dist * 13.0 + t * 1.1) * 0.35;
        float capA = sin(phaseA);
        float capB = sin(phaseB);

        // Analytical surface normal perturbation (damped smoothly at stave rim meniscus)
        float edgeDamp = 1.0 - smoothstep(0.84, 1.0, dist);
        vec2 slope = (
          gradR * (dConcentric * 0.0046)
          + dirA * (cos(phaseA) * 0.064)
          + dirB * (cos(phaseB) * 0.050)
        ) * edgeDamp * calm * activity;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));

        // World-space view vector & Fresnel grazing sheen
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.6);
        float schlick = 0.04 + 0.96 * fresnel;

        // Radial edge meniscus (slightly darkened/refractive against the Hinoki cedar staves)
        float meniscus = smoothstep(0.75, 1.0, dist);
        float rimCrevice = smoothstep(0.90, 1.0, dist);

        // Soft thermal caustic shimmer from dual capillary interference
        float causticRaw = clamp(0.5 + 0.5 * (capA * 0.56 + capB * 0.44), 0.0, 1.0);
        float caustic = pow(max(causticRaw, 0.0001), 3.0);
        float crestShimmer = pow(max(clamp(0.5 + 0.5 * concentric, 0.0, 1.0), 0.0001), 4.0);

        // Active state: Warm submerged 2400K amber glow rising from center-ring (0.90-1.24 HDR peak, bloom-safe!)
        float centerRing = exp(-dist * dist * 2.05) * 0.84
                         + smoothstep(0.54, 0.85, dist) * (1.0 - smoothstep(0.87, 0.99, dist)) * 0.48;
        float breathe = 0.94 + 0.06 * sin(t * 1.45) * calm;

        vec3 warmDeepBody = vec3(0.036, 0.074, 0.088);
        vec3 amber2400K   = vec3(1.18,  0.46,  0.068);
        vec3 causticGold  = vec3(1.24,  0.66,  0.14);

        vec3 activeCol = warmDeepBody * (1.0 - 0.36 * meniscus)
                       + amber2400K * centerRing * (0.72 + 0.24 * crestShimmer) * breathe
                       + causticGold * caustic * (0.18 + 0.20 * centerRing) * activity;

        // Inactive state: Tranquil deep moonlit slate-teal spa water
        vec3 offDeep   = vec3(0.030, 0.070, 0.094);
        vec3 offNight  = vec3(0.055, 0.128, 0.160);
        vec3 offDay    = vec3(0.105, 0.225, 0.268);
        vec3 offTint   = mix(offNight, offDay, uDayFactor);
        vec3 inactiveCol = mix(offDeep, offTint, (1.0 - dist * 0.54) * (0.78 + 0.22 * caustic));
        inactiveCol *= (1.0 - 0.44 * meniscus);

        vec3 waterCol = mix(inactiveCol, activeCol, uTubActive);

        // Subtle Fresnel grazing sheen catching cool sky / night ambient + gentle specular wave glint
        vec3 skyRefl = mix(vec3(0.25, 0.38, 0.58), vec3(0.56, 0.72, 0.86), uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.92, 1.0, 1.10), uWinterWeight * 0.5);

        vec3 lightDir = normalize(mix(vec3(-0.35, 0.78, -0.52), vec3(0.42, 0.82, 0.38), uDayFactor));
        vec3 H = normalize(lightDir + V);
        float spec = pow(max(dot(N, H), 0.0001), 84.0) * (0.26 + 0.30 * uDayFactor) * edgeDamp;

        vec3 finalCol = mix(waterCol, skyRefl, schlick * 0.46) + skyRefl * spec;
        // Refractive dark contact meniscus right along cedar staves
        finalCol *= (1.0 - 0.34 * rimCrevice);
        // Clamp HDR cleanly below nuclear bloom blowout (~0.9-1.25 peak)
        finalCol = min(finalCol, vec3(1.24, 0.96, 0.88));

        // Translucent looking down into wet Hinoki bench & LED ring; richer opacity at grazing angle & meniscus
        float alpha = clamp(mix(0.56, 0.86, schlick) + meniscus * 0.14 + uTubActive * 0.05, 0.54, 0.93);
        gl_FragColor = vec4(finalCol, alpha);
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function er(e){let t=Ln(613921),n=me.Prop_Terrace_Tub.animation.pivot,r=new v(n[0],3.84,n[2]),i=new V(.145,2),s=new Float32Array(112),c=new Float32Array(112);for(let e=0;e<Dn;e++){let n=(e+t()*.82)/Dn;s[e*4]=n,s[e*4+1]=.18+t()*.085,s[e*4+2]=.72+t()*.46,s[e*4+3]=t()*Math.PI*2;let r=e/Dn*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;c[e*4]=Math.cos(r)*i,c[e*4+1]=Math.sin(r)*i,c[e*4+2]=.065+t()*.065,c[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new h(s,4)),i.setAttribute(`aRing`,new h(c,4));let l=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
      attribute vec4 aSteam;
      attribute vec4 aRing;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uTubActive;
      uniform float uTubSteamBoost;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      void main() {
        float tubActive = clamp(uTubActive, 0.0, 1.0);
        if (tubActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vLife = 0.0;
          vSeed = 0.0;
          vViewNormal = vec3(0.0, 0.0, 1.0);
          vViewDir = vec3(0.0, 0.0, 1.0);
          vLocalDir = vec3(0.0, 1.0, 0.0);
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.68 * calm + aSteam.w;

        // Rise gracefully 0.0 -> 0.88m above hot soaking tub surface
        float riseY = pow(max(t, 0.0001), 0.90) * 0.88;

        // Gentle curling curl/sine convective drift + soft NW terrace breeze
        float curlGrow = smoothstep(0.0, 0.55, t);
        vec3 curlDrift = vec3(
          sin(t * 6.2 + w) * aRing.z + cos(t * 3.1 - w * 0.7 + aRing.w) * 0.045 + pow(max(t, 0.0001), 1.35) * 0.14,
          sin(t * 4.0 + aRing.w) * 0.025,
          cos(t * 5.4 + w * 0.85) * aRing.z + sin(t * 2.9 + aRing.w) * 0.040 - pow(max(t, 0.0001), 1.30) * 0.08
        ) * curlGrow * calm;

        vec3 centerOffset = vec3(aRing.x, riseY, aRing.y) + curlDrift;

        // Soft billowing expansion scaled slightly fuller during crisp Autumn & Winter
        float lifeBell = sin(t * 3.14159265);
        float coldFullness = mix(0.92, 1.18, clamp((uTubSteamBoost - 1.0) / 0.55, 0.0, 1.0));
        float puffScale = aSteam.z * (0.42 + 0.78 * pow(max(t, 0.0001), 0.72)) * (0.44 + 0.56 * lifeBell) * (0.72 + 0.28 * tubActive) * coldFullness;

        float billow = 1.0 + 0.16 * sin(position.x * 13.0 + w) * cos(position.y * 11.5 - w * 0.85)
                           + 0.11 * sin(position.z * 14.0 + aRing.w + t * 4.5);
        vec3 displaced = position * billow * puffScale;

        float spin = w * 0.42 + t * 1.5;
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

        vLocalDir = spunNormal;

        vec4 mvPos = modelViewMatrix * vec4(centerOffset + spunPos, 1.0);
        vViewNormal = normalize(normalMatrix * spunNormal);
        vViewDir = normalize(-mvPos.xyz);

        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uTubActive;
      uniform float uTubSteamBoost;

      varying float vLife;
      varying float vSeed;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalDir;

      ${In}

      void main() {
        float tubActive = clamp(uTubActive, 0.0, 1.0);
        if (tubActive <= 0.002) discard;

        // Smooth lifecycle fade-in above water & gradual atmospheric dissipation
        float lifeEnv = smoothstep(0.0, 0.16, vLife) * pow(max(1.0 - smoothstep(0.22, 1.0, vLife), 0.0001), 1.25);

        // Radial Fresnel edge feathering eliminates any geometric silhouettes
        float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
        float radialFeather = pow(clamp(ndotv, 0.0001, 1.0), 3.0);

        // Procedural scrolling FBM vapor texture
        vec2 noiseCoord = vLocalDir.xz * 2.6 + vec2(vSeed * 1.3, vLocalDir.y * 2.2 - vLife * 3.1);
        float vapor = fbm3(noiseCoord);
        float wispAlpha = smoothstep(0.32, 0.86, vapor * 0.85 + radialFeather * 0.32);

        // Boosted 1.55x in crisp Autumn & Winter via uTubSteamBoost (1.0 -> 1.55)
        float alpha = clamp(lifeEnv * radialFeather * wispAlpha * 0.24 * uTubSteamBoost * tubActive, 0.0, 0.62);
        if (alpha <= 0.002) discard;

        // Soft warm-white tint catching underwater 2400K amber glow at base & cool night sky near top
        vec3 warmBase = vec3(0.95, 0.74, 0.50);
        vec3 coolNightTop = vec3(0.68, 0.78, 0.90);
        vec3 dayTop = vec3(0.89, 0.92, 0.96);
        vec3 topCol = mix(coolNightTop, dayTop, uDayFactor);

        vec3 steamCol = mix(warmBase, topCol, smoothstep(0.05, 0.54, vLife));
        steamCol *= 0.84 + 0.16 * clamp(vLocalDir.y * 0.5 + 0.5, 0.0, 1.0);

        gl_FragColor = vec4(steamCol, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),u=new o(i,l,Dn);return u.name=`Particles_Tub_Steam`,u.position.copy(r),u.renderOrder=13,Hn(u,Dn),Vn(i,new v(.05,.45,0),1.8,u),{mesh:u,geometry:i,material:l}}function tr(e){let t=Ln(824519),n=new v(-1.62,1.15,-2.62),r=Kn(),i=new Float32Array(56),s=new Float32Array(56);for(let e=0;e<On;e++){let n=(e+t()*.78)/On;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/On*Math.PI*2+t()*.6,a=Math.sqrt(t())*.045;s[e*4]=Math.cos(r)*a,s[e*4+1]=Math.sin(r)*a,s[e*4+2]=2.6+t()*1.6,s[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new h(i,4)),r.setAttribute(`aCurl`,new h(s,4));let c=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
      attribute vec4 aWisp;
      attribute vec4 aCurl;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uEspressoSteam;

      varying vec2 vUv;
      varying float vLife;
      varying float vNormH;
      varying float vSeed;

      void main() {
        float steam = clamp(uEspressoSteam, 0.0, 1.0);
        if (steam <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vUv = uv;
          vLife = 0.0;
          vNormH = 0.0;
          vSeed = 0.0;
          return;
        }

        vUv = uv;
        vSeed = aCurl.w;

        float calm = mix(1.0, 0.24, uReducedMotion);
        float t = mod(uMotionTime * aWisp.y + aWisp.x, 1.0);
        vLife = t;

        // Rise cleanly 0.0 -> 0.44m above the ceramic espresso cup
        float wispH = aWisp.w * (0.72 + 0.38 * sin(t * 3.14159265));
        float riseBase = t * max(0.08, 0.44 - wispH * 0.62);
        float vertY = clamp(riseBase + position.y * wispH, 0.0, 0.44);
        float normH = clamp(vertY / 0.44, 0.0, 1.0);
        vNormH = normH;

        // Delicate 3D helical S-curl expanding softly as warm vapor rises
        float curlPhase = normH * 7.8 - uMotionTime * aCurl.z * calm + aCurl.w;
        float curlAmp = (0.007 + 0.036 * pow(max(normH, 0.0001), 1.15)) * calm;
        vec3 spineLocal = vec3(
          aCurl.x + sin(curlPhase) * curlAmp,
          vertY,
          aCurl.y + cos(curlPhase * 0.86 + 1.15) * curlAmp * 0.85 + pow(max(normH, 0.0001), 1.35) * 0.022
        );

        // Exact cylindrical view-space billboarding around the curling vertical spine
        vec4 mvSpine = modelViewMatrix * vec4(spineLocal, 1.0);
        float widthProfile = (0.52 + 0.92 * pow(max(normH, 0.0001), 0.72)) * (0.68 + 0.32 * sin(uv.y * 3.14159265));
        mvSpine.x += position.x * aWisp.z * widthProfile * (0.78 + 0.22 * steam);

        gl_Position = projectionMatrix * mvSpine;
      }
    `,fragmentShader:`
      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uEspressoSteam;

      varying vec2 vUv;
      varying float vLife;
      varying float vNormH;
      varying float vSeed;

      ${In}

      void main() {
        float steam = clamp(uEspressoSteam, 0.0, 1.0);
        if (steam <= 0.002) discard;

        float calm = mix(1.0, 0.24, uReducedMotion);
        float scrollT = uMotionTime * 1.45 * calm;

        // Sinuous S-wave tendril carved with soft Gaussian cross-section + fine FBM vapor
        float sWave = sin(vUv.y * 6.2831853 - scrollT * 1.35 + vSeed) * 0.18 * vUv.y;
        float xDist = abs((vUv.x - 0.5) * 2.0 + sWave);
        float lateral = exp(-xDist * xDist * 5.0) * (1.0 - smoothstep(0.28, 1.0, xDist));

        float vertSoft = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
        float lifeEnv = smoothstep(0.0, 0.14, vLife) * pow(max(1.0 - smoothstep(0.24, 1.0, vLife), 0.0001), 1.2);
        float heightEnv = smoothstep(0.0, 0.06, vNormH) * (1.0 - smoothstep(0.58, 1.0, vNormH));

        vec2 noiseUv = vec2(vUv.x * 2.6 + vSeed * 1.4, vUv.y * 3.2 - scrollT * 0.85);
        float n = fbm3(noiseUv);
        float wisp = smoothstep(0.20, 0.82, n);

        float alpha = lateral * vertSoft * lifeEnv * heightEnv * (0.48 + 0.52 * wisp) * steam * 0.58;
        if (alpha <= 0.002) discard;

        // Warm-ivory coffee vapor catching interior ambient light cleanly at Living Room view
        vec3 warmCream = vec3(1.0, 0.95, 0.88);
        vec3 softTip = mix(vec3(0.92, 0.91, 0.90), vec3(0.98, 0.97, 0.95), uDayFactor);
        vec3 col = mix(warmCream, softTip, smoothstep(0.10, 0.86, vNormH));

        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),l=new o(r,c,On);return l.name=`Particles_Espresso_Steam`,l.position.copy(n),l.renderOrder=14,Hn(l,On),Vn(r,new v(0,.22,0),.75,l),{mesh:l,geometry:r,material:c}}function nr(e){let t=Ln(947381),n=new k,r=new Float32Array(270),i=new Float32Array(360),o=new Float32Array(360);for(let e=0;e<kn;e++){let n=e%5!=1&&e%5!=3,a,s,c;n?(a=-3.6+t()*3.9,c=-2.4+t()*4,s=a<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(a=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=a,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,o[e*4]=t()*Math.PI*2,o[e*4+1]=.55+t()*1.05,o[e*4+2]=t(),o[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new y(r,3)),n.setAttribute(`aDrift`,new y(i,4)),n.setAttribute(`aMote`,new y(o,4)),Vn(n,new v(0,2.8,-.5),7.5);let s=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
      attribute vec4 aDrift;
      attribute vec4 aMote;

      uniform float uMotionTime;
      uniform float uReducedMotion;
      uniform float uDustVisibility;
      uniform float uPixelRatio;

      varying float vAlpha;
      varying float vWarmth;

      void main() {
        float vis = clamp(uDustVisibility, 0.0, 1.0);
        if (vis <= 0.002) {
          gl_PointSize = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          vAlpha = 0.0;
          vWarmth = 0.0;
          return;
        }

        vWarmth = aMote.z;
        float calm = mix(1.0, 0.22, uReducedMotion);
        float wt = uMotionTime * aDrift.w + aMote.x;

        // Slow warm convective currents gently circulating indoors
        vec3 offset = vec3(
          sin(wt) * aDrift.x + cos(wt * 0.53 + aMote.x) * aDrift.x * 0.35,
          sin(wt * 0.78 + aMote.x * 1.3) * aDrift.y + cos(wt * 0.41) * 0.035,
          cos(wt * 0.91 - aMote.x * 0.7) * aDrift.z + sin(wt * 0.47 + 1.4) * aDrift.z * 0.30
        ) * calm;

        vec3 worldPos = position + offset;
        float twinkle = 0.38 + 0.62 * (0.5 + 0.5 * sin(uMotionTime * aMote.y * calm + aMote.x * 2.7));
        vAlpha = vis * twinkle;

        vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
        float distFactor = clamp(6.0 / max(1.2, -mvPos.z), 0.72, 1.28);
        float size = aMote.w * distFactor * min(uPixelRatio, 1.35);
        gl_PointSize = clamp(size, 2.0, 5.5);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uHearthIntensity;

      varying float vAlpha;
      varying float vWarmth;

      void main() {
        if (vAlpha <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 > 0.25) discard;

        float r = sqrt(r2);
        float core = exp(-r2 * 26.0);
        float halo = exp(-r2 * 8.0) * 0.42;
        float shape = (core + halo) * (1.0 - smoothstep(0.16, 0.5, r));

        // Warm golden-amber pinpoint motes catching interior lamps, hearth & Nordic sunbeams
        vec3 amberMote = vec3(1.04, 0.66, 0.26);
        vec3 honeyMote = vec3(1.08, 0.84, 0.46);
        vec3 baseGold = mix(amberMote, honeyMote, vWarmth);
        vec3 dayGold = mix(baseGold, vec3(1.06, 0.92, 0.64), uDayFactor * 0.65);
        vec3 col = dayGold + vec3(0.14, 0.05, 0.0) * clamp(uHearthIntensity, 0.0, 1.0) * (1.0 - uDayFactor * 0.6);

        float intensity = shape * vAlpha * 0.66;
        gl_FragColor = vec4(col * intensity, intensity);
      }
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),c=new D(n,s);return c.name=`Particles_Interior_Dust`,c.renderOrder=9,{points:c,geometry:n,material:s}}function rr(e){let t=new s;t.name=`Season_Particles_Root`;let n=Nn(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=qn(r),a=Jn(r),o=Yn(r),c=Xn(r),l=Zn(r),u=Qn(r),d=$n(r),f=er(r),p=tr(r),m=nr(r);t.add(i.mesh,a.points,o.mesh,c.points,l.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,s=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=Rn(e.hearthIntensity),_=d?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=Rn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),k=zn(.2,.72,Rn(e.cutawayFactor??0)),A=Math.max(+!!e.isInterior,k),j=!!e.isMobile,M=(.18+.82*A)*(j?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=s,C=_,w=D,T=O,E=M;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(s-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let i=O>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(O-T)*a,O===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(M-E)*o}else x=n,S=s,C=_,w=D,T=O,E=M}let N=Bn(e.seasonValue,0),P=Bn(e.seasonValue,1),F=Bn(e.seasonValue,2),I=Bn(e.seasonValue,3),L=Rn(e.chimneySmokeIntensity),ee=1+.55*Rn(F+I);r.uMotionTime.value=b,r.uDayFactor.value=Rn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=N,r.uSummerWeight.value=P,r.uAutumnWeight.value=F,r.uWinterWeight.value=I,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=L,r.uTubActive.value=w,r.uTubSteamBoost.value=ee,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let R=j?Math.round(kn*.5):kn;m.geometry.drawRange.count!==R&&m.geometry.setDrawRange(0,R),i.mesh.visible=N>.002,a.points.visible=P>.002,o.mesh.visible=F>.002,c.points.visible=I>.002,l.group.visible=C>.002,u.mesh.visible=L>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),c.geometry.dispose(),c.material.dispose();for(let e of l.geometries)e.dispose();for(let e of l.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var ir=[`spring`,`summer`,`autumn`,`winter`],ar={spring:0,summer:1,autumn:2,winter:3},or=[.88,.52,.2,0],sr=`nordic_cabin_discovered_v2`,cr=5.5,lr=.25,ur=15;function dr(e){return typeof e==`string`&&Object.prototype.hasOwnProperty.call(me,e)}function fr(e){let t=new Set,n=[];for(let r of e)dr(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function pr(){if(typeof window>`u`)return[];try{let e=window.localStorage?.getItem(sr);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?fr(t):[]}catch{return[]}}function mr(e){if(typeof window<`u`)try{window.localStorage?.setItem(sr,JSON.stringify(e))}catch{}}function hr(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function gr(e){return e===2?1:e===1?.46:0}function _r(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function vr(e){return e===`rain`||e===`lofi`?e:`hearth`}function yr(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function br(e){return Number.isFinite(e)?(e%4+4)%4:2}function xr(e){return Math.round(e*10)/10}function Sr(e){return Math.round(e)}function Cr(e,t,n=4){let r=((t-e)%n+n)%n;return r>n*.5?r-n:r}function wr(e){let t=br(e);return{spring:Math.max(0,1-Math.abs(Cr(t,0,4))),summer:Math.max(0,1-Math.abs(Cr(t,1,4))),autumn:Math.max(0,1-Math.abs(Cr(t,2,4))),winter:Math.max(0,1-Math.abs(Cr(t,3,4)))}}function Tr(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function Er(){return typeof window>`u`?!1:window.innerWidth<=768}function Dr(e=new Date){let t=e.getMonth();try{let n=new Intl.DateTimeFormat(`en-US`,{month:`numeric`,timeZone:`Asia/Hong_Kong`}).format(e),r=Number.parseInt(n,10);Number.isFinite(r)&&r>=1&&r<=12&&(t=r-1)}catch{}return t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`}function Or(e){let t=br(e);return ir[Math.round(t)%4]??`autumn`}function kr(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;if(i){let i=e+a*(1-Math.exp(-n*8*r));return Math.abs(t-i)<.001?t:i}return e+a*(1-Math.exp(-n*r))}function Ar(e,t){if(e===0)return 0;let n=yr(t.autumn+t.winter,0,1),r=e===1?.56:1;return yr((.68+.32*n)*r,0,1)}function jr(e,t){return{tempC:21*e.spring+30*e.summer+18*e.autumn+4*e.winter+(t-.35)*1.4,humidityPct:yr(70*e.spring+76*e.summer+58*e.autumn+48*e.winter-(t-.5)*4,30,96)}}function Mr(e){let t=e.areas.living,n=`Hearth Idle · Ambient`,r=`壁爐待機 · 恆溫舒適`;e.espressoBrewing?(n=`Espresso Brewing · Living`,r=`正在沖煮特濃咖啡`):e.hearthStage===2?e.frontDoorOpen?(n=`Hearth Roaring · Entry Open`,r=`壁爐旺火 · 正門開啟`):e.espressoCupReady?(n=`Hearth Roaring · Cup Ready`,r=`壁爐旺火 · 熱咖啡備好`):(n=`Hearth Roaring · Cozy Warmth`,r=`壁爐旺火 · 溫暖舒適`):e.hearthStage===1?e.espressoCupReady?(n=`Low Embers · Cup Ready`,r=`壁爐微炭 · 熱咖啡備好`):e.atriumPendantOn?(n=`Low Embers · Pendant Warm`,r=`壁爐微炭 · 吊燈柔亮`):(n=`Low Embers · Gentle Glow`,r=`壁爐微炭 · 柔和餘溫`):e.espressoCupReady?(n=`Hearth Off · Cup Ready`,r=`壁爐已熄 · 熱咖啡備好`):e.atriumPendantOn?(n=`Hearth Off · Pendant Lit`,r=`壁爐已熄 · 吊燈亮著`):t.tempC<18.2&&(n=`Hearth Off · Cooling`,r=`壁爐已熄 · 室內微涼`);let i=`Screens Active · Low Glare`,a=`雙屏待機 · 柔和微光`;e.deskLampOn&&(i=`Task Lamp On · Focus Ready`,a=`書檯燈亮 · 專注工作`);let o=`Mirror Off · Training Ready`,s=`訓練空間 · 準備就緒`;e.patioDoorOpen&&e.workoutSessionLogged?(o=`Fresh Breeze · Session Logged`,s=`露台通風 · 今日已訓練`):e.patioDoorOpen?(o=`Patio Open · Fresh Airflow`,s=`趟門開啟 · 自然通風`):e.workoutSessionLogged?(o=`Training Complete · Cool`,s=`今日已訓練 · 舒爽恆溫`):e.wellnessMirrorMode===2?(o=`Mirror Daylight 5200K · Ready`,s=`感應鏡日光 5200K · 就緒`):e.wellnessMirrorMode===1&&(o=`Mirror Warm 3000K · Ready`,s=`感應鏡暖光 3000K · 就緒`);let c=`Dark Rest · Quiet`,l=`柔暗安睡 · 靜謐`;e.bedsideLampOn&&e.loftBlindsOpen>.35?(c=`Warm Lamp · Blinds Open`,l=`床頭暖燈 · 百葉簾開`):e.bedsideLampOn?(c=`Cozy Lamp · Blinds Drawn`,l=`床頭暖燈 · 百葉簾閉`):e.loftBlindsOpen>.35&&(c=`Daylight View · Restful`,l=`全景採光 · 舒眠恆溫`);let u=`Quiet Night Deck`,d=`露台靜謐 · 燈光已關`;e.terraceTubOn&&e.stringLightsOn?(u=`Hinoki Tub · String Lights`,d=`檜木湯池 · 串燈暖亮`):e.terraceTubOn?(u=`Hinoki Tub Steaming`,d=`檜木湯池 · 暖霧繚繞`):e.stringLightsOn?(u=`Edison String Lights On`,d=`露台愛迪生燈串亮`):e.gardenLightsOn&&(u=`Bollard Uplights On`,d=`庭園矮燈亮 · 戶外露台`);let f=u,p=d;if(e.weather.source===`open-meteo`){let t=e.weather.conditionEn??`Live HK`,n=e.weather.conditionZh??`香港即時`;e.terraceTubOn||e.stringLightsOn||e.gardenLightsOn?(f=`${t} · ${u}`,p=`${n} · ${d}`):(f=`${t} · Outdoor`,p=`${n} · 戶外露台`)}return{living:{statusTextEn:n,statusTextZh:r},study:{statusTextEn:i,statusTextZh:a},wellness:{statusTextEn:o,statusTextZh:s},loft:{statusTextEn:c,statusTextZh:l},deck:{statusTextEn:f,statusTextZh:p}}}function Nr(){return{living:{id:`living`,tempC:22.4,humidityPct:pe.living.defaultHumidityPct,lightOn:!0,statusTextEn:`Hearth Roaring · Cozy Warmth`,statusTextZh:`壁爐旺火 · 溫暖舒適`},study:{id:`study`,tempC:pe.study.defaultTempC,humidityPct:pe.study.defaultHumidityPct,lightOn:!0,statusTextEn:`Task Lamp On · Focus Ready`,statusTextZh:`書檯燈亮 · 專注工作`},wellness:{id:`wellness`,tempC:pe.wellness.defaultTempC,humidityPct:pe.wellness.defaultHumidityPct,lightOn:!0,statusTextEn:`Mirror Warm 3000K · Ready`,statusTextZh:`感應鏡暖光 3000K · 就緒`},loft:{id:`loft`,tempC:pe.loft.defaultTempC,humidityPct:pe.loft.defaultHumidityPct,lightOn:!0,statusTextEn:`Warm Lamp · Blinds Open`,statusTextZh:`床頭暖燈 · 百葉簾開`},deck:{id:`deck`,tempC:18,humidityPct:58,lightOn:!0,statusTextEn:`Hinoki Tub · String Lights`,statusTextZh:`檜木湯池 · 串燈暖亮`}}}function Pr(){let[e,,t]=_e.interiorSpawn.spawnPosition,[n,,r]=_e.interiorSpawn.spawnTarget;return Math.atan2(n-e,r-t)}function Fr(){let e=_e.interiorSpawn.spawnPosition;return{season:`autumn`,seasonValue:2,targetSeasonValue:2,seasonAutoSynced:!1,timeOfDay:`night`,dayFactor:0,weather:{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:18,humidityPct:58,weatherCode:2,isDay:!1,fetchedAt:null,conditionEn:`Crisp Dusk`,conditionZh:`微涼夜色`,iconKey:`partly-cloudy-night`},viewMode:`isometric`,activeAreaId:null,openCardAreaId:null,focusedProp:null,nearbyProp:null,lang:`zh`,audioEnabled:!1,reducedMotion:Tr(),portalModalProp:null,inspectingProp:null,cinemaTourActive:!1,discoveredProps:pr(),frontDoorOpen:!1,patioDoorOpen:!1,fireplaceOn:!0,hearthStage:2,hearthIntensity:1,chimneySmokeIntensity:1,mainLightDimmer:.88,vinylPlaying:!1,vinylMood:`hearth`,deskLampOn:!0,loftBlindsOpen:.78,bedsideLampOn:!0,gardenLightsOn:!0,pillTakenToday:!1,workoutSessionLogged:!1,atriumPendantOn:!0,espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0,clockSmoothSweep:!0,terraceTubOn:!0,wellnessMirrorMode:1,stringLightsOn:!0,areas:Nr(),playerPos:[e[0],e[1],e[2]],playerYaw:Pr()}}function Ir(e){let t=0,n=1/0;for(let r=0;r<or.length;r++){let i=Math.abs(e-or[r]);i<n&&(n=i,t=r)}return or[(t+1)%or.length]}function Lr(e){return typeof e==`boolean`?e:e>.5}function Rr(e){let t=Fr();if(!e)return t;let n={...t,...e,areas:e.areas?{...t.areas,...e.areas}:t.areas,weather:e.weather?{...t.weather,...e.weather}:t.weather};return e.hearthStage===void 0?e.fireplaceOn!==void 0&&(n.fireplaceOn=!!e.fireplaceOn,n.hearthStage=n.fireplaceOn?2:0,e.hearthIntensity===void 0&&(n.hearthIntensity=gr(n.hearthStage))):(n.hearthStage=hr(e.hearthStage),n.fireplaceOn=n.hearthStage>0,e.hearthIntensity===void 0&&(n.hearthIntensity=gr(n.hearthStage))),n.vinylMood=vr(n.vinylMood),n.wellnessMirrorMode=_r(n.wellnessMirrorMode),n.espressoBrewProgress=yr(n.espressoBrewProgress,0,1),n.espressoSteamLevel=yr(n.espressoSteamLevel,0,1),n.discoveredProps=fr(n.discoveredProps),n}function zr(e){let t=new Set,n=e=>{let t=Mr(e),n=e.fireplaceOn||e.mainLightDimmer>.05||e.atriumPendantOn,r=e.deskLampOn||e.mainLightDimmer>.1,i=e.wellnessMirrorMode>0||e.mainLightDimmer>.08,a=e.bedsideLampOn||e.mainLightDimmer>.15,o=e.gardenLightsOn||e.stringLightsOn||e.terraceTubOn;return{...e,areas:{living:{...e.areas.living,lightOn:n,...t.living},study:{...e.areas.study,lightOn:r,...t.study},wellness:{...e.areas.wellness,lightOn:i,...t.wellness},loft:{...e.areas.loft,lightOn:a,...t.loft},deck:{...e.areas.deck,lightOn:o,...t.deck}}}},r=n(Rr(e)),i=0,a=+(r.viewMode===`cutaway`),o=!1,s=r,c=0,l={living:{tempC:r.areas.living.tempC,humidityPct:r.areas.living.humidityPct},study:{tempC:r.areas.study.tempC,humidityPct:r.areas.study.humidityPct},wellness:{tempC:r.areas.wellness.tempC,humidityPct:r.areas.wellness.humidityPct},loft:{tempC:r.areas.loft.tempC,humidityPct:r.areas.loft.humidityPct},deck:{tempC:r.areas.deck.tempC,humidityPct:r.areas.deck.humidityPct}},u=()=>{s=r,c=0;for(let e of Array.from(t))e(r)},d=e=>{let t=typeof e==`function`?e(r):e;if(!t||Object.keys(t).length===0)return;let i={...r,...t,areas:t.areas?{...r.areas,...t.areas}:r.areas,weather:t.weather?{...r.weather,...t.weather}:r.weather},a=Object.prototype.hasOwnProperty.call(t,`audioEnabled`),s=Object.prototype.hasOwnProperty.call(t,`vinylPlaying`);a&&!s?i.vinylPlaying=i.audioEnabled:s&&!a&&(i.audioEnabled=i.vinylPlaying);let c=Object.prototype.hasOwnProperty.call(t,`hearthStage`),d=Object.prototype.hasOwnProperty.call(t,`fireplaceOn`);if(c){let e=hr(i.hearthStage);i.hearthStage=e,i.fireplaceOn=e>0}else if(d){let e=!!i.fireplaceOn;i.fireplaceOn=e,i.hearthStage=e?r.hearthStage>0?r.hearthStage:2:0}if(Object.prototype.hasOwnProperty.call(t,`vinylMood`)&&(i.vinylMood=vr(i.vinylMood)),Object.prototype.hasOwnProperty.call(t,`wellnessMirrorMode`)&&(i.wellnessMirrorMode=_r(i.wellnessMirrorMode)),Object.prototype.hasOwnProperty.call(t,`espressoBrewProgress`)&&(i.espressoBrewProgress=yr(i.espressoBrewProgress,0,1)),Object.prototype.hasOwnProperty.call(t,`espressoSteamLevel`)&&(i.espressoSteamLevel=yr(i.espressoSteamLevel,0,1)),Object.prototype.hasOwnProperty.call(t,`discoveredProps`)&&(i.discoveredProps=fr(i.discoveredProps)),Object.prototype.hasOwnProperty.call(t,`season`)&&!Object.prototype.hasOwnProperty.call(t,`targetSeasonValue`)&&(i.targetSeasonValue=ar[i.season],Object.prototype.hasOwnProperty.call(t,`seasonAutoSynced`)||(o=!0)),t.seasonAutoSynced===!0&&(o=!1),t.areas)for(let e of[`living`,`study`,`wellness`,`loft`,`deck`])t.areas[e]&&(l[e].tempC=i.areas[e].tempC,l[e].humidityPct=i.areas[e].humidityPct);r=n(i),u()},f=(e,t)=>{let n=t?.autoSynced??!1;o=!n,d({season:e,targetSeasonValue:ar[e],seasonAutoSynced:n})},p=e=>{o=!0;let t=Number.isFinite(e)?e>=0&&e<=4?e:br(e):2;d({seasonValue:t,targetSeasonValue:t,season:Or(t),seasonAutoSynced:!1})},m=e=>{d({timeOfDay:e})},h=(e,t)=>{let n=t??r.activeAreaId??Se(r.playerPos[0],r.playerPos[1],r.playerPos[2]);d(e===`interior`?{viewMode:e,activeAreaId:n,openCardAreaId:t??null}:{viewMode:e,activeAreaId:t===void 0?null:t,nearbyProp:null})},g=e=>{if(!dr(e)||r.discoveredProps.includes(e))return;let t=[...r.discoveredProps,e];mr(t),d({discoveredProps:t})};return{getState:()=>r,subscribe:e=>(t.add(e),()=>{t.delete(e)}),setState:d,setSeason:f,setSeasonContinuous:p,setTimeOfDay:m,setViewMode:h,setHearthStage:e=>{let t=hr(e);d({hearthStage:t,fireplaceOn:t>0}),g(`Prop_Fireplace`)},setVinylMood:e=>{d({vinylMood:vr(e)}),g(`Prop_Vinyl_Player`)},setInspectingProp:e=>{let t=e!==null&&dr(e)?e:null;d({inspectingProp:t})},setCinemaTourActive:e=>{d({cinemaTourActive:!!e})},markPropDiscovered:g,resetDiscoveredProps:()=>{mr([]),d({discoveredProps:[]})},toggleProp:e=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:!r.frontDoorOpen,focusedProp:e}),g(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:!r.patioDoorOpen,focusedProp:e}),g(e);return;case`Prop_Fireplace`:{let t=r.hearthStage===2?1:r.hearthStage===1?0:2;d({hearthStage:t,fireplaceOn:t>0,focusedProp:e}),g(e);return}case`Prop_Main_Dimmer`:d({mainLightDimmer:Ir(r.mainLightDimmer),focusedProp:e}),g(e);return;case`Prop_Vinyl_Player`:{let t=!r.vinylPlaying;d({vinylPlaying:t,audioEnabled:t,focusedProp:e}),g(e);return}case`Prop_Study_PC`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),g(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:!r.deskLampOn,focusedProp:e}),g(e);return;case`Prop_Loft_Blinds`:d({loftBlindsOpen:r.loftBlindsOpen>.2?0:1,focusedProp:e}),g(e);return;case`Prop_Bedside_Lamp`:d({bedsideLampOn:!r.bedsideLampOn,focusedProp:e}),g(e);return;case`Prop_Pill_Box`:case`Prop_Dumbbells`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),g(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:!r.gardenLightsOn,focusedProp:e}),g(e);return;case`Prop_Weather_Station`:d({openCardAreaId:r.openCardAreaId===`deck`?null:`deck`,focusedProp:e}),g(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:!r.atriumPendantOn,focusedProp:e}),g(e);return;case`Prop_Espresso_Bar`:d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4,focusedProp:e}),g(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:!r.clockSmoothSweep,focusedProp:e}),g(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:!r.terraceTubOn,focusedProp:e}),g(e);return;case`Prop_Wellness_Mirror`:{let t=r.wellnessMirrorMode===1?2:r.wellnessMirrorMode===2?0:1;d({wellnessMirrorMode:t,focusedProp:e}),g(e);return}case`Prop_String_Lights`:d({stringLightsOn:!r.stringLightsOn,focusedProp:e}),g(e);return;default:return e}},setPropValue:(e,t)=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:Lr(t)}),g(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:Lr(t)}),g(e);return;case`Prop_Fireplace`:{let n=typeof t==`boolean`?t?2:0:hr(t);d({hearthStage:n,fireplaceOn:n>0}),g(e);return}case`Prop_Main_Dimmer`:{let n=typeof t==`boolean`?t?.88:0:yr(t,0,1);d({mainLightDimmer:n}),g(e);return}case`Prop_Vinyl_Player`:{let n=Lr(t);d({vinylPlaying:n,audioEnabled:n}),g(e);return}case`Prop_Study_PC`:d({portalModalProp:Lr(t)?e:null}),g(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:Lr(t)}),g(e);return;case`Prop_Loft_Blinds`:{let n=typeof t==`boolean`?+!!t:yr(t,0,1);d({loftBlindsOpen:n}),g(e);return}case`Prop_Bedside_Lamp`:d({bedsideLampOn:Lr(t)}),g(e);return;case`Prop_Pill_Box`:d({pillTakenToday:Lr(t)}),g(e);return;case`Prop_Dumbbells`:d({workoutSessionLogged:Lr(t)}),g(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:Lr(t)}),g(e);return;case`Prop_Weather_Station`:d({openCardAreaId:Lr(t)?`deck`:r.openCardAreaId===`deck`?null:r.openCardAreaId}),g(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:Lr(t)}),g(e);return;case`Prop_Espresso_Bar`:Lr(t)?d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4}):d({espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0}),g(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:Lr(t)}),g(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:Lr(t)}),g(e);return;case`Prop_Wellness_Mirror`:{let n=typeof t==`boolean`?+!!t:_r(t);d({wellnessMirrorMode:n}),g(e);return}case`Prop_String_Lights`:d({stringLightsOn:Lr(t)}),g(e);return;default:return e}},stepSimulation:e=>{let t=Number.isFinite(e)?yr(e,0,.1):0;if(t<=0)return;i+=t;let d=r.seasonValue,f=Cr(r.seasonValue,r.targetSeasonValue,4);if(Math.abs(f)>1e-4){let e=r.reducedMotion?36:5,n=f*(1-Math.exp(-e*t));d=Math.abs(f-n)<1e-4?r.targetSeasonValue===4?4:br(r.targetSeasonValue):br(r.seasonValue+n)}else r.targetSeasonValue!==4&&(d=br(r.targetSeasonValue));let p=wr(d),m=+(r.timeOfDay===`day`),h=kr(r.dayFactor,m,3.6,t,r.reducedMotion),g=gr(r.hearthStage),_=kr(r.hearthIntensity,g,4.2,t,r.reducedMotion),v=Ar(r.hearthStage,p),y=kr(r.chimneySmokeIntensity,v,1.6,t,r.reducedMotion),b=+(r.viewMode===`cutaway`);a=kr(a,b,5.5,t,r.reducedMotion);let x=r.espressoBrewing,S=yr(r.espressoBrewProgress,0,1),C=r.espressoCupReady,w=yr(r.espressoSteamLevel,0,1);x?(S=yr(S+t/cr,0,1),S>=1?(x=!1,S=1,C=!0,w=1):w=yr(Math.max(w,.4+S*.55),0,1)):C&&(w=kr(w,lr,1/ur,t,!1));let T=jr(p,h),E=T.tempC,D=T.humidityPct;if(r.weather.source===`open-meteo`){let e=p[Dr()],t=r.seasonAutoSynced?1:o?.45*e:1;E=T.tempC+(r.weather.tempC-T.tempC)*t,D=T.humidityPct+(r.weather.humidityPct-T.humidityPct)*t}r.terraceTubOn&&(E+=.5,D=yr(D+2,30,96)),l.deck.tempC=kr(l.deck.tempC,E,.85,t,r.reducedMotion),l.deck.humidityPct=kr(l.deck.humidityPct,D,.85,t,r.reducedMotion);let O=20.4*p.spring+23.6*p.summer+19.5*p.autumn+16.8*p.winter+(r.frontDoorOpen?-.5:0),k=O+(22.4+(r.frontDoorOpen?-.4:0)-O)*_,A=56*p.spring+58*p.summer+55*p.autumn+49*p.winter+(r.frontDoorOpen?(l.deck.humidityPct-54)*.12:0),j=yr(A+(52-A)*_,36,78);l.living.tempC=kr(l.living.tempC,k,.45,t,r.reducedMotion),l.living.humidityPct=kr(l.living.humidityPct,j,.45,t,r.reducedMotion);let M=20.8*p.spring+22.4*p.summer+20.8*p.autumn+19.2*p.winter+(r.deskLampOn?.35:0)+_*.35,N=yr(48+(3*p.spring+4*p.summer-4*p.winter)-!!r.deskLampOn,35,70);l.study.tempC=kr(l.study.tempC,M,.55,t,r.reducedMotion),l.study.humidityPct=kr(l.study.humidityPct,N,.55,t,r.reducedMotion);let P=19.4*p.spring+21.2*p.summer+19*p.autumn+17.6*p.winter+(r.workoutSessionLogged?.4:0),F=yr(46+4*p.spring+5*p.summer-4*p.winter,34,72),I=r.patioDoorOpen?.42:0,L=P+(l.deck.tempC-P)*I,ee=yr(F+(l.deck.humidityPct-F)*(r.patioDoorOpen?.45:0),30,90);l.wellness.tempC=kr(l.wellness.tempC,L,.6,t,r.reducedMotion),l.wellness.humidityPct=kr(l.wellness.humidityPct,ee,.6,t,r.reducedMotion);let R=19.8*p.spring+21.4*p.summer+19.8*p.autumn+18.2*p.winter,z=1.3*r.loftBlindsOpen*h,B=-.7*r.loftBlindsOpen*(1-h)*(p.autumn+p.winter),V=R+z+B+(r.bedsideLampOn?.25:0)+_*.55,H=yr(54+(4*p.spring+5*p.summer-5*p.winter)-!!r.bedsideLampOn,36,74);l.loft.tempC=kr(l.loft.tempC,V,.5,t,r.reducedMotion),l.loft.humidityPct=kr(l.loft.humidityPct,H,.5,t,r.reducedMotion);let U={...r,seasonValue:d,dayFactor:h,hearthIntensity:_,chimneySmokeIntensity:y,espressoBrewing:x,espressoBrewProgress:S,espressoCupReady:C,espressoSteamLevel:w,areas:{living:{...r.areas.living,tempC:xr(l.living.tempC),humidityPct:Sr(l.living.humidityPct)},study:{...r.areas.study,tempC:xr(l.study.tempC),humidityPct:Sr(l.study.humidityPct)},wellness:{...r.areas.wellness,tempC:xr(l.wellness.tempC),humidityPct:Sr(l.wellness.humidityPct)},loft:{...r.areas.loft,tempC:xr(l.loft.tempC),humidityPct:Sr(l.loft.humidityPct)},deck:{...r.areas.deck,tempC:xr(l.deck.tempC),humidityPct:Sr(l.deck.humidityPct)}}};r=n(U),c+=t;let W=s,te=W.areas.living.tempC!==r.areas.living.tempC||W.areas.living.humidityPct!==r.areas.living.humidityPct||W.areas.living.statusTextEn!==r.areas.living.statusTextEn||W.areas.loft.tempC!==r.areas.loft.tempC||W.areas.loft.humidityPct!==r.areas.loft.humidityPct||W.areas.study.tempC!==r.areas.study.tempC||W.areas.study.humidityPct!==r.areas.study.humidityPct||W.areas.wellness.tempC!==r.areas.wellness.tempC||W.areas.wellness.humidityPct!==r.areas.wellness.humidityPct||W.areas.wellness.statusTextEn!==r.areas.wellness.statusTextEn||W.areas.deck.tempC!==r.areas.deck.tempC||W.areas.deck.humidityPct!==r.areas.deck.humidityPct||W.areas.deck.statusTextEn!==r.areas.deck.statusTextEn||W.espressoBrewing!==r.espressoBrewing||W.espressoCupReady!==r.espressoCupReady,G=W.seasonValue!==r.seasonValue&&r.seasonValue===r.targetSeasonValue||W.dayFactor!==r.dayFactor&&(r.dayFactor===0||r.dayFactor===1)||W.hearthIntensity!==r.hearthIntensity&&r.hearthIntensity===g||W.chimneySmokeIntensity!==r.chimneySmokeIntensity&&r.chimneySmokeIntensity===0||W.espressoSteamLevel!==r.espressoSteamLevel&&r.espressoSteamLevel===lr,K=Math.abs(W.seasonValue-r.seasonValue)>=.005||Math.abs(W.dayFactor-r.dayFactor)>=.005||Math.abs(W.hearthIntensity-r.hearthIntensity)>=.005||Math.abs(W.chimneySmokeIntensity-r.chimneySmokeIntensity)>=.005||Math.abs(W.espressoBrewProgress-r.espressoBrewProgress)>=.01;(te||G||K&&c>=.1)&&u()},getLightingParams:e=>({time:i,seasonValue:r.seasonValue,dayFactor:r.dayFactor,fireplaceOn:r.fireplaceOn,hearthIntensity:r.hearthIntensity,mainLightDimmer:r.mainLightDimmer,deskLampOn:r.deskLampOn,bedsideLampOn:r.bedsideLampOn,gardenLightsOn:r.gardenLightsOn,blindsOpen:r.loftBlindsOpen,cutawayFactor:a,isMobile:e?.isMobile??Er(),hearthStage:r.hearthStage,atriumPendantOn:r.atriumPendantOn,espressoBrewing:r.espressoBrewing,espressoCupReady:r.espressoCupReady,terraceTubOn:r.terraceTubOn,wellnessMirrorMode:r.wellnessMirrorMode,stringLightsOn:r.stringLightsOn,vinylPlaying:r.vinylPlaying,pillTakenToday:r.pillTakenToday,weatherCode:r.weather.weatherCode}),getSeasonWeights:()=>wr(r.seasonValue)}}var Br=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Vr(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Hr(e=new Date){return Dr(e)}function Ur(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Wr(e,t){let n=Hr(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&Gr(e),n}function Gr(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:Ur())?`day`:`night`;return e.setTimeOfDay(n),n}function Kr(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Vr(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function qr(e,t){if(typeof fetch!=`function`){let t=Kr(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(Br,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Vr(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Wr(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&Gr(e),m}catch{let t=Kr(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function Jr(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,qr(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var Yr=.38,Xr=.145,Zr=650,Qr=.22,$r=.24,ei=.2,ti=.03,ni=5e-4,ri=4,ii=4096,ai=6800,oi=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function si(e){return e===`rain`||e===`lofi`?e:`hearth`}function ci(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function li(e){return ci(e,0,1)}function ui(e){return Number.isFinite(e)?(e%4+4)%4:2}function di(e){let t=ui(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function fi(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function pi(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function mi(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*ri)),r=Math.min(ii,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=fi(0x9e3779b9^e*0x85ebca6b),n=fi(0xc2b2ae35^e*668265263),c=fi(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}pi(l,a.getChannelData(e),r,.65),pi(u,o.getChannelData(e),r,.78),pi(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function hi(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function gi(){return typeof document<`u`&&document.hidden===!0}function _i(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||gi()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=ni||(x.set(e,i),e.setTargetAtTime(i,n,r))}function D(){let e=hi();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=ci(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=mi(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let D=a(l,1.07),O=i(t.createBiquadFilter());O.type=`bandpass`,O.frequency.value=1650,O.Q.value=.9,o(.17,320,O.frequency);let k=i(t.createGain());k.gain.value=0,D.connect(O),O.connect(k),k.connect(C);let A=i(t.createGain());A.gain.value=0,A.connect(C);let j=i(t.createGain());j.gain.value=1,j.connect(d);let M=a(l,.94),N=i(t.createBiquadFilter());N.type=`bandpass`,N.frequency.value=410,N.Q.value=.58,o(.085,95,N.frequency);let P=i(t.createGain());P.gain.value=0,M.connect(N),N.connect(P),P.connect(j);let F=i(t.createBiquadFilter());F.type=`lowpass`,F.frequency.value=5100,F.Q.value=.6;let I=i(t.createGain());I.gain.value=0,F.connect(I),I.connect(j);let L=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(F)};L(3860,4140,18,.34,-.32),L(4290,4560,21,.26,.34);let ee=i(t.createGain());ee.gain.value=1,ee.connect(d);let R=a(l,.97),z=i(t.createBiquadFilter());z.type=`bandpass`,z.frequency.value=360,z.Q.value=.85,o(.12,125,z.frequency);let B=i(t.createGain());B.gain.value=0,R.connect(z),z.connect(B),B.connect(ee);let V=a(c,.92),H=i(t.createBiquadFilter());H.type=`highpass`,H.frequency.value=740,H.Q.value=.65;let U=i(t.createBiquadFilter());U.type=`bandpass`,U.frequency.value=1950,U.Q.value=1.05,o(.18,460,U.frequency);let W=i(t.createGain());W.gain.value=.6,o(.23,.36,W.gain);let te=i(t.createGain());te.gain.value=0,V.connect(H),H.connect(U),U.connect(W),W.connect(te),te.connect(ee);let G=i(t.createGain());G.gain.value=1,G.connect(d);let K=a(l,.88),ne=i(t.createBiquadFilter());ne.type=`bandpass`,ne.frequency.value=320,ne.Q.value=2.6,o(.075,100,ne.frequency);let re=i(t.createGain());re.gain.value=0,K.connect(ne),ne.connect(re),re.connect(G);let ie=a(u,.8),ae=i(t.createBiquadFilter());ae.type=`lowpass`,ae.frequency.value=170,ae.Q.value=.6;let oe=i(t.createGain());oe.gain.value=0,ie.connect(ae),ae.connect(oe),oe.connect(G);let se=i(t.createGain());se.gain.value=1,se.connect(d);let ce=a(l,1.03),le=i(t.createBiquadFilter());le.type=`highpass`,le.frequency.value=240,le.Q.value=.65;let ue=i(t.createBiquadFilter());ue.type=`lowpass`,ue.frequency.value=1650,ue.Q.value=.7;let de=i(t.createGain());de.gain.value=.85,o(.09,.14,de.gain);let q=i(t.createGain());q.gain.value=0,ce.connect(le),le.connect(ue),ue.connect(de),de.connect(q),q.connect(se);let fe=a(u,.91),pe=i(t.createBiquadFilter());pe.type=`lowpass`,pe.frequency.value=135,pe.Q.value=1.15;let J=i(t.createGain());J.gain.value=0,fe.connect(pe),pe.connect(J),J.connect(se);let me=i(t.createGain());me.gain.value=0,me.connect(se);let he=i(t.createGain());he.gain.value=1,he.connect(d);let ge=i(t.createBiquadFilter());ge.type=`lowpass`,ge.frequency.value=920,ge.Q.value=.65;let _e=i(t.createGain());_e.gain.value=0,ge.connect(_e),_e.connect(he);let ve=a(l,.98),ye=i(t.createBiquadFilter());ye.type=`bandpass`,ye.frequency.value=1480,ye.Q.value=.85;let be=i(t.createGain());be.gain.value=0,ve.connect(ye),ye.connect(be),be.connect(d);let xe=i(t.createGain());xe.gain.value=0,xe.connect(d);let Se=i(t.createGain());Se.gain.value=1,Se.connect(d);let Ce=t.createOscillator();Ce.type=`triangle`,Ce.frequency.value=240;let we=t.createOscillator();we.type=`sine`,we.frequency.value=120,n.push(Ce,we);let Y=i(t.createGain());Y.gain.value=.45;let X=i(t.createBiquadFilter());X.type=`lowpass`,X.frequency.value=480,X.Q.value=.8;let Te=i(t.createGain());Te.gain.value=.84,o(6.5,.14,Te.gain);let Ee=i(t.createGain());Ee.gain.value=0,Ce.connect(X),we.connect(Y),Y.connect(X),X.connect(Te),Te.connect(Ee),Ee.connect(Se);let De=a(l,1.12),Oe=i(t.createBiquadFilter());Oe.type=`bandpass`,Oe.frequency.value=2900,Oe.Q.value=1.1;let ke=i(t.createGain());ke.gain.value=0,De.connect(Oe),Oe.connect(ke),ke.connect(Se);let Ae=a(l,.86),je=i(t.createBiquadFilter());je.type=`lowpass`,je.frequency.value=340,je.Q.value=.7,o(.14,85,je.frequency);let Me=i(t.createGain());Me.gain.value=0,Ae.connect(je),je.connect(Me),Me.connect(d);let Ne=i(t.createGain());Ne.gain.value=.75,Ne.connect(d);let Pe=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(Pe)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:k,springMistFilter:O,springDropBus:A,summerBus:j,summerBreezeGain:P,summerCricketGain:I,autumnBus:ee,autumnBodyGain:B,autumnRustleGain:te,winterBus:G,winterWhistleFilter:ne,winterWhistleGain:re,winterBedGain:oe,rainBus:se,rainBodyFilter:ue,rainBodyGain:q,rainResonanceGain:J,rainDropBus:me,lofiBus:he,lofiWarmFilter:ge,lofiGain:_e,vinylWarmthGain:be,vinylTickBus:xe,espressoBus:Se,espressoPumpGain:Ee,espressoSteamGain:ke,terraceTubGain:Me,sfxBus:Ne,sources:n,nodes:r}}function O(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=ci((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function k(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(O(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;O(e,t,.45+Math.random()*.25)}k()}},a)}function A(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function j(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function M(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),j(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function N(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),j(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function P(e){let{ctx:t}=e,n=oi[l%oi.length];l=(l+1)%oi.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function F(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(M(e),Math.random()<.35&&M(e)),y>.08&&A(e),F())},n)}function I(t){o===null&&e&&T()&&b===`lofi`&&(t&&P(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(P(e),I(!1))},ai))}function L(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(N(e),L())},n)}function ee(){T()?(v>.02?k():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?F():a!==null&&(clearTimeout(a),a=null),b===`lofi`?I(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?L():s!==null&&(clearTimeout(s),s=null)):w(!0)}function R(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=ci(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,ri-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=ci(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;default:return t}}function z(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!gi(),o=!!d.fireplaceOn,s=!!d.isInterior,l=si(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<ti)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=li(d.hearthIntensity),C=o?S:0;v=C;let w=li(d.dayFactor),T=di(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?Yr:0,i,Xr);let D=l===`hearth`?1:l===`rain`?.62:.48,O=l===`hearth`?1:l===`rain`?.42:.36,k=s?158:108,A=s?4200:1550,j=C*D*(s?.42:.11),M=C*D*(s?.095:.018),N=C*D*(s?.28:.048);E(e.rumbleFilter.frequency,k,i,$r),E(e.crackleWarmFilter.frequency,A,i,$r),E(e.rumbleGain.gain,j,i,ei),E(e.emberBodyGain.gain,M,i,ei),E(e.crackleBus.gain,N,i,ei);let P=(s?.36:1)*O,F=(s?.22:1)*O,I=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*P*I,i,Qr),E(e.springMistFilter.frequency,s?1150:1650,i,$r),E(e.springMistGain.gain,T.spring*.065*F,i,Qr),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*O,i,Qr);let L=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*P*(.94+.08*w),i,Qr),E(e.summerCricketGain.gain,T.summer*.032*L*(s?.28:1)*O,i,Qr),E(e.autumnBodyGain.gain,T.autumn*.18*P*I,i,Qr),E(e.autumnRustleGain.gain,T.autumn*.11*F*(.9+.15*w),i,Qr);let R=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,$r),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*R*O,i,Qr),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*R*O,i,Qr);let z=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,$r),E(e.rainBodyGain.gain,z?s?.075:.115:0,i,Qr),E(e.rainResonanceGain.gain,z?s?.095:.024:0,i,Qr),E(e.rainDropBus.gain,z?s?.44:.75:0,i,Qr);let B=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,$r),E(e.lofiGain.gain,B?s?.46:.25:0,i,Qr);let V=z||B;E(e.vinylWarmthGain.gain,V?s?.011:.006:0,i,Qr),E(e.vinylTickBus.gain,V?s?.28:.14:0,i,Qr),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,Qr),ee()}function B(){if(!n&&e){if(gi())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!gi()&&z(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,B),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=D(),!e))return;if(gi()){z(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||gi())return;z(!0);return}if(w(!0),!e)return;z(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},Zr)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:si(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&z(!1))},playSfx(t){if(e&&T())try{R(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,B),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function vi(e){return e}function yi(e,t){e.setState(t)}function bi(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?yi(e,{inspectingProp:t,focusedProp:t}):yi(e,{inspectingProp:t})}function xi(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):yi(e,{cinemaTourActive:t})}var Si=[17.2,13.3,17.8],Ci=_e.isometric.target,wi=_e.isometric.fov,Ti=.36,Ei=1.32,Di=8.5,Oi=36,ki=.065,Ai=.72,ji=.85,Mi=.65,Ni=.58,Pi=.42,Fi=.5,Ii=.42,Li=.28,Ri=.78,zi=1.28,Bi=9.5,Vi=32,Hi=56,Ui=1.15,Wi=.16,Gi=1.15,Ki=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],qi=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],Ji=[14.6,18.8,15.2],Yi=[0,1.65,-.15],Xi=_e.cutaway.fov,Zi=.26,Qi=1.28,$i=7.5,ea=36,ta=.8,na=.5,ra=43.5,ia=1.18,aa=-.65,oa=46,sa=1.12,ca=74,la=ve.eyeHeight,ua=ve.playerRadius,da=2.85,fa=4.1,pa=1.85,ma=.45,ha=1.5,ga=.55,_a=1.25,va=R.degToRad(62),ya=4,ba=.0032,xa=.0044,Sa=.12,Ca=6,wa=4,Ta=.55,Ea=q.roof.cutawayLiftY,Da=_e.interiorSpawn.fov,Oa={living:{position:_e.interiorSpawn.spawnPosition,target:_e.interiorSpawn.spawnTarget,floorY:q.groundFloorY},study:{position:[1.45,q.groundFloorY+la,-1.55],target:[3.82,1.42,-1.42],floorY:q.groundFloorY},wellness:{position:[1.55,q.groundFloorY+la,1.32],target:[3.15,1.08,1.05],floorY:q.groundFloorY},loft:{position:[.55,q.loftFloorY+la,-2.2],target:[2.4,4.25,-1.6],floorY:q.loftFloorY},deck:{position:[.25,q.floors.deckFront.topY+la,3.85],target:[-.8,2,1.5],floorY:q.floors.deckFront.topY}};function ka(e,t,n){return e<t?t:e>n?n:e}function Aa(e){return e<0?0:e>1?1:e}function ja(e){let t=Aa(e);return t*t*(3-2*t)}function Ma(e,t,n){return ja((n-e)/(t-e))}function Na(e){let t=Aa(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Pa(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function Fa(e,t){return Pa(t-e)}function Ia(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:ka(Math.asin(ka(t/r,-1,1)),-va,va)}}function La(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function Ra(e){return Array.isArray(e)?e:[e]}function za(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();t+=Math.floor(a?a.count/3:i.count/3)}if(t===0)return null;let n=new Float32Array(t*9),r=new v,i=new v,a=new v,o=0;for(let t=0;t<e.length;t++){let s=e[t],c=s.geometry,l=c.getAttribute(`position`);if(!l)continue;s.updateWorldMatrix(!0,!1);let u=s.matrixWorld,d=u.determinant()<0,f=c.getIndex();if(f){let e=Math.floor(f.count/3);for(let t=0;t<e;t++){let e=f.getX(t*3),s=f.getX(t*3+(d?2:1)),c=f.getX(t*3+(d?1:2));r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}else{let e=Math.floor(l.count/3);for(let t=0;t<e;t++){let e=t*3,s=t*3+(d?2:1),c=t*3+(d?1:2);r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}}let s=new k;return s.setAttribute(`position`,new y(n,3)),s.computeBoundingBox(),s.computeBoundingSphere(),{geometry:s,bvh:new ue(s,{strategy:2,maxDepth:24,targetLeafSize:8})}}function Ba(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof L))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of Ra(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof L){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of Ra(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function Va(e,n,r,i){let a=!1,o=!1;r.root.updateMatrixWorld(!0);let s=[],c=[];r.groups.Col_Walkable.traverse(e=>{if(!(e instanceof L))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?s.push(e):c.push(e)});let l=za(s),u=za(c),d=r.groups.Roof_Detachable,p=d.position.y,m=Ba(r),h=new ne(e,n);h.enableDamping=!0,h.dampingFactor=ki,h.enablePan=!1,h.rotateSpeed=Ai,h.zoomSpeed=ji,h.minPolarAngle=Ti,h.maxPolarAngle=Ei,h.minDistance=Di,h.maxDistance=Oi,h.minAzimuthAngle=-1/0,h.maxAzimuthAngle=1/0;let g=e=>{h.minAzimuthAngle=-1/0,h.maxAzimuthAngle=1/0,h.rotateSpeed=Ai,h.zoomSpeed=ji,e===`cutaway`?(h.minPolarAngle=Zi,h.maxPolarAngle=Qi,h.minDistance=$i,h.maxDistance=ea):(h.minPolarAngle=Ti,h.maxPolarAngle=Ei,h.minDistance=Di,h.maxDistance=Oi)},_=(e,t)=>{F.subVectors(e,t),I.setFromVector3(F);let n=Math.max(.65,I.radius);h.minDistance=Math.max(.55,n*Ri),h.maxDistance=n*zi,h.minPolarAngle=ka(I.phi-Li,.22,Math.PI-.22),h.maxPolarAngle=ka(I.phi+Li,.22,Math.PI-.22),h.minAzimuthAngle=I.theta-Ii,h.maxAzimuthAngle=I.theta+Ii,h.rotateSpeed=Pi,h.zoomSpeed=Fi},y=()=>{let t=b.copy(e.position),n=x.copy(h.target),r=h.enableDamping;h.enableDamping=!1,h.update(),h.enableDamping=r,e.position.copy(t),h.target.copy(n),e.lookAt(n)},b=new v,x=new v,C=new v,w=new v,T=new v,D=new v,O=new v,k=new P,A=new f(new v,new v(0,-1,0)),j=new v,M=new v,N=new v,F=new v,I=new t,ee=new S(Ki.map(e=>new v(e[0],e[1],e[2])),!0,`centripetal`),z=new S(qi.map(e=>new v(e[0],e[1],e[2])),!0,`centripetal`),B=i.getState().viewMode,V=+(B===`cutaway`),H=-1,U=null,W=null,te=42,G=!1,K=0,re=i.getState().seasonValue,ie=0,ae=Ui,oe=0,se=new v,ce=new v,le=wi,ue=Oa.living,de=Ia(ue.target[0]-ue.position[0],ue.target[1]-ue.position[1],ue.target[2]-ue.position[2]),q=new v(ue.position[0],ue.floorY,ue.position[2]),fe=ue.floorY+la,J=de.yaw,he=de.pitch,ge=J,ye=he,be=new E(0,0),xe=null,Ce=0,we=new E(0,0),Y=null,X=new Set,Te=null,Ee=0,De=0,Oe=0,ke=0,Ae=!1,je=0,Me=!1,Ne=!1,Pe=0,Fe=[ue.position[0],ue.position[1],ue.position[2]],Ie=J,Le=i.getState().activeAreaId,Re=e=>{Me=e,Ne!==e&&(Ne=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},ze=e=>{let t=Aa(e);if(Math.abs(t-H)<1e-5)return;H=t;let n=ja(t)*Ea;d.position.y=p+n;let r=t<.96;d.visible=r;let i=Aa(1-Ma(.12,.95,t)),a=t>.001&&r;for(let e=0;e<m.fadeEntries.length;e++){let t=m.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<m.emissiveMeshes.length;e++)m.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-Ma(.2,.94,t));for(let e=0;e<m.snowCaps.length;e++){let t=m.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},Z=(e,t,n)=>{if(!l)return t;let r=t+ma;A.origin.set(e,r,n),A.direction.set(0,-1,0);let i=6.45,a=l.bvh.raycast(A,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<Ta)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=l.bvh.raycast(A,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<Ta)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},Be=(e,t,n,r,i)=>{let a=ua,o=a*a;w.set(t.x,n,t.z),k.min.set(t.x-a,n-a,t.z-a),k.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(k),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(D),D.y>=Ta))||(e.closestPointToPoint(w,T),O.subVectors(w,T),O.lengthSq()>=o))return!1;let n=O.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=O.x,u=O.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,w.x=t.x,w.z=t.z,k.min.x=t.x-a,k.max.x=t.x+a,k.min.z=t.z-a,k.max.z=t.z+a}}else{e.getNormal(D),l=D.x,u=D.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,w.x=t.x,w.z=t.z,k.min.x=t.x-a,k.max.x=t.x+a,k.min.z=t.z-a,k.max.z=t.z+a}}return!1}})},Ve=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=ka(Math.ceil(n/Sa),1,Ca),i=e/r,a=t/r,o=ve.plinthWalkBoundsXZ,s=o.minX+ua,c=o.maxX-ua,d=o.minZ+ua,f=o.maxZ-ua;for(let e=0;e<r;e++){let e=q.x,t=q.y,n=q.z;q.x=ka(q.x+i,s,c),q.z=ka(q.z+a,d,f);let r=t+ma;for(let e=0;e<wa;e++)u&&(Be(u.bvh,q,t+ga,!1,r),Be(u.bvh,q,t+_a,!1,r)),l&&(Be(l.bvh,q,t+ga,!0,r),Be(l.bvh,q,t+_a,!0,r)),q.x=ka(q.x,s,c),q.z=ka(q.z,d,f);let o=Z(q.x,t,q.z);if(o===null||t-o>ha){q.set(e,t,n);break}q.y=o}},He=()=>{e.position.set(q.x,fe,q.z);let t=Math.cos(he);C.set(q.x+Math.sin(J)*t,fe+Math.sin(he),q.z+Math.cos(J)*t),e.up.set(0,1,0),e.lookAt(C)},Ue=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},We=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=ta?0:Ma(ta,na,t)},Ge=e=>{let t=We();return e===`interior`?R.lerp(Da,ca,t):e===`cutaway`?R.lerp(Xi,oa,t):R.lerp(wi,ra,t)},Ke=e=>e+We()*(ra-wi),qe=e=>ka(e+We()*Bi,32,66),Je=e=>{let t=We();if(e===`cutaway`){let e=new v(...Yi),n=new v(...Ji),r=R.lerp(1,sa,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:Ge(`cutaway`)}}let n=new v(Ci[0],Ci[1]+aa*t,Ci[2]),r=new v(Si[0]-Ci[0],Si[1]-Ci[1],Si[2]-Ci[2]),i=R.lerp(1,ia,t);return{pos:n.clone().addScaledVector(r,i),target:n,fov:Ge(`isometric`)}},Ye=e.aspect,Xe=(t,n=4)=>B!==`interior`||U!==null||G?t.copy(h.target):(e.getWorldDirection(j),t.copy(e.position).addScaledVector(j,n)),Ze=e=>i.getState().reducedMotion?Math.min(.12,e*.2):e,Qe=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&y();let n=e.position.clone(),r=Xe(new v,4.5),i=Ia(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z);Y={kind:t.kind,elapsed:0,duration:Math.max(.01,Ze(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:t.destFloorY??t.endPos.y-la,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},$e=t=>{if(!Y)return;let n=Y;if(Y=null,n.kind===`interior_fly`&&t){q.set(n.endPos.x,n.destFloorY,n.endPos.z);let e=Z(q.x,q.y,q.z);e!==null&&(q.y=e),fe=q.y+la,J=n.destYaw,he=n.destPitch,ge=J,ye=he,Ue(n.endFov),He()}else if(n.kind===`interior_look`){e.getWorldDirection(j);let t=Ia(j.x,j.y,j.z);J=t.yaw,he=t.pitch,ge=J,ye=he}else n.kind===`exterior`?y():n.kind===`prop_inspect`&&(t&&U!==null?(_(n.endPos,n.endTarget),h.enabled=!0,e.position.copy(n.endPos),h.target.copy(n.endTarget),Ue(n.endFov),e.lookAt(n.endTarget),y()):(h.enabled=B!==`interior`,h.enabled&&y()))},et=()=>{xe=null,Ce=0},tt=t=>{let n=B===`interior`?e.position.x:q.x,r=B===`interior`?e.position.y:fe,a=B===`interior`?e.position.z:q.z,s=Se(n,r,a),c=Math.hypot(n-Fe[0],r-Fe[1],a-Fe[2]),l=Math.abs(Fa(Ie,J));if(!(!t&&(B!==`interior`||s===Le)&&(Pe<.05||c<.03&&l<.025))){Pe=0,Fe[0]=n,Fe[1]=r,Fe[2]=a,Ie=J,B===`interior`&&(Le=s),o=!0;try{B===`interior`?i.setState({playerPos:[n,r,a],playerYaw:J,activeAreaId:s}):i.setState({playerPos:[n,r,a],playerYaw:J})}finally{o=!1}}},nt=()=>{let e=U!==null||W!==null;if(U=null,W=null,e){g(B===`cutaway`?`cutaway`:`isometric`);let e=vi(i.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){o=!0;try{bi(i,null,!1)}finally{o=!1}}}},rt=()=>{if(a)return;let e=G;G=!1,oe=0,e&&(g(B===`cutaway`?`cutaway`:`isometric`),h.enabled=B!==`interior`,h.enabled&&y());let t=vi(i.getState());if(e||t.cinemaTourActive===!0){o=!0;try{xi(i,!1)}finally{o=!1}}},it=()=>{if(a||G)return;nt(),$e(!1),et(),be.set(0,0),X.clear(),Re(!1),se.copy(e.position),Xe(ce,4.5),le=e.fov,B=`isometric`,g(`isometric`),h.enabled=!0,h.target.copy(ce),K=0,ie=0,ae=i.getState().reducedMotion?Wi:Ui,re=i.getState().seasonValue,oe=0,G=!0;let t=i.getState();o=!0;try{t.viewMode!==`isometric`&&i.setViewMode(`isometric`,null),xi(i,!0)}finally{o=!1}Le=null},at=()=>G,ot=e=>{if(a)return;G&&rt(),nt();let t=B,n=e??`living`,r=Oa[n];if(t!==`interior`){o=!0;try{i.setPropValue(`Prop_Front_Door`,!0)}finally{o=!1}}B=`interior`,h.enabled=!1,et(),be.set(0,0),Re(!1);let s=new v(...r.position),c=new v(...r.target),l=Z(s.x,r.floorY,s.z)??r.floorY;s.y=l+la;let u=Ia(c.x-s.x,c.y-s.y,c.z-s.z);q.set(s.x,l,s.z),fe=l+la,J=u.yaw,he=u.pitch,ge=J,ye=he;let d=t!==`interior`&&n===`living`,f=d?new v(_e.interiorSpawn.approachPosition[0],_e.interiorSpawn.approachPosition[1]+.35,_e.interiorSpawn.approachPosition[2]+.35):null;Qe({kind:`interior_fly`,endPos:s,endTarget:c,endFov:Ge(`interior`),duration:d?.95:.72,controlPos:f,destFloorY:l});let p=i.getState();if(p.viewMode!==`interior`||p.activeAreaId!==n){o=!0;try{i.setViewMode(`interior`,n)}finally{o=!1}}Le=n,tt(!0)},st=e=>{if(a)return;if(G&&rt(),nt(),e===`interior`){if(B===`interior`)return;ot(i.getState().activeAreaId??`living`);return}B=e,et(),be.set(0,0),X.clear(),g(e),h.enabled=!0;let t=Je(e);if(Qe({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),i.getState().viewMode!==e){o=!0;try{i.setViewMode(e,null)}finally{o=!1}}Le=null},ct=()=>{st(`isometric`)},lt=(e,t)=>{if(!a){if(G&&rt(),nt(),t===!0||t===void 0&&B===`interior`)ot(e);else{if(B===`interior`){B=`isometric`,g(`isometric`),h.enabled=!0,et(),be.set(0,0),X.clear(),o=!0;try{i.setViewMode(`isometric`,e)}finally{o=!1}}if(B===`cutaway`){let t=pe[e],n=new v(...t.cutawayAnchor),r=n.clone().add(new v(5.8,7.6,6.2));Qe({kind:`exterior`,endPos:r,endTarget:n,endFov:Ge(`cutaway`),duration:.72})}else{let t=_e.areas[e];Qe({kind:`exterior`,endPos:new v(...t.position),endTarget:new v(...t.target),endFov:Ke(t.fov),duration:.72})}if(i.getState().activeAreaId!==e){o=!0;try{i.setState({activeAreaId:e})}finally{o=!1}}Le=e}}},ut=t=>{if(a)return;G&&rt();let n=me[t];if(!n)return;if(W===null){let t=Y!==null&&Y.kind===`interior_fly`,n=t?Y.endPos.clone():e.position.clone(),r=t?Y.endTarget.clone():Xe(new v,4.5),a=t?Y.endFov:e.fov,o=t?new v(Y.endPos.x,Y.destFloorY,Y.endPos.z):q.clone(),s=t?Y.destFloorY+la:fe,c=t?Y.destYaw:J,l=t?Y.destPitch:he;W={viewMode:B,position:n,target:r,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:i.getState().activeAreaId}}et(),be.set(0,0),X.clear(),Re(!1);let r,s,c;n.inspectPose?(r=new v(...n.inspectPose.inspectCameraPos),s=new v(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new v(...n.position),r=s.clone().add(new v(1.2,.5,1.4)),c=42),U=t,te=c;let l=qe(c);o=!0;try{bi(i,t,!0)}finally{o=!1}i.getState().reducedMotion?(Y=null,_(r,s),h.enabled=!0,e.position.copy(r),h.target.copy(s),Ue(l),e.lookAt(s),y()):(h.enabled=!1,Qe({kind:`prop_inspect`,endPos:r,endTarget:s,endFov:l,duration:Mi}))},dt=()=>{if(a)return;let t=W;U=null,W=null;let n=vi(i.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){o=!0;try{bi(i,null,!1)}finally{o=!1}}if(!t)return;et(),be.set(0,0),X.clear(),Re(!1),B=t.viewMode;let r=i.getState().reducedMotion;if(t.viewMode===`interior`){if(g(`isometric`),h.enabled=!1,q.copy(t.playerFootPos),fe=t.smoothedEyeY,J=t.yaw,he=t.pitch,ge=t.yaw,ye=t.pitch,i.getState().viewMode!==`interior`){o=!0;try{i.setViewMode(`interior`,t.activeAreaId??`living`)}finally{o=!1}}if(r){Y=null,Ue(t.fov),He(),tt(!0);return}Qe({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Ni,destFloorY:t.playerFootPos.y,destYaw:t.yaw,destPitch:t.pitch})}else{if(g(t.viewMode),h.enabled=!0,i.getState().viewMode!==t.viewMode){o=!0;try{i.setViewMode(t.viewMode,t.activeAreaId)}finally{o=!1}}r?(Y=null,e.position.copy(t.position),h.target.copy(t.target),Ue(t.fov),e.lookAt(t.target),y()):Qe({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Ni})}},ft=e=>{if(a||B!==`interior`||U!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;Y&&$e(!0);let t=ve.plinthWalkBoundsXZ,n=ka(e.x,t.minX+ua,t.maxX-ua),r=ka(e.z,t.minZ+ua,t.maxZ-ua);xe=new v(n,e.y,r),Ce=0,we.set(q.x,q.z)},pt=()=>!G&&(U!==null||B!==`interior`),mt=()=>{!a&&G&&rt()},ht=()=>{G&&rt(),Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&$e(!0)},gt=()=>{pt()&&Te===null&&je===0&&Re(!1)},_t=e=>{if(a)return;G&&rt();let t=pt();e.pointerType===`touch`&&(je+=1,je>=2&&t&&Re(!0)),t?(Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&$e(!0),Te===null&&(e.pointerType!==`mouse`||e.button===0)&&(Te=e.pointerId,Ee=e.clientX,De=e.clientY,Oe=e.clientX,ke=e.clientY,Ae=!1)):(e.pointerType!==`mouse`||e.button===0)&&Te===null&&(Te=e.pointerId,Ee=e.clientX,De=e.clientY,Oe=e.clientX,ke=e.clientY,Ae=!1)},vt=e=>{if(a||Te!==e.pointerId)return;let t=e.clientX-Ee,n=e.clientY-De,r=e.clientX-Oe,i=e.clientY-ke;Oe=e.clientX,ke=e.clientY;let o=B===`interior`&&U===null&&!G;if(!Ae){if(Math.hypot(t,n)<ya)return;Ae=!0,Re(!0),o&&(et(),Y&&$e(!0))}if(o){let t=e.pointerType===`touch`?xa:ba;ge=Pa(ge-r*t),ye=ka(ye-i*t,-va,va)}},yt=e=>{e.pointerType===`touch`&&(je=Math.max(0,je-1)),Te===e.pointerId&&(Te=null,Ae=!1),Te===null&&je===0&&Re(!1)},bt=()=>{a||(G&&rt(),Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&$e(!0))},xt=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,St=e=>{a||e.metaKey||e.ctrlKey||e.altKey||La(e.target)||La(document.activeElement)||(G&&xt(e.code)?rt():B===`interior`&&U===null&&i.getState().portalModalProp===null&&xt(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||i.getState().nearbyProp===null)&&(X.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(et(),Y&&$e(!0)))))},Ct=e=>{X.delete(e.code)},wt=()=>{X.clear(),Te=null,je=0,Ae=!1,Re(!1)},Tt=()=>{document.hidden&&wt()};h.addEventListener(`start`,ht),h.addEventListener(`end`,gt),n.addEventListener(`pointerdown`,mt,{capture:!0,passive:!0}),n.addEventListener(`wheel`,mt,{capture:!0,passive:!0}),n.addEventListener(`touchstart`,mt,{capture:!0,passive:!0}),n.addEventListener(`pointerdown`,_t,{passive:!0}),n.addEventListener(`wheel`,bt,{passive:!0}),window.addEventListener(`pointermove`,vt,{passive:!0}),window.addEventListener(`pointerup`,yt,{passive:!0}),window.addEventListener(`pointercancel`,yt,{passive:!0}),window.addEventListener(`keydown`,St),window.addEventListener(`keyup`,Ct),window.addEventListener(`blur`,wt),document.addEventListener(`visibilitychange`,Tt);let Et=i.subscribe(e=>{if(o||a)return;e.portalModalProp!==null&&X.size>0&&X.clear();let t=vi(e);if(t.cinemaTourActive===!1&&G)rt();else if(t.cinemaTourActive===!0&&!G){it();return}t.inspectingProp===null&&U!==null?dt():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==U?ut(t.inspectingProp):e.viewMode!==B&&(e.viewMode===`interior`?ot(e.activeAreaId??`living`):st(e.viewMode))});if(B===`cutaway`){g(`cutaway`);let t=Je(`cutaway`);e.position.copy(t.pos),h.target.copy(t.target),Ue(t.fov),h.enabled=!0,h.update()}else if(B===`interior`){let e=Oa[i.getState().activeAreaId??`living`],t=Z(e.position[0],e.floorY,e.position[2])??e.floorY;q.set(e.position[0],t,e.position[2]),fe=t+la;let n=Ia(e.target[0]-e.position[0],e.target[1]-(t+la),e.target[2]-e.position[2]);J=n.yaw,he=n.pitch,ge=J,ye=he,h.enabled=!1,Ue(Ge(`interior`)),He()}else{g(`isometric`);let t=Je(`isometric`);e.position.copy(t.pos),h.target.copy(t.target),Ue(t.fov),h.enabled=!0,h.update()}return ze(V),{update:t=>{if(a)return{cutawayFactor:V,isDragging:!1};let n=Number.isFinite(t)?ka(t,0,.05):0,r=i.getState().reducedMotion;if(!Y&&!G&&Math.abs(e.aspect-Ye)>.01&&(Ye=e.aspect,Ue(U===null?Ge(B):qe(te))),G){let t=r?Hi:Vi;K=(K+n)%t;let a=K/t;oe=Aa(Ma(.69,.76,a)*(1-Ma(.85,.92,a))),ee.getPointAt(a,M),z.getPointAt(a,N);let s=We();if(s>.001){let e=R.lerp(1,Gi,s);F.subVectors(M,N),M.copy(N).addScaledVector(F,e)}let c=R.lerp(Ge(`isometric`),Ge(`cutaway`),oe);if(ie<ae){ie=Math.min(ae,ie+n);let t=Na(ie/Math.max(.01,ae));e.position.lerpVectors(se,M,t),C.lerpVectors(ce,N,t),Ue(R.lerp(le,c,t))}else e.position.copy(M),C.copy(N),Ue(c);h.target.copy(C),e.up.set(0,1,0),e.lookAt(C);let l=((re+a*4)%4+4)%4;o=!0;try{i.setSeasonContinuous(l)}finally{o=!1}}let s=G?oe:+(B===`cutaway`),c=s-V;if(Math.abs(c)<5e-4?V=s:(V+=c*(1-Math.exp(-(r?44:5.5)*n)),Math.abs(s-V)<5e-4&&(V=s)),ze(V),G)return{cutawayFactor:V,isDragging:Me};if(Y){Y.elapsed+=n;let t=Aa(Y.elapsed/Y.duration),r=Na(t);if(Y.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*Y.startPos.x+i*Y.controlPos.x+a*Y.endPos.x,n*Y.startPos.y+i*Y.controlPos.y+a*Y.endPos.y,n*Y.startPos.z+i*Y.controlPos.z+a*Y.endPos.z)}else e.position.lerpVectors(Y.startPos,Y.endPos,r);C.lerpVectors(Y.startTarget,Y.endTarget,r);let i=R.lerp(Y.startFov,Y.endFov,r);if(Ue(i),Y.kind===`exterior`||Y.kind===`prop_inspect`)h.target.copy(C),e.lookAt(C);else{e.up.set(0,1,0),e.lookAt(C);let t=Ia(C.x-e.position.x,C.y-e.position.y,C.z-e.position.z);J=t.yaw,he=t.pitch,ge=J,ye=he}if(t>=1){let e=Y;if(Y=null,e.kind===`exterior`)y();else if(e.kind===`prop_inspect`)_(e.endPos,e.endTarget),h.enabled=!0,y();else{q.set(e.endPos.x,e.destFloorY,e.endPos.z);let t=Z(q.x,q.y,q.z);t!==null&&(q.y=t),fe=q.y+la,J=e.destYaw,he=e.destPitch,ge=J,ye=he,He(),tt(!0)}}else B===`interior`&&U===null&&(Pe+=n,tt(!1));return{cutawayFactor:V,isDragging:Me}}if(U!==null||B!==`interior`)return h.update(),{cutawayFactor:V,isDragging:Me};let l=i.getState().portalModalProp!==null;if(!l){let e=X.has(`KeyE`)&&i.getState().nearbyProp===null,t=!!X.has(`KeyQ`)-+!!e;t!==0&&(ge=Pa(ge+t*pa*n))}let u=0,d=0;if(!l){let e=(X.has(`KeyW`)||X.has(`ArrowUp`)?1:0)-(X.has(`KeyS`)||X.has(`ArrowDown`)?1:0),t=(X.has(`KeyD`)||X.has(`ArrowRight`)?1:0)-(X.has(`KeyA`)||X.has(`ArrowLeft`)?1:0);if(e!==0||t!==0){let n=Math.hypot(e,t),r=e/n,i=t/n,a=X.has(`ShiftLeft`)||X.has(`ShiftRight`)?fa:da,o=Math.sin(J),s=Math.cos(J);u=(o*r-s*i)*a,d=(s*r+o*i)*a}else if(xe){let e=xe.x-q.x,t=xe.z-q.z,r=Math.hypot(e,t);if(r<.22)et();else{let i=da*(r<.45?ka(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!Me){let r=Fa(ge,Math.atan2(e,t));ge=Pa(ge+r*(1-Math.exp(-5*n)))}Ce+=n,Ce>=.45&&(Math.hypot(q.x-we.x,q.z-we.y)<.04?(et(),u=0,d=0):(Ce=0,we.set(q.x,q.z)))}}}if(r)J=ge,he=ye;else{let e=1-Math.exp(-22*n);J=Pa(J+Fa(J,ge)*e),he=ka(he+(ye-he)*e,-va,va)}let f=u!==0||d!==0,p=1-Math.exp(-(r?40:f?14:16)*n);be.x+=(u-be.x)*p,be.y+=(d-be.y)*p,!f&&be.lengthSq()<25e-6&&be.set(0,0),(be.x!==0||be.y!==0)&&Ve(be.x*n,be.y*n);let m=q.y+la,g=m-fe;return Math.abs(g)<1e-4||r?fe=m:fe+=g*(1-Math.exp(-16*n)),He(),Pe+=n,tt(!1),{cutawayFactor:V,isDragging:Me}},setViewMode:st,flyToArea:lt,enterCabin:ot,exitToExterior:ct,focusProp:ut,exitPropInspect:dt,startCinemaTour:it,stopCinemaTour:rt,isCinemaTourActive:at,moveToPoint:ft,getPlayerPose:()=>B===`interior`?{position:[e.position.x,e.position.y,e.position.z],yaw:J,pitch:he}:{position:[q.x,fe,q.z],yaw:J,pitch:he},getCutawayFactor:()=>V,dispose:()=>{if(!a){a=!0,G=!1,U=null,W=null,Et(),h.removeEventListener(`start`,ht),h.removeEventListener(`end`,gt),n.removeEventListener(`pointerdown`,mt,!0),n.removeEventListener(`wheel`,mt,!0),n.removeEventListener(`touchstart`,mt,!0),n.removeEventListener(`pointerdown`,_t),n.removeEventListener(`wheel`,bt),window.removeEventListener(`pointermove`,vt),window.removeEventListener(`pointerup`,yt),window.removeEventListener(`pointercancel`,yt),window.removeEventListener(`keydown`,St),window.removeEventListener(`keyup`,Ct),window.removeEventListener(`blur`,wt),document.removeEventListener(`visibilitychange`,Tt),wt(),h.dispose(),l?.geometry.dispose(),u?.geometry.dispose();for(let e=0;e<m.ownedClones.length;e++)m.ownedClones[e].dispose()}}}}function Ha(e){return e}function Ua(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var Wa=6,Ga=340,Ka=32,qa=9,Ja=18,Ya=2.35,Xa=1.65,Za=-.15,Qa=.85,$a=.45,eo=.18,to=.08,no=0,ro=-.384,io=-.28,ao=.08,oo=.022,so=2.6,co=null;try{co=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{co=null}var lo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),uo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),fo=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),po=new j(`#f59e0b`),mo=new j(`#2dd4bf`);function ho(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function go(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function _o(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function vo(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function yo(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==A.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==A.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function bo(e,t,r,i,a){let o=!1,s=null,c=null;r.root.updateWorldMatrix(!0,!0);let l=new Set(r.emissiveMeshes),u=new Map,d=[],f=new Set,p=[],m=[],h=new Map,g=(e,t)=>{f.has(e)||(f.add(e),u.set(e,t),d.push(e))};for(let e of J){let t=e.nodeName,n=r.props[t],i=new Map,a=[],o=new Set;n&&n.traverse(e=>{if(!(e instanceof L)||(g(e,t),l.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof B)||vo(e))return e;let n=i.get(e);if(n||(n=yo(e,t),i.set(e,n),p.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(m.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(m.push({mesh:e,material:n}),e.material=t)}}),h.set(t,{propName:t,entries:a,tint:uo.has(t)?mo:po,weight:0,dirty:!1})}for(let e of r.emissives.hearth)g(e,`Prop_Fireplace`);for(let e of r.emissives.flames)g(e,`Prop_Fireplace`);for(let e of r.emissives.dimmerHalo)g(e,`Prop_Main_Dimmer`);let _=r.root.getObjectByName(`Dimmer_Backplate`);_&&_.traverse(e=>{e instanceof L&&g(e,`Prop_Main_Dimmer`)});let y=new Set,b=[],S=[],C=r.groups.Col_Walkable;C&&C.traverse(e=>{e instanceof L&&(b.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&y.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&S.push(e))});let w=new Map,T=new v(...me.Prop_Front_Door.position),D=new v(...me.Prop_Patio_Door.position);for(let e of J)if(e.nodeName===`Prop_Front_Door`)w.set(e.nodeName,[T]);else if(e.nodeName===`Prop_Patio_Door`)w.set(e.nodeName,[D]);else if(e.nodeName===`Prop_Fireplace`)w.set(e.nodeName,[new v(q.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=q.gardenBollards.map(e=>new v(e.position[0],e.lampY,e.position[2]));w.set(e.nodeName,t.length>0?t:[new v(...e.position)])}else w.set(e.nodeName,[new v(...e.position)]);let O=r.props.Prop_Front_Door??null,k=r.props.Prop_Patio_Door??null,A=r.props.Prop_Main_Dimmer??null,j=r.props.Prop_Atrium_Pendant??null,M=r.props.Prop_String_Lights??null,N=r.propAnimNodes,{vinylPlatter:P,pillBoxLid:F,weatherAnemometer:I,blindSlats:ee}=r.propAnimNodes,z=N.vinylTonearm??r.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,V=N.clockHandHour??r.root.getObjectByName(`Clock_Hand_Hour`)??null,H=N.clockHandMinute??r.root.getObjectByName(`Clock_Hand_Minute`)??null,U=N.clockHandSecond??r.root.getObjectByName(`Clock_Hand_Second`)??null,W=[];if(M){let e=[];M.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];W.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let te=me.Prop_Front_Door,G=te.animation.pivot,K=O?O.rotation.y:0,ne=te.animation.range[0],re=te.animation.range[1],ie=Math.hypot(te.position[0]-G[0],te.position[2]-G[2]),ae=me.Prop_Patio_Door,oe=k?k.position.x:ae.animation.pivot[0],se=ae.animation.range[0],ce=ae.animation.range[1],le=ae.position[0],ue=me.Prop_Main_Dimmer.animation.range[1],de=A?A.rotation.x:0,fe=me.Prop_Loft_Blinds.animation.range[1],pe=me.Prop_Pill_Box.animation.range[0],he=me.Prop_Pill_Box.animation.range[1],ge=F?F.rotation.x:0,_e=me.Prop_Vinyl_Player.animation.range[1],ve=j?j.rotation.x:0,ye=j?j.rotation.z:0,be=i.getState(),xe=Ha(be),Se=be.vinylPlaying||be.audioEnabled,Ce=be.frontDoorOpen?re:ne,we=be.patioDoorOpen?ce:se,Y=ho(be.mainLightDimmer)*ue,X=Se?ro:no,Te=Se?be.reducedMotion?1:_e:0,Ee=be.pillTakenToday||be.portalModalProp===`Prop_Pill_Box`?he:pe,De=xe.atriumPendantOn??!0,Oe=1,ke=0,Ae=0,je=0,Me=0,Ne=()=>{i.getState().reducedMotion||(Oe=-Oe,Ae+=.044*Oe,Me-=.022*Oe)},Pe=-1,Fe={hour:0,minute:0,second:0,subSecond:0},Ie=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(Fe.subSecond=(e-t*1e3)/1e3,t!==Pe){Pe=t;let n=!1;if(co)try{let t=co.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(Fe.hour=e%24,Fe.minute=r%60,Fe.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;Fe.hour=Math.floor(e/3600),Fe.minute=Math.floor(e%3600/60),Fe.second=e%60}}return Fe},Le=(e,t)=>{if(!V&&!H&&!U)return;let n=Ie(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;V&&V.rotation.set(-c,0,0),H&&H.rotation.set(-s,0,0),U&&U.rotation.set(-o,0,0)},Re=ho(be.loftBlindsOpen),ze=ee.map(e=>({node:e,baseY:e.position.y,openProgress:Re}));(()=>{O&&(O.rotation.y=K+Ce,T.set(G[0]+ie*Math.cos(Ce),te.position[1],G[2]-ie*Math.sin(Ce))),k&&(k.position.x=oe+we,D.set(le+we,ae.position[1],ae.position[2])),A&&(A.rotation.x=de+Y),z&&(z.rotation.y=X),F&&(F.rotation.x=ge+Ee);for(let e=0;e<ze.length;e+=1){let t=ze[e];t.node.rotation.x=R.lerp(fe,to,t.openProgress),t.node.position.y=t.baseY*(1-eo*t.openProgress)}Le(xe.clockSmoothSweep??!0,be.reducedMotion)})();let Z=new n,Be=new E,Ve=[],He=[],Ue=new v,We=new v,Ge=new v,Ke=new v,qe=new x,Je=new Set,Ye=null,Xe=0,Ze=0,Qe=0,$e=!1,et=0,tt=null,nt=0,rt=0,it=e=>{s!==e&&(s=e,t.style.cursor=e?`pointer`:``)},at=(e,n)=>{let r=t.getBoundingClientRect();return r.width<=0||r.height<=0?!1:(Be.set((e-r.left)/r.width*2-1,-((n-r.top)/r.height)*2+1),!0)},ot=(t,n,r,i)=>{if(d.length===0||!at(t,n))return null;Z.near=0,Z.far=r,Z.setFromCamera(Be,e),Ve.length=0,Z.intersectObjects(d,!1,Ve);for(let e=0;e<Ve.length;e+=1){let t=Ve[e],n=u.get(t.object);if(n){if(i&&!fo.has(n)&&S.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(Z.near=.05,Z.far=t.distance-e,He.length=0,Z.intersectObjects(S,!1,He),He.length>0))continue}return n}}return null},st=(t,n)=>{if(!at(t,n))return null;let r=b.length>0?b:null;if(!r||(Z.near=.05,Z.far=Ja,Z.setFromCamera(Be,e),Ve.length=0,Z.intersectObjects(r,!1,Ve),Ve.length===0))return null;let i=Ve[0];return!(i.object instanceof L)||y.size>0&&!y.has(i.object)||i.face&&(qe.getNormalMatrix(i.object.matrixWorld),Ke.copy(i.face.normal).applyMatrix3(qe).normalize(),Ke.y<$a)?null:i.point.clone()},ct=(e,t,n)=>S.length===0||n<=.16?!1:(Z.near=.05,Z.far=Math.max(.06,n-.12),Z.set(e,t),He.length=0,Z.intersectObjects(S,!1,He),He.length>0),lt=e=>{a?.onInspectProp&&(rt=performance.now(),Ua(i,e),a.onPlaySfx?.(`click`),a.onInspectProp(e))},ut=e=>{if(!o){if(lo.has(e))Ua(i,e),i.setState({portalModalProp:e,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onOpenPortal?.(e),a?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:i.toggleProp(e),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(e);return;case`Prop_Patio_Door`:i.toggleProp(e),a?.onPlaySfx?.(`glass_slide`),a?.onFocusProp?.(e);return;case`Prop_Fireplace`:{i.toggleProp(e);let t=Ha(i.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;a?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),a?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{i.toggleProp(e);let t=i.getState().audioEnabled;a?.onToggleAudio?.(t),a?.onPlaySfx?.(`vinyl_drop`),a?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:i.toggleProp(e),a?.onPlaySfx?.(`espresso_brew`),a?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:i.toggleProp(e),a?.onPlaySfx?.(`water_ripple`),a?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:i.toggleProp(e),a?.onPlaySfx?.(`mirror_touch`),a?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:i.toggleProp(e),a?.onPlaySfx?.(`blinds`),a?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:i.toggleProp(e),a?.onPlaySfx?.(`chime`),a?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{i.toggleProp(e);let t=Ha(i.getState()).atriumPendantOn;t!==void 0&&(De=t),Ne(),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:i.toggleProp(e),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Weather_Station`:Ua(i,e),i.setState({openCardAreaId:`deck`,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},dt=e=>{o||e.target!==t||(e.pointerType!==`mouse`||e.button===0)&&(Je.add(e.pointerId),Je.size>1?($e=!0,Ye=null):(Ye=e.pointerId,Xe=e.clientX,Ze=e.clientY,Qe=0,$e=!1))},ft=e=>{if(o)return;if(Ye!==null&&e.pointerId===Ye){let t=Math.hypot(e.clientX-Xe,e.clientY-Ze);t>Qe&&(Qe=t),Qe>=Wa&&it(null);return}if(e.pointerType===`touch`||Je.size>0||e.target!==t){e.target!==t&&it(null);return}let n=i.getState();if(n.portalModalProp!==null){it(null);return}let r=performance.now();if(r-et<Ka)return;et=r;let a=n.viewMode===`interior`,s=a?qa:1/0,c=ot(e.clientX,e.clientY,s,a);it(c)},pt=e=>{if(o)return;Je.delete(e.pointerId);let n=Ye!==null&&e.pointerId===Ye,r=$e,s=n?Math.max(Qe,Math.hypot(e.clientX-Xe,e.clientY-Ze)):1/0;if(n&&(Ye=null),Je.size===0&&($e=!1),!n||r||e.target!==t||s>=Wa)return;let c=i.getState();if(c.portalModalProp!==null)return;let l=Ha(c).inspectingProp??null,u=c.viewMode===`interior`,d=u&&l===null?qa:1/0,f=ot(e.clientX,e.clientY,d,u&&l===null);if(f){let t=performance.now();if(e.shiftKey&&a?.onInspectProp||a?.onInspectProp&&tt===f&&t-nt<=Ga){tt=null,nt=0,lt(f);return}if(tt=f,nt=t,f===`Prop_Front_Door`&&l!==`Prop_Front_Door`&&(c.viewMode===`isometric`||c.viewMode===`cutaway`)){Ua(i,`Prop_Front_Door`),c.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`);return}ut(f)}else if(tt=null,nt=0,c.viewMode===`interior`&&l===null&&a?.onTapFloor){let t=st(e.clientX,e.clientY);t&&a.onTapFloor(t)}},mt=e=>{if(o||e.target!==t||!a?.onInspectProp||performance.now()-rt<400)return;let n=i.getState();if(n.portalModalProp!==null)return;let r=Ha(n).inspectingProp??null,s=n.viewMode===`interior`,c=s&&r===null?qa:1/0,l=ot(e.clientX,e.clientY,c,s&&r===null);l&&(e.preventDefault(),lt(l))},ht=e=>{Je.delete(e.pointerId),Ye===e.pointerId&&(Ye=null),Je.size===0&&($e=!1),it(null)},gt=()=>{it(null)},_t=e=>{if(o||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||_o(e.target)||_o(document.activeElement))return;let t=i.getState();if(t.portalModalProp!==null)return;let n=Ha(t).inspectingProp??null,r=n??(t.viewMode===`interior`?c:s);r&&(e.preventDefault(),r===`Prop_Front_Door`&&n!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(Ua(i,`Prop_Front_Door`),t.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`)):ut(r))};t.addEventListener(`pointerdown`,dt),t.addEventListener(`pointermove`,ft),t.addEventListener(`pointerup`,pt),t.addEventListener(`dblclick`,mt),t.addEventListener(`pointercancel`,ht),t.addEventListener(`pointerleave`,gt),window.addEventListener(`keydown`,_t);let vt=(t,n)=>{if(t!==`interior`||n!==null){c!==null&&(c=null),i.getState().nearbyProp!==null&&i.setState({nearbyProp:null});return}e.getWorldPosition(Ue),e.getWorldDirection(We);let r=null,a=1/0;for(let e=0;e<J.length;e+=1){let t=J[e],n=w.get(t.nodeName);if(!n||n.length===0)continue;let i=Math.max(t.interactionRadius,Ya),o=i*i,s=fo.has(t.nodeName);for(let e=0;e<n.length;e+=1){let i=n[e];if(Math.abs(i.y-Ue.y)>Xa)continue;let c=Ue.distanceToSquared(i);if(c>o)continue;let l=Math.sqrt(c),u=1;if(l>1e-4&&(Ge.subVectors(i,Ue).divideScalar(l),u=We.dot(Ge),u<Za))continue;let d=l-Math.max(0,u)*Qa;d>=a||!s&&l>.25&&ct(Ue,Ge,l)||(a=d,r=t.nodeName)}}c=r,i.getState().nearbyProp!==r&&i.setState({nearbyProp:r})},yt=(e,t,n)=>{let r=n?.24:Math.sin(t*4.5)*.14+.22;for(let t of h.values()){if(t.entries.length===0)continue;let i=+(t.propName===s||t.propName===c);if(t.weight!==0||i!==0||t.dirty){if(t.weight=go(t.weight,i,12,e,n),t.weight<=.002&&i===0){t.weight=0,t.dirty=!1;for(let e=0;e<t.entries.length;e+=1){let n=t.entries[e];n.material.emissive.copy(n.origEmissive),n.material.emissiveIntensity=n.origEmissiveIntensity}}else{t.dirty=!0;let e=r*t.weight;for(let n=0;n<t.entries.length;n+=1){let r=t.entries[n];r.hasOrigEmissive?(r.material.emissive.setRGB(r.origEmissiveScaled.r+t.tint.r*e,r.origEmissiveScaled.g+t.tint.g*e,r.origEmissiveScaled.b+t.tint.b*e),r.material.emissiveIntensity=1):(r.material.emissive.copy(t.tint),r.material.emissiveIntensity=e)}}}}},bt=(e,t)=>{let n=i.getState(),r=Ha(n),a=n.reducedMotion,o=i.getSeasonWeights(),s=n.frontDoorOpen?re:ne;Ce!==s&&(Ce=go(Ce,s,6.2,e,a),O&&(O.rotation.y=K+Ce,T.set(G[0]+ie*Math.cos(Ce),te.position[1],G[2]-ie*Math.sin(Ce))));let c=n.patioDoorOpen?ce:se;we!==c&&(we=go(we,c,5.8,e,a),k&&(k.position.x=oe+we,D.set(le+we,ae.position[1],ae.position[2])));let l=ho(n.mainLightDimmer)*ue;Y!==l&&(Y=go(Y,l,11,e,a),A&&(A.rotation.x=de+Y));let u=ho(n.loftBlindsOpen),d=ze.length;for(let t=0;t<d;t+=1){let n=ze[t];if(n.openProgress===u)continue;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=go(n.openProgress,u,r,e,a),n.node.rotation.x=R.lerp(fe,to,n.openProgress),n.node.position.y=n.baseY*(1-eo*n.openProgress)}n.vinylPlaying||n.audioEnabled?(X!==ro&&(X=go(X,ro,5.4,e,a),z&&(z.rotation.y=X)),Te=go(Te,z===null||X<io?a?1:_e:0,3.8,e,a)):(Te>0&&(Te=go(Te,0,5.2,e,a),Te<.015&&(Te=0)),(P===null||Te<=ao)&&X!==no&&(X=go(X,no,5,e,a),z&&(z.rotation.y=X))),P&&Te>1e-4&&(P.rotation.y=(P.rotation.y-Te*e)%(Math.PI*2));let f=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?he:pe;if(Ee!==f&&(Ee=go(Ee,f,8.5,e,a),F&&(F.rotation.x=ge+Ee)),I){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;I.rotation.y=(I.rotation.y+s*e)%(Math.PI*2)}if(Le(r.clockSmoothSweep??!0,a),j){let n=r.atriumPendantOn;if(n!==void 0&&n!==De&&(De=n,Ne()),a)ke=0,Ae=0,je=0,Me=0,j.rotation.z=ye,j.rotation.x=ve;else{if(Math.abs(ke)>1e-5||Math.abs(Ae)>1e-5||Math.abs(je)>1e-5||Math.abs(Me)>1e-5){let t=-11*ke-so*Ae,n=-11*je-so*Me;Ae+=t*e,Me+=n*e,ke=Math.max(-.022,Math.min(oo,ke+Ae*e)),je=Math.max(-.022,Math.min(oo,je+Me*e)),Math.abs(ke)<1e-5&&Math.abs(Ae)<1e-5&&(ke=0,Ae=0),Math.abs(je)<1e-5&&Math.abs(Me)<1e-5&&(je=0,Me=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);j.rotation.z=ye+n+ke,j.rotation.x=ve+r+je}}let p=W.length;if(p>0){if(a)for(let e=0;e<p;e+=1){let t=W[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<p;n+=1){let r=W[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(o)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,r=Number.isFinite(t)?t:0,a=i.getState(),c=Ha(a);a.portalModalProp!==null&&s!==null&&it(null),bt(n,r),vt(a.viewMode,c.inspectingProp??null),yt(n,r,a.reducedMotion)},triggerProp:ut,getHoveredProp:()=>s,getNearbyProp:()=>c,dispose:()=>{if(!o){o=!0,t.removeEventListener(`pointerdown`,dt),t.removeEventListener(`pointermove`,ft),t.removeEventListener(`pointerup`,pt),t.removeEventListener(`dblclick`,mt),t.removeEventListener(`pointercancel`,ht),t.removeEventListener(`pointerleave`,gt),window.removeEventListener(`keydown`,_t),t.style.cursor=``,s=null,c=null;for(let e=0;e<m.length;e+=1){let t=m[e];t.mesh.material=t.material}m.length=0;for(let e=0;e<p.length;e+=1)p[e].dispose();p.length=0}}}}var xo=`http://www.w3.org/2000/svg`,So=768,Co=16,wo=78,To=332,Eo=340,Do=13,Oo=.35;function ko(e,t,n){return!Number.isFinite(e)||n<t?t:Math.min(n,Math.max(t,e))}function Ao(e){return Math.round(e*2)*.5}function jo(e,t){let n=Math.max(1,Math.min(2,Math.round(t)));return Math.round(e*n)/n}function Mo(e){return(Math.round(e*10)/10).toString()}function No(e,t,n){if(n){let r=`area.${e.id}`,i=n(r,t);if(i&&i!==r)return i}return t===`zh`?e.labelZh:e.labelEn}function Po(e,t,n){let r=t.areas[e.id],i=No(e,t.lang,n),a=`${r.tempC.toFixed(1)}°C`,o=`${Math.round(r.humidityPct)}%`;return t.lang===`zh`?`${i}（${e.labelEn}），溫度 ${a}，濕度 ${o}`:`${i}, ${a}, ${o} humidity`}function Fo(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hotspots-root`):null,a=typeof document<`u`?document.getElementById(`tethers-svg`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=new v,c=new Map,l=[];if(i&&typeof document<`u`){let n=document.createDocumentFragment(),a=e.getState();for(let e of fe){let i=document.createElement(`button`);i.type=`button`,i.className=`hotspot-pin is-hidden`,i.dataset.areaId=e.id,i.setAttribute(`aria-expanded`,`false`),i.setAttribute(`aria-controls`,`telemetry-card-${e.id}`),i.setAttribute(`aria-label`,Po(e,a,r));let o=document.createElement(`span`);o.className=`hotspot-pin__halo`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`hotspot-pin__dot`,s.setAttribute(`aria-hidden`,`true`);let u=document.createElement(`span`);u.className=`hotspot-pin__label`,u.setAttribute(`aria-hidden`,`true`),u.textContent=No(e,a.lang,r),i.append(o,s,u),n.appendChild(i);let d=()=>{t(e.id)};i.addEventListener(`click`,d),l.push({el:i,fn:d}),c.set(e.id,{area:e,button:i,labelEl:u,screenX:0,screenY:0,visible:!1,hasProjected:!1,lastAppliedX:NaN,lastAppliedY:NaN,lastHidden:!0,lastOccluded:!1,lastActive:!1})}i.appendChild(n)}let u=null,d=null,f=null,p=null,m=null;a&&typeof document<`u`&&(u=document.createElementNS(xo,`g`),u.setAttribute(`data-role`,`active-tether`),u.style.display=`none`,d=document.createElementNS(xo,`path`),d.setAttribute(`class`,`tether-line tether-line--active`),m=document.createElementNS(xo,`circle`),m.setAttribute(`class`,`tether-anchor-dot`),m.setAttribute(`r`,`2.2`),f=document.createElementNS(xo,`circle`),f.setAttribute(`class`,`tether-card-ring`),f.setAttribute(`r`,`6.2`),f.setAttribute(`fill`,`#0a0b0f`),f.setAttribute(`stroke`,`rgba(255,255,255,0.26)`),f.setAttribute(`stroke-width`,`1.2`),p=document.createElementNS(xo,`circle`),p.setAttribute(`class`,`tether-card-core`),p.setAttribute(`r`,`2.2`),p.setAttribute(`fill`,`#ffffff`),u.append(d,m,f,p),a.appendChild(u));let h=typeof window<`u`?window.innerWidth:1280,g=typeof window<`u`?window.innerHeight:800,_=``,y=``,b=!1,x=null,S=null,C=To,w=Eo,T=null,E=null,D=!1,O=NaN,k=NaN,A=!1,j=!1,M=!1,N={topSafeY:72,bottomSafeY:g-70,minimapLeft:h-180,minimapTop:g-180,minimapActive:!1},P=()=>{D=!0},F=()=>{D=!1},I=e=>{e&&(e.removeEventListener(`pointerenter`,P),e.removeEventListener(`pointerleave`,F))},L=()=>{if(typeof document>`u`)return;let e=56,t=g-Co,n=document.getElementById(`hud-top`);if(n){let t=n.getBoundingClientRect();t.height>0&&(e=Math.max(e,t.bottom))}let r=document.getElementById(`hud-controls`);if(r){let n=(r.querySelector(`.hud-season-bar`)??r).getBoundingClientRect();n.height>4&&(n.bottom<g*.45?e=Math.max(e,n.bottom):n.top>g*.55&&(t=Math.min(t,Math.floor(n.top-14))))}N.topSafeY=Math.ceil(e+14),N.bottomSafeY=Math.max(N.topSafeY+120,t);let i=document.getElementById(`minimap-root`);if(i){let e=(i.querySelector(`.minimap-box`)??i).getBoundingClientRect();e.width>12&&e.height>12?(N.minimapLeft=e.left-14,N.minimapTop=e.top-14,N.minimapActive=!0):N.minimapActive=!1}else N.minimapActive=!1},ee=()=>{if(!x||!x.isConnected)return;let e=x.offsetWidth,t=x.offsetHeight;e>40&&(C=e),t>40&&(w=t);let n=x.querySelector(`.telemetry-row--temp`);if(n&&n.offsetHeight>10){let e=x.getBoundingClientRect(),t=n.getBoundingClientRect().bottom-e.top;T=t>28&&t<w-28?t:null}else T=null},R=null;if(typeof ResizeObserver<`u`&&typeof document<`u`){R=new ResizeObserver(t=>{if(M)return;let n=!1,r=!1;for(let e of t)if(e.target===x){let t=e.borderBoxSize?.[0],n=t?t.inlineSize:x.offsetWidth,i=t?t.blockSize:x.offsetHeight;n>40&&(C=Math.ceil(n)),i>40&&(w=Math.ceil(i)),ee(),r=!0}else n=!0;n&&L(),(n||r)&&H(e.getState(),h,g)});for(let e of[`hud-top`,`hud-controls`,`minimap-root`]){let t=document.getElementById(e);t&&R.observe(t)}}let z=e=>{if(!o||!e)return x&&=(I(x),R?.unobserve(x),null),S=null,E=null,D=!1,A=!1,O=NaN,k=NaN,null;let t=o.querySelector(`.telemetry-card`);return(t!==x||S!==e)&&(x&&(I(x),R?.unobserve(x)),x=t,S!==e&&(S=e,E=null,D=!1,A=!1,O=NaN,k=NaN),j=!1,x&&(x.addEventListener(`pointerenter`,P),x.addEventListener(`pointerleave`,F),R?.observe(x),L(),ee())),x},B=()=>{u&&b&&(u.style.display=`none`,b=!1)},V=()=>{u&&!b&&(u.style.display=``,b=!0)},H=(e,t,n)=>{let r=e.openCardAreaId,i=z(r);if(!r||!i){B();return}if(t<So){B(),j||(i.style.left=``,i.style.top=``,j=!0,A=!1,O=NaN,k=NaN);return}j=!1;let o=C,s=w,l=ko(N.topSafeY,64,Math.max(64,n-s-Co)),u=ko(N.bottomSafeY,l+120,n-Co),h=Math.max(Co,t-Co-o),g=Math.max(l,u-s),v=c.get(r);if(!(v&&v.visible&&e.viewMode!==`interior`)||!v){B();let e=Ao(ko(24,Co,h)),t=Ao(ko(l+8,l,g));(e!==O||t!==k)&&(i.style.left=`${e}px`,i.style.top=`${t}px`,O=e,k=t,A=!0);return}let b=v.screenX,x=v.screenY,S=O,M=k;if(!(D&&A)){let e=b+wo,n=b-wo-o,r=e+o<=t-Co,a=n>=Co,c;c=E===`left`&&a&&b-(n+o)>=20?`left`:E===`right`&&r&&e-b>=20?`right`:b<t*.46?a?`left`:r?`right`:`left`:r?`right`:a?`left`:`right`,E=c;let u=c===`right`?e:n,d=x-s*.44;if(u=ko(u,Co,h),d=ko(d,l,g),N.minimapActive&&u+o>N.minimapLeft&&d+s>N.minimapTop){let e=N.minimapTop-s;e>=l?d=e:a?(E=`left`,u=ko(n,Co,h)):u=ko(N.minimapLeft-o,Co,h)}u=Ao(ko(u,Co,h)),d=Ao(ko(d,l,g)),(!A||Math.abs(u-O)>=.5||Math.abs(d-k)>=.5)&&(S=u,M=d,i.style.left=`${S}px`,i.style.top=`${M}px`,O=S,k=M,A=!0)}if(!a||!d||!f||!p||!m)return;let P=`0 0 ${Math.round(t)} ${Math.round(n)}`;P!==_&&(a.setAttribute(`viewBox`,P),_=P);let F,I,L=!0,ee=T??s*.44;if(b<=S?(F=S,I=ko(M+ee,M+28,M+s-28)):b>=S+o?(F=S+o,I=ko(M+ee,M+28,M+s-28)):(L=!1,F=ko(b,S+28,S+o-28),I=x<M+s*.5?M:M+s),L&&Math.abs(I-x)<18){let e=I+22,t=I-22;e<=M+s-28?I=e:t>=M+28&&(I=t)}else if(!L&&Math.abs(F-b)<18){let e=F+22,t=F-22;e<=S+o-28?F=e:t>=S+28&&(F=t)}let R=F-b,H=I-x,U=Math.hypot(R,H);if(U<14){B();return}let W=b+R/U*Do,te=x+H/U*Do,G,K,ne,re;if(L){let e=Math.min(Math.abs(F-W)*.52,92),t=F>=W?1:-1;G=W+t*e,K=te,ne=F-t*e,re=I}else{let e=Math.min(Math.abs(I-te)*.52,72),t=I>=te?1:-1;G=W,K=te+t*e,ne=F,re=I-t*e}let ie=`M ${Mo(W)} ${Mo(te)} C ${Mo(G)} ${Mo(K)}, ${Mo(ne)} ${Mo(re)}, ${Mo(F)} ${Mo(I)}`;if(ie!==y){let e=Mo(F),t=Mo(I);d.setAttribute(`d`,ie),m.setAttribute(`cx`,Mo(W)),m.setAttribute(`cy`,Mo(te)),f.setAttribute(`cx`,e),f.setAttribute(`cy`,t),p.setAttribute(`cx`,e),p.setAttribute(`cy`,t),y=ie}V()},U=null,W=null,te=t=>{let n=t.lang!==U,i=t.openCardAreaId!==W,a=t.viewMode===`interior`;for(let e of c.values()){let o=t.openCardAreaId===e.area.id;o!==e.lastActive&&(e.button.classList.toggle(`is-active`,o),e.button.setAttribute(`aria-expanded`,o?`true`:`false`),e.lastActive=o),n&&(e.labelEl.textContent=No(e.area,t.lang,r)),(n||i)&&e.button.setAttribute(`aria-label`,Po(e.area,t,r)),a&&!e.lastHidden&&(e.visible=!1,e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),e.lastHidden=!0)}U=t.lang,W=t.openCardAreaId,(i||a)&&queueMicrotask(()=>{M||H(e.getState(),h,g)})},G=()=>{typeof window>`u`||M||(h=window.innerWidth,g=window.innerHeight,L(),ee(),H(e.getState(),h,g))};typeof window<`u`&&(window.addEventListener(`resize`,G,{passive:!0}),L());let K=e.subscribe(te);return te(e.getState()),{update:(t,n,r)=>{if(M||n<=0||r<=0)return;(n!==h||r!==g)&&(h=n,g=r,L());let i=e.getState(),a=i.viewMode===`interior`,o=i.viewMode===`cutaway`,l=typeof window<`u`&&window.devicePixelRatio||1;for(let e of c.values()){if(a){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let c=o?e.area.cutawayAnchor:e.area.hotspotAnchor;if(s.set(c[0],c[1],c[2]).project(t),s.z>1||s.z<-1){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let u=(s.x*.5+.5)*n,d=(-s.y*.5+.5)*r;if(!(u>=-44&&u<=n+44&&d>=-44&&d<=r+44)){e.visible=!1,e.lastHidden||=(e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),!0);continue}let f,p;if(!e.hasProjected)f=Ao(u),p=Ao(d);else{let t=Math.hypot(u-e.lastAppliedX,d-e.lastAppliedY);t<Oo?(f=e.lastAppliedX,p=e.lastAppliedY):t<2.5?(f=jo(u,l),p=jo(d,l)):(f=Ao(u),p=Ao(d))}e.screenX=f,e.screenY=p,e.visible=!0,e.hasProjected=!0,(f!==e.lastAppliedX||p!==e.lastAppliedY)&&(e.button.style.transform=`translate3d(${f}px, ${p}px, 0)`,e.lastAppliedX=f,e.lastAppliedY=p),e.lastHidden&&=(e.button.classList.remove(`is-hidden`),e.button.tabIndex=0,e.button.setAttribute(`aria-hidden`,`false`),!1);let m=i.openCardAreaId!==e.area.id&&p<N.topSafeY-18;m!==e.lastOccluded&&(e.button.classList.toggle(`is-occluded`,m),e.lastOccluded=m)}H(i,n,r)},getAnchorScreenPos:e=>{let t=c.get(e);return t?{x:t.screenX,y:t.screenY,visible:t.visible}:null},dispose:()=>{if(!M){M=!0,K(),typeof window<`u`&&window.removeEventListener(`resize`,G),R?.disconnect(),R=null,I(x),x=null;for(let{el:e,fn:t}of l)e.removeEventListener(`click`,t),e.remove();l.length=0,c.clear(),u&&(u.remove(),u=null,d=null,f=null,p=null,m=null)}}}}var Io={"app.title":{zh:`Nordic Cabin · /home`,en:`Nordic Cabin · /home`},"app.subtitle":{zh:`四季互動北歐木屋`,en:`4-Season Interactive Sanctuary`},"preloader.ariaLabel":{zh:`正在載入 3D 北歐木屋場景`,en:`Loading 3D cabin diorama`},"preloader.preparing":{zh:`正在準備四季北歐木屋…`,en:`Preparing 4-season Nordic cabin…`},"preloader.loadingModel":{zh:`正在載入 3D 木屋模型與光影貼圖…`,en:`Loading 3D cabin & lightmaps…`},"preloader.compilingShaders":{zh:`正在編譯四季材質與著色器…`,en:`Compiling seasonal shaders…`},"preloader.ready":{zh:`已就緒，正在進入木屋空間…`,en:`Ready — entering cabin sanctuary…`},"fallback.webglUnavailable":{zh:`此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。`,en:`3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.`},"fallback.webglContextLost":{zh:`3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。`,en:`3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.`},"fallback.webglRestored":{zh:`3D 畫面已恢復正常`,en:`3D graphics context restored`},"skipLinks.ariaLabel":{zh:`快速連結與跳至 3D 導覽`,en:`Quick Links and Skip 3D`},"skipLinks.title":{zh:`快速連結`,en:`Quick Links`},"skipLinks.skipTo3d":{zh:`跳至 3D 木屋`,en:`Skip to 3D Cabin`},"skipLinks.chillpark":{zh:`ChillPark`,en:`ChillPark`},"skipLinks.onetake":{zh:`1TakePass`,en:`1TakePass`},"skipLinks.workout":{zh:`Workout`,en:`Workout`},"skipLinks.pillsreminder":{zh:`PillsReminder`,en:`PillsReminder`},"skipLinks.support":{zh:`支援`,en:`Support`},"hud.canvasAria":{zh:`互動四季現代北歐木屋 3D 場景`,en:`Interactive 4-Season Modern Nordic Cabin`},"hud.viewMode.isometric":{zh:`微縮全景`,en:`Diorama`},"hud.viewMode.cutaway":{zh:`屋頂剖面`,en:`Cutaway`},"hud.viewMode.interior":{zh:`走入木屋`,en:`Enter Cabin`},"hud.viewMode.tooltip":{zh:`切換視角模式 (V)`,en:`Cycle View Mode (V)`},"hud.time.day":{zh:`日間`,en:`Day`},"hud.time.night":{zh:`夜間`,en:`Night`},"hud.time.toggle":{zh:`切換日夜光影`,en:`Toggle Day / Night`},"hud.audio.on":{zh:`四季音效：開`,en:`Soundscape: On`},"hud.audio.off":{zh:`四季音效：關`,en:`Soundscape: Off`},"hud.audio.toggle":{zh:`切換四季音效`,en:`Toggle Cabin Soundscape`},"hud.audio.tooltip":{zh:`切換四季音效 (M)`,en:`Toggle Cabin Soundscape (M)`},"hud.lang.button":{zh:`EN`,en:`繁中`},"hud.lang.switch":{zh:`中 / EN`,en:`中 / EN`},"hud.lang.tooltip":{zh:`切換語言：繁體中文 / English`,en:`Switch Language: English / 繁體中文`},"hud.drawer.open":{zh:`季節與房間`,en:`Seasons & Rooms`},"hud.drawer.close":{zh:`收起面板`,en:`Close Panel`},"hud.weather.liveHk":{zh:`香港即時天氣`,en:`Live HK Weather`},"hud.weather.sync":{zh:`同步香港即時天氣`,en:`Sync Live HK Weather`},"hud.weather.fallback":{zh:`微氣候模擬`,en:`Ambient Preset`},"season.spring":{zh:`春`,en:`Spring`},"season.summer":{zh:`夏`,en:`Summer`},"season.autumn":{zh:`秋`,en:`Autumn`},"season.winter":{zh:`冬`,en:`Winter`},"season.springFull":{zh:`春 · 櫻花微雨`,en:`Spring · Cherry Blossom`},"season.summerFull":{zh:`夏 · 螢火夏夜`,en:`Summer · Firefly Night`},"season.autumnFull":{zh:`秋 · 楓葉暖爐`,en:`Autumn · Maple Hearth`},"season.winterFull":{zh:`冬 · 雪夜微光`,en:`Winter · Nordic Snow`},"season.sliderLabel":{zh:`季節過渡`,en:`Season Morph`},"season.sliderAria":{zh:`連續四季過渡滑桿`,en:`Continuous 4-Season Morph Slider`},"area.exterior":{zh:`室外全景`,en:`Exterior`},"area.living":{zh:`客廳壁爐`,en:`Living & Hearth`},"area.study":{zh:`書房工作站`,en:`Study & Workbench`},"area.loft":{zh:`閣樓睡房`,en:`Loft Bedroom`},"area.wellness":{zh:`訓練角落`,en:`Wellness Corner`},"area.deck":{zh:`戶外露台庭園`,en:`Deck & Garden`},"area.enterRoom":{zh:`進入此區`,en:`Enter Room`},"area.enter.living":{zh:`進入客廳`,en:`Enter Living Room`},"area.enter.study":{zh:`進入書房`,en:`Enter Study`},"area.enter.loft":{zh:`前往閣樓`,en:`Go to Loft`},"area.enter.wellness":{zh:`進入訓練角落`,en:`Enter Wellness Corner`},"area.enter.deck":{zh:`步出露台`,en:`Step onto Deck`},"area.closeCard":{zh:`關閉資訊卡`,en:`Close telemetry card`},"telemetry.temperature":{zh:`Temperature`,en:`Temperature`},"telemetry.humidity":{zh:`Humidity`,en:`Humidity`},"telemetry.optimalTempRange":{zh:`Optimally: 20–24 °C`,en:`Optimally: 20–24 °C`},"telemetry.optimalHumidityRange":{zh:`Optimally: 40–60 %`,en:`Optimally: 40–60 %`},"telemetry.optimalPrefix":{zh:`Optimally:`,en:`Optimally:`},"controls.dimmer":{zh:`室內暖光亮度`,en:`Warm Light Dimmer`},"controls.blinds":{zh:`百葉窗開合度`,en:`Cedar Blinds`},"controls.wasd":{zh:`移動`,en:`Move`},"controls.drag":{zh:`拖曳環視`,en:`Drag Look`},"controls.interact":{zh:`互動`,en:`Interact`},"controls.tap":{zh:`點按互動`,en:`Tap`},"controls.escape":{zh:`返回全景`,en:`Overview`},"controls.wasdSummary":{zh:`WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · T 巡遊 · M 音效 · Esc 返回`,en:`WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · T Tour · M Audio · Esc Exit`},"delight.cinemaTour":{zh:`四季巡遊`,en:`Cinema Tour`},"delight.stopTour":{zh:`停止巡遊`,en:`Stop Tour`},"delight.cinemaTourTooltip":{zh:`啟動四季建築巡遊 (T)`,en:`Start 4-Season Cinema Tour (T)`},"delight.stopTourTooltip":{zh:`停止四季巡遊 (T / Esc)`,en:`Stop Cinema Tour (T / Esc)`},"delight.postcard":{zh:`明信片`,en:`Postcard`},"delight.postcardTooltip":{zh:`擷取純淨 3D 明信片 PNG`,en:`Capture clean 3D postcard PNG`},"delight.postcardSaved":{zh:`已儲存明信片 PNG`,en:`Postcard PNG saved`},"delight.discovered":{zh:`已探索互動`,en:`Discovered`},"delight.discoveryHint":{zh:`點擊任何項目即可近距檢視`,en:`Select any prop to inspect up close`},"delight.inspect":{zh:`近距檢視`,en:`Inspect`},"delight.return":{zh:`返回`,en:`Return`},"hearth.stage.0":{zh:`熄滅`,en:`Off`},"hearth.stage.1":{zh:`微炭`,en:`Embers`},"hearth.stage.2":{zh:`旺火`,en:`Roaring`},"vinyl.mood.hearth":{zh:`壁爐柴火`,en:`Hearth`},"vinyl.mood.rain":{zh:`北歐細雨`,en:`Nordic Rain`},"vinyl.mood.lofi":{zh:`深夜 Lo-Fi`,en:`Midnight Lo-Fi`},"espresso.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"espresso.brewing":{zh:`沖煮中...`,en:`Brewing...`},"espresso.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"mirror.mode.0":{zh:`關閉`,en:`Off`},"mirror.mode.1":{zh:`暖光 3000K`,en:`Warm 3000K`},"mirror.mode.2":{zh:`日光 5200K`,en:`Daylight 5200K`},"clock.mode.sweep":{zh:`滑順掃秒`,en:`Smooth Sweep`},"clock.mode.tick":{zh:`機械跳秒`,en:`Quartz Tick`},"minimap.title":{zh:`木屋平面圖`,en:`Floorplan`},"minimap.levelGf":{zh:`GF 地面層`,en:`GF`},"minimap.levelL2":{zh:`L2 閣樓`,en:`L2`},"minimap.toggleLevel":{zh:`切換樓層視圖 (GF / L2)`,en:`Switch Floor Level (GF / L2)`},"prop.frontDoor.name":{zh:`正門玄關木門`,en:`Front Entry Door`},"prop.frontDoor.open":{zh:`打開正門`,en:`Open Front Door`},"prop.frontDoor.close":{zh:`關上正門`,en:`Close Front Door`},"prop.patioDoor.name":{zh:`露台落地玻璃趟門`,en:`Sliding Patio Door`},"prop.patioDoor.open":{zh:`拉開露台趟門`,en:`Slide Patio Door Open`},"prop.patioDoor.close":{zh:`關上露台趟門`,en:`Close Patio Door`},"prop.fireplace.name":{zh:`玄武岩壁爐`,en:`Basalt Hearth Fireplace`},"prop.fireplace.ignite":{zh:`點燃壁爐`,en:`Ignite Fireplace`},"prop.fireplace.extinguish":{zh:`熄滅壁爐`,en:`Extinguish Fireplace`},"prop.mainDimmer.name":{zh:`主燈調光掣`,en:`Main Lighting Dimmer`},"prop.mainDimmer.cycle":{zh:`切換室內暖光亮度`,en:`Cycle Warm Lighting Mood`},"prop.mainDimmer.brighten":{zh:`調亮室內暖光`,en:`Brighten Warm Lights`},"prop.vinylPlayer.name":{zh:`黑膠唱盤音效`,en:`Vinyl Soundscape Turntable`},"prop.vinylPlayer.toggle":{zh:`切換四季音效`,en:`Toggle Seasonal Soundscape`},"prop.vinylPlayer.play":{zh:`切換四季音效`,en:`Play Seasonal Soundscape`},"prop.vinylPlayer.pause":{zh:`暫停四季音效`,en:`Pause Seasonal Soundscape`},"prop.studyPc.name":{zh:`雙螢幕工作站`,en:`Dual-Monitor Workstation`},"prop.studyPc.open":{zh:`打開書房工作站`,en:`Open Study Workstation`},"prop.deskLamp.name":{zh:`建築師書檯燈`,en:`Architect Task Lamp`},"prop.deskLamp.on":{zh:`開啟書檯燈`,en:`Turn On Desk Lamp`},"prop.deskLamp.off":{zh:`關掉書檯燈`,en:`Turn Off Desk Lamp`},"prop.loftBlinds.name":{zh:`電動雪松木百葉窗`,en:`Motorized Cedar Blinds`},"prop.loftBlinds.open":{zh:`展開百葉窗`,en:`Open Cedar Blinds`},"prop.loftBlinds.close":{zh:`合上百葉窗`,en:`Close Cedar Blinds`},"prop.bedsideLamp.name":{zh:`暖光球形床頭燈`,en:`Warm Globe Bedside Lamp`},"prop.bedsideLamp.on":{zh:`開啟床頭燈`,en:`Turn On Bedside Lamp`},"prop.bedsideLamp.off":{zh:`關掉床頭燈`,en:`Turn Off Bedside Lamp`},"prop.pillBox.name":{zh:`智能食藥盒`,en:`Smart Pill Organizer`},"prop.pillBox.open":{zh:`打開四日食藥表`,en:`Open PillsReminder`},"prop.pillBox.markTaken":{zh:`標記今日已服藥`,en:`Mark Dose Taken Today`},"prop.pillBox.taken":{zh:`今日已服藥 ✓`,en:`Dose Logged Today ✓`},"prop.dumbbells.name":{zh:`啞鈴訓練架`,en:`Steel Dumbbell Rack`},"prop.dumbbells.open":{zh:`打開健身訓練計時`,en:`Open Workout Timer`},"prop.dumbbells.log":{zh:`紀錄今日訓練`,en:`Log Today’s Workout`},"prop.dumbbells.logged":{zh:`今日已訓練 ✓`,en:`Workout Logged ✓`},"prop.gardenLights.name":{zh:`庭園矮柱燈光`,en:`Garden Bollard Uplights`},"prop.gardenLights.on":{zh:`開啟庭園矮燈`,en:`Turn On Garden Uplights`},"prop.gardenLights.off":{zh:`關掉庭園矮燈`,en:`Turn Off Garden Uplights`},"prop.weatherStation.name":{zh:`戶外氣象站`,en:`Nordic Weather Station`},"prop.weatherStation.inspect":{zh:`查看香港即時天氣`,en:`Inspect Live HK Weather`},"prop.atriumPendant.name":{zh:`中庭麻布吊燈`,en:`Atrium Pendant`},"prop.atriumPendant.on":{zh:`開啟中庭麻布吊燈`,en:`Turn On Atrium Pendant`},"prop.atriumPendant.off":{zh:`關掉中庭麻布吊燈`,en:`Turn Off Atrium Pendant`},"prop.espressoBar.name":{zh:`特濃咖啡吧`,en:`Espresso Bar`},"prop.espressoBar.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"prop.espressoBar.brewing":{zh:`沖煮中...`,en:`Brewing...`},"prop.espressoBar.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"prop.wallClock.name":{zh:`香港掛鐘`,en:`HK Wall Clock`},"prop.wallClock.toTick":{zh:`切換為機械跳秒`,en:`Switch to Quartz Tick`},"prop.wallClock.toSweep":{zh:`切換為滑順掃秒`,en:`Switch to Smooth Sweep`},"prop.terraceTub.name":{zh:`檜木溫泉湯池`,en:`Hinoki Soaking Tub`},"prop.terraceTub.on":{zh:`開啟檜木溫泉湯池`,en:`Warm Hinoki Soaking Tub`},"prop.terraceTub.off":{zh:`關閉檜木溫泉湯池`,en:`Pause Hinoki Soaking Tub`},"prop.wellnessMirror.name":{zh:`背光感應鏡`,en:`Backlit Halo Mirror`},"prop.wellnessMirror.cycle":{zh:`切換背光感應鏡光色`,en:`Cycle Mirror Halo Light`},"prop.stringLights.name":{zh:`露台愛迪生燈串`,en:`Edison String Lights`},"prop.stringLights.on":{zh:`點亮露台愛迪生燈串`,en:`Turn On Edison String Lights`},"prop.stringLights.off":{zh:`關掉露台愛迪生燈串`,en:`Turn Off Edison String Lights`},"portal.eyebrow":{zh:`CHILLPARK 生態傳送門`,en:`CHILLPARK ECOSYSTEM PORTAL`},"portal.close":{zh:`關閉視窗`,en:`Close dialog`},"portal.backToCabin":{zh:`返回木屋`,en:`Back to Cabin`},"portal.launchApp":{zh:`立即前往`,en:`Launch App`},"portal.study.title":{zh:`打開書房工作站`,en:`Study Dual-Screen Workstation`},"portal.study.desc":{zh:`從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。`,en:`Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.`},"portal.chillpark.name":{zh:`ChillPark`,en:`ChillPark`},"portal.chillpark.desc":{zh:`香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。`,en:`Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.`},"portal.onetake.name":{zh:`1TakePass`,en:`1TakePass`},"portal.onetake.desc":{zh:`香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。`,en:`Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.`},"portal.pills.title":{zh:`閣樓智能食藥盒`,en:`Loft Smart Pill Organizer`},"portal.pills.name":{zh:`PillsReminder · 四日食藥表`,en:`PillsReminder`},"portal.pills.desc":{zh:`即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。`,en:`Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.`},"portal.workout.title":{zh:`訓練角落啞鈴架`,en:`Wellness Dumbbell Rack`},"portal.workout.name":{zh:`Workout · 60 分鐘訓練計時器`,en:`Workout Timer`},"portal.workout.desc":{zh:`紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。`,en:`Log today’s training session or launch the 60-minute Workout interval training timer.`}};function Q(e,t){let n=Io[e];return n?n[t]??n.en:String(e)}function Lo(e,t){switch(e){case 0:return Q(`hearth.stage.0`,t);case 1:return Q(`hearth.stage.1`,t);case 2:return Q(`hearth.stage.2`,t)}}function Ro(e,t){switch(e){case`hearth`:return Q(`vinyl.mood.hearth`,t);case`rain`:return Q(`vinyl.mood.rain`,t);case`lofi`:return Q(`vinyl.mood.lofi`,t)}}function zo(e,t){switch(e){case 0:return Q(`mirror.mode.0`,t);case 1:return Q(`mirror.mode.1`,t);case 2:return Q(`mirror.mode.2`,t)}}function Bo(e,t){return Q(e?`clock.mode.sweep`:`clock.mode.tick`,t)}function Vo(e,t,n){let r=t;switch(e){case`Prop_Front_Door`:return Q(t.frontDoorOpen?`prop.frontDoor.close`:`prop.frontDoor.open`,n);case`Prop_Patio_Door`:return Q(t.patioDoorOpen?`prop.patioDoor.close`:`prop.patioDoor.open`,n);case`Prop_Fireplace`:{let e=r.hearthStage??(t.fireplaceOn??!0?2:0);return e===0?Q(`prop.fireplace.ignite`,n):e===1?`${Q(`prop.fireplace.name`,n)} · ${Q(`hearth.stage.1`,n)}`:Q(`prop.fireplace.extinguish`,n)}case`Prop_Main_Dimmer`:return Q((t.mainLightDimmer??.88)<=.1?`prop.mainDimmer.brighten`:`prop.mainDimmer.cycle`,n);case`Prop_Vinyl_Player`:return Q(t.vinylPlaying||t.audioEnabled?`prop.vinylPlayer.pause`:`prop.vinylPlayer.toggle`,n);case`Prop_Study_PC`:return Q(`prop.studyPc.open`,n);case`Prop_Desk_Lamp`:return Q(t.deskLampOn??!0?`prop.deskLamp.off`:`prop.deskLamp.on`,n);case`Prop_Loft_Blinds`:return Q((t.loftBlindsOpen??.78)>.2?`prop.loftBlinds.close`:`prop.loftBlinds.open`,n);case`Prop_Bedside_Lamp`:return Q(t.bedsideLampOn??!0?`prop.bedsideLamp.off`:`prop.bedsideLamp.on`,n);case`Prop_Pill_Box`:return Q(`prop.pillBox.open`,n);case`Prop_Dumbbells`:return Q(`prop.dumbbells.open`,n);case`Prop_Garden_Lights`:return Q(t.gardenLightsOn??!0?`prop.gardenLights.off`:`prop.gardenLights.on`,n);case`Prop_Weather_Station`:return Q(`prop.weatherStation.inspect`,n);case`Prop_Atrium_Pendant`:return Q(r.atriumPendantOn??!0?`prop.atriumPendant.off`:`prop.atriumPendant.on`,n);case`Prop_Espresso_Bar`:return r.espressoBrewing?Q(`prop.espressoBar.brewing`,n):r.espressoCupReady?Q(`prop.espressoBar.ready`,n):Q(`prop.espressoBar.brew`,n);case`Prop_Wall_Clock`:return Q(r.clockSmoothSweep??!0?`prop.wallClock.toTick`:`prop.wallClock.toSweep`,n);case`Prop_Terrace_Tub`:return Q(r.terraceTubOn??!0?`prop.terraceTub.off`:`prop.terraceTub.on`,n);case`Prop_Wellness_Mirror`:{let e=r.wellnessMirrorMode??1;return`${Q(`prop.wellnessMirror.name`,n)} · ${zo(e,n)}`}case`Prop_String_Lights`:return Q(r.stringLightsOn??!0?`prop.stringLights.off`:`prop.stringLights.on`,n);default:return String(e)}}function Ho(e,t){switch(e){case`Prop_Front_Door`:return Q(`prop.frontDoor.name`,t);case`Prop_Patio_Door`:return Q(`prop.patioDoor.name`,t);case`Prop_Fireplace`:return Q(`prop.fireplace.name`,t);case`Prop_Main_Dimmer`:return Q(`prop.mainDimmer.name`,t);case`Prop_Vinyl_Player`:return Q(`prop.vinylPlayer.name`,t);case`Prop_Study_PC`:return Q(`prop.studyPc.name`,t);case`Prop_Desk_Lamp`:return Q(`prop.deskLamp.name`,t);case`Prop_Loft_Blinds`:return Q(`prop.loftBlinds.name`,t);case`Prop_Bedside_Lamp`:return Q(`prop.bedsideLamp.name`,t);case`Prop_Pill_Box`:return Q(`prop.pillBox.name`,t);case`Prop_Dumbbells`:return Q(`prop.dumbbells.name`,t);case`Prop_Garden_Lights`:return Q(`prop.gardenLights.name`,t);case`Prop_Weather_Station`:return Q(`prop.weatherStation.name`,t);case`Prop_Atrium_Pendant`:return Q(`prop.atriumPendant.name`,t);case`Prop_Espresso_Bar`:return Q(`prop.espressoBar.name`,t);case`Prop_Wall_Clock`:return Q(`prop.wallClock.name`,t);case`Prop_Terrace_Tub`:return Q(`prop.terraceTub.name`,t);case`Prop_Wellness_Mirror`:return Q(`prop.wellnessMirror.name`,t);case`Prop_String_Lights`:return Q(`prop.stringLights.name`,t);default:return String(e)}}var Uo=14,Wo=8,Go=34,Ko=J.length,qo=[0,1,2],Jo=[`hearth`,`rain`,`lofi`],Yo=[0,1,2],Xo=[`living`,`study`,`loft`,`wellness`,`deck`],Zo=[`isometric`,`cutaway`,`interior`],Qo={living:J.filter(e=>e.areaId===`living`).map(e=>e.nodeName),study:J.filter(e=>e.areaId===`study`).map(e=>e.nodeName),loft:J.filter(e=>e.areaId===`loft`).map(e=>e.nodeName),wellness:J.filter(e=>e.areaId===`wellness`).map(e=>e.nodeName),deck:J.filter(e=>e.areaId===`deck`).map(e=>e.nodeName)},$o={chillpark:{descEn:`Return to the ChillPark indie app studio hub & showcase.`,descZh:`返回 ChillPark 獨立應用工作室主頁與作品總覽。`,badgeEn:`Studio Hub · /`,badgeZh:`主頁入口 · /`},onetake:{descEn:`Hong Kong Part A driving written test trainer with 300 past-paper questions.`,descZh:`香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。`,badgeEn:`HK Driving · /1takepass/`,badgeZh:`學車筆試 · /1takepass/`},pillsreminder:{descEn:`Daily medication log & gentle reminder schedule synced to your routine.`,descZh:`每日服藥打卡與提醒清單，養成安心規律作息。`,badgeEn:`Health Log · /pillsreminder/`,badgeZh:`食藥提醒 · /pillsreminder/`},workout:{descEn:`Focused strength & conditioning session tracker for daily training.`,descZh:`簡潔專注的重量與體能訓練紀錄，追蹤每次進步。`,badgeEn:`Training · /workout/`,badgeZh:`健身紀錄 · /workout/`}};function es(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function ts(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.vinylMood,a=i===`hearth`||i===`rain`||i===`lofi`?i:`hearth`,o=t.wellnessMirrorMode,s=o===0||o===1||o===2?o:1;return{hearthStage:r,vinylMood:a,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoBrewProgress:es(t.espressoBrewProgress??0,0,1),espressoCupReady:!!t.espressoCupReady,clockSmoothSweep:t.clockSmoothSweep??!0,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:s,stringLightsOn:t.stringLightsOn??!0,inspectingProp:t.inspectingProp??null,cinemaTourActive:!!t.cinemaTourActive,discoveredProps:Array.isArray(t.discoveredProps)?t.discoveredProps:[]}}function ns(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(pointer: coarse)`).matches}catch{return!1}}function rs(){return typeof window<`u`&&window.innerWidth<768}function is(e){try{let t=new Intl.DateTimeFormat(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`,timeZone:`Asia/Hong_Kong`}).formatToParts(e),n=t.find(e=>e.type===`day`)?.value??``,r=t.find(e=>e.type===`month`)?.value??``,i=t.find(e=>e.type===`year`)?.value??``;if(n&&r&&i)return`${n} ${r} ${i}`}catch{}return`${e.getDate()} ${[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`][e.getMonth()]??`Dec`} ${e.getFullYear()}`}function as(e,t=!1){try{return new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,...t?{second:`2-digit`}:{},hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e)}catch{let n=String(e.getHours()).padStart(2,`0`),r=String(e.getMinutes()).padStart(2,`0`);return t?`${n}:${r}:${String(e.getSeconds()).padStart(2,`0`)}`:`${n}:${r}`}}function os(e,t,n){let[r,i]=t;return e>=r&&e<=i?`happy`:(e<r?r-e:e-i)<=n?`neutral`:`alert`}function ss(e,t,n){let r=es((e-t)/(n-t),0,1);return es(Math.round(r*Uo),1,Uo)}function cs(e){switch(e){case`clear-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;case`clear-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`;case`partly-cloudy-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>`;case`partly-cloudy-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>`;case`cloudy`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>`;case`fog`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>`;case`drizzle`:case`rain`:case`showers`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>`;case`sleet`:case`snow`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>`;case`thunderstorm`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>`}}var ls=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>`,us=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>`,ds=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>`;function fs(e){return e===`happy`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>`:e===`neutral`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>`}var ps=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,ms=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`,hs=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>`,gs=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,_s=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`,vs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,ys=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,bs=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,xs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>`,Ss=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>`,Cs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>`,ws=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>`,Ts=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v5.5"/><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0H5.5Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 5 0"/></svg>`,Es=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 6.5c0-1 .8-1.4.8-2.5M12.5 6.5c0-1 .8-1.4.8-2.5"/></svg>`,Ds=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,Os=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="m9.5 9.5 5-3M9.5 14l4.5-2.7"/></svg>`,ks=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8H8.8A4.8 4.8 0 0 1 4 14.7v-2.2Z"/><path d="M8.5 8.5c0-1.1.9-1.5.9-2.8M12 8.5c0-1.1.9-1.5.9-2.8M15.5 8.5c0-1.1.9-1.5.9-2.8"/></svg>`,As=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 4.2 13.5 4.2 18 0"/><circle cx="7" cy="11.5" r="1.5"/><circle cx="12" cy="13.2" r="1.5"/><circle cx="17" cy="11.5" r="1.5"/></svg>`,js=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,Ms=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,Ns=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>`,Ps=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>`,Fs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>`,Is=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>`,Ls=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10.2,8.6 16,12 10.2,15.4" fill="currentColor" stroke="none"/></svg>`,Rs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,zs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.4"/></svg>`,Bs=`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;function Vs(e,t,n,r,i){if(e){let r=e(t,n);if(r&&r!==t)return r}return n===`zh`?r:i}function Hs(e,t,n){switch(e){case`spring`:return Vs(n,`season.spring`,t,`春`,`Spring`);case`summer`:return Vs(n,`season.summer`,t,`夏`,`Summer`);case`autumn`:return Vs(n,`season.autumn`,t,`秋`,`Autumn`);case`winter`:return Vs(n,`season.winter`,t,`冬`,`Winter`)}}function Us(e,t,n){switch(e){case`isometric`:return Vs(n,`hud.viewMode.isometric`,t,`微縮全景`,`Diorama`);case`cutaway`:return Vs(n,`hud.viewMode.cutaway`,t,`屋頂剖面`,`Cutaway`);case`interior`:return Vs(n,`hud.viewMode.interior`,t,`走入木屋`,`Enter Cabin`)}}function Ws(e,t,n){switch(e){case`exterior`:return Vs(n,`area.exterior`,t,`室外全景`,`Exterior`);case`living`:return Vs(n,`area.living`,t,`客廳壁爐`,`Living & Hearth`);case`study`:return Vs(n,`area.study`,t,`書房工作站`,`Study & Workbench`);case`loft`:return Vs(n,`area.loft`,t,`閣樓睡房`,`Loft Bedroom`);case`wellness`:return Vs(n,`area.wellness`,t,`訓練角落`,`Wellness Corner`);case`deck`:return Vs(n,`area.deck`,t,`戶外露台庭園`,`Deck & Garden`)}}function Gs(e,t,n){let r=Ws(e,t,n);return t===`zh`?e===`deck`?`露台`:r.slice(0,2):r.split(/[&\s]+/)[0]||r}function Ks(e,t){let n=ts(t);if(e===`Prop_Main_Dimmer`){let e=Math.round(t.mainLightDimmer*100);return t.lang===`zh`?`切換暖光亮度（${e}%）`:`Cycle Main Dimmer (${e}%)`}return Vo(e,{...t,hearthStage:n.hearthStage,atriumPendantOn:n.atriumPendantOn,espressoBrewing:n.espressoBrewing,espressoCupReady:n.espressoCupReady,clockSmoothSweep:n.clockSmoothSweep,terraceTubOn:n.terraceTubOn,wellnessMirrorMode:n.wellnessMirrorMode,stringLightsOn:n.stringLightsOn},t.lang)}function qs(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hud-top`):null,a=typeof document<`u`?document.getElementById(`hud-controls`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=typeof document<`u`?document.getElementById(`prompt-root`):null,c=typeof document<`u`?document.getElementById(`portal-modal-root`):null,l=typeof document<`u`?document.getElementById(`hud-root`)??document.getElementById(`cabin-main`)??document.body:null,u=!1,d=!1,f=!1,p=!1,m=0,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=``,w=``,T=n=>{ve(!1),t.onInspectProp?t.onInspectProp(n):(0,e.setState)({inspectingProp:n})},E=e=>{t.onSetHearthStage?t.onSetHearthStage(e):t.onSetPropValue(`Prop_Fireplace`,e)},D=n=>{if(t.onSetVinylMood){t.onSetVinylMood(n);return}let r=e;typeof r.setVinylMood==`function`?r.setVinylMood(n):(0,e.setState)({vinylMood:n})},O=()=>{if(ve(!1),t.onToggleCinemaTour){t.onToggleCinemaTour();return}let n=!ts(e.getState()).cinemaTourActive;(0,e.setState)({cinemaTourActive:n})},k=()=>{t.onCapturePostcard?.();let n=e.getState().lang;M(Vs(r,`delight.postcardSaved`,n,`已儲存明信片 PNG`,`Postcard PNG saved`))},A=null,j=null;if(l&&typeof document<`u`){A=document.createElement(`div`),A.id=`hud-toast`,A.className=`hud-toast`,A.setAttribute(`role`,`status`),A.setAttribute(`aria-live`,`polite`),A.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`span`);e.className=`hud-toast__icon`,e.setAttribute(`aria-hidden`,`true`),e.innerHTML=Bs,j=document.createElement(`span`),j.className=`hud-toast__text`,A.append(e,j),l.appendChild(A)}let M=(e,t=2400)=>{A&&j&&!u&&(j.textContent=e,A.classList.add(`is-visible`),A.setAttribute(`aria-hidden`,`false`),g!==null&&typeof window<`u`&&window.clearTimeout(g),typeof window<`u`&&(g=window.setTimeout(()=>{g=null,!u&&A&&(A.classList.remove(`is-visible`),A.setAttribute(`aria-hidden`,`true`))},t)))},N=null,P=null,F=null,I=null,L=null,ee=null,R=null,z=new Map,B=null,V=null,H=null,U=null,W=null,te=null,G=e=>{d=e,a&&a.classList.toggle(`is-open`,d),xe&&xe.classList.toggle(`is-open`,d),te&&te.setAttribute(`aria-expanded`,d?`true`:`false`)};if(i&&typeof document<`u`){i.textContent=``;let n=document.createElement(`div`);n.className=`hud-pill-bar`;let r=document.createElement(`div`);r.className=`hud-status-group`;let a=document.createElement(`span`);a.className=`hud-date`;let o=document.createElement(`span`);o.textContent=`Nordic Cabin`,o.style.color=`var(--text-primary)`,o.style.fontWeight=`600`;let s=document.createElement(`span`);s.textContent=` · `,s.style.opacity=`0.42`;let c=document.createElement(`span`);c.textContent=`/home`,c.style.color=`var(--text-muted)`,c.style.fontFamily=`var(--font-mono)`,c.style.fontSize=`11px`;let l=document.createElement(`span`);l.textContent=` · `,l.style.opacity=`0.42`,N=document.createElement(`span`),N.className=`tabular-nums`,N.textContent=is(new Date),a.append(o,s,c,l,N);let u=document.createElement(`span`);u.className=`hud-divider`,u.setAttribute(`aria-hidden`,`true`),P=document.createElement(`span`),P.className=`hud-weather`,F=document.createElement(`span`),F.className=`hud-weather__icon`,F.setAttribute(`aria-hidden`,`true`),I=document.createElement(`span`),I.className=`tabular-nums`;let f=document.createElement(`span`);f.className=`hud-weather__humidity tabular-nums`,f.style.display=`inline-flex`,f.style.alignItems=`center`,f.style.gap=`2px`,f.innerHTML=ls,L=document.createElement(`span`),f.appendChild(L),P.append(F,I,f),ee=document.createElement(`span`),ee.className=`hud-clock tabular-nums`,ee.textContent=as(new Date),r.append(a,u,P,ee);let p=document.createElement(`span`);p.className=`hud-divider`,p.setAttribute(`aria-hidden`,`true`),R=document.createElement(`div`),R.className=`segmented-control`,R.setAttribute(`role`,`group`),R.setAttribute(`aria-label`,`View Mode`);for(let e of Zo){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn`,n.dataset.viewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),R.appendChild(n),z.set(e,n)}let m=document.createElement(`span`);m.className=`hud-divider`,m.setAttribute(`aria-hidden`,`true`);let h=document.createElement(`div`);h.className=`hud-utility-group`,B=document.createElement(`button`),B.type=`button`,B.className=`hud-icon-btn`,B.dataset.action=`toggle-time`,B.addEventListener(`click`,()=>{t.onTimeOfDayToggle()}),V=document.createElement(`button`),V.type=`button`,V.className=`hud-icon-btn`,V.dataset.action=`toggle-audio`,V.addEventListener(`click`,()=>{t.onAudioToggle()}),H=document.createElement(`button`),H.type=`button`,H.className=`hud-lang-btn`,H.dataset.action=`toggle-lang`,U=document.createElement(`span`),U.textContent=`中`;let g=document.createElement(`span`);g.textContent=`/`,g.style.opacity=`0.35`,W=document.createElement(`span`),W.textContent=`EN`,H.append(U,g,W),H.addEventListener(`click`,()=>{let t=e.getState().lang;e.setState({lang:t===`zh`?`en`:`zh`})}),te=document.createElement(`button`),te.type=`button`,te.className=`hud-drawer-toggle`,te.dataset.action=`toggle-drawer`,te.setAttribute(`aria-expanded`,`false`),te.setAttribute(`aria-controls`,`hud-controls`),te.innerHTML=_s,te.addEventListener(`click`,()=>{G(!d)}),h.append(B,V,H,te),n.append(r,p,R,m,h),i.appendChild(n)}let K=null,ne=null,re=null,ie=null,ae=null,oe=null,se=null,ce=null,le=null,ue=null,de=null,q=null,fe=null,J=null,he=new Map,ge=new Map,_e=new Map,ve=e=>{f!==e&&(f=e,le&&(le.classList.toggle(`is-open`,f),le.setAttribute(`aria-hidden`,f?`false`:`true`)),oe&&(oe.setAttribute(`aria-expanded`,f?`true`:`false`),oe.classList.toggle(`is-active`,f)))},ye=e=>{if(!f||!K)return;let t=e.target;t&&K.contains(t)||ve(!1)},be=e=>{f&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),ve(!1),oe?.focus())};if(l&&typeof document<`u`){K=document.createElement(`div`),K.id=`hud-delight`,K.className=`hud-delight`;let e=document.createElement(`div`);e.className=`hud-delight-bar`,ne=document.createElement(`button`),ne.type=`button`,ne.className=`hud-delight-btn hud-delight-btn--tour`,ne.dataset.action=`cinema-tour`,ne.setAttribute(`aria-pressed`,`false`),re=document.createElement(`span`),re.className=`hud-delight-btn__icon`,re.setAttribute(`aria-hidden`,`true`),re.innerHTML=Ls,ie=document.createElement(`span`),ie.className=`hud-delight-btn__label`,ne.append(re,ie),ne.addEventListener(`click`,()=>{O()}),ae=document.createElement(`button`),ae.type=`button`,ae.className=`hud-delight-btn hud-delight-btn--icon`,ae.dataset.action=`postcard`,ae.innerHTML=zs,ae.addEventListener(`click`,()=>{k()}),oe=document.createElement(`button`),oe.type=`button`,oe.className=`hud-delight-btn hud-delight-btn--discovery`,oe.dataset.action=`discovery-popover`,oe.setAttribute(`aria-expanded`,`false`),oe.setAttribute(`aria-controls`,`discovery-popover`),ce=document.createElement(`span`),ce.className=`discovery-micro-dot`,ce.setAttribute(`aria-hidden`,`true`),se=document.createElement(`span`),se.className=`tabular-nums`,se.textContent=`0 / ${Ko}`,oe.append(ce,se),oe.addEventListener(`click`,()=>{ve(!f)}),e.append(ne,ae,oe),le=document.createElement(`div`),le.id=`discovery-popover`,le.className=`discovery-popover`,le.setAttribute(`role`,`dialog`),le.setAttribute(`aria-hidden`,`true`),le.setAttribute(`aria-labelledby`,`discovery-popover-title`);let t=document.createElement(`div`);t.className=`discovery-popover__header`;let n=document.createElement(`div`);n.className=`discovery-popover__titles`,ue=document.createElement(`span`),ue.id=`discovery-popover-title`,ue.className=`discovery-popover__title`,de=document.createElement(`span`),de.className=`discovery-popover__ratio tabular-nums`,n.append(ue,de),J=document.createElement(`button`),J.type=`button`,J.className=`telemetry-card__close`,J.innerHTML=vs,J.addEventListener(`click`,()=>{ve(!1)}),t.append(n,J);let r=document.createElement(`div`);r.className=`discovery-popover__progress`,fe=document.createElement(`div`),fe.className=`discovery-popover__progress-fill`,fe.style.width=`0%`,r.appendChild(fe),q=document.createElement(`p`),q.className=`discovery-popover__hint`;let i=document.createElement(`div`);i.className=`discovery-popover__body`;for(let e of Xo){let t=document.createElement(`section`);t.className=`discovery-group`,t.dataset.area=e;let n=document.createElement(`div`);n.className=`discovery-group__head`;let r=document.createElement(`span`);r.className=`discovery-group__title`,he.set(e,r);let a=document.createElement(`span`);a.className=`discovery-group__count tabular-nums`,ge.set(e,a),n.append(r,a),t.appendChild(n);let o=document.createElement(`div`);o.className=`discovery-group__list`;for(let t of Qo[e]){let e=document.createElement(`button`);e.type=`button`,e.className=`discovery-item`,e.dataset.prop=t;let n=document.createElement(`span`);n.className=`discovery-item__check`,n.setAttribute(`aria-hidden`,`true`),n.innerHTML=Bs;let r=document.createElement(`span`);r.className=`discovery-item__name`;let i=document.createElement(`span`);i.className=`discovery-item__inspect`,i.setAttribute(`aria-hidden`,`true`),i.innerHTML=Is,e.append(n,r,i),e.addEventListener(`click`,()=>{T(t)}),o.appendChild(e),_e.set(t,{btn:e,checkEl:n,nameEl:r})}t.appendChild(o),i.appendChild(t)}le.append(t,r,q,i),K.append(e,le),l.appendChild(K),document.addEventListener(`pointerdown`,ye,!0),window.addEventListener(`keydown`,be,!0)}let xe=null,Se=null,Ce=new Map,we=null,Y=null,X=new Map,Te=null,Ee=null,De=null,Oe=null,ke=null;if(a&&typeof document<`u`){a.textContent=``,xe=document.createElement(`div`),xe.className=`hud-season-bar`,Se=document.createElement(`div`),Se.className=`season-pills`,Se.setAttribute(`role`,`group`),Se.setAttribute(`aria-label`,`Seasons`);for(let e of ir){let n=document.createElement(`button`);n.type=`button`,n.className=`season-btn`,n.dataset.season=e,n.setAttribute(`aria-pressed`,`false`);let r=document.createElement(`span`);r.className=`season-btn__dot`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`span`);n.append(r,i),n.addEventListener(`click`,()=>{t.onSeasonSelect(e)}),Se.appendChild(n),Ce.set(e,{btn:n,labelEl:i})}let n=document.createElement(`div`);n.className=`season-slider-wrap`,we=document.createElement(`input`),we.type=`range`,we.className=`season-slider`,we.min=`0`,we.max=`3.99`,we.step=`0.01`,we.value=`2.00`,we.setAttribute(`aria-label`,`Continuous season transition`),we.addEventListener(`pointerdown`,()=>{p=!0}),we.addEventListener(`pointerup`,()=>{p=!1}),we.addEventListener(`pointercancel`,()=>{p=!1}),we.addEventListener(`blur`,()=>{p=!1}),we.addEventListener(`change`,()=>{p=!1,we&&t.onSeasonSlider(es(Number(we.value),0,3.99))}),we.addEventListener(`input`,()=>{we&&t.onSeasonSlider(es(Number(we.value),0,3.99))}),n.appendChild(we);let r=document.createElement(`span`);r.className=`hud-divider`,r.setAttribute(`aria-hidden`,`true`),Y=document.createElement(`div`),Y.className=`room-pills`,Y.setAttribute(`role`,`group`),Y.setAttribute(`aria-label`,`Cabin Areas`);let i=document.createElement(`button`);i.type=`button`,i.className=`room-pill-btn`,i.dataset.room=`exterior`,i.addEventListener(`click`,()=>{t.onExitExterior(),rs()&&G(!1)}),Y.appendChild(i),X.set(`exterior`,i);for(let n of Xo){let r=document.createElement(`button`);r.type=`button`,r.className=`room-pill-btn`,r.dataset.room=n,r.addEventListener(`click`,()=>{let r=e.getState().viewMode===`interior`;t.onSelectArea(n,r),rs()&&G(!1)}),Y.appendChild(r),X.set(n,r)}xe.append(Se,n,r,Y),a.appendChild(xe),Te=document.createElement(`div`),Te.className=`wasd-hint`,Te.setAttribute(`aria-hidden`,`true`),Te.style.pointerEvents=`none`;let o=e=>{let t=document.createElement(`span`);t.className=`wasd-hint__group`;let n=document.createElement(`kbd`);n.className=`keycap`,n.textContent=e;let r=document.createElement(`span`);return t.append(n,r),Te?.appendChild(t),r};Ee=o(`WASD`),De=o(`Drag`),Oe=o(`E`),ke=o(`Esc`),(document.getElementById(`cabin-main`)??document.body).appendChild(Te)}let Ae=null,je=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`telemetry-btn`,i.dataset.control=e,i.setAttribute(`aria-pressed`,`false`),i.innerHTML=`${t}<span data-role="btn-text"></span>`,i.addEventListener(`click`,n),r.set(e,i),i},Me=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-inspect-btn`,n.dataset.inspectProp=e,n.innerHTML=Is,n.addEventListener(`click`,t=>{t.stopPropagation(),T(e)}),t.push({propName:e,btn:n}),n},Ne=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`telemetry-action-split`;let o=je(e,n,r,i.toggleButtons),s=Me(t,i.inspectButtons);return a.append(o,s),a},Pe=e=>{let t=document.createElement(`a`);t.className=`telemetry-portal-link`,t.href=e.url;let n=document.createElement(`span`);return t.appendChild(n),t.insertAdjacentHTML(`beforeend`,ys),{el:t,labelSpan:n,portal:e}},Fe=(n,r)=>{let i=pe[n],a=document.createElement(`section`);a.id=`telemetry-card-${n}`,a.className=`telemetry-card`,a.dataset.areaId=n,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,i.labelEn),typeof window<`u`&&window.innerWidth>=768&&(a.style.left=`${Math.max(20,window.innerWidth-360)}px`,a.style.top=`88px`);let o=document.createElement(`div`);o.className=`telemetry-card__sheet-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`header`);s.className=`telemetry-card__header`;let c=document.createElement(`div`);c.style.minWidth=`0`,c.style.flex=`1`;let l=document.createElement(`h2`);l.className=`telemetry-card__zone`,l.textContent=i.labelEn;let d=document.createElement(`p`);d.className=`telemetry-card__sub`,d.style.display=`flex`,d.style.alignItems=`center`,d.style.flexWrap=`wrap`,d.style.gap=`6px`;let f=document.createElement(`span`),p=document.createElement(`span`);p.className=`tabular-nums`,p.style.display=`inline-flex`,p.style.alignItems=`center`,p.style.padding=`2px 7px`,p.style.borderRadius=`9999px`,p.style.fontSize=`11px`,p.style.fontWeight=`500`,p.style.lineHeight=`1.2`,d.append(f,p),c.append(l,d);let g=document.createElement(`button`);g.type=`button`,g.className=`telemetry-card__close`,g.innerHTML=vs,g.addEventListener(`click`,()=>{e.setState({openCardAreaId:null})}),s.append(c,g);let _=document.createElement(`div`);_.className=`telemetry-metrics`;let v=(e,t,n,r,i,a)=>{let o=document.createElement(`div`);o.className=`telemetry-row telemetry-row--${e}`;let s=document.createElement(`div`);s.className=`telemetry-row__top`;let c=document.createElement(`div`);c.className=`telemetry-row__meta`,c.innerHTML=r;let l=document.createElement(`div`);l.className=`telemetry-row__titles`;let u=document.createElement(`h3`);u.className=`telemetry-row__title`,u.textContent=t;let d=document.createElement(`p`);d.className=`telemetry-row__subtitle`,d.textContent=n,l.append(u,d),c.appendChild(l);let f=document.createElement(`div`);f.className=`telemetry-row__reading`;let p=document.createElement(`span`);p.className=`telemetry-row__value tabular-nums`;let m=document.createElement(`span`);m.className=`telemetry-row__mood`,m.setAttribute(`aria-hidden`,`true`),f.append(p,m),s.append(c,f);let h=document.createElement(`div`);h.className=`meter-bar ${e===`temp`?`meter-bar--amber`:`meter-bar--cyan`}`,h.setAttribute(`role`,`meter`),h.setAttribute(`aria-label`,t),h.setAttribute(`aria-valuemin`,String(i)),h.setAttribute(`aria-valuemax`,String(a));let g=[];for(let e=0;e<Uo;e++){let e=document.createElement(`span`);e.className=`meter-dot`,h.appendChild(e),g.push(e)}return o.append(s,h),{row:o,valEl:p,moodEl:m,meter:h,dots:g}},y=v(`temp`,`Temperature`,`Optimally: ${i.optimalTempC[0]}–${i.optimalTempC[1]} °C`,us,Wo,Go),b=v(`humidity`,`Humidity`,`Optimally: ${i.optimalHumidityPct[0]}–${i.optimalHumidityPct[1]} %`,ds,0,100);_.append(y.row,b.row);let x={areaId:n,rootEl:a,subNameEl:f,statusBadgeEl:p,closeBtn:g,tempValEl:y.valEl,tempMoodEl:y.moodEl,tempMeterEl:y.meter,tempDots:y.dots,humValEl:b.valEl,humMoodEl:b.moodEl,humMeterEl:b.meter,humDots:b.dots,sliderInput:null,sliderLabelEl:null,sliderPctEl:null,sliderProp:null,isDraggingSlider:!1,toggleButtons:new Map,inspectButtons:[],portalLinks:[],hearthHeadingEl:null,hearthStageBtns:new Map,vinylMoodRowEl:null,vinylMoodBtns:new Map,espressoProgressTrackEl:null,espressoProgressFillEl:null,studyClockHeadingEl:null,studyClockBadgeEl:null,mirrorHeadingEl:null,mirrorModeBtns:new Map,ctaBtn:document.createElement(`button`),ctaLabelSpan:document.createElement(`span`),lastTempMood:null,lastHumMood:null,lastTempCount:-1,lastHumCount:-1,lastCardLang:null},S=null;if(n===`living`||n===`loft`){let e=n===`living`?`Prop_Main_Dimmer`:`Prop_Loft_Blinds`;S=document.createElement(`div`),S.className=`telemetry-row telemetry-row--slider`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`tabular-nums`,o.style.fontWeight=`600`,o.style.color=n===`living`?`var(--color-amber-300)`:`var(--color-cyan-300)`,a.append(o,Me(e,x.inspectButtons)),r.append(i,a);let s=document.createElement(`input`);s.type=`range`,s.className=`season-slider`,s.min=`0`,s.max=`100`,s.step=`1`,s.style.width=`100%`,s.style.background=n===`living`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`,s.addEventListener(`pointerdown`,()=>{x.isDraggingSlider=!0}),s.addEventListener(`pointerup`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`pointercancel`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`blur`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`input`,()=>{let n=es(Number(s.value),0,100);o.textContent=`${Math.round(n)}%`,t.onSetPropValue(e,n/100)}),s.addEventListener(`change`,()=>{x.isDraggingSlider=!1;let n=es(Number(s.value),0,100);t.onSetPropValue(e,n/100)}),S.append(r,s),x.sliderInput=s,x.sliderLabelEl=i,x.sliderPctEl=o,x.sliderProp=e}let C=document.createElement(`div`);if(C.className=`telemetry-card__actions`,n===`living`){let e=document.createElement(`div`);e.className=`telemetry-segment-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=Ss;let i=document.createElement(`span`);r.appendChild(i),x.hearthHeadingEl=i,n.append(r,Me(`Prop_Fireplace`,x.inspectButtons));let a=document.createElement(`div`);a.className=`telemetry-segmented`,a.setAttribute(`role`,`group`);for(let e of qo){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-seg-btn`,t.dataset.hearthStage=String(e),t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{E(e)}),a.appendChild(t),x.hearthStageBtns.set(e,t)}e.append(n,a),C.appendChild(e);let o=document.createElement(`div`);o.className=`telemetry-vinyl-block`,o.appendChild(Ne(`vinyl`,`Prop_Vinyl_Player`,Cs,()=>t.onTriggerProp(`Prop_Vinyl_Player`),x));let s=document.createElement(`div`);s.className=`telemetry-mood-chips`,s.setAttribute(`role`,`group`);for(let e of Jo){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-chip-btn`,t.dataset.vinylMood=e,t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{D(e)}),s.appendChild(t),x.vinylMoodBtns.set(e,t)}x.vinylMoodRowEl=s,o.appendChild(s),C.appendChild(o),C.appendChild(Ne(`atrium-pendant`,`Prop_Atrium_Pendant`,Ts,()=>t.onTriggerProp(`Prop_Atrium_Pendant`),x));let c=document.createElement(`div`);c.className=`telemetry-espresso-block`;let l=Ne(`espresso`,`Prop_Espresso_Bar`,Es,()=>t.onTriggerProp(`Prop_Espresso_Bar`),x),u=document.createElement(`div`);u.className=`espresso-progress-track`,u.setAttribute(`role`,`progressbar`),u.setAttribute(`aria-valuemin`,`0`),u.setAttribute(`aria-valuemax`,`100`),u.setAttribute(`aria-valuenow`,`0`);let d=document.createElement(`div`);d.className=`espresso-progress-fill`,u.appendChild(d),x.espressoProgressTrackEl=u,x.espressoProgressFillEl=d,c.append(l,u),C.appendChild(c)}else if(n===`study`){let e=document.createElement(`div`);e.className=`telemetry-clock-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=Ds;let i=document.createElement(`span`);r.appendChild(i),x.studyClockHeadingEl=i;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`telemetry-clock-badge tabular-nums`,o.textContent=as(new Date),x.studyClockBadgeEl=o,a.append(o,Me(`Prop_Wall_Clock`,x.inspectButtons)),n.append(r,a);let s=je(`clock-sweep`,Ds,()=>t.onTriggerProp(`Prop_Wall_Clock`),x.toggleButtons);s.classList.add(`telemetry-btn--compact`),e.append(n,s),C.appendChild(e),C.appendChild(Ne(`desk-lamp`,`Prop_Desk_Lamp`,ws,()=>t.onTriggerProp(`Prop_Desk_Lamp`),x));let c=document.createElement(`div`);c.className=`telemetry-portal-row`;for(let e of me.Prop_Study_PC.portals){let t=Pe(e);x.portalLinks.push(t),c.appendChild(t.el)}c.appendChild(Me(`Prop_Study_PC`,x.inspectButtons)),C.appendChild(c)}else if(n===`loft`){C.append(Ne(`bedside-lamp`,`Prop_Bedside_Lamp`,ws,()=>t.onTriggerProp(`Prop_Bedside_Lamp`),x),Ne(`pill-status`,`Prop_Pill_Box`,js,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday),x),Ne(`terrace-tub-loft`,`Prop_Terrace_Tub`,ks,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x));for(let e of me.Prop_Pill_Box.portals){let t=Pe(e);x.portalLinks.push(t),C.appendChild(t.el)}}else if(n===`wellness`){let n=document.createElement(`div`);n.className=`telemetry-segment-block`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`,i.innerHTML=Os;let a=document.createElement(`span`);i.appendChild(a),x.mirrorHeadingEl=a,r.append(i,Me(`Prop_Wellness_Mirror`,x.inspectButtons));let o=document.createElement(`div`);o.className=`telemetry-segmented`,o.setAttribute(`role`,`group`);for(let e of Yo){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.mirrorMode=String(e),n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onSetPropValue(`Prop_Wellness_Mirror`,e)}),o.appendChild(n),x.mirrorModeBtns.set(e,n)}n.append(r,o),C.appendChild(n),C.appendChild(Ne(`workout-log`,`Prop_Dumbbells`,Ms,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged),x));for(let e of me.Prop_Dumbbells.portals){let t=Pe(e);x.portalLinks.push(t),C.appendChild(t.el)}}else n===`deck`&&C.append(Ne(`terrace-tub`,`Prop_Terrace_Tub`,ks,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x),Ne(`string-lights`,`Prop_String_Lights`,As,()=>t.onTriggerProp(`Prop_String_Lights`),x),Ne(`patio-door`,`Prop_Patio_Door`,Ns,()=>t.onTriggerProp(`Prop_Patio_Door`),x),Ne(`garden-lights`,`Prop_Garden_Lights`,Fs,()=>t.onTriggerProp(`Prop_Garden_Lights`),x),Ne(`sync-weather`,`Prop_Weather_Station`,Ps,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),at(),h!==null&&typeof window<`u`&&window.clearTimeout(h),typeof window<`u`&&(h=window.setTimeout(()=>{h=null,u||at()},2650))},x));return x.ctaBtn.type=`button`,x.ctaBtn.className=`telemetry-btn telemetry-portal-link--primary`,x.ctaBtn.style.flex=`1 0 100%`,x.ctaBtn.innerHTML=xs,x.ctaBtn.appendChild(x.ctaLabelSpan),x.ctaBtn.addEventListener(`click`,()=>{let r=e.getState();r.viewMode===`interior`&&r.activeAreaId===n?t.onExitExterior():t.onSelectArea(n,!0)}),C.appendChild(x.ctaBtn),a.append(o,s,_),S&&a.appendChild(S),a.appendChild(C),Le(x,r),x},Ie=(e,t,n)=>{if(!e)return;let r=e.querySelector(`[data-role="btn-text"]`);r&&r.textContent!==t&&(r.textContent=t),e.classList.toggle(`is-active`,n),e.setAttribute(`aria-pressed`,n?`true`:`false`)},Le=(e,t)=>{let{areaId:n}=e,i=pe[n],a=t.areas[n],o=ts(t),s=t.lang===`zh`,c=e.lastCardLang!==t.lang,l=i.floorLevel===1?s?`2F 閣樓`:`Level 2`:n===`deck`?s?`戶外`:`Outdoor`:s?`1F 地面`:`Level 1`,u=s?`${i.labelZh} · ${l}`:l;e.subNameEl.textContent!==u&&(e.subNameEl.textContent=u);let d=`${a.tempC.toFixed(1)}°C`,f=s?a.statusTextZh:a.statusTextEn,p=`${f.split(` · `)[0]??f} · ${Math.round(a.tempC)}°C`;e.statusBadgeEl.textContent!==p&&(e.statusBadgeEl.textContent=p);let h=n===`living`&&(o.hearthStage>0||o.atriumPendantOn||o.espressoBrewing)||n===`deck`&&(t.gardenLightsOn||o.stringLightsOn||o.terraceTubOn)||n===`loft`&&(t.bedsideLampOn||o.terraceTubOn)||n===`wellness`&&o.wellnessMirrorMode===1||n===`study`&&t.deskLampOn;if(e.statusBadgeEl.style.background=h?`rgba(245, 158, 11, 0.14)`:`rgba(45, 212, 191, 0.12)`,e.statusBadgeEl.style.border=h?`1px solid rgba(245, 158, 11, 0.30)`:`1px solid rgba(45, 212, 191, 0.28)`,e.statusBadgeEl.style.color=h?`var(--color-amber-300)`:`var(--color-cyan-300)`,c){e.closeBtn.setAttribute(`aria-label`,s?`關閉資訊卡`:`Close card`);let n=Vs(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`);for(let r of e.inspectButtons){let e=`${n} · ${Ho(r.propName,t.lang)}`;r.btn.setAttribute(`aria-label`,e),r.btn.title=e}}e.tempValEl.textContent!==d&&(e.tempValEl.textContent=d,e.tempMeterEl.setAttribute(`aria-valuenow`,a.tempC.toFixed(1)));let g=os(a.tempC,i.optimalTempC,2.5);g!==e.lastTempMood&&(e.tempMoodEl.innerHTML=fs(g),e.lastTempMood=g);let _=ss(a.tempC,Wo,Go);if(_!==e.lastTempCount){for(let t=0;t<Uo;t++)e.tempDots[t]?.classList.toggle(`is-active`,t<_);e.lastTempCount=_}let v=`${Math.round(a.humidityPct)}%`;e.humValEl.textContent!==v&&(e.humValEl.textContent=v,e.humMeterEl.setAttribute(`aria-valuenow`,String(Math.round(a.humidityPct))));let y=os(a.humidityPct,i.optimalHumidityPct,10);y!==e.lastHumMood&&(e.humMoodEl.innerHTML=fs(y),e.lastHumMood=y);let b=ss(a.humidityPct,0,100);if(b!==e.lastHumCount){for(let t=0;t<Uo;t++)e.humDots[t]?.classList.toggle(`is-active`,t<b);e.lastHumCount=b}if(e.sliderInput&&e.sliderLabelEl&&e.sliderPctEl&&e.sliderProp){let n=e.sliderProp===`Prop_Main_Dimmer`,r=n?s?`室內暖光調光`:`Warm Lights Dimmer`:s?`電動雪松百葉簾`:`Motorized Blinds`;e.sliderLabelEl.textContent!==r&&(e.sliderLabelEl.textContent=r,e.sliderInput.setAttribute(`aria-label`,r));let i=Math.round((n?t.mainLightDimmer:t.loftBlindsOpen)*100);e.isDraggingSlider||(e.sliderInput.value!==String(i)&&(e.sliderInput.value=String(i)),e.sliderPctEl.textContent=`${i}%`)}if(n===`living`){c&&e.hearthHeadingEl&&(e.hearthHeadingEl.textContent=Ho(`Prop_Fireplace`,t.lang));for(let[n,r]of e.hearthStageBtns){let e=o.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),c&&(r.textContent=Lo(n,t.lang))}let n=!!(t.vinylPlaying||t.audioEnabled);Ie(e.toggleButtons.get(`vinyl`),n?s?`黑膠播放中`:`Vinyl Playing`:s?`黑膠音效`:`Vinyl Soundscape`,n),e.vinylMoodRowEl&&(e.vinylMoodRowEl.classList.toggle(`is-visible`,n),e.vinylMoodRowEl.hidden=!n);for(let[n,r]of e.vinylMoodBtns){let e=o.vinylMood===n;if(r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=Ro(n,t.lang);r.textContent=!s&&n===`rain`?`Rain`:!s&&n===`lofi`?`Lo-Fi`:e,r.title=e}}Ie(e.toggleButtons.get(`atrium-pendant`),o.atriumPendantOn?s?`中庭吊燈：亮起`:`Pendant On`:s?`中庭麻布吊燈`:`Pendant Off`,o.atriumPendantOn);let i=Math.round(o.espressoBrewProgress*100),a=o.espressoBrewing?`${Vs(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${i}%`:o.espressoCupReady?Vs(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Vs(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Ie(e.toggleButtons.get(`espresso`),a,o.espressoBrewing||o.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=o.espressoBrewing||o.espressoCupReady;e.espressoProgressTrackEl.classList.toggle(`is-visible`,t),e.espressoProgressTrackEl.classList.toggle(`is-ready`,o.espressoCupReady&&!o.espressoBrewing);let n=o.espressoBrewing?i:o.espressoCupReady?100:0,r=`${n}%`;e.espressoProgressFillEl.style.width!==r&&(e.espressoProgressFillEl.style.width=r,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(n)))}}else if(n===`study`){if(c&&e.studyClockHeadingEl&&(e.studyClockHeadingEl.textContent=Ho(`Prop_Wall_Clock`,t.lang)),e.studyClockBadgeEl){let t=as(new Date);e.studyClockBadgeEl.textContent!==t&&(e.studyClockBadgeEl.textContent=t)}Ie(e.toggleButtons.get(`clock-sweep`),Bo(o.clockSmoothSweep,t.lang),o.clockSmoothSweep),Ie(e.toggleButtons.get(`desk-lamp`),t.deskLampOn?s?`書檯燈：亮起`:`Desk Lamp On`:s?`開啟書檯燈`:`Desk Lamp Off`,t.deskLampOn)}else if(n===`loft`)Ie(e.toggleButtons.get(`bedside-lamp`),t.bedsideLampOn?s?`床頭燈：亮起`:`Bedside Lamp On`:s?`開啟床頭燈`:`Bedside Lamp Off`,t.bedsideLampOn),Ie(e.toggleButtons.get(`pill-status`),t.pillTakenToday?s?`今日已服藥 ✓`:`Dose Taken ✓`:s?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday),Ie(e.toggleButtons.get(`terrace-tub-loft`),o.terraceTubOn?s?`檜木湯池：暖蒸氣`:`Hinoki Tub · Warm`:s?`開啟檜木湯池`:`Hinoki Tub · Off`,o.terraceTubOn);else if(n===`wellness`){c&&e.mirrorHeadingEl&&(e.mirrorHeadingEl.textContent=Ho(`Prop_Wellness_Mirror`,t.lang));for(let[n,r]of e.mirrorModeBtns){let e=o.wellnessMirrorMode===n;if(r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=zo(n,t.lang);r.textContent=!s&&n===1?`3000K`:!s&&n===2?`5200K`:e,r.title=e}}Ie(e.toggleButtons.get(`workout-log`),t.workoutSessionLogged?s?`今日已訓練 ✓`:`Workout Logged ✓`:s?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged)}else if(n===`deck`){Ie(e.toggleButtons.get(`terrace-tub`),o.terraceTubOn?s?`檜木湯池：蒸氣開`:`Hinoki Tub · Steam`:s?`檜木溫泉湯池`:`Hinoki Tub · Off`,o.terraceTubOn),Ie(e.toggleButtons.get(`string-lights`),o.stringLightsOn?s?`愛迪生燈串：亮起`:`String Lights On`:s?`點亮露台燈串`:`String Lights Off`,o.stringLightsOn),Ie(e.toggleButtons.get(`patio-door`),t.patioDoorOpen?s?`關上露台門`:`Close Patio Door`:s?`打開露台門`:`Open Patio Door`,t.patioDoorOpen),Ie(e.toggleButtons.get(`garden-lights`),t.gardenLightsOn?s?`庭園燈：亮起`:`Uplights On`:s?`點亮庭園燈`:`Uplights Off`,t.gardenLightsOn);let n=Date.now()<m;Ie(e.toggleButtons.get(`sync-weather`),n?s?`已同步香港天氣 ✓`:`HK Weather Synced ✓`:s?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}for(let t of e.portalLinks){let e=s?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}let x=t.viewMode===`interior`&&t.activeAreaId===n?s?`返回室外全景`:`Exit to Exterior`:s?`進入此區 · Enter Room`:`Enter Room`;e.ctaLabelSpan.textContent!==x&&(e.ctaLabelSpan.textContent=x),e.lastCardLang=t.lang},Re=null,ze=!1,Z=null;if(typeof document<`u`){let e=document.getElementById(`prop-inspector-root`);e instanceof HTMLDivElement?Re=e:l&&(Re=document.createElement(`div`),Re.id=`prop-inspector-root`,Re.className=`prop-inspector-root`,Re.setAttribute(`aria-live`,`polite`),l.appendChild(Re),ze=!0)}let Be=(n,r)=>{let i=me[n],a=document.createElement(`div`);a.className=`prop-inspector`,a.dataset.prop=n,a.setAttribute(`role`,`region`);let o=document.createElement(`div`);o.className=`prop-inspector__header`;let s=document.createElement(`div`);s.className=`prop-inspector__title-group`;let c=document.createElement(`span`);c.className=`prop-inspector__zone`;let l=document.createElement(`span`);l.className=`prop-inspector__title`,s.append(c,l);let u=document.createElement(`button`);u.type=`button`,u.className=`prop-inspector__close`,u.dataset.action=`close-inspector`,u.innerHTML=bs;let d=document.createElement(`span`),f=document.createElement(`kbd`);f.className=`keycap prop-inspector__esc`,f.textContent=`Esc`,u.append(d,f),u.addEventListener(`click`,()=>{T(null)}),o.append(s,u);let p=document.createElement(`div`);p.className=`prop-inspector__controls`;let h={propName:n,rootEl:a,zoneBadgeEl:c,titleEl:l,closeBtn:u,closeLabelEl:d,hearthBtns:new Map,vinylMoodBtns:new Map,mirrorBtns:new Map,clockSweepBtns:new Map,clockReadoutEl:null,primaryActionBtn:null,espressoProgressTrackEl:null,espressoProgressFillEl:null,sliderInput:null,sliderPctEl:null,isDraggingSlider:!1,weatherReadoutEl:null,portalLinks:[],lastLang:null},g=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-btn prop-inspector__btn`,n.innerHTML=`${e}<span data-role="btn-text"></span>`,n.addEventListener(`click`,t),h.primaryActionBtn=n,n};if(n===`Prop_Fireplace`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let t of qo){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.hearthStage=String(t),n.addEventListener(`click`,()=>E(t)),e.appendChild(n),h.hearthBtns.set(t,n)}p.appendChild(e)}else if(n===`Prop_Vinyl_Player`){p.appendChild(g(Cs,()=>t.onTriggerProp(`Prop_Vinyl_Player`)));let e=document.createElement(`div`);e.className=`telemetry-mood-chips is-visible prop-inspector__chips`,e.setAttribute(`role`,`group`);for(let t of Jo){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-chip-btn`,n.dataset.vinylMood=t,n.addEventListener(`click`,()=>D(t)),e.appendChild(n),h.vinylMoodBtns.set(t,n)}p.appendChild(e)}else if(n===`Prop_Espresso_Bar`){p.appendChild(g(Es,()=>t.onTriggerProp(`Prop_Espresso_Bar`)));let e=document.createElement(`div`);e.className=`espresso-progress-track prop-inspector__progress`,e.setAttribute(`role`,`progressbar`),e.setAttribute(`aria-valuemin`,`0`),e.setAttribute(`aria-valuemax`,`100`);let n=document.createElement(`div`);n.className=`espresso-progress-fill`,e.appendChild(n),h.espressoProgressTrackEl=e,h.espressoProgressFillEl=n,p.appendChild(e)}else if(n===`Prop_Wellness_Mirror`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let n of Yo){let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.dataset.mirrorMode=String(n),r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wellness_Mirror`,n)),e.appendChild(r),h.mirrorBtns.set(n,r)}p.appendChild(e)}else if(n===`Prop_Wall_Clock`){let e=document.createElement(`span`);e.className=`prop-inspector__clock-readout tabular-nums`,e.textContent=as(new Date,!0),h.clockReadoutEl=e;let n=document.createElement(`div`);n.className=`telemetry-segmented prop-inspector__segmented`,n.setAttribute(`role`,`group`);let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!0));let i=document.createElement(`button`);i.type=`button`,i.className=`telemetry-seg-btn`,i.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!1)),n.append(r,i),h.clockSweepBtns.set(`sweep`,r),h.clockSweepBtns.set(`tick`,i),p.append(e,n)}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){let e=document.createElement(`div`);e.className=`prop-inspector__slider-wrap`;let r=document.createElement(`input`);r.type=`range`,r.className=`season-slider`,r.min=`0`,r.max=`100`,r.step=`1`,r.style.flex=`1`,r.style.background=n===`Prop_Main_Dimmer`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`;let i=document.createElement(`span`);i.className=`prop-inspector__slider-pct tabular-nums`,r.addEventListener(`pointerdown`,()=>{h.isDraggingSlider=!0}),r.addEventListener(`pointerup`,()=>{h.isDraggingSlider=!1}),r.addEventListener(`pointercancel`,()=>{h.isDraggingSlider=!1}),r.addEventListener(`blur`,()=>{h.isDraggingSlider=!1}),r.addEventListener(`input`,()=>{let e=es(Number(r.value),0,100);i.textContent=`${Math.round(e)}%`,t.onSetPropValue(n,e/100)}),r.addEventListener(`change`,()=>{h.isDraggingSlider=!1;let e=es(Number(r.value),0,100);t.onSetPropValue(n,e/100)}),h.sliderInput=r,h.sliderPctEl=i,e.append(r,i),p.appendChild(e)}else if(n===`Prop_Weather_Station`){let e=document.createElement(`span`);e.className=`prop-inspector__weather tabular-nums`,h.weatherReadoutEl=e,p.append(e,g(Ps,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),at()}))}else if(i.portals.length>0){n===`Prop_Pill_Box`?p.appendChild(g(js,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday))):n===`Prop_Dumbbells`&&p.appendChild(g(Ms,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged)));for(let e of i.portals){let t=Pe(e);t.el.classList.add(`telemetry-portal-link--primary`,`prop-inspector__portal`),h.portalLinks.push(t),p.appendChild(t.el)}}else{let e={Prop_Front_Door:Ns,Prop_Patio_Door:Ns,Prop_Desk_Lamp:ws,Prop_Bedside_Lamp:ws,Prop_Garden_Lights:Fs,Prop_Atrium_Pendant:Ts,Prop_Terrace_Tub:ks,Prop_String_Lights:As};p.appendChild(g(e[n]??Fs,()=>t.onTriggerProp(n)))}return a.append(o,p),Ve(h,r),h},Ve=(e,t)=>{let{propName:n}=e,i=me[n],a=ts(t),o=t.lang===`zh`,s=e.lastLang!==t.lang;if(s){let a=Ho(n,t.lang);e.zoneBadgeEl.textContent=Ws(i.areaId,t.lang,r),e.titleEl.textContent=a,e.rootEl.setAttribute(`aria-label`,`${Vs(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`)}: ${a}`),e.closeLabelEl.textContent=Vs(r,`delight.return`,t.lang,`返回`,`Return`),e.closeBtn.setAttribute(`aria-label`,o?`結束近距檢視並返回 (Esc)`:`Exit prop inspector (Esc)`)}if(n===`Prop_Fireplace`)for(let[n,r]of e.hearthBtns){let e=a.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Lo(n,t.lang))}else if(n===`Prop_Vinyl_Player`){let n=!!(t.vinylPlaying||t.audioEnabled);Ie(e.primaryActionBtn??void 0,n?o?`暫停黑膠`:`Pause Vinyl`:o?`播放黑膠`:`Play Vinyl`,n);for(let[n,r]of e.vinylMoodBtns){let e=a.vinylMood===n;r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Ro(n,t.lang))}}else if(n===`Prop_Espresso_Bar`){let n=Math.round(a.espressoBrewProgress*100),i=a.espressoBrewing?`${Vs(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${n}%`:a.espressoCupReady?Vs(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Vs(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Ie(e.primaryActionBtn??void 0,i,a.espressoBrewing||a.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=a.espressoBrewing||a.espressoCupReady;e.espressoProgressTrackEl.classList.toggle(`is-visible`,t),e.espressoProgressTrackEl.classList.toggle(`is-ready`,a.espressoCupReady&&!a.espressoBrewing);let r=a.espressoBrewing?n:a.espressoCupReady?100:0,i=`${r}%`;e.espressoProgressFillEl.style.width!==i&&(e.espressoProgressFillEl.style.width=i,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(r)))}}else if(n===`Prop_Wellness_Mirror`)for(let[n,r]of e.mirrorBtns){let e=a.wellnessMirrorMode===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=zo(n,t.lang))}else if(n===`Prop_Wall_Clock`){if(e.clockReadoutEl){let t=String(Math.floor(Date.now()/1e3));(t!==w||s)&&(w=t,e.clockReadoutEl.textContent=`HK ${as(new Date,!0)}`)}let n=e.clockSweepBtns.get(`sweep`),r=e.clockSweepBtns.get(`tick`);n&&r&&(n.classList.toggle(`is-active`,a.clockSmoothSweep),n.classList.toggle(`is-cyan`,a.clockSmoothSweep),n.setAttribute(`aria-pressed`,a.clockSmoothSweep?`true`:`false`),r.classList.toggle(`is-active`,!a.clockSmoothSweep),r.classList.toggle(`is-amber`,!a.clockSmoothSweep),r.setAttribute(`aria-pressed`,a.clockSmoothSweep?`false`:`true`),s&&(n.textContent=Bo(!0,t.lang),r.textContent=Bo(!1,t.lang)))}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){if(e.sliderInput&&e.sliderPctEl&&!e.isDraggingSlider){let r=Math.round((n===`Prop_Main_Dimmer`?t.mainLightDimmer:t.loftBlindsOpen)*100);e.sliderInput.value!==String(r)&&(e.sliderInput.value=String(r)),e.sliderPctEl.textContent=`${r}%`}}else if(n===`Prop_Weather_Station`){if(e.weatherReadoutEl){let n=`${o?t.weather.locationZh:t.weather.locationEn} · ${Math.round(t.weather.tempC)}°C · ${Math.round(t.weather.humidityPct)}%`;e.weatherReadoutEl.textContent!==n&&(e.weatherReadoutEl.textContent=n)}let n=Date.now()<m;Ie(e.primaryActionBtn??void 0,n?o?`已同步 ✓`:`Synced ✓`:o?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}else if(i.portals.length>0){n===`Prop_Pill_Box`?Ie(e.primaryActionBtn??void 0,t.pillTakenToday?o?`今日已服藥 ✓`:`Dose Taken ✓`:o?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday):n===`Prop_Dumbbells`&&Ie(e.primaryActionBtn??void 0,t.workoutSessionLogged?o?`今日已訓練 ✓`:`Workout Logged ✓`:o?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged);for(let t of e.portalLinks){let e=o?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}}else if(e.primaryActionBtn){let r={Prop_Front_Door:t.frontDoorOpen,Prop_Patio_Door:t.patioDoorOpen,Prop_Desk_Lamp:t.deskLampOn,Prop_Bedside_Lamp:t.bedsideLampOn,Prop_Garden_Lights:t.gardenLightsOn,Prop_Atrium_Pendant:a.atriumPendantOn,Prop_Terrace_Tub:a.terraceTubOn,Prop_String_Lights:a.stringLightsOn};Ie(e.primaryActionBtn,Ks(n,t),!!r[n])}e.lastLang=t.lang},He=e=>{if(!Re||typeof document>`u`)return;let t=ts(e).inspectingProp;document.body.classList.toggle(`has-prop-inspector`,t!==null),t?(Re.classList.add(`is-open`),!Z||Z.propName!==t?(Z&&Z.rootEl.remove(),Z=Be(t,e),Re.appendChild(Z.rootEl)):Ve(Z,e)):(Z&&=(Z.rootEl.remove(),null),Re.classList.remove(`is-open`))},Ue=null,We=null,Ge=null,Ke=null,qe=e=>{if(!s||typeof document>`u`)return;let n=ts(e),r=e.openCardAreaId!==null&&rs(),i=e.portalModalProp===null&&n.inspectingProp===null&&!r?e.nearbyProp:null;if(!i){Ue&&(Ue.remove(),Ue=null,We=null,Ge=null),Ke=null;return}Ue||(Ue=document.createElement(`button`),Ue.type=`button`,Ue.className=`prompt-pill`,Ue.addEventListener(`click`,()=>{Ke&&t.onTriggerProp(Ke)}),We=document.createElement(`span`),We.className=`prompt-pill__key`,We.setAttribute(`aria-hidden`,`true`),Ge=document.createElement(`span`),Ge.className=`prompt-pill__text`,Ue.append(We,Ge),s.appendChild(Ue)),Ke=i;let a=ns()?e.lang===`zh`?`點擊`:`Tap`:`E`,o=Ks(i,e);We&&We.textContent!==a&&(We.textContent=a),Ge&&Ge.textContent!==o&&(Ge.textContent=o),Ue.setAttribute(`aria-label`,`[${a}] ${o}`)},Je=null,Ye=null,Xe=null,Ze=null,Qe=null,$e=()=>{e.getState().portalModalProp!==null&&e.setState({portalModalProp:null})},et=e=>{if(Je&&Qe){if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),$e();else if(e.key===`Tab`){let t=Qe.querySelector(`.portal-modal`);if(!t)return;let n=Array.from(t.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`));if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey?a!==r&&t.contains(a)||(e.preventDefault(),i.focus()):a!==i&&t.contains(a)||(e.preventDefault(),r.focus())}}},tt=e=>{if(!Ze||!Je)return;let t=e.lang===`zh`;Je===`Prop_Pill_Box`?(Ze.textContent=e.pillTakenToday?t?`今日已服藥 ✓`:`Dose Taken Today ✓`:t?`標記今日已服藥`:`Mark Dose Taken`,Ze.setAttribute(`aria-pressed`,e.pillTakenToday?`true`:`false`)):Je===`Prop_Dumbbells`&&(Ze.textContent=e.workoutSessionLogged?t?`今日已記錄訓練 ✓`:`Workout Logged ✓`:t?`記錄今日訓練`:`Log Workout Session`,Ze.setAttribute(`aria-pressed`,e.workoutSessionLogged?`true`:`false`))},nt=n=>{if(!c||typeof document>`u`)return;let r=n.portalModalProp;if(!r){if(Je!==null){Je=null,Ye=null,Ze=null,Qe=null,c.classList.remove(`is-open`),c.textContent=``,window.removeEventListener(`keydown`,et,!0);let e=Xe;Xe=null,e&&e.isConnected&&e.focus()}return}if(Je===r&&Ye===n.lang){tt(n);return}Je===null&&(Xe=document.activeElement instanceof HTMLElement?document.activeElement:null,window.addEventListener(`keydown`,et,!0)),Je=r,Ye=n.lang,Ze=null;let i=me[r],a=pe[i.areaId],o=n.lang===`zh`;c.textContent=``,c.classList.add(`is-open`);let s=document.createElement(`div`);s.className=`portal-modal-backdrop`,s.addEventListener(`click`,e=>{e.target===s&&$e()}),Qe=s;let l=document.createElement(`div`);l.className=`portal-modal`,l.style.overflow=`hidden`,l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`portal-modal-title`),l.setAttribute(`aria-describedby`,`portal-modal-desc`);let u=document.createElement(`div`);u.style.maxHeight=`calc(min(86dvh, 640px) - 48px)`,u.style.overflowY=`auto`,u.style.overflowX=`hidden`,u.style.padding=`6px`,u.style.margin=`-6px`;let d=document.createElement(`header`);d.className=`portal-modal__header`;let f=document.createElement(`div`),p=document.createElement(`p`);p.className=`portal-modal__eyebrow`,p.textContent=o?`${a.labelZh} · ChillPark 應用入口`:`${a.labelEn} · ChillPark Ecosystem`;let m=document.createElement(`h2`);m.id=`portal-modal-title`,m.className=`portal-modal__title`,m.textContent=Ho(r,n.lang),f.append(p,m);let h=document.createElement(`button`);h.type=`button`,h.className=`portal-modal__close`,h.setAttribute(`aria-label`,o?`關閉視窗`:`Close portal`),h.innerHTML=vs,h.addEventListener(`click`,$e),d.append(f,h);let g=document.createElement(`p`);g.id=`portal-modal-desc`,g.className=`portal-modal__desc`,g.textContent=r===`Prop_Study_PC`?o?`透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。`:`Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.`:r===`Prop_Pill_Box`?o?`在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。`:`Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.`:r===`Prop_Dumbbells`?o?`在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。`:`Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.`:o?i.promptZh:i.promptEn;let _=document.createElement(`div`);_.className=`portal-app-grid`;for(let e of i.portals){let t=$o[e.id],n=document.createElement(`a`);n.className=`portal-app-card`,n.href=e.url;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.justifyContent=`space-between`,r.style.gap=`8px`;let i=document.createElement(`span`);i.className=`portal-app-card__name`,i.textContent=o?e.labelZh:e.labelEn,r.appendChild(i),r.insertAdjacentHTML(`beforeend`,ys);let a=document.createElement(`span`);a.className=`portal-app-card__meta`,a.style.lineHeight=`1.45`,a.textContent=o?t.descZh:t.descEn;let s=document.createElement(`span`);s.className=`portal-app-card__meta`,s.style.color=`var(--color-cyan-300)`,s.style.fontFamily=`var(--font-mono)`,s.textContent=o?t.badgeZh:t.badgeEn,n.append(r,a,s),_.appendChild(n)}let v=document.createElement(`div`);v.className=`portal-modal__actions`,(r===`Prop_Pill_Box`||r===`Prop_Dumbbells`)&&(Ze=document.createElement(`button`),Ze.type=`button`,Ze.className=`portal-modal__btn`,Ze.addEventListener(`click`,()=>{let n=e.getState();r===`Prop_Pill_Box`?t.onSetPropValue(`Prop_Pill_Box`,!n.pillTakenToday):t.onSetPropValue(`Prop_Dumbbells`,!n.workoutSessionLogged)}),v.appendChild(Ze),tt(n));let y=document.createElement(`button`);y.type=`button`,y.className=`portal-modal__btn`,y.textContent=o?`留於小屋`:`Stay in Cabin`,y.addEventListener(`click`,$e),v.appendChild(y);let b=i.portals[0];if(b){let e=document.createElement(`a`);e.className=`portal-modal__btn portal-modal__btn--primary`,e.href=b.url,e.textContent=o?`前往 ${b.labelZh}`:`Open ${b.labelEn}`,e.insertAdjacentHTML(`beforeend`,ys),v.appendChild(e)}u.append(d,g,_,v),l.appendChild(u),s.appendChild(l),c.appendChild(s),h.focus()},rt=()=>{let e=new Date;if(N){let t=is(e);N.textContent!==t&&(N.textContent=t)}let t=as(e);ee&&ee.textContent!==t&&(ee.textContent=t),Ae?.studyClockBadgeEl&&Ae.studyClockBadgeEl.textContent!==t&&(Ae.studyClockBadgeEl.textContent=t)},it=(e,t)=>{let n=ts(e),i=e.lang===`zh`;if(ne&&re&&ie&&(S!==n.cinemaTourActive||t)){S!==n.cinemaTourActive&&(re.innerHTML=n.cinemaTourActive?Rs:Ls,S=n.cinemaTourActive),ne.classList.toggle(`is-active`,n.cinemaTourActive),ne.setAttribute(`aria-pressed`,n.cinemaTourActive?`true`:`false`);let t=n.cinemaTourActive?Vs(r,`delight.stopTour`,e.lang,`停止巡遊`,`Stop Tour`):Vs(r,`delight.cinemaTour`,e.lang,`四季巡遊`,`Cinema Tour`),i=n.cinemaTourActive?Vs(r,`delight.stopTourTooltip`,e.lang,`停止四季巡遊 (T / Esc)`,`Stop Cinema Tour (T / Esc)`):Vs(r,`delight.cinemaTourTooltip`,e.lang,`啟動四季建築巡遊 (T)`,`Start 4-Season Cinema Tour (T)`);ie.textContent=t,ne.setAttribute(`aria-label`,i),ne.title=i}if(ae&&t){let t=Vs(r,`delight.postcardTooltip`,e.lang,`擷取純淨 3D 明信片 PNG`,`Capture clean 3D postcard PNG`);ae.setAttribute(`aria-label`,t),ae.title=t}let a=new Set(n.discoveredProps),o=`${e.lang}:${a.size}:${n.discoveredProps.join(`,`)}`;if(o!==C){C=o;let t=a.size,n=`${t} / ${Ko}`,s=es(Math.round(t/Ko*100),0,100);if(se&&(se.textContent=n),ce&&(ce.classList.toggle(`is-complete`,t>=Ko),ce.classList.toggle(`has-progress`,t>0)),oe){let t=`${Vs(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)} ${n}`;oe.setAttribute(`aria-label`,t),oe.title=t}ue&&(ue.textContent=Vs(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)),de&&(de.textContent=n),fe&&(fe.style.width=`${s}%`),q&&(q.textContent=Vs(r,`delight.discoveryHint`,e.lang,`點擊任何項目即可近距檢視`,`Select any prop to inspect up close`)),J&&J.setAttribute(`aria-label`,i?`關閉探索清單`:`Close discovery list`);for(let t of Xo){let n=he.get(t);n&&(n.textContent=Ws(t,e.lang,r));let i=Qo[t],o=0;for(let t of i){let n=a.has(t);n&&(o+=1);let r=_e.get(t);r&&(r.btn.classList.toggle(`is-discovered`,n),r.nameEl.textContent=Ho(t,e.lang))}let s=ge.get(t);s&&(s.textContent=`${o}/${i.length}`)}}},at=()=>{if(u)return;let t=e.getState(),n=t.lang===`zh`;if(typeof document<`u`){let e=document.documentElement;e.dataset.season!==t.season&&(e.dataset.season=t.season),e.dataset.time!==t.timeOfDay&&(e.dataset.time=t.timeOfDay),e.dataset.lang!==t.lang&&(e.dataset.lang=t.lang);let r=n?`zh-Hant-HK`:`en`;e.lang!==r&&(e.lang=r),document.body.classList.toggle(`has-open-card`,t.openCardAreaId!==null)}let i=Vr(t.weather.weatherCode,t.weather.isDay),a=t.weather.iconKey??i.iconKey;if(F&&a!==v&&(F.innerHTML=cs(a),v=a),I){let e=`${Math.round(t.weather.tempC)}°C`;I.textContent!==e&&(I.textContent=e)}if(L){let e=`${Math.round(t.weather.humidityPct)}%`;L.textContent!==e&&(L.textContent=e)}if(P){let e=`${n?t.weather.locationZh:t.weather.locationEn} · ${n?t.weather.conditionZh??i.labelZh:t.weather.conditionEn??i.labelEn} (${t.weather.source===`open-meteo`?n?`即時`:`Live`:n?`模擬`:`Ambient`})`;P.title!==e&&(P.title=e)}let s=t.lang!==y;for(let[e,n]of z){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),s&&(n.textContent=Us(e,t.lang,r))}if(B&&(b!==t.timeOfDay||s)){let e=t.timeOfDay===`day`;b!==t.timeOfDay&&(B.innerHTML=e?ps:ms,b=t.timeOfDay),B.classList.toggle(`is-active`,e),B.setAttribute(`aria-pressed`,e?`true`:`false`);let r=e?n?`切換為夜間模式`:`Switch to Night Mode`:n?`切換為日間模式`:`Switch to Day Mode`;B.setAttribute(`aria-label`,r),B.title=r}if(V&&(x!==t.audioEnabled||s)){x!==t.audioEnabled&&(V.innerHTML=t.audioEnabled?hs:gs,x=t.audioEnabled),V.classList.toggle(`is-active`,t.audioEnabled),V.setAttribute(`aria-pressed`,t.audioEnabled?`true`:`false`);let e=t.audioEnabled?n?`靜音四季氛圍音效`:`Mute Ambient Soundscape`:n?`開啟四季氛圍音效`:`Play Ambient Soundscape`;V.setAttribute(`aria-label`,e),V.title=e}if(s&&H&&U&&W){U.style.opacity=n?`1`:`0.45`,W.style.opacity=n?`0.45`:`1`;let e=n?`切換至英文 (EN)`:`Switch to Traditional Chinese (中)`;H.setAttribute(`aria-label`,e),H.title=e}if(s&&te){let e=n?`展開四季與房間控制`:`Toggle season & room controls`;te.setAttribute(`aria-label`,e),te.title=e}it(t,s);for(let[e,n]of Ce){let i=t.season===e;n.btn.classList.toggle(`is-active`,i),n.btn.setAttribute(`aria-pressed`,i?`true`:`false`),s&&(n.labelEl.textContent=Hs(e,t.lang,r))}if(we&&!p){let e=es(t.seasonValue,0,3.99).toFixed(2);we.value!==e&&(we.value=e),s&&we.setAttribute(`aria-label`,n?`連續四季過渡滑桿`:`Continuous 4-season transition slider`)}let c=t.openCardAreaId??t.activeAreaId,l=t.viewMode!==`interior`&&c===null;for(let[e,n]of X){let i=e===`exterior`?l:c===e;if(n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),s){let i=Ws(e,t.lang,r);n.textContent=Gs(e,t.lang,r),n.title=i,n.setAttribute(`aria-label`,i)}}if(Te){let e=t.viewMode===`interior`;Te.classList.toggle(`is-visible`,e),Te.setAttribute(`aria-hidden`,e?`false`:`true`),Te.style.pointerEvents=e?`auto`:`none`,s&&(Ee&&(Ee.textContent=n?`移動`:`Move`),De&&(De.textContent=n?`環視`:`Look`),Oe&&(Oe.textContent=n?`互動`:`Interact`),ke&&(ke.textContent=n?`返回`:`Exit`))}if(s&&(R?.setAttribute(`aria-label`,n?`視角模式`:`View Mode`),Se?.setAttribute(`aria-label`,n?`四季切換`:`Seasons`),Y?.setAttribute(`aria-label`,n?`快速跳轉房間`:`Cabin Areas`)),y=t.lang,o&&typeof document<`u`){let e=t.openCardAreaId;e?!Ae||Ae.areaId!==e?(Ae&&Ae.rootEl.remove(),Ae=Fe(e,t),o.appendChild(Ae.rootEl)):Le(Ae,t):Ae&&=(Ae.rootEl.remove(),null)}He(t),qe(t),nt(t)};typeof window<`u`&&(_=window.setInterval(rt,15e3));let ot=e.subscribe(at);return rt(),at(),{update:()=>{at()},dispose:()=>{u||(u=!0,ot(),_!==null&&typeof window<`u`&&(window.clearInterval(_),_=null),h!==null&&typeof window<`u`&&(window.clearTimeout(h),h=null),g!==null&&typeof window<`u`&&(window.clearTimeout(g),g=null),typeof document<`u`&&(document.removeEventListener(`pointerdown`,ye,!0),document.body.classList.remove(`has-open-card`,`has-prop-inspector`)),typeof window<`u`&&(window.removeEventListener(`keydown`,et,!0),window.removeEventListener(`keydown`,be,!0)),i&&(i.textContent=``),a&&(a.classList.remove(`is-open`),a.textContent=``),K&&=(K.remove(),null),A&&(A.remove(),A=null,j=null),Re&&=(Re.classList.remove(`is-open`),ze?Re.remove():Re.textContent=``,null),Te&&=(Te.remove(),null),o&&(o.textContent=``),s&&(s.textContent=``),c&&(c.classList.remove(`is-open`),c.textContent=``),Ae=null,Z=null,Je=null,Xe=null)}}}function Js(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return{hearthStage:r,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoCupReady:!!t.espressoCupReady,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:a,stringLightsOn:t.stringLightsOn??!0}}var Ys=`http://www.w3.org/2000/svg`,Xs=160,Zs=150,Qs=2.3,$s=`minimap-scoped-styles`,ec=0,tc={living:{zh:`客廳`,en:`LIV`,posXZ:[-2.75,-1.65],fontSize:8.8},study:{zh:`書房`,en:`STD`,posXZ:[2.15,-1.35],fontSize:8.6},wellness:{zh:`訓練`,en:`WLN`,posXZ:[1.95,1.38],fontSize:8},loft:{zh:`閣樓`,en:`LOFT`,posXZ:[2.45,-1.35],fontSize:8.6},deck:{zh:`露台`,en:`DECK`,posXZ:[.4,3.65],fontSize:8.4}},nc={zh:`天台`,en:`TER`,posXZ:[-2.9,-1.75],fontSize:7.8},rc=[`living`,`study`,`wellness`,`deck`],ic=[`living`,`study`,`wellness`,`loft`,`deck`];function ac(e,t){let[n,r]=xe(e,t);return[oc(n*Xs),oc(r*Zs)]}function oc(e){return Math.round(e*100)/100}function sc(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function cc(e){return e.map(([e,t])=>{let[n,r]=ac(e,t);return`${n},${r}`}).join(` `)}function lc(e,t){let[n,r]=ac(e[0],e[2]),[i,a]=ac(t[0],t[2]);return{x:String(Math.min(n,i)),y:String(Math.min(r,a)),width:String(oc(Math.abs(i-n))),height:String(oc(Math.abs(a-r)))}}function $(e,t){let n=document.createElementNS(Ys,e);if(t)for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n}function uc(){if(ec+=1,typeof document>`u`||document.getElementById($s))return;let e=document.createElement(`style`);e.id=$s,e.textContent=`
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

.minimap-hearth-halo.is-embers {
  opacity: 0.56;
  animation: minimapHearthPulse 3.4s ease-in-out infinite;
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

.minimap-hearth-dot.is-embers {
  fill: #ea580c;
  stroke: rgba(253, 230, 138, 0.65);
  stroke-width: 0.55;
}

.minimap-pendant-halo,
.minimap-espresso-halo {
  fill: url(#minimap-bollard-glow);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-pendant-halo.is-on {
  opacity: 0.88;
}

.minimap-espresso-halo.is-ready {
  opacity: 0.72;
}

.minimap-espresso-halo.is-brewing {
  opacity: 0.96;
  animation: minimapHearthPulse 1.4s ease-in-out infinite;
}

.minimap-pendant-dot,
.minimap-espresso-dot {
  fill: rgba(148, 163, 184, 0.26);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-pendant-dot.is-on {
  fill: var(--color-amber-200);
  stroke: rgba(255, 251, 235, 0.75);
  stroke-width: 0.45;
}

.minimap-espresso-dot.is-ready {
  fill: #f59e0b;
}

.minimap-espresso-dot.is-brewing {
  fill: #fde68a;
  stroke: #f59e0b;
  stroke-width: 0.55;
}

.minimap-clock-dot {
  fill: rgba(251, 191, 36, 0.68);
  pointer-events: none;
}

.minimap-mirror-halo {
  fill: none;
  stroke: transparent;
  stroke-width: 4.2;
  stroke-linecap: round;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity var(--duration-fast) var(--ease-glass),
    stroke var(--duration-fast) var(--ease-glass);
}

.minimap-mirror-halo.is-warm {
  stroke: rgba(251, 191, 36, 0.42);
  opacity: 1;
}

.minimap-mirror-halo.is-daylight {
  stroke: rgba(125, 211, 252, 0.46);
  opacity: 1;
}

.minimap-mirror-bar {
  stroke: rgba(148, 163, 184, 0.32);
  stroke-width: 1.5;
  stroke-linecap: round;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-mirror-bar.is-warm {
  stroke: #fde68a;
}

.minimap-mirror-bar.is-daylight {
  stroke: #bae6fd;
}

.minimap-string-arc {
  fill: none;
  stroke: rgba(148, 163, 184, 0.16);
  stroke-width: 0.75;
  stroke-dasharray: 1.8 1.8;
  pointer-events: none;
  transition: stroke var(--duration-base) var(--ease-glass);
}

.minimap-string-arc.is-on {
  stroke: rgba(251, 191, 36, 0.56);
}

.minimap-string-bulb {
  fill: rgba(148, 163, 184, 0.26);
  pointer-events: none;
  transition: fill var(--duration-base) var(--ease-glass);
}

.minimap-string-bulb.is-on {
  fill: #fde68a;
}

.minimap-tub-halo {
  fill: url(#minimap-cyan-glow);
  opacity: 0;
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity var(--duration-base) var(--ease-glass);
}

.minimap-tub-halo.is-on {
  opacity: 0.92;
  animation: minimapHearthPulse 2.8s ease-in-out infinite;
}

.minimap-tub-ring {
  fill: rgba(120, 82, 48, 0.45);
  stroke: rgba(217, 160, 102, 0.52);
  stroke-width: 1;
  pointer-events: none;
  transition: stroke var(--duration-fast) var(--ease-glass);
}

.minimap-tub-ring.is-on {
  stroke: rgba(251, 191, 36, 0.85);
}

.minimap-tub-water {
  fill: rgba(100, 116, 139, 0.35);
  pointer-events: none;
  transition: fill var(--duration-fast) var(--ease-glass);
}

.minimap-tub-water.is-on {
  fill: rgba(94, 234, 212, 0.85);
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
.minimap-shell[data-reduced-motion="true"] .minimap-hearth-halo.is-embers,
.minimap-shell[data-reduced-motion="true"] .minimap-espresso-halo.is-brewing,
.minimap-shell[data-reduced-motion="true"] .minimap-tub-halo.is-on,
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
  .minimap-hearth-halo.is-embers,
  .minimap-espresso-halo.is-brewing,
  .minimap-tub-halo.is-on,
  .minimap-player-pulse {
    animation: none !important;
  }
}
`,document.head.appendChild(e)}function dc(){ec=Math.max(0,ec-1),ec===0&&typeof document<`u`&&document.getElementById($s)?.remove()}function fc(e){return e===`zh`?`平面雷達`:`RADAR`}function pc(e,t){let n=pe[e];return t===`zh`?`前往 ${n.labelZh}（${n.labelEn}）`:`Jump to ${n.labelEn}`}function mc(e){let t=pe[e];return`${t.labelEn} · ${t.labelZh}`}function hc(e,t){return t===`zh`?e===0?`切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）`:`切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）`:e===0?`Switch floorplan level (current: GF, activate for L2 Loft)`:`Switch floorplan level (current: L2 Loft, activate for GF)`}function gc(e,t,n){let r=t===0?`GF`:`L2`;return n===`zh`?e?`收合平面雷達 (${r})`:`展開平面雷達 (${r})`:e?`Collapse cabin radar (${r})`:`Open cabin radar (${r})`}function _c(e,t){if(typeof document>`u`)return{update(){},dispose(){}};let n=document.getElementById(`minimap-root`);if(!n)return{update(){},dispose(){}};uc(),n.innerHTML=``;let r=e.getState(),i=document.createElement(`div`);i.className=`minimap-shell`,i.setAttribute(`data-level`,`0`),i.setAttribute(`data-mode`,r.viewMode),i.setAttribute(`data-reduced-motion`,String(r.reducedMotion));let a=document.createElement(`div`);a.className=`minimap-box hud-glass`,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,r.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`);let o=document.createElement(`div`);o.className=`minimap-header`;let s=document.createElement(`span`);s.className=`minimap-title`,s.textContent=fc(r.lang);let c=document.createElement(`div`);c.className=`minimap-header__actions`;let l=document.createElement(`button`);l.type=`button`,l.className=`minimap-level-badge`,l.setAttribute(`aria-pressed`,`false`);let u=document.createElement(`span`);u.className=`minimap-level-opt is-current`,u.textContent=`GF`;let d=document.createElement(`span`);d.className=`minimap-level-sep`,d.setAttribute(`aria-hidden`,`true`),d.textContent=`/`;let f=document.createElement(`span`);f.className=`minimap-level-opt`,f.textContent=`L2`,l.append(u,d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`minimap-collapse-btn`,p.textContent=`×`,c.append(l,p),o.append(s,c);let m=document.createElement(`button`);m.type=`button`,m.className=`minimap-mobile-toggle hud-glass`,m.setAttribute(`aria-expanded`,`false`);let h=$(`svg`,{viewBox:`0 0 16 16`,width:14,height:14,fill:`none`,"aria-hidden":`true`});h.append($(`circle`,{cx:8,cy:8,r:6,stroke:`currentColor`,"stroke-width":1.25,opacity:.72}),$(`circle`,{cx:8,cy:8,r:2.8,stroke:`currentColor`,"stroke-width":1,opacity:.45}),$(`path`,{d:`M8 8L12.4 4.4`,stroke:`#2dd4bf`,"stroke-width":1.4,"stroke-linecap":`round`}));let g=document.createElement(`span`);g.className=`minimap-mobile-toggle__dot`,g.setAttribute(`aria-hidden`,`true`);let _=document.createElement(`span`);_.textContent=`GF`,m.append(h,g,_);let v=$(`svg`,{class:`minimap-svg`,viewBox:`-4 -4 168 158`,preserveAspectRatio:`xMidYMid meet`,role:`img`,"aria-label":r.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`}),y=$(`defs`),b=$(`linearGradient`,{id:`minimap-fov-amber`,x1:0,y1:0,x2:0,y2:26,gradientUnits:`userSpaceOnUse`});b.append($(`stop`,{offset:`0%`,"stop-color":`#fbbf24`,"stop-opacity":.5}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":.02}));let x=$(`linearGradient`,{id:`minimap-fov-cyan`,x1:0,y1:0,x2:0,y2:24,gradientUnits:`userSpaceOnUse`});x.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":.36}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":.02}));let S=$(`radialGradient`,{id:`minimap-ember-glow`,cx:`50%`,cy:`50%`,r:`50%`});S.append($(`stop`,{offset:`0%`,"stop-color":`#fffbeb`,"stop-opacity":1}),$(`stop`,{offset:`38%`,"stop-color":`#f59e0b`,"stop-opacity":.72}),$(`stop`,{offset:`100%`,"stop-color":`#f97316`,"stop-opacity":0}));let C=$(`radialGradient`,{id:`minimap-bollard-glow`,cx:`50%`,cy:`50%`,r:`50%`});C.append($(`stop`,{offset:`0%`,"stop-color":`#fde68a`,"stop-opacity":.78}),$(`stop`,{offset:`45%`,"stop-color":`#f59e0b`,"stop-opacity":.25}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":0}));let w=$(`radialGradient`,{id:`minimap-cyan-glow`,cx:`50%`,cy:`50%`,r:`50%`});w.append($(`stop`,{offset:`0%`,"stop-color":`#5eead4`,"stop-opacity":.85}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0}));let T=$(`radialGradient`,{id:`minimap-radar-wash`,cx:`50%`,cy:`50%`,r:`54%`});T.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":1}),$(`stop`,{offset:`62%`,"stop-color":`#2dd4bf`,"stop-opacity":.34}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0})),y.append(b,x,S,C,w,T),v.appendChild(y);let E=$(`g`,{class:`minimap-site-layer`}),D=be.minimap,O=be.architecture;E.appendChild($(`polygon`,{class:`minimap-plinth`,points:cc(D.plinthPolygon)})),E.appendChild($(`circle`,{cx:Xs/2,cy:Zs/2,r:oc(Math.max(Xs,Zs)*.56),fill:`url(#minimap-radar-wash)`,opacity:.05,"pointer-events":`none`}));for(let e of[-4,0,4]){let[t]=ac(e,0);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:t,y1:0,x2:t,y2:Zs}))}for(let e of[-4,0,4]){let[,t]=ac(0,e);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:0,y1:t,x2:Xs,y2:t}))}let k=$(`text`,{class:`minimap-compass`,x:Xs/2,y:8});k.textContent=`N`,E.appendChild(k);for(let e of O.trees){let[t,n]=ac(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:oc(e.crownRadius*5.2)}))}for(let e of O.shrubs){let[t,n]=ac(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:oc(e.radius*5.5)}))}let A=[];for(let e of O.gardenBollards){let[t,n]=ac(e.position[0],e.position[2]),r=$(`circle`,{class:`minimap-bollard-ring`,cx:t,cy:n,r:6.2}),i=$(`circle`,{class:`minimap-bollard-dot`,cx:t,cy:n,r:1.4});E.append(r,i),A.push({ring:r,dot:i})}v.appendChild(E);let j={},M={},N=[],P=(e,n,i)=>{if(e.setAttribute(`data-area`,n),i){e.setAttribute(`tabindex`,`0`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,pc(n,r.lang));let t=$(`title`);t.textContent=mc(n),e.appendChild(t)}let a=e=>{e.stopPropagation()},o=e=>{e.stopPropagation(),t(n,!0)},s=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),t(n,!0))};e.addEventListener(`pointerdown`,a),e.addEventListener(`click`,o),i&&e.addEventListener(`keydown`,s),N.push(()=>{e.removeEventListener(`pointerdown`,a),e.removeEventListener(`click`,o),i&&e.removeEventListener(`keydown`,s)})},F=$(`g`,{class:`minimap-level-layer`,"data-level":`0`}),I=$(`polygon`,{class:`minimap-room`,points:cc(D.roomPolygons.deck.polygon)});P(I,`deck`,!0),j.deck=I,F.appendChild(I);let L=$(`polygon`,{class:`minimap-steps`,points:cc(D.roomPolygons.deck.stepsPolygon)});P(L,`deck`,!1),F.appendChild(L);for(let e of O.floors.frontStoneSteps){if(e.id===`step_apron`)continue;let[t,n]=ac(e.box.min[0],e.box.max[2]),[r]=ac(e.box.max[0],e.box.max[2]);F.appendChild($(`line`,{x1:t,y1:n,x2:r,y2:n,stroke:`rgba(255, 255, 255, 0.16)`,"stroke-width":.65,"pointer-events":`none`}))}let ee=lc(O.floors.groundCabin.box.min,O.floors.groundCabin.box.max);F.appendChild($(`rect`,{class:`minimap-footprint-bg`,...ee}));let R=$(`polygon`,{class:`minimap-room`,points:cc(D.roomPolygons.living.polygon)});P(R,`living`,!0),j.living=R;let z=$(`polygon`,{class:`minimap-room`,points:cc(D.roomPolygons.study.polygon)});P(z,`study`,!0),j.study=z;let B=$(`polygon`,{class:`minimap-room`,points:cc(D.roomPolygons.wellness.polygon)});P(B,`wellness`,!0),j.wellness=B,F.append(R,z,B);for(let e of O.furnitureFootprints)e.areaId!==`loft`&&F.appendChild($(`rect`,{class:`minimap-furniture`,...lc(e.min,e.max),rx:.7}));F.appendChild($(`rect`,{class:`minimap-footprint`,...ee})),F.appendChild($(`rect`,{...lc(O.chimney.hearthBaseBox.min,O.chimney.hearthBaseBox.max),fill:`rgba(30, 34, 44, 0.9)`,stroke:`rgba(255, 255, 255, 0.25)`,"stroke-width":.7,"pointer-events":`none`})),F.appendChild($(`polygon`,{class:`minimap-stair-outline`,points:cc(D.stairPolygon)}));for(let e of O.stairs.treads)if(e.leg===1){let[t,n]=ac(e.min[0],e.min[2]),[,r]=ac(e.min[0],e.max[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:t,y2:r}))}else{let[t,n]=ac(e.min[0],e.min[2]),[r]=ac(e.max[0],e.min[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:r,y2:n}))}let[V,H]=ac(-.12,.6),[,U]=ac(-.12,-1.25);F.appendChild($(`path`,{class:`minimap-stair-arrow`,d:`M${V} ${H} L${V} ${U} M${oc(V-2.3)} ${oc(U+2.6)} L${V} ${U} L${oc(V+2.3)} ${oc(U+2.6)}`})),F.appendChild($(`polygon`,{class:`minimap-loft-hint`,points:cc(D.roomPolygons.loft.polygon)}));let W=null,te=null;for(let e of D.doorwaySegments){if(e.floorLevel!==0)continue;let[t,n]=ac(e.start[0],e.start[1]),[r,i]=ac(e.end[0],e.end[1]);F.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i}));let a=$(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id});F.appendChild(a),e.id===`Door_Front_Entry`&&(W=a),e.id===`Door_Patio_Sliding`&&(te=a)}for(let e of rc){let t=tc[e],[n,i]=ac(t.posXZ[0],t.posXZ[1]),a=$(`text`,{class:`minimap-room-code`,x:n,y:i,"font-size":t.fontSize});a.textContent=r.lang===`zh`?t.zh:t.en,M[e]=a,F.appendChild(a)}let G=$(`g`,{class:`minimap-pip-group`}),K=me.Prop_Fireplace.position,[ne,re]=ac(K[0],K[2]),ie=$(`circle`,{class:`minimap-hearth-halo`,cx:ne,cy:re,r:6.5}),ae=$(`circle`,{class:`minimap-hearth-dot`,cx:ne,cy:re,r:2.1}),oe=me.Prop_Vinyl_Player.position,[se,ce]=ac(oe[0],oe[2]),le=$(`circle`,{class:`minimap-lamp-dot`,cx:se,cy:ce,r:1.5}),ue=me.Prop_Atrium_Pendant.position,[de,q]=ac(ue[0],ue[2]),fe=$(`circle`,{class:`minimap-pendant-halo`,cx:de,cy:q,r:5.8}),pe=$(`circle`,{class:`minimap-pendant-dot`,cx:de,cy:q,r:1.65}),J=me.Prop_Espresso_Bar.position,[he,ge]=ac(J[0],J[2]),_e=$(`circle`,{class:`minimap-espresso-halo`,cx:he,cy:ge,r:4.8}),ve=$(`circle`,{class:`minimap-espresso-dot`,cx:he,cy:ge,r:1.55}),ye=me.Prop_Study_PC.position,[Se,Ce]=ac(ye[0],ye[2]),we=$(`circle`,{class:`minimap-hub-halo`,cx:Se,cy:Ce,r:4.8}),Y=$(`circle`,{class:`minimap-hub-dot`,cx:Se,cy:Ce,r:1.8}),X=me.Prop_Desk_Lamp.position,[Te,Ee]=ac(X[0],X[2]),De=$(`circle`,{class:`minimap-lamp-dot`,cx:Te,cy:Ee,r:1.5}),Oe=me.Prop_Wall_Clock.position,[ke,Ae]=ac(Oe[0],Oe[2]),je=$(`circle`,{class:`minimap-clock-dot`,cx:ke,cy:Ae,r:1.2}),[Me,Ne]=ac(3.55,1.35),Pe=$(`circle`,{class:`minimap-hub-halo`,cx:Me,cy:Ne,r:4.6}),Fe=$(`circle`,{class:`minimap-hub-dot`,cx:Me,cy:Ne,r:1.75}),Ie=me.Prop_Wellness_Mirror.position,[Le,Re]=ac(Ie[0]-.55,Ie[2]+.08),[ze]=ac(Ie[0]+.55,Ie[2]+.08),Z=$(`line`,{class:`minimap-mirror-halo`,x1:Le,y1:Re,x2:ze,y2:Re}),Be=$(`line`,{class:`minimap-mirror-bar`,x1:Le,y1:Re,x2:ze,y2:Re}),Ve=me.Prop_Weather_Station.position,[He,Ue]=ac(Ve[0],Ve[2]),We=$(`circle`,{class:`minimap-hub-dot`,cx:He,cy:Ue,r:1.6}),Ge=[[-4.3,2.55],[-2.4,2.68],[-.4,2.72],[1.6,2.68],[3.6,2.62],[5.05,3.15],[5.15,4.35]],Ke=$(`polyline`,{class:`minimap-string-arc`,points:cc(Ge)}),qe=[];for(let[e,t]of Ge){let[n,r]=ac(e,t),i=$(`circle`,{class:`minimap-string-bulb`,cx:n,cy:r,r:1.15});qe.push(i)}G.append(ie,ae,le,fe,pe,_e,ve,we,Y,De,je,Z,Be,Pe,Fe,We,Ke,...qe),F.appendChild(G);let Je=$(`g`,{class:`minimap-level-layer is-hidden`,"data-level":`1`}),Ye=$(`polygon`,{class:`minimap-terrace`,points:cc(D.roomPolygons.loft.terracePolygon)});P(Ye,`loft`,!1),Je.appendChild(Ye),Je.appendChild($(`rect`,{class:`minimap-furniture`,...lc(O.floors.upperRoofTerrace.planterBox.min,O.floors.upperRoofTerrace.planterBox.max)}));let Xe=$(`polygon`,{class:`minimap-room`,points:cc(D.roomPolygons.loft.polygon)});P(Xe,`loft`,!0),j.loft=Xe,Je.appendChild(Xe);for(let e of O.furnitureFootprints)e.areaId===`loft`&&Je.appendChild($(`rect`,{class:`minimap-furniture`,...lc(e.min,e.max),rx:.7}));Je.appendChild($(`rect`,{...lc(O.floors.loftMezzanine.stairwellCutout.min,O.floors.loftMezzanine.stairwellCutout.max),fill:`rgba(7, 8, 11, 0.72)`,stroke:`rgba(94, 234, 212, 0.42)`,"stroke-width":.8,"stroke-dasharray":`2 1.6`,"pointer-events":`none`}));for(let e of D.doorwaySegments){if(e.floorLevel!==1)continue;let[t,n]=ac(e.start[0],e.start[1]),[r,i]=ac(e.end[0],e.end[1]);Je.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i})),Je.appendChild($(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id}))}let[Ze,Qe]=ac(nc.posXZ[0],nc.posXZ[1]),$e=$(`text`,{class:`minimap-room-code`,x:Ze,y:Qe,"font-size":nc.fontSize});$e.textContent=r.lang===`zh`?nc.zh:nc.en,Je.appendChild($e);let et=tc.loft,[tt,nt]=ac(et.posXZ[0],et.posXZ[1]),rt=$(`text`,{class:`minimap-room-code`,x:tt,y:nt,"font-size":et.fontSize});rt.textContent=r.lang===`zh`?et.zh:et.en,M.loft=rt,Je.appendChild(rt);let it=$(`g`,{class:`minimap-pip-group`}),at=me.Prop_Pill_Box.position,[ot,st]=ac(at[0],at[2]),ct=$(`circle`,{class:`minimap-hub-halo`,cx:ot,cy:st,r:4.8}),lt=$(`circle`,{class:`minimap-hub-dot`,cx:ot,cy:st,r:1.8}),ut=me.Prop_Bedside_Lamp.position,[dt,ft]=ac(ut[0],ut[2]),pt=$(`circle`,{class:`minimap-lamp-dot`,cx:dt,cy:ft,r:1.6}),mt=me.Prop_Terrace_Tub.position,[ht,gt]=ac(mt[0],mt[2]),_t=$(`circle`,{class:`minimap-tub-halo`,cx:ht,cy:gt,r:7.4}),vt=$(`circle`,{class:`minimap-tub-ring`,cx:ht,cy:gt,r:3.6}),yt=$(`circle`,{class:`minimap-tub-water`,cx:ht,cy:gt,r:2.3});it.append(ct,lt,pt,_t,vt,yt),Je.appendChild(it);let bt=$(`g`,{class:`minimap-player-group is-overview`}),xt=$(`path`,{class:`minimap-player-cone`,d:`M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z`}),St=$(`circle`,{class:`minimap-player-pulse`,cx:0,cy:0,r:6}),Ct=$(`circle`,{class:`minimap-player-dot`,cx:0,cy:0,r:3.3}),wt=$(`polygon`,{class:`minimap-player-arrow`,points:`0,5.6 -2,2.4 2,2.4`});bt.append(xt,St,Ct,wt),v.append(F,Je,bt),a.append(o,v),i.append(a,m),n.appendChild(i);let Tt=+(r.playerPos[1]>=Qs||r.activeAreaId===`loft`||r.openCardAreaId===`loft`),Et=!1,Dt=r.playerPos[1]>=Qs,Ot=r.openCardAreaId??r.activeAreaId,kt=r.viewMode,At=``,jt=``,Mt=null,Nt=null,Pt=``,Ft=``,It=(e,t)=>{let[n,r]=xe(e.playerPos[0],e.playerPos[2]),i=`translate(${Math.round(sc(n,.02,.98)*Xs*10)/10} ${Math.round(sc(r,.02,.98)*Zs*10)/10}) rotate(${Number.isFinite(e.playerYaw)?Math.round(-e.playerYaw*180/Math.PI*10)/10:0})`;i!==At&&(At=i,bt.setAttribute(`transform`,i));let a=+(e.playerPos[1]>=Qs),o=e.viewMode!==`interior`,s=!o&&a!==t,c=`${+!!o}:${+!!s}`;c!==jt&&(jt=c,bt.classList.toggle(`is-overview`,o),bt.classList.toggle(`is-other-floor`,s))},Lt=(e,t)=>{i.setAttribute(`data-level`,String(e)),l.setAttribute(`aria-pressed`,String(e===1)),l.setAttribute(`aria-label`,hc(e,t)),u.classList.toggle(`is-current`,e===0),f.classList.toggle(`is-current`,e===1),_.textContent=e===0?`GF`:`L2`,e===0?(F.classList.remove(`is-underlay`),Je.classList.add(`is-hidden`),j.loft.setAttribute(`tabindex`,`-1`),j.study.setAttribute(`tabindex`,`0`)):(F.classList.add(`is-underlay`),Je.classList.remove(`is-hidden`),j.loft.setAttribute(`tabindex`,`0`),j.study.setAttribute(`tabindex`,`-1`))},Rt=()=>{let t=e.getState(),n=t.playerPos[1]>=Qs;n!==Dt&&(Dt=n,Tt=+!!n);let r=t.openCardAreaId??t.activeAreaId;if(r!==Ot&&(Ot=r,r===`loft`?Tt=1:r!==null&&!n&&(Tt=0)),t.viewMode!==kt&&(kt=t.viewMode,i.setAttribute(`data-mode`,t.viewMode),t.viewMode===`interior`&&(Tt=n||r===`loft`?1:0)),It(t,Tt),t.lang!==Mt||Tt!==Nt){Mt=t.lang,Nt=Tt,s.textContent=fc(t.lang),a.setAttribute(`aria-label`,t.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`),v.setAttribute(`aria-label`,t.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`),p.setAttribute(`aria-label`,t.lang===`zh`?`收合平面雷達`:`Collapse floorplan radar`);for(let e of ic){let n=tc[e];M[e].textContent=t.lang===`zh`?n.zh:n.en,j[e].setAttribute(`aria-label`,pc(e,t.lang))}$e.textContent=t.lang===`zh`?nc.zh:nc.en,Ye.setAttribute(`aria-label`,pc(`loft`,t.lang)),L.setAttribute(`aria-label`,pc(`deck`,t.lang)),Lt(Tt,t.lang)}let o=`${+!!Et}:${Tt}:${t.lang}`;o!==Ft&&(Ft=o,i.classList.toggle(`is-mobile-expanded`,Et),m.setAttribute(`aria-expanded`,String(Et)),m.setAttribute(`aria-label`,gc(Et,Tt,t.lang)));let c=t.openCardAreaId??t.activeAreaId,l=Js(t),u=[c??``,+!!t.areas.living.lightOn,+!!t.areas.study.lightOn,+!!t.areas.wellness.lightOn,+!!t.areas.loft.lightOn,+!!t.areas.deck.lightOn,+!!t.fireplaceOn,l.hearthStage,+!!t.vinylPlaying,+!!l.atriumPendantOn,+!!l.espressoBrewing,+!!l.espressoCupReady,+!!t.deskLampOn,+!!t.bedsideLampOn,+!!l.terraceTubOn,l.wellnessMirrorMode,+!!t.gardenLightsOn,+!!l.stringLightsOn,+!!t.frontDoorOpen,+!!t.patioDoorOpen,+!!t.workoutSessionLogged,+!!t.pillTakenToday,t.portalModalProp??``,+!!t.reducedMotion].join(`|`);if(u!==Pt){Pt=u,i.setAttribute(`data-reduced-motion`,String(t.reducedMotion));for(let e of ic){let n=c===e,r=t.areas[e].lightOn||e===`living`&&(l.atriumPendantOn||l.hearthStage>0)||e===`wellness`&&l.wellnessMirrorMode>0||e===`deck`&&l.stringLightsOn||e===`loft`&&l.terraceTubOn,i=j[e];i.classList.toggle(`is-active`,n),i.classList.toggle(`is-lit`,r),M[e].classList.toggle(`is-highlighted`,n||r)}L.classList.toggle(`is-lit`,t.gardenLightsOn||l.stringLightsOn),Ye.classList.toggle(`is-lit`,t.areas.loft.lightOn||l.terraceTubOn),Ye.classList.toggle(`is-active`,c===`loft`),$e.classList.toggle(`is-highlighted`,c===`loft`||t.areas.loft.lightOn||l.terraceTubOn),ie.classList.toggle(`is-on`,l.hearthStage===2),ie.classList.toggle(`is-embers`,l.hearthStage===1),ae.classList.toggle(`is-on`,l.hearthStage===2),ae.classList.toggle(`is-embers`,l.hearthStage===1),le.classList.toggle(`is-on`,t.vinylPlaying),fe.classList.toggle(`is-on`,l.atriumPendantOn),pe.classList.toggle(`is-on`,l.atriumPendantOn),_e.classList.toggle(`is-brewing`,l.espressoBrewing),_e.classList.toggle(`is-ready`,!l.espressoBrewing&&l.espressoCupReady),ve.classList.toggle(`is-brewing`,l.espressoBrewing),ve.classList.toggle(`is-ready`,!l.espressoBrewing&&l.espressoCupReady),De.classList.toggle(`is-on`,t.deskLampOn),we.classList.toggle(`is-boosted`,t.portalModalProp===`Prop_Study_PC`||c===`study`),Z.classList.toggle(`is-warm`,l.wellnessMirrorMode===1),Z.classList.toggle(`is-daylight`,l.wellnessMirrorMode===2),Be.classList.toggle(`is-warm`,l.wellnessMirrorMode===1),Be.classList.toggle(`is-daylight`,l.wellnessMirrorMode===2),Pe.classList.toggle(`is-boosted`,t.workoutSessionLogged||l.wellnessMirrorMode>0||t.portalModalProp===`Prop_Dumbbells`||c===`wellness`),pt.classList.toggle(`is-on`,t.bedsideLampOn),_t.classList.toggle(`is-on`,l.terraceTubOn),vt.classList.toggle(`is-on`,l.terraceTubOn),yt.classList.toggle(`is-on`,l.terraceTubOn),ct.classList.toggle(`is-boosted`,t.pillTakenToday||t.portalModalProp===`Prop_Pill_Box`||c===`loft`);for(let{ring:e,dot:n}of A)e.classList.toggle(`is-on`,t.gardenLightsOn),n.classList.toggle(`is-on`,t.gardenLightsOn);Ke.classList.toggle(`is-on`,l.stringLightsOn);for(let e of qe)e.classList.toggle(`is-on`,l.stringLightsOn);W?.classList.toggle(`is-open`,t.frontDoorOpen),te?.classList.toggle(`is-open`,t.patioDoorOpen)}},zt=e=>{e.stopPropagation(),Tt=+(Tt===0),Nt=null,Rt()},Bt=e=>{e.stopPropagation()};l.addEventListener(`pointerdown`,Bt),l.addEventListener(`click`,zt),N.push(()=>{l.removeEventListener(`pointerdown`,Bt),l.removeEventListener(`click`,zt)});let Vt=e=>{e.stopPropagation(),Et=!Et,Rt()},Ht=e=>{e.stopPropagation(),Et=!1,Rt()},Ut=e=>{e.stopPropagation()};m.addEventListener(`pointerdown`,Ut),m.addEventListener(`click`,Vt),p.addEventListener(`pointerdown`,Ut),p.addEventListener(`click`,Ht),N.push(()=>{m.removeEventListener(`pointerdown`,Ut),m.removeEventListener(`click`,Vt),p.removeEventListener(`pointerdown`,Ut),p.removeEventListener(`click`,Ht)});let Wt=e.subscribe(()=>{Rt()});return Rt(),{update(){Rt()},dispose(){Wt();for(let e of N)e();n.innerHTML=``,dc()}}}var vc={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},yc=[`isometric`,`cutaway`,`interior`],bc=60,xc=38,Sc=768,Cc=.05,wc=250,Tc=20,Ec=18,Dc=90;function Oc(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function kc(e,t=typeof window<`u`?window.devicePixelRatio:1){return Math.max(1,Math.min(Number.isFinite(t)&&t>0?t:1,e?1.5:2))}function Ac(e){let t=[Math.round(e*100)/100];for(let e of[1.25,1])t[t.length-1]-e>=.05&&t.push(e);return t[t.length-1]>1&&t.push(1),t}function jc(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function Mc(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Nc(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function Pc(e,t){let{preloader:n,progressBar:r,statusEl:i}=Mc(),a=Oc(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function Fc(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=Mc();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Nc(!0)}function Ic(e,t){if(typeof document>`u`)return;let n=t??jc(),{preloader:r,fallbackCopy:i}=Mc(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=Q(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Nc(!1)}function Lc(e=!0){if(typeof document>`u`)return;let{preloader:t}=Mc(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Nc(!0)}function Rc(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function zc(e){let{store:t,mobileBreakpointPx:n=Sc,fpsThreshold:r=xc,enablePostBypassFallback:i=!0}=e,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},x=b(),S=Ac(kc(x)),C=0,w=S[0],T=!1,E=new Float64Array(bc),D=0,O=0,k=0,A=Tc,j=0,M=(e=Ec)=>{E.fill(0),D=0,O=0,k=0,A=e},N=()=>O===0||k<=0?60:O*1e3/k,P=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=b(),i=kc(r);(r!==x||Math.abs(i-S[0])>.02)&&(x=r,S=Ac(i),C=Math.min(C,S.length-1),w=S[C],c?.setQuality(x)),o&&(o.setPixelRatio(w),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,w)},F=e=>{A>0?--A:e>wc||(O===bc?k-=E[D]:O+=1,E[D]=e,k+=e,D=(D+1)%bc,j>0?--j:O<bc||N()>=r||(C<S.length-1?(C+=1,w=S[C],P(),M(Ec),j=Dc):i&&s&&!s.isBypassed()&&(s.setBypass(!0),c?.setQuality(!0),M(Ec),j=Dc)))},I=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},L=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),ee=e=>{if(_=null,!L())return;let t=v===null?1e3/60:Math.max(.1,e-v);v=e;let n=Math.min(t/1e3,Cc);y+=n,F(t),l?.(n,y),L()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(ee))},R=()=>{L()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(ee))},z=null,B=n=>{n.preventDefault(),m=!0,I();let r=t.getState().lang;Ic(Q(`fallback.webglContextLost`,r),r),e.onContextLost?.()},V=()=>{m=!1,Lc(h),M(Ec),P(),e.onContextRestored?.(),R()},H=e=>{z!==e&&(z&&(z.removeEventListener(`webglcontextlost`,B),z.removeEventListener(`webglcontextrestored`,V)),z=e,z&&(z.addEventListener(`webglcontextlost`,B,!1),z.addEventListener(`webglcontextrestored`,V,!1),z.hasAttribute(`tabindex`)||z.setAttribute(`tabindex`,`-1`)))};H(a);let U=()=>{typeof document<`u`&&(document.hidden?I():(v=null,M(Ec),R()))},W=()=>{I()},te=()=>{v=null,M(Ec),R()},G=()=>{d||T||(T=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{T=!1,P()}):(T=!1,P()))},K=null;typeof ResizeObserver==`function`&&a&&(K=new ResizeObserver(G),K.observe(a));let ne=null,re=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{ne=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==ne.matches&&t.setState({reducedMotion:ne.matches}),typeof ne.addEventListener==`function`?ne.addEventListener(`change`,re):typeof ne.addListener==`function`&&ne.addListener(re)}catch{ne=null}let ie=typeof document<`u`?document.getElementById(`skip-links-nav`):null,ae=ie?.querySelector(`.skip-links-nav__title`)??null,oe=ie?.querySelector(`.skip-links-nav__list`)??null,se=null,ce=null,le=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},ue=e=>{if(!ie)return;let t=e??!ie.classList.contains(`is-open`);ie.classList.toggle(`is-open`,t),t&&ie.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},de=e=>{e.preventDefault(),ie?.classList.remove(`is-open`),le()};if(oe){let e=oe.querySelector(`[data-skip-to-3d]`);e?ce=e:typeof document<`u`&&(se=document.createElement(`li`),ce=document.createElement(`a`),ce.className=`skip-links-nav__link`,ce.href=`#cabin-canvas`,ce.setAttribute(`data-skip-to-3d`,`true`),ce.hidden=m,se.hidden=m,se.appendChild(ce),oe.insertBefore(se,oe.firstChild)),ce?.addEventListener(`click`,de)}let q=e=>{e.key===`Escape`&&(ie?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),le())},fe=e=>{if(!ie)return;let t=e.relatedTarget;t&&ie.contains(t)||ie.classList.remove(`is-open`)};ie?.addEventListener(`keydown`,q),ie?.addEventListener(`focusout`,fe);let pe=()=>{if(typeof document>`u`)return;let e=t.getState(),n=document.documentElement;if(n.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,n.dataset.lang=e.lang,n.dataset.season=e.season,n.dataset.time=e.timeOfDay,document.body?.classList.toggle(`has-open-card`,e.openCardAreaId!==null),(a??document.getElementById(`cabin-canvas`))?.setAttribute(`aria-label`,Q(`hud.canvasAria`,e.lang)),ie){ie.setAttribute(`aria-label`,Q(`skipLinks.ariaLabel`,e.lang)),ae&&(ae.textContent=Q(`skipLinks.title`,e.lang)),ce&&(ce.textContent=Q(`skipLinks.skipTo3d`,e.lang));let t=ie.querySelector(`a[href="/support/"]`);t&&(t.textContent=Q(`skipLinks.support`,e.lang))}let{preloader:r,statusEl:i,fallbackCopy:o}=Mc();r&&r.setAttribute(`aria-label`,Q(`preloader.ariaLabel`,e.lang)),i&&!g&&!h&&(i.textContent=Q(`preloader.preparing`,e.lang)),o&&(m||document.body?.classList.contains(`webgl-fallback`))&&(o.textContent=Q(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))};pe();let J=t.subscribe(pe),me=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(ie?.classList.contains(`is-open`)){ie.classList.remove(`is-open`),le(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&le(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):le()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||Rc(n.target))return;let o=vc[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=yc[(yc.indexOf(r.viewMode)+1)%yc.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,U),typeof window<`u`&&(window.addEventListener(`pagehide`,W),window.addEventListener(`pageshow`,te),window.addEventListener(`resize`,G,{passive:!0}),window.visualViewport?.addEventListener(`resize`,G,{passive:!0}),window.addEventListener(`keydown`,me));let he=e=>{d||(e.canvas!==void 0&&(a=e.canvas,H(a),K&&a&&(K.disconnect(),K.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),c?.setQuality(x),P())},ge=e=>{d||(e&&(l=e),f=!0,p=!1,P(),R())};return o&&(c?.setQuality(x),P()),l&&e.autoStart!==!1&&ge(),{attachRenderTargets:he,start:ge,stop:()=>{f=!1,p=!1,I()},pause:()=>{p=!0,I()},resume:()=>{d||(p=!1,M(Ec),R())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),Pc(e,t)},revealCanvas:()=>{h=!0,Fc(a)},showWebGLFallback:e=>{Ic(e,t.getState().lang)},hideWebGLFallback:()=>{Lc(h)},toggleSkipLinks:ue,updateSize:P,getCurrentDpr:()=>w,getAverageFps:N,isMobileViewport:()=>x,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,I(),J(),H(null),K?.disconnect(),K=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,U),typeof window<`u`&&(window.removeEventListener(`pagehide`,W),window.removeEventListener(`pageshow`,te),window.removeEventListener(`resize`,G),window.visualViewport?.removeEventListener(`resize`,G),window.removeEventListener(`keydown`,me)),ne&&=(typeof ne.removeEventListener==`function`?ne.removeEventListener(`change`,re):typeof ne.removeListener==`function`&&ne.removeListener(re),null),ie?.removeEventListener(`keydown`,q),ie?.removeEventListener(`focusout`,fe),ce?.removeEventListener(`click`,de),se?.remove())}}}function Bc(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Vc(e,t){return Object.prototype.hasOwnProperty.call(Io,e)?Q(e,t):e}function Hc(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new G({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=l,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var Uc=!1;async function Wc(){if(typeof document>`u`||typeof window>`u`)return null;if(Uc)return window.__cabinApp??null;Uc=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Ic(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=zr(),n=Jr(t),r=_i(),a=null,o=null,s=e=>{t.setState({audioEnabled:e,vinylPlaying:e}),r.setEnabled(e)},c=e=>{a?a.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},l=e=>{t.getState().viewMode===`interior`?(a?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),a?.flyToArea(e,!1))},d=()=>{a&&(a.isCinemaTourActive()?a.stopCinemaTour():(t.setState({openCardAreaId:null}),a.startCinemaTour()),r.playSfx(`click`))},f=zc({store:t,canvas:e,autoStart:!1,onFocusArea:l,onSetViewMode:c,onToggleAudio:s,onEscapeInspect:()=>{t.getState().inspectingProp?a?.exitPropInspect():a?.isCinemaTourActive()&&a.stopCinemaTour()},onToggleCinemaTour:d,onContextRestored:()=>{o?.setQuality(f.isMobileViewport())}}),p;try{p=Hc(e)}catch{return n(),r.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),f.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}let m=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),h=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720));p.setPixelRatio(f.getCurrentDpr()),p.setSize(m,h,!1);let g=new u,_=new i(_e.isometric.fov,m/h,.1,150);f.setPreloaderProgress(.12,Q(`preloader.loadingModel`,t.getState().lang));let v;try{v=await Le(`/home/`,e=>{f.setPreloaderProgress(.12+Bc(e)*.68)})}catch{return n(),r.dispose(),p.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),f.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}f.setPreloaderProgress(.84,Q(`preloader.compilingShaders`,t.getState().lang));let y=null,b=null,x=null,S=null,C=null,w=null,T=null,E=!1,D=(e=!0)=>{if(E||!x)return``;_.updateMatrixWorld(!0),x.render(0);let n=p.domElement.toDataURL(`image/png`);if(r.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{g.add(v.root);let n=f.isMobileViewport();o=ut(g,p,v),y=vn(v.root,v.lightmapTexture,{isMobile:n}),b=rr({terraceTubWater:v.propAnimNodes.terraceTubWater}),g.add(b.group),x=vt(p,g,_,{isMobile:n}),f.attachRenderTargets({canvas:e,renderer:p,postPipeline:x,lightingRig:o,onResize:(e,t)=>{m=Math.max(1,e),h=Math.max(1,t),_.aspect=m/h,_.updateProjectionMatrix()}}),a=Va(_,e,v,t);let i=a;S=bo(_,e,v,t,{onEnterArea:e=>{i.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{r.setEnabled(e)},onTapFloor:e=>{i.moveToPoint(e)},onPlaySfx:e=>{r.playSfx(e)},onInspectProp:e=>{t.setState({openCardAreaId:null}),i.focusProp(e)}});let l=S;C=Fo(t,e=>{t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),i.flyToArea(e,!1))},{t:Vc}),w=qs(t,{onViewModeChange:c,onSelectArea:(e,n)=>{n?(i.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),i.flyToArea(e,!1))},onExitExterior:()=>{i.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{t.setSeason(e)},onSeasonSlider:e=>{t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{s(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{qr(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{l.triggerProp(e)},onSetPropValue:(e,n)=>{t.setPropValue(e,n),e===`Prop_Vinyl_Player`?r.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?r.playSfx(`mirror_touch`):e===`Prop_Fireplace`?r.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?r.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&r.playSfx(`chime`)},onInspectProp:e=>{e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),i.focusProp(e)):i.exitPropInspect(),r.playSfx(`click`)},onSetHearthStage:e=>{t.setHearthStage(e),r.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{t.setVinylMood(e),t.getState().audioEnabled||s(!0),r.playSfx(`vinyl_drop`)},onToggleCinemaTour:d,onCapturePostcard:()=>{D(!0)}},{t:Vc}),T=_c(t,(e,n)=>{i.flyToArea(e,n),n&&t.setState({openCardAreaId:null})})}catch{return n(),T?.dispose(),w?.dispose(),C?.dispose(),S?.dispose(),a?.dispose(),b?.dispose(),y?.dispose(),o?.dispose(),x?.dispose(),r.dispose(),v.dispose(),p.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),f.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}f.setPreloaderProgress(.96,Q(`preloader.ready`,t.getState().lang));let O=!1,k=1,A=1,j=+!!t.getState().stringLightsOn,M=t.getState().loftBlindsOpen,N=0,P=!1,F=o,I=y,L=b,ee=x,R=a,z=S,B=C,V=w,H=T,U=(n,i)=>{t.stepSimulation(n);let{cutawayFactor:a}=R.update(n);z.update(n,i);let o=t.getState(),s=f.isMobileViewport(),c=o.viewMode===`interior`,l=t.getSeasonWeights(),u=Bc(o.mainLightDimmer*.72+(o.atriumPendantOn?.16:0)+(o.deskLampOn?.1:0)+(o.bedsideLampOn?.12:0)+(o.wellnessMirrorMode>0?.05:0)),d=Bc((o.gardenLightsOn?.78:0)+(o.stringLightsOn?.22:0)),p=+!!o.stringLightsOn,g=Bc(o.loftBlindsOpen),v=l.spring*.45;if(o.vinylMood===`rain`&&(v=Math.max(v,.78)),o.weather.weatherCode>=51&&(v=Math.max(v,.85)),v=Bc(v),!O)O=!0,k=u,A=d,j=p,M=g,N=v;else{let e=o.reducedMotion?40:10,t=1-Math.exp(-e*n),r=o.reducedMotion?40:6.4,i=1-Math.exp(-r*n),a=o.reducedMotion?40:4.5,s=1-Math.exp(-a*n);k+=(u-k)*t,A+=(d-A)*t,j+=(p-j)*t,M+=(g-M)*i,N+=(v-N)*s}let y=o.reducedMotion?1:1+.05*Math.sin(i*7.3)+.03*Math.sin(i*13.7+1.1),b=Bc(o.hearthIntensity)*y;F.update({...t.getLightingParams({isMobile:s}),time:i,cutawayFactor:a,isMobile:s}),I.update({time:i,seasonValue:o.seasonValue,dayFactor:o.dayFactor,interiorWarmth:k,fireplaceGlow:b,gardenGlow:A,blindsOpen:M,windStrength:o.reducedMotion?.18:1,rainIntensity:N,cutawayFactor:a,stringLightsGlow:j}),L.update({time:i,dt:n,seasonValue:o.seasonValue,dayFactor:o.dayFactor,fireplaceOn:o.fireplaceOn,hearthIntensity:o.hearthIntensity,chimneySmokeIntensity:o.chimneySmokeIntensity,reducedMotion:o.reducedMotion,hearthStage:o.hearthStage,terraceTubOn:o.terraceTubOn,espressoBrewing:o.espressoBrewing,espressoSteamLevel:o.espressoSteamLevel,cutawayFactor:a,isInterior:c,isMobile:s}),r.update({enabled:o.audioEnabled,seasonValue:o.seasonValue,fireplaceOn:o.fireplaceOn,hearthIntensity:o.hearthIntensity,isInterior:c,dayFactor:o.dayFactor,vinylMood:o.vinylMood,espressoBrewing:o.espressoBrewing,terraceTubOn:o.terraceTubOn}),_.updateMatrixWorld(!0),ee.render(n),B.update(_,m,h),V.update(),H.update(),P||(P=!0,f.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),f.revealCanvas())},W=()=>{E||(E=!0,Uc=!1,f.dispose(),n(),H.dispose(),V.dispose(),B.dispose(),z.dispose(),R.dispose(),L.dispose(),I.dispose(),F.dispose(),ee.dispose(),r.dispose(),v.dispose(),p.dispose(),window.__cabinApp?.dispose===W&&delete window.__cabinApp)},te={store:t,navigation:R,interactions:z,lightingRig:F,postPipeline:ee,seasonMaterials:I,particles:L,camera:_,renderer:p,loadedCabin:v,scene:g,audio:r,hotspots:B,hud:V,minimap:H,lifecycle:f,capturePostcard:D,dispose:W};return window.__cabinApp=te,f.start(U),te}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{Wc()},{once:!0}):Wc());