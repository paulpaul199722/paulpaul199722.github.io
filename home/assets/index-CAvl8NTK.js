const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-DW1GV6i8.js","assets/vendor-postprocessing-CXwDNs0_.js","assets/vendor-three-core-DqZCyGsq.js"])))=>i.map(i=>d[i]);
import{At as e,B as t,Bn as n,D as r,Et as i,Fn as a,Gn as o,Mn as s,Mt as c,N as l,Ot as u,P as d,Pn as f,R as p,U as m,V as h,W as g,Wn as _,ar as v,bt as y,c as b,d as x,dt as S,f as C,g as w,ht as T,ir as E,jt as D,l as O,m as k,mt as A,nt as j,o as M,or as N,p as P,pt as F,rt as I,yt as ee,z as L,zn as R}from"./vendor-three-core-DqZCyGsq.js";import{a as te,i as ne,n as z,o as re,r as ie,t as B}from"./vendor-three-DzZHyG81.js";import{a as ae,i as oe,n as se,r as V,t as H}from"./cabin-shaders-BK1TTWFg.js";import{t as ce}from"./japan-world-Du_BSzIw.js";import{i as le,n as U,r as ue,t as de}from"./cabin-ui-CcSNR4Kk.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var W=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],G=oe.props.map(e=>e.nodeName),fe=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function K(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function q(e){return Array.isArray(e)?e:[e]}function J(e,t){return q(e.material).some(e=>t(e.name||``))}function Y(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||J(e,e=>e===`Mat_Int_Glass_Carafe`)}function X(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function pe(e,t){return t||Y(e)||X(e)?!0:J(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function me(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||J(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function he(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||J(e,e=>e===`Mat_Terrace_Tub_Water`)}function ge(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function _e(e,t,n){if(!(e instanceof ee)||ge(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new y({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var ve=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],ye=11.2,be=10.4;function xe(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof A?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Se(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof A)return r;let i=null;return r.traverse(e=>{!i&&e instanceof A&&(i=e)}),i}function Ce(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=q(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function we(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Te(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof _&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ee=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),De=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Oe=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),ke=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],Ae=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),je=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),Me=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),Ne=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),Z=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),Pe=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function Fe(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function Ie(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function Le(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=q(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Oe.has(t)||ke.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>Ae.has(e)))return!1;let t=Fe(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(Ee.has(e)||De.some(t=>e.startsWith(t)))return!1;let c=Fe(e,i);if(a.length>0){if(a.every(e=>Ne.has(e))||a.every(e=>Me.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>Z.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>je.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&Ie(c)||a.every(e=>!Pe.has(e))&&c&&c.min.y>=.27&&Ie(c))return!1}return!0}function Re(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function ze(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function Be(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,i=K(`models/nordic_cabin_mobile.glb`,e),a=K(`models/nordic_cabin.glb`,e),s=K(`textures/cabin_lightmap_mobile.webp`,e),c=K(`textures/cabin_lightmap.webp`,e),l=K(`textures/cabin_lightmap.png`,e),u=0,d=0,f=()=>{t&&t(Math.min(1,Math.max(0,u*.8+d*.2)))};await ie.ready;let m=new ne;m.setMeshoptDecoder(ie);let h=new o,[_,v]=await Promise.all([Re(m,r,i,a,e=>{u=e,f()}),ze(h,r,s,c,l,e=>{d=e,f()})]),y=_.gltf,b=_.variant,x=v.texture,S=v.variant;u=1,d=1,f(),x.name=`cabin_lightmap`,x.channel=1,x.colorSpace=``,x.flipY=!1,x.generateMipmaps=!0,x.minFilter=I,x.magFilter=j,x.wrapS=P,x.wrapT=P,x.needsUpdate=!0;let C=y.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let w={};for(let e of W){let t=C.getObjectByName(e);if(t)w[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new p;t.name=e,C.add(t),w[e]=t}}let T={};for(let e of G){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new p;t.name=e,C.add(t),T[e]=t}}let E=xe(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),D=xe(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),O=xe(T.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),k=xe(T.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),N=xe(T.Prop_Wall_Clock,C,`Clock_Hand_Hour`),ee=xe(T.Prop_Wall_Clock,C,`Clock_Hand_Minute`),L=xe(T.Prop_Wall_Clock,C,`Clock_Hand_Second`),R=Se(T.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),te=Se(T.Prop_Study_PC,C,`Emissive_PC_Screen_L`),z=Se(T.Prop_Study_PC,C,`Emissive_PC_Screen_R`),re=[];(T.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&re.push(e)}),re.sort((e,t)=>e.name.localeCompare(t.name));let B={};for(let e of fe)B[e]=[];let ae=[],se=new Set,V=[],H=new Set,ce=new Map,le=new Map,U=new Set,ue=new M,de=0;for(let e of W){let t=w[e],n=oe.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof A))return;let o=he(a),s=me(a),c=Y(a),l=X(a),u=pe(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=_e(t,le,U);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=_e(a.material,le,U);e!==a.material&&(a.material=e)}}let d=Ce(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),H.has(a)||(H.add(a),V.push(a));else if(d!==null||i){let e=d??`cove`;se.has(a)||(se.add(a),we(a,e,ce),B[e].push(a),ae.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of q(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of q(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&q(a.material).every(e=>e.transparent),i=!r&&Le(a,e,t,n.castShadow,ue);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of q(a.material))e.forceSinglePass=!0;i&&(de+=1)}})}let J=le.size;for(let e of U)e.dispose();U.clear();let ge=!1,Ee=null,De=[],Oe=new Float32Array,ke=new Float32Array,Ae=new F,je=new F,Me=T.Prop_Loft_Blinds??null;if(Me&&re.length>=4){let e=[];for(let t=0;t<re.length;t+=1){let n=re[t],r=null;n instanceof A?r=n:n.traverse(e=>{!r&&e instanceof A&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){Ee=new g(t.geometry,i,e.length),Ee.name=`Loft_Blinds_Slats_Instanced`,Ee.castShadow=!0,Ee.receiveShadow=!0,Ee.frustumCulled=!1,Me.add(Ee);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(de=Math.max(0,de-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}de+=1,De=e,Oe=new Float32Array(e.length),ke=new Float32Array(e.length),Oe.fill(NaN),ke.fill(NaN),ge=!0}}}let Ne=()=>{if(!Ee||!Me||De.length===0)return;let e=!1;for(let t=0;t<De.length;t+=1){let n=De[t].pivot,r=n.rotation.x,i=n.position.y,a=Oe[t],o=ke[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<De.length;e+=1){let{pivot:n,mesh:r}=De[e];n.parent===Me?(n.updateMatrix(),r===n?Ae.copy(n.matrix):r.parent===n?(r.updateMatrix(),Ae.multiplyMatrices(n.matrix,r.matrix)):(t||=(Me.updateMatrixWorld(!0),je.copy(Me.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),Ae.multiplyMatrices(je,r.matrixWorld))):(t||=(Me.updateMatrixWorld(!0),je.copy(Me.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),Ae.multiplyMatrices(je,r.matrixWorld)),Ee.setMatrixAt(e,Ae),Oe[e]=n.rotation.x,ke[e]=n.position.y}Ee.instanceMatrix.needsUpdate=!0};ge&&(Ne(),Ee?.computeBoundingBox(),Ee?.computeBoundingSphere());let Z=[],Pe=new Set,Fe=0;for(let e=0;e<ve.length;e+=1){let t=ve[e],n=T[t]??C.getObjectByName(t);n&&!Pe.has(n)&&(Pe.add(n),Z.push(n))}let Ie=new Set;for(let e=0;e<Z.length;e+=1)Z[e].traverse(e=>{e instanceof A&&e.visible&&!Ie.has(e)&&(Ie.add(e),Fe+=1)});let Be=!1,Ve=0,He=e=>{if(e===Be)return;Be=e;let t=!e;for(let e=0;e<Z.length;e+=1)Z[e].visible=t;Ve=e?Fe:0},Ue=(e,t,n)=>e!==`isometric`||n!==null?(He(!1),Ve):(!Be&&t>ye?He(!0):Be&&t<be&&He(!1),Ve),We=()=>Ve;w.Col_Walkable.visible=!1;let Ge=0;return C.traverse(e=>{e instanceof A&&!e.userData.skipLightmap&&!he(e)&&!me(e)&&e.geometry.hasAttribute(`uv1`)&&(Ge+=1)}),{gltf:y,root:C,lightmapTexture:x,groups:w,props:T,propAnimNodes:{vinylPlatter:E,vinylTonearm:D,pillBoxLid:O,weatherAnemometer:k,blindSlats:re,clockHandHour:N,clockHandMinute:ee,clockHandSecond:L,terraceTubWater:R,pcScreenLeft:te,pcScreenRight:z},emissives:B,emissiveMeshes:ae,mirrorMeshes:V,uv1MeshCount:Ge,shadowCasterCount:de,assetVariant:b,lightmapVariant:S,physicalDowngradedCount:J,blindInstanced:ge,updateLod:Ue,getLodCulledCount:We,syncBlindSlats:Ne,dispose:()=>{let e=new Set,t=new Set,n=new Set;x.dispose(),n.add(x),Ee?.dispose(),C.traverse(r=>{if(r instanceof A){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of q(r.material))Te(e,t,n)}})}}}var Ve=`kyoto-sky-detail-v1`,He=`
// [kyoto-sky-detail-v1] Feature-film matte-painting helpers (linear RGB pre-AgX)

// Normalized [0, 1] Henyey-Greenstein Mie forward-scattering phase function.
float kyotoMiePhase(float cosTheta, float g) {
  float d = max(1.0 + g * g - 2.0 * g * cosTheta, 1e-4);
  float base = (1.0 - g) / sqrt(d);
  return base * base * base;
}

// 2-octave jet-stream sheared & horizon-stratified high-altitude cirrus veil.
// Blends gentle overhead dome perspective with elevation-banded wispy filaments so clouds
// read as graceful horizontal twilight strata from EVERY 360-degree camera heading
// (zero closed ridge-contour loops and zero radial vanishing-point beams near the moon).
// Returns vec2(density, edgeTranslucency) in [0, 1] using strictly 2 noise taps.
vec2 kyotoCirrusFbm2(vec2 domePlane, float elev, float time) {
  vec2 drift1 = vec2(time * 0.0018, -time * 0.0005);
  vec2 drift2 = vec2(time * 0.0030, -time * 0.0008);

  // Octave 1: gently curved high-altitude cloud banks (near-isotropic in XZ -> zero radial streaks)
  vec2 p1 = vec2(
    domePlane.x * 0.78 + domePlane.y * 0.32,
    -domePlane.x * 0.32 + domePlane.y * 1.12
  );
  float oct1 = skyNoise2D(p1 + vec2(1.4, 3.2) + drift1);

  // Octave 2: elevation-stratified feathery cirrus wisps warped organically by Octave 1
  float horizCoord = dot(domePlane, vec2(0.82, -0.57)) * 1.25
    + dot(domePlane, vec2(0.57, 0.82)) * 0.55;
  vec2 p2 = vec2(
    horizCoord + (oct1 - 0.5) * 1.05,
    elev * 14.5 + dot(domePlane, vec2(0.45, 0.89)) * 0.65 - (oct1 - 0.5) * 0.85
  );
  float oct2 = skyNoise2D(p2 + vec2(6.8, 2.1) + drift2);

  float density = oct1 * 0.56 + oct2 * 0.44;
  // Feathered optical edge translucency: thin wisps glow brightly from below while thick cores stay deep
  float coreDepth = smoothstep(0.60, 0.84, density);
  float edgeTrans = smoothstep(0.47, 0.68, density) * (1.0 - 0.55 * coreDepth);
  return vec2(density, edgeTrans);
}

// Evaluates backlit high-altitude blue-hour cirrus clouds (warm peach-gold undersides near
// the rose-amber horizon, deep slate-indigo tops above -> soft sunlit wisps in daylight).
// Returns vec4(cirrusColorRgb, blendAlpha); outputs occlusion factor in [0, 1] for stars/moon.
vec4 kyotoEvalCirrusVeil(
  vec3 rd,
  float elev,
  float sunCos,
  float moonCos,
  float moonVis,
  vec3 zenithCol,
  vec3 midCol,
  vec3 horizonCol,
  vec3 sunGlowCol,
  vec3 moonTint,
  float sunGlowStrength,
  float dayFactor,
  float time,
  out float outCirrusOcc
) {
  // Curved spherical-cap projection gives realistic horizon foreshortening without harsh pinching
  vec2 domePlane = rd.xz / (elev + 0.285);
  vec2 cirrus = kyotoCirrusFbm2(domePlane, elev, time);
  float density = cirrus.x;
  float edgeTrans = cirrus.y;

  float shapeMask = smoothstep(0.49, 0.79, density);
  float elevMask = smoothstep(0.018, 0.082, elev) * smoothstep(0.56, 0.15, elev);
  outCirrusOcc = clamp(shapeMask * elevMask, 0.0, 1.0);
  if (outCirrusOcc <= 0.001) {
    return vec4(0.0);
  }

  // Deep slate-indigo upper cloud bodies at blue hour -> airy sky-pearl bodies in daylight
  vec3 nightUpperBody = mix(
    zenithCol * 0.88 + midCol * 0.18,
    midCol * 1.04,
    smoothstep(0.32, 0.055, elev)
  );
  vec3 dayUpperBody = mix(midCol * 0.88 + horizonCol * 0.20, horizonCol * 0.98, 0.58);
  vec3 cloudBody = mix(nightUpperBody, dayUpperBody, dayFactor);

  // Warm peach-gold undersides scaled cleanly to the active season's twilight warmth
  float sunWarmth = clamp((sunGlowCol.r - sunGlowCol.b) * 2.2, 0.0, 1.0);
  vec3 nightPeachUnderside = mix(
    sunGlowCol * 0.94,
    sunGlowCol * vec3(1.16, 1.08, 0.86) + vec3(0.044, 0.022, 0.007),
    sunWarmth
  );
  float sunForward = safePow(sunCos, mix(3.2, 2.4, dayFactor));
  vec3 daySunlitWisp = mix(
    vec3(0.78, 0.81, 0.85),
    sunGlowCol * 0.45 + vec3(0.47, 0.44, 0.39),
    0.36 + 0.48 * sunForward
  );
  vec3 litUnderside = mix(nightPeachUnderside, daySunlitWisp, dayFactor);

  // Grazing twilight rays illuminate lower cirrus bellies and thin translucent edges
  float horizonKiss = smoothstep(0.30, 0.032, elev);
  float nightUnderlit = clamp(
    (0.14 + 0.86 * sunForward) * horizonKiss * (0.42 + 0.58 * edgeTrans) * sunGlowStrength,
    0.0,
    0.88
  );
  float dayUnderlit = clamp(
    (0.50 + 0.50 * sunForward) * (0.54 + 0.46 * edgeTrans) * (0.64 + 0.36 * sunGlowStrength),
    0.0,
    0.92
  );
  vec3 cirrusCol = mix(cloudBody, litUnderside, mix(nightUnderlit, dayUnderlit, dayFactor));

  // Subtle cool silver-blue moonlight rim on cirrus wisps grazing the crescent moon
  float moonEff = min(moonVis, 1.25);
  float moonRim = kyotoMiePhase(moonCos, 0.72) * (0.45 + 0.55 * edgeTrans) * moonEff;
  cirrusCol += moonTint * moonRim * 0.11 * (1.0 - dayFactor);

  // Preserve crisp crescent moon silhouette where cirrus drifts across the lunar disc
  float moonClear = 1.0 - smoothstep(0.9980, 0.9997, moonCos) * 0.58 * min(moonVis, 1.0);
  float alpha = outCirrusOcc * mix(0.42, 0.38, dayFactor) * moonClear;
  return vec4(cirrusCol, alpha);
}

// Single spherical-cell astronomical star layer with power-law magnitude curve,
// stellar blackbody tinting, and airmass-weighted 2-harmonic gentle scintillation.
vec3 kyotoEvalStarLayer(
  vec3 skyDir,
  float gridScale,
  float threshold,
  float fluxBase,
  float fluxPeak,
  float elev,
  float time,
  float seedBias
) {
  vec3 starGrid = skyDir * gridScale;
  vec3 starCell = floor(starGrid);
  vec3 starLocal = fract(starGrid) - 0.5;
  float sSeed = skyHash13(starCell + vec3(seedBias));
  if (sSeed <= threshold) {
    return vec3(0.0);
  }

  vec3 jitter = vec3(
    skyHash13(starCell + vec3(13.1 + seedBias, 0.0, 0.0)),
    skyHash13(starCell + vec3(0.0, 29.7 + seedBias, 0.0)),
    skyHash13(starCell + vec3(0.0, 0.0, 47.3 + seedBias))
  ) - 0.5;
  float d = length(starLocal - jitter * 0.54);
  float magNorm = smoothstep(threshold, 0.9996, sSeed);
  float magPow = safePow(magNorm, 2.25);

  float coreRadius = mix(0.16, 0.22, magNorm);
  float pinpoint = smoothstep(coreRadius, 0.016, d);
  float aureole = smoothstep(0.36, 0.04, d) * safePow(magNorm, 3.0) * 0.20;
  float shape = pinpoint + aureole;
  if (shape <= 0.001) {
    return vec3(0.0);
  }

  // Calm at uTime = 0 (reducedMotion), gentle airmass-scaled scintillation when animated
  float airmassScint = mix(0.24, 0.09, smoothstep(0.08, 0.48, elev));
  float phaseA = sSeed * 193.7 + seedBias * 7.1;
  float phaseB = fract(sSeed * 43.17) * 6.2831853;
  float wave = 0.65 * sin(time * (0.85 + magNorm * 1.45) + phaseA)
    + 0.35 * sin(time * (1.65 + fract(sSeed * 19.3) * 1.55) + phaseB);
  float twinkle = 0.82 + airmassScint * (0.45 + 0.55 * magNorm) * wave;

  // Blackbody stellar color temperature (O/B blue-white -> A/F ivory -> K/M warm gold)
  float tempSeed = fract(sSeed * 137.31 + seedBias * 0.37);
  vec3 coolStar = vec3(0.72, 0.86, 1.00);
  vec3 whiteStar = vec3(0.96, 0.97, 1.00);
  vec3 warmStar = vec3(1.00, 0.87, 0.70);
  vec3 starTint = tempSeed < 0.5
    ? mix(coolStar, whiteStar, tempSeed * 2.0)
    : mix(whiteStar, warmStar, (tempSeed - 0.5) * 2.0);
  starTint *= vec3(
    1.0 + 0.04 * wave * airmassScint,
    1.0,
    1.0 - 0.04 * wave * airmassScint
  );

  float flux = fluxBase + fluxPeak * magPow;
  return starTint * shape * flux * twinkle;
}

