const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-Ch17WAZj.js","assets/vendor-postprocessing-DOZoOU-p.js","assets/vendor-three-core-C4tErbmX.js"])))=>i.map(i=>d[i]);
import{An as e,At as t,D as n,Et as r,H as i,Hn as a,I as o,L as s,Ln as c,Mn as l,Nn as u,Ot as d,R as f,V as p,Vn as m,_t as h,c as g,d as _,dt as v,et as y,f as b,ft as x,g as S,kt as C,l as w,lt as T,m as E,nr as D,o as O,p as k,pt as A,rr as j,tr as M,tt as N,vt as P,wt as ee,z as F}from"./vendor-three-core-C4tErbmX.js";import{a as I,i as L,n as te,o as R,r as ne,t as z}from"./vendor-three-walAvedp.js";import{a as B,i as V,n as H,r as re,t as ie}from"./cabin-shaders-C60xPQMR.js";import{t as ae}from"./japan-world-Caoz9p4u.js";import{i as U,n as W,r as G,t as oe}from"./cabin-ui-e_QxQIyl.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var se=[`Cabin_Static`,`Roof_Detachable`,`Lights_Emissive`,`Window_Glass`,`Foliage_Crowns`,`Tree_Trunks`,`Snow_Overlay`,`Col_Walkable`],K=V.props.map(e=>e.nodeName),q=[`hearth`,`flames`,`soffit`,`stepLed`,`cove`,`bollard`,`deskLamp`,`bedsideLamp`,`pcScreen`,`pillLed`,`weatherRing`,`vinylLed`,`dimmerHalo`,`floorLamp`,`deckLantern`,`atriumPendant`,`espressoLed`,`tubLed`,`wellnessHalo`,`stringBulbs`,`mantelCandles`,`sconces`];function ce(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function J(e){return Array.isArray(e)?e:[e]}function Y(e,t){return J(e.material).some(e=>t(e.name||``))}function le(e){let t=e.name||``,n=e.parent?.name||``;return t===`Espresso_Glass_Carafe`||n===`Espresso_Glass_Carafe`||t===`Deck_Lantern_Glass`||n===`Deck_Lantern_Glass`||Y(e,e=>e===`Mat_Int_Glass_Carafe`)}function ue(e){return e.name===`Glass_Stair_Balustrade`||e.parent?.name===`Glass_Stair_Balustrade`}function X(e,t){return t||le(e)||ue(e)?!0:Y(e,e=>e===`Mat_Glass_Arch`||e.startsWith(`Mat_Glass_`))}function de(e){let t=e.name||``,n=e.parent?.name||``;return t===`Wellness_Mirror_Frame_Mirror`||n===`Wellness_Mirror_Frame_Mirror`||Y(e,e=>e===`Mat_Mirror_Reflective`||e.startsWith(`Mat_Mirror_Reflective__`))}function fe(e){return e.name===`Terrace_Tub_Water`||e.parent?.name===`Terrace_Tub_Water`||Y(e,e=>e===`Mat_Terrace_Tub_Water`)}function pe(e){let t=e.name||``;return t===`Mat_Glass_Arch`||t.startsWith(`Mat_Glass_`)||t===`Mat_Int_Glass_Carafe`||t===`Mat_Mirror_Reflective`||t.startsWith(`Mat_Mirror_Reflective__`)||t===`Mat_Terrace_Tub_Water`}function me(e,t,n){if(!(e instanceof h)||pe(e))return e;let r=t.get(e.uuid);if(r)return r;let i=new P({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(i.userData,e.userData),t.set(e.uuid,i),n.add(e),i}var Z=[`Prop_Espresso_Bar`,`Prop_Vinyl_Player`,`Prop_Wall_Clock`,`Prop_Dumbbells`,`Prop_Pill_Box`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Wellness_Mirror`,`Emissive_Dimmer_Halo`],he=11.2,ge=10.4;function _e(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof x?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function ve(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof x)return r;let i=null;return r.traverse(e=>{!i&&e instanceof x&&(i=e)}),i}function ye(e){let t=e.name||``,n=e.parent?.name||``,r=`${n} ${t}`,i=J(e.material).map(e=>e.name||``),a=e=>i.some(t=>t===e||t.startsWith(e));return a(`Mat_Emissive_Flames`)?`flames`:a(`Mat_Emissive_Hearth`)?`hearth`:r.includes(`Emissive_Atrium_Pendant`)?`atriumPendant`:r.includes(`Emissive_Espresso_LED`)?`espressoLed`:r.includes(`Emissive_Tub_LED`)?`tubLed`:r.includes(`Emissive_Wellness_Halo`)?`wellnessHalo`:r.includes(`Emissive_String_Bulb`)?`stringBulbs`:r.includes(`Emissive_Mantel_Candles`)?`mantelCandles`:r.includes(`Emissive_Sconce_`)?`sconces`:r.includes(`Emissive_Soffit`)?`soffit`:r.includes(`Emissive_Step_LED`)?`stepLed`:r.includes(`Emissive_Ceiling_Cove`)||r.includes(`Emissive_Loft_Ceiling_Cove`)||r.includes(`Emissive_Stair_LED`)?`cove`:r.includes(`Emissive_Bollard`)?`bollard`:r.includes(`Emissive_Desk_Lamp`)?`deskLamp`:r.includes(`Emissive_Floor_Lamp`)?`floorLamp`:r.includes(`Emissive_Bedside_Globe`)?`bedsideLamp`:r.includes(`Emissive_PC_Screen`)?`pcScreen`:r.includes(`Emissive_Pill_LED`)?`pillLed`:r.includes(`Emissive_Weather_Ring`)?`weatherRing`:r.includes(`Emissive_Vinyl_LED`)?`vinylLed`:r.includes(`Emissive_Dimmer_Halo`)?`dimmerHalo`:r.includes(`Emissive_Deck_Lantern`)?`deckLantern`:a(`Mat_Emissive_Atrium_Pendant`)?`atriumPendant`:a(`Mat_Emissive_Espresso_LED`)?`espressoLed`:a(`Mat_Emissive_Tub_LED`)?`tubLed`:a(`Mat_Emissive_Wellness_Halo`)?`wellnessHalo`:a(`Mat_Emissive_String_Bulb`)||a(`Mat_Emissive_String_Lights`)?`stringBulbs`:a(`Mat_Emissive_Mantel_Candles`)?`mantelCandles`:a(`Mat_Emissive_Sconce`)?`sconces`:a(`Mat_Emissive_Soffit`)?`soffit`:a(`Mat_Emissive_Step_LED`)?`stepLed`:a(`Mat_Emissive_Ceiling_Cove`)||a(`Mat_Emissive_Stair_Cove`)?`cove`:a(`Mat_Emissive_Bollard`)?`bollard`:a(`Mat_Emissive_Bedside_Globe`)?`bedsideLamp`:a(`Mat_Emissive_PC_Screen`)?`pcScreen`:a(`Mat_Emissive_Amber_LED`)?`vinylLed`:a(`Mat_Emissive_Dimmer`)?`dimmerHalo`:a(`Mat_Emissive_Deck_Candle`)?`deckLantern`:a(`Mat_Emissive_Warm_Lamp`)?`floorLamp`:a(`Mat_Emissive_Cyan_LED`)?`weatherRing`:t.startsWith(`Emissive_`)||n.startsWith(`Emissive_`)||i.some(e=>e.startsWith(`Mat_Emissive_`))?`cove`:null}function be(e,t,n){let r=e=>{let r=`${t}::${e.uuid}`,i=n.get(r);if(i)return i;let a=e.clone();return a.name=`${e.name||`Emissive`}__${t}`,n.set(r,a),a};e.material=Array.isArray(e.material)?e.material.map(r):r(e.material)}function xe(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof m&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Se=new Set([`Prop_Espresso_Bar`,`Prop_Fireplace`,`Prop_Vinyl_Player`,`Prop_Study_PC`,`Prop_Desk_Lamp`,`Prop_Bedside_Lamp`,`Prop_Pill_Box`,`Prop_Dumbbells`,`Prop_Wall_Clock`,`Prop_Wellness_Mirror`,`Prop_Main_Dimmer`,`Dimmer_Backplate`,`Prop_Atrium_Pendant`,`Prop_Weather_Anemometer`,`Deck_Table_Lantern`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`]),Ce=[`Living_`,`Study_`,`Loft_`,`Wellness_`,`Yard_Boulder_Pebbles`,`Yard_Crevice_Moss`,`Yard_Drainage_Basins`],we=new Set([`Prop_Loft_Blinds`,`Prop_Front_Door`,`Prop_Patio_Door`,`Chimney_Flue_Stack`,`Prop_String_Lights`,`Prop_Garden_Lights`]),Te=[`Deck_Lounge_Chair_`,`Terrace_Lounge_Chair`,`Deck_Round_Stone_Table`,`Cabin_Firewood_Shed`,`Cabin_Brise_Soleil`],Ee=new Set([`Mat_Int_Linen_Ivory`,`Mat_Int_Ceramic_Dark`,`Mat_Int_Amber_Apothecary`,`Mat_Int_Steel_Blackened`,`Mat_Int_Matcha_Tea`]),De=new Set([`Mat_Int_Teak_Outdoor`,`Mat_Int_Linen_Oatmeal`,`Mat_Int_Honed_Travertine`,`Mat_Int_Stone_Basalt`,`Mat_Int_Hinoki_Cedar`,`Mat_Int_Hinoki_Cedar_Wet`,`Mat_Int_Bronze_Blackened`]),Oe=new Set([`Mat_Yard_Gravel`,`Mat_Yard_Moss`,`Mat_Basalt_Flagstone`,`Mat_Basalt_Flagstone_Warm`,`Mat_Basalt_Flagstone_Deep`,`Mat_Garden_Edging`,`Mat_Obsidian_Plinth`]),ke=new Set([`Mat_Soil_Dark`,`Mat_Planter_Soil`,`Mat_Int_Soil_Dark`]),Ae=new Set([`Mat_Int_Brass_Brushed`,`Mat_Int_Linen_Ivory`,`Mat_Int_Beeswax_Candle`,`Mat_Int_Matcha_Tea`,`Mat_Int_Towel_Charcoal`,`Mat_Int_Espresso_Crema`,`Mat_Int_Porcelain_White`,`Mat_Brushed_Brass`]),je=new Set([`Mat_ShouSugiBan`,`Mat_Anodized_Dark`,`Mat_Cedar_Interior`,`Mat_Deck_Timber`,`Mat_Walnut_Treads`,`Mat_Brushed_Steel`,`Mat_Zinc_Roof`,`Mat_Birch_Bark`,`Mat_Basalt_Stone`,`Mat_Basalt_Charcoal`,`Mat_Oak_Floor`,`Mat_Yard_Rock`,`Mat_Lead_Flashing`]);function Me(e,t){let n=e.geometry;return!n||(n.boundingBox||n.computeBoundingBox(),!n.boundingBox||n.boundingBox.isEmpty())?null:(t.copy(n.boundingBox).applyMatrix4(e.matrixWorld),t)}function Q(e){return e.min.x>=-4.28&&e.max.x<=4.28&&e.min.z>=-3.1&&e.max.z<=2.04&&e.max.y<=4.65}function Ne(e,t,n,r,i){if(!r)return!1;if(t===`Roof_Detachable`||t===`Tree_Trunks`)return!0;let a=J(e.material).map(e=>e.name||``);if(t===`Foliage_Crowns`)return!(a.length>0&&a.every(e=>e===`Mat_Foliage_Blooms`));if(t!==`Cabin_Static`)return r;let o=[],s=e;for(;s&&s!==n;)s.name&&o.push(s.name),s=s.parent;for(let t of o){if(we.has(t)||Te.some(e=>t.startsWith(e)))return!0;if(t===`Prop_Weather_Station`)return!o.includes(`Prop_Weather_Anemometer`);if(t===`Prop_Terrace_Tub`){if(a.length>0&&a.every(e=>Ee.has(e)))return!1;let t=Me(e,i);return!(t&&t.min.y>=3.88&&t.max.y-t.min.y<=.15)}}for(let e of o)if(Se.has(e)||Ce.some(t=>e.startsWith(t)))return!1;let c=Me(e,i);if(a.length>0){if(a.every(e=>ke.has(e))||a.every(e=>Oe.has(e))&&c&&c.max.y<=.3||a.every(e=>e===`Mat_Yard_Moss`)&&c&&c.max.y<=.85||a.every(e=>Ae.has(e))&&(!c||c.max.y<=4.65))return!1;if(a.some(e=>De.has(e)))return!0;if(a.every(e=>e.startsWith(`Mat_Int_`))&&c&&Q(c)||a.every(e=>!je.has(e))&&c&&c.min.y>=.27&&Q(c))return!1}return!0}function Pe(e,t,n,r,i){let a=e=>{e.lengthComputable&&e.total>0&&i(Math.min(1,e.loaded/e.total))};return t?e.loadAsync(n,a).then(e=>({gltf:e,variant:`mobile`})).catch(()=>(i(0),e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`})))):e.loadAsync(r,a).then(e=>({gltf:e,variant:`desktop`}))}function Fe(e,t,n,r,i,a){let o=e=>{e.lengthComputable&&e.total>0&&a(Math.min(1,e.loaded/e.total))},s=()=>e.loadAsync(r,o).then(e=>({texture:e,variant:`webp`})).catch(()=>(a(0),e.loadAsync(i,o).then(e=>({texture:e,variant:`png`}))));return t?e.loadAsync(n,o).then(e=>({texture:e,variant:`mobile-webp`})).catch(()=>(a(0),s())):s()}async function Ie(e,t,n){let r=n?.qualityMode===`eco`||n?.qualityMode===void 0&&n?.isMobile===!0,s=ce(`models/nordic_cabin_mobile.glb`,e),c=ce(`models/nordic_cabin.glb`,e),l=ce(`textures/cabin_lightmap_mobile.webp`,e),u=ce(`textures/cabin_lightmap.webp`,e),d=ce(`textures/cabin_lightmap.png`,e),f=0,p=0,m=()=>{t&&t(Math.min(1,Math.max(0,f*.8+p*.2)))};await ne.ready;let h=new L;h.setMeshoptDecoder(ne);let g=new a,[_,b]=await Promise.all([Pe(h,r,s,c,e=>{f=e,m()}),Fe(g,r,l,u,d,e=>{p=e,m()})]),S=_.gltf,C=_.variant,w=b.texture,T=b.variant;f=1,p=1,m(),w.name=`cabin_lightmap`,w.channel=1,w.colorSpace=``,w.flipY=!1,w.generateMipmaps=!0,w.minFilter=N,w.magFilter=y,w.wrapS=k,w.wrapT=k,w.needsUpdate=!0;let E=S.scene;E.name=`Nordic_Cabin_Root`,E.updateMatrixWorld(!0);let D={};for(let e of se){let t=E.getObjectByName(e);if(t)D[e]=t;else{console.warn(`[cabinLoader] Missing structural group "${e}" in GLB.`);let t=new o;t.name=e,E.add(t),D[e]=t}}let A={};for(let e of K){let t=E.getObjectByName(e);if(t)A[e]=t;else{console.warn(`[cabinLoader] Missing prop node "${e}" in GLB.`);let t=new o;t.name=e,E.add(t),A[e]=t}}let j=_e(A.Prop_Vinyl_Player,E,`Prop_Vinyl_Platter`),M=_e(A.Prop_Vinyl_Player,E,`Prop_Vinyl_Tonearm`),P=_e(A.Prop_Pill_Box,E,`Prop_Pill_Box_Lid`),ee=_e(A.Prop_Weather_Station,E,`Prop_Weather_Anemometer`),F=_e(A.Prop_Wall_Clock,E,`Clock_Hand_Hour`),I=_e(A.Prop_Wall_Clock,E,`Clock_Hand_Minute`),te=_e(A.Prop_Wall_Clock,E,`Clock_Hand_Second`),R=ve(A.Prop_Terrace_Tub,E,`Terrace_Tub_Water`),z=ve(A.Prop_Study_PC,E,`Emissive_PC_Screen_L`),B=ve(A.Prop_Study_PC,E,`Emissive_PC_Screen_R`),H=[];(A.Prop_Loft_Blinds??E).traverse(e=>{e.name.startsWith(`Blind_Slat_`)&&!e.name.startsWith(`Mesh_`)&&H.push(e)}),H.sort((e,t)=>e.name.localeCompare(t.name));let re={};for(let e of q)re[e]=[];let ie=[],ae=new Set,U=[],W=new Set,G=new Map,oe=new Map,Y=new Set,pe=new O,Se=0;for(let e of se){let t=D[e],n=V.structuralGroups[e];t.visible=n.visibleInRuntime;let r=e===`Window_Glass`,i=e===`Lights_Emissive`;t.traverse(a=>{if(!(a instanceof x))return;let o=fe(a),s=de(a),c=le(a),l=ue(a),u=X(a,r);if(!o&&!s&&!r&&!c&&!l){if(Array.isArray(a.material)){let e=!1,t=a.material.map(t=>{let n=me(t,oe,Y);return n!==t&&(e=!0),n});e&&(a.material=t)}else if(!u&&a.material){let e=me(a.material,oe,Y);e!==a.material&&(a.material=e)}}let d=ye(a);if(o)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`);else if(s)a.castShadow=!1,a.receiveShadow=!1,a.userData.skipLightmap=!0,a.userData.isReflectiveMirror=!0,a.geometry.hasAttribute(`uv1`)&&a.geometry.deleteAttribute(`uv1`),W.has(a)||(W.add(a),U.push(a));else if(d!==null||i){let e=d??`cove`;ae.has(a)||(ae.add(a),be(a,e,G),re[e].push(a),ie.push(a)),a.castShadow=!1,a.receiveShadow=!1;for(let e of J(a.material))e.transparent&&(e.forceSinglePass=!0)}else if(u){if(a.castShadow=!1,a.receiveShadow=!1,r||c||l){a.renderOrder=2,a.userData.skipLightmap=!0;for(let e of J(a.material))e.transparent=!0,e.depthWrite=!1}}else{let r=e===`Cabin_Static`&&J(a.material).every(e=>e.transparent),i=!r&&Ne(a,e,t,n.castShadow,pe);if(a.castShadow=i,a.receiveShadow=!r&&n.receiveShadow,r)for(let e of J(a.material))e.forceSinglePass=!0;i&&(Se+=1)}})}let Ce=oe.size;for(let e of Y)e.dispose();Y.clear();let we=!1,Te=null,Ee=[],De=new Float32Array,Oe=new Float32Array,ke=new v,Ae=new v,je=A.Prop_Loft_Blinds??null;if(je&&H.length>=4){let e=[];for(let t=0;t<H.length;t+=1){let n=H[t],r=null;n instanceof x?r=n:n.traverse(e=>{!r&&e instanceof x&&(r=e)}),r&&e.push({pivot:n,mesh:r})}if(e.length>=4){let t=e[Math.floor(e.length/2)].mesh,n=t.geometry?.getAttribute(`position`),r=n?n.count:0,a=Array.isArray(t.material)?null:t.material;if(r>0&&a!==null&&e.every(({mesh:e})=>{if(Array.isArray(e.material)||!e.geometry)return!1;let t=e.geometry.getAttribute(`position`);return!t||t.count!==r?!1:e.material===a||!!e.material.name&&e.material.name===a.name})&&a){Te=new i(t.geometry,a,e.length),Te.name=`Loft_Blinds_Slats_Instanced`,Te.castShadow=!0,Te.receiveShadow=!0,Te.frustumCulled=!1,je.add(Te);for(let t=0;t<e.length;t+=1){let{mesh:n}=e[t];n.castShadow&&(Se=Math.max(0,Se-1)),n.visible=!1,n.castShadow=!1,n.receiveShadow=!1}Se+=1,Ee=e,De=new Float32Array(e.length),Oe=new Float32Array(e.length),De.fill(NaN),Oe.fill(NaN),we=!0}}}let Me=()=>{if(!Te||!je||Ee.length===0)return;let e=!1;for(let t=0;t<Ee.length;t+=1){let n=Ee[t].pivot,r=n.rotation.x,i=n.position.y,a=De[t],o=Oe[t];if(Number.isNaN(a)||Math.abs(r-a)>1e-6||Math.abs(i-o)>1e-6){e=!0;break}}if(!e)return;let t=!1;for(let e=0;e<Ee.length;e+=1){let{pivot:n,mesh:r}=Ee[e];n.parent===je?(n.updateMatrix(),r===n?ke.copy(n.matrix):r.parent===n?(r.updateMatrix(),ke.multiplyMatrices(n.matrix,r.matrix)):(t||=(je.updateMatrixWorld(!0),Ae.copy(je.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),ke.multiplyMatrices(Ae,r.matrixWorld))):(t||=(je.updateMatrixWorld(!0),Ae.copy(je.matrixWorld).invert(),!0),r.updateWorldMatrix(!0,!1),ke.multiplyMatrices(Ae,r.matrixWorld)),Te.setMatrixAt(e,ke),De[e]=n.rotation.x,Oe[e]=n.position.y}Te.instanceMatrix.needsUpdate=!0};we&&(Me(),Te?.computeBoundingBox(),Te?.computeBoundingSphere());let Q=[],Ie=new Set,Le=0;for(let e=0;e<Z.length;e+=1){let t=Z[e],n=A[t]??E.getObjectByName(t);n&&!Ie.has(n)&&(Ie.add(n),Q.push(n))}let Re=new Set;for(let e=0;e<Q.length;e+=1)Q[e].traverse(e=>{e instanceof x&&e.visible&&!Re.has(e)&&(Re.add(e),Le+=1)});let ze=!1,Be=0,Ve=e=>{if(e===ze)return;ze=e;let t=!e;for(let e=0;e<Q.length;e+=1)Q[e].visible=t;Be=e?Le:0},He=(e,t,n)=>e!==`isometric`||n!==null?(Ve(!1),Be):(!ze&&t>he?Ve(!0):ze&&t<ge&&Ve(!1),Be),Ue=()=>Be;D.Col_Walkable.visible=!1;let We=0;return E.traverse(e=>{e instanceof x&&!e.userData.skipLightmap&&!fe(e)&&!de(e)&&e.geometry.hasAttribute(`uv1`)&&(We+=1)}),{gltf:S,root:E,lightmapTexture:w,groups:D,props:A,propAnimNodes:{vinylPlatter:j,vinylTonearm:M,pillBoxLid:P,weatherAnemometer:ee,blindSlats:H,clockHandHour:F,clockHandMinute:I,clockHandSecond:te,terraceTubWater:R,pcScreenLeft:z,pcScreenRight:B},emissives:re,emissiveMeshes:ie,mirrorMeshes:U,uv1MeshCount:We,shadowCasterCount:Se,assetVariant:C,lightmapVariant:T,physicalDowngradedCount:Ce,blindInstanced:we,updateLod:He,getLodCulledCount:Ue,syncBlindSlats:Me,dispose:()=>{let e=new Set,t=new Set,n=new Set;w.dispose(),n.add(w),Te?.dispose(),E.traverse(r=>{if(r instanceof x){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of J(r.material))xe(e,t,n)}})}}}var Le=`
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`,Re=`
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
`;function ze(e){return e<0?0:e>1?1:e}function Be(e){let t=ze(e);return t*t*(3-2*t)}function Ve(e,t){let n=(e%4+4)%4,r=Math.floor(n)%4,i=Be(n-Math.floor(n));t.spring=0,t.summer=0,t.autumn=0,t.winter=0;let a=1-i;return r===0?(t.spring=a,t.summer=i):r===1?(t.summer=a,t.autumn=i):r===2?(t.autumn=a,t.winter=i):(t.winter=a,t.spring=i),t}function He(e,t,n,r,i,a){return e.setRGB(t.r*a.spring+n.r*a.summer+r.r*a.autumn+i.r*a.winter,t.g*a.spring+n.g*a.summer+r.g*a.autumn+i.g*a.winter,t.b*a.spring+n.b*a.summer+r.b*a.autumn+i.b*a.winter),e}function Ue(e,t,n,r,i){return e*i.spring+t*i.summer+n*i.autumn+r*i.winter}function We(e,t,n,r,i,a){return e.set(t.x*a.spring+n.x*a.summer+r.x*a.autumn+i.x*a.winter,t.y*a.spring+n.y*a.summer+r.y*a.autumn+i.y*a.winter,t.z*a.spring+n.z*a.summer+r.z*a.autumn+i.z*a.winter),e}function Ge(){let t=document.createElement(`canvas`);t.width=256,t.height=256;let n=t.getContext(`2d`);if(n){let e=n.createRadialGradient(128,128,1,128,128,128);e.addColorStop(0,`rgba(255, 244, 214, 0.95)`),e.addColorStop(.2,`rgba(255, 186, 96, 0.45)`),e.addColorStop(.48,`rgba(212, 108, 32, 0.12)`),e.addColorStop(.74,`rgba(0, 0, 0, 0.0)`),e.addColorStop(1,`rgba(0, 0, 0, 0.0)`),n.fillStyle=e,n.fillRect(0,0,256,256)}let r=new _(t);return r.name=`bollard_pool_radial`,r.colorSpace=e,r.wrapS=k,r.wrapT=k,r.needsUpdate=!0,r}function Ke(){let t=document.createElement(`canvas`);t.width=256,t.height=256;let n=t.getContext(`2d`);if(n){n.clearRect(0,0,256,256);for(let e of[{inset:12,radius:44,alpha:.14},{inset:24,radius:36,alpha:.2},{inset:36,radius:28,alpha:.28},{inset:46,radius:22,alpha:.36},{inset:54,radius:16,alpha:.44}]){let t=e.inset,r=e.inset,i=256-e.inset*2,a=256-e.inset*2,o=e.radius;n.beginPath(),n.moveTo(t+o,r),n.lineTo(t+i-o,r),n.quadraticCurveTo(t+i,r,t+i,r+o),n.lineTo(t+i,r+a-o),n.quadraticCurveTo(t+i,r+a,t+i-o,r+a),n.lineTo(t+o,r+a),n.quadraticCurveTo(t,r+a,t,r+a-o),n.lineTo(t,r+o),n.quadraticCurveTo(t,r,t+o,r),n.closePath(),n.fillStyle=`rgba(2, 3, 6, ${e.alpha})`,n.fill()}}let r=new _(t);return r.name=`plinth_contact_shadow`,r.colorSpace=e,r.wrapS=k,r.wrapT=k,r.needsUpdate=!0,r}var qe=`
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
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ye=[[-3.46,1.85,2.245],[-2.06,1.85,2.245],[3.86,1.85,2.245]];function Xe(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.soffit.length>1)for(let n of e.emissives.soffit){let e=$e(n,new D);t.push(e)}else for(let e of H.soffitDownlights)t.push(new D(e.position[0],e.position[1],e.position[2]));let n=[];if(e.emissives.sconces.length>=3)for(let t of e.emissives.sconces){let e=$e(t,new D);n.push(e)}else for(let e of Ye)n.push(new D(e[0],e[1],e[2]));let r=Math.max(1,t.length+n.length*2),a=new S(1,1,24,1,!0);a.translate(0,-.5,0);let o=new Float32Array(r*2),s=new p(o,2);a.setAttribute(`aConeMeta`,s);let c={uApexColor:{value:new E(`#ffd498`)},uBaseColor:{value:new E(`#ffb15a`)},uSoffitAlpha:{value:.044},uSconceAlpha:{value:.052}},l=new u({name:`Mat_Volumetric_Light_Cones`,vertexShader:qe,fragmentShader:Je,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:0,toneMapped:!0}),d=new i(a,l,r);d.name=`Volumetric_Soffit_Sconce_Cones`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=3;let f=new ee,m=0;for(let e of t){let t=e.y>5,n=t&&e.z<1.5,r=n?1.35:t?1.45:1.18,i=n?.42:t?.46:.38,a=n?.9:t?1:.94;f.position.set(e.x,e.y-.015,e.z),f.rotation.set(0,0,0),f.scale.set(i,r,i),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=0,o[m*2+1]=a,m+=1}for(let e of n)f.position.set(e.x,e.y-.088,e.z+.018),f.rotation.set(0,0,0),f.scale.set(.24,.96,.24),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.95,m+=1,f.position.set(e.x,e.y+.088,e.z+.018),f.rotation.set(0,0,Math.PI),f.scale.set(.21,.78,.21),f.updateMatrix(),d.setMatrixAt(m,f.matrix),o[m*2]=1,o[m*2+1]=.82,m+=1;return d.count=m,d.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{a.dispose(),l.dispose()}}}var Ze=`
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
`,Qe=`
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
`;function $e(e,t){let n=e.geometry;return n&&(n.boundingBox||n.computeBoundingBox(),n.boundingBox&&!n.boundingBox.isEmpty())?(n.boundingBox.getCenter(t),t.applyMatrix4(e.matrixWorld),t):e.getWorldPosition(t)}function et(e,t=.14){let n=e.geometry?.getAttribute(`position`);if(!n||n.count===0)return[$e(e,new D)];let r=t*t,i=e.matrixWorld,a=new D,o=[];for(let e=0;e<n.count;e+=1){a.fromBufferAttribute(n,e).applyMatrix4(i);let t=!1;for(let e=0;e<o.length;e+=1){let n=o[e],i=a.x-n.cx,s=a.y-n.cy,c=a.z-n.cz;if(i*i+s*s+c*c<=r){n.sumX+=a.x,n.sumY+=a.y,n.sumZ+=a.z,n.count+=1;let e=1/n.count;n.cx=n.sumX*e,n.cy=n.sumY*e,n.cz=n.sumZ*e,t=!0;break}}t||o.push({sumX:a.x,sumY:a.y,sumZ:a.z,cx:a.x,cy:a.y,cz:a.z,count:1})}return o.map(e=>new D(e.cx,e.cy,e.cz))}function tt(e){e.root.updateMatrixWorld(!0);let t=[];if(e.emissives.flames.length>0){let n=$e(e.emissives.flames[0],new D);n.x+=.14,t.push({pos:n,groupId:0,radius:.95,colorMix:1,weight:.34})}else t.push({pos:new D(-3.5,.96,.5),groupId:0,radius:.95,colorMix:1,weight:.34});if(e.emissives.bollard.length>1)for(let n of e.emissives.bollard){let e=$e(n,new D);t.push({pos:e,groupId:1,radius:.48,colorMix:.05,weight:.32})}else for(let e of H.gardenBollards)t.push({pos:new D(e.position[0],e.lampY,e.position[2]),groupId:1,radius:.48,colorMix:.05,weight:.32});if(e.emissives.stringBulbs.length===1){let n=et(e.emissives.stringBulbs[0],.14);for(let e of n)t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}else for(let n of e.emissives.stringBulbs){let e=$e(n,new D);t.push({pos:e,groupId:2,radius:.4,colorMix:.18,weight:.28})}if(e.emissives.sconces.length>=3)for(let n of e.emissives.sconces){let e=$e(n,new D);t.push({pos:e,groupId:3,radius:.56,colorMix:.05,weight:.24})}else for(let e of Ye)t.push({pos:new D(e[0],e[1],e[2]+.04),groupId:3,radius:.56,colorMix:.05,weight:.24});if(e.emissives.atriumPendant.length>0){let n=$e(e.emissives.atriumPendant[0],new D);t.push({pos:n,groupId:4,radius:.78,colorMix:0,weight:.18})}if(e.emissives.deckLantern.length>0){let n=$e(e.emissives.deckLantern[0],new D);t.push({pos:n,groupId:5,radius:.38,colorMix:.22,weight:.24})}let n=Math.max(1,t.length),r=new d(1,1),a=new Float32Array(n*4),o=new p(a,4);r.setAttribute(`aHaloMeta`,o);let s={uWarmAmber:{value:new E(`#ffbe66`)},uFireAmber:{value:new E(`#ff7a29`)},uGroupDriveA:{value:new j(1,1,1,1)},uGroupDriveB:{value:new M(1,1)}},c=new u({name:`Mat_SinglePass_Glow_Halos`,vertexShader:Ze,fragmentShader:Qe,uniforms:s,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),l=new i(r,c,n);l.name=`SinglePass_Glow_Halos`,l.castShadow=!1,l.receiveShadow=!1,l.frustumCulled=!1,l.renderOrder=4,l.visible=!1;let f=new ee;for(let e=0;e<t.length;e+=1){let n=t[e];f.position.copy(n.pos),f.rotation.set(0,0,0),f.scale.set(1,1,1),f.updateMatrix(),l.setMatrixAt(e,f.matrix),a[e*4]=n.groupId,a[e*4+1]=n.radius,a[e*4+2]=n.colorMix,a[e*4+3]=n.weight}return l.count=t.length,l.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:l,uniforms:s,dispose:()=>{r.dispose(),c.dispose()}}}var nt=384,rt=192,it=512,at=256,ot=nt/it,st=.333,ct=1,lt=16,ut=[.64,.69,.72,.7,.76,.81,.79,.85,.88,.91,.93,.95];function dt(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function ft(e){return e===void 0?`CRISP DUSK`:e===0?`CLEAR SKY`:e<=2?`PARTLY CLOUDY`:e===3?`OVERCAST`:e===45||e===48?`HARBOUR MIST`:e>=51&&e<=57?`FINE DRIZZLE`:e>=61&&e<=67?`STEADY RAIN`:e>=71&&e<=77?`SNOW FLURRY`:e>=80&&e<=82?`RAIN SHOWERS`:e>=95?`THUNDERSTORM`:`NORDIC BREEZE`}function pt(e){let t=(e%4+4)%4;switch(Math.round(t)%4){case 0:return{label:`SPRING`,accent:`#f59ab8`,bg:`rgba(245, 154, 184, 0.16)`};case 1:return{label:`SUMMER`,accent:`#38bdf8`,bg:`rgba(56, 189, 248, 0.16)`};case 3:return{label:`WINTER`,accent:`#93c5fd`,bg:`rgba(147, 197, 253, 0.16)`};default:return{label:`AUTUMN`,accent:`#ff9f43`,bg:`rgba(255, 159, 67, 0.16)`}}}function mt(t,n){let r=new _(t);return r.name=n,r.flipY=!1,r.generateMipmaps=!1,r.minFilter=y,r.magFilter=y,r.wrapS=k,r.wrapT=k,r.colorSpace=e,r.needsUpdate=!0,r}function ht(e,t,n){if(!e)return null;let r=e.material,i=Array.isArray(r)?r[0]:r,a=i instanceof P?i.clone():new P;return a.name=n,a.map=t,a.emissiveMap=t,a.color.setHex(0xffffff),a.emissive.setHex(0xffffff),a.roughness=.22,a.metalness=.04,a.toneMapped=!0,a.emissiveIntensity=.94,a.needsUpdate=!0,e.material=a,{mesh:e,originalMaterial:r,clonedMaterial:a}}function gt(e){if(typeof document>`u`)return{update:()=>void 0,dispose:()=>void 0};let t=document.createElement(`canvas`);t.width=nt,t.height=rt;let n=t.getContext(`2d`),r=document.createElement(`canvas`);r.width=nt,r.height=rt;let i=r.getContext(`2d`),a=i?(()=>{let e=i.createLinearGradient(28,179,276,179);return e.addColorStop(0,`#2dd4bf`),e.addColorStop(1,`#34d399`),e})():null,o=mt(t,`PC_Dashboard_Left_Live`),s=mt(r,`PC_Dashboard_Right_Live`),c=ht(e.propAnimNodes.pcScreenLeft,o,`Mat_Emissive_PC_Screen_L__live`),l=ht(e.propAnimNodes.pcScreenRight,s,`Mat_Emissive_PC_Screen_R__live`),u=null,d=null;try{u=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!1}),d=new Intl.DateTimeFormat(`en-US`,{timeZone:`Asia/Hong_Kong`,weekday:`short`,month:`short`,day:`2-digit`})}catch{u=null,d=null}let f=()=>{let e=new Date;if(u&&d){let t=u.format(e).split(`:`);if(t.length>=3)return{hhmm:`${t[0]}:${t[1]}`,ss:t[2],dateStr:d.format(e).toUpperCase()}}let t=e.getTime()+288e5,n=new Date(t),r=e=>String(e).padStart(2,`0`);return{hhmm:`${r(n.getUTCHours())}:${r(n.getUTCMinutes())}`,ss:r(n.getUTCSeconds()),dateStr:`HKT · ${n.getUTCFullYear()}-${r(n.getUTCMonth()+1)}-${r(n.getUTCDate())}`}},p=(e,t)=>{if(!n)return;let r=n;r.setTransform(ot,0,0,ot,0,0);let i=it,a=at,o=e.time,s=ze(e.dayFactor),c=ze(e.mainLightDimmer),l=ze(e.hearthIntensity),u=pt(e.seasonValue);r.fillStyle=`#0b0e14`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(148, 180, 214, 0.045)`,r.lineWidth=1,r.beginPath();for(let e=32;e<i;e+=32)r.moveTo(e,36),r.lineTo(e,a);r.stroke(),r.fillStyle=`#101520`,r.fillRect(0,0,i,34),r.fillStyle=`rgba(148, 180, 214, 0.14)`,r.fillRect(0,34,i,1),r.fillStyle=`#ff9f43`,r.beginPath(),r.arc(18,17,4.2,0,Math.PI*2),r.fill(),r.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#eef3f9`,r.fillText(`CHILLPARK`,30,21),r.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6e829c`,r.fillText(`// ATMOS OS`,112,21),dt(r,356,7,74,20,6),r.fillStyle=u.bg,r.fill(),r.strokeStyle=u.accent,r.lineWidth=1,r.stroke(),r.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=u.accent,r.textAlign=`center`,r.fillText(u.label,393,20),dt(r,438,7,58,20,6),r.fillStyle=s>.5?`rgba(56, 217, 217, 0.15)`:`rgba(255, 174, 82, 0.14)`,r.fill(),r.fillStyle=s>.5?`#5ce1e6`:`#ffbe73`,r.fillText(s>.5?`DAY`:`DUSK`,467,20),r.textAlign=`left`,dt(r,14,44,214,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`ATMOSPHERE RADAR`,26,62);for(let e=1;e<=3;e+=1){let t=56*e/3;r.beginPath(),r.arc(121,136,t,0,Math.PI*2),r.strokeStyle=e===3?`rgba(56, 217, 217, 0.28)`:`rgba(56, 217, 217, 0.14)`,r.lineWidth=1,r.stroke()}r.strokeStyle=`rgba(148, 180, 214, 0.12)`,r.beginPath(),r.moveTo(60,136),r.lineTo(182,136),r.moveTo(121,75),r.lineTo(121,197),r.stroke();let d=o*.95%(Math.PI*2);r.save(),r.beginPath(),r.moveTo(121,136),r.arc(121,136,56,d-.65,d),r.closePath(),r.fillStyle=`rgba(56, 217, 217, 0.19)`,r.fill(),r.beginPath(),r.moveTo(121,136),r.lineTo(121+Math.cos(d)*56,136+Math.sin(d)*56),r.strokeStyle=`#4be3dd`,r.lineWidth=1.6,r.stroke(),r.restore();let f=[[.62,1.05,`#ffae52`],[.44,3.25,`#4be3dd`],[.78,5.1,u.accent]];for(let[e,t,n]of f){let i=121+Math.cos(t)*56*e,a=136+Math.sin(t)*56*e,o=Math.abs(((d-t)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)),s=o<.9?1-o/.9:.25;r.fillStyle=n,r.globalAlpha=.35+.65*s,r.beginPath(),r.arc(i,a,2.2+s*1.4,0,Math.PI*2),r.fill()}r.globalAlpha=1;let p=.7+.3*Math.sin(o*3);r.fillStyle=`#ffae52`,r.beginPath(),r.arc(121,136,3.2*p,0,Math.PI*2),r.fill(),r.font=`700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#e5edf7`,r.textAlign=`center`,r.fillText(ft(e.weatherCode),121,214),r.font=`500 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#6c809a`,r.fillText(`HK · 22.32°N 114.17°E`,121,230),r.textAlign=`left`,dt(r,238,44,260,198,10),r.fillStyle=`#111622`,r.fill(),r.strokeStyle=`rgba(148, 180, 214, 0.15)`,r.lineWidth=1,r.stroke(),r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#7e93ad`,r.fillText(`CLIMATE TELEMETRY`,252,62);let m=19.2+l*3.6+c*.8,h=21*t.spring+30*t.summer+18*t.autumn+4*t.winter+(s-.35)*1.4,g=e.hearthStage===0||l<.05?`OFF`:e.hearthStage===1||l<.68?`EMBERS`:`ROARING`,_=[{label:`INDOOR`,valueText:`${m.toFixed(1)}°C`,ratio:ze((m-14)/14),color:`#ff9f43`},{label:`OUTDOOR`,valueText:`${h.toFixed(1)}°C`,ratio:ze((h+2)/36),color:`#38d9d9`},{label:`HEARTH`,valueText:g,ratio:l,color:`#ff7b36`},{label:`ILLUMINANCE`,valueText:`${Math.round(c*100)}%`,ratio:c,color:`#fbbf49`}],v=82;for(let e of _){r.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=`#9db0c7`,r.fillText(e.label,252,v),r.textAlign=`right`,r.fillStyle=`#eef3f9`,r.fillText(e.valueText,484,v),r.textAlign=`left`,dt(r,252,v+6,232,8,4),r.fillStyle=`#1b2434`,r.fill();let t=Math.max(4,Math.round(232*e.ratio));e.ratio>.01&&(dt(r,252,v+6,t,8,4),r.fillStyle=e.color,r.fill()),r.fillStyle=`rgba(11, 14, 20, 0.55)`;for(let e=268;e<480;e+=16)r.fillRect(e,v+6,2,8);v+=32}let y=e.vinylPlaying===!0,b=e.terraceTubOn!==!1;dt(r,252,214,110,19,5),r.fillStyle=y?`rgba(255, 174, 82, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,r.fillStyle=y?`#ffbe73`:`#6c809a`,r.fillText(y?`● VINYL PLAY`:`○ VINYL IDLE`,260,226.5),dt(r,372,214,112,19,5),r.fillStyle=b?`rgba(56, 217, 217, 0.16)`:`rgba(148, 180, 214, 0.08)`,r.fill(),r.fillStyle=b?`#5ce1e6`:`#6c809a`,r.fillText(b?`● TUB 40.5°C`:`○ TUB STANDBY`,380,226.5)},m=e=>{if(!i)return;let t=i;t.setTransform(ot,0,0,ot,0,0);let n=it,r=at,o=e.time;t.fillStyle=`#0b0e14`,t.fillRect(0,0,n,r),t.fillStyle=`#101520`,t.fillRect(0,0,n,34),t.fillStyle=`rgba(148, 180, 214, 0.14)`,t.fillRect(0,34,n,1),t.fillStyle=`#2dd4bf`,t.beginPath(),t.arc(18,17,4.2,0,Math.PI*2),t.fill(),t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#eef3f9`,t.fillText(`1TAKEPASS`,30,21),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`// HK TELEMETRY`,114,21),dt(t,412,7,86,20,6),t.fillStyle=`rgba(45, 212, 191, 0.14)`,t.fill(),t.font=`700 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.textAlign=`center`,t.fillText(`HKT · UTC+8`,455,20),t.textAlign=`left`,dt(t,14,44,276,100,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let s=f();t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`HONG KONG LOCAL TIME`,28,63),t.fillStyle=Math.sin(o*3.14)>0?`#34d399`:`#1b4d3e`,t.beginPath(),t.arc(274,59,3.4,0,Math.PI*2),t.fill(),t.font=`700 44px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#f3f7fc`,t.fillText(s.hhmm,26,113);let c=t.measureText(s.hhmm).width;t.font=`700 26px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(`:${s.ss}`,26+c+4,113),t.font=`500 10px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`${s.dateStr}  ·  ASIA/HONG_KONG`,28,134),dt(t,14,152,276,90,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let l=94.6+.3*Math.sin(o*.4);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`1TAKEPASS READINESS`,28,170),t.textAlign=`right`,t.font=`700 13px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#5eead4`,t.fillText(`${l.toFixed(1)}%`,276,171),t.textAlign=`left`,dt(t,28,179,248,7,3.5),t.fillStyle=`#1b2434`,t.fill(),dt(t,28,179,Math.round(l/100*248),7,3.5),t.fillStyle=a??`#2dd4bf`,t.fill();let u=ut.length,d=248/(u-1);t.beginPath();for(let e=0;e<u;e+=1){let n=ut[e],r=e===u-1?ze(n+.015*Math.sin(o*1.2)):n,i=28+e*d,a=230-(r-.55)/.45*34;e===0?t.moveTo(i,a):t.lineTo(i,a)}t.strokeStyle=`#38d9d9`,t.lineWidth=2,t.stroke(),t.lineTo(276,230),t.lineTo(28,230),t.closePath(),t.fillStyle=`rgba(56, 217, 217, 0.14)`,t.fill();let p=230-(ze(ut[u-1]+.015*Math.sin(o*1.2))-.55)/.45*34;t.fillStyle=`#ffbe73`,t.beginPath(),t.arc(276,p,3.2,0,Math.PI*2),t.fill(),dt(t,300,44,198,198,10),t.fillStyle=`#111622`,t.fill(),t.strokeStyle=`rgba(148, 180, 214, 0.15)`,t.lineWidth=1,t.stroke();let m=[{code:`DIM`,on:e.mainLightDimmer>.05,accent:`#ffbe73`},{code:`HRT`,on:e.fireplaceOn||e.hearthIntensity>.05,accent:`#ff7b36`},{code:`PND`,on:e.atriumPendantOn!==!1,accent:`#ffd49b`},{code:`DSK`,on:e.deskLampOn,accent:`#ffbe73`},{code:`BED`,on:e.bedsideLampOn,accent:`#ffbe73`},{code:`GRD`,on:e.gardenLightsOn,accent:`#ffb455`},{code:`STR`,on:e.stringLightsOn!==!1,accent:`#ffb455`},{code:`HLO`,on:(e.wellnessMirrorMode??1)>0,accent:e.wellnessMirrorMode===2?`#93c5fd`:`#ffce92`},{code:`TUB`,on:e.terraceTubOn!==!1,accent:`#5ce1e6`}],h=0;for(let e of m)e.on&&(h+=1);t.font=`600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#7e93ad`,t.fillText(`CABIN LIGHTING`,314,63);let g=String(h).padStart(2,`0`);t.font=`700 30px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#ffb455`,t.fillText(g,314,100);let _=t.measureText(g).width;t.font=`600 14px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=`#6e829c`,t.fillText(`/ ${String(m.length).padStart(2,`0`)} ON`,314+_+8,98);for(let e=0;e<m.length;e+=1){let n=m[e],r=e%3,i=Math.floor(e/3),a=314+r*59,o=114+i*32;dt(t,a,o,54,26,5),t.fillStyle=n.on?`rgba(255, 180, 85, 0.11)`:`#0d121c`,t.fill(),t.strokeStyle=n.on?`rgba(255, 180, 85, 0.32)`:`rgba(148, 180, 214, 0.10)`,t.lineWidth=1,t.stroke(),t.fillStyle=n.on?n.accent:`#334155`,t.beginPath(),t.arc(a+11,o+13,3,0,Math.PI*2),t.fill(),t.font=`700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=n.on?`#e8eff7`:`#52647a`,t.fillText(n.code,a+20,o+16.5)}dt(t,314,214,170,19,5);let v=e.espressoBrewing?`● BREWING ESPRESSO`:e.espressoCupReady?`● ESPRESSO READY`:e.pillTakenToday?`● PILLS LOGGED ✓`:`○ ALL SYSTEMS NOMINAL`;t.fillStyle=e.espressoBrewing?`rgba(56, 217, 217, 0.16)`:e.espressoCupReady||e.pillTakenToday?`rgba(52, 211, 153, 0.16)`:`rgba(148, 180, 214, 0.08)`,t.fill(),t.font=`600 9px ui-monospace, SFMono-Regular, Menlo, monospace`,t.fillStyle=e.espressoBrewing?`#5ce1e6`:e.espressoCupReady||e.pillTakenToday?`#6ee7b7`:`#7e93ad`,t.fillText(v,322,226.5)},h=!1,g=0,_=0,v=-1,y=0,b=e=>{let t=Math.round((e.seasonValue%4+4)%4)%4,n=+(e.dayFactor>.5),r=+(e.mainLightDimmer>.05),i=e.fireplaceOn||e.hearthIntensity>.05?1:0,a=e.atriumPendantOn===!1?0:1,o=+!!e.deskLampOn,s=+!!e.bedsideLampOn,c=+!!e.gardenLightsOn,l=e.stringLightsOn===!1?0:1,u=(e.wellnessMirrorMode??1)&3,d=e.terraceTubOn===!1?0:1,f=+!!e.vinylPlaying,p=+!!e.espressoBrewing,m=+!!e.espressoCupReady,h=+!!e.pillTakenToday;return t|n<<2|r<<3|i<<4|a<<5|o<<6|s<<7|c<<8|l<<9|u<<10|d<<12|f<<13|p<<14|m<<15|h<<16};return{update:(e,t,n)=>{let r=ze(e.dayFactor),i=T.lerp(.98,.86,r)*(1+.015*Math.sin(e.time*1.4));c&&(c.clonedMaterial.emissiveIntensity=i),l&&(l.clonedMaterial.emissiveIntensity=i);let a=b(e);if(!h){h=!0,v=a,p(e,n),m(e),o.needsUpdate=!0,s.needsUpdate=!0;return}if(typeof document<`u`&&document.hidden||(a!==v&&(v=a,y=2),e.viewMode===`isometric`&&e.cameraDistance!==void 0&&e.cameraDistance>lt&&y===0))return;let u=e.reducedMotion?ct:st;g+=Math.min(.25,Math.max(0,t)),y===0&&g<u||(y>0?(--y,g=0):g%=u,_===0?(p(e,n),o.needsUpdate=!0,_=1):(m(e),s.needsUpdate=!0,_=0))},dispose:()=>{c&&(c.clonedMaterial.map=null,c.clonedMaterial.emissiveMap=null,c.mesh.material=c.originalMaterial,c.clonedMaterial.dispose()),l&&(l.clonedMaterial.map=null,l.clonedMaterial.emissiveMap=null,l.mesh.material=l.originalMaterial,l.clonedMaterial.dispose()),o.dispose(),s.dispose()}}}function _t(e){let t={},n=Object.keys(e.emissives);for(let r of n){let n=new Set,i=[];for(let t of e.emissives[r]){let e=Array.isArray(t.material)?t.material:[t.material];for(let t of e)if(!n.has(t)&&(n.add(t),t instanceof P)){t.toneMapped=r===`pcScreen`,t.transparent&&(t.forceSinglePass=!0);let e=t.color.clone(),n=r===`atriumPendant`?new E(`#4a4138`):r===`bedsideLamp`||r===`floorLamp`||r===`deskLamp`?new E(`#463f38`):r===`stringBulbs`?new E(`#2b2724`):r===`wellnessHalo`?new E(`#202328`):r===`tubLed`?new E(`#182126`):r===`stepLed`?new E(`#231d19`):r===`hearth`?e.clone():new E(`#1c1b1d`),a=t.emissive.clone();r===`atriumPendant`?(a.set(`#ffd49b`),t.emissive.copy(a)):r===`stepLed`?(a.set(`#ff9638`),t.emissive.copy(a)):r===`espressoLed`?(a.set(`#ffae52`),t.emissive.copy(a)):r===`tubLed`?(a.set(`#ffa94d`),t.emissive.copy(a)):r===`wellnessHalo`?(a.set(`#ffce92`),t.emissive.copy(a)):r===`stringBulbs`?(a.set(`#ffb455`),t.emissive.copy(a)):r===`mantelCandles`?(a.set(`#ffaa48`),t.emissive.copy(a)):r===`sconces`?(a.set(`#ffbe6b`),t.emissive.copy(a)):a.r+a.g+a.b<.001?(a.setHex(0xffb463),t.emissive.copy(a)):r===`bollard`&&(a.lerp(new E(`#fff2d6`),.28),t.emissive.copy(a)),i.push({material:t,baseColor:e,offColor:n,baseEmissive:a})}}t[r]=i}return t}function vt(e,t,n){if(!e||e.length===0)return;let r=Math.max(0,t),i=n===void 0?null:ze(n);for(let t=0;t<e.length;t+=1){let n=e[t];n.material.emissiveIntensity=r,i!==null&&!n.material.map&&!n.material.emissiveMap&&n.material.color.copy(n.offColor).lerp(n.baseColor,i)}}function yt(e,t,n,r){if(!e||e.length===0)return;let i=Math.max(0,n),a=r===void 0?null:ze(r);for(let n=0;n<e.length;n+=1){let r=e[n];r.material.emissive.copy(t),r.material.emissiveIntensity=i,a!==null&&!r.material.map&&!r.material.emissiveMap&&r.material.color.copy(r.offColor).lerp(t,a)}}function bt(e,t,r,a){let s=a?.isMobile??!1,c=a?.qualityMode??(s?`eco`:`ultra`),l=a?.singlePass??c===`eco`,p=new o;p.name=`Cabin_Lighting_Rig`,e.add(p),t.shadowMap.enabled=!0,t.shadowMap.type=1,t.shadowMap.autoUpdate=!1,t.shadowMap.needsUpdate=!0;let m=new I(t);m.compileEquirectangularShader();let h=new te,g=m.fromScene(h,.04);h.dispose(),m.dispose(),e.environment=g.texture,e.environmentIntensity=.1,e.background=null;let _={uVoidColor:{value:new E(`#040406`)},uMidColor:{value:new E(`#0c0b10`)},uGlowInner:{value:new E(`#6c2f13`)},uGlowOuter:{value:new E(`#291207`)},uFloorBounce:{value:new E(`#261208`)},uGlowCenter:{value:new M(.14,.8)},uGlowRadii:{value:new M(.62,.54)},uGlowStrength:{value:1},uDayFactor:{value:0}},v=new d(2,2),y=new u({name:`Mat_Backdrop_Void`,vertexShader:Le,fragmentShader:Re,uniforms:_,depthWrite:!1,depthTest:!1,toneMapped:!0}),b=new x(v,y);b.name=`Backdrop_Void`,b.frustumCulled=!1,b.renderOrder=-1e3,b.castShadow=!1,b.receiveShadow=!1,p.add(b);let S=new n(9156338,.88);S.name=`Light_Key_Directional`,S.position.set(-11.5,13.5,9.5),S.target.position.set(0,1.4,0),S.castShadow=!0,S.shadow.mapSize.set(2048,2048),S.shadow.camera.left=-11,S.shadow.camera.right=11,S.shadow.camera.top=11,S.shadow.camera.bottom=-11,S.shadow.camera.near=1,S.shadow.camera.far=42,S.shadow.bias=-35e-5,S.shadow.normalBias=.025,S.shadow.radius=2.4,p.add(S),p.add(S.target);let w=new n(8301298,.94);w.name=`Light_Rim_Directional`,w.position.set(-13.5,9.6,-10.2),w.target.position.set(0,2.2,0),w.castShadow=!1,p.add(w),p.add(w.target);let O=new f(2901099,460038,.11);O.name=`Light_Hemisphere_Fill`,p.add(O);let k=new C(0xff6616,8,9.4,2);k.name=`Light_Interior_Hearth`,k.position.set(-3.22,1.04,.5),k.castShadow=!1,p.add(k);let j=new C(0xff9c42,8.6,14.5,2);j.name=`Light_Interior_LivingStudy`,j.position.set(.55,2.55,.18),j.castShadow=!1;let N=new C(0xffa248,7.8,11.8,2);N.name=`Light_Interior_Loft`,N.position.set(2.15,4.48,-1.25),N.castShadow=!1;let F=Ge(),L=new d(1.85,1.85),R=new A({name:`Mat_Bollard_Light_Pool`,map:F,color:new E(`#ffbe74`),transparent:!0,opacity:.58,blending:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1}),ne=H.gardenBollards,z=Math.max(1,ne.length),B=new i(L,R,z);B.name=`Garden_Bollard_Pools`,B.castShadow=!1,B.receiveShadow=!1,B.frustumCulled=!1,B.renderOrder=2,B.count=ne.length;let V=new ee;V.rotation.set(-Math.PI*.5,0,0);for(let e=0;e<ne.length;e+=1){let t=ne[e];V.position.set(t.position[0],t.position[1]+.045,t.position[2]),V.scale.set(1,1,1),V.updateMatrix(),B.setMatrixAt(e,V.matrix)}B.instanceMatrix.needsUpdate=!0,p.add(B);let re=Ke(),ie=new d(23.5,22.5),ae=new A({name:`Mat_Plinth_Contact_Shadow`,map:re,transparent:!0,opacity:.72,depthWrite:!1}),U=new i(ie,ae,1);U.name=`Plinth_Contact_Shadow`,U.castShadow=!1,U.receiveShadow=!1,U.frustumCulled=!1,U.renderOrder=-10,V.position.set(0,-.955,0),V.rotation.set(-Math.PI*.5,0,0),V.scale.set(1,1,1),V.updateMatrix(),U.setMatrixAt(0,V.matrix),U.instanceMatrix.needsUpdate=!0,p.add(U);for(let e of r.mirrorMeshes){let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e instanceof P&&(e.metalness=.94,e.roughness=.05,e.envMapIntensity=1.58)}let W=gt(r),G=_t(r),oe=Xe(r);p.add(oe.mesh);let se=tt(r);p.add(se.mesh);let K={spring:{voidColor:new E(`#05060b`),midColor:new E(`#13111c`),glowInner:new E(`#5a2440`),glowOuter:new E(`#220e1e`),floorBounce:new E(`#15101a`)},summer:{voidColor:new E(`#03060c`),midColor:new E(`#0d1626`),glowInner:new E(`#13354f`),glowOuter:new E(`#08182a`),floorBounce:new E(`#0d1421`)},autumn:{voidColor:new E(`#040406`),midColor:new E(`#0c0b10`),glowInner:new E(`#6c2f13`),glowOuter:new E(`#291207`),floorBounce:new E(`#261208`)},winter:{voidColor:new E(`#03060d`),midColor:new E(`#0d1624`),glowInner:new E(`#15365e`),glowOuter:new E(`#0c192c`),floorBounce:new E(`#0e1726`)}},q={spring:{voidColor:new E(`#354f6c`),midColor:new E(`#8ba3b8`),glowInner:new E(`#d4b4a8`),glowOuter:new E(`#6f859c`),floorBounce:new E(`#3b4552`)},summer:{voidColor:new E(`#274d7a`),midColor:new E(`#7da5cc`),glowInner:new E(`#bfd6ea`),glowOuter:new E(`#5a86b3`),floorBounce:new E(`#364556`)},autumn:{voidColor:new E(`#1b2738`),midColor:new E(`#6f5a4c`),glowInner:new E(`#e8a258`),glowOuter:new E(`#5b3c2b`),floorBounce:new E(`#221d1c`)},winter:{voidColor:new E(`#32455c`),midColor:new E(`#869cb3`),glowInner:new E(`#b6cce0`),glowOuter:new E(`#5d748f`),floorBounce:new E(`#374250`)}},ce=new E(`#8fb5ee`),J=new E(`#84b0f2`),Y=new E(`#8bb6f2`),le=new E(`#9ec6fc`),ue=new E(`#fff1e0`),X=new E(`#fff7ed`),de=new E(`#ffc482`),fe=new E(`#dcebff`),pe=new D(-11.5,13.5,9.5),me=new D(-10.5,14.2,11),Z=new D(-9.6,16.2,11.4),he=new D(-13.5,9.8,10.2),ge=new D(-11.2,10.4,12.2),_e=new E(`#7eaaf2`),ve=new E(`#c9dcf2`),ye=new E(`#b8d6f7`),be=new E(`#e0bfa0`),xe=new E(`#cde0f7`),Se=new E(`#2c446b`),Ce=new E(`#070506`),we=new E(`#b7d0ea`),Te=new E(`#a8ccf0`),Ee=new E(`#d6b99c`),De=new E(`#c4d8ed`),Oe=new E(`#362d26`),ke=new E(`#ff4d12`),Ae=new E(`#ff6616`),je=new E(`#ff9836`),Me=new E(`#ffae52`),Q=new E(`#4be8dc`),Ne=new E(`#84df8e`),Pe=new E(`#ffce92`),Fe=new E(`#e6f2ff`),Ie=new E(`#34ebdc`),Be=new E(`#5be89d`),qe=new E,Je=new E,Ye=new E,Ze=new E,Qe=new D,$e={spring:0,summer:0,autumn:1,winter:0},et=s,nt=c,rt=l,it=s?`balanced`:`high`,at=1,ot=!1,st=0,ct=1,lt=1,ut=1,dt=1,ft=1,pt=1,mt=1,ht=0,bt=2,xt=0,St=t.shadowMap.enabled,Ct=t.domElement.width,wt=t.domElement.height,Tt=new D(NaN,NaN,NaN),Et=NaN,Dt=NaN,Ot=NaN,kt=NaN,At,jt,Mt=r.props.Prop_Front_Door??null,Nt=r.props.Prop_Patio_Door??null,Pt=r.groups.Roof_Detachable??null,Ft=r.propAnimNodes.blindSlats[0]??null,It=Mt?Mt.rotation.y:0,Lt=Nt?Nt.position.x:0,Rt=Pt?Pt.position.y:0,zt=!Pt||Pt.visible,Bt=Ft?Ft.rotation.x:0,Vt=!1,Ht=null,Ut=e=>{Vt=e.matches};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{Ht=window.matchMedia(`(prefers-reduced-motion: reduce)`),Vt=Ht.matches,Ht.addEventListener?.(`change`,Ut)}catch{Ht=null}let Wt=()=>{bt=Math.max(bt,1),t.shadowMap.enabled&&(t.shadowMap.needsUpdate=!0)},Gt=()=>{nt===`ultra`?(j.parent!==p&&p.add(j),N.parent!==p&&p.add(N),k.distance=9.4,at=3):(j.parent===p&&p.remove(j),N.parent===p&&p.remove(N),k.distance=13.5,at=1)},Kt=()=>{let e=Object.keys(G);for(let t=0;t<e.length;t+=1){let n=e[t],r=rt?!0:n===`pcScreen`,i=G[n];for(let e=0;e<i.length;e+=1){let t=i[e].material;t.toneMapped!==r&&(t.toneMapped=r,t.needsUpdate=!0)}}R.toneMapped!==rt&&(R.toneMapped=rt,R.needsUpdate=!0)},$=e=>{let t=Math.max(0,e);return rt?t*2.8/(t+2.2):t},qt=()=>{let e=et||nt===`eco`||it===`low`,n=e?1024:2048;(S.shadow.mapSize.x!==n||S.shadow.mapSize.y!==n)&&(S.shadow.mapSize.set(n,n),S.shadow.map&&(S.shadow.map.dispose(),S.shadow.map=null),S.shadow.needsUpdate=!0),S.shadow.radius=e?1.8:2.4,bt=Math.max(bt,2),t.shadowMap.enabled&&(t.shadowMap.needsUpdate=!0)};Gt(),Kt(),qt(),se.mesh.visible=rt;let Jt=e=>{let t=e.qualityMode!==nt,n=e.singlePass!==rt,r=e.isMobile!==et||t;nt=e.qualityMode,et=e.isMobile,rt=e.singlePass,t&&Gt(),n&&(Kt(),se.mesh.visible=rt),r&&qt()},Yt=()=>at,Xt=(e,t)=>{let n=t??it;ot&&e===et&&n===it||(et=e,it=n,qt())};return{group:p,keyLight:S,rimLight:w,hemiLight:O,backdropMesh:b,update:n=>{let i=ze(n.dayFactor),a=ze(n.mainLightDimmer),o=ze(n.hearthIntensity),s=ze(n.blindsOpen),c=ze(n.cutawayFactor),l=n.time,u=n.reducedMotion??Vt,d=n.atriumPendantOn!==!1,f=n.terraceTubOn!==!1,p=n.stringLightsOn!==!1,m=n.wellnessMirrorMode??1,h=m===0?0:1,g=+(m===2),v=0;if(!ot)(n.qualityMode!==void 0||n.singlePass!==void 0)&&Jt({qualityMode:n.qualityMode??nt,isMobile:n.isMobile,singlePass:n.singlePass??rt}),Xt(n.isMobile,n.perfTier),ct=+!!n.deskLampOn,lt=+!!n.bedsideLampOn,ut=+!!n.gardenLightsOn,dt=+!!d,ft=+!!f,pt=+!!p,mt=h,ht=g,st=l,ot=!0;else{n.qualityMode!==void 0&&n.qualityMode!==nt||n.singlePass!==void 0&&n.singlePass!==rt?Jt({qualityMode:n.qualityMode??nt,isMobile:n.isMobile,singlePass:n.singlePass??rt}):(n.isMobile!==et||n.perfTier!==void 0&&n.perfTier!==it)&&Xt(n.isMobile,n.perfTier),v=Math.min(.1,Math.max(0,l-st)),st=l;let e=1-Math.exp(-10*v);ct+=(+!!n.deskLampOn-ct)*e,lt+=(+!!n.bedsideLampOn-lt)*e,ut+=(+!!n.gardenLightsOn-ut)*e,dt+=(+!!d-dt)*e,ft+=(+!!f-ft)*e,pt+=(+!!p-pt)*e,mt+=(h-mt)*e,ht+=(g-ht)*e}let y=Ve(n.seasonValue,$e);He(qe,K.spring.voidColor,K.summer.voidColor,K.autumn.voidColor,K.winter.voidColor,y),He(Je,q.spring.voidColor,q.summer.voidColor,q.autumn.voidColor,q.winter.voidColor,y),_.uVoidColor.value.copy(qe).lerp(Je,i),He(qe,K.spring.midColor,K.summer.midColor,K.autumn.midColor,K.winter.midColor,y),He(Je,q.spring.midColor,q.summer.midColor,q.autumn.midColor,q.winter.midColor,y),_.uMidColor.value.copy(qe).lerp(Je,i),He(qe,K.spring.glowInner,K.summer.glowInner,K.autumn.glowInner,K.winter.glowInner,y),He(Je,q.spring.glowInner,q.summer.glowInner,q.autumn.glowInner,q.winter.glowInner,y),_.uGlowInner.value.copy(qe).lerp(Je,i),He(qe,K.spring.glowOuter,K.summer.glowOuter,K.autumn.glowOuter,K.winter.glowOuter,y),He(Je,q.spring.glowOuter,q.summer.glowOuter,q.autumn.glowOuter,q.winter.glowOuter,y),_.uGlowOuter.value.copy(qe).lerp(Je,i),He(qe,K.spring.floorBounce,K.summer.floorBounce,K.autumn.floorBounce,K.winter.floorBounce,y),He(Je,q.spring.floorBounce,q.summer.floorBounce,q.autumn.floorBounce,q.winter.floorBounce,y),_.uFloorBounce.value.copy(qe).lerp(Je,i),_.uDayFactor.value=i;let b=Ue(.92,.86,1.12,.9,y);_.uGlowStrength.value=T.lerp(b,.72,i);let x=y.winter*i*.04;e.environmentIntensity=T.lerp(.1,.46,i)+x+c*.03,He(qe,ce,J,Y,le,y),He(Je,ue,X,de,fe,y),S.color.copy(qe).lerp(Je,i),We(Qe,me,Z,he,ge,y),S.position.copy(pe).lerp(Qe,i);let C=Ue(.86,.82,.88,1.14,y),E=Ue(2.85,2.95,3.1,2.75,y);S.intensity=T.lerp(C,E,i);let D=t.domElement.width,A=t.domElement.height;(D!==Ct||A!==wt)&&(Ct=D,wt=A,bt=Math.max(bt,2));let M=t.shadowMap.enabled,P=M&&!St;if(St=M,M){t.shadowMap.autoUpdate&&(t.shadowMap.autoUpdate=!1);let e=Mt?Mt.rotation.y:0,a=Nt?Nt.position.x:0,o=Pt?Pt.position.y:0,l=!Pt||Pt.visible,d=Ft?Ft.rotation.x:0;Math.abs(d-Bt)>1e-4&&r.syncBlindSlats();let f=bt>0||P||S.shadow.map===null||Number.isNaN(Tt.x)||S.position.distanceToSquared(Tt)>1e-8||Math.abs(n.seasonValue-Et)>1e-4||Math.abs(i-Dt)>1e-4||Math.abs(c-Ot)>1e-4||Math.abs(s-kt)>1e-4||n.frontDoorOpen!==void 0&&n.frontDoorOpen!==At||n.patioDoorOpen!==void 0&&n.patioDoorOpen!==jt||Math.abs(e-It)>1e-4||Math.abs(a-Lt)>1e-4||Math.abs(o-Rt)>1e-4||l!==zt||Math.abs(d-Bt)>1e-4;!f&&!u&&(xt+=v,xt>=(i>.08?it===`low`?.2:et?.14:.1:it===`low`?.5:et?.4:.25)&&(f=!0)),f&&(t.shadowMap.needsUpdate=!0,xt=0,bt>0&&--bt,Tt.copy(S.position),Et=n.seasonValue,Dt=i,Ot=c,kt=s,n.frontDoorOpen!==void 0&&(At=n.frontDoorOpen),n.patioDoorOpen!==void 0&&(jt=n.patioDoorOpen),It=e,Lt=a,Rt=o,zt=l,Bt=d)}He(Ye,ve,ye,be,xe,y),w.color.copy(_e).lerp(Ye,i),w.intensity=T.lerp(.94,.84,i),He(Ze,we,Te,Ee,De,y),O.color.copy(Se).lerp(Ze,i),O.groundColor.copy(Ce).lerp(Oe,i),O.intensity=T.lerp(.11,.44,i);let ee=1-.58*i,F=o>.005?o**.78:0,I=o>.01?o**1.55:0,L=.55+.45*I,te=1+L*(.11*Math.sin(l*7.3)+.07*Math.sin(l*13.7+1.1)+.04*Math.sin(l*23.1+2.4)),z=ze((te-.82)/.38),H=.38*F+.62*o;if(at===1){let e=(a*2.2+dt*.45+ct*.35+lt*.35)*ee*(1+c*.22);k.intensity=H*8.8*te*(1-.42*i)+e;let t=ze(H*1.15);qe.copy(ke).lerp(Ae,I),Je.copy(qe).lerp(je,z*(.35+.65*I)),k.color.setHex(0xffa048).lerp(Je,t),k.position.set(T.lerp(-.4,-2.75,t)+.04*L*t*Math.sin(l*9.1),T.lerp(2.15,1.18,t)+.03*L*t*Math.sin(l*11.4+.7),T.lerp(.32,.5,t)+.03*L*t*Math.cos(l*8.3))}else{k.intensity=H*8*te*(1-.45*i),qe.copy(ke).lerp(Ae,I),k.color.copy(qe).lerp(je,z*(.35+.65*I)),k.position.set(-3.22+.04*L*Math.sin(l*9.1),1.04+.03*L*Math.sin(l*11.4+.7),.5+.03*L*Math.cos(l*8.3)),j.intensity=(a*7.8+dt*1.2+H*1.15+ct*1.15+pt*.45)*ee*(1+c*.28);let e=a*.42+lt*.58,t=1+(1-s)*.12;N.intensity=(e*7.8+ft*.65)*ee*t*(1+c*.28)}let re=1-.82*i,ie=ut*.58*re;if(R.opacity=ie,B.visible=ie>.008&&ne.length>0,B.visible){let e=.86+.14*ut;V.rotation.set(-Math.PI*.5,0,0);for(let t=0;t<ne.length;t+=1){let n=ne[t],r=e*(1+.015*Math.sin(l*1.4+t*.9));V.position.set(n.position[0],n.position[1]+.045,n.position[2]),V.scale.set(r,r,1),V.updateMatrix(),B.setMatrixAt(t,V.matrix)}B.instanceMatrix.needsUpdate=!0}ae.opacity=T.lerp(.68,.84,i);let U=T.lerp(1,.36,i),Le=T.lerp(1,.42,i),Re=T.lerp(1,.62,i),Ge=T.lerp(1,.58,i),Ke=1+.13*Math.sin(l*3.1)+.07*Math.sin(l*7.4+.6),Xe=1+.2*Math.sin(l*9.5)+.12*Math.sin(l*17.3+.9),tt=1+.08*Math.sin(l*5.7)+.05*Math.sin(l*12.1+1.4);vt(G.hearth,$(F*3.55*Ke*Re));let gt=o>.01;for(let e=0;e<r.emissives.flames.length;e+=1)r.emissives.flames[e].visible=gt;vt(G.flames,$(I*4.15*Xe*Re),I);let _t=1-.58*c;vt(G.soffit,$(a*3.45*U*_t),a),vt(G.stepLed,$(a*2.85*U),a),vt(G.cove,$(a*2.85*U),a),vt(G.dimmerHalo,$((.32+.68*a)*2.35*Ge),.32+.68*a),vt(G.floorLamp,$(a*2.95*Le),a);let Ht=Math.max(ut*.9,a*.65);vt(G.deckLantern,$(Ht*2.65*tt*U),Ht),vt(G.bollard,$(ut*4.9*U),ut),vt(G.deskLamp,$(ct*3.15*Le),ct),vt(G.bedsideLamp,$(lt*2.95*Le),lt);let Ut=1.85*(.45+.55*a)*T.lerp(1,.58,i);vt(G.atriumPendant,$(T.lerp(.04,Ut,dt)),dt);let Wt=T.lerp(1,.72,i);if(n.espressoBrewing){let e=.5+.5*Math.sin(l*7.2);qe.copy(Me).lerp(Q,e);let t=(1.92+.56*e)*Wt;yt(G.espressoLed,qe,$(t),1)}else n.espressoCupReady?yt(G.espressoLed,Ne,$(1.6*Wt),1):yt(G.espressoLed,Me,$(.9*Wt),.85);vt(G.tubLed,$(T.lerp(2.3,.9,i)*ft),ft),Je.copy(Pe).lerp(Fe,ht);let Gt=T.lerp(2.35,2.55,ht),Kt=T.lerp(1.55,1.75,ht);yt(G.wellnessHalo,Je,$(T.lerp(Gt,Kt,i)*mt),mt);let qt=T.lerp(3,1.15,i);vt(G.stringBulbs,$(T.lerp(.02,qt,pt)),pt);let Yt=2.05+.16*Math.sin(l*5.2+.7)+.09*Math.sin(l*11.7+2.1);vt(G.mantelCandles,$(Yt*T.lerp(1,.52,i)),1),vt(G.sconces,$(T.lerp(2.4,.5,i)*ut),ut),W.update(n,v,y);let Zt=n.pillTakenToday?1+.03*Math.sin(l*1.2):1+.12*Math.sin(l*2.4);Ye.copy(n.pillTakenToday?Be:Ie),yt(G.pillLed,Ye,$((n.pillTakenToday?1.85:2.25)*Zt*Ge));let Qt=1+.1*Math.sin(l*2.2+1);vt(G.weatherRing,$(2.45*Qt*Ge));let $t=n.vinylPlaying===!1?.45:1,en=1+.06*Math.sin(l*2.6+.4);vt(G.vinylLed,$(2.3*$t*en*Ge));let tn=(1-i)*(1-c),nn=(.25+.75*a)*ze(a/.05),rn=Math.min(.05,.044*tn*nn),an=Math.min(.06,.052*tn*(.25+.75*a)*ut);if(oe.uniforms.uSoffitAlpha.value=rn,oe.uniforms.uSconceAlpha.value=an,oe.mesh.visible=rn>.002||an>.002,rt){let e=1-.76*i,t=I*Xe*(1-.56*i),n=ut*e,r=pt*e,o=ut*e*(.35+.65*a),s=dt*(.45+.55*a)*(1-.62*i),c=Ht*tt*e;se.uniforms.uGroupDriveA.value.set(t,n,r,o),se.uniforms.uGroupDriveB.value.set(s,c),se.mesh.visible=t>.01||n>.01||r>.01||o>.01||s>.01||c>.01}else se.mesh.visible&&(se.mesh.visible=!1)},setQuality:Xt,setPerfTier:e=>{ot&&e===it||(it=e,qt())},setRenderMode:Jt,getActivePointLightCount:Yt,requestShadowUpdate:Wt,dispose:()=>{Ht?.removeEventListener?.(`change`,Ut),Ht=null,e.remove(p),e.environment===g.texture&&(e.environment=null),g.dispose(),se.dispose(),oe.dispose(),W.dispose(),v.dispose(),y.dispose(),B.dispose(),L.dispose(),R.dispose(),F.dispose(),U.dispose(),ie.dispose(),ae.dispose(),re.dispose(),S.shadow.map&&(S.shadow.map.dispose(),S.shadow.map=null)}}}var xt=`modulepreload`,St=function(e){return`/home/`+e},Ct={},wt={},Tt=function(e){return e.pathname.endsWith(`.css`)},Et=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Dt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=St(t,n);let r=s(t),i=Tt(r);return Et(Ct,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?wt[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:xt,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete wt[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(wt[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Ot=null,kt=null;function At(){return Ot?Promise.resolve(Ot):(kt||=Dt(()=>import(`./postprocessingVendor-Ch17WAZj.js`).then(e=>(Ot=e,e)),__vite__mapDeps([0,1,2])),kt)}var jt=1.08,Mt=.78,Nt=1.05,Pt=.26,Ft=.62,It=.3,Lt=.48;function Rt(e,t,n){return e===`high`?{multisampling:!t&&n?2:0,bloomEnabled:!0,bloomLevels:5,bloomResolutionScale:.35,luminanceResolutionScale:.5}:e===`balanced`?{multisampling:0,bloomEnabled:!0,bloomLevels:4,bloomResolutionScale:.25,luminanceResolutionScale:.35}:{multisampling:0,bloomEnabled:!1,bloomLevels:0,bloomResolutionScale:.25,luminanceResolutionScale:.25}}function zt(e,t,n,r){let i=e.capabilities.isWebGL2,a=r?.isMobile??!1,o=r?.initialTier??(a?`balanced`:`high`),c=r?.singlePass??!1,l=!1,u=!1,d=r?.exposure??jt,f=r?.bloomIntensity??Mt,p=r?.bloomThreshold??Nt,m=r?.bloomSmoothing??Pt,h=r?.bloomRadius??Ft,g=r?.vignetteOffset??It,_=r?.vignetteDarkness??Lt,v=0,y=0,b=new M,x=Ot,S=null,C=null,w=null,T=null,E=null,D=null,O=null,k=null,A=null,j=!1,N=null,P=()=>{e.toneMapping=c||l||S===null?6:0,e.toneMappingExposure=d},ee=()=>!S||!x?null:A||(O=new x.ToneMappingEffect({mode:x.ToneMappingMode.AGX}),k=new x.VignetteEffect({offset:g,darkness:_}),A=new x.EffectPass(n,O,k),A.renderToScreen=!0,A.enabled=!1,S.addPass(A),A),F=()=>{if(!S||!w||!D)return;let e=Rt(o,a,i);if(S.multisampling!==e.multisampling&&(S.multisampling=e.multisampling),j=e.bloomEnabled,e.bloomEnabled)w.mipmapBlurPass.levels!==e.bloomLevels&&(w.mipmapBlurPass.levels=e.bloomLevels),Math.abs(w.resolution.scale-e.bloomResolutionScale)>.001&&(w.resolution.scale=e.bloomResolutionScale),Math.abs(w.luminancePass.resolution.scale-e.luminanceResolutionScale)>.001&&(w.luminancePass.resolution.scale=e.luminanceResolutionScale),D.enabled=!0,A&&(A.enabled=!1);else{let e=ee();D.enabled=!1,e&&(e.enabled=!0)}},I=r=>{if(u||S)return;x=r;let c=Rt(o,a,i);S=new r.EffectComposer(e,{frameBufferType:s,multisampling:c.multisampling}),S.autoRenderToScreen=!1,C=new r.RenderPass(t,n),C.renderToScreen=!1,w=new r.BloomEffect({mipmapBlur:!0,luminanceThreshold:p,luminanceSmoothing:m,intensity:f,radius:h,levels:c.bloomLevels>0?c.bloomLevels:4,resolutionScale:c.bloomResolutionScale}),w.luminancePass.resolution.scale=c.luminanceResolutionScale,T=new r.ToneMappingEffect({mode:r.ToneMappingMode.AGX}),E=new r.VignetteEffect({offset:g,darkness:_}),D=new r.EffectPass(n,w,T,E),D.renderToScreen=!0,S.addPass(C),S.addPass(D),F(),v>0&&y>0?S.setSize(v,y,!1):(e.getSize(b),b.x>0&&b.y>0&&S.setSize(Math.floor(b.x),Math.floor(b.y),!1)),P()},L=()=>u||c||l?Promise.resolve():S?(F(),P(),Promise.resolve()):Ot?(I(Ot),Promise.resolve()):(N||=At().then(e=>{N=null,u||c||l?P():I(e)}).catch(e=>{N=null,console.warn(`[postprocessing] Failed to lazy-load postprocessing module:`,e),P()}),N);P(),c||L();let te=()=>u||c||l?Promise.resolve():L(),R=(e,t)=>{if(u)return;let n=t??a;o=e,a=n,S&&F()};return{get composer(){return S},get bloomEffect(){return w},get toneMappingEffect(){return T},get vignetteEffect(){return E},ensureReady:te,render:r=>{u||(c||l||!S?e.render(t,n):S.render(r))},resize:(e,t)=>{if(u)return;let n=Math.max(1,Math.floor(e)),r=Math.max(1,Math.floor(t));v=n,y=r,S&&S.setSize(n,r,!1)},setTuning:t=>{t.exposure!==void 0&&(d=t.exposure,e.toneMappingExposure=d),t.bloomIntensity!==void 0&&(f=t.bloomIntensity,w&&(w.intensity=f)),t.bloomThreshold!==void 0&&(p=t.bloomThreshold,w&&(w.luminanceMaterial.threshold=p)),t.bloomSmoothing!==void 0&&(m=t.bloomSmoothing,w&&(w.luminanceMaterial.smoothing=m)),t.bloomRadius!==void 0&&(h=t.bloomRadius,w&&(w.mipmapBlurPass.radius=h)),t.vignetteOffset!==void 0&&(g=t.vignetteOffset,E&&(E.offset=g),k&&(k.offset=g)),t.vignetteDarkness!==void 0&&(_=t.vignetteDarkness,E&&(E.darkness=_),k&&(k.darkness=_))},setQuality:R,setPerfTier:R,getQuality:()=>o,getPerfTier:()=>o,getBloomLevels:()=>c||l||!S||!j||!w?0:w.mipmapBlurPass.levels,isBloomEnabled:()=>!c&&!l&&S!==null&&j,setSinglePass:e=>{u||(c=e,!c&&!l&&L(),P())},isSinglePass:()=>c,setBypass:e=>{u||(l=e,!c&&!l&&L(),P())},isBypassed:()=>c||l,dispose:()=>{u||(u=!0,w?.dispose(),T?.dispose(),E?.dispose(),D?.dispose(),O?.dispose(),k?.dispose(),A?.dispose(),C?.dispose(),S?.dispose(),w=null,T=null,E=null,D=null,O=null,k=null,A=null,C=null,S=null)}}}var Bt=240,Vt=90,Ht=210,Ut=650,Wt=14,Gt=40,Kt=24,$=52,qt=28,Jt=14,Yt=90,Xt=new D(-9,0,-8.5),Zt=new D(18,11,17),Qt=.14;function $t(){let e=H.floors.groundCabin.box,t=re.living.box3,n=H.floors.loftMezzanine.footprint,r=H.floors.upperRoofTerrace.box,i=H.chimney.flueBox,a=H.roof.slopePlane,o=H.roof.plates.find(e=>e.id===`Roof_Wellness_Canopy`)?.flatYMax??H.loftFloorY+.08;return{uRoofParams:{value:new j(a.referenceZ,a.soffitBaseY,a.slopePerMeterZ,a.thickness)},uExclGroundMin:{value:new D(e.min[0]-Qt,-.25,e.min[2]-Qt)},uExclGroundMax:{value:new D(e.max[0]+Qt,o+.04,e.max[2]+Qt)},uExclAtriumMin:{value:new D(t.min[0]-Qt,H.groundCeilingY,r.max[2]-Qt)},uExclAtriumMaxXZ:{value:new M(t.max[0]+Qt,t.max[2]+Qt)},uExclLoftMin:{value:new D(n.min[0]-Qt,n.min[1],n.min[2]-Qt)},uExclLoftMaxXZ:{value:new M(n.max[0]+Qt,n.max[2]+Qt)},uExclFlueMin:{value:new D(i.min[0]-.08,.28,i.min[2]-.08)},uExclFlueMax:{value:new D(i.max[0]+.08,i.max[1]+.05,i.max[2]+.08)}}}var en=`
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
`,tn=`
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
`,nn=`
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
`;function rn(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function an(e){return e<0?0:e>1?1:e}function on(e,t,n){let r=an((n-e)/(t-e));return r*r*(3-2*r)}function sn(e,t,n=.2,r=.85){let i=(e%4+4)%4,a=Math.abs(i-t);a>2&&(a=4-a);let o=an((a-n)/(r-n));return 1-o*o*(3-2*o)}function cn(e,t,n,r){let i=new c(t.clone(),n);e.boundingSphere=i,e.boundingBox=new O(new D(t.x-n,t.y-n,t.z-n),new D(t.x+n,t.y+n,t.z+n)),r&&(r.boundingSphere=i.clone(),r.boundingBox=e.boundingBox.clone())}function ln(e,t){let n=new v;for(let r=0;r<t;r++)e.setMatrixAt(r,n);e.instanceMatrix.needsUpdate=!0}function un(){let e=new Float32Array([0,-.036,.003,-.02,-.012,-.004,.02,-.012,-.004,0,.002,.007,-.027,.016,-.005,.027,.016,-.005,-.013,.038,.002,0,.028,.004,.013,.038,.002]),t=new Float32Array([.5,0,.15,.32,.85,.32,.5,.52,0,.7,1,.7,.26,1,.5,.86,.74,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,4,3,7,3,5,7,4,7,6,7,5,8]),r=new w;return r.setAttribute(`position`,new g(e,3)),r.setAttribute(`uv`,new g(t,2)),r.setIndex(new g(n,1)),r.computeVertexNormals(),r}function dn(){let e=new Float32Array([0,-.052,.004,-.062,-.006,-.008,.062,-.006,-.008,0,-.008,.009,-.022,.016,.002,.022,.016,.002,0,.024,.007,0,.068,-.007]),t=new Float32Array([.5,0,0,.38,1,.38,.5,.36,.32,.56,.68,.56,.5,.63,.5,1]),n=new Uint16Array([0,3,1,0,2,3,1,3,4,3,2,5,3,6,4,3,5,6,4,6,7,6,5,7]),r=new w;return r.setAttribute(`position`,new g(e,3)),r.setAttribute(`uv`,new g(t,2)),r.setIndex(new g(n,1)),r.computeVertexNormals(),r}function fn(){let e=new Float32Array(120),t=new Float32Array(80),n=[],r=0,i=0;for(let n=0;n<=7;n++){let a=n/7,o=(.35+.78*Math.sin(a*Math.PI*.85+.12))*(1-.72*a**1.7);for(let n=0;n<=4;n++){let s=n/4,c=(s-.5)*o,l=-.14*(c*c*4)+.04*Math.sin(a*Math.PI);e[r++]=c,e[r++]=a,e[r++]=l,t[i++]=s,t[i++]=a}}for(let e=0;e<7;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new w;return a.setAttribute(`position`,new g(e,3)),a.setAttribute(`uv`,new g(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function pn(){let e=new Float32Array(135),t=new Float32Array(90),n=[],r=0,i=0;for(let n=0;n<=8;n++){let a=n/8;for(let n=0;n<=4;n++){let o=n/4;e[r++]=o-.5,e[r++]=a,e[r++]=0,t[i++]=o,t[i++]=a}}for(let e=0;e<8;e++)for(let t=0;t<4;t++){let r=e*5+t,i=r+1,a=(e+1)*5+t,o=a+1;n.push(r,i,a,i,o,a)}let a=new w;return a.setAttribute(`position`,new g(e,3)),a.setAttribute(`uv`,new g(t,2)),a.setIndex(n),a.computeVertexNormals(),a}function mn(e){let t=rn(104729),n=un(),r=new Float32Array(720),a=new Float32Array(960),o=new Float32Array(960),s=H.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Bt;e++){let n,i,c;if(e<Math.floor(Bt*.35)&&s.length>0){let r=s[e%s.length],a=t()*Math.PI*2,o=t()*(r.crownRadius+1.8);n=r.position[0]+Math.cos(a)*o,c=r.position[2]+Math.sin(a)*o,i=.6+t()*(r.height+2.5)}else n=-8.4+t()*16.8,c=-7.8+t()*15.6,i=t()*10.4;r[e*3]=n,r[e*3+1]=i,r[e*3+2]=c,a[e*4]=t(),a[e*4+1]=.28+t()*.26,a[e*4+2]=.65+t()*.85,a[e*4+3]=1.2+t()*1.6,o[e*4]=.45+t()*.72,o[e*4+1]=.35+t()*.62,o[e*4+2]=.96+t()*.72,o[e*4+3]=t()}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(a,4)),n.setAttribute(`aDrift`,new p(o,4));let c=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSpringWeight:e.uSpringWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSpringWeight;

      ${en}
      ${tn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),l=new i(n,c,Bt);return l.name=`Particles_Spring_Petals`,l.renderOrder=10,ln(l,Bt),cn(n,new D(0,5.2,0),17.5,l),{mesh:l,geometry:n,material:c}}function hn(e){let n=rn(229937),r=new w,i=new Float32Array(270),a=new Float32Array(360),o=new Float32Array(360),s=H.trees,c=H.shrubs;for(let e=0;e<Vt;e++){let t,r,l;if(e<42){let i=s[e%s.length],a=n()*Math.PI*2,o=.55+n()*(i.crownRadius*1.15);t=i.position[0]+Math.cos(a)*o,l=i.position[2]+Math.sin(a)*o,r=.65+n()*Math.min(i.height*.68,3.8)}else if(e<74){let i=c[(e-42)%c.length],a=n()*Math.PI*2,o=.25+n()*(i.radius+.95);t=i.position[0]+Math.cos(a)*o,l=i.position[2]+Math.sin(a)*o,r=.35+n()*(i.height+1.15)}else{let i=e%3;i===0?(t=-6.6+n()*13.2,l=4.2+n()*2.8):i===1?(t=5.4+n()*2,l=-4.2+n()*8.4):(t=-7.2+n()*2,l=-4.2+n()*8.4),r=.45+n()*1.9}t=Math.max(-7.5,Math.min(7.5,t)),l=Math.max(-7,Math.min(7,l)),i[e*3]=t,i[e*3+1]=r,i[e*3+2]=l,a[e*4]=.35+n()*.78,a[e*4+1]=.18+n()*.44,a[e*4+2]=.35+n()*.78,a[e*4+3]=.28+n()*.42,o[e*4]=n()*Math.PI*2,o[e*4+1]=.95+n()*1.45,o[e*4+2]=12+n()*8,o[e*4+3]=n()}r.setAttribute(`position`,new g(i,3)),r.setAttribute(`aOrbit`,new g(a,4)),r.setAttribute(`aPulse`,new g(o,4)),cn(r,new D(0,2.2,0),14);let l=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSummerWeight:e.uSummerWeight,uPixelRatio:e.uPixelRatio,...e.exclusion},vertexShader:`
      attribute vec4 aOrbit;
      attribute vec4 aPulse;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uSummerWeight;
      uniform float uPixelRatio;

      ${en}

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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),d=new t(r,l);return d.name=`Particles_Summer_Fireflies`,d.renderOrder=14,{points:d,geometry:r,material:l}}function gn(e){let t=rn(389117),n=dn(),r=new Float32Array(630),a=new Float32Array(840),o=new Float32Array(840),s=new Float32Array(630),c=[new E(`#d86c1c`),new E(`#b12418`),new E(`#e6a227`),new E(`#943916`),new E(`#d64718`)],l=new E,d=H.trees.filter(e=>e.species!==`pine`);for(let e=0;e<Ht;e++){let n,i,u;if(e<Math.floor(Ht*.36)&&d.length>0){let r=d[e%d.length],a=t()*Math.PI*2,o=t()*(r.crownRadius+2.1);n=r.position[0]+Math.cos(a)*o,u=r.position[2]+Math.sin(a)*o,i=.5+t()*(r.height+2.8)}else n=-8.5+t()*17,u=-7.9+t()*15.8,i=t()*10.4;r[e*3]=n,r[e*3+1]=i,r[e*3+2]=u,a[e*4]=t(),a[e*4+1]=.38+t()*.34,a[e*4+2]=.62+t()*.72,a[e*4+3]=1.05+t()*1.45,o[e*4]=.55+t()*.92,o[e*4+1]=.35+t()*.65,o[e*4+2]=.75+t()*.62,o[e*4+3]=t()*Math.PI*2;let f=c[Math.floor(t()*c.length)],p=c[Math.floor(t()*c.length)];l.copy(f).lerp(p,t()*.45),s[e*3]=l.r,s[e*3+1]=l.g,s[e*3+2]=l.b}n.setAttribute(`aAnchor`,new p(r,3)),n.setAttribute(`aPhase`,new p(a,4)),n.setAttribute(`aDrift`,new p(o,4)),n.setAttribute(`aColor`,new p(s,3));let f=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uAutumnWeight:e.uAutumnWeight,...e.exclusion},vertexShader:`
      attribute vec3 aAnchor;
      attribute vec4 aPhase;
      attribute vec4 aDrift;
      attribute vec3 aColor;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uAutumnWeight;

      ${en}
      ${tn}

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
    `,transparent:!0,depthWrite:!1,side:2,toneMapped:!0}),m=new i(n,f,Ht);return m.name=`Particles_Autumn_Leaves`,m.renderOrder=11,ln(m,Ht),cn(n,new D(0,5.2,0),17.5,m),{mesh:m,geometry:n,material:f}}function _n(e){let n=rn(541063),r=new w,i=new Float32Array(Ut*3),a=new Float32Array(Ut*4);for(let e=0;e<Ut;e++)i[e*3]=Xt.x+n()*Zt.x,i[e*3+1]=Xt.y+n()*Zt.y,i[e*3+2]=Xt.z+n()*Zt.z,a[e*4]=.62+n()*.72,a[e*4+1]=n()*Math.PI*2,a[e*4+2]=.22+n()*.54,a[e*4+3]=5+n()*8.5;r.setAttribute(`position`,new g(i,3)),r.setAttribute(`aSnow`,new g(a,4)),cn(r,new D(0,5.5,0),18);let o=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uPixelRatio:e.uPixelRatio,uVolMin:{value:Xt},uVolSize:{value:Zt},...e.exclusion},vertexShader:`
      attribute vec4 aSnow;

      uniform float uMotionTime;
      uniform float uDayFactor;
      uniform float uReducedMotion;
      uniform float uWinterWeight;
      uniform float uPixelRatio;
      uniform vec3 uVolMin;
      uniform vec3 uVolSize;

      ${en}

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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),s=new t(r,o);return s.name=`Particles_Winter_Snow`,s.renderOrder=12,{points:s,geometry:r,material:o}}function vn(e){let n=rn(777313),r=H.chimney.fireboxBox,a=B.Prop_Fireplace.animation.pivot,s=new D(a[0]-.02,r.min[1]+.11,.5*(r.min[2]+r.max[2])),c=new o;c.name=`Particles_Fireplace_Group`,c.position.copy(s);let l=fn(),d=new Float32Array(42),f=new Float32Array(56),m=new Float32Array(42),h=[[0,0,0,.16,.42,8],[.01,0,0,.15,.39,72],[-.01,0,.01,.14,.37,134],[.03,.01,-.07,.13,.34,24],[-.03,.01,.07,.13,.35,-36],[.04,0,.06,.12,.3,58],[-.04,.01,-.06,.12,.32,112],[.02,.02,-.13,.11,.27,-18],[-.02,.02,.13,.11,.28,42],[.06,-.01,-.02,.11,.26,92],[-.06,.01,.02,.12,.31,-64],[0,.03,-.04,.1,.38,152],[-.01,.03,.04,.1,.36,-84],[.05,0,.11,.09,.23,18]];for(let e=0;e<Wt;e++){let t=h[e];d[e*3]=t[0],d[e*3+1]=t[1],d[e*3+2]=t[2],f[e*4]=t[3],f[e*4+1]=t[4],f[e*4+2]=t[5]*Math.PI/180,f[e*4+3]=n()*Math.PI*2,m[e*3]=-.022-n()*.022,m[e*3+1]=(n()-.5)*.035,m[e*3+2]=4.6+n()*2.8}l.setAttribute(`aFlameOffset`,new p(d,3)),l.setAttribute(`aFlameSpec`,new p(f,4)),l.setAttribute(`aFlameCurve`,new p(m,3));let _=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity},vertexShader:`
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

      ${nn}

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
    `,transparent:!0,depthWrite:!1,blending:2,side:2,toneMapped:!1}),v=new i(l,_,Wt);v.name=`Particles_Fireplace_Flames`,v.renderOrder=15,ln(v,Wt),cn(l,new D(0,.28,0),2.2,v),c.add(v);let y=new w,b=new Float32Array(120),x=new Float32Array(160),S=new Float32Array(120);for(let e=0;e<Gt;e++)b[e*3]=(n()-.5)*.22,b[e*3+1]=n()*.04,b[e*3+2]=(n()-.5)*.36,x[e*4]=n(),x[e*4+1]=.42+n()*.52,x[e*4+2]=.025+n()*.055,x[e*4+3]=3.2+n()*4.2,S[e*3]=3.5+n()*4.5,S[e*3+1]=-.04-n()*.05,S[e*3+2]=(n()-.5)*.08;y.setAttribute(`position`,new g(b,3)),y.setAttribute(`aSpark`,new g(x,4)),y.setAttribute(`aSparkDir`,new g(S,3)),cn(y,new D(0,.3,0),2.2);let C=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),T=new t(y,C);T.name=`Particles_Fireplace_Sparks`,T.renderOrder=16,c.add(T);let E=new w,O=new Float32Array(72),k=new Float32Array(96);for(let e=0;e<Kt;e++){let t=e/Kt*Math.PI*2+n()*.4,r=Math.sqrt(n());O[e*3]=Math.cos(t)*r*.13,O[e*3+1]=-.015+n()*.068,O[e*3+2]=Math.sin(t)*r*.21,k[e*4]=n()*Math.PI*2,k[e*4+1]=1.4+n()*2,k[e*4+2]=6+n()*6.5,k[e*4+3]=n()}E.setAttribute(`position`,new g(O,3)),E.setAttribute(`aCoal`,new g(k,4)),cn(E,new D(0,.04,0),1.8);let A=new u({uniforms:{uMotionTime:e.uMotionTime,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),j=new t(E,A);return j.name=`Particles_Fireplace_Embers`,j.renderOrder=14,c.add(j),{group:c,flameMesh:v,sparkPoints:T,coalPoints:j,geometries:[l,y,E],materials:[_,C,A]}}function yn(e){let t=rn(918273),n=H.chimney.smokeOrigin,r=new F(.19,1),a=new Float32Array(208),o=new Float32Array(156);for(let e=0;e<$;e++){let n=(e+t()*.85)/$;a[e*4]=n,a[e*4+1]=.095+t()*.038,a[e*4+2]=.82+t()*.56,a[e*4+3]=t()*Math.PI*2,o[e*3]=(t()-.5)*.22,o[e*3+1]=(t()-.5)*.28,o[e*3+2]=t()*Math.PI*2}r.setAttribute(`aSmoke`,new p(a,4)),r.setAttribute(`aNozzle`,new p(o,3));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uSmokeIntensity:e.uSmokeIntensity},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,toneMapped:!0}),c=new i(r,s,$);return c.name=`Particles_Chimney_Smoke`,c.position.set(n[0],n[1],n[2]),c.renderOrder=13,ln(c,$),cn(r,new D(.9,2.8,-.5),9.5,c),{mesh:c,geometry:r,material:s}}function bn(e){return{material:new u({name:`Mat_Terrace_Tub_Water_Shader`,uniforms:{uTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uWinterWeight:e.uWinterWeight,uTubActive:e.uTubActive},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!1})}}function xn(e){let t=rn(613921),n=B.Prop_Terrace_Tub.animation.pivot,r=new D(n[0],3.84,n[2]),a=new F(.145,2),o=new Float32Array(112),s=new Float32Array(112);for(let e=0;e<qt;e++){let n=(e+t()*.82)/qt;o[e*4]=n,o[e*4+1]=.18+t()*.085,o[e*4+2]=.72+t()*.46,o[e*4+3]=t()*Math.PI*2;let r=e/qt*Math.PI*2+(t()-.5)*.45,i=(.14+.86*Math.sqrt(t()))*.36;s[e*4]=Math.cos(r)*i,s[e*4+1]=Math.sin(r)*i,s[e*4+2]=.065+t()*.065,s[e*4+3]=t()*Math.PI*2}a.setAttribute(`aSteam`,new p(o,4)),a.setAttribute(`aRing`,new p(s,4));let c=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uTubActive:e.uTubActive,uTubSteamBoost:e.uTubSteamBoost},vertexShader:`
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

      ${nn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:0,toneMapped:!0}),l=new i(a,c,qt);return l.name=`Particles_Tub_Steam`,l.position.copy(r),l.renderOrder=13,ln(l,qt),cn(a,new D(.05,.45,0),1.8,l),{mesh:l,geometry:a,material:c}}function Sn(e){let t=rn(824519),n=new D(-1.62,1.15,-2.62),r=pn(),a=new Float32Array(56),o=new Float32Array(56);for(let e=0;e<Jt;e++){let n=(e+t()*.78)/Jt;a[e*4]=n,a[e*4+1]=.28+t()*.14,a[e*4+2]=.048+t()*.03,a[e*4+3]=.11+t()*.065;let r=e/Jt*Math.PI*2+t()*.6,i=Math.sqrt(t())*.045;o[e*4]=Math.cos(r)*i,o[e*4+1]=Math.sin(r)*i,o[e*4+2]=2.6+t()*1.6,o[e*4+3]=t()*Math.PI*2}r.setAttribute(`aWisp`,new p(a,4)),r.setAttribute(`aCurl`,new p(o,4));let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uEspressoSteam:e.uEspressoSteam},vertexShader:`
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

      ${nn}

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
    `,transparent:!0,depthWrite:!1,blending:1,side:2,toneMapped:!0}),c=new i(r,s,Jt);return c.name=`Particles_Espresso_Steam`,c.position.copy(n),c.renderOrder=14,ln(c,Jt),cn(r,new D(0,.22,0),.75,c),{mesh:c,geometry:r,material:s}}function Cn(e){let n=rn(947381),r=new w,i=new Float32Array(270),a=new Float32Array(360),o=new Float32Array(360);for(let e=0;e<Yt;e++){let t=e%5!=1&&e%5!=3,r,s,c;t?(r=-3.6+n()*3.9,c=-2.4+n()*4,s=r<-1.35&&c<-.15?.8+n()*2.05:.8+n()*3.6):(r=.9+n()*2.9,c=-2.5+n()*3.9,s=c>.25||n()<.52?1+n()*1.85:3.55+n()*1.45),i[e*3]=r,i[e*3+1]=s,i[e*3+2]=c,a[e*4]=.08+n()*.14,a[e*4+1]=.06+n()*.12,a[e*4+2]=.08+n()*.14,a[e*4+3]=.18+n()*.26,o[e*4]=n()*Math.PI*2,o[e*4+1]=.55+n()*1.05,o[e*4+2]=n(),o[e*4+3]=2.1+n()*2.3}r.setAttribute(`position`,new g(i,3)),r.setAttribute(`aDrift`,new g(a,4)),r.setAttribute(`aMote`,new g(o,4)),cn(r,new D(0,2.8,-.5),7.5);let s=new u({uniforms:{uMotionTime:e.uMotionTime,uDayFactor:e.uDayFactor,uReducedMotion:e.uReducedMotion,uHearthIntensity:e.uHearthIntensity,uDustVisibility:e.uDustVisibility,uPixelRatio:e.uPixelRatio},vertexShader:`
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
    `,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),c=new t(r,s);return c.name=`Particles_Interior_Dust`,c.renderOrder=9,{points:c,geometry:r,material:s}}function wn(e){let t=new o;t.name=`Season_Particles_Root`;let n=$t(),r={uMotionTime:{value:0},uDayFactor:{value:0},uReducedMotion:{value:0},uSpringWeight:{value:0},uSummerWeight:{value:0},uAutumnWeight:{value:1},uWinterWeight:{value:0},uHearthIntensity:{value:1},uSmokeIntensity:{value:1},uTubActive:{value:1},uTubSteamBoost:{value:1.55},uEspressoSteam:{value:0},uDustVisibility:{value:.18},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1},exclusion:n},i=mn(r),a=hn(r),s=gn(r),c=_n(r),l=vn(r),u=yn(r),d=bn(r),f=xn(r),p=Sn(r),m=Cn(r);t.add(i.mesh,a.points,s.mesh,c.points,l.group,u.mesh,f.mesh,p.mesh,m.points);let h=null,g=null,_=e=>{e!==h&&(h&&g&&h.material===d.material&&(h.material=g),h=null,g=null,e&&(h=e,g=e.material,e.material=d.material,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=1))};e?.terraceTubWater&&_(e.terraceTubWater);let v=!1,y=0,b=0,x=1,S=0,C=0,w=1,T=0,E=.18;return{group:t,update:e=>{let t=!!e.reducedMotion,n=t?.04:1,o=+!!t,d=e.hearthStage===void 0?e.fireplaceOn:e.hearthStage>0,h=e.hearthStage===2?1:e.hearthStage===1?.45:0,g=an(e.hearthIntensity),_=d?g>.001?g:h:0,D=e.terraceTubOn===!1?0:1,O=an(Math.max(e.espressoBrewing?.9:0,e.espressoSteamLevel??0)),k=on(.2,.72,an(e.cutawayFactor??0)),A=Math.max(+!!e.isInterior,k),j=!!e.isMobile,M=(.18+.82*A)*(j?.85:1);if(!v)v=!0,y=e.time,b=e.time,x=n,S=o,C=_,w=D,T=O,E=M;else{let t=e.dt>0?e.dt:Math.max(0,e.time-y),r=Math.min(Math.max(t,0),.1);if(y=e.time,r>0){let e=1-Math.exp(-r*6);if(x+=(n-x)*e,S+=(o-S)*e,b+=r*x,d){let e=1-Math.exp(-r*10);C+=(_-C)*e}else{let e=1-Math.exp(-r*5);C+=(0-C)*e,g<C&&(C=g),C<.002&&(C=0)}let t=1-Math.exp(-r*4.5);w+=(D-w)*t,D===0&&w<.002&&(w=0);let i=O>T?4.5:2.6,a=1-Math.exp(-r*i);T+=(O-T)*a,O===0&&T<.002&&(T=0);let s=1-Math.exp(-r*5);E+=(M-E)*s}else x=n,S=o,C=_,w=D,T=O,E=M}let N=sn(e.seasonValue,0),P=sn(e.seasonValue,1),ee=sn(e.seasonValue,2),F=sn(e.seasonValue,3),I=an(e.chimneySmokeIntensity),L=1+.55*an(ee+F);r.uMotionTime.value=b,r.uDayFactor.value=an(e.dayFactor),r.uReducedMotion.value=S,r.uSpringWeight.value=N,r.uSummerWeight.value=P,r.uAutumnWeight.value=ee,r.uWinterWeight.value=F,r.uHearthIntensity.value=C,r.uSmokeIntensity.value=I,r.uTubActive.value=w,r.uTubSteamBoost.value=L,r.uEspressoSteam.value=T,r.uDustVisibility.value=E,r.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,2):1;let te=j?Math.round(Yt*.5):Yt;m.geometry.drawRange.count!==te&&m.geometry.setDrawRange(0,te),i.mesh.visible=N>.002,a.points.visible=P>.002,s.mesh.visible=ee>.002,c.points.visible=F>.002,l.group.visible=C>.002,u.mesh.visible=I>.002,f.mesh.visible=w>.002,p.mesh.visible=T>.002,m.points.visible=E>.002},bindTerraceTubWater:_,dispose:()=>{_(null),d.material.dispose(),i.geometry.dispose(),i.material.dispose(),a.geometry.dispose(),a.material.dispose(),s.geometry.dispose(),s.material.dispose(),c.geometry.dispose(),c.material.dispose();for(let e of l.geometries)e.dispose();for(let e of l.materials)e.dispose();u.geometry.dispose(),u.material.dispose(),f.geometry.dispose(),f.material.dispose(),p.geometry.dispose(),p.material.dispose(),m.geometry.dispose(),m.material.dispose()}}}var Tn=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FHong_Kong`;function En(e,t=!0){let n=Number.isFinite(e)?Math.round(e):2;switch(n){case 0:return{code:n,labelEn:t?`Clear Sky`:`Clear Night`,labelZh:t?`晴朗`:`晴夜`,iconKey:t?`clear-day`:`clear-night`};case 1:return{code:n,labelEn:t?`Mainly Clear`:`Mostly Clear`,labelZh:`大致天晴`,iconKey:t?`clear-day`:`clear-night`};case 2:return{code:n,labelEn:`Partly Cloudy`,labelZh:`部分多雲`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`};case 3:return{code:n,labelEn:`Overcast`,labelZh:`多雲`,iconKey:`cloudy`};case 45:case 48:return{code:n,labelEn:`Foggy Mist`,labelZh:`薄霧`,iconKey:`fog`};case 51:case 53:case 55:return{code:n,labelEn:`Light Drizzle`,labelZh:`微雨`,iconKey:`drizzle`};case 56:case 57:return{code:n,labelEn:`Freezing Drizzle`,labelZh:`凍毛雨`,iconKey:`sleet`};case 61:return{code:n,labelEn:`Light Rain`,labelZh:`小雨`,iconKey:`rain`};case 63:return{code:n,labelEn:`Moderate Rain`,labelZh:`中雨`,iconKey:`rain`};case 65:return{code:n,labelEn:`Heavy Rain`,labelZh:`大雨`,iconKey:`rain`};case 66:case 67:return{code:n,labelEn:`Freezing Rain`,labelZh:`凍雨`,iconKey:`sleet`};case 71:case 73:case 75:case 77:return{code:n,labelEn:`Snowfall`,labelZh:`降雪`,iconKey:`snow`};case 80:case 81:case 82:return{code:n,labelEn:`Rain Showers`,labelZh:`驟雨`,iconKey:`showers`};case 85:case 86:return{code:n,labelEn:`Snow Showers`,labelZh:`陣雪`,iconKey:`snow`};case 95:return{code:n,labelEn:`Thunderstorm`,labelZh:`雷暴`,iconKey:`thunderstorm`};case 96:case 99:return{code:n,labelEn:`Storm & Hail`,labelZh:`雷暴伴雹`,iconKey:`thunderstorm`};default:return{code:n,labelEn:`Fair Weather`,labelZh:`天色平穩`,iconKey:t?`partly-cloudy-day`:`partly-cloudy-night`}}}function Dn(e=new Date){return U(e)}function On(e=new Date){try{let t=new Intl.DateTimeFormat(`en-US`,{hour:`numeric`,hour12:!1,timeZone:`Asia/Hong_Kong`}).format(e),n=Number.parseInt(t,10);if(Number.isFinite(n))return n>=6&&n<18}catch{}let t=e.getHours();return t>=6&&t<18}function kn(e,t){let n=Dn(t?.date);return e.setSeason(n,{autoSynced:!0}),t?.syncDayNight&&An(e),n}function An(e){let t=e.getState().weather,n=(t.source===`open-meteo`?t.isDay:On())?`day`:`night`;return e.setTimeOfDay(n),n}function jn(e){let t=e.getState(),n=t.weather;if(n.source===`open-meteo`&&n.fetchedAt!==null)return n;let r=t.timeOfDay===`day`,i=En(2,r);return{source:`fallback`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:t.areas.deck.tempC,humidityPct:t.areas.deck.humidityPct,weatherCode:i.code,isDay:r,fetchedAt:null,conditionEn:i.labelEn,conditionZh:i.labelZh,iconKey:i.iconKey}}async function Mn(e,t){if(typeof fetch!=`function`){let t=jn(e);return e.setState({weather:t}),t}let n=t?.timeoutMs??5e3,r=new AbortController,i=t?.signal,a=()=>{r.abort()};i&&(i.aborted?r.abort():i.addEventListener(`abort`,a,{once:!0}));let o=setTimeout(()=>{r.abort()},n);try{let n=await fetch(Tn,{method:`GET`,signal:r.signal,headers:{Accept:`application/json`}});if(!n.ok)throw Error(`Open-Meteo HTTP ${n.status}`);let i=(await n.json())?.current,a=i?.temperature_2m,o=i?.relative_humidity_2m,s=i?.weather_code,c=i?.is_day;if(typeof a!=`number`||!Number.isFinite(a)||a<-50||a>60)throw Error(`Invalid Open-Meteo temperature`);let l=Math.round(a*10)/10,u=typeof o==`number`&&Number.isFinite(o)?Math.round(Math.min(100,Math.max(0,o))):e.getState().areas.deck.humidityPct,d=typeof s==`number`&&Number.isFinite(s)?Math.round(s):2,f=c===1||c===!0,p=En(d,f),m={source:`open-meteo`,locationEn:`Hong Kong`,locationZh:`香港`,tempC:l,humidityPct:u,weatherCode:d,isDay:f,fetchedAt:Date.now(),conditionEn:p.labelEn,conditionZh:p.labelZh,iconKey:p.iconKey},h=e.getState(),g=t?.syncSeason||h.seasonAutoSynced||h.weather.fetchedAt===null;return e.setState({weather:m,...g?{areas:{...h.areas,deck:{...h.areas.deck,tempC:l,humidityPct:u}}}:{}}),t?.syncSeason?kn(e,{syncDayNight:t.syncDayNight}):t?.syncDayNight&&An(e),m}catch{let t=jn(e);return e.setState({weather:t}),t}finally{clearTimeout(o),i&&i.removeEventListener(`abort`,a)}}function Nn(e,t){let n=t?.intervalMs??9e5,r=null,i=!1,a=()=>{i||(r?.abort(),r=new AbortController,Mn(e,{timeoutMs:t?.timeoutMs,syncSeason:t?.syncSeason,syncDayNight:t?.syncDayNight,signal:r.signal}))};a();let o=typeof window<`u`?window.setInterval(()=>{typeof document<`u`&&document.hidden||a()},n):null,s=()=>{if(typeof document>`u`||document.hidden||i)return;let t=e.getState().weather.fetchedAt;(t===null||Date.now()-t>=n)&&a()};return typeof document<`u`&&document.addEventListener(`visibilitychange`,s),()=>{i=!0,r?.abort(),r=null,o!==null&&typeof window<`u`&&window.clearInterval(o),typeof document<`u`&&document.removeEventListener(`visibilitychange`,s)}}var Pn=72,Fn=120,In=1.4,Ln=.25,Rn=1.25,zn=.32,Bn=.65,Vn=1.15,Hn=.9,Un=36,Wn=44,Gn=-16,Kn=16,qn=.2,Jn=6.5,Yn=-15,Xn=15,Zn=.055,Qn=2,$n=44,er=.22,tr=1.47,nr=.72,rr=.88,ir=.85,ar=.62,or=.74,sr=.72,cr=.8,lr=.5,ur=8.5,dr=.12,fr=.1,pr=.04,mr=.032,hr=.16,gr=4.4,_r=3.2,vr=1.6,yr=1e-4,br=1e-6,xr=.22,Sr=84,Cr=[{pos:[20.5,14.5,22],target:[0,1.8,0],speedScale:1,fov:40,chapter:`panorama`},{pos:[1.4,6,19.6],target:[-1.6,1.75,12.2],speedScale:.94,fov:41.5,chapter:`torii_vending`},{pos:[-2.1,2.35,16.4],target:[-2.1,1.7,12.4],speedScale:.78,fov:43.5,chapter:`torii_vending`},{pos:[2.1,1.9,13.6],target:[3.4,1.35,10.6],speedScale:.76,fov:43.5,chapter:`torii_vending`},{pos:[8,2.65,10.1],target:[10.6,.72,5.1],speedScale:.84,fov:43.5,chapter:`tea_zen`},{pos:[9.6,2.35,7.6],target:[13.4,1.5,5.2],speedScale:.76,fov:44,chapter:`tea_zen`},{pos:[10,3.2,1],target:[12.2,.42,-2.8],speedScale:.78,fov:43.5,chapter:`tea_zen`},{pos:[10.8,3.05,-5.4],target:[11.4,1.75,-11.6],speedScale:.76,fov:44,chapter:`inari_shrine`},{pos:[1.2,8.8,-10.5],target:[-1.8,2.1,-5.8],speedScale:1.05,fov:41,chapter:`inari_shrine`},{pos:[-10.8,3.5,-7.6],target:[-12.6,1.1,-10.8],speedScale:.78,fov:44,chapter:`onsen_bamboo`},{pos:[-11.6,8.8,.2],target:[-11.4,1.6,-1.2],speedScale:1.02,fov:42,chapter:`onsen_bamboo`},{pos:[-9.4,2.1,12.4],target:[-11.8,1.15,10.2],speedScale:.78,fov:43.5,chapter:`torii_vending`},{pos:[-8.6,4.5,9.4],target:[-.8,2.2,.5],speedScale:.86,fov:42,chapter:`nordic_cabin`},{pos:[9.5,5.2,8.8],target:[.2,2.3,0],speedScale:.9,fov:41.5,chapter:`nordic_cabin`}],wr={panorama:{pos:[21,15.2,22.4],target:[0,1.8,0],fov:40,resumeAutoFly:!0,portraitDistanceBoost:dr},torii_vending:{pos:[.2,2.3,16.2],target:[.6,1.55,11.2],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06},tea_zen:{pos:[7.8,3,7.2],target:[13.2,1.4,3.6],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06},inari_shrine:{pos:[10.8,2.95,-5.6],target:[11.2,1.7,-11.8],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06},onsen_bamboo:{pos:[-8.6,3.2,-6.8],target:[-12.6,1.1,-10.8],fov:44,resumeAutoFly:!1,portraitDistanceBoost:.06},nordic_cabin:{pos:[11.2,6.2,11.4],target:[0,2.1,0],fov:42,resumeAutoFly:!1,portraitDistanceBoost:.08}};function Tr(e,t,n){return e<t?t:e>n?n:e}function Er(e){return e<0?0:e>1?1:e}function Dr(e){let t=e%1;return t<0?t+1:t}function Or(e){let t=Er(e);return t*t*(3-2*t)}function kr(e,t,n){return e===t?n<e?0:1:Or((n-e)/(t-e))}function Ar(e){let t=Er(e);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}function jr(e,t){let n=(t-e+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}function Mr(e){if(!e||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable}function Nr(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches}function Pr(e,t,n,r,i,a,o,s){let c=0,l=1,u=n-e,d=r-t;if(Math.abs(u)<1e-6){if(e<i||e>a)return!1}else{let t=1/u,n=(i-e)*t,r=(a-e)*t;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}if(Math.abs(d)<1e-6){if(t<o||t>s)return!1}else{let e=1/d,n=(o-t)*e,r=(s-t)*e;if(n>r){let e=n;n=r,r=e}if(c=Math.max(c,n),l=Math.min(l,r),c>l)return!1}return l>=c&&l>=0&&c<=1}function Fr(e){let{camera:t,domElement:n,store:r,onUserInteraction:i}=e,a=!1,o=!1,s=Cr.length,c=new b(Cr.map(e=>new D(e.pos[0],e.pos[1],e.pos[2])),!0,`centripetal`),l=new b(Cr.map(e=>new D(e.target[0],e.target[1],e.target[2])),!0,`centripetal`),u=new D,d=new D,f=new D,p=new D,m=new D,h=new D,g=new D,_=new D,v=new D,y=new D,x=new D,S=new D,C=new D,w=new D,T=new D,E=new D,O=new D,k=new D(0,1,0),A=new D,j=new D,M=wr.panorama.fov,N=!1,P=0,ee=In,F={active:!1,elapsed:0,duration:Rn,startPos:new D,controlPos:new D,endPos:new D,startTarget:new D,endTarget:new D,startFov:wr.panorama.fov,endFov:wr.panorama.fov,resumeAutoFlyOnComplete:!1,targetChapter:`panorama`},I=r.getState(),L=!!I.autoFly,te=I.activeChapter,R=0,ne=wr.panorama.fov,B=0,V=0,H=!1,re=0,ie=0,ae=!1,U=!1,W=new Set,G=()=>kr(cr,lr,t.aspect),oe=e=>e+ur*G(),se=e=>{ne=e;let n=oe(e);Math.abs(t.fov-n)>.001&&(t.fov=n,t.updateProjectionMatrix())},K=e=>{let t=Dr(e)*s,n=Math.floor(t)%s,r=(n+1)%s,i=Or(t-Math.floor(t)),a=Cr[n],o=Cr[r],c=Math.round(t)%s;return{speedScale:a.speedScale+(o.speedScale-a.speedScale)*i,fov:a.fov+(o.fov-a.fov)*i,chapter:Cr[c].chapter}},q=(e,t,n)=>{let r=Dr(e);c.getPoint(r,t),l.getPoint(r,n);let i=G();if(i>1e-4){f.subVectors(t,n);let e=kr(10,26,f.length()),r=1+dr*i*e;t.copy(n).addScaledVector(f,r)}t.y<Vn&&(t.y=Vn)},ce=e=>{let t=0,n=1/0;for(let r=0;r<Sr;r++){let i=r/Sr;c.getPoint(i,O);let a=O.distanceToSquared(e);a<n&&(n=a,t=i)}return t},J=new z(t,n);J.enableDamping=!0,J.dampingFactor=Zn,J.enablePan=!0,J.screenSpacePanning=!1,J.minDistance=Qn,J.maxDistance=$n,J.minPolarAngle=er,J.maxPolarAngle=tr,J.minAzimuthAngle=-1/0,J.maxAzimuthAngle=1/0;let Y=()=>{let e=ae||Nr();J.rotateSpeed=e?ar:nr,J.zoomSpeed=e?or:rr,J.panSpeed=e?sr:ir};Y();let le=()=>{C.copy(t.position),w.copy(J.target);let e=J.enableDamping;J.enableDamping=!1,J.update(),J.enableDamping=e,t.position.copy(C),J.target.copy(w),t.up.copy(k),t.lookAt(w),T.copy(t.position),E.copy(J.target),ie=0},ue=()=>{S.copy(J.target);let e=Tr(J.target.x,Gn,Kn),n=Tr(J.target.y,qn,Jn),r=Tr(J.target.z,Yn,Xn),i=!1;if(e!==J.target.x||n!==J.target.y||r!==J.target.z){let a=e-J.target.x,o=n-J.target.y,s=r-J.target.z;J.target.set(e,n,r),t.position.x+=a,t.position.y+=o,t.position.z+=s,i=!0}let a=Tr(t.position.x,-44,Wn),o=Tr(t.position.y,Hn,Un),s=Tr(t.position.z,-44,Wn);(a!==t.position.x||o!==t.position.y||s!==t.position.z)&&(t.position.set(a,o,s),i=!0),i&&t.lookAt(J.target)},X=(e,t)=>{o=!0;try{r.getState().autoFly!==e&&r.setAutoFly(e),t!==void 0&&r.getState().activeChapter!==t&&r.setActiveChapter(t)}finally{o=!1}},de=e=>{(L||F.active||N)&&(L=!1,F.active=!1,N=!1,B=0,H=!1,t.up.copy(k),t.lookAt(J.target),X(!1)),e&&i?.()},fe=(e,n)=>{le(),R=Dr(e),A.copy(t.position),j.copy(J.target),M=ne,P=0,ee=Math.max(.05,n),N=!0,H=!1};q(0,u,d),t.position.copy(u),J.target.copy(d),t.up.copy(k),se(Cr[0].fov),t.lookAt(J.target),le();let pe=e=>{if(!a){if(e){let e=r.getState().reducedMotion;if(!L){F.active=!1,y.set(0,0,0);let n=ce(t.position),r=e?Ln:In;L=!0,fe(n,r)}X(!0)}else(L||N)&&(L=!1,N=!1,B=0,H=!1,t.up.copy(k),t.lookAt(J.target),le()),X(!1)}},me=e=>{if(a)return;let n=wr[e]??wr.panorama,i=r.getState().reducedMotion;le(),y.set(0,0,0),N=!1,H=!1,te=e,F.startPos.copy(t.position),F.startTarget.copy(J.target),F.endTarget.set(n.target[0],n.target[1],n.target[2]),F.endPos.set(n.pos[0],n.pos[1],n.pos[2]);let o=G();o>1e-4&&n.portraitDistanceBoost>0&&(f.subVectors(F.endPos,F.endTarget),F.endPos.copy(F.endTarget).addScaledVector(f,1+n.portraitDistanceBoost*o)),F.endPos.y<Hn&&(F.endPos.y=Hn),F.controlPos.copy(F.startPos).add(F.endPos).multiplyScalar(.5);let s=Tr(Math.hypot(F.endPos.x-F.startPos.x,F.endPos.z-F.startPos.z)*.24,.85,7.5);F.controlPos.y=Math.max(F.startPos.y,F.endPos.y)+s;let c=Pr(F.startPos.x,F.startPos.z,F.endPos.x,F.endPos.z,-5.8,5.8,-4.6,3.6),l=Pr(F.startPos.x,F.startPos.z,F.endPos.x,F.endPos.z,-16.6,-8.4,-6.4,5.6);if(c||l){let e=2*(c?10.6:9.6)-.5*(F.startPos.y+F.endPos.y);F.controlPos.y=Math.max(F.controlPos.y,e)}F.startFov=ne,F.endFov=n.fov,F.elapsed=0,F.duration=i?zn:Rn,F.resumeAutoFlyOnComplete=n.resumeAutoFly,F.targetChapter=e,F.active=!0,L=n.resumeAutoFly,X(L,e)},Z=()=>{a||de(!0)},he=e=>{a||(ae=e.pointerType===`touch`,Y(),U=!0,de(!0))},ge=()=>{U=!1},_e=()=>{a||(ae=!0,Y(),U=!0,de(!0))},ve=e=>{e.touches.length===0&&(U=!1)},ye=()=>{a||de(!0)},be=e=>e===`KeyW`||e===`KeyA`||e===`KeyS`||e===`KeyD`||e===`KeyQ`||e===`KeyE`||e===`ArrowUp`||e===`ArrowDown`||e===`ArrowLeft`||e===`ArrowRight`||e===`PageUp`||e===`PageDown`||e===`ShiftLeft`||e===`ShiftRight`,xe=e=>{a||e.metaKey||e.ctrlKey||e.altKey||Mr(e.target)||be(e.code)&&(W.add(e.code),e.code!==`ShiftLeft`&&e.code!==`ShiftRight`&&((e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`||e.code===`PageUp`||e.code===`PageDown`)&&e.preventDefault(),de(!0)))},Se=e=>{W.delete(e.code)},Ce=()=>{U=!1,W.clear()};J.addEventListener(`start`,Z),n.addEventListener(`pointerdown`,he,{passive:!0}),n.addEventListener(`touchstart`,_e,{passive:!0}),n.addEventListener(`wheel`,ye,{passive:!0}),typeof window<`u`&&(window.addEventListener(`pointerup`,ge,{passive:!0}),window.addEventListener(`pointercancel`,ge,{passive:!0}),window.addEventListener(`touchend`,ve,{passive:!0}),window.addEventListener(`touchcancel`,ve,{passive:!0}),window.addEventListener(`keydown`,xe),window.addEventListener(`keyup`,Se),window.addEventListener(`blur`,Ce));let we=r.subscribe(e=>{a||o||(e.activeChapter===te?e.autoFly!==L&&pe(e.autoFly):me(e.activeChapter))});return{controls:J,update:(e,n)=>{if(a)return;let i=Number.isFinite(e)?Tr(e,0,.1):0;re+=i;let o=Number.isFinite(n)?n:re,s=r.getState().reducedMotion;if(F.active){F.elapsed+=i;let e=F.duration>0?Er(F.elapsed/F.duration):1,n=Ar(e);m.lerpVectors(F.startPos,F.controlPos,n),h.lerpVectors(F.controlPos,F.endPos,n),t.position.lerpVectors(m,h,n),t.position.y<Hn&&(t.position.y=Hn),J.target.lerpVectors(F.startTarget,F.endTarget,n),se(F.startFov+(F.endFov-F.startFov)*n),Math.abs(B)>1e-5&&(B*=Math.exp(-6*i),Math.abs(B)<1e-5&&(B=0)),t.up.copy(k),t.lookAt(J.target),B!==0&&t.rotateZ(B),T.copy(t.position),E.copy(J.target),e>=1&&(F.active=!1,B=0,t.up.copy(k),t.lookAt(J.target),F.resumeAutoFlyOnComplete?(L=!0,fe(0,s?Ln:Bn),X(!0,`panorama`)):(L=!1,le(),X(!1,F.targetChapter)));return}if(L){let e=s?Fn:Pn,n=K(R),r=s?.85+.15*n.speedScale:n.speedScale;R=Dr(R+i/e*r);let a=K(R);q(R,u,d);let l=1;if(N){P+=i;let e=ee>0?Er(P/ee):1;l=Ar(e),e>=1&&(N=!1,l=1)}let f=s?0:(Math.sin(o*.55)*fr+Math.sin(o*.23+1.1)*pr)*l;if(u.y=Math.max(Vn,u.y+f),l<1?(t.position.lerpVectors(A,u,l),J.target.lerpVectors(j,d,l),se(M+(a.fov-M)*l)):(t.position.copy(u),J.target.copy(d),se(a.fov)),s||i<=1e-5)B=0,H=!1;else{c.getTangent(R,p);let e=Math.atan2(p.x,p.z),t=0;H&&(t=Tr(-(jr(V,e)/i)*hr,-.032,mr)*l),V=e,H=!0;let n=1-Math.exp(-3.2*i);B+=(t-B)*n}t.up.copy(k),t.lookAt(J.target),Math.abs(B)>1e-5&&t.rotateZ(B),!N&&a.chapter!==te&&(te=a.chapter,X(!0,te)),T.copy(t.position),E.copy(J.target),ie=0;return}Math.abs(B)>1e-5&&(B*=Math.exp(-6*i),Math.abs(B)<1e-5&&(B=0)),t.up.copy(k);let l=(W.has(`KeyW`)||W.has(`ArrowUp`)?1:0)-(W.has(`KeyS`)||W.has(`ArrowDown`)?1:0),f=(W.has(`KeyD`)||W.has(`ArrowRight`)?1:0)-(W.has(`KeyA`)||W.has(`ArrowLeft`)?1:0),b=(W.has(`KeyE`)||W.has(`PageUp`)?1:0)-(W.has(`KeyQ`)||W.has(`PageDown`)?1:0),S=l!==0||f!==0||b!==0;if(S||y.lengthSq()>yr){let e=Tr(t.position.distanceTo(J.target)/12,.65,2.15),n=W.has(`ShiftLeft`)||W.has(`ShiftRight`)?vr:1;g.subVectors(J.target,t.position),g.y=0,g.lengthSq()<1e-6?g.set(0,0,-1):g.normalize(),_.crossVectors(g,k).normalize(),v.set(0,0,0),l!==0&&v.addScaledVector(g,l),f!==0&&v.addScaledVector(_,f);let r=Math.hypot(v.x,v.z);if(r>1e-5){let t=gr*e*n;v.x=v.x/r*t,v.z=v.z/r*t}v.y=b*_r*Tr(e,.8,1.5)*n;let a=1-Math.exp(-8.5*i);y.lerp(v,a),y.lengthSq()<=yr&&!S?y.set(0,0,0):(x.copy(y).multiplyScalar(i),t.position.add(x),J.target.add(x))}J.update(),ue();let C=t.position.distanceToSquared(T),w=J.target.distanceToSquared(E);C>br||w>br?ie=xr:ie>0&&(ie=Math.max(0,ie-i)),T.copy(t.position),E.copy(J.target)},resize:(e,n)=>{a||e<=0||n<=0||(t.aspect=e/n,t.fov=oe(ne),t.updateProjectionMatrix())},setAutoFly:pe,isAutoFlyActive:()=>L,flyToChapter:me,getActiveChapter:()=>te,isTransitioning:()=>F.active||N,isActivelyMoving:()=>L||F.active||N||U||W.size>0||y.lengthSq()>yr||ie>0,getCameraDistance:()=>t.position.distanceTo(J.target),getFlightProgress:()=>R,dispose:()=>{a||(a=!0,W.clear(),we(),J.removeEventListener(`start`,Z),n.removeEventListener(`pointerdown`,he),n.removeEventListener(`touchstart`,_e),n.removeEventListener(`wheel`,ye),typeof window<`u`&&(window.removeEventListener(`pointerup`,ge),window.removeEventListener(`pointercancel`,ge),window.removeEventListener(`touchend`,ve),window.removeEventListener(`touchcancel`,ve),window.removeEventListener(`keydown`,xe),window.removeEventListener(`keyup`,Se),window.removeEventListener(`blur`,Ce)),J.dispose())}}}var Ir={1:`living`,2:`study`,3:`loft`,4:`wellness`,5:`deck`},Lr=[`isometric`,`cutaway`,`interior`],Rr=2/46,zr=768,Br=.05,Vr=150,Hr=1,Ur=24,Wr=18,Gr=23,Kr=1500,qr=32,Jr=1e3,Yr=17.5,Xr=8e3,Zr=2,Qr=4e3,$r=45,ei=3e3,ti=2500,ni=32.5,ri=6;function ii(){return typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now()}function ai(e){return Number.isFinite(e)?Math.min(1,Math.max(0,e)):0}function oi(e,t=typeof window<`u`?window.devicePixelRatio:1,n,r){let i=Number.isFinite(t)&&t>0?t:1,a=n??(r===`eco`||e?`balanced`:`high`);return a===`low`?1:r===`eco`?Math.max(1,Math.min(i,1.25)):Math.max(1,Math.min(i,e?1.35:a===`high`?1.5:1.25))}function si(){return typeof document>`u`?`zh`:document.documentElement.dataset.lang===`en`?`en`:`zh`}function ci(){if(typeof document>`u`)return{preloader:null,progressBar:null,statusEl:null,fallbackCopy:null};let e=document.getElementById(`lcp-preloader`);return{preloader:e,progressBar:document.getElementById(`preloader-progress`),statusEl:document.getElementById(`preloader-status`),fallbackCopy:e?.querySelector(`.lcp-fallback-copy`)??null}}function li(e){if(typeof document>`u`)return;let t=document.querySelector(`[data-skip-to-3d]`);if(!t)return;t.hidden=!e;let n=t.closest(`li`);n&&(n.hidden=!e)}function ui(e,t){let{preloader:n,progressBar:r,statusEl:i}=ci(),a=ai(e),o=Math.round(a*1e3)/10;r&&(r.style.width=`${o}%`),n&&(n.dataset.progress=String(Math.round(a*100))),t!==void 0&&i&&(i.textContent=t)}function di(e){if(typeof document>`u`)return;let t=e??document.getElementById(`cabin-canvas`),{preloader:n}=ci();document.body?.classList.remove(`webgl-fallback`),n&&(n.classList.remove(`webgl-fallback`),n.classList.add(`preloader-hidden`),n.setAttribute(`aria-hidden`,`true`)),t&&t.classList.add(`canvas-ready`),li(!0)}function fi(e,t){if(typeof document>`u`)return;let n=t??si(),{preloader:r,fallbackCopy:i}=ci(),a=document.getElementById(`cabin-canvas`);if(document.body?.classList.add(`webgl-fallback`),r&&(r.classList.add(`webgl-fallback`),r.classList.remove(`preloader-hidden`),r.setAttribute(`aria-hidden`,`false`)),a&&a.classList.remove(`canvas-ready`),i){let t=W(`fallback.webglUnavailable`,n);i.textContent=e&&e.trim().length>0?e.trim():t}li(!1)}function pi(e=!0){if(typeof document>`u`)return;let{preloader:t}=ci(),n=document.getElementById(`cabin-canvas`);document.body?.classList.remove(`webgl-fallback`),t&&(t.classList.remove(`webgl-fallback`),e&&(t.classList.add(`preloader-hidden`),t.setAttribute(`aria-hidden`,`true`))),n&&e&&n.classList.add(`canvas-ready`),li(!0)}function mi(e){if(!e||typeof HTMLElement>`u`||!(e instanceof HTMLElement))return!1;let t=e.tagName;return t===`INPUT`||t===`TEXTAREA`||t===`SELECT`||e.isContentEditable?!0:!!e.closest(`[contenteditable="true"]`)}function hi(e){let{store:t,mobileBreakpointPx:n=zr,enablePostBypassFallback:r=!0}=e,i=e.fpsThreshold!==void 0&&Number.isFinite(e.fpsThreshold)&&e.fpsThreshold>0?Math.max(18,Math.min(30,1e3/e.fpsThreshold)):Gr,a=e.canvas??(typeof document<`u`?document.getElementById(`cabin-canvas`):null),o=e.renderer??null,s=e.postPipeline??null,c=e.lightingRig??null,l=e.onFrame??null,u=e.onResize??null,d=!1,f=!1,p=!1,m=!1,h=!1,g=!1,_=null,v=null,y=0,b=ii(),x=!1,S=()=>{if(typeof window>`u`)return!1;let e=window.innerWidth<=n,t=!1;if(typeof window.matchMedia==`function`)try{t=window.matchMedia(`(pointer: coarse)`).matches}catch{t=!1}return e||t&&window.innerWidth<=1024},C=S(),w=t.getState().qualityMode,T=w,E=w===`eco`||C?`balanced`:`high`,D=!1,O=oi(C,void 0,E,w),k=!1,A=1e3/60,j=!1,M=Ur,N=0,P=0,ee=0,F=0,I=0,L=0,te=(e=Wr)=>{A=1e3/60,j=!1,M=e,N=0,P=0,ee=0,F=0},R=()=>!j||A<=0?60:1e3/A,ne=()=>j?A:1e3/60,z=()=>{d||(b=ii(),x&&(x=!1,M=Math.max(M,ri)))},B=()=>{let t=s;w===`eco`?t?.setSinglePass?.(!0):(t?.setSinglePass?.(!1),s?.setPerfTier(E,C));let n=c;typeof n?.setRenderMode==`function`?n.setRenderMode({qualityMode:w,isMobile:C,singlePass:w===`eco`}):c?.setQuality(C||w===`eco`||E!==`high`,E),e.onPerfTierChange?.(E,C)},V=()=>{if(d||typeof window>`u`)return;let e=a??document.getElementById(`cabin-canvas`),t=Math.max(1,Math.round(e?.clientWidth||window.innerWidth||1)),n=Math.max(1,Math.round(e?.clientHeight||window.innerHeight||1)),r=S(),i=!1;r!==C&&(C=r,C&&E===`high`?E=`balanced`:!C&&w===`ultra`&&!D&&E===`balanced`&&(E=`high`),i=!0),O=oi(C,void 0,E,w),i&&B(),o&&(o.setPixelRatio(O),o.setSize(t,n,!1)),s&&s.resize(t,n),u?.(t,n,O)},H=(e,t,n)=>{if(d)return;let r=t&&(C||w===`eco`)&&e===`high`?`balanced`:e,i=r!==E;E=r,n&&(D=!0),w===`ultra`&&E!==`low`&&s?.isBypassed()&&s.setBypass(!1),O=oi(C,void 0,E,w),(i||!t)&&(B(),V()),te(Wr),I=Qr},re=e=>{H(e,!1,!1)},ie=t=>{d||T===t||(T=t,w=t,D=!1,L=0,E=t===`eco`||C?`balanced`:`high`,t===`ultra`&&s?.isBypassed()&&s.setBypass(!1),O=oi(C,void 0,E,w),B(),V(),e.onQualityModeChange?.(w,C),te(Wr),I=Qr)},ae=e=>{if(d)return;let n=e===`eco`?`eco`:`ultra`;z(),t.setQualityMode(n),ie(n)},U=e=>{if(!(e>Vr||e<Hr)){if(M>0)--M;else if(j?A+=(e-A)*Rr:(A=e,j=!0),I>0)I=Math.max(0,I-e);else if(A>i?(N+=e,ee=0):N=Math.max(0,N-e*2),A>qr?P+=e:P=Math.max(0,P-e*2),E===`high`){if(N>=Kr){H(`balanced`,!0,!0);return}}else if(E===`balanced`){if(P>=Jr||N>=Kr){H(`low`,!0,!0);return}!C&&w===`ultra`&&L<Zr&&(A<Yr?(ee+=e,ee>=Xr&&(L+=1,H(`high`,!0,!1))):ee=0)}else{if(w===`ultra`&&r&&s&&!s.isBypassed()){if(A>$r){if(F+=e,F>=ei){s.setBypass(!0),c?.setQuality(!0),te(Wr),I=Qr;return}}else F=Math.max(0,F-e*2)}L<Zr&&(A<Yr?(ee+=e,ee>=Xr&&(L+=1,H(`balanced`,!0,!1))):ee=0)}}},G=()=>{_!==null&&typeof cancelAnimationFrame==`function`&&(cancelAnimationFrame(_),_=null),v=null},oe=()=>!(d||!f||p||m||typeof document<`u`&&document.hidden),se=t=>{if(_=null,!oe())return;if(e.shouldStayAwake?.()?(b=t,x&&(x=!1,M=Math.max(M,ri))):!x&&t-b>=ti&&(x=!0),x&&v!==null&&t-v<ni){oe()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(se));return}let n=v===null?1e3/60:Math.max(.1,t-v);v=t;let r=Math.min(n/1e3,Br);y+=r,x||U(n),l?.(r,y),oe()&&typeof requestAnimationFrame==`function`&&(_=requestAnimationFrame(se))},K=()=>{oe()&&_===null&&typeof requestAnimationFrame==`function`&&(v=null,_=requestAnimationFrame(se))},q=null,ce=n=>{n.preventDefault(),m=!0,G();let r=t.getState().lang;fi(W(`fallback.webglContextLost`,r),r),e.onContextLost?.()},J=()=>{m=!1,pi(h),te(Wr),B(),V(),e.onContextRestored?.(),K()},Y=e=>{q!==e&&(q&&(q.removeEventListener(`webglcontextlost`,ce),q.removeEventListener(`webglcontextrestored`,J)),q=e,q&&(q.addEventListener(`webglcontextlost`,ce,!1),q.addEventListener(`webglcontextrestored`,J,!1),q.hasAttribute(`tabindex`)||q.setAttribute(`tabindex`,`-1`)))};Y(a);let le=()=>{typeof document<`u`&&(document.hidden?G():(v=null,z(),te(Wr),K()))},ue=()=>{G()},X=()=>{v=null,z(),te(Wr),K()},de=()=>{d||k||(k=!0,typeof requestAnimationFrame==`function`?requestAnimationFrame(()=>{k=!1,V()}):(k=!1,V()))},fe=null;typeof ResizeObserver==`function`&&a&&(fe=new ResizeObserver(de),fe.observe(a));let pe=null,me=e=>{d||t.getState().reducedMotion!==e.matches&&t.setState({reducedMotion:e.matches})};if(typeof window<`u`&&typeof window.matchMedia==`function`)try{pe=window.matchMedia(`(prefers-reduced-motion: reduce)`),t.getState().reducedMotion!==pe.matches&&t.setState({reducedMotion:pe.matches}),typeof pe.addEventListener==`function`?pe.addEventListener(`change`,me):typeof pe.addListener==`function`&&pe.addListener(me)}catch{pe=null}let Z=typeof document<`u`?document.getElementById(`skip-links-nav`):null,he=Z?.querySelector(`.skip-links-nav__title`)??null,ge=Z?.querySelector(`.skip-links-nav__list`)??null,_e=null,ve=null,ye=()=>{(a??(typeof document<`u`?document.getElementById(`cabin-canvas`):null))?.focus({preventScroll:!0})},be=e=>{if(!Z)return;let t=e??!Z.classList.contains(`is-open`);Z.classList.toggle(`is-open`,t),t&&Z.querySelector(`.skip-links-nav__link:not([hidden])`)?.focus({preventScroll:!0})},xe=e=>{e.preventDefault(),Z?.classList.remove(`is-open`),ye()};if(ge){let e=ge.querySelector(`[data-skip-to-3d]`);e?ve=e:typeof document<`u`&&(_e=document.createElement(`li`),ve=document.createElement(`a`),ve.className=`skip-links-nav__link`,ve.href=`#cabin-canvas`,ve.setAttribute(`data-skip-to-3d`,`true`),ve.hidden=m,_e.hidden=m,_e.appendChild(ve),ge.insertBefore(_e,ge.firstChild)),ve?.addEventListener(`click`,xe)}let Se=e=>{e.key===`Escape`&&(Z?.classList.remove(`is-open`),e.preventDefault(),e.stopPropagation(),ye())},Ce=e=>{if(!Z)return;let t=e.relatedTarget;t&&Z.contains(t)||Z.classList.remove(`is-open`)};Z?.addEventListener(`keydown`,Se),Z?.addEventListener(`focusout`,Ce);let we=null,Te=null,Ee=null,De=null,Oe=null,ke=null,Ae=null,je=null,Me=null,Q=t.getState(),Ne=!1,Pe=Q.season,Fe=Q.targetSeasonValue,Ie=Q.timeOfDay,Le=Q.viewMode,Re=Q.activeAreaId,ze=Q.openCardAreaId,Be=Q.focusedProp,Ve=Q.portalModalProp,He=Q.inspectingProp,Ue=Q.cinemaTourActive,We=Q.lang,Ge=Q.qualityMode,Ke=Q.audioEnabled,qe=Q.frontDoorOpen,Je=Q.patioDoorOpen,Ye=Q.hearthStage,Xe=Q.mainLightDimmer,Ze=Q.vinylMood,Qe=Q.deskLampOn,$e=Q.loftBlindsOpen,et=Q.bedsideLampOn,tt=Q.gardenLightsOn,nt=Q.pillTakenToday,rt=Q.workoutSessionLogged,it=Q.atriumPendantOn,at=Q.espressoBrewing,ot=Q.clockSmoothSweep,st=Q.terraceTubOn,ct=Q.wellnessMirrorMode,lt=Q.stringLightsOn,ut=Q.playerPos[0],dt=Q.playerPos[1],ft=Q.playerPos[2],pt=Q.playerYaw,mt=()=>{let e=t.getState(),n=Ne&&(Pe!==e.season||Fe!==e.targetSeasonValue||Ie!==e.timeOfDay||Le!==e.viewMode||Re!==e.activeAreaId||ze!==e.openCardAreaId||Be!==e.focusedProp||Ve!==e.portalModalProp||He!==e.inspectingProp||Ue!==e.cinemaTourActive||We!==e.lang||Ge!==e.qualityMode||Ke!==e.audioEnabled||qe!==e.frontDoorOpen||Je!==e.patioDoorOpen||Ye!==e.hearthStage||Xe!==e.mainLightDimmer||Ze!==e.vinylMood||Qe!==e.deskLampOn||$e!==e.loftBlindsOpen||et!==e.bedsideLampOn||tt!==e.gardenLightsOn||nt!==e.pillTakenToday||rt!==e.workoutSessionLogged||it!==e.atriumPendantOn||at!==e.espressoBrewing||ot!==e.clockSmoothSweep||st!==e.terraceTubOn||ct!==e.wellnessMirrorMode||lt!==e.stringLightsOn||Math.abs(ut-e.playerPos[0])>1e-4||Math.abs(dt-e.playerPos[1])>1e-4||Math.abs(ft-e.playerPos[2])>1e-4||Math.abs(pt-e.playerYaw)>1e-4);if(Ne=!0,Pe=e.season,Fe=e.targetSeasonValue,Ie=e.timeOfDay,Le=e.viewMode,Re=e.activeAreaId,ze=e.openCardAreaId,Be=e.focusedProp,Ve=e.portalModalProp,He=e.inspectingProp,Ue=e.cinemaTourActive,We=e.lang,Ge=e.qualityMode,Ke=e.audioEnabled,qe=e.frontDoorOpen,Je=e.patioDoorOpen,Ye=e.hearthStage,Xe=e.mainLightDimmer,Ze=e.vinylMood,Qe=e.deskLampOn,$e=e.loftBlindsOpen,et=e.bedsideLampOn,tt=e.gardenLightsOn,nt=e.pillTakenToday,rt=e.workoutSessionLogged,it=e.atriumPendantOn,at=e.espressoBrewing,ot=e.clockSmoothSweep,st=e.terraceTubOn,ct=e.wellnessMirrorMode,lt=e.stringLightsOn,ut=e.playerPos[0],dt=e.playerPos[1],ft=e.playerPos[2],pt=e.playerYaw,n&&z(),T!==e.qualityMode&&ie(e.qualityMode),typeof document>`u`)return;let r=document.documentElement;Te!==e.qualityMode&&(Te=e.qualityMode,r.dataset.quality=e.qualityMode),Ee!==e.season&&(Ee=e.season,r.dataset.season=e.season),De!==e.timeOfDay&&(De=e.timeOfDay,r.dataset.time=e.timeOfDay);let i=e.openCardAreaId!==null;Oe!==i&&(Oe=i,document.body?.classList.toggle(`has-open-card`,i));let o=a??document.getElementById(`cabin-canvas`);if(o&&(ke!==o||Ae!==e.lang)&&(ke=o,Ae=e.lang,o.setAttribute(`aria-label`,W(`hud.canvasAria`,e.lang))),we!==e.lang){if(we=e.lang,r.lang=e.lang===`zh`?`zh-Hant-HK`:`en`,r.dataset.lang=e.lang,Z){Z.setAttribute(`aria-label`,W(`skipLinks.ariaLabel`,e.lang)),he&&(he.textContent=W(`skipLinks.title`,e.lang)),ve&&(ve.textContent=W(`skipLinks.skipTo3d`,e.lang));let t=Z.querySelector(`a[href="/support/"]`);t&&(t.textContent=W(`skipLinks.support`,e.lang))}let{preloader:t,statusEl:n}=ci();t&&t.setAttribute(`aria-label`,W(`preloader.ariaLabel`,e.lang)),n&&!g&&!h&&(n.textContent=W(`preloader.preparing`,e.lang))}if((m||document.body?.classList.contains(`webgl-fallback`))&&(je!==e.lang||Me!==m)){let{fallbackCopy:t}=ci();t&&(je=e.lang,Me=m,t.textContent=W(m?`fallback.webglContextLost`:`fallback.webglUnavailable`,e.lang))}};mt();let ht=t.subscribe(mt),gt=n=>{if(d||n.defaultPrevented||n.metaKey||n.ctrlKey||n.altKey)return;let r=t.getState(),i=typeof document<`u`?document.getElementById(`portal-modal-root`):null,a=r.portalModalProp!==null||!!i?.classList.contains(`is-open`);if(n.key===`Escape`){if(n.repeat)return;if(Z?.classList.contains(`is-open`)){Z.classList.remove(`is-open`),ye(),n.preventDefault();return}if(a){t.setState({portalModalProp:null}),typeof document<`u`&&(!document.activeElement||document.activeElement===document.body||i?.contains(document.activeElement))&&ye(),n.preventDefault();return}let o=r,s=o.inspectingProp!==null&&o.inspectingProp!==void 0,c=!!o.cinemaTourActive;if(s){e.onEscapeInspect?e.onEscapeInspect():t.setState({inspectingProp:null}),n.preventDefault();return}if(c){e.onToggleCinemaTour?e.onToggleCinemaTour():e.onEscapeInspect?e.onEscapeInspect():t.setState({cinemaTourActive:!1}),n.preventDefault();return}if(r.openCardAreaId!==null){let e=r.openCardAreaId,i=typeof document<`u`&&document.activeElement instanceof Node&&!!document.getElementById(`card-root`)?.contains(document.activeElement);if(t.setState({openCardAreaId:null}),i&&typeof document<`u`){let t=document.querySelector(`#hotspots-root [data-area-id="${e}"]:not(.is-hidden)`)??document.querySelector(`#hotspots-root button:not(.is-hidden)`);t?t.focus({preventScroll:!0}):ye()}n.preventDefault();return}r.viewMode===`interior`&&(e.onSetViewMode?e.onSetViewMode(`isometric`):t.setViewMode(`isometric`),n.preventDefault());return}if(n.repeat||a||mi(n.target))return;let o=Ir[n.key];if(o){n.preventDefault(),e.onFocusArea?e.onFocusArea(o):t.setState({activeAreaId:o,openCardAreaId:o});return}let s=n.key.toLowerCase();if(s===`v`){n.preventDefault();let i=Lr[(Lr.indexOf(r.viewMode)+1)%Lr.length]??`isometric`;e.onSetViewMode?e.onSetViewMode(i):t.setViewMode(i)}else if(s===`t`){if(n.preventDefault(),e.onToggleCinemaTour)e.onToggleCinemaTour();else{let e=r;t.setState({cinemaTourActive:!e.cinemaTourActive})}}else if(s===`m`){n.preventDefault();let i=!r.audioEnabled;e.onToggleAudio?e.onToggleAudio(i):t.setState({audioEnabled:i,vinylPlaying:i})}};typeof document<`u`&&document.addEventListener(`visibilitychange`,le),typeof window<`u`&&(window.addEventListener(`pagehide`,ue),window.addEventListener(`pageshow`,X),window.addEventListener(`resize`,de,{passive:!0}),window.visualViewport?.addEventListener(`resize`,de,{passive:!0}),window.addEventListener(`keydown`,gt),window.addEventListener(`pointerdown`,z,{passive:!0,capture:!0}),window.addEventListener(`pointermove`,z,{passive:!0,capture:!0}),window.addEventListener(`wheel`,z,{passive:!0,capture:!0}),window.addEventListener(`touchstart`,z,{passive:!0,capture:!0}),window.addEventListener(`touchmove`,z,{passive:!0,capture:!0}),window.addEventListener(`keydown`,z,{passive:!0,capture:!0}));let _t=e=>{d||(e.canvas!==void 0&&(a=e.canvas,Y(a),fe&&a&&(fe.disconnect(),fe.observe(a))),e.renderer!==void 0&&(o=e.renderer),e.postPipeline!==void 0&&(s=e.postPipeline),e.lightingRig!==void 0&&(c=e.lightingRig),e.onResize!==void 0&&(u=e.onResize),B(),V())},vt=e=>{d||(e&&(l=e),f=!0,p=!1,z(),V(),K())};return o&&(B(),V()),l&&e.autoStart!==!1&&vt(),{attachRenderTargets:_t,start:vt,stop:()=>{f=!1,p=!1,G()},pause:()=>{p=!0,G()},resume:()=>{d||(p=!1,z(),te(Wr),K())},setPreloaderProgress:(e,t)=>{t!==void 0&&(g=!0),ui(e,t)},revealCanvas:()=>{h=!0,z(),di(a)},showWebGLFallback:e=>{fi(e,t.getState().lang)},hideWebGLFallback:()=>{pi(h)},toggleSkipLinks:be,updateSize:V,getCurrentDpr:()=>O,getAverageFps:R,getEmaFrameMs:ne,getPerfTier:()=>E,setPerfTier:re,getQualityMode:()=>w,setQualityMode:ae,notifyActivity:z,isIdleThrottled:()=>x,getTargetFps:()=>x?30:60,isMobileViewport:()=>C,isPaused:()=>p||m||typeof document<`u`&&document.hidden,isContextLost:()=>m,isPostBypassed:()=>s?.isBypassed()??!1,dispose:()=>{d||(d=!0,f=!1,G(),ht(),Y(null),fe?.disconnect(),fe=null,typeof document<`u`&&document.removeEventListener(`visibilitychange`,le),typeof window<`u`&&(window.removeEventListener(`pagehide`,ue),window.removeEventListener(`pageshow`,X),window.removeEventListener(`resize`,de),window.visualViewport?.removeEventListener(`resize`,de),window.removeEventListener(`keydown`,gt),window.removeEventListener(`pointerdown`,z,!0),window.removeEventListener(`pointermove`,z,!0),window.removeEventListener(`wheel`,z,!0),window.removeEventListener(`touchstart`,z,!0),window.removeEventListener(`touchmove`,z,!0),window.removeEventListener(`keydown`,z,!0)),pe&&=(typeof pe.removeEventListener==`function`?pe.removeEventListener(`change`,me):typeof pe.removeListener==`function`&&pe.removeListener(me),null),Z?.removeEventListener(`keydown`,Se),Z?.removeEventListener(`focusout`,Ce),ve?.removeEventListener(`click`,xe),_e?.remove())}}}var gi=[],_i=[0,0,0],vi=18,yi={living:`panorama`,study:`torii_vending`,loft:`tea_zen`,wellness:`inari_shrine`,deck:`onsen_bamboo`};function bi(e){return Number.isFinite(e)?e<0?0:e>1?1:e:0}function xi(e){let t=((0-(Number.isFinite(e)?(e%4+4)%4:2))%4+4)%4,n=t>2?t-4:t,r=1-Math.abs(n);return r>0?r:0}function Si(){if(typeof window>`u`)return!1;try{return new URLSearchParams(window.location.search).get(`nosync`)===`1`}catch{return!1}}function Ci(t){if(typeof WebGL2RenderingContext>`u`)throw Error(`WebGL2RenderingContext is unavailable`);let n=new R({canvas:t,antialias:!1,powerPreference:`high-performance`,alpha:!1,stencil:!1,depth:!0});if(!n.capabilities.isWebGL2)throw n.dispose(),Error(`WebGL2 context could not be created`);return n.outputColorSpace=e,n.toneMapping=0,n.shadowMap.enabled=!0,n.shadowMap.type=1,n}var wi=!1;async function Ti(){if(typeof document>`u`||typeof window>`u`)return null;if(wi)return window.__cabinApp??null;wi=!0;let e=document.getElementById(`cabin-canvas`);if(!e)return fi(),null;e.setAttribute(`data-cabin-boot`,`loading`);let t=G(),n=Si()?()=>{}:Nn(t),i=null,a=null,o=null,s=null,c=null,u=!1,d=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),f=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),p=NaN,m=0,h=0,g=0,_=0,v=0,y=1,b=!1,x=e=>{},S=(e,n)=>{o&&o.setQualityMode(t.getState().qualityMode,n)},C=()=>{c?.notifyActivity();let e=!t.getState().autoFly;i?i.setAutoFly(e):t.setAutoFly(e)},w=e=>{c?.notifyActivity(),i?i.flyToChapter(e):t.setActiveChapter(e)},T=hi({store:t,canvas:e,autoStart:!1,onFocusArea:e=>{w(yi[e])},onSetViewMode:()=>{},onToggleAudio:()=>{},onEscapeInspect:()=>{c?.notifyActivity(),t.getState().uiHidden&&t.setUiHidden(!1)},onToggleCinemaTour:C,onPerfTierChange:S,onQualityModeChange:e=>{x(e)},shouldStayAwake:()=>{let e=t.getState(),n=!!i?.isActivelyMoving(),r=!!i?.isTransitioning(),a=+(e.timeOfDay===`day`),o=Math.abs(e.seasonValue-e.targetSeasonValue)>.005||Math.abs(e.dayFactor-a)>.005;return!!(n||r||b||o)},onContextRestored:()=>{x(T.getQualityMode())}});c=T;let E;try{E=Ci(e)}catch{return n(),T.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),T.showWebGLFallback(W(`fallback.webglUnavailable`,t.getState().lang)),null}d=Math.max(1,Math.round(e.clientWidth||window.innerWidth||1280)),f=Math.max(1,Math.round(e.clientHeight||window.innerHeight||720)),E.setPixelRatio(T.getCurrentDpr()),E.setSize(d,f,!1);let D=new l,O=new r(38,d/f,.1,180),k=t.getState().qualityMode,A=T.isMobileViewport();T.setPreloaderProgress(.12,W(`preloader.loadingModel`,t.getState().lang));let j,M=null;try{let[e,t]=await Promise.all([Ie(`/home/`,e=>{T.setPreloaderProgress(.12+bi(e)*.68)},{isMobile:A,qualityMode:k}),ae(`/home/`,{isMobile:A,qualityMode:k}).catch(()=>null)]);j=e,M=t}catch{return n(),T.dispose(),E.dispose(),e.setAttribute(`data-cabin-boot`,`fallback`),T.showWebGLFallback(W(`fallback.webglUnavailable`,t.getState().lang)),null}T.setPreloaderProgress(.84,W(`preloader.compilingShaders`,t.getState().lang));let N=null,P=null,ee=()=>{document.body?.classList.add(`is-dragging`),T.notifyActivity()},F=()=>{document.body?.classList.remove(`is-dragging`)};try{j.groups.Roof_Detachable.visible=!0,j.syncBlindSlats(),D.add(j.root),M&&D.add(M.root),a=bt(D,E,j,{isMobile:A,qualityMode:k,singlePass:k===`eco`}),o=ie(j.root,j.lightmapTexture,{isMobile:A,perfTier:T.getPerfTier(),qualityMode:k}),N=wn({terraceTubWater:j.propAnimNodes.terraceTubWater}),D.add(N.group),s=zt(E,D,O,{isMobile:A,initialTier:T.getPerfTier(),singlePass:k===`eco`}),S(T.getPerfTier(),A),T.attachRenderTargets({canvas:e,renderer:E,postPipeline:s,lightingRig:a,onResize:(e,t)=>{d=Math.max(1,e),f=Math.max(1,t),i?i.resize(d,f):(O.aspect=d/f,O.updateProjectionMatrix())}}),i=Fr({camera:O,domElement:e,store:t,onUserInteraction:()=>{T.notifyActivity()}}),i.resize(d,f),i.controls.addEventListener(`start`,ee),i.controls.addEventListener(`end`,F),P=oe(t,{onToggleAutoFly:C,onSelectChapter:w,onSelectSeason:e=>{T.notifyActivity(),t.setSeason(e)},onToggleTimeOfDay:()=>{T.notifyActivity();let e=t.getState().timeOfDay;t.setTimeOfDay(e===`day`?`night`:`day`)},onToggleQualityMode:()=>{T.notifyActivity();let e=t.getState().qualityMode===`ultra`?`eco`:`ultra`;T.setQualityMode(e)},onToggleUiHidden:e=>{T.notifyActivity(),t.setUiHidden(e)}})}catch{return n(),P?.dispose(),i&&(i.controls.removeEventListener(`start`,ee),i.controls.removeEventListener(`end`,F),i.dispose()),N?.dispose(),o?.dispose(),a?.dispose(),s?.dispose(),M&&(D.remove(M.root),M.dispose()),j.dispose(),T.dispose(),E.dispose(),document.body?.classList.remove(`is-dragging`),e.setAttribute(`data-cabin-boot`,`fallback`),T.showWebGLFallback(W(`fallback.webglUnavailable`,t.getState().lang)),null}let I=a,L=o,te=N,R=s,ne=i,z=P,B=t.getState(),V=B.qualityMode===`eco`,H=A||V||T.getPerfTier()!==`high`,re=!1,U=1,se=1,K=+!!B.stringLightsOn,q=B.loftBlindsOpen,ce=0,J=!1,Y={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,mainLightDimmer:B.mainLightDimmer,deskLampOn:B.deskLampOn,bedsideLampOn:B.bedsideLampOn,gardenLightsOn:B.gardenLightsOn,blindsOpen:B.loftBlindsOpen,cutawayFactor:0,isMobile:H,qualityMode:B.qualityMode,singlePass:V,hearthStage:B.hearthStage,atriumPendantOn:B.atriumPendantOn,espressoBrewing:!1,espressoCupReady:!1,terraceTubOn:B.terraceTubOn,wellnessMirrorMode:B.wellnessMirrorMode,stringLightsOn:B.stringLightsOn,vinylPlaying:!1,pillTakenToday:!1,weatherCode:B.weather.weatherCode,viewMode:`isometric`,cameraDistance:32,frontDoorOpen:!1,patioDoorOpen:!1,reducedMotion:B.reducedMotion},le={time:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,interiorWarmth:U,fireplaceGlow:0,gardenGlow:se,blindsOpen:q,windStrength:B.reducedMotion?.18:1,rainIntensity:ce,cutawayFactor:0,stringLightsGlow:K,qualityMode:B.qualityMode,singleLightBoost:V?.24:0},ue={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,fireplaceOn:B.fireplaceOn,hearthIntensity:B.hearthIntensity,chimneySmokeIntensity:B.chimneySmokeIntensity,reducedMotion:B.reducedMotion,hearthStage:B.hearthStage,terraceTubOn:B.terraceTubOn,espressoBrewing:!1,espressoSteamLevel:0,cutawayFactor:0,isInterior:!1,isMobile:H},X={time:0,dt:0,seasonValue:B.seasonValue,dayFactor:B.dayFactor,lanternsLit:!0,onsenSteaming:!0,matsuriFestival:!1,collectedCranes:gi,playerPos:_i,viewMode:`isometric`,isMobile:H,singlePass:V,reducedMotion:B.reducedMotion};x=e=>{if(u)return;let t=T.isMobileViewport(),n=e===`eco`,r=T.getPerfTier();R.setSinglePass(n),n||(R.setBypass(!1),R.setPerfTier(r,t),R.resize(d,f)),I.setRenderMode({qualityMode:e,isMobile:t,singlePass:n}),L.setQualityMode(e,t);let i=t||n||r!==`high`;Y.isMobile=i,Y.qualityMode=e,Y.singlePass=n,le.qualityMode=e,ue.isMobile=i,X.isMobile=i,X.singlePass=n};let de=(e,n,r,i)=>{let a=t.getState(),o=T.isMobileViewport(),s=a.qualityMode,c=s===`eco`,l=o||c||T.getPerfTier()!==`high`,u=xi(a.seasonValue),d=bi(a.mainLightDimmer*.72+(a.atriumPendantOn?.16:0)+(a.deskLampOn?.1:0)+(a.bedsideLampOn?.12:0)+(a.wellnessMirrorMode>0?.05:0)),f=bi((a.gardenLightsOn?.78:0)+(a.stringLightsOn?.22:0)),p=+!!a.stringLightsOn,m=bi(a.loftBlindsOpen),h=u*.45;if(a.weather.weatherCode>=51&&(h=Math.max(h,.85)),h=bi(h),!re)re=!0,U=d,se=f,K=p,q=m,ce=h;else if(e>0){let t=a.reducedMotion?40:10,n=1-Math.exp(-t*e),r=a.reducedMotion?40:4.5,i=1-Math.exp(-r*e);U+=(d-U)*n,se+=(f-se)*n,K+=(p-K)*n,q+=(m-q)*n,ce+=(h-ce)*i}let g=a.reducedMotion?1:1+.05*Math.sin(n*7.3)+.03*Math.sin(n*13.7+1.1),_=bi(a.hearthIntensity)*g;Y.time=n,Y.seasonValue=a.seasonValue,Y.dayFactor=a.dayFactor,Y.fireplaceOn=a.fireplaceOn,Y.hearthIntensity=a.hearthIntensity,Y.mainLightDimmer=a.mainLightDimmer,Y.deskLampOn=a.deskLampOn,Y.bedsideLampOn=a.bedsideLampOn,Y.gardenLightsOn=a.gardenLightsOn,Y.blindsOpen=a.loftBlindsOpen,Y.cutawayFactor=0,Y.isMobile=l,Y.qualityMode=s,Y.singlePass=c,Y.hearthStage=a.hearthStage,Y.atriumPendantOn=a.atriumPendantOn,Y.terraceTubOn=a.terraceTubOn,Y.wellnessMirrorMode=a.wellnessMirrorMode,Y.stringLightsOn=a.stringLightsOn,Y.weatherCode=a.weather.weatherCode,Y.viewMode=`isometric`,Y.cameraDistance=r,Y.reducedMotion=a.reducedMotion,I.update(Y);let v=I.getActivePointLightCount();le.time=n,le.seasonValue=a.seasonValue,le.dayFactor=a.dayFactor,le.interiorWarmth=U,le.fireplaceGlow=_,le.gardenGlow=se,le.blindsOpen=q,le.windStrength=a.reducedMotion?.18:1,le.rainIntensity=ce,le.cutawayFactor=0,le.stringLightsGlow=K,le.qualityMode=s,le.singleLightBoost=c||v<=1?.24:0,L.update(le),ue.time=n,ue.dt=e,ue.seasonValue=a.seasonValue,ue.dayFactor=a.dayFactor,ue.fireplaceOn=a.fireplaceOn,ue.hearthIntensity=a.hearthIntensity,ue.chimneySmokeIntensity=a.chimneySmokeIntensity,ue.reducedMotion=a.reducedMotion,ue.hearthStage=a.hearthStage,ue.terraceTubOn=a.terraceTubOn,ue.cutawayFactor=0,ue.isInterior=!1,ue.isMobile=l,te.update(ue),M&&(X.time=n,X.dt=e,X.seasonValue=a.seasonValue,X.dayFactor=a.dayFactor,X.lanternsLit=!0,X.onsenSteaming=!0,X.matsuriFestival=!1,X.collectedCranes=gi,X.playerPos=_i,X.viewMode=i<vi?`cutaway`:`isometric`,X.isMobile=l,X.singlePass=c,X.reducedMotion=a.reducedMotion,M.update(X))},fe=(n,r)=>{t.stepSimulation(n),ne.update(n,r);let i=!Number.isNaN(p)&&(Math.abs(O.position.x-p)>1e-4||Math.abs(O.position.y-m)>1e-4||Math.abs(O.position.z-h)>1e-4||Math.abs(O.quaternion.x-g)>1e-4||Math.abs(O.quaternion.y-_)>1e-4||Math.abs(O.quaternion.z-v)>1e-4||Math.abs(O.quaternion.w-y)>1e-4);p=O.position.x,m=O.position.y,h=O.position.z,g=O.quaternion.x,_=O.quaternion.y,v=O.quaternion.z,y=O.quaternion.w,b=i;let a=Math.hypot(O.position.x,O.position.y,O.position.z),o=ne.getCameraDistance();j.updateLod(`isometric`,a,null);let s=j.propAnimNodes.weatherAnemometer;s&&!t.getState().reducedMotion&&(s.rotation.y+=n*1.4),de(n,r,a,o),O.updateMatrixWorld(!0),R.render(n),z.update(),J||(J=!0,T.setPreloaderProgress(1),e.setAttribute(`data-cabin-boot`,`ready`),T.revealCanvas())},pe=()=>{u||(u=!0,wi=!1,document.body?.classList.remove(`is-dragging`),T.dispose(),n(),z.dispose(),ne.controls.removeEventListener(`start`,ee),ne.controls.removeEventListener(`end`,F),ne.dispose(),te.dispose(),L.dispose(),I.dispose(),R.dispose(),M&&(D.remove(M.root),M.dispose()),j.dispose(),E.dispose(),window.__cabinApp?.dispose===pe&&delete window.__cabinApp)};T.setPreloaderProgress(.88,W(`preloader.compilingShaders`,t.getState().lang)),ne.update(0,0);let me=Math.hypot(O.position.x,O.position.y,O.position.z),Z=ne.getCameraDistance();j.updateLod(`isometric`,me,null),de(0,0,me,Z),O.updateMatrixWorld(!0);let he=R.ensureReady();if(typeof E.compileAsync==`function`)try{await Promise.all([E.compileAsync(D,O),he])}catch{E.compile(D,O),await he}else E.compile(D,O),await he;if(u||(R.render(0),typeof requestAnimationFrame==`function`&&await new Promise(e=>{requestAnimationFrame(()=>e())}),u))return null;T.setPreloaderProgress(.96,W(`preloader.ready`,t.getState().lang));let ge={store:t,navigation:ne,lightingRig:I,postPipeline:R,seasonMaterials:L,particles:te,hud:z,scene:D,camera:O,renderer:E,lifecycle:T,cabin:j,loadedCabin:j,japanWorld:M,getPerfTier:()=>T.getPerfTier(),getQualityMode:()=>t.getState().qualityMode,setQualityMode:e=>{T.notifyActivity(),T.setQualityMode(e)},getAssetVariant:()=>j.assetVariant,getActivePointLightCount:()=>I.getActivePointLightCount(),isIdleThrottled:()=>T.isIdleThrottled(),getTargetFps:()=>T.getTargetFps(),dispose:pe};return window.__cabinApp=ge,T.start(fe),ge}typeof document<`u`&&(document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,()=>{Ti()},{once:!0}):Ti());