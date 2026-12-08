const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-0d_RRZkW.js","assets/vendor-postprocessing-CobNXOSt.js","assets/vendor-three-core-WrRhCuzJ.js"])))=>i.map(i=>d[i]);
import{An as e,B as t,Dt as n,Fn as r,Hn as i,Jn as a,Ln as o,Mt as s,Nt as c,R as l,Rn as u,S as d,Tn as f,U as p,Un as m,V as h,W as g,Wn as _,Yn as v,_ as y,bt as b,c as x,d as S,dr as C,dt as w,f as T,ft as E,gt as ee,h as D,ht as O,it as k,jt as A,k as j,kt as M,l as N,lr as P,m as F,mt as I,o as te,p as L,pt as R,qn as ne,rt as z,s as B,ur as V,wn as H,xt as re,z as ie}from"./vendor-three-core-WrRhCuzJ.js";import{a as ae,i as U,n as oe,o as se,r as ce,t as le}from"./vendor-three-C9KchIHY.js";import{a as W,c as ue,d as de,i as fe,l as pe,n as G,o as me,r as he,s as K,t as q,u as ge}from"./cabin-shaders-xlLpGdOL.js";import{t as J}from"./vendor-bvh-BzK-DQsF.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var _e=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],Y=W.props.map(e=>e.nodeName),ve=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function ye(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function be(e){return Array.isArray(e)?e:[e]}function xe(e,t){return be(e.material).some(e=>t(e.name||``))}function Se(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||xe(e,e=>e===`Mat_Int_Glass_Carafe`)}function Ce(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function we(e,t){return t||Se(e)||Ce(e)?!0:xe(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function Te(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||xe(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function Ee(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||xe(e,e=>e===`Mat_Terrace_Tub_Water`)}function De(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function Oe(e,t,n){if(!(e instanceof b)||De(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new re({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var ke=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],Ae=11.2,je=10.4;function Me(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof O?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Ne(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof O)return r;let i=null;return r.traverse(e=>{!i&&e instanceof O&&(i=e)}),i}function Pe(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=be(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function X(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Fe(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof ne&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ie=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),Le=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Re=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),ze=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],Be=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),Ve=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),He=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),Ue=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),We=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),Z=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function Ge(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function Ke(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function qe(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=be(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(Re.has(t)||ze.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>Be.has(e)))return!1;let t=Ge(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(Ie.has(e)||Le.some(t=>e.startsWith(t)))return!1;let c=Ge(e,i);if(a.length>0){if(a.every(e=>Ue.has(e))||a.every(e=>He.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>We.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>Ve.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&Ke(c)||a.every(e=>!Z.has(e))&&c&&c.min.y>=.27&&Ke(c))return!1}return!0}function Je(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function Ye(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function Xe(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,i=ye(`models/nordic_cabin_mobile.glb`,e),o=ye(`models/nordic_cabin.glb`,e),s=ye(`textures/cabin_lightmap_mobile.webp`,e),c=ye(`textures/cabin_lightmap.webp`,e),u=ye(`textures/cabin_lightmap.png`,e),d=0,f=0,p=()=>{t&&t(Math.min(1,Math.max(0,d*.8+f*.2)))};await ce.ready;let m=new U;m.setMeshoptDecoder(ce);let h=new a,[_,v]=await Promise.all([Je(m,r,i,o,e=>{d=e,p()}),Ye(h,r,s,c,u,e=>{f=e,p()})]),y=_.gltf,b=_.variant,x=v.texture,S=v.variant;d=1,f=1,p(),x.name=`cabin_lightmap`,x.channel=1,x.colorSpace=``,x.flipY=!1,x.generateMipmaps=!0,x.minFilter=k,x.magFilter=z,x.wrapS=F,x.wrapT=F,x.needsUpdate=!0;let C=y.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let w={};for(let e of _e){let t=C.getObjectByName(e);if(t)w[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new l;t.name=e,C.add(t),w[e]=t}}let T={};for(let e of Y){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new l;t.name=e,C.add(t),T[e]=t}}let E=Me(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),ee=Me(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),D=Me(T.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),A=Me(T.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),j=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Hour`),M=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Minute`),N=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Second`),P=Ne(T.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),L=Ne(T.Prop_Study_PC,C,`Emissive_PC_Screen_L`),R=Ne(T.Prop_Study_PC,C,`Emissive_PC_Screen_R`),ne=[];(T.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&ne.push(e)}),ne.sort((e,t)=>e.name.localeCompare(t.name));let B={};for(let e of ve)B[e]=[];let V=[],H=new Set,re=[],ie=new Set,ae=new Map,oe=new Map,se=new Set,le=new te,ue=0;for(let e of _e){let t=w[e],n=W.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof O))return;let o=Ee(a),s=Te(a),c=Se(a),l=Ce(a),u=we(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=Oe(t,oe,se);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=Oe(a.material,oe,se);e!==a.material&&(a.material=e)}}let d=Pe(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),ie.has(a)||(ie.add(a),re.push(a));else if(d!==null||i){let e=d??`cove`;H.has(a)||(H.add(a),X(a,e,ae),B[e].push(a),V.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of be(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of be(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&be(a.material).every(e=>e.transparent),i=!r&&qe(a,e,t,n.castShadow,le);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of be(a.material))e.forceSinglePass=!0;i&&(ue+=1)}})}let de=oe.size;for(let e of se)e.dispose();se.clear();let fe=!1,pe=null,G=[],me=new Float32Array,he=new Float32Array,K=new I,q=new I,ge=T.Prop_Loft_Blinds??null;if(ge&&ne.length>=4){let e=[];for(let t=0;t<ne.length;t+=1){let n=ne[t],r=null;n instanceof O?r=n:n.traverse(e=>{!r&&e instanceof O&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){pe=new g(t.geometry,i,e.length),pe.name=`Loft_Blinds_Slats_Instanced`,pe.castShadow=!0,pe.receiveShadow=!0,pe.frustumCulled=!1,ge.add(pe);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(ue=Math.max(0,ue-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}ue+=1,G=e,me=new Float32Array(e.length),he=new Float32Array(e.length),me.fill(NaN),he.fill(NaN),fe=!0}}}let J=()=>{if(!pe||!ge||G.length===0)return;let e=!1;for(let t=0;t<G.length;t+=1){let n=G[t].pivot,r=n.rotation.x,i=n.position.y,a=me[t],o=he[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<G.length;e+=1){let{pivot:n,mesh:r}=G[e];n.parent===ge?(n.updateMatrix(),r===n?K.copy(n.matrix):r.parent===n?(r.updateMatrix(),K.multiplyMatrices(n.matrix,r.matrix)):(t||=(ge.updateMatrixWorld(!0),q.copy(ge.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),K.multiplyMatrices(q,r.matrixWorld))):(t||=(ge.updateMatrixWorld(!0),q.copy(ge.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),K.multiplyMatrices(q,r.matrixWorld)),pe.setMatrixAt(e,K),me[e]=n.rotation.x,he[e]=n.position.y}pe.instanceMatrix.needsUpdate=!0};fe&&(J(),pe?.computeBoundingBox(),pe?.computeBoundingSphere());let xe=[],De=new Set,Ie=0;for(let e=0;e<ke.length;e+=1){let t=ke[e],n=T[t]??C.getObjectByName(t);n&&!De.has(n)&&(De.add(n),xe.push(n))}let Le=new Set;for(let e=0;e<xe.length;e+=1)xe[e].traverse(e=>{e instanceof O&&e.visible&&!Le.has(e)&&(Le.add(e),Ie+=1)});let Re=!1,ze=0,Be=e=>{if(e===Re)return;Re=e;let t=!e;for(let e=0;e<xe.length;e+=1)xe[e].visible=t;ze=e?Ie:0},Ve=(e,t,n)=>e!==`isometric`||n!==null?(Be(!1),ze):(!Re&&t>Ae?Be(!0):Re&&t<je&&Be(!1),ze),He=()=>ze;w.Col_Walkable.visible=!1;let Ue=0;return C.traverse(e=>{e instanceof O&&!e.userData.skipLightmap&&!Ee(e)&&!Te(e)&&e.geometry.hasAttribute(`uv1`)&&(Ue+=1)}),{gltf:y,root:C,lightmapTexture:x,groups:w,props:T,propAnimNodes:{vinylPlatter:E,vinylTonearm:ee,pillBoxLid:D,weatherAnemometer:A,blindSlats:ne,clockHandHour:j,clockHandMinute:M,clockHandSecond:N,terraceTubWater:P,pcScreenLeft:L,pcScreenRight:R},emissives:B,emissiveMeshes:V,mirrorMeshes:re,uv1MeshCount:Ue,shadowCasterCount:ue,assetVariant:b,lightmapVariant:S,physicalDowngradedCount:de,blindInstanced:fe,updateLod:Ve,getLodCulledCount:He,syncBlindSlats:J,dispose:()=>{let e=new Set,t=new Set,n=new Set;x.dispose(),n.add(x),pe?.dispose(),C.traverse(r=>{if(r instanceof O){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of be(r.material))Fe(e,t,n)}})}}}var Ze=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,Qe=`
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
`;function $e(e){return e<0?0:e>1?1:e}function et(e){let t=$e(e);return t*t*(3-2*t)}function tt(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=et(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function nt(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function rt(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function it(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function at(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new S(e);return n.name=`bollard_pool_radial`,n.colorSpace=r,n.wrapS=F,n.wrapT=F,n.needsUpdate=!0,n}function ot(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new S(e);return n.name=`plinth_contact_shadow`,n.colorSpace=r,n.wrapS=F,n.wrapT=F,n.needsUpdate=!0,n}var st=`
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
`,lt=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function ut(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=pt(n,new V);t.push(e)}else for(let e of G.soffitDownlights)t.push(new V(e.position[0],e.position[1],e.position[2]));let r=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=pt(t,new V);r.push(e)}else for(let e of lt)r.push(new V(e[0],e[1],e[2]));let i=Math.max(1,t.length+r.length*2),a=new y(1,1,24,1,!0);a.translate(0,-.5,0);let o=new Float32Array(i*2),s=new p(o,2);a.setAttribute(`aConeMeta`,s);let c={uApexColor:{value:new D(`#ffd498`)},uBaseColor:{value:new D(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},l=new u({name:`Mat_Volumetric_Light_Cones`,vertexShader:st,fragmentShader:ct,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new g(a,l,i);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new n,m=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=0,o[m*2+1]=a,m+=1}for(let e of r)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.95,m+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.82,m+=1;return d.count=m,d.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{a.dispose(),l.dispose()}}}var dt=`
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
`;function pt(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function mt(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[pt(e,new V)];let r=t*t,i=e.matrixWorld,a=new V,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new V(e.cx,e.cy,e.cz))}function ht(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.flames.length>0){let n=pt(e.emissives.flames[0],new V);n.x+=.14,t.push({pos:n,groupId:0,radius:.95,colorMix:1,weight:.34})}else t.push({pos:new V(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(e.emissives.bollard.length>1)for(let n of e.emissives.bollard){let e=pt(n,new V);t.push({pos:e,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of G.gardenBollards)t.push({pos:new V(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(e.emissives.stringBulbs.length===1){let n=mt(e.emissives.stringBulbs[0],.14);for(let e of n)t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let n of e.emissives.stringBulbs){let e=pt(n,new V);t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(e.emissives.sconces.length>=3)for(let n of e.emissives.sconces){let e=pt(n,new V);t.push({pos:e,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of lt)t.push({pos:new V(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(e.emissives.atriumPendant.length>0){let n=pt(e.emissives.atriumPendant[0],new V);t.push({pos:n,groupId:4,radius:.78,colorMix:0,weight:.18})}if(e.emissives.deckLantern.length>0){let n=pt(e.emissives.deckLantern[0],new V);t.push({pos:n,groupId:5,radius:.38,colorMix:.22,weight:.24})}let r=Math.max(1,t.length),i=new A(1,1),a=new Float32Array(r*4),o=new p(a,4);i.setAttribute(`aHaloMeta`,o);let s={uWarmAmber:{value:new D(`#ffbe66`)},uFireAmber:{value:new D(`#ff7a29`)},uGroupDriveA:{value:new C(1,1,1,1)},uGroupDriveB:{value:new P(1,1)}},c=new u({name:`Mat_SinglePass_Glow_Halos`,vertexShader:dt,fragmentShader:ft,uniforms:s,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),l=new g(i,c,r);l.name=`SinglePass_Glow_Halos`,l.castShadow=!1,l.receiveShadow=!1,l.frustumCulled=!1,l.renderOrder=4,l.visible=!1;let d=new n;for(let e=0;e<t.length;e+=1){let n=t[e];d.position.copy(n.pos),d.rotation.set(0,0,0),d.scale.set(1,1,1),d.updateMatrix(),l.setMatrixAt(e,d.matrix),a[e*4]=n.groupId,a[e*4+1]=n.radius,a[e*4+2]=n.colorMix,a[e*4+3]=n.weight}return l.count=t.length,l.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:l,uniforms:s,dispose:()=>{i.dispose(),c.dispose()}}}var gt=384,_t=192,vt=512,yt=256,bt=gt/vt,xt=.333,St=1,Ct=16,wt=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Tt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Et(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function Dt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function Ot(e,t){let n=new S(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=z,n.magFilter=z,n.wrapS=F,n.wrapT=F,n.colorSpace=r,n.needsUpdate=!0,n}function kt(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof re?i.clone():new re;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function At(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=gt,t.height=_t;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=gt,r.height=_t;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=Ot(t,`PC_Dashboard_Left_Live`),s=Ot(r,`PC_Dashboard_Right_Live`),c=kt(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=kt(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(bt,0,0,bt,0,0);let i=vt,a=yt,o=e.time,s=$e(e.dayFactor),c=$e(e.mainLightDimmer),l=$e(e.hearthIntensity),u=Dt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Tt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),Tt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,Tt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(Et(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Tt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:$e((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:$e((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,Tt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Tt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;Tt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Tt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(bt,0,0,bt,0,0);let n=vt,r=yt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Tt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Tt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Tt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Tt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Tt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=wt.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=wt[e],r=e===u-1?$e(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-($e(wt[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Tt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Tt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Tt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=$e(e.dayFactor),i=E.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>Ct&&y===0))return;let u=e.reducedMotion?St:xt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function jt(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof re)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new D(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new D(`#463f38`):r===`stringBulbs`?new D(`#2b2724`):r===`wellnessHalo`?new D(`#202328`):r===`tubLed`?new D(`#182126`):r===`stepLed`?new D(`#231d19`):r===`hearth`?e.clone():new D(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new D(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function Mt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:$e(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Nt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:$e(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function Pt(e,r,i,a){let o=a?.isMobile??!1,c=a?.qualityMode??(o?`eco`:`ultra`),d=a?.singlePass??c===`eco`,f=new l;f.name=`Cabin_Lighting_Rig`,e.add(f),r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0;let p=new ae(r);p.compileEquirectangularShader();let m=new oe,h=p.fromScene(m,.04);m.dispose(),p.dispose(),e.environment=h.texture,e.environmentIntensity=.1,e.background=null;let _={uVoidColor:{value:new D(`#040406`)},uMidColor:{value:new D(`#0c0b10`)},uGlowInner:{value:new D(`#6c2f13`)},uGlowOuter:{value:new D(`#291207`)},uFloorBounce:{value:new D(`#261208`)},uGlowCenter:{value:new P(.14,.8)},uGlowRadii:{value:new P(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},v=new A(2,2),y=new u({name:`Mat_Backdrop_Void`,vertexShader:Ze,fragmentShader:Qe,uniforms:_,depthWrite:!1,depthTest:!1,toneMapped:!0}),b=new O(v,y);b.name=`Backdrop_Void`,b.frustumCulled=!1,b.renderOrder=-1e3,b.castShadow=!1,b.receiveShadow=!1,f.add(b);let x=new j(9156338,.88);x.name=`Light_Key_Directional`,x.position.set(-11.5,13.5,9.5),x.target.position.set(0,1.4,0),x.castShadow=!0,x.shadow.mapSize.set(2048,2048),x.shadow.camera.left=-11,x.shadow.camera.right=11,x.shadow.camera.top=11,x.shadow.camera.bottom=-11,x.shadow.camera.near=1,x.shadow.camera.far=42,x.shadow.bias=-35e-5,x.shadow.normalBias=.025,x.shadow.radius=2.4,f.add(x),f.add(x.target);let S=new j(8301298,.94);S.name=`Light_Rim_Directional`,S.position.set(-13.5,9.6,-10.2),S.target.position.set(0,2.2,0),S.castShadow=!1,f.add(S),f.add(S.target);let C=new t(2901099,460038,.11);C.name=`Light_Hemisphere_Fill`,f.add(C);let w=new s(0xff6616,8,9.4,2);w.name=`Light_Interior_Hearth`,w.position.set(-3.22,1.04,.5),w.castShadow=!1,f.add(w);let T=new s(0xff9c42,8.6,14.5,2);T.name=`Light_Interior_LivingStudy`,T.position.set(.55,2.55,.18),T.castShadow=!1;let k=new s(0xffa248,7.8,11.8,2);k.name=`Light_Interior_Loft`,k.position.set(2.15,4.48,-1.25),k.castShadow=!1;let M=at(),N=new A(1.85,1.85),F=new ee({name:`Mat_Bollard_Light_Pool`,map:M,color:new D(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),I=G.gardenBollards,te=Math.max(1,I.length),L=new g(N,F,te);L.name=`Garden_Bollard_Pools`,L.castShadow=!1,L.receiveShadow=!1,L.frustumCulled=!1,L.renderOrder=2,L.count=I.length;let R=new n;R.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<I.length;e+=1){let t=I[e];R.position.set(t.position[0],t.position[1]+.045,t.position[2]),R.scale.set(1,1,1),R.updateMatrix(),L.setMatrixAt(e,R.matrix)}L.instanceMatrix.needsUpdate=!0,f.add(L);let ne=ot(),z=new A(23.5,22.5),B=new ee({name:`Mat_Plinth_Contact_Shadow`,map:ne,transparent:!0,opacity:.72,depthWrite:!1}),H=new g(z,B,1);H.name=`Plinth_Contact_Shadow`,H.castShadow=!1,H.receiveShadow=!1,H.frustumCulled=!1,H.renderOrder=-10,R.position.set(0,-.955,0),R.rotation.set(-Math.PI*.5,0,0),R.scale.set(1,1,1),R.updateMatrix(),H.setMatrixAt(0,R.matrix),H.instanceMatrix.needsUpdate=!0,f.add(H);for(let e of i.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof re&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let ie=At(i),U=jt(i),se=ut(i);f.add(se.mesh);let ce=ht(i);f.add(ce.mesh);let le={spring:{voidColor:new D(`#05060b`),midColor:new D(`#13111c`),glowInner:new D(`#5a2440`),glowOuter:new D(`#220e1e`),floorBounce:new D(`#15101a`)},summer:{voidColor:new D(`#03060c`),midColor:new D(`#0d1626`),glowInner:new D(`#13354f`),glowOuter:new D(`#08182a`),floorBounce:new D(`#0d1421`)},autumn:{voidColor:new D(`#040406`),midColor:new D(`#0c0b10`),glowInner:new D(`#6c2f13`),glowOuter:new D(`#291207`),floorBounce:new D(`#261208`)},winter:{voidColor:new D(`#03060d`),midColor:new D(`#0d1624`),glowInner:new D(`#15365e`),glowOuter:new D(`#0c192c`),floorBounce:new D(`#0e1726`)}},W={spring:{voidColor:new D(`#354f6c`),midColor:new D(`#8ba3b8`),glowInner:new D(`#d4b4a8`),glowOuter:new D(`#6f859c`),floorBounce:new D(`#3b4552`)},summer:{voidColor:new D(`#274d7a`),midColor:new D(`#7da5cc`),glowInner:new D(`#bfd6ea`),glowOuter:new D(`#5a86b3`),floorBounce:new D(`#364556`)},autumn:{voidColor:new D(`#1b2738`),midColor:new D(`#6f5a4c`),glowInner:new D(`#e8a258`),glowOuter:new D(`#5b3c2b`),floorBounce:new D(`#221d1c`)},winter:{voidColor:new D(`#32455c`),midColor:new D(`#869cb3`),glowInner:new D(`#b6cce0`),glowOuter:new D(`#5d748f`),floorBounce:new D(`#374250`)}},ue=new D(`#8fb5ee`),de=new D(`#84b0f2`),fe=new D(`#8bb6f2`),pe=new D(`#9ec6fc`),me=new D(`#fff1e0`),he=new D(`#fff7ed`),K=new D(`#ffc482`),q=new D(`#dcebff`),ge=new V(-11.5,13.5,9.5),J=new V(-10.5,14.2,11),_e=new V(-9.6,16.2,11.4),Y=new V(-13.5,9.8,10.2),ve=new V(-11.2,10.4,12.2),ye=new D(`#7eaaf2`),be=new D(`#c9dcf2`),xe=new D(`#b8d6f7`),Se=new D(`#e0bfa0`),Ce=new D(`#cde0f7`),we=new D(`#2c446b`),Te=new D(`#070506`),Ee=new D(`#b7d0ea`),De=new D(`#a8ccf0`),Oe=new D(`#d6b99c`),ke=new D(`#c4d8ed`),Ae=new D(`#362d26`),je=new D(`#ff4d12`),Me=new D(`#ff6616`),Ne=new D(`#ff9836`),Pe=new D(`#ffae52`),X=new D(`#4be8dc`),Fe=new D(`#84df8e`),Ie=new D(`#ffce92`),Le=new D(`#e6f2ff`),Re=new D(`#34ebdc`),ze=new D(`#5be89d`),Be=new D,Ve=new D,He=new D,Ue=new D,We=new V,Z={spring:0,summer:0,autumn:1,winter:0},Ge=o,Ke=c,qe=d,Je=o?`balanced`:`high`,Ye=1,Xe=!1,et=0,st=1,ct=1,lt=1,dt=1,ft=1,pt=1,mt=1,gt=0,_t=2,vt=0,yt=r.shadowMap.enabled,bt=r.domElement.width,xt=r.domElement.height,St=new V(NaN,NaN,NaN),Ct=NaN,wt=NaN,Tt=NaN,Et=NaN,Dt,Ot,kt=i.props.Prop_Front_Door??null,Pt=i.props.Prop_Patio_Door??null,Ft=i.groups.Roof_Detachable??null,It=i.propAnimNodes.blindSlats[0]??null,Lt=kt?kt.rotation.y:0,Rt=Pt?Pt.position.x:0,zt=Ft?Ft.position.y:0,Bt=!Ft||Ft.visible,Vt=It?It.rotation.x:0,Ht=!1,Ut=null,Wt=e=>{Ht=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Ut=window.matchMedia(`(prefers-reduced-motion: reduce)`),Ht=Ut.matches,Ut.addEventListener?.(`change`,Wt)}catch{Ut=null}let Gt=()=>{_t=Math.max(_t,1),r.shadowMap.enabled&&(r.shadowMap.needsUpdate=!0)},Kt=()=>{Ke===`ultra`?(T.parent!==f&&f.add(T),k.parent!==f&&f.add(k),w.distance=9.4,Ye=3):(T.parent===f&&f.remove(T),k.parent===f&&f.remove(k),w.distance=13.5,Ye=1)},qt=()=>{let e=Object.keys(U);for(let t=0;t<e.length;t+=1){let n=e[t],r=qe?!0:n===`pcScreen`,i=U[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}F.toneMapped!==qe&&(F.toneMapped=qe,F.needsUpdate=!0)},Jt=e=>{let t=Math.max(0,e);return qe?t*2.8/(t+2.2):t},Yt=()=>{let e=Ge||Ke===`eco`||Je===`low`,t=e?1024:2048;(x.shadow.mapSize.x!==t||x.shadow.mapSize.y!==t)&&(x.shadow.mapSize.set(t,t),x.shadow.map&&(x.shadow.map.dispose(),x.shadow.map=null),x.shadow.needsUpdate=!0),x.shadow.radius=e?1.8:2.4,_t=Math.max(_t,2),r.shadowMap.enabled&&(r.shadowMap.needsUpdate=!0)};Kt(),qt(),Yt(),ce.mesh.visible=qe;let Xt=e=>{let t=e.qualityMode!==Ke,n=e.singlePass!==qe,r=e.isMobile!==Ge||t;Ke=e.qualityMode,Ge=e.isMobile,qe=e.singlePass,t&&Kt(),n&&(qt(),ce.mesh.visible=qe),r&&Yt()},Zt=()=>Ye,Qt=(e,t)=>{let n=t??Je;Xe&&e===Ge&&n===Je||(Ge=e,Je=n,Yt())};return{group:f,keyLight:x,rimLight:S,hemiLight:C,backdropMesh:b,update:t=>{let n=$e(t.dayFactor),a=$e(t.mainLightDimmer),o=$e(t.hearthIntensity),s=$e(t.blindsOpen),c=$e(t.cutawayFactor),l=t.time,u=t.reducedMotion??Ht,d=t.atriumPendantOn!==!1,f=t.terraceTubOn!==!1,p=t.stringLightsOn!==!1,m=t.wellnessMirrorMode??1,h=m===0?0:1,g=+(m===2),v=0;if(!Xe)(t.qualityMode!==void 0||t.singlePass!==void 0)&&Xt({qualityMode:t.qualityMode??Ke,isMobile:t.isMobile,singlePass:t.singlePass??qe}),Qt(t.isMobile,t.perfTier),st=+!!t.deskLampOn,ct=+!!t.bedsideLampOn,lt=+!!t.gardenLightsOn,dt=+!!d,ft=+!!f,pt=+!!p,mt=h,gt=g,et=l,Xe=!0;else{t.qualityMode!==void 0&&t.qualityMode!==Ke||t.singlePass!==void 0&&t.singlePass!==qe?Xt({qualityMode:t.qualityMode??Ke,isMobile:t.isMobile,singlePass:t.singlePass??qe}):(t.isMobile!==Ge||t.perfTier!==void 0&&t.perfTier!==Je)&&Qt(t.isMobile,t.perfTier),v=Math.min(.1,Math.max(0,l-et)),et=l;let e=1-Math.exp(-10*v);st+=(+!!t.deskLampOn-st)*e,ct+=(+!!t.bedsideLampOn-ct)*e,lt+=(+!!t.gardenLightsOn-lt)*e,dt+=(+!!d-dt)*e,ft+=(+!!f-ft)*e,pt+=(+!!p-pt)*e,mt+=(h-mt)*e,gt+=(g-gt)*e}let y=tt(t.seasonValue,Z);nt(Be,le.spring.voidColor,le.summer.voidColor,le.autumn.voidColor,le.winter.voidColor,y),nt(Ve,W.spring.voidColor,W.summer.voidColor,W.autumn.voidColor,W.winter.voidColor,y),_.uVoidColor.value.copy(Be).lerp(Ve,n),nt(Be,le.spring.midColor,le.summer.midColor,le.autumn.midColor,le.winter.midColor,y),nt(Ve,W.spring.midColor,W.summer.midColor,W.autumn.midColor,W.winter.midColor,y),_.uMidColor.value.copy(Be).lerp(Ve,n),nt(Be,le.spring.glowInner,le.summer.glowInner,le.autumn.glowInner,le.winter.glowInner,y),nt(Ve,W.spring.glowInner,W.summer.glowInner,W.autumn.glowInner,W.winter.glowInner,y),_.uGlowInner.value.copy(Be).lerp(Ve,n),nt(Be,le.spring.glowOuter,le.summer.glowOuter,le.autumn.glowOuter,le.winter.glowOuter,y),nt(Ve,W.spring.glowOuter,W.summer.glowOuter,W.autumn.glowOuter,W.winter.glowOuter,y),_.uGlowOuter.value.copy(Be).lerp(Ve,n),nt(Be,le.spring.floorBounce,le.summer.floorBounce,le.autumn.floorBounce,le.winter.floorBounce,y),nt(Ve,W.spring.floorBounce,W.summer.floorBounce,W.autumn.floorBounce,W.winter.floorBounce,y),_.uFloorBounce.value.copy(Be).lerp(Ve,n),_.uDayFactor.value=n;let b=rt(.92,.86,1.12,.9,y);_.uGlowStrength.value=E.lerp(b,.72,n);let ee=y.winter*n*.04;e.environmentIntensity=E.lerp(.1,.46,n)+ee+c*.03,nt(Be,ue,de,fe,pe,y),nt(Ve,me,he,K,q,y),x.color.copy(Be).lerp(Ve,n),it(We,J,_e,Y,ve,y),x.position.copy(ge).lerp(We,n);let D=rt(.86,.82,.88,1.14,y),O=rt(2.85,2.95,3.1,2.75,y);x.intensity=E.lerp(D,O,n);let A=r.domElement.width,j=r.domElement.height;(A!==bt||j!==xt)&&(bt=A,xt=j,_t=Math.max(_t,2));let M=r.shadowMap.enabled,N=M&&!yt;if(yt=M,M){r.shadowMap.autoUpdate&&(r.shadowMap.autoUpdate=!1);let e=kt?kt.rotation.y:0,a=Pt?Pt.position.x:0,o=Ft?Ft.position.y:0,l=!Ft||Ft.visible,d=It?It.rotation.x:0;Math.abs(d-Vt)>1e-4&&i.syncBlindSlats();let f=_t>0||N||x.shadow.map===null||Number.isNaN(St.x)||x.position.distanceToSquared(St)>1e-8||Math.abs(t.seasonValue-Ct)>1e-4||Math.abs(n-wt)>1e-4||Math.abs(c-Tt)>1e-4||Math.abs(s-Et)>1e-4||t.frontDoorOpen!==void 0&&t.frontDoorOpen!==Dt||t.patioDoorOpen!==void 0&&t.patioDoorOpen!==Ot||Math.abs(e-Lt)>1e-4||Math.abs(a-Rt)>1e-4||Math.abs(o-zt)>1e-4||l!==Bt||Math.abs(d-Vt)>1e-4;!f&&!u&&(vt+=v,vt>=(n>.08?Je===`low`?.2:Ge?.14:.1:Je===`low`?.5:Ge?.4:.25)&&(f=!0)),f&&(r.shadowMap.needsUpdate=!0,vt=0,_t>0&&--_t,St.copy(x.position),Ct=t.seasonValue,wt=n,Tt=c,Et=s,t.frontDoorOpen!==void 0&&(Dt=t.frontDoorOpen),t.patioDoorOpen!==void 0&&(Ot=t.patioDoorOpen),Lt=e,Rt=a,zt=o,Bt=l,Vt=d)}nt(He,be,xe,Se,Ce,y),S.color.copy(ye).lerp(He,n),S.intensity=E.lerp(.94,.84,n),nt(Ue,Ee,De,Oe,ke,y),C.color.copy(we).lerp(Ue,n),C.groundColor.copy(Te).lerp(Ae,n),C.intensity=E.lerp(.11,.44,n);let P=1-.58*n,te=o>.005?o**.78:0,ne=o>.01?o**1.55:0,z=.55+.45*ne,V=1+z*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),H=$e((V-.82)/.38),re=.38*te+.62*o;if(Ye===1){let e=(a*2.2+dt*.45+st*.35+ct*.35)*P*(1+c*.22);w.intensity=re*8.8*V*(1-.42*n)+e;let t=$e(re*1.15);Be.copy(je).lerp(Me,ne),Ve.copy(Be).lerp(Ne,H*(.35+.65*ne)),w.color.setHex(0xffa048).lerp(Ve,t),w.position.set(E.lerp(-.4,-2.75,t)+.04*z*t*Math.sin(l*9.1),E.lerp(2.15,1.18,t)+.03*z*t*Math.sin(l*11.4+.7),E.lerp(.32,.5,t)+.03*z*t*Math.cos(l*8.3))}else{w.intensity=re*8*V*(1-.45*n),Be.copy(je).lerp(Me,ne),w.color.copy(Be).lerp(Ne,H*(.35+.65*ne)),w.position.set(-3.22+.04*z*Math.sin(l*9.1),1.04+.03*z*Math.sin(l*11.4+.7),.5+.03*z*Math.cos(l*8.3)),T.intensity=(a*7.8+dt*1.2+re*1.15+st*1.15+pt*.45)*P*(1+c*.28);let e=a*.42+ct*.58,t=1+(1-s)*.12;k.intensity=(e*7.8+ft*.65)*P*t*(1+c*.28)}let ae=1-.82*n,oe=lt*.58*ae;if(F.opacity=oe,L.visible=oe>.008&&I.length>0,L.visible){let e=.86+.14*lt;R.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<I.length;t+=1){let n=I[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));R.position.set(n.position[0],n.position[1]+.045,n.position[2]),R.scale.set(r,r,1),R.updateMatrix(),L.setMatrixAt(t,R.matrix)}L.instanceMatrix.needsUpdate=!0}B.opacity=E.lerp(.68,.84,n);let G=E.lerp(1,.36,n),Ze=E.lerp(1,.42,n),Qe=E.lerp(1,.62,n),at=E.lerp(1,.58,n),ot=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),ut=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),ht=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);Mt(U.hearth,Jt(te*3.55*ot*Qe));let At=o>.01;for(let e=0;e<i.emissives.flames.length;e+=1)i.emissives.flames[e].visible=At;Mt(U.flames,Jt(ne*4.15*ut*Qe),ne);let jt=1-.58*c;Mt(U.soffit,Jt(a*3.45*G*jt),a),Mt(U.stepLed,Jt(a*2.85*G),a),Mt(U.cove,Jt(a*2.85*G),a),Mt(U.dimmerHalo,Jt((.32+.68*a)*2.35*at),.32+.68*a),Mt(U.floorLamp,Jt(a*2.95*Ze),a);let Ut=Math.max(lt*.9,a*.65);Mt(U.deckLantern,Jt(Ut*2.65*ht*G),Ut),Mt(U.bollard,Jt(lt*4.9*G),lt),Mt(U.deskLamp,Jt(st*3.15*Ze),st),Mt(U.bedsideLamp,Jt(ct*2.95*Ze),ct);let Wt=1.85*(.45+.55*a)*E.lerp(1,.58,n);Mt(U.atriumPendant,Jt(E.lerp(.04,Wt,dt)),dt);let Gt=E.lerp(1,.72,n);if(t.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);Be.copy(Pe).lerp(X,e);let t=(1.92+.56*e)*Gt;Nt(U.espressoLed,Be,Jt(t),1)}else t.espressoCupReady?Nt(U.espressoLed,Fe,Jt(1.6*Gt),1):Nt(U.espressoLed,Pe,Jt(.9*Gt),.85);Mt(U.tubLed,Jt(E.lerp(2.3,.9,n)*ft),ft),Ve.copy(Ie).lerp(Le,gt);let Kt=E.lerp(2.35,2.55,gt),qt=E.lerp(1.55,1.75,gt);Nt(U.wellnessHalo,Ve,Jt(E.lerp(Kt,qt,n)*mt),mt);let Yt=E.lerp(3,1.15,n);Mt(U.stringBulbs,Jt(E.lerp(.02,Yt,pt)),pt);let Zt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);Mt(U.mantelCandles,Jt(Zt*E.lerp(1,.52,n)),1),Mt(U.sconces,Jt(E.lerp(2.4,.5,n)*lt),lt),ie.update(t,v,y);let $t=t.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);He.copy(t.pillTakenToday?ze:Re),Nt(U.pillLed,He,Jt((t.pillTakenToday?1.85:2.25)*$t*at));let en=1+.1*Math.sin(l*2.2+1);Mt(U.weatherRing,Jt(2.45*en*at));let tn=t.vinylPlaying===!1?.45:1,nn=1+.06*Math.sin(l*2.6+.4);Mt(U.vinylLed,Jt(2.3*tn*nn*at));let rn=(1-n)*(1-c),an=(.25+.75*a)*$e(a/.05),on=Math.min(.05,.044*rn*an),sn=Math.min(.06,.052*rn*(.25+.75*a)*lt);if(se.uniforms.uSoffitAlpha.value=on,se.uniforms.uSconceAlpha.value=sn,se.mesh.visible=on>.002||sn>.002,qe){let e=1-.76*n,t=ne*ut*(1-.56*n),r=lt*e,i=pt*e,o=lt*e*(.35+.65*a),s=dt*(.45+.55*a)*(1-.62*n),c=Ut*ht*e;ce.uniforms.uGroupDriveA.value.set(t,r,i,o),ce.uniforms.uGroupDriveB.value.set(s,c),ce.mesh.visible=t>.01||r>.01||i>.01||o>.01||s>.01||c>.01}else ce.mesh.visible&&(ce.mesh.visible=!1)},setQuality:Qt,setPerfTier:e=>{Xe&&e===Je||(Je=e,Yt())},setRenderMode:Xt,getActivePointLightCount:Zt,requestShadowUpdate:Gt,dispose:()=>{Ut?.removeEventListener?.(`change`,Wt),Ut=null,e.remove(f),e.environment===h.texture&&(e.environment=null),h.dispose(),ce.dispose(),se.dispose(),ie.dispose(),v.dispose(),y.dispose(),L.dispose(),N.dispose(),F.dispose(),M.dispose(),H.dispose(),z.dispose(),B.dispose(),ne.dispose(),x.shadow.map&&(x.shadow.map.dispose(),x.shadow.map=null)}}}var Ft=`modulepreload`,It=function(e){return`/home/`+e},Lt={},Rt={},zt=function(e){return e.pathname.endsWith(`.css`)},Bt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Vt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=It(t,n);let r=s(t),i=zt(r);return Bt(Lt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Rt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Ft,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Rt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Rt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Ht=null,Ut=null;function Wt(){return Ht?Promise.resolve(Ht):(Ut||=Vt(()=>import(`./postprocessingVendor-0d_RRZkW.js`).then(e=>(Ht=e,e)),__vite__mapDeps([0,1,2])),Ut)}var Gt=1.08,Kt=.78,qt=1.05,Jt=.26,Yt=.62,Xt=.3,Zt=.48;function Qt(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function $t(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,u=r?.exposure??Gt,d=r?.bloomIntensity??Kt,f=r?.bloomThreshold??qt,p=r?.bloomSmoothing??Jt,m=r?.bloomRadius??Yt,h=r?.vignetteOffset??Xt,g=r?.vignetteDarkness??Zt,_=0,v=0,y=new P,b=Ht,x=null,S=null,C=null,w=null,T=null,E=null,ee=null,D=null,O=null,k=!1,A=null,j=()=>{e.toneMapping=s||c||x===null?6:0,e.toneMappingExposure=u},M=()=>!x||!b?null:O||(ee=new b.ToneMappingEffect({mode:b.ToneMappingMode.AGX}),D=new b.VignetteEffect({offset:h,darkness:g}),O=new b.EffectPass(n,ee,D),O.renderToScreen=!0,O.enabled=!1,x.addPass(O),O),N=()=>{if(!x||!C||!E)return;let e=Qt(o,a,i);if(x.multisampling!==e.multisampling&&(x.multisampling=e.multisampling),k=e.bloomEnabled,e.bloomEnabled)C.mipmapBlurPass.levels!==e.bloomLevels&&(C.mipmapBlurPass.levels=e.bloomLevels),Math.abs(C.resolution.scale-e.bloomResolutionScale)>.001&&(C.resolution.scale=e.bloomResolutionScale),Math.abs(C.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(C.luminancePass.resolution.scale=e.luminanceResolutionScale),E.enabled=!0,O&&(O.enabled=!1);else{let e=M();E.enabled=!1,e&&(e.enabled=!0)}},F=r=>{if(l||x)return;b=r;let s=Qt(o,a,i);x=new r.EffectComposer(e,{frameBufferType:ie,multisampling:s.multisampling}),x.autoRenderToScreen=!1,S=new r.RenderPass(t,n),S.renderToScreen=!1,C=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:f,luminanceSmoothing:p,intensity:d,radius:m,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),C.luminancePass.resolution.scale=s.luminanceResolutionScale,w=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),T=new r.VignetteEffect({offset:h,darkness:g}),E=new r.EffectPass(n,C,w,T),E.renderToScreen=!0,x.addPass(S),x.addPass(E),N(),_>0&&v>0?x.setSize(_,v,!1):(e.getSize(y),y.x>0&&y.y>0&&x.setSize(Math.floor(y.x),Math.floor(y.y),!1)),j()},I=()=>l||s||c?Promise.resolve():x?(N(),j(),Promise.resolve()):Ht?(F(Ht),Promise.resolve()):(A||=Wt().then(e=>{A=null,l||s||c?j():F(e)}).catch(e=>{A=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),j()}),A);j(),s||I();let te=()=>l||s||c?Promise.resolve():I(),L=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,x&&N()};return{get composer(){return x},get bloomEffect(){return C},get toneMappingEffect(){return w},get vignetteEffect(){return T},ensureReady:te,render:r=>{l||(s||c||!x?e.render(t,n):x.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));_=n,v=r,x&&x.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(u=t.exposure,e.toneMappingExposure=u),t.bloomIntensity!==void 0&&(d=t.bloomIntensity,C&&(C.intensity=d)),t.bloomThreshold!==void 0&&(f=t.bloomThreshold,C&&(C.luminanceMaterial.threshold=f)),t.bloomSmoothing!==void 0&&(p=t.bloomSmoothing,C&&(C.luminanceMaterial.smoothing=p)),t.bloomRadius!==void 0&&(m=t.bloomRadius,C&&(C.mipmapBlurPass.radius=m)),t.vignetteOffset!==void 0&&(h=t.vignetteOffset,T&&(T.offset=h),D&&(D.offset=h)),t.vignetteDarkness!==void 0&&(g=t.vignetteDarkness,T&&(T.darkness=g),D&&(D.darkness=g))},setQuality:L,setPerfTier:L,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!x||!k||!C?0:C.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&x!==null&&k,setSinglePass:e=>{l||(s=e,!s&&!c&&I(),j())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&I(),j())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,C?.dispose(),w?.dispose(),T?.dispose(),E?.dispose(),ee?.dispose(),D?.dispose(),O?.dispose(),S?.dispose(),x?.dispose(),C=null,w=null,T=null,E=null,ee=null,D=null,O=null,S=null,x=null)}}}var en=240,tn=90,nn=210,rn=650,an=14,on=40,sn=24,cn=52,ln=28,un=14,dn=90,fn=new V(-9,0,-8.5),pn=new V(18,11,17),mn=.14;function hn(){let e=G.floors.groundCabin.box,t=fe.living.box3,n=G.floors.loftMezzanine.footprint,r=G.floors.upperRoofTerrace.box,i=G.chimney.flueBox,a=G.roof.slopePlane,o=G.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??G.loftFloorY+.08;return{uRoofParams:{value:new C(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new V(e.min[0]-mn,-.25,e.min[2]-mn)},uExclGroundMax:{value:new V(e.max[0]+mn,o+.04,e.max[2]+mn)},uExclAtriumMin:{value:new V(t.min[0]-mn,G.groundCeilingY,r.max[2]-mn)},uExclAtriumMaxXZ:{value:new P(t.max[0]+mn,t.max[2]+mn)},uExclLoftMin:{value:new V(n.min[0]-mn,n.min[1],n.min[2]-mn)},uExclLoftMaxXZ:{value:new P(n.max[0]+mn,n.max[2]+mn)},uExclFlueMin:{value:new V(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new V(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var gn=`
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
`;function yn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function bn(e){return e<0?0:e>1?1:e}function xn(e,t,n){let r=bn((n-e)/(t-e));return r*r*(3-2*r)}function Sn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=bn((a-n)/(r-n));return 1-o*o*(3-2*o)}function Cn(e,t,n,r){let a=new i(t.clone(),n);e.boundingSphere=a,e.boundingBox=new te(new V(t.x-n,t.y-n,t.z-n),new V(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=a.clone(),r.boundingBox=e.boundingBox.clone())}function wn(e,t){let n=new I;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Tn(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new N;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function En(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new N;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function Dn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new N;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function On(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new N;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function kn(e){let t=yn(104729),n=Tn(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=G.trees.filter(e=>e.species!==`pine`);for(let e=0;e<en;e++){let n,s,c;if(e<Math.floor(en*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(i,4)),n.setAttribute(`aDrift`,new p(a,4));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),c=new g(n,s,en);return c.name=`Particles_Spring_Petals`,c.renderOrder=10,wn(c,en),Cn(n,new V(0,5.2,0),17.5,c),{mesh:c,geometry:n,material:s}}function An(e){let t=yn(229937),n=new N,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=G.trees,s=G.shrubs;for(let e=0;e<tn;e++){let n,c,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=s[(e-42)%s.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,c=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),c=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=c,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aOrbit`,new x(i,4)),n.setAttribute(`aPulse`,new x(a,4)),Cn(n,new V(0,2.2,0),14);let l=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),d=new c(n,l);return d.name=`Particles_Summer_Fireflies`,d.renderOrder=14,{points:d,geometry:n,material:l}}function jn(e){let t=yn(389117),n=En(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),s=[new D(`#d86c1c`),new D(`#b12418`),new D(`#e6a227`),new D(`#943916`),new D(`#d64718`)],c=new D,l=G.trees.filter(e=>e.species!==`pine`);for(let e=0;e<nn;e++){let n,u,d;if(e<Math.floor(nn*.36)&&l.length>0){let r=l[e%l.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,d=r.position[2]+Math.sin(i)*a,u=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,d=-7.9+t()*15.8,u=t()*10.4;r[e*3]=n,r[e*3+1]=u,r[e*3+2]=d,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=s[Math.floor(t()*s.length)],p=s[Math.floor(t()*s.length)];c.copy(f).lerp(p,t()*.45),o[e*3]=c.r,o[e*3+1]=c.g,o[e*3+2]=c.b}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(i,4)),n.setAttribute(`aDrift`,new p(a,4)),n.setAttribute(`aColor`,new p(o,3));let d=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),f=new g(n,d,nn);return f.name=`Particles_Autumn_Leaves`,f.renderOrder=11,wn(f,nn),Cn(n,new V(0,5.2,0),17.5,f),{mesh:f,geometry:n,material:d}}function Mn(e){let t=yn(541063),n=new N,r=new Float32Array(rn*3),i=new Float32Array(rn*4);for(let e=0;e<rn;e++)r[e*3]=fn.x+t()*pn.x,r[e*3+1]=fn.y+t()*pn.y,r[e*3+2]=fn.z+t()*pn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aSnow`,new x(i,4)),Cn(n,new V(0,5.5,0),18);let a=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:fn},uVolSize:{value:pn},...e.exclusion},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new c(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function Nn(e){let t=yn(777313),n=G.chimney.fireboxBox,r=K.Prop_Fireplace.animation.pivot,i=new V(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),a=new l;a.name=`Particles_Fireplace_Group`,a.position.copy(i);let o=Dn(),s=new Float32Array(42),d=new Float32Array(56),f=new Float32Array(42),m=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<an;e++){let n=m[e];s[e*3]=n[0],s[e*3+1]=n[1],s[e*3+2]=n[2],d[e*4]=n[3],d[e*4+1]=n[4],d[e*4+2]=n[5]*Math.PI/180,d[e*4+3]=t()*Math.PI*2,f[e*3]=-.022-t()*.022,f[e*3+1]=(t()-.5)*.035,f[e*3+2]=4.6+t()*2.8}o.setAttribute(`aFlameOffset`,new p(s,3)),o.setAttribute(`aFlameSpec`,new p(d,4)),o.setAttribute(`aFlameCurve`,new p(f,3));let h=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),_=new g(o,h,an);_.name=`Particles_Fireplace_Flames`,_.renderOrder=15,wn(_,an),Cn(o,new V(0,.28,0),2.2,_),a.add(_);let v=new N,y=new Float32Array(120),b=new Float32Array(160),S=new Float32Array(120);for(let e=0;e<on;e++)y[e*3]=(t()-.5)*.22,y[e*3+1]=t()*.04,y[e*3+2]=(t()-.5)*.36,b[e*4]=t(),b[e*4+1]=.42+t()*.52,b[e*4+2]=.025+t()*.055,b[e*4+3]=3.2+t()*4.2,S[e*3]=3.5+t()*4.5,S[e*3+1]=-.04-t()*.05,S[e*3+2]=(t()-.5)*.08;v.setAttribute(`position`,new x(y,3)),v.setAttribute(`aSpark`,new x(b,4)),v.setAttribute(`aSparkDir`,new x(S,3)),Cn(v,new V(0,.3,0),2.2);let C=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),w=new c(v,C);w.name=`Particles_Fireplace_Sparks`,w.renderOrder=16,a.add(w);let T=new N,E=new Float32Array(72),ee=new Float32Array(96);for(let e=0;e<sn;e++){let n=e/sn*Math.PI*2+t()*.4,r=Math.sqrt(t());E[e*3]=Math.cos(n)*r*.13,E[e*3+1]=-.015+t()*.068,E[e*3+2]=Math.sin(n)*r*.21,ee[e*4]=t()*Math.PI*2,ee[e*4+1]=1.4+t()*2,ee[e*4+2]=6+t()*6.5,ee[e*4+3]=t()}T.setAttribute(`position`,new x(E,3)),T.setAttribute(`aCoal`,new x(ee,4)),Cn(T,new V(0,.04,0),1.8);let D=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),O=new c(T,D);return O.name=`Particles_Fireplace_Embers`,O.renderOrder=14,a.add(O),{group:a,flameMesh:_,sparkPoints:w,coalPoints:O,geometries:[o,v,T],materials:[h,C,D]}}function Pn(e){let t=yn(918273),n=G.chimney.smokeOrigin,r=new h(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<cn;e++){let n=(e+t()*.85)/cn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new p(i,4)),r.setAttribute(`aNozzle`,new p(a,3));let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new g(r,o,cn);return s.name=`Particles_Chimney_Smoke`,s.position.set(n[0],n[1],n[2]),s.renderOrder=13,wn(s,cn),Cn(r,new V(.9,2.8,-.5),9.5,s),{mesh:s,geometry:r,material:o}}function Fn(e){return{material:new u({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function In(e){let t=yn(613921),n=K.Prop_Terrace_Tub.animation.pivot,r=new V(n[0],3.84,n[2]),i=new h(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<ln;e++){let n=(e+t()*.82)/ln;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/ln*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new p(a,4)),i.setAttribute(`aRing`,new p(o,4));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),c=new g(i,s,ln);return c.name=`Particles_Tub_Steam`,c.position.copy(r),c.renderOrder=13,wn(c,ln),Cn(i,new V(.05,.45,0),1.8,c),{mesh:c,geometry:i,material:s}}function Ln(e){let t=yn(824519),n=new V(-1.62,1.15,-2.62),r=On(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<un;e++){let n=(e+t()*.78)/un;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/un*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new p(i,4)),r.setAttribute(`aCurl`,new p(a,4));let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),s=new g(r,o,un);return s.name=`Particles_Espresso_Steam`,s.position.copy(n),s.renderOrder=14,wn(s,un),Cn(r,new V(0,.22,0),.75,s),{mesh:s,geometry:r,material:o}}function Rn(e){let t=yn(947381),n=new N,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<dn;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aDrift`,new x(i,4)),n.setAttribute(`aMote`,new x(a,4)),Cn(n,new V(0,2.8,-.5),7.5);let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new c(n,o);return s.name=`Particles_Interior_Dust`,s.renderOrder=9,{points:s,geometry:n,material:o}}function zn(e){let t=new l;t.name=`Season_Particles_Root`;let n=hn(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=kn(r),a=An(r),o=jn(r),s=Mn(r),c=Nn(r),u=Pn(r),d=Fn(r),f=In(r),p=Ln(r),m=Rn(r);t.add(i.mesh,a.points,o.mesh,s.points,c.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,l=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=bn(e.hearthIntensity),_=d?g>.001?g:h:0,ee=e.terraceTubOn===!1?0:1,D=bn(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),O=xn(.2,.72,bn(e.cutawayFactor??0)),k=Math.max(+!!e.isInterior,O),A=!!e.isMobile,j=(.18+.82*k)*(A?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=l,C=_,w=ee,T=D,E=j;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(l-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(ee-w)*t,ee===0&&w<.002&&(w=0);let i=D>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(D-T)*a,D===0&&T<.002&&(T=0);let o=1-Math.exp(-r*5);E+=(j-E)*o}else x=n,S=l,C=_,w=ee,T=D,E=j}let M=Sn(e.seasonValue,0),N=Sn(e.seasonValue,1),P=Sn(e.seasonValue,2),F=Sn(e.seasonValue,3),I=bn(e.chimneySmokeIntensity),te=1+.55*bn(P+F);r.uMotionTime.value=b,r.uDayFactor.value=bn(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=M,r.uSummerWeight.value=N,r.uAutumnWeight.value=P,r.uWinterWeight.value=F,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=I,r.uTubActive.value=w,r.uTubSteamBoost.value=te,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let L=A?Math.round(dn*.5):dn;m.geometry.drawRange.count!==L&&m.geometry.setDrawRange(0,L),i.mesh.visible=M>.002,a.points.visible=N>.002,o.mesh.visible=P>.002,s.points.visible=F>.002,c.group.visible=C>.002,u.mesh.visible=I>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of c.geometries)e.dispose();for(let e of c.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Bn=[`spring`,`summer`,`autumn`,`winter`],Vn={spring:0,summer:1,autumn:2,winter:3},Hn=[.88,.52,.2,0],Un=`nordic_cabin_discovered_v2`,Wn=`nordic_cabin_quality_v1`,Gn=5.5,Kn=.25,qn=15;function Jn(e){return typeof e==`string`&&Object.prototype.hasOwnProperty.call(K,e)}function Yn(e){let t=new Set,n=[];for(let r of e)Jn(r)&&!t.has(r)&&(t.add(r),n.push(r));return n}function Xn(){if(typeof window>`u`)return[];try{let e=window.localStorage?.getItem(Un);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?Yn(t):[]}catch{return[]}}function Zn(e){if(typeof window<`u`)try{window.localStorage?.setItem(Un,JSON.stringify(e))}catch{}}function Qn(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function $n(e){return e===2?1:e===1?.46:0}function er(e){return!Number.isFinite(e)||e<=0?0:e>=1.5?2:1}function tr(e){return e===`rain`||e===`lofi`?e:`hearth`}function nr(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function rr(e){return Number.isFinite(e)?(e%4+4)%4:2}function ir(e){return Math.round(e*10)/10}function ar(e){return Math.round(e)}function or(e,t,n=4){let r=((t-e)%n+n)%n;return r>n*.5?r-n:r}function sr(e){let t=rr(e);return{spring:Math.max(0,1-Math.abs(or(t,0,4))),summer:Math.max(0,1-Math.abs(or(t,1,4))),autumn:Math.max(0,1-Math.abs(or(t,2,4))),winter:Math.max(0,1-Math.abs(or(t,3,4)))}}function cr(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}catch{return!1}}function lr(){if(typeof window>`u`)return!1;if(window.innerWidth<=768)return!0;if(typeof window.matchMedia==`function`)try{return window.matchMedia(`(pointer: coarse)`).matches&&window.innerWidth<=1024}catch{return!1}return!1}function ur(e){return e===`eco`||e===`ultra`?e:null}function dr(){if(typeof window<`u`){try{let e=ur(new URLSearchParams(window.location.search).get(`quality`)?.trim().toLowerCase());if(e)return e}catch{}try{let e=ur(window.localStorage?.getItem(Wn));if(e)return e}catch{}}return lr()?`eco`:`ultra`}function fr(e){if(typeof window<`u`)try{window.localStorage?.setItem(Wn,e)}catch{}}function pr(e=new Date){let t=e.getMonth();try{let n=new Intl.DateTimeFormat(`en-US`,{month:`numeric`,timeZone:`Asia/Hong_Kong`}).format(e),r=Number.parseInt(n,10);Number.isFinite(r)&&r>=1&&r<=12&&(t=r-1)}catch{}return t>=2&&t<=4?`spring`:t>=5&&t<=7?`summer`:t>=8&&t<=10?`autumn`:`winter`}function mr(e){let t=rr(e);return Bn[Math.round(t)%4]??`autumn`}function hr(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;if(i){let i=e+a*(1-Math.exp(-n*8*r));return Math.abs(t-i)<.001?t:i}return e+a*(1-Math.exp(-n*r))}function gr(e,t){if(e===0)return 0;let n=nr(t.autumn+t.winter,0,1),r=e===1?.56:1;return nr((.68+.32*n)*r,0,1)}function _r(e,t){return{tempC:21*e.spring+30*e.summer+18*e.autumn+4*e.winter+(t-.35)*1.4,humidityPct:nr(70*e.spring+76*e.summer+58*e.autumn+48*e.winter-(t-.5)*4,30,96)}}function vr(e){let t=e.areas.living,n=`Hearth Idle · Ambient`,r=`壁爐待機 · 恆溫舒適`;e.espressoBrewing?(n=`Espresso Brewing · Living`,r=`正在沖煮特濃咖啡`):e.hearthStage===2?e.frontDoorOpen?(n=`Hearth Roaring · Entry Open`,r=`壁爐旺火 · 正門開啟`):e.espressoCupReady?(n=`Hearth Roaring · Cup Ready`,r=`壁爐旺火 · 熱咖啡備好`):(n=`Hearth Roaring · Cozy Warmth`,r=`壁爐旺火 · 溫暖舒適`):e.hearthStage===1?e.espressoCupReady?(n=`Low Embers · Cup Ready`,r=`壁爐微炭 · 熱咖啡備好`):e.atriumPendantOn?(n=`Low Embers · Pendant Warm`,r=`壁爐微炭 · 吊燈柔亮`):(n=`Low Embers · Gentle Glow`,r=`壁爐微炭 · 柔和餘溫`):e.espressoCupReady?(n=`Hearth Off · Cup Ready`,r=`壁爐已熄 · 熱咖啡備好`):e.atriumPendantOn?(n=`Hearth Off · Pendant Lit`,r=`壁爐已熄 · 吊燈亮著`):t.tempC<18.2&&(n=`Hearth Off · Cooling`,r=`壁爐已熄 · 室內微涼`);let i=`Screens Active · Low Glare`,a=`雙屏待機 · 柔和微光`;e.deskLampOn&&(i=`Task Lamp On · Focus Ready`,a=`書檯燈亮 · 專注工作`);let o=`Mirror Off · Training Ready`,s=`訓練空間 · 準備就緒`;e.patioDoorOpen&&e.workoutSessionLogged?(o=`Fresh Breeze · Session Logged`,s=`露台通風 · 今日已訓練`):e.patioDoorOpen?(o=`Patio Open · Fresh Airflow`,s=`趟門開啟 · 自然通風`):e.workoutSessionLogged?(o=`Training Complete · Cool`,s=`今日已訓練 · 舒爽恆溫`):e.wellnessMirrorMode===2?(o=`Mirror Daylight 5200K · Ready`,s=`感應鏡日光 5200K · 就緒`):e.wellnessMirrorMode===1&&(o=`Mirror Warm 3000K · Ready`,s=`感應鏡暖光 3000K · 就緒`);let c=`Dark Rest · Quiet`,l=`柔暗安睡 · 靜謐`;e.bedsideLampOn&&e.loftBlindsOpen>.35?(c=`Warm Lamp · Blinds Open`,l=`床頭暖燈 · 百葉簾開`):e.bedsideLampOn?(c=`Cozy Lamp · Blinds Drawn`,l=`床頭暖燈 · 百葉簾閉`):e.loftBlindsOpen>.35&&(c=`Daylight View · Restful`,l=`全景採光 · 舒眠恆溫`);let u=`Quiet Night Deck`,d=`露台靜謐 · 燈光已關`;e.terraceTubOn&&e.stringLightsOn?(u=`Hinoki Tub · String Lights`,d=`檜木湯池 · 串燈暖亮`):e.terraceTubOn?(u=`Hinoki Tub Steaming`,d=`檜木湯池 · 暖霧繚繞`):e.stringLightsOn?(u=`Edison String Lights On`,d=`露台愛迪生燈串亮`):e.gardenLightsOn&&(u=`Bollard Uplights On`,d=`庭園矮燈亮 · 戶外露台`);let f=u,p=d;if(e.weather.source===`open-meteo`){let t=e.weather.conditionEn??`Live HK`,n=e.weather.conditionZh??`香港即時`;e.terraceTubOn||e.stringLightsOn||e.gardenLightsOn?(f=`${t} · ${u}`,p=`${n} · ${d}`):(f=`${t} · Outdoor`,p=`${n} · 戶外露台`)}return{living:{statusTextEn:n,statusTextZh:r},study:{statusTextEn:i,statusTextZh:a},wellness:{statusTextEn:o,statusTextZh:s},loft:{statusTextEn:c,statusTextZh:l},deck:{statusTextEn:f,statusTextZh:p}}}function yr(){return{living:{id:`living`,tempC:22.4,humidityPct:fe.living.defaultHumidityPct,lightOn:!0,statusTextEn:`Hearth Roaring · Cozy Warmth`,statusTextZh:`壁爐旺火 · 溫暖舒適`},study:{id:`study`,tempC:fe.study.defaultTempC,humidityPct:fe.study.defaultHumidityPct,lightOn:!0,statusTextEn:`Task Lamp On · Focus Ready`,statusTextZh:`書檯燈亮 · 專注工作`},wellness:{id:`wellness`,tempC:fe.wellness.defaultTempC,humidityPct:fe.wellness.defaultHumidityPct,lightOn:!0,statusTextEn:`Mirror Warm 3000K · Ready`,statusTextZh:`感應鏡暖光 3000K · 就緒`},loft:{id:`loft`,tempC:fe.loft.defaultTempC,humidityPct:fe.loft.defaultHumidityPct,lightOn:!0,statusTextEn:`Warm Lamp · Blinds Open`,statusTextZh:`床頭暖燈 · 百葉簾開`},deck:{id:`deck`,tempC:18,humidityPct:58,lightOn:!0,statusTextEn:`Hinoki Tub · String Lights`,statusTextZh:`檜木湯池 · 串燈暖亮`}}}function br(){let[e,,t]=ue.interiorSpawn.spawnPosition,[n,,r]=ue.interiorSpawn.spawnTarget;return Math.atan2(n-e,r-t)}function xr(){let e=ue.interiorSpawn.spawnPosition;return{season:`autumn`,seasonValue:2,targetSeasonValue:2,seasonAutoSynced:!1,timeOfDay:`night`,dayFactor:0,weather:{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:18,humidityPct:58,weatherCode:2,isDay:!1,fetchedAt:null,conditionEn:`Crisp Dusk`,conditionZh:`微涼夜色`,iconKey:`partly-cloudy-night`},viewMode:`isometric`,activeAreaId:null,openCardAreaId:null,focusedProp:null,nearbyProp:null,lang:`zh`,qualityMode:dr(),cameraPerspective:`third`,audioEnabled:!1,reducedMotion:cr(),portalModalProp:null,inspectingProp:null,cinemaTourActive:!1,discoveredProps:Xn(),frontDoorOpen:!1,patioDoorOpen:!1,fireplaceOn:!0,hearthStage:2,hearthIntensity:1,chimneySmokeIntensity:1,mainLightDimmer:.88,vinylPlaying:!1,vinylMood:`hearth`,deskLampOn:!0,loftBlindsOpen:.78,bedsideLampOn:!0,gardenLightsOn:!0,pillTakenToday:!1,workoutSessionLogged:!1,atriumPendantOn:!0,espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0,clockSmoothSweep:!0,terraceTubOn:!0,wellnessMirrorMode:1,stringLightsOn:!0,areas:yr(),playerPos:[e[0],e[1],e[2]],playerYaw:br()}}function Sr(e){let t=0,n=1/0;for(let r=0;r<Hn.length;r++){let i=Math.abs(e-Hn[r]);i<n&&(n=i,t=r)}return Hn[(t+1)%Hn.length]}function Cr(e){return typeof e==`boolean`?e:e>.5}function wr(e){let t=xr();if(!e)return t;let n={...t,...e,areas:e.areas?{...t.areas,...e.areas}:t.areas,weather:e.weather?{...t.weather,...e.weather}:t.weather};return e.hearthStage===void 0?e.fireplaceOn!==void 0&&(n.fireplaceOn=!!e.fireplaceOn,n.hearthStage=n.fireplaceOn?2:0,e.hearthIntensity===void 0&&(n.hearthIntensity=$n(n.hearthStage))):(n.hearthStage=Qn(e.hearthStage),n.fireplaceOn=n.hearthStage>0,e.hearthIntensity===void 0&&(n.hearthIntensity=$n(n.hearthStage))),e.qualityMode!==void 0&&(n.qualityMode=ur(e.qualityMode)??t.qualityMode),n.vinylMood=tr(n.vinylMood),n.wellnessMirrorMode=er(n.wellnessMirrorMode),n.espressoBrewProgress=nr(n.espressoBrewProgress,0,1),n.espressoSteamLevel=nr(n.espressoSteamLevel,0,1),n.discoveredProps=Yn(n.discoveredProps),n}function Tr(e){let t=new Set,n=e=>{let t=vr(e),n=e.fireplaceOn||e.mainLightDimmer>.05||e.atriumPendantOn,r=e.deskLampOn||e.mainLightDimmer>.1,i=e.wellnessMirrorMode>0||e.mainLightDimmer>.08,a=e.bedsideLampOn||e.mainLightDimmer>.15,o=e.gardenLightsOn||e.stringLightsOn||e.terraceTubOn;return{...e,areas:{living:{...e.areas.living,lightOn:n,...t.living},study:{...e.areas.study,lightOn:r,...t.study},wellness:{...e.areas.wellness,lightOn:i,...t.wellness},loft:{...e.areas.loft,lightOn:a,...t.loft},deck:{...e.areas.deck,lightOn:o,...t.deck}}}},r=n(wr(e)),i=0,a=+(r.viewMode===`cutaway`),o=!1,s=r,c=0,l={living:{tempC:r.areas.living.tempC,humidityPct:r.areas.living.humidityPct},study:{tempC:r.areas.study.tempC,humidityPct:r.areas.study.humidityPct},wellness:{tempC:r.areas.wellness.tempC,humidityPct:r.areas.wellness.humidityPct},loft:{tempC:r.areas.loft.tempC,humidityPct:r.areas.loft.humidityPct},deck:{tempC:r.areas.deck.tempC,humidityPct:r.areas.deck.humidityPct}},u=()=>{s=r,c=0;for(let e of Array.from(t))e(r)},d=e=>{let t=typeof e==`function`?e(r):e;if(!t||Object.keys(t).length===0)return;let i={...r,...t,areas:t.areas?{...r.areas,...t.areas}:r.areas,weather:t.weather?{...r.weather,...t.weather}:r.weather},a=Object.prototype.hasOwnProperty.call(t,`audioEnabled`),s=Object.prototype.hasOwnProperty.call(t,`vinylPlaying`);a&&!s?i.vinylPlaying=i.audioEnabled:s&&!a&&(i.audioEnabled=i.vinylPlaying);let c=Object.prototype.hasOwnProperty.call(t,`hearthStage`),d=Object.prototype.hasOwnProperty.call(t,`fireplaceOn`);if(c){let e=Qn(i.hearthStage);i.hearthStage=e,i.fireplaceOn=e>0}else if(d){let e=!!i.fireplaceOn;i.fireplaceOn=e,i.hearthStage=e?r.hearthStage>0?r.hearthStage:2:0}if(Object.prototype.hasOwnProperty.call(t,`qualityMode`)&&(i.qualityMode=ur(i.qualityMode)??r.qualityMode),Object.prototype.hasOwnProperty.call(t,`vinylMood`)&&(i.vinylMood=tr(i.vinylMood)),Object.prototype.hasOwnProperty.call(t,`wellnessMirrorMode`)&&(i.wellnessMirrorMode=er(i.wellnessMirrorMode)),Object.prototype.hasOwnProperty.call(t,`espressoBrewProgress`)&&(i.espressoBrewProgress=nr(i.espressoBrewProgress,0,1)),Object.prototype.hasOwnProperty.call(t,`espressoSteamLevel`)&&(i.espressoSteamLevel=nr(i.espressoSteamLevel,0,1)),Object.prototype.hasOwnProperty.call(t,`discoveredProps`)&&(i.discoveredProps=Yn(i.discoveredProps)),Object.prototype.hasOwnProperty.call(t,`season`)&&!Object.prototype.hasOwnProperty.call(t,`targetSeasonValue`)&&(i.targetSeasonValue=Vn[i.season],Object.prototype.hasOwnProperty.call(t,`seasonAutoSynced`)||(o=!0)),t.seasonAutoSynced===!0&&(o=!1),t.areas)for(let e of[`living`,`study`,`wellness`,`loft`,`deck`])t.areas[e]&&(l[e].tempC=i.areas[e].tempC,l[e].humidityPct=i.areas[e].humidityPct);r=n(i),u()},f=(e,t)=>{let n=t?.autoSynced??!1;o=!n,d({season:e,targetSeasonValue:Vn[e],seasonAutoSynced:n})},p=e=>{o=!0;let t=Number.isFinite(e)?e>=0&&e<=4?e:rr(e):2;d({seasonValue:t,targetSeasonValue:t,season:mr(t),seasonAutoSynced:!1})},m=e=>{d({timeOfDay:e})},h=e=>{let t=ur(e)??`ultra`;fr(t),r.qualityMode!==t&&d({qualityMode:t})},g=e=>{let t=e===`first`?`first`:`third`;r.cameraPerspective!==t&&d({cameraPerspective:t})},_=(e,t)=>{let n=t??r.activeAreaId??ge(r.playerPos[0],r.playerPos[1],r.playerPos[2]);d(e===`interior`?{viewMode:e,activeAreaId:n,openCardAreaId:t??null}:{viewMode:e,activeAreaId:t===void 0?null:t,nearbyProp:null})},v=e=>{if(!Jn(e)||r.discoveredProps.includes(e))return;let t=[...r.discoveredProps,e];Zn(t),d({discoveredProps:t})};return{getState:()=>r,subscribe:e=>(t.add(e),()=>{t.delete(e)}),setState:d,setSeason:f,setSeasonContinuous:p,setTimeOfDay:m,setQualityMode:h,setCameraPerspective:g,setViewMode:_,setHearthStage:e=>{let t=Qn(e);d({hearthStage:t,fireplaceOn:t>0}),v(`Prop_Fireplace`)},setVinylMood:e=>{d({vinylMood:tr(e)}),v(`Prop_Vinyl_Player`)},setInspectingProp:e=>{let t=e!==null&&Jn(e)?e:null;d({inspectingProp:t})},setCinemaTourActive:e=>{d({cinemaTourActive:!!e})},markPropDiscovered:v,resetDiscoveredProps:()=>{Zn([]),d({discoveredProps:[]})},toggleProp:e=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:!r.frontDoorOpen,focusedProp:e}),v(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:!r.patioDoorOpen,focusedProp:e}),v(e);return;case`Prop_Fireplace`:{let t=r.hearthStage===2?1:r.hearthStage===1?0:2;d({hearthStage:t,fireplaceOn:t>0,focusedProp:e}),v(e);return}case`Prop_Main_Dimmer`:d({mainLightDimmer:Sr(r.mainLightDimmer),focusedProp:e}),v(e);return;case`Prop_Vinyl_Player`:{let t=!r.vinylPlaying;d({vinylPlaying:t,audioEnabled:t,focusedProp:e}),v(e);return}case`Prop_Study_PC`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),v(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:!r.deskLampOn,focusedProp:e}),v(e);return;case`Prop_Loft_Blinds`:d({loftBlindsOpen:r.loftBlindsOpen>.2?0:1,focusedProp:e}),v(e);return;case`Prop_Bedside_Lamp`:d({bedsideLampOn:!r.bedsideLampOn,focusedProp:e}),v(e);return;case`Prop_Pill_Box`:case`Prop_Dumbbells`:d({portalModalProp:r.portalModalProp===e?null:e,focusedProp:e}),v(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:!r.gardenLightsOn,focusedProp:e}),v(e);return;case`Prop_Weather_Station`:d({openCardAreaId:r.openCardAreaId===`deck`?null:`deck`,focusedProp:e}),v(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:!r.atriumPendantOn,focusedProp:e}),v(e);return;case`Prop_Espresso_Bar`:d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4,focusedProp:e}),v(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:!r.clockSmoothSweep,focusedProp:e}),v(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:!r.terraceTubOn,focusedProp:e}),v(e);return;case`Prop_Wellness_Mirror`:{let t=r.wellnessMirrorMode===1?2:r.wellnessMirrorMode===2?0:1;d({wellnessMirrorMode:t,focusedProp:e}),v(e);return}case`Prop_String_Lights`:d({stringLightsOn:!r.stringLightsOn,focusedProp:e}),v(e);return;default:return e}},setPropValue:(e,t)=>{switch(e){case`Prop_Front_Door`:d({frontDoorOpen:Cr(t)}),v(e);return;case`Prop_Patio_Door`:d({patioDoorOpen:Cr(t)}),v(e);return;case`Prop_Fireplace`:{let n=typeof t==`boolean`?t?2:0:Qn(t);d({hearthStage:n,fireplaceOn:n>0}),v(e);return}case`Prop_Main_Dimmer`:{let n=typeof t==`boolean`?t?.88:0:nr(t,0,1);d({mainLightDimmer:n}),v(e);return}case`Prop_Vinyl_Player`:{let n=Cr(t);d({vinylPlaying:n,audioEnabled:n}),v(e);return}case`Prop_Study_PC`:d({portalModalProp:Cr(t)?e:null}),v(e);return;case`Prop_Desk_Lamp`:d({deskLampOn:Cr(t)}),v(e);return;case`Prop_Loft_Blinds`:{let n=typeof t==`boolean`?+!!t:nr(t,0,1);d({loftBlindsOpen:n}),v(e);return}case`Prop_Bedside_Lamp`:d({bedsideLampOn:Cr(t)}),v(e);return;case`Prop_Pill_Box`:d({pillTakenToday:Cr(t)}),v(e);return;case`Prop_Dumbbells`:d({workoutSessionLogged:Cr(t)}),v(e);return;case`Prop_Garden_Lights`:d({gardenLightsOn:Cr(t)}),v(e);return;case`Prop_Weather_Station`:d({openCardAreaId:Cr(t)?`deck`:r.openCardAreaId===`deck`?null:r.openCardAreaId}),v(e);return;case`Prop_Atrium_Pendant`:d({atriumPendantOn:Cr(t)}),v(e);return;case`Prop_Espresso_Bar`:Cr(t)?d({espressoBrewing:!0,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:.4}):d({espressoBrewing:!1,espressoBrewProgress:0,espressoCupReady:!1,espressoSteamLevel:0}),v(e);return;case`Prop_Wall_Clock`:d({clockSmoothSweep:Cr(t)}),v(e);return;case`Prop_Terrace_Tub`:d({terraceTubOn:Cr(t)}),v(e);return;case`Prop_Wellness_Mirror`:{let n=typeof t==`boolean`?+!!t:er(t);d({wellnessMirrorMode:n}),v(e);return}case`Prop_String_Lights`:d({stringLightsOn:Cr(t)}),v(e);return;default:return e}},stepSimulation:e=>{let t=Number.isFinite(e)?nr(e,0,.1):0;if(t<=0)return;i+=t;let d=r.seasonValue,f=or(r.seasonValue,r.targetSeasonValue,4);if(Math.abs(f)>1e-4){let e=r.reducedMotion?36:5,n=f*(1-Math.exp(-e*t));d=Math.abs(f-n)<1e-4?r.targetSeasonValue===4?4:rr(r.targetSeasonValue):rr(r.seasonValue+n)}else r.targetSeasonValue!==4&&(d=rr(r.targetSeasonValue));let p=sr(d),m=+(r.timeOfDay===`day`),h=hr(r.dayFactor,m,3.6,t,r.reducedMotion),g=$n(r.hearthStage),_=hr(r.hearthIntensity,g,4.2,t,r.reducedMotion),v=gr(r.hearthStage,p),y=hr(r.chimneySmokeIntensity,v,1.6,t,r.reducedMotion),b=+(r.viewMode===`cutaway`);a=hr(a,b,5.5,t,r.reducedMotion);let x=r.espressoBrewing,S=nr(r.espressoBrewProgress,0,1),C=r.espressoCupReady,w=nr(r.espressoSteamLevel,0,1);x?(S=nr(S+t/Gn,0,1),S>=1?(x=!1,S=1,C=!0,w=1):w=nr(Math.max(w,.4+S*.55),0,1)):C&&(w=hr(w,Kn,1/qn,t,!1));let T=_r(p,h),E=T.tempC,ee=T.humidityPct;if(r.weather.source===`open-meteo`){let e=p[pr()],t=r.seasonAutoSynced?1:o?.45*e:1;E=T.tempC+(r.weather.tempC-T.tempC)*t,ee=T.humidityPct+(r.weather.humidityPct-T.humidityPct)*t}r.terraceTubOn&&(E+=.5,ee=nr(ee+2,30,96)),l.deck.tempC=hr(l.deck.tempC,E,.85,t,r.reducedMotion),l.deck.humidityPct=hr(l.deck.humidityPct,ee,.85,t,r.reducedMotion);let D=20.4*p.spring+23.6*p.summer+19.5*p.autumn+16.8*p.winter+(r.frontDoorOpen?-.5:0),O=D+(22.4+(r.frontDoorOpen?-.4:0)-D)*_,k=56*p.spring+58*p.summer+55*p.autumn+49*p.winter+(r.frontDoorOpen?(l.deck.humidityPct-54)*.12:0),A=nr(k+(52-k)*_,36,78);l.living.tempC=hr(l.living.tempC,O,.45,t,r.reducedMotion),l.living.humidityPct=hr(l.living.humidityPct,A,.45,t,r.reducedMotion);let j=20.8*p.spring+22.4*p.summer+20.8*p.autumn+19.2*p.winter+(r.deskLampOn?.35:0)+_*.35,M=nr(48+(3*p.spring+4*p.summer-4*p.winter)-!!r.deskLampOn,35,70);l.study.tempC=hr(l.study.tempC,j,.55,t,r.reducedMotion),l.study.humidityPct=hr(l.study.humidityPct,M,.55,t,r.reducedMotion);let N=19.4*p.spring+21.2*p.summer+19*p.autumn+17.6*p.winter+(r.workoutSessionLogged?.4:0),P=nr(46+4*p.spring+5*p.summer-4*p.winter,34,72),F=r.patioDoorOpen?.42:0,I=N+(l.deck.tempC-N)*F,te=nr(P+(l.deck.humidityPct-P)*(r.patioDoorOpen?.45:0),30,90);l.wellness.tempC=hr(l.wellness.tempC,I,.6,t,r.reducedMotion),l.wellness.humidityPct=hr(l.wellness.humidityPct,te,.6,t,r.reducedMotion);let L=19.8*p.spring+21.4*p.summer+19.8*p.autumn+18.2*p.winter,R=1.3*r.loftBlindsOpen*h,ne=-.7*r.loftBlindsOpen*(1-h)*(p.autumn+p.winter),z=L+R+ne+(r.bedsideLampOn?.25:0)+_*.55,B=nr(54+(4*p.spring+5*p.summer-5*p.winter)-!!r.bedsideLampOn,36,74);l.loft.tempC=hr(l.loft.tempC,z,.5,t,r.reducedMotion),l.loft.humidityPct=hr(l.loft.humidityPct,B,.5,t,r.reducedMotion);let V={...r,seasonValue:d,dayFactor:h,hearthIntensity:_,chimneySmokeIntensity:y,espressoBrewing:x,espressoBrewProgress:S,espressoCupReady:C,espressoSteamLevel:w,areas:{living:{...r.areas.living,tempC:ir(l.living.tempC),humidityPct:ar(l.living.humidityPct)},study:{...r.areas.study,tempC:ir(l.study.tempC),humidityPct:ar(l.study.humidityPct)},wellness:{...r.areas.wellness,tempC:ir(l.wellness.tempC),humidityPct:ar(l.wellness.humidityPct)},loft:{...r.areas.loft,tempC:ir(l.loft.tempC),humidityPct:ar(l.loft.humidityPct)},deck:{...r.areas.deck,tempC:ir(l.deck.tempC),humidityPct:ar(l.deck.humidityPct)}}};r=n(V),c+=t;let H=s,re=H.areas.living.tempC!==r.areas.living.tempC||H.areas.living.humidityPct!==r.areas.living.humidityPct||H.areas.living.statusTextEn!==r.areas.living.statusTextEn||H.areas.loft.tempC!==r.areas.loft.tempC||H.areas.loft.humidityPct!==r.areas.loft.humidityPct||H.areas.study.tempC!==r.areas.study.tempC||H.areas.study.humidityPct!==r.areas.study.humidityPct||H.areas.wellness.tempC!==r.areas.wellness.tempC||H.areas.wellness.humidityPct!==r.areas.wellness.humidityPct||H.areas.wellness.statusTextEn!==r.areas.wellness.statusTextEn||H.areas.deck.tempC!==r.areas.deck.tempC||H.areas.deck.humidityPct!==r.areas.deck.humidityPct||H.areas.deck.statusTextEn!==r.areas.deck.statusTextEn||H.espressoBrewing!==r.espressoBrewing||H.espressoCupReady!==r.espressoCupReady,ie=H.seasonValue!==r.seasonValue&&r.seasonValue===r.targetSeasonValue||H.dayFactor!==r.dayFactor&&(r.dayFactor===0||r.dayFactor===1)||H.hearthIntensity!==r.hearthIntensity&&r.hearthIntensity===g||H.chimneySmokeIntensity!==r.chimneySmokeIntensity&&r.chimneySmokeIntensity===0||H.espressoSteamLevel!==r.espressoSteamLevel&&r.espressoSteamLevel===Kn,ae=Math.abs(H.seasonValue-r.seasonValue)>=.005||Math.abs(H.dayFactor-r.dayFactor)>=.005||Math.abs(H.hearthIntensity-r.hearthIntensity)>=.005||Math.abs(H.chimneySmokeIntensity-r.chimneySmokeIntensity)>=.005||Math.abs(H.espressoBrewProgress-r.espressoBrewProgress)>=.01;(re||ie||ae&&c>=.1)&&u()},getLightingParams:e=>({time:i,seasonValue:r.seasonValue,dayFactor:r.dayFactor,fireplaceOn:r.fireplaceOn,hearthIntensity:r.hearthIntensity,mainLightDimmer:r.mainLightDimmer,deskLampOn:r.deskLampOn,bedsideLampOn:r.bedsideLampOn,gardenLightsOn:r.gardenLightsOn,blindsOpen:r.loftBlindsOpen,cutawayFactor:a,isMobile:e?.isMobile??lr(),hearthStage:r.hearthStage,atriumPendantOn:r.atriumPendantOn,espressoBrewing:r.espressoBrewing,espressoCupReady:r.espressoCupReady,terraceTubOn:r.terraceTubOn,wellnessMirrorMode:r.wellnessMirrorMode,stringLightsOn:r.stringLightsOn,vinylPlaying:r.vinylPlaying,pillTakenToday:r.pillTakenToday,weatherCode:r.weather.weatherCode}),getSeasonWeights:()=>sr(r.seasonValue)}}var Er=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Dr(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Or(e=new Date){return pr(e)}function kr(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Ar(e,t){let n=Or(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&jr(e),n}function jr(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:kr())?`day`:`night`;return e.setTimeOfDay(n),n}function Mr(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Dr(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function Nr(e,t){if(typeof fetch!=`function`){let t=Mr(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(Er,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Dr(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Ar(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&jr(e),m}catch{let t=Mr(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function Pr(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,Nr(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var Fr=.38,Ir=.145,Lr=650,Rr=.22,zr=.24,Br=.2,Vr=.03,Hr=5e-4,Ur=4,Wr=4096,Gr=6800,Kr=[[146.83,220,261.63,329.63],[116.54,174.61,220,293.66],[174.61,220,261.63,329.63],[130.81,196,220,329.63]];function qr(e){return e===`rain`||e===`lofi`?e:`hearth`}function Jr(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Yr(e){return Jr(e,0,1)}function Xr(e){return Number.isFinite(e)?(e%4+4)%4:2}function Zr(e){let t=Xr(e),n=e=>{let n=Math.abs(t-e),r=Math.min(n,4-n);return r>=1?0:Math.cos(r*Math.PI*.5)};return{spring:n(0),summer:n(1),autumn:n(2),winter:n(3)}}function Qr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function $r(e,t,n,r){let i=t.length,a=Math.min(n,Math.floor(i*.25)),o=0;for(let t=0;t<e.length;t++)o+=e[t];let s=o/e.length;for(let n=0;n<a;n++){let r=n/a*Math.PI*.5,o=(e[n]-s)*Math.sin(r),c=(e[i+n]-s)*Math.cos(r);t[n]=o+c}for(let n=a;n<i;n++)t[n]=e[n]-s;let c=0;for(let e=0;e<i;e++){let n=Math.abs(t[e]);n>c&&(c=n)}if(c>1e-6){let e=r/c;for(let n=0;n<i;n++)t[n]*=e}}function ei(e){let t=e.sampleRate,n=Math.max(4096,Math.floor(t*Ur)),r=Math.min(Wr,Math.floor(n*.2)),i=n+r,a=e.createBuffer(2,n,t),o=e.createBuffer(2,n,t),s=e.createBuffer(2,n,t);for(let e=0;e<2;e++){let t=Qr(0x9e3779b9^e*0x85ebca6b),n=Qr(0xc2b2ae35^e*668265263),c=Qr(374761393^e*0x94d049bb),l=new Float32Array(i),u=new Float32Array(i),d=new Float32Array(i);for(let e=0;e<i;e++)l[e]=t()*2-1;let f=0,p=0,m=0,h=0,g=0,_=0,v=0;for(let e=-256;e<i;e++){let t=n()*2-1;f=.99886*f+t*.0555179,p=.99332*p+t*.0750759,m=.969*m+t*.153852,h=.8665*h+t*.3104856,g=.55*g+t*.5329522,_=-.7616*_-t*.016898;let r=f+p+m+h+g+_+v+t*.5362;v=t*.115926,e>=0&&(u[e]=r)}let y=0;for(let e=-1024;e<i;e++){let t=c()*2-1;y=(y+.024*t)/1.024,e>=0&&(d[e]=y)}$r(l,a.getChannelData(e),r,.65),$r(u,o.getChannelData(e),r,.78),$r(d,s.getChannelData(e),r,.8)}return{whiteBuffer:a,pinkBuffer:o,brownBuffer:s}}function ti(){if(typeof globalThis<`u`&&typeof globalThis.AudioContext==`function`)return globalThis.AudioContext;if(typeof window>`u`)return null;let e=window;return typeof e.AudioContext==`function`?e.AudioContext:typeof e.webkitAudioContext==`function`?e.webkitAudioContext:null}function ni(){return typeof document<`u`&&document.hidden===!0}function ri(){let e=null,t=!1,n=!1,r=null,i=null,a=null,o=null,s=null,c=-1/0,l=0,u=new Set,d={enabled:!1,seasonValue:2,fireplaceOn:!0,hearthIntensity:.85,isInterior:!1,dayFactor:0,vinylMood:`hearth`,espressoBrewing:!1,terraceTubOn:!0},f=!1,p=!1,m=!1,h=`hearth`,g=!1,_=!0,v=0,y=0,b=`hearth`,x=new Map;function S(){r!==null&&(clearTimeout(r),r=null)}function C(){for(let e of Array.from(u)){try{e.stop()}catch{}try{e.disconnect()}catch{}}u.clear()}function w(e=!1){i!==null&&(clearTimeout(i),i=null),a!==null&&(clearTimeout(a),a=null),o!==null&&(clearTimeout(o),o=null),s!==null&&(clearTimeout(s),s=null),e&&C()}function T(){return n||!e||!t||!d.enabled||ni()?!1:e.ctx.state===`running`}function E(e,t,n,r){let i=Number.isFinite(t)?t:0,a=x.get(e);a!==void 0&&Math.abs(i-a)<=Hr||(x.set(e,i),e.setTargetAtTime(i,n,r))}function ee(){let e=ti();if(!e)return null;let t;try{t=new e({latencyHint:`playback`})}catch{try{t=new e}catch{return null}}let n=[],r=[],i=e=>(r.push(e),e),a=(e,r=1)=>{let i=t.createBufferSource();return i.buffer=e,i.loop=!0,i.playbackRate.value=r,n.push(i),i},o=(e,r,a)=>{let o=t.createOscillator();o.type=`sine`,o.frequency.value=e;let s=i(t.createGain());return s.gain.value=r,o.connect(s),s.connect(a),n.push(o),o},s=e=>{if(typeof t.createStereoPanner==`function`){let n=i(t.createStereoPanner());return n.pan.value=Jr(e,-1,1),n}let n=i(t.createGain());return n.gain.value=1,n},{whiteBuffer:c,pinkBuffer:l,brownBuffer:u}=ei(t),d=i(t.createGain());d.gain.value=1;let f=i(t.createDynamicsCompressor());f.threshold.value=-14,f.knee.value=18,f.ratio.value=6,f.attack.value=.008,f.release.value=.22;let p=i(t.createGain());p.gain.value=0,d.connect(f),f.connect(p),p.connect(t.destination);let m=i(t.createGain());m.gain.value=1,m.connect(d);let h=a(u,1),g=i(t.createBiquadFilter());g.type=`lowpass`,g.frequency.value=150,g.Q.value=.72,o(.21,22,g.frequency);let _=i(t.createGain());_.gain.value=0,h.connect(g),g.connect(_),_.connect(m);let v=a(l,.85),y=i(t.createBiquadFilter());y.type=`bandpass`,y.frequency.value=330,y.Q.value=.9;let b=i(t.createGain());b.gain.value=0,v.connect(y),y.connect(b),b.connect(m);let x=i(t.createBiquadFilter());x.type=`lowpass`,x.frequency.value=4200,x.Q.value=.6;let S=i(t.createGain());S.gain.value=0,S.connect(x),x.connect(m);let C=i(t.createGain());C.gain.value=1,C.connect(d);let w=a(l,1),T=i(t.createBiquadFilter());T.type=`bandpass`,T.frequency.value=520,T.Q.value=.75,o(.11,140,T.frequency);let E=i(t.createGain());E.gain.value=0,w.connect(T),T.connect(E),E.connect(C);let ee=a(l,1.07),D=i(t.createBiquadFilter());D.type=`bandpass`,D.frequency.value=1650,D.Q.value=.9,o(.17,320,D.frequency);let O=i(t.createGain());O.gain.value=0,ee.connect(D),D.connect(O),O.connect(C);let k=i(t.createGain());k.gain.value=0,k.connect(C);let A=i(t.createGain());A.gain.value=1,A.connect(d);let j=a(l,.94),M=i(t.createBiquadFilter());M.type=`bandpass`,M.frequency.value=410,M.Q.value=.58,o(.085,95,M.frequency);let N=i(t.createGain());N.gain.value=0,j.connect(M),M.connect(N),N.connect(A);let P=i(t.createBiquadFilter());P.type=`lowpass`,P.frequency.value=5100,P.Q.value=.6;let F=i(t.createGain());F.gain.value=0,P.connect(F),F.connect(A);let I=(e,r,a,c,l)=>{let u=t.createOscillator();u.type=`sine`,u.frequency.value=e;let d=t.createOscillator();d.type=`sine`,d.frequency.value=r,n.push(u,d);let f=i(t.createGain());f.gain.value=.22;let p=i(t.createGain());p.gain.value=.5,o(a,.44,p.gain);let m=i(t.createGain());m.gain.value=.5,o(c,.46,m.gain);let h=s(l);u.connect(f),d.connect(f),f.connect(p),p.connect(m),m.connect(h),h.connect(P)};I(3860,4140,18,.34,-.32),I(4290,4560,21,.26,.34);let te=i(t.createGain());te.gain.value=1,te.connect(d);let L=a(l,.97),R=i(t.createBiquadFilter());R.type=`bandpass`,R.frequency.value=360,R.Q.value=.85,o(.12,125,R.frequency);let ne=i(t.createGain());ne.gain.value=0,L.connect(R),R.connect(ne),ne.connect(te);let z=a(c,.92),B=i(t.createBiquadFilter());B.type=`highpass`,B.frequency.value=740,B.Q.value=.65;let V=i(t.createBiquadFilter());V.type=`bandpass`,V.frequency.value=1950,V.Q.value=1.05,o(.18,460,V.frequency);let H=i(t.createGain());H.gain.value=.6,o(.23,.36,H.gain);let re=i(t.createGain());re.gain.value=0,z.connect(B),B.connect(V),V.connect(H),H.connect(re),re.connect(te);let ie=i(t.createGain());ie.gain.value=1,ie.connect(d);let ae=a(l,.88),U=i(t.createBiquadFilter());U.type=`bandpass`,U.frequency.value=320,U.Q.value=2.6,o(.075,100,U.frequency);let oe=i(t.createGain());oe.gain.value=0,ae.connect(U),U.connect(oe),oe.connect(ie);let se=a(u,.8),ce=i(t.createBiquadFilter());ce.type=`lowpass`,ce.frequency.value=170,ce.Q.value=.6;let le=i(t.createGain());le.gain.value=0,se.connect(ce),ce.connect(le),le.connect(ie);let W=i(t.createGain());W.gain.value=1,W.connect(d);let ue=a(l,1.03),de=i(t.createBiquadFilter());de.type=`highpass`,de.frequency.value=240,de.Q.value=.65;let fe=i(t.createBiquadFilter());fe.type=`lowpass`,fe.frequency.value=1650,fe.Q.value=.7;let pe=i(t.createGain());pe.gain.value=.85,o(.09,.14,pe.gain);let G=i(t.createGain());G.gain.value=0,ue.connect(de),de.connect(fe),fe.connect(pe),pe.connect(G),G.connect(W);let me=a(u,.91),he=i(t.createBiquadFilter());he.type=`lowpass`,he.frequency.value=135,he.Q.value=1.15;let K=i(t.createGain());K.gain.value=0,me.connect(he),he.connect(K),K.connect(W);let q=i(t.createGain());q.gain.value=0,q.connect(W);let ge=i(t.createGain());ge.gain.value=1,ge.connect(d);let J=i(t.createBiquadFilter());J.type=`lowpass`,J.frequency.value=920,J.Q.value=.65;let _e=i(t.createGain());_e.gain.value=0,J.connect(_e),_e.connect(ge);let Y=a(l,.98),ve=i(t.createBiquadFilter());ve.type=`bandpass`,ve.frequency.value=1480,ve.Q.value=.85;let ye=i(t.createGain());ye.gain.value=0,Y.connect(ve),ve.connect(ye),ye.connect(d);let be=i(t.createGain());be.gain.value=0,be.connect(d);let xe=i(t.createGain());xe.gain.value=1,xe.connect(d);let Se=t.createOscillator();Se.type=`triangle`,Se.frequency.value=240;let Ce=t.createOscillator();Ce.type=`sine`,Ce.frequency.value=120,n.push(Se,Ce);let we=i(t.createGain());we.gain.value=.45;let Te=i(t.createBiquadFilter());Te.type=`lowpass`,Te.frequency.value=480,Te.Q.value=.8;let Ee=i(t.createGain());Ee.gain.value=.84,o(6.5,.14,Ee.gain);let De=i(t.createGain());De.gain.value=0,Se.connect(Te),Ce.connect(we),we.connect(Te),Te.connect(Ee),Ee.connect(De),De.connect(xe);let Oe=a(l,1.12),ke=i(t.createBiquadFilter());ke.type=`bandpass`,ke.frequency.value=2900,ke.Q.value=1.1;let Ae=i(t.createGain());Ae.gain.value=0,Oe.connect(ke),ke.connect(Ae),Ae.connect(xe);let je=a(l,.86),Me=i(t.createBiquadFilter());Me.type=`lowpass`,Me.frequency.value=340,Me.Q.value=.7,o(.14,85,Me.frequency);let Ne=i(t.createGain());Ne.gain.value=0,je.connect(Me),Me.connect(Ne),Ne.connect(d);let Pe=i(t.createGain());Pe.gain.value=.75,Pe.connect(d);let X=t.currentTime;for(let e=0;e<n.length;e++)try{n[e].start(X)}catch{}return{ctx:t,masterGain:p,compressor:f,preMasterBus:d,whiteBuffer:c,pinkBuffer:l,brownBuffer:u,hearthBus:m,rumbleFilter:g,rumbleGain:_,emberBodyGain:b,crackleBus:S,crackleWarmFilter:x,springBus:C,springBreezeGain:E,springMistGain:O,springMistFilter:D,springDropBus:k,summerBus:A,summerBreezeGain:N,summerCricketGain:F,autumnBus:te,autumnBodyGain:ne,autumnRustleGain:re,winterBus:ie,winterWhistleFilter:U,winterWhistleGain:oe,winterBedGain:le,rainBus:W,rainBodyFilter:fe,rainBodyGain:G,rainResonanceGain:K,rainDropBus:q,lofiBus:ge,lofiWarmFilter:J,lofiGain:_e,vinylWarmthGain:ye,vinylTickBus:be,espressoBus:xe,espressoPumpGain:De,espressoSteamGain:Ae,terraceTubGain:Ne,sfxBus:Pe,sources:n,nodes:r}}function D(e,t,n){let{ctx:r}=e,i=r.currentTime+t,a=d.isInterior,o=.016+Math.random()*.03,s=Math.random()*3.88,c=r.createBufferSource();c.buffer=Math.random()<.72?e.whiteBuffer:e.pinkBuffer;let l=r.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a?1100+Math.random()*2200:680+Math.random()*820,l.Q.value=1.7+Math.random()*2.3;let u=r.createGain(),f=Jr((.045+Math.random()*.095)*n,.005,.16);u.gain.setValueAtTime(1e-4,i),u.gain.linearRampToValueAtTime(f,i+.0022),u.gain.exponentialRampToValueAtTime(1e-4,i+o);let p=u,m=null;typeof r.createStereoPanner==`function`&&(m=r.createStereoPanner(),m.pan.value=(Math.random()-.5)*.56,u.connect(m),p=m),c.connect(l),l.connect(u),p.connect(e.crackleBus),c.onended=()=>{try{c.disconnect(),l.disconnect(),u.disconnect(),m?.disconnect()}catch{}};try{c.start(i,s,o+.012)}catch{}}function O(){if(i!==null||!e||!T()||v<=.02)return;let t=.55+v*.65,n=85/t,r=490/t,a=n+Math.random()*(r-n);i=setTimeout(()=>{if(i=null,!(!e||!T()||v<=.02)){if(D(e,.006,.75+v*.35),Math.random()<.24){let t=.022+Math.random()*.042;D(e,t,.45+Math.random()*.25)}O()}},a)}function k(e){let{ctx:t}=e,n=t.currentTime+.008,r=d.isInterior,i=.045+Math.random()*.045,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?720+Math.random()*680:950+Math.random()*980,s.Q.value=3.2+Math.random()*1.8;let c=t.createGain(),l=.014+Math.random()*.02;c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(l,n+.005),c.gain.exponentialRampToValueAtTime(1e-4,n+i);let u=c,f=null;typeof t.createStereoPanner==`function`&&(f=t.createStereoPanner(),f.pan.value=(Math.random()-.5)*.85,c.connect(f),u=f),o.connect(s),s.connect(c),u.connect(e.springDropBus),o.onended=()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}};try{o.start(n,a,i+.012)}catch{}}function A(e,t){u.add(e),e.onended=()=>{u.delete(e),t()}}function j(e){let{ctx:t}=e,n=t.currentTime+.006,r=d.isInterior,i=.028+Math.random()*.038,a=Math.random()*3.85,o=t.createBufferSource();o.buffer=e.pinkBuffer;let s=t.createBiquadFilter();s.type=`bandpass`,s.frequency.value=r?520+Math.random()*780:820+Math.random()*1450,s.Q.value=2.6+Math.random()*2.2;let c=t.createBiquadFilter();c.type=`lowpass`,c.frequency.value=r?1500:3200;let l=t.createGain(),f=.018+Math.random()*.028;l.gain.setValueAtTime(1e-4,n),l.gain.linearRampToValueAtTime(f,n+.003),l.gain.exponentialRampToValueAtTime(1e-4,n+i);let p=l,m=null;typeof t.createStereoPanner==`function`&&(m=t.createStereoPanner(),m.pan.value=(Math.random()-.5)*.92,l.connect(m),p=m),o.connect(s),s.connect(c),c.connect(l),p.connect(e.rainDropBus),A(o,()=>{try{o.disconnect(),s.disconnect(),c.disconnect(),l.disconnect(),m?.disconnect()}catch{}});try{o.start(n,a,i+.012)}catch{u.delete(o)}}function M(e){let{ctx:t}=e,n=t.currentTime+.005,r=.009+Math.random()*.014,i=Math.random()*3.9,a=t.createBufferSource();a.buffer=e.whiteBuffer;let o=t.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1800+Math.random()*1900,o.Q.value=2.4;let s=t.createGain(),c=.008+Math.random()*.012;s.gain.setValueAtTime(1e-4,n),s.gain.linearRampToValueAtTime(c,n+.0015),s.gain.exponentialRampToValueAtTime(1e-4,n+r),a.connect(o),o.connect(s),s.connect(e.vinylTickBus),A(a,()=>{try{a.disconnect(),o.disconnect(),s.disconnect()}catch{}});try{a.start(n,i,r+.008)}catch{u.delete(a)}}function N(e){let{ctx:t}=e,n=Kr[l%Kr.length];l=(l+1)%Kr.length;let r=t.currentTime+.03,i=7.4;for(let a=0;a<n.length;a++){let o=n[a],s=r+a*.045,c=-.28+a*(.56/Math.max(1,n.length-1)),l=t.createOscillator();l.type=`sine`,l.frequency.value=o,l.detune.value=-3.5;let d=t.createOscillator();d.type=`triangle`,d.frequency.value=o,d.detune.value=3.5;let f=t.createOscillator();f.type=`sine`,f.frequency.value=o*2;let p=t.createGain();p.gain.value=.34;let m=t.createGain();m.gain.setValueAtTime(1e-4,s),m.gain.linearRampToValueAtTime(.011,s+.012),m.gain.exponentialRampToValueAtTime(1e-4,s+.55);let h=t.createGain();h.gain.setValueAtTime(1e-4,s),h.gain.linearRampToValueAtTime(.034,s+.08),h.gain.setTargetAtTime(.014,s+.35,1.4),h.gain.exponentialRampToValueAtTime(1e-4,s+i);let g=null;typeof t.createStereoPanner==`function`?(g=t.createStereoPanner(),g.pan.value=c,h.connect(g),m.connect(g),g.connect(e.lofiWarmFilter)):(h.connect(e.lofiWarmFilter),m.connect(e.lofiWarmFilter)),l.connect(h),d.connect(p),p.connect(h),f.connect(m);let _=()=>{try{l.disconnect(),d.disconnect(),f.disconnect(),p.disconnect(),m.disconnect(),h.disconnect(),g?.disconnect()}catch{}},v=3,y=e=>{u.delete(e),--v,v<=0&&_()};u.add(l),u.add(d),u.add(f),l.onended=()=>y(l),d.onended=()=>y(d),f.onended=()=>y(f);try{l.start(s),d.start(s),f.start(s),l.stop(s+i+.04),d.stop(s+i+.04),f.stop(s+.62)}catch{u.delete(l),u.delete(d),u.delete(f),_()}}}function P(){if(a!==null||!e)return;let t=b===`rain`||y>.08;if(!T()||!t)return;let n=b===`rain`?45+Math.random()*85:150+Math.random()*340;a=setTimeout(()=>{a=null,e&&T()&&(b===`rain`&&(j(e),Math.random()<.35&&j(e)),y>.08&&k(e),P())},n)}function F(t){o===null&&e&&T()&&b===`lofi`&&(t&&N(e),o=setTimeout(()=>{o=null,e&&T()&&b===`lofi`&&(N(e),F(!1))},Gr))}function I(){if(s!==null||!e)return;let t=b===`rain`||b===`lofi`;if(!T()||!t)return;let n=360+Math.random()*880;s=setTimeout(()=>{s=null,e&&T()&&(b===`rain`||b===`lofi`)&&(M(e),I())},n)}function te(){T()?(v>.02?O():i!==null&&(clearTimeout(i),i=null),b===`rain`||y>.08?P():a!==null&&(clearTimeout(a),a=null),b===`lofi`?F(o===null):o!==null&&(clearTimeout(o),o=null),b===`rain`||b===`lofi`?I():s!==null&&(clearTimeout(s),s=null)):w(!0)}function L(e,t){let{ctx:n}=e,r=n.currentTime+.002,i=t=>{let i=r+(t.delay??0),a=n.createOscillator();a.type=t.type??`sine`,a.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&a.frequency.exponentialRampToValueAtTime(Math.max(20,t.freqEnd),i+t.dur);let o=n.createGain(),s=t.attack??.004;o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime(t.peak,i+s),o.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let c=o,l=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(l=n.createStereoPanner(),l.pan.value=Jr(t.pan,-1,1),o.connect(l),c=l),a.connect(o),c.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),o.disconnect(),l?.disconnect()}catch{}});try{a.start(i),a.stop(i+t.dur+.015)}catch{u.delete(a)}},a=t=>{let i=r+(t.delay??0),a=n.createBufferSource();a.buffer=t.buffer;let o=Math.random()*Math.max(.1,Ur-t.dur-.1),s=n.createBiquadFilter();s.type=t.filterType,s.Q.value=t.q??1.2,s.frequency.setValueAtTime(t.freqStart,i),t.freqEnd!==void 0&&t.freqEnd!==t.freqStart&&s.frequency.exponentialRampToValueAtTime(Math.max(40,t.freqEnd),i+t.dur);let c=n.createGain(),l=t.attack??.004;c.gain.setValueAtTime(1e-4,i),c.gain.linearRampToValueAtTime(t.peak,i+l),c.gain.exponentialRampToValueAtTime(1e-4,i+t.dur);let d=c,f=null;t.pan!==void 0&&typeof n.createStereoPanner==`function`&&(f=n.createStereoPanner(),f.pan.value=Jr(t.pan,-1,1),c.connect(f),d=f),a.connect(s),s.connect(c),d.connect(e.sfxBus),A(a,()=>{try{a.disconnect(),s.disconnect(),c.disconnect(),f?.disconnect()}catch{}});try{a.start(i,o,t.dur+.015)}catch{u.delete(a)}};switch(t){case`click`:i({freqStart:195,freqEnd:92,dur:.018,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2400,q:2.2,dur:.014,attack:.001,peak:.055});return;case`wood_door`:i({type:`triangle`,freqStart:145,freqEnd:58,dur:.085,attack:.004,peak:.095}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:920,q:2,delay:.014,dur:.028,attack:.002,peak:.06});return;case`glass_slide`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:640,freqEnd:1380,q:1.5,dur:.24,attack:.045,peak:.048}),i({freqStart:165,freqEnd:88,delay:.2,dur:.032,attack:.003,peak:.045});return;case`hearth_ignite`:a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:220,freqEnd:580,q:.9,dur:.26,attack:.035,peak:.075}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2200,q:2.4,delay:.045,dur:.022,peak:.065,pan:-.2}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3400,q:2.6,delay:.11,dur:.018,peak:.055,pan:.2});return;case`hearth_damp`:a({buffer:e.pinkBuffer,filterType:`lowpass`,freqStart:760,freqEnd:150,q:.8,dur:.24,attack:.012,peak:.065}),i({type:`triangle`,freqStart:112,freqEnd:56,dur:.065,attack:.003,peak:.07});return;case`vinyl_drop`:i({freqStart:120,freqEnd:68,dur:.035,attack:.003,peak:.055}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:1650,q:1.8,delay:.018,dur:.048,attack:.002,peak:.04}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,q:2.5,delay:.055,dur:.012,peak:.035});return;case`espresso_brew`:i({type:`triangle`,freqStart:960,freqEnd:780,dur:.038,attack:.002,peak:.05}),i({freqStart:1480,freqEnd:1320,delay:.015,dur:.035,attack:.002,peak:.035}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3100,freqEnd:2400,q:1.2,delay:.05,dur:.18,attack:.018,peak:.045});return;case`water_ripple`:i({freqStart:520,freqEnd:880,dur:.06,attack:.004,peak:.045,pan:-.15}),i({freqStart:690,freqEnd:1080,delay:.075,dur:.05,attack:.004,peak:.035,pan:.18}),a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1180,freqEnd:780,q:1.4,dur:.11,attack:.012,peak:.035});return;case`chime`:i({freqStart:880,dur:.42,attack:.004,peak:.045}),i({freqStart:1760,dur:.24,attack:.004,peak:.014});return;case`shutter`:a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2900,q:2,dur:.016,attack:.001,peak:.07}),i({freqStart:195,freqEnd:95,dur:.022,attack:.002,peak:.05}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:2150,q:2,delay:.034,dur:.014,attack:.001,peak:.055});return;case`blinds`:for(let t=0;t<3;t++)a({buffer:e.pinkBuffer,filterType:`bandpass`,freqStart:1120+t*110,q:2.1,delay:t*.045,dur:.026,attack:.003,peak:.045});i({type:`triangle`,freqStart:110,dur:.14,attack:.02,peak:.025});return;case`mirror_touch`:i({freqStart:1320,dur:.17,attack:.003,peak:.04}),i({freqStart:1980,dur:.13,attack:.003,peak:.016}),a({buffer:e.whiteBuffer,filterType:`bandpass`,freqStart:3600,q:2.4,dur:.009,attack:.001,peak:.025});return;default:return t}}function R(r){if(!e||n)return;let i=e.ctx.currentTime,a=t&&!!d.enabled&&!ni(),o=!!d.fireplaceOn,s=!!d.isInterior,l=qr(d.vinylMood),u=!!d.espressoBrewing,x=!!d.terraceTubOn;if(!r&&a===f&&o===p&&s===m&&l===h&&u===g&&x===_&&i-c<Vr)return;c=i,f=a,p=o,m=s,h=l,g=u,_=x,b=l;let S=Yr(d.hearthIntensity),C=o?S:0;v=C;let w=Yr(d.dayFactor),T=Zr(d.seasonValue);y=T.spring,E(e.masterGain.gain,a?Fr:0,i,Ir);let ee=l===`hearth`?1:l===`rain`?.62:.48,D=l===`hearth`?1:l===`rain`?.42:.36,O=s?158:108,k=s?4200:1550,A=C*ee*(s?.42:.11),j=C*ee*(s?.095:.018),M=C*ee*(s?.28:.048);E(e.rumbleFilter.frequency,O,i,zr),E(e.crackleWarmFilter.frequency,k,i,zr),E(e.rumbleGain.gain,A,i,Br),E(e.emberBodyGain.gain,j,i,Br),E(e.crackleBus.gain,M,i,Br);let N=(s?.36:1)*D,P=(s?.22:1)*D,F=.88+.14*w;E(e.springBreezeGain.gain,T.spring*.15*N*F,i,Rr),E(e.springMistFilter.frequency,s?1150:1650,i,zr),E(e.springMistGain.gain,T.spring*.065*P,i,Rr),E(e.springDropBus.gain,T.spring*.55*(s?.3:1)*D,i,Rr);let I=1-.65*w;E(e.summerBreezeGain.gain,T.summer*.14*N*(.94+.08*w),i,Rr),E(e.summerCricketGain.gain,T.summer*.032*I*(s?.28:1)*D,i,Rr),E(e.autumnBodyGain.gain,T.autumn*.18*N*F,i,Rr),E(e.autumnRustleGain.gain,T.autumn*.11*P*(.9+.15*w),i,Rr);let L=1-.16*w;E(e.winterWhistleFilter.Q,s?1.65:2.6,i,zr),E(e.winterWhistleGain.gain,T.winter*(s?.062:.18)*L*D,i,Rr),E(e.winterBedGain.gain,T.winter*(s?.068:.17)*L*D,i,Rr);let R=l===`rain`;E(e.rainBodyFilter.frequency,s?880:1920,i,zr),E(e.rainBodyGain.gain,R?s?.075:.115:0,i,Rr),E(e.rainResonanceGain.gain,R?s?.095:.024:0,i,Rr),E(e.rainDropBus.gain,R?s?.44:.75:0,i,Rr);let ne=l===`lofi`;E(e.lofiWarmFilter.frequency,s?960:720,i,zr),E(e.lofiGain.gain,ne?s?.46:.25:0,i,Rr);let z=R||ne;E(e.vinylWarmthGain.gain,z?s?.011:.006:0,i,Rr),E(e.vinylTickBus.gain,z?s?.28:.14:0,i,Rr),E(e.espressoPumpGain.gain,u?s?.036:.013:0,i,.16),E(e.espressoSteamGain.gain,u?s?.026:.009:0,i,.16),E(e.terraceTubGain.gain,x?s?.006:.028:0,i,Rr),te()}function ne(){if(!n&&e){if(ni())w(!0),S(),e.ctx.state===`running`&&(e.masterGain.gain.setTargetAtTime(0,e.ctx.currentTime,.02),x.set(e.masterGain.gain,0),e.ctx.suspend().catch(()=>{}));else if(t&&d.enabled){S();try{e.masterGain.gain.setValueAtTime(0,e.ctx.currentTime),x.set(e.masterGain.gain,0)}catch{}e.ctx.resume().then(()=>{!n&&t&&!ni()&&R(!0)}).catch(()=>{})}}}return typeof document<`u`&&document.addEventListener(`visibilitychange`,ne),{async setEnabled(i){if(n)return;if(t=!!i,d={...d,enabled:t},S(),t){if(!e&&(e=ee(),!e))return;if(ni()){R(!0);return}let r=Promise.resolve();if(e.ctx.state===`suspended`)try{r=e.ctx.resume()}catch{return}try{await r}catch{return}if(n||!t||ni())return;R(!0);return}if(w(!0),!e)return;R(!0);let a=e;r=setTimeout(()=>{r=null,!n&&!t&&a.ctx.state===`running`&&a.ctx.suspend().catch(()=>{})},Lr)},update(t){n||(d={enabled:!!t.enabled,seasonValue:t.seasonValue,fireplaceOn:!!t.fireplaceOn,hearthIntensity:t.hearthIntensity,isInterior:!!t.isInterior,dayFactor:t.dayFactor,vinylMood:qr(t.vinylMood),espressoBrewing:!!t.espressoBrewing,terraceTubOn:!!t.terraceTubOn},e&&R(!1))},playSfx(t){if(e&&T())try{L(e,t)}catch{}},dispose(){if(n)return;if(n=!0,t=!1,S(),w(!0),typeof document<`u`&&document.removeEventListener(`visibilitychange`,ne),!e){x.clear();return}let r=e;e=null,x.clear();for(let e=0;e<r.sources.length;e++){let t=r.sources[e];try{t.stop()}catch{}try{t.disconnect()}catch{}}for(let e=0;e<r.nodes.length;e++)try{r.nodes[e].disconnect()}catch{}try{r.ctx.close().catch(()=>{})}catch{}}}}function ii(e,t,n){return e<t?t:e>n?n:e}function ai(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function oi(){if(typeof document>`u`)return null;let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,32);e.addColorStop(0,`rgba(4, 5, 8, 0.56)`),e.addColorStop(.45,`rgba(4, 5, 8, 0.28)`),e.addColorStop(.78,`rgba(4, 5, 8, 0.07)`),e.addColorStop(1,`rgba(4, 5, 8, 0.0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}let n=new S(e);return n.name=`Player_Avatar_ContactShadow_Tex`,n.colorSpace=r,n.generateMipmaps=!1,n.minFilter=z,n.magFilter=z,n.wrapS=F,n.wrapT=F,n.needsUpdate=!0,n}function si(){let e=new l;e.name=`Player_Avatar_Root`,e.visible=!1;let t=new l;t.name=`Player_Avatar_Body`,e.add(t);let n=[],r=[],i=e=>(n.push(e),e),a=(e,t,n,i=.02)=>{let a=new re({name:e,color:t,roughness:n,metalness:i,envMapIntensity:.72});return r.push(a),a},o=a(`Mat_Avatar_Coat`,2896186,.86,.02),s=a(`Mat_Avatar_Scarf`,0xd2b898,.9,0),c=a(`Mat_Avatar_Trouser`,2106153,.88,.02),u=a(`Mat_Avatar_Boot`,6044196,.56,.05),f=a(`Mat_Avatar_Skin`,0xe5c4ab,.72,0),p=a(`Mat_Avatar_Hair`,2300695,.76,.04),h=a(`Mat_Avatar_Accent`,0xc99c63,.36,.65),g=(e,t,n)=>{let r=new O(e,t);return r.name=n,r.castShadow=!1,r.receiveShadow=!0,r},_=oi(),y=i(new A(.84,.84)),b=new ee({name:`Mat_Avatar_ContactShadow`,map:_,transparent:!0,opacity:.78,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),x=new O(y,b);x.name=`Player_Avatar_ContactShadow`,x.rotation.x=-Math.PI*.5,x.position.y=.012,x.renderOrder=1,x.castShadow=!1,x.receiveShadow=!1,e.add(x);let S=new l;S.position.y=.84,t.add(S);let C=g(i(new T(.118,.08,4,12)),c,`Avatar_Pelvis`);C.scale.set(1.18,.85,.82),S.add(C);let w=new l;w.position.y=.05,S.add(w);let E=g(i(new d(.168,.144,.44,14,1)),o,`Avatar_Torso`);E.scale.set(1.12,1,.68),E.position.y=.24,w.add(E);let D=g(i(new T(.102,.24,6,14)),o,`Avatar_Shoulders`);D.rotation.z=Math.PI*.5,D.scale.set(1,1,.94),D.position.y=.425,w.add(D);let k=g(i(new d(.146,.172,.26,14,1)),o,`Avatar_CoatHem`);k.scale.set(1.12,1,.74),k.position.y=-.05,w.add(k);let j=g(i(new B(.21,.036,.025)),o,`Avatar_CoatBackStrap`);j.position.set(0,.08,-.105),w.add(j);let M=i(new m(.011,8,6)),N=g(M,h,`Avatar_BackBtn_L`);N.position.set(-.085,.08,-.118);let P=g(M,h,`Avatar_BackBtn_R`);P.position.set(.085,.08,-.118),w.add(N,P);let F=g(i(new v(.094,.042,10,18)),s,`Avatar_ScarfRing`);F.rotation.x=Math.PI*.5,F.scale.set(1.12,1.08,1.16),F.position.set(0,.49,0),w.add(F);let I=g(i(new T(.028,.17,4,8)),s,`Avatar_ScarfTail`);I.scale.set(1.25,1,.55),I.position.set(.042,.37,.112),I.rotation.z=-.08,w.add(I);let te=g(i(new B(.06,.16,.12)),u,`Avatar_SideSatchel`);te.position.set(-.185,.04,-.02),te.rotation.z=.08,w.add(te);let L=new l;L.name=`Avatar_HeadPivot`,L.position.set(0,.52,.005),w.add(L);let R=g(i(new d(.044,.05,.08,10)),f,`Avatar_Neck`);R.position.y=.02,L.add(R);let ne=g(i(new m(.106,16,12)),f,`Avatar_Head`);ne.scale.set(.93,1.07,.99),ne.position.set(0,.145,.006),L.add(ne);let z=g(i(new m(.112,16,12,0,Math.PI*2,0,Math.PI*.62)),p,`Avatar_HairCrown`);z.scale.set(.96,1.07,1.04),z.position.set(0,.156,-.008),z.rotation.x=-.26,L.add(z);let V=g(i(new T(.068,.055,4,10)),p,`Avatar_HairBack`);V.scale.set(1.22,1,.65),V.position.set(0,.118,-.058),L.add(V);let H=g(i(new T(.036,.095,4,10)),p,`Avatar_HairFront`);H.rotation.z=Math.PI*.5,H.rotation.y=.14,H.scale.set(.85,1,.78),H.position.set(-.006,.224,.062),L.add(H);let ie=i(new m(.056,10,8)),ae=i(new d(.052,.045,.275,12)),U=i(new m(.045,10,8)),oe=i(new d(.044,.038,.245,12)),se=i(new m(.035,8,8)),ce=e=>{let t=new l;t.position.set(e*.192,.422,0),t.rotation.z=e*.055,w.add(t);let n=g(ie,o,`Avatar_ShoulderJoint_${e<0?`L`:`R`}`);n.scale.set(1,1.05,1.05),t.add(n);let r=g(ae,o,`Avatar_UpperArm_${e<0?`L`:`R`}`);r.position.y=-.135,t.add(r);let i=new l;i.position.y=-.268,t.add(i);let a=g(U,o,`Avatar_ElbowJoint_${e<0?`L`:`R`}`);i.add(a);let s=g(oe,o,`Avatar_Forearm_${e<0?`L`:`R`}`);s.position.y=-.12,i.add(s);let c=g(se,f,`Avatar_Hand_${e<0?`L`:`R`}`);return c.scale.set(.84,1.15,.72),c.position.y=-.255,i.add(c),{shoulder:t,elbow:i}},le=ce(-1),W=ce(1),ue=i(new d(.068,.056,.4,12)),de=i(new m(.056,10,8)),fe=i(new d(.055,.044,.39,12)),pe=i(new T(.047,.115,4,10)),G=e=>{let t=new l;t.position.set(e*.09,-.01,0),S.add(t);let n=g(ue,c,`Avatar_Thigh_${e<0?`L`:`R`}`);n.position.y=-.195,t.add(n);let r=new l;r.position.y=-.39,t.add(r);let i=g(de,c,`Avatar_KneeJoint_${e<0?`L`:`R`}`);r.add(i);let a=g(fe,c,`Avatar_Shin_${e<0?`L`:`R`}`);a.position.y=-.19,r.add(a);let o=g(pe,u,`Avatar_Boot_${e<0?`L`:`R`}`);return o.rotation.x=Math.PI*.5,o.scale.set(.95,1,.78),o.position.set(0,-.395,.048),r.add(o),{hip:t,knee:r}},me=G(-1),he=G(1),K=0,q=0,ge=0,J=0,_e=0,Y=1,ve=!1,ye=e=>{let t=ii(e,0,1),n=t<.99;if(Math.abs(t-Y)<.005&&n===ve)return;Y=t;let i=n!==ve;ve=n;for(let e=0;e<r.length;e++){let a=r[e];a.opacity=t,i&&(a.transparent=n,a.depthWrite=!n,a.needsUpdate=!0)}b.opacity=.78*t};return{group:e,update:n=>{let r=n.visible&&n.opacity>.02;if(e.visible!==r&&(e.visible=r),!r)return;let i=ii(Number.isFinite(n.dt)?n.dt:0,0,.05);e.position.set(n.footX,n.footY,n.footZ),t.rotation.y=n.bodyYaw,ye(n.opacity);let a=n.maxSpeed>1e-4?ii(n.moveSpeed/n.maxSpeed,0,1.35):0,o=n.reducedMotion?1:1-Math.exp(-12*i),s=n.reducedMotion?0:a;if(ge+=(s-ge)*o,q+=i,ge>.015){let e=6.2+ge*4.4;K=(K+i*e)%(Math.PI*2)}else K*=Math.exp(-8*i);let c=Math.sin(K),l=Math.cos(K),u=ii(ge,0,1.25),d=n.reducedMotion?0:Math.sin(q*2.1)*.007,f=Math.abs(l)*.032*u;S.position.y=.84+f,S.rotation.y=-c*.065*u,S.rotation.z=c*.022*u,w.position.y=.05+d,w.rotation.x=.045*u+d*1.4,w.rotation.y=c*.08*u;let p=.56*u;me.hip.rotation.x=c*p,he.hip.rotation.x=-c*p,me.knee.rotation.x=Math.max(0,-l)*.62*u+.04*u,he.knee.rotation.x=Math.max(0,l)*.62*u+.04*u;let m=.44*u;le.shoulder.rotation.x=-c*m,W.shoulder.rotation.x=c*m,le.shoulder.rotation.z=-.07-.03*u,W.shoulder.rotation.z=.07+.03*u,le.elbow.rotation.x=-.1-Math.max(0,c)*.34*u,W.elbow.rotation.x=-.1-Math.max(0,-c)*.34*u;let h=ai(n.bodyYaw,n.cameraYaw),g=Math.abs(h)<Math.PI*.62,_=g?ii(h*.55,-.62,.62):0,v=g?ii(-n.cameraPitch*.35,-.26,.24):0,y=n.reducedMotion?1:1-Math.exp(-8*i);J+=(_-J)*y,_e+=(v-_e)*y,L.rotation.y=J,L.rotation.x=_e;let b=1+f*1.8;x.scale.set(b,b,1)},dispose:()=>{for(let e=0;e<n.length;e++)n[e].dispose();for(let e=0;e<r.length;e++)r[e].dispose();b.dispose(),_?.dispose()}}}function ci(e){return e}function li(e,t){e.setState(t)}function ui(e,t,n){let r=e;typeof r.setInspectingProp==`function`?(r.setInspectingProp(t),n&&t!==null&&e.getState().focusedProp!==t&&e.setState({focusedProp:t})):n&&t!==null?li(e,{inspectingProp:t,focusedProp:t}):li(e,{inspectingProp:t})}function di(e,t){let n=e;typeof n.setCinemaTourActive==`function`?n.setCinemaTourActive(t):li(e,{cinemaTourActive:t})}var fi=[17.2,13.3,17.8],pi=ue.isometric.target,mi=ue.isometric.fov,hi=.36,gi=1.32,_i=8.5,vi=36,yi=.065,bi=.72,xi=.85,Si=.64,Ci=.72,wi=.65,Ti=.58,Ei=.42,Di=.4,Oi=.5,ki=.42,Ai=.28,ji=.78,Mi=1.28,Ni=9.5,Pi=32,Fi=56,Ii=1.15,Li=.16,Ri=1.15,zi=[[17.2,13.3,17.8],[13.8,7.6,14.5],[15.2,7.2,4.2],[10.5,9.6,-12.8],[-11.8,9.2,-10.8],[-14.4,12.2,9.4],[4.2,18.6,14.8],[14.8,16.2,16.4]],Bi=[[0,1.8,.2],[.6,1.9,1.4],[2.2,2,-.2],[-.5,3,-1.6],[-3.1,3.5,-2],[-1.5,2.3,.2],[.2,1.8,-.4],[0,1.8,0]],Vi=[14.6,18.8,15.2],Hi=[0,1.65,-.15],Ui=ue.cutaway.fov,Wi=.26,Gi=1.28,Ki=7.5,qi=36,Ji=.8,Yi=.5,Xi=43.5,Zi=1.18,Qi=-.65,$i=46,ea=1.12,ta=74,na=pe.eyeHeight,ra=pe.playerRadius,ia=2.85,aa=4.1,oa=1.15,sa=.08,ca=.01,la=1.85,ua=.45,da=1.5,fa=.55,pa=1.25,ma=E.degToRad(62),ha=4,ga=.0032,_a=.0044,va=.02,ya=90,ba=5.5,xa=3.2,Sa=.12,Ca=6,wa=4,Ta=.55,Ea=G.roof.cutawayLiftY,Da=ue.interiorSpawn.fov,Oa=2.15,ka=2.35,Aa=1.2,ja=3.35,Ma=.0018,Na=1.44,Pa=.22,Fa=.12,Ia=.22,La=30,Ra=6.5,za=E.degToRad(-46),Ba=E.degToRad(26),Va=-.14,Ha=.82,Ua=.66,Wa=.36,Ga=.2,Ka=.28,qa=4.5,Ja={living:{position:ue.interiorSpawn.spawnPosition,target:ue.interiorSpawn.spawnTarget,floorY:G.groundFloorY},study:{position:[1.45,G.groundFloorY+na,-1.55],target:[3.82,1.42,-1.42],floorY:G.groundFloorY},wellness:{position:[1.55,G.groundFloorY+na,1.32],target:[3.15,1.08,1.05],floorY:G.groundFloorY},loft:{position:[.55,G.loftFloorY+na,-2.2],target:[2.4,4.25,-1.6],floorY:G.loftFloorY},deck:{position:[.25,G.floors.deckFront.topY+na,3.85],target:[-.8,2,1.5],floorY:G.floors.deckFront.topY}};function Ya(e,t,n){return e<t?t:e>n?n:e}function Xa(e){return e<0?0:e>1?1:e}function Za(e){let t=Xa(e);return t*t*(3-2*t)}function Qa(e,t,n){return Za((n-e)/(t-e))}function $a(e){let t=Xa(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function eo(e){let t=(e+Math.PI)%(Math.PI*2);return t<0&&(t+=Math.PI*2),t-Math.PI}function to(e,t){return eo(t-e)}function no(e,t,n){let r=Math.hypot(e,t,n);return r<1e-6?{yaw:Math.PI,pitch:0}:{yaw:Math.atan2(e,n),pitch:Ya(Math.asin(Ya(t/r,-1,1)),-ma,ma)}}function ro(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return!!(t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable)}function io(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function ao(e){return Array.isArray(e)?e:[e]}function oo(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n].geometry,i=r.getAttribute(`position`);if(!i)continue;let a=r.getIndex();t+=Math.floor(a?a.count/3:i.count/3)}if(t===0)return null;let n=new Float32Array(t*9),r=new V,i=new V,a=new V,o=0;for(let t=0;t<e.length;t++){let s=e[t],c=s.geometry,l=c.getAttribute(`position`);if(!l)continue;s.updateWorldMatrix(!0,!1);let u=s.matrixWorld,d=u.determinant()<0,f=c.getIndex();if(f){let e=Math.floor(f.count/3);for(let t=0;t<e;t++){let e=f.getX(t*3),s=f.getX(t*3+(d?2:1)),c=f.getX(t*3+(d?1:2));r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}else{let e=Math.floor(l.count/3);for(let t=0;t<e;t++){let e=t*3,s=t*3+(d?2:1),c=t*3+(d?1:2);r.fromBufferAttribute(l,e).applyMatrix4(u),i.fromBufferAttribute(l,s).applyMatrix4(u),a.fromBufferAttribute(l,c).applyMatrix4(u),n[o++]=r.x,n[o++]=r.y,n[o++]=r.z,n[o++]=i.x,n[o++]=i.y,n[o++]=i.z,n[o++]=a.x,n[o++]=a.y,n[o++]=a.z}}}let s=new N;return s.setAttribute(`position`,new x(n,3)),s.computeBoundingBox(),s.computeBoundingSphere(),{geometry:s,bvh:new J(s,{strategy:2,maxDepth:24,targetLeafSize:8})}}function so(e){let t=e.groups.Roof_Detachable,n=new Set(e.emissiveMeshes),r=new Set;e.root.traverse(e=>{if(!(e instanceof O))return;let n=e;for(;n;){if(n===t)return;n=n.parent}for(let t of ao(e.material))r.add(t)});let i=new Map,a=new Set,o=[],s=[],c=[],l=e=>{if(!r.has(e))return e;let t=i.get(e);if(t)return t;let n=e.clone();return n.onBeforeCompile=e.onBeforeCompile,n.customProgramCacheKey=e.customProgramCacheKey,n.userData={...e.userData},n.name=`${e.name||`RoofMat`}__cutaway`,i.set(e,n),c.push(n),n};t.traverse(e=>{if(e instanceof O){if(n.has(e))s.push(e);else{Array.isArray(e.material)?e.material=e.material.map(l):e.material&&=l(e.material);for(let t of ao(e.material))a.has(t)||(a.add(t),o.push({material:t,origOpacity:t.opacity,origTransparent:t.transparent,origDepthWrite:t.depthWrite}))}}});let u=[],d=e.groups.Snow_Overlay;return d&&d.traverse(e=>{(e.name===`Snow_Cap_Roof_Main`||e.name===`Snow_Cap_Roof_Wellness`)&&u.push({node:e,baseY:e.position.y,baseScale:e.scale.clone()})}),{fadeEntries:o,emissiveMeshes:s,ownedClones:c,snowCaps:u}}function co(e,t,n,r){let i=!1,a=!1;n.root.updateMatrixWorld(!0);let o=[],s=[];n.groups.Col_Walkable.traverse(e=>{if(!(e instanceof O))return;let t=`${e.parent?.name??``} ${e.name}`.toLowerCase();e.name===`Col_Floors_And_Ramps`||t.includes(`col_floors`)||t.includes(`floor`)||t.includes(`ramp`)?o.push(e):s.push(e)});let c=oo(o),l=oo(s),u=[],d=n.props.Prop_Front_Door;d&&d.traverse(e=>{if(!(e instanceof O))return;let t=ao(e.material);/glass/i.test(e.name)||t.some(e=>e.transparent&&e.opacity<.65)||u.push(e)});let p=new f,m=[],h=n.groups.Roof_Detachable,g=h.position.y,v=so(n),y=!1,b=()=>y||io(),x=e=>{let t=b();e?(S.rotateSpeed=t?Di:Ei,S.zoomSpeed=t?Math.min(Oi,Ci):Oi):(S.rotateSpeed=t?Si:bi,S.zoomSpeed=t?Ci:xi)},S=new le(e,t);S.enableDamping=!0,S.dampingFactor=yi,S.enablePan=!1,x(!1),S.minPolarAngle=hi,S.maxPolarAngle=gi,S.minDistance=_i,S.maxDistance=vi,S.minAzimuthAngle=-1/0,S.maxAzimuthAngle=1/0;let C=e=>{S.minAzimuthAngle=-1/0,S.maxAzimuthAngle=1/0,x(!1),e===`cutaway`?(S.minPolarAngle=Wi,S.maxPolarAngle=Gi,S.minDistance=Ki,S.maxDistance=qi):(S.minPolarAngle=hi,S.maxPolarAngle=gi,S.minDistance=_i,S.maxDistance=vi)},w=(e,t)=>{W.subVectors(e,t),de.setFromVector3(W);let n=Math.max(.65,de.radius);S.minDistance=Math.max(.55,n*ji),S.maxDistance=n*Mi,S.minPolarAngle=Ya(de.phi-Ai,.22,Math.PI-.22),S.maxPolarAngle=Ya(de.phi+Ai,.22,Math.PI-.22),S.minAzimuthAngle=de.theta-ki,S.maxAzimuthAngle=de.theta+ki,x(!0)},T=()=>{let t=ee.copy(e.position),n=D.copy(S.target),r=S.enableDamping;S.enableDamping=!1,S.update(),S.enableDamping=r,e.position.copy(t),S.target.copy(n),e.lookAt(n)},ee=new V,D=new V,k=new V,A=new V,j=new V,M=new V,N=new V,F=new te,I=new H(new V,new V(0,-1,0)),R=new H(new V,new V(0,0,-1)),ne=new V,z=new V,B=new V,re=new V,ie=new V,ae=new V,U=new V,oe=new V,se=new V,ce=new V,W=new V,de=new _,me=new L(zi.map(e=>new V(e[0],e[1],e[2])),!0,`centripetal`),he=new L(Bi.map(e=>new V(e[0],e[1],e[2])),!0,`centripetal`),q=r.getState().viewMode,J=+(q===`cutaway`),_e=-1,Y=null,ve=null,ye=42,be=!1,xe=0,Se=r.getState().seasonValue,Ce=0,we=Ii,Te=0,Ee=new V,De=new V,Oe=mi,ke=si(),Ae=r.getState().cameraPerspective===`first`?`first`:`third`,je=0,Me=Oa,Ne=Ja.living,Pe=no(Ne.target[0]-Ne.position[0],Ne.target[1]-Ne.position[1],Ne.target[2]-Ne.position[2]),X=new V(Ne.position[0],Ne.floorY,Ne.position[2]),Fe=Ne.floorY+na,Ie=Pe.yaw,Le=Pe.yaw,Re=Ae===`third`?Ya(Pe.pitch+Va,za,Ba):Pe.pitch,ze=Ie,Be=Re,Ve=new P(0,0),He=null,Ue=0,We=new P(0,0),Z=null,Ge=new Set,Ke=new Set,qe=null,Je=0,Ye=0,Xe=0,Ze=0,Qe=!1,$e=!1,et=!1,tt=0,nt=0,rt=0,it=0,at=0,ot=0,st=0,ct=()=>{tt=0,nt=0},lt=()=>{rt=0,it=0,at=0,ot=0,st=0},ut=0,dt=[Ne.position[0],Ne.position[1],Ne.position[2]],ft=Ie,pt=r.getState().activeAreaId,mt=e=>{$e=e,et!==e&&(et=e,typeof document<`u`&&document.body&&document.body.classList.toggle(`is-dragging`,e))},ht=e=>{let t=Xa(e);if(Math.abs(t-_e)<1e-5)return;_e=t;let n=Za(t)*Ea;h.position.y=g+n;let r=t<.96;h.visible=r;let i=Xa(1-Qa(.12,.95,t)),a=t>.001&&r;for(let e=0;e<v.fadeEntries.length;e++){let t=v.fadeEntries[e],n=t.material;if(!a)n.opacity=t.origOpacity,n.transparent!==t.origTransparent&&(n.transparent=t.origTransparent,n.needsUpdate=!0),n.depthWrite=t.origDepthWrite;else{let e=t.origOpacity*i;n.opacity=e,n.transparent||(n.transparent=!0,n.needsUpdate=!0),n.depthWrite=e>.65}}let o=t<.42;for(let e=0;e<v.emissiveMeshes.length;e++)v.emissiveMeshes[e].visible=o;let s=t<=.001?1:t>=.94?1e-4:Math.max(1e-4,1-Qa(.2,.94,t));for(let e=0;e<v.snowCaps.length;e++){let t=v.snowCaps[e];t.node.position.y=t.baseY+n,s===1?t.node.scale.copy(t.baseScale):t.node.scale.copy(t.baseScale).multiplyScalar(s)}},gt=(e,t,n)=>{if(!c)return t;let r=t+ua;I.origin.set(e,r,n),I.direction.set(0,-1,0);let i=6.45,a=c.bvh.raycast(I,0,0,i),o=-1/0;for(let e=0;e<a.length;e++){let t=a[e];if((t.face?t.face.normal.y:1)<Ta)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}if(o>-1/0)return o;let s=c.bvh.raycast(I,2,0,i);for(let e=0;e<s.length;e++){let t=s[e];if((t.face?Math.abs(t.face.normal.y):1)<Ta)continue;let n=t.point.y;n<=r+.001&&n>o&&(o=n)}return o>-1/0?o:null},_t=(e,t,n,r,i)=>{let a=ra,o=a*a;A.set(t.x,n,t.z),F.min.set(t.x-a,n-a,t.z-a),F.max.set(t.x+a,n+a,t.z+a),e.shapecast({intersectsBounds:e=>e.intersectsBox(F),intersectsTriangle:e=>{if(r&&(Math.max(e.a.y,e.b.y,e.c.y)<=i||(e.getNormal(M),M.y>=Ta))||(e.closestPointToPoint(A,j),N.subVectors(A,j),N.lengthSq()>=o))return!1;let n=N.y,s=o-n*n;if(s<=1e-8)return!1;let c=Math.sqrt(s),l=N.x,u=N.z,d=Math.hypot(l,u);if(d>1e-5){let e=c-d;if(e>0){let n=1/d;t.x+=l*n*e,t.z+=u*n*e,A.x=t.x,A.z=t.z,F.min.x=t.x-a,F.max.x=t.x+a,F.min.z=t.z-a,F.max.z=t.z+a}}else{e.getNormal(M),l=M.x,u=M.z;let n=Math.hypot(l,u);if(n>.15){let e=c;t.x+=l/n*e,t.z+=u/n*e,A.x=t.x,A.z=t.z,F.min.x=t.x-a,F.max.x=t.x+a,F.min.z=t.z-a,F.max.z=t.z+a}}return!1}})},vt=(e,t)=>{let n=Math.hypot(e,t);if(n<1e-7)return;let r=Ya(Math.ceil(n/Sa),1,Ca),i=e/r,a=t/r,o=pe.plinthWalkBoundsXZ,s=o.minX+ra,u=o.maxX-ra,d=o.minZ+ra,f=o.maxZ-ra;for(let e=0;e<r;e++){let e=X.x,t=X.y,n=X.z;X.x=Ya(X.x+i,s,u),X.z=Ya(X.z+a,d,f);let r=t+ua;for(let e=0;e<wa;e++)l&&(_t(l.bvh,X,t+fa,!1,r),_t(l.bvh,X,t+pa,!1,r)),c&&(_t(c.bvh,X,t+fa,!0,r),_t(c.bvh,X,t+pa,!0,r)),X.x=Ya(X.x,s,u),X.z=Ya(X.z,d,f);let o=gt(X.x,t,X.z);if(o===null||t-o>da){X.set(e,t,n);break}X.y=o}},yt=e=>Ae===`third`?Ya(e,za,Ba):Ya(e,-ma,ma),bt=()=>Ya(E.lerp(Oa,ka,Ot())+je,Aa,ja),xt=(e,t,n)=>{let r=t;if(l){let t=l.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(n&&c){let t=c.bvh.raycastFirst(e,2,.02,r);t&&t.distance<r&&(r=t.distance)}if(u.length>0&&e.origin.y<3.1&&e.origin.z>-.5){p.ray.copy(e),p.near=.02,p.far=r,m.length=0,p.intersectObjects(u,!1,m);for(let e=0;e<m.length;e++){let t=m[e].distance;t<r&&(r=t)}}return r},St=(e,t)=>{let n=e+Wa;if(t.y<n&&(t.y=n),!(t.x>=-4.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15))return;if(e<G.loftFloorY-.9&&t.x>=-.35&&t.x<=4.35&&t.z>=-3.15&&t.z<=2.15){let e=G.groundCeilingY-Ga;t.y>e&&(t.y=e);return}let r=G.roofMinY-Ka;t.y>r&&(t.y=r)},Ct=(e,t,n,r,i,a,o,s)=>{let c=Math.sin(r),l=Math.cos(r),u=Math.cos(i),d=Math.sin(i);re.set(c*u,d,l*u),B.set(-c*u,-d,-l*u),ie.set(-l,0,c);let f=t+Na;ne.set(e,f,n);let p=E.lerp(Pa,Fa,Ot());R.origin.copy(ne),R.direction.copy(ie);let m=p+Ia,h=Ya(xt(R,m,!1)-Ia,0,p);z.copy(ne).addScaledVector(ie,h),R.origin.copy(z),R.direction.copy(B);let g=a+Ia,_=xt(R,g,!0),v=_<g?Ya(_-Ia,.24,a):a;return o.copy(z).addScaledVector(B,v),St(t,o),s.copy(z).addScaledVector(re,qa),v},wt=()=>{ke.group.visible&&(ke.group.visible=!1)},Tt=(t,n,r)=>{if(q!==`interior`||Ae!==`third`||Y!==null||be){wt();return}let i=Fe-na,a=Qa(Ua,Ha,Math.hypot(e.position.x-X.x,e.position.y-(i+Na),e.position.z-X.z));ke.update({footX:X.x,footY:i,footZ:X.z,bodyYaw:Le,cameraYaw:Ie,cameraPitch:Re,moveSpeed:n,maxSpeed:ia,dt:t,visible:!0,opacity:a,reducedMotion:r})},Et=(t=0,n=!1)=>{if(Ae===`first`){e.position.set(X.x,Fe,X.z);let t=Math.cos(Re);k.set(X.x+Math.sin(Ie)*t,Fe+Math.sin(Re),X.z+Math.cos(Ie)*t),e.up.set(0,1,0),e.lookAt(k),wt();return}let i=Fe-na,a=bt(),o=Ct(X.x,i,X.z,Ie,Re,a,ae,U),s=r.getState().reducedMotion;if(n||s||t<=0)Me=o;else{let e=o<Me?La:Ra;Me+=(o-Me)*(1-Math.exp(-e*t)),o<Me&&Math.abs(o-Me)<.003&&(Me=o)}let c=Math.min(Me,o+.02);e.position.copy(z).addScaledVector(B,Math.max(.24,c)),St(i,e.position),e.up.set(0,1,0),e.lookAt(U)},Dt=t=>{Math.abs(e.fov-t)>1e-4&&(e.fov=t,e.updateProjectionMatrix())},Ot=()=>{let t=e.aspect;return!Number.isFinite(t)||t>=Ji?0:Qa(Ji,Yi,t)},kt=e=>{let t=Ot();return e===`interior`?E.lerp(Da,ta,t):e===`cutaway`?E.lerp(Ui,$i,t):E.lerp(mi,Xi,t)},At=e=>e+Ot()*(Xi-mi),jt=e=>Ya(e+Ot()*Ni,32,66),Mt=e=>{let t=Ot();if(e===`cutaway`){let e=new V(...Hi),n=new V(...Vi),r=E.lerp(1,ea,t);return{pos:e.clone().addScaledVector(n.sub(e),r),target:e,fov:kt(`cutaway`)}}let n=new V(pi[0],pi[1]+Qi*t,pi[2]),r=new V(fi[0]-pi[0],fi[1]-pi[1],fi[2]-pi[2]),i=E.lerp(1,Zi,t);return{pos:n.clone().addScaledVector(r,i),target:n,fov:kt(`isometric`)}},Nt=e.aspect,Pt=(t,n=4)=>q!==`interior`||Y!==null||be?t.copy(S.target):(e.getWorldDirection(oe),t.copy(e.position).addScaledVector(oe,n)),Ft=e=>r.getState().reducedMotion?Math.min(.12,e*.2):e,It=t=>{(t.kind===`exterior`||t.kind===`prop_inspect`)&&T();let n=e.position.clone(),r=Pt(new V,4.5),i=no(t.endTarget.x-t.endPos.x,t.endTarget.y-t.endPos.y,t.endTarget.z-t.endPos.z),a=t.destFloorY??t.endPos.y-na,o=t.destFootPos?t.destFootPos.clone():new V(t.endPos.x,a,t.endPos.z);Z={kind:t.kind,elapsed:0,duration:Math.max(.01,Ft(t.duration)),startPos:n,controlPos:t.controlPos?t.controlPos.clone():null,endPos:t.endPos.clone(),startTarget:r,endTarget:t.endTarget.clone(),startFov:e.fov,endFov:t.endFov,destFloorY:a,destFootPos:o,destYaw:t.destYaw??i.yaw,destPitch:t.destPitch??i.pitch}},Lt=t=>{if(!Z)return;let n=Z;if(Z=null,n.kind===`interior_fly`&&t){X.set(n.destFootPos.x,n.destFloorY,n.destFootPos.z);let e=gt(X.x,X.y,X.z);e!==null&&(X.y=e),Fe=X.y+na,Ie=n.destYaw,Re=yt(n.destPitch),ze=Ie,Be=Re,Dt(n.endFov),Et(0,!0),Tt(0,0,r.getState().reducedMotion)}else if(n.kind===`interior_look`){e.getWorldDirection(oe);let t=no(oe.x,oe.y,oe.z);Ie=t.yaw,Re=t.pitch,ze=Ie,Be=Re}else n.kind===`exterior`?T():n.kind===`prop_inspect`&&(t&&Y!==null?(w(n.endPos,n.endTarget),S.enabled=!0,e.position.copy(n.endPos),S.target.copy(n.endTarget),Dt(n.endFov),e.lookAt(n.endTarget),T()):(S.enabled=q!==`interior`,S.enabled&&T()))},Rt=()=>{He=null,Ue=0},zt=e=>{let t=X.x,n=Fe,i=X.z,o=ge(t,n,i),s=Math.hypot(t-dt[0],n-dt[1],i-dt[2]),c=Math.abs(to(ft,Ie));if(!(!e&&(q!==`interior`||o===pt)&&(ut<.05||s<.03&&c<.025))){ut=0,dt[0]=t,dt[1]=n,dt[2]=i,ft=Ie,q===`interior`&&(pt=o),a=!0;try{q===`interior`?r.setState({playerPos:[t,n,i],playerYaw:Ie,activeAreaId:o}):r.setState({playerPos:[t,n,i],playerYaw:Ie})}finally{a=!1}}},Bt=()=>{let e=Y!==null||ve!==null;if(Y=null,ve=null,e){C(q===`cutaway`?`cutaway`:`isometric`);let e=ci(r.getState());if(e.inspectingProp!==null&&e.inspectingProp!==void 0){a=!0;try{ui(r,null,!1)}finally{a=!1}}}},Vt=()=>{if(i)return;let e=be;be=!1,Te=0,e&&(C(q===`cutaway`?`cutaway`:`isometric`),S.enabled=q!==`interior`,S.enabled&&T());let t=ci(r.getState());if(e||t.cinemaTourActive===!0){a=!0;try{di(r,!1)}finally{a=!1}}},Ht=()=>{if(i||be)return;Bt(),Lt(!1),Rt(),ct(),lt(),Ve.set(0,0),Ge.clear(),mt(!1),Ee.copy(e.position),Pt(De,4.5),Oe=e.fov,q=`isometric`,C(`isometric`),S.enabled=!0,S.target.copy(De),xe=0,Ce=0,we=r.getState().reducedMotion?Li:Ii,Se=r.getState().seasonValue,Te=0,be=!0;let t=r.getState();a=!0;try{t.viewMode!==`isometric`&&r.setViewMode(`isometric`,null),di(r,!0)}finally{a=!1}pt=null},Ut=()=>be,Wt=e=>{if(i)return;be&&Vt(),Bt();let t=q,n=e??`living`,o=Ja[n];if(t!==`interior`){a=!0;try{r.setPropValue(`Prop_Front_Door`,!0)}finally{a=!1}}q=`interior`,S.enabled=!1,Rt(),ct(),lt(),Ve.set(0,0),mt(!1);let s=new V(o.position[0],o.floorY,o.position[2]),c=new V(...o.target),l=gt(s.x,o.floorY,s.z)??o.floorY;s.y=l;let u=no(c.x-s.x,c.y-(l+na),c.z-s.z),d=Ae===`third`?Ya(u.pitch+Va,za,Ba):u.pitch;X.copy(s),Fe=l+na,Ie=u.yaw,Le=u.yaw,Re=d,ze=Ie,Be=Re;let f=new V(s.x,l+na,s.z),p=c.clone();Ae===`third`?(Me=Ct(s.x,l,s.z,Ie,Re,bt(),f,p),Tt(0,0,r.getState().reducedMotion)):wt();let m=t!==`interior`&&n===`living`,h=m?new V(ue.interiorSpawn.approachPosition[0],ue.interiorSpawn.approachPosition[1]+.45,ue.interiorSpawn.approachPosition[2]+.55):null;It({kind:`interior_fly`,endPos:f,endTarget:p,endFov:kt(`interior`),duration:m?.95:.72,controlPos:h,destFloorY:l,destFootPos:s,destYaw:Ie,destPitch:Re});let g=r.getState();if(g.viewMode!==`interior`||g.activeAreaId!==n){a=!0;try{r.setViewMode(`interior`,n)}finally{a=!1}}pt=n,zt(!0)},Gt=e=>{if(i)return;if(ct(),lt(),be&&Vt(),Bt(),e===`interior`){if(q===`interior`)return;Wt(r.getState().activeAreaId??`living`);return}q=e,Rt(),Ve.set(0,0),Ge.clear(),C(e),S.enabled=!0;let t=Mt(e);if(It({kind:`exterior`,endPos:t.pos,endTarget:t.target,endFov:t.fov,duration:.85}),r.getState().viewMode!==e){a=!0;try{r.setViewMode(e,null)}finally{a=!1}}pt=null},Kt=e=>{if(i)return;let t=e===`first`?`first`:`third`;if(t!==Ae&&(Ae=t,Re=yt(Re),Be=yt(Be),q===`interior`&&Y===null&&!be?(Z&&Z.kind===`interior_fly`&&Lt(!0),t===`third`&&(Le=Ie,Me=bt()),Et(0,!0),Tt(0,Ve.length(),r.getState().reducedMotion)):t===`first`&&wt()),r.getState().cameraPerspective!==t){a=!0;try{r.setCameraPerspective(t)}finally{a=!1}}},qt=()=>Ae,Jt=()=>Z!==null,Yt=()=>{ct(),lt(),Gt(`isometric`)},Xt=(e,t)=>{if(!i){if(ct(),lt(),be&&Vt(),Bt(),t===!0||t===void 0&&q===`interior`)Wt(e);else{if(q===`interior`){q=`isometric`,C(`isometric`),S.enabled=!0,Rt(),Ve.set(0,0),Ge.clear(),a=!0;try{r.setViewMode(`isometric`,e)}finally{a=!1}}if(q===`cutaway`){let t=fe[e],n=new V(...t.cutawayAnchor),r=n.clone().add(new V(5.8,7.6,6.2));It({kind:`exterior`,endPos:r,endTarget:n,endFov:kt(`cutaway`),duration:.72})}else{let t=ue.areas[e];It({kind:`exterior`,endPos:new V(...t.position),endTarget:new V(...t.target),endFov:At(t.fov),duration:.72})}if(r.getState().activeAreaId!==e){a=!0;try{r.setState({activeAreaId:e})}finally{a=!1}}pt=e}}},Zt=t=>{if(i)return;be&&Vt();let n=K[t];if(!n)return;if(ve===null){let t=Z!==null&&Z.kind===`interior_fly`,n=t?Z.endPos.clone():e.position.clone(),i=t?Z.endTarget.clone():Pt(new V,4.5),a=t?Z.endFov:e.fov,o=t?Z.destFootPos.clone():X.clone(),s=t?Z.destFloorY+na:Fe,c=t?Z.destYaw:Ie,l=t?Z.destPitch:Re;ve={viewMode:q,position:n,target:i,fov:a,playerFootPos:o,smoothedEyeY:s,yaw:c,pitch:l,activeAreaId:r.getState().activeAreaId}}Rt(),ct(),lt(),Ve.set(0,0),Ge.clear(),mt(!1);let o,s,c;n.inspectPose?(o=new V(...n.inspectPose.inspectCameraPos),s=new V(...n.inspectPose.inspectCameraTarget),c=n.inspectPose.fov??42):(s=new V(...n.position),o=s.clone().add(new V(1.2,.5,1.4)),c=42),Y=t,ye=c;let l=jt(c);a=!0;try{ui(r,t,!0)}finally{a=!1}r.getState().reducedMotion?(Z=null,w(o,s),S.enabled=!0,e.position.copy(o),S.target.copy(s),Dt(l),e.lookAt(s),T()):(S.enabled=!1,It({kind:`prop_inspect`,endPos:o,endTarget:s,endFov:l,duration:wi}))},Qt=()=>{if(i)return;let t=ve;Y=null,ve=null;let n=ci(r.getState());if(t!==null||n.inspectingProp!==null&&n.inspectingProp!==void 0){a=!0;try{ui(r,null,!1)}finally{a=!1}}if(!t)return;Rt(),ct(),lt(),Ve.set(0,0),Ge.clear(),mt(!1),q=t.viewMode;let o=r.getState().reducedMotion;if(t.viewMode===`interior`){if(C(`isometric`),S.enabled=!1,X.copy(t.playerFootPos),Fe=t.smoothedEyeY,Ie=t.yaw,Re=t.pitch,ze=t.yaw,Be=t.pitch,r.getState().viewMode!==`interior`){a=!0;try{r.setViewMode(`interior`,t.activeAreaId??`living`)}finally{a=!1}}if(o){Z=null,Dt(t.fov),Et(),zt(!0);return}It({kind:`interior_fly`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Ti,destFloorY:t.playerFootPos.y,destFootPos:t.playerFootPos,destYaw:t.yaw,destPitch:t.pitch})}else{if(C(t.viewMode),S.enabled=!0,r.getState().viewMode!==t.viewMode){a=!0;try{r.setViewMode(t.viewMode,t.activeAreaId)}finally{a=!1}}o?(Z=null,e.position.copy(t.position),S.target.copy(t.target),Dt(t.fov),e.lookAt(t.target),T()):It({kind:`exterior`,endPos:t.position,endTarget:t.target,endFov:t.fov,duration:Ti})}},$t=e=>{if(i||q!==`interior`||Y!==null||!Number.isFinite(e.x)||!Number.isFinite(e.z))return;lt(),Z&&Lt(!0);let t=pe.plinthWalkBoundsXZ,n=Ya(e.x,t.minX+ra,t.maxX-ra),r=Ya(e.z,t.minZ+ra,t.maxZ-ra);He=new V(n,e.y,r),Ue=0,We.set(X.x,X.z)},en=(e,t)=>{if(i)return;let n=Number.isFinite(e)?Ya(e,-1,1):0,a=Number.isFinite(t)?Ya(t,-1,1):0,o=Math.hypot(n,a);o>1?(tt=n/o,nt=a/o):(tt=n,nt=a),o>sa&&q===`interior`&&Y===null&&!be&&r.getState().portalModalProp===null&&(Rt(),Z&&Lt(!0))},tn=()=>!be&&(Y!==null||q!==`interior`),nn=()=>{!i&&be&&Vt()},rn=()=>{be&&Vt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Lt(!0)},an=()=>{tn()&&qe===null&&Ke.size===0&&mt(!1)},on=e=>{if(i||e.target!==t)return;be&&Vt(),lt();let n=tn(),r=e.pointerType===`touch`;r!==y&&(y=r,n&&x(Y!==null)),r&&(Ke.add(e.pointerId),Ke.size>=2&&n&&mt(!0)),n?(Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Lt(!0),qe===null&&(e.pointerType!==`mouse`||e.button===0)&&(qe=e.pointerId,Je=e.clientX,Ye=e.clientY,Xe=e.clientX,Ze=e.clientY,Qe=!1)):(e.pointerType!==`mouse`||e.button===0)&&qe===null&&(qe=e.pointerId,Je=e.clientX,Ye=e.clientY,Xe=e.clientX,Ze=e.clientY,Qe=!1,st=r?performance.now():0)},sn=e=>{if(i||qe!==e.pointerId)return;let t=e.clientX-Je,n=e.clientY-Ye,r=e.clientX-Xe,a=e.clientY-Ze;Xe=e.clientX,Ze=e.clientY;let o=q===`interior`&&Y===null&&!be;if(!Qe){if(Math.hypot(t,n)<ha)return;Qe=!0,mt(!0),o&&(Rt(),Z&&Lt(!0))}if(o){let t=e.pointerType===`touch`,n=t?_a:ga,i=r*n,o=a*n;if(ze=eo(ze+i),Be=yt(Be+o),t){let e=performance.now();if(Math.hypot(r,a)>=.25){let t=Ya((st>0?e-st:16)/1e3,.008,.08),n=Ya(i/t,-5.5,ba),r=Ya(o/t,-3.2,xa);if(at===0&&ot===0)at=n,ot=r;else{let e=Ya(1-Math.exp(-26*t),.25,.72);at+=(n-at)*e,ot+=(r-ot)*e}st=e}else st>0&&e-st>16&&(at*=.5,ot*=.5)}}},cn=e=>{if(e.pointerType===`touch`&&Ke.delete(e.pointerId),qe===e.pointerId){let t=q===`interior`&&Y===null&&!be;e.type===`pointerup`&&e.pointerType===`touch`&&Qe&&t&&!r.getState().reducedMotion&&r.getState().portalModalProp===null&&st>0&&performance.now()-st<ya?(rt=Math.abs(at)>=va?Ya(at,-5.5,ba):0,it=Math.abs(ot)>=va?Ya(ot,-3.2,xa):0):(rt=0,it=0),at=0,ot=0,st=0,qe=null,Qe=!1}qe===null&&Ke.size===0&&mt(!1)},ln=e=>{if(!i&&(be&&Vt(),Z&&(Z.kind===`exterior`||Z.kind===`prop_inspect`)&&Lt(!0),q===`interior`&&Ae===`third`&&Y===null&&!be&&r.getState().portalModalProp===null)){let t=E.lerp(Oa,ka,Ot());je=Ya(t+je+e.deltaY*Ma,Aa,ja)-t}},un=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`KeyQ`||e===`KeyE`||e===`ShiftLeft`||e===`ShiftRight`,dn=e=>{i||e.metaKey||e.ctrlKey||e.altKey||ro(e.target)||ro(document.activeElement)||(be&&un(e.code)?Vt():q===`interior`&&Y===null&&r.getState().portalModalProp===null&&(e.code===`KeyC`&&!e.repeat?Kt(Ae===`third`?`first`:`third`):un(e.code)&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&e.preventDefault(),(e.code!==`KeyE`||r.getState().nearbyProp===null)&&(Ge.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&(Rt(),Z&&Lt(!0))))))},fn=e=>{Ge.delete(e.code)},pn=()=>{Ge.clear(),Ke.clear(),qe=null,Qe=!1,ct(),lt(),mt(!1)},mn=()=>{document.hidden&&pn()};S.addEventListener(`start`,rn),S.addEventListener(`end`,an),t.addEventListener(`pointerdown`,nn,{capture:!0,passive:!0}),t.addEventListener(`wheel`,nn,{capture:!0,passive:!0}),t.addEventListener(`touchstart`,nn,{capture:!0,passive:!0}),t.addEventListener(`pointerdown`,on,{passive:!0}),t.addEventListener(`wheel`,ln,{passive:!0}),window.addEventListener(`pointermove`,sn,{passive:!0}),window.addEventListener(`pointerup`,cn,{passive:!0}),window.addEventListener(`pointercancel`,cn,{passive:!0}),window.addEventListener(`keydown`,dn),window.addEventListener(`keyup`,fn),window.addEventListener(`blur`,pn),document.addEventListener(`visibilitychange`,mn);let hn=r.subscribe(e=>{if(a||i)return;e.portalModalProp!==null&&(Ge.size>0&&Ge.clear(),ct(),lt());let t=ci(e);if(t.cinemaTourActive===!1&&be)Vt();else if(t.cinemaTourActive===!0&&!be){Ht();return}t.inspectingProp===null&&Y!==null?Qt():t.inspectingProp!==void 0&&t.inspectingProp!==null&&t.inspectingProp!==Y?Zt(t.inspectingProp):(e.cameraPerspective&&e.cameraPerspective!==Ae&&Kt(e.cameraPerspective),e.viewMode!==q&&(e.viewMode===`interior`?Wt(e.activeAreaId??`living`):Gt(e.viewMode)))});if(q===`cutaway`){C(`cutaway`);let t=Mt(`cutaway`);e.position.copy(t.pos),S.target.copy(t.target),Dt(t.fov),S.enabled=!0,S.update()}else if(q===`interior`){let e=Ja[r.getState().activeAreaId??`living`],t=gt(e.position[0],e.floorY,e.position[2])??e.floorY;X.set(e.position[0],t,e.position[2]),Fe=t+na;let n=no(e.target[0]-e.position[0],e.target[1]-(t+na),e.target[2]-e.position[2]);Ie=n.yaw,Le=n.yaw,Re=Ae===`third`?Ya(n.pitch+Va,za,Ba):n.pitch,ze=Ie,Be=Re,S.enabled=!1,Dt(kt(`interior`)),Et(0,!0),Tt(0,0,r.getState().reducedMotion)}else{C(`isometric`);let t=Mt(`isometric`);e.position.copy(t.pos),S.target.copy(t.target),Dt(t.fov),S.enabled=!0,S.update()}return ht(J),{avatarGroup:ke.group,update:t=>{if(i)return{cutawayFactor:J,isDragging:!1};let n=Number.isFinite(t)?Ya(t,0,.05):0,o=r.getState().reducedMotion;if(!Z&&!be&&Math.abs(e.aspect-Nt)>.01&&(Nt=e.aspect,Dt(Y===null?kt(q):jt(ye))),be){let t=o?Fi:Pi;xe=(xe+n)%t;let i=xe/t;Te=Xa(Qa(.69,.76,i)*(1-Qa(.85,.92,i))),me.getPointAt(i,se),he.getPointAt(i,ce);let s=Ot();if(s>.001){let e=E.lerp(1,Ri,s);W.subVectors(se,ce),se.copy(ce).addScaledVector(W,e)}let c=E.lerp(kt(`isometric`),kt(`cutaway`),Te);if(Ce<we){Ce=Math.min(we,Ce+n);let t=$a(Ce/Math.max(.01,we));e.position.lerpVectors(Ee,se,t),k.lerpVectors(De,ce,t),Dt(E.lerp(Oe,c,t))}else e.position.copy(se),k.copy(ce),Dt(c);S.target.copy(k),e.up.set(0,1,0),e.lookAt(k);let l=((Se+i*4)%4+4)%4;a=!0;try{r.setSeasonContinuous(l)}finally{a=!1}}let s=be?Te:+(q===`cutaway`),c=s-J;if(Math.abs(c)<5e-4?J=s:(J+=c*(1-Math.exp(-(o?44:5.5)*n)),Math.abs(s-J)<5e-4&&(J=s)),ht(J),be)return wt(),{cutawayFactor:J,isDragging:$e};if(Z){Z.elapsed+=n;let t=Xa(Z.elapsed/Z.duration),r=$a(t);if(Z.controlPos){let t=1-r,n=t*t,i=2*t*r,a=r*r;e.position.set(n*Z.startPos.x+i*Z.controlPos.x+a*Z.endPos.x,n*Z.startPos.y+i*Z.controlPos.y+a*Z.endPos.y,n*Z.startPos.z+i*Z.controlPos.z+a*Z.endPos.z)}else e.position.lerpVectors(Z.startPos,Z.endPos,r);k.lerpVectors(Z.startTarget,Z.endTarget,r);let i=E.lerp(Z.startFov,Z.endFov,r);if(Dt(i),Z.kind===`exterior`||Z.kind===`prop_inspect`)S.target.copy(k),e.lookAt(k);else{e.up.set(0,1,0),e.lookAt(k);let t=no(k.x-e.position.x,k.y-e.position.y,k.z-e.position.z);Ie=t.yaw,Re=t.pitch,ze=Ie,Be=Re}if(t>=1){let e=Z;if(Z=null,e.kind===`exterior`)T();else if(e.kind===`prop_inspect`)w(e.endPos,e.endTarget),S.enabled=!0,T();else{X.set(e.destFootPos.x,e.destFloorY,e.destFootPos.z);let t=gt(X.x,X.y,X.z);t!==null&&(X.y=t),Fe=X.y+na,Ie=e.destYaw,Re=yt(e.destPitch),ze=Ie,Be=Re,Et(0,!0),Tt(n,0,o),zt(!0)}}else q===`interior`&&Y===null?(Tt(n,0,o),ut+=n,zt(!1)):wt();return{cutawayFactor:J,isDragging:$e}}if(Y!==null||q!==`interior`)return wt(),S.update(),{cutawayFactor:J,isDragging:$e};let l=r.getState().portalModalProp!==null;if(!l){let e=Ge.has(`KeyE`)&&r.getState().nearbyProp===null,t=!!Ge.has(`KeyQ`)-+!!e;t!==0&&(lt(),ze=eo(ze+t*la*n))}if(rt!==0||it!==0){if(o||l||qe!==null)rt=0,it=0;else{ze=eo(ze+rt*n);let e=Be+it*n,t=yt(e);t===e?Be=e:(Be=t,it=0);let r=Math.exp(-7.5*n);rt*=r,it*=r,Math.abs(rt)<va&&(rt=0),Math.abs(it)<va&&(it=0)}}let u=0,d=0;if(!l){let e=(Ge.has(`KeyW`)||Ge.has(`ArrowUp`)?1:0)-(Ge.has(`KeyS`)||Ge.has(`ArrowDown`)?1:0),t=(Ge.has(`KeyD`)||Ge.has(`ArrowRight`)?1:0)-(Ge.has(`KeyA`)||Ge.has(`ArrowLeft`)?1:0),r=e!==0||t!==0,i=Math.hypot(tt,nt);i>sa&&Rt();let a=i>(He?sa:ca);if(r||a){let n=0,o=0,s=0;if(r&&!a){let r=Math.hypot(e,t);n=e/r,o=t/r,s=Ge.has(`ShiftLeft`)||Ge.has(`ShiftRight`)?aa:ia}else if(!r&&a){let e=Math.min(1,i);n=nt/i,o=tt/i,s=ia*oa*e}else{let r=Math.hypot(e,t),a=e/r+nt,c=t/r+tt,l=Math.hypot(a,c);if(l>1e-4){n=a/l,o=c/l;let e=Ge.has(`ShiftLeft`)||Ge.has(`ShiftRight`)?aa:ia,t=ia*oa*Math.min(1,i);s=Math.max(e,t)*Math.min(1,l)}}if(s>0){let e=Math.sin(Ie),t=Math.cos(Ie);u=(e*n-t*o)*s,d=(t*n+e*o)*s}}else if(He){let e=He.x-X.x,t=He.z-X.z,r=Math.hypot(e,t);if(r<.22)Rt();else{let i=ia*(r<.45?Ya(r/.45,.3,1):1);if(u=e/r*i,d=t/r*i,!$e){let r=to(ze,Math.atan2(e,t));ze=eo(ze+r*(1-Math.exp(-5*n)))}Ue+=n,Ue>=.45&&(Math.hypot(X.x-We.x,X.z-We.y)<.04?(Rt(),u=0,d=0):(Ue=0,We.set(X.x,X.z)))}}}if(o)Ie=ze,Re=yt(Be);else{let e=1-Math.exp(-22*n);Ie=eo(Ie+to(Ie,ze)*e),Re=yt(Re+(Be-Re)*e)}let f=u!==0||d!==0,p=1-Math.exp(-(o?40:f?14:16)*n);Ve.x+=(u-Ve.x)*p,Ve.y+=(d-Ve.y)*p,!f&&Ve.lengthSq()<25e-6&&Ve.set(0,0);let m=X.x,h=X.z;(Ve.x!==0||Ve.y!==0)&&vt(Ve.x*n,Ve.y*n);let g=n>1e-4?Math.hypot(X.x-m,X.z-h)/n:0;if(Ve.length()>.08){let e=Math.atan2(Ve.x,Ve.y);if(o)Le=e;else{let t=1-Math.exp(-12*n);Le=eo(Le+to(Le,e)*t)}}let _=X.y+na,v=_-Fe;return Math.abs(v)<1e-4||o?Fe=_:Fe+=v*(1-Math.exp(-16*n)),Et(n,!1),Tt(n,Math.min(g,aa),o),ut+=n,zt(!1),{cutawayFactor:J,isDragging:$e}},setViewMode:Gt,setCameraPerspective:Kt,getCameraPerspective:qt,flyToArea:Xt,enterCabin:Wt,exitToExterior:Yt,focusProp:Zt,exitPropInspect:Qt,startCinemaTour:Ht,stopCinemaTour:Vt,isCinemaTourActive:Ut,isTransitioning:Jt,moveToPoint:$t,setVirtualMove:en,getPlayerPose:()=>({position:[X.x,Fe,X.z],yaw:Ie,pitch:Re}),getCutawayFactor:()=>J,dispose:()=>{if(!i){i=!0,be=!1,Y=null,ve=null,hn(),S.removeEventListener(`start`,rn),S.removeEventListener(`end`,an),t.removeEventListener(`pointerdown`,nn,!0),t.removeEventListener(`wheel`,nn,!0),t.removeEventListener(`touchstart`,nn,!0),t.removeEventListener(`pointerdown`,on),t.removeEventListener(`wheel`,ln),window.removeEventListener(`pointermove`,sn),window.removeEventListener(`pointerup`,cn),window.removeEventListener(`pointercancel`,cn),window.removeEventListener(`keydown`,dn),window.removeEventListener(`keyup`,fn),window.removeEventListener(`blur`,pn),document.removeEventListener(`visibilitychange`,mn),pn(),S.dispose(),ke.dispose(),ke.group.parent?.remove(ke.group),c?.geometry.dispose(),l?.geometry.dispose();for(let e=0;e<v.ownedClones.length;e++)v.ownedClones[e].dispose()}}}}function lo(e){return e}function uo(e,t){let n=e;typeof n.markPropDiscovered==`function`&&n.markPropDiscovered(t)}var fo=6,po=10,mo=30,ho=36,go=1.6,_o=.55,vo=.55,yo=1.85,bo=.72,xo=.018,So=340,Co=50,wo=50,To=.04,Eo=9,Do=18,Oo=2.35,ko=1.65,Ao=-.15,jo=.85,Mo=.45,No=.18,Po=.08,Fo=0,Io=-.384,Lo=-.28,Ro=.08,zo=.022,Bo=2.6,Vo=null;try{Vo=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`})}catch{Vo=null}var Ho=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`]),Uo=new Set([`Prop_Study_PC`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Weather_Station`,`Prop_Wellness_Mirror`]),Wo=new Set([`Prop_Front_Door`,`Prop_Patio_Door`]),Go=new D(`#f59e0b`),Ko=new D(`#2dd4bf`);function qo(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Jo(e,t,n,r,i){let a=t-e;if(Math.abs(a)<1e-4)return t;let o=i?n*5:n,s=e+a*(1-Math.exp(-o*r));return Math.abs(t-s)<1e-4?t:s}function Yo(e){if(!(e instanceof HTMLElement))return!1;if(e.isContentEditable)return!0;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`}function Xo(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Zo(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function Qo(e){let t=e.name||``;return!!(t.startsWith(`Mat_Emissive_`)||t.includes(`Emissive`)||e.toneMapped===!1||t.startsWith(`Mat_Glass_`)||e.transparent&&e.opacity<.5)}function $o(e,t){let n=e.clone();return n.name=`${e.name||`PropMat`}__${t}`,e.onBeforeCompile!==w.prototype.onBeforeCompile&&(n.onBeforeCompile=e.onBeforeCompile),e.customProgramCacheKey!==w.prototype.customProgramCacheKey&&(n.customProgramCacheKey=e.customProgramCacheKey),n}function es(t,n,r,i,a){let o=!1,s=null,c=null;r.root.updateWorldMatrix(!0,!0);let l=new Set(r.emissiveMeshes),u=new Map,d=new Map,p=new Set,m=[],h=[],g=new Map,_=[],v=(e,t)=>{if(p.has(e))return;p.add(e),u.set(e,t);let n=d.get(t);n||(n=[],d.set(t,n)),n.push(e)};for(let e of me){let t=e.nodeName,n=r.props[t],i=new Map,a=[],o=new Set;n&&n.traverse(e=>{if(!(e instanceof O)||(v(e,t),l.has(e)||e.name===`Terrace_Tub_Water`||e.name.startsWith(`Emissive_`)||e.parent&&e.parent.name.startsWith(`Emissive_`)))return;let n=e.material,r=e=>{if(!(e instanceof re)||Qo(e))return e;let n=i.get(e);if(n||(n=$o(e,t),i.set(e,n),m.push(n)),!o.has(n)){o.add(n);let e=n.emissive.clone(),t=n.emissiveIntensity,r=e.r+e.g+e.b>1e-5&&t>1e-5,i=e.clone().multiplyScalar(t);a.push({material:n,origEmissive:e,origEmissiveIntensity:t,hasOrigEmissive:r,origEmissiveScaled:i})}return n};if(Array.isArray(n)){let t=!1,i=n.map(e=>{let n=r(e);return n!==e&&(t=!0),n});t&&(h.push({mesh:e,material:n}),e.material=i)}else if(n){let t=r(n);t!==n&&(h.push({mesh:e,material:n}),e.material=t)}});let s={propName:t,entries:a,tint:Uo.has(t)?Ko:Go,weight:0,dirty:!1};g.set(t,s),_.push(s)}for(let e of r.emissives.hearth)v(e,`Prop_Fireplace`);for(let e of r.emissives.flames)v(e,`Prop_Fireplace`);for(let e of r.emissives.dimmerHalo)v(e,`Prop_Main_Dimmer`);let y=r.root.getObjectByName(`Dimmer_Backplate`);y&&y.traverse(e=>{e instanceof O&&v(e,`Prop_Main_Dimmer`)});let b=new Set,x=[],S=[],C=r.groups.Col_Walkable;C&&C.traverse(e=>{e instanceof O&&(x.push(e),(e.name===`Col_Floors_And_Ramps`||e.name.includes(`Floor`))&&b.add(e),(e.name===`Col_Walls`||e.name.includes(`Wall`))&&S.push(e))});let w=r.groups.Roof_Detachable,T=[];w&&w.traverse(e=>{e instanceof O&&T.push(e)});let D=new e(.1,.16,28),k=new ee({color:6809849,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1,side:2}),A=new O(D,k);A.name=`Floor_Tap_Ripple`,A.rotation.x=-Math.PI/2,A.visible=!1,A.castShadow=!1,A.receiveShadow=!1,A.renderOrder=12,A.frustumCulled=!1,(r.root.parent??r.root).add(A);let j=_o,M=!1,N=e=>{A.position.set(e.x,e.y+xo,e.z),A.scale.setScalar(vo),k.opacity=bo,A.visible=!0,j=0,M=!0},F=(e,t,n)=>{if(!M)return;if(t!==`interior`){M=!1,A.visible=!1,k.opacity=0;return}let r=n?_o*.5:_o;j+=e;let i=qo(j/r);if(i>=1){M=!1,A.visible=!1,k.opacity=0;return}let a=1-i,o=1-a*a*a,s=E.lerp(vo,yo,o);A.scale.setScalar(s),k.opacity=bo*(1-i)*(1-i*.35)},I=new Map,L=new V(...K.Prop_Front_Door.position),ne=new V(...K.Prop_Patio_Door.position);for(let e of me)if(e.nodeName===`Prop_Front_Door`)I.set(e.nodeName,[L]);else if(e.nodeName===`Prop_Patio_Door`)I.set(e.nodeName,[ne]);else if(e.nodeName===`Prop_Fireplace`)I.set(e.nodeName,[new V(G.chimney.hearthBaseBox.max[0]+.04,e.position[1],e.position[2])]);else if(e.nodeName===`Prop_Garden_Lights`){let t=G.gardenBollards.map(e=>new V(e.position[0],e.lampY,e.position[2]));I.set(e.nodeName,t.length>0?t:[new V(...e.position)])}else I.set(e.nodeName,[new V(...e.position)]);let z=r.props.Prop_Front_Door??null,B=r.props.Prop_Patio_Door??null,H=r.props.Prop_Main_Dimmer??null,ie=r.props.Prop_Atrium_Pendant??null,ae=r.props.Prop_String_Lights??null,U=r.propAnimNodes,{vinylPlatter:oe,pillBoxLid:se,weatherAnemometer:ce,blindSlats:le}=r.propAnimNodes,W=U.vinylTonearm??r.root.getObjectByName(`Prop_Vinyl_Tonearm`)??null,ue=U.clockHandHour??r.root.getObjectByName(`Clock_Hand_Hour`)??null,de=U.clockHandMinute??r.root.getObjectByName(`Clock_Hand_Minute`)??null,fe=U.clockHandSecond??r.root.getObjectByName(`Clock_Hand_Second`)??null,pe=[];if(ae){let e=[];ae.traverse(t=>{t.name.startsWith(`Emissive_String_Bulb_`)&&e.push(t)}),e.sort((e,t)=>e.name.localeCompare(t.name));for(let t=0;t<e.length;t+=1){let n=e[t];pe.push({node:n,baseRotX:n.rotation.x,baseRotZ:n.rotation.z,phase:t*.93+t%3*.45,freq:1.55+t%5*.14})}}let he=K.Prop_Front_Door,q=he.animation.pivot,ge=z?z.rotation.y:0,J=he.animation.range[0],_e=he.animation.range[1],Y=Math.hypot(he.position[0]-q[0],he.position[2]-q[2]),ve=K.Prop_Patio_Door,ye=B?B.position.x:ve.animation.pivot[0],be=ve.animation.range[0],xe=ve.animation.range[1],Se=ve.position[0],Ce=K.Prop_Main_Dimmer.animation.range[1],we=H?H.rotation.x:0,Te=K.Prop_Loft_Blinds.animation.range[1],Ee=K.Prop_Pill_Box.animation.range[0],De=K.Prop_Pill_Box.animation.range[1],Oe=se?se.rotation.x:0,ke=K.Prop_Vinyl_Player.animation.range[1],Ae=ie?ie.rotation.x:0,je=ie?ie.rotation.z:0,Me=i.getState(),Ne=lo(Me),Pe=Me.vinylPlaying||Me.audioEnabled,X=Me.frontDoorOpen?_e:J,Fe=Me.patioDoorOpen?xe:be,Ie=qo(Me.mainLightDimmer)*Ce,Le=Pe?Io:Fo,Re=Pe?Me.reducedMotion?1:ke:0,ze=Me.pillTakenToday||Me.portalModalProp===`Prop_Pill_Box`?De:Ee,Be=Ne.atriumPendantOn??!0,Ve=1,He=0,Ue=0,We=0,Z=0,Ge=()=>{i.getState().reducedMotion||(Ve=-Ve,Ue+=.044*Ve,Z-=.022*Ve)},Ke=-1,qe={hour:0,minute:0,second:0,subSecond:0},Je=()=>{let e=Date.now(),t=Math.floor(e/1e3);if(qe.subSecond=(e-t*1e3)/1e3,t!==Ke){Ke=t;let n=!1;if(Vo)try{let t=Vo.format(e).split(`:`);if(t.length===3){let e=Number.parseInt(t[0],10),r=Number.parseInt(t[1],10),i=Number.parseInt(t[2],10);Number.isFinite(e)&&Number.isFinite(r)&&Number.isFinite(i)&&(qe.hour=e%24,qe.minute=r%60,qe.second=i%60,n=!0)}}catch{n=!1}if(!n){let e=((t+28800)%86400+86400)%86400;qe.hour=Math.floor(e/3600),qe.minute=Math.floor(e%3600/60),qe.second=e%60}}return qe},Ye=(e,t)=>{if(!ue&&!de&&!fe)return;let n=Je(),r=n.second+n.subSecond,i;if(e)i=r;else if(t)i=n.second;else{let e=n.subSecond,t=e>=.22?1:1-Math.exp(-34*e)*(Math.cos(42*e)+.35*Math.sin(42*e));i=n.second+(t-1)}let a=Math.PI*2,o=i/60*a,s=(n.minute+r/60)/60*a,c=(n.hour%12+(n.minute+r/60)/60)/12*a;ue&&ue.rotation.set(-c,0,0),de&&de.rotation.set(-s,0,0),fe&&fe.rotation.set(-o,0,0)},Xe=qo(Me.loftBlindsOpen),Ze=le.map(e=>({node:e,baseY:e.position.y,openProgress:Xe}));(()=>{z&&(z.rotation.y=ge+X,L.set(q[0]+Y*Math.cos(X),he.position[1],q[2]-Y*Math.sin(X))),B&&(B.position.x=ye+Fe,ne.set(Se+Fe,ve.position[1],ve.position[2])),H&&(H.rotation.x=we+Ie),W&&(W.rotation.y=Le),se&&(se.rotation.x=Oe+ze);for(let e=0;e<Ze.length;e+=1){let t=Ze[e];t.node.rotation.x=E.lerp(Te,Po,t.openProgress),t.node.position.y=t.baseY*(1-No*t.openProgress)}Ye(Ne.clockSmoothSweep??!0,Me.reducedMotion)})();let Qe=new f,$e=new P,et=[],tt=[],nt=[],rt=new V,it=new V,at=new V,ot=new V,st=new R,ct=new V,lt=new V,ut=new V,dt=new V,ft=new V,pt=new V,mt=new V,ht={Prop_Atrium_Pendant:.08,Prop_String_Lights:.05,Prop_Weather_Station:.08,Prop_Wall_Clock:.06,Prop_Vinyl_Player:.06},gt=(e,t,n)=>{let r=e.geometry;r.boundingBox||r.computeBoundingBox(),r.boundingBox?(t.copy(r.boundingBox).applyMatrix4(e.matrixWorld),n>0&&t.expandByScalar(n)):t.makeEmpty()},_t=[],vt=new Map,yt=e=>{e.rootBox.makeEmpty();for(let t=0;t<e.entries.length;t+=1){let n=e.entries[t];n.mesh.updateWorldMatrix(!0,!1),gt(n.mesh,n.box,e.padMeters),n.box.isEmpty()||e.rootBox.union(n.box)}e.boxDirty=!1};r.root.updateMatrixWorld(!0);for(let[e,t]of d){if(t.length===0)continue;let n=ht[e]??0,r=Array(t.length),i=new te;for(let e=0;e<t.length;e+=1){let a=t[e],o=new te;gt(a,o,n),o.isEmpty()||i.union(o),r[e]={mesh:a,box:o}}let a={propName:e,rootBox:i,entries:r,padMeters:n,boxDirty:!1};_t.push(a),vt.set(e,a)}let bt=e=>{let t=vt.get(e);t&&(t.boxDirty=!0)},xt=0,St=0,Ct=0,wt=0,Tt=()=>{let e=n.getBoundingClientRect();xt=e.left,St=e.top,Ct=e.width,wt=e.height};Tt();let Et=null;typeof ResizeObserver<`u`&&(Et=new ResizeObserver(()=>{o||Tt()}),Et.observe(n)),typeof window<`u`&&window.addEventListener(`resize`,Tt,{passive:!0});let Dt=new Set,Ot=null,kt=0,At=0,jt=0,Mt=!1,Nt=0,Pt=!1,Ft=0,It=0,Lt=null,Rt=0,zt=0,Bt=!1,Vt=!1,Ht=`isometric`,Ut=null,Wt=X,Gt=Fe,Kt=0,qt=e=>{s!==e&&(s=e,n.style.cursor=e?`pointer`:``)},Jt=(e,t)=>(Ct<=0||wt<=0)&&(Tt(),Ct<=0||wt<=0)?!1:($e.set((e-xt)/Ct*2-1,-((t-St)/wt)*2+1),!0),Yt=(e,n,r,i)=>{if(_t.length===0||!Jt(e,n))return null;Qe.near=0,Qe.far=r,Qe.setFromCamera($e,t);let a=Number.isFinite(r)?r*r:1/0,o=Qe.ray;nt.length=0;for(let e=0;e<_t.length;e+=1){let t=_t[e];if(t.boxDirty&&yt(t),!o.intersectBox(t.rootBox,ct)||a<1/0&&ct.distanceToSquared(o.origin)>a)continue;let n=t.entries;if(n.length===1)nt.push(n[0].mesh);else for(let e=0;e<n.length;e+=1){let t=n[e];o.intersectBox(t.box,ct)&&(a<1/0&&ct.distanceToSquared(o.origin)>a||nt.push(t.mesh))}}if(nt.length===0)return null;et.length=0,Qe.intersectObjects(nt,!1,et);for(let e=0;e<et.length;e+=1){let t=et[e],n=u.get(t.object);if(n){if(i&&!Wo.has(n)&&S.length>0&&t.distance>.18){let e=n===`Prop_Fireplace`?.58:.12;if(t.distance>e+.06&&(Qe.near=.05,Qe.far=t.distance-e,tt.length=0,Qe.intersectObjects(S,!1,tt),tt.length>0))continue}return n}}return null},Xt=(e,n)=>{if(!Jt(e,n))return null;let r=x.length>0?x:null;if(!r||(Qe.near=.05,Qe.far=Do,Qe.setFromCamera($e,t),et.length=0,Qe.intersectObjects(r,!1,et),et.length===0))return null;let i=et[0];return!(i.object instanceof O)||b.size>0&&!b.has(i.object)||i.face&&(st.getNormalMatrix(i.object.matrixWorld),ot.copy(i.face.normal).applyMatrix3(st).normalize(),ot.y<Mo)?null:i.point.clone()},Zt=(e,t,n,r=.12)=>S.length===0||n<=r+.06?!1:(Qe.near=.05,Qe.far=Math.max(.06,n-r),Qe.set(e,t),tt.length=0,Qe.intersectObjects(S,!1,tt),tt.length>0),Qt=(e,t,n)=>!w||!w.visible||T.length===0||n<=.24?!1:(Qe.near=.05,Qe.far=Math.max(.06,n-.16),Qe.set(e,t),tt.length=0,Qe.intersectObjects(T,!1,tt),tt.length>0),$t=(e,n,r,i)=>{if(_t.length===0||(Ct<=0||wt<=0)&&(Tt(),Ct<=0||wt<=0))return null;t.updateMatrixWorld(),t.getWorldPosition(rt),t.getWorldDirection(it);let a=Number.isFinite(r)?r:ho,o=t.near,s=null,c=1/0;for(let r=0;r<_t.length;r+=1){let l=_t[r];if(l.boxDirty&&yt(l),l.rootBox.isEmpty())continue;let u=Wo.has(l.propName),d=l.propName===`Prop_Fireplace`?.58:.14,f=l.entries;for(let r=0;r<f.length;r+=1){let p=f[r],m=p.box;if(m.isEmpty()||!Zo(p.mesh))continue;m.getCenter(dt),m.getSize(ft);let h=ft.length()*.5;mt.subVectors(dt,rt);let g=mt.length();if(g-h>a||mt.dot(it)+h<o)continue;let _=m.min.x,v=m.min.y,y=m.min.z,b=m.max.x,x=m.max.y,S=m.max.z,C=1/0,w=1/0,T=-1/0,E=1/0,ee=-1/0,D=0;for(let r=0;r<=8;r+=1){if(r===0)pt.copy(dt);else{let e=r-1;pt.set(e&1?b:_,e&2?x:v,e&4?S:y)}if((pt.x-rt.x)*it.x+(pt.y-rt.y)*it.y+(pt.z-rt.z)*it.z<o||(pt.project(t),pt.z<-1||pt.z>1))continue;let i=xt+(pt.x*.5+.5)*Ct,a=St+(-pt.y*.5+.5)*wt,s=i-e,c=a-n,l=s*s+c*c;l<C&&(C=l),r>0&&(D+=1,i<w&&(w=i),i>T&&(T=i),a<E&&(E=a),a>ee&&(ee=a))}let O=Math.max(ft.x,ft.y,ft.z);if(D===8&&O<=go&&T-w<Ct*.65&&ee-E<wt*.65){let t=e<w?w:e>T?T:e,r=n<E?E:n>ee?ee:n,i=t-e,a=r-n,o=i*i+a*a;o<C&&(C=o)}if(C>900)continue;let k=Math.sqrt(C),A=Math.max(0,g-h*.5)+k/mo*.45;A>=c||!u&&g>.18&&(mt.divideScalar(g),Zt(rt,mt,g,d)||i&&Qt(rt,mt,g))||(c=A,s=l.propName)}}return s},en=e=>{a?.onInspectProp&&(zt=performance.now(),uo(i,e),a.onPlaySfx?.(`click`),a.onInspectProp(e))},tn=e=>{if(!o){if(Ho.has(e))uo(i,e),i.setState({portalModalProp:e,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onOpenPortal?.(e),a?.onFocusProp?.(e);else switch(e){case`Prop_Front_Door`:i.toggleProp(e),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(e);return;case`Prop_Patio_Door`:i.toggleProp(e),a?.onPlaySfx?.(`glass_slide`),a?.onFocusProp?.(e);return;case`Prop_Fireplace`:{i.toggleProp(e);let t=lo(i.getState()),n=t.hearthStage===void 0?t.fireplaceOn?2:0:t.hearthStage;a?.onPlaySfx?.(n>0?`hearth_ignite`:`hearth_damp`),a?.onFocusProp?.(e);return}case`Prop_Vinyl_Player`:{i.toggleProp(e);let t=i.getState().audioEnabled;a?.onToggleAudio?.(t),a?.onPlaySfx?.(`vinyl_drop`),a?.onFocusProp?.(e);return}case`Prop_Espresso_Bar`:i.toggleProp(e),a?.onPlaySfx?.(`espresso_brew`),a?.onFocusProp?.(e);return;case`Prop_Terrace_Tub`:i.toggleProp(e),a?.onPlaySfx?.(`water_ripple`),a?.onFocusProp?.(e);return;case`Prop_Wellness_Mirror`:i.toggleProp(e),a?.onPlaySfx?.(`mirror_touch`),a?.onFocusProp?.(e);return;case`Prop_Loft_Blinds`:i.toggleProp(e),a?.onPlaySfx?.(`blinds`),a?.onFocusProp?.(e);return;case`Prop_Wall_Clock`:i.toggleProp(e),a?.onPlaySfx?.(`chime`),a?.onFocusProp?.(e);return;case`Prop_Atrium_Pendant`:{i.toggleProp(e);let t=lo(i.getState()).atriumPendantOn;t!==void 0&&(Be=t),Ge(),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return}case`Prop_String_Lights`:case`Prop_Main_Dimmer`:case`Prop_Desk_Lamp`:case`Prop_Bedside_Lamp`:case`Prop_Garden_Lights`:i.toggleProp(e),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Weather_Station`:uo(i,e),i.setState({openCardAreaId:`deck`,focusedProp:e}),a?.onPlaySfx?.(`click`),a?.onFocusProp?.(e);return;case`Prop_Study_PC`:case`Prop_Pill_Box`:case`Prop_Dumbbells`:return;default:return e}}},nn=(e,t)=>!!(Dt.size>0||Ot!==null||e.portalModalProp!==null||t.cinemaTourActive||typeof document<`u`&&document.body.classList.contains(`is-dragging`)),rn=e=>{o||e.target!==n||(e.pointerType!==`mouse`||e.button===0)&&(Pt=!1,Dt.add(e.pointerId),Dt.size>1?(Mt=!0,Ot=null,qt(null)):(Ot=e.pointerId,kt=e.clientX,At=e.clientY,jt=0,Mt=!1))},an=e=>{if(o)return;if(Ot!==null&&e.pointerId===Ot){let t=Math.hypot(e.clientX-kt,e.clientY-At);t>jt&&(jt=t);let n=e.pointerType===`touch`?po:fo;jt>=n&&(Pt=!1,qt(null));return}if(e.target!==n){Pt=!1,qt(null);return}if(e.pointerType===`touch`||Dt.size>0||e.buttons&31||typeof document<`u`&&document.body.classList.contains(`is-dragging`)){Pt=!1,(Dt.size>0||e.buttons&31)&&qt(null);return}let t=i.getState(),r=lo(t);t.portalModalProp!==null||r.cinemaTourActive?(Pt=!1,qt(null)):(Ft=e.clientX,It=e.clientY,Pt=!0)},on=e=>{if(o)return;let t=Dt.delete(e.pointerId),r=Ot!==null&&e.pointerId===Ot;if(!t&&!r)return;let s=Mt,c=r?Math.max(jt,Math.hypot(e.clientX-kt,e.clientY-At)):1/0;r&&(Ot=null),Dt.size===0&&(Mt=!1);let l=e.pointerType===`touch`?po:fo;if(!r||s||e.target!==n||c>=l)return;let u=i.getState();if(u.portalModalProp!==null)return;let d=lo(u).inspectingProp??null,f=u.viewMode===`interior`,p=f&&d===null?Eo:1/0,m=Yt(e.clientX,e.clientY,p,f&&d===null);if(!m&&(e.pointerType===`touch`||Xo())&&(m=$t(e.clientX,e.clientY,p,u.viewMode===`isometric`&&d===null)),m){let t=performance.now();if(e.shiftKey&&a?.onInspectProp||a?.onInspectProp&&Lt===m&&t-Rt<=So){Lt=null,Rt=0,en(m);return}if(Lt=m,Rt=t,m===`Prop_Front_Door`&&d!==`Prop_Front_Door`&&(u.viewMode===`isometric`||u.viewMode===`cutaway`)){uo(i,`Prop_Front_Door`),u.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`);return}tn(m)}else if(Lt=null,Rt=0,u.viewMode===`interior`&&d===null&&a?.onTapFloor){let t=Xt(e.clientX,e.clientY);t&&(N(t),a.onTapFloor(t))}},sn=e=>{if(o||e.target!==n||!a?.onInspectProp||performance.now()-zt<400)return;let t=i.getState();if(t.portalModalProp!==null)return;let r=lo(t).inspectingProp??null,s=t.viewMode===`interior`,c=s&&r===null?Eo:1/0,l=Yt(e.clientX,e.clientY,c,s&&r===null);l&&(e.preventDefault(),en(l))},cn=e=>{let t=Dt.delete(e.pointerId),n=Ot===e.pointerId;(t||n)&&(Pt=!1,n&&(Ot=null),Dt.size===0&&(Mt=!1),qt(null))},ln=()=>{Pt=!1,qt(null)},un=()=>{Pt=!1,Dt.clear(),Ot=null,Mt=!1,qt(null)},dn=e=>{if(o||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.code!==`KeyE`&&e.key!==`e`&&e.key!==`E`||Yo(e.target)||Yo(document.activeElement))return;let t=i.getState();if(t.portalModalProp!==null)return;let n=lo(t),r=n.inspectingProp??null;t.viewMode===`interior`&&r===null?fn(t.viewMode,r,!0):t.viewMode!==`interior`&&r===null&&Pt&&!nn(t,n)&&(Pt=!1,Nt=performance.now(),qt(Yt(Ft,It,1/0,!1)));let l=r??(t.viewMode===`interior`?c:s);l&&(e.preventDefault(),l===`Prop_Front_Door`&&r!==`Prop_Front_Door`&&(t.viewMode===`isometric`||t.viewMode===`cutaway`)?(uo(i,`Prop_Front_Door`),t.frontDoorOpen?i.setState({focusedProp:`Prop_Front_Door`}):i.toggleProp(`Prop_Front_Door`),a?.onPlaySfx?.(`wood_door`),a?.onFocusProp?.(`Prop_Front_Door`),a?.onEnterArea?.(`living`)):tn(l))};n.addEventListener(`pointerdown`,rn),n.addEventListener(`pointermove`,an),window.addEventListener(`pointerup`,on),n.addEventListener(`dblclick`,sn),window.addEventListener(`pointercancel`,cn),n.addEventListener(`pointerleave`,ln),window.addEventListener(`blur`,un),window.addEventListener(`keydown`,dn);let fn=(e,n,r=!1)=>{if(e!==`interior`||n!==null){Vt=!1,Ht=e,Ut=n,Kt=0,c!==null&&(c=null),i.getState().nearbyProp!==null&&i.setState({nearbyProp:null});return}let a=i.getState().playerPos;rt.set(a[0],a[1],a[2]),t.getWorldDirection(it);let o=!Vt||Ht!==e||Ut!==n||Wt!==X||Gt!==Fe,s=Vt?rt.distanceToSquared(lt):1/0,l=Vt?it.distanceToSquared(ut):1/0;if(!r&&!o){if(s<1e-6&&l<1e-6)return;let e=performance.now();if(s<To&&l<To&&e-Kt<wo)return}Kt=performance.now(),Vt=!0,Ht=e,Ut=n,Wt=X,Gt=Fe,lt.copy(rt),ut.copy(it);let u=null,d=1/0;for(let e=0;e<me.length;e+=1){let t=me[e],n=I.get(t.nodeName);if(!n||n.length===0)continue;let r=Math.max(t.interactionRadius,Oo),i=r*r,a=Wo.has(t.nodeName);for(let e=0;e<n.length;e+=1){let r=n[e];if(Math.abs(r.y-rt.y)>ko)continue;let o=rt.distanceToSquared(r);if(o>i)continue;let s=Math.sqrt(o),c=1;if(s>1e-4&&(at.subVectors(r,rt).divideScalar(s),c=it.dot(at),c<Ao))continue;let l=s-Math.max(0,c)*jo;l>=d||!a&&s>.25&&Zt(rt,at,s)||(d=l,u=t.nodeName)}}c=u,i.getState().nearbyProp!==u&&i.setState({nearbyProp:u})},pn=(e,t,n)=>{if(!Bt&&s===null&&c===null)return;let r=n?.24:Math.sin(t*4.5)*.14+.22,i=!1;for(let t=0;t<_.length;t+=1){let a=_[t];if(a.entries.length===0)continue;let o=+(a.propName===s||a.propName===c);if(a.weight!==0||o!==0||a.dirty){if(a.weight=Jo(a.weight,o,12,e,n),a.weight<=.002&&o===0){a.weight=0,a.dirty=!1;for(let e=0;e<a.entries.length;e+=1){let t=a.entries[e];t.material.emissive.copy(t.origEmissive),t.material.emissiveIntensity=t.origEmissiveIntensity}}else{a.dirty=!0,i=!0;let e=r*a.weight;for(let t=0;t<a.entries.length;t+=1){let n=a.entries[t];n.hasOrigEmissive?(n.material.emissive.setRGB(n.origEmissiveScaled.r+a.tint.r*e,n.origEmissiveScaled.g+a.tint.g*e,n.origEmissiveScaled.b+a.tint.b*e),n.material.emissiveIntensity=1):(n.material.emissive.copy(a.tint),n.material.emissiveIntensity=e)}}}}Bt=i},mn=(e,t)=>{let n=i.getState(),r=lo(n),a=n.reducedMotion,o=i.getSeasonWeights(),s=n.frontDoorOpen?_e:J;X!==s&&(X=Jo(X,s,6.2,e,a),z&&(z.rotation.y=ge+X,L.set(q[0]+Y*Math.cos(X),he.position[1],q[2]-Y*Math.sin(X)),bt(`Prop_Front_Door`)));let c=n.patioDoorOpen?xe:be;Fe!==c&&(Fe=Jo(Fe,c,5.8,e,a),B&&(B.position.x=ye+Fe,ne.set(Se+Fe,ve.position[1],ve.position[2]),bt(`Prop_Patio_Door`)));let l=qo(n.mainLightDimmer)*Ce;Ie!==l&&(Ie=Jo(Ie,l,11,e,a),H&&(H.rotation.x=we+Ie,bt(`Prop_Main_Dimmer`)));let u=qo(n.loftBlindsOpen),d=Ze.length,f=!1;for(let t=0;t<d;t+=1){let n=Ze[t];if(n.openProgress===u)continue;f=!0;let r=6.4-(d>1?t/(d-1):0)*2.2;n.openProgress=Jo(n.openProgress,u,r,e,a),n.node.rotation.x=E.lerp(Te,Po,n.openProgress),n.node.position.y=n.baseY*(1-No*n.openProgress)}f&&bt(`Prop_Loft_Blinds`),n.vinylPlaying||n.audioEnabled?(Le!==Io&&(Le=Jo(Le,Io,5.4,e,a),W&&(W.rotation.y=Le,bt(`Prop_Vinyl_Player`))),Re=Jo(Re,W===null||Le<Lo?a?1:ke:0,3.8,e,a)):(Re>0&&(Re=Jo(Re,0,5.2,e,a),Re<.015&&(Re=0)),(oe===null||Re<=Ro)&&Le!==Fo&&(Le=Jo(Le,Fo,5,e,a),W&&(W.rotation.y=Le,bt(`Prop_Vinyl_Player`)))),oe&&Re>1e-4&&(oe.rotation.y=(oe.rotation.y-Re*e)%(Math.PI*2));let p=n.pillTakenToday||n.portalModalProp===`Prop_Pill_Box`?De:Ee;if(ze!==p&&(ze=Jo(ze,p,8.5,e,a),se&&(se.rotation.x=Oe+ze,bt(`Prop_Pill_Box`))),ce){let n=2.15*o.spring+1.35*o.summer+3.35*o.autumn+4.65*o.winter,r=a?1:1+.22*Math.sin(t*.73)+.14*Math.sin(t*1.91+.8),i=a?.35:1,s=n*r*i;ce.rotation.y=(ce.rotation.y+s*e)%(Math.PI*2)}if(Ye(r.clockSmoothSweep??!0,a),ie){let n=r.atriumPendantOn;if(n!==void 0&&n!==Be&&(Be=n,Ge()),a)He=0,Ue=0,We=0,Z=0,ie.rotation.z=je,ie.rotation.x=Ae;else{if(Math.abs(He)>1e-5||Math.abs(Ue)>1e-5||Math.abs(We)>1e-5||Math.abs(Z)>1e-5){let t=-11*He-Bo*Ue,n=-11*We-Bo*Z;Ue+=t*e,Z+=n*e,He=Math.max(-.022,Math.min(zo,He+Ue*e)),We=Math.max(-.022,Math.min(zo,We+Z*e)),Math.abs(He)<1e-5&&Math.abs(Ue)<1e-5&&(He=0,Ue=0),Math.abs(We)<1e-5&&Math.abs(Z)<1e-5&&(We=0,Z=0)}let n=.0065*Math.sin(t*.78)+.0025*Math.sin(t*1.43+1.1),r=.0045*Math.sin(t*.61+2)+.002*Math.sin(t*1.17+.4);ie.rotation.z=je+n+He,ie.rotation.x=Ae+r+We}}let m=pe.length;if(m>0){if(a)for(let e=0;e<m;e+=1){let t=pe[e];t.node.rotation.x=t.baseRotX,t.node.rotation.z=t.baseRotZ}else{let e=.78*o.spring+.55*o.summer+1*o.autumn+1.25*o.winter;for(let n=0;n<m;n+=1){let r=pe[n],i=.72+.28*Math.sin(t*.65+r.phase*.4),a=.036*e*i;r.node.rotation.z=r.baseRotZ+Math.sin(t*r.freq+r.phase)*a,r.node.rotation.x=r.baseRotX+Math.cos(t*(r.freq*.81)+r.phase*1.3)*(a*.65)}}}};return{update:(e,t)=>{if(o)return;let n=Number.isFinite(e)?Math.min(.1,Math.max(0,e)):0,r=Number.isFinite(t)?t:0,a=i.getState(),c=lo(a);if(mn(n,r),nn(a,c))Pt=!1,s!==null&&qt(null);else if(Pt){let e=performance.now();if(e-Nt>=Co){Pt=!1,Nt=e;let t=c.inspectingProp??null,n=a.viewMode===`interior`,r=Yt(Ft,It,n&&t===null?Eo:1/0,n&&t===null);qt(r)}}fn(a.viewMode,c.inspectingProp??null),pn(n,r,a.reducedMotion),F(n,a.viewMode,a.reducedMotion)},triggerProp:tn,getHoveredProp:()=>s,getNearbyProp:()=>c,dispose:()=>{if(!o){o=!0,n.removeEventListener(`pointerdown`,rn),n.removeEventListener(`pointermove`,an),window.removeEventListener(`pointerup`,on),n.removeEventListener(`dblclick`,sn),window.removeEventListener(`pointercancel`,cn),n.removeEventListener(`pointerleave`,ln),window.removeEventListener(`blur`,un),window.removeEventListener(`keydown`,dn),typeof window<`u`&&window.removeEventListener(`resize`,Tt),Et?.disconnect(),Et=null,M=!1,A.visible=!1,A.parent?.remove(A),D.dispose(),k.dispose(),n.style.cursor=``,s=null,c=null;for(let e=0;e<h.length;e+=1){let t=h[e];t.mesh.material=t.material}h.length=0;for(let e=0;e<m.length;e+=1)m[e].dispose();m.length=0}}}}var ts=`http://www.w3.org/2000/svg`,ns=768,rs=16,is=78,as=332,os=340,ss=13,cs=.35,ls=.25;function us(e,t,n=1e-5){let r=e.elements,i=t.elements;for(let e=0;e<16;e+=1)if(Math.abs(r[e]-i[e])>n)return!1;return!0}function ds(e,t,n){return!Number.isFinite(e)||n<t?t:Math.min(n,Math.max(t,e))}function fs(e){return Math.round(e*2)*.5}function ps(e,t){let n=Math.max(1,Math.min(2,Math.round(t)));return Math.round(e*n)/n}function ms(e){return(Math.round(e*10)/10).toString()}function hs(e,t,n){if(n){let r=`area.${e.id}`,i=n(r,t);if(i&&i!==r)return i}return t===`zh`?e.labelZh:e.labelEn}function gs(e,t,n){let r=t.areas[e.id],i=hs(e,t.lang,n),a=`${r.tempC.toFixed(1)}°C`,o=`${Math.round(r.humidityPct)}%`;return t.lang===`zh`?`${i}（${e.labelEn}），溫度 ${a}，濕度 ${o}`:`${i}, ${a}, ${o} humidity`}function _s(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hotspots-root`):null,a=typeof document<`u`?document.getElementById(`tethers-svg`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=new V,c=new Map,l=[],u=[];if(i&&typeof document<`u`){let n=document.createDocumentFragment(),a=e.getState();for(let e of he){let i=document.createElement(`button`);i.type=`button`,i.className=`hotspot-pin is-hidden`,i.dataset.areaId=e.id,i.setAttribute(`aria-expanded`,`false`),i.setAttribute(`aria-controls`,`telemetry-card-${e.id}`),i.setAttribute(`aria-label`,gs(e,a,r));let o=document.createElement(`span`);o.className=`hotspot-pin__halo`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`hotspot-pin__dot`,s.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hotspot-pin__label`,d.setAttribute(`aria-hidden`,`true`),d.textContent=hs(e,a.lang,r),i.append(o,s,d),n.appendChild(i);let f=()=>{t(e.id)};i.addEventListener(`click`,f),u.push({el:i,fn:f});let p={area:e,button:i,labelEl:d,screenX:0,screenY:0,visible:!1,hasProjected:!1,lastAppliedX:NaN,lastAppliedY:NaN,lastHidden:!0,lastOccluded:!1,lastActive:!1};c.set(e.id,p),l.push(p)}i.appendChild(n)}let d=null,f=null,p=null,m=null,h=null;a&&typeof document<`u`&&(d=document.createElementNS(ts,`g`),d.setAttribute(`data-role`,`active-tether`),d.style.display=`none`,f=document.createElementNS(ts,`path`),f.setAttribute(`class`,`tether-line tether-line--active`),h=document.createElementNS(ts,`circle`),h.setAttribute(`class`,`tether-anchor-dot`),h.setAttribute(`r`,`2.2`),p=document.createElementNS(ts,`circle`),p.setAttribute(`class`,`tether-card-ring`),p.setAttribute(`r`,`6.2`),p.setAttribute(`fill`,`#0a0b0f`),p.setAttribute(`stroke`,`rgba(255,255,255,0.26)`),p.setAttribute(`stroke-width`,`1.2`),m=document.createElementNS(ts,`circle`),m.setAttribute(`class`,`tether-card-core`),m.setAttribute(`r`,`2.2`),m.setAttribute(`fill`,`#ffffff`),d.append(f,h,p,m),a.appendChild(d));let g=typeof window<`u`?window.innerWidth:1280,_=typeof window<`u`?window.innerHeight:800,v=``,y=``,b=NaN,x=NaN,S=NaN,C=NaN,w=``,T=``,E=``,ee=``,D=!1,O=!1,k=new I,A=new I,j=!1,M=0,N=0,P=null,F=null,te=!0,L=null,R=null,ne=as,z=os,B=null,H=null,re=!1,ie=NaN,ae=NaN,U=!1,oe=!1,se=!1,ce={topSafeY:72,bottomSafeY:_-70,minimapLeft:g-180,minimapTop:_-180,minimapActive:!1},le=()=>{re=!0,te=!0},W=()=>{re=!1,te=!0},ue=e=>{e&&(e.removeEventListener(`pointerenter`,le),e.removeEventListener(`pointerleave`,W))},de=()=>{if(typeof document>`u`)return;O=!0;let e=56,t=_-rs,n=document.getElementById(`hud-top`);if(n){let t=n.getBoundingClientRect();t.height>0&&(e=Math.max(e,t.bottom))}let r=document.getElementById(`hud-controls`);if(r){let n=(r.querySelector(`.hud-season-bar`)??r).getBoundingClientRect();n.height>4&&(n.bottom<_*.45?e=Math.max(e,n.bottom):n.top>_*.55&&(t=Math.min(t,Math.floor(n.top-14))))}ce.topSafeY=Math.ceil(e+14),ce.bottomSafeY=Math.max(ce.topSafeY+120,t);let i=document.getElementById(`minimap-root`);if(i){let e=(i.querySelector(`.minimap-box`)??i).getBoundingClientRect();e.width>12&&e.height>12?(ce.minimapLeft=e.left-14,ce.minimapTop=e.top-14,ce.minimapActive=!0):ce.minimapActive=!1}else ce.minimapActive=!1},fe=()=>{if(!L||!L.isConnected)return;let e=L.offsetWidth,t=L.offsetHeight;e>40&&(ne=e),t>40&&(z=t);let n=L.querySelector(`.telemetry-row--temp`);if(n&&n.offsetHeight>10){let e;if(n.offsetParent===L)e=n.offsetTop+n.offsetHeight;else{let t=L.getBoundingClientRect();e=n.getBoundingClientRect().bottom-t.top}B=e>28&&e<z-28?e:null}else B=null},pe=null;if(typeof ResizeObserver<`u`&&typeof document<`u`){pe=new ResizeObserver(t=>{if(se)return;let n=!1,r=!1;for(let e of t)if(e.target===L){let t=e.borderBoxSize?.[0],n=t?t.inlineSize:L.offsetWidth,i=t?t.blockSize:L.offsetHeight;n>40&&(ne=Math.ceil(n)),i>40&&(z=Math.ceil(i)),fe(),r=!0}else n=!0;n&&de(),(n||r)&&(te=!0,q(e.getState(),g,_))});for(let e of[`hud-top`,`hud-controls`,`minimap-root`]){let t=document.getElementById(e);t&&pe.observe(t)}}let G=e=>{if(!o||!e)return L&&=(ue(L),pe?.unobserve(L),null),R=null,H=null,re=!1,U=!1,ie=NaN,ae=NaN,null;if(L&&L.isConnected&&R===e)return L;let t=o.querySelector(`.telemetry-card`);return(t!==L||R!==e)&&(L&&(ue(L),pe?.unobserve(L)),L=t,R!==e&&(R=e,H=null,re=!1,U=!1,ie=NaN,ae=NaN),oe=!1,L&&(L.addEventListener(`pointerenter`,le),L.addEventListener(`pointerleave`,W),pe?.observe(L),O||de(),fe())),L},me=()=>{d&&D&&(d.style.display=`none`,D=!1)},K=()=>{d&&!D&&(d.style.display=``,D=!0)},q=(e,t,n)=>{let r=e.openCardAreaId,i=G(r);if(!r||!i){r&&!i&&(te=!0),me();return}if(t<ns){me(),oe||(i.style.left=``,i.style.top=``,oe=!0,U=!1,ie=NaN,ae=NaN);return}oe=!1;let o=ne,s=z,l=ds(ce.topSafeY,64,Math.max(64,n-s-rs)),u=ds(ce.bottomSafeY,l+120,n-rs),d=Math.max(rs,t-rs-o),g=Math.max(l,u-s),_=c.get(r);if(!(_&&_.visible&&e.viewMode!==`interior`)||!_){me();let e=fs(ds(24,rs,d)),t=fs(ds(l+8,l,g));(e!==ie||t!==ae)&&(i.style.left=`${e}px`,i.style.top=`${t}px`,ie=e,ae=t,U=!0);return}let D=_.screenX,O=_.screenY,k=ie,A=ae;if(!(re&&U)){let e=D+is,n=D-is-o,r=e+o<=t-rs,a=n>=rs,c;c=H===`left`&&a&&D-(n+o)>=20?`left`:H===`right`&&r&&e-D>=20?`right`:D<t*.46?a?`left`:r?`right`:`left`:r?`right`:a?`left`:`right`,H=c;let u=c===`right`?e:n,f=O-s*.44;if(u=ds(u,rs,d),f=ds(f,l,g),ce.minimapActive&&u+o>ce.minimapLeft&&f+s>ce.minimapTop){let e=ce.minimapTop-s;e>=l?f=e:a?(H=`left`,u=ds(n,rs,d)):u=ds(ce.minimapLeft-o,rs,d)}u=fs(ds(u,rs,d)),f=fs(ds(f,l,g)),(!U||Math.abs(u-ie)>=.5||Math.abs(f-ae)>=.5)&&(k=u,A=f,i.style.left=`${k}px`,i.style.top=`${A}px`,ie=k,ae=A,U=!0)}if(!a||!f||!p||!m||!h)return;let j=`0 0 ${Math.round(t)} ${Math.round(n)}`;j!==v&&(a.setAttribute(`viewBox`,j),v=j);let M,N,P=!0,F=B??s*.44;if(D<=k?(M=k,N=ds(A+F,A+28,A+s-28)):D>=k+o?(M=k+o,N=ds(A+F,A+28,A+s-28)):(P=!1,M=ds(D,k+28,k+o-28),N=O<A+s*.5?A:A+s),P&&Math.abs(N-O)<18){let e=N+22,t=N-22;e<=A+s-28?N=e:t>=A+28&&(N=t)}else if(!P&&Math.abs(M-D)<18){let e=M+22,t=M-22;e<=k+o-28?M=e:t>=k+28&&(M=t)}let I=M-D,L=N-O,R=Math.hypot(I,L);if(R<14){me();return}let V=D+I/R*ss,se=O+L/R*ss;if(y!==``&&Math.abs(V-b)<ls&&Math.abs(se-x)<ls&&Math.abs(M-S)<ls&&Math.abs(N-C)<ls){K();return}let le,W,ue,de;if(P){let e=Math.min(Math.abs(M-V)*.52,92),t=M>=V?1:-1;le=V+t*e,W=se,ue=M-t*e,de=N}else{let e=Math.min(Math.abs(N-se)*.52,72),t=N>=se?1:-1;le=V,W=se+t*e,ue=M,de=N-t*e}let fe=ms(V),pe=ms(se),he=ms(M),q=ms(N),ge=`M ${fe} ${pe} C ${ms(le)} ${ms(W)}, ${ms(ue)} ${ms(de)}, ${he} ${q}`;b=V,x=se,S=M,C=N,ge!==y&&(f.setAttribute(`d`,ge),y=ge,fe!==w&&(h.setAttribute(`cx`,fe),w=fe),pe!==T&&(h.setAttribute(`cy`,pe),T=pe),he!==E&&(p.setAttribute(`cx`,he),m.setAttribute(`cx`,he),E=he),q!==ee&&(p.setAttribute(`cy`,q),m.setAttribute(`cy`,q),ee=q)),K()},ge=null,J=null,_e=t=>{let n=t.lang!==ge,i=t.openCardAreaId!==J,a=t.viewMode===`interior`;for(let e of c.values()){let o=t.openCardAreaId===e.area.id;o!==e.lastActive&&(e.button.classList.toggle(`is-active`,o),e.button.setAttribute(`aria-expanded`,o?`true`:`false`),e.lastActive=o),n&&(e.labelEl.textContent=hs(e.area,t.lang,r)),(n||i)&&e.button.setAttribute(`aria-label`,gs(e.area,t,r)),a&&!e.lastHidden&&(e.visible=!1,e.button.classList.add(`is-hidden`),e.button.tabIndex=-1,e.button.setAttribute(`aria-hidden`,`true`),e.lastHidden=!0)}ge=t.lang,J=t.openCardAreaId,(i||a)&&(te=!0,queueMicrotask(()=>{se||q(e.getState(),g,_)}))},Y=()=>{typeof window>`u`||se||(g=window.innerWidth,_=window.innerHeight,te=!0,de(),fe(),q(e.getState(),g,_))};typeof window<`u`&&(window.addEventListener(`resize`,Y,{passive:!0}),de());let ve=e.subscribe(_e);return _e(e.getState()),{update:(t,n,r)=>{if(se||n<=0||r<=0)return;let i=e.getState();if(j&&!te&&n===M&&r===N&&i.viewMode===P&&i.openCardAreaId===F&&us(t.matrixWorldInverse,k)&&us(t.projectionMatrix,A))return;(n!==g||r!==_)&&(g=n,_=r,de()),k.copy(t.matrixWorldInverse),A.copy(t.projectionMatrix),j=!0,M=n,N=r,P=i.viewMode,F=i.openCardAreaId,te=!1;let a=i.viewMode===`interior`,o=i.viewMode===`cutaway`,c=typeof window<`u`&&window.devicePixelRatio||1;for(let e=0;e<l.length;e+=1){let u=l[e];if(a){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let d=o?u.area.cutawayAnchor:u.area.hotspotAnchor;if(s.set(d[0],d[1],d[2]).project(t),s.z>1||s.z<-1){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let f=(s.x*.5+.5)*n,p=(-s.y*.5+.5)*r;if(!(f>=-44&&f<=n+44&&p>=-44&&p<=r+44)){u.visible=!1,u.lastHidden||=(u.button.classList.add(`is-hidden`),u.button.tabIndex=-1,u.button.setAttribute(`aria-hidden`,`true`),!0);continue}let m,h;if(!u.hasProjected)m=fs(f),h=fs(p);else{let e=Math.hypot(f-u.lastAppliedX,p-u.lastAppliedY);e<cs?(m=u.lastAppliedX,h=u.lastAppliedY):e<2.5?(m=ps(f,c),h=ps(p,c)):(m=fs(f),h=fs(p))}let g=!Number.isFinite(u.lastAppliedX)||Math.abs(m-u.lastAppliedX)>=ls||Math.abs(h-u.lastAppliedY)>=ls;g||(m=u.lastAppliedX,h=u.lastAppliedY),u.screenX=m,u.screenY=h,u.visible=!0,u.hasProjected=!0,g&&(u.button.style.transform=`translate3d(${m}px, ${h}px, 0)`,u.lastAppliedX=m,u.lastAppliedY=h),u.lastHidden&&=(u.button.classList.remove(`is-hidden`),u.button.tabIndex=0,u.button.setAttribute(`aria-hidden`,`false`),!1);let _=i.openCardAreaId!==u.area.id&&h<ce.topSafeY-18;_!==u.lastOccluded&&(u.button.classList.toggle(`is-occluded`,_),u.lastOccluded=_)}q(i,n,r)},getAnchorScreenPos:e=>{let t=c.get(e);return t?{x:t.screenX,y:t.screenY,visible:t.visible}:null},dispose:()=>{if(!se){se=!0,ve(),typeof window<`u`&&window.removeEventListener(`resize`,Y),pe?.disconnect(),pe=null,ue(L),L=null;for(let{el:e,fn:t}of u)e.removeEventListener(`click`,t),e.remove();u.length=0,l.length=0,c.clear(),d&&(d.remove(),d=null,f=null,p=null,m=null,h=null)}}}}var vs={"app.title":{zh:`Nordic Cabin · /home`,en:`Nordic Cabin · /home`},"app.subtitle":{zh:`四季互動北歐木屋`,en:`4-Season Interactive Sanctuary`},"preloader.ariaLabel":{zh:`正在載入 3D 北歐木屋場景`,en:`Loading 3D cabin diorama`},"preloader.preparing":{zh:`正在準備四季北歐木屋…`,en:`Preparing 4-season Nordic cabin…`},"preloader.loadingModel":{zh:`正在載入 3D 木屋模型與光影貼圖…`,en:`Loading 3D cabin & lightmaps…`},"preloader.compilingShaders":{zh:`正在編譯四季材質與著色器…`,en:`Compiling seasonal shaders…`},"preloader.ready":{zh:`已就緒，正在進入木屋空間…`,en:`Ready — entering cabin sanctuary…`},"fallback.webglUnavailable":{zh:`此裝置暫時無法啟用 3D WebGL 畫面。請使用上方「快速連結」打開 ChillPark、1TakePass、Workout 或 PillsReminder。`,en:`3D WebGL view is unavailable on this device. Use Quick Links above to open ChillPark, 1TakePass, Workout, or PillsReminder.`},"fallback.webglContextLost":{zh:`3D 圖像環境暫時中斷，正在嘗試自動恢復；你亦可直接使用上方快速連結瀏覽各應用。`,en:`3D graphics context was paused by the browser. Attempting recovery, or use Quick Links above.`},"fallback.webglRestored":{zh:`3D 畫面已恢復正常`,en:`3D graphics context restored`},"skipLinks.ariaLabel":{zh:`快速連結與跳至 3D 導覽`,en:`Quick Links and Skip 3D`},"skipLinks.title":{zh:`快速連結`,en:`Quick Links`},"skipLinks.skipTo3d":{zh:`跳至 3D 木屋`,en:`Skip to 3D Cabin`},"skipLinks.chillpark":{zh:`ChillPark`,en:`ChillPark`},"skipLinks.onetake":{zh:`1TakePass`,en:`1TakePass`},"skipLinks.workout":{zh:`Workout`,en:`Workout`},"skipLinks.pillsreminder":{zh:`PillsReminder`,en:`PillsReminder`},"skipLinks.support":{zh:`支援`,en:`Support`},"hud.canvasAria":{zh:`互動四季現代北歐木屋 3D 場景`,en:`Interactive 4-Season Modern Nordic Cabin`},"hud.viewMode.isometric":{zh:`微縮全景`,en:`Diorama`},"hud.viewMode.cutaway":{zh:`屋頂剖面`,en:`Cutaway`},"hud.viewMode.interior":{zh:`走入木屋`,en:`Enter Cabin`},"hud.viewMode.tooltip":{zh:`切換視角模式 (V)`,en:`Cycle View Mode (V)`},"hud.time.day":{zh:`日間`,en:`Day`},"hud.time.night":{zh:`夜間`,en:`Night`},"hud.time.toggle":{zh:`切換日夜光影`,en:`Toggle Day / Night`},"hud.audio.on":{zh:`四季音效：開`,en:`Soundscape: On`},"hud.audio.off":{zh:`四季音效：關`,en:`Soundscape: Off`},"hud.audio.toggle":{zh:`切換四季音效`,en:`Toggle Cabin Soundscape`},"hud.audio.tooltip":{zh:`切換四季音效 (M)`,en:`Toggle Cabin Soundscape (M)`},"hud.lang.button":{zh:`EN`,en:`繁中`},"hud.lang.switch":{zh:`中 / EN`,en:`中 / EN`},"hud.lang.tooltip":{zh:`切換語言：繁體中文 / English`,en:`Switch Language: English / 繁體中文`},"hud.qualityEco":{zh:`流暢`,en:`Eco`},"hud.qualityUltra":{zh:`精細`,en:`Ultra`},"hud.qualityAria":{zh:`切換畫質模式（流暢／精細）`,en:`Toggle graphics quality (Eco / Ultra)`},"hud.perspectiveThird":{zh:`第三人稱`,en:`3rd Person`},"hud.perspectiveFirst":{zh:`第一人稱`,en:`1st Person`},"hud.perspectiveAria":{zh:`切換視角（第三人稱 3P / 第一人稱 1P，快捷鍵 C）`,en:`Toggle camera view (3rd Person / 1st Person, key C)`},"hud.drawer.open":{zh:`季節與房間`,en:`Seasons & Rooms`},"hud.drawer.close":{zh:`收起面板`,en:`Close Panel`},"hud.weather.liveHk":{zh:`香港即時天氣`,en:`Live HK Weather`},"hud.weather.sync":{zh:`同步香港即時天氣`,en:`Sync Live HK Weather`},"hud.weather.fallback":{zh:`微氣候模擬`,en:`Ambient Preset`},"season.spring":{zh:`春`,en:`Spring`},"season.summer":{zh:`夏`,en:`Summer`},"season.autumn":{zh:`秋`,en:`Autumn`},"season.winter":{zh:`冬`,en:`Winter`},"season.springFull":{zh:`春 · 櫻花微雨`,en:`Spring · Cherry Blossom`},"season.summerFull":{zh:`夏 · 螢火夏夜`,en:`Summer · Firefly Night`},"season.autumnFull":{zh:`秋 · 楓葉暖爐`,en:`Autumn · Maple Hearth`},"season.winterFull":{zh:`冬 · 雪夜微光`,en:`Winter · Nordic Snow`},"season.sliderLabel":{zh:`季節過渡`,en:`Season Morph`},"season.sliderAria":{zh:`連續四季過渡滑桿`,en:`Continuous 4-Season Morph Slider`},"area.exterior":{zh:`室外全景`,en:`Exterior`},"area.living":{zh:`客廳壁爐`,en:`Living & Hearth`},"area.study":{zh:`書房工作站`,en:`Study & Workbench`},"area.loft":{zh:`閣樓睡房`,en:`Loft Bedroom`},"area.wellness":{zh:`訓練角落`,en:`Wellness Corner`},"area.deck":{zh:`戶外露台庭園`,en:`Deck & Garden`},"area.enterRoom":{zh:`進入此區`,en:`Enter Room`},"area.enter.living":{zh:`進入客廳`,en:`Enter Living Room`},"area.enter.study":{zh:`進入書房`,en:`Enter Study`},"area.enter.loft":{zh:`前往閣樓`,en:`Go to Loft`},"area.enter.wellness":{zh:`進入訓練角落`,en:`Enter Wellness Corner`},"area.enter.deck":{zh:`步出露台`,en:`Step onto Deck`},"area.closeCard":{zh:`關閉資訊卡`,en:`Close telemetry card`},"telemetry.temperature":{zh:`Temperature`,en:`Temperature`},"telemetry.humidity":{zh:`Humidity`,en:`Humidity`},"telemetry.optimalTempRange":{zh:`Optimally: 20–24 °C`,en:`Optimally: 20–24 °C`},"telemetry.optimalHumidityRange":{zh:`Optimally: 40–60 %`,en:`Optimally: 40–60 %`},"telemetry.optimalPrefix":{zh:`Optimally:`,en:`Optimally:`},"controls.dimmer":{zh:`室內暖光亮度`,en:`Warm Light Dimmer`},"controls.blinds":{zh:`百葉窗開合度`,en:`Cedar Blinds`},"controls.wasd":{zh:`移動`,en:`Move`},"controls.drag":{zh:`拖曳環視`,en:`Drag Look`},"controls.interact":{zh:`互動`,en:`Interact`},"controls.tap":{zh:`點按互動`,en:`Tap`},"controls.escape":{zh:`返回全景`,en:`Overview`},"controls.wasdSummary":{zh:`WASD 移動 · Drag 環視 · E 互動 · 1-5 房間 · V 視角 · T 巡遊 · M 音效 · Esc 返回`,en:`WASD Move · Drag Look · E Interact · 1-5 Rooms · V View · T Tour · M Audio · Esc Exit`},"delight.cinemaTour":{zh:`四季巡遊`,en:`Cinema Tour`},"delight.stopTour":{zh:`停止巡遊`,en:`Stop Tour`},"delight.cinemaTourTooltip":{zh:`啟動四季建築巡遊 (T)`,en:`Start 4-Season Cinema Tour (T)`},"delight.stopTourTooltip":{zh:`停止四季巡遊 (T / Esc)`,en:`Stop Cinema Tour (T / Esc)`},"delight.postcard":{zh:`明信片`,en:`Postcard`},"delight.postcardTooltip":{zh:`擷取純淨 3D 明信片 PNG`,en:`Capture clean 3D postcard PNG`},"delight.postcardSaved":{zh:`已儲存明信片 PNG`,en:`Postcard PNG saved`},"delight.discovered":{zh:`已探索互動`,en:`Discovered`},"delight.discoveryHint":{zh:`點擊任何項目即可近距檢視`,en:`Select any prop to inspect up close`},"delight.inspect":{zh:`近距檢視`,en:`Inspect`},"delight.return":{zh:`返回`,en:`Return`},"hearth.stage.0":{zh:`熄滅`,en:`Off`},"hearth.stage.1":{zh:`微炭`,en:`Embers`},"hearth.stage.2":{zh:`旺火`,en:`Roaring`},"vinyl.mood.hearth":{zh:`壁爐柴火`,en:`Hearth`},"vinyl.mood.rain":{zh:`北歐細雨`,en:`Nordic Rain`},"vinyl.mood.lofi":{zh:`深夜 Lo-Fi`,en:`Midnight Lo-Fi`},"espresso.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"espresso.brewing":{zh:`沖煮中...`,en:`Brewing...`},"espresso.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"mirror.mode.0":{zh:`關閉`,en:`Off`},"mirror.mode.1":{zh:`暖光 3000K`,en:`Warm 3000K`},"mirror.mode.2":{zh:`日光 5200K`,en:`Daylight 5200K`},"clock.mode.sweep":{zh:`滑順掃秒`,en:`Smooth Sweep`},"clock.mode.tick":{zh:`機械跳秒`,en:`Quartz Tick`},"minimap.title":{zh:`木屋平面圖`,en:`Floorplan`},"minimap.levelGf":{zh:`GF 地面層`,en:`GF`},"minimap.levelL2":{zh:`L2 閣樓`,en:`L2`},"minimap.toggleLevel":{zh:`切換樓層視圖 (GF / L2)`,en:`Switch Floor Level (GF / L2)`},"mobile.tapToInteract":{zh:`輕點互動`,en:`Tap to interact`},"mobile.interiorHint":{zh:`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,en:`Left stick to move · Drag to look · Tap objects`},"mobile.swipeDismiss":{zh:`向下滑動關閉`,en:`Swipe down to close`},"mobile.joystickAria":{zh:`移動方向搖桿`,en:`Movement joystick`},"mobile.modeShortIso":{zh:`全景`,en:`Iso`},"mobile.modeShortCutaway":{zh:`剖面`,en:`Cut`},"mobile.modeShortInterior":{zh:`入屋`,en:`Walk`},"prop.frontDoor.name":{zh:`正門玄關木門`,en:`Front Entry Door`},"prop.frontDoor.open":{zh:`打開正門`,en:`Open Front Door`},"prop.frontDoor.close":{zh:`關上正門`,en:`Close Front Door`},"prop.patioDoor.name":{zh:`露台落地玻璃趟門`,en:`Sliding Patio Door`},"prop.patioDoor.open":{zh:`拉開露台趟門`,en:`Slide Patio Door Open`},"prop.patioDoor.close":{zh:`關上露台趟門`,en:`Close Patio Door`},"prop.fireplace.name":{zh:`玄武岩壁爐`,en:`Basalt Hearth Fireplace`},"prop.fireplace.ignite":{zh:`點燃壁爐`,en:`Ignite Fireplace`},"prop.fireplace.extinguish":{zh:`熄滅壁爐`,en:`Extinguish Fireplace`},"prop.mainDimmer.name":{zh:`主燈調光掣`,en:`Main Lighting Dimmer`},"prop.mainDimmer.cycle":{zh:`切換室內暖光亮度`,en:`Cycle Warm Lighting Mood`},"prop.mainDimmer.brighten":{zh:`調亮室內暖光`,en:`Brighten Warm Lights`},"prop.vinylPlayer.name":{zh:`黑膠唱盤音效`,en:`Vinyl Soundscape Turntable`},"prop.vinylPlayer.toggle":{zh:`切換四季音效`,en:`Toggle Seasonal Soundscape`},"prop.vinylPlayer.play":{zh:`切換四季音效`,en:`Play Seasonal Soundscape`},"prop.vinylPlayer.pause":{zh:`暫停四季音效`,en:`Pause Seasonal Soundscape`},"prop.studyPc.name":{zh:`雙螢幕工作站`,en:`Dual-Monitor Workstation`},"prop.studyPc.open":{zh:`打開書房工作站`,en:`Open Study Workstation`},"prop.deskLamp.name":{zh:`建築師書檯燈`,en:`Architect Task Lamp`},"prop.deskLamp.on":{zh:`開啟書檯燈`,en:`Turn On Desk Lamp`},"prop.deskLamp.off":{zh:`關掉書檯燈`,en:`Turn Off Desk Lamp`},"prop.loftBlinds.name":{zh:`電動雪松木百葉窗`,en:`Motorized Cedar Blinds`},"prop.loftBlinds.open":{zh:`展開百葉窗`,en:`Open Cedar Blinds`},"prop.loftBlinds.close":{zh:`合上百葉窗`,en:`Close Cedar Blinds`},"prop.bedsideLamp.name":{zh:`暖光球形床頭燈`,en:`Warm Globe Bedside Lamp`},"prop.bedsideLamp.on":{zh:`開啟床頭燈`,en:`Turn On Bedside Lamp`},"prop.bedsideLamp.off":{zh:`關掉床頭燈`,en:`Turn Off Bedside Lamp`},"prop.pillBox.name":{zh:`智能食藥盒`,en:`Smart Pill Organizer`},"prop.pillBox.open":{zh:`打開四日食藥表`,en:`Open PillsReminder`},"prop.pillBox.markTaken":{zh:`標記今日已服藥`,en:`Mark Dose Taken Today`},"prop.pillBox.taken":{zh:`今日已服藥 ✓`,en:`Dose Logged Today ✓`},"prop.dumbbells.name":{zh:`啞鈴訓練架`,en:`Steel Dumbbell Rack`},"prop.dumbbells.open":{zh:`打開健身訓練計時`,en:`Open Workout Timer`},"prop.dumbbells.log":{zh:`紀錄今日訓練`,en:`Log Today’s Workout`},"prop.dumbbells.logged":{zh:`今日已訓練 ✓`,en:`Workout Logged ✓`},"prop.gardenLights.name":{zh:`庭園矮柱燈光`,en:`Garden Bollard Uplights`},"prop.gardenLights.on":{zh:`開啟庭園矮燈`,en:`Turn On Garden Uplights`},"prop.gardenLights.off":{zh:`關掉庭園矮燈`,en:`Turn Off Garden Uplights`},"prop.weatherStation.name":{zh:`戶外氣象站`,en:`Nordic Weather Station`},"prop.weatherStation.inspect":{zh:`查看香港即時天氣`,en:`Inspect Live HK Weather`},"prop.atriumPendant.name":{zh:`中庭麻布吊燈`,en:`Atrium Pendant`},"prop.atriumPendant.on":{zh:`開啟中庭麻布吊燈`,en:`Turn On Atrium Pendant`},"prop.atriumPendant.off":{zh:`關掉中庭麻布吊燈`,en:`Turn Off Atrium Pendant`},"prop.espressoBar.name":{zh:`特濃咖啡吧`,en:`Espresso Bar`},"prop.espressoBar.brew":{zh:`沖煮特濃咖啡`,en:`Brew Espresso`},"prop.espressoBar.brewing":{zh:`沖煮中...`,en:`Brewing...`},"prop.espressoBar.ready":{zh:`熱咖啡已備好`,en:`Fresh Cup Ready`},"prop.wallClock.name":{zh:`香港掛鐘`,en:`HK Wall Clock`},"prop.wallClock.toTick":{zh:`切換為機械跳秒`,en:`Switch to Quartz Tick`},"prop.wallClock.toSweep":{zh:`切換為滑順掃秒`,en:`Switch to Smooth Sweep`},"prop.terraceTub.name":{zh:`檜木溫泉湯池`,en:`Hinoki Soaking Tub`},"prop.terraceTub.on":{zh:`開啟檜木溫泉湯池`,en:`Warm Hinoki Soaking Tub`},"prop.terraceTub.off":{zh:`關閉檜木溫泉湯池`,en:`Pause Hinoki Soaking Tub`},"prop.wellnessMirror.name":{zh:`背光感應鏡`,en:`Backlit Halo Mirror`},"prop.wellnessMirror.cycle":{zh:`切換背光感應鏡光色`,en:`Cycle Mirror Halo Light`},"prop.stringLights.name":{zh:`露台愛迪生燈串`,en:`Edison String Lights`},"prop.stringLights.on":{zh:`點亮露台愛迪生燈串`,en:`Turn On Edison String Lights`},"prop.stringLights.off":{zh:`關掉露台愛迪生燈串`,en:`Turn Off Edison String Lights`},"portal.eyebrow":{zh:`CHILLPARK 生態傳送門`,en:`CHILLPARK ECOSYSTEM PORTAL`},"portal.close":{zh:`關閉視窗`,en:`Close dialog`},"portal.backToCabin":{zh:`返回木屋`,en:`Back to Cabin`},"portal.launchApp":{zh:`立即前往`,en:`Launch App`},"portal.study.title":{zh:`打開書房工作站`,en:`Study Dual-Screen Workstation`},"portal.study.desc":{zh:`從書房雙屏工作站直接切換至 ChillPark 香港智慧搵車位，或前往 1TakePass 練習香港 1A 自動波筆試。`,en:`Step straight from the cabin study desk into ChillPark smart HK parking or the 1TakePass HK driving written test simulator.`},"portal.chillpark.name":{zh:`ChillPark`,en:`ChillPark`},"portal.chillpark.desc":{zh:`香港智慧泊車指南：搜尋目的地、比較場地收費、查看實時車位並一鍵導航。`,en:`Hong Kong smart parking finder with destination search, rate comparison, vacancy updates, and one-tap navigation.`},"portal.onetake.name":{zh:`1TakePass`,en:`1TakePass`},"portal.onetake.desc":{zh:`香港私家車自動波 (1A) 甲部筆試模擬與錯題簿，涵蓋 2025–2026 最新交通例。`,en:`Hong Kong private car automatic (1A) written test practice & mistake book with 2025–2026 Road Users’ Code updates.`},"portal.pills.title":{zh:`閣樓智能食藥盒`,en:`Loft Smart Pill Organizer`},"portal.pills.name":{zh:`PillsReminder · 四日食藥表`,en:`PillsReminder`},"portal.pills.desc":{zh:`即時標記今日木屋服藥狀態，或開啟四日食藥表追蹤早午晚睡前用藥紀錄。`,en:`Mark today’s dose status in the cabin or open the full 4-day PillsReminder schedule.`},"portal.workout.title":{zh:`訓練角落啞鈴架`,en:`Wellness Dumbbell Rack`},"portal.workout.name":{zh:`Workout · 60 分鐘訓練計時器`,en:`Workout Timer`},"portal.workout.desc":{zh:`紀錄今日已完成訓練，或啟動 60 分鐘專注間歇訓練計時器。`,en:`Log today’s training session or launch the 60-minute Workout interval training timer.`}};function Q(e,t){let n=vs[e];return n?n[t]??n.en:String(e)}function ys(e,t){switch(e){case 0:return Q(`hearth.stage.0`,t);case 1:return Q(`hearth.stage.1`,t);case 2:return Q(`hearth.stage.2`,t)}}function bs(e,t){switch(e){case`hearth`:return Q(`vinyl.mood.hearth`,t);case`rain`:return Q(`vinyl.mood.rain`,t);case`lofi`:return Q(`vinyl.mood.lofi`,t)}}function xs(e,t){switch(e){case 0:return Q(`mirror.mode.0`,t);case 1:return Q(`mirror.mode.1`,t);case 2:return Q(`mirror.mode.2`,t)}}function Ss(e,t){return Q(e?`clock.mode.sweep`:`clock.mode.tick`,t)}function Cs(e,t,n){let r=t;switch(e){case`Prop_Front_Door`:return Q(t.frontDoorOpen?`prop.frontDoor.close`:`prop.frontDoor.open`,n);case`Prop_Patio_Door`:return Q(t.patioDoorOpen?`prop.patioDoor.close`:`prop.patioDoor.open`,n);case`Prop_Fireplace`:{let e=r.hearthStage??(t.fireplaceOn??!0?2:0);return e===0?Q(`prop.fireplace.ignite`,n):e===1?`${Q(`prop.fireplace.name`,n)} · ${Q(`hearth.stage.1`,n)}`:Q(`prop.fireplace.extinguish`,n)}case`Prop_Main_Dimmer`:return Q((t.mainLightDimmer??.88)<=.1?`prop.mainDimmer.brighten`:`prop.mainDimmer.cycle`,n);case`Prop_Vinyl_Player`:return Q(t.vinylPlaying||t.audioEnabled?`prop.vinylPlayer.pause`:`prop.vinylPlayer.toggle`,n);case`Prop_Study_PC`:return Q(`prop.studyPc.open`,n);case`Prop_Desk_Lamp`:return Q(t.deskLampOn??!0?`prop.deskLamp.off`:`prop.deskLamp.on`,n);case`Prop_Loft_Blinds`:return Q((t.loftBlindsOpen??.78)>.2?`prop.loftBlinds.close`:`prop.loftBlinds.open`,n);case`Prop_Bedside_Lamp`:return Q(t.bedsideLampOn??!0?`prop.bedsideLamp.off`:`prop.bedsideLamp.on`,n);case`Prop_Pill_Box`:return Q(`prop.pillBox.open`,n);case`Prop_Dumbbells`:return Q(`prop.dumbbells.open`,n);case`Prop_Garden_Lights`:return Q(t.gardenLightsOn??!0?`prop.gardenLights.off`:`prop.gardenLights.on`,n);case`Prop_Weather_Station`:return Q(`prop.weatherStation.inspect`,n);case`Prop_Atrium_Pendant`:return Q(r.atriumPendantOn??!0?`prop.atriumPendant.off`:`prop.atriumPendant.on`,n);case`Prop_Espresso_Bar`:return r.espressoBrewing?Q(`prop.espressoBar.brewing`,n):r.espressoCupReady?Q(`prop.espressoBar.ready`,n):Q(`prop.espressoBar.brew`,n);case`Prop_Wall_Clock`:return Q(r.clockSmoothSweep??!0?`prop.wallClock.toTick`:`prop.wallClock.toSweep`,n);case`Prop_Terrace_Tub`:return Q(r.terraceTubOn??!0?`prop.terraceTub.off`:`prop.terraceTub.on`,n);case`Prop_Wellness_Mirror`:{let e=r.wellnessMirrorMode??1;return`${Q(`prop.wellnessMirror.name`,n)} · ${xs(e,n)}`}case`Prop_String_Lights`:return Q(r.stringLightsOn??!0?`prop.stringLights.off`:`prop.stringLights.on`,n);default:return String(e)}}function ws(e,t){switch(e){case`Prop_Front_Door`:return Q(`prop.frontDoor.name`,t);case`Prop_Patio_Door`:return Q(`prop.patioDoor.name`,t);case`Prop_Fireplace`:return Q(`prop.fireplace.name`,t);case`Prop_Main_Dimmer`:return Q(`prop.mainDimmer.name`,t);case`Prop_Vinyl_Player`:return Q(`prop.vinylPlayer.name`,t);case`Prop_Study_PC`:return Q(`prop.studyPc.name`,t);case`Prop_Desk_Lamp`:return Q(`prop.deskLamp.name`,t);case`Prop_Loft_Blinds`:return Q(`prop.loftBlinds.name`,t);case`Prop_Bedside_Lamp`:return Q(`prop.bedsideLamp.name`,t);case`Prop_Pill_Box`:return Q(`prop.pillBox.name`,t);case`Prop_Dumbbells`:return Q(`prop.dumbbells.name`,t);case`Prop_Garden_Lights`:return Q(`prop.gardenLights.name`,t);case`Prop_Weather_Station`:return Q(`prop.weatherStation.name`,t);case`Prop_Atrium_Pendant`:return Q(`prop.atriumPendant.name`,t);case`Prop_Espresso_Bar`:return Q(`prop.espressoBar.name`,t);case`Prop_Wall_Clock`:return Q(`prop.wallClock.name`,t);case`Prop_Terrace_Tub`:return Q(`prop.terraceTub.name`,t);case`Prop_Wellness_Mirror`:return Q(`prop.wellnessMirror.name`,t);case`Prop_String_Lights`:return Q(`prop.stringLights.name`,t);default:return String(e)}}var Ts=14,Es=8,Ds=34,Os=me.length,ks=[0,1,2],As=[`hearth`,`rain`,`lofi`],js=[0,1,2],Ms=[`living`,`study`,`loft`,`wellness`,`deck`],Ns=[`isometric`,`cutaway`,`interior`],Ps={living:me.filter(e=>e.areaId===`living`).map(e=>e.nodeName),study:me.filter(e=>e.areaId===`study`).map(e=>e.nodeName),loft:me.filter(e=>e.areaId===`loft`).map(e=>e.nodeName),wellness:me.filter(e=>e.areaId===`wellness`).map(e=>e.nodeName),deck:me.filter(e=>e.areaId===`deck`).map(e=>e.nodeName)},Fs={chillpark:{descEn:`Return to the ChillPark indie app studio hub & showcase.`,descZh:`返回 ChillPark 獨立應用工作室主頁與作品總覽。`,badgeEn:`Studio Hub · /`,badgeZh:`主頁入口 · /`},onetake:{descEn:`Hong Kong Part A driving written test trainer with 300 past-paper questions.`,descZh:`香港甲部學車筆試溫習工具，收錄 300 條精選真題與路牌圖解。`,badgeEn:`HK Driving · /1takepass/`,badgeZh:`學車筆試 · /1takepass/`},pillsreminder:{descEn:`Daily medication log & gentle reminder schedule synced to your routine.`,descZh:`每日服藥打卡與提醒清單，養成安心規律作息。`,badgeEn:`Health Log · /pillsreminder/`,badgeZh:`食藥提醒 · /pillsreminder/`},workout:{descEn:`Focused strength & conditioning session tracker for daily training.`,descZh:`簡潔專注的重量與體能訓練紀錄，追蹤每次進步。`,badgeEn:`Training · /workout/`,badgeZh:`健身紀錄 · /workout/`}};function Is(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function Ls(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.vinylMood,a=i===`hearth`||i===`rain`||i===`lofi`?i:`hearth`,o=t.wellnessMirrorMode,s=o===0||o===1||o===2?o:1;return{hearthStage:r,vinylMood:a,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoBrewProgress:Is(t.espressoBrewProgress??0,0,1),espressoCupReady:!!t.espressoCupReady,clockSmoothSweep:t.clockSmoothSweep??!0,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:s,stringLightsOn:t.stringLightsOn??!0,inspectingProp:t.inspectingProp??null,cinemaTourActive:!!t.cinemaTourActive,discoveredProps:Array.isArray(t.discoveredProps)?t.discoveredProps:[]}}function Rs(){if(typeof window>`u`||typeof window.matchMedia!=`function`)return!1;try{return window.matchMedia(`(pointer: coarse)`).matches}catch{return!1}}function zs(){return typeof window<`u`&&window.innerWidth<768}var Bs=null,Vs=null,Hs=null;try{Bs=new Intl.DateTimeFormat(`en-GB`,{day:`numeric`,month:`short`,year:`numeric`,timeZone:`Asia/Hong_Kong`}),Vs=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`}),Hs=new Intl.DateTimeFormat(`en-GB`,{hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1,timeZone:`Asia/Hong_Kong`})}catch{Bs=null,Vs=null,Hs=null}function Us(e){if(Bs)try{let t=Bs.formatToParts(e),n=t.find(e=>e.type===`day`)?.value??``,r=t.find(e=>e.type===`month`)?.value??``,i=t.find(e=>e.type===`year`)?.value??``;if(n&&r&&i)return`${n} ${r} ${i}`}catch{}return`${e.getDate()} ${[`Jan`,`Feb`,`Mar`,`Apr`,`May`,`Jun`,`Jul`,`Aug`,`Sep`,`Oct`,`Nov`,`Dec`][e.getMonth()]??`Dec`} ${e.getFullYear()}`}function Ws(e,t=!1){let n=t?Hs:Vs;if(n)try{return n.format(e)}catch{}let r=String(e.getHours()).padStart(2,`0`),i=String(e.getMinutes()).padStart(2,`0`);return t?`${r}:${i}:${String(e.getSeconds()).padStart(2,`0`)}`:`${r}:${i}`}function Gs(e,t,n){let[r,i]=t;return e>=r&&e<=i?`happy`:(e<r?r-e:e-i)<=n?`neutral`:`alert`}function Ks(e,t,n){let r=Is((e-t)/(n-t),0,1);return Is(Math.round(r*Ts),1,Ts)}function qs(e){switch(e){case`clear-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`;case`clear-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`;case`partly-cloudy-day`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5v1.8M5.6 5.6l1.3 1.3M3 12h1.8M17.5 6.5l1.3-1.3"/><path d="M9.5 11a3.5 3.5 0 0 1 5.8-2.6"/><path d="M8.5 19h8.2a3.3 3.3 0 0 0 .5-6.5 4.8 4.8 0 0 0-9.2-1A3.6 3.6 0 0 0 8.5 19Z"/></svg>`;case`partly-cloudy-night`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.8 4.2a4.6 4.6 0 0 0 4 4.8 5 5 0 0 1-4.8-1.4A4.6 4.6 0 0 1 15.8 4.2Z"/><path d="M7.5 19h9a3.5 3.5 0 0 0 .6-6.9 5 5 0 0 0-9.6-1.1A3.8 3.8 0 0 0 7.5 19Z"/></svg>`;case`cloudy`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 9.2 4.2 4.2 0 0 0 7 18.5Z"/></svg>`;case`fog`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 14h11a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 8.3 5.7 3.8 3.8 0 0 0 6.5 14Z"/><path d="M4 17.5h16M6 20.5h12"/></svg>`;case`drizzle`:case`rain`:case`showers`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M8.5 17.5 7.5 20.5M12.5 17.5l-1 3M16.5 17.5l-1 3"/></svg>`;case`sleet`:case`snow`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14.5h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><circle cx="8.5" cy="18.5" r="0.9" fill="currentColor"/><circle cx="12.5" cy="19.5" r="0.9" fill="currentColor"/><circle cx="16.5" cy="18.5" r="0.9" fill="currentColor"/></svg>`;case`thunderstorm`:return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 14h10.4a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1 3.7 3.7 0 0 0-1.4 8Z"/><path d="M12.8 14.2 10 18.4h3l-1.2 3.4"/></svg>`}}var Js=`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8S6 9.6 6 14.2a6 6 0 0 0 12 0C18 9.6 12 2.8 12 2.8Z"/></svg>`,Ys=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><path d="M12 10v6"/><circle cx="12" cy="17.5" r="1.5" fill="currentColor"/></svg>`,Xs=`<svg class="telemetry-row__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.6S6.5 9.2 6.5 13.8a5.5 5.5 0 0 0 11 0C17.5 9.2 12 2.6 12 2.6Z"/><path d="M9.6 14.4a2.5 2.5 0 0 0 2.4 2.2"/></svg>`;function Zs(e){return e===`happy`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14.6a4.4 4.4 0 0 0 7 0"/></svg>`:e===`neutral`?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M9 15h6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.8 16a4.2 4.2 0 0 1 6.4 0"/></svg>`}var Qs=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>`,$s=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z"/></svg>`,ec=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8.5 8.5 0 0 1 0 12"/></svg>`,tc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>`,nc=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="currentColor"/><circle cx="15" cy="17" r="2.2" fill="currentColor"/></svg>`,rc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,ic=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,ac=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,oc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg>`,sc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8c.5 3.4 4.8 5.2 4.8 10A4.8 4.8 0 1 1 7.2 12.8c0-2.1 1-3.8 2.4-5.2-.1 1.6.7 2.6 1.7 3 .2-2.2 0-5.1.7-7.8Z"/></svg>`,cc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/></svg>`,lc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3Z"/></svg>`,uc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v5.5"/><path d="M5.5 15.5a6.5 6.5 0 0 1 13 0H5.5Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 5 0"/></svg>`,dc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v5.5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 15.5V10Z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8.5 6.5c0-1 .8-1.4.8-2.5M12.5 6.5c0-1 .8-1.4.8-2.5"/></svg>`,fc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,pc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="m9.5 9.5 5-3M9.5 14l4.5-2.7"/></svg>`,mc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8H8.8A4.8 4.8 0 0 1 4 14.7v-2.2Z"/><path d="M8.5 8.5c0-1.1.9-1.5.9-2.8M12 8.5c0-1.1.9-1.5.9-2.8M15.5 8.5c0-1.1.9-1.5.9-2.8"/></svg>`,hc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5c4.5 4.2 13.5 4.2 18 0"/><circle cx="7" cy="11.5" r="1.5"/><circle cx="12" cy="13.2" r="1.5"/><circle cx="17" cy="11.5" r="1.5"/></svg>`,gc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,_c=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,vc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15"/><path d="M12 4v16M9 12h.01"/></svg>`,yc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-15.4-6.3L3 8.3"/><path d="M3 3v5.3h5.3"/><path d="M3 12a9 9 0 0 0 15.4 6.3L21 15.7"/><path d="M21 21v-5.3h-5.3"/></svg>`,bc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 13.9 8.6 19.5 10.5 13.9 12.4 12 18 10.1 12.4 4.5 10.5 10.1 8.6 12 3Z"/><path d="M19 3v3M17.5 4.5h3"/></svg>`,xc=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>`,Sc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="10.2,8.6 16,12 10.2,15.4" fill="currentColor" stroke="none"/></svg>`,Cc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none"/></svg>`,wc=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.6-2h4.8L16 6h1.5A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.4"/></svg>`,Tc=`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`,Ec=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5h6.8L10 22l9.5-11.5h-6.8L13 2Z"/></svg>`,Dc=`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/></svg>`;function Oc(e,t,n,r,i){if(e){let r=e(t,n);if(r&&r!==t)return r}return n===`zh`?r:i}function kc(e,t,n){switch(e){case`spring`:return Oc(n,`season.spring`,t,`春`,`Spring`);case`summer`:return Oc(n,`season.summer`,t,`夏`,`Summer`);case`autumn`:return Oc(n,`season.autumn`,t,`秋`,`Autumn`);case`winter`:return Oc(n,`season.winter`,t,`冬`,`Winter`)}}function Ac(e,t,n){switch(e){case`isometric`:return Oc(n,`hud.viewMode.isometric`,t,`微縮全景`,`Diorama`);case`cutaway`:return Oc(n,`hud.viewMode.cutaway`,t,`屋頂剖面`,`Cutaway`);case`interior`:return Oc(n,`hud.viewMode.interior`,t,`走入木屋`,`Enter Cabin`)}}function jc(e,t,n){switch(e){case`exterior`:return Oc(n,`area.exterior`,t,`室外全景`,`Exterior`);case`living`:return Oc(n,`area.living`,t,`客廳壁爐`,`Living & Hearth`);case`study`:return Oc(n,`area.study`,t,`書房工作站`,`Study & Workbench`);case`loft`:return Oc(n,`area.loft`,t,`閣樓睡房`,`Loft Bedroom`);case`wellness`:return Oc(n,`area.wellness`,t,`訓練角落`,`Wellness Corner`);case`deck`:return Oc(n,`area.deck`,t,`戶外露台庭園`,`Deck & Garden`)}}function Mc(e,t,n){let r=jc(e,t,n);return t===`zh`?e===`deck`?`露台`:r.slice(0,2):r.split(/[&\s]+/)[0]||r}function Nc(e,t){let n=Ls(t);if(e===`Prop_Main_Dimmer`){let e=Math.round(t.mainLightDimmer*100);return t.lang===`zh`?`切換暖光亮度（${e}%）`:`Cycle Main Dimmer (${e}%)`}return Cs(e,{...t,hearthStage:n.hearthStage,atriumPendantOn:n.atriumPendantOn,espressoBrewing:n.espressoBrewing,espressoCupReady:n.espressoCupReady,clockSmoothSweep:n.clockSmoothSweep,terraceTubOn:n.terraceTubOn,wellnessMirrorMode:n.wellnessMirrorMode,stringLightsOn:n.stringLightsOn},t.lang)}function Pc(e){let t=null,n=!1,r=0,i=0,a=0,o=0,s=0,c=0,l=!1,u=null,d=0,f=!1,p=()=>{u!==null&&typeof window<`u`&&(window.clearTimeout(u),u=null)},m=()=>{f&&typeof window<`u`&&(f=!1,window.removeEventListener(`pointermove`,g),window.removeEventListener(`pointerup`,v),window.removeEventListener(`pointercancel`,y))},h=()=>{p(),e.sheetEl.classList.remove(`is-sheet-dragging`),e.sheetEl.style.transform=``,e.sheetEl.style.transition=``,e.onDragProgress?.(null)},g=u=>{if(t===null||u.pointerId!==t)return;if(!e.isEnabled()){t=null,m(),l&&(l=!1,h());return}let d=u.clientX-r,f=u.clientY-i;if(!l){if(!n&&f<-4||!n&&e.scrollEl.scrollTop>1){t=null,m();return}if(f<(n?3:8))return;if(!n&&f<=Math.abs(d)*1.1){Math.abs(d)>10&&(t=null,m());return}if(l=!0,e.sheetEl.classList.add(`is-sheet-dragging`),e.sheetEl.style.transition=``,!n)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}}let p=performance.now(),g=Math.max(1,p-o),_=(u.clientY-a)/g;s=s*.4+_*.6,a=u.clientY,o=p,c=Math.max(0,f),e.sheetEl.style.transform=`translate3d(0, ${Math.round(c)}px, 0)`,e.onDragProgress?.(Is(c/240,0,1))},_=(r,i)=>{if(t===null||r.pointerId!==t)return;let a=l,o=c,f=s;t=null,l=!1,n=!1,m();try{e.sheetEl.hasPointerCapture(r.pointerId)&&e.sheetEl.releasePointerCapture(r.pointerId)}catch{}a&&(d=performance.now()+80,e.sheetEl.classList.remove(`is-sheet-dragging`),!i&&(o>64||o>16&&f>.45)?(h(),e.onDismiss()):(e.onDragProgress?.(null),e.isReducedMotion()?h():(e.sheetEl.style.transition=`transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`,e.sheetEl.style.transform=`translate3d(0, 0, 0)`,p(),typeof window<`u`&&(u=window.setTimeout(()=>{u=null,e.sheetEl.style.transform=``,e.sheetEl.style.transition=``},240)))))},v=e=>_(e,!1),y=e=>_(e,!0),b=u=>{if(!e.isEnabled()||t!==null||u.pointerType===`mouse`&&u.button!==0)return;let d=u.target;if(!d||d.closest(`input, select, textarea`))return;let m=!(!e.handleEl||d!==e.handleEl&&!e.handleEl.contains(d)),h=!(!e.headerEl||d!==e.headerEl&&!e.headerEl.contains(d));if(!(!m&&!h&&e.scrollEl.scrollTop>1)){if(p(),t=u.pointerId,n=m,r=u.clientX,i=u.clientY,a=u.clientY,o=performance.now(),s=0,c=0,l=!1,m)try{e.sheetEl.setPointerCapture(u.pointerId)}catch{}typeof window<`u`&&!f&&(f=!0,window.addEventListener(`pointermove`,g,{passive:!0}),window.addEventListener(`pointerup`,v,{passive:!0}),window.addEventListener(`pointercancel`,y,{passive:!0}))}},x=e=>{l&&e.cancelable&&e.preventDefault()},S=e=>{performance.now()<d&&(e.preventDefault(),e.stopPropagation())};return e.sheetEl.addEventListener(`pointerdown`,b),e.sheetEl.addEventListener(`touchmove`,x,{passive:!1}),e.sheetEl.addEventListener(`click`,S,!0),()=>{t=null,l=!1,m(),p(),e.sheetEl.removeEventListener(`pointerdown`,b),e.sheetEl.removeEventListener(`touchmove`,x),e.sheetEl.removeEventListener(`click`,S,!0),h()}}function Fc(e,t,n){let r=n?.t,i=typeof document<`u`?document.getElementById(`hud-top`):null,a=typeof document<`u`?document.getElementById(`hud-controls`):null,o=typeof document<`u`?document.getElementById(`card-root`):null,s=typeof document<`u`?document.getElementById(`prompt-root`):null,c=typeof document<`u`?document.getElementById(`portal-modal-root`):null,l=typeof document<`u`?document.getElementById(`hud-root`)??document.getElementById(`cabin-main`)??document.body:null,u=!1,d=!1,f=!1,p=!1,m=0,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=null,E=null,ee=-1,D=null,O=-1,k=-1,A=``,j=``,M=``,N=zs(),P=Rs(),F=null,I=!1,te=()=>{if(u)return;let e=zs();e!==N&&(N=e,I&&fr())},L=e=>{u||e.matches!==P&&(P=e.matches,I&&fr())};if(typeof window<`u`&&(window.addEventListener(`resize`,te,{passive:!0}),typeof window.matchMedia==`function`))try{F=window.matchMedia(`(pointer: coarse)`),F.addEventListener(`change`,L)}catch{F=null}let R=new WeakMap,ne=null,z=null,B=null,V=null,H=null,re=null,ie=null,ae=null,U=null,oe=null,se=null,ce=null,le=null,W=null,ue=null,de=null,pe=null,G=null,me=!1,he=`zh`,q=`ultra`,ge=`third`,J=`autumn`,_e=`night`,Y=`isometric`,ve=null,ye=null,be=!1,xe=null,Se=null,Ce=null,we=!1,Te=!1,Ee=!1,De=null,Oe=null,ke=-1,Ae=-1,je=N,Me=P,Ne=NaN,Pe=NaN,X=``,Fe=``,Ie=-1,Le=-1,Re=!1,ze=!1,Be=n=>{hn(!1),t.onInspectProp?t.onInspectProp(n):(0,e.setState)({inspectingProp:n})},Ve=e=>{t.onSetHearthStage?t.onSetHearthStage(e):t.onSetPropValue(`Prop_Fireplace`,e)},He=n=>{if(t.onSetVinylMood){t.onSetVinylMood(n);return}let r=e;typeof r.setVinylMood==`function`?r.setVinylMood(n):(0,e.setState)({vinylMood:n})},Ue=()=>{if(hn(!1),t.onToggleCinemaTour){t.onToggleCinemaTour();return}let n=!Ls(e.getState()).cinemaTourActive;(0,e.setState)({cinemaTourActive:n})},We=()=>{t.onCapturePostcard?.();let n=e.getState().lang;Ke(Oc(r,`delight.postcardSaved`,n,`已儲存明信片 PNG`,`Postcard PNG saved`))},Z=null,Ge=null;if(l&&typeof document<`u`){Z=document.createElement(`div`),Z.id=`hud-toast`,Z.className=`hud-toast`,Z.setAttribute(`role`,`status`),Z.setAttribute(`aria-live`,`polite`),Z.setAttribute(`aria-hidden`,`true`);let e=document.createElement(`span`);e.className=`hud-toast__icon`,e.setAttribute(`aria-hidden`,`true`),e.innerHTML=Tc,Ge=document.createElement(`span`),Ge.className=`hud-toast__text`,Z.append(e,Ge),l.appendChild(Z)}let Ke=(e,t=2400)=>{Z&&Ge&&!u&&(Ge.textContent=e,Z.classList.add(`is-visible`),Z.setAttribute(`aria-hidden`,`false`),g!==null&&typeof window<`u`&&window.clearTimeout(g),typeof window<`u`&&(g=window.setTimeout(()=>{g=null,!u&&Z&&(Z.classList.remove(`is-visible`),Z.setAttribute(`aria-hidden`,`true`))},t)))},qe=null,Je=null,Ye=null,Xe=null,Ze=null,Qe=null,$e=!1,et=!1,tt=()=>{f?hn(!1):e.getState().openCardAreaId===null?Ls(e.getState()).inspectingProp!==null&&Be(null):e.setState({openCardAreaId:null})},nt=e=>{qe&&U&&(e===null?qe.style.opacity!==``&&(qe.style.opacity=``):qe.style.opacity=Is(1-e*.85,.15,1).toFixed(2))},rt=!1,it=null,at=0,ot=0,st=null,ct=e=>{$e&&it===null&&(it=e.pointerId,at=e.clientX,ot=e.clientY)},lt=e=>{$e&&e.pointerId===it&&Math.hypot(e.clientX-at,e.clientY-ot)>10&&ft()},ut=e=>{e.pointerId===it&&(it=null)},dt=()=>{rt&&st&&(rt=!1,it=null,st.removeEventListener(`pointerdown`,ct),st.removeEventListener(`pointermove`,lt),st.removeEventListener(`pointerup`,ut),st.removeEventListener(`pointercancel`,ut),st=null)},ft=()=>{Qe!==null&&typeof window<`u`&&(window.clearTimeout(Qe),Qe=null),dt(),$e&&($e=!1,Ze&&(Ze.classList.remove(`is-visible`),Ze.setAttribute(`aria-hidden`,`true`)))},pt=()=>{if(!u&&!et&&Ze&&(N||P)){if(et=!0,$e=!0,Ze.classList.add(`is-visible`),Ze.setAttribute(`aria-hidden`,`false`),typeof document<`u`&&!rt){let e=document.getElementById(`cabin-canvas`);e&&(st=e,rt=!0,e.addEventListener(`pointerdown`,ct,{passive:!0}),e.addEventListener(`pointermove`,lt,{passive:!0}),e.addEventListener(`pointerup`,ut,{passive:!0}),e.addEventListener(`pointercancel`,ut,{passive:!0}))}Qe!==null&&typeof window<`u`&&window.clearTimeout(Qe),typeof window<`u`&&(Qe=window.setTimeout(()=>{Qe=null,ft()},4200))}},mt=null,ht=!1,gt=0,_t=0,vt=0,yt=0,bt=!1,xt=(e,n)=>{(e!==vt||n!==yt)&&(vt=e,yt=n,t.onVirtualMove?.(e,n))},St=(e,t)=>{if(!Xe)return;let n=e-gt,r=t-_t,i=Math.hypot(n,r);if(i<=6){Xe.style.transform=`translate3d(0px, 0px, 0)`,xt(0,0);return}let a=Math.min(i,36),o=n/i,s=r/i,c=Math.round(o*a*10)/10,l=Math.round(s*a*10)/10,u=Is((a-6)/30,0,1),d=Is(o*u,-1,1),f=Is(-s*u,-1,1);Xe.style.transform=`translate3d(${c}px, ${l}px, 0)`,xt(d,f)},Ct=e=>{mt!==null&&e.pointerId===mt&&(e.stopPropagation(),St(e.clientX,e.clientY))},wt=e=>{mt!==null&&e.pointerId===mt&&Et()},Tt=()=>{bt&&typeof window<`u`&&(bt=!1,window.removeEventListener(`pointermove`,Ct),window.removeEventListener(`pointerup`,wt),window.removeEventListener(`pointercancel`,wt))},Et=()=>{if(mt===null&&!ht&&vt===0&&yt===0)return;let e=mt;if(mt=null,ht=!1,Tt(),Ye&&e!==null)try{Ye.hasPointerCapture(e)&&Ye.releasePointerCapture(e)}catch{}Ye&&Ye.classList.remove(`is-active`),Xe&&(Xe.style.transform=``),xt(0,0)},Dt=()=>{Et()},Ot=()=>{typeof document<`u`&&document.hidden&&Et()};if(l&&typeof document<`u`){qe=document.createElement(`div`),qe.className=`mobile-sheet-backdrop`,qe.setAttribute(`aria-hidden`,`true`),qe.addEventListener(`pointerdown`,e=>{e.stopPropagation()}),qe.addEventListener(`click`,e=>{e.stopPropagation(),tt()}),l.appendChild(qe),Je=document.createElement(`div`),Je.id=`mobile-joystick-root`,Je.className=`mobile-joystick-root`,Je.setAttribute(`aria-hidden`,`true`),Ye=document.createElement(`div`),Ye.className=`mobile-joystick`,Ye.setAttribute(`role`,`application`),Ye.setAttribute(`aria-label`,`移動方向搖桿`);let e=document.createElement(`div`);e.className=`mobile-joystick__base`,e.setAttribute(`aria-hidden`,`true`),Xe=document.createElement(`div`),Xe.className=`mobile-joystick__knob`,Xe.setAttribute(`aria-hidden`,`true`),Ye.append(e,Xe),Je.appendChild(Ye),l.appendChild(Je),Ye.addEventListener(`pointerdown`,e=>{if(mt!==null||e.pointerType===`mouse`&&e.button!==0)return;e.stopPropagation(),e.cancelable&&e.preventDefault(),mt=e.pointerId,ht=!0;let t=Ye.getBoundingClientRect();gt=t.left+t.width*.5,_t=t.top+t.height*.5,Ye.classList.add(`is-active`),ft();try{Ye.setPointerCapture(e.pointerId)}catch{}typeof window<`u`&&!bt&&(bt=!0,window.addEventListener(`pointermove`,Ct,{passive:!0}),window.addEventListener(`pointerup`,wt,{passive:!0}),window.addEventListener(`pointercancel`,wt,{passive:!0})),St(e.clientX,e.clientY)}),Ye.addEventListener(`lostpointercapture`,e=>{mt!==null&&e.pointerId===mt&&Et()}),Ze=document.createElement(`div`),Ze.className=`mobile-interior-hint`,Ze.setAttribute(`role`,`status`),Ze.setAttribute(`aria-live`,`polite`),Ze.setAttribute(`aria-hidden`,`true`),l.appendChild(Ze),typeof window<`u`&&window.addEventListener(`blur`,Dt),document.addEventListener(`visibilitychange`,Ot)}let kt=null,At=null,jt=null,Mt=null,Nt=null,Pt=null,Ft=null,It=new Map,Lt=null,Rt=null,zt=null,Bt=null,Vt=null,Ht=null,Ut=null,Wt=null,Gt=null,Kt=e=>{d!==e&&(d=e,a&&a.classList.toggle(`is-open`,d),vn&&vn.classList.toggle(`is-open`,d),Gt&&Gt.setAttribute(`aria-expanded`,d?`true`:`false`))};if(i&&typeof document<`u`){i.textContent=``;let n=document.createElement(`div`);n.className=`hud-pill-bar`;let r=document.createElement(`div`);r.className=`hud-status-group`;let a=document.createElement(`span`);a.className=`hud-date`;let o=document.createElement(`span`);o.textContent=`Nordic Cabin`,o.style.color=`var(--text-primary)`,o.style.fontWeight=`600`;let s=document.createElement(`span`);s.textContent=` · `,s.style.opacity=`0.42`;let c=document.createElement(`span`);c.textContent=`/home`,c.style.color=`var(--text-muted)`,c.style.fontFamily=`var(--font-mono)`,c.style.fontSize=`11px`;let l=document.createElement(`span`);l.textContent=` · `,l.style.opacity=`0.42`,kt=document.createElement(`span`),kt.className=`tabular-nums`,kt.textContent=Us(new Date),a.append(o,s,c,l,kt);let u=document.createElement(`span`);u.className=`hud-divider`,u.setAttribute(`aria-hidden`,`true`),At=document.createElement(`span`),At.className=`hud-weather`,jt=document.createElement(`span`),jt.className=`hud-weather__icon`,jt.setAttribute(`aria-hidden`,`true`),Mt=document.createElement(`span`),Mt.className=`tabular-nums`;let f=document.createElement(`span`);f.className=`hud-weather__humidity tabular-nums`,f.style.display=`inline-flex`,f.style.alignItems=`center`,f.style.gap=`2px`,f.innerHTML=Js,Nt=document.createElement(`span`),f.appendChild(Nt),At.append(jt,Mt,f),Pt=document.createElement(`span`),Pt.className=`hud-clock tabular-nums`,Pt.textContent=Ws(new Date),r.append(a,u,At,Pt);let p=document.createElement(`span`);p.className=`hud-divider`,p.setAttribute(`aria-hidden`,`true`),Ft=document.createElement(`div`),Ft.className=`segmented-control`,Ft.setAttribute(`role`,`group`),Ft.setAttribute(`aria-label`,`View Mode`);for(let e of Ns){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn`,n.dataset.viewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),Ft.appendChild(n),It.set(e,n)}let m=document.createElement(`span`);m.className=`hud-divider`,m.setAttribute(`aria-hidden`,`true`);let h=document.createElement(`div`);h.className=`hud-utility-group`,Lt=document.createElement(`button`),Lt.type=`button`,Lt.className=`hud-icon-btn`,Lt.dataset.action=`toggle-time`,Lt.addEventListener(`click`,()=>{t.onTimeOfDayToggle()}),Rt=document.createElement(`button`),Rt.type=`button`,Rt.className=`hud-icon-btn`,Rt.dataset.action=`toggle-audio`,Rt.addEventListener(`click`,()=>{t.onAudioToggle()}),zt=document.createElement(`button`),zt.type=`button`,zt.className=`hud-quality-btn`,zt.dataset.action=`toggle-quality`,zt.dataset.qualityToggle=`true`,zt.setAttribute(`aria-pressed`,`false`),Bt=document.createElement(`span`),Bt.className=`hud-quality-btn__icon`,Bt.setAttribute(`aria-hidden`,`true`),Bt.innerHTML=Ec,Vt=document.createElement(`span`),Vt.className=`hud-quality-btn__label`,zt.append(Bt,Vt),zt.addEventListener(`click`,()=>{let n=e.getState().qualityMode===`ultra`?`eco`:`ultra`;t.onQualityModeChange?t.onQualityModeChange(n):t.onQualityModeToggle?t.onQualityModeToggle():e.setQualityMode(n)}),Ht=document.createElement(`button`),Ht.type=`button`,Ht.className=`hud-lang-btn`,Ht.dataset.action=`toggle-lang`,Ut=document.createElement(`span`),Ut.textContent=`中`;let g=document.createElement(`span`);g.textContent=`/`,g.style.opacity=`0.35`,Wt=document.createElement(`span`),Wt.textContent=`EN`,Ht.append(Ut,g,Wt),Ht.addEventListener(`click`,()=>{let t=e.getState().lang;e.setState({lang:t===`zh`?`en`:`zh`})}),Gt=document.createElement(`button`),Gt.type=`button`,Gt.className=`hud-drawer-toggle`,Gt.dataset.action=`toggle-drawer`,Gt.setAttribute(`aria-expanded`,`false`),Gt.setAttribute(`aria-controls`,`hud-controls`),Gt.innerHTML=nc,Gt.addEventListener(`click`,()=>{Kt(!d)}),h.append(Lt,Rt,zt,Ht,Gt),n.append(r,p,Ft,m,h),i.appendChild(n)}let qt=null,Jt=null,Yt=null,Xt=null,Zt=null,Qt=null,$t=null,en=null,tn=null,nn=null,rn=null,an=null,on=null,sn=null,cn=null,ln=null,un=null,dn=null,fn=new Map,pn=new Map,mn=new Map,hn=e=>{f!==e&&(f=e,rn&&(rn.classList.toggle(`is-open`,f),rn.setAttribute(`aria-hidden`,f?`false`:`true`),f||(rn.classList.remove(`is-sheet-dragging`),rn.style.transform=``,rn.style.transition=``)),en&&(en.setAttribute(`aria-expanded`,f?`true`:`false`),en.classList.toggle(`is-active`,f)),I&&fr())},gn=e=>{if(!f||!qt)return;let t=e.target;(!t||!qt.contains(t)&&t!==qe)&&hn(!1)},_n=e=>{f&&e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),hn(!1),en?.focus())};if(l&&typeof document<`u`){qt=document.createElement(`div`),qt.id=`hud-delight`,qt.className=`hud-delight`;let t=document.createElement(`div`);t.className=`hud-delight-bar`,Jt=document.createElement(`button`),Jt.type=`button`,Jt.className=`hud-delight-btn hud-delight-btn--perspective`,Jt.dataset.action=`perspective-toggle`,Jt.setAttribute(`data-perspective-toggle`,``),Jt.setAttribute(`aria-pressed`,`true`),Jt.hidden=e.getState().viewMode!==`interior`,Yt=document.createElement(`span`),Yt.className=`tabular-nums`,Yt.textContent=`3P`,Jt.append(Yt),Jt.addEventListener(`click`,()=>{let t=e.getState().cameraPerspective===`third`?`first`:`third`;e.setCameraPerspective(t)}),Xt=document.createElement(`button`),Xt.type=`button`,Xt.className=`hud-delight-btn hud-delight-btn--tour`,Xt.dataset.action=`cinema-tour`,Xt.setAttribute(`aria-pressed`,`false`),Zt=document.createElement(`span`),Zt.className=`hud-delight-btn__icon`,Zt.setAttribute(`aria-hidden`,`true`),Zt.innerHTML=Sc,Qt=document.createElement(`span`),Qt.className=`hud-delight-btn__label`,Xt.append(Zt,Qt),Xt.addEventListener(`click`,()=>{Ue()}),$t=document.createElement(`button`),$t.type=`button`,$t.className=`hud-delight-btn hud-delight-btn--icon`,$t.dataset.action=`postcard`,$t.innerHTML=wc,$t.addEventListener(`click`,()=>{We()}),en=document.createElement(`button`),en.type=`button`,en.className=`hud-delight-btn hud-delight-btn--discovery`,en.dataset.action=`discovery-popover`,en.setAttribute(`aria-expanded`,`false`),en.setAttribute(`aria-controls`,`discovery-popover`),nn=document.createElement(`span`),nn.className=`discovery-micro-dot`,nn.setAttribute(`aria-hidden`,`true`),tn=document.createElement(`span`),tn.className=`tabular-nums`,tn.textContent=`0 / ${Os}`,en.append(nn,tn),en.addEventListener(`click`,()=>{hn(!f)}),t.append(Jt,Xt,$t,en),rn=document.createElement(`div`),rn.id=`discovery-popover`,rn.className=`discovery-popover`,rn.setAttribute(`role`,`dialog`),rn.setAttribute(`aria-hidden`,`true`),rn.setAttribute(`aria-labelledby`,`discovery-popover-title`);let n=document.createElement(`div`);n.className=`discovery-popover__header`;let r=document.createElement(`div`);r.className=`discovery-popover__titles`,an=document.createElement(`span`),an.id=`discovery-popover-title`,an.className=`discovery-popover__title`,on=document.createElement(`span`),on.className=`discovery-popover__ratio tabular-nums`,r.append(an,on),ln=document.createElement(`button`),ln.type=`button`,ln.className=`telemetry-card__close`,ln.innerHTML=rc,ln.addEventListener(`click`,()=>{hn(!1)}),n.append(r,ln);let i=document.createElement(`div`);i.className=`discovery-popover__progress`,cn=document.createElement(`div`),cn.className=`discovery-popover__progress-fill`,cn.style.width=`0%`,i.appendChild(cn),sn=document.createElement(`p`),sn.className=`discovery-popover__hint`;let a=document.createElement(`div`);a.className=`discovery-popover__body`;for(let e of Ms){let t=document.createElement(`section`);t.className=`discovery-group`,t.dataset.area=e;let n=document.createElement(`div`);n.className=`discovery-group__head`;let r=document.createElement(`span`);r.className=`discovery-group__title`,fn.set(e,r);let i=document.createElement(`span`);i.className=`discovery-group__count tabular-nums`,pn.set(e,i),n.append(r,i),t.appendChild(n);let o=document.createElement(`div`);o.className=`discovery-group__list`;for(let t of Ps[e]){let e=document.createElement(`button`);e.type=`button`,e.className=`discovery-item`,e.dataset.prop=t;let n=document.createElement(`span`);n.className=`discovery-item__check`,n.setAttribute(`aria-hidden`,`true`),n.innerHTML=Tc;let r=document.createElement(`span`);r.className=`discovery-item__name`;let i=document.createElement(`span`);i.className=`discovery-item__inspect`,i.setAttribute(`aria-hidden`,`true`),i.innerHTML=xc,e.append(n,r,i),e.addEventListener(`click`,()=>{Be(t)}),o.appendChild(e),mn.set(t,{btn:e,checkEl:n,nameEl:r})}t.appendChild(o),a.appendChild(t)}un=document.createElement(`div`),un.className=`sheet-drag-handle`,un.setAttribute(`aria-hidden`,`true`),rn.append(un,n,i,sn,a),dn=Pc({sheetEl:rn,scrollEl:a,handleEl:un,headerEl:n,isEnabled:()=>N&&f,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>hn(!1),onDragProgress:nt}),qt.append(t,rn),l.appendChild(qt),document.addEventListener(`pointerdown`,gn,!0),window.addEventListener(`keydown`,_n,!0)}let vn=null,yn=null,bn=new Map,xn=null,Sn=new Map,Cn=null,wn=null,Tn=new Map,En=null,Dn=null,On=null,kn=null,An=null;if(a&&typeof document<`u`){a.textContent=``,vn=document.createElement(`div`),vn.className=`hud-season-bar`,yn=document.createElement(`div`),yn.className=`mob-dock-modes`,yn.setAttribute(`role`,`group`),yn.setAttribute(`aria-label`,`View Mode`),yn.hidden=!N;for(let e of Ns){let n=document.createElement(`button`);n.type=`button`,n.className=`segmented-btn mob-dock-mode-btn`,n.dataset.mobViewMode=e,n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onViewModeChange(e)}),yn.appendChild(n),bn.set(e,n)}xn=document.createElement(`div`),xn.className=`season-pills`,xn.setAttribute(`role`,`group`),xn.setAttribute(`aria-label`,`Seasons`);for(let e of Bn){let n=document.createElement(`button`);n.type=`button`,n.className=`season-btn`,n.dataset.season=e,n.setAttribute(`aria-pressed`,`false`);let r=document.createElement(`span`);r.className=`season-btn__dot`,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`span`);n.append(r,i),n.addEventListener(`click`,()=>{t.onSeasonSelect(e)}),xn.appendChild(n),Sn.set(e,{btn:n,labelEl:i})}let n=document.createElement(`div`);n.className=`season-slider-wrap`,Cn=document.createElement(`input`),Cn.type=`range`,Cn.className=`season-slider`,Cn.min=`0`,Cn.max=`3.99`,Cn.step=`0.01`,Cn.value=`2.00`,Cn.setAttribute(`aria-label`,`Continuous season transition`),Cn.addEventListener(`pointerdown`,()=>{p=!0}),Cn.addEventListener(`pointerup`,()=>{p=!1}),Cn.addEventListener(`pointercancel`,()=>{p=!1}),Cn.addEventListener(`blur`,()=>{p=!1}),Cn.addEventListener(`change`,()=>{p=!1,Cn&&t.onSeasonSlider(Is(Number(Cn.value),0,3.99))}),Cn.addEventListener(`input`,()=>{Cn&&t.onSeasonSlider(Is(Number(Cn.value),0,3.99))}),n.appendChild(Cn);let r=document.createElement(`span`);r.className=`hud-divider`,r.setAttribute(`aria-hidden`,`true`),wn=document.createElement(`div`),wn.className=`room-pills`,wn.setAttribute(`role`,`group`),wn.setAttribute(`aria-label`,`Cabin Areas`);let i=document.createElement(`button`);i.type=`button`,i.className=`room-pill-btn`,i.dataset.room=`exterior`,i.addEventListener(`click`,()=>{t.onExitExterior(),zs()&&Kt(!1)}),wn.appendChild(i),Tn.set(`exterior`,i);for(let n of Ms){let r=document.createElement(`button`);r.type=`button`,r.className=`room-pill-btn`,r.dataset.room=n,r.addEventListener(`click`,()=>{let r=e.getState().viewMode===`interior`;t.onSelectArea(n,r),zs()&&Kt(!1)}),wn.appendChild(r),Tn.set(n,r)}vn.append(yn,xn,n,r,wn),a.appendChild(vn),En=document.createElement(`div`),En.className=`wasd-hint`,En.setAttribute(`aria-hidden`,`true`),En.style.pointerEvents=`none`;let o=e=>{let t=document.createElement(`span`);t.className=`wasd-hint__group`;let n=document.createElement(`kbd`);n.className=`keycap`,n.textContent=e;let r=document.createElement(`span`);return t.append(n,r),En?.appendChild(t),r};Dn=o(`WASD`),On=o(`Drag`),kn=o(`E`),An=o(`Esc`),(document.getElementById(`cabin-main`)??document.body).appendChild(En)}let jn=null,Mn=(e,t,n,r)=>{let i=document.createElement(`button`);return i.type=`button`,i.className=`telemetry-btn`,i.dataset.control=e,i.setAttribute(`aria-pressed`,`false`),i.innerHTML=`${t}<span data-role="btn-text"></span>`,i.addEventListener(`click`,n),r.set(e,i),i},Nn=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-inspect-btn`,n.dataset.inspectProp=e,n.innerHTML=xc,n.addEventListener(`click`,t=>{t.stopPropagation(),Be(e)}),t.push({propName:e,btn:n}),n},Pn=(e,t,n,r,i)=>{let a=document.createElement(`div`);a.className=`telemetry-action-split`;let o=Mn(e,n,r,i.toggleButtons),s=Nn(t,i.inspectButtons);return a.append(o,s),a},Fn=e=>{let t=document.createElement(`a`);t.className=`telemetry-portal-link`,t.href=e.url;let n=document.createElement(`span`);return t.appendChild(n),t.insertAdjacentHTML(`beforeend`,ic),{el:t,labelSpan:n,portal:e}},In=(n,r)=>{let i=fe[n],a=document.createElement(`section`);a.id=`telemetry-card-${n}`,a.className=`telemetry-card`,a.dataset.areaId=n,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,i.labelEn),typeof window<`u`&&window.innerWidth>=768&&(a.style.left=`${Math.max(20,window.innerWidth-360)}px`,a.style.top=`88px`);let o=document.createElement(`div`);o.className=`sheet-drag-handle telemetry-card__sheet-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`header`);s.className=`telemetry-card__header`;let c=document.createElement(`div`);c.style.minWidth=`0`,c.style.flex=`1`;let l=document.createElement(`h2`);l.className=`telemetry-card__zone`,l.textContent=i.labelEn;let d=document.createElement(`p`);d.className=`telemetry-card__sub`,d.style.display=`flex`,d.style.alignItems=`center`,d.style.flexWrap=`wrap`,d.style.gap=`6px`;let f=document.createElement(`span`),p=document.createElement(`span`);p.className=`tabular-nums`,p.style.display=`inline-flex`,p.style.alignItems=`center`,p.style.padding=`2px 7px`,p.style.borderRadius=`9999px`,p.style.fontSize=`11px`,p.style.fontWeight=`500`,p.style.lineHeight=`1.2`,d.append(f,p),c.append(l,d);let g=document.createElement(`button`);g.type=`button`,g.className=`telemetry-card__close`,g.innerHTML=rc,g.addEventListener(`click`,()=>{e.setState({openCardAreaId:null})}),s.append(c,g);let _=document.createElement(`div`);_.className=`telemetry-metrics`;let v=(e,t,n,r,i,a)=>{let o=document.createElement(`div`);o.className=`telemetry-row telemetry-row--${e}`;let s=document.createElement(`div`);s.className=`telemetry-row__top`;let c=document.createElement(`div`);c.className=`telemetry-row__meta`,c.innerHTML=r;let l=document.createElement(`div`);l.className=`telemetry-row__titles`;let u=document.createElement(`h3`);u.className=`telemetry-row__title`,u.textContent=t;let d=document.createElement(`p`);d.className=`telemetry-row__subtitle`,d.textContent=n,l.append(u,d),c.appendChild(l);let f=document.createElement(`div`);f.className=`telemetry-row__reading`;let p=document.createElement(`span`);p.className=`telemetry-row__value tabular-nums`;let m=document.createElement(`span`);m.className=`telemetry-row__mood`,m.setAttribute(`aria-hidden`,`true`),f.append(p,m),s.append(c,f);let h=document.createElement(`div`);h.className=`meter-bar ${e===`temp`?`meter-bar--amber`:`meter-bar--cyan`}`,h.setAttribute(`role`,`meter`),h.setAttribute(`aria-label`,t),h.setAttribute(`aria-valuemin`,String(i)),h.setAttribute(`aria-valuemax`,String(a));let g=[];for(let e=0;e<Ts;e++){let e=document.createElement(`span`);e.className=`meter-dot`,h.appendChild(e),g.push(e)}return o.append(s,h),{row:o,valEl:p,moodEl:m,meter:h,dots:g}},y=v(`temp`,`Temperature`,`Optimally: ${i.optimalTempC[0]}–${i.optimalTempC[1]} °C`,Ys,Es,Ds),b=v(`humidity`,`Humidity`,`Optimally: ${i.optimalHumidityPct[0]}–${i.optimalHumidityPct[1]} %`,Xs,0,100);_.append(y.row,b.row);let x={areaId:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},subNameEl:f,statusBadgeEl:p,closeBtn:g,tempValEl:y.valEl,tempMoodEl:y.moodEl,tempMeterEl:y.meter,tempDots:y.dots,humValEl:b.valEl,humMoodEl:b.moodEl,humMeterEl:b.meter,humDots:b.dots,sliderInput:null,sliderLabelEl:null,sliderPctEl:null,sliderProp:null,isDraggingSlider:!1,toggleButtons:new Map,inspectButtons:[],portalLinks:[],hearthHeadingEl:null,hearthStageBtns:new Map,vinylMoodRowEl:null,vinylMoodBtns:new Map,espressoProgressTrackEl:null,espressoProgressFillEl:null,studyClockHeadingEl:null,studyClockBadgeEl:null,mirrorHeadingEl:null,mirrorModeBtns:new Map,ctaBtn:document.createElement(`button`),ctaLabelSpan:document.createElement(`span`),lastTempMood:null,lastHumMood:null,lastTempCount:-1,lastHumCount:-1,lastCardLang:null,lastWarmHighlight:null,lastSliderPct:-1,lastHearthStage:null,lastVinylMood:null,lastVinylVisible:null,lastEspressoShow:null,lastEspressoReady:null,lastMirrorMode:null},S=null;if(n===`living`||n===`loft`){let e=n===`living`?`Prop_Main_Dimmer`:`Prop_Loft_Blinds`;S=document.createElement(`div`),S.className=`telemetry-row telemetry-row--slider`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`tabular-nums`,o.style.fontWeight=`600`,o.style.color=n===`living`?`var(--color-amber-300)`:`var(--color-cyan-300)`,a.append(o,Nn(e,x.inspectButtons)),r.append(i,a);let s=document.createElement(`input`);s.type=`range`,s.className=`season-slider`,s.min=`0`,s.max=`100`,s.step=`1`,s.style.width=`100%`,s.style.background=n===`living`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`,s.addEventListener(`pointerdown`,()=>{x.isDraggingSlider=!0}),s.addEventListener(`pointerup`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`pointercancel`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`blur`,()=>{x.isDraggingSlider=!1}),s.addEventListener(`input`,()=>{let n=Is(Number(s.value),0,100);o.textContent=`${Math.round(n)}%`,t.onSetPropValue(e,n/100)}),s.addEventListener(`change`,()=>{x.isDraggingSlider=!1;let n=Is(Number(s.value),0,100);t.onSetPropValue(e,n/100)}),S.append(r,s),x.sliderInput=s,x.sliderLabelEl=i,x.sliderPctEl=o,x.sliderProp=e}let C=document.createElement(`div`);if(C.className=`telemetry-card__actions`,n===`living`){let e=document.createElement(`div`);e.className=`telemetry-segment-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=sc;let i=document.createElement(`span`);r.appendChild(i),x.hearthHeadingEl=i,n.append(r,Nn(`Prop_Fireplace`,x.inspectButtons));let a=document.createElement(`div`);a.className=`telemetry-segmented`,a.setAttribute(`role`,`group`);for(let e of ks){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-seg-btn`,t.dataset.hearthStage=String(e),t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{Ve(e)}),a.appendChild(t),x.hearthStageBtns.set(e,t)}e.append(n,a),C.appendChild(e);let o=document.createElement(`div`);o.className=`telemetry-vinyl-block`,o.appendChild(Pn(`vinyl`,`Prop_Vinyl_Player`,cc,()=>t.onTriggerProp(`Prop_Vinyl_Player`),x));let s=document.createElement(`div`);s.className=`telemetry-mood-chips`,s.setAttribute(`role`,`group`);for(let e of As){let t=document.createElement(`button`);t.type=`button`,t.className=`telemetry-chip-btn`,t.dataset.vinylMood=e,t.setAttribute(`aria-pressed`,`false`),t.addEventListener(`click`,()=>{He(e)}),s.appendChild(t),x.vinylMoodBtns.set(e,t)}x.vinylMoodRowEl=s,o.appendChild(s),C.appendChild(o),C.appendChild(Pn(`atrium-pendant`,`Prop_Atrium_Pendant`,uc,()=>t.onTriggerProp(`Prop_Atrium_Pendant`),x));let c=document.createElement(`div`);c.className=`telemetry-espresso-block`;let l=Pn(`espresso`,`Prop_Espresso_Bar`,dc,()=>t.onTriggerProp(`Prop_Espresso_Bar`),x),u=document.createElement(`div`);u.className=`espresso-progress-track`,u.setAttribute(`role`,`progressbar`),u.setAttribute(`aria-valuemin`,`0`),u.setAttribute(`aria-valuemax`,`100`),u.setAttribute(`aria-valuenow`,`0`);let d=document.createElement(`div`);d.className=`espresso-progress-fill`,u.appendChild(d),x.espressoProgressTrackEl=u,x.espressoProgressFillEl=d,c.append(l,u),C.appendChild(c)}else if(n===`study`){let e=document.createElement(`div`);e.className=`telemetry-clock-block`;let n=document.createElement(`div`);n.className=`telemetry-block-head`;let r=document.createElement(`span`);r.className=`telemetry-block-head__label`,r.innerHTML=fc;let i=document.createElement(`span`);r.appendChild(i),x.studyClockHeadingEl=i;let a=document.createElement(`div`);a.className=`telemetry-block-head__right`;let o=document.createElement(`span`);o.className=`telemetry-clock-badge tabular-nums`,o.textContent=Ws(new Date),x.studyClockBadgeEl=o,a.append(o,Nn(`Prop_Wall_Clock`,x.inspectButtons)),n.append(r,a);let s=Mn(`clock-sweep`,fc,()=>t.onTriggerProp(`Prop_Wall_Clock`),x.toggleButtons);s.classList.add(`telemetry-btn--compact`),e.append(n,s),C.appendChild(e),C.appendChild(Pn(`desk-lamp`,`Prop_Desk_Lamp`,lc,()=>t.onTriggerProp(`Prop_Desk_Lamp`),x));let c=document.createElement(`div`);c.className=`telemetry-portal-row`;for(let e of K.Prop_Study_PC.portals){let t=Fn(e);x.portalLinks.push(t),c.appendChild(t.el)}c.appendChild(Nn(`Prop_Study_PC`,x.inspectButtons)),C.appendChild(c)}else if(n===`loft`){C.append(Pn(`bedside-lamp`,`Prop_Bedside_Lamp`,lc,()=>t.onTriggerProp(`Prop_Bedside_Lamp`),x),Pn(`pill-status`,`Prop_Pill_Box`,gc,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday),x),Pn(`terrace-tub-loft`,`Prop_Terrace_Tub`,mc,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x));for(let e of K.Prop_Pill_Box.portals){let t=Fn(e);x.portalLinks.push(t),C.appendChild(t.el)}}else if(n===`wellness`){let n=document.createElement(`div`);n.className=`telemetry-segment-block`;let r=document.createElement(`div`);r.className=`telemetry-block-head`;let i=document.createElement(`span`);i.className=`telemetry-block-head__label`,i.innerHTML=pc;let a=document.createElement(`span`);i.appendChild(a),x.mirrorHeadingEl=a,r.append(i,Nn(`Prop_Wellness_Mirror`,x.inspectButtons));let o=document.createElement(`div`);o.className=`telemetry-segmented`,o.setAttribute(`role`,`group`);for(let e of js){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.mirrorMode=String(e),n.setAttribute(`aria-pressed`,`false`),n.addEventListener(`click`,()=>{t.onSetPropValue(`Prop_Wellness_Mirror`,e)}),o.appendChild(n),x.mirrorModeBtns.set(e,n)}n.append(r,o),C.appendChild(n),C.appendChild(Pn(`workout-log`,`Prop_Dumbbells`,_c,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged),x));for(let e of K.Prop_Dumbbells.portals){let t=Fn(e);x.portalLinks.push(t),C.appendChild(t.el)}}else n===`deck`&&C.append(Pn(`terrace-tub`,`Prop_Terrace_Tub`,mc,()=>t.onTriggerProp(`Prop_Terrace_Tub`),x),Pn(`string-lights`,`Prop_String_Lights`,hc,()=>t.onTriggerProp(`Prop_String_Lights`),x),Pn(`patio-door`,`Prop_Patio_Door`,vc,()=>t.onTriggerProp(`Prop_Patio_Door`),x),Pn(`garden-lights`,`Prop_Garden_Lights`,bc,()=>t.onTriggerProp(`Prop_Garden_Lights`),x),Pn(`sync-weather`,`Prop_Weather_Station`,yc,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),fr(),h!==null&&typeof window<`u`&&window.clearTimeout(h),typeof window<`u`&&(h=window.setTimeout(()=>{h=null,u||fr()},2650))},x));return x.ctaBtn.type=`button`,x.ctaBtn.className=`telemetry-btn telemetry-portal-link--primary`,x.ctaBtn.style.flex=`1 0 100%`,x.ctaBtn.innerHTML=oc,x.ctaBtn.appendChild(x.ctaLabelSpan),x.ctaBtn.addEventListener(`click`,()=>{let r=e.getState();r.viewMode===`interior`&&r.activeAreaId===n?t.onExitExterior():t.onSelectArea(n,!0)}),C.appendChild(x.ctaBtn),a.append(o,s,_),S&&a.appendChild(S),a.appendChild(C),x.disposeSwipe=Pc({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>N,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{e.setState({openCardAreaId:null})},onDragProgress:nt}),Rn(x,r),x},Ln=(e,t,n)=>{if(!e)return;let r=R.get(e);r||(r={span:e.querySelector(`[data-role="btn-text"]`),text:``,active:null},R.set(e,r)),r.span&&r.text!==t&&(r.span.textContent=t,r.text=t),r.active!==n&&(r.active=n,e.classList.toggle(`is-active`,n),e.setAttribute(`aria-pressed`,n?`true`:`false`))},Rn=(e,t)=>{let{areaId:n}=e,i=fe[n],a=t.areas[n],o=Ls(t),s=t.lang===`zh`,c=e.lastCardLang!==t.lang;if(c){let t=i.floorLevel===1?s?`2F 閣樓`:`Level 2`:n===`deck`?s?`戶外`:`Outdoor`:s?`1F 地面`:`Level 1`,r=s?`${i.labelZh} · ${t}`:t;e.subNameEl.textContent!==r&&(e.subNameEl.textContent=r)}let l=`${a.tempC.toFixed(1)}°C`,u=s?a.statusTextZh:a.statusTextEn,d=`${u.split(` · `)[0]??u} · ${Math.round(a.tempC)}°C`;e.statusBadgeEl.textContent!==d&&(e.statusBadgeEl.textContent=d);let f=n===`living`&&(o.hearthStage>0||o.atriumPendantOn||o.espressoBrewing)||n===`deck`&&(t.gardenLightsOn||o.stringLightsOn||o.terraceTubOn)||n===`loft`&&(t.bedsideLampOn||o.terraceTubOn)||n===`wellness`&&o.wellnessMirrorMode===1||n===`study`&&t.deskLampOn;if(e.lastWarmHighlight!==f&&(e.lastWarmHighlight=f,e.statusBadgeEl.style.background=f?`rgba(245, 158, 11, 0.14)`:`rgba(45, 212, 191, 0.12)`,e.statusBadgeEl.style.border=f?`1px solid rgba(245, 158, 11, 0.30)`:`1px solid rgba(45, 212, 191, 0.28)`,e.statusBadgeEl.style.color=f?`var(--color-amber-300)`:`var(--color-cyan-300)`),c){e.closeBtn.setAttribute(`aria-label`,s?`關閉資訊卡`:`Close card`),e.sheetHandleEl.title=Oc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`);let n=Oc(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`);for(let r of e.inspectButtons){let e=`${n} · ${ws(r.propName,t.lang)}`;r.btn.setAttribute(`aria-label`,e),r.btn.title=e}}e.tempValEl.textContent!==l&&(e.tempValEl.textContent=l,e.tempMeterEl.setAttribute(`aria-valuenow`,a.tempC.toFixed(1)));let p=Gs(a.tempC,i.optimalTempC,2.5);p!==e.lastTempMood&&(e.tempMoodEl.innerHTML=Zs(p),e.lastTempMood=p);let h=Ks(a.tempC,Es,Ds);if(h!==e.lastTempCount){for(let t=0;t<Ts;t++)e.tempDots[t]?.classList.toggle(`is-active`,t<h);e.lastTempCount=h}let g=`${Math.round(a.humidityPct)}%`;e.humValEl.textContent!==g&&(e.humValEl.textContent=g,e.humMeterEl.setAttribute(`aria-valuenow`,String(Math.round(a.humidityPct))));let _=Gs(a.humidityPct,i.optimalHumidityPct,10);_!==e.lastHumMood&&(e.humMoodEl.innerHTML=Zs(_),e.lastHumMood=_);let v=Ks(a.humidityPct,0,100);if(v!==e.lastHumCount){for(let t=0;t<Ts;t++)e.humDots[t]?.classList.toggle(`is-active`,t<v);e.lastHumCount=v}if(e.sliderInput&&e.sliderLabelEl&&e.sliderPctEl&&e.sliderProp){let n=e.sliderProp===`Prop_Main_Dimmer`;if(c){let t=n?s?`室內暖光調光`:`Warm Lights Dimmer`:s?`電動雪松百葉簾`:`Motorized Blinds`;e.sliderLabelEl.textContent=t,e.sliderInput.setAttribute(`aria-label`,t)}let r=Math.round((n?t.mainLightDimmer:t.loftBlindsOpen)*100);!e.isDraggingSlider&&e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}if(n===`living`){if(c&&e.hearthHeadingEl&&(e.hearthHeadingEl.textContent=ws(`Prop_Fireplace`,t.lang)),e.lastHearthStage!==o.hearthStage||c){e.lastHearthStage=o.hearthStage;for(let[n,r]of e.hearthStageBtns){let e=o.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),c&&(r.textContent=ys(n,t.lang))}}let n=!!(t.vinylPlaying||t.audioEnabled);if(Ln(e.toggleButtons.get(`vinyl`),n?s?`黑膠播放中`:`Vinyl Playing`:s?`黑膠音效`:`Vinyl Soundscape`,n),e.vinylMoodRowEl&&e.lastVinylVisible!==n&&(e.lastVinylVisible=n,e.vinylMoodRowEl.classList.toggle(`is-visible`,n),e.vinylMoodRowEl.hidden=!n),e.lastVinylMood!==o.vinylMood||c){e.lastVinylMood=o.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=o.vinylMood===n;if(r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=bs(n,t.lang);r.textContent=!s&&n===`rain`?`Rain`:!s&&n===`lofi`?`Lo-Fi`:e,r.title=e}}}Ln(e.toggleButtons.get(`atrium-pendant`),o.atriumPendantOn?s?`中庭吊燈：亮起`:`Pendant On`:s?`中庭麻布吊燈`:`Pendant Off`,o.atriumPendantOn);let i=Math.round(o.espressoBrewProgress*100),a=o.espressoBrewing?`${Oc(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${i}%`:o.espressoCupReady?Oc(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Oc(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Ln(e.toggleButtons.get(`espresso`),a,o.espressoBrewing||o.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=o.espressoBrewing||o.espressoCupReady,n=o.espressoCupReady&&!o.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==n&&(e.lastEspressoReady=n,e.espressoProgressTrackEl.classList.toggle(`is-ready`,n));let r=o.espressoBrewing?i:o.espressoCupReady?100:0,a=`${r}%`;e.espressoProgressFillEl.style.width!==a&&(e.espressoProgressFillEl.style.width=a,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(r)))}}else if(n===`study`)c&&e.studyClockHeadingEl&&(e.studyClockHeadingEl.textContent=ws(`Prop_Wall_Clock`,t.lang)),e.studyClockBadgeEl&&A&&e.studyClockBadgeEl.textContent!==A&&(e.studyClockBadgeEl.textContent=A),Ln(e.toggleButtons.get(`clock-sweep`),Ss(o.clockSmoothSweep,t.lang),o.clockSmoothSweep),Ln(e.toggleButtons.get(`desk-lamp`),t.deskLampOn?s?`書檯燈：亮起`:`Desk Lamp On`:s?`開啟書檯燈`:`Desk Lamp Off`,t.deskLampOn);else if(n===`loft`)Ln(e.toggleButtons.get(`bedside-lamp`),t.bedsideLampOn?s?`床頭燈：亮起`:`Bedside Lamp On`:s?`開啟床頭燈`:`Bedside Lamp Off`,t.bedsideLampOn),Ln(e.toggleButtons.get(`pill-status`),t.pillTakenToday?s?`今日已服藥 ✓`:`Dose Taken ✓`:s?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday),Ln(e.toggleButtons.get(`terrace-tub-loft`),o.terraceTubOn?s?`檜木湯池：暖蒸氣`:`Hinoki Tub · Warm`:s?`開啟檜木湯池`:`Hinoki Tub · Off`,o.terraceTubOn);else if(n===`wellness`){if(c&&e.mirrorHeadingEl&&(e.mirrorHeadingEl.textContent=ws(`Prop_Wellness_Mirror`,t.lang)),e.lastMirrorMode!==o.wellnessMirrorMode||c){e.lastMirrorMode=o.wellnessMirrorMode;for(let[n,r]of e.mirrorModeBtns){let e=o.wellnessMirrorMode===n;if(r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),c){let e=xs(n,t.lang);r.textContent=!s&&n===1?`3000K`:!s&&n===2?`5200K`:e,r.title=e}}}Ln(e.toggleButtons.get(`workout-log`),t.workoutSessionLogged?s?`今日已訓練 ✓`:`Workout Logged ✓`:s?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged)}else if(n===`deck`){Ln(e.toggleButtons.get(`terrace-tub`),o.terraceTubOn?s?`檜木湯池：蒸氣開`:`Hinoki Tub · Steam`:s?`檜木溫泉湯池`:`Hinoki Tub · Off`,o.terraceTubOn),Ln(e.toggleButtons.get(`string-lights`),o.stringLightsOn?s?`愛迪生燈串：亮起`:`String Lights On`:s?`點亮露台燈串`:`String Lights Off`,o.stringLightsOn),Ln(e.toggleButtons.get(`patio-door`),t.patioDoorOpen?s?`關上露台門`:`Close Patio Door`:s?`打開露台門`:`Open Patio Door`,t.patioDoorOpen),Ln(e.toggleButtons.get(`garden-lights`),t.gardenLightsOn?s?`庭園燈：亮起`:`Uplights On`:s?`點亮庭園燈`:`Uplights Off`,t.gardenLightsOn);let n=m>0&&Date.now()<m;Ln(e.toggleButtons.get(`sync-weather`),n?s?`已同步香港天氣 ✓`:`HK Weather Synced ✓`:s?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}if(c)for(let t of e.portalLinks){let e=s?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}let y=t.viewMode===`interior`&&t.activeAreaId===n?s?`返回室外全景`:`Exit to Exterior`:s?`進入此區 · Enter Room`:`Enter Room`;e.ctaLabelSpan.textContent!==y&&(e.ctaLabelSpan.textContent=y),e.lastCardLang=t.lang},zn=null,Vn=!1,Hn=null;if(typeof document<`u`){let e=document.getElementById(`prop-inspector-root`);e instanceof HTMLDivElement?zn=e:l&&(zn=document.createElement(`div`),zn.id=`prop-inspector-root`,zn.className=`prop-inspector-root`,zn.setAttribute(`aria-live`,`polite`),l.appendChild(zn),Vn=!0)}let Un=(n,r)=>{let i=K[n],a=document.createElement(`div`);a.className=`prop-inspector`,a.dataset.prop=n,a.setAttribute(`role`,`region`);let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`div`);s.className=`prop-inspector__header`;let c=document.createElement(`div`);c.className=`prop-inspector__title-group`;let l=document.createElement(`span`);l.className=`prop-inspector__zone`;let u=document.createElement(`span`);u.className=`prop-inspector__title`,c.append(l,u);let d=document.createElement(`button`);d.type=`button`,d.className=`prop-inspector__close`,d.dataset.action=`close-inspector`,d.innerHTML=ac;let f=document.createElement(`span`),p=document.createElement(`kbd`);p.className=`keycap prop-inspector__esc`,p.textContent=`Esc`,d.append(f,p),d.addEventListener(`click`,()=>{Be(null)}),s.append(c,d);let h=document.createElement(`div`);h.className=`prop-inspector__controls`;let g={propName:n,rootEl:a,sheetHandleEl:o,disposeSwipe:()=>{},zoneBadgeEl:l,titleEl:u,closeBtn:d,closeLabelEl:f,hearthBtns:new Map,vinylMoodBtns:new Map,mirrorBtns:new Map,clockSweepBtns:new Map,clockReadoutEl:null,primaryActionBtn:null,espressoProgressTrackEl:null,espressoProgressFillEl:null,sliderInput:null,sliderPctEl:null,isDraggingSlider:!1,weatherReadoutEl:null,portalLinks:[],lastLang:null,lastHearthStage:null,lastVinylMood:null,lastMirrorMode:null,lastClockSweep:null,lastEspressoShow:null,lastEspressoReady:null,lastSliderPct:-1},_=(e,t)=>{let n=document.createElement(`button`);return n.type=`button`,n.className=`telemetry-btn prop-inspector__btn`,n.innerHTML=`${e}<span data-role="btn-text"></span>`,n.addEventListener(`click`,t),g.primaryActionBtn=n,n};if(n===`Prop_Fireplace`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let t of ks){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-seg-btn`,n.dataset.hearthStage=String(t),n.addEventListener(`click`,()=>Ve(t)),e.appendChild(n),g.hearthBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Vinyl_Player`){h.appendChild(_(cc,()=>t.onTriggerProp(`Prop_Vinyl_Player`)));let e=document.createElement(`div`);e.className=`telemetry-mood-chips is-visible prop-inspector__chips`,e.setAttribute(`role`,`group`);for(let t of As){let n=document.createElement(`button`);n.type=`button`,n.className=`telemetry-chip-btn`,n.dataset.vinylMood=t,n.addEventListener(`click`,()=>He(t)),e.appendChild(n),g.vinylMoodBtns.set(t,n)}h.appendChild(e)}else if(n===`Prop_Espresso_Bar`){h.appendChild(_(dc,()=>t.onTriggerProp(`Prop_Espresso_Bar`)));let e=document.createElement(`div`);e.className=`espresso-progress-track prop-inspector__progress`,e.setAttribute(`role`,`progressbar`),e.setAttribute(`aria-valuemin`,`0`),e.setAttribute(`aria-valuemax`,`100`);let n=document.createElement(`div`);n.className=`espresso-progress-fill`,e.appendChild(n),g.espressoProgressTrackEl=e,g.espressoProgressFillEl=n,h.appendChild(e)}else if(n===`Prop_Wellness_Mirror`){let e=document.createElement(`div`);e.className=`telemetry-segmented prop-inspector__segmented`,e.setAttribute(`role`,`group`);for(let n of js){let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.dataset.mirrorMode=String(n),r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wellness_Mirror`,n)),e.appendChild(r),g.mirrorBtns.set(n,r)}h.appendChild(e)}else if(n===`Prop_Wall_Clock`){let e=document.createElement(`span`);e.className=`prop-inspector__clock-readout tabular-nums`,e.textContent=Ws(new Date,!0),g.clockReadoutEl=e;let n=document.createElement(`div`);n.className=`telemetry-segmented prop-inspector__segmented`,n.setAttribute(`role`,`group`);let r=document.createElement(`button`);r.type=`button`,r.className=`telemetry-seg-btn`,r.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!0));let i=document.createElement(`button`);i.type=`button`,i.className=`telemetry-seg-btn`,i.addEventListener(`click`,()=>t.onSetPropValue(`Prop_Wall_Clock`,!1)),n.append(r,i),g.clockSweepBtns.set(`sweep`,r),g.clockSweepBtns.set(`tick`,i),h.append(e,n)}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){let e=document.createElement(`div`);e.className=`prop-inspector__slider-wrap`;let r=document.createElement(`input`);r.type=`range`,r.className=`season-slider`,r.min=`0`,r.max=`100`,r.step=`1`,r.style.flex=`1`,r.style.background=n===`Prop_Main_Dimmer`?`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(245,158,11,0.88))`:`linear-gradient(90deg, rgba(255,255,255,0.12), rgba(45,212,191,0.85))`;let i=document.createElement(`span`);i.className=`prop-inspector__slider-pct tabular-nums`,r.addEventListener(`pointerdown`,()=>{g.isDraggingSlider=!0}),r.addEventListener(`pointerup`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`pointercancel`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`blur`,()=>{g.isDraggingSlider=!1}),r.addEventListener(`input`,()=>{let e=Is(Number(r.value),0,100);i.textContent=`${Math.round(e)}%`,t.onSetPropValue(n,e/100)}),r.addEventListener(`change`,()=>{g.isDraggingSlider=!1;let e=Is(Number(r.value),0,100);t.onSetPropValue(n,e/100)}),g.sliderInput=r,g.sliderPctEl=i,e.append(r,i),h.appendChild(e)}else if(n===`Prop_Weather_Station`){let e=document.createElement(`span`);e.className=`prop-inspector__weather tabular-nums`,g.weatherReadoutEl=e,h.append(e,_(yc,()=>{m=Date.now()+2600,t.onSyncLiveWeather(),fr()}))}else if(i.portals.length>0){n===`Prop_Pill_Box`?h.appendChild(_(gc,()=>t.onSetPropValue(`Prop_Pill_Box`,!e.getState().pillTakenToday))):n===`Prop_Dumbbells`&&h.appendChild(_(_c,()=>t.onSetPropValue(`Prop_Dumbbells`,!e.getState().workoutSessionLogged)));for(let e of i.portals){let t=Fn(e);t.el.classList.add(`telemetry-portal-link--primary`,`prop-inspector__portal`),g.portalLinks.push(t),h.appendChild(t.el)}}else{let e={Prop_Front_Door:vc,Prop_Patio_Door:vc,Prop_Desk_Lamp:lc,Prop_Bedside_Lamp:lc,Prop_Garden_Lights:bc,Prop_Atrium_Pendant:uc,Prop_Terrace_Tub:mc,Prop_String_Lights:hc};h.appendChild(_(e[n]??bc,()=>t.onTriggerProp(n)))}return a.append(o,s,h),g.disposeSwipe=Pc({sheetEl:a,scrollEl:a,handleEl:o,headerEl:s,isEnabled:()=>N,isReducedMotion:()=>e.getState().reducedMotion,onDismiss:()=>{Be(null)}}),Wn(g,r),g},Wn=(e,t)=>{let{propName:n}=e,i=K[n],a=Ls(t),o=t.lang===`zh`,s=e.lastLang!==t.lang;if(s){let a=ws(n,t.lang);e.zoneBadgeEl.textContent=jc(i.areaId,t.lang,r),e.titleEl.textContent=a,e.rootEl.setAttribute(`aria-label`,`${Oc(r,`delight.inspect`,t.lang,`近距檢視`,`Inspect`)}: ${a}`),e.closeLabelEl.textContent=Oc(r,`delight.return`,t.lang,`返回`,`Return`),e.closeBtn.setAttribute(`aria-label`,o?`結束近距檢視並返回 (Esc)`:`Exit prop inspector (Esc)`),e.sheetHandleEl.title=Oc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)}if(n===`Prop_Fireplace`){if(e.lastHearthStage!==a.hearthStage||s){e.lastHearthStage=a.hearthStage;for(let[n,r]of e.hearthBtns){let e=a.hearthStage===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n>0),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=ys(n,t.lang))}}}else if(n===`Prop_Vinyl_Player`){let n=!!(t.vinylPlaying||t.audioEnabled);if(Ln(e.primaryActionBtn??void 0,n?o?`暫停黑膠`:`Pause Vinyl`:o?`播放黑膠`:`Play Vinyl`,n),e.lastVinylMood!==a.vinylMood||s){e.lastVinylMood=a.vinylMood;for(let[n,r]of e.vinylMoodBtns){let e=a.vinylMood===n;r.classList.toggle(`is-active`,e),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=bs(n,t.lang))}}}else if(n===`Prop_Espresso_Bar`){let n=Math.round(a.espressoBrewProgress*100),i=a.espressoBrewing?`${Oc(r,`espresso.brewing`,t.lang,`沖煮中...`,`Brewing...`)} ${n}%`:a.espressoCupReady?Oc(r,`espresso.ready`,t.lang,`熱咖啡已備好`,`Fresh Cup Ready`):Oc(r,`espresso.brew`,t.lang,`沖煮特濃咖啡`,`Brew Espresso`);if(Ln(e.primaryActionBtn??void 0,i,a.espressoBrewing||a.espressoCupReady),e.espressoProgressTrackEl&&e.espressoProgressFillEl){let t=a.espressoBrewing||a.espressoCupReady,r=a.espressoCupReady&&!a.espressoBrewing;e.lastEspressoShow!==t&&(e.lastEspressoShow=t,e.espressoProgressTrackEl.classList.toggle(`is-visible`,t)),e.lastEspressoReady!==r&&(e.lastEspressoReady=r,e.espressoProgressTrackEl.classList.toggle(`is-ready`,r));let i=a.espressoBrewing?n:a.espressoCupReady?100:0,o=`${i}%`;e.espressoProgressFillEl.style.width!==o&&(e.espressoProgressFillEl.style.width=o,e.espressoProgressTrackEl.setAttribute(`aria-valuenow`,String(i)))}}else if(n===`Prop_Wellness_Mirror`){if(e.lastMirrorMode!==a.wellnessMirrorMode||s){e.lastMirrorMode=a.wellnessMirrorMode;for(let[n,r]of e.mirrorBtns){let e=a.wellnessMirrorMode===n;r.classList.toggle(`is-active`,e),r.classList.toggle(`is-amber`,e&&n===1),r.classList.toggle(`is-cyan`,e&&n===2),r.setAttribute(`aria-pressed`,e?`true`:`false`),s&&(r.textContent=xs(n,t.lang))}}}else if(n===`Prop_Wall_Clock`){if(e.clockReadoutEl){let t=String(Math.floor(Date.now()/1e3));(t!==M||s)&&(M=t,e.clockReadoutEl.textContent=`HK ${Ws(new Date,!0)}`)}let n=e.clockSweepBtns.get(`sweep`),r=e.clockSweepBtns.get(`tick`);n&&r&&(e.lastClockSweep!==a.clockSmoothSweep||s)&&(e.lastClockSweep=a.clockSmoothSweep,n.classList.toggle(`is-active`,a.clockSmoothSweep),n.classList.toggle(`is-cyan`,a.clockSmoothSweep),n.setAttribute(`aria-pressed`,a.clockSmoothSweep?`true`:`false`),r.classList.toggle(`is-active`,!a.clockSmoothSweep),r.classList.toggle(`is-amber`,!a.clockSmoothSweep),r.setAttribute(`aria-pressed`,a.clockSmoothSweep?`false`:`true`),s&&(n.textContent=Ss(!0,t.lang),r.textContent=Ss(!1,t.lang)))}else if(n===`Prop_Main_Dimmer`||n===`Prop_Loft_Blinds`){if(e.sliderInput&&e.sliderPctEl&&!e.isDraggingSlider){let r=Math.round((n===`Prop_Main_Dimmer`?t.mainLightDimmer:t.loftBlindsOpen)*100);e.lastSliderPct!==r&&(e.lastSliderPct=r,e.sliderInput.value=String(r),e.sliderPctEl.textContent=`${r}%`)}}else if(n===`Prop_Weather_Station`){if(e.weatherReadoutEl){let n=`${o?t.weather.locationZh:t.weather.locationEn} · ${Math.round(t.weather.tempC)}°C · ${Math.round(t.weather.humidityPct)}%`;e.weatherReadoutEl.textContent!==n&&(e.weatherReadoutEl.textContent=n)}let n=m>0&&Date.now()<m;Ln(e.primaryActionBtn??void 0,n?o?`已同步 ✓`:`Synced ✓`:o?`同步香港即時天氣`:`Sync Live HK Weather`,n||t.weather.source===`open-meteo`)}else if(i.portals.length>0){if(n===`Prop_Pill_Box`?Ln(e.primaryActionBtn??void 0,t.pillTakenToday?o?`今日已服藥 ✓`:`Dose Taken ✓`:o?`標記今日服藥`:`Mark Dose Taken`,t.pillTakenToday):n===`Prop_Dumbbells`&&Ln(e.primaryActionBtn??void 0,t.workoutSessionLogged?o?`今日已訓練 ✓`:`Workout Logged ✓`:o?`記錄今日訓練`:`Log Workout`,t.workoutSessionLogged),s)for(let t of e.portalLinks){let e=o?t.portal.labelZh:t.portal.labelEn;t.labelSpan.textContent!==e&&(t.labelSpan.textContent=e)}}else if(e.primaryActionBtn){let r={Prop_Front_Door:t.frontDoorOpen,Prop_Patio_Door:t.patioDoorOpen,Prop_Desk_Lamp:t.deskLampOn,Prop_Bedside_Lamp:t.bedsideLampOn,Prop_Garden_Lights:t.gardenLightsOn,Prop_Atrium_Pendant:a.atriumPendantOn,Prop_Terrace_Tub:a.terraceTubOn,Prop_String_Lights:a.stringLightsOn};Ln(e.primaryActionBtn,Nc(n,t),!!r[n])}e.lastLang=t.lang},Gn=e=>{if(!zn||typeof document>`u`)return;let t=Ls(e).inspectingProp,n=t!==null;re!==n&&(re=n,document.body.classList.toggle(`has-prop-inspector`,n)),t?(le!==!0&&(le=!0,zn.classList.add(`is-open`)),!Hn||Hn.propName!==t?(Hn&&(Hn.disposeSwipe(),Hn.rootEl.remove()),Hn=Un(t,e),zn.appendChild(Hn.rootEl)):Wn(Hn,e)):(Hn&&=(Hn.disposeSwipe(),Hn.rootEl.remove(),null),le!==!1&&(le=!1,zn.classList.remove(`is-open`)))},Kn=null,qn=null,Jn=null,Yn=null,Xn=``,Zn=0,Qn=e=>{if(!s||typeof document>`u`)return;let n=e,i=N&&(e.openCardAreaId!==null||f),a=e.portalModalProp===null&&(n.inspectingProp??null)===null&&!i?e.nearbyProp:null;if(!a){Kn&&(Kn.remove(),Kn=null,qn=null,Jn=null),Yn=null,Xn=``;return}Kn||(Kn=document.createElement(`button`),Kn.type=`button`,Kn.className=`prompt-pill`,Kn.addEventListener(`pointerdown`,e=>{e.stopPropagation(),e.pointerType===`touch`&&Yn&&(Zn=performance.now(),t.onTriggerProp(Yn))}),Kn.addEventListener(`click`,e=>{e.stopPropagation(),performance.now()-Zn<450||Yn&&t.onTriggerProp(Yn)}),qn=document.createElement(`span`),qn.className=`prompt-pill__key prompt-key`,qn.setAttribute(`aria-hidden`,`true`),Jn=document.createElement(`span`),Jn.className=`prompt-pill__text`,Kn.append(qn,Jn),s.appendChild(Kn)),Yn=a;let o=Nc(a,e);qn&&qn.textContent!==`E`&&(qn.textContent=`E`),Jn&&Jn.textContent!==o&&(Jn.textContent=o);let c=P||N?`${Oc(r,`mobile.tapToInteract`,e.lang,`輕點互動`,`Tap to interact`)} · ${o}`:`[E] ${o}`;Xn!==c&&(Xn=c,Kn.setAttribute(`aria-label`,c))},$n=null,er=null,tr=null,nr=null,rr=null,ir=()=>{e.getState().portalModalProp!==null&&e.setState({portalModalProp:null})},ar=e=>{if($n&&rr){if(e.key===`Escape`)e.preventDefault(),e.stopPropagation(),ir();else if(e.key===`Tab`){let t=rr.querySelector(`.portal-modal`);if(!t)return;let n=Array.from(t.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`));if(n.length===0)return;let r=n[0],i=n[n.length-1],a=document.activeElement;e.shiftKey?a!==r&&t.contains(a)||(e.preventDefault(),i.focus()):a!==i&&t.contains(a)||(e.preventDefault(),r.focus())}}},or=e=>{if(!nr||!$n)return;let t=e.lang===`zh`;$n===`Prop_Pill_Box`?(nr.textContent=e.pillTakenToday?t?`今日已服藥 ✓`:`Dose Taken Today ✓`:t?`標記今日已服藥`:`Mark Dose Taken`,nr.setAttribute(`aria-pressed`,e.pillTakenToday?`true`:`false`)):$n===`Prop_Dumbbells`&&(nr.textContent=e.workoutSessionLogged?t?`今日已記錄訓練 ✓`:`Workout Logged ✓`:t?`記錄今日訓練`:`Log Workout Session`,nr.setAttribute(`aria-pressed`,e.workoutSessionLogged?`true`:`false`))},sr=n=>{if(!c||typeof document>`u`)return;let r=n.portalModalProp;if(!r){if($n!==null){$n=null,er=null,nr=null,rr=null,c.classList.remove(`is-open`),c.textContent=``,window.removeEventListener(`keydown`,ar,!0);let e=tr;tr=null,e&&e.isConnected&&e.focus()}return}if($n===r&&er===n.lang){or(n);return}$n===null&&(tr=document.activeElement instanceof HTMLElement?document.activeElement:null,window.addEventListener(`keydown`,ar,!0)),$n=r,er=n.lang,nr=null;let i=K[r],a=fe[i.areaId],o=n.lang===`zh`;c.textContent=``,c.classList.add(`is-open`);let s=document.createElement(`div`);s.className=`portal-modal-backdrop`,s.addEventListener(`click`,e=>{e.target===s&&ir()}),rr=s;let l=document.createElement(`div`);l.className=`portal-modal`,l.style.overflow=`hidden`,l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`),l.setAttribute(`aria-labelledby`,`portal-modal-title`),l.setAttribute(`aria-describedby`,`portal-modal-desc`);let u=document.createElement(`div`);u.style.maxHeight=`calc(min(86dvh, 640px) - 48px)`,u.style.overflowY=`auto`,u.style.overflowX=`hidden`,u.style.padding=`6px`,u.style.margin=`-6px`;let d=document.createElement(`header`);d.className=`portal-modal__header`;let f=document.createElement(`div`),p=document.createElement(`p`);p.className=`portal-modal__eyebrow`,p.textContent=o?`${a.labelZh} · ChillPark 應用入口`:`${a.labelEn} · ChillPark Ecosystem`;let m=document.createElement(`h2`);m.id=`portal-modal-title`,m.className=`portal-modal__title`,m.textContent=ws(r,n.lang),f.append(p,m);let h=document.createElement(`button`);h.type=`button`,h.className=`portal-modal__close`,h.setAttribute(`aria-label`,o?`關閉視窗`:`Close portal`),h.innerHTML=rc,h.addEventListener(`click`,ir),d.append(f,h);let g=document.createElement(`p`);g.id=`portal-modal-desc`,g.className=`portal-modal__desc`,g.textContent=r===`Prop_Study_PC`?o?`透過書房雙螢幕工作站，快速前往 ChillPark 主頁或開啟 1TakePass 學車筆試練習。`:`Launch directly from the Nordic study desk to the ChillPark studio hub or 1TakePass HK driving exam trainer.`:r===`Prop_Pill_Box`?o?`在閣樓床頭記錄今日服藥狀態，或直接開啟 PillsReminder 管理每日提醒清單。`:`Track today’s medication status right from the loft nightstand, or open PillsReminder for full dose schedules.`:r===`Prop_Dumbbells`?o?`在訓練角落打卡今日運動進度，或直接進入 Workout 追蹤每組訓練紀錄。`:`Log today’s session from the wellness corner, or jump straight into Workout to track sets and progress.`:o?i.promptZh:i.promptEn;let _=document.createElement(`div`);_.className=`portal-app-grid`;for(let e of i.portals){let t=Fs[e.id],n=document.createElement(`a`);n.className=`portal-app-card`,n.href=e.url;let r=document.createElement(`div`);r.style.display=`flex`,r.style.alignItems=`center`,r.style.justifyContent=`space-between`,r.style.gap=`8px`;let i=document.createElement(`span`);i.className=`portal-app-card__name`,i.textContent=o?e.labelZh:e.labelEn,r.appendChild(i),r.insertAdjacentHTML(`beforeend`,ic);let a=document.createElement(`span`);a.className=`portal-app-card__meta`,a.style.lineHeight=`1.45`,a.textContent=o?t.descZh:t.descEn;let s=document.createElement(`span`);s.className=`portal-app-card__meta`,s.style.color=`var(--color-cyan-300)`,s.style.fontFamily=`var(--font-mono)`,s.textContent=o?t.badgeZh:t.badgeEn,n.append(r,a,s),_.appendChild(n)}let v=document.createElement(`div`);v.className=`portal-modal__actions`,(r===`Prop_Pill_Box`||r===`Prop_Dumbbells`)&&(nr=document.createElement(`button`),nr.type=`button`,nr.className=`portal-modal__btn`,nr.addEventListener(`click`,()=>{let n=e.getState();r===`Prop_Pill_Box`?t.onSetPropValue(`Prop_Pill_Box`,!n.pillTakenToday):t.onSetPropValue(`Prop_Dumbbells`,!n.workoutSessionLogged)}),v.appendChild(nr),or(n));let y=document.createElement(`button`);y.type=`button`,y.className=`portal-modal__btn`,y.textContent=o?`留於小屋`:`Stay in Cabin`,y.addEventListener(`click`,ir),v.appendChild(y);let b=i.portals[0];if(b){let e=document.createElement(`a`);e.className=`portal-modal__btn portal-modal__btn--primary`,e.href=b.url,e.textContent=o?`前往 ${b.labelZh}`:`Open ${b.labelEn}`,e.insertAdjacentHTML(`beforeend`,ic),v.appendChild(e)}u.append(d,g,_,v),l.appendChild(u),s.appendChild(l),c.appendChild(s),h.focus()},cr=(e=Date.now())=>{let t=Math.floor(e/1e3);if(t===O)return;O=t;let n=Math.floor(t/60),r=n!==k||A===``,i=Hn!==null&&Hn.propName===`Prop_Wall_Clock`&&Hn.clockReadoutEl!==null;if(!r&&!i)return;let a=new Date(e);if(r){k=n;let e=Us(a);kt&&j!==e&&(j=e,kt.textContent=e);let t=Ws(a);A!==t&&(A=t,Pt&&(Pt.textContent=t),jn?.studyClockBadgeEl&&(jn.studyClockBadgeEl.textContent=t))}if(i&&Hn?.clockReadoutEl){let e=String(t);e!==M&&(M=e,Hn.clockReadoutEl.textContent=`HK ${Ws(a,!0)}`)}},lr=(e,t)=>{let n=e,i=!!n.cinemaTourActive,a=e.lang===`zh`;if(Xt&&Zt&&Qt&&(T!==i||t)){T!==i&&(Zt.innerHTML=i?Cc:Sc,T=i),Xt.classList.toggle(`is-active`,i),Xt.setAttribute(`aria-pressed`,i?`true`:`false`);let t=i?Oc(r,`delight.stopTour`,e.lang,`停止巡遊`,`Stop Tour`):Oc(r,`delight.cinemaTour`,e.lang,`四季巡遊`,`Cinema Tour`),n=i?Oc(r,`delight.stopTourTooltip`,e.lang,`停止四季巡遊 (T / Esc)`,`Stop Cinema Tour (T / Esc)`):Oc(r,`delight.cinemaTourTooltip`,e.lang,`啟動四季建築巡遊 (T)`,`Start 4-Season Cinema Tour (T)`);Qt.textContent=t,Xt.setAttribute(`aria-label`,n),Xt.title=n}if($t&&t){let t=Oc(r,`delight.postcardTooltip`,e.lang,`擷取純淨 3D 明信片 PNG`,`Capture clean 3D postcard PNG`);$t.setAttribute(`aria-label`,t),$t.title=t}let o=Array.isArray(n.discoveredProps)?n.discoveredProps:[],s=o.length;if(o!==E||s!==ee||e.lang!==D){E=o,ee=s,D=e.lang;let t=new Set(o),n=t.size,i=`${n} / ${Os}`,c=Is(Math.round(n/Os*100),0,100);if(tn&&(tn.textContent=i),nn&&(nn.classList.toggle(`is-complete`,n>=Os),nn.classList.toggle(`has-progress`,n>0)),en){let t=`${Oc(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)} ${i}`;en.setAttribute(`aria-label`,t),en.title=t}an&&(an.textContent=Oc(r,`delight.discovered`,e.lang,`已探索互動`,`Discovered`)),on&&(on.textContent=i),cn&&(cn.style.width=`${c}%`),sn&&(sn.textContent=Oc(r,`delight.discoveryHint`,e.lang,`點擊任何項目即可近距檢視`,`Select any prop to inspect up close`)),ln&&ln.setAttribute(`aria-label`,a?`關閉探索清單`:`Close discovery list`);for(let n of Ms){let i=fn.get(n);i&&(i.textContent=jc(n,e.lang,r));let a=Ps[n],o=0;for(let n of a){let r=t.has(n);r&&(o+=1);let i=mn.get(n);i&&(i.btn.classList.toggle(`is-discovered`,r),i.nameEl.textContent=ws(n,e.lang))}let s=pn.get(n);s&&(s.textContent=`${o}/${a.length}`)}}},ur=(e,t,n,r)=>{switch(e){case`living`:{let e=Math.round(t.mainLightDimmer*100),r=Math.round((n.espressoBrewProgress??0)*100),i=n.hearthStage??(t.fireplaceOn?2:0),a=n.atriumPendantOn??!0?1:0,o=t.vinylPlaying||t.audioEnabled?1:0,s=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0,c=+!!n.espressoBrewing,l=+!!n.espressoCupReady;return e|i<<7|a<<9|o<<10|s<<11|c<<13|r<<14|l<<21}case`study`:return(n.clockSmoothSweep??!0?1:0)|(t.deskLampOn?2:0);case`loft`:return Math.round(t.loftBlindsOpen*100)|(t.bedsideLampOn?128:0)|(t.pillTakenToday?256:0)|(n.terraceTubOn??!0?512:0);case`wellness`:return(n.wellnessMirrorMode??1)|(t.workoutSessionLogged?4:0);case`deck`:{let e=+(m>0&&r<m);return(n.terraceTubOn??!0?1:0)|(n.stringLightsOn??!0?2:0)|(t.patioDoorOpen?4:0)|(t.gardenLightsOn?8:0)|e<<4}}},dr=(e,t,n,r)=>{switch(e){case`Prop_Fireplace`:return n.hearthStage??(t.fireplaceOn?2:0);case`Prop_Vinyl_Player`:{let e=n.vinylMood===`rain`?1:n.vinylMood===`lofi`?2:0;return(t.vinylPlaying||t.audioEnabled?1:0)|e<<1}case`Prop_Espresso_Bar`:return+!!n.espressoBrewing|Math.round((n.espressoBrewProgress??0)*100)<<1|(n.espressoCupReady?256:0);case`Prop_Wellness_Mirror`:return n.wellnessMirrorMode??1;case`Prop_Wall_Clock`:return n.clockSmoothSweep??!0?1:0;case`Prop_Main_Dimmer`:return Math.round(t.mainLightDimmer*100);case`Prop_Loft_Blinds`:return Math.round(t.loftBlindsOpen*100);case`Prop_Weather_Station`:return+(m>0&&r<m)|(t.weather.source===`open-meteo`?2:0);case`Prop_Pill_Box`:return+!!t.pillTakenToday;case`Prop_Dumbbells`:return+!!t.workoutSessionLogged;case`Prop_Front_Door`:return+!!t.frontDoorOpen;case`Prop_Patio_Door`:return+!!t.patioDoorOpen;case`Prop_Desk_Lamp`:return+!!t.deskLampOn;case`Prop_Bedside_Lamp`:return+!!t.bedsideLampOn;case`Prop_Garden_Lights`:return+!!t.gardenLightsOn;case`Prop_Atrium_Pendant`:return n.atriumPendantOn??!0?1:0;case`Prop_Terrace_Tub`:return n.terraceTubOn??!0?1:0;case`Prop_String_Lights`:return n.stringLightsOn??!0?1:0;case`Prop_Study_PC`:return 1}},fr=()=>{if(u)return;let t=e.getState(),n=t,i=Date.now();cr(i);let a=n.inspectingProp??null,s=!!n.cinemaTourActive,c=Array.isArray(n.discoveredProps)?n.discoveredProps:[],l=c.length,d=p?Ae:Math.round(Is(t.seasonValue,0,3.99)*100),m=t.openCardAreaId,h=m?t.areas[m]:null,g=h?h.tempC:NaN,_=h?h.humidityPct:NaN,T=h?h.statusTextEn:``,E=h?h.statusTextZh:``,ee=m?ur(m,t,n,i):-1,D=a?dr(a,t,n,i):-1;if(me&&he===t.lang&&q===t.qualityMode&&ge===t.cameraPerspective&&J===t.season&&_e===t.timeOfDay&&Y===t.viewMode&&ve===t.activeAreaId&&ye===m&&be===f&&xe===t.nearbyProp&&Se===t.portalModalProp&&Ce===a&&we===t.audioEnabled&&Te===t.vinylPlaying&&Ee===s&&De===t.weather&&Oe===c&&ke===l&&Ae===d&&je===N&&Me===P&&(m===null||Ne===g&&Pe===_&&X===T&&Fe===E&&Ie===ee)&&(a===null||Le===D)&&(t.portalModalProp===null||Re===t.pillTakenToday&&ze===t.workoutSessionLogged))return;me=!0,he=t.lang,q=t.qualityMode,ge=t.cameraPerspective,J=t.season,_e=t.timeOfDay,Y=t.viewMode,ve=t.activeAreaId,ye=m,be=f,xe=t.nearbyProp,Se=t.portalModalProp,Ce=a,we=t.audioEnabled,Te=t.vinylPlaying,Ee=s,De=t.weather,Oe=c,ke=l,Ae=d,je=N,Me=P,Ne=g,Pe=_,X=T,Fe=E,Ie=ee,Le=D,Re=t.pillTakenToday,ze=t.workoutSessionLogged;let O=t.lang===`zh`,k=t.viewMode===`interior`,A=m!==null,j=N&&(A||a!==null||f),M=N&&(A||f);if(typeof document<`u`){let e=document.documentElement;if(ne!==t.season&&(ne=t.season,e.dataset.season!==t.season&&(e.dataset.season=t.season)),z!==t.timeOfDay){z=t.timeOfDay,e.dataset.time!==t.timeOfDay&&(e.dataset.time=t.timeOfDay);let n=document.getElementById(`meta-theme-color`)??document.querySelector(`meta[name="theme-color"]`);if(n){let e=t.timeOfDay===`day`?`#1a2230`:`#08090d`;n.getAttribute(`content`)!==e&&n.setAttribute(`content`,e)}}if(B!==t.lang){B=t.lang,e.dataset.lang!==t.lang&&(e.dataset.lang=t.lang);let n=O?`zh-Hant-HK`:`en`;e.lang!==n&&(e.lang=n)}V!==t.qualityMode&&(V=t.qualityMode,e.dataset.quality!==t.qualityMode&&(e.dataset.quality=t.qualityMode)),H!==A&&(H=A,document.body.classList.toggle(`has-open-card`,A)),ie!==k&&(ie=k,document.body.classList.toggle(`is-interior-mode`,k)),ae!==j&&(ae=j,document.body.classList.toggle(`is-mobile-sheet-open`,j)),U!==M&&(U=M,qe&&(qe.classList.toggle(`is-open`,M),qe.classList.toggle(`is-visible`,M),qe.setAttribute(`aria-hidden`,M?`false`:`true`),!M&&qe.style.opacity!==``&&(qe.style.opacity=``)))}let F=t.lang!==y;if(t.weather!==W||F){W=t.weather;let e=Dr(t.weather.weatherCode,t.weather.isDay),n=t.weather.iconKey??e.iconKey;if(jt&&n!==v&&(jt.innerHTML=qs(n),v=n),Mt){let e=`${Math.round(t.weather.tempC)}°C`;Mt.textContent!==e&&(Mt.textContent=e)}if(Nt){let e=`${Math.round(t.weather.humidityPct)}%`;Nt.textContent!==e&&(Nt.textContent=e)}if(At){let n=`${O?t.weather.locationZh:t.weather.locationEn} · ${O?t.weather.conditionZh??e.labelZh:t.weather.conditionEn??e.labelEn} (${t.weather.source===`open-meteo`?O?`即時`:`Live`:O?`模擬`:`Ambient`})`;At.title!==n&&(At.title=n)}}if(oe!==N){oe=N,yn&&(yn.hidden=!N);for(let[e,t]of It)N?(delete t.dataset.viewMode,delete t.dataset.view,t.dataset.topViewMode=e):(t.dataset.viewMode=e,t.dataset.view=e,delete t.dataset.topViewMode);for(let[e,t]of bn)N?(t.dataset.viewMode=e,t.dataset.view=e):(delete t.dataset.viewMode,delete t.dataset.view)}if(ue!==t.viewMode||F){ue=t.viewMode;for(let[e,n]of It){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),F&&(n.textContent=Ac(e,t.lang,r))}for(let[e,n]of bn){let i=t.viewMode===e;n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),F&&(n.textContent=Ac(e,t.lang,r))}}if(Lt&&(b!==t.timeOfDay||F)){let e=t.timeOfDay===`day`;b!==t.timeOfDay&&(Lt.innerHTML=e?Qs:$s,b=t.timeOfDay),Lt.classList.toggle(`is-active`,e),Lt.setAttribute(`aria-pressed`,e?`true`:`false`);let n=e?O?`切換為夜間模式`:`Switch to Night Mode`:O?`切換為日間模式`:`Switch to Day Mode`;Lt.setAttribute(`aria-label`,n),Lt.title=n}if(Rt&&(x!==t.audioEnabled||F)){x!==t.audioEnabled&&(Rt.innerHTML=t.audioEnabled?ec:tc,x=t.audioEnabled),Rt.classList.toggle(`is-active`,t.audioEnabled),Rt.setAttribute(`aria-pressed`,t.audioEnabled?`true`:`false`);let e=t.audioEnabled?O?`靜音四季氛圍音效`:`Mute Ambient Soundscape`:O?`開啟四季氛圍音效`:`Play Ambient Soundscape`;Rt.setAttribute(`aria-label`,e),Rt.title=e}if(zt&&(S!==t.qualityMode||F)){let e=t.qualityMode===`ultra`;if(S!==t.qualityMode&&Bt&&(Bt.innerHTML=e?Dc:Ec),S=t.qualityMode,zt.classList.toggle(`is-active`,e),zt.classList.toggle(`is-eco`,!e),zt.dataset.qualityMode=t.qualityMode,zt.setAttribute(`aria-pressed`,e?`true`:`false`),Vt){let n=Oc(r,e?`hud.qualityUltra`:`hud.qualityEco`,t.lang,e?`精細`:`流暢`,e?`Ultra`:`Eco`);Vt.textContent!==n&&(Vt.textContent=n)}let n=Oc(r,`hud.qualityAria`,t.lang,`切換畫質模式（流暢／精細）`,`Toggle graphics quality (Eco / Ultra)`);zt.setAttribute(`aria-label`,n),zt.title=n}if(Jt){let e=t.viewMode===`interior`&&a===null;if(w!==e&&(w=e,Jt.hidden=!e),C!==t.cameraPerspective||F){let e=t.cameraPerspective===`third`;if(C=t.cameraPerspective,Jt.classList.toggle(`is-active`,e),Jt.dataset.cameraPerspective=t.cameraPerspective,Jt.setAttribute(`aria-pressed`,e?`true`:`false`),Yt){let t=e?`3P`:`1P`;Yt.textContent!==t&&(Yt.textContent=t)}let n=Oc(r,`hud.perspectiveAria`,t.lang,`切換視角（第三人稱 3P / 第一人稱 1P，快捷鍵 C）`,`Toggle camera view (3rd Person / 1st Person, key C)`),i=e?Oc(r,`hud.perspectiveThird`,t.lang,`第三人稱`,`3rd Person`):Oc(r,`hud.perspectiveFirst`,t.lang,`第一人稱`,`1st Person`);Jt.setAttribute(`aria-label`,`${i} · ${n}`),Jt.title=`${i} (C)`}}if(F&&Ht&&Ut&&Wt){Ut.style.opacity=O?`1`:`0.45`,Wt.style.opacity=O?`0.45`:`1`;let e=O?`切換至英文 (EN)`:`Switch to Traditional Chinese (中)`;Ht.setAttribute(`aria-label`,e),Ht.title=e}if(F&&Gt){let e=O?`展開四季與房間控制`:`Toggle season & room controls`;Gt.setAttribute(`aria-label`,e),Gt.title=e}if(lr(t,F),de!==t.season||F){de=t.season;for(let[e,n]of Sn){let i=t.season===e;n.btn.classList.toggle(`is-active`,i),n.btn.setAttribute(`aria-pressed`,i?`true`:`false`),F&&(n.labelEl.textContent=kc(e,t.lang,r))}}if(Cn&&!p){let e=(d/100).toFixed(2);Cn.value!==e&&(Cn.value=e),F&&Cn.setAttribute(`aria-label`,O?`連續四季過渡滑桿`:`Continuous 4-season transition slider`)}let I=m??t.activeAreaId,te=t.viewMode!==`interior`&&I===null,L=te?`exterior`:I;if(pe!==L||F){pe=L;for(let[e,n]of Tn){let i=e===`exterior`?te:I===e;if(n.classList.toggle(`is-active`,i),n.setAttribute(`aria-pressed`,i?`true`:`false`),F){let i=jc(e,t.lang,r);n.textContent=Mc(e,t.lang,r),n.title=i,n.setAttribute(`aria-label`,i)}}}if(En){let e=t.viewMode===`interior`;G!==e&&(G=e,En.classList.toggle(`is-visible`,e),En.setAttribute(`aria-hidden`,e?`false`:`true`),En.style.pointerEvents=e?`auto`:`none`),F&&(Dn&&(Dn.textContent=O?`移動`:`Move`),On&&(On.textContent=O?`環視`:`Look`),kn&&(kn.textContent=O?`互動`:`Interact`),An&&(An.textContent=O?`返回`:`Exit`))}F&&(Ft?.setAttribute(`aria-label`,O?`視角模式`:`View Mode`),yn?.setAttribute(`aria-label`,O?`視角模式`:`View Mode`),xn?.setAttribute(`aria-label`,O?`四季切換`:`Seasons`),wn?.setAttribute(`aria-label`,O?`快速跳轉房間`:`Cabin Areas`),un&&(un.title=Oc(r,`mobile.swipeDismiss`,t.lang,`向下滑動關閉`,`Swipe down to close`)),Ye&&Ye.setAttribute(`aria-label`,Oc(r,`mobile.joystickAria`,t.lang,`移動方向搖桿`,`Movement joystick`)),Ze&&(Ze.textContent=Oc(r,`mobile.interiorHint`,t.lang,`左手推桿移動 · 右手滑動環視 · 輕點物件互動`,`Left stick to move · Drag to look · Tap objects`)));let R=A||a!==null||f||t.portalModalProp!==null,re=k&&(N||P)&&!R;if(re||Et(),Je){let e=!re;se!==e&&(se=e,Je.setAttribute(`aria-hidden`,e?`true`:`false`))}!k||R?(ft(),k||(ce=t.viewMode)):(ce!==`interior`&&(N||P)&&pt(),ce=t.viewMode),y=t.lang,o&&typeof document<`u`&&(m?!jn||jn.areaId!==m?(jn&&(jn.disposeSwipe(),jn.rootEl.remove()),jn=In(m,t),o.appendChild(jn.rootEl)):Rn(jn,t):jn&&=(jn.disposeSwipe(),jn.rootEl.remove(),null)),Gn(t),Qn(t),sr(t)};typeof window<`u`&&(_=window.setInterval(()=>cr(),15e3));let pr=e.subscribe(fr);return I=!0,cr(),fr(),{update:()=>{fr()},dispose:()=>{if(!u){if(u=!0,pr(),typeof window<`u`&&window.removeEventListener(`resize`,te),F){try{F.removeEventListener(`change`,L)}catch{}F=null}_!==null&&typeof window<`u`&&(window.clearInterval(_),_=null),h!==null&&typeof window<`u`&&(window.clearTimeout(h),h=null),g!==null&&typeof window<`u`&&(window.clearTimeout(g),g=null),ft(),Et(),dn&&=(dn(),null),jn&&jn.disposeSwipe(),Hn&&Hn.disposeSwipe(),typeof document<`u`&&(document.removeEventListener(`pointerdown`,gn,!0),document.removeEventListener(`visibilitychange`,Ot),document.body.classList.remove(`has-open-card`,`has-prop-inspector`,`is-interior-mode`,`is-mobile-sheet-open`)),typeof window<`u`&&(window.removeEventListener(`keydown`,ar,!0),window.removeEventListener(`keydown`,_n,!0),window.removeEventListener(`blur`,Dt)),i&&(i.textContent=``),a&&(a.classList.remove(`is-open`),a.textContent=``),qe&&=(qe.remove(),null),Je&&(Je.remove(),Je=null,Ye=null,Xe=null),Ze&&=(Ze.remove(),null),qt&&=(qt.remove(),null),Z&&(Z.remove(),Z=null,Ge=null),zn&&=(zn.classList.remove(`is-open`),Vn?zn.remove():zn.textContent=``,null),En&&=(En.remove(),null),o&&(o.textContent=``),s&&(s.textContent=``),c&&(c.classList.remove(`is-open`),c.textContent=``),jn=null,Hn=null,$n=null,tr=null}}}}function Ic(e){let t=e,n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return{hearthStage:r,atriumPendantOn:t.atriumPendantOn??!0,espressoBrewing:!!t.espressoBrewing,espressoCupReady:!!t.espressoCupReady,terraceTubOn:t.terraceTubOn??!0,wellnessMirrorMode:a,stringLightsOn:t.stringLightsOn??!0}}var Lc=`http://www.w3.org/2000/svg`,Rc=160,zc=150,Bc=2.3,Vc=`minimap-scoped-styles`,Hc=.02,Uc=.02;function Wc(e,t){let n=Math.abs(e-t)%(Math.PI*2);return n>Math.PI&&(n=Math.PI*2-n),n}function Gc(e,t){let n=t.hearthStage,r=n===0||n===1||n===2?n:e.fireplaceOn?2:0,i=t.wellnessMirrorMode,a=i===0||i===1||i===2?i:1;return+!!e.areas.living.lightOn|(e.areas.study.lightOn?2:0)|(e.areas.wellness.lightOn?4:0)|(e.areas.loft.lightOn?8:0)|(e.areas.deck.lightOn?16:0)|(e.fireplaceOn?32:0)|r<<6|(e.vinylPlaying?256:0)|(t.atriumPendantOn??!0?512:0)|(t.espressoBrewing?1024:0)|(t.espressoCupReady?2048:0)|(e.deskLampOn?4096:0)|(e.bedsideLampOn?8192:0)|(t.terraceTubOn??!0?16384:0)|a<<15|(e.gardenLightsOn?131072:0)|(t.stringLightsOn??!0?262144:0)|(e.frontDoorOpen?524288:0)|(e.patioDoorOpen?1048576:0)|(e.workoutSessionLogged?2097152:0)|(e.pillTakenToday?4194304:0)|(e.reducedMotion?8388608:0)}var Kc=0,qc={living:{zh:`客廳`,en:`LIV`,posXZ:[-2.75,-1.65],fontSize:8.8},study:{zh:`書房`,en:`STD`,posXZ:[2.15,-1.35],fontSize:8.6},wellness:{zh:`訓練`,en:`WLN`,posXZ:[1.95,1.38],fontSize:8},loft:{zh:`閣樓`,en:`LOFT`,posXZ:[2.45,-1.35],fontSize:8.6},deck:{zh:`露台`,en:`DECK`,posXZ:[.4,3.65],fontSize:8.4}},Jc={zh:`天台`,en:`TER`,posXZ:[-2.9,-1.75],fontSize:7.8},Yc=[`living`,`study`,`wellness`,`deck`],Xc=[`living`,`study`,`wellness`,`loft`,`deck`];function Zc(e,t){let[n,r]=de(e,t);return[Qc(n*Rc),Qc(r*zc)]}function Qc(e){return Math.round(e*100)/100}function $c(e,t,n){return Number.isFinite(e)?Math.min(n,Math.max(t,e)):t}function el(e){return e.map(([e,t])=>{let[n,r]=Zc(e,t);return`${n},${r}`}).join(` `)}function tl(e,t){let[n,r]=Zc(e[0],e[2]),[i,a]=Zc(t[0],t[2]);return{x:String(Math.min(n,i)),y:String(Math.min(r,a)),width:String(Qc(Math.abs(i-n))),height:String(Qc(Math.abs(a-r)))}}function $(e,t){let n=document.createElementNS(Lc,e);if(t)for(let[e,r]of Object.entries(t))n.setAttribute(e,String(r));return n}function nl(){if(Kc+=1,typeof document>`u`||document.getElementById(Vc))return;let e=document.createElement(`style`);e.id=Vc,e.textContent=`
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
`,document.head.appendChild(e)}function rl(){Kc=Math.max(0,Kc-1),Kc===0&&typeof document<`u`&&document.getElementById(Vc)?.remove()}function il(e){return e===`zh`?`平面雷達`:`RADAR`}function al(e,t){let n=fe[e];return t===`zh`?`前往 ${n.labelZh}（${n.labelEn}）`:`Jump to ${n.labelEn}`}function ol(e){let t=fe[e];return`${t.labelEn} · ${t.labelZh}`}function sl(e,t){return t===`zh`?e===0?`切換平面圖樓層（目前：GF 地下，點擊查看 L2 閣樓）`:`切換平面圖樓層（目前：L2 閣樓，點擊查看 GF 地下）`:e===0?`Switch floorplan level (current: GF, activate for L2 Loft)`:`Switch floorplan level (current: L2 Loft, activate for GF)`}function cl(e,t,n){let r=t===0?`GF`:`L2`;return n===`zh`?e?`收合平面雷達 (${r})`:`展開平面雷達 (${r})`:e?`Collapse cabin radar (${r})`:`Open cabin radar (${r})`}function ll(e,t){if(typeof document>`u`)return{update(){},dispose(){}};let n=document.getElementById(`minimap-root`);if(!n)return{update(){},dispose(){}};nl(),n.innerHTML=``;let r=e.getState(),i=document.createElement(`div`);i.className=`minimap-shell`,i.setAttribute(`data-level`,`0`),i.setAttribute(`data-mode`,r.viewMode),i.setAttribute(`data-reduced-motion`,String(r.reducedMotion));let a=document.createElement(`div`);a.className=`minimap-box hud-glass`,a.setAttribute(`role`,`region`),a.setAttribute(`aria-label`,r.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`);let o=document.createElement(`div`);o.className=`minimap-header`;let s=document.createElement(`span`);s.className=`minimap-title`,s.textContent=il(r.lang);let c=document.createElement(`div`);c.className=`minimap-header__actions`;let l=document.createElement(`button`);l.type=`button`,l.className=`minimap-level-badge`,l.setAttribute(`aria-pressed`,`false`);let u=document.createElement(`span`);u.className=`minimap-level-opt is-current`,u.textContent=`GF`;let d=document.createElement(`span`);d.className=`minimap-level-sep`,d.setAttribute(`aria-hidden`,`true`),d.textContent=`/`;let f=document.createElement(`span`);f.className=`minimap-level-opt`,f.textContent=`L2`,l.append(u,d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`minimap-collapse-btn`,p.textContent=`×`,c.append(l,p),o.append(s,c);let m=document.createElement(`button`);m.type=`button`,m.className=`minimap-mobile-toggle hud-glass`,m.setAttribute(`aria-expanded`,`false`);let h=$(`svg`,{viewBox:`0 0 16 16`,width:14,height:14,fill:`none`,"aria-hidden":`true`});h.append($(`circle`,{cx:8,cy:8,r:6,stroke:`currentColor`,"stroke-width":1.25,opacity:.72}),$(`circle`,{cx:8,cy:8,r:2.8,stroke:`currentColor`,"stroke-width":1,opacity:.45}),$(`path`,{d:`M8 8L12.4 4.4`,stroke:`#2dd4bf`,"stroke-width":1.4,"stroke-linecap":`round`}));let g=document.createElement(`span`);g.className=`minimap-mobile-toggle__dot`,g.setAttribute(`aria-hidden`,`true`);let _=document.createElement(`span`);_.textContent=`GF`,m.append(h,g,_);let v=$(`svg`,{class:`minimap-svg`,viewBox:`-4 -4 168 158`,preserveAspectRatio:`xMidYMid meet`,role:`img`,"aria-label":r.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`}),y=$(`defs`),b=$(`linearGradient`,{id:`minimap-fov-amber`,x1:0,y1:0,x2:0,y2:26,gradientUnits:`userSpaceOnUse`});b.append($(`stop`,{offset:`0%`,"stop-color":`#fbbf24`,"stop-opacity":.5}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":.02}));let x=$(`linearGradient`,{id:`minimap-fov-cyan`,x1:0,y1:0,x2:0,y2:24,gradientUnits:`userSpaceOnUse`});x.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":.36}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":.02}));let S=$(`radialGradient`,{id:`minimap-ember-glow`,cx:`50%`,cy:`50%`,r:`50%`});S.append($(`stop`,{offset:`0%`,"stop-color":`#fffbeb`,"stop-opacity":1}),$(`stop`,{offset:`38%`,"stop-color":`#f59e0b`,"stop-opacity":.72}),$(`stop`,{offset:`100%`,"stop-color":`#f97316`,"stop-opacity":0}));let C=$(`radialGradient`,{id:`minimap-bollard-glow`,cx:`50%`,cy:`50%`,r:`50%`});C.append($(`stop`,{offset:`0%`,"stop-color":`#fde68a`,"stop-opacity":.78}),$(`stop`,{offset:`45%`,"stop-color":`#f59e0b`,"stop-opacity":.25}),$(`stop`,{offset:`100%`,"stop-color":`#f59e0b`,"stop-opacity":0}));let w=$(`radialGradient`,{id:`minimap-cyan-glow`,cx:`50%`,cy:`50%`,r:`50%`});w.append($(`stop`,{offset:`0%`,"stop-color":`#5eead4`,"stop-opacity":.85}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0}));let T=$(`radialGradient`,{id:`minimap-radar-wash`,cx:`50%`,cy:`50%`,r:`54%`});T.append($(`stop`,{offset:`0%`,"stop-color":`#2dd4bf`,"stop-opacity":1}),$(`stop`,{offset:`62%`,"stop-color":`#2dd4bf`,"stop-opacity":.34}),$(`stop`,{offset:`100%`,"stop-color":`#2dd4bf`,"stop-opacity":0})),y.append(b,x,S,C,w,T),v.appendChild(y);let E=$(`g`,{class:`minimap-site-layer`}),ee=W.minimap,D=W.architecture;E.appendChild($(`polygon`,{class:`minimap-plinth`,points:el(ee.plinthPolygon)})),E.appendChild($(`circle`,{cx:Rc/2,cy:zc/2,r:Qc(Math.max(Rc,zc)*.56),fill:`url(#minimap-radar-wash)`,opacity:.05,"pointer-events":`none`}));for(let e of[-4,0,4]){let[t]=Zc(e,0);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:t,y1:0,x2:t,y2:zc}))}for(let e of[-4,0,4]){let[,t]=Zc(0,e);E.appendChild($(`line`,{class:`minimap-grid-line`,x1:0,y1:t,x2:Rc,y2:t}))}let O=$(`text`,{class:`minimap-compass`,x:Rc/2,y:8});O.textContent=`N`,E.appendChild(O);for(let e of D.trees){let[t,n]=Zc(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Qc(e.crownRadius*5.2)}))}for(let e of D.shrubs){let[t,n]=Zc(e.position[0],e.position[2]);E.appendChild($(`circle`,{class:`minimap-flora`,cx:t,cy:n,r:Qc(e.radius*5.5)}))}let k=[];for(let e of D.gardenBollards){let[t,n]=Zc(e.position[0],e.position[2]),r=$(`circle`,{class:`minimap-bollard-ring`,cx:t,cy:n,r:6.2}),i=$(`circle`,{class:`minimap-bollard-dot`,cx:t,cy:n,r:1.4});E.append(r,i),k.push({ring:r,dot:i})}v.appendChild(E);let A={},j={},M=[],N=(e,n,i)=>{if(e.setAttribute(`data-area`,n),i){e.setAttribute(`tabindex`,`0`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,al(n,r.lang));let t=$(`title`);t.textContent=ol(n),e.appendChild(t)}let a=e=>{e.stopPropagation()},o=e=>{e.stopPropagation(),Ot&&typeof window<`u`&&window.innerWidth<768&&(Ot=!1,Zt()),t(n,!0)},s=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),e.stopPropagation(),Ot&&typeof window<`u`&&window.innerWidth<768&&(Ot=!1,Zt()),t(n,!0))};e.addEventListener(`pointerdown`,a),e.addEventListener(`click`,o),i&&e.addEventListener(`keydown`,s),M.push(()=>{e.removeEventListener(`pointerdown`,a),e.removeEventListener(`click`,o),i&&e.removeEventListener(`keydown`,s)})},P=$(`g`,{class:`minimap-level-layer`,"data-level":`0`}),F=$(`polygon`,{class:`minimap-room`,points:el(ee.roomPolygons.deck.polygon)});N(F,`deck`,!0),A.deck=F,P.appendChild(F);let I=$(`polygon`,{class:`minimap-steps`,points:el(ee.roomPolygons.deck.stepsPolygon)});N(I,`deck`,!1),P.appendChild(I);for(let e of D.floors.frontStoneSteps){if(e.id===`step_apron`)continue;let[t,n]=Zc(e.box.min[0],e.box.max[2]),[r]=Zc(e.box.max[0],e.box.max[2]);P.appendChild($(`line`,{x1:t,y1:n,x2:r,y2:n,stroke:`rgba(255, 255, 255, 0.16)`,"stroke-width":.65,"pointer-events":`none`}))}let te=tl(D.floors.groundCabin.box.min,D.floors.groundCabin.box.max);P.appendChild($(`rect`,{class:`minimap-footprint-bg`,...te}));let L=$(`polygon`,{class:`minimap-room`,points:el(ee.roomPolygons.living.polygon)});N(L,`living`,!0),A.living=L;let R=$(`polygon`,{class:`minimap-room`,points:el(ee.roomPolygons.study.polygon)});N(R,`study`,!0),A.study=R;let ne=$(`polygon`,{class:`minimap-room`,points:el(ee.roomPolygons.wellness.polygon)});N(ne,`wellness`,!0),A.wellness=ne,P.append(L,R,ne);for(let e of D.furnitureFootprints)e.areaId!==`loft`&&P.appendChild($(`rect`,{class:`minimap-furniture`,...tl(e.min,e.max),rx:.7}));P.appendChild($(`rect`,{class:`minimap-footprint`,...te})),P.appendChild($(`rect`,{...tl(D.chimney.hearthBaseBox.min,D.chimney.hearthBaseBox.max),fill:`rgba(30, 34, 44, 0.9)`,stroke:`rgba(255, 255, 255, 0.25)`,"stroke-width":.7,"pointer-events":`none`})),P.appendChild($(`polygon`,{class:`minimap-stair-outline`,points:el(ee.stairPolygon)}));for(let e of D.stairs.treads)if(e.leg===1){let[t,n]=Zc(e.min[0],e.min[2]),[,r]=Zc(e.min[0],e.max[2]);P.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:t,y2:r}))}else{let[t,n]=Zc(e.min[0],e.min[2]),[r]=Zc(e.max[0],e.min[2]);P.appendChild($(`line`,{class:`minimap-stair-tread`,x1:t,y1:n,x2:r,y2:n}))}let[z,B]=Zc(-.12,.6),[,V]=Zc(-.12,-1.25);P.appendChild($(`path`,{class:`minimap-stair-arrow`,d:`M${z} ${B} L${z} ${V} M${Qc(z-2.3)} ${Qc(V+2.6)} L${z} ${V} L${Qc(z+2.3)} ${Qc(V+2.6)}`})),P.appendChild($(`polygon`,{class:`minimap-loft-hint`,points:el(ee.roomPolygons.loft.polygon)}));let H=null,re=null;for(let e of ee.doorwaySegments){if(e.floorLevel!==0)continue;let[t,n]=Zc(e.start[0],e.start[1]),[r,i]=Zc(e.end[0],e.end[1]);P.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i}));let a=$(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id});P.appendChild(a),e.id===`Door_Front_Entry`&&(H=a),e.id===`Door_Patio_Sliding`&&(re=a)}for(let e of Yc){let t=qc[e],[n,i]=Zc(t.posXZ[0],t.posXZ[1]),a=$(`text`,{class:`minimap-room-code`,x:n,y:i,"font-size":t.fontSize});a.textContent=r.lang===`zh`?t.zh:t.en,j[e]=a,P.appendChild(a)}let ie=$(`g`,{class:`minimap-pip-group`}),ae=K.Prop_Fireplace.position,[U,oe]=Zc(ae[0],ae[2]),se=$(`circle`,{class:`minimap-hearth-halo`,cx:U,cy:oe,r:6.5}),ce=$(`circle`,{class:`minimap-hearth-dot`,cx:U,cy:oe,r:2.1}),le=K.Prop_Vinyl_Player.position,[ue,fe]=Zc(le[0],le[2]),pe=$(`circle`,{class:`minimap-lamp-dot`,cx:ue,cy:fe,r:1.5}),G=K.Prop_Atrium_Pendant.position,[me,he]=Zc(G[0],G[2]),q=$(`circle`,{class:`minimap-pendant-halo`,cx:me,cy:he,r:5.8}),ge=$(`circle`,{class:`minimap-pendant-dot`,cx:me,cy:he,r:1.65}),J=K.Prop_Espresso_Bar.position,[_e,Y]=Zc(J[0],J[2]),ve=$(`circle`,{class:`minimap-espresso-halo`,cx:_e,cy:Y,r:4.8}),ye=$(`circle`,{class:`minimap-espresso-dot`,cx:_e,cy:Y,r:1.55}),be=K.Prop_Study_PC.position,[xe,Se]=Zc(be[0],be[2]),Ce=$(`circle`,{class:`minimap-hub-halo`,cx:xe,cy:Se,r:4.8}),we=$(`circle`,{class:`minimap-hub-dot`,cx:xe,cy:Se,r:1.8}),Te=K.Prop_Desk_Lamp.position,[Ee,De]=Zc(Te[0],Te[2]),Oe=$(`circle`,{class:`minimap-lamp-dot`,cx:Ee,cy:De,r:1.5}),ke=K.Prop_Wall_Clock.position,[Ae,je]=Zc(ke[0],ke[2]),Me=$(`circle`,{class:`minimap-clock-dot`,cx:Ae,cy:je,r:1.2}),[Ne,Pe]=Zc(3.55,1.35),X=$(`circle`,{class:`minimap-hub-halo`,cx:Ne,cy:Pe,r:4.6}),Fe=$(`circle`,{class:`minimap-hub-dot`,cx:Ne,cy:Pe,r:1.75}),Ie=K.Prop_Wellness_Mirror.position,[Le,Re]=Zc(Ie[0]-.55,Ie[2]+.08),[ze]=Zc(Ie[0]+.55,Ie[2]+.08),Be=$(`line`,{class:`minimap-mirror-halo`,x1:Le,y1:Re,x2:ze,y2:Re}),Ve=$(`line`,{class:`minimap-mirror-bar`,x1:Le,y1:Re,x2:ze,y2:Re}),He=K.Prop_Weather_Station.position,[Ue,We]=Zc(He[0],He[2]),Z=$(`circle`,{class:`minimap-hub-dot`,cx:Ue,cy:We,r:1.6}),Ge=[[-4.3,2.55],[-2.4,2.68],[-.4,2.72],[1.6,2.68],[3.6,2.62],[5.05,3.15],[5.15,4.35]],Ke=$(`polyline`,{class:`minimap-string-arc`,points:el(Ge)}),qe=[];for(let[e,t]of Ge){let[n,r]=Zc(e,t),i=$(`circle`,{class:`minimap-string-bulb`,cx:n,cy:r,r:1.15});qe.push(i)}ie.append(se,ce,pe,q,ge,ve,ye,Ce,we,Oe,Me,Be,Ve,X,Fe,Z,Ke,...qe),P.appendChild(ie);let Je=$(`g`,{class:`minimap-level-layer is-hidden`,"data-level":`1`}),Ye=$(`polygon`,{class:`minimap-terrace`,points:el(ee.roomPolygons.loft.terracePolygon)});N(Ye,`loft`,!1),Je.appendChild(Ye),Je.appendChild($(`rect`,{class:`minimap-furniture`,...tl(D.floors.upperRoofTerrace.planterBox.min,D.floors.upperRoofTerrace.planterBox.max)}));let Xe=$(`polygon`,{class:`minimap-room`,points:el(ee.roomPolygons.loft.polygon)});N(Xe,`loft`,!0),A.loft=Xe,Je.appendChild(Xe);for(let e of D.furnitureFootprints)e.areaId===`loft`&&Je.appendChild($(`rect`,{class:`minimap-furniture`,...tl(e.min,e.max),rx:.7}));Je.appendChild($(`rect`,{...tl(D.floors.loftMezzanine.stairwellCutout.min,D.floors.loftMezzanine.stairwellCutout.max),fill:`rgba(7, 8, 11, 0.72)`,stroke:`rgba(94, 234, 212, 0.42)`,"stroke-width":.8,"stroke-dasharray":`2 1.6`,"pointer-events":`none`}));for(let e of ee.doorwaySegments){if(e.floorLevel!==1)continue;let[t,n]=Zc(e.start[0],e.start[1]),[r,i]=Zc(e.end[0],e.end[1]);Je.appendChild($(`line`,{class:`minimap-door-mask`,x1:t,y1:n,x2:r,y2:i})),Je.appendChild($(`line`,{class:`minimap-doorway`,x1:t,y1:n,x2:r,y2:i,"data-door":e.id}))}let[Ze,Qe]=Zc(Jc.posXZ[0],Jc.posXZ[1]),$e=$(`text`,{class:`minimap-room-code`,x:Ze,y:Qe,"font-size":Jc.fontSize});$e.textContent=r.lang===`zh`?Jc.zh:Jc.en,Je.appendChild($e);let et=qc.loft,[tt,nt]=Zc(et.posXZ[0],et.posXZ[1]),rt=$(`text`,{class:`minimap-room-code`,x:tt,y:nt,"font-size":et.fontSize});rt.textContent=r.lang===`zh`?et.zh:et.en,j.loft=rt,Je.appendChild(rt);let it=$(`g`,{class:`minimap-pip-group`}),at=K.Prop_Pill_Box.position,[ot,st]=Zc(at[0],at[2]),ct=$(`circle`,{class:`minimap-hub-halo`,cx:ot,cy:st,r:4.8}),lt=$(`circle`,{class:`minimap-hub-dot`,cx:ot,cy:st,r:1.8}),ut=K.Prop_Bedside_Lamp.position,[dt,ft]=Zc(ut[0],ut[2]),pt=$(`circle`,{class:`minimap-lamp-dot`,cx:dt,cy:ft,r:1.6}),mt=K.Prop_Terrace_Tub.position,[ht,gt]=Zc(mt[0],mt[2]),_t=$(`circle`,{class:`minimap-tub-halo`,cx:ht,cy:gt,r:7.4}),vt=$(`circle`,{class:`minimap-tub-ring`,cx:ht,cy:gt,r:3.6}),yt=$(`circle`,{class:`minimap-tub-water`,cx:ht,cy:gt,r:2.3});it.append(ct,lt,pt,_t,vt,yt),Je.appendChild(it);let bt=$(`g`,{class:`minimap-player-group is-overview`}),xt=$(`path`,{class:`minimap-player-cone`,d:`M 0 0 L -11.5 23 A 25.8 25.8 0 0 0 11.5 23 Z`}),St=$(`circle`,{class:`minimap-player-pulse`,cx:0,cy:0,r:6}),Ct=$(`circle`,{class:`minimap-player-dot`,cx:0,cy:0,r:3.3}),wt=$(`polygon`,{class:`minimap-player-arrow`,points:`0,5.6 -2,2.4 2,2.4`});bt.append(xt,St,Ct,wt);let Tt=document.createElement(`div`);Tt.className=`minimap-touch-rooms`,Tt.setAttribute(`role`,`group`),Tt.setAttribute(`aria-label`,r.lang===`zh`?`房間快速跳轉`:`Quick room jump`);let Et={};for(let e of Xc){let n=document.createElement(`button`);n.type=`button`,n.className=`minimap-touch-room`,n.dataset.minimapRoom=e;let i=qc[e];n.textContent=r.lang===`zh`?i.zh:i.en,n.setAttribute(`aria-label`,al(e,r.lang));let a=e=>{e.stopPropagation()},o=n=>{n.stopPropagation(),Ot&&(Ot=!1,Zt()),t(e,!0)};n.addEventListener(`pointerdown`,a),n.addEventListener(`click`,o),M.push(()=>{n.removeEventListener(`pointerdown`,a),n.removeEventListener(`click`,o)}),Et[e]=n,Tt.appendChild(n)}v.append(P,Je,bt),a.append(o,v,Tt),i.append(a,m),n.appendChild(i);let Dt=+(r.playerPos[1]>=Bc||r.activeAreaId===`loft`||r.openCardAreaId===`loft`),Ot=!1,kt=r.playerPos[1]>=Bc,At=r.openCardAreaId??r.activeAreaId,jt=r.viewMode,Mt=!1,Nt=NaN,Pt=NaN,Ft=NaN,It=``,Lt=``,Rt=null,zt=null,Bt=null,Vt=null,Ht=!1,Ut=-1,Wt=null,Gt=null,Kt=null,qt=null,Jt=null,Yt=(e,t,n,r,i,a,o,s)=>{if(o){Mt=!0,Nt=e,Pt=n,Ft=r;let[t,i]=de(e,n),a=`translate(${Math.round($c(t,.02,.98)*Rc*10)/10} ${Math.round($c(i,.02,.98)*zc*10)/10}) rotate(${Math.round(-r*180/Math.PI*10)/10})`;a!==It&&(It=a,bt.setAttribute(`transform`,a))}if(s){Rt=a,zt=i;let e=+(t>=Bc),n=i!==`interior`,r=!n&&e!==a,o=`${+!!n}:${+!!r}`;o!==Lt&&(Lt=o,bt.classList.toggle(`is-overview`,n),bt.classList.toggle(`is-other-floor`,r))}},Xt=(e,t)=>{i.setAttribute(`data-level`,String(e)),l.setAttribute(`aria-pressed`,String(e===1)),l.setAttribute(`aria-label`,sl(e,t)),u.classList.toggle(`is-current`,e===0),f.classList.toggle(`is-current`,e===1),_.textContent=e===0?`GF`:`L2`,e===0?(P.classList.remove(`is-underlay`),Je.classList.add(`is-hidden`),A.loft.setAttribute(`tabindex`,`-1`),A.study.setAttribute(`tabindex`,`0`)):(P.classList.add(`is-underlay`),Je.classList.remove(`is-hidden`),A.loft.setAttribute(`tabindex`,`0`),A.study.setAttribute(`tabindex`,`-1`))},Zt=()=>{let t=e.getState(),n=t,r=t.playerPos[0],o=t.playerPos[1],c=t.playerPos[2],l=Number.isFinite(t.playerYaw)?t.playerYaw:0,u=o>=Bc,d=u!==kt;d&&(kt=u,Dt=+!!u);let f=t.openCardAreaId??t.activeAreaId;f!==At&&(At=f,f===`loft`?Dt=1:f!==null&&!u&&(Dt=0)),t.viewMode!==jt&&(jt=t.viewMode,i.setAttribute(`data-mode`,t.viewMode),t.viewMode===`interior`&&(Dt=u||f===`loft`?1:0)),Ot&&(t.openCardAreaId!==null||t.portalModalProp!==null||(n.inspectingProp??null)!==null)&&(Ot=!1);let h=!Mt||Math.abs(r-Nt)>=Hc||Math.abs(c-Pt)>=Hc||Wc(l,Ft)>=Uc,g=d||Dt!==Rt||t.viewMode!==zt,_=t.lang!==Bt||Dt!==Vt,y=Ot!==Kt||Dt!==qt||t.lang!==Jt,b=Gc(t,n),x=f,S=!Ht||b!==Ut||x!==Wt||t.portalModalProp!==Gt;if(h||g||_||y||S){if((h||g)&&Yt(r,o,c,l,t.viewMode,Dt,h,g),_){Bt=t.lang,Vt=Dt,s.textContent=il(t.lang),a.setAttribute(`aria-label`,t.lang===`zh`?`小屋平面雷達`:`Cabin floorplan radar`),v.setAttribute(`aria-label`,t.lang===`zh`?`小屋雙層互動平面圖`:`Interactive 2-level cabin floorplan`),p.setAttribute(`aria-label`,t.lang===`zh`?`收合平面雷達`:`Collapse floorplan radar`);for(let e of Xc){let n=qc[e],r=t.lang===`zh`?n.zh:n.en,i=al(e,t.lang);j[e].textContent=r,A[e].setAttribute(`aria-label`,i),Et[e].textContent=r,Et[e].setAttribute(`aria-label`,i)}Tt.setAttribute(`aria-label`,t.lang===`zh`?`房間快速跳轉`:`Quick room jump`),$e.textContent=t.lang===`zh`?Jc.zh:Jc.en,Ye.setAttribute(`aria-label`,al(`loft`,t.lang)),I.setAttribute(`aria-label`,al(`deck`,t.lang)),Xt(Dt,t.lang)}if(y&&(Kt=Ot,qt=Dt,Jt=t.lang,i.classList.toggle(`is-mobile-expanded`,Ot),m.setAttribute(`aria-expanded`,String(Ot)),m.setAttribute(`aria-label`,cl(Ot,Dt,t.lang))),S){Ht=!0,Ut=b,Wt=x,Gt=t.portalModalProp;let e=Ic(t);i.setAttribute(`data-reduced-motion`,String(t.reducedMotion));for(let n of Xc){let r=x===n,i=t.areas[n].lightOn||n===`living`&&(e.atriumPendantOn||e.hearthStage>0)||n===`wellness`&&e.wellnessMirrorMode>0||n===`deck`&&e.stringLightsOn||n===`loft`&&e.terraceTubOn,a=A[n];a.classList.toggle(`is-active`,r),a.classList.toggle(`is-lit`,i),j[n].classList.toggle(`is-highlighted`,r||i),Et[n].classList.toggle(`is-active`,r),Et[n].classList.toggle(`is-lit`,i),Et[n].setAttribute(`aria-pressed`,r?`true`:`false`)}I.classList.toggle(`is-lit`,t.gardenLightsOn||e.stringLightsOn),Ye.classList.toggle(`is-lit`,t.areas.loft.lightOn||e.terraceTubOn),Ye.classList.toggle(`is-active`,x===`loft`),$e.classList.toggle(`is-highlighted`,x===`loft`||t.areas.loft.lightOn||e.terraceTubOn),se.classList.toggle(`is-on`,e.hearthStage===2),se.classList.toggle(`is-embers`,e.hearthStage===1),ce.classList.toggle(`is-on`,e.hearthStage===2),ce.classList.toggle(`is-embers`,e.hearthStage===1),pe.classList.toggle(`is-on`,t.vinylPlaying),q.classList.toggle(`is-on`,e.atriumPendantOn),ge.classList.toggle(`is-on`,e.atriumPendantOn),ve.classList.toggle(`is-brewing`,e.espressoBrewing),ve.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),ye.classList.toggle(`is-brewing`,e.espressoBrewing),ye.classList.toggle(`is-ready`,!e.espressoBrewing&&e.espressoCupReady),Oe.classList.toggle(`is-on`,t.deskLampOn),Ce.classList.toggle(`is-boosted`,t.portalModalProp===`Prop_Study_PC`||x===`study`),Be.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),Be.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),Ve.classList.toggle(`is-warm`,e.wellnessMirrorMode===1),Ve.classList.toggle(`is-daylight`,e.wellnessMirrorMode===2),X.classList.toggle(`is-boosted`,t.workoutSessionLogged||e.wellnessMirrorMode>0||t.portalModalProp===`Prop_Dumbbells`||x===`wellness`),pt.classList.toggle(`is-on`,t.bedsideLampOn),_t.classList.toggle(`is-on`,e.terraceTubOn),vt.classList.toggle(`is-on`,e.terraceTubOn),yt.classList.toggle(`is-on`,e.terraceTubOn),ct.classList.toggle(`is-boosted`,t.pillTakenToday||t.portalModalProp===`Prop_Pill_Box`||x===`loft`);for(let{ring:e,dot:n}of k)e.classList.toggle(`is-on`,t.gardenLightsOn),n.classList.toggle(`is-on`,t.gardenLightsOn);Ke.classList.toggle(`is-on`,e.stringLightsOn);for(let t of qe)t.classList.toggle(`is-on`,e.stringLightsOn);H?.classList.toggle(`is-open`,t.frontDoorOpen),re?.classList.toggle(`is-open`,t.patioDoorOpen)}}},Qt=e=>{e.stopPropagation(),Dt=+(Dt===0),Vt=null,Zt()},$t=e=>{e.stopPropagation()};l.addEventListener(`pointerdown`,$t),l.addEventListener(`click`,Qt),M.push(()=>{l.removeEventListener(`pointerdown`,$t),l.removeEventListener(`click`,Qt)});let en=e=>{e.stopPropagation(),Ot=!Ot,Zt()},tn=e=>{e.stopPropagation(),Ot=!1,Zt()},nn=e=>{e.stopPropagation()};m.addEventListener(`pointerdown`,nn),m.addEventListener(`click`,en),p.addEventListener(`pointerdown`,nn),p.addEventListener(`click`,tn),M.push(()=>{m.removeEventListener(`pointerdown`,nn),m.removeEventListener(`click`,en),p.removeEventListener(`pointerdown`,nn),p.removeEventListener(`click`,tn)});let rn=e.subscribe(()=>{Zt()});return Zt(),{update(){Zt()},dispose(){rn();for(let e of M)e();n.innerHTML=``,rl()}}}var ul={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},dl=[`isometric`,`cutaway`,`interior`],fl=2/46,pl=768,ml=.05,hl=150,gl=1,_l=24,vl=18,yl=23,bl=1500,xl=32,Sl=1e3,Cl=17.5,wl=8e3,Tl=2,El=4e3,Dl=45,Ol=3e3,kl=2500,Al=32.5,jl=6;function Ml(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function Nl(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function Pl(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function Fl(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function Il(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Ll(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function Rl(e,t){let{preloader:n,progressBar:r,statusEl:i}=Il(),a=Nl(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function zl(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=Il();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Ll(!0)}function Bl(e,t){if(typeof document>`u`)return;let n=t??Fl(),{preloader:r,fallbackCopy:i}=Il(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=Q(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Ll(!1)}function Vl(e=!0){if(typeof document>`u`)return;let{preloader:t}=Il(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Ll(!0)}function Hl(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function Ul(e){let{store:t,mobileBreakpointPx:n=pl,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):yl,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=Ml(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,ee=!1,D=Pl(C,void 0,E,w),O=!1,k=1e3/60,A=!1,j=_l,M=0,N=0,P=0,F=0,I=0,te=0,L=(e=vl)=>{k=1e3/60,A=!1,j=e,M=0,N=0,P=0,F=0},R=()=>!A||k<=0?60:1e3/k,ne=()=>A?k:1e3/60,z=()=>{d||(b=Ml(),x&&(x=!1,j=Math.max(j,jl)))},B=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},V=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!ee&&E===`balanced`&&(E=`high`),i=!0),D=Pl(C,void 0,E,w),i&&B(),o&&(o.setPixelRatio(D),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,D)},H=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(ee=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),D=Pl(C,void 0,E,w),(i||!t)&&(B(),V()),L(vl),I=El},re=e=>{H(e,!1,!1)},ie=t=>{d||T===t||(T=t,w=t,ee=!1,te=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),D=Pl(C,void 0,E,w),B(),V(),e.onQualityModeChange?.(w,C),L(vl),I=El)},ae=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;z(),t.setQualityMode(n),ie(n)},U=e=>{if(!(e>hl||e<gl)){if(j>0)--j;else if(A?k+=(e-k)*fl:(k=e,A=!0),I>0)I=Math.max(0,I-e);else if(k>i?(M+=e,P=0):M=Math.max(0,M-e*2),k>xl?N+=e:N=Math.max(0,N-e*2),E===`high`){if(M>=bl){H(`balanced`,!0,!0);return}}else if(E===`balanced`){if(N>=Sl||M>=bl){H(`low`,!0,!0);return}!C&&w===`ultra`&&te<Tl&&(k<Cl?(P+=e,P>=wl&&(te+=1,H(`high`,!0,!1))):P=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(k>Dl){if(F+=e,F>=Ol){s.setBypass(!0),c?.setQuality(!0),L(vl),I=El;return}}else F=Math.max(0,F-e*2)}te<Tl&&(k<Cl?(P+=e,P>=wl&&(te+=1,H(`balanced`,!0,!1))):P=0)}}},oe=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},se=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),ce=t=>{if(_=null,!se())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,j=Math.max(j,jl))):!x&&t-b>=kl&&(x=!0),x&&v!==null&&t-v<Al){se()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(ce));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,ml);y+=r,x||U(n),l?.(r,y),se()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(ce))},le=()=>{se()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(ce))},W=null,ue=n=>{n.preventDefault(),m=!0,oe();let r=t.getState().lang;Bl(Q(`fallback.webglContextLost`,r),r),e.onContextLost?.()},de=()=>{m=!1,Vl(h),L(vl),B(),V(),e.onContextRestored?.(),le()},fe=e=>{W!==e&&(W&&(W.removeEventListener(`webglcontextlost`,ue),W.removeEventListener(`webglcontextrestored`,de)),W=e,W&&(W.addEventListener(`webglcontextlost`,ue,!1),W.addEventListener(`webglcontextrestored`,de,!1),W.hasAttribute(`tabindex`)||W.setAttribute(`tabindex`,`-1`)))};fe(a);let pe=()=>{typeof document<`u`&&(document.hidden?oe():(v=null,z(),L(vl),le()))},G=()=>{oe()},me=()=>{v=null,z(),L(vl),le()},he=()=>{d||O||(O=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{O=!1,V()}):(O=!1,V()))},K=null;typeof ResizeObserver==`function`&&a&&(K=new ResizeObserver(he),K.observe(a));let q=null,ge=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{q=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==q.matches&&t.setState({reducedMotion:q.matches}),typeof q.addEventListener==`function`?q.addEventListener(`change`,ge):typeof q.addListener==`function`&&q.addListener(ge)}catch{q=null}let J=typeof document<`u`?document.getElementById(`skip-links-nav`):null,_e=J?.querySelector(`.skip-links-nav__title`)??null,Y=J?.querySelector(`.skip-links-nav__list`)??null,ve=null,ye=null,be=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},xe=e=>{if(!J)return;let t=e??!J.classList.contains(`is-open`);J.classList.toggle(`is-open`,t),t&&J.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},Se=e=>{e.preventDefault(),J?.classList.remove(`is-open`),be()};if(Y){let e=Y.querySelector(`[data-skip-to-3d]`);e?ye=e:typeof document<`u`&&(ve=document.createElement(`li`),ye=document.createElement(`a`),ye.className=`skip-links-nav__link`,ye.href=`#cabin-canvas`,ye.setAttribute(`data-skip-to-3d`,`true`),ye.hidden=m,ve.hidden=m,ve.appendChild(ye),Y.insertBefore(ve,Y.firstChild)),ye?.addEventListener(`click`,Se)}let Ce=e=>{e.key===`Escape`&&(J?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),be())},we=e=>{if(!J)return;let t=e.relatedTarget;t&&J.contains(t)||J.classList.remove(`is-open`)};J?.addEventListener(`keydown`,Ce),J?.addEventListener(`focusout`,we);let Te=null,Ee=null,De=null,Oe=null,ke=null,Ae=null,je=null,Me=null,Ne=null,Pe=t.getState(),X=!1,Fe=Pe.season,Ie=Pe.targetSeasonValue,Le=Pe.timeOfDay,Re=Pe.viewMode,ze=Pe.activeAreaId,Be=Pe.openCardAreaId,Ve=Pe.focusedProp,He=Pe.portalModalProp,Ue=Pe.inspectingProp,We=Pe.cinemaTourActive,Z=Pe.lang,Ge=Pe.qualityMode,Ke=Pe.audioEnabled,qe=Pe.frontDoorOpen,Je=Pe.patioDoorOpen,Ye=Pe.hearthStage,Xe=Pe.mainLightDimmer,Ze=Pe.vinylMood,Qe=Pe.deskLampOn,$e=Pe.loftBlindsOpen,et=Pe.bedsideLampOn,tt=Pe.gardenLightsOn,nt=Pe.pillTakenToday,rt=Pe.workoutSessionLogged,it=Pe.atriumPendantOn,at=Pe.espressoBrewing,ot=Pe.clockSmoothSweep,st=Pe.terraceTubOn,ct=Pe.wellnessMirrorMode,lt=Pe.stringLightsOn,ut=Pe.playerPos[0],dt=Pe.playerPos[1],ft=Pe.playerPos[2],pt=Pe.playerYaw,mt=()=>{let e=t.getState(),n=X&&(Fe!==e.season||Ie!==e.targetSeasonValue||Le!==e.timeOfDay||Re!==e.viewMode||ze!==e.activeAreaId||Be!==e.openCardAreaId||Ve!==e.focusedProp||He!==e.portalModalProp||Ue!==e.inspectingProp||We!==e.cinemaTourActive||Z!==e.lang||Ge!==e.qualityMode||Ke!==e.audioEnabled||qe!==e.frontDoorOpen||Je!==e.patioDoorOpen||Ye!==e.hearthStage||Xe!==e.mainLightDimmer||Ze!==e.vinylMood||Qe!==e.deskLampOn||$e!==e.loftBlindsOpen||et!==e.bedsideLampOn||tt!==e.gardenLightsOn||nt!==e.pillTakenToday||rt!==e.workoutSessionLogged||it!==e.atriumPendantOn||at!==e.espressoBrewing||ot!==e.clockSmoothSweep||st!==e.terraceTubOn||ct!==e.wellnessMirrorMode||lt!==e.stringLightsOn||Math.abs(ut-e.playerPos[0])>1e-4||Math.abs(dt-e.playerPos[1])>1e-4||Math.abs(ft-e.playerPos[2])>1e-4||Math.abs(pt-e.playerYaw)>1e-4);if(X=!0,Fe=e.season,Ie=e.targetSeasonValue,Le=e.timeOfDay,Re=e.viewMode,ze=e.activeAreaId,Be=e.openCardAreaId,Ve=e.focusedProp,He=e.portalModalProp,Ue=e.inspectingProp,We=e.cinemaTourActive,Z=e.lang,Ge=e.qualityMode,Ke=e.audioEnabled,qe=e.frontDoorOpen,Je=e.patioDoorOpen,Ye=e.hearthStage,Xe=e.mainLightDimmer,Ze=e.vinylMood,Qe=e.deskLampOn,$e=e.loftBlindsOpen,et=e.bedsideLampOn,tt=e.gardenLightsOn,nt=e.pillTakenToday,rt=e.workoutSessionLogged,it=e.atriumPendantOn,at=e.espressoBrewing,ot=e.clockSmoothSweep,st=e.terraceTubOn,ct=e.wellnessMirrorMode,lt=e.stringLightsOn,ut=e.playerPos[0],dt=e.playerPos[1],ft=e.playerPos[2],pt=e.playerYaw,n&&z(),T!==e.qualityMode&&ie(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Ee!==e.qualityMode&&(Ee=e.qualityMode,r.dataset.quality=e.qualityMode),De!==e.season&&(De=e.season,r.dataset.season=e.season),Oe!==e.timeOfDay&&(Oe=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;ke!==i&&(ke=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(Ae!==o||je!==e.lang)&&(Ae=o,je=e.lang,o.setAttribute(`aria-label`,Q(`hud.canvasAria`,e.lang))),Te!==e.lang){if(Te=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,J){J.setAttribute(`aria-label`,Q(`skipLinks.ariaLabel`,e.lang)),_e&&(_e.textContent=Q(`skipLinks.title`,e.lang)),ye&&(ye.textContent=Q(`skipLinks.skipTo3d`,e.lang));let t=J.querySelector(`a[href="/support/"]`);t&&(t.textContent=Q(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=Il();t&&t.setAttribute(`aria-label`,Q(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=Q(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Me!==e.lang||Ne!==m)){let{fallbackCopy:t}=Il();t&&(Me=e.lang,Ne=m,t.textContent=Q(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};mt();let ht=t.subscribe(mt),gt=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(J?.classList.contains(`is-open`)){J.classList.remove(`is-open`),be(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&be(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):be()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||Hl(n.target))return;let o=ul[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=dl[(dl.indexOf(r.viewMode)+1)%dl.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,pe),typeof window<`u`&&(window.addEventListener(`pagehide`,G),window.addEventListener(`pageshow`,me),window.addEventListener(`resize`,he,{passive:!0}),window.visualViewport?.addEventListener(`resize`,he,{passive:!0}),window.addEventListener(`keydown`,gt),window.addEventListener(`pointerdown`,z,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,z,{passive:!0,capture:!0}),window.addEventListener(`wheel`,z,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,z,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,z,{passive:!0,capture:!0}),window.addEventListener(`keydown`,z,{passive:!0,capture:!0}));let _t=e=>{d||(e.canvas!==void 0&&(a=e.canvas,fe(a),K&&a&&(K.disconnect(),K.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),B(),V())},vt=e=>{d||(e&&(l=e),f=!0,p=!1,z(),V(),le())};return o&&(B(),V()),l&&e.autoStart!==!1&&vt(),{attachRenderTargets:_t,start:vt,stop:()=>{f=!1,p=!1,oe()},pause:()=>{p=!0,oe()},resume:()=>{d||(p=!1,z(),L(vl),le())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),Rl(e,t)},revealCanvas:()=>{h=!0,z(),zl(a)},showWebGLFallback:e=>{Bl(e,t.getState().lang)},hideWebGLFallback:()=>{Vl(h)},toggleSkipLinks:xe,updateSize:V,getCurrentDpr:()=>D,getAverageFps:R,getEmaFrameMs:ne,getPerfTier:()=>E,setPerfTier:re,getQualityMode:()=>w,setQualityMode:ae,notifyActivity:z,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,oe(),ht(),fe(null),K?.disconnect(),K=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,pe),typeof window<`u`&&(window.removeEventListener(`pagehide`,G),window.removeEventListener(`pageshow`,me),window.removeEventListener(`resize`,he),window.visualViewport?.removeEventListener(`resize`,he),window.removeEventListener(`keydown`,gt),window.removeEventListener(`pointerdown`,z,!0),window.removeEventListener(`pointermove`,z,!0),window.removeEventListener(`wheel`,z,!0),window.removeEventListener(`touchstart`,z,!0),window.removeEventListener(`touchmove`,z,!0),window.removeEventListener(`keydown`,z,!0)),q&&=(typeof q.removeEventListener==`function`?q.removeEventListener(`change`,ge):typeof q.removeListener==`function`&&q.removeListener(ge),null),J?.removeEventListener(`keydown`,Ce),J?.removeEventListener(`focusout`,we),ye?.removeEventListener(`click`,Se),ve?.remove())}}}function Wl(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function Gl(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function Kl(e){let t=0;return e.traverse(e=>{e.isPointLight&&(t+=1)}),t}function ql(e,t){return Object.prototype.hasOwnProperty.call(vs,e)?Q(e,t):e}function Jl(e){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let t=new se({canvas:e,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!t.capabilities.isWebGL2)throw t.dispose(),Error(`WebGL2 context could not be created`);return t.outputColorSpace=r,t.toneMapping=0,t.shadowMap.enabled=!0,t.shadowMap.type=1,t}var Yl=!1;async function Xl(){if(typeof document>`u`||typeof window>`u`)return null;if(Yl)return window.__cabinApp??null;Yl=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Bl(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=Tr(),n=Pr(t),r=ri(),i=null,a=null,s=null,c=null,l=null,u=!1,d=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),f=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),p=NaN,m=0,h=0,g=0,_=0,v=0,y=1,b=!1,x=+(t.getState().viewMode===`cutaway`),S=!1,C=(e,n)=>{if(!s)return;let r=s,i=t.getState().qualityMode;typeof r.setQualityMode==`function`?r.setQualityMode(i,n):typeof r.setPerfTier==`function`?r.setPerfTier(e,n):typeof r.setQuality==`function`&&r.setQuality(n||i===`eco`||e!==`high`,e)},w=e=>{},T=e=>{l?.notifyActivity(),t.setState({audioEnabled:e,vinylPlaying:e}),r.setEnabled(e)},E=e=>{l?.notifyActivity(),i?i.setViewMode(e):t.setViewMode(e),e===`interior`&&t.setState({openCardAreaId:null})},ee=e=>{l?.notifyActivity(),t.getState().viewMode===`interior`?(i?.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),i?.flyToArea(e,!1))},D=()=>{l?.notifyActivity(),i&&(i.isCinemaTourActive()?i.stopCinemaTour():(t.setState({openCardAreaId:null}),i.startCinemaTour()),r.playSfx(`click`))},O=Ul({store:t,canvas:e,autoStart:!1,onFocusArea:ee,onSetViewMode:E,onToggleAudio:T,onEscapeInspect:()=>{l?.notifyActivity(),t.getState().inspectingProp?i?.exitPropInspect():i?.isCinemaTourActive()&&i.stopCinemaTour()},onToggleCinemaTour:D,onPerfTierChange:C,onQualityModeChange:e=>{w(e)},shouldStayAwake:()=>{let e=t.getState(),n=!!i?.isTransitioning?.(),r=+(e.timeOfDay===`day`),a=+(e.viewMode===`cutaway`),o=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-r)>.005||Math.abs(x-a)>.005;return!!(e.cinemaTourActive||e.espressoBrewing||n||b||S||o)},onContextRestored:()=>{w(O.getQualityMode())}});l=O;let k;try{k=Jl(e)}catch{return n(),r.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),O.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}d=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),f=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),k.setPixelRatio(O.getCurrentDpr()),k.setSize(d,f,!1);let A=new o,j=new M(ue.isometric.fov,d/f,.1,150),N=t.getState().qualityMode,P=O.isMobileViewport();O.setPreloaderProgress(.12,Q(`preloader.loadingModel`,t.getState().lang));let F;try{F=await Xe(`/home/`,e=>{O.setPreloaderProgress(.12+Wl(e)*.68)},{isMobile:P,qualityMode:N})}catch{return n(),r.dispose(),k.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),O.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}O.setPreloaderProgress(.84,Q(`preloader.compilingShaders`,t.getState().lang));let I=null,te=null,L=null,R=null,ne=null,z=(e=!0)=>{if(u||!c)return``;j.updateMatrixWorld(!0),c.render(0);let n=k.domElement.toDataURL(`image/png`);if(r.playSfx(`shutter`),e&&typeof document<`u`&&n.startsWith(`data:image/png`)){let e=document.createElement(`a`);e.download=`nordic-cabin-${t.getState().season}.png`,e.href=n,e.rel=`noopener`,e.style.display=`none`,document.body.appendChild(e),e.click(),e.remove()}return n};try{A.add(F.root),a=Pt(A,k,F,{isMobile:P,qualityMode:N,singlePass:N===`eco`}),s=q(F.root,F.lightmapTexture,{isMobile:P,perfTier:O.getPerfTier(),qualityMode:N}),I=zn({terraceTubWater:F.propAnimNodes.terraceTubWater}),A.add(I.group),c=$t(k,A,j,{isMobile:P,initialTier:O.getPerfTier(),singlePass:N===`eco`}),N===`eco`&&typeof c.setSinglePass!=`function`&&c.setBypass(!0),C(O.getPerfTier(),P),O.attachRenderTargets({canvas:e,renderer:k,postPipeline:c,lightingRig:a,onResize:(e,t)=>{d=Math.max(1,e),f=Math.max(1,t),j.aspect=d/f,j.updateProjectionMatrix()}}),i=co(j,e,F,t);let n=i;A.add(n.avatarGroup),te=es(j,e,F,t,{onEnterArea:e=>{O.notifyActivity(),n.enterCabin(e),t.setState({openCardAreaId:null})},onToggleAudio:e=>{O.notifyActivity(),r.setEnabled(e)},onTapFloor:e=>{O.notifyActivity(),n.moveToPoint(e)},onPlaySfx:e=>{r.playSfx(e)},onInspectProp:e=>{O.notifyActivity(),t.setState({openCardAreaId:null}),n.focusProp(e)}});let o=te;L=_s(t,e=>{O.notifyActivity(),t.getState().openCardAreaId===e?t.setState({openCardAreaId:null}):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},{t:ql}),R=Fc(t,{onViewModeChange:E,onSelectArea:(e,r)=>{O.notifyActivity(),r?(n.flyToArea(e,!0),t.setState({openCardAreaId:null})):(t.setState({activeAreaId:e,openCardAreaId:e}),n.flyToArea(e,!1))},onExitExterior:()=>{O.notifyActivity(),n.exitToExterior(),t.setState({activeAreaId:null,openCardAreaId:null})},onSeasonSelect:e=>{O.notifyActivity(),t.setSeason(e)},onSeasonSlider:e=>{O.notifyActivity(),t.setSeasonContinuous(e)},onTimeOfDayToggle:()=>{O.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onAudioToggle:()=>{T(!t.getState().audioEnabled)},onSyncLiveWeather:()=>{O.notifyActivity(),Nr(t,{syncSeason:!0,syncDayNight:!1})},onTriggerProp:e=>{O.notifyActivity(),o.triggerProp(e)},onSetPropValue:(e,n)=>{O.notifyActivity(),t.setPropValue(e,n),e===`Prop_Vinyl_Player`?r.setEnabled(t.getState().audioEnabled):e===`Prop_Wellness_Mirror`?r.playSfx(`mirror_touch`):e===`Prop_Fireplace`?r.playSfx(Number(n)>0?`hearth_ignite`:`hearth_damp`):e===`Prop_Wall_Clock`?r.playSfx(`click`):(e===`Prop_Pill_Box`||e===`Prop_Dumbbells`)&&r.playSfx(`chime`)},onInspectProp:e=>{O.notifyActivity(),e?(t.setState({openCardAreaId:null}),t.markPropDiscovered(e),n.focusProp(e)):n.exitPropInspect(),r.playSfx(`click`)},onSetHearthStage:e=>{O.notifyActivity(),t.setHearthStage(e),r.playSfx(e>0?`hearth_ignite`:`hearth_damp`)},onSetVinylMood:e=>{O.notifyActivity(),t.setVinylMood(e),t.getState().audioEnabled||T(!0),r.playSfx(`vinyl_drop`)},onToggleCinemaTour:D,onCapturePostcard:()=>{O.notifyActivity(),z(!0)},onVirtualMove:(e,t)=>{S=e!==0||t!==0,O.notifyActivity(),n.setVirtualMove(e,t)},onQualityModeToggle:()=>{O.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;O.setQualityMode(e)},onQualityModeChange:e=>{O.notifyActivity(),O.setQualityMode(e)}},{t:ql}),ne=ll(t,(e,r)=>{O.notifyActivity(),n.flyToArea(e,r),r&&t.setState({openCardAreaId:null})})}catch{return n(),ne?.dispose(),R?.dispose(),L?.dispose(),te?.dispose(),i?.dispose(),I?.dispose(),s?.dispose(),a?.dispose(),c?.dispose(),r.dispose(),F.dispose(),k.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),O.showWebGLFallback(Q(`fallback.webglUnavailable`,t.getState().lang)),null}let B=t.getState(),V=O.isMobileViewport(),H=B.qualityMode===`eco`,re=V||H||O.getPerfTier()!==`high`,ie=!1,ae=1,U=1,oe=+!!B.stringLightsOn,se=B.loftBlindsOpen,ce=0,le=!1,W=a,de=s,fe=I,pe=c,G=i,me=te,he=L,K=R,ge=ne,J={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,mainLightDimmer:B.mainLightDimmer,deskLampOn:B.deskLampOn,bedsideLampOn:B.bedsideLampOn,gardenLightsOn:B.gardenLightsOn,blindsOpen:B.loftBlindsOpen,cutawayFactor:0,isMobile:re,qualityMode:B.qualityMode,singlePass:H,hearthStage:B.hearthStage,atriumPendantOn:B.atriumPendantOn,espressoBrewing:B.espressoBrewing,espressoCupReady:B.espressoCupReady,terraceTubOn:B.terraceTubOn,wellnessMirrorMode:B.wellnessMirrorMode,stringLightsOn:B.stringLightsOn,vinylPlaying:B.vinylPlaying,pillTakenToday:B.pillTakenToday,weatherCode:B.weather.weatherCode,viewMode:B.viewMode,cameraDistance:14,frontDoorOpen:B.frontDoorOpen,patioDoorOpen:B.patioDoorOpen,reducedMotion:B.reducedMotion},_e={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,interiorWarmth:ae,fireplaceGlow:0,gardenGlow:U,blindsOpen:se,windStrength:B.reducedMotion?.18:1,rainIntensity:ce,cutawayFactor:0,stringLightsGlow:oe,qualityMode:B.qualityMode,singleLightBoost:H?.24:0},Y={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,chimneySmokeIntensity:B.chimneySmokeIntensity,reducedMotion:B.reducedMotion,hearthStage:B.hearthStage,terraceTubOn:B.terraceTubOn,espressoBrewing:B.espressoBrewing,espressoSteamLevel:B.espressoSteamLevel,cutawayFactor:0,isInterior:B.viewMode===`interior`,isMobile:re},ve={enabled:B.audioEnabled,seasonValue:B.seasonValue,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,isInterior:B.viewMode===`interior`,dayFactor:B.dayFactor,vinylMood:B.vinylMood,espressoBrewing:B.espressoBrewing,terraceTubOn:B.terraceTubOn};w=e=>{if(u)return;let t=O.isMobileViewport(),n=e===`eco`,r=O.getPerfTier();typeof pe.setSinglePass==`function`?(pe.setSinglePass(n),n||(pe.setBypass(!1),pe.setPerfTier(r,t),pe.resize(d,f))):(pe.setBypass(n),n||(pe.setPerfTier(r,t),pe.resize(d,f))),typeof W.setRenderMode==`function`?W.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}):W.setQuality(t||n||r!==`high`,r),typeof de.setQualityMode==`function`?de.setQualityMode(e,t):C(r,t||n);let i=t||n||r!==`high`;J.isMobile=i,J.qualityMode=e,J.singlePass=n,_e.qualityMode=e,Y.isMobile=i};let ye=(e,n,r,i)=>{let a=t.getState(),o=O.isMobileViewport(),s=a.qualityMode,c=s===`eco`,l=o||c||O.getPerfTier()!==`high`,u=a.viewMode===`interior`,d=Gl(a.seasonValue),f=Wl(a.mainLightDimmer*.72+(a.atriumPendantOn?.16:0)+(a.deskLampOn?.1:0)+(a.bedsideLampOn?.12:0)+(a.wellnessMirrorMode>0?.05:0)),p=Wl((a.gardenLightsOn?.78:0)+(a.stringLightsOn?.22:0)),m=+!!a.stringLightsOn,h=Wl(a.loftBlindsOpen),g=d*.45;if(a.vinylMood===`rain`&&(g=Math.max(g,.78)),a.weather.weatherCode>=51&&(g=Math.max(g,.85)),g=Wl(g),!ie)ie=!0,ae=f,U=p,oe=m,se=h,ce=g;else if(e>0){let t=a.reducedMotion?40:10,n=1-Math.exp(-t*e),r=a.reducedMotion?40:6.4,i=1-Math.exp(-r*e),o=a.reducedMotion?40:4.5,s=1-Math.exp(-o*e);ae+=(f-ae)*n,U+=(p-U)*n,oe+=(m-oe)*n,se+=(h-se)*i,ce+=(g-ce)*s}let _=a.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),v=Wl(a.hearthIntensity)*_;J.time=n,J.seasonValue=a.seasonValue,J.dayFactor=a.dayFactor,J.fireplaceOn=a.fireplaceOn,J.hearthIntensity=a.hearthIntensity,J.mainLightDimmer=a.mainLightDimmer,J.deskLampOn=a.deskLampOn,J.bedsideLampOn=a.bedsideLampOn,J.gardenLightsOn=a.gardenLightsOn,J.blindsOpen=a.loftBlindsOpen,J.cutawayFactor=r,J.isMobile=l,J.qualityMode=s,J.singlePass=c,J.hearthStage=a.hearthStage,J.atriumPendantOn=a.atriumPendantOn,J.espressoBrewing=a.espressoBrewing,J.espressoCupReady=a.espressoCupReady,J.terraceTubOn=a.terraceTubOn,J.wellnessMirrorMode=a.wellnessMirrorMode,J.stringLightsOn=a.stringLightsOn,J.vinylPlaying=a.vinylPlaying,J.pillTakenToday=a.pillTakenToday,J.weatherCode=a.weather.weatherCode,J.viewMode=a.viewMode,J.cameraDistance=i,J.frontDoorOpen=a.frontDoorOpen,J.patioDoorOpen=a.patioDoorOpen,J.reducedMotion=a.reducedMotion,W.update(J);let y=typeof W.getActivePointLightCount==`function`?W.getActivePointLightCount():c?1:3;_e.time=n,_e.seasonValue=a.seasonValue,_e.dayFactor=a.dayFactor,_e.interiorWarmth=ae,_e.fireplaceGlow=v,_e.gardenGlow=U,_e.blindsOpen=se,_e.windStrength=a.reducedMotion?.18:1,_e.rainIntensity=ce,_e.cutawayFactor=r,_e.stringLightsGlow=oe,_e.qualityMode=s,_e.singleLightBoost=c||y<=1?.24:0,de.update(_e),Y.time=n,Y.dt=e,Y.seasonValue=a.seasonValue,Y.dayFactor=a.dayFactor,Y.fireplaceOn=a.fireplaceOn,Y.hearthIntensity=a.hearthIntensity,Y.chimneySmokeIntensity=a.chimneySmokeIntensity,Y.reducedMotion=a.reducedMotion,Y.hearthStage=a.hearthStage,Y.terraceTubOn=a.terraceTubOn,Y.espressoBrewing=a.espressoBrewing,Y.espressoSteamLevel=a.espressoSteamLevel,Y.cutawayFactor=r,Y.isInterior=u,Y.isMobile=l,fe.update(Y)},be=(n,i)=>{t.stepSimulation(n);let a=G.update(n),o=a.cutawayFactor,s=!Number.isNaN(p)&&(Math.abs(j.position.x-p)>1e-4||Math.abs(j.position.y-m)>1e-4||Math.abs(j.position.z-h)>1e-4||Math.abs(j.quaternion.x-g)>1e-4||Math.abs(j.quaternion.y-_)>1e-4||Math.abs(j.quaternion.z-v)>1e-4||Math.abs(j.quaternion.w-y)>1e-4);p=j.position.x,m=j.position.y,h=j.position.z,g=j.quaternion.x,_=j.quaternion.y,v=j.quaternion.z,y=j.quaternion.w,b=a.isDragging||s,x=o,me.update(n,i);let c=t.getState(),l=Math.hypot(j.position.x,j.position.y,j.position.z);F.syncBlindSlats?.(),F.updateLod?.(c.viewMode,l,c.inspectingProp),ye(n,i,o,l),ve.enabled=c.audioEnabled,ve.seasonValue=c.seasonValue,ve.fireplaceOn=c.fireplaceOn,ve.hearthIntensity=c.hearthIntensity,ve.isInterior=c.viewMode===`interior`,ve.dayFactor=c.dayFactor,ve.vinylMood=c.vinylMood,ve.espressoBrewing=c.espressoBrewing,ve.terraceTubOn=c.terraceTubOn,r.update(ve),j.updateMatrixWorld(!0),pe.render(n),he.update(j,d,f),K.update(),ge.update(),le||(le=!0,O.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),O.revealCanvas())},xe=()=>{u||(u=!0,Yl=!1,O.dispose(),n(),ge.dispose(),K.dispose(),he.dispose(),me.dispose(),G.dispose(),fe.dispose(),de.dispose(),W.dispose(),pe.dispose(),r.dispose(),F.dispose(),k.dispose(),window.__cabinApp?.dispose===xe&&delete window.__cabinApp)};O.setPreloaderProgress(.88,Q(`preloader.compilingShaders`,t.getState().lang)),ye(0,0,0,Math.hypot(j.position.x,j.position.y,j.position.z)),j.updateMatrixWorld(!0);let Se=typeof pe.ensureReady==`function`?pe.ensureReady():Promise.resolve();if(typeof k.compileAsync==`function`)try{await Promise.all([k.compileAsync(A,j),Se])}catch{k.compile(A,j),await Se}else k.compile(A,j),await Se;if(u||(pe.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),u))return null;O.setPreloaderProgress(.96,Q(`preloader.ready`,t.getState().lang));let Ce={store:t,navigation:G,interactions:me,lightingRig:W,postPipeline:pe,seasonMaterials:de,particles:fe,camera:j,renderer:k,loadedCabin:F,scene:A,audio:r,hotspots:he,hud:K,minimap:ge,lifecycle:O,getPerfTier:()=>O.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{O.notifyActivity(),O.setQualityMode(e)},getCameraPerspective:()=>G.getCameraPerspective(),setCameraPerspective:e=>{O.notifyActivity(),G.setCameraPerspective(e)},getAssetVariant:()=>F.assetVariant??(P?`mobile`:`desktop`),getActivePointLightCount:()=>typeof W.getActivePointLightCount==`function`?W.getActivePointLightCount():Kl(A),isIdleThrottled:()=>O.isIdleThrottled(),getTargetFps:()=>O.getTargetFps(),capturePostcard:z,dispose:xe};return window.__cabinApp=Ce,O.start(be),Ce}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{Xl()},{once:!0}):Xl());