// Evaluates 2-layer astronomical twilight starfield with sunset, moon-corona & cirrus occlusion.
vec3 kyotoEvalCelestialStars(
  vec3 skyDir,
  float elev,
  float azSun,
  float horizMask,
  float moonCos,
  float moonVis,
  float cirrusOcc,
  float nightVis,
  float starVisibility,
  float time
) {
  float starAltMask = smoothstep(0.07, 0.25, elev);
  float glareSuppress = (1.0 - clamp(azSun * horizMask * 1.45, 0.0, 0.92))
    * (1.0 - kyotoMiePhase(moonCos, 0.86) * 0.78 * min(moonVis, 1.0))
    * (1.0 - cirrusOcc * 0.76);
  float starWeight = starAltMask * glareSuppress * nightVis * starVisibility;
  if (starWeight <= 0.004) {
    return vec3(0.0);
  }

  vec3 stars = kyotoEvalStarLayer(skyDir, 144.0, 0.978, 0.10, 0.66, elev, time, 0.0);
  if (elev > 0.14) {
    float highMask = smoothstep(0.14, 0.34, elev);
    stars += kyotoEvalStarLayer(skyDir, 232.0, 0.989, 0.05, 0.14, elev, time * 0.72, 19.3) * highMask;
  }
  return stars * starWeight;
}

// Evaluates crisp crescent moon (with subtle lunar maria & cool earthshine) plus
// physical Mie-like silver-blue corona halo & moist-air diffraction ring (tsuki-gasa).
vec3 kyotoEvalMoonCorona(
  vec3 skyDir,
  vec3 moonDir,
  float elev,
  float moonCos,
  float moonVis,
  float cirrusOcc,
  vec3 moonTint
) {
  float elevFade = smoothstep(-0.02, 0.06, elev);
  if (elevFade <= 0.001) {
    return vec3(0.0);
  }

  // Soft high-end compression so Winter uMoonStrength (1.38) glows crisply without washout
  float moonEff = min(moonVis, 1.0) + max(moonVis - 1.0, 0.0) * 0.35;
  float oneMinusCos = max(1.0 - moonCos, 0.0);
  float moonAng = sqrt(2.0 * oneMinusCos);

  float aureoleCore = kyotoMiePhase(moonCos, 0.972) * 0.21;
  float mieMid = kyotoMiePhase(moonCos, 0.895) * 0.064;
  float mieWide = kyotoMiePhase(moonCos, 0.720) * 0.024;
  float ringDelta = (moonAng - 0.108) / 0.058;
  float coronaRing = exp(-ringDelta * ringDelta) * 0.015;
  float hazeBoost = 1.0 + cirrusOcc * 0.34;

  vec3 innerHaloCol = mix(moonTint, vec3(0.96, 0.98, 1.00), 0.28);
  vec3 silverBlueCorona = moonTint * vec3(0.76, 0.91, 1.16);
  vec3 radiance = innerHaloCol * aureoleCore
    + silverBlueCorona * (mieMid + mieWide + coronaRing) * hazeBoost;

  float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
  if (moonDisc > 0.001) {
    vec3 sideRaw = cross(vec3(0.0, 1.0, 0.0), moonDir);
    vec3 moonSide = length(sideRaw) > 1e-4 ? normalize(sideRaw) : vec3(1.0, 0.0, 0.0);
    vec3 moonUp = normalize(cross(moonDir, moonSide));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0124 + moonUp * 0.0046);
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.90), 0.0, 1.0);

    vec2 discUv = vec2(dot(skyDir, moonSide), dot(skyDir, moonUp)) * 120.0;
    float maria = 0.88 + 0.12 * skyNoise2D(discUv + vec2(3.1, 7.4));
    vec3 litDiscCol = mix(moonTint, vec3(0.98, 0.97, 0.94), 0.30);
    radiance += litDiscCol * (crescent * 0.64 * maria)
      + silverBlueCorona * (moonDisc * (1.0 - crescent) * 0.038);
  }

  return radiance * moonEff * elevFade;
}

// 360-degree seamless drifting Kyoto valley mist ribbon density using unit-circle coordinates.
float kyotoMistRibbonSample(
  vec2 layerDir,
  float elev,
  float bandCenter,
  float bandHalfWidth,
  float time,
  float speedScale,
  vec2 seedOffset
) {
  vec2 driftA = vec2(time * 0.0042 * speedScale, -time * 0.0018 * speedScale);
  vec2 driftB = vec2(-time * 0.0026 * speedScale, time * 0.0031 * speedScale);
  float swell = skyNoise2D(layerDir * 2.6 + seedOffset + driftA);
  float wisp = skyNoise2D(
    layerDir * 5.4 + seedOffset * 1.7 + driftB + vec2(elev * 24.0, -elev * 14.0)
  );
  float ribbonCenter = bandCenter + (swell - 0.5) * (bandHalfWidth * 0.55);
  float distNorm = (elev - ribbonCenter) / max(bandHalfWidth, 0.004);
  float verticalEnv = exp(-distNorm * distNorm);
  float filament = smoothstep(0.28, 0.80, swell * 0.48 + wisp * 0.52);
  return verticalEnv * (0.22 + 0.78 * filament);
}

// Moonlit silver-blue Kyoto valley mist (night) transitioning to sunlit mountain haze (day).
vec3 kyotoMistRibbonTint(
  vec2 layerDir,
  vec2 sunXZ,
  vec2 moonXZ,
  vec3 baseMistCol,
  vec3 sunGlowCol,
  vec3 moonTint,
  float sunGlowStrength,
  float moonStrength,
  float dayFactor
) {
  float sunPass = safePow(max(dot(layerDir, sunXZ), 0.0), 3.4) * sunGlowStrength;
  float moonSide = safePow(max(dot(layerDir, moonXZ), 0.0), 2.6) * min(moonStrength, 1.25);
  vec3 moonMistCol = mix(
    baseMistCol,
    baseMistCol * 0.72 + moonTint * vec3(0.055, 0.072, 0.105),
    clamp(0.32 + 0.68 * moonSide, 0.0, 1.0)
  );
  vec3 dayMistCol = mix(
    baseMistCol,
    baseMistCol * 1.10 + vec3(0.028, 0.032, 0.040),
    0.45
  );
  vec3 mistCol = mix(moonMistCol, dayMistCol, dayFactor);
  mistCol += sunGlowCol * sunPass * mix(0.11, 0.075, dayFactor);
  return mistCol;
}
`,Ue=`  // Wispy backlit high-altitude blue-hour cirrus veil (peach-gold undersides -> sunlit morning wisps)
  float kyotoMoonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  float kyotoCirrusOcc = 0.0;
  if (elev > 0.015 && elev < 0.64) {
    vec4 cirrusVeil = kyotoEvalCirrusVeil(
      rd,
      elev,
      sunCos,
      moonCos,
      kyotoMoonVis,
      uZenithColor,
      uMidColor,
      uHorizonColor,
      uSunGlowColor,
      uMoonTint,
      uSunGlowStrength,
      uDayFactor,
      uTime,
      kyotoCirrusOcc
    );
    col = mix(col, cirrusVeil.rgb, cirrusVeil.a);
  }`,We=`  // --- 2. Astronomical Upper-Sky Twilight Stars & Gentle Scintillation (fade cleanly in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    col += kyotoEvalCelestialStars(
      skyDir,
      elev,
      azSun,
      horizMask,
      moonCos,
      kyotoMoonVis,
      kyotoCirrusOcc,
      nightVis,
      uStarVisibility,
      uTime
    );
  }`,Ge=`  // --- 3. Crescent Moon & Physical Mie-Like Silver-Blue Atmospheric Corona Halo ---
  float moonVis = kyotoMoonVis;
  if (moonVis > 0.005 && elev > -0.02) {
    col += kyotoEvalMoonCorona(
      skyDir,
      moonDir,
      elev,
      moonCos,
      moonVis,
      kyotoCirrusOcc,
      uMoonTint
    );
  }`,Ke=`    // Saddle Mist Ribbon A: slow drifting moonlit mist cradled strictly below Layer 3 crests & above Layer 2 saddles
    if (elev > -0.008 && elev < 0.180) {
      float fmFloorGuard = smoothstep(-0.008, 0.016, elev);
      float fmCrestCap = smoothstep(rFar - 0.002, rFar - 0.036, elev);
      float fmSaddlePool = 0.54 + 0.46 * smoothstep(0.145, 0.030, rMid);
      float fmBandCenter = max(0.010, rMid + 0.004);
      float fmRibbon = kyotoMistRibbonSample(
        midDir,
        elev,
        fmBandCenter,
        0.022,
        uTime,
        1.0,
        vec2(2.7, 5.1)
      );
      float fmAlpha = fmRibbon * fmFloorGuard * fmCrestCap * fmSaddlePool * mix(0.44, 0.40, uDayFactor);
      if (fmAlpha > 0.002) {
        vec3 fmMistCol = kyotoMistRibbonTint(
          midDir,
          sunXZ,
          moonXZ,
          ridgeVeilMist,
          uSunGlowColor,
          uMoonTint,
          uSunGlowStrength,
          uMoonStrength,
          uDayFactor
        );
        col = mix(col, fmMistCol, fmAlpha);
      }
    }
`,qe=`    // Saddle Mist Ribbon B: closer parallax translucent mist nestled strictly below Layer 2 crests & above Layer 1
    if (elev > -0.008 && elev < 0.140) {
      float mnFloorGuard = smoothstep(-0.008, 0.015, elev);
      float mnCrestCap = smoothstep(rMid - 0.002, rMid - 0.030, elev);
      float mnSaddlePool = 0.50 + 0.50 * smoothstep(0.108, 0.020, rNear);
      float mnBandCenter = max(0.008, rNear + 0.003);
      float mnRibbon = kyotoMistRibbonSample(
        nearDir,
        elev,
        mnBandCenter,
        0.018,
        uTime,
        1.45,
        vec2(11.9, 8.3)
      );
      float mnAlpha = mnRibbon * mnFloorGuard * mnCrestCap * mnSaddlePool * mix(0.38, 0.34, uDayFactor);
      if (mnAlpha > 0.002) {
        vec3 mnBaseMist = mix(valleyMistCol, ridgeVeilMist, 0.48);
        vec3 mnMistCol = kyotoMistRibbonTint(
          nearDir,
          sunXZ,
          moonXZ,
          mnBaseMist,
          uSunGlowColor,
          uMoonTint,
          uSunGlowStrength,
          uMoonStrength,
          uDayFactor
        );
        col = mix(col, mnMistCol, mnAlpha);
      }
    }
`,Je=`      // Soft misty forest trough veil hovering above horizon without lifting the dark floor
      float nearFloorGuard = smoothstep(-0.008, 0.016, elev);
      float troughRibbon = exp(-safePow(abs(elev - 0.010) / 0.036, 2.0))
        * (0.62 + 0.38 * mistWispSoft)
        * nearFloorGuard;
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.32, 0.40, uDayFactor));`,Ye={helpersBefore:`void main() {`,cirrusBlock:`  // Painterly wispy twilight stratocumulus streaks catching warm sunset underglow near WNW
  if (elev > 0.015 && elev < 0.62) {
    vec2 cloudUv = rd.xz / (elev + 0.15) * vec2(0.42, 0.68) + vec2(uTime * 0.0020, -uTime * 0.0008);
    float cShape = cloudFbm(cloudUv);
    float cMask = smoothstep(0.46, 0.84, cShape)
      * smoothstep(0.015, 0.10, elev)
      * smoothstep(0.54, 0.18, elev);
    float cloudSunLit = safePow(sunCos, 4.2) * smoothstep(0.24, 0.03, elev) * uSunGlowStrength;
    vec3 coolCloud = mix(uMidColor, uHorizonColor, mix(0.30, 0.78, uDayFactor));
    vec3 litCloud = mix(coolCloud, uSunGlowColor, clamp(cloudSunLit * mix(0.82, 0.52, uDayFactor), 0.0, 0.85));
    col = mix(col, litCloud, cMask * mix(0.32, 0.26, uDayFactor));
  }`,starsBlock:`  // --- 2. Twinkling Upper-Sky Twilight Stars (fade cleanly to 0 in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    float starAltMask = smoothstep(0.07, 0.24, elev);
    float glareSuppress = 1.0 - clamp(azSun * horizMask * 1.4, 0.0, 0.90);
    vec3 starGrid = skyDir * 154.0;
    vec3 starCell = floor(starGrid);
    vec3 starLocal = fract(starGrid) - 0.5;
    float sSeed = skyHash13(starCell);
    if (sSeed > 0.985) {
      vec3 jitter = vec3(
        skyHash13(starCell + vec3(13.1, 0.0, 0.0)),
        skyHash13(starCell + vec3(0.0, 29.7, 0.0)),
        skyHash13(starCell + vec3(0.0, 0.0, 47.3))
      ) - 0.5;
      float d = length(starLocal - jitter * 0.52);
      float pinpoint = smoothstep(0.22, 0.02, d);
      float mag = smoothstep(0.985, 0.9995, sSeed);
      float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + mag * 2.4) + sSeed * 120.0);
      vec3 starTint = mix(vec3(0.76, 0.87, 1.0), vec3(1.0, 0.92, 0.80), fract(sSeed * 91.7));
      col += starTint * pinpoint * (0.20 + 0.52 * mag) * twinkle * starAltMask * glareSuppress * nightVis * uStarVisibility;
    }
  }`,moonBlock:`  // --- 3. Luminous Twilight Moon & Soft Silvery Atmospheric Halo ---
  float moonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  if (moonVis > 0.005 && elev > -0.02) {
    float moonHaloWide = safePow(moonCos, 22.0) * 0.095;
    float moonHaloInner = safePow(moonCos, 180.0) * 0.24;
    float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
    vec3 moonSide = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0122 + vec3(0.0, 0.0045, 0.0));
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.88), 0.0, 1.0);
    float discGlow = crescent * 0.62 + moonDisc * 0.05;
    col += uMoonTint * (moonHaloWide + moonHaloInner + discGlow) * moonVis * smoothstep(-0.02, 0.06, elev);
  }`,midRidgeBefore:`    // Layer 2: Mid misty ridge with luminous Kyoto valley-mist separation`,nearRidgeBefore:`    // Layer 1: Near pine-shadow foothill ridge with soft misty valley ribbons at its base`,nearTroughBlock:`      // Soft misty forest trough veil hovering gently around elev = -0.02..+0.03
      float troughRibbon = exp(-safePow(abs(elev - 0.004) / 0.048, 2.0)) * (0.65 + 0.35 * mistWispSoft);
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.36, 0.44, uDayFactor));`},Xe=`[${Ve}]`;function Ze(e){if(e.includes(Xe))return{fragmentShader:e,applied:!0,matchedAnchors:Object.keys(Ye),missingAnchors:[]};let t=[],n=[];for(let[r,i]of Object.entries(Ye))e.includes(i)?t.push(r):n.push(r);if(n.length>0)return{fragmentShader:e,applied:!1,matchedAnchors:t,missingAnchors:n};let r=e;return r=r.replace(Ye.helpersBefore,`${He}\n${Ye.helpersBefore}`),r=r.replace(Ye.cirrusBlock,Ue),r=r.replace(Ye.starsBlock,We),r=r.replace(Ye.moonBlock,Ge),r=r.replace(Ye.midRidgeBefore,`${Ke}\n${Ye.midRidgeBefore}`),r=r.replace(Ye.nearRidgeBefore,`${qe}\n${Ye.nearRidgeBefore}`),r=r.replace(Ye.nearTroughBlock,Je),{fragmentShader:r,applied:!0,matchedAnchors:t,missingAnchors:[]}}function Qe(e){return Ze(e).fragmentShader}var $e=`
varying vec3 vWorldDir;

void main() {
  vec3 dir = normalize(position);
  vWorldDir = dir;
  // Orient the infinite world-space sky sphere around the camera and pin clip depth
  // cleanly inside [0, 1) so camera.far (180m) never clips the r = 185m sky dome.
  vec3 viewDir = mat3(viewMatrix) * (dir * 100.0);
  vec4 clipPos = projectionMatrix * vec4(viewDir, 1.0);
  gl_Position = vec4(clipPos.xy, clipPos.w * 0.9999, clipPos.w);
}
`,et=`
uniform vec3 uZenithColor;
uniform vec3 uMidColor;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uMountainNear;
uniform vec3 uMountainMid;
uniform vec3 uMountainFar;
uniform vec3 uNadirColor;
uniform vec3 uMoonTint;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform float uSunGlowStrength;
uniform float uMoonStrength;
uniform float uStarVisibility;
uniform float uDayFactor;
uniform float uTime;

varying vec3 vWorldDir;

float safePow(float x, float p) {
  return x > 0.0 ? pow(x, p) : 0.0;
}

float skyHash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float skyHash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float skyNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = skyHash12(i);
  float b = skyHash12(i + vec2(1.0, 0.0));
  float c = skyHash12(i + vec2(0.0, 1.0));
  float d = skyHash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Smooth 4-octave forested Kyoto Arashiyama mountain ridge evaluated on the unit circle
// so the 360-degree skyline is 100% seamless with zero +/-PI wrap discontinuity.
float ridgeFbm(vec2 dirXZ, float freq, vec2 seedOffset) {
  vec2 p = dirXZ * freq + seedOffset;
  float sum = 0.0;
  float amp = 0.52;
  float norm = 0.0;
  for (int i = 0; i < 4; i++) {
    float n = skyNoise2D(p);
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    float softHill = mix(n, ridge * ridge, 0.42);
    sum += softHill * amp;
    norm += amp;
    p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.06 + vec2(3.7, 1.9);
    amp *= 0.48;
  }
  return sum / norm;
}

float cloudFbm(vec2 p) {
  float a = skyNoise2D(p);
  float b = skyNoise2D(mat2(0.80, -0.60, 0.60, 0.80) * p * 2.15 + vec2(7.3, 4.1));
  return a * 0.64 + b * 0.36;
}

