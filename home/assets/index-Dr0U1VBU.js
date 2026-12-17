const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-VTbYQQgX.js","assets/vendor-postprocessing-X2Ip-4CI.js","assets/vendor-three-core-DbnElnNO.js"])))=>i.map(i=>d[i]);
import{At as e,B as t,Bn as n,D as r,Et as i,Fn as a,Gn as o,In as s,Kn as c,Mt as l,N as u,Nn as d,Ot as f,P as p,R as m,U as h,V as g,Vn as _,W as v,ar as y,bt as b,c as x,d as S,dt as C,f as w,g as T,ht as E,jt as D,l as O,m as k,mt as A,nt as ee,o as te,or as j,p as ne,pt as M,rt as re,sr as N,wn as P,yt as ie,z as ae}from"./vendor-three-core-DbnElnNO.js";import{a as oe,i as F,n as I,o as L,r as R,t as se}from"./vendor-three-Dz3UNlL_.js";import{_ as z,a as ce,d as le,g as B,h as ue,i as de,m as fe,o as pe,p as me,s as he,t as ge,u as _e,v as ve,y as V}from"./cabin-shaders-DZlstEpH.js";import{t as ye}from"./japan-world-Dk2zBDdN.js";import{n as be,r as xe,t as H}from"./cabin-ui-CGjiXezC.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var Se=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],U=ve.props.map(e=>e.nodeName),W=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function G(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function K(e){return Array.isArray(e)?e:[e]}function q(e,t){return K(e.material).some(e=>t(e.name||``))}function Ce(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||(t.startsWith(`CD_`)||n.startsWith(`CD_`))&&(t.includes(`Glass`)||n.includes(`Glass`))?!0:q(e,e=>e===`Mat_Int_Glass_Carafe`)}function we(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function J(e,t){return t||Ce(e)||we(e)?!0:q(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function Te(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||t===`CD_18_Mirror_Glass`||n===`CD_18_Mirror_Glass`||q(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function Ee(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||q(e,e=>e===`Mat_Terrace_Tub_Water`)}function De(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function Oe(e,t,n){if(!(e instanceof ie)||De(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new b({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var ke=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Vinyl_Tonearm`,`Prop_Vinyl_Platter`,`Prop_Wall_Clock`,`Clock_Hand_Hour`,`Clock_Hand_Minute`,`Clock_Hand_Second`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Wellness_Mirror_Frame_Mirror`,`CD_18_Mirror_Glass`,`Emissive_Dimmer_Halo`,`Emissive_Mantel_Candles`,`Loft_Blinds_Headrail`,`Desk_Lamp_Arm`,`Bedside_Lamp_Base`,`Study_PC_Chassis`,`Prop_Weather_Anemometer`],Ae=11.5,je=10.6;function Me(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof A?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function Ne(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof A)return r;let i=null;return r.traverse(e=>{!i&&e instanceof A&&(i=e)}),i}function Pe(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=K(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function Fe(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function Y(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof o&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Ie=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Loft_Blinds`,`Prop_String_Lights`,`Prop_Garden_Lights`,`Prop_Weather_Station`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Loft_Sheer_Curtains`,`Terrace_Planter_Foliage`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),X=[`CD_`,`Detail_`,`W2_`,`Living_`,`Study_`,`Loft_`,`Wellness_`,`Blind_Slat_`,`Clock_Hand_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],Le=new Set([`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`]),Re=[`Cabin_Brise_Soleil`],ze=new Set([`Mat_Int_Walnut_Deep`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`]),Be=new Set(`Mat_Yard_Gravel.Mat_Yard_Moss.Mat_Basalt_Flagstone.Mat_Basalt_Flagstone_Warm.Mat_Basalt_Flagstone_Deep.Mat_Garden_Edging.Mat_Obsidian_Plinth.Mat_Oak_Floor.Mat_Birch_Bark.Mat_Soil_Dark.Mat_Planter_Soil.Mat_Int_Soil_Dark.Mat_Int_Brass_Brushed.Mat_Int_Linen_Ivory.Mat_Int_Linen_Oatmeal.Mat_Int_Wool_Rug_Cream.Mat_Int_Walnut_Deep.Mat_Int_Steel_Blackened.Mat_Int_Honed_Travertine.Mat_Int_Beeswax_Candle.Mat_Int_Matcha_Tea.Mat_Int_Towel_Charcoal.Mat_Int_Espresso_Crema.Mat_Int_Porcelain_White.Mat_Int_Ceramic_Dark.Mat_Int_Amber_Apothecary.Mat_Int_Curtain_Sheer_Linen.Mat_Int_Glass_Carafe.Mat_Brushed_Brass`.split(`.`)),Ve=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function He(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function Ue(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function We(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=K(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(e.name===`Terrace_Planter_Foliage`||e.parent?.name===`Terrace_Planter_Foliage`||a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let e of o)if(Ie.has(e)||X.some(t=>e.startsWith(t)))return!1;for(let e of o){if(Le.has(e)||Re.some(t=>e.startsWith(t)))return!0;if(e===`Prop_Terrace_Tub`)return a.some(e=>ze.has(e))}if(a.length>0){if(a.every(e=>Be.has(e)||e.startsWith(`Mat_Int_`)))return!1;if(a.some(e=>Ve.has(e)))return!0}let c=He(e,i);return!(c&&Ue(c))}function Ge(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function Ke(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function qe(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,i=G(`models/nordic_cabin_mobile.glb`,e),a=G(`models/nordic_cabin.glb`,e),o=G(`textures/cabin_lightmap_mobile.webp`,e),s=G(`textures/cabin_lightmap.webp`,e),l=G(`textures/cabin_lightmap.png`,e),u=0,d=0,f=()=>{t&&t(Math.min(1,Math.max(0,u*.8+d*.2)))};await R.ready;let p=new F;p.setMeshoptDecoder(R);let h=new c,[g,_]=await Promise.all([Ge(p,r,i,a,e=>{u=e,f()}),Ke(h,r,o,s,l,e=>{d=e,f()})]),y=g.gltf,b=g.variant,x=_.texture,S=_.variant;u=1,d=1,f(),x.name=`cabin_lightmap`,x.channel=1,x.colorSpace=``,x.flipY=!1,x.generateMipmaps=!0,x.minFilter=re,x.magFilter=ee,x.wrapS=ne,x.wrapT=ne,x.needsUpdate=!0;let C=y.scene;C.name=`Nordic_Cabin_Root`,C.updateMatrixWorld(!0);let w={};for(let e of Se){let t=C.getObjectByName(e);if(t)w[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new m;t.name=e,C.add(t),w[e]=t}}let T={};for(let e of U){let t=C.getObjectByName(e);if(t)T[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new m;t.name=e,C.add(t),T[e]=t}}let E=Me(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Platter`),D=Me(T.Prop_Vinyl_Player,C,`Prop_Vinyl_Tonearm`),O=Me(T.Prop_Pill_Box,C,`Prop_Pill_Box_Lid`),k=Me(T.Prop_Weather_Station,C,`Prop_Weather_Anemometer`),j=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Hour`),N=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Minute`),P=Me(T.Prop_Wall_Clock,C,`Clock_Hand_Second`),ie=Ne(T.Prop_Terrace_Tub,C,`Terrace_Tub_Water`),ae=Ne(T.Prop_Study_PC,C,`Emissive_PC_Screen_L`),oe=Ne(T.Prop_Study_PC,C,`Emissive_PC_Screen_R`),I=[];(T.Prop_Loft_Blinds??C).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&I.push(e)}),I.sort((e,t)=>e.name.localeCompare(t.name));let L={};for(let e of W)L[e]=[];let se=[],z=new Set,ce=[],le=new Set,B=new Map,ue=new Map,de=new Set,fe=new te,pe=0;for(let e of Se){let t=w[e],n=ve.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof A))return;let o=Ee(a),s=Te(a),c=Ce(a),l=we(a),u=J(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=Oe(t,ue,de);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=Oe(a.material,ue,de);e!==a.material&&(a.material=e)}}let d=Pe(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),le.has(a)||(le.add(a),ce.push(a));else if(d!==null||i){let e=d??`cove`;z.has(a)||(z.add(a),Fe(a,e,B),L[e].push(a),se.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of K(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of K(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&K(a.material).every(e=>e.transparent),i=!r&&We(a,e,t,n.castShadow,fe);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of K(a.material))e.forceSinglePass=!0;i&&(pe+=1)}})}let me=ue.size;for(let e of de)e.dispose();de.clear();let he=!1,ge=null,_e=[],V=new Float32Array,ye=new Float32Array,be=new M,xe=new M,H=T.Prop_Loft_Blinds??null;if(H&&I.length>=4){let e=[];for(let t=0;t<I.length;t+=1){let n=I[t],r=null;n instanceof A?r=n:n.traverse(e=>{!r&&e instanceof A&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,i=Array.isArray(t.material)?null:t.material;if(r>0&&i!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===i||!!e.material.name&&e.material.name===i.name})&&i){ge=new v(t.geometry,i,e.length),ge.name=`Loft_Blinds_Slats_Instanced`,ge.castShadow=!1,ge.receiveShadow=!0,ge.frustumCulled=!1,H.add(ge);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(pe=Math.max(0,pe-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}_e=e,V=new Float32Array(e.length),ye=new Float32Array(e.length),V.fill(NaN),ye.fill(NaN),he=!0}}}let q=()=>{if(!ge||!H||_e.length===0)return;let e=!1;for(let t=0;t<_e.length;t+=1){let n=_e[t].pivot,r=n.rotation.x,i=n.position.y,a=V[t],o=ye[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<_e.length;e+=1){let{pivot:n,mesh:r}=_e[e];n.parent===H?(n.updateMatrix(),r===n?be.copy(n.matrix):r.parent===n?(r.updateMatrix(),be.multiplyMatrices(n.matrix,r.matrix)):(t||=(H.updateMatrixWorld(!0),xe.copy(H.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),be.multiplyMatrices(xe,r.matrixWorld))):(t||=(H.updateMatrixWorld(!0),xe.copy(H.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),be.multiplyMatrices(xe,r.matrixWorld)),ge.setMatrixAt(e,be),V[e]=n.rotation.x,ye[e]=n.position.y}ge.instanceMatrix.needsUpdate=!0};he&&(q(),ge?.computeBoundingBox(),ge?.computeBoundingSphere());let De=[],Ie=new Set,X=e=>{e&&!Ie.has(e)&&e!==C&&(Ie.add(e),De.push(e))};for(let e=0;e<ke.length;e+=1){let t=ke[e];X(T[t]??C.getObjectByName(t))}for(let e=0;e<ce.length;e+=1)X(ce[e]);C.traverse(e=>{((e.name||``).startsWith(`CD_`)||e instanceof A&&Ce(e))&&X(e)});let Le=e=>{let t=e.parent;for(;t&&t!==C;){if(Ie.has(t))return!0;t=t.parent}return!1},Re=[],ze=0;for(let e=0;e<De.length;e+=1){let t=De[e];Le(t)||Re.push(t)}let Be=new Set;for(let e=0;e<Re.length;e+=1)Re[e].traverse(e=>{e instanceof A&&e.visible&&!Be.has(e)&&(Be.add(e),ze+=1)});let Ve=!1,He=0,Ue=e=>{if(e===Ve)return;Ve=e;let t=!e;for(let e=0;e<Re.length;e+=1)Re[e].visible=t;He=e?ze:0},qe=(e,t,n)=>e!==`isometric`||n!==null?(Ue(!1),He):(!Ve&&t>Ae?Ue(!0):Ve&&t<je&&Ue(!1),He),Je=()=>He;w.Col_Walkable.visible=!1;let Z=0;return C.traverse(e=>{e instanceof A&&!e.userData.skipLightmap&&!Ee(e)&&!Te(e)&&e.geometry.hasAttribute(`uv1`)&&(Z+=1)}),{gltf:y,root:C,lightmapTexture:x,groups:w,props:T,propAnimNodes:{vinylPlatter:E,vinylTonearm:D,pillBoxLid:O,weatherAnemometer:k,blindSlats:I,clockHandHour:j,clockHandMinute:N,clockHandSecond:P,terraceTubWater:ie,pcScreenLeft:ae,pcScreenRight:oe},emissives:L,emissiveMeshes:se,mirrorMeshes:ce,uv1MeshCount:Z,shadowCasterCount:pe,assetVariant:b,lightmapVariant:S,physicalDowngradedCount:me,blindInstanced:he,updateLod:qe,getLodCulledCount:Je,syncBlindSlats:q,dispose:()=>{let e=new Set,t=new Set,n=new Set;x.dispose(),n.add(x),ge?.dispose(),C.traverse(r=>{if(r instanceof A){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of K(r.material))Y(e,t,n)}})}}}var Je=`kyoto-sky-detail-v1`,Z=`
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

  // Warm peach-gold undersides scaled cleanly to the active season & diurnal twilight/dawn/dusk warmth
  float sunWarmth = clamp((sunGlowCol.r - sunGlowCol.b) * 2.2, 0.0, 1.0);
  float goldenWarmLift = smoothstep(0.95, 1.42, sunGlowStrength) * sunWarmth;
  vec3 nightPeachUnderside = mix(
    sunGlowCol * 0.94,
    sunGlowCol * vec3(1.16, 1.08, 0.86) + vec3(0.044, 0.022, 0.007),
    sunWarmth
  );
  float sunForward = safePow(sunCos, mix(3.2, 2.4, dayFactor));
  vec3 dayNeutralWisp = mix(
    vec3(0.78, 0.81, 0.85),
    sunGlowCol * 0.45 + vec3(0.47, 0.44, 0.39),
    0.36 + 0.48 * sunForward
  );
  // Preserve rich Kyoto rose-apricot dawn (0.56) & molten persimmon dusk (0.84) cirrus underglow
  vec3 dayGoldenWisp = mix(
    sunGlowCol * 0.82 + vec3(0.14, 0.11, 0.12),
    sunGlowCol * vec3(1.12, 0.98, 0.78) + vec3(0.05, 0.024, 0.008),
    0.32 + 0.68 * sunForward
  );
  vec3 daySunlitWisp = mix(dayNeutralWisp, dayGoldenWisp, goldenWarmLift * 0.85);
  vec3 litUnderside = mix(nightPeachUnderside, daySunlitWisp, dayFactor);

  // Grazing twilight rays illuminate lower cirrus bellies and thin translucent edges
  float horizonKiss = smoothstep(0.30, 0.032, elev);
  float nightUnderlit = clamp(
    (0.14 + 0.86 * sunForward) * horizonKiss * (0.42 + 0.58 * edgeTrans) * sunGlowStrength,
    0.0,
    0.88
  );
  float dayUnderlit = clamp(
    (0.50 + 0.50 * sunForward) * (0.54 + 0.46 * edgeTrans) * (0.64 + 0.36 * min(sunGlowStrength, 1.45)),
    0.0,
    0.94
  );
  vec3 cirrusCol = mix(cloudBody, litUnderside, mix(nightUnderlit, dayUnderlit, dayFactor));

  // Subtle cool silver-blue moonlight rim on cirrus wisps grazing the crescent moon
  float moonEff = min(moonVis, 1.25);
  float moonRim = kyotoMiePhase(moonCos, 0.72) * (0.45 + 0.55 * edgeTrans) * moonEff;
  cirrusCol += moonTint * moonRim * 0.11 * (1.0 - dayFactor);

  // Preserve crisp crescent moon silhouette where cirrus drifts across the lunar disc
  float moonClear = 1.0 - smoothstep(0.9980, 0.9997, moonCos) * 0.58 * min(moonVis, 1.0);
  float alpha = outCirrusOcc * mix(0.42, 0.38 + 0.06 * goldenWarmLift, dayFactor) * moonClear;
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
  // Whisper-soft Arashiyama Milky Way band emerging ONLY during deep starry midnight (uStarVisibility > 1.15)
  float midnightDeep = smoothstep(1.15, 1.55, starVisibility) * nightVis;
  if (midnightDeep > 0.005 && elev > 0.12) {
    float galPlane = dot(skyDir, normalize(vec3(0.52, -0.34, 0.78)));
    float galBand = exp(-galPlane * galPlane * 16.0) * smoothstep(0.12, 0.34, elev);
    float galDust = skyNoise2D(skyDir.xz * 7.5 + vec2(skyDir.y * 5.2, 2.7));
    float galRift = smoothstep(0.32, 0.78, galDust);
    vec3 galCol = mix(vec3(0.06, 0.10, 0.19), vec3(0.13, 0.17, 0.28), galRift);
    stars += galCol * galBand * (0.28 + 0.72 * galRift) * midnightDeep * 0.34;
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
`,Ye=`  // Wispy backlit high-altitude blue-hour cirrus veil (peach-gold undersides -> sunlit morning wisps)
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
  }`,Xe=`  // --- 2. Astronomical Upper-Sky Twilight Stars & Gentle Scintillation (fade cleanly in daylight) ---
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
  }`,Ze=`  // --- 3. Crescent Moon & Physical Mie-Like Silver-Blue Atmospheric Corona Halo ---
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
  }`,Qe=`    // Saddle Mist Ribbon A: slow drifting moonlit mist cradled strictly below Layer 3 crests & above Layer 2 saddles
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
`,$e=`    // Saddle Mist Ribbon B: closer parallax translucent mist nestled strictly below Layer 2 crests & above Layer 1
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
`,et=`      // Soft misty forest trough veil hovering above horizon without lifting the dark floor
      float nearFloorGuard = smoothstep(-0.008, 0.016, elev);
      float troughRibbon = exp(-safePow(abs(elev - 0.010) / 0.036, 2.0))
        * (0.62 + 0.38 * mistWispSoft)
        * nearFloorGuard;
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.32, 0.40, uDayFactor));`,tt={helpersBefore:`void main() {`,cirrusBlock:`  // Painterly wispy twilight stratocumulus streaks catching warm sunset underglow near WNW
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
      nearCol = mix(nearCol, valleyMistCol, troughRibbon * mix(0.36, 0.44, uDayFactor));`},nt=`[${Je}]`;function rt(e){if(e.includes(nt))return{fragmentShader:e,applied:!0,matchedAnchors:Object.keys(tt),missingAnchors:[]};let t=[],n=[];for(let[r,i]of Object.entries(tt))e.includes(i)?t.push(r):n.push(r);if(n.length>0)return{fragmentShader:e,applied:!1,matchedAnchors:t,missingAnchors:n};let r=e;return r=r.replace(tt.helpersBefore,`${Z}\n${tt.helpersBefore}`),r=r.replace(tt.cirrusBlock,Ye),r=r.replace(tt.starsBlock,Xe),r=r.replace(tt.moonBlock,Ze),r=r.replace(tt.midRidgeBefore,`${Qe}\n${tt.midRidgeBefore}`),r=r.replace(tt.nearRidgeBefore,`${$e}\n${tt.nearRidgeBefore}`),r=r.replace(tt.nearTroughBlock,et),{fragmentShader:r,applied:!0,matchedAnchors:t,missingAnchors:[]}}function it(e){return rt(e).fragmentShader}var at=`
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
`,ot=`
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

  // Fast-path early exit for below-horizon lower hemisphere (skips all 4-octave ridgeFbm,
  // cloudFbm, starfield, and moon ALU across the lower screen before terrain depth draws).
  if (elev < -0.06) {
    vec3 nadirFast = clamp(uNadirColor, vec3(0.0), vec3(mix(0.84, 0.94, uDayFactor)));
    gl_FragColor = vec4(nadirFast, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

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

  // --- 5. Ground Hemisphere Below Horizon (velvety seamless transition into uNadirColor by -0.06) ---
  float belowMask = smoothstep(0.006, -0.058, elev);
  if (belowMask > 0.001) {
    vec3 valleyFloor = mix(valleyMistCol * mix(0.74, 0.88, uDayFactor), uNadirColor, smoothstep(-0.004, -0.058, elev));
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
`;function st(e){return e<0?0:e>1?1:e}function ct(e){let t=st(e);return t*t*(3-2*t)}function lt(e,t){let n=he(e);if(t.blueHour=0,t.midnight=0,t.dawn=0,t.noon=0,t.dusk=0,n>=.06&&n<.28){let e=ct((n-.06)/.22);t.blueHour=1-e,t.midnight=e}else if(n>=.28&&n<.56){let e=ct((n-.28)/.28);t.midnight=1-e,t.dawn=e}else if(n>=.56&&n<.68){let e=ct((n-.56)/.12);t.dawn=1-e,t.noon=e}else if(n>=.68&&n<.84){let e=ct((n-.68)/.16);t.noon=1-e,t.dusk=e}else{let e=ct((n>=.84?n-.84:n+.16)/.22);t.dusk=1-e,t.blueHour=e}return t}function Q(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=ct(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function ut(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function dt(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function ft(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function pt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=e,t.fillRect(0,0,256,256)}let n=new S(e);return n.name=`bollard_pool_radial`,n.colorSpace=d,n.wrapS=ne,n.wrapT=ne,n.needsUpdate=!0,n}function mt(){let e=document.createElement(`canvas`);e.width=256,e.height=256;let t=e.getContext(`2d`);if(t){t.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let n=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;t.beginPath(),t.moveTo(n+o,r),t.lineTo(n+i-o,r),t.quadraticCurveTo(n+i,r,n+i,r+o),t.lineTo(n+i,r+a-o),t.quadraticCurveTo(n+i,r+a,n+i-o,r+a),t.lineTo(n+o,r+a),t.quadraticCurveTo(n,r+a,n,r+a-o),t.lineTo(n,r+o),t.quadraticCurveTo(n,r,n+o,r),t.closePath(),t.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,t.fill()}}let n=new S(e);return n.name=`plinth_contact_shadow`,n.colorSpace=d,n.wrapS=ne,n.wrapT=ne,n.needsUpdate=!0,n}var ht=`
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
`,gt=`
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
`,_t=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function vt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=xt(n,new j);t.push(e)}else for(let e of B.soffitDownlights)t.push(new j(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=xt(t,new j);n.push(e)}else for(let e of _t)n.push(new j(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),a=new T(1,1,24,1,!0);a.translate(0,-.5,0);let o=new Float32Array(r*2),c=new h(o,2);a.setAttribute(`aConeMeta`,c);let l={uApexColor:{value:new k(`#ffd498`)},uBaseColor:{value:new k(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},u=new s({name:`Mat_Volumetric_Light_Cones`,vertexShader:ht,fragmentShader:gt,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new v(a,u,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new i,p=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=0,o[p*2+1]=a,p+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=1,o[p*2+1]=.95,p+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(p,f.matrix),o[p*2]=1,o[p*2+1]=.82,p+=1;return d.count=p,d.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:d,uniforms:l,dispose:()=>{a.dispose(),u.dispose()}}}var yt=`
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
`,bt=`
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
`;function xt(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function St(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[xt(e,new j)];let r=t*t,i=e.matrixWorld,a=new j,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new j(e.cx,e.cy,e.cz))}function Ct(t){t.root.updateMatrixWorld(!0);let n=[];if(t.emissives.flames.length>0){let e=xt(t.emissives.flames[0],new j);e.x+=.14,n.push({pos:e,groupId:0,radius:.95,colorMix:1,weight:.34})}else n.push({pos:new j(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(t.emissives.bollard.length>1)for(let e of t.emissives.bollard){let t=xt(e,new j);n.push({pos:t,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of B.gardenBollards)n.push({pos:new j(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(t.emissives.stringBulbs.length===1){let e=St(t.emissives.stringBulbs[0],.14);for(let t of e)n.push({pos:t,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let e of t.emissives.stringBulbs){let t=xt(e,new j);n.push({pos:t,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(t.emissives.sconces.length>=3)for(let e of t.emissives.sconces){let t=xt(e,new j);n.push({pos:t,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of _t)n.push({pos:new j(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(t.emissives.atriumPendant.length>0){let e=xt(t.emissives.atriumPendant[0],new j);n.push({pos:e,groupId:4,radius:.78,colorMix:0,weight:.18})}if(t.emissives.deckLantern.length>0){let e=xt(t.emissives.deckLantern[0],new j);n.push({pos:e,groupId:5,radius:.38,colorMix:.22,weight:.24})}let r=Math.max(1,n.length),a=new e(1,1),o=new Float32Array(r*4),c=new h(o,4);a.setAttribute(`aHaloMeta`,c);let l={uWarmAmber:{value:new k(`#ffbe66`)},uFireAmber:{value:new k(`#ff7a29`)},uGroupDriveA:{value:new N(1,1,1,1)},uGroupDriveB:{value:new y(1,1)}},u=new s({name:`Mat_SinglePass_Glow_Halos`,vertexShader:yt,fragmentShader:bt,uniforms:l,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),d=new v(a,u,r);d.name=`SinglePass_Glow_Halos`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=4,d.visible=!1;let f=new i;for(let e=0;e<n.length;e+=1){let t=n[e];f.position.copy(t.pos),f.rotation.set(0,0,0),f.scale.set(1,1,1),f.updateMatrix(),d.setMatrixAt(e,f.matrix),o[e*4]=t.groupId,o[e*4+1]=t.radius,o[e*4+2]=t.colorMix,o[e*4+3]=t.weight}return d.count=n.length,d.instanceMatrix.needsUpdate=!0,c.needsUpdate=!0,{mesh:d,uniforms:l,dispose:()=>{a.dispose(),u.dispose()}}}var wt=384,Tt=192,Et=512,Dt=256,Ot=wt/Et,kt=.333,At=1,jt=16,Mt=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function Nt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Pt(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function Ft(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function It(e,t){let n=new S(e);return n.name=t,n.flipY=!1,n.generateMipmaps=!1,n.minFilter=ee,n.magFilter=ee,n.wrapS=ne,n.wrapT=ne,n.colorSpace=d,n.needsUpdate=!0,n}function $(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof b?i.clone():new b;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function Lt(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=wt,t.height=Tt;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=wt,r.height=Tt;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=It(t,`PC_Dashboard_Left_Live`),s=It(r,`PC_Dashboard_Right_Live`),c=$(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=$(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(Ot,0,0,Ot,0,0);let i=Et,a=Dt,o=e.time,s=st(e.dayFactor),c=st(e.mainLightDimmer),l=st(e.hearthIntensity),u=Ft(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),Nt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20);let d=e.timePhase===void 0?s>.5?`dawn`:`blue_hour`:ce(e.timePhase).stopKey,f=e.timePhase===void 0?s>.5?`DAY`:`DUSK`:d===`midnight`?`NIGHT`:d===`dawn`?s>.92&&Math.abs(he(e.timePhase)-.68)<.07?`DAY`:`DAWN`:d===`dusk`?`SUNSET`:`DUSK`;Nt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(f,467,20),r.textAlign=`left`,Nt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let p=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,p-.65,p),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(p)*56,136+Math.sin(p)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let m=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of m){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((p-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let h=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*h,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(Pt(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,Nt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let g=19.2+l*3.6+c*.8,_=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,v=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,y=[{label:`INDOOR`,valueText:`${g.toFixed(1)}°C`,ratio:st((g-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${_.toFixed(1)}°C`,ratio:st((_+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:v,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],b=82;for(let e of y){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,b),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,b),r.textAlign=`left`,Nt(r,252,b+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(Nt(r,252,b+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,b+6,2,8);b+=32}let x=e.vinylPlaying===!0,S=e.terraceTubOn!==!1;Nt(r,252,214,110,19,5),r.fillStyle=x?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=x?`#ffbe73`:`#6c809a`,r.fillText(x?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),Nt(r,372,214,112,19,5),r.fillStyle=S?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=S?`#5ce1e6`:`#6c809a`,r.fillText(S?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(Ot,0,0,Ot,0,0);let n=Et,r=Dt,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),Nt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,Nt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),Nt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,Nt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),Nt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=Mt.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=Mt[e],r=e===u-1?st(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(st(Mt[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),Nt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;Nt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}Nt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday,g=0;if(e.timePhase!==void 0&&Number.isFinite(e.timePhase)){let t=ce(e.timePhase).stopKey;g=t===`midnight`?1:t===`dawn`?2:t===`dusk`?3:0}return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16|g<<17};return{update:(e,t,n)=>{let r=st(e.dayFactor),i=C.lerp(.94,.84,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>jt&&y===0))return;let u=e.reducedMotion?At:kt;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function Rt(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof b)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new k(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new k(`#463f38`):r===`stringBulbs`?new k(`#2b2724`):r===`wellnessHalo`?new k(`#202328`):r===`tubLed`?new k(`#182126`):r===`stepLed`?new k(`#231d19`):r===`hearth`?e.clone():new k(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new k(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function zt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:st(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function Bt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:st(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function Vt(n,a,o,c){let l=c?.isMobile??!1,u=c?.qualityMode??(l?`eco`:`ultra`),d=c?.singlePass??u===`eco`,f=new m;f.name=`Cabin_Lighting_Rig`,n.add(f),a.shadowMap.enabled=!0,a.shadowMap.type=1,a.shadowMap.autoUpdate=!1,a.shadowMap.needsUpdate=!0;let h=new oe(a);h.compileEquirectangularShader();let g=new I,y=h.fromScene(g,.04);g.dispose(),h.dispose(),n.environment=y.texture,n.environmentIntensity=.16,n.background=null;let x=new p(2042688,.005);n.fog=x;let S=new j(-.74,.068,-.669).normalize(),w=new j(-.66,.24,-.712).normalize(),T=new j(0,-.34,-.94).normalize(),O=new j(.76,.14,-.635).normalize(),ee=new j(-.28,.44,-.852).normalize(),te=new j(-.78,.105,-.616).normalize(),ne=new j(.46,.27,-.846).normalize(),M=new j(.14,.42,-.896).normalize(),re=new j(-.62,.18,-.765).normalize(),N=new j(.66,.14,-.738).normalize(),P={uZenithColor:{value:new k(`#0d172c`)},uMidColor:{value:new k(`#21314d`)},uHorizonColor:{value:new k(`#2c3952`)},uSunGlowColor:{value:new k(`#c67b4e`)},uMountainNear:{value:new k(`#0c1522`)},uMountainMid:{value:new k(`#18263a`)},uMountainFar:{value:new k(`#293a52`)},uNadirColor:{value:new k(`#070d17`)},uMoonTint:{value:new k(`#c8daf5`)},uSunDir:{value:S.clone()},uMoonDir:{value:ne.clone()},uSunGlowStrength:{value:1},uMoonStrength:{value:.88},uStarVisibility:{value:.78},uDayFactor:{value:0},uTime:{value:0}},ie=new _(185,24,14),ae=new s({name:`Mat_Backdrop_Void`,vertexShader:at,fragmentShader:it(ot),uniforms:P,side:1,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!0}),F=new A(ie,ae);F.name=`Backdrop_Void`,F.frustumCulled=!1,F.renderOrder=-1e3,F.castShadow=!1,F.receiveShadow=!1,f.add(F);let L=new r(0x98b8ea,.58);L.name=`Light_Key_Directional`,L.position.set(-13.8,16.2,11.4),L.target.position.set(0,1.4,0),L.castShadow=!0,L.shadow.mapSize.set(2048,2048),L.shadow.camera.left=-17.5,L.shadow.camera.right=17.5,L.shadow.camera.top=17.5,L.shadow.camera.bottom=-17.5,L.shadow.camera.near=4,L.shadow.camera.far=52,L.shadow.bias=-75e-5,L.shadow.normalBias=.052,L.shadow.radius=2.6,f.add(L),f.add(L.target);let R=new r(0xa8bedc,.58);R.name=`Light_Rim_Directional`,R.position.set(-14.8,9.2,-12.6),R.target.position.set(0,2,0),R.castShadow=!1,f.add(R),f.add(R.target);let se=new t(2110809,857360,.16);se.name=`Light_Hemisphere_Fill`,f.add(se);let z=new D(0xff6616,8.2,9.6,2);z.name=`Light_Interior_Hearth`,z.position.set(-3.22,1.04,.5),z.castShadow=!1,f.add(z);let le=new D(0xff9e44,8.8,14.8,2);le.name=`Light_Interior_LivingStudy`,le.position.set(.55,2.55,.18),le.castShadow=!1;let ue=new D(0xffa64d,8,12,2);ue.name=`Light_Interior_Loft`,ue.position.set(2.15,4.48,-1.25),ue.castShadow=!1;let de=pt(),fe=new e(1.85,1.85),pe=new E({name:`Mat_Bollard_Light_Pool`,map:de,color:new k(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,fog:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),me=B.gardenBollards,he=Math.max(1,me.length),ge=new v(fe,pe,he);ge.name=`Garden_Bollard_Pools`,ge.castShadow=!1,ge.receiveShadow=!1,ge.frustumCulled=!1,ge.renderOrder=2,ge.count=me.length;let _e=new i;_e.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<me.length;e+=1){let t=me[e];_e.position.set(t.position[0],t.position[1]+.045,t.position[2]),_e.scale.set(1,1,1),_e.updateMatrix(),ge.setMatrixAt(e,_e.matrix)}ge.instanceMatrix.needsUpdate=!0,f.add(ge);let ve=mt(),V=new e(23.5,22.5),ye=new E({name:`Mat_Plinth_Contact_Shadow`,map:ve,transparent:!0,opacity:.72,depthWrite:!1,fog:!1}),be=new v(V,ye,1);be.name=`Plinth_Contact_Shadow`,be.castShadow=!1,be.receiveShadow=!1,be.frustumCulled=!1,be.renderOrder=-10,be.visible=!1,_e.position.set(0,-.955,0),_e.rotation.set(-Math.PI*.5,0,0),_e.scale.set(1,1,1),_e.updateMatrix(),be.setMatrixAt(0,_e.matrix),be.instanceMatrix.needsUpdate=!0,f.add(be);for(let e of o.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof b&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let xe=Lt(o),H=Rt(o),Se=vt(o);f.add(Se.mesh);let U=Ct(o);f.add(U.mesh);let W={spring:{zenith:new k(`#14142b`),midSky:new k(`#2b2948`),horizon:new k(`#4c425e`),sunGlow:new k(`#c97f8d`),mountainNear:new k(`#151929`),mountainMid:new k(`#272b44`),mountainFar:new k(`#3d3b57`),nadir:new k(`#0b0d1a`),moonTint:new k(`#e2d6f0`)},summer:{zenith:new k(`#071124`),midSky:new k(`#132642`),horizon:new k(`#26415f`),sunGlow:new k(`#4d7ea8`),mountainNear:new k(`#0a1724`),mountainMid:new k(`#152a3f`),mountainFar:new k(`#223b57`),nadir:new k(`#060d18`),moonTint:new k(`#b8d8f8`)},autumn:{zenith:new k(`#0d172c`),midSky:new k(`#21314d`),horizon:new k(`#2c3952`),sunGlow:new k(`#c67b4e`),mountainNear:new k(`#0c1522`),mountainMid:new k(`#18263a`),mountainFar:new k(`#293a52`),nadir:new k(`#070d17`),moonTint:new k(`#c8daf5`)},winter:{zenith:new k(`#0a1a36`),midSky:new k(`#1c3557`),horizon:new k(`#455e7d`),sunGlow:new k(`#8fb4d9`),mountainNear:new k(`#112136`),mountainMid:new k(`#243b57`),mountainFar:new k(`#3a5473`),nadir:new k(`#0a1424`),moonTint:new k(`#e2eeff`)}},G={spring:{zenith:new k(`#2462b0`),midSky:new k(`#68a4dc`),horizon:new k(`#d8dce4`),sunGlow:new k(`#f7d8c2`),mountainNear:new k(`#3c595c`),mountainMid:new k(`#6a8ca6`),mountainFar:new k(`#a4bfd4`),nadir:new k(`#5a7585`),moonTint:new k(`#fff8f2`)},summer:{zenith:new k(`#1958ad`),midSky:new k(`#5298de`),horizon:new k(`#c4dceb`),sunGlow:new k(`#f5e5c2`),mountainNear:new k(`#305454`),mountainMid:new k(`#5c86a4`),mountainFar:new k(`#92b6d1`),nadir:new k(`#4c7085`),moonTint:new k(`#ffffff`)},autumn:{zenith:new k(`#1b5fc0`),midSky:new k(`#5c9ee0`),horizon:new k(`#eedcc0`),sunGlow:new k(`#ffc673`),mountainNear:new k(`#2c474a`),mountainMid:new k(`#567994`),mountainFar:new k(`#8baac4`),nadir:new k(`#4d6a78`),moonTint:new k(`#fff6e8`)},winter:{zenith:new k(`#25589e`),midSky:new k(`#6c9ed1`),horizon:new k(`#cddbe8`),sunGlow:new k(`#ebe4d4`),mountainNear:new k(`#3f576e`),mountainMid:new k(`#6e8ba6`),mountainFar:new k(`#a6bdd4`),nadir:new k(`#586f85`),moonTint:new k(`#f0f6ff`)}},K={zenith:new k(`#040814`),midSky:new k(`#0b1428`),horizon:new k(`#142138`),sunGlow:new k(`#1c2b48`),mountainNear:new k(`#060c16`),mountainMid:new k(`#0d1828`),mountainFar:new k(`#16253b`),nadir:new k(`#03060d`),moonTint:new k(`#dcebff`)},q={zenith:new k(`#20569e`),midSky:new k(`#7d8eb8`),horizon:new k(`#e8baa8`),sunGlow:new k(`#ffb98a`),mountainNear:new k(`#2f3f4e`),mountainMid:new k(`#5b6d88`),mountainFar:new k(`#999db6`),nadir:new k(`#4a5a6e`),moonTint:new k(`#fff2e8`)},Ce={zenith:new k(`#182b59`),midSky:new k(`#5a4366`),horizon:new k(`#d97d4a`),sunGlow:new k(`#ff963c`),mountainNear:new k(`#1a1826`),mountainMid:new k(`#372b40`),mountainFar:new k(`#6d4b57`),nadir:new k(`#191421`),moonTint:new k(`#f5dcc4`)},we=new k(`#8cb6f5`),J=new k(`#ffd2b0`),Te=new k(`#ffaa5c`),Ee=new j(9.5,19.5,12.5),De=new j(16.5,10.8,11.2),Oe=new j(-18.2,9.6,10.4),ke=new k(`#8db8f2`),Ae=new k(`#e8c4c0`),je=new k(`#e09674`),Me=new k(`#122244`),Ne=new k(`#d9c4d0`),Pe=new k(`#9a6868`),Fe=new k(`#070d0c`),Y=new k(`#36383a`),Ie=new k(`#261d1c`),X=new k(`#9eb7eb`),Le=new k(`#8cb4ed`),Re=new k(`#98b8ea`),ze=new k(`#b2d2fa`),Be=new k(`#fff2e2`),Ve=new k(`#fff8ef`),He=new k(`#ffd096`),Ue=new k(`#e2efff`),We=new j(-13.8,16.2,11.4),Ge=new j(-12.6,17,13.2),Ke=new j(-11.5,19.2,13.6),qe=new j(-15.8,12.2,12.2),Je=new j(-13.4,12.8,14.5),Z=new k(`#b6b8e6`),Ye=new k(`#88b2eb`),Xe=new k(`#a8bedc`),Ze=new k(`#c4dcf8`),Qe=new k(`#cde0f4`),$e=new k(`#bddaf7`),et=new k(`#e8cca8`),tt=new k(`#d2e4f8`),nt=new k(`#263056`),rt=new k(`#1a3056`),ht=new k(`#203559`),gt=new k(`#28426a`),_t=new k(`#0d1510`),yt=new k(`#111a24`),bt=new k(`#b7d0ea`),xt=new k(`#a8ccf0`),St=new k(`#d8c0a6`),wt=new k(`#c6dbf0`),Tt=new k(`#343d2f`),Et=new k(`#4d5c6c`),Dt=new k(`#ff4d12`),Ot=new k(`#ff6616`),kt=new k(`#ff9836`),At=new k(`#ffae52`),jt=new k(`#4be8dc`),Mt=new k(`#84df8e`),Nt=new k(`#ffce92`),Pt=new k(`#e6f2ff`),Ft=new k(`#34ebdc`),It=new k(`#5be89d`),$=new k,Vt=new k,Ht=new k,Ut=new k,Wt=new j,Gt=new j,Kt={spring:0,summer:0,autumn:1,winter:0},qt={blueHour:1,midnight:0,dawn:0,noon:0,dusk:0},Jt=l,Yt=u,Xt=d,Zt=l?`balanced`:`high`,Qt=1,$t=!1,en=0,tn=1,nn=1,rn=1,an=1,on=1,sn=1,cn=1,ln=0,un=1,dn=a.shadowMap.enabled,fn=a.domElement.width,pn=a.domElement.height,mn=new j(NaN,NaN,NaN),hn=NaN,gn=NaN,_n=-1,vn=NaN,yn=NaN,bn,xn,Sn=o.props.Prop_Front_Door??null,Cn=o.props.Prop_Patio_Door??null,wn=o.groups.Roof_Detachable??null,Tn=wn?wn.position.y:0,En=0,Dn=[];if(wn)for(let e=0;e<o.emissives.soffit.length;e+=1){let t=o.emissives.soffit[e],n=t,r=!1;for(;n;){if(n===wn){r=!0;break}n=n.parent}r||Dn.push(t)}let On=o.propAnimNodes.blindSlats[0]??null,kn=Sn?Sn.rotation.y:0,An=Cn?Cn.position.x:0,jn=wn?wn.position.y:0,Mn=!wn||wn.visible,Nn=On?On.rotation.x:0,Pn=!1,Fn=null,In=e=>{Pn=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Fn=window.matchMedia(`(prefers-reduced-motion: reduce)`),Pn=Fn.matches,Fn.addEventListener?.(`change`,In)}catch{Fn=null}let Ln=()=>{un=Math.max(un,1),a.shadowMap.enabled&&(a.shadowMap.needsUpdate=!0)},Rn=()=>{Yt===`ultra`?(le.parent!==f&&f.add(le),ue.parent!==f&&f.add(ue),z.distance=9.4,Qt=3):(le.parent===f&&f.remove(le),ue.parent===f&&f.remove(ue),z.distance=13.5,Qt=1)},zn=()=>{let e=Object.keys(H);for(let t=0;t<e.length;t+=1){let n=e[t],r=Xt?!0:n===`pcScreen`,i=H[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}pe.toneMapped!==Xt&&(pe.toneMapped=Xt,pe.needsUpdate=!0)},Bn=e=>{let t=Math.max(0,e);return Xt?t*2.8/(t+2.2):t},Vn=()=>{let e=Jt||Yt===`eco`||Zt===`low`,t=e?1024:2048;(L.shadow.mapSize.x!==t||L.shadow.mapSize.y!==t)&&(L.shadow.mapSize.set(t,t),L.shadow.map&&(L.shadow.map.dispose(),L.shadow.map=null),L.shadow.needsUpdate=!0),L.shadow.bias=e?-.00145:-75e-5,L.shadow.normalBias=e?.09:.052,L.shadow.radius=e?2.2:2.6,un=Math.max(un,1),a.shadowMap.enabled&&(a.shadowMap.needsUpdate=!0)};Rn(),zn(),Vn(),U.mesh.visible=Xt;let Hn=e=>{let t=e.qualityMode!==Yt,n=e.singlePass!==Xt,r=e.isMobile!==Jt||t;Yt=e.qualityMode,Jt=e.isMobile,Xt=e.singlePass,t&&Rn(),n&&(zn(),U.mesh.visible=Xt),r&&Vn()},Un=()=>Qt,Wn=(e,t)=>{let n=t??Zt;$t&&e===Jt&&n===Zt||(Jt=e,Zt=n,Vn())};return{group:f,keyLight:L,rimLight:R,hemiLight:se,backdropMesh:F,fogColor:x.color,update:e=>{let t=e.timePhase!==void 0&&Number.isFinite(e.timePhase)?ce(e.timePhase):null,r=t!==null&&(Math.abs(t.phase-.6)<1e-4||Math.abs(t.phase-.06)<1e-4)&&Math.abs(st(e.dayFactor)-t.dayFactor)>.01,i=st(t!==null&&!r?t.dayFactor:e.dayFactor),s=st(e.mainLightDimmer),c=st(e.hearthIntensity),l=st(e.blindsOpen),u=e.time,d=e.reducedMotion??Pn,f=e.atriumPendantOn!==!1,p=e.terraceTubOn!==!1,m=e.stringLightsOn!==!1,h=e.wellnessMirrorMode??1,g=h===0?0:1,_=+(h===2),v=0;if(!$t)(e.qualityMode!==void 0||e.singlePass!==void 0)&&Hn({qualityMode:e.qualityMode??Yt,isMobile:e.isMobile,singlePass:e.singlePass??Xt}),Wn(e.isMobile,e.perfTier),tn=+!!e.deskLampOn,nn=+!!e.bedsideLampOn,rn=+!!e.gardenLightsOn,an=+!!f,on=+!!p,sn=+!!m,cn=g,ln=_,En=st(e.cutawayFactor>1e-4?e.cutawayFactor:+!!e.roofCutaway),en=u,$t=!0;else{e.qualityMode!==void 0&&e.qualityMode!==Yt||e.singlePass!==void 0&&e.singlePass!==Xt?Hn({qualityMode:e.qualityMode??Yt,isMobile:e.isMobile,singlePass:e.singlePass??Xt}):(e.isMobile!==Jt||e.perfTier!==void 0&&e.perfTier!==Zt)&&Wn(e.isMobile,e.perfTier),v=Math.min(.1,Math.max(0,u-en)),en=u;let t=1-Math.exp(-10*v);if(tn+=(+!!e.deskLampOn-tn)*t,nn+=(+!!e.bedsideLampOn-nn)*t,rn+=(+!!e.gardenLightsOn-rn)*t,an+=(+!!f-an)*t,on+=(+!!p-on)*t,sn+=(+!!m-sn)*t,cn+=(g-cn)*t,ln+=(_-ln)*t,e.cutawayFactor>1e-4)En=st(e.cutawayFactor);else if(e.roofCutaway!==void 0){let t=+!!e.roofCutaway,n=1-Math.exp(-(d?36:5.5)*v);En+=(t-En)*n,Math.abs(t-En)<1e-4&&(En=t)}else En=0}let y=st(e.cutawayFactor>1e-4?e.cutawayFactor:En);if(wn){let e=ct(y),t=Tn+e*2.85;Math.abs(wn.position.y-t)>1e-5&&(wn.position.y=t);let n=y<.92;if(wn.visible!==n&&(wn.visible=n),Dn.length>0){let e=y<.9;for(let t=0;t<Dn.length;t+=1){let n=Dn[t];n.visible!==e&&(n.visible=e)}}}let b=Q(e.seasonValue,Kt),E=t!==null&&!r?lt(t.phase,qt):null,D=E!==null&&t!==null?st(Math.max(t.lanternIntensity,+E.blueHour+E.midnight*1+E.dusk*.68+E.dawn*.24)):1-i,k=E===null?i:st(1-D),A=(e,t,n,r,i=.22)=>{if(!E)return;let a=1-i;E.midnight>.001&&e.lerp(t,E.midnight*a),E.dawn>.001&&e.lerp(n,E.dawn*a),E.dusk>.001&&e.lerp(r,E.dusk*a)};ut($,W.spring.zenith,W.summer.zenith,W.autumn.zenith,W.winter.zenith,b),ut(Vt,G.spring.zenith,G.summer.zenith,G.autumn.zenith,G.winter.zenith,b),P.uZenithColor.value.copy($).lerp(Vt,i),A(P.uZenithColor.value,K.zenith,q.zenith,Ce.zenith,.16),ut($,W.spring.midSky,W.summer.midSky,W.autumn.midSky,W.winter.midSky,b),ut(Vt,G.spring.midSky,G.summer.midSky,G.autumn.midSky,G.winter.midSky,b),P.uMidColor.value.copy($).lerp(Vt,i),A(P.uMidColor.value,K.midSky,q.midSky,Ce.midSky,.16),ut($,W.spring.horizon,W.summer.horizon,W.autumn.horizon,W.winter.horizon,b),ut(Vt,G.spring.horizon,G.summer.horizon,G.autumn.horizon,G.winter.horizon,b),P.uHorizonColor.value.copy($).lerp(Vt,i),A(P.uHorizonColor.value,K.horizon,q.horizon,Ce.horizon,.14),ut($,W.spring.sunGlow,W.summer.sunGlow,W.autumn.sunGlow,W.winter.sunGlow,b),ut(Vt,G.spring.sunGlow,G.summer.sunGlow,G.autumn.sunGlow,G.winter.sunGlow,b),P.uSunGlowColor.value.copy($).lerp(Vt,i),A(P.uSunGlowColor.value,K.sunGlow,q.sunGlow,Ce.sunGlow,.12),ut($,W.spring.mountainNear,W.summer.mountainNear,W.autumn.mountainNear,W.winter.mountainNear,b),ut(Vt,G.spring.mountainNear,G.summer.mountainNear,G.autumn.mountainNear,G.winter.mountainNear,b),P.uMountainNear.value.copy($).lerp(Vt,i),A(P.uMountainNear.value,K.mountainNear,q.mountainNear,Ce.mountainNear,.18),ut($,W.spring.mountainMid,W.summer.mountainMid,W.autumn.mountainMid,W.winter.mountainMid,b),ut(Vt,G.spring.mountainMid,G.summer.mountainMid,G.autumn.mountainMid,G.winter.mountainMid,b),P.uMountainMid.value.copy($).lerp(Vt,i),A(P.uMountainMid.value,K.mountainMid,q.mountainMid,Ce.mountainMid,.18),ut($,W.spring.mountainFar,W.summer.mountainFar,W.autumn.mountainFar,W.winter.mountainFar,b),ut(Vt,G.spring.mountainFar,G.summer.mountainFar,G.autumn.mountainFar,G.winter.mountainFar,b),P.uMountainFar.value.copy($).lerp(Vt,i),A(P.uMountainFar.value,K.mountainFar,q.mountainFar,Ce.mountainFar,.18),ut($,W.spring.nadir,W.summer.nadir,W.autumn.nadir,W.winter.nadir,b),ut(Vt,G.spring.nadir,G.summer.nadir,G.autumn.nadir,G.winter.nadir,b),P.uNadirColor.value.copy($).lerp(Vt,i),A(P.uNadirColor.value,K.nadir,q.nadir,Ce.nadir,.18),ut($,W.spring.moonTint,W.summer.moonTint,W.autumn.moonTint,W.winter.moonTint,b),ut(Vt,G.spring.moonTint,G.summer.moonTint,G.autumn.moonTint,G.winter.moonTint,b),P.uMoonTint.value.copy($).lerp(Vt,i),A(P.uMoonTint.value,K.moonTint,q.moonTint,Ce.moonTint,.2),E&&t?(P.uSunDir.value.set(S.x*E.blueHour+T.x*E.midnight+O.x*E.dawn+ee.x*E.noon+te.x*E.dusk,S.y*E.blueHour+T.y*E.midnight+O.y*E.dawn+ee.y*E.noon+te.y*E.dusk,S.z*E.blueHour+T.z*E.midnight+O.z*E.dawn+ee.z*E.noon+te.z*E.dusk).normalize(),P.uMoonDir.value.set(ne.x*(E.blueHour+E.noon)+M.x*E.midnight+re.x*E.dawn+N.x*E.dusk,ne.y*(E.blueHour+E.noon)+M.y*E.midnight+re.y*E.dawn+N.y*E.dusk,ne.z*(E.blueHour+E.noon)+M.z*E.midnight+re.z*E.dawn+N.z*E.dusk).normalize()):(P.uSunDir.value.copy(S).lerp(w,i).normalize(),P.uMoonDir.value.copy(ne));let j=E?st(i-E.dusk*.24):i;P.uDayFactor.value=j,P.uTime.value=d?0:u;let ie=dt(.86,.48,1,.62,b),ae=dt(.82,.78,.92,.74,b),oe=C.lerp(ie,ae,i),F=dt(.82,.78,.88,1.38,b),I=dt(.72,1.05,.78,.92,b);E&&t&&(oe=oe*(E.blueHour+E.noon)+.08*E.midnight+1.24*E.dawn+(1.42+.14*t.goldenFactor)*E.dusk,F=F*E.blueHour+Math.min(1.65,F*1.48)*E.midnight+.18*E.dawn+0*E.noon+.48*E.dusk,I=I*E.blueHour+Math.min(1.75,I*1.65)*E.midnight+0*(E.dawn+E.noon)+.26*E.dusk),P.uSunGlowStrength.value=oe,P.uMoonStrength.value=F,P.uStarVisibility.value=I,x.color.copy(P.uHorizonColor.value).lerp(P.uMountainNear.value,C.lerp(.42,.22,j));let B=dt(.0052,.0048,.005,.0056,b),de=dt(.0036,.0034,.0036,.0042,b),fe=C.lerp(B,de,i);E&&(fe+=6e-4*E.midnight+5e-4*E.dawn+8e-4*E.dusk),x.density=fe;let he=dt(.16,.15,.16,.2,b),ve=dt(.3,.31,.29,.32,b),V=C.lerp(he,ve,i);E&&(V=V*(E.blueHour+E.noon)+Math.max(.12,he*.8)*E.midnight+.27*E.dawn+.23*E.dusk),n.environmentIntensity=V+y*.02,ut($,X,Le,Re,ze,b),ut(Vt,Be,Ve,He,Ue,b),L.color.copy($).lerp(Vt,i),A(L.color,we,J,Te,.16),ft(Wt,Ge,Ke,qe,Je,b),E?(Gt.set(We.x*E.blueHour+Ee.x*E.midnight+De.x*E.dawn+Wt.x*E.noon+Oe.x*E.dusk,We.y*E.blueHour+Ee.y*E.midnight+De.y*E.dawn+Wt.y*E.noon+Oe.y*E.dusk,We.z*E.blueHour+Ee.z*E.midnight+De.z*E.dawn+Wt.z*E.noon+Oe.z*E.dusk),L.position.copy(Gt)):L.position.copy(We).lerp(Wt,i);let be=dt(.56,.52,.58,.78,b),it=dt(2.75,2.85,2.95,2.65,b),at=C.lerp(be,it,i);E&&(at=be*E.blueHour+be*.86*E.midnight+2.25*E.dawn+it*E.noon+2.15*E.dusk),L.intensity=at;let ot=a.domElement.width,pt=a.domElement.height;(ot!==fn||pt!==pn)&&(fn=ot,pn=pt,un=Math.max(un,1));let mt=a.shadowMap.enabled,vt=mt&&!dn;if(dn=mt,mt){a.shadowMap.autoUpdate&&(a.shadowMap.autoUpdate=!1);let n=Sn?Sn.rotation.y:0,r=Cn?Cn.position.x:0,s=wn?wn.position.y:0,c=!wn||wn.visible,u=On?On.rotation.x:0;Math.abs(u-Nn)>1e-4&&o.syncBlindSlats();let d=0;if(!Number.isNaN(hn)){let t=Math.abs(e.seasonValue-hn)%4;d=t>2?4-t:t}let f=t===null?-1:Math.round(t.phase*96)%96,p=f!==-1&&_n!==-1&&f!==_n;un>0||vt||L.shadow.map===null||Number.isNaN(mn.x)||Number.isNaN(hn)||Number.isNaN(gn)||p||d>.008||Math.abs(i-gn)>.008||Math.abs(y-vn)>.008||Math.abs(l-yn)>.008||e.frontDoorOpen!==void 0&&e.frontDoorOpen!==bn||e.patioDoorOpen!==void 0&&e.patioDoorOpen!==xn||Math.abs(n-kn)>.001||Math.abs(r-An)>.001||Math.abs(s-jn)>.001||c!==Mn||Math.abs(u-Nn)>.001?(a.shadowMap.needsUpdate=!0,un>0&&--un,mn.copy(L.position),hn=e.seasonValue,gn=i,_n=f,vn=y,yn=l,e.frontDoorOpen!==void 0&&(bn=e.frontDoorOpen),e.patioDoorOpen!==void 0&&(xn=e.patioDoorOpen),kn=n,An=r,jn=s,Mn=c,Nn=u):_n===-1&&f!==-1&&(_n=f)}ut($,Z,Ye,Xe,Ze,b),ut(Ht,Qe,$e,et,tt,b),R.color.copy($).lerp(Ht,i),A(R.color,ke,Ae,je,.18);let Ct=dt(.54,.5,.58,.72,b),Lt=C.lerp(Ct,.78,i);E&&(Lt=Ct*E.blueHour+Ct*1.08*E.midnight+.72*E.dawn+.78*E.noon+.74*E.dusk),R.intensity=Lt,ut($,nt,rt,ht,gt,b),ut(Ut,bt,xt,St,wt,b),se.color.copy($).lerp(Ut,i),A(se.color,Me,Ne,Pe,.18),$.copy(_t).lerp(yt,b.winter),Vt.copy(Tt).lerp(Et,b.winter),se.groundColor.copy($).lerp(Vt,i),A(se.groundColor,Fe,Y,Ie,.2);let Rt=dt(.15,.14,.16,.22,b),Fn=dt(.44,.46,.42,.48,b),In=C.lerp(Rt,Fn,i);E&&(In=Rt*E.blueHour+Rt*.8*E.midnight+.4*E.dawn+Fn*E.noon+.3*E.dusk),se.intensity=In;let Ln=1-.58*k,Rn=c>.005?c**.78:0,zn=c>.01?c**1.55:0,Vn=.55+.45*zn,Un=1+Vn*(.11*Math.sin(u*7.3)+.07*Math.sin(u*13.7+1.1)+.04*Math.sin(u*23.1+2.4)),Gn=st((Un-.82)/.38),Kn=.38*Rn+.62*c;if(Qt===1){let e=(s*2.2+an*.45+tn*.35+nn*.35)*Ln*(1+y*.22);z.intensity=Kn*9*Un*(1-.42*i)+e;let t=st(Kn*1.15);$.copy(Dt).lerp(Ot,zn),Vt.copy($).lerp(kt,Gn*(.35+.65*zn)),z.color.setHex(0xffa048).lerp(Vt,t),z.position.set(C.lerp(-.4,-2.75,t)+.04*Vn*t*Math.sin(u*9.1),C.lerp(2.15,1.18,t)+.03*Vn*t*Math.sin(u*11.4+.7),C.lerp(.32,.5,t)+.03*Vn*t*Math.cos(u*8.3))}else{z.intensity=Kn*8.2*Un*(1-.45*i),$.copy(Dt).lerp(Ot,zn),z.color.copy($).lerp(kt,Gn*(.35+.65*zn)),z.position.set(-3.22+.04*Vn*Math.sin(u*9.1),1.04+.03*Vn*Math.sin(u*11.4+.7),.5+.03*Vn*Math.cos(u*8.3)),le.intensity=(s*8.2+an*1.25+Kn*1.15+tn*1.15+sn*.48)*Ln*(1+y*.28);let e=s*.42+nn*.58,t=1+(1-l)*.12;ue.intensity=(e*8+on*.68)*Ln*t*(1+y*.28)}let qn=1-.82*k,Jn=rn*.58*qn;if(pe.opacity=Jn,ge.visible=Jn>.008&&me.length>0,ge.visible){let e=.86+.14*rn;_e.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<me.length;t+=1){let n=me[t],r=e*(1+.015*Math.sin(u*1.4+t*.9));_e.position.set(n.position[0],n.position[1]+.045,n.position[2]),_e.scale.set(r,r,1),_e.updateMatrix(),ge.setMatrixAt(t,_e.matrix)}ge.instanceMatrix.needsUpdate=!0}ye.opacity=C.lerp(.68,.84,i);let Yn=C.lerp(1,.36,k),Xn=C.lerp(1,.42,k),Zn=C.lerp(1,.62,k),Qn=C.lerp(1,.58,k),$n=1+.13*Math.sin(u*3.1)+.07*Math.sin(u*7.4+.6),er=1+.2*Math.sin(u*9.5)+.12*Math.sin(u*17.3+.9),tr=1+.08*Math.sin(u*5.7)+.05*Math.sin(u*12.1+1.4);zt(H.hearth,Bn(Rn*3.55*$n*Zn));let nr=c>.01;for(let e=0;e<o.emissives.flames.length;e+=1)o.emissives.flames[e].visible=nr;zt(H.flames,Bn(zn*4.15*er*Zn),zn);let rr=1-.58*y;zt(H.soffit,Bn(s*3.45*Yn*rr),s),zt(H.stepLed,Bn(s*2.85*Yn),s),zt(H.cove,Bn(s*2.85*Yn),s),zt(H.dimmerHalo,Bn((.32+.68*s)*2.35*Qn),.32+.68*s),zt(H.floorLamp,Bn(s*2.95*Xn),s);let ir=Math.max(rn*.9,s*.65);zt(H.deckLantern,Bn(ir*2.65*tr*Yn),ir),zt(H.bollard,Bn(rn*4.9*Yn),rn),zt(H.deskLamp,Bn(tn*3.15*Xn),tn),zt(H.bedsideLamp,Bn(nn*2.95*Xn),nn);let ar=1.85*(.45+.55*s)*C.lerp(1,.58,i);zt(H.atriumPendant,Bn(C.lerp(.04,ar,an)),an);let or=C.lerp(1,.72,i);if(e.espressoBrewing){let e=.5+.5*Math.sin(u*7.2);$.copy(At).lerp(jt,e);let t=(1.92+.56*e)*or;Bt(H.espressoLed,$,Bn(t),1)}else e.espressoCupReady?Bt(H.espressoLed,Mt,Bn(1.6*or),1):Bt(H.espressoLed,At,Bn(.9*or),.85);zt(H.tubLed,Bn(C.lerp(2.3,.9,i)*on),on),Vt.copy(Nt).lerp(Pt,ln);let sr=C.lerp(2.35,2.55,ln),cr=C.lerp(1.55,1.75,ln);Bt(H.wellnessHalo,Vt,Bn(C.lerp(sr,cr,i)*cn),cn);let lr=C.lerp(3,1.15,k);zt(H.stringBulbs,Bn(C.lerp(.02,lr,sn)),sn);let ur=2.05+.16*Math.sin(u*5.2+.7)+.09*Math.sin(u*11.7+2.1);zt(H.mantelCandles,Bn(ur*C.lerp(1,.52,k)),1),zt(H.sconces,Bn(C.lerp(2.4,.5,k)*rn),rn),xe.update(e,v,b);let dr=e.pillTakenToday?1+.03*Math.sin(u*1.2):1+.12*Math.sin(u*2.4);Ht.copy(e.pillTakenToday?It:Ft),Bt(H.pillLed,Ht,Bn((e.pillTakenToday?1.85:2.25)*dr*Qn));let fr=1+.1*Math.sin(u*2.2+1);zt(H.weatherRing,Bn(2.45*fr*Qn));let pr=e.vinylPlaying===!1?.45:1,mr=1+.06*Math.sin(u*2.6+.4);zt(H.vinylLed,Bn(2.3*pr*mr*Qn));let hr=(1-k)*(1-y),gr=(.25+.75*s)*st(s/.05),_r=Math.min(.05,.044*hr*gr),vr=Math.min(.06,.052*hr*(.25+.75*s)*rn);if(Se.uniforms.uSoffitAlpha.value=_r,Se.uniforms.uSconceAlpha.value=vr,Se.mesh.visible=_r>.002||vr>.002,Xt){let e=1-.76*k,t=zn*er*(1-.56*k),n=rn*e,r=sn*e,i=rn*e*(.35+.65*s),a=an*(.45+.55*s)*(1-.62*k),o=ir*tr*e;U.uniforms.uGroupDriveA.value.set(t,n,r,i),U.uniforms.uGroupDriveB.value.set(a,o),U.mesh.visible=t>.01||n>.01||r>.01||i>.01||a>.01||o>.01}else U.mesh.visible&&(U.mesh.visible=!1)},setQuality:Wn,setPerfTier:e=>{$t&&e===Zt||(Zt=e,Vn())},setRenderMode:Hn,getActivePointLightCount:Un,requestShadowUpdate:Ln,dispose:()=>{Fn?.removeEventListener?.(`change`,In),Fn=null,n.remove(f),n.environment===y.texture&&(n.environment=null),n.fog===x&&(n.fog=null),y.dispose(),U.dispose(),Se.dispose(),xe.dispose(),ie.dispose(),ae.dispose(),ge.dispose(),fe.dispose(),pe.dispose(),de.dispose(),be.dispose(),V.dispose(),ye.dispose(),ve.dispose(),L.shadow.map&&(L.shadow.map.dispose(),L.shadow.map=null)}}}var Ht=`modulepreload`,Ut=function(e){return`/home/`+e},Wt={},Gt={},Kt=function(e){return e.pathname.endsWith(`.css`)},qt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Jt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Ut(t,n);let r=s(t),i=Kt(r);return qt(Wt,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Gt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Ht,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Gt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Gt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Yt=null,Xt=null;function Zt(){return Yt?Promise.resolve(Yt):(Xt||=Jt(()=>import(`./postprocessingVendor-VTbYQQgX.js`).then(e=>(Yt=e,e)),__vite__mapDeps([0,1,2])),Xt)}var Qt=1,$t=.76,en=1.02,tn=.28,nn=.68,rn=.32,an=.44;function on(){if(typeof window>`u`)return!1;let e=window.devicePixelRatio;return Number.isFinite(e)&&e>=1.5}function sn(e,t,n){if(e===`high`){let e=on();return{multisampling:!t&&n&&!e?2:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.35,luminanceResolutionScale:.35}}return e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function cn(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),s=r?.singlePass??!1,c=!1,l=!1,u=r?.exposure??Qt,d=r?.bloomIntensity??$t,f=r?.bloomThreshold??en,p=r?.bloomSmoothing??tn,m=r?.bloomRadius??nn,h=r?.vignetteOffset??rn,g=r?.vignetteDarkness??an,_=0,v=0,b=new y,x=Yt,S=null,C=null,w=null,T=null,E=null,D=null,O=null,k=null,A=null,ee=!1,te=null,j=()=>{e.toneMapping=s||c||S===null?6:0,e.toneMappingExposure=u},ne=()=>!S||!x?null:A||(O=new x.ToneMappingEffect({mode:x.ToneMappingMode.AGX}),k=new x.VignetteEffect({offset:h,darkness:g}),A=new x.EffectPass(n,O,k),A.renderToScreen=!0,A.enabled=!1,S.addPass(A),A),M=()=>{if(!S||!w||!D)return;let e=sn(o,a,i);if(S.multisampling!==e.multisampling&&(S.multisampling=e.multisampling),ee=e.bloomEnabled,e.bloomEnabled)w.mipmapBlurPass.levels!==e.bloomLevels&&(w.mipmapBlurPass.levels=e.bloomLevels),Math.abs(w.resolution.scale-e.bloomResolutionScale)>.001&&(w.resolution.scale=e.bloomResolutionScale),Math.abs(w.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(w.luminancePass.resolution.scale=e.luminanceResolutionScale),D.enabled=!0,A&&(A.enabled=!1);else{let e=ne();D.enabled=!1,e&&(e.enabled=!0)}},re=r=>{if(l||S)return;x=r;let s=sn(o,a,i);S=new r.EffectComposer(e,{frameBufferType:ae,multisampling:s.multisampling}),S.autoRenderToScreen=!1,C=new r.RenderPass(t,n),C.renderToScreen=!1,w=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:f,luminanceSmoothing:p,intensity:d,radius:m,levels:s.bloomLevels>0?s.bloomLevels:4,resolutionScale:s.bloomResolutionScale}),w.luminancePass.resolution.scale=s.luminanceResolutionScale,T=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),E=new r.VignetteEffect({offset:h,darkness:g}),D=new r.EffectPass(n,w,T,E),D.renderToScreen=!0,S.addPass(C),S.addPass(D),M(),_>0&&v>0?S.setSize(_,v,!1):(e.getSize(b),b.x>0&&b.y>0&&S.setSize(Math.floor(b.x),Math.floor(b.y),!1)),j()},N=()=>l||s||c?Promise.resolve():S?(M(),j(),Promise.resolve()):Yt?(re(Yt),Promise.resolve()):(te||=Zt().then(e=>{te=null,l||s||c?j():re(e)}).catch(e=>{te=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),j()}),te);j(),s||N();let P=()=>l||s||c?Promise.resolve():N(),ie=(e,t)=>{if(l)return;let n=t??a;o=e,a=n,S&&M()};return{get composer(){return S},get bloomEffect(){return w},get toneMappingEffect(){return T},get vignetteEffect(){return E},ensureReady:P,render:r=>{l||(s||c||!S?e.render(t,n):S.render(r))},resize:(e,t)=>{if(l)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));if(_=n,v=r,!S)return;let s=sn(o,a,i);S.multisampling!==s.multisampling&&(S.multisampling=s.multisampling),S.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(u=t.exposure,e.toneMappingExposure=u),t.bloomIntensity!==void 0&&(d=t.bloomIntensity,w&&(w.intensity=d)),t.bloomThreshold!==void 0&&(f=t.bloomThreshold,w&&(w.luminanceMaterial.threshold=f)),t.bloomSmoothing!==void 0&&(p=t.bloomSmoothing,w&&(w.luminanceMaterial.smoothing=p)),t.bloomRadius!==void 0&&(m=t.bloomRadius,w&&(w.mipmapBlurPass.radius=m)),t.vignetteOffset!==void 0&&(h=t.vignetteOffset,E&&(E.offset=h),k&&(k.offset=h)),t.vignetteDarkness!==void 0&&(g=t.vignetteDarkness,E&&(E.darkness=g),k&&(k.darkness=g))},setQuality:ie,setPerfTier:ie,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>s||c||!S||!ee||!w?0:w.mipmapBlurPass.levels,isBloomEnabled:()=>!s&&!c&&S!==null&&ee,setSinglePass:e=>{l||(s=e,!s&&!c&&N(),j())},isSinglePass:()=>s,setBypass:e=>{l||(c=e,!s&&!c&&N(),j())},isBypassed:()=>s||c,dispose:()=>{l||(l=!0,w?.dispose(),T?.dispose(),E?.dispose(),D?.dispose(),O?.dispose(),k?.dispose(),A?.dispose(),C?.dispose(),S?.dispose(),w=null,T=null,E=null,D=null,O=null,k=null,A=null,C=null,S=null)}}}var ln=240,un=90,dn=210,fn=650,pn=14,mn=40,hn=24,gn=52,_n=28,vn=14,yn=90,bn=new j(-9,0,-8.5),xn=new j(18,11,17),Sn=.14;function Cn(){let e=B.floors.groundCabin.box,t=z.living.box3,n=B.floors.loftMezzanine.footprint,r=B.floors.upperRoofTerrace.box,i=B.chimney.flueBox,a=B.roof.slopePlane,o=B.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??B.loftFloorY+.08;return{uRoofParams:{value:new N(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new j(e.min[0]-Sn,-.25,e.min[2]-Sn)},uExclGroundMax:{value:new j(e.max[0]+Sn,o+.04,e.max[2]+Sn)},uExclAtriumMin:{value:new j(t.min[0]-Sn,B.groundCeilingY,r.max[2]-Sn)},uExclAtriumMaxXZ:{value:new y(t.max[0]+Sn,t.max[2]+Sn)},uExclLoftMin:{value:new j(n.min[0]-Sn,n.min[1],n.min[2]-Sn)},uExclLoftMaxXZ:{value:new y(n.max[0]+Sn,n.max[2]+Sn)},uExclFlueMin:{value:new j(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new j(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var wn=`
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
`,Tn=`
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
`,En=`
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
`;function Dn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function On(e){return e<0?0:e>1?1:e}function kn(e,t,n){let r=On((n-e)/(t-e));return r*r*(3-2*r)}function An(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=On((a-n)/(r-n));return 1-o*o*(3-2*o)}function jn(e,t,r,i){let a=new n(t.clone(),r);e.boundingSphere=a,e.boundingBox=new te(new j(t.x-r,t.y-r,t.z-r),new j(t.x+r,t.y+r,t.z+r)),i&&(i.boundingSphere=a.clone(),i.boundingBox=e.boundingBox.clone())}function Mn(e,t){let n=new M;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function Nn(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new O;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function Pn(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new O;return r.setAttribute(`position`,new x(e,3)),r.setAttribute(`uv`,new x(t,2)),r.setIndex(new x(n,1)),r.computeVertexNormals(),r}function Fn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function In(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new O;return a.setAttribute(`position`,new x(e,3)),a.setAttribute(`uv`,new x(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function Ln(e){let t=Dn(104729),n=Nn(),r=new Float32Array(720),i=new Float32Array(960),a=new Float32Array(960),o=B.trees.filter(e=>e.species!==`pine`);for(let e=0;e<ln;e++){let n,s,c;if(e<Math.floor(ln*.35)&&o.length>0){let r=o[e%o.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(i)*a,c=r.position[2]+Math.sin(i)*a,s=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=t(),i[e*4+1]=.28+t()*.26,i[e*4+2]=.65+t()*.85,i[e*4+3]=1.2+t()*1.6,a[e*4]=.45+t()*.72,a[e*4+1]=.35+t()*.62,a[e*4+2]=.96+t()*.72,a[e*4+3]=t()}n.setAttribute(`aAnchor`,new h(r,3)),n.setAttribute(`aPhase`,new h(i,4)),n.setAttribute(`aDrift`,new h(a,4));let c=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${wn}
      ${Tn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),l=new v(n,c,ln);return l.name=`Particles_Spring_Petals`,l.renderOrder=10,Mn(l,ln),jn(n,new j(0,5.2,0),17.5,l),{mesh:l,geometry:n,material:c}}function Rn(e){let t=Dn(229937),n=new O,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360),o=B.trees,c=B.shrubs;for(let e=0;e<un;e++){let n,s,l;if(e<42){let r=o[e%o.length],i=t()*Math.PI*2,a=.55+t()*(r.crownRadius*1.15);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,s=.65+t()*Math.min(r.height*.68,3.8)}else if(e<74){let r=c[(e-42)%c.length],i=t()*Math.PI*2,a=.25+t()*(r.radius+.95);n=r.position[0]+Math.cos(i)*a,l=r.position[2]+Math.sin(i)*a,s=.35+t()*(r.height+1.15)}else{let r=e%3;r===0?(n=-6.6+t()*13.2,l=4.2+t()*2.8):r===1?(n=5.4+t()*2,l=-4.2+t()*8.4):(n=-7.2+t()*2,l=-4.2+t()*8.4),s=.45+t()*1.9}n=Math.max(-7.5,Math.min(7.5,n)),l=Math.max(-7,Math.min(7,l)),r[e*3]=n,r[e*3+1]=s,r[e*3+2]=l,i[e*4]=.35+t()*.78,i[e*4+1]=.18+t()*.44,i[e*4+2]=.35+t()*.78,i[e*4+3]=.28+t()*.42,a[e*4]=t()*Math.PI*2,a[e*4+1]=.95+t()*1.45,a[e*4+2]=12+t()*8,a[e*4+3]=t()}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aOrbit`,new x(i,4)),n.setAttribute(`aPulse`,new x(a,4)),jn(n,new j(0,2.2,0),14);let u=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${wn}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),d=new l(n,u);return d.name=`Particles_Summer_Fireflies`,d.renderOrder=14,{points:d,geometry:n,material:u}}function zn(e){let t=Dn(389117),n=Pn(),r=new Float32Array(630),i=new Float32Array(840),a=new Float32Array(840),o=new Float32Array(630),c=[new k(`#d86c1c`),new k(`#b12418`),new k(`#e6a227`),new k(`#943916`),new k(`#d64718`)],l=new k,u=B.trees.filter(e=>e.species!==`pine`);for(let e=0;e<dn;e++){let n,s,d;if(e<Math.floor(dn*.36)&&u.length>0){let r=u[e%u.length],i=t()*Math.PI*2,a=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(i)*a,d=r.position[2]+Math.sin(i)*a,s=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,d=-7.9+t()*15.8,s=t()*10.4;r[e*3]=n,r[e*3+1]=s,r[e*3+2]=d,i[e*4]=t(),i[e*4+1]=.38+t()*.34,i[e*4+2]=.62+t()*.72,i[e*4+3]=1.05+t()*1.45,a[e*4]=.55+t()*.92,a[e*4+1]=.35+t()*.65,a[e*4+2]=.75+t()*.62,a[e*4+3]=t()*Math.PI*2;let f=c[Math.floor(t()*c.length)],p=c[Math.floor(t()*c.length)];l.copy(f).lerp(p,t()*.45),o[e*3]=l.r,o[e*3+1]=l.g,o[e*3+2]=l.b}n.setAttribute(`aAnchor`,new h(r,3)),n.setAttribute(`aPhase`,new h(i,4)),n.setAttribute(`aDrift`,new h(a,4)),n.setAttribute(`aColor`,new h(o,3));let d=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${wn}
      ${Tn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),f=new v(n,d,dn);return f.name=`Particles_Autumn_Leaves`,f.renderOrder=11,Mn(f,dn),jn(n,new j(0,5.2,0),17.5,f),{mesh:f,geometry:n,material:d}}function Bn(e){let t=Dn(541063),n=new O,r=new Float32Array(fn*3),i=new Float32Array(fn*4);for(let e=0;e<fn;e++)r[e*3]=bn.x+t()*xn.x,r[e*3+1]=bn.y+t()*xn.y,r[e*3+2]=bn.z+t()*xn.z,i[e*4]=.62+t()*.72,i[e*4+1]=t()*Math.PI*2,i[e*4+2]=.22+t()*.54,i[e*4+3]=5+t()*8.5;n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aSnow`,new x(i,4)),jn(n,new j(0,5.5,0),18);let a=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:bn},uVolSize:{value:xn},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${wn}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),o=new l(n,a);return o.name=`Particles_Winter_Snow`,o.renderOrder=12,{points:o,geometry:n,material:a}}function Vn(e){let t=Dn(777313),n=B.chimney.fireboxBox,r=V.Prop_Fireplace.animation.pivot,i=new j(r[0]-.02,n.min[1]+.11,.5*(n.min[2]+n.max[2])),a=new m;a.name=`Particles_Fireplace_Group`,a.position.copy(i);let o=Fn(),c=new Float32Array(42),u=new Float32Array(56),d=new Float32Array(42),f=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<pn;e++){let n=f[e];c[e*3]=n[0],c[e*3+1]=n[1],c[e*3+2]=n[2],u[e*4]=n[3],u[e*4+1]=n[4],u[e*4+2]=n[5]*Math.PI/180,u[e*4+3]=t()*Math.PI*2,d[e*3]=-.022-t()*.022,d[e*3+1]=(t()-.5)*.035,d[e*3+2]=4.6+t()*2.8}o.setAttribute(`aFlameOffset`,new h(c,3)),o.setAttribute(`aFlameSpec`,new h(u,4)),o.setAttribute(`aFlameCurve`,new h(d,3));let p=new s({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${En}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),g=new v(o,p,pn);g.name=`Particles_Fireplace_Flames`,g.renderOrder=15,Mn(g,pn),jn(o,new j(0,.28,0),2.2,g),a.add(g);let _=new O,y=new Float32Array(120),b=new Float32Array(160),S=new Float32Array(120);for(let e=0;e<mn;e++)y[e*3]=(t()-.5)*.22,y[e*3+1]=t()*.04,y[e*3+2]=(t()-.5)*.36,b[e*4]=t(),b[e*4+1]=.42+t()*.52,b[e*4+2]=.025+t()*.055,b[e*4+3]=3.2+t()*4.2,S[e*3]=3.5+t()*4.5,S[e*3+1]=-.04-t()*.05,S[e*3+2]=(t()-.5)*.08;_.setAttribute(`position`,new x(y,3)),_.setAttribute(`aSpark`,new x(b,4)),_.setAttribute(`aSparkDir`,new x(S,3)),jn(_,new j(0,.3,0),2.2);let C=new s({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),w=new l(_,C);w.name=`Particles_Fireplace_Sparks`,w.renderOrder=16,a.add(w);let T=new O,E=new Float32Array(72),D=new Float32Array(96);for(let e=0;e<hn;e++){let n=e/hn*Math.PI*2+t()*.4,r=Math.sqrt(t());E[e*3]=Math.cos(n)*r*.13,E[e*3+1]=-.015+t()*.068,E[e*3+2]=Math.sin(n)*r*.21,D[e*4]=t()*Math.PI*2,D[e*4+1]=1.4+t()*2,D[e*4+2]=6+t()*6.5,D[e*4+3]=t()}T.setAttribute(`position`,new x(E,3)),T.setAttribute(`aCoal`,new x(D,4)),jn(T,new j(0,.04,0),1.8);let k=new s({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),A=new l(T,k);return A.name=`Particles_Fireplace_Embers`,A.renderOrder=14,a.add(A),{group:a,flameMesh:g,sparkPoints:w,coalPoints:A,geometries:[o,_,T],materials:[p,C,k]}}function Hn(e){let t=Dn(918273),n=B.chimney.smokeOrigin,r=new g(.19,1),i=new Float32Array(208),a=new Float32Array(156);for(let e=0;e<gn;e++){let n=(e+t()*.85)/gn;i[e*4]=n,i[e*4+1]=.095+t()*.038,i[e*4+2]=.82+t()*.56,i[e*4+3]=t()*Math.PI*2,a[e*3]=(t()-.5)*.22,a[e*3+1]=(t()-.5)*.28,a[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new h(i,4)),r.setAttribute(`aNozzle`,new h(a,3));let o=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),c=new v(r,o,gn);return c.name=`Particles_Chimney_Smoke`,c.position.set(n[0],n[1],n[2]),c.renderOrder=13,Mn(c,gn),jn(r,new j(.9,2.8,-.5),9.5,c),{mesh:c,geometry:r,material:o}}function Un(e){return{material:new s({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function Wn(e){let t=Dn(613921),n=V.Prop_Terrace_Tub.animation.pivot,r=new j(n[0],3.84,n[2]),i=new g(.145,2),a=new Float32Array(112),o=new Float32Array(112);for(let e=0;e<_n;e++){let n=(e+t()*.82)/_n;a[e*4]=n,a[e*4+1]=.18+t()*.085,a[e*4+2]=.72+t()*.46,a[e*4+3]=t()*Math.PI*2;let r=e/_n*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=.065+t()*.065,o[e*4+3]=t()*Math.PI*2}i.setAttribute(`aSteam`,new h(a,4)),i.setAttribute(`aRing`,new h(o,4));let c=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${En}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),l=new v(i,c,_n);return l.name=`Particles_Tub_Steam`,l.position.copy(r),l.renderOrder=13,Mn(l,_n),jn(i,new j(.05,.45,0),1.8,l),{mesh:l,geometry:i,material:c}}function Gn(e){let t=Dn(824519),n=new j(-1.62,1.15,-2.62),r=In(),i=new Float32Array(56),a=new Float32Array(56);for(let e=0;e<vn;e++){let n=(e+t()*.78)/vn;i[e*4]=n,i[e*4+1]=.28+t()*.14,i[e*4+2]=.048+t()*.03,i[e*4+3]=.11+t()*.065;let r=e/vn*Math.PI*2+t()*.6,o=Math.sqrt(t())*.045;a[e*4]=Math.cos(r)*o,a[e*4+1]=Math.sin(r)*o,a[e*4+2]=2.6+t()*1.6,a[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new h(i,4)),r.setAttribute(`aCurl`,new h(a,4));let o=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${En}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),c=new v(r,o,vn);return c.name=`Particles_Espresso_Steam`,c.position.copy(n),c.renderOrder=14,Mn(c,vn),jn(r,new j(0,.22,0),.75,c),{mesh:c,geometry:r,material:o}}function Kn(e){let t=Dn(947381),n=new O,r=new Float32Array(270),i=new Float32Array(360),a=new Float32Array(360);for(let e=0;e<yn;e++){let n=e%5!=1&&e%5!=3,o,s,c;n?(o=-3.6+t()*3.9,c=-2.4+t()*4,s=o<-1.35&&c<-.15?.8+t()*2.05:.8+t()*3.6):(o=.9+t()*2.9,c=-2.5+t()*3.9,s=c>.25||t()<.52?1+t()*1.85:3.55+t()*1.45),r[e*3]=o,r[e*3+1]=s,r[e*3+2]=c,i[e*4]=.08+t()*.14,i[e*4+1]=.06+t()*.12,i[e*4+2]=.08+t()*.14,i[e*4+3]=.18+t()*.26,a[e*4]=t()*Math.PI*2,a[e*4+1]=.55+t()*1.05,a[e*4+2]=t(),a[e*4+3]=2.1+t()*2.3}n.setAttribute(`position`,new x(r,3)),n.setAttribute(`aDrift`,new x(i,4)),n.setAttribute(`aMote`,new x(a,4)),jn(n,new j(0,2.8,-.5),7.5);let o=new s({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),c=new l(n,o);return c.name=`Particles_Interior_Dust`,c.renderOrder=9,{points:c,geometry:n,material:o}}function qn(e){let t=new m;t.name=`Season_Particles_Root`;let n=Cn(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=Ln(r),a=Rn(r),o=zn(r),s=Bn(r),c=Vn(r),l=Hn(r),u=Un(r),d=Wn(r),f=Gn(r),p=Kn(r);i.mesh.visible=!1,a.points.visible=!1,o.mesh.visible=!0,s.points.visible=!1,f.mesh.visible=!1,p.points.visible=!1;let h=32,g=(e,t,n)=>{if(n.isPerspectiveCamera){let e=n.matrixWorld.elements;h=Math.hypot(e[12],e[13],e[14])}};i.mesh.onBeforeRender=g,a.points.onBeforeRender=g,o.mesh.onBeforeRender=g,s.points.onBeforeRender=g,l.mesh.onBeforeRender=g,d.mesh.onBeforeRender=g,t.add(i.mesh,a.points,o.mesh,s.points,c.group,l.mesh,d.mesh,f.mesh,p.points);let _=null,v=null,y=e=>{e!==_&&(_&&v&&_.material===u.material&&(_.material=v),_=null,v=null,e&&(_=e,v=e.material,e.material=u.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&y(e.terraceTubWater);let b=!1,x=0,S=0,C=1,w=0,T=0,E=1,D=0,O=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,u=+!!t,m=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,g=e.hearthStage===2?1:e.hearthStage===1?.45:0,v=On(e.hearthIntensity),y=m?v>.001?v:g:0,k=!!e.isMobile,A=On(e.cutawayFactor??0),ee=!!e.isInterior||A>.15,te=e.cameraDistance??(e.isInterior?3:h),j=ee||te<=14,ne=e.terraceTubOn===!1?0:1,M=On(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),re=j?M:0,N=0;if(j){if(ee){let t=kn(.2,.72,A);N=(.18+.82*Math.max(+!!e.isInterior,t))*(k?.85:1)}else k||(N=.18*(1-kn(9.5,13.5,te)))}if(!b)b=!0,x=e.time,S=e.time,C=n,w=u,T=y,E=ne,D=re,O=N;else{let t=e.dt>0?e.dt:Math.max(0,e.time-x),r=Math.min(Math.max(t,0),.1);if(x=e.time,r>0){let e=1-Math.exp(-r*6);if(C+=(n-C)*e,w+=(u-w)*e,S+=r*C,m){let e=1-Math.exp(-r*10);T+=(y-T)*e}else if(T>0){let e=1-Math.exp(-r*5);T+=(0-T)*e,v<T&&(T=v),T<.005&&(T=0)}if(ne!==E){let e=1-Math.exp(-r*4.5);E+=(ne-E)*e,ne===0&&E<.005&&(E=0)}if(!j)D=0,O=0;else{if(re>0||D>0){let e=re>D?4.5:2.6,t=1-Math.exp(-r*e);D+=(re-D)*t,re===0&&D<.005&&(D=0)}if(N>0||O>0){let e=1-Math.exp(-r*5);O+=(N-O)*e,N===0&&O<.005&&(O=0)}}}else C=n,w=u,T=y,E=ne,D=re,O=N}let P=An(e.seasonValue,0),ie=An(e.seasonValue,1),ae=An(e.seasonValue,2),oe=An(e.seasonValue,3),F=On(e.chimneySmokeIntensity),I=P>=.005,L=ie>=.005,R=ae>=.005,se=oe>=.005,z=T>=.005,ce=F>=.005,le=E>=.005,B=j&&D>=.005,ue=j&&O>=.005,de=_!==null;if((I||L||R||se||z||ce||le||B||ue||de)&&(r.uMotionTime.value=S,r.uDayFactor.value=On(e.dayFactor),r.uReducedMotion.value=w,(L||se||z||ue)&&(r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1)),i.mesh.visible!==I&&(i.mesh.visible=I),I&&(r.uSpringWeight.value=P),a.points.visible!==L&&(a.points.visible=L),L&&(r.uSummerWeight.value=ie),o.mesh.visible!==R&&(o.mesh.visible=R),R&&(r.uAutumnWeight.value=ae),s.points.visible!==se&&(s.points.visible=se),(se||de)&&(r.uWinterWeight.value=oe),c.group.visible!==z&&(c.group.visible=z),(z||ue)&&(r.uHearthIntensity.value=T),l.mesh.visible!==ce&&(l.mesh.visible=ce),ce&&(r.uSmokeIntensity.value=F),d.mesh.visible!==le&&(d.mesh.visible=le),(le||de)&&(r.uTubActive.value=E,le&&(r.uTubSteamBoost.value=1+.55*On(ae+oe))),f.mesh.visible!==B&&(f.mesh.visible=B),B&&(r.uEspressoSteam.value=D),p.points.visible!==ue&&(p.points.visible=ue),ue){r.uDustVisibility.value=O;let e=k?Math.round(yn*.5):yn;p.geometry.drawRange.count!==e&&p.geometry.setDrawRange(0,e)}},bindTerraceTubWater:y,dispose:()=>{y(null),u.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),o.geometry.dispose(),o.material.dispose(),s.geometry.dispose(),s.material.dispose();for(let e of c.geometries)e.dispose();for(let e of c.materials)e.dispose();l.geometry.dispose(),l.material.dispose(),d.geometry.dispose(),d.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose()}}}var Jn=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function Yn(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Xn(e=new Date){return pe(e)}function Zn(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function Qn(e,t){let n=Xn(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&$n(e),n}function $n(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:Zn())?`day`:`night`;return e.setTimeOfDay(n),n}function er(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=Yn(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function tr(e,t){if(typeof fetch!=`function`){let t=er(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(Jn,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=Yn(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?Qn(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&$n(e),m}catch{let t=er(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function nr(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,tr(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var rr=1.15,ir=.12,ar=[{id:`hero_overview`,pos:[20.2,13.4,21.6],target:[-.2,1.95,-.2],speedScale:.86,fov:40.5,chapter:`panorama`,focusSummary:`Hero Kyoto blue-hour aerial overview aligned with WNW sunset pass, Kenninji-gaki perimeter fences, glowing Nordic Cabin & Arashiyama ridge mist.`},{id:`south_descent`,pos:[-2.6,6.8,22.8],target:[-2.2,1.8,12],speedScale:.98,fov:41.5,chapter:`panorama`,focusSummary:`Graceful wide descent across the southern sanctuary approach toward the lantern-lit Myojin Torii plaza and Dosojin granite milestone.`},{id:`torii_shimenawa`,pos:[-2.8,2.2,17.2],target:[-2.4,1.75,12.4],speedScale:.86,fov:43.5,chapter:`torii_vending`,focusSummary:`Low eye-level framing of vermilion Myojin Torii, braided Shimenawa & 5 white Shide, brass Kasa caps, illustrated Map Signboard, Michishirube fingerpost & Yukimi lanterns.`},{id:`vending_bonsai`,pos:[2.4,1.95,14.4],target:[3,1.15,10.5],speedScale:.88,fov:43.5,chapter:`torii_vending`,focusSummary:`Intimate low glide past nocturnal Japanese Vending Machine, slatted cedar rest bench with coffee cans, folded Kyoto umbrellas & twin potted Kuromatsu Bonsais at the cabin threshold.`},{id:`koi_giboshi_bridge`,pos:[7.5,2.25,10.4],target:[11.2,.65,5.1],speedScale:.92,fov:43.5,chapter:`tea_zen`,focusSummary:`Low shoreline sweep across Koi Pond lotus blossoms, Kame-jima turtle rock, golden waterline caustics, Yukimi lanterns & brushed-brass Giboshi finials on Taiko-bashi Bridge.`},{id:`tea_ceremony_fusuma`,pos:[7.9,2.35,8.1],target:[13.4,1.32,4.9],speedScale:.9,fov:44,chapter:`tea_zen`,focusSummary:`Intimate Tea Pavilion cutaway reveal spotlighting Tetsubin/Chawan matcha vignette, Zabuton cushions, Gold-Leaf Rimpa Fusuma, Tokonoma Ikebana, indigo Tea Noren & copper lotus rain chains.`},{id:`tea_eaves_parasol`,pos:[7,4.15,3.6],target:[14,1.1,.4],speedScale:1,fov:43.5,chapter:`tea_zen`,focusSummary:`Silky rise clearing bridge festoon spans to reveal Tea Pavilion Onigawara roof ornaments, Tsuru-jima crane crag & the iconic crimson Nodate-gasa outdoor tea parasol with hanami dango bench.`},{id:`zen_tsukubai_sanzon`,pos:[9,3.65,.2],target:[13,.6,-2.6],speedScale:.96,fov:43.5,chapter:`tea_zen`,focusSummary:`Tranquil orbit over raked Shirakawa Karesansui gravel waves, carved Tsukubai basin & bamboo ladle, mossy Sanzon-seki Buddhist rock triad, tilting Shishi-odoshi & Shiori-do wicket gate.`},{id:`senbon_chozuya_inari`,pos:[9.1,4.45,-3.5],target:[11.6,2.05,-11.4],speedScale:.9,fov:44,chapter:`inari_shrine`,focusSummary:`Unobstructed royal diagonal down the 8-arch vermilion Senbon-Torii colonnade framing Chozuya purification pavilion, Saisen-bako, stacked Kazaridaru sake barrels, Ema & Omikuji rack.`},{id:`inari_terrace_crest`,pos:[6.8,6.6,-7.8],target:[10.4,1.75,-11.8],speedScale:1.06,fov:42.5,chapter:`inari_shrine`,focusSummary:`Elevated crest glide across Inari Shrine terrace spotlighting gilded Chigi roof horns, Katsuogi ridge billets, white Omikuji-musubi fortune lattice & Tamagaki stone balustrades.`},{id:`north_pine_canopy`,pos:[-1.8,8.95,-8.5],target:[-6.8,1.7,-11.4],speedScale:1.14,fov:41,chapter:`inari_shrine`,focusSummary:`High serene canopy glide clearing northern black pines and maples while maintaining steady NW gaze toward misty Arashiyama ridges and the steaming Onsen valley below.`},{id:`onsen_sake_tray`,pos:[-7.55,2.85,-6.95],target:[-12.6,.55,-10.8],speedScale:.88,fov:44.5,chapter:`onsen_bamboo`,focusSummary:`Hero unobstructed Yuzu Rotenburo reveal framing indigo Yu Noren, floating lacquered ukibune sake tray, coopered Hinoki buckets/stools, bamboo yu-guchi spout & woven privacy screens.`},{id:`bamboo_corridor_north`,pos:[-11.55,1.65,-4.4],target:[-13.4,1.25,-.4],speedScale:1,fov:44,chapter:`onsen_bamboo`,focusSummary:`Smooth entry into the clear Arashiyama Moso bamboo corridor framing bundled Take-hogaki footpath fences, glowing ashimoto-toro ground lanterns & mossy cedar meditation bench.`},{id:`bamboo_corridor_south`,pos:[-11.35,1.68,4],target:[-11.8,1.15,10],speedScale:1.02,fov:44,chapter:`onsen_bamboo`,focusSummary:`Gliding cleanly down the emerald bamboo tunnel past mossy forest boulders and southern Yukimi path lantern toward the glowing Jizo Bosatsu shrine ahead.`},{id:`jizo_cairns_sakura`,pos:[-8.3,2.35,9.6],target:[-11.7,.95,10.2],speedScale:.94,fov:43.5,chapter:`torii_vending`,focusSummary:`Close-up pass clear of cascading weeping sakura curtains framing Jizo Bosatsu, stacked tsumi-ishi river-stone cairns, smoking granite incense koro & bamboo sakura flower vases.`},{id:`nordic_cabin_pullback`,pos:[12.4,9.6,9.4],target:[-.8,2.95,.2],speedScale:.94,fov:41.5,chapter:`nordic_cabin`,focusSummary:`Dramatic aerial pull-back over the glowing Nordic Shou Sugi Ban timber cabin, warm living hearth glass, Edison string lights, standing-seam roof & curling twilight chimney smoke.`}],or={panorama:{pos:[20.4,13.6,21.8],target:[-.2,1.9,-.2],fov:40.5,resumeAutoFly:!0,portraitDistanceBoost:ir,splineAnchorIndex:0},torii_vending:{pos:[-.4,2.45,17.8],target:[-.8,1.55,12.4],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:2},tea_zen:{pos:[7.6,2.75,8.6],target:[12.8,1.25,3.8],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:5},inari_shrine:{pos:[9.1,4.45,-3.5],target:[11.6,2.05,-11.4],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:8},onsen_bamboo:{pos:[-7.55,2.85,-6.95],target:[-12.6,.55,-10.8],fov:44.5,resumeAutoFly:!1,portraitDistanceBoost:.06,splineAnchorIndex:11},nordic_cabin:{pos:[9.8,6.4,11.8],target:[-.4,2.55,.2],fov:41.5,resumeAutoFly:!1,portraitDistanceBoost:.08,splineAnchorIndex:15}};ar.length;function sr(e){let t=or[e]??or.panorama,n=ar.length;return n<=0?0:(t.splineAnchorIndex%n+n)%n/n}var cr=[`panorama`,`torii_vending`,`tea_zen`,`inari_shrine`,`onsen_bamboo`,`nordic_cabin`],lr={panorama:{index:0,cameraNode:`Cam_Story_00`,targetNode:`Cam_Target_00`},torii_vending:{index:1,cameraNode:`Cam_Story_01`,targetNode:`Cam_Target_01`},tea_zen:{index:2,cameraNode:`Cam_Story_02`,targetNode:`Cam_Target_02`},inari_shrine:{index:3,cameraNode:`Cam_Story_03`,targetNode:`Cam_Target_03`},onsen_bamboo:{index:4,cameraNode:`Cam_Story_04`,targetNode:`Cam_Target_04`},nordic_cabin:{index:5,cameraNode:`Cam_Story_05`,targetNode:`Cam_Target_05`}},ur=[-.45,-.35,.3],dr=28e-5,fr=6.5,pr=.022,mr=cr.map(e=>({chapter:e,anchorU:sr(e),splineAnchorIndex:or[e].splineAnchorIndex,cameraNode:lr[e].cameraNode,targetNode:lr[e].targetNode}));function hr(e,t){let n=((t-e)%1+1)%1;return n>.5?n-1:n}function gr(e){let t=mr[0].chapter,n=1/0;for(let r=0;r<mr.length;r++){let i=mr[r],a=Math.abs(hr(e,i.anchorU));a<n&&(n=a,t=i.chapter)}return t}function _r(e,t=pr){let n=null,r=t;for(let t=0;t<mr.length;t++){let i=mr[t],a=Math.abs(hr(e,i.anchorU));a<r&&(r=a,n=i)}return n}function vr(e){return e===`panorama`||e===`torii_vending`||e===`tea_zen`||e===`inari_shrine`||e===`onsen_bamboo`||e===`nordic_cabin`}function yr(e){if(!e)return null;let t=/^Cam_(?:Story|Target)_(\d{2})$/.exec(e.trim());if(!t)return null;let n=Number.parseInt(t[1],10);return!Number.isInteger(n)||n<0||n>=cr.length?null:cr[n]??null}var br=new j;function xr(e){return typeof e==`object`&&!!e&&e.isObject3D===!0}function Sr(e){if(!e)return null;if(Array.isArray(e)&&e.length>=3){let t=Number(e[0]),n=Number(e[1]),r=Number(e[2]);return Number.isFinite(t)&&Number.isFinite(n)&&Number.isFinite(r)?[t,n,r]:null}if(xr(e)){e.getWorldPosition(br);let{x:t,y:n,z:r}=br;return Number.isFinite(t)&&Number.isFinite(n)&&Number.isFinite(r)?[t,n,r]:null}if(typeof e==`object`){let t=e,n=Number(t.x),r=Number(t.y),i=Number(t.z);if(Number.isFinite(n)&&Number.isFinite(r)&&Number.isFinite(i))return[n,r,i]}return null}function Cr(e,t){let n=Number(e);return Number.isFinite(n)&&n>=20&&n<=90?n:t}function wr(e){if(!e)return null;if(xr(e))return Sr(e);let t=Sr(e);if(t)return t;if(typeof e==`object`){let t=e;return Sr(t.worldPosition)??Sr(t.pos)??Sr(t.position)}return null}function Tr(e,t){if(t){if(vr(t))return t;let e=yr(t);if(e)return e}if(e&&typeof e==`object`){let t=e;if(vr(t.chapterId))return t.chapterId;if(t.userData&&vr(t.userData.chapterId))return t.userData.chapterId;if(typeof t.cameraNode==`string`){let e=yr(t.cameraNode);if(e)return e}if(typeof t.targetNode==`string`){let e=yr(t.targetNode);if(e)return e}if(typeof t.name==`string`){let e=yr(t.name);if(e)return e}}return null}function Er(e){if(!e||typeof e!=`object`)return;let t=e;if(t.fov!==void 0){let e=Number(t.fov);if(Number.isFinite(e)&&e>=20&&e<=90)return e}if(t.userData&&t.userData.fov!==void 0){let e=Number(t.userData.fov);if(Number.isFinite(e)&&e>=20&&e<=90)return e}}function Dr(e,t=.9){if(!e)return{};let n=new Map,r=new Map,i=new Map,a=new Map,o=(e,t)=>{let o=Tr(e,t);if(!o)return;let s=Sr(e.pos)??Sr(e.position)??Sr(e.worldPosition),c=Sr(e.target)??Sr(e.targetPosition);s&&n.set(o,s),c&&r.set(o,c);let l=Er(e);l!==void 0&&i.set(o,l),a.set(o,e)},s=e=>{e.updateWorldMatrix(!0,!0),(e.name===`Japan_Cameras_POIs`?e:e.getObjectByName(`Japan_Cameras_POIs`)??e).traverse(e=>{let t=e.name||``,a=t.startsWith(`Cam_Story_`),o=t.startsWith(`Cam_Target_`);if(!a&&!o)return;let s=Tr(e,t);if(!s)return;let c=Sr(e);if(c){if(a){n.set(s,c);let t=Er(e);t!==void 0&&i.set(s,t)}else r.set(s,c)}})},c=(e,t)=>{if(!e)return;let a=(e,a)=>{if(!e)return;if(typeof e==`object`&&!xr(e)){let n=e;if(t===`chapter`||n.target!==void 0||n.targetPosition!==void 0){o(n,a);return}}let s=a??(typeof e.name==`string`?e.name:``),c=Tr(e,a);if(!c)return;let l=wr(e);if(l){if(t===`target`||s.startsWith(`Cam_Target_`))r.set(c,l);else if(t===`camera`||s.startsWith(`Cam_Story_`)){n.set(c,l);let t=Er(e);t!==void 0&&i.set(c,t)}}};if(e instanceof Map)e.forEach((e,t)=>{a(e,typeof t==`string`?t:void 0)});else if(Array.isArray(e))for(let t=0;t<e.length;t++)a(e[t]);else if(typeof e==`object`)for(let[t,n]of Object.entries(e))a(n,t)};if(xr(e))s(e);else if(Array.isArray(e))c(e,`chapter`);else if(typeof e==`object`){let t=e;xr(t.root)&&s(t.root),xr(t.group)&&s(t.group),t.nodes&&c(t.nodes,`mixed`),t.cameras&&c(t.cameras,`camera`),t.targets&&c(t.targets,`target`),t.cameraList&&c(t.cameraList,`chapter`),t.storyCameras&&c(t.storyCameras,`chapter`),t.chapters&&c(t.chapters,`chapter`);for(let t of cr){let n=e[t];n&&typeof n==`object`&&o(n,t)}}let l={};for(let e=0;e<cr.length;e++){let o=cr[e],s=n.get(o),c=r.get(o);if(!s&&!c)continue;let u=or[o],d=a.get(o),f=s?[s[0],Math.max(t,s[1]),s[2]]:[u.pos[0],Math.max(t,u.pos[1]),u.pos[2]],p=c??u.target,m=f[0]-p[0],h=f[1]-p[1],g=f[2]-p[2];m*m+h*h+g*g<.04||(l[o]={chapterId:o,pos:f,target:p,fov:Cr(i.get(o),u.fov),resumeAutoFly:typeof d?.resumeAutoFly==`boolean`?d.resumeAutoFly:u.resumeAutoFly,portraitDistanceBoost:typeof d?.portraitDistanceBoost==`number`&&Number.isFinite(d.portraitDistanceBoost)?d.portraitDistanceBoost:u.portraitDistanceBoost,splineAnchorIndex:typeof d?.splineAnchorIndex==`number`&&Number.isInteger(d.splineAnchorIndex)?d.splineAnchorIndex:u.splineAnchorIndex})}return l}var Or=1.4,kr=.25,Ar=.42,jr=.14,Mr=1.25,Nr=.32,Pr=1.05,Fr=.92,Ir=.26,Lr=.65,Rr=.9,zr=36,Br=44,Vr=-16,Hr=16,Ur=.2,Wr=6.5,Gr=-15,Kr=15,qr=.055,Jr=2,Yr=44,Xr=.22,Zr=1.545,Qr=.72,$r=.88,ei=.85,ti=.62,ni=.74,ri=.72,ii=.8,ai=.5,oi=8.5,si=.08,ci=.1,li=.04,ui=.032,di=.16,fi=.36,pi=.22,mi=.24,hi=.16,gi=4.2,_i=5.5,vi=8.5,yi=1.05,bi=1.45,xi=4e-4,Si=1.6,Ci=22,wi=18,Ti=.04,Ei=.4,Di=1.6,Oi=.45,ki=4.4,Ai=3.2,ji=1.6,Mi=1e-4,Ni=1e-6,Pi=.22;function Fi(e,t,n){return e<t?t:e>n?n:e}function Ii(e){return e<0?0:e>1?1:e}function Li(e){let t=e%1;return t<0?t+1:t}function Ri(e){let t=Ii(e);return t*t*(3-2*t)}function zi(e,t,n){return e===t?n<e?0:1:Ri((n-e)/(t-e))}function Bi(e){let t=Ii(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function Vi(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function Hi(e,t){let n=Math.abs(e);if(n<=t)return 0;let r=(n-t)/(1-t);return e<0?-r:r}function Ui(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable}function Wi(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Gi(){if(typeof window>`u`)return 0;let e=window.screen?.orientation?.angle;if(typeof e==`number`&&Number.isFinite(e))return e;let t=window.orientation;return typeof t==`number`&&Number.isFinite(t)?t:0}function Ki(e,t,n,r,i,a,o,s){let c=0,l=1,u=n-e,d=r-t;if(Math.abs(u)<1e-6){if(e<i||e>a)return!1}else{let t=1/u,n=(i-e)*t,r=(a-e)*t;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}if(Math.abs(d)<1e-6){if(t<o||t>s)return!1}else{let e=1/d,n=(o-t)*e,r=(s-t)*e;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}return l>=c&&l>=0&&c<=1}function qi(){let e={};for(let t=0;t<cr.length;t++){let n=cr[t],r=or[n];e[n]={posX:r.pos[0],posY:Math.max(Rr,r.pos[1]),posZ:r.pos[2],targetX:r.target[0],targetY:r.target[1],targetZ:r.target[2],fov:r.fov,resumeAutoFly:r.resumeAutoFly,portraitDistanceBoost:r.portraitDistanceBoost,splineAnchorIndex:r.splineAnchorIndex}}return e}function Ji(e){let{camera:t,domElement:n,store:r,onUserInteraction:i,isIdle:a}=e,o=!1,s=!1,c=!1,l=qi(),u=ar.map(e=>e.fov),d=new Set,f=ar.length,p=new w(ar.map(e=>new j(e.pos[0],e.pos[1],e.pos[2])),!0,`centripetal`),m=new w(ar.map(e=>new j(e.target[0],e.target[1],e.target[2])),!0,`centripetal`),h=new j,g=new j,_=new j,v=new j,y=new j,b=new j,x=new j,S=new j,C=new j,T=new j,E=new j,D=new j,O=new j,k=new j,A=new j,ee=new j,te=new j,ne=new j,M=new j,re=new j,N=new j,P=new j(0,1,0),ie={speedScale:1,fov:or.panorama.fov,chapter:`panorama`},ae=new j,oe=new j,F=or.panorama.fov,I=!1,L=0,R=Or,z={active:!1,elapsed:0,duration:Mr,startPos:new j,controlPos:new j,endPos:new j,startTarget:new j,endTarget:new j,startFov:or.panorama.fov,endFov:or.panorama.fov,resumeAutoFlyOnComplete:!1,restoreStoryRailOnComplete:!1,restoreFlightU:0,targetChapter:`panorama`,targetPoiId:null},ce=new j,B=new j,ue=or.panorama.fov,de=!1,fe=!1,pe=`panorama`,me=0,he=!1,ge=new j,_e=new j,ve=or.panorama.fov,V=!1,ye=!1,be=`panorama`,xe=0,H=-10,Se=!1,U=r.getState(),W=!!U.autoFly,G=U.activeChapter,K=U.activePoiId??null,q=0,Ce=!0,we=or.panorama.fov,J=0,Te=0,Ee=!1,De=0,Oe=0,ke=!1,Ae=!1,je=0,Me=0,Ne=0,Pe=0,Fe=!0,Y=!0,Ie=0,X=0,Le=!1,Re=2.6,ze=0,Be=0,Ve=!1,He=!1,Ue=0,We=0,Ge=0,Ke=0,qe=2.6,Je=!1,Z=0,Ye=0,Xe=0,Ze=0,Qe=!1,$e=!1,et=new Set,tt=()=>zi(ii,ai,t.aspect),nt=e=>e+oi*tt(),rt=e=>{we=e;let n=nt(e);Math.abs(t.fov-n)>.001&&(t.fov=n,t.updateProjectionMatrix())},it=e=>{let t=l[e]??l.panorama;return f<=0?0:(t.splineAnchorIndex%f+f)%f/f},at=e=>{let t=Li(e),n=t*f,r=Math.floor(n)%f,i=(r+1)%f,a=Ri(n-Math.floor(n)),o=ar[r],s=ar[i],c=u[r]??o.fov,l=u[i]??s.fov;return ie.speedScale=o.speedScale+(s.speedScale-o.speedScale)*a,ie.fov=c+(l-c)*a,ie.chapter=gr(t),ie},ot=(e,t,n)=>{let r=Li(e);p.getPoint(r,t),m.getPoint(r,n);let i=tt();if(i>1e-4){let e=1-zi(0,.09,Math.abs(hr(r,it(`panorama`))));if(e>1e-4){let t=i*e;n.x+=ur[0]*t,n.y+=ur[1]*t,n.z+=ur[2]*t}_.subVectors(t,n);let a=zi(10,26,_.length()),o=1+ir*i*a;t.copy(n).addScaledVector(_,o)}t.y<1.15&&(t.y=rr)},st=e=>{let t=0,n=1/0;for(let r=0;r<96;r++){let i=r/96;p.getPoint(i,te);let a=te.distanceToSquared(e);a<n&&(n=a,t=i)}return t},ct=()=>{N.lengthSq()>0&&(t.position.sub(N),N.set(0,0,0))},lt=(e,n)=>{let r=zi(yi,bi,t.position.y);Re<2.6&&(Re+=e),qe<2.6&&(qe+=e);let i=Re>=Si,o=qe>=Di,s=ke||!!a?.(),c=n||$e||s||r<=1e-4,l=Ve&&!o&&(Qe||Wi()),u=Le&&!i&&!Qe;if(Je=!c&&l,c?(Xe=0,Ze=0):l?(Xe=ze*mi*r,Ze=Be*hi*r):u?(Xe=Ie*fi*r,Ze=X*pi*r):(Xe=0,Ze=0),n){Je=!1,Z=0,Ye=0,N.set(0,0,0);return}let d=e>0?1-Math.exp(-($e?vi:Xe===0&&Ze===0&&!$e&&(i||o||s)?_i:gi)*e):0,f=Xe-Z,p=Ze-Ye;if(Math.abs(f)<xi?Z=Xe:Z+=f*d,Math.abs(p)<xi?Ye=Ze:Ye+=p*d,Math.abs(Z)<=1e-5&&Math.abs(Ye)<=1e-5)Z=0,Ye=0,N.set(0,0,0);else{if(ne.subVectors(Q.target,t.position),ne.lengthSq()<1e-6?ne.set(0,0,-1):ne.normalize(),M.crossVectors(ne,P),M.lengthSq()<1e-6?M.set(1,0,0):M.normalize(),re.crossVectors(M,ne).normalize(),N.set(0,0,0).addScaledVector(M,Z).addScaledVector(re,Ye),t.position.add(N),t.position.y<Rr){let e=Rr-t.position.y;t.position.y=Rr,N.y+=e}t.up.copy(P),t.lookAt(Q.target),Math.abs(J)>1e-5&&t.rotateZ(J)}},Q=new se(t,n);Q.enableDamping=!0,Q.dampingFactor=qr,Q.enablePan=!0,Q.screenSpacePanning=!1,Q.minDistance=Jr,Q.maxDistance=Yr,Q.minPolarAngle=Xr,Q.maxPolarAngle=Zr,Q.minAzimuthAngle=-1/0,Q.maxAzimuthAngle=1/0;let ut=()=>{let e=Qe||Wi();Q.rotateSpeed=e?ti:Qr,Q.zoomSpeed=e?ni:$r,Q.panSpeed=e?ri:ei};ut();let dt=()=>{ct(),O.copy(t.position),k.copy(Q.target);let e=Q.enableDamping;Q.enableDamping=!1,Q.update(),Q.enableDamping=e,t.position.copy(O),Q.target.copy(k),t.up.copy(P),t.lookAt(k),A.copy(t.position),ee.copy(Q.target),Oe=0},ft=()=>{D.copy(Q.target);let e=Fi(Q.target.x,Vr,Hr),n=Fi(Q.target.y,Ur,Wr),r=Fi(Q.target.z,Gr,Kr),i=!1;if(e!==Q.target.x||n!==Q.target.y||r!==Q.target.z){let a=e-Q.target.x,o=n-Q.target.y,s=r-Q.target.z;Q.target.set(e,n,r),t.position.x+=a,t.position.y+=o,t.position.z+=s,i=!0}let a=Fi(t.position.x,-44,Br),o=Fi(t.position.y,Rr,zr),s=Fi(t.position.z,-44,Br);(a!==t.position.x||o!==t.position.y||s!==t.position.z)&&(t.position.set(a,o,s),i=!0),i&&t.lookAt(Q.target)},pt=(e,t,n)=>{s=!0;try{let i=r.getState();i.autoFly!==e&&r.setAutoFly(e),t!==void 0&&i.activeChapter!==t&&r.setActiveChapter(t),n!==void 0&&i.activePoiId!==n&&r.setActivePoi(n)}finally{s=!1}},mt=()=>{z.controlPos.copy(z.startPos).add(z.endPos).multiplyScalar(.5);let e=Fi(Math.hypot(z.endPos.x-z.startPos.x,z.endPos.z-z.startPos.z)*.24,.85,7.5);z.controlPos.y=Math.max(z.startPos.y,z.endPos.y)+e;let t=Ki(z.startPos.x,z.startPos.z,z.endPos.x,z.endPos.z,-5.8,5.8,-4.6,3.6),n=Ki(z.startPos.x,z.startPos.z,z.endPos.x,z.endPos.z,-16.6,-8.4,-6.4,5.6);if(t||n){let e=2*(t?10.6:9.6)-.5*(z.startPos.y+z.endPos.y);z.controlPos.y=Math.max(z.controlPos.y,e)}},ht=e=>{ct(),W||Ae||z.active||I?(W=!1,Ae=!1,Y=!0,z.active=!1,I=!1,Ce=!1,J=0,Ee=!1,t.up.copy(P),t.lookAt(Q.target),pt(!1)):Ce=!1,e&&i?.()},gt=(e,n)=>{dt(),q=Li(e),ae.copy(t.position),oe.copy(Q.target),F=we,L=0,R=Math.max(.05,n),I=!0,Ee=!1,Ce=!0},_t=()=>{ot(0,h,g),t.position.copy(h),Q.target.copy(g),t.up.copy(P),rt(u[0]??ar[0].fov),t.lookAt(Q.target),dt()};_t();let vt=e=>{if(o||!e)return 0;let t=Dr(e,Rr),n=0;for(let e=0;e<cr.length;e++){let r=cr[e],i=t[r];if(!i)continue;let a=l[r];if(a.posX=i.pos[0],a.posY=Math.max(Rr,i.pos[1]),a.posZ=i.pos[2],a.targetX=i.target[0],a.targetY=i.target[1],a.targetZ=i.target[2],a.fov=i.fov,a.resumeAutoFly=i.resumeAutoFly,a.portraitDistanceBoost=i.portraitDistanceBoost,a.splineAnchorIndex=i.splineAnchorIndex,f>0){let e=(a.splineAnchorIndex%f+f)%f,t=p.points[e],n=m.points[e];t&&t.set(a.posX,Math.max(rr,a.posY),a.posZ),n&&n.set(a.targetX,a.targetY,a.targetZ),u[e]=a.fov}d.add(r),n++}return n>0&&(p.updateArcLengths(),m.updateArcLengths(),!c&&G===`panorama`&&K===null&&_t()),n},yt=e=>{if(!o){if(e){let e=r.getState().reducedMotion;if(!W){ct(),z.active=!1,Ae=!1,Y=!0,T.set(0,0,0);let n=Ce?q:st(t.position),r=e?kr:Ce?Lr:Or;W=!0,gt(n,r)}pt(!0)}else(W||I||Ae)&&(ct(),W=!1,Ae=!1,Y=!0,I=!1,J=0,Ee=!1,t.up.copy(P),t.lookAt(Q.target),dt()),pt(!1)}},bt=e=>{if(o)return;let n=l[e]??l.panorama,i=r.getState().reducedMotion;dt(),T.set(0,0,0),I=!1,Ae=!1,Y=!0,Ee=!1,G=e,K=null,he=!1;let a=it(e);q=a,je=a,Me=a,Ne=a,z.startPos.copy(t.position),z.startTarget.copy(Q.target),z.endTarget.set(n.targetX,n.targetY,n.targetZ),z.endPos.set(n.posX,n.posY,n.posZ);let s=tt();s>1e-4&&(e===`panorama`&&(z.endTarget.x+=ur[0]*s,z.endTarget.y+=ur[1]*s,z.endTarget.z+=ur[2]*s),n.portraitDistanceBoost>0&&(_.subVectors(z.endPos,z.endTarget),z.endPos.copy(z.endTarget).addScaledVector(_,1+n.portraitDistanceBoost*s))),z.endPos.y<Rr&&(z.endPos.y=Rr),mt(),z.startFov=we,z.endFov=n.fov,z.elapsed=0,z.duration=i?Nr:Mr,z.resumeAutoFlyOnComplete=n.resumeAutoFly,z.restoreStoryRailOnComplete=!1,z.restoreFlightU=a,z.targetChapter=e,z.targetPoiId=null,z.active=!0,W=n.resumeAutoFly,pt(W,e,null)},xt=e=>{if(o)return;let n=le[e];if(!n)return;let a=r.getState().reducedMotion;dt(),K===null&&!he&&(Se&&De-H<=Oi&&t.position.distanceToSquared(ge)<.25?(ce.copy(ge),B.copy(_e),ue=ve,de=V,fe=ye,pe=be,me=xe):(ce.copy(t.position),B.copy(Q.target),ue=we,de=W,fe=Ae,pe=G,me=q),Se=!1,he=!0),T.set(0,0,0),I=!1,Ae=!1,Y=!0,W=!1,Ce=!1,Ee=!1,K=e,G=n.chapterId;let s=it(n.chapterId);q=s,je=s,Me=s,Ne=s,z.startPos.copy(t.position),z.startTarget.copy(Q.target),z.endPos.set(n.focusCamPos[0],n.focusCamPos[1],n.focusCamPos[2]),z.endTarget.set(n.focusTarget[0],n.focusTarget[1],n.focusTarget[2]);let c=tt();c>1e-4&&(_.subVectors(z.endPos,z.endTarget),z.endPos.copy(z.endTarget).addScaledVector(_,1+si*c)),z.endPos.y<Rr&&(z.endPos.y=Rr),mt(),z.startFov=we,z.endFov=n.focusFov,z.elapsed=0,z.duration=a?Ir:Pr,z.resumeAutoFlyOnComplete=!1,z.restoreStoryRailOnComplete=!1,z.restoreFlightU=s,z.targetChapter=n.chapterId,z.targetPoiId=e,z.active=!0,pt(!1,n.chapterId,e),i?.()},St=e=>{if(o)return;if(K===null&&!he){pt(W,void 0,null);return}let n=r.getState().reducedMotion;if(dt(),K=null,!he){pt(W,void 0,null);return}let a=e?.resumeAutoFly===void 0?de:!!e.resumeAutoFly,s=!a&&fe,c=pe,l=me;he=!1,T.set(0,0,0),I=!1,Ae=!1,Y=!0,Ee=!1,z.startPos.copy(t.position),z.startTarget.copy(Q.target),z.endPos.copy(ce),z.endPos.y<Rr&&(z.endPos.y=Rr),z.endTarget.copy(B),mt(),z.startFov=we,z.endFov=ue,z.elapsed=0,z.duration=n?Ir:Fr,z.resumeAutoFlyOnComplete=a,z.restoreStoryRailOnComplete=s,z.restoreFlightU=l,z.targetChapter=c,z.targetPoiId=null,z.active=!0,G=c,W=a,pt(W,c,null),i?.()},Ct=e=>{if(o||!Number.isFinite(e)||Math.abs(e)<1e-7)return;let n=r.getState().reducedMotion,a=Fi(e,-.35,.35);ct(),z.active=!1,T.set(0,0,0);let s=K!==null;if(s&&(K=null,he=!1),W=!1,Ce)Ae?(Ne+=a,je=Li(Ne)):(Me=q,Ne=q+a,je=Li(Ne),Ae=!0);else{let e=st(t.position);gt(e,n?jr:Ar),Me=e,Ne=e+a,je=Li(Ne),Ae=!0}Pe=0,Fe=!1,Y=!1,pt(!1,void 0,s?null:void 0),i?.()},wt=e=>{if(o||!Number.isFinite(e))return;let n=Li(e),r=hr(Ae?je:Ce?q:st(t.position),n);Math.abs(r)<1e-6&&Ae||Ct(r)},Tt=()=>{ct(),ge.copy(t.position),_e.copy(Q.target),ve=we,V=W,ye=Ae,be=G,xe=q,H=De,Se=!0},Et=()=>{o||ht(!0)},Dt=e=>{o||(Qe=e.pointerType===`touch`,ut(),$e=!0,Tt(),ht(!0))},Ot=e=>{if(o)return;if(e.pointerType===`touch`){Qe=!0;return}if(Qe=!1,$e)return;let t=n.getBoundingClientRect();if(t.width<=0||t.height<=0)return;let r=Fi((e.clientX-t.left)/t.width*2-1,-1,1),i=Fi(-((e.clientY-t.top)/t.height)*2+1,-1,1);(!Le||Math.abs(r-Ie)>1e-4||Math.abs(i-X)>1e-4)&&(Ie=r,X=i,Le=!0,Re=0)},kt=()=>{Le=!1,Ie=0,X=0,Re=2.6},At=()=>{$e=!1},jt=()=>{o||(Qe=!0,ut(),$e=!0,Tt(),ht(!0))},Mt=e=>{e.touches.length===0&&($e=!1)},Nt=e=>{if(o)return;if(e.ctrlKey||e.altKey||e.metaKey||$e){ht(!0);return}e.preventDefault(),e.stopImmediatePropagation();let t=e.deltaY;if(!Number.isFinite(t)||Math.abs(t)<1e-4)return;let n=e.deltaMode===1?t*16:e.deltaMode===2?t*400:t;Ct(n*dr)},Pt=e=>{if(o)return;let t=e.beta,n=e.gamma;if(t===null||n===null||!Number.isFinite(t)||!Number.isFinite(n))return;if(!He){He=!0,Ue=t,We=n,Ge=t,Ke=n,qe=Di;return}let r=Math.abs(t-Ge),i=Math.abs(n-Ke);(r>Ei||i>Ei)&&(Ge=t,Ke=n,qe=0);let a=Fi((n-We)/Ci,-1,1),s=Fi((t-Ue)/wi,-1,1),c=(Gi()%360+360)%360;if(c===90){let e=a;a=-s,s=e}else if(c===270){let e=a;a=s,s=-e}else c===180&&(a=-a,s=-s);ze=Hi(a,Ti),Be=Hi(-s,Ti),Ve=!0},Ft=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`KeyQ`||e===`KeyE`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`PageUp`||e===`PageDown`||e===`ShiftLeft`||e===`ShiftRight`,It=e=>{o||e.metaKey||e.ctrlKey||e.altKey||Ui(e.target)||Ft(e.code)&&(et.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`||e.code===`PageUp`||e.code===`PageDown`)&&e.preventDefault(),ht(!0)))},$=e=>{et.delete(e.code)},Lt=()=>{$e=!1,et.clear(),Le=!1,Ie=0,X=0,Re=2.6,ze=0,Be=0,qe=2.6,Je=!1};Q.addEventListener(`start`,Et),n.addEventListener(`pointerdown`,Dt,{passive:!0}),n.addEventListener(`touchstart`,jt,{passive:!0}),n.addEventListener(`wheel`,Nt,{passive:!1,capture:!0});let Rt=!1;if(typeof window<`u`){window.addEventListener(`pointermove`,Ot,{passive:!0}),window.addEventListener(`pointerup`,At,{passive:!0}),window.addEventListener(`pointercancel`,At,{passive:!0}),window.addEventListener(`touchend`,Mt,{passive:!0}),window.addEventListener(`touchcancel`,Mt,{passive:!0}),window.addEventListener(`keydown`,It),window.addEventListener(`keyup`,$),window.addEventListener(`blur`,Lt),typeof document<`u`&&document.documentElement&&document.documentElement.addEventListener(`mouseleave`,kt,{passive:!0});try{`DeviceOrientationEvent`in window&&(window.addEventListener(`deviceorientation`,Pt,{passive:!0}),Rt=!0)}catch{Rt=!1}}let zt=r.subscribe(e=>{if(!(o||s)){if(e.activePoiId!==K){if(e.activePoiId!==null){xt(e.activePoiId);return}if(e.activeChapter!==G){bt(e.activeChapter);return}St()}else e.activeChapter===G?e.autoFly!==W&&yt(e.autoFly):bt(e.activeChapter)}});return{controls:Q,update:(e,n)=>{if(o)return;c=!0;let i=Number.isFinite(e)?Fi(e,0,.1):0;De+=i;let a=Number.isFinite(n)?n:De,s=r.getState().reducedMotion;if(ct(),z.active){z.elapsed+=i;let e=z.duration>0?Ii(z.elapsed/z.duration):1,n=Bi(e);if(y.lerpVectors(z.startPos,z.controlPos,n),b.lerpVectors(z.controlPos,z.endPos,n),t.position.lerpVectors(y,b,n),t.position.y<Rr&&(t.position.y=Rr),Q.target.lerpVectors(z.startTarget,z.endTarget,n),rt(z.startFov+(z.endFov-z.startFov)*n),Math.abs(J)>1e-5&&(J*=Math.exp(-6*i),Math.abs(J)<1e-5&&(J=0)),t.up.copy(P),t.lookAt(Q.target),J!==0&&t.rotateZ(J),A.copy(t.position),ee.copy(Q.target),e>=1){if(z.active=!1,J=0,t.up.copy(P),t.lookAt(Q.target),z.resumeAutoFlyOnComplete){W=!0,Ce=!0;let e=z.targetPoiId===null&&z.restoreFlightU>=0?z.restoreFlightU:it(z.targetChapter);gt(e,s?kr:Lr),pt(!0,z.targetChapter)}else z.restoreStoryRailOnComplete?(W=!1,Ae=!0,Y=!0,Fe=!0,Ce=!0,q=Li(z.restoreFlightU),je=q,Me=q,Ne=q,dt(),pt(!1,z.targetChapter)):(W=!1,Ce=z.targetPoiId===null,dt(),pt(!1,z.targetChapter))}lt(i,s);return}if(Ae){if(Pe+=i,!Fe&&Pe>=.45){Fe=!0;let e=_r(je,pr);if(e){let t=hr(je,e.anchorU);Ne+=t,je=e.anchorU,Y=!1}}let e=Ne-Me,n=s?fr*2.4:fr,r=1-Math.exp(-n*i),a=0;if(Math.abs(e)>1e-5){let t=Me;Me+=e*r,a=Me-t,Y=!1}else Me=Ne,Pe>=.45&&(Y=!0);if(Y){let e=Li(Me);Me=e,Ne=e,je=e}q=Li(Me);let o=at(q);ot(q,h,g);let c=1;if(I){L+=i;let e=R>0?Ii(L/R):1;c=Bi(e),e>=1&&(I=!1,c=1)}if(c<1?(t.position.lerpVectors(ae,h,c),Q.target.lerpVectors(oe,g,c),rt(F+(o.fov-F)*c)):(t.position.copy(h),Q.target.copy(g),rt(o.fov)),t.position.y<Rr&&(t.position.y=Rr),s||i<=1e-5||Math.abs(a)<=1e-5)Math.abs(J)>1e-5&&(J*=Math.exp(-6*i),Math.abs(J)<1e-5&&(J=0)),Ee=!1;else{p.getTangent(q,v);let e=Math.atan2(v.x,v.z),t=0;Ee&&(t=Fi(-(Vi(Te,e)/i)*di,-.032,ui)*c),Te=e,Ee=!0;let n=1-Math.exp(-3.2*i);J+=(t-J)*n}t.up.copy(P),t.lookAt(Q.target),Math.abs(J)>1e-5&&t.rotateZ(J),!I&&o.chapter!==G&&(G=o.chapter,pt(!1,G)),A.copy(t.position),ee.copy(Q.target),Oe=0,lt(i,s);return}if(W){let e=s?140:84,n=at(q),r=s?.85+.15*n.speedScale:n.speedScale;q=Li(q+i/e*r),je=q,Me=q,Ne=q,Ce=!0;let o=at(q);ot(q,h,g);let c=1;if(I){L+=i;let e=R>0?Ii(L/R):1;c=Bi(e),e>=1&&(I=!1,c=1)}let l=s?0:(Math.sin(a*.55)*ci+Math.sin(a*.23+1.1)*li)*c;if(h.y=Math.max(rr,h.y+l),c<1?(t.position.lerpVectors(ae,h,c),Q.target.lerpVectors(oe,g,c),rt(F+(o.fov-F)*c)):(t.position.copy(h),Q.target.copy(g),rt(o.fov)),t.position.y<Rr&&(t.position.y=Rr),s||i<=1e-5)J=0,Ee=!1;else{p.getTangent(q,v);let e=Math.atan2(v.x,v.z),t=0;Ee&&(t=Fi(-(Vi(Te,e)/i)*di,-.032,ui)*c),Te=e,Ee=!0;let n=1-Math.exp(-3.2*i);J+=(t-J)*n}t.up.copy(P),t.lookAt(Q.target),Math.abs(J)>1e-5&&t.rotateZ(J),!I&&o.chapter!==G&&(G=o.chapter,pt(!0,G)),A.copy(t.position),ee.copy(Q.target),Oe=0,lt(i,s);return}Math.abs(J)>1e-5&&(J*=Math.exp(-6*i),Math.abs(J)<1e-5&&(J=0)),t.up.copy(P);let l=(et.has(`KeyW`)||et.has(`ArrowUp`)?1:0)-(et.has(`KeyS`)||et.has(`ArrowDown`)?1:0),u=(et.has(`KeyD`)||et.has(`ArrowRight`)?1:0)-(et.has(`KeyA`)||et.has(`ArrowLeft`)?1:0),d=(et.has(`KeyE`)||et.has(`PageUp`)?1:0)-(et.has(`KeyQ`)||et.has(`PageDown`)?1:0),f=l!==0||u!==0||d!==0;if(f||T.lengthSq()>Mi){let e=Fi(t.position.distanceTo(Q.target)/12,.65,2.15),n=et.has(`ShiftLeft`)||et.has(`ShiftRight`)?ji:1;x.subVectors(Q.target,t.position),x.y=0,x.lengthSq()<1e-6?x.set(0,0,-1):x.normalize(),S.crossVectors(x,P).normalize(),C.set(0,0,0),l!==0&&C.addScaledVector(x,l),u!==0&&C.addScaledVector(S,u);let r=Math.hypot(C.x,C.z);if(r>1e-5){let t=ki*e*n;C.x=C.x/r*t,C.z=C.z/r*t}C.y=d*Ai*Fi(e,.8,1.5)*n;let a=1-Math.exp(-8.5*i);T.lerp(C,a),T.lengthSq()<=Mi&&!f?T.set(0,0,0):(E.copy(T).multiplyScalar(i),t.position.add(E),Q.target.add(E))}Q.update(),ft();let m=t.position.distanceToSquared(A),_=Q.target.distanceToSquared(ee);m>Ni||_>Ni?Oe=Pi:Oe>0&&(Oe=Math.max(0,Oe-i)),A.copy(t.position),ee.copy(Q.target),lt(i,s)},resize:(e,n)=>{o||e<=0||n<=0||(t.aspect=e/n,t.fov=nt(we),t.updateProjectionMatrix(),!c&&G===`panorama`&&K===null&&_t())},setAutoFly:yt,isAutoFlyActive:()=>W,flyToChapter:bt,getActiveChapter:()=>G,hydrateBlenderCameraAnchors:vt,getHydratedChapterCount:()=>d.size,focusPoi:xt,clearPoiFocus:St,getFocusedPoi:()=>K,advanceStoryRail:Ct,setStoryProgress:wt,isStoryRailActive:()=>Ae,setIdle:e=>{ke=!!e},isTransitioning:()=>z.active||I,isActivelyMoving:()=>W||z.active||I||Ae&&!Y||$e||et.size>0||T.lengthSq()>Mi||Oe>0||!ke&&!a?.()&&!Je&&(Math.abs(Xe-Z)>xi||Math.abs(Ze-Ye)>xi),getCameraDistance:()=>t.position.distanceTo(Q.target),getFlightProgress:()=>q,dispose:()=>{o||(o=!0,ct(),et.clear(),zt(),Q.removeEventListener(`start`,Et),n.removeEventListener(`pointerdown`,Dt),n.removeEventListener(`touchstart`,jt),n.removeEventListener(`wheel`,Nt,!0),typeof window<`u`&&(window.removeEventListener(`pointermove`,Ot),window.removeEventListener(`pointerup`,At),window.removeEventListener(`pointercancel`,At),window.removeEventListener(`touchend`,Mt),window.removeEventListener(`touchcancel`,Mt),window.removeEventListener(`keydown`,It),window.removeEventListener(`keyup`,$),window.removeEventListener(`blur`,Lt),typeof document<`u`&&document.documentElement&&document.documentElement.removeEventListener(`mouseleave`,kt),Rt&&window.removeEventListener(`deviceorientation`,Pt)),Q.dispose())}}}var Yi=30,Xi=2,Zi=8,Qi=.25,$i=new P,ea=new y,ta=new j,na=new j,ra=new j,ia=new j,aa=_e.map(e=>{let t=new te(new j(e.center[0]-e.halfExtents[0],e.center[1]-e.halfExtents[1],e.center[2]-e.halfExtents[2]),new j(e.center[0]+e.halfExtents[0],e.center[1]+e.halfExtents[1],e.center[2]+e.halfExtents[2]));return{id:e.id,nodeName:e.blenderNodeName,box:t}}),oa={nordic_cabin:0,torii:1,vending:2,tea_pavilion:3,shishi_koi:4,inari_shrine:5,onsen:6};function sa(){for(let e=0;e<_e.length;e++){let t=_e[e],n=aa[e],r=t.center[0],i=t.center[1],a=t.center[2],o=t.halfExtents[0],s=t.halfExtents[1],c=t.halfExtents[2];n.box.min.set(r-o,i-s,a-c),n.box.max.set(r+o,i+s,a+c)}}function ca(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function la(e){return typeof e==`object`&&!!e&&e.isObject3D===!0}function ua(e,t){if(!e)return!1;if(Array.isArray(e)&&e.length>=3){let n=Number(e[0]),r=Number(e[1]),i=Number(e[2]);return Number.isFinite(n)&&Number.isFinite(r)&&Number.isFinite(i)?(t.set(n,r,i),!0):!1}if(la(e))return e.getWorldPosition(t),Number.isFinite(t.x)&&Number.isFinite(t.y)&&Number.isFinite(t.z);if(typeof e==`object`){let n=e,r=Number(n.x),i=Number(n.y),a=Number(n.z);if(Number.isFinite(r)&&Number.isFinite(i)&&Number.isFinite(a))return t.set(r,i,a),!0}return!1}function da(e,t){if(t){if(ue(t))return t;let e=fe(t);if(e)return e.id}if(e&&typeof e==`object`){let t=e;if(ue(t.poiId))return t.poiId;if(ue(t.id))return t.id;if(t.userData&&ue(t.userData.poiId))return t.userData.poiId;if(typeof t.nodeName==`string`){let e=fe(t.nodeName);if(e)return e.id}if(typeof t.name==`string`){let e=fe(t.name);if(e)return e.id}}return null}function fa(e,t,n){let r=aa[oa[e]];if(!r)return;let i=Math.max(Qi,Math.abs(n.x)),a=Math.max(Qi,Math.abs(n.y)),o=Math.max(Qi,Math.abs(n.z));r.box.min.set(t.x-i,t.y-a,t.z-o),r.box.max.set(t.x+i,t.y+a,t.z+o)}function pa(e){let{camera:t,domElement:n,onHoverPoi:r,onSelectPoi:i,onDismissPoi:a,isCardOpen:o,isEnabled:s,hoverMaxHz:c=Yi,dragCancelPx:l=Xi,tapMaxTravelPx:u=Zi}=e;sa();let d=1e3/Math.max(1,Math.min(Yi,c)),f=l*l,p=u*u,m=!1,h=null,g=!1,_=-1/0,v=new Set,y=new Set,b=-1,x=0,S=0,C=0,w=!1,T=!1,E=!1,D=(e,t,i)=>{if(e===h)return;h=e;let a=e!==null;a!==g&&(g=a,n.style.cursor=a?`pointer`:``),r?.(e,t,i)},O=(e,n)=>{if(m||!Number.isFinite(e)||!Number.isFinite(n))return null;ea.set(e,n),$i.setFromCamera(ea,t);let r=$i.ray,i=null,a=1/0;for(let e=0;e<aa.length;e++){let t=aa[e],n=r.intersectBox(t.box,ta);if(n!==null){let e=r.origin.distanceToSquared(n);e<a&&(a=e,i=t.id)}}return i},k=(e,t)=>{if(m)return null;let r=n.getBoundingClientRect();if(r.width<=0||r.height<=0)return null;let i=(e-r.left)/r.width*2-1,a=-((t-r.top)/r.height)*2+1;return O(i,a)},A=(e,t)=>{let n=da(e,t);if(!n)return null;let r=le[n],i=!1;if(la(e))e.getWorldPosition(na),Number.isFinite(na.x)&&Number.isFinite(na.y)&&Number.isFinite(na.z)&&(ra.copy(na),i=!0);else if(e&&typeof e==`object`){let t=e;i=ua(t.center,ra)||ua(t.worldPosition,ra)||ua(t.position,ra)||ua(t.pos,ra)}if(!i)return null;let a=!1;if(e&&typeof e==`object`){let t=e;a=ua(t.halfExtents,ia)||ua(t.userData?.halfExtents,ia)}return a||ia.set(r.halfExtents[0],r.halfExtents[1],r.halfExtents[2]),fa(n,ra,ia),v.add(n),n},ee=e=>{if(m||!e)return 0;let t=new Set,n=(e,n)=>{let r=A(e,n);r&&t.add(r)},r=e=>{e.updateWorldMatrix(!0,!0),(e.name===`Japan_Cameras_POIs`?e:e.getObjectByName(`Japan_Cameras_POIs`)??e).traverse(e=>{e.name&&e.name.startsWith(`POI_`)&&n(e,e.name)})},i=e=>{if(e){if(e instanceof Map)e.forEach((e,t)=>{n(e,typeof t==`string`?t:void 0)});else if(Array.isArray(e))for(let t=0;t<e.length;t++)n(e[t]);else if(typeof e==`object`)for(let[t,r]of Object.entries(e))n(r,t)}};if(la(e))r(e);else if(e instanceof Map||Array.isArray(e))i(e);else if(typeof e==`object`){let t=e;la(t.root)&&r(t.root),la(t.group)&&r(t.group),t.nodes&&i(t.nodes),t.poiList&&i(t.poiList),t.pois&&i(t.pois);for(let[t,r]of Object.entries(e))t!==`hydrated`&&t!==`groupName`&&t!==`root`&&t!==`group`&&t!==`pois`&&t!==`poiList`&&t!==`nodes`&&t!==`cameras`&&t!==`cameraList`&&n(r,t)}return t.size},te=e=>{m||(e.pointerType!==`mouse`||e.button===0)&&(y.add(e.pointerId),y.size===1?(b=e.pointerId,x=e.clientX,S=e.clientY,C=0,w=!1,T=!1,E=e.target===n):(T=!0,w=!0,D(null)))},j=e=>{if(m)return;if(y.size>0){if(e.pointerId===b){let t=e.clientX-x,n=e.clientY-S,r=t*t+n*n;r>C&&(C=r),C>f&&(w=!0,D(null))}return}if(e.pointerType===`touch`||e.buttons!==0||w)return;if(e.target!==n||s&&!s()){D(null);return}let t=ca();if(t-_<d)return;_=t;let r=k(e.clientX,e.clientY);D(r,e.clientX,e.clientY)},ne=e=>{if(m||e.pointerType===`mouse`&&e.button!==0||!y.delete(e.pointerId))return;if(e.pointerId!==b){y.size===0&&(T=!1);return}let t=e.clientX-x,r=e.clientY-S,c=Math.max(C,t*t+r*r),l=!T&&E&&e.target===n&&c<p&&(!s||s());if(b=-1,w=!1,E=!1,C=0,y.size===0&&(T=!1),!l)return;let u=k(e.clientX,e.clientY);u===null?a&&(!o||o())&&a():i?.(u)},M=e=>{m||y.delete(e.pointerId)&&(e.pointerId===b&&(b=-1,w=!1,E=!1,C=0),y.size===0&&(T=!1))},re=()=>{m||D(null)},N=()=>{y.clear(),b=-1,w=!1,T=!1,E=!1,C=0,D(null)};return n.addEventListener(`pointerdown`,te,{passive:!0}),n.addEventListener(`pointerleave`,re,{passive:!0}),typeof window<`u`&&(window.addEventListener(`pointermove`,j,{passive:!0}),window.addEventListener(`pointerup`,ne,{passive:!0}),window.addEventListener(`pointercancel`,M,{passive:!0}),window.addEventListener(`blur`,N)),{updatePoiBoxesFromBlender:ee,pickPoiAtClientPoint:k,pickPoiAtNdc:O,getHoveredPoi:()=>h,getPoiBox:e=>aa[oa[e]].box,getHydratedPoiCount:()=>v.size,clearHover:()=>{m||D(null)},dispose:()=>{m||(m=!0,y.clear(),n.removeEventListener(`pointerdown`,te),n.removeEventListener(`pointerleave`,re),typeof window<`u`&&(window.removeEventListener(`pointermove`,j),window.removeEventListener(`pointerup`,ne),window.removeEventListener(`pointercancel`,M),window.removeEventListener(`blur`,N)),g&&(g=!1,n.style.cursor=``),h=null)}}}var ma={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},ha=[`isometric`,`cutaway`,`interior`],ga=2/46,_a=768,va=.05,ya=150,ba=1,xa=16,Sa=18,Ca=20.5,wa=800,Ta=27,Ea=550,Da=17.5,Oa=8e3,ka=2,Aa=4e3,ja=45,Ma=3e3,Na=2500,Pa=32.5,Fa=6;function Ia(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function La(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function Ra(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,e?1.15:1.2)):Math.max(1,Math.min(i,e||a===`high`?1.25:1.1))}function za(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function Ba(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function Va(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function Ha(e,t){let{preloader:n,progressBar:r,statusEl:i}=Ba(),a=La(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function Ua(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=Ba();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),Va(!0)}function Wa(e,t){if(typeof document>`u`)return;let n=t??za(),{preloader:r,fallbackCopy:i}=Ba(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=xe(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}Va(!1)}function Ga(e=!0){if(typeof document>`u`)return;let{preloader:t}=Ba(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),Va(!0)}function Ka(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function qa(e){let{store:t,mobileBreakpointPx:n=_a,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):Ca,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=Ia(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,D=!1,O=Ra(C,void 0,E,w),k=!1,A=1e3/60,ee=!1,te=xa,j=0,ne=0,M=0,re=0,N=0,P=0,ie=(e=Sa)=>{A=1e3/60,ee=!1,te=e,j=0,ne=0,M=0,re=0},ae=()=>!ee||A<=0?60:1e3/A,oe=()=>ee?A:1e3/60,F=()=>{d||(b=Ia(),x&&(x=!1,te=Math.max(te,Fa)))},I=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},L=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!D&&E===`balanced`&&(E=`high`),i=!0),O=Ra(C,void 0,E,w),i&&I(),o&&(o.setPixelRatio(O),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,O)},R=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(D=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),O=Ra(C,void 0,E,w),(i||!t)&&(I(),L()),ie(Sa),N=Aa},se=e=>{R(e,!1,!1)},z=t=>{d||T===t||(T=t,w=t,D=!1,P=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),O=Ra(C,void 0,E,w),I(),L(),e.onQualityModeChange?.(w,C),ie(Sa),N=Aa)},ce=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;F(),t.setQualityMode(n),z(n)},le=e=>{if(!(e>ya||e<ba)){if(te>0)--te;else if(ee?A+=(e-A)*ga:(A=e,ee=!0),N>0)N=Math.max(0,N-e);else if(A>i?(j+=e,M=0):j=Math.max(0,j-e*2),A>Ta?ne+=e:ne=Math.max(0,ne-e*2),E===`high`){if(j>=wa){R(`balanced`,!0,!0);return}}else if(E===`balanced`){if(ne>=Ea||j>=wa){R(`low`,!0,!0);return}!C&&w===`ultra`&&P<ka&&(A<Da?(M+=e,M>=Oa&&(P+=1,R(`high`,!0,!1))):M=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(A>ja){if(re+=e,re>=Ma){s.setBypass(!0),c?.setQuality(!0),ie(Sa),N=Aa;return}}else re=Math.max(0,re-e*2)}P<ka&&(A<Da?(M+=e,M>=Oa&&(P+=1,R(`balanced`,!0,!1))):M=0)}}},B=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},ue=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),de=t=>{if(_=null,!ue())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,te=Math.max(te,Fa))):!x&&t-b>=Na&&(x=!0),x&&v!==null&&t-v<Pa){ue()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(de));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,va);y+=r,x||le(n),l?.(r,y),ue()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(de))},fe=()=>{ue()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(de))},pe=null,me=n=>{n.preventDefault(),m=!0,B();let r=t.getState().lang;Wa(xe(`fallback.webglContextLost`,r),r),e.onContextLost?.()},he=()=>{m=!1,Ga(h),ie(Sa),I(),L(),e.onContextRestored?.(),fe()},ge=e=>{pe!==e&&(pe&&(pe.removeEventListener(`webglcontextlost`,me),pe.removeEventListener(`webglcontextrestored`,he)),pe=e,pe&&(pe.addEventListener(`webglcontextlost`,me,!1),pe.addEventListener(`webglcontextrestored`,he,!1),pe.hasAttribute(`tabindex`)||pe.setAttribute(`tabindex`,`-1`)))};ge(a);let _e=()=>{typeof document<`u`&&(document.hidden?B():(v=null,F(),ie(Sa),fe()))},ve=()=>{B()},V=()=>{v=null,F(),ie(Sa),fe()},ye=()=>{d||k||(k=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{k=!1,L()}):(k=!1,L()))},be=null;typeof ResizeObserver==`function`&&a&&(be=new ResizeObserver(ye),be.observe(a));let H=null,Se=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{H=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==H.matches&&t.setState({reducedMotion:H.matches}),typeof H.addEventListener==`function`?H.addEventListener(`change`,Se):typeof H.addListener==`function`&&H.addListener(Se)}catch{H=null}let U=typeof document<`u`?document.getElementById(`skip-links-nav`):null,W=U?.querySelector(`.skip-links-nav__title`)??null,G=U?.querySelector(`.skip-links-nav__list`)??null,K=null,q=null,Ce=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},we=e=>{if(!U)return;let t=e??!U.classList.contains(`is-open`);U.classList.toggle(`is-open`,t),t&&U.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},J=e=>{e.preventDefault(),U?.classList.remove(`is-open`),Ce()};if(G){let e=G.querySelector(`[data-skip-to-3d]`);e?q=e:typeof document<`u`&&(K=document.createElement(`li`),q=document.createElement(`a`),q.className=`skip-links-nav__link`,q.href=`#cabin-canvas`,q.setAttribute(`data-skip-to-3d`,`true`),q.hidden=m,K.hidden=m,K.appendChild(q),G.insertBefore(K,G.firstChild)),q?.addEventListener(`click`,J)}let Te=e=>{e.key===`Escape`&&(U?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),Ce())},Ee=e=>{if(!U)return;let t=e.relatedTarget;t&&U.contains(t)||U.classList.remove(`is-open`)};U?.addEventListener(`keydown`,Te),U?.addEventListener(`focusout`,Ee);let De=null,Oe=null,ke=null,Ae=null,je=null,Me=null,Ne=null,Pe=null,Fe=null,Y=t.getState(),Ie=!1,X=Y.season,Le=Y.targetSeasonValue,Re=Y.timeOfDay,ze=Y.viewMode,Be=Y.activeAreaId,Ve=Y.openCardAreaId,He=Y.focusedProp,Ue=Y.portalModalProp,We=Y.inspectingProp,Ge=Y.cinemaTourActive,Ke=Y.lang,qe=Y.qualityMode,Je=Y.audioEnabled,Z=Y.frontDoorOpen,Ye=Y.patioDoorOpen,Xe=Y.hearthStage,Ze=Y.mainLightDimmer,Qe=Y.vinylMood,$e=Y.deskLampOn,et=Y.loftBlindsOpen,tt=Y.bedsideLampOn,nt=Y.gardenLightsOn,rt=Y.pillTakenToday,it=Y.workoutSessionLogged,at=Y.atriumPendantOn,ot=Y.espressoBrewing,st=Y.clockSmoothSweep,ct=Y.terraceTubOn,lt=Y.wellnessMirrorMode,Q=Y.stringLightsOn,ut=Y.playerPos[0],dt=Y.playerPos[1],ft=Y.playerPos[2],pt=Y.playerYaw,mt=()=>{let e=t.getState(),n=Ie&&(X!==e.season||Le!==e.targetSeasonValue||Re!==e.timeOfDay||ze!==e.viewMode||Be!==e.activeAreaId||Ve!==e.openCardAreaId||He!==e.focusedProp||Ue!==e.portalModalProp||We!==e.inspectingProp||Ge!==e.cinemaTourActive||Ke!==e.lang||qe!==e.qualityMode||Je!==e.audioEnabled||Z!==e.frontDoorOpen||Ye!==e.patioDoorOpen||Xe!==e.hearthStage||Ze!==e.mainLightDimmer||Qe!==e.vinylMood||$e!==e.deskLampOn||et!==e.loftBlindsOpen||tt!==e.bedsideLampOn||nt!==e.gardenLightsOn||rt!==e.pillTakenToday||it!==e.workoutSessionLogged||at!==e.atriumPendantOn||ot!==e.espressoBrewing||st!==e.clockSmoothSweep||ct!==e.terraceTubOn||lt!==e.wellnessMirrorMode||Q!==e.stringLightsOn||Math.abs(ut-e.playerPos[0])>1e-4||Math.abs(dt-e.playerPos[1])>1e-4||Math.abs(ft-e.playerPos[2])>1e-4||Math.abs(pt-e.playerYaw)>1e-4);if(Ie=!0,X=e.season,Le=e.targetSeasonValue,Re=e.timeOfDay,ze=e.viewMode,Be=e.activeAreaId,Ve=e.openCardAreaId,He=e.focusedProp,Ue=e.portalModalProp,We=e.inspectingProp,Ge=e.cinemaTourActive,Ke=e.lang,qe=e.qualityMode,Je=e.audioEnabled,Z=e.frontDoorOpen,Ye=e.patioDoorOpen,Xe=e.hearthStage,Ze=e.mainLightDimmer,Qe=e.vinylMood,$e=e.deskLampOn,et=e.loftBlindsOpen,tt=e.bedsideLampOn,nt=e.gardenLightsOn,rt=e.pillTakenToday,it=e.workoutSessionLogged,at=e.atriumPendantOn,ot=e.espressoBrewing,st=e.clockSmoothSweep,ct=e.terraceTubOn,lt=e.wellnessMirrorMode,Q=e.stringLightsOn,ut=e.playerPos[0],dt=e.playerPos[1],ft=e.playerPos[2],pt=e.playerYaw,n&&F(),T!==e.qualityMode&&z(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Oe!==e.qualityMode&&(Oe=e.qualityMode,r.dataset.quality=e.qualityMode),ke!==e.season&&(ke=e.season,r.dataset.season=e.season),Ae!==e.timeOfDay&&(Ae=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;je!==i&&(je=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(Me!==o||Ne!==e.lang)&&(Me=o,Ne=e.lang,o.setAttribute(`aria-label`,xe(`hud.canvasAria`,e.lang))),De!==e.lang){if(De=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,U){U.setAttribute(`aria-label`,xe(`skipLinks.ariaLabel`,e.lang)),W&&(W.textContent=xe(`skipLinks.title`,e.lang)),q&&(q.textContent=xe(`skipLinks.skipTo3d`,e.lang));let t=U.querySelector(`a[href="/support/"]`);t&&(t.textContent=xe(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=Ba();t&&t.setAttribute(`aria-label`,xe(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=xe(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(Pe!==e.lang||Fe!==m)){let{fallbackCopy:t}=Ba();t&&(Pe=e.lang,Fe=m,t.textContent=xe(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};mt();let ht=t.subscribe(mt),gt=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(U?.classList.contains(`is-open`)){U.classList.remove(`is-open`),Ce(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&Ce(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):Ce()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||Ka(n.target))return;let o=ma[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=ha[(ha.indexOf(r.viewMode)+1)%ha.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,_e),typeof window<`u`&&(window.addEventListener(`pagehide`,ve),window.addEventListener(`pageshow`,V),window.addEventListener(`resize`,ye,{passive:!0}),window.visualViewport?.addEventListener(`resize`,ye,{passive:!0}),window.addEventListener(`keydown`,gt),window.addEventListener(`pointerdown`,F,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,F,{passive:!0,capture:!0}),window.addEventListener(`wheel`,F,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,F,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,F,{passive:!0,capture:!0}),window.addEventListener(`keydown`,F,{passive:!0,capture:!0}));let _t=e=>{d||(e.canvas!==void 0&&(a=e.canvas,ge(a),be&&a&&(be.disconnect(),be.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),I(),L())},vt=e=>{d||(e&&(l=e),f=!0,p=!1,F(),L(),fe())};return o&&(I(),L()),l&&e.autoStart!==!1&&vt(),{attachRenderTargets:_t,start:vt,stop:()=>{f=!1,p=!1,B()},pause:()=>{p=!0,B()},resume:()=>{d||(p=!1,F(),ie(Sa),fe())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),Ha(e,t)},revealCanvas:()=>{h=!0,F(),Ua(a)},showWebGLFallback:e=>{Wa(e,t.getState().lang)},hideWebGLFallback:()=>{Ga(h)},toggleSkipLinks:we,updateSize:L,getCurrentDpr:()=>O,getAverageFps:ae,getEmaFrameMs:oe,getPerfTier:()=>E,setPerfTier:se,getQualityMode:()=>w,setQualityMode:ce,notifyActivity:F,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,B(),ht(),ge(null),be?.disconnect(),be=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,_e),typeof window<`u`&&(window.removeEventListener(`pagehide`,ve),window.removeEventListener(`pageshow`,V),window.removeEventListener(`resize`,ye),window.visualViewport?.removeEventListener(`resize`,ye),window.removeEventListener(`keydown`,gt),window.removeEventListener(`pointerdown`,F,!0),window.removeEventListener(`pointermove`,F,!0),window.removeEventListener(`wheel`,F,!0),window.removeEventListener(`touchstart`,F,!0),window.removeEventListener(`touchmove`,F,!0),window.removeEventListener(`keydown`,F,!0)),H&&=(typeof H.removeEventListener==`function`?H.removeEventListener(`change`,Se):typeof H.removeListener==`function`&&H.removeListener(Se),null),U?.removeEventListener(`keydown`,Te),U?.removeEventListener(`focusout`,Ee),q?.removeEventListener(`click`,J),K?.remove())}}}var Ja=[],Ya=[0,0,0],Xa=18,Za={living:`panorama`,study:`torii_vending`,loft:`tea_zen`,wellness:`inari_shrine`,deck:`onsen_bamboo`};function Qa(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function $a(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function eo(){if(typeof window>`u`)return!1;try{return new URLSearchParams(window.location.search).get(`nosync`)===`1`}catch{return!1}}function to(e,t){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let n=new L({canvas:e,antialias:t,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!n.capabilities.isWebGL2)throw n.dispose(),Error(`WebGL2 context could not be created`);return n.outputColorSpace=d,n.toneMapping=0,n.shadowMap.enabled=!0,n.shadowMap.type=1,n}var no=!1;async function ro(){if(typeof document>`u`||typeof window>`u`)return null;if(no)return window.__cabinApp??null;no=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return Wa(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=de(),n=eo()?()=>{}:nr(t),r=null,i=null,o=null,s=null,c=null,l=null,d=null,m=!1,h=null,g=null,_=null,v=!1,y=null,b=null,x=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),S=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),C=NaN,w=0,T=0,E=0,D=0,O=0,k=1,A=!1,ee=e=>{},te=()=>{let e=_;if(_=null,e&&e.state!==`closed`)try{e.close().catch(()=>{})}catch{}},j=()=>m?(te(),Promise.resolve(null)):h?(te(),Promise.resolve(h)):(g||=Jt(()=>import(`./kyotoSoundscape-CoDtFbTA.js`).then(e=>{if(m)return te(),null;let n=_;_=null;let r=e.createKyotoSoundscape,i;try{i=r(n)}catch(e){if(n&&n.state!==`closed`)try{n.close().catch(()=>{})}catch{}throw e}h=i,v=!0;let a=typeof document<`u`&&document.hidden;y=a,i.setPaused(a);let o=t.getState();return i.update(o.timePhase,o.seasonValue,o.hearthStage,o.reducedMotion),i}),[]).catch(()=>(te(),g=null,null)),g),ne=e=>{if(!m){if(e)h&&b!==!0?(b=!0,h.setMuted(!0)):!h&&!g&&te();else if(h){te();let e=t.getState(),n=typeof document<`u`&&document.hidden;y!==n&&(y=n,h.setPaused(n)),h.update(e.timePhase,e.seasonValue,e.hearthStage,e.reducedMotion),b!==!1&&(b=!1,h.setMuted(!1))}else j().then(e=>{if(!e||m)return;let n=t.getState(),r=typeof document<`u`&&document.hidden;y=r,e.setPaused(r),e.update(n.timePhase,n.seasonValue,n.hearthStage,n.reducedMotion),b=n.audioMuted,e.setMuted(n.audioMuted)})}},M=e=>{m||!h||t.getState().audioMuted||h.playSfx(e)},re=e=>{l?.notifyActivity();let n=t.getState().audioMuted,r=e===void 0?!n:!!e;if(!r&&!h&&!_&&typeof window<`u`){let e=window.AudioContext??window.webkitAudioContext;if(typeof e==`function`)try{_=new e,_.resume().catch(()=>{})}catch{_=null}}r===n?ne(r):t.setAudioMuted(r)},N=e=>{l?.notifyActivity(),t.setTimePhase(e)},P=e=>{switch(l?.notifyActivity(),e){case`torii`:d?.triggerToriiLanternWave(),M(`lantern`);break;case`vending`:d?.selectVendingDrink(t.getState().vendingDrinkIndex),M(`vending`);break;case`tea_pavilion`:d?.triggerFurinChime(),M(`furin`);break;case`shishi_koi`:d?.triggerShishiClack(),M(`shishi`);break;case`inari_shrine`:d?.triggerSuzuBell(),M(`suzu`);break;case`onsen`:d?.triggerOnsenSurge(),M(`shishi`);break;case`nordic_cabin`:M(`lantern`)}},ie=e=>{l?.notifyActivity(),r&&r.focusPoi(e),t.getState().activePoiId!==e&&t.setActivePoi(e),P(e)},ae=()=>{l?.notifyActivity(),r&&r.clearPoiFocus(),t.getState().activePoiId!==null&&t.setActivePoi(null),i?.clearHover()},oe=(e,n)=>{s&&s.setQualityMode(t.getState().qualityMode,n)},F=()=>{l?.notifyActivity();let e=!t.getState().autoFly;r?r.setAutoFly(e):t.setAutoFly(e)},I=e=>{l?.notifyActivity(),i?.clearHover(),r?r.flyToChapter(e):t.setActiveChapter(e),t.getState().activePoiId!==null&&t.setActivePoi(null)},L=()=>{l?.notifyActivity(),t.getState().activePoiId===null?t.getState().uiHidden&&t.setUiHidden(!1):ae()},R=t.getState(),se=R.timePhase,z=R.activePoiId,le=R.roofCutaway,B=R.vendingDrinkIndex,ue=R.activeOmikujiIndex,fe=R.audioMuted,pe=R.autoFly,he=R.activeChapter,_e=R.uiHidden,ve=t.subscribe(e=>{if(m)return;let t=Math.abs(e.timePhase-se)>1e-5||e.activePoiId!==z||e.roofCutaway!==le||e.vendingDrinkIndex!==B||e.activeOmikujiIndex!==ue||e.audioMuted!==fe||e.autoFly!==pe||e.activeChapter!==he||e.uiHidden!==_e,n=e.audioMuted!==fe;se=e.timePhase,z=e.activePoiId,le=e.roofCutaway,B=e.vendingDrinkIndex,ue=e.activeOmikujiIndex,fe=e.audioMuted,pe=e.autoFly,he=e.activeChapter,_e=e.uiHidden,t&&l?.notifyActivity(),n&&ne(e.audioMuted)}),V=qa({store:t,canvas:e,autoStart:!1,onFocusArea:e=>{I(Za[e])},onSetViewMode:()=>{},onToggleAudio:()=>{re()},onEscapeInspect:L,onToggleCinemaTour:F,onPerfTierChange:oe,onQualityModeChange:e=>{ee(e)},shouldStayAwake:()=>{let e=t.getState(),n=!!r?.isActivelyMoving(),i=!!r?.isTransitioning(),a=ce(e.timePhase).dayFactor,o=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-a)>.005;return!!(n||i||A||o)},onContextRestored:()=>{ee(V.getQualityMode())}});l=V;let Se;try{Se=to(e,t.getState().qualityMode===`eco`)}catch{return ve(),n(),V.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),V.showWebGLFallback(xe(`fallback.webglUnavailable`,t.getState().lang)),null}x=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),S=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),Se.setPixelRatio(V.getCurrentDpr()),Se.setSize(x,S,!1);let U=new a,W=new f(38,x/S,.1,180),G=t.getState().qualityMode,K=V.isMobileViewport();V.setPreloaderProgress(.12,xe(`preloader.loadingModel`,t.getState().lang));let q,Ce=qe(`/home/`,e=>{V.setPreloaderProgress(.12+Qa(e)*.68)},{isMobile:K,qualityMode:G}),we=ye(`/home/`,{isMobile:K,qualityMode:G}).catch(()=>null),J=()=>{we.then(e=>{e&&e!==d&&e.dispose()})};try{q=await Ce}catch{return m=!0,ve(),te(),J(),n(),V.dispose(),Se.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),V.showWebGLFallback(xe(`fallback.webglUnavailable`,t.getState().lang)),null}V.setPreloaderProgress(.84,xe(`preloader.compilingShaders`,t.getState().lang));let Te=null,Ee=null,De=null,Oe=()=>{document.body?.classList.add(`is-dragging`),V.notifyActivity()},ke=()=>{document.body?.classList.remove(`is-dragging`)};try{q.groups.Roof_Detachable.visible=!t.getState().roofCutaway,q.syncBlindSlats(),U.add(q.root),o=Vt(U,Se,q,{isMobile:K,qualityMode:G,singlePass:G===`eco`}),s=ge(q.root,q.lightmapTexture,{isMobile:K,perfTier:V.getPerfTier(),qualityMode:G}),Te=qn({terraceTubWater:q.propAnimNodes.terraceTubWater}),U.add(Te.group),c=cn(Se,U,W,{isMobile:K,initialTier:V.getPerfTier(),singlePass:G===`eco`}),oe(V.getPerfTier(),K),V.attachRenderTargets({canvas:e,renderer:Se,postPipeline:c,lightingRig:o,onResize:(e,t)=>{x=Math.max(1,e),S=Math.max(1,t),r?r.resize(x,S):(W.aspect=x/S,W.updateProjectionMatrix())}}),r=Ji({camera:W,domElement:e,store:t,onUserInteraction:()=>{V.notifyActivity()},isIdle:()=>V.isIdleThrottled()}),r.resize(x,S),r.controls.addEventListener(`start`,Oe),r.controls.addEventListener(`end`,ke),i=pa({camera:W,domElement:e,onHoverPoi:e=>{t.setHoveredPoi(e)},onSelectPoi:e=>{ie(e)},onDismissPoi:()=>{ae()},isCardOpen:()=>t.getState().activePoiId!==null,isEnabled:()=>!t.getState().uiHidden}),De=H({store:t,onClose:()=>{ae()},onTriggerPoiAction:e=>{P(e)},onToggleRoofCutaway:()=>{V.notifyActivity(),t.toggleRoofCutaway(),M(`cutaway`)},onCycleHearth:()=>{V.notifyActivity(),t.cycleHearthStage(),M(`lantern`)},onSelectDrink:e=>{V.notifyActivity();let n=me.length,r=n>0?(Math.trunc(e)%n+n)%n:0;t.getState().vendingDrinkIndex!==r&&t.setState({vendingDrinkIndex:r}),d?.selectVendingDrink(r),M(`vending`)},onDrawOmikuji:()=>{V.notifyActivity(),t.drawOmikuji(),d?.triggerSuzuBell(),M(`omikuji`)}});let n=document.getElementById(`diorama-card`);if(n){n.setAttribute(`data-poi-card`,``),n.querySelector(`[data-poi-close]`)?.setAttribute(`data-action`,`close-poi`),n.querySelector(`[data-poi-roof-toggle]`)?.setAttribute(`data-action`,`toggle-cutaway`),n.querySelector(`[data-poi-hearth-toggle]`)?.setAttribute(`data-action`,`cycle-hearth`);let e=n.querySelector(`[data-poi-action]`);e&&(e.setAttribute(`data-poi-primary-action`,``),e.setAttribute(`data-action`,`poi-primary`))}Ee=be(t,{onToggleAutoFly:F,onSelectChapter:I,onSelectSeason:e=>{V.notifyActivity(),t.setSeason(e)},onSetTimePhase:N,onToggleTimeOfDay:()=>{V.notifyActivity(),t.toggleTimeOfDay()},onToggleAudio:()=>{re()},onToggleQualityMode:()=>{V.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;V.setQualityMode(e)},onToggleLang:()=>{V.notifyActivity();let e=t.getState().lang===`zh`?`en`:`zh`;t.setState({lang:e})},onToggleUiHidden:e=>{V.notifyActivity(),e&&(i?.clearHover(),t.setHoveredPoi(null)),t.setUiHidden(e)}})}catch{return m=!0,ve(),te(),J(),n(),i?.dispose(),De?.dispose(),Ee?.dispose(),r&&(r.controls.removeEventListener(`start`,Oe),r.controls.removeEventListener(`end`,ke),r.dispose()),Te?.dispose(),s?.dispose(),o?.dispose(),c?.dispose(),q.dispose(),V.dispose(),Se.dispose(),document.body?.classList.remove(`is-dragging`),e.setAttribute(`data-cabin-boot`,`fallback`),V.showWebGLFallback(xe(`fallback.webglUnavailable`,t.getState().lang)),null}let Ae=o,je=s,Me=Te,Ne=c,Pe=r,Fe=i,Y=De,Ie=Ee,X=t.getState(),Le=X.qualityMode===`eco`,Re=K||Le||V.getPerfTier()!==`high`,ze=!1,Be=1,Ve=1,He=+!!X.stringLightsOn,Ue=X.loftBlindsOpen,We=0,Ge=!1,Ke=0,Je=[W.position.x,W.position.y,W.position.z],Z={time:0,seasonValue:X.seasonValue,dayFactor:X.dayFactor,timePhase:X.timePhase,fireplaceOn:X.fireplaceOn,hearthIntensity:X.hearthIntensity,mainLightDimmer:X.mainLightDimmer,deskLampOn:X.deskLampOn,bedsideLampOn:X.bedsideLampOn,gardenLightsOn:X.gardenLightsOn,blindsOpen:X.loftBlindsOpen,cutawayFactor:0,roofCutaway:X.roofCutaway,isMobile:Re,qualityMode:X.qualityMode,singlePass:Le,hearthStage:X.hearthStage,atriumPendantOn:X.atriumPendantOn,espressoBrewing:!1,espressoCupReady:!1,terraceTubOn:X.terraceTubOn,wellnessMirrorMode:X.wellnessMirrorMode,stringLightsOn:X.stringLightsOn,vinylPlaying:!1,pillTakenToday:!1,weatherCode:X.weather.weatherCode,viewMode:X.roofCutaway?`cutaway`:`isometric`,cameraDistance:32,frontDoorOpen:!1,patioDoorOpen:!1,reducedMotion:X.reducedMotion},Ye={time:0,seasonValue:X.seasonValue,dayFactor:X.dayFactor,timePhase:X.timePhase,interiorWarmth:Be,fireplaceGlow:0,gardenGlow:Ve,blindsOpen:Ue,windStrength:X.reducedMotion?.18:1,rainIntensity:We,cutawayFactor:0,roofCutaway:X.roofCutaway,stringLightsGlow:He,qualityMode:X.qualityMode,singleLightBoost:Le?.24:0},Xe={time:0,dt:0,seasonValue:X.seasonValue,dayFactor:X.dayFactor,fireplaceOn:X.fireplaceOn,hearthIntensity:X.hearthIntensity,chimneySmokeIntensity:X.chimneySmokeIntensity,reducedMotion:X.reducedMotion,hearthStage:X.hearthStage,terraceTubOn:X.terraceTubOn,espressoBrewing:!1,espressoSteamLevel:0,cutawayFactor:+!!X.roofCutaway,isInterior:!1,isMobile:Re,cameraDistance:32},Ze={time:0,dt:0,seasonValue:X.seasonValue,dayFactor:X.dayFactor,timePhase:X.timePhase,lanternsLit:!0,onsenSteaming:!0,matsuriFestival:!1,collectedCranes:Ja,playerPos:Ya,viewMode:`isometric`,isMobile:Re,singlePass:Le,reducedMotion:X.reducedMotion,skyMistColor:null,cameraPos:Je,activeDrinkIndex:X.vendingDrinkIndex,vendingDrinkIndex:X.vendingDrinkIndex,isIdle:!1};ee=e=>{if(m)return;let t=V.isMobileViewport(),n=e===`eco`,r=V.getPerfTier();Ne.setSinglePass(n),n||(Ne.setBypass(!1),Ne.setPerfTier(r,t),Ne.resize(x,S)),Ae.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}),je.setQualityMode(e,t);let i=t||n||r!==`high`;Z.isMobile=i,Z.qualityMode=e,Z.singlePass=n,Ye.qualityMode=e,Xe.isMobile=i,Ze.isMobile=i,Ze.singlePass=n};let Qe=(e,n,r,i,a)=>{let o=t.getState(),s=V.isMobileViewport(),c=o.qualityMode===`eco`,l=s||c||V.getPerfTier()!==`high`,d=U.fog;Je[0]=W.position.x,Je[1]=W.position.y,Je[2]=W.position.z,Ze.time=r,Ze.dt=n,Ze.seasonValue=o.seasonValue,Ze.dayFactor=o.dayFactor,Ze.timePhase=o.timePhase,Ze.lanternsLit=!0,Ze.onsenSteaming=!0,Ze.matsuriFestival=!1,Ze.collectedCranes=Ja,Ze.playerPos=Ya,Ze.viewMode=i<Xa||o.activePoiId!==null?`cutaway`:`isometric`,Ze.isMobile=l,Ze.singlePass=c,Ze.reducedMotion=o.reducedMotion,Ze.skyMistColor=d instanceof u||d instanceof p?d.color:null,Ze.cameraPos=Je,Ze.activeDrinkIndex=o.vendingDrinkIndex,Ze.vendingDrinkIndex=o.vendingDrinkIndex,Ze.isIdle=a,e.update(Ze)},$e=(e,n,r,i,a)=>{let o=t.getState(),s=V.isMobileViewport(),c=o.qualityMode,l=c===`eco`,u=s||l||V.getPerfTier()!==`high`,f=$a(o.seasonValue),p=!!o.roofCutaway,m=Qa(o.mainLightDimmer*.72+(o.atriumPendantOn?.16:0)+(o.deskLampOn?.1:0)+(o.bedsideLampOn?.12:0)+(o.wellnessMirrorMode>0?.05:0)),h=Qa((o.gardenLightsOn?.78:0)+(o.stringLightsOn?.22:0)),g=+!!o.stringLightsOn,_=Qa(o.loftBlindsOpen),v=f*.45;if(o.weather.weatherCode>=51&&(v=Math.max(v,.85)),v=Qa(v),!ze)ze=!0,Be=m,Ve=h,He=g,Ue=_,We=v;else if(e>0){let t=o.reducedMotion?40:10,n=1-Math.exp(-t*e),r=o.reducedMotion?40:4.5,i=1-Math.exp(-r*e);Be+=(m-Be)*n,Ve+=(h-Ve)*n,He+=(g-He)*n,Ue+=(_-Ue)*n,We+=(v-We)*i}let y=o.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),b=Qa(o.hearthIntensity)*y;Z.time=n,Z.seasonValue=o.seasonValue,Z.dayFactor=o.dayFactor,Z.timePhase=o.timePhase,Z.fireplaceOn=o.fireplaceOn,Z.hearthIntensity=o.hearthIntensity,Z.mainLightDimmer=o.mainLightDimmer,Z.deskLampOn=o.deskLampOn,Z.bedsideLampOn=o.bedsideLampOn,Z.gardenLightsOn=o.gardenLightsOn,Z.blindsOpen=o.loftBlindsOpen,Z.cutawayFactor=0,Z.roofCutaway=p,Z.isMobile=u,Z.qualityMode=c,Z.singlePass=l,Z.hearthStage=o.hearthStage,Z.atriumPendantOn=o.atriumPendantOn,Z.terraceTubOn=o.terraceTubOn,Z.wellnessMirrorMode=o.wellnessMirrorMode,Z.stringLightsOn=o.stringLightsOn,Z.weatherCode=o.weather.weatherCode,Z.viewMode=p?`cutaway`:`isometric`,Z.cameraDistance=r,Z.reducedMotion=o.reducedMotion,Ae.update(Z);let x=Ae.getActivePointLightCount();Ye.time=n,Ye.seasonValue=o.seasonValue,Ye.dayFactor=o.dayFactor,Ye.timePhase=o.timePhase,Ye.interiorWarmth=Be,Ye.fireplaceGlow=b,Ye.gardenGlow=Ve,Ye.blindsOpen=Ue,Ye.windStrength=o.reducedMotion?.18:1,Ye.rainIntensity=We,Ye.cutawayFactor=0,Ye.roofCutaway=p,Ye.stringLightsGlow=He,Ye.qualityMode=c,Ye.singleLightBoost=l||x<=1?.24:0,je.update(Ye),Xe.time=n,Xe.dt=e,Xe.seasonValue=o.seasonValue,Xe.dayFactor=o.dayFactor,Xe.fireplaceOn=o.fireplaceOn,Xe.hearthIntensity=o.hearthIntensity,Xe.chimneySmokeIntensity=o.chimneySmokeIntensity,Xe.reducedMotion=o.reducedMotion,Xe.hearthStage=o.hearthStage,Xe.terraceTubOn=o.terraceTubOn,Xe.cutawayFactor=+!!p,Xe.isInterior=!1,Xe.isMobile=u,Xe.cameraDistance=r,Me.update(Xe),d&&Qe(d,e,n,i,a)},et=(n,r)=>{Ke=r;let i=V.isIdleThrottled();Pe.setIdle(i),t.stepSimulation(n),Pe.update(n,r);let a=!Number.isNaN(C)&&(Math.abs(W.position.x-C)>1e-4||Math.abs(W.position.y-w)>1e-4||Math.abs(W.position.z-T)>1e-4||Math.abs(W.quaternion.x-E)>1e-4||Math.abs(W.quaternion.y-D)>1e-4||Math.abs(W.quaternion.z-O)>1e-4||Math.abs(W.quaternion.w-k)>1e-4);C=W.position.x,w=W.position.y,T=W.position.z,E=W.quaternion.x,D=W.quaternion.y,O=W.quaternion.z,k=W.quaternion.w,A=a;let o=Math.hypot(W.position.x,W.position.y,W.position.z),s=Pe.getCameraDistance(),c=t.getState();q.updateLod(c.roofCutaway?`cutaway`:`isometric`,o,null);let l=q.propAnimNodes.weatherAnemometer;if(l&&!c.reducedMotion&&(l.rotation.y+=n*1.4),$e(n,r,o,s,i),h){let e=typeof document<`u`&&document.hidden;y!==e&&(y=e,h.setPaused(e)),b!==c.audioMuted&&(b=c.audioMuted,h.setMuted(c.audioMuted)),h.update(c.timePhase,c.seasonValue,c.hearthStage,c.reducedMotion)}W.updateMatrixWorld(!0),Ne.render(n),Ie.update(),Y.update(),Ge||(Ge=!0,V.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),V.revealCanvas())},tt=()=>{m||(m=!0,no=!1,document.body?.classList.remove(`is-dragging`),ve(),te(),h&&=(h.dispose(),null),g=null,v=!1,y=null,b=null,V.dispose(),n(),Fe.dispose(),Y.dispose(),Ie.dispose(),Pe.controls.removeEventListener(`start`,Oe),Pe.controls.removeEventListener(`end`,ke),Pe.dispose(),Me.dispose(),je.dispose(),Ae.dispose(),Ne.dispose(),d&&=(U.remove(d.root),d.dispose(),null),q.dispose(),Se.dispose(),window.__cabinApp?.dispose===tt&&delete window.__cabinApp,window.__CABIN_DEBUG__?.app.dispose===tt&&delete window.__CABIN_DEBUG__)};V.setPreloaderProgress(.88,xe(`preloader.compilingShaders`,t.getState().lang)),Pe.update(0,0);let nt=Math.hypot(W.position.x,W.position.y,W.position.z),rt=Pe.getCameraDistance();q.updateLod(t.getState().roofCutaway?`cutaway`:`isometric`,nt,null),$e(0,0,nt,rt,!1),W.updateMatrixWorld(!0);let it=Ne.ensureReady();if(typeof Se.compileAsync==`function`)try{await Promise.all([Se.compileAsync(U,W),it])}catch{Se.compile(U,W),await it}else Se.compile(U,W),await it;if(m)return J(),null;let at=(async()=>{let e=await we;if(!e)return null;if(m)return e.dispose(),null;if(Qe(e,0,Ke,Pe.getCameraDistance(),V.isIdleThrottled()),e.root.updateMatrixWorld(!0),typeof Se.compileAsync==`function`)try{await Se.compileAsync(e.root,W,U)}catch{if(!m)try{Se.compile(e.root,W,U)}catch{}}else try{Se.compile(e.root,W,U)}catch{}return m?(e.dispose(),null):(d=e,U.add(d.root),Pe.hydrateBlenderCameraAnchors(d.blenderAnchors),Fe.updatePoiBoxesFromBlender(d.blenderAnchors),Qe(d,0,Ke,Pe.getCameraDistance(),V.isIdleThrottled()),Ae.requestShadowUpdate?.(),V.notifyActivity(),typeof requestAnimationFrame!=`function`||typeof document<`u`&&document.hidden||await new Promise(e=>{requestAnimationFrame(()=>e())}),m?null:d)})(),ot={store:t,navigation:Pe,dioramaInspect:Fe,lightingRig:Ae,postPipeline:Ne,seasonMaterials:je,particles:Me,hud:Ie,dioramaCard:Y,scene:U,camera:W,renderer:Se,lifecycle:V,cabin:q,loadedCabin:q,get japanWorld(){return d},whenJapanReady:at,focusPoi:ie,clearPoiFocus:ae,triggerPoiReaction:P,setTimePhase:N,toggleAudio:re,isAudioLoaded:()=>v,isAudioMuted:()=>t.getState().audioMuted,getPerfTier:()=>V.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{V.notifyActivity(),V.setQualityMode(e)},getAssetVariant:()=>q.assetVariant,getActivePointLightCount:()=>Ae.getActivePointLightCount(),isIdleThrottled:()=>V.isIdleThrottled(),getTargetFps:()=>V.getTargetFps(),dispose:tt},st={get blenderAnchors(){return d?.blenderAnchors??null},get hasFurinPivot(){return!!d?.hasFurinPivot},get hasUkibunePivot(){return!!d?.hasUkibunePivot},get hasLiveVendingDisplay(){return!!d?.hasLiveVendingDisplay},get activePoiId(){return t.getState().activePoiId},get timePhase(){return t.getState().timePhase},get roofCutaway(){return t.getState().roofCutaway},get audioLoaded(){return v},get audioMuted(){return t.getState().audioMuted},get hydratedChapterCount(){return Pe.getHydratedChapterCount()},get hydratedPoiCount(){return Fe.getHydratedPoiCount()},dioramaInspect:Fe,dioramaCard:Y,app:ot,focusPoi:ie,clearPoiFocus:ae,triggerPoiReaction:P,setTimePhase:N,toggleAudio:re};return window.__cabinApp=ot,window.__CABIN_DEBUG__=st,V.start(et),Ne.render(0),Ie.update(),Y.update(),Ge||(Ge=!0,V.setPreloaderProgress(1,xe(`preloader.ready`,t.getState().lang)),e.setAttribute(`data-cabin-boot`,`ready`),V.revealCanvas()),ot}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{ro()},{once:!0}):ro());