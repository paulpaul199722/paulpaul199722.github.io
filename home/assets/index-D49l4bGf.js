const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-0d_RRZkW.js","assets/vendor-postprocessing-CobNXOSt.js","assets/vendor-three-core-WrRhCuzJ.js"])))=>i.map(i=>d[i]);
import{An as e,B as t,Dt as n,Fn as r,Hn as i,Jn as a,Ln as o,Mt as s,Nt as c,R as l,Rn as u,S as d,Tn as f,U as p,Un as m,V as h,W as g,Wn as _,Yn as v,_ as y,bt as b,c as x,d as S,dr as C,dt as w,f as T,ft as E,gt as ee,h as D,ht as O,it as k,jt as A,k as j,kt as te,l as M,lr as ne,m as N,mt as P,o as re,p as F,pt as ie,qn as ae,rt as I,s as oe,ur as L,wn as R,xt as se,z as ce}from"./vendor-three-core-WrRhCuzJ.js";import{a as le,i as z,n as B,o as ue,r as de,t as fe}from"./vendor-three-C9KchIHY.js";import{a as V,c as pe,d as me,i as he,n as H,o as ge,s as _e,t as ve,u as ye}from"./cabin-shaders-Dh63MFZ6.js";import{a as be,f as xe,i as U,l as Se,m as Ce,r as we,y as Te}from"./japan-world-C22aYEAV.js";import{a as Ee,c as W,i as De,n as Oe,o as ke,r as G,s as Ae,t as K}from"./cabin-ui-C9PRiXfM.js";import{t as je}from"./vendor-bvh-BzK-DQsF.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Me=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],Ne=V.props.map(e=>e.nodeName),Pe=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function Fe(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function Ie(e){return Array.isArray(e)?e:[e]}function Le(e,t){return Ie(e.material).some(e=>t(e.name||``))}function q(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||Le(e,e=>e===`Mat_Int_Glass_Carafe`)}function Re(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function ze(e,t){return t||q(e)||Re(e)?!0:Le(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function Be(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||Le(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function Ve(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||Le(e,e=>e===`Mat_Terrace_Tub_Water`)}function He(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function Ue(e,t,n){if(!(e instanceof b)||He(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new se({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var J=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],We=11.2,Y=10.4;function Ge(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof O?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function X(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof O)return r;let i=null;return r.traverse(e=>{!i&&e instanceof O&&(i=e)}),i}function Ke(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=Ie(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function qe(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Je(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof ae&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ye=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),Xe=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Ze=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),Qe=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],$e=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),et=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),tt=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),nt=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),Z=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),Q=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function rt(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function it(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function at(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=Ie(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Ze.has(t)||Qe.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>$e.has(e)))return!1;let t=rt(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(Ye.has(e)||Xe.some(t=>e.startsWith(t)))return!1;let c=rt(e,i);if(a.length>0){if(a.every(e=>nt.has(e))||a.every(e=>tt.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>Z.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>et.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&it(c)||a.every(e=>!Q.has(e))&&c&&c.min.y>=.27&&it(c))return!1}return!0}function ot(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function st(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function ct(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,i=Fe(`models/nordic_cabin_mobile.glb`,e),o=Fe(`models/nordic_cabin.glb`,e),s=Fe(`textures/cabin_lightmap_mobile.webp`,e),c=Fe(`textures/cabin_lightmap.webp`,e),u=Fe(`textures/cabin_lightmap.png`,e),d=0,f=0,p=()=>{t&&t(Math.min(1,Math.max(0,d*.8+f*.2)))};await de.ready;let m=new z;m.setMeshoptDecoder(de);let h=new a,[_,v]=await Promise.all([ot(m,r,i,o,e=>{d=e,p()}),st(h,r,s,c,u,e=>{f=e,p()})]),y=_.gltf,b=_.variant,x=v.texture,S=v.variant;d=1,f=1,p(),x.name=`cabin_lightmap`,x.channel=1,x.colorSpace=``,x.flipY=!1,x.generateMipmaps=!0,x.minFilter=k,x.magFilter=I,x.wrapS=N,x.wrapT=N,x.needsUpdate=!0;let C=y.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let w={};for(let e of Me){let t=C.getObjectByName(e);if(t)w[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new l;t.name=e,C.add(t),w[e]=t}}let T={};for(let e of Ne){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new l;t.name=e,C.add(t),T[e]=t}}let E=Ge(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),ee=Ge(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),D=Ge(T.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),A=Ge(T.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),j=Ge(T.Prop_Wall_Clock,C,`Clock_Hand_Hour`),te=Ge(T.Prop_Wall_Clock,C,`Clock_Hand_Minute`),M=Ge(T.Prop_Wall_Clock,C,`Clock_Hand_Second`),ne=X(T.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),F=X(T.Prop_Study_PC,C,`Emissive_PC_Screen_L`),ie=X(T.Prop_Study_PC,C,`Emissive_PC_Screen_R`),ae=[];(T.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&ae.push(e)}),ae.sort((e,t)=>e.name.localeCompare(t.name));let oe={};for(let e of Pe)oe[e]=[];let L=[],R=new Set,se=[],ce=new Set,le=new Map,B=new Map,ue=new Set,fe=new re,pe=0;for(let e of Me){let t=w[e],n=V.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof O))return;let o=Ve(a),s=Be(a),c=q(a),l=Re(a),u=ze(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=Ue(t,B,ue);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=Ue(a.material,B,ue);e!==a.material&&(a.material=e)}}let d=Ke(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),ce.has(a)||(ce.add(a),se.push(a));else if(d!==null||i){let e=d??`cove`;R.has(a)||(R.add(a),qe(a,e,le),oe[e].push(a),L.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of Ie(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of Ie(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&Ie(a.material).every(e=>e.transparent),i=!r&&at(a,e,t,n.castShadow,fe);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of Ie(a.material))e.forceSinglePass=!0;i&&(pe+=1)}})}let me=B.size;for(let e of ue)e.dispose();ue.clear();let he=!1,H=null,ge=[],_e=new Float32Array,ve=new Float32Array,ye=new P,be=new P,xe=T.Prop_Loft_Blinds??null;if(xe&&ae.length>=4){let e=[];for(let t=0;t<ae.length;t+=1){let n=ae[t],r=null;n instanceof O?r=n:n.traverse(e=>{!r&&e instanceof O&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){H=new g(t.geometry,i,e.length),H.name=`Loft_Blinds_Slats_Instanced`,H.castShadow=!0,H.receiveShadow=!0,H.frustumCulled=!1,xe.add(H);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(pe=Math.max(0,pe-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}pe+=1,ge=e,_e=new Float32Array(e.length),ve=new Float32Array(e.length),_e.fill(NaN),ve.fill(NaN),he=!0}}}let U=()=>{if(!H||!xe||ge.length===0)return;let e=!1;for(let t=0;t<ge.length;t+=1){let n=ge[t].pivot,r=n.rotation.x,i=n.position.y,a=_e[t],o=ve[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<ge.length;e+=1){let{pivot:n,mesh:r}=ge[e];n.parent===xe?(n.updateMatrix(),r===n?ye.copy(n.matrix):r.parent===n?(r.updateMatrix(),ye.multiplyMatrices(n.matrix,r.matrix)):(t||=(xe.updateMatrixWorld(!0),be.copy(xe.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),ye.multiplyMatrices(be,r.matrixWorld))):(t||=(xe.updateMatrixWorld(!0),be.copy(xe.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),ye.multiplyMatrices(be,r.matrixWorld)),H.setMatrixAt(e,ye),_e[e]=n.rotation.x,ve[e]=n.position.y}H.instanceMatrix.needsUpdate=!0};he&&(U(),H?.computeBoundingBox(),H?.computeBoundingSphere());let Se=[],Ce=new Set,we=0;for(let e=0;e<J.length;e+=1){let t=J[e],n=T[t]??C.getObjectByName(t);n&&!Ce.has(n)&&(Ce.add(n),Se.push(n))}let Te=new Set;for(let e=0;e<Se.length;e+=1)Se[e].traverse(e=>{e instanceof O&&e.visible&&!Te.has(e)&&(Te.add(e),we+=1)});let Ee=!1,W=0,De=e=>{if(e===Ee)return;Ee=e;let t=!e;for(let e=0;e<Se.length;e+=1)Se[e].visible=t;W=e?we:0},Oe=(e,t,n)=>e!==`isometric`||n!==null?(De(!1),W):(!Ee&&t>We?De(!0):Ee&&t<Y&&De(!1),W),ke=()=>W;w.Col_Walkable.visible=!1;let G=0;return C.traverse(e=>{e instanceof O&&!e.userData.skipLightmap&&!Ve(e)&&!Be(e)&&e.geometry.hasAttribute(`uv1`)&&(G+=1)}),{gltf:y,root:C,lightmapTexture:x,groups:w,props:T,propAnimNodes:{vinylPlatter:E,vinylTonearm:ee,pillBoxLid:D,weatherAnemometer:A,blindSlats:ae,clockHandHour:j,clockHandMinute:te,clockHandSecond:M,terraceTubWater:ne,pcScreenLeft:F,pcScreenRight:ie},emissives:oe,emissiveMeshes:L,mirrorMeshes:se,uv1MeshCount:G,shadowCasterCount:pe,assetVariant:b,lightmapVariant:S,physicalDowngradedCount:me,blindInstanced:he,updateLod:Oe,getLodCulledCount:ke,syncBlindSlats:U,dispose:()=>{let e=new Set,t=new Set,n=new Set;x.dispose(),n.add(x),H?.dispose(),C.traverse(r=>{if(r instanceof O){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of Ie(r.material))Je(e,t,n)}})}}}var lt=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,ut=`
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
`;function dt(e){return e<0?0:e>1?1:e}function ft(e){let t=dt(e);return t*t*(3-2*t)}function pt(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=ft(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function mt(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function ht(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function gt(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function _t(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new S(e);return n.name=`bollard_pool_radial`,n.colorSpace=r,n.wrapS=N,n.wrapT=N,n.needsUpdate=!0,n}function vt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new S(e);return n.name=`plinth_contact_shadow`,n.colorSpace=r,n.wrapS=N,n.wrapT=N,n.needsUpdate=!0,n}var yt=`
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
`,bt=`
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
`,xt=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function St(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=Tt(n,new L);t.push(e)}else for(let e of H.soffitDownlights)t.push(new L(e.position[0],e.position[1],e.position[2]));let r=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=Tt(t,new L);r.push(e)}else for(let e of xt)r.push(new L(e[0],e[1],e[2]));let i=Math.max(1,t.length+r.length*2),a=new y(1,1,24,1,!0);a.translate(0,-.5,0);let o=new Float32Array(i*2),s=new p(o,2);a.setAttribute(`aConeMeta`,s);let c={uApexColor:{value:new D(`#ffd498`)},uBaseColor:{value:new D(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},l=new u({name:`Mat_Volumetric_Light_Cones`,vertexShader:yt,fragmentShader:bt,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new g(a,l,i);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new n,m=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=0,o[m*2+1]=a,m+=1}for(let e of r)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.95,m+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.82,m+=1;return d.count=m,d.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{a.dispose(),l.dispose()}}}var Ct=`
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
`,wt=`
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
`;function Tt(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function Et(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[Tt(e,new L)];let r=t*t,i=e.matrixWorld,a=new L,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new L(e.cx,e.cy,e.cz))}function Dt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.flames.length>0){let n=Tt(e.emissives.flames[0],new L);n.x+=.14,t.push({pos:n,groupId:0,radius:.95,colorMix:1,weight:.34})}else t.push({pos:new L(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(e.emissives.bollard.length>1)for(let n of e.emissives.bollard){let e=Tt(n,new L);t.push({pos:e,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of H.gardenBollards)t.push({pos:new L(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(e.emissives.stringBulbs.length===1){let n=Et(e.emissives.stringBulbs[0],.14);for(let e of n)t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let n of e.emissives.stringBulbs){let e=Tt(n,new L);t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(e.emissives.sconces.length>=3)for(let n of e.emissives.sconces){let e=Tt(n,new L);t.push({pos:e,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of xt)t.push({pos:new L(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(e.emissives.atriumPendant.length>0){let n=Tt(e.emissives.atriumPendant[0],new L);t.push({pos:n,groupId:4,radius:.78,colorMix:0,weight:.18})}if(e.emissives.deckLantern.length>0){let n=Tt(e.emissives.deckLantern[0],new L);t.push({pos:n,groupId:5,radius:.38,colorMix:.22,weight:.24})}let r=Math.max(1,t.length),i=new A(1,1),a=new Float32Array(r*4),o=new p(a,4);i.setAttribute(`aHaloMeta`,o);let s={uWarmAmber:{value:new D(`#ffbe66`)},uFireAmber:{value:new D(`#ff7a29`)},uGroupDriveA:{value:new C(1,1,1,1)},uGroupDriveB:{value:new ne(1,1)}},c=new u({name:`Mat_SinglePass_Glow_Halos`,vertexShader:Ct,fragmentShader:wt,uniforms:s,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),l=new g(i,c,r);l.name=`SinglePass_Glow_Halos`,l.castShadow=!1,l.receiveShadow=!1,l.frustumCulled=!1,l.renderOrder=4,l.visible=!1;let d=new n;for(let e=0;e<t.length;e+=1){let n=t[e];d.position.copy(n.pos),d.rotation.set(0,0,0),d.scale.set(1,1,1),d.updateMatrix(),l.setMatrixAt(e,d.matrix),a[e*4]=n.groupId,a[e*4+1]=n.radius,a[e*4+2]=n.colorMix,a[e*4+3]=n.weight}return l.count=t.length,l.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:l,uniforms:s,dispose:()=>{i.dispose(),c.dispose()}}}var Ot=384,kt=192,At=512,jt=256,Mt=Ot/At,Nt=.333,Pt=1,Ft=16,It=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Lt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Rt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function zt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Bt(e,t){let n=new S(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=I,n.magFilter=I,n.wrapS=N,n.wrapT=N,n.colorSpace=r,n.needsUpdate=!0,n}function Vt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof se?i.clone():new se;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function Ht(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=Ot,t.height=kt;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=Ot,r.height=kt;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Bt(t,`PC_Dashboard_Left_Live`),s=Bt(r,`PC_Dashboard_Right_Live`),c=Vt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=Vt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(Mt,0,0,Mt,0,0);let i=At,a=jt,o=e.time,s=dt(e.dayFactor),c=dt(e.mainLightDimmer),l=dt(e.hearthIntensity),u=zt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Lt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),Lt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,Lt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(Rt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Lt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:dt((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:dt((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,Lt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Lt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;Lt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Lt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(Mt,0,0,Mt,0,0);let n=At,r=jt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Lt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Lt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Lt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Lt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Lt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=It.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=It[e],r=e===u-1?dt(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(dt(It[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Lt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Lt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Lt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=dt(e.dayFactor),i=E.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>Ft&&y===0))return;let u=e.reducedMotion?Pt:Nt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function Ut(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof se)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new D(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new D(`#463f38`):r===`stringBulbs`?new D(`#2b2724`):r===`wellnessHalo`?new D(`#202328`):r===`tubLed`?new D(`#182126`):r===`stepLed`?new D(`#231d19`):r===`hearth`?e.clone():new D(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new D(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Wt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:dt(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Gt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:dt(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function Kt(e,r,i,a){let o=a?.isMobile??!1,c=a?.qualityMode??(o?`eco`:`ultra`),d=a?.singlePass??c===`eco`,f=new l;f.name=`Cabin_Lighting_Rig`,e.add(f),r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0;let p=new le(r);p.compileEquirectangularShader();let m=new B,h=p.fromScene(m,.04);m.dispose(),p.dispose(),e.environment=h.texture,e.environmentIntensity=.1,e.background=null;let _={uVoidColor:{value:new D(`#040406`)},uMidColor:{value:new D(`#0c0b10`)},uGlowInner:{value:new D(`#6c2f13`)},uGlowOuter:{value:new D(`#291207`)},uFloorBounce:{value:new D(`#261208`)},uGlowCenter:{value:new ne(.14,.8)},uGlowRadii:{value:new ne(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},v=new A(2,2),y=new u({name:`Mat_Backdrop_Void`,vertexShader:lt,fragmentShader:ut,uniforms:_,depthWrite:!1,depthTest:!1,toneMapped:!0}),b=new O(v,y);b.name=`Backdrop_Void`,b.frustumCulled=!1,b.renderOrder=-1e3,b.castShadow=!1,b.receiveShadow=!1,f.add(b);let x=new j(9156338,.88);x.name=`Light_Key_Directional`,x.position.set(-11.5,13.5,9.5),x.target.position.set(0,1.4,0),x.castShadow=!0,x.shadow.mapSize.set(2048,2048),x.shadow.camera.left=-11,x.shadow.camera.right=11,x.shadow.camera.top=11,x.shadow.camera.bottom=-11,x.shadow.camera.near=1,x.shadow.camera.far=42,x.shadow.bias=-35e-5,x.shadow.normalBias=.025,x.shadow.radius=2.4,f.add(x),f.add(x.target);let S=new j(8301298,.94);S.name=`Light_Rim_Directional`,S.position.set(-13.5,9.6,-10.2),S.target.position.set(0,2.2,0),S.castShadow=!1,f.add(S),f.add(S.target);let C=new t(2901099,460038,.11);C.name=`Light_Hemisphere_Fill`,f.add(C);let w=new s(0xff6616,8,9.4,2);w.name=`Light_Interior_Hearth`,w.position.set(-3.22,1.04,.5),w.castShadow=!1,f.add(w);let T=new s(0xff9c42,8.6,14.5,2);T.name=`Light_Interior_LivingStudy`,T.position.set(.55,2.55,.18),T.castShadow=!1;let k=new s(0xffa248,7.8,11.8,2);k.name=`Light_Interior_Loft`,k.position.set(2.15,4.48,-1.25),k.castShadow=!1;let te=_t(),M=new A(1.85,1.85),N=new ee({name:`Mat_Bollard_Light_Pool`,map:te,color:new D(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),P=H.gardenBollards,re=Math.max(1,P.length),F=new g(M,N,re);F.name=`Garden_Bollard_Pools`,F.castShadow=!1,F.receiveShadow=!1,F.frustumCulled=!1,F.renderOrder=2,F.count=P.length;let ie=new n;ie.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<P.length;e+=1){let t=P[e];ie.position.set(t.position[0],t.position[1]+.045,t.position[2]),ie.scale.set(1,1,1),ie.updateMatrix(),F.setMatrixAt(e,ie.matrix)}F.instanceMatrix.needsUpdate=!0,f.add(F);let ae=vt(),I=new A(23.5,22.5),oe=new ee({name:`Mat_Plinth_Contact_Shadow`,map:ae,transparent:!0,opacity:.72,depthWrite:!1}),R=new g(I,oe,1);R.name=`Plinth_Contact_Shadow`,R.castShadow=!1,R.receiveShadow=!1,R.frustumCulled=!1,R.renderOrder=-10,ie.position.set(0,-.955,0),ie.rotation.set(-Math.PI*.5,0,0),ie.scale.set(1,1,1),ie.updateMatrix(),R.setMatrixAt(0,ie.matrix),R.instanceMatrix.needsUpdate=!0,f.add(R);for(let e of i.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof se&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let ce=Ht(i),z=Ut(i),ue=St(i);f.add(ue.mesh);let de=Dt(i);f.add(de.mesh);let fe={spring:{voidColor:new D(`#05060b`),midColor:new D(`#13111c`),glowInner:new D(`#5a2440`),glowOuter:new D(`#220e1e`),floorBounce:new D(`#15101a`)},summer:{voidColor:new D(`#03060c`),midColor:new D(`#0d1626`),glowInner:new D(`#13354f`),glowOuter:new D(`#08182a`),floorBounce:new D(`#0d1421`)},autumn:{voidColor:new D(`#040406`),midColor:new D(`#0c0b10`),glowInner:new D(`#6c2f13`),glowOuter:new D(`#291207`),floorBounce:new D(`#261208`)},winter:{voidColor:new D(`#03060d`),midColor:new D(`#0d1624`),glowInner:new D(`#15365e`),glowOuter:new D(`#0c192c`),floorBounce:new D(`#0e1726`)}},V={spring:{voidColor:new D(`#354f6c`),midColor:new D(`#8ba3b8`),glowInner:new D(`#d4b4a8`),glowOuter:new D(`#6f859c`),floorBounce:new D(`#3b4552`)},summer:{voidColor:new D(`#274d7a`),midColor:new D(`#7da5cc`),glowInner:new D(`#bfd6ea`),glowOuter:new D(`#5a86b3`),floorBounce:new D(`#364556`)},autumn:{voidColor:new D(`#1b2738`),midColor:new D(`#6f5a4c`),glowInner:new D(`#e8a258`),glowOuter:new D(`#5b3c2b`),floorBounce:new D(`#221d1c`)},winter:{voidColor:new D(`#32455c`),midColor:new D(`#869cb3`),glowInner:new D(`#b6cce0`),glowOuter:new D(`#5d748f`),floorBounce:new D(`#374250`)}},pe=new D(`#8fb5ee`),me=new D(`#84b0f2`),he=new D(`#8bb6f2`),ge=new D(`#9ec6fc`),_e=new D(`#fff1e0`),ve=new D(`#fff7ed`),ye=new D(`#ffc482`),be=new D(`#dcebff`),xe=new L(-11.5,13.5,9.5),U=new L(-10.5,14.2,11),Se=new L(-9.6,16.2,11.4),Ce=new L(-13.5,9.8,10.2),we=new L(-11.2,10.4,12.2),Te=new D(`#7eaaf2`),Ee=new D(`#c9dcf2`),W=new D(`#b8d6f7`),De=new D(`#e0bfa0`),Oe=new D(`#cde0f7`),ke=new D(`#2c446b`),G=new D(`#070506`),Ae=new D(`#b7d0ea`),K=new D(`#a8ccf0`),je=new D(`#d6b99c`),Me=new D(`#c4d8ed`),Ne=new D(`#362d26`),Pe=new D(`#ff4d12`),Fe=new D(`#ff6616`),Ie=new D(`#ff9836`),Le=new D(`#ffae52`),q=new D(`#4be8dc`),Re=new D(`#84df8e`),ze=new D(`#ffce92`),Be=new D(`#e6f2ff`),Ve=new D(`#34ebdc`),He=new D(`#5be89d`),Ue=new D,J=new D,We=new D,Y=new D,Ge=new L,X={spring:0,summer:0,autumn:1,winter:0},Ke=o,qe=c,Je=d,Ye=o?`balanced`:`high`,Xe=1,Ze=!1,Qe=0,$e=1,et=1,tt=1,nt=1,Z=1,Q=1,rt=1,it=0,at=2,ot=0,st=r.shadowMap.enabled,ct=r.domElement.width,ft=r.domElement.height,yt=new L(NaN,NaN,NaN),bt=NaN,xt=NaN,Ct=NaN,wt=NaN,Tt,Et,Ot=i.props.Prop_Front_Door??null,kt=i.props.Prop_Patio_Door??null,At=i.groups.Roof_Detachable??null,jt=i.propAnimNodes.blindSlats[0]??null,Mt=Ot?Ot.rotation.y:0,Nt=kt?kt.position.x:0,Pt=At?At.position.y:0,Ft=!At||At.visible,It=jt?jt.rotation.x:0,Lt=!1,Rt=null,zt=e=>{Lt=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Rt=window.matchMedia(`(prefers-reduced-motion: reduce)`),Lt=Rt.matches,Rt.addEventListener?.(`change`,zt)}catch{Rt=null}let Bt=()=>{at=Math.max(at,1),r.shadowMap.enabled&&(r.shadowMap.needsUpdate=!0)},Vt=()=>{qe===`ultra`?(T.parent!==f&&f.add(T),k.parent!==f&&f.add(k),w.distance=9.4,Xe=3):(T.parent===f&&f.remove(T),k.parent===f&&f.remove(k),w.distance=13.5,Xe=1)},Kt=()=>{let e=Object.keys(z);for(let t=0;t<e.length;t+=1){let n=e[t],r=Je?!0:n===`pcScreen`,i=z[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}N.toneMapped!==Je&&(N.toneMapped=Je,N.needsUpdate=!0)},$=e=>{let t=Math.max(0,e);return Je?t*2.8/(t+2.2):t},qt=()=>{let e=Ke||qe===`eco`||Ye===`low`,t=e?1024:2048;(x.shadow.mapSize.x!==t||x.shadow.mapSize.y!==t)&&(x.shadow.mapSize.set(t,t),x.shadow.map&&(x.shadow.map.dispose(),x.shadow.map=null),x.shadow.needsUpdate=!0),x.shadow.radius=e?1.8:2.4,at=Math.max(at,2),r.shadowMap.enabled&&(r.shadowMap.needsUpdate=!0)};Vt(),Kt(),qt(),de.mesh.visible=Je;let Jt=e=>{let t=e.qualityMode!==qe,n=e.singlePass!==Je,r=e.isMobile!==Ke||t;qe=e.qualityMode,Ke=e.isMobile,Je=e.singlePass,t&&Vt(),n&&(Kt(),de.mesh.visible=Je),r&&qt()},Yt=()=>Xe,Xt=(e,t)=>{let n=t??Ye;Ze&&e===Ke&&n===Ye||(Ke=e,Ye=n,qt())};return{group:f,keyLight:x,rimLight:S,hemiLight:C,backdropMesh:b,update:t=>{let n=dt(t.dayFactor),a=dt(t.mainLightDimmer),o=dt(t.hearthIntensity),s=dt(t.blindsOpen),c=dt(t.cutawayFactor),l=t.time,u=t.reducedMotion??Lt,d=t.atriumPendantOn!==!1,f=t.terraceTubOn!==!1,p=t.stringLightsOn!==!1,m=t.wellnessMirrorMode??1,h=m===0?0:1,g=+(m===2),v=0;if(!Ze)(t.qualityMode!==void 0||t.singlePass!==void 0)&&Jt({qualityMode:t.qualityMode??qe,isMobile:t.isMobile,singlePass:t.singlePass??Je}),Xt(t.isMobile,t.perfTier),$e=+!!t.deskLampOn,et=+!!t.bedsideLampOn,tt=+!!t.gardenLightsOn,nt=+!!d,Z=+!!f,Q=+!!p,rt=h,it=g,Qe=l,Ze=!0;else{t.qualityMode!==void 0&&t.qualityMode!==qe||t.singlePass!==void 0&&t.singlePass!==Je?Jt({qualityMode:t.qualityMode??qe,isMobile:t.isMobile,singlePass:t.singlePass??Je}):(t.isMobile!==Ke||t.perfTier!==void 0&&t.perfTier!==Ye)&&Xt(t.isMobile,t.perfTier),v=Math.min(.1,Math.max(0,l-Qe)),Qe=l;let e=1-Math.exp(-10*v);$e+=(+!!t.deskLampOn-$e)*e,et+=(+!!t.bedsideLampOn-et)*e,tt+=(+!!t.gardenLightsOn-tt)*e,nt+=(+!!d-nt)*e,Z+=(+!!f-Z)*e,Q+=(+!!p-Q)*e,rt+=(h-rt)*e,it+=(g-it)*e}let y=pt(t.seasonValue,X);mt(Ue,fe.spring.voidColor,fe.summer.voidColor,fe.autumn.voidColor,fe.winter.voidColor,y),mt(J,V.spring.voidColor,V.summer.voidColor,V.autumn.voidColor,V.winter.voidColor,y),_.uVoidColor.value.copy(Ue).lerp(J,n),mt(Ue,fe.spring.midColor,fe.summer.midColor,fe.autumn.midColor,fe.winter.midColor,y),mt(J,V.spring.midColor,V.summer.midColor,V.autumn.midColor,V.winter.midColor,y),_.uMidColor.value.copy(Ue).lerp(J,n),mt(Ue,fe.spring.glowInner,fe.summer.glowInner,fe.autumn.glowInner,fe.winter.glowInner,y),mt(J,V.spring.glowInner,V.summer.glowInner,V.autumn.glowInner,V.winter.glowInner,y),_.uGlowInner.value.copy(Ue).lerp(J,n),mt(Ue,fe.spring.glowOuter,fe.summer.glowOuter,fe.autumn.glowOuter,fe.winter.glowOuter,y),mt(J,V.spring.glowOuter,V.summer.glowOuter,V.autumn.glowOuter,V.winter.glowOuter,y),_.uGlowOuter.value.copy(Ue).lerp(J,n),mt(Ue,fe.spring.floorBounce,fe.summer.floorBounce,fe.autumn.floorBounce,fe.winter.floorBounce,y),mt(J,V.spring.floorBounce,V.summer.floorBounce,V.autumn.floorBounce,V.winter.floorBounce,y),_.uFloorBounce.value.copy(Ue).lerp(J,n),_.uDayFactor.value=n;let b=ht(.92,.86,1.12,.9,y);_.uGlowStrength.value=E.lerp(b,.72,n);let ee=y.winter*n*.04;e.environmentIntensity=E.lerp(.1,.46,n)+ee+c*.03,mt(Ue,pe,me,he,ge,y),mt(J,_e,ve,ye,be,y),x.color.copy(Ue).lerp(J,n),gt(Ge,U,Se,Ce,we,y),x.position.copy(xe).lerp(Ge,n);let D=ht(.86,.82,.88,1.14,y),O=ht(2.85,2.95,3.1,2.75,y);x.intensity=E.lerp(D,O,n);let A=r.domElement.width,j=r.domElement.height;(A!==ct||j!==ft)&&(ct=A,ft=j,at=Math.max(at,2));let te=r.shadowMap.enabled,M=te&&!st;if(st=te,te){r.shadowMap.autoUpdate&&(r.shadowMap.autoUpdate=!1);let e=Ot?Ot.rotation.y:0,a=kt?kt.position.x:0,o=At?At.position.y:0,l=!At||At.visible,d=jt?jt.rotation.x:0;Math.abs(d-It)>1e-4&&i.syncBlindSlats();let f=at>0||M||x.shadow.map===null||Number.isNaN(yt.x)||x.position.distanceToSquared(yt)>1e-8||Math.abs(t.seasonValue-bt)>1e-4||Math.abs(n-xt)>1e-4||Math.abs(c-Ct)>1e-4||Math.abs(s-wt)>1e-4||t.frontDoorOpen!==void 0&&t.frontDoorOpen!==Tt||t.patioDoorOpen!==void 0&&t.patioDoorOpen!==Et||Math.abs(e-Mt)>1e-4||Math.abs(a-Nt)>1e-4||Math.abs(o-Pt)>1e-4||l!==Ft||Math.abs(d-It)>1e-4;!f&&!u&&(ot+=v,ot>=(n>.08?Ye===`low`?.2:Ke?.14:.1:Ye===`low`?.5:Ke?.4:.25)&&(f=!0)),f&&(r.shadowMap.needsUpdate=!0,ot=0,at>0&&--at,yt.copy(x.position),bt=t.seasonValue,xt=n,Ct=c,wt=s,t.frontDoorOpen!==void 0&&(Tt=t.frontDoorOpen),t.patioDoorOpen!==void 0&&(Et=t.patioDoorOpen),Mt=e,Nt=a,Pt=o,Ft=l,It=d)}mt(We,Ee,W,De,Oe,y),S.color.copy(Te).lerp(We,n),S.intensity=E.lerp(.94,.84,n),mt(Y,Ae,K,je,Me,y),C.color.copy(ke).lerp(Y,n),C.groundColor.copy(G).lerp(Ne,n),C.intensity=E.lerp(.11,.44,n);let ne=1-.58*n,re=o>.005?o**.78:0,ae=o>.01?o**1.55:0,I=.55+.45*ae,L=1+I*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),R=dt((L-.82)/.38),se=.38*re+.62*o;if(Xe===1){let e=(a*2.2+nt*.45+$e*.35+et*.35)*ne*(1+c*.22);w.intensity=se*8.8*L*(1-.42*n)+e;let t=dt(se*1.15);Ue.copy(Pe).lerp(Fe,ae),J.copy(Ue).lerp(Ie,R*(.35+.65*ae)),w.color.setHex(0xffa048).lerp(J,t),w.position.set(E.lerp(-.4,-2.75,t)+.04*I*t*Math.sin(l*9.1),E.lerp(2.15,1.18,t)+.03*I*t*Math.sin(l*11.4+.7),E.lerp(.32,.5,t)+.03*I*t*Math.cos(l*8.3))}else{w.intensity=se*8*L*(1-.45*n),Ue.copy(Pe).lerp(Fe,ae),w.color.copy(Ue).lerp(Ie,R*(.35+.65*ae)),w.position.set(-3.22+.04*I*Math.sin(l*9.1),1.04+.03*I*Math.sin(l*11.4+.7),.5+.03*I*Math.cos(l*8.3)),T.intensity=(a*7.8+nt*1.2+se*1.15+$e*1.15+Q*.45)*ne*(1+c*.28);let e=a*.42+et*.58,t=1+(1-s)*.12;k.intensity=(e*7.8+Z*.65)*ne*t*(1+c*.28)}let le=1-.82*n,B=tt*.58*le;if(N.opacity=B,F.visible=B>.008&&P.length>0,F.visible){let e=.86+.14*tt;ie.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<P.length;t+=1){let n=P[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));ie.position.set(n.position[0],n.position[1]+.045,n.position[2]),ie.scale.set(r,r,1),ie.updateMatrix(),F.setMatrixAt(t,ie.matrix)}F.instanceMatrix.needsUpdate=!0}oe.opacity=E.lerp(.68,.84,n);let H=E.lerp(1,.36,n),lt=E.lerp(1,.42,n),ut=E.lerp(1,.62,n),_t=E.lerp(1,.58,n),vt=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),St=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),Dt=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);Wt(z.hearth,$(re*3.55*vt*ut));let Rt=o>.01;for(let e=0;e<i.emissives.flames.length;e+=1)i.emissives.flames[e].visible=Rt;Wt(z.flames,$(ae*4.15*St*ut),ae);let zt=1-.58*c;Wt(z.soffit,$(a*3.45*H*zt),a),Wt(z.stepLed,$(a*2.85*H),a),Wt(z.cove,$(a*2.85*H),a),Wt(z.dimmerHalo,$((.32+.68*a)*2.35*_t),.32+.68*a),Wt(z.floorLamp,$(a*2.95*lt),a);let Bt=Math.max(tt*.9,a*.65);Wt(z.deckLantern,$(Bt*2.65*Dt*H),Bt),Wt(z.bollard,$(tt*4.9*H),tt),Wt(z.deskLamp,$($e*3.15*lt),$e),Wt(z.bedsideLamp,$(et*2.95*lt),et);let Vt=1.85*(.45+.55*a)*E.lerp(1,.58,n);Wt(z.atriumPendant,$(E.lerp(.04,Vt,nt)),nt);let Ht=E.lerp(1,.72,n);if(t.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);Ue.copy(Le).lerp(q,e);let t=(1.92+.56*e)*Ht;Gt(z.espressoLed,Ue,$(t),1)}else t.espressoCupReady?Gt(z.espressoLed,Re,$(1.6*Ht),1):Gt(z.espressoLed,Le,$(.9*Ht),.85);Wt(z.tubLed,$(E.lerp(2.3,.9,n)*Z),Z),J.copy(ze).lerp(Be,it);let Ut=E.lerp(2.35,2.55,it),Kt=E.lerp(1.55,1.75,it);Gt(z.wellnessHalo,J,$(E.lerp(Ut,Kt,n)*rt),rt);let qt=E.lerp(3,1.15,n);Wt(z.stringBulbs,$(E.lerp(.02,qt,Q)),Q);let Yt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);Wt(z.mantelCandles,$(Yt*E.lerp(1,.52,n)),1),Wt(z.sconces,$(E.lerp(2.4,.5,n)*tt),tt),ce.update(t,v,y);let Zt=t.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);We.copy(t.pillTakenToday?He:Ve),Gt(z.pillLed,We,$((t.pillTakenToday?1.85:2.25)*Zt*_t));let Qt=1+.1*Math.sin(l*2.2+1);Wt(z.weatherRing,$(2.45*Qt*_t));let $t=t.vinylPlaying===!1?.45:1,en=1+.06*Math.sin(l*2.6+.4);Wt(z.vinylLed,$(2.3*$t*en*_t));let tn=(1-n)*(1-c),nn=(.25+.75*a)*dt(a/.05),rn=Math.min(.05,.044*tn*nn),an=Math.min(.06,.052*tn*(.25+.75*a)*tt);if(ue.uniforms.uSoffitAlpha.value=rn,ue.uniforms.uSconceAlpha.value=an,ue.mesh.visible=rn>.002||an>.002,Je){let e=1-.76*n,t=ae*St*(1-.56*n),r=tt*e,i=Q*e,o=tt*e*(.35+.65*a),s=nt*(.45+.55*a)*(1-.62*n),c=Bt*Dt*e;de.uniforms.uGroupDriveA.value.set(t,r,i,o),de.uniforms.uGroupDriveB.value.set(s,c),de.mesh.visible=t>.01||r>.01||i>.01||o>.01||s>.01||c>.01}else de.mesh.visible&&(de.mesh.visible=!1)},setQuality:Xt,setPerfTier:e=>{Ze&&e===Ye||(Ye=e,qt())},setRenderMode:Jt,getActivePointLightCount:Yt,requestShadowUpdate:Bt,dispose:()=>{Rt?.removeEventListener?.(`change`,zt),Rt=null,e.remove(f),e.environment===h.texture&&(e.environment=null),h.dispose(),de.dispose(),ue.dispose(),ce.dispose(),v.dispose(),y.dispose(),F.dispose(),M.dispose(),N.dispose(),te.dispose(),R.dispose(),I.dispose(),oe.dispose(),ae.dispose(),x.shadow.map&&(x.shadow.map.dispose(),x.shadow.map=null)}}}var $=`modulepreload`,qt=function(e){return`/home/`+e},Jt={},Yt={},Xt=function(e){return e.pathname.endsWith(`.css`)},Zt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Qt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=qt(t,n);let r=s(t),i=Xt(r);return Zt(Jt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Yt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:$,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Yt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Yt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},$t=null,en=null;function tn(){return $t?Promise.resolve($t):(en||=Qt(()=>import(`./postprocessingVendor-0d_RRZkW.js`).then(e=>($t=e,e)),__vite__mapDeps([0,1,2])),en)}var nn=1.08,rn=.78,an=1.05,on=.26,sn=.62,cn=.3,ln=.48;function un(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function dn(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,u=r?.exposure??nn,d=r?.bloomIntensity??rn,f=r?.bloomThreshold??an,p=r?.bloomSmoothing??on,m=r?.bloomRadius??sn,h=r?.vignetteOffset??cn,g=r?.vignetteDarkness??ln,_=0,v=0,y=new ne,b=$t,x=null,S=null,C=null,w=null,T=null,E=null,ee=null,D=null,O=null,k=!1,A=null,j=()=>{e.toneMapping=s||c||x===null?6:0,e.toneMappingExposure=u},te=()=>!x||!b?null:O||(ee=new b.ToneMappingEffect({mode:b.ToneMappingMode.AGX}),D=new b.VignetteEffect({offset:h,darkness:g}),O=new b.EffectPass(n,ee,D),O.renderToScreen=!0,O.enabled=!1,x.addPass(O),O),M=()=>{if(!x||!C||!E)return;let e=un(o,a,i);if(x.multisampling!==e.multisampling&&(x.multisampling=e.multisampling),k=e.bloomEnabled,e.bloomEnabled)C.mipmapBlurPass.levels!==e.bloomLevels&&(C.mipmapBlurPass.levels=e.bloomLevels),Math.abs(C.resolution.scale-e.bloomResolutionScale)>.001&&(C.resolution.scale=e.bloomResolutionScale),Math.abs(C.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(C.luminancePass.resolution.scale=e.luminanceResolutionScale),E.enabled=!0,O&&(O.enabled=!1);else{let e=te();E.enabled=!1,e&&(e.enabled=!0)}},N=r=>{if(l||x)return;b=r;let s=un(o,a,i);x=new r.EffectComposer(e,{frameBufferType:ce,multisampling:s.multisampling}),x.autoRenderToScreen=!1,S=new r.RenderPass(t,n),S.renderToScreen=!1,C=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:f,luminanceSmoothing:p,intensity:d,radius:m,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),C.luminancePass.resolution.scale=s.luminanceResolutionScale,w=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),T=new r.VignetteEffect({offset:h,darkness:g}),E=new r.EffectPass(n,C,w,T),E.renderToScreen=!0,x.addPass(S),x.addPass(E),M(),_>0&&v>0?x.setSize(_,v,!1):(e.getSize(y),y.x>0&&y.y>0&&x.setSize(Math.floor(y.x),Math.floor(y.y),!1)),j()},P=()=>l||s||c?Promise.resolve():x?(M(),j(),Promise.resolve()):$t?(N($t),Promise.resolve()):(A||=tn().then(e=>{A=null,l||s||c?j():N(e)}).catch(e=>{A=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),j()}),A);j(),s||P();let re=()=>l||s||c?Promise.resolve():P(),F=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,x&&M()};return{get composer(){return x},get bloomEffect(){return C},get toneMappingEffect(){return w},get vignetteEffect(){return T},ensureReady:re,render:r=>{l||(s||c||!x?e.render(t,n):x.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));_=n,v=r,x&&x.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(u=t.exposure,e.toneMappingExposure=u),t.bloomIntensity!==void 0&&(d=t.bloomIntensity,C&&(C.intensity=d)),t.bloomThreshold!==void 0&&(f=t.bloomThreshold,C&&(C.luminanceMaterial.threshold=f)),t.bloomSmoothing!==void 0&&(p=t.bloomSmoothing,C&&(C.luminanceMaterial.smoothing=p)),t.bloomRadius!==void 0&&(m=t.bloomRadius,C&&(C.mipmapBlurPass.radius=m)),t.vignetteOffset!==void 0&&(h=t.vignetteOffset,T&&(T.offset=h),D&&(D.offset=h)),t.vignetteDarkness!==void 0&&(g=t.vignetteDarkness,T&&(T.darkness=g),D&&(D.darkness=g))},setQuality:F,setPerfTier:F,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!x||!k||!C?0:C.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&x!==null&&k,setSinglePass:e=>{l||(s=e,!s&&!c&&P(),j())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&P(),j())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,C?.dispose(),w?.dispose(),T?.dispose(),E?.dispose(),ee?.dispose(),D?.dispose(),O?.dispose(),S?.dispose(),x?.dispose(),C=null,w=null,T=null,E=null,ee=null,D=null,O=null,S=null,x=null)}}}var fn=240,pn=90,mn=210,hn=650,gn=14,_n=40,vn=24,yn=52,bn=28,xn=14,Sn=90,Cn=new L(-9,0,-8.5),wn=new L(18,11,17),Tn=.14;function En(){let e=H.floors.groundCabin.box,t=he.living.box3,n=H.floors.loftMezzanine.footprint,r=H.floors.upperRoofTerrace.box,i=H.chimney.flueBox,a=H.roof.slopePlane,o=H.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??H.loftFloorY+.08;return{uRoofParams:{value:new C(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new L(e.min[0]-Tn,-.25,e.min[2]-Tn)},uExclGroundMax:{value:new L(e.max[0]+Tn,o+.04,e.max[2]+Tn)},uExclAtriumMin:{value:new L(t.min[0]-Tn,H.groundCeilingY,r.max[2]-Tn)},uExclAtriumMaxXZ:{value:new ne(t.max[0]+Tn,t.max[2]+Tn)},uExclLoftMin:{value:new L(n.min[0]-Tn,n.min[1],n.min[2]-Tn)},uExclLoftMaxXZ:{value:new ne(n.max[0]+Tn,n.max[2]+Tn)},uExclFlueMin:{value:new L(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new L(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var Dn=`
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
`,On=`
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
`,kn=`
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
`;function An(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function jn(e){return e<0?0:e>1?1:e}function Mn(e,t,n){let r=jn((n-e)/(t-e));return r*r*(3-2*r)}function Nn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=jn((a-n)/(r-n));return 1-o*o*(3-2*o)}function Pn(e,t,n,r){let a=new i(t.clone(),n);e.boundingSphere=a,e.boundingBox=new re(new L(t.x-n,t.y-n,t.z-n),new L(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=a.clone(),r.boundingBox=e.boundingBox.clone())}function Fn(e,t){let n=new P;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function In(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new M;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function Ln(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new M;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function Rn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new M;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function zn(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new M;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Bn(e){let t=An(104729),n=In(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=H.trees.filter(e=>e.species!==`pine`);for(let e=0;e<fn;e++){let n,s,c;if(e<Math.floor(fn*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(i,4)),n.setAttribute(`aDrift`,new p(a,4));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${Dn}
      ${On}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),c=new g(n,s,fn);return c.name=`Particles_Spring_Petals`,c.renderOrder=10,Fn(c,fn),Pn(n,new L(0,5.2,0),17.5,c),{mesh:c,geometry:n,material:s}}function Vn(e){let t=An(229937),n=new M,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=H.trees,s=H.shrubs;for(let e=0;e<pn;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aOrbit`,new x(i,4)),n.setAttribute(`aPulse`,new x(a,4)),Pn(n,new L(0,2.2,0),14);let l=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${Dn}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),d=new c(n,l);return d.name=`Particles_Summer_Fireflies`,d.renderOrder=14,{points:d,geometry:n,material:l}}function Hn(e){let t=An(389117),n=Ln(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),s=[new D(`#d86c1c`),new D(`#b12418`),new D(`#e6a227`),new D(`#943916`),new D(`#d64718`)],c=new D,l=H.trees.filter(e=>e.species!==`pine`);for(let e=0;e<mn;e++){let n,u,d;if(e<Math.floor(mn*.36)&&l.length>0){let r=l[e%l.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,d=r.position[2]+Math.sin(i)*a,u=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,d=-7.9+t()*15.8,u=t()*10.4;r[e*3]=n,r[e*3+1]=u,r[e*3+2]=d,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=s[Math.floor(t()*s.length)],p=s[Math.floor(t()*s.length)];c.copy(f).lerp(p,t()*.45),o[e*3]=c.r,o[e*3+1]=c.g,o[e*3+2]=c.b}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(i,4)),n.setAttribute(`aDrift`,new p(a,4)),n.setAttribute(`aColor`,new p(o,3));let d=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${Dn}
      ${On}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),f=new g(n,d,mn);return f.name=`Particles_Autumn_Leaves`,f.renderOrder=11,Fn(f,mn),Pn(n,new L(0,5.2,0),17.5,f),{mesh:f,geometry:n,material:d}}function Un(e){let t=An(541063),n=new M,r=new Float32Array(hn*3),i=new Float32Array(hn*4);for(let e=0;e<hn;e++)r[e*3]=Cn.x+t()*wn.x,r[e*3+1]=Cn.y+t()*wn.y,r[e*3+2]=Cn.z+t()*wn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aSnow`,new x(i,4)),Pn(n,new L(0,5.5,0),18);let a=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:Cn},uVolSize:{value:wn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${Dn}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new c(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function Wn(e){let t=An(777313),n=H.chimney.fireboxBox,r=_e.Prop_Fireplace.animation.pivot,i=new L(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),a=new l;a.name=`Particles_Fireplace_Group`,a.position.copy(i);let o=Rn(),s=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),m=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<gn;e++){let n=m[e];s[e*3]=n[0],s[e*3+1]=n[1],s[e*3+2]=n[2],d[e*4]=n[3],d[e*4+1]=n[4],d[e*4+2]=n[5]*Math.PI/180,d[e*4+3]=t()*Math.PI*2,f[e*3]=-.022-t()*.022,f[e*3+1]=(t()-.5)*.035,f[e*3+2]=4.6+t()*2.8}o.setAttribute(`aFlameOffset`,new p(s,3)),o.setAttribute(`aFlameSpec`,new p(d,4)),o.setAttribute(`aFlameCurve`,new p(f,3));let h=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${kn}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),_=new g(o,h,gn);_.name=`Particles_Fireplace_Flames`,_.renderOrder=15,Fn(_,gn),Pn(o,new L(0,.28,0),2.2,_),a.add(_);let v=new M,y=new Float32Array(120),b=new Float32Array(160),S=new Float32Array(120);for(let e=0;e<_n;e++)y[e*3]=(t()-.5)*.22,y[e*3+1]=t()*.04,y[e*3+2]=(t()-.5)*.36,b[e*4]=t(),b[e*4+1]=.42+t()*.52,b[e*4+2]=.025+t()*.055,b[e*4+3]=3.2+t()*4.2,S[e*3]=3.5+t()*4.5,S[e*3+1]=-.04-t()*.05,S[e*3+2]=(t()-.5)*.08;v.setAttribute(`position`,new x(y,3)),v.setAttribute(`aSpark`,new x(b,4)),v.setAttribute(`aSparkDir`,new x(S,3)),Pn(v,new L(0,.3,0),2.2);let C=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),w=new c(v,C);w.name=`Particles_Fireplace_Sparks`,w.renderOrder=16,a.add(w);let T=new M,E=new Float32Array(72),ee=new Float32Array(96);for(let e=0;e<vn;e++){let n=e/vn*Math.PI*2+t()*.4,r=Math.sqrt(t());E[e*3]=Math.cos(n)*r*.13,E[e*3+1]=-.015+t()*.068,E[e*3+2]=Math.sin(n)*r*.21,ee[e*4]=t()*Math.PI*2,ee[e*4+1]=1.4+t()*2,ee[e*4+2]=6+t()*6.5,ee[e*4+3]=t()}T.setAttribute(`position`,new x(E,3)),T.setAttribute(`aCoal`,new x(ee,4)),Pn(T,new L(0,.04,0),1.8);let D=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),O=new c(T,D);return O.name=`Particles_Fireplace_Embers`,O.renderOrder=14,a.add(O),{group:a,flameMesh:_,sparkPoints:w,coalPoints:O,geometries:[o,v,T],materials:[h,C,D]}}function Gn(e){let t=An(918273),n=H.chimney.smokeOrigin,r=new h(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<yn;e++){let n=(e+t()*.85)/yn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new p(i,4)),r.setAttribute(`aNozzle`,new p(a,3));let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new g(r,o,yn);return s.name=`Particles_Chimney_Smoke`,s.position.set(n[0],n[1],n[2]),s.renderOrder=13,Fn(s,yn),Pn(r,new L(.9,2.8,-.5),9.5,s),{mesh:s,geometry:r,material:o}}function Kn(e){return{material:new u({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function qn(e){let t=An(613921),n=_e.Prop_Terrace_Tub.animation.pivot,r=new L(n[0],3.84,n[2]),i=new h(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<bn;e++){let n=(e+t()*.82)/bn;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/bn*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new p(a,4)),i.setAttribute(`aRing`,new p(o,4));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${kn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),c=new g(i,s,bn);return c.name=`Particles_Tub_Steam`,c.position.copy(r),c.renderOrder=13,Fn(c,bn),Pn(i,new L(.05,.45,0),1.8,c),{mesh:c,geometry:i,material:s}}function Jn(e){let t=An(824519),n=new L(-1.62,1.15,-2.62),r=zn(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<xn;e++){let n=(e+t()*.78)/xn;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/xn*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new p(i,4)),r.setAttribute(`aCurl`,new p(a,4));let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${kn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),s=new g(r,o,xn);return s.name=`Particles_Espresso_Steam`,s.position.copy(n),s.renderOrder=14,Fn(s,xn),Pn(r,new L(0,.22,0),.75,s),{mesh:s,geometry:r,material:o}}function Yn(e){let t=An(947381),n=new M,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<Sn;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aDrift`,new x(i,4)),n.setAttribute(`aMote`,new x(a,4)),Pn(n,new L(0,2.8,-.5),7.5);let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new c(n,o);return s.name=`Particles_Interior_Dust`,s.renderOrder=9,{points:s,geometry:n,material:o}}function Xn(e){let t=new l;t.name=`Season_Particles_Root`;let n=En(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=Bn(r),a=Vn(r),o=Hn(r),s=Un(r),c=Wn(r),u=Gn(r),d=Kn(r),f=qn(r),p=Jn(r),m=Yn(r);t.add(i.mesh,a.points,o.mesh,s.points,c.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,l=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=jn(e.hearthIntensity),_=d?g>.001?g:h:0,ee=e.terraceTubOn===!1?0:1,D=jn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),O=Mn(.2,.72,jn(e.cutawayFactor??0)),k=Math.max(+!!e.isInterior,O),A=!!e.isMobile,j=(.18+.82*k)*(A?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=l,C=_,w=ee,T=D,E=j;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(l-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(ee-w)*t,ee===0&&w<.002&&(w=0);let i=D>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(D-T)*a,D===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(j-E)*o}else x=n,S=l,C=_,w=ee,T=D,E=j}let te=Nn(e.seasonValue,0),M=Nn(e.seasonValue,1),ne=Nn(e.seasonValue,2),N=Nn(e.seasonValue,3),P=jn(e.chimneySmokeIntensity),re=1+.55*jn(ne+N);r.uMotionTime.value=b,r.uDayFactor.value=jn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=te,r.uSummerWeight.value=M,r.uAutumnWeight.value=ne,r.uWinterWeight.value=N,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=P,r.uTubActive.value=w,r.uTubSteamBoost.value=re,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let F=A?Math.round(Sn*.5):Sn;m.geometry.drawRange.count!==F&&m.geometry.setDrawRange(0,F),i.mesh.visible=te>.002,a.points.visible=M>.002,o.mesh.visible=ne>.002,s.points.visible=N>.002,c.group.visible=C>.002,u.mesh.visible=P>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of c.geometries)e.dispose();for(let e of c.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Zn=.38,Qn=.145,$n=650,er=.22,tr=.24,nr=.2,rr=.03,ir=5e-4,ar=4,or=4096,sr=6800,cr=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function lr(e){return e===`rain`||e===`lofi`?e:`hearth`}function ur(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function dr(e){return ur(e,0,1)}function fr(e){return Number.isFinite(e)?(e%4+4)%4:2}function pr(e){let t=fr(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function mr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function hr(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function gr(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*ar)),r=Math.min(or,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=mr(0x9e3779b9^e*0x85ebca6b),n=mr(0xc2b2ae35^e*668265263),c=mr(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}hr(l,a.getChannelData(e),r,.65),hr(u,o.getChannelData(e),r,.78),hr(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function _r(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function vr(){return typeof document<`u`&&document.hidden===!0}function yr(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||vr()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=ir||(x.set(e,i),e.setTargetAtTime(i,n,r))}function ee(){let e=_r();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=ur(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=gr(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let ee=a(l,1.07),D=i(t.createBiquadFilter());D.type=`bandpass`,D.frequency.value=1650,D.Q.value=.9,o(.17,320,D.frequency);let O=i(t.createGain());O.gain.value=0,ee.connect(D),D.connect(O),O.connect(C);let k=i(t.createGain());k.gain.value=0,k.connect(C);let A=i(t.createGain());A.gain.value=1,A.connect(d);let j=a(l,.94),te=i(t.createBiquadFilter());te.type=`bandpass`,te.frequency.value=410,te.Q.value=.58,o(.085,95,te.frequency);let M=i(t.createGain());M.gain.value=0,j.connect(te),te.connect(M),M.connect(A);let ne=i(t.createBiquadFilter());ne.type=`lowpass`,ne.frequency.value=5100,ne.Q.value=.6;let N=i(t.createGain());N.gain.value=0,ne.connect(N),N.connect(A);let P=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(ne)};P(3860,4140,18,.34,-.32),P(4290,4560,21,.26,.34);let re=i(t.createGain());re.gain.value=1,re.connect(d);let F=a(l,.97),ie=i(t.createBiquadFilter());ie.type=`bandpass`,ie.frequency.value=360,ie.Q.value=.85,o(.12,125,ie.frequency);let ae=i(t.createGain());ae.gain.value=0,F.connect(ie),ie.connect(ae),ae.connect(re);let I=a(c,.92),oe=i(t.createBiquadFilter());oe.type=`highpass`,oe.frequency.value=740,oe.Q.value=.65;let L=i(t.createBiquadFilter());L.type=`bandpass`,L.frequency.value=1950,L.Q.value=1.05,o(.18,460,L.frequency);let R=i(t.createGain());R.gain.value=.6,o(.23,.36,R.gain);let se=i(t.createGain());se.gain.value=0,I.connect(oe),oe.connect(L),L.connect(R),R.connect(se),se.connect(re);let ce=i(t.createGain());ce.gain.value=1,ce.connect(d);let le=a(l,.88),z=i(t.createBiquadFilter());z.type=`bandpass`,z.frequency.value=320,z.Q.value=2.6,o(.075,100,z.frequency);let B=i(t.createGain());B.gain.value=0,le.connect(z),z.connect(B),B.connect(ce);let ue=a(u,.8),de=i(t.createBiquadFilter());de.type=`lowpass`,de.frequency.value=170,de.Q.value=.6;let fe=i(t.createGain());fe.gain.value=0,ue.connect(de),de.connect(fe),fe.connect(ce);let V=i(t.createGain());V.gain.value=1,V.connect(d);let pe=a(l,1.03),me=i(t.createBiquadFilter());me.type=`highpass`,me.frequency.value=240,me.Q.value=.65;let he=i(t.createBiquadFilter());he.type=`lowpass`,he.frequency.value=1650,he.Q.value=.7;let H=i(t.createGain());H.gain.value=.85,o(.09,.14,H.gain);let ge=i(t.createGain());ge.gain.value=0,pe.connect(me),me.connect(he),he.connect(H),H.connect(ge),ge.connect(V);let _e=a(u,.91),ve=i(t.createBiquadFilter());ve.type=`lowpass`,ve.frequency.value=135,ve.Q.value=1.15;let ye=i(t.createGain());ye.gain.value=0,_e.connect(ve),ve.connect(ye),ye.connect(V);let be=i(t.createGain());be.gain.value=0,be.connect(V);let xe=i(t.createGain());xe.gain.value=1,xe.connect(d);let U=i(t.createBiquadFilter());U.type=`lowpass`,U.frequency.value=920,U.Q.value=.65;let Se=i(t.createGain());Se.gain.value=0,U.connect(Se),Se.connect(xe);let Ce=a(l,.98),we=i(t.createBiquadFilter());we.type=`bandpass`,we.frequency.value=1480,we.Q.value=.85;let Te=i(t.createGain());Te.gain.value=0,Ce.connect(we),we.connect(Te),Te.connect(d);let Ee=i(t.createGain());Ee.gain.value=0,Ee.connect(d);let W=i(t.createGain());W.gain.value=1,W.connect(d);let De=t.createOscillator();De.type=`triangle`,De.frequency.value=240;let Oe=t.createOscillator();Oe.type=`sine`,Oe.frequency.value=120,n.push(De,Oe);let ke=i(t.createGain());ke.gain.value=.45;let G=i(t.createBiquadFilter());G.type=`lowpass`,G.frequency.value=480,G.Q.value=.8;let Ae=i(t.createGain());Ae.gain.value=.84,o(6.5,.14,Ae.gain);let K=i(t.createGain());K.gain.value=0,De.connect(G),Oe.connect(ke),ke.connect(G),G.connect(Ae),Ae.connect(K),K.connect(W);let je=a(l,1.12),Me=i(t.createBiquadFilter());Me.type=`bandpass`,Me.frequency.value=2900,Me.Q.value=1.1;let Ne=i(t.createGain());Ne.gain.value=0,je.connect(Me),Me.connect(Ne),Ne.connect(W);let Pe=a(l,.86),Fe=i(t.createBiquadFilter());Fe.type=`lowpass`,Fe.frequency.value=340,Fe.Q.value=.7,o(.14,85,Fe.frequency);let Ie=i(t.createGain());Ie.gain.value=0,Pe.connect(Fe),Fe.connect(Ie),Ie.connect(d);let Le=i(t.createGain());Le.gain.value=.75,Le.connect(d);let q=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(q)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:O,springMistFilter:D,springDropBus:k,summerBus:A,summerBreezeGain:M,summerCricketGain:N,autumnBus:re,autumnBodyGain:ae,autumnRustleGain:se,winterBus:ce,winterWhistleFilter:z,winterWhistleGain:B,winterBedGain:fe,rainBus:V,rainBodyFilter:he,rainBodyGain:ge,rainResonanceGain:ye,rainDropBus:be,lofiBus:xe,lofiWarmFilter:U,lofiGain:Se,vinylWarmthGain:Te,vinylTickBus:Ee,espressoBus:W,espressoPumpGain:K,espressoSteamGain:Ne,terraceTubGain:Ie,sfxBus:Le,sources:n,nodes:r}}function D(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=ur((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function O(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(D(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;D(e,t,.45+Math.random()*.25)}O()}},a)}function k(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function A(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function j(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),A(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function te(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),A(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function M(e){let{ctx:t}=e,n=cr[l%cr.length];l=(l+1)%cr.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function ne(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(j(e),Math.random()<.35&&j(e)),y>.08&&k(e),ne())},n)}function N(t){o===null&&e&&T()&&b===`lofi`&&(t&&M(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(M(e),N(!1))},sr))}function P(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(te(e),P())},n)}function re(){T()?(v>.02?O():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?ne():a!==null&&(clearTimeout(a),a=null),b===`lofi`?N(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?P():s!==null&&(clearTimeout(s),s=null)):w(!0)}function F(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=ur(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,ar-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=ur(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}},o=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=`sine`,a.frequency.setValueAtTime(t.carrierHz,i);let o=n.createOscillator();o.type=`sine`,o.frequency.setValueAtTime(t.carrierHz*t.modRatio,i);let s=n.createGain(),c=Math.max(1,t.modIndexHz);s.gain.setValueAtTime(c,i),s.gain.exponentialRampToValueAtTime(.5,i+t.dur*.65);let l=n.createGain(),d=t.attack??.002;l.gain.setValueAtTime(1e-4,i),l.gain.linearRampToValueAtTime(t.peak,i+d),l.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let f=l,p=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(p=n.createStereoPanner(),p.pan.value=ur(t.pan,-1,1),l.connect(p),f=p),o.connect(s),s.connect(a.frequency),a.connect(l),f.connect(e.sfxBus);let m=2,h=()=>{if(--m,!(m>0))try{o.disconnect(),s.disconnect(),a.disconnect(),l.disconnect(),p?.disconnect()}catch{}};A(a,h),A(o,h);try{o.start(i),a.start(i),o.stop(i+t.dur+.015),a.stop(i+t.dur+.015)}catch{u.delete(a),u.delete(o)}},s=e=>{i({type:`triangle`,freqStart:e.freq*1.008,freqEnd:e.freq,delay:e.delay,dur:e.dur,attack:.0025,peak:e.peak,pan:e.pan}),i({type:`sine`,freqStart:e.freq*2,delay:e.delay,dur:e.dur*.62,attack:.002,peak:e.peak*.42,pan:e.pan}),e.shimmer&&i({type:`sine`,freqStart:e.freq*3,delay:(e.delay??0)+.006,dur:e.dur*.45,attack:.002,peak:e.peak*.22,pan:e.pan})};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;case`suzu_bell`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:680,freqEnd:1180,q:1.3,dur:.14,attack:.018,peak:.032}),o({carrierHz:1185,modRatio:1.414,modIndexHz:460,delay:.035,dur:.34,peak:.04,pan:-.18}),o({carrierHz:1560,modRatio:2.73,modIndexHz:620,delay:.075,dur:.38,peak:.038,pan:.2}),o({carrierHz:1940,modRatio:1.618,modIndexHz:520,delay:.13,dur:.44,peak:.034,pan:-.06}),i({freqStart:3120,delay:.08,dur:.28,attack:.003,peak:.014,pan:.12});return;case`shishi_clack`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1420,freqEnd:780,q:1.5,dur:.085,attack:.008,peak:.026}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1850,q:2.4,delay:.03,dur:.014,attack:.001,peak:.068}),i({type:`triangle`,freqStart:545,freqEnd:512,delay:.03,dur:.115,attack:.0015,peak:.082}),i({type:`sine`,freqStart:1110,freqEnd:1065,delay:.03,dur:.068,attack:.0015,peak:.044}),i({type:`triangle`,freqStart:190,freqEnd:92,delay:.03,dur:.042,attack:.0015,peak:.048}),i({type:`triangle`,freqStart:522,freqEnd:505,delay:.145,dur:.075,attack:.0015,peak:.028}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1150,freqEnd:640,q:1.3,delay:.065,dur:.13,attack:.012,peak:.024});return;case`vending_clunk`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2800,q:2.2,dur:.01,attack:.001,peak:.045}),i({freqStart:1760,delay:.008,dur:.055,attack:.002,peak:.036}),i({freqStart:2349,delay:.058,dur:.062,attack:.002,peak:.028}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:780,freqEnd:540,q:1.6,delay:.145,dur:.055,attack:.003,peak:.038}),i({type:`triangle`,freqStart:138,freqEnd:62,delay:.21,dur:.078,attack:.002,peak:.088}),i({type:`sine`,freqStart:445,freqEnd:380,delay:.21,dur:.075,attack:.002,peak:.032}),i({type:`triangle`,freqStart:162,freqEnd:78,delay:.27,dur:.048,attack:.002,peak:.046});return;case`crane_collect`:{let e=[{freq:587.33,delay:0,dur:.34,pan:-.24},{freq:659.25,delay:.065,dur:.34,pan:-.12},{freq:698.46,delay:.13,dur:.36,pan:0},{freq:880,delay:.195,dur:.42,pan:.14},{freq:1174.66,delay:.265,dur:.62,pan:.24}];for(let t=0;t<e.length;t++){let n=e[t];s({freq:n.freq,delay:n.delay,dur:n.dur,peak:t===e.length-1?.052:.042,pan:n.pan,shimmer:!0})}return}case`stamp_hanko`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:920,q:.8,dur:.045,attack:.004,peak:.032}),i({type:`triangle`,freqStart:162,freqEnd:66,delay:.022,dur:.072,attack:.002,peak:.088}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.022,dur:.022,attack:.001,peak:.04}),i({freqStart:1046.5,delay:.085,dur:.36,attack:.003,peak:.028}),i({freqStart:2093,delay:.085,dur:.22,attack:.003,peak:.011});return;case`matcha_whisk`:for(let t=0;t<4;t++){let n=t%2==0;a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:n?1320:1850,freqEnd:n?2050:1240,q:1.4,delay:t*.092,dur:.074,attack:.014,peak:n?.048:.04,pan:n?-.14:.14})}i({freqStart:392,delay:.045,dur:.15,attack:.008,peak:.012});return;case`onsen_splash`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:280,freqEnd:620,q:.9,dur:.22,attack:.04,peak:.068,pan:-.12}),a({buffer:e.brownBuffer,filterType:`lowpass`,freqStart:540,freqEnd:240,q:.85,delay:.14,dur:.28,attack:.03,peak:.072,pan:.12}),i({freqStart:360,freqEnd:520,delay:.06,dur:.065,attack:.006,peak:.02,pan:-.16}),i({freqStart:440,freqEnd:630,delay:.15,dur:.06,attack:.006,peak:.018,pan:.18});return;case`hop`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:420,freqEnd:940,q:1.1,dur:.065,attack:.008,peak:.03}),i({freqStart:215,freqEnd:325,dur:.055,attack:.004,peak:.022}),a({buffer:e.brownBuffer,filterType:`lowpass`,freqStart:360,q:.8,delay:.085,dur:.028,attack:.002,peak:.028});return;case`matsuri_fanfare`:{a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:230,freqEnd:95,q:.85,dur:.22,attack:.035,peak:.052}),i({type:`triangle`,freqStart:88,freqEnd:54,delay:.03,dur:.34,attack:.006,peak:.092}),i({type:`triangle`,freqStart:94,freqEnd:58,delay:.31,dur:.28,attack:.006,peak:.068});let t=[{freq:293.66,delay:.06,dur:.45,pan:-.26,shimmer:!1},{freq:440,delay:.13,dur:.45,pan:-.16,shimmer:!1},{freq:587.33,delay:.2,dur:.5,pan:-.06,shimmer:!0},{freq:659.25,delay:.27,dur:.48,pan:.06,shimmer:!0},{freq:698.46,delay:.34,dur:.5,pan:.16,shimmer:!0},{freq:880,delay:.42,dur:.65,pan:.24,shimmer:!0},{freq:1174.66,delay:.5,dur:.85,pan:0,shimmer:!0}];for(let e=0;e<t.length;e++){let n=t[e];s({freq:n.freq,delay:n.delay,dur:n.dur,peak:e>=5?.052:.042,pan:n.pan,shimmer:n.shimmer})}o({carrierHz:1174.66,modRatio:2,modIndexHz:240,delay:.52,dur:.62,peak:.024,pan:-.18}),o({carrierHz:1760,modRatio:1.5,modIndexHz:260,delay:.56,dur:.64,peak:.02,pan:.18});return}default:return t}}function ie(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!vr(),o=!!d.fireplaceOn,s=!!d.isInterior,l=lr(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<rr)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=dr(d.hearthIntensity),C=o?S:0;v=C;let w=dr(d.dayFactor),T=pr(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?Zn:0,i,Qn);let ee=l===`hearth`?1:l===`rain`?.62:.48,D=l===`hearth`?1:l===`rain`?.42:.36,O=s?158:108,k=s?4200:1550,A=C*ee*(s?.42:.11),j=C*ee*(s?.095:.018),te=C*ee*(s?.28:.048);E(e.rumbleFilter.frequency,O,i,tr),E(e.crackleWarmFilter.frequency,k,i,tr),E(e.rumbleGain.gain,A,i,nr),E(e.emberBodyGain.gain,j,i,nr),E(e.crackleBus.gain,te,i,nr);let M=(s?.36:1)*D,ne=(s?.22:1)*D,N=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*M*N,i,er),E(e.springMistFilter.frequency,s?1150:1650,i,tr),E(e.springMistGain.gain,T.spring*.065*ne,i,er),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*D,i,er);let P=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*M*(.94+.08*w),i,er),E(e.summerCricketGain.gain,T.summer*.032*P*(s?.28:1)*D,i,er),E(e.autumnBodyGain.gain,T.autumn*.18*M*N,i,er),E(e.autumnRustleGain.gain,T.autumn*.11*ne*(.9+.15*w),i,er);let F=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,tr),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*F*D,i,er),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*F*D,i,er);let ie=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,tr),E(e.rainBodyGain.gain,ie?s?.075:.115:0,i,er),E(e.rainResonanceGain.gain,ie?s?.095:.024:0,i,er),E(e.rainDropBus.gain,ie?s?.44:.75:0,i,er);let ae=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,tr),E(e.lofiGain.gain,ae?s?.46:.25:0,i,er);let I=ie||ae;E(e.vinylWarmthGain.gain,I?s?.011:.006:0,i,er),E(e.vinylTickBus.gain,I?s?.28:.14:0,i,er),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,er),re()}function ae(){if(!n&&e){if(vr())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!vr()&&ie(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,ae),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=ee(),!e))return;if(vr()){ie(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||vr())return;ie(!0);return}if(w(!0),!e)return;ie(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},$n)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:lr(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&ie(!1))},playSfx(t){if(e&&T())try{F(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,ae),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function br(e,t,n){return e<t?t:e>n?n:e}function xr(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function Sr(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,32);e.addColorStop(0,`rgba(4, 5, 8, 0.56)`),e.addColorStop(.45,`rgba(4, 5, 8, 0.28)`),e.addColorStop(.78,`rgba(4, 5, 8, 0.07)`),e.addColorStop(1,`rgba(4, 5, 8, 0.0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}let n=new S(e);return n.name=`Player_Avatar_ContactShadow_Tex`,n.colorSpace=r,n.generateMipmaps=!1,n.minFilter=I,n.magFilter=I,n.wrapS=N,n.wrapT=N,n.needsUpdate=!0,n}function Cr(){let e=new l;e.name=`Player_Avatar_Root`,e.visible=!1;let t=new l;t.name=`Player_Avatar_Body`,e.add(t);let n=[],r=[],i=e=>(n.push(e),e),a=(e,t,n,i=.02)=>{let a=new se({name:e,color:t,roughness:n,metalness:i,envMapIntensity:.72});return r.push(a),a},o=a(`Mat_Avatar_Coat`,2896186,.86,.02),s=a(`Mat_Avatar_Scarf`,0xd2b898,.9,0),c=a(`Mat_Avatar_Trouser`,2106153,.88,.02),u=a(`Mat_Avatar_Boot`,6044196,.56,.05),f=a(`Mat_Avatar_Skin`,0xe5c4ab,.72,0),p=a(`Mat_Avatar_Hair`,2300695,.76,.04),h=a(`Mat_Avatar_Accent`,0xc99c63,.36,.65),g=(e,t,n)=>{let r=new O(e,t);return r.name=n,r.castShadow=!1,r.receiveShadow=!0,r},_=Sr(),y=i(new A(.84,.84)),b=new ee({name:`Mat_Avatar_ContactShadow`,map:_,transparent:!0,opacity:.78,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),x=new O(y,b);x.name=`Player_Avatar_ContactShadow`,x.rotation.x=-Math.PI*.5,x.position.y=.012,x.renderOrder=1,x.castShadow=!1,x.receiveShadow=!1,e.add(x);let S=new l;S.position.y=.84,t.add(S);let C=g(i(new T(.118,.08,4,12)),c,`Avatar_Pelvis`);C.scale.set(1.18,.85,.82),S.add(C);let w=new l;w.position.y=.05,S.add(w);let E=g(i(new d(.168,.144,.44,14,1)),o,`Avatar_Torso`);E.scale.set(1.12,1,.68),E.position.y=.24,w.add(E);let D=g(i(new T(.102,.24,6,14)),o,`Avatar_Shoulders`);D.rotation.z=Math.PI*.5,D.scale.set(1,1,.94),D.position.y=.425,w.add(D);let k=g(i(new d(.146,.172,.26,14,1)),o,`Avatar_CoatHem`);k.scale.set(1.12,1,.74),k.position.y=-.05,w.add(k);let j=g(i(new oe(.21,.036,.025)),o,`Avatar_CoatBackStrap`);j.position.set(0,.08,-.105),w.add(j);let te=i(new m(.011,8,6)),M=g(te,h,`Avatar_BackBtn_L`);M.position.set(-.085,.08,-.118);let ne=g(te,h,`Avatar_BackBtn_R`);ne.position.set(.085,.08,-.118),w.add(M,ne);let N=g(i(new v(.094,.042,10,18)),s,`Avatar_ScarfRing`);N.rotation.x=Math.PI*.5,N.scale.set(1.12,1.08,1.16),N.position.set(0,.49,0),w.add(N);let P=g(i(new T(.028,.17,4,8)),s,`Avatar_ScarfTail`);P.scale.set(1.25,1,.55),P.position.set(.042,.37,.112),P.rotation.z=-.08,w.add(P);let re=g(i(new oe(.06,.16,.12)),u,`Avatar_SideSatchel`);re.position.set(-.185,.04,-.02),re.rotation.z=.08,w.add(re);let F=new l;F.name=`Avatar_HeadPivot`,F.position.set(0,.52,.005),w.add(F);let ie=g(i(new d(.044,.05,.08,10)),f,`Avatar_Neck`);ie.position.y=.02,F.add(ie);let ae=g(i(new m(.106,16,12)),f,`Avatar_Head`);ae.scale.set(.93,1.07,.99),ae.position.set(0,.145,.006),F.add(ae);let I=g(i(new m(.112,16,12,0,Math.PI*2,0,Math.PI*.62)),p,`Avatar_HairCrown`);I.scale.set(.96,1.07,1.04),I.position.set(0,.156,-.008),I.rotation.x=-.26,F.add(I);let L=g(i(new T(.068,.055,4,10)),p,`Avatar_HairBack`);L.scale.set(1.22,1,.65),L.position.set(0,.118,-.058),F.add(L);let R=g(i(new T(.036,.095,4,10)),p,`Avatar_HairFront`);R.rotation.z=Math.PI*.5,R.rotation.y=.14,R.scale.set(.85,1,.78),R.position.set(-.006,.224,.062),F.add(R);let ce=i(new m(.056,10,8)),le=i(new d(.052,.045,.275,12)),z=i(new m(.045,10,8)),B=i(new d(.044,.038,.245,12)),ue=i(new m(.035,8,8)),de=e=>{let t=new l;t.position.set(e*.192,.422,0),t.rotation.z=e*.055,w.add(t);let n=g(ce,o,`Avatar_ShoulderJoint_${e<0?`L`:`R`}`);n.scale.set(1,1.05,1.05),t.add(n);let r=g(le,o,`Avatar_UpperArm_${e<0?`L`:`R`}`);r.position.y=-.135,t.add(r);let i=new l;i.position.y=-.268,t.add(i);let a=g(z,o,`Avatar_ElbowJoint_${e<0?`L`:`R`}`);i.add(a);let s=g(B,o,`Avatar_Forearm_${e<0?`L`:`R`}`);s.position.y=-.12,i.add(s);let c=g(ue,f,`Avatar_Hand_${e<0?`L`:`R`}`);return c.scale.set(.84,1.15,.72),c.position.y=-.255,i.add(c),{shoulder:t,elbow:i}},fe=de(-1),V=de(1),pe=i(new d(.068,.056,.4,12)),me=i(new m(.056,10,8)),he=i(new d(.055,.044,.39,12)),H=i(new T(.047,.115,4,10)),ge=e=>{let t=new l;t.position.set(e*.09,-.01,0),S.add(t);let n=g(pe,c,`Avatar_Thigh_${e<0?`L`:`R`}`);n.position.y=-.195,t.add(n);let r=new l;r.position.y=-.39,t.add(r);let i=g(me,c,`Avatar_KneeJoint_${e<0?`L`:`R`}`);r.add(i);let a=g(he,c,`Avatar_Shin_${e<0?`L`:`R`}`);a.position.y=-.19,r.add(a);let o=g(H,u,`Avatar_Boot_${e<0?`L`:`R`}`);return o.rotation.x=Math.PI*.5,o.scale.set(.95,1,.78),o.position.set(0,-.395,.048),r.add(o),{hip:t,knee:r}},_e=ge(-1),ve=ge(1),ye=0,be=0,xe=0,U=0,Se=0,Ce=0,we=0,Te=1,Ee=!1,W=e=>{let t=br(e,0,1),n=t<.99;if(Math.abs(t-Te)<.005&&n===Ee)return;Te=t;let i=n!==Ee;Ee=n;for(let e=0;e<r.length;e++){let a=r[e];a.opacity=t,i&&(a.transparent=n,a.depthWrite=!n,a.needsUpdate=!0)}b.opacity=.78*t};return{group:e,update:n=>{let r=n.visible&&n.opacity>.02;if(e.visible!==r&&(e.visible=r),!r)return;let i=br(Number.isFinite(n.dt)?n.dt:0,0,.05);e.position.set(n.footX,n.footY,n.footZ),t.rotation.y=n.bodyYaw,W(n.opacity);let a=n.hopHeight!==void 0&&Number.isFinite(n.hopHeight)?Math.max(0,n.hopHeight):0,o=a>.02?br((a-.02)/.36,0,1):0,s=n.reducedMotion?1:1-Math.exp(-18*i);U+=(o-U)*s;let c=n.reducedMotion?0:U,l=1-c*.72,u=n.maxSpeed>1e-4?br(n.moveSpeed/n.maxSpeed,0,1.48):0,d=n.reducedMotion?1:1-Math.exp(-12*i),f=n.reducedMotion?0:u;xe+=(f-xe)*d;let p=n.isSprinting&&!n.reducedMotion&&xe>.25?1:0,m=n.reducedMotion?1:1-Math.exp(-10*i);if(Se+=(p-Se)*m,be+=i,xe>.015){let e=6.2+xe*4.4+Se*2.1;ye=(ye+i*e)%(Math.PI*2)}else ye*=Math.exp(-8*i);let h=Math.sin(ye),g=Math.cos(ye),_=br(xe,0,1.32),v=n.reducedMotion?0:Math.sin(be*2.1)*.007,y=Math.abs(g)*.032*_;S.position.y=.84+y*l+c*.04,S.rotation.y=-h*.065*_*l,S.rotation.z=h*.022*_*l,w.position.y=.05+v,w.rotation.x=(.045*_+.095*Se)*l+v*1.4-.06*c,w.rotation.y=h*.08*_*l;let C=(.56+.1*Se)*_*l;_e.hip.rotation.x=h*C-.34*c,ve.hip.rotation.x=-h*C-.24*c,_e.knee.rotation.x=(Math.max(0,-g)*.62*_+.04*_)*l+.58*c,ve.knee.rotation.x=(Math.max(0,g)*.62*_+.04*_)*l+.46*c;let T=(.44+.12*Se)*_*l;fe.shoulder.rotation.x=-h*T-.32*c,V.shoulder.rotation.x=h*T-.26*c,fe.shoulder.rotation.z=-.07-.03*_-.36*c,V.shoulder.rotation.z=.07+.03*_+.36*c,fe.elbow.rotation.x=-.1-Math.max(0,h)*.34*_*l-.22*Se*l-.34*c,V.elbow.rotation.x=-.1-Math.max(0,-h)*.34*_*l-.22*Se*l-.34*c;let E=xr(n.bodyYaw,n.cameraYaw),ee=Math.abs(E)<Math.PI*.62,D=ee?br(E*.55,-.62,.62):0,O=ee?br(-n.cameraPitch*.35,-.26,.24):0,k=n.reducedMotion?1:1-Math.exp(-8*i);Ce+=(D-Ce)*k,we+=(O-we)*k,F.rotation.y=Ce,F.rotation.x=we,x.position.y=.012-a;let A=br(a/.7,0,1),j=(1+y*1.8*(1-A))*(1-A*.36);x.scale.set(j,j,1);let te=br(n.opacity,0,1);b.opacity=.78*te*(1-A*.48)},dispose:()=>{for(let e=0;e<n.length;e++)n[e].dispose();for(let e=0;e<r.length;e++)r[e].dispose();b.dispose(),_?.dispose()}}}function wr(e){return e}function Tr(e,t){e.setState(t)}function Er(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?Tr(e,{inspectingProp:t,focusedProp:t}):Tr(e,{inspectingProp:t})}function Dr(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):Tr(e,{cinemaTourActive:t})}var Or=[17.2,13.3,17.8],kr=[21.5,16.8,22.8],Ar=pe.isometric.target,jr=pe.isometric.fov,Mr=.36,Nr=1.32,Pr=8.5,Fr=60,Ir=.065,Lr=.72,Rr=.85,zr=.64,Br=.72,Vr=.65,Hr=.58,Ur=.42,Wr=.4,Gr=.5,Kr=.42,qr=.28,Jr=.78,Yr=1.28,Xr=9.5,Zr=32,Qr=56,$r=1.15,ei=.16,ti=1.15,ni=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],ri=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],ii=[14.6,18.8,15.2],ai=[0,1.65,-.15],oi=pe.cutaway.fov,si=.26,ci=1.28,li=7.5,ui=60,di=.8,fi=.5,pi=43.5,mi=1.18,hi=-.65,gi=46,_i=1.12,vi=74,yi=ye.eyeHeight,bi=ye.playerRadius,xi=2.85,Si=4.2,Ci=.82,wi=.08,Ti=.01,Ei=1.85,Di=.48,Oi=1.6,ki=4.6,Ai=-16.5,ji=.45,Mi=[-3,0,6.2],Ni=[-4.2,1.8,12.2],Pi=.55,Fi=1.25,Ii=E.degToRad(62),Li=4,Ri=.0032,zi=.0044,Bi=.02,Vi=90,Hi=5.5,Ui=3.2,Wi=.12,Gi=6,Ki=4,qi=.55,Ji=H.roof.cutawayLiftY,Yi=pe.interiorSpawn.fov,Xi=2.15,Zi=2.35,Qi=1.2,$i=3.35,ea=.0018,ta=1.44,na=.22,ra=.12,ia=.22,aa=30,oa=6.5,sa=E.degToRad(-46),ca=E.degToRad(26),la=-.14,ua=.82,da=.66,fa=.36,pa=.2,ma=.28,ha=4.5,ga={living:{position:pe.interiorSpawn.spawnPosition,target:pe.interiorSpawn.spawnTarget,floorY:H.groundFloorY},study:{position:[1.45,H.groundFloorY+yi,-1.55],target:[3.82,1.42,-1.42],floorY:H.groundFloorY},wellness:{position:[1.55,H.groundFloorY+yi,1.32],target:[3.15,1.08,1.05],floorY:H.groundFloorY},loft:{position:[.55,H.loftFloorY+yi,-2.2],target:[2.4,4.25,-1.6],floorY:H.loftFloorY},deck:{position:[.25,H.floors.deckFront.topY+yi,3.85],target:[-.8,2,1.5],floorY:H.floors.deckFront.topY}};function _a(e,t,n){return e<t?t:e>n?n:e}function va(e){return e<0?0:e>1?1:e}function ya(e){let t=va(e);return t*t*(3-2*t)}function ba(e,t,n){return ya((n-e)/(t-e))}function xa(e){let t=Math.min(1,e);if(t<=Ci)return t/Ci*xi;let n=ba(Ci,1,t);return E.lerp(xi,Si,n)}function Sa(e){let t=va(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Ca(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function wa(e,t){return Ca(t-e)}function Ta(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:_a(Math.asin(_a(t/r,-1,1)),-Ii,Ii)}}function Ea(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function Da(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Oa(e){return Array.isArray(e)?e:[e]}function ka(e,t){let n=0;for(let t=0;t<e.length;t++){let r=e[t].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();n+=Math.floor(a?a.count/3:i.count/3)}if(n===0)return null;let r=new Float32Array(n*9),i=new L,a=new L,o=new L,s=0;for(let n=0;n<e.length;n++){let c=e[n],l=c.geometry,u=l.getAttribute(`position`);if(!u)continue;c.updateWorldMatrix(!0,!1);let d=c.matrixWorld,f=d.determinant()<0,p=l.getIndex();if(p){let e=Math.floor(p.count/3);for(let n=0;n<e;n++){let e=p.getX(n*3),l=p.getX(n*3+(f?2:1)),m=p.getX(n*3+(f?1:2));i.fromBufferAttribute(u,e).applyMatrix4(d),a.fromBufferAttribute(u,l).applyMatrix4(d),o.fromBufferAttribute(u,m).applyMatrix4(d),t&&t(c,i,a,o)||(r[s++]=i.x,r[s++]=i.y,r[s++]=i.z,r[s++]=a.x,r[s++]=a.y,r[s++]=a.z,r[s++]=o.x,r[s++]=o.y,r[s++]=o.z)}}else{let e=Math.floor(u.count/3);for(let n=0;n<e;n++){let e=n*3,l=n*3+(f?2:1),p=n*3+(f?1:2);i.fromBufferAttribute(u,e).applyMatrix4(d),a.fromBufferAttribute(u,l).applyMatrix4(d),o.fromBufferAttribute(u,p).applyMatrix4(d),t&&t(c,i,a,o)||(r[s++]=i.x,r[s++]=i.y,r[s++]=i.z,r[s++]=a.x,r[s++]=a.y,r[s++]=a.z,r[s++]=o.x,r[s++]=o.y,r[s++]=o.z)}}}if(s===0)return null;let c=s===r.length?r:r.slice(0,s),l=new M;return l.setAttribute(`position`,new x(c,3)),l.computeBoundingBox(),l.computeBoundingSphere(),{geometry:l,bvh:new je(l,{strategy:2,maxDepth:24,targetLeafSize:8})}}function Aa(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof O))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of Oa(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof O){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of Oa(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function ja(e,t,n,r,i){let a=!1,o=!1,s=i?.japanWorld??null,c=s!==null;n.root.updateMatrixWorld(!0);let l=[],u=[];if(n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof O))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?l.push(e):u.push(e)}),s){s.root.updateMatrixWorld(!0);for(let e=0;e<s.floorColliderMeshes.length;e++)l.push(s.floorColliderMeshes[e]);for(let e=0;e<s.blockerColliderMeshes.length;e++)u.push(s.blockerColliderMeshes[e])}let d=c?(e,t,n,r)=>{if(!`${e.parent?.name??``} ${e.name}`.toLowerCase().includes(`guardrails_and_bounds`))return!1;let i=Math.min(Math.abs(t.x),Math.abs(n.x),Math.abs(r.x)),a=Math.min(Math.abs(t.z),Math.abs(n.z),Math.abs(r.z));return i>=7.45||a>=6.95}:void 0,p=ka(l),m=ka(u,d),h=c?{minX:xe.walkConstraints.expandedWalkBoundsXZ.minX,maxX:xe.walkConstraints.expandedWalkBoundsXZ.maxX,minZ:xe.walkConstraints.expandedWalkBoundsXZ.minZ,maxZ:xe.walkConstraints.expandedWalkBoundsXZ.maxZ}:{minX:ye.plinthWalkBoundsXZ.minX+bi,maxX:ye.plinthWalkBoundsXZ.maxX-bi,minZ:ye.plinthWalkBoundsXZ.minZ+bi,maxZ:ye.plinthWalkBoundsXZ.maxZ-bi},g=[],v=n.props.Prop_Front_Door;v&&v.traverse(e=>{if(!(e instanceof O))return;let t=Oa(e.material);/glass/i.test(e.name)||t.some(e=>e.transparent&&e.opacity<.65)||g.push(e)});let y=new f,b=[],x=n.groups.Roof_Detachable,S=x.position.y,C=Aa(n),w=!1,T=()=>w||Da(),ee=e=>{let t=T();e?(D.rotateSpeed=t?Wr:Ur,D.zoomSpeed=t?Math.min(Gr,Br):Gr):(D.rotateSpeed=t?zr:Lr,D.zoomSpeed=t?Br:Rr)},D=new fe(e,t);D.enableDamping=!0,D.dampingFactor=Ir,D.enablePan=!1,ee(!1),D.minPolarAngle=Mr,D.maxPolarAngle=Nr,D.minDistance=Pr,D.maxDistance=Fr,D.minAzimuthAngle=-1/0,D.maxAzimuthAngle=1/0;let k=e=>{D.minAzimuthAngle=-1/0,D.maxAzimuthAngle=1/0,ee(!1),e===`cutaway`?(D.minPolarAngle=si,D.maxPolarAngle=ci,D.minDistance=li,D.maxDistance=ui):(D.minPolarAngle=Mr,D.maxPolarAngle=Nr,D.minDistance=Pr,D.maxDistance=Fr)},A=(e,t)=>{Se.subVectors(e,t),we.setFromVector3(Se);let n=Math.max(.65,we.radius);D.minDistance=Math.max(.55,n*Jr),D.maxDistance=n*Yr,D.minPolarAngle=_a(we.phi-qr,.22,Math.PI-.22),D.maxPolarAngle=_a(we.phi+qr,.22,Math.PI-.22),D.minAzimuthAngle=we.theta-Kr,D.maxAzimuthAngle=we.theta+Kr,ee(!0)},j=()=>{let t=te.copy(e.position),n=M.copy(D.target),r=D.enableDamping;D.enableDamping=!1,D.update(),D.enableDamping=r,e.position.copy(t),D.target.copy(n),e.lookAt(n)},te=new L,M=new L,N=new L,P=new L,ie=new L,ae=new L,I=new L,oe=new re,se=new R(new L,new L(0,-1,0)),ce=new R(new L,new L(0,0,-1)),le=new L,z=new L,B=new L,ue=new L,de=new L,V=new L,ge=new L,ve=new L,be=new L,U=new L,Se=new L,we=new _,Te=new F(ni.map(e=>new L(e[0],e[1],e[2])),!0,`centripetal`),Ee=new F(ri.map(e=>new L(e[0],e[1],e[2])),!0,`centripetal`),W=r.getState().viewMode,De=+(W===`cutaway`),Oe=-1,ke=null,G=null,Ae=42,K=!1,je=0,Me=r.getState().seasonValue,Ne=0,Pe=$r,Fe=0,Ie=new L,Le=new L,q=jr,Re=Cr(),ze=r.getState().cameraPerspective===`first`?`first`:`third`,Be=0,Ve=Xi,He=ga.living,Ue=Ta(He.target[0]-He.position[0],He.target[1]-He.position[1],He.target[2]-He.position[2]),J=new L(He.position[0],He.floorY,He.position[2]),We=He.floorY+yi,Y=Ue.yaw,Ge=Ue.yaw,X=ze===`third`?_a(Ue.pitch+la,sa,ca):Ue.pitch,Ke=Y,qe=X,Je=new ne(0,0),Ye=0,Xe=0,Ze=!0,Qe=!1,$e=()=>{Ye=0,Xe=0,Ze=!0},et=null,tt=0,nt=new ne(0,0),Z=null,Q=new Set,rt=new Set,it=null,at=0,ot=0,st=0,ct=0,lt=!1,ut=!1,dt=!1,ft=0,pt=0,mt=0,ht=0,gt=0,_t=0,vt=0,yt=()=>{ft=0,pt=0},bt=()=>{mt=0,ht=0,gt=0,_t=0,vt=0},xt=0,St=[He.position[0],He.position[1],He.position[2]],Ct=Y,wt=r.getState().activeAreaId,Tt=e=>{ut=e,dt!==e&&(dt=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},Et=e=>{let t=va(e);if(Math.abs(t-Oe)<1e-5)return;Oe=t;let n=ya(t)*Ji;x.position.y=S+n;let r=t<.96;x.visible=r;let i=va(1-ba(.12,.95,t)),a=t>.001&&r;for(let e=0;e<C.fadeEntries.length;e++){let t=C.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<C.emissiveMeshes.length;e++)C.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-ba(.2,.94,t));for(let e=0;e<C.snowCaps.length;e++){let t=C.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},Dt=(e,t,n)=>{if(!p)return t;let r=t+Di;se.origin.set(e,r,n),se.direction.set(0,-1,0);let i=6.48,a=p.bvh.raycast(se,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<qi)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=p.bvh.raycast(se,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<qi)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},Ot=(e,t,n,r,i)=>{let a=bi,o=a*a;P.set(t.x,n,t.z),oe.min.set(t.x-a,n-a,t.z-a),oe.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(oe),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(ae),ae.y>=qi))||(e.closestPointToPoint(P,ie),I.subVectors(P,ie),I.lengthSq()>=o))return!1;let n=I.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=I.x,u=I.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,P.x=t.x,P.z=t.z,oe.min.x=t.x-a,oe.max.x=t.x+a,oe.min.z=t.z-a,oe.max.z=t.z+a}}else{e.getNormal(ae),l=ae.x,u=ae.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,P.x=t.x,P.z=t.z,oe.min.x=t.x-a,oe.max.x=t.x+a,oe.min.z=t.z-a,oe.max.z=t.z+a}}return!1}})},kt=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=_a(Math.ceil(n/Wi),1,Gi),i=e/r,a=t/r,o=h.minX,s=h.maxX,c=h.minZ,l=h.maxZ;for(let e=0;e<r;e++){let e=J.x,t=J.y,n=J.z;J.x=_a(J.x+i,o,s),J.z=_a(J.z+a,c,l);let r=t+Di;for(let e=0;e<Ki;e++)m&&(Ot(m.bvh,J,t+Pi,!1,r),Ot(m.bvh,J,t+Fi,!1,r)),p&&(Ot(p.bvh,J,t+Pi,!0,r),Ot(p.bvh,J,t+Fi,!0,r)),J.x=_a(J.x,o,s),J.z=_a(J.z,c,l);let u=Dt(J.x,t,J.z);if(u===null||t-u>Oi){J.set(e,t,n);break}J.y=u}},At=e=>ze===`third`?_a(e,sa,ca):_a(e,-Ii,Ii),jt=()=>_a(E.lerp(Xi,Zi,zt())+Be,Qi,$i),Mt=(e,t,n)=>{let r=t;if(m){let t=m.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(n&&p){let t=p.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(g.length>0&&e.origin.y<3.1&&e.origin.z>-.5){y.ray.copy(e),y.near=.02,y.far=r,b.length=0,y.intersectObjects(g,!1,b);for(let e=0;e<b.length;e++){let t=b[e].distance;t<r&&(r=t)}}return r},Nt=(e,t)=>{let n=e+fa;if(t.y<n&&(t.y=n),!(t.x>=-4.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15))return;if(e<H.loftFloorY-.9&&t.x>=-.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15){let e=H.groundCeilingY-pa;t.y>e&&(t.y=e);return}let r=H.roofMinY-ma;t.y>r&&(t.y=r)},Pt=(e,t,n,r,i,a,o,s)=>{let c=Math.sin(r),l=Math.cos(r),u=Math.cos(i),d=Math.sin(i);ue.set(c*u,d,l*u),B.set(-c*u,-d,-l*u),de.set(-l,0,c);let f=t+ta;le.set(e,f,n);let p=E.lerp(na,ra,zt());ce.origin.copy(le),ce.direction.copy(de);let m=p+ia,h=_a(Mt(ce,m,!1)-ia,0,p);z.copy(le).addScaledVector(de,h),ce.origin.copy(z),ce.direction.copy(B);let g=a+ia,_=Mt(ce,g,!0),v=_<g?_a(_-ia,.24,a):a;return o.copy(z).addScaledVector(B,v),Nt(t,o),s.copy(z).addScaledVector(ue,ha),v},Ft=()=>{Re.group.visible&&(Re.group.visible=!1)},It=(t,n,r)=>{if(W!==`interior`||ze!==`third`||ke!==null||K){Ft();return}let i=We-yi+Ye,a=ba(da,ua,Math.hypot(e.position.x-J.x,e.position.y-(i+ta),e.position.z-J.z));Re.update({footX:J.x,footY:i,footZ:J.z,bodyYaw:Ge,cameraYaw:Y,cameraPitch:X,moveSpeed:n,maxSpeed:xi,dt:t,visible:!0,opacity:a,reducedMotion:r,hopHeight:Ye,isSprinting:Qe})},Lt=(t=0,n=!1)=>{let i=Ye*ji;if(ze===`first`){let t=We+i;e.position.set(J.x,t,J.z);let n=Math.cos(X);N.set(J.x+Math.sin(Y)*n,t+Math.sin(X),J.z+Math.cos(Y)*n),e.up.set(0,1,0),e.lookAt(N),Ft();return}let a=We-yi,o=a+i,s=jt(),c=Pt(J.x,o,J.z,Y,X,s,V,ge),l=r.getState().reducedMotion;if(n||l||t<=0)Ve=c;else{let e=c<Ve?aa:oa;Ve+=(c-Ve)*(1-Math.exp(-e*t)),c<Ve&&Math.abs(c-Ve)<.003&&(Ve=c)}let u=Math.min(Ve,c+.02);e.position.copy(z).addScaledVector(B,Math.max(.24,u)),Nt(a,e.position),e.up.set(0,1,0),e.lookAt(ge)},Rt=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},zt=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=di?0:ba(di,fi,t)},Bt=e=>{let t=zt();return e===`interior`?E.lerp(Yi,vi,t):e===`cutaway`?E.lerp(oi,gi,t):E.lerp(jr,pi,t)},Vt=e=>e+zt()*(pi-jr),Ht=e=>_a(e+zt()*Xr,32,66),Ut=e=>{let t=zt();if(e===`cutaway`){let e=new L(...ai),n=new L(...ii),r=E.lerp(1,_i,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:Bt(`cutaway`)}}let n=c?kr:Or,r=new L(Ar[0],Ar[1]+hi*t,Ar[2]),i=new L(n[0]-Ar[0],n[1]-Ar[1],n[2]-Ar[2]),a=E.lerp(1,mi,t);return{pos:r.clone().addScaledVector(i,a),target:r,fov:Bt(`isometric`)}},Wt=e.aspect,Gt=(t,n=4)=>W!==`interior`||ke!==null||K?t.copy(D.target):(e.getWorldDirection(ve),t.copy(e.position).addScaledVector(ve,n)),Kt=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,$=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&j();let n=e.position.clone(),r=Gt(new L,4.5),i=Ta(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z),a=t.destFloorY??t.endPos.y-yi,o=t.destFootPos?t.destFootPos.clone():new L(t.endPos.x,a,t.endPos.z);Z={kind:t.kind,elapsed:0,duration:Math.max(.01,Kt(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:a,destFootPos:o,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},qt=t=>{if(!Z)return;let n=Z;if(Z=null,n.kind===`interior_fly`&&t){J.set(n.destFootPos.x,n.destFloorY,n.destFootPos.z);let e=Dt(J.x,J.y,J.z);e!==null&&(J.y=e),We=J.y+yi,$e(),Y=n.destYaw,X=At(n.destPitch),Ke=Y,qe=X,Rt(n.endFov),Lt(0,!0),It(0,0,r.getState().reducedMotion)}else if(n.kind===`interior_look`){e.getWorldDirection(ve);let t=Ta(ve.x,ve.y,ve.z);Y=t.yaw,X=t.pitch,Ke=Y,qe=X}else n.kind===`exterior`?j():n.kind===`prop_inspect`&&(t&&ke!==null?(A(n.endPos,n.endTarget),D.enabled=!0,e.position.copy(n.endPos),D.target.copy(n.endTarget),Rt(n.endFov),e.lookAt(n.endTarget),j()):(D.enabled=W!==`interior`,D.enabled&&j()))},Jt=()=>{et=null,tt=0},Yt=e=>{let t=J.x,n=We+Ye,i=J.z,a=me(t,We,i),s=Math.hypot(t-St[0],n-St[1],i-St[2]),c=Math.abs(wa(Ct,Y));if(!(!e&&(W!==`interior`||a===wt)&&(xt<.05||s<.03&&c<.025))){xt=0,St[0]=t,St[1]=n,St[2]=i,Ct=Y,W===`interior`&&(wt=a),o=!0;try{W===`interior`?r.setState({playerPos:[t,n,i],playerYaw:Y,activeAreaId:a}):r.setState({playerPos:[t,n,i],playerYaw:Y})}finally{o=!1}}},Xt=()=>{let e=ke!==null||G!==null;if(ke=null,G=null,e){k(W===`cutaway`?`cutaway`:`isometric`);let e=wr(r.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){o=!0;try{Er(r,null,!1)}finally{o=!1}}}},Zt=()=>{if(a)return;let e=K;K=!1,Fe=0,e&&(k(W===`cutaway`?`cutaway`:`isometric`),D.enabled=W!==`interior`,D.enabled&&j());let t=wr(r.getState());if(e||t.cinemaTourActive===!0){o=!0;try{Dr(r,!1)}finally{o=!1}}},Qt=()=>{if(a||K)return;Xt(),qt(!1),Jt(),yt(),bt(),$e(),Qe=!1,Je.set(0,0),Q.clear(),Tt(!1),Ie.copy(e.position),Gt(Le,4.5),q=e.fov,W=`isometric`,k(`isometric`),D.enabled=!0,D.target.copy(Le),je=0,Ne=0,Pe=r.getState().reducedMotion?ei:$r,Me=r.getState().seasonValue,Fe=0,K=!0;let t=r.getState();o=!0;try{t.viewMode!==`isometric`&&r.setViewMode(`isometric`,null),Dr(r,!0)}finally{o=!1}wt=null},$t=()=>K,en=e=>{if(a)return;K&&Zt(),Xt();let t=W,n=e??`living`,i=ga[n];if(t!==`interior`){o=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{o=!1}}W=`interior`,D.enabled=!1,Jt(),yt(),bt(),$e(),Qe=!1,Je.set(0,0),Tt(!1);let s=new L(i.position[0],i.floorY,i.position[2]),c=new L(...i.target),l=Dt(s.x,i.floorY,s.z)??i.floorY;s.y=l;let u=Ta(c.x-s.x,c.y-(l+yi),c.z-s.z),d=ze===`third`?_a(u.pitch+la,sa,ca):u.pitch;J.copy(s),We=l+yi,Y=u.yaw,Ge=u.yaw,X=d,Ke=Y,qe=X;let f=new L(s.x,l+yi,s.z),p=c.clone();ze===`third`?(Ve=Pt(s.x,l,s.z,Y,X,jt(),f,p),It(0,0,r.getState().reducedMotion)):Ft();let m=t!==`interior`&&n===`living`,h=m?new L(pe.interiorSpawn.approachPosition[0],pe.interiorSpawn.approachPosition[1]+.45,pe.interiorSpawn.approachPosition[2]+.55):null;$({kind:`interior_fly`,endPos:f,endTarget:p,endFov:Bt(`interior`),duration:m?.95:.72,controlPos:h,destFloorY:l,destFootPos:s,destYaw:Y,destPitch:X});let g=r.getState();if(g.viewMode!==`interior`||g.activeAreaId!==n){o=!0;try{r.setViewMode(`interior`,n)}finally{o=!1}}wt=n,Yt(!0)},tn=e=>{if(a)return;if(yt(),bt(),K&&Zt(),Xt(),e===`interior`){if(W===`interior`)return;en(r.getState().activeAreaId??`living`);return}W=e,Jt(),$e(),Qe=!1,Je.set(0,0),Q.clear(),k(e),D.enabled=!0;let t=Ut(e);if($({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){o=!0;try{r.setViewMode(e,null)}finally{o=!1}}wt=null},nn=e=>{if(a)return;let t=e===`first`?`first`:`third`;if(t!==ze&&(ze=t,X=At(X),qe=At(qe),W===`interior`&&ke===null&&!K?(Z&&Z.kind===`interior_fly`&&qt(!0),t===`third`&&(Ge=Y,Ve=jt()),Lt(0,!0),It(0,Je.length(),r.getState().reducedMotion)):t===`first`&&Ft()),r.getState().cameraPerspective!==t){o=!0;try{r.setCameraPerspective(t)}finally{o=!1}}},rn=()=>ze,an=()=>Z!==null,on=()=>{yt(),bt(),tn(`isometric`)},sn=(e,t)=>{if(!a){if(yt(),bt(),$e(),Qe=!1,K&&Zt(),Xt(),t===!0||t===void 0&&W===`interior`)en(e);else{if(W===`interior`){W=`isometric`,k(`isometric`),D.enabled=!0,Jt(),Je.set(0,0),Q.clear(),o=!0;try{r.setViewMode(`isometric`,e)}finally{o=!1}}if(W===`cutaway`){let t=he[e],n=new L(...t.cutawayAnchor),r=n.clone().add(new L(5.8,7.6,6.2));$({kind:`exterior`,endPos:r,endTarget:n,endFov:Bt(`cutaway`),duration:.72})}else{let t=pe.areas[e];$({kind:`exterior`,endPos:new L(...t.position),endTarget:new L(...t.target),endFov:Vt(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){o=!0;try{r.setState({activeAreaId:e})}finally{o=!1}}wt=e}}},cn=(e,t=!0)=>{if(a)return;let n=Ce[e];if(n){if(yt(),bt(),$e(),Qe=!1,K&&Zt(),Xt(),t){let e=W;W=`interior`,D.enabled=!1,Jt(),Je.set(0,0),Tt(!1);let t=n.spawnPosition[1],i=Dt(n.spawnPosition[0],t+.45,n.spawnPosition[2])??t,a=new L(n.spawnPosition[0],i,n.spawnPosition[2]),s=new L(...n.spawnLookTarget),c=Ta(s.x-a.x,s.y-(i+yi),s.z-a.z),l=ze===`third`?_a(c.pitch+la,sa,ca):c.pitch;J.copy(a),We=i+yi,Y=c.yaw,Ge=c.yaw,X=l,Ke=Y,qe=X;let u=new L(a.x,i+yi,a.z),d=s.clone();ze===`third`?(Ve=Pt(a.x,i,a.z,Y,X,jt(),u,d),It(0,0,r.getState().reducedMotion)):Ft(),$({kind:`interior_fly`,endPos:u,endTarget:d,endFov:Bt(`interior`),duration:e===`interior`?.72:.85,destFloorY:i,destFootPos:a,destYaw:Y,destPitch:X});let f=r.getState();if(f.viewMode!==`interior`||f.activeAreaId!==`deck`||f.openCardAreaId!==null||f.nearbyProp!==null){o=!0;try{r.setState({viewMode:`interior`,activeAreaId:`deck`,openCardAreaId:null,nearbyProp:null})}finally{o=!1}}wt=`deck`,Yt(!0)}else{if(W===`interior`){W=`isometric`,k(`isometric`),D.enabled=!0,Jt(),Je.set(0,0),Q.clear(),Ft(),o=!0;try{r.setViewMode(`isometric`,null)}finally{o=!1}wt=null}$({kind:`exterior`,endPos:new L(...n.cameraPos),endTarget:new L(...n.cameraTarget),endFov:Vt(n.cameraFov),duration:.78})}}},ln=()=>{if(a)return;K&&Zt(),Xt();let t=W;if(W=`interior`,D.enabled=!1,Jt(),yt(),bt(),$e(),Qe=!1,Je.set(0,0),Tt(!1),ze!==`third`&&(ze=`third`,r.getState().cameraPerspective!==`third`)){o=!0;try{r.setCameraPerspective(`third`)}finally{o=!1}}let n=Dt(Mi[0],Mi[1]+.35,Mi[2])??Mi[1],i=new L(Mi[0],n,Mi[2]),s=new L(...Ni),c=Ta(s.x-i.x,s.y-(n+yi),s.z-i.z),l=_a(c.pitch+la,sa,ca);J.copy(i),We=n+yi,Y=c.yaw,Ge=c.yaw,X=l,Ke=Y,qe=X;let u=new L(i.x,n+yi,i.z),d=s.clone();Ve=Pt(i.x,n,i.z,Y,X,jt(),u,d),It(0,0,r.getState().reducedMotion);let f=t===`interior`?null:new L((e.position.x+u.x)*.5,Math.max((e.position.y+u.y)*.5+1.2,u.y+2.4),(e.position.z+u.z)*.5+1.5);$({kind:`interior_fly`,endPos:u,endTarget:d,endFov:Bt(`interior`),duration:t===`interior`?.72:.92,controlPos:f,destFloorY:n,destFootPos:i,destYaw:Y,destPitch:X});let p=r.getState();if(p.viewMode!==`interior`||p.activeAreaId!==`deck`||p.openCardAreaId!==null||p.nearbyProp!==null){o=!0;try{r.setState({viewMode:`interior`,activeAreaId:`deck`,openCardAreaId:null,nearbyProp:null})}finally{o=!1}}wt=`deck`,Yt(!0)},un=()=>{a||W!==`interior`||ke!==null||K||r.getState().portalModalProp!==null||(Z&&Z.kind===`interior_fly`&&qt(!0),(Ze||Ye<.04)&&(Xe=ki,Ze=!1,i?.onHop?.()))},dn=()=>Ze,fn=()=>Qe,pn=t=>{if(a)return;K&&Zt();let n=_e[t];if(!n)return;if(G===null){let t=Z!==null&&Z.kind===`interior_fly`,n=t?Z.endPos.clone():e.position.clone(),i=t?Z.endTarget.clone():Gt(new L,4.5),a=t?Z.endFov:e.fov,o=t?Z.destFootPos.clone():J.clone(),s=t?Z.destFloorY+yi:We,c=t?Z.destYaw:Y,l=t?Z.destPitch:X;G={viewMode:W,position:n,target:i,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:r.getState().activeAreaId}}Jt(),yt(),bt(),$e(),Qe=!1,Je.set(0,0),Q.clear(),Tt(!1);let i,s,c;n.inspectPose?(i=new L(...n.inspectPose.inspectCameraPos),s=new L(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new L(...n.position),i=s.clone().add(new L(1.2,.5,1.4)),c=42),ke=t,Ae=c;let l=Ht(c);o=!0;try{Er(r,t,!0)}finally{o=!1}r.getState().reducedMotion?(Z=null,A(i,s),D.enabled=!0,e.position.copy(i),D.target.copy(s),Rt(l),e.lookAt(s),j()):(D.enabled=!1,$({kind:`prop_inspect`,endPos:i,endTarget:s,endFov:l,duration:Vr}))},mn=()=>{if(a)return;let t=G;ke=null,G=null;let n=wr(r.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){o=!0;try{Er(r,null,!1)}finally{o=!1}}if(!t)return;Jt(),yt(),bt(),$e(),Qe=!1,Je.set(0,0),Q.clear(),Tt(!1),W=t.viewMode;let i=r.getState().reducedMotion;if(t.viewMode===`interior`){if(k(`isometric`),D.enabled=!1,J.copy(t.playerFootPos),We=t.smoothedEyeY,Y=t.yaw,X=t.pitch,Ke=t.yaw,qe=t.pitch,r.getState().viewMode!==`interior`){o=!0;try{r.setViewMode(`interior`,t.activeAreaId??`living`)}finally{o=!1}}if(i){Z=null,Rt(t.fov),Lt(),Yt(!0);return}$({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Hr,destFloorY:t.playerFootPos.y,destFootPos:t.playerFootPos,destYaw:t.yaw,destPitch:t.pitch})}else{if(k(t.viewMode),D.enabled=!0,r.getState().viewMode!==t.viewMode){o=!0;try{r.setViewMode(t.viewMode,t.activeAreaId)}finally{o=!1}}i?(Z=null,e.position.copy(t.position),D.target.copy(t.target),Rt(t.fov),e.lookAt(t.target),j()):$({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Hr})}},hn=e=>{if(a||W!==`interior`||ke!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;bt(),Z&&qt(!0);let t=_a(e.x,h.minX,h.maxX),n=_a(e.z,h.minZ,h.maxZ);et=new L(t,e.y,n),tt=0,nt.set(J.x,J.z)},gn=(e,t)=>{if(a)return;let n=Number.isFinite(e)?_a(e,-1,1):0,i=Number.isFinite(t)?_a(t,-1,1):0,o=Math.hypot(n,i);o>1?(ft=n/o,pt=i/o):(ft=n,pt=i),W===`interior`&&ke===null&&!K&&r.getState().portalModalProp===null&&(o>wi&&(Jt(),Z&&qt(!0)),Math.min(1,o)>Ci?Qe=!0:Q.has(`ShiftLeft`)||Q.has(`ShiftRight`)||(Qe=!1))},_n=()=>!K&&(ke!==null||W!==`interior`),vn=()=>{!a&&K&&Zt()},yn=()=>{K&&Zt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&qt(!0)},bn=()=>{_n()&&it===null&&rt.size===0&&Tt(!1)},xn=e=>{if(a||e.target!==t)return;K&&Zt(),bt();let n=_n(),r=e.pointerType===`touch`;r!==w&&(w=r,n&&ee(ke!==null)),r&&(rt.add(e.pointerId),rt.size>=2&&n&&Tt(!0)),n?(Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&qt(!0),it===null&&(e.pointerType!==`mouse`||e.button===0)&&(it=e.pointerId,at=e.clientX,ot=e.clientY,st=e.clientX,ct=e.clientY,lt=!1)):(e.pointerType!==`mouse`||e.button===0)&&it===null&&(it=e.pointerId,at=e.clientX,ot=e.clientY,st=e.clientX,ct=e.clientY,lt=!1,vt=r?performance.now():0)},Sn=e=>{if(a||it!==e.pointerId)return;let t=e.clientX-at,n=e.clientY-ot,r=e.clientX-st,i=e.clientY-ct;st=e.clientX,ct=e.clientY;let o=W===`interior`&&ke===null&&!K;if(!lt){if(Math.hypot(t,n)<Li)return;lt=!0,Tt(!0),o&&(Jt(),Z&&qt(!0))}if(o){let t=e.pointerType===`touch`,n=t?zi:Ri,a=r*n,o=i*n;if(Ke=Ca(Ke+a),qe=At(qe+o),t){let e=performance.now();if(Math.hypot(r,i)>=.25){let t=_a((vt>0?e-vt:16)/1e3,.008,.08),n=_a(a/t,-5.5,Hi),r=_a(o/t,-3.2,Ui);if(gt===0&&_t===0)gt=n,_t=r;else{let e=_a(1-Math.exp(-26*t),.25,.72);gt+=(n-gt)*e,_t+=(r-_t)*e}vt=e}else vt>0&&e-vt>16&&(gt*=.5,_t*=.5)}}},Cn=e=>{if(e.pointerType===`touch`&&rt.delete(e.pointerId),it===e.pointerId){let t=W===`interior`&&ke===null&&!K;e.type===`pointerup`&&e.pointerType===`touch`&&lt&&t&&!r.getState().reducedMotion&&r.getState().portalModalProp===null&&vt>0&&performance.now()-vt<Vi?(mt=Math.abs(gt)>=Bi?_a(gt,-5.5,Hi):0,ht=Math.abs(_t)>=Bi?_a(_t,-3.2,Ui):0):(mt=0,ht=0),gt=0,_t=0,vt=0,it=null,lt=!1}it===null&&rt.size===0&&Tt(!1)},wn=e=>{if(!a&&(K&&Zt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&qt(!0),W===`interior`&&ze===`third`&&ke===null&&!K&&r.getState().portalModalProp===null)){let t=E.lerp(Xi,Zi,zt());Be=_a(t+Be+e.deltaY*ea,Qi,$i)-t}},Tn=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,En=e=>{a||e.metaKey||e.ctrlKey||e.altKey||Ea(e.target)||Ea(document.activeElement)||(K&&Tn(e.code)?Zt():W===`interior`&&ke===null&&r.getState().portalModalProp===null&&(e.code===`Space`?(e.preventDefault(),e.repeat||un()):e.code===`KeyC`&&!e.repeat?nn(ze===`third`?`first`:`third`):Tn(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(Q.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(Jt(),Z&&qt(!0))))))},Dn=e=>{Q.delete(e.code)},On=()=>{Q.clear(),rt.clear(),it=null,lt=!1,Qe=!1,yt(),bt(),Tt(!1)},kn=()=>{document.hidden&&On()};D.addEventListener(`start`,yn),D.addEventListener(`end`,bn),t.addEventListener(`pointerdown`,vn,{capture:!0,passive:!0}),t.addEventListener(`wheel`,vn,{capture:!0,passive:!0}),t.addEventListener(`touchstart`,vn,{capture:!0,passive:!0}),t.addEventListener(`pointerdown`,xn,{passive:!0}),t.addEventListener(`wheel`,wn,{passive:!0}),window.addEventListener(`pointermove`,Sn,{passive:!0}),window.addEventListener(`pointerup`,Cn,{passive:!0}),window.addEventListener(`pointercancel`,Cn,{passive:!0}),window.addEventListener(`keydown`,En),window.addEventListener(`keyup`,Dn),window.addEventListener(`blur`,On),document.addEventListener(`visibilitychange`,kn);let An=r.subscribe(e=>{if(o||a)return;e.portalModalProp!==null&&(Q.size>0&&Q.clear(),yt(),bt());let t=wr(e);if(t.cinemaTourActive===!1&&K)Zt();else if(t.cinemaTourActive===!0&&!K){Qt();return}t.inspectingProp===null&&ke!==null?mn():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==ke?pn(t.inspectingProp):(e.cameraPerspective&&e.cameraPerspective!==ze&&nn(e.cameraPerspective),e.viewMode!==W&&(e.viewMode===`interior`?en(e.activeAreaId??`living`):tn(e.viewMode)))});if(W===`cutaway`){k(`cutaway`);let t=Ut(`cutaway`);e.position.copy(t.pos),D.target.copy(t.target),Rt(t.fov),D.enabled=!0,D.update()}else if(W===`interior`){let e=ga[r.getState().activeAreaId??`living`],t=Dt(e.position[0],e.floorY,e.position[2])??e.floorY;J.set(e.position[0],t,e.position[2]),We=t+yi;let n=Ta(e.target[0]-e.position[0],e.target[1]-(t+yi),e.target[2]-e.position[2]);Y=n.yaw,Ge=n.yaw,X=ze===`third`?_a(n.pitch+la,sa,ca):n.pitch,Ke=Y,qe=X,D.enabled=!1,Rt(Bt(`interior`)),Lt(0,!0),It(0,0,r.getState().reducedMotion)}else{k(`isometric`);let t=Ut(`isometric`);e.position.copy(t.pos),D.target.copy(t.target),Rt(t.fov),D.enabled=!0,D.update()}return Et(De),{avatarGroup:Re.group,update:t=>{if(a)return{cutawayFactor:De,isDragging:!1};let n=Number.isFinite(t)?_a(t,0,.05):0,i=r.getState().reducedMotion;if(!Z&&!K&&Math.abs(e.aspect-Wt)>.01&&(Wt=e.aspect,Rt(ke===null?Bt(W):Ht(Ae))),K){let t=i?Qr:Zr;je=(je+n)%t;let a=je/t;Fe=va(ba(.69,.76,a)*(1-ba(.85,.92,a))),Te.getPointAt(a,be),Ee.getPointAt(a,U);let s=zt();if(s>.001){let e=E.lerp(1,ti,s);Se.subVectors(be,U),be.copy(U).addScaledVector(Se,e)}let c=E.lerp(Bt(`isometric`),Bt(`cutaway`),Fe);if(Ne<Pe){Ne=Math.min(Pe,Ne+n);let t=Sa(Ne/Math.max(.01,Pe));e.position.lerpVectors(Ie,be,t),N.lerpVectors(Le,U,t),Rt(E.lerp(q,c,t))}else e.position.copy(be),N.copy(U),Rt(c);D.target.copy(N),e.up.set(0,1,0),e.lookAt(N);let l=((Me+a*4)%4+4)%4;o=!0;try{r.setSeasonContinuous(l)}finally{o=!1}}let s=K?Fe:+(W===`cutaway`),c=s-De;if(Math.abs(c)<5e-4?De=s:(De+=c*(1-Math.exp(-(i?44:5.5)*n)),Math.abs(s-De)<5e-4&&(De=s)),Et(De),K)return Ft(),{cutawayFactor:De,isDragging:ut};if(Z){Z.elapsed+=n;let t=va(Z.elapsed/Z.duration),r=Sa(t);if(Z.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*Z.startPos.x+i*Z.controlPos.x+a*Z.endPos.x,n*Z.startPos.y+i*Z.controlPos.y+a*Z.endPos.y,n*Z.startPos.z+i*Z.controlPos.z+a*Z.endPos.z)}else e.position.lerpVectors(Z.startPos,Z.endPos,r);N.lerpVectors(Z.startTarget,Z.endTarget,r);let a=E.lerp(Z.startFov,Z.endFov,r);if(Rt(a),Z.kind===`exterior`||Z.kind===`prop_inspect`)D.target.copy(N),e.lookAt(N);else{e.up.set(0,1,0),e.lookAt(N);let t=Ta(N.x-e.position.x,N.y-e.position.y,N.z-e.position.z);Y=t.yaw,X=t.pitch,Ke=Y,qe=X}if(t>=1){let e=Z;if(Z=null,e.kind===`exterior`)j();else if(e.kind===`prop_inspect`)A(e.endPos,e.endTarget),D.enabled=!0,j();else{J.set(e.destFootPos.x,e.destFloorY,e.destFootPos.z);let t=Dt(J.x,J.y,J.z);t!==null&&(J.y=t),We=J.y+yi,$e(),Y=e.destYaw,X=At(e.destPitch),Ke=Y,qe=X,Lt(0,!0),It(n,0,i),Yt(!0)}}else W===`interior`&&ke===null?(It(n,0,i),xt+=n,Yt(!1)):Ft();return{cutawayFactor:De,isDragging:ut}}if(ke!==null||W!==`interior`)return Ft(),D.update(),{cutawayFactor:De,isDragging:ut};let l=r.getState().portalModalProp!==null;if(!l){let e=Q.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!Q.has(`KeyQ`)-+!!e;t!==0&&(bt(),Ke=Ca(Ke+t*Ei*n))}if(mt!==0||ht!==0){if(i||l||it!==null)mt=0,ht=0;else{Ke=Ca(Ke+mt*n);let e=qe+ht*n,t=At(e);t===e?qe=e:(qe=t,ht=0);let r=Math.exp(-7.5*n);mt*=r,ht*=r,Math.abs(mt)<Bi&&(mt=0),Math.abs(ht)<Bi&&(ht=0)}}let u=0,d=0;if(Qe=!1,!l){let e=(Q.has(`KeyW`)||Q.has(`ArrowUp`)?1:0)-(Q.has(`KeyS`)||Q.has(`ArrowDown`)?1:0),t=(Q.has(`KeyD`)||Q.has(`ArrowRight`)?1:0)-(Q.has(`KeyA`)||Q.has(`ArrowLeft`)?1:0),r=e!==0||t!==0,i=Math.hypot(ft,pt);i>wi&&Jt();let a=i>(et?wi:Ti);if(r||a){let n=0,o=0,s=0,c=Q.has(`ShiftLeft`)||Q.has(`ShiftRight`),l=a&&i>Ci;if(r&&!a){let r=Math.hypot(e,t);n=e/r,o=t/r,s=c?Si:xi,Qe=c}else if(!r&&a)n=pt/i,o=ft/i,s=xa(i),Qe=l;else{let r=Math.hypot(e,t),a=e/r+pt,u=t/r+ft,d=Math.hypot(a,u);if(d>1e-4){n=a/d,o=u/d;let e=c?Si:xi,t=xa(i);s=Math.max(e,t)*Math.min(1,d),Qe=c||l}}if(s>0){let e=Math.sin(Y),t=Math.cos(Y);u=(e*n-t*o)*s,d=(t*n+e*o)*s}}else if(et){let e=et.x-J.x,t=et.z-J.z,r=Math.hypot(e,t);if(r<.22)Jt();else{let i=xi*(r<.45?_a(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!ut){let r=wa(Ke,Math.atan2(e,t));Ke=Ca(Ke+r*(1-Math.exp(-5*n)))}tt+=n,tt>=.45&&(Math.hypot(J.x-nt.x,J.z-nt.y)<.04?(Jt(),u=0,d=0):(tt=0,nt.set(J.x,J.z)))}}}if(i)Y=Ke,X=At(qe);else{let e=1-Math.exp(-22*n);Y=Ca(Y+wa(Y,Ke)*e),X=At(X+(qe-X)*e)}let f=u!==0||d!==0,p=1-Math.exp(-(i?40:f?14:16)*n);Je.x+=(u-Je.x)*p,Je.y+=(d-Je.y)*p,!f&&Je.lengthSq()<25e-6&&Je.set(0,0);let m=J.x,h=J.z;(Je.x!==0||Je.y!==0)&&kt(Je.x*n,Je.y*n);let g=n>1e-4?Math.hypot(J.x-m,J.z-h)/n:0;if(Je.length()>.08){let e=Math.atan2(Je.x,Je.y);if(i)Ge=e;else{let t=1-Math.exp(-12*n);Ge=Ca(Ge+wa(Ge,e)*t)}}n>0&&(!Ze||Ye>0||Xe!==0)&&(Xe+=Ai*n,Ye+=Xe*n,Ye<=0?(Ye=0,Xe=0,Ze=!0):Ze=!1);let _=J.y+yi,v=_-We;return Math.abs(v)<1e-4||i?We=_:We+=v*(1-Math.exp(-16*n)),Lt(n,!1),It(n,Math.min(g,Si),i),xt+=n,Yt(!1),{cutawayFactor:De,isDragging:ut}},setViewMode:tn,setCameraPerspective:nn,getCameraPerspective:rn,flyToArea:sn,flyToJapanZone:cn,startGamePlay:ln,triggerHop:un,isGrounded:dn,isSprinting:fn,enterCabin:en,exitToExterior:on,focusProp:pn,exitPropInspect:mn,startCinemaTour:Qt,stopCinemaTour:Zt,isCinemaTourActive:$t,isTransitioning:an,moveToPoint:hn,setVirtualMove:gn,getPlayerPose:()=>({position:[J.x,We+Ye,J.z],yaw:Y,pitch:X}),getCutawayFactor:()=>De,dispose:()=>{if(!a){a=!0,K=!1,ke=null,G=null,An(),D.removeEventListener(`start`,yn),D.removeEventListener(`end`,bn),t.removeEventListener(`pointerdown`,vn,!0),t.removeEventListener(`wheel`,vn,!0),t.removeEventListener(`touchstart`,vn,!0),t.removeEventListener(`pointerdown`,xn),t.removeEventListener(`wheel`,wn),window.removeEventListener(`pointermove`,Sn),window.removeEventListener(`pointerup`,Cn),window.removeEventListener(`pointercancel`,Cn),window.removeEventListener(`keydown`,En),window.removeEventListener(`keyup`,Dn),window.removeEventListener(`blur`,On),document.removeEventListener(`visibilitychange`,kn),On(),$e(),D.dispose(),Re.dispose(),Re.group.parent?.remove(Re.group),p?.geometry.dispose(),m?.geometry.dispose();for(let e=0;e<C.ownedClones.length;e++)C.ownedClones[e].dispose()}}}}function Ma(e){return e}function Na(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var Pa=6,Fa=10,Ia=30,La=36,Ra=1.6,za=.55,Ba=.55,Va=1.85,Ha=.72,Ua=.018,Wa=340,Ga=50,Ka=50,qa=.04,Ja=9,Ya=18,Xa=18,Za=28,Qa=2.35,$a=1.65,eo=3.2,to=.45,no=1.85*1.85,ro=2.2,io=.6084,ao=-.15,oo=.85,so=.45,co=.18,lo=.08,uo=0,fo=-.384,po=-.28,mo=.08,ho=.022,go=2.6,_o=null;try{_o=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{_o=null}var vo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),yo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),bo=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),xo=new D(`#f59e0b`),So=new D(`#2dd4bf`),Co=[[`Emissive_JP_Lantern_Torii_L`,`Prop_Torii_Gate`],[`Emissive_JP_Lantern_Torii_R`,`Prop_Torii_Gate`],[`Emissive_JP_Vending_Display`,`Prop_Vending_Machine`],[`Emissive_JP_Lantern_Jizo`,`Prop_Jizo_Shrine`],[`Emissive_JP_Chochin`,`Prop_Tea_Pavilion`],[`Emissive_JP_Lantern_Inari_L`,`Prop_Inari_Shrine`],[`Emissive_JP_Lantern_Inari_R`,`Prop_Inari_Shrine`],[`Emissive_JP_Lantern_Onsen`,`Prop_Onsen_Pool`],[`Emissive_JP_Onsen_Glow`,`Prop_Onsen_Pool`],[`Japan_Onsen_Water`,`Prop_Onsen_Pool`]];function wo(e,t){for(let n=0;n<e.length;n+=1)if(e[n]===t)return!0;return!1}function To(e){if(jo(e)||e instanceof se&&(e.emissiveIntensity>.2||e.alphaTest>0))return!0;let t=(e.name||``).toLowerCase();return t.includes(`sakura`)||t.includes(`blossom`)||t.includes(`maple`)||t.includes(`momiji`)||t.includes(`bamboo`)||t.includes(`pine`)||t.includes(`foliage`)||t.includes(`water`)||t.includes(`glass`)||t.includes(`emissive`)}function Eo(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Do(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function Oo(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function ko(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Ao(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function jo(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function Mo(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==w.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==w.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function No(t,n,r,i,a,o){let s=o?.japanWorld??null,c=o?.gameStore??null,l=o?.onNearbyJapanPropChange,u=!1,d=null,p=null,m=null,h=null,g=null;r.root.updateWorldMatrix(!0,!0),s?.root.updateWorldMatrix(!0,!0);let _=new Set(r.emissiveMeshes),v=new Map,y=new Map,b=new Set,x=[],S=[],C=new Map,w=[],T=(e,t)=>{if(b.has(e))return;b.add(e),v.set(e,t);let n=y.get(t);n||(n=[],y.set(t,n)),n.push(e)};for(let e of ge){let t=e.nodeName,n=r.props[t],i=new Map,a=[],o=new Set;n&&n.traverse(e=>{if(!(e instanceof O)||(T(e,t),_.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof se)||jo(e))return e;let n=i.get(e);if(n||(n=Mo(e,t),i.set(e,n),x.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(S.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(S.push({mesh:e,material:n}),e.material=t)}});let s={propName:t,entries:a,tint:yo.has(t)?So:xo,weight:0,dirty:!1};C.set(t,s),w.push(s)}for(let e of r.emissives.hearth)T(e,`Prop_Fireplace`);for(let e of r.emissives.flames)T(e,`Prop_Fireplace`);for(let e of r.emissives.dimmerHalo)T(e,`Prop_Main_Dimmer`);let D=r.root.getObjectByName(`Dimmer_Backplate`);D&&D.traverse(e=>{e instanceof O&&T(e,`Prop_Main_Dimmer`)});let k=new Map,A=new Map,j=new Set,te=[],M=new Map,N=[],P=(e,t)=>{if(j.has(e))return;j.add(e),k.set(e,t);let n=A.get(t);n||(n=[],A.set(t,n)),n.push(e)};if(s){for(let e of Se){let t=e.nodeName,n=s.props[t],r=new Map,i=[],a=new Set;n&&n.traverse(e=>{if(!(e instanceof O)||e.name.startsWith(`Col_`)||(P(e,t),e.name.startsWith(`Emissive_`)||e.name===`Japan_Onsen_Water`||e.name===`Japan_Koi_Pond_Water`||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,o=e=>{if(!(e instanceof se)||To(e))return e;let n=r.get(e);if(n||(n=Mo(e,t),r.set(e,n),x.push(n)),!a.has(n)){a.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,o=e.clone().multiplyScalar(t);i.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:o})}return n};if(Array.isArray(n)){let t=!1,r=n.map(e=>{let n=o(e);return n!==e&&(t=!0),n});t&&(S.push({mesh:e,material:n}),e.material=r)}else if(n){let t=o(n);t!==n&&(S.push({mesh:e,material:n}),e.material=t)}}),te.push({propName:t,entries:i,tint:t===`Prop_Onsen_Pool`?So:xo,weight:0,dirty:!1})}for(let e=0;e<Co.length;e+=1){let[t,n]=Co[e],r=s.root.getObjectByName(t);r&&r.traverse(e=>{e instanceof O&&P(e,n)})}for(let e=0;e<be.length;e+=1){let t=s.root.getObjectByName(`Collectible_Crane_${e}`);if(!t)continue;let n=[];t.traverse(t=>{t instanceof O&&(M.set(t,e),n.push(t))}),n.length>0&&N.push({index:e,node:t,meshes:n})}}let F=new Set,ae=[],I=[],oe=r.groups.Col_Walkable;if(oe&&oe.traverse(e=>{e instanceof O&&(ae.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&F.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&I.push(e))}),s){for(let e=0;e<s.floorColliderMeshes.length;e+=1){let t=s.floorColliderMeshes[e];F.has(t)||(F.add(t),ae.push(t))}for(let e=0;e<s.blockerColliderMeshes.length;e+=1){let t=s.blockerColliderMeshes[e];F.has(t)||ae.push(t)}}let R=r.groups.Roof_Detachable,ce=[];R&&R.traverse(e=>{e instanceof O&&ce.push(e)});let le=new e(.1,.16,28),z=new ee({color:6809849,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,side:2}),B=new O(le,z);B.name=`Floor_Tap_Ripple`,B.rotation.x=-Math.PI/2,B.visible=!1,B.castShadow=!1,B.receiveShadow=!1,B.renderOrder=12,B.frustumCulled=!1,(r.root.parent??r.root).add(B);let ue=za,de=!1,fe=e=>{B.position.set(e.x,e.y+Ua,e.z),B.scale.setScalar(Ba),z.opacity=Ha,B.visible=!0,ue=0,de=!0},V=(e,t,n)=>{if(!de)return;if(t!==`interior`){de=!1,B.visible=!1,z.opacity=0;return}let r=n?za*.5:za;ue+=e;let i=Eo(ue/r);if(i>=1){de=!1,B.visible=!1,z.opacity=0;return}let a=1-i,o=1-a*a*a,s=E.lerp(Ba,Va,o);B.scale.setScalar(s),z.opacity=Ha*(1-i)*(1-i*.35)},pe=new Map,me=new L(..._e.Prop_Front_Door.position),he=new L(..._e.Prop_Patio_Door.position);for(let e of ge)if(e.nodeName===`Prop_Front_Door`)pe.set(e.nodeName,[me]);else if(e.nodeName===`Prop_Patio_Door`)pe.set(e.nodeName,[he]);else if(e.nodeName===`Prop_Fireplace`)pe.set(e.nodeName,[new L(H.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=H.gardenBollards.map(e=>new L(e.position[0],e.lampY,e.position[2]));pe.set(e.nodeName,t.length>0?t:[new L(...e.position)])}else pe.set(e.nodeName,[new L(...e.position)]);let ve=r.props.Prop_Front_Door??null,ye=r.props.Prop_Patio_Door??null,xe=r.props.Prop_Main_Dimmer??null,U=r.props.Prop_Atrium_Pendant??null,Ce=r.props.Prop_String_Lights??null,we=r.propAnimNodes,{vinylPlatter:Te,pillBoxLid:Ee,weatherAnemometer:W,blindSlats:De}=r.propAnimNodes,Oe=we.vinylTonearm??r.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,ke=we.clockHandHour??r.root.getObjectByName(`Clock_Hand_Hour`)??null,G=we.clockHandMinute??r.root.getObjectByName(`Clock_Hand_Minute`)??null,Ae=we.clockHandSecond??r.root.getObjectByName(`Clock_Hand_Second`)??null,K=[];if(Ce){let e=[];Ce.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];K.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let je=_e.Prop_Front_Door,Me=je.animation.pivot,Ne=ve?ve.rotation.y:0,Pe=je.animation.range[0],Fe=je.animation.range[1],Ie=Math.hypot(je.position[0]-Me[0],je.position[2]-Me[2]),Le=_e.Prop_Patio_Door,q=ye?ye.position.x:Le.animation.pivot[0],Re=Le.animation.range[0],ze=Le.animation.range[1],Be=Le.position[0],Ve=_e.Prop_Main_Dimmer.animation.range[1],He=xe?xe.rotation.x:0,Ue=_e.Prop_Loft_Blinds.animation.range[1],J=_e.Prop_Pill_Box.animation.range[0],We=_e.Prop_Pill_Box.animation.range[1],Y=Ee?Ee.rotation.x:0,Ge=_e.Prop_Vinyl_Player.animation.range[1],X=U?U.rotation.x:0,Ke=U?U.rotation.z:0,qe=i.getState(),Je=Ma(qe),Ye=qe.vinylPlaying||qe.audioEnabled,Xe=qe.frontDoorOpen?Fe:Pe,Ze=qe.patioDoorOpen?ze:Re,Qe=Eo(qe.mainLightDimmer)*Ve,$e=Ye?fo:uo,et=Ye?qe.reducedMotion?1:Ge:0,tt=qe.pillTakenToday||qe.portalModalProp===`Prop_Pill_Box`?We:J,nt=Je.atriumPendantOn??!0,Z=1,Q=0,rt=0,it=0,at=0,ot=()=>{i.getState().reducedMotion||(Z=-Z,rt+=.044*Z,at-=.022*Z)},st=-1,ct={hour:0,minute:0,second:0,subSecond:0},lt=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(ct.subSecond=(e-t*1e3)/1e3,t!==st){st=t;let n=!1;if(_o)try{let t=_o.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(ct.hour=e%24,ct.minute=r%60,ct.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;ct.hour=Math.floor(e/3600),ct.minute=Math.floor(e%3600/60),ct.second=e%60}}return ct},ut=(e,t)=>{if(!ke&&!G&&!Ae)return;let n=lt(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;ke&&ke.rotation.set(-c,0,0),G&&G.rotation.set(-s,0,0),Ae&&Ae.rotation.set(-o,0,0)},dt=Eo(qe.loftBlindsOpen),ft=De.map(e=>({node:e,baseY:e.position.y,openProgress:dt}));(()=>{ve&&(ve.rotation.y=Ne+Xe,me.set(Me[0]+Ie*Math.cos(Xe),je.position[1],Me[2]-Ie*Math.sin(Xe))),ye&&(ye.position.x=q+Ze,he.set(Be+Ze,Le.position[1],Le.position[2])),xe&&(xe.rotation.x=He+Qe),Oe&&(Oe.rotation.y=$e),Ee&&(Ee.rotation.x=Y+tt);for(let e=0;e<ft.length;e+=1){let t=ft[e];t.node.rotation.x=E.lerp(Ue,lo,t.openProgress),t.node.position.y=t.baseY*(1-co*t.openProgress)}ut(Je.clockSmoothSweep??!0,qe.reducedMotion)})();let pt=new f,mt=new ne,ht=[],gt=[],_t=[],vt=new L,yt=new L,bt=new L,xt=new L,St=new ie,Ct=new L,wt=new L,Tt=new L,Et=new L,Dt=new L,Ot=new L,kt=new L,At=new L,jt={kind:`none`,cabinProp:null,japanProp:null,craneIndex:-1,distance:1/0},Mt={kind:`none`,cabinProp:null,japanProp:null,craneIndex:-1,distance:1/0},Nt={Prop_Atrium_Pendant:.08,Prop_String_Lights:.05,Prop_Weather_Station:.08,Prop_Wall_Clock:.06,Prop_Vinyl_Player:.06},Pt=(e,t,n)=>{let r=e.geometry;r.boundingBox||r.computeBoundingBox(),r.boundingBox?(t.copy(r.boundingBox).applyMatrix4(e.matrixWorld),n>0&&t.expandByScalar(n)):t.makeEmpty()},Ft=[],It=new Map,Lt=[],Rt={Prop_Shishi_Odoshi:.28,Prop_Inari_Shrine:.28},zt=e=>{e.rootBox.makeEmpty();for(let t=0;t<e.entries.length;t+=1){let n=e.entries[t];n.mesh.updateWorldMatrix(!0,!1),Pt(n.mesh,n.box,e.padMeters),n.box.isEmpty()||e.rootBox.union(n.box)}e.boxDirty=!1};r.root.updateMatrixWorld(!0);for(let[e,t]of y){if(t.length===0)continue;let n=Nt[e]??0,r=Array(t.length),i=new re;for(let e=0;e<t.length;e+=1){let a=t[e],o=new re;Pt(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}let a={propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1};Ft.push(a),It.set(e,a)}if(s){s.root.updateMatrixWorld(!0);for(let[e,t]of A){if(t.length===0)continue;let n=Rt[e]??.08,r=Array(t.length),i=new re;for(let e=0;e<t.length;e+=1){let a=t[e],o=new re;Pt(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}Lt.push({propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1})}}let Bt=e=>{let t=It.get(e);t&&(t.boxDirty=!0)},Vt=0,Ht=0,Ut=0,Wt=0,Gt=()=>{let e=n.getBoundingClientRect();Vt=e.left,Ht=e.top,Ut=e.width,Wt=e.height};Gt();let Kt=null;typeof ResizeObserver<`u`&&(Kt=new ResizeObserver(()=>{u||Gt()}),Kt.observe(n)),typeof window<`u`&&window.addEventListener(`resize`,Gt,{passive:!0});let $=new Set,qt=null,Jt=0,Yt=0,Xt=0,Zt=!1,Qt=0,$t=!1,en=0,tn=0,nn=null,rn=0,an=0,on=!1,sn=!1,cn=`isometric`,ln=null,un=Xe,dn=Ze,fn=0,pn=()=>{if(!c)return!1;let e=c.getState();return e.passportOpen||e.omikujiModalOpen},mn=e=>{h!==e&&(h=e,l?.(e))},hn=(e,t,r)=>{(d!==e||m!==t||g!==r)&&(d=e,m=t,g=r,n.style.cursor=e!==null||t!==null||r!==null?`pointer`:``)},gn=()=>{hn(null,null,null)},_n=(e,t)=>(Ut<=0||Wt<=0)&&(Gt(),Ut<=0||Wt<=0)?!1:(mt.set((e-Vt)/Ut*2-1,-((t-Ht)/Wt)*2+1),!0),vn=(e,n,r,i,a)=>{if(jt.kind=`none`,jt.cabinProp=null,jt.japanProp=null,jt.craneIndex=-1,jt.distance=1/0,Ft.length===0&&Lt.length===0&&N.length===0||!_n(e,n))return jt;let o=!Number.isFinite(r)||!Number.isFinite(i)?1/0:Math.max(r,i);pt.near=0,pt.far=o,pt.setFromCamera(mt,t);let l=Number.isFinite(r)?r*r:1/0,u=Number.isFinite(i)?i*i:1/0,d=pt.ray;_t.length=0;for(let e=0;e<Ft.length;e+=1){let t=Ft[e];if(t.boxDirty&&zt(t),!d.intersectBox(t.rootBox,Ct)||l<1/0&&Ct.distanceToSquared(d.origin)>l)continue;let n=t.entries;if(n.length===1)_t.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];d.intersectBox(t.box,Ct)&&(l<1/0&&Ct.distanceToSquared(d.origin)>l||_t.push(t.mesh))}}for(let e=0;e<Lt.length;e+=1){let t=Lt[e];if(t.boxDirty&&zt(t),!d.intersectBox(t.rootBox,Ct)||u<1/0&&Ct.distanceToSquared(d.origin)>u)continue;let n=t.entries;if(n.length===1)_t.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];d.intersectBox(t.box,Ct)&&(u<1/0&&Ct.distanceToSquared(d.origin)>u||_t.push(t.mesh))}}if(s&&N.length>0){let e=c?c.getState().collectedCranes:null,t=s.cranePositions;for(let n=0;n<N.length;n+=1){let r=N[n];if(e&&wo(e,r.index)||!Ao(r.node))continue;let a=t[r.index]??be[r.index].position;if(At.set(a[0],a[1],a[2]),!(u<1/0&&At.distanceToSquared(d.origin)>(i+.85)*(i+.85))&&!(d.distanceSqToPoint(At)>io))for(let e=0;e<r.meshes.length;e+=1){let t=r.meshes[e];t.updateWorldMatrix(!0,!1),_t.push(t)}}}if(_t.length===0)return jt;ht.length=0,pt.intersectObjects(_t,!1,ht);for(let e=0;e<ht.length;e+=1){let t=ht[e],n=v.get(t.object);if(n){if(t.distance>r)continue;if(a&&!bo.has(n)&&I.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(pt.near=.05,pt.far=t.distance-e,gt.length=0,pt.intersectObjects(I,!1,gt),gt.length>0))continue}return jt.kind=`cabin`,jt.cabinProp=n,jt.distance=t.distance,jt}let o=M.get(t.object);if(o!==void 0){if(t.distance>i||!Ao(t.object)||c&&wo(c.getState().collectedCranes,o)||a&&I.length>0&&t.distance>.24&&(pt.near=.05,pt.far=t.distance-.12,gt.length=0,pt.intersectObjects(I,!1,gt),gt.length>0))continue;return jt.kind=`crane`,jt.craneIndex=o,jt.distance=t.distance,jt}let s=k.get(t.object);if(s){if(t.distance>i||!Ao(t.object)||a&&I.length>0&&t.distance>.24&&(pt.near=.05,pt.far=t.distance-.12,gt.length=0,pt.intersectObjects(I,!1,gt),gt.length>0))continue;return jt.kind=`japan`,jt.japanProp=s,jt.distance=t.distance,jt}}return jt},yn=(e,n)=>{if(!_n(e,n))return null;let r=ae.length>0?ae:null;if(!r||(pt.near=.05,pt.far=s?Za:Xa,pt.setFromCamera(mt,t),ht.length=0,pt.intersectObjects(r,!1,ht),ht.length===0))return null;let i=ht[0];return!(i.object instanceof O)||F.size>0&&!F.has(i.object)||i.face&&(St.getNormalMatrix(i.object.matrixWorld),xt.copy(i.face.normal).applyMatrix3(St).normalize(),xt.y<so)?null:i.point.clone()},bn=(e,t,n,r=.12)=>I.length===0||n<=r+.06?!1:(pt.near=.05,pt.far=Math.max(.06,n-r),pt.set(e,t),gt.length=0,pt.intersectObjects(I,!1,gt),gt.length>0),xn=(e,t,n)=>!R||!R.visible||ce.length===0||n<=.24?!1:(pt.near=.05,pt.far=Math.max(.06,n-.16),pt.set(e,t),gt.length=0,pt.intersectObjects(ce,!1,gt),gt.length>0),Sn=(e,n,r,i,a)=>{if(Mt.kind=`none`,Mt.cabinProp=null,Mt.japanProp=null,Mt.craneIndex=-1,Mt.distance=1/0,Ft.length===0&&Lt.length===0&&N.length===0||(Ut<=0||Wt<=0)&&(Gt(),Ut<=0||Wt<=0))return Mt;t.updateMatrixWorld(),t.getWorldPosition(vt),t.getWorldDirection(yt);let o=Number.isFinite(r)?r:La,l=Number.isFinite(i)?i:La*1.4,u=t.near,d=1/0;for(let r=0;r<Ft.length;r+=1){let i=Ft[r];if(i.boxDirty&&zt(i),i.rootBox.isEmpty())continue;let s=bo.has(i.propName),c=i.propName===`Prop_Fireplace`?.58:.14,l=i.entries;for(let r=0;r<l.length;r+=1){let f=l[r],p=f.box;if(p.isEmpty()||!Ao(f.mesh))continue;p.getCenter(Et),p.getSize(Dt);let m=Dt.length()*.5;kt.subVectors(Et,vt);let h=kt.length();if(h-m>o||kt.dot(yt)+m<u)continue;let g=p.min.x,_=p.min.y,v=p.min.z,y=p.max.x,b=p.max.y,x=p.max.z,S=1/0,C=1/0,w=-1/0,T=1/0,E=-1/0,ee=0;for(let r=0;r<=8;r+=1){if(r===0)Ot.copy(Et);else{let e=r-1;Ot.set(e&1?y:g,e&2?b:_,e&4?x:v)}if((Ot.x-vt.x)*yt.x+(Ot.y-vt.y)*yt.y+(Ot.z-vt.z)*yt.z<u||(Ot.project(t),Ot.z<-1||Ot.z>1))continue;let i=Vt+(Ot.x*.5+.5)*Ut,a=Ht+(-Ot.y*.5+.5)*Wt,o=i-e,s=a-n,c=o*o+s*s;c<S&&(S=c),r>0&&(ee+=1,i<C&&(C=i),i>w&&(w=i),a<T&&(T=a),a>E&&(E=a))}let D=Math.max(Dt.x,Dt.y,Dt.z);if(ee===8&&D<=Ra&&w-C<Ut*.65&&E-T<Wt*.65){let t=e<C?C:e>w?w:e,r=n<T?T:n>E?E:n,i=t-e,a=r-n,o=i*i+a*a;o<S&&(S=o)}if(S>900)continue;let O=Math.sqrt(S),k=Math.max(0,h-m*.5),A=k+O/Ia*.45;A>=d||!s&&h>.18&&(kt.divideScalar(h),bn(vt,kt,h,c)||a&&xn(vt,kt,h))||(d=A,Mt.kind=`cabin`,Mt.cabinProp=i.propName,Mt.japanProp=null,Mt.craneIndex=-1,Mt.distance=k)}}if(s&&N.length>0){let r=c?c.getState().collectedCranes:null,i=s.cranePositions;for(let a=0;a<N.length;a+=1){let o=N[a];if(r&&wo(r,o.index)||!Ao(o.node))continue;let s=i[o.index]??be[o.index].position;Et.set(s[0],s[1],s[2]),kt.subVectors(Et,vt);let c=kt.length();if(c>l||kt.dot(yt)<u||(Ot.copy(Et).project(t),Ot.z<-1||Ot.z>1))continue;let f=Vt+(Ot.x*.5+.5)*Ut,p=Ht+(-Ot.y*.5+.5)*Wt,m=f-e,h=p-n,g=m*m+h*h;if(g>900)continue;let _=c+Math.sqrt(g)/Ia*.45;_>=d||c>.24&&(kt.divideScalar(c),bn(vt,kt,c,.14))||(d=_,Mt.kind=`crane`,Mt.cabinProp=null,Mt.japanProp=null,Mt.craneIndex=o.index,Mt.distance=c)}}for(let r=0;r<Lt.length;r+=1){let i=Lt[r];if(i.boxDirty&&zt(i),i.rootBox.isEmpty())continue;let a=i.entries;for(let r=0;r<a.length;r+=1){let o=a[r],s=o.box;if(s.isEmpty()||!Ao(o.mesh))continue;s.getCenter(Et),s.getSize(Dt);let c=Dt.length()*.5;kt.subVectors(Et,vt);let f=kt.length();if(f-c>l||kt.dot(yt)+c<u)continue;let p=s.min.x,m=s.min.y,h=s.min.z,g=s.max.x,_=s.max.y,v=s.max.z,y=1/0;for(let r=0;r<=8;r+=1){if(r===0)Ot.copy(Et);else{let e=r-1;Ot.set(e&1?g:p,e&2?_:m,e&4?v:h)}if((Ot.x-vt.x)*yt.x+(Ot.y-vt.y)*yt.y+(Ot.z-vt.z)*yt.z<u||(Ot.project(t),Ot.z<-1||Ot.z>1))continue;let i=Vt+(Ot.x*.5+.5)*Ut,a=Ht+(-Ot.y*.5+.5)*Wt,o=i-e,s=a-n,c=o*o+s*s;c<y&&(y=c)}if(y>900)continue;let b=Math.sqrt(y),x=Math.max(0,f-c*.5),S=x+b/Ia*.45;S>=d||f>.24&&(kt.divideScalar(f),bn(vt,kt,f,.14))||(d=S,Mt.kind=`japan`,Mt.cabinProp=null,Mt.japanProp=i.propName,Mt.craneIndex=-1,Mt.distance=x)}}return Mt},Cn=e=>{a?.onInspectProp&&(an=performance.now(),Na(i,e),a.onPlaySfx?.(`click`),a.onInspectProp(e))},wn=e=>{if(!u){if(vo.has(e))Na(i,e),i.setState({portalModalProp:e,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onOpenPortal?.(e),a?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:i.toggleProp(e),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(e);return;case`Prop_Patio_Door`:i.toggleProp(e),a?.onPlaySfx?.(`glass_slide`),a?.onFocusProp?.(e);return;case`Prop_Fireplace`:{i.toggleProp(e);let t=Ma(i.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;a?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),a?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{i.toggleProp(e);let t=i.getState().audioEnabled;a?.onToggleAudio?.(t),a?.onPlaySfx?.(`vinyl_drop`),a?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:i.toggleProp(e),a?.onPlaySfx?.(`espresso_brew`),a?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:i.toggleProp(e),a?.onPlaySfx?.(`water_ripple`),a?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:i.toggleProp(e),a?.onPlaySfx?.(`mirror_touch`),a?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:i.toggleProp(e),a?.onPlaySfx?.(`blinds`),a?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:i.toggleProp(e),a?.onPlaySfx?.(`chime`),a?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{i.toggleProp(e);let t=Ma(i.getState()).atriumPendantOn;t!==void 0&&(nt=t),ot(),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:i.toggleProp(e),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Weather_Station`:Na(i,e),i.setState({openCardAreaId:`deck`,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},Tn=e=>{if(u||!c)return!1;let t=c.getState().matsuriFestivalUnlocked;return c.collectCrane(e)?(s?.triggerCraneBurst(e),a?.onPlaySfx?.(`crane_collect`),!t&&c.getState().matsuriFestivalUnlocked&&a?.onPlaySfx?.(`matsuri_fanfare`),!0):!1},En=e=>{if(u)return;let t=c?c.getState().matsuriFestivalUnlocked:!1;switch(e){case`Prop_Torii_Gate`:c?.toggleLanterns(),a?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Vending_Machine`:c?.dispenseVendingDrink(),a?.onPlaySfx?.(`vending_clunk`);break;case`Prop_Jizo_Shrine`:c?.offerJizoBlessing(),a?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Tea_Pavilion`:c?.triggerMatchaBrew(),a?.onPlaySfx?.(`matcha_whisk`);break;case`Prop_Shishi_Odoshi`:s?.triggerShishiClack(),c?.triggerShishiClack(),a?.onPlaySfx?.(`shishi_clack`);break;case`Prop_Inari_Shrine`:s?.triggerSuzuBell(),c?.drawOmikuji(),a?.onPlaySfx?.(`suzu_bell`);break;case`Prop_Ema_Board`:c?.hangEma(),a?.onPlaySfx?.(`stamp_hanko`);break;case`Prop_Onsen_Pool`:c?.soakOnsen(),a?.onPlaySfx?.(`onsen_splash`);break;default:return e}c&&!t&&c.getState().matsuriFestivalUnlocked&&a?.onPlaySfx?.(`matsuri_fanfare`)},Dn=()=>{if(u)return!1;let e=i.getState(),t=Ma(e).inspectingProp??null;return e.viewMode===`interior`&&t===null&&Ln(e.viewMode,t,!0),h===null?p!==null&&(wn(p),!0):(En(h),!0)},On=(e,t)=>!!($.size>0||qt!==null||e.portalModalProp!==null||t.cinemaTourActive||pn()||typeof document<`u`&&document.body.classList.contains(`is-dragging`)),kn=e=>{u||e.target!==n||(e.pointerType!==`mouse`||e.button===0)&&($t=!1,$.add(e.pointerId),$.size>1?(Zt=!0,qt=null,gn()):(qt=e.pointerId,Jt=e.clientX,Yt=e.clientY,Xt=0,Zt=!1))},An=e=>{if(u)return;if(qt!==null&&e.pointerId===qt){let t=Math.hypot(e.clientX-Jt,e.clientY-Yt);t>Xt&&(Xt=t);let n=e.pointerType===`touch`?Fa:Pa;Xt>=n&&($t=!1,gn());return}if(e.target!==n){$t=!1,gn();return}if(e.pointerType===`touch`||$.size>0||e.buttons&31||typeof document<`u`&&document.body.classList.contains(`is-dragging`)){$t=!1,($.size>0||e.buttons&31)&&gn();return}let t=i.getState(),r=Ma(t);t.portalModalProp!==null||r.cinemaTourActive||pn()?($t=!1,gn()):(en=e.clientX,tn=e.clientY,$t=!0)},jn=e=>{if(u)return;let t=$.delete(e.pointerId),r=qt!==null&&e.pointerId===qt;if(!t&&!r)return;let o=Zt,s=r?Math.max(Xt,Math.hypot(e.clientX-Jt,e.clientY-Yt)):1/0;r&&(qt=null),$.size===0&&(Zt=!1);let c=e.pointerType===`touch`?Fa:Pa;if(!r||o||e.target!==n||s>=c)return;let l=i.getState();if(l.portalModalProp!==null||pn())return;let d=Ma(l).inspectingProp??null,f=l.viewMode===`interior`,p=f&&d===null?Ja:1/0,m=f&&d===null?Ya:1/0,h=vn(e.clientX,e.clientY,p,m,f&&d===null);if(h.kind===`none`&&(e.pointerType===`touch`||ko())&&(h=Sn(e.clientX,e.clientY,p,m,l.viewMode===`isometric`&&d===null)),h.kind===`crane`&&h.craneIndex>=0)nn=null,rn=0,Tn(h.craneIndex);else if(h.kind===`japan`&&h.japanProp!==null)nn=null,rn=0,En(h.japanProp);else if(h.kind===`cabin`&&h.cabinProp!==null){let t=h.cabinProp,n=performance.now();if(e.shiftKey&&a?.onInspectProp||a?.onInspectProp&&nn===t&&n-rn<=Wa){nn=null,rn=0,Cn(t);return}if(nn=t,rn=n,t===`Prop_Front_Door`&&d!==`Prop_Front_Door`&&(l.viewMode===`isometric`||l.viewMode===`cutaway`)){Na(i,`Prop_Front_Door`),l.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`);return}wn(t)}else if(nn=null,rn=0,l.viewMode===`interior`&&d===null&&a?.onTapFloor){let t=yn(e.clientX,e.clientY);t&&(fe(t),a.onTapFloor(t))}},Mn=e=>{if(u||e.target!==n||!a?.onInspectProp||performance.now()-an<400)return;let t=i.getState();if(t.portalModalProp!==null||pn())return;let r=Ma(t).inspectingProp??null,o=t.viewMode===`interior`,s=o&&r===null?Ja:1/0,c=o&&r===null?Ya:1/0,l=vn(e.clientX,e.clientY,s,c,o&&r===null);l.kind===`cabin`&&l.cabinProp!==null&&(e.preventDefault(),Cn(l.cabinProp))},Nn=e=>{let t=$.delete(e.pointerId),n=qt===e.pointerId;(t||n)&&($t=!1,n&&(qt=null),$.size===0&&(Zt=!1),gn())},Pn=()=>{$t=!1,gn()},Fn=()=>{$t=!1,$.clear(),qt=null,Zt=!1,gn()},In=e=>{if(u||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||Oo(e.target)||Oo(document.activeElement))return;let t=i.getState();if(t.portalModalProp!==null||pn())return;let n=Ma(t),r=n.inspectingProp??null;if(t.viewMode===`interior`&&r===null){Dn()&&e.preventDefault();return}if(t.viewMode!==`interior`&&r===null&&$t&&!On(t,n)){$t=!1,Qt=performance.now();let e=vn(en,tn,1/0,1/0,!1);hn(e.kind===`cabin`?e.cabinProp:null,e.kind===`japan`?e.japanProp:null,e.kind===`crane`?e.craneIndex:null)}if(r===null){if(g!==null){e.preventDefault(),Tn(g);return}if(m!==null){e.preventDefault(),En(m);return}}let o=r??d;o&&(e.preventDefault(),o===`Prop_Front_Door`&&r!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(Na(i,`Prop_Front_Door`),t.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`)):wn(o))};n.addEventListener(`pointerdown`,kn),n.addEventListener(`pointermove`,An),window.addEventListener(`pointerup`,jn),n.addEventListener(`dblclick`,Mn),window.addEventListener(`pointercancel`,Nn),n.addEventListener(`pointerleave`,Pn),window.addEventListener(`blur`,Fn),window.addEventListener(`keydown`,In);let Ln=(e,n,r=!1)=>{if(e!==`interior`||n!==null){sn=!1,cn=e,ln=n,fn=0,p!==null&&(p=null),mn(null),i.getState().nearbyProp!==null&&i.setState({nearbyProp:null});return}let a=i.getState().playerPos;vt.set(a[0],a[1],a[2]),t.getWorldDirection(yt);let o=!sn||cn!==e||ln!==n||un!==Xe||dn!==Ze,c=sn?vt.distanceToSquared(wt):1/0,l=sn?yt.distanceToSquared(Tt):1/0;if(!r&&!o){if(c<1e-6&&l<1e-6)return;let e=performance.now();if(c<qa&&l<qa&&e-fn<Ka)return}fn=performance.now(),sn=!0,cn=e,ln=n,un=Xe,dn=Ze,wt.copy(vt),Tt.copy(yt);let u=null,d=1/0;for(let e=0;e<ge.length;e+=1){let t=ge[e],n=pe.get(t.nodeName);if(!n||n.length===0)continue;let r=Math.max(t.interactionRadius,Qa),i=r*r,a=bo.has(t.nodeName);for(let e=0;e<n.length;e+=1){let r=n[e];if(Math.abs(r.y-vt.y)>$a)continue;let o=vt.distanceToSquared(r);if(o>i)continue;let s=Math.sqrt(o),c=1;if(s>1e-4&&(bt.subVectors(r,vt).divideScalar(s),c=yt.dot(bt),c<ao))continue;let l=s-Math.max(0,c)*oo;l>=d||!a&&s>.25&&bn(vt,bt,s)||(d=l,u=t.nodeName)}}p=u,i.getState().nearbyProp!==u&&i.setState({nearbyProp:u});let f=null;if(s){let e=1/0,t=vt.x,n=vt.y,r=vt.z;for(let i=0;i<Se.length;i+=1){let a=Se[i],o=a.position[0],s=a.position[1],c=a.position[2];if(Math.abs(n-s)>eo)continue;let l=o-t,u=c-r,d=l*l+u*u,p=a.interactionRadius;if(d>p*p)continue;let m=Math.sqrt(d),h=0;m>1e-4&&(h=(l*yt.x+u*yt.z)/m);let g=m-Math.max(0,h)*to;g>=e||(e=g,f=a.nodeName)}}mn(f)},Rn=e=>{if(e!==`interior`||!c||!s)return;let t=c.getState().collectedCranes,n=be.length;if(t.length>=n)return;let r=i.getState().playerPos,a=r[0],o=r[1],l=r[2],u=s.cranePositions;for(let e=0;e<n;e+=1){if(wo(t,e))continue;let n=u[e]??be[e].position,r=n[0]-a,i=n[2]-l;if(!(r*r+i*i>no)&&!(Math.abs(n[1]-o)>ro)&&Tn(e))return}},zn=(e,t,n)=>{if(!on&&d===null&&p===null&&m===null&&h===null)return;let r=n?.24:Math.sin(t*4.5)*.14+.22,i=!1;for(let t=0;t<w.length;t+=1){let a=w[t];if(a.entries.length===0)continue;let o=+(a.propName===d||a.propName===p);if(a.weight!==0||o!==0||a.dirty){if(a.weight=Do(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}for(let t=0;t<te.length;t+=1){let a=te[t];if(a.entries.length===0)continue;let o=+(a.propName===m||a.propName===h);if(a.weight!==0||o!==0||a.dirty){if(a.weight=Do(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*.72*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}on=i},Bn=(e,t)=>{let n=i.getState(),r=Ma(n),a=n.reducedMotion,o=i.getSeasonWeights(),s=n.frontDoorOpen?Fe:Pe;Xe!==s&&(Xe=Do(Xe,s,6.2,e,a),ve&&(ve.rotation.y=Ne+Xe,me.set(Me[0]+Ie*Math.cos(Xe),je.position[1],Me[2]-Ie*Math.sin(Xe)),Bt(`Prop_Front_Door`)));let c=n.patioDoorOpen?ze:Re;Ze!==c&&(Ze=Do(Ze,c,5.8,e,a),ye&&(ye.position.x=q+Ze,he.set(Be+Ze,Le.position[1],Le.position[2]),Bt(`Prop_Patio_Door`)));let l=Eo(n.mainLightDimmer)*Ve;Qe!==l&&(Qe=Do(Qe,l,11,e,a),xe&&(xe.rotation.x=He+Qe,Bt(`Prop_Main_Dimmer`)));let u=Eo(n.loftBlindsOpen),d=ft.length,f=!1;for(let t=0;t<d;t+=1){let n=ft[t];if(n.openProgress===u)continue;f=!0;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=Do(n.openProgress,u,r,e,a),n.node.rotation.x=E.lerp(Ue,lo,n.openProgress),n.node.position.y=n.baseY*(1-co*n.openProgress)}f&&Bt(`Prop_Loft_Blinds`),n.vinylPlaying||n.audioEnabled?($e!==fo&&($e=Do($e,fo,5.4,e,a),Oe&&(Oe.rotation.y=$e,Bt(`Prop_Vinyl_Player`))),et=Do(et,Oe===null||$e<po?a?1:Ge:0,3.8,e,a)):(et>0&&(et=Do(et,0,5.2,e,a),et<.015&&(et=0)),(Te===null||et<=mo)&&$e!==uo&&($e=Do($e,uo,5,e,a),Oe&&(Oe.rotation.y=$e,Bt(`Prop_Vinyl_Player`)))),Te&&et>1e-4&&(Te.rotation.y=(Te.rotation.y-et*e)%(Math.PI*2));let p=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?We:J;if(tt!==p&&(tt=Do(tt,p,8.5,e,a),Ee&&(Ee.rotation.x=Y+tt,Bt(`Prop_Pill_Box`))),W){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;W.rotation.y=(W.rotation.y+s*e)%(Math.PI*2)}if(ut(r.clockSmoothSweep??!0,a),U){let n=r.atriumPendantOn;if(n!==void 0&&n!==nt&&(nt=n,ot()),a)Q=0,rt=0,it=0,at=0,U.rotation.z=Ke,U.rotation.x=X;else{if(Math.abs(Q)>1e-5||Math.abs(rt)>1e-5||Math.abs(it)>1e-5||Math.abs(at)>1e-5){let t=-11*Q-go*rt,n=-11*it-go*at;rt+=t*e,at+=n*e,Q=Math.max(-.022,Math.min(ho,Q+rt*e)),it=Math.max(-.022,Math.min(ho,it+at*e)),Math.abs(Q)<1e-5&&Math.abs(rt)<1e-5&&(Q=0,rt=0),Math.abs(it)<1e-5&&Math.abs(at)<1e-5&&(it=0,at=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);U.rotation.z=Ke+n+Q,U.rotation.x=X+r+it}}let m=K.length;if(m>0){if(a)for(let e=0;e<m;e+=1){let t=K[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<m;n+=1){let r=K[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(u)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,r=Number.isFinite(t)?t:0,a=i.getState(),o=Ma(a);if(Bn(n,r),On(a,o))$t=!1,(d!==null||m!==null||g!==null)&&gn();else if($t){let e=performance.now();if(e-Qt>=Ga){$t=!1,Qt=e;let t=o.inspectingProp??null,n=a.viewMode===`interior`,r=vn(en,tn,n&&t===null?Ja:1/0,n&&t===null?Ya:1/0,n&&t===null);hn(r.kind===`cabin`?r.cabinProp:null,r.kind===`japan`?r.japanProp:null,r.kind===`crane`?r.craneIndex:null)}}Ln(a.viewMode,o.inspectingProp??null),Rn(a.viewMode),zn(n,r,a.reducedMotion),V(n,a.viewMode,a.reducedMotion)},triggerProp:wn,getHoveredProp:()=>d,getNearbyProp:()=>p,getNearbyJapanProp:()=>h,triggerJapanProp:En,triggerNearby:Dn,dispose:()=>{if(!u){u=!0,n.removeEventListener(`pointerdown`,kn),n.removeEventListener(`pointermove`,An),window.removeEventListener(`pointerup`,jn),n.removeEventListener(`dblclick`,Mn),window.removeEventListener(`pointercancel`,Nn),n.removeEventListener(`pointerleave`,Pn),window.removeEventListener(`blur`,Fn),window.removeEventListener(`keydown`,In),typeof window<`u`&&window.removeEventListener(`resize`,Gt),Kt?.disconnect(),Kt=null,de=!1,B.visible=!1,B.parent?.remove(B),le.dispose(),z.dispose(),n.style.cursor=``,d=null,p=null,m=null,g=null,mn(null);for(let e=0;e<S.length;e+=1){let t=S[e];t.mesh.material=t.material}S.length=0;for(let e=0;e<x.length;e+=1)x[e].dispose();x.length=0}}}}var Po={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Fo=[`isometric`,`cutaway`,`interior`],Io=2/46,Lo=768,Ro=.05,zo=150,Bo=1,Vo=24,Ho=18,Uo=23,Wo=1500,Go=32,Ko=1e3,qo=17.5,Jo=8e3,Yo=2,Xo=4e3,Zo=45,Qo=3e3,$o=2500,es=32.5,ts=6;function ns(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function rs(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function is(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function as(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function os(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function ss(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function cs(e,t){let{preloader:n,progressBar:r,statusEl:i}=os(),a=rs(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function ls(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=os();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),ss(!0)}function us(e,t){if(typeof document>`u`)return;let n=t??as(),{preloader:r,fallbackCopy:i}=os(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=De(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}ss(!1)}function ds(e=!0){if(typeof document>`u`)return;let{preloader:t}=os(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),ss(!0)}function fs(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function ps(e){let{store:t,mobileBreakpointPx:n=Lo,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):Uo,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=ns(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,ee=!1,D=is(C,void 0,E,w),O=!1,k=1e3/60,A=!1,j=Vo,te=0,M=0,ne=0,N=0,P=0,re=0,F=(e=Ho)=>{k=1e3/60,A=!1,j=e,te=0,M=0,ne=0,N=0},ie=()=>!A||k<=0?60:1e3/k,ae=()=>A?k:1e3/60,I=()=>{d||(b=ns(),x&&(x=!1,j=Math.max(j,ts)))},oe=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},L=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!ee&&E===`balanced`&&(E=`high`),i=!0),D=is(C,void 0,E,w),i&&oe(),o&&(o.setPixelRatio(D),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,D)},R=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(ee=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),D=is(C,void 0,E,w),(i||!t)&&(oe(),L()),F(Ho),P=Xo},se=e=>{R(e,!1,!1)},ce=t=>{d||T===t||(T=t,w=t,ee=!1,re=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),D=is(C,void 0,E,w),oe(),L(),e.onQualityModeChange?.(w,C),F(Ho),P=Xo)},le=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;I(),t.setQualityMode(n),ce(n)},z=e=>{if(!(e>zo||e<Bo)){if(j>0)--j;else if(A?k+=(e-k)*Io:(k=e,A=!0),P>0)P=Math.max(0,P-e);else if(k>i?(te+=e,ne=0):te=Math.max(0,te-e*2),k>Go?M+=e:M=Math.max(0,M-e*2),E===`high`){if(te>=Wo){R(`balanced`,!0,!0);return}}else if(E===`balanced`){if(M>=Ko||te>=Wo){R(`low`,!0,!0);return}!C&&w===`ultra`&&re<Yo&&(k<qo?(ne+=e,ne>=Jo&&(re+=1,R(`high`,!0,!1))):ne=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(k>Zo){if(N+=e,N>=Qo){s.setBypass(!0),c?.setQuality(!0),F(Ho),P=Xo;return}}else N=Math.max(0,N-e*2)}re<Yo&&(k<qo?(ne+=e,ne>=Jo&&(re+=1,R(`balanced`,!0,!1))):ne=0)}}},B=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},ue=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),de=t=>{if(_=null,!ue())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,j=Math.max(j,ts))):!x&&t-b>=$o&&(x=!0),x&&v!==null&&t-v<es){ue()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(de));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,Ro);y+=r,x||z(n),l?.(r,y),ue()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(de))},fe=()=>{ue()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(de))},V=null,pe=n=>{n.preventDefault(),m=!0,B();let r=t.getState().lang;us(De(`fallback.webglContextLost`,r),r),e.onContextLost?.()},me=()=>{m=!1,ds(h),F(Ho),oe(),L(),e.onContextRestored?.(),fe()},he=e=>{V!==e&&(V&&(V.removeEventListener(`webglcontextlost`,pe),V.removeEventListener(`webglcontextrestored`,me)),V=e,V&&(V.addEventListener(`webglcontextlost`,pe,!1),V.addEventListener(`webglcontextrestored`,me,!1),V.hasAttribute(`tabindex`)||V.setAttribute(`tabindex`,`-1`)))};he(a);let H=()=>{typeof document<`u`&&(document.hidden?B():(v=null,I(),F(Ho),fe()))},ge=()=>{B()},_e=()=>{v=null,I(),F(Ho),fe()},ve=()=>{d||O||(O=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{O=!1,L()}):(O=!1,L()))},ye=null;typeof ResizeObserver==`function`&&a&&(ye=new ResizeObserver(ve),ye.observe(a));let be=null,xe=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{be=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==be.matches&&t.setState({reducedMotion:be.matches}),typeof be.addEventListener==`function`?be.addEventListener(`change`,xe):typeof be.addListener==`function`&&be.addListener(xe)}catch{be=null}let U=typeof document<`u`?document.getElementById(`skip-links-nav`):null,Se=U?.querySelector(`.skip-links-nav__title`)??null,Ce=U?.querySelector(`.skip-links-nav__list`)??null,we=null,Te=null,Ee=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},W=e=>{if(!U)return;let t=e??!U.classList.contains(`is-open`);U.classList.toggle(`is-open`,t),t&&U.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},Oe=e=>{e.preventDefault(),U?.classList.remove(`is-open`),Ee()};if(Ce){let e=Ce.querySelector(`[data-skip-to-3d]`);e?Te=e:typeof document<`u`&&(we=document.createElement(`li`),Te=document.createElement(`a`),Te.className=`skip-links-nav__link`,Te.href=`#cabin-canvas`,Te.setAttribute(`data-skip-to-3d`,`true`),Te.hidden=m,we.hidden=m,we.appendChild(Te),Ce.insertBefore(we,Ce.firstChild)),Te?.addEventListener(`click`,Oe)}let ke=e=>{e.key===`Escape`&&(U?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),Ee())},G=e=>{if(!U)return;let t=e.relatedTarget;t&&U.contains(t)||U.classList.remove(`is-open`)};U?.addEventListener(`keydown`,ke),U?.addEventListener(`focusout`,G);let Ae=null,K=null,je=null,Me=null,Ne=null,Pe=null,Fe=null,Ie=null,Le=null,q=t.getState(),Re=!1,ze=q.season,Be=q.targetSeasonValue,Ve=q.timeOfDay,He=q.viewMode,Ue=q.activeAreaId,J=q.openCardAreaId,We=q.focusedProp,Y=q.portalModalProp,Ge=q.inspectingProp,X=q.cinemaTourActive,Ke=q.lang,qe=q.qualityMode,Je=q.audioEnabled,Ye=q.frontDoorOpen,Xe=q.patioDoorOpen,Ze=q.hearthStage,Qe=q.mainLightDimmer,$e=q.vinylMood,et=q.deskLampOn,tt=q.loftBlindsOpen,nt=q.bedsideLampOn,Z=q.gardenLightsOn,Q=q.pillTakenToday,rt=q.workoutSessionLogged,it=q.atriumPendantOn,at=q.espressoBrewing,ot=q.clockSmoothSweep,st=q.terraceTubOn,ct=q.wellnessMirrorMode,lt=q.stringLightsOn,ut=q.playerPos[0],dt=q.playerPos[1],ft=q.playerPos[2],pt=q.playerYaw,mt=()=>{let e=t.getState(),n=Re&&(ze!==e.season||Be!==e.targetSeasonValue||Ve!==e.timeOfDay||He!==e.viewMode||Ue!==e.activeAreaId||J!==e.openCardAreaId||We!==e.focusedProp||Y!==e.portalModalProp||Ge!==e.inspectingProp||X!==e.cinemaTourActive||Ke!==e.lang||qe!==e.qualityMode||Je!==e.audioEnabled||Ye!==e.frontDoorOpen||Xe!==e.patioDoorOpen||Ze!==e.hearthStage||Qe!==e.mainLightDimmer||$e!==e.vinylMood||et!==e.deskLampOn||tt!==e.loftBlindsOpen||nt!==e.bedsideLampOn||Z!==e.gardenLightsOn||Q!==e.pillTakenToday||rt!==e.workoutSessionLogged||it!==e.atriumPendantOn||at!==e.espressoBrewing||ot!==e.clockSmoothSweep||st!==e.terraceTubOn||ct!==e.wellnessMirrorMode||lt!==e.stringLightsOn||Math.abs(ut-e.playerPos[0])>1e-4||Math.abs(dt-e.playerPos[1])>1e-4||Math.abs(ft-e.playerPos[2])>1e-4||Math.abs(pt-e.playerYaw)>1e-4);if(Re=!0,ze=e.season,Be=e.targetSeasonValue,Ve=e.timeOfDay,He=e.viewMode,Ue=e.activeAreaId,J=e.openCardAreaId,We=e.focusedProp,Y=e.portalModalProp,Ge=e.inspectingProp,X=e.cinemaTourActive,Ke=e.lang,qe=e.qualityMode,Je=e.audioEnabled,Ye=e.frontDoorOpen,Xe=e.patioDoorOpen,Ze=e.hearthStage,Qe=e.mainLightDimmer,$e=e.vinylMood,et=e.deskLampOn,tt=e.loftBlindsOpen,nt=e.bedsideLampOn,Z=e.gardenLightsOn,Q=e.pillTakenToday,rt=e.workoutSessionLogged,it=e.atriumPendantOn,at=e.espressoBrewing,ot=e.clockSmoothSweep,st=e.terraceTubOn,ct=e.wellnessMirrorMode,lt=e.stringLightsOn,ut=e.playerPos[0],dt=e.playerPos[1],ft=e.playerPos[2],pt=e.playerYaw,n&&I(),T!==e.qualityMode&&ce(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;K!==e.qualityMode&&(K=e.qualityMode,r.dataset.quality=e.qualityMode),je!==e.season&&(je=e.season,r.dataset.season=e.season),Me!==e.timeOfDay&&(Me=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;Ne!==i&&(Ne=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(Pe!==o||Fe!==e.lang)&&(Pe=o,Fe=e.lang,o.setAttribute(`aria-label`,De(`hud.canvasAria`,e.lang))),Ae!==e.lang){if(Ae=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,U){U.setAttribute(`aria-label`,De(`skipLinks.ariaLabel`,e.lang)),Se&&(Se.textContent=De(`skipLinks.title`,e.lang)),Te&&(Te.textContent=De(`skipLinks.skipTo3d`,e.lang));let t=U.querySelector(`a[href="/support/"]`);t&&(t.textContent=De(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=os();t&&t.setAttribute(`aria-label`,De(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=De(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Ie!==e.lang||Le!==m)){let{fallbackCopy:t}=os();t&&(Ie=e.lang,Le=m,t.textContent=De(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};mt();let ht=t.subscribe(mt),gt=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(U?.classList.contains(`is-open`)){U.classList.remove(`is-open`),Ee(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&Ee(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):Ee()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||fs(n.target))return;let o=Po[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Fo[(Fo.indexOf(r.viewMode)+1)%Fo.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,H),typeof window<`u`&&(window.addEventListener(`pagehide`,ge),window.addEventListener(`pageshow`,_e),window.addEventListener(`resize`,ve,{passive:!0}),window.visualViewport?.addEventListener(`resize`,ve,{passive:!0}),window.addEventListener(`keydown`,gt),window.addEventListener(`pointerdown`,I,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,I,{passive:!0,capture:!0}),window.addEventListener(`wheel`,I,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,I,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,I,{passive:!0,capture:!0}),window.addEventListener(`keydown`,I,{passive:!0,capture:!0}));let _t=e=>{d||(e.canvas!==void 0&&(a=e.canvas,he(a),ye&&a&&(ye.disconnect(),ye.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),oe(),L())},vt=e=>{d||(e&&(l=e),f=!0,p=!1,I(),L(),fe())};return o&&(oe(),L()),l&&e.autoStart!==!1&&vt(),{attachRenderTargets:_t,start:vt,stop:()=>{f=!1,p=!1,B()},pause:()=>{p=!0,B()},resume:()=>{d||(p=!1,I(),F(Ho),fe())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),cs(e,t)},revealCanvas:()=>{h=!0,I(),ls(a)},showWebGLFallback:e=>{us(e,t.getState().lang)},hideWebGLFallback:()=>{ds(h)},toggleSkipLinks:W,updateSize:L,getCurrentDpr:()=>D,getAverageFps:ie,getEmaFrameMs:ae,getPerfTier:()=>E,setPerfTier:se,getQualityMode:()=>w,setQualityMode:le,notifyActivity:I,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,B(),ht(),he(null),ye?.disconnect(),ye=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,H),typeof window<`u`&&(window.removeEventListener(`pagehide`,ge),window.removeEventListener(`pageshow`,_e),window.removeEventListener(`resize`,ve),window.visualViewport?.removeEventListener(`resize`,ve),window.removeEventListener(`keydown`,gt),window.removeEventListener(`pointerdown`,I,!0),window.removeEventListener(`pointermove`,I,!0),window.removeEventListener(`wheel`,I,!0),window.removeEventListener(`touchstart`,I,!0),window.removeEventListener(`touchmove`,I,!0),window.removeEventListener(`keydown`,I,!0)),be&&=(typeof be.removeEventListener==`function`?be.removeEventListener(`change`,xe):typeof be.removeListener==`function`&&be.removeListener(xe),null),U?.removeEventListener(`keydown`,ke),U?.removeEventListener(`focusout`,G),Te?.removeEventListener(`click`,Oe),we?.remove())}}}function ms(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function hs(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function gs(e){let t=0;return e.traverse(e=>{e.isPointLight&&(t+=1)}),t}function _s(e,t){return Object.prototype.hasOwnProperty.call(G,e)?De(e,t):e}function vs(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new ue({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=r,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var ys=!1;async function bs(){if(typeof document>`u`||typeof window>`u`)return null;if(ys)return window.__cabinApp??null;ys=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return us(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=W(),n=we(),r=Ae(t),i=yr(),a=null,s=null,c=null,l=null,u=null,d=!1,f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),m=NaN,h=0,g=0,_=0,v=0,y=0,b=1,x=!1,S=+(t.getState().viewMode===`cutaway`),C=!1,w=(e,n)=>{if(!c)return;let r=c,i=t.getState().qualityMode;typeof r.setQualityMode==`function`?r.setQualityMode(i,n):typeof r.setPerfTier==`function`?r.setPerfTier(e,n):typeof r.setQuality==`function`&&r.setQuality(n||i===`eco`||e!==`high`,e)},T=e=>{},E=e=>{u?.notifyActivity(),t.setState({audioEnabled:e,vinylPlaying:e}),i.setEnabled(e)},ee=e=>{u?.notifyActivity(),a?a.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},D=e=>{u?.notifyActivity(),t.getState().viewMode===`interior`?(a?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),a?.flyToArea(e,!1))},O=()=>{u?.notifyActivity(),a&&(a.isCinemaTourActive()?a.stopCinemaTour():(t.setState({openCardAreaId:null}),a.startCinemaTour()),i.playSfx(`click`))},k=ps({store:t,canvas:e,autoStart:!1,onFocusArea:D,onSetViewMode:ee,onToggleAudio:E,onEscapeInspect:()=>{u?.notifyActivity();let e=n.getState();e.omikujiModalOpen?n.closeOmikuji():e.passportOpen?n.setPassportOpen(!1):t.getState().inspectingProp?a?.exitPropInspect():a?.isCinemaTourActive()&&a.stopCinemaTour()},onToggleCinemaTour:O,onPerfTierChange:w,onQualityModeChange:e=>{T(e)},shouldStayAwake:()=>{let e=t.getState(),n=a,r=!!n?.isTransitioning?.(),i=typeof n?.isGrounded==`function`&&!n.isGrounded(),o=+(e.timeOfDay===`day`),s=+(e.viewMode===`cutaway`),c=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-o)>.005||Math.abs(S-s)>.005;return!!(e.cinemaTourActive||e.espressoBrewing||r||i||x||C||c)},onContextRestored:()=>{T(k.getQualityMode())}});u=k;let A;try{A=vs(e)}catch{return r(),n.dispose(),i.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),k.showWebGLFallback(De(`fallback.webglUnavailable`,t.getState().lang)),null}f=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),p=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),A.setPixelRatio(k.getCurrentDpr()),A.setSize(f,p,!1);let j=new o,M=new te(pe.isometric.fov,f/p,.1,150),ne=t.getState().qualityMode,N=k.isMobileViewport();k.setPreloaderProgress(.12,De(`preloader.loadingModel`,t.getState().lang));let P,re=null;try{let e=ct,[t,n]=await Promise.all([e(`/home/`,e=>{k.setPreloaderProgress(.12+ms(e)*.68)},{isMobile:N,qualityMode:ne}),U(`/home/`,{isMobile:N,qualityMode:ne}).catch(()=>null)]);P=t,re=n}catch{return r(),n.dispose(),i.dispose(),A.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),k.showWebGLFallback(De(`fallback.webglUnavailable`,t.getState().lang)),null}k.setPreloaderProgress(.84,De(`preloader.compilingShaders`,t.getState().lang));let F=null,ie=null,ae=null,I=null,oe=null,L=(e=!0)=>{if(d||!l)return``;M.updateMatrixWorld(!0),l.render(0);let n=A.domElement.toDataURL(`image/png`);if(i.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{j.add(P.root),re&&j.add(re.root),s=Kt(j,A,P,{isMobile:N,qualityMode:ne,singlePass:ne===`eco`}),c=ve(P.root,P.lightmapTexture,{isMobile:N,perfTier:k.getPerfTier(),qualityMode:ne}),F=Xn({terraceTubWater:P.propAnimNodes.terraceTubWater}),j.add(F.group),l=dn(A,j,M,{isMobile:N,initialTier:k.getPerfTier(),singlePass:ne===`eco`}),ne===`eco`&&typeof l.setSinglePass!=`function`&&l.setBypass(!0),w(k.getPerfTier(),N),k.attachRenderTargets({canvas:e,renderer:A,postPipeline:l,lightingRig:s,onResize:(e,t)=>{f=Math.max(1,e),p=Math.max(1,t),M.aspect=f/p,M.updateProjectionMatrix()}}),a=ja(M,e,P,t,{japanWorld:re,onHop:()=>{k.notifyActivity(),i.playSfx(`hop`)}});let r=a;j.add(r.avatarGroup),ie=No(M,e,P,t,{onEnterArea:e=>{k.notifyActivity(),r.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{k.notifyActivity(),i.setEnabled(e)},onTapFloor:e=>{k.notifyActivity(),r.moveToPoint(e)},onPlaySfx:e=>{i.playSfx(e)},onInspectProp:e=>{k.notifyActivity(),t.setState({openCardAreaId:null}),r.focusProp(e)}},{japanWorld:re,gameStore:n});let o=ie,u=(e,a=!0)=>{k.notifyActivity(),n.dismissTitle(),n.setActiveZone(e),a&&t.setState({openCardAreaId:null}),typeof r.flyToJapanZone==`function`?r.flyToJapanZone(e,a):r.flyToArea(`deck`,a),i.playSfx(`click`)};ae=Ee(t,e=>{k.notifyActivity(),t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),r.flyToArea(e,!1))},{t:_s}),I=Oe(t,{onViewModeChange:ee,onSelectArea:(e,n)=>{k.notifyActivity(),n?(r.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),r.flyToArea(e,!1))},onExitExterior:()=>{k.notifyActivity(),r.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{k.notifyActivity(),t.setSeason(e)},onSeasonSlider:e=>{k.notifyActivity(),t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{k.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{E(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{k.notifyActivity(),ke(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{k.notifyActivity(),o.triggerProp(e)},onSetPropValue:(e,n)=>{k.notifyActivity(),t.setPropValue(e,n),e===`Prop_Vinyl_Player`?i.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?i.playSfx(`mirror_touch`):e===`Prop_Fireplace`?i.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?i.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&i.playSfx(`chime`)},onInspectProp:e=>{k.notifyActivity(),e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),r.focusProp(e)):r.exitPropInspect(),i.playSfx(`click`)},onSetHearthStage:e=>{k.notifyActivity(),t.setHearthStage(e),i.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{k.notifyActivity(),t.setVinylMood(e),t.getState().audioEnabled||E(!0),i.playSfx(`vinyl_drop`)},onToggleCinemaTour:O,onCapturePostcard:()=>{k.notifyActivity(),L(!0)},onVirtualMove:(e,t)=>{C=e!==0||t!==0,k.notifyActivity(),r.setVirtualMove(e,t)},onQualityModeToggle:()=>{k.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;k.setQualityMode(e)},onQualityModeChange:e=>{k.notifyActivity(),k.setQualityMode(e)},onStartGame:()=>{k.notifyActivity(),n.dismissTitle(),t.setState({openCardAreaId:null}),typeof r.startGamePlay==`function`?r.startGamePlay():r.enterCabin(`deck`),i.playSfx(`click`)},onDismissTitleToDiorama:()=>{k.notifyActivity(),n.dismissTitle(),t.getState().viewMode!==`isometric`&&r.exitToExterior(),i.playSfx(`click`)},onFlyToJapanZone:u,onTriggerJapanProp:e=>{k.notifyActivity(),o.triggerJapanProp(e)},onTriggerNearby:()=>{k.notifyActivity(),o.triggerNearby()},onHop:()=>{k.notifyActivity(),r.triggerHop?.()},onPlaySfx:e=>{i.playSfx(e)}},{t:_s,gameStore:n,getNearbyJapanProp:()=>o.getNearbyJapanProp()}),oe=K(t,(e,n)=>{k.notifyActivity(),r.flyToArea(e,n),n&&t.setState({openCardAreaId:null})},{gameStore:n,onSelectJapanZone:u})}catch{return r(),oe?.dispose(),I?.dispose(),ae?.dispose(),ie?.dispose(),a?.dispose(),F?.dispose(),c?.dispose(),s?.dispose(),l?.dispose(),i.dispose(),re&&(j.remove(re.root),re.dispose()),n.dispose(),P.dispose(),A.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),k.showWebGLFallback(De(`fallback.webglUnavailable`,t.getState().lang)),null}let R=t.getState(),se=k.isMobileViewport(),ce=R.qualityMode===`eco`,le=se||ce||k.getPerfTier()!==`high`,z=!1,B=1,ue=1,de=+!!R.stringLightsOn,fe=R.loftBlindsOpen,V=0,me=!1,he=s,H=c,ge=F,_e=l,ye=a,be=ie,xe=ae,Se=I,Ce=oe,G={time:0,seasonValue:R.seasonValue,dayFactor:R.dayFactor,fireplaceOn:R.fireplaceOn,hearthIntensity:R.hearthIntensity,mainLightDimmer:R.mainLightDimmer,deskLampOn:R.deskLampOn,bedsideLampOn:R.bedsideLampOn,gardenLightsOn:R.gardenLightsOn,blindsOpen:R.loftBlindsOpen,cutawayFactor:0,isMobile:le,qualityMode:R.qualityMode,singlePass:ce,hearthStage:R.hearthStage,atriumPendantOn:R.atriumPendantOn,espressoBrewing:R.espressoBrewing,espressoCupReady:R.espressoCupReady,terraceTubOn:R.terraceTubOn,wellnessMirrorMode:R.wellnessMirrorMode,stringLightsOn:R.stringLightsOn,vinylPlaying:R.vinylPlaying,pillTakenToday:R.pillTakenToday,weatherCode:R.weather.weatherCode,viewMode:R.viewMode,cameraDistance:14,frontDoorOpen:R.frontDoorOpen,patioDoorOpen:R.patioDoorOpen,reducedMotion:R.reducedMotion},je={time:0,seasonValue:R.seasonValue,dayFactor:R.dayFactor,interiorWarmth:B,fireplaceGlow:0,gardenGlow:ue,blindsOpen:fe,windStrength:R.reducedMotion?.18:1,rainIntensity:V,cutawayFactor:0,stringLightsGlow:de,qualityMode:R.qualityMode,singleLightBoost:ce?.24:0},Me={time:0,dt:0,seasonValue:R.seasonValue,dayFactor:R.dayFactor,fireplaceOn:R.fireplaceOn,hearthIntensity:R.hearthIntensity,chimneySmokeIntensity:R.chimneySmokeIntensity,reducedMotion:R.reducedMotion,hearthStage:R.hearthStage,terraceTubOn:R.terraceTubOn,espressoBrewing:R.espressoBrewing,espressoSteamLevel:R.espressoSteamLevel,cutawayFactor:0,isInterior:R.viewMode===`interior`,isMobile:le},Ne=n.getState(),Pe={time:0,dt:0,seasonValue:R.seasonValue,dayFactor:R.dayFactor,lanternsLit:Ne.lanternsLit,onsenSteaming:Ne.onsenSteaming,matsuriFestival:Ne.matsuriFestivalActive,collectedCranes:Ne.collectedCranes,playerPos:R.playerPos,viewMode:R.viewMode,isMobile:le,singlePass:ce,reducedMotion:R.reducedMotion},Fe={enabled:R.audioEnabled,seasonValue:R.seasonValue,fireplaceOn:R.fireplaceOn,hearthIntensity:R.hearthIntensity,isInterior:R.viewMode===`interior`,dayFactor:R.dayFactor,vinylMood:R.vinylMood,espressoBrewing:R.espressoBrewing,terraceTubOn:R.terraceTubOn};T=e=>{if(d)return;let t=k.isMobileViewport(),n=e===`eco`,r=k.getPerfTier();typeof _e.setSinglePass==`function`?(_e.setSinglePass(n),n||(_e.setBypass(!1),_e.setPerfTier(r,t),_e.resize(f,p))):(_e.setBypass(n),n||(_e.setPerfTier(r,t),_e.resize(f,p))),typeof he.setRenderMode==`function`?he.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}):he.setQuality(t||n||r!==`high`,r),typeof H.setQualityMode==`function`?H.setQualityMode(e,t):w(r,t||n);let i=t||n||r!==`high`;G.isMobile=i,G.qualityMode=e,G.singlePass=n,je.qualityMode=e,Me.isMobile=i,Pe.isMobile=i,Pe.singlePass=n};let Ie=(e,r,i,a)=>{let o=t.getState(),s=k.isMobileViewport(),c=o.qualityMode,l=c===`eco`,u=s||l||k.getPerfTier()!==`high`,d=o.viewMode===`interior`,f=hs(o.seasonValue),p=ms(o.mainLightDimmer*.72+(o.atriumPendantOn?.16:0)+(o.deskLampOn?.1:0)+(o.bedsideLampOn?.12:0)+(o.wellnessMirrorMode>0?.05:0)),m=ms((o.gardenLightsOn?.78:0)+(o.stringLightsOn?.22:0)),h=+!!o.stringLightsOn,g=ms(o.loftBlindsOpen),_=f*.45;if(o.vinylMood===`rain`&&(_=Math.max(_,.78)),o.weather.weatherCode>=51&&(_=Math.max(_,.85)),_=ms(_),!z)z=!0,B=p,ue=m,de=h,fe=g,V=_;else if(e>0){let t=o.reducedMotion?40:10,n=1-Math.exp(-t*e),r=o.reducedMotion?40:6.4,i=1-Math.exp(-r*e),a=o.reducedMotion?40:4.5,s=1-Math.exp(-a*e);B+=(p-B)*n,ue+=(m-ue)*n,de+=(h-de)*n,fe+=(g-fe)*i,V+=(_-V)*s}let v=o.reducedMotion?1:1+.05*Math.sin(r*7.3)+.03*Math.sin(r*13.7+1.1),y=ms(o.hearthIntensity)*v;G.time=r,G.seasonValue=o.seasonValue,G.dayFactor=o.dayFactor,G.fireplaceOn=o.fireplaceOn,G.hearthIntensity=o.hearthIntensity,G.mainLightDimmer=o.mainLightDimmer,G.deskLampOn=o.deskLampOn,G.bedsideLampOn=o.bedsideLampOn,G.gardenLightsOn=o.gardenLightsOn,G.blindsOpen=o.loftBlindsOpen,G.cutawayFactor=i,G.isMobile=u,G.qualityMode=c,G.singlePass=l,G.hearthStage=o.hearthStage,G.atriumPendantOn=o.atriumPendantOn,G.espressoBrewing=o.espressoBrewing,G.espressoCupReady=o.espressoCupReady,G.terraceTubOn=o.terraceTubOn,G.wellnessMirrorMode=o.wellnessMirrorMode,G.stringLightsOn=o.stringLightsOn,G.vinylPlaying=o.vinylPlaying,G.pillTakenToday=o.pillTakenToday,G.weatherCode=o.weather.weatherCode,G.viewMode=o.viewMode,G.cameraDistance=a,G.frontDoorOpen=o.frontDoorOpen,G.patioDoorOpen=o.patioDoorOpen,G.reducedMotion=o.reducedMotion,he.update(G);let b=typeof he.getActivePointLightCount==`function`?he.getActivePointLightCount():l?1:3;if(je.time=r,je.seasonValue=o.seasonValue,je.dayFactor=o.dayFactor,je.interiorWarmth=B,je.fireplaceGlow=y,je.gardenGlow=ue,je.blindsOpen=fe,je.windStrength=o.reducedMotion?.18:1,je.rainIntensity=V,je.cutawayFactor=i,je.stringLightsGlow=de,je.qualityMode=c,je.singleLightBoost=l||b<=1?.24:0,H.update(je),Me.time=r,Me.dt=e,Me.seasonValue=o.seasonValue,Me.dayFactor=o.dayFactor,Me.fireplaceOn=o.fireplaceOn,Me.hearthIntensity=o.hearthIntensity,Me.chimneySmokeIntensity=o.chimneySmokeIntensity,Me.reducedMotion=o.reducedMotion,Me.hearthStage=o.hearthStage,Me.terraceTubOn=o.terraceTubOn,Me.espressoBrewing=o.espressoBrewing,Me.espressoSteamLevel=o.espressoSteamLevel,Me.cutawayFactor=i,Me.isInterior=d,Me.isMobile=u,ge.update(Me),re){let t=n.getState();Pe.time=r,Pe.dt=e,Pe.seasonValue=o.seasonValue,Pe.dayFactor=o.dayFactor,Pe.lanternsLit=t.lanternsLit,Pe.onsenSteaming=t.onsenSteaming,Pe.matsuriFestival=t.matsuriFestivalActive,Pe.collectedCranes=t.collectedCranes,Pe.playerPos=o.playerPos,Pe.viewMode=o.viewMode,Pe.isMobile=u,Pe.singlePass=l,Pe.reducedMotion=o.reducedMotion,re.update(Pe)}},Le=(r,a)=>{t.stepSimulation(r);let o=ye.update(r),s=o.cutawayFactor,c=!Number.isNaN(m)&&(Math.abs(M.position.x-m)>1e-4||Math.abs(M.position.y-h)>1e-4||Math.abs(M.position.z-g)>1e-4||Math.abs(M.quaternion.x-_)>1e-4||Math.abs(M.quaternion.y-v)>1e-4||Math.abs(M.quaternion.z-y)>1e-4||Math.abs(M.quaternion.w-b)>1e-4);m=M.position.x,h=M.position.y,g=M.position.z,_=M.quaternion.x,v=M.quaternion.y,y=M.quaternion.z,b=M.quaternion.w,x=o.isDragging||c,S=s,be.update(r,a);let l=t.getState();if(re&&l.viewMode===`interior`){let e=Te(l.playerPos[0],l.playerPos[2]);n.getState().activeZoneId!==e&&n.setActiveZone(e)}let u=Math.hypot(M.position.x,M.position.y,M.position.z);P.syncBlindSlats?.(),P.updateLod?.(l.viewMode,u,l.inspectingProp),Ie(r,a,s,u),Fe.enabled=l.audioEnabled,Fe.seasonValue=l.seasonValue,Fe.fireplaceOn=l.fireplaceOn,Fe.hearthIntensity=l.hearthIntensity,Fe.isInterior=l.viewMode===`interior`,Fe.dayFactor=l.dayFactor,Fe.vinylMood=l.vinylMood,Fe.espressoBrewing=l.espressoBrewing,Fe.terraceTubOn=l.terraceTubOn,i.update(Fe),M.updateMatrixWorld(!0),_e.render(r),xe.update(M,f,p),Se.update(),Ce.update(),me||(me=!0,k.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),k.revealCanvas())},q=()=>{d||(d=!0,ys=!1,k.dispose(),r(),Ce.dispose(),Se.dispose(),xe.dispose(),be.dispose(),ye.dispose(),ge.dispose(),H.dispose(),he.dispose(),_e.dispose(),i.dispose(),re&&(j.remove(re.root),re.dispose()),n.dispose(),P.dispose(),A.dispose(),window.__cabinApp?.dispose===q&&delete window.__cabinApp)};k.setPreloaderProgress(.88,De(`preloader.compilingShaders`,t.getState().lang)),Ie(0,0,0,Math.hypot(M.position.x,M.position.y,M.position.z)),M.updateMatrixWorld(!0);let Re=typeof _e.ensureReady==`function`?_e.ensureReady():Promise.resolve();if(typeof A.compileAsync==`function`)try{await Promise.all([A.compileAsync(j,M),Re])}catch{A.compile(j,M),await Re}else A.compile(j,M),await Re;if(d||(_e.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),d))return null;k.setPreloaderProgress(.96,De(`preloader.ready`,t.getState().lang));let ze={store:t,gameStore:n,navigation:ye,interactions:be,lightingRig:he,postPipeline:_e,seasonMaterials:H,particles:ge,camera:M,renderer:A,loadedCabin:P,japanWorld:re,scene:j,audio:i,hotspots:xe,hud:Se,minimap:Ce,lifecycle:k,getPerfTier:()=>k.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{k.notifyActivity(),k.setQualityMode(e)},getCameraPerspective:()=>ye.getCameraPerspective(),setCameraPerspective:e=>{k.notifyActivity(),ye.setCameraPerspective(e)},getAssetVariant:()=>P.assetVariant??(N?`mobile`:`desktop`),getActivePointLightCount:()=>typeof he.getActivePointLightCount==`function`?he.getActivePointLightCount():gs(j),isIdleThrottled:()=>k.isIdleThrottled(),getTargetFps:()=>k.getTargetFps(),triggerHop:()=>{k.notifyActivity(),ye.triggerHop?.()},triggerNearbyAction:()=>(k.notifyActivity(),be.triggerNearby()),capturePostcard:L,dispose:q};return window.__cabinApp=ze,k.start(Le),ze}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{bs()},{once:!0}):bs());