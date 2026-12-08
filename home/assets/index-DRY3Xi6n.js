const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-ewqc61W1.js","assets/vendor-postprocessing-6OzLCINj.js","assets/vendor-three-core-sXzNeUXJ.js"])))=>i.map(i=>d[i]);
import{At as e,Bn as t,Cn as n,D as r,Dt as i,Fn as a,Gn as o,H as s,I as c,In as l,L as u,Nn as d,On as f,R as p,Sn as m,Tt as h,V as g,Vn as _,Wn as v,ar as y,c as b,d as x,dt as S,f as C,ft as w,g as T,jt as E,kt as D,l as O,lt as k,m as A,mt as j,nt as M,o as N,or as P,p as F,pt as I,sr as ee,tt as te,ut as L,vt as R,yt as ne,z}from"./vendor-three-core-sXzNeUXJ.js";import{a as B,i as V,n as H,o as re,r as U,t as ie}from"./vendor-three-CaCgl9sA.js";import{a as ae,c as W,d as oe,i as G,l as se,n as K,o as q,r as ce,s as le,t as ue,u as de}from"./cabin-shaders-niYJ1ihn.js";import{t as fe}from"./vendor-bvh-JawudJ4d.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var pe=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],me=ae.props.map(e=>e.nodeName),he=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function ge(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function J(e){return Array.isArray(e)?e:[e]}function _e(e,t){return J(e.material).some(e=>t(e.name||``))}function Y(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||_e(e,e=>e===`Mat_Int_Glass_Carafe`)}function ve(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function ye(e,t){return t||Y(e)||ve(e)?!0:_e(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function be(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||_e(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function xe(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||_e(e,e=>e===`Mat_Terrace_Tub_Water`)}function Se(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function Ce(e,t,n){if(!(e instanceof R)||Se(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new ne({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var we=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],Te=11.2,Ee=10.4;function X(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof I?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function De(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof I)return r;let i=null;return r.traverse(e=>{!i&&e instanceof I&&(i=e)}),i}function Oe(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=J(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function ke(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Ae(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof v&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var je=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),Me=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Ne=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),Pe=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],Fe=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),Ie=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),Le=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),Re=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),ze=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),Be=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function Ve(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function He(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function Ue(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=J(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Ne.has(t)||Pe.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>Fe.has(e)))return!1;let t=Ve(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(je.has(e)||Me.some(t=>e.startsWith(t)))return!1;let c=Ve(e,i);if(a.length>0){if(a.every(e=>Re.has(e))||a.every(e=>Le.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>ze.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>Ie.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&He(c)||a.every(e=>!Be.has(e))&&c&&c.min.y>=.27&&He(c))return!1}return!0}function We(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function Ge(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function Ke(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,i=ge(`models/nordic_cabin_mobile.glb`,e),a=ge(`models/nordic_cabin.glb`,e),l=ge(`textures/cabin_lightmap_mobile.webp`,e),u=ge(`textures/cabin_lightmap.webp`,e),d=ge(`textures/cabin_lightmap.png`,e),f=0,p=0,m=()=>{t&&t(Math.min(1,Math.max(0,f*.8+p*.2)))};await U.ready;let h=new V;h.setMeshoptDecoder(U);let g=new o,[_,v]=await Promise.all([We(h,r,i,a,e=>{f=e,m()}),Ge(g,r,l,u,d,e=>{p=e,m()})]),y=_.gltf,b=_.variant,x=v.texture,S=v.variant;f=1,p=1,m(),x.name=`cabin_lightmap`,x.channel=1,x.colorSpace=``,x.flipY=!1,x.generateMipmaps=!0,x.minFilter=M,x.magFilter=te,x.wrapS=F,x.wrapT=F,x.needsUpdate=!0;let C=y.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let T={};for(let e of pe){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new c;t.name=e,C.add(t),T[e]=t}}let E={};for(let e of me){let t=C.getObjectByName(e);if(t)E[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new c;t.name=e,C.add(t),E[e]=t}}let D=X(E.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),O=X(E.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),k=X(E.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),A=X(E.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),j=X(E.Prop_Wall_Clock,C,`Clock_Hand_Hour`),P=X(E.Prop_Wall_Clock,C,`Clock_Hand_Minute`),ee=X(E.Prop_Wall_Clock,C,`Clock_Hand_Second`),L=De(E.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),R=De(E.Prop_Study_PC,C,`Emissive_PC_Screen_L`),ne=De(E.Prop_Study_PC,C,`Emissive_PC_Screen_R`),z=[];(E.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&z.push(e)}),z.sort((e,t)=>e.name.localeCompare(t.name));let B={};for(let e of he)B[e]=[];let H=[],re=new Set,ie=[],W=new Set,oe=new Map,G=new Map,se=new Set,K=new N,q=0;for(let e of pe){let t=T[e],n=ae.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof I))return;let o=xe(a),s=be(a),c=Y(a),l=ve(a),u=ye(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=Ce(t,G,se);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=Ce(a.material,G,se);e!==a.material&&(a.material=e)}}let d=Oe(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),W.has(a)||(W.add(a),ie.push(a));else if(d!==null||i){let e=d??`cove`;re.has(a)||(re.add(a),ke(a,e,oe),B[e].push(a),H.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of J(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of J(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&J(a.material).every(e=>e.transparent),i=!r&&Ue(a,e,t,n.castShadow,K);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of J(a.material))e.forceSinglePass=!0;i&&(q+=1)}})}let ce=G.size;for(let e of se)e.dispose();se.clear();let le=!1,ue=null,de=[],fe=new Float32Array,_e=new Float32Array,Se=new w,je=new w,Me=E.Prop_Loft_Blinds??null;if(Me&&z.length>=4){let e=[];for(let t=0;t<z.length;t+=1){let n=z[t],r=null;n instanceof I?r=n:n.traverse(e=>{!r&&e instanceof I&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){ue=new s(t.geometry,i,e.length),ue.name=`Loft_Blinds_Slats_Instanced`,ue.castShadow=!0,ue.receiveShadow=!0,ue.frustumCulled=!1,Me.add(ue);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(q=Math.max(0,q-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}q+=1,de=e,fe=new Float32Array(e.length),_e=new Float32Array(e.length),fe.fill(NaN),_e.fill(NaN),le=!0}}}let Ne=()=>{if(!ue||!Me||de.length===0)return;let e=!1;for(let t=0;t<de.length;t+=1){let n=de[t].pivot,r=n.rotation.x,i=n.position.y,a=fe[t],o=_e[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<de.length;e+=1){let{pivot:n,mesh:r}=de[e];n.parent===Me?(n.updateMatrix(),r===n?Se.copy(n.matrix):r.parent===n?(r.updateMatrix(),Se.multiplyMatrices(n.matrix,r.matrix)):(t||=(Me.updateMatrixWorld(!0),je.copy(Me.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),Se.multiplyMatrices(je,r.matrixWorld))):(t||=(Me.updateMatrixWorld(!0),je.copy(Me.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),Se.multiplyMatrices(je,r.matrixWorld)),ue.setMatrixAt(e,Se),fe[e]=n.rotation.x,_e[e]=n.position.y}ue.instanceMatrix.needsUpdate=!0};le&&(Ne(),ue?.computeBoundingBox(),ue?.computeBoundingSphere());let Pe=[],Fe=new Set,Ie=0;for(let e=0;e<we.length;e+=1){let t=we[e],n=E[t]??C.getObjectByName(t);n&&!Fe.has(n)&&(Fe.add(n),Pe.push(n))}let Le=new Set;for(let e=0;e<Pe.length;e+=1)Pe[e].traverse(e=>{e instanceof I&&e.visible&&!Le.has(e)&&(Le.add(e),Ie+=1)});let Re=!1,ze=0,Be=e=>{if(e===Re)return;Re=e;let t=!e;for(let e=0;e<Pe.length;e+=1)Pe[e].visible=t;ze=e?Ie:0},Ve=(e,t,n)=>e!==`isometric`||n!==null?(Be(!1),ze):(!Re&&t>Te?Be(!0):Re&&t<Ee&&Be(!1),ze),He=()=>ze;T.Col_Walkable.visible=!1;let Ke=0;return C.traverse(e=>{e instanceof I&&!e.userData.skipLightmap&&!xe(e)&&!be(e)&&e.geometry.hasAttribute(`uv1`)&&(Ke+=1)}),{gltf:y,root:C,lightmapTexture:x,groups:T,props:E,propAnimNodes:{vinylPlatter:D,vinylTonearm:O,pillBoxLid:k,weatherAnemometer:A,blindSlats:z,clockHandHour:j,clockHandMinute:P,clockHandSecond:ee,terraceTubWater:L,pcScreenLeft:R,pcScreenRight:ne},emissives:B,emissiveMeshes:H,mirrorMeshes:ie,uv1MeshCount:Ke,shadowCasterCount:q,assetVariant:b,lightmapVariant:S,physicalDowngradedCount:ce,blindInstanced:le,updateLod:Ve,getLodCulledCount:He,syncBlindSlats:Ne,dispose:()=>{let e=new Set,t=new Set,n=new Set;x.dispose(),n.add(x),ue?.dispose(),C.traverse(r=>{if(r instanceof I){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of J(r.material))Ae(e,t,n)}})}}}var qe=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,Je=`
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
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Z(e){return e<0?0:e>1?1:e}function Ye(e){let t=Z(e);return t*t*(3-2*t)}function Xe(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=Ye(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function Ze(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function Qe(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function $e(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function et(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new x(e);return n.name=`bollard_pool_radial`,n.colorSpace=d,n.wrapS=F,n.wrapT=F,n.needsUpdate=!0,n}function tt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new x(e);return n.name=`plinth_contact_shadow`,n.colorSpace=d,n.wrapS=F,n.wrapT=F,n.needsUpdate=!0,n}var nt=`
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
`,rt=`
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
`,it=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function at(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=ct(n,new P);t.push(e)}else for(let e of K.soffitDownlights)t.push(new P(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=ct(t,new P);n.push(e)}else for(let e of it)n.push(new P(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),i=new T(1,1,24,1,!0);i.translate(0,-.5,0);let a=new Float32Array(r*2),o=new g(a,2);i.setAttribute(`aConeMeta`,o);let c={uApexColor:{value:new A(`#ffd498`)},uBaseColor:{value:new A(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},u=new l({name:`Mat_Volumetric_Light_Cones`,vertexShader:nt,fragmentShader:rt,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new s(i,u,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new h,p=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,o=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=0,a[p*2+1]=o,p+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=1,a[p*2+1]=.95,p+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*2]=1,a[p*2+1]=.82,p+=1;return d.count=p,d.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{i.dispose(),u.dispose()}}}var ot=`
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
`,st=`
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
`;function ct(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function lt(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[ct(e,new P)];let r=t*t,i=e.matrixWorld,a=new P,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new P(e.cx,e.cy,e.cz))}function ut(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.flames.length>0){let n=ct(e.emissives.flames[0],new P);n.x+=.14,t.push({pos:n,groupId:0,radius:.95,colorMix:1,weight:.34})}else t.push({pos:new P(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(e.emissives.bollard.length>1)for(let n of e.emissives.bollard){let e=ct(n,new P);t.push({pos:e,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of K.gardenBollards)t.push({pos:new P(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(e.emissives.stringBulbs.length===1){let n=lt(e.emissives.stringBulbs[0],.14);for(let e of n)t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let n of e.emissives.stringBulbs){let e=ct(n,new P);t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(e.emissives.sconces.length>=3)for(let n of e.emissives.sconces){let e=ct(n,new P);t.push({pos:e,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of it)t.push({pos:new P(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(e.emissives.atriumPendant.length>0){let n=ct(e.emissives.atriumPendant[0],new P);t.push({pos:n,groupId:4,radius:.78,colorMix:0,weight:.18})}if(e.emissives.deckLantern.length>0){let n=ct(e.emissives.deckLantern[0],new P);t.push({pos:n,groupId:5,radius:.38,colorMix:.22,weight:.24})}let n=Math.max(1,t.length),r=new D(1,1),i=new Float32Array(n*4),a=new g(i,4);r.setAttribute(`aHaloMeta`,a);let o={uWarmAmber:{value:new A(`#ffbe66`)},uFireAmber:{value:new A(`#ff7a29`)},uGroupDriveA:{value:new ee(1,1,1,1)},uGroupDriveB:{value:new y(1,1)}},c=new l({name:`Mat_SinglePass_Glow_Halos`,vertexShader:ot,fragmentShader:st,uniforms:o,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),u=new s(r,c,n);u.name=`SinglePass_Glow_Halos`,u.castShadow=!1,u.receiveShadow=!1,u.frustumCulled=!1,u.renderOrder=4,u.visible=!1;let d=new h;for(let e=0;e<t.length;e+=1){let n=t[e];d.position.copy(n.pos),d.rotation.set(0,0,0),d.scale.set(1,1,1),d.updateMatrix(),u.setMatrixAt(e,d.matrix),i[e*4]=n.groupId,i[e*4+1]=n.radius,i[e*4+2]=n.colorMix,i[e*4+3]=n.weight}return u.count=t.length,u.instanceMatrix.needsUpdate=!0,a.needsUpdate=!0,{mesh:u,uniforms:o,dispose:()=>{r.dispose(),c.dispose()}}}var dt=384,ft=192,pt=512,mt=256,ht=dt/pt,gt=.333,_t=1,vt=16,yt=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function bt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function xt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function St(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Ct(e,t){let n=new x(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=te,n.magFilter=te,n.wrapS=F,n.wrapT=F,n.colorSpace=d,n.needsUpdate=!0,n}function wt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof ne?i.clone():new ne;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function Tt(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=dt,t.height=ft;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=dt,r.height=ft;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Ct(t,`PC_Dashboard_Left_Live`),s=Ct(r,`PC_Dashboard_Right_Live`),c=wt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=wt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(ht,0,0,ht,0,0);let i=pt,a=mt,o=e.time,s=Z(e.dayFactor),c=Z(e.mainLightDimmer),l=Z(e.hearthIntensity),u=St(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),bt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),bt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,bt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(xt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,bt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:Z((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:Z((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,bt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(bt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;bt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),bt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(ht,0,0,ht,0,0);let n=pt,r=mt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),bt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,bt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),bt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,bt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),bt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=yt.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=yt[e],r=e===u-1?Z(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(Z(yt[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),bt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;bt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}bt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=Z(e.dayFactor),i=L.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>vt&&y===0))return;let u=e.reducedMotion?_t:gt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function Et(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof ne)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new A(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new A(`#463f38`):r===`stringBulbs`?new A(`#2b2724`):r===`wellnessHalo`?new A(`#202328`):r===`tubLed`?new A(`#182126`):r===`stepLed`?new A(`#231d19`):r===`hearth`?e.clone():new A(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new A(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Dt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:Z(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Ot(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:Z(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function kt(t,n,i,a){let o=a?.isMobile??!1,u=a?.qualityMode??(o?`eco`:`ultra`),d=a?.singlePass??u===`eco`,f=new c;f.name=`Cabin_Lighting_Rig`,t.add(f),n.shadowMap.enabled=!0,n.shadowMap.type=1,n.shadowMap.autoUpdate=!1,n.shadowMap.needsUpdate=!0;let m=new B(n);m.compileEquirectangularShader();let g=new H,_=m.fromScene(g,.04);g.dispose(),m.dispose(),t.environment=_.texture,t.environmentIntensity=.1,t.background=null;let v={uVoidColor:{value:new A(`#040406`)},uMidColor:{value:new A(`#0c0b10`)},uGlowInner:{value:new A(`#6c2f13`)},uGlowOuter:{value:new A(`#291207`)},uFloorBounce:{value:new A(`#261208`)},uGlowCenter:{value:new y(.14,.8)},uGlowRadii:{value:new y(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},b=new D(2,2),x=new l({name:`Mat_Backdrop_Void`,vertexShader:qe,fragmentShader:Je,uniforms:v,depthWrite:!1,depthTest:!1,toneMapped:!0}),S=new I(b,x);S.name=`Backdrop_Void`,S.frustumCulled=!1,S.renderOrder=-1e3,S.castShadow=!1,S.receiveShadow=!1,f.add(S);let C=new r(9156338,.88);C.name=`Light_Key_Directional`,C.position.set(-11.5,13.5,9.5),C.target.position.set(0,1.4,0),C.castShadow=!0,C.shadow.mapSize.set(2048,2048),C.shadow.camera.left=-11,C.shadow.camera.right=11,C.shadow.camera.top=11,C.shadow.camera.bottom=-11,C.shadow.camera.near=1,C.shadow.camera.far=42,C.shadow.bias=-35e-5,C.shadow.normalBias=.025,C.shadow.radius=2.4,f.add(C),f.add(C.target);let w=new r(8301298,.94);w.name=`Light_Rim_Directional`,w.position.set(-13.5,9.6,-10.2),w.target.position.set(0,2.2,0),w.castShadow=!1,f.add(w),f.add(w.target);let T=new p(2901099,460038,.11);T.name=`Light_Hemisphere_Fill`,f.add(T);let E=new e(0xff6616,8,9.4,2);E.name=`Light_Interior_Hearth`,E.position.set(-3.22,1.04,.5),E.castShadow=!1,f.add(E);let O=new e(0xff9c42,8.6,14.5,2);O.name=`Light_Interior_LivingStudy`,O.position.set(.55,2.55,.18),O.castShadow=!1;let k=new e(0xffa248,7.8,11.8,2);k.name=`Light_Interior_Loft`,k.position.set(2.15,4.48,-1.25),k.castShadow=!1;let M=et(),N=new D(1.85,1.85),F=new j({name:`Mat_Bollard_Light_Pool`,map:M,color:new A(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),ee=K.gardenBollards,te=Math.max(1,ee.length),R=new s(N,F,te);R.name=`Garden_Bollard_Pools`,R.castShadow=!1,R.receiveShadow=!1,R.frustumCulled=!1,R.renderOrder=2,R.count=ee.length;let z=new h;z.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<ee.length;e+=1){let t=ee[e];z.position.set(t.position[0],t.position[1]+.045,t.position[2]),z.scale.set(1,1,1),z.updateMatrix(),R.setMatrixAt(e,z.matrix)}R.instanceMatrix.needsUpdate=!0,f.add(R);let V=tt(),re=new D(23.5,22.5),U=new j({name:`Mat_Plinth_Contact_Shadow`,map:V,transparent:!0,opacity:.72,depthWrite:!1}),ie=new s(re,U,1);ie.name=`Plinth_Contact_Shadow`,ie.castShadow=!1,ie.receiveShadow=!1,ie.frustumCulled=!1,ie.renderOrder=-10,z.position.set(0,-.955,0),z.rotation.set(-Math.PI*.5,0,0),z.scale.set(1,1,1),z.updateMatrix(),ie.setMatrixAt(0,z.matrix),ie.instanceMatrix.needsUpdate=!0,f.add(ie);for(let e of i.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof ne&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let ae=Tt(i),W=Et(i),oe=at(i);f.add(oe.mesh);let G=ut(i);f.add(G.mesh);let se={spring:{voidColor:new A(`#05060b`),midColor:new A(`#13111c`),glowInner:new A(`#5a2440`),glowOuter:new A(`#220e1e`),floorBounce:new A(`#15101a`)},summer:{voidColor:new A(`#03060c`),midColor:new A(`#0d1626`),glowInner:new A(`#13354f`),glowOuter:new A(`#08182a`),floorBounce:new A(`#0d1421`)},autumn:{voidColor:new A(`#040406`),midColor:new A(`#0c0b10`),glowInner:new A(`#6c2f13`),glowOuter:new A(`#291207`),floorBounce:new A(`#261208`)},winter:{voidColor:new A(`#03060d`),midColor:new A(`#0d1624`),glowInner:new A(`#15365e`),glowOuter:new A(`#0c192c`),floorBounce:new A(`#0e1726`)}},q={spring:{voidColor:new A(`#354f6c`),midColor:new A(`#8ba3b8`),glowInner:new A(`#d4b4a8`),glowOuter:new A(`#6f859c`),floorBounce:new A(`#3b4552`)},summer:{voidColor:new A(`#274d7a`),midColor:new A(`#7da5cc`),glowInner:new A(`#bfd6ea`),glowOuter:new A(`#5a86b3`),floorBounce:new A(`#364556`)},autumn:{voidColor:new A(`#1b2738`),midColor:new A(`#6f5a4c`),glowInner:new A(`#e8a258`),glowOuter:new A(`#5b3c2b`),floorBounce:new A(`#221d1c`)},winter:{voidColor:new A(`#32455c`),midColor:new A(`#869cb3`),glowInner:new A(`#b6cce0`),glowOuter:new A(`#5d748f`),floorBounce:new A(`#374250`)}},ce=new A(`#8fb5ee`),le=new A(`#84b0f2`),ue=new A(`#8bb6f2`),de=new A(`#9ec6fc`),fe=new A(`#fff1e0`),pe=new A(`#fff7ed`),me=new A(`#ffc482`),he=new A(`#dcebff`),ge=new P(-11.5,13.5,9.5),J=new P(-10.5,14.2,11),_e=new P(-9.6,16.2,11.4),Y=new P(-13.5,9.8,10.2),ve=new P(-11.2,10.4,12.2),ye=new A(`#7eaaf2`),be=new A(`#c9dcf2`),xe=new A(`#b8d6f7`),Se=new A(`#e0bfa0`),Ce=new A(`#cde0f7`),we=new A(`#2c446b`),Te=new A(`#070506`),Ee=new A(`#b7d0ea`),X=new A(`#a8ccf0`),De=new A(`#d6b99c`),Oe=new A(`#c4d8ed`),ke=new A(`#362d26`),Ae=new A(`#ff4d12`),je=new A(`#ff6616`),Me=new A(`#ff9836`),Ne=new A(`#ffae52`),Pe=new A(`#4be8dc`),Fe=new A(`#84df8e`),Ie=new A(`#ffce92`),Le=new A(`#e6f2ff`),Re=new A(`#34ebdc`),ze=new A(`#5be89d`),Be=new A,Ve=new A,He=new A,Ue=new A,We=new P,Ge={spring:0,summer:0,autumn:1,winter:0},Ke=o,Ye=u,nt=d,rt=o?`balanced`:`high`,it=1,ot=!1,st=0,ct=1,lt=1,dt=1,ft=1,pt=1,mt=1,ht=1,gt=0,_t=2,vt=0,yt=n.shadowMap.enabled,bt=n.domElement.width,xt=n.domElement.height,St=new P(NaN,NaN,NaN),Ct=NaN,wt=NaN,kt=NaN,At=NaN,jt,Mt,Nt=i.props.Prop_Front_Door??null,Pt=i.props.Prop_Patio_Door??null,Ft=i.groups.Roof_Detachable??null,It=i.propAnimNodes.blindSlats[0]??null,Lt=Nt?Nt.rotation.y:0,Rt=Pt?Pt.position.x:0,zt=Ft?Ft.position.y:0,Bt=!Ft||Ft.visible,Vt=It?It.rotation.x:0,Ht=!1,Ut=null,Wt=e=>{Ht=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Ut=window.matchMedia(`(prefers-reduced-motion: reduce)`),Ht=Ut.matches,Ut.addEventListener?.(`change`,Wt)}catch{Ut=null}let Gt=()=>{_t=Math.max(_t,1),n.shadowMap.enabled&&(n.shadowMap.needsUpdate=!0)},Kt=()=>{Ye===`ultra`?(O.parent!==f&&f.add(O),k.parent!==f&&f.add(k),E.distance=9.4,it=3):(O.parent===f&&f.remove(O),k.parent===f&&f.remove(k),E.distance=13.5,it=1)},qt=()=>{let e=Object.keys(W);for(let t=0;t<e.length;t+=1){let n=e[t],r=nt?!0:n===`pcScreen`,i=W[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}F.toneMapped!==nt&&(F.toneMapped=nt,F.needsUpdate=!0)},Jt=e=>{let t=Math.max(0,e);return nt?t*2.8/(t+2.2):t},Yt=()=>{let e=Ke||Ye===`eco`||rt===`low`,t=e?1024:2048;(C.shadow.mapSize.x!==t||C.shadow.mapSize.y!==t)&&(C.shadow.mapSize.set(t,t),C.shadow.map&&(C.shadow.map.dispose(),C.shadow.map=null),C.shadow.needsUpdate=!0),C.shadow.radius=e?1.8:2.4,_t=Math.max(_t,2),n.shadowMap.enabled&&(n.shadowMap.needsUpdate=!0)};Kt(),qt(),Yt(),G.mesh.visible=nt;let Xt=e=>{let t=e.qualityMode!==Ye,n=e.singlePass!==nt,r=e.isMobile!==Ke||t;Ye=e.qualityMode,Ke=e.isMobile,nt=e.singlePass,t&&Kt(),n&&(qt(),G.mesh.visible=nt),r&&Yt()},Zt=()=>it,Qt=(e,t)=>{let n=t??rt;ot&&e===Ke&&n===rt||(Ke=e,rt=n,Yt())};return{group:f,keyLight:C,rimLight:w,hemiLight:T,backdropMesh:S,update:e=>{let r=Z(e.dayFactor),a=Z(e.mainLightDimmer),o=Z(e.hearthIntensity),s=Z(e.blindsOpen),c=Z(e.cutawayFactor),l=e.time,u=e.reducedMotion??Ht,d=e.atriumPendantOn!==!1,f=e.terraceTubOn!==!1,p=e.stringLightsOn!==!1,m=e.wellnessMirrorMode??1,h=m===0?0:1,g=+(m===2),_=0;if(!ot)(e.qualityMode!==void 0||e.singlePass!==void 0)&&Xt({qualityMode:e.qualityMode??Ye,isMobile:e.isMobile,singlePass:e.singlePass??nt}),Qt(e.isMobile,e.perfTier),ct=+!!e.deskLampOn,lt=+!!e.bedsideLampOn,dt=+!!e.gardenLightsOn,ft=+!!d,pt=+!!f,mt=+!!p,ht=h,gt=g,st=l,ot=!0;else{e.qualityMode!==void 0&&e.qualityMode!==Ye||e.singlePass!==void 0&&e.singlePass!==nt?Xt({qualityMode:e.qualityMode??Ye,isMobile:e.isMobile,singlePass:e.singlePass??nt}):(e.isMobile!==Ke||e.perfTier!==void 0&&e.perfTier!==rt)&&Qt(e.isMobile,e.perfTier),_=Math.min(.1,Math.max(0,l-st)),st=l;let t=1-Math.exp(-10*_);ct+=(+!!e.deskLampOn-ct)*t,lt+=(+!!e.bedsideLampOn-lt)*t,dt+=(+!!e.gardenLightsOn-dt)*t,ft+=(+!!d-ft)*t,pt+=(+!!f-pt)*t,mt+=(+!!p-mt)*t,ht+=(h-ht)*t,gt+=(g-gt)*t}let y=Xe(e.seasonValue,Ge);Ze(Be,se.spring.voidColor,se.summer.voidColor,se.autumn.voidColor,se.winter.voidColor,y),Ze(Ve,q.spring.voidColor,q.summer.voidColor,q.autumn.voidColor,q.winter.voidColor,y),v.uVoidColor.value.copy(Be).lerp(Ve,r),Ze(Be,se.spring.midColor,se.summer.midColor,se.autumn.midColor,se.winter.midColor,y),Ze(Ve,q.spring.midColor,q.summer.midColor,q.autumn.midColor,q.winter.midColor,y),v.uMidColor.value.copy(Be).lerp(Ve,r),Ze(Be,se.spring.glowInner,se.summer.glowInner,se.autumn.glowInner,se.winter.glowInner,y),Ze(Ve,q.spring.glowInner,q.summer.glowInner,q.autumn.glowInner,q.winter.glowInner,y),v.uGlowInner.value.copy(Be).lerp(Ve,r),Ze(Be,se.spring.glowOuter,se.summer.glowOuter,se.autumn.glowOuter,se.winter.glowOuter,y),Ze(Ve,q.spring.glowOuter,q.summer.glowOuter,q.autumn.glowOuter,q.winter.glowOuter,y),v.uGlowOuter.value.copy(Be).lerp(Ve,r),Ze(Be,se.spring.floorBounce,se.summer.floorBounce,se.autumn.floorBounce,se.winter.floorBounce,y),Ze(Ve,q.spring.floorBounce,q.summer.floorBounce,q.autumn.floorBounce,q.winter.floorBounce,y),v.uFloorBounce.value.copy(Be).lerp(Ve,r),v.uDayFactor.value=r;let b=Qe(.92,.86,1.12,.9,y);v.uGlowStrength.value=L.lerp(b,.72,r);let x=y.winter*r*.04;t.environmentIntensity=L.lerp(.1,.46,r)+x+c*.03,Ze(Be,ce,le,ue,de,y),Ze(Ve,fe,pe,me,he,y),C.color.copy(Be).lerp(Ve,r),$e(We,J,_e,Y,ve,y),C.position.copy(ge).lerp(We,r);let S=Qe(.86,.82,.88,1.14,y),D=Qe(2.85,2.95,3.1,2.75,y);C.intensity=L.lerp(S,D,r);let A=n.domElement.width,j=n.domElement.height;(A!==bt||j!==xt)&&(bt=A,xt=j,_t=Math.max(_t,2));let M=n.shadowMap.enabled,N=M&&!yt;if(yt=M,M){n.shadowMap.autoUpdate&&(n.shadowMap.autoUpdate=!1);let t=Nt?Nt.rotation.y:0,a=Pt?Pt.position.x:0,o=Ft?Ft.position.y:0,l=!Ft||Ft.visible,d=It?It.rotation.x:0;Math.abs(d-Vt)>1e-4&&i.syncBlindSlats();let f=_t>0||N||C.shadow.map===null||Number.isNaN(St.x)||C.position.distanceToSquared(St)>1e-8||Math.abs(e.seasonValue-Ct)>1e-4||Math.abs(r-wt)>1e-4||Math.abs(c-kt)>1e-4||Math.abs(s-At)>1e-4||e.frontDoorOpen!==void 0&&e.frontDoorOpen!==jt||e.patioDoorOpen!==void 0&&e.patioDoorOpen!==Mt||Math.abs(t-Lt)>1e-4||Math.abs(a-Rt)>1e-4||Math.abs(o-zt)>1e-4||l!==Bt||Math.abs(d-Vt)>1e-4;!f&&!u&&(vt+=_,vt>=(r>.08?rt===`low`?.2:Ke?.14:.1:rt===`low`?.5:Ke?.4:.25)&&(f=!0)),f&&(n.shadowMap.needsUpdate=!0,vt=0,_t>0&&--_t,St.copy(C.position),Ct=e.seasonValue,wt=r,kt=c,At=s,e.frontDoorOpen!==void 0&&(jt=e.frontDoorOpen),e.patioDoorOpen!==void 0&&(Mt=e.patioDoorOpen),Lt=t,Rt=a,zt=o,Bt=l,Vt=d)}Ze(He,be,xe,Se,Ce,y),w.color.copy(ye).lerp(He,r),w.intensity=L.lerp(.94,.84,r),Ze(Ue,Ee,X,De,Oe,y),T.color.copy(we).lerp(Ue,r),T.groundColor.copy(Te).lerp(ke,r),T.intensity=L.lerp(.11,.44,r);let P=1-.58*r,I=o>.005?o**.78:0,te=o>.01?o**1.55:0,ne=.55+.45*te,B=1+ne*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),V=Z((B-.82)/.38),H=.38*I+.62*o;if(it===1){let e=(a*2.2+ft*.45+ct*.35+lt*.35)*P*(1+c*.22);E.intensity=H*8.8*B*(1-.42*r)+e;let t=Z(H*1.15);Be.copy(Ae).lerp(je,te),Ve.copy(Be).lerp(Me,V*(.35+.65*te)),E.color.setHex(0xffa048).lerp(Ve,t),E.position.set(L.lerp(-.4,-2.75,t)+.04*ne*t*Math.sin(l*9.1),L.lerp(2.15,1.18,t)+.03*ne*t*Math.sin(l*11.4+.7),L.lerp(.32,.5,t)+.03*ne*t*Math.cos(l*8.3))}else{E.intensity=H*8*B*(1-.45*r),Be.copy(Ae).lerp(je,te),E.color.copy(Be).lerp(Me,V*(.35+.65*te)),E.position.set(-3.22+.04*ne*Math.sin(l*9.1),1.04+.03*ne*Math.sin(l*11.4+.7),.5+.03*ne*Math.cos(l*8.3)),O.intensity=(a*7.8+ft*1.2+H*1.15+ct*1.15+mt*.45)*P*(1+c*.28);let e=a*.42+lt*.58,t=1+(1-s)*.12;k.intensity=(e*7.8+pt*.65)*P*t*(1+c*.28)}let re=1-.82*r,ie=dt*.58*re;if(F.opacity=ie,R.visible=ie>.008&&ee.length>0,R.visible){let e=.86+.14*dt;z.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<ee.length;t+=1){let n=ee[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));z.position.set(n.position[0],n.position[1]+.045,n.position[2]),z.scale.set(r,r,1),z.updateMatrix(),R.setMatrixAt(t,z.matrix)}R.instanceMatrix.needsUpdate=!0}U.opacity=L.lerp(.68,.84,r);let K=L.lerp(1,.36,r),qe=L.lerp(1,.42,r),Je=L.lerp(1,.62,r),et=L.lerp(1,.58,r),tt=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),at=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),ut=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);Dt(W.hearth,Jt(I*3.55*tt*Je));let Tt=o>.01;for(let e=0;e<i.emissives.flames.length;e+=1)i.emissives.flames[e].visible=Tt;Dt(W.flames,Jt(te*4.15*at*Je),te);let Et=1-.58*c;Dt(W.soffit,Jt(a*3.45*K*Et),a),Dt(W.stepLed,Jt(a*2.85*K),a),Dt(W.cove,Jt(a*2.85*K),a),Dt(W.dimmerHalo,Jt((.32+.68*a)*2.35*et),.32+.68*a),Dt(W.floorLamp,Jt(a*2.95*qe),a);let Ut=Math.max(dt*.9,a*.65);Dt(W.deckLantern,Jt(Ut*2.65*ut*K),Ut),Dt(W.bollard,Jt(dt*4.9*K),dt),Dt(W.deskLamp,Jt(ct*3.15*qe),ct),Dt(W.bedsideLamp,Jt(lt*2.95*qe),lt);let Wt=1.85*(.45+.55*a)*L.lerp(1,.58,r);Dt(W.atriumPendant,Jt(L.lerp(.04,Wt,ft)),ft);let Gt=L.lerp(1,.72,r);if(e.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);Be.copy(Ne).lerp(Pe,e);let t=(1.92+.56*e)*Gt;Ot(W.espressoLed,Be,Jt(t),1)}else e.espressoCupReady?Ot(W.espressoLed,Fe,Jt(1.6*Gt),1):Ot(W.espressoLed,Ne,Jt(.9*Gt),.85);Dt(W.tubLed,Jt(L.lerp(2.3,.9,r)*pt),pt),Ve.copy(Ie).lerp(Le,gt);let Kt=L.lerp(2.35,2.55,gt),qt=L.lerp(1.55,1.75,gt);Ot(W.wellnessHalo,Ve,Jt(L.lerp(Kt,qt,r)*ht),ht);let Yt=L.lerp(3,1.15,r);Dt(W.stringBulbs,Jt(L.lerp(.02,Yt,mt)),mt);let Zt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);Dt(W.mantelCandles,Jt(Zt*L.lerp(1,.52,r)),1),Dt(W.sconces,Jt(L.lerp(2.4,.5,r)*dt),dt),ae.update(e,_,y);let $t=e.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);He.copy(e.pillTakenToday?ze:Re),Ot(W.pillLed,He,Jt((e.pillTakenToday?1.85:2.25)*$t*et));let en=1+.1*Math.sin(l*2.2+1);Dt(W.weatherRing,Jt(2.45*en*et));let tn=e.vinylPlaying===!1?.45:1,nn=1+.06*Math.sin(l*2.6+.4);Dt(W.vinylLed,Jt(2.3*tn*nn*et));let rn=(1-r)*(1-c),an=(.25+.75*a)*Z(a/.05),on=Math.min(.05,.044*rn*an),sn=Math.min(.06,.052*rn*(.25+.75*a)*dt);if(oe.uniforms.uSoffitAlpha.value=on,oe.uniforms.uSconceAlpha.value=sn,oe.mesh.visible=on>.002||sn>.002,nt){let e=1-.76*r,t=te*at*(1-.56*r),n=dt*e,i=mt*e,o=dt*e*(.35+.65*a),s=ft*(.45+.55*a)*(1-.62*r),c=Ut*ut*e;G.uniforms.uGroupDriveA.value.set(t,n,i,o),G.uniforms.uGroupDriveB.value.set(s,c),G.mesh.visible=t>.01||n>.01||i>.01||o>.01||s>.01||c>.01}else G.mesh.visible&&(G.mesh.visible=!1)},setQuality:Qt,setPerfTier:e=>{ot&&e===rt||(rt=e,Yt())},setRenderMode:Xt,getActivePointLightCount:Zt,requestShadowUpdate:Gt,dispose:()=>{Ut?.removeEventListener?.(`change`,Wt),Ut=null,t.remove(f),t.environment===_.texture&&(t.environment=null),_.dispose(),G.dispose(),oe.dispose(),ae.dispose(),b.dispose(),x.dispose(),R.dispose(),N.dispose(),F.dispose(),M.dispose(),ie.dispose(),re.dispose(),U.dispose(),V.dispose(),C.shadow.map&&(C.shadow.map.dispose(),C.shadow.map=null)}}}var At=`modulepreload`,jt=function(e){return`/home/`+e},Mt={},Nt={},Pt=function(e){return e.pathname.endsWith(`.css`)},Ft=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},It=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=jt(t,n);let r=s(t),i=Pt(r);return Ft(Mt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Nt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:At,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Nt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Nt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Lt=null,Rt=null;function zt(){return Lt?Promise.resolve(Lt):(Rt||=It(()=>import(`./postprocessingVendor-ewqc61W1.js`).then(e=>(Lt=e,e)),__vite__mapDeps([0,1,2])),Rt)}var Bt=1.08,Vt=.78,Ht=1.05,Ut=.26,Wt=.62,Gt=.3,Kt=.48;function qt(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function Jt(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,d=r?.exposure??Bt,f=r?.bloomIntensity??Vt,p=r?.bloomThreshold??Ht,m=r?.bloomSmoothing??Ut,h=r?.bloomRadius??Wt,g=r?.vignetteOffset??Gt,_=r?.vignetteDarkness??Kt,v=0,b=0,x=new y,S=Lt,C=null,w=null,T=null,E=null,D=null,O=null,k=null,A=null,j=null,M=!1,N=null,P=()=>{e.toneMapping=s||c||C===null?6:0,e.toneMappingExposure=d},F=()=>!C||!S?null:j||(k=new S.ToneMappingEffect({mode:S.ToneMappingMode.AGX}),A=new S.VignetteEffect({offset:g,darkness:_}),j=new S.EffectPass(n,k,A),j.renderToScreen=!0,j.enabled=!1,C.addPass(j),j),I=()=>{if(!C||!T||!O)return;let e=qt(o,a,i);if(C.multisampling!==e.multisampling&&(C.multisampling=e.multisampling),M=e.bloomEnabled,e.bloomEnabled)T.mipmapBlurPass.levels!==e.bloomLevels&&(T.mipmapBlurPass.levels=e.bloomLevels),Math.abs(T.resolution.scale-e.bloomResolutionScale)>.001&&(T.resolution.scale=e.bloomResolutionScale),Math.abs(T.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(T.luminancePass.resolution.scale=e.luminanceResolutionScale),O.enabled=!0,j&&(j.enabled=!1);else{let e=F();O.enabled=!1,e&&(e.enabled=!0)}},ee=r=>{if(l||C)return;S=r;let s=qt(o,a,i);C=new r.EffectComposer(e,{frameBufferType:u,multisampling:s.multisampling}),C.autoRenderToScreen=!1,w=new r.RenderPass(t,n),w.renderToScreen=!1,T=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:p,luminanceSmoothing:m,intensity:f,radius:h,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),T.luminancePass.resolution.scale=s.luminanceResolutionScale,E=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),D=new r.VignetteEffect({offset:g,darkness:_}),O=new r.EffectPass(n,T,E,D),O.renderToScreen=!0,C.addPass(w),C.addPass(O),I(),v>0&&b>0?C.setSize(v,b,!1):(e.getSize(x),x.x>0&&x.y>0&&C.setSize(Math.floor(x.x),Math.floor(x.y),!1)),P()},te=()=>l||s||c?Promise.resolve():C?(I(),P(),Promise.resolve()):Lt?(ee(Lt),Promise.resolve()):(N||=zt().then(e=>{N=null,l||s||c?P():ee(e)}).catch(e=>{N=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),P()}),N);P(),s||te();let L=()=>l||s||c?Promise.resolve():te(),R=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,C&&I()};return{get composer(){return C},get bloomEffect(){return T},get toneMappingEffect(){return E},get vignetteEffect(){return D},ensureReady:L,render:r=>{l||(s||c||!C?e.render(t,n):C.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));v=n,b=r,C&&C.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(d=t.exposure,e.toneMappingExposure=d),t.bloomIntensity!==void 0&&(f=t.bloomIntensity,T&&(T.intensity=f)),t.bloomThreshold!==void 0&&(p=t.bloomThreshold,T&&(T.luminanceMaterial.threshold=p)),t.bloomSmoothing!==void 0&&(m=t.bloomSmoothing,T&&(T.luminanceMaterial.smoothing=m)),t.bloomRadius!==void 0&&(h=t.bloomRadius,T&&(T.mipmapBlurPass.radius=h)),t.vignetteOffset!==void 0&&(g=t.vignetteOffset,D&&(D.offset=g),A&&(A.offset=g)),t.vignetteDarkness!==void 0&&(_=t.vignetteDarkness,D&&(D.darkness=_),A&&(A.darkness=_))},setQuality:R,setPerfTier:R,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!C||!M||!T?0:T.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&C!==null&&M,setSinglePass:e=>{l||(s=e,!s&&!c&&te(),P())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&te(),P())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,T?.dispose(),E?.dispose(),D?.dispose(),O?.dispose(),k?.dispose(),A?.dispose(),j?.dispose(),w?.dispose(),C?.dispose(),T=null,E=null,D=null,O=null,k=null,A=null,j=null,w=null,C=null)}}}var Yt=240,Xt=90,Zt=210,Qt=650,$t=14,en=40,tn=24,nn=52,rn=28,an=14,on=90,sn=new P(-9,0,-8.5),cn=new P(18,11,17),ln=.14;function un(){let e=K.floors.groundCabin.box,t=G.living.box3,n=K.floors.loftMezzanine.footprint,r=K.floors.upperRoofTerrace.box,i=K.chimney.flueBox,a=K.roof.slopePlane,o=K.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??K.loftFloorY+.08;return{uRoofParams:{value:new ee(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new P(e.min[0]-ln,-.25,e.min[2]-ln)},uExclGroundMax:{value:new P(e.max[0]+ln,o+.04,e.max[2]+ln)},uExclAtriumMin:{value:new P(t.min[0]-ln,K.groundCeilingY,r.max[2]-ln)},uExclAtriumMaxXZ:{value:new y(t.max[0]+ln,t.max[2]+ln)},uExclLoftMin:{value:new P(n.min[0]-ln,n.min[1],n.min[2]-ln)},uExclLoftMaxXZ:{value:new y(n.max[0]+ln,n.max[2]+ln)},uExclFlueMin:{value:new P(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new P(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var dn=`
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
`,fn=`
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
`,pn=`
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
`;function mn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function hn(e){return e<0?0:e>1?1:e}function gn(e,t,n){let r=hn((n-e)/(t-e));return r*r*(3-2*r)}function _n(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=hn((a-n)/(r-n));return 1-o*o*(3-2*o)}function vn(e,n,r,i){let a=new t(n.clone(),r);e.boundingSphere=a,e.boundingBox=new N(new P(n.x-r,n.y-r,n.z-r),new P(n.x+r,n.y+r,n.z+r)),i&&(i.boundingSphere=a.clone(),i.boundingBox=e.boundingBox.clone())}function yn(e,t){let n=new w;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function bn(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new O;return r.setAttribute(`position`,new b(e,3)),r.setAttribute(`uv`,new b(t,2)),r.setIndex(new b(n,1)),r.computeVertexNormals(),r}function xn(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new O;return r.setAttribute(`position`,new b(e,3)),r.setAttribute(`uv`,new b(t,2)),r.setIndex(new b(n,1)),r.computeVertexNormals(),r}function Sn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new b(e,3)),a.setAttribute(`uv`,new b(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Cn(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new b(e,3)),a.setAttribute(`uv`,new b(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function wn(e){let t=mn(104729),n=bn(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=K.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Yt;e++){let n,s,c;if(e<Math.floor(Yt*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new g(r,3)),n.setAttribute(`aPhase`,new g(i,4)),n.setAttribute(`aDrift`,new g(a,4));let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${dn}
      ${fn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),u=new s(n,c,Yt);return u.name=`Particles_Spring_Petals`,u.renderOrder=10,yn(u,Yt),vn(n,new P(0,5.2,0),17.5,u),{mesh:u,geometry:n,material:c}}function Tn(e){let t=mn(229937),n=new O,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=K.trees,s=K.shrubs;for(let e=0;e<Xt;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aOrbit`,new b(i,4)),n.setAttribute(`aPulse`,new b(a,4)),vn(n,new P(0,2.2,0),14);let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${dn}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),u=new E(n,c);return u.name=`Particles_Summer_Fireflies`,u.renderOrder=14,{points:u,geometry:n,material:c}}function En(e){let t=mn(389117),n=xn(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),c=[new A(`#d86c1c`),new A(`#b12418`),new A(`#e6a227`),new A(`#943916`),new A(`#d64718`)],u=new A,d=K.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Zt;e++){let n,s,l;if(e<Math.floor(Zt*.36)&&d.length>0){let r=d[e%d.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,s=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,l=-7.9+t()*15.8,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=l,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=c[Math.floor(t()*c.length)],p=c[Math.floor(t()*c.length)];u.copy(f).lerp(p,t()*.45),o[e*3]=u.r,o[e*3+1]=u.g,o[e*3+2]=u.b}n.setAttribute(`aAnchor`,new g(r,3)),n.setAttribute(`aPhase`,new g(i,4)),n.setAttribute(`aDrift`,new g(a,4)),n.setAttribute(`aColor`,new g(o,3));let f=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${dn}
      ${fn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),p=new s(n,f,Zt);return p.name=`Particles_Autumn_Leaves`,p.renderOrder=11,yn(p,Zt),vn(n,new P(0,5.2,0),17.5,p),{mesh:p,geometry:n,material:f}}function Dn(e){let t=mn(541063),n=new O,r=new Float32Array(Qt*3),i=new Float32Array(Qt*4);for(let e=0;e<Qt;e++)r[e*3]=sn.x+t()*cn.x,r[e*3+1]=sn.y+t()*cn.y,r[e*3+2]=sn.z+t()*cn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aSnow`,new b(i,4)),vn(n,new P(0,5.5,0),18);let a=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:sn},uVolSize:{value:cn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${dn}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new E(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function On(e){let t=mn(777313),n=K.chimney.fireboxBox,r=le.Prop_Fireplace.animation.pivot,i=new P(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),a=new c;a.name=`Particles_Fireplace_Group`,a.position.copy(i);let o=Sn(),u=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),p=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<$t;e++){let n=p[e];u[e*3]=n[0],u[e*3+1]=n[1],u[e*3+2]=n[2],d[e*4]=n[3],d[e*4+1]=n[4],d[e*4+2]=n[5]*Math.PI/180,d[e*4+3]=t()*Math.PI*2,f[e*3]=-.022-t()*.022,f[e*3+1]=(t()-.5)*.035,f[e*3+2]=4.6+t()*2.8}o.setAttribute(`aFlameOffset`,new g(u,3)),o.setAttribute(`aFlameSpec`,new g(d,4)),o.setAttribute(`aFlameCurve`,new g(f,3));let m=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${pn}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),h=new s(o,m,$t);h.name=`Particles_Fireplace_Flames`,h.renderOrder=15,yn(h,$t),vn(o,new P(0,.28,0),2.2,h),a.add(h);let _=new O,v=new Float32Array(120),y=new Float32Array(160),x=new Float32Array(120);for(let e=0;e<en;e++)v[e*3]=(t()-.5)*.22,v[e*3+1]=t()*.04,v[e*3+2]=(t()-.5)*.36,y[e*4]=t(),y[e*4+1]=.42+t()*.52,y[e*4+2]=.025+t()*.055,y[e*4+3]=3.2+t()*4.2,x[e*3]=3.5+t()*4.5,x[e*3+1]=-.04-t()*.05,x[e*3+2]=(t()-.5)*.08;_.setAttribute(`position`,new b(v,3)),_.setAttribute(`aSpark`,new b(y,4)),_.setAttribute(`aSparkDir`,new b(x,3)),vn(_,new P(0,.3,0),2.2);let S=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),C=new E(_,S);C.name=`Particles_Fireplace_Sparks`,C.renderOrder=16,a.add(C);let w=new O,T=new Float32Array(72),D=new Float32Array(96);for(let e=0;e<tn;e++){let n=e/tn*Math.PI*2+t()*.4,r=Math.sqrt(t());T[e*3]=Math.cos(n)*r*.13,T[e*3+1]=-.015+t()*.068,T[e*3+2]=Math.sin(n)*r*.21,D[e*4]=t()*Math.PI*2,D[e*4+1]=1.4+t()*2,D[e*4+2]=6+t()*6.5,D[e*4+3]=t()}w.setAttribute(`position`,new b(T,3)),w.setAttribute(`aCoal`,new b(D,4)),vn(w,new P(0,.04,0),1.8);let k=new l({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),A=new E(w,k);return A.name=`Particles_Fireplace_Embers`,A.renderOrder=14,a.add(A),{group:a,flameMesh:h,sparkPoints:C,coalPoints:A,geometries:[o,_,w],materials:[m,S,k]}}function kn(e){let t=mn(918273),n=K.chimney.smokeOrigin,r=new z(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<nn;e++){let n=(e+t()*.85)/nn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new g(i,4)),r.setAttribute(`aNozzle`,new g(a,3));let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),c=new s(r,o,nn);return c.name=`Particles_Chimney_Smoke`,c.position.set(n[0],n[1],n[2]),c.renderOrder=13,yn(c,nn),vn(r,new P(.9,2.8,-.5),9.5,c),{mesh:c,geometry:r,material:o}}function An(e){return{material:new l({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function jn(e){let t=mn(613921),n=le.Prop_Terrace_Tub.animation.pivot,r=new P(n[0],3.84,n[2]),i=new z(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<rn;e++){let n=(e+t()*.82)/rn;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/rn*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new g(a,4)),i.setAttribute(`aRing`,new g(o,4));let c=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${pn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),u=new s(i,c,rn);return u.name=`Particles_Tub_Steam`,u.position.copy(r),u.renderOrder=13,yn(u,rn),vn(i,new P(.05,.45,0),1.8,u),{mesh:u,geometry:i,material:c}}function Mn(e){let t=mn(824519),n=new P(-1.62,1.15,-2.62),r=Cn(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<an;e++){let n=(e+t()*.78)/an;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/an*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new g(i,4)),r.setAttribute(`aCurl`,new g(a,4));let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${pn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),c=new s(r,o,an);return c.name=`Particles_Espresso_Steam`,c.position.copy(n),c.renderOrder=14,yn(c,an),vn(r,new P(0,.22,0),.75,c),{mesh:c,geometry:r,material:o}}function Nn(e){let t=mn(947381),n=new O,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<on;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new b(r,3)),n.setAttribute(`aDrift`,new b(i,4)),n.setAttribute(`aMote`,new b(a,4)),vn(n,new P(0,2.8,-.5),7.5);let o=new l({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new E(n,o);return s.name=`Particles_Interior_Dust`,s.renderOrder=9,{points:s,geometry:n,material:o}}function Pn(e){let t=new c;t.name=`Season_Particles_Root`;let n=un(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=wn(r),a=Tn(r),o=En(r),s=Dn(r),l=On(r),u=kn(r),d=An(r),f=jn(r),p=Mn(r),m=Nn(r);t.add(i.mesh,a.points,o.mesh,s.points,l.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,c=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=hn(e.hearthIntensity),_=d?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=hn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),k=gn(.2,.72,hn(e.cutawayFactor??0)),A=Math.max(+!!e.isInterior,k),j=!!e.isMobile,M=(.18+.82*A)*(j?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=c,C=_,w=D,T=O,E=M;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(c-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let i=O>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(O-T)*a,O===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(M-E)*o}else x=n,S=c,C=_,w=D,T=O,E=M}let N=_n(e.seasonValue,0),P=_n(e.seasonValue,1),F=_n(e.seasonValue,2),I=_n(e.seasonValue,3),ee=hn(e.chimneySmokeIntensity),te=1+.55*hn(F+I);r.uMotionTime.value=b,r.uDayFactor.value=hn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=N,r.uSummerWeight.value=P,r.uAutumnWeight.value=F,r.uWinterWeight.value=I,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=ee,r.uTubActive.value=w,r.uTubSteamBoost.value=te,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let L=j?Math.round(on*.5):on;m.geometry.drawRange.count!==L&&m.geometry.setDrawRange(0,L),i.mesh.visible=N>.002,a.points.visible=P>.002,o.mesh.visible=F>.002,s.points.visible=I>.002,l.group.visible=C>.002,u.mesh.visible=ee>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of l.geometries)e.dispose();for(let e of l.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Fn=[`spring`,`summer`,`autumn`,`winter`],In={spring:0,summer:1,autumn:2,winter:3},Ln=[.88,.52,.2,0],Rn=`nordic_cabin_discovered_v2`,zn=`nordic_cabin_quality_v1`,Bn=5.5,Vn=.25,Hn=15;function Un(e){return typeof e==`string`&&Object.prototype.hasOwnProperty.call(le,e)}function Wn(e){let t=new Set,n=[];for(let r of e)Un(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function Gn(){if(typeof window>`u`)return[];try{let e=window.localStorage?.getItem(Rn);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?Wn(t):[]}catch{return[]}}function Kn(e){if(typeof window<`u`)try{window.localStorage?.setItem(Rn,JSON.stringify(e))}catch{}}function qn(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function Jn(e){return e===2?1:e===1?.46:0}function Yn(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function Xn(e){return e===`rain`||e===`lofi`?e:`hearth`}function Zn(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Qn(e){return Number.isFinite(e)?(e%4+4)%4:2}function $n(e){return Math.round(e*10)/10}function er(e){return Math.round(e)}function tr(e,t,n=4){let r=((t-e)%n+n)%n;return r>n*.5?r-n:r}function nr(e){let t=Qn(e);return{spring:Math.max(0,1-Math.abs(tr(t,0,4))),summer:Math.max(0,1-Math.abs(tr(t,1,4))),autumn:Math.max(0,1-Math.abs(tr(t,2,4))),winter:Math.max(0,1-Math.abs(tr(t,3,4)))}}function rr(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function ir(){if(typeof window>`u`)return!1;if(window.innerWidth<=768)return!0;if(typeof window.matchMedia==`function`)try{return window.matchMedia(`(pointer: coarse)`).matches&&window.innerWidth<=1024}catch{return!1}return!1}function ar(e){return e===`eco`||e===`ultra`?e:null}function or(){if(typeof window<`u`){try{let e=ar(new URLSearchParams(window.location.search).get(`quality`)?.trim().toLowerCase());if(e)return e}catch{}try{let e=ar(window.localStorage?.getItem(zn));if(e)return e}catch{}}return ir()?`eco`:`ultra`}function sr(e){if(typeof window<`u`)try{window.localStorage?.setItem(zn,e)}catch{}}function cr(e=new Date){let t=e.getMonth();try{let n=new Intl.DateTimeFormat(`en-US`,{month:`numeric`,timeZone:`Asia/Hong_Kong`}).format(e),r=Number.parseInt(n,10);Number.isFinite(r)&&r>=1&&r<=12&&(t=r-1)}catch{}return t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`}function lr(e){let t=Qn(e);return Fn[Math.round(t)%4]??`autumn`}function ur(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;if(i){let i=e+a*(1-Math.exp(-n*8*r));return Math.abs(t-i)<.001?t:i}return e+a*(1-Math.exp(-n*r))}function dr(e,t){if(e===0)return 0;let n=Zn(t.autumn+t.winter,0,1),r=e===1?.56:1;return Zn((.68+.32*n)*r,0,1)}function fr(e,t){return{tempC:21*e.spring+30*e.summer+18*e.autumn+4*e.winter+(t-.35)*1.4,humidityPct:Zn(70*e.spring+76*e.summer+58*e.autumn+48*e.winter-(t-.5)*4,30,96)}}function pr(e){let t=e.areas.living,n=`Hearth Idle · Ambient`,r=`壁爐待機 · 恆溫舒適`;e.espressoBrewing?(n=`Espresso Brewing · Living`,r=`正在沖煮特濃咖啡`):e.hearthStage===2?e.frontDoorOpen?(n=`Hearth Roaring · Entry Open`,r=`壁爐旺火 · 正門開啟`):e.espressoCupReady?(n=`Hearth Roaring · Cup Ready`,r=`壁爐旺火 · 熱咖啡備好`):(n=`Hearth Roaring · Cozy Warmth`,r=`壁爐旺火 · 溫暖舒適`):e.hearthStage===1?e.espressoCupReady?(n=`Low Embers · Cup Ready`,r=`壁爐微炭 · 熱咖啡備好`):e.atriumPendantOn?(n=`Low Embers · Pendant Warm`,r=`壁爐微炭 · 吊燈柔亮`):(n=`Low Embers · Gentle Glow`,r=`壁爐微炭 · 柔和餘溫`):e.espressoCupReady?(n=`Hearth Off · Cup Ready`,r=`壁爐已熄 · 熱咖啡備好`):e.atriumPendantOn?(n=`Hearth Off · Pendant Lit`,r=`壁爐已熄 · 吊燈亮著`):t.tempC<18.2&&(n=`Hearth Off · Cooling`,r=`壁爐已熄 · 室內微涼`);let i=`Screens Active · Low Glare`,a=`雙屏待機 · 柔和微光`;e.deskLampOn&&(i=`Task Lamp On · Focus Ready`,a=`書檯燈亮 · 專注工作`);let o=`Mirror Off · Training Ready`,s=`訓練空間 · 準備就緒`;e.patioDoorOpen&&e.workoutSessionLogged?(o=`Fresh Breeze · Session Logged`,s=`露台通風 · 今日已訓練`):e.patioDoorOpen?(o=`Patio Open · Fresh Airflow`,s=`趟門開啟 · 自然通風`):e.workoutSessionLogged?(o=`Training Complete · Cool`,s=`今日已訓練 · 舒爽恆溫`):e.wellnessMirrorMode===2?(o=`Mirror Daylight 5200K · Ready`,s=`感應鏡日光 5200K · 就緒`):e.wellnessMirrorMode===1&&(o=`Mirror Warm 3000K · Ready`,s=`感應鏡暖光 3000K · 就緒`);let c=`Dark Rest · Quiet`,l=`柔暗安睡 · 靜謐`;e.bedsideLampOn&&e.loftBlindsOpen>.35?(c=`Warm Lamp · Blinds Open`,l=`床頭暖燈 · 百葉簾開`):e.bedsideLampOn?(c=`Cozy Lamp · Blinds Drawn`,l=`床頭暖燈 · 百葉簾閉`):e.loftBlindsOpen>.35&&(c=`Daylight View · Restful`,l=`全景採光 · 舒眠恆溫`);let u=`Quiet Night Deck`,d=`露台靜謐 · 燈光已關`;e.terraceTubOn&&e.stringLightsOn?(u=`Hinoki Tub · String Lights`,d=`檜木湯池 · 串燈暖亮`):e.terraceTubOn?(u=`Hinoki Tub Steaming`,d=`檜木湯池 · 暖霧繚繞`):e.stringLightsOn?(u=`Edison String Lights On`,d=`露台愛迪生燈串亮`):e.gardenLightsOn&&(u=`Bollard Uplights On`,d=`庭園矮燈亮 · 戶外露台`);let f=u,p=d;if(e.weather.source===`open-meteo`){let t=e.weather.conditionEn??`Live HK`,n=e.weather.conditionZh??`香港即時`;e.terraceTubOn||e.stringLightsOn||e.gardenLightsOn?(f=`${t} · ${u}`,p=`${n} · ${d}`):(f=`${t} · Outdoor`,p=`${n} · 戶外露台`)}return{living:{statusTextEn:n,statusTextZh:r},study:{statusTextEn:i,statusTextZh:a},wellness:{statusTextEn:o,statusTextZh:s},loft:{statusTextEn:c,statusTextZh:l},deck:{statusTextEn:f,statusTextZh:p}}}function mr(){return{living:{id:`living`,tempC:22.4,humidityPct:G.living.defaultHumidityPct,lightOn:!0,statusTextEn:`Hearth Roaring · Cozy Warmth`,statusTextZh:`壁爐旺火 · 溫暖舒適`},study:{id:`study`,tempC:G.study.defaultTempC,humidityPct:G.study.defaultHumidityPct,lightOn:!0,statusTextEn:`Task Lamp On · Focus Ready`,statusTextZh:`書檯燈亮 · 專注工作`},wellness:{id:`wellness`,tempC:G.wellness.defaultTempC,humidityPct:G.wellness.defaultHumidityPct,lightOn:!0,statusTextEn:`Mirror Warm 3000K · Ready`,statusTextZh:`感應鏡暖光 3000K · 就緒`},loft:{id:`loft`,tempC:G.loft.defaultTempC,humidityPct:G.loft.defaultHumidityPct,lightOn:!0,statusTextEn:`Warm Lamp · Blinds Open`,statusTextZh:`床頭暖燈 · 百葉簾開`},deck:{id:`deck`,tempC:18,humidityPct:58,lightOn:!0,statusTextEn:`Hinoki Tub · String Lights`,statusTextZh:`檜木湯池 · 串燈暖亮`}}}function hr(){let[e,,t]=W.interiorSpawn.spawnPosition,[n,,r]=W.interiorSpawn.spawnTarget;return Math.atan2(n-e,r-t)}function gr(){let e=W.interiorSpawn.spawnPosition;return{season:`autumn`,seasonValue:2,targetSeasonValue:2,seasonAutoSynced:!1,timeOfDay:`night`,dayFactor:0,weather:{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:18,humidityPct:58,weatherCode:2,isDay:!1,fetchedAt:null,conditionEn:`Crisp Dusk`,conditionZh:`微涼夜色`,iconKey:`partly-cloudy-night`},viewMode:`isometric`,activeAreaId:null,openCardAreaId:null,focusedProp:null,nearbyProp:null,lang:`zh`,qualityMode:or(),audioEnabled:!1,reducedMotion:rr(),portalModalProp:null,inspectingProp:null,cinemaTourActive:!1,discoveredProps:Gn(),frontDoorOpen:!1,patioDoorOpen:!1,fireplaceOn:!0,hearthStage:2,hearthIntensity:1,chimneySmokeIntensity:1,mainLightDimmer:.88,vinylPlaying:!1,vinylMood:`hearth`,deskLampOn:!0,loftBlindsOpen:.78,bedsideLampOn:!0,gardenLightsOn:!0,pillTakenToday:!1,workoutSessionLogged:!1,atriumPendantOn:!0,espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0,clockSmoothSweep:!0,terraceTubOn:!0,wellnessMirrorMode:1,stringLightsOn:!0,areas:mr(),playerPos:[e[0],e[1],e[2]],playerYaw:hr()}}function _r(e){let t=0,n=1/0;for(let r=0;r<Ln.length;r++){let i=Math.abs(e-Ln[r]);i<n&&(n=i,t=r)}return Ln[(t+1)%Ln.length]}function vr(e){return typeof e==`boolean`?e:e>.5}function yr(e){let t=gr();if(!e)return t;let n={...t,...e,areas:e.areas?{...t.areas,...e.areas}:t.areas,weather:e.weather?{...t.weather,...e.weather}:t.weather};return e.hearthStage===void 0?e.fireplaceOn!==void 0&&(n.fireplaceOn=!!e.fireplaceOn,n.hearthStage=n.fireplaceOn?2:0,e.hearthIntensity===void 0&&(n.hearthIntensity=Jn(n.hearthStage))):(n.hearthStage=qn(e.hearthStage),n.fireplaceOn=n.hearthStage>0,e.hearthIntensity===void 0&&(n.hearthIntensity=Jn(n.hearthStage))),e.qualityMode!==void 0&&(n.qualityMode=ar(e.qualityMode)??t.qualityMode),n.vinylMood=Xn(n.vinylMood),n.wellnessMirrorMode=Yn(n.wellnessMirrorMode),n.espressoBrewProgress=Zn(n.espressoBrewProgress,0,1),n.espressoSteamLevel=Zn(n.espressoSteamLevel,0,1),n.discoveredProps=Wn(n.discoveredProps),n}function br(e){let t=new Set,n=e=>{let t=pr(e),n=e.fireplaceOn||e.mainLightDimmer>.05||e.atriumPendantOn,r=e.deskLampOn||e.mainLightDimmer>.1,i=e.wellnessMirrorMode>0||e.mainLightDimmer>.08,a=e.bedsideLampOn||e.mainLightDimmer>.15,o=e.gardenLightsOn||e.stringLightsOn||e.terraceTubOn;return{...e,areas:{living:{...e.areas.living,lightOn:n,...t.living},study:{...e.areas.study,lightOn:r,...t.study},wellness:{...e.areas.wellness,lightOn:i,...t.wellness},loft:{...e.areas.loft,lightOn:a,...t.loft},deck:{...e.areas.deck,lightOn:o,...t.deck}}}},r=n(yr(e)),i=0,a=+(r.viewMode===`cutaway`),o=!1,s=r,c=0,l={living:{tempC:r.areas.living.tempC,humidityPct:r.areas.living.humidityPct},study:{tempC:r.areas.study.tempC,humidityPct:r.areas.study.humidityPct},wellness:{tempC:r.areas.wellness.tempC,humidityPct:r.areas.wellness.humidityPct},loft:{tempC:r.areas.loft.tempC,humidityPct:r.areas.loft.humidityPct},deck:{tempC:r.areas.deck.tempC,humidityPct:r.areas.deck.humidityPct}},u=()=>{s=r,c=0;for(let e of Array.from(t))e(r)},d=e=>{let t=typeof e==`function`?e(r):e;if(!t||Object.keys(t).length===0)return;let i={...r,...t,areas:t.areas?{...r.areas,...t.areas}:r.areas,weather:t.weather?{...r.weather,...t.weather}:r.weather},a=Object.prototype.hasOwnProperty.call(t,`audioEnabled`),s=Object.prototype.hasOwnProperty.call(t,`vinylPlaying`);a&&!s?i.vinylPlaying=i.audioEnabled:s&&!a&&(i.audioEnabled=i.vinylPlaying);let c=Object.prototype.hasOwnProperty.call(t,`hearthStage`),d=Object.prototype.hasOwnProperty.call(t,`fireplaceOn`);if(c){let e=qn(i.hearthStage);i.hearthStage=e,i.fireplaceOn=e>0}else if(d){let e=!!i.fireplaceOn;i.fireplaceOn=e,i.hearthStage=e?r.hearthStage>0?r.hearthStage:2:0}if(Object.prototype.hasOwnProperty.call(t,`qualityMode`)&&(i.qualityMode=ar(i.qualityMode)??r.qualityMode),Object.prototype.hasOwnProperty.call(t,`vinylMood`)&&(i.vinylMood=Xn(i.vinylMood)),Object.prototype.hasOwnProperty.call(t,`wellnessMirrorMode`)&&(i.wellnessMirrorMode=Yn(i.wellnessMirrorMode)),Object.prototype.hasOwnProperty.call(t,`espressoBrewProgress`)&&(i.espressoBrewProgress=Zn(i.espressoBrewProgress,0,1)),Object.prototype.hasOwnProperty.call(t,`espressoSteamLevel`)&&(i.espressoSteamLevel=Zn(i.espressoSteamLevel,0,1)),Object.prototype.hasOwnProperty.call(t,`discoveredProps`)&&(i.discoveredProps=Wn(i.discoveredProps)),Object.prototype.hasOwnProperty.call(t,`season`)&&!Object.prototype.hasOwnProperty.call(t,`targetSeasonValue`)&&(i.targetSeasonValue=In[i.season],Object.prototype.hasOwnProperty.call(t,`seasonAutoSynced`)||(o=!0)),t.seasonAutoSynced===!0&&(o=!1),t.areas)for(let e of[`living`,`study`,`wellness`,`loft`,`deck`])t.areas[e]&&(l[e].tempC=i.areas[e].tempC,l[e].humidityPct=i.areas[e].humidityPct);r=n(i),u()},f=(e,t)=>{let n=t?.autoSynced??!1;o=!n,d({season:e,targetSeasonValue:In[e],seasonAutoSynced:n})},p=e=>{o=!0;let t=Number.isFinite(e)?e>=0&&e<=4?e:Qn(e):2;d({seasonValue:t,targetSeasonValue:t,season:lr(t),seasonAutoSynced:!1})},m=e=>{d({timeOfDay:e})},h=e=>{let t=ar(e)??`ultra`;sr(t),r.qualityMode!==t&&d({qualityMode:t})},g=(e,t)=>{let n=t??r.activeAreaId??de(r.playerPos[0],r.playerPos[1],r.playerPos[2]);d(e===`interior`?{viewMode:e,activeAreaId:n,openCardAreaId:t??null}:{viewMode:e,activeAreaId:t===void 0?null:t,nearbyProp:null})},_=e=>{if(!Un(e)||r.discoveredProps.includes(e))return;let t=[...r.discoveredProps,e];Kn(t),d({discoveredProps:t})};return{getState:()=>r,subscribe:e=>(t.add(e),()=>{t.delete(e)}),setState:d,setSeason:f,setSeasonContinuous:p,setTimeOfDay:m,setQualityMode:h,setViewMode:g,setHearthStage:e=>{let t=qn(e);d({hearthStage:t,fireplaceOn:t>0}),_(`Prop_Fireplace`)},setVinylMood:e=>{d({vinylMood:Xn(e)}),_(`Prop_Vinyl_Player`)},setInspectingProp:e=>{let t=e!==null&&Un(e)?e:null;d({inspectingProp:t})},setCinemaTourActive:e=>{d({cinemaTourActive:!!e})},markPropDiscovered:_,resetDiscoveredProps:()=>{Kn([]),d({discoveredProps:[]})},toggleProp:e=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:!r.frontDoorOpen,focusedProp:e}),_(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:!r.patioDoorOpen,focusedProp:e}),_(e);return;case`Prop_Fireplace`:{let t=r.hearthStage===2?1:r.hearthStage===1?0:2;d({hearthStage:t,fireplaceOn:t>0,focusedProp:e}),_(e);return}case`Prop_Main_Dimmer`:d({mainLightDimmer:_r(r.mainLightDimmer),focusedProp:e}),_(e);return;case`Prop_Vinyl_Player`:{let t=!r.vinylPlaying;d({vinylPlaying:t,audioEnabled:t,focusedProp:e}),_(e);return}case`Prop_Study_PC`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),_(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:!r.deskLampOn,focusedProp:e}),_(e);return;case`Prop_Loft_Blinds`:d({loftBlindsOpen:r.loftBlindsOpen>.2?0:1,focusedProp:e}),_(e);return;case`Prop_Bedside_Lamp`:d({bedsideLampOn:!r.bedsideLampOn,focusedProp:e}),_(e);return;case`Prop_Pill_Box`:case`Prop_Dumbbells`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),_(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:!r.gardenLightsOn,focusedProp:e}),_(e);return;case`Prop_Weather_Station`:d({openCardAreaId:r.openCardAreaId===`deck`?null:`deck`,focusedProp:e}),_(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:!r.atriumPendantOn,focusedProp:e}),_(e);return;case`Prop_Espresso_Bar`:d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4,focusedProp:e}),_(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:!r.clockSmoothSweep,focusedProp:e}),_(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:!r.terraceTubOn,focusedProp:e}),_(e);return;case`Prop_Wellness_Mirror`:{let t=r.wellnessMirrorMode===1?2:r.wellnessMirrorMode===2?0:1;d({wellnessMirrorMode:t,focusedProp:e}),_(e);return}case`Prop_String_Lights`:d({stringLightsOn:!r.stringLightsOn,focusedProp:e}),_(e);return;default:return e}},setPropValue:(e,t)=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:vr(t)}),_(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:vr(t)}),_(e);return;case`Prop_Fireplace`:{let n=typeof t==`boolean`?t?2:0:qn(t);d({hearthStage:n,fireplaceOn:n>0}),_(e);return}case`Prop_Main_Dimmer`:{let n=typeof t==`boolean`?t?.88:0:Zn(t,0,1);d({mainLightDimmer:n}),_(e);return}case`Prop_Vinyl_Player`:{let n=vr(t);d({vinylPlaying:n,audioEnabled:n}),_(e);return}case`Prop_Study_PC`:d({portalModalProp:vr(t)?e:null}),_(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:vr(t)}),_(e);return;case`Prop_Loft_Blinds`:{let n=typeof t==`boolean`?+!!t:Zn(t,0,1);d({loftBlindsOpen:n}),_(e);return}case`Prop_Bedside_Lamp`:d({bedsideLampOn:vr(t)}),_(e);return;case`Prop_Pill_Box`:d({pillTakenToday:vr(t)}),_(e);return;case`Prop_Dumbbells`:d({workoutSessionLogged:vr(t)}),_(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:vr(t)}),_(e);return;case`Prop_Weather_Station`:d({openCardAreaId:vr(t)?`deck`:r.openCardAreaId===`deck`?null:r.openCardAreaId}),_(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:vr(t)}),_(e);return;case`Prop_Espresso_Bar`:vr(t)?d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4}):d({espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0}),_(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:vr(t)}),_(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:vr(t)}),_(e);return;case`Prop_Wellness_Mirror`:{let n=typeof t==`boolean`?+!!t:Yn(t);d({wellnessMirrorMode:n}),_(e);return}case`Prop_String_Lights`:d({stringLightsOn:vr(t)}),_(e);return;default:return e}},stepSimulation:e=>{let t=Number.isFinite(e)?Zn(e,0,.1):0;if(t<=0)return;i+=t;let d=r.seasonValue,f=tr(r.seasonValue,r.targetSeasonValue,4);if(Math.abs(f)>1e-4){let e=r.reducedMotion?36:5,n=f*(1-Math.exp(-e*t));d=Math.abs(f-n)<1e-4?r.targetSeasonValue===4?4:Qn(r.targetSeasonValue):Qn(r.seasonValue+n)}else r.targetSeasonValue!==4&&(d=Qn(r.targetSeasonValue));let p=nr(d),m=+(r.timeOfDay===`day`),h=ur(r.dayFactor,m,3.6,t,r.reducedMotion),g=Jn(r.hearthStage),_=ur(r.hearthIntensity,g,4.2,t,r.reducedMotion),v=dr(r.hearthStage,p),y=ur(r.chimneySmokeIntensity,v,1.6,t,r.reducedMotion),b=+(r.viewMode===`cutaway`);a=ur(a,b,5.5,t,r.reducedMotion);let x=r.espressoBrewing,S=Zn(r.espressoBrewProgress,0,1),C=r.espressoCupReady,w=Zn(r.espressoSteamLevel,0,1);x?(S=Zn(S+t/Bn,0,1),S>=1?(x=!1,S=1,C=!0,w=1):w=Zn(Math.max(w,.4+S*.55),0,1)):C&&(w=ur(w,Vn,1/Hn,t,!1));let T=fr(p,h),E=T.tempC,D=T.humidityPct;if(r.weather.source===`open-meteo`){let e=p[cr()],t=r.seasonAutoSynced?1:o?.45*e:1;E=T.tempC+(r.weather.tempC-T.tempC)*t,D=T.humidityPct+(r.weather.humidityPct-T.humidityPct)*t}r.terraceTubOn&&(E+=.5,D=Zn(D+2,30,96)),l.deck.tempC=ur(l.deck.tempC,E,.85,t,r.reducedMotion),l.deck.humidityPct=ur(l.deck.humidityPct,D,.85,t,r.reducedMotion);let O=20.4*p.spring+23.6*p.summer+19.5*p.autumn+16.8*p.winter+(r.frontDoorOpen?-.5:0),k=O+(22.4+(r.frontDoorOpen?-.4:0)-O)*_,A=56*p.spring+58*p.summer+55*p.autumn+49*p.winter+(r.frontDoorOpen?(l.deck.humidityPct-54)*.12:0),j=Zn(A+(52-A)*_,36,78);l.living.tempC=ur(l.living.tempC,k,.45,t,r.reducedMotion),l.living.humidityPct=ur(l.living.humidityPct,j,.45,t,r.reducedMotion);let M=20.8*p.spring+22.4*p.summer+20.8*p.autumn+19.2*p.winter+(r.deskLampOn?.35:0)+_*.35,N=Zn(48+(3*p.spring+4*p.summer-4*p.winter)-!!r.deskLampOn,35,70);l.study.tempC=ur(l.study.tempC,M,.55,t,r.reducedMotion),l.study.humidityPct=ur(l.study.humidityPct,N,.55,t,r.reducedMotion);let P=19.4*p.spring+21.2*p.summer+19*p.autumn+17.6*p.winter+(r.workoutSessionLogged?.4:0),F=Zn(46+4*p.spring+5*p.summer-4*p.winter,34,72),I=r.patioDoorOpen?.42:0,ee=P+(l.deck.tempC-P)*I,te=Zn(F+(l.deck.humidityPct-F)*(r.patioDoorOpen?.45:0),30,90);l.wellness.tempC=ur(l.wellness.tempC,ee,.6,t,r.reducedMotion),l.wellness.humidityPct=ur(l.wellness.humidityPct,te,.6,t,r.reducedMotion);let L=19.8*p.spring+21.4*p.summer+19.8*p.autumn+18.2*p.winter,R=1.3*r.loftBlindsOpen*h,ne=-.7*r.loftBlindsOpen*(1-h)*(p.autumn+p.winter),z=L+R+ne+(r.bedsideLampOn?.25:0)+_*.55,B=Zn(54+(4*p.spring+5*p.summer-5*p.winter)-!!r.bedsideLampOn,36,74);l.loft.tempC=ur(l.loft.tempC,z,.5,t,r.reducedMotion),l.loft.humidityPct=ur(l.loft.humidityPct,B,.5,t,r.reducedMotion);let V={...r,seasonValue:d,dayFactor:h,hearthIntensity:_,chimneySmokeIntensity:y,espressoBrewing:x,espressoBrewProgress:S,espressoCupReady:C,espressoSteamLevel:w,areas:{living:{...r.areas.living,tempC:$n(l.living.tempC),humidityPct:er(l.living.humidityPct)},study:{...r.areas.study,tempC:$n(l.study.tempC),humidityPct:er(l.study.humidityPct)},wellness:{...r.areas.wellness,tempC:$n(l.wellness.tempC),humidityPct:er(l.wellness.humidityPct)},loft:{...r.areas.loft,tempC:$n(l.loft.tempC),humidityPct:er(l.loft.humidityPct)},deck:{...r.areas.deck,tempC:$n(l.deck.tempC),humidityPct:er(l.deck.humidityPct)}}};r=n(V),c+=t;let H=s,re=H.areas.living.tempC!==r.areas.living.tempC||H.areas.living.humidityPct!==r.areas.living.humidityPct||H.areas.living.statusTextEn!==r.areas.living.statusTextEn||H.areas.loft.tempC!==r.areas.loft.tempC||H.areas.loft.humidityPct!==r.areas.loft.humidityPct||H.areas.study.tempC!==r.areas.study.tempC||H.areas.study.humidityPct!==r.areas.study.humidityPct||H.areas.wellness.tempC!==r.areas.wellness.tempC||H.areas.wellness.humidityPct!==r.areas.wellness.humidityPct||H.areas.wellness.statusTextEn!==r.areas.wellness.statusTextEn||H.areas.deck.tempC!==r.areas.deck.tempC||H.areas.deck.humidityPct!==r.areas.deck.humidityPct||H.areas.deck.statusTextEn!==r.areas.deck.statusTextEn||H.espressoBrewing!==r.espressoBrewing||H.espressoCupReady!==r.espressoCupReady,U=H.seasonValue!==r.seasonValue&&r.seasonValue===r.targetSeasonValue||H.dayFactor!==r.dayFactor&&(r.dayFactor===0||r.dayFactor===1)||H.hearthIntensity!==r.hearthIntensity&&r.hearthIntensity===g||H.chimneySmokeIntensity!==r.chimneySmokeIntensity&&r.chimneySmokeIntensity===0||H.espressoSteamLevel!==r.espressoSteamLevel&&r.espressoSteamLevel===Vn,ie=Math.abs(H.seasonValue-r.seasonValue)>=.005||Math.abs(H.dayFactor-r.dayFactor)>=.005||Math.abs(H.hearthIntensity-r.hearthIntensity)>=.005||Math.abs(H.chimneySmokeIntensity-r.chimneySmokeIntensity)>=.005||Math.abs(H.espressoBrewProgress-r.espressoBrewProgress)>=.01;(re||U||ie&&c>=.1)&&u()},getLightingParams:e=>({time:i,seasonValue:r.seasonValue,dayFactor:r.dayFactor,fireplaceOn:r.fireplaceOn,hearthIntensity:r.hearthIntensity,mainLightDimmer:r.mainLightDimmer,deskLampOn:r.deskLampOn,bedsideLampOn:r.bedsideLampOn,gardenLightsOn:r.gardenLightsOn,blindsOpen:r.loftBlindsOpen,cutawayFactor:a,isMobile:e?.isMobile??ir(),hearthStage:r.hearthStage,atriumPendantOn:r.atriumPendantOn,espressoBrewing:r.espressoBrewing,espressoCupReady:r.espressoCupReady,terraceTubOn:r.terraceTubOn,wellnessMirrorMode:r.wellnessMirrorMode,stringLightsOn:r.stringLightsOn,vinylPlaying:r.vinylPlaying,pillTakenToday:r.pillTakenToday,weatherCode:r.weather.weatherCode}),getSeasonWeights:()=>nr(r.seasonValue)}}var xr=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Sr(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Cr(e=new Date){return cr(e)}function wr(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Tr(e,t){let n=Cr(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&Er(e),n}function Er(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:wr())?`day`:`night`;return e.setTimeOfDay(n),n}function Dr(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Sr(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function Or(e,t){if(typeof fetch!=`function`){let t=Dr(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(xr,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Sr(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Tr(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&Er(e),m}catch{let t=Dr(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function kr(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,Or(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var Ar=.38,jr=.145,Mr=650,Nr=.22,Pr=.24,Fr=.2,Ir=.03,Lr=5e-4,Rr=4,zr=4096,Br=6800,Vr=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function Hr(e){return e===`rain`||e===`lofi`?e:`hearth`}function Ur(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Wr(e){return Ur(e,0,1)}function Gr(e){return Number.isFinite(e)?(e%4+4)%4:2}function Kr(e){let t=Gr(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function qr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Jr(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function Yr(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*Rr)),r=Math.min(zr,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=qr(0x9e3779b9^e*0x85ebca6b),n=qr(0xc2b2ae35^e*668265263),c=qr(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}Jr(l,a.getChannelData(e),r,.65),Jr(u,o.getChannelData(e),r,.78),Jr(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function Xr(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function Zr(){return typeof document<`u`&&document.hidden===!0}function Qr(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||Zr()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=Lr||(x.set(e,i),e.setTargetAtTime(i,n,r))}function D(){let e=Xr();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=Ur(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=Yr(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let D=a(l,1.07),O=i(t.createBiquadFilter());O.type=`bandpass`,O.frequency.value=1650,O.Q.value=.9,o(.17,320,O.frequency);let k=i(t.createGain());k.gain.value=0,D.connect(O),O.connect(k),k.connect(C);let A=i(t.createGain());A.gain.value=0,A.connect(C);let j=i(t.createGain());j.gain.value=1,j.connect(d);let M=a(l,.94),N=i(t.createBiquadFilter());N.type=`bandpass`,N.frequency.value=410,N.Q.value=.58,o(.085,95,N.frequency);let P=i(t.createGain());P.gain.value=0,M.connect(N),N.connect(P),P.connect(j);let F=i(t.createBiquadFilter());F.type=`lowpass`,F.frequency.value=5100,F.Q.value=.6;let I=i(t.createGain());I.gain.value=0,F.connect(I),I.connect(j);let ee=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(F)};ee(3860,4140,18,.34,-.32),ee(4290,4560,21,.26,.34);let te=i(t.createGain());te.gain.value=1,te.connect(d);let L=a(l,.97),R=i(t.createBiquadFilter());R.type=`bandpass`,R.frequency.value=360,R.Q.value=.85,o(.12,125,R.frequency);let ne=i(t.createGain());ne.gain.value=0,L.connect(R),R.connect(ne),ne.connect(te);let z=a(c,.92),B=i(t.createBiquadFilter());B.type=`highpass`,B.frequency.value=740,B.Q.value=.65;let V=i(t.createBiquadFilter());V.type=`bandpass`,V.frequency.value=1950,V.Q.value=1.05,o(.18,460,V.frequency);let H=i(t.createGain());H.gain.value=.6,o(.23,.36,H.gain);let re=i(t.createGain());re.gain.value=0,z.connect(B),B.connect(V),V.connect(H),H.connect(re),re.connect(te);let U=i(t.createGain());U.gain.value=1,U.connect(d);let ie=a(l,.88),ae=i(t.createBiquadFilter());ae.type=`bandpass`,ae.frequency.value=320,ae.Q.value=2.6,o(.075,100,ae.frequency);let W=i(t.createGain());W.gain.value=0,ie.connect(ae),ae.connect(W),W.connect(U);let oe=a(u,.8),G=i(t.createBiquadFilter());G.type=`lowpass`,G.frequency.value=170,G.Q.value=.6;let se=i(t.createGain());se.gain.value=0,oe.connect(G),G.connect(se),se.connect(U);let K=i(t.createGain());K.gain.value=1,K.connect(d);let q=a(l,1.03),ce=i(t.createBiquadFilter());ce.type=`highpass`,ce.frequency.value=240,ce.Q.value=.65;let le=i(t.createBiquadFilter());le.type=`lowpass`,le.frequency.value=1650,le.Q.value=.7;let ue=i(t.createGain());ue.gain.value=.85,o(.09,.14,ue.gain);let de=i(t.createGain());de.gain.value=0,q.connect(ce),ce.connect(le),le.connect(ue),ue.connect(de),de.connect(K);let fe=a(u,.91),pe=i(t.createBiquadFilter());pe.type=`lowpass`,pe.frequency.value=135,pe.Q.value=1.15;let me=i(t.createGain());me.gain.value=0,fe.connect(pe),pe.connect(me),me.connect(K);let he=i(t.createGain());he.gain.value=0,he.connect(K);let ge=i(t.createGain());ge.gain.value=1,ge.connect(d);let J=i(t.createBiquadFilter());J.type=`lowpass`,J.frequency.value=920,J.Q.value=.65;let _e=i(t.createGain());_e.gain.value=0,J.connect(_e),_e.connect(ge);let Y=a(l,.98),ve=i(t.createBiquadFilter());ve.type=`bandpass`,ve.frequency.value=1480,ve.Q.value=.85;let ye=i(t.createGain());ye.gain.value=0,Y.connect(ve),ve.connect(ye),ye.connect(d);let be=i(t.createGain());be.gain.value=0,be.connect(d);let xe=i(t.createGain());xe.gain.value=1,xe.connect(d);let Se=t.createOscillator();Se.type=`triangle`,Se.frequency.value=240;let Ce=t.createOscillator();Ce.type=`sine`,Ce.frequency.value=120,n.push(Se,Ce);let we=i(t.createGain());we.gain.value=.45;let Te=i(t.createBiquadFilter());Te.type=`lowpass`,Te.frequency.value=480,Te.Q.value=.8;let Ee=i(t.createGain());Ee.gain.value=.84,o(6.5,.14,Ee.gain);let X=i(t.createGain());X.gain.value=0,Se.connect(Te),Ce.connect(we),we.connect(Te),Te.connect(Ee),Ee.connect(X),X.connect(xe);let De=a(l,1.12),Oe=i(t.createBiquadFilter());Oe.type=`bandpass`,Oe.frequency.value=2900,Oe.Q.value=1.1;let ke=i(t.createGain());ke.gain.value=0,De.connect(Oe),Oe.connect(ke),ke.connect(xe);let Ae=a(l,.86),je=i(t.createBiquadFilter());je.type=`lowpass`,je.frequency.value=340,je.Q.value=.7,o(.14,85,je.frequency);let Me=i(t.createGain());Me.gain.value=0,Ae.connect(je),je.connect(Me),Me.connect(d);let Ne=i(t.createGain());Ne.gain.value=.75,Ne.connect(d);let Pe=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(Pe)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:k,springMistFilter:O,springDropBus:A,summerBus:j,summerBreezeGain:P,summerCricketGain:I,autumnBus:te,autumnBodyGain:ne,autumnRustleGain:re,winterBus:U,winterWhistleFilter:ae,winterWhistleGain:W,winterBedGain:se,rainBus:K,rainBodyFilter:le,rainBodyGain:de,rainResonanceGain:me,rainDropBus:he,lofiBus:ge,lofiWarmFilter:J,lofiGain:_e,vinylWarmthGain:ye,vinylTickBus:be,espressoBus:xe,espressoPumpGain:X,espressoSteamGain:ke,terraceTubGain:Me,sfxBus:Ne,sources:n,nodes:r}}function O(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=Ur((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function k(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(O(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;O(e,t,.45+Math.random()*.25)}k()}},a)}function A(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function j(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function M(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),j(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function N(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),j(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function P(e){let{ctx:t}=e,n=Vr[l%Vr.length];l=(l+1)%Vr.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function F(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(M(e),Math.random()<.35&&M(e)),y>.08&&A(e),F())},n)}function I(t){o===null&&e&&T()&&b===`lofi`&&(t&&P(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(P(e),I(!1))},Br))}function ee(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(N(e),ee())},n)}function te(){T()?(v>.02?k():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?F():a!==null&&(clearTimeout(a),a=null),b===`lofi`?I(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?ee():s!==null&&(clearTimeout(s),s=null)):w(!0)}function L(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=Ur(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,Rr-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=Ur(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),j(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;default:return t}}function R(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!Zr(),o=!!d.fireplaceOn,s=!!d.isInterior,l=Hr(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<Ir)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=Wr(d.hearthIntensity),C=o?S:0;v=C;let w=Wr(d.dayFactor),T=Kr(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?Ar:0,i,jr);let D=l===`hearth`?1:l===`rain`?.62:.48,O=l===`hearth`?1:l===`rain`?.42:.36,k=s?158:108,A=s?4200:1550,j=C*D*(s?.42:.11),M=C*D*(s?.095:.018),N=C*D*(s?.28:.048);E(e.rumbleFilter.frequency,k,i,Pr),E(e.crackleWarmFilter.frequency,A,i,Pr),E(e.rumbleGain.gain,j,i,Fr),E(e.emberBodyGain.gain,M,i,Fr),E(e.crackleBus.gain,N,i,Fr);let P=(s?.36:1)*O,F=(s?.22:1)*O,I=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*P*I,i,Nr),E(e.springMistFilter.frequency,s?1150:1650,i,Pr),E(e.springMistGain.gain,T.spring*.065*F,i,Nr),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*O,i,Nr);let ee=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*P*(.94+.08*w),i,Nr),E(e.summerCricketGain.gain,T.summer*.032*ee*(s?.28:1)*O,i,Nr),E(e.autumnBodyGain.gain,T.autumn*.18*P*I,i,Nr),E(e.autumnRustleGain.gain,T.autumn*.11*F*(.9+.15*w),i,Nr);let L=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,Pr),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*L*O,i,Nr),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*L*O,i,Nr);let R=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,Pr),E(e.rainBodyGain.gain,R?s?.075:.115:0,i,Nr),E(e.rainResonanceGain.gain,R?s?.095:.024:0,i,Nr),E(e.rainDropBus.gain,R?s?.44:.75:0,i,Nr);let ne=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,Pr),E(e.lofiGain.gain,ne?s?.46:.25:0,i,Nr);let z=R||ne;E(e.vinylWarmthGain.gain,z?s?.011:.006:0,i,Nr),E(e.vinylTickBus.gain,z?s?.28:.14:0,i,Nr),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,Nr),te()}function ne(){if(!n&&e){if(Zr())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!Zr()&&R(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,ne),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=D(),!e))return;if(Zr()){R(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||Zr())return;R(!0);return}if(w(!0),!e)return;R(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},Mr)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:Hr(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&R(!1))},playSfx(t){if(e&&T())try{L(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,ne),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function $r(e){return e}function ei(e,t){e.setState(t)}function ti(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?ei(e,{inspectingProp:t,focusedProp:t}):ei(e,{inspectingProp:t})}function ni(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):ei(e,{cinemaTourActive:t})}var ri=[17.2,13.3,17.8],ii=W.isometric.target,ai=W.isometric.fov,oi=.36,si=1.32,ci=8.5,li=36,ui=.065,di=.72,fi=.85,pi=.64,mi=.72,hi=.65,gi=.58,_i=.42,vi=.4,yi=.5,bi=.42,xi=.28,Si=.78,Ci=1.28,wi=9.5,Ti=32,Ei=56,Di=1.15,Oi=.16,ki=1.15,Ai=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],ji=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],Mi=[14.6,18.8,15.2],Ni=[0,1.65,-.15],Pi=W.cutaway.fov,Fi=.26,Ii=1.28,Li=7.5,Ri=36,zi=.8,Bi=.5,Vi=43.5,Hi=1.18,Ui=-.65,Wi=46,Gi=1.12,Ki=74,qi=se.eyeHeight,Ji=se.playerRadius,Yi=2.85,Xi=4.1,Zi=1.15,Qi=.08,$i=.01,ea=1.85,ta=.45,na=1.5,ra=.55,ia=1.25,aa=L.degToRad(62),oa=4,sa=.0032,ca=.0044,la=.02,ua=90,da=5.5,fa=3.2,pa=.12,ma=6,ha=4,ga=.55,_a=K.roof.cutawayLiftY,va=W.interiorSpawn.fov,ya={living:{position:W.interiorSpawn.spawnPosition,target:W.interiorSpawn.spawnTarget,floorY:K.groundFloorY},study:{position:[1.45,K.groundFloorY+qi,-1.55],target:[3.82,1.42,-1.42],floorY:K.groundFloorY},wellness:{position:[1.55,K.groundFloorY+qi,1.32],target:[3.15,1.08,1.05],floorY:K.groundFloorY},loft:{position:[.55,K.loftFloorY+qi,-2.2],target:[2.4,4.25,-1.6],floorY:K.loftFloorY},deck:{position:[.25,K.floors.deckFront.topY+qi,3.85],target:[-.8,2,1.5],floorY:K.floors.deckFront.topY}};function ba(e,t,n){return e<t?t:e>n?n:e}function xa(e){return e<0?0:e>1?1:e}function Sa(e){let t=xa(e);return t*t*(3-2*t)}function Ca(e,t,n){return Sa((n-e)/(t-e))}function wa(e){let t=xa(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Ta(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function Ea(e,t){return Ta(t-e)}function Da(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:ba(Math.asin(ba(t/r,-1,1)),-aa,aa)}}function Oa(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function ka(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Aa(e){return Array.isArray(e)?e:[e]}function ja(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();t+=Math.floor(a?a.count/3:i.count/3)}if(t===0)return null;let n=new Float32Array(t*9),r=new P,i=new P,a=new P,o=0;for(let t=0;t<e.length;t++){let s=e[t],c=s.geometry,l=c.getAttribute(`position`);if(!l)continue;s.updateWorldMatrix(!0,!1);let u=s.matrixWorld,d=u.determinant()<0,f=c.getIndex();if(f){let e=Math.floor(f.count/3);for(let t=0;t<e;t++){let e=f.getX(t*3),s=f.getX(t*3+(d?2:1)),c=f.getX(t*3+(d?1:2));r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}else{let e=Math.floor(l.count/3);for(let t=0;t<e;t++){let e=t*3,s=t*3+(d?2:1),c=t*3+(d?1:2);r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}}let s=new O;return s.setAttribute(`position`,new b(n,3)),s.computeBoundingBox(),s.computeBoundingSphere(),{geometry:s,bvh:new fe(s,{strategy:2,maxDepth:24,targetLeafSize:8})}}function Ma(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof I))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of Aa(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof I){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of Aa(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function Na(e,t,n,r){let i=!1,a=!1;n.root.updateMatrixWorld(!0);let o=[],s=[];n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof I))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?o.push(e):s.push(e)});let c=ja(o),l=ja(s),u=n.groups.Roof_Detachable,d=u.position.y,f=Ma(n),p=!1,h=()=>p||ka(),g=e=>{let t=h();e?(v.rotateSpeed=t?vi:_i,v.zoomSpeed=t?Math.min(yi,mi):yi):(v.rotateSpeed=t?pi:di,v.zoomSpeed=t?mi:fi)},v=new ie(e,t);v.enableDamping=!0,v.dampingFactor=ui,v.enablePan=!1,g(!1),v.minPolarAngle=oi,v.maxPolarAngle=si,v.minDistance=ci,v.maxDistance=li,v.minAzimuthAngle=-1/0,v.maxAzimuthAngle=1/0;let b=e=>{v.minAzimuthAngle=-1/0,v.maxAzimuthAngle=1/0,g(!1),e===`cutaway`?(v.minPolarAngle=Fi,v.maxPolarAngle=Ii,v.minDistance=Li,v.maxDistance=Ri):(v.minPolarAngle=oi,v.maxPolarAngle=si,v.minDistance=ci,v.maxDistance=li)},x=(e,t)=>{R.subVectors(e,t),ne.setFromVector3(R);let n=Math.max(.65,ne.radius);v.minDistance=Math.max(.55,n*Si),v.maxDistance=n*Ci,v.minPolarAngle=ba(ne.phi-xi,.22,Math.PI-.22),v.maxPolarAngle=ba(ne.phi+xi,.22,Math.PI-.22),v.minAzimuthAngle=ne.theta-bi,v.maxAzimuthAngle=ne.theta+bi,g(!0)},S=()=>{let t=w.copy(e.position),n=T.copy(v.target),r=v.enableDamping;v.enableDamping=!1,v.update(),v.enableDamping=r,e.position.copy(t),v.target.copy(n),e.lookAt(n)},w=new P,T=new P,E=new P,D=new P,O=new P,k=new P,A=new P,j=new N,M=new m(new P,new P(0,-1,0)),F=new P,ee=new P,te=new P,R=new P,ne=new _,z=new C(Ai.map(e=>new P(e[0],e[1],e[2])),!0,`centripetal`),B=new C(ji.map(e=>new P(e[0],e[1],e[2])),!0,`centripetal`),V=r.getState().viewMode,H=+(V===`cutaway`),re=-1,U=null,ae=null,oe=42,K=!1,q=0,ce=r.getState().seasonValue,ue=0,fe=Di,pe=0,me=new P,he=new P,ge=ai,J=ya.living,_e=Da(J.target[0]-J.position[0],J.target[1]-J.position[1],J.target[2]-J.position[2]),Y=new P(J.position[0],J.floorY,J.position[2]),ve=J.floorY+qi,ye=_e.yaw,be=_e.pitch,xe=ye,Se=be,Ce=new y(0,0),we=null,Te=0,Ee=new y(0,0),X=null,De=new Set,Oe=new Set,ke=null,Ae=0,je=0,Me=0,Ne=0,Pe=!1,Fe=!1,Ie=!1,Le=0,Re=0,ze=0,Be=0,Ve=0,He=0,Ue=0,We=()=>{Le=0,Re=0},Ge=()=>{ze=0,Be=0,Ve=0,He=0,Ue=0},Ke=0,qe=[J.position[0],J.position[1],J.position[2]],Je=ye,Z=r.getState().activeAreaId,Ye=e=>{Fe=e,Ie!==e&&(Ie=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},Xe=e=>{let t=xa(e);if(Math.abs(t-re)<1e-5)return;re=t;let n=Sa(t)*_a;u.position.y=d+n;let r=t<.96;u.visible=r;let i=xa(1-Ca(.12,.95,t)),a=t>.001&&r;for(let e=0;e<f.fadeEntries.length;e++){let t=f.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<f.emissiveMeshes.length;e++)f.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-Ca(.2,.94,t));for(let e=0;e<f.snowCaps.length;e++){let t=f.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},Ze=(e,t,n)=>{if(!c)return t;let r=t+ta;M.origin.set(e,r,n),M.direction.set(0,-1,0);let i=6.45,a=c.bvh.raycast(M,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<ga)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=c.bvh.raycast(M,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<ga)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},Qe=(e,t,n,r,i)=>{let a=Ji,o=a*a;D.set(t.x,n,t.z),j.min.set(t.x-a,n-a,t.z-a),j.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(j),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(k),k.y>=ga))||(e.closestPointToPoint(D,O),A.subVectors(D,O),A.lengthSq()>=o))return!1;let n=A.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=A.x,u=A.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,D.x=t.x,D.z=t.z,j.min.x=t.x-a,j.max.x=t.x+a,j.min.z=t.z-a,j.max.z=t.z+a}}else{e.getNormal(k),l=k.x,u=k.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,D.x=t.x,D.z=t.z,j.min.x=t.x-a,j.max.x=t.x+a,j.min.z=t.z-a,j.max.z=t.z+a}}return!1}})},$e=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=ba(Math.ceil(n/pa),1,ma),i=e/r,a=t/r,o=se.plinthWalkBoundsXZ,s=o.minX+Ji,u=o.maxX-Ji,d=o.minZ+Ji,f=o.maxZ-Ji;for(let e=0;e<r;e++){let e=Y.x,t=Y.y,n=Y.z;Y.x=ba(Y.x+i,s,u),Y.z=ba(Y.z+a,d,f);let r=t+ta;for(let e=0;e<ha;e++)l&&(Qe(l.bvh,Y,t+ra,!1,r),Qe(l.bvh,Y,t+ia,!1,r)),c&&(Qe(c.bvh,Y,t+ra,!0,r),Qe(c.bvh,Y,t+ia,!0,r)),Y.x=ba(Y.x,s,u),Y.z=ba(Y.z,d,f);let o=Ze(Y.x,t,Y.z);if(o===null||t-o>na){Y.set(e,t,n);break}Y.y=o}},et=()=>{e.position.set(Y.x,ve,Y.z);let t=Math.cos(be);E.set(Y.x+Math.sin(ye)*t,ve+Math.sin(be),Y.z+Math.cos(ye)*t),e.up.set(0,1,0),e.lookAt(E)},tt=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},nt=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=zi?0:Ca(zi,Bi,t)},rt=e=>{let t=nt();return e===`interior`?L.lerp(va,Ki,t):e===`cutaway`?L.lerp(Pi,Wi,t):L.lerp(ai,Vi,t)},it=e=>e+nt()*(Vi-ai),at=e=>ba(e+nt()*wi,32,66),ot=e=>{let t=nt();if(e===`cutaway`){let e=new P(...Ni),n=new P(...Mi),r=L.lerp(1,Gi,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:rt(`cutaway`)}}let n=new P(ii[0],ii[1]+Ui*t,ii[2]),r=new P(ri[0]-ii[0],ri[1]-ii[1],ri[2]-ii[2]),i=L.lerp(1,Hi,t);return{pos:n.clone().addScaledVector(r,i),target:n,fov:rt(`isometric`)}},st=e.aspect,ct=(t,n=4)=>V!==`interior`||U!==null||K?t.copy(v.target):(e.getWorldDirection(F),t.copy(e.position).addScaledVector(F,n)),lt=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,ut=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&S();let n=e.position.clone(),r=ct(new P,4.5),i=Da(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z);X={kind:t.kind,elapsed:0,duration:Math.max(.01,lt(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:t.destFloorY??t.endPos.y-qi,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},dt=t=>{if(!X)return;let n=X;if(X=null,n.kind===`interior_fly`&&t){Y.set(n.endPos.x,n.destFloorY,n.endPos.z);let e=Ze(Y.x,Y.y,Y.z);e!==null&&(Y.y=e),ve=Y.y+qi,ye=n.destYaw,be=n.destPitch,xe=ye,Se=be,tt(n.endFov),et()}else if(n.kind===`interior_look`){e.getWorldDirection(F);let t=Da(F.x,F.y,F.z);ye=t.yaw,be=t.pitch,xe=ye,Se=be}else n.kind===`exterior`?S():n.kind===`prop_inspect`&&(t&&U!==null?(x(n.endPos,n.endTarget),v.enabled=!0,e.position.copy(n.endPos),v.target.copy(n.endTarget),tt(n.endFov),e.lookAt(n.endTarget),S()):(v.enabled=V!==`interior`,v.enabled&&S()))},ft=()=>{we=null,Te=0},pt=t=>{let n=V===`interior`?e.position.x:Y.x,i=V===`interior`?e.position.y:ve,o=V===`interior`?e.position.z:Y.z,s=de(n,i,o),c=Math.hypot(n-qe[0],i-qe[1],o-qe[2]),l=Math.abs(Ea(Je,ye));if(!(!t&&(V!==`interior`||s===Z)&&(Ke<.05||c<.03&&l<.025))){Ke=0,qe[0]=n,qe[1]=i,qe[2]=o,Je=ye,V===`interior`&&(Z=s),a=!0;try{V===`interior`?r.setState({playerPos:[n,i,o],playerYaw:ye,activeAreaId:s}):r.setState({playerPos:[n,i,o],playerYaw:ye})}finally{a=!1}}},mt=()=>{let e=U!==null||ae!==null;if(U=null,ae=null,e){b(V===`cutaway`?`cutaway`:`isometric`);let e=$r(r.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){a=!0;try{ti(r,null,!1)}finally{a=!1}}}},ht=()=>{if(i)return;let e=K;K=!1,pe=0,e&&(b(V===`cutaway`?`cutaway`:`isometric`),v.enabled=V!==`interior`,v.enabled&&S());let t=$r(r.getState());if(e||t.cinemaTourActive===!0){a=!0;try{ni(r,!1)}finally{a=!1}}},gt=()=>{if(i||K)return;mt(),dt(!1),ft(),We(),Ge(),Ce.set(0,0),De.clear(),Ye(!1),me.copy(e.position),ct(he,4.5),ge=e.fov,V=`isometric`,b(`isometric`),v.enabled=!0,v.target.copy(he),q=0,ue=0,fe=r.getState().reducedMotion?Oi:Di,ce=r.getState().seasonValue,pe=0,K=!0;let t=r.getState();a=!0;try{t.viewMode!==`isometric`&&r.setViewMode(`isometric`,null),ni(r,!0)}finally{a=!1}Z=null},_t=()=>K,vt=e=>{if(i)return;K&&ht(),mt();let t=V,n=e??`living`,o=ya[n];if(t!==`interior`){a=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{a=!1}}V=`interior`,v.enabled=!1,ft(),We(),Ge(),Ce.set(0,0),Ye(!1);let s=new P(...o.position),c=new P(...o.target),l=Ze(s.x,o.floorY,s.z)??o.floorY;s.y=l+qi;let u=Da(c.x-s.x,c.y-s.y,c.z-s.z);Y.set(s.x,l,s.z),ve=l+qi,ye=u.yaw,be=u.pitch,xe=ye,Se=be;let d=t!==`interior`&&n===`living`,f=d?new P(W.interiorSpawn.approachPosition[0],W.interiorSpawn.approachPosition[1]+.35,W.interiorSpawn.approachPosition[2]+.35):null;ut({kind:`interior_fly`,endPos:s,endTarget:c,endFov:rt(`interior`),duration:d?.95:.72,controlPos:f,destFloorY:l});let p=r.getState();if(p.viewMode!==`interior`||p.activeAreaId!==n){a=!0;try{r.setViewMode(`interior`,n)}finally{a=!1}}Z=n,pt(!0)},yt=e=>{if(i)return;if(We(),Ge(),K&&ht(),mt(),e===`interior`){if(V===`interior`)return;vt(r.getState().activeAreaId??`living`);return}V=e,ft(),Ce.set(0,0),De.clear(),b(e),v.enabled=!0;let t=ot(e);if(ut({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){a=!0;try{r.setViewMode(e,null)}finally{a=!1}}Z=null},bt=()=>{We(),Ge(),yt(`isometric`)},xt=(e,t)=>{if(!i){if(We(),Ge(),K&&ht(),mt(),t===!0||t===void 0&&V===`interior`)vt(e);else{if(V===`interior`){V=`isometric`,b(`isometric`),v.enabled=!0,ft(),Ce.set(0,0),De.clear(),a=!0;try{r.setViewMode(`isometric`,e)}finally{a=!1}}if(V===`cutaway`){let t=G[e],n=new P(...t.cutawayAnchor),r=n.clone().add(new P(5.8,7.6,6.2));ut({kind:`exterior`,endPos:r,endTarget:n,endFov:rt(`cutaway`),duration:.72})}else{let t=W.areas[e];ut({kind:`exterior`,endPos:new P(...t.position),endTarget:new P(...t.target),endFov:it(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){a=!0;try{r.setState({activeAreaId:e})}finally{a=!1}}Z=e}}},St=t=>{if(i)return;K&&ht();let n=le[t];if(!n)return;if(ae===null){let t=X!==null&&X.kind===`interior_fly`,n=t?X.endPos.clone():e.position.clone(),i=t?X.endTarget.clone():ct(new P,4.5),a=t?X.endFov:e.fov,o=t?new P(X.endPos.x,X.destFloorY,X.endPos.z):Y.clone(),s=t?X.destFloorY+qi:ve,c=t?X.destYaw:ye,l=t?X.destPitch:be;ae={viewMode:V,position:n,target:i,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:r.getState().activeAreaId}}ft(),We(),Ge(),Ce.set(0,0),De.clear(),Ye(!1);let o,s,c;n.inspectPose?(o=new P(...n.inspectPose.inspectCameraPos),s=new P(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new P(...n.position),o=s.clone().add(new P(1.2,.5,1.4)),c=42),U=t,oe=c;let l=at(c);a=!0;try{ti(r,t,!0)}finally{a=!1}r.getState().reducedMotion?(X=null,x(o,s),v.enabled=!0,e.position.copy(o),v.target.copy(s),tt(l),e.lookAt(s),S()):(v.enabled=!1,ut({kind:`prop_inspect`,endPos:o,endTarget:s,endFov:l,duration:hi}))},Ct=()=>{if(i)return;let t=ae;U=null,ae=null;let n=$r(r.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){a=!0;try{ti(r,null,!1)}finally{a=!1}}if(!t)return;ft(),We(),Ge(),Ce.set(0,0),De.clear(),Ye(!1),V=t.viewMode;let o=r.getState().reducedMotion;if(t.viewMode===`interior`){if(b(`isometric`),v.enabled=!1,Y.copy(t.playerFootPos),ve=t.smoothedEyeY,ye=t.yaw,be=t.pitch,xe=t.yaw,Se=t.pitch,r.getState().viewMode!==`interior`){a=!0;try{r.setViewMode(`interior`,t.activeAreaId??`living`)}finally{a=!1}}if(o){X=null,tt(t.fov),et(),pt(!0);return}ut({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:gi,destFloorY:t.playerFootPos.y,destYaw:t.yaw,destPitch:t.pitch})}else{if(b(t.viewMode),v.enabled=!0,r.getState().viewMode!==t.viewMode){a=!0;try{r.setViewMode(t.viewMode,t.activeAreaId)}finally{a=!1}}o?(X=null,e.position.copy(t.position),v.target.copy(t.target),tt(t.fov),e.lookAt(t.target),S()):ut({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:gi})}},wt=e=>{if(i||V!==`interior`||U!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;Ge(),X&&dt(!0);let t=se.plinthWalkBoundsXZ,n=ba(e.x,t.minX+Ji,t.maxX-Ji),r=ba(e.z,t.minZ+Ji,t.maxZ-Ji);we=new P(n,e.y,r),Te=0,Ee.set(Y.x,Y.z)},Tt=(e,t)=>{if(i)return;let n=Number.isFinite(e)?ba(e,-1,1):0,a=Number.isFinite(t)?ba(t,-1,1):0,o=Math.hypot(n,a);o>1?(Le=n/o,Re=a/o):(Le=n,Re=a),o>Qi&&V===`interior`&&U===null&&!K&&r.getState().portalModalProp===null&&(ft(),X&&dt(!0))},Et=()=>!K&&(U!==null||V!==`interior`),Dt=()=>{!i&&K&&ht()},Ot=()=>{K&&ht(),X&&(X.kind===`exterior`||X.kind===`prop_inspect`)&&dt(!0)},kt=()=>{Et()&&ke===null&&Oe.size===0&&Ye(!1)},At=e=>{if(i||e.target!==t)return;K&&ht(),Ge();let n=Et(),r=e.pointerType===`touch`;r!==p&&(p=r,n&&g(U!==null)),r&&(Oe.add(e.pointerId),Oe.size>=2&&n&&Ye(!0)),n?(X&&(X.kind===`exterior`||X.kind===`prop_inspect`)&&dt(!0),ke===null&&(e.pointerType!==`mouse`||e.button===0)&&(ke=e.pointerId,Ae=e.clientX,je=e.clientY,Me=e.clientX,Ne=e.clientY,Pe=!1)):(e.pointerType!==`mouse`||e.button===0)&&ke===null&&(ke=e.pointerId,Ae=e.clientX,je=e.clientY,Me=e.clientX,Ne=e.clientY,Pe=!1,Ue=r?performance.now():0)},jt=e=>{if(i||ke!==e.pointerId)return;let t=e.clientX-Ae,n=e.clientY-je,r=e.clientX-Me,a=e.clientY-Ne;Me=e.clientX,Ne=e.clientY;let o=V===`interior`&&U===null&&!K;if(!Pe){if(Math.hypot(t,n)<oa)return;Pe=!0,Ye(!0),o&&(ft(),X&&dt(!0))}if(o){let t=e.pointerType===`touch`,n=t?ca:sa,i=r*n,o=a*n;if(xe=Ta(xe+i),Se=ba(Se+o,-aa,aa),t){let e=performance.now();if(Math.hypot(r,a)>=.25){let t=ba((Ue>0?e-Ue:16)/1e3,.008,.08),n=ba(i/t,-5.5,da),r=ba(o/t,-3.2,fa);if(Ve===0&&He===0)Ve=n,He=r;else{let e=ba(1-Math.exp(-26*t),.25,.72);Ve+=(n-Ve)*e,He+=(r-He)*e}Ue=e}else Ue>0&&e-Ue>16&&(Ve*=.5,He*=.5)}}},Mt=e=>{if(e.pointerType===`touch`&&Oe.delete(e.pointerId),ke===e.pointerId){let t=V===`interior`&&U===null&&!K;e.type===`pointerup`&&e.pointerType===`touch`&&Pe&&t&&!r.getState().reducedMotion&&r.getState().portalModalProp===null&&Ue>0&&performance.now()-Ue<ua?(ze=Math.abs(Ve)>=la?ba(Ve,-5.5,da):0,Be=Math.abs(He)>=la?ba(He,-3.2,fa):0):(ze=0,Be=0),Ve=0,He=0,Ue=0,ke=null,Pe=!1}ke===null&&Oe.size===0&&Ye(!1)},Nt=()=>{i||(K&&ht(),X&&(X.kind===`exterior`||X.kind===`prop_inspect`)&&dt(!0))},Pt=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,Ft=e=>{i||e.metaKey||e.ctrlKey||e.altKey||Oa(e.target)||Oa(document.activeElement)||(K&&Pt(e.code)?ht():V===`interior`&&U===null&&r.getState().portalModalProp===null&&Pt(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(De.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(ft(),X&&dt(!0)))))},It=e=>{De.delete(e.code)},Lt=()=>{De.clear(),Oe.clear(),ke=null,Pe=!1,We(),Ge(),Ye(!1)},Rt=()=>{document.hidden&&Lt()};v.addEventListener(`start`,Ot),v.addEventListener(`end`,kt),t.addEventListener(`pointerdown`,Dt,{capture:!0,passive:!0}),t.addEventListener(`wheel`,Dt,{capture:!0,passive:!0}),t.addEventListener(`touchstart`,Dt,{capture:!0,passive:!0}),t.addEventListener(`pointerdown`,At,{passive:!0}),t.addEventListener(`wheel`,Nt,{passive:!0}),window.addEventListener(`pointermove`,jt,{passive:!0}),window.addEventListener(`pointerup`,Mt,{passive:!0}),window.addEventListener(`pointercancel`,Mt,{passive:!0}),window.addEventListener(`keydown`,Ft),window.addEventListener(`keyup`,It),window.addEventListener(`blur`,Lt),document.addEventListener(`visibilitychange`,Rt);let zt=r.subscribe(e=>{if(a||i)return;e.portalModalProp!==null&&(De.size>0&&De.clear(),We(),Ge());let t=$r(e);if(t.cinemaTourActive===!1&&K)ht();else if(t.cinemaTourActive===!0&&!K){gt();return}t.inspectingProp===null&&U!==null?Ct():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==U?St(t.inspectingProp):e.viewMode!==V&&(e.viewMode===`interior`?vt(e.activeAreaId??`living`):yt(e.viewMode))});if(V===`cutaway`){b(`cutaway`);let t=ot(`cutaway`);e.position.copy(t.pos),v.target.copy(t.target),tt(t.fov),v.enabled=!0,v.update()}else if(V===`interior`){let e=ya[r.getState().activeAreaId??`living`],t=Ze(e.position[0],e.floorY,e.position[2])??e.floorY;Y.set(e.position[0],t,e.position[2]),ve=t+qi;let n=Da(e.target[0]-e.position[0],e.target[1]-(t+qi),e.target[2]-e.position[2]);ye=n.yaw,be=n.pitch,xe=ye,Se=be,v.enabled=!1,tt(rt(`interior`)),et()}else{b(`isometric`);let t=ot(`isometric`);e.position.copy(t.pos),v.target.copy(t.target),tt(t.fov),v.enabled=!0,v.update()}return Xe(H),{update:t=>{if(i)return{cutawayFactor:H,isDragging:!1};let n=Number.isFinite(t)?ba(t,0,.05):0,o=r.getState().reducedMotion;if(!X&&!K&&Math.abs(e.aspect-st)>.01&&(st=e.aspect,tt(U===null?rt(V):at(oe))),K){let t=o?Ei:Ti;q=(q+n)%t;let i=q/t;pe=xa(Ca(.69,.76,i)*(1-Ca(.85,.92,i))),z.getPointAt(i,ee),B.getPointAt(i,te);let s=nt();if(s>.001){let e=L.lerp(1,ki,s);R.subVectors(ee,te),ee.copy(te).addScaledVector(R,e)}let c=L.lerp(rt(`isometric`),rt(`cutaway`),pe);if(ue<fe){ue=Math.min(fe,ue+n);let t=wa(ue/Math.max(.01,fe));e.position.lerpVectors(me,ee,t),E.lerpVectors(he,te,t),tt(L.lerp(ge,c,t))}else e.position.copy(ee),E.copy(te),tt(c);v.target.copy(E),e.up.set(0,1,0),e.lookAt(E);let l=((ce+i*4)%4+4)%4;a=!0;try{r.setSeasonContinuous(l)}finally{a=!1}}let s=K?pe:+(V===`cutaway`),c=s-H;if(Math.abs(c)<5e-4?H=s:(H+=c*(1-Math.exp(-(o?44:5.5)*n)),Math.abs(s-H)<5e-4&&(H=s)),Xe(H),K)return{cutawayFactor:H,isDragging:Fe};if(X){X.elapsed+=n;let t=xa(X.elapsed/X.duration),r=wa(t);if(X.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*X.startPos.x+i*X.controlPos.x+a*X.endPos.x,n*X.startPos.y+i*X.controlPos.y+a*X.endPos.y,n*X.startPos.z+i*X.controlPos.z+a*X.endPos.z)}else e.position.lerpVectors(X.startPos,X.endPos,r);E.lerpVectors(X.startTarget,X.endTarget,r);let i=L.lerp(X.startFov,X.endFov,r);if(tt(i),X.kind===`exterior`||X.kind===`prop_inspect`)v.target.copy(E),e.lookAt(E);else{e.up.set(0,1,0),e.lookAt(E);let t=Da(E.x-e.position.x,E.y-e.position.y,E.z-e.position.z);ye=t.yaw,be=t.pitch,xe=ye,Se=be}if(t>=1){let e=X;if(X=null,e.kind===`exterior`)S();else if(e.kind===`prop_inspect`)x(e.endPos,e.endTarget),v.enabled=!0,S();else{Y.set(e.endPos.x,e.destFloorY,e.endPos.z);let t=Ze(Y.x,Y.y,Y.z);t!==null&&(Y.y=t),ve=Y.y+qi,ye=e.destYaw,be=e.destPitch,xe=ye,Se=be,et(),pt(!0)}}else V===`interior`&&U===null&&(Ke+=n,pt(!1));return{cutawayFactor:H,isDragging:Fe}}if(U!==null||V!==`interior`)return v.update(),{cutawayFactor:H,isDragging:Fe};let l=r.getState().portalModalProp!==null;if(!l){let e=De.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!De.has(`KeyQ`)-+!!e;t!==0&&(Ge(),xe=Ta(xe+t*ea*n))}if(ze!==0||Be!==0){if(o||l||ke!==null)ze=0,Be=0;else{xe=Ta(xe+ze*n);let e=Se+Be*n;e>=aa||e<=-aa?(Se=ba(e,-aa,aa),Be=0):Se=e;let t=Math.exp(-7.5*n);ze*=t,Be*=t,Math.abs(ze)<la&&(ze=0),Math.abs(Be)<la&&(Be=0)}}let u=0,d=0;if(!l){let e=(De.has(`KeyW`)||De.has(`ArrowUp`)?1:0)-(De.has(`KeyS`)||De.has(`ArrowDown`)?1:0),t=(De.has(`KeyD`)||De.has(`ArrowRight`)?1:0)-(De.has(`KeyA`)||De.has(`ArrowLeft`)?1:0),r=e!==0||t!==0,i=Math.hypot(Le,Re);i>Qi&&ft();let a=i>(we?Qi:$i);if(r||a){let n=0,o=0,s=0;if(r&&!a){let r=Math.hypot(e,t);n=e/r,o=t/r,s=De.has(`ShiftLeft`)||De.has(`ShiftRight`)?Xi:Yi}else if(!r&&a){let e=Math.min(1,i);n=Re/i,o=Le/i,s=Yi*Zi*e}else{let r=Math.hypot(e,t),a=e/r+Re,c=t/r+Le,l=Math.hypot(a,c);if(l>1e-4){n=a/l,o=c/l;let e=De.has(`ShiftLeft`)||De.has(`ShiftRight`)?Xi:Yi,t=Yi*Zi*Math.min(1,i);s=Math.max(e,t)*Math.min(1,l)}}if(s>0){let e=Math.sin(ye),t=Math.cos(ye);u=(e*n-t*o)*s,d=(t*n+e*o)*s}}else if(we){let e=we.x-Y.x,t=we.z-Y.z,r=Math.hypot(e,t);if(r<.22)ft();else{let i=Yi*(r<.45?ba(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!Fe){let r=Ea(xe,Math.atan2(e,t));xe=Ta(xe+r*(1-Math.exp(-5*n)))}Te+=n,Te>=.45&&(Math.hypot(Y.x-Ee.x,Y.z-Ee.y)<.04?(ft(),u=0,d=0):(Te=0,Ee.set(Y.x,Y.z)))}}}if(o)ye=xe,be=Se;else{let e=1-Math.exp(-22*n);ye=Ta(ye+Ea(ye,xe)*e),be=ba(be+(Se-be)*e,-aa,aa)}let f=u!==0||d!==0,p=1-Math.exp(-(o?40:f?14:16)*n);Ce.x+=(u-Ce.x)*p,Ce.y+=(d-Ce.y)*p,!f&&Ce.lengthSq()<25e-6&&Ce.set(0,0),(Ce.x!==0||Ce.y!==0)&&$e(Ce.x*n,Ce.y*n);let m=Y.y+qi,h=m-ve;return Math.abs(h)<1e-4||o?ve=m:ve+=h*(1-Math.exp(-16*n)),et(),Ke+=n,pt(!1),{cutawayFactor:H,isDragging:Fe}},setViewMode:yt,flyToArea:xt,enterCabin:vt,exitToExterior:bt,focusProp:St,exitPropInspect:Ct,startCinemaTour:gt,stopCinemaTour:ht,isCinemaTourActive:_t,moveToPoint:wt,setVirtualMove:Tt,getPlayerPose:()=>V===`interior`?{position:[e.position.x,e.position.y,e.position.z],yaw:ye,pitch:be}:{position:[Y.x,ve,Y.z],yaw:ye,pitch:be},getCutawayFactor:()=>H,dispose:()=>{if(!i){i=!0,K=!1,U=null,ae=null,zt(),v.removeEventListener(`start`,Ot),v.removeEventListener(`end`,kt),t.removeEventListener(`pointerdown`,Dt,!0),t.removeEventListener(`wheel`,Dt,!0),t.removeEventListener(`touchstart`,Dt,!0),t.removeEventListener(`pointerdown`,At),t.removeEventListener(`wheel`,Nt),window.removeEventListener(`pointermove`,jt),window.removeEventListener(`pointerup`,Mt),window.removeEventListener(`pointercancel`,Mt),window.removeEventListener(`keydown`,Ft),window.removeEventListener(`keyup`,It),window.removeEventListener(`blur`,Lt),document.removeEventListener(`visibilitychange`,Rt),Lt(),v.dispose(),c?.geometry.dispose(),l?.geometry.dispose();for(let e=0;e<f.ownedClones.length;e++)f.ownedClones[e].dispose()}}}}function Pa(e){return e}function Fa(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var Ia=6,La=10,Ra=30,za=36,Ba=1.6,Va=.55,Ha=.55,Ua=1.85,Wa=.72,Ga=.018,Ka=340,qa=50,Ja=50,Ya=.04,Xa=9,Za=18,Qa=2.35,$a=1.65,eo=-.15,to=.85,no=.45,ro=.18,io=.08,ao=0,oo=-.384,so=-.28,co=.08,lo=.022,uo=2.6,fo=null;try{fo=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{fo=null}var po=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),mo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),ho=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),go=new A(`#f59e0b`),_o=new A(`#2dd4bf`);function vo(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function yo(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function bo(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function xo(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function So(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function Co(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function wo(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==k.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==k.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function To(e,t,r,i,a){let o=!1,s=null,c=null;r.root.updateWorldMatrix(!0,!0);let l=new Set(r.emissiveMeshes),u=new Map,d=new Map,p=new Set,m=[],h=[],g=new Map,_=[],v=(e,t)=>{if(p.has(e))return;p.add(e),u.set(e,t);let n=d.get(t);n||(n=[],d.set(t,n)),n.push(e)};for(let e of q){let t=e.nodeName,n=r.props[t],i=new Map,a=[],o=new Set;n&&n.traverse(e=>{if(!(e instanceof I)||(v(e,t),l.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof ne)||Co(e))return e;let n=i.get(e);if(n||(n=wo(e,t),i.set(e,n),m.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(h.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(h.push({mesh:e,material:n}),e.material=t)}});let s={propName:t,entries:a,tint:mo.has(t)?_o:go,weight:0,dirty:!1};g.set(t,s),_.push(s)}for(let e of r.emissives.hearth)v(e,`Prop_Fireplace`);for(let e of r.emissives.flames)v(e,`Prop_Fireplace`);for(let e of r.emissives.dimmerHalo)v(e,`Prop_Main_Dimmer`);let b=r.root.getObjectByName(`Dimmer_Backplate`);b&&b.traverse(e=>{e instanceof I&&v(e,`Prop_Main_Dimmer`)});let x=new Set,C=[],w=[],T=r.groups.Col_Walkable;T&&T.traverse(e=>{e instanceof I&&(C.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&x.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&w.push(e))});let E=r.groups.Roof_Detachable,D=[];E&&E.traverse(e=>{e instanceof I&&D.push(e)});let O=new f(.1,.16,28),k=new j({color:6809849,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,side:2}),A=new I(O,k);A.name=`Floor_Tap_Ripple`,A.rotation.x=-Math.PI/2,A.visible=!1,A.castShadow=!1,A.receiveShadow=!1,A.renderOrder=12,A.frustumCulled=!1,(r.root.parent??r.root).add(A);let M=Va,F=!1,ee=e=>{A.position.set(e.x,e.y+Ga,e.z),A.scale.setScalar(Ha),k.opacity=Wa,A.visible=!0,M=0,F=!0},te=(e,t,n)=>{if(!F)return;if(t!==`interior`){F=!1,A.visible=!1,k.opacity=0;return}let r=n?Va*.5:Va;M+=e;let i=vo(M/r);if(i>=1){F=!1,A.visible=!1,k.opacity=0;return}let a=1-i,o=1-a*a*a,s=L.lerp(Ha,Ua,o);A.scale.setScalar(s),k.opacity=Wa*(1-i)*(1-i*.35)},R=new Map,z=new P(...le.Prop_Front_Door.position),B=new P(...le.Prop_Patio_Door.position);for(let e of q)if(e.nodeName===`Prop_Front_Door`)R.set(e.nodeName,[z]);else if(e.nodeName===`Prop_Patio_Door`)R.set(e.nodeName,[B]);else if(e.nodeName===`Prop_Fireplace`)R.set(e.nodeName,[new P(K.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=K.gardenBollards.map(e=>new P(e.position[0],e.lampY,e.position[2]));R.set(e.nodeName,t.length>0?t:[new P(...e.position)])}else R.set(e.nodeName,[new P(...e.position)]);let V=r.props.Prop_Front_Door??null,H=r.props.Prop_Patio_Door??null,re=r.props.Prop_Main_Dimmer??null,U=r.props.Prop_Atrium_Pendant??null,ie=r.props.Prop_String_Lights??null,ae=r.propAnimNodes,{vinylPlatter:W,pillBoxLid:oe,weatherAnemometer:G,blindSlats:se}=r.propAnimNodes,ce=ae.vinylTonearm??r.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,ue=ae.clockHandHour??r.root.getObjectByName(`Clock_Hand_Hour`)??null,de=ae.clockHandMinute??r.root.getObjectByName(`Clock_Hand_Minute`)??null,fe=ae.clockHandSecond??r.root.getObjectByName(`Clock_Hand_Second`)??null,pe=[];if(ie){let e=[];ie.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];pe.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let me=le.Prop_Front_Door,he=me.animation.pivot,ge=V?V.rotation.y:0,J=me.animation.range[0],_e=me.animation.range[1],Y=Math.hypot(me.position[0]-he[0],me.position[2]-he[2]),ve=le.Prop_Patio_Door,ye=H?H.position.x:ve.animation.pivot[0],be=ve.animation.range[0],xe=ve.animation.range[1],Se=ve.position[0],Ce=le.Prop_Main_Dimmer.animation.range[1],we=re?re.rotation.x:0,Te=le.Prop_Loft_Blinds.animation.range[1],Ee=le.Prop_Pill_Box.animation.range[0],X=le.Prop_Pill_Box.animation.range[1],De=oe?oe.rotation.x:0,Oe=le.Prop_Vinyl_Player.animation.range[1],ke=U?U.rotation.x:0,Ae=U?U.rotation.z:0,je=i.getState(),Me=Pa(je),Ne=je.vinylPlaying||je.audioEnabled,Pe=je.frontDoorOpen?_e:J,Fe=je.patioDoorOpen?xe:be,Ie=vo(je.mainLightDimmer)*Ce,Le=Ne?oo:ao,Re=Ne?je.reducedMotion?1:Oe:0,ze=je.pillTakenToday||je.portalModalProp===`Prop_Pill_Box`?X:Ee,Be=Me.atriumPendantOn??!0,Ve=1,He=0,Ue=0,We=0,Ge=0,Ke=()=>{i.getState().reducedMotion||(Ve=-Ve,Ue+=.044*Ve,Ge-=.022*Ve)},qe=-1,Je={hour:0,minute:0,second:0,subSecond:0},Z=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(Je.subSecond=(e-t*1e3)/1e3,t!==qe){qe=t;let n=!1;if(fo)try{let t=fo.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(Je.hour=e%24,Je.minute=r%60,Je.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;Je.hour=Math.floor(e/3600),Je.minute=Math.floor(e%3600/60),Je.second=e%60}}return Je},Ye=(e,t)=>{if(!ue&&!de&&!fe)return;let n=Z(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;ue&&ue.rotation.set(-c,0,0),de&&de.rotation.set(-s,0,0),fe&&fe.rotation.set(-o,0,0)},Xe=vo(je.loftBlindsOpen),Ze=se.map(e=>({node:e,baseY:e.position.y,openProgress:Xe}));(()=>{V&&(V.rotation.y=ge+Pe,z.set(he[0]+Y*Math.cos(Pe),me.position[1],he[2]-Y*Math.sin(Pe))),H&&(H.position.x=ye+Fe,B.set(Se+Fe,ve.position[1],ve.position[2])),re&&(re.rotation.x=we+Ie),ce&&(ce.rotation.y=Le),oe&&(oe.rotation.x=De+ze);for(let e=0;e<Ze.length;e+=1){let t=Ze[e];t.node.rotation.x=L.lerp(Te,io,t.openProgress),t.node.position.y=t.baseY*(1-ro*t.openProgress)}Ye(Me.clockSmoothSweep??!0,je.reducedMotion)})();let Qe=new n,$e=new y,et=[],tt=[],nt=[],rt=new P,it=new P,at=new P,ot=new P,st=new S,ct=new P,lt=new P,ut=new P,dt=new P,ft=new P,pt=new P,mt=new P,ht={Prop_Atrium_Pendant:.08,Prop_String_Lights:.05,Prop_Weather_Station:.08,Prop_Wall_Clock:.06,Prop_Vinyl_Player:.06},gt=(e,t,n)=>{let r=e.geometry;r.boundingBox||r.computeBoundingBox(),r.boundingBox?(t.copy(r.boundingBox).applyMatrix4(e.matrixWorld),n>0&&t.expandByScalar(n)):t.makeEmpty()},_t=[],vt=new Map,yt=e=>{e.rootBox.makeEmpty();for(let t=0;t<e.entries.length;t+=1){let n=e.entries[t];n.mesh.updateWorldMatrix(!0,!1),gt(n.mesh,n.box,e.padMeters),n.box.isEmpty()||e.rootBox.union(n.box)}e.boxDirty=!1};r.root.updateMatrixWorld(!0);for(let[e,t]of d){if(t.length===0)continue;let n=ht[e]??0,r=Array(t.length),i=new N;for(let e=0;e<t.length;e+=1){let a=t[e],o=new N;gt(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}let a={propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1};_t.push(a),vt.set(e,a)}let bt=e=>{let t=vt.get(e);t&&(t.boxDirty=!0)},xt=0,St=0,Ct=0,wt=0,Tt=()=>{let e=t.getBoundingClientRect();xt=e.left,St=e.top,Ct=e.width,wt=e.height};Tt();let Et=null;typeof ResizeObserver<`u`&&(Et=new ResizeObserver(()=>{o||Tt()}),Et.observe(t)),typeof window<`u`&&window.addEventListener(`resize`,Tt,{passive:!0});let Dt=new Set,Ot=null,kt=0,At=0,jt=0,Mt=!1,Nt=0,Pt=!1,Ft=0,It=0,Lt=null,Rt=0,zt=0,Bt=!1,Vt=!1,Ht=`isometric`,Ut=null,Wt=Pe,Gt=Fe,Kt=0,qt=e=>{s!==e&&(s=e,t.style.cursor=e?`pointer`:``)},Jt=(e,t)=>(Ct<=0||wt<=0)&&(Tt(),Ct<=0||wt<=0)?!1:($e.set((e-xt)/Ct*2-1,-((t-St)/wt)*2+1),!0),Yt=(t,n,r,i)=>{if(_t.length===0||!Jt(t,n))return null;Qe.near=0,Qe.far=r,Qe.setFromCamera($e,e);let a=Number.isFinite(r)?r*r:1/0,o=Qe.ray;nt.length=0;for(let e=0;e<_t.length;e+=1){let t=_t[e];if(t.boxDirty&&yt(t),!o.intersectBox(t.rootBox,ct)||a<1/0&&ct.distanceToSquared(o.origin)>a)continue;let n=t.entries;if(n.length===1)nt.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];o.intersectBox(t.box,ct)&&(a<1/0&&ct.distanceToSquared(o.origin)>a||nt.push(t.mesh))}}if(nt.length===0)return null;et.length=0,Qe.intersectObjects(nt,!1,et);for(let e=0;e<et.length;e+=1){let t=et[e],n=u.get(t.object);if(n){if(i&&!ho.has(n)&&w.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(Qe.near=.05,Qe.far=t.distance-e,tt.length=0,Qe.intersectObjects(w,!1,tt),tt.length>0))continue}return n}}return null},Xt=(t,n)=>{if(!Jt(t,n))return null;let r=C.length>0?C:null;if(!r||(Qe.near=.05,Qe.far=Za,Qe.setFromCamera($e,e),et.length=0,Qe.intersectObjects(r,!1,et),et.length===0))return null;let i=et[0];return!(i.object instanceof I)||x.size>0&&!x.has(i.object)||i.face&&(st.getNormalMatrix(i.object.matrixWorld),ot.copy(i.face.normal).applyMatrix3(st).normalize(),ot.y<no)?null:i.point.clone()},Zt=(e,t,n,r=.12)=>w.length===0||n<=r+.06?!1:(Qe.near=.05,Qe.far=Math.max(.06,n-r),Qe.set(e,t),tt.length=0,Qe.intersectObjects(w,!1,tt),tt.length>0),Qt=(e,t,n)=>!E||!E.visible||D.length===0||n<=.24?!1:(Qe.near=.05,Qe.far=Math.max(.06,n-.16),Qe.set(e,t),tt.length=0,Qe.intersectObjects(D,!1,tt),tt.length>0),$t=(t,n,r,i)=>{if(_t.length===0||(Ct<=0||wt<=0)&&(Tt(),Ct<=0||wt<=0))return null;e.updateMatrixWorld(),e.getWorldPosition(rt),e.getWorldDirection(it);let a=Number.isFinite(r)?r:za,o=e.near,s=null,c=1/0;for(let r=0;r<_t.length;r+=1){let l=_t[r];if(l.boxDirty&&yt(l),l.rootBox.isEmpty())continue;let u=ho.has(l.propName),d=l.propName===`Prop_Fireplace`?.58:.14,f=l.entries;for(let r=0;r<f.length;r+=1){let p=f[r],m=p.box;if(m.isEmpty()||!So(p.mesh))continue;m.getCenter(dt),m.getSize(ft);let h=ft.length()*.5;mt.subVectors(dt,rt);let g=mt.length();if(g-h>a||mt.dot(it)+h<o)continue;let _=m.min.x,v=m.min.y,y=m.min.z,b=m.max.x,x=m.max.y,S=m.max.z,C=1/0,w=1/0,T=-1/0,E=1/0,D=-1/0,O=0;for(let r=0;r<=8;r+=1){if(r===0)pt.copy(dt);else{let e=r-1;pt.set(e&1?b:_,e&2?x:v,e&4?S:y)}if((pt.x-rt.x)*it.x+(pt.y-rt.y)*it.y+(pt.z-rt.z)*it.z<o||(pt.project(e),pt.z<-1||pt.z>1))continue;let i=xt+(pt.x*.5+.5)*Ct,a=St+(-pt.y*.5+.5)*wt,s=i-t,c=a-n,l=s*s+c*c;l<C&&(C=l),r>0&&(O+=1,i<w&&(w=i),i>T&&(T=i),a<E&&(E=a),a>D&&(D=a))}let k=Math.max(ft.x,ft.y,ft.z);if(O===8&&k<=Ba&&T-w<Ct*.65&&D-E<wt*.65){let e=t<w?w:t>T?T:t,r=n<E?E:n>D?D:n,i=e-t,a=r-n,o=i*i+a*a;o<C&&(C=o)}if(C>900)continue;let A=Math.sqrt(C),j=Math.max(0,g-h*.5)+A/Ra*.45;j>=c||!u&&g>.18&&(mt.divideScalar(g),Zt(rt,mt,g,d)||i&&Qt(rt,mt,g))||(c=j,s=l.propName)}}return s},en=e=>{a?.onInspectProp&&(zt=performance.now(),Fa(i,e),a.onPlaySfx?.(`click`),a.onInspectProp(e))},tn=e=>{if(!o){if(po.has(e))Fa(i,e),i.setState({portalModalProp:e,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onOpenPortal?.(e),a?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:i.toggleProp(e),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(e);return;case`Prop_Patio_Door`:i.toggleProp(e),a?.onPlaySfx?.(`glass_slide`),a?.onFocusProp?.(e);return;case`Prop_Fireplace`:{i.toggleProp(e);let t=Pa(i.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;a?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),a?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{i.toggleProp(e);let t=i.getState().audioEnabled;a?.onToggleAudio?.(t),a?.onPlaySfx?.(`vinyl_drop`),a?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:i.toggleProp(e),a?.onPlaySfx?.(`espresso_brew`),a?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:i.toggleProp(e),a?.onPlaySfx?.(`water_ripple`),a?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:i.toggleProp(e),a?.onPlaySfx?.(`mirror_touch`),a?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:i.toggleProp(e),a?.onPlaySfx?.(`blinds`),a?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:i.toggleProp(e),a?.onPlaySfx?.(`chime`),a?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{i.toggleProp(e);let t=Pa(i.getState()).atriumPendantOn;t!==void 0&&(Be=t),Ke(),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:i.toggleProp(e),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Weather_Station`:Fa(i,e),i.setState({openCardAreaId:`deck`,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},nn=(e,t)=>!!(Dt.size>0||Ot!==null||e.portalModalProp!==null||t.cinemaTourActive||typeof document<`u`&&document.body.classList.contains(`is-dragging`)),rn=e=>{o||e.target!==t||(e.pointerType!==`mouse`||e.button===0)&&(Pt=!1,Dt.add(e.pointerId),Dt.size>1?(Mt=!0,Ot=null,qt(null)):(Ot=e.pointerId,kt=e.clientX,At=e.clientY,jt=0,Mt=!1))},an=e=>{if(o)return;if(Ot!==null&&e.pointerId===Ot){let t=Math.hypot(e.clientX-kt,e.clientY-At);t>jt&&(jt=t);let n=e.pointerType===`touch`?La:Ia;jt>=n&&(Pt=!1,qt(null));return}if(e.target!==t){Pt=!1,qt(null);return}if(e.pointerType===`touch`||Dt.size>0||e.buttons&31||typeof document<`u`&&document.body.classList.contains(`is-dragging`)){Pt=!1,(Dt.size>0||e.buttons&31)&&qt(null);return}let n=i.getState(),r=Pa(n);n.portalModalProp!==null||r.cinemaTourActive?(Pt=!1,qt(null)):(Ft=e.clientX,It=e.clientY,Pt=!0)},on=e=>{if(o)return;let n=Dt.delete(e.pointerId),r=Ot!==null&&e.pointerId===Ot;if(!n&&!r)return;let s=Mt,c=r?Math.max(jt,Math.hypot(e.clientX-kt,e.clientY-At)):1/0;r&&(Ot=null),Dt.size===0&&(Mt=!1);let l=e.pointerType===`touch`?La:Ia;if(!r||s||e.target!==t||c>=l)return;let u=i.getState();if(u.portalModalProp!==null)return;let d=Pa(u).inspectingProp??null,f=u.viewMode===`interior`,p=f&&d===null?Xa:1/0,m=Yt(e.clientX,e.clientY,p,f&&d===null);if(!m&&(e.pointerType===`touch`||xo())&&(m=$t(e.clientX,e.clientY,p,u.viewMode===`isometric`&&d===null)),m){let t=performance.now();if(e.shiftKey&&a?.onInspectProp||a?.onInspectProp&&Lt===m&&t-Rt<=Ka){Lt=null,Rt=0,en(m);return}if(Lt=m,Rt=t,m===`Prop_Front_Door`&&d!==`Prop_Front_Door`&&(u.viewMode===`isometric`||u.viewMode===`cutaway`)){Fa(i,`Prop_Front_Door`),u.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`);return}tn(m)}else if(Lt=null,Rt=0,u.viewMode===`interior`&&d===null&&a?.onTapFloor){let t=Xt(e.clientX,e.clientY);t&&(ee(t),a.onTapFloor(t))}},sn=e=>{if(o||e.target!==t||!a?.onInspectProp||performance.now()-zt<400)return;let n=i.getState();if(n.portalModalProp!==null)return;let r=Pa(n).inspectingProp??null,s=n.viewMode===`interior`,c=s&&r===null?Xa:1/0,l=Yt(e.clientX,e.clientY,c,s&&r===null);l&&(e.preventDefault(),en(l))},cn=e=>{let t=Dt.delete(e.pointerId),n=Ot===e.pointerId;(t||n)&&(Pt=!1,n&&(Ot=null),Dt.size===0&&(Mt=!1),qt(null))},ln=()=>{Pt=!1,qt(null)},un=()=>{Pt=!1,Dt.clear(),Ot=null,Mt=!1,qt(null)},dn=e=>{if(o||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||bo(e.target)||bo(document.activeElement))return;let t=i.getState();if(t.portalModalProp!==null)return;let n=Pa(t),r=n.inspectingProp??null;t.viewMode===`interior`&&r===null?fn(t.viewMode,r,!0):t.viewMode!==`interior`&&r===null&&Pt&&!nn(t,n)&&(Pt=!1,Nt=performance.now(),qt(Yt(Ft,It,1/0,!1)));let l=r??(t.viewMode===`interior`?c:s);l&&(e.preventDefault(),l===`Prop_Front_Door`&&r!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(Fa(i,`Prop_Front_Door`),t.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`)):tn(l))};t.addEventListener(`pointerdown`,rn),t.addEventListener(`pointermove`,an),window.addEventListener(`pointerup`,on),t.addEventListener(`dblclick`,sn),window.addEventListener(`pointercancel`,cn),t.addEventListener(`pointerleave`,ln),window.addEventListener(`blur`,un),window.addEventListener(`keydown`,dn);let fn=(t,n,r=!1)=>{if(t!==`interior`||n!==null){Vt=!1,Ht=t,Ut=n,Kt=0,c!==null&&(c=null),i.getState().nearbyProp!==null&&i.setState({nearbyProp:null});return}e.getWorldPosition(rt),e.getWorldDirection(it);let a=!Vt||Ht!==t||Ut!==n||Wt!==Pe||Gt!==Fe,o=Vt?rt.distanceToSquared(lt):1/0,s=Vt?it.distanceToSquared(ut):1/0;if(!r&&!a){if(o<1e-6&&s<1e-6)return;let e=performance.now();if(o<Ya&&s<Ya&&e-Kt<Ja)return}Kt=performance.now(),Vt=!0,Ht=t,Ut=n,Wt=Pe,Gt=Fe,lt.copy(rt),ut.copy(it);let l=null,u=1/0;for(let e=0;e<q.length;e+=1){let t=q[e],n=R.get(t.nodeName);if(!n||n.length===0)continue;let r=Math.max(t.interactionRadius,Qa),i=r*r,a=ho.has(t.nodeName);for(let e=0;e<n.length;e+=1){let r=n[e];if(Math.abs(r.y-rt.y)>$a)continue;let o=rt.distanceToSquared(r);if(o>i)continue;let s=Math.sqrt(o),c=1;if(s>1e-4&&(at.subVectors(r,rt).divideScalar(s),c=it.dot(at),c<eo))continue;let d=s-Math.max(0,c)*to;d>=u||!a&&s>.25&&Zt(rt,at,s)||(u=d,l=t.nodeName)}}c=l,i.getState().nearbyProp!==l&&i.setState({nearbyProp:l})},pn=(e,t,n)=>{if(!Bt&&s===null&&c===null)return;let r=n?.24:Math.sin(t*4.5)*.14+.22,i=!1;for(let t=0;t<_.length;t+=1){let a=_[t];if(a.entries.length===0)continue;let o=+(a.propName===s||a.propName===c);if(a.weight!==0||o!==0||a.dirty){if(a.weight=yo(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}Bt=i},mn=(e,t)=>{let n=i.getState(),r=Pa(n),a=n.reducedMotion,o=i.getSeasonWeights(),s=n.frontDoorOpen?_e:J;Pe!==s&&(Pe=yo(Pe,s,6.2,e,a),V&&(V.rotation.y=ge+Pe,z.set(he[0]+Y*Math.cos(Pe),me.position[1],he[2]-Y*Math.sin(Pe)),bt(`Prop_Front_Door`)));let c=n.patioDoorOpen?xe:be;Fe!==c&&(Fe=yo(Fe,c,5.8,e,a),H&&(H.position.x=ye+Fe,B.set(Se+Fe,ve.position[1],ve.position[2]),bt(`Prop_Patio_Door`)));let l=vo(n.mainLightDimmer)*Ce;Ie!==l&&(Ie=yo(Ie,l,11,e,a),re&&(re.rotation.x=we+Ie,bt(`Prop_Main_Dimmer`)));let u=vo(n.loftBlindsOpen),d=Ze.length,f=!1;for(let t=0;t<d;t+=1){let n=Ze[t];if(n.openProgress===u)continue;f=!0;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=yo(n.openProgress,u,r,e,a),n.node.rotation.x=L.lerp(Te,io,n.openProgress),n.node.position.y=n.baseY*(1-ro*n.openProgress)}f&&bt(`Prop_Loft_Blinds`),n.vinylPlaying||n.audioEnabled?(Le!==oo&&(Le=yo(Le,oo,5.4,e,a),ce&&(ce.rotation.y=Le,bt(`Prop_Vinyl_Player`))),Re=yo(Re,ce===null||Le<so?a?1:Oe:0,3.8,e,a)):(Re>0&&(Re=yo(Re,0,5.2,e,a),Re<.015&&(Re=0)),(W===null||Re<=co)&&Le!==ao&&(Le=yo(Le,ao,5,e,a),ce&&(ce.rotation.y=Le,bt(`Prop_Vinyl_Player`)))),W&&Re>1e-4&&(W.rotation.y=(W.rotation.y-Re*e)%(Math.PI*2));let p=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?X:Ee;if(ze!==p&&(ze=yo(ze,p,8.5,e,a),oe&&(oe.rotation.x=De+ze,bt(`Prop_Pill_Box`))),G){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;G.rotation.y=(G.rotation.y+s*e)%(Math.PI*2)}if(Ye(r.clockSmoothSweep??!0,a),U){let n=r.atriumPendantOn;if(n!==void 0&&n!==Be&&(Be=n,Ke()),a)He=0,Ue=0,We=0,Ge=0,U.rotation.z=Ae,U.rotation.x=ke;else{if(Math.abs(He)>1e-5||Math.abs(Ue)>1e-5||Math.abs(We)>1e-5||Math.abs(Ge)>1e-5){let t=-11*He-uo*Ue,n=-11*We-uo*Ge;Ue+=t*e,Ge+=n*e,He=Math.max(-.022,Math.min(lo,He+Ue*e)),We=Math.max(-.022,Math.min(lo,We+Ge*e)),Math.abs(He)<1e-5&&Math.abs(Ue)<1e-5&&(He=0,Ue=0),Math.abs(We)<1e-5&&Math.abs(Ge)<1e-5&&(We=0,Ge=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);U.rotation.z=Ae+n+He,U.rotation.x=ke+r+We}}let m=pe.length;if(m>0){if(a)for(let e=0;e<m;e+=1){let t=pe[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<m;n+=1){let r=pe[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(o)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,r=Number.isFinite(t)?t:0,a=i.getState(),c=Pa(a);if(mn(n,r),nn(a,c))Pt=!1,s!==null&&qt(null);else if(Pt){let e=performance.now();if(e-Nt>=qa){Pt=!1,Nt=e;let t=c.inspectingProp??null,n=a.viewMode===`interior`,r=Yt(Ft,It,n&&t===null?Xa:1/0,n&&t===null);qt(r)}}fn(a.viewMode,c.inspectingProp??null),pn(n,r,a.reducedMotion),te(n,a.viewMode,a.reducedMotion)},triggerProp:tn,getHoveredProp:()=>s,getNearbyProp:()=>c,dispose:()=>{if(!o){o=!0,t.removeEventListener(`pointerdown`,rn),t.removeEventListener(`pointermove`,an),window.removeEventListener(`pointerup`,on),t.removeEventListener(`dblclick`,sn),window.removeEventListener(`pointercancel`,cn),t.removeEventListener(`pointerleave`,ln),window.removeEventListener(`blur`,un),window.removeEventListener(`keydown`,dn),typeof window<`u`&&window.removeEventListener(`resize`,Tt),Et?.disconnect(),Et=null,F=!1,A.visible=!1,A.parent?.remove(A),O.dispose(),k.dispose(),t.style.cursor=``,s=null,c=null;for(let e=0;e<h.length;e+=1){let t=h[e];t.mesh.material=t.material}h.length=0;for(let e=0;e<m.length;e+=1)m[e].dispose();m.length=0}}}}var Eo=`http://www.w3.org/2000/svg`,Do=768,Oo=16,ko=78,Ao=332,jo=340,Mo=13,No=.35,Po=.25;function Fo(e,t,n=1e-5){let r=e.elements,i=t.elements;for(let e=0;e<16;e+=1)if(Math.abs(r[e]-i[e])>n)return!1;return!0}function Io(e,t,n){return!Number.isFinite(e)||n<t?t:Math.min(n,Math.max(t,e))}function Lo(e){return Math.round(e*2)*.5}function Ro(e,t){let n=Math.max(1,Math.min(2,Math.round(t)));return Math.round(e*n)/n}function zo(e){return(Math.round(e*10)/10).toString()}function Bo(e,t,n){if(n){let r=`area.${e.id}`,i=n(r,t);if(i&&i!==r)return i}return t===`zh`?e.labelZh:e.labelEn}function Vo(e,t,n){let r=t.areas[e.id],i=Bo(e,t.lang,n),a=`${r.tempC.toFixed(1)}°C`,o=`${Math.round(r.humidityPct)}%`;return t.lang===`zh`?`${i}（${e.labelEn}），溫度 ${a}，濕度 ${o}`:`${i}, ${a}, ${o} humidity`}function Ho(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hotspots-root`):null,a=typeof document<`u`?document.getElementById(`tethers-svg`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=new P,c=new Map,l=[],u=[];if(i&&typeof document<`u`){let n=document.createDocumentFragment(),a=e.getState();for(let e of ce){let i=document.createElement(`button`);i.type=`button`,i.className=`hotspot-pin is-hidden`,i.dataset.areaId=e.id,i.setAttribute(`aria-expanded`,`false`),i.setAttribute(`aria-controls`,`telemetry-card-${e.id}`),i.setAttribute(`aria-label`,Vo(e,a,r));let o=document.createElement(`span`);o.className=`hotspot-pin__halo`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`hotspot-pin__dot`,s.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hotspot-pin__label`,d.setAttribute(`aria-hidden`,`true`),d.textContent=Bo(e,a.lang,r),i.append(o,s,d),n.appendChild(i);let f=()=>{t(e.id)};i.addEventListener(`click`,f),u.push({el:i,fn:f});let p={area:e,button:i,labelEl:d,screenX:0,screenY:0,visible:!1,hasProjected:!1,lastAppliedX:NaN,lastAppliedY:NaN,lastHidden:!0,lastOccluded:!1,lastActive:!1};c.set(e.id,p),l.push(p)}i.appendChild(n)}let d=null,f=null,p=null,m=null,h=null;a&&typeof document<`u`&&(d=document.createElementNS(Eo,`g`),d.setAttribute(`data-role`,`active-tether`),d.style.display=`none`,f=document.createElementNS(Eo,`path`),f.setAttribute(`class`,`tether-line tether-line--active`),h=document.createElementNS(Eo,`circle`),h.setAttribute(`class`,`tether-anchor-dot`),h.setAttribute(`r`,`2.2`),p=document.createElementNS(Eo,`circle`),p.setAttribute(`class`,`tether-card-ring`),p.setAttribute(`r`,`6.2`),p.setAttribute(`fill`,`#0a0b0f`),p.setAttribute(`stroke`,`rgba(255,255,255,0.26)`),p.setAttribute(`stroke-width`,`1.2`),m=document.createElementNS(Eo,`circle`),m.setAttribute(`class`,`tether-card-core`),m.setAttribute(`r`,`2.2`),m.setAttribute(`fill`,`#ffffff`),d.append(f,h,p,m),a.appendChild(d));let g=typeof window<`u`?window.innerWidth:1280,_=typeof window<`u`?window.innerHeight:800,v=``,y=``,b=NaN,x=NaN,S=NaN,C=NaN,T=``,E=``,D=``,O=``,k=!1,A=!1,j=new w,M=new w,N=!1,F=0,I=0,ee=null,te=null,L=!0,R=null,ne=null,z=Ao,B=jo,V=null,H=null,re=!1,U=NaN,ie=NaN,ae=!1,W=!1,oe=!1,G={topSafeY:72,bottomSafeY:_-70,minimapLeft:g-180,minimapTop:_-180,minimapActive:!1},se=()=>{re=!0,L=!0},K=()=>{re=!1,L=!0},q=e=>{e&&(e.removeEventListener(`pointerenter`,se),e.removeEventListener(`pointerleave`,K))},le=()=>{if(typeof document>`u`)return;A=!0;let e=56,t=_-Oo,n=document.getElementById(`hud-top`);if(n){let t=n.getBoundingClientRect();t.height>0&&(e=Math.max(e,t.bottom))}let r=document.getElementById(`hud-controls`);if(r){let n=(r.querySelector(`.hud-season-bar`)??r).getBoundingClientRect();n.height>4&&(n.bottom<_*.45?e=Math.max(e,n.bottom):n.top>_*.55&&(t=Math.min(t,Math.floor(n.top-14))))}G.topSafeY=Math.ceil(e+14),G.bottomSafeY=Math.max(G.topSafeY+120,t);let i=document.getElementById(`minimap-root`);if(i){let e=(i.querySelector(`.minimap-box`)??i).getBoundingClientRect();e.width>12&&e.height>12?(G.minimapLeft=e.left-14,G.minimapTop=e.top-14,G.minimapActive=!0):G.minimapActive=!1}else G.minimapActive=!1},ue=()=>{if(!R||!R.isConnected)return;let e=R.offsetWidth,t=R.offsetHeight;e>40&&(z=e),t>40&&(B=t);let n=R.querySelector(`.telemetry-row--temp`);if(n&&n.offsetHeight>10){let e;if(n.offsetParent===R)e=n.offsetTop+n.offsetHeight;else{let t=R.getBoundingClientRect();e=n.getBoundingClientRect().bottom-t.top}V=e>28&&e<B-28?e:null}else V=null},de=null;if(typeof ResizeObserver<`u`&&typeof document<`u`){de=new ResizeObserver(t=>{if(oe)return;let n=!1,r=!1;for(let e of t)if(e.target===R){let t=e.borderBoxSize?.[0],n=t?t.inlineSize:R.offsetWidth,i=t?t.blockSize:R.offsetHeight;n>40&&(z=Math.ceil(n)),i>40&&(B=Math.ceil(i)),ue(),r=!0}else n=!0;n&&le(),(n||r)&&(L=!0,he(e.getState(),g,_))});for(let e of[`hud-top`,`hud-controls`,`minimap-root`]){let t=document.getElementById(e);t&&de.observe(t)}}let fe=e=>{if(!o||!e)return R&&=(q(R),de?.unobserve(R),null),ne=null,H=null,re=!1,ae=!1,U=NaN,ie=NaN,null;if(R&&R.isConnected&&ne===e)return R;let t=o.querySelector(`.telemetry-card`);return(t!==R||ne!==e)&&(R&&(q(R),de?.unobserve(R)),R=t,ne!==e&&(ne=e,H=null,re=!1,ae=!1,U=NaN,ie=NaN),W=!1,R&&(R.addEventListener(`pointerenter`,se),R.addEventListener(`pointerleave`,K),de?.observe(R),A||le(),ue())),R},pe=()=>{d&&k&&(d.style.display=`none`,k=!1)},me=()=>{d&&!k&&(d.style.display=``,k=!0)},he=(e,t,n)=>{let r=e.openCardAreaId,i=fe(r);if(!r||!i){r&&!i&&(L=!0),pe();return}if(t<Do){pe(),W||(i.style.left=``,i.style.top=``,W=!0,ae=!1,U=NaN,ie=NaN);return}W=!1;let o=z,s=B,l=Io(G.topSafeY,64,Math.max(64,n-s-Oo)),u=Io(G.bottomSafeY,l+120,n-Oo),d=Math.max(Oo,t-Oo-o),g=Math.max(l,u-s),_=c.get(r);if(!(_&&_.visible&&e.viewMode!==`interior`)||!_){pe();let e=Lo(Io(24,Oo,d)),t=Lo(Io(l+8,l,g));(e!==U||t!==ie)&&(i.style.left=`${e}px`,i.style.top=`${t}px`,U=e,ie=t,ae=!0);return}let w=_.screenX,k=_.screenY,A=U,j=ie;if(!(re&&ae)){let e=w+ko,n=w-ko-o,r=e+o<=t-Oo,a=n>=Oo,c;c=H===`left`&&a&&w-(n+o)>=20?`left`:H===`right`&&r&&e-w>=20?`right`:w<t*.46?a?`left`:r?`right`:`left`:r?`right`:a?`left`:`right`,H=c;let u=c===`right`?e:n,f=k-s*.44;if(u=Io(u,Oo,d),f=Io(f,l,g),G.minimapActive&&u+o>G.minimapLeft&&f+s>G.minimapTop){let e=G.minimapTop-s;e>=l?f=e:a?(H=`left`,u=Io(n,Oo,d)):u=Io(G.minimapLeft-o,Oo,d)}u=Lo(Io(u,Oo,d)),f=Lo(Io(f,l,g)),(!ae||Math.abs(u-U)>=.5||Math.abs(f-ie)>=.5)&&(A=u,j=f,i.style.left=`${A}px`,i.style.top=`${j}px`,U=A,ie=j,ae=!0)}if(!a||!f||!p||!m||!h)return;let M=`0 0 ${Math.round(t)} ${Math.round(n)}`;M!==v&&(a.setAttribute(`viewBox`,M),v=M);let N,P,F=!0,I=V??s*.44;if(w<=A?(N=A,P=Io(j+I,j+28,j+s-28)):w>=A+o?(N=A+o,P=Io(j+I,j+28,j+s-28)):(F=!1,N=Io(w,A+28,A+o-28),P=k<j+s*.5?j:j+s),F&&Math.abs(P-k)<18){let e=P+22,t=P-22;e<=j+s-28?P=e:t>=j+28&&(P=t)}else if(!F&&Math.abs(N-w)<18){let e=N+22,t=N-22;e<=A+o-28?N=e:t>=A+28&&(N=t)}let ee=N-w,te=P-k,R=Math.hypot(ee,te);if(R<14){pe();return}let ne=w+ee/R*Mo,oe=k+te/R*Mo;if(y!==``&&Math.abs(ne-b)<Po&&Math.abs(oe-x)<Po&&Math.abs(N-S)<Po&&Math.abs(P-C)<Po){me();return}let se,K,q,ce;if(F){let e=Math.min(Math.abs(N-ne)*.52,92),t=N>=ne?1:-1;se=ne+t*e,K=oe,q=N-t*e,ce=P}else{let e=Math.min(Math.abs(P-oe)*.52,72),t=P>=oe?1:-1;se=ne,K=oe+t*e,q=N,ce=P-t*e}let le=zo(ne),ue=zo(oe),de=zo(N),he=zo(P),ge=`M ${le} ${ue} C ${zo(se)} ${zo(K)}, ${zo(q)} ${zo(ce)}, ${de} ${he}`;b=ne,x=oe,S=N,C=P,ge!==y&&(f.setAttribute(`d`,ge),y=ge,le!==T&&(h.setAttribute(`cx`,le),T=le),ue!==E&&(h.setAttribute(`cy`,ue),E=ue),de!==D&&(p.setAttribute(`cx`,de),m.setAttribute(`cx`,de),D=de),he!==O&&(p.setAttribute(`cy`,he),m.setAttribute(`cy`,he),O=he)),me()},ge=null,J=null,_e=t=>{let n=t.lang!==ge,i=t.openCardAreaId!==J,a=t.viewMode===`interior`;for(let e of c.values()){let o=t.openCardAreaId===e.area.id;o!==e.lastActive&&(e.button.classList.toggle(`is-active`,o),e.button.setAttribute(`aria-expanded`,o?`true`:`false`),e.lastActive=o),n&&(e.labelEl.textContent=Bo(e.area,t.lang,r)),(n||i)&&e.button.setAttribute(`aria-label`,Vo(e.area,t,r)),a&&!e.lastHidden&&(e.visible=!1,e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),e.lastHidden=!0)}ge=t.lang,J=t.openCardAreaId,(i||a)&&(L=!0,queueMicrotask(()=>{oe||he(e.getState(),g,_)}))},Y=()=>{typeof window>`u`||oe||(g=window.innerWidth,_=window.innerHeight,L=!0,le(),ue(),he(e.getState(),g,_))};typeof window<`u`&&(window.addEventListener(`resize`,Y,{passive:!0}),le());let ve=e.subscribe(_e);return _e(e.getState()),{update:(t,n,r)=>{if(oe||n<=0||r<=0)return;let i=e.getState();if(N&&!L&&n===F&&r===I&&i.viewMode===ee&&i.openCardAreaId===te&&Fo(t.matrixWorldInverse,j)&&Fo(t.projectionMatrix,M))return;(n!==g||r!==_)&&(g=n,_=r,le()),j.copy(t.matrixWorldInverse),M.copy(t.projectionMatrix),N=!0,F=n,I=r,ee=i.viewMode,te=i.openCardAreaId,L=!1;let a=i.viewMode===`interior`,o=i.viewMode===`cutaway`,c=typeof window<`u`&&window.devicePixelRatio||1;for(let e=0;e<l.length;e+=1){let u=l[e];if(a){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let d=o?u.area.cutawayAnchor:u.area.hotspotAnchor;if(s.set(d[0],d[1],d[2]).project(t),s.z>1||s.z<-1){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let f=(s.x*.5+.5)*n,p=(-s.y*.5+.5)*r;if(!(f>=-44&&f<=n+44&&p>=-44&&p<=r+44)){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let m,h;if(!u.hasProjected)m=Lo(f),h=Lo(p);else{let e=Math.hypot(f-u.lastAppliedX,p-u.lastAppliedY);e<No?(m=u.lastAppliedX,h=u.lastAppliedY):e<2.5?(m=Ro(f,c),h=Ro(p,c)):(m=Lo(f),h=Lo(p))}let g=!Number.isFinite(u.lastAppliedX)||Math.abs(m-u.lastAppliedX)>=Po||Math.abs(h-u.lastAppliedY)>=Po;g||(m=u.lastAppliedX,h=u.lastAppliedY),u.screenX=m,u.screenY=h,u.visible=!0,u.hasProjected=!0,g&&(u.button.style.transform=`translate3d(${m}px, ${h}px, 0)`,u.lastAppliedX=m,u.lastAppliedY=h),u.lastHidden&&=(u.button.classList.remove(`is-hidden`),u.button.tabIndex=0,u.button.setAttribute(`aria-hidden`,`false`),!1);let _=i.openCardAreaId!==u.area.id&&h<G.topSafeY-18;_!==u.lastOccluded&&(u.button.classList.toggle(`is-occluded`,_),u.lastOccluded=_)}he(i,n,r)},getAnchorScreenPos:e=>{let t=c.get(e);return t?{x:t.screenX,y:t.screenY,visible:t.visible}:null},dispose:()=>{if(!oe){oe=!0,ve(),typeof window<`u`&&window.removeEventListener(`resize`,Y),de?.disconnect(),de=null,q(R),R=null;for(let{el:e,fn:t}of u)e.removeEventListener(`click`,t),e.remove();u.length=0,l.length=0,c.clear(),d&&(d.remove(),d=null,f=null,p=null,m=null,h=null)}}}}var Uo={"app.title":{zh:`Nordic Cabin · /home`,en:`Nordic Cabin · /home`},"app.subtitle":{zh:`四季互動北歐木屋`,en:`4-Season Interactive Sanctuary`},"preloader.ariaLabel":{zh:`正在載入 3D 北歐木屋場景`,en:`Loading 3D cabin diorama`},"preloader.preparing":{zh:`正在準備四季北歐木屋…`,en:`Preparing 4-season Nordic cabin…`},"preloader.loadingModel":{zh:`正在載入 3D 木屋模型與光影貼圖…`,en:`Loading 3D cabin & lightmaps…`},"preloader.compilingShaders":{zh:`正在編譯四季材質與著色器…`,en:`Compiling seasonal shaders…`},"preloader.ready":{zh:`已就緒，正在進入木屋空間…`,en:`Ready — entering cabin sanctuary…`},"fallback.webglUnavailable":{zh:`此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。`,en:`3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.`},"fallback.webglContextLost":{zh:`3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。`,en:`3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.`},"fallback.webglRestored":{zh:`3D 畫面已恢復正常`,en:`3D graphics context restored`},"skipLinks.ariaLabel":{zh:`快速連結與跳至 3D 導覽`,en:`Quick Links and Skip 3D`},"skipLinks.title":{zh:`快速連結`,en:`Quick Links`},"skipLinks.skipTo3d":{zh:`跳至 3D 木屋`,en:`Skip to 3D Cabin`},"skipLinks.chillpark":{zh:`ChillPark`,en:`ChillPark`},"skipLinks.onetake":{zh:`1TakePass`,en:`1TakePass`},"skipLinks.workout":{zh:`Workout`,en:`Workout`},"skipLinks.pillsreminder":{zh:`PillsReminder`,en:`PillsReminder`},"skipLinks.support":{zh:`支援`,en:`Support`},"hud.canvasAria":{zh:`互動四季現代北歐木屋 3D 場景`,en:`Interactive 4-Season Modern Nordic Cabin`},"hud.viewMode.isometric":{zh:`微縮全景`,en:`Diorama`},"hud.viewMode.cutaway":{zh:`屋頂剖面`,en:`Cutaway`},"hud.viewMode.interior":{zh:`走入木屋`,en:`Enter Cabin`},"hud.viewMode.tooltip":{zh:`切換視角模式 (V)`,en:`Cycle View Mode (V)`},"hud.time.day":{zh:`日間`,en:`Day`},"hud.time.night":{zh:`夜間`,en:`Night`},"hud.time.toggle":{zh:`切換日夜光影`,en:`Toggle Day / Night`},"hud.audio.on":{zh:`四季音效：開`,en:`Soundscape: On`},"hud.audio.off":{zh:`四季音效：關`,en:`Soundscape: Off`},"hud.audio.toggle":{zh:`切換四季音效`,en:`Toggle Cabin Soundscape`},"hud.audio.tooltip":{zh:`切換四季音效 (M)`,en:`Toggle Cabin Soundscape (M)`},"hud.lang.button":{zh:`EN`,en:`繁中`},"hud.lang.switch":{zh:`中 / EN`,en:`中 / EN`},"hud.lang.tooltip":{zh:`切換語言：繁體中文 / English`,en:`Switch Language: English / 繁體中文`},"hud.qualityEco":{zh:`流暢`,en:`Eco`},"hud.qualityUltra":{zh:`精細`,en:`Ultra`},"hud.qualityAria":{zh:`切換畫質模式（流暢／精細）`,en:`Toggle graphics quality (Eco / Ultra)`},"hud.drawer.open":{zh:`季節與房間`,en:`Seasons & Rooms`},"hud.drawer.close":{zh:`收起面板`,en:`Close Panel`},"hud.weather.liveHk":{zh:`香港即時天氣`,en:`Live HK Weather`},"hud.weather.sync":{zh:`同步香港即時天氣`,en:`Sync Live HK Weather`},"hud.weather.fallback":{zh:`微氣候模擬`,en:`Ambient Preset`},"season.spring":{zh:`春`,en:`Spring`},"season.summer":{zh:`夏`,en:`Summer`},"season.autumn":{zh:`秋`,en:`Autumn`},"season.winter":{zh:`冬`,en:`Winter`},"season.springFull":{zh:`春 · 櫻花微雨`,en:`Spring · Cherry Blossom`},"season.summerFull":{zh:`夏 · 螢火夏夜`,en:`Summer · Firefly Night`},"season.autumnFull":{zh:`秋 · 楓葉暖爐`,en:`Autumn · Maple Hearth`},"season.winterFull":{zh:`冬 · 雪夜微光`,en:`Winter · Nordic Snow`},"season.sliderLabel":{zh:`季節過渡`,en:`Season Morph`},"season.sliderAria":{zh:`連續四季過渡滑桿`,en:`Continuous 4-Season Morph Slider`},"area.exterior":{zh:`室外全景`,en:`Exterior`},"area.living":{zh:`客廳壁爐`,en:`Living & Hearth`},"area.study":{zh:`書房工作站`,en:`Study & Workbench`},"area.loft":{zh:`閣樓睡房`,en:`Loft Bedroom`},"area.wellness":{zh:`訓練角落`,en:`Wellness Corner`},"area.deck":{zh:`戶外露台庭園`,en:`Deck & Garden`},"area.enterRoom":{zh:`進入此區`,en:`Enter Room`},"area.enter.living":{zh:`進入客廳`,en:`Enter Living Room`},"area.enter.study":{zh:`進入書房`,en:`Enter Study`},"area.enter.loft":{zh:`前往閣樓`,en:`Go to Loft`},"area.enter.wellness":{zh:`進入訓練角落`,en:`Enter Wellness Corner`},"area.enter.deck":{zh:`步出露台`,en:`Step onto Deck`},"area.closeCard":{zh:`關閉資訊卡`,en:`Close telemetry card`},"telemetry.temperature":{zh:`Temperature`,en:`Temperature`},"telemetry.humidity":{zh:`Humidity`,en:`Humidity`},"telemetry.optimalTempRange":{zh:`Optimally: 20–24 °C`,en:`Optimally: 20–24 °C`},"telemetry.optimalHumidityRange":{zh:`Optimally: 40–60 %`,en:`Optimally: 40–60 %`},"telemetry.optimalPrefix":{zh:`Optimally:`,en:`Optimally:`},"controls.dimmer":{zh:`室內暖光亮度`,en:`Warm Light Dimmer`},"controls.blinds":{zh:`百葉窗開合度`,en:`Cedar Blinds`},"controls.wasd":{zh:`移動`,en:`Move`},"controls.drag":{zh:`拖曳環視`,en:`Drag Look`},"controls.interact":{zh:`互動`,en:`Interact`},"controls.tap":{zh:`點按互動`,en:`Tap`},"controls.escape":{zh:`返回全景`,en:`Overview`},"controls.wasdSummary":{zh:`WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · T 巡遊 · M 音效 · Esc 返回`,en:`WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · T Tour · M Audio · Esc Exit`},"delight.cinemaTour":{zh:`四季巡遊`,en:`Cinema Tour`},"delight.stopTour":{zh:`停止巡遊`,en:`Stop Tour`},"delight.cinemaTourTooltip":{zh:`啟動四季建築巡遊 (T)`,en:`Start 4-Season Cinema Tour (T)`},"delight.stopTourTooltip":{zh:`停止四季巡遊 (T / Esc)`,en:`Stop Cinema Tour (T / Esc)`},"delight.postcard":{zh:`明信片`,en:`Postcard`},"delight.postcardTooltip":{zh:`擷取純淨 3D 明信片 PNG`,en:`Capture clean 3D postcard PNG`},"delight.postcardSaved":{zh:`已儲存明信片 PNG`,en:`Postcard PNG saved`},"delight.discovered":{zh:`已探索互動`,en:`Discovered`},"delight.discoveryHint":{zh:`點擊任何項目即可近距檢視`,en:`Select any prop to inspect up close`},"delight.inspect":{zh:`近距檢視`,en:`Inspect`},"delight.return":{zh:`返回`,en:`Return`},"hearth.stage.0":{zh:`熄滅`,en:`Off`},"hearth.stage.1":{zh:`微炭`,en:`Embers`},"hearth.stage.2":{zh:`旺火`,en:`Roaring`},"vinyl.mood.hearth":{zh:`壁爐柴火`,en:`Hearth`},"vinyl.mood.rain":{zh:`北歐細雨`,en:`Nordic Rain`},"vinyl.mood.lofi":{zh:`深夜 Lo-Fi`,en:`Midnight Lo-Fi`},"espresso.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"espresso.brewing":{zh:`沖煮中...`,en:`Brewing...`},"espresso.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"mirror.mode.0":{zh:`關閉`,en:`Off`},"mirror.mode.1":{zh:`暖光 3000K`,en:`Warm 3000K`},"mirror.mode.2":{zh:`日光 5200K`,en:`Daylight 5200K`},"clock.mode.sweep":{zh:`滑順掃秒`,en:`Smooth Sweep`},"clock.mode.tick":{zh:`機械跳秒`,en:`Quartz Tick`},"minimap.title":{zh:`木屋平面圖`,en:`Floorplan`},"minimap.levelGf":{zh:`GF 地面層`,en:`GF`},"minimap.levelL2":{zh:`L2 閣樓`,en:`L2`},"minimap.toggleLevel":{zh:`切換樓層視圖 (GF / L2)`,en:`Switch Floor Level (GF / L2)`},"mobile.tapToInteract":{zh:`輕點互動`,en:`Tap to interact`},"mobile.interiorHint":{zh:`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,en:`Left stick to move · Drag to look · Tap objects`},"mobile.swipeDismiss":{zh:`向下滑動關閉`,en:`Swipe down to close`},"mobile.joystickAria":{zh:`移動方向搖桿`,en:`Movement joystick`},"mobile.modeShortIso":{zh:`全景`,en:`Iso`},"mobile.modeShortCutaway":{zh:`剖面`,en:`Cut`},"mobile.modeShortInterior":{zh:`入屋`,en:`Walk`},"prop.frontDoor.name":{zh:`正門玄關木門`,en:`Front Entry Door`},"prop.frontDoor.open":{zh:`打開正門`,en:`Open Front Door`},"prop.frontDoor.close":{zh:`關上正門`,en:`Close Front Door`},"prop.patioDoor.name":{zh:`露台落地玻璃趟門`,en:`Sliding Patio Door`},"prop.patioDoor.open":{zh:`拉開露台趟門`,en:`Slide Patio Door Open`},"prop.patioDoor.close":{zh:`關上露台趟門`,en:`Close Patio Door`},"prop.fireplace.name":{zh:`玄武岩壁爐`,en:`Basalt Hearth Fireplace`},"prop.fireplace.ignite":{zh:`點燃壁爐`,en:`Ignite Fireplace`},"prop.fireplace.extinguish":{zh:`熄滅壁爐`,en:`Extinguish Fireplace`},"prop.mainDimmer.name":{zh:`主燈調光掣`,en:`Main Lighting Dimmer`},"prop.mainDimmer.cycle":{zh:`切換室內暖光亮度`,en:`Cycle Warm Lighting Mood`},"prop.mainDimmer.brighten":{zh:`調亮室內暖光`,en:`Brighten Warm Lights`},"prop.vinylPlayer.name":{zh:`黑膠唱盤音效`,en:`Vinyl Soundscape Turntable`},"prop.vinylPlayer.toggle":{zh:`切換四季音效`,en:`Toggle Seasonal Soundscape`},"prop.vinylPlayer.play":{zh:`切換四季音效`,en:`Play Seasonal Soundscape`},"prop.vinylPlayer.pause":{zh:`暫停四季音效`,en:`Pause Seasonal Soundscape`},"prop.studyPc.name":{zh:`雙螢幕工作站`,en:`Dual-Monitor Workstation`},"prop.studyPc.open":{zh:`打開書房工作站`,en:`Open Study Workstation`},"prop.deskLamp.name":{zh:`建築師書檯燈`,en:`Architect Task Lamp`},"prop.deskLamp.on":{zh:`開啟書檯燈`,en:`Turn On Desk Lamp`},"prop.deskLamp.off":{zh:`關掉書檯燈`,en:`Turn Off Desk Lamp`},"prop.loftBlinds.name":{zh:`電動雪松木百葉窗`,en:`Motorized Cedar Blinds`},"prop.loftBlinds.open":{zh:`展開百葉窗`,en:`Open Cedar Blinds`},"prop.loftBlinds.close":{zh:`合上百葉窗`,en:`Close Cedar Blinds`},"prop.bedsideLamp.name":{zh:`暖光球形床頭燈`,en:`Warm Globe Bedside Lamp`},"prop.bedsideLamp.on":{zh:`開啟床頭燈`,en:`Turn On Bedside Lamp`},"prop.bedsideLamp.off":{zh:`關掉床頭燈`,en:`Turn Off Bedside Lamp`},"prop.pillBox.name":{zh:`智能食藥盒`,en:`Smart Pill Organizer`},"prop.pillBox.open":{zh:`打開四日食藥表`,en:`Open PillsReminder`},"prop.pillBox.markTaken":{zh:`標記今日已服藥`,en:`Mark Dose Taken Today`},"prop.pillBox.taken":{zh:`今日已服藥 ✓`,en:`Dose Logged Today ✓`},"prop.dumbbells.name":{zh:`啞鈴訓練架`,en:`Steel Dumbbell Rack`},"prop.dumbbells.open":{zh:`打開健身訓練計時`,en:`Open Workout Timer`},"prop.dumbbells.log":{zh:`紀錄今日訓練`,en:`Log Today’s Workout`},"prop.dumbbells.logged":{zh:`今日已訓練 ✓`,en:`Workout Logged ✓`},"prop.gardenLights.name":{zh:`庭園矮柱燈光`,en:`Garden Bollard Uplights`},"prop.gardenLights.on":{zh:`開啟庭園矮燈`,en:`Turn On Garden Uplights`},"prop.gardenLights.off":{zh:`關掉庭園矮燈`,en:`Turn Off Garden Uplights`},"prop.weatherStation.name":{zh:`戶外氣象站`,en:`Nordic Weather Station`},"prop.weatherStation.inspect":{zh:`查看香港即時天氣`,en:`Inspect Live HK Weather`},"prop.atriumPendant.name":{zh:`中庭麻布吊燈`,en:`Atrium Pendant`},"prop.atriumPendant.on":{zh:`開啟中庭麻布吊燈`,en:`Turn On Atrium Pendant`},"prop.atriumPendant.off":{zh:`關掉中庭麻布吊燈`,en:`Turn Off Atrium Pendant`},"prop.espressoBar.name":{zh:`特濃咖啡吧`,en:`Espresso Bar`},"prop.espressoBar.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"prop.espressoBar.brewing":{zh:`沖煮中...`,en:`Brewing...`},"prop.espressoBar.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"prop.wallClock.name":{zh:`香港掛鐘`,en:`HK Wall Clock`},"prop.wallClock.toTick":{zh:`切換為機械跳秒`,en:`Switch to Quartz Tick`},"prop.wallClock.toSweep":{zh:`切換為滑順掃秒`,en:`Switch to Smooth Sweep`},"prop.terraceTub.name":{zh:`檜木溫泉湯池`,en:`Hinoki Soaking Tub`},"prop.terraceTub.on":{zh:`開啟檜木溫泉湯池`,en:`Warm Hinoki Soaking Tub`},"prop.terraceTub.off":{zh:`關閉檜木溫泉湯池`,en:`Pause Hinoki Soaking Tub`},"prop.wellnessMirror.name":{zh:`背光感應鏡`,en:`Backlit Halo Mirror`},"prop.wellnessMirror.cycle":{zh:`切換背光感應鏡光色`,en:`Cycle Mirror Halo Light`},"prop.stringLights.name":{zh:`露台愛迪生燈串`,en:`Edison String Lights`},"prop.stringLights.on":{zh:`點亮露台愛迪生燈串`,en:`Turn On Edison String Lights`},"prop.stringLights.off":{zh:`關掉露台愛迪生燈串`,en:`Turn Off Edison String Lights`},"portal.eyebrow":{zh:`CHILLPARK 生態傳送門`,en:`CHILLPARK ECOSYSTEM PORTAL`},"portal.close":{zh:`關閉視窗`,en:`Close dialog`},"portal.backToCabin":{zh:`返回木屋`,en:`Back to Cabin`},"portal.launchApp":{zh:`立即前往`,en:`Launch App`},"portal.study.title":{zh:`打開書房工作站`,en:`Study Dual-Screen Workstation`},"portal.study.desc":{zh:`從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。`,en:`Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.`},"portal.chillpark.name":{zh:`ChillPark`,en:`ChillPark`},"portal.chillpark.desc":{zh:`香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。`,en:`Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.`},"portal.onetake.name":{zh:`1TakePass`,en:`1TakePass`},"portal.onetake.desc":{zh:`香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。`,en:`Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.`},"portal.pills.title":{zh:`閣樓智能食藥盒`,en:`Loft Smart Pill Organizer`},"portal.pills.name":{zh:`PillsReminder · 四日食藥表`,en:`PillsReminder`},"portal.pills.desc":{zh:`即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。`,en:`Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.`},"portal.workout.title":{zh:`訓練角落啞鈴架`,en:`Wellness Dumbbell Rack`},"portal.workout.name":{zh:`Workout · 60 分鐘訓練計時器`,en:`Workout Timer`},"portal.workout.desc":{zh:`紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。`,en:`Log today’s training session or launch the 60-minute Workout interval training timer.`}};function Q(e,t){let n=Uo[e];return n?n[t]??n.en:String(e)}function Wo(e,t){switch(e){case 0:return Q(`hearth.stage.0`,t);case 1:return Q(`hearth.stage.1`,t);case 2:return Q(`hearth.stage.2`,t)}}function Go(e,t){switch(e){case`hearth`:return Q(`vinyl.mood.hearth`,t);case`rain`:return Q(`vinyl.mood.rain`,t);case`lofi`:return Q(`vinyl.mood.lofi`,t)}}function Ko(e,t){switch(e){case 0:return Q(`mirror.mode.0`,t);case 1:return Q(`mirror.mode.1`,t);case 2:return Q(`mirror.mode.2`,t)}}function qo(e,t){return Q(e?`clock.mode.sweep`:`clock.mode.tick`,t)}function Jo(e,t,n){let r=t;switch(e){case`Prop_Front_Door`:return Q(t.frontDoorOpen?`prop.frontDoor.close`:`prop.frontDoor.open`,n);case`Prop_Patio_Door`:return Q(t.patioDoorOpen?`prop.patioDoor.close`:`prop.patioDoor.open`,n);case`Prop_Fireplace`:{let e=r.hearthStage??(t.fireplaceOn??!0?2:0);return e===0?Q(`prop.fireplace.ignite`,n):e===1?`${Q(`prop.fireplace.name`,n)} · ${Q(`hearth.stage.1`,n)}`:Q(`prop.fireplace.extinguish`,n)}case`Prop_Main_Dimmer`:return Q((t.mainLightDimmer??.88)<=.1?`prop.mainDimmer.brighten`:`prop.mainDimmer.cycle`,n);case`Prop_Vinyl_Player`:return Q(t.vinylPlaying||t.audioEnabled?`prop.vinylPlayer.pause`:`prop.vinylPlayer.toggle`,n);case`Prop_Study_PC`:return Q(`prop.studyPc.open`,n);case`Prop_Desk_Lamp`:return Q(t.deskLampOn??!0?`prop.deskLamp.off`:`prop.deskLamp.on`,n);case`Prop_Loft_Blinds`:return Q((t.loftBlindsOpen??.78)>.2?`prop.loftBlinds.close`:`prop.loftBlinds.open`,n);case`Prop_Bedside_Lamp`:return Q(t.bedsideLampOn??!0?`prop.bedsideLamp.off`:`prop.bedsideLamp.on`,n);case`Prop_Pill_Box`:return Q(`prop.pillBox.open`,n);case`Prop_Dumbbells`:return Q(`prop.dumbbells.open`,n);case`Prop_Garden_Lights`:return Q(t.gardenLightsOn??!0?`prop.gardenLights.off`:`prop.gardenLights.on`,n);case`Prop_Weather_Station`:return Q(`prop.weatherStation.inspect`,n);case`Prop_Atrium_Pendant`:return Q(r.atriumPendantOn??!0?`prop.atriumPendant.off`:`prop.atriumPendant.on`,n);case`Prop_Espresso_Bar`:return r.espressoBrewing?Q(`prop.espressoBar.brewing`,n):r.espressoCupReady?Q(`prop.espressoBar.ready`,n):Q(`prop.espressoBar.brew`,n);case`Prop_Wall_Clock`:return Q(r.clockSmoothSweep??!0?`prop.wallClock.toTick`:`prop.wallClock.toSweep`,n);case`Prop_Terrace_Tub`:return Q(r.terraceTubOn??!0?`prop.terraceTub.off`:`prop.terraceTub.on`,n);case`Prop_Wellness_Mirror`:{let e=r.wellnessMirrorMode??1;return`${Q(`prop.wellnessMirror.name`,n)} · ${Ko(e,n)}`}case`Prop_String_Lights`:return Q(r.stringLightsOn??!0?`prop.stringLights.off`:`prop.stringLights.on`,n);default:return String(e)}}function Yo(e,t){switch(e){case`Prop_Front_Door`:return Q(`prop.frontDoor.name`,t);case`Prop_Patio_Door`:return Q(`prop.patioDoor.name`,t);case`Prop_Fireplace`:return Q(`prop.fireplace.name`,t);case`Prop_Main_Dimmer`:return Q(`prop.mainDimmer.name`,t);case`Prop_Vinyl_Player`:return Q(`prop.vinylPlayer.name`,t);case`Prop_Study_PC`:return Q(`prop.studyPc.name`,t);case`Prop_Desk_Lamp`:return Q(`prop.deskLamp.name`,t);case`Prop_Loft_Blinds`:return Q(`prop.loftBlinds.name`,t);case`Prop_Bedside_Lamp`:return Q(`prop.bedsideLamp.name`,t);case`Prop_Pill_Box`:return Q(`prop.pillBox.name`,t);case`Prop_Dumbbells`:return Q(`prop.dumbbells.name`,t);case`Prop_Garden_Lights`:return Q(`prop.gardenLights.name`,t);case`Prop_Weather_Station`:return Q(`prop.weatherStation.name`,t);case`Prop_Atrium_Pendant`:return Q(`prop.atriumPendant.name`,t);case`Prop_Espresso_Bar`:return Q(`prop.espressoBar.name`,t);case`Prop_Wall_Clock`:return Q(`prop.wallClock.name`,t);case`Prop_Terrace_Tub`:return Q(`prop.terraceTub.name`,t);case`Prop_Wellness_Mirror`:return Q(`prop.wellnessMirror.name`,t);case`Prop_String_Lights`:return Q(`prop.stringLights.name`,t);default:return String(e)}}var Xo=14,Zo=8,Qo=34,$o=q.length,es=[0,1,2],ts=[`hearth`,`rain`,`lofi`],ns=[0,1,2],rs=[`living`,`study`,`loft`,`wellness`,`deck`],is=[`isometric`,`cutaway`,`interior`],as={living:q.filter(e=>e.areaId===`living`).map(e=>e.nodeName),study:q.filter(e=>e.areaId===`study`).map(e=>e.nodeName),loft:q.filter(e=>e.areaId===`loft`).map(e=>e.nodeName),wellness:q.filter(e=>e.areaId===`wellness`).map(e=>e.nodeName),deck:q.filter(e=>e.areaId===`deck`).map(e=>e.nodeName)},os={chillpark:{descEn:`Return to the ChillPark indie app studio hub & showcase.`,descZh:`返回 ChillPark 獨立應用工作室主頁與作品總覽。`,badgeEn:`Studio Hub · /`,badgeZh:`主頁入口 · /`},onetake:{descEn:`Hong Kong Part A driving written test trainer with 300 past-paper questions.`,descZh:`香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。`,badgeEn:`HK Driving · /1takepass/`,badgeZh:`學車筆試 · /1takepass/`},pillsreminder:{descEn:`Daily medication log & gentle reminder schedule synced to your routine.`,descZh:`每日服藥打卡與提醒清單，養成安心規律作息。`,badgeEn:`Health Log · /pillsreminder/`,badgeZh:`食藥提醒 · /pillsreminder/`},workout:{descEn:`Focused strength & conditioning session tracker for daily training.`,descZh:`簡潔專注的重量與體能訓練紀錄，追蹤每次進步。`,badgeEn:`Training · /workout/`,badgeZh:`健身紀錄 · /workout/`}};function ss(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function cs(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.vinylMood,a=i===`hearth`||i===`rain`||i===`lofi`?i:`hearth`,o=t.wellnessMirrorMode,s=o===0||o===1||o===2?o:1;return{hearthStage:r,vinylMood:a,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoBrewProgress:ss(t.espressoBrewProgress??0,0,1),espressoCupReady:!!t.espressoCupReady,clockSmoothSweep:t.clockSmoothSweep??!0,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:s,stringLightsOn:t.stringLightsOn??!0,inspectingProp:t.inspectingProp??null,cinemaTourActive:!!t.cinemaTourActive,discoveredProps:Array.isArray(t.discoveredProps)?t.discoveredProps:[]}}function ls(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(pointer: coarse)`).matches}catch{return!1}}function us(){return typeof window<`u`&&window.innerWidth<768}var ds=null,fs=null,ps=null;try{ds=new Intl.DateTimeFormat(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`,timeZone:`Asia/Hong_Kong`}),fs=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`}),ps=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`})}catch{ds=null,fs=null,ps=null}function ms(e){if(ds)try{let t=ds.formatToParts(e),n=t.find(e=>e.type===`day`)?.value??``,r=t.find(e=>e.type===`month`)?.value??``,i=t.find(e=>e.type===`year`)?.value??``;if(n&&r&&i)return`${n} ${r} ${i}`}catch{}return`${e.getDate()} ${[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`][e.getMonth()]??`Dec`} ${e.getFullYear()}`}function hs(e,t=!1){let n=t?ps:fs;if(n)try{return n.format(e)}catch{}let r=String(e.getHours()).padStart(2,`0`),i=String(e.getMinutes()).padStart(2,`0`);return t?`${r}:${i}:${String(e.getSeconds()).padStart(2,`0`)}`:`${r}:${i}`}function gs(e,t,n){let[r,i]=t;return e>=r&&e<=i?`happy`:(e<r?r-e:e-i)<=n?`neutral`:`alert`}function _s(e,t,n){let r=ss((e-t)/(n-t),0,1);return ss(Math.round(r*Xo),1,Xo)}function vs(e){switch(e){case`clear-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;case`clear-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`;case`partly-cloudy-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>`;case`partly-cloudy-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>`;case`cloudy`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>`;case`fog`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>`;case`drizzle`:case`rain`:case`showers`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>`;case`sleet`:case`snow`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>`;case`thunderstorm`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>`}}var ys=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>`,bs=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>`,xs=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>`;function Ss(e){return e===`happy`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>`:e===`neutral`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>`}var Cs=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,ws=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`,Ts=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>`,Es=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,Ds=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`,Os=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,ks=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,As=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,js=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>`,Ms=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>`,Ns=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>`,Ps=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>`,Fs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v5.5"/><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0H5.5Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 5 0"/></svg>`,Is=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 6.5c0-1 .8-1.4.8-2.5M12.5 6.5c0-1 .8-1.4.8-2.5"/></svg>`,Ls=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,Rs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="m9.5 9.5 5-3M9.5 14l4.5-2.7"/></svg>`,zs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8H8.8A4.8 4.8 0 0 1 4 14.7v-2.2Z"/><path d="M8.5 8.5c0-1.1.9-1.5.9-2.8M12 8.5c0-1.1.9-1.5.9-2.8M15.5 8.5c0-1.1.9-1.5.9-2.8"/></svg>`,Bs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 4.2 13.5 4.2 18 0"/><circle cx="7" cy="11.5" r="1.5"/><circle cx="12" cy="13.2" r="1.5"/><circle cx="17" cy="11.5" r="1.5"/></svg>`,Vs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,Hs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,Us=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>`,Ws=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>`,Gs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>`,Ks=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>`,qs=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10.2,8.6 16,12 10.2,15.4" fill="currentColor" stroke="none"/></svg>`,Js=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,Ys=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.4"/></svg>`,Xs=`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,Zs=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5h6.8L10 22l9.5-11.5h-6.8L13 2Z"/></svg>`,Qs=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/></svg>`;function $s(e,t,n,r,i){if(e){let r=e(t,n);if(r&&r!==t)return r}return n===`zh`?r:i}function ec(e,t,n){switch(e){case`spring`:return $s(n,`season.spring`,t,`春`,`Spring`);case`summer`:return $s(n,`season.summer`,t,`夏`,`Summer`);case`autumn`:return $s(n,`season.autumn`,t,`秋`,`Autumn`);case`winter`:return $s(n,`season.winter`,t,`冬`,`Winter`)}}function tc(e,t,n){switch(e){case`isometric`:return $s(n,`hud.viewMode.isometric`,t,`微縮全景`,`Diorama`);case`cutaway`:return $s(n,`hud.viewMode.cutaway`,t,`屋頂剖面`,`Cutaway`);case`interior`:return $s(n,`hud.viewMode.interior`,t,`走入木屋`,`Enter Cabin`)}}function nc(e,t,n){switch(e){case`exterior`:return $s(n,`area.exterior`,t,`室外全景`,`Exterior`);case`living`:return $s(n,`area.living`,t,`客廳壁爐`,`Living & Hearth`);case`study`:return $s(n,`area.study`,t,`書房工作站`,`Study & Workbench`);case`loft`:return $s(n,`area.loft`,t,`閣樓睡房`,`Loft Bedroom`);case`wellness`:return $s(n,`area.wellness`,t,`訓練角落`,`Wellness Corner`);case`deck`:return $s(n,`area.deck`,t,`戶外露台庭園`,`Deck & Garden`)}}function rc(e,t,n){let r=nc(e,t,n);return t===`zh`?e===`deck`?`露台`:r.slice(0,2):r.split(/[&\s]+/)[0]||r}function ic(e,t){let n=cs(t);if(e===`Prop_Main_Dimmer`){let e=Math.round(t.mainLightDimmer*100);return t.lang===`zh`?`切換暖光亮度（${e}%）`:`Cycle Main Dimmer (${e}%)`}return Jo(e,{...t,hearthStage:n.hearthStage,atriumPendantOn:n.atriumPendantOn,espressoBrewing:n.espressoBrewing,espressoCupReady:n.espressoCupReady,clockSmoothSweep:n.clockSmoothSweep,terraceTubOn:n.terraceTubOn,wellnessMirrorMode:n.wellnessMirrorMode,stringLightsOn:n.stringLightsOn},t.lang)}function ac(e){let t=null,n=!1,r=0,i=0,a=0,o=0,s=0,c=0,l=!1,u=null,d=0,f=!1,p=()=>{u!==null&&typeof window<`u`&&(window.clearTimeout(u),u=null)},m=()=>{f&&typeof window<`u`&&(f=!1,window.removeEventListener(`pointermove`,g),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y))},h=()=>{p(),e.sheetEl.classList.remove(`is-sheet-dragging`),e.sheetEl.style.transform=``,e.sheetEl.style.transition=``,e.onDragProgress?.(null)},g=u=>{if(t===null||u.pointerId!==t)return;if(!e.isEnabled()){t=null,m(),l&&(l=!1,h());return}let d=u.clientX-r,f=u.clientY-i;if(!l){if(!n&&f<-4||!n&&e.scrollEl.scrollTop>1){t=null,m();return}if(f<(n?3:8))return;if(!n&&f<=Math.abs(d)*1.1){Math.abs(d)>10&&(t=null,m());return}if(l=!0,e.sheetEl.classList.add(`is-sheet-dragging`),e.sheetEl.style.transition=``,!n)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}}let p=performance.now(),g=Math.max(1,p-o),_=(u.clientY-a)/g;s=s*.4+_*.6,a=u.clientY,o=p,c=Math.max(0,f),e.sheetEl.style.transform=`translate3d(0, ${Math.round(c)}px, 0)`,e.onDragProgress?.(ss(c/240,0,1))},_=(r,i)=>{if(t===null||r.pointerId!==t)return;let a=l,o=c,f=s;t=null,l=!1,n=!1,m();try{e.sheetEl.hasPointerCapture(r.pointerId)&&e.sheetEl.releasePointerCapture(r.pointerId)}catch{}a&&(d=performance.now()+80,e.sheetEl.classList.remove(`is-sheet-dragging`),!i&&(o>64||o>16&&f>.45)?(h(),e.onDismiss()):(e.onDragProgress?.(null),e.isReducedMotion()?h():(e.sheetEl.style.transition=`transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`,e.sheetEl.style.transform=`translate3d(0, 0, 0)`,p(),typeof window<`u`&&(u=window.setTimeout(()=>{u=null,e.sheetEl.style.transform=``,e.sheetEl.style.transition=``},240)))))},v=e=>_(e,!1),y=e=>_(e,!0),b=u=>{if(!e.isEnabled()||t!==null||u.pointerType===`mouse`&&u.button!==0)return;let d=u.target;if(!d||d.closest(`input, select, textarea`))return;let m=!(!e.handleEl||d!==e.handleEl&&!e.handleEl.contains(d)),h=!(!e.headerEl||d!==e.headerEl&&!e.headerEl.contains(d));if(!(!m&&!h&&e.scrollEl.scrollTop>1)){if(p(),t=u.pointerId,n=m,r=u.clientX,i=u.clientY,a=u.clientY,o=performance.now(),s=0,c=0,l=!1,m)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}typeof window<`u`&&!f&&(f=!0,window.addEventListener(`pointermove`,g,{passive:!0}),window.addEventListener(`pointerup`,v,{passive:!0}),window.addEventListener(`pointercancel`,y,{passive:!0}))}},x=e=>{l&&e.cancelable&&e.preventDefault()},S=e=>{performance.now()<d&&(e.preventDefault(),e.stopPropagation())};return e.sheetEl.addEventListener(`pointerdown`,b),e.sheetEl.addEventListener(`touchmove`,x,{passive:!1}),e.sheetEl.addEventListener(`click`,S,!0),()=>{t=null,l=!1,m(),p(),e.sheetEl.removeEventListener(`pointerdown`,b),e.sheetEl.removeEventListener(`touchmove`,x),e.sheetEl.removeEventListener(`click`,S,!0),h()}}function oc(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hud-top`):null,a=typeof document<`u`?document.getElementById(`hud-controls`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=typeof document<`u`?document.getElementById(`prompt-root`):null,c=typeof document<`u`?document.getElementById(`portal-modal-root`):null,l=typeof document<`u`?document.getElementById(`hud-root`)??document.getElementById(`cabin-main`)??document.body:null,u=!1,d=!1,f=!1,p=!1,m=0,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=-1,E=null,D=-1,O=-1,k=``,A=``,j=``,M=us(),N=ls(),P=null,F=!1,I=()=>{if(u)return;let e=us();e!==M&&(M=e,F&&sr())},ee=e=>{u||e.matches!==N&&(N=e.matches,F&&sr())};if(typeof window<`u`&&(window.addEventListener(`resize`,I,{passive:!0}),typeof window.matchMedia==`function`))try{P=window.matchMedia(`(pointer: coarse)`),P.addEventListener(`change`,ee)}catch{P=null}let te=new WeakMap,L=null,R=null,ne=null,z=null,B=null,V=null,H=null,re=null,U=null,ie=null,ae=null,W=null,oe=null,se=null,K=null,q=null,ce=null,ue=null,de=!1,fe=`zh`,pe=`ultra`,me=`autumn`,he=`night`,ge=`isometric`,J=null,_e=null,Y=!1,ve=null,ye=null,be=null,xe=!1,Se=!1,Ce=!1,we=null,Te=null,Ee=-1,X=-1,De=M,Oe=N,ke=NaN,Ae=NaN,je=``,Me=``,Ne=-1,Pe=-1,Fe=!1,Ie=!1,Le=n=>{un(!1),t.onInspectProp?t.onInspectProp(n):(0,e.setState)({inspectingProp:n})},Re=e=>{t.onSetHearthStage?t.onSetHearthStage(e):t.onSetPropValue(`Prop_Fireplace`,e)},ze=n=>{if(t.onSetVinylMood){t.onSetVinylMood(n);return}let r=e;typeof r.setVinylMood==`function`?r.setVinylMood(n):(0,e.setState)({vinylMood:n})},Be=()=>{if(un(!1),t.onToggleCinemaTour){t.onToggleCinemaTour();return}let n=!cs(e.getState()).cinemaTourActive;(0,e.setState)({cinemaTourActive:n})},Ve=()=>{t.onCapturePostcard?.();let n=e.getState().lang;We($s(r,`delight.postcardSaved`,n,`已儲存明信片 PNG`,`Postcard PNG saved`))},He=null,Ue=null;if(l&&typeof document<`u`){He=document.createElement(`div`),He.id=`hud-toast`,He.className=`hud-toast`,He.setAttribute(`role`,`status`),He.setAttribute(`aria-live`,`polite`),He.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`span`);e.className=`hud-toast__icon`,e.setAttribute(`aria-hidden`,`true`),e.innerHTML=Xs,Ue=document.createElement(`span`),Ue.className=`hud-toast__text`,He.append(e,Ue),l.appendChild(He)}let We=(e,t=2400)=>{He&&Ue&&!u&&(Ue.textContent=e,He.classList.add(`is-visible`),He.setAttribute(`aria-hidden`,`false`),g!==null&&typeof window<`u`&&window.clearTimeout(g),typeof window<`u`&&(g=window.setTimeout(()=>{g=null,!u&&He&&(He.classList.remove(`is-visible`),He.setAttribute(`aria-hidden`,`true`))},t)))},Ge=null,Ke=null,qe=null,Je=null,Z=null,Ye=null,Xe=!1,Ze=!1,Qe=()=>{f?un(!1):e.getState().openCardAreaId===null?cs(e.getState()).inspectingProp!==null&&Le(null):e.setState({openCardAreaId:null})},$e=e=>{Ge&&U&&(e===null?Ge.style.opacity!==``&&(Ge.style.opacity=``):Ge.style.opacity=ss(1-e*.85,.15,1).toFixed(2))},et=!1,tt=null,nt=0,rt=0,it=null,at=e=>{Xe&&tt===null&&(tt=e.pointerId,nt=e.clientX,rt=e.clientY)},ot=e=>{Xe&&e.pointerId===tt&&Math.hypot(e.clientX-nt,e.clientY-rt)>10&&lt()},st=e=>{e.pointerId===tt&&(tt=null)},ct=()=>{et&&it&&(et=!1,tt=null,it.removeEventListener(`pointerdown`,at),it.removeEventListener(`pointermove`,ot),it.removeEventListener(`pointerup`,st),it.removeEventListener(`pointercancel`,st),it=null)},lt=()=>{Ye!==null&&typeof window<`u`&&(window.clearTimeout(Ye),Ye=null),ct(),Xe&&(Xe=!1,Z&&(Z.classList.remove(`is-visible`),Z.setAttribute(`aria-hidden`,`true`)))},ut=()=>{if(!u&&!Ze&&Z&&(M||N)){if(Ze=!0,Xe=!0,Z.classList.add(`is-visible`),Z.setAttribute(`aria-hidden`,`false`),typeof document<`u`&&!et){let e=document.getElementById(`cabin-canvas`);e&&(it=e,et=!0,e.addEventListener(`pointerdown`,at,{passive:!0}),e.addEventListener(`pointermove`,ot,{passive:!0}),e.addEventListener(`pointerup`,st,{passive:!0}),e.addEventListener(`pointercancel`,st,{passive:!0}))}Ye!==null&&typeof window<`u`&&window.clearTimeout(Ye),typeof window<`u`&&(Ye=window.setTimeout(()=>{Ye=null,lt()},4200))}},dt=null,ft=!1,pt=0,mt=0,ht=0,gt=0,_t=!1,vt=(e,n)=>{(e!==ht||n!==gt)&&(ht=e,gt=n,t.onVirtualMove?.(e,n))},yt=(e,t)=>{if(!Je)return;let n=e-pt,r=t-mt,i=Math.hypot(n,r);if(i<=6){Je.style.transform=`translate3d(0px, 0px, 0)`,vt(0,0);return}let a=Math.min(i,36),o=n/i,s=r/i,c=Math.round(o*a*10)/10,l=Math.round(s*a*10)/10,u=ss((a-6)/30,0,1),d=ss(o*u,-1,1),f=ss(-s*u,-1,1);Je.style.transform=`translate3d(${c}px, ${l}px, 0)`,vt(d,f)},bt=e=>{dt!==null&&e.pointerId===dt&&(e.stopPropagation(),yt(e.clientX,e.clientY))},xt=e=>{dt!==null&&e.pointerId===dt&&Ct()},St=()=>{_t&&typeof window<`u`&&(_t=!1,window.removeEventListener(`pointermove`,bt),window.removeEventListener(`pointerup`,xt),window.removeEventListener(`pointercancel`,xt))},Ct=()=>{if(dt===null&&!ft&&ht===0&&gt===0)return;let e=dt;if(dt=null,ft=!1,St(),qe&&e!==null)try{qe.hasPointerCapture(e)&&qe.releasePointerCapture(e)}catch{}qe&&qe.classList.remove(`is-active`),Je&&(Je.style.transform=``),vt(0,0)},wt=()=>{Ct()},Tt=()=>{typeof document<`u`&&document.hidden&&Ct()};if(l&&typeof document<`u`){Ge=document.createElement(`div`),Ge.className=`mobile-sheet-backdrop`,Ge.setAttribute(`aria-hidden`,`true`),Ge.addEventListener(`pointerdown`,e=>{e.stopPropagation()}),Ge.addEventListener(`click`,e=>{e.stopPropagation(),Qe()}),l.appendChild(Ge),Ke=document.createElement(`div`),Ke.id=`mobile-joystick-root`,Ke.className=`mobile-joystick-root`,Ke.setAttribute(`aria-hidden`,`true`),qe=document.createElement(`div`),qe.className=`mobile-joystick`,qe.setAttribute(`role`,`application`),qe.setAttribute(`aria-label`,`移動方向搖桿`);let e=document.createElement(`div`);e.className=`mobile-joystick__base`,e.setAttribute(`aria-hidden`,`true`),Je=document.createElement(`div`),Je.className=`mobile-joystick__knob`,Je.setAttribute(`aria-hidden`,`true`),qe.append(e,Je),Ke.appendChild(qe),l.appendChild(Ke),qe.addEventListener(`pointerdown`,e=>{if(dt!==null||e.pointerType===`mouse`&&e.button!==0)return;e.stopPropagation(),e.cancelable&&e.preventDefault(),dt=e.pointerId,ft=!0;let t=qe.getBoundingClientRect();pt=t.left+t.width*.5,mt=t.top+t.height*.5,qe.classList.add(`is-active`),lt();try{qe.setPointerCapture(e.pointerId)}catch{}typeof window<`u`&&!_t&&(_t=!0,window.addEventListener(`pointermove`,bt,{passive:!0}),window.addEventListener(`pointerup`,xt,{passive:!0}),window.addEventListener(`pointercancel`,xt,{passive:!0})),yt(e.clientX,e.clientY)}),qe.addEventListener(`lostpointercapture`,e=>{dt!==null&&e.pointerId===dt&&Ct()}),Z=document.createElement(`div`),Z.className=`mobile-interior-hint`,Z.setAttribute(`role`,`status`),Z.setAttribute(`aria-live`,`polite`),Z.setAttribute(`aria-hidden`,`true`),l.appendChild(Z),typeof window<`u`&&window.addEventListener(`blur`,wt),document.addEventListener(`visibilitychange`,Tt)}let Et=null,Dt=null,Ot=null,kt=null,At=null,jt=null,Mt=null,Nt=new Map,Pt=null,Ft=null,It=null,Lt=null,Rt=null,zt=null,Bt=null,Vt=null,Ht=null,Ut=e=>{d!==e&&(d=e,a&&a.classList.toggle(`is-open`,d),pn&&pn.classList.toggle(`is-open`,d),Ht&&Ht.setAttribute(`aria-expanded`,d?`true`:`false`))};if(i&&typeof document<`u`){i.textContent=``;let n=document.createElement(`div`);n.className=`hud-pill-bar`;let r=document.createElement(`div`);r.className=`hud-status-group`;let a=document.createElement(`span`);a.className=`hud-date`;let o=document.createElement(`span`);o.textContent=`Nordic Cabin`,o.style.color=`var(--text-primary)`,o.style.fontWeight=`600`;let s=document.createElement(`span`);s.textContent=` · `,s.style.opacity=`0.42`;let c=document.createElement(`span`);c.textContent=`/home`,c.style.color=`var(--text-muted)`,c.style.fontFamily=`var(--font-mono)`,c.style.fontSize=`11px`;let l=document.createElement(`span`);l.textContent=` · `,l.style.opacity=`0.42`,Et=document.createElement(`span`),Et.className=`tabular-nums`,Et.textContent=ms(new Date),a.append(o,s,c,l,Et);let u=document.createElement(`span`);u.className=`hud-divider`,u.setAttribute(`aria-hidden`,`true`),Dt=document.createElement(`span`),Dt.className=`hud-weather`,Ot=document.createElement(`span`),Ot.className=`hud-weather__icon`,Ot.setAttribute(`aria-hidden`,`true`),kt=document.createElement(`span`),kt.className=`tabular-nums`;let f=document.createElement(`span`);f.className=`hud-weather__humidity tabular-nums`,f.style.display=`inline-flex`,f.style.alignItems=`center`,f.style.gap=`2px`,f.innerHTML=ys,At=document.createElement(`span`),f.appendChild(At),Dt.append(Ot,kt,f),jt=document.createElement(`span`),jt.className=`hud-clock tabular-nums`,jt.textContent=hs(new Date),r.append(a,u,Dt,jt);let p=document.createElement(`span`);p.className=`hud-divider`,p.setAttribute(`aria-hidden`,`true`),Mt=document.createElement(`div`),Mt.className=`segmented-control`,Mt.setAttribute(`role`,`group`),Mt.setAttribute(`aria-label`,`View Mode`);for(let e of is){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn`,n.dataset.viewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),Mt.appendChild(n),Nt.set(e,n)}let m=document.createElement(`span`);m.className=`hud-divider`,m.setAttribute(`aria-hidden`,`true`);let h=document.createElement(`div`);h.className=`hud-utility-group`,Pt=document.createElement(`button`),Pt.type=`button`,Pt.className=`hud-icon-btn`,Pt.dataset.action=`toggle-time`,Pt.addEventListener(`click`,()=>{t.onTimeOfDayToggle()}),Ft=document.createElement(`button`),Ft.type=`button`,Ft.className=`hud-icon-btn`,Ft.dataset.action=`toggle-audio`,Ft.addEventListener(`click`,()=>{t.onAudioToggle()}),It=document.createElement(`button`),It.type=`button`,It.className=`hud-quality-btn`,It.dataset.action=`toggle-quality`,It.dataset.qualityToggle=`true`,It.setAttribute(`aria-pressed`,`false`),Lt=document.createElement(`span`),Lt.className=`hud-quality-btn__icon`,Lt.setAttribute(`aria-hidden`,`true`),Lt.innerHTML=Zs,Rt=document.createElement(`span`),Rt.className=`hud-quality-btn__label`,It.append(Lt,Rt),It.addEventListener(`click`,()=>{let n=e.getState().qualityMode===`ultra`?`eco`:`ultra`;t.onQualityModeChange?t.onQualityModeChange(n):t.onQualityModeToggle?t.onQualityModeToggle():e.setQualityMode(n)}),zt=document.createElement(`button`),zt.type=`button`,zt.className=`hud-lang-btn`,zt.dataset.action=`toggle-lang`,Bt=document.createElement(`span`),Bt.textContent=`中`;let g=document.createElement(`span`);g.textContent=`/`,g.style.opacity=`0.35`,Vt=document.createElement(`span`),Vt.textContent=`EN`,zt.append(Bt,g,Vt),zt.addEventListener(`click`,()=>{let t=e.getState().lang;e.setState({lang:t===`zh`?`en`:`zh`})}),Ht=document.createElement(`button`),Ht.type=`button`,Ht.className=`hud-drawer-toggle`,Ht.dataset.action=`toggle-drawer`,Ht.setAttribute(`aria-expanded`,`false`),Ht.setAttribute(`aria-controls`,`hud-controls`),Ht.innerHTML=Ds,Ht.addEventListener(`click`,()=>{Ut(!d)}),h.append(Pt,Ft,It,zt,Ht),n.append(r,p,Mt,m,h),i.appendChild(n)}let Wt=null,Gt=null,Kt=null,qt=null,Jt=null,Yt=null,Xt=null,Zt=null,Qt=null,$t=null,en=null,tn=null,nn=null,rn=null,an=null,on=null,sn=new Map,cn=new Map,ln=new Map,un=e=>{f!==e&&(f=e,Qt&&(Qt.classList.toggle(`is-open`,f),Qt.setAttribute(`aria-hidden`,f?`false`:`true`),f||(Qt.classList.remove(`is-sheet-dragging`),Qt.style.transform=``,Qt.style.transition=``)),Yt&&(Yt.setAttribute(`aria-expanded`,f?`true`:`false`),Yt.classList.toggle(`is-active`,f)),F&&sr())},dn=e=>{if(!f||!Wt)return;let t=e.target;(!t||!Wt.contains(t)&&t!==Ge)&&un(!1)},fn=e=>{f&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),un(!1),Yt?.focus())};if(l&&typeof document<`u`){Wt=document.createElement(`div`),Wt.id=`hud-delight`,Wt.className=`hud-delight`;let t=document.createElement(`div`);t.className=`hud-delight-bar`,Gt=document.createElement(`button`),Gt.type=`button`,Gt.className=`hud-delight-btn hud-delight-btn--tour`,Gt.dataset.action=`cinema-tour`,Gt.setAttribute(`aria-pressed`,`false`),Kt=document.createElement(`span`),Kt.className=`hud-delight-btn__icon`,Kt.setAttribute(`aria-hidden`,`true`),Kt.innerHTML=qs,qt=document.createElement(`span`),qt.className=`hud-delight-btn__label`,Gt.append(Kt,qt),Gt.addEventListener(`click`,()=>{Be()}),Jt=document.createElement(`button`),Jt.type=`button`,Jt.className=`hud-delight-btn hud-delight-btn--icon`,Jt.dataset.action=`postcard`,Jt.innerHTML=Ys,Jt.addEventListener(`click`,()=>{Ve()}),Yt=document.createElement(`button`),Yt.type=`button`,Yt.className=`hud-delight-btn hud-delight-btn--discovery`,Yt.dataset.action=`discovery-popover`,Yt.setAttribute(`aria-expanded`,`false`),Yt.setAttribute(`aria-controls`,`discovery-popover`),Zt=document.createElement(`span`),Zt.className=`discovery-micro-dot`,Zt.setAttribute(`aria-hidden`,`true`),Xt=document.createElement(`span`),Xt.className=`tabular-nums`,Xt.textContent=`0 / ${$o}`,Yt.append(Zt,Xt),Yt.addEventListener(`click`,()=>{un(!f)}),t.append(Gt,Jt,Yt),Qt=document.createElement(`div`),Qt.id=`discovery-popover`,Qt.className=`discovery-popover`,Qt.setAttribute(`role`,`dialog`),Qt.setAttribute(`aria-hidden`,`true`),Qt.setAttribute(`aria-labelledby`,`discovery-popover-title`);let n=document.createElement(`div`);n.className=`discovery-popover__header`;let r=document.createElement(`div`);r.className=`discovery-popover__titles`,$t=document.createElement(`span`),$t.id=`discovery-popover-title`,$t.className=`discovery-popover__title`,en=document.createElement(`span`),en.className=`discovery-popover__ratio tabular-nums`,r.append($t,en),rn=document.createElement(`button`),rn.type=`button`,rn.className=`telemetry-card__close`,rn.innerHTML=Os,rn.addEventListener(`click`,()=>{un(!1)}),n.append(r,rn);let i=document.createElement(`div`);i.className=`discovery-popover__progress`,nn=document.createElement(`div`),nn.className=`discovery-popover__progress-fill`,nn.style.width=`0%`,i.appendChild(nn),tn=document.createElement(`p`),tn.className=`discovery-popover__hint`;let a=document.createElement(`div`);a.className=`discovery-popover__body`;for(let e of rs){let t=document.createElement(`section`);t.className=`discovery-group`,t.dataset.area=e;let n=document.createElement(`div`);n.className=`discovery-group__head`;let r=document.createElement(`span`);r.className=`discovery-group__title`,sn.set(e,r);let i=document.createElement(`span`);i.className=`discovery-group__count tabular-nums`,cn.set(e,i),n.append(r,i),t.appendChild(n);let o=document.createElement(`div`);o.className=`discovery-group__list`;for(let t of as[e]){let e=document.createElement(`button`);e.type=`button`,e.className=`discovery-item`,e.dataset.prop=t;let n=document.createElement(`span`);n.className=`discovery-item__check`,n.setAttribute(`aria-hidden`,`true`),n.innerHTML=Xs;let r=document.createElement(`span`);r.className=`discovery-item__name`;let i=document.createElement(`span`);i.className=`discovery-item__inspect`,i.setAttribute(`aria-hidden`,`true`),i.innerHTML=Ks,e.append(n,r,i),e.addEventListener(`click`,()=>{Le(t)}),o.appendChild(e),ln.set(t,{btn:e,checkEl:n,nameEl:r})}t.appendChild(o),a.appendChild(t)}an=document.createElement(`div`),an.className=`sheet-drag-handle`,an.setAttribute(`aria-hidden`,`true`),Qt.append(an,n,i,tn,a),on=ac({sheetEl:Qt,scrollEl:a,handleEl:an,headerEl:n,isEnabled:()=>M&&f,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>un(!1),onDragProgress:$e}),Wt.append(t,Qt),l.appendChild(Wt),document.addEventListener(`pointerdown`,dn,!0),window.addEventListener(`keydown`,fn,!0)}let pn=null,mn=null,hn=new Map,gn=null,_n=new Map,vn=null,yn=null,bn=new Map,xn=null,Sn=null,Cn=null,wn=null,Tn=null;if(a&&typeof document<`u`){a.textContent=``,pn=document.createElement(`div`),pn.className=`hud-season-bar`,mn=document.createElement(`div`),mn.className=`mob-dock-modes`,mn.setAttribute(`role`,`group`),mn.setAttribute(`aria-label`,`View Mode`),mn.hidden=!M;for(let e of is){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn mob-dock-mode-btn`,n.dataset.mobViewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),mn.appendChild(n),hn.set(e,n)}gn=document.createElement(`div`),gn.className=`season-pills`,gn.setAttribute(`role`,`group`),gn.setAttribute(`aria-label`,`Seasons`);for(let e of Fn){let n=document.createElement(`button`);n.type=`button`,n.className=`season-btn`,n.dataset.season=e,n.setAttribute(`aria-pressed`,`false`);let r=document.createElement(`span`);r.className=`season-btn__dot`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`span`);n.append(r,i),n.addEventListener(`click`,()=>{t.onSeasonSelect(e)}),gn.appendChild(n),_n.set(e,{btn:n,labelEl:i})}let n=document.createElement(`div`);n.className=`season-slider-wrap`,vn=document.createElement(`input`),vn.type=`range`,vn.className=`season-slider`,vn.min=`0`,vn.max=`3.99`,vn.step=`0.01`,vn.value=`2.00`,vn.setAttribute(`aria-label`,`Continuous season transition`),vn.addEventListener(`pointerdown`,()=>{p=!0}),vn.addEventListener(`pointerup`,()=>{p=!1}),vn.addEventListener(`pointercancel`,()=>{p=!1}),vn.addEventListener(`blur`,()=>{p=!1}),vn.addEventListener(`change`,()=>{p=!1,vn&&t.onSeasonSlider(ss(Number(vn.value),0,3.99))}),vn.addEventListener(`input`,()=>{vn&&t.onSeasonSlider(ss(Number(vn.value),0,3.99))}),n.appendChild(vn);let r=document.createElement(`span`);r.className=`hud-divider`,r.setAttribute(`aria-hidden`,`true`),yn=document.createElement(`div`),yn.className=`room-pills`,yn.setAttribute(`role`,`group`),yn.setAttribute(`aria-label`,`Cabin Areas`);let i=document.createElement(`button`);i.type=`button`,i.className=`room-pill-btn`,i.dataset.room=`exterior`,i.addEventListener(`click`,()=>{t.onExitExterior(),us()&&Ut(!1)}),yn.appendChild(i),bn.set(`exterior`,i);for(let n of rs){let r=document.createElement(`button`);r.type=`button`,r.className=`room-pill-btn`,r.dataset.room=n,r.addEventListener(`click`,()=>{let r=e.getState().viewMode===`interior`;t.onSelectArea(n,r),us()&&Ut(!1)}),yn.appendChild(r),bn.set(n,r)}pn.append(mn,gn,n,r,yn),a.appendChild(pn),xn=document.createElement(`div`),xn.className=`wasd-hint`,xn.setAttribute(`aria-hidden`,`true`),xn.style.pointerEvents=`none`;let o=e=>{let t=document.createElement(`span`);t.className=`wasd-hint__group`;let n=document.createElement(`kbd`);n.className=`keycap`,n.textContent=e;let r=document.createElement(`span`);return t.append(n,r),xn?.appendChild(t),r};Sn=o(`WASD`),Cn=o(`Drag`),wn=o(`E`),Tn=o(`Esc`),(document.getElementById(`cabin-main`)??document.body).appendChild(xn)}let En=null,Dn=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`telemetry-btn`,i.dataset.control=e,i.setAttribute(`aria-pressed`,`false`),i.innerHTML=`${t}<span data-role="btn-text"></span>`,i.addEventListener(`click`,n),r.set(e,i),i},On=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-inspect-btn`,n.dataset.inspectProp=e,n.innerHTML=Ks,n.addEventListener(`click`,t=>{t.stopPropagation(),Le(e)}),t.push({propName:e,btn:n}),n},kn=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`telemetry-action-split`;let o=Dn(e,n,r,i.toggleButtons),s=On(t,i.inspectButtons);return a.append(o,s),a},An=e=>{let t=document.createElement(`a`);t.className=`telemetry-portal-link`,t.href=e.url;let n=document.createElement(`span`);return t.appendChild(n),t.insertAdjacentHTML(`beforeend`,ks),{el:t,labelSpan:n,portal:e}},jn=(n,r)=>{let i=G[n],a=document.createElement(`section`);a.id=`telemetry-card-${n}`,a.className=`telemetry-card`,a.dataset.areaId=n,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,i.labelEn),typeof window<`u`&&window.innerWidth>=768&&(a.style.left=`${Math.max(20,window.innerWidth-360)}px`,a.style.top=`88px`);let o=document.createElement(`div`);o.className=`sheet-drag-handle telemetry-card__sheet-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`header`);s.className=`telemetry-card__header`;let c=document.createElement(`div`);c.style.minWidth=`0`,c.style.flex=`1`;let l=document.createElement(`h2`);l.className=`telemetry-card__zone`,l.textContent=i.labelEn;let d=document.createElement(`p`);d.className=`telemetry-card__sub`,d.style.display=`flex`,d.style.alignItems=`center`,d.style.flexWrap=`wrap`,d.style.gap=`6px`;let f=document.createElement(`span`),p=document.createElement(`span`);p.className=`tabular-nums`,p.style.display=`inline-flex`,p.style.alignItems=`center`,p.style.padding=`2px 7px`,p.style.borderRadius=`9999px`,p.style.fontSize=`11px`,p.style.fontWeight=`500`,p.style.lineHeight=`1.2`,d.append(f,p),c.append(l,d);let g=document.createElement(`button`);g.type=`button`,g.className=`telemetry-card__close`,g.innerHTML=Os,g.addEventListener(`click`,()=>{e.setState({openCardAreaId:null})}),s.append(c,g);let _=document.createElement(`div`);_.className=`telemetry-metrics`;let v=(e,t,n,r,i,a)=>{let o=document.createElement(`div`);o.className=`telemetry-row telemetry-row--${e}`;let s=document.createElement(`div`);s.className=`telemetry-row__top`;let c=document.createElement(`div`);c.className=`telemetry-row__meta`,c.innerHTML=r;let l=document.createElement(`div`);l.className=`telemetry-row__titles`;let u=document.createElement(`h3`);u.className=`telemetry-row__title`,u.textContent=t;let d=document.createElement(`p`);d.className=`telemetry-row__subtitle`,d.textContent=n,l.append(u,d),c.appendChild(l);let f=document.createElement(`div`);f.className=`telemetry-row__reading`;let p=document.createElement(`span`);p.className=`telemetry-row__value tabular-nums`;let m=document.createElement(`span`);m.className=`telemetry-row__mood`,m.setAttribute(`aria-hidden`,`true`),f.append(p,m),s.append(c,f);let h=document.createElement(`div`);h.className=`meter-bar ${e===`temp`?`meter-bar--amber`:`meter-bar--cyan`}`,h.setAttribute(`role`,`meter`),h.setAttribute(`aria-label`,t),h.setAttribute(`aria-valuemin`,String(i)),h.setAttribute(`aria-valuemax`,String(a));let g=[];for(let e=0;e<Xo;e++){let e=document.createElement(`span`);e.className=`meter-dot`,h.appendChild(e),g.push(e)}return o.append(s,h),{row:o,valEl:p,moodEl:m,meter:h,dots:g}},y=v(`temp`,`Temperature`,`Optimally: ${i.optimalTempC[0]}–${i.optimalTempC[1]} °C`,bs,Zo,Qo),b=v(`humidity`,`Humidity`,`Optimally: ${i.optimalHumidityPct[0]}–${i.optimalHumidityPct[1]} %`,xs,0,100);_.append(y.row,b.row);let x={areaId:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},subNameEl:f,statusBadgeEl:p,closeBtn:g,tempValEl:y.valEl,tempMoodEl:y.moodEl,tempMeterEl:y.meter,tempDots:y.dots,humValEl:b.valEl,humMoodEl:b.moodEl,humMeterEl:b.meter,humDots:b.dots,sliderInput:null,sliderLabelEl:null,sliderPctEl:null,sliderProp:null,isDraggingSlider:!1,toggleButtons:new Map,inspectButtons:[],portalLinks:[],hearthHeadingEl:null,hearthStageBtns:new Map,vinylMoodRowEl:null,vinylMoodBtns:new Map,espressoProgressTrackEl:null,espressoProgressFillEl:null,studyClockHeadingEl:null,studyClockBadgeEl:null,mirrorHeadingEl:null,mirrorModeBtns:new Map,ctaBtn:document.createElement(`button`),ctaLabelSpan:document.createElement(`span`),lastTempMood:null,lastHumMood:null,lastTempCount:-1,lastHumCount:-1,lastCardLang:null,lastWarmHighlight:null,lastSliderPct:-1,lastHearthStage:null,lastVinylMood:null,lastVinylVisible:null,lastEspressoShow:null,lastEspressoReady:null,lastMirrorMode:null},S=null;if(n===`living`||n===`loft`){let e=n===`living`?`Prop_Main_Dimmer`:`Prop_Loft_Blinds`;S=document.createElement(`div`),S.className=`telemetry-row telemetry-row--slider`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`tabular-nums`,o.style.fontWeight=`600`,o.style.color=n===`living`?`var(--color-amber-300)`:`var(--color-cyan-300)`,a.append(o,On(e,x.inspectButtons)),r.append(i,a);let s=document.createElement(`input`);s.type=`range`,s.className=`season-slider`,s.min=`0`,s.max=`100`,s.step=`1`,s.style.width=`100%`,s.style.background=n===`living`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`,s.addEventListener(`pointerdown`,()=>{x.isDraggingSlider=!0}),s.addEventListener(`pointerup`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`pointercancel`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`blur`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`input`,()=>{let n=ss(Number(s.value),0,100);o.textContent=`${Math.round(n)}%`,t.onSetPropValue(e,n/100)}),s.addEventListener(`change`,()=>{x.isDraggingSlider=!1;let n=ss(Number(s.value),0,100);t.onSetPropValue(e,n/100)}),S.append(r,s),x.sliderInput=s,x.sliderLabelEl=i,x.sliderPctEl=o,x.sliderProp=e}let C=document.createElement(`div`);if(C.className=`telemetry-card__actions`,n===`living`){let e=document.createElement(`div`);e.className=`telemetry-segment-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=Ms;let i=document.createElement(`span`);r.appendChild(i),x.hearthHeadingEl=i,n.append(r,On(`Prop_Fireplace`,x.inspectButtons));let a=document.createElement(`div`);a.className=`telemetry-segmented`,a.setAttribute(`role`,`group`);for(let e of es){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-seg-btn`,t.dataset.hearthStage=String(e),t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{Re(e)}),a.appendChild(t),x.hearthStageBtns.set(e,t)}e.append(n,a),C.appendChild(e);let o=document.createElement(`div`);o.className=`telemetry-vinyl-block`,o.appendChild(kn(`vinyl`,`Prop_Vinyl_Player`,Ns,()=>t.onTriggerProp(`Prop_Vinyl_Player`),x));let s=document.createElement(`div`);s.className=`telemetry-mood-chips`,s.setAttribute(`role`,`group`);for(let e of ts){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-chip-btn`,t.dataset.vinylMood=e,t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{ze(e)}),s.appendChild(t),x.vinylMoodBtns.set(e,t)}x.vinylMoodRowEl=s,o.appendChild(s),C.appendChild(o),C.appendChild(kn(`atrium-pendant`,`Prop_Atrium_Pendant`,Fs,()=>t.onTriggerProp(`Prop_Atrium_Pendant`),x));let c=document.createElement(`div`);c.className=`telemetry-espresso-block`;let l=kn(`espresso`,`Prop_Espresso_Bar`,Is,()=>t.onTriggerProp(`Prop_Espresso_Bar`),x),u=document.createElement(`div`);u.className=`espresso-progress-track`,u.setAttribute(`role`,`progressbar`),u.setAttribute(`aria-valuemin`,`0`),u.setAttribute(`aria-valuemax`,`100`),u.setAttribute(`aria-valuenow`,`0`);let d=document.createElement(`div`);d.className=`espresso-progress-fill`,u.appendChild(d),x.espressoProgressTrackEl=u,x.espressoProgressFillEl=d,c.append(l,u),C.appendChild(c)}else if(n===`study`){let e=document.createElement(`div`);e.className=`telemetry-clock-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=Ls;let i=document.createElement(`span`);r.appendChild(i),x.studyClockHeadingEl=i;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`telemetry-clock-badge tabular-nums`,o.textContent=hs(new Date),x.studyClockBadgeEl=o,a.append(o,On(`Prop_Wall_Clock`,x.inspectButtons)),n.append(r,a);let s=Dn(`clock-sweep`,Ls,()=>t.onTriggerProp(`Prop_Wall_Clock`),x.toggleButtons);s.classList.add(`telemetry-btn--compact`),e.append(n,s),C.appendChild(e),C.appendChild(kn(`desk-lamp`,`Prop_Desk_Lamp`,Ps,()=>t.onTriggerProp(`Prop_Desk_Lamp`),x));let c=document.createElement(`div`);c.className=`telemetry-portal-row`;for(let e of le.Prop_Study_PC.portals){let t=An(e);x.portalLinks.push(t),c.appendChild(t.el)}c.appendChild(On(`Prop_Study_PC`,x.inspectButtons)),C.appendChild(c)}else if(n===`loft`){C.append(kn(`bedside-lamp`,`Prop_Bedside_Lamp`,Ps,()=>t.onTriggerProp(`Prop_Bedside_Lamp`),x),kn(`pill-status`,`Prop_Pill_Box`,Vs,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday),x),kn(`terrace-tub-loft`,`Prop_Terrace_Tub`,zs,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x));for(let e of le.Prop_Pill_Box.portals){let t=An(e);x.portalLinks.push(t),C.appendChild(t.el)}}else if(n===`wellness`){let n=document.createElement(`div`);n.className=`telemetry-segment-block`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`,i.innerHTML=Rs;let a=document.createElement(`span`);i.appendChild(a),x.mirrorHeadingEl=a,r.append(i,On(`Prop_Wellness_Mirror`,x.inspectButtons));let o=document.createElement(`div`);o.className=`telemetry-segmented`,o.setAttribute(`role`,`group`);for(let e of ns){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.mirrorMode=String(e),n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onSetPropValue(`Prop_Wellness_Mirror`,e)}),o.appendChild(n),x.mirrorModeBtns.set(e,n)}n.append(r,o),C.appendChild(n),C.appendChild(kn(`workout-log`,`Prop_Dumbbells`,Hs,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged),x));for(let e of le.Prop_Dumbbells.portals){let t=An(e);x.portalLinks.push(t),C.appendChild(t.el)}}else n===`deck`&&C.append(kn(`terrace-tub`,`Prop_Terrace_Tub`,zs,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x),kn(`string-lights`,`Prop_String_Lights`,Bs,()=>t.onTriggerProp(`Prop_String_Lights`),x),kn(`patio-door`,`Prop_Patio_Door`,Us,()=>t.onTriggerProp(`Prop_Patio_Door`),x),kn(`garden-lights`,`Prop_Garden_Lights`,Gs,()=>t.onTriggerProp(`Prop_Garden_Lights`),x),kn(`sync-weather`,`Prop_Weather_Station`,Ws,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),sr(),h!==null&&typeof window<`u`&&window.clearTimeout(h),typeof window<`u`&&(h=window.setTimeout(()=>{h=null,u||sr()},2650))},x));return x.ctaBtn.type=`button`,x.ctaBtn.className=`telemetry-btn telemetry-portal-link--primary`,x.ctaBtn.style.flex=`1 0 100%`,x.ctaBtn.innerHTML=js,x.ctaBtn.appendChild(x.ctaLabelSpan),x.ctaBtn.addEventListener(`click`,()=>{let r=e.getState();r.viewMode===`interior`&&r.activeAreaId===n?t.onExitExterior():t.onSelectArea(n,!0)}),C.appendChild(x.ctaBtn),a.append(o,s,_),S&&a.appendChild(S),a.appendChild(C),x.disposeSwipe=ac({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>M,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{e.setState({openCardAreaId:null})},onDragProgress:$e}),Nn(x,r),x},Mn=(e,t,n)=>{if(!e)return;let r=te.get(e);r||(r={span:e.querySelector(`[data-role="btn-text"]`),text:``,active:null},te.set(e,r)),r.span&&r.text!==t&&(r.span.textContent=t,r.text=t),r.active!==n&&(r.active=n,e.classList.toggle(`is-active`,n),e.setAttribute(`aria-pressed`,n?`true`:`false`))},Nn=(e,t)=>{let{areaId:n}=e,i=G[n],a=t.areas[n],o=cs(t),s=t.lang===`zh`,c=e.lastCardLang!==t.lang;if(c){let t=i.floorLevel===1?s?`2F 閣樓`:`Level 2`:n===`deck`?s?`戶外`:`Outdoor`:s?`1F 地面`:`Level 1`,r=s?`${i.labelZh} · ${t}`:t;e.subNameEl.textContent!==r&&(e.subNameEl.textContent=r)}let l=`${a.tempC.toFixed(1)}°C`,u=s?a.statusTextZh:a.statusTextEn,d=`${u.split(` · `)[0]??u} · ${Math.round(a.tempC)}°C`;e.statusBadgeEl.textContent!==d&&(e.statusBadgeEl.textContent=d);let f=n===`living`&&(o.hearthStage>0||o.atriumPendantOn||o.espressoBrewing)||n===`deck`&&(t.gardenLightsOn||o.stringLightsOn||o.terraceTubOn)||n===`loft`&&(t.bedsideLampOn||o.terraceTubOn)||n===`wellness`&&o.wellnessMirrorMode===1||n===`study`&&t.deskLampOn;if(e.lastWarmHighlight!==f&&(e.lastWarmHighlight=f,e.statusBadgeEl.style.background=f?`rgba(245, 158, 11, 0.14)`:`rgba(45, 212, 191, 0.12)`,e.statusBadgeEl.style.border=f?`1px solid rgba(245, 158, 11, 0.30)`:`1px solid rgba(45, 212, 191, 0.28)`,e.statusBadgeEl.style.color=f?`var(--color-amber-300)`:`var(--color-cyan-300)`),c){e.closeBtn.setAttribute(`aria-label`,s?`關閉資訊卡`:`Close card`),e.sheetHandleEl.title=$s(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`);let n=$s(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`);for(let r of e.inspectButtons){let e=`${n} · ${Yo(r.propName,t.lang)}`;r.btn.setAttribute(`aria-label`,e),r.btn.title=e}}e.tempValEl.textContent!==l&&(e.tempValEl.textContent=l,e.tempMeterEl.setAttribute(`aria-valuenow`,a.tempC.toFixed(1)));let p=gs(a.tempC,i.optimalTempC,2.5);p!==e.lastTempMood&&(e.tempMoodEl.innerHTML=Ss(p),e.lastTempMood=p);let h=_s(a.tempC,Zo,Qo);if(h!==e.lastTempCount){for(let t=0;t<Xo;t++)e.tempDots[t]?.classList.toggle(`is-active`,t<h);e.lastTempCount=h}let g=`${Math.round(a.humidityPct)}%`;e.humValEl.textContent!==g&&(e.humValEl.textContent=g,e.humMeterEl.setAttribute(`aria-valuenow`,String(Math.round(a.humidityPct))));let _=gs(a.humidityPct,i.optimalHumidityPct,10);_!==e.lastHumMood&&(e.humMoodEl.innerHTML=Ss(_),e.lastHumMood=_);let v=_s(a.humidityPct,0,100);if(v!==e.lastHumCount){for(let t=0;t<Xo;t++)e.humDots[t]?.classList.toggle(`is-active`,t<v);e.lastHumCount=v}if(e.sliderInput&&e.sliderLabelEl&&e.sliderPctEl&&e.sliderProp){let n=e.sliderProp===`Prop_Main_Dimmer`;if(c){let t=n?s?`室內暖光調光`:`Warm Lights Dimmer`:s?`電動雪松百葉簾`:`Motorized Blinds`;e.sliderLabelEl.textContent=t,e.sliderInput.setAttribute(`aria-label`,t)}let r=Math.round((n?t.mainLightDimmer:t.loftBlindsOpen)*100);!e.isDraggingSlider&&e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}if(n===`living`){if(c&&e.hearthHeadingEl&&(e.hearthHeadingEl.textContent=Yo(`Prop_Fireplace`,t.lang)),e.lastHearthStage!==o.hearthStage||c){e.lastHearthStage=o.hearthStage;for(let[n,r]of e.hearthStageBtns){let e=o.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),c&&(r.textContent=Wo(n,t.lang))}}let n=!!(t.vinylPlaying||t.audioEnabled);if(Mn(e.toggleButtons.get(`vinyl`),n?s?`黑膠播放中`:`Vinyl Playing`:s?`黑膠音效`:`Vinyl Soundscape`,n),e.vinylMoodRowEl&&e.lastVinylVisible!==n&&(e.lastVinylVisible=n,e.vinylMoodRowEl.classList.toggle(`is-visible`,n),e.vinylMoodRowEl.hidden=!n),e.lastVinylMood!==o.vinylMood||c){e.lastVinylMood=o.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=o.vinylMood===n;if(r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=Go(n,t.lang);r.textContent=!s&&n===`rain`?`Rain`:!s&&n===`lofi`?`Lo-Fi`:e,r.title=e}}}Mn(e.toggleButtons.get(`atrium-pendant`),o.atriumPendantOn?s?`中庭吊燈：亮起`:`Pendant On`:s?`中庭麻布吊燈`:`Pendant Off`,o.atriumPendantOn);let i=Math.round(o.espressoBrewProgress*100),a=o.espressoBrewing?`${$s(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${i}%`:o.espressoCupReady?$s(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):$s(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Mn(e.toggleButtons.get(`espresso`),a,o.espressoBrewing||o.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=o.espressoBrewing||o.espressoCupReady,n=o.espressoCupReady&&!o.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==n&&(e.lastEspressoReady=n,e.espressoProgressTrackEl.classList.toggle(`is-ready`,n));let r=o.espressoBrewing?i:o.espressoCupReady?100:0,a=`${r}%`;e.espressoProgressFillEl.style.width!==a&&(e.espressoProgressFillEl.style.width=a,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(r)))}}else if(n===`study`)c&&e.studyClockHeadingEl&&(e.studyClockHeadingEl.textContent=Yo(`Prop_Wall_Clock`,t.lang)),e.studyClockBadgeEl&&k&&e.studyClockBadgeEl.textContent!==k&&(e.studyClockBadgeEl.textContent=k),Mn(e.toggleButtons.get(`clock-sweep`),qo(o.clockSmoothSweep,t.lang),o.clockSmoothSweep),Mn(e.toggleButtons.get(`desk-lamp`),t.deskLampOn?s?`書檯燈：亮起`:`Desk Lamp On`:s?`開啟書檯燈`:`Desk Lamp Off`,t.deskLampOn);else if(n===`loft`)Mn(e.toggleButtons.get(`bedside-lamp`),t.bedsideLampOn?s?`床頭燈：亮起`:`Bedside Lamp On`:s?`開啟床頭燈`:`Bedside Lamp Off`,t.bedsideLampOn),Mn(e.toggleButtons.get(`pill-status`),t.pillTakenToday?s?`今日已服藥 ✓`:`Dose Taken ✓`:s?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday),Mn(e.toggleButtons.get(`terrace-tub-loft`),o.terraceTubOn?s?`檜木湯池：暖蒸氣`:`Hinoki Tub · Warm`:s?`開啟檜木湯池`:`Hinoki Tub · Off`,o.terraceTubOn);else if(n===`wellness`){if(c&&e.mirrorHeadingEl&&(e.mirrorHeadingEl.textContent=Yo(`Prop_Wellness_Mirror`,t.lang)),e.lastMirrorMode!==o.wellnessMirrorMode||c){e.lastMirrorMode=o.wellnessMirrorMode;for(let[n,r]of e.mirrorModeBtns){let e=o.wellnessMirrorMode===n;if(r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=Ko(n,t.lang);r.textContent=!s&&n===1?`3000K`:!s&&n===2?`5200K`:e,r.title=e}}}Mn(e.toggleButtons.get(`workout-log`),t.workoutSessionLogged?s?`今日已訓練 ✓`:`Workout Logged ✓`:s?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged)}else if(n===`deck`){Mn(e.toggleButtons.get(`terrace-tub`),o.terraceTubOn?s?`檜木湯池：蒸氣開`:`Hinoki Tub · Steam`:s?`檜木溫泉湯池`:`Hinoki Tub · Off`,o.terraceTubOn),Mn(e.toggleButtons.get(`string-lights`),o.stringLightsOn?s?`愛迪生燈串：亮起`:`String Lights On`:s?`點亮露台燈串`:`String Lights Off`,o.stringLightsOn),Mn(e.toggleButtons.get(`patio-door`),t.patioDoorOpen?s?`關上露台門`:`Close Patio Door`:s?`打開露台門`:`Open Patio Door`,t.patioDoorOpen),Mn(e.toggleButtons.get(`garden-lights`),t.gardenLightsOn?s?`庭園燈：亮起`:`Uplights On`:s?`點亮庭園燈`:`Uplights Off`,t.gardenLightsOn);let n=m>0&&Date.now()<m;Mn(e.toggleButtons.get(`sync-weather`),n?s?`已同步香港天氣 ✓`:`HK Weather Synced ✓`:s?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}if(c)for(let t of e.portalLinks){let e=s?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}let y=t.viewMode===`interior`&&t.activeAreaId===n?s?`返回室外全景`:`Exit to Exterior`:s?`進入此區 · Enter Room`:`Enter Room`;e.ctaLabelSpan.textContent!==y&&(e.ctaLabelSpan.textContent=y),e.lastCardLang=t.lang},Pn=null,In=!1,Ln=null;if(typeof document<`u`){let e=document.getElementById(`prop-inspector-root`);e instanceof HTMLDivElement?Pn=e:l&&(Pn=document.createElement(`div`),Pn.id=`prop-inspector-root`,Pn.className=`prop-inspector-root`,Pn.setAttribute(`aria-live`,`polite`),l.appendChild(Pn),In=!0)}let Rn=(n,r)=>{let i=le[n],a=document.createElement(`div`);a.className=`prop-inspector`,a.dataset.prop=n,a.setAttribute(`role`,`region`);let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`div`);s.className=`prop-inspector__header`;let c=document.createElement(`div`);c.className=`prop-inspector__title-group`;let l=document.createElement(`span`);l.className=`prop-inspector__zone`;let u=document.createElement(`span`);u.className=`prop-inspector__title`,c.append(l,u);let d=document.createElement(`button`);d.type=`button`,d.className=`prop-inspector__close`,d.dataset.action=`close-inspector`,d.innerHTML=As;let f=document.createElement(`span`),p=document.createElement(`kbd`);p.className=`keycap prop-inspector__esc`,p.textContent=`Esc`,d.append(f,p),d.addEventListener(`click`,()=>{Le(null)}),s.append(c,d);let h=document.createElement(`div`);h.className=`prop-inspector__controls`;let g={propName:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},zoneBadgeEl:l,titleEl:u,closeBtn:d,closeLabelEl:f,hearthBtns:new Map,vinylMoodBtns:new Map,mirrorBtns:new Map,clockSweepBtns:new Map,clockReadoutEl:null,primaryActionBtn:null,espressoProgressTrackEl:null,espressoProgressFillEl:null,sliderInput:null,sliderPctEl:null,isDraggingSlider:!1,weatherReadoutEl:null,portalLinks:[],lastLang:null,lastHearthStage:null,lastVinylMood:null,lastMirrorMode:null,lastClockSweep:null,lastEspressoShow:null,lastEspressoReady:null,lastSliderPct:-1},_=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-btn prop-inspector__btn`,n.innerHTML=`${e}<span data-role="btn-text"></span>`,n.addEventListener(`click`,t),g.primaryActionBtn=n,n};if(n===`Prop_Fireplace`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let t of es){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.hearthStage=String(t),n.addEventListener(`click`,()=>Re(t)),e.appendChild(n),g.hearthBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Vinyl_Player`){h.appendChild(_(Ns,()=>t.onTriggerProp(`Prop_Vinyl_Player`)));let e=document.createElement(`div`);e.className=`telemetry-mood-chips is-visible prop-inspector__chips`,e.setAttribute(`role`,`group`);for(let t of ts){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-chip-btn`,n.dataset.vinylMood=t,n.addEventListener(`click`,()=>ze(t)),e.appendChild(n),g.vinylMoodBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Espresso_Bar`){h.appendChild(_(Is,()=>t.onTriggerProp(`Prop_Espresso_Bar`)));let e=document.createElement(`div`);e.className=`espresso-progress-track prop-inspector__progress`,e.setAttribute(`role`,`progressbar`),e.setAttribute(`aria-valuemin`,`0`),e.setAttribute(`aria-valuemax`,`100`);let n=document.createElement(`div`);n.className=`espresso-progress-fill`,e.appendChild(n),g.espressoProgressTrackEl=e,g.espressoProgressFillEl=n,h.appendChild(e)}else if(n===`Prop_Wellness_Mirror`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let n of ns){let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.dataset.mirrorMode=String(n),r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wellness_Mirror`,n)),e.appendChild(r),g.mirrorBtns.set(n,r)}h.appendChild(e)}else if(n===`Prop_Wall_Clock`){let e=document.createElement(`span`);e.className=`prop-inspector__clock-readout tabular-nums`,e.textContent=hs(new Date,!0),g.clockReadoutEl=e;let n=document.createElement(`div`);n.className=`telemetry-segmented prop-inspector__segmented`,n.setAttribute(`role`,`group`);let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!0));let i=document.createElement(`button`);i.type=`button`,i.className=`telemetry-seg-btn`,i.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!1)),n.append(r,i),g.clockSweepBtns.set(`sweep`,r),g.clockSweepBtns.set(`tick`,i),h.append(e,n)}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){let e=document.createElement(`div`);e.className=`prop-inspector__slider-wrap`;let r=document.createElement(`input`);r.type=`range`,r.className=`season-slider`,r.min=`0`,r.max=`100`,r.step=`1`,r.style.flex=`1`,r.style.background=n===`Prop_Main_Dimmer`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`;let i=document.createElement(`span`);i.className=`prop-inspector__slider-pct tabular-nums`,r.addEventListener(`pointerdown`,()=>{g.isDraggingSlider=!0}),r.addEventListener(`pointerup`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`pointercancel`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`blur`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`input`,()=>{let e=ss(Number(r.value),0,100);i.textContent=`${Math.round(e)}%`,t.onSetPropValue(n,e/100)}),r.addEventListener(`change`,()=>{g.isDraggingSlider=!1;let e=ss(Number(r.value),0,100);t.onSetPropValue(n,e/100)}),g.sliderInput=r,g.sliderPctEl=i,e.append(r,i),h.appendChild(e)}else if(n===`Prop_Weather_Station`){let e=document.createElement(`span`);e.className=`prop-inspector__weather tabular-nums`,g.weatherReadoutEl=e,h.append(e,_(Ws,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),sr()}))}else if(i.portals.length>0){n===`Prop_Pill_Box`?h.appendChild(_(Vs,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday))):n===`Prop_Dumbbells`&&h.appendChild(_(Hs,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged)));for(let e of i.portals){let t=An(e);t.el.classList.add(`telemetry-portal-link--primary`,`prop-inspector__portal`),g.portalLinks.push(t),h.appendChild(t.el)}}else{let e={Prop_Front_Door:Us,Prop_Patio_Door:Us,Prop_Desk_Lamp:Ps,Prop_Bedside_Lamp:Ps,Prop_Garden_Lights:Gs,Prop_Atrium_Pendant:Fs,Prop_Terrace_Tub:zs,Prop_String_Lights:Bs};h.appendChild(_(e[n]??Gs,()=>t.onTriggerProp(n)))}return a.append(o,s,h),g.disposeSwipe=ac({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>M,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{Le(null)}}),zn(g,r),g},zn=(e,t)=>{let{propName:n}=e,i=le[n],a=cs(t),o=t.lang===`zh`,s=e.lastLang!==t.lang;if(s){let a=Yo(n,t.lang);e.zoneBadgeEl.textContent=nc(i.areaId,t.lang,r),e.titleEl.textContent=a,e.rootEl.setAttribute(`aria-label`,`${$s(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`)}: ${a}`),e.closeLabelEl.textContent=$s(r,`delight.return`,t.lang,`返回`,`Return`),e.closeBtn.setAttribute(`aria-label`,o?`結束近距檢視並返回 (Esc)`:`Exit prop inspector (Esc)`),e.sheetHandleEl.title=$s(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)}if(n===`Prop_Fireplace`){if(e.lastHearthStage!==a.hearthStage||s){e.lastHearthStage=a.hearthStage;for(let[n,r]of e.hearthBtns){let e=a.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Wo(n,t.lang))}}}else if(n===`Prop_Vinyl_Player`){let n=!!(t.vinylPlaying||t.audioEnabled);if(Mn(e.primaryActionBtn??void 0,n?o?`暫停黑膠`:`Pause Vinyl`:o?`播放黑膠`:`Play Vinyl`,n),e.lastVinylMood!==a.vinylMood||s){e.lastVinylMood=a.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=a.vinylMood===n;r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Go(n,t.lang))}}}else if(n===`Prop_Espresso_Bar`){let n=Math.round(a.espressoBrewProgress*100),i=a.espressoBrewing?`${$s(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${n}%`:a.espressoCupReady?$s(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):$s(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Mn(e.primaryActionBtn??void 0,i,a.espressoBrewing||a.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=a.espressoBrewing||a.espressoCupReady,r=a.espressoCupReady&&!a.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==r&&(e.lastEspressoReady=r,e.espressoProgressTrackEl.classList.toggle(`is-ready`,r));let i=a.espressoBrewing?n:a.espressoCupReady?100:0,o=`${i}%`;e.espressoProgressFillEl.style.width!==o&&(e.espressoProgressFillEl.style.width=o,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(i)))}}else if(n===`Prop_Wellness_Mirror`){if(e.lastMirrorMode!==a.wellnessMirrorMode||s){e.lastMirrorMode=a.wellnessMirrorMode;for(let[n,r]of e.mirrorBtns){let e=a.wellnessMirrorMode===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=Ko(n,t.lang))}}}else if(n===`Prop_Wall_Clock`){if(e.clockReadoutEl){let t=String(Math.floor(Date.now()/1e3));(t!==j||s)&&(j=t,e.clockReadoutEl.textContent=`HK ${hs(new Date,!0)}`)}let n=e.clockSweepBtns.get(`sweep`),r=e.clockSweepBtns.get(`tick`);n&&r&&(e.lastClockSweep!==a.clockSmoothSweep||s)&&(e.lastClockSweep=a.clockSmoothSweep,n.classList.toggle(`is-active`,a.clockSmoothSweep),n.classList.toggle(`is-cyan`,a.clockSmoothSweep),n.setAttribute(`aria-pressed`,a.clockSmoothSweep?`true`:`false`),r.classList.toggle(`is-active`,!a.clockSmoothSweep),r.classList.toggle(`is-amber`,!a.clockSmoothSweep),r.setAttribute(`aria-pressed`,a.clockSmoothSweep?`false`:`true`),s&&(n.textContent=qo(!0,t.lang),r.textContent=qo(!1,t.lang)))}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){if(e.sliderInput&&e.sliderPctEl&&!e.isDraggingSlider){let r=Math.round((n===`Prop_Main_Dimmer`?t.mainLightDimmer:t.loftBlindsOpen)*100);e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}}else if(n===`Prop_Weather_Station`){if(e.weatherReadoutEl){let n=`${o?t.weather.locationZh:t.weather.locationEn} · ${Math.round(t.weather.tempC)}°C · ${Math.round(t.weather.humidityPct)}%`;e.weatherReadoutEl.textContent!==n&&(e.weatherReadoutEl.textContent=n)}let n=m>0&&Date.now()<m;Mn(e.primaryActionBtn??void 0,n?o?`已同步 ✓`:`Synced ✓`:o?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}else if(i.portals.length>0){if(n===`Prop_Pill_Box`?Mn(e.primaryActionBtn??void 0,t.pillTakenToday?o?`今日已服藥 ✓`:`Dose Taken ✓`:o?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday):n===`Prop_Dumbbells`&&Mn(e.primaryActionBtn??void 0,t.workoutSessionLogged?o?`今日已訓練 ✓`:`Workout Logged ✓`:o?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged),s)for(let t of e.portalLinks){let e=o?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}}else if(e.primaryActionBtn){let r={Prop_Front_Door:t.frontDoorOpen,Prop_Patio_Door:t.patioDoorOpen,Prop_Desk_Lamp:t.deskLampOn,Prop_Bedside_Lamp:t.bedsideLampOn,Prop_Garden_Lights:t.gardenLightsOn,Prop_Atrium_Pendant:a.atriumPendantOn,Prop_Terrace_Tub:a.terraceTubOn,Prop_String_Lights:a.stringLightsOn};Mn(e.primaryActionBtn,ic(n,t),!!r[n])}e.lastLang=t.lang},Bn=e=>{if(!Pn||typeof document>`u`)return;let t=cs(e).inspectingProp,n=t!==null;V!==n&&(V=n,document.body.classList.toggle(`has-prop-inspector`,n)),t?(oe!==!0&&(oe=!0,Pn.classList.add(`is-open`)),!Ln||Ln.propName!==t?(Ln&&(Ln.disposeSwipe(),Ln.rootEl.remove()),Ln=Rn(t,e),Pn.appendChild(Ln.rootEl)):zn(Ln,e)):(Ln&&=(Ln.disposeSwipe(),Ln.rootEl.remove(),null),oe!==!1&&(oe=!1,Pn.classList.remove(`is-open`)))},Vn=null,Hn=null,Un=null,Wn=null,Gn=``,Kn=0,qn=e=>{if(!s||typeof document>`u`)return;let n=e,i=M&&(e.openCardAreaId!==null||f),a=e.portalModalProp===null&&(n.inspectingProp??null)===null&&!i?e.nearbyProp:null;if(!a){Vn&&(Vn.remove(),Vn=null,Hn=null,Un=null),Wn=null,Gn=``;return}Vn||(Vn=document.createElement(`button`),Vn.type=`button`,Vn.className=`prompt-pill`,Vn.addEventListener(`pointerdown`,e=>{e.stopPropagation(),e.pointerType===`touch`&&Wn&&(Kn=performance.now(),t.onTriggerProp(Wn))}),Vn.addEventListener(`click`,e=>{e.stopPropagation(),performance.now()-Kn<450||Wn&&t.onTriggerProp(Wn)}),Hn=document.createElement(`span`),Hn.className=`prompt-pill__key prompt-key`,Hn.setAttribute(`aria-hidden`,`true`),Un=document.createElement(`span`),Un.className=`prompt-pill__text`,Vn.append(Hn,Un),s.appendChild(Vn)),Wn=a;let o=ic(a,e);Hn&&Hn.textContent!==`E`&&(Hn.textContent=`E`),Un&&Un.textContent!==o&&(Un.textContent=o);let c=N||M?`${$s(r,`mobile.tapToInteract`,e.lang,`輕點互動`,`Tap to interact`)} · ${o}`:`[E] ${o}`;Gn!==c&&(Gn=c,Vn.setAttribute(`aria-label`,c))},Jn=null,Yn=null,Xn=null,Zn=null,Qn=null,$n=()=>{e.getState().portalModalProp!==null&&e.setState({portalModalProp:null})},er=e=>{if(Jn&&Qn){if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),$n();else if(e.key===`Tab`){let t=Qn.querySelector(`.portal-modal`);if(!t)return;let n=Array.from(t.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`));if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey?a!==r&&t.contains(a)||(e.preventDefault(),i.focus()):a!==i&&t.contains(a)||(e.preventDefault(),r.focus())}}},tr=e=>{if(!Zn||!Jn)return;let t=e.lang===`zh`;Jn===`Prop_Pill_Box`?(Zn.textContent=e.pillTakenToday?t?`今日已服藥 ✓`:`Dose Taken Today ✓`:t?`標記今日已服藥`:`Mark Dose Taken`,Zn.setAttribute(`aria-pressed`,e.pillTakenToday?`true`:`false`)):Jn===`Prop_Dumbbells`&&(Zn.textContent=e.workoutSessionLogged?t?`今日已記錄訓練 ✓`:`Workout Logged ✓`:t?`記錄今日訓練`:`Log Workout Session`,Zn.setAttribute(`aria-pressed`,e.workoutSessionLogged?`true`:`false`))},nr=n=>{if(!c||typeof document>`u`)return;let r=n.portalModalProp;if(!r){if(Jn!==null){Jn=null,Yn=null,Zn=null,Qn=null,c.classList.remove(`is-open`),c.textContent=``,window.removeEventListener(`keydown`,er,!0);let e=Xn;Xn=null,e&&e.isConnected&&e.focus()}return}if(Jn===r&&Yn===n.lang){tr(n);return}Jn===null&&(Xn=document.activeElement instanceof HTMLElement?document.activeElement:null,window.addEventListener(`keydown`,er,!0)),Jn=r,Yn=n.lang,Zn=null;let i=le[r],a=G[i.areaId],o=n.lang===`zh`;c.textContent=``,c.classList.add(`is-open`);let s=document.createElement(`div`);s.className=`portal-modal-backdrop`,s.addEventListener(`click`,e=>{e.target===s&&$n()}),Qn=s;let l=document.createElement(`div`);l.className=`portal-modal`,l.style.overflow=`hidden`,l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`portal-modal-title`),l.setAttribute(`aria-describedby`,`portal-modal-desc`);let u=document.createElement(`div`);u.style.maxHeight=`calc(min(86dvh, 640px) - 48px)`,u.style.overflowY=`auto`,u.style.overflowX=`hidden`,u.style.padding=`6px`,u.style.margin=`-6px`;let d=document.createElement(`header`);d.className=`portal-modal__header`;let f=document.createElement(`div`),p=document.createElement(`p`);p.className=`portal-modal__eyebrow`,p.textContent=o?`${a.labelZh} · ChillPark 應用入口`:`${a.labelEn} · ChillPark Ecosystem`;let m=document.createElement(`h2`);m.id=`portal-modal-title`,m.className=`portal-modal__title`,m.textContent=Yo(r,n.lang),f.append(p,m);let h=document.createElement(`button`);h.type=`button`,h.className=`portal-modal__close`,h.setAttribute(`aria-label`,o?`關閉視窗`:`Close portal`),h.innerHTML=Os,h.addEventListener(`click`,$n),d.append(f,h);let g=document.createElement(`p`);g.id=`portal-modal-desc`,g.className=`portal-modal__desc`,g.textContent=r===`Prop_Study_PC`?o?`透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。`:`Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.`:r===`Prop_Pill_Box`?o?`在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。`:`Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.`:r===`Prop_Dumbbells`?o?`在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。`:`Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.`:o?i.promptZh:i.promptEn;let _=document.createElement(`div`);_.className=`portal-app-grid`;for(let e of i.portals){let t=os[e.id],n=document.createElement(`a`);n.className=`portal-app-card`,n.href=e.url;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.justifyContent=`space-between`,r.style.gap=`8px`;let i=document.createElement(`span`);i.className=`portal-app-card__name`,i.textContent=o?e.labelZh:e.labelEn,r.appendChild(i),r.insertAdjacentHTML(`beforeend`,ks);let a=document.createElement(`span`);a.className=`portal-app-card__meta`,a.style.lineHeight=`1.45`,a.textContent=o?t.descZh:t.descEn;let s=document.createElement(`span`);s.className=`portal-app-card__meta`,s.style.color=`var(--color-cyan-300)`,s.style.fontFamily=`var(--font-mono)`,s.textContent=o?t.badgeZh:t.badgeEn,n.append(r,a,s),_.appendChild(n)}let v=document.createElement(`div`);v.className=`portal-modal__actions`,(r===`Prop_Pill_Box`||r===`Prop_Dumbbells`)&&(Zn=document.createElement(`button`),Zn.type=`button`,Zn.className=`portal-modal__btn`,Zn.addEventListener(`click`,()=>{let n=e.getState();r===`Prop_Pill_Box`?t.onSetPropValue(`Prop_Pill_Box`,!n.pillTakenToday):t.onSetPropValue(`Prop_Dumbbells`,!n.workoutSessionLogged)}),v.appendChild(Zn),tr(n));let y=document.createElement(`button`);y.type=`button`,y.className=`portal-modal__btn`,y.textContent=o?`留於小屋`:`Stay in Cabin`,y.addEventListener(`click`,$n),v.appendChild(y);let b=i.portals[0];if(b){let e=document.createElement(`a`);e.className=`portal-modal__btn portal-modal__btn--primary`,e.href=b.url,e.textContent=o?`前往 ${b.labelZh}`:`Open ${b.labelEn}`,e.insertAdjacentHTML(`beforeend`,ks),v.appendChild(e)}u.append(d,g,_,v),l.appendChild(u),s.appendChild(l),c.appendChild(s),h.focus()},rr=(e=Date.now())=>{let t=Math.floor(e/1e3);if(t===D)return;D=t;let n=Math.floor(t/60),r=n!==O||k===``,i=Ln!==null&&Ln.propName===`Prop_Wall_Clock`&&Ln.clockReadoutEl!==null;if(!r&&!i)return;let a=new Date(e);if(r){O=n;let e=ms(a);Et&&A!==e&&(A=e,Et.textContent=e);let t=hs(a);k!==t&&(k=t,jt&&(jt.textContent=t),En?.studyClockBadgeEl&&(En.studyClockBadgeEl.textContent=t))}if(i&&Ln?.clockReadoutEl){let e=String(t);e!==j&&(j=e,Ln.clockReadoutEl.textContent=`HK ${hs(a,!0)}`)}},ir=(e,t)=>{let n=e,i=!!n.cinemaTourActive,a=e.lang===`zh`;if(Gt&&Kt&&qt&&(C!==i||t)){C!==i&&(Kt.innerHTML=i?Js:qs,C=i),Gt.classList.toggle(`is-active`,i),Gt.setAttribute(`aria-pressed`,i?`true`:`false`);let t=i?$s(r,`delight.stopTour`,e.lang,`停止巡遊`,`Stop Tour`):$s(r,`delight.cinemaTour`,e.lang,`四季巡遊`,`Cinema Tour`),n=i?$s(r,`delight.stopTourTooltip`,e.lang,`停止四季巡遊 (T / Esc)`,`Stop Cinema Tour (T / Esc)`):$s(r,`delight.cinemaTourTooltip`,e.lang,`啟動四季建築巡遊 (T)`,`Start 4-Season Cinema Tour (T)`);qt.textContent=t,Gt.setAttribute(`aria-label`,n),Gt.title=n}if(Jt&&t){let t=$s(r,`delight.postcardTooltip`,e.lang,`擷取純淨 3D 明信片 PNG`,`Capture clean 3D postcard PNG`);Jt.setAttribute(`aria-label`,t),Jt.title=t}let o=Array.isArray(n.discoveredProps)?n.discoveredProps:[],s=o.length;if(o!==w||s!==T||e.lang!==E){w=o,T=s,E=e.lang;let t=new Set(o),n=t.size,i=`${n} / ${$o}`,c=ss(Math.round(n/$o*100),0,100);if(Xt&&(Xt.textContent=i),Zt&&(Zt.classList.toggle(`is-complete`,n>=$o),Zt.classList.toggle(`has-progress`,n>0)),Yt){let t=`${$s(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)} ${i}`;Yt.setAttribute(`aria-label`,t),Yt.title=t}$t&&($t.textContent=$s(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)),en&&(en.textContent=i),nn&&(nn.style.width=`${c}%`),tn&&(tn.textContent=$s(r,`delight.discoveryHint`,e.lang,`點擊任何項目即可近距檢視`,`Select any prop to inspect up close`)),rn&&rn.setAttribute(`aria-label`,a?`關閉探索清單`:`Close discovery list`);for(let n of rs){let i=sn.get(n);i&&(i.textContent=nc(n,e.lang,r));let a=as[n],o=0;for(let n of a){let r=t.has(n);r&&(o+=1);let i=ln.get(n);i&&(i.btn.classList.toggle(`is-discovered`,r),i.nameEl.textContent=Yo(n,e.lang))}let s=cn.get(n);s&&(s.textContent=`${o}/${a.length}`)}}},ar=(e,t,n,r)=>{switch(e){case`living`:{let e=Math.round(t.mainLightDimmer*100),r=Math.round((n.espressoBrewProgress??0)*100),i=n.hearthStage??(t.fireplaceOn?2:0),a=n.atriumPendantOn??!0?1:0,o=t.vinylPlaying||t.audioEnabled?1:0,s=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0,c=+!!n.espressoBrewing,l=+!!n.espressoCupReady;return e|i<<7|a<<9|o<<10|s<<11|c<<13|r<<14|l<<21}case`study`:return(n.clockSmoothSweep??!0?1:0)|(t.deskLampOn?2:0);case`loft`:return Math.round(t.loftBlindsOpen*100)|(t.bedsideLampOn?128:0)|(t.pillTakenToday?256:0)|(n.terraceTubOn??!0?512:0);case`wellness`:return(n.wellnessMirrorMode??1)|(t.workoutSessionLogged?4:0);case`deck`:{let e=+(m>0&&r<m);return(n.terraceTubOn??!0?1:0)|(n.stringLightsOn??!0?2:0)|(t.patioDoorOpen?4:0)|(t.gardenLightsOn?8:0)|e<<4}}},or=(e,t,n,r)=>{switch(e){case`Prop_Fireplace`:return n.hearthStage??(t.fireplaceOn?2:0);case`Prop_Vinyl_Player`:{let e=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0;return(t.vinylPlaying||t.audioEnabled?1:0)|e<<1}case`Prop_Espresso_Bar`:return+!!n.espressoBrewing|Math.round((n.espressoBrewProgress??0)*100)<<1|(n.espressoCupReady?256:0);case`Prop_Wellness_Mirror`:return n.wellnessMirrorMode??1;case`Prop_Wall_Clock`:return n.clockSmoothSweep??!0?1:0;case`Prop_Main_Dimmer`:return Math.round(t.mainLightDimmer*100);case`Prop_Loft_Blinds`:return Math.round(t.loftBlindsOpen*100);case`Prop_Weather_Station`:return+(m>0&&r<m)|(t.weather.source===`open-meteo`?2:0);case`Prop_Pill_Box`:return+!!t.pillTakenToday;case`Prop_Dumbbells`:return+!!t.workoutSessionLogged;case`Prop_Front_Door`:return+!!t.frontDoorOpen;case`Prop_Patio_Door`:return+!!t.patioDoorOpen;case`Prop_Desk_Lamp`:return+!!t.deskLampOn;case`Prop_Bedside_Lamp`:return+!!t.bedsideLampOn;case`Prop_Garden_Lights`:return+!!t.gardenLightsOn;case`Prop_Atrium_Pendant`:return n.atriumPendantOn??!0?1:0;case`Prop_Terrace_Tub`:return n.terraceTubOn??!0?1:0;case`Prop_String_Lights`:return n.stringLightsOn??!0?1:0;case`Prop_Study_PC`:return 1}},sr=()=>{if(u)return;let t=e.getState(),n=t,i=Date.now();rr(i);let a=n.inspectingProp??null,s=!!n.cinemaTourActive,c=Array.isArray(n.discoveredProps)?n.discoveredProps:[],l=c.length,d=p?X:Math.round(ss(t.seasonValue,0,3.99)*100),m=t.openCardAreaId,h=m?t.areas[m]:null,g=h?h.tempC:NaN,_=h?h.humidityPct:NaN,C=h?h.statusTextEn:``,w=h?h.statusTextZh:``,T=m?ar(m,t,n,i):-1,E=a?or(a,t,n,i):-1;if(de&&fe===t.lang&&pe===t.qualityMode&&me===t.season&&he===t.timeOfDay&&ge===t.viewMode&&J===t.activeAreaId&&_e===m&&Y===f&&ve===t.nearbyProp&&ye===t.portalModalProp&&be===a&&xe===t.audioEnabled&&Se===t.vinylPlaying&&Ce===s&&we===t.weather&&Te===c&&Ee===l&&X===d&&De===M&&Oe===N&&(m===null||ke===g&&Ae===_&&je===C&&Me===w&&Ne===T)&&(a===null||Pe===E)&&(t.portalModalProp===null||Fe===t.pillTakenToday&&Ie===t.workoutSessionLogged))return;de=!0,fe=t.lang,pe=t.qualityMode,me=t.season,he=t.timeOfDay,ge=t.viewMode,J=t.activeAreaId,_e=m,Y=f,ve=t.nearbyProp,ye=t.portalModalProp,be=a,xe=t.audioEnabled,Se=t.vinylPlaying,Ce=s,we=t.weather,Te=c,Ee=l,X=d,De=M,Oe=N,ke=g,Ae=_,je=C,Me=w,Ne=T,Pe=E,Fe=t.pillTakenToday,Ie=t.workoutSessionLogged;let D=t.lang===`zh`,O=t.viewMode===`interior`,k=m!==null,A=M&&(k||a!==null||f),j=M&&(k||f);if(typeof document<`u`){let e=document.documentElement;if(L!==t.season&&(L=t.season,e.dataset.season!==t.season&&(e.dataset.season=t.season)),R!==t.timeOfDay){R=t.timeOfDay,e.dataset.time!==t.timeOfDay&&(e.dataset.time=t.timeOfDay);let n=document.getElementById(`meta-theme-color`)??document.querySelector(`meta[name="theme-color"]`);if(n){let e=t.timeOfDay===`day`?`#1a2230`:`#08090d`;n.getAttribute(`content`)!==e&&n.setAttribute(`content`,e)}}if(ne!==t.lang){ne=t.lang,e.dataset.lang!==t.lang&&(e.dataset.lang=t.lang);let n=D?`zh-Hant-HK`:`en`;e.lang!==n&&(e.lang=n)}z!==t.qualityMode&&(z=t.qualityMode,e.dataset.quality!==t.qualityMode&&(e.dataset.quality=t.qualityMode)),B!==k&&(B=k,document.body.classList.toggle(`has-open-card`,k)),H!==O&&(H=O,document.body.classList.toggle(`is-interior-mode`,O)),re!==A&&(re=A,document.body.classList.toggle(`is-mobile-sheet-open`,A)),U!==j&&(U=j,Ge&&(Ge.classList.toggle(`is-open`,j),Ge.classList.toggle(`is-visible`,j),Ge.setAttribute(`aria-hidden`,j?`false`:`true`),!j&&Ge.style.opacity!==``&&(Ge.style.opacity=``)))}let P=t.lang!==y;if(t.weather!==se||P){se=t.weather;let e=Sr(t.weather.weatherCode,t.weather.isDay),n=t.weather.iconKey??e.iconKey;if(Ot&&n!==v&&(Ot.innerHTML=vs(n),v=n),kt){let e=`${Math.round(t.weather.tempC)}°C`;kt.textContent!==e&&(kt.textContent=e)}if(At){let e=`${Math.round(t.weather.humidityPct)}%`;At.textContent!==e&&(At.textContent=e)}if(Dt){let n=`${D?t.weather.locationZh:t.weather.locationEn} · ${D?t.weather.conditionZh??e.labelZh:t.weather.conditionEn??e.labelEn} (${t.weather.source===`open-meteo`?D?`即時`:`Live`:D?`模擬`:`Ambient`})`;Dt.title!==n&&(Dt.title=n)}}if(ie!==M){ie=M,mn&&(mn.hidden=!M);for(let[e,t]of Nt)M?(delete t.dataset.viewMode,delete t.dataset.view,t.dataset.topViewMode=e):(t.dataset.viewMode=e,t.dataset.view=e,delete t.dataset.topViewMode);for(let[e,t]of hn)M?(t.dataset.viewMode=e,t.dataset.view=e):(delete t.dataset.viewMode,delete t.dataset.view)}if(K!==t.viewMode||P){K=t.viewMode;for(let[e,n]of Nt){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),P&&(n.textContent=tc(e,t.lang,r))}for(let[e,n]of hn){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),P&&(n.textContent=tc(e,t.lang,r))}}if(Pt&&(b!==t.timeOfDay||P)){let e=t.timeOfDay===`day`;b!==t.timeOfDay&&(Pt.innerHTML=e?Cs:ws,b=t.timeOfDay),Pt.classList.toggle(`is-active`,e),Pt.setAttribute(`aria-pressed`,e?`true`:`false`);let n=e?D?`切換為夜間模式`:`Switch to Night Mode`:D?`切換為日間模式`:`Switch to Day Mode`;Pt.setAttribute(`aria-label`,n),Pt.title=n}if(Ft&&(x!==t.audioEnabled||P)){x!==t.audioEnabled&&(Ft.innerHTML=t.audioEnabled?Ts:Es,x=t.audioEnabled),Ft.classList.toggle(`is-active`,t.audioEnabled),Ft.setAttribute(`aria-pressed`,t.audioEnabled?`true`:`false`);let e=t.audioEnabled?D?`靜音四季氛圍音效`:`Mute Ambient Soundscape`:D?`開啟四季氛圍音效`:`Play Ambient Soundscape`;Ft.setAttribute(`aria-label`,e),Ft.title=e}if(It&&(S!==t.qualityMode||P)){let e=t.qualityMode===`ultra`;if(S!==t.qualityMode&&Lt&&(Lt.innerHTML=e?Qs:Zs),S=t.qualityMode,It.classList.toggle(`is-active`,e),It.classList.toggle(`is-eco`,!e),It.dataset.qualityMode=t.qualityMode,It.setAttribute(`aria-pressed`,e?`true`:`false`),Rt){let n=$s(r,e?`hud.qualityUltra`:`hud.qualityEco`,t.lang,e?`精細`:`流暢`,e?`Ultra`:`Eco`);Rt.textContent!==n&&(Rt.textContent=n)}let n=$s(r,`hud.qualityAria`,t.lang,`切換畫質模式（流暢／精細）`,`Toggle graphics quality (Eco / Ultra)`);It.setAttribute(`aria-label`,n),It.title=n}if(P&&zt&&Bt&&Vt){Bt.style.opacity=D?`1`:`0.45`,Vt.style.opacity=D?`0.45`:`1`;let e=D?`切換至英文 (EN)`:`Switch to Traditional Chinese (中)`;zt.setAttribute(`aria-label`,e),zt.title=e}if(P&&Ht){let e=D?`展開四季與房間控制`:`Toggle season & room controls`;Ht.setAttribute(`aria-label`,e),Ht.title=e}if(ir(t,P),q!==t.season||P){q=t.season;for(let[e,n]of _n){let i=t.season===e;n.btn.classList.toggle(`is-active`,i),n.btn.setAttribute(`aria-pressed`,i?`true`:`false`),P&&(n.labelEl.textContent=ec(e,t.lang,r))}}if(vn&&!p){let e=(d/100).toFixed(2);vn.value!==e&&(vn.value=e),P&&vn.setAttribute(`aria-label`,D?`連續四季過渡滑桿`:`Continuous 4-season transition slider`)}let F=m??t.activeAreaId,I=t.viewMode!==`interior`&&F===null,ee=I?`exterior`:F;if(ce!==ee||P){ce=ee;for(let[e,n]of bn){let i=e===`exterior`?I:F===e;if(n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),P){let i=nc(e,t.lang,r);n.textContent=rc(e,t.lang,r),n.title=i,n.setAttribute(`aria-label`,i)}}}if(xn){let e=t.viewMode===`interior`;ue!==e&&(ue=e,xn.classList.toggle(`is-visible`,e),xn.setAttribute(`aria-hidden`,e?`false`:`true`),xn.style.pointerEvents=e?`auto`:`none`),P&&(Sn&&(Sn.textContent=D?`移動`:`Move`),Cn&&(Cn.textContent=D?`環視`:`Look`),wn&&(wn.textContent=D?`互動`:`Interact`),Tn&&(Tn.textContent=D?`返回`:`Exit`))}P&&(Mt?.setAttribute(`aria-label`,D?`視角模式`:`View Mode`),mn?.setAttribute(`aria-label`,D?`視角模式`:`View Mode`),gn?.setAttribute(`aria-label`,D?`四季切換`:`Seasons`),yn?.setAttribute(`aria-label`,D?`快速跳轉房間`:`Cabin Areas`),an&&(an.title=$s(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)),qe&&qe.setAttribute(`aria-label`,$s(r,`mobile.joystickAria`,t.lang,`移動方向搖桿`,`Movement joystick`)),Z&&(Z.textContent=$s(r,`mobile.interiorHint`,t.lang,`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,`Left stick to move · Drag to look · Tap objects`)));let te=k||a!==null||f||t.portalModalProp!==null,V=O&&(M||N)&&!te;if(V||Ct(),Ke){let e=!V;ae!==e&&(ae=e,Ke.setAttribute(`aria-hidden`,e?`true`:`false`))}!O||te?(lt(),O||(W=t.viewMode)):(W!==`interior`&&(M||N)&&ut(),W=t.viewMode),y=t.lang,o&&typeof document<`u`&&(m?!En||En.areaId!==m?(En&&(En.disposeSwipe(),En.rootEl.remove()),En=jn(m,t),o.appendChild(En.rootEl)):Nn(En,t):En&&=(En.disposeSwipe(),En.rootEl.remove(),null)),Bn(t),qn(t),nr(t)};typeof window<`u`&&(_=window.setInterval(()=>rr(),15e3));let cr=e.subscribe(sr);return F=!0,rr(),sr(),{update:()=>{sr()},dispose:()=>{if(!u){if(u=!0,cr(),typeof window<`u`&&window.removeEventListener(`resize`,I),P){try{P.removeEventListener(`change`,ee)}catch{}P=null}_!==null&&typeof window<`u`&&(window.clearInterval(_),_=null),h!==null&&typeof window<`u`&&(window.clearTimeout(h),h=null),g!==null&&typeof window<`u`&&(window.clearTimeout(g),g=null),lt(),Ct(),on&&=(on(),null),En&&En.disposeSwipe(),Ln&&Ln.disposeSwipe(),typeof document<`u`&&(document.removeEventListener(`pointerdown`,dn,!0),document.removeEventListener(`visibilitychange`,Tt),document.body.classList.remove(`has-open-card`,`has-prop-inspector`,`is-interior-mode`,`is-mobile-sheet-open`)),typeof window<`u`&&(window.removeEventListener(`keydown`,er,!0),window.removeEventListener(`keydown`,fn,!0),window.removeEventListener(`blur`,wt)),i&&(i.textContent=``),a&&(a.classList.remove(`is-open`),a.textContent=``),Ge&&=(Ge.remove(),null),Ke&&(Ke.remove(),Ke=null,qe=null,Je=null),Z&&=(Z.remove(),null),Wt&&=(Wt.remove(),null),He&&(He.remove(),He=null,Ue=null),Pn&&=(Pn.classList.remove(`is-open`),In?Pn.remove():Pn.textContent=``,null),xn&&=(xn.remove(),null),o&&(o.textContent=``),s&&(s.textContent=``),c&&(c.classList.remove(`is-open`),c.textContent=``),En=null,Ln=null,Jn=null,Xn=null}}}}function sc(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return{hearthStage:r,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoCupReady:!!t.espressoCupReady,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:a,stringLightsOn:t.stringLightsOn??!0}}var cc=`http://www.w3.org/2000/svg`,lc=160,uc=150,dc=2.3,fc=`minimap-scoped-styles`,pc=.02,mc=.02;function hc(e,t){let n=Math.abs(e-t)%(Math.PI*2);return n>Math.PI&&(n=Math.PI*2-n),n}function gc(e,t){let n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return+!!e.areas.living.lightOn|(e.areas.study.lightOn?2:0)|(e.areas.wellness.lightOn?4:0)|(e.areas.loft.lightOn?8:0)|(e.areas.deck.lightOn?16:0)|(e.fireplaceOn?32:0)|r<<6|(e.vinylPlaying?256:0)|(t.atriumPendantOn??!0?512:0)|(t.espressoBrewing?1024:0)|(t.espressoCupReady?2048:0)|(e.deskLampOn?4096:0)|(e.bedsideLampOn?8192:0)|(t.terraceTubOn??!0?16384:0)|a<<15|(e.gardenLightsOn?131072:0)|(t.stringLightsOn??!0?262144:0)|(e.frontDoorOpen?524288:0)|(e.patioDoorOpen?1048576:0)|(e.workoutSessionLogged?2097152:0)|(e.pillTakenToday?4194304:0)|(e.reducedMotion?8388608:0)}var _c=0,vc={living:{zh:`客廳`,en:`LIV`,posXZ:[-2.75,-1.65],fontSize:8.8},study:{zh:`書房`,en:`STD`,posXZ:[2.15,-1.35],fontSize:8.6},wellness:{zh:`訓練`,en:`WLN`,posXZ:[1.95,1.38],fontSize:8},loft:{zh:`閣樓`,en:`LOFT`,posXZ:[2.45,-1.35],fontSize:8.6},deck:{zh:`露台`,en:`DECK`,posXZ:[.4,3.65],fontSize:8.4}},yc={zh:`天台`,en:`TER`,posXZ:[-2.9,-1.75],fontSize:7.8},bc=[`living`,`study`,`wellness`,`deck`],xc=[`living`,`study`,`wellness`,`loft`,`deck`];function Sc(e,t){let[n,r]=oe(e,t);return[Cc(n*lc),Cc(r*uc)]}function Cc(e){return Math.round(e*100)/100}function wc(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Tc(e){return e.map(([e,t])=>{let[n,r]=Sc(e,t);return`${n},${r}`}).join(` `)}function Ec(e,t){let[n,r]=Sc(e[0],e[2]),[i,a]=Sc(t[0],t[2]);return{x:String(Math.min(n,i)),y:String(Math.min(r,a)),width:String(Cc(Math.abs(i-n))),height:String(Cc(Math.abs(a-r)))}}function $(e,t){let n=document.createElementNS(cc,e);if(t)for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n}function Dc(){if(_c+=1,typeof document>`u`||document.getElementById(fc))return;let e=document.createElement(`style`);e.id=fc,e.textContent=`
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
`,document.head.appendChild(e)}function Oc(){_c=Math.max(0,_c-1),_c===0&&typeof document<`u`&&document.getElementById(fc)?.remove()}function kc(e){return e===`zh`?`平面雷達`:`RADAR`}function Ac(e,t){let n=G[e];return t===`zh`?`前往 ${n.labelZh}（${n.labelEn}）`:`Jump to ${n.labelEn}`}function jc(e){let t=G[e];return`${t.labelEn} · ${t.labelZh}`}function Mc(e,t){return t===`zh`?e===0?`切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）`:`切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）`:e===0?`Switch floorplan level (current: GF, activate for L2 Loft)`:`Switch floorplan level (current: L2 Loft, activate for GF)`}function Nc(e,t,n){let r=t===0?`GF`:`L2`;return n===`zh`?e?`收合平面雷達 (${r})`:`展開平面雷達 (${r})`:e?`Collapse cabin radar (${r})`:`Open cabin radar (${r})`}function Pc(e,t){if(typeof document>`u`)return{update(){},dispose(){}};let n=document.getElementById(`minimap-root`);if(!n)return{update(){},dispose(){}};Dc(),n.innerHTML=``;let r=e.getState(),i=document.createElement(`div`);i.className=`minimap-shell`,i.setAttribute(`data-level`,`0`),i.setAttribute(`data-mode`,r.viewMode),i.setAttribute(`data-reduced-motion`,String(r.reducedMotion));let a=document.createElement(`div`);a.className=`minimap-box hud-glass`,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,r.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`);let o=document.createElement(`div`);o.className=`minimap-header`;let s=document.createElement(`span`);s.className=`minimap-title`,s.textContent=kc(r.lang);let c=document.createElement(`div`);c.className=`minimap-header__actions`;let l=document.createElement(`button`);l.type=`button`,l.className=`minimap-level-badge`,l.setAttribute(`aria-pressed`,`false`);let u=document.createElement(`span`);u.className=`minimap-level-opt is-current`,u.textContent=`GF`;let d=document.createElement(`span`);d.className=`minimap-level-sep`,d.setAttribute(`aria-hidden`,`true`),d.textContent=`/`;let f=document.createElement(`span`);f.className=`minimap-level-opt`,f.textContent=`L2`,l.append(u,d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`minimap-collapse-btn`,p.textContent=`×`,c.append(l,p),o.append(s,c);let m=document.createElement(`button`);m.type=`button`,m.className=`minimap-mobile-toggle hud-glass`,m.setAttribute(`aria-expanded`,`false`);let h=$(`svg`,{viewBox:`0 0 16 16`,width:14,height:14,fill:`none`,"aria-hidden":`true`});h.append($(`circle`,{cx:8,cy:8,r:6,stroke:`currentColor`,"stroke-width":1.25,opacity:.72}),$(`circle`,{cx:8,cy:8,r:2.8,stroke:`currentColor`,"stroke-width":1,opacity:.45}),$(`path`,{d:`M8 8L12.4 4.4`,stroke:`#2dd4bf`,"stroke-width":1.4,"stroke-linecap":`round`}));let g=document.createElement(`span`);g.className=`minimap-mobile-toggle__dot`,g.setAttribute(`aria-hidden`,`true`);let _=document.createElement(`span`);_.textContent=`GF`,m.append(h,g,_);let v=$(`svg`,{class:`minimap-svg`,viewBox:`-4 -4 168 158`,preserveAspectRatio:`xMidYMid meet`,role:`img`,"aria-label":r.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`}),y=$(`defs`),b=$(`linearGradient`,{id:`minimap-fov-amber`,x1:0,y1:0,x2:0,y2:26,gradientUnits:`userSpaceOnUse`});b.append($(`stop`,{offset:`0%`,"stop-color":`#fbbf24`,"stop-opacity":.5}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":.02}));let x=$(`linearGradient`,{id:`minimap-fov-cyan`,x1:0,y1:0,x2:0,y2:24,gradientUnits:`userSpaceOnUse`});x.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":.36}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":.02}));let S=$(`radialGradient`,{id:`minimap-ember-glow`,cx:`50%`,cy:`50%`,r:`50%`});S.append($(`stop`,{offset:`0%`,"stop-color":`#fffbeb`,"stop-opacity":1}),$(`stop`,{offset:`38%`,"stop-color":`#f59e0b`,"stop-opacity":.72}),$(`stop`,{offset:`100%`,"stop-color":`#f97316`,"stop-opacity":0}));let C=$(`radialGradient`,{id:`minimap-bollard-glow`,cx:`50%`,cy:`50%`,r:`50%`});C.append($(`stop`,{offset:`0%`,"stop-color":`#fde68a`,"stop-opacity":.78}),$(`stop`,{offset:`45%`,"stop-color":`#f59e0b`,"stop-opacity":.25}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":0}));let w=$(`radialGradient`,{id:`minimap-cyan-glow`,cx:`50%`,cy:`50%`,r:`50%`});w.append($(`stop`,{offset:`0%`,"stop-color":`#5eead4`,"stop-opacity":.85}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0}));let T=$(`radialGradient`,{id:`minimap-radar-wash`,cx:`50%`,cy:`50%`,r:`54%`});T.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":1}),$(`stop`,{offset:`62%`,"stop-color":`#2dd4bf`,"stop-opacity":.34}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0})),y.append(b,x,S,C,w,T),v.appendChild(y);let E=$(`g`,{class:`minimap-site-layer`}),D=ae.minimap,O=ae.architecture;E.appendChild($(`polygon`,{class:`minimap-plinth`,points:Tc(D.plinthPolygon)})),E.appendChild($(`circle`,{cx:lc/2,cy:uc/2,r:Cc(Math.max(lc,uc)*.56),fill:`url(#minimap-radar-wash)`,opacity:.05,"pointer-events":`none`}));for(let e of[-4,0,4]){let[t]=Sc(e,0);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:t,y1:0,x2:t,y2:uc}))}for(let e of[-4,0,4]){let[,t]=Sc(0,e);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:0,y1:t,x2:lc,y2:t}))}let k=$(`text`,{class:`minimap-compass`,x:lc/2,y:8});k.textContent=`N`,E.appendChild(k);for(let e of O.trees){let[t,n]=Sc(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Cc(e.crownRadius*5.2)}))}for(let e of O.shrubs){let[t,n]=Sc(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Cc(e.radius*5.5)}))}let A=[];for(let e of O.gardenBollards){let[t,n]=Sc(e.position[0],e.position[2]),r=$(`circle`,{class:`minimap-bollard-ring`,cx:t,cy:n,r:6.2}),i=$(`circle`,{class:`minimap-bollard-dot`,cx:t,cy:n,r:1.4});E.append(r,i),A.push({ring:r,dot:i})}v.appendChild(E);let j={},M={},N=[],P=(e,n,i)=>{if(e.setAttribute(`data-area`,n),i){e.setAttribute(`tabindex`,`0`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,Ac(n,r.lang));let t=$(`title`);t.textContent=jc(n),e.appendChild(t)}let a=e=>{e.stopPropagation()},o=e=>{e.stopPropagation(),Ot&&typeof window<`u`&&window.innerWidth<768&&(Ot=!1,Zt()),t(n,!0)},s=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),Ot&&typeof window<`u`&&window.innerWidth<768&&(Ot=!1,Zt()),t(n,!0))};e.addEventListener(`pointerdown`,a),e.addEventListener(`click`,o),i&&e.addEventListener(`keydown`,s),N.push(()=>{e.removeEventListener(`pointerdown`,a),e.removeEventListener(`click`,o),i&&e.removeEventListener(`keydown`,s)})},F=$(`g`,{class:`minimap-level-layer`,"data-level":`0`}),I=$(`polygon`,{class:`minimap-room`,points:Tc(D.roomPolygons.deck.polygon)});P(I,`deck`,!0),j.deck=I,F.appendChild(I);let ee=$(`polygon`,{class:`minimap-steps`,points:Tc(D.roomPolygons.deck.stepsPolygon)});P(ee,`deck`,!1),F.appendChild(ee);for(let e of O.floors.frontStoneSteps){if(e.id===`step_apron`)continue;let[t,n]=Sc(e.box.min[0],e.box.max[2]),[r]=Sc(e.box.max[0],e.box.max[2]);F.appendChild($(`line`,{x1:t,y1:n,x2:r,y2:n,stroke:`rgba(255, 255, 255, 0.16)`,"stroke-width":.65,"pointer-events":`none`}))}let te=Ec(O.floors.groundCabin.box.min,O.floors.groundCabin.box.max);F.appendChild($(`rect`,{class:`minimap-footprint-bg`,...te}));let L=$(`polygon`,{class:`minimap-room`,points:Tc(D.roomPolygons.living.polygon)});P(L,`living`,!0),j.living=L;let R=$(`polygon`,{class:`minimap-room`,points:Tc(D.roomPolygons.study.polygon)});P(R,`study`,!0),j.study=R;let ne=$(`polygon`,{class:`minimap-room`,points:Tc(D.roomPolygons.wellness.polygon)});P(ne,`wellness`,!0),j.wellness=ne,F.append(L,R,ne);for(let e of O.furnitureFootprints)e.areaId!==`loft`&&F.appendChild($(`rect`,{class:`minimap-furniture`,...Ec(e.min,e.max),rx:.7}));F.appendChild($(`rect`,{class:`minimap-footprint`,...te})),F.appendChild($(`rect`,{...Ec(O.chimney.hearthBaseBox.min,O.chimney.hearthBaseBox.max),fill:`rgba(30, 34, 44, 0.9)`,stroke:`rgba(255, 255, 255, 0.25)`,"stroke-width":.7,"pointer-events":`none`})),F.appendChild($(`polygon`,{class:`minimap-stair-outline`,points:Tc(D.stairPolygon)}));for(let e of O.stairs.treads)if(e.leg===1){let[t,n]=Sc(e.min[0],e.min[2]),[,r]=Sc(e.min[0],e.max[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:t,y2:r}))}else{let[t,n]=Sc(e.min[0],e.min[2]),[r]=Sc(e.max[0],e.min[2]);F.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:r,y2:n}))}let[z,B]=Sc(-.12,.6),[,V]=Sc(-.12,-1.25);F.appendChild($(`path`,{class:`minimap-stair-arrow`,d:`M${z} ${B} L${z} ${V} M${Cc(z-2.3)} ${Cc(V+2.6)} L${z} ${V} L${Cc(z+2.3)} ${Cc(V+2.6)}`})),F.appendChild($(`polygon`,{class:`minimap-loft-hint`,points:Tc(D.roomPolygons.loft.polygon)}));let H=null,re=null;for(let e of D.doorwaySegments){if(e.floorLevel!==0)continue;let[t,n]=Sc(e.start[0],e.start[1]),[r,i]=Sc(e.end[0],e.end[1]);F.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i}));let a=$(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id});F.appendChild(a),e.id===`Door_Front_Entry`&&(H=a),e.id===`Door_Patio_Sliding`&&(re=a)}for(let e of bc){let t=vc[e],[n,i]=Sc(t.posXZ[0],t.posXZ[1]),a=$(`text`,{class:`minimap-room-code`,x:n,y:i,"font-size":t.fontSize});a.textContent=r.lang===`zh`?t.zh:t.en,M[e]=a,F.appendChild(a)}let U=$(`g`,{class:`minimap-pip-group`}),ie=le.Prop_Fireplace.position,[W,G]=Sc(ie[0],ie[2]),se=$(`circle`,{class:`minimap-hearth-halo`,cx:W,cy:G,r:6.5}),K=$(`circle`,{class:`minimap-hearth-dot`,cx:W,cy:G,r:2.1}),q=le.Prop_Vinyl_Player.position,[ce,ue]=Sc(q[0],q[2]),de=$(`circle`,{class:`minimap-lamp-dot`,cx:ce,cy:ue,r:1.5}),fe=le.Prop_Atrium_Pendant.position,[pe,me]=Sc(fe[0],fe[2]),he=$(`circle`,{class:`minimap-pendant-halo`,cx:pe,cy:me,r:5.8}),ge=$(`circle`,{class:`minimap-pendant-dot`,cx:pe,cy:me,r:1.65}),J=le.Prop_Espresso_Bar.position,[_e,Y]=Sc(J[0],J[2]),ve=$(`circle`,{class:`minimap-espresso-halo`,cx:_e,cy:Y,r:4.8}),ye=$(`circle`,{class:`minimap-espresso-dot`,cx:_e,cy:Y,r:1.55}),be=le.Prop_Study_PC.position,[xe,Se]=Sc(be[0],be[2]),Ce=$(`circle`,{class:`minimap-hub-halo`,cx:xe,cy:Se,r:4.8}),we=$(`circle`,{class:`minimap-hub-dot`,cx:xe,cy:Se,r:1.8}),Te=le.Prop_Desk_Lamp.position,[Ee,X]=Sc(Te[0],Te[2]),De=$(`circle`,{class:`minimap-lamp-dot`,cx:Ee,cy:X,r:1.5}),Oe=le.Prop_Wall_Clock.position,[ke,Ae]=Sc(Oe[0],Oe[2]),je=$(`circle`,{class:`minimap-clock-dot`,cx:ke,cy:Ae,r:1.2}),[Me,Ne]=Sc(3.55,1.35),Pe=$(`circle`,{class:`minimap-hub-halo`,cx:Me,cy:Ne,r:4.6}),Fe=$(`circle`,{class:`minimap-hub-dot`,cx:Me,cy:Ne,r:1.75}),Ie=le.Prop_Wellness_Mirror.position,[Le,Re]=Sc(Ie[0]-.55,Ie[2]+.08),[ze]=Sc(Ie[0]+.55,Ie[2]+.08),Be=$(`line`,{class:`minimap-mirror-halo`,x1:Le,y1:Re,x2:ze,y2:Re}),Ve=$(`line`,{class:`minimap-mirror-bar`,x1:Le,y1:Re,x2:ze,y2:Re}),He=le.Prop_Weather_Station.position,[Ue,We]=Sc(He[0],He[2]),Ge=$(`circle`,{class:`minimap-hub-dot`,cx:Ue,cy:We,r:1.6}),Ke=[[-4.3,2.55],[-2.4,2.68],[-.4,2.72],[1.6,2.68],[3.6,2.62],[5.05,3.15],[5.15,4.35]],qe=$(`polyline`,{class:`minimap-string-arc`,points:Tc(Ke)}),Je=[];for(let[e,t]of Ke){let[n,r]=Sc(e,t),i=$(`circle`,{class:`minimap-string-bulb`,cx:n,cy:r,r:1.15});Je.push(i)}U.append(se,K,de,he,ge,ve,ye,Ce,we,De,je,Be,Ve,Pe,Fe,Ge,qe,...Je),F.appendChild(U);let Z=$(`g`,{class:`minimap-level-layer is-hidden`,"data-level":`1`}),Ye=$(`polygon`,{class:`minimap-terrace`,points:Tc(D.roomPolygons.loft.terracePolygon)});P(Ye,`loft`,!1),Z.appendChild(Ye),Z.appendChild($(`rect`,{class:`minimap-furniture`,...Ec(O.floors.upperRoofTerrace.planterBox.min,O.floors.upperRoofTerrace.planterBox.max)}));let Xe=$(`polygon`,{class:`minimap-room`,points:Tc(D.roomPolygons.loft.polygon)});P(Xe,`loft`,!0),j.loft=Xe,Z.appendChild(Xe);for(let e of O.furnitureFootprints)e.areaId===`loft`&&Z.appendChild($(`rect`,{class:`minimap-furniture`,...Ec(e.min,e.max),rx:.7}));Z.appendChild($(`rect`,{...Ec(O.floors.loftMezzanine.stairwellCutout.min,O.floors.loftMezzanine.stairwellCutout.max),fill:`rgba(7, 8, 11, 0.72)`,stroke:`rgba(94, 234, 212, 0.42)`,"stroke-width":.8,"stroke-dasharray":`2 1.6`,"pointer-events":`none`}));for(let e of D.doorwaySegments){if(e.floorLevel!==1)continue;let[t,n]=Sc(e.start[0],e.start[1]),[r,i]=Sc(e.end[0],e.end[1]);Z.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i})),Z.appendChild($(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id}))}let[Ze,Qe]=Sc(yc.posXZ[0],yc.posXZ[1]),$e=$(`text`,{class:`minimap-room-code`,x:Ze,y:Qe,"font-size":yc.fontSize});$e.textContent=r.lang===`zh`?yc.zh:yc.en,Z.appendChild($e);let et=vc.loft,[tt,nt]=Sc(et.posXZ[0],et.posXZ[1]),rt=$(`text`,{class:`minimap-room-code`,x:tt,y:nt,"font-size":et.fontSize});rt.textContent=r.lang===`zh`?et.zh:et.en,M.loft=rt,Z.appendChild(rt);let it=$(`g`,{class:`minimap-pip-group`}),at=le.Prop_Pill_Box.position,[ot,st]=Sc(at[0],at[2]),ct=$(`circle`,{class:`minimap-hub-halo`,cx:ot,cy:st,r:4.8}),lt=$(`circle`,{class:`minimap-hub-dot`,cx:ot,cy:st,r:1.8}),ut=le.Prop_Bedside_Lamp.position,[dt,ft]=Sc(ut[0],ut[2]),pt=$(`circle`,{class:`minimap-lamp-dot`,cx:dt,cy:ft,r:1.6}),mt=le.Prop_Terrace_Tub.position,[ht,gt]=Sc(mt[0],mt[2]),_t=$(`circle`,{class:`minimap-tub-halo`,cx:ht,cy:gt,r:7.4}),vt=$(`circle`,{class:`minimap-tub-ring`,cx:ht,cy:gt,r:3.6}),yt=$(`circle`,{class:`minimap-tub-water`,cx:ht,cy:gt,r:2.3});it.append(ct,lt,pt,_t,vt,yt),Z.appendChild(it);let bt=$(`g`,{class:`minimap-player-group is-overview`}),xt=$(`path`,{class:`minimap-player-cone`,d:`M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z`}),St=$(`circle`,{class:`minimap-player-pulse`,cx:0,cy:0,r:6}),Ct=$(`circle`,{class:`minimap-player-dot`,cx:0,cy:0,r:3.3}),wt=$(`polygon`,{class:`minimap-player-arrow`,points:`0,5.6 -2,2.4 2,2.4`});bt.append(xt,St,Ct,wt);let Tt=document.createElement(`div`);Tt.className=`minimap-touch-rooms`,Tt.setAttribute(`role`,`group`),Tt.setAttribute(`aria-label`,r.lang===`zh`?`房間快速跳轉`:`Quick room jump`);let Et={};for(let e of xc){let n=document.createElement(`button`);n.type=`button`,n.className=`minimap-touch-room`,n.dataset.minimapRoom=e;let i=vc[e];n.textContent=r.lang===`zh`?i.zh:i.en,n.setAttribute(`aria-label`,Ac(e,r.lang));let a=e=>{e.stopPropagation()},o=n=>{n.stopPropagation(),Ot&&(Ot=!1,Zt()),t(e,!0)};n.addEventListener(`pointerdown`,a),n.addEventListener(`click`,o),N.push(()=>{n.removeEventListener(`pointerdown`,a),n.removeEventListener(`click`,o)}),Et[e]=n,Tt.appendChild(n)}v.append(F,Z,bt),a.append(o,v,Tt),i.append(a,m),n.appendChild(i);let Dt=+(r.playerPos[1]>=dc||r.activeAreaId===`loft`||r.openCardAreaId===`loft`),Ot=!1,kt=r.playerPos[1]>=dc,At=r.openCardAreaId??r.activeAreaId,jt=r.viewMode,Mt=!1,Nt=NaN,Pt=NaN,Ft=NaN,It=``,Lt=``,Rt=null,zt=null,Bt=null,Vt=null,Ht=!1,Ut=-1,Wt=null,Gt=null,Kt=null,qt=null,Jt=null,Yt=(e,t,n,r,i,a,o,s)=>{if(o){Mt=!0,Nt=e,Pt=n,Ft=r;let[t,i]=oe(e,n),a=`translate(${Math.round(wc(t,.02,.98)*lc*10)/10} ${Math.round(wc(i,.02,.98)*uc*10)/10}) rotate(${Math.round(-r*180/Math.PI*10)/10})`;a!==It&&(It=a,bt.setAttribute(`transform`,a))}if(s){Rt=a,zt=i;let e=+(t>=dc),n=i!==`interior`,r=!n&&e!==a,o=`${+!!n}:${+!!r}`;o!==Lt&&(Lt=o,bt.classList.toggle(`is-overview`,n),bt.classList.toggle(`is-other-floor`,r))}},Xt=(e,t)=>{i.setAttribute(`data-level`,String(e)),l.setAttribute(`aria-pressed`,String(e===1)),l.setAttribute(`aria-label`,Mc(e,t)),u.classList.toggle(`is-current`,e===0),f.classList.toggle(`is-current`,e===1),_.textContent=e===0?`GF`:`L2`,e===0?(F.classList.remove(`is-underlay`),Z.classList.add(`is-hidden`),j.loft.setAttribute(`tabindex`,`-1`),j.study.setAttribute(`tabindex`,`0`)):(F.classList.add(`is-underlay`),Z.classList.remove(`is-hidden`),j.loft.setAttribute(`tabindex`,`0`),j.study.setAttribute(`tabindex`,`-1`))},Zt=()=>{let t=e.getState(),n=t,r=t.playerPos[0],o=t.playerPos[1],c=t.playerPos[2],l=Number.isFinite(t.playerYaw)?t.playerYaw:0,u=o>=dc,d=u!==kt;d&&(kt=u,Dt=+!!u);let f=t.openCardAreaId??t.activeAreaId;f!==At&&(At=f,f===`loft`?Dt=1:f!==null&&!u&&(Dt=0)),t.viewMode!==jt&&(jt=t.viewMode,i.setAttribute(`data-mode`,t.viewMode),t.viewMode===`interior`&&(Dt=u||f===`loft`?1:0)),Ot&&(t.openCardAreaId!==null||t.portalModalProp!==null||(n.inspectingProp??null)!==null)&&(Ot=!1);let h=!Mt||Math.abs(r-Nt)>=pc||Math.abs(c-Pt)>=pc||hc(l,Ft)>=mc,g=d||Dt!==Rt||t.viewMode!==zt,_=t.lang!==Bt||Dt!==Vt,y=Ot!==Kt||Dt!==qt||t.lang!==Jt,b=gc(t,n),x=f,S=!Ht||b!==Ut||x!==Wt||t.portalModalProp!==Gt;if(h||g||_||y||S){if((h||g)&&Yt(r,o,c,l,t.viewMode,Dt,h,g),_){Bt=t.lang,Vt=Dt,s.textContent=kc(t.lang),a.setAttribute(`aria-label`,t.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`),v.setAttribute(`aria-label`,t.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`),p.setAttribute(`aria-label`,t.lang===`zh`?`收合平面雷達`:`Collapse floorplan radar`);for(let e of xc){let n=vc[e],r=t.lang===`zh`?n.zh:n.en,i=Ac(e,t.lang);M[e].textContent=r,j[e].setAttribute(`aria-label`,i),Et[e].textContent=r,Et[e].setAttribute(`aria-label`,i)}Tt.setAttribute(`aria-label`,t.lang===`zh`?`房間快速跳轉`:`Quick room jump`),$e.textContent=t.lang===`zh`?yc.zh:yc.en,Ye.setAttribute(`aria-label`,Ac(`loft`,t.lang)),ee.setAttribute(`aria-label`,Ac(`deck`,t.lang)),Xt(Dt,t.lang)}if(y&&(Kt=Ot,qt=Dt,Jt=t.lang,i.classList.toggle(`is-mobile-expanded`,Ot),m.setAttribute(`aria-expanded`,String(Ot)),m.setAttribute(`aria-label`,Nc(Ot,Dt,t.lang))),S){Ht=!0,Ut=b,Wt=x,Gt=t.portalModalProp;let e=sc(t);i.setAttribute(`data-reduced-motion`,String(t.reducedMotion));for(let n of xc){let r=x===n,i=t.areas[n].lightOn||n===`living`&&(e.atriumPendantOn||e.hearthStage>0)||n===`wellness`&&e.wellnessMirrorMode>0||n===`deck`&&e.stringLightsOn||n===`loft`&&e.terraceTubOn,a=j[n];a.classList.toggle(`is-active`,r),a.classList.toggle(`is-lit`,i),M[n].classList.toggle(`is-highlighted`,r||i),Et[n].classList.toggle(`is-active`,r),Et[n].classList.toggle(`is-lit`,i),Et[n].setAttribute(`aria-pressed`,r?`true`:`false`)}ee.classList.toggle(`is-lit`,t.gardenLightsOn||e.stringLightsOn),Ye.classList.toggle(`is-lit`,t.areas.loft.lightOn||e.terraceTubOn),Ye.classList.toggle(`is-active`,x===`loft`),$e.classList.toggle(`is-highlighted`,x===`loft`||t.areas.loft.lightOn||e.terraceTubOn),se.classList.toggle(`is-on`,e.hearthStage===2),se.classList.toggle(`is-embers`,e.hearthStage===1),K.classList.toggle(`is-on`,e.hearthStage===2),K.classList.toggle(`is-embers`,e.hearthStage===1),de.classList.toggle(`is-on`,t.vinylPlaying),he.classList.toggle(`is-on`,e.atriumPendantOn),ge.classList.toggle(`is-on`,e.atriumPendantOn),ve.classList.toggle(`is-brewing`,e.espressoBrewing),ve.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),ye.classList.toggle(`is-brewing`,e.espressoBrewing),ye.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),De.classList.toggle(`is-on`,t.deskLampOn),Ce.classList.toggle(`is-boosted`,t.portalModalProp===`Prop_Study_PC`||x===`study`),Be.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),Be.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),Ve.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),Ve.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),Pe.classList.toggle(`is-boosted`,t.workoutSessionLogged||e.wellnessMirrorMode>0||t.portalModalProp===`Prop_Dumbbells`||x===`wellness`),pt.classList.toggle(`is-on`,t.bedsideLampOn),_t.classList.toggle(`is-on`,e.terraceTubOn),vt.classList.toggle(`is-on`,e.terraceTubOn),yt.classList.toggle(`is-on`,e.terraceTubOn),ct.classList.toggle(`is-boosted`,t.pillTakenToday||t.portalModalProp===`Prop_Pill_Box`||x===`loft`);for(let{ring:e,dot:n}of A)e.classList.toggle(`is-on`,t.gardenLightsOn),n.classList.toggle(`is-on`,t.gardenLightsOn);qe.classList.toggle(`is-on`,e.stringLightsOn);for(let t of Je)t.classList.toggle(`is-on`,e.stringLightsOn);H?.classList.toggle(`is-open`,t.frontDoorOpen),re?.classList.toggle(`is-open`,t.patioDoorOpen)}}},Qt=e=>{e.stopPropagation(),Dt=+(Dt===0),Vt=null,Zt()},$t=e=>{e.stopPropagation()};l.addEventListener(`pointerdown`,$t),l.addEventListener(`click`,Qt),N.push(()=>{l.removeEventListener(`pointerdown`,$t),l.removeEventListener(`click`,Qt)});let en=e=>{e.stopPropagation(),Ot=!Ot,Zt()},tn=e=>{e.stopPropagation(),Ot=!1,Zt()},nn=e=>{e.stopPropagation()};m.addEventListener(`pointerdown`,nn),m.addEventListener(`click`,en),p.addEventListener(`pointerdown`,nn),p.addEventListener(`click`,tn),N.push(()=>{m.removeEventListener(`pointerdown`,nn),m.removeEventListener(`click`,en),p.removeEventListener(`pointerdown`,nn),p.removeEventListener(`click`,tn)});let rn=e.subscribe(()=>{Zt()});return Zt(),{update(){Zt()},dispose(){rn();for(let e of N)e();n.innerHTML=``,Oc()}}}var Fc={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Ic=[`isometric`,`cutaway`,`interior`],Lc=2/46,Rc=768,zc=.05,Bc=150,Vc=1,Hc=24,Uc=18,Wc=23,Gc=1500,Kc=32,qc=1e3,Jc=17.5,Yc=8e3,Xc=2,Zc=4e3,Qc=45,$c=3e3,el=2500,tl=32.5,nl=6;function rl(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function il(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function al(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function ol(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function sl(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function cl(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function ll(e,t){let{preloader:n,progressBar:r,statusEl:i}=sl(),a=il(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function ul(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=sl();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),cl(!0)}function dl(e,t){if(typeof document>`u`)return;let n=t??ol(),{preloader:r,fallbackCopy:i}=sl(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=Q(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}cl(!1)}function fl(e=!0){if(typeof document>`u`)return;let{preloader:t}=sl(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),cl(!0)}function pl(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function ml(e){let{store:t,mobileBreakpointPx:n=Rc,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):Wc,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=rl(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,D=!1,O=al(C,void 0,E,w),k=!1,A=1e3/60,j=!1,M=Hc,N=0,P=0,F=0,I=0,ee=0,te=0,L=(e=Uc)=>{A=1e3/60,j=!1,M=e,N=0,P=0,F=0,I=0},R=()=>!j||A<=0?60:1e3/A,ne=()=>j?A:1e3/60,z=()=>{d||(b=rl(),x&&(x=!1,M=Math.max(M,nl)))},B=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},V=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!D&&E===`balanced`&&(E=`high`),i=!0),O=al(C,void 0,E,w),i&&B(),o&&(o.setPixelRatio(O),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,O)},H=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(D=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),O=al(C,void 0,E,w),(i||!t)&&(B(),V()),L(Uc),ee=Zc},re=e=>{H(e,!1,!1)},U=t=>{d||T===t||(T=t,w=t,D=!1,te=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),O=al(C,void 0,E,w),B(),V(),e.onQualityModeChange?.(w,C),L(Uc),ee=Zc)},ie=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;z(),t.setQualityMode(n),U(n)},ae=e=>{if(!(e>Bc||e<Vc)){if(M>0)--M;else if(j?A+=(e-A)*Lc:(A=e,j=!0),ee>0)ee=Math.max(0,ee-e);else if(A>i?(N+=e,F=0):N=Math.max(0,N-e*2),A>Kc?P+=e:P=Math.max(0,P-e*2),E===`high`){if(N>=Gc){H(`balanced`,!0,!0);return}}else if(E===`balanced`){if(P>=qc||N>=Gc){H(`low`,!0,!0);return}!C&&w===`ultra`&&te<Xc&&(A<Jc?(F+=e,F>=Yc&&(te+=1,H(`high`,!0,!1))):F=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(A>Qc){if(I+=e,I>=$c){s.setBypass(!0),c?.setQuality(!0),L(Uc),ee=Zc;return}}else I=Math.max(0,I-e*2)}te<Xc&&(A<Jc?(F+=e,F>=Yc&&(te+=1,H(`balanced`,!0,!1))):F=0)}}},W=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},oe=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),G=t=>{if(_=null,!oe())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,M=Math.max(M,nl))):!x&&t-b>=el&&(x=!0),x&&v!==null&&t-v<tl){oe()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(G));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,zc);y+=r,x||ae(n),l?.(r,y),oe()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(G))},se=()=>{oe()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(G))},K=null,q=n=>{n.preventDefault(),m=!0,W();let r=t.getState().lang;dl(Q(`fallback.webglContextLost`,r),r),e.onContextLost?.()},ce=()=>{m=!1,fl(h),L(Uc),B(),V(),e.onContextRestored?.(),se()},le=e=>{K!==e&&(K&&(K.removeEventListener(`webglcontextlost`,q),K.removeEventListener(`webglcontextrestored`,ce)),K=e,K&&(K.addEventListener(`webglcontextlost`,q,!1),K.addEventListener(`webglcontextrestored`,ce,!1),K.hasAttribute(`tabindex`)||K.setAttribute(`tabindex`,`-1`)))};le(a);let ue=()=>{typeof document<`u`&&(document.hidden?W():(v=null,z(),L(Uc),se()))},de=()=>{W()},fe=()=>{v=null,z(),L(Uc),se()},pe=()=>{d||k||(k=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{k=!1,V()}):(k=!1,V()))},me=null;typeof ResizeObserver==`function`&&a&&(me=new ResizeObserver(pe),me.observe(a));let he=null,ge=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{he=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==he.matches&&t.setState({reducedMotion:he.matches}),typeof he.addEventListener==`function`?he.addEventListener(`change`,ge):typeof he.addListener==`function`&&he.addListener(ge)}catch{he=null}let J=typeof document<`u`?document.getElementById(`skip-links-nav`):null,_e=J?.querySelector(`.skip-links-nav__title`)??null,Y=J?.querySelector(`.skip-links-nav__list`)??null,ve=null,ye=null,be=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},xe=e=>{if(!J)return;let t=e??!J.classList.contains(`is-open`);J.classList.toggle(`is-open`,t),t&&J.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},Se=e=>{e.preventDefault(),J?.classList.remove(`is-open`),be()};if(Y){let e=Y.querySelector(`[data-skip-to-3d]`);e?ye=e:typeof document<`u`&&(ve=document.createElement(`li`),ye=document.createElement(`a`),ye.className=`skip-links-nav__link`,ye.href=`#cabin-canvas`,ye.setAttribute(`data-skip-to-3d`,`true`),ye.hidden=m,ve.hidden=m,ve.appendChild(ye),Y.insertBefore(ve,Y.firstChild)),ye?.addEventListener(`click`,Se)}let Ce=e=>{e.key===`Escape`&&(J?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),be())},we=e=>{if(!J)return;let t=e.relatedTarget;t&&J.contains(t)||J.classList.remove(`is-open`)};J?.addEventListener(`keydown`,Ce),J?.addEventListener(`focusout`,we);let Te=null,Ee=null,X=null,De=null,Oe=null,ke=null,Ae=null,je=null,Me=null,Ne=t.getState(),Pe=!1,Fe=Ne.season,Ie=Ne.targetSeasonValue,Le=Ne.timeOfDay,Re=Ne.viewMode,ze=Ne.activeAreaId,Be=Ne.openCardAreaId,Ve=Ne.focusedProp,He=Ne.portalModalProp,Ue=Ne.inspectingProp,We=Ne.cinemaTourActive,Ge=Ne.lang,Ke=Ne.qualityMode,qe=Ne.audioEnabled,Je=Ne.frontDoorOpen,Z=Ne.patioDoorOpen,Ye=Ne.hearthStage,Xe=Ne.mainLightDimmer,Ze=Ne.vinylMood,Qe=Ne.deskLampOn,$e=Ne.loftBlindsOpen,et=Ne.bedsideLampOn,tt=Ne.gardenLightsOn,nt=Ne.pillTakenToday,rt=Ne.workoutSessionLogged,it=Ne.atriumPendantOn,at=Ne.espressoBrewing,ot=Ne.clockSmoothSweep,st=Ne.terraceTubOn,ct=Ne.wellnessMirrorMode,lt=Ne.stringLightsOn,ut=Ne.playerPos[0],dt=Ne.playerPos[1],ft=Ne.playerPos[2],pt=Ne.playerYaw,mt=()=>{let e=t.getState(),n=Pe&&(Fe!==e.season||Ie!==e.targetSeasonValue||Le!==e.timeOfDay||Re!==e.viewMode||ze!==e.activeAreaId||Be!==e.openCardAreaId||Ve!==e.focusedProp||He!==e.portalModalProp||Ue!==e.inspectingProp||We!==e.cinemaTourActive||Ge!==e.lang||Ke!==e.qualityMode||qe!==e.audioEnabled||Je!==e.frontDoorOpen||Z!==e.patioDoorOpen||Ye!==e.hearthStage||Xe!==e.mainLightDimmer||Ze!==e.vinylMood||Qe!==e.deskLampOn||$e!==e.loftBlindsOpen||et!==e.bedsideLampOn||tt!==e.gardenLightsOn||nt!==e.pillTakenToday||rt!==e.workoutSessionLogged||it!==e.atriumPendantOn||at!==e.espressoBrewing||ot!==e.clockSmoothSweep||st!==e.terraceTubOn||ct!==e.wellnessMirrorMode||lt!==e.stringLightsOn||Math.abs(ut-e.playerPos[0])>1e-4||Math.abs(dt-e.playerPos[1])>1e-4||Math.abs(ft-e.playerPos[2])>1e-4||Math.abs(pt-e.playerYaw)>1e-4);if(Pe=!0,Fe=e.season,Ie=e.targetSeasonValue,Le=e.timeOfDay,Re=e.viewMode,ze=e.activeAreaId,Be=e.openCardAreaId,Ve=e.focusedProp,He=e.portalModalProp,Ue=e.inspectingProp,We=e.cinemaTourActive,Ge=e.lang,Ke=e.qualityMode,qe=e.audioEnabled,Je=e.frontDoorOpen,Z=e.patioDoorOpen,Ye=e.hearthStage,Xe=e.mainLightDimmer,Ze=e.vinylMood,Qe=e.deskLampOn,$e=e.loftBlindsOpen,et=e.bedsideLampOn,tt=e.gardenLightsOn,nt=e.pillTakenToday,rt=e.workoutSessionLogged,it=e.atriumPendantOn,at=e.espressoBrewing,ot=e.clockSmoothSweep,st=e.terraceTubOn,ct=e.wellnessMirrorMode,lt=e.stringLightsOn,ut=e.playerPos[0],dt=e.playerPos[1],ft=e.playerPos[2],pt=e.playerYaw,n&&z(),T!==e.qualityMode&&U(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Ee!==e.qualityMode&&(Ee=e.qualityMode,r.dataset.quality=e.qualityMode),X!==e.season&&(X=e.season,r.dataset.season=e.season),De!==e.timeOfDay&&(De=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;Oe!==i&&(Oe=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(ke!==o||Ae!==e.lang)&&(ke=o,Ae=e.lang,o.setAttribute(`aria-label`,Q(`hud.canvasAria`,e.lang))),Te!==e.lang){if(Te=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,J){J.setAttribute(`aria-label`,Q(`skipLinks.ariaLabel`,e.lang)),_e&&(_e.textContent=Q(`skipLinks.title`,e.lang)),ye&&(ye.textContent=Q(`skipLinks.skipTo3d`,e.lang));let t=J.querySelector(`a[href="/support/"]`);t&&(t.textContent=Q(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=sl();t&&t.setAttribute(`aria-label`,Q(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=Q(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(je!==e.lang||Me!==m)){let{fallbackCopy:t}=sl();t&&(je=e.lang,Me=m,t.textContent=Q(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};mt();let ht=t.subscribe(mt),gt=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(J?.classList.contains(`is-open`)){J.classList.remove(`is-open`),be(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&be(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):be()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||pl(n.target))return;let o=Fc[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Ic[(Ic.indexOf(r.viewMode)+1)%Ic.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,ue),typeof window<`u`&&(window.addEventListener(`pagehide`,de),window.addEventListener(`pageshow`,fe),window.addEventListener(`resize`,pe,{passive:!0}),window.visualViewport?.addEventListener(`resize`,pe,{passive:!0}),window.addEventListener(`keydown`,gt),window.addEventListener(`pointerdown`,z,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,z,{passive:!0,capture:!0}),window.addEventListener(`wheel`,z,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,z,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,z,{passive:!0,capture:!0}),window.addEventListener(`keydown`,z,{passive:!0,capture:!0}));let _t=e=>{d||(e.canvas!==void 0&&(a=e.canvas,le(a),me&&a&&(me.disconnect(),me.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),B(),V())},vt=e=>{d||(e&&(l=e),f=!0,p=!1,z(),V(),se())};return o&&(B(),V()),l&&e.autoStart!==!1&&vt(),{attachRenderTargets:_t,start:vt,stop:()=>{f=!1,p=!1,W()},pause:()=>{p=!0,W()},resume:()=>{d||(p=!1,z(),L(Uc),se())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),ll(e,t)},revealCanvas:()=>{h=!0,z(),ul(a)},showWebGLFallback:e=>{dl(e,t.getState().lang)},hideWebGLFallback:()=>{fl(h)},toggleSkipLinks:xe,updateSize:V,getCurrentDpr:()=>O,getAverageFps:R,getEmaFrameMs:ne,getPerfTier:()=>E,setPerfTier:re,getQualityMode:()=>w,setQualityMode:ie,notifyActivity:z,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,W(),ht(),le(null),me?.disconnect(),me=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,ue),typeof window<`u`&&(window.removeEventListener(`pagehide`,de),window.removeEventListener(`pageshow`,fe),window.removeEventListener(`resize`,pe),window.visualViewport?.removeEventListener(`resize`,pe),window.removeEventListener(`keydown`,gt),window.removeEventListener(`pointerdown`,z,!0),window.removeEventListener(`pointermove`,z,!0),window.removeEventListener(`wheel`,z,!0),window.removeEventListener(`touchstart`,z,!0),window.removeEventListener(`touchmove`,z,!0),window.removeEventListener(`keydown`,z,!0)),he&&=(typeof he.removeEventListener==`function`?he.removeEventListener(`change`,ge):typeof he.removeListener==`function`&&he.removeListener(ge),null),J?.removeEventListener(`keydown`,Ce),J?.removeEventListener(`focusout`,we),ye?.removeEventListener(`click`,Se),ve?.remove())}}}function hl(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function gl(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function _l(e){let t=0;return e.traverse(e=>{e.isPointLight&&(t+=1)}),t}function vl(e,t){return Object.prototype.hasOwnProperty.call(Uo,e)?Q(e,t):e}function yl(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new re({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=d,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var bl=!1;async function xl(){if(typeof document>`u`||typeof window>`u`)return null;if(bl)return window.__cabinApp??null;bl=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return dl(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=br(),n=kr(t),r=Qr(),o=null,s=null,c=null,l=null,u=null,d=!1,f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),m=NaN,h=0,g=0,_=0,v=0,y=0,b=1,x=!1,S=+(t.getState().viewMode===`cutaway`),C=!1,w=(e,n)=>{if(!c)return;let r=c,i=t.getState().qualityMode;typeof r.setQualityMode==`function`?r.setQualityMode(i,n):typeof r.setPerfTier==`function`?r.setPerfTier(e,n):typeof r.setQuality==`function`&&r.setQuality(n||i===`eco`||e!==`high`,e)},T=e=>{},E=e=>{u?.notifyActivity(),t.setState({audioEnabled:e,vinylPlaying:e}),r.setEnabled(e)},D=e=>{u?.notifyActivity(),o?o.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},O=e=>{u?.notifyActivity(),t.getState().viewMode===`interior`?(o?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),o?.flyToArea(e,!1))},k=()=>{u?.notifyActivity(),o&&(o.isCinemaTourActive()?o.stopCinemaTour():(t.setState({openCardAreaId:null}),o.startCinemaTour()),r.playSfx(`click`))},A=ml({store:t,canvas:e,autoStart:!1,onFocusArea:O,onSetViewMode:D,onToggleAudio:E,onEscapeInspect:()=>{u?.notifyActivity(),t.getState().inspectingProp?o?.exitPropInspect():o?.isCinemaTourActive()&&o.stopCinemaTour()},onToggleCinemaTour:k,onPerfTierChange:w,onQualityModeChange:e=>{T(e)},shouldStayAwake:()=>{let e=t.getState(),n=!!o?.isTransitioning?.(),r=+(e.timeOfDay===`day`),i=+(e.viewMode===`cutaway`),a=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-r)>.005||Math.abs(S-i)>.005;return!!(e.cinemaTourActive||e.espressoBrewing||n||x||C||a)},onContextRestored:()=>{T(A.getQualityMode())}});u=A;let j;try{j=yl(e)}catch{return n(),r.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),j.setPixelRatio(A.getCurrentDpr()),j.setSize(f,p,!1);let M=new a,N=new i(W.isometric.fov,f/p,.1,150),P=t.getState().qualityMode,F=A.isMobileViewport();A.setPreloaderProgress(.12,Q(`preloader.loadingModel`,t.getState().lang));let I;try{I=await Ke(`/home/`,e=>{A.setPreloaderProgress(.12+hl(e)*.68)},{isMobile:F,qualityMode:P})}catch{return n(),r.dispose(),j.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}A.setPreloaderProgress(.84,Q(`preloader.compilingShaders`,t.getState().lang));let ee=null,te=null,L=null,R=null,ne=null,z=(e=!0)=>{if(d||!l)return``;N.updateMatrixWorld(!0),l.render(0);let n=j.domElement.toDataURL(`image/png`);if(r.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{M.add(I.root),s=kt(M,j,I,{isMobile:F,qualityMode:P,singlePass:P===`eco`}),c=ue(I.root,I.lightmapTexture,{isMobile:F,perfTier:A.getPerfTier(),qualityMode:P}),ee=Pn({terraceTubWater:I.propAnimNodes.terraceTubWater}),M.add(ee.group),l=Jt(j,M,N,{isMobile:F,initialTier:A.getPerfTier(),singlePass:P===`eco`}),P===`eco`&&typeof l.setSinglePass!=`function`&&l.setBypass(!0),w(A.getPerfTier(),F),A.attachRenderTargets({canvas:e,renderer:j,postPipeline:l,lightingRig:s,onResize:(e,t)=>{f=Math.max(1,e),p=Math.max(1,t),N.aspect=f/p,N.updateProjectionMatrix()}}),o=Na(N,e,I,t);let n=o;te=To(N,e,I,t,{onEnterArea:e=>{A.notifyActivity(),n.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{A.notifyActivity(),r.setEnabled(e)},onTapFloor:e=>{A.notifyActivity(),n.moveToPoint(e)},onPlaySfx:e=>{r.playSfx(e)},onInspectProp:e=>{A.notifyActivity(),t.setState({openCardAreaId:null}),n.focusProp(e)}});let i=te;L=Ho(t,e=>{A.notifyActivity(),t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},{t:vl}),R=oc(t,{onViewModeChange:D,onSelectArea:(e,r)=>{A.notifyActivity(),r?(n.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},onExitExterior:()=>{A.notifyActivity(),n.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{A.notifyActivity(),t.setSeason(e)},onSeasonSlider:e=>{A.notifyActivity(),t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{A.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{E(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{A.notifyActivity(),Or(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{A.notifyActivity(),i.triggerProp(e)},onSetPropValue:(e,n)=>{A.notifyActivity(),t.setPropValue(e,n),e===`Prop_Vinyl_Player`?r.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?r.playSfx(`mirror_touch`):e===`Prop_Fireplace`?r.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?r.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&r.playSfx(`chime`)},onInspectProp:e=>{A.notifyActivity(),e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),n.focusProp(e)):n.exitPropInspect(),r.playSfx(`click`)},onSetHearthStage:e=>{A.notifyActivity(),t.setHearthStage(e),r.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{A.notifyActivity(),t.setVinylMood(e),t.getState().audioEnabled||E(!0),r.playSfx(`vinyl_drop`)},onToggleCinemaTour:k,onCapturePostcard:()=>{A.notifyActivity(),z(!0)},onVirtualMove:(e,t)=>{C=e!==0||t!==0,A.notifyActivity(),n.setVirtualMove(e,t)},onQualityModeToggle:()=>{A.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;A.setQualityMode(e)},onQualityModeChange:e=>{A.notifyActivity(),A.setQualityMode(e)}},{t:vl}),ne=Pc(t,(e,r)=>{A.notifyActivity(),n.flyToArea(e,r),r&&t.setState({openCardAreaId:null})})}catch{return n(),ne?.dispose(),R?.dispose(),L?.dispose(),te?.dispose(),o?.dispose(),ee?.dispose(),c?.dispose(),s?.dispose(),l?.dispose(),r.dispose(),I.dispose(),j.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}let B=t.getState(),V=A.isMobileViewport(),H=B.qualityMode===`eco`,re=V||H||A.getPerfTier()!==`high`,U=!1,ie=1,ae=1,oe=+!!B.stringLightsOn,G=B.loftBlindsOpen,se=0,K=!1,q=s,ce=c,le=ee,de=l,fe=o,pe=te,me=L,he=R,ge=ne,J={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,mainLightDimmer:B.mainLightDimmer,deskLampOn:B.deskLampOn,bedsideLampOn:B.bedsideLampOn,gardenLightsOn:B.gardenLightsOn,blindsOpen:B.loftBlindsOpen,cutawayFactor:0,isMobile:re,qualityMode:B.qualityMode,singlePass:H,hearthStage:B.hearthStage,atriumPendantOn:B.atriumPendantOn,espressoBrewing:B.espressoBrewing,espressoCupReady:B.espressoCupReady,terraceTubOn:B.terraceTubOn,wellnessMirrorMode:B.wellnessMirrorMode,stringLightsOn:B.stringLightsOn,vinylPlaying:B.vinylPlaying,pillTakenToday:B.pillTakenToday,weatherCode:B.weather.weatherCode,viewMode:B.viewMode,cameraDistance:14,frontDoorOpen:B.frontDoorOpen,patioDoorOpen:B.patioDoorOpen,reducedMotion:B.reducedMotion},_e={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,interiorWarmth:ie,fireplaceGlow:0,gardenGlow:ae,blindsOpen:G,windStrength:B.reducedMotion?.18:1,rainIntensity:se,cutawayFactor:0,stringLightsGlow:oe,qualityMode:B.qualityMode,singleLightBoost:H?.24:0},Y={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,chimneySmokeIntensity:B.chimneySmokeIntensity,reducedMotion:B.reducedMotion,hearthStage:B.hearthStage,terraceTubOn:B.terraceTubOn,espressoBrewing:B.espressoBrewing,espressoSteamLevel:B.espressoSteamLevel,cutawayFactor:0,isInterior:B.viewMode===`interior`,isMobile:re},ve={enabled:B.audioEnabled,seasonValue:B.seasonValue,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,isInterior:B.viewMode===`interior`,dayFactor:B.dayFactor,vinylMood:B.vinylMood,espressoBrewing:B.espressoBrewing,terraceTubOn:B.terraceTubOn};T=e=>{if(d)return;let t=A.isMobileViewport(),n=e===`eco`,r=A.getPerfTier();typeof de.setSinglePass==`function`?(de.setSinglePass(n),n||(de.setBypass(!1),de.setPerfTier(r,t),de.resize(f,p))):(de.setBypass(n),n||(de.setPerfTier(r,t),de.resize(f,p))),typeof q.setRenderMode==`function`?q.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}):q.setQuality(t||n||r!==`high`,r),typeof ce.setQualityMode==`function`?ce.setQualityMode(e,t):w(r,t||n);let i=t||n||r!==`high`;J.isMobile=i,J.qualityMode=e,J.singlePass=n,_e.qualityMode=e,Y.isMobile=i};let ye=(e,n,r,i)=>{let a=t.getState(),o=A.isMobileViewport(),s=a.qualityMode,c=s===`eco`,l=o||c||A.getPerfTier()!==`high`,u=a.viewMode===`interior`,d=gl(a.seasonValue),f=hl(a.mainLightDimmer*.72+(a.atriumPendantOn?.16:0)+(a.deskLampOn?.1:0)+(a.bedsideLampOn?.12:0)+(a.wellnessMirrorMode>0?.05:0)),p=hl((a.gardenLightsOn?.78:0)+(a.stringLightsOn?.22:0)),m=+!!a.stringLightsOn,h=hl(a.loftBlindsOpen),g=d*.45;if(a.vinylMood===`rain`&&(g=Math.max(g,.78)),a.weather.weatherCode>=51&&(g=Math.max(g,.85)),g=hl(g),!U)U=!0,ie=f,ae=p,oe=m,G=h,se=g;else if(e>0){let t=a.reducedMotion?40:10,n=1-Math.exp(-t*e),r=a.reducedMotion?40:6.4,i=1-Math.exp(-r*e),o=a.reducedMotion?40:4.5,s=1-Math.exp(-o*e);ie+=(f-ie)*n,ae+=(p-ae)*n,oe+=(m-oe)*n,G+=(h-G)*i,se+=(g-se)*s}let _=a.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),v=hl(a.hearthIntensity)*_;J.time=n,J.seasonValue=a.seasonValue,J.dayFactor=a.dayFactor,J.fireplaceOn=a.fireplaceOn,J.hearthIntensity=a.hearthIntensity,J.mainLightDimmer=a.mainLightDimmer,J.deskLampOn=a.deskLampOn,J.bedsideLampOn=a.bedsideLampOn,J.gardenLightsOn=a.gardenLightsOn,J.blindsOpen=a.loftBlindsOpen,J.cutawayFactor=r,J.isMobile=l,J.qualityMode=s,J.singlePass=c,J.hearthStage=a.hearthStage,J.atriumPendantOn=a.atriumPendantOn,J.espressoBrewing=a.espressoBrewing,J.espressoCupReady=a.espressoCupReady,J.terraceTubOn=a.terraceTubOn,J.wellnessMirrorMode=a.wellnessMirrorMode,J.stringLightsOn=a.stringLightsOn,J.vinylPlaying=a.vinylPlaying,J.pillTakenToday=a.pillTakenToday,J.weatherCode=a.weather.weatherCode,J.viewMode=a.viewMode,J.cameraDistance=i,J.frontDoorOpen=a.frontDoorOpen,J.patioDoorOpen=a.patioDoorOpen,J.reducedMotion=a.reducedMotion,q.update(J);let y=typeof q.getActivePointLightCount==`function`?q.getActivePointLightCount():c?1:3;_e.time=n,_e.seasonValue=a.seasonValue,_e.dayFactor=a.dayFactor,_e.interiorWarmth=ie,_e.fireplaceGlow=v,_e.gardenGlow=ae,_e.blindsOpen=G,_e.windStrength=a.reducedMotion?.18:1,_e.rainIntensity=se,_e.cutawayFactor=r,_e.stringLightsGlow=oe,_e.qualityMode=s,_e.singleLightBoost=c||y<=1?.24:0,ce.update(_e),Y.time=n,Y.dt=e,Y.seasonValue=a.seasonValue,Y.dayFactor=a.dayFactor,Y.fireplaceOn=a.fireplaceOn,Y.hearthIntensity=a.hearthIntensity,Y.chimneySmokeIntensity=a.chimneySmokeIntensity,Y.reducedMotion=a.reducedMotion,Y.hearthStage=a.hearthStage,Y.terraceTubOn=a.terraceTubOn,Y.espressoBrewing=a.espressoBrewing,Y.espressoSteamLevel=a.espressoSteamLevel,Y.cutawayFactor=r,Y.isInterior=u,Y.isMobile=l,le.update(Y)},be=(n,i)=>{t.stepSimulation(n);let a=fe.update(n),o=a.cutawayFactor,s=!Number.isNaN(m)&&(Math.abs(N.position.x-m)>1e-4||Math.abs(N.position.y-h)>1e-4||Math.abs(N.position.z-g)>1e-4||Math.abs(N.quaternion.x-_)>1e-4||Math.abs(N.quaternion.y-v)>1e-4||Math.abs(N.quaternion.z-y)>1e-4||Math.abs(N.quaternion.w-b)>1e-4);m=N.position.x,h=N.position.y,g=N.position.z,_=N.quaternion.x,v=N.quaternion.y,y=N.quaternion.z,b=N.quaternion.w,x=a.isDragging||s,S=o,pe.update(n,i);let c=t.getState(),l=Math.hypot(N.position.x,N.position.y,N.position.z);I.syncBlindSlats?.(),I.updateLod?.(c.viewMode,l,c.inspectingProp),ye(n,i,o,l),ve.enabled=c.audioEnabled,ve.seasonValue=c.seasonValue,ve.fireplaceOn=c.fireplaceOn,ve.hearthIntensity=c.hearthIntensity,ve.isInterior=c.viewMode===`interior`,ve.dayFactor=c.dayFactor,ve.vinylMood=c.vinylMood,ve.espressoBrewing=c.espressoBrewing,ve.terraceTubOn=c.terraceTubOn,r.update(ve),N.updateMatrixWorld(!0),de.render(n),me.update(N,f,p),he.update(),ge.update(),K||(K=!0,A.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),A.revealCanvas())},xe=()=>{d||(d=!0,bl=!1,A.dispose(),n(),ge.dispose(),he.dispose(),me.dispose(),pe.dispose(),fe.dispose(),le.dispose(),ce.dispose(),q.dispose(),de.dispose(),r.dispose(),I.dispose(),j.dispose(),window.__cabinApp?.dispose===xe&&delete window.__cabinApp)};A.setPreloaderProgress(.88,Q(`preloader.compilingShaders`,t.getState().lang)),ye(0,0,0,Math.hypot(N.position.x,N.position.y,N.position.z)),N.updateMatrixWorld(!0);let Se=typeof de.ensureReady==`function`?de.ensureReady():Promise.resolve();if(typeof j.compileAsync==`function`)try{await Promise.all([j.compileAsync(M,N),Se])}catch{j.compile(M,N),await Se}else j.compile(M,N),await Se;if(d||(de.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),d))return null;A.setPreloaderProgress(.96,Q(`preloader.ready`,t.getState().lang));let Ce={store:t,navigation:fe,interactions:pe,lightingRig:q,postPipeline:de,seasonMaterials:ce,particles:le,camera:N,renderer:j,loadedCabin:I,scene:M,audio:r,hotspots:me,hud:he,minimap:ge,lifecycle:A,getPerfTier:()=>A.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{A.notifyActivity(),A.setQualityMode(e)},getAssetVariant:()=>I.assetVariant??(F?`mobile`:`desktop`),getActivePointLightCount:()=>typeof q.getActivePointLightCount==`function`?q.getActivePointLightCount():_l(M),isIdleThrottled:()=>A.isIdleThrottled(),getTargetFps:()=>A.getTargetFps(),capturePostcard:z,dispose:xe};return window.__cabinApp=Ce,A.start(be),Ce}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{xl()},{once:!0}):xl());