void main() {
  vec3 rd = normalize(vWorldDir);

  // Subtle valley-bowl horizon dip ONLY when flying high above the estate (camY > 3.5m),
  // keeping low/eye-level views at exact geometric horizon while framing distant Arashiyama
  // peaks & twilight glow gracefully in high aerial panorama shots.
  float aerialDip = clamp((cameraPosition.y - 3.5) * 0.014, 0.0, 0.165);
  float elev = rd.y + aerialDip;

  vec2 horiz = rd.xz;
  float hLen = length(horiz);
  vec2 horizDir = hLen > 1e-4 ? horiz / hLen : vec2(0.0, -1.0);
  vec3 skyDir = normalize(vec3(rd.x, elev, rd.z));

  vec3 sunDir = normalize(uSunDir);
  vec3 moonDir = normalize(uMoonDir);
  vec2 sunXZ = normalize(sunDir.xz + vec2(1e-5, 0.0));
  vec2 moonXZ = normalize(moonDir.xz + vec2(1e-5, 0.0));

  float up = clamp(elev, 0.0, 1.0);
  float sunCos = max(dot(skyDir, sunDir), 0.0);
  float moonCos = max(dot(skyDir, moonDir), 0.0);

  // --- 1. Blue-Hour Rayleigh / Mie Kyoto Twilight Sky Gradient ---
  // Tighter elevation transition puts deep cobalt-indigo zenith (night) & crisp Kyoto cerulean (day)
  // squarely in the upper third of hero camera angles while keeping a delicate misty horizon band.
  vec3 col = mix(uMidColor, uZenithColor, safePow(clamp(up * mix(1.95, 2.25, uDayFactor), 0.0, 1.0), 0.76));
  float horizonScatter = safePow(1.0 - up, mix(6.4, 7.4, uDayFactor));
  col = mix(col, uHorizonColor, horizonScatter * mix(0.84, 0.86, uDayFactor));

  // Localized West-Northwest directional sunset / morning sun Mie afterglow
  // Tightly hugged to the WNW horizon valley pass so the upper twilight sky stays pure cobalt-indigo
  // and the morning daylight zenith stays luminous Kyoto cerulean blue without turning grey.
  float azSun = safePow(sunCos, mix(5.8, 5.2, uDayFactor));
  float horizMask = exp(-max(elev, 0.0) * mix(13.5, 11.0, uDayFactor)) * smoothstep(-0.12, 0.025, elev);
  float bandPeak = exp(-safePow(abs(elev - mix(0.042, 0.055, uDayFactor)) / mix(0.055, 0.075, uDayFactor), 2.0));
  float mieCore = safePow(sunCos, mix(18.0, 22.0, uDayFactor)) * bandPeak * smoothstep(-0.08, 0.02, elev);
  col += uSunGlowColor * (azSun * horizMask * mix(0.42, 0.24, uDayFactor)
    + mieCore * mix(0.48, 0.34, uDayFactor)) * uSunGlowStrength;

  // Painterly wispy twilight stratocumulus streaks catching warm sunset underglow near WNW
  if (elev > 0.015 && elev < 0.62) {
    vec2 cloudUv = rd.xz / (elev + 0.15) * vec2(0.42, 0.68) + vec2(uTime * 0.0020, -uTime * 0.0008);
    float cShape = cloudFbm(cloudUv);
    float cMask = smoothstep(0.46, 0.84, cShape)
      * smoothstep(0.015, 0.10, elev)
      * smoothstep(0.54, 0.18, elev);
    float cloudSunLit = safePow(sunCos, 4.2) * smoothstep(0.24, 0.03, elev) * uSunGlowStrength;
    vec3 coolCloud = mix(uMidColor, uHorizonColor, mix(0.30, 0.78, uDayFactor));
    vec3 litCloud = mix(coolCloud, uSunGlowColor, clamp(cloudSunLit * mix(0.82, 0.52, uDayFactor), 0.0, 0.85));
    col = mix(col, litCloud, cMask * mix(0.32, 0.26, uDayFactor));
  }

  // --- 2. Twinkling Upper-Sky Twilight Stars (fade cleanly to 0 in daylight) ---
  float nightVis = smoothstep(0.44, 0.0, uDayFactor);
  if (nightVis > 0.005 && elev > 0.07) {
    float starAltMask = smoothstep(0.07, 0.24, elev);
    float glareSuppress = 1.0 - clamp(azSun * horizMask * 1.4, 0.0, 0.90);
    vec3 starGrid = skyDir * 154.0;
    vec3 starCell = floor(starGrid);
    vec3 starLocal = fract(starGrid) - 0.5;
    float sSeed = skyHash13(starCell);
    if (sSeed > 0.985) {
      vec3 jitter = vec3(
        skyHash13(starCell + vec3(13.1, 0.0, 0.0)),
        skyHash13(starCell + vec3(0.0, 29.7, 0.0)),
        skyHash13(starCell + vec3(0.0, 0.0, 47.3))
      ) - 0.5;
      float d = length(starLocal - jitter * 0.52);
      float pinpoint = smoothstep(0.22, 0.02, d);
      float mag = smoothstep(0.985, 0.9995, sSeed);
      float twinkle = 0.72 + 0.28 * sin(uTime * (1.2 + mag * 2.4) + sSeed * 120.0);
      vec3 starTint = mix(vec3(0.76, 0.87, 1.0), vec3(1.0, 0.92, 0.80), fract(sSeed * 91.7));
      col += starTint * pinpoint * (0.20 + 0.52 * mag) * twinkle * starAltMask * glareSuppress * nightVis * uStarVisibility;
    }
  }

  // --- 3. Luminous Twilight Moon & Soft Silvery Atmospheric Halo ---
  float moonVis = uMoonStrength * smoothstep(0.76, 0.0, uDayFactor);
  if (moonVis > 0.005 && elev > -0.02) {
    float moonHaloWide = safePow(moonCos, 22.0) * 0.095;
    float moonHaloInner = safePow(moonCos, 180.0) * 0.24;
    float moonDisc = smoothstep(0.99968, 0.99983, moonCos);
    vec3 moonSide = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
    vec3 crescentOffset = normalize(moonDir + moonSide * 0.0122 + vec3(0.0, 0.0045, 0.0));
    float crescentCut = smoothstep(0.99963, 0.99978, dot(skyDir, crescentOffset));
    float crescent = clamp(moonDisc * (1.0 - crescentCut * 0.88), 0.0, 1.0);
    float discGlow = crescent * 0.62 + moonDisc * 0.05;
    col += uMoonTint * (moonHaloWide + moonHaloInner + discGlow) * moonVis * smoothstep(-0.02, 0.06, elev);
  }

  // --- 4. Three Layered Misty Distant Kyoto Arashiyama Mountain Ridges (-0.02..+0.19) ---
  // Valley mist color synchronized directly with scene.fog so distant trees melt seamlessly.
  vec3 valleyMistCol = mix(uHorizonColor, uMountainNear, mix(0.42, 0.22, uDayFactor));
  vec3 ridgeVeilMist = mix(uHorizonColor, uMountainFar, mix(0.18, 0.14, uDayFactor));

  if (elev < 0.22 && elev > -0.36) {
    // True multi-plane 3D parallax across the 3 receding Arashiyama mountain ranges
    vec2 farDir = normalize(horizDir * 340.0 + cameraPosition.xz);
    vec2 midDir = normalize(horizDir * 210.0 + cameraPosition.xz);
    vec2 nearDir = normalize(horizDir * 130.0 + cameraPosition.xz);

    // Scenic Arashiyama river-valley saddle opening toward the WNW sunset glow
    float passFar = 1.0 - 0.34 * safePow(max(dot(farDir, sunXZ), 0.0), 3.2);
    float passMid = 1.0 - 0.42 * safePow(max(dot(midDir, sunXZ), 0.0), 2.8);
    float passNear = 1.0 - 0.50 * safePow(max(dot(nearDir, sunXZ), 0.0), 2.4);

    float rFar = (0.002 + 0.190 * ridgeFbm(farDir, 2.35, vec2(4.2, 1.7))) * passFar;
    float rMid = (-0.006 + 0.152 * ridgeFbm(midDir, 3.10, vec2(11.3, 6.9))) * passMid;
    float canopyMicro = 0.0042 * (skyNoise2D(nearDir * 26.0 + vec2(2.1, 5.4)) - 0.5);
    float rNear = max(0.008, (-0.010 + 0.114 * ridgeFbm(nearDir, 4.15, vec2(19.4, 14.2))) * passNear + canopyMicro);

    // Subtle drifting Kyoto valley mist strata softening the lower forested foothills
    float mistWisp = skyNoise2D(vec2(horizDir.x * 3.8 + horizDir.y * 2.4 + uTime * 0.004, elev * 14.0 + 1.3));
    float mistWispSoft = smoothstep(0.30, 0.78, mistWisp);

    // Layer 3: Farthest Arashiyama range (strongest aerial perspective haze)
    float mFarMask = smoothstep(rFar + 0.0055, rFar - 0.0040, elev);
    if (mFarMask > 0.001) {
      float crestProx = smoothstep(rFar - 0.055, rFar, elev);
      vec3 farCol = mix(uMountainFar, uHorizonColor, mix(0.42, 0.54, uDayFactor));
      farCol += uSunGlowColor * safePow(max(dot(farDir, sunXZ), 0.0), 4.5) * crestProx * mix(0.16, 0.10, uDayFactor) * uSunGlowStrength;
      float baseMist = exp(-max(elev + 0.01, 0.0) * 16.0) * mix(0.42, 0.50, uDayFactor);
      farCol = mix(farCol, ridgeVeilMist, baseMist);
      col = mix(col, farCol, mFarMask * mix(0.86, 0.78, uDayFactor));
    }

    // Layer 2: Mid misty ridge with luminous Kyoto valley-mist separation
    float mMidMask = smoothstep(rMid + 0.0045, rMid - 0.0032, elev);
    if (mMidMask > 0.001) {
      float crestRim = smoothstep(rMid - 0.032, rMid, elev);
      vec3 midCol = mix(uMountainMid, uHorizonColor, mix(0.18, 0.30, uDayFactor));
      midCol += uSunGlowColor * safePow(max(dot(midDir, sunXZ), 0.0), 5.0) * crestRim * 0.09 * uSunGlowStrength;
      midCol += uMoonTint * safePow(max(dot(midDir, moonXZ), 0.0), 4.0) * crestRim * 0.05 * uMoonStrength * (1.0 - uDayFactor);
      float valleyFog = smoothstep(rMid, rMid - 0.068, elev) * mix(0.36, 0.42, uDayFactor) * (0.78 + 0.22 * mistWispSoft);
      midCol = mix(midCol, ridgeVeilMist, valleyFog);
      col = mix(col, midCol, mMidMask * 0.94);
    }

    // Layer 1: Near pine-shadow foothill ridge with soft misty valley ribbons at its base
    float mNearMask = smoothstep(rNear + 0.0038, rNear - 0.0028, elev);
    if (mNearMask > 0.001) {
      float slopeShade = smoothstep(rNear - 0.055, rNear, elev);
      vec3 nearCol = mix(uMountainNear * 0.76, uMountainNear, slopeShade);
      // Soft misty forest trough veil hovering gently around elev = -0.02..+0.03
      float troughRibbon = exp(-safePow(abs(elev - 0.004) / 0.048, 2.0)) * (0.65 + 0.35 * mistWispSoft);
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.36, 0.44, uDayFactor));
      col = mix(col, nearCol, mNearMask);
    }
  }

  // --- 5. Ground Hemisphere Below Horizon (velvety seamless valley floor mist) ---
  float belowMask = smoothstep(0.006, -0.24, elev);
  if (belowMask > 0.001) {
    vec3 valleyFloor = mix(valleyMistCol * mix(0.74, 0.88, uDayFactor), uNadirColor, smoothstep(-0.02, -0.34, elev));
    col = mix(col, valleyFloor, belowMask);
  }

  // --- 6. Triangular Linear Dither (0.6/255) & Bloom-Safe Radiance Clamp ---
  float n1 = skyHash12(gl_FragCoord.xy);
  float n2 = skyHash12(gl_FragCoord.xy + vec2(17.13, 41.71));
  col += (n1 - n2) * (0.6 / 255.0);

  // Stay strictly below selective bloom threshold (1.02) so sky never blooms
  col = clamp(col, vec3(0.0), vec3(mix(0.84, 0.94, uDayFactor)));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function tt(e){return e<0?0:e>1?1:e}function Q(e){let t=tt(e);return t*t*(3-2*t)}function nt(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=Q(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function rt(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function it(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function at(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function ot(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new x(e);return n.name=`bollard_pool_radial`,n.colorSpace=s,n.wrapS=P,n.wrapT=P,n.needsUpdate=!0,n}function st(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new x(e);return n.name=`plinth_contact_shadow`,n.colorSpace=s,n.wrapS=P,n.wrapT=P,n.needsUpdate=!0,n}var $=`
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
`,ct=`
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
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,lt=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function ut(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=pt(n,new v);t.push(e)}else for(let e of se.soffitDownlights)t.push(new v(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=pt(t,new v);n.push(e)}else for(let e of lt)n.push(new v(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),o=new w(1,1,24,1,!0);o.translate(0,-.5,0);let s=new Float32Array(r*2),c=new m(s,2);o.setAttribute(`aConeMeta`,c);let l={uApexColor:{value:new k(`#ffd498`)},uBaseColor:{value:new k(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},u=new a({name:`Mat_Volumetric_Light_Cones`,vertexShader:$,fragmentShader:ct,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new g(o,u,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new i,p=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(p,f.matrix),s[p*2]=0,s[p*2+1]=a,p+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(p,f.matrix),s[p*2]=1,s[p*2+1]=.95,p+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(p,f.matrix),s[p*2]=1,s[p*2+1]=.82,p+=1;return d.count=p,d.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:d,uniforms:l,dispose:()=>{o.dispose(),u.dispose()}}}var dt=`
attribute vec4 aHaloMeta;

uniform vec4 uGroupDriveA; // x=hearth, y=bollard, z=stringBulbs, w=sconces
uniform vec2 uGroupDriveB; // x=atriumPendant, y=deckLantern

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float weight = aHaloMeta.w;

  float groupDrive = uGroupDriveA.x;
  if (groupId > 4.5) {
    groupDrive = uGroupDriveB.y;
  } else if (groupId > 3.5) {
    groupDrive = uGroupDriveB.x;
  } else if (groupId > 2.5) {
    groupDrive = uGroupDriveA.w;
  } else if (groupId > 1.5) {
    groupDrive = uGroupDriveA.z;
  } else if (groupId > 0.5) {
    groupDrive = uGroupDriveA.y;
  }

  vIntensity = groupDrive * weight;
  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;

  // Pull billboard slightly toward camera (6cm) so bulb/sconce mesh never self-occludes halo
  // while solid walls, roof, and trees still depth-occlude it accurately.
  vec3 billboardCenter = centerWorld + viewDir * min(0.075, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float effRadius = radius * (0.86 + 0.18 * clamp(groupDrive, 0.0, 1.4));

  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,ft=`
uniform vec3 uWarmAmber;
uniform vec3 uFireAmber;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;

void main() {
  if (vIntensity <= 0.002) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  // Dual-lobe optical bloom PSF: warm core + silky exponential outer halo with clean edge feather.
  float edgeFeather = smoothstep(1.0, 0.42, r2);
  float radial = (exp(-r2 * 6.8) * 0.62 + exp(-r2 * 2.35) * 0.38) * edgeFeather;
  float alpha = min(0.48, radial * vIntensity);
  if (alpha <= 0.001) discard;

  vec3 col = mix(uWarmAmber, uFireAmber, vColorMix);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function pt(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function mt(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[pt(e,new v)];let r=t*t,i=e.matrixWorld,a=new v,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new v(e.cx,e.cy,e.cz))}function ht(t){t.root.updateMatrixWorld(!0);let n=[];if(t.emissives.flames.length>0){let e=pt(t.emissives.flames[0],new v);e.x+=.14,n.push({pos:e,groupId:0,radius:.95,colorMix:1,weight:.34})}else n.push({pos:new v(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(t.emissives.bollard.length>1)for(let e of t.emissives.bollard){let t=pt(e,new v);n.push({pos:t,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of se.gardenBollards)n.push({pos:new v(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(t.emissives.stringBulbs.length===1){let e=mt(t.emissives.stringBulbs[0],.14);for(let t of e)n.push({pos:t,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let e of t.emissives.stringBulbs){let t=pt(e,new v);n.push({pos:t,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(t.emissives.sconces.length>=3)for(let e of t.emissives.sconces){let t=pt(e,new v);n.push({pos:t,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of lt)n.push({pos:new v(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(t.emissives.atriumPendant.length>0){let e=pt(t.emissives.atriumPendant[0],new v);n.push({pos:e,groupId:4,radius:.78,colorMix:0,weight:.18})}if(t.emissives.deckLantern.length>0){let e=pt(t.emissives.deckLantern[0],new v);n.push({pos:e,groupId:5,radius:.38,colorMix:.22,weight:.24})}let r=Math.max(1,n.length),o=new e(1,1),s=new Float32Array(r*4),c=new m(s,4);o.setAttribute(`aHaloMeta`,c);let l={uWarmAmber:{value:new k(`#ffbe66`)},uFireAmber:{value:new k(`#ff7a29`)},uGroupDriveA:{value:new N(1,1,1,1)},uGroupDriveB:{value:new E(1,1)}},u=new a({name:`Mat_SinglePass_Glow_Halos`,vertexShader:dt,fragmentShader:ft,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),d=new g(o,u,r);d.name=`SinglePass_Glow_Halos`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=4,d.visible=!1;let f=new i;for(let e=0;e<n.length;e+=1){let t=n[e];f.position.copy(t.pos),f.rotation.set(0,0,0),f.scale.set(1,1,1),f.updateMatrix(),d.setMatrixAt(e,f.matrix),s[e*4]=t.groupId,s[e*4+1]=t.radius,s[e*4+2]=t.colorMix,s[e*4+3]=t.weight}return d.count=n.length,d.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:d,uniforms:l,dispose:()=>{o.dispose(),u.dispose()}}}var gt=384,_t=192,vt=512,yt=256,bt=gt/vt,xt=.333,St=1,Ct=16,wt=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Tt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Et(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function Dt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Ot(e,t){let n=new x(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=j,n.magFilter=j,n.wrapS=P,n.wrapT=P,n.colorSpace=s,n.needsUpdate=!0,n}function kt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof y?i.clone():new y;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function At(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=gt,t.height=_t;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=gt,r.height=_t;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Ot(t,`PC_Dashboard_Left_Live`),s=Ot(r,`PC_Dashboard_Right_Live`),c=kt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=kt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(bt,0,0,bt,0,0);let i=vt,a=yt,o=e.time,s=tt(e.dayFactor),c=tt(e.mainLightDimmer),l=tt(e.hearthIntensity),u=Dt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Tt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),Tt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,Tt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(Et(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Tt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:tt((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:tt((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,Tt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Tt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;Tt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Tt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(bt,0,0,bt,0,0);let n=vt,r=yt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Tt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Tt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Tt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Tt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Tt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=wt.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=wt[e],r=e===u-1?tt(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(tt(wt[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Tt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Tt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Tt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=tt(e.dayFactor),i=S.lerp(.94,.84,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>Ct&&y===0))return;let u=e.reducedMotion?St:xt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function jt(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof y)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new k(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new k(`#463f38`):r===`stringBulbs`?new k(`#2b2724`):r===`wellnessHalo`?new k(`#202328`):r===`tubLed`?new k(`#182126`):r===`stepLed`?new k(`#231d19`):r===`hearth`?e.clone():new k(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new k(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Mt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:tt(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Nt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:tt(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function Pt(o,s,c,l){let u=l?.isMobile??!1,f=l?.qualityMode??(u?`eco`:`ultra`),m=l?.singlePass??f===`eco`,h=new p;h.name=`Cabin_Lighting_Rig`,o.add(h),s.shadowMap.enabled=!0,s.shadowMap.type=1,s.shadowMap.autoUpdate=!1,s.shadowMap.needsUpdate=!0;let _=new te(s);_.compileEquirectangularShader();let b=new z,x=_.fromScene(b,.04);b.dispose(),_.dispose(),o.environment=x.texture,o.environmentIntensity=.16,o.background=null;let C=new d(2042688,.005);o.fog=C;let w=new v(-.74,.068,-.669).normalize(),E=new v(-.66,.24,-.712).normalize(),O=new v(.46,.27,-.846).normalize(),j={uZenithColor:{value:new k(`#0d172c`)},uMidColor:{value:new k(`#21314d`)},uHorizonColor:{value:new k(`#2c3952`)},uSunGlowColor:{value:new k(`#c67b4e`)},uMountainNear:{value:new k(`#0c1522`)},uMountainMid:{value:new k(`#18263a`)},uMountainFar:{value:new k(`#293a52`)},uNadirColor:{value:new k(`#070d17`)},uMoonTint:{value:new k(`#c8daf5`)},uSunDir:{value:w.clone()},uMoonDir:{value:O.clone()},uSunGlowStrength:{value:1},uMoonStrength:{value:.88},uStarVisibility:{value:.78},uDayFactor:{value:0},uTime:{value:0}},M=new n(185,36,20),N=new a({name:`Mat_Backdrop_Void`,vertexShader:$e,fragmentShader:Qe(et),uniforms:j,side:1,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!0}),P=new A(M,N);P.name=`Backdrop_Void`,P.frustumCulled=!1,P.renderOrder=-1e3,P.castShadow=!1,P.receiveShadow=!1,h.add(P);let F=new r(0x98b8ea,.58);F.name=`Light_Key_Directional`,F.position.set(-13.8,16.2,11.4),F.target.position.set(0,1.4,0),F.castShadow=!0,F.shadow.mapSize.set(2048,2048),F.shadow.camera.left=-17.5,F.shadow.camera.right=17.5,F.shadow.camera.top=17.5,F.shadow.camera.bottom=-17.5,F.shadow.camera.near=4,F.shadow.camera.far=52,F.shadow.bias=-75e-5,F.shadow.normalBias=.052,F.shadow.radius=2.6,h.add(F),h.add(F.target);let I=new r(0xa8bedc,.58);I.name=`Light_Rim_Directional`,I.position.set(-14.8,9.2,-12.6),I.target.position.set(0,2,0),I.castShadow=!1,h.add(I),h.add(I.target);let ee=new t(2110809,857360,.16);ee.name=`Light_Hemisphere_Fill`,h.add(ee);let L=new D(0xff6616,8.2,9.6,2);L.name=`Light_Interior_Hearth`,L.position.set(-3.22,1.04,.5),L.castShadow=!1,h.add(L);let R=new D(0xff9e44,8.8,14.8,2);R.name=`Light_Interior_LivingStudy`,R.position.set(.55,2.55,.18),R.castShadow=!1;let ne=new D(0xffa64d,8,12,2);ne.name=`Light_Interior_Loft`,ne.position.set(2.15,4.48,-1.25),ne.castShadow=!1;let re=ot(),ie=new e(1.85,1.85),B=new T({name:`Mat_Bollard_Light_Pool`,map:re,color:new k(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,fog:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),ae=se.gardenBollards,oe=Math.max(1,ae.length),V=new g(ie,B,oe);V.name=`Garden_Bollard_Pools`,V.castShadow=!1,V.receiveShadow=!1,V.frustumCulled=!1,V.renderOrder=2,V.count=ae.length;let H=new i;H.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<ae.length;e+=1){let t=ae[e];H.position.set(t.position[0],t.position[1]+.045,t.position[2]),H.scale.set(1,1,1),H.updateMatrix(),V.setMatrixAt(e,H.matrix)}V.instanceMatrix.needsUpdate=!0,h.add(V);let ce=st(),le=new e(23.5,22.5),U=new T({name:`Mat_Plinth_Contact_Shadow`,map:ce,transparent:!0,opacity:.72,depthWrite:!1,fog:!1}),ue=new g(le,U,1);ue.name=`Plinth_Contact_Shadow`,ue.castShadow=!1,ue.receiveShadow=!1,ue.frustumCulled=!1,ue.renderOrder=-10,ue.visible=!1,H.position.set(0,-.955,0),H.rotation.set(-Math.PI*.5,0,0),H.scale.set(1,1,1),H.updateMatrix(),ue.setMatrixAt(0,H.matrix),ue.instanceMatrix.needsUpdate=!0,h.add(ue);for(let e of c.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof y&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let de=At(c),W=jt(c),G=ut(c);h.add(G.mesh);let fe=ht(c);h.add(fe.mesh);let K={spring:{zenith:new k(`#14142b`),midSky:new k(`#2b2948`),horizon:new k(`#4c425e`),sunGlow:new k(`#c97f8d`),mountainNear:new k(`#151929`),mountainMid:new k(`#272b44`),mountainFar:new k(`#3d3b57`),nadir:new k(`#0b0d1a`),moonTint:new k(`#e2d6f0`)},summer:{zenith:new k(`#071124`),midSky:new k(`#132642`),horizon:new k(`#26415f`),sunGlow:new k(`#4d7ea8`),mountainNear:new k(`#0a1724`),mountainMid:new k(`#152a3f`),mountainFar:new k(`#223b57`),nadir:new k(`#060d18`),moonTint:new k(`#b8d8f8`)},autumn:{zenith:new k(`#0d172c`),midSky:new k(`#21314d`),horizon:new k(`#2c3952`),sunGlow:new k(`#c67b4e`),mountainNear:new k(`#0c1522`),mountainMid:new k(`#18263a`),mountainFar:new k(`#293a52`),nadir:new k(`#070d17`),moonTint:new k(`#c8daf5`)},winter:{zenith:new k(`#0a1a36`),midSky:new k(`#1c3557`),horizon:new k(`#455e7d`),sunGlow:new k(`#8fb4d9`),mountainNear:new k(`#112136`),mountainMid:new k(`#243b57`),mountainFar:new k(`#3a5473`),nadir:new k(`#0a1424`),moonTint:new k(`#e2eeff`)}},q={spring:{zenith:new k(`#2462b0`),midSky:new k(`#68a4dc`),horizon:new k(`#d8dce4`),sunGlow:new k(`#f7d8c2`),mountainNear:new k(`#3c595c`),mountainMid:new k(`#6a8ca6`),mountainFar:new k(`#a4bfd4`),nadir:new k(`#5a7585`),moonTint:new k(`#fff8f2`)},summer:{zenith:new k(`#1958ad`),midSky:new k(`#5298de`),horizon:new k(`#c4dceb`),sunGlow:new k(`#f5e5c2`),mountainNear:new k(`#305454`),mountainMid:new k(`#5c86a4`),mountainFar:new k(`#92b6d1`),nadir:new k(`#4c7085`),moonTint:new k(`#ffffff`)},autumn:{zenith:new k(`#1b5fc0`),midSky:new k(`#5c9ee0`),horizon:new k(`#eedcc0`),sunGlow:new k(`#ffc673`),mountainNear:new k(`#2c474a`),mountainMid:new k(`#567994`),mountainFar:new k(`#8baac4`),nadir:new k(`#4d6a78`),moonTint:new k(`#fff6e8`)},winter:{zenith:new k(`#25589e`),midSky:new k(`#6c9ed1`),horizon:new k(`#cddbe8`),sunGlow:new k(`#ebe4d4`),mountainNear:new k(`#3f576e`),mountainMid:new k(`#6e8ba6`),mountainFar:new k(`#a6bdd4`),nadir:new k(`#586f85`),moonTint:new k(`#f0f6ff`)}},J=new k(`#9eb7eb`),Y=new k(`#8cb4ed`),X=new k(`#98b8ea`),pe=new k(`#b2d2fa`),me=new k(`#fff2e2`),he=new k(`#fff8ef`),ge=new k(`#ffd096`),_e=new k(`#e2efff`),ve=new v(-13.8,16.2,11.4),ye=new v(-12.6,17,13.2),be=new v(-11.5,19.2,13.6),xe=new v(-15.8,12.2,12.2),Se=new v(-13.4,12.8,14.5),Ce=new k(`#b6b8e6`),we=new k(`#88b2eb`),Te=new k(`#a8bedc`),Ee=new k(`#c4dcf8`),De=new k(`#cde0f4`),Oe=new k(`#bddaf7`),ke=new k(`#e8cca8`),Ae=new k(`#d2e4f8`),je=new k(`#263056`),Me=new k(`#1a3056`),Ne=new k(`#203559`),Z=new k(`#28426a`),Pe=new k(`#0d1510`),Fe=new k(`#111a24`),Ie=new k(`#b7d0ea`),Le=new k(`#a8ccf0`),Re=new k(`#d8c0a6`),ze=new k(`#c6dbf0`),Be=new k(`#343d2f`),Ve=new k(`#4d5c6c`),He=new k(`#ff4d12`),Ue=new k(`#ff6616`),We=new k(`#ff9836`),Ge=new k(`#ffae52`),Ke=new k(`#4be8dc`),qe=new k(`#84df8e`),Je=new k(`#ffce92`),Ye=new k(`#e6f2ff`),Xe=new k(`#34ebdc`),Ze=new k(`#5be89d`),Q=new k,$=new k,ct=new k,lt=new k,dt=new v,ft={spring:0,summer:0,autumn:1,winter:0},pt=u,mt=f,gt=m,_t=u?`balanced`:`high`,vt=1,yt=!1,bt=0,xt=1,St=1,Ct=1,wt=1,Tt=1,Et=1,Dt=1,Ot=0,kt=2,Pt=0,Ft=s.shadowMap.enabled,It=s.domElement.width,Lt=s.domElement.height,Rt=new v(NaN,NaN,NaN),zt=NaN,Bt=NaN,Vt=NaN,Ht=NaN,Ut,Wt,Gt=c.props.Prop_Front_Door??null,Kt=c.props.Prop_Patio_Door??null,qt=c.groups.Roof_Detachable??null,Jt=c.propAnimNodes.blindSlats[0]??null,Yt=Gt?Gt.rotation.y:0,Xt=Kt?Kt.position.x:0,Zt=qt?qt.position.y:0,Qt=!qt||qt.visible,$t=Jt?Jt.rotation.x:0,en=!1,tn=null,nn=e=>{en=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{tn=window.matchMedia(`(prefers-reduced-motion: reduce)`),en=tn.matches,tn.addEventListener?.(`change`,nn)}catch{tn=null}let rn=()=>{kt=Math.max(kt,1),s.shadowMap.enabled&&(s.shadowMap.needsUpdate=!0)},an=()=>{mt===`ultra`?(R.parent!==h&&h.add(R),ne.parent!==h&&h.add(ne),L.distance=9.4,vt=3):(R.parent===h&&h.remove(R),ne.parent===h&&h.remove(ne),L.distance=13.5,vt=1)},on=()=>{let e=Object.keys(W);for(let t=0;t<e.length;t+=1){let n=e[t],r=gt?!0:n===`pcScreen`,i=W[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}B.toneMapped!==gt&&(B.toneMapped=gt,B.needsUpdate=!0)},sn=e=>{let t=Math.max(0,e);return gt?t*2.8/(t+2.2):t},cn=()=>{let e=pt||mt===`eco`||_t===`low`,t=e?1024:2048;(F.shadow.mapSize.x!==t||F.shadow.mapSize.y!==t)&&(F.shadow.mapSize.set(t,t),F.shadow.map&&(F.shadow.map.dispose(),F.shadow.map=null),F.shadow.needsUpdate=!0),F.shadow.bias=e?-.00145:-75e-5,F.shadow.normalBias=e?.09:.052,F.shadow.radius=e?2.2:2.6,kt=Math.max(kt,2),s.shadowMap.enabled&&(s.shadowMap.needsUpdate=!0)};an(),on(),cn(),fe.mesh.visible=gt;let ln=e=>{let t=e.qualityMode!==mt,n=e.singlePass!==gt,r=e.isMobile!==pt||t;mt=e.qualityMode,pt=e.isMobile,gt=e.singlePass,t&&an(),n&&(on(),fe.mesh.visible=gt),r&&cn()},un=()=>vt,dn=(e,t)=>{let n=t??_t;yt&&e===pt&&n===_t||(pt=e,_t=n,cn())};return{group:h,keyLight:F,rimLight:I,hemiLight:ee,backdropMesh:P,fogColor:C.color,update:e=>{let t=tt(e.dayFactor),n=tt(e.mainLightDimmer),r=tt(e.hearthIntensity),i=tt(e.blindsOpen),a=tt(e.cutawayFactor),l=e.time,u=e.reducedMotion??en,d=e.atriumPendantOn!==!1,f=e.terraceTubOn!==!1,p=e.stringLightsOn!==!1,m=e.wellnessMirrorMode??1,h=m===0?0:1,g=+(m===2),_=0;if(!yt)(e.qualityMode!==void 0||e.singlePass!==void 0)&&ln({qualityMode:e.qualityMode??mt,isMobile:e.isMobile,singlePass:e.singlePass??gt}),dn(e.isMobile,e.perfTier),xt=+!!e.deskLampOn,St=+!!e.bedsideLampOn,Ct=+!!e.gardenLightsOn,wt=+!!d,Tt=+!!f,Et=+!!p,Dt=h,Ot=g,bt=l,yt=!0;else{e.qualityMode!==void 0&&e.qualityMode!==mt||e.singlePass!==void 0&&e.singlePass!==gt?ln({qualityMode:e.qualityMode??mt,isMobile:e.isMobile,singlePass:e.singlePass??gt}):(e.isMobile!==pt||e.perfTier!==void 0&&e.perfTier!==_t)&&dn(e.isMobile,e.perfTier),_=Math.min(.1,Math.max(0,l-bt)),bt=l;let t=1-Math.exp(-10*_);xt+=(+!!e.deskLampOn-xt)*t,St+=(+!!e.bedsideLampOn-St)*t,Ct+=(+!!e.gardenLightsOn-Ct)*t,wt+=(+!!d-wt)*t,Tt+=(+!!f-Tt)*t,Et+=(+!!p-Et)*t,Dt+=(h-Dt)*t,Ot+=(g-Ot)*t}let v=nt(e.seasonValue,ft);rt(Q,K.spring.zenith,K.summer.zenith,K.autumn.zenith,K.winter.zenith,v),rt($,q.spring.zenith,q.summer.zenith,q.autumn.zenith,q.winter.zenith,v),j.uZenithColor.value.copy(Q).lerp($,t),rt(Q,K.spring.midSky,K.summer.midSky,K.autumn.midSky,K.winter.midSky,v),rt($,q.spring.midSky,q.summer.midSky,q.autumn.midSky,q.winter.midSky,v),j.uMidColor.value.copy(Q).lerp($,t),rt(Q,K.spring.horizon,K.summer.horizon,K.autumn.horizon,K.winter.horizon,v),rt($,q.spring.horizon,q.summer.horizon,q.autumn.horizon,q.winter.horizon,v),j.uHorizonColor.value.copy(Q).lerp($,t),rt(Q,K.spring.sunGlow,K.summer.sunGlow,K.autumn.sunGlow,K.winter.sunGlow,v),rt($,q.spring.sunGlow,q.summer.sunGlow,q.autumn.sunGlow,q.winter.sunGlow,v),j.uSunGlowColor.value.copy(Q).lerp($,t),rt(Q,K.spring.mountainNear,K.summer.mountainNear,K.autumn.mountainNear,K.winter.mountainNear,v),rt($,q.spring.mountainNear,q.summer.mountainNear,q.autumn.mountainNear,q.winter.mountainNear,v),j.uMountainNear.value.copy(Q).lerp($,t),rt(Q,K.spring.mountainMid,K.summer.mountainMid,K.autumn.mountainMid,K.winter.mountainMid,v),rt($,q.spring.mountainMid,q.summer.mountainMid,q.autumn.mountainMid,q.winter.mountainMid,v),j.uMountainMid.value.copy(Q).lerp($,t),rt(Q,K.spring.mountainFar,K.summer.mountainFar,K.autumn.mountainFar,K.winter.mountainFar,v),rt($,q.spring.mountainFar,q.summer.mountainFar,q.autumn.mountainFar,q.winter.mountainFar,v),j.uMountainFar.value.copy(Q).lerp($,t),rt(Q,K.spring.nadir,K.summer.nadir,K.autumn.nadir,K.winter.nadir,v),rt($,q.spring.nadir,q.summer.nadir,q.autumn.nadir,q.winter.nadir,v),j.uNadirColor.value.copy(Q).lerp($,t),rt(Q,K.spring.moonTint,K.summer.moonTint,K.autumn.moonTint,K.winter.moonTint,v),rt($,q.spring.moonTint,q.summer.moonTint,q.autumn.moonTint,q.winter.moonTint,v),j.uMoonTint.value.copy(Q).lerp($,t),j.uSunDir.value.copy(w).lerp(E,t).normalize(),j.uDayFactor.value=t,j.uTime.value=u?0:l;let y=it(.86,.48,1,.62,v),b=it(.82,.78,.92,.74,v);j.uSunGlowStrength.value=S.lerp(y,b,t),j.uMoonStrength.value=it(.82,.78,.88,1.38,v),j.uStarVisibility.value=it(.72,1.05,.78,.92,v),C.color.copy(j.uHorizonColor.value).lerp(j.uMountainNear.value,S.lerp(.42,.22,t));let x=it(.0052,.0048,.005,.0056,v),T=it(.0036,.0034,.0036,.0042,v);C.density=S.lerp(x,T,t);let D=it(.16,.15,.16,.2,v),O=it(.3,.31,.29,.32,v);o.environmentIntensity=S.lerp(D,O,t)+a*.02,rt(Q,J,Y,X,pe,v),rt($,me,he,ge,_e,v),F.color.copy(Q).lerp($,t),at(dt,ye,be,xe,Se,v),F.position.copy(ve).lerp(dt,t);let k=it(.56,.52,.58,.78,v),A=it(2.75,2.85,2.95,2.65,v);F.intensity=S.lerp(k,A,t);let M=s.domElement.width,N=s.domElement.height;(M!==It||N!==Lt)&&(It=M,Lt=N,kt=Math.max(kt,2));let P=s.shadowMap.enabled,te=P&&!Ft;if(Ft=P,P){s.shadowMap.autoUpdate&&(s.shadowMap.autoUpdate=!1);let n=Gt?Gt.rotation.y:0,r=Kt?Kt.position.x:0,o=qt?qt.position.y:0,l=!qt||qt.visible,d=Jt?Jt.rotation.x:0;Math.abs(d-$t)>1e-4&&c.syncBlindSlats();let f=kt>0||te||F.shadow.map===null||Number.isNaN(Rt.x)||F.position.distanceToSquared(Rt)>1e-8||Math.abs(e.seasonValue-zt)>1e-4||Math.abs(t-Bt)>1e-4||Math.abs(a-Vt)>1e-4||Math.abs(i-Ht)>1e-4||e.frontDoorOpen!==void 0&&e.frontDoorOpen!==Ut||e.patioDoorOpen!==void 0&&e.patioDoorOpen!==Wt||Math.abs(n-Yt)>1e-4||Math.abs(r-Xt)>1e-4||Math.abs(o-Zt)>1e-4||l!==Qt||Math.abs(d-$t)>1e-4;!f&&!u&&(Pt+=_,Pt>=(t>.08?_t===`low`?.2:pt?.14:.1:_t===`low`?.5:pt?.4:.25)&&(f=!0)),f&&(s.shadowMap.needsUpdate=!0,Pt=0,kt>0&&--kt,Rt.copy(F.position),zt=e.seasonValue,Bt=t,Vt=a,Ht=i,e.frontDoorOpen!==void 0&&(Ut=e.frontDoorOpen),e.patioDoorOpen!==void 0&&(Wt=e.patioDoorOpen),Yt=n,Xt=r,Zt=o,Qt=l,$t=d)}rt(Q,Ce,we,Te,Ee,v),rt(ct,De,Oe,ke,Ae,v),I.color.copy(Q).lerp(ct,t);let z=it(.54,.5,.58,.72,v);I.intensity=S.lerp(z,.78,t),rt(Q,je,Me,Ne,Z,v),rt(lt,Ie,Le,Re,ze,v),ee.color.copy(Q).lerp(lt,t),Q.copy(Pe).lerp(Fe,v.winter),$.copy(Be).lerp(Ve,v.winter),ee.groundColor.copy(Q).lerp($,t);let re=it(.15,.14,.16,.22,v),ie=it(.44,.46,.42,.48,v);ee.intensity=S.lerp(re,ie,t);let oe=1-.58*t,se=r>.005?r**.78:0,ce=r>.01?r**1.55:0,le=.55+.45*ce,ue=1+le*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),Qe=tt((ue-.82)/.38),$e=.38*se+.62*r;if(vt===1){let e=(n*2.2+wt*.45+xt*.35+St*.35)*oe*(1+a*.22);L.intensity=$e*9*ue*(1-.42*t)+e;let r=tt($e*1.15);Q.copy(He).lerp(Ue,ce),$.copy(Q).lerp(We,Qe*(.35+.65*ce)),L.color.setHex(0xffa048).lerp($,r),L.position.set(S.lerp(-.4,-2.75,r)+.04*le*r*Math.sin(l*9.1),S.lerp(2.15,1.18,r)+.03*le*r*Math.sin(l*11.4+.7),S.lerp(.32,.5,r)+.03*le*r*Math.cos(l*8.3))}else{L.intensity=$e*8.2*ue*(1-.45*t),Q.copy(He).lerp(Ue,ce),L.color.copy(Q).lerp(We,Qe*(.35+.65*ce)),L.position.set(-3.22+.04*le*Math.sin(l*9.1),1.04+.03*le*Math.sin(l*11.4+.7),.5+.03*le*Math.cos(l*8.3)),R.intensity=(n*8.2+wt*1.25+$e*1.15+xt*1.15+Et*.48)*oe*(1+a*.28);let e=n*.42+St*.58,r=1+(1-i)*.12;ne.intensity=(e*8+Tt*.68)*oe*r*(1+a*.28)}let et=1-.82*t,ot=Ct*.58*et;if(B.opacity=ot,V.visible=ot>.008&&ae.length>0,V.visible){let e=.86+.14*Ct;H.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<ae.length;t+=1){let n=ae[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));H.position.set(n.position[0],n.position[1]+.045,n.position[2]),H.scale.set(r,r,1),H.updateMatrix(),V.setMatrixAt(t,H.matrix)}V.instanceMatrix.needsUpdate=!0}U.opacity=S.lerp(.68,.84,t);let st=S.lerp(1,.36,t),ut=S.lerp(1,.42,t),ht=S.lerp(1,.62,t),At=S.lerp(1,.58,t),jt=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),tn=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),nn=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);Mt(W.hearth,sn(se*3.55*jt*ht));let rn=r>.01;for(let e=0;e<c.emissives.flames.length;e+=1)c.emissives.flames[e].visible=rn;Mt(W.flames,sn(ce*4.15*tn*ht),ce);let an=1-.58*a;Mt(W.soffit,sn(n*3.45*st*an),n),Mt(W.stepLed,sn(n*2.85*st),n),Mt(W.cove,sn(n*2.85*st),n),Mt(W.dimmerHalo,sn((.32+.68*n)*2.35*At),.32+.68*n),Mt(W.floorLamp,sn(n*2.95*ut),n);let on=Math.max(Ct*.9,n*.65);Mt(W.deckLantern,sn(on*2.65*nn*st),on),Mt(W.bollard,sn(Ct*4.9*st),Ct),Mt(W.deskLamp,sn(xt*3.15*ut),xt),Mt(W.bedsideLamp,sn(St*2.95*ut),St);let cn=1.85*(.45+.55*n)*S.lerp(1,.58,t);Mt(W.atriumPendant,sn(S.lerp(.04,cn,wt)),wt);let un=S.lerp(1,.72,t);if(e.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);Q.copy(Ge).lerp(Ke,e);let t=(1.92+.56*e)*un;Nt(W.espressoLed,Q,sn(t),1)}else e.espressoCupReady?Nt(W.espressoLed,qe,sn(1.6*un),1):Nt(W.espressoLed,Ge,sn(.9*un),.85);Mt(W.tubLed,sn(S.lerp(2.3,.9,t)*Tt),Tt),$.copy(Je).lerp(Ye,Ot);let fn=S.lerp(2.35,2.55,Ot),pn=S.lerp(1.55,1.75,Ot);Nt(W.wellnessHalo,$,sn(S.lerp(fn,pn,t)*Dt),Dt);let mn=S.lerp(3,1.15,t);Mt(W.stringBulbs,sn(S.lerp(.02,mn,Et)),Et);let hn=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);Mt(W.mantelCandles,sn(hn*S.lerp(1,.52,t)),1),Mt(W.sconces,sn(S.lerp(2.4,.5,t)*Ct),Ct),de.update(e,_,v);let gn=e.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);ct.copy(e.pillTakenToday?Ze:Xe),Nt(W.pillLed,ct,sn((e.pillTakenToday?1.85:2.25)*gn*At));let _n=1+.1*Math.sin(l*2.2+1);Mt(W.weatherRing,sn(2.45*_n*At));let vn=e.vinylPlaying===!1?.45:1,yn=1+.06*Math.sin(l*2.6+.4);Mt(W.vinylLed,sn(2.3*vn*yn*At));let bn=(1-t)*(1-a),xn=(.25+.75*n)*tt(n/.05),Sn=Math.min(.05,.044*bn*xn),Cn=Math.min(.06,.052*bn*(.25+.75*n)*Ct);if(G.uniforms.uSoffitAlpha.value=Sn,G.uniforms.uSconceAlpha.value=Cn,G.mesh.visible=Sn>.002||Cn>.002,gt){let e=1-.76*t,r=ce*tn*(1-.56*t),i=Ct*e,a=Et*e,o=Ct*e*(.35+.65*n),s=wt*(.45+.55*n)*(1-.62*t),c=on*nn*e;fe.uniforms.uGroupDriveA.value.set(r,i,a,o),fe.uniforms.uGroupDriveB.value.set(s,c),fe.mesh.visible=r>.01||i>.01||a>.01||o>.01||s>.01||c>.01}else fe.mesh.visible&&(fe.mesh.visible=!1)},setQuality:dn,setPerfTier:e=>{yt&&e===_t||(_t=e,cn())},setRenderMode:ln,getActivePointLightCount:un,requestShadowUpdate:rn,dispose:()=>{tn?.removeEventListener?.(`change`,nn),tn=null,o.remove(h),o.environment===x.texture&&(o.environment=null),o.fog===C&&(o.fog=null),x.dispose(),fe.dispose(),G.dispose(),de.dispose(),M.dispose(),N.dispose(),V.dispose(),ie.dispose(),B.dispose(),re.dispose(),ue.dispose(),le.dispose(),U.dispose(),ce.dispose(),F.shadow.map&&(F.shadow.map.dispose(),F.shadow.map=null)}}}var Ft=`modulepreload`,It=function(e){return`/home/`+e},Lt={},Rt={},zt=function(e){return e.pathname.endsWith(`.css`)},Bt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Vt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=It(t,n);let r=s(t),i=zt(r);return Bt(Lt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Rt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Ft,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Rt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Rt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Ht=null,Ut=null;function Wt(){return Ht?Promise.resolve(Ht):(Ut||=Vt(()=>import(`./postprocessingVendor-DW1GV6i8.js`).then(e=>(Ht=e,e)),__vite__mapDeps([0,1,2])),Ut)}var Gt=1,Kt=.76,qt=1.02,Jt=.28,Yt=.68,Xt=.32,Zt=.44;function Qt(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function $t(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,u=r?.exposure??Gt,d=r?.bloomIntensity??Kt,f=r?.bloomThreshold??qt,p=r?.bloomSmoothing??Jt,m=r?.bloomRadius??Yt,h=r?.vignetteOffset??Xt,g=r?.vignetteDarkness??Zt,_=0,v=0,y=new E,b=Ht,x=null,S=null,C=null,w=null,T=null,D=null,O=null,k=null,A=null,j=!1,M=null,N=()=>{e.toneMapping=s||c||x===null?6:0,e.toneMappingExposure=u},P=()=>!x||!b?null:A||(O=new b.ToneMappingEffect({mode:b.ToneMappingMode.AGX}),k=new b.VignetteEffect({offset:h,darkness:g}),A=new b.EffectPass(n,O,k),A.renderToScreen=!0,A.enabled=!1,x.addPass(A),A),F=()=>{if(!x||!C||!D)return;let e=Qt(o,a,i);if(x.multisampling!==e.multisampling&&(x.multisampling=e.multisampling),j=e.bloomEnabled,e.bloomEnabled)C.mipmapBlurPass.levels!==e.bloomLevels&&(C.mipmapBlurPass.levels=e.bloomLevels),Math.abs(C.resolution.scale-e.bloomResolutionScale)>.001&&(C.resolution.scale=e.bloomResolutionScale),Math.abs(C.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(C.luminancePass.resolution.scale=e.luminanceResolutionScale),D.enabled=!0,A&&(A.enabled=!1);else{let e=P();D.enabled=!1,e&&(e.enabled=!0)}},I=r=>{if(l||x)return;b=r;let s=Qt(o,a,i);x=new r.EffectComposer(e,{frameBufferType:L,multisampling:s.multisampling}),x.autoRenderToScreen=!1,S=new r.RenderPass(t,n),S.renderToScreen=!1,C=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:f,luminanceSmoothing:p,intensity:d,radius:m,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),C.luminancePass.resolution.scale=s.luminanceResolutionScale,w=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),T=new r.VignetteEffect({offset:h,darkness:g}),D=new r.EffectPass(n,C,w,T),D.renderToScreen=!0,x.addPass(S),x.addPass(D),F(),_>0&&v>0?x.setSize(_,v,!1):(e.getSize(y),y.x>0&&y.y>0&&x.setSize(Math.floor(y.x),Math.floor(y.y),!1)),N()},ee=()=>l||s||c?Promise.resolve():x?(F(),N(),Promise.resolve()):Ht?(I(Ht),Promise.resolve()):(M||=Wt().then(e=>{M=null,l||s||c?N():I(e)}).catch(e=>{M=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),N()}),M);N(),s||ee();let R=()=>l||s||c?Promise.resolve():ee(),te=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,x&&F()};return{get composer(){return x},get bloomEffect(){return C},get toneMappingEffect(){return w},get vignetteEffect(){return T},ensureReady:R,render:r=>{l||(s||c||!x?e.render(t,n):x.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));_=n,v=r,x&&x.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(u=t.exposure,e.toneMappingExposure=u),t.bloomIntensity!==void 0&&(d=t.bloomIntensity,C&&(C.intensity=d)),t.bloomThreshold!==void 0&&(f=t.bloomThreshold,C&&(C.luminanceMaterial.threshold=f)),t.bloomSmoothing!==void 0&&(p=t.bloomSmoothing,C&&(C.luminanceMaterial.smoothing=p)),t.bloomRadius!==void 0&&(m=t.bloomRadius,C&&(C.mipmapBlurPass.radius=m)),t.vignetteOffset!==void 0&&(h=t.vignetteOffset,T&&(T.offset=h),k&&(k.offset=h)),t.vignetteDarkness!==void 0&&(g=t.vignetteDarkness,T&&(T.darkness=g),k&&(k.darkness=g))},setQuality:te,setPerfTier:te,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!x||!j||!C?0:C.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&x!==null&&j,setSinglePass:e=>{l||(s=e,!s&&!c&&ee(),N())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&ee(),N())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,C?.dispose(),w?.dispose(),T?.dispose(),D?.dispose(),O?.dispose(),k?.dispose(),A?.dispose(),S?.dispose(),x?.dispose(),C=null,w=null,T=null,D=null,O=null,k=null,A=null,S=null,x=null)}}}var en=240,tn=90,nn=210,rn=650,an=14,on=40,sn=24,cn=52,ln=28,un=14,dn=90,fn=new v(-9,0,-8.5),pn=new v(18,11,17),mn=.14;function hn(){let e=se.floors.groundCabin.box,t=V.living.box3,n=se.floors.loftMezzanine.footprint,r=se.floors.upperRoofTerrace.box,i=se.chimney.flueBox,a=se.roof.slopePlane,o=se.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??se.loftFloorY+.08;return{uRoofParams:{value:new N(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new v(e.min[0]-mn,-.25,e.min[2]-mn)},uExclGroundMax:{value:new v(e.max[0]+mn,o+.04,e.max[2]+mn)},uExclAtriumMin:{value:new v(t.min[0]-mn,se.groundCeilingY,r.max[2]-mn)},uExclAtriumMaxXZ:{value:new E(t.max[0]+mn,t.max[2]+mn)},uExclLoftMin:{value:new v(n.min[0]-mn,n.min[1],n.min[2]-mn)},uExclLoftMaxXZ:{value:new E(n.max[0]+mn,n.max[2]+mn)},uExclFlueMin:{value:new v(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new v(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var gn=`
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
`,_n=`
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
`,vn=`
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
`;function yn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function bn(e){return e<0?0:e>1?1:e}function xn(e,t,n){let r=bn((n-e)/(t-e));return r*r*(3-2*r)}function Sn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=bn((a-n)/(r-n));return 1-o*o*(3-2*o)}function Cn(e,t,n,r){let i=new R(t.clone(),n);e.boundingSphere=i,e.boundingBox=new M(new v(t.x-n,t.y-n,t.z-n),new v(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=i.clone(),r.boundingBox=e.boundingBox.clone())}function wn(e,t){let n=new F;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Tn(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new O;return r.setAttribute(`position`,new b(e,3)),r.setAttribute(`uv`,new b(t,2)),r.setIndex(new b(n,1)),r.computeVertexNormals(),r}function En(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new O;return r.setAttribute(`position`,new b(e,3)),r.setAttribute(`uv`,new b(t,2)),r.setIndex(new b(n,1)),r.computeVertexNormals(),r}function Dn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new b(e,3)),a.setAttribute(`uv`,new b(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function On(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new b(e,3)),a.setAttribute(`uv`,new b(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function kn(e){let t=yn(104729),n=Tn(),r=new Float32Array(720),i=new Float32Array(960),o=new Float32Array(960),s=se.trees.filter(e=>e.species!==`pine`);for(let e=0;e<en;e++){let n,a,c;if(e<Math.floor(en*.35)&&s.length>0){let r=s[e%s.length],i=t()*Math.PI*2,o=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*o,c=r.position[2]+Math.sin(i)*o,a=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,a=t()*10.4;r[e*3]=n,r[e*3+1]=a,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,o[e*4]=.45+t()*.72,o[e*4+1]=.35+t()*.62,o[e*4+2]=.96+t()*.72,o[e*4+3]=t()}n.setAttribute(`aAnchor`,new m(r,3)),n.setAttribute(`aPhase`,new m(i,4)),n.setAttribute(`aDrift`,new m(o,4));let c=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${gn}
      ${_n}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),l=new g(n,c,en);return l.name=`Particles_Spring_Petals`,l.renderOrder=10,wn(l,en),Cn(n,new v(0,5.2,0),17.5,l),{mesh:l,geometry:n,material:c}}function An(e){let t=yn(229937),n=new O,r=new Float32Array(270),i=new Float32Array(360),o=new Float32Array(360),s=se.trees,l=se.shrubs;for(let e=0;e<tn;e++){let n,a,c;if(e<42){let r=s[e%s.length],i=t()*Math.PI*2,o=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*o,c=r.position[2]+Math.sin(i)*o,a=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=l[(e-42)%l.length],i=t()*Math.PI*2,o=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*o,c=r.position[2]+Math.sin(i)*o,a=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,c=4.2+t()*2.8):r===1?(n=5.4+t()*2,c=-4.2+t()*8.4):(n=-7.2+t()*2,c=-4.2+t()*8.4),a=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),c=Math.max(-7,Math.min(7,c)),r[e*3]=n,r[e*3+1]=a,r[e*3+2]=c,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,o[e*4]=t()*Math.PI*2,o[e*4+1]=.95+t()*1.45,o[e*4+2]=12+t()*8,o[e*4+3]=t()}n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aOrbit`,new b(i,4)),n.setAttribute(`aPulse`,new b(o,4)),Cn(n,new v(0,2.2,0),14);let u=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${gn}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),d=new c(n,u);return d.name=`Particles_Summer_Fireflies`,d.renderOrder=14,{points:d,geometry:n,material:u}}function jn(e){let t=yn(389117),n=En(),r=new Float32Array(630),i=new Float32Array(840),o=new Float32Array(840),s=new Float32Array(630),c=[new k(`#d86c1c`),new k(`#b12418`),new k(`#e6a227`),new k(`#943916`),new k(`#d64718`)],l=new k,u=se.trees.filter(e=>e.species!==`pine`);for(let e=0;e<nn;e++){let n,a,d;if(e<Math.floor(nn*.36)&&u.length>0){let r=u[e%u.length],i=t()*Math.PI*2,o=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*o,d=r.position[2]+Math.sin(i)*o,a=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,d=-7.9+t()*15.8,a=t()*10.4;r[e*3]=n,r[e*3+1]=a,r[e*3+2]=d,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,o[e*4]=.55+t()*.92,o[e*4+1]=.35+t()*.65,o[e*4+2]=.75+t()*.62,o[e*4+3]=t()*Math.PI*2;let f=c[Math.floor(t()*c.length)],p=c[Math.floor(t()*c.length)];l.copy(f).lerp(p,t()*.45),s[e*3]=l.r,s[e*3+1]=l.g,s[e*3+2]=l.b}n.setAttribute(`aAnchor`,new m(r,3)),n.setAttribute(`aPhase`,new m(i,4)),n.setAttribute(`aDrift`,new m(o,4)),n.setAttribute(`aColor`,new m(s,3));let d=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${gn}
      ${_n}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),f=new g(n,d,nn);return f.name=`Particles_Autumn_Leaves`,f.renderOrder=11,wn(f,nn),Cn(n,new v(0,5.2,0),17.5,f),{mesh:f,geometry:n,material:d}}function Mn(e){let t=yn(541063),n=new O,r=new Float32Array(rn*3),i=new Float32Array(rn*4);for(let e=0;e<rn;e++)r[e*3]=fn.x+t()*pn.x,r[e*3+1]=fn.y+t()*pn.y,r[e*3+2]=fn.z+t()*pn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aSnow`,new b(i,4)),Cn(n,new v(0,5.5,0),18);let o=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:fn},uVolSize:{value:pn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${gn}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new c(n,o);return s.name=`Particles_Winter_Snow`,s.renderOrder=12,{points:s,geometry:n,material:o}}function Nn(e){let t=yn(777313),n=se.chimney.fireboxBox,r=ae.Prop_Fireplace.animation.pivot,i=new v(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),o=new p;o.name=`Particles_Fireplace_Group`,o.position.copy(i);let s=Dn(),l=new Float32Array(42),u=new Float32Array(56),d=new Float32Array(42),f=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<an;e++){let n=f[e];l[e*3]=n[0],l[e*3+1]=n[1],l[e*3+2]=n[2],u[e*4]=n[3],u[e*4+1]=n[4],u[e*4+2]=n[5]*Math.PI/180,u[e*4+3]=t()*Math.PI*2,d[e*3]=-.022-t()*.022,d[e*3+1]=(t()-.5)*.035,d[e*3+2]=4.6+t()*2.8}s.setAttribute(`aFlameOffset`,new m(l,3)),s.setAttribute(`aFlameSpec`,new m(u,4)),s.setAttribute(`aFlameCurve`,new m(d,3));let h=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${vn}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),_=new g(s,h,an);_.name=`Particles_Fireplace_Flames`,_.renderOrder=15,wn(_,an),Cn(s,new v(0,.28,0),2.2,_),o.add(_);let y=new O,x=new Float32Array(120),S=new Float32Array(160),C=new Float32Array(120);for(let e=0;e<on;e++)x[e*3]=(t()-.5)*.22,x[e*3+1]=t()*.04,x[e*3+2]=(t()-.5)*.36,S[e*4]=t(),S[e*4+1]=.42+t()*.52,S[e*4+2]=.025+t()*.055,S[e*4+3]=3.2+t()*4.2,C[e*3]=3.5+t()*4.5,C[e*3+1]=-.04-t()*.05,C[e*3+2]=(t()-.5)*.08;y.setAttribute(`position`,new b(x,3)),y.setAttribute(`aSpark`,new b(S,4)),y.setAttribute(`aSparkDir`,new b(C,3)),Cn(y,new v(0,.3,0),2.2);let w=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),T=new c(y,w);T.name=`Particles_Fireplace_Sparks`,T.renderOrder=16,o.add(T);let E=new O,D=new Float32Array(72),k=new Float32Array(96);for(let e=0;e<sn;e++){let n=e/sn*Math.PI*2+t()*.4,r=Math.sqrt(t());D[e*3]=Math.cos(n)*r*.13,D[e*3+1]=-.015+t()*.068,D[e*3+2]=Math.sin(n)*r*.21,k[e*4]=t()*Math.PI*2,k[e*4+1]=1.4+t()*2,k[e*4+2]=6+t()*6.5,k[e*4+3]=t()}E.setAttribute(`position`,new b(D,3)),E.setAttribute(`aCoal`,new b(k,4)),Cn(E,new v(0,.04,0),1.8);let A=new a({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),j=new c(E,A);return j.name=`Particles_Fireplace_Embers`,j.renderOrder=14,o.add(j),{group:o,flameMesh:_,sparkPoints:T,coalPoints:j,geometries:[s,y,E],materials:[h,w,A]}}function Pn(e){let t=yn(918273),n=se.chimney.smokeOrigin,r=new h(.19,1),i=new Float32Array(208),o=new Float32Array(156);for(let e=0;e<cn;e++){let n=(e+t()*.85)/cn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,o[e*3]=(t()-.5)*.22,o[e*3+1]=(t()-.5)*.28,o[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new m(i,4)),r.setAttribute(`aNozzle`,new m(o,3));let s=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),c=new g(r,s,cn);return c.name=`Particles_Chimney_Smoke`,c.position.set(n[0],n[1],n[2]),c.renderOrder=13,wn(c,cn),Cn(r,new v(.9,2.8,-.5),9.5,c),{mesh:c,geometry:r,material:s}}function Fn(e){return{material:new a({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function In(e){let t=yn(613921),n=ae.Prop_Terrace_Tub.animation.pivot,r=new v(n[0],3.84,n[2]),i=new h(.145,2),o=new Float32Array(112),s=new Float32Array(112);for(let e=0;e<ln;e++){let n=(e+t()*.82)/ln;o[e*4]=n,o[e*4+1]=.18+t()*.085,o[e*4+2]=.72+t()*.46,o[e*4+3]=t()*Math.PI*2;let r=e/ln*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;s[e*4]=Math.cos(r)*i,s[e*4+1]=Math.sin(r)*i,s[e*4+2]=.065+t()*.065,s[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new m(o,4)),i.setAttribute(`aRing`,new m(s,4));let c=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${vn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),l=new g(i,c,ln);return l.name=`Particles_Tub_Steam`,l.position.copy(r),l.renderOrder=13,wn(l,ln),Cn(i,new v(.05,.45,0),1.8,l),{mesh:l,geometry:i,material:c}}function Ln(e){let t=yn(824519),n=new v(-1.62,1.15,-2.62),r=On(),i=new Float32Array(56),o=new Float32Array(56);for(let e=0;e<un;e++){let n=(e+t()*.78)/un;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/un*Math.PI*2+t()*.6,a=Math.sqrt(t())*.045;o[e*4]=Math.cos(r)*a,o[e*4+1]=Math.sin(r)*a,o[e*4+2]=2.6+t()*1.6,o[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new m(i,4)),r.setAttribute(`aCurl`,new m(o,4));let s=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${vn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),c=new g(r,s,un);return c.name=`Particles_Espresso_Steam`,c.position.copy(n),c.renderOrder=14,wn(c,un),Cn(r,new v(0,.22,0),.75,c),{mesh:c,geometry:r,material:s}}function Rn(e){let t=yn(947381),n=new O,r=new Float32Array(270),i=new Float32Array(360),o=new Float32Array(360);for(let e=0;e<dn;e++){let n=e%5!=1&&e%5!=3,a,s,c;n?(a=-3.6+t()*3.9,c=-2.4+t()*4,s=a<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(a=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=a,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,o[e*4]=t()*Math.PI*2,o[e*4+1]=.55+t()*1.05,o[e*4+2]=t(),o[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aDrift`,new b(i,4)),n.setAttribute(`aMote`,new b(o,4)),Cn(n,new v(0,2.8,-.5),7.5);let s=new a({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),l=new c(n,s);return l.name=`Particles_Interior_Dust`,l.renderOrder=9,{points:l,geometry:n,material:s}}function zn(e){let t=new p;t.name=`Season_Particles_Root`;let n=hn(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=kn(r),a=An(r),o=jn(r),s=Mn(r),c=Nn(r),l=Pn(r),u=Fn(r),d=In(r),f=Ln(r),m=Rn(r);t.add(i.mesh,a.points,o.mesh,s.points,c.group,l.mesh,d.mesh,f.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===u.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=u.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,u=+!!t,p=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=bn(e.hearthIntensity),_=p?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=bn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),k=xn(.2,.72,bn(e.cutawayFactor??0)),A=Math.max(+!!e.isInterior,k),j=!!e.isMobile,M=(.18+.82*A)*(j?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=u,C=_,w=D,T=O,E=M;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(u-S)*e,b+=r*x,p){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let i=O>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(O-T)*a,O===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(M-E)*o}else x=n,S=u,C=_,w=D,T=O,E=M}let N=Sn(e.seasonValue,0),P=Sn(e.seasonValue,1),F=Sn(e.seasonValue,2),I=Sn(e.seasonValue,3),ee=bn(e.chimneySmokeIntensity),L=1+.55*bn(F+I);r.uMotionTime.value=b,r.uDayFactor.value=bn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=N,r.uSummerWeight.value=P,r.uAutumnWeight.value=F,r.uWinterWeight.value=I,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=ee,r.uTubActive.value=w,r.uTubSteamBoost.value=L,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let R=j?Math.round(dn*.5):dn;m.geometry.drawRange.count!==R&&m.geometry.setDrawRange(0,R),i.mesh.visible=N>.002,a.points.visible=P>.002,o.mesh.visible=F>.002,s.points.visible=I>.002,c.group.visible=C>.002,l.mesh.visible=ee>.002,d.mesh.visible=w>.002,f.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),u.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of c.geometries)e.dispose();for(let e of c.materials)e.dispose();l.geometry.dispose(),l.material.dispose(),d.geometry.dispose(),d.material.dispose(),f.geometry.dispose(),f.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Bn=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Vn(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Hn(e=new Date){return le(e)}function Un(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Wn(e,t){let n=Hn(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&Gn(e),n}function Gn(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:Un())?`day`:`night`;return e.setTimeOfDay(n),n}function Kn(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Vn(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function qn(e,t){if(typeof fetch!=`function`){let t=Kn(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(Bn,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Vn(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Wn(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&Gn(e),m}catch{let t=Kn(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function Jn(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,qn(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var Yn=1.15,Xn=.12,Zn=[{id:`hero_overview`,pos:[20.2,13.4,21.6],target:[-.2,1.95,-.2],speedScale:.86,fov:40.5,chapter:`panorama`,focusSummary:`Hero Kyoto blue-hour aerial overview aligned with WNW sunset pass, Kenninji-gaki perimeter fences, glowing Nordic Cabin & Arashiyama ridge mist.`},{id:`south_descent`,pos:[-2.6,6.8,22.8],target:[-2.2,1.8,12],speedScale:.98,fov:41.5,chapter:`panorama`,focusSummary:`Graceful wide descent across the southern sanctuary approach toward the lantern-lit Myojin Torii plaza and Dosojin granite milestone.`},{id:`torii_shimenawa`,pos:[-2.8,2.2,17.2],target:[-2.4,1.75,12.4],speedScale:.86,fov:43.5,chapter:`torii_vending`,focusSummary:`Low eye-level framing of vermilion Myojin Torii, braided Shimenawa & 5 white Shide, brass Kasa caps, illustrated Map Signboard, Michishirube fingerpost & Yukimi lanterns.`},{id:`vending_bonsai`,pos:[2.4,1.95,14.4],target:[3,1.15,10.5],speedScale:.88,fov:43.5,chapter:`torii_vending`,focusSummary:`Intimate low glide past nocturnal Japanese Vending Machine, slatted cedar rest bench with coffee cans, folded Kyoto umbrellas & twin potted Kuromatsu Bonsais at the cabin threshold.`},{id:`koi_giboshi_bridge`,pos:[7.5,2.25,10.4],target:[11.2,.65,5.1],speedScale:.92,fov:43.5,chapter:`tea_zen`,focusSummary:`Low shoreline sweep across Koi Pond lotus blossoms, Kame-jima turtle rock, golden waterline caustics, Yukimi lanterns & brushed-brass Giboshi finials on Taiko-bashi Bridge.`},{id:`tea_ceremony_fusuma`,pos:[7.9,2.35,8.1],target:[13.4,1.32,4.9],speedScale:.9,fov:44,chapter:`tea_zen`,focusSummary:`Intimate Tea Pavilion cutaway reveal spotlighting Tetsubin/Chawan matcha vignette, Zabuton cushions, Gold-Leaf Rimpa Fusuma, Tokonoma Ikebana, indigo Tea Noren & copper lotus rain chains.`},{id:`tea_eaves_parasol`,pos:[7,4.15,3.6],target:[14,1.1,.4],speedScale:1,fov:43.5,chapter:`tea_zen`,focusSummary:`Silky rise clearing bridge festoon spans to reveal Tea Pavilion Onigawara roof ornaments, Tsuru-jima crane crag & the iconic crimson Nodate-gasa outdoor tea parasol with hanami dango bench.`},{id:`zen_tsukubai_sanzon`,pos:[9,3.65,.2],target:[13,.6,-2.6],speedScale:.96,fov:43.5,chapter:`tea_zen`,focusSummary:`Tranquil orbit over raked Shirakawa Karesansui gravel waves, carved Tsukubai basin & bamboo ladle, mossy Sanzon-seki Buddhist rock triad, tilting Shishi-odoshi & Shiori-do wicket gate.`},{id:`senbon_chozuya_inari`,pos:[9.1,4.45,-3.5],target:[11.6,2.05,-11.4],speedScale:.9,fov:44,chapter:`inari_shrine`,focusSummary:`Unobstructed royal diagonal down the 8-arch vermilion Senbon-Torii colonnade framing Chozuya purification pavilion, Saisen-bako, stacked Kazaridaru sake barrels, Ema & Omikuji rack.`},{id:`inari_terrace_crest`,pos:[6.8,6.6,-7.8],target:[10.4,1.75,-11.8],speedScale:1.06,fov:42.5,chapter:`inari_shrine`,focusSummary:`Elevated crest glide across Inari Shrine terrace spotlighting gilded Chigi roof horns, Katsuogi ridge billets, white Omikuji-musubi fortune lattice & Tamagaki stone balustrades.`},{id:`north_pine_canopy`,pos:[-1.8,8.95,-8.5],target:[-6.8,1.7,-11.4],speedScale:1.14,fov:41,chapter:`inari_shrine`,focusSummary:`High serene canopy glide clearing northern black pines and maples while maintaining steady NW gaze toward misty Arashiyama ridges and the steaming Onsen valley below.`},{id:`onsen_sake_tray`,pos:[-7.55,2.85,-6.95],target:[-12.6,.55,-10.8],speedScale:.88,fov:44.5,chapter:`onsen_bamboo`,focusSummary:`Hero unobstructed Yuzu Rotenburo reveal framing indigo Yu Noren, floating lacquered ukibune sake tray, coopered Hinoki buckets/stools, bamboo yu-guchi spout & woven privacy screens.`},{id:`bamboo_corridor_north`,pos:[-11.55,1.65,-4.4],target:[-13.4,1.25,-.4],speedScale:1,fov:44,chapter:`onsen_bamboo`,focusSummary:`Smooth entry into the clear Arashiyama Moso bamboo corridor framing bundled Take-hogaki footpath fences, glowing ashimoto-toro ground lanterns & mossy cedar meditation bench.`},{id:`bamboo_corridor_south`,pos:[-11.35,1.68,4],target:[-11.8,1.15,10],speedScale:1.02,fov:44,chapter:`onsen_bamboo`,focusSummary:`Gliding cleanly down the emerald bamboo tunnel past mossy forest boulders and southern Yukimi path lantern toward the glowing Jizo Bosatsu shrine ahead.`},{id:`jizo_cairns_sakura`,pos:[-8.3,2.35,9.6],target:[-11.7,.95,10.2],speedScale:.94,fov:43.5,chapter:`torii_vending`,focusSummary:`Close-up pass clear of cascading weeping sakura curtains framing Jizo Bosatsu, stacked tsumi-ishi river-stone cairns, smoking granite incense koro & bamboo sakura flower vases.`},{id:`nordic_cabin_pullback`,pos:[12.4,9.6,9.4],target:[-.8,2.95,.2],speedScale:.94,fov:41.5,chapter:`nordic_cabin`,focusSummary:`Dramatic aerial pull-back over the glowing Nordic Shou Sugi Ban timber cabin, warm living hearth glass, Edison string lights, standing-seam roof & curling twilight chimney smoke.`}],Qn={panorama:{pos:[20.4,13.6,21.8],target:[-.2,1.9,-.2],fov:40.5,resumeAutoFly:!0,portraitDistanceBoost:Xn,splineAnchorIndex:0},torii_vending:{pos:[-.4,2.45,17.8],target:[-.8,1.55,12.4],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:2},tea_zen:{pos:[7.6,2.75,8.6],target:[12.8,1.25,3.8],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:5},inari_shrine:{pos:[9.1,4.45,-3.5],target:[11.6,2.05,-11.4],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:8},onsen_bamboo:{pos:[-7.55,2.85,-6.95],target:[-12.6,.55,-10.8],fov:44.5,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:11},nordic_cabin:{pos:[9.8,6.4,11.8],target:[-.4,2.55,.2],fov:41.5,resumeAutoFly:!1,portraitDistanceBoost:.08,splineAnchorIndex:15}};Zn.length;function $n(e){let t=Qn[e]??Qn.panorama,n=Zn.length;return n<=0?0:(t.splineAnchorIndex%n+n)%n/n}var er=1.4,tr=.25,nr=1.25,rr=.32,ir=.65,ar=.9,or=36,sr=44,cr=-16,lr=16,ur=.2,dr=6.5,fr=-15,pr=15,mr=.055,hr=2,gr=44,_r=.22,vr=1.47,yr=.72,br=.88,xr=.85,Sr=.62,Cr=.74,wr=.72,Tr=.8,Er=.5,Dr=8.5,Or=.1,kr=.04,Ar=.032,jr=.16,Mr=4.4,Nr=3.2,Pr=1.6,Fr=1e-4,Ir=1e-6,Lr=.22;function Rr(e,t,n){return e<t?t:e>n?n:e}function zr(e){return e<0?0:e>1?1:e}function Br(e){let t=e%1;return t<0?t+1:t}function Vr(e){let t=zr(e);return t*t*(3-2*t)}function Hr(e,t,n){return e===t?n<e?0:1:Vr((n-e)/(t-e))}function Ur(e){let t=zr(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Wr(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function Gr(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable}function Kr(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function qr(e,t,n,r,i,a,o,s){let c=0,l=1,u=n-e,d=r-t;if(Math.abs(u)<1e-6){if(e<i||e>a)return!1}else{let t=1/u,n=(i-e)*t,r=(a-e)*t;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}if(Math.abs(d)<1e-6){if(t<o||t>s)return!1}else{let e=1/d,n=(o-t)*e,r=(s-t)*e;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}return l>=c&&l>=0&&c<=1}function Jr(e){let{camera:t,domElement:n,store:r,onUserInteraction:i}=e,a=!1,o=!1,s=Zn.length,c=new C(Zn.map(e=>new v(e.pos[0],e.pos[1],e.pos[2])),!0,`centripetal`),l=new C(Zn.map(e=>new v(e.target[0],e.target[1],e.target[2])),!0,`centripetal`),u=new v,d=new v,f=new v,p=new v,m=new v,h=new v,g=new v,_=new v,y=new v,b=new v,x=new v,S=new v,w=new v,T=new v,E=new v,D=new v,O=new v,k=new v(0,1,0),A=new v,j=new v,M=Qn.panorama.fov,N=!1,P=0,F=er,I={active:!1,elapsed:0,duration:nr,startPos:new v,controlPos:new v,endPos:new v,startTarget:new v,endTarget:new v,startFov:Qn.panorama.fov,endFov:Qn.panorama.fov,resumeAutoFlyOnComplete:!1,targetChapter:`panorama`},ee=r.getState(),L=!!ee.autoFly,R=ee.activeChapter,te=0,ne=Qn.panorama.fov,z=0,re=0,ie=!1,ae=0,oe=0,se=!1,V=!1,H=new Set,ce=()=>Hr(Tr,Er,t.aspect),le=e=>e+Dr*ce(),U=e=>{ne=e;let n=le(e);Math.abs(t.fov-n)>.001&&(t.fov=n,t.updateProjectionMatrix())},ue=e=>{let t=Br(e)*s,n=Math.floor(t)%s,r=(n+1)%s,i=Vr(t-Math.floor(t)),a=Zn[n],o=Zn[r],c=Math.round(t)%s;return{speedScale:a.speedScale+(o.speedScale-a.speedScale)*i,fov:a.fov+(o.fov-a.fov)*i,chapter:Zn[c].chapter}},de=(e,t,n)=>{let r=Br(e);c.getPoint(r,t),l.getPoint(r,n);let i=ce();if(i>1e-4){f.subVectors(t,n);let e=Hr(10,26,f.length()),r=1+Xn*i*e;t.copy(n).addScaledVector(f,r)}t.y<1.15&&(t.y=Yn)},W=e=>{let t=0,n=1/0;for(let r=0;r<96;r++){let i=r/96;c.getPoint(i,O);let a=O.distanceToSquared(e);a<n&&(n=a,t=i)}return t},G=new B(t,n);G.enableDamping=!0,G.dampingFactor=mr,G.enablePan=!0,G.screenSpacePanning=!1,G.minDistance=hr,G.maxDistance=gr,G.minPolarAngle=_r,G.maxPolarAngle=vr,G.minAzimuthAngle=-1/0,G.maxAzimuthAngle=1/0;let fe=()=>{let e=se||Kr();G.rotateSpeed=e?Sr:yr,G.zoomSpeed=e?Cr:br,G.panSpeed=e?wr:xr};fe();let K=()=>{w.copy(t.position),T.copy(G.target);let e=G.enableDamping;G.enableDamping=!1,G.update(),G.enableDamping=e,t.position.copy(w),G.target.copy(T),t.up.copy(k),t.lookAt(T),E.copy(t.position),D.copy(G.target),oe=0},q=()=>{S.copy(G.target);let e=Rr(G.target.x,cr,lr),n=Rr(G.target.y,ur,dr),r=Rr(G.target.z,fr,pr),i=!1;if(e!==G.target.x||n!==G.target.y||r!==G.target.z){let a=e-G.target.x,o=n-G.target.y,s=r-G.target.z;G.target.set(e,n,r),t.position.x+=a,t.position.y+=o,t.position.z+=s,i=!0}let a=Rr(t.position.x,-44,sr),o=Rr(t.position.y,ar,or),s=Rr(t.position.z,-44,sr);(a!==t.position.x||o!==t.position.y||s!==t.position.z)&&(t.position.set(a,o,s),i=!0),i&&t.lookAt(G.target)},J=(e,t)=>{o=!0;try{r.getState().autoFly!==e&&r.setAutoFly(e),t!==void 0&&r.getState().activeChapter!==t&&r.setActiveChapter(t)}finally{o=!1}},Y=e=>{(L||I.active||N)&&(L=!1,I.active=!1,N=!1,z=0,ie=!1,t.up.copy(k),t.lookAt(G.target),J(!1)),e&&i?.()},X=(e,n)=>{K(),te=Br(e),A.copy(t.position),j.copy(G.target),M=ne,P=0,F=Math.max(.05,n),N=!0,ie=!1};de(0,u,d),t.position.copy(u),G.target.copy(d),t.up.copy(k),U(Zn[0].fov),t.lookAt(G.target),K();let pe=e=>{if(!a){if(e){let e=r.getState().reducedMotion;if(!L){I.active=!1,b.set(0,0,0);let n=W(t.position),r=e?tr:er;L=!0,X(n,r)}J(!0)}else(L||N)&&(L=!1,N=!1,z=0,ie=!1,t.up.copy(k),t.lookAt(G.target),K()),J(!1)}},me=e=>{if(a)return;let n=Qn[e]??Qn.panorama,i=r.getState().reducedMotion;K(),b.set(0,0,0),N=!1,ie=!1,R=e,I.startPos.copy(t.position),I.startTarget.copy(G.target),I.endTarget.set(n.target[0],n.target[1],n.target[2]),I.endPos.set(n.pos[0],n.pos[1],n.pos[2]);let o=ce();o>1e-4&&n.portraitDistanceBoost>0&&(f.subVectors(I.endPos,I.endTarget),I.endPos.copy(I.endTarget).addScaledVector(f,1+n.portraitDistanceBoost*o)),I.endPos.y<ar&&(I.endPos.y=ar),I.controlPos.copy(I.startPos).add(I.endPos).multiplyScalar(.5);let s=Rr(Math.hypot(I.endPos.x-I.startPos.x,I.endPos.z-I.startPos.z)*.24,.85,7.5);I.controlPos.y=Math.max(I.startPos.y,I.endPos.y)+s;let c=qr(I.startPos.x,I.startPos.z,I.endPos.x,I.endPos.z,-5.8,5.8,-4.6,3.6),l=qr(I.startPos.x,I.startPos.z,I.endPos.x,I.endPos.z,-16.6,-8.4,-6.4,5.6);if(c||l){let e=2*(c?10.6:9.6)-.5*(I.startPos.y+I.endPos.y);I.controlPos.y=Math.max(I.controlPos.y,e)}I.startFov=ne,I.endFov=n.fov,I.elapsed=0,I.duration=i?rr:nr,I.resumeAutoFlyOnComplete=n.resumeAutoFly,I.targetChapter=e,I.active=!0,L=n.resumeAutoFly,J(L,e)},he=()=>{a||Y(!0)},ge=e=>{a||(se=e.pointerType===`touch`,fe(),V=!0,Y(!0))},_e=()=>{V=!1},ve=()=>{a||(se=!0,fe(),V=!0,Y(!0))},ye=e=>{e.touches.length===0&&(V=!1)},be=()=>{a||Y(!0)},xe=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`KeyQ`||e===`KeyE`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`PageUp`||e===`PageDown`||e===`ShiftLeft`||e===`ShiftRight`,Se=e=>{a||e.metaKey||e.ctrlKey||e.altKey||Gr(e.target)||xe(e.code)&&(H.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`||e.code===`PageUp`||e.code===`PageDown`)&&e.preventDefault(),Y(!0)))},Ce=e=>{H.delete(e.code)},we=()=>{V=!1,H.clear()};G.addEventListener(`start`,he),n.addEventListener(`pointerdown`,ge,{passive:!0}),n.addEventListener(`touchstart`,ve,{passive:!0}),n.addEventListener(`wheel`,be,{passive:!0}),typeof window<`u`&&(window.addEventListener(`pointerup`,_e,{passive:!0}),window.addEventListener(`pointercancel`,_e,{passive:!0}),window.addEventListener(`touchend`,ye,{passive:!0}),window.addEventListener(`touchcancel`,ye,{passive:!0}),window.addEventListener(`keydown`,Se),window.addEventListener(`keyup`,Ce),window.addEventListener(`blur`,we));let Te=r.subscribe(e=>{a||o||(e.activeChapter===R?e.autoFly!==L&&pe(e.autoFly):me(e.activeChapter))});return{controls:G,update:(e,n)=>{if(a)return;let i=Number.isFinite(e)?Rr(e,0,.1):0;ae+=i;let o=Number.isFinite(n)?n:ae,s=r.getState().reducedMotion;if(I.active){I.elapsed+=i;let e=I.duration>0?zr(I.elapsed/I.duration):1,n=Ur(e);m.lerpVectors(I.startPos,I.controlPos,n),h.lerpVectors(I.controlPos,I.endPos,n),t.position.lerpVectors(m,h,n),t.position.y<ar&&(t.position.y=ar),G.target.lerpVectors(I.startTarget,I.endTarget,n),U(I.startFov+(I.endFov-I.startFov)*n),Math.abs(z)>1e-5&&(z*=Math.exp(-6*i),Math.abs(z)<1e-5&&(z=0)),t.up.copy(k),t.lookAt(G.target),z!==0&&t.rotateZ(z),E.copy(t.position),D.copy(G.target),e>=1&&(I.active=!1,z=0,t.up.copy(k),t.lookAt(G.target),I.resumeAutoFlyOnComplete?(L=!0,X($n(I.targetChapter),s?tr:ir),J(!0,`panorama`)):(L=!1,K(),J(!1,I.targetChapter)));return}if(L){let e=s?140:84,n=ue(te),r=s?.85+.15*n.speedScale:n.speedScale;te=Br(te+i/e*r);let a=ue(te);de(te,u,d);let l=1;if(N){P+=i;let e=F>0?zr(P/F):1;l=Ur(e),e>=1&&(N=!1,l=1)}let f=s?0:(Math.sin(o*.55)*Or+Math.sin(o*.23+1.1)*kr)*l;if(u.y=Math.max(Yn,u.y+f),l<1?(t.position.lerpVectors(A,u,l),G.target.lerpVectors(j,d,l),U(M+(a.fov-M)*l)):(t.position.copy(u),G.target.copy(d),U(a.fov)),s||i<=1e-5)z=0,ie=!1;else{c.getTangent(te,p);let e=Math.atan2(p.x,p.z),t=0;ie&&(t=Rr(-(Wr(re,e)/i)*jr,-.032,Ar)*l),re=e,ie=!0;let n=1-Math.exp(-3.2*i);z+=(t-z)*n}t.up.copy(k),t.lookAt(G.target),Math.abs(z)>1e-5&&t.rotateZ(z),!N&&a.chapter!==R&&(R=a.chapter,J(!0,R)),E.copy(t.position),D.copy(G.target),oe=0;return}Math.abs(z)>1e-5&&(z*=Math.exp(-6*i),Math.abs(z)<1e-5&&(z=0)),t.up.copy(k);let l=(H.has(`KeyW`)||H.has(`ArrowUp`)?1:0)-(H.has(`KeyS`)||H.has(`ArrowDown`)?1:0),f=(H.has(`KeyD`)||H.has(`ArrowRight`)?1:0)-(H.has(`KeyA`)||H.has(`ArrowLeft`)?1:0),v=(H.has(`KeyE`)||H.has(`PageUp`)?1:0)-(H.has(`KeyQ`)||H.has(`PageDown`)?1:0),S=l!==0||f!==0||v!==0;if(S||b.lengthSq()>Fr){let e=Rr(t.position.distanceTo(G.target)/12,.65,2.15),n=H.has(`ShiftLeft`)||H.has(`ShiftRight`)?Pr:1;g.subVectors(G.target,t.position),g.y=0,g.lengthSq()<1e-6?g.set(0,0,-1):g.normalize(),_.crossVectors(g,k).normalize(),y.set(0,0,0),l!==0&&y.addScaledVector(g,l),f!==0&&y.addScaledVector(_,f);let r=Math.hypot(y.x,y.z);if(r>1e-5){let t=Mr*e*n;y.x=y.x/r*t,y.z=y.z/r*t}y.y=v*Nr*Rr(e,.8,1.5)*n;let a=1-Math.exp(-8.5*i);b.lerp(y,a),b.lengthSq()<=Fr&&!S?b.set(0,0,0):(x.copy(b).multiplyScalar(i),t.position.add(x),G.target.add(x))}G.update(),q();let C=t.position.distanceToSquared(E),w=G.target.distanceToSquared(D);C>Ir||w>Ir?oe=Lr:oe>0&&(oe=Math.max(0,oe-i)),E.copy(t.position),D.copy(G.target)},resize:(e,n)=>{a||e<=0||n<=0||(t.aspect=e/n,t.fov=le(ne),t.updateProjectionMatrix())},setAutoFly:pe,isAutoFlyActive:()=>L,flyToChapter:me,getActiveChapter:()=>R,isTransitioning:()=>I.active||N,isActivelyMoving:()=>L||I.active||N||V||H.size>0||b.lengthSq()>Fr||oe>0,getCameraDistance:()=>t.position.distanceTo(G.target),getFlightProgress:()=>te,dispose:()=>{a||(a=!0,H.clear(),Te(),G.removeEventListener(`start`,he),n.removeEventListener(`pointerdown`,ge),n.removeEventListener(`touchstart`,ve),n.removeEventListener(`wheel`,be),typeof window<`u`&&(window.removeEventListener(`pointerup`,_e),window.removeEventListener(`pointercancel`,_e),window.removeEventListener(`touchend`,ye),window.removeEventListener(`touchcancel`,ye),window.removeEventListener(`keydown`,Se),window.removeEventListener(`keyup`,Ce),window.removeEventListener(`blur`,we)),G.dispose())}}}var Yr={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Xr=[`isometric`,`cutaway`,`interior`],Zr=2/46,Qr=768,$r=.05,ei=150,ti=1,ni=24,ri=18,ii=23,ai=1500,oi=32,si=1e3,ci=17.5,li=8e3,ui=2,di=4e3,fi=45,pi=3e3,mi=2500,hi=32.5,gi=6;function _i(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function vi(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function yi(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function bi(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function xi(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Si(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function Ci(e,t){let{preloader:n,progressBar:r,statusEl:i}=xi(),a=vi(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function wi(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=xi();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Si(!0)}function Ti(e,t){if(typeof document>`u`)return;let n=t??bi(),{preloader:r,fallbackCopy:i}=xi(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=U(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Si(!1)}function Ei(e=!0){if(typeof document>`u`)return;let{preloader:t}=xi(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Si(!0)}function Di(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function Oi(e){let{store:t,mobileBreakpointPx:n=Qr,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):ii,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=_i(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,D=!1,O=yi(C,void 0,E,w),k=!1,A=1e3/60,j=!1,M=ni,N=0,P=0,F=0,I=0,ee=0,L=0,R=(e=ri)=>{A=1e3/60,j=!1,M=e,N=0,P=0,F=0,I=0},te=()=>!j||A<=0?60:1e3/A,ne=()=>j?A:1e3/60,z=()=>{d||(b=_i(),x&&(x=!1,M=Math.max(M,gi)))},re=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},ie=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!D&&E===`balanced`&&(E=`high`),i=!0),O=yi(C,void 0,E,w),i&&re(),o&&(o.setPixelRatio(O),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,O)},B=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(D=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),O=yi(C,void 0,E,w),(i||!t)&&(re(),ie()),R(ri),ee=di},ae=e=>{B(e,!1,!1)},oe=t=>{d||T===t||(T=t,w=t,D=!1,L=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),O=yi(C,void 0,E,w),re(),ie(),e.onQualityModeChange?.(w,C),R(ri),ee=di)},se=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;z(),t.setQualityMode(n),oe(n)},V=e=>{if(!(e>ei||e<ti)){if(M>0)--M;else if(j?A+=(e-A)*Zr:(A=e,j=!0),ee>0)ee=Math.max(0,ee-e);else if(A>i?(N+=e,F=0):N=Math.max(0,N-e*2),A>oi?P+=e:P=Math.max(0,P-e*2),E===`high`){if(N>=ai){B(`balanced`,!0,!0);return}}else if(E===`balanced`){if(P>=si||N>=ai){B(`low`,!0,!0);return}!C&&w===`ultra`&&L<ui&&(A<ci?(F+=e,F>=li&&(L+=1,B(`high`,!0,!1))):F=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(A>fi){if(I+=e,I>=pi){s.setBypass(!0),c?.setQuality(!0),R(ri),ee=di;return}}else I=Math.max(0,I-e*2)}L<ui&&(A<ci?(F+=e,F>=li&&(L+=1,B(`balanced`,!0,!1))):F=0)}}},H=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},ce=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),le=t=>{if(_=null,!ce())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,M=Math.max(M,gi))):!x&&t-b>=mi&&(x=!0),x&&v!==null&&t-v<hi){ce()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(le));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,$r);y+=r,x||V(n),l?.(r,y),ce()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(le))},ue=()=>{ce()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(le))},de=null,W=n=>{n.preventDefault(),m=!0,H();let r=t.getState().lang;Ti(U(`fallback.webglContextLost`,r),r),e.onContextLost?.()},G=()=>{m=!1,Ei(h),R(ri),re(),ie(),e.onContextRestored?.(),ue()},fe=e=>{de!==e&&(de&&(de.removeEventListener(`webglcontextlost`,W),de.removeEventListener(`webglcontextrestored`,G)),de=e,de&&(de.addEventListener(`webglcontextlost`,W,!1),de.addEventListener(`webglcontextrestored`,G,!1),de.hasAttribute(`tabindex`)||de.setAttribute(`tabindex`,`-1`)))};fe(a);let K=()=>{typeof document<`u`&&(document.hidden?H():(v=null,z(),R(ri),ue()))},q=()=>{H()},J=()=>{v=null,z(),R(ri),ue()},Y=()=>{d||k||(k=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{k=!1,ie()}):(k=!1,ie()))},X=null;typeof ResizeObserver==`function`&&a&&(X=new ResizeObserver(Y),X.observe(a));let pe=null,me=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{pe=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==pe.matches&&t.setState({reducedMotion:pe.matches}),typeof pe.addEventListener==`function`?pe.addEventListener(`change`,me):typeof pe.addListener==`function`&&pe.addListener(me)}catch{pe=null}let he=typeof document<`u`?document.getElementById(`skip-links-nav`):null,ge=he?.querySelector(`.skip-links-nav__title`)??null,_e=he?.querySelector(`.skip-links-nav__list`)??null,ve=null,ye=null,be=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},xe=e=>{if(!he)return;let t=e??!he.classList.contains(`is-open`);he.classList.toggle(`is-open`,t),t&&he.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},Se=e=>{e.preventDefault(),he?.classList.remove(`is-open`),be()};if(_e){let e=_e.querySelector(`[data-skip-to-3d]`);e?ye=e:typeof document<`u`&&(ve=document.createElement(`li`),ye=document.createElement(`a`),ye.className=`skip-links-nav__link`,ye.href=`#cabin-canvas`,ye.setAttribute(`data-skip-to-3d`,`true`),ye.hidden=m,ve.hidden=m,ve.appendChild(ye),_e.insertBefore(ve,_e.firstChild)),ye?.addEventListener(`click`,Se)}let Ce=e=>{e.key===`Escape`&&(he?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),be())},we=e=>{if(!he)return;let t=e.relatedTarget;t&&he.contains(t)||he.classList.remove(`is-open`)};he?.addEventListener(`keydown`,Ce),he?.addEventListener(`focusout`,we);let Te=null,Ee=null,De=null,Oe=null,ke=null,Ae=null,je=null,Me=null,Ne=null,Z=t.getState(),Pe=!1,Fe=Z.season,Ie=Z.targetSeasonValue,Le=Z.timeOfDay,Re=Z.viewMode,ze=Z.activeAreaId,Be=Z.openCardAreaId,Ve=Z.focusedProp,He=Z.portalModalProp,Ue=Z.inspectingProp,We=Z.cinemaTourActive,Ge=Z.lang,Ke=Z.qualityMode,qe=Z.audioEnabled,Je=Z.frontDoorOpen,Ye=Z.patioDoorOpen,Xe=Z.hearthStage,Ze=Z.mainLightDimmer,Qe=Z.vinylMood,$e=Z.deskLampOn,et=Z.loftBlindsOpen,tt=Z.bedsideLampOn,Q=Z.gardenLightsOn,nt=Z.pillTakenToday,rt=Z.workoutSessionLogged,it=Z.atriumPendantOn,at=Z.espressoBrewing,ot=Z.clockSmoothSweep,st=Z.terraceTubOn,$=Z.wellnessMirrorMode,ct=Z.stringLightsOn,lt=Z.playerPos[0],ut=Z.playerPos[1],dt=Z.playerPos[2],ft=Z.playerYaw,pt=()=>{let e=t.getState(),n=Pe&&(Fe!==e.season||Ie!==e.targetSeasonValue||Le!==e.timeOfDay||Re!==e.viewMode||ze!==e.activeAreaId||Be!==e.openCardAreaId||Ve!==e.focusedProp||He!==e.portalModalProp||Ue!==e.inspectingProp||We!==e.cinemaTourActive||Ge!==e.lang||Ke!==e.qualityMode||qe!==e.audioEnabled||Je!==e.frontDoorOpen||Ye!==e.patioDoorOpen||Xe!==e.hearthStage||Ze!==e.mainLightDimmer||Qe!==e.vinylMood||$e!==e.deskLampOn||et!==e.loftBlindsOpen||tt!==e.bedsideLampOn||Q!==e.gardenLightsOn||nt!==e.pillTakenToday||rt!==e.workoutSessionLogged||it!==e.atriumPendantOn||at!==e.espressoBrewing||ot!==e.clockSmoothSweep||st!==e.terraceTubOn||$!==e.wellnessMirrorMode||ct!==e.stringLightsOn||Math.abs(lt-e.playerPos[0])>1e-4||Math.abs(ut-e.playerPos[1])>1e-4||Math.abs(dt-e.playerPos[2])>1e-4||Math.abs(ft-e.playerYaw)>1e-4);if(Pe=!0,Fe=e.season,Ie=e.targetSeasonValue,Le=e.timeOfDay,Re=e.viewMode,ze=e.activeAreaId,Be=e.openCardAreaId,Ve=e.focusedProp,He=e.portalModalProp,Ue=e.inspectingProp,We=e.cinemaTourActive,Ge=e.lang,Ke=e.qualityMode,qe=e.audioEnabled,Je=e.frontDoorOpen,Ye=e.patioDoorOpen,Xe=e.hearthStage,Ze=e.mainLightDimmer,Qe=e.vinylMood,$e=e.deskLampOn,et=e.loftBlindsOpen,tt=e.bedsideLampOn,Q=e.gardenLightsOn,nt=e.pillTakenToday,rt=e.workoutSessionLogged,it=e.atriumPendantOn,at=e.espressoBrewing,ot=e.clockSmoothSweep,st=e.terraceTubOn,$=e.wellnessMirrorMode,ct=e.stringLightsOn,lt=e.playerPos[0],ut=e.playerPos[1],dt=e.playerPos[2],ft=e.playerYaw,n&&z(),T!==e.qualityMode&&oe(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Ee!==e.qualityMode&&(Ee=e.qualityMode,r.dataset.quality=e.qualityMode),De!==e.season&&(De=e.season,r.dataset.season=e.season),Oe!==e.timeOfDay&&(Oe=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;ke!==i&&(ke=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(Ae!==o||je!==e.lang)&&(Ae=o,je=e.lang,o.setAttribute(`aria-label`,U(`hud.canvasAria`,e.lang))),Te!==e.lang){if(Te=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,he){he.setAttribute(`aria-label`,U(`skipLinks.ariaLabel`,e.lang)),ge&&(ge.textContent=U(`skipLinks.title`,e.lang)),ye&&(ye.textContent=U(`skipLinks.skipTo3d`,e.lang));let t=he.querySelector(`a[href="/support/"]`);t&&(t.textContent=U(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=xi();t&&t.setAttribute(`aria-label`,U(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=U(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Me!==e.lang||Ne!==m)){let{fallbackCopy:t}=xi();t&&(Me=e.lang,Ne=m,t.textContent=U(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};pt();let mt=t.subscribe(pt),ht=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(he?.classList.contains(`is-open`)){he.classList.remove(`is-open`),be(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&be(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):be()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||Di(n.target))return;let o=Yr[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Xr[(Xr.indexOf(r.viewMode)+1)%Xr.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,K),typeof window<`u`&&(window.addEventListener(`pagehide`,q),window.addEventListener(`pageshow`,J),window.addEventListener(`resize`,Y,{passive:!0}),window.visualViewport?.addEventListener(`resize`,Y,{passive:!0}),window.addEventListener(`keydown`,ht),window.addEventListener(`pointerdown`,z,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,z,{passive:!0,capture:!0}),window.addEventListener(`wheel`,z,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,z,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,z,{passive:!0,capture:!0}),window.addEventListener(`keydown`,z,{passive:!0,capture:!0}));let gt=e=>{d||(e.canvas!==void 0&&(a=e.canvas,fe(a),X&&a&&(X.disconnect(),X.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),re(),ie())},_t=e=>{d||(e&&(l=e),f=!0,p=!1,z(),ie(),ue())};return o&&(re(),ie()),l&&e.autoStart!==!1&&_t(),{attachRenderTargets:gt,start:_t,stop:()=>{f=!1,p=!1,H()},pause:()=>{p=!0,H()},resume:()=>{d||(p=!1,z(),R(ri),ue())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),Ci(e,t)},revealCanvas:()=>{h=!0,z(),wi(a)},showWebGLFallback:e=>{Ti(e,t.getState().lang)},hideWebGLFallback:()=>{Ei(h)},toggleSkipLinks:xe,updateSize:ie,getCurrentDpr:()=>O,getAverageFps:te,getEmaFrameMs:ne,getPerfTier:()=>E,setPerfTier:ae,getQualityMode:()=>w,setQualityMode:se,notifyActivity:z,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,H(),mt(),fe(null),X?.disconnect(),X=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,K),typeof window<`u`&&(window.removeEventListener(`pagehide`,q),window.removeEventListener(`pageshow`,J),window.removeEventListener(`resize`,Y),window.visualViewport?.removeEventListener(`resize`,Y),window.removeEventListener(`keydown`,ht),window.removeEventListener(`pointerdown`,z,!0),window.removeEventListener(`pointermove`,z,!0),window.removeEventListener(`wheel`,z,!0),window.removeEventListener(`touchstart`,z,!0),window.removeEventListener(`touchmove`,z,!0),window.removeEventListener(`keydown`,z,!0)),pe&&=(typeof pe.removeEventListener==`function`?pe.removeEventListener(`change`,me):typeof pe.removeListener==`function`&&pe.removeListener(me),null),he?.removeEventListener(`keydown`,Ce),he?.removeEventListener(`focusout`,we),ye?.removeEventListener(`click`,Se),ve?.remove())}}}var ki=[],Ai=[0,0,0],ji=18,Mi={living:`panorama`,study:`torii_vending`,loft:`tea_zen`,wellness:`inari_shrine`,deck:`onsen_bamboo`};function Ni(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Pi(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function Fi(){if(typeof window>`u`)return!1;try{return new URLSearchParams(window.location.search).get(`nosync`)===`1`}catch{return!1}}function Ii(e,t){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let n=new re({canvas:e,antialias:t,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!n.capabilities.isWebGL2)throw n.dispose(),Error(`WebGL2 context could not be created`);return n.outputColorSpace=s,n.toneMapping=0,n.shadowMap.enabled=!0,n.shadowMap.type=1,n}var Li=!1;async function Ri(){if(typeof document>`u`||typeof window>`u`)return null;if(Li)return window.__cabinApp??null;Li=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Ti(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=ue(),n=Fi()?()=>{}:Jn(t),r=null,i=null,a=null,o=null,s=null,c=!1,p=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),m=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),h=NaN,g=0,_=0,v=0,y=0,b=0,x=1,S=!1,C=e=>{},w=(e,n)=>{a&&a.setQualityMode(t.getState().qualityMode,n)},T=()=>{s?.notifyActivity();let e=!t.getState().autoFly;r?r.setAutoFly(e):t.setAutoFly(e)},E=e=>{s?.notifyActivity(),r?r.flyToChapter(e):t.setActiveChapter(e)},D=Oi({store:t,canvas:e,autoStart:!1,onFocusArea:e=>{E(Mi[e])},onSetViewMode:()=>{},onToggleAudio:()=>{},onEscapeInspect:()=>{s?.notifyActivity(),t.getState().uiHidden&&t.setUiHidden(!1)},onToggleCinemaTour:T,onPerfTierChange:w,onQualityModeChange:e=>{C(e)},shouldStayAwake:()=>{let e=t.getState(),n=!!r?.isActivelyMoving(),i=!!r?.isTransitioning(),a=+(e.timeOfDay===`day`),o=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-a)>.005;return!!(n||i||S||o)},onContextRestored:()=>{C(D.getQualityMode())}});s=D;let O;try{O=Ii(e,t.getState().qualityMode===`eco`)}catch{return n(),D.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),D.showWebGLFallback(U(`fallback.webglUnavailable`,t.getState().lang)),null}p=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),m=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),O.setPixelRatio(D.getCurrentDpr()),O.setSize(p,m,!1);let k=new f,A=new u(38,p/m,.1,180),j=t.getState().qualityMode,M=D.isMobileViewport();D.setPreloaderProgress(.12,U(`preloader.loadingModel`,t.getState().lang));let N,P=null;try{let[e,t]=await Promise.all([Be(`/home/`,e=>{D.setPreloaderProgress(.12+Ni(e)*.68)},{isMobile:M,qualityMode:j}),ce(`/home/`,{isMobile:M,qualityMode:j}).catch(()=>null)]);N=e,P=t}catch{return n(),D.dispose(),O.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),D.showWebGLFallback(U(`fallback.webglUnavailable`,t.getState().lang)),null}D.setPreloaderProgress(.84,U(`preloader.compilingShaders`,t.getState().lang));let F=null,I=null,ee=()=>{document.body?.classList.add(`is-dragging`),D.notifyActivity()},L=()=>{document.body?.classList.remove(`is-dragging`)};try{N.groups.Roof_Detachable.visible=!0,N.syncBlindSlats(),k.add(N.root),P&&k.add(P.root),i=Pt(k,O,N,{isMobile:M,qualityMode:j,singlePass:j===`eco`}),a=H(N.root,N.lightmapTexture,{isMobile:M,perfTier:D.getPerfTier(),qualityMode:j}),F=zn({terraceTubWater:N.propAnimNodes.terraceTubWater}),k.add(F.group),o=$t(O,k,A,{isMobile:M,initialTier:D.getPerfTier(),singlePass:j===`eco`}),w(D.getPerfTier(),M),D.attachRenderTargets({canvas:e,renderer:O,postPipeline:o,lightingRig:i,onResize:(e,t)=>{p=Math.max(1,e),m=Math.max(1,t),r?r.resize(p,m):(A.aspect=p/m,A.updateProjectionMatrix())}}),r=Jr({camera:A,domElement:e,store:t,onUserInteraction:()=>{D.notifyActivity()}}),r.resize(p,m),r.controls.addEventListener(`start`,ee),r.controls.addEventListener(`end`,L),I=de(t,{onToggleAutoFly:T,onSelectChapter:E,onSelectSeason:e=>{D.notifyActivity(),t.setSeason(e)},onToggleTimeOfDay:()=>{D.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onToggleQualityMode:()=>{D.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;D.setQualityMode(e)},onToggleUiHidden:e=>{D.notifyActivity(),t.setUiHidden(e)}})}catch{return n(),I?.dispose(),r&&(r.controls.removeEventListener(`start`,ee),r.controls.removeEventListener(`end`,L),r.dispose()),F?.dispose(),a?.dispose(),i?.dispose(),o?.dispose(),P&&(k.remove(P.root),P.dispose()),N.dispose(),D.dispose(),O.dispose(),document.body?.classList.remove(`is-dragging`),e.setAttribute(`data-cabin-boot`,`fallback`),D.showWebGLFallback(U(`fallback.webglUnavailable`,t.getState().lang)),null}let R=i,te=a,ne=F,z=o,re=r,ie=I,B=t.getState(),ae=B.qualityMode===`eco`,oe=M||ae||D.getPerfTier()!==`high`,se=!1,V=1,le=1,W=+!!B.stringLightsOn,G=B.loftBlindsOpen,fe=0,K=!1,q={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,mainLightDimmer:B.mainLightDimmer,deskLampOn:B.deskLampOn,bedsideLampOn:B.bedsideLampOn,gardenLightsOn:B.gardenLightsOn,blindsOpen:B.loftBlindsOpen,cutawayFactor:0,isMobile:oe,qualityMode:B.qualityMode,singlePass:ae,hearthStage:B.hearthStage,atriumPendantOn:B.atriumPendantOn,espressoBrewing:!1,espressoCupReady:!1,terraceTubOn:B.terraceTubOn,wellnessMirrorMode:B.wellnessMirrorMode,stringLightsOn:B.stringLightsOn,vinylPlaying:!1,pillTakenToday:!1,weatherCode:B.weather.weatherCode,viewMode:`isometric`,cameraDistance:32,frontDoorOpen:!1,patioDoorOpen:!1,reducedMotion:B.reducedMotion},J={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,interiorWarmth:V,fireplaceGlow:0,gardenGlow:le,blindsOpen:G,windStrength:B.reducedMotion?.18:1,rainIntensity:fe,cutawayFactor:0,stringLightsGlow:W,qualityMode:B.qualityMode,singleLightBoost:ae?.24:0},Y={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,chimneySmokeIntensity:B.chimneySmokeIntensity,reducedMotion:B.reducedMotion,hearthStage:B.hearthStage,terraceTubOn:B.terraceTubOn,espressoBrewing:!1,espressoSteamLevel:0,cutawayFactor:0,isInterior:!1,isMobile:oe},X={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,lanternsLit:!0,onsenSteaming:!0,matsuriFestival:!1,collectedCranes:ki,playerPos:Ai,viewMode:`isometric`,isMobile:oe,singlePass:ae,reducedMotion:B.reducedMotion,skyMistColor:null};C=e=>{if(c)return;let t=D.isMobileViewport(),n=e===`eco`,r=D.getPerfTier();z.setSinglePass(n),n||(z.setBypass(!1),z.setPerfTier(r,t),z.resize(p,m)),R.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}),te.setQualityMode(e,t);let i=t||n||r!==`high`;q.isMobile=i,q.qualityMode=e,q.singlePass=n,J.qualityMode=e,Y.isMobile=i,X.isMobile=i,X.singlePass=n};let pe=(e,n,r,i)=>{let a=t.getState(),o=D.isMobileViewport(),s=a.qualityMode,c=s===`eco`,u=o||c||D.getPerfTier()!==`high`,f=Pi(a.seasonValue),p=Ni(a.mainLightDimmer*.72+(a.atriumPendantOn?.16:0)+(a.deskLampOn?.1:0)+(a.bedsideLampOn?.12:0)+(a.wellnessMirrorMode>0?.05:0)),m=Ni((a.gardenLightsOn?.78:0)+(a.stringLightsOn?.22:0)),h=+!!a.stringLightsOn,g=Ni(a.loftBlindsOpen),_=f*.45;if(a.weather.weatherCode>=51&&(_=Math.max(_,.85)),_=Ni(_),!se)se=!0,V=p,le=m,W=h,G=g,fe=_;else if(e>0){let t=a.reducedMotion?40:10,n=1-Math.exp(-t*e),r=a.reducedMotion?40:4.5,i=1-Math.exp(-r*e);V+=(p-V)*n,le+=(m-le)*n,W+=(h-W)*n,G+=(g-G)*n,fe+=(_-fe)*i}let v=a.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),y=Ni(a.hearthIntensity)*v;q.time=n,q.seasonValue=a.seasonValue,q.dayFactor=a.dayFactor,q.fireplaceOn=a.fireplaceOn,q.hearthIntensity=a.hearthIntensity,q.mainLightDimmer=a.mainLightDimmer,q.deskLampOn=a.deskLampOn,q.bedsideLampOn=a.bedsideLampOn,q.gardenLightsOn=a.gardenLightsOn,q.blindsOpen=a.loftBlindsOpen,q.cutawayFactor=0,q.isMobile=u,q.qualityMode=s,q.singlePass=c,q.hearthStage=a.hearthStage,q.atriumPendantOn=a.atriumPendantOn,q.terraceTubOn=a.terraceTubOn,q.wellnessMirrorMode=a.wellnessMirrorMode,q.stringLightsOn=a.stringLightsOn,q.weatherCode=a.weather.weatherCode,q.viewMode=`isometric`,q.cameraDistance=r,q.reducedMotion=a.reducedMotion,R.update(q);let b=R.getActivePointLightCount();if(J.time=n,J.seasonValue=a.seasonValue,J.dayFactor=a.dayFactor,J.interiorWarmth=V,J.fireplaceGlow=y,J.gardenGlow=le,J.blindsOpen=G,J.windStrength=a.reducedMotion?.18:1,J.rainIntensity=fe,J.cutawayFactor=0,J.stringLightsGlow=W,J.qualityMode=s,J.singleLightBoost=c||b<=1?.24:0,te.update(J),Y.time=n,Y.dt=e,Y.seasonValue=a.seasonValue,Y.dayFactor=a.dayFactor,Y.fireplaceOn=a.fireplaceOn,Y.hearthIntensity=a.hearthIntensity,Y.chimneySmokeIntensity=a.chimneySmokeIntensity,Y.reducedMotion=a.reducedMotion,Y.hearthStage=a.hearthStage,Y.terraceTubOn=a.terraceTubOn,Y.cutawayFactor=0,Y.isInterior=!1,Y.isMobile=u,ne.update(Y),P){let t=k.fog;X.time=n,X.dt=e,X.seasonValue=a.seasonValue,X.dayFactor=a.dayFactor,X.lanternsLit=!0,X.onsenSteaming=!0,X.matsuriFestival=!1,X.collectedCranes=ki,X.playerPos=Ai,X.viewMode=i<ji?`cutaway`:`isometric`,X.isMobile=u,X.singlePass=c,X.reducedMotion=a.reducedMotion,X.skyMistColor=t instanceof l||t instanceof d?t.color:null,P.update(X)}},me=(n,r)=>{t.stepSimulation(n),re.update(n,r);let i=!Number.isNaN(h)&&(Math.abs(A.position.x-h)>1e-4||Math.abs(A.position.y-g)>1e-4||Math.abs(A.position.z-_)>1e-4||Math.abs(A.quaternion.x-v)>1e-4||Math.abs(A.quaternion.y-y)>1e-4||Math.abs(A.quaternion.z-b)>1e-4||Math.abs(A.quaternion.w-x)>1e-4);h=A.position.x,g=A.position.y,_=A.position.z,v=A.quaternion.x,y=A.quaternion.y,b=A.quaternion.z,x=A.quaternion.w,S=i;let a=Math.hypot(A.position.x,A.position.y,A.position.z),o=re.getCameraDistance();N.updateLod(`isometric`,a,null);let s=N.propAnimNodes.weatherAnemometer;s&&!t.getState().reducedMotion&&(s.rotation.y+=n*1.4),pe(n,r,a,o),A.updateMatrixWorld(!0),z.render(n),ie.update(),K||(K=!0,D.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),D.revealCanvas())},he=()=>{c||(c=!0,Li=!1,document.body?.classList.remove(`is-dragging`),D.dispose(),n(),ie.dispose(),re.controls.removeEventListener(`start`,ee),re.controls.removeEventListener(`end`,L),re.dispose(),ne.dispose(),te.dispose(),R.dispose(),z.dispose(),P&&(k.remove(P.root),P.dispose()),N.dispose(),O.dispose(),window.__cabinApp?.dispose===he&&delete window.__cabinApp)};D.setPreloaderProgress(.88,U(`preloader.compilingShaders`,t.getState().lang)),re.update(0,0);let ge=Math.hypot(A.position.x,A.position.y,A.position.z),_e=re.getCameraDistance();N.updateLod(`isometric`,ge,null),pe(0,0,ge,_e),A.updateMatrixWorld(!0);let ve=z.ensureReady();if(typeof O.compileAsync==`function`)try{await Promise.all([O.compileAsync(k,A),ve])}catch{O.compile(k,A),await ve}else O.compile(k,A),await ve;if(c||(z.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),c))return null;D.setPreloaderProgress(.96,U(`preloader.ready`,t.getState().lang));let ye={store:t,navigation:re,lightingRig:R,postPipeline:z,seasonMaterials:te,particles:ne,hud:ie,scene:k,camera:A,renderer:O,lifecycle:D,cabin:N,loadedCabin:N,japanWorld:P,getPerfTier:()=>D.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{D.notifyActivity(),D.setQualityMode(e)},getAssetVariant:()=>N.assetVariant,getActivePointLightCount:()=>R.getActivePointLightCount(),isIdleThrottled:()=>D.isIdleThrottled(),getTargetFps:()=>D.getTargetFps(),dispose:he};return window.__cabinApp=ye,D.start(me),ye}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{Ri()},{once:!0}):Ri());