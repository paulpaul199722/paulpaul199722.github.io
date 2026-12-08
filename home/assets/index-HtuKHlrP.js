import{At as e,Bn as t,Cn as n,D as r,Dt as i,Fn as a,Gn as o,H as s,I as c,In as l,L as u,Nn as d,On as f,R as p,Sn as m,Tt as h,V as g,Vn as _,Vt as v,Wn as y,ar as b,c as x,d as S,dt as C,f as w,ft as T,g as E,ht as D,jt as O,kt as k,l as A,lt as j,m as M,mt as N,nt as P,o as F,or as I,p as ee,pt as te,sr as L,tt as R,ut as z,vt as B,yt as ne,z as V}from"./vendor-three-core-sXzNeUXJ.js";import{a as H,i as U,n as W,o as G,r as re,t as ie}from"./vendor-three-CaCgl9sA.js";import{a as K,i as ae,n as oe,o as se,r as ce,s as le,t as ue}from"./vendor-postprocessing-6OzLCINj.js";import{t as de}from"./vendor-bvh-JawudJ4d.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var fe={canonical:`three_gltf_yup`,units:`meters`,handedness:`right`,upAxis:`+Y`,rightAxis:`+X`,frontAxis:`+Z`,originDescription:`Center of diorama plinth top surface (Y = 0.0 is yard gravel ground plane; +Z faces the front viewer).`,blenderMapping:{upAxis:`+Z`,rightAxis:`+X`,frontAxis:`-Y`,positionThreeToBlender:`[x, -z, y]`,positionBlenderToThree:`[x, z, -y]`,dimensionsThreeToBlender:`[sizeX, sizeZ, sizeY]`,boundsThreeToBlender:{x:`[minX, maxX]`,y:`[-maxZ, -minZ]`,z:`[minY, maxY]`},rotationAxisMap:{threeX:`+blenderX`,threeY:`+blenderZ`,threeZ:`-blenderY`},gltfExportFlag:`export_yup=True`}},q={wallThickness:.24,slabThickness:.24,groundFloorY:.28,groundCeilingY:3.04,loftFloorY:3.28,roofMinY:5.75,roofMaxY:6.65,plinth:{box:{min:[-8,-.95,-7.5],max:[8,0,7.5]},width:16,depth:15,thickness:.95,bevelWidth:.12,bevelSegments:3,shadowReveal:{yMin:-.2,yMax:-.16,inset:.04},baseFoot:{yMin:-.95,yMax:-.78,inset:.15},yardGravelBox:{min:[-7.85,-.02,-7.35],max:[7.85,0,7.35]}},foundation:{box:{min:[-4.4,0,-3.2],max:[4.4,.28,2.2]},baseRevealInset:.06,baseRevealHeight:.08},floors:{groundCabin:{box:{min:[-4.4,.2,-3.2],max:[4.4,.28,2.2]},topY:.28},loftMezzanine:{footprint:{min:[-1.4,3.04,-3.2],max:[4.4,3.28,.4]},stairwellCutout:{min:[-.72,3.04,-1.66],max:[.48,3.28,.4]},solidSegments:[{id:`loft_slab_north_bridge`,min:[-1.4,3.04,-3.2],max:[.48,3.28,-1.66]},{id:`loft_slab_west_ledge`,min:[-1.4,3.04,-1.66],max:[-.72,3.28,.4]},{id:`loft_slab_east_bedroom`,min:[.48,3.04,-3.2],max:[4.4,3.28,.4]}],topY:3.28},upperRoofTerrace:{box:{min:[-4.4,3.04,-3.2],max:[-1.4,3.28,-.2]},walkableBox:{min:[-4.22,3.28,-3.02],max:[-1.4,5.5,-.38]},railingHeight:1.05,planterBox:{min:[-4.24,3.28,-1.1],max:[-3.55,3.82,-.38]},topY:3.28},deckFront:{box:{min:[-4.8,.06,2.2],max:[5.6,.24,4.8]},cantileverSupportInset:.45,topY:.24},deckEast:{box:{min:[4.4,.06,-2.4],max:[5.6,.24,2.2]},topY:.24},frontStoneSteps:[{id:`step_upper`,box:{min:[-3.2,.08,4.8],max:[3.6,.16,5.5]},topY:.16,ledStripY:.14},{id:`step_lower`,box:{min:[-3,0,5.5],max:[3.8,.08,6.2]},topY:.08,ledStripY:.06},{id:`step_apron`,box:{min:[-2.6,0,6.2],max:[3.6,.015,7.15]},topY:.015,ledStripY:null}]},roof:{detachableGroup:`Roof_Detachable`,cutawayLiftY:4.8,slopePlane:{referenceZ:-3.85,soffitBaseY:5.75,slopePerMeterZ:.085294,thickness:.32,pitchDegrees:4.88,frontEaveZ:2.95,frontSoffitY:6.33,frontTopY:6.65,snowLipHeight:.08},overhangs:{front:.75,rear:.65,left:.65,right:.65},plates:[{id:`Roof_Main_LoftWing`,footprintXZ:{minX:-2.05,maxX:5.05,minZ:-3.85,maxZ:1.05},usesSlopePlane:!0},{id:`Roof_Main_LivingWing`,footprintXZ:{minX:-5.05,maxX:1.25,minZ:-.85,maxZ:2.95},usesSlopePlane:!0,chimneyCollarCutoutXZ:{minX:-4.3,maxX:-3.54,minZ:.03,maxZ:1.07}},{id:`Roof_Wellness_Canopy`,footprintXZ:{minX:.6,maxX:5.05,minZ:.4,maxZ:2.85},usesSlopePlane:!1,flatYMin:3.04,flatYMax:3.36}]},chimney:{hearthBaseBox:{min:[-4.16,.28,-.05],max:[-3.48,.56,1.05]},fireboxBox:{min:[-4.16,.56,.05],max:[-3.54,1.38,.95]},flueBox:{min:[-4.26,1.38,.07],max:[-3.58,7.25,1.03]},smokeOrigin:[-3.92,7.3,.55],collarClearance:.04},walls:[{id:`Wall_North_Exterior`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,-3.2],max:[4.4,5.81,-2.96]},note:`West segment X:[-4.4,-1.4] rises only to Y=3.28 (Roof Terrace floor) plus 1.05m terrace railing; East segment X:[-1.4,4.4] rises to sloped roof soffit Y=5.81.`,heightZones:[{minX:-4.4,maxX:-1.4,minY:.28,maxY:3.28},{minX:-1.4,maxX:4.4,minY:.28,maxY:5.81}],openings:[{id:`Win_North_Living_High`,type:`window`,min:[-3.6,1.65,-3.2],max:[-2.2,2.75,-2.96],clearWidth:1.4,clearHeight:1.1}]},{id:`Wall_West_Exterior`,kind:`exterior`,axis:`x`,box:{min:[-4.4,.28,-3.2],max:[-4.16,6.27,2.2]},heightZones:[{minZ:-3.2,maxZ:-.2,minY:.28,maxY:3.28},{minZ:-.2,maxZ:2.2,minY:.28,maxY:6.27}],openings:[{id:`Win_West_Vinyl_Bay`,type:`window`,min:[-4.4,.42,-2.6],max:[-4.16,2.88,-.45],clearWidth:2.15,clearHeight:2.46},{id:`Win_West_Living_Corner`,type:`window`,min:[-4.4,.28,1.12],max:[-4.16,6.18,2.08],clearWidth:.96,clearHeight:5.9}]},{id:`Wall_South_Living_Facade`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,1.96],max:[.6,6.27,2.2]},openings:[{id:`Win_South_Living_Left`,type:`window`,min:[-4.16,.28,1.96],max:[-3.48,6.22,2.2],clearWidth:.68,clearHeight:5.94},{id:`Door_Front_Entry`,type:`door`,propId:`Prop_Front_Door`,min:[-3.4,.28,1.96],max:[-2.14,2.7,2.2],clearWidth:1.26,clearHeight:2.42},{id:`Win_South_Living_Transom`,type:`window`,min:[-3.4,2.78,1.96],max:[.48,6.22,2.2],clearWidth:3.88,clearHeight:3.44},{id:`Win_South_Living_StairBay`,type:`window`,min:[-2.04,.28,1.96],max:[.48,2.7,2.2],clearWidth:2.52,clearHeight:2.42}]},{id:`Wall_South_Wellness_Facade`,kind:`exterior`,axis:`z`,box:{min:[.6,.28,1.96],max:[4.4,3.04,2.2]},openings:[{id:`Door_Patio_Sliding`,type:`sliding_door`,propId:`Prop_Patio_Door`,min:[1,.28,1.96],max:[3.7,2.7,2.2],clearWidth:1.3,clearHeight:2.42,frameWidth:2.7}]},{id:`Wall_East_Exterior`,kind:`exterior`,axis:`x`,box:{min:[4.16,.28,-3.2],max:[4.4,6.11,2.2]},heightZones:[{minZ:-3.2,maxZ:.4,minY:.28,maxY:6.11},{minZ:.4,maxZ:2.2,minY:.28,maxY:3.04}],openings:[{id:`Win_East_Study_Picture`,type:`window`,min:[4.16,.95,-2.5],max:[4.4,2.78,-.2],clearWidth:2.3,clearHeight:1.83},{id:`Win_East_Wellness_Glass`,type:`window`,min:[4.16,.28,.55],max:[4.4,2.94,1.96],clearWidth:1.41,clearHeight:2.66},{id:`Win_East_Loft_Panoramic`,type:`window`,min:[4.16,3.28,-2.6],max:[4.4,5.88,.16],clearWidth:2.76,clearHeight:2.6}]},{id:`Wall_Interior_Spine_Ground`,kind:`interior`,axis:`x`,box:{min:[.48,.28,-3.2],max:[.72,3.04,2.2]},openings:[{id:`Portal_Living_Study`,type:`portal`,min:[.48,.28,-2.9],max:[.72,2.73,-1.6],clearWidth:1.3,clearHeight:2.45}]},{id:`Wall_Interior_Study_Wellness`,kind:`interior`,axis:`z`,box:{min:[.72,.28,.28],max:[4.16,3.04,.52]},openings:[{id:`Portal_Study_Wellness`,type:`portal`,min:[.95,.28,.28],max:[2.35,2.73,.52],clearWidth:1.4,clearHeight:2.45}]},{id:`Wall_Loft_South_Panoramic`,kind:`exterior`,axis:`z`,box:{min:[.48,3.28,.16],max:[4.4,6.11,.4]},openings:[{id:`Win_Loft_South_Panoramic`,type:`window`,propId:`Prop_Loft_Blinds`,min:[.64,3.34,.16],max:[4.16,5.9,.4],clearWidth:3.52,clearHeight:2.56}]},{id:`Wall_Loft_West_Terrace`,kind:`exterior`,axis:`x`,box:{min:[-1.4,3.28,-3.2],max:[-1.16,6.08,-.2]},openings:[{id:`Portal_Loft_RoofTerrace`,type:`portal`,min:[-1.4,3.28,-2.9],max:[-1.16,5.53,-1.66],clearWidth:1.24,clearHeight:2.25},{id:`Win_Loft_West_Terrace_Fixed`,type:`window`,min:[-1.4,3.45,-1.52],max:[-1.16,5.6,-.34],clearWidth:1.18,clearHeight:2.15}]},{id:`Wall_Atrium_North_Clerestory`,kind:`exterior`,axis:`z`,box:{min:[-4.4,3.28,-.2],max:[-1.4,6.06,.04]},openings:[{id:`Win_Atrium_Terrace_Clerestory`,type:`window`,min:[-4.16,3.36,-.2],max:[-1.52,5.9,.04],clearWidth:2.64,clearHeight:2.54}]}],glassMullions:{frameWidth:.055,frameDepth:.09,glassThickness:.024,verticalSpacingMax:1.35,transomYGround:2.74,mezzanineBalustrade:{height:1.05,yMin:3.28,yMax:4.33,glassThickness:.02,segments:[{id:`Balustrade_Overlook_South`,start:[-1.4,3.28,.36],end:[-.72,3.28,.36]},{id:`Balustrade_Stairwell_West`,start:[-.72,3.28,.36],end:[-.72,3.28,-1.66]},{id:`Balustrade_Stairwell_East`,start:[.48,3.28,.36],end:[.48,3.28,-1.66]}]}},stairs:{id:`Stairs_Ground_To_Loft`,style:`floating_dark_timber_l_turn`,width:1.2,totalRise:3,riserCount:16,riserHeight:.1875,treadThickness:.055,leg1:{direction:`+X`,treadCount:4,going:.25,slopeDegrees:36.87,zMin:.74,zMax:1.94,xStart:-1.72,xEnd:-.72,yStart:.28,yEnd:1.2175,rampCollider:{startBottom:[-1.97,.28,1.34],endTop:[-.72,1.2175,1.34],width:1.2}},midLanding:{box:{min:[-.72,1.1375,.74],max:[.48,1.2175,1.94]},topY:1.2175},leg2:{direction:`-Z`,treadCount:10,going:.24,slopeDegrees:38,xMin:-.72,xMax:.48,zStart:.74,zEnd:-1.66,yStart:1.2175,yEnd:3.28,rampCollider:{startBottom:[-.12,1.2175,.98],endTop:[-.12,3.28,-1.66],width:1.2}},treads:[{index:1,leg:1,min:[-1.72,.4125,.74],max:[-1.47,.4675,1.94]},{index:2,leg:1,min:[-1.47,.6,.74],max:[-1.22,.655,1.94]},{index:3,leg:1,min:[-1.22,.7875,.74],max:[-.97,.8425,1.94]},{index:4,leg:1,min:[-.97,.975,.74],max:[-.72,1.03,1.94]},{index:5,leg:2,min:[-.72,1.35,.5],max:[.48,1.405,.74]},{index:6,leg:2,min:[-.72,1.5375,.26],max:[.48,1.5925,.5]},{index:7,leg:2,min:[-.72,1.725,.02],max:[.48,1.78,.26]},{index:8,leg:2,min:[-.72,1.9125,-.22],max:[.48,1.9675,.02]},{index:9,leg:2,min:[-.72,2.1,-.46],max:[.48,2.155,-.22]},{index:10,leg:2,min:[-.72,2.2875,-.7],max:[.48,2.3425,-.46]},{index:11,leg:2,min:[-.72,2.475,-.94],max:[.48,2.53,-.7]},{index:12,leg:2,min:[-.72,2.6625,-1.18],max:[.48,2.7175,-.94]},{index:13,leg:2,min:[-.72,2.85,-1.42],max:[.48,2.905,-1.18]},{index:14,leg:2,min:[-.72,3.0375,-1.66],max:[.48,3.0925,-1.42]}],minClearHeadroom:2.54},furnitureFootprints:[{id:`Furn_Living_Rug`,areaId:`living`,walkable:!0,min:[-3.3,.28,-1.3],max:[-1.2,.295,.55]},{id:`Furn_Living_Sofa_Main`,areaId:`living`,walkable:!1,min:[-3.35,.28,-1.4],max:[-1.45,1.04,-.6]},{id:`Furn_Living_Sofa_Chaise`,areaId:`living`,walkable:!1,min:[-1.8,.28,-.6],max:[-1.05,1.04,0]},{id:`Furn_Living_CoffeeTable`,areaId:`living`,walkable:!1,min:[-2.85,.28,-.55],max:[-2.15,.68,.15]},{id:`Furn_Living_VinylConsole`,areaId:`living`,walkable:!1,min:[-3.65,.28,-2.92],max:[-2.45,1.06,-2.42]},{id:`Furn_Living_EspressoBar`,areaId:`living`,walkable:!1,min:[-2,.28,-2.94],max:[-1.24,1.06,-2.44]},{id:`Furn_Living_Houseplant_Tall`,areaId:`living`,walkable:!1,min:[-1.13,.28,-2.87],max:[-.71,1.32,-2.45]},{id:`Furn_Study_Desk`,areaId:`study`,walkable:!1,min:[3.26,.28,-2.4],max:[4.1,1.03,-.4]},{id:`Furn_Study_Chair`,areaId:`study`,walkable:!1,min:[2.56,.28,-1.72],max:[3.12,1.2,-1.08]},{id:`Furn_Study_Bookshelf`,areaId:`study`,walkable:!1,min:[1.7,.28,-2.94],max:[3.1,2.48,-2.56]},{id:`Furn_Wellness_Mat`,areaId:`wellness`,walkable:!0,min:[2.35,.28,.72],max:[3.95,.3,1.78]},{id:`Furn_Wellness_Bench`,areaId:`wellness`,walkable:!1,min:[2.85,.28,1.32],max:[3.78,.72,1.66]},{id:`Furn_Wellness_DumbbellRack`,areaId:`wellness`,walkable:!1,min:[2.55,.28,.54],max:[3.55,1.1,.88]},{id:`Furn_Loft_Bed`,areaId:`loft`,walkable:!1,min:[1.55,3.28,-2.92],max:[3.25,3.84,-.88]},{id:`Furn_Loft_Nightstand_West`,areaId:`loft`,walkable:!1,min:[1.06,3.28,-2.94],max:[1.48,3.78,-2.56]},{id:`Furn_Loft_Nightstand_East`,areaId:`loft`,walkable:!1,min:[3.44,3.28,-2.94],max:[3.94,3.78,-2.56]},{id:`Furn_Loft_LedgeConsole`,areaId:`loft`,walkable:!1,min:[-1.36,3.28,-1.62],max:[-.76,3.92,.32]},{id:`Furn_Terrace_Tub`,areaId:`loft`,walkable:!1,min:[-3.96,3.28,-2.74],max:[-2.92,3.92,-1.7]},{id:`Furn_Terrace_LoungeChair`,areaId:`loft`,walkable:!1,min:[-2.57,3.28,-1.37],max:[-1.67,4.08,-.47]},{id:`Furn_Terrace_SideTable`,areaId:`loft`,walkable:!1,min:[-3.01,3.28,-.87],max:[-2.63,3.72,-.49]}],soffitDownlights:[{id:`Soffit_Main_01`,position:[-4.2,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_02`,position:[-2.6,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.45},{id:`Soffit_Main_03`,position:[-1,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_04`,position:[.55,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Loft_01`,position:[2,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Loft_02`,position:[3.7,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Wellness_Front_01`,position:[1.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_Front_02`,position:[3.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_East_01`,position:[4.75,3.04,.95],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2},{id:`Soffit_Wellness_East_02`,position:[4.75,3.04,2.05],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2}],gardenBollards:[{id:`Bollard_01`,position:[-4.4,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_02`,position:[-1.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_03`,position:[2.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_04`,position:[4.65,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_05`,position:[6.25,0,2.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_06`,position:[6.25,0,-.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_07`,position:[-5.55,0,2.2],height:.62,radius:.07,lampY:.54},{id:`Bollard_08`,position:[-5.55,0,-2.4],height:.62,radius:.07,lampY:.54}],trees:[{id:`Tree_Pine_NW_Tall`,species:`pine`,position:[-6.35,0,-5.2],height:6.8,trunkRadius:.22,crownRadius:1.55},{id:`Tree_Pine_N_Tall`,species:`pine`,position:[-2.8,0,-5.85],height:7.2,trunkRadius:.24,crownRadius:1.65},{id:`Tree_Birch_NE_Mid`,species:`birch`,position:[2.4,0,-5.6],height:5.4,trunkRadius:.16,crownRadius:1.45},{id:`Tree_Pine_NE_Corner`,species:`pine`,position:[6.1,0,-5.15],height:6.4,trunkRadius:.21,crownRadius:1.5},{id:`Tree_Maple_E_Accent`,species:`maple`,position:[6.45,0,-2.1],height:4.1,trunkRadius:.15,crownRadius:1.35},{id:`Tree_Birch_W_Mid`,species:`birch`,position:[-6.5,0,-.8],height:5.2,trunkRadius:.16,crownRadius:1.4},{id:`Tree_Maple_SW_Low`,species:`maple`,position:[-6.25,0,3.6],height:3.6,trunkRadius:.14,crownRadius:1.25}],shrubs:[{id:`Shrub_SW_Steps`,position:[-4.95,0,5.1],radius:.72,height:.55},{id:`Shrub_SE_Deck`,position:[5.15,0,4.9],radius:.65,height:.48},{id:`Shrub_E_Border`,position:[6.45,0,1.35],radius:.62,height:.45},{id:`Shrub_E_South`,position:[6.55,0,4.25],radius:.55,height:.38},{id:`Shrub_W_Hearth`,position:[-5.5,0,.75],radius:.68,height:.58},{id:`Shrub_NW_Back`,position:[-4.9,0,-4.6],radius:.85,height:.72},{id:`Shrub_N_Center`,position:[0,0,-4.95],radius:.8,height:.65},{id:`Shrub_NE_Back`,position:[4.55,0,-4.75],radius:.76,height:.62}]},pe=[{id:`living`,labelEn:`Living & Hearth`,labelZh:`客廳壁爐`,floorLevel:0,box3:{min:[-4.4,.28,-3.2],max:[.6,5.95,2.2]},hotspotAnchor:[-2.2,2.35,1.65],cutawayAnchor:[-2.35,1.45,.15],cameraPos:[-.8,4.6,8.6],cameraTarget:[-2.2,1.65,.2],optimalTempC:[20,24],optimalHumidityPct:[45,60],defaultTempC:22,defaultHumidityPct:52},{id:`study`,labelEn:`Study & Workbench`,labelZh:`書房工作站`,floorLevel:0,box3:{min:[.6,.28,-3.2],max:[4.4,3.04,.4]},hotspotAnchor:[4.35,1.95,-1.35],cutawayAnchor:[2.85,1.55,-1.4],cameraPos:[10.4,3.8,-1.1],cameraTarget:[2.8,1.45,-1.4],optimalTempC:[20,23],optimalHumidityPct:[40,55],defaultTempC:21,defaultHumidityPct:48},{id:`wellness`,labelEn:`Wellness & Gear Corner`,labelZh:`訓練角落`,floorLevel:0,box3:{min:[.6,.28,.4],max:[4.4,3.04,2.2]},hotspotAnchor:[3.05,1.75,2.05],cutawayAnchor:[2.75,1.25,1.2],cameraPos:[7.8,3.9,7.6],cameraTarget:[2.6,1.25,1.2],optimalTempC:[18,22],optimalHumidityPct:[40,55],defaultTempC:19,defaultHumidityPct:46},{id:`loft`,labelEn:`Loft Bedroom`,labelZh:`閣樓睡房`,floorLevel:1,box3:{min:[-4.4,3.28,-3.2],max:[4.4,5.95,.4]},hotspotAnchor:[2.45,4.65,.35],cutawayAnchor:[2.35,4.35,-1.55],cameraPos:[8.8,7.8,7.4],cameraTarget:[1.8,4.15,-1.35],optimalTempC:[18,21],optimalHumidityPct:[45,60],defaultTempC:20,defaultHumidityPct:54},{id:`deck`,labelEn:`Deck & Garden`,labelZh:`戶外露台庭園`,floorLevel:0,box3:{min:[-7.8,0,-7.3],max:[7.8,3.2,7.3]},hotspotAnchor:[.4,1.15,4.55],cutawayAnchor:[.4,1.05,4.2],cameraPos:[7.2,4.2,11.8],cameraTarget:[.2,.85,3.8],optimalTempC:[18,26],optimalHumidityPct:[45,70],defaultTempC:23,defaultHumidityPct:62}],me={living:pe[0],study:pe[1],wellness:pe[2],loft:pe[3],deck:pe[4]},J=[{nodeName:`Prop_Front_Door`,areaId:`deck`,position:[-2.77,1.49,2.08],interactionRadius:2.2,actionType:`toggle_door`,labelEn:`Front Entry Door`,labelZh:`正門玄關木門`,promptEn:`Open / Close Front Door`,promptZh:`開關正門`,animation:{kind:`rotate`,pivot:[-3.38,.28,2.08],axis:`y`,range:[0,1.658],durationMs:650},portals:[],inspectPose:{inspectCameraPos:[-2.35,1.65,4.45],inspectCameraTarget:[-2.77,1.48,2.08],fov:44}},{nodeName:`Prop_Patio_Door`,areaId:`deck`,position:[1.675,1.49,2.08],interactionRadius:2.4,actionType:`toggle_slide`,labelEn:`Sliding Patio Glass Door`,labelZh:`露台落地玻璃趟門`,promptEn:`Slide Patio Door`,promptZh:`拉開／關上露台玻璃門`,animation:{kind:`translate`,pivot:[1,.28,2.08],axis:`x`,range:[0,1.3],durationMs:700},portals:[],inspectPose:{inspectCameraPos:[2.25,1.68,4.55],inspectCameraTarget:[1.85,1.45,2.08],fov:46}},{nodeName:`Prop_Fireplace`,areaId:`living`,position:[-3.72,.95,.5],interactionRadius:2.4,actionType:`toggle_fireplace`,labelEn:`Basalt Hearth Fireplace`,labelZh:`玄武岩壁爐`,promptEn:`Ignite / Dampen Fireplace`,promptZh:`點燃／熄滅壁爐`,animation:{kind:`emissive_and_particles`,pivot:[-3.82,.72,.5],axis:`y`,range:[0,1],durationMs:900},portals:[],inspectPose:{inspectCameraPos:[-1.92,1.35,.62],inspectCameraTarget:[-3.68,1.08,.5],fov:44}},{nodeName:`Prop_Main_Dimmer`,areaId:`living`,position:[.46,1.38,-1.52],interactionRadius:2,actionType:`cycle_dimmer`,labelEn:`Main Lighting Dimmer`,labelZh:`主燈調光掣`,promptEn:`Cycle Warm Lighting Mood`,promptZh:`切換室內暖光氣氛`,animation:{kind:`rotate`,pivot:[.46,1.38,-1.52],axis:`x`,range:[0,4.712],durationMs:320},portals:[],inspectPose:{inspectCameraPos:[-.48,1.42,-1.48],inspectCameraTarget:[.46,1.38,-1.52],fov:40}},{nodeName:`Prop_Vinyl_Player`,areaId:`living`,position:[-3.05,1.08,-2.67],interactionRadius:2.1,actionType:`toggle_audio`,labelEn:`Vinyl Soundscape Turntable`,labelZh:`黑膠唱盤音效`,promptEn:`Play / Pause Cabin Soundscape`,promptZh:`播放／暫停四季氛圍音樂`,animation:{kind:`continuous_spin`,pivot:[-3.05,1.09,-2.67],axis:`y`,range:[0,3.49],durationMs:1800},portals:[],inspectPose:{inspectCameraPos:[-2.78,1.56,-1.68],inspectCameraTarget:[-3.05,1.12,-2.67],fov:40}},{nodeName:`Prop_Study_PC`,areaId:`study`,position:[3.82,1.38,-1.4],interactionRadius:2.3,actionType:`open_portal`,labelEn:`Dual-Monitor Workstation`,labelZh:`雙螢幕工作站`,promptEn:`Open ChillPark / 1TakePass`,promptZh:`開啟 ChillPark ／ 1TakePass`,animation:{kind:`emissive_toggle`,pivot:[3.82,1.38,-1.4],axis:`y`,range:[.4,1.4],durationMs:450},portals:[{id:`chillpark`,labelEn:`ChillPark`,labelZh:`ChillPark 主頁`,url:`/`},{id:`onetake`,labelEn:`1TakePass`,labelZh:`1TakePass 學車筆試`,url:`/1takepass/`}],inspectPose:{inspectCameraPos:[2.18,1.56,-1.32],inspectCameraTarget:[3.82,1.36,-1.4],fov:42}},{nodeName:`Prop_Desk_Lamp`,areaId:`study`,position:[3.78,1.48,-2.18],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Architect Task Lamp`,labelZh:`建築師書檯燈`,promptEn:`Toggle Desk Lamp`,promptZh:`開關書檯燈`,animation:{kind:`emissive_toggle`,pivot:[3.78,1.48,-2.18],axis:`y`,range:[0,1],durationMs:300},portals:[],inspectPose:{inspectCameraPos:[2.45,1.62,-1.65],inspectCameraTarget:[3.78,1.44,-2.18],fov:40}},{nodeName:`Prop_Loft_Blinds`,areaId:`loft`,position:[2.38,4.6,.12],interactionRadius:2.6,actionType:`toggle_blinds`,labelEn:`Motorized Cedar Blinds`,labelZh:`電動雪松木百葉簾`,promptEn:`Open / Close Loft Blinds`,promptZh:`開合閣樓木百葉簾`,animation:{kind:`rotate_slats`,pivot:[2.38,5.72,.12],axis:`x`,range:[0,1.431],durationMs:850},portals:[],inspectPose:{inspectCameraPos:[2.38,4.55,-1.95],inspectCameraTarget:[2.38,4.6,.12],fov:48}},{nodeName:`Prop_Bedside_Lamp`,areaId:`loft`,position:[3.68,3.98,-2.66],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Warm Globe Bedside Lamp`,labelZh:`暖光球形床頭燈`,promptEn:`Toggle Bedside Lamp`,promptZh:`開關床頭燈`,animation:{kind:`emissive_toggle`,pivot:[3.68,3.98,-2.66],axis:`y`,range:[0,1],durationMs:350},portals:[],inspectPose:{inspectCameraPos:[3.35,4.28,-1.52],inspectCameraTarget:[3.68,3.96,-2.66],fov:40}},{nodeName:`Prop_Pill_Box`,areaId:`loft`,position:[1.26,3.84,-2.68],interactionRadius:2.1,actionType:`open_portal`,labelEn:`Smart Pill Organizer`,labelZh:`智能食藥盒`,promptEn:`Open PillsReminder`,promptZh:`開啟食藥提醒`,animation:{kind:`rotate`,pivot:[1.26,3.84,-2.76],axis:`x`,range:[0,-1.396],durationMs:420},portals:[{id:`pillsreminder`,labelEn:`PillsReminder`,labelZh:`食藥提醒`,url:`/pillsreminder/`}],inspectPose:{inspectCameraPos:[1.12,4.24,-1.78],inspectCameraTarget:[1.26,3.84,-2.68],fov:38}},{nodeName:`Prop_Dumbbells`,areaId:`wellness`,position:[3.05,.72,.71],interactionRadius:2.2,actionType:`open_portal`,labelEn:`Steel Dumbbell Rack`,labelZh:`啞鈴訓練架`,promptEn:`Open Workout Tracker`,promptZh:`開啟健身訓練`,animation:{kind:`translate`,pivot:[3.05,.72,.71],axis:`y`,range:[0,.08],durationMs:380},portals:[{id:`workout`,labelEn:`Workout`,labelZh:`健身訓練`,url:`/workout/`}],inspectPose:{inspectCameraPos:[2.25,1.38,1.72],inspectCameraTarget:[3.05,.76,.71],fov:42}},{nodeName:`Prop_Garden_Lights`,areaId:`deck`,position:[4.65,.45,5.35],interactionRadius:2.4,actionType:`toggle_garden_lights`,labelEn:`Garden Bollard Uplights`,labelZh:`庭園矮柱燈光`,promptEn:`Toggle Garden Uplights`,promptZh:`開關庭園矮柱燈`,animation:{kind:`emissive_toggle`,pivot:[4.65,.54,5.35],axis:`y`,range:[0,1],durationMs:500},portals:[],inspectPose:{inspectCameraPos:[3.35,1.25,6.95],inspectCameraTarget:[4.65,.52,5.35],fov:44}},{nodeName:`Prop_Weather_Station`,areaId:`deck`,position:[-4.55,1.35,4.55],interactionRadius:2.4,actionType:`inspect_weather`,labelEn:`Nordic Weather Station`,labelZh:`戶外氣象站`,promptEn:`Inspect Live HK Weather & Seasons`,promptZh:`查看香港即時天氣與四季`,animation:{kind:`continuous_spin`,pivot:[-4.55,1.52,4.55],axis:`y`,range:[0,2.5],durationMs:2e3},portals:[],inspectPose:{inspectCameraPos:[-2.95,1.65,5.85],inspectCameraTarget:[-4.55,1.42,4.55],fov:40}},{nodeName:`Prop_Atrium_Pendant`,areaId:`living`,position:[-2.35,3.45,.65],interactionRadius:2.6,actionType:`toggle_pendant`,labelEn:`Atrium Brass Pendant`,labelZh:`中庭黃銅吊燈`,promptEn:`Toggle Atrium Pendant`,promptZh:`開關中庭黃銅吊燈`,animation:{kind:`emissive_and_sway`,pivot:[-2.35,3.45,.65],axis:`z`,range:[-.035,.035],durationMs:1200},portals:[],inspectPose:{inspectCameraPos:[-3.45,2.65,1.72],inspectCameraTarget:[-2.35,3.48,.65],fov:44}},{nodeName:`Prop_Espresso_Bar`,areaId:`living`,position:[-1.62,1.24,-2.69],interactionRadius:2.3,actionType:`brew_espresso`,labelEn:`Walnut Espresso Bar`,labelZh:`胡桃木意式咖啡吧`,promptEn:`Brew Nordic Espresso`,promptZh:`沖煮一杯意式濃縮咖啡`,animation:{kind:`emissive_and_particles`,pivot:[-1.62,1.06,-2.69],axis:`y`,range:[0,1],durationMs:3500},portals:[],inspectPose:{inspectCameraPos:[-1.38,1.54,-1.62],inspectCameraTarget:[-1.62,1.26,-2.68],fov:38}},{nodeName:`Prop_Wall_Clock`,areaId:`study`,position:[.745,1.88,-.68],interactionRadius:2.3,actionType:`inspect_clock`,labelEn:`Architectural Brass Wall Clock`,labelZh:`黃銅極簡掛鐘`,promptEn:`Inspect Live HK Time / Toggle Sweep`,promptZh:`查看香港實時時間／切換秒針模式`,animation:{kind:`clock_hands`,pivot:[.745,1.88,-.68],axis:`x`,range:[0,6.283],durationMs:1e3},portals:[],inspectPose:{inspectCameraPos:[2.05,1.88,-.68],inspectCameraTarget:[.745,1.88,-.68],fov:36}},{nodeName:`Prop_Terrace_Tub`,areaId:`loft`,position:[-3.44,3.72,-2.22],interactionRadius:2.6,actionType:`toggle_soaking_tub`,labelEn:`Hinoki Cedar Soaking Tub`,labelZh:`檜木露天風呂木桶`,promptEn:`Toggle Soaking Tub Steam & Glow`,promptZh:`開關檜木風呂暖光與蒸氣`,animation:{kind:`emissive_and_particles`,pivot:[-3.44,3.28,-2.22],axis:`y`,range:[0,1],durationMs:800},portals:[],inspectPose:{inspectCameraPos:[-1.88,4.78,-2.05],inspectCameraTarget:[-3.44,3.76,-2.22],fov:44}},{nodeName:`Prop_Wellness_Mirror`,areaId:`wellness`,position:[3.1,1.9,.538],interactionRadius:2.4,actionType:`cycle_mirror_halo`,labelEn:`Backlit Halo Wellness Mirror`,labelZh:`背光氣氛訓練鏡`,promptEn:`Cycle Mirror Halo (Off / Yoga / Training)`,promptZh:`切換背光鏡模式（關／瑜伽／訓練）`,animation:{kind:`emissive_cycle`,pivot:[3.1,1.9,.538],axis:`z`,range:[0,2],durationMs:400},portals:[],inspectPose:{inspectCameraPos:[2.95,1.86,1.86],inspectCameraTarget:[3.1,1.9,.538],fov:54}},{nodeName:`Prop_String_Lights`,areaId:`deck`,position:[.82,1.38,2.22],interactionRadius:2.8,actionType:`toggle_string_lights`,labelEn:`Deck Edison Festoon Lights`,labelZh:`露台愛迪生串燈`,promptEn:`Toggle Deck String Lights`,promptZh:`開關露台愛迪生燈串`,animation:{kind:`emissive_and_sway`,pivot:[.82,1.38,2.22],axis:`z`,range:[-.025,.025],durationMs:600},portals:[],inspectPose:{inspectCameraPos:[2.45,1.75,5.15],inspectCameraTarget:[.65,2.28,2.65],fov:48}}];J.map(e=>e.nodeName);var he={Prop_Front_Door:J[0],Prop_Patio_Door:J[1],Prop_Fireplace:J[2],Prop_Main_Dimmer:J[3],Prop_Vinyl_Player:J[4],Prop_Study_PC:J[5],Prop_Desk_Lamp:J[6],Prop_Loft_Blinds:J[7],Prop_Bedside_Lamp:J[8],Prop_Pill_Box:J[9],Prop_Dumbbells:J[10],Prop_Garden_Lights:J[11],Prop_Weather_Station:J[12],Prop_Atrium_Pendant:J[13],Prop_Espresso_Bar:J[14],Prop_Wall_Clock:J[15],Prop_Terrace_Tub:J[16],Prop_Wellness_Mirror:J[17],Prop_String_Lights:J[18]},ge={Cabin_Static:{nodeName:`Cabin_Static`,purpose:`Permanent architectural shell, beveled obsidian plinth, foundation, interior cedar floors, walls, floating stairs, chimney stack, railings, bollard housings, and static furniture.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Roof_Detachable:{nodeName:`Roof_Detachable`,purpose:`Upper sloped monopitch roof (with chimney collar cutout and warm cedar soffit) + lower wellness pavilion canopy; lifts +4.8m along +Y in Cutaway mode.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Lights_Emissive:{nodeName:`Lights_Emissive`,purpose:`HDR emissive fixtures (10 recessed soffit pods, step LED strips, 8 bollard lamp heads, ceiling coves, lamp globes, monitor screens, hearth embers) driving selective bloom.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Window_Glass:{nodeName:`Window_Glass`,purpose:`Floor-to-ceiling architectural glass panes, sliding/terrace glazing, and mezzanine glass balustrades with low-roughness physical reflections.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Foliage_Crowns:{nodeName:`Foliage_Crowns`,purpose:`Seasonal canopies of pines, birches, maples, shrubs, and roof terrace planter driven by custom uSeason (0..4) shader uniform.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Tree_Trunks:{nodeName:`Tree_Trunks`,purpose:`Dark pine and silver birch trunks/branches isolated from seasonal leaf tinting.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Snow_Overlay:{nodeName:`Snow_Overlay`,purpose:`Winter snow cap geometry on roof eaves, roof terrace ledges, yard mounds, and rocks smoothly blended via uSnowAmount.`,castShadow:!1,receiveShadow:!0,visibleInRuntime:!0},Col_Walkable:{nodeName:`Col_Walkable`,purpose:`Invisible low-poly watertight collision proxy (floors, rampified stair slopes, walls with >=1.24m doorway cutouts, furniture blockers, plinth perimeter guard) indexed by three-mesh-bvh.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1}},_e={uvLayerName:`UV2`,gltfTexCoord:`TEXCOORD_1`,threeAttribute:`uv1`,resolution:[2048,2048],colorSpace:`linear`,channels:{R:{name:`AO`,description:`Cycles baked ambient occlusion (0.0 occluded crevice to 1.0 open exposure).`},G:{name:`SkyBounce`,description:`Cycles cool Nordic hemisphere sky bounce GI modulated by uDayFactor and seasonal sky tint.`},B:{name:`InteriorSpill`,description:`Cycles warm 2700K interior and soffit light spill GI modulated by interior dimmer, fireplace warmth, and night contrast.`}}},ve={isometric:{position:[14.5,11.2,15],target:[0,1.8,.2],fov:32,minDistance:8.5,maxDistance:32,minPolarAngle:.32,maxPolarAngle:1.38},cutaway:{position:[11.8,13.8,12.6],target:[0,2.1,-.4],fov:34,roofLiftY:4.8},interiorSpawn:{approachPosition:[-2.77,1.9,4.15],approachTarget:[-2.77,1.8,.6],spawnPosition:[-2.77,1.9,1.25],spawnTarget:[-1.8,1.82,-.6],spawnFloorY:.28,fov:62},areas:{living:{position:[-.8,4.6,8.6],target:[-2.2,1.65,.2],fov:38},study:{position:[10.4,3.8,-1.1],target:[2.8,1.45,-1.4],fov:38},wellness:{position:[7.8,3.9,7.6],target:[2.6,1.25,1.2],fov:38},loft:{position:[8.8,7.8,7.4],target:[1.8,4.15,-1.35],fov:38},deck:{position:[7.2,4.2,11.8],target:[.2,.85,3.8],fov:38}}},ye={eyeHeight:1.62,playerRadius:.34,playerHeight:1.8,stepHeight:.26,walkSpeed:2.8,sprintSpeed:4.4,gravity:-18,minDoorwayWidth:1.1,minDoorwayHeight:2.2,maxStairSlopeDeg:40,minHeadroom:2.2,plinthWalkBoundsXZ:{minX:-7.5,maxX:7.5,minZ:-7,maxZ:7}},be={worldBoundsXZ:{minX:-8,maxX:8,minZ:-7.5,maxZ:7.5,width:16,depth:15},floorSwitchY:2.25,plinthPolygon:[[-8,-7.5],[8,-7.5],[8,7.5],[-8,7.5]],roomPolygons:{living:{floorLevel:0,polygon:[[-4.4,-3.2],[.6,-3.2],[.6,2.2],[-4.4,2.2]]},study:{floorLevel:0,polygon:[[.6,-3.2],[4.4,-3.2],[4.4,.4],[.6,.4]]},wellness:{floorLevel:0,polygon:[[.6,.4],[4.4,.4],[4.4,2.2],[.6,2.2]]},loft:{floorLevel:1,polygon:[[-1.4,-3.2],[4.4,-3.2],[4.4,.4],[-1.4,.4]],terracePolygon:[[-4.4,-3.2],[-1.4,-3.2],[-1.4,-.2],[-4.4,-.2]]},deck:{floorLevel:0,polygon:[[-4.8,2.2],[4.4,2.2],[4.4,-2.4],[5.6,-2.4],[5.6,4.8],[-4.8,4.8]],stepsPolygon:[[-3.2,4.8],[3.6,4.8],[3.8,6.2],[-3,6.2]]}},stairPolygon:[[-1.72,.74],[-.72,.74],[-.72,-1.66],[.48,-1.66],[.48,1.94],[-1.72,1.94]],doorwaySegments:[{id:`Door_Front_Entry`,floorLevel:0,start:[-3.4,2.08],end:[-2.14,2.08]},{id:`Door_Patio_Sliding`,floorLevel:0,start:[1,2.08],end:[2.3,2.08]},{id:`Portal_Living_Study`,floorLevel:0,start:[.6,-2.9],end:[.6,-1.6]},{id:`Portal_Study_Wellness`,floorLevel:0,start:[.95,.4],end:[2.35,.4]},{id:`Portal_Loft_RoofTerrace`,floorLevel:1,start:[-1.28,-2.9],end:[-1.28,-1.66]}]},xe={schemaVersion:`2.0.0`,project:`Modern Nordic Dark-Timber & Glass Split-Level Cabin Diorama`,routeBase:`/home/`,coordinateSystem:fe,architecture:q,areas:pe,props:J,structuralGroups:ge,lightmapSpec:_e,cameraPresets:ve,walkConstraints:ye,minimap:be};function Se(e,t){let{minX:n,minZ:r,width:i,depth:a}=be.worldBoundsXZ;return[(e-n)/i,(t-r)/a]}function Ce(e,t,n){let r=r=>e>=r.min[0]&&e<=r.max[0]&&t>=r.min[1]&&t<=r.max[1]&&n>=r.min[2]&&n<=r.max[2];return t>=q.loftFloorY-.15&&r(me.loft.box3)?`loft`:r(me.study.box3)?`study`:r(me.wellness.box3)?`wellness`:r(me.living.box3)?`living`:`deck`}var we=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],Te=xe.props.map(e=>e.nodeName),Ee=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function De(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function Y(e){return Array.isArray(e)?e:[e]}function Oe(e,t){return Y(e.material).some(e=>t(e.name||``))}function ke(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||Oe(e,e=>e===`Mat_Int_Glass_Carafe`)}function Ae(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function je(e,t){return t||ke(e)||Ae(e)?!0:Oe(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function Me(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||Oe(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function Ne(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||Oe(e,e=>e===`Mat_Terrace_Tub_Water`)}function Pe(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof te?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Fe(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof te)return r;let i=null;return r.traverse(e=>{!i&&e instanceof te&&(i=e)}),i}function Ie(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=Y(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function Le(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Re(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof y&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var ze=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),Be=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Ve=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),He=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],Ue=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),We=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),Ge=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),Ke=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),qe=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),Je=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function Ye(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function Xe(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function Ze(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=Y(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Ve.has(t)||He.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>Ue.has(e)))return!1;let t=Ye(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(ze.has(e)||Be.some(t=>e.startsWith(t)))return!1;let c=Ye(e,i);if(a.length>0){if(a.every(e=>Ke.has(e))||a.every(e=>Ge.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>qe.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>We.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&Xe(c)||a.every(e=>!Je.has(e))&&c&&c.min.y>=.27&&Xe(c))return!1}return!0}function Qe(e,t,n,r){let i=e=>{e.lengthComputable&&e.total>0&&r(Math.min(1,e.loaded/e.total))};return e.loadAsync(t,i).catch(()=>(r(0),e.loadAsync(n,i)))}async function $e(e,t){let n=De(`models/nordic_cabin.glb`,e),r=De(`textures/cabin_lightmap.webp`,e),i=De(`textures/cabin_lightmap.png`,e),a=0,s=0,l=()=>{t&&t(Math.min(1,Math.max(0,a*.8+s*.2)))};await re.ready;let u=new U;u.setMeshoptDecoder(re);let d=new o,[f,p]=await Promise.all([u.loadAsync(n,e=>{e.lengthComputable&&e.total>0&&(a=Math.min(1,e.loaded/e.total),l())}),Qe(d,r,i,e=>{s=e,l()})]);a=1,s=1,l(),p.name=`cabin_lightmap`,p.channel=1,p.colorSpace=``,p.flipY=!1,p.generateMipmaps=!0,p.minFilter=P,p.magFilter=R,p.wrapS=ee,p.wrapT=ee,p.needsUpdate=!0;let m=f.scene;m.name=`Nordic_Cabin_Root`,m.updateMatrixWorld(!0);let h={};for(let e of we){let t=m.getObjectByName(e);if(t)h[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new c;t.name=e,m.add(t),h[e]=t}}let g={};for(let e of Te){let t=m.getObjectByName(e);if(t)g[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new c;t.name=e,m.add(t),g[e]=t}}let _=Pe(g.Prop_Vinyl_Player,m,`Prop_Vinyl_Platter`),v=Pe(g.Prop_Vinyl_Player,m,`Prop_Vinyl_Tonearm`),y=Pe(g.Prop_Pill_Box,m,`Prop_Pill_Box_Lid`),b=Pe(g.Prop_Weather_Station,m,`Prop_Weather_Anemometer`),x=Pe(g.Prop_Wall_Clock,m,`Clock_Hand_Hour`),S=Pe(g.Prop_Wall_Clock,m,`Clock_Hand_Minute`),C=Pe(g.Prop_Wall_Clock,m,`Clock_Hand_Second`),w=Fe(g.Prop_Terrace_Tub,m,`Terrace_Tub_Water`),T=Fe(g.Prop_Study_PC,m,`Emissive_PC_Screen_L`),E=Fe(g.Prop_Study_PC,m,`Emissive_PC_Screen_R`),D=[];(g.Prop_Loft_Blinds??m).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&D.push(e)}),D.sort((e,t)=>e.name.localeCompare(t.name));let O={};for(let e of Ee)O[e]=[];let k=[],A=new Set,j=[],M=new Set,N=new Map,I=new F,L=0;for(let e of we){let t=h[e],n=xe.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof te))return;let o=Ie(a),s=Ne(a),c=Me(a),l=ke(a),u=Ae(a),d=je(a,r);if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(c)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),M.has(a)||(M.add(a),j.push(a));else if(o!==null||i){let e=o??`cove`;A.has(a)||(A.add(a),Le(a,e,N),O[e].push(a),k.push(a)),a.castShadow=!1,a.receiveShadow=!1}else if(d){if(a.castShadow=!1,a.receiveShadow=!1,r||l||u){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of Y(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=Ze(a,e,t,n.castShadow,I);a.castShadow=r,a.receiveShadow=n.receiveShadow,r&&(L+=1)}})}h.Col_Walkable.visible=!1;let z=0;return m.traverse(e=>{e instanceof te&&!e.userData.skipLightmap&&!Ne(e)&&!Me(e)&&e.geometry.hasAttribute(`uv1`)&&(z+=1)}),{gltf:f,root:m,lightmapTexture:p,groups:h,props:g,propAnimNodes:{vinylPlatter:_,vinylTonearm:v,pillBoxLid:y,weatherAnemometer:b,blindSlats:D,clockHandHour:x,clockHandMinute:S,clockHandSecond:C,terraceTubWater:w,pcScreenLeft:T,pcScreenRight:E},emissives:O,emissiveMeshes:k,mirrorMeshes:j,uv1MeshCount:z,shadowCasterCount:L,dispose:()=>{let e=new Set,t=new Set,n=new Set;p.dispose(),n.add(p),m.traverse(r=>{if(r instanceof te){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of Y(r.material))Re(e,t,n)}})}}}var et=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,tt=`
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
`;function nt(e){return e<0?0:e>1?1:e}function rt(e){let t=nt(e);return t*t*(3-2*t)}function it(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=rt(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function at(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function ot(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function st(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function ct(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new S(e);return n.name=`bollard_pool_radial`,n.colorSpace=d,n.wrapS=ee,n.wrapT=ee,n.needsUpdate=!0,n}function lt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new S(e);return n.name=`plinth_contact_shadow`,n.colorSpace=d,n.wrapS=ee,n.wrapT=ee,n.needsUpdate=!0,n}var ut=`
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
`,dt=`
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
`,ft=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function pt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>0)for(let n of e.emissives.soffit){let e=new I;n.getWorldPosition(e),t.push(e)}else for(let e of q.soffitDownlights)t.push(new I(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>0)for(let t of e.emissives.sconces){let e=new I;t.getWorldPosition(e),n.push(e)}else for(let e of ft)n.push(new I(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),i=new E(1,1,24,1,!0);i.translate(0,-.5,0);let a=new Float32Array(r*2),o=new g(a,2);i.setAttribute(`aConeMeta`,o);let c={uApexColor:{value:new M(`#ffd498`)},uBaseColor:{value:new M(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},u=new l({name:`Mat_Volumetric_Light_Cones`,vertexShader:ut,fragmentShader:dt,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new s(i,u,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new h,p=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,o=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=0,a[p*2+1]=o,p+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=1,a[p*2+1]=.95,p+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=1,a[p*2+1]=.82,p+=1;return d.count=p,d.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{i.dispose(),u.dispose()}}}var mt=384,ht=192,gt=512,_t=256,vt=mt/gt,yt=.333,bt=1,xt=16,St=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Ct(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function wt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function Tt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Et(e,t){let n=new S(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=R,n.magFilter=R,n.wrapS=ee,n.wrapT=ee,n.colorSpace=d,n.needsUpdate=!0,n}function Dt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof ne?i.clone():new ne;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function Ot(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=mt,t.height=ht;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=mt,r.height=ht;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Et(t,`PC_Dashboard_Left_Live`),s=Et(r,`PC_Dashboard_Right_Live`),c=Dt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=Dt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(vt,0,0,vt,0,0);let i=gt,a=_t,o=e.time,s=nt(e.dayFactor),c=nt(e.mainLightDimmer),l=nt(e.hearthIntensity),u=Tt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Ct(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),Ct(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,Ct(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(wt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Ct(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:nt((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:nt((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,Ct(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Ct(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;Ct(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Ct(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(vt,0,0,vt,0,0);let n=gt,r=_t,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Ct(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Ct(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Ct(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Ct(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Ct(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=St.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=St[e],r=e===u-1?nt(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(nt(St[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Ct(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Ct(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Ct(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=nt(e.dayFactor),i=z.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>xt&&y===0))return;let u=e.reducedMotion?bt:yt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function kt(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof ne)){t.toneMapped=r===`pcScreen`;let e=t.color.clone(),n=r===`atriumPendant`?new M(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new M(`#463f38`):r===`stringBulbs`?new M(`#2b2724`):r===`wellnessHalo`?new M(`#202328`):r===`tubLed`?new M(`#182126`):r===`stepLed`?new M(`#231d19`):r===`hearth`?e.clone():new M(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new M(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function X(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:nt(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function At(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:nt(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function jt(t,n,i){let a=new c;a.name=`Cabin_Lighting_Rig`,t.add(a),n.shadowMap.enabled=!0,n.shadowMap.type=1,n.shadowMap.autoUpdate=!1,n.shadowMap.needsUpdate=!0;let o=new H(n);o.compileEquirectangularShader();let s=new W,u=o.fromScene(s,.04);s.dispose(),o.dispose(),t.environment=u.texture,t.environmentIntensity=.1,t.background=null;let d={uVoidColor:{value:new M(`#040406`)},uMidColor:{value:new M(`#0c0b10`)},uGlowInner:{value:new M(`#6c2f13`)},uGlowOuter:{value:new M(`#291207`)},uFloorBounce:{value:new M(`#261208`)},uGlowCenter:{value:new b(.14,.8)},uGlowRadii:{value:new b(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},f=new k(2,2),m=new l({name:`Mat_Backdrop_Void`,vertexShader:et,fragmentShader:tt,uniforms:d,depthWrite:!1,depthTest:!1,toneMapped:!1}),h=new te(f,m);h.name=`Backdrop_Void`,h.frustumCulled=!1,h.renderOrder=-1e3,h.castShadow=!1,h.receiveShadow=!1,a.add(h);let g=new r(9156338,.88);g.name=`Light_Key_Directional`,g.position.set(-11.5,13.5,9.5),g.target.position.set(0,1.4,0),g.castShadow=!0,g.shadow.mapSize.set(2048,2048),g.shadow.camera.left=-11,g.shadow.camera.right=11,g.shadow.camera.top=11,g.shadow.camera.bottom=-11,g.shadow.camera.near=1,g.shadow.camera.far=42,g.shadow.bias=-35e-5,g.shadow.normalBias=.025,g.shadow.radius=2.4,a.add(g),a.add(g.target);let _=new r(8301298,.94);_.name=`Light_Rim_Directional`,_.position.set(-13.5,9.6,-10.2),_.target.position.set(0,2.2,0),_.castShadow=!1,a.add(_),a.add(_.target);let v=new p(2901099,460038,.11);v.name=`Light_Hemisphere_Fill`,a.add(v);let y=new e(0xff6616,8,9.4,2);y.name=`Light_Interior_Hearth`,y.position.set(-3.22,1.04,.5),y.castShadow=!1,a.add(y);let x=new e(0xff9c42,8.4,13.2,2);x.name=`Light_Interior_LivingStudy`,x.position.set(.55,2.55,.18),x.castShadow=!1,a.add(x);let S=new e(0xffb25c,4.4,5.8,2);S.name=`Light_Interior_DeskLamp`,S.position.set(3.52,1.56,-1.96),S.castShadow=!1,a.add(S);let C=new e(0xffa248,7.6,10.5,2);C.name=`Light_Interior_Loft`,C.position.set(2.15,4.48,-1.25),C.castShadow=!1,a.add(C);let w=new e(0xffa754,3.4,6.8,2);w.name=`Light_Exterior_Terrace`,w.position.set(-2.75,4.22,-1.55),w.castShadow=!1,a.add(w);let T=new e(0xffaa4d,2.8,9.2,2);T.name=`Light_Exterior_StringLights`,T.position.set(.35,2.38,3.55),T.castShadow=!1,a.add(T);let E=ct(),D=new k(1.85,1.85),O=new N({name:`Mat_Bollard_Light_Pool`,map:E,color:new M(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),A=new c;A.name=`Garden_Bollard_Pools`;let j=[];for(let e of q.gardenBollards){let t=new te(D,O);t.name=`Pool_${e.id}`,t.rotation.x=-Math.PI*.5,t.position.set(e.position[0],e.position[1]+.045,e.position[2]),t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=2,A.add(t),j.push(t)}a.add(A);let P=lt(),F=new k(23.5,22.5),ee=new N({name:`Mat_Plinth_Contact_Shadow`,map:P,transparent:!0,opacity:.72,depthWrite:!1}),L=new te(F,ee);L.name=`Plinth_Contact_Shadow`,L.rotation.x=-Math.PI*.5,L.position.set(0,-.955,0),L.castShadow=!1,L.receiveShadow=!1,L.renderOrder=-10,a.add(L);for(let e of i.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof ne&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let R=Ot(i),B=kt(i),V=pt(i);a.add(V.mesh);let U={spring:{voidColor:new M(`#05060b`),midColor:new M(`#13111c`),glowInner:new M(`#5a2440`),glowOuter:new M(`#220e1e`),floorBounce:new M(`#15101a`)},summer:{voidColor:new M(`#03060c`),midColor:new M(`#0d1626`),glowInner:new M(`#13354f`),glowOuter:new M(`#08182a`),floorBounce:new M(`#0d1421`)},autumn:{voidColor:new M(`#040406`),midColor:new M(`#0c0b10`),glowInner:new M(`#6c2f13`),glowOuter:new M(`#291207`),floorBounce:new M(`#261208`)},winter:{voidColor:new M(`#03060d`),midColor:new M(`#0d1624`),glowInner:new M(`#15365e`),glowOuter:new M(`#0c192c`),floorBounce:new M(`#0e1726`)}},G={spring:{voidColor:new M(`#354f6c`),midColor:new M(`#8ba3b8`),glowInner:new M(`#d4b4a8`),glowOuter:new M(`#6f859c`),floorBounce:new M(`#3b4552`)},summer:{voidColor:new M(`#274d7a`),midColor:new M(`#7da5cc`),glowInner:new M(`#bfd6ea`),glowOuter:new M(`#5a86b3`),floorBounce:new M(`#364556`)},autumn:{voidColor:new M(`#1b2738`),midColor:new M(`#6f5a4c`),glowInner:new M(`#e8a258`),glowOuter:new M(`#5b3c2b`),floorBounce:new M(`#221d1c`)},winter:{voidColor:new M(`#32455c`),midColor:new M(`#869cb3`),glowInner:new M(`#b6cce0`),glowOuter:new M(`#5d748f`),floorBounce:new M(`#374250`)}},re=new M(`#8fb5ee`),ie=new M(`#84b0f2`),K=new M(`#8bb6f2`),ae=new M(`#9ec6fc`),oe=new M(`#fff1e0`),se=new M(`#fff7ed`),ce=new M(`#ffc482`),le=new M(`#dcebff`),ue=new I(-11.5,13.5,9.5),de=new I(-10.5,14.2,11),fe=new I(-9.6,16.2,11.4),pe=new I(-13.5,9.8,10.2),me=new I(-11.2,10.4,12.2),J=new M(`#7eaaf2`),he=new M(`#c9dcf2`),ge=new M(`#b8d6f7`),_e=new M(`#e0bfa0`),ve=new M(`#cde0f7`),ye=new M(`#2c446b`),be=new M(`#070506`),xe=new M(`#b7d0ea`),Se=new M(`#a8ccf0`),Ce=new M(`#d6b99c`),we=new M(`#c4d8ed`),Te=new M(`#362d26`),Ee=new M(`#ff4d12`),De=new M(`#ff6616`),Y=new M(`#ff9836`),Oe=new M(`#ffae52`),ke=new M(`#4be8dc`),Ae=new M(`#84df8e`),je=new M(`#ffce92`),Me=new M(`#e6f2ff`),Ne=new M(`#34ebdc`),Pe=new M(`#5be89d`),Fe=new M,Ie=new M,Le=new M,Re=new M,ze=new I,Be={spring:0,summer:0,autumn:1,winter:0},Ve=!1,He=`high`,Ue=!1,We=0,Ge=1,Ke=1,qe=1,Je=1,Ye=1,Xe=1,Ze=1,Qe=0,$e=2,rt=0,ut=n.shadowMap.enabled,dt=n.domElement.width,ft=n.domElement.height,mt=new I(NaN,NaN,NaN),ht=NaN,gt=NaN,_t=NaN,vt=NaN,yt,bt,xt=i.props.Prop_Front_Door??null,St=i.props.Prop_Patio_Door??null,Ct=i.groups.Roof_Detachable??null,wt=i.propAnimNodes.blindSlats[0]??null,Tt=xt?xt.rotation.y:0,Et=St?St.position.x:0,Dt=Ct?Ct.position.y:0,jt=!Ct||Ct.visible,Mt=wt?wt.rotation.x:0,Nt=!1,Pt=null,Ft=e=>{Nt=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Pt=window.matchMedia(`(prefers-reduced-motion: reduce)`),Nt=Pt.matches,Pt.addEventListener?.(`change`,Ft)}catch{Pt=null}let It=()=>{$e=Math.max($e,1),n.shadowMap.enabled&&(n.shadowMap.needsUpdate=!0)},Lt=()=>{let e=Ve||He===`low`,t=e?1024:2048;(g.shadow.mapSize.x!==t||g.shadow.mapSize.y!==t)&&(g.shadow.mapSize.set(t,t),g.shadow.map&&(g.shadow.map.dispose(),g.shadow.map=null),g.shadow.needsUpdate=!0),g.shadow.radius=e?1.8:2.4,$e=Math.max($e,2),n.shadowMap.enabled&&(n.shadowMap.needsUpdate=!0)},Rt=(e,t)=>{let n=t??He;Ue&&e===Ve&&n===He||(Ve=e,He=n,Lt())};return{group:a,keyLight:g,rimLight:_,hemiLight:v,backdropMesh:h,update:e=>{let r=nt(e.dayFactor),a=nt(e.mainLightDimmer),o=nt(e.hearthIntensity),s=nt(e.blindsOpen),c=nt(e.cutawayFactor),l=e.time,u=e.reducedMotion??Nt,f=e.atriumPendantOn!==!1,p=e.terraceTubOn!==!1,m=e.stringLightsOn!==!1,h=e.wellnessMirrorMode??1,b=h===0?0:1,E=+(h===2),D=0;if(!Ue)Rt(e.isMobile,e.perfTier),Ge=+!!e.deskLampOn,Ke=+!!e.bedsideLampOn,qe=+!!e.gardenLightsOn,Je=+!!f,Ye=+!!p,Xe=+!!m,Ze=b,Qe=E,We=l,Ue=!0;else{(e.isMobile!==Ve||e.perfTier!==void 0&&e.perfTier!==He)&&Rt(e.isMobile,e.perfTier),D=Math.min(.1,Math.max(0,l-We)),We=l;let t=1-Math.exp(-10*D);Ge+=(+!!e.deskLampOn-Ge)*t,Ke+=(+!!e.bedsideLampOn-Ke)*t,qe+=(+!!e.gardenLightsOn-qe)*t,Je+=(+!!f-Je)*t,Ye+=(+!!p-Ye)*t,Xe+=(+!!m-Xe)*t,Ze+=(b-Ze)*t,Qe+=(E-Qe)*t}let k=it(e.seasonValue,Be);at(Fe,U.spring.voidColor,U.summer.voidColor,U.autumn.voidColor,U.winter.voidColor,k),at(Ie,G.spring.voidColor,G.summer.voidColor,G.autumn.voidColor,G.winter.voidColor,k),d.uVoidColor.value.copy(Fe).lerp(Ie,r),at(Fe,U.spring.midColor,U.summer.midColor,U.autumn.midColor,U.winter.midColor,k),at(Ie,G.spring.midColor,G.summer.midColor,G.autumn.midColor,G.winter.midColor,k),d.uMidColor.value.copy(Fe).lerp(Ie,r),at(Fe,U.spring.glowInner,U.summer.glowInner,U.autumn.glowInner,U.winter.glowInner,k),at(Ie,G.spring.glowInner,G.summer.glowInner,G.autumn.glowInner,G.winter.glowInner,k),d.uGlowInner.value.copy(Fe).lerp(Ie,r),at(Fe,U.spring.glowOuter,U.summer.glowOuter,U.autumn.glowOuter,U.winter.glowOuter,k),at(Ie,G.spring.glowOuter,G.summer.glowOuter,G.autumn.glowOuter,G.winter.glowOuter,k),d.uGlowOuter.value.copy(Fe).lerp(Ie,r),at(Fe,U.spring.floorBounce,U.summer.floorBounce,U.autumn.floorBounce,U.winter.floorBounce,k),at(Ie,G.spring.floorBounce,G.summer.floorBounce,G.autumn.floorBounce,G.winter.floorBounce,k),d.uFloorBounce.value.copy(Fe).lerp(Ie,r),d.uDayFactor.value=r;let M=ot(.92,.86,1.12,.9,k);d.uGlowStrength.value=z.lerp(M,.72,r);let N=k.winter*r*.04;t.environmentIntensity=z.lerp(.1,.46,r)+N+c*.03,at(Fe,re,ie,K,ae,k),at(Ie,oe,se,ce,le,k),g.color.copy(Fe).lerp(Ie,r),st(ze,de,fe,pe,me,k),g.position.copy(ue).lerp(ze,r);let P=ot(.86,.82,.88,1.14,k),F=ot(2.85,2.95,3.1,2.75,k);g.intensity=z.lerp(P,F,r);let I=n.domElement.width,te=n.domElement.height;(I!==dt||te!==ft)&&(dt=I,ft=te,$e=Math.max($e,2));let L=n.shadowMap.enabled,ne=L&&!ut;if(ut=L,L){n.shadowMap.autoUpdate&&(n.shadowMap.autoUpdate=!1);let t=xt?xt.rotation.y:0,i=St?St.position.x:0,a=Ct?Ct.position.y:0,o=!Ct||Ct.visible,l=wt?wt.rotation.x:0,d=$e>0||ne||g.shadow.map===null||Number.isNaN(mt.x)||g.position.distanceToSquared(mt)>1e-8||Math.abs(e.seasonValue-ht)>1e-4||Math.abs(r-gt)>1e-4||Math.abs(c-_t)>1e-4||Math.abs(s-vt)>1e-4||e.frontDoorOpen!==void 0&&e.frontDoorOpen!==yt||e.patioDoorOpen!==void 0&&e.patioDoorOpen!==bt||Math.abs(t-Tt)>1e-4||Math.abs(i-Et)>1e-4||Math.abs(a-Dt)>1e-4||o!==jt||Math.abs(l-Mt)>1e-4;!d&&!u&&(rt+=D,rt>=(r>.08?He===`low`?.2:Ve?.14:.1:He===`low`?.5:Ve?.4:.25)&&(d=!0)),d&&(n.shadowMap.needsUpdate=!0,rt=0,$e>0&&--$e,mt.copy(g.position),ht=e.seasonValue,gt=r,_t=c,vt=s,e.frontDoorOpen!==void 0&&(yt=e.frontDoorOpen),e.patioDoorOpen!==void 0&&(bt=e.patioDoorOpen),Tt=t,Et=i,Dt=a,jt=o,Mt=l)}at(Le,he,ge,_e,ve,k),_.color.copy(J).lerp(Le,r),_.intensity=z.lerp(.94,.84,r),at(Re,xe,Se,Ce,we,k),v.color.copy(ye).lerp(Re,r),v.groundColor.copy(be).lerp(Te,r),v.intensity=z.lerp(.11,.44,r);let H=1-.58*r,W=o>.005?o**.78:0,q=o>.01?o**1.55:0,et=.55+.45*q,tt=1+et*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),ct=nt((tt-.82)/.38),lt=.38*W+.62*o;y.intensity=lt*8*tt*(1-.45*r),Fe.copy(Ee).lerp(De,q),y.color.copy(Fe).lerp(Y,ct*(.35+.65*q)),y.position.set(-3.22+.04*et*Math.sin(l*9.1),1.04+.03*et*Math.sin(l*11.4+.7),.5+.03*et*Math.cos(l*8.3)),x.intensity=(a*7.6+Je*1.15+lt*1.15)*H*(1+c*.28),S.intensity=Ge*4.4*(1-.48*r);let pt=a*.42+Ke*.58,Ot=1+(1-s)*.12;C.intensity=pt*7.6*H*Ot*(1+c*.28),w.intensity=(a*2.25+Ye*1.65)*(1-.72*r)*(1-.35*c);let kt=e.isMobile?2.1:2.8;T.intensity=Xe*kt*(1-.76*r);let Pt=1-.82*r,Ft=qe*.58*Pt;if(O.opacity=Ft,A.visible=Ft>.008,A.visible){let e=.86+.14*qe;for(let t=0;t<j.length;t+=1){let n=e*(1+.015*Math.sin(l*1.4+t*.9));j[t].scale.set(n,n,1)}}ee.opacity=z.lerp(.68,.84,r);let It=z.lerp(1,.36,r),Lt=z.lerp(1,.42,r),zt=z.lerp(1,.62,r),Bt=z.lerp(1,.58,r),Vt=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),Ht=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),Ut=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);X(B.hearth,W*3.55*Vt*zt);let Wt=o>.01;for(let e=0;e<i.emissives.flames.length;e+=1)i.emissives.flames[e].visible=Wt;X(B.flames,q*4.15*Ht*zt,q);let Gt=1-.58*c;X(B.soffit,a*3.45*It*Gt,a),X(B.stepLed,a*2.85*It,a),X(B.cove,a*2.85*It,a),X(B.dimmerHalo,(.32+.68*a)*2.35*Bt,.32+.68*a),X(B.floorLamp,a*2.95*Lt,a);let Kt=Math.max(qe*.9,a*.65);X(B.deckLantern,Kt*2.65*Ut*It,Kt),X(B.bollard,qe*4.9*It,qe),X(B.deskLamp,Ge*3.15*Lt,Ge),X(B.bedsideLamp,Ke*2.95*Lt,Ke);let qt=1.85*(.45+.55*a)*z.lerp(1,.58,r);X(B.atriumPendant,z.lerp(.04,qt,Je),Je);let Jt=z.lerp(1,.72,r);if(e.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);Fe.copy(Oe).lerp(ke,e);let t=(1.92+.56*e)*Jt;At(B.espressoLed,Fe,t,1)}else e.espressoCupReady?At(B.espressoLed,Ae,1.6*Jt,1):At(B.espressoLed,Oe,.9*Jt,.85);X(B.tubLed,z.lerp(2.3,.9,r)*Ye,Ye),Ie.copy(je).lerp(Me,Qe);let Yt=z.lerp(2.35,2.55,Qe),Xt=z.lerp(1.55,1.75,Qe);At(B.wellnessHalo,Ie,z.lerp(Yt,Xt,r)*Ze,Ze);let Zt=z.lerp(3,1.15,r);X(B.stringBulbs,z.lerp(.02,Zt,Xe),Xe);let Qt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);X(B.mantelCandles,Qt*z.lerp(1,.52,r),1),X(B.sconces,z.lerp(2.4,.5,r)*qe,qe),R.update(e,D,k);let $t=e.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);Le.copy(e.pillTakenToday?Pe:Ne),At(B.pillLed,Le,(e.pillTakenToday?1.85:2.25)*$t*Bt);let en=1+.1*Math.sin(l*2.2+1);X(B.weatherRing,2.45*en*Bt);let tn=e.vinylPlaying===!1?.45:1,nn=1+.06*Math.sin(l*2.6+.4);X(B.vinylLed,2.3*tn*nn*Bt);let rn=(1-r)*(1-c),an=(.25+.75*a)*nt(a/.05),on=Math.min(.05,.044*rn*an),sn=Math.min(.06,.052*rn*(.25+.75*a)*qe);V.uniforms.uSoffitAlpha.value=on,V.uniforms.uSconceAlpha.value=sn,V.mesh.visible=on>.002||sn>.002},setQuality:Rt,setPerfTier:e=>{Ue&&e===He||(He=e,Lt())},requestShadowUpdate:It,dispose:()=>{Pt?.removeEventListener?.(`change`,Ft),Pt=null,t.remove(a),t.environment===u.texture&&(t.environment=null),u.dispose(),V.dispose(),R.dispose(),f.dispose(),m.dispose(),D.dispose(),O.dispose(),E.dispose(),F.dispose(),ee.dispose(),P.dispose(),g.shadow.map&&(g.shadow.map.dispose(),g.shadow.map=null)}}}var Mt=1.08,Nt=.78,Pt=1.05,Ft=.26,It=.62,Lt=.3,Rt=.48;function zt(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function Bt(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=zt(o,a,i);e.toneMapping=0,e.toneMappingExposure=r?.exposure??Mt;let c=new oe(e,{frameBufferType:u,multisampling:s.multisampling});c.autoRenderToScreen=!1;let l=new ae(t,n);l.renderToScreen=!1;let d=new ue({mipmapBlur:!0,luminanceThreshold:r?.bloomThreshold??Pt,luminanceSmoothing:r?.bloomSmoothing??Ft,intensity:r?.bloomIntensity??Nt,radius:r?.bloomRadius??It,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale});d.luminancePass.resolution.scale=s.luminanceResolutionScale;let f=new K({mode:se.AGX}),p=new le({offset:r?.vignetteOffset??Lt,darkness:r?.vignetteDarkness??Rt}),m=new ce(n,d,f,p);m.renderToScreen=!0,c.addPass(l),c.addPass(m);let h=null,g=null,_=null,v=()=>_||(h=new K({mode:se.AGX}),g=new le({offset:p.offset,darkness:p.darkness}),_=new ce(n,h,g),_.renderToScreen=!0,_.enabled=!1,c.addPass(_),_),y=s.bloomEnabled;if(!y){let e=v();m.enabled=!1,e.enabled=!0}let b=!1,x=!1,S=(e,t)=>{if(x)return;let n=t??a;o=e,a=n;let r=zt(e,n,i);if(c.multisampling!==r.multisampling&&(c.multisampling=r.multisampling),y=r.bloomEnabled,r.bloomEnabled)d.mipmapBlurPass.levels!==r.bloomLevels&&(d.mipmapBlurPass.levels=r.bloomLevels),Math.abs(d.resolution.scale-r.bloomResolutionScale)>.001&&(d.resolution.scale=r.bloomResolutionScale),Math.abs(d.luminancePass.resolution.scale-r.luminanceResolutionScale)>.001&&(d.luminancePass.resolution.scale=r.luminanceResolutionScale),m.enabled=!0,_&&(_.enabled=!1);else{let e=v();m.enabled=!1,e.enabled=!0}};return{composer:c,bloomEffect:d,toneMappingEffect:f,vignetteEffect:p,render:r=>{x||(b?e.render(t,n):c.render(r))},resize:(e,t)=>{if(x)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));c.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(e.toneMappingExposure=t.exposure),t.bloomIntensity!==void 0&&(d.intensity=t.bloomIntensity),t.bloomThreshold!==void 0&&(d.luminanceMaterial.threshold=t.bloomThreshold),t.bloomSmoothing!==void 0&&(d.luminanceMaterial.smoothing=t.bloomSmoothing),t.bloomRadius!==void 0&&(d.mipmapBlurPass.radius=t.bloomRadius),t.vignetteOffset!==void 0&&(p.offset=t.vignetteOffset,g&&(g.offset=t.vignetteOffset)),t.vignetteDarkness!==void 0&&(p.darkness=t.vignetteDarkness,g&&(g.darkness=t.vignetteDarkness))},setQuality:S,setPerfTier:S,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>b||!y?0:d.mipmapBlurPass.levels,isBloomEnabled:()=>!b&&y,setBypass:t=>{b=t,e.toneMapping=t?6:0},isBypassed:()=>b,dispose:()=>{x||(x=!0,d.dispose(),f.dispose(),p.dispose(),m.dispose(),h?.dispose(),g?.dispose(),_?.dispose(),l.dispose(),c.dispose())}}}var Vt=new Set([`Cabin_Static`,`Roof_Detachable`,`Tree_Trunks`]),Ht=new Set([`Lights_Emissive`,`Col_Walkable`]),Ut=new M(`#4f76b8`),Wt=[new M(`#9cc4f0`),new M(`#86bcf4`),new M(`#a4b8d6`),new M(`#b6d2f5`)],Gt=[.85,.92,.78,.9],Kt=.24,qt=new M(1,.56,.22),Jt=new M(1,.36,.09),Yt=new M,Xt=new M,Zt=new I,Qt=new I,$t=new I,en=new I;function tn(e){return e<0?0:e>1?1:e}function nn(e,t,n){let r=tn((n-e)/(t-e));return r*r*(3-2*r)}function rn(e){return(e%4+4)%4}function an(e){return e<=.92?1-nn(.38,.88,e):e>=3.25?nn(3.3,3.85,e):0}function on(e){return e<2?0:e<=3?nn(2.15,2.95,e):1-nn(3.05,3.88,e)}function sn(e){return e<2.2?0:e<=3?nn(2.3,2.96,e):1-nn(3.04,3.7,e)}var cn=`
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}
`,ln=`
${cn}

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
`,un=`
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
`,dn=`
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
`,fn=`
#ifdef USE_ALPHATEST
  float foliageCutoff = alphaTest;
  if ( uSpecies > 3.5 ) {
    foliageCutoff = mix( 1.05, alphaTest, smoothstep( 0.12, 0.44, uSpringWeight ) );
  } else if ( uIsDeciduous > 0.5 && uWinterWeight > 0.004 ) {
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
`,pn=`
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
`;function mn(){let e=q.floors.groundCabin.box,t=q.floors.loftMezzanine.footprint,n=q.roof.slopePlane,r=q.groundCeilingY,i=(e.min[0]+.04).toFixed(3),a=(e.max[0]-.04).toFixed(3),o=(e.min[2]+.04).toFixed(3),s=(e.max[2]-.12).toFixed(3),c=(e.min[1]-.06).toFixed(3),l=(r+.1).toFixed(3),u=(t.min[0]+.04).toFixed(3),d=(t.max[0]-.04).toFixed(3),f=(t.min[2]+.04).toFixed(3),p=(t.max[2]-.12).toFixed(3),m=(r+.04).toFixed(3),h=i,g=s,_=n.referenceZ.toFixed(4);return`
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
`}var hn=mn();function gn(e,t){let n=e.getAttribute(`position`),r=n.count,i=new Float32Array(r*3),a=new Int32Array(r);for(let e=0;e<r;e++)a[e]=e;let o=e=>{let t=e;for(;a[t]!==t;)t=a[t];let n=e;for(;a[n]!==t;){let e=a[n];a[n]=t,n=e}return t},s=(e,t)=>{let n=o(e),r=o(t);n!==r&&(a[r]=n)},c=new Map;for(let e=0;e<r;e++){Zt.fromBufferAttribute(n,e).applyMatrix4(t);let r=Zt.x,a=Zt.y,o=Zt.z;i[e*3]=r,i[e*3+1]=a,i[e*3+2]=o;let l=`${Math.round(r*500)},${Math.round(a*500)},${Math.round(o*500)}`,u=c.get(l);u===void 0?c.set(l,e):s(u,e)}let l=e.getIndex();if(l){let e=l.array;for(let t=0;t+2<e.length;t+=3){let n=e[t],r=e[t+1],i=e[t+2];s(n,r),s(r,i)}}else for(let e=0;e+2<r;e+=3)s(e,e+1),s(e+1,e+2);let u=new Map,d=new Int32Array(r),f=0;for(let e=0;e<r;e++){let t=o(e),n=u.get(t);n===void 0&&(n=f++,u.set(t,n)),d[e]=n}return{componentOf:d,componentCount:f,worldPositions:i}}function _n(e,t,n){if(t.hasAttribute(`aFoliageMeta`))return;let r=t.getAttribute(`position`);if(!r)return;let i=r.count,{componentOf:a,componentCount:o,worldPositions:s}=gn(t,e.matrixWorld),c=1/0,l=-1/0,u=new Float64Array(o),d=new Float64Array(o),f=new Float64Array(o),p=new Float32Array(o),m=new Float32Array(o),h=new Uint32Array(o);p.fill(1/0),m.fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3+1];t<c&&(c=t),t>l&&(l=t);let n=a[e];u[n]=u[n]+r.getX(e),d[n]=d[n]+r.getY(e),f[n]=f[n]+r.getZ(e),t<p[n]&&(p[n]=t),t>m[n]&&(m[n]=t),h[n]=h[n]+1}let g=Math.max(l-c,.25),_=new Float32Array(o*3);for(let e=0;e<o;e++){let t=1/Math.max(1,h[e]);_[e*3]=u[e]*t,_[e*3+1]=d[e]*t,_[e*3+2]=f[e]*t}let v=new Float32Array(i*4),y=n===3||n===4;for(let e=0;e<i;e++){let t=s[e*3+1],n=a[e],r=tn((t-c)/g),i;if(y){let e=Math.max(m[n]-p[n],.08),a=tn((t-p[n])/e);i=a*a*(.36+.34*r)}else i=.28+.72*r;let o=e*4;v[o]=_[n*3],v[o+1]=_[n*3+1],v[o+2]=_[n*3+2],v[o+3]=i}t.setAttribute(`aFoliageMeta`,new x(v,4))}function vn(e,t){if(t.hasAttribute(`aSnowBaseY`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,i=new Float32Array(r),{componentOf:a,componentCount:o,worldPositions:s}=gn(t,e.matrixWorld);if(o>1){let e=new Float32Array(o);e.fill(1/0);for(let t=0;t<r;t++){let r=a[t],i=n.getY(t);i<e[r]&&(e[r]=i)}for(let t=0;t<r;t++)i[t]=e[a[t]]}else{let e=new Map,t=Array(r);for(let i=0;i<r;i++){let r=s[i*3],a=s[i*3+2],o=`${Math.round(r*200)},${Math.round(a*200)}`;t[i]=o;let c=n.getY(i),l=e.get(o);(l===void 0||c<l)&&e.set(o,c)}for(let a=0;a<r;a++)i[a]=e.get(t[a])??n.getY(a)}t.setAttribute(`aSnowBaseY`,new x(i,1))}function yn(e,t){if(t.hasAttribute(`aPaneMetrics`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,{componentOf:i,componentCount:a,worldPositions:o}=gn(t,e.matrixWorld),s=1/0,c=-1/0,l=1/0,u=-1/0,d=1/0,f=-1/0,p=new Float32Array(a),m=new Float32Array(a),h=new Float32Array(a),g=new Float32Array(a),_=new Float32Array(a),v=new Float32Array(a);p.fill(1/0),m.fill(-1/0),h.fill(1/0),g.fill(-1/0),_.fill(1/0),v.fill(-1/0);for(let e=0;e<r;e++){let t=o[e*3],n=o[e*3+1],r=o[e*3+2],a=i[e];t<p[a]&&(p[a]=t),t>m[a]&&(m[a]=t),n<h[a]&&(h[a]=n),n>g[a]&&(g[a]=n),r<_[a]&&(_[a]=r),r>v[a]&&(v[a]=r),t<s&&(s=t),t>c&&(c=t),n<l&&(l=n),n>u&&(u=n),r<d&&(d=r),r>f&&(f=r)}let y=Math.max(c-s,.25),b=Math.max(u-l,.25),S=Math.max(f-d,.25),C=new Float32Array(r*4);for(let e=0;e<r;e++){let t=o[e*3],n=o[e*3+1],r=o[e*3+2],a=i[e],c=m[a]-p[a],u=g[a]-h[a],f=v[a]-_[a],x,w,T,E;if(u>=.08&&Math.max(c,f)>=.08){let e=c>=f;T=e?c:f,E=u,x=tn(((e?t:r)-(e?p[a]:_[a]))/T),w=tn((n-h[a])/E)}else{let e=y>=S;T=e?y:S,E=b,x=tn(((e?t:r)-(e?s:d))/T),w=tn((n-l)/E)}let D=e*4;C[D]=x,C[D+1]=w,C[D+2]=T,C[D+3]=E}t.setAttribute(`aPaneMetrics`,new x(C,4))}function bn(e,t){if(t.hasAttribute(`aStairGlassEdge`))return;let n=t.getAttribute(`position`),r=t.getAttribute(`normal`);if(!n)return;let i=n.count,{componentOf:a,componentCount:o,worldPositions:s}=gn(t,e.matrixWorld),c=new Float32Array(o).fill(1/0),l=new Float32Array(o).fill(-1/0),u=new Float32Array(o).fill(1/0),d=new Float32Array(o).fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3],n=s[e*3+2],r=a[e];t<c[r]&&(c[r]=t),t>l[r]&&(l[r]=t),n<u[r]&&(u[r]=n),n>d[r]&&(d[r]=n)}let f=new Float32Array(o).fill(1/0),p=new Float32Array(o).fill(-1/0),m=new Float32Array(o).fill(1/0),h=new Float32Array(o).fill(-1/0);for(let e=0;e<i;e++){let t=s[e*3],n=s[e*3+1],r=s[e*3+2],i=a[e],o=l[i]-c[i]>=d[i]-u[i];(o?t:r)<.5*(o?c[i]+l[i]:u[i]+d[i])?(n<f[i]&&(f[i]=n),n>p[i]&&(p[i]=n)):(n<m[i]&&(m[i]=n),n>h[i]&&(h[i]=n))}let g=new Float32Array(i*4);for(let t=0;t<i;t++){let n=s[t*3],i=s[t*3+1],o=s[t*3+2],_=a[t],v=l[_]-c[_],y=d[_]-u[_],b=v>=y,x=Math.max(b?v:y,.25),S=tn(((b?n:o)-(b?c[_]:u[_]))/x),C=f[_]+(m[_]-f[_])*S,w=p[_]+(h[_]-p[_])*S,T=tn((i-C)/Math.max(w-C,.08)),E=0;r&&(Zt.fromBufferAttribute(r,t).transformDirection(e.matrixWorld),Math.abs(b?Zt.z:Zt.x)<.72&&(E=1));let D=t*4;g[D]=E,g[D+1]=S,g[D+2]=T,g[D+3]=x}t.setAttribute(`aStairGlassEdge`,new x(g,4))}function Z(e,t,n){return e.includes(t)?e.replace(t,n):e}function xn(e,t,n){if(e.userData.__seasonStaticPatched)return;e.userData.__seasonStaticPatched=!0,e.lightMap=t,e.lightMapIntensity=0,(e.name===`Mat_Basalt_Stone`||e.name===`Mat_Basalt_Charcoal`)&&(e.envMapIntensity=Math.min(e.envMapIntensity,.78),e instanceof B&&(e.specularIntensity=Math.min(e.specularIntensity,.54),e.clearcoat=0));let r=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${r}|nordic-season-static-v3`;let i=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{i&&i(e,t),e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uRainIntensity=n.uRainIntensity,e.uniforms.uStringLightsGlow=n.uStringLightsGlow,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uGardenGlow=n.uGardenGlow,e.uniforms.uBlindsOpen=n.uBlindsOpen,e.uniforms.uSkyBounceColor=n.uSkyBounceColor,e.uniforms.uSkyBounceStrength=n.uSkyBounceStrength,e.uniforms.uWarmSpillColor=n.uWarmSpillColor,e.uniforms.uHearthSpillColor=n.uHearthSpillColor,e.vertexShader=Z(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Z(e.vertexShader,`#include <worldpos_vertex>`,`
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
`),e.fragmentShader=Z(e.fragmentShader,`#include <common>`,`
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

${ln}
${hn}
`),e.fragmentShader=Z(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 seasonLm = vec3( 1.0, 0.0, 0.0 );
#ifdef USE_LIGHTMAP
  seasonLm = texture2D( lightMap, vLightMapUv ).rgb;
#endif

float seasonExtMask = seasonExteriorMask( vSeasonWorldPos );
vec3 seasonEffNormal = vec3( 0.0, 1.0, 0.0 );
float seasonSnowMask = 0.0;
float seasonWetMask = 0.0;

if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  seasonEffNormal = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
  if ( !gl_FrontFacing ) {
    seasonEffNormal = -seasonEffNormal;
  }

  // Uniform branch: Spring / Summer / Autumn skip ALL snow FBM & micro-melt ALU completely!
  if ( uWinterWeight > 0.004 ) {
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

  // Subtle exterior wet darkening only when raining on unfrozen surfaces
  if ( uRainIntensity > 0.004 ) {
    if ( seasonExtMask > 0.001 ) {
      float wetUp = smoothstep( 0.12, 0.80, dot( seasonEffNormal, vec3( 0.0, 1.0, 0.0 ) ) );
      seasonWetMask = uRainIntensity * seasonExtMask * wetUp * ( 1.0 - seasonSnowMask ) * ( 1.0 - smoothstep( 0.35, 0.85, uWinterWeight ) );
      diffuseColor.rgb *= mix( 1.0, 0.86, seasonWetMask );
    }
  }
}
`),e.fragmentShader=Z(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, max( 0.16, roughnessFactor * 0.52 ), seasonWetMask * 0.65 );
}
`),e.fragmentShader=Z(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
}
`),e.fragmentShader=Z(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
  irradiance += uSkyBounceColor * ( seasonLm.g * uSkyBounceStrength );
#endif
`),e.fragmentShader=Z(e.fragmentShader,`#include <aomap_fragment>`,`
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

// Uniform branch: Spring / Summer / Autumn skip ALL 240Hz crystal-glint & snow-rim ALU!
if ( uWinterWeight > 0.004 ) {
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
}
`)},e.needsUpdate=!0}function Sn(e,t,n,r){if(e.userData.__seasonFoliagePatched)return;e.userData.__seasonFoliagePatched=!0,e.color.setRGB(1,1,1),e.side=2,e.alphaTest=.45,e.transparent=!1,e.alphaToCoverage=r;let i=+(t===1||t===2),a={value:t},o={value:i},s=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${s}|nordic-season-foliage-v3`;let c=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{c&&c(e,t),e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uSpringWeight=n.uSpringWeight,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uSpecies=a,e.uniforms.uIsDeciduous=o,e.vertexShader=Z(e.vertexShader,`#include <common>`,`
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

${cn}
`),e.vertexShader=Z(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vSeasonTipFactor = aFoliageMeta.w;
${dn}
`),e.vertexShader=Z(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonFolWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonFolWp.xyz;
vec3 seasonFolNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonFolNormRaw ) > 1e-5 ? normalize( seasonFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=Z(e.fragmentShader,`#include <common>`,`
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

${ln}
${un}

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
`),e.fragmentShader=Z(e.fragmentShader,`#include <color_fragment>`,`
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
if ( uWinterWeight > 0.004 ) {
  if ( uSpecies < 3.5 ) {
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
}
`),e.fragmentShader=Z(e.fragmentShader,`#include <alphatest_fragment>`,fn),e.fragmentShader=Z(e.fragmentShader,`#include <normal_fragment_begin>`,`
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
`),e.fragmentShader=Z(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
}
`),e.fragmentShader=Z(e.fragmentShader,`#include <aomap_fragment>`,`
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

// 3) Winter frost crystal micro-glints & cool moonlight rim (uniform-guarded: 0 ALU outside Winter!)
if ( uWinterWeight > 0.004 ) {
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
}
`)},e.needsUpdate=!0}function Cn(e,t,n){let r=new D({depthPacking:v,map:e,alphaTest:.45,side:2});r.name=`Mat_Foliage_Depth_S${t}`;let i=+(t===1||t===2),a={value:t},o={value:i};return r.customProgramCacheKey=()=>`nordic-season-foliage-depth-v2`,r.onBeforeCompile=e=>{e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uSpringWeight=n.uSpringWeight,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uSpecies=a,e.uniforms.uIsDeciduous=o,e.vertexShader=Z(e.vertexShader,`#include <common>`,`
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

${cn}
`),e.vertexShader=Z(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
${dn}
vSeasonWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
`),e.fragmentShader=Z(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uSeason;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${ln}
`),e.fragmentShader=Z(e.fragmentShader,`#include <alphatest_fragment>`,fn)},r.needsUpdate=!0,r}function wn(e,t){if(e.userData.__seasonSnowPatched)return;e.userData.__seasonSnowPatched=!0,e.color.set(`#eaf2fa`),e.roughness=.84,e.metalness=0,e.transparent=!0,e.opacity=0,e.depthWrite=!1;let n=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${n}|nordic-season-snowcap-v2`;let r=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{r&&r(e,n),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uSnowScaleY=t.uSnowScaleY,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=Z(e.vertexShader,`#include <common>`,`
#include <common>
attribute float aSnowBaseY;
uniform float uSnowScaleY;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Z(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
float capScaleY = mix( 0.001, 1.0, uSnowScaleY );
transformed.y = aSnowBaseY + ( transformed.y - aSnowBaseY ) * capScaleY;
`),e.vertexShader=Z(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonSnowWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonSnowWp.xyz;
vec3 seasonSnowNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonSnowNormRaw ) > 1e-5 ? normalize( seasonSnowNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=Z(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${ln}
`),e.fragmentShader=Z(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
if ( uWinterWeight > 0.004 ) {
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
}
`)},e.needsUpdate=!0}function Tn(e){let t=new B({name:`Mat_Glass_Arch_Refined`,color:new M(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-fresnel-v2b`,t.onBeforeCompile=t=>{t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Z(t.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldNormal;
`),t.vertexShader=Z(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec3 refinedGlassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( refinedGlassNormRaw ) > 1e-5 ? normalize( refinedGlassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),t.fragmentShader=Z(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec3 vSeasonWorldNormal;
`),t.fragmentShader=Z(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function En(e){let t=new B({name:`Mat_Glass_Arch_Refined`,color:new M(`#203142`),transparent:!0,opacity:.075,roughness:.03,metalness:.08,reflectivity:.92,ior:1.52,clearcoat:.92,clearcoatRoughness:.02,envMapIntensity:.58,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-stair-balustrade-v3`,t.onBeforeCompile=t=>{t.uniforms.uDayFactor=e.uDayFactor,t.uniforms.uInteriorWarmth=e.uInteriorWarmth,t.uniforms.uFireplaceGlow=e.uFireplaceGlow,t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Z(t.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aStairGlassEdge;
varying vec4 vStairGlassEdge;
`),t.vertexShader=Z(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vStairGlassEdge = aStairGlassEdge;
`),t.fragmentShader=Z(t.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec4 vStairGlassEdge;
`),t.fragmentShader=Z(t.fragmentShader,`#include <opaque_fragment>`,`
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
`)},t.needsUpdate=!0,t}function Dn(e,t){if(e.userData.__seasonMirrorPatched)return;e.userData.__seasonMirrorPatched=!0,e.lightMap=null,e.lightMapIntensity=0,e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58,e instanceof B&&(e.clearcoat=Math.max(e.clearcoat,.45),e.clearcoatRoughness=Math.min(e.clearcoatRoughness||.04,.04),e.reflectivity=1);let n=e.customProgramCacheKey?e.customProgramCacheKey():``;e.customProgramCacheKey=()=>`${n}|nordic-mirror-reflective-v3b`;let r=e.onBeforeCompile;e.onBeforeCompile=(e,n)=>{r&&r(e,n),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=Z(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=Z(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 mirrorWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = mirrorWp.xyz;
vec3 mirrorNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( mirrorNormRaw ) > 1e-5 ? normalize( mirrorNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),e.fragmentShader=Z(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.fragmentShader=Z(e.fragmentShader,`#include <aomap_fragment>`,`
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
`)},e.needsUpdate=!0}function On(e){let t=new B({name:`Mat_Glass_Exterior_Weather`,color:new M(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2});return t.customProgramCacheKey=()=>`nordic-glass-exterior-weather-v3`,t.onBeforeCompile=t=>{t.uniforms.uTime=e.uTime,t.uniforms.uDayFactor=e.uDayFactor,t.uniforms.uWinterWeight=e.uWinterWeight,t.uniforms.uRainIntensity=e.uRainIntensity,t.uniforms.uCutawayFactor=e.uCutawayFactor,t.uniforms.uInteriorWarmth=e.uInteriorWarmth,t.uniforms.uFireplaceGlow=e.uFireplaceGlow,t.uniforms.uGlassBaseOpacity=e.uGlassBaseOpacity,t.uniforms.uGlassFresnelBoost=e.uGlassFresnelBoost,t.vertexShader=Z(t.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aPaneMetrics;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),t.vertexShader=Z(t.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vPaneMetrics = aPaneMetrics;
vec4 glassWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = glassWp.xyz;
vec3 glassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( glassNormRaw ) > 1e-5 ? normalize( glassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),t.fragmentShader=Z(t.fragmentShader,`#include <common>`,`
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

${ln}
${pn}
`),t.fragmentShader=Z(t.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
float cutawayGlassAtten = mix( 1.0, 0.65, uCutawayFactor );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );

vec2 paneXY = vec2( 0.0 );
float glassFrostMask = 0.0;
float glassRainMask = 0.0;
float glassRainCoolRim = 0.0;
float glassRainWarmGlint = 0.0;

// Uniform weather guard: clear Spring/Summer/Autumn skip ALL frost-rim & dual-layer rain ALU!
if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  float paneU = clamp( vPaneMetrics.x, 0.0, 1.0 );
  float paneV = clamp( vPaneMetrics.y, 0.0, 1.0 );
  float paneW = max( vPaneMetrics.z, 0.25 );
  float paneH = max( vPaneMetrics.w, 0.25 );
  paneXY = vec2( paneU * paneW, paneV * paneH );

  // --- A. Winter Frost Rim (bottom sill localV < 0.22 & outer corners/edges; central 70%+ crystal clear!) ---
  if ( uWinterWeight > 0.004 ) {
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
  if ( uRainIntensity > 0.004 ) {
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
}
`),t.fragmentShader=Z(t.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.62, glassFrostMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.018, clamp( glassRainMask, 0.0, 1.0 ) );
}
`),t.fragmentShader=Z(t.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
float baseGlassAlpha = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * cutawayGlassAtten;

float frostAlphaAdd = 0.0;
float rainAlphaAdd = 0.0;

if ( uWinterWeight > 0.004 || uRainIntensity > 0.004 ) {
  float warmInteriorDrive = clamp( uInteriorWarmth * 0.72 + uFireplaceGlow * 0.28, 0.0, 1.0 ) * ( 1.0 - 0.62 * uDayFactor );

  // Winter Frost Rim radiance & crystalline micro-glints
  if ( uWinterWeight > 0.004 ) {
    if ( glassFrostMask > 0.004 ) {
      vec3 glassViewRaw = cameraPosition - vSeasonWorldPos;
      vec3 glassViewDirW = length( glassViewRaw ) > 1e-5 ? normalize( glassViewRaw ) : vec3( 0.0, 0.0, 1.0 );
      vec3 frostCell = floor( vec3( paneXY * 42.0, 0.0 ) + glassViewDirW * 1.65 );
      float frostGlint = smoothstep( 0.89, 0.995, seasonHash31( frostCell ) ) * glassFrostMask;
      vec3 frostBaseTint = mix( vec3( 0.56, 0.74, 0.94 ), vec3( 0.90, 0.95, 1.0 ), uDayFactor );
      vec3 frostWarmGlow = vec3( 1.0, 0.72, 0.42 ) * warmInteriorDrive * 0.38;
      vec3 frostRadiance = frostBaseTint * mix( 0.46, 0.92, uDayFactor ) + frostWarmGlow + vec3( 0.88, 0.96, 1.0 ) * frostGlint * 0.52;
      outgoingLight = mix( outgoingLight, frostRadiance, clamp( glassFrostMask * 0.78, 0.0, 0.85 ) );
      frostAlphaAdd = glassFrostMask * 0.44;
    }
  }

  // Rain streaks & condensation beads catching warm interior amber & cool moonlit rim
  if ( uRainIntensity > 0.004 ) {
    if ( glassRainMask > 0.004 ) {
      vec3 coolMoonRim = vec3( 0.68, 0.85, 1.0 ) * mix( 0.42, 0.78, uDayFactor ) * glassRainCoolRim;
      vec3 warmAmberBead = vec3( 1.0, 0.64, 0.28 ) * ( 0.22 + 0.78 * warmInteriorDrive ) * glassRainWarmGlint * 0.72;
      outgoingLight += coolMoonRim * 0.95 + warmAmberBead * 1.15;
      rainAlphaAdd = clamp( glassRainMask * 0.34, 0.0, 0.34 );
    }
  }
}

outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( baseGlassAlpha + frostAlphaAdd + rainAlphaAdd, 0.03, 0.72 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`)},t.needsUpdate=!0,t}function kn(e,t){let n=e,r=e.name;for(;n&&n!==t;){if(n.name===`Cabin_Static`||n.name===`Roof_Detachable`||n.name===`Tree_Trunks`||n.name===`Foliage_Crowns`||n.name===`Snow_Overlay`||n.name===`Window_Glass`||n.name===`Lights_Emissive`||n.name===`Col_Walkable`)return n.name;n.name&&(r=n.name),n=n.parent}return r}function An(e,t){if(e===`Mat_Foliage_Blooms`)return 4;if(e===`Mat_Foliage_Maple`)return 1;if(e===`Mat_Foliage_Birch`)return 2;if(e===`Mat_Foliage_Shrub`)return 3;if(e===`Mat_Foliage_Pine`)return 0;let n=`${e} ${t}`.toLowerCase();return n.includes(`bloom`)?4:n.includes(`maple`)?1:n.includes(`birch`)?2:n.includes(`shrub`)||n.includes(`grass`)||n.includes(`planter`)?3:0}function jn(e,t){let n=e;for(;n&&n!==t;){if(n.name===`Prop_Fireplace`||n.name.startsWith(`Prop_Fireplace`))return!0;n=n.parent}return!1}function Mn(e,t){let n=t.getIndex(),r=t.getAttribute(`position`);if(!n||!r)return 0;let i=[];if(Array.isArray(e.material)){if(t.groups.length>0)for(let r of t.groups)e.material[r.materialIndex??0]?.name===`Mat_Basalt_Stone`&&i.push([r.start,Math.min(n.count,r.start+r.count)]);else e.material.some(e=>e?.name===`Mat_Basalt_Stone`)&&i.push([0,n.count])}else e.material?.name===`Mat_Basalt_Stone`&&i.push([0,n.count]);if(i.length===0)return 0;let a=n.array,o=e.matrixWorld,s=0;for(let[e,t]of i)for(let n=e;n+2<t;n+=3){let e=a[n],t=a[n+1],i=a[n+2];if(e===t||t===i||e===i||(Qt.fromBufferAttribute(r,e).applyMatrix4(o),Qt.y<.268||Qt.y>.286)||($t.fromBufferAttribute(r,t).applyMatrix4(o),$t.y<.268||$t.y>.286)||(en.fromBufferAttribute(r,i).applyMatrix4(o),en.y<.268||en.y>.286))continue;let c=Math.max(Qt.x,$t.x,en.x)-Math.min(Qt.x,$t.x,en.x),l=Math.max(Qt.z,$t.z,en.z)-Math.min(Qt.z,$t.z,en.z);(c>2||l>2)&&(a[n]=0,a[n+1]=0,a[n+2]=0,s++)}return s>0&&(n.needsUpdate=!0),s}function Nn(e){return e.name===`Glass_Exterior_Panes`||e.parent?.name===`Glass_Exterior_Panes`}function Pn(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function Fn(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Espresso_Glass_Carafe`||r===`Espresso_Glass_Carafe`||n===`Deck_Lantern_Glass`||r===`Deck_Lantern_Glass`||t!==void 0&&t.name===`Mat_Int_Glass_Carafe`}function In(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Wellness_Mirror_Frame_Mirror`||r===`Wellness_Mirror_Frame_Mirror`||e.userData.isReflectiveMirror===!0?!0:t?t.name===`Mat_Mirror_Reflective`||t.name.startsWith(`Mat_Mirror_Reflective__`):!1}function Ln(e){return e.name===`Mat_Glass_Arch`||e.name===`Mat_Glass_Arch_Refined`||e.name===`Mat_Glass_Exterior_Weather`||e.name===`Mat_Int_Glass_Carafe`}function Rn(e){return!!(e.name.startsWith(`Mat_Emissive_`)||e.name===`Mat_Collider`||e.name===`Mat_Terrace_Tub_Water`||e.name===`Mat_Mirror_Reflective`||e.name.startsWith(`Mat_Mirror_Reflective__`)||e instanceof ne&&e.emissiveIntensity>.5&&(e.emissive.r>.05||e.emissive.g>.05||e.emissive.b>.05))}function zn(e,t,n){let r=n?.isMobile??!1,i=n?.perfTier??(r?`balanced`:`high`),a=!r&&i!==`low`;e.updateWorldMatrix(!0,!0),e.updateMatrixWorld(!0),t.channel=1,t.colorSpace=``,t.flipY=!1,t.wrapS=ee,t.wrapT=ee,t.needsUpdate=!0;let o={uTime:{value:0},uSeason:{value:2},uDayFactor:{value:0},uSpringWeight:{value:0},uWinterWeight:{value:0},uDeciduousShrink:{value:0},uSnowScaleY:{value:.001},uWindStrength:{value:1},uRainIntensity:{value:0},uCutawayFactor:{value:0},uStringLightsGlow:{value:1},uInteriorWarmth:{value:1},uFireplaceGlow:{value:1},uGardenGlow:{value:1},uBlindsOpen:{value:1},uSkyBounceColor:{value:Ut.clone()},uSkyBounceStrength:{value:Kt},uWarmSpillColor:{value:qt.clone()},uHearthSpillColor:{value:Jt.clone()},uGlassBaseOpacity:{value:.045},uGlassFresnelBoost:{value:.24}},s=Tn(o),c=En(o),l=On(o),u=[s,c,l],d=new Map,f=[],p=new Set,m=new Set,h=[],g=[],_=null,v=0,y=0,b=0,x=0,S=0,C=0,w=0,T=0,E=0,D=0,O=(e,t)=>{let n=`${e}::${t?.uuid??`none`}`,r=d.get(n);if(r)return r;let i=Cn(t,e,o);return d.set(n,i),u.push(i),i};e.traverse(n=>{if(n.name===`Snow_Overlay`&&(_=n),!(n instanceof te))return;let r=kn(n,e);if(Ht.has(r))return;let i=n.geometry;if(i){if(r===`Window_Glass`)Nn(n)?(yn(n,i),n.material=l,w++):Pn(n)?(bn(n,i),n.material=c,T++):n.material=s,n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=2,C++;else{{let e=Array.isArray(n.material)?n.material:[n.material];if(e.some(e=>e&&In(n,e))){let t=!1;for(let r of e)r instanceof ne&&In(n,r)&&(Dn(r,o),t=!0);n.castShadow=!1,n.receiveShadow=!1,n.userData.skipLightmap=!0,n.userData.isReflectiveMirror=!0,i.hasAttribute(`uv1`)&&i.deleteAttribute(`uv1`),t&&(g.push(n),E++);return}}if(Array.isArray(n.material)){let e=!1,t=n.material.map(t=>Ln(t)||Fn(n,t)?(e=!0,s):t);e&&(n.material=t,C++)}else if(n.material&&(Ln(n.material)||Fn(n,n.material))){n.material=s,n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=2,C++;return}if(r===`Foliage_Crowns`){let e=Array.isArray(n.material)?n.material:[n.material],t=!1,r=null,s=null;for(let c of e)if(c instanceof ne){let e=An(c.name,n.name);_n(n,i,e),Sn(c,e,o,a),p.add(c),r===null&&(r=e,s=c.map),e===4&&x++,t=!0}t&&r!==null&&(n.customDepthMaterial=O(r,s),f.push(n),y++,b++)}else if(r===`Snow_Overlay`){vn(n,i);let e=Array.isArray(n.material)?n.material:[n.material],t=!1;for(let n of e)n instanceof ne&&(wn(n,o),m.add(n),t=!0);n.castShadow=!1,n.receiveShadow=!0,n.visible=!1,h.push(n),t&&S++}else if(r===`Cabin_Static`&&!jn(n,e)&&(D+=Mn(n,i)),Vt.has(r)&&i.hasAttribute(`uv1`)){let e=Array.isArray(n.material)?n.material:[n.material],r=!1;for(let n of e)n instanceof ne&&!Ln(n)&&!Rn(n)&&(xn(n,t,o),r=!0);r&&v++}}}}),_&&(_.visible=!1);let k=!1,A=null,j=-1,M=-1,N=-1,P=()=>{let e=!r&&i!==`low`;for(let t of p)t.alphaToCoverage!==e&&(t.alphaToCoverage=e,t.needsUpdate=!0)},F=(e,t)=>{k||(r=e,t!==void 0&&(i=t),P())},I=e=>{k||(i=e,P())},L=e=>{if(k)return;(e.isMobile!==void 0&&e.isMobile!==r||e.perfTier!==void 0&&e.perfTier!==i)&&F(e.isMobile??r,e.perfTier);let t=rn(e.seasonValue),n=tn(e.dayFactor),a=an(t),u=on(t),d=sn(t),f=e.windStrength??1,p=tn(e.rainIntensity??0),v=tn(e.cutawayFactor??0),y=tn(e.stringLightsGlow??1);o.uTime.value=e.time,o.uSeason.value=t,o.uDayFactor.value=n,o.uSpringWeight.value=a,o.uWinterWeight.value=u,o.uDeciduousShrink.value=d,o.uSnowScaleY.value=nn(.015,.85,u),o.uWindStrength.value=Math.max(0,f),o.uRainIntensity.value=p,o.uCutawayFactor.value=v,o.uStringLightsGlow.value=y,o.uInteriorWarmth.value=Math.max(0,e.interiorWarmth),o.uFireplaceGlow.value=Math.max(0,e.fireplaceGlow),o.uGardenGlow.value=Math.max(0,e.gardenGlow),o.uBlindsOpen.value=tn(e.blindsOpen);let b=Math.floor(t)%4,x=(b+1)%4,S=t-Math.floor(t);Yt.copy(Wt[b]),Xt.copy(Wt[x]),Yt.lerp(Xt,S);let C=Gt[b]*(1-S)+Gt[x]*S;o.uSkyBounceColor.value.copy(Ut).lerp(Yt,n),o.uSkyBounceStrength.value=Kt+(C-Kt)*n;let w=u>.015,T=w?nn(.015,.38,u):0;if(w!==A){A=w,_&&(_.visible=w);for(let e of h)e.visible=w}if(Math.abs(T-j)>1e-4){j=T;let e=T>.55;for(let t of m)t.opacity=T,t.depthWrite!==e&&(t.depthWrite=e)}if(Math.abs(n-M)>1e-4){M=n;let e=.045+.045*n,t=.24+.1*n,r=.36+.42*n;o.uGlassBaseOpacity.value=e,o.uGlassFresnelBoost.value=t,s.opacity=e,s.envMapIntensity=r,c.opacity=e+.03,c.envMapIntensity=.58+.38*n,l.opacity=e,l.envMapIntensity=r}if(Math.abs(n-N)>1e-4){N=n;let e=1.58+(1.2-1.58)*n;for(let t of g){let n=Array.isArray(t.material)?t.material:[t.material];for(let t of n)t instanceof ne&&(t.metalness=.94,t.roughness=.05,t.envMapIntensity=e)}}};return L({time:0,seasonValue:2,dayFactor:0,interiorWarmth:1,fireplaceGlow:1,gardenGlow:1,blindsOpen:1,windStrength:1,rainIntensity:0,cutawayFactor:0,stringLightsGlow:1}),{update:L,setQuality:F,setPerfTier:I,getDebugStats:()=>({patchedStatic:v,patchedFoliage:y,patchedFoliageDepth:b,patchedBlooms:x,patchedSnow:S,patchedGlass:C,patchedExteriorGlass:w,patchedStairGlass:T,patchedMirror:E,collapsedFoundationTris:D}),dispose:()=>{if(!k){k=!0;for(let e of f)e.customDepthMaterial=void 0;f.length=0,d.clear(),p.clear();for(let e of u)e.dispose();u.length=0,m.clear(),h.length=0,g.length=0,_=null}}}}var Bn=240,Vn=90,Hn=210,Un=650,Wn=14,Gn=40,Kn=24,qn=52,Jn=28,Yn=14,Xn=90,Zn=new I(-9,0,-8.5),Qn=new I(18,11,17),$n=.14;function er(){let e=q.floors.groundCabin.box,t=me.living.box3,n=q.floors.loftMezzanine.footprint,r=q.floors.upperRoofTerrace.box,i=q.chimney.flueBox,a=q.roof.slopePlane,o=q.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??q.loftFloorY+.08;return{uRoofParams:{value:new L(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new I(e.min[0]-$n,-.25,e.min[2]-$n)},uExclGroundMax:{value:new I(e.max[0]+$n,o+.04,e.max[2]+$n)},uExclAtriumMin:{value:new I(t.min[0]-$n,q.groundCeilingY,r.max[2]-$n)},uExclAtriumMaxXZ:{value:new b(t.max[0]+$n,t.max[2]+$n)},uExclLoftMin:{value:new I(n.min[0]-$n,n.min[1],n.min[2]-$n)},uExclLoftMaxXZ:{value:new b(n.max[0]+$n,n.max[2]+$n)},uExclFlueMin:{value:new I(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new I(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var tr=`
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
`,nr=`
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
`,rr=`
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
`;function ir(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function ar(e){return e<0?0:e>1?1:e}function or(e,t,n){let r=ar((n-e)/(t-e));return r*r*(3-2*r)}function sr(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=ar((a-n)/(r-n));return 1-o*o*(3-2*o)}function cr(e,n,r,i){let a=new t(n.clone(),r);e.boundingSphere=a,e.boundingBox=new F(new I(n.x-r,n.y-r,n.z-r),new I(n.x+r,n.y+r,n.z+r)),i&&(i.boundingSphere=a.clone(),i.boundingBox=e.boundingBox.clone())}function lr(e,t){let n=new T;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function ur(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new A;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function dr(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new A;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function fr(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new A;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function pr(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new A;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function mr(e){let t=ir(104729),n=ur(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=q.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Bn;e++){let n,s,c;if(e<Math.floor(Bn*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new g(r,3)),n.setAttribute(`aPhase`,new g(i,4)),n.setAttribute(`aDrift`,new g(a,4));let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${tr}
      ${nr}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),u=new s(n,c,Bn);return u.name=`Particles_Spring_Petals`,u.renderOrder=10,lr(u,Bn),cr(n,new I(0,5.2,0),17.5,u),{mesh:u,geometry:n,material:c}}function hr(e){let t=ir(229937),n=new A,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=q.trees,s=q.shrubs;for(let e=0;e<Vn;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aOrbit`,new x(i,4)),n.setAttribute(`aPulse`,new x(a,4)),cr(n,new I(0,2.2,0),14);let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${tr}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),u=new O(n,c);return u.name=`Particles_Summer_Fireflies`,u.renderOrder=14,{points:u,geometry:n,material:c}}function gr(e){let t=ir(389117),n=dr(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),c=[new M(`#d86c1c`),new M(`#b12418`),new M(`#e6a227`),new M(`#943916`),new M(`#d64718`)],u=new M,d=q.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Hn;e++){let n,s,l;if(e<Math.floor(Hn*.36)&&d.length>0){let r=d[e%d.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,s=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,l=-7.9+t()*15.8,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=l,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=c[Math.floor(t()*c.length)],p=c[Math.floor(t()*c.length)];u.copy(f).lerp(p,t()*.45),o[e*3]=u.r,o[e*3+1]=u.g,o[e*3+2]=u.b}n.setAttribute(`aAnchor`,new g(r,3)),n.setAttribute(`aPhase`,new g(i,4)),n.setAttribute(`aDrift`,new g(a,4)),n.setAttribute(`aColor`,new g(o,3));let f=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${tr}
      ${nr}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),p=new s(n,f,Hn);return p.name=`Particles_Autumn_Leaves`,p.renderOrder=11,lr(p,Hn),cr(n,new I(0,5.2,0),17.5,p),{mesh:p,geometry:n,material:f}}function _r(e){let t=ir(541063),n=new A,r=new Float32Array(Un*3),i=new Float32Array(Un*4);for(let e=0;e<Un;e++)r[e*3]=Zn.x+t()*Qn.x,r[e*3+1]=Zn.y+t()*Qn.y,r[e*3+2]=Zn.z+t()*Qn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aSnow`,new x(i,4)),cr(n,new I(0,5.5,0),18);let a=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:Zn},uVolSize:{value:Qn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${tr}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new O(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function vr(e){let t=ir(777313),n=q.chimney.fireboxBox,r=he.Prop_Fireplace.animation.pivot,i=new I(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),a=new c;a.name=`Particles_Fireplace_Group`,a.position.copy(i);let o=fr(),u=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),p=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<Wn;e++){let n=p[e];u[e*3]=n[0],u[e*3+1]=n[1],u[e*3+2]=n[2],d[e*4]=n[3],d[e*4+1]=n[4],d[e*4+2]=n[5]*Math.PI/180,d[e*4+3]=t()*Math.PI*2,f[e*3]=-.022-t()*.022,f[e*3+1]=(t()-.5)*.035,f[e*3+2]=4.6+t()*2.8}o.setAttribute(`aFlameOffset`,new g(u,3)),o.setAttribute(`aFlameSpec`,new g(d,4)),o.setAttribute(`aFlameCurve`,new g(f,3));let m=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${rr}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),h=new s(o,m,Wn);h.name=`Particles_Fireplace_Flames`,h.renderOrder=15,lr(h,Wn),cr(o,new I(0,.28,0),2.2,h),a.add(h);let _=new A,v=new Float32Array(120),y=new Float32Array(160),b=new Float32Array(120);for(let e=0;e<Gn;e++)v[e*3]=(t()-.5)*.22,v[e*3+1]=t()*.04,v[e*3+2]=(t()-.5)*.36,y[e*4]=t(),y[e*4+1]=.42+t()*.52,y[e*4+2]=.025+t()*.055,y[e*4+3]=3.2+t()*4.2,b[e*3]=3.5+t()*4.5,b[e*3+1]=-.04-t()*.05,b[e*3+2]=(t()-.5)*.08;_.setAttribute(`position`,new x(v,3)),_.setAttribute(`aSpark`,new x(y,4)),_.setAttribute(`aSparkDir`,new x(b,3)),cr(_,new I(0,.3,0),2.2);let S=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),C=new O(_,S);C.name=`Particles_Fireplace_Sparks`,C.renderOrder=16,a.add(C);let w=new A,T=new Float32Array(72),E=new Float32Array(96);for(let e=0;e<Kn;e++){let n=e/Kn*Math.PI*2+t()*.4,r=Math.sqrt(t());T[e*3]=Math.cos(n)*r*.13,T[e*3+1]=-.015+t()*.068,T[e*3+2]=Math.sin(n)*r*.21,E[e*4]=t()*Math.PI*2,E[e*4+1]=1.4+t()*2,E[e*4+2]=6+t()*6.5,E[e*4+3]=t()}w.setAttribute(`position`,new x(T,3)),w.setAttribute(`aCoal`,new x(E,4)),cr(w,new I(0,.04,0),1.8);let D=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),k=new O(w,D);return k.name=`Particles_Fireplace_Embers`,k.renderOrder=14,a.add(k),{group:a,flameMesh:h,sparkPoints:C,coalPoints:k,geometries:[o,_,w],materials:[m,S,D]}}function yr(e){let t=ir(918273),n=q.chimney.smokeOrigin,r=new V(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<qn;e++){let n=(e+t()*.85)/qn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new g(i,4)),r.setAttribute(`aNozzle`,new g(a,3));let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),c=new s(r,o,qn);return c.name=`Particles_Chimney_Smoke`,c.position.set(n[0],n[1],n[2]),c.renderOrder=13,lr(c,qn),cr(r,new I(.9,2.8,-.5),9.5,c),{mesh:c,geometry:r,material:o}}function br(e){return{material:new l({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function xr(e){let t=ir(613921),n=he.Prop_Terrace_Tub.animation.pivot,r=new I(n[0],3.84,n[2]),i=new V(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<Jn;e++){let n=(e+t()*.82)/Jn;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/Jn*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new g(a,4)),i.setAttribute(`aRing`,new g(o,4));let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${rr}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),u=new s(i,c,Jn);return u.name=`Particles_Tub_Steam`,u.position.copy(r),u.renderOrder=13,lr(u,Jn),cr(i,new I(.05,.45,0),1.8,u),{mesh:u,geometry:i,material:c}}function Sr(e){let t=ir(824519),n=new I(-1.62,1.15,-2.62),r=pr(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<Yn;e++){let n=(e+t()*.78)/Yn;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/Yn*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new g(i,4)),r.setAttribute(`aCurl`,new g(a,4));let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${rr}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),c=new s(r,o,Yn);return c.name=`Particles_Espresso_Steam`,c.position.copy(n),c.renderOrder=14,lr(c,Yn),cr(r,new I(0,.22,0),.75,c),{mesh:c,geometry:r,material:o}}function Cr(e){let t=ir(947381),n=new A,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<Xn;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aDrift`,new x(i,4)),n.setAttribute(`aMote`,new x(a,4)),cr(n,new I(0,2.8,-.5),7.5);let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new O(n,o);return s.name=`Particles_Interior_Dust`,s.renderOrder=9,{points:s,geometry:n,material:o}}function wr(e){let t=new c;t.name=`Season_Particles_Root`;let n=er(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=mr(r),a=hr(r),o=gr(r),s=_r(r),l=vr(r),u=yr(r),d=br(r),f=xr(r),p=Sr(r),m=Cr(r);t.add(i.mesh,a.points,o.mesh,s.points,l.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,c=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=ar(e.hearthIntensity),_=d?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=ar(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),k=or(.2,.72,ar(e.cutawayFactor??0)),A=Math.max(+!!e.isInterior,k),j=!!e.isMobile,M=(.18+.82*A)*(j?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=c,C=_,w=D,T=O,E=M;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(c-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let i=O>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(O-T)*a,O===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(M-E)*o}else x=n,S=c,C=_,w=D,T=O,E=M}let N=sr(e.seasonValue,0),P=sr(e.seasonValue,1),F=sr(e.seasonValue,2),I=sr(e.seasonValue,3),ee=ar(e.chimneySmokeIntensity),te=1+.55*ar(F+I);r.uMotionTime.value=b,r.uDayFactor.value=ar(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=N,r.uSummerWeight.value=P,r.uAutumnWeight.value=F,r.uWinterWeight.value=I,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=ee,r.uTubActive.value=w,r.uTubSteamBoost.value=te,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let L=j?Math.round(Xn*.5):Xn;m.geometry.drawRange.count!==L&&m.geometry.setDrawRange(0,L),i.mesh.visible=N>.002,a.points.visible=P>.002,o.mesh.visible=F>.002,s.points.visible=I>.002,l.group.visible=C>.002,u.mesh.visible=ee>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of l.geometries)e.dispose();for(let e of l.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Tr=[`spring`,`summer`,`autumn`,`winter`],Er={spring:0,summer:1,autumn:2,winter:3},Dr=[.88,.52,.2,0],Or=`nordic_cabin_discovered_v2`,kr=5.5,Ar=.25,jr=15;function Mr(e){return typeof e==`string`&&Object.prototype.hasOwnProperty.call(he,e)}function Nr(e){let t=new Set,n=[];for(let r of e)Mr(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function Pr(){if(typeof window>`u`)return[];try{let e=window.localStorage?.getItem(Or);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?Nr(t):[]}catch{return[]}}function Fr(e){if(typeof window<`u`)try{window.localStorage?.setItem(Or,JSON.stringify(e))}catch{}}function Ir(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function Lr(e){return e===2?1:e===1?.46:0}function Rr(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function zr(e){return e===`rain`||e===`lofi`?e:`hearth`}function Br(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Vr(e){return Number.isFinite(e)?(e%4+4)%4:2}function Hr(e){return Math.round(e*10)/10}function Ur(e){return Math.round(e)}function Wr(e,t,n=4){let r=((t-e)%n+n)%n;return r>n*.5?r-n:r}function Gr(e){let t=Vr(e);return{spring:Math.max(0,1-Math.abs(Wr(t,0,4))),summer:Math.max(0,1-Math.abs(Wr(t,1,4))),autumn:Math.max(0,1-Math.abs(Wr(t,2,4))),winter:Math.max(0,1-Math.abs(Wr(t,3,4)))}}function Kr(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function qr(){return typeof window>`u`?!1:window.innerWidth<=768}function Jr(e=new Date){let t=e.getMonth();try{let n=new Intl.DateTimeFormat(`en-US`,{month:`numeric`,timeZone:`Asia/Hong_Kong`}).format(e),r=Number.parseInt(n,10);Number.isFinite(r)&&r>=1&&r<=12&&(t=r-1)}catch{}return t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`}function Yr(e){let t=Vr(e);return Tr[Math.round(t)%4]??`autumn`}function Xr(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;if(i){let i=e+a*(1-Math.exp(-n*8*r));return Math.abs(t-i)<.001?t:i}return e+a*(1-Math.exp(-n*r))}function Zr(e,t){if(e===0)return 0;let n=Br(t.autumn+t.winter,0,1),r=e===1?.56:1;return Br((.68+.32*n)*r,0,1)}function Qr(e,t){return{tempC:21*e.spring+30*e.summer+18*e.autumn+4*e.winter+(t-.35)*1.4,humidityPct:Br(70*e.spring+76*e.summer+58*e.autumn+48*e.winter-(t-.5)*4,30,96)}}function $r(e){let t=e.areas.living,n=`Hearth Idle · Ambient`,r=`壁爐待機 · 恆溫舒適`;e.espressoBrewing?(n=`Espresso Brewing · Living`,r=`正在沖煮特濃咖啡`):e.hearthStage===2?e.frontDoorOpen?(n=`Hearth Roaring · Entry Open`,r=`壁爐旺火 · 正門開啟`):e.espressoCupReady?(n=`Hearth Roaring · Cup Ready`,r=`壁爐旺火 · 熱咖啡備好`):(n=`Hearth Roaring · Cozy Warmth`,r=`壁爐旺火 · 溫暖舒適`):e.hearthStage===1?e.espressoCupReady?(n=`Low Embers · Cup Ready`,r=`壁爐微炭 · 熱咖啡備好`):e.atriumPendantOn?(n=`Low Embers · Pendant Warm`,r=`壁爐微炭 · 吊燈柔亮`):(n=`Low Embers · Gentle Glow`,r=`壁爐微炭 · 柔和餘溫`):e.espressoCupReady?(n=`Hearth Off · Cup Ready`,r=`壁爐已熄 · 熱咖啡備好`):e.atriumPendantOn?(n=`Hearth Off · Pendant Lit`,r=`壁爐已熄 · 吊燈亮著`):t.tempC<18.2&&(n=`Hearth Off · Cooling`,r=`壁爐已熄 · 室內微涼`);let i=`Screens Active · Low Glare`,a=`雙屏待機 · 柔和微光`;e.deskLampOn&&(i=`Task Lamp On · Focus Ready`,a=`書檯燈亮 · 專注工作`);let o=`Mirror Off · Training Ready`,s=`訓練空間 · 準備就緒`;e.patioDoorOpen&&e.workoutSessionLogged?(o=`Fresh Breeze · Session Logged`,s=`露台通風 · 今日已訓練`):e.patioDoorOpen?(o=`Patio Open · Fresh Airflow`,s=`趟門開啟 · 自然通風`):e.workoutSessionLogged?(o=`Training Complete · Cool`,s=`今日已訓練 · 舒爽恆溫`):e.wellnessMirrorMode===2?(o=`Mirror Daylight 5200K · Ready`,s=`感應鏡日光 5200K · 就緒`):e.wellnessMirrorMode===1&&(o=`Mirror Warm 3000K · Ready`,s=`感應鏡暖光 3000K · 就緒`);let c=`Dark Rest · Quiet`,l=`柔暗安睡 · 靜謐`;e.bedsideLampOn&&e.loftBlindsOpen>.35?(c=`Warm Lamp · Blinds Open`,l=`床頭暖燈 · 百葉簾開`):e.bedsideLampOn?(c=`Cozy Lamp · Blinds Drawn`,l=`床頭暖燈 · 百葉簾閉`):e.loftBlindsOpen>.35&&(c=`Daylight View · Restful`,l=`全景採光 · 舒眠恆溫`);let u=`Quiet Night Deck`,d=`露台靜謐 · 燈光已關`;e.terraceTubOn&&e.stringLightsOn?(u=`Hinoki Tub · String Lights`,d=`檜木湯池 · 串燈暖亮`):e.terraceTubOn?(u=`Hinoki Tub Steaming`,d=`檜木湯池 · 暖霧繚繞`):e.stringLightsOn?(u=`Edison String Lights On`,d=`露台愛迪生燈串亮`):e.gardenLightsOn&&(u=`Bollard Uplights On`,d=`庭園矮燈亮 · 戶外露台`);let f=u,p=d;if(e.weather.source===`open-meteo`){let t=e.weather.conditionEn??`Live HK`,n=e.weather.conditionZh??`香港即時`;e.terraceTubOn||e.stringLightsOn||e.gardenLightsOn?(f=`${t} · ${u}`,p=`${n} · ${d}`):(f=`${t} · Outdoor`,p=`${n} · 戶外露台`)}return{living:{statusTextEn:n,statusTextZh:r},study:{statusTextEn:i,statusTextZh:a},wellness:{statusTextEn:o,statusTextZh:s},loft:{statusTextEn:c,statusTextZh:l},deck:{statusTextEn:f,statusTextZh:p}}}function ei(){return{living:{id:`living`,tempC:22.4,humidityPct:me.living.defaultHumidityPct,lightOn:!0,statusTextEn:`Hearth Roaring · Cozy Warmth`,statusTextZh:`壁爐旺火 · 溫暖舒適`},study:{id:`study`,tempC:me.study.defaultTempC,humidityPct:me.study.defaultHumidityPct,lightOn:!0,statusTextEn:`Task Lamp On · Focus Ready`,statusTextZh:`書檯燈亮 · 專注工作`},wellness:{id:`wellness`,tempC:me.wellness.defaultTempC,humidityPct:me.wellness.defaultHumidityPct,lightOn:!0,statusTextEn:`Mirror Warm 3000K · Ready`,statusTextZh:`感應鏡暖光 3000K · 就緒`},loft:{id:`loft`,tempC:me.loft.defaultTempC,humidityPct:me.loft.defaultHumidityPct,lightOn:!0,statusTextEn:`Warm Lamp · Blinds Open`,statusTextZh:`床頭暖燈 · 百葉簾開`},deck:{id:`deck`,tempC:18,humidityPct:58,lightOn:!0,statusTextEn:`Hinoki Tub · String Lights`,statusTextZh:`檜木湯池 · 串燈暖亮`}}}function ti(){let[e,,t]=ve.interiorSpawn.spawnPosition,[n,,r]=ve.interiorSpawn.spawnTarget;return Math.atan2(n-e,r-t)}function ni(){let e=ve.interiorSpawn.spawnPosition;return{season:`autumn`,seasonValue:2,targetSeasonValue:2,seasonAutoSynced:!1,timeOfDay:`night`,dayFactor:0,weather:{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:18,humidityPct:58,weatherCode:2,isDay:!1,fetchedAt:null,conditionEn:`Crisp Dusk`,conditionZh:`微涼夜色`,iconKey:`partly-cloudy-night`},viewMode:`isometric`,activeAreaId:null,openCardAreaId:null,focusedProp:null,nearbyProp:null,lang:`zh`,audioEnabled:!1,reducedMotion:Kr(),portalModalProp:null,inspectingProp:null,cinemaTourActive:!1,discoveredProps:Pr(),frontDoorOpen:!1,patioDoorOpen:!1,fireplaceOn:!0,hearthStage:2,hearthIntensity:1,chimneySmokeIntensity:1,mainLightDimmer:.88,vinylPlaying:!1,vinylMood:`hearth`,deskLampOn:!0,loftBlindsOpen:.78,bedsideLampOn:!0,gardenLightsOn:!0,pillTakenToday:!1,workoutSessionLogged:!1,atriumPendantOn:!0,espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0,clockSmoothSweep:!0,terraceTubOn:!0,wellnessMirrorMode:1,stringLightsOn:!0,areas:ei(),playerPos:[e[0],e[1],e[2]],playerYaw:ti()}}function ri(e){let t=0,n=1/0;for(let r=0;r<Dr.length;r++){let i=Math.abs(e-Dr[r]);i<n&&(n=i,t=r)}return Dr[(t+1)%Dr.length]}function ii(e){return typeof e==`boolean`?e:e>.5}function ai(e){let t=ni();if(!e)return t;let n={...t,...e,areas:e.areas?{...t.areas,...e.areas}:t.areas,weather:e.weather?{...t.weather,...e.weather}:t.weather};return e.hearthStage===void 0?e.fireplaceOn!==void 0&&(n.fireplaceOn=!!e.fireplaceOn,n.hearthStage=n.fireplaceOn?2:0,e.hearthIntensity===void 0&&(n.hearthIntensity=Lr(n.hearthStage))):(n.hearthStage=Ir(e.hearthStage),n.fireplaceOn=n.hearthStage>0,e.hearthIntensity===void 0&&(n.hearthIntensity=Lr(n.hearthStage))),n.vinylMood=zr(n.vinylMood),n.wellnessMirrorMode=Rr(n.wellnessMirrorMode),n.espressoBrewProgress=Br(n.espressoBrewProgress,0,1),n.espressoSteamLevel=Br(n.espressoSteamLevel,0,1),n.discoveredProps=Nr(n.discoveredProps),n}function oi(e){let t=new Set,n=e=>{let t=$r(e),n=e.fireplaceOn||e.mainLightDimmer>.05||e.atriumPendantOn,r=e.deskLampOn||e.mainLightDimmer>.1,i=e.wellnessMirrorMode>0||e.mainLightDimmer>.08,a=e.bedsideLampOn||e.mainLightDimmer>.15,o=e.gardenLightsOn||e.stringLightsOn||e.terraceTubOn;return{...e,areas:{living:{...e.areas.living,lightOn:n,...t.living},study:{...e.areas.study,lightOn:r,...t.study},wellness:{...e.areas.wellness,lightOn:i,...t.wellness},loft:{...e.areas.loft,lightOn:a,...t.loft},deck:{...e.areas.deck,lightOn:o,...t.deck}}}},r=n(ai(e)),i=0,a=+(r.viewMode===`cutaway`),o=!1,s=r,c=0,l={living:{tempC:r.areas.living.tempC,humidityPct:r.areas.living.humidityPct},study:{tempC:r.areas.study.tempC,humidityPct:r.areas.study.humidityPct},wellness:{tempC:r.areas.wellness.tempC,humidityPct:r.areas.wellness.humidityPct},loft:{tempC:r.areas.loft.tempC,humidityPct:r.areas.loft.humidityPct},deck:{tempC:r.areas.deck.tempC,humidityPct:r.areas.deck.humidityPct}},u=()=>{s=r,c=0;for(let e of Array.from(t))e(r)},d=e=>{let t=typeof e==`function`?e(r):e;if(!t||Object.keys(t).length===0)return;let i={...r,...t,areas:t.areas?{...r.areas,...t.areas}:r.areas,weather:t.weather?{...r.weather,...t.weather}:r.weather},a=Object.prototype.hasOwnProperty.call(t,`audioEnabled`),s=Object.prototype.hasOwnProperty.call(t,`vinylPlaying`);a&&!s?i.vinylPlaying=i.audioEnabled:s&&!a&&(i.audioEnabled=i.vinylPlaying);let c=Object.prototype.hasOwnProperty.call(t,`hearthStage`),d=Object.prototype.hasOwnProperty.call(t,`fireplaceOn`);if(c){let e=Ir(i.hearthStage);i.hearthStage=e,i.fireplaceOn=e>0}else if(d){let e=!!i.fireplaceOn;i.fireplaceOn=e,i.hearthStage=e?r.hearthStage>0?r.hearthStage:2:0}if(Object.prototype.hasOwnProperty.call(t,`vinylMood`)&&(i.vinylMood=zr(i.vinylMood)),Object.prototype.hasOwnProperty.call(t,`wellnessMirrorMode`)&&(i.wellnessMirrorMode=Rr(i.wellnessMirrorMode)),Object.prototype.hasOwnProperty.call(t,`espressoBrewProgress`)&&(i.espressoBrewProgress=Br(i.espressoBrewProgress,0,1)),Object.prototype.hasOwnProperty.call(t,`espressoSteamLevel`)&&(i.espressoSteamLevel=Br(i.espressoSteamLevel,0,1)),Object.prototype.hasOwnProperty.call(t,`discoveredProps`)&&(i.discoveredProps=Nr(i.discoveredProps)),Object.prototype.hasOwnProperty.call(t,`season`)&&!Object.prototype.hasOwnProperty.call(t,`targetSeasonValue`)&&(i.targetSeasonValue=Er[i.season],Object.prototype.hasOwnProperty.call(t,`seasonAutoSynced`)||(o=!0)),t.seasonAutoSynced===!0&&(o=!1),t.areas)for(let e of[`living`,`study`,`wellness`,`loft`,`deck`])t.areas[e]&&(l[e].tempC=i.areas[e].tempC,l[e].humidityPct=i.areas[e].humidityPct);r=n(i),u()},f=(e,t)=>{let n=t?.autoSynced??!1;o=!n,d({season:e,targetSeasonValue:Er[e],seasonAutoSynced:n})},p=e=>{o=!0;let t=Number.isFinite(e)?e>=0&&e<=4?e:Vr(e):2;d({seasonValue:t,targetSeasonValue:t,season:Yr(t),seasonAutoSynced:!1})},m=e=>{d({timeOfDay:e})},h=(e,t)=>{let n=t??r.activeAreaId??Ce(r.playerPos[0],r.playerPos[1],r.playerPos[2]);d(e===`interior`?{viewMode:e,activeAreaId:n,openCardAreaId:t??null}:{viewMode:e,activeAreaId:t===void 0?null:t,nearbyProp:null})},g=e=>{if(!Mr(e)||r.discoveredProps.includes(e))return;let t=[...r.discoveredProps,e];Fr(t),d({discoveredProps:t})};return{getState:()=>r,subscribe:e=>(t.add(e),()=>{t.delete(e)}),setState:d,setSeason:f,setSeasonContinuous:p,setTimeOfDay:m,setViewMode:h,setHearthStage:e=>{let t=Ir(e);d({hearthStage:t,fireplaceOn:t>0}),g(`Prop_Fireplace`)},setVinylMood:e=>{d({vinylMood:zr(e)}),g(`Prop_Vinyl_Player`)},setInspectingProp:e=>{let t=e!==null&&Mr(e)?e:null;d({inspectingProp:t})},setCinemaTourActive:e=>{d({cinemaTourActive:!!e})},markPropDiscovered:g,resetDiscoveredProps:()=>{Fr([]),d({discoveredProps:[]})},toggleProp:e=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:!r.frontDoorOpen,focusedProp:e}),g(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:!r.patioDoorOpen,focusedProp:e}),g(e);return;case`Prop_Fireplace`:{let t=r.hearthStage===2?1:r.hearthStage===1?0:2;d({hearthStage:t,fireplaceOn:t>0,focusedProp:e}),g(e);return}case`Prop_Main_Dimmer`:d({mainLightDimmer:ri(r.mainLightDimmer),focusedProp:e}),g(e);return;case`Prop_Vinyl_Player`:{let t=!r.vinylPlaying;d({vinylPlaying:t,audioEnabled:t,focusedProp:e}),g(e);return}case`Prop_Study_PC`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),g(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:!r.deskLampOn,focusedProp:e}),g(e);return;case`Prop_Loft_Blinds`:d({loftBlindsOpen:r.loftBlindsOpen>.2?0:1,focusedProp:e}),g(e);return;case`Prop_Bedside_Lamp`:d({bedsideLampOn:!r.bedsideLampOn,focusedProp:e}),g(e);return;case`Prop_Pill_Box`:case`Prop_Dumbbells`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),g(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:!r.gardenLightsOn,focusedProp:e}),g(e);return;case`Prop_Weather_Station`:d({openCardAreaId:r.openCardAreaId===`deck`?null:`deck`,focusedProp:e}),g(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:!r.atriumPendantOn,focusedProp:e}),g(e);return;case`Prop_Espresso_Bar`:d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4,focusedProp:e}),g(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:!r.clockSmoothSweep,focusedProp:e}),g(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:!r.terraceTubOn,focusedProp:e}),g(e);return;case`Prop_Wellness_Mirror`:{let t=r.wellnessMirrorMode===1?2:r.wellnessMirrorMode===2?0:1;d({wellnessMirrorMode:t,focusedProp:e}),g(e);return}case`Prop_String_Lights`:d({stringLightsOn:!r.stringLightsOn,focusedProp:e}),g(e);return;default:return e}},setPropValue:(e,t)=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:ii(t)}),g(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:ii(t)}),g(e);return;case`Prop_Fireplace`:{let n=typeof t==`boolean`?t?2:0:Ir(t);d({hearthStage:n,fireplaceOn:n>0}),g(e);return}case`Prop_Main_Dimmer`:{let n=typeof t==`boolean`?t?.88:0:Br(t,0,1);d({mainLightDimmer:n}),g(e);return}case`Prop_Vinyl_Player`:{let n=ii(t);d({vinylPlaying:n,audioEnabled:n}),g(e);return}case`Prop_Study_PC`:d({portalModalProp:ii(t)?e:null}),g(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:ii(t)}),g(e);return;case`Prop_Loft_Blinds`:{let n=typeof t==`boolean`?+!!t:Br(t,0,1);d({loftBlindsOpen:n}),g(e);return}case`Prop_Bedside_Lamp`:d({bedsideLampOn:ii(t)}),g(e);return;case`Prop_Pill_Box`:d({pillTakenToday:ii(t)}),g(e);return;case`Prop_Dumbbells`:d({workoutSessionLogged:ii(t)}),g(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:ii(t)}),g(e);return;case`Prop_Weather_Station`:d({openCardAreaId:ii(t)?`deck`:r.openCardAreaId===`deck`?null:r.openCardAreaId}),g(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:ii(t)}),g(e);return;case`Prop_Espresso_Bar`:ii(t)?d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4}):d({espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0}),g(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:ii(t)}),g(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:ii(t)}),g(e);return;case`Prop_Wellness_Mirror`:{let n=typeof t==`boolean`?+!!t:Rr(t);d({wellnessMirrorMode:n}),g(e);return}case`Prop_String_Lights`:d({stringLightsOn:ii(t)}),g(e);return;default:return e}},stepSimulation:e=>{let t=Number.isFinite(e)?Br(e,0,.1):0;if(t<=0)return;i+=t;let d=r.seasonValue,f=Wr(r.seasonValue,r.targetSeasonValue,4);if(Math.abs(f)>1e-4){let e=r.reducedMotion?36:5,n=f*(1-Math.exp(-e*t));d=Math.abs(f-n)<1e-4?r.targetSeasonValue===4?4:Vr(r.targetSeasonValue):Vr(r.seasonValue+n)}else r.targetSeasonValue!==4&&(d=Vr(r.targetSeasonValue));let p=Gr(d),m=+(r.timeOfDay===`day`),h=Xr(r.dayFactor,m,3.6,t,r.reducedMotion),g=Lr(r.hearthStage),_=Xr(r.hearthIntensity,g,4.2,t,r.reducedMotion),v=Zr(r.hearthStage,p),y=Xr(r.chimneySmokeIntensity,v,1.6,t,r.reducedMotion),b=+(r.viewMode===`cutaway`);a=Xr(a,b,5.5,t,r.reducedMotion);let x=r.espressoBrewing,S=Br(r.espressoBrewProgress,0,1),C=r.espressoCupReady,w=Br(r.espressoSteamLevel,0,1);x?(S=Br(S+t/kr,0,1),S>=1?(x=!1,S=1,C=!0,w=1):w=Br(Math.max(w,.4+S*.55),0,1)):C&&(w=Xr(w,Ar,1/jr,t,!1));let T=Qr(p,h),E=T.tempC,D=T.humidityPct;if(r.weather.source===`open-meteo`){let e=p[Jr()],t=r.seasonAutoSynced?1:o?.45*e:1;E=T.tempC+(r.weather.tempC-T.tempC)*t,D=T.humidityPct+(r.weather.humidityPct-T.humidityPct)*t}r.terraceTubOn&&(E+=.5,D=Br(D+2,30,96)),l.deck.tempC=Xr(l.deck.tempC,E,.85,t,r.reducedMotion),l.deck.humidityPct=Xr(l.deck.humidityPct,D,.85,t,r.reducedMotion);let O=20.4*p.spring+23.6*p.summer+19.5*p.autumn+16.8*p.winter+(r.frontDoorOpen?-.5:0),k=O+(22.4+(r.frontDoorOpen?-.4:0)-O)*_,A=56*p.spring+58*p.summer+55*p.autumn+49*p.winter+(r.frontDoorOpen?(l.deck.humidityPct-54)*.12:0),j=Br(A+(52-A)*_,36,78);l.living.tempC=Xr(l.living.tempC,k,.45,t,r.reducedMotion),l.living.humidityPct=Xr(l.living.humidityPct,j,.45,t,r.reducedMotion);let M=20.8*p.spring+22.4*p.summer+20.8*p.autumn+19.2*p.winter+(r.deskLampOn?.35:0)+_*.35,N=Br(48+(3*p.spring+4*p.summer-4*p.winter)-!!r.deskLampOn,35,70);l.study.tempC=Xr(l.study.tempC,M,.55,t,r.reducedMotion),l.study.humidityPct=Xr(l.study.humidityPct,N,.55,t,r.reducedMotion);let P=19.4*p.spring+21.2*p.summer+19*p.autumn+17.6*p.winter+(r.workoutSessionLogged?.4:0),F=Br(46+4*p.spring+5*p.summer-4*p.winter,34,72),I=r.patioDoorOpen?.42:0,ee=P+(l.deck.tempC-P)*I,te=Br(F+(l.deck.humidityPct-F)*(r.patioDoorOpen?.45:0),30,90);l.wellness.tempC=Xr(l.wellness.tempC,ee,.6,t,r.reducedMotion),l.wellness.humidityPct=Xr(l.wellness.humidityPct,te,.6,t,r.reducedMotion);let L=19.8*p.spring+21.4*p.summer+19.8*p.autumn+18.2*p.winter,R=1.3*r.loftBlindsOpen*h,z=-.7*r.loftBlindsOpen*(1-h)*(p.autumn+p.winter),B=L+R+z+(r.bedsideLampOn?.25:0)+_*.55,ne=Br(54+(4*p.spring+5*p.summer-5*p.winter)-!!r.bedsideLampOn,36,74);l.loft.tempC=Xr(l.loft.tempC,B,.5,t,r.reducedMotion),l.loft.humidityPct=Xr(l.loft.humidityPct,ne,.5,t,r.reducedMotion);let V={...r,seasonValue:d,dayFactor:h,hearthIntensity:_,chimneySmokeIntensity:y,espressoBrewing:x,espressoBrewProgress:S,espressoCupReady:C,espressoSteamLevel:w,areas:{living:{...r.areas.living,tempC:Hr(l.living.tempC),humidityPct:Ur(l.living.humidityPct)},study:{...r.areas.study,tempC:Hr(l.study.tempC),humidityPct:Ur(l.study.humidityPct)},wellness:{...r.areas.wellness,tempC:Hr(l.wellness.tempC),humidityPct:Ur(l.wellness.humidityPct)},loft:{...r.areas.loft,tempC:Hr(l.loft.tempC),humidityPct:Ur(l.loft.humidityPct)},deck:{...r.areas.deck,tempC:Hr(l.deck.tempC),humidityPct:Ur(l.deck.humidityPct)}}};r=n(V),c+=t;let H=s,U=H.areas.living.tempC!==r.areas.living.tempC||H.areas.living.humidityPct!==r.areas.living.humidityPct||H.areas.living.statusTextEn!==r.areas.living.statusTextEn||H.areas.loft.tempC!==r.areas.loft.tempC||H.areas.loft.humidityPct!==r.areas.loft.humidityPct||H.areas.study.tempC!==r.areas.study.tempC||H.areas.study.humidityPct!==r.areas.study.humidityPct||H.areas.wellness.tempC!==r.areas.wellness.tempC||H.areas.wellness.humidityPct!==r.areas.wellness.humidityPct||H.areas.wellness.statusTextEn!==r.areas.wellness.statusTextEn||H.areas.deck.tempC!==r.areas.deck.tempC||H.areas.deck.humidityPct!==r.areas.deck.humidityPct||H.areas.deck.statusTextEn!==r.areas.deck.statusTextEn||H.espressoBrewing!==r.espressoBrewing||H.espressoCupReady!==r.espressoCupReady,W=H.seasonValue!==r.seasonValue&&r.seasonValue===r.targetSeasonValue||H.dayFactor!==r.dayFactor&&(r.dayFactor===0||r.dayFactor===1)||H.hearthIntensity!==r.hearthIntensity&&r.hearthIntensity===g||H.chimneySmokeIntensity!==r.chimneySmokeIntensity&&r.chimneySmokeIntensity===0||H.espressoSteamLevel!==r.espressoSteamLevel&&r.espressoSteamLevel===Ar,G=Math.abs(H.seasonValue-r.seasonValue)>=.005||Math.abs(H.dayFactor-r.dayFactor)>=.005||Math.abs(H.hearthIntensity-r.hearthIntensity)>=.005||Math.abs(H.chimneySmokeIntensity-r.chimneySmokeIntensity)>=.005||Math.abs(H.espressoBrewProgress-r.espressoBrewProgress)>=.01;(U||W||G&&c>=.1)&&u()},getLightingParams:e=>({time:i,seasonValue:r.seasonValue,dayFactor:r.dayFactor,fireplaceOn:r.fireplaceOn,hearthIntensity:r.hearthIntensity,mainLightDimmer:r.mainLightDimmer,deskLampOn:r.deskLampOn,bedsideLampOn:r.bedsideLampOn,gardenLightsOn:r.gardenLightsOn,blindsOpen:r.loftBlindsOpen,cutawayFactor:a,isMobile:e?.isMobile??qr(),hearthStage:r.hearthStage,atriumPendantOn:r.atriumPendantOn,espressoBrewing:r.espressoBrewing,espressoCupReady:r.espressoCupReady,terraceTubOn:r.terraceTubOn,wellnessMirrorMode:r.wellnessMirrorMode,stringLightsOn:r.stringLightsOn,vinylPlaying:r.vinylPlaying,pillTakenToday:r.pillTakenToday,weatherCode:r.weather.weatherCode}),getSeasonWeights:()=>Gr(r.seasonValue)}}var si=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function ci(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function li(e=new Date){return Jr(e)}function ui(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function di(e,t){let n=li(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&fi(e),n}function fi(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:ui())?`day`:`night`;return e.setTimeOfDay(n),n}function pi(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=ci(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function mi(e,t){if(typeof fetch!=`function`){let t=pi(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(si,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=ci(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?di(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&fi(e),m}catch{let t=pi(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function hi(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,mi(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var gi=.38,_i=.145,vi=650,yi=.22,bi=.24,xi=.2,Si=.03,Ci=5e-4,wi=4,Ti=4096,Ei=6800,Di=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function Oi(e){return e===`rain`||e===`lofi`?e:`hearth`}function ki(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Ai(e){return ki(e,0,1)}function ji(e){return Number.isFinite(e)?(e%4+4)%4:2}function Mi(e){let t=ji(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function Ni(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Pi(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function Fi(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*wi)),r=Math.min(Ti,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=Ni(0x9e3779b9^e*0x85ebca6b),n=Ni(0xc2b2ae35^e*668265263),c=Ni(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}Pi(l,a.getChannelData(e),r,.65),Pi(u,o.getChannelData(e),r,.78),Pi(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function Ii(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function Li(){return typeof document<`u`&&document.hidden===!0}function Ri(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||Li()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=Ci||(x.set(e,i),e.setTargetAtTime(i,n,r))}function D(){let e=Ii();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=ki(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=Fi(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let D=a(l,1.07),O=i(t.createBiquadFilter());O.type=`bandpass`,O.frequency.value=1650,O.Q.value=.9,o(.17,320,O.frequency);let k=i(t.createGain());k.gain.value=0,D.connect(O),O.connect(k),k.connect(C);let A=i(t.createGain());A.gain.value=0,A.connect(C);let j=i(t.createGain());j.gain.value=1,j.connect(d);let M=a(l,.94),N=i(t.createBiquadFilter());N.type=`bandpass`,N.frequency.value=410,N.Q.value=.58,o(.085,95,N.frequency);let P=i(t.createGain());P.gain.value=0,M.connect(N),N.connect(P),P.connect(j);let F=i(t.createBiquadFilter());F.type=`lowpass`,F.frequency.value=5100,F.Q.value=.6;let I=i(t.createGain());I.gain.value=0,F.connect(I),I.connect(j);let ee=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(F)};ee(3860,4140,18,.34,-.32),ee(4290,4560,21,.26,.34);let te=i(t.createGain());te.gain.value=1,te.connect(d);let L=a(l,.97),R=i(t.createBiquadFilter());R.type=`bandpass`,R.frequency.value=360,R.Q.value=.85,o(.12,125,R.frequency);let z=i(t.createGain());z.gain.value=0,L.connect(R),R.connect(z),z.connect(te);let B=a(c,.92),ne=i(t.createBiquadFilter());ne.type=`highpass`,ne.frequency.value=740,ne.Q.value=.65;let V=i(t.createBiquadFilter());V.type=`bandpass`,V.frequency.value=1950,V.Q.value=1.05,o(.18,460,V.frequency);let H=i(t.createGain());H.gain.value=.6,o(.23,.36,H.gain);let U=i(t.createGain());U.gain.value=0,B.connect(ne),ne.connect(V),V.connect(H),H.connect(U),U.connect(te);let W=i(t.createGain());W.gain.value=1,W.connect(d);let G=a(l,.88),re=i(t.createBiquadFilter());re.type=`bandpass`,re.frequency.value=320,re.Q.value=2.6,o(.075,100,re.frequency);let ie=i(t.createGain());ie.gain.value=0,G.connect(re),re.connect(ie),ie.connect(W);let K=a(u,.8),ae=i(t.createBiquadFilter());ae.type=`lowpass`,ae.frequency.value=170,ae.Q.value=.6;let oe=i(t.createGain());oe.gain.value=0,K.connect(ae),ae.connect(oe),oe.connect(W);let se=i(t.createGain());se.gain.value=1,se.connect(d);let ce=a(l,1.03),le=i(t.createBiquadFilter());le.type=`highpass`,le.frequency.value=240,le.Q.value=.65;let ue=i(t.createBiquadFilter());ue.type=`lowpass`,ue.frequency.value=1650,ue.Q.value=.7;let de=i(t.createGain());de.gain.value=.85,o(.09,.14,de.gain);let fe=i(t.createGain());fe.gain.value=0,ce.connect(le),le.connect(ue),ue.connect(de),de.connect(fe),fe.connect(se);let q=a(u,.91),pe=i(t.createBiquadFilter());pe.type=`lowpass`,pe.frequency.value=135,pe.Q.value=1.15;let me=i(t.createGain());me.gain.value=0,q.connect(pe),pe.connect(me),me.connect(se);let J=i(t.createGain());J.gain.value=0,J.connect(se);let he=i(t.createGain());he.gain.value=1,he.connect(d);let ge=i(t.createBiquadFilter());ge.type=`lowpass`,ge.frequency.value=920,ge.Q.value=.65;let _e=i(t.createGain());_e.gain.value=0,ge.connect(_e),_e.connect(he);let ve=a(l,.98),ye=i(t.createBiquadFilter());ye.type=`bandpass`,ye.frequency.value=1480,ye.Q.value=.85;let be=i(t.createGain());be.gain.value=0,ve.connect(ye),ye.connect(be),be.connect(d);let xe=i(t.createGain());xe.gain.value=0,xe.connect(d);let Se=i(t.createGain());Se.gain.value=1,Se.connect(d);let Ce=t.createOscillator();Ce.type=`triangle`,Ce.frequency.value=240;let we=t.createOscillator();we.type=`sine`,we.frequency.value=120,n.push(Ce,we);let Te=i(t.createGain());Te.gain.value=.45;let Ee=i(t.createBiquadFilter());Ee.type=`lowpass`,Ee.frequency.value=480,Ee.Q.value=.8;let De=i(t.createGain());De.gain.value=.84,o(6.5,.14,De.gain);let Y=i(t.createGain());Y.gain.value=0,Ce.connect(Ee),we.connect(Te),Te.connect(Ee),Ee.connect(De),De.connect(Y),Y.connect(Se);let Oe=a(l,1.12),ke=i(t.createBiquadFilter());ke.type=`bandpass`,ke.frequency.value=2900,ke.Q.value=1.1;let Ae=i(t.createGain());Ae.gain.value=0,Oe.connect(ke),ke.connect(Ae),Ae.connect(Se);let je=a(l,.86),Me=i(t.createBiquadFilter());Me.type=`lowpass`,Me.frequency.value=340,Me.Q.value=.7,o(.14,85,Me.frequency);let Ne=i(t.createGain());Ne.gain.value=0,je.connect(Me),Me.connect(Ne),Ne.connect(d);let Pe=i(t.createGain());Pe.gain.value=.75,Pe.connect(d);let Fe=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(Fe)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:k,springMistFilter:O,springDropBus:A,summerBus:j,summerBreezeGain:P,summerCricketGain:I,autumnBus:te,autumnBodyGain:z,autumnRustleGain:U,winterBus:W,winterWhistleFilter:re,winterWhistleGain:ie,winterBedGain:oe,rainBus:se,rainBodyFilter:ue,rainBodyGain:fe,rainResonanceGain:me,rainDropBus:J,lofiBus:he,lofiWarmFilter:ge,lofiGain:_e,vinylWarmthGain:be,vinylTickBus:xe,espressoBus:Se,espressoPumpGain:Y,espressoSteamGain:Ae,terraceTubGain:Ne,sfxBus:Pe,sources:n,nodes:r}}function O(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=ki((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function k(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(O(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;O(e,t,.45+Math.random()*.25)}k()}},a)}function A(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function j(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function M(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),j(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function N(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),j(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function P(e){let{ctx:t}=e,n=Di[l%Di.length];l=(l+1)%Di.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function F(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(M(e),Math.random()<.35&&M(e)),y>.08&&A(e),F())},n)}function I(t){o===null&&e&&T()&&b===`lofi`&&(t&&P(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(P(e),I(!1))},Ei))}function ee(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(N(e),ee())},n)}function te(){T()?(v>.02?k():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?F():a!==null&&(clearTimeout(a),a=null),b===`lofi`?I(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?ee():s!==null&&(clearTimeout(s),s=null)):w(!0)}function L(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=ki(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,wi-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=ki(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;default:return t}}function R(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!Li(),o=!!d.fireplaceOn,s=!!d.isInterior,l=Oi(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<Si)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=Ai(d.hearthIntensity),C=o?S:0;v=C;let w=Ai(d.dayFactor),T=Mi(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?gi:0,i,_i);let D=l===`hearth`?1:l===`rain`?.62:.48,O=l===`hearth`?1:l===`rain`?.42:.36,k=s?158:108,A=s?4200:1550,j=C*D*(s?.42:.11),M=C*D*(s?.095:.018),N=C*D*(s?.28:.048);E(e.rumbleFilter.frequency,k,i,bi),E(e.crackleWarmFilter.frequency,A,i,bi),E(e.rumbleGain.gain,j,i,xi),E(e.emberBodyGain.gain,M,i,xi),E(e.crackleBus.gain,N,i,xi);let P=(s?.36:1)*O,F=(s?.22:1)*O,I=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*P*I,i,yi),E(e.springMistFilter.frequency,s?1150:1650,i,bi),E(e.springMistGain.gain,T.spring*.065*F,i,yi),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*O,i,yi);let ee=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*P*(.94+.08*w),i,yi),E(e.summerCricketGain.gain,T.summer*.032*ee*(s?.28:1)*O,i,yi),E(e.autumnBodyGain.gain,T.autumn*.18*P*I,i,yi),E(e.autumnRustleGain.gain,T.autumn*.11*F*(.9+.15*w),i,yi);let L=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,bi),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*L*O,i,yi),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*L*O,i,yi);let R=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,bi),E(e.rainBodyGain.gain,R?s?.075:.115:0,i,yi),E(e.rainResonanceGain.gain,R?s?.095:.024:0,i,yi),E(e.rainDropBus.gain,R?s?.44:.75:0,i,yi);let z=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,bi),E(e.lofiGain.gain,z?s?.46:.25:0,i,yi);let B=R||z;E(e.vinylWarmthGain.gain,B?s?.011:.006:0,i,yi),E(e.vinylTickBus.gain,B?s?.28:.14:0,i,yi),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,yi),te()}function z(){if(!n&&e){if(Li())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!Li()&&R(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,z),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=D(),!e))return;if(Li()){R(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||Li())return;R(!0);return}if(w(!0),!e)return;R(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},vi)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:Oi(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&R(!1))},playSfx(t){if(e&&T())try{L(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,z),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function zi(e){return e}function Bi(e,t){e.setState(t)}function Vi(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?Bi(e,{inspectingProp:t,focusedProp:t}):Bi(e,{inspectingProp:t})}function Hi(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):Bi(e,{cinemaTourActive:t})}var Ui=[17.2,13.3,17.8],Wi=ve.isometric.target,Gi=ve.isometric.fov,Ki=.36,qi=1.32,Ji=8.5,Yi=36,Xi=.065,Zi=.72,Qi=.85,$i=.64,ea=.72,ta=.65,na=.58,ra=.42,ia=.4,aa=.5,oa=.42,sa=.28,ca=.78,la=1.28,ua=9.5,da=32,fa=56,pa=1.15,ma=.16,ha=1.15,ga=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],_a=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],va=[14.6,18.8,15.2],ya=[0,1.65,-.15],ba=ve.cutaway.fov,xa=.26,Sa=1.28,Ca=7.5,wa=36,Ta=.8,Ea=.5,Da=43.5,Oa=1.18,ka=-.65,Aa=46,ja=1.12,Ma=74,Na=ye.eyeHeight,Pa=ye.playerRadius,Fa=2.85,Ia=4.1,La=1.15,Ra=.08,za=.01,Ba=1.85,Va=.45,Ha=1.5,Ua=.55,Wa=1.25,Ga=z.degToRad(62),Ka=4,qa=.0032,Ja=.0044,Ya=.02,Xa=90,Za=5.5,Qa=3.2,$a=.12,eo=6,to=4,no=.55,ro=q.roof.cutawayLiftY,io=ve.interiorSpawn.fov,ao={living:{position:ve.interiorSpawn.spawnPosition,target:ve.interiorSpawn.spawnTarget,floorY:q.groundFloorY},study:{position:[1.45,q.groundFloorY+Na,-1.55],target:[3.82,1.42,-1.42],floorY:q.groundFloorY},wellness:{position:[1.55,q.groundFloorY+Na,1.32],target:[3.15,1.08,1.05],floorY:q.groundFloorY},loft:{position:[.55,q.loftFloorY+Na,-2.2],target:[2.4,4.25,-1.6],floorY:q.loftFloorY},deck:{position:[.25,q.floors.deckFront.topY+Na,3.85],target:[-.8,2,1.5],floorY:q.floors.deckFront.topY}};function oo(e,t,n){return e<t?t:e>n?n:e}function so(e){return e<0?0:e>1?1:e}function co(e){let t=so(e);return t*t*(3-2*t)}function lo(e,t,n){return co((n-e)/(t-e))}function uo(e){let t=so(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function fo(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function po(e,t){return fo(t-e)}function mo(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:oo(Math.asin(oo(t/r,-1,1)),-Ga,Ga)}}function ho(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function go(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function _o(e){return Array.isArray(e)?e:[e]}function vo(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();t+=Math.floor(a?a.count/3:i.count/3)}if(t===0)return null;let n=new Float32Array(t*9),r=new I,i=new I,a=new I,o=0;for(let t=0;t<e.length;t++){let s=e[t],c=s.geometry,l=c.getAttribute(`position`);if(!l)continue;s.updateWorldMatrix(!0,!1);let u=s.matrixWorld,d=u.determinant()<0,f=c.getIndex();if(f){let e=Math.floor(f.count/3);for(let t=0;t<e;t++){let e=f.getX(t*3),s=f.getX(t*3+(d?2:1)),c=f.getX(t*3+(d?1:2));r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}else{let e=Math.floor(l.count/3);for(let t=0;t<e;t++){let e=t*3,s=t*3+(d?2:1),c=t*3+(d?1:2);r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}}let s=new A;return s.setAttribute(`position`,new x(n,3)),s.computeBoundingBox(),s.computeBoundingSphere(),{geometry:s,bvh:new de(s,{strategy:2,maxDepth:24,targetLeafSize:8})}}function yo(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof te))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of _o(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof te){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of _o(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function bo(e,t,n,r){let i=!1,a=!1;n.root.updateMatrixWorld(!0);let o=[],s=[];n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof te))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?o.push(e):s.push(e)});let c=vo(o),l=vo(s),u=n.groups.Roof_Detachable,d=u.position.y,f=yo(n),p=!1,h=()=>p||go(),g=e=>{let t=h();e?(v.rotateSpeed=t?ia:ra,v.zoomSpeed=t?Math.min(aa,ea):aa):(v.rotateSpeed=t?$i:Zi,v.zoomSpeed=t?ea:Qi)},v=new ie(e,t);v.enableDamping=!0,v.dampingFactor=Xi,v.enablePan=!1,g(!1),v.minPolarAngle=Ki,v.maxPolarAngle=qi,v.minDistance=Ji,v.maxDistance=Yi,v.minAzimuthAngle=-1/0,v.maxAzimuthAngle=1/0;let y=e=>{v.minAzimuthAngle=-1/0,v.maxAzimuthAngle=1/0,g(!1),e===`cutaway`?(v.minPolarAngle=xa,v.maxPolarAngle=Sa,v.minDistance=Ca,v.maxDistance=wa):(v.minPolarAngle=Ki,v.maxPolarAngle=qi,v.minDistance=Ji,v.maxDistance=Yi)},x=(e,t)=>{L.subVectors(e,t),R.setFromVector3(L);let n=Math.max(.65,R.radius);v.minDistance=Math.max(.55,n*ca),v.maxDistance=n*la,v.minPolarAngle=oo(R.phi-sa,.22,Math.PI-.22),v.maxPolarAngle=oo(R.phi+sa,.22,Math.PI-.22),v.minAzimuthAngle=R.theta-oa,v.maxAzimuthAngle=R.theta+oa,g(!0)},S=()=>{let t=C.copy(e.position),n=T.copy(v.target),r=v.enableDamping;v.enableDamping=!1,v.update(),v.enableDamping=r,e.position.copy(t),v.target.copy(n),e.lookAt(n)},C=new I,T=new I,E=new I,D=new I,O=new I,k=new I,A=new I,j=new F,M=new m(new I,new I(0,-1,0)),N=new I,P=new I,ee=new I,L=new I,R=new _,B=new w(ga.map(e=>new I(e[0],e[1],e[2])),!0,`centripetal`),ne=new w(_a.map(e=>new I(e[0],e[1],e[2])),!0,`centripetal`),V=r.getState().viewMode,H=+(V===`cutaway`),U=-1,W=null,G=null,re=42,K=!1,ae=0,oe=r.getState().seasonValue,se=0,ce=pa,le=0,ue=new I,de=new I,fe=Gi,q=ao.living,pe=mo(q.target[0]-q.position[0],q.target[1]-q.position[1],q.target[2]-q.position[2]),J=new I(q.position[0],q.floorY,q.position[2]),ge=q.floorY+Na,_e=pe.yaw,be=pe.pitch,xe=_e,Se=be,we=new b(0,0),Te=null,Ee=0,De=new b(0,0),Y=null,Oe=new Set,ke=new Set,Ae=null,je=0,Me=0,Ne=0,Pe=0,Fe=!1,Ie=!1,Le=!1,Re=0,ze=0,Be=0,Ve=0,He=0,Ue=0,We=0,Ge=()=>{Re=0,ze=0},Ke=()=>{Be=0,Ve=0,He=0,Ue=0,We=0},qe=0,Je=[q.position[0],q.position[1],q.position[2]],Ye=_e,Xe=r.getState().activeAreaId,Ze=e=>{Ie=e,Le!==e&&(Le=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},Qe=e=>{let t=so(e);if(Math.abs(t-U)<1e-5)return;U=t;let n=co(t)*ro;u.position.y=d+n;let r=t<.96;u.visible=r;let i=so(1-lo(.12,.95,t)),a=t>.001&&r;for(let e=0;e<f.fadeEntries.length;e++){let t=f.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<f.emissiveMeshes.length;e++)f.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-lo(.2,.94,t));for(let e=0;e<f.snowCaps.length;e++){let t=f.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},$e=(e,t,n)=>{if(!c)return t;let r=t+Va;M.origin.set(e,r,n),M.direction.set(0,-1,0);let i=6.45,a=c.bvh.raycast(M,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<no)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=c.bvh.raycast(M,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<no)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},et=(e,t,n,r,i)=>{let a=Pa,o=a*a;D.set(t.x,n,t.z),j.min.set(t.x-a,n-a,t.z-a),j.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(j),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(k),k.y>=no))||(e.closestPointToPoint(D,O),A.subVectors(D,O),A.lengthSq()>=o))return!1;let n=A.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=A.x,u=A.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,D.x=t.x,D.z=t.z,j.min.x=t.x-a,j.max.x=t.x+a,j.min.z=t.z-a,j.max.z=t.z+a}}else{e.getNormal(k),l=k.x,u=k.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,D.x=t.x,D.z=t.z,j.min.x=t.x-a,j.max.x=t.x+a,j.min.z=t.z-a,j.max.z=t.z+a}}return!1}})},tt=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=oo(Math.ceil(n/$a),1,eo),i=e/r,a=t/r,o=ye.plinthWalkBoundsXZ,s=o.minX+Pa,u=o.maxX-Pa,d=o.minZ+Pa,f=o.maxZ-Pa;for(let e=0;e<r;e++){let e=J.x,t=J.y,n=J.z;J.x=oo(J.x+i,s,u),J.z=oo(J.z+a,d,f);let r=t+Va;for(let e=0;e<to;e++)l&&(et(l.bvh,J,t+Ua,!1,r),et(l.bvh,J,t+Wa,!1,r)),c&&(et(c.bvh,J,t+Ua,!0,r),et(c.bvh,J,t+Wa,!0,r)),J.x=oo(J.x,s,u),J.z=oo(J.z,d,f);let o=$e(J.x,t,J.z);if(o===null||t-o>Ha){J.set(e,t,n);break}J.y=o}},nt=()=>{e.position.set(J.x,ge,J.z);let t=Math.cos(be);E.set(J.x+Math.sin(_e)*t,ge+Math.sin(be),J.z+Math.cos(_e)*t),e.up.set(0,1,0),e.lookAt(E)},rt=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},it=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=Ta?0:lo(Ta,Ea,t)},at=e=>{let t=it();return e===`interior`?z.lerp(io,Ma,t):e===`cutaway`?z.lerp(ba,Aa,t):z.lerp(Gi,Da,t)},ot=e=>e+it()*(Da-Gi),st=e=>oo(e+it()*ua,32,66),ct=e=>{let t=it();if(e===`cutaway`){let e=new I(...ya),n=new I(...va),r=z.lerp(1,ja,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:at(`cutaway`)}}let n=new I(Wi[0],Wi[1]+ka*t,Wi[2]),r=new I(Ui[0]-Wi[0],Ui[1]-Wi[1],Ui[2]-Wi[2]),i=z.lerp(1,Oa,t);return{pos:n.clone().addScaledVector(r,i),target:n,fov:at(`isometric`)}},lt=e.aspect,ut=(t,n=4)=>V!==`interior`||W!==null||K?t.copy(v.target):(e.getWorldDirection(N),t.copy(e.position).addScaledVector(N,n)),dt=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,ft=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&S();let n=e.position.clone(),r=ut(new I,4.5),i=mo(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z);Y={kind:t.kind,elapsed:0,duration:Math.max(.01,dt(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:t.destFloorY??t.endPos.y-Na,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},pt=t=>{if(!Y)return;let n=Y;if(Y=null,n.kind===`interior_fly`&&t){J.set(n.endPos.x,n.destFloorY,n.endPos.z);let e=$e(J.x,J.y,J.z);e!==null&&(J.y=e),ge=J.y+Na,_e=n.destYaw,be=n.destPitch,xe=_e,Se=be,rt(n.endFov),nt()}else if(n.kind===`interior_look`){e.getWorldDirection(N);let t=mo(N.x,N.y,N.z);_e=t.yaw,be=t.pitch,xe=_e,Se=be}else n.kind===`exterior`?S():n.kind===`prop_inspect`&&(t&&W!==null?(x(n.endPos,n.endTarget),v.enabled=!0,e.position.copy(n.endPos),v.target.copy(n.endTarget),rt(n.endFov),e.lookAt(n.endTarget),S()):(v.enabled=V!==`interior`,v.enabled&&S()))},mt=()=>{Te=null,Ee=0},ht=t=>{let n=V===`interior`?e.position.x:J.x,i=V===`interior`?e.position.y:ge,o=V===`interior`?e.position.z:J.z,s=Ce(n,i,o),c=Math.hypot(n-Je[0],i-Je[1],o-Je[2]),l=Math.abs(po(Ye,_e));if(!(!t&&(V!==`interior`||s===Xe)&&(qe<.05||c<.03&&l<.025))){qe=0,Je[0]=n,Je[1]=i,Je[2]=o,Ye=_e,V===`interior`&&(Xe=s),a=!0;try{V===`interior`?r.setState({playerPos:[n,i,o],playerYaw:_e,activeAreaId:s}):r.setState({playerPos:[n,i,o],playerYaw:_e})}finally{a=!1}}},gt=()=>{let e=W!==null||G!==null;if(W=null,G=null,e){y(V===`cutaway`?`cutaway`:`isometric`);let e=zi(r.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){a=!0;try{Vi(r,null,!1)}finally{a=!1}}}},_t=()=>{if(i)return;let e=K;K=!1,le=0,e&&(y(V===`cutaway`?`cutaway`:`isometric`),v.enabled=V!==`interior`,v.enabled&&S());let t=zi(r.getState());if(e||t.cinemaTourActive===!0){a=!0;try{Hi(r,!1)}finally{a=!1}}},vt=()=>{if(i||K)return;gt(),pt(!1),mt(),Ge(),Ke(),we.set(0,0),Oe.clear(),Ze(!1),ue.copy(e.position),ut(de,4.5),fe=e.fov,V=`isometric`,y(`isometric`),v.enabled=!0,v.target.copy(de),ae=0,se=0,ce=r.getState().reducedMotion?ma:pa,oe=r.getState().seasonValue,le=0,K=!0;let t=r.getState();a=!0;try{t.viewMode!==`isometric`&&r.setViewMode(`isometric`,null),Hi(r,!0)}finally{a=!1}Xe=null},yt=()=>K,bt=e=>{if(i)return;K&&_t(),gt();let t=V,n=e??`living`,o=ao[n];if(t!==`interior`){a=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{a=!1}}V=`interior`,v.enabled=!1,mt(),Ge(),Ke(),we.set(0,0),Ze(!1);let s=new I(...o.position),c=new I(...o.target),l=$e(s.x,o.floorY,s.z)??o.floorY;s.y=l+Na;let u=mo(c.x-s.x,c.y-s.y,c.z-s.z);J.set(s.x,l,s.z),ge=l+Na,_e=u.yaw,be=u.pitch,xe=_e,Se=be;let d=t!==`interior`&&n===`living`,f=d?new I(ve.interiorSpawn.approachPosition[0],ve.interiorSpawn.approachPosition[1]+.35,ve.interiorSpawn.approachPosition[2]+.35):null;ft({kind:`interior_fly`,endPos:s,endTarget:c,endFov:at(`interior`),duration:d?.95:.72,controlPos:f,destFloorY:l});let p=r.getState();if(p.viewMode!==`interior`||p.activeAreaId!==n){a=!0;try{r.setViewMode(`interior`,n)}finally{a=!1}}Xe=n,ht(!0)},xt=e=>{if(i)return;if(Ge(),Ke(),K&&_t(),gt(),e===`interior`){if(V===`interior`)return;bt(r.getState().activeAreaId??`living`);return}V=e,mt(),we.set(0,0),Oe.clear(),y(e),v.enabled=!0;let t=ct(e);if(ft({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){a=!0;try{r.setViewMode(e,null)}finally{a=!1}}Xe=null},St=()=>{Ge(),Ke(),xt(`isometric`)},Ct=(e,t)=>{if(!i){if(Ge(),Ke(),K&&_t(),gt(),t===!0||t===void 0&&V===`interior`)bt(e);else{if(V===`interior`){V=`isometric`,y(`isometric`),v.enabled=!0,mt(),we.set(0,0),Oe.clear(),a=!0;try{r.setViewMode(`isometric`,e)}finally{a=!1}}if(V===`cutaway`){let t=me[e],n=new I(...t.cutawayAnchor),r=n.clone().add(new I(5.8,7.6,6.2));ft({kind:`exterior`,endPos:r,endTarget:n,endFov:at(`cutaway`),duration:.72})}else{let t=ve.areas[e];ft({kind:`exterior`,endPos:new I(...t.position),endTarget:new I(...t.target),endFov:ot(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){a=!0;try{r.setState({activeAreaId:e})}finally{a=!1}}Xe=e}}},wt=t=>{if(i)return;K&&_t();let n=he[t];if(!n)return;if(G===null){let t=Y!==null&&Y.kind===`interior_fly`,n=t?Y.endPos.clone():e.position.clone(),i=t?Y.endTarget.clone():ut(new I,4.5),a=t?Y.endFov:e.fov,o=t?new I(Y.endPos.x,Y.destFloorY,Y.endPos.z):J.clone(),s=t?Y.destFloorY+Na:ge,c=t?Y.destYaw:_e,l=t?Y.destPitch:be;G={viewMode:V,position:n,target:i,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:r.getState().activeAreaId}}mt(),Ge(),Ke(),we.set(0,0),Oe.clear(),Ze(!1);let o,s,c;n.inspectPose?(o=new I(...n.inspectPose.inspectCameraPos),s=new I(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new I(...n.position),o=s.clone().add(new I(1.2,.5,1.4)),c=42),W=t,re=c;let l=st(c);a=!0;try{Vi(r,t,!0)}finally{a=!1}r.getState().reducedMotion?(Y=null,x(o,s),v.enabled=!0,e.position.copy(o),v.target.copy(s),rt(l),e.lookAt(s),S()):(v.enabled=!1,ft({kind:`prop_inspect`,endPos:o,endTarget:s,endFov:l,duration:ta}))},Tt=()=>{if(i)return;let t=G;W=null,G=null;let n=zi(r.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){a=!0;try{Vi(r,null,!1)}finally{a=!1}}if(!t)return;mt(),Ge(),Ke(),we.set(0,0),Oe.clear(),Ze(!1),V=t.viewMode;let o=r.getState().reducedMotion;if(t.viewMode===`interior`){if(y(`isometric`),v.enabled=!1,J.copy(t.playerFootPos),ge=t.smoothedEyeY,_e=t.yaw,be=t.pitch,xe=t.yaw,Se=t.pitch,r.getState().viewMode!==`interior`){a=!0;try{r.setViewMode(`interior`,t.activeAreaId??`living`)}finally{a=!1}}if(o){Y=null,rt(t.fov),nt(),ht(!0);return}ft({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:na,destFloorY:t.playerFootPos.y,destYaw:t.yaw,destPitch:t.pitch})}else{if(y(t.viewMode),v.enabled=!0,r.getState().viewMode!==t.viewMode){a=!0;try{r.setViewMode(t.viewMode,t.activeAreaId)}finally{a=!1}}o?(Y=null,e.position.copy(t.position),v.target.copy(t.target),rt(t.fov),e.lookAt(t.target),S()):ft({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:na})}},Et=e=>{if(i||V!==`interior`||W!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;Ke(),Y&&pt(!0);let t=ye.plinthWalkBoundsXZ,n=oo(e.x,t.minX+Pa,t.maxX-Pa),r=oo(e.z,t.minZ+Pa,t.maxZ-Pa);Te=new I(n,e.y,r),Ee=0,De.set(J.x,J.z)},Dt=(e,t)=>{if(i)return;let n=Number.isFinite(e)?oo(e,-1,1):0,a=Number.isFinite(t)?oo(t,-1,1):0,o=Math.hypot(n,a);o>1?(Re=n/o,ze=a/o):(Re=n,ze=a),o>Ra&&V===`interior`&&W===null&&!K&&r.getState().portalModalProp===null&&(mt(),Y&&pt(!0))},Ot=()=>!K&&(W!==null||V!==`interior`),kt=()=>{!i&&K&&_t()},X=()=>{K&&_t(),Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&pt(!0)},At=()=>{Ot()&&Ae===null&&ke.size===0&&Ze(!1)},jt=e=>{if(i||e.target!==t)return;K&&_t(),Ke();let n=Ot(),r=e.pointerType===`touch`;r!==p&&(p=r,n&&g(W!==null)),r&&(ke.add(e.pointerId),ke.size>=2&&n&&Ze(!0)),n?(Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&pt(!0),Ae===null&&(e.pointerType!==`mouse`||e.button===0)&&(Ae=e.pointerId,je=e.clientX,Me=e.clientY,Ne=e.clientX,Pe=e.clientY,Fe=!1)):(e.pointerType!==`mouse`||e.button===0)&&Ae===null&&(Ae=e.pointerId,je=e.clientX,Me=e.clientY,Ne=e.clientX,Pe=e.clientY,Fe=!1,We=r?performance.now():0)},Mt=e=>{if(i||Ae!==e.pointerId)return;let t=e.clientX-je,n=e.clientY-Me,r=e.clientX-Ne,a=e.clientY-Pe;Ne=e.clientX,Pe=e.clientY;let o=V===`interior`&&W===null&&!K;if(!Fe){if(Math.hypot(t,n)<Ka)return;Fe=!0,Ze(!0),o&&(mt(),Y&&pt(!0))}if(o){let t=e.pointerType===`touch`,n=t?Ja:qa,i=r*n,o=a*n;if(xe=fo(xe+i),Se=oo(Se+o,-Ga,Ga),t){let e=performance.now();if(Math.hypot(r,a)>=.25){let t=oo((We>0?e-We:16)/1e3,.008,.08),n=oo(i/t,-5.5,Za),r=oo(o/t,-3.2,Qa);if(He===0&&Ue===0)He=n,Ue=r;else{let e=oo(1-Math.exp(-26*t),.25,.72);He+=(n-He)*e,Ue+=(r-Ue)*e}We=e}else We>0&&e-We>16&&(He*=.5,Ue*=.5)}}},Nt=e=>{if(e.pointerType===`touch`&&ke.delete(e.pointerId),Ae===e.pointerId){let t=V===`interior`&&W===null&&!K;e.type===`pointerup`&&e.pointerType===`touch`&&Fe&&t&&!r.getState().reducedMotion&&r.getState().portalModalProp===null&&We>0&&performance.now()-We<Xa?(Be=Math.abs(He)>=Ya?oo(He,-5.5,Za):0,Ve=Math.abs(Ue)>=Ya?oo(Ue,-3.2,Qa):0):(Be=0,Ve=0),He=0,Ue=0,We=0,Ae=null,Fe=!1}Ae===null&&ke.size===0&&Ze(!1)},Pt=()=>{i||(K&&_t(),Y&&(Y.kind===`exterior`||Y.kind===`prop_inspect`)&&pt(!0))},Ft=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,It=e=>{i||e.metaKey||e.ctrlKey||e.altKey||ho(e.target)||ho(document.activeElement)||(K&&Ft(e.code)?_t():V===`interior`&&W===null&&r.getState().portalModalProp===null&&Ft(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(Oe.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(mt(),Y&&pt(!0)))))},Lt=e=>{Oe.delete(e.code)},Rt=()=>{Oe.clear(),ke.clear(),Ae=null,Fe=!1,Ge(),Ke(),Ze(!1)},zt=()=>{document.hidden&&Rt()};v.addEventListener(`start`,X),v.addEventListener(`end`,At),t.addEventListener(`pointerdown`,kt,{capture:!0,passive:!0}),t.addEventListener(`wheel`,kt,{capture:!0,passive:!0}),t.addEventListener(`touchstart`,kt,{capture:!0,passive:!0}),t.addEventListener(`pointerdown`,jt,{passive:!0}),t.addEventListener(`wheel`,Pt,{passive:!0}),window.addEventListener(`pointermove`,Mt,{passive:!0}),window.addEventListener(`pointerup`,Nt,{passive:!0}),window.addEventListener(`pointercancel`,Nt,{passive:!0}),window.addEventListener(`keydown`,It),window.addEventListener(`keyup`,Lt),window.addEventListener(`blur`,Rt),document.addEventListener(`visibilitychange`,zt);let Bt=r.subscribe(e=>{if(a||i)return;e.portalModalProp!==null&&(Oe.size>0&&Oe.clear(),Ge(),Ke());let t=zi(e);if(t.cinemaTourActive===!1&&K)_t();else if(t.cinemaTourActive===!0&&!K){vt();return}t.inspectingProp===null&&W!==null?Tt():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==W?wt(t.inspectingProp):e.viewMode!==V&&(e.viewMode===`interior`?bt(e.activeAreaId??`living`):xt(e.viewMode))});if(V===`cutaway`){y(`cutaway`);let t=ct(`cutaway`);e.position.copy(t.pos),v.target.copy(t.target),rt(t.fov),v.enabled=!0,v.update()}else if(V===`interior`){let e=ao[r.getState().activeAreaId??`living`],t=$e(e.position[0],e.floorY,e.position[2])??e.floorY;J.set(e.position[0],t,e.position[2]),ge=t+Na;let n=mo(e.target[0]-e.position[0],e.target[1]-(t+Na),e.target[2]-e.position[2]);_e=n.yaw,be=n.pitch,xe=_e,Se=be,v.enabled=!1,rt(at(`interior`)),nt()}else{y(`isometric`);let t=ct(`isometric`);e.position.copy(t.pos),v.target.copy(t.target),rt(t.fov),v.enabled=!0,v.update()}return Qe(H),{update:t=>{if(i)return{cutawayFactor:H,isDragging:!1};let n=Number.isFinite(t)?oo(t,0,.05):0,o=r.getState().reducedMotion;if(!Y&&!K&&Math.abs(e.aspect-lt)>.01&&(lt=e.aspect,rt(W===null?at(V):st(re))),K){let t=o?fa:da;ae=(ae+n)%t;let i=ae/t;le=so(lo(.69,.76,i)*(1-lo(.85,.92,i))),B.getPointAt(i,P),ne.getPointAt(i,ee);let s=it();if(s>.001){let e=z.lerp(1,ha,s);L.subVectors(P,ee),P.copy(ee).addScaledVector(L,e)}let c=z.lerp(at(`isometric`),at(`cutaway`),le);if(se<ce){se=Math.min(ce,se+n);let t=uo(se/Math.max(.01,ce));e.position.lerpVectors(ue,P,t),E.lerpVectors(de,ee,t),rt(z.lerp(fe,c,t))}else e.position.copy(P),E.copy(ee),rt(c);v.target.copy(E),e.up.set(0,1,0),e.lookAt(E);let l=((oe+i*4)%4+4)%4;a=!0;try{r.setSeasonContinuous(l)}finally{a=!1}}let s=K?le:+(V===`cutaway`),c=s-H;if(Math.abs(c)<5e-4?H=s:(H+=c*(1-Math.exp(-(o?44:5.5)*n)),Math.abs(s-H)<5e-4&&(H=s)),Qe(H),K)return{cutawayFactor:H,isDragging:Ie};if(Y){Y.elapsed+=n;let t=so(Y.elapsed/Y.duration),r=uo(t);if(Y.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*Y.startPos.x+i*Y.controlPos.x+a*Y.endPos.x,n*Y.startPos.y+i*Y.controlPos.y+a*Y.endPos.y,n*Y.startPos.z+i*Y.controlPos.z+a*Y.endPos.z)}else e.position.lerpVectors(Y.startPos,Y.endPos,r);E.lerpVectors(Y.startTarget,Y.endTarget,r);let i=z.lerp(Y.startFov,Y.endFov,r);if(rt(i),Y.kind===`exterior`||Y.kind===`prop_inspect`)v.target.copy(E),e.lookAt(E);else{e.up.set(0,1,0),e.lookAt(E);let t=mo(E.x-e.position.x,E.y-e.position.y,E.z-e.position.z);_e=t.yaw,be=t.pitch,xe=_e,Se=be}if(t>=1){let e=Y;if(Y=null,e.kind===`exterior`)S();else if(e.kind===`prop_inspect`)x(e.endPos,e.endTarget),v.enabled=!0,S();else{J.set(e.endPos.x,e.destFloorY,e.endPos.z);let t=$e(J.x,J.y,J.z);t!==null&&(J.y=t),ge=J.y+Na,_e=e.destYaw,be=e.destPitch,xe=_e,Se=be,nt(),ht(!0)}}else V===`interior`&&W===null&&(qe+=n,ht(!1));return{cutawayFactor:H,isDragging:Ie}}if(W!==null||V!==`interior`)return v.update(),{cutawayFactor:H,isDragging:Ie};let l=r.getState().portalModalProp!==null;if(!l){let e=Oe.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!Oe.has(`KeyQ`)-+!!e;t!==0&&(Ke(),xe=fo(xe+t*Ba*n))}if(Be!==0||Ve!==0){if(o||l||Ae!==null)Be=0,Ve=0;else{xe=fo(xe+Be*n);let e=Se+Ve*n;e>=Ga||e<=-Ga?(Se=oo(e,-Ga,Ga),Ve=0):Se=e;let t=Math.exp(-7.5*n);Be*=t,Ve*=t,Math.abs(Be)<Ya&&(Be=0),Math.abs(Ve)<Ya&&(Ve=0)}}let u=0,d=0;if(!l){let e=(Oe.has(`KeyW`)||Oe.has(`ArrowUp`)?1:0)-(Oe.has(`KeyS`)||Oe.has(`ArrowDown`)?1:0),t=(Oe.has(`KeyD`)||Oe.has(`ArrowRight`)?1:0)-(Oe.has(`KeyA`)||Oe.has(`ArrowLeft`)?1:0),r=e!==0||t!==0,i=Math.hypot(Re,ze);i>Ra&&mt();let a=i>(Te?Ra:za);if(r||a){let n=0,o=0,s=0;if(r&&!a){let r=Math.hypot(e,t);n=e/r,o=t/r,s=Oe.has(`ShiftLeft`)||Oe.has(`ShiftRight`)?Ia:Fa}else if(!r&&a){let e=Math.min(1,i);n=ze/i,o=Re/i,s=Fa*La*e}else{let r=Math.hypot(e,t),a=e/r+ze,c=t/r+Re,l=Math.hypot(a,c);if(l>1e-4){n=a/l,o=c/l;let e=Oe.has(`ShiftLeft`)||Oe.has(`ShiftRight`)?Ia:Fa,t=Fa*La*Math.min(1,i);s=Math.max(e,t)*Math.min(1,l)}}if(s>0){let e=Math.sin(_e),t=Math.cos(_e);u=(e*n-t*o)*s,d=(t*n+e*o)*s}}else if(Te){let e=Te.x-J.x,t=Te.z-J.z,r=Math.hypot(e,t);if(r<.22)mt();else{let i=Fa*(r<.45?oo(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!Ie){let r=po(xe,Math.atan2(e,t));xe=fo(xe+r*(1-Math.exp(-5*n)))}Ee+=n,Ee>=.45&&(Math.hypot(J.x-De.x,J.z-De.y)<.04?(mt(),u=0,d=0):(Ee=0,De.set(J.x,J.z)))}}}if(o)_e=xe,be=Se;else{let e=1-Math.exp(-22*n);_e=fo(_e+po(_e,xe)*e),be=oo(be+(Se-be)*e,-Ga,Ga)}let f=u!==0||d!==0,p=1-Math.exp(-(o?40:f?14:16)*n);we.x+=(u-we.x)*p,we.y+=(d-we.y)*p,!f&&we.lengthSq()<25e-6&&we.set(0,0),(we.x!==0||we.y!==0)&&tt(we.x*n,we.y*n);let m=J.y+Na,h=m-ge;return Math.abs(h)<1e-4||o?ge=m:ge+=h*(1-Math.exp(-16*n)),nt(),qe+=n,ht(!1),{cutawayFactor:H,isDragging:Ie}},setViewMode:xt,flyToArea:Ct,enterCabin:bt,exitToExterior:St,focusProp:wt,exitPropInspect:Tt,startCinemaTour:vt,stopCinemaTour:_t,isCinemaTourActive:yt,moveToPoint:Et,setVirtualMove:Dt,getPlayerPose:()=>V===`interior`?{position:[e.position.x,e.position.y,e.position.z],yaw:_e,pitch:be}:{position:[J.x,ge,J.z],yaw:_e,pitch:be},getCutawayFactor:()=>H,dispose:()=>{if(!i){i=!0,K=!1,W=null,G=null,Bt(),v.removeEventListener(`start`,X),v.removeEventListener(`end`,At),t.removeEventListener(`pointerdown`,kt,!0),t.removeEventListener(`wheel`,kt,!0),t.removeEventListener(`touchstart`,kt,!0),t.removeEventListener(`pointerdown`,jt),t.removeEventListener(`wheel`,Pt),window.removeEventListener(`pointermove`,Mt),window.removeEventListener(`pointerup`,Nt),window.removeEventListener(`pointercancel`,Nt),window.removeEventListener(`keydown`,It),window.removeEventListener(`keyup`,Lt),window.removeEventListener(`blur`,Rt),document.removeEventListener(`visibilitychange`,zt),Rt(),v.dispose(),c?.geometry.dispose(),l?.geometry.dispose();for(let e=0;e<f.ownedClones.length;e++)f.ownedClones[e].dispose()}}}}function xo(e){return e}function So(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var Co=6,wo=10,To=30,Eo=36,Do=1.6,Oo=.55,ko=.55,Ao=1.85,jo=.72,Mo=.018,No=340,Po=50,Fo=50,Io=.04,Lo=9,Ro=18,zo=2.35,Bo=1.65,Vo=-.15,Ho=.85,Uo=.45,Wo=.18,Go=.08,Ko=0,qo=-.384,Jo=-.28,Yo=.08,Xo=.022,Zo=2.6,Qo=null;try{Qo=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{Qo=null}var $o=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),es=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),ts=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),ns=new M(`#f59e0b`),rs=new M(`#2dd4bf`);function is(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function as(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function os(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function ss(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function cs(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function ls(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function us(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==j.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==j.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function ds(e,t,r,i,a){let o=!1,s=null,c=null;r.root.updateWorldMatrix(!0,!0);let l=new Set(r.emissiveMeshes),u=new Map,d=new Map,p=new Set,m=[],h=[],g=new Map,_=[],v=(e,t)=>{if(p.has(e))return;p.add(e),u.set(e,t);let n=d.get(t);n||(n=[],d.set(t,n)),n.push(e)};for(let e of J){let t=e.nodeName,n=r.props[t],i=new Map,a=[],o=new Set;n&&n.traverse(e=>{if(!(e instanceof te)||(v(e,t),l.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof ne)||ls(e))return e;let n=i.get(e);if(n||(n=us(e,t),i.set(e,n),m.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(h.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(h.push({mesh:e,material:n}),e.material=t)}});let s={propName:t,entries:a,tint:es.has(t)?rs:ns,weight:0,dirty:!1};g.set(t,s),_.push(s)}for(let e of r.emissives.hearth)v(e,`Prop_Fireplace`);for(let e of r.emissives.flames)v(e,`Prop_Fireplace`);for(let e of r.emissives.dimmerHalo)v(e,`Prop_Main_Dimmer`);let y=r.root.getObjectByName(`Dimmer_Backplate`);y&&y.traverse(e=>{e instanceof te&&v(e,`Prop_Main_Dimmer`)});let x=new Set,S=[],w=[],T=r.groups.Col_Walkable;T&&T.traverse(e=>{e instanceof te&&(S.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&x.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&w.push(e))});let E=r.groups.Roof_Detachable,D=[];E&&E.traverse(e=>{e instanceof te&&D.push(e)});let O=new f(.1,.16,28),k=new N({color:6809849,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,side:2}),A=new te(O,k);A.name=`Floor_Tap_Ripple`,A.rotation.x=-Math.PI/2,A.visible=!1,A.castShadow=!1,A.receiveShadow=!1,A.renderOrder=12,A.frustumCulled=!1,(r.root.parent??r.root).add(A);let j=Oo,M=!1,P=e=>{A.position.set(e.x,e.y+Mo,e.z),A.scale.setScalar(ko),k.opacity=jo,A.visible=!0,j=0,M=!0},ee=(e,t,n)=>{if(!M)return;if(t!==`interior`){M=!1,A.visible=!1,k.opacity=0;return}let r=n?Oo*.5:Oo;j+=e;let i=is(j/r);if(i>=1){M=!1,A.visible=!1,k.opacity=0;return}let a=1-i,o=1-a*a*a,s=z.lerp(ko,Ao,o);A.scale.setScalar(s),k.opacity=jo*(1-i)*(1-i*.35)},L=new Map,R=new I(...he.Prop_Front_Door.position),B=new I(...he.Prop_Patio_Door.position);for(let e of J)if(e.nodeName===`Prop_Front_Door`)L.set(e.nodeName,[R]);else if(e.nodeName===`Prop_Patio_Door`)L.set(e.nodeName,[B]);else if(e.nodeName===`Prop_Fireplace`)L.set(e.nodeName,[new I(q.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=q.gardenBollards.map(e=>new I(e.position[0],e.lampY,e.position[2]));L.set(e.nodeName,t.length>0?t:[new I(...e.position)])}else L.set(e.nodeName,[new I(...e.position)]);let V=r.props.Prop_Front_Door??null,H=r.props.Prop_Patio_Door??null,U=r.props.Prop_Main_Dimmer??null,W=r.props.Prop_Atrium_Pendant??null,G=r.props.Prop_String_Lights??null,re=r.propAnimNodes,{vinylPlatter:ie,pillBoxLid:K,weatherAnemometer:ae,blindSlats:oe}=r.propAnimNodes,se=re.vinylTonearm??r.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,ce=re.clockHandHour??r.root.getObjectByName(`Clock_Hand_Hour`)??null,le=re.clockHandMinute??r.root.getObjectByName(`Clock_Hand_Minute`)??null,ue=re.clockHandSecond??r.root.getObjectByName(`Clock_Hand_Second`)??null,de=[];if(G){let e=[];G.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];de.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let fe=he.Prop_Front_Door,pe=fe.animation.pivot,me=V?V.rotation.y:0,ge=fe.animation.range[0],_e=fe.animation.range[1],ve=Math.hypot(fe.position[0]-pe[0],fe.position[2]-pe[2]),ye=he.Prop_Patio_Door,be=H?H.position.x:ye.animation.pivot[0],xe=ye.animation.range[0],Se=ye.animation.range[1],Ce=ye.position[0],we=he.Prop_Main_Dimmer.animation.range[1],Te=U?U.rotation.x:0,Ee=he.Prop_Loft_Blinds.animation.range[1],De=he.Prop_Pill_Box.animation.range[0],Y=he.Prop_Pill_Box.animation.range[1],Oe=K?K.rotation.x:0,ke=he.Prop_Vinyl_Player.animation.range[1],Ae=W?W.rotation.x:0,je=W?W.rotation.z:0,Me=i.getState(),Ne=xo(Me),Pe=Me.vinylPlaying||Me.audioEnabled,Fe=Me.frontDoorOpen?_e:ge,Ie=Me.patioDoorOpen?Se:xe,Le=is(Me.mainLightDimmer)*we,Re=Pe?qo:Ko,ze=Pe?Me.reducedMotion?1:ke:0,Be=Me.pillTakenToday||Me.portalModalProp===`Prop_Pill_Box`?Y:De,Ve=Ne.atriumPendantOn??!0,He=1,Ue=0,We=0,Ge=0,Ke=0,qe=()=>{i.getState().reducedMotion||(He=-He,We+=.044*He,Ke-=.022*He)},Je=-1,Ye={hour:0,minute:0,second:0,subSecond:0},Xe=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(Ye.subSecond=(e-t*1e3)/1e3,t!==Je){Je=t;let n=!1;if(Qo)try{let t=Qo.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(Ye.hour=e%24,Ye.minute=r%60,Ye.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;Ye.hour=Math.floor(e/3600),Ye.minute=Math.floor(e%3600/60),Ye.second=e%60}}return Ye},Ze=(e,t)=>{if(!ce&&!le&&!ue)return;let n=Xe(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;ce&&ce.rotation.set(-c,0,0),le&&le.rotation.set(-s,0,0),ue&&ue.rotation.set(-o,0,0)},Qe=is(Me.loftBlindsOpen),$e=oe.map(e=>({node:e,baseY:e.position.y,openProgress:Qe}));(()=>{V&&(V.rotation.y=me+Fe,R.set(pe[0]+ve*Math.cos(Fe),fe.position[1],pe[2]-ve*Math.sin(Fe))),H&&(H.position.x=be+Ie,B.set(Ce+Ie,ye.position[1],ye.position[2])),U&&(U.rotation.x=Te+Le),se&&(se.rotation.y=Re),K&&(K.rotation.x=Oe+Be);for(let e=0;e<$e.length;e+=1){let t=$e[e];t.node.rotation.x=z.lerp(Ee,Go,t.openProgress),t.node.position.y=t.baseY*(1-Wo*t.openProgress)}Ze(Ne.clockSmoothSweep??!0,Me.reducedMotion)})();let et=new n,tt=new b,nt=[],rt=[],it=[],at=new I,ot=new I,st=new I,ct=new I,lt=new C,ut=new I,dt=new I,ft=new I,pt=new I,mt=new I,ht=new I,gt=new I,_t={Prop_Atrium_Pendant:.08,Prop_String_Lights:.05,Prop_Weather_Station:.08,Prop_Wall_Clock:.06,Prop_Vinyl_Player:.06},vt=(e,t,n)=>{let r=e.geometry;r.boundingBox||r.computeBoundingBox(),r.boundingBox?(t.copy(r.boundingBox).applyMatrix4(e.matrixWorld),n>0&&t.expandByScalar(n)):t.makeEmpty()},yt=[],bt=new Map,xt=e=>{e.rootBox.makeEmpty();for(let t=0;t<e.entries.length;t+=1){let n=e.entries[t];n.mesh.updateWorldMatrix(!0,!1),vt(n.mesh,n.box,e.padMeters),n.box.isEmpty()||e.rootBox.union(n.box)}e.boxDirty=!1};r.root.updateMatrixWorld(!0);for(let[e,t]of d){if(t.length===0)continue;let n=_t[e]??0,r=Array(t.length),i=new F;for(let e=0;e<t.length;e+=1){let a=t[e],o=new F;vt(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}let a={propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1};yt.push(a),bt.set(e,a)}let St=e=>{let t=bt.get(e);t&&(t.boxDirty=!0)},Ct=0,wt=0,Tt=0,Et=0,Dt=()=>{let e=t.getBoundingClientRect();Ct=e.left,wt=e.top,Tt=e.width,Et=e.height};Dt();let Ot=null;typeof ResizeObserver<`u`&&(Ot=new ResizeObserver(()=>{o||Dt()}),Ot.observe(t)),typeof window<`u`&&window.addEventListener(`resize`,Dt,{passive:!0});let kt=new Set,X=null,At=0,jt=0,Mt=0,Nt=!1,Pt=0,Ft=!1,It=0,Lt=0,Rt=null,zt=0,Bt=0,Vt=!1,Ht=!1,Ut=`isometric`,Wt=null,Gt=Fe,Kt=Ie,qt=0,Jt=e=>{s!==e&&(s=e,t.style.cursor=e?`pointer`:``)},Yt=(e,t)=>(Tt<=0||Et<=0)&&(Dt(),Tt<=0||Et<=0)?!1:(tt.set((e-Ct)/Tt*2-1,-((t-wt)/Et)*2+1),!0),Xt=(t,n,r,i)=>{if(yt.length===0||!Yt(t,n))return null;et.near=0,et.far=r,et.setFromCamera(tt,e);let a=Number.isFinite(r)?r*r:1/0,o=et.ray;it.length=0;for(let e=0;e<yt.length;e+=1){let t=yt[e];if(t.boxDirty&&xt(t),!o.intersectBox(t.rootBox,ut)||a<1/0&&ut.distanceToSquared(o.origin)>a)continue;let n=t.entries;if(n.length===1)it.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];o.intersectBox(t.box,ut)&&(a<1/0&&ut.distanceToSquared(o.origin)>a||it.push(t.mesh))}}if(it.length===0)return null;nt.length=0,et.intersectObjects(it,!1,nt);for(let e=0;e<nt.length;e+=1){let t=nt[e],n=u.get(t.object);if(n){if(i&&!ts.has(n)&&w.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(et.near=.05,et.far=t.distance-e,rt.length=0,et.intersectObjects(w,!1,rt),rt.length>0))continue}return n}}return null},Zt=(t,n)=>{if(!Yt(t,n))return null;let r=S.length>0?S:null;if(!r||(et.near=.05,et.far=Ro,et.setFromCamera(tt,e),nt.length=0,et.intersectObjects(r,!1,nt),nt.length===0))return null;let i=nt[0];return!(i.object instanceof te)||x.size>0&&!x.has(i.object)||i.face&&(lt.getNormalMatrix(i.object.matrixWorld),ct.copy(i.face.normal).applyMatrix3(lt).normalize(),ct.y<Uo)?null:i.point.clone()},Qt=(e,t,n,r=.12)=>w.length===0||n<=r+.06?!1:(et.near=.05,et.far=Math.max(.06,n-r),et.set(e,t),rt.length=0,et.intersectObjects(w,!1,rt),rt.length>0),$t=(e,t,n)=>!E||!E.visible||D.length===0||n<=.24?!1:(et.near=.05,et.far=Math.max(.06,n-.16),et.set(e,t),rt.length=0,et.intersectObjects(D,!1,rt),rt.length>0),en=(t,n,r,i)=>{if(yt.length===0||(Tt<=0||Et<=0)&&(Dt(),Tt<=0||Et<=0))return null;e.updateMatrixWorld(),e.getWorldPosition(at),e.getWorldDirection(ot);let a=Number.isFinite(r)?r:Eo,o=e.near,s=null,c=1/0;for(let r=0;r<yt.length;r+=1){let l=yt[r];if(l.boxDirty&&xt(l),l.rootBox.isEmpty())continue;let u=ts.has(l.propName),d=l.propName===`Prop_Fireplace`?.58:.14,f=l.entries;for(let r=0;r<f.length;r+=1){let p=f[r],m=p.box;if(m.isEmpty()||!cs(p.mesh))continue;m.getCenter(pt),m.getSize(mt);let h=mt.length()*.5;gt.subVectors(pt,at);let g=gt.length();if(g-h>a||gt.dot(ot)+h<o)continue;let _=m.min.x,v=m.min.y,y=m.min.z,b=m.max.x,x=m.max.y,S=m.max.z,C=1/0,w=1/0,T=-1/0,E=1/0,D=-1/0,O=0;for(let r=0;r<=8;r+=1){if(r===0)ht.copy(pt);else{let e=r-1;ht.set(e&1?b:_,e&2?x:v,e&4?S:y)}if((ht.x-at.x)*ot.x+(ht.y-at.y)*ot.y+(ht.z-at.z)*ot.z<o||(ht.project(e),ht.z<-1||ht.z>1))continue;let i=Ct+(ht.x*.5+.5)*Tt,a=wt+(-ht.y*.5+.5)*Et,s=i-t,c=a-n,l=s*s+c*c;l<C&&(C=l),r>0&&(O+=1,i<w&&(w=i),i>T&&(T=i),a<E&&(E=a),a>D&&(D=a))}let k=Math.max(mt.x,mt.y,mt.z);if(O===8&&k<=Do&&T-w<Tt*.65&&D-E<Et*.65){let e=t<w?w:t>T?T:t,r=n<E?E:n>D?D:n,i=e-t,a=r-n,o=i*i+a*a;o<C&&(C=o)}if(C>900)continue;let A=Math.sqrt(C),j=Math.max(0,g-h*.5)+A/To*.45;j>=c||!u&&g>.18&&(gt.divideScalar(g),Qt(at,gt,g,d)||i&&$t(at,gt,g))||(c=j,s=l.propName)}}return s},tn=e=>{a?.onInspectProp&&(Bt=performance.now(),So(i,e),a.onPlaySfx?.(`click`),a.onInspectProp(e))},nn=e=>{if(!o){if($o.has(e))So(i,e),i.setState({portalModalProp:e,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onOpenPortal?.(e),a?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:i.toggleProp(e),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(e);return;case`Prop_Patio_Door`:i.toggleProp(e),a?.onPlaySfx?.(`glass_slide`),a?.onFocusProp?.(e);return;case`Prop_Fireplace`:{i.toggleProp(e);let t=xo(i.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;a?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),a?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{i.toggleProp(e);let t=i.getState().audioEnabled;a?.onToggleAudio?.(t),a?.onPlaySfx?.(`vinyl_drop`),a?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:i.toggleProp(e),a?.onPlaySfx?.(`espresso_brew`),a?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:i.toggleProp(e),a?.onPlaySfx?.(`water_ripple`),a?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:i.toggleProp(e),a?.onPlaySfx?.(`mirror_touch`),a?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:i.toggleProp(e),a?.onPlaySfx?.(`blinds`),a?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:i.toggleProp(e),a?.onPlaySfx?.(`chime`),a?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{i.toggleProp(e);let t=xo(i.getState()).atriumPendantOn;t!==void 0&&(Ve=t),qe(),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:i.toggleProp(e),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Weather_Station`:So(i,e),i.setState({openCardAreaId:`deck`,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},rn=(e,t)=>!!(kt.size>0||X!==null||e.portalModalProp!==null||t.cinemaTourActive||typeof document<`u`&&document.body.classList.contains(`is-dragging`)),an=e=>{o||e.target!==t||(e.pointerType!==`mouse`||e.button===0)&&(Ft=!1,kt.add(e.pointerId),kt.size>1?(Nt=!0,X=null,Jt(null)):(X=e.pointerId,At=e.clientX,jt=e.clientY,Mt=0,Nt=!1))},on=e=>{if(o)return;if(X!==null&&e.pointerId===X){let t=Math.hypot(e.clientX-At,e.clientY-jt);t>Mt&&(Mt=t);let n=e.pointerType===`touch`?wo:Co;Mt>=n&&(Ft=!1,Jt(null));return}if(e.target!==t){Ft=!1,Jt(null);return}if(e.pointerType===`touch`||kt.size>0||e.buttons&31||typeof document<`u`&&document.body.classList.contains(`is-dragging`)){Ft=!1,(kt.size>0||e.buttons&31)&&Jt(null);return}let n=i.getState(),r=xo(n);n.portalModalProp!==null||r.cinemaTourActive?(Ft=!1,Jt(null)):(It=e.clientX,Lt=e.clientY,Ft=!0)},sn=e=>{if(o)return;let n=kt.delete(e.pointerId),r=X!==null&&e.pointerId===X;if(!n&&!r)return;let s=Nt,c=r?Math.max(Mt,Math.hypot(e.clientX-At,e.clientY-jt)):1/0;r&&(X=null),kt.size===0&&(Nt=!1);let l=e.pointerType===`touch`?wo:Co;if(!r||s||e.target!==t||c>=l)return;let u=i.getState();if(u.portalModalProp!==null)return;let d=xo(u).inspectingProp??null,f=u.viewMode===`interior`,p=f&&d===null?Lo:1/0,m=Xt(e.clientX,e.clientY,p,f&&d===null);if(!m&&(e.pointerType===`touch`||ss())&&(m=en(e.clientX,e.clientY,p,u.viewMode===`isometric`&&d===null)),m){let t=performance.now();if(e.shiftKey&&a?.onInspectProp||a?.onInspectProp&&Rt===m&&t-zt<=No){Rt=null,zt=0,tn(m);return}if(Rt=m,zt=t,m===`Prop_Front_Door`&&d!==`Prop_Front_Door`&&(u.viewMode===`isometric`||u.viewMode===`cutaway`)){So(i,`Prop_Front_Door`),u.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`);return}nn(m)}else if(Rt=null,zt=0,u.viewMode===`interior`&&d===null&&a?.onTapFloor){let t=Zt(e.clientX,e.clientY);t&&(P(t),a.onTapFloor(t))}},cn=e=>{if(o||e.target!==t||!a?.onInspectProp||performance.now()-Bt<400)return;let n=i.getState();if(n.portalModalProp!==null)return;let r=xo(n).inspectingProp??null,s=n.viewMode===`interior`,c=s&&r===null?Lo:1/0,l=Xt(e.clientX,e.clientY,c,s&&r===null);l&&(e.preventDefault(),tn(l))},ln=e=>{let t=kt.delete(e.pointerId),n=X===e.pointerId;(t||n)&&(Ft=!1,n&&(X=null),kt.size===0&&(Nt=!1),Jt(null))},un=()=>{Ft=!1,Jt(null)},dn=()=>{Ft=!1,kt.clear(),X=null,Nt=!1,Jt(null)},fn=e=>{if(o||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||os(e.target)||os(document.activeElement))return;let t=i.getState();if(t.portalModalProp!==null)return;let n=xo(t),r=n.inspectingProp??null;t.viewMode===`interior`&&r===null?pn(t.viewMode,r,!0):t.viewMode!==`interior`&&r===null&&Ft&&!rn(t,n)&&(Ft=!1,Pt=performance.now(),Jt(Xt(It,Lt,1/0,!1)));let l=r??(t.viewMode===`interior`?c:s);l&&(e.preventDefault(),l===`Prop_Front_Door`&&r!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(So(i,`Prop_Front_Door`),t.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`)):nn(l))};t.addEventListener(`pointerdown`,an),t.addEventListener(`pointermove`,on),window.addEventListener(`pointerup`,sn),t.addEventListener(`dblclick`,cn),window.addEventListener(`pointercancel`,ln),t.addEventListener(`pointerleave`,un),window.addEventListener(`blur`,dn),window.addEventListener(`keydown`,fn);let pn=(t,n,r=!1)=>{if(t!==`interior`||n!==null){Ht=!1,Ut=t,Wt=n,qt=0,c!==null&&(c=null),i.getState().nearbyProp!==null&&i.setState({nearbyProp:null});return}e.getWorldPosition(at),e.getWorldDirection(ot);let a=!Ht||Ut!==t||Wt!==n||Gt!==Fe||Kt!==Ie,o=Ht?at.distanceToSquared(dt):1/0,s=Ht?ot.distanceToSquared(ft):1/0;if(!r&&!a){if(o<1e-6&&s<1e-6)return;let e=performance.now();if(o<Io&&s<Io&&e-qt<Fo)return}qt=performance.now(),Ht=!0,Ut=t,Wt=n,Gt=Fe,Kt=Ie,dt.copy(at),ft.copy(ot);let l=null,u=1/0;for(let e=0;e<J.length;e+=1){let t=J[e],n=L.get(t.nodeName);if(!n||n.length===0)continue;let r=Math.max(t.interactionRadius,zo),i=r*r,a=ts.has(t.nodeName);for(let e=0;e<n.length;e+=1){let r=n[e];if(Math.abs(r.y-at.y)>Bo)continue;let o=at.distanceToSquared(r);if(o>i)continue;let s=Math.sqrt(o),c=1;if(s>1e-4&&(st.subVectors(r,at).divideScalar(s),c=ot.dot(st),c<Vo))continue;let d=s-Math.max(0,c)*Ho;d>=u||!a&&s>.25&&Qt(at,st,s)||(u=d,l=t.nodeName)}}c=l,i.getState().nearbyProp!==l&&i.setState({nearbyProp:l})},mn=(e,t,n)=>{if(!Vt&&s===null&&c===null)return;let r=n?.24:Math.sin(t*4.5)*.14+.22,i=!1;for(let t=0;t<_.length;t+=1){let a=_[t];if(a.entries.length===0)continue;let o=+(a.propName===s||a.propName===c);if(a.weight!==0||o!==0||a.dirty){if(a.weight=as(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}Vt=i},hn=(e,t)=>{let n=i.getState(),r=xo(n),a=n.reducedMotion,o=i.getSeasonWeights(),s=n.frontDoorOpen?_e:ge;Fe!==s&&(Fe=as(Fe,s,6.2,e,a),V&&(V.rotation.y=me+Fe,R.set(pe[0]+ve*Math.cos(Fe),fe.position[1],pe[2]-ve*Math.sin(Fe)),St(`Prop_Front_Door`)));let c=n.patioDoorOpen?Se:xe;Ie!==c&&(Ie=as(Ie,c,5.8,e,a),H&&(H.position.x=be+Ie,B.set(Ce+Ie,ye.position[1],ye.position[2]),St(`Prop_Patio_Door`)));let l=is(n.mainLightDimmer)*we;Le!==l&&(Le=as(Le,l,11,e,a),U&&(U.rotation.x=Te+Le,St(`Prop_Main_Dimmer`)));let u=is(n.loftBlindsOpen),d=$e.length,f=!1;for(let t=0;t<d;t+=1){let n=$e[t];if(n.openProgress===u)continue;f=!0;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=as(n.openProgress,u,r,e,a),n.node.rotation.x=z.lerp(Ee,Go,n.openProgress),n.node.position.y=n.baseY*(1-Wo*n.openProgress)}f&&St(`Prop_Loft_Blinds`),n.vinylPlaying||n.audioEnabled?(Re!==qo&&(Re=as(Re,qo,5.4,e,a),se&&(se.rotation.y=Re,St(`Prop_Vinyl_Player`))),ze=as(ze,se===null||Re<Jo?a?1:ke:0,3.8,e,a)):(ze>0&&(ze=as(ze,0,5.2,e,a),ze<.015&&(ze=0)),(ie===null||ze<=Yo)&&Re!==Ko&&(Re=as(Re,Ko,5,e,a),se&&(se.rotation.y=Re,St(`Prop_Vinyl_Player`)))),ie&&ze>1e-4&&(ie.rotation.y=(ie.rotation.y-ze*e)%(Math.PI*2));let p=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?Y:De;if(Be!==p&&(Be=as(Be,p,8.5,e,a),K&&(K.rotation.x=Oe+Be,St(`Prop_Pill_Box`))),ae){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;ae.rotation.y=(ae.rotation.y+s*e)%(Math.PI*2)}if(Ze(r.clockSmoothSweep??!0,a),W){let n=r.atriumPendantOn;if(n!==void 0&&n!==Ve&&(Ve=n,qe()),a)Ue=0,We=0,Ge=0,Ke=0,W.rotation.z=je,W.rotation.x=Ae;else{if(Math.abs(Ue)>1e-5||Math.abs(We)>1e-5||Math.abs(Ge)>1e-5||Math.abs(Ke)>1e-5){let t=-11*Ue-Zo*We,n=-11*Ge-Zo*Ke;We+=t*e,Ke+=n*e,Ue=Math.max(-.022,Math.min(Xo,Ue+We*e)),Ge=Math.max(-.022,Math.min(Xo,Ge+Ke*e)),Math.abs(Ue)<1e-5&&Math.abs(We)<1e-5&&(Ue=0,We=0),Math.abs(Ge)<1e-5&&Math.abs(Ke)<1e-5&&(Ge=0,Ke=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);W.rotation.z=je+n+Ue,W.rotation.x=Ae+r+Ge}}let m=de.length;if(m>0){if(a)for(let e=0;e<m;e+=1){let t=de[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<m;n+=1){let r=de[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(o)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,r=Number.isFinite(t)?t:0,a=i.getState(),c=xo(a);if(hn(n,r),rn(a,c))Ft=!1,s!==null&&Jt(null);else if(Ft){let e=performance.now();if(e-Pt>=Po){Ft=!1,Pt=e;let t=c.inspectingProp??null,n=a.viewMode===`interior`,r=Xt(It,Lt,n&&t===null?Lo:1/0,n&&t===null);Jt(r)}}pn(a.viewMode,c.inspectingProp??null),mn(n,r,a.reducedMotion),ee(n,a.viewMode,a.reducedMotion)},triggerProp:nn,getHoveredProp:()=>s,getNearbyProp:()=>c,dispose:()=>{if(!o){o=!0,t.removeEventListener(`pointerdown`,an),t.removeEventListener(`pointermove`,on),window.removeEventListener(`pointerup`,sn),t.removeEventListener(`dblclick`,cn),window.removeEventListener(`pointercancel`,ln),t.removeEventListener(`pointerleave`,un),window.removeEventListener(`blur`,dn),window.removeEventListener(`keydown`,fn),typeof window<`u`&&window.removeEventListener(`resize`,Dt),Ot?.disconnect(),Ot=null,M=!1,A.visible=!1,A.parent?.remove(A),O.dispose(),k.dispose(),t.style.cursor=``,s=null,c=null;for(let e=0;e<h.length;e+=1){let t=h[e];t.mesh.material=t.material}h.length=0;for(let e=0;e<m.length;e+=1)m[e].dispose();m.length=0}}}}var fs=`http://www.w3.org/2000/svg`,ps=768,ms=16,hs=78,gs=332,_s=340,vs=13,ys=.35,bs=.25;function xs(e,t,n=1e-5){let r=e.elements,i=t.elements;for(let e=0;e<16;e+=1)if(Math.abs(r[e]-i[e])>n)return!1;return!0}function Ss(e,t,n){return!Number.isFinite(e)||n<t?t:Math.min(n,Math.max(t,e))}function Cs(e){return Math.round(e*2)*.5}function ws(e,t){let n=Math.max(1,Math.min(2,Math.round(t)));return Math.round(e*n)/n}function Ts(e){return(Math.round(e*10)/10).toString()}function Es(e,t,n){if(n){let r=`area.${e.id}`,i=n(r,t);if(i&&i!==r)return i}return t===`zh`?e.labelZh:e.labelEn}function Ds(e,t,n){let r=t.areas[e.id],i=Es(e,t.lang,n),a=`${r.tempC.toFixed(1)}°C`,o=`${Math.round(r.humidityPct)}%`;return t.lang===`zh`?`${i}（${e.labelEn}），溫度 ${a}，濕度 ${o}`:`${i}, ${a}, ${o} humidity`}function Os(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hotspots-root`):null,a=typeof document<`u`?document.getElementById(`tethers-svg`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=new I,c=new Map,l=[],u=[];if(i&&typeof document<`u`){let n=document.createDocumentFragment(),a=e.getState();for(let e of pe){let i=document.createElement(`button`);i.type=`button`,i.className=`hotspot-pin is-hidden`,i.dataset.areaId=e.id,i.setAttribute(`aria-expanded`,`false`),i.setAttribute(`aria-controls`,`telemetry-card-${e.id}`),i.setAttribute(`aria-label`,Ds(e,a,r));let o=document.createElement(`span`);o.className=`hotspot-pin__halo`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`hotspot-pin__dot`,s.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hotspot-pin__label`,d.setAttribute(`aria-hidden`,`true`),d.textContent=Es(e,a.lang,r),i.append(o,s,d),n.appendChild(i);let f=()=>{t(e.id)};i.addEventListener(`click`,f),u.push({el:i,fn:f});let p={area:e,button:i,labelEl:d,screenX:0,screenY:0,visible:!1,hasProjected:!1,lastAppliedX:NaN,lastAppliedY:NaN,lastHidden:!0,lastOccluded:!1,lastActive:!1};c.set(e.id,p),l.push(p)}i.appendChild(n)}let d=null,f=null,p=null,m=null,h=null;a&&typeof document<`u`&&(d=document.createElementNS(fs,`g`),d.setAttribute(`data-role`,`active-tether`),d.style.display=`none`,f=document.createElementNS(fs,`path`),f.setAttribute(`class`,`tether-line tether-line--active`),h=document.createElementNS(fs,`circle`),h.setAttribute(`class`,`tether-anchor-dot`),h.setAttribute(`r`,`2.2`),p=document.createElementNS(fs,`circle`),p.setAttribute(`class`,`tether-card-ring`),p.setAttribute(`r`,`6.2`),p.setAttribute(`fill`,`#0a0b0f`),p.setAttribute(`stroke`,`rgba(255,255,255,0.26)`),p.setAttribute(`stroke-width`,`1.2`),m=document.createElementNS(fs,`circle`),m.setAttribute(`class`,`tether-card-core`),m.setAttribute(`r`,`2.2`),m.setAttribute(`fill`,`#ffffff`),d.append(f,h,p,m),a.appendChild(d));let g=typeof window<`u`?window.innerWidth:1280,_=typeof window<`u`?window.innerHeight:800,v=``,y=``,b=NaN,x=NaN,S=NaN,C=NaN,w=``,E=``,D=``,O=``,k=!1,A=!1,j=new T,M=new T,N=!1,P=0,F=0,ee=null,te=null,L=!0,R=null,z=null,B=gs,ne=_s,V=null,H=null,U=!1,W=NaN,G=NaN,re=!1,ie=!1,K=!1,ae={topSafeY:72,bottomSafeY:_-70,minimapLeft:g-180,minimapTop:_-180,minimapActive:!1},oe=()=>{U=!0,L=!0},se=()=>{U=!1,L=!0},ce=e=>{e&&(e.removeEventListener(`pointerenter`,oe),e.removeEventListener(`pointerleave`,se))},le=()=>{if(typeof document>`u`)return;A=!0;let e=56,t=_-ms,n=document.getElementById(`hud-top`);if(n){let t=n.getBoundingClientRect();t.height>0&&(e=Math.max(e,t.bottom))}let r=document.getElementById(`hud-controls`);if(r){let n=(r.querySelector(`.hud-season-bar`)??r).getBoundingClientRect();n.height>4&&(n.bottom<_*.45?e=Math.max(e,n.bottom):n.top>_*.55&&(t=Math.min(t,Math.floor(n.top-14))))}ae.topSafeY=Math.ceil(e+14),ae.bottomSafeY=Math.max(ae.topSafeY+120,t);let i=document.getElementById(`minimap-root`);if(i){let e=(i.querySelector(`.minimap-box`)??i).getBoundingClientRect();e.width>12&&e.height>12?(ae.minimapLeft=e.left-14,ae.minimapTop=e.top-14,ae.minimapActive=!0):ae.minimapActive=!1}else ae.minimapActive=!1},ue=()=>{if(!R||!R.isConnected)return;let e=R.offsetWidth,t=R.offsetHeight;e>40&&(B=e),t>40&&(ne=t);let n=R.querySelector(`.telemetry-row--temp`);if(n&&n.offsetHeight>10){let e;if(n.offsetParent===R)e=n.offsetTop+n.offsetHeight;else{let t=R.getBoundingClientRect();e=n.getBoundingClientRect().bottom-t.top}V=e>28&&e<ne-28?e:null}else V=null},de=null;if(typeof ResizeObserver<`u`&&typeof document<`u`){de=new ResizeObserver(t=>{if(K)return;let n=!1,r=!1;for(let e of t)if(e.target===R){let t=e.borderBoxSize?.[0],n=t?t.inlineSize:R.offsetWidth,i=t?t.blockSize:R.offsetHeight;n>40&&(B=Math.ceil(n)),i>40&&(ne=Math.ceil(i)),ue(),r=!0}else n=!0;n&&le(),(n||r)&&(L=!0,J(e.getState(),g,_))});for(let e of[`hud-top`,`hud-controls`,`minimap-root`]){let t=document.getElementById(e);t&&de.observe(t)}}let fe=e=>{if(!o||!e)return R&&=(ce(R),de?.unobserve(R),null),z=null,H=null,U=!1,re=!1,W=NaN,G=NaN,null;if(R&&R.isConnected&&z===e)return R;let t=o.querySelector(`.telemetry-card`);return(t!==R||z!==e)&&(R&&(ce(R),de?.unobserve(R)),R=t,z!==e&&(z=e,H=null,U=!1,re=!1,W=NaN,G=NaN),ie=!1,R&&(R.addEventListener(`pointerenter`,oe),R.addEventListener(`pointerleave`,se),de?.observe(R),A||le(),ue())),R},q=()=>{d&&k&&(d.style.display=`none`,k=!1)},me=()=>{d&&!k&&(d.style.display=``,k=!0)},J=(e,t,n)=>{let r=e.openCardAreaId,i=fe(r);if(!r||!i){r&&!i&&(L=!0),q();return}if(t<ps){q(),ie||(i.style.left=``,i.style.top=``,ie=!0,re=!1,W=NaN,G=NaN);return}ie=!1;let o=B,s=ne,l=Ss(ae.topSafeY,64,Math.max(64,n-s-ms)),u=Ss(ae.bottomSafeY,l+120,n-ms),d=Math.max(ms,t-ms-o),g=Math.max(l,u-s),_=c.get(r);if(!(_&&_.visible&&e.viewMode!==`interior`)||!_){q();let e=Cs(Ss(24,ms,d)),t=Cs(Ss(l+8,l,g));(e!==W||t!==G)&&(i.style.left=`${e}px`,i.style.top=`${t}px`,W=e,G=t,re=!0);return}let T=_.screenX,k=_.screenY,A=W,j=G;if(!(U&&re)){let e=T+hs,n=T-hs-o,r=e+o<=t-ms,a=n>=ms,c;c=H===`left`&&a&&T-(n+o)>=20?`left`:H===`right`&&r&&e-T>=20?`right`:T<t*.46?a?`left`:r?`right`:`left`:r?`right`:a?`left`:`right`,H=c;let u=c===`right`?e:n,f=k-s*.44;if(u=Ss(u,ms,d),f=Ss(f,l,g),ae.minimapActive&&u+o>ae.minimapLeft&&f+s>ae.minimapTop){let e=ae.minimapTop-s;e>=l?f=e:a?(H=`left`,u=Ss(n,ms,d)):u=Ss(ae.minimapLeft-o,ms,d)}u=Cs(Ss(u,ms,d)),f=Cs(Ss(f,l,g)),(!re||Math.abs(u-W)>=.5||Math.abs(f-G)>=.5)&&(A=u,j=f,i.style.left=`${A}px`,i.style.top=`${j}px`,W=A,G=j,re=!0)}if(!a||!f||!p||!m||!h)return;let M=`0 0 ${Math.round(t)} ${Math.round(n)}`;M!==v&&(a.setAttribute(`viewBox`,M),v=M);let N,P,F=!0,I=V??s*.44;if(T<=A?(N=A,P=Ss(j+I,j+28,j+s-28)):T>=A+o?(N=A+o,P=Ss(j+I,j+28,j+s-28)):(F=!1,N=Ss(T,A+28,A+o-28),P=k<j+s*.5?j:j+s),F&&Math.abs(P-k)<18){let e=P+22,t=P-22;e<=j+s-28?P=e:t>=j+28&&(P=t)}else if(!F&&Math.abs(N-T)<18){let e=N+22,t=N-22;e<=A+o-28?N=e:t>=A+28&&(N=t)}let ee=N-T,te=P-k,R=Math.hypot(ee,te);if(R<14){q();return}let z=T+ee/R*vs,K=k+te/R*vs;if(y!==``&&Math.abs(z-b)<bs&&Math.abs(K-x)<bs&&Math.abs(N-S)<bs&&Math.abs(P-C)<bs){me();return}let oe,se,ce,le;if(F){let e=Math.min(Math.abs(N-z)*.52,92),t=N>=z?1:-1;oe=z+t*e,se=K,ce=N-t*e,le=P}else{let e=Math.min(Math.abs(P-K)*.52,72),t=P>=K?1:-1;oe=z,se=K+t*e,ce=N,le=P-t*e}let ue=Ts(z),de=Ts(K),pe=Ts(N),J=Ts(P),he=`M ${ue} ${de} C ${Ts(oe)} ${Ts(se)}, ${Ts(ce)} ${Ts(le)}, ${pe} ${J}`;b=z,x=K,S=N,C=P,he!==y&&(f.setAttribute(`d`,he),y=he,ue!==w&&(h.setAttribute(`cx`,ue),w=ue),de!==E&&(h.setAttribute(`cy`,de),E=de),pe!==D&&(p.setAttribute(`cx`,pe),m.setAttribute(`cx`,pe),D=pe),J!==O&&(p.setAttribute(`cy`,J),m.setAttribute(`cy`,J),O=J)),me()},he=null,ge=null,_e=t=>{let n=t.lang!==he,i=t.openCardAreaId!==ge,a=t.viewMode===`interior`;for(let e of c.values()){let o=t.openCardAreaId===e.area.id;o!==e.lastActive&&(e.button.classList.toggle(`is-active`,o),e.button.setAttribute(`aria-expanded`,o?`true`:`false`),e.lastActive=o),n&&(e.labelEl.textContent=Es(e.area,t.lang,r)),(n||i)&&e.button.setAttribute(`aria-label`,Ds(e.area,t,r)),a&&!e.lastHidden&&(e.visible=!1,e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),e.lastHidden=!0)}he=t.lang,ge=t.openCardAreaId,(i||a)&&(L=!0,queueMicrotask(()=>{K||J(e.getState(),g,_)}))},ve=()=>{typeof window>`u`||K||(g=window.innerWidth,_=window.innerHeight,L=!0,le(),ue(),J(e.getState(),g,_))};typeof window<`u`&&(window.addEventListener(`resize`,ve,{passive:!0}),le());let ye=e.subscribe(_e);return _e(e.getState()),{update:(t,n,r)=>{if(K||n<=0||r<=0)return;let i=e.getState();if(N&&!L&&n===P&&r===F&&i.viewMode===ee&&i.openCardAreaId===te&&xs(t.matrixWorldInverse,j)&&xs(t.projectionMatrix,M))return;(n!==g||r!==_)&&(g=n,_=r,le()),j.copy(t.matrixWorldInverse),M.copy(t.projectionMatrix),N=!0,P=n,F=r,ee=i.viewMode,te=i.openCardAreaId,L=!1;let a=i.viewMode===`interior`,o=i.viewMode===`cutaway`,c=typeof window<`u`&&window.devicePixelRatio||1;for(let e=0;e<l.length;e+=1){let u=l[e];if(a){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let d=o?u.area.cutawayAnchor:u.area.hotspotAnchor;if(s.set(d[0],d[1],d[2]).project(t),s.z>1||s.z<-1){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let f=(s.x*.5+.5)*n,p=(-s.y*.5+.5)*r;if(!(f>=-44&&f<=n+44&&p>=-44&&p<=r+44)){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let m,h;if(!u.hasProjected)m=Cs(f),h=Cs(p);else{let e=Math.hypot(f-u.lastAppliedX,p-u.lastAppliedY);e<ys?(m=u.lastAppliedX,h=u.lastAppliedY):e<2.5?(m=ws(f,c),h=ws(p,c)):(m=Cs(f),h=Cs(p))}let g=!Number.isFinite(u.lastAppliedX)||Math.abs(m-u.lastAppliedX)>=bs||Math.abs(h-u.lastAppliedY)>=bs;g||(m=u.lastAppliedX,h=u.lastAppliedY),u.screenX=m,u.screenY=h,u.visible=!0,u.hasProjected=!0,g&&(u.button.style.transform=`translate3d(${m}px, ${h}px, 0)`,u.lastAppliedX=m,u.lastAppliedY=h),u.lastHidden&&=(u.button.classList.remove(`is-hidden`),u.button.tabIndex=0,u.button.setAttribute(`aria-hidden`,`false`),!1);let _=i.openCardAreaId!==u.area.id&&h<ae.topSafeY-18;_!==u.lastOccluded&&(u.button.classList.toggle(`is-occluded`,_),u.lastOccluded=_)}J(i,n,r)},getAnchorScreenPos:e=>{let t=c.get(e);return t?{x:t.screenX,y:t.screenY,visible:t.visible}:null},dispose:()=>{if(!K){K=!0,ye(),typeof window<`u`&&window.removeEventListener(`resize`,ve),de?.disconnect(),de=null,ce(R),R=null;for(let{el:e,fn:t}of u)e.removeEventListener(`click`,t),e.remove();u.length=0,l.length=0,c.clear(),d&&(d.remove(),d=null,f=null,p=null,m=null,h=null)}}}}var ks={"app.title":{zh:`Nordic Cabin · /home`,en:`Nordic Cabin · /home`},"app.subtitle":{zh:`四季互動北歐木屋`,en:`4-Season Interactive Sanctuary`},"preloader.ariaLabel":{zh:`正在載入 3D 北歐木屋場景`,en:`Loading 3D cabin diorama`},"preloader.preparing":{zh:`正在準備四季北歐木屋…`,en:`Preparing 4-season Nordic cabin…`},"preloader.loadingModel":{zh:`正在載入 3D 木屋模型與光影貼圖…`,en:`Loading 3D cabin & lightmaps…`},"preloader.compilingShaders":{zh:`正在編譯四季材質與著色器…`,en:`Compiling seasonal shaders…`},"preloader.ready":{zh:`已就緒，正在進入木屋空間…`,en:`Ready — entering cabin sanctuary…`},"fallback.webglUnavailable":{zh:`此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。`,en:`3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.`},"fallback.webglContextLost":{zh:`3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。`,en:`3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.`},"fallback.webglRestored":{zh:`3D 畫面已恢復正常`,en:`3D graphics context restored`},"skipLinks.ariaLabel":{zh:`快速連結與跳至 3D 導覽`,en:`Quick Links and Skip 3D`},"skipLinks.title":{zh:`快速連結`,en:`Quick Links`},"skipLinks.skipTo3d":{zh:`跳至 3D 木屋`,en:`Skip to 3D Cabin`},"skipLinks.chillpark":{zh:`ChillPark`,en:`ChillPark`},"skipLinks.onetake":{zh:`1TakePass`,en:`1TakePass`},"skipLinks.workout":{zh:`Workout`,en:`Workout`},"skipLinks.pillsreminder":{zh:`PillsReminder`,en:`PillsReminder`},"skipLinks.support":{zh:`支援`,en:`Support`},"hud.canvasAria":{zh:`互動四季現代北歐木屋 3D 場景`,en:`Interactive 4-Season Modern Nordic Cabin`},"hud.viewMode.isometric":{zh:`微縮全景`,en:`Diorama`},"hud.viewMode.cutaway":{zh:`屋頂剖面`,en:`Cutaway`},"hud.viewMode.interior":{zh:`走入木屋`,en:`Enter Cabin`},"hud.viewMode.tooltip":{zh:`切換視角模式 (V)`,en:`Cycle View Mode (V)`},"hud.time.day":{zh:`日間`,en:`Day`},"hud.time.night":{zh:`夜間`,en:`Night`},"hud.time.toggle":{zh:`切換日夜光影`,en:`Toggle Day / Night`},"hud.audio.on":{zh:`四季音效：開`,en:`Soundscape: On`},"hud.audio.off":{zh:`四季音效：關`,en:`Soundscape: Off`},"hud.audio.toggle":{zh:`切換四季音效`,en:`Toggle Cabin Soundscape`},"hud.audio.tooltip":{zh:`切換四季音效 (M)`,en:`Toggle Cabin Soundscape (M)`},"hud.lang.button":{zh:`EN`,en:`繁中`},"hud.lang.switch":{zh:`中 / EN`,en:`中 / EN`},"hud.lang.tooltip":{zh:`切換語言：繁體中文 / English`,en:`Switch Language: English / 繁體中文`},"hud.drawer.open":{zh:`季節與房間`,en:`Seasons & Rooms`},"hud.drawer.close":{zh:`收起面板`,en:`Close Panel`},"hud.weather.liveHk":{zh:`香港即時天氣`,en:`Live HK Weather`},"hud.weather.sync":{zh:`同步香港即時天氣`,en:`Sync Live HK Weather`},"hud.weather.fallback":{zh:`微氣候模擬`,en:`Ambient Preset`},"season.spring":{zh:`春`,en:`Spring`},"season.summer":{zh:`夏`,en:`Summer`},"season.autumn":{zh:`秋`,en:`Autumn`},"season.winter":{zh:`冬`,en:`Winter`},"season.springFull":{zh:`春 · 櫻花微雨`,en:`Spring · Cherry Blossom`},"season.summerFull":{zh:`夏 · 螢火夏夜`,en:`Summer · Firefly Night`},"season.autumnFull":{zh:`秋 · 楓葉暖爐`,en:`Autumn · Maple Hearth`},"season.winterFull":{zh:`冬 · 雪夜微光`,en:`Winter · Nordic Snow`},"season.sliderLabel":{zh:`季節過渡`,en:`Season Morph`},"season.sliderAria":{zh:`連續四季過渡滑桿`,en:`Continuous 4-Season Morph Slider`},"area.exterior":{zh:`室外全景`,en:`Exterior`},"area.living":{zh:`客廳壁爐`,en:`Living & Hearth`},"area.study":{zh:`書房工作站`,en:`Study & Workbench`},"area.loft":{zh:`閣樓睡房`,en:`Loft Bedroom`},"area.wellness":{zh:`訓練角落`,en:`Wellness Corner`},"area.deck":{zh:`戶外露台庭園`,en:`Deck & Garden`},"area.enterRoom":{zh:`進入此區`,en:`Enter Room`},"area.enter.living":{zh:`進入客廳`,en:`Enter Living Room`},"area.enter.study":{zh:`進入書房`,en:`Enter Study`},"area.enter.loft":{zh:`前往閣樓`,en:`Go to Loft`},"area.enter.wellness":{zh:`進入訓練角落`,en:`Enter Wellness Corner`},"area.enter.deck":{zh:`步出露台`,en:`Step onto Deck`},"area.closeCard":{zh:`關閉資訊卡`,en:`Close telemetry card`},"telemetry.temperature":{zh:`Temperature`,en:`Temperature`},"telemetry.humidity":{zh:`Humidity`,en:`Humidity`},"telemetry.optimalTempRange":{zh:`Optimally: 20–24 °C`,en:`Optimally: 20–24 °C`},"telemetry.optimalHumidityRange":{zh:`Optimally: 40–60 %`,en:`Optimally: 40–60 %`},"telemetry.optimalPrefix":{zh:`Optimally:`,en:`Optimally:`},"controls.dimmer":{zh:`室內暖光亮度`,en:`Warm Light Dimmer`},"controls.blinds":{zh:`百葉窗開合度`,en:`Cedar Blinds`},"controls.wasd":{zh:`移動`,en:`Move`},"controls.drag":{zh:`拖曳環視`,en:`Drag Look`},"controls.interact":{zh:`互動`,en:`Interact`},"controls.tap":{zh:`點按互動`,en:`Tap`},"controls.escape":{zh:`返回全景`,en:`Overview`},"controls.wasdSummary":{zh:`WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · T 巡遊 · M 音效 · Esc 返回`,en:`WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · T Tour · M Audio · Esc Exit`},"delight.cinemaTour":{zh:`四季巡遊`,en:`Cinema Tour`},"delight.stopTour":{zh:`停止巡遊`,en:`Stop Tour`},"delight.cinemaTourTooltip":{zh:`啟動四季建築巡遊 (T)`,en:`Start 4-Season Cinema Tour (T)`},"delight.stopTourTooltip":{zh:`停止四季巡遊 (T / Esc)`,en:`Stop Cinema Tour (T / Esc)`},"delight.postcard":{zh:`明信片`,en:`Postcard`},"delight.postcardTooltip":{zh:`擷取純淨 3D 明信片 PNG`,en:`Capture clean 3D postcard PNG`},"delight.postcardSaved":{zh:`已儲存明信片 PNG`,en:`Postcard PNG saved`},"delight.discovered":{zh:`已探索互動`,en:`Discovered`},"delight.discoveryHint":{zh:`點擊任何項目即可近距檢視`,en:`Select any prop to inspect up close`},"delight.inspect":{zh:`近距檢視`,en:`Inspect`},"delight.return":{zh:`返回`,en:`Return`},"hearth.stage.0":{zh:`熄滅`,en:`Off`},"hearth.stage.1":{zh:`微炭`,en:`Embers`},"hearth.stage.2":{zh:`旺火`,en:`Roaring`},"vinyl.mood.hearth":{zh:`壁爐柴火`,en:`Hearth`},"vinyl.mood.rain":{zh:`北歐細雨`,en:`Nordic Rain`},"vinyl.mood.lofi":{zh:`深夜 Lo-Fi`,en:`Midnight Lo-Fi`},"espresso.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"espresso.brewing":{zh:`沖煮中...`,en:`Brewing...`},"espresso.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"mirror.mode.0":{zh:`關閉`,en:`Off`},"mirror.mode.1":{zh:`暖光 3000K`,en:`Warm 3000K`},"mirror.mode.2":{zh:`日光 5200K`,en:`Daylight 5200K`},"clock.mode.sweep":{zh:`滑順掃秒`,en:`Smooth Sweep`},"clock.mode.tick":{zh:`機械跳秒`,en:`Quartz Tick`},"minimap.title":{zh:`木屋平面圖`,en:`Floorplan`},"minimap.levelGf":{zh:`GF 地面層`,en:`GF`},"minimap.levelL2":{zh:`L2 閣樓`,en:`L2`},"minimap.toggleLevel":{zh:`切換樓層視圖 (GF / L2)`,en:`Switch Floor Level (GF / L2)`},"mobile.tapToInteract":{zh:`輕點互動`,en:`Tap to interact`},"mobile.interiorHint":{zh:`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,en:`Left stick to move · Drag to look · Tap objects`},"mobile.swipeDismiss":{zh:`向下滑動關閉`,en:`Swipe down to close`},"mobile.joystickAria":{zh:`移動方向搖桿`,en:`Movement joystick`},"mobile.modeShortIso":{zh:`全景`,en:`Iso`},"mobile.modeShortCutaway":{zh:`剖面`,en:`Cut`},"mobile.modeShortInterior":{zh:`入屋`,en:`Walk`},"prop.frontDoor.name":{zh:`正門玄關木門`,en:`Front Entry Door`},"prop.frontDoor.open":{zh:`打開正門`,en:`Open Front Door`},"prop.frontDoor.close":{zh:`關上正門`,en:`Close Front Door`},"prop.patioDoor.name":{zh:`露台落地玻璃趟門`,en:`Sliding Patio Door`},"prop.patioDoor.open":{zh:`拉開露台趟門`,en:`Slide Patio Door Open`},"prop.patioDoor.close":{zh:`關上露台趟門`,en:`Close Patio Door`},"prop.fireplace.name":{zh:`玄武岩壁爐`,en:`Basalt Hearth Fireplace`},"prop.fireplace.ignite":{zh:`點燃壁爐`,en:`Ignite Fireplace`},"prop.fireplace.extinguish":{zh:`熄滅壁爐`,en:`Extinguish Fireplace`},"prop.mainDimmer.name":{zh:`主燈調光掣`,en:`Main Lighting Dimmer`},"prop.mainDimmer.cycle":{zh:`切換室內暖光亮度`,en:`Cycle Warm Lighting Mood`},"prop.mainDimmer.brighten":{zh:`調亮室內暖光`,en:`Brighten Warm Lights`},"prop.vinylPlayer.name":{zh:`黑膠唱盤音效`,en:`Vinyl Soundscape Turntable`},"prop.vinylPlayer.toggle":{zh:`切換四季音效`,en:`Toggle Seasonal Soundscape`},"prop.vinylPlayer.play":{zh:`切換四季音效`,en:`Play Seasonal Soundscape`},"prop.vinylPlayer.pause":{zh:`暫停四季音效`,en:`Pause Seasonal Soundscape`},"prop.studyPc.name":{zh:`雙螢幕工作站`,en:`Dual-Monitor Workstation`},"prop.studyPc.open":{zh:`打開書房工作站`,en:`Open Study Workstation`},"prop.deskLamp.name":{zh:`建築師書檯燈`,en:`Architect Task Lamp`},"prop.deskLamp.on":{zh:`開啟書檯燈`,en:`Turn On Desk Lamp`},"prop.deskLamp.off":{zh:`關掉書檯燈`,en:`Turn Off Desk Lamp`},"prop.loftBlinds.name":{zh:`電動雪松木百葉窗`,en:`Motorized Cedar Blinds`},"prop.loftBlinds.open":{zh:`展開百葉窗`,en:`Open Cedar Blinds`},"prop.loftBlinds.close":{zh:`合上百葉窗`,en:`Close Cedar Blinds`},"prop.bedsideLamp.name":{zh:`暖光球形床頭燈`,en:`Warm Globe Bedside Lamp`},"prop.bedsideLamp.on":{zh:`開啟床頭燈`,en:`Turn On Bedside Lamp`},"prop.bedsideLamp.off":{zh:`關掉床頭燈`,en:`Turn Off Bedside Lamp`},"prop.pillBox.name":{zh:`智能食藥盒`,en:`Smart Pill Organizer`},"prop.pillBox.open":{zh:`打開四日食藥表`,en:`Open PillsReminder`},"prop.pillBox.markTaken":{zh:`標記今日已服藥`,en:`Mark Dose Taken Today`},"prop.pillBox.taken":{zh:`今日已服藥 ✓`,en:`Dose Logged Today ✓`},"prop.dumbbells.name":{zh:`啞鈴訓練架`,en:`Steel Dumbbell Rack`},"prop.dumbbells.open":{zh:`打開健身訓練計時`,en:`Open Workout Timer`},"prop.dumbbells.log":{zh:`紀錄今日訓練`,en:`Log Today’s Workout`},"prop.dumbbells.logged":{zh:`今日已訓練 ✓`,en:`Workout Logged ✓`},"prop.gardenLights.name":{zh:`庭園矮柱燈光`,en:`Garden Bollard Uplights`},"prop.gardenLights.on":{zh:`開啟庭園矮燈`,en:`Turn On Garden Uplights`},"prop.gardenLights.off":{zh:`關掉庭園矮燈`,en:`Turn Off Garden Uplights`},"prop.weatherStation.name":{zh:`戶外氣象站`,en:`Nordic Weather Station`},"prop.weatherStation.inspect":{zh:`查看香港即時天氣`,en:`Inspect Live HK Weather`},"prop.atriumPendant.name":{zh:`中庭麻布吊燈`,en:`Atrium Pendant`},"prop.atriumPendant.on":{zh:`開啟中庭麻布吊燈`,en:`Turn On Atrium Pendant`},"prop.atriumPendant.off":{zh:`關掉中庭麻布吊燈`,en:`Turn Off Atrium Pendant`},"prop.espressoBar.name":{zh:`特濃咖啡吧`,en:`Espresso Bar`},"prop.espressoBar.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"prop.espressoBar.brewing":{zh:`沖煮中...`,en:`Brewing...`},"prop.espressoBar.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"prop.wallClock.name":{zh:`香港掛鐘`,en:`HK Wall Clock`},"prop.wallClock.toTick":{zh:`切換為機械跳秒`,en:`Switch to Quartz Tick`},"prop.wallClock.toSweep":{zh:`切換為滑順掃秒`,en:`Switch to Smooth Sweep`},"prop.terraceTub.name":{zh:`檜木溫泉湯池`,en:`Hinoki Soaking Tub`},"prop.terraceTub.on":{zh:`開啟檜木溫泉湯池`,en:`Warm Hinoki Soaking Tub`},"prop.terraceTub.off":{zh:`關閉檜木溫泉湯池`,en:`Pause Hinoki Soaking Tub`},"prop.wellnessMirror.name":{zh:`背光感應鏡`,en:`Backlit Halo Mirror`},"prop.wellnessMirror.cycle":{zh:`切換背光感應鏡光色`,en:`Cycle Mirror Halo Light`},"prop.stringLights.name":{zh:`露台愛迪生燈串`,en:`Edison String Lights`},"prop.stringLights.on":{zh:`點亮露台愛迪生燈串`,en:`Turn On Edison String Lights`},"prop.stringLights.off":{zh:`關掉露台愛迪生燈串`,en:`Turn Off Edison String Lights`},"portal.eyebrow":{zh:`CHILLPARK 生態傳送門`,en:`CHILLPARK ECOSYSTEM PORTAL`},"portal.close":{zh:`關閉視窗`,en:`Close dialog`},"portal.backToCabin":{zh:`返回木屋`,en:`Back to Cabin`},"portal.launchApp":{zh:`立即前往`,en:`Launch App`},"portal.study.title":{zh:`打開書房工作站`,en:`Study Dual-Screen Workstation`},"portal.study.desc":{zh:`從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。`,en:`Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.`},"portal.chillpark.name":{zh:`ChillPark`,en:`ChillPark`},"portal.chillpark.desc":{zh:`香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。`,en:`Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.`},"portal.onetake.name":{zh:`1TakePass`,en:`1TakePass`},"portal.onetake.desc":{zh:`香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。`,en:`Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.`},"portal.pills.title":{zh:`閣樓智能食藥盒`,en:`Loft Smart Pill Organizer`},"portal.pills.name":{zh:`PillsReminder · 四日食藥表`,en:`PillsReminder`},"portal.pills.desc":{zh:`即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。`,en:`Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.`},"portal.workout.title":{zh:`訓練角落啞鈴架`,en:`Wellness Dumbbell Rack`},"portal.workout.name":{zh:`Workout · 60 分鐘訓練計時器`,en:`Workout Timer`},"portal.workout.desc":{zh:`紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。`,en:`Log today’s training session or launch the 60-minute Workout interval training timer.`}};function Q(e,t){let n=ks[e];return n?n[t]??n.en:String(e)}function As(e,t){switch(e){case 0:return Q(`hearth.stage.0`,t);case 1:return Q(`hearth.stage.1`,t);case 2:return Q(`hearth.stage.2`,t)}}function js(e,t){switch(e){case`hearth`:return Q(`vinyl.mood.hearth`,t);case`rain`:return Q(`vinyl.mood.rain`,t);case`lofi`:return Q(`vinyl.mood.lofi`,t)}}function Ms(e,t){switch(e){case 0:return Q(`mirror.mode.0`,t);case 1:return Q(`mirror.mode.1`,t);case 2:return Q(`mirror.mode.2`,t)}}function Ns(e,t){return Q(e?`clock.mode.sweep`:`clock.mode.tick`,t)}function Ps(e,t,n){let r=t;switch(e){case`Prop_Front_Door`:return Q(t.frontDoorOpen?`prop.frontDoor.close`:`prop.frontDoor.open`,n);case`Prop_Patio_Door`:return Q(t.patioDoorOpen?`prop.patioDoor.close`:`prop.patioDoor.open`,n);case`Prop_Fireplace`:{let e=r.hearthStage??(t.fireplaceOn??!0?2:0);return e===0?Q(`prop.fireplace.ignite`,n):e===1?`${Q(`prop.fireplace.name`,n)} · ${Q(`hearth.stage.1`,n)}`:Q(`prop.fireplace.extinguish`,n)}case`Prop_Main_Dimmer`:return Q((t.mainLightDimmer??.88)<=.1?`prop.mainDimmer.brighten`:`prop.mainDimmer.cycle`,n);case`Prop_Vinyl_Player`:return Q(t.vinylPlaying||t.audioEnabled?`prop.vinylPlayer.pause`:`prop.vinylPlayer.toggle`,n);case`Prop_Study_PC`:return Q(`prop.studyPc.open`,n);case`Prop_Desk_Lamp`:return Q(t.deskLampOn??!0?`prop.deskLamp.off`:`prop.deskLamp.on`,n);case`Prop_Loft_Blinds`:return Q((t.loftBlindsOpen??.78)>.2?`prop.loftBlinds.close`:`prop.loftBlinds.open`,n);case`Prop_Bedside_Lamp`:return Q(t.bedsideLampOn??!0?`prop.bedsideLamp.off`:`prop.bedsideLamp.on`,n);case`Prop_Pill_Box`:return Q(`prop.pillBox.open`,n);case`Prop_Dumbbells`:return Q(`prop.dumbbells.open`,n);case`Prop_Garden_Lights`:return Q(t.gardenLightsOn??!0?`prop.gardenLights.off`:`prop.gardenLights.on`,n);case`Prop_Weather_Station`:return Q(`prop.weatherStation.inspect`,n);case`Prop_Atrium_Pendant`:return Q(r.atriumPendantOn??!0?`prop.atriumPendant.off`:`prop.atriumPendant.on`,n);case`Prop_Espresso_Bar`:return r.espressoBrewing?Q(`prop.espressoBar.brewing`,n):r.espressoCupReady?Q(`prop.espressoBar.ready`,n):Q(`prop.espressoBar.brew`,n);case`Prop_Wall_Clock`:return Q(r.clockSmoothSweep??!0?`prop.wallClock.toTick`:`prop.wallClock.toSweep`,n);case`Prop_Terrace_Tub`:return Q(r.terraceTubOn??!0?`prop.terraceTub.off`:`prop.terraceTub.on`,n);case`Prop_Wellness_Mirror`:{let e=r.wellnessMirrorMode??1;return`${Q(`prop.wellnessMirror.name`,n)} · ${Ms(e,n)}`}case`Prop_String_Lights`:return Q(r.stringLightsOn??!0?`prop.stringLights.off`:`prop.stringLights.on`,n);default:return String(e)}}function Fs(e,t){switch(e){case`Prop_Front_Door`:return Q(`prop.frontDoor.name`,t);case`Prop_Patio_Door`:return Q(`prop.patioDoor.name`,t);case`Prop_Fireplace`:return Q(`prop.fireplace.name`,t);case`Prop_Main_Dimmer`:return Q(`prop.mainDimmer.name`,t);case`Prop_Vinyl_Player`:return Q(`prop.vinylPlayer.name`,t);case`Prop_Study_PC`:return Q(`prop.studyPc.name`,t);case`Prop_Desk_Lamp`:return Q(`prop.deskLamp.name`,t);case`Prop_Loft_Blinds`:return Q(`prop.loftBlinds.name`,t);case`Prop_Bedside_Lamp`:return Q(`prop.bedsideLamp.name`,t);case`Prop_Pill_Box`:return Q(`prop.pillBox.name`,t);case`Prop_Dumbbells`:return Q(`prop.dumbbells.name`,t);case`Prop_Garden_Lights`:return Q(`prop.gardenLights.name`,t);case`Prop_Weather_Station`:return Q(`prop.weatherStation.name`,t);case`Prop_Atrium_Pendant`:return Q(`prop.atriumPendant.name`,t);case`Prop_Espresso_Bar`:return Q(`prop.espressoBar.name`,t);case`Prop_Wall_Clock`:return Q(`prop.wallClock.name`,t);case`Prop_Terrace_Tub`:return Q(`prop.terraceTub.name`,t);case`Prop_Wellness_Mirror`:return Q(`prop.wellnessMirror.name`,t);case`Prop_String_Lights`:return Q(`prop.stringLights.name`,t);default:return String(e)}}var Is=14,Ls=8,Rs=34,zs=J.length,Bs=[0,1,2],Vs=[`hearth`,`rain`,`lofi`],Hs=[0,1,2],Us=[`living`,`study`,`loft`,`wellness`,`deck`],Ws=[`isometric`,`cutaway`,`interior`],Gs={living:J.filter(e=>e.areaId===`living`).map(e=>e.nodeName),study:J.filter(e=>e.areaId===`study`).map(e=>e.nodeName),loft:J.filter(e=>e.areaId===`loft`).map(e=>e.nodeName),wellness:J.filter(e=>e.areaId===`wellness`).map(e=>e.nodeName),deck:J.filter(e=>e.areaId===`deck`).map(e=>e.nodeName)},Ks={chillpark:{descEn:`Return to the ChillPark indie app studio hub & showcase.`,descZh:`返回 ChillPark 獨立應用工作室主頁與作品總覽。`,badgeEn:`Studio Hub · /`,badgeZh:`主頁入口 · /`},onetake:{descEn:`Hong Kong Part A driving written test trainer with 300 past-paper questions.`,descZh:`香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。`,badgeEn:`HK Driving · /1takepass/`,badgeZh:`學車筆試 · /1takepass/`},pillsreminder:{descEn:`Daily medication log & gentle reminder schedule synced to your routine.`,descZh:`每日服藥打卡與提醒清單，養成安心規律作息。`,badgeEn:`Health Log · /pillsreminder/`,badgeZh:`食藥提醒 · /pillsreminder/`},workout:{descEn:`Focused strength & conditioning session tracker for daily training.`,descZh:`簡潔專注的重量與體能訓練紀錄，追蹤每次進步。`,badgeEn:`Training · /workout/`,badgeZh:`健身紀錄 · /workout/`}};function qs(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Js(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.vinylMood,a=i===`hearth`||i===`rain`||i===`lofi`?i:`hearth`,o=t.wellnessMirrorMode,s=o===0||o===1||o===2?o:1;return{hearthStage:r,vinylMood:a,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoBrewProgress:qs(t.espressoBrewProgress??0,0,1),espressoCupReady:!!t.espressoCupReady,clockSmoothSweep:t.clockSmoothSweep??!0,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:s,stringLightsOn:t.stringLightsOn??!0,inspectingProp:t.inspectingProp??null,cinemaTourActive:!!t.cinemaTourActive,discoveredProps:Array.isArray(t.discoveredProps)?t.discoveredProps:[]}}function Ys(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(pointer: coarse)`).matches}catch{return!1}}function Xs(){return typeof window<`u`&&window.innerWidth<768}var Zs=null,Qs=null,$s=null;try{Zs=new Intl.DateTimeFormat(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`,timeZone:`Asia/Hong_Kong`}),Qs=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`}),$s=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`})}catch{Zs=null,Qs=null,$s=null}function ec(e){if(Zs)try{let t=Zs.formatToParts(e),n=t.find(e=>e.type===`day`)?.value??``,r=t.find(e=>e.type===`month`)?.value??``,i=t.find(e=>e.type===`year`)?.value??``;if(n&&r&&i)return`${n} ${r} ${i}`}catch{}return`${e.getDate()} ${[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`][e.getMonth()]??`Dec`} ${e.getFullYear()}`}function tc(e,t=!1){let n=t?$s:Qs;if(n)try{return n.format(e)}catch{}let r=String(e.getHours()).padStart(2,`0`),i=String(e.getMinutes()).padStart(2,`0`);return t?`${r}:${i}:${String(e.getSeconds()).padStart(2,`0`)}`:`${r}:${i}`}function nc(e,t,n){let[r,i]=t;return e>=r&&e<=i?`happy`:(e<r?r-e:e-i)<=n?`neutral`:`alert`}function rc(e,t,n){let r=qs((e-t)/(n-t),0,1);return qs(Math.round(r*Is),1,Is)}function ic(e){switch(e){case`clear-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;case`clear-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`;case`partly-cloudy-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>`;case`partly-cloudy-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>`;case`cloudy`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>`;case`fog`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>`;case`drizzle`:case`rain`:case`showers`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>`;case`sleet`:case`snow`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>`;case`thunderstorm`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>`}}var ac=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>`,oc=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>`,sc=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>`;function cc(e){return e===`happy`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>`:e===`neutral`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>`}var lc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,uc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`,dc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>`,fc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,pc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`,mc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,hc=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,gc=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,_c=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>`,vc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>`,yc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>`,bc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>`,xc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v5.5"/><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0H5.5Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 5 0"/></svg>`,Sc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 6.5c0-1 .8-1.4.8-2.5M12.5 6.5c0-1 .8-1.4.8-2.5"/></svg>`,Cc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,wc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="m9.5 9.5 5-3M9.5 14l4.5-2.7"/></svg>`,Tc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8H8.8A4.8 4.8 0 0 1 4 14.7v-2.2Z"/><path d="M8.5 8.5c0-1.1.9-1.5.9-2.8M12 8.5c0-1.1.9-1.5.9-2.8M15.5 8.5c0-1.1.9-1.5.9-2.8"/></svg>`,Ec=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 4.2 13.5 4.2 18 0"/><circle cx="7" cy="11.5" r="1.5"/><circle cx="12" cy="13.2" r="1.5"/><circle cx="17" cy="11.5" r="1.5"/></svg>`,Dc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,Oc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,kc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>`,Ac=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>`,jc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>`,Mc=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>`,Nc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10.2,8.6 16,12 10.2,15.4" fill="currentColor" stroke="none"/></svg>`,Pc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,Fc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.4"/></svg>`,Ic=`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;function Lc(e,t,n,r,i){if(e){let r=e(t,n);if(r&&r!==t)return r}return n===`zh`?r:i}function Rc(e,t,n){switch(e){case`spring`:return Lc(n,`season.spring`,t,`春`,`Spring`);case`summer`:return Lc(n,`season.summer`,t,`夏`,`Summer`);case`autumn`:return Lc(n,`season.autumn`,t,`秋`,`Autumn`);case`winter`:return Lc(n,`season.winter`,t,`冬`,`Winter`)}}function zc(e,t,n){switch(e){case`isometric`:return Lc(n,`hud.viewMode.isometric`,t,`微縮全景`,`Diorama`);case`cutaway`:return Lc(n,`hud.viewMode.cutaway`,t,`屋頂剖面`,`Cutaway`);case`interior`:return Lc(n,`hud.viewMode.interior`,t,`走入木屋`,`Enter Cabin`)}}function Bc(e,t,n){switch(e){case`exterior`:return Lc(n,`area.exterior`,t,`室外全景`,`Exterior`);case`living`:return Lc(n,`area.living`,t,`客廳壁爐`,`Living & Hearth`);case`study`:return Lc(n,`area.study`,t,`書房工作站`,`Study & Workbench`);case`loft`:return Lc(n,`area.loft`,t,`閣樓睡房`,`Loft Bedroom`);case`wellness`:return Lc(n,`area.wellness`,t,`訓練角落`,`Wellness Corner`);case`deck`:return Lc(n,`area.deck`,t,`戶外露台庭園`,`Deck & Garden`)}}function Vc(e,t,n){let r=Bc(e,t,n);return t===`zh`?e===`deck`?`露台`:r.slice(0,2):r.split(/[&\s]+/)[0]||r}function Hc(e,t){let n=Js(t);if(e===`Prop_Main_Dimmer`){let e=Math.round(t.mainLightDimmer*100);return t.lang===`zh`?`切換暖光亮度（${e}%）`:`Cycle Main Dimmer (${e}%)`}return Ps(e,{...t,hearthStage:n.hearthStage,atriumPendantOn:n.atriumPendantOn,espressoBrewing:n.espressoBrewing,espressoCupReady:n.espressoCupReady,clockSmoothSweep:n.clockSmoothSweep,terraceTubOn:n.terraceTubOn,wellnessMirrorMode:n.wellnessMirrorMode,stringLightsOn:n.stringLightsOn},t.lang)}function Uc(e){let t=null,n=!1,r=0,i=0,a=0,o=0,s=0,c=0,l=!1,u=null,d=0,f=!1,p=()=>{u!==null&&typeof window<`u`&&(window.clearTimeout(u),u=null)},m=()=>{f&&typeof window<`u`&&(f=!1,window.removeEventListener(`pointermove`,g),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y))},h=()=>{p(),e.sheetEl.classList.remove(`is-sheet-dragging`),e.sheetEl.style.transform=``,e.sheetEl.style.transition=``,e.onDragProgress?.(null)},g=u=>{if(t===null||u.pointerId!==t)return;if(!e.isEnabled()){t=null,m(),l&&(l=!1,h());return}let d=u.clientX-r,f=u.clientY-i;if(!l){if(!n&&f<-4||!n&&e.scrollEl.scrollTop>1){t=null,m();return}if(f<(n?3:8))return;if(!n&&f<=Math.abs(d)*1.1){Math.abs(d)>10&&(t=null,m());return}if(l=!0,e.sheetEl.classList.add(`is-sheet-dragging`),e.sheetEl.style.transition=``,!n)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}}let p=performance.now(),g=Math.max(1,p-o),_=(u.clientY-a)/g;s=s*.4+_*.6,a=u.clientY,o=p,c=Math.max(0,f),e.sheetEl.style.transform=`translate3d(0, ${Math.round(c)}px, 0)`,e.onDragProgress?.(qs(c/240,0,1))},_=(r,i)=>{if(t===null||r.pointerId!==t)return;let a=l,o=c,f=s;t=null,l=!1,n=!1,m();try{e.sheetEl.hasPointerCapture(r.pointerId)&&e.sheetEl.releasePointerCapture(r.pointerId)}catch{}a&&(d=performance.now()+80,e.sheetEl.classList.remove(`is-sheet-dragging`),!i&&(o>64||o>16&&f>.45)?(h(),e.onDismiss()):(e.onDragProgress?.(null),e.isReducedMotion()?h():(e.sheetEl.style.transition=`transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`,e.sheetEl.style.transform=`translate3d(0, 0, 0)`,p(),typeof window<`u`&&(u=window.setTimeout(()=>{u=null,e.sheetEl.style.transform=``,e.sheetEl.style.transition=``},240)))))},v=e=>_(e,!1),y=e=>_(e,!0),b=u=>{if(!e.isEnabled()||t!==null||u.pointerType===`mouse`&&u.button!==0)return;let d=u.target;if(!d||d.closest(`input, select, textarea`))return;let m=!(!e.handleEl||d!==e.handleEl&&!e.handleEl.contains(d)),h=!(!e.headerEl||d!==e.headerEl&&!e.headerEl.contains(d));if(!(!m&&!h&&e.scrollEl.scrollTop>1)){if(p(),t=u.pointerId,n=m,r=u.clientX,i=u.clientY,a=u.clientY,o=performance.now(),s=0,c=0,l=!1,m)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}typeof window<`u`&&!f&&(f=!0,window.addEventListener(`pointermove`,g,{passive:!0}),window.addEventListener(`pointerup`,v,{passive:!0}),window.addEventListener(`pointercancel`,y,{passive:!0}))}},x=e=>{l&&e.cancelable&&e.preventDefault()},S=e=>{performance.now()<d&&(e.preventDefault(),e.stopPropagation())};return e.sheetEl.addEventListener(`pointerdown`,b),e.sheetEl.addEventListener(`touchmove`,x,{passive:!1}),e.sheetEl.addEventListener(`click`,S,!0),()=>{t=null,l=!1,m(),p(),e.sheetEl.removeEventListener(`pointerdown`,b),e.sheetEl.removeEventListener(`touchmove`,x),e.sheetEl.removeEventListener(`click`,S,!0),h()}}function Wc(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hud-top`):null,a=typeof document<`u`?document.getElementById(`hud-controls`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=typeof document<`u`?document.getElementById(`prompt-root`):null,c=typeof document<`u`?document.getElementById(`portal-modal-root`):null,l=typeof document<`u`?document.getElementById(`hud-root`)??document.getElementById(`cabin-main`)??document.body:null,u=!1,d=!1,f=!1,p=!1,m=0,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=-1,T=null,E=-1,D=-1,O=``,k=``,A=``,j=Xs(),M=Ys(),N=null,P=!1,F=()=>{if(u)return;let e=Xs();e!==j&&(j=e,P&&er())},I=e=>{u||e.matches!==M&&(M=e.matches,P&&er())};if(typeof window<`u`&&(window.addEventListener(`resize`,F,{passive:!0}),typeof window.matchMedia==`function`))try{N=window.matchMedia(`(pointer: coarse)`),N.addEventListener(`change`,I)}catch{N=null}let ee=new WeakMap,te=null,L=null,R=null,z=null,B=null,ne=null,V=null,H=null,U=null,W=null,G=null,re=null,ie=null,K=null,ae=null,oe=null,se=null,ce=!1,le=`zh`,ue=`autumn`,de=`night`,fe=`isometric`,q=null,pe=null,J=!1,ge=null,_e=null,ve=null,ye=!1,be=!1,xe=!1,Se=null,Ce=null,we=-1,Te=-1,Ee=j,De=M,Y=NaN,Oe=NaN,ke=``,Ae=``,je=-1,Me=-1,Ne=!1,Pe=!1,Fe=n=>{an(!1),t.onInspectProp?t.onInspectProp(n):(0,e.setState)({inspectingProp:n})},Ie=e=>{t.onSetHearthStage?t.onSetHearthStage(e):t.onSetPropValue(`Prop_Fireplace`,e)},Le=n=>{if(t.onSetVinylMood){t.onSetVinylMood(n);return}let r=e;typeof r.setVinylMood==`function`?r.setVinylMood(n):(0,e.setState)({vinylMood:n})},Re=()=>{if(an(!1),t.onToggleCinemaTour){t.onToggleCinemaTour();return}let n=!Js(e.getState()).cinemaTourActive;(0,e.setState)({cinemaTourActive:n})},ze=()=>{t.onCapturePostcard?.();let n=e.getState().lang;He(Lc(r,`delight.postcardSaved`,n,`已儲存明信片 PNG`,`Postcard PNG saved`))},Be=null,Ve=null;if(l&&typeof document<`u`){Be=document.createElement(`div`),Be.id=`hud-toast`,Be.className=`hud-toast`,Be.setAttribute(`role`,`status`),Be.setAttribute(`aria-live`,`polite`),Be.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`span`);e.className=`hud-toast__icon`,e.setAttribute(`aria-hidden`,`true`),e.innerHTML=Ic,Ve=document.createElement(`span`),Ve.className=`hud-toast__text`,Be.append(e,Ve),l.appendChild(Be)}let He=(e,t=2400)=>{Be&&Ve&&!u&&(Ve.textContent=e,Be.classList.add(`is-visible`),Be.setAttribute(`aria-hidden`,`false`),g!==null&&typeof window<`u`&&window.clearTimeout(g),typeof window<`u`&&(g=window.setTimeout(()=>{g=null,!u&&Be&&(Be.classList.remove(`is-visible`),Be.setAttribute(`aria-hidden`,`true`))},t)))},Ue=null,We=null,Ge=null,Ke=null,qe=null,Je=null,Ye=!1,Xe=!1,Ze=()=>{f?an(!1):e.getState().openCardAreaId===null?Js(e.getState()).inspectingProp!==null&&Fe(null):e.setState({openCardAreaId:null})},Qe=e=>{Ue&&H&&(e===null?Ue.style.opacity!==``&&(Ue.style.opacity=``):Ue.style.opacity=qs(1-e*.85,.15,1).toFixed(2))},$e=!1,et=null,tt=0,nt=0,rt=null,it=e=>{Ye&&et===null&&(et=e.pointerId,tt=e.clientX,nt=e.clientY)},at=e=>{Ye&&e.pointerId===et&&Math.hypot(e.clientX-tt,e.clientY-nt)>10&&ct()},ot=e=>{e.pointerId===et&&(et=null)},st=()=>{$e&&rt&&($e=!1,et=null,rt.removeEventListener(`pointerdown`,it),rt.removeEventListener(`pointermove`,at),rt.removeEventListener(`pointerup`,ot),rt.removeEventListener(`pointercancel`,ot),rt=null)},ct=()=>{Je!==null&&typeof window<`u`&&(window.clearTimeout(Je),Je=null),st(),Ye&&(Ye=!1,qe&&(qe.classList.remove(`is-visible`),qe.setAttribute(`aria-hidden`,`true`)))},lt=()=>{if(!u&&!Xe&&qe&&(j||M)){if(Xe=!0,Ye=!0,qe.classList.add(`is-visible`),qe.setAttribute(`aria-hidden`,`false`),typeof document<`u`&&!$e){let e=document.getElementById(`cabin-canvas`);e&&(rt=e,$e=!0,e.addEventListener(`pointerdown`,it,{passive:!0}),e.addEventListener(`pointermove`,at,{passive:!0}),e.addEventListener(`pointerup`,ot,{passive:!0}),e.addEventListener(`pointercancel`,ot,{passive:!0}))}Je!==null&&typeof window<`u`&&window.clearTimeout(Je),typeof window<`u`&&(Je=window.setTimeout(()=>{Je=null,ct()},4200))}},ut=null,dt=!1,ft=0,pt=0,mt=0,ht=0,gt=!1,_t=(e,n)=>{(e!==mt||n!==ht)&&(mt=e,ht=n,t.onVirtualMove?.(e,n))},vt=(e,t)=>{if(!Ke)return;let n=e-ft,r=t-pt,i=Math.hypot(n,r);if(i<=6){Ke.style.transform=`translate3d(0px, 0px, 0)`,_t(0,0);return}let a=Math.min(i,36),o=n/i,s=r/i,c=Math.round(o*a*10)/10,l=Math.round(s*a*10)/10,u=qs((a-6)/30,0,1),d=qs(o*u,-1,1),f=qs(-s*u,-1,1);Ke.style.transform=`translate3d(${c}px, ${l}px, 0)`,_t(d,f)},yt=e=>{ut!==null&&e.pointerId===ut&&(e.stopPropagation(),vt(e.clientX,e.clientY))},bt=e=>{ut!==null&&e.pointerId===ut&&St()},xt=()=>{gt&&typeof window<`u`&&(gt=!1,window.removeEventListener(`pointermove`,yt),window.removeEventListener(`pointerup`,bt),window.removeEventListener(`pointercancel`,bt))},St=()=>{if(ut===null&&!dt&&mt===0&&ht===0)return;let e=ut;if(ut=null,dt=!1,xt(),Ge&&e!==null)try{Ge.hasPointerCapture(e)&&Ge.releasePointerCapture(e)}catch{}Ge&&Ge.classList.remove(`is-active`),Ke&&(Ke.style.transform=``),_t(0,0)},Ct=()=>{St()},wt=()=>{typeof document<`u`&&document.hidden&&St()};if(l&&typeof document<`u`){Ue=document.createElement(`div`),Ue.className=`mobile-sheet-backdrop`,Ue.setAttribute(`aria-hidden`,`true`),Ue.addEventListener(`pointerdown`,e=>{e.stopPropagation()}),Ue.addEventListener(`click`,e=>{e.stopPropagation(),Ze()}),l.appendChild(Ue),We=document.createElement(`div`),We.id=`mobile-joystick-root`,We.className=`mobile-joystick-root`,We.setAttribute(`aria-hidden`,`true`),Ge=document.createElement(`div`),Ge.className=`mobile-joystick`,Ge.setAttribute(`role`,`application`),Ge.setAttribute(`aria-label`,`移動方向搖桿`);let e=document.createElement(`div`);e.className=`mobile-joystick__base`,e.setAttribute(`aria-hidden`,`true`),Ke=document.createElement(`div`),Ke.className=`mobile-joystick__knob`,Ke.setAttribute(`aria-hidden`,`true`),Ge.append(e,Ke),We.appendChild(Ge),l.appendChild(We),Ge.addEventListener(`pointerdown`,e=>{if(ut!==null||e.pointerType===`mouse`&&e.button!==0)return;e.stopPropagation(),e.cancelable&&e.preventDefault(),ut=e.pointerId,dt=!0;let t=Ge.getBoundingClientRect();ft=t.left+t.width*.5,pt=t.top+t.height*.5,Ge.classList.add(`is-active`),ct();try{Ge.setPointerCapture(e.pointerId)}catch{}typeof window<`u`&&!gt&&(gt=!0,window.addEventListener(`pointermove`,yt,{passive:!0}),window.addEventListener(`pointerup`,bt,{passive:!0}),window.addEventListener(`pointercancel`,bt,{passive:!0})),vt(e.clientX,e.clientY)}),Ge.addEventListener(`lostpointercapture`,e=>{ut!==null&&e.pointerId===ut&&St()}),qe=document.createElement(`div`),qe.className=`mobile-interior-hint`,qe.setAttribute(`role`,`status`),qe.setAttribute(`aria-live`,`polite`),qe.setAttribute(`aria-hidden`,`true`),l.appendChild(qe),typeof window<`u`&&window.addEventListener(`blur`,Ct),document.addEventListener(`visibilitychange`,wt)}let Tt=null,Et=null,Dt=null,Ot=null,kt=null,X=null,At=null,jt=new Map,Mt=null,Nt=null,Pt=null,Ft=null,It=null,Lt=null,Rt=e=>{d!==e&&(d=e,a&&a.classList.toggle(`is-open`,d),cn&&cn.classList.toggle(`is-open`,d),Lt&&Lt.setAttribute(`aria-expanded`,d?`true`:`false`))};if(i&&typeof document<`u`){i.textContent=``;let n=document.createElement(`div`);n.className=`hud-pill-bar`;let r=document.createElement(`div`);r.className=`hud-status-group`;let a=document.createElement(`span`);a.className=`hud-date`;let o=document.createElement(`span`);o.textContent=`Nordic Cabin`,o.style.color=`var(--text-primary)`,o.style.fontWeight=`600`;let s=document.createElement(`span`);s.textContent=` · `,s.style.opacity=`0.42`;let c=document.createElement(`span`);c.textContent=`/home`,c.style.color=`var(--text-muted)`,c.style.fontFamily=`var(--font-mono)`,c.style.fontSize=`11px`;let l=document.createElement(`span`);l.textContent=` · `,l.style.opacity=`0.42`,Tt=document.createElement(`span`),Tt.className=`tabular-nums`,Tt.textContent=ec(new Date),a.append(o,s,c,l,Tt);let u=document.createElement(`span`);u.className=`hud-divider`,u.setAttribute(`aria-hidden`,`true`),Et=document.createElement(`span`),Et.className=`hud-weather`,Dt=document.createElement(`span`),Dt.className=`hud-weather__icon`,Dt.setAttribute(`aria-hidden`,`true`),Ot=document.createElement(`span`),Ot.className=`tabular-nums`;let f=document.createElement(`span`);f.className=`hud-weather__humidity tabular-nums`,f.style.display=`inline-flex`,f.style.alignItems=`center`,f.style.gap=`2px`,f.innerHTML=ac,kt=document.createElement(`span`),f.appendChild(kt),Et.append(Dt,Ot,f),X=document.createElement(`span`),X.className=`hud-clock tabular-nums`,X.textContent=tc(new Date),r.append(a,u,Et,X);let p=document.createElement(`span`);p.className=`hud-divider`,p.setAttribute(`aria-hidden`,`true`),At=document.createElement(`div`),At.className=`segmented-control`,At.setAttribute(`role`,`group`),At.setAttribute(`aria-label`,`View Mode`);for(let e of Ws){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn`,n.dataset.viewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),At.appendChild(n),jt.set(e,n)}let m=document.createElement(`span`);m.className=`hud-divider`,m.setAttribute(`aria-hidden`,`true`);let h=document.createElement(`div`);h.className=`hud-utility-group`,Mt=document.createElement(`button`),Mt.type=`button`,Mt.className=`hud-icon-btn`,Mt.dataset.action=`toggle-time`,Mt.addEventListener(`click`,()=>{t.onTimeOfDayToggle()}),Nt=document.createElement(`button`),Nt.type=`button`,Nt.className=`hud-icon-btn`,Nt.dataset.action=`toggle-audio`,Nt.addEventListener(`click`,()=>{t.onAudioToggle()}),Pt=document.createElement(`button`),Pt.type=`button`,Pt.className=`hud-lang-btn`,Pt.dataset.action=`toggle-lang`,Ft=document.createElement(`span`),Ft.textContent=`中`;let g=document.createElement(`span`);g.textContent=`/`,g.style.opacity=`0.35`,It=document.createElement(`span`),It.textContent=`EN`,Pt.append(Ft,g,It),Pt.addEventListener(`click`,()=>{let t=e.getState().lang;e.setState({lang:t===`zh`?`en`:`zh`})}),Lt=document.createElement(`button`),Lt.type=`button`,Lt.className=`hud-drawer-toggle`,Lt.dataset.action=`toggle-drawer`,Lt.setAttribute(`aria-expanded`,`false`),Lt.setAttribute(`aria-controls`,`hud-controls`),Lt.innerHTML=pc,Lt.addEventListener(`click`,()=>{Rt(!d)}),h.append(Mt,Nt,Pt,Lt),n.append(r,p,At,m,h),i.appendChild(n)}let zt=null,Bt=null,Vt=null,Ht=null,Ut=null,Wt=null,Gt=null,Kt=null,qt=null,Jt=null,Yt=null,Xt=null,Zt=null,Qt=null,$t=null,en=null,tn=new Map,nn=new Map,rn=new Map,an=e=>{f!==e&&(f=e,qt&&(qt.classList.toggle(`is-open`,f),qt.setAttribute(`aria-hidden`,f?`false`:`true`),f||(qt.classList.remove(`is-sheet-dragging`),qt.style.transform=``,qt.style.transition=``)),Wt&&(Wt.setAttribute(`aria-expanded`,f?`true`:`false`),Wt.classList.toggle(`is-active`,f)),P&&er())},on=e=>{if(!f||!zt)return;let t=e.target;(!t||!zt.contains(t)&&t!==Ue)&&an(!1)},sn=e=>{f&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),an(!1),Wt?.focus())};if(l&&typeof document<`u`){zt=document.createElement(`div`),zt.id=`hud-delight`,zt.className=`hud-delight`;let t=document.createElement(`div`);t.className=`hud-delight-bar`,Bt=document.createElement(`button`),Bt.type=`button`,Bt.className=`hud-delight-btn hud-delight-btn--tour`,Bt.dataset.action=`cinema-tour`,Bt.setAttribute(`aria-pressed`,`false`),Vt=document.createElement(`span`),Vt.className=`hud-delight-btn__icon`,Vt.setAttribute(`aria-hidden`,`true`),Vt.innerHTML=Nc,Ht=document.createElement(`span`),Ht.className=`hud-delight-btn__label`,Bt.append(Vt,Ht),Bt.addEventListener(`click`,()=>{Re()}),Ut=document.createElement(`button`),Ut.type=`button`,Ut.className=`hud-delight-btn hud-delight-btn--icon`,Ut.dataset.action=`postcard`,Ut.innerHTML=Fc,Ut.addEventListener(`click`,()=>{ze()}),Wt=document.createElement(`button`),Wt.type=`button`,Wt.className=`hud-delight-btn hud-delight-btn--discovery`,Wt.dataset.action=`discovery-popover`,Wt.setAttribute(`aria-expanded`,`false`),Wt.setAttribute(`aria-controls`,`discovery-popover`),Kt=document.createElement(`span`),Kt.className=`discovery-micro-dot`,Kt.setAttribute(`aria-hidden`,`true`),Gt=document.createElement(`span`),Gt.className=`tabular-nums`,Gt.textContent=`0 / ${zs}`,Wt.append(Kt,Gt),Wt.addEventListener(`click`,()=>{an(!f)}),t.append(Bt,Ut,Wt),qt=document.createElement(`div`),qt.id=`discovery-popover`,qt.className=`discovery-popover`,qt.setAttribute(`role`,`dialog`),qt.setAttribute(`aria-hidden`,`true`),qt.setAttribute(`aria-labelledby`,`discovery-popover-title`);let n=document.createElement(`div`);n.className=`discovery-popover__header`;let r=document.createElement(`div`);r.className=`discovery-popover__titles`,Jt=document.createElement(`span`),Jt.id=`discovery-popover-title`,Jt.className=`discovery-popover__title`,Yt=document.createElement(`span`),Yt.className=`discovery-popover__ratio tabular-nums`,r.append(Jt,Yt),Qt=document.createElement(`button`),Qt.type=`button`,Qt.className=`telemetry-card__close`,Qt.innerHTML=mc,Qt.addEventListener(`click`,()=>{an(!1)}),n.append(r,Qt);let i=document.createElement(`div`);i.className=`discovery-popover__progress`,Zt=document.createElement(`div`),Zt.className=`discovery-popover__progress-fill`,Zt.style.width=`0%`,i.appendChild(Zt),Xt=document.createElement(`p`),Xt.className=`discovery-popover__hint`;let a=document.createElement(`div`);a.className=`discovery-popover__body`;for(let e of Us){let t=document.createElement(`section`);t.className=`discovery-group`,t.dataset.area=e;let n=document.createElement(`div`);n.className=`discovery-group__head`;let r=document.createElement(`span`);r.className=`discovery-group__title`,tn.set(e,r);let i=document.createElement(`span`);i.className=`discovery-group__count tabular-nums`,nn.set(e,i),n.append(r,i),t.appendChild(n);let o=document.createElement(`div`);o.className=`discovery-group__list`;for(let t of Gs[e]){let e=document.createElement(`button`);e.type=`button`,e.className=`discovery-item`,e.dataset.prop=t;let n=document.createElement(`span`);n.className=`discovery-item__check`,n.setAttribute(`aria-hidden`,`true`),n.innerHTML=Ic;let r=document.createElement(`span`);r.className=`discovery-item__name`;let i=document.createElement(`span`);i.className=`discovery-item__inspect`,i.setAttribute(`aria-hidden`,`true`),i.innerHTML=Mc,e.append(n,r,i),e.addEventListener(`click`,()=>{Fe(t)}),o.appendChild(e),rn.set(t,{btn:e,checkEl:n,nameEl:r})}t.appendChild(o),a.appendChild(t)}$t=document.createElement(`div`),$t.className=`sheet-drag-handle`,$t.setAttribute(`aria-hidden`,`true`),qt.append($t,n,i,Xt,a),en=Uc({sheetEl:qt,scrollEl:a,handleEl:$t,headerEl:n,isEnabled:()=>j&&f,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>an(!1),onDragProgress:Qe}),zt.append(t,qt),l.appendChild(zt),document.addEventListener(`pointerdown`,on,!0),window.addEventListener(`keydown`,sn,!0)}let cn=null,ln=null,un=new Map,dn=null,fn=new Map,pn=null,mn=null,hn=new Map,gn=null,_n=null,vn=null,yn=null,bn=null;if(a&&typeof document<`u`){a.textContent=``,cn=document.createElement(`div`),cn.className=`hud-season-bar`,ln=document.createElement(`div`),ln.className=`mob-dock-modes`,ln.setAttribute(`role`,`group`),ln.setAttribute(`aria-label`,`View Mode`),ln.hidden=!j;for(let e of Ws){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn mob-dock-mode-btn`,n.dataset.mobViewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),ln.appendChild(n),un.set(e,n)}dn=document.createElement(`div`),dn.className=`season-pills`,dn.setAttribute(`role`,`group`),dn.setAttribute(`aria-label`,`Seasons`);for(let e of Tr){let n=document.createElement(`button`);n.type=`button`,n.className=`season-btn`,n.dataset.season=e,n.setAttribute(`aria-pressed`,`false`);let r=document.createElement(`span`);r.className=`season-btn__dot`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`span`);n.append(r,i),n.addEventListener(`click`,()=>{t.onSeasonSelect(e)}),dn.appendChild(n),fn.set(e,{btn:n,labelEl:i})}let n=document.createElement(`div`);n.className=`season-slider-wrap`,pn=document.createElement(`input`),pn.type=`range`,pn.className=`season-slider`,pn.min=`0`,pn.max=`3.99`,pn.step=`0.01`,pn.value=`2.00`,pn.setAttribute(`aria-label`,`Continuous season transition`),pn.addEventListener(`pointerdown`,()=>{p=!0}),pn.addEventListener(`pointerup`,()=>{p=!1}),pn.addEventListener(`pointercancel`,()=>{p=!1}),pn.addEventListener(`blur`,()=>{p=!1}),pn.addEventListener(`change`,()=>{p=!1,pn&&t.onSeasonSlider(qs(Number(pn.value),0,3.99))}),pn.addEventListener(`input`,()=>{pn&&t.onSeasonSlider(qs(Number(pn.value),0,3.99))}),n.appendChild(pn);let r=document.createElement(`span`);r.className=`hud-divider`,r.setAttribute(`aria-hidden`,`true`),mn=document.createElement(`div`),mn.className=`room-pills`,mn.setAttribute(`role`,`group`),mn.setAttribute(`aria-label`,`Cabin Areas`);let i=document.createElement(`button`);i.type=`button`,i.className=`room-pill-btn`,i.dataset.room=`exterior`,i.addEventListener(`click`,()=>{t.onExitExterior(),Xs()&&Rt(!1)}),mn.appendChild(i),hn.set(`exterior`,i);for(let n of Us){let r=document.createElement(`button`);r.type=`button`,r.className=`room-pill-btn`,r.dataset.room=n,r.addEventListener(`click`,()=>{let r=e.getState().viewMode===`interior`;t.onSelectArea(n,r),Xs()&&Rt(!1)}),mn.appendChild(r),hn.set(n,r)}cn.append(ln,dn,n,r,mn),a.appendChild(cn),gn=document.createElement(`div`),gn.className=`wasd-hint`,gn.setAttribute(`aria-hidden`,`true`),gn.style.pointerEvents=`none`;let o=e=>{let t=document.createElement(`span`);t.className=`wasd-hint__group`;let n=document.createElement(`kbd`);n.className=`keycap`,n.textContent=e;let r=document.createElement(`span`);return t.append(n,r),gn?.appendChild(t),r};_n=o(`WASD`),vn=o(`Drag`),yn=o(`E`),bn=o(`Esc`),(document.getElementById(`cabin-main`)??document.body).appendChild(gn)}let Z=null,xn=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`telemetry-btn`,i.dataset.control=e,i.setAttribute(`aria-pressed`,`false`),i.innerHTML=`${t}<span data-role="btn-text"></span>`,i.addEventListener(`click`,n),r.set(e,i),i},Sn=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-inspect-btn`,n.dataset.inspectProp=e,n.innerHTML=Mc,n.addEventListener(`click`,t=>{t.stopPropagation(),Fe(e)}),t.push({propName:e,btn:n}),n},Cn=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`telemetry-action-split`;let o=xn(e,n,r,i.toggleButtons),s=Sn(t,i.inspectButtons);return a.append(o,s),a},wn=e=>{let t=document.createElement(`a`);t.className=`telemetry-portal-link`,t.href=e.url;let n=document.createElement(`span`);return t.appendChild(n),t.insertAdjacentHTML(`beforeend`,hc),{el:t,labelSpan:n,portal:e}},Tn=(n,r)=>{let i=me[n],a=document.createElement(`section`);a.id=`telemetry-card-${n}`,a.className=`telemetry-card`,a.dataset.areaId=n,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,i.labelEn),typeof window<`u`&&window.innerWidth>=768&&(a.style.left=`${Math.max(20,window.innerWidth-360)}px`,a.style.top=`88px`);let o=document.createElement(`div`);o.className=`sheet-drag-handle telemetry-card__sheet-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`header`);s.className=`telemetry-card__header`;let c=document.createElement(`div`);c.style.minWidth=`0`,c.style.flex=`1`;let l=document.createElement(`h2`);l.className=`telemetry-card__zone`,l.textContent=i.labelEn;let d=document.createElement(`p`);d.className=`telemetry-card__sub`,d.style.display=`flex`,d.style.alignItems=`center`,d.style.flexWrap=`wrap`,d.style.gap=`6px`;let f=document.createElement(`span`),p=document.createElement(`span`);p.className=`tabular-nums`,p.style.display=`inline-flex`,p.style.alignItems=`center`,p.style.padding=`2px 7px`,p.style.borderRadius=`9999px`,p.style.fontSize=`11px`,p.style.fontWeight=`500`,p.style.lineHeight=`1.2`,d.append(f,p),c.append(l,d);let g=document.createElement(`button`);g.type=`button`,g.className=`telemetry-card__close`,g.innerHTML=mc,g.addEventListener(`click`,()=>{e.setState({openCardAreaId:null})}),s.append(c,g);let _=document.createElement(`div`);_.className=`telemetry-metrics`;let v=(e,t,n,r,i,a)=>{let o=document.createElement(`div`);o.className=`telemetry-row telemetry-row--${e}`;let s=document.createElement(`div`);s.className=`telemetry-row__top`;let c=document.createElement(`div`);c.className=`telemetry-row__meta`,c.innerHTML=r;let l=document.createElement(`div`);l.className=`telemetry-row__titles`;let u=document.createElement(`h3`);u.className=`telemetry-row__title`,u.textContent=t;let d=document.createElement(`p`);d.className=`telemetry-row__subtitle`,d.textContent=n,l.append(u,d),c.appendChild(l);let f=document.createElement(`div`);f.className=`telemetry-row__reading`;let p=document.createElement(`span`);p.className=`telemetry-row__value tabular-nums`;let m=document.createElement(`span`);m.className=`telemetry-row__mood`,m.setAttribute(`aria-hidden`,`true`),f.append(p,m),s.append(c,f);let h=document.createElement(`div`);h.className=`meter-bar ${e===`temp`?`meter-bar--amber`:`meter-bar--cyan`}`,h.setAttribute(`role`,`meter`),h.setAttribute(`aria-label`,t),h.setAttribute(`aria-valuemin`,String(i)),h.setAttribute(`aria-valuemax`,String(a));let g=[];for(let e=0;e<Is;e++){let e=document.createElement(`span`);e.className=`meter-dot`,h.appendChild(e),g.push(e)}return o.append(s,h),{row:o,valEl:p,moodEl:m,meter:h,dots:g}},y=v(`temp`,`Temperature`,`Optimally: ${i.optimalTempC[0]}–${i.optimalTempC[1]} °C`,oc,Ls,Rs),b=v(`humidity`,`Humidity`,`Optimally: ${i.optimalHumidityPct[0]}–${i.optimalHumidityPct[1]} %`,sc,0,100);_.append(y.row,b.row);let x={areaId:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},subNameEl:f,statusBadgeEl:p,closeBtn:g,tempValEl:y.valEl,tempMoodEl:y.moodEl,tempMeterEl:y.meter,tempDots:y.dots,humValEl:b.valEl,humMoodEl:b.moodEl,humMeterEl:b.meter,humDots:b.dots,sliderInput:null,sliderLabelEl:null,sliderPctEl:null,sliderProp:null,isDraggingSlider:!1,toggleButtons:new Map,inspectButtons:[],portalLinks:[],hearthHeadingEl:null,hearthStageBtns:new Map,vinylMoodRowEl:null,vinylMoodBtns:new Map,espressoProgressTrackEl:null,espressoProgressFillEl:null,studyClockHeadingEl:null,studyClockBadgeEl:null,mirrorHeadingEl:null,mirrorModeBtns:new Map,ctaBtn:document.createElement(`button`),ctaLabelSpan:document.createElement(`span`),lastTempMood:null,lastHumMood:null,lastTempCount:-1,lastHumCount:-1,lastCardLang:null,lastWarmHighlight:null,lastSliderPct:-1,lastHearthStage:null,lastVinylMood:null,lastVinylVisible:null,lastEspressoShow:null,lastEspressoReady:null,lastMirrorMode:null},S=null;if(n===`living`||n===`loft`){let e=n===`living`?`Prop_Main_Dimmer`:`Prop_Loft_Blinds`;S=document.createElement(`div`),S.className=`telemetry-row telemetry-row--slider`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`tabular-nums`,o.style.fontWeight=`600`,o.style.color=n===`living`?`var(--color-amber-300)`:`var(--color-cyan-300)`,a.append(o,Sn(e,x.inspectButtons)),r.append(i,a);let s=document.createElement(`input`);s.type=`range`,s.className=`season-slider`,s.min=`0`,s.max=`100`,s.step=`1`,s.style.width=`100%`,s.style.background=n===`living`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`,s.addEventListener(`pointerdown`,()=>{x.isDraggingSlider=!0}),s.addEventListener(`pointerup`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`pointercancel`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`blur`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`input`,()=>{let n=qs(Number(s.value),0,100);o.textContent=`${Math.round(n)}%`,t.onSetPropValue(e,n/100)}),s.addEventListener(`change`,()=>{x.isDraggingSlider=!1;let n=qs(Number(s.value),0,100);t.onSetPropValue(e,n/100)}),S.append(r,s),x.sliderInput=s,x.sliderLabelEl=i,x.sliderPctEl=o,x.sliderProp=e}let C=document.createElement(`div`);if(C.className=`telemetry-card__actions`,n===`living`){let e=document.createElement(`div`);e.className=`telemetry-segment-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=vc;let i=document.createElement(`span`);r.appendChild(i),x.hearthHeadingEl=i,n.append(r,Sn(`Prop_Fireplace`,x.inspectButtons));let a=document.createElement(`div`);a.className=`telemetry-segmented`,a.setAttribute(`role`,`group`);for(let e of Bs){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-seg-btn`,t.dataset.hearthStage=String(e),t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{Ie(e)}),a.appendChild(t),x.hearthStageBtns.set(e,t)}e.append(n,a),C.appendChild(e);let o=document.createElement(`div`);o.className=`telemetry-vinyl-block`,o.appendChild(Cn(`vinyl`,`Prop_Vinyl_Player`,yc,()=>t.onTriggerProp(`Prop_Vinyl_Player`),x));let s=document.createElement(`div`);s.className=`telemetry-mood-chips`,s.setAttribute(`role`,`group`);for(let e of Vs){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-chip-btn`,t.dataset.vinylMood=e,t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{Le(e)}),s.appendChild(t),x.vinylMoodBtns.set(e,t)}x.vinylMoodRowEl=s,o.appendChild(s),C.appendChild(o),C.appendChild(Cn(`atrium-pendant`,`Prop_Atrium_Pendant`,xc,()=>t.onTriggerProp(`Prop_Atrium_Pendant`),x));let c=document.createElement(`div`);c.className=`telemetry-espresso-block`;let l=Cn(`espresso`,`Prop_Espresso_Bar`,Sc,()=>t.onTriggerProp(`Prop_Espresso_Bar`),x),u=document.createElement(`div`);u.className=`espresso-progress-track`,u.setAttribute(`role`,`progressbar`),u.setAttribute(`aria-valuemin`,`0`),u.setAttribute(`aria-valuemax`,`100`),u.setAttribute(`aria-valuenow`,`0`);let d=document.createElement(`div`);d.className=`espresso-progress-fill`,u.appendChild(d),x.espressoProgressTrackEl=u,x.espressoProgressFillEl=d,c.append(l,u),C.appendChild(c)}else if(n===`study`){let e=document.createElement(`div`);e.className=`telemetry-clock-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=Cc;let i=document.createElement(`span`);r.appendChild(i),x.studyClockHeadingEl=i;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`telemetry-clock-badge tabular-nums`,o.textContent=tc(new Date),x.studyClockBadgeEl=o,a.append(o,Sn(`Prop_Wall_Clock`,x.inspectButtons)),n.append(r,a);let s=xn(`clock-sweep`,Cc,()=>t.onTriggerProp(`Prop_Wall_Clock`),x.toggleButtons);s.classList.add(`telemetry-btn--compact`),e.append(n,s),C.appendChild(e),C.appendChild(Cn(`desk-lamp`,`Prop_Desk_Lamp`,bc,()=>t.onTriggerProp(`Prop_Desk_Lamp`),x));let c=document.createElement(`div`);c.className=`telemetry-portal-row`;for(let e of he.Prop_Study_PC.portals){let t=wn(e);x.portalLinks.push(t),c.appendChild(t.el)}c.appendChild(Sn(`Prop_Study_PC`,x.inspectButtons)),C.appendChild(c)}else if(n===`loft`){C.append(Cn(`bedside-lamp`,`Prop_Bedside_Lamp`,bc,()=>t.onTriggerProp(`Prop_Bedside_Lamp`),x),Cn(`pill-status`,`Prop_Pill_Box`,Dc,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday),x),Cn(`terrace-tub-loft`,`Prop_Terrace_Tub`,Tc,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x));for(let e of he.Prop_Pill_Box.portals){let t=wn(e);x.portalLinks.push(t),C.appendChild(t.el)}}else if(n===`wellness`){let n=document.createElement(`div`);n.className=`telemetry-segment-block`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`,i.innerHTML=wc;let a=document.createElement(`span`);i.appendChild(a),x.mirrorHeadingEl=a,r.append(i,Sn(`Prop_Wellness_Mirror`,x.inspectButtons));let o=document.createElement(`div`);o.className=`telemetry-segmented`,o.setAttribute(`role`,`group`);for(let e of Hs){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.mirrorMode=String(e),n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onSetPropValue(`Prop_Wellness_Mirror`,e)}),o.appendChild(n),x.mirrorModeBtns.set(e,n)}n.append(r,o),C.appendChild(n),C.appendChild(Cn(`workout-log`,`Prop_Dumbbells`,Oc,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged),x));for(let e of he.Prop_Dumbbells.portals){let t=wn(e);x.portalLinks.push(t),C.appendChild(t.el)}}else n===`deck`&&C.append(Cn(`terrace-tub`,`Prop_Terrace_Tub`,Tc,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x),Cn(`string-lights`,`Prop_String_Lights`,Ec,()=>t.onTriggerProp(`Prop_String_Lights`),x),Cn(`patio-door`,`Prop_Patio_Door`,kc,()=>t.onTriggerProp(`Prop_Patio_Door`),x),Cn(`garden-lights`,`Prop_Garden_Lights`,jc,()=>t.onTriggerProp(`Prop_Garden_Lights`),x),Cn(`sync-weather`,`Prop_Weather_Station`,Ac,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),er(),h!==null&&typeof window<`u`&&window.clearTimeout(h),typeof window<`u`&&(h=window.setTimeout(()=>{h=null,u||er()},2650))},x));return x.ctaBtn.type=`button`,x.ctaBtn.className=`telemetry-btn telemetry-portal-link--primary`,x.ctaBtn.style.flex=`1 0 100%`,x.ctaBtn.innerHTML=_c,x.ctaBtn.appendChild(x.ctaLabelSpan),x.ctaBtn.addEventListener(`click`,()=>{let r=e.getState();r.viewMode===`interior`&&r.activeAreaId===n?t.onExitExterior():t.onSelectArea(n,!0)}),C.appendChild(x.ctaBtn),a.append(o,s,_),S&&a.appendChild(S),a.appendChild(C),x.disposeSwipe=Uc({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>j,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{e.setState({openCardAreaId:null})},onDragProgress:Qe}),Dn(x,r),x},En=(e,t,n)=>{if(!e)return;let r=ee.get(e);r||(r={span:e.querySelector(`[data-role="btn-text"]`),text:``,active:null},ee.set(e,r)),r.span&&r.text!==t&&(r.span.textContent=t,r.text=t),r.active!==n&&(r.active=n,e.classList.toggle(`is-active`,n),e.setAttribute(`aria-pressed`,n?`true`:`false`))},Dn=(e,t)=>{let{areaId:n}=e,i=me[n],a=t.areas[n],o=Js(t),s=t.lang===`zh`,c=e.lastCardLang!==t.lang;if(c){let t=i.floorLevel===1?s?`2F 閣樓`:`Level 2`:n===`deck`?s?`戶外`:`Outdoor`:s?`1F 地面`:`Level 1`,r=s?`${i.labelZh} · ${t}`:t;e.subNameEl.textContent!==r&&(e.subNameEl.textContent=r)}let l=`${a.tempC.toFixed(1)}°C`,u=s?a.statusTextZh:a.statusTextEn,d=`${u.split(` · `)[0]??u} · ${Math.round(a.tempC)}°C`;e.statusBadgeEl.textContent!==d&&(e.statusBadgeEl.textContent=d);let f=n===`living`&&(o.hearthStage>0||o.atriumPendantOn||o.espressoBrewing)||n===`deck`&&(t.gardenLightsOn||o.stringLightsOn||o.terraceTubOn)||n===`loft`&&(t.bedsideLampOn||o.terraceTubOn)||n===`wellness`&&o.wellnessMirrorMode===1||n===`study`&&t.deskLampOn;if(e.lastWarmHighlight!==f&&(e.lastWarmHighlight=f,e.statusBadgeEl.style.background=f?`rgba(245, 158, 11, 0.14)`:`rgba(45, 212, 191, 0.12)`,e.statusBadgeEl.style.border=f?`1px solid rgba(245, 158, 11, 0.30)`:`1px solid rgba(45, 212, 191, 0.28)`,e.statusBadgeEl.style.color=f?`var(--color-amber-300)`:`var(--color-cyan-300)`),c){e.closeBtn.setAttribute(`aria-label`,s?`關閉資訊卡`:`Close card`),e.sheetHandleEl.title=Lc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`);let n=Lc(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`);for(let r of e.inspectButtons){let e=`${n} · ${Fs(r.propName,t.lang)}`;r.btn.setAttribute(`aria-label`,e),r.btn.title=e}}e.tempValEl.textContent!==l&&(e.tempValEl.textContent=l,e.tempMeterEl.setAttribute(`aria-valuenow`,a.tempC.toFixed(1)));let p=nc(a.tempC,i.optimalTempC,2.5);p!==e.lastTempMood&&(e.tempMoodEl.innerHTML=cc(p),e.lastTempMood=p);let h=rc(a.tempC,Ls,Rs);if(h!==e.lastTempCount){for(let t=0;t<Is;t++)e.tempDots[t]?.classList.toggle(`is-active`,t<h);e.lastTempCount=h}let g=`${Math.round(a.humidityPct)}%`;e.humValEl.textContent!==g&&(e.humValEl.textContent=g,e.humMeterEl.setAttribute(`aria-valuenow`,String(Math.round(a.humidityPct))));let _=nc(a.humidityPct,i.optimalHumidityPct,10);_!==e.lastHumMood&&(e.humMoodEl.innerHTML=cc(_),e.lastHumMood=_);let v=rc(a.humidityPct,0,100);if(v!==e.lastHumCount){for(let t=0;t<Is;t++)e.humDots[t]?.classList.toggle(`is-active`,t<v);e.lastHumCount=v}if(e.sliderInput&&e.sliderLabelEl&&e.sliderPctEl&&e.sliderProp){let n=e.sliderProp===`Prop_Main_Dimmer`;if(c){let t=n?s?`室內暖光調光`:`Warm Lights Dimmer`:s?`電動雪松百葉簾`:`Motorized Blinds`;e.sliderLabelEl.textContent=t,e.sliderInput.setAttribute(`aria-label`,t)}let r=Math.round((n?t.mainLightDimmer:t.loftBlindsOpen)*100);!e.isDraggingSlider&&e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}if(n===`living`){if(c&&e.hearthHeadingEl&&(e.hearthHeadingEl.textContent=Fs(`Prop_Fireplace`,t.lang)),e.lastHearthStage!==o.hearthStage||c){e.lastHearthStage=o.hearthStage;for(let[n,r]of e.hearthStageBtns){let e=o.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),c&&(r.textContent=As(n,t.lang))}}let n=!!(t.vinylPlaying||t.audioEnabled);if(En(e.toggleButtons.get(`vinyl`),n?s?`黑膠播放中`:`Vinyl Playing`:s?`黑膠音效`:`Vinyl Soundscape`,n),e.vinylMoodRowEl&&e.lastVinylVisible!==n&&(e.lastVinylVisible=n,e.vinylMoodRowEl.classList.toggle(`is-visible`,n),e.vinylMoodRowEl.hidden=!n),e.lastVinylMood!==o.vinylMood||c){e.lastVinylMood=o.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=o.vinylMood===n;if(r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=js(n,t.lang);r.textContent=!s&&n===`rain`?`Rain`:!s&&n===`lofi`?`Lo-Fi`:e,r.title=e}}}En(e.toggleButtons.get(`atrium-pendant`),o.atriumPendantOn?s?`中庭吊燈：亮起`:`Pendant On`:s?`中庭麻布吊燈`:`Pendant Off`,o.atriumPendantOn);let i=Math.round(o.espressoBrewProgress*100),a=o.espressoBrewing?`${Lc(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${i}%`:o.espressoCupReady?Lc(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Lc(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(En(e.toggleButtons.get(`espresso`),a,o.espressoBrewing||o.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=o.espressoBrewing||o.espressoCupReady,n=o.espressoCupReady&&!o.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==n&&(e.lastEspressoReady=n,e.espressoProgressTrackEl.classList.toggle(`is-ready`,n));let r=o.espressoBrewing?i:o.espressoCupReady?100:0,a=`${r}%`;e.espressoProgressFillEl.style.width!==a&&(e.espressoProgressFillEl.style.width=a,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(r)))}}else if(n===`study`)c&&e.studyClockHeadingEl&&(e.studyClockHeadingEl.textContent=Fs(`Prop_Wall_Clock`,t.lang)),e.studyClockBadgeEl&&O&&e.studyClockBadgeEl.textContent!==O&&(e.studyClockBadgeEl.textContent=O),En(e.toggleButtons.get(`clock-sweep`),Ns(o.clockSmoothSweep,t.lang),o.clockSmoothSweep),En(e.toggleButtons.get(`desk-lamp`),t.deskLampOn?s?`書檯燈：亮起`:`Desk Lamp On`:s?`開啟書檯燈`:`Desk Lamp Off`,t.deskLampOn);else if(n===`loft`)En(e.toggleButtons.get(`bedside-lamp`),t.bedsideLampOn?s?`床頭燈：亮起`:`Bedside Lamp On`:s?`開啟床頭燈`:`Bedside Lamp Off`,t.bedsideLampOn),En(e.toggleButtons.get(`pill-status`),t.pillTakenToday?s?`今日已服藥 ✓`:`Dose Taken ✓`:s?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday),En(e.toggleButtons.get(`terrace-tub-loft`),o.terraceTubOn?s?`檜木湯池：暖蒸氣`:`Hinoki Tub · Warm`:s?`開啟檜木湯池`:`Hinoki Tub · Off`,o.terraceTubOn);else if(n===`wellness`){if(c&&e.mirrorHeadingEl&&(e.mirrorHeadingEl.textContent=Fs(`Prop_Wellness_Mirror`,t.lang)),e.lastMirrorMode!==o.wellnessMirrorMode||c){e.lastMirrorMode=o.wellnessMirrorMode;for(let[n,r]of e.mirrorModeBtns){let e=o.wellnessMirrorMode===n;if(r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=Ms(n,t.lang);r.textContent=!s&&n===1?`3000K`:!s&&n===2?`5200K`:e,r.title=e}}}En(e.toggleButtons.get(`workout-log`),t.workoutSessionLogged?s?`今日已訓練 ✓`:`Workout Logged ✓`:s?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged)}else if(n===`deck`){En(e.toggleButtons.get(`terrace-tub`),o.terraceTubOn?s?`檜木湯池：蒸氣開`:`Hinoki Tub · Steam`:s?`檜木溫泉湯池`:`Hinoki Tub · Off`,o.terraceTubOn),En(e.toggleButtons.get(`string-lights`),o.stringLightsOn?s?`愛迪生燈串：亮起`:`String Lights On`:s?`點亮露台燈串`:`String Lights Off`,o.stringLightsOn),En(e.toggleButtons.get(`patio-door`),t.patioDoorOpen?s?`關上露台門`:`Close Patio Door`:s?`打開露台門`:`Open Patio Door`,t.patioDoorOpen),En(e.toggleButtons.get(`garden-lights`),t.gardenLightsOn?s?`庭園燈：亮起`:`Uplights On`:s?`點亮庭園燈`:`Uplights Off`,t.gardenLightsOn);let n=m>0&&Date.now()<m;En(e.toggleButtons.get(`sync-weather`),n?s?`已同步香港天氣 ✓`:`HK Weather Synced ✓`:s?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}if(c)for(let t of e.portalLinks){let e=s?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}let y=t.viewMode===`interior`&&t.activeAreaId===n?s?`返回室外全景`:`Exit to Exterior`:s?`進入此區 · Enter Room`:`Enter Room`;e.ctaLabelSpan.textContent!==y&&(e.ctaLabelSpan.textContent=y),e.lastCardLang=t.lang},On=null,kn=!1,An=null;if(typeof document<`u`){let e=document.getElementById(`prop-inspector-root`);e instanceof HTMLDivElement?On=e:l&&(On=document.createElement(`div`),On.id=`prop-inspector-root`,On.className=`prop-inspector-root`,On.setAttribute(`aria-live`,`polite`),l.appendChild(On),kn=!0)}let jn=(n,r)=>{let i=he[n],a=document.createElement(`div`);a.className=`prop-inspector`,a.dataset.prop=n,a.setAttribute(`role`,`region`);let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`div`);s.className=`prop-inspector__header`;let c=document.createElement(`div`);c.className=`prop-inspector__title-group`;let l=document.createElement(`span`);l.className=`prop-inspector__zone`;let u=document.createElement(`span`);u.className=`prop-inspector__title`,c.append(l,u);let d=document.createElement(`button`);d.type=`button`,d.className=`prop-inspector__close`,d.dataset.action=`close-inspector`,d.innerHTML=gc;let f=document.createElement(`span`),p=document.createElement(`kbd`);p.className=`keycap prop-inspector__esc`,p.textContent=`Esc`,d.append(f,p),d.addEventListener(`click`,()=>{Fe(null)}),s.append(c,d);let h=document.createElement(`div`);h.className=`prop-inspector__controls`;let g={propName:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},zoneBadgeEl:l,titleEl:u,closeBtn:d,closeLabelEl:f,hearthBtns:new Map,vinylMoodBtns:new Map,mirrorBtns:new Map,clockSweepBtns:new Map,clockReadoutEl:null,primaryActionBtn:null,espressoProgressTrackEl:null,espressoProgressFillEl:null,sliderInput:null,sliderPctEl:null,isDraggingSlider:!1,weatherReadoutEl:null,portalLinks:[],lastLang:null,lastHearthStage:null,lastVinylMood:null,lastMirrorMode:null,lastClockSweep:null,lastEspressoShow:null,lastEspressoReady:null,lastSliderPct:-1},_=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-btn prop-inspector__btn`,n.innerHTML=`${e}<span data-role="btn-text"></span>`,n.addEventListener(`click`,t),g.primaryActionBtn=n,n};if(n===`Prop_Fireplace`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let t of Bs){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.hearthStage=String(t),n.addEventListener(`click`,()=>Ie(t)),e.appendChild(n),g.hearthBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Vinyl_Player`){h.appendChild(_(yc,()=>t.onTriggerProp(`Prop_Vinyl_Player`)));let e=document.createElement(`div`);e.className=`telemetry-mood-chips is-visible prop-inspector__chips`,e.setAttribute(`role`,`group`);for(let t of Vs){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-chip-btn`,n.dataset.vinylMood=t,n.addEventListener(`click`,()=>Le(t)),e.appendChild(n),g.vinylMoodBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Espresso_Bar`){h.appendChild(_(Sc,()=>t.onTriggerProp(`Prop_Espresso_Bar`)));let e=document.createElement(`div`);e.className=`espresso-progress-track prop-inspector__progress`,e.setAttribute(`role`,`progressbar`),e.setAttribute(`aria-valuemin`,`0`),e.setAttribute(`aria-valuemax`,`100`);let n=document.createElement(`div`);n.className=`espresso-progress-fill`,e.appendChild(n),g.espressoProgressTrackEl=e,g.espressoProgressFillEl=n,h.appendChild(e)}else if(n===`Prop_Wellness_Mirror`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let n of Hs){let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.dataset.mirrorMode=String(n),r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wellness_Mirror`,n)),e.appendChild(r),g.mirrorBtns.set(n,r)}h.appendChild(e)}else if(n===`Prop_Wall_Clock`){let e=document.createElement(`span`);e.className=`prop-inspector__clock-readout tabular-nums`,e.textContent=tc(new Date,!0),g.clockReadoutEl=e;let n=document.createElement(`div`);n.className=`telemetry-segmented prop-inspector__segmented`,n.setAttribute(`role`,`group`);let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!0));let i=document.createElement(`button`);i.type=`button`,i.className=`telemetry-seg-btn`,i.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!1)),n.append(r,i),g.clockSweepBtns.set(`sweep`,r),g.clockSweepBtns.set(`tick`,i),h.append(e,n)}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){let e=document.createElement(`div`);e.className=`prop-inspector__slider-wrap`;let r=document.createElement(`input`);r.type=`range`,r.className=`season-slider`,r.min=`0`,r.max=`100`,r.step=`1`,r.style.flex=`1`,r.style.background=n===`Prop_Main_Dimmer`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`;let i=document.createElement(`span`);i.className=`prop-inspector__slider-pct tabular-nums`,r.addEventListener(`pointerdown`,()=>{g.isDraggingSlider=!0}),r.addEventListener(`pointerup`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`pointercancel`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`blur`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`input`,()=>{let e=qs(Number(r.value),0,100);i.textContent=`${Math.round(e)}%`,t.onSetPropValue(n,e/100)}),r.addEventListener(`change`,()=>{g.isDraggingSlider=!1;let e=qs(Number(r.value),0,100);t.onSetPropValue(n,e/100)}),g.sliderInput=r,g.sliderPctEl=i,e.append(r,i),h.appendChild(e)}else if(n===`Prop_Weather_Station`){let e=document.createElement(`span`);e.className=`prop-inspector__weather tabular-nums`,g.weatherReadoutEl=e,h.append(e,_(Ac,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),er()}))}else if(i.portals.length>0){n===`Prop_Pill_Box`?h.appendChild(_(Dc,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday))):n===`Prop_Dumbbells`&&h.appendChild(_(Oc,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged)));for(let e of i.portals){let t=wn(e);t.el.classList.add(`telemetry-portal-link--primary`,`prop-inspector__portal`),g.portalLinks.push(t),h.appendChild(t.el)}}else{let e={Prop_Front_Door:kc,Prop_Patio_Door:kc,Prop_Desk_Lamp:bc,Prop_Bedside_Lamp:bc,Prop_Garden_Lights:jc,Prop_Atrium_Pendant:xc,Prop_Terrace_Tub:Tc,Prop_String_Lights:Ec};h.appendChild(_(e[n]??jc,()=>t.onTriggerProp(n)))}return a.append(o,s,h),g.disposeSwipe=Uc({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>j,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{Fe(null)}}),Mn(g,r),g},Mn=(e,t)=>{let{propName:n}=e,i=he[n],a=Js(t),o=t.lang===`zh`,s=e.lastLang!==t.lang;if(s){let a=Fs(n,t.lang);e.zoneBadgeEl.textContent=Bc(i.areaId,t.lang,r),e.titleEl.textContent=a,e.rootEl.setAttribute(`aria-label`,`${Lc(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`)}: ${a}`),e.closeLabelEl.textContent=Lc(r,`delight.return`,t.lang,`返回`,`Return`),e.closeBtn.setAttribute(`aria-label`,o?`結束近距檢視並返回 (Esc)`:`Exit prop inspector (Esc)`),e.sheetHandleEl.title=Lc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)}if(n===`Prop_Fireplace`){if(e.lastHearthStage!==a.hearthStage||s){e.lastHearthStage=a.hearthStage;for(let[n,r]of e.hearthBtns){let e=a.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=As(n,t.lang))}}}else if(n===`Prop_Vinyl_Player`){let n=!!(t.vinylPlaying||t.audioEnabled);if(En(e.primaryActionBtn??void 0,n?o?`暫停黑膠`:`Pause Vinyl`:o?`播放黑膠`:`Play Vinyl`,n),e.lastVinylMood!==a.vinylMood||s){e.lastVinylMood=a.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=a.vinylMood===n;r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=js(n,t.lang))}}}else if(n===`Prop_Espresso_Bar`){let n=Math.round(a.espressoBrewProgress*100),i=a.espressoBrewing?`${Lc(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${n}%`:a.espressoCupReady?Lc(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Lc(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(En(e.primaryActionBtn??void 0,i,a.espressoBrewing||a.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=a.espressoBrewing||a.espressoCupReady,r=a.espressoCupReady&&!a.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==r&&(e.lastEspressoReady=r,e.espressoProgressTrackEl.classList.toggle(`is-ready`,r));let i=a.espressoBrewing?n:a.espressoCupReady?100:0,o=`${i}%`;e.espressoProgressFillEl.style.width!==o&&(e.espressoProgressFillEl.style.width=o,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(i)))}}else if(n===`Prop_Wellness_Mirror`){if(e.lastMirrorMode!==a.wellnessMirrorMode||s){e.lastMirrorMode=a.wellnessMirrorMode;for(let[n,r]of e.mirrorBtns){let e=a.wellnessMirrorMode===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Ms(n,t.lang))}}}else if(n===`Prop_Wall_Clock`){if(e.clockReadoutEl){let t=String(Math.floor(Date.now()/1e3));(t!==A||s)&&(A=t,e.clockReadoutEl.textContent=`HK ${tc(new Date,!0)}`)}let n=e.clockSweepBtns.get(`sweep`),r=e.clockSweepBtns.get(`tick`);n&&r&&(e.lastClockSweep!==a.clockSmoothSweep||s)&&(e.lastClockSweep=a.clockSmoothSweep,n.classList.toggle(`is-active`,a.clockSmoothSweep),n.classList.toggle(`is-cyan`,a.clockSmoothSweep),n.setAttribute(`aria-pressed`,a.clockSmoothSweep?`true`:`false`),r.classList.toggle(`is-active`,!a.clockSmoothSweep),r.classList.toggle(`is-amber`,!a.clockSmoothSweep),r.setAttribute(`aria-pressed`,a.clockSmoothSweep?`false`:`true`),s&&(n.textContent=Ns(!0,t.lang),r.textContent=Ns(!1,t.lang)))}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){if(e.sliderInput&&e.sliderPctEl&&!e.isDraggingSlider){let r=Math.round((n===`Prop_Main_Dimmer`?t.mainLightDimmer:t.loftBlindsOpen)*100);e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}}else if(n===`Prop_Weather_Station`){if(e.weatherReadoutEl){let n=`${o?t.weather.locationZh:t.weather.locationEn} · ${Math.round(t.weather.tempC)}°C · ${Math.round(t.weather.humidityPct)}%`;e.weatherReadoutEl.textContent!==n&&(e.weatherReadoutEl.textContent=n)}let n=m>0&&Date.now()<m;En(e.primaryActionBtn??void 0,n?o?`已同步 ✓`:`Synced ✓`:o?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}else if(i.portals.length>0){if(n===`Prop_Pill_Box`?En(e.primaryActionBtn??void 0,t.pillTakenToday?o?`今日已服藥 ✓`:`Dose Taken ✓`:o?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday):n===`Prop_Dumbbells`&&En(e.primaryActionBtn??void 0,t.workoutSessionLogged?o?`今日已訓練 ✓`:`Workout Logged ✓`:o?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged),s)for(let t of e.portalLinks){let e=o?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}}else if(e.primaryActionBtn){let r={Prop_Front_Door:t.frontDoorOpen,Prop_Patio_Door:t.patioDoorOpen,Prop_Desk_Lamp:t.deskLampOn,Prop_Bedside_Lamp:t.bedsideLampOn,Prop_Garden_Lights:t.gardenLightsOn,Prop_Atrium_Pendant:a.atriumPendantOn,Prop_Terrace_Tub:a.terraceTubOn,Prop_String_Lights:a.stringLightsOn};En(e.primaryActionBtn,Hc(n,t),!!r[n])}e.lastLang=t.lang},Nn=e=>{if(!On||typeof document>`u`)return;let t=Js(e).inspectingProp,n=t!==null;B!==n&&(B=n,document.body.classList.toggle(`has-prop-inspector`,n)),t?(re!==!0&&(re=!0,On.classList.add(`is-open`)),!An||An.propName!==t?(An&&(An.disposeSwipe(),An.rootEl.remove()),An=jn(t,e),On.appendChild(An.rootEl)):Mn(An,e)):(An&&=(An.disposeSwipe(),An.rootEl.remove(),null),re!==!1&&(re=!1,On.classList.remove(`is-open`)))},Pn=null,Fn=null,In=null,Ln=null,Rn=``,zn=0,Bn=e=>{if(!s||typeof document>`u`)return;let n=e,i=j&&(e.openCardAreaId!==null||f),a=e.portalModalProp===null&&(n.inspectingProp??null)===null&&!i?e.nearbyProp:null;if(!a){Pn&&(Pn.remove(),Pn=null,Fn=null,In=null),Ln=null,Rn=``;return}Pn||(Pn=document.createElement(`button`),Pn.type=`button`,Pn.className=`prompt-pill`,Pn.addEventListener(`pointerdown`,e=>{e.stopPropagation(),e.pointerType===`touch`&&Ln&&(zn=performance.now(),t.onTriggerProp(Ln))}),Pn.addEventListener(`click`,e=>{e.stopPropagation(),performance.now()-zn<450||Ln&&t.onTriggerProp(Ln)}),Fn=document.createElement(`span`),Fn.className=`prompt-pill__key prompt-key`,Fn.setAttribute(`aria-hidden`,`true`),In=document.createElement(`span`),In.className=`prompt-pill__text`,Pn.append(Fn,In),s.appendChild(Pn)),Ln=a;let o=Hc(a,e);Fn&&Fn.textContent!==`E`&&(Fn.textContent=`E`),In&&In.textContent!==o&&(In.textContent=o);let c=M||j?`${Lc(r,`mobile.tapToInteract`,e.lang,`輕點互動`,`Tap to interact`)} · ${o}`:`[E] ${o}`;Rn!==c&&(Rn=c,Pn.setAttribute(`aria-label`,c))},Vn=null,Hn=null,Un=null,Wn=null,Gn=null,Kn=()=>{e.getState().portalModalProp!==null&&e.setState({portalModalProp:null})},qn=e=>{if(Vn&&Gn){if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),Kn();else if(e.key===`Tab`){let t=Gn.querySelector(`.portal-modal`);if(!t)return;let n=Array.from(t.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`));if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey?a!==r&&t.contains(a)||(e.preventDefault(),i.focus()):a!==i&&t.contains(a)||(e.preventDefault(),r.focus())}}},Jn=e=>{if(!Wn||!Vn)return;let t=e.lang===`zh`;Vn===`Prop_Pill_Box`?(Wn.textContent=e.pillTakenToday?t?`今日已服藥 ✓`:`Dose Taken Today ✓`:t?`標記今日已服藥`:`Mark Dose Taken`,Wn.setAttribute(`aria-pressed`,e.pillTakenToday?`true`:`false`)):Vn===`Prop_Dumbbells`&&(Wn.textContent=e.workoutSessionLogged?t?`今日已記錄訓練 ✓`:`Workout Logged ✓`:t?`記錄今日訓練`:`Log Workout Session`,Wn.setAttribute(`aria-pressed`,e.workoutSessionLogged?`true`:`false`))},Yn=n=>{if(!c||typeof document>`u`)return;let r=n.portalModalProp;if(!r){if(Vn!==null){Vn=null,Hn=null,Wn=null,Gn=null,c.classList.remove(`is-open`),c.textContent=``,window.removeEventListener(`keydown`,qn,!0);let e=Un;Un=null,e&&e.isConnected&&e.focus()}return}if(Vn===r&&Hn===n.lang){Jn(n);return}Vn===null&&(Un=document.activeElement instanceof HTMLElement?document.activeElement:null,window.addEventListener(`keydown`,qn,!0)),Vn=r,Hn=n.lang,Wn=null;let i=he[r],a=me[i.areaId],o=n.lang===`zh`;c.textContent=``,c.classList.add(`is-open`);let s=document.createElement(`div`);s.className=`portal-modal-backdrop`,s.addEventListener(`click`,e=>{e.target===s&&Kn()}),Gn=s;let l=document.createElement(`div`);l.className=`portal-modal`,l.style.overflow=`hidden`,l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`portal-modal-title`),l.setAttribute(`aria-describedby`,`portal-modal-desc`);let u=document.createElement(`div`);u.style.maxHeight=`calc(min(86dvh, 640px) - 48px)`,u.style.overflowY=`auto`,u.style.overflowX=`hidden`,u.style.padding=`6px`,u.style.margin=`-6px`;let d=document.createElement(`header`);d.className=`portal-modal__header`;let f=document.createElement(`div`),p=document.createElement(`p`);p.className=`portal-modal__eyebrow`,p.textContent=o?`${a.labelZh} · ChillPark 應用入口`:`${a.labelEn} · ChillPark Ecosystem`;let m=document.createElement(`h2`);m.id=`portal-modal-title`,m.className=`portal-modal__title`,m.textContent=Fs(r,n.lang),f.append(p,m);let h=document.createElement(`button`);h.type=`button`,h.className=`portal-modal__close`,h.setAttribute(`aria-label`,o?`關閉視窗`:`Close portal`),h.innerHTML=mc,h.addEventListener(`click`,Kn),d.append(f,h);let g=document.createElement(`p`);g.id=`portal-modal-desc`,g.className=`portal-modal__desc`,g.textContent=r===`Prop_Study_PC`?o?`透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。`:`Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.`:r===`Prop_Pill_Box`?o?`在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。`:`Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.`:r===`Prop_Dumbbells`?o?`在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。`:`Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.`:o?i.promptZh:i.promptEn;let _=document.createElement(`div`);_.className=`portal-app-grid`;for(let e of i.portals){let t=Ks[e.id],n=document.createElement(`a`);n.className=`portal-app-card`,n.href=e.url;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.justifyContent=`space-between`,r.style.gap=`8px`;let i=document.createElement(`span`);i.className=`portal-app-card__name`,i.textContent=o?e.labelZh:e.labelEn,r.appendChild(i),r.insertAdjacentHTML(`beforeend`,hc);let a=document.createElement(`span`);a.className=`portal-app-card__meta`,a.style.lineHeight=`1.45`,a.textContent=o?t.descZh:t.descEn;let s=document.createElement(`span`);s.className=`portal-app-card__meta`,s.style.color=`var(--color-cyan-300)`,s.style.fontFamily=`var(--font-mono)`,s.textContent=o?t.badgeZh:t.badgeEn,n.append(r,a,s),_.appendChild(n)}let v=document.createElement(`div`);v.className=`portal-modal__actions`,(r===`Prop_Pill_Box`||r===`Prop_Dumbbells`)&&(Wn=document.createElement(`button`),Wn.type=`button`,Wn.className=`portal-modal__btn`,Wn.addEventListener(`click`,()=>{let n=e.getState();r===`Prop_Pill_Box`?t.onSetPropValue(`Prop_Pill_Box`,!n.pillTakenToday):t.onSetPropValue(`Prop_Dumbbells`,!n.workoutSessionLogged)}),v.appendChild(Wn),Jn(n));let y=document.createElement(`button`);y.type=`button`,y.className=`portal-modal__btn`,y.textContent=o?`留於小屋`:`Stay in Cabin`,y.addEventListener(`click`,Kn),v.appendChild(y);let b=i.portals[0];if(b){let e=document.createElement(`a`);e.className=`portal-modal__btn portal-modal__btn--primary`,e.href=b.url,e.textContent=o?`前往 ${b.labelZh}`:`Open ${b.labelEn}`,e.insertAdjacentHTML(`beforeend`,hc),v.appendChild(e)}u.append(d,g,_,v),l.appendChild(u),s.appendChild(l),c.appendChild(s),h.focus()},Xn=(e=Date.now())=>{let t=Math.floor(e/1e3);if(t===E)return;E=t;let n=Math.floor(t/60),r=n!==D||O===``,i=An!==null&&An.propName===`Prop_Wall_Clock`&&An.clockReadoutEl!==null;if(!r&&!i)return;let a=new Date(e);if(r){D=n;let e=ec(a);Tt&&k!==e&&(k=e,Tt.textContent=e);let t=tc(a);O!==t&&(O=t,X&&(X.textContent=t),Z?.studyClockBadgeEl&&(Z.studyClockBadgeEl.textContent=t))}if(i&&An?.clockReadoutEl){let e=String(t);e!==A&&(A=e,An.clockReadoutEl.textContent=`HK ${tc(a,!0)}`)}},Zn=(e,t)=>{let n=e,i=!!n.cinemaTourActive,a=e.lang===`zh`;if(Bt&&Vt&&Ht&&(S!==i||t)){S!==i&&(Vt.innerHTML=i?Pc:Nc,S=i),Bt.classList.toggle(`is-active`,i),Bt.setAttribute(`aria-pressed`,i?`true`:`false`);let t=i?Lc(r,`delight.stopTour`,e.lang,`停止巡遊`,`Stop Tour`):Lc(r,`delight.cinemaTour`,e.lang,`四季巡遊`,`Cinema Tour`),n=i?Lc(r,`delight.stopTourTooltip`,e.lang,`停止四季巡遊 (T / Esc)`,`Stop Cinema Tour (T / Esc)`):Lc(r,`delight.cinemaTourTooltip`,e.lang,`啟動四季建築巡遊 (T)`,`Start 4-Season Cinema Tour (T)`);Ht.textContent=t,Bt.setAttribute(`aria-label`,n),Bt.title=n}if(Ut&&t){let t=Lc(r,`delight.postcardTooltip`,e.lang,`擷取純淨 3D 明信片 PNG`,`Capture clean 3D postcard PNG`);Ut.setAttribute(`aria-label`,t),Ut.title=t}let o=Array.isArray(n.discoveredProps)?n.discoveredProps:[],s=o.length;if(o!==C||s!==w||e.lang!==T){C=o,w=s,T=e.lang;let t=new Set(o),n=t.size,i=`${n} / ${zs}`,c=qs(Math.round(n/zs*100),0,100);if(Gt&&(Gt.textContent=i),Kt&&(Kt.classList.toggle(`is-complete`,n>=zs),Kt.classList.toggle(`has-progress`,n>0)),Wt){let t=`${Lc(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)} ${i}`;Wt.setAttribute(`aria-label`,t),Wt.title=t}Jt&&(Jt.textContent=Lc(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)),Yt&&(Yt.textContent=i),Zt&&(Zt.style.width=`${c}%`),Xt&&(Xt.textContent=Lc(r,`delight.discoveryHint`,e.lang,`點擊任何項目即可近距檢視`,`Select any prop to inspect up close`)),Qt&&Qt.setAttribute(`aria-label`,a?`關閉探索清單`:`Close discovery list`);for(let n of Us){let i=tn.get(n);i&&(i.textContent=Bc(n,e.lang,r));let a=Gs[n],o=0;for(let n of a){let r=t.has(n);r&&(o+=1);let i=rn.get(n);i&&(i.btn.classList.toggle(`is-discovered`,r),i.nameEl.textContent=Fs(n,e.lang))}let s=nn.get(n);s&&(s.textContent=`${o}/${a.length}`)}}},Qn=(e,t,n,r)=>{switch(e){case`living`:{let e=Math.round(t.mainLightDimmer*100),r=Math.round((n.espressoBrewProgress??0)*100),i=n.hearthStage??(t.fireplaceOn?2:0),a=n.atriumPendantOn??!0?1:0,o=t.vinylPlaying||t.audioEnabled?1:0,s=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0,c=+!!n.espressoBrewing,l=+!!n.espressoCupReady;return e|i<<7|a<<9|o<<10|s<<11|c<<13|r<<14|l<<21}case`study`:return(n.clockSmoothSweep??!0?1:0)|(t.deskLampOn?2:0);case`loft`:return Math.round(t.loftBlindsOpen*100)|(t.bedsideLampOn?128:0)|(t.pillTakenToday?256:0)|(n.terraceTubOn??!0?512:0);case`wellness`:return(n.wellnessMirrorMode??1)|(t.workoutSessionLogged?4:0);case`deck`:{let e=+(m>0&&r<m);return(n.terraceTubOn??!0?1:0)|(n.stringLightsOn??!0?2:0)|(t.patioDoorOpen?4:0)|(t.gardenLightsOn?8:0)|e<<4}}},$n=(e,t,n,r)=>{switch(e){case`Prop_Fireplace`:return n.hearthStage??(t.fireplaceOn?2:0);case`Prop_Vinyl_Player`:{let e=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0;return(t.vinylPlaying||t.audioEnabled?1:0)|e<<1}case`Prop_Espresso_Bar`:return+!!n.espressoBrewing|Math.round((n.espressoBrewProgress??0)*100)<<1|(n.espressoCupReady?256:0);case`Prop_Wellness_Mirror`:return n.wellnessMirrorMode??1;case`Prop_Wall_Clock`:return n.clockSmoothSweep??!0?1:0;case`Prop_Main_Dimmer`:return Math.round(t.mainLightDimmer*100);case`Prop_Loft_Blinds`:return Math.round(t.loftBlindsOpen*100);case`Prop_Weather_Station`:return+(m>0&&r<m)|(t.weather.source===`open-meteo`?2:0);case`Prop_Pill_Box`:return+!!t.pillTakenToday;case`Prop_Dumbbells`:return+!!t.workoutSessionLogged;case`Prop_Front_Door`:return+!!t.frontDoorOpen;case`Prop_Patio_Door`:return+!!t.patioDoorOpen;case`Prop_Desk_Lamp`:return+!!t.deskLampOn;case`Prop_Bedside_Lamp`:return+!!t.bedsideLampOn;case`Prop_Garden_Lights`:return+!!t.gardenLightsOn;case`Prop_Atrium_Pendant`:return n.atriumPendantOn??!0?1:0;case`Prop_Terrace_Tub`:return n.terraceTubOn??!0?1:0;case`Prop_String_Lights`:return n.stringLightsOn??!0?1:0;case`Prop_Study_PC`:return 1}},er=()=>{if(u)return;let t=e.getState(),n=t,i=Date.now();Xn(i);let a=n.inspectingProp??null,s=!!n.cinemaTourActive,c=Array.isArray(n.discoveredProps)?n.discoveredProps:[],l=c.length,d=p?Te:Math.round(qs(t.seasonValue,0,3.99)*100),m=t.openCardAreaId,h=m?t.areas[m]:null,g=h?h.tempC:NaN,_=h?h.humidityPct:NaN,S=h?h.statusTextEn:``,C=h?h.statusTextZh:``,w=m?Qn(m,t,n,i):-1,T=a?$n(a,t,n,i):-1;if(ce&&le===t.lang&&ue===t.season&&de===t.timeOfDay&&fe===t.viewMode&&q===t.activeAreaId&&pe===m&&J===f&&ge===t.nearbyProp&&_e===t.portalModalProp&&ve===a&&ye===t.audioEnabled&&be===t.vinylPlaying&&xe===s&&Se===t.weather&&Ce===c&&we===l&&Te===d&&Ee===j&&De===M&&(m===null||Y===g&&Oe===_&&ke===S&&Ae===C&&je===w)&&(a===null||Me===T)&&(t.portalModalProp===null||Ne===t.pillTakenToday&&Pe===t.workoutSessionLogged))return;ce=!0,le=t.lang,ue=t.season,de=t.timeOfDay,fe=t.viewMode,q=t.activeAreaId,pe=m,J=f,ge=t.nearbyProp,_e=t.portalModalProp,ve=a,ye=t.audioEnabled,be=t.vinylPlaying,xe=s,Se=t.weather,Ce=c,we=l,Te=d,Ee=j,De=M,Y=g,Oe=_,ke=S,Ae=C,je=w,Me=T,Ne=t.pillTakenToday,Pe=t.workoutSessionLogged;let E=t.lang===`zh`,D=t.viewMode===`interior`,O=m!==null,k=j&&(O||a!==null||f),A=j&&(O||f);if(typeof document<`u`){let e=document.documentElement;if(te!==t.season&&(te=t.season,e.dataset.season!==t.season&&(e.dataset.season=t.season)),L!==t.timeOfDay){L=t.timeOfDay,e.dataset.time!==t.timeOfDay&&(e.dataset.time=t.timeOfDay);let n=document.getElementById(`meta-theme-color`)??document.querySelector(`meta[name="theme-color"]`);if(n){let e=t.timeOfDay===`day`?`#1a2230`:`#08090d`;n.getAttribute(`content`)!==e&&n.setAttribute(`content`,e)}}if(R!==t.lang){R=t.lang,e.dataset.lang!==t.lang&&(e.dataset.lang=t.lang);let n=E?`zh-Hant-HK`:`en`;e.lang!==n&&(e.lang=n)}z!==O&&(z=O,document.body.classList.toggle(`has-open-card`,O)),ne!==D&&(ne=D,document.body.classList.toggle(`is-interior-mode`,D)),V!==k&&(V=k,document.body.classList.toggle(`is-mobile-sheet-open`,k)),H!==A&&(H=A,Ue&&(Ue.classList.toggle(`is-open`,A),Ue.classList.toggle(`is-visible`,A),Ue.setAttribute(`aria-hidden`,A?`false`:`true`),!A&&Ue.style.opacity!==``&&(Ue.style.opacity=``)))}let N=t.lang!==y;if(t.weather!==ie||N){ie=t.weather;let e=ci(t.weather.weatherCode,t.weather.isDay),n=t.weather.iconKey??e.iconKey;if(Dt&&n!==v&&(Dt.innerHTML=ic(n),v=n),Ot){let e=`${Math.round(t.weather.tempC)}°C`;Ot.textContent!==e&&(Ot.textContent=e)}if(kt){let e=`${Math.round(t.weather.humidityPct)}%`;kt.textContent!==e&&(kt.textContent=e)}if(Et){let n=`${E?t.weather.locationZh:t.weather.locationEn} · ${E?t.weather.conditionZh??e.labelZh:t.weather.conditionEn??e.labelEn} (${t.weather.source===`open-meteo`?E?`即時`:`Live`:E?`模擬`:`Ambient`})`;Et.title!==n&&(Et.title=n)}}if(U!==j){U=j,ln&&(ln.hidden=!j);for(let[e,t]of jt)j?(delete t.dataset.viewMode,delete t.dataset.view,t.dataset.topViewMode=e):(t.dataset.viewMode=e,t.dataset.view=e,delete t.dataset.topViewMode);for(let[e,t]of un)j?(t.dataset.viewMode=e,t.dataset.view=e):(delete t.dataset.viewMode,delete t.dataset.view)}if(K!==t.viewMode||N){K=t.viewMode;for(let[e,n]of jt){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),N&&(n.textContent=zc(e,t.lang,r))}for(let[e,n]of un){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),N&&(n.textContent=zc(e,t.lang,r))}}if(Mt&&(b!==t.timeOfDay||N)){let e=t.timeOfDay===`day`;b!==t.timeOfDay&&(Mt.innerHTML=e?lc:uc,b=t.timeOfDay),Mt.classList.toggle(`is-active`,e),Mt.setAttribute(`aria-pressed`,e?`true`:`false`);let n=e?E?`切換為夜間模式`:`Switch to Night Mode`:E?`切換為日間模式`:`Switch to Day Mode`;Mt.setAttribute(`aria-label`,n),Mt.title=n}if(Nt&&(x!==t.audioEnabled||N)){x!==t.audioEnabled&&(Nt.innerHTML=t.audioEnabled?dc:fc,x=t.audioEnabled),Nt.classList.toggle(`is-active`,t.audioEnabled),Nt.setAttribute(`aria-pressed`,t.audioEnabled?`true`:`false`);let e=t.audioEnabled?E?`靜音四季氛圍音效`:`Mute Ambient Soundscape`:E?`開啟四季氛圍音效`:`Play Ambient Soundscape`;Nt.setAttribute(`aria-label`,e),Nt.title=e}if(N&&Pt&&Ft&&It){Ft.style.opacity=E?`1`:`0.45`,It.style.opacity=E?`0.45`:`1`;let e=E?`切換至英文 (EN)`:`Switch to Traditional Chinese (中)`;Pt.setAttribute(`aria-label`,e),Pt.title=e}if(N&&Lt){let e=E?`展開四季與房間控制`:`Toggle season & room controls`;Lt.setAttribute(`aria-label`,e),Lt.title=e}if(Zn(t,N),ae!==t.season||N){ae=t.season;for(let[e,n]of fn){let i=t.season===e;n.btn.classList.toggle(`is-active`,i),n.btn.setAttribute(`aria-pressed`,i?`true`:`false`),N&&(n.labelEl.textContent=Rc(e,t.lang,r))}}if(pn&&!p){let e=(d/100).toFixed(2);pn.value!==e&&(pn.value=e),N&&pn.setAttribute(`aria-label`,E?`連續四季過渡滑桿`:`Continuous 4-season transition slider`)}let P=m??t.activeAreaId,F=t.viewMode!==`interior`&&P===null,I=F?`exterior`:P;if(oe!==I||N){oe=I;for(let[e,n]of hn){let i=e===`exterior`?F:P===e;if(n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),N){let i=Bc(e,t.lang,r);n.textContent=Vc(e,t.lang,r),n.title=i,n.setAttribute(`aria-label`,i)}}}if(gn){let e=t.viewMode===`interior`;se!==e&&(se=e,gn.classList.toggle(`is-visible`,e),gn.setAttribute(`aria-hidden`,e?`false`:`true`),gn.style.pointerEvents=e?`auto`:`none`),N&&(_n&&(_n.textContent=E?`移動`:`Move`),vn&&(vn.textContent=E?`環視`:`Look`),yn&&(yn.textContent=E?`互動`:`Interact`),bn&&(bn.textContent=E?`返回`:`Exit`))}N&&(At?.setAttribute(`aria-label`,E?`視角模式`:`View Mode`),ln?.setAttribute(`aria-label`,E?`視角模式`:`View Mode`),dn?.setAttribute(`aria-label`,E?`四季切換`:`Seasons`),mn?.setAttribute(`aria-label`,E?`快速跳轉房間`:`Cabin Areas`),$t&&($t.title=Lc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)),Ge&&Ge.setAttribute(`aria-label`,Lc(r,`mobile.joystickAria`,t.lang,`移動方向搖桿`,`Movement joystick`)),qe&&(qe.textContent=Lc(r,`mobile.interiorHint`,t.lang,`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,`Left stick to move · Drag to look · Tap objects`)));let ee=O||a!==null||f||t.portalModalProp!==null,B=D&&(j||M)&&!ee;if(B||St(),We){let e=!B;W!==e&&(W=e,We.setAttribute(`aria-hidden`,e?`true`:`false`))}!D||ee?(ct(),D||(G=t.viewMode)):(G!==`interior`&&(j||M)&&lt(),G=t.viewMode),y=t.lang,o&&typeof document<`u`&&(m?!Z||Z.areaId!==m?(Z&&(Z.disposeSwipe(),Z.rootEl.remove()),Z=Tn(m,t),o.appendChild(Z.rootEl)):Dn(Z,t):Z&&=(Z.disposeSwipe(),Z.rootEl.remove(),null)),Nn(t),Bn(t),Yn(t)};typeof window<`u`&&(_=window.setInterval(()=>Xn(),15e3));let tr=e.subscribe(er);return P=!0,Xn(),er(),{update:()=>{er()},dispose:()=>{if(!u){if(u=!0,tr(),typeof window<`u`&&window.removeEventListener(`resize`,F),N){try{N.removeEventListener(`change`,I)}catch{}N=null}_!==null&&typeof window<`u`&&(window.clearInterval(_),_=null),h!==null&&typeof window<`u`&&(window.clearTimeout(h),h=null),g!==null&&typeof window<`u`&&(window.clearTimeout(g),g=null),ct(),St(),en&&=(en(),null),Z&&Z.disposeSwipe(),An&&An.disposeSwipe(),typeof document<`u`&&(document.removeEventListener(`pointerdown`,on,!0),document.removeEventListener(`visibilitychange`,wt),document.body.classList.remove(`has-open-card`,`has-prop-inspector`,`is-interior-mode`,`is-mobile-sheet-open`)),typeof window<`u`&&(window.removeEventListener(`keydown`,qn,!0),window.removeEventListener(`keydown`,sn,!0),window.removeEventListener(`blur`,Ct)),i&&(i.textContent=``),a&&(a.classList.remove(`is-open`),a.textContent=``),Ue&&=(Ue.remove(),null),We&&(We.remove(),We=null,Ge=null,Ke=null),qe&&=(qe.remove(),null),zt&&=(zt.remove(),null),Be&&(Be.remove(),Be=null,Ve=null),On&&=(On.classList.remove(`is-open`),kn?On.remove():On.textContent=``,null),gn&&=(gn.remove(),null),o&&(o.textContent=``),s&&(s.textContent=``),c&&(c.classList.remove(`is-open`),c.textContent=``),Z=null,An=null,Vn=null,Un=null}}}}function Gc(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return{hearthStage:r,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoCupReady:!!t.espressoCupReady,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:a,stringLightsOn:t.stringLightsOn??!0}}var Kc=`http://www.w3.org/2000/svg`,qc=160,Jc=150,Yc=2.3,Xc=`minimap-scoped-styles`,Zc=.02,Qc=.02;function $c(e,t){let n=Math.abs(e-t)%(Math.PI*2);return n>Math.PI&&(n=Math.PI*2-n),n}function el(e,t){let n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return+!!e.areas.living.lightOn|(e.areas.study.lightOn?2:0)|(e.areas.wellness.lightOn?4:0)|(e.areas.loft.lightOn?8:0)|(e.areas.deck.lightOn?16:0)|(e.fireplaceOn?32:0)|r<<6|(e.vinylPlaying?256:0)|(t.atriumPendantOn??!0?512:0)|(t.espressoBrewing?1024:0)|(t.espressoCupReady?2048:0)|(e.deskLampOn?4096:0)|(e.bedsideLampOn?8192:0)|(t.terraceTubOn??!0?16384:0)|a<<15|(e.gardenLightsOn?131072:0)|(t.stringLightsOn??!0?262144:0)|(e.frontDoorOpen?524288:0)|(e.patioDoorOpen?1048576:0)|(e.workoutSessionLogged?2097152:0)|(e.pillTakenToday?4194304:0)|(e.reducedMotion?8388608:0)}var tl=0,nl={living:{zh:`客廳`,en:`LIV`,posXZ:[-2.75,-1.65],fontSize:8.8},study:{zh:`書房`,en:`STD`,posXZ:[2.15,-1.35],fontSize:8.6},wellness:{zh:`訓練`,en:`WLN`,posXZ:[1.95,1.38],fontSize:8},loft:{zh:`閣樓`,en:`LOFT`,posXZ:[2.45,-1.35],fontSize:8.6},deck:{zh:`露台`,en:`DECK`,posXZ:[.4,3.65],fontSize:8.4}},rl={zh:`天台`,en:`TER`,posXZ:[-2.9,-1.75],fontSize:7.8},il=[`living`,`study`,`wellness`,`deck`],al=[`living`,`study`,`wellness`,`loft`,`deck`];function ol(e,t){let[n,r]=Se(e,t);return[sl(n*qc),sl(r*Jc)]}function sl(e){return Math.round(e*100)/100}function cl(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function ll(e){return e.map(([e,t])=>{let[n,r]=ol(e,t);return`${n},${r}`}).join(` `)}function ul(e,t){let[n,r]=ol(e[0],e[2]),[i,a]=ol(t[0],t[2]);return{x:String(Math.min(n,i)),y:String(Math.min(r,a)),width:String(sl(Math.abs(i-n))),height:String(sl(Math.abs(a-r)))}}function $(e,t){let n=document.createElementNS(Kc,e);if(t)for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n}function dl(){if(tl+=1,typeof document>`u`||document.getElementById(Xc))return;let e=document.createElement(`style`);e.id=Xc,e.textContent=`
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
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border: 1px solid rgba(45, 212, 191, 0.28);
  font-family: inherit;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.3;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background var(--duration-fast) var(--ease-glass),
    border-color var(--duration-fast) var(--ease-glass),
    color var(--duration-fast) var(--ease-glass);
}

@media (hover: hover) and (pointer: fine) {
  .minimap-level-badge:hover {
    background: rgba(45, 212, 191, 0.22);
    border-color: var(--color-cyan-400);
  }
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
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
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
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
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

@media (hover: hover) and (pointer: fine) {
  .minimap-room.is-lit:hover {
    fill: rgba(45, 212, 191, 0.18);
    stroke: var(--color-cyan-300);
  }

  .minimap-terrace:hover,
  .minimap-steps:hover {
    fill: rgba(45, 212, 191, 0.14);
    stroke: var(--color-cyan-400);
  }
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

.minimap-touch-rooms {
  display: none;
  align-items: center;
  gap: 5px;
  margin-top: 6px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x;
}

.minimap-touch-rooms::-webkit-scrollbar {
  display: none;
}

.minimap-touch-room {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  scroll-snap-align: start;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 100ms ease-out,
    background var(--duration-fast) var(--ease-glass),
    border-color var(--duration-fast) var(--ease-glass),
    color var(--duration-fast) var(--ease-glass);
}

.minimap-touch-room:active {
  transform: scale(0.96);
}

.minimap-touch-room.is-lit {
  border-color: rgba(251, 191, 36, 0.36);
  color: var(--text-primary);
}

.minimap-touch-room.is-active {
  background: rgba(45, 212, 191, 0.18);
  border-color: var(--color-cyan-400);
  color: var(--color-cyan-200);
}

@media (max-width: 767px) {
  .minimap-shell .minimap-box {
    display: none;
  }

  .minimap-shell.is-mobile-expanded .minimap-box {
    display: block;
    width: 196px;
    height: auto;
    padding: 8px;
  }

  .minimap-shell.is-mobile-expanded .minimap-svg {
    height: 148px;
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
  body.has-open-card .minimap-mobile-toggle,
  body.is-mobile-sheet-open .minimap-box,
  body.is-mobile-sheet-open .minimap-mobile-toggle {
    pointer-events: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }

  body.is-mobile-sheet-open .minimap-shell {
    opacity: 0;
    pointer-events: none;
  }
}

@media (pointer: coarse) {
  .minimap-mobile-toggle {
    min-height: 40px;
    min-width: 56px;
    padding: 0 12px;
  }

  .minimap-level-badge {
    min-height: 28px;
    padding: 2px 8px;
  }

  .minimap-level-badge::after {
    content: "";
    position: absolute;
    inset: -8px;
  }

  .minimap-collapse-btn {
    width: 28px;
    height: 28px;
    font-size: 14px;
  }
}

@media (max-width: 767px) and (pointer: coarse) {
  .minimap-shell.is-mobile-expanded .minimap-touch-rooms {
    display: flex;
  }
}

@media (max-height: 500px) and (pointer: coarse) {
  .minimap-shell.is-mobile-expanded .minimap-svg {
    height: 118px;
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
`,document.head.appendChild(e)}function fl(){tl=Math.max(0,tl-1),tl===0&&typeof document<`u`&&document.getElementById(Xc)?.remove()}function pl(e){return e===`zh`?`平面雷達`:`RADAR`}function ml(e,t){let n=me[e];return t===`zh`?`前往 ${n.labelZh}（${n.labelEn}）`:`Jump to ${n.labelEn}`}function hl(e){let t=me[e];return`${t.labelEn} · ${t.labelZh}`}function gl(e,t){return t===`zh`?e===0?`切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）`:`切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）`:e===0?`Switch floorplan level (current: GF, activate for L2 Loft)`:`Switch floorplan level (current: L2 Loft, activate for GF)`}function _l(e,t,n){let r=t===0?`GF`:`L2`;return n===`zh`?e?`收合平面雷達 (${r})`:`展開平面雷達 (${r})`:e?`Collapse cabin radar (${r})`:`Open cabin radar (${r})`}function vl(e,t){if(typeof document>`u`)return{update(){},dispose(){}};let n=document.getElementById(`minimap-root`);if(!n)return{update(){},dispose(){}};dl(),n.innerHTML=``;let r=e.getState(),i=document.createElement(`div`);i.className=`minimap-shell`,i.setAttribute(`data-level`,`0`),i.setAttribute(`data-mode`,r.viewMode),i.setAttribute(`data-reduced-motion`,String(r.reducedMotion));let a=document.createElement(`div`);a.className=`minimap-box hud-glass`,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,r.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`);let o=document.createElement(`div`);o.className=`minimap-header`;let s=document.createElement(`span`);s.className=`minimap-title`,s.textContent=pl(r.lang);let c=document.createElement(`div`);c.className=`minimap-header__actions`;let l=document.createElement(`button`);l.type=`button`,l.className=`minimap-level-badge`,l.setAttribute(`aria-pressed`,`false`);let u=document.createElement(`span`);u.className=`minimap-level-opt is-current`,u.textContent=`GF`;let d=document.createElement(`span`);d.className=`minimap-level-sep`,d.setAttribute(`aria-hidden`,`true`),d.textContent=`/`;let f=document.createElement(`span`);f.className=`minimap-level-opt`,f.textContent=`L2`,l.append(u,d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`minimap-collapse-btn`,p.textContent=`×`,c.append(l,p),o.append(s,c);let m=document.createElement(`button`);m.type=`button`,m.className=`minimap-mobile-toggle hud-glass`,m.setAttribute(`aria-expanded`,`false`);let h=$(`svg`,{viewBox:`0 0 16 16`,width:14,height:14,fill:`none`,"aria-hidden":`true`});h.append($(`circle`,{cx:8,cy:8,r:6,stroke:`currentColor`,"stroke-width":1.25,opacity:.72}),$(`circle`,{cx:8,cy:8,r:2.8,stroke:`currentColor`,"stroke-width":1,opacity:.45}),$(`path`,{d:`M8 8L12.4 4.4`,stroke:`#2dd4bf`,"stroke-width":1.4,"stroke-linecap":`round`}));let g=document.createElement(`span`);g.className=`minimap-mobile-toggle__dot`,g.setAttribute(`aria-hidden`,`true`);let _=document.createElement(`span`);_.textContent=`GF`,m.append(h,g,_);let v=$(`svg`,{class:`minimap-svg`,viewBox:`-4 -4 168 158`,preserveAspectRatio:`xMidYMid meet`,role:`img`,"aria-label":r.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`}),y=$(`defs`),b=$(`linearGradient`,{id:`minimap-fov-amber`,x1:0,y1:0,x2:0,y2:26,gradientUnits:`userSpaceOnUse`});b.append($(`stop`,{offset:`0%`,"stop-color":`#fbbf24`,"stop-opacity":.5}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":.02}));let x=$(`linearGradient`,{id:`minimap-fov-cyan`,x1:0,y1:0,x2:0,y2:24,gradientUnits:`userSpaceOnUse`});x.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":.36}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":.02}));let S=$(`radialGradient`,{id:`minimap-ember-glow`,cx:`50%`,cy:`50%`,r:`50%`});S.append($(`stop`,{offset:`0%`,"stop-color":`#fffbeb`,"stop-opacity":1}),$(`stop`,{offset:`38%`,"stop-color":`#f59e0b`,"stop-opacity":.72}),$(`stop`,{offset:`100%`,"stop-color":`#f97316`,"stop-opacity":0}));let C=$(`radialGradient`,{id:`minimap-bollard-glow`,cx:`50%`,cy:`50%`,r:`50%`});C.append($(`stop`,{offset:`0%`,"stop-color":`#fde68a`,"stop-opacity":.78}),$(`stop`,{offset:`45%`,"stop-color":`#f59e0b`,"stop-opacity":.25}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":0}));let w=$(`radialGradient`,{id:`minimap-cyan-glow`,cx:`50%`,cy:`50%`,r:`50%`});w.append($(`stop`,{offset:`0%`,"stop-color":`#5eead4`,"stop-opacity":.85}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0}));let T=$(`radialGradient`,{id:`minimap-radar-wash`,cx:`50%`,cy:`50%`,r:`54%`});T.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":1}),$(`stop`,{offset:`62%`,"stop-color":`#2dd4bf`,"stop-opacity":.34}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0})),y.append(b,x,S,C,w,T),v.appendChild(y);let E=$(`g`,{class:`minimap-site-layer`}),D=xe.minimap,O=xe.architecture;E.appendChild($(`polygon`,{class:`minimap-plinth`,points:ll(D.plinthPolygon)})),E.appendChild($(`circle`,{cx:qc/2,cy:Jc/2,r:sl(Math.max(qc,Jc)*.56),fill:`url(#minimap-radar-wash)`,opacity:.05,"pointer-events":`none`}));for(let e of[-4,0,4]){let[t]=ol(e,0);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:t,y1:0,x2:t,y2:Jc}))}for(let e of[-4,0,4]){let[,t]=ol(0,e);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:0,y1:t,x2:qc,y2:t}))}let k=$(`text`,{class:`minimap-compass`,x:qc/2,y:8});k.textContent=`N`,E.appendChild(k);for(let e of O.trees){let[t,n]=ol(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:sl(e.crownRadius*5.2)}))}for(let e of O.shrubs){let[t,n]=ol(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:sl(e.radius*5.5)}))}let A=[];for(let e of O.gardenBollards){let[t,n]=ol(e.position[0],e.position[2]),r=$(`circle`,{class:`minimap-bollard-ring`,cx:t,cy:n,r:6.2}),i=$(`circle`,{class:`minimap-bollard-dot`,cx:t,cy:n,r:1.4});E.append(r,i),A.push({ring:r,dot:i})}v.appendChild(E);let j={},M={},N=[],P=(e,n,i)=>{if(e.setAttribute(`data-area`,n),i){e.setAttribute(`tabindex`,`0`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,ml(n,r.lang));let t=$(`title`);t.textContent=hl(n),e.appendChild(t)}let a=e=>{e.stopPropagation()},o=e=>{e.stopPropagation(),X&&typeof window<`u`&&window.innerWidth<768&&(X=!1,Qt()),t(n,!0)},s=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),X&&typeof window<`u`&&window.innerWidth<768&&(X=!1,Qt()),t(n,!0))};e.addEventListener(`pointerdown`,a),e.addEventListener(`click`,o),i&&e.addEventListener(`keydown`,s),N.push(()=>{e.removeEventListener(`pointerdown`,a),e.removeEventListener(`click`,o),i&&e.removeEventListener(`keydown`,s)})},F=$(`g`,{class:`minimap-level-layer`,"data-level":`0`}),I=$(`polygon`,{class:`minimap-room`,points:ll(D.roomPolygons.deck.polygon)});P(I,`deck`,!0),j.deck=I,F.appendChild(I);let ee=$(`polygon`,{class:`minimap-steps`,points:ll(D.roomPolygons.deck.stepsPolygon)});P(ee,`deck`,!1),F.appendChild(ee);for(let e of O.floors.frontStoneSteps){if(e.id===`step_apron`)continue;let[t,n]=ol(e.box.min[0],e.box.max[2]),[r]=ol(e.box.max[0],e.box.max[2]);F.appendChild($(`line`,{x1:t,y1:n,x2:r,y2:n,stroke:`rgba(255, 255, 255, 0.16)`,"stroke-width":.65,"pointer-events":`none`}))}let te=ul(O.floors.groundCabin.box.min,O.floors.groundCabin.box.max);F.appendChild($(`rect`,{class:`minimap-footprint-bg`,...te}));let L=$(`polygon`,{class:`minimap-room`,points:ll(D.roomPolygons.living.polygon)});P(L,`living`,!0),j.living=L;let R=$(`polygon`,{class:`minimap-room`,points:ll(D.roomPolygons.study.polygon)});P(R,`study`,!0),j.study=R;let z=$(`polygon`,{class:`minimap-room`,points:ll(D.roomPolygons.wellness.polygon)});P(z,`wellness`,!0),j.wellness=z,F.append(L,R,z);for(let e of O.furnitureFootprints)e.areaId!==`loft`&&F.appendChild($(`rect`,{class:`minimap-furniture`,...ul(e.min,e.max),rx:.7}));F.appendChild($(`rect`,{class:`minimap-footprint`,...te})),F.appendChild($(`rect`,{...ul(O.chimney.hearthBaseBox.min,O.chimney.hearthBaseBox.max),fill:`rgba(30, 34, 44, 0.9)`,stroke:`rgba(255, 255, 255, 0.25)`,"stroke-width":.7,"pointer-events":`none`})),F.appendChild($(`polygon`,{class:`minimap-stair-outline`,points:ll(D.stairPolygon)}));for(let e of O.stairs.treads)if(e.leg===1){let[t,n]=ol(e.min[0],e.min[2]),[,r]=ol(e.min[0],e.max[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:t,y2:r}))}else{let[t,n]=ol(e.min[0],e.min[2]),[r]=ol(e.max[0],e.min[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:r,y2:n}))}let[B,ne]=ol(-.12,.6),[,V]=ol(-.12,-1.25);F.appendChild($(`path`,{class:`minimap-stair-arrow`,d:`M${B} ${ne} L${B} ${V} M${sl(B-2.3)} ${sl(V+2.6)} L${B} ${V} L${sl(B+2.3)} ${sl(V+2.6)}`})),F.appendChild($(`polygon`,{class:`minimap-loft-hint`,points:ll(D.roomPolygons.loft.polygon)}));let H=null,U=null;for(let e of D.doorwaySegments){if(e.floorLevel!==0)continue;let[t,n]=ol(e.start[0],e.start[1]),[r,i]=ol(e.end[0],e.end[1]);F.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i}));let a=$(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id});F.appendChild(a),e.id===`Door_Front_Entry`&&(H=a),e.id===`Door_Patio_Sliding`&&(U=a)}for(let e of il){let t=nl[e],[n,i]=ol(t.posXZ[0],t.posXZ[1]),a=$(`text`,{class:`minimap-room-code`,x:n,y:i,"font-size":t.fontSize});a.textContent=r.lang===`zh`?t.zh:t.en,M[e]=a,F.appendChild(a)}let W=$(`g`,{class:`minimap-pip-group`}),G=he.Prop_Fireplace.position,[re,ie]=ol(G[0],G[2]),K=$(`circle`,{class:`minimap-hearth-halo`,cx:re,cy:ie,r:6.5}),ae=$(`circle`,{class:`minimap-hearth-dot`,cx:re,cy:ie,r:2.1}),oe=he.Prop_Vinyl_Player.position,[se,ce]=ol(oe[0],oe[2]),le=$(`circle`,{class:`minimap-lamp-dot`,cx:se,cy:ce,r:1.5}),ue=he.Prop_Atrium_Pendant.position,[de,fe]=ol(ue[0],ue[2]),q=$(`circle`,{class:`minimap-pendant-halo`,cx:de,cy:fe,r:5.8}),pe=$(`circle`,{class:`minimap-pendant-dot`,cx:de,cy:fe,r:1.65}),me=he.Prop_Espresso_Bar.position,[J,ge]=ol(me[0],me[2]),_e=$(`circle`,{class:`minimap-espresso-halo`,cx:J,cy:ge,r:4.8}),ve=$(`circle`,{class:`minimap-espresso-dot`,cx:J,cy:ge,r:1.55}),ye=he.Prop_Study_PC.position,[be,Ce]=ol(ye[0],ye[2]),we=$(`circle`,{class:`minimap-hub-halo`,cx:be,cy:Ce,r:4.8}),Te=$(`circle`,{class:`minimap-hub-dot`,cx:be,cy:Ce,r:1.8}),Ee=he.Prop_Desk_Lamp.position,[De,Y]=ol(Ee[0],Ee[2]),Oe=$(`circle`,{class:`minimap-lamp-dot`,cx:De,cy:Y,r:1.5}),ke=he.Prop_Wall_Clock.position,[Ae,je]=ol(ke[0],ke[2]),Me=$(`circle`,{class:`minimap-clock-dot`,cx:Ae,cy:je,r:1.2}),[Ne,Pe]=ol(3.55,1.35),Fe=$(`circle`,{class:`minimap-hub-halo`,cx:Ne,cy:Pe,r:4.6}),Ie=$(`circle`,{class:`minimap-hub-dot`,cx:Ne,cy:Pe,r:1.75}),Le=he.Prop_Wellness_Mirror.position,[Re,ze]=ol(Le[0]-.55,Le[2]+.08),[Be]=ol(Le[0]+.55,Le[2]+.08),Ve=$(`line`,{class:`minimap-mirror-halo`,x1:Re,y1:ze,x2:Be,y2:ze}),He=$(`line`,{class:`minimap-mirror-bar`,x1:Re,y1:ze,x2:Be,y2:ze}),Ue=he.Prop_Weather_Station.position,[We,Ge]=ol(Ue[0],Ue[2]),Ke=$(`circle`,{class:`minimap-hub-dot`,cx:We,cy:Ge,r:1.6}),qe=[[-4.3,2.55],[-2.4,2.68],[-.4,2.72],[1.6,2.68],[3.6,2.62],[5.05,3.15],[5.15,4.35]],Je=$(`polyline`,{class:`minimap-string-arc`,points:ll(qe)}),Ye=[];for(let[e,t]of qe){let[n,r]=ol(e,t),i=$(`circle`,{class:`minimap-string-bulb`,cx:n,cy:r,r:1.15});Ye.push(i)}W.append(K,ae,le,q,pe,_e,ve,we,Te,Oe,Me,Ve,He,Fe,Ie,Ke,Je,...Ye),F.appendChild(W);let Xe=$(`g`,{class:`minimap-level-layer is-hidden`,"data-level":`1`}),Ze=$(`polygon`,{class:`minimap-terrace`,points:ll(D.roomPolygons.loft.terracePolygon)});P(Ze,`loft`,!1),Xe.appendChild(Ze),Xe.appendChild($(`rect`,{class:`minimap-furniture`,...ul(O.floors.upperRoofTerrace.planterBox.min,O.floors.upperRoofTerrace.planterBox.max)}));let Qe=$(`polygon`,{class:`minimap-room`,points:ll(D.roomPolygons.loft.polygon)});P(Qe,`loft`,!0),j.loft=Qe,Xe.appendChild(Qe);for(let e of O.furnitureFootprints)e.areaId===`loft`&&Xe.appendChild($(`rect`,{class:`minimap-furniture`,...ul(e.min,e.max),rx:.7}));Xe.appendChild($(`rect`,{...ul(O.floors.loftMezzanine.stairwellCutout.min,O.floors.loftMezzanine.stairwellCutout.max),fill:`rgba(7, 8, 11, 0.72)`,stroke:`rgba(94, 234, 212, 0.42)`,"stroke-width":.8,"stroke-dasharray":`2 1.6`,"pointer-events":`none`}));for(let e of D.doorwaySegments){if(e.floorLevel!==1)continue;let[t,n]=ol(e.start[0],e.start[1]),[r,i]=ol(e.end[0],e.end[1]);Xe.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i})),Xe.appendChild($(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id}))}let[$e,et]=ol(rl.posXZ[0],rl.posXZ[1]),tt=$(`text`,{class:`minimap-room-code`,x:$e,y:et,"font-size":rl.fontSize});tt.textContent=r.lang===`zh`?rl.zh:rl.en,Xe.appendChild(tt);let nt=nl.loft,[rt,it]=ol(nt.posXZ[0],nt.posXZ[1]),at=$(`text`,{class:`minimap-room-code`,x:rt,y:it,"font-size":nt.fontSize});at.textContent=r.lang===`zh`?nt.zh:nt.en,M.loft=at,Xe.appendChild(at);let ot=$(`g`,{class:`minimap-pip-group`}),st=he.Prop_Pill_Box.position,[ct,lt]=ol(st[0],st[2]),ut=$(`circle`,{class:`minimap-hub-halo`,cx:ct,cy:lt,r:4.8}),dt=$(`circle`,{class:`minimap-hub-dot`,cx:ct,cy:lt,r:1.8}),ft=he.Prop_Bedside_Lamp.position,[pt,mt]=ol(ft[0],ft[2]),ht=$(`circle`,{class:`minimap-lamp-dot`,cx:pt,cy:mt,r:1.6}),gt=he.Prop_Terrace_Tub.position,[_t,vt]=ol(gt[0],gt[2]),yt=$(`circle`,{class:`minimap-tub-halo`,cx:_t,cy:vt,r:7.4}),bt=$(`circle`,{class:`minimap-tub-ring`,cx:_t,cy:vt,r:3.6}),xt=$(`circle`,{class:`minimap-tub-water`,cx:_t,cy:vt,r:2.3});ot.append(ut,dt,ht,yt,bt,xt),Xe.appendChild(ot);let St=$(`g`,{class:`minimap-player-group is-overview`}),Ct=$(`path`,{class:`minimap-player-cone`,d:`M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z`}),wt=$(`circle`,{class:`minimap-player-pulse`,cx:0,cy:0,r:6}),Tt=$(`circle`,{class:`minimap-player-dot`,cx:0,cy:0,r:3.3}),Et=$(`polygon`,{class:`minimap-player-arrow`,points:`0,5.6 -2,2.4 2,2.4`});St.append(Ct,wt,Tt,Et);let Dt=document.createElement(`div`);Dt.className=`minimap-touch-rooms`,Dt.setAttribute(`role`,`group`),Dt.setAttribute(`aria-label`,r.lang===`zh`?`房間快速跳轉`:`Quick room jump`);let Ot={};for(let e of al){let n=document.createElement(`button`);n.type=`button`,n.className=`minimap-touch-room`,n.dataset.minimapRoom=e;let i=nl[e];n.textContent=r.lang===`zh`?i.zh:i.en,n.setAttribute(`aria-label`,ml(e,r.lang));let a=e=>{e.stopPropagation()},o=n=>{n.stopPropagation(),X&&(X=!1,Qt()),t(e,!0)};n.addEventListener(`pointerdown`,a),n.addEventListener(`click`,o),N.push(()=>{n.removeEventListener(`pointerdown`,a),n.removeEventListener(`click`,o)}),Ot[e]=n,Dt.appendChild(n)}v.append(F,Xe,St),a.append(o,v,Dt),i.append(a,m),n.appendChild(i);let kt=+(r.playerPos[1]>=Yc||r.activeAreaId===`loft`||r.openCardAreaId===`loft`),X=!1,At=r.playerPos[1]>=Yc,jt=r.openCardAreaId??r.activeAreaId,Mt=r.viewMode,Nt=!1,Pt=NaN,Ft=NaN,It=NaN,Lt=``,Rt=``,zt=null,Bt=null,Vt=null,Ht=null,Ut=!1,Wt=-1,Gt=null,Kt=null,qt=null,Jt=null,Yt=null,Xt=(e,t,n,r,i,a,o,s)=>{if(o){Nt=!0,Pt=e,Ft=n,It=r;let[t,i]=Se(e,n),a=`translate(${Math.round(cl(t,.02,.98)*qc*10)/10} ${Math.round(cl(i,.02,.98)*Jc*10)/10}) rotate(${Math.round(-r*180/Math.PI*10)/10})`;a!==Lt&&(Lt=a,St.setAttribute(`transform`,a))}if(s){zt=a,Bt=i;let e=+(t>=Yc),n=i!==`interior`,r=!n&&e!==a,o=`${+!!n}:${+!!r}`;o!==Rt&&(Rt=o,St.classList.toggle(`is-overview`,n),St.classList.toggle(`is-other-floor`,r))}},Zt=(e,t)=>{i.setAttribute(`data-level`,String(e)),l.setAttribute(`aria-pressed`,String(e===1)),l.setAttribute(`aria-label`,gl(e,t)),u.classList.toggle(`is-current`,e===0),f.classList.toggle(`is-current`,e===1),_.textContent=e===0?`GF`:`L2`,e===0?(F.classList.remove(`is-underlay`),Xe.classList.add(`is-hidden`),j.loft.setAttribute(`tabindex`,`-1`),j.study.setAttribute(`tabindex`,`0`)):(F.classList.add(`is-underlay`),Xe.classList.remove(`is-hidden`),j.loft.setAttribute(`tabindex`,`0`),j.study.setAttribute(`tabindex`,`-1`))},Qt=()=>{let t=e.getState(),n=t,r=t.playerPos[0],o=t.playerPos[1],c=t.playerPos[2],l=Number.isFinite(t.playerYaw)?t.playerYaw:0,u=o>=Yc,d=u!==At;d&&(At=u,kt=+!!u);let f=t.openCardAreaId??t.activeAreaId;f!==jt&&(jt=f,f===`loft`?kt=1:f!==null&&!u&&(kt=0)),t.viewMode!==Mt&&(Mt=t.viewMode,i.setAttribute(`data-mode`,t.viewMode),t.viewMode===`interior`&&(kt=u||f===`loft`?1:0)),X&&(t.openCardAreaId!==null||t.portalModalProp!==null||(n.inspectingProp??null)!==null)&&(X=!1);let h=!Nt||Math.abs(r-Pt)>=Zc||Math.abs(c-Ft)>=Zc||$c(l,It)>=Qc,g=d||kt!==zt||t.viewMode!==Bt,_=t.lang!==Vt||kt!==Ht,y=X!==qt||kt!==Jt||t.lang!==Yt,b=el(t,n),x=f,S=!Ut||b!==Wt||x!==Gt||t.portalModalProp!==Kt;if(h||g||_||y||S){if((h||g)&&Xt(r,o,c,l,t.viewMode,kt,h,g),_){Vt=t.lang,Ht=kt,s.textContent=pl(t.lang),a.setAttribute(`aria-label`,t.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`),v.setAttribute(`aria-label`,t.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`),p.setAttribute(`aria-label`,t.lang===`zh`?`收合平面雷達`:`Collapse floorplan radar`);for(let e of al){let n=nl[e],r=t.lang===`zh`?n.zh:n.en,i=ml(e,t.lang);M[e].textContent=r,j[e].setAttribute(`aria-label`,i),Ot[e].textContent=r,Ot[e].setAttribute(`aria-label`,i)}Dt.setAttribute(`aria-label`,t.lang===`zh`?`房間快速跳轉`:`Quick room jump`),tt.textContent=t.lang===`zh`?rl.zh:rl.en,Ze.setAttribute(`aria-label`,ml(`loft`,t.lang)),ee.setAttribute(`aria-label`,ml(`deck`,t.lang)),Zt(kt,t.lang)}if(y&&(qt=X,Jt=kt,Yt=t.lang,i.classList.toggle(`is-mobile-expanded`,X),m.setAttribute(`aria-expanded`,String(X)),m.setAttribute(`aria-label`,_l(X,kt,t.lang))),S){Ut=!0,Wt=b,Gt=x,Kt=t.portalModalProp;let e=Gc(t);i.setAttribute(`data-reduced-motion`,String(t.reducedMotion));for(let n of al){let r=x===n,i=t.areas[n].lightOn||n===`living`&&(e.atriumPendantOn||e.hearthStage>0)||n===`wellness`&&e.wellnessMirrorMode>0||n===`deck`&&e.stringLightsOn||n===`loft`&&e.terraceTubOn,a=j[n];a.classList.toggle(`is-active`,r),a.classList.toggle(`is-lit`,i),M[n].classList.toggle(`is-highlighted`,r||i),Ot[n].classList.toggle(`is-active`,r),Ot[n].classList.toggle(`is-lit`,i),Ot[n].setAttribute(`aria-pressed`,r?`true`:`false`)}ee.classList.toggle(`is-lit`,t.gardenLightsOn||e.stringLightsOn),Ze.classList.toggle(`is-lit`,t.areas.loft.lightOn||e.terraceTubOn),Ze.classList.toggle(`is-active`,x===`loft`),tt.classList.toggle(`is-highlighted`,x===`loft`||t.areas.loft.lightOn||e.terraceTubOn),K.classList.toggle(`is-on`,e.hearthStage===2),K.classList.toggle(`is-embers`,e.hearthStage===1),ae.classList.toggle(`is-on`,e.hearthStage===2),ae.classList.toggle(`is-embers`,e.hearthStage===1),le.classList.toggle(`is-on`,t.vinylPlaying),q.classList.toggle(`is-on`,e.atriumPendantOn),pe.classList.toggle(`is-on`,e.atriumPendantOn),_e.classList.toggle(`is-brewing`,e.espressoBrewing),_e.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),ve.classList.toggle(`is-brewing`,e.espressoBrewing),ve.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),Oe.classList.toggle(`is-on`,t.deskLampOn),we.classList.toggle(`is-boosted`,t.portalModalProp===`Prop_Study_PC`||x===`study`),Ve.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),Ve.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),He.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),He.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),Fe.classList.toggle(`is-boosted`,t.workoutSessionLogged||e.wellnessMirrorMode>0||t.portalModalProp===`Prop_Dumbbells`||x===`wellness`),ht.classList.toggle(`is-on`,t.bedsideLampOn),yt.classList.toggle(`is-on`,e.terraceTubOn),bt.classList.toggle(`is-on`,e.terraceTubOn),xt.classList.toggle(`is-on`,e.terraceTubOn),ut.classList.toggle(`is-boosted`,t.pillTakenToday||t.portalModalProp===`Prop_Pill_Box`||x===`loft`);for(let{ring:e,dot:n}of A)e.classList.toggle(`is-on`,t.gardenLightsOn),n.classList.toggle(`is-on`,t.gardenLightsOn);Je.classList.toggle(`is-on`,e.stringLightsOn);for(let t of Ye)t.classList.toggle(`is-on`,e.stringLightsOn);H?.classList.toggle(`is-open`,t.frontDoorOpen),U?.classList.toggle(`is-open`,t.patioDoorOpen)}}},$t=e=>{e.stopPropagation(),kt=+(kt===0),Ht=null,Qt()},en=e=>{e.stopPropagation()};l.addEventListener(`pointerdown`,en),l.addEventListener(`click`,$t),N.push(()=>{l.removeEventListener(`pointerdown`,en),l.removeEventListener(`click`,$t)});let tn=e=>{e.stopPropagation(),X=!X,Qt()},nn=e=>{e.stopPropagation(),X=!1,Qt()},rn=e=>{e.stopPropagation()};m.addEventListener(`pointerdown`,rn),m.addEventListener(`click`,tn),p.addEventListener(`pointerdown`,rn),p.addEventListener(`click`,nn),N.push(()=>{m.removeEventListener(`pointerdown`,rn),m.removeEventListener(`click`,tn),p.removeEventListener(`pointerdown`,rn),p.removeEventListener(`click`,nn)});let an=e.subscribe(()=>{Qt()});return Qt(),{update(){Qt()},dispose(){an();for(let e of N)e();n.innerHTML=``,fl()}}}var yl={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},bl=[`isometric`,`cutaway`,`interior`],xl=2/46,Sl=768,Cl=.05,wl=150,Tl=1,El=24,Dl=18,Ol=23,kl=1500,Al=32,jl=1e3,Ml=17.5,Nl=8e3,Pl=2,Fl=4e3,Il=45,Ll=3e3;function Rl(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function zl(e,t=typeof window<`u`?window.devicePixelRatio:1,n){let r=Number.isFinite(t)&&t>0?t:1,i=n??(e?`balanced`:`high`);return i===`low`?1:Math.max(1,Math.min(r,e?1.35:i===`high`?1.5:1.25))}function Bl(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function Vl(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Hl(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function Ul(e,t){let{preloader:n,progressBar:r,statusEl:i}=Vl(),a=Rl(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function Wl(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=Vl();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Hl(!0)}function Gl(e,t){if(typeof document>`u`)return;let n=t??Bl(),{preloader:r,fallbackCopy:i}=Vl(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=Q(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Hl(!1)}function Kl(e=!0){if(typeof document>`u`)return;let{preloader:t}=Vl(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Hl(!0)}function ql(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function Jl(e){let{store:t,mobileBreakpointPx:n=Sl,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):Ol,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},x=b(),S=x?`balanced`:`high`,C=!1,w=zl(x,void 0,S),T=!1,E=1e3/60,D=!1,O=El,k=0,A=0,j=0,M=0,N=0,P=0,F=(e=Dl)=>{E=1e3/60,D=!1,O=e,k=0,A=0,j=0,M=0},I=()=>!D||E<=0?60:1e3/E,ee=()=>D?E:1e3/60,te=()=>{s?.setPerfTier(S,x),c?.setQuality(x||S!==`high`),e.onPerfTierChange?.(S,x)},L=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=b(),i=!1;r!==x&&(x=r,x&&S===`high`?S=`balanced`:!x&&!C&&S===`balanced`&&(S=`high`),i=!0),w=zl(x,void 0,S),i&&te(),o&&(o.setPixelRatio(w),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,w)},R=(e,t,n)=>{if(d)return;let r=t&&x&&e===`high`?`balanced`:e,i=r!==S;S=r,n&&(C=!0),S!==`low`&&s?.isBypassed()&&s.setBypass(!1),w=zl(x,void 0,S),(i||!t)&&(te(),L()),F(Dl),N=Fl},z=e=>{R(e,!1,!1)},B=e=>{if(!(e>wl||e<Tl)){if(O>0)--O;else if(D?E+=(e-E)*xl:(E=e,D=!0),N>0)N=Math.max(0,N-e);else if(E>i?(k+=e,j=0):k=Math.max(0,k-e*2),E>Al?A+=e:A=Math.max(0,A-e*2),S===`high`){if(k>=kl){R(`balanced`,!0,!0);return}}else if(S===`balanced`){if(A>=jl||k>=kl){R(`low`,!0,!0);return}!x&&P<Pl&&(E<Ml?(j+=e,j>=Nl&&(P+=1,R(`high`,!0,!1))):j=0)}else{if(r&&s&&!s.isBypassed()){if(E>Il){if(M+=e,M>=Ll){s.setBypass(!0),c?.setQuality(!0),F(Dl),N=Fl;return}}else M=Math.max(0,M-e*2)}P<Pl&&(E<Ml?(j+=e,j>=Nl&&(P+=1,R(`balanced`,!0,!1))):j=0)}}},ne=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},V=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),H=e=>{if(_=null,!V())return;let t=v===null?1e3/60:Math.max(.1,e-v);v=e;let n=Math.min(t/1e3,Cl);y+=n,B(t),l?.(n,y),V()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(H))},U=()=>{V()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(H))},W=null,G=n=>{n.preventDefault(),m=!0,ne();let r=t.getState().lang;Gl(Q(`fallback.webglContextLost`,r),r),e.onContextLost?.()},re=()=>{m=!1,Kl(h),F(Dl),te(),L(),e.onContextRestored?.(),U()},ie=e=>{W!==e&&(W&&(W.removeEventListener(`webglcontextlost`,G),W.removeEventListener(`webglcontextrestored`,re)),W=e,W&&(W.addEventListener(`webglcontextlost`,G,!1),W.addEventListener(`webglcontextrestored`,re,!1),W.hasAttribute(`tabindex`)||W.setAttribute(`tabindex`,`-1`)))};ie(a);let K=()=>{typeof document<`u`&&(document.hidden?ne():(v=null,F(Dl),U()))},ae=()=>{ne()},oe=()=>{v=null,F(Dl),U()},se=()=>{d||T||(T=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{T=!1,L()}):(T=!1,L()))},ce=null;typeof ResizeObserver==`function`&&a&&(ce=new ResizeObserver(se),ce.observe(a));let le=null,ue=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{le=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==le.matches&&t.setState({reducedMotion:le.matches}),typeof le.addEventListener==`function`?le.addEventListener(`change`,ue):typeof le.addListener==`function`&&le.addListener(ue)}catch{le=null}let de=typeof document<`u`?document.getElementById(`skip-links-nav`):null,fe=de?.querySelector(`.skip-links-nav__title`)??null,q=de?.querySelector(`.skip-links-nav__list`)??null,pe=null,me=null,J=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},he=e=>{if(!de)return;let t=e??!de.classList.contains(`is-open`);de.classList.toggle(`is-open`,t),t&&de.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},ge=e=>{e.preventDefault(),de?.classList.remove(`is-open`),J()};if(q){let e=q.querySelector(`[data-skip-to-3d]`);e?me=e:typeof document<`u`&&(pe=document.createElement(`li`),me=document.createElement(`a`),me.className=`skip-links-nav__link`,me.href=`#cabin-canvas`,me.setAttribute(`data-skip-to-3d`,`true`),me.hidden=m,pe.hidden=m,pe.appendChild(me),q.insertBefore(pe,q.firstChild)),me?.addEventListener(`click`,ge)}let _e=e=>{e.key===`Escape`&&(de?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),J())},ve=e=>{if(!de)return;let t=e.relatedTarget;t&&de.contains(t)||de.classList.remove(`is-open`)};de?.addEventListener(`keydown`,_e),de?.addEventListener(`focusout`,ve);let ye=null,be=null,xe=null,Se=null,Ce=null,we=null,Te=null,Ee=null,De=()=>{if(typeof document>`u`)return;let e=t.getState(),n=document.documentElement;be!==e.season&&(be=e.season,n.dataset.season=e.season),xe!==e.timeOfDay&&(xe=e.timeOfDay,n.dataset.time=e.timeOfDay);let r=e.openCardAreaId!==null;Se!==r&&(Se=r,document.body?.classList.toggle(`has-open-card`,r));let i=a??document.getElementById(`cabin-canvas`);if(i&&(Ce!==i||we!==e.lang)&&(Ce=i,we=e.lang,i.setAttribute(`aria-label`,Q(`hud.canvasAria`,e.lang))),ye!==e.lang){if(ye=e.lang,n.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,n.dataset.lang=e.lang,de){de.setAttribute(`aria-label`,Q(`skipLinks.ariaLabel`,e.lang)),fe&&(fe.textContent=Q(`skipLinks.title`,e.lang)),me&&(me.textContent=Q(`skipLinks.skipTo3d`,e.lang));let t=de.querySelector(`a[href="/support/"]`);t&&(t.textContent=Q(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:r}=Vl();t&&t.setAttribute(`aria-label`,Q(`preloader.ariaLabel`,e.lang)),r&&!g&&!h&&(r.textContent=Q(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Te!==e.lang||Ee!==m)){let{fallbackCopy:t}=Vl();t&&(Te=e.lang,Ee=m,t.textContent=Q(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};De();let Y=t.subscribe(De),Oe=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(de?.classList.contains(`is-open`)){de.classList.remove(`is-open`),J(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&J(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):J()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||ql(n.target))return;let o=yl[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=bl[(bl.indexOf(r.viewMode)+1)%bl.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,K),typeof window<`u`&&(window.addEventListener(`pagehide`,ae),window.addEventListener(`pageshow`,oe),window.addEventListener(`resize`,se,{passive:!0}),window.visualViewport?.addEventListener(`resize`,se,{passive:!0}),window.addEventListener(`keydown`,Oe));let ke=e=>{d||(e.canvas!==void 0&&(a=e.canvas,ie(a),ce&&a&&(ce.disconnect(),ce.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),te(),L())},Ae=e=>{d||(e&&(l=e),f=!0,p=!1,L(),U())};return o&&(te(),L()),l&&e.autoStart!==!1&&Ae(),{attachRenderTargets:ke,start:Ae,stop:()=>{f=!1,p=!1,ne()},pause:()=>{p=!0,ne()},resume:()=>{d||(p=!1,F(Dl),U())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),Ul(e,t)},revealCanvas:()=>{h=!0,Wl(a)},showWebGLFallback:e=>{Gl(e,t.getState().lang)},hideWebGLFallback:()=>{Kl(h)},toggleSkipLinks:he,updateSize:L,getCurrentDpr:()=>w,getAverageFps:I,getEmaFrameMs:ee,getPerfTier:()=>S,setPerfTier:z,isMobileViewport:()=>x,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,ne(),Y(),ie(null),ce?.disconnect(),ce=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,K),typeof window<`u`&&(window.removeEventListener(`pagehide`,ae),window.removeEventListener(`pageshow`,oe),window.removeEventListener(`resize`,se),window.visualViewport?.removeEventListener(`resize`,se),window.removeEventListener(`keydown`,Oe)),le&&=(typeof le.removeEventListener==`function`?le.removeEventListener(`change`,ue):typeof le.removeListener==`function`&&le.removeListener(ue),null),de?.removeEventListener(`keydown`,_e),de?.removeEventListener(`focusout`,ve),me?.removeEventListener(`click`,ge),pe?.remove())}}}function Yl(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Xl(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function Zl(e,t){return Object.prototype.hasOwnProperty.call(ks,e)?Q(e,t):e}function Ql(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new G({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=d,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var $l=!1;async function eu(){if(typeof document>`u`||typeof window>`u`)return null;if($l)return window.__cabinApp??null;$l=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Gl(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=oi(),n=hi(t),r=Ri(),o=null,s=null,c=null,l=(e,t)=>{if(!c)return;let n=c;typeof n.setPerfTier==`function`?n.setPerfTier(e,t):typeof n.setQuality==`function`&&n.setQuality(t||e!==`high`)},u=e=>{t.setState({audioEnabled:e,vinylPlaying:e}),r.setEnabled(e)},d=e=>{o?o.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},f=e=>{t.getState().viewMode===`interior`?(o?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),o?.flyToArea(e,!1))},p=()=>{o&&(o.isCinemaTourActive()?o.stopCinemaTour():(t.setState({openCardAreaId:null}),o.startCinemaTour()),r.playSfx(`click`))},m=Jl({store:t,canvas:e,autoStart:!1,onFocusArea:f,onSetViewMode:d,onToggleAudio:u,onEscapeInspect:()=>{t.getState().inspectingProp?o?.exitPropInspect():o?.isCinemaTourActive()&&o.stopCinemaTour()},onToggleCinemaTour:p,onPerfTierChange:l,onContextRestored:()=>{let e=m.isMobileViewport(),t=m.getPerfTier();s?.setQuality(e||t!==`high`),l(t,e)}}),h;try{h=Ql(e)}catch{return n(),r.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),m.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}let g=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),_=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720));h.setPixelRatio(m.getCurrentDpr()),h.setSize(g,_,!1);let v=new a,y=new i(ve.isometric.fov,g/_,.1,150);m.setPreloaderProgress(.12,Q(`preloader.loadingModel`,t.getState().lang));let b;try{b=await $e(`/home/`,e=>{m.setPreloaderProgress(.12+Yl(e)*.68)})}catch{return n(),r.dispose(),h.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),m.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}m.setPreloaderProgress(.84,Q(`preloader.compilingShaders`,t.getState().lang));let x=null,S=null,C=null,w=null,T=null,E=null,D=!1,O=(e=!0)=>{if(D||!S)return``;y.updateMatrixWorld(!0),S.render(0);let n=h.domElement.toDataURL(`image/png`);if(r.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{v.add(b.root);let n=m.isMobileViewport();s=jt(v,h,b),c=zn(b.root,b.lightmapTexture,{isMobile:n}),x=wr({terraceTubWater:b.propAnimNodes.terraceTubWater}),v.add(x.group),S=Bt(h,v,y,{isMobile:n,initialTier:m.getPerfTier()}),l(m.getPerfTier(),n),m.attachRenderTargets({canvas:e,renderer:h,postPipeline:S,lightingRig:s,onResize:(e,t)=>{g=Math.max(1,e),_=Math.max(1,t),y.aspect=g/_,y.updateProjectionMatrix()}}),o=bo(y,e,b,t);let i=o;C=ds(y,e,b,t,{onEnterArea:e=>{i.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{r.setEnabled(e)},onTapFloor:e=>{i.moveToPoint(e)},onPlaySfx:e=>{r.playSfx(e)},onInspectProp:e=>{t.setState({openCardAreaId:null}),i.focusProp(e)}});let a=C;w=Os(t,e=>{t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),i.flyToArea(e,!1))},{t:Zl}),T=Wc(t,{onViewModeChange:d,onSelectArea:(e,n)=>{n?(i.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),i.flyToArea(e,!1))},onExitExterior:()=>{i.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{t.setSeason(e)},onSeasonSlider:e=>{t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{u(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{mi(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{a.triggerProp(e)},onSetPropValue:(e,n)=>{t.setPropValue(e,n),e===`Prop_Vinyl_Player`?r.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?r.playSfx(`mirror_touch`):e===`Prop_Fireplace`?r.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?r.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&r.playSfx(`chime`)},onInspectProp:e=>{e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),i.focusProp(e)):i.exitPropInspect(),r.playSfx(`click`)},onSetHearthStage:e=>{t.setHearthStage(e),r.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{t.setVinylMood(e),t.getState().audioEnabled||u(!0),r.playSfx(`vinyl_drop`)},onToggleCinemaTour:p,onCapturePostcard:()=>{O(!0)},onVirtualMove:(e,t)=>i.setVirtualMove(e,t)},{t:Zl}),E=vl(t,(e,n)=>{i.flyToArea(e,n),n&&t.setState({openCardAreaId:null})})}catch{return n(),E?.dispose(),T?.dispose(),w?.dispose(),C?.dispose(),o?.dispose(),x?.dispose(),c?.dispose(),s?.dispose(),S?.dispose(),r.dispose(),b.dispose(),h.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),m.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}let k=t.getState(),A=m.isMobileViewport()||m.getPerfTier()!==`high`,j=!1,M=1,N=1,P=+!!k.stringLightsOn,F=k.loftBlindsOpen,I=0,ee=!1,te=s,L=c,R=x,z=S,B=o,ne=C,V=w,H=T,U=E,W={time:0,seasonValue:k.seasonValue,dayFactor:k.dayFactor,fireplaceOn:k.fireplaceOn,hearthIntensity:k.hearthIntensity,mainLightDimmer:k.mainLightDimmer,deskLampOn:k.deskLampOn,bedsideLampOn:k.bedsideLampOn,gardenLightsOn:k.gardenLightsOn,blindsOpen:k.loftBlindsOpen,cutawayFactor:0,isMobile:A,hearthStage:k.hearthStage,atriumPendantOn:k.atriumPendantOn,espressoBrewing:k.espressoBrewing,espressoCupReady:k.espressoCupReady,terraceTubOn:k.terraceTubOn,wellnessMirrorMode:k.wellnessMirrorMode,stringLightsOn:k.stringLightsOn,vinylPlaying:k.vinylPlaying,pillTakenToday:k.pillTakenToday,weatherCode:k.weather.weatherCode,viewMode:k.viewMode,cameraDistance:14,frontDoorOpen:k.frontDoorOpen,patioDoorOpen:k.patioDoorOpen,reducedMotion:k.reducedMotion},G={time:0,seasonValue:k.seasonValue,dayFactor:k.dayFactor,interiorWarmth:M,fireplaceGlow:0,gardenGlow:N,blindsOpen:F,windStrength:k.reducedMotion?.18:1,rainIntensity:I,cutawayFactor:0,stringLightsGlow:P},re={time:0,dt:0,seasonValue:k.seasonValue,dayFactor:k.dayFactor,fireplaceOn:k.fireplaceOn,hearthIntensity:k.hearthIntensity,chimneySmokeIntensity:k.chimneySmokeIntensity,reducedMotion:k.reducedMotion,hearthStage:k.hearthStage,terraceTubOn:k.terraceTubOn,espressoBrewing:k.espressoBrewing,espressoSteamLevel:k.espressoSteamLevel,cutawayFactor:0,isInterior:k.viewMode===`interior`,isMobile:A},ie={enabled:k.audioEnabled,seasonValue:k.seasonValue,fireplaceOn:k.fireplaceOn,hearthIntensity:k.hearthIntensity,isInterior:k.viewMode===`interior`,dayFactor:k.dayFactor,vinylMood:k.vinylMood,espressoBrewing:k.espressoBrewing,terraceTubOn:k.terraceTubOn},K=(e,n,r)=>{let i=t.getState(),a=m.isMobileViewport()||m.getPerfTier()!==`high`,o=i.viewMode===`interior`,s=Xl(i.seasonValue),c=Yl(i.mainLightDimmer*.72+(i.atriumPendantOn?.16:0)+(i.deskLampOn?.1:0)+(i.bedsideLampOn?.12:0)+(i.wellnessMirrorMode>0?.05:0)),l=Yl((i.gardenLightsOn?.78:0)+(i.stringLightsOn?.22:0)),u=+!!i.stringLightsOn,d=Yl(i.loftBlindsOpen),f=s*.45;if(i.vinylMood===`rain`&&(f=Math.max(f,.78)),i.weather.weatherCode>=51&&(f=Math.max(f,.85)),f=Yl(f),!j)j=!0,M=c,N=l,P=u,F=d,I=f;else if(e>0){let t=i.reducedMotion?40:10,n=1-Math.exp(-t*e),r=i.reducedMotion?40:6.4,a=1-Math.exp(-r*e),o=i.reducedMotion?40:4.5,s=1-Math.exp(-o*e);M+=(c-M)*n,N+=(l-N)*n,P+=(u-P)*n,F+=(d-F)*a,I+=(f-I)*s}let p=i.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),h=Yl(i.hearthIntensity)*p;W.time=n,W.seasonValue=i.seasonValue,W.dayFactor=i.dayFactor,W.fireplaceOn=i.fireplaceOn,W.hearthIntensity=i.hearthIntensity,W.mainLightDimmer=i.mainLightDimmer,W.deskLampOn=i.deskLampOn,W.bedsideLampOn=i.bedsideLampOn,W.gardenLightsOn=i.gardenLightsOn,W.blindsOpen=i.loftBlindsOpen,W.cutawayFactor=r,W.isMobile=a,W.hearthStage=i.hearthStage,W.atriumPendantOn=i.atriumPendantOn,W.espressoBrewing=i.espressoBrewing,W.espressoCupReady=i.espressoCupReady,W.terraceTubOn=i.terraceTubOn,W.wellnessMirrorMode=i.wellnessMirrorMode,W.stringLightsOn=i.stringLightsOn,W.vinylPlaying=i.vinylPlaying,W.pillTakenToday=i.pillTakenToday,W.weatherCode=i.weather.weatherCode,W.viewMode=i.viewMode,W.cameraDistance=Math.hypot(y.position.x,y.position.y,y.position.z),W.frontDoorOpen=i.frontDoorOpen,W.patioDoorOpen=i.patioDoorOpen,W.reducedMotion=i.reducedMotion,te.update(W),G.time=n,G.seasonValue=i.seasonValue,G.dayFactor=i.dayFactor,G.interiorWarmth=M,G.fireplaceGlow=h,G.gardenGlow=N,G.blindsOpen=F,G.windStrength=i.reducedMotion?.18:1,G.rainIntensity=I,G.cutawayFactor=r,G.stringLightsGlow=P,L.update(G),re.time=n,re.dt=e,re.seasonValue=i.seasonValue,re.dayFactor=i.dayFactor,re.fireplaceOn=i.fireplaceOn,re.hearthIntensity=i.hearthIntensity,re.chimneySmokeIntensity=i.chimneySmokeIntensity,re.reducedMotion=i.reducedMotion,re.hearthStage=i.hearthStage,re.terraceTubOn=i.terraceTubOn,re.espressoBrewing=i.espressoBrewing,re.espressoSteamLevel=i.espressoSteamLevel,re.cutawayFactor=r,re.isInterior=o,re.isMobile=a,R.update(re)},ae=(n,i)=>{t.stepSimulation(n);let{cutawayFactor:a}=B.update(n);ne.update(n,i),K(n,i,a);let o=t.getState();ie.enabled=o.audioEnabled,ie.seasonValue=o.seasonValue,ie.fireplaceOn=o.fireplaceOn,ie.hearthIntensity=o.hearthIntensity,ie.isInterior=o.viewMode===`interior`,ie.dayFactor=o.dayFactor,ie.vinylMood=o.vinylMood,ie.espressoBrewing=o.espressoBrewing,ie.terraceTubOn=o.terraceTubOn,r.update(ie),y.updateMatrixWorld(!0),z.render(n),V.update(y,g,_),H.update(),U.update(),ee||(ee=!0,m.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),m.revealCanvas())},oe=()=>{D||(D=!0,$l=!1,m.dispose(),n(),U.dispose(),H.dispose(),V.dispose(),ne.dispose(),B.dispose(),R.dispose(),L.dispose(),te.dispose(),z.dispose(),r.dispose(),b.dispose(),h.dispose(),window.__cabinApp?.dispose===oe&&delete window.__cabinApp)};if(m.setPreloaderProgress(.88,Q(`preloader.compilingShaders`,t.getState().lang)),K(0,0,0),y.updateMatrixWorld(!0),typeof h.compileAsync==`function`)try{await h.compileAsync(v,y)}catch{h.compile(v,y)}else h.compile(v,y);if(D||(z.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),D))return null;m.setPreloaderProgress(.96,Q(`preloader.ready`,t.getState().lang));let se={store:t,navigation:B,interactions:ne,lightingRig:te,postPipeline:z,seasonMaterials:L,particles:R,camera:y,renderer:h,loadedCabin:b,scene:v,audio:r,hotspots:V,hud:H,minimap:U,lifecycle:m,getPerfTier:()=>m.getPerfTier(),capturePostcard:O,dispose:oe};return window.__cabinApp=se,m.start(ae),se}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{eu()},{once:!0}):eu());