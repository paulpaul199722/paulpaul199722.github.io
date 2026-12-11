const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-Bi4Z5KxX.js","assets/vendor-postprocessing-B2TsDw80.js","assets/vendor-three-core-BlQthqEZ.js"])))=>i.map(i=>d[i]);
import{$ as e,$n as t,A as n,At as r,B as i,Bn as a,Ct as o,Dn as s,F as c,Ft as l,G as u,H as d,Hn as f,It as p,Jn as m,K as h,Kn as g,Mt as _,N as v,Nn as y,On as b,Pt as x,Qn as S,Rn as C,S as w,U as T,V as E,Vn as D,Zn as O,_ as ee,_t as k,c as A,d as j,f as M,gt as N,h as P,hr as te,ht as F,k as I,l as ne,m as L,mr as R,mt as z,o as re,ot as B,p as V,pr as ie,qn as H,s as U,st as ae,vt as oe,wt as se,yt as ce,zt as le}from"./vendor-three-core-BlQthqEZ.js";import{a as ue,i as de,n as W,o as fe,r as pe,t as me}from"./vendor-three-DfP0iWOa.js";import{a as he,c as ge,d as _e,i as ve,n as G,o as ye,s as K,t as be,u as xe}from"./cabin-shaders-BnHVkQmj.js";import{a as q,f as Se,i as Ce,l as we,m as Te,r as Ee,y as De}from"./japan-world-l2V-2044.js";import{a as Oe,c as J,i as ke,n as Ae,o as je,r as Me,s as Ne,t as Pe}from"./cabin-ui-B2G1a6KO.js";import{t as Fe}from"./vendor-bvh-BSy3mXD-.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Ie=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],Le=he.props.map(e=>e.nodeName),Re=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function ze(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function Be(e){return Array.isArray(e)?e:[e]}function Ve(e,t){return Be(e.material).some(e=>t(e.name||``))}function He(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||Ve(e,e=>e===`Mat_Int_Glass_Carafe`)}function Y(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function Ue(e,t){return t||He(e)||Y(e)?!0:Ve(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function X(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||Ve(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function We(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||Ve(e,e=>e===`Mat_Terrace_Tub_Water`)}function Ge(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function Ke(e,t,n){if(!(e instanceof o)||Ge(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new se({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var qe=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],Je=11.2,Ye=10.4;function Xe(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof oe?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Ze(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof oe)return r;let i=null;return r.traverse(e=>{!i&&e instanceof oe&&(i=e)}),i}function Qe(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=Be(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function $e(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function et(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof O&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var tt=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),nt=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Z=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),rt=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],it=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),at=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),ot=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),st=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),ct=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),lt=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function ut(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function dt(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function ft(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=Be(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Z.has(t)||rt.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>it.has(e)))return!1;let t=ut(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(tt.has(e)||nt.some(t=>e.startsWith(t)))return!1;let c=ut(e,i);if(a.length>0){if(a.every(e=>st.has(e))||a.every(e=>ot.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>ct.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>at.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&dt(c)||a.every(e=>!lt.has(e))&&c&&c.min.y>=.27&&dt(c))return!1}return!0}function pt(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function mt(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function ht(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,a=ze(`models/nordic_cabin_mobile.glb`,e),o=ze(`models/nordic_cabin.glb`,e),s=ze(`textures/cabin_lightmap_mobile.webp`,e),c=ze(`textures/cabin_lightmap.webp`,e),l=ze(`textures/cabin_lightmap.png`,e),u=0,d=0,f=()=>{t&&t(Math.min(1,Math.max(0,u*.8+d*.2)))};await pe.ready;let p=new de;p.setMeshoptDecoder(pe);let m=new S,[g,_]=await Promise.all([pt(p,r,a,o,e=>{u=e,f()}),mt(m,r,s,c,l,e=>{d=e,f()})]),v=g.gltf,y=g.variant,b=_.texture,x=_.variant;u=1,d=1,f(),b.name=`cabin_lightmap`,b.channel=1,b.colorSpace=``,b.flipY=!1,b.generateMipmaps=!0,b.minFilter=ae,b.magFilter=B,b.wrapS=L,b.wrapT=L,b.needsUpdate=!0;let C=v.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let w={};for(let e of Ie){let t=C.getObjectByName(e);if(t)w[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new i;t.name=e,C.add(t),w[e]=t}}let T={};for(let e of Le){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new i;t.name=e,C.add(t),T[e]=t}}let E=Xe(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),D=Xe(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),O=Xe(T.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),ee=Xe(T.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),A=Xe(T.Prop_Wall_Clock,C,`Clock_Hand_Hour`),j=Xe(T.Prop_Wall_Clock,C,`Clock_Hand_Minute`),M=Xe(T.Prop_Wall_Clock,C,`Clock_Hand_Second`),N=Ze(T.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),P=Ze(T.Prop_Study_PC,C,`Emissive_PC_Screen_L`),te=Ze(T.Prop_Study_PC,C,`Emissive_PC_Screen_R`),F=[];(T.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&F.push(e)}),F.sort((e,t)=>e.name.localeCompare(t.name));let I={};for(let e of Re)I[e]=[];let ne=[],R=new Set,z=[],V=new Set,ie=new Map,H=new Map,U=new Set,se=new re,ce=0;for(let e of Ie){let t=w[e],n=he.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof oe))return;let o=We(a),s=X(a),c=He(a),l=Y(a),u=Ue(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=Ke(t,H,U);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=Ke(a.material,H,U);e!==a.material&&(a.material=e)}}let d=Qe(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),V.has(a)||(V.add(a),z.push(a));else if(d!==null||i){let e=d??`cove`;R.has(a)||(R.add(a),$e(a,e,ie),I[e].push(a),ne.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of Be(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of Be(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&Be(a.material).every(e=>e.transparent),i=!r&&ft(a,e,t,n.castShadow,se);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of Be(a.material))e.forceSinglePass=!0;i&&(ce+=1)}})}let le=H.size;for(let e of U)e.dispose();U.clear();let ue=!1,W=null,fe=[],me=new Float32Array,ge=new Float32Array,_e=new k,ve=new k,G=T.Prop_Loft_Blinds??null;if(G&&F.length>=4){let e=[];for(let t=0;t<F.length;t+=1){let n=F[t],r=null;n instanceof oe?r=n:n.traverse(e=>{!r&&e instanceof oe&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){W=new h(t.geometry,i,e.length),W.name=`Loft_Blinds_Slats_Instanced`,W.castShadow=!0,W.receiveShadow=!0,W.frustumCulled=!1,G.add(W);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(ce=Math.max(0,ce-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}ce+=1,fe=e,me=new Float32Array(e.length),ge=new Float32Array(e.length),me.fill(NaN),ge.fill(NaN),ue=!0}}}let ye=()=>{if(!W||!G||fe.length===0)return;let e=!1;for(let t=0;t<fe.length;t+=1){let n=fe[t].pivot,r=n.rotation.x,i=n.position.y,a=me[t],o=ge[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<fe.length;e+=1){let{pivot:n,mesh:r}=fe[e];n.parent===G?(n.updateMatrix(),r===n?_e.copy(n.matrix):r.parent===n?(r.updateMatrix(),_e.multiplyMatrices(n.matrix,r.matrix)):(t||=(G.updateMatrixWorld(!0),ve.copy(G.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),_e.multiplyMatrices(ve,r.matrixWorld))):(t||=(G.updateMatrixWorld(!0),ve.copy(G.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),_e.multiplyMatrices(ve,r.matrixWorld)),W.setMatrixAt(e,_e),me[e]=n.rotation.x,ge[e]=n.position.y}W.instanceMatrix.needsUpdate=!0};ue&&(ye(),W?.computeBoundingBox(),W?.computeBoundingSphere());let K=[],be=new Set,xe=0;for(let e=0;e<qe.length;e+=1){let t=qe[e],n=T[t]??C.getObjectByName(t);n&&!be.has(n)&&(be.add(n),K.push(n))}let q=new Set;for(let e=0;e<K.length;e+=1)K[e].traverse(e=>{e instanceof oe&&e.visible&&!q.has(e)&&(q.add(e),xe+=1)});let Se=!1,Ce=0,we=e=>{if(e===Se)return;Se=e;let t=!e;for(let e=0;e<K.length;e+=1)K[e].visible=t;Ce=e?xe:0},Te=(e,t,n)=>e!==`isometric`||n!==null?(we(!1),Ce):(!Se&&t>Je?we(!0):Se&&t<Ye&&we(!1),Ce),Ee=()=>Ce;w.Col_Walkable.visible=!1;let De=0;return C.traverse(e=>{e instanceof oe&&!e.userData.skipLightmap&&!We(e)&&!X(e)&&e.geometry.hasAttribute(`uv1`)&&(De+=1)}),{gltf:v,root:C,lightmapTexture:b,groups:w,props:T,propAnimNodes:{vinylPlatter:E,vinylTonearm:D,pillBoxLid:O,weatherAnemometer:ee,blindSlats:F,clockHandHour:A,clockHandMinute:j,clockHandSecond:M,terraceTubWater:N,pcScreenLeft:P,pcScreenRight:te},emissives:I,emissiveMeshes:ne,mirrorMeshes:z,uv1MeshCount:De,shadowCasterCount:ce,assetVariant:y,lightmapVariant:x,physicalDowngradedCount:le,blindInstanced:ue,updateLod:Te,getLodCulledCount:Ee,syncBlindSlats:ye,dispose:()=>{let e=new Set,t=new Set,n=new Set;b.dispose(),n.add(b),W?.dispose(),C.traverse(r=>{if(r instanceof oe){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of Be(r.material))et(e,t,n)}})}}}var gt=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,_t=`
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
`;function vt(e){return e<0?0:e>1?1:e}function yt(e){let t=vt(e);return t*t*(3-2*t)}function bt(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=yt(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function xt(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function St(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function Ct(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function wt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new j(e);return n.name=`bollard_pool_radial`,n.colorSpace=C,n.wrapS=L,n.wrapT=L,n.needsUpdate=!0,n}function Tt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new j(e);return n.name=`plinth_contact_shadow`,n.colorSpace=C,n.wrapS=L,n.wrapT=L,n.needsUpdate=!0,n}var Et=`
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
`,Dt=`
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
`,Ot=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function kt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=Mt(n,new R);t.push(e)}else for(let e of G.soffitDownlights)t.push(new R(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=Mt(t,new R);n.push(e)}else for(let e of Ot)n.push(new R(e[0],e[1],e[2]));let i=Math.max(1,t.length+n.length*2),a=new ee(1,1,24,1,!0);a.translate(0,-.5,0);let o=new Float32Array(i*2),s=new u(o,2);a.setAttribute(`aConeMeta`,s);let c={uApexColor:{value:new P(`#ffd498`)},uBaseColor:{value:new P(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},l=new D({name:`Mat_Volumetric_Light_Cones`,vertexShader:Et,fragmentShader:Dt,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new h(a,l,i);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new r,p=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=0,o[p*2+1]=a,p+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=1,o[p*2+1]=.95,p+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=1,o[p*2+1]=.82,p+=1;return d.count=p,d.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{a.dispose(),l.dispose()}}}var At=`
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
`,jt=`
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
`;function Mt(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function Nt(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[Mt(e,new R)];let r=t*t,i=e.matrixWorld,a=new R,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new R(e.cx,e.cy,e.cz))}function Pt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.flames.length>0){let n=Mt(e.emissives.flames[0],new R);n.x+=.14,t.push({pos:n,groupId:0,radius:.95,colorMix:1,weight:.34})}else t.push({pos:new R(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(e.emissives.bollard.length>1)for(let n of e.emissives.bollard){let e=Mt(n,new R);t.push({pos:e,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of G.gardenBollards)t.push({pos:new R(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(e.emissives.stringBulbs.length===1){let n=Nt(e.emissives.stringBulbs[0],.14);for(let e of n)t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let n of e.emissives.stringBulbs){let e=Mt(n,new R);t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(e.emissives.sconces.length>=3)for(let n of e.emissives.sconces){let e=Mt(n,new R);t.push({pos:e,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of Ot)t.push({pos:new R(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(e.emissives.atriumPendant.length>0){let n=Mt(e.emissives.atriumPendant[0],new R);t.push({pos:n,groupId:4,radius:.78,colorMix:0,weight:.18})}if(e.emissives.deckLantern.length>0){let n=Mt(e.emissives.deckLantern[0],new R);t.push({pos:n,groupId:5,radius:.38,colorMix:.22,weight:.24})}let n=Math.max(1,t.length),i=new x(1,1),a=new Float32Array(n*4),o=new u(a,4);i.setAttribute(`aHaloMeta`,o);let s={uWarmAmber:{value:new P(`#ffbe66`)},uFireAmber:{value:new P(`#ff7a29`)},uGroupDriveA:{value:new te(1,1,1,1)},uGroupDriveB:{value:new ie(1,1)}},c=new D({name:`Mat_SinglePass_Glow_Halos`,vertexShader:At,fragmentShader:jt,uniforms:s,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),l=new h(i,c,n);l.name=`SinglePass_Glow_Halos`,l.castShadow=!1,l.receiveShadow=!1,l.frustumCulled=!1,l.renderOrder=4,l.visible=!1;let d=new r;for(let e=0;e<t.length;e+=1){let n=t[e];d.position.copy(n.pos),d.rotation.set(0,0,0),d.scale.set(1,1,1),d.updateMatrix(),l.setMatrixAt(e,d.matrix),a[e*4]=n.groupId,a[e*4+1]=n.radius,a[e*4+2]=n.colorMix,a[e*4+3]=n.weight}return l.count=t.length,l.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:l,uniforms:s,dispose:()=>{i.dispose(),c.dispose()}}}var Ft=384,It=192,Lt=512,Rt=256,zt=Ft/Lt,Bt=.333,Vt=1,Ht=16,Ut=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Q(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Wt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function Gt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Kt(e,t){let n=new j(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=B,n.magFilter=B,n.wrapS=L,n.wrapT=L,n.colorSpace=C,n.needsUpdate=!0,n}function qt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof se?i.clone():new se;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function Jt(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=Ft,t.height=It;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=Ft,r.height=It;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Kt(t,`PC_Dashboard_Left_Live`),s=Kt(r,`PC_Dashboard_Right_Live`),c=qt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=qt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(zt,0,0,zt,0,0);let i=Lt,a=Rt,o=e.time,s=vt(e.dayFactor),c=vt(e.mainLightDimmer),l=vt(e.hearthIntensity),u=Gt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Q(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),Q(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,Q(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(Wt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Q(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:vt((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:vt((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,Q(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Q(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;Q(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Q(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(zt,0,0,zt,0,0);let n=Lt,r=Rt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Q(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Q(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Q(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Q(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Q(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=Ut.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=Ut[e],r=e===u-1?vt(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(vt(Ut[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Q(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Q(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Q(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=vt(e.dayFactor),i=F.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>Ht&&y===0))return;let u=e.reducedMotion?Vt:Bt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function Yt(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof se)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new P(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new P(`#463f38`):r===`stringBulbs`?new P(`#2b2724`):r===`wellnessHalo`?new P(`#202328`):r===`tubLed`?new P(`#182126`):r===`stepLed`?new P(`#231d19`):r===`hearth`?e.clone():new P(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new P(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Xt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:vt(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Zt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:vt(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function Qt(e,t,n,a){let o=a?.isMobile??!1,s=a?.qualityMode??(o?`eco`:`ultra`),c=a?.singlePass??s===`eco`,u=new i;u.name=`Cabin_Lighting_Rig`,e.add(u),t.shadowMap.enabled=!0,t.shadowMap.type=1,t.shadowMap.autoUpdate=!1,t.shadowMap.needsUpdate=!0;let f=new ue(t);f.compileEquirectangularShader();let p=new W,m=f.fromScene(p,.04);p.dispose(),f.dispose(),e.environment=m.texture,e.environmentIntensity=.1,e.background=null;let g={uVoidColor:{value:new P(`#040406`)},uMidColor:{value:new P(`#0c0b10`)},uGlowInner:{value:new P(`#6c2f13`)},uGlowOuter:{value:new P(`#291207`)},uFloorBounce:{value:new P(`#261208`)},uGlowCenter:{value:new ie(.14,.8)},uGlowRadii:{value:new ie(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},_=new x(2,2),v=new D({name:`Mat_Backdrop_Void`,vertexShader:gt,fragmentShader:_t,uniforms:g,depthWrite:!1,depthTest:!1,toneMapped:!0}),y=new oe(_,v);y.name=`Backdrop_Void`,y.frustumCulled=!1,y.renderOrder=-1e3,y.castShadow=!1,y.receiveShadow=!1,u.add(y);let b=new I(9156338,.88);b.name=`Light_Key_Directional`,b.position.set(-11.5,13.5,9.5),b.target.position.set(0,1.4,0),b.castShadow=!0,b.shadow.mapSize.set(2048,2048),b.shadow.camera.left=-11,b.shadow.camera.right=11,b.shadow.camera.top=11,b.shadow.camera.bottom=-11,b.shadow.camera.near=1,b.shadow.camera.far=42,b.shadow.bias=-35e-5,b.shadow.normalBias=.025,b.shadow.radius=2.4,u.add(b),u.add(b.target);let S=new I(8301298,.94);S.name=`Light_Rim_Directional`,S.position.set(-13.5,9.6,-10.2),S.target.position.set(0,2.2,0),S.castShadow=!1,u.add(S),u.add(S.target);let C=new d(2901099,460038,.11);C.name=`Light_Hemisphere_Fill`,u.add(C);let w=new l(0xff6616,8,9.4,2);w.name=`Light_Interior_Hearth`,w.position.set(-3.22,1.04,.5),w.castShadow=!1,u.add(w);let T=new l(0xff9c42,8.6,14.5,2);T.name=`Light_Interior_LivingStudy`,T.position.set(.55,2.55,.18),T.castShadow=!1;let E=new l(0xffa248,7.8,11.8,2);E.name=`Light_Interior_Loft`,E.position.set(2.15,4.48,-1.25),E.castShadow=!1;let O=wt(),ee=new x(1.85,1.85),k=new ce({name:`Mat_Bollard_Light_Pool`,map:O,color:new P(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),A=G.gardenBollards,j=Math.max(1,A.length),M=new h(ee,k,j);M.name=`Garden_Bollard_Pools`,M.castShadow=!1,M.receiveShadow=!1,M.frustumCulled=!1,M.renderOrder=2,M.count=A.length;let N=new r;N.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<A.length;e+=1){let t=A[e];N.position.set(t.position[0],t.position[1]+.045,t.position[2]),N.scale.set(1,1,1),N.updateMatrix(),M.setMatrixAt(e,N.matrix)}M.instanceMatrix.needsUpdate=!0,u.add(M);let te=Tt(),ne=new x(23.5,22.5),L=new ce({name:`Mat_Plinth_Contact_Shadow`,map:te,transparent:!0,opacity:.72,depthWrite:!1}),z=new h(ne,L,1);z.name=`Plinth_Contact_Shadow`,z.castShadow=!1,z.receiveShadow=!1,z.frustumCulled=!1,z.renderOrder=-10,N.position.set(0,-.955,0),N.rotation.set(-Math.PI*.5,0,0),N.scale.set(1,1,1),N.updateMatrix(),z.setMatrixAt(0,N.matrix),z.instanceMatrix.needsUpdate=!0,u.add(z);for(let e of n.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof se&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let re=Jt(n),B=Yt(n),V=kt(n);u.add(V.mesh);let H=Pt(n);u.add(H.mesh);let U={spring:{voidColor:new P(`#05060b`),midColor:new P(`#13111c`),glowInner:new P(`#5a2440`),glowOuter:new P(`#220e1e`),floorBounce:new P(`#15101a`)},summer:{voidColor:new P(`#03060c`),midColor:new P(`#0d1626`),glowInner:new P(`#13354f`),glowOuter:new P(`#08182a`),floorBounce:new P(`#0d1421`)},autumn:{voidColor:new P(`#040406`),midColor:new P(`#0c0b10`),glowInner:new P(`#6c2f13`),glowOuter:new P(`#291207`),floorBounce:new P(`#261208`)},winter:{voidColor:new P(`#03060d`),midColor:new P(`#0d1624`),glowInner:new P(`#15365e`),glowOuter:new P(`#0c192c`),floorBounce:new P(`#0e1726`)}},ae={spring:{voidColor:new P(`#354f6c`),midColor:new P(`#8ba3b8`),glowInner:new P(`#d4b4a8`),glowOuter:new P(`#6f859c`),floorBounce:new P(`#3b4552`)},summer:{voidColor:new P(`#274d7a`),midColor:new P(`#7da5cc`),glowInner:new P(`#bfd6ea`),glowOuter:new P(`#5a86b3`),floorBounce:new P(`#364556`)},autumn:{voidColor:new P(`#1b2738`),midColor:new P(`#6f5a4c`),glowInner:new P(`#e8a258`),glowOuter:new P(`#5b3c2b`),floorBounce:new P(`#221d1c`)},winter:{voidColor:new P(`#32455c`),midColor:new P(`#869cb3`),glowInner:new P(`#b6cce0`),glowOuter:new P(`#5d748f`),floorBounce:new P(`#374250`)}},le=new P(`#8fb5ee`),de=new P(`#84b0f2`),fe=new P(`#8bb6f2`),pe=new P(`#9ec6fc`),me=new P(`#fff1e0`),he=new P(`#fff7ed`),ge=new P(`#ffc482`),_e=new P(`#dcebff`),ve=new R(-11.5,13.5,9.5),ye=new R(-10.5,14.2,11),K=new R(-9.6,16.2,11.4),be=new R(-13.5,9.8,10.2),xe=new R(-11.2,10.4,12.2),q=new P(`#7eaaf2`),Se=new P(`#c9dcf2`),Ce=new P(`#b8d6f7`),we=new P(`#e0bfa0`),Te=new P(`#cde0f7`),Ee=new P(`#2c446b`),De=new P(`#070506`),Oe=new P(`#b7d0ea`),J=new P(`#a8ccf0`),ke=new P(`#d6b99c`),Ae=new P(`#c4d8ed`),je=new P(`#362d26`),Me=new P(`#ff4d12`),Ne=new P(`#ff6616`),Pe=new P(`#ff9836`),Fe=new P(`#ffae52`),Ie=new P(`#4be8dc`),Le=new P(`#84df8e`),Re=new P(`#ffce92`),ze=new P(`#e6f2ff`),Be=new P(`#34ebdc`),Ve=new P(`#5be89d`),He=new P,Y=new P,Ue=new P,X=new P,We=new R,Ge={spring:0,summer:0,autumn:1,winter:0},Ke=o,qe=s,Je=c,Ye=o?`balanced`:`high`,Xe=1,Ze=!1,Qe=0,$e=1,et=1,tt=1,nt=1,Z=1,rt=1,it=1,at=0,ot=2,st=0,ct=t.shadowMap.enabled,lt=t.domElement.width,ut=t.domElement.height,dt=new R(NaN,NaN,NaN),ft=NaN,pt=NaN,mt=NaN,ht=NaN,yt,Et,Dt=n.props.Prop_Front_Door??null,Ot=n.props.Prop_Patio_Door??null,At=n.groups.Roof_Detachable??null,jt=n.propAnimNodes.blindSlats[0]??null,Mt=Dt?Dt.rotation.y:0,Nt=Ot?Ot.position.x:0,Ft=At?At.position.y:0,It=!At||At.visible,Lt=jt?jt.rotation.x:0,Rt=!1,zt=null,Bt=e=>{Rt=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{zt=window.matchMedia(`(prefers-reduced-motion: reduce)`),Rt=zt.matches,zt.addEventListener?.(`change`,Bt)}catch{zt=null}let Vt=()=>{ot=Math.max(ot,1),t.shadowMap.enabled&&(t.shadowMap.needsUpdate=!0)},Ht=()=>{qe===`ultra`?(T.parent!==u&&u.add(T),E.parent!==u&&u.add(E),w.distance=9.4,Xe=3):(T.parent===u&&u.remove(T),E.parent===u&&u.remove(E),w.distance=13.5,Xe=1)},Ut=()=>{let e=Object.keys(B);for(let t=0;t<e.length;t+=1){let n=e[t],r=Je?!0:n===`pcScreen`,i=B[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}k.toneMapped!==Je&&(k.toneMapped=Je,k.needsUpdate=!0)},Q=e=>{let t=Math.max(0,e);return Je?t*2.8/(t+2.2):t},Wt=()=>{let e=Ke||qe===`eco`||Ye===`low`,n=e?1024:2048;(b.shadow.mapSize.x!==n||b.shadow.mapSize.y!==n)&&(b.shadow.mapSize.set(n,n),b.shadow.map&&(b.shadow.map.dispose(),b.shadow.map=null),b.shadow.needsUpdate=!0),b.shadow.radius=e?1.8:2.4,ot=Math.max(ot,2),t.shadowMap.enabled&&(t.shadowMap.needsUpdate=!0)};Ht(),Ut(),Wt(),H.mesh.visible=Je;let Gt=e=>{let t=e.qualityMode!==qe,n=e.singlePass!==Je,r=e.isMobile!==Ke||t;qe=e.qualityMode,Ke=e.isMobile,Je=e.singlePass,t&&Ht(),n&&(Ut(),H.mesh.visible=Je),r&&Wt()},Kt=()=>Xe,qt=(e,t)=>{let n=t??Ye;Ze&&e===Ke&&n===Ye||(Ke=e,Ye=n,Wt())};return{group:u,keyLight:b,rimLight:S,hemiLight:C,backdropMesh:y,update:r=>{let i=vt(r.dayFactor),a=vt(r.mainLightDimmer),o=vt(r.hearthIntensity),s=vt(r.blindsOpen),c=vt(r.cutawayFactor),l=r.time,u=r.reducedMotion??Rt,d=r.atriumPendantOn!==!1,f=r.terraceTubOn!==!1,p=r.stringLightsOn!==!1,m=r.wellnessMirrorMode??1,h=m===0?0:1,_=+(m===2),v=0;if(!Ze)(r.qualityMode!==void 0||r.singlePass!==void 0)&&Gt({qualityMode:r.qualityMode??qe,isMobile:r.isMobile,singlePass:r.singlePass??Je}),qt(r.isMobile,r.perfTier),$e=+!!r.deskLampOn,et=+!!r.bedsideLampOn,tt=+!!r.gardenLightsOn,nt=+!!d,Z=+!!f,rt=+!!p,it=h,at=_,Qe=l,Ze=!0;else{r.qualityMode!==void 0&&r.qualityMode!==qe||r.singlePass!==void 0&&r.singlePass!==Je?Gt({qualityMode:r.qualityMode??qe,isMobile:r.isMobile,singlePass:r.singlePass??Je}):(r.isMobile!==Ke||r.perfTier!==void 0&&r.perfTier!==Ye)&&qt(r.isMobile,r.perfTier),v=Math.min(.1,Math.max(0,l-Qe)),Qe=l;let e=1-Math.exp(-10*v);$e+=(+!!r.deskLampOn-$e)*e,et+=(+!!r.bedsideLampOn-et)*e,tt+=(+!!r.gardenLightsOn-tt)*e,nt+=(+!!d-nt)*e,Z+=(+!!f-Z)*e,rt+=(+!!p-rt)*e,it+=(h-it)*e,at+=(_-at)*e}let y=bt(r.seasonValue,Ge);xt(He,U.spring.voidColor,U.summer.voidColor,U.autumn.voidColor,U.winter.voidColor,y),xt(Y,ae.spring.voidColor,ae.summer.voidColor,ae.autumn.voidColor,ae.winter.voidColor,y),g.uVoidColor.value.copy(He).lerp(Y,i),xt(He,U.spring.midColor,U.summer.midColor,U.autumn.midColor,U.winter.midColor,y),xt(Y,ae.spring.midColor,ae.summer.midColor,ae.autumn.midColor,ae.winter.midColor,y),g.uMidColor.value.copy(He).lerp(Y,i),xt(He,U.spring.glowInner,U.summer.glowInner,U.autumn.glowInner,U.winter.glowInner,y),xt(Y,ae.spring.glowInner,ae.summer.glowInner,ae.autumn.glowInner,ae.winter.glowInner,y),g.uGlowInner.value.copy(He).lerp(Y,i),xt(He,U.spring.glowOuter,U.summer.glowOuter,U.autumn.glowOuter,U.winter.glowOuter,y),xt(Y,ae.spring.glowOuter,ae.summer.glowOuter,ae.autumn.glowOuter,ae.winter.glowOuter,y),g.uGlowOuter.value.copy(He).lerp(Y,i),xt(He,U.spring.floorBounce,U.summer.floorBounce,U.autumn.floorBounce,U.winter.floorBounce,y),xt(Y,ae.spring.floorBounce,ae.summer.floorBounce,ae.autumn.floorBounce,ae.winter.floorBounce,y),g.uFloorBounce.value.copy(He).lerp(Y,i),g.uDayFactor.value=i;let x=St(.92,.86,1.12,.9,y);g.uGlowStrength.value=F.lerp(x,.72,i);let D=y.winter*i*.04;e.environmentIntensity=F.lerp(.1,.46,i)+D+c*.03,xt(He,le,de,fe,pe,y),xt(Y,me,he,ge,_e,y),b.color.copy(He).lerp(Y,i),Ct(We,ye,K,be,xe,y),b.position.copy(ve).lerp(We,i);let O=St(.86,.82,.88,1.14,y),ee=St(2.85,2.95,3.1,2.75,y);b.intensity=F.lerp(O,ee,i);let j=t.domElement.width,P=t.domElement.height;(j!==lt||P!==ut)&&(lt=j,ut=P,ot=Math.max(ot,2));let te=t.shadowMap.enabled,I=te&&!ct;if(ct=te,te){t.shadowMap.autoUpdate&&(t.shadowMap.autoUpdate=!1);let e=Dt?Dt.rotation.y:0,a=Ot?Ot.position.x:0,o=At?At.position.y:0,l=!At||At.visible,d=jt?jt.rotation.x:0;Math.abs(d-Lt)>1e-4&&n.syncBlindSlats();let f=ot>0||I||b.shadow.map===null||Number.isNaN(dt.x)||b.position.distanceToSquared(dt)>1e-8||Math.abs(r.seasonValue-ft)>1e-4||Math.abs(i-pt)>1e-4||Math.abs(c-mt)>1e-4||Math.abs(s-ht)>1e-4||r.frontDoorOpen!==void 0&&r.frontDoorOpen!==yt||r.patioDoorOpen!==void 0&&r.patioDoorOpen!==Et||Math.abs(e-Mt)>1e-4||Math.abs(a-Nt)>1e-4||Math.abs(o-Ft)>1e-4||l!==It||Math.abs(d-Lt)>1e-4;!f&&!u&&(st+=v,st>=(i>.08?Ye===`low`?.2:Ke?.14:.1:Ye===`low`?.5:Ke?.4:.25)&&(f=!0)),f&&(t.shadowMap.needsUpdate=!0,st=0,ot>0&&--ot,dt.copy(b.position),ft=r.seasonValue,pt=i,mt=c,ht=s,r.frontDoorOpen!==void 0&&(yt=r.frontDoorOpen),r.patioDoorOpen!==void 0&&(Et=r.patioDoorOpen),Mt=e,Nt=a,Ft=o,It=l,Lt=d)}xt(Ue,Se,Ce,we,Te,y),S.color.copy(q).lerp(Ue,i),S.intensity=F.lerp(.94,.84,i),xt(X,Oe,J,ke,Ae,y),C.color.copy(Ee).lerp(X,i),C.groundColor.copy(De).lerp(je,i),C.intensity=F.lerp(.11,.44,i);let ne=1-.58*i,R=o>.005?o**.78:0,z=o>.01?o**1.55:0,ie=.55+.45*z,oe=1+ie*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),se=vt((oe-.82)/.38),ce=.38*R+.62*o;if(Xe===1){let e=(a*2.2+nt*.45+$e*.35+et*.35)*ne*(1+c*.22);w.intensity=ce*8.8*oe*(1-.42*i)+e;let t=vt(ce*1.15);He.copy(Me).lerp(Ne,z),Y.copy(He).lerp(Pe,se*(.35+.65*z)),w.color.setHex(0xffa048).lerp(Y,t),w.position.set(F.lerp(-.4,-2.75,t)+.04*ie*t*Math.sin(l*9.1),F.lerp(2.15,1.18,t)+.03*ie*t*Math.sin(l*11.4+.7),F.lerp(.32,.5,t)+.03*ie*t*Math.cos(l*8.3))}else{w.intensity=ce*8*oe*(1-.45*i),He.copy(Me).lerp(Ne,z),w.color.copy(He).lerp(Pe,se*(.35+.65*z)),w.position.set(-3.22+.04*ie*Math.sin(l*9.1),1.04+.03*ie*Math.sin(l*11.4+.7),.5+.03*ie*Math.cos(l*8.3)),T.intensity=(a*7.8+nt*1.2+ce*1.15+$e*1.15+rt*.45)*ne*(1+c*.28);let e=a*.42+et*.58,t=1+(1-s)*.12;E.intensity=(e*7.8+Z*.65)*ne*t*(1+c*.28)}let ue=1-.82*i,W=tt*.58*ue;if(k.opacity=W,M.visible=W>.008&&A.length>0,M.visible){let e=.86+.14*tt;N.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<A.length;t+=1){let n=A[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));N.position.set(n.position[0],n.position[1]+.045,n.position[2]),N.scale.set(r,r,1),N.updateMatrix(),M.setMatrixAt(t,N.matrix)}M.instanceMatrix.needsUpdate=!0}L.opacity=F.lerp(.68,.84,i);let G=F.lerp(1,.36,i),gt=F.lerp(1,.42,i),_t=F.lerp(1,.62,i),wt=F.lerp(1,.58,i),Tt=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),kt=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),Pt=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);Xt(B.hearth,Q(R*3.55*Tt*_t));let zt=o>.01;for(let e=0;e<n.emissives.flames.length;e+=1)n.emissives.flames[e].visible=zt;Xt(B.flames,Q(z*4.15*kt*_t),z);let Bt=1-.58*c;Xt(B.soffit,Q(a*3.45*G*Bt),a),Xt(B.stepLed,Q(a*2.85*G),a),Xt(B.cove,Q(a*2.85*G),a),Xt(B.dimmerHalo,Q((.32+.68*a)*2.35*wt),.32+.68*a),Xt(B.floorLamp,Q(a*2.95*gt),a);let Vt=Math.max(tt*.9,a*.65);Xt(B.deckLantern,Q(Vt*2.65*Pt*G),Vt),Xt(B.bollard,Q(tt*4.9*G),tt),Xt(B.deskLamp,Q($e*3.15*gt),$e),Xt(B.bedsideLamp,Q(et*2.95*gt),et);let Ht=1.85*(.45+.55*a)*F.lerp(1,.58,i);Xt(B.atriumPendant,Q(F.lerp(.04,Ht,nt)),nt);let Ut=F.lerp(1,.72,i);if(r.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);He.copy(Fe).lerp(Ie,e);let t=(1.92+.56*e)*Ut;Zt(B.espressoLed,He,Q(t),1)}else r.espressoCupReady?Zt(B.espressoLed,Le,Q(1.6*Ut),1):Zt(B.espressoLed,Fe,Q(.9*Ut),.85);Xt(B.tubLed,Q(F.lerp(2.3,.9,i)*Z),Z),Y.copy(Re).lerp(ze,at);let Wt=F.lerp(2.35,2.55,at),Kt=F.lerp(1.55,1.75,at);Zt(B.wellnessHalo,Y,Q(F.lerp(Wt,Kt,i)*it),it);let Jt=F.lerp(3,1.15,i);Xt(B.stringBulbs,Q(F.lerp(.02,Jt,rt)),rt);let Yt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);Xt(B.mantelCandles,Q(Yt*F.lerp(1,.52,i)),1),Xt(B.sconces,Q(F.lerp(2.4,.5,i)*tt),tt),re.update(r,v,y);let Qt=r.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);Ue.copy(r.pillTakenToday?Ve:Be),Zt(B.pillLed,Ue,Q((r.pillTakenToday?1.85:2.25)*Qt*wt));let $t=1+.1*Math.sin(l*2.2+1);Xt(B.weatherRing,Q(2.45*$t*wt));let en=r.vinylPlaying===!1?.45:1,tn=1+.06*Math.sin(l*2.6+.4);Xt(B.vinylLed,Q(2.3*en*tn*wt));let nn=(1-i)*(1-c),rn=(.25+.75*a)*vt(a/.05),an=Math.min(.05,.044*nn*rn),on=Math.min(.06,.052*nn*(.25+.75*a)*tt);if(V.uniforms.uSoffitAlpha.value=an,V.uniforms.uSconceAlpha.value=on,V.mesh.visible=an>.002||on>.002,Je){let e=1-.76*i,t=z*kt*(1-.56*i),n=tt*e,r=rt*e,o=tt*e*(.35+.65*a),s=nt*(.45+.55*a)*(1-.62*i),c=Vt*Pt*e;H.uniforms.uGroupDriveA.value.set(t,n,r,o),H.uniforms.uGroupDriveB.value.set(s,c),H.mesh.visible=t>.01||n>.01||r>.01||o>.01||s>.01||c>.01}else H.mesh.visible&&(H.mesh.visible=!1)},setQuality:qt,setPerfTier:e=>{Ze&&e===Ye||(Ye=e,Wt())},setRenderMode:Gt,getActivePointLightCount:Kt,requestShadowUpdate:Vt,dispose:()=>{zt?.removeEventListener?.(`change`,Bt),zt=null,e.remove(u),e.environment===m.texture&&(e.environment=null),m.dispose(),H.dispose(),V.dispose(),re.dispose(),_.dispose(),v.dispose(),M.dispose(),ee.dispose(),k.dispose(),O.dispose(),z.dispose(),ne.dispose(),L.dispose(),te.dispose(),b.shadow.map&&(b.shadow.map.dispose(),b.shadow.map=null)}}}var $t=`modulepreload`,en=function(e){return`/home/`+e},tn={},nn={},rn=function(e){return e.pathname.endsWith(`.css`)},an=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},on=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=en(t,n);let r=s(t),i=rn(r);return an(tn,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?nn[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:$t,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete nn[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(nn[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},sn=null,cn=null;function ln(){return sn?Promise.resolve(sn):(cn||=on(()=>import(`./postprocessingVendor-Bi4Z5KxX.js`).then(e=>(sn=e,e)),__vite__mapDeps([0,1,2])),cn)}var un=1.08,dn=.78,fn=1.05,pn=.26,mn=.62,hn=.3,gn=.48;function _n(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function vn(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,u=r?.exposure??un,d=r?.bloomIntensity??dn,f=r?.bloomThreshold??fn,p=r?.bloomSmoothing??pn,m=r?.bloomRadius??mn,h=r?.vignetteOffset??hn,g=r?.vignetteDarkness??gn,_=0,v=0,y=new ie,b=sn,x=null,S=null,C=null,w=null,T=null,D=null,O=null,ee=null,k=null,A=!1,j=null,M=()=>{e.toneMapping=s||c||x===null?6:0,e.toneMappingExposure=u},N=()=>!x||!b?null:k||(O=new b.ToneMappingEffect({mode:b.ToneMappingMode.AGX}),ee=new b.VignetteEffect({offset:h,darkness:g}),k=new b.EffectPass(n,O,ee),k.renderToScreen=!0,k.enabled=!1,x.addPass(k),k),P=()=>{if(!x||!C||!D)return;let e=_n(o,a,i);if(x.multisampling!==e.multisampling&&(x.multisampling=e.multisampling),A=e.bloomEnabled,e.bloomEnabled)C.mipmapBlurPass.levels!==e.bloomLevels&&(C.mipmapBlurPass.levels=e.bloomLevels),Math.abs(C.resolution.scale-e.bloomResolutionScale)>.001&&(C.resolution.scale=e.bloomResolutionScale),Math.abs(C.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(C.luminancePass.resolution.scale=e.luminanceResolutionScale),D.enabled=!0,k&&(k.enabled=!1);else{let e=N();D.enabled=!1,e&&(e.enabled=!0)}},te=r=>{if(l||x)return;b=r;let s=_n(o,a,i);x=new r.EffectComposer(e,{frameBufferType:E,multisampling:s.multisampling}),x.autoRenderToScreen=!1,S=new r.RenderPass(t,n),S.renderToScreen=!1,C=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:f,luminanceSmoothing:p,intensity:d,radius:m,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),C.luminancePass.resolution.scale=s.luminanceResolutionScale,w=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),T=new r.VignetteEffect({offset:h,darkness:g}),D=new r.EffectPass(n,C,w,T),D.renderToScreen=!0,x.addPass(S),x.addPass(D),P(),_>0&&v>0?x.setSize(_,v,!1):(e.getSize(y),y.x>0&&y.y>0&&x.setSize(Math.floor(y.x),Math.floor(y.y),!1)),M()},F=()=>l||s||c?Promise.resolve():x?(P(),M(),Promise.resolve()):sn?(te(sn),Promise.resolve()):(j||=ln().then(e=>{j=null,l||s||c?M():te(e)}).catch(e=>{j=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),M()}),j);M(),s||F();let I=()=>l||s||c?Promise.resolve():F(),ne=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,x&&P()};return{get composer(){return x},get bloomEffect(){return C},get toneMappingEffect(){return w},get vignetteEffect(){return T},ensureReady:I,render:r=>{l||(s||c||!x?e.render(t,n):x.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));_=n,v=r,x&&x.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(u=t.exposure,e.toneMappingExposure=u),t.bloomIntensity!==void 0&&(d=t.bloomIntensity,C&&(C.intensity=d)),t.bloomThreshold!==void 0&&(f=t.bloomThreshold,C&&(C.luminanceMaterial.threshold=f)),t.bloomSmoothing!==void 0&&(p=t.bloomSmoothing,C&&(C.luminanceMaterial.smoothing=p)),t.bloomRadius!==void 0&&(m=t.bloomRadius,C&&(C.mipmapBlurPass.radius=m)),t.vignetteOffset!==void 0&&(h=t.vignetteOffset,T&&(T.offset=h),ee&&(ee.offset=h)),t.vignetteDarkness!==void 0&&(g=t.vignetteDarkness,T&&(T.darkness=g),ee&&(ee.darkness=g))},setQuality:ne,setPerfTier:ne,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!x||!A||!C?0:C.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&x!==null&&A,setSinglePass:e=>{l||(s=e,!s&&!c&&F(),M())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&F(),M())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,C?.dispose(),w?.dispose(),T?.dispose(),D?.dispose(),O?.dispose(),ee?.dispose(),k?.dispose(),S?.dispose(),x?.dispose(),C=null,w=null,T=null,D=null,O=null,ee=null,k=null,S=null,x=null)}}}var yn=240,bn=90,xn=210,Sn=650,Cn=14,wn=40,Tn=24,En=52,Dn=28,On=14,kn=90,An=new R(-9,0,-8.5),jn=new R(18,11,17),Mn=.14;function Nn(){let e=G.floors.groundCabin.box,t=ve.living.box3,n=G.floors.loftMezzanine.footprint,r=G.floors.upperRoofTerrace.box,i=G.chimney.flueBox,a=G.roof.slopePlane,o=G.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??G.loftFloorY+.08;return{uRoofParams:{value:new te(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new R(e.min[0]-Mn,-.25,e.min[2]-Mn)},uExclGroundMax:{value:new R(e.max[0]+Mn,o+.04,e.max[2]+Mn)},uExclAtriumMin:{value:new R(t.min[0]-Mn,G.groundCeilingY,r.max[2]-Mn)},uExclAtriumMaxXZ:{value:new ie(t.max[0]+Mn,t.max[2]+Mn)},uExclLoftMin:{value:new R(n.min[0]-Mn,n.min[1],n.min[2]-Mn)},uExclLoftMaxXZ:{value:new ie(n.max[0]+Mn,n.max[2]+Mn)},uExclFlueMin:{value:new R(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new R(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var Pn=`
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
`;function Ln(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Rn(e){return e<0?0:e>1?1:e}function zn(e,t,n){let r=Rn((n-e)/(t-e));return r*r*(3-2*r)}function Bn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=Rn((a-n)/(r-n));return 1-o*o*(3-2*o)}function Vn(e,t,n,r){let i=new g(t.clone(),n);e.boundingSphere=i,e.boundingBox=new re(new R(t.x-n,t.y-n,t.z-n),new R(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=i.clone(),r.boundingBox=e.boundingBox.clone())}function Hn(e,t){let n=new k;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Un(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new ne;return r.setAttribute(`position`,new A(e,3)),r.setAttribute(`uv`,new A(t,2)),r.setIndex(new A(n,1)),r.computeVertexNormals(),r}function Wn(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new ne;return r.setAttribute(`position`,new A(e,3)),r.setAttribute(`uv`,new A(t,2)),r.setIndex(new A(n,1)),r.computeVertexNormals(),r}function Gn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new ne;return a.setAttribute(`position`,new A(e,3)),a.setAttribute(`uv`,new A(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Kn(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new ne;return a.setAttribute(`position`,new A(e,3)),a.setAttribute(`uv`,new A(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function qn(e){let t=Ln(104729),n=Un(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=G.trees.filter(e=>e.species!==`pine`);for(let e=0;e<yn;e++){let n,s,c;if(e<Math.floor(yn*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new u(r,3)),n.setAttribute(`aPhase`,new u(i,4)),n.setAttribute(`aDrift`,new u(a,4));let s=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),c=new h(n,s,yn);return c.name=`Particles_Spring_Petals`,c.renderOrder=10,Hn(c,yn),Vn(n,new R(0,5.2,0),17.5,c),{mesh:c,geometry:n,material:s}}function Jn(e){let t=Ln(229937),n=new ne,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=G.trees,s=G.shrubs;for(let e=0;e<bn;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new A(r,3)),n.setAttribute(`aOrbit`,new A(i,4)),n.setAttribute(`aPulse`,new A(a,4)),Vn(n,new R(0,2.2,0),14);let c=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),l=new p(n,c);return l.name=`Particles_Summer_Fireflies`,l.renderOrder=14,{points:l,geometry:n,material:c}}function Yn(e){let t=Ln(389117),n=Wn(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),s=[new P(`#d86c1c`),new P(`#b12418`),new P(`#e6a227`),new P(`#943916`),new P(`#d64718`)],c=new P,l=G.trees.filter(e=>e.species!==`pine`);for(let e=0;e<xn;e++){let n,u,d;if(e<Math.floor(xn*.36)&&l.length>0){let r=l[e%l.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,d=r.position[2]+Math.sin(i)*a,u=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,d=-7.9+t()*15.8,u=t()*10.4;r[e*3]=n,r[e*3+1]=u,r[e*3+2]=d,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=s[Math.floor(t()*s.length)],p=s[Math.floor(t()*s.length)];c.copy(f).lerp(p,t()*.45),o[e*3]=c.r,o[e*3+1]=c.g,o[e*3+2]=c.b}n.setAttribute(`aAnchor`,new u(r,3)),n.setAttribute(`aPhase`,new u(i,4)),n.setAttribute(`aDrift`,new u(a,4)),n.setAttribute(`aColor`,new u(o,3));let d=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),f=new h(n,d,xn);return f.name=`Particles_Autumn_Leaves`,f.renderOrder=11,Hn(f,xn),Vn(n,new R(0,5.2,0),17.5,f),{mesh:f,geometry:n,material:d}}function Xn(e){let t=Ln(541063),n=new ne,r=new Float32Array(Sn*3),i=new Float32Array(Sn*4);for(let e=0;e<Sn;e++)r[e*3]=An.x+t()*jn.x,r[e*3+1]=An.y+t()*jn.y,r[e*3+2]=An.z+t()*jn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new A(r,3)),n.setAttribute(`aSnow`,new A(i,4)),Vn(n,new R(0,5.5,0),18);let a=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:An},uVolSize:{value:jn},...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new p(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function Zn(e){let t=Ln(777313),n=G.chimney.fireboxBox,r=K.Prop_Fireplace.animation.pivot,a=new R(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),o=new i;o.name=`Particles_Fireplace_Group`,o.position.copy(a);let s=Gn(),c=new Float32Array(42),l=new Float32Array(56),d=new Float32Array(42),f=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<Cn;e++){let n=f[e];c[e*3]=n[0],c[e*3+1]=n[1],c[e*3+2]=n[2],l[e*4]=n[3],l[e*4+1]=n[4],l[e*4+2]=n[5]*Math.PI/180,l[e*4+3]=t()*Math.PI*2,d[e*3]=-.022-t()*.022,d[e*3+1]=(t()-.5)*.035,d[e*3+2]=4.6+t()*2.8}s.setAttribute(`aFlameOffset`,new u(c,3)),s.setAttribute(`aFlameSpec`,new u(l,4)),s.setAttribute(`aFlameCurve`,new u(d,3));let m=new D({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),g=new h(s,m,Cn);g.name=`Particles_Fireplace_Flames`,g.renderOrder=15,Hn(g,Cn),Vn(s,new R(0,.28,0),2.2,g),o.add(g);let _=new ne,v=new Float32Array(120),y=new Float32Array(160),b=new Float32Array(120);for(let e=0;e<wn;e++)v[e*3]=(t()-.5)*.22,v[e*3+1]=t()*.04,v[e*3+2]=(t()-.5)*.36,y[e*4]=t(),y[e*4+1]=.42+t()*.52,y[e*4+2]=.025+t()*.055,y[e*4+3]=3.2+t()*4.2,b[e*3]=3.5+t()*4.5,b[e*3+1]=-.04-t()*.05,b[e*3+2]=(t()-.5)*.08;_.setAttribute(`position`,new A(v,3)),_.setAttribute(`aSpark`,new A(y,4)),_.setAttribute(`aSparkDir`,new A(b,3)),Vn(_,new R(0,.3,0),2.2);let x=new D({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),S=new p(_,x);S.name=`Particles_Fireplace_Sparks`,S.renderOrder=16,o.add(S);let C=new ne,w=new Float32Array(72),T=new Float32Array(96);for(let e=0;e<Tn;e++){let n=e/Tn*Math.PI*2+t()*.4,r=Math.sqrt(t());w[e*3]=Math.cos(n)*r*.13,w[e*3+1]=-.015+t()*.068,w[e*3+2]=Math.sin(n)*r*.21,T[e*4]=t()*Math.PI*2,T[e*4+1]=1.4+t()*2,T[e*4+2]=6+t()*6.5,T[e*4+3]=t()}C.setAttribute(`position`,new A(w,3)),C.setAttribute(`aCoal`,new A(T,4)),Vn(C,new R(0,.04,0),1.8);let E=new D({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),O=new p(C,E);return O.name=`Particles_Fireplace_Embers`,O.renderOrder=14,o.add(O),{group:o,flameMesh:g,sparkPoints:S,coalPoints:O,geometries:[s,_,C],materials:[m,x,E]}}function Qn(e){let t=Ln(918273),n=G.chimney.smokeOrigin,r=new T(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<En;e++){let n=(e+t()*.85)/En;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new u(i,4)),r.setAttribute(`aNozzle`,new u(a,3));let o=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new h(r,o,En);return s.name=`Particles_Chimney_Smoke`,s.position.set(n[0],n[1],n[2]),s.renderOrder=13,Hn(s,En),Vn(r,new R(.9,2.8,-.5),9.5,s),{mesh:s,geometry:r,material:o}}function $n(e){return{material:new D({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function er(e){let t=Ln(613921),n=K.Prop_Terrace_Tub.animation.pivot,r=new R(n[0],3.84,n[2]),i=new T(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<Dn;e++){let n=(e+t()*.82)/Dn;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/Dn*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new u(a,4)),i.setAttribute(`aRing`,new u(o,4));let s=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),c=new h(i,s,Dn);return c.name=`Particles_Tub_Steam`,c.position.copy(r),c.renderOrder=13,Hn(c,Dn),Vn(i,new R(.05,.45,0),1.8,c),{mesh:c,geometry:i,material:s}}function tr(e){let t=Ln(824519),n=new R(-1.62,1.15,-2.62),r=Kn(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<On;e++){let n=(e+t()*.78)/On;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/On*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new u(i,4)),r.setAttribute(`aCurl`,new u(a,4));let o=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),s=new h(r,o,On);return s.name=`Particles_Espresso_Steam`,s.position.copy(n),s.renderOrder=14,Hn(s,On),Vn(r,new R(0,.22,0),.75,s),{mesh:s,geometry:r,material:o}}function nr(e){let t=Ln(947381),n=new ne,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<kn;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new A(r,3)),n.setAttribute(`aDrift`,new A(i,4)),n.setAttribute(`aMote`,new A(a,4)),Vn(n,new R(0,2.8,-.5),7.5);let o=new D({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new p(n,o);return s.name=`Particles_Interior_Dust`,s.renderOrder=9,{points:s,geometry:n,material:o}}function rr(e){let t=new i;t.name=`Season_Particles_Root`;let n=Nn(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},a=qn(r),o=Jn(r),s=Yn(r),c=Xn(r),l=Zn(r),u=Qn(r),d=$n(r),f=er(r),p=tr(r),m=nr(r);t.add(a.mesh,o.points,s.mesh,c.points,l.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,i=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=Rn(e.hearthIntensity),_=d?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=Rn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),ee=zn(.2,.72,Rn(e.cutawayFactor??0)),k=Math.max(+!!e.isInterior,ee),A=!!e.isMobile,j=(.18+.82*k)*(A?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=i,C=_,w=D,T=O,E=j;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(i-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let a=O>T?4.5:2.6,o=1-Math.exp(-r*a);T+=(O-T)*o,O===0&&T<.002&&(T=0);let s=1-Math.exp(-r*5);E+=(j-E)*s}else x=n,S=i,C=_,w=D,T=O,E=j}let M=Bn(e.seasonValue,0),N=Bn(e.seasonValue,1),P=Bn(e.seasonValue,2),te=Bn(e.seasonValue,3),F=Rn(e.chimneySmokeIntensity),I=1+.55*Rn(P+te);r.uMotionTime.value=b,r.uDayFactor.value=Rn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=M,r.uSummerWeight.value=N,r.uAutumnWeight.value=P,r.uWinterWeight.value=te,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=F,r.uTubActive.value=w,r.uTubSteamBoost.value=I,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let ne=A?Math.round(kn*.5):kn;m.geometry.drawRange.count!==ne&&m.geometry.setDrawRange(0,ne),a.mesh.visible=M>.002,o.points.visible=N>.002,s.mesh.visible=P>.002,c.points.visible=te>.002,l.group.visible=C>.002,u.mesh.visible=F>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose(),c.geometry.dispose(),c.material.dispose();for(let e of l.geometries)e.dispose();for(let e of l.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var ir=.38,ar=.145,or=650,sr=.22,cr=.24,lr=.2,ur=.03,dr=5e-4,fr=4,pr=4096,mr=6800,hr=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function gr(e){return e===`rain`||e===`lofi`?e:`hearth`}function _r(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function vr(e){return _r(e,0,1)}function yr(e){return Number.isFinite(e)?(e%4+4)%4:2}function br(e){let t=yr(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function xr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Sr(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function Cr(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*fr)),r=Math.min(pr,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=xr(0x9e3779b9^e*0x85ebca6b),n=xr(0xc2b2ae35^e*668265263),c=xr(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}Sr(l,a.getChannelData(e),r,.65),Sr(u,o.getChannelData(e),r,.78),Sr(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function wr(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function Tr(){return typeof document<`u`&&document.hidden===!0}function Er(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||Tr()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=dr||(x.set(e,i),e.setTargetAtTime(i,n,r))}function D(){let e=wr();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=_r(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=Cr(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let D=a(l,1.07),O=i(t.createBiquadFilter());O.type=`bandpass`,O.frequency.value=1650,O.Q.value=.9,o(.17,320,O.frequency);let ee=i(t.createGain());ee.gain.value=0,D.connect(O),O.connect(ee),ee.connect(C);let k=i(t.createGain());k.gain.value=0,k.connect(C);let A=i(t.createGain());A.gain.value=1,A.connect(d);let j=a(l,.94),M=i(t.createBiquadFilter());M.type=`bandpass`,M.frequency.value=410,M.Q.value=.58,o(.085,95,M.frequency);let N=i(t.createGain());N.gain.value=0,j.connect(M),M.connect(N),N.connect(A);let P=i(t.createBiquadFilter());P.type=`lowpass`,P.frequency.value=5100,P.Q.value=.6;let te=i(t.createGain());te.gain.value=0,P.connect(te),te.connect(A);let F=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(P)};F(3860,4140,18,.34,-.32),F(4290,4560,21,.26,.34);let I=i(t.createGain());I.gain.value=1,I.connect(d);let ne=a(l,.97),L=i(t.createBiquadFilter());L.type=`bandpass`,L.frequency.value=360,L.Q.value=.85,o(.12,125,L.frequency);let R=i(t.createGain());R.gain.value=0,ne.connect(L),L.connect(R),R.connect(I);let z=a(c,.92),re=i(t.createBiquadFilter());re.type=`highpass`,re.frequency.value=740,re.Q.value=.65;let B=i(t.createBiquadFilter());B.type=`bandpass`,B.frequency.value=1950,B.Q.value=1.05,o(.18,460,B.frequency);let V=i(t.createGain());V.gain.value=.6,o(.23,.36,V.gain);let ie=i(t.createGain());ie.gain.value=0,z.connect(re),re.connect(B),B.connect(V),V.connect(ie),ie.connect(I);let H=i(t.createGain());H.gain.value=1,H.connect(d);let U=a(l,.88),ae=i(t.createBiquadFilter());ae.type=`bandpass`,ae.frequency.value=320,ae.Q.value=2.6,o(.075,100,ae.frequency);let oe=i(t.createGain());oe.gain.value=0,U.connect(ae),ae.connect(oe),oe.connect(H);let se=a(u,.8),ce=i(t.createBiquadFilter());ce.type=`lowpass`,ce.frequency.value=170,ce.Q.value=.6;let le=i(t.createGain());le.gain.value=0,se.connect(ce),ce.connect(le),le.connect(H);let ue=i(t.createGain());ue.gain.value=1,ue.connect(d);let de=a(l,1.03),W=i(t.createBiquadFilter());W.type=`highpass`,W.frequency.value=240,W.Q.value=.65;let fe=i(t.createBiquadFilter());fe.type=`lowpass`,fe.frequency.value=1650,fe.Q.value=.7;let pe=i(t.createGain());pe.gain.value=.85,o(.09,.14,pe.gain);let me=i(t.createGain());me.gain.value=0,de.connect(W),W.connect(fe),fe.connect(pe),pe.connect(me),me.connect(ue);let he=a(u,.91),ge=i(t.createBiquadFilter());ge.type=`lowpass`,ge.frequency.value=135,ge.Q.value=1.15;let _e=i(t.createGain());_e.gain.value=0,he.connect(ge),ge.connect(_e),_e.connect(ue);let ve=i(t.createGain());ve.gain.value=0,ve.connect(ue);let G=i(t.createGain());G.gain.value=1,G.connect(d);let ye=i(t.createBiquadFilter());ye.type=`lowpass`,ye.frequency.value=920,ye.Q.value=.65;let K=i(t.createGain());K.gain.value=0,ye.connect(K),K.connect(G);let be=a(l,.98),xe=i(t.createBiquadFilter());xe.type=`bandpass`,xe.frequency.value=1480,xe.Q.value=.85;let q=i(t.createGain());q.gain.value=0,be.connect(xe),xe.connect(q),q.connect(d);let Se=i(t.createGain());Se.gain.value=0,Se.connect(d);let Ce=i(t.createGain());Ce.gain.value=1,Ce.connect(d);let we=t.createOscillator();we.type=`triangle`,we.frequency.value=240;let Te=t.createOscillator();Te.type=`sine`,Te.frequency.value=120,n.push(we,Te);let Ee=i(t.createGain());Ee.gain.value=.45;let De=i(t.createBiquadFilter());De.type=`lowpass`,De.frequency.value=480,De.Q.value=.8;let Oe=i(t.createGain());Oe.gain.value=.84,o(6.5,.14,Oe.gain);let J=i(t.createGain());J.gain.value=0,we.connect(De),Te.connect(Ee),Ee.connect(De),De.connect(Oe),Oe.connect(J),J.connect(Ce);let ke=a(l,1.12),Ae=i(t.createBiquadFilter());Ae.type=`bandpass`,Ae.frequency.value=2900,Ae.Q.value=1.1;let je=i(t.createGain());je.gain.value=0,ke.connect(Ae),Ae.connect(je),je.connect(Ce);let Me=a(l,.86),Ne=i(t.createBiquadFilter());Ne.type=`lowpass`,Ne.frequency.value=340,Ne.Q.value=.7,o(.14,85,Ne.frequency);let Pe=i(t.createGain());Pe.gain.value=0,Me.connect(Ne),Ne.connect(Pe),Pe.connect(d);let Fe=i(t.createGain());Fe.gain.value=.75,Fe.connect(d);let Ie=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(Ie)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:ee,springMistFilter:O,springDropBus:k,summerBus:A,summerBreezeGain:N,summerCricketGain:te,autumnBus:I,autumnBodyGain:R,autumnRustleGain:ie,winterBus:H,winterWhistleFilter:ae,winterWhistleGain:oe,winterBedGain:le,rainBus:ue,rainBodyFilter:fe,rainBodyGain:me,rainResonanceGain:_e,rainDropBus:ve,lofiBus:G,lofiWarmFilter:ye,lofiGain:K,vinylWarmthGain:q,vinylTickBus:Se,espressoBus:Ce,espressoPumpGain:J,espressoSteamGain:je,terraceTubGain:Pe,sfxBus:Fe,sources:n,nodes:r}}function O(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=_r((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function ee(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(O(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;O(e,t,.45+Math.random()*.25)}ee()}},a)}function k(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function A(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function j(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),A(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function M(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),A(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function N(e){let{ctx:t}=e,n=hr[l%hr.length];l=(l+1)%hr.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function P(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(j(e),Math.random()<.35&&j(e)),y>.08&&k(e),P())},n)}function te(t){o===null&&e&&T()&&b===`lofi`&&(t&&N(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(N(e),te(!1))},mr))}function F(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(M(e),F())},n)}function I(){T()?(v>.02?ee():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?P():a!==null&&(clearTimeout(a),a=null),b===`lofi`?te(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?F():s!==null&&(clearTimeout(s),s=null)):w(!0)}function ne(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=_r(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,fr-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=_r(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}},o=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=`sine`,a.frequency.setValueAtTime(t.carrierHz,i);let o=n.createOscillator();o.type=`sine`,o.frequency.setValueAtTime(t.carrierHz*t.modRatio,i);let s=n.createGain(),c=Math.max(1,t.modIndexHz);s.gain.setValueAtTime(c,i),s.gain.exponentialRampToValueAtTime(.5,i+t.dur*.65);let l=n.createGain(),d=t.attack??.002;l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(t.peak,i+d),l.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let f=l,p=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(p=n.createStereoPanner(),p.pan.value=_r(t.pan,-1,1),l.connect(p),f=p),o.connect(s),s.connect(a.frequency),a.connect(l),f.connect(e.sfxBus);let m=2,h=()=>{if(--m,!(m>0))try{o.disconnect(),s.disconnect(),a.disconnect(),l.disconnect(),p?.disconnect()}catch{}};A(a,h),A(o,h);try{o.start(i),a.start(i),o.stop(i+t.dur+.015),a.stop(i+t.dur+.015)}catch{u.delete(a),u.delete(o)}},s=e=>{i({type:`triangle`,freqStart:e.freq*1.008,freqEnd:e.freq,delay:e.delay,dur:e.dur,attack:.0025,peak:e.peak,pan:e.pan}),i({type:`sine`,freqStart:e.freq*2,delay:e.delay,dur:e.dur*.62,attack:.002,peak:e.peak*.42,pan:e.pan}),e.shimmer&&i({type:`sine`,freqStart:e.freq*3,delay:(e.delay??0)+.006,dur:e.dur*.45,attack:.002,peak:e.peak*.22,pan:e.pan})};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;case`suzu_bell`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:680,freqEnd:1180,q:1.3,dur:.14,attack:.018,peak:.032}),o({carrierHz:1185,modRatio:1.414,modIndexHz:460,delay:.035,dur:.34,peak:.04,pan:-.18}),o({carrierHz:1560,modRatio:2.73,modIndexHz:620,delay:.075,dur:.38,peak:.038,pan:.2}),o({carrierHz:1940,modRatio:1.618,modIndexHz:520,delay:.13,dur:.44,peak:.034,pan:-.06}),i({freqStart:3120,delay:.08,dur:.28,attack:.003,peak:.014,pan:.12});return;case`shishi_clack`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1420,freqEnd:780,q:1.5,dur:.085,attack:.008,peak:.026}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1850,q:2.4,delay:.03,dur:.014,attack:.001,peak:.068}),i({type:`triangle`,freqStart:545,freqEnd:512,delay:.03,dur:.115,attack:.0015,peak:.082}),i({type:`sine`,freqStart:1110,freqEnd:1065,delay:.03,dur:.068,attack:.0015,peak:.044}),i({type:`triangle`,freqStart:190,freqEnd:92,delay:.03,dur:.042,attack:.0015,peak:.048}),i({type:`triangle`,freqStart:522,freqEnd:505,delay:.145,dur:.075,attack:.0015,peak:.028}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1150,freqEnd:640,q:1.3,delay:.065,dur:.13,attack:.012,peak:.024});return;case`vending_clunk`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2800,q:2.2,dur:.01,attack:.001,peak:.045}),i({freqStart:1760,delay:.008,dur:.055,attack:.002,peak:.036}),i({freqStart:2349,delay:.058,dur:.062,attack:.002,peak:.028}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:780,freqEnd:540,q:1.6,delay:.145,dur:.055,attack:.003,peak:.038}),i({type:`triangle`,freqStart:138,freqEnd:62,delay:.21,dur:.078,attack:.002,peak:.088}),i({type:`sine`,freqStart:445,freqEnd:380,delay:.21,dur:.075,attack:.002,peak:.032}),i({type:`triangle`,freqStart:162,freqEnd:78,delay:.27,dur:.048,attack:.002,peak:.046});return;case`crane_collect`:{let e=[{freq:587.33,delay:0,dur:.34,pan:-.24},{freq:659.25,delay:.065,dur:.34,pan:-.12},{freq:698.46,delay:.13,dur:.36,pan:0},{freq:880,delay:.195,dur:.42,pan:.14},{freq:1174.66,delay:.265,dur:.62,pan:.24}];for(let t=0;t<e.length;t++){let n=e[t];s({freq:n.freq,delay:n.delay,dur:n.dur,peak:t===e.length-1?.052:.042,pan:n.pan,shimmer:!0})}return}case`stamp_hanko`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:920,q:.8,dur:.045,attack:.004,peak:.032}),i({type:`triangle`,freqStart:162,freqEnd:66,delay:.022,dur:.072,attack:.002,peak:.088}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.022,dur:.022,attack:.001,peak:.04}),i({freqStart:1046.5,delay:.085,dur:.36,attack:.003,peak:.028}),i({freqStart:2093,delay:.085,dur:.22,attack:.003,peak:.011});return;case`matcha_whisk`:for(let t=0;t<4;t++){let n=t%2==0;a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:n?1320:1850,freqEnd:n?2050:1240,q:1.4,delay:t*.092,dur:.074,attack:.014,peak:n?.048:.04,pan:n?-.14:.14})}i({freqStart:392,delay:.045,dur:.15,attack:.008,peak:.012});return;case`onsen_splash`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:280,freqEnd:620,q:.9,dur:.22,attack:.04,peak:.068,pan:-.12}),a({buffer:e.brownBuffer,filterType:`lowpass`,freqStart:540,freqEnd:240,q:.85,delay:.14,dur:.28,attack:.03,peak:.072,pan:.12}),i({freqStart:360,freqEnd:520,delay:.06,dur:.065,attack:.006,peak:.02,pan:-.16}),i({freqStart:440,freqEnd:630,delay:.15,dur:.06,attack:.006,peak:.018,pan:.18});return;case`hop`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:420,freqEnd:940,q:1.1,dur:.065,attack:.008,peak:.03}),i({freqStart:215,freqEnd:325,dur:.055,attack:.004,peak:.022}),a({buffer:e.brownBuffer,filterType:`lowpass`,freqStart:360,q:.8,delay:.085,dur:.028,attack:.002,peak:.028});return;case`matsuri_fanfare`:{a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:230,freqEnd:95,q:.85,dur:.22,attack:.035,peak:.052}),i({type:`triangle`,freqStart:88,freqEnd:54,delay:.03,dur:.34,attack:.006,peak:.092}),i({type:`triangle`,freqStart:94,freqEnd:58,delay:.31,dur:.28,attack:.006,peak:.068});let t=[{freq:293.66,delay:.06,dur:.45,pan:-.26,shimmer:!1},{freq:440,delay:.13,dur:.45,pan:-.16,shimmer:!1},{freq:587.33,delay:.2,dur:.5,pan:-.06,shimmer:!0},{freq:659.25,delay:.27,dur:.48,pan:.06,shimmer:!0},{freq:698.46,delay:.34,dur:.5,pan:.16,shimmer:!0},{freq:880,delay:.42,dur:.65,pan:.24,shimmer:!0},{freq:1174.66,delay:.5,dur:.85,pan:0,shimmer:!0}];for(let e=0;e<t.length;e++){let n=t[e];s({freq:n.freq,delay:n.delay,dur:n.dur,peak:e>=5?.052:.042,pan:n.pan,shimmer:n.shimmer})}o({carrierHz:1174.66,modRatio:2,modIndexHz:240,delay:.52,dur:.62,peak:.024,pan:-.18}),o({carrierHz:1760,modRatio:1.5,modIndexHz:260,delay:.56,dur:.64,peak:.02,pan:.18});return}default:return t}}function L(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!Tr(),o=!!d.fireplaceOn,s=!!d.isInterior,l=gr(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<ur)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=vr(d.hearthIntensity),C=o?S:0;v=C;let w=vr(d.dayFactor),T=br(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?ir:0,i,ar);let D=l===`hearth`?1:l===`rain`?.62:.48,O=l===`hearth`?1:l===`rain`?.42:.36,ee=s?158:108,k=s?4200:1550,A=C*D*(s?.42:.11),j=C*D*(s?.095:.018),M=C*D*(s?.28:.048);E(e.rumbleFilter.frequency,ee,i,cr),E(e.crackleWarmFilter.frequency,k,i,cr),E(e.rumbleGain.gain,A,i,lr),E(e.emberBodyGain.gain,j,i,lr),E(e.crackleBus.gain,M,i,lr);let N=(s?.36:1)*O,P=(s?.22:1)*O,te=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*N*te,i,sr),E(e.springMistFilter.frequency,s?1150:1650,i,cr),E(e.springMistGain.gain,T.spring*.065*P,i,sr),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*O,i,sr);let F=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*N*(.94+.08*w),i,sr),E(e.summerCricketGain.gain,T.summer*.032*F*(s?.28:1)*O,i,sr),E(e.autumnBodyGain.gain,T.autumn*.18*N*te,i,sr),E(e.autumnRustleGain.gain,T.autumn*.11*P*(.9+.15*w),i,sr);let ne=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,cr),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*ne*O,i,sr),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*ne*O,i,sr);let L=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,cr),E(e.rainBodyGain.gain,L?s?.075:.115:0,i,sr),E(e.rainResonanceGain.gain,L?s?.095:.024:0,i,sr),E(e.rainDropBus.gain,L?s?.44:.75:0,i,sr);let R=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,cr),E(e.lofiGain.gain,R?s?.46:.25:0,i,sr);let z=L||R;E(e.vinylWarmthGain.gain,z?s?.011:.006:0,i,sr),E(e.vinylTickBus.gain,z?s?.28:.14:0,i,sr),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,sr),I()}function R(){if(!n&&e){if(Tr())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!Tr()&&L(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,R),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=D(),!e))return;if(Tr()){L(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||Tr())return;L(!0);return}if(w(!0),!e)return;L(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},or)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:gr(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&L(!1))},playSfx(t){if(e&&T())try{ne(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,R),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function Dr(e,t,n){return e<t?t:e>n?n:e}function Or(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function kr(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,32);e.addColorStop(0,`rgba(4, 5, 8, 0.56)`),e.addColorStop(.45,`rgba(4, 5, 8, 0.28)`),e.addColorStop(.78,`rgba(4, 5, 8, 0.07)`),e.addColorStop(1,`rgba(4, 5, 8, 0.0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}let n=new j(e);return n.name=`Player_Avatar_ContactShadow_Tex`,n.colorSpace=C,n.generateMipmaps=!1,n.minFilter=B,n.magFilter=B,n.wrapS=L,n.wrapT=L,n.needsUpdate=!0,n}var Ar=new k,jr=new R,Mr=new le,Nr=new n,Pr=new R;function $(e,t=0,n=0,r=0,i=0,a=0,o=0,s=1,c=1,l=1){return jr.set(t,n,r),Nr.set(i,a,o,`XYZ`),Mr.setFromEuler(Nr),Pr.set(s,c,l),Ar.compose(jr,Mr,Pr),e.applyMatrix4(Ar),e}function Fr(e){let t=0,n=0;for(let r=0;r<e.length;r++){let i=e[r],a=i.getAttribute(`position`);if(!a)continue;i.getAttribute(`normal`)||i.computeVertexNormals(),t+=a.count;let o=i.getIndex();n+=o?o.count:a.count}let r=new Float32Array(t*3),i=new Float32Array(t*3),a=t>65534?new Uint32Array(n):new Uint16Array(n),o=0,s=0;for(let t=0;t<e.length;t++){let n=e[t],c=n.getAttribute(`position`);if(!c)continue;let l=n.getAttribute(`normal`),u=c.count;for(let e=0;e<u;e++){let t=(o+e)*3;r[t]=c.getX(e),r[t+1]=c.getY(e),r[t+2]=c.getZ(e),i[t]=l.getX(e),i[t+1]=l.getY(e),i[t+2]=l.getZ(e)}let d=n.getIndex();if(d){let e=d.count;for(let t=0;t<e;t++)a[s+t]=d.getX(t)+o;s+=e}else{for(let e=0;e<u;e++)a[s+e]=o+e;s+=u}o+=u,n.dispose()}let c=new ne;return c.setAttribute(`position`,new A(r,3)),c.setAttribute(`normal`,new A(i,3)),c.setIndex(new A(a,1)),c.computeBoundingBox(),c.computeBoundingSphere(),c}function Ir(e,t,n,r,i=.004,a=3){let o=Math.min(i,n*.35,e*.2,t*.2),s=Math.max(.002,e-o*2),c=Math.max(.002,t-o*2),l=Math.max(.001,n-o*2),u=Math.min(r,s*.45,c*.45),d=s*.5,p=c*.5,m=new f;m.moveTo(-d+u,-p),m.lineTo(d-u,-p),m.quadraticCurveTo(d,-p,d,-p+u),m.lineTo(d,p-u),m.quadraticCurveTo(d,p,d-u,p),m.lineTo(-d+u,p),m.quadraticCurveTo(-d,p,-d,p-u),m.lineTo(-d,-p+u),m.quadraticCurveTo(-d,-p,-d+u,-p);let h=new v(m,{depth:l,steps:1,curveSegments:a,bevelEnabled:o>4e-4,bevelThickness:o,bevelSize:o,bevelSegments:1});return h.translate(0,0,-l*.5),h.computeVertexNormals(),h}function Lr(e,t,n=.018,r=.62){let i=new H(e,8,7),a=i.getAttribute(`position`);for(let i=0;i<a.count;i++){let o=a.getX(i),s=a.getY(i),c=a.getZ(i),l=Dr(.5-s/(e*2),0,1),u=Math.sin(l*Math.PI)**.58*(1.12-l*.72),d=(.5-l)*t,f=o*u,p=c*r*u+n*l*l;a.setXYZ(i,f,d,p)}return i.computeVertexNormals(),i}function Rr(e,t,n,r,i=0,a=0,o=.36){let s=new V([...e],!1,`centripetal`),l=t+1,u=[],d=[],f=new R,p=new R,m=new R,h=new R,g=n*.5,_=r*.5;for(let e=0;e<=t;e++){let n=e/t;s.getPoint(n,f),s.getTangent(n,p).normalize(),m.set(f.x-i,0,f.z-a),m.lengthSq()<1e-5?m.set(0,1,0):m.normalize(),Math.abs(p.y)<.45&&f.y>o&&(m.y+=1.5,m.normalize());let r=m.dot(p);m.addScaledVector(p,-r),m.lengthSq()<1e-5?m.set(0,1,0):m.normalize(),h.crossVectors(p,m).normalize();let c=[[-g,_],[g,_],[g,-_],[-g,-_]];for(let e=0;e<4;e++){let[t,n]=c[e];u.push(f.x+h.x*t+m.x*n,f.y+h.y*t+m.y*n,f.z+h.z*t+m.z*n)}}for(let e=0;e<l-1;e++){let t=e*4,n=(e+1)*4;for(let e=0;e<4;e++){let r=(e+1)%4,i=t+e,a=t+r,o=n+e,s=n+r;d.push(i,o,s,i,s,a)}}d.push(0,1,2,0,2,3);let v=(l-1)*4;d.push(v,v+2,v+1,v,v+3,v+2);let y=new ne;y.setAttribute(`position`,new c(u,3)),y.setIndex(d);let b=y.toNonIndexed();return y.dispose(),b.computeVertexNormals(),b}function zr(){let n=new i;n.name=`Player_Avatar_Root`,n.visible=!1;let r=new i;r.name=`Player_Avatar_Body`,n.add(r);let a=[],o=[],s=e=>(a.push(e),e),c=(e,t,n,r=.02,i=.72)=>{let a=new se({name:e,color:t,roughness:n,metalness:r,envMapIntensity:i});return o.push(a),a},l=c(`Mat_Avatar_Coat`,2896702,.85,.02),u=c(`Mat_Avatar_Scarf`,0xd8c2a2,.92,0),d=c(`Mat_Avatar_Trouser`,2435376,.88,.02),f=c(`Mat_Avatar_Leather`,9132596,.58,.04),p=c(`Mat_Avatar_DarkLeather`,5518366,.56,.05),m=c(`Mat_Avatar_Boot`,8145960,.54,.05),h=c(`Mat_Avatar_Parchment`,0xe5dac2,.88,0),g=c(`Mat_Avatar_Skin`,0xe8c3a8,.72,0),_=c(`Mat_Avatar_Hair`,3285788,.76,.03),v=c(`Mat_Avatar_Brass`,0xcfa062,.34,.72,.95),b=c(`Mat_Avatar_Silver`,0xd2d8df,.25,.84,1),S=c(`Mat_Avatar_CameraDark`,1580066,.42,.18,.9),C=(e,t,n)=>{let r=new oe(e,t);return r.name=n,r.castShadow=!1,r.receiveShadow=!0,r},T=kr(),E=s(new x(.84,.84)),D=new ce({name:`Mat_Avatar_ContactShadow`,map:T,transparent:!0,opacity:.78,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),O=new oe(E,D);O.name=`Player_Avatar_ContactShadow`,O.rotation.x=-Math.PI*.5,O.position.y=.012,O.renderOrder=1,O.castShadow=!1,O.receiveShadow=!1,n.add(O);let ee=new i;ee.name=`Avatar_PelvisPivot`,ee.position.y=.78,r.add(ee);let k=new i;k.name=`Avatar_TorsoPivot`,k.position.y=.04,ee.add(k);let A=[],j=[new ie(.001,-.22),new ie(.14,-.22),new ie(.184,-.26),new ie(.186,-.246),new ie(.17,-.125),new ie(.148,.045),new ie(.155,.185),new ie(.16,.3),new ie(.148,.395),new ie(.108,.436),new ie(.064,.45),new ie(.001,.45)];A.push($(new e(j,20),0,0,0,0,0,0,1.06,1,.74)),A.push($(new M(.07,.228,5,12),0,.4,0,0,0,Math.PI*.5,1,.9,1.04));for(let e of[-1,1])A.push($(Ir(.056,.175,.024,.006,.003,2),e*.049,.34,.118,-.12,e*.28,-e*.32)),A.push($(Ir(.05,.066,.026,.006,.003,2),e*.07,.415,.088,-.08,e*.42,-e*.44)),A.push($(Ir(.08,.104,.018,.014,.003,3),e*.102,-.095,.116,-.09,e*.4,0)),A.push($(Ir(.084,.028,.024,.006,.003,2),e*.104,-.046,.12,-.09,e*.4,0));A.push($(Ir(.028,.49,.014,.004,.002,2),.004,-.01,.122,-.052,0,0)),A.push($(Ir(.186,.038,.02,.008,.003,2),0,.024,-.114)),A.push($(new U(.018,.255,.012),0,-.122,-.12,.088,0,0)),k.add(C(s(Fr(A)),l,`Avatar_Coat_Torso`));let N=[];N.push($(new t(.096,.045,10,22),0,.456,.004,Math.PI*.5,0,0,1.12,1.06,1.04)),N.push($(new t(.088,.036,9,20),0,.494,.002,Math.PI*.5+.07,.06,0,1.08,1.04,1));for(let e=0;e<18;e++){let n=e/18*Math.PI*2,r=Math.cos(n)*.104,i=Math.sin(n)*.098+.004;N.push($(new t(.045,.0095,5,10),r,.47+Math.sin(n*2)*.004,i,.16,-n,0))}N.push($(Ir(.096,.155,.042,.014,.004,2),0,.352,.104,-.1,0,0)),N.push($(Ir(.072,.242,.022,.009,.004,2),.062,.296,.132,-.045,.2,.025));for(let e=0;e<4;e++){let t=(e-1.5)*.017;N.push($(new M(.0055,.218,2,6),.062+t*Math.cos(.2),.296,.142-t*Math.sin(.2),-.045,.2,.025))}for(let e=0;e<6;e++){let t=(e-2.5)*.012,n=(e%2*2-1)*.035;N.push($(new M(.0046,.032,2,5),.064+t*Math.cos(.2),.154,.137-t*Math.sin(.2),-.03,.2,.025+n))}k.add(C(s(Fr(N)),u,`Avatar_Scarf`));let P=[],te=[new R(-.174,.022,-.008),new R(-.142,.092,.088),new R(-.04,.214,.136),new R(.056,.354,.126),new R(.104,.452,.014)],F=[new R(.104,.452,.014),new R(.088,.41,-.096),new R(-.028,.22,-.124),new R(-.128,.088,-.106),new R(-.174,.022,-.074)];P.push(Rr(te,16,.016,.006,0,0,.35)),P.push(Rr(F,16,.016,.006,0,0,.35)),k.add(C(s(Fr(P)),p,`Avatar_Crossbody_Strap`));let I=[],ne=[.19,.075,-.04],L=[.128,.124,.129];for(let e=0;e<3;e++)I.push($(new w(.012,.013,.009,10),.003,ne[e],L[e],Math.PI*.5,0,0));for(let e of[-1,1])I.push($(new w(.011,.012,.009,10),e*.07,.024,-.126,Math.PI*.5,0,0));k.add(C(s(Fr(I)),v,`Avatar_Torso_Brass`));let z=new i;z.name=`Avatar_BackpackPivot`,z.position.set(0,.39,-.02),k.add(z);let re=[];re.push($(Ir(.224,.28,.114,.032,.012,3),0,-.165,-.152)),re.push($(new w(.054,.054,.21,12,1,!1,0,Math.PI),0,-.055,-.152,0,0,Math.PI*.5)),re.push($(Ir(.218,.134,.024,.024,.007,3),0,-.12,-.21,-.07,0,0)),re.push($(Ir(.168,.102,.044,.016,.007,3),0,-.24,-.222)),re.push($(Ir(.172,.024,.048,.008,.004,2),0,-.19,-.222));for(let e of[-1,1]){re.push($(Ir(.04,.112,.08,.014,.006,3),e*.118,-.226,-.152)),re.push($(Ir(.024,.15,.012,.004,.002,2),e*.056,-.128,-.223,-.05,0,0)),re.push($(Ir(.024,.112,.012,.004,.002,2),e*.056,-.242,-.246)),re.push($(new t(.0295,.0042,6,12),e*.124,-.052,-.164,0,Math.PI*.5,0));let n=[new R(e*.086,-.024,-.102),new R(e*.116,.042,-.064),new R(e*.128,.074,.024),new R(e*.132,-.024,.126),new R(e*.136,-.152,.126),new R(e*.158,-.236,.018),new R(e*.112,-.252,-.106)];re.push(Rr(n,18,.032,.008,0,.02,.01))}re.push($(new t(.04,.009,6,12,Math.PI),0,-.004,-.128)),z.add(C(s(Fr(re)),f,`Avatar_Backpack_Leather`));let B=[];B.push($(new w(.028,.028,.304,14,1,!0),0,-.052,-.164,0,0,Math.PI*.5)),B.push($(new w(.02,.02,.308,12,1,!0),0,-.052,-.164,0,0,Math.PI*.5)),B.push($(new w(.012,.012,.296,10),0,-.052,-.164,0,0,Math.PI*.5)),B.push($(new y(.02,.028,14),.152,-.052,-.164,0,Math.PI*.5,0)),B.push($(new y(.02,.028,14),-.152,-.052,-.164,0,-Math.PI*.5,0)),z.add(C(s(Fr(B)),h,`Avatar_Backpack_Map`));let V=[],ae=(e,t,n)=>{let r=.031,i=.023,a=.005,o=.008;V.push($(new U(r,a,o),e,t+i*.5,n),$(new U(r,a,o),e,t-i*.5,n),$(new U(a,i,o),e-r*.5,t,n),$(new U(a,i,o),e+r*.5,t,n),$(new U(.0035,i*.65,o*.9),e,t,n-.001))};for(let e of[-1,1])ae(e*.056,-.168,-.229),ae(e*.056,-.258,-.253),V.push($(new t(.01,.0026,5,8),e*.134,-.108,.13,0,e*.35,0));z.add(C(s(Fr(V)),v,`Avatar_Backpack_Brass`));let le=new i;le.name=`Avatar_CameraPivot`,le.position.set(-.172,.016,-.048),le.rotation.set(0,-Math.PI*.58,-.1),k.add(le);let ue=[$(Ir(.11,.019,.045,.006,.002,2),0,-.011,0),$(Ir(.11,.009,.045,.005,.002,2),0,-.066,0),$(new w(.009,.0095,.009,10),-.033,.002,.002),$(new w(.004,.004,.007,8),-.033,.008,.002),$(new w(.008,.009,.008,10),.036,.002,.002),$(new U(.02,.005,.018),0,.001,-.002),$(new w(.025,.0265,.011,14),.004,-.04,.025,Math.PI*.5,0,0),$(new t(.0195,.0032,6,14),.004,-.04,.048),$(new U(.021,.013,.004),.031,-.011,.023),$(new U(.009,.009,.004),.004,-.011,.023),$(new t(.006,.0018,5,8),.057,-.012,0,0,Math.PI*.5,0),$(new t(.006,.0018,5,8),-.057,-.012,0,0,Math.PI*.5,0)];le.add(C(s(Fr(ue)),b,`Avatar_Camera_Silver`));let de=[$(Ir(.106,.044,.042,.005,.002,2),0,-.04,0),$(new w(.0205,.022,.022,14),.004,-.04,.037,Math.PI*.5,0,0),$(new H(.0165,10,8),.004,-.04,.045,0,0,0,1,1,.35),$(new U(.015,.009,.004),.031,-.011,.024),$(new U(.006,.006,.004),.004,-.011,.024)];le.add(C(s(Fr(de)),S,`Avatar_Camera_Dark`));let W=new i;W.name=`Avatar_HeadPivot`,W.position.set(0,.505,.004),k.add(W);let fe=[$(new w(.046,.054,.092,12),0,.022,-.002),$(new H(.126,18,14),0,.164,.004,0,0,0,.96,1.03,.98),$(new H(.094,14,10),0,.106,.016,0,0,0,.99,.74,.92),$(new H(.028,10,8),.118,.148,-.004,0,-.2,-.14,.56,1.16,.78),$(new H(.028,10,8),-.118,.148,-.004,0,.2,.14,.56,1.16,.78),$(new H(.0125,8,6),0,.136,.124,0,0,0,.85,.88,1.12)];W.add(C(s(Fr(fe)),g,`Avatar_Head_Skin`));let pe=[$(new H(.138,18,14,0,Math.PI*2,0,Math.PI*.53),0,.175,-.012,-.34,0,0,1.01,1.06,1.06),$(new H(.118,14,12),0,.16,-.044,0,0,0,1.08,.98,.92),$(new M(.072,.056,4,10),0,.11,-.072,.14,0,0,1.38,1,.66),$(Lr(.042,.108,-.016,.62),0,.088,-.118,.14,0,0),$(Lr(.038,.104,-.014,.65),.054,.094,-.106,.12,-.42,.14),$(Lr(.038,.104,-.014,.65),-.054,.094,-.106,.12,.42,-.14),$(Lr(.032,.096,-.012,.7),.094,.112,-.072,.06,-.95,.2),$(Lr(.032,.096,-.012,.7),-.094,.112,-.072,.06,.95,-.2),$(Lr(.044,.132,.024,.56),.03,.284,-.016,-1.26,.24,-1.02),$(Lr(.042,.126,.022,.56),-.036,.28,-.018,-1.18,-.26,1.06),$(Lr(.044,.128,-.022,.58),-.01,.256,-.088,-.84,.1,.18),$(Lr(.038,.114,.016,.58),.106,.206,-.014,.08,-1.42,.46),$(Lr(.038,.114,.016,.58),-.106,.206,-.014,.08,1.42,-.46),$(Lr(.022,.076,-.01,.6),.112,.168,.044,-.1,-1.25,-.08),$(Lr(.022,.076,-.01,.6),-.112,.168,.044,-.1,1.25,.08),$(new M(.038,.108,4,10),-.006,.258,.068,.14,.1,Math.PI*.5+.08,1.04,1,.72),$(Lr(.032,.084,.014,.54),.024,.226,.112,-.28,.18,-.24),$(Lr(.03,.08,.014,.54),-.03,.23,.11,-.26,-.2,-.16),$(Lr(.028,.084,.014,.58),.074,.214,.092,-.2,.56,-.3),$(Lr(.028,.084,.014,.58),-.078,.216,.09,-.2,-.56,.28),$(new H(.0175,10,8),.044,.156,.112,0,.28,0,.86,1.26,.42),$(new H(.0175,10,8),-.044,.156,.112,0,-.28,0,.86,1.26,.42),$(new M(.0046,.028,2,6),.045,.188,.112,0,.26,Math.PI*.5+.14),$(new M(.0046,.028,2,6),-.045,.188,.112,0,-.26,Math.PI*.5-.14),$(new t(.016,.0024,5,10,Math.PI*.58),0,.114,.114,0,0,Math.PI*1.21)];W.add(C(s(Fr(pe)),_,`Avatar_Head_Hair_Face`));let me=s(Fr([$(new H(.056,12,9),0,0,0,0,0,0,1,1,1),$(new w(.056,.046,.246,12),0,-.123,0)])),he=e=>s(Fr([new H(.046,10,8),$(new w(.046,.041,.212,12),0,-.104,0),$(new w(.0465,.0475,.048,12),0,-.184,0),$(new w(.0078,.0082,.008,8),e*.047,-.184,-.006,0,0,Math.PI*.5)])),ge=e=>s(Fr([$(new M(.025,.042,4,8),0,-.244,.004,0,0,0,.82,1,1.12),$(new M(.011,.024,3,6),-e*.018,-.236,.022,.32,0,-e*.34)])),_e=e=>{let t=e<0?`R`:`L`,n=new i;n.name=`Avatar_Shoulder_${t}`,n.position.set(e*.178,.394,.002),n.rotation.z=e*.135,k.add(n),n.add(C(me,l,`Avatar_UpperArm_${t}`));let r=new i;return r.name=`Avatar_Elbow_${t}`,r.position.y=-.242,n.add(r),r.add(C(he(e),l,`Avatar_Forearm_${t}`)),r.add(C(ge(e),g,`Avatar_Hand_${t}`)),{shoulder:n,elbow:r}},ve=_e(-1),G=_e(1),ye=s(Fr([$(new H(.068,12,9),0,0,0,0,0,0,1.06,.95,.98),$(new w(.066,.053,.345,12),0,-.172,0)])),K=s(Fr([new H(.053,10,8),$(new w(.052,.042,.255,12),0,-.125,0),$(Ir(.096,.024,.205,.034,.004,3),0,-.404,.044),$(Ir(.088,.016,.072,.022,.003,2),0,-.41,-.022),$(new U(.098,.01,.022),0,-.415,.035),$(new U(.098,.01,.022),0,-.415,.075),$(new U(.094,.01,.022),0,-.415,.115)])),be=[$(new w(.049,.046,.165,12),0,-.315,.004),$(new t(.049,.0125,6,12),0,-.228,.004,Math.PI*.5,0,0,1.02,1.08,1.15),$(new H(.047,10,8),0,-.365,-.016,0,0,0,.96,.92,.98),$(new M(.044,.095,4,10),0,-.368,.058,Math.PI*.5,0,0,1.02,1,.8),$(new H(.046,10,8),0,-.376,.104,0,0,0,1.02,.72,1.08),$(new M(.019,.095,3,8),0,-.295,.044,.22,0,0,1.1,1,.65)];for(let e=0;e<4;e++){let t=-.255-e*.025,n=.05+e*.0065;be.push($(new M(.0045,.036,2,5),0,t,n,0,0,Math.PI*.5),$(new H(.0055,5,4),.024,t,n-.004),$(new H(.0055,5,4),-.024,t,n-.004))}let xe=s(Fr(be)),q=e=>{let t=e<0?`R`:`L`,n=new i;n.name=`Avatar_Hip_${t}`,n.position.set(e*.082,-.02,0),ee.add(n),n.add(C(ye,d,`Avatar_Thigh_${t}`));let r=new i;return r.name=`Avatar_Knee_${t}`,r.position.y=-.34,n.add(r),r.add(C(K,d,`Avatar_Shin_${t}`)),r.add(C(xe,m,`Avatar_Boot_${t}`)),{hip:n,knee:r}},Se=q(-1),Ce=q(1),we=0,Te=0,Ee=0,De=0,Oe=0,J=0,ke=0,Ae=0,je=0,Me=0,Ne=1,Pe=!1,Fe=e=>{let t=Dr(e,0,1),n=t<.99;if(Math.abs(t-Ne)<.005&&n===Pe)return;Ne=t;let r=n!==Pe;Pe=n;for(let e=0;e<o.length;e++){let i=o[e];i.opacity=t,r&&(i.transparent=n,i.depthWrite=!n,i.needsUpdate=!0)}D.opacity=.78*t};return{group:n,update:e=>{let t=e.visible&&e.opacity>.02;if(n.visible!==t&&(n.visible=t),!t)return;let i=Dr(Number.isFinite(e.dt)?e.dt:0,0,.05);n.position.set(e.footX,e.footY,e.footZ),r.rotation.y=e.bodyYaw,Fe(e.opacity);let a=e.hopHeight!==void 0&&Number.isFinite(e.hopHeight)?Math.max(0,e.hopHeight):0,o=i>1e-4?(a-Ae)/i:0;e.reducedMotion?(Me=0,je=0):(Ae<=.015&&a>.015&&o>.35&&(Me=1),Ae>.045&&a<=.015&&(je=Dr(Ae*4.5,.55,1)),Me*=Math.exp(-15*i),je*=Math.exp(-13*i)),Ae=a;let s=a>.01?Dr((a-.01)/.34,0,1):0,c=e.reducedMotion?1:1-Math.exp(-18*i);De+=(s-De)*c;let l=e.reducedMotion?0:De,u=1-l*.75,d=e.maxSpeed>1e-4?Dr(e.moveSpeed/e.maxSpeed,0,1.52):0,f=e.reducedMotion?1:1-Math.exp(-12*i),p=e.reducedMotion?0:d;Ee+=(p-Ee)*f;let m=e.isSprinting&&!e.reducedMotion&&Ee>.25?1:0,h=e.reducedMotion?1:1-Math.exp(-10*i);if(Oe+=(m-Oe)*h,Te+=i,Ee>.015){let e=6.4+Ee*4.4+Oe*2.5;we=(we+i*e)%(Math.PI*2)}else we*=Math.exp(-8*i);let g=Math.sin(we),_=Math.cos(we),v=Dr(Ee,0,1.35),y=1+Me*.065-je*.075,b=1-Me*.032+je*.042;r.scale.set(b,y,b);let x=e.reducedMotion?0:Math.sin(Te*2.05)*.0065,S=Math.abs(_)*(.03+.012*Oe)*v;ee.position.y=.78+S*u+l*.042-je*.022,ee.rotation.y=-g*(.065+.025*Oe)*v*u,ee.rotation.z=g*.024*v*u,k.position.y=.04+x,k.rotation.x=(.048*v+.125*Oe)*u+x*1.5-.065*l+je*.07,k.rotation.y=g*(.085+.03*Oe)*v*u;let C=(.56+.14*Oe)*v*u;Se.hip.rotation.x=g*C-.36*l-je*.16,Ce.hip.rotation.x=-g*C-.24*l-je*.16,Se.knee.rotation.x=(Math.max(0,-_)*(.62+.14*Oe)*v+.04*v)*u+.64*l+je*.3,Ce.knee.rotation.x=(Math.max(0,_)*(.62+.14*Oe)*v+.04*v)*u+.48*l+je*.3;let w=(.46+.16*Oe)*v*u,T=-g*w-.34*l,E=g*w-.28*l,A=Math.max(0,T)*.08;if(ve.shoulder.rotation.x=T,G.shoulder.rotation.x=E,ve.shoulder.rotation.z=-.135-.032*v-A-.36*l,G.shoulder.rotation.z=.135+.032*v+.36*l,ve.elbow.rotation.x=-.11-Math.max(0,g)*.36*v*u-.28*Oe*u-.36*l,G.elbow.rotation.x=-.11-Math.max(0,-g)*.36*v*u-.28*Oe*u-.36*l,e.reducedMotion)z.position.y=.39,z.rotation.set(0,0,0);else{let e=Math.sin(we*2-.65),t=e*(.005+.006*Oe)*v*u;z.position.y=.39+t+l*.008,z.rotation.x=-.022*v*u+e*(.018+.018*Oe)*v*u+.045*l-je*.04,z.rotation.z=-g*.022*v*u}if(e.reducedMotion)le.rotation.set(0,-Math.PI*.58,-.1);else{let e=Math.sin(Te*1.45)*.016,t=Math.sin(we-.55)*(.095+.075*Oe)*v*u,n=Math.abs(Math.sin(we-.3))*(.04+.045*Oe)*v*u;le.rotation.x=t+e*.5,le.rotation.z=-.1-n-.16*l-je*.06+e}let j=Or(e.bodyYaw,e.cameraYaw),M=Math.abs(j)<Math.PI*.62,N=M?Dr(j*.55,-.62,.62):0,P=M?Dr(-e.cameraPitch*.35,-.26,.24):0,te=e.reducedMotion?1:1-Math.exp(-8*i);J+=(N-J)*te,ke+=(P-ke)*te,W.rotation.y=J,W.rotation.x=ke-.05*Oe*u,W.rotation.z=e.reducedMotion?0:J*.08,O.position.y=.012-a;let F=Dr(a/.7,0,1),I=(1+S*1.8*(1-F))*(1-F*.38);O.scale.set(I,I,1);let ne=Dr(e.opacity,0,1);D.opacity=.78*ne*(1-F*.5)},dispose:()=>{for(let e=0;e<a.length;e++)a[e].dispose();for(let e=0;e<o.length;e++)o[e].dispose();D.dispose(),T?.dispose()}}}function Br(e){return e}function Vr(e,t){e.setState(t)}function Hr(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?Vr(e,{inspectingProp:t,focusedProp:t}):Vr(e,{inspectingProp:t})}function Ur(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):Vr(e,{cinemaTourActive:t})}var Wr=[17.2,13.3,17.8],Gr=[21.5,16.8,22.8],Kr=ge.isometric.target,qr=ge.isometric.fov,Jr=.36,Yr=1.32,Xr=8.5,Zr=60,Qr=.065,$r=.72,ei=.85,ti=.64,ni=.72,ri=.65,ii=.58,ai=.42,oi=.4,si=.5,ci=.42,li=.28,ui=.78,di=1.28,fi=9.5,pi=32,mi=56,hi=1.15,gi=.16,_i=1.15,vi=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],yi=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],bi=[14.6,18.8,15.2],xi=[0,1.65,-.15],Si=ge.cutaway.fov,Ci=.26,wi=1.28,Ti=7.5,Ei=60,Di=.8,Oi=.5,ki=43.5,Ai=1.18,ji=-.65,Mi=46,Ni=1.12,Pi=74,Fi=xe.eyeHeight,Ii=xe.playerRadius,Li=2.85,Ri=4.2,zi=.82,Bi=.08,Vi=.01,Hi=1.85,Ui=.48,Wi=1.6,Gi=4.6,Ki=-16.5,qi=.45,Ji=[-3,0,6.2],Yi=[-4.2,1.8,12.2],Xi=.55,Zi=1.25,Qi=F.degToRad(62),$i=4,ea=.0032,ta=.0044,na=.02,ra=90,ia=5.5,aa=3.2,oa=.12,sa=6,ca=4,la=.55,ua=G.roof.cutawayLiftY,da=ge.interiorSpawn.fov,fa=2.15,pa=2.35,ma=1.2,ha=3.35,ga=.0018,_a=1.44,va=.22,ya=.12,ba=.22,xa=30,Sa=6.5,Ca=F.degToRad(-46),wa=F.degToRad(26),Ta=-.14,Ea=.82,Da=.66,Oa=.36,ka=.2,Aa=.28,ja=4.5,Ma={living:{position:ge.interiorSpawn.spawnPosition,target:ge.interiorSpawn.spawnTarget,floorY:G.groundFloorY},study:{position:[1.45,G.groundFloorY+Fi,-1.55],target:[3.82,1.42,-1.42],floorY:G.groundFloorY},wellness:{position:[1.55,G.groundFloorY+Fi,1.32],target:[3.15,1.08,1.05],floorY:G.groundFloorY},loft:{position:[.55,G.loftFloorY+Fi,-2.2],target:[2.4,4.25,-1.6],floorY:G.loftFloorY},deck:{position:[.25,G.floors.deckFront.topY+Fi,3.85],target:[-.8,2,1.5],floorY:G.floors.deckFront.topY}};function Na(e,t,n){return e<t?t:e>n?n:e}function Pa(e){return e<0?0:e>1?1:e}function Fa(e){let t=Pa(e);return t*t*(3-2*t)}function Ia(e,t,n){return Fa((n-e)/(t-e))}function La(e){let t=Math.min(1,e);if(t<=zi)return t/zi*Li;let n=Ia(zi,1,t);return F.lerp(Li,Ri,n)}function Ra(e){let t=Pa(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function za(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function Ba(e,t){return za(t-e)}function Va(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:Na(Math.asin(Na(t/r,-1,1)),-Qi,Qi)}}function Ha(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function Ua(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Wa(e){return Array.isArray(e)?e:[e]}function Ga(e,t){let n=0;for(let t=0;t<e.length;t++){let r=e[t].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();n+=Math.floor(a?a.count/3:i.count/3)}if(n===0)return null;let r=new Float32Array(n*9),i=new R,a=new R,o=new R,s=0;for(let n=0;n<e.length;n++){let c=e[n],l=c.geometry,u=l.getAttribute(`position`);if(!u)continue;c.updateWorldMatrix(!0,!1);let d=c.matrixWorld,f=d.determinant()<0,p=l.getIndex();if(p){let e=Math.floor(p.count/3);for(let n=0;n<e;n++){let e=p.getX(n*3),l=p.getX(n*3+(f?2:1)),m=p.getX(n*3+(f?1:2));i.fromBufferAttribute(u,e).applyMatrix4(d),a.fromBufferAttribute(u,l).applyMatrix4(d),o.fromBufferAttribute(u,m).applyMatrix4(d),t&&t(c,i,a,o)||(r[s++]=i.x,r[s++]=i.y,r[s++]=i.z,r[s++]=a.x,r[s++]=a.y,r[s++]=a.z,r[s++]=o.x,r[s++]=o.y,r[s++]=o.z)}}else{let e=Math.floor(u.count/3);for(let n=0;n<e;n++){let e=n*3,l=n*3+(f?2:1),p=n*3+(f?1:2);i.fromBufferAttribute(u,e).applyMatrix4(d),a.fromBufferAttribute(u,l).applyMatrix4(d),o.fromBufferAttribute(u,p).applyMatrix4(d),t&&t(c,i,a,o)||(r[s++]=i.x,r[s++]=i.y,r[s++]=i.z,r[s++]=a.x,r[s++]=a.y,r[s++]=a.z,r[s++]=o.x,r[s++]=o.y,r[s++]=o.z)}}}if(s===0)return null;let c=s===r.length?r:r.slice(0,s),l=new ne;return l.setAttribute(`position`,new A(c,3)),l.computeBoundingBox(),l.computeBoundingSphere(),{geometry:l,bvh:new Fe(l,{strategy:2,maxDepth:24,targetLeafSize:8})}}function Ka(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof oe))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of Wa(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof oe){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of Wa(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function qa(e,t,n,r,i){let a=!1,o=!1,c=i?.japanWorld??null,l=c!==null;n.root.updateMatrixWorld(!0);let u=[],d=[];if(n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof oe))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?u.push(e):d.push(e)}),c){c.root.updateMatrixWorld(!0);for(let e=0;e<c.floorColliderMeshes.length;e++)u.push(c.floorColliderMeshes[e]);for(let e=0;e<c.blockerColliderMeshes.length;e++)d.push(c.blockerColliderMeshes[e])}let f=l?(e,t,n,r)=>{if(!`${e.parent?.name??``} ${e.name}`.toLowerCase().includes(`guardrails_and_bounds`))return!1;let i=Math.min(Math.abs(t.x),Math.abs(n.x),Math.abs(r.x)),a=Math.min(Math.abs(t.z),Math.abs(n.z),Math.abs(r.z));return i>=7.45||a>=6.95}:void 0,p=Ga(u),h=Ga(d,f),g=l?{minX:Se.walkConstraints.expandedWalkBoundsXZ.minX,maxX:Se.walkConstraints.expandedWalkBoundsXZ.maxX,minZ:Se.walkConstraints.expandedWalkBoundsXZ.minZ,maxZ:Se.walkConstraints.expandedWalkBoundsXZ.maxZ}:{minX:xe.plinthWalkBoundsXZ.minX+Ii,maxX:xe.plinthWalkBoundsXZ.maxX-Ii,minZ:xe.plinthWalkBoundsXZ.minZ+Ii,maxZ:xe.plinthWalkBoundsXZ.maxZ-Ii},_=[],v=n.props.Prop_Front_Door;v&&v.traverse(e=>{if(!(e instanceof oe))return;let t=Wa(e.material);/glass/i.test(e.name)||t.some(e=>e.transparent&&e.opacity<.65)||_.push(e)});let y=new b,x=[],S=n.groups.Roof_Detachable,C=S.position.y,w=Ka(n),T=!1,E=()=>T||Ua(),D=e=>{let t=E();e?(O.rotateSpeed=t?oi:ai,O.zoomSpeed=t?Math.min(si,ni):si):(O.rotateSpeed=t?ti:$r,O.zoomSpeed=t?ni:ei)},O=new me(e,t);O.enableDamping=!0,O.dampingFactor=Qr,O.enablePan=!1,D(!1),O.minPolarAngle=Jr,O.maxPolarAngle=Yr,O.minDistance=Xr,O.maxDistance=Zr,O.minAzimuthAngle=-1/0,O.maxAzimuthAngle=1/0;let ee=e=>{O.minAzimuthAngle=-1/0,O.maxAzimuthAngle=1/0,D(!1),e===`cutaway`?(O.minPolarAngle=Ci,O.maxPolarAngle=wi,O.minDistance=Ti,O.maxDistance=Ei):(O.minPolarAngle=Jr,O.maxPolarAngle=Yr,O.minDistance=Xr,O.maxDistance=Zr)},k=(e,t)=>{pe.subVectors(e,t),he.setFromVector3(pe);let n=Math.max(.65,he.radius);O.minDistance=Math.max(.55,n*ui),O.maxDistance=n*di,O.minPolarAngle=Na(he.phi-li,.22,Math.PI-.22),O.maxPolarAngle=Na(he.phi+li,.22,Math.PI-.22),O.minAzimuthAngle=he.theta-ci,O.maxAzimuthAngle=he.theta+ci,D(!0)},A=()=>{let t=j.copy(e.position),n=M.copy(O.target),r=O.enableDamping;O.enableDamping=!1,O.update(),O.enableDamping=r,e.position.copy(t),O.target.copy(n),e.lookAt(n)},j=new R,M=new R,N=new R,P=new R,te=new R,I=new R,ne=new R,L=new re,z=new s(new R,new R(0,-1,0)),B=new s(new R,new R(0,0,-1)),H=new R,U=new R,ae=new R,se=new R,ce=new R,le=new R,ue=new R,de=new R,W=new R,fe=new R,pe=new R,he=new m,ye=new V(vi.map(e=>new R(e[0],e[1],e[2])),!0,`centripetal`),be=new V(yi.map(e=>new R(e[0],e[1],e[2])),!0,`centripetal`),q=r.getState().viewMode,Ce=+(q===`cutaway`),we=-1,Ee=null,De=null,Oe=42,J=!1,ke=0,Ae=r.getState().seasonValue,je=0,Me=hi,Ne=0,Pe=new R,Fe=new R,Ie=qr,Le=zr(),Re=r.getState().cameraPerspective===`first`?`first`:`third`,ze=0,Be=fa,Ve=Ma.living,He=Va(Ve.target[0]-Ve.position[0],Ve.target[1]-Ve.position[1],Ve.target[2]-Ve.position[2]),Y=new R(Ve.position[0],Ve.floorY,Ve.position[2]),Ue=Ve.floorY+Fi,X=He.yaw,We=He.yaw,Ge=Re===`third`?Na(He.pitch+Ta,Ca,wa):He.pitch,Ke=X,qe=Ge,Je=new ie(0,0),Ye=0,Xe=0,Ze=!0,Qe=!1,$e=()=>{Ye=0,Xe=0,Ze=!0},et=null,tt=0,nt=new ie(0,0),Z=null,rt=new Set,it=new Set,at=null,ot=0,st=0,ct=0,lt=0,ut=!1,dt=!1,ft=!1,pt=0,mt=0,ht=0,gt=0,_t=0,vt=0,yt=0,bt=()=>{pt=0,mt=0},xt=()=>{ht=0,gt=0,_t=0,vt=0,yt=0},St=0,Ct=[Ve.position[0],Ve.position[1],Ve.position[2]],wt=X,Tt=r.getState().activeAreaId,Et=e=>{dt=e,ft!==e&&(ft=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},Dt=e=>{let t=Pa(e);if(Math.abs(t-we)<1e-5)return;we=t;let n=Fa(t)*ua;S.position.y=C+n;let r=t<.96;S.visible=r;let i=Pa(1-Ia(.12,.95,t)),a=t>.001&&r;for(let e=0;e<w.fadeEntries.length;e++){let t=w.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<w.emissiveMeshes.length;e++)w.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-Ia(.2,.94,t));for(let e=0;e<w.snowCaps.length;e++){let t=w.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},Ot=(e,t,n)=>{if(!p)return t;let r=t+Ui;z.origin.set(e,r,n),z.direction.set(0,-1,0);let i=6.48,a=p.bvh.raycast(z,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<la)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=p.bvh.raycast(z,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<la)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},kt=(e,t,n,r,i)=>{let a=Ii,o=a*a;P.set(t.x,n,t.z),L.min.set(t.x-a,n-a,t.z-a),L.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(L),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(I),I.y>=la))||(e.closestPointToPoint(P,te),ne.subVectors(P,te),ne.lengthSq()>=o))return!1;let n=ne.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=ne.x,u=ne.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,P.x=t.x,P.z=t.z,L.min.x=t.x-a,L.max.x=t.x+a,L.min.z=t.z-a,L.max.z=t.z+a}}else{e.getNormal(I),l=I.x,u=I.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,P.x=t.x,P.z=t.z,L.min.x=t.x-a,L.max.x=t.x+a,L.min.z=t.z-a,L.max.z=t.z+a}}return!1}})},At=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=Na(Math.ceil(n/oa),1,sa),i=e/r,a=t/r,o=g.minX,s=g.maxX,c=g.minZ,l=g.maxZ;for(let e=0;e<r;e++){let e=Y.x,t=Y.y,n=Y.z;Y.x=Na(Y.x+i,o,s),Y.z=Na(Y.z+a,c,l);let r=t+Ui;for(let e=0;e<ca;e++)h&&(kt(h.bvh,Y,t+Xi,!1,r),kt(h.bvh,Y,t+Zi,!1,r)),p&&(kt(p.bvh,Y,t+Xi,!0,r),kt(p.bvh,Y,t+Zi,!0,r)),Y.x=Na(Y.x,o,s),Y.z=Na(Y.z,c,l);let u=Ot(Y.x,t,Y.z);if(u===null||t-u>Wi){Y.set(e,t,n);break}Y.y=u}},jt=e=>Re===`third`?Na(e,Ca,wa):Na(e,-Qi,Qi),Mt=()=>Na(F.lerp(fa,pa,Bt())+ze,ma,ha),Nt=(e,t,n)=>{let r=t;if(h){let t=h.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(n&&p){let t=p.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(_.length>0&&e.origin.y<3.1&&e.origin.z>-.5){y.ray.copy(e),y.near=.02,y.far=r,x.length=0,y.intersectObjects(_,!1,x);for(let e=0;e<x.length;e++){let t=x[e].distance;t<r&&(r=t)}}return r},Pt=(e,t)=>{let n=e+Oa;if(t.y<n&&(t.y=n),!(t.x>=-4.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15))return;if(e<G.loftFloorY-.9&&t.x>=-.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15){let e=G.groundCeilingY-ka;t.y>e&&(t.y=e);return}let r=G.roofMinY-Aa;t.y>r&&(t.y=r)},Ft=(e,t,n,r,i,a,o,s)=>{let c=Math.sin(r),l=Math.cos(r),u=Math.cos(i),d=Math.sin(i);se.set(c*u,d,l*u),ae.set(-c*u,-d,-l*u),ce.set(-l,0,c);let f=t+_a;H.set(e,f,n);let p=F.lerp(va,ya,Bt());B.origin.copy(H),B.direction.copy(ce);let m=p+ba,h=Na(Nt(B,m,!1)-ba,0,p);U.copy(H).addScaledVector(ce,h),B.origin.copy(U),B.direction.copy(ae);let g=a+ba,_=Nt(B,g,!0),v=_<g?Na(_-ba,.24,a):a;return o.copy(U).addScaledVector(ae,v),Pt(t,o),s.copy(U).addScaledVector(se,ja),v},It=()=>{Le.group.visible&&(Le.group.visible=!1)},Lt=(t,n,r)=>{if(q!==`interior`||Re!==`third`||Ee!==null||J){It();return}let i=Ue-Fi+Ye,a=Ia(Da,Ea,Math.hypot(e.position.x-Y.x,e.position.y-(i+_a),e.position.z-Y.z));Le.update({footX:Y.x,footY:i,footZ:Y.z,bodyYaw:We,cameraYaw:X,cameraPitch:Ge,moveSpeed:n,maxSpeed:Li,dt:t,visible:!0,opacity:a,reducedMotion:r,hopHeight:Ye,isSprinting:Qe})},Rt=(t=0,n=!1)=>{let i=Ye*qi;if(Re===`first`){let t=Ue+i;e.position.set(Y.x,t,Y.z);let n=Math.cos(Ge);N.set(Y.x+Math.sin(X)*n,t+Math.sin(Ge),Y.z+Math.cos(X)*n),e.up.set(0,1,0),e.lookAt(N),It();return}let a=Ue-Fi,o=a+i,s=Mt(),c=Ft(Y.x,o,Y.z,X,Ge,s,le,ue),l=r.getState().reducedMotion;if(n||l||t<=0)Be=c;else{let e=c<Be?xa:Sa;Be+=(c-Be)*(1-Math.exp(-e*t)),c<Be&&Math.abs(c-Be)<.003&&(Be=c)}let u=Math.min(Be,c+.02);e.position.copy(U).addScaledVector(ae,Math.max(.24,u)),Pt(a,e.position),e.up.set(0,1,0),e.lookAt(ue)},zt=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},Bt=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=Di?0:Ia(Di,Oi,t)},Vt=e=>{let t=Bt();return e===`interior`?F.lerp(da,Pi,t):e===`cutaway`?F.lerp(Si,Mi,t):F.lerp(qr,ki,t)},Ht=e=>e+Bt()*(ki-qr),Ut=e=>Na(e+Bt()*fi,32,66),Q=e=>{let t=Bt();if(e===`cutaway`){let e=new R(...xi),n=new R(...bi),r=F.lerp(1,Ni,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:Vt(`cutaway`)}}let n=l?Gr:Wr,r=new R(Kr[0],Kr[1]+ji*t,Kr[2]),i=new R(n[0]-Kr[0],n[1]-Kr[1],n[2]-Kr[2]),a=F.lerp(1,Ai,t);return{pos:r.clone().addScaledVector(i,a),target:r,fov:Vt(`isometric`)}},Wt=e.aspect,Gt=(t,n=4)=>q!==`interior`||Ee!==null||J?t.copy(O.target):(e.getWorldDirection(de),t.copy(e.position).addScaledVector(de,n)),Kt=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,qt=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&A();let n=e.position.clone(),r=Gt(new R,4.5),i=Va(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z),a=t.destFloorY??t.endPos.y-Fi,o=t.destFootPos?t.destFootPos.clone():new R(t.endPos.x,a,t.endPos.z);Z={kind:t.kind,elapsed:0,duration:Math.max(.01,Kt(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:a,destFootPos:o,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},Jt=t=>{if(!Z)return;let n=Z;if(Z=null,n.kind===`interior_fly`&&t){Y.set(n.destFootPos.x,n.destFloorY,n.destFootPos.z);let e=Ot(Y.x,Y.y,Y.z);e!==null&&(Y.y=e),Ue=Y.y+Fi,$e(),X=n.destYaw,Ge=jt(n.destPitch),Ke=X,qe=Ge,zt(n.endFov),Rt(0,!0),Lt(0,0,r.getState().reducedMotion)}else if(n.kind===`interior_look`){e.getWorldDirection(de);let t=Va(de.x,de.y,de.z);X=t.yaw,Ge=t.pitch,Ke=X,qe=Ge}else n.kind===`exterior`?A():n.kind===`prop_inspect`&&(t&&Ee!==null?(k(n.endPos,n.endTarget),O.enabled=!0,e.position.copy(n.endPos),O.target.copy(n.endTarget),zt(n.endFov),e.lookAt(n.endTarget),A()):(O.enabled=q!==`interior`,O.enabled&&A()))},Yt=()=>{et=null,tt=0},Xt=e=>{let t=Y.x,n=Ue+Ye,i=Y.z,a=_e(t,Ue,i),s=Math.hypot(t-Ct[0],n-Ct[1],i-Ct[2]),c=Math.abs(Ba(wt,X));if(!(!e&&(q!==`interior`||a===Tt)&&(St<.05||s<.03&&c<.025))){St=0,Ct[0]=t,Ct[1]=n,Ct[2]=i,wt=X,q===`interior`&&(Tt=a),o=!0;try{q===`interior`?r.setState({playerPos:[t,n,i],playerYaw:X,activeAreaId:a}):r.setState({playerPos:[t,n,i],playerYaw:X})}finally{o=!1}}},Zt=()=>{let e=Ee!==null||De!==null;if(Ee=null,De=null,e){ee(q===`cutaway`?`cutaway`:`isometric`);let e=Br(r.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){o=!0;try{Hr(r,null,!1)}finally{o=!1}}}},Qt=()=>{if(a)return;let e=J;J=!1,Ne=0,e&&(ee(q===`cutaway`?`cutaway`:`isometric`),O.enabled=q!==`interior`,O.enabled&&A());let t=Br(r.getState());if(e||t.cinemaTourActive===!0){o=!0;try{Ur(r,!1)}finally{o=!1}}},$t=()=>{if(a||J)return;Zt(),Jt(!1),Yt(),bt(),xt(),$e(),Qe=!1,Je.set(0,0),rt.clear(),Et(!1),Pe.copy(e.position),Gt(Fe,4.5),Ie=e.fov,q=`isometric`,ee(`isometric`),O.enabled=!0,O.target.copy(Fe),ke=0,je=0,Me=r.getState().reducedMotion?gi:hi,Ae=r.getState().seasonValue,Ne=0,J=!0;let t=r.getState();o=!0;try{t.viewMode!==`isometric`&&r.setViewMode(`isometric`,null),Ur(r,!0)}finally{o=!1}Tt=null},en=()=>J,tn=e=>{if(a)return;J&&Qt(),Zt();let t=q,n=e??`living`,i=Ma[n];if(t!==`interior`){o=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{o=!1}}q=`interior`,O.enabled=!1,Yt(),bt(),xt(),$e(),Qe=!1,Je.set(0,0),Et(!1);let s=new R(i.position[0],i.floorY,i.position[2]),c=new R(...i.target),l=Ot(s.x,i.floorY,s.z)??i.floorY;s.y=l;let u=Va(c.x-s.x,c.y-(l+Fi),c.z-s.z),d=Re===`third`?Na(u.pitch+Ta,Ca,wa):u.pitch;Y.copy(s),Ue=l+Fi,X=u.yaw,We=u.yaw,Ge=d,Ke=X,qe=Ge;let f=new R(s.x,l+Fi,s.z),p=c.clone();Re===`third`?(Be=Ft(s.x,l,s.z,X,Ge,Mt(),f,p),Lt(0,0,r.getState().reducedMotion)):It();let m=t!==`interior`&&n===`living`,h=m?new R(ge.interiorSpawn.approachPosition[0],ge.interiorSpawn.approachPosition[1]+.45,ge.interiorSpawn.approachPosition[2]+.55):null;qt({kind:`interior_fly`,endPos:f,endTarget:p,endFov:Vt(`interior`),duration:m?.95:.72,controlPos:h,destFloorY:l,destFootPos:s,destYaw:X,destPitch:Ge});let g=r.getState();if(g.viewMode!==`interior`||g.activeAreaId!==n){o=!0;try{r.setViewMode(`interior`,n)}finally{o=!1}}Tt=n,Xt(!0)},nn=e=>{if(a)return;if(bt(),xt(),J&&Qt(),Zt(),e===`interior`){if(q===`interior`)return;tn(r.getState().activeAreaId??`living`);return}q=e,Yt(),$e(),Qe=!1,Je.set(0,0),rt.clear(),ee(e),O.enabled=!0;let t=Q(e);if(qt({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){o=!0;try{r.setViewMode(e,null)}finally{o=!1}}Tt=null},rn=e=>{if(a)return;let t=e===`first`?`first`:`third`;if(t!==Re&&(Re=t,Ge=jt(Ge),qe=jt(qe),q===`interior`&&Ee===null&&!J?(Z&&Z.kind===`interior_fly`&&Jt(!0),t===`third`&&(We=X,Be=Mt()),Rt(0,!0),Lt(0,Je.length(),r.getState().reducedMotion)):t===`first`&&It()),r.getState().cameraPerspective!==t){o=!0;try{r.setCameraPerspective(t)}finally{o=!1}}},an=()=>Re,on=()=>Z!==null,sn=()=>{bt(),xt(),nn(`isometric`)},cn=(e,t)=>{if(!a){if(bt(),xt(),$e(),Qe=!1,J&&Qt(),Zt(),t===!0||t===void 0&&q===`interior`)tn(e);else{if(q===`interior`){q=`isometric`,ee(`isometric`),O.enabled=!0,Yt(),Je.set(0,0),rt.clear(),o=!0;try{r.setViewMode(`isometric`,e)}finally{o=!1}}if(q===`cutaway`){let t=ve[e],n=new R(...t.cutawayAnchor),r=n.clone().add(new R(5.8,7.6,6.2));qt({kind:`exterior`,endPos:r,endTarget:n,endFov:Vt(`cutaway`),duration:.72})}else{let t=ge.areas[e];qt({kind:`exterior`,endPos:new R(...t.position),endTarget:new R(...t.target),endFov:Ht(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){o=!0;try{r.setState({activeAreaId:e})}finally{o=!1}}Tt=e}}},ln=(e,t=!0)=>{if(a)return;let n=Te[e];if(n){if(bt(),xt(),$e(),Qe=!1,J&&Qt(),Zt(),t){let e=q;q=`interior`,O.enabled=!1,Yt(),Je.set(0,0),Et(!1);let t=n.spawnPosition[1],i=Ot(n.spawnPosition[0],t+.45,n.spawnPosition[2])??t,a=new R(n.spawnPosition[0],i,n.spawnPosition[2]),s=new R(...n.spawnLookTarget),c=Va(s.x-a.x,s.y-(i+Fi),s.z-a.z),l=Re===`third`?Na(c.pitch+Ta,Ca,wa):c.pitch;Y.copy(a),Ue=i+Fi,X=c.yaw,We=c.yaw,Ge=l,Ke=X,qe=Ge;let u=new R(a.x,i+Fi,a.z),d=s.clone();Re===`third`?(Be=Ft(a.x,i,a.z,X,Ge,Mt(),u,d),Lt(0,0,r.getState().reducedMotion)):It(),qt({kind:`interior_fly`,endPos:u,endTarget:d,endFov:Vt(`interior`),duration:e===`interior`?.72:.85,destFloorY:i,destFootPos:a,destYaw:X,destPitch:Ge});let f=r.getState();if(f.viewMode!==`interior`||f.activeAreaId!==`deck`||f.openCardAreaId!==null||f.nearbyProp!==null){o=!0;try{r.setState({viewMode:`interior`,activeAreaId:`deck`,openCardAreaId:null,nearbyProp:null})}finally{o=!1}}Tt=`deck`,Xt(!0)}else{if(q===`interior`){q=`isometric`,ee(`isometric`),O.enabled=!0,Yt(),Je.set(0,0),rt.clear(),It(),o=!0;try{r.setViewMode(`isometric`,null)}finally{o=!1}Tt=null}qt({kind:`exterior`,endPos:new R(...n.cameraPos),endTarget:new R(...n.cameraTarget),endFov:Ht(n.cameraFov),duration:.78})}}},un=()=>{if(a)return;J&&Qt(),Zt();let t=q;if(q=`interior`,O.enabled=!1,Yt(),bt(),xt(),$e(),Qe=!1,Je.set(0,0),Et(!1),Re!==`third`&&(Re=`third`,r.getState().cameraPerspective!==`third`)){o=!0;try{r.setCameraPerspective(`third`)}finally{o=!1}}let n=Ot(Ji[0],Ji[1]+.35,Ji[2])??Ji[1],i=new R(Ji[0],n,Ji[2]),s=new R(...Yi),c=Va(s.x-i.x,s.y-(n+Fi),s.z-i.z),l=Na(c.pitch+Ta,Ca,wa);Y.copy(i),Ue=n+Fi,X=c.yaw,We=c.yaw,Ge=l,Ke=X,qe=Ge;let u=new R(i.x,n+Fi,i.z),d=s.clone();Be=Ft(i.x,n,i.z,X,Ge,Mt(),u,d),Lt(0,0,r.getState().reducedMotion);let f=t===`interior`?null:new R((e.position.x+u.x)*.5,Math.max((e.position.y+u.y)*.5+1.2,u.y+2.4),(e.position.z+u.z)*.5+1.5);qt({kind:`interior_fly`,endPos:u,endTarget:d,endFov:Vt(`interior`),duration:t===`interior`?.72:.92,controlPos:f,destFloorY:n,destFootPos:i,destYaw:X,destPitch:Ge});let p=r.getState();if(p.viewMode!==`interior`||p.activeAreaId!==`deck`||p.openCardAreaId!==null||p.nearbyProp!==null){o=!0;try{r.setState({viewMode:`interior`,activeAreaId:`deck`,openCardAreaId:null,nearbyProp:null})}finally{o=!1}}Tt=`deck`,Xt(!0)},dn=()=>{a||q!==`interior`||Ee!==null||J||r.getState().portalModalProp!==null||(Z&&Z.kind===`interior_fly`&&Jt(!0),(Ze||Ye<.04)&&(Xe=Gi,Ze=!1,i?.onHop?.()))},fn=()=>Ze,pn=()=>Qe,mn=t=>{if(a)return;J&&Qt();let n=K[t];if(!n)return;if(De===null){let t=Z!==null&&Z.kind===`interior_fly`,n=t?Z.endPos.clone():e.position.clone(),i=t?Z.endTarget.clone():Gt(new R,4.5),a=t?Z.endFov:e.fov,o=t?Z.destFootPos.clone():Y.clone(),s=t?Z.destFloorY+Fi:Ue,c=t?Z.destYaw:X,l=t?Z.destPitch:Ge;De={viewMode:q,position:n,target:i,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:r.getState().activeAreaId}}Yt(),bt(),xt(),$e(),Qe=!1,Je.set(0,0),rt.clear(),Et(!1);let i,s,c;n.inspectPose?(i=new R(...n.inspectPose.inspectCameraPos),s=new R(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new R(...n.position),i=s.clone().add(new R(1.2,.5,1.4)),c=42),Ee=t,Oe=c;let l=Ut(c);o=!0;try{Hr(r,t,!0)}finally{o=!1}r.getState().reducedMotion?(Z=null,k(i,s),O.enabled=!0,e.position.copy(i),O.target.copy(s),zt(l),e.lookAt(s),A()):(O.enabled=!1,qt({kind:`prop_inspect`,endPos:i,endTarget:s,endFov:l,duration:ri}))},hn=()=>{if(a)return;let t=De;Ee=null,De=null;let n=Br(r.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){o=!0;try{Hr(r,null,!1)}finally{o=!1}}if(!t)return;Yt(),bt(),xt(),$e(),Qe=!1,Je.set(0,0),rt.clear(),Et(!1),q=t.viewMode;let i=r.getState().reducedMotion;if(t.viewMode===`interior`){if(ee(`isometric`),O.enabled=!1,Y.copy(t.playerFootPos),Ue=t.smoothedEyeY,X=t.yaw,Ge=t.pitch,Ke=t.yaw,qe=t.pitch,r.getState().viewMode!==`interior`){o=!0;try{r.setViewMode(`interior`,t.activeAreaId??`living`)}finally{o=!1}}if(i){Z=null,zt(t.fov),Rt(),Xt(!0);return}qt({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:ii,destFloorY:t.playerFootPos.y,destFootPos:t.playerFootPos,destYaw:t.yaw,destPitch:t.pitch})}else{if(ee(t.viewMode),O.enabled=!0,r.getState().viewMode!==t.viewMode){o=!0;try{r.setViewMode(t.viewMode,t.activeAreaId)}finally{o=!1}}i?(Z=null,e.position.copy(t.position),O.target.copy(t.target),zt(t.fov),e.lookAt(t.target),A()):qt({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:ii})}},gn=e=>{if(a||q!==`interior`||Ee!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;xt(),Z&&Jt(!0);let t=Na(e.x,g.minX,g.maxX),n=Na(e.z,g.minZ,g.maxZ);et=new R(t,e.y,n),tt=0,nt.set(Y.x,Y.z)},_n=(e,t)=>{if(a)return;let n=Number.isFinite(e)?Na(e,-1,1):0,i=Number.isFinite(t)?Na(t,-1,1):0,o=Math.hypot(n,i);o>1?(pt=n/o,mt=i/o):(pt=n,mt=i),q===`interior`&&Ee===null&&!J&&r.getState().portalModalProp===null&&(o>Bi&&(Yt(),Z&&Jt(!0)),Math.min(1,o)>zi?Qe=!0:rt.has(`ShiftLeft`)||rt.has(`ShiftRight`)||(Qe=!1))},vn=()=>!J&&(Ee!==null||q!==`interior`),yn=()=>{!a&&J&&Qt()},bn=()=>{J&&Qt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Jt(!0)},xn=()=>{vn()&&at===null&&it.size===0&&Et(!1)},Sn=e=>{if(a||e.target!==t)return;J&&Qt(),xt();let n=vn(),r=e.pointerType===`touch`;r!==T&&(T=r,n&&D(Ee!==null)),r&&(it.add(e.pointerId),it.size>=2&&n&&Et(!0)),n?(Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Jt(!0),at===null&&(e.pointerType!==`mouse`||e.button===0)&&(at=e.pointerId,ot=e.clientX,st=e.clientY,ct=e.clientX,lt=e.clientY,ut=!1)):(e.pointerType!==`mouse`||e.button===0)&&at===null&&(at=e.pointerId,ot=e.clientX,st=e.clientY,ct=e.clientX,lt=e.clientY,ut=!1,yt=r?performance.now():0)},Cn=e=>{if(a||at!==e.pointerId)return;let t=e.clientX-ot,n=e.clientY-st,r=e.clientX-ct,i=e.clientY-lt;ct=e.clientX,lt=e.clientY;let o=q===`interior`&&Ee===null&&!J;if(!ut){if(Math.hypot(t,n)<$i)return;ut=!0,Et(!0),o&&(Yt(),Z&&Jt(!0))}if(o){let t=e.pointerType===`touch`,n=t?ta:ea,a=r*n,o=i*n;if(Ke=za(Ke+a),qe=jt(qe+o),t){let e=performance.now();if(Math.hypot(r,i)>=.25){let t=Na((yt>0?e-yt:16)/1e3,.008,.08),n=Na(a/t,-5.5,ia),r=Na(o/t,-3.2,aa);if(_t===0&&vt===0)_t=n,vt=r;else{let e=Na(1-Math.exp(-26*t),.25,.72);_t+=(n-_t)*e,vt+=(r-vt)*e}yt=e}else yt>0&&e-yt>16&&(_t*=.5,vt*=.5)}}},wn=e=>{if(e.pointerType===`touch`&&it.delete(e.pointerId),at===e.pointerId){let t=q===`interior`&&Ee===null&&!J;e.type===`pointerup`&&e.pointerType===`touch`&&ut&&t&&!r.getState().reducedMotion&&r.getState().portalModalProp===null&&yt>0&&performance.now()-yt<ra?(ht=Math.abs(_t)>=na?Na(_t,-5.5,ia):0,gt=Math.abs(vt)>=na?Na(vt,-3.2,aa):0):(ht=0,gt=0),_t=0,vt=0,yt=0,at=null,ut=!1}at===null&&it.size===0&&Et(!1)},Tn=e=>{if(!a&&(J&&Qt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Jt(!0),q===`interior`&&Re===`third`&&Ee===null&&!J&&r.getState().portalModalProp===null)){let t=F.lerp(fa,pa,Bt());ze=Na(t+ze+e.deltaY*ga,ma,ha)-t}},En=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,Dn=e=>{a||e.metaKey||e.ctrlKey||e.altKey||Ha(e.target)||Ha(document.activeElement)||(J&&En(e.code)?Qt():q===`interior`&&Ee===null&&r.getState().portalModalProp===null&&(e.code===`Space`?(e.preventDefault(),e.repeat||dn()):e.code===`KeyC`&&!e.repeat?rn(Re===`third`?`first`:`third`):En(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(rt.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(Yt(),Z&&Jt(!0))))))},On=e=>{rt.delete(e.code)},kn=()=>{rt.clear(),it.clear(),at=null,ut=!1,Qe=!1,bt(),xt(),Et(!1)},An=()=>{document.hidden&&kn()};O.addEventListener(`start`,bn),O.addEventListener(`end`,xn),t.addEventListener(`pointerdown`,yn,{capture:!0,passive:!0}),t.addEventListener(`wheel`,yn,{capture:!0,passive:!0}),t.addEventListener(`touchstart`,yn,{capture:!0,passive:!0}),t.addEventListener(`pointerdown`,Sn,{passive:!0}),t.addEventListener(`wheel`,Tn,{passive:!0}),window.addEventListener(`pointermove`,Cn,{passive:!0}),window.addEventListener(`pointerup`,wn,{passive:!0}),window.addEventListener(`pointercancel`,wn,{passive:!0}),window.addEventListener(`keydown`,Dn),window.addEventListener(`keyup`,On),window.addEventListener(`blur`,kn),document.addEventListener(`visibilitychange`,An);let jn=r.subscribe(e=>{if(o||a)return;e.portalModalProp!==null&&(rt.size>0&&rt.clear(),bt(),xt());let t=Br(e);if(t.cinemaTourActive===!1&&J)Qt();else if(t.cinemaTourActive===!0&&!J){$t();return}t.inspectingProp===null&&Ee!==null?hn():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==Ee?mn(t.inspectingProp):(e.cameraPerspective&&e.cameraPerspective!==Re&&rn(e.cameraPerspective),e.viewMode!==q&&(e.viewMode===`interior`?tn(e.activeAreaId??`living`):nn(e.viewMode)))});if(q===`cutaway`){ee(`cutaway`);let t=Q(`cutaway`);e.position.copy(t.pos),O.target.copy(t.target),zt(t.fov),O.enabled=!0,O.update()}else if(q===`interior`){let e=Ma[r.getState().activeAreaId??`living`],t=Ot(e.position[0],e.floorY,e.position[2])??e.floorY;Y.set(e.position[0],t,e.position[2]),Ue=t+Fi;let n=Va(e.target[0]-e.position[0],e.target[1]-(t+Fi),e.target[2]-e.position[2]);X=n.yaw,We=n.yaw,Ge=Re===`third`?Na(n.pitch+Ta,Ca,wa):n.pitch,Ke=X,qe=Ge,O.enabled=!1,zt(Vt(`interior`)),Rt(0,!0),Lt(0,0,r.getState().reducedMotion)}else{ee(`isometric`);let t=Q(`isometric`);e.position.copy(t.pos),O.target.copy(t.target),zt(t.fov),O.enabled=!0,O.update()}return Dt(Ce),{avatarGroup:Le.group,update:t=>{if(a)return{cutawayFactor:Ce,isDragging:!1};let n=Number.isFinite(t)?Na(t,0,.05):0,i=r.getState().reducedMotion;if(!Z&&!J&&Math.abs(e.aspect-Wt)>.01&&(Wt=e.aspect,zt(Ee===null?Vt(q):Ut(Oe))),J){let t=i?mi:pi;ke=(ke+n)%t;let a=ke/t;Ne=Pa(Ia(.69,.76,a)*(1-Ia(.85,.92,a))),ye.getPointAt(a,W),be.getPointAt(a,fe);let s=Bt();if(s>.001){let e=F.lerp(1,_i,s);pe.subVectors(W,fe),W.copy(fe).addScaledVector(pe,e)}let c=F.lerp(Vt(`isometric`),Vt(`cutaway`),Ne);if(je<Me){je=Math.min(Me,je+n);let t=Ra(je/Math.max(.01,Me));e.position.lerpVectors(Pe,W,t),N.lerpVectors(Fe,fe,t),zt(F.lerp(Ie,c,t))}else e.position.copy(W),N.copy(fe),zt(c);O.target.copy(N),e.up.set(0,1,0),e.lookAt(N);let l=((Ae+a*4)%4+4)%4;o=!0;try{r.setSeasonContinuous(l)}finally{o=!1}}let s=J?Ne:+(q===`cutaway`),c=s-Ce;if(Math.abs(c)<5e-4?Ce=s:(Ce+=c*(1-Math.exp(-(i?44:5.5)*n)),Math.abs(s-Ce)<5e-4&&(Ce=s)),Dt(Ce),J)return It(),{cutawayFactor:Ce,isDragging:dt};if(Z){Z.elapsed+=n;let t=Pa(Z.elapsed/Z.duration),r=Ra(t);if(Z.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*Z.startPos.x+i*Z.controlPos.x+a*Z.endPos.x,n*Z.startPos.y+i*Z.controlPos.y+a*Z.endPos.y,n*Z.startPos.z+i*Z.controlPos.z+a*Z.endPos.z)}else e.position.lerpVectors(Z.startPos,Z.endPos,r);N.lerpVectors(Z.startTarget,Z.endTarget,r);let a=F.lerp(Z.startFov,Z.endFov,r);if(zt(a),Z.kind===`exterior`||Z.kind===`prop_inspect`)O.target.copy(N),e.lookAt(N);else{e.up.set(0,1,0),e.lookAt(N);let t=Va(N.x-e.position.x,N.y-e.position.y,N.z-e.position.z);X=t.yaw,Ge=t.pitch,Ke=X,qe=Ge}if(t>=1){let e=Z;if(Z=null,e.kind===`exterior`)A();else if(e.kind===`prop_inspect`)k(e.endPos,e.endTarget),O.enabled=!0,A();else{Y.set(e.destFootPos.x,e.destFloorY,e.destFootPos.z);let t=Ot(Y.x,Y.y,Y.z);t!==null&&(Y.y=t),Ue=Y.y+Fi,$e(),X=e.destYaw,Ge=jt(e.destPitch),Ke=X,qe=Ge,Rt(0,!0),Lt(n,0,i),Xt(!0)}}else q===`interior`&&Ee===null?(Lt(n,0,i),St+=n,Xt(!1)):It();return{cutawayFactor:Ce,isDragging:dt}}if(Ee!==null||q!==`interior`)return It(),O.update(),{cutawayFactor:Ce,isDragging:dt};let l=r.getState().portalModalProp!==null;if(!l){let e=rt.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!rt.has(`KeyQ`)-+!!e;t!==0&&(xt(),Ke=za(Ke+t*Hi*n))}if(ht!==0||gt!==0){if(i||l||at!==null)ht=0,gt=0;else{Ke=za(Ke+ht*n);let e=qe+gt*n,t=jt(e);t===e?qe=e:(qe=t,gt=0);let r=Math.exp(-7.5*n);ht*=r,gt*=r,Math.abs(ht)<na&&(ht=0),Math.abs(gt)<na&&(gt=0)}}let u=0,d=0;if(Qe=!1,!l){let e=(rt.has(`KeyW`)||rt.has(`ArrowUp`)?1:0)-(rt.has(`KeyS`)||rt.has(`ArrowDown`)?1:0),t=(rt.has(`KeyD`)||rt.has(`ArrowRight`)?1:0)-(rt.has(`KeyA`)||rt.has(`ArrowLeft`)?1:0),r=e!==0||t!==0,i=Math.hypot(pt,mt);i>Bi&&Yt();let a=i>(et?Bi:Vi);if(r||a){let n=0,o=0,s=0,c=rt.has(`ShiftLeft`)||rt.has(`ShiftRight`),l=a&&i>zi;if(r&&!a){let r=Math.hypot(e,t);n=e/r,o=t/r,s=c?Ri:Li,Qe=c}else if(!r&&a)n=mt/i,o=pt/i,s=La(i),Qe=l;else{let r=Math.hypot(e,t),a=e/r+mt,u=t/r+pt,d=Math.hypot(a,u);if(d>1e-4){n=a/d,o=u/d;let e=c?Ri:Li,t=La(i);s=Math.max(e,t)*Math.min(1,d),Qe=c||l}}if(s>0){let e=Math.sin(X),t=Math.cos(X);u=(e*n-t*o)*s,d=(t*n+e*o)*s}}else if(et){let e=et.x-Y.x,t=et.z-Y.z,r=Math.hypot(e,t);if(r<.22)Yt();else{let i=Li*(r<.45?Na(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!dt){let r=Ba(Ke,Math.atan2(e,t));Ke=za(Ke+r*(1-Math.exp(-5*n)))}tt+=n,tt>=.45&&(Math.hypot(Y.x-nt.x,Y.z-nt.y)<.04?(Yt(),u=0,d=0):(tt=0,nt.set(Y.x,Y.z)))}}}if(i)X=Ke,Ge=jt(qe);else{let e=1-Math.exp(-22*n);X=za(X+Ba(X,Ke)*e),Ge=jt(Ge+(qe-Ge)*e)}let f=u!==0||d!==0,p=1-Math.exp(-(i?40:f?14:16)*n);Je.x+=(u-Je.x)*p,Je.y+=(d-Je.y)*p,!f&&Je.lengthSq()<25e-6&&Je.set(0,0);let m=Y.x,h=Y.z;(Je.x!==0||Je.y!==0)&&At(Je.x*n,Je.y*n);let g=n>1e-4?Math.hypot(Y.x-m,Y.z-h)/n:0;if(Je.length()>.08){let e=Math.atan2(Je.x,Je.y);if(i)We=e;else{let t=1-Math.exp(-12*n);We=za(We+Ba(We,e)*t)}}n>0&&(!Ze||Ye>0||Xe!==0)&&(Xe+=Ki*n,Ye+=Xe*n,Ye<=0?(Ye=0,Xe=0,Ze=!0):Ze=!1);let _=Y.y+Fi,v=_-Ue;return Math.abs(v)<1e-4||i?Ue=_:Ue+=v*(1-Math.exp(-16*n)),Rt(n,!1),Lt(n,Math.min(g,Ri),i),St+=n,Xt(!1),{cutawayFactor:Ce,isDragging:dt}},setViewMode:nn,setCameraPerspective:rn,getCameraPerspective:an,flyToArea:cn,flyToJapanZone:ln,startGamePlay:un,triggerHop:dn,isGrounded:fn,isSprinting:pn,enterCabin:tn,exitToExterior:sn,focusProp:mn,exitPropInspect:hn,startCinemaTour:$t,stopCinemaTour:Qt,isCinemaTourActive:en,isTransitioning:on,moveToPoint:gn,setVirtualMove:_n,getPlayerPose:()=>({position:[Y.x,Ue+Ye,Y.z],yaw:X,pitch:Ge}),getCutawayFactor:()=>Ce,dispose:()=>{if(!a){a=!0,J=!1,Ee=null,De=null,jn(),O.removeEventListener(`start`,bn),O.removeEventListener(`end`,xn),t.removeEventListener(`pointerdown`,yn,!0),t.removeEventListener(`wheel`,yn,!0),t.removeEventListener(`touchstart`,yn,!0),t.removeEventListener(`pointerdown`,Sn),t.removeEventListener(`wheel`,Tn),window.removeEventListener(`pointermove`,Cn),window.removeEventListener(`pointerup`,wn),window.removeEventListener(`pointercancel`,wn),window.removeEventListener(`keydown`,Dn),window.removeEventListener(`keyup`,On),window.removeEventListener(`blur`,kn),document.removeEventListener(`visibilitychange`,An),kn(),$e(),O.dispose(),Le.dispose(),Le.group.parent?.remove(Le.group),p?.geometry.dispose(),h?.geometry.dispose();for(let e=0;e<w.ownedClones.length;e++)w.ownedClones[e].dispose()}}}}function Ja(e){return e}function Ya(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var Xa=6,Za=10,Qa=30,$a=36,eo=1.6,to=.55,no=.55,ro=1.85,io=.72,ao=.018,oo=340,so=50,co=50,lo=.04,uo=9,fo=18,po=18,mo=28,ho=2.35,go=1.65,_o=3.2,vo=.45,yo=1.85*1.85,bo=2.2,xo=.6084,So=-.15,Co=.85,wo=.45,To=.18,Eo=.08,Do=0,Oo=-.384,ko=-.28,Ao=.08,jo=.022,Mo=2.6,No=null;try{No=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{No=null}var Po=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),Fo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),Io=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),Lo=new P(`#f59e0b`),Ro=new P(`#2dd4bf`),zo=[[`Emissive_JP_Lantern_Torii_L`,`Prop_Torii_Gate`],[`Emissive_JP_Lantern_Torii_R`,`Prop_Torii_Gate`],[`Emissive_JP_Vending_Display`,`Prop_Vending_Machine`],[`Emissive_JP_Lantern_Jizo`,`Prop_Jizo_Shrine`],[`Emissive_JP_Chochin`,`Prop_Tea_Pavilion`],[`Emissive_JP_Lantern_Inari_L`,`Prop_Inari_Shrine`],[`Emissive_JP_Lantern_Inari_R`,`Prop_Inari_Shrine`],[`Emissive_JP_Lantern_Onsen`,`Prop_Onsen_Pool`],[`Emissive_JP_Onsen_Glow`,`Prop_Onsen_Pool`],[`Japan_Onsen_Water`,`Prop_Onsen_Pool`]];function Bo(e,t){for(let n=0;n<e.length;n+=1)if(e[n]===t)return!0;return!1}function Vo(e){if(qo(e)||e instanceof se&&(e.emissiveIntensity>.2||e.alphaTest>0))return!0;let t=(e.name||``).toLowerCase();return t.includes(`sakura`)||t.includes(`blossom`)||t.includes(`maple`)||t.includes(`momiji`)||t.includes(`bamboo`)||t.includes(`pine`)||t.includes(`foliage`)||t.includes(`water`)||t.includes(`glass`)||t.includes(`emissive`)}function Ho(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Uo(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function Wo(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function Go(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Ko(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function qo(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function Jo(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==z.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==z.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function Yo(e,t,n,r,i,a){let o=a?.japanWorld??null,s=a?.gameStore??null,c=a?.onNearbyJapanPropChange,l=!1,u=null,d=null,f=null,p=null,m=null;n.root.updateWorldMatrix(!0,!0),o?.root.updateWorldMatrix(!0,!0);let h=new Set(n.emissiveMeshes),g=new Map,_=new Map,v=new Set,x=[],S=[],C=new Map,w=[],T=(e,t)=>{if(v.has(e))return;v.add(e),g.set(e,t);let n=_.get(t);n||(n=[],_.set(t,n)),n.push(e)};for(let e of ye){let t=e.nodeName,r=n.props[t],i=new Map,a=[],o=new Set;r&&r.traverse(e=>{if(!(e instanceof oe)||(T(e,t),h.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof se)||qo(e))return e;let n=i.get(e);if(n||(n=Jo(e,t),i.set(e,n),x.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(S.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(S.push({mesh:e,material:n}),e.material=t)}});let s={propName:t,entries:a,tint:Fo.has(t)?Ro:Lo,weight:0,dirty:!1};C.set(t,s),w.push(s)}for(let e of n.emissives.hearth)T(e,`Prop_Fireplace`);for(let e of n.emissives.flames)T(e,`Prop_Fireplace`);for(let e of n.emissives.dimmerHalo)T(e,`Prop_Main_Dimmer`);let E=n.root.getObjectByName(`Dimmer_Backplate`);E&&E.traverse(e=>{e instanceof oe&&T(e,`Prop_Main_Dimmer`)});let D=new Map,O=new Map,ee=new Set,k=[],A=new Map,j=[],M=(e,t)=>{if(ee.has(e))return;ee.add(e),D.set(e,t);let n=O.get(t);n||(n=[],O.set(t,n)),n.push(e)};if(o){for(let e of we){let t=e.nodeName,n=o.props[t],r=new Map,i=[],a=new Set;n&&n.traverse(e=>{if(!(e instanceof oe)||e.name.startsWith(`Col_`)||(M(e,t),e.name.startsWith(`Emissive_`)||e.name===`Japan_Onsen_Water`||e.name===`Japan_Koi_Pond_Water`||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,o=e=>{if(!(e instanceof se)||Vo(e))return e;let n=r.get(e);if(n||(n=Jo(e,t),r.set(e,n),x.push(n)),!a.has(n)){a.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,o=e.clone().multiplyScalar(t);i.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:o})}return n};if(Array.isArray(n)){let t=!1,r=n.map(e=>{let n=o(e);return n!==e&&(t=!0),n});t&&(S.push({mesh:e,material:n}),e.material=r)}else if(n){let t=o(n);t!==n&&(S.push({mesh:e,material:n}),e.material=t)}}),k.push({propName:t,entries:i,tint:t===`Prop_Onsen_Pool`?Ro:Lo,weight:0,dirty:!1})}for(let e=0;e<zo.length;e+=1){let[t,n]=zo[e],r=o.root.getObjectByName(t);r&&r.traverse(e=>{e instanceof oe&&M(e,n)})}for(let e=0;e<q.length;e+=1){let t=o.root.getObjectByName(`Collectible_Crane_${e}`);if(!t)continue;let n=[];t.traverse(t=>{t instanceof oe&&(A.set(t,e),n.push(t))}),n.length>0&&j.push({index:e,node:t,meshes:n})}}let P=new Set,te=[],I=[],ne=n.groups.Col_Walkable;if(ne&&ne.traverse(e=>{e instanceof oe&&(te.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&P.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&I.push(e))}),o){for(let e=0;e<o.floorColliderMeshes.length;e+=1){let t=o.floorColliderMeshes[e];P.has(t)||(P.add(t),te.push(t))}for(let e=0;e<o.blockerColliderMeshes.length;e+=1){let t=o.blockerColliderMeshes[e];P.has(t)||te.push(t)}}let L=n.groups.Roof_Detachable,z=[];L&&L.traverse(e=>{e instanceof oe&&z.push(e)});let B=new y(.1,.16,28),V=new ce({color:6809849,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,side:2}),H=new oe(B,V);H.name=`Floor_Tap_Ripple`,H.rotation.x=-Math.PI/2,H.visible=!1,H.castShadow=!1,H.receiveShadow=!1,H.renderOrder=12,H.frustumCulled=!1,(n.root.parent??n.root).add(H);let U=to,ae=!1,le=e=>{H.position.set(e.x,e.y+ao,e.z),H.scale.setScalar(no),V.opacity=io,H.visible=!0,U=0,ae=!0},ue=(e,t,n)=>{if(!ae)return;if(t!==`interior`){ae=!1,H.visible=!1,V.opacity=0;return}let r=n?to*.5:to;U+=e;let i=Ho(U/r);if(i>=1){ae=!1,H.visible=!1,V.opacity=0;return}let a=1-i,o=1-a*a*a,s=F.lerp(no,ro,o);H.scale.setScalar(s),V.opacity=io*(1-i)*(1-i*.35)},de=new Map,W=new R(...K.Prop_Front_Door.position),fe=new R(...K.Prop_Patio_Door.position);for(let e of ye)if(e.nodeName===`Prop_Front_Door`)de.set(e.nodeName,[W]);else if(e.nodeName===`Prop_Patio_Door`)de.set(e.nodeName,[fe]);else if(e.nodeName===`Prop_Fireplace`)de.set(e.nodeName,[new R(G.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=G.gardenBollards.map(e=>new R(e.position[0],e.lampY,e.position[2]));de.set(e.nodeName,t.length>0?t:[new R(...e.position)])}else de.set(e.nodeName,[new R(...e.position)]);let pe=n.props.Prop_Front_Door??null,me=n.props.Prop_Patio_Door??null,he=n.props.Prop_Main_Dimmer??null,ge=n.props.Prop_Atrium_Pendant??null,_e=n.props.Prop_String_Lights??null,ve=n.propAnimNodes,{vinylPlatter:be,pillBoxLid:xe,weatherAnemometer:Se,blindSlats:Ce}=n.propAnimNodes,Te=ve.vinylTonearm??n.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,Ee=ve.clockHandHour??n.root.getObjectByName(`Clock_Hand_Hour`)??null,De=ve.clockHandMinute??n.root.getObjectByName(`Clock_Hand_Minute`)??null,Oe=ve.clockHandSecond??n.root.getObjectByName(`Clock_Hand_Second`)??null,J=[];if(_e){let e=[];_e.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];J.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let ke=K.Prop_Front_Door,Ae=ke.animation.pivot,je=pe?pe.rotation.y:0,Me=ke.animation.range[0],Ne=ke.animation.range[1],Pe=Math.hypot(ke.position[0]-Ae[0],ke.position[2]-Ae[2]),Fe=K.Prop_Patio_Door,Ie=me?me.position.x:Fe.animation.pivot[0],Le=Fe.animation.range[0],Re=Fe.animation.range[1],ze=Fe.position[0],Be=K.Prop_Main_Dimmer.animation.range[1],Ve=he?he.rotation.x:0,He=K.Prop_Loft_Blinds.animation.range[1],Y=K.Prop_Pill_Box.animation.range[0],Ue=K.Prop_Pill_Box.animation.range[1],X=xe?xe.rotation.x:0,We=K.Prop_Vinyl_Player.animation.range[1],Ge=ge?ge.rotation.x:0,Ke=ge?ge.rotation.z:0,qe=r.getState(),Je=Ja(qe),Ye=qe.vinylPlaying||qe.audioEnabled,Xe=qe.frontDoorOpen?Ne:Me,Ze=qe.patioDoorOpen?Re:Le,Qe=Ho(qe.mainLightDimmer)*Be,$e=Ye?Oo:Do,et=Ye?qe.reducedMotion?1:We:0,tt=qe.pillTakenToday||qe.portalModalProp===`Prop_Pill_Box`?Ue:Y,nt=Je.atriumPendantOn??!0,Z=1,rt=0,it=0,at=0,ot=0,st=()=>{r.getState().reducedMotion||(Z=-Z,it+=.044*Z,ot-=.022*Z)},ct=-1,lt={hour:0,minute:0,second:0,subSecond:0},ut=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(lt.subSecond=(e-t*1e3)/1e3,t!==ct){ct=t;let n=!1;if(No)try{let t=No.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(lt.hour=e%24,lt.minute=r%60,lt.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;lt.hour=Math.floor(e/3600),lt.minute=Math.floor(e%3600/60),lt.second=e%60}}return lt},dt=(e,t)=>{if(!Ee&&!De&&!Oe)return;let n=ut(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;Ee&&Ee.rotation.set(-c,0,0),De&&De.rotation.set(-s,0,0),Oe&&Oe.rotation.set(-o,0,0)},ft=Ho(qe.loftBlindsOpen),pt=Ce.map(e=>({node:e,baseY:e.position.y,openProgress:ft}));(()=>{pe&&(pe.rotation.y=je+Xe,W.set(Ae[0]+Pe*Math.cos(Xe),ke.position[1],Ae[2]-Pe*Math.sin(Xe))),me&&(me.position.x=Ie+Ze,fe.set(ze+Ze,Fe.position[1],Fe.position[2])),he&&(he.rotation.x=Ve+Qe),Te&&(Te.rotation.y=$e),xe&&(xe.rotation.x=X+tt);for(let e=0;e<pt.length;e+=1){let t=pt[e];t.node.rotation.x=F.lerp(He,Eo,t.openProgress),t.node.position.y=t.baseY*(1-To*t.openProgress)}dt(Je.clockSmoothSweep??!0,qe.reducedMotion)})();let mt=new b,ht=new ie,gt=[],_t=[],vt=[],yt=new R,bt=new R,xt=new R,St=new R,Ct=new N,wt=new R,Tt=new R,Et=new R,Dt=new R,Ot=new R,kt=new R,At=new R,jt=new R,Mt={kind:`none`,cabinProp:null,japanProp:null,craneIndex:-1,distance:1/0},Nt={kind:`none`,cabinProp:null,japanProp:null,craneIndex:-1,distance:1/0},Pt={Prop_Atrium_Pendant:.08,Prop_String_Lights:.05,Prop_Weather_Station:.08,Prop_Wall_Clock:.06,Prop_Vinyl_Player:.06},Ft=(e,t,n)=>{let r=e.geometry;r.boundingBox||r.computeBoundingBox(),r.boundingBox?(t.copy(r.boundingBox).applyMatrix4(e.matrixWorld),n>0&&t.expandByScalar(n)):t.makeEmpty()},It=[],Lt=new Map,Rt=[],zt={Prop_Shishi_Odoshi:.28,Prop_Inari_Shrine:.28},Bt=e=>{e.rootBox.makeEmpty();for(let t=0;t<e.entries.length;t+=1){let n=e.entries[t];n.mesh.updateWorldMatrix(!0,!1),Ft(n.mesh,n.box,e.padMeters),n.box.isEmpty()||e.rootBox.union(n.box)}e.boxDirty=!1};n.root.updateMatrixWorld(!0);for(let[e,t]of _){if(t.length===0)continue;let n=Pt[e]??0,r=Array(t.length),i=new re;for(let e=0;e<t.length;e+=1){let a=t[e],o=new re;Ft(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}let a={propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1};It.push(a),Lt.set(e,a)}if(o){o.root.updateMatrixWorld(!0);for(let[e,t]of O){if(t.length===0)continue;let n=zt[e]??.08,r=Array(t.length),i=new re;for(let e=0;e<t.length;e+=1){let a=t[e],o=new re;Ft(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}Rt.push({propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1})}}let Vt=e=>{let t=Lt.get(e);t&&(t.boxDirty=!0)},Ht=0,Ut=0,Q=0,Wt=0,Gt=()=>{let e=t.getBoundingClientRect();Ht=e.left,Ut=e.top,Q=e.width,Wt=e.height};Gt();let Kt=null;typeof ResizeObserver<`u`&&(Kt=new ResizeObserver(()=>{l||Gt()}),Kt.observe(t)),typeof window<`u`&&window.addEventListener(`resize`,Gt,{passive:!0});let qt=new Set,Jt=null,Yt=0,Xt=0,Zt=0,Qt=!1,$t=0,en=!1,tn=0,nn=0,rn=null,an=0,on=0,sn=!1,cn=!1,ln=`isometric`,un=null,dn=Xe,fn=Ze,pn=0,mn=()=>{if(!s)return!1;let e=s.getState();return e.passportOpen||e.omikujiModalOpen},hn=e=>{p!==e&&(p=e,c?.(e))},gn=(e,n,r)=>{(u!==e||f!==n||m!==r)&&(u=e,f=n,m=r,t.style.cursor=e!==null||n!==null||r!==null?`pointer`:``)},_n=()=>{gn(null,null,null)},vn=(e,t)=>(Q<=0||Wt<=0)&&(Gt(),Q<=0||Wt<=0)?!1:(ht.set((e-Ht)/Q*2-1,-((t-Ut)/Wt)*2+1),!0),yn=(t,n,r,i,a)=>{if(Mt.kind=`none`,Mt.cabinProp=null,Mt.japanProp=null,Mt.craneIndex=-1,Mt.distance=1/0,It.length===0&&Rt.length===0&&j.length===0||!vn(t,n))return Mt;let c=!Number.isFinite(r)||!Number.isFinite(i)?1/0:Math.max(r,i);mt.near=0,mt.far=c,mt.setFromCamera(ht,e);let l=Number.isFinite(r)?r*r:1/0,u=Number.isFinite(i)?i*i:1/0,d=mt.ray;vt.length=0;for(let e=0;e<It.length;e+=1){let t=It[e];if(t.boxDirty&&Bt(t),!d.intersectBox(t.rootBox,wt)||l<1/0&&wt.distanceToSquared(d.origin)>l)continue;let n=t.entries;if(n.length===1)vt.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];d.intersectBox(t.box,wt)&&(l<1/0&&wt.distanceToSquared(d.origin)>l||vt.push(t.mesh))}}for(let e=0;e<Rt.length;e+=1){let t=Rt[e];if(t.boxDirty&&Bt(t),!d.intersectBox(t.rootBox,wt)||u<1/0&&wt.distanceToSquared(d.origin)>u)continue;let n=t.entries;if(n.length===1)vt.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];d.intersectBox(t.box,wt)&&(u<1/0&&wt.distanceToSquared(d.origin)>u||vt.push(t.mesh))}}if(o&&j.length>0){let e=s?s.getState().collectedCranes:null,t=o.cranePositions;for(let n=0;n<j.length;n+=1){let r=j[n];if(e&&Bo(e,r.index)||!Ko(r.node))continue;let a=t[r.index]??q[r.index].position;if(jt.set(a[0],a[1],a[2]),!(u<1/0&&jt.distanceToSquared(d.origin)>(i+.85)*(i+.85))&&!(d.distanceSqToPoint(jt)>xo))for(let e=0;e<r.meshes.length;e+=1){let t=r.meshes[e];t.updateWorldMatrix(!0,!1),vt.push(t)}}}if(vt.length===0)return Mt;gt.length=0,mt.intersectObjects(vt,!1,gt);for(let e=0;e<gt.length;e+=1){let t=gt[e],n=g.get(t.object);if(n){if(t.distance>r)continue;if(a&&!Io.has(n)&&I.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(mt.near=.05,mt.far=t.distance-e,_t.length=0,mt.intersectObjects(I,!1,_t),_t.length>0))continue}return Mt.kind=`cabin`,Mt.cabinProp=n,Mt.distance=t.distance,Mt}let o=A.get(t.object);if(o!==void 0){if(t.distance>i||!Ko(t.object)||s&&Bo(s.getState().collectedCranes,o)||a&&I.length>0&&t.distance>.24&&(mt.near=.05,mt.far=t.distance-.12,_t.length=0,mt.intersectObjects(I,!1,_t),_t.length>0))continue;return Mt.kind=`crane`,Mt.craneIndex=o,Mt.distance=t.distance,Mt}let c=D.get(t.object);if(c){if(t.distance>i||!Ko(t.object)||a&&I.length>0&&t.distance>.24&&(mt.near=.05,mt.far=t.distance-.12,_t.length=0,mt.intersectObjects(I,!1,_t),_t.length>0))continue;return Mt.kind=`japan`,Mt.japanProp=c,Mt.distance=t.distance,Mt}}return Mt},bn=(t,n)=>{if(!vn(t,n))return null;let r=te.length>0?te:null;if(!r||(mt.near=.05,mt.far=o?mo:po,mt.setFromCamera(ht,e),gt.length=0,mt.intersectObjects(r,!1,gt),gt.length===0))return null;let i=gt[0];return!(i.object instanceof oe)||P.size>0&&!P.has(i.object)||i.face&&(Ct.getNormalMatrix(i.object.matrixWorld),St.copy(i.face.normal).applyMatrix3(Ct).normalize(),St.y<wo)?null:i.point.clone()},xn=(e,t,n,r=.12)=>I.length===0||n<=r+.06?!1:(mt.near=.05,mt.far=Math.max(.06,n-r),mt.set(e,t),_t.length=0,mt.intersectObjects(I,!1,_t),_t.length>0),Sn=(e,t,n)=>!L||!L.visible||z.length===0||n<=.24?!1:(mt.near=.05,mt.far=Math.max(.06,n-.16),mt.set(e,t),_t.length=0,mt.intersectObjects(z,!1,_t),_t.length>0),Cn=(t,n,r,i,a)=>{if(Nt.kind=`none`,Nt.cabinProp=null,Nt.japanProp=null,Nt.craneIndex=-1,Nt.distance=1/0,It.length===0&&Rt.length===0&&j.length===0||(Q<=0||Wt<=0)&&(Gt(),Q<=0||Wt<=0))return Nt;e.updateMatrixWorld(),e.getWorldPosition(yt),e.getWorldDirection(bt);let c=Number.isFinite(r)?r:$a,l=Number.isFinite(i)?i:$a*1.4,u=e.near,d=1/0;for(let r=0;r<It.length;r+=1){let i=It[r];if(i.boxDirty&&Bt(i),i.rootBox.isEmpty())continue;let o=Io.has(i.propName),s=i.propName===`Prop_Fireplace`?.58:.14,l=i.entries;for(let r=0;r<l.length;r+=1){let f=l[r],p=f.box;if(p.isEmpty()||!Ko(f.mesh))continue;p.getCenter(Dt),p.getSize(Ot);let m=Ot.length()*.5;At.subVectors(Dt,yt);let h=At.length();if(h-m>c||At.dot(bt)+m<u)continue;let g=p.min.x,_=p.min.y,v=p.min.z,y=p.max.x,b=p.max.y,x=p.max.z,S=1/0,C=1/0,w=-1/0,T=1/0,E=-1/0,D=0;for(let r=0;r<=8;r+=1){if(r===0)kt.copy(Dt);else{let e=r-1;kt.set(e&1?y:g,e&2?b:_,e&4?x:v)}if((kt.x-yt.x)*bt.x+(kt.y-yt.y)*bt.y+(kt.z-yt.z)*bt.z<u||(kt.project(e),kt.z<-1||kt.z>1))continue;let i=Ht+(kt.x*.5+.5)*Q,a=Ut+(-kt.y*.5+.5)*Wt,o=i-t,s=a-n,c=o*o+s*s;c<S&&(S=c),r>0&&(D+=1,i<C&&(C=i),i>w&&(w=i),a<T&&(T=a),a>E&&(E=a))}let O=Math.max(Ot.x,Ot.y,Ot.z);if(D===8&&O<=eo&&w-C<Q*.65&&E-T<Wt*.65){let e=t<C?C:t>w?w:t,r=n<T?T:n>E?E:n,i=e-t,a=r-n,o=i*i+a*a;o<S&&(S=o)}if(S>900)continue;let ee=Math.sqrt(S),k=Math.max(0,h-m*.5),A=k+ee/Qa*.45;A>=d||!o&&h>.18&&(At.divideScalar(h),xn(yt,At,h,s)||a&&Sn(yt,At,h))||(d=A,Nt.kind=`cabin`,Nt.cabinProp=i.propName,Nt.japanProp=null,Nt.craneIndex=-1,Nt.distance=k)}}if(o&&j.length>0){let r=s?s.getState().collectedCranes:null,i=o.cranePositions;for(let a=0;a<j.length;a+=1){let o=j[a];if(r&&Bo(r,o.index)||!Ko(o.node))continue;let s=i[o.index]??q[o.index].position;Dt.set(s[0],s[1],s[2]),At.subVectors(Dt,yt);let c=At.length();if(c>l||At.dot(bt)<u||(kt.copy(Dt).project(e),kt.z<-1||kt.z>1))continue;let f=Ht+(kt.x*.5+.5)*Q,p=Ut+(-kt.y*.5+.5)*Wt,m=f-t,h=p-n,g=m*m+h*h;if(g>900)continue;let _=c+Math.sqrt(g)/Qa*.45;_>=d||c>.24&&(At.divideScalar(c),xn(yt,At,c,.14))||(d=_,Nt.kind=`crane`,Nt.cabinProp=null,Nt.japanProp=null,Nt.craneIndex=o.index,Nt.distance=c)}}for(let r=0;r<Rt.length;r+=1){let i=Rt[r];if(i.boxDirty&&Bt(i),i.rootBox.isEmpty())continue;let a=i.entries;for(let r=0;r<a.length;r+=1){let o=a[r],s=o.box;if(s.isEmpty()||!Ko(o.mesh))continue;s.getCenter(Dt),s.getSize(Ot);let c=Ot.length()*.5;At.subVectors(Dt,yt);let f=At.length();if(f-c>l||At.dot(bt)+c<u)continue;let p=s.min.x,m=s.min.y,h=s.min.z,g=s.max.x,_=s.max.y,v=s.max.z,y=1/0;for(let r=0;r<=8;r+=1){if(r===0)kt.copy(Dt);else{let e=r-1;kt.set(e&1?g:p,e&2?_:m,e&4?v:h)}if((kt.x-yt.x)*bt.x+(kt.y-yt.y)*bt.y+(kt.z-yt.z)*bt.z<u||(kt.project(e),kt.z<-1||kt.z>1))continue;let i=Ht+(kt.x*.5+.5)*Q,a=Ut+(-kt.y*.5+.5)*Wt,o=i-t,s=a-n,c=o*o+s*s;c<y&&(y=c)}if(y>900)continue;let b=Math.sqrt(y),x=Math.max(0,f-c*.5),S=x+b/Qa*.45;S>=d||f>.24&&(At.divideScalar(f),xn(yt,At,f,.14))||(d=S,Nt.kind=`japan`,Nt.cabinProp=null,Nt.japanProp=i.propName,Nt.craneIndex=-1,Nt.distance=x)}}return Nt},wn=e=>{i?.onInspectProp&&(on=performance.now(),Ya(r,e),i.onPlaySfx?.(`click`),i.onInspectProp(e))},Tn=e=>{if(!l){if(Po.has(e))Ya(r,e),r.setState({portalModalProp:e,focusedProp:e}),i?.onPlaySfx?.(`click`),i?.onOpenPortal?.(e),i?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:r.toggleProp(e),i?.onPlaySfx?.(`wood_door`),i?.onFocusProp?.(e);return;case`Prop_Patio_Door`:r.toggleProp(e),i?.onPlaySfx?.(`glass_slide`),i?.onFocusProp?.(e);return;case`Prop_Fireplace`:{r.toggleProp(e);let t=Ja(r.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;i?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),i?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{r.toggleProp(e);let t=r.getState().audioEnabled;i?.onToggleAudio?.(t),i?.onPlaySfx?.(`vinyl_drop`),i?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:r.toggleProp(e),i?.onPlaySfx?.(`espresso_brew`),i?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:r.toggleProp(e),i?.onPlaySfx?.(`water_ripple`),i?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:r.toggleProp(e),i?.onPlaySfx?.(`mirror_touch`),i?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:r.toggleProp(e),i?.onPlaySfx?.(`blinds`),i?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:r.toggleProp(e),i?.onPlaySfx?.(`chime`),i?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{r.toggleProp(e);let t=Ja(r.getState()).atriumPendantOn;t!==void 0&&(nt=t),st(),i?.onPlaySfx?.(`click`),i?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:r.toggleProp(e),i?.onPlaySfx?.(`click`),i?.onFocusProp?.(e);return;case`Prop_Weather_Station`:Ya(r,e),r.setState({openCardAreaId:`deck`,focusedProp:e}),i?.onPlaySfx?.(`click`),i?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},En=e=>{if(l||!s)return!1;let t=s.getState().matsuriFestivalUnlocked;return s.collectCrane(e)?(o?.triggerCraneBurst(e),i?.onPlaySfx?.(`crane_collect`),!t&&s.getState().matsuriFestivalUnlocked&&i?.onPlaySfx?.(`matsuri_fanfare`),!0):!1},Dn=e=>{if(l)return;let t=s?s.getState().matsuriFestivalUnlocked:!1;switch(e){case`Prop_Torii_Gate`:s?.toggleLanterns(),i?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Vending_Machine`:s?.dispenseVendingDrink(),i?.onPlaySfx?.(`vending_clunk`);break;case`Prop_Jizo_Shrine`:s?.offerJizoBlessing(),i?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Tea_Pavilion`:s?.triggerMatchaBrew(),i?.onPlaySfx?.(`matcha_whisk`);break;case`Prop_Shishi_Odoshi`:o?.triggerShishiClack(),s?.triggerShishiClack(),i?.onPlaySfx?.(`shishi_clack`);break;case`Prop_Inari_Shrine`:o?.triggerSuzuBell(),s?.drawOmikuji(),i?.onPlaySfx?.(`suzu_bell`);break;case`Prop_Ema_Board`:s?.hangEma(),i?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Onsen_Pool`:s?.soakOnsen(),i?.onPlaySfx?.(`onsen_splash`);break;default:return e}s&&!t&&s.getState().matsuriFestivalUnlocked&&i?.onPlaySfx?.(`matsuri_fanfare`)},On=()=>{if(l)return!1;let e=r.getState(),t=Ja(e).inspectingProp??null;return e.viewMode===`interior`&&t===null&&Rn(e.viewMode,t,!0),p===null?d!==null&&(Tn(d),!0):(Dn(p),!0)},kn=(e,t)=>!!(qt.size>0||Jt!==null||e.portalModalProp!==null||t.cinemaTourActive||mn()||typeof document<`u`&&document.body.classList.contains(`is-dragging`)),An=e=>{l||e.target!==t||(e.pointerType!==`mouse`||e.button===0)&&(en=!1,qt.add(e.pointerId),qt.size>1?(Qt=!0,Jt=null,_n()):(Jt=e.pointerId,Yt=e.clientX,Xt=e.clientY,Zt=0,Qt=!1))},jn=e=>{if(l)return;if(Jt!==null&&e.pointerId===Jt){let t=Math.hypot(e.clientX-Yt,e.clientY-Xt);t>Zt&&(Zt=t);let n=e.pointerType===`touch`?Za:Xa;Zt>=n&&(en=!1,_n());return}if(e.target!==t){en=!1,_n();return}if(e.pointerType===`touch`||qt.size>0||e.buttons&31||typeof document<`u`&&document.body.classList.contains(`is-dragging`)){en=!1,(qt.size>0||e.buttons&31)&&_n();return}let n=r.getState(),i=Ja(n);n.portalModalProp!==null||i.cinemaTourActive||mn()?(en=!1,_n()):(tn=e.clientX,nn=e.clientY,en=!0)},Mn=e=>{if(l)return;let n=qt.delete(e.pointerId),a=Jt!==null&&e.pointerId===Jt;if(!n&&!a)return;let o=Qt,s=a?Math.max(Zt,Math.hypot(e.clientX-Yt,e.clientY-Xt)):1/0;a&&(Jt=null),qt.size===0&&(Qt=!1);let c=e.pointerType===`touch`?Za:Xa;if(!a||o||e.target!==t||s>=c)return;let u=r.getState();if(u.portalModalProp!==null||mn())return;let d=Ja(u).inspectingProp??null,f=u.viewMode===`interior`,p=f&&d===null?uo:1/0,m=f&&d===null?fo:1/0,h=yn(e.clientX,e.clientY,p,m,f&&d===null);if(h.kind===`none`&&(e.pointerType===`touch`||Go())&&(h=Cn(e.clientX,e.clientY,p,m,u.viewMode===`isometric`&&d===null)),h.kind===`crane`&&h.craneIndex>=0)rn=null,an=0,En(h.craneIndex);else if(h.kind===`japan`&&h.japanProp!==null)rn=null,an=0,Dn(h.japanProp);else if(h.kind===`cabin`&&h.cabinProp!==null){let t=h.cabinProp,n=performance.now();if(e.shiftKey&&i?.onInspectProp||i?.onInspectProp&&rn===t&&n-an<=oo){rn=null,an=0,wn(t);return}if(rn=t,an=n,t===`Prop_Front_Door`&&d!==`Prop_Front_Door`&&(u.viewMode===`isometric`||u.viewMode===`cutaway`)){Ya(r,`Prop_Front_Door`),u.frontDoorOpen?r.setState({focusedProp:`Prop_Front_Door`}):r.toggleProp(`Prop_Front_Door`),i?.onPlaySfx?.(`wood_door`),i?.onFocusProp?.(`Prop_Front_Door`),i?.onEnterArea?.(`living`);return}Tn(t)}else if(rn=null,an=0,u.viewMode===`interior`&&d===null&&i?.onTapFloor){let t=bn(e.clientX,e.clientY);t&&(le(t),i.onTapFloor(t))}},Nn=e=>{if(l||e.target!==t||!i?.onInspectProp||performance.now()-on<400)return;let n=r.getState();if(n.portalModalProp!==null||mn())return;let a=Ja(n).inspectingProp??null,o=n.viewMode===`interior`,s=o&&a===null?uo:1/0,c=o&&a===null?fo:1/0,u=yn(e.clientX,e.clientY,s,c,o&&a===null);u.kind===`cabin`&&u.cabinProp!==null&&(e.preventDefault(),wn(u.cabinProp))},Pn=e=>{let t=qt.delete(e.pointerId),n=Jt===e.pointerId;(t||n)&&(en=!1,n&&(Jt=null),qt.size===0&&(Qt=!1),_n())},Fn=()=>{en=!1,_n()},In=()=>{en=!1,qt.clear(),Jt=null,Qt=!1,_n()},Ln=e=>{if(l||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||Wo(e.target)||Wo(document.activeElement))return;let t=r.getState();if(t.portalModalProp!==null||mn())return;let n=Ja(t),a=n.inspectingProp??null;if(t.viewMode===`interior`&&a===null){On()&&e.preventDefault();return}if(t.viewMode!==`interior`&&a===null&&en&&!kn(t,n)){en=!1,$t=performance.now();let e=yn(tn,nn,1/0,1/0,!1);gn(e.kind===`cabin`?e.cabinProp:null,e.kind===`japan`?e.japanProp:null,e.kind===`crane`?e.craneIndex:null)}if(a===null){if(m!==null){e.preventDefault(),En(m);return}if(f!==null){e.preventDefault(),Dn(f);return}}let o=a??u;o&&(e.preventDefault(),o===`Prop_Front_Door`&&a!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(Ya(r,`Prop_Front_Door`),t.frontDoorOpen?r.setState({focusedProp:`Prop_Front_Door`}):r.toggleProp(`Prop_Front_Door`),i?.onPlaySfx?.(`wood_door`),i?.onFocusProp?.(`Prop_Front_Door`),i?.onEnterArea?.(`living`)):Tn(o))};t.addEventListener(`pointerdown`,An),t.addEventListener(`pointermove`,jn),window.addEventListener(`pointerup`,Mn),t.addEventListener(`dblclick`,Nn),window.addEventListener(`pointercancel`,Pn),t.addEventListener(`pointerleave`,Fn),window.addEventListener(`blur`,In),window.addEventListener(`keydown`,Ln);let Rn=(t,n,i=!1)=>{if(t!==`interior`||n!==null){cn=!1,ln=t,un=n,pn=0,d!==null&&(d=null),hn(null),r.getState().nearbyProp!==null&&r.setState({nearbyProp:null});return}let a=r.getState().playerPos;yt.set(a[0],a[1],a[2]),e.getWorldDirection(bt);let s=!cn||ln!==t||un!==n||dn!==Xe||fn!==Ze,c=cn?yt.distanceToSquared(Tt):1/0,l=cn?bt.distanceToSquared(Et):1/0;if(!i&&!s){if(c<1e-6&&l<1e-6)return;let e=performance.now();if(c<lo&&l<lo&&e-pn<co)return}pn=performance.now(),cn=!0,ln=t,un=n,dn=Xe,fn=Ze,Tt.copy(yt),Et.copy(bt);let u=null,f=1/0;for(let e=0;e<ye.length;e+=1){let t=ye[e],n=de.get(t.nodeName);if(!n||n.length===0)continue;let r=Math.max(t.interactionRadius,ho),i=r*r,a=Io.has(t.nodeName);for(let e=0;e<n.length;e+=1){let r=n[e];if(Math.abs(r.y-yt.y)>go)continue;let o=yt.distanceToSquared(r);if(o>i)continue;let s=Math.sqrt(o),c=1;if(s>1e-4&&(xt.subVectors(r,yt).divideScalar(s),c=bt.dot(xt),c<So))continue;let l=s-Math.max(0,c)*Co;l>=f||!a&&s>.25&&xn(yt,xt,s)||(f=l,u=t.nodeName)}}d=u,r.getState().nearbyProp!==u&&r.setState({nearbyProp:u});let p=null;if(o){let e=1/0,t=yt.x,n=yt.y,r=yt.z;for(let i=0;i<we.length;i+=1){let a=we[i],o=a.position[0],s=a.position[1],c=a.position[2];if(Math.abs(n-s)>_o)continue;let l=o-t,u=c-r,d=l*l+u*u,f=a.interactionRadius;if(d>f*f)continue;let m=Math.sqrt(d),h=0;m>1e-4&&(h=(l*bt.x+u*bt.z)/m);let g=m-Math.max(0,h)*vo;g>=e||(e=g,p=a.nodeName)}}hn(p)},zn=e=>{if(e!==`interior`||!s||!o)return;let t=s.getState().collectedCranes,n=q.length;if(t.length>=n)return;let i=r.getState().playerPos,a=i[0],c=i[1],l=i[2],u=o.cranePositions;for(let e=0;e<n;e+=1){if(Bo(t,e))continue;let n=u[e]??q[e].position,r=n[0]-a,i=n[2]-l;if(!(r*r+i*i>yo)&&!(Math.abs(n[1]-c)>bo)&&En(e))return}},Bn=(e,t,n)=>{if(!sn&&u===null&&d===null&&f===null&&p===null)return;let r=n?.24:Math.sin(t*4.5)*.14+.22,i=!1;for(let t=0;t<w.length;t+=1){let a=w[t];if(a.entries.length===0)continue;let o=+(a.propName===u||a.propName===d);if(a.weight!==0||o!==0||a.dirty){if(a.weight=Uo(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}for(let t=0;t<k.length;t+=1){let a=k[t];if(a.entries.length===0)continue;let o=+(a.propName===f||a.propName===p);if(a.weight!==0||o!==0||a.dirty){if(a.weight=Uo(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*.72*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}sn=i},Vn=(e,t)=>{let n=r.getState(),i=Ja(n),a=n.reducedMotion,o=r.getSeasonWeights(),s=n.frontDoorOpen?Ne:Me;Xe!==s&&(Xe=Uo(Xe,s,6.2,e,a),pe&&(pe.rotation.y=je+Xe,W.set(Ae[0]+Pe*Math.cos(Xe),ke.position[1],Ae[2]-Pe*Math.sin(Xe)),Vt(`Prop_Front_Door`)));let c=n.patioDoorOpen?Re:Le;Ze!==c&&(Ze=Uo(Ze,c,5.8,e,a),me&&(me.position.x=Ie+Ze,fe.set(ze+Ze,Fe.position[1],Fe.position[2]),Vt(`Prop_Patio_Door`)));let l=Ho(n.mainLightDimmer)*Be;Qe!==l&&(Qe=Uo(Qe,l,11,e,a),he&&(he.rotation.x=Ve+Qe,Vt(`Prop_Main_Dimmer`)));let u=Ho(n.loftBlindsOpen),d=pt.length,f=!1;for(let t=0;t<d;t+=1){let n=pt[t];if(n.openProgress===u)continue;f=!0;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=Uo(n.openProgress,u,r,e,a),n.node.rotation.x=F.lerp(He,Eo,n.openProgress),n.node.position.y=n.baseY*(1-To*n.openProgress)}f&&Vt(`Prop_Loft_Blinds`),n.vinylPlaying||n.audioEnabled?($e!==Oo&&($e=Uo($e,Oo,5.4,e,a),Te&&(Te.rotation.y=$e,Vt(`Prop_Vinyl_Player`))),et=Uo(et,Te===null||$e<ko?a?1:We:0,3.8,e,a)):(et>0&&(et=Uo(et,0,5.2,e,a),et<.015&&(et=0)),(be===null||et<=Ao)&&$e!==Do&&($e=Uo($e,Do,5,e,a),Te&&(Te.rotation.y=$e,Vt(`Prop_Vinyl_Player`)))),be&&et>1e-4&&(be.rotation.y=(be.rotation.y-et*e)%(Math.PI*2));let p=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?Ue:Y;if(tt!==p&&(tt=Uo(tt,p,8.5,e,a),xe&&(xe.rotation.x=X+tt,Vt(`Prop_Pill_Box`))),Se){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;Se.rotation.y=(Se.rotation.y+s*e)%(Math.PI*2)}if(dt(i.clockSmoothSweep??!0,a),ge){let n=i.atriumPendantOn;if(n!==void 0&&n!==nt&&(nt=n,st()),a)rt=0,it=0,at=0,ot=0,ge.rotation.z=Ke,ge.rotation.x=Ge;else{if(Math.abs(rt)>1e-5||Math.abs(it)>1e-5||Math.abs(at)>1e-5||Math.abs(ot)>1e-5){let t=-11*rt-Mo*it,n=-11*at-Mo*ot;it+=t*e,ot+=n*e,rt=Math.max(-.022,Math.min(jo,rt+it*e)),at=Math.max(-.022,Math.min(jo,at+ot*e)),Math.abs(rt)<1e-5&&Math.abs(it)<1e-5&&(rt=0,it=0),Math.abs(at)<1e-5&&Math.abs(ot)<1e-5&&(at=0,ot=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);ge.rotation.z=Ke+n+rt,ge.rotation.x=Ge+r+at}}let m=J.length;if(m>0){if(a)for(let e=0;e<m;e+=1){let t=J[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<m;n+=1){let r=J[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(l)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,i=Number.isFinite(t)?t:0,a=r.getState(),o=Ja(a);if(Vn(n,i),kn(a,o))en=!1,(u!==null||f!==null||m!==null)&&_n();else if(en){let e=performance.now();if(e-$t>=so){en=!1,$t=e;let t=o.inspectingProp??null,n=a.viewMode===`interior`,r=yn(tn,nn,n&&t===null?uo:1/0,n&&t===null?fo:1/0,n&&t===null);gn(r.kind===`cabin`?r.cabinProp:null,r.kind===`japan`?r.japanProp:null,r.kind===`crane`?r.craneIndex:null)}}Rn(a.viewMode,o.inspectingProp??null),zn(a.viewMode),Bn(n,i,a.reducedMotion),ue(n,a.viewMode,a.reducedMotion)},triggerProp:Tn,getHoveredProp:()=>u,getNearbyProp:()=>d,getNearbyJapanProp:()=>p,triggerJapanProp:Dn,triggerNearby:On,dispose:()=>{if(!l){l=!0,t.removeEventListener(`pointerdown`,An),t.removeEventListener(`pointermove`,jn),window.removeEventListener(`pointerup`,Mn),t.removeEventListener(`dblclick`,Nn),window.removeEventListener(`pointercancel`,Pn),t.removeEventListener(`pointerleave`,Fn),window.removeEventListener(`blur`,In),window.removeEventListener(`keydown`,Ln),typeof window<`u`&&window.removeEventListener(`resize`,Gt),Kt?.disconnect(),Kt=null,ae=!1,H.visible=!1,H.parent?.remove(H),B.dispose(),V.dispose(),t.style.cursor=``,u=null,d=null,f=null,m=null,hn(null);for(let e=0;e<S.length;e+=1){let t=S[e];t.mesh.material=t.material}S.length=0;for(let e=0;e<x.length;e+=1)x[e].dispose();x.length=0}}}}var Xo={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Zo=[`isometric`,`cutaway`,`interior`],Qo=2/46,$o=768,es=.05,ts=150,ns=1,rs=24,is=18,as=23,os=1500,ss=32,cs=1e3,ls=17.5,us=8e3,ds=2,fs=4e3,ps=45,ms=3e3,hs=2500,gs=32.5,_s=6;function vs(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function ys(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function bs(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function xs(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function Ss(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Cs(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function ws(e,t){let{preloader:n,progressBar:r,statusEl:i}=Ss(),a=ys(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function Ts(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=Ss();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Cs(!0)}function Es(e,t){if(typeof document>`u`)return;let n=t??xs(),{preloader:r,fallbackCopy:i}=Ss(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=ke(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Cs(!1)}function Ds(e=!0){if(typeof document>`u`)return;let{preloader:t}=Ss(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Cs(!0)}function Os(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function ks(e){let{store:t,mobileBreakpointPx:n=$o,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):as,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=vs(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,D=!1,O=bs(C,void 0,E,w),ee=!1,k=1e3/60,A=!1,j=rs,M=0,N=0,P=0,te=0,F=0,I=0,ne=(e=is)=>{k=1e3/60,A=!1,j=e,M=0,N=0,P=0,te=0},L=()=>!A||k<=0?60:1e3/k,R=()=>A?k:1e3/60,z=()=>{d||(b=vs(),x&&(x=!1,j=Math.max(j,_s)))},re=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},B=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!D&&E===`balanced`&&(E=`high`),i=!0),O=bs(C,void 0,E,w),i&&re(),o&&(o.setPixelRatio(O),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,O)},V=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(D=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),O=bs(C,void 0,E,w),(i||!t)&&(re(),B()),ne(is),F=fs},ie=e=>{V(e,!1,!1)},H=t=>{d||T===t||(T=t,w=t,D=!1,I=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),O=bs(C,void 0,E,w),re(),B(),e.onQualityModeChange?.(w,C),ne(is),F=fs)},U=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;z(),t.setQualityMode(n),H(n)},ae=e=>{if(!(e>ts||e<ns)){if(j>0)--j;else if(A?k+=(e-k)*Qo:(k=e,A=!0),F>0)F=Math.max(0,F-e);else if(k>i?(M+=e,P=0):M=Math.max(0,M-e*2),k>ss?N+=e:N=Math.max(0,N-e*2),E===`high`){if(M>=os){V(`balanced`,!0,!0);return}}else if(E===`balanced`){if(N>=cs||M>=os){V(`low`,!0,!0);return}!C&&w===`ultra`&&I<ds&&(k<ls?(P+=e,P>=us&&(I+=1,V(`high`,!0,!1))):P=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(k>ps){if(te+=e,te>=ms){s.setBypass(!0),c?.setQuality(!0),ne(is),F=fs;return}}else te=Math.max(0,te-e*2)}I<ds&&(k<ls?(P+=e,P>=us&&(I+=1,V(`balanced`,!0,!1))):P=0)}}},oe=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},se=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),ce=t=>{if(_=null,!se())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,j=Math.max(j,_s))):!x&&t-b>=hs&&(x=!0),x&&v!==null&&t-v<gs){se()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(ce));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,es);y+=r,x||ae(n),l?.(r,y),se()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(ce))},le=()=>{se()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(ce))},ue=null,de=n=>{n.preventDefault(),m=!0,oe();let r=t.getState().lang;Es(ke(`fallback.webglContextLost`,r),r),e.onContextLost?.()},W=()=>{m=!1,Ds(h),ne(is),re(),B(),e.onContextRestored?.(),le()},fe=e=>{ue!==e&&(ue&&(ue.removeEventListener(`webglcontextlost`,de),ue.removeEventListener(`webglcontextrestored`,W)),ue=e,ue&&(ue.addEventListener(`webglcontextlost`,de,!1),ue.addEventListener(`webglcontextrestored`,W,!1),ue.hasAttribute(`tabindex`)||ue.setAttribute(`tabindex`,`-1`)))};fe(a);let pe=()=>{typeof document<`u`&&(document.hidden?oe():(v=null,z(),ne(is),le()))},me=()=>{oe()},he=()=>{v=null,z(),ne(is),le()},ge=()=>{d||ee||(ee=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{ee=!1,B()}):(ee=!1,B()))},_e=null;typeof ResizeObserver==`function`&&a&&(_e=new ResizeObserver(ge),_e.observe(a));let ve=null,G=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{ve=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==ve.matches&&t.setState({reducedMotion:ve.matches}),typeof ve.addEventListener==`function`?ve.addEventListener(`change`,G):typeof ve.addListener==`function`&&ve.addListener(G)}catch{ve=null}let ye=typeof document<`u`?document.getElementById(`skip-links-nav`):null,K=ye?.querySelector(`.skip-links-nav__title`)??null,be=ye?.querySelector(`.skip-links-nav__list`)??null,xe=null,q=null,Se=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},Ce=e=>{if(!ye)return;let t=e??!ye.classList.contains(`is-open`);ye.classList.toggle(`is-open`,t),t&&ye.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},we=e=>{e.preventDefault(),ye?.classList.remove(`is-open`),Se()};if(be){let e=be.querySelector(`[data-skip-to-3d]`);e?q=e:typeof document<`u`&&(xe=document.createElement(`li`),q=document.createElement(`a`),q.className=`skip-links-nav__link`,q.href=`#cabin-canvas`,q.setAttribute(`data-skip-to-3d`,`true`),q.hidden=m,xe.hidden=m,xe.appendChild(q),be.insertBefore(xe,be.firstChild)),q?.addEventListener(`click`,we)}let Te=e=>{e.key===`Escape`&&(ye?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),Se())},Ee=e=>{if(!ye)return;let t=e.relatedTarget;t&&ye.contains(t)||ye.classList.remove(`is-open`)};ye?.addEventListener(`keydown`,Te),ye?.addEventListener(`focusout`,Ee);let De=null,Oe=null,J=null,Ae=null,je=null,Me=null,Ne=null,Pe=null,Fe=null,Ie=t.getState(),Le=!1,Re=Ie.season,ze=Ie.targetSeasonValue,Be=Ie.timeOfDay,Ve=Ie.viewMode,He=Ie.activeAreaId,Y=Ie.openCardAreaId,Ue=Ie.focusedProp,X=Ie.portalModalProp,We=Ie.inspectingProp,Ge=Ie.cinemaTourActive,Ke=Ie.lang,qe=Ie.qualityMode,Je=Ie.audioEnabled,Ye=Ie.frontDoorOpen,Xe=Ie.patioDoorOpen,Ze=Ie.hearthStage,Qe=Ie.mainLightDimmer,$e=Ie.vinylMood,et=Ie.deskLampOn,tt=Ie.loftBlindsOpen,nt=Ie.bedsideLampOn,Z=Ie.gardenLightsOn,rt=Ie.pillTakenToday,it=Ie.workoutSessionLogged,at=Ie.atriumPendantOn,ot=Ie.espressoBrewing,st=Ie.clockSmoothSweep,ct=Ie.terraceTubOn,lt=Ie.wellnessMirrorMode,ut=Ie.stringLightsOn,dt=Ie.playerPos[0],ft=Ie.playerPos[1],pt=Ie.playerPos[2],mt=Ie.playerYaw,ht=()=>{let e=t.getState(),n=Le&&(Re!==e.season||ze!==e.targetSeasonValue||Be!==e.timeOfDay||Ve!==e.viewMode||He!==e.activeAreaId||Y!==e.openCardAreaId||Ue!==e.focusedProp||X!==e.portalModalProp||We!==e.inspectingProp||Ge!==e.cinemaTourActive||Ke!==e.lang||qe!==e.qualityMode||Je!==e.audioEnabled||Ye!==e.frontDoorOpen||Xe!==e.patioDoorOpen||Ze!==e.hearthStage||Qe!==e.mainLightDimmer||$e!==e.vinylMood||et!==e.deskLampOn||tt!==e.loftBlindsOpen||nt!==e.bedsideLampOn||Z!==e.gardenLightsOn||rt!==e.pillTakenToday||it!==e.workoutSessionLogged||at!==e.atriumPendantOn||ot!==e.espressoBrewing||st!==e.clockSmoothSweep||ct!==e.terraceTubOn||lt!==e.wellnessMirrorMode||ut!==e.stringLightsOn||Math.abs(dt-e.playerPos[0])>1e-4||Math.abs(ft-e.playerPos[1])>1e-4||Math.abs(pt-e.playerPos[2])>1e-4||Math.abs(mt-e.playerYaw)>1e-4);if(Le=!0,Re=e.season,ze=e.targetSeasonValue,Be=e.timeOfDay,Ve=e.viewMode,He=e.activeAreaId,Y=e.openCardAreaId,Ue=e.focusedProp,X=e.portalModalProp,We=e.inspectingProp,Ge=e.cinemaTourActive,Ke=e.lang,qe=e.qualityMode,Je=e.audioEnabled,Ye=e.frontDoorOpen,Xe=e.patioDoorOpen,Ze=e.hearthStage,Qe=e.mainLightDimmer,$e=e.vinylMood,et=e.deskLampOn,tt=e.loftBlindsOpen,nt=e.bedsideLampOn,Z=e.gardenLightsOn,rt=e.pillTakenToday,it=e.workoutSessionLogged,at=e.atriumPendantOn,ot=e.espressoBrewing,st=e.clockSmoothSweep,ct=e.terraceTubOn,lt=e.wellnessMirrorMode,ut=e.stringLightsOn,dt=e.playerPos[0],ft=e.playerPos[1],pt=e.playerPos[2],mt=e.playerYaw,n&&z(),T!==e.qualityMode&&H(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Oe!==e.qualityMode&&(Oe=e.qualityMode,r.dataset.quality=e.qualityMode),J!==e.season&&(J=e.season,r.dataset.season=e.season),Ae!==e.timeOfDay&&(Ae=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;je!==i&&(je=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(Me!==o||Ne!==e.lang)&&(Me=o,Ne=e.lang,o.setAttribute(`aria-label`,ke(`hud.canvasAria`,e.lang))),De!==e.lang){if(De=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,ye){ye.setAttribute(`aria-label`,ke(`skipLinks.ariaLabel`,e.lang)),K&&(K.textContent=ke(`skipLinks.title`,e.lang)),q&&(q.textContent=ke(`skipLinks.skipTo3d`,e.lang));let t=ye.querySelector(`a[href="/support/"]`);t&&(t.textContent=ke(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=Ss();t&&t.setAttribute(`aria-label`,ke(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=ke(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Pe!==e.lang||Fe!==m)){let{fallbackCopy:t}=Ss();t&&(Pe=e.lang,Fe=m,t.textContent=ke(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};ht();let gt=t.subscribe(ht),_t=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(ye?.classList.contains(`is-open`)){ye.classList.remove(`is-open`),Se(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&Se(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):Se()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||Os(n.target))return;let o=Xo[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Zo[(Zo.indexOf(r.viewMode)+1)%Zo.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,pe),typeof window<`u`&&(window.addEventListener(`pagehide`,me),window.addEventListener(`pageshow`,he),window.addEventListener(`resize`,ge,{passive:!0}),window.visualViewport?.addEventListener(`resize`,ge,{passive:!0}),window.addEventListener(`keydown`,_t),window.addEventListener(`pointerdown`,z,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,z,{passive:!0,capture:!0}),window.addEventListener(`wheel`,z,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,z,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,z,{passive:!0,capture:!0}),window.addEventListener(`keydown`,z,{passive:!0,capture:!0}));let vt=e=>{d||(e.canvas!==void 0&&(a=e.canvas,fe(a),_e&&a&&(_e.disconnect(),_e.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),re(),B())},yt=e=>{d||(e&&(l=e),f=!0,p=!1,z(),B(),le())};return o&&(re(),B()),l&&e.autoStart!==!1&&yt(),{attachRenderTargets:vt,start:yt,stop:()=>{f=!1,p=!1,oe()},pause:()=>{p=!0,oe()},resume:()=>{d||(p=!1,z(),ne(is),le())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),ws(e,t)},revealCanvas:()=>{h=!0,z(),Ts(a)},showWebGLFallback:e=>{Es(e,t.getState().lang)},hideWebGLFallback:()=>{Ds(h)},toggleSkipLinks:Ce,updateSize:B,getCurrentDpr:()=>O,getAverageFps:L,getEmaFrameMs:R,getPerfTier:()=>E,setPerfTier:ie,getQualityMode:()=>w,setQualityMode:U,notifyActivity:z,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,oe(),gt(),fe(null),_e?.disconnect(),_e=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,pe),typeof window<`u`&&(window.removeEventListener(`pagehide`,me),window.removeEventListener(`pageshow`,he),window.removeEventListener(`resize`,ge),window.visualViewport?.removeEventListener(`resize`,ge),window.removeEventListener(`keydown`,_t),window.removeEventListener(`pointerdown`,z,!0),window.removeEventListener(`pointermove`,z,!0),window.removeEventListener(`wheel`,z,!0),window.removeEventListener(`touchstart`,z,!0),window.removeEventListener(`touchmove`,z,!0),window.removeEventListener(`keydown`,z,!0)),ve&&=(typeof ve.removeEventListener==`function`?ve.removeEventListener(`change`,G):typeof ve.removeListener==`function`&&ve.removeListener(G),null),ye?.removeEventListener(`keydown`,Te),ye?.removeEventListener(`focusout`,Ee),q?.removeEventListener(`click`,we),xe?.remove())}}}function As(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function js(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function Ms(e){let t=0;return e.traverse(e=>{e.isPointLight&&(t+=1)}),t}function Ns(e,t){return Object.prototype.hasOwnProperty.call(Me,e)?ke(e,t):e}function Ps(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new fe({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=C,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var Fs=!1;async function Is(){if(typeof document>`u`||typeof window>`u`)return null;if(Fs)return window.__cabinApp??null;Fs=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Es(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=J(),n=Ee(),r=Ne(t),i=Er(),o=null,s=null,c=null,l=null,u=null,d=!1,f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),m=NaN,h=0,g=0,v=0,y=0,b=0,x=1,S=!1,C=+(t.getState().viewMode===`cutaway`),w=!1,T=(e,n)=>{if(!c)return;let r=c,i=t.getState().qualityMode;typeof r.setQualityMode==`function`?r.setQualityMode(i,n):typeof r.setPerfTier==`function`?r.setPerfTier(e,n):typeof r.setQuality==`function`&&r.setQuality(n||i===`eco`||e!==`high`,e)},E=e=>{},D=e=>{u?.notifyActivity(),t.setState({audioEnabled:e,vinylPlaying:e}),i.setEnabled(e)},O=e=>{u?.notifyActivity(),o?o.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},ee=e=>{u?.notifyActivity(),t.getState().viewMode===`interior`?(o?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),o?.flyToArea(e,!1))},k=()=>{u?.notifyActivity(),o&&(o.isCinemaTourActive()?o.stopCinemaTour():(t.setState({openCardAreaId:null}),o.startCinemaTour()),i.playSfx(`click`))},A=ks({store:t,canvas:e,autoStart:!1,onFocusArea:ee,onSetViewMode:O,onToggleAudio:D,onEscapeInspect:()=>{u?.notifyActivity();let e=n.getState();e.omikujiModalOpen?n.closeOmikuji():e.passportOpen?n.setPassportOpen(!1):t.getState().inspectingProp?o?.exitPropInspect():o?.isCinemaTourActive()&&o.stopCinemaTour()},onToggleCinemaTour:k,onPerfTierChange:T,onQualityModeChange:e=>{E(e)},shouldStayAwake:()=>{let e=t.getState(),n=o,r=!!n?.isTransitioning?.(),i=typeof n?.isGrounded==`function`&&!n.isGrounded(),a=+(e.timeOfDay===`day`),s=+(e.viewMode===`cutaway`),c=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-a)>.005||Math.abs(C-s)>.005;return!!(e.cinemaTourActive||e.espressoBrewing||r||i||S||w||c)},onContextRestored:()=>{E(A.getQualityMode())}});u=A;let j;try{j=Ps(e)}catch{return r(),n.dispose(),i.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(ke(`fallback.webglUnavailable`,t.getState().lang)),null}f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),j.setPixelRatio(A.getCurrentDpr()),j.setSize(f,p,!1);let M=new a,N=new _(ge.isometric.fov,f/p,.1,150),P=t.getState().qualityMode,te=A.isMobileViewport();A.setPreloaderProgress(.12,ke(`preloader.loadingModel`,t.getState().lang));let F,I=null;try{let e=ht,[t,n]=await Promise.all([e(`/home/`,e=>{A.setPreloaderProgress(.12+As(e)*.68)},{isMobile:te,qualityMode:P}),Ce(`/home/`,{isMobile:te,qualityMode:P}).catch(()=>null)]);F=t,I=n}catch{return r(),n.dispose(),i.dispose(),j.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(ke(`fallback.webglUnavailable`,t.getState().lang)),null}A.setPreloaderProgress(.84,ke(`preloader.compilingShaders`,t.getState().lang));let ne=null,L=null,R=null,z=null,re=null,B=(e=!0)=>{if(d||!l)return``;N.updateMatrixWorld(!0),l.render(0);let n=j.domElement.toDataURL(`image/png`);if(i.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{M.add(F.root),I&&M.add(I.root),s=Qt(M,j,F,{isMobile:te,qualityMode:P,singlePass:P===`eco`}),c=be(F.root,F.lightmapTexture,{isMobile:te,perfTier:A.getPerfTier(),qualityMode:P}),ne=rr({terraceTubWater:F.propAnimNodes.terraceTubWater}),M.add(ne.group),l=vn(j,M,N,{isMobile:te,initialTier:A.getPerfTier(),singlePass:P===`eco`}),P===`eco`&&typeof l.setSinglePass!=`function`&&l.setBypass(!0),T(A.getPerfTier(),te),A.attachRenderTargets({canvas:e,renderer:j,postPipeline:l,lightingRig:s,onResize:(e,t)=>{f=Math.max(1,e),p=Math.max(1,t),N.aspect=f/p,N.updateProjectionMatrix()}}),o=qa(N,e,F,t,{japanWorld:I,onHop:()=>{A.notifyActivity(),i.playSfx(`hop`)}});let r=o;M.add(r.avatarGroup),L=Yo(N,e,F,t,{onEnterArea:e=>{A.notifyActivity(),r.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{A.notifyActivity(),i.setEnabled(e)},onTapFloor:e=>{A.notifyActivity(),r.moveToPoint(e)},onPlaySfx:e=>{i.playSfx(e)},onInspectProp:e=>{A.notifyActivity(),t.setState({openCardAreaId:null}),r.focusProp(e)}},{japanWorld:I,gameStore:n});let a=L,u=(e,a=!0)=>{A.notifyActivity(),n.dismissTitle(),n.setActiveZone(e),a&&t.setState({openCardAreaId:null}),typeof r.flyToJapanZone==`function`?r.flyToJapanZone(e,a):r.flyToArea(`deck`,a),i.playSfx(`click`)};R=Oe(t,e=>{A.notifyActivity(),t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),r.flyToArea(e,!1))},{t:Ns}),z=Ae(t,{onViewModeChange:O,onSelectArea:(e,n)=>{A.notifyActivity(),n?(r.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),r.flyToArea(e,!1))},onExitExterior:()=>{A.notifyActivity(),r.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{A.notifyActivity(),t.setSeason(e)},onSeasonSlider:e=>{A.notifyActivity(),t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{A.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{D(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{A.notifyActivity(),je(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{A.notifyActivity(),a.triggerProp(e)},onSetPropValue:(e,n)=>{A.notifyActivity(),t.setPropValue(e,n),e===`Prop_Vinyl_Player`?i.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?i.playSfx(`mirror_touch`):e===`Prop_Fireplace`?i.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?i.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&i.playSfx(`chime`)},onInspectProp:e=>{A.notifyActivity(),e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),r.focusProp(e)):r.exitPropInspect(),i.playSfx(`click`)},onSetHearthStage:e=>{A.notifyActivity(),t.setHearthStage(e),i.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{A.notifyActivity(),t.setVinylMood(e),t.getState().audioEnabled||D(!0),i.playSfx(`vinyl_drop`)},onToggleCinemaTour:k,onCapturePostcard:()=>{A.notifyActivity(),B(!0)},onVirtualMove:(e,t)=>{w=e!==0||t!==0,A.notifyActivity(),r.setVirtualMove(e,t)},onQualityModeToggle:()=>{A.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;A.setQualityMode(e)},onQualityModeChange:e=>{A.notifyActivity(),A.setQualityMode(e)},onStartGame:()=>{A.notifyActivity(),n.dismissTitle(),t.setState({openCardAreaId:null}),typeof r.startGamePlay==`function`?r.startGamePlay():r.enterCabin(`deck`),i.playSfx(`click`)},onDismissTitleToDiorama:()=>{A.notifyActivity(),n.dismissTitle(),t.getState().viewMode!==`isometric`&&r.exitToExterior(),i.playSfx(`click`)},onFlyToJapanZone:u,onTriggerJapanProp:e=>{A.notifyActivity(),a.triggerJapanProp(e)},onTriggerNearby:()=>{A.notifyActivity(),a.triggerNearby()},onHop:()=>{A.notifyActivity(),r.triggerHop?.()},onPlaySfx:e=>{i.playSfx(e)}},{t:Ns,gameStore:n,getNearbyJapanProp:()=>a.getNearbyJapanProp()}),re=Pe(t,(e,n)=>{A.notifyActivity(),r.flyToArea(e,n),n&&t.setState({openCardAreaId:null})},{gameStore:n,onSelectJapanZone:u})}catch{return r(),re?.dispose(),z?.dispose(),R?.dispose(),L?.dispose(),o?.dispose(),ne?.dispose(),c?.dispose(),s?.dispose(),l?.dispose(),i.dispose(),I&&(M.remove(I.root),I.dispose()),n.dispose(),F.dispose(),j.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),A.showWebGLFallback(ke(`fallback.webglUnavailable`,t.getState().lang)),null}let V=t.getState(),ie=A.isMobileViewport(),H=V.qualityMode===`eco`,U=ie||H||A.getPerfTier()!==`high`,ae=!1,oe=1,se=1,ce=+!!V.stringLightsOn,le=V.loftBlindsOpen,ue=0,de=!1,W=s,fe=c,pe=ne,me=l,he=o,_e=L,ve=R,G=z,ye=re,K={time:0,seasonValue:V.seasonValue,dayFactor:V.dayFactor,fireplaceOn:V.fireplaceOn,hearthIntensity:V.hearthIntensity,mainLightDimmer:V.mainLightDimmer,deskLampOn:V.deskLampOn,bedsideLampOn:V.bedsideLampOn,gardenLightsOn:V.gardenLightsOn,blindsOpen:V.loftBlindsOpen,cutawayFactor:0,isMobile:U,qualityMode:V.qualityMode,singlePass:H,hearthStage:V.hearthStage,atriumPendantOn:V.atriumPendantOn,espressoBrewing:V.espressoBrewing,espressoCupReady:V.espressoCupReady,terraceTubOn:V.terraceTubOn,wellnessMirrorMode:V.wellnessMirrorMode,stringLightsOn:V.stringLightsOn,vinylPlaying:V.vinylPlaying,pillTakenToday:V.pillTakenToday,weatherCode:V.weather.weatherCode,viewMode:V.viewMode,cameraDistance:14,frontDoorOpen:V.frontDoorOpen,patioDoorOpen:V.patioDoorOpen,reducedMotion:V.reducedMotion},xe={time:0,seasonValue:V.seasonValue,dayFactor:V.dayFactor,interiorWarmth:oe,fireplaceGlow:0,gardenGlow:se,blindsOpen:le,windStrength:V.reducedMotion?.18:1,rainIntensity:ue,cutawayFactor:0,stringLightsGlow:ce,qualityMode:V.qualityMode,singleLightBoost:H?.24:0},q={time:0,dt:0,seasonValue:V.seasonValue,dayFactor:V.dayFactor,fireplaceOn:V.fireplaceOn,hearthIntensity:V.hearthIntensity,chimneySmokeIntensity:V.chimneySmokeIntensity,reducedMotion:V.reducedMotion,hearthStage:V.hearthStage,terraceTubOn:V.terraceTubOn,espressoBrewing:V.espressoBrewing,espressoSteamLevel:V.espressoSteamLevel,cutawayFactor:0,isInterior:V.viewMode===`interior`,isMobile:U},Se=n.getState(),we={time:0,dt:0,seasonValue:V.seasonValue,dayFactor:V.dayFactor,lanternsLit:Se.lanternsLit,onsenSteaming:Se.onsenSteaming,matsuriFestival:Se.matsuriFestivalActive,collectedCranes:Se.collectedCranes,playerPos:V.playerPos,viewMode:V.viewMode,isMobile:U,singlePass:H,reducedMotion:V.reducedMotion},Te={enabled:V.audioEnabled,seasonValue:V.seasonValue,fireplaceOn:V.fireplaceOn,hearthIntensity:V.hearthIntensity,isInterior:V.viewMode===`interior`,dayFactor:V.dayFactor,vinylMood:V.vinylMood,espressoBrewing:V.espressoBrewing,terraceTubOn:V.terraceTubOn};E=e=>{if(d)return;let t=A.isMobileViewport(),n=e===`eco`,r=A.getPerfTier();typeof me.setSinglePass==`function`?(me.setSinglePass(n),n||(me.setBypass(!1),me.setPerfTier(r,t),me.resize(f,p))):(me.setBypass(n),n||(me.setPerfTier(r,t),me.resize(f,p))),typeof W.setRenderMode==`function`?W.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}):W.setQuality(t||n||r!==`high`,r),typeof fe.setQualityMode==`function`?fe.setQualityMode(e,t):T(r,t||n);let i=t||n||r!==`high`;K.isMobile=i,K.qualityMode=e,K.singlePass=n,xe.qualityMode=e,q.isMobile=i,we.isMobile=i,we.singlePass=n};let Me=(e,r,i,a)=>{let o=t.getState(),s=A.isMobileViewport(),c=o.qualityMode,l=c===`eco`,u=s||l||A.getPerfTier()!==`high`,d=o.viewMode===`interior`,f=js(o.seasonValue),p=As(o.mainLightDimmer*.72+(o.atriumPendantOn?.16:0)+(o.deskLampOn?.1:0)+(o.bedsideLampOn?.12:0)+(o.wellnessMirrorMode>0?.05:0)),m=As((o.gardenLightsOn?.78:0)+(o.stringLightsOn?.22:0)),h=+!!o.stringLightsOn,g=As(o.loftBlindsOpen),_=f*.45;if(o.vinylMood===`rain`&&(_=Math.max(_,.78)),o.weather.weatherCode>=51&&(_=Math.max(_,.85)),_=As(_),!ae)ae=!0,oe=p,se=m,ce=h,le=g,ue=_;else if(e>0){let t=o.reducedMotion?40:10,n=1-Math.exp(-t*e),r=o.reducedMotion?40:6.4,i=1-Math.exp(-r*e),a=o.reducedMotion?40:4.5,s=1-Math.exp(-a*e);oe+=(p-oe)*n,se+=(m-se)*n,ce+=(h-ce)*n,le+=(g-le)*i,ue+=(_-ue)*s}let v=o.reducedMotion?1:1+.05*Math.sin(r*7.3)+.03*Math.sin(r*13.7+1.1),y=As(o.hearthIntensity)*v;K.time=r,K.seasonValue=o.seasonValue,K.dayFactor=o.dayFactor,K.fireplaceOn=o.fireplaceOn,K.hearthIntensity=o.hearthIntensity,K.mainLightDimmer=o.mainLightDimmer,K.deskLampOn=o.deskLampOn,K.bedsideLampOn=o.bedsideLampOn,K.gardenLightsOn=o.gardenLightsOn,K.blindsOpen=o.loftBlindsOpen,K.cutawayFactor=i,K.isMobile=u,K.qualityMode=c,K.singlePass=l,K.hearthStage=o.hearthStage,K.atriumPendantOn=o.atriumPendantOn,K.espressoBrewing=o.espressoBrewing,K.espressoCupReady=o.espressoCupReady,K.terraceTubOn=o.terraceTubOn,K.wellnessMirrorMode=o.wellnessMirrorMode,K.stringLightsOn=o.stringLightsOn,K.vinylPlaying=o.vinylPlaying,K.pillTakenToday=o.pillTakenToday,K.weatherCode=o.weather.weatherCode,K.viewMode=o.viewMode,K.cameraDistance=a,K.frontDoorOpen=o.frontDoorOpen,K.patioDoorOpen=o.patioDoorOpen,K.reducedMotion=o.reducedMotion,W.update(K);let b=typeof W.getActivePointLightCount==`function`?W.getActivePointLightCount():l?1:3;if(xe.time=r,xe.seasonValue=o.seasonValue,xe.dayFactor=o.dayFactor,xe.interiorWarmth=oe,xe.fireplaceGlow=y,xe.gardenGlow=se,xe.blindsOpen=le,xe.windStrength=o.reducedMotion?.18:1,xe.rainIntensity=ue,xe.cutawayFactor=i,xe.stringLightsGlow=ce,xe.qualityMode=c,xe.singleLightBoost=l||b<=1?.24:0,fe.update(xe),q.time=r,q.dt=e,q.seasonValue=o.seasonValue,q.dayFactor=o.dayFactor,q.fireplaceOn=o.fireplaceOn,q.hearthIntensity=o.hearthIntensity,q.chimneySmokeIntensity=o.chimneySmokeIntensity,q.reducedMotion=o.reducedMotion,q.hearthStage=o.hearthStage,q.terraceTubOn=o.terraceTubOn,q.espressoBrewing=o.espressoBrewing,q.espressoSteamLevel=o.espressoSteamLevel,q.cutawayFactor=i,q.isInterior=d,q.isMobile=u,pe.update(q),I){let t=n.getState();we.time=r,we.dt=e,we.seasonValue=o.seasonValue,we.dayFactor=o.dayFactor,we.lanternsLit=t.lanternsLit,we.onsenSteaming=t.onsenSteaming,we.matsuriFestival=t.matsuriFestivalActive,we.collectedCranes=t.collectedCranes,we.playerPos=o.playerPos,we.viewMode=o.viewMode,we.isMobile=u,we.singlePass=l,we.reducedMotion=o.reducedMotion,I.update(we)}},Fe=(r,a)=>{t.stepSimulation(r);let o=he.update(r),s=o.cutawayFactor,c=!Number.isNaN(m)&&(Math.abs(N.position.x-m)>1e-4||Math.abs(N.position.y-h)>1e-4||Math.abs(N.position.z-g)>1e-4||Math.abs(N.quaternion.x-v)>1e-4||Math.abs(N.quaternion.y-y)>1e-4||Math.abs(N.quaternion.z-b)>1e-4||Math.abs(N.quaternion.w-x)>1e-4);m=N.position.x,h=N.position.y,g=N.position.z,v=N.quaternion.x,y=N.quaternion.y,b=N.quaternion.z,x=N.quaternion.w,S=o.isDragging||c,C=s,_e.update(r,a);let l=t.getState();if(I&&l.viewMode===`interior`){let e=De(l.playerPos[0],l.playerPos[2]);n.getState().activeZoneId!==e&&n.setActiveZone(e)}let u=Math.hypot(N.position.x,N.position.y,N.position.z);F.syncBlindSlats?.(),F.updateLod?.(l.viewMode,u,l.inspectingProp),Me(r,a,s,u),Te.enabled=l.audioEnabled,Te.seasonValue=l.seasonValue,Te.fireplaceOn=l.fireplaceOn,Te.hearthIntensity=l.hearthIntensity,Te.isInterior=l.viewMode===`interior`,Te.dayFactor=l.dayFactor,Te.vinylMood=l.vinylMood,Te.espressoBrewing=l.espressoBrewing,Te.terraceTubOn=l.terraceTubOn,i.update(Te),N.updateMatrixWorld(!0),me.render(r),ve.update(N,f,p),G.update(),ye.update(),de||(de=!0,A.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),A.revealCanvas())},Ie=()=>{d||(d=!0,Fs=!1,A.dispose(),r(),ye.dispose(),G.dispose(),ve.dispose(),_e.dispose(),he.dispose(),pe.dispose(),fe.dispose(),W.dispose(),me.dispose(),i.dispose(),I&&(M.remove(I.root),I.dispose()),n.dispose(),F.dispose(),j.dispose(),window.__cabinApp?.dispose===Ie&&delete window.__cabinApp)};A.setPreloaderProgress(.88,ke(`preloader.compilingShaders`,t.getState().lang)),Me(0,0,0,Math.hypot(N.position.x,N.position.y,N.position.z)),N.updateMatrixWorld(!0);let Le=typeof me.ensureReady==`function`?me.ensureReady():Promise.resolve();if(typeof j.compileAsync==`function`)try{await Promise.all([j.compileAsync(M,N),Le])}catch{j.compile(M,N),await Le}else j.compile(M,N),await Le;if(d||(me.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),d))return null;A.setPreloaderProgress(.96,ke(`preloader.ready`,t.getState().lang));let Re={store:t,gameStore:n,navigation:he,interactions:_e,lightingRig:W,postPipeline:me,seasonMaterials:fe,particles:pe,camera:N,renderer:j,loadedCabin:F,japanWorld:I,scene:M,audio:i,hotspots:ve,hud:G,minimap:ye,lifecycle:A,getPerfTier:()=>A.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{A.notifyActivity(),A.setQualityMode(e)},getCameraPerspective:()=>he.getCameraPerspective(),setCameraPerspective:e=>{A.notifyActivity(),he.setCameraPerspective(e)},getAssetVariant:()=>F.assetVariant??(te?`mobile`:`desktop`),getActivePointLightCount:()=>typeof W.getActivePointLightCount==`function`?W.getActivePointLightCount():Ms(M),isIdleThrottled:()=>A.isIdleThrottled(),getTargetFps:()=>A.getTargetFps(),triggerHop:()=>{A.notifyActivity(),he.triggerHop?.()},triggerNearbyAction:()=>(A.notifyActivity(),_e.triggerNearby()),capturePostcard:B,dispose:Ie};return window.__cabinApp=Re,A.start(Fe),Re}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{Is()},{once:!0}):Is());