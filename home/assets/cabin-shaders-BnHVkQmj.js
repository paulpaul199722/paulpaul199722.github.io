import{Ct as e,Et as t,Kt as n,T as r,bt as i,c as a,h as o,m as s,mr as c,qt as l,vt as u,wt as d}from"./vendor-three-core-BlQthqEZ.js";var f={canonical:`three_gltf_yup`,units:`meters`,handedness:`right`,upAxis:`+Y`,rightAxis:`+X`,frontAxis:`+Z`,originDescription:`Center of diorama plinth top surface (Y = 0.0 is yard gravel ground plane; +Z faces the front viewer).`,blenderMapping:{upAxis:`+Z`,rightAxis:`+X`,frontAxis:`-Y`,positionThreeToBlender:`[x, -z, y]`,positionBlenderToThree:`[x, z, -y]`,dimensionsThreeToBlender:`[sizeX, sizeZ, sizeY]`,boundsThreeToBlender:{x:`[minX, maxX]`,y:`[-maxZ, -minZ]`,z:`[minY, maxY]`},rotationAxisMap:{threeX:`+blenderX`,threeY:`+blenderZ`,threeZ:`-blenderY`},gltfExportFlag:`export_yup=True`}},p={wallThickness:.24,slabThickness:.24,groundFloorY:.28,groundCeilingY:3.04,loftFloorY:3.28,roofMinY:5.75,roofMaxY:6.65,plinth:{box:{min:[-8,-.95,-7.5],max:[8,0,7.5]},width:16,depth:15,thickness:.95,bevelWidth:.12,bevelSegments:3,shadowReveal:{yMin:-.2,yMax:-.16,inset:.04},baseFoot:{yMin:-.95,yMax:-.78,inset:.15},yardGravelBox:{min:[-7.85,-.02,-7.35],max:[7.85,0,7.35]}},foundation:{box:{min:[-4.4,0,-3.2],max:[4.4,.28,2.2]},baseRevealInset:.06,baseRevealHeight:.08},floors:{groundCabin:{box:{min:[-4.4,.2,-3.2],max:[4.4,.28,2.2]},topY:.28},loftMezzanine:{footprint:{min:[-1.4,3.04,-3.2],max:[4.4,3.28,.4]},stairwellCutout:{min:[-.72,3.04,-1.66],max:[.48,3.28,.4]},solidSegments:[{id:`loft_slab_north_bridge`,min:[-1.4,3.04,-3.2],max:[.48,3.28,-1.66]},{id:`loft_slab_west_ledge`,min:[-1.4,3.04,-1.66],max:[-.72,3.28,.4]},{id:`loft_slab_east_bedroom`,min:[.48,3.04,-3.2],max:[4.4,3.28,.4]}],topY:3.28},upperRoofTerrace:{box:{min:[-4.4,3.04,-3.2],max:[-1.4,3.28,-.2]},walkableBox:{min:[-4.22,3.28,-3.02],max:[-1.4,5.5,-.38]},railingHeight:1.05,planterBox:{min:[-4.24,3.28,-1.1],max:[-3.55,3.82,-.38]},topY:3.28},deckFront:{box:{min:[-4.8,.06,2.2],max:[5.6,.24,4.8]},cantileverSupportInset:.45,topY:.24},deckEast:{box:{min:[4.4,.06,-2.4],max:[5.6,.24,2.2]},topY:.24},frontStoneSteps:[{id:`step_upper`,box:{min:[-3.2,.08,4.8],max:[3.6,.16,5.5]},topY:.16,ledStripY:.14},{id:`step_lower`,box:{min:[-3,0,5.5],max:[3.8,.08,6.2]},topY:.08,ledStripY:.06},{id:`step_apron`,box:{min:[-2.6,0,6.2],max:[3.6,.015,7.15]},topY:.015,ledStripY:null}]},roof:{detachableGroup:`Roof_Detachable`,cutawayLiftY:4.8,slopePlane:{referenceZ:-3.85,soffitBaseY:5.75,slopePerMeterZ:.085294,thickness:.32,pitchDegrees:4.88,frontEaveZ:2.95,frontSoffitY:6.33,frontTopY:6.65,snowLipHeight:.08},overhangs:{front:.75,rear:.65,left:.65,right:.65},plates:[{id:`Roof_Main_LoftWing`,footprintXZ:{minX:-2.05,maxX:5.05,minZ:-3.85,maxZ:1.05},usesSlopePlane:!0},{id:`Roof_Main_LivingWing`,footprintXZ:{minX:-5.05,maxX:1.25,minZ:-.85,maxZ:2.95},usesSlopePlane:!0,chimneyCollarCutoutXZ:{minX:-4.3,maxX:-3.54,minZ:.03,maxZ:1.07}},{id:`Roof_Wellness_Canopy`,footprintXZ:{minX:.6,maxX:5.05,minZ:.4,maxZ:2.85},usesSlopePlane:!1,flatYMin:3.04,flatYMax:3.36}]},chimney:{hearthBaseBox:{min:[-4.16,.28,-.05],max:[-3.48,.56,1.05]},fireboxBox:{min:[-4.16,.56,.05],max:[-3.54,1.38,.95]},flueBox:{min:[-4.26,1.38,.07],max:[-3.58,7.25,1.03]},smokeOrigin:[-3.92,7.3,.55],collarClearance:.04},walls:[{id:`Wall_North_Exterior`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,-3.2],max:[4.4,5.81,-2.96]},note:`West segment X:[-4.4,-1.4] rises only to Y=3.28 (Roof Terrace floor) plus 1.05m terrace railing; East segment X:[-1.4,4.4] rises to sloped roof soffit Y=5.81.`,heightZones:[{minX:-4.4,maxX:-1.4,minY:.28,maxY:3.28},{minX:-1.4,maxX:4.4,minY:.28,maxY:5.81}],openings:[{id:`Win_North_Living_High`,type:`window`,min:[-3.6,1.65,-3.2],max:[-2.2,2.75,-2.96],clearWidth:1.4,clearHeight:1.1}]},{id:`Wall_West_Exterior`,kind:`exterior`,axis:`x`,box:{min:[-4.4,.28,-3.2],max:[-4.16,6.27,2.2]},heightZones:[{minZ:-3.2,maxZ:-.2,minY:.28,maxY:3.28},{minZ:-.2,maxZ:2.2,minY:.28,maxY:6.27}],openings:[{id:`Win_West_Vinyl_Bay`,type:`window`,min:[-4.4,.42,-2.6],max:[-4.16,2.88,-.45],clearWidth:2.15,clearHeight:2.46},{id:`Win_West_Living_Corner`,type:`window`,min:[-4.4,.28,1.12],max:[-4.16,6.18,2.08],clearWidth:.96,clearHeight:5.9}]},{id:`Wall_South_Living_Facade`,kind:`exterior`,axis:`z`,box:{min:[-4.4,.28,1.96],max:[.6,6.27,2.2]},openings:[{id:`Win_South_Living_Left`,type:`window`,min:[-4.16,.28,1.96],max:[-3.48,6.22,2.2],clearWidth:.68,clearHeight:5.94},{id:`Door_Front_Entry`,type:`door`,propId:`Prop_Front_Door`,min:[-3.4,.28,1.96],max:[-2.14,2.7,2.2],clearWidth:1.26,clearHeight:2.42},{id:`Win_South_Living_Transom`,type:`window`,min:[-3.4,2.78,1.96],max:[.48,6.22,2.2],clearWidth:3.88,clearHeight:3.44},{id:`Win_South_Living_StairBay`,type:`window`,min:[-2.04,.28,1.96],max:[.48,2.7,2.2],clearWidth:2.52,clearHeight:2.42}]},{id:`Wall_South_Wellness_Facade`,kind:`exterior`,axis:`z`,box:{min:[.6,.28,1.96],max:[4.4,3.04,2.2]},openings:[{id:`Door_Patio_Sliding`,type:`sliding_door`,propId:`Prop_Patio_Door`,min:[1,.28,1.96],max:[3.7,2.7,2.2],clearWidth:1.3,clearHeight:2.42,frameWidth:2.7}]},{id:`Wall_East_Exterior`,kind:`exterior`,axis:`x`,box:{min:[4.16,.28,-3.2],max:[4.4,6.11,2.2]},heightZones:[{minZ:-3.2,maxZ:.4,minY:.28,maxY:6.11},{minZ:.4,maxZ:2.2,minY:.28,maxY:3.04}],openings:[{id:`Win_East_Study_Picture`,type:`window`,min:[4.16,.95,-2.5],max:[4.4,2.78,-.2],clearWidth:2.3,clearHeight:1.83},{id:`Win_East_Wellness_Glass`,type:`window`,min:[4.16,.28,.55],max:[4.4,2.94,1.96],clearWidth:1.41,clearHeight:2.66},{id:`Win_East_Loft_Panoramic`,type:`window`,min:[4.16,3.28,-2.6],max:[4.4,5.88,.16],clearWidth:2.76,clearHeight:2.6}]},{id:`Wall_Interior_Spine_Ground`,kind:`interior`,axis:`x`,box:{min:[.48,.28,-3.2],max:[.72,3.04,2.2]},openings:[{id:`Portal_Living_Study`,type:`portal`,min:[.48,.28,-2.9],max:[.72,2.73,-1.6],clearWidth:1.3,clearHeight:2.45}]},{id:`Wall_Interior_Study_Wellness`,kind:`interior`,axis:`z`,box:{min:[.72,.28,.28],max:[4.16,3.04,.52]},openings:[{id:`Portal_Study_Wellness`,type:`portal`,min:[.95,.28,.28],max:[2.35,2.73,.52],clearWidth:1.4,clearHeight:2.45}]},{id:`Wall_Loft_South_Panoramic`,kind:`exterior`,axis:`z`,box:{min:[.48,3.28,.16],max:[4.4,6.11,.4]},openings:[{id:`Win_Loft_South_Panoramic`,type:`window`,propId:`Prop_Loft_Blinds`,min:[.64,3.34,.16],max:[4.16,5.9,.4],clearWidth:3.52,clearHeight:2.56}]},{id:`Wall_Loft_West_Terrace`,kind:`exterior`,axis:`x`,box:{min:[-1.4,3.28,-3.2],max:[-1.16,6.08,-.2]},openings:[{id:`Portal_Loft_RoofTerrace`,type:`portal`,min:[-1.4,3.28,-2.9],max:[-1.16,5.53,-1.66],clearWidth:1.24,clearHeight:2.25},{id:`Win_Loft_West_Terrace_Fixed`,type:`window`,min:[-1.4,3.45,-1.52],max:[-1.16,5.6,-.34],clearWidth:1.18,clearHeight:2.15}]},{id:`Wall_Atrium_North_Clerestory`,kind:`exterior`,axis:`z`,box:{min:[-4.4,3.28,-.2],max:[-1.4,6.06,.04]},openings:[{id:`Win_Atrium_Terrace_Clerestory`,type:`window`,min:[-4.16,3.36,-.2],max:[-1.52,5.9,.04],clearWidth:2.64,clearHeight:2.54}]}],glassMullions:{frameWidth:.055,frameDepth:.09,glassThickness:.024,verticalSpacingMax:1.35,transomYGround:2.74,mezzanineBalustrade:{height:1.05,yMin:3.28,yMax:4.33,glassThickness:.02,segments:[{id:`Balustrade_Overlook_South`,start:[-1.4,3.28,.36],end:[-.72,3.28,.36]},{id:`Balustrade_Stairwell_West`,start:[-.72,3.28,.36],end:[-.72,3.28,-1.66]},{id:`Balustrade_Stairwell_East`,start:[.48,3.28,.36],end:[.48,3.28,-1.66]}]}},stairs:{id:`Stairs_Ground_To_Loft`,style:`floating_dark_timber_l_turn`,width:1.2,totalRise:3,riserCount:16,riserHeight:.1875,treadThickness:.055,leg1:{direction:`+X`,treadCount:4,going:.25,slopeDegrees:36.87,zMin:.74,zMax:1.94,xStart:-1.72,xEnd:-.72,yStart:.28,yEnd:1.2175,rampCollider:{startBottom:[-1.97,.28,1.34],endTop:[-.72,1.2175,1.34],width:1.2}},midLanding:{box:{min:[-.72,1.1375,.74],max:[.48,1.2175,1.94]},topY:1.2175},leg2:{direction:`-Z`,treadCount:10,going:.24,slopeDegrees:38,xMin:-.72,xMax:.48,zStart:.74,zEnd:-1.66,yStart:1.2175,yEnd:3.28,rampCollider:{startBottom:[-.12,1.2175,.98],endTop:[-.12,3.28,-1.66],width:1.2}},treads:[{index:1,leg:1,min:[-1.72,.4125,.74],max:[-1.47,.4675,1.94]},{index:2,leg:1,min:[-1.47,.6,.74],max:[-1.22,.655,1.94]},{index:3,leg:1,min:[-1.22,.7875,.74],max:[-.97,.8425,1.94]},{index:4,leg:1,min:[-.97,.975,.74],max:[-.72,1.03,1.94]},{index:5,leg:2,min:[-.72,1.35,.5],max:[.48,1.405,.74]},{index:6,leg:2,min:[-.72,1.5375,.26],max:[.48,1.5925,.5]},{index:7,leg:2,min:[-.72,1.725,.02],max:[.48,1.78,.26]},{index:8,leg:2,min:[-.72,1.9125,-.22],max:[.48,1.9675,.02]},{index:9,leg:2,min:[-.72,2.1,-.46],max:[.48,2.155,-.22]},{index:10,leg:2,min:[-.72,2.2875,-.7],max:[.48,2.3425,-.46]},{index:11,leg:2,min:[-.72,2.475,-.94],max:[.48,2.53,-.7]},{index:12,leg:2,min:[-.72,2.6625,-1.18],max:[.48,2.7175,-.94]},{index:13,leg:2,min:[-.72,2.85,-1.42],max:[.48,2.905,-1.18]},{index:14,leg:2,min:[-.72,3.0375,-1.66],max:[.48,3.0925,-1.42]}],minClearHeadroom:2.54},furnitureFootprints:[{id:`Furn_Living_Rug`,areaId:`living`,walkable:!0,min:[-3.3,.28,-1.3],max:[-1.2,.295,.55]},{id:`Furn_Living_Sofa_Main`,areaId:`living`,walkable:!1,min:[-3.35,.28,-1.4],max:[-1.45,1.04,-.6]},{id:`Furn_Living_Sofa_Chaise`,areaId:`living`,walkable:!1,min:[-1.8,.28,-.6],max:[-1.05,1.04,0]},{id:`Furn_Living_CoffeeTable`,areaId:`living`,walkable:!1,min:[-2.85,.28,-.55],max:[-2.15,.68,.15]},{id:`Furn_Living_VinylConsole`,areaId:`living`,walkable:!1,min:[-3.65,.28,-2.92],max:[-2.45,1.06,-2.42]},{id:`Furn_Living_EspressoBar`,areaId:`living`,walkable:!1,min:[-2,.28,-2.94],max:[-1.24,1.06,-2.44]},{id:`Furn_Living_Houseplant_Tall`,areaId:`living`,walkable:!1,min:[-1.13,.28,-2.87],max:[-.71,1.32,-2.45]},{id:`Furn_Study_Desk`,areaId:`study`,walkable:!1,min:[3.26,.28,-2.4],max:[4.1,1.03,-.4]},{id:`Furn_Study_Chair`,areaId:`study`,walkable:!1,min:[2.56,.28,-1.72],max:[3.12,1.2,-1.08]},{id:`Furn_Study_Bookshelf`,areaId:`study`,walkable:!1,min:[1.7,.28,-2.94],max:[3.1,2.48,-2.56]},{id:`Furn_Wellness_Mat`,areaId:`wellness`,walkable:!0,min:[2.35,.28,.72],max:[3.95,.3,1.78]},{id:`Furn_Wellness_Bench`,areaId:`wellness`,walkable:!1,min:[2.85,.28,1.32],max:[3.78,.72,1.66]},{id:`Furn_Wellness_DumbbellRack`,areaId:`wellness`,walkable:!1,min:[2.55,.28,.54],max:[3.55,1.1,.88]},{id:`Furn_Loft_Bed`,areaId:`loft`,walkable:!1,min:[1.55,3.28,-2.92],max:[3.25,3.84,-.88]},{id:`Furn_Loft_Nightstand_West`,areaId:`loft`,walkable:!1,min:[1.06,3.28,-2.94],max:[1.48,3.78,-2.56]},{id:`Furn_Loft_Nightstand_East`,areaId:`loft`,walkable:!1,min:[3.44,3.28,-2.94],max:[3.94,3.78,-2.56]},{id:`Furn_Loft_LedgeConsole`,areaId:`loft`,walkable:!1,min:[-1.36,3.28,-1.62],max:[-.76,3.92,.32]},{id:`Furn_Terrace_Tub`,areaId:`loft`,walkable:!1,min:[-3.96,3.28,-2.74],max:[-2.92,3.92,-1.7]},{id:`Furn_Terrace_LoungeChair`,areaId:`loft`,walkable:!1,min:[-2.57,3.28,-1.37],max:[-1.67,4.08,-.47]},{id:`Furn_Terrace_SideTable`,areaId:`loft`,walkable:!1,min:[-3.01,3.28,-.87],max:[-2.63,3.72,-.49]}],soffitDownlights:[{id:`Soffit_Main_01`,position:[-4.2,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_02`,position:[-2.6,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.45},{id:`Soffit_Main_03`,position:[-1,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Main_04`,position:[.55,6.29,2.62],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.35},{id:`Soffit_Loft_01`,position:[2,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Loft_02`,position:[3.7,6.13,.78],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.25},{id:`Soffit_Wellness_Front_01`,position:[1.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_Front_02`,position:[3.6,3.04,2.55],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.3},{id:`Soffit_Wellness_East_01`,position:[4.75,3.04,.95],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2},{id:`Soffit_Wellness_East_02`,position:[4.75,3.04,2.05],group:`Roof_Detachable`,colorHex:`#ffb463`,intensity:1.2}],gardenBollards:[{id:`Bollard_01`,position:[-4.4,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_02`,position:[-1.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_03`,position:[2.2,0,6.45],height:.62,radius:.07,lampY:.54},{id:`Bollard_04`,position:[4.65,0,5.35],height:.62,radius:.07,lampY:.54},{id:`Bollard_05`,position:[6.25,0,2.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_06`,position:[6.25,0,-.8],height:.62,radius:.07,lampY:.54},{id:`Bollard_07`,position:[-5.55,0,2.2],height:.62,radius:.07,lampY:.54},{id:`Bollard_08`,position:[-5.55,0,-2.4],height:.62,radius:.07,lampY:.54}],trees:[{id:`Tree_Pine_NW_Tall`,species:`pine`,position:[-6.35,0,-5.2],height:6.8,trunkRadius:.22,crownRadius:1.55},{id:`Tree_Pine_N_Tall`,species:`pine`,position:[-2.8,0,-5.85],height:7.2,trunkRadius:.24,crownRadius:1.65},{id:`Tree_Birch_NE_Mid`,species:`birch`,position:[2.4,0,-5.6],height:5.4,trunkRadius:.16,crownRadius:1.45},{id:`Tree_Pine_NE_Corner`,species:`pine`,position:[6.1,0,-5.15],height:6.4,trunkRadius:.21,crownRadius:1.5},{id:`Tree_Maple_E_Accent`,species:`maple`,position:[6.45,0,-2.1],height:4.1,trunkRadius:.15,crownRadius:1.35},{id:`Tree_Birch_W_Mid`,species:`birch`,position:[-6.5,0,-.8],height:5.2,trunkRadius:.16,crownRadius:1.4},{id:`Tree_Maple_SW_Low`,species:`maple`,position:[-6.25,0,3.6],height:3.6,trunkRadius:.14,crownRadius:1.25}],shrubs:[{id:`Shrub_SW_Steps`,position:[-4.95,0,5.1],radius:.72,height:.55},{id:`Shrub_SE_Deck`,position:[5.15,0,4.9],radius:.65,height:.48},{id:`Shrub_E_Border`,position:[6.45,0,1.35],radius:.62,height:.45},{id:`Shrub_E_South`,position:[6.55,0,4.25],radius:.55,height:.38},{id:`Shrub_W_Hearth`,position:[-5.5,0,.75],radius:.68,height:.58},{id:`Shrub_NW_Back`,position:[-4.9,0,-4.6],radius:.85,height:.72},{id:`Shrub_N_Center`,position:[0,0,-4.95],radius:.8,height:.65},{id:`Shrub_NE_Back`,position:[4.55,0,-4.75],radius:.76,height:.62}]},m=[{id:`living`,labelEn:`Living & Hearth`,labelZh:`客廳壁爐`,floorLevel:0,box3:{min:[-4.4,.28,-3.2],max:[.6,5.95,2.2]},hotspotAnchor:[-2.2,2.35,1.65],cutawayAnchor:[-2.35,1.45,.15],cameraPos:[-.8,4.6,8.6],cameraTarget:[-2.2,1.65,.2],optimalTempC:[20,24],optimalHumidityPct:[45,60],defaultTempC:22,defaultHumidityPct:52},{id:`study`,labelEn:`Study & Workbench`,labelZh:`書房工作站`,floorLevel:0,box3:{min:[.6,.28,-3.2],max:[4.4,3.04,.4]},hotspotAnchor:[4.35,1.95,-1.35],cutawayAnchor:[2.85,1.55,-1.4],cameraPos:[10.4,3.8,-1.1],cameraTarget:[2.8,1.45,-1.4],optimalTempC:[20,23],optimalHumidityPct:[40,55],defaultTempC:21,defaultHumidityPct:48},{id:`wellness`,labelEn:`Wellness & Gear Corner`,labelZh:`訓練角落`,floorLevel:0,box3:{min:[.6,.28,.4],max:[4.4,3.04,2.2]},hotspotAnchor:[3.05,1.75,2.05],cutawayAnchor:[2.75,1.25,1.2],cameraPos:[7.8,3.9,7.6],cameraTarget:[2.6,1.25,1.2],optimalTempC:[18,22],optimalHumidityPct:[40,55],defaultTempC:19,defaultHumidityPct:46},{id:`loft`,labelEn:`Loft Bedroom`,labelZh:`閣樓睡房`,floorLevel:1,box3:{min:[-4.4,3.28,-3.2],max:[4.4,5.95,.4]},hotspotAnchor:[2.45,4.65,.35],cutawayAnchor:[2.35,4.35,-1.55],cameraPos:[8.8,7.8,7.4],cameraTarget:[1.8,4.15,-1.35],optimalTempC:[18,21],optimalHumidityPct:[45,60],defaultTempC:20,defaultHumidityPct:54},{id:`deck`,labelEn:`Deck & Garden`,labelZh:`戶外露台庭園`,floorLevel:0,box3:{min:[-7.8,0,-7.3],max:[7.8,3.2,7.3]},hotspotAnchor:[.4,1.15,4.55],cutawayAnchor:[.4,1.05,4.2],cameraPos:[7.2,4.2,11.8],cameraTarget:[.2,.85,3.8],optimalTempC:[18,26],optimalHumidityPct:[45,70],defaultTempC:23,defaultHumidityPct:62}],h={living:m[0],study:m[1],wellness:m[2],loft:m[3],deck:m[4]},g=[{nodeName:`Prop_Front_Door`,areaId:`deck`,position:[-2.77,1.49,2.08],interactionRadius:2.2,actionType:`toggle_door`,labelEn:`Front Entry Door`,labelZh:`正門玄關木門`,promptEn:`Open / Close Front Door`,promptZh:`開關正門`,animation:{kind:`rotate`,pivot:[-3.38,.28,2.08],axis:`y`,range:[0,1.658],durationMs:650},portals:[],inspectPose:{inspectCameraPos:[-2.35,1.65,4.45],inspectCameraTarget:[-2.77,1.48,2.08],fov:44}},{nodeName:`Prop_Patio_Door`,areaId:`deck`,position:[1.675,1.49,2.08],interactionRadius:2.4,actionType:`toggle_slide`,labelEn:`Sliding Patio Glass Door`,labelZh:`露台落地玻璃趟門`,promptEn:`Slide Patio Door`,promptZh:`拉開／關上露台玻璃門`,animation:{kind:`translate`,pivot:[1,.28,2.08],axis:`x`,range:[0,1.3],durationMs:700},portals:[],inspectPose:{inspectCameraPos:[2.25,1.68,4.55],inspectCameraTarget:[1.85,1.45,2.08],fov:46}},{nodeName:`Prop_Fireplace`,areaId:`living`,position:[-3.72,.95,.5],interactionRadius:2.4,actionType:`toggle_fireplace`,labelEn:`Basalt Hearth Fireplace`,labelZh:`玄武岩壁爐`,promptEn:`Ignite / Dampen Fireplace`,promptZh:`點燃／熄滅壁爐`,animation:{kind:`emissive_and_particles`,pivot:[-3.82,.72,.5],axis:`y`,range:[0,1],durationMs:900},portals:[],inspectPose:{inspectCameraPos:[-1.92,1.35,.62],inspectCameraTarget:[-3.68,1.08,.5],fov:44}},{nodeName:`Prop_Main_Dimmer`,areaId:`living`,position:[.46,1.38,-1.52],interactionRadius:2,actionType:`cycle_dimmer`,labelEn:`Main Lighting Dimmer`,labelZh:`主燈調光掣`,promptEn:`Cycle Warm Lighting Mood`,promptZh:`切換室內暖光氣氛`,animation:{kind:`rotate`,pivot:[.46,1.38,-1.52],axis:`x`,range:[0,4.712],durationMs:320},portals:[],inspectPose:{inspectCameraPos:[-.48,1.42,-1.48],inspectCameraTarget:[.46,1.38,-1.52],fov:40}},{nodeName:`Prop_Vinyl_Player`,areaId:`living`,position:[-3.05,1.08,-2.67],interactionRadius:2.1,actionType:`toggle_audio`,labelEn:`Vinyl Soundscape Turntable`,labelZh:`黑膠唱盤音效`,promptEn:`Play / Pause Cabin Soundscape`,promptZh:`播放／暫停四季氛圍音樂`,animation:{kind:`continuous_spin`,pivot:[-3.05,1.09,-2.67],axis:`y`,range:[0,3.49],durationMs:1800},portals:[],inspectPose:{inspectCameraPos:[-2.78,1.56,-1.68],inspectCameraTarget:[-3.05,1.12,-2.67],fov:40}},{nodeName:`Prop_Study_PC`,areaId:`study`,position:[3.82,1.38,-1.4],interactionRadius:2.3,actionType:`open_portal`,labelEn:`Dual-Monitor Workstation`,labelZh:`雙螢幕工作站`,promptEn:`Open ChillPark / 1TakePass`,promptZh:`開啟 ChillPark ／ 1TakePass`,animation:{kind:`emissive_toggle`,pivot:[3.82,1.38,-1.4],axis:`y`,range:[.4,1.4],durationMs:450},portals:[{id:`chillpark`,labelEn:`ChillPark`,labelZh:`ChillPark 主頁`,url:`/`},{id:`onetake`,labelEn:`1TakePass`,labelZh:`1TakePass 學車筆試`,url:`/1takepass/`}],inspectPose:{inspectCameraPos:[2.18,1.56,-1.32],inspectCameraTarget:[3.82,1.36,-1.4],fov:42}},{nodeName:`Prop_Desk_Lamp`,areaId:`study`,position:[3.78,1.48,-2.18],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Architect Task Lamp`,labelZh:`建築師書檯燈`,promptEn:`Toggle Desk Lamp`,promptZh:`開關書檯燈`,animation:{kind:`emissive_toggle`,pivot:[3.78,1.48,-2.18],axis:`y`,range:[0,1],durationMs:300},portals:[],inspectPose:{inspectCameraPos:[2.45,1.62,-1.65],inspectCameraTarget:[3.78,1.44,-2.18],fov:40}},{nodeName:`Prop_Loft_Blinds`,areaId:`loft`,position:[2.38,4.6,.12],interactionRadius:2.6,actionType:`toggle_blinds`,labelEn:`Motorized Cedar Blinds`,labelZh:`電動雪松木百葉簾`,promptEn:`Open / Close Loft Blinds`,promptZh:`開合閣樓木百葉簾`,animation:{kind:`rotate_slats`,pivot:[2.38,5.72,.12],axis:`x`,range:[0,1.431],durationMs:850},portals:[],inspectPose:{inspectCameraPos:[2.38,4.55,-1.95],inspectCameraTarget:[2.38,4.6,.12],fov:48}},{nodeName:`Prop_Bedside_Lamp`,areaId:`loft`,position:[3.68,3.98,-2.66],interactionRadius:2.2,actionType:`toggle_light`,labelEn:`Warm Globe Bedside Lamp`,labelZh:`暖光球形床頭燈`,promptEn:`Toggle Bedside Lamp`,promptZh:`開關床頭燈`,animation:{kind:`emissive_toggle`,pivot:[3.68,3.98,-2.66],axis:`y`,range:[0,1],durationMs:350},portals:[],inspectPose:{inspectCameraPos:[3.35,4.28,-1.52],inspectCameraTarget:[3.68,3.96,-2.66],fov:40}},{nodeName:`Prop_Pill_Box`,areaId:`loft`,position:[1.26,3.84,-2.68],interactionRadius:2.1,actionType:`open_portal`,labelEn:`Smart Pill Organizer`,labelZh:`智能食藥盒`,promptEn:`Open PillsReminder`,promptZh:`開啟食藥提醒`,animation:{kind:`rotate`,pivot:[1.26,3.84,-2.76],axis:`x`,range:[0,-1.396],durationMs:420},portals:[{id:`pillsreminder`,labelEn:`PillsReminder`,labelZh:`食藥提醒`,url:`/pillsreminder/`}],inspectPose:{inspectCameraPos:[1.12,4.24,-1.78],inspectCameraTarget:[1.26,3.84,-2.68],fov:38}},{nodeName:`Prop_Dumbbells`,areaId:`wellness`,position:[3.05,.72,.71],interactionRadius:2.2,actionType:`open_portal`,labelEn:`Steel Dumbbell Rack`,labelZh:`啞鈴訓練架`,promptEn:`Open Workout Tracker`,promptZh:`開啟健身訓練`,animation:{kind:`translate`,pivot:[3.05,.72,.71],axis:`y`,range:[0,.08],durationMs:380},portals:[{id:`workout`,labelEn:`Workout`,labelZh:`健身訓練`,url:`/workout/`}],inspectPose:{inspectCameraPos:[2.25,1.38,1.72],inspectCameraTarget:[3.05,.76,.71],fov:42}},{nodeName:`Prop_Garden_Lights`,areaId:`deck`,position:[4.65,.45,5.35],interactionRadius:2.4,actionType:`toggle_garden_lights`,labelEn:`Garden Bollard Uplights`,labelZh:`庭園矮柱燈光`,promptEn:`Toggle Garden Uplights`,promptZh:`開關庭園矮柱燈`,animation:{kind:`emissive_toggle`,pivot:[4.65,.54,5.35],axis:`y`,range:[0,1],durationMs:500},portals:[],inspectPose:{inspectCameraPos:[3.35,1.25,6.95],inspectCameraTarget:[4.65,.52,5.35],fov:44}},{nodeName:`Prop_Weather_Station`,areaId:`deck`,position:[-4.55,1.35,4.55],interactionRadius:2.4,actionType:`inspect_weather`,labelEn:`Nordic Weather Station`,labelZh:`戶外氣象站`,promptEn:`Inspect Live HK Weather & Seasons`,promptZh:`查看香港即時天氣與四季`,animation:{kind:`continuous_spin`,pivot:[-4.55,1.52,4.55],axis:`y`,range:[0,2.5],durationMs:2e3},portals:[],inspectPose:{inspectCameraPos:[-2.95,1.65,5.85],inspectCameraTarget:[-4.55,1.42,4.55],fov:40}},{nodeName:`Prop_Atrium_Pendant`,areaId:`living`,position:[-2.35,3.45,.65],interactionRadius:2.6,actionType:`toggle_pendant`,labelEn:`Atrium Brass Pendant`,labelZh:`中庭黃銅吊燈`,promptEn:`Toggle Atrium Pendant`,promptZh:`開關中庭黃銅吊燈`,animation:{kind:`emissive_and_sway`,pivot:[-2.35,3.45,.65],axis:`z`,range:[-.035,.035],durationMs:1200},portals:[],inspectPose:{inspectCameraPos:[-3.45,2.65,1.72],inspectCameraTarget:[-2.35,3.48,.65],fov:44}},{nodeName:`Prop_Espresso_Bar`,areaId:`living`,position:[-1.62,1.24,-2.69],interactionRadius:2.3,actionType:`brew_espresso`,labelEn:`Walnut Espresso Bar`,labelZh:`胡桃木意式咖啡吧`,promptEn:`Brew Nordic Espresso`,promptZh:`沖煮一杯意式濃縮咖啡`,animation:{kind:`emissive_and_particles`,pivot:[-1.62,1.06,-2.69],axis:`y`,range:[0,1],durationMs:3500},portals:[],inspectPose:{inspectCameraPos:[-1.38,1.54,-1.62],inspectCameraTarget:[-1.62,1.26,-2.68],fov:38}},{nodeName:`Prop_Wall_Clock`,areaId:`study`,position:[.745,1.88,-.68],interactionRadius:2.3,actionType:`inspect_clock`,labelEn:`Architectural Brass Wall Clock`,labelZh:`黃銅極簡掛鐘`,promptEn:`Inspect Live HK Time / Toggle Sweep`,promptZh:`查看香港實時時間／切換秒針模式`,animation:{kind:`clock_hands`,pivot:[.745,1.88,-.68],axis:`x`,range:[0,6.283],durationMs:1e3},portals:[],inspectPose:{inspectCameraPos:[2.05,1.88,-.68],inspectCameraTarget:[.745,1.88,-.68],fov:36}},{nodeName:`Prop_Terrace_Tub`,areaId:`loft`,position:[-3.44,3.72,-2.22],interactionRadius:2.6,actionType:`toggle_soaking_tub`,labelEn:`Hinoki Cedar Soaking Tub`,labelZh:`檜木露天風呂木桶`,promptEn:`Toggle Soaking Tub Steam & Glow`,promptZh:`開關檜木風呂暖光與蒸氣`,animation:{kind:`emissive_and_particles`,pivot:[-3.44,3.28,-2.22],axis:`y`,range:[0,1],durationMs:800},portals:[],inspectPose:{inspectCameraPos:[-1.88,4.78,-2.05],inspectCameraTarget:[-3.44,3.76,-2.22],fov:44}},{nodeName:`Prop_Wellness_Mirror`,areaId:`wellness`,position:[3.1,1.9,.538],interactionRadius:2.4,actionType:`cycle_mirror_halo`,labelEn:`Backlit Halo Wellness Mirror`,labelZh:`背光氣氛訓練鏡`,promptEn:`Cycle Mirror Halo (Off / Yoga / Training)`,promptZh:`切換背光鏡模式（關／瑜伽／訓練）`,animation:{kind:`emissive_cycle`,pivot:[3.1,1.9,.538],axis:`z`,range:[0,2],durationMs:400},portals:[],inspectPose:{inspectCameraPos:[2.95,1.86,1.86],inspectCameraTarget:[3.1,1.9,.538],fov:54}},{nodeName:`Prop_String_Lights`,areaId:`deck`,position:[.82,1.38,2.22],interactionRadius:2.8,actionType:`toggle_string_lights`,labelEn:`Deck Edison Festoon Lights`,labelZh:`露台愛迪生串燈`,promptEn:`Toggle Deck String Lights`,promptZh:`開關露台愛迪生燈串`,animation:{kind:`emissive_and_sway`,pivot:[.82,1.38,2.22],axis:`z`,range:[-.025,.025],durationMs:600},portals:[],inspectPose:{inspectCameraPos:[2.45,1.75,5.15],inspectCameraTarget:[.65,2.28,2.65],fov:48}}];g.map(e=>e.nodeName);var _={Prop_Front_Door:g[0],Prop_Patio_Door:g[1],Prop_Fireplace:g[2],Prop_Main_Dimmer:g[3],Prop_Vinyl_Player:g[4],Prop_Study_PC:g[5],Prop_Desk_Lamp:g[6],Prop_Loft_Blinds:g[7],Prop_Bedside_Lamp:g[8],Prop_Pill_Box:g[9],Prop_Dumbbells:g[10],Prop_Garden_Lights:g[11],Prop_Weather_Station:g[12],Prop_Atrium_Pendant:g[13],Prop_Espresso_Bar:g[14],Prop_Wall_Clock:g[15],Prop_Terrace_Tub:g[16],Prop_Wellness_Mirror:g[17],Prop_String_Lights:g[18]},v={Cabin_Static:{nodeName:`Cabin_Static`,purpose:`Permanent architectural shell, beveled obsidian plinth, foundation, interior cedar floors, walls, floating stairs, chimney stack, railings, bollard housings, and static furniture.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Roof_Detachable:{nodeName:`Roof_Detachable`,purpose:`Upper sloped monopitch roof (with chimney collar cutout and warm cedar soffit) + lower wellness pavilion canopy; lifts +4.8m along +Y in Cutaway mode.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Lights_Emissive:{nodeName:`Lights_Emissive`,purpose:`HDR emissive fixtures (10 recessed soffit pods, step LED strips, 8 bollard lamp heads, ceiling coves, lamp globes, monitor screens, hearth embers) driving selective bloom.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Window_Glass:{nodeName:`Window_Glass`,purpose:`Floor-to-ceiling architectural glass panes, sliding/terrace glazing, and mezzanine glass balustrades with low-roughness physical reflections.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!0},Foliage_Crowns:{nodeName:`Foliage_Crowns`,purpose:`Seasonal canopies of pines, birches, maples, shrubs, and roof terrace planter driven by custom uSeason (0..4) shader uniform.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Tree_Trunks:{nodeName:`Tree_Trunks`,purpose:`Dark pine and silver birch trunks/branches isolated from seasonal leaf tinting.`,castShadow:!0,receiveShadow:!0,visibleInRuntime:!0},Snow_Overlay:{nodeName:`Snow_Overlay`,purpose:`Winter snow cap geometry on roof eaves, roof terrace ledges, yard mounds, and rocks smoothly blended via uSnowAmount.`,castShadow:!1,receiveShadow:!0,visibleInRuntime:!0},Col_Walkable:{nodeName:`Col_Walkable`,purpose:`Invisible low-poly watertight collision proxy (floors, rampified stair slopes, walls with >=1.24m doorway cutouts, furniture blockers, plinth perimeter guard) indexed by three-mesh-bvh.`,castShadow:!1,receiveShadow:!1,visibleInRuntime:!1}},y={uvLayerName:`UV2`,gltfTexCoord:`TEXCOORD_1`,threeAttribute:`uv1`,resolution:[2048,2048],colorSpace:`linear`,channels:{R:{name:`AO`,description:`Cycles baked ambient occlusion (0.0 occluded crevice to 1.0 open exposure).`},G:{name:`SkyBounce`,description:`Cycles cool Nordic hemisphere sky bounce GI modulated by uDayFactor and seasonal sky tint.`},B:{name:`InteriorSpill`,description:`Cycles warm 2700K interior and soffit light spill GI modulated by interior dimmer, fireplace warmth, and night contrast.`}}},b={isometric:{position:[14.5,11.2,15],target:[0,1.8,.2],fov:32,minDistance:8.5,maxDistance:32,minPolarAngle:.32,maxPolarAngle:1.38},cutaway:{position:[11.8,13.8,12.6],target:[0,2.1,-.4],fov:34,roofLiftY:4.8},interiorSpawn:{approachPosition:[-2.77,1.9,4.15],approachTarget:[-2.77,1.8,.6],spawnPosition:[-2.77,1.9,1.25],spawnTarget:[-1.8,1.82,-.6],spawnFloorY:.28,fov:62},areas:{living:{position:[-.8,4.6,8.6],target:[-2.2,1.65,.2],fov:38},study:{position:[10.4,3.8,-1.1],target:[2.8,1.45,-1.4],fov:38},wellness:{position:[7.8,3.9,7.6],target:[2.6,1.25,1.2],fov:38},loft:{position:[8.8,7.8,7.4],target:[1.8,4.15,-1.35],fov:38},deck:{position:[7.2,4.2,11.8],target:[.2,.85,3.8],fov:38}}},x={eyeHeight:1.62,playerRadius:.34,playerHeight:1.8,stepHeight:.26,walkSpeed:2.8,sprintSpeed:4.4,gravity:-18,minDoorwayWidth:1.1,minDoorwayHeight:2.2,maxStairSlopeDeg:40,minHeadroom:2.2,plinthWalkBoundsXZ:{minX:-7.5,maxX:7.5,minZ:-7,maxZ:7}},S={worldBoundsXZ:{minX:-8,maxX:8,minZ:-7.5,maxZ:7.5,width:16,depth:15},floorSwitchY:2.25,plinthPolygon:[[-8,-7.5],[8,-7.5],[8,7.5],[-8,7.5]],roomPolygons:{living:{floorLevel:0,polygon:[[-4.4,-3.2],[.6,-3.2],[.6,2.2],[-4.4,2.2]]},study:{floorLevel:0,polygon:[[.6,-3.2],[4.4,-3.2],[4.4,.4],[.6,.4]]},wellness:{floorLevel:0,polygon:[[.6,.4],[4.4,.4],[4.4,2.2],[.6,2.2]]},loft:{floorLevel:1,polygon:[[-1.4,-3.2],[4.4,-3.2],[4.4,.4],[-1.4,.4]],terracePolygon:[[-4.4,-3.2],[-1.4,-3.2],[-1.4,-.2],[-4.4,-.2]]},deck:{floorLevel:0,polygon:[[-4.8,2.2],[4.4,2.2],[4.4,-2.4],[5.6,-2.4],[5.6,4.8],[-4.8,4.8]],stepsPolygon:[[-3.2,4.8],[3.6,4.8],[3.8,6.2],[-3,6.2]]}},stairPolygon:[[-1.72,.74],[-.72,.74],[-.72,-1.66],[.48,-1.66],[.48,1.94],[-1.72,1.94]],doorwaySegments:[{id:`Door_Front_Entry`,floorLevel:0,start:[-3.4,2.08],end:[-2.14,2.08]},{id:`Door_Patio_Sliding`,floorLevel:0,start:[1,2.08],end:[2.3,2.08]},{id:`Portal_Living_Study`,floorLevel:0,start:[.6,-2.9],end:[.6,-1.6]},{id:`Portal_Study_Wellness`,floorLevel:0,start:[.95,.4],end:[2.35,.4]},{id:`Portal_Loft_RoofTerrace`,floorLevel:1,start:[-1.28,-2.9],end:[-1.28,-1.66]}]},C={schemaVersion:`2.0.0`,project:`Modern Nordic Dark-Timber & Glass Split-Level Cabin Diorama`,routeBase:`/home/`,coordinateSystem:f,architecture:p,areas:m,props:g,structuralGroups:v,lightmapSpec:y,cameraPresets:b,walkConstraints:x,minimap:S};function w(e,t){let{minX:n,minZ:r,width:i,depth:a}=S.worldBoundsXZ;return[(e-n)/i,(t-r)/a]}function T(e,t,n){let r=r=>e>=r.min[0]&&e<=r.max[0]&&t>=r.min[1]&&t<=r.max[1]&&n>=r.min[2]&&n<=r.max[2];return t>=p.loftFloorY-.15&&r(h.loft.box3)?`loft`:r(h.study.box3)?`study`:r(h.wellness.box3)?`wellness`:r(h.living.box3)?`living`:`deck`}var E=new Set([`Cabin_Static`,`Roof_Detachable`,`Tree_Trunks`]),D=new Set([`Lights_Emissive`,`Col_Walkable`]),O=new o(`#4f76b8`),k=[new o(`#9cc4f0`),new o(`#86bcf4`),new o(`#a4b8d6`),new o(`#b6d2f5`)],ee=[.85,.92,.78,.9],A=.24,te=new o(1,.56,.22),ne=new o(1,.36,.09),j=new o,re=new o,M=new c,N=new c,P=new c,F=new c;function I(e){return e<0?0:e>1?1:e}function L(e,t,n){let r=I((n-e)/(t-e));return r*r*(3-2*r)}function ie(e){return(e%4+4)%4}function ae(e){return e<=.92?1-L(.38,.88,e):e>=3.25?L(3.3,3.85,e):0}function oe(e){return e<2?0:e<=3?L(2.15,2.95,e):1-L(3.05,3.88,e)}function se(e){return e<2.2?0:e<=3?L(2.3,2.96,e):1-L(3.04,3.7,e)}var R=`
float seasonHash31( vec3 p ) {
  p = fract( p * 0.1031 );
  p += dot( p, p.yzx + 33.33 );
  return fract( ( p.x + p.y ) * p.z );
}
`,z=`
${R}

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
`,B=`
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
`,V=`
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
`,H=`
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
`,U=`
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
`;function W(){let e=p.floors.groundCabin.box,t=p.floors.loftMezzanine.footprint,n=p.roof.slopePlane,r=p.groundCeilingY,i=(e.min[0]+.04).toFixed(3),a=(e.max[0]-.04).toFixed(3),o=(e.min[2]+.04).toFixed(3),s=(e.max[2]-.12).toFixed(3),c=(e.min[1]-.06).toFixed(3),l=(r+.1).toFixed(3),u=(t.min[0]+.04).toFixed(3),d=(t.max[0]-.04).toFixed(3),f=(t.min[2]+.04).toFixed(3),m=(t.max[2]-.12).toFixed(3),h=(r+.04).toFixed(3),g=i,_=s,v=n.referenceZ.toFixed(4);return`
float seasonSdBox( vec3 p, vec3 bMin, vec3 bMax ) {
  vec3 c = 0.5 * ( bMin + bMax );
  vec3 h = 0.5 * ( bMax - bMin );
  vec3 q = abs( p - c ) - h;
  return length( max( q, vec3( 0.0 ) ) ) + min( max( q.x, max( q.y, q.z ) ), 0.0 );
}

// Returns 0.0 strictly inside enclosed warm cabin rooms, 1.0 outside (10cm smooth transition).
float seasonExteriorMask( vec3 wp ) {
  float roofSoffitY = ${n.soffitBaseY.toFixed(4)} + ${n.slopePerMeterZ.toFixed(6)} * ( wp.z - (${v}) ) + 0.04;

  float dGround = seasonSdBox(
    wp,
    vec3( ${i}, ${c}, ${o} ),
    vec3( ${a}, ${l}, ${s} )
  );
  float dLoft = seasonSdBox(
    wp,
    vec3( ${u}, ${h}, ${f} ),
    vec3( ${d}, roofSoffitY, ${m} )
  );
  float dAtrium = seasonSdBox(
    wp,
    vec3( ${g}, ${h}, -0.100 ),
    vec3( 0.560, roofSoffitY, ${_} )
  );

  float dInterior = min( dGround, min( dLoft, dAtrium ) );
  return smoothstep( -0.05, 0.05, dInterior );
}
`}var G=W();function K(e,t){let n=e.getAttribute(`position`),r=n.count,i=new Float32Array(r*3),a=new Int32Array(r);for(let e=0;e<r;e++)a[e]=e;let o=e=>{let t=e;for(;a[t]!==t;)t=a[t];let n=e;for(;a[n]!==t;){let e=a[n];a[n]=t,n=e}return t},s=(e,t)=>{let n=o(e),r=o(t);n!==r&&(a[r]=n)},c=new Map;for(let e=0;e<r;e++){M.fromBufferAttribute(n,e).applyMatrix4(t);let r=M.x,a=M.y,o=M.z;i[e*3]=r,i[e*3+1]=a,i[e*3+2]=o;let l=`${Math.round(r*500)},${Math.round(a*500)},${Math.round(o*500)}`,u=c.get(l);u===void 0?c.set(l,e):s(u,e)}let l=e.getIndex();if(l){let e=l.array;for(let t=0;t+2<e.length;t+=3){let n=e[t],r=e[t+1],i=e[t+2];s(n,r),s(r,i)}}else for(let e=0;e+2<r;e+=3)s(e,e+1),s(e+1,e+2);let u=new Map,d=new Int32Array(r),f=0;for(let e=0;e<r;e++){let t=o(e),n=u.get(t);n===void 0&&(n=f++,u.set(t,n)),d[e]=n}return{componentOf:d,componentCount:f,worldPositions:i}}function ce(e,t,n){if(t.hasAttribute(`aFoliageMeta`))return;let r=t.getAttribute(`position`);if(!r)return;let i=r.count,{componentOf:o,componentCount:s,worldPositions:c}=K(t,e.matrixWorld),l=1/0,u=-1/0,d=new Float64Array(s),f=new Float64Array(s),p=new Float64Array(s),m=new Float32Array(s),h=new Float32Array(s),g=new Uint32Array(s);m.fill(1/0),h.fill(-1/0);for(let e=0;e<i;e++){let t=c[e*3+1];t<l&&(l=t),t>u&&(u=t);let n=o[e];d[n]=d[n]+r.getX(e),f[n]=f[n]+r.getY(e),p[n]=p[n]+r.getZ(e),t<m[n]&&(m[n]=t),t>h[n]&&(h[n]=t),g[n]=g[n]+1}let _=Math.max(u-l,.25),v=new Float32Array(s*3);for(let e=0;e<s;e++){let t=1/Math.max(1,g[e]);v[e*3]=d[e]*t,v[e*3+1]=f[e]*t,v[e*3+2]=p[e]*t}let y=new Float32Array(i*4),b=n===3||n===4;for(let e=0;e<i;e++){let t=c[e*3+1],n=o[e],r=I((t-l)/_),i;if(b){let e=Math.max(h[n]-m[n],.08),a=I((t-m[n])/e);i=a*a*(.36+.34*r)}else i=.28+.72*r;let a=e*4;y[a]=v[n*3],y[a+1]=v[n*3+1],y[a+2]=v[n*3+2],y[a+3]=i}t.setAttribute(`aFoliageMeta`,new a(y,4))}function le(e,t){if(t.hasAttribute(`aSnowBaseY`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,i=new Float32Array(r),{componentOf:o,componentCount:s,worldPositions:c}=K(t,e.matrixWorld);if(s>1){let e=new Float32Array(s);e.fill(1/0);for(let t=0;t<r;t++){let r=o[t],i=n.getY(t);i<e[r]&&(e[r]=i)}for(let t=0;t<r;t++)i[t]=e[o[t]]}else{let e=new Map,t=Array(r);for(let i=0;i<r;i++){let r=c[i*3],a=c[i*3+2],o=`${Math.round(r*200)},${Math.round(a*200)}`;t[i]=o;let s=n.getY(i),l=e.get(o);(l===void 0||s<l)&&e.set(o,s)}for(let a=0;a<r;a++)i[a]=e.get(t[a])??n.getY(a)}t.setAttribute(`aSnowBaseY`,new a(i,1))}function ue(e,t){if(t.hasAttribute(`aPaneMetrics`))return;let n=t.getAttribute(`position`);if(!n)return;let r=n.count,{componentOf:i,componentCount:o,worldPositions:s}=K(t,e.matrixWorld),c=1/0,l=-1/0,u=1/0,d=-1/0,f=1/0,p=-1/0,m=new Float32Array(o),h=new Float32Array(o),g=new Float32Array(o),_=new Float32Array(o),v=new Float32Array(o),y=new Float32Array(o);m.fill(1/0),h.fill(-1/0),g.fill(1/0),_.fill(-1/0),v.fill(1/0),y.fill(-1/0);for(let e=0;e<r;e++){let t=s[e*3],n=s[e*3+1],r=s[e*3+2],a=i[e];t<m[a]&&(m[a]=t),t>h[a]&&(h[a]=t),n<g[a]&&(g[a]=n),n>_[a]&&(_[a]=n),r<v[a]&&(v[a]=r),r>y[a]&&(y[a]=r),t<c&&(c=t),t>l&&(l=t),n<u&&(u=n),n>d&&(d=n),r<f&&(f=r),r>p&&(p=r)}let b=Math.max(l-c,.25),x=Math.max(d-u,.25),S=Math.max(p-f,.25),C=new Float32Array(r*4);for(let e=0;e<r;e++){let t=s[e*3],n=s[e*3+1],r=s[e*3+2],a=i[e],o=h[a]-m[a],l=_[a]-g[a],d=y[a]-v[a],p,w,T,E;if(l>=.08&&Math.max(o,d)>=.08){let e=o>=d;T=e?o:d,E=l,p=I(((e?t:r)-(e?m[a]:v[a]))/T),w=I((n-g[a])/E)}else{let e=b>=S;T=e?b:S,E=x,p=I(((e?t:r)-(e?c:f))/T),w=I((n-u)/E)}let D=e*4;C[D]=p,C[D+1]=w,C[D+2]=T,C[D+3]=E}t.setAttribute(`aPaneMetrics`,new a(C,4))}function de(e,t){if(t.hasAttribute(`aStairGlassEdge`))return;let n=t.getAttribute(`position`),r=t.getAttribute(`normal`);if(!n)return;let i=n.count,{componentOf:o,componentCount:s,worldPositions:c}=K(t,e.matrixWorld),l=new Float32Array(s).fill(1/0),u=new Float32Array(s).fill(-1/0),d=new Float32Array(s).fill(1/0),f=new Float32Array(s).fill(-1/0);for(let e=0;e<i;e++){let t=c[e*3],n=c[e*3+2],r=o[e];t<l[r]&&(l[r]=t),t>u[r]&&(u[r]=t),n<d[r]&&(d[r]=n),n>f[r]&&(f[r]=n)}let p=new Float32Array(s).fill(1/0),m=new Float32Array(s).fill(-1/0),h=new Float32Array(s).fill(1/0),g=new Float32Array(s).fill(-1/0);for(let e=0;e<i;e++){let t=c[e*3],n=c[e*3+1],r=c[e*3+2],i=o[e],a=u[i]-l[i]>=f[i]-d[i];(a?t:r)<.5*(a?l[i]+u[i]:d[i]+f[i])?(n<p[i]&&(p[i]=n),n>m[i]&&(m[i]=n)):(n<h[i]&&(h[i]=n),n>g[i]&&(g[i]=n))}let _=new Float32Array(i*4);for(let t=0;t<i;t++){let n=c[t*3],i=c[t*3+1],a=c[t*3+2],s=o[t],v=u[s]-l[s],y=f[s]-d[s],b=v>=y,x=Math.max(b?v:y,.25),S=I(((b?n:a)-(b?l[s]:d[s]))/x),C=p[s]+(h[s]-p[s])*S,w=m[s]+(g[s]-m[s])*S,T=I((i-C)/Math.max(w-C,.08)),E=0;r&&(M.fromBufferAttribute(r,t).transformDirection(e.matrixWorld),Math.abs(b?M.z:M.x)<.72&&(E=1));let D=t*4;_[D]=E,_[D+1]=S,_[D+2]=T,_[D+3]=x}t.setAttribute(`aStairGlassEdge`,new a(_,4))}function q(e,t,n){return e.includes(t)?e.replace(t,n):e}function fe(t,n,r,i){if(t.userData.__seasonStaticPatched)return;t.userData.__seasonStaticPatched=!0,t.lightMap=n,t.lightMapIntensity=0,t.transparent&&(t.forceSinglePass=!0),t.normalMap&&!t.roughnessMap&&!t.map&&(t.roughnessMap=i),(t.name===`Mat_Basalt_Stone`||t.name===`Mat_Basalt_Charcoal`)&&(t.envMapIntensity=Math.min(t.envMapIntensity,.78),t instanceof e&&(t.specularIntensity=Math.min(t.specularIntensity,.54),t.clearcoat=0)),t.customProgramCacheKey=()=>`nordic-season-static-v4`;let a=t.onBeforeCompile;t.onBeforeCompile=(e,t)=>{a&&a(e,t),e.uniforms.uDayFactor=r.uDayFactor,e.uniforms.uWinterWeight=r.uWinterWeight,e.uniforms.uRainIntensity=r.uRainIntensity,e.uniforms.uStringLightsGlow=r.uStringLightsGlow,e.uniforms.uInteriorWarmth=r.uInteriorWarmth,e.uniforms.uFireplaceGlow=r.uFireplaceGlow,e.uniforms.uGardenGlow=r.uGardenGlow,e.uniforms.uBlindsOpen=r.uBlindsOpen,e.uniforms.uSingleLightBoost=r.uSingleLightBoost,e.uniforms.uSkyBounceColor=r.uSkyBounceColor,e.uniforms.uSkyBounceStrength=r.uSkyBounceStrength,e.uniforms.uWarmSpillColor=r.uWarmSpillColor,e.uniforms.uHearthSpillColor=r.uHearthSpillColor,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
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
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uRainIntensity;
uniform float uStringLightsGlow;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGardenGlow;
uniform float uBlindsOpen;
uniform float uSingleLightBoost;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uWarmSpillColor;
uniform vec3 uHearthSpillColor;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${z}
${G}
`),e.fragmentShader=q(e.fragmentShader,`#include <color_fragment>`,`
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
`),e.fragmentShader=q(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, seasonSnowMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, max( 0.16, roughnessFactor * 0.52 ), seasonWetMask * 0.65 );
}
`),e.fragmentShader=q(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, seasonSnowMask );
}
`),e.fragmentShader=q(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse ) && defined( USE_LIGHTMAP )
  irradiance += uSkyBounceColor * ( seasonLm.g * uSkyBounceStrength );
#endif
`),e.fragmentShader=q(e.fragmentShader,`#include <aomap_fragment>`,`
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
  // In Eco 1-PointLight mode (uSingleLightBoost ~0.24), gently enrich baked Cycles UV2 Channel B warm spill
  // so interior cedar walls, floor, loft, and deck spill stay richly wrapped in 2500K golden warmth.
  float singleLightMult = 1.0 + uSingleLightBoost * mix( 1.28, 0.72, seasonExtMask );
  float totalSpillEnergy = ( interiorTerm + fireplaceTerm + gardenTerm + stringLightsTerm ) * singleLightMult * daySpillDamp;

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
`)},t.needsUpdate=!0}function pe(e,t,n,r){if(e.userData.__seasonFoliagePatched)return;e.userData.__seasonFoliagePatched=!0,e.color.setRGB(1,1,1),e.side=2,e.alphaTest=.45,e.transparent=!1,e.alphaToCoverage=r;let i=+(t===1||t===2),a={value:t},o={value:i};e.customProgramCacheKey=()=>`nordic-season-foliage-v4`;let s=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{s&&s(e,t),e.uniforms.uTime=n.uTime,e.uniforms.uSeason=n.uSeason,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uSpringWeight=n.uSpringWeight,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uDeciduousShrink=n.uDeciduousShrink,e.uniforms.uWindStrength=n.uWindStrength,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.uniforms.uSpecies=a,e.uniforms.uIsDeciduous=o,e.vertexShader=q(e.vertexShader,`#include <common>`,`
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

${R}
`),e.vertexShader=q(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vSeasonTipFactor = aFoliageMeta.w;
${V}
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonFolWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonFolWp.xyz;
vec3 seasonFolNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonFolNormRaw ) > 1e-5 ? normalize( seasonFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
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

${z}
${B}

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
`),e.fragmentShader=q(e.fragmentShader,`#include <color_fragment>`,`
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
`),e.fragmentShader=q(e.fragmentShader,`#include <alphatest_fragment>`,H),e.fragmentShader=q(e.fragmentShader,`#include <normal_fragment_begin>`,`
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
`),e.fragmentShader=q(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, foliageFrostMask );
}
`),e.fragmentShader=q(e.fragmentShader,`#include <aomap_fragment>`,`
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
`)},e.needsUpdate=!0}function me(e,t,r){let a=new i({depthPacking:n,map:e,alphaTest:.45,side:2});a.name=`Mat_Foliage_Depth_S${t}`;let o=+(t===1||t===2),s={value:t},c={value:o};return a.customProgramCacheKey=()=>`nordic-season-foliage-depth-v4`,a.onBeforeCompile=e=>{e.uniforms.uTime=r.uTime,e.uniforms.uSeason=r.uSeason,e.uniforms.uSpringWeight=r.uSpringWeight,e.uniforms.uWinterWeight=r.uWinterWeight,e.uniforms.uDeciduousShrink=r.uDeciduousShrink,e.uniforms.uWindStrength=r.uWindStrength,e.uniforms.uSpecies=s,e.uniforms.uIsDeciduous=c,e.vertexShader=q(e.vertexShader,`#include <common>`,`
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

${R}
`),e.vertexShader=q(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
${V}
vSeasonWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uSeason;
uniform float uSpringWeight;
uniform float uWinterWeight;
uniform float uSpecies;
uniform float uIsDeciduous;

varying vec3 vSeasonWorldPos;
varying float vFoliageCardRand;

${z}
`),e.fragmentShader=q(e.fragmentShader,`#include <alphatest_fragment>`,H)},a.needsUpdate=!0,a}function he(e,t){if(e.userData.__seasonSnowPatched)return;e.userData.__seasonSnowPatched=!0,e.color.set(`#eaf2fa`),e.roughness=.84,e.metalness=0,e.transparent=!0,e.opacity=0,e.depthWrite=!1,e.side=0,e.forceSinglePass=!0,e.customProgramCacheKey=()=>`nordic-season-snowcap-v4`;let n=e.onBeforeCompile;e.onBeforeCompile=(e,r)=>{n&&n(e,r),e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uSnowScaleY=t.uSnowScaleY,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
attribute float aSnowBaseY;
uniform float uSnowScaleY;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=q(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
float capScaleY = mix( 0.001, 1.0, uSnowScaleY );
transformed.y = aSnowBaseY + ( transformed.y - aSnowBaseY ) * capScaleY;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 seasonSnowWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = seasonSnowWp.xyz;
vec3 seasonSnowNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( seasonSnowNormRaw ) > 1e-5 ? normalize( seasonSnowNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;

varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;

${z}
`),e.fragmentShader=q(e.fragmentShader,`#include <aomap_fragment>`,`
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
`)},e.needsUpdate=!0}function ge(t){let n=new e({name:`Mat_Glass_Arch_Refined`,color:new o(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2,forceSinglePass:!0});return n.customProgramCacheKey=()=>`nordic-glass-fresnel-v4`,n.onBeforeCompile=e=>{e.uniforms.uGlassBaseOpacity=t.uGlassBaseOpacity,e.uniforms.uGlassFresnelBoost=t.uGlassFresnelBoost,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec3 refinedGlassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( refinedGlassNormRaw ) > 1e-5 ? normalize( refinedGlassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec3 vSeasonWorldNormal;
`),e.fragmentShader=q(e.fragmentShader,`#include <opaque_fragment>`,`
vec3 glassNormal = length( geometryNormal ) > 1e-5 ? normalize( geometryNormal ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassViewDir = length( geometryViewDir ) > 1e-5 ? normalize( geometryViewDir ) : vec3( 0.0, 0.0, 1.0 );
vec3 glassWorldN = length( vSeasonWorldNormal ) > 1e-5 ? normalize( vSeasonWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
float vertFace = 1.0 - smoothstep( 0.45, 0.78, abs( glassWorldN.y ) );
float glassFresnel = pow( clamp( 1.0 - abs( dot( glassNormal, glassViewDir ) ), 1e-4, 1.0 ), 3.6 ) * vertFace;
outgoingLight *= mix( 0.25, 1.0, vertFace );
diffuseColor.a = clamp( uGlassBaseOpacity + glassFresnel * uGlassFresnelBoost, 0.03, 0.34 ) * mix( 0.32, 1.0, vertFace );
#include <opaque_fragment>
`)},n.needsUpdate=!0,n}function _e(t){let n=new e({name:`Mat_Glass_Arch_Refined`,color:new o(`#203142`),transparent:!0,opacity:.075,roughness:.03,metalness:.08,reflectivity:.92,ior:1.52,clearcoat:.92,clearcoatRoughness:.02,envMapIntensity:.58,depthWrite:!1,side:2,forceSinglePass:!0});return n.customProgramCacheKey=()=>`nordic-glass-stair-balustrade-v4`,n.onBeforeCompile=e=>{e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.uniforms.uGlassBaseOpacity=t.uGlassBaseOpacity,e.uniforms.uGlassFresnelBoost=t.uGlassFresnelBoost,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aStairGlassEdge;
varying vec4 vStairGlassEdge;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vStairGlassEdge = aStairGlassEdge;
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
uniform float uGlassBaseOpacity;
uniform float uGlassFresnelBoost;
varying vec4 vStairGlassEdge;
`),e.fragmentShader=q(e.fragmentShader,`#include <opaque_fragment>`,`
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
`)},n.needsUpdate=!0,n}function ve(t,n){if(t.userData.__seasonMirrorPatched)return;t.userData.__seasonMirrorPatched=!0,t.lightMap=null,t.lightMapIntensity=0,t.metalness=.94,t.roughness=.05,t.envMapIntensity=1.58,t instanceof e&&(t.clearcoat=Math.max(t.clearcoat,.45),t.clearcoatRoughness=Math.min(t.clearcoatRoughness||.04,.04),t.reflectivity=1),t.customProgramCacheKey=()=>`nordic-mirror-reflective-v4`;let r=t.onBeforeCompile;t.onBeforeCompile=(e,t)=>{r&&r(e,t),e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uInteriorWarmth=n.uInteriorWarmth,e.uniforms.uFireplaceGlow=n.uFireplaceGlow,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 mirrorWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = mirrorWp.xyz;
vec3 mirrorNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( mirrorNormRaw ) > 1e-5 ? normalize( mirrorNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uDayFactor;
uniform float uInteriorWarmth;
uniform float uFireplaceGlow;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.fragmentShader=q(e.fragmentShader,`#include <aomap_fragment>`,`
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
`)},t.needsUpdate=!0}function ye(t){let n=new e({name:`Mat_Glass_Exterior_Weather`,color:new o(`#182433`),transparent:!0,opacity:.045,roughness:.035,metalness:.08,reflectivity:.9,ior:1.5,clearcoat:.85,clearcoatRoughness:.025,envMapIntensity:.36,depthWrite:!1,side:2,forceSinglePass:!0});return n.customProgramCacheKey=()=>`nordic-glass-exterior-weather-v4`,n.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uRainIntensity=t.uRainIntensity,e.uniforms.uCutawayFactor=t.uCutawayFactor,e.uniforms.uInteriorWarmth=t.uInteriorWarmth,e.uniforms.uFireplaceGlow=t.uFireplaceGlow,e.uniforms.uGlassBaseOpacity=t.uGlassBaseOpacity,e.uniforms.uGlassFresnelBoost=t.uGlassFresnelBoost,e.vertexShader=q(e.vertexShader,`#include <common>`,`
#include <common>
attribute vec4 aPaneMetrics;

varying vec4 vPaneMetrics;
varying vec3 vSeasonWorldPos;
varying vec3 vSeasonWorldNormal;
`),e.vertexShader=q(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vPaneMetrics = aPaneMetrics;
vec4 glassWp = modelMatrix * vec4( transformed, 1.0 );
vSeasonWorldPos = glassWp.xyz;
vec3 glassNormRaw = mat3( modelMatrix ) * objectNormal;
vSeasonWorldNormal = length( glassNormRaw ) > 1e-5 ? normalize( glassNormRaw ) : vec3( 0.0, 0.0, 1.0 );
`),e.fragmentShader=q(e.fragmentShader,`#include <common>`,`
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

${z}
${U}
`),e.fragmentShader=q(e.fragmentShader,`#include <color_fragment>`,`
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
`),e.fragmentShader=q(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.62, glassFrostMask );
}
if ( uRainIntensity > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.018, clamp( glassRainMask, 0.0, 1.0 ) );
}
`),e.fragmentShader=q(e.fragmentShader,`#include <opaque_fragment>`,`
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
`)},n.needsUpdate=!0,n}function be(e,t){let n=e,r=e.name;for(;n&&n!==t;){if(n.name===`Cabin_Static`||n.name===`Roof_Detachable`||n.name===`Tree_Trunks`||n.name===`Foliage_Crowns`||n.name===`Snow_Overlay`||n.name===`Window_Glass`||n.name===`Lights_Emissive`||n.name===`Col_Walkable`)return n.name;n.name&&(r=n.name),n=n.parent}return r}function xe(e,t){if(e===`Mat_Foliage_Blooms`)return 4;if(e===`Mat_Foliage_Maple`)return 1;if(e===`Mat_Foliage_Birch`)return 2;if(e===`Mat_Foliage_Shrub`)return 3;if(e===`Mat_Foliage_Pine`)return 0;let n=`${e} ${t}`.toLowerCase();return n.includes(`bloom`)?4:n.includes(`maple`)?1:n.includes(`birch`)?2:n.includes(`shrub`)||n.includes(`grass`)||n.includes(`planter`)?3:0}function Se(e,t){let n=e;for(;n&&n!==t;){if(n.name===`Prop_Fireplace`||n.name.startsWith(`Prop_Fireplace`))return!0;n=n.parent}return!1}function Ce(e,t){let n=t.getIndex(),r=t.getAttribute(`position`);if(!n||!r)return 0;let i=[];if(Array.isArray(e.material)){if(t.groups.length>0)for(let r of t.groups)e.material[r.materialIndex??0]?.name===`Mat_Basalt_Stone`&&i.push([r.start,Math.min(n.count,r.start+r.count)]);else e.material.some(e=>e?.name===`Mat_Basalt_Stone`)&&i.push([0,n.count])}else e.material?.name===`Mat_Basalt_Stone`&&i.push([0,n.count]);if(i.length===0)return 0;let a=n.array,o=e.matrixWorld,s=0;for(let[e,t]of i)for(let n=e;n+2<t;n+=3){let e=a[n],t=a[n+1],i=a[n+2];if(e===t||t===i||e===i||(N.fromBufferAttribute(r,e).applyMatrix4(o),N.y<.268||N.y>.286)||(P.fromBufferAttribute(r,t).applyMatrix4(o),P.y<.268||P.y>.286)||(F.fromBufferAttribute(r,i).applyMatrix4(o),F.y<.268||F.y>.286))continue;let c=Math.max(N.x,P.x,F.x)-Math.min(N.x,P.x,F.x),l=Math.max(N.z,P.z,F.z)-Math.min(N.z,P.z,F.z);(c>2||l>2)&&(a[n]=0,a[n+1]=0,a[n+2]=0,s++)}return s>0&&(n.needsUpdate=!0),s}function we(e){return e.name===`Glass_Exterior_Panes`||e.parent?.name===`Glass_Exterior_Panes`}function Te(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function J(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Espresso_Glass_Carafe`||r===`Espresso_Glass_Carafe`||n===`Deck_Lantern_Glass`||r===`Deck_Lantern_Glass`||t!==void 0&&t.name===`Mat_Int_Glass_Carafe`}function Y(e,t){let n=e.name||``,r=e.parent?.name||``;return n===`Wellness_Mirror_Frame_Mirror`||r===`Wellness_Mirror_Frame_Mirror`||e.userData.isReflectiveMirror===!0?!0:t?t.name===`Mat_Mirror_Reflective`||t.name.startsWith(`Mat_Mirror_Reflective__`):!1}function X(e){return e.name===`Mat_Glass_Arch`||e.name===`Mat_Glass_Arch_Refined`||e.name===`Mat_Glass_Exterior_Weather`||e.name===`Mat_Int_Glass_Carafe`}function Ee(e){return!!(e.name.startsWith(`Mat_Emissive_`)||e.name===`Mat_Collider`||e.name===`Mat_Terrace_Tub_Water`||e.name===`Mat_Mirror_Reflective`||e.name.startsWith(`Mat_Mirror_Reflective__`)||e instanceof d&&e.emissiveIntensity>.5&&(e.emissive.r>.05||e.emissive.g>.05||e.emissive.b>.05))}function Z(e,n,i){let a=i?.isMobile??!1,o=i?.qualityMode??(a?`eco`:`ultra`),c=i?.perfTier??(a?`balanced`:`high`),f=o===`ultra`&&!a&&c!==`low`;e.updateWorldMatrix(!0,!0),e.updateMatrixWorld(!0),n.channel=1,n.colorSpace=``,n.flipY=!1,n.wrapS=s,n.wrapT=s,n.needsUpdate=!0;let p={uTime:{value:0},uSeason:{value:2},uDayFactor:{value:0},uSpringWeight:{value:0},uWinterWeight:{value:0},uDeciduousShrink:{value:0},uSnowScaleY:{value:.001},uWindStrength:{value:1},uRainIntensity:{value:0},uCutawayFactor:{value:0},uStringLightsGlow:{value:1},uInteriorWarmth:{value:1},uFireplaceGlow:{value:1},uGardenGlow:{value:1},uBlindsOpen:{value:1},uSingleLightBoost:{value:o===`eco`?.24:0},uSkyBounceColor:{value:O.clone()},uSkyBounceStrength:{value:A},uWarmSpillColor:{value:te.clone()},uHearthSpillColor:{value:ne.clone()},uGlassBaseOpacity:{value:.045},uGlassFresnelBoost:{value:.24}},m=new r(new Uint8Array([255,255,255,255]),1,1,l);m.name=`Season_Neutral_Roughness_1x1`,m.colorSpace=``,m.minFilter=t,m.magFilter=t,m.generateMipmaps=!1,m.needsUpdate=!0;let h=ge(p),g=_e(p),_=ye(p),v=[h,g,_],y=new Map,b=[],x=new Set,S=new Set,C=[],w=[],T=null,M=0,N=0,P=0,F=0,R=0,z=0,B=0,V=0,H=0,U=0,W=(e,t)=>{let n=`${e}::${t?.uuid??`none`}`,r=y.get(n);if(r)return r;let i=me(t,e,p);return y.set(n,i),v.push(i),i};e.traverse(t=>{if(t.name===`Snow_Overlay`&&(T=t),!(t instanceof u))return;let r=be(t,e);if(D.has(r))return;let i=t.geometry;if(i){if(r===`Window_Glass`)we(t)?(ue(t,i),t.material=_,B++):Te(t)?(de(t,i),t.material=g,V++):t.material=h,t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=2,z++;else{{let e=Array.isArray(t.material)?t.material:[t.material];if(e.some(e=>e&&Y(t,e))){let n=!1;for(let r of e)r instanceof d&&Y(t,r)&&(ve(r,p),n=!0);t.castShadow=!1,t.receiveShadow=!1,t.userData.skipLightmap=!0,t.userData.isReflectiveMirror=!0,i.hasAttribute(`uv1`)&&i.deleteAttribute(`uv1`),n&&(w.push(t),H++);return}}if(Array.isArray(t.material)){let e=!1,n=t.material.map(n=>X(n)||J(t,n)?(e=!0,h):n);e&&(t.material=n,z++)}else if(t.material&&(X(t.material)||J(t,t.material))){t.material=h,t.castShadow=!1,t.receiveShadow=!1,t.renderOrder=2,z++;return}if(r===`Foliage_Crowns`){let e=Array.isArray(t.material)?t.material:[t.material],n=!1,r=null,a=null;for(let o of e)if(o instanceof d){let e=xe(o.name,t.name);ce(t,i,e),pe(o,e,p,f),x.add(o),r===null&&(r=e,a=o.map),e===4&&F++,n=!0}n&&r!==null&&(t.customDepthMaterial=W(r,a),b.push(t),N++,P++)}else if(r===`Snow_Overlay`){le(t,i);let e=Array.isArray(t.material)?t.material:[t.material],n=!1;for(let t of e)t instanceof d&&(he(t,p),S.add(t),n=!0);t.castShadow=!1,t.receiveShadow=!0,t.visible=!1,C.push(t),n&&R++}else if(r===`Cabin_Static`&&!Se(t,e)&&(U+=Ce(t,i)),E.has(r)&&i.hasAttribute(`uv1`)){let e=Array.isArray(t.material)?t.material:[t.material],r=!1;for(let t of e)t instanceof d&&!X(t)&&!Ee(t)&&(fe(t,n,p,m),r=!0);r&&M++}}}}),T&&(T.visible=!1);let G=!1,K=null,q=-1,Z=-1,De=-1,Q=()=>{let e=o===`ultra`&&!a&&c!==`low`;for(let t of x)t.alphaToCoverage!==e&&(t.alphaToCoverage=e,t.needsUpdate=!0)},Oe=(e,t)=>{G||(a=e,t!==void 0&&(c=t),Q())},ke=e=>{G||(c=e,Q())},Ae=(e,t)=>{G||(o=e,t!==void 0&&(a=t),p.uSingleLightBoost.value=e===`eco`?.24:0,Q())},$=e=>{if(G)return;e.qualityMode!==void 0&&e.qualityMode!==o?Ae(e.qualityMode,e.isMobile):(e.isMobile!==void 0&&e.isMobile!==a||e.perfTier!==void 0&&e.perfTier!==c)&&Oe(e.isMobile??a,e.perfTier);let t=ie(e.seasonValue),n=I(e.dayFactor),r=ae(t),i=oe(t),s=se(t),l=e.windStrength??1,u=I(e.rainIntensity??0),f=I(e.cutawayFactor??0),m=I(e.stringLightsGlow??1);p.uTime.value=e.time,p.uSeason.value=t,p.uDayFactor.value=n,p.uSpringWeight.value=r,p.uWinterWeight.value=i,p.uDeciduousShrink.value=s,p.uSnowScaleY.value=L(.015,.85,i),p.uWindStrength.value=Math.max(0,l),p.uRainIntensity.value=u,p.uCutawayFactor.value=f,p.uStringLightsGlow.value=m,p.uInteriorWarmth.value=Math.max(0,e.interiorWarmth),p.uFireplaceGlow.value=Math.max(0,e.fireplaceGlow),p.uGardenGlow.value=Math.max(0,e.gardenGlow),p.uBlindsOpen.value=I(e.blindsOpen),p.uSingleLightBoost.value=e.singleLightBoost===void 0?o===`eco`?.24:0:Math.max(0,e.singleLightBoost);let v=Math.floor(t)%4,y=(v+1)%4,b=t-Math.floor(t);j.copy(k[v]),re.copy(k[y]),j.lerp(re,b);let x=ee[v]*(1-b)+ee[y]*b;p.uSkyBounceColor.value.copy(O).lerp(j,n),p.uSkyBounceStrength.value=A+(x-A)*n;let E=i>.015,D=E?L(.015,.38,i):0;if(E!==K){K=E,T&&(T.visible=E);for(let e of C)e.visible=E}if(Math.abs(D-q)>1e-4){q=D;let e=D>.55;for(let t of S)t.opacity=D,t.depthWrite!==e&&(t.depthWrite=e)}if(Math.abs(n-Z)>1e-4){Z=n;let e=.045+.045*n,t=.24+.1*n,r=.36+.42*n;p.uGlassBaseOpacity.value=e,p.uGlassFresnelBoost.value=t,h.opacity=e,h.envMapIntensity=r,g.opacity=e+.03,g.envMapIntensity=.58+.38*n,_.opacity=e,_.envMapIntensity=r}if(Math.abs(n-De)>1e-4){De=n;let e=1.58+(1.2-1.58)*n;for(let t of w){let n=Array.isArray(t.material)?t.material:[t.material];for(let t of n)t instanceof d&&(t.metalness=.94,t.roughness=.05,t.envMapIntensity=e)}}};return $({time:0,seasonValue:2,dayFactor:0,interiorWarmth:1,fireplaceGlow:1,gardenGlow:1,blindsOpen:1,windStrength:1,rainIntensity:0,cutawayFactor:0,stringLightsGlow:1}),{update:$,setQuality:Oe,setPerfTier:ke,setQualityMode:Ae,getDebugStats:()=>({patchedStatic:M,patchedFoliage:N,patchedFoliageDepth:P,patchedBlooms:F,patchedSnow:R,patchedGlass:z,patchedExteriorGlass:B,patchedStairGlass:V,patchedMirror:H,collapsedFoundationTris:U}),dispose:()=>{if(!G){G=!0;for(let e of b)e.customDepthMaterial=void 0;b.length=0,y.clear(),x.clear();for(let e of v)e.dispose();v.length=0,m.dispose(),S.clear(),C.length=0,w.length=0,T=null}}}}export{C as a,b as c,T as d,w as f,h as i,f as l,p as n,g as o,m as r,_ as s,Z as t,x as u};