const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/postprocessingVendor-S6KT0TII.js","assets/vendor-three-core-Cz92Sknm.js","assets/vendor-postprocessing-DJ1nvzLx.js"])))=>i.map(i=>d[i]);
import{$ as e,B as t,Cn as n,Dt as r,Et as i,F as a,Hn as o,L as s,Ln as c,Mn as l,Q as u,Rt as d,T as f,Un as p,bn as m,c as h,d as g,dt as _,f as v,ft as y,gt as b,ir as x,j as S,jn as C,jt as w,kn as T,l as E,lt as D,nr as O,p as k,rr as A,s as j,st as M,ut as N,wt as P,x as F,z as I}from"./vendor-three-core-Cz92Sknm.js";import{a as L,i as R,n as z,r as B,t as V}from"./vendor-three-addons-DrsaaTWP.js";import{t as H}from"./vendor-three-Drew2hq-.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var U={version:`1.0.0`,title:`ChillPark 3D Personal HQ Island`,coordinateSystem:{threeUp:`Y`,blenderUp:`Z`,formula:`blenderPos = [threePos.x, -threePos.z, threePos.y] (matches Blender glTF export_yup=True)`},assets:{desktopGlb:`/home/models/island_world.glb`,mobileGlb:`/home/models/island_world_mobile.glb`,desktopLightmap:`/home/textures/island_lightmap.webp`,mobileLightmap:`/home/textures/island_lightmap_mobile.webp`,waterNormal:`/home/textures/water_normal.webp`},budgets:{desktopGlbMaxBytes:4718592,mobileGlbMaxBytes:2306867,desktopLightmapMaxBytes:996147,mobileLightmapMaxBytes:367001,mobileColdPayloadMaxBytes:4194304,mobileMaxDrawCalls:120,desktopMaxDrawCalls:150,mobileMaxPrograms:48},island:{widthX:26,depthZ:22,seaLevelY:0,plinthBottomY:-1.6,tiers:{waterfront:.75,ridge:1.65,crown:2.55,apex:3.1},sdfLobes:[{id:`main`,cx:0,cz:0,rx:13,rz:11,sminK:2.2},{id:`onsen_promontory`,cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},{id:`south_jetty`,cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8}]},materials:{Mat_Basalt_Plinth:{hex:`#1E2228`,roughness:.86,metallic:0,lightmapped:!0,family:`terrain`},Mat_Basalt_Paver:{hex:`#2B3038`,roughness:.8,metallic:0,lightmapped:!0,family:`terrain`},Mat_Travertine_Wall:{hex:`#D8CEC0`,roughness:.74,metallic:0,lightmapped:!0,family:`arch`},Mat_Cedar_Slat:{hex:`#9A663F`,roughness:.64,metallic:0,lightmapped:!0,family:`arch`},Mat_Oak_Deck:{hex:`#6B4B32`,roughness:.68,metallic:0,lightmapped:!0,family:`arch`},Mat_Bronze_Frame:{hex:`#2A2623`,roughness:.38,metallic:.88,lightmapped:!0,family:`arch`},Mat_Glass_LowIron:{hex:`#D7E6E4`,roughness:.06,metallic:.05,alpha:.32,lightmapped:!1,family:`glass`},Mat_Terracotta_Accent:{hex:`#B85136`,roughness:.72,metallic:0,lightmapped:!0,family:`arch`},Mat_Foliage_Atlas:{hex:`#486043`,roughness:.78,metallic:0,alphaCutoff:.45,lightmapped:!1,family:`foliage`},Mat_Water_Onsen:{hex:`#3B8A8C`,roughness:.1,metallic:.04,alpha:.82,lightmapped:!1,family:`glass`},Mat_Emissive_Warm:{hex:`#FFB969`,roughness:.9,metallic:0,emissiveStrength:2.2,lightmapped:!1,family:`emissive`},Mat_Emissive_Signal:{hex:`#34D399`,roughness:.4,metallic:0,emissiveStrength:2,lightmapped:!1,family:`emissive`},Mat_Metal_Silver:{hex:`#C8CFD8`,roughness:.24,metallic:.85,lightmapped:!1,family:`arch`},Mat_Brass_Warm:{hex:`#C9A45C`,roughness:.3,metallic:.9,lightmapped:!1,family:`arch`}},overview:{stationIndex:0,id:`overview`,cameraDesktop:{pos:[22.8,10.6,23.6],target:[0,2.75,-.6]},mobileDistanceMultiplier:1.76,mobileTargetOffsetY:-.75,copy:{zh:{shortLabel:`全島總覽`,title:`ChillPark 微縮主嶼`,summary:`六座建築地標立於玄武岩海島，隨日夜與四季靜靜呼吸。`,cta:`探索六大地標`},en:{shortLabel:`Overview`,title:`ChillPark Island`,summary:`Six architectural landmarks resting on a basalt sanctuary, shifting softly with tide, light, and season.`,cta:`Explore Landmarks`}}},landmarks:[{stationIndex:1,id:`hq`,route:`/`,collection:`Col_Landmark_HQ`,tier:`crown`,threePos:[.4,2.55,.2],blenderPos:[.4,-.2,2.55],footprint:[6.8,5.2],peakY:6.2,hitbox:{center:[.4,4.15,.2],size:[6.4,3.3,4.8]},meltZone:[.4,2.55,.2,5.8],cameraDesktop:{pos:[5,6.2,9.6],target:[.4,3.85,.2]},mobileDistanceMultiplier:1.26,pivots:[{name:`Pivot_HQ_GlassDoor`,threePos:[.4,3.65,2.15],blenderPos:[.4,-2.15,3.65],motion:`slide_x`,amplitude:1.35},{name:`Pivot_HQ_Beacon`,threePos:[2.2,5.65,-.8],blenderPos:[2.2,.8,5.65],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`主嶼指揮閣`,title:`主嶼指揮閣`,summary:`懸挑雪松屋簷俯瞰海灣，掌管全港泊車即時搜尋與路線比較。`,mechanicLabel:`展開玻璃廳與海港風標`,cta:`前往 ChillPark ↗`},en:{shortLabel:`ChillPark HQ`,title:`ChillPark Main Pavilion`,summary:`Cantilevered cedar eaves overlooking the cove — headquarters for Hong Kong live parking search.`,mechanicLabel:`Slide Atrium & Sweep Vane`,cta:`Open ChillPark ↗`}}},{stationIndex:2,id:`jp`,route:`/jp/`,collection:`Col_Landmark_JP`,tier:`ridge`,threePos:[-7.6,1.65,-2.2],blenderPos:[-7.6,2.2,1.65],footprint:[5.4,4.6],peakY:5.5,hitbox:{center:[-7.6,3.55,-2.2],size:[6,4,5.2]},meltZone:[-7.6,1.65,-2.2,6.2],cameraDesktop:{pos:[-13.4,5.8,4.2],target:[-7.6,3.15,-2.2]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_JP_ShishiOdoshi`,threePos:[-9.1,2.25,-.75],blenderPos:[-9.1,.75,2.25],motion:`tip_z`,amplitude:-.56},{name:`Pivot_JP_RopewayCar`,threePos:[-7.6,4.85,-3.55],blenderPos:[-7.6,3.55,4.85],motion:`glide_x`,amplitude:1.6}],copy:{zh:{shortLabel:`仙台藏王湯屋`,title:`仙台・藏王湯屋`,summary:`檜木飛簷映照火山露天湯池，收錄東北雪國行程與選宿手冊。`,mechanicLabel:`傾倒鹿威與啟動纜車`,cta:`打開冬日旅程手冊 ↗`},en:{shortLabel:`Sendai Onsen`,title:`Sendai & Zao Onsen Pavilion`,summary:`Sweeping cedar eaves over a volcanic rotenburo pool, housing the Tohoku winter journey and hotel guide.`,mechanicLabel:`Tip Shishi-Odoshi & Glide Ropeway`,cta:`Open Trip Guide ↗`}}},{stationIndex:3,id:`ielts8`,route:`/ielts8/`,collection:`Col_Landmark_IELTS`,tier:`apex`,threePos:[-3.8,3.1,-6.4],blenderPos:[-3.8,6.4,3.1],footprint:[3.8,3.8],peakY:9.8,hitbox:{center:[-3.8,6.45,-6.4],size:[4.4,6.9,4.4]},meltZone:[-3.8,3.1,-6.4,4.5],cameraDesktop:{pos:[5.6,9.4,3.8],target:[-3.8,6.3,-6.4]},mobileDistanceMultiplier:1.28,pivots:[{name:`Pivot_IELTS_Louvers_L`,threePos:[-4.75,5.85,-4.65],blenderPos:[-4.75,4.65,5.85],motion:`swing_y`,amplitude:-.78},{name:`Pivot_IELTS_Louvers_R`,threePos:[-2.85,5.85,-4.65],blenderPos:[-2.85,4.65,5.85],motion:`swing_y`,amplitude:.78},{name:`Pivot_IELTS_Armillary`,threePos:[-3.8,8.95,-6.4],blenderPos:[-3.8,6.4,8.95],motion:`spin_y`,amplitude:6.283185}],copy:{zh:{shortLabel:`學術書塔`,title:`學術書塔`,summary:`洞石與垂木交織的島嶼燈塔，每日十分鐘精進 IELTS 8.0 詞彙與寫作。`,mechanicLabel:`開啟百葉書窗與渾儀`,cta:`進入每日詞彙訓練 ↗`},en:{shortLabel:`Library Tower`,title:`IELTS 8 Archival Tower`,summary:`Travertine and vertical-cedar campanile crowned by an armillary beacon for daily IELTS 8.0 study.`,mechanicLabel:`Open Louvers & Spin Armillary`,cta:`Open Study Folio ↗`}}},{stationIndex:4,id:`1takepass`,route:`/1takepass/`,collection:`Col_Landmark_1TP`,tier:`ridge`,threePos:[7.8,1.65,-2.6],blenderPos:[7.8,2.6,1.65],footprint:[6,4.4],peakY:5.4,hitbox:{center:[7.8,3.45,-2.6],size:[6.4,3.9,4.8]},meltZone:[7.8,1.65,-2.6,5.4],cameraDesktop:{pos:[14.4,6,4.4],target:[7.8,3.1,-2.6]},mobileDistanceMultiplier:1.24,pivots:[{name:`Pivot_1TP_Car`,threePos:[7.8,3.18,-2.6],blenderPos:[7.8,2.6,3.18],motion:`arc_car`,amplitude:1},{name:`Pivot_1TP_SignalGantry`,threePos:[8.6,4.25,-1.65],blenderPos:[8.6,1.65,4.25],motion:`signal_cycle`,amplitude:1}],copy:{zh:{shortLabel:`駕考天橋館`,title:`都市駕考天橋館`,summary:`弧形洞石高架橋橫越東岸岩隙，收錄三百題 1A 自動波筆試與路標庫。`,mechanicLabel:`轉綠燈並駛過天橋`,cta:`開始 1A 筆試練習 ↗`},en:{shortLabel:`Driving Overpass`,title:`Urban Driving Overpass`,summary:`Curved travertine hillside flyover and glazed study lounge with 300 HK 1A driving exam questions.`,mechanicLabel:`Green Signal & Run Coupe`,cta:`Start 1A Practice ↗`}}},{stationIndex:5,id:`workout`,route:`/workout/`,collection:`Col_Landmark_Workout`,tier:`waterfront`,threePos:[6.8,.75,4.4],blenderPos:[6.8,-4.4,.75],footprint:[5,4],peakY:4.5,hitbox:{center:[6.8,2.6,4.4],size:[5.4,3.8,4.4]},meltZone:[6.8,.75,4.4,4.8],cameraDesktop:{pos:[13.2,5,11.4],target:[6.8,2.3,4.4]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Workout_Skylight`,threePos:[6.8,3.65,4.05],blenderPos:[6.8,-4.05,3.65],motion:`tilt_x`,amplitude:.49},{name:`Pivot_Workout_Dial`,threePos:[6.8,2.55,5.75],blenderPos:[6.8,-5.75,2.55],motion:`sweep_z`,amplitude:-6.283185}],copy:{zh:{shortLabel:`日光健身室`,title:`日光玻璃健身室`,summary:`鋸齒天窗引入海岸晨光，以精準六十分鐘訓練計時器刻畫每日節奏。`,mechanicLabel:`開啟鋸齒天窗與計時盤`,cta:`啟動訓練計時器 ↗`},en:{shortLabel:`Athletic Studio`,title:`Sunlit Glass Athletic Studio`,summary:`Sawtooth north-light studio cantilevered over the waterfront deck for 60-minute interval workouts.`,mechanicLabel:`Open Skylight & Sweep Timer`,cta:`Launch Workout Timer ↗`}}},{stationIndex:6,id:`pillsreminder`,route:`/pillsreminder/`,collection:`Col_Landmark_Pills`,tier:`waterfront`,threePos:[-6.4,.75,4.8],blenderPos:[-6.4,-4.8,.75],footprint:[4.6,3.8],peakY:4.6,hitbox:{center:[-6.4,2.65,4.8],size:[5,4,4.2]},meltZone:[-6.4,.75,4.8,5],cameraDesktop:{pos:[-12.4,4.8,11.8],target:[-6.4,2.2,4.8]},mobileDistanceMultiplier:1.22,pivots:[{name:`Pivot_Pills_Vent_L`,threePos:[-6.85,3.85,4.8],blenderPos:[-6.85,-4.8,3.85],motion:`tilt_z`,amplitude:.42},{name:`Pivot_Pills_Vent_R`,threePos:[-5.95,3.85,4.8],blenderPos:[-5.95,-4.8,3.85],motion:`tilt_z`,amplitude:-.42}],copy:{zh:{shortLabel:`草本溫室`,title:`靜謐草本溫室`,summary:`黑銅拱架覆蓋琉璃花房，以溫和清晰節律陪伴每日服藥與照護紀錄。`,mechanicLabel:`升起溫室蝶翼天窗`,cta:`檢視四日食藥表 ↗`},en:{shortLabel:`Apothecary`,title:`Botanical Apothecary Greenhouse`,summary:`Ribbed bronze conservatory over a travertine reflection pond keeping calm daily medication logs.`,mechanicLabel:`Lift Butterfly Ridge Vents`,cta:`Open Dose Schedule ↗`}}}],ambientPivots:[{name:`Pivot_Dock_Boat`,threePos:[2.2,.04,10.2],blenderPos:[2.2,-10.2,.04],motion:`bob_water`,amplitude:.06}]},W=`modulepreload`,G=function(e){return`/home/`+e},K={},q={},J=function(e){return e.pathname.endsWith(`.css`)},Y=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},ee=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=G(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=J(i);return Y(K,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?q[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:W,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete q[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(q[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},X=()=>typeof navigator<`u`&&`audioSession`in navigator?navigator.audioSession:null;function te(e){try{let e=X();e&&(e.type=`ambient`)}catch{}try{e.resume().catch(()=>{});let t=e.createBufferSource();t.buffer=e.createBuffer(1,1,22050),t.connect(e.destination),t.onended=()=>t.disconnect(),t.start(0)}catch{}}function ne(e){let t=typeof window<`u`?window:null,n=typeof document<`u`?document:null,r=`idle`,i=!1,a=null,o=null,s=null,c=null,l=null,u=!1,d=!1,f=t=>{!d&&r!==t&&e(r=t)},p=()=>{l!==null&&(clearTimeout(l),l=null)},m=()=>!d&&i&&!!a&&!n?.hidden,h=e=>{!t||u===e||e&&d||(u=e,e?t.addEventListener(`pointerdown`,v,{capture:!0,once:!0}):t.removeEventListener(`pointerdown`,v,{capture:!0}))},g=()=>{if(!m()||!a)return;let e=a.state;e===`running`?(h(!1),o?.setMuted(!1),o?.fadeIn(200),f(`on`)):(e===`interrupted`||e===`suspended`)&&(f(`interrupted`),h(!0))},_=async()=>{m()&&a&&(await a.resume().catch(()=>{}),g())};function v(){u=!1,m()&&a&&(te(a),_())}let y=()=>{X()?.state===`active`&&_()},b=()=>{p(),!d&&a&&i&&(n?.hidden?(o?.fadeOut(180),l=setTimeout(()=>{l=null,n.hidden&&a?.state===`running`&&a.suspend().catch(()=>{})},220)):_())},x=(e,r)=>{e[r](`statechange`,g),X()?.[r]?.(`statechange`,y),n?.[r](`visibilitychange`,b),t?.[r](`pageshow`,b)};return{async toggle(){if(d||!t)return;if(i&&r===`on`){i=!1,h(!1),p(),o?.setMuted(!0),f(`muted`);return}if(!a){let e=t.AudioContext||t.webkitAudioContext;if(!e)return;a=new e,x(a,`addEventListener`)}i=!0,h(!1),p(),te(a);let e=a,l=o??await(s??=ee(()=>import(`./islandAudioEngine-CbDklPBc.js`).then(t=>d||a!==e?null:(o=t.mountIslandAudio(e,c??{}),c&&o.update(c),o)),[]).catch(()=>(s=null,null)));!d&&a&&(l?i?n?.hidden?b():a.state===`running`?g():await _():(l.setMuted(!0),f(`muted`)):(i=!1,f(`idle`)))},sync(e){c=e,o?.update(e)},playSfx(e){!d&&r===`on`&&o&&a?.state===`running`&&o.playSfx(e)},getState:()=>r,dispose(){if(d)return;d=!0,i=!1,p(),h(!1);let e=a;a=null,e&&x(e,`removeEventListener`),o?.dispose(),o=null,e&&e.state!==`closed`&&e.close().catch(()=>{})}}}var re=34,ie=36,ae=M.degToRad(52),Z=36,oe=52,se=450,ce=1.08,le=.35,ue=.85,de=-.65,et=.72,tt=.62,nt=2/.3,rt=225e-6,it=1e-4,at=new A(0,1,0);function ot(e,t,n){return e<t?t:e>n?n:e}function st(e,t,n,r,i){let a=r*i,o=1/(1+a+.48*a*a+.235*a*a*a),s=e.x-t.x,c=e.y-t.y,l=e.z-t.z,u=(n.x+r*s)*i,d=(n.y+r*c)*i,f=(n.z+r*l)*i;n.x=(n.x-r*u)*o,n.y=(n.y-r*d)*o,n.z=(n.z-r*f)*o,e.x=t.x+(s+u)*o,e.y=t.y+(c+d)*o,e.z=t.z+(l+f)*o}function ct(e,t){let n=Math.max(.1,e/Math.max(1,t));if(t<=se&&n>=1)return ie;if(n>=1.2)return re;if(n<.85)return ot(M.radToDeg(2*Math.atan(Math.tan(ae*.5)/n)),Z,oe);let r=(n-.85)/.35;return M.lerp(42,re,r)}function lt(e,t){for(let n=0;n<e.landmarks.length;n+=1)if(e.landmarks[n].stationIndex===t)return e.landmarks[n];return e.landmarks[t-1]??null}function ut(e,t,n,r,i){let a=new B(e,t);a.enableDamping=!0,a.dampingFactor=.065,a.zoomSpeed=.85,a.enablePan=!1,a.minPolarAngle=.28,a.maxPolarAngle=1.38,a.minDistance=6,a.maxDistance=68;let o=Math.max(1,t.clientWidth||(typeof window<`u`?window.innerWidth:1440)),s=Math.max(1,t.clientHeight||(typeof window<`u`?window.innerHeight:900)),c=typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,l=o<768||c,u=!1;a.rotateSpeed=l?tt:et;let d=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,f=d?d.matches:!1,p=new A,m=new A,h=new A,g=new A,_=new A,v=new A,y=new A,b=new A,x=new A,S=new A,C=new A,w=new A,T=new A,E=new A,D=new A,O=!1,k=!1,j=!1,N=!1,P=0,F=0,I=`overview`,L=`overview`,R=!1,z=0,V=0,H=0,U=0;function W(){y.lengthSq()>0&&(e.position.sub(y),y.set(0,0,0))}function G(){S.copy(e.position),C.copy(a.target),a.enableDamping=!1,a.update(0),e.position.copy(S),a.target.copy(C),a.update(0),a.enableDamping=!0}function K(e,t,r,i,a){let c=e>0?lt(n,e):null,u=c?c.cameraDesktop:n.overview.cameraDesktop,d=c?c.mobileDistanceMultiplier:n.overview.mobileDistanceMultiplier;i.set(u.pos[0],u.pos[1],u.pos[2]),a.set(u.target[0],u.target[1],u.target[2]);let f=Math.max(.1,o/Math.max(1,s)),p=s<=se&&f>=1,m=f<.85,h=f>=1.2&&!p,g=1,_=0,v=0;if(p)g=ce,v=r&&t===`focus`?ue:0;else if(m)g=d,_=t===`focus`&&e>0?de:n.overview.mobileTargetOffsetY;else if(h)v=r&&t===`focus`?le:0;else{let i=ot((f-.85)/.35,0,1);if(l){let r=t===`focus`&&e>0?de:n.overview.mobileTargetOffsetY;g=M.lerp(d,1,i),_=M.lerp(r,0,i)}else v=r&&t===`focus`?le:0}g!==1&&(D.subVectors(i,a).multiplyScalar(g),i.copy(a).add(D)),_!==0&&(a.y+=_),v!==0&&(w.subVectors(a,i).normalize(),T.crossVectors(w,at),T.lengthSq()>1e-6&&(T.normalize(),a.addScaledVector(T,v)))}let q=!1;function J(t,n){k=!1,q=!1,h.set(0,0,0),g.set(0,0,0),H=0,U=0,y.set(0,0,0),e.position.copy(p),a.target.copy(m),G(),P=t,F=t,L=n,I=n,i(t,n)}function Y(e,t,n){n||f?J(e,t):(W(),G(),k||(h.set(0,0,0),g.set(0,0,0)),F=e,L=t,I=t,k=!0)}function ee(){R||(k=!1,q=!1,h.set(0,0,0),g.set(0,0,0),j=!0,N=!0,r())}function X(){j=!1}function te(e){(f=e.matches)&&(W(),H=0,U=0)}return a.addEventListener(`start`,ee),a.addEventListener(`end`,X),d&&typeof d.addEventListener==`function`&&d.addEventListener(`change`,te),e.aspect=o/s,e.fov=ct(o,s),e.updateProjectionMatrix(),K(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),G(),{controls:a,flyToStation:function(t,r,i=!1){if(R)return;let o=ot(Math.round(t),0,n.landmarks.length);r===`focus`&&I===`overview`?(_.copy(e.position).sub(y),v.copy(a.target),O=!0):r===`overview`&&(O=!1),u=r===`focus`&&o>0,N=!1,q=!1,K(o,r,u,p,m),Y(o,r,i)},returnFromFocus:function(e=!1){R||(u=!1,N=!1,O?(p.copy(_),m.copy(v),O=!1,q=!0):(q=!1,K(0,`overview`,!1,p,m)),Y(0,`overview`,e))},handleResize:function(t,n,r,i){if(R)return;let c=o,d=s,h=u,g=l;if(o=Math.max(1,t),s=Math.max(1,n),l=r,u=i,a.rotateSpeed=r?tt:et,e.aspect=o/s,e.fov=ct(o,s),e.updateProjectionMatrix(),k){q||K(F,L,u,p,m);return}let _=g!==r||Math.abs(c-o)>2||Math.abs(d-s)>2;h!==u&&I===`focus`&&P>0&&!N?(q=!1,K(P,`focus`,u,p,m),Y(P,`focus`,f)):_&&P===0&&I===`overview`&&!N&&(W(),K(0,`overview`,!1,p,m),e.position.copy(p),a.target.copy(m),G())},update:function(t,n,r){if(R)return!1;let o=t>0?Math.min(t,.05):.016;b.copy(e.position),x.copy(a.target),W();let s=!1;if(k){st(e.position,p,h,nt,o),st(a.target,m,g,nt,o);let t=e.position.distanceToSquared(p),n=a.target.distanceToSquared(m);if(t<rt&&n<it){e.position.copy(p),a.target.copy(m),h.set(0,0,0),g.set(0,0,0),k=!1,q=!1,P=F;let t=L;I=t,G(),s=!0,i(P,t)}else e.lookAt(a.target)}else a.update(o);if(f)H=0,U=0;else if(!r){let e=k||j?0:z,t=k||j?0:V,n=1-Math.exp(-5.5*o);H+=(e-H)*n,U+=(t-U)*n,Math.abs(e-H)<1e-4&&(H=e),Math.abs(t-U)<1e-4&&(U=t)}if(Math.abs(H)>1e-5||Math.abs(U)>1e-5){let t=e.position.distanceTo(a.target),n=Math.min(.42,t*.013),r=Math.min(.24,t*.008);w.subVectors(a.target,e.position).normalize(),T.crossVectors(w,at),T.lengthSq()>1e-6?T.normalize():T.set(1,0,0),E.crossVectors(T,w).normalize(),y.set(0,0,0).addScaledVector(T,H*n).addScaledVector(E,U*r),e.position.add(y),e.lookAt(a.target)}return k||s||b.distanceToSquared(e.position)>1e-10||x.distanceToSquared(a.target)>1e-10},isFlying:()=>k,setPointerParallax:function(e,t){Number.isFinite(e)&&Number.isFinite(t)&&(z=ot(e,-1,1),V=ot(t,-1,1))},dispose:function(){R||(R=!0,k=!1,W(),a.removeEventListener(`start`,ee),a.removeEventListener(`end`,X),d&&typeof d.removeEventListener==`function`&&d.removeEventListener(`change`,te),a.dispose())}}}var dt=1,en=8,tn=350,nn=900,rn=50;function an(e,t,n,r,i,a,o){let s=new _({visible:!1,depthWrite:!1,colorWrite:!1}),c=[],l=[];for(let e=0;e<r.landmarks.length;e+=1){let t=r.landmarks[e],[i,a,o]=t.hitbox.center,[u,d,f]=t.hitbox.size,p=new j(u,d,f),m=new N(p,s);m.name=`PickProxy_${t.id}`,m.position.set(i,a,o),m.visible=!0,m.layers.set(dt),m.userData.landmarkId=t.id,m.matrixAutoUpdate=!1,m.updateMatrix(),m.updateMatrixWorld(!0),n.add(m),c.push(m),l.push({id:t.id,pos:new A(i,a,o)})}let u=new m;u.layers.set(dt);let d=new O,f=new A,p=[],h=new Set,g=null,v=0,y=0,b=0,x=0,S=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,C=!1,w=!1,T=0,E=0,D=-1/0,k=null,M=!1;function P(t){t!==k&&(k=t,e.style.cursor=t===null?``:`pointer`,o&&o(t))}function F(n,r,i){let a=e.getBoundingClientRect();if(a.width<=0||a.height<=0)return null;let o=n-a.left,s=r-a.top;if(d.set(o/a.width*2-1,-(s/a.height)*2+1),t.updateMatrixWorld(),p.length=0,u.setFromCamera(d,t),u.intersectObjects(c,!1,p),p.length>0){let e=p[0].object.userData.landmarkId;if(e)return e}if(!i)return null;let m=null,h=nn;for(let e=0;e<l.length;e+=1){let n=l[e];if(f.copy(n.pos).project(t),f.z<-1||f.z>1)continue;let r=(f.x*.5+.5)*a.width,i=(-f.y*.5+.5)*a.height,c=r-o,u=i-s,d=c*c+u*u;d<=h&&(h=d,m=n.id)}return m}function I(e){M||(e.pointerType!==`mouse`||e.button===0)&&(h.add(e.pointerId),h.size===1?(g=e.pointerId,v=e.clientX,y=e.clientY,b=performance.now(),x=1):h.size>x&&(x=h.size))}function L(e){if(M)return;let t=h.has(e.pointerId)&&e.pointerId===g&&x===1;if(h.delete(e.pointerId),h.size===0&&(g=null,x=0),!t)return;let n=Math.hypot(e.clientX-v,e.clientY-y),r=performance.now()-b;if(n>=en||r>=tn)return;let i=e.pointerType!==`mouse`,o=F(e.clientX,e.clientY,i);o!==null&&a(o)}function R(e){h.has(e.pointerId)&&(h.delete(e.pointerId),e.pointerId===g&&(g=null),h.size===0&&(x=0))}function z(){h.clear(),g=null,x=0}function B(e){M||e.pointerType===`mouse`&&(!S||S.matches)&&(T=e.clientX,E=e.clientY,C=!0,w=!0)}function V(){C=!1,w=!1,P(null)}return e.addEventListener(`pointerdown`,I),e.addEventListener(`pointerup`,L),e.addEventListener(`pointercancel`,R),e.addEventListener(`pointermove`,B),e.addEventListener(`pointerleave`,V),typeof window<`u`&&(window.addEventListener(`pointerup`,R),window.addEventListener(`pointercancel`,R),window.addEventListener(`blur`,z)),{updateHover:function(){if(M||!C||!w||i()||h.size>0)return;let e=performance.now();e-D<rn||(D=e,w=!1,P(F(T,E,!1)))},dispose:function(){if(!M){M=!0,e.removeEventListener(`pointerdown`,I),e.removeEventListener(`pointerup`,L),e.removeEventListener(`pointercancel`,R),e.removeEventListener(`pointermove`,B),e.removeEventListener(`pointerleave`,V),typeof window<`u`&&(window.removeEventListener(`pointerup`,R),window.removeEventListener(`pointercancel`,R),window.removeEventListener(`blur`,z)),k!==null&&(k=null,e.style.cursor=``);for(let e=0;e<c.length;e+=1){let t=c[e];n.remove(t),t.geometry.dispose()}c.length=0,l.length=0,p.length=0,h.clear(),s.dispose()}}}}var on=0,sn=6,cn=90,ln=380,un=240,dn=16,er=400;function tr(e){if(!e||typeof e!=`object`||!(`tagName`in e))return!1;let t=e,n=typeof t.tagName==`string`?t.tagName.toUpperCase():``;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||!!t.isContentEditable}function nr(e,t){return t===1?e*dn:t===2?e*er:e}function rr(e,t,n,r,i){let a=!1,o=0,s=-1/0,c=0;function l(e){if(a)return;let r=t(),i=Math.max(on,Math.min(sn,r+e));i!==r&&n(i)}function u(e){if(a||e.ctrlKey)return;e.stopPropagation(),e.preventDefault();let t=nr(e.deltaX,e.deltaMode),n=nr(e.deltaY,e.deltaMode),r=Math.abs(n)>=Math.abs(t)?n:t;if(r===0)return;let i=performance.now();if(i-s<ln)o=0,c=i;else if((i-c>un||o!==0&&Math.sign(r)!==Math.sign(o))&&(o=0),c=i,o+=r,Math.abs(o)>=cn){let e=o>0?1:-1;o=0,s=i,l(e)}}function d(e){if(a||e.ctrlKey||e.metaKey||e.altKey||tr(e.target))return;let t=e.key;if(t===`0`)e.preventDefault(),n(0);else if(t.length===1&&t>=`1`&&t<=`7`)e.preventDefault(),n(Number(t)-1);else if(t===`ArrowUp`)e.preventDefault(),l(-1);else if(t===`ArrowDown`)e.preventDefault(),l(1);else if(t===`Escape`){if(e.repeat)return;e.preventDefault(),r()}else if(t===`m`||t===`M`){if(e.repeat)return;e.preventDefault(),i()}}return e.addEventListener(`wheel`,u,{passive:!1}),typeof window<`u`&&window.addEventListener(`keydown`,d),{step:l,dispose:function(){a||(a=!0,e.removeEventListener(`wheel`,u),typeof window<`u`&&window.removeEventListener(`keydown`,d))}}}var ir=1.05,ar=.68,or=2500,sr=1/30,cr=2,lr=1.5;function ur(e){return e===`ultra`?cr:lr}function dr(){return typeof window>`u`||!Number.isFinite(window.devicePixelRatio)?1:Math.max(1,window.devicePixelRatio)}function ei(){if(typeof window>`u`)return`eco`;let e=new URLSearchParams(window.location.search).get(`quality`);if(e===`eco`||e===`ultra`)return e;let t=typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches,n=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent),r=navigator.maxTouchPoints>1&&window.innerWidth<1024;return t||n||r?`eco`:`ultra`}function ti(e,t){let n=dr(),r=new L({canvas:e,powerPreference:t===`ultra`?`high-performance`:`default`,antialias:t===`eco`&&n<=1.25,alpha:!1,depth:!0,stencil:!1,preserveDrawingBuffer:!1});r.outputColorSpace=T,r.toneMapping=6,r.toneMappingExposure=ir,r.shadowMap.enabled=!0,r.shadowMap.type=1,r.shadowMap.autoUpdate=!1,r.shadowMap.needsUpdate=!0,r.info.autoReset=!1;let i=r.getContext(),a=i.getParameter(i.MAX_RENDERBUFFER_SIZE)||0,o=!!r.extensions.get(`EXT_color_buffer_half_float`),s=a>=4096&&o,c=t===`ultra`&&s?`ultra`:`eco`,l=new C,u=Math.max(1,e.clientWidth||window.innerWidth||1),d=Math.max(1,e.clientHeight||window.innerHeight||1),f=new P(34,u/d,.25,420),m=new p;typeof document<`u`&&m.connect(document);let h=null,g=null,_=0,v=Math.min(n,ur(c)),y=!0,b=!1,x=!1,S=!1,w=!1,E=performance.now(),D=performance.now(),O=0,k=60,A=0,j=0,M=0,N=null,F={dt:0,elapsed:0,frameMs:16.67,isIdle:!1,tier:c};function I(){h&&=(h.dispose(),null);let e=new R(r),t=new z;h=e.fromScene(t,.04),l.environment=h.texture,l.environmentIntensity=ar,t.dispose(),e.dispose()}function B(){g&&=(g.dispose(),null)}function V(){f.aspect=u/d,f.updateProjectionMatrix(),r.setPixelRatio(v),g?g.setSize(u,d,!1):r.setSize(u,d,!1)}async function H(e){let{createDesktopComposer:t}=await ee(async()=>{let{createDesktopComposer:e}=await import(`./postprocessingVendor-S6KT0TII.js`);return{createDesktopComposer:e}},__vite__mapDeps([0,1,2]));x||b||e!==_||(B(),g=t(r,l,f),r.toneMapping=0,r.toneMappingExposure=ir,V())}function U(){E=performance.now(),O=0,w=!1}function W(){y=!0,r.shadowMap.needsUpdate=!0}function G(e=0){x||b||(y&&=(r.shadowMap.needsUpdate=!0,!1),r.info.reset(),g?g.render(e):r.render(l,f),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0)}function K(e){if(x||b||typeof document<`u`&&document.hidden)return;m.update(e);let t=Math.min(Math.max(m.getDelta(),0),.1),n=performance.now(),r=!S&&n-E>or;w=r;let i=t;if(r){if((O+=t)<sr)return;O=Math.min(O-sr,sr*.5),i=Math.min(Math.max((n-D)/1e3,.004),.1)}D=n;let a=i*1e3,o=i>.001?Math.min(120,1/i):60;k+=(o-k)*.12,F.dt=i,F.elapsed=m.getElapsed(),F.frameMs=a,F.isIdle=r,F.tier=c,N&&N(F),G(i)}function q(){N=null,r.setAnimationLoop(null)}function J(e){e.preventDefault(),b=!0;try{B()}catch{g=null}}function Y(){x||(b=!1,I(),V(),c===`ultra`&&H(++_),W(),U())}return I(),V(),e.addEventListener(`webglcontextlost`,J,!1),e.addEventListener(`webglcontextrestored`,Y,!1),{renderer:r,scene:l,camera:f,timer:m,getQualityTier:()=>c,setQualityTier:async function(e){let t=e===`ultra`&&s?`ultra`:`eco`,n=++_;return c=t,v=Math.min(dr(),ur(t)),t===`ultra`?await H(n):(B(),r.toneMapping=6,r.toneMappingExposure=ir,V()),W(),U(),c},resize:function(e,t){u=Math.max(1,Math.round(e)),d=Math.max(1,Math.round(t));let n=ur(c);v=Math.max(1,Math.min(v,dr(),n)),V()},setDpr:function(e){if(!Number.isFinite(e))return;let t=Math.min(dr(),ur(c)),n=Math.max(1,Math.min(e,t));Math.abs(n-v)<.01||(v=n,V())},markActive:U,setBusy:function(e){S=e,e&&U()},markShadowDirty:W,prewarm:async function(e=l,t=f){x||b||c===`ultra`&&!g&&(await H(++_),x||b)||(await r.compileAsync(e,t),x||b||(r.shadowMap.needsUpdate=!0,y=!1,r.info.reset(),g&&e===l&&t===f?g.render(0):r.render(e,t),A=r.info.render.calls,j=r.info.render.triangles,M=r.info.programs?.length??0))},start:function(e){x||(N=e,c===`ultra`&&!g&&!b&&H(++_),U(),r.setAnimationLoop(K))},stop:q,renderOnce:G,getTelemetry:function(){return{calls:A,triangles:j,programs:M,fps:Math.round(k*10)/10,isIdle:w,tier:c,dpr:v}},dispose:function(){x||(x=!0,_+=1,q(),e.removeEventListener(`webglcontextlost`,J),e.removeEventListener(`webglcontextrestored`,Y),B(),h&&=(h.dispose(),null),l.environment=null,m.disconnect(),m.dispose(),r.dispose())}}}var ni=Math.PI*2,ri=new k(0xf59e0b),ii=new k(3462041);function ai(e){return e<0?0:e>1?1:e}function oi(e){let t=ai(e);return t<.5?4*t*t*t:1-(-2*t+2)**3*.5}function si(e){let t=1-ai(e);return 1-t*t*t}function ci(e,t,n,r){let i=n*r,a=1/(1+i+.48*i*i+.235*i*i*i),o=e.value-t,s=(e.velocity+n*o)*r;return e.velocity=(e.velocity-n*s)*a,e.value=t+(o+s)*a,e.value}function Q(e,t,n,r){let i=e.pivots.get(n)??e.root.getObjectByName(n)??null,a=t.get(n);return{obj:i,amp:a?a.amplitude:r,px:i?i.position.x:0,py:i?i.position.y:0,pz:i?i.position.z:0,rx:i?i.rotation.x:0,ry:i?i.rotation.y:0,rz:i?i.rotation.z:0,sx:i?i.scale.x:1,sy:i?i.scale.y:1,sz:i?i.scale.z:1}}function li(e,t){let n=new Set,r=e=>{e&&e.traverse(e=>{if(e.name!==`Emissive_1TP_Signal`)return;let t=e;if(!t.isMesh)return;let r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t&&t.isMeshStandardMaterial&&n.add(t)}})};r(t),n.size===0&&r(e.root);let i=e.emissiveMaterials.get(`Emissive_1TP_Signal`);i&&n.add(i);let a=e.emissiveMaterials.get(`Mat_Emissive_Signal`);return a&&n.add(a),Array.from(n)}function ui(e,t){let n=new Map;for(let t=0;t<e.landmarks.length;t+=1){let r=e.landmarks[t].pivots;for(let e=0;e<r.length;e+=1)n.set(r[e].name,r[e])}for(let t=0;t<e.ambientPivots.length;t+=1){let r=e.ambientPivots[t];n.set(r.name,r)}let r=Q(t,n,`Pivot_HQ_GlassDoor`,1.35),i=Q(t,n,`Pivot_HQ_Beacon`,ni),a=Q(t,n,`Pivot_JP_ShishiOdoshi`,-.56),o=Q(t,n,`Pivot_JP_RopewayCar`,1.6),s=Q(t,n,`Pivot_IELTS_Louvers_L`,-.78),c=Q(t,n,`Pivot_IELTS_Louvers_R`,.78),l=Q(t,n,`Pivot_IELTS_Armillary`,ni),u=Q(t,n,`Pivot_1TP_Car`,1),d=Q(t,n,`Pivot_1TP_SignalGantry`,1),f=Q(t,n,`Pivot_Workout_Skylight`,.49),p=Q(t,n,`Pivot_Workout_Dial`,-ni),m=Q(t,n,`Pivot_Pills_Vent_L`,.42),h=Q(t,n,`Pivot_Pills_Vent_R`,-.42),g=Q(t,n,`Pivot_Dock_Boat`,.06),_=li(t,d.obj),v=new k,y=0,b={value:0,velocity:0},x=0,S={value:0,velocity:0},C=!1,w=0,T=!1,E=0,D=0,O=0,A={value:0,velocity:0},j=0,M={value:0,velocity:0},N=0,P=0,F={value:0,velocity:0},I=!1,L=0,R=5.2,z=0,B={value:0,velocity:0},V=0,H={value:0,velocity:0},U=0,W={value:0,velocity:0};return{trigger:function(e){switch(e){case`hq`:y=4.5,x+=i.amp;break;case`jp`:C=!0,w=0,T=!0,E=0;break;case`ielts8`:j=5,P+=l.amp;break;case`1takepass`:I=!0,L=0;break;case`workout`:z=4.5,V+=p.amp;break;case`pillsreminder`:U=5}},update:function(e,t,n){let k=e>0?Math.min(e,.05):.016;if(g.obj){let e=g.amp/.06,n=(.042*Math.sin(t*1.15)+.018*Math.sin(t*1.93+1.1))*e,r=.028*Math.sin(t*1.07+.4)+.012*Math.cos(t*1.85),i=.045*Math.sin(t*.89+1.7)+.016*Math.sin(t*1.62),a=.032*Math.sin(t*.41+.8);g.obj.position.set(g.px,g.py+n,g.pz),g.obj.rotation.set(g.rx+r,g.ry+a,g.rz+i)}y>0&&(y=Math.max(0,y-k));let G=ci(b,y>0?r.amp:0,7.2,k);r.obj&&r.obj.position.set(r.px+G,r.py,r.pz);let K=ci(S,x,4.6,k);if(i.obj){let e=.3*Math.sin(t*.42)+.14*Math.sin(t*.91+.6);i.obj.rotation.set(i.rx,i.ry+e+K,i.rz)}let q=0;if(C){if((w+=k)>=1.45)C=!1,w=0;else if(w<.58)q=a.amp*function(e){let t=ai(e);return t*t}(w/.58);else if(w<.78)q=a.amp;else if(w<1.12)q=a.amp*(1-si((w-.78)/.34));else{let e=(w-1.12)/.32999999999999985;q=Math.sin(e*Math.PI*2)*Math.exp(-e*4.5)*.055}}a.obj&&a.obj.rotation.set(a.rx,a.ry,a.rz+q);let J=.03*Math.sin(t*.35);if(T){if((E+=k)>=R)T=!1,E=0;else{let e=E/R;J=e<.28?o.amp*oi(e/.28):e<.72?o.amp*(1-2*oi((e-.28)/.44)):-o.amp*(1-oi((e-.72)/.28))}}let Y=(J-D)/k,ee=(Y-O)/k;D=J,O=Y;let X=.022*Math.sin(t*.85)+.009*Math.sin(t*1.63)+Math.max(-.14,Math.min(.14,-ee*.022)),te=ci(A,X,9,k);o.obj&&(o.obj.position.set(o.px+J,o.py,o.pz),o.obj.rotation.set(o.rx,o.ry,o.rz+te)),j>0&&(j=Math.max(0,j-k));let ne=ci(M,+(j>0),6,k);s.obj&&s.obj.rotation.set(s.rx,s.ry+s.amp*ne,s.rz),c.obj&&c.obj.rotation.set(c.rx,c.ry+c.amp*ne,c.rz),N=(N+k*.2)%ni;let re=ci(F,P,3.8,k);if(l.obj){let e=.028*Math.sin(t*.36);l.obj.rotation.set(l.rx+e,l.ry+N+re,l.rz)}let ie=0,ae=0,Z=0,oe=1,se=0;if(I){if((L+=k)>=4.6)I=!1,L=0;else{let e=L;if(e<.38?(ie=si(e/.38),ae=Math.sin(e/.38*Math.PI)):e<3.45?(ie=1,ae=.25+.15*Math.sin((e-.38)*6)):ie=1-oi((e-3.45)/1.1499999999999995),e<.28)Z=0,se=.015*Math.sin(e/.28*Math.PI);else if(e<2.15){let t=(e-.28)/1.87,n=1/.82;Z=.84*(t<.36?n/.36*.5*t*t:.5*n*.36+n*(t-.36)),se=t<.36?-.022*Math.sin(t/.36*Math.PI):0}else if(e<2.38)Z=-.84;else if(e<4.35){let t=(e-2.38)/1.97;Z=-.84*(1-si(t)),se=t>.72?.018*Math.sin((t-.72)/.28*Math.PI):0}oe=Math.max(.001,function(e,t,n){let r=ai((n-e)/-.17999999999999994);return r*r*(3-2*r)}(.84,.66,Math.abs(Z)))}}let ce=n<.24||n>.76?1.15:.92;v.copy(ri).lerp(ii,ie);let le=(1.65+ie*1.15+ae*1.1)*ce;for(let e=0;e<_.length;e+=1){let t=_[e];t.emissive.copy(v),t.color.copy(v),t.emissiveIntensity=le}if(u.obj){let e=Z*2.55*u.amp,n=.48*Z*Z*u.amp,r=I?0:.002*Math.sin(t*4.5),i=Math.atan2(-.96*Z,2.55);u.obj.position.set(u.px+e,u.py+r,u.pz+n),u.obj.rotation.set(u.rx,u.ry+i,u.rz+se),u.obj.scale.set(u.sx*oe,u.sy*oe,u.sz*oe)}d.obj&&(d.obj.position.set(d.px,d.py,d.pz),d.obj.rotation.set(d.rx,d.ry,d.rz)),z>0&&(z=Math.max(0,z-k));let ue=ci(B,z>0?f.amp:0,6.8,k);f.obj&&f.obj.rotation.set(f.rx+ue,f.ry,f.rz);let de=ci(H,V,4.4,k);p.obj&&p.obj.rotation.set(p.rx,p.ry,p.rz+de),U>0&&(U=Math.max(0,U-k));let et=ci(W,+(U>0),5.8,k);m.obj&&m.obj.rotation.set(m.rx,m.ry,m.rz+m.amp*et),h.obj&&h.obj.rotation.set(h.rx,h.ry,h.rz+h.amp*et)}}}var di=[{phase:0,keyColor:new k(`#7ca3cf`),keyIntensity:.52,elevDeg:38,azimDeg:215,hemiSky:new k(`#192c4a`),hemiGround:new k(`#09101a`),hemiIntensity:.11,hearthIntensity:7.4,fogColor:new k(`#0e192a`),fogDensity:.0086,envIntensity:.11,emissiveScale:2.75,haloOpacity:.52},{phase:.22,keyColor:new k(`#ffd0a0`),keyIntensity:1.65,elevDeg:14,azimDeg:82,hemiSky:new k(`#d9b59d`),hemiGround:new k(`#2d2524`),hemiIntensity:.18,hearthIntensity:2.8,fogColor:new k(`#d6a17c`),fogDensity:.008,envIntensity:.36,emissiveScale:1.25,haloOpacity:.22},{phase:.5,keyColor:new k(`#fff7ea`),keyIntensity:2.6,elevDeg:58,azimDeg:38,hemiSky:new k(`#c8dff5`),hemiGround:new k(`#3c3a36`),hemiIntensity:.26,hearthIntensity:.35,fogColor:new k(`#bfd5e6`),fogDensity:.005,envIntensity:.66,emissiveScale:.25,haloOpacity:0},{phase:.76,keyColor:new k(`#ffa659`),keyIntensity:2.25,elevDeg:14,azimDeg:285,hemiSky:new k(`#e3a273`),hemiGround:new k(`#2c211d`),hemiIntensity:.2,hearthIntensity:3.6,fogColor:new k(`#dc8e56`),fogDensity:.0072,envIntensity:.42,emissiveScale:1.55,haloOpacity:.28},{phase:.86,keyColor:new k(`#7ca3d4`),keyIntensity:.68,elevDeg:20,azimDeg:235,hemiSky:new k(`#2a456b`),hemiGround:new k(`#111620`),hemiIntensity:.14,hearthIntensity:6.2,fogColor:new k(`#233a59`),fogDensity:.008,envIntensity:.18,emissiveScale:2.38,haloOpacity:.46}],ea=[{pos:[-1.94,3.29,.35],scale:1.55,hex:0xffb969},{pos:[.4,4.35,.15],scale:1.9,hex:0xffb969},{pos:[2.2,6.11,-.8],scale:.9,hex:3462041},{pos:[-7.81,2.8,-1.25],scale:1.85,hex:0xffb969},{pos:[-7.6,2.35,.28],scale:1.05,hex:0xffb969},{pos:[-3.8,6.1,-6.4],scale:1.75,hex:0xffb969},{pos:[-3.8,8.95,-6.4],scale:1.3,hex:0xffd08a},{pos:[7.8,2.46,-2.58],scale:1.45,hex:0xffb969},{pos:[8.6,4.07,-2.61],scale:.95,hex:3462041},{pos:[6.8,2.15,4.9],scale:1.55,hex:0xffb969},{pos:[-6.4,2.44,4.44],scale:1.65,hex:0xffb969},{pos:[.15,1.85,4.45],scale:1.25,hex:0xffb969},{pos:[-.22,2.11,3.35],scale:.95,hex:0xffb969},{pos:[3.18,.37,10.6],scale:.85,hex:0xffb969}],ta=34,na=1e3/15,ra=Math.PI/180;function ia(){if(typeof document<`u`){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255, 255, 255, 0.78)`),n.addColorStop(.28,`rgba(255, 232, 198, 0.34)`),n.addColorStop(.62,`rgba(255, 196, 130, 0.08)`),n.addColorStop(1,`rgba(0, 0, 0, 0.0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new g(e);return r.colorSpace=T,r.needsUpdate=!0,r}}let e=new Uint8Array([255,255,255,255]),t=new F(e,1,1);return t.needsUpdate=!0,t}function aa(){let e=new i(1,1),n=ia(),r=new _({map:n,color:0xffffff,transparent:!0,opacity:.4,blending:2,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1});r.customProgramCacheKey=()=>`cp-halo-billboard-v1`,r.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`vec4 haloCenter = vec4( 0.0, 0.0, 0.0, 1.0 );
      float haloScale = 1.0;
      #ifdef USE_INSTANCING
        haloCenter = instanceMatrix * haloCenter;
        haloScale = length( instanceMatrix[0].xyz );
      #endif
      vec4 mvPosition = modelViewMatrix * haloCenter;
      mvPosition.xy += transformed.xy * haloScale;
      gl_Position = projectionMatrix * mvPosition;`)};let a=new t(e,r,ea.length);a.name=`SinglePass_Glow_Halos`,a.castShadow=!1,a.receiveShadow=!1,a.frustumCulled=!1,a.renderOrder=3;let o=new D,s=new A,c=new w,l=new A,u=new k;for(let e=0;e<ea.length;e+=1){let t=ea[e];s.set(t.pos[0],t.pos[1],t.pos[2]),l.setScalar(t.scale),o.compose(s,c,l),a.setMatrixAt(e,o),u.setHex(t.hex),a.setColorAt(e,u)}return a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.updateMatrix(),a.matrixAutoUpdate=!1,{mesh:a,material:r,texture:n}}function oa(e,t){let n=new f(`#84a9d9`,.85);n.name=`Key_Celestial_Light`,n.castShadow=!0,n.shadow.mapSize.setScalar(t===`ultra`?2048:1024),n.shadow.camera.left=-20,n.shadow.camera.right=20,n.shadow.camera.top=20,n.shadow.camera.bottom=-20,n.shadow.camera.near=4,n.shadow.camera.far=72,n.shadow.camera.updateProjectionMatrix(),n.shadow.normalBias=.025,n.shadow.bias=-2e-4,n.shadow.radius=t===`ultra`?2.4:1.9,n.shadow.intensity=.72,n.target.position.set(0,1.5,0),e.add(n),e.add(n.target);let i=new s(`#35527a`,`#171c26`,.18);i.name=`Ambient_Hemi_Light`,e.add(i);let a=new r(`#ffb463`,4.6,13,2);a.name=`HQ_Hearth_PointLight`,a.castShadow=!1,a.position.set(.4,3.55,.2),e.add(a);let o=new S(`#1b2d47`,.0085);e.fog=o;let{mesh:c,material:l,texture:u}=aa();c.visible=t===`eco`,e.add(c);let d=[],p=new A(0,1,0),m=new A,h=t,g=1.88,_=-1,v=-1/0;function y(e){if(!(Math.abs(e-_)<1e-4)){_=e;for(let t=0;t<d.length;t+=1){let n=d[t];n.emissiveIntensity=n.name===`Mat_Emissive_Signal`?Math.max(.45,e*.88):e}}}function b(t,r,s,u){let d=(t%1+1)%1,f=di.length,_=f-1,b=0;for(let e=0;e<f;e+=1)d>=di[e].phase&&(_=e,b=(e+1)%f);let x=di[_],S=di[b],C=b===0?1-x.phase+S.phase:S.phase-x.phase,w=d>=x.phase?d-x.phase:1-x.phase+d,T=function(e){let t=e<0?0:e>1?1:e;return t*t*(3-2*t)}(C>1e-5?w/C:0);s!==h&&(h=s,n.shadow.mapSize.setScalar(s===`ultra`?2048:1024),n.shadow.radius=s===`ultra`?2.4:1.9,n.shadow.map&&(n.shadow.map.dispose(),n.shadow.map=null),u(),v=performance.now());let E=(x.elevDeg+(S.elevDeg-x.elevDeg)*T)*ra,D=function(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}(x.azimDeg,S.azimDeg,T)*ra,O=Math.cos(E);m.set(Math.sin(D)*O,Math.sin(E),Math.cos(D)*O),n.position.set(m.x*ta,m.y*ta+1.5,m.z*ta),n.color.lerpColors(x.keyColor,S.keyColor,T),n.intensity=x.keyIntensity+(S.keyIntensity-x.keyIntensity)*T,i.color.lerpColors(x.hemiSky,S.hemiSky,T),i.groundColor.lerpColors(x.hemiGround,S.hemiGround,T),i.intensity=x.hemiIntensity+(S.hemiIntensity-x.hemiIntensity)*T,a.intensity=x.hearthIntensity+(S.hearthIntensity-x.hearthIntensity)*T;let k=r<0?0:r>1?1:r;o.color.lerpColors(x.fogColor,S.fogColor,T);let A=x.fogDensity+(S.fogDensity-x.fogDensity)*T;o.density=A+k*.0085,e.environmentIntensity=x.envIntensity+(S.envIntensity-x.envIntensity)*T,g=x.emissiveScale+(S.emissiveScale-x.emissiveScale)*T,y(g);let j=x.haloOpacity+(S.haloOpacity-x.haloOpacity)*T;if(l.opacity=j,c.visible=s===`eco`&&j>.02,p.dot(m)<.99995){let e=performance.now();e-v>=na&&(p.copy(m),v=e,u())}}return b(.86,0,t,()=>{}),{sunLight:n,hemiLight:i,hearthLight:a,fog:o,glowHalos:c,setEmissiveMaterials:function(e){d.length=0;let t=new Set,n=e instanceof Map?e.values():e;for(let e of n)t.has(e)||(t.add(e),d.push(e));_=-1,y(g)},getEmissiveScale:()=>g,update:b,dispose:function(){n.removeFromParent(),n.target.removeFromParent(),i.removeFromParent(),a.removeFromParent(),c.removeFromParent(),n.shadow.map&&(n.shadow.map.dispose(),n.shadow.map=null),c.geometry.dispose(),u.dispose(),l.dispose(),d.length=0}}}var sa=210,ca=96,la=160,ua=72,da=84,eo=40;function to(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function no(e){return e<0?0:e>1?1:e}function ro(e,t,n){let r=no((n-e)/(t-e));return r*r*(3-2*r)}var io=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec2 uWindDir;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vUv = uv;
  vSeed = aSeed;

  float wSpring = uSeasonWeights.x;
  float wAutumn = uSeasonWeights.z;
  float wWinter = uSeasonWeights.w;
  float seasonActive = clamp(wSpring + wAutumn + wWinter, 0.0, 1.0);
  vSeasonActive = seasonActive;

  float rain = uWeather.z;
  float rainMode = step(0.65, aSeed.w) * smoothstep(0.04, 0.14, rain);
  vRainMode = rainMode;

  float phase = aSeed.x;
  float speed = aSeed.y;
  float baseScale = aSeed.z;
  float windStrength = max(uWeather.w, 0.15);

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec3 localOffset;

  if (rainMode > 0.5) {
    float fallRate = 1.65 + speed * 1.15;
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.25 + cycle * 13.5;
    vec2 slant = uWindDir * (0.28 + windStrength * 0.42);
    vec2 xz = aHomePos.xz - slant * (13.75 - yPos);
    xz.x = mod(xz.x + 15.5, 31.0) - 15.5;
    xz.y = mod(xz.y + 13.5, 27.0) - 13.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    vec3 fallDir = normalize(vec3(slant.x, -1.0, slant.y));
    vec3 toCam = normalize(cameraPosition - worldCenter);
    vec3 sRight = normalize(cross(fallDir, toCam) + vec3(0.0001, 0.0, 0.0));
    vec3 sUp = -fallDir;
    float streakW = 0.016 + baseScale * 0.012;
    float streakH = (0.48 + speed * 0.42) * mix(0.75, 1.25, rain);
    localOffset = sRight * (position.x * streakW) + sUp * (position.y * streakH);
  } else {
    float fallRate = (0.048 + speed * 0.036) * mix(1.0, 0.72, wWinter);
    float cycle = fract(phase - uTime * fallRate);
    float yPos = 0.35 + cycle * 10.6;

    float ang = uTime * (1.2 + speed * 1.4) + phase * 6.283185;
    float flutterX = sin(ang) * 0.55 * wAutumn + cos(ang * 0.85) * 0.42 * wWinter + sin(ang * 0.9) * 0.45 * wSpring;
    float flutterZ = sin(ang * 2.0) * 0.28 * wAutumn + sin(ang * 0.85) * 0.42 * wWinter + cos(ang * 0.75) * 0.38 * wSpring;

    vec2 drift = uWindDir * uTime * (0.24 + windStrength * 0.38) * (0.65 + speed * 0.5);
    vec2 xz = aHomePos.xz + drift + vec2(flutterX, flutterZ);
    xz.x = mod(xz.x + 11.5, 23.0) - 11.5;
    xz.y = mod(xz.y + 9.5, 19.0) - 9.5;
    worldCenter = vec3(xz.x, yPos, xz.y);

    float sz = baseScale * (0.082 * wSpring + 0.135 * wAutumn + 0.095 * wWinter) / max(seasonActive, 0.001);
    float spin = uTime * (1.7 + speed * 2.1) + phase * 12.56637;
    float cs = cos(spin);
    float sn = sin(spin);
    float tumble = mix(1.0, 0.36 + 0.64 * abs(sin(spin * 0.73 + aSeed.w * 6.283185)), clamp(wSpring + wAutumn, 0.0, 1.0));

    vec2 q = vec2(position.x * cs - position.y * sn, (position.x * sn + position.y * cs) * tumble);
    localOffset = (camRight * q.x + camUp * q.y) * sz;
  }

  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + localOffset, 1.0);
}
`,ao=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
uniform vec4 uEnvWeights;
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;

varying vec2 vUv;
varying vec4 vSeed;
varying float vRainMode;
varying float vSeasonActive;

void main() {
  vec2 p = vUv * 2.0 - 1.0;

  if (vRainMode > 0.5) {
    float edgeX = 1.0 - smoothstep(0.15, 1.0, abs(p.x));
    float edgeY = 1.0 - smoothstep(0.08, 1.0, abs(p.y));
    float alpha = edgeX * edgeY * (0.24 + 0.34 * uWeather.z);
    if (alpha < 0.015) discard;
    vec3 rainCol = mix(uHorizonColor, vec3(0.76, 0.86, 0.96), 0.52);
    gl_FragColor = vec4(rainCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  if (vSeasonActive < 0.008) discard;

  float invAct = 1.0 / max(vSeasonActive, 0.001);
  float wSp = uSeasonWeights.x * invAct;
  float wAu = uSeasonWeights.z * invAct;
  float wWi = uSeasonWeights.w * invAct;

  // Sakura heart-oval SDF
  vec2 sp = vec2(p.x * 1.15, p.y - 0.18 * sqrt(abs(p.x) + 0.001));
  float dSakura = length(sp * vec2(1.0, 0.86));
  float mSakura = 1.0 - smoothstep(0.56, 0.86, dSakura);
  vec3 cSakura = mix(vec3(0.94, 0.56, 0.70), vec3(0.99, 0.78, 0.86), 1.0 - smoothstep(0.1, 0.75, dSakura));

  // Autumn maple leaf silhouette SDF
  float aTheta = atan(p.y, p.x + 0.00001);
  float rMaple = length(p);
  float lobes = 0.62 + 0.24 * cos(aTheta * 5.0 - 1.57079) * smoothstep(-0.85, 0.15, p.y);
  float mMaple = 1.0 - smoothstep(lobes - 0.14, lobes + 0.08, rMaple);
  float huePick = fract(vSeed.w * 2.917);
  vec3 cMaple = huePick < 0.45
    ? mix(vec3(0.68, 0.11, 0.08), vec3(0.86, 0.26, 0.10), huePick / 0.45)
    : mix(vec3(0.86, 0.38, 0.10), vec3(0.92, 0.64, 0.14), (huePick - 0.45) / 0.55);

  // Winter radial crystal snowflake SDF
  float sTheta = aTheta;
  float rSnow = rMaple;
  float crystal = 0.54 + 0.30 * abs(cos(sTheta * 3.0));
  float mSnow = (1.0 - smoothstep(0.14, crystal, rSnow)) * 0.82 + (1.0 - smoothstep(0.0, 0.45, rSnow)) * 0.35;
  vec3 cSnow = vec3(0.90, 0.94, 1.0);

  float shapeMask = mSakura * wSp + mMaple * wAu + mSnow * wWi;
  float rainAtten = 1.0 - uWeather.z * 0.45;
  float diurnalDim = mix(0.42, 0.86, clamp(uEnvWeights.x * 1.2 + 0.1, 0.0, 1.0));
  float alpha = shapeMask * smoothstep(0.02, 0.22, vSeasonActive) * rainAtten * mix(diurnalDim, 0.78, wWi);
  if (alpha < 0.02) discard;

  vec3 baseCol = cSakura * wSp + cMaple * wAu + cSnow * wWi;
  vec3 ambientLit = mix(uSkyMid * 0.48 + uNightWarmTint * 0.18, vec3(0.96), clamp(uEnvWeights.x * 1.1 + 0.12, 0.0, 1.0));
  gl_FragColor = vec4(baseCol * ambientLit, alpha);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,oo=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec2 uGlowWeights;

varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float isEmber = step(0.72, aSeed.w);
  vIsEmber = isEmber;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  float sz;
  float pulse;

  if (isEmber > 0.5) {
    float life = fract(phase + uTime * (0.11 + speed * 0.09));
    float swirl = life * 5.4 + phase * 6.283185;
    float radius = 0.14 + life * 0.55;
    vec2 windShift = uWindDir * life * (0.35 + uWeather.w * 0.75);
    worldCenter = aHomePos + vec3(
      cos(swirl) * radius + windShift.x,
      life * 3.5,
      sin(swirl) * radius + windShift.y
    );
    float lifeEnv = smoothstep(0.0, 0.16, life) * (1.0 - smoothstep(0.35, 1.0, life));
    float flicker = 0.65 + 0.35 * sin(uTime * 6.8 + phase * 31.4);
    pulse = lifeEnv * flicker * uGlowWeights.y;
    sz = scale * mix(0.095, 0.045, life) * (0.7 + 0.4 * flicker);
  } else {
    float t = uTime * (0.55 + speed * 0.55);
    float p6 = phase * 6.283185;
    worldCenter = aHomePos + vec3(
      sin(t + p6) * 0.92 + cos(t * 0.47 + p6 * 1.7) * 0.42,
      sin(t * 1.33 + p6 * 2.1) * 0.38,
      cos(t * 0.89 + p6 * 1.3) * 0.92
    );
    float b0 = 0.5 + 0.5 * sin(uTime * (1.7 + speed * 1.4) + phase * 23.0);
    float b2 = b0 * b0;
    float blink = b2 * b2;
    pulse = (0.18 + 0.82 * blink) * uGlowWeights.x;
    sz = scale * (0.11 + 0.075 * blink);
  }

  vPulse = pulse;
  vec3 offset = (camRight * position.x + camUp * position.y) * (sz * step(0.004, pulse));
  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + offset, 1.0);
}
`,so=`
varying vec2 vUv;
varying float vPulse;
varying float vIsEmber;

void main() {
  if (vPulse < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float core = exp(-r * r * 7.5);
  float halo = pow(max(1.0 - r, 0.0001), 2.4) * 0.55;
  float intensity = (core * 1.35 + halo) * vPulse;

  vec3 fireflyCol = mix(vec3(1.15, 0.72, 0.22), vec3(1.85, 1.32, 0.62), core);
  vec3 emberCol = mix(vec3(1.35, 0.42, 0.10), vec3(1.95, 1.08, 0.36), core);
  vec3 col = mix(fireflyCol, emberCol, vIsEmber) * intensity;

  gl_FragColor = vec4(col, clamp(intensity, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,co=`
attribute vec3 aHomePos;
attribute vec4 aSeed;

uniform float uTime;
uniform vec2 uWindDir;
uniform vec4 uWeather;
uniform vec2 uVaporWeights;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vIsMist;

void main() {
  vUv = uv;
  float phase = aSeed.x;
  float speed = aSeed.y;
  float scale = aSeed.z;
  float isMist = step(0.5, aSeed.w);
  vIsMist = isMist;
  vPhase = phase;

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec3 worldCenter;
  vec2 sizeXY;

  if (isMist < 0.5) {
    float steamGain = uVaporWeights.x;
    float life = fract(phase + uTime * (0.10 + speed * 0.075));
    float riseBoost = mix(1.0, 1.32, clamp((steamGain - 0.6) / 1.2, 0.0, 1.0));
    float swirlAng = life * 5.2 + phase * 6.283185;
    float swirlR = 0.16 + life * 0.62;
    vec2 windShift = uWindDir * life * (0.38 + uWeather.w * 0.85);
    worldCenter = aHomePos + vec3(
      cos(swirlAng) * swirlR + windShift.x,
      life * 3.15 * riseBoost,
      sin(swirlAng) * swirlR + windShift.y
    );

    float sz = scale * mix(0.42, 1.82, life) * mix(0.92, 1.18, clamp(steamGain * 0.5, 0.0, 1.0));
    sizeXY = vec2(sz, sz * 1.12);

    float bell = smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.22, 1.0, life));
    vAlpha = clamp(bell * 0.28 * steamGain, 0.0, 0.56);
  } else {
    float mistGain = uVaporWeights.y;
    float angle = atan(aHomePos.z, aHomePos.x) + uTime * (0.018 + speed * 0.016) * (aSeed.w > 0.75 ? 1.0 : -1.0);
    float radius = length(aHomePos.xz) + sin(uTime * 0.22 + phase * 6.283185) * 0.65;
    float bobY = sin(uTime * 0.35 + phase * 9.0) * 0.18;
    worldCenter = vec3(cos(angle) * radius, aHomePos.y + bobY, sin(angle) * radius);

    float breath = 0.88 + 0.18 * sin(uTime * 0.32 + phase * 6.283185);
    float mistVisible = step(0.004, mistGain);
    sizeXY = vec2(scale * 3.8 * breath, scale * 1.45 * breath) * mistVisible;
    vAlpha = clamp(0.24 * mistGain * (0.72 + 0.28 * sin(uTime * 0.4 + phase * 11.0)), 0.0, 0.42);
  }

  vec3 offset = camRight * (position.x * sizeXY.x) + camUp * (position.y * sizeXY.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(worldCenter + offset, 1.0);
}
`,lo=`
uniform vec3 uHorizonColor;
uniform vec3 uSkyMid;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;

varying vec2 vUv;
varying float vAlpha;
varying float vPhase;
varying float vIsMist;

void main() {
  if (vAlpha < 0.004) discard;
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  float ang = atan(p.y, p.x + 0.00001);
  float wisp = 0.84 + 0.12 * sin(ang * 3.0 + vPhase * 18.0) + 0.08 * cos(ang * 5.0 - vPhase * 13.0);
  float soft = 1.0 - smoothstep(0.05, wisp, r);
  float puff = soft * soft * (1.0 - 0.18 * r);
  float alpha = puff * vAlpha;
  if (alpha < 0.006) discard;

  vec3 dayVapor = mix(uHorizonColor, vec3(0.95, 0.97, 1.0), 0.52);
  vec3 nightSteam = mix(uSkyMid * 0.55 + vec3(0.16, 0.20, 0.26), uNightWarmTint * 0.65, 0.48);
  vec3 steamCol = mix(nightSteam, dayVapor, clamp(uEnvWeights.x * 1.1 + 0.1, 0.0, 1.0));
  vec3 mistCol = mix(uHorizonColor * 0.92, uSkyMid * 0.85 + vec3(0.12), 0.35);
  vec3 col = mix(steamCol, mistCol, vIsMist);

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function uo(e,n,r,a,o,s){let c=new i(1,1);c.setAttribute(`aHomePos`,new I(a,3)),c.setAttribute(`aSeed`,new I(o,4));let l=new t(c,s,n);l.name=e,l.count=r,l.frustumCulled=!1,l.renderOrder=e===`CP_Night_Glow`?12:10;let u=new D;for(let e=0;e<n;e+=1)l.setMatrixAt(e,u);return l.instanceMatrix.needsUpdate=!0,l}function es(e,t,n){let r=to(20261220),i=new a;i.name=`CP_Particle_Pools`;let o=e.landmarks.find(e=>e.id===`jp`),s=e.landmarks.find(e=>e.id===`hq`),c=e.landmarks.find(e=>e.id===`pillsreminder`),u=o?o.threePos[0]:-7.6,d=o?o.threePos[1]+.35:2,f=o?o.threePos[2]:-2.2,p=new Float32Array(630),m=new Float32Array(840);for(let e=0;e<sa;e+=1){p[e*3]=(r()*2-1)*11.5,p[e*3+1]=.5+r()*10.5,p[e*3+2]=(r()*2-1)*9.5;let t=e*.61803398875%1;m[e*4]=r(),m[e*4+1]=.45+r()*.95,m[e*4+2]=.72+r()*.68,m[e*4+3]=t}let h=new l({vertexShader:io,fragmentShader:ao,uniforms:{uTime:t.uTime,uSeasonWeights:t.uSeasonWeights,uWeather:t.uWeather,uWindDir:t.uWindDir,uEnvWeights:t.uEnvWeights,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint},transparent:!0,depthWrite:!1,blending:1,side:2}),g=uo(`CP_Seasonal_Drifters`,sa,n?ca:sa,p,m,h),_=new Float32Array(480),v=new Float32Array(640),y=[s?[s.threePos[0],s.threePos[1]+.55,s.threePos[2]]:[.4,3.1,.2],c?[c.threePos[0],c.threePos[1]+.85,c.threePos[2]]:[-6.4,1.6,4.8],[u-.8,d+.15,f+.6]];for(let e=0;e<la;e+=1){let t=(e*.61803398875+.17)%1;if(t>=.72){let t=y[e%y.length];_[e*3]=t[0]+(r()*2-1)*1.45,_[e*3+1]=t[1]+r()*.45,_[e*3+2]=t[2]+(r()*2-1)*1.35}else{let t=r()*Math.PI*2,n=Math.sqrt(r())*11.8;_[e*3]=Math.cos(t)*n,_[e*3+1]=1+r()*3.2,_[e*3+2]=Math.sin(t)*n*.88}v[e*4]=r(),v[e*4+1]=.5+r()*.85,v[e*4+2]=.75+r()*.65,v[e*4+3]=t}let b={value:new O(0,0)},x=new l({vertexShader:oo,fragmentShader:so,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uGlowWeights:b},transparent:!0,depthWrite:!1,blending:2,side:2}),S=uo(`CP_Night_Glow`,la,n?ua:la,_,v,x),C=new Float32Array(252),w=new Float32Array(336);for(let e=0;e<da;e+=1){let t=e%2==1,n=t?.52+r()*.46:r()*.48;if(t){let t=(e>>1)/(da*.5)*Math.PI*2+r()*.35,n=12.6+r()*4.2,i=10.8+r()*3.8;C[e*3]=Math.cos(t)*n,C[e*3+1]=.35+r()*1.05,C[e*3+2]=Math.sin(t)*i,w[e*4+2]=.9+r()*.6}else{let t=(e>>1)%3!=0,n=t?u-1.05:u,i=t?f+.92:f;C[e*3]=n+(r()*2-1)*.85,C[e*3+1]=d+r()*.2,C[e*3+2]=i+(r()*2-1)*.68,w[e*4+2]=.85+r()*.65}w[e*4]=r(),w[e*4+1]=.45+r()*.85,w[e*4+3]=n}let T={value:new O(.65,.15)},E=new l({vertexShader:co,fragmentShader:lo,uniforms:{uTime:t.uTime,uWindDir:t.uWindDir,uWeather:t.uWeather,uHorizonColor:t.uHorizonColor,uSkyMid:t.uSkyMid,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uVaporWeights:T},transparent:!0,depthWrite:!1,blending:1,side:2}),D=uo(`CP_Vapor_Mist`,da,n?eo:da,C,w,E);i.add(g,S,D);let k=.65;return{group:i,update:function(e,n,r){let i=e>0?Math.min(e,.1):.016,a=t.uSeasonWeights.value,o=t.uEnvWeights.value,s=t.uWeather.value,c=t.uTimePhase.value,l=s.z,u=a.x+a.z+a.w;g.visible=Math.max(u,l>.04?l:0)>.004;let d=o.z,f=o.y,p=d>.05&&l<.5?ro(.05,.24,d)*ro(.5,.12,l)*(.42+.58*no(a.x+a.y+a.z*.6)):0,m=ro(.04,.24,f+d)*ro(.85,.22,l)*(.58+.42*a.w);b.value.set(p,m),S.visible=Math.max(p,m)>.004;let h=no(a.w+d*.8),_=r===`jp`?1.8:1,v=1+.8*h,y=Math.min(.62*Math.max(_,v)*(r===`jp`?1.15:1),1.95);k+=(y-k)*(1-Math.exp(-3.5*i));let x=Math.abs(c-.24),C=Math.exp(-(x/.11*(x/.11)))*.85,w=ro(.04,.65,l)*.9,E=d*.22,O=no(Math.max(C,w,E));T.value.set(k,O),D.visible=Math.max(k,O)>.004},setTier:function(e){g.count=e?ca:sa,S.count=e?ua:la,D.count=e?eo:da},dispose:function(){g.geometry.dispose(),h.dispose(),S.geometry.dispose(),x.dispose(),D.geometry.dispose(),E.dispose(),i.clear()}}}var ts=2/46,ns=19.5,rs=14,is=45,as=90,os=45,ss=1,cs=.25,ls=120;function us(e,t){let n=Math.max(ss,t);return e<ss?ss:e>n?n:e}function ds(e){return Math.round(e*100)/100}function ec(e,t){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(ss,window.devicePixelRatio):ss,r=us(Math.min(n,e),e),i=ds(r),a=16.67,o=0,s=0;function c(e){let n=ds(us(e,r));Math.abs(n-i)<.01||(i=n,s=0,t(i))}return{sample:function(e,t){return t||!Number.isFinite(e)||e<=0||e>ls||(o+=1,s+=1,a+=(e-a)*ts,o<os)||(a>ns&&s>=is&&i>ss?(c(i-cs),a=17):a<rs&&s>=as&&i<r&&(c(i+cs),a=16)),i},setDprCap:function(e){let n=typeof window<`u`&&Number.isFinite(window.devicePixelRatio)?Math.max(ss,window.devicePixelRatio):ss;r=us(Math.min(n,e),e),a=16.67,o=0,s=0;let c=ds(r);Math.abs(c-i)>=.01&&(i=c,t(i))},reset:function(){a=16.67,o=0,s=0},getCurrentDpr:function(){return i},getEmaMs:function(){return a}}}var tc=`https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code,wind_speed_10m,precipitation,is_day&timezone=Asia%2FHong_Kong`,nc=`chillpark_hk_weather_v1`,rc=9e5,ic=72e5,ac=3500;function oc(e,t,n){return e<t?t:e>n?n:e}function sc(){try{let e=new Intl.DateTimeFormat(`en-GB`,{timeZone:`Asia/Hong_Kong`,hour:`2-digit`,minute:`2-digit`,hour12:!1}).formatToParts(new Date),t=12,n=0;for(let r=0;r<e.length;r+=1){let i=e[r];if(i.type===`hour`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(t=e%24)}else if(i.type===`minute`){let e=Number.parseInt(i.value,10);Number.isFinite(e)&&(n=e%60)}}return{hour:t,minute:n}}catch{let e=new Date;return{hour:(e.getUTCHours()+8)%24,minute:e.getUTCMinutes()}}}function cc(e,t){return e===0||e===1?{rainWeight:0,mistWeight:0,labelZh:`晴`,labelEn:`Clear`}:e===2||e===3?{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}:e===45||e===48?{rainWeight:0,mistWeight:.55,labelZh:`薄霧`,labelEn:`Mist`}:e>=51&&e<=57?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:e>=61&&e<=67||e>=80&&e<=82?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:e>=95&&e<=99?{rainWeight:1,mistWeight:.6,labelZh:`雷雨`,labelEn:`Storm`}:t>=2.5?{rainWeight:.75,mistWeight:.45,labelZh:`降雨`,labelEn:`Rain`}:t>0?{rainWeight:.35,mistWeight:.35,labelZh:`微雨`,labelEn:`Drizzle`}:{rainWeight:0,mistWeight:.18,labelZh:`多雲`,labelEn:`Cloudy`}}function lc(e){if(!e||typeof e!=`object`)return!1;let t=e;return typeof t.temperature_2m==`number`&&Number.isFinite(t.temperature_2m)&&typeof t.weather_code==`number`&&Number.isFinite(t.weather_code)&&typeof t.wind_speed_10m==`number`&&Number.isFinite(t.wind_speed_10m)&&typeof t.precipitation==`number`&&Number.isFinite(t.precipitation)&&(t.is_day===0||t.is_day===1)}function uc(e,t,n){let r=cc(e.weather_code,e.precipitation),i=Math.max(0,e.wind_speed_10m);return{source:t,tempC:Math.round(e.temperature_2m*10)/10,weatherCode:e.weather_code,windKmh:Math.round(i*10)/10,rainWeight:r.rainWeight,mistWeight:r.mistWeight,windNorm:oc(i/35,.1,1),isDay:e.is_day===1,labelZh:r.labelZh,labelEn:r.labelEn,updatedAt:n}}function dc(){try{if(typeof window>`u`||!window.localStorage)return null;let e=window.localStorage.getItem(nc);if(!e)return null;let t=JSON.parse(e);if(!t||typeof t!=`object`)return null;let n=t;return typeof n.fetchedAt!=`number`||!Number.isFinite(n.fetchedAt)||!lc(n.current)?null:{fetchedAt:n.fetchedAt,current:n.current}}catch{return null}}function el(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(nc,JSON.stringify(e))}catch{}}function tl(){let{hour:e}=sc(),t=e>=6&&e<18;return{source:`fallback`,tempC:null,weatherCode:0,windKmh:10,rainWeight:0,mistWeight:e>=5&&e<=8?.2:.08,windNorm:oc(10/35,.1,1),isDay:t,labelZh:`香港實時`,labelEn:`HK Live`,updatedAt:Date.now()}}function nl(e){let t=!1,n=!1,r=null,i=null,a=null;function o(n){t||e(n)}function s(){i!==null&&(clearTimeout(i),i=null),r&&=(r.abort(),null)}async function c(){if(t)return tl();s();let e=new AbortController;r=e,i=setTimeout(()=>{e.abort()},ac);try{let t=await fetch(tc,{signal:e.signal,cache:`no-store`});if(!t.ok)throw Error(`non-ok`);let n=await t.json();if(!n||!lc(n.current))throw Error(`invalid-payload`);let r=Date.now();el({fetchedAt:r,current:n.current});let i=uc(n.current,`live`,r);return o(i),i}catch{let e=dc(),t=e?Date.now()-e.fetchedAt:-1;if(e&&t>=0&&t<=ic){let t=uc(e.current,`cache`,e.fetchedAt);return o(t),t}let n=tl();return o(n),n}finally{r===e&&(i!==null&&(clearTimeout(i),i=null),r=null)}}return{start:function(){if(t||n)return;n=!0;let e=Date.now(),r=dc();if(r){let t=e-r.fetchedAt;t>=0&&t<rc?o(uc(r.current,`cache`,r.fetchedAt)):(t>=0&&t<=ic&&o(uc(r.current,`cache`,r.fetchedAt)),c())}else c();a=setInterval(()=>{t||typeof document<`u`&&document.hidden||c()},rc)},refresh:c,getFallbackSnapshot:function(){return tl()},dispose:function(){t||(t=!0,s(),a!==null&&(clearInterval(a),a=null))}}}var rl=new Set([`Mat_Metal_Silver`,`Mat_Brass_Warm`]);function il(e,t,n){let r=e;for(;r&&r!==t;){if(n.has(r.name)||r.name.startsWith(`Pivot_`))return!0;r=r.parent}return!1}function al(e){return e===`Mat_Glass_LowIron`||e===`Mat_Water_Onsen`}function ol(e){return e.name.startsWith(`Mat_Emissive_`)?!0:e.emissive.r>.001||e.emissive.g>.001||e.emissive.b>.001}function sl(e,t){return t.name===`Mat_Foliage_Atlas`||e.name.startsWith(`Foliage_`)}function cl(e,t){let n=e;for(let e of Object.keys(n)){let r=n[e];typeof r==`object`&&r&&`isTexture`in r&&r.isTexture===!0&&t.add(r)}}function ll(e,t,n,r,i,a,o,s){let c=!1;return()=>{if(c)return;c=!0;let l=new Set,u=new Set,d=new Set([t,n]);e.traverse(e=>{if(!(e instanceof N))return;e.geometry&&l.add(e.geometry);let t=Array.isArray(e.material)?e.material:[e.material];for(let e of t)e&&(u.add(e),cl(e,d));e.customDepthMaterial&&(u.add(e.customDepthMaterial),cl(e.customDepthMaterial,d))});for(let e of l)e.dispose();for(let e of d)e.dispose();for(let e of u)e.dispose();e.removeFromParent(),r.clear(),i.clear(),a.length=0,o.length=0,s.length=0}}async function ul(t,r,i){let a=e=>{i&&i(Math.max(0,Math.min(1,e)))};a(.02),await H.ready,a(.06);let s=r===`ultra`?t.assets.desktopGlb:t.assets.mobileGlb,c=r===`ultra`?t.assets.desktopLightmap:t.assets.mobileLightmap,l=t.assets.waterNormal,d=new V;d.setMeshoptDecoder(H);let f=new o,p=0,m=0,h=0,g=()=>{a(.06+p*.68+m*.18+h*.06)},[_,y,x]=await Promise.all([d.loadAsync(s,e=>{e.lengthComputable&&e.total>0&&(p=Math.min(1,e.loaded/e.total),g())}),f.loadAsync(c).then(e=>(m=1,g(),e)),f.loadAsync(l).then(e=>(h=1,g(),e))]);(function(t){t.channel=1,t.flipY=!1,t.colorSpace=``,t.generateMipmaps=!0,t.minFilter=e,t.magFilter=u,t.wrapS=v,t.wrapT=v,t.needsUpdate=!0})(y),function(t){t.wrapS=n,t.wrapT=n,t.colorSpace=``,t.generateMipmaps=!0,t.minFilter=e,t.magFilter=u,t.needsUpdate=!0}(x);let S=_.scene;S.name=`ChillPark_Island_Root`,S.updateMatrixWorld(!0);let C=new Set;for(let e of t.landmarks)for(let t of e.pivots)C.add(t.name);for(let e of t.ambientPivots)C.add(e.name);let w=new Map,T=new Map,E=[],D=new Set,O=new Set;S.traverse(e=>{C.has(e.name)&&w.set(e.name,e);let t=il(e,S,C);if(e!==S&&!t&&(e.updateMatrix(),e.matrixAutoUpdate=!1),!(e instanceof N))return;let n=Array.isArray(e.material)?e.material:[e.material],r=!!e.geometry?.getAttribute(`uv1`);for(let t of n)t instanceof b&&(ol(t)?(t.name&&T.set(t.name,t),e.name===`Emissive_1TP_Signal`&&T.set(`Emissive_1TP_Signal`,t),e.castShadow=!1,e.receiveShadow=!1):al(t.name)?(t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,O.add(t),e.castShadow=!1,e.receiveShadow=t.name===`Mat_Water_Onsen`,e.renderOrder=t.name===`Mat_Water_Onsen`?1:2):sl(e,t)?(t.alphaTest=t.alphaTest>0?t.alphaTest:.45,t.side=2,E.push(e),e.castShadow=!e.name.includes(`Reeds`),e.receiveShadow=!0):(e.castShadow=!0,e.receiveShadow=!0,r&&!rl.has(t.name)&&(t.aoMap=null,D.add(t))))});let k=Array.from(D),A=Array.from(O),j={root:S,pivots:w,emissiveMaterials:T,foliageMeshes:E,lightmappedMaterials:k,glassMaterials:A,tierLoaded:r,dispose:ll(S,y,x,w,T,E,k,A)};return a(1),{world:j,lightmapTex:y,waterNormalTex:x}}var dl=Math.PI/180,eu=[{phase:0,skyZenith:new k(`#060B15`),skyMid:new k(`#0C1628`),horizonColor:new k(`#132033`),sunGlowColor:new k(`#4B6B96`),daySkyTint:new k(`#5A7BA8`),nightWarmTint:new k(`#FFB15E`),sunAzimuthDeg:-165,sunElevDeg:-42,moonAzimuthDeg:42,moonElevDeg:38,daySkyWeight:.09,nightWarmWeight:1.85,nightStarWeight:1,waterIrradiance:.22,sunIntensity:.52,interiorWarmth:1.75},{phase:.22,skyZenith:new k(`#2C3E58`),skyMid:new k(`#7C7682`),horizonColor:new k(`#E6A87C`),sunGlowColor:new k(`#FFBE85`),daySkyTint:new k(`#D9C0A8`),nightWarmTint:new k(`#FFB86B`),sunAzimuthDeg:82,sunElevDeg:10,moonAzimuthDeg:-105,moonElevDeg:-14,daySkyWeight:.55,nightWarmWeight:.65,nightStarWeight:.12,waterIrradiance:.7,sunIntensity:1.6,interiorWarmth:.75},{phase:.5,skyZenith:new k(`#3B6FA8`),skyMid:new k(`#7EA9CE`),horizonColor:new k(`#BFD5E6`),sunGlowColor:new k(`#FFF4DE`),daySkyTint:new k(`#DCEBFF`),nightWarmTint:new k(`#FFC88A`),sunAzimuthDeg:40,sunElevDeg:58,moonAzimuthDeg:-140,moonElevDeg:-48,daySkyWeight:1,nightWarmWeight:.12,nightStarWeight:0,waterIrradiance:1.08,sunIntensity:2.6,interiorWarmth:.15},{phase:.76,skyZenith:new k(`#2E4A70`),skyMid:new k(`#8C6E6E`),horizonColor:new k(`#E89254`),sunGlowColor:new k(`#FFA152`),daySkyTint:new k(`#E2B78F`),nightWarmTint:new k(`#FFB563`),sunAzimuthDeg:-76,sunElevDeg:11,moonAzimuthDeg:108,moonElevDeg:-6,daySkyWeight:.6,nightWarmWeight:.78,nightStarWeight:.08,waterIrradiance:.76,sunIntensity:2.2,interiorWarmth:.8},{phase:.86,skyZenith:new k(`#0D1B32`),skyMid:new k(`#1D3251`),horizonColor:new k(`#2F4A6E`),sunGlowColor:new k(`#7496C4`),daySkyTint:new k(`#7E9EC7`),nightWarmTint:new k(`#FFB25B`),sunAzimuthDeg:-96,sunElevDeg:-4,moonAzimuthDeg:78,moonElevDeg:20,daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}],tu=new k(`#2B9692`),nu=new k(`#24A49B`),ru=new k(`#268386`),iu=new k(`#347C8B`),au=new k(`#081E32`),ou=su();function su(){return{timePhase:.86,skyZenith:new k,skyMid:new k,horizonColor:new k,sunGlowColor:new k,daySkyTint:new k,nightWarmTint:new k,sunDir:new A(0,1,0),moonDir:new A(0,1,0),daySkyWeight:.18,nightWarmWeight:1.6,nightStarWeight:.68,waterIrradiance:.34,sunIntensity:.68,interiorWarmth:1.6}}function cu(e){return e<=0?0:e>=1?1:e}function lu(e,t,n){let r=cu((n-e)/(t-e));return r*r*(3-2*r)}function uu(e,t,n){return e+(t-e)*n}function du(e,t,n){let r=(t-e+540)%360-180;return r<-180&&(r+=360),e+r*n}function ed(e,t,n){let r=t*dl,i=n*dl,a=Math.cos(i);e.set(Math.sin(r)*a,Math.sin(i),Math.cos(r)*a).normalize()}function td(e,t){let n=t??su(),r=(e%1+1)%1;n.timePhase=r;let i=eu.length,a=i-1;for(let e=0;e<i&&r>=eu[e].phase;e++)a=e;let o=(a+1)%i,s=eu[a],c=eu[o],l=o===0?1-s.phase+c.phase:c.phase-s.phase,u=r>=s.phase?r-s.phase:1-s.phase+r,d=l>1e-5?cu(u/l):0,f=d*d*(3-2*d);return n.skyZenith.copy(s.skyZenith).lerp(c.skyZenith,f),n.skyMid.copy(s.skyMid).lerp(c.skyMid,f),n.horizonColor.copy(s.horizonColor).lerp(c.horizonColor,f),n.sunGlowColor.copy(s.sunGlowColor).lerp(c.sunGlowColor,f),n.daySkyTint.copy(s.daySkyTint).lerp(c.daySkyTint,f),n.nightWarmTint.copy(s.nightWarmTint).lerp(c.nightWarmTint,f),ed(n.sunDir,du(s.sunAzimuthDeg,c.sunAzimuthDeg,f),uu(s.sunElevDeg,c.sunElevDeg,f)),ed(n.moonDir,du(s.moonAzimuthDeg,c.moonAzimuthDeg,f),uu(s.moonElevDeg,c.moonElevDeg,f)),n.daySkyWeight=uu(s.daySkyWeight,c.daySkyWeight,f),n.nightWarmWeight=uu(s.nightWarmWeight,c.nightWarmWeight,f),n.nightStarWeight=uu(s.nightStarWeight,c.nightStarWeight,f),n.waterIrradiance=uu(s.waterIrradiance,c.waterIrradiance,f),n.sunIntensity=uu(s.sunIntensity,c.sunIntensity,f),n.interiorWarmth=uu(s.interiorWarmth,c.interiorWarmth,f),n}function nd(e){let t=[];for(let n=0;n<6;n++){let r=e.landmarks[n];if(r){let[e,n,i,a]=r.meltZone,o=Math.max(a,.25);t.push(new x(e,n,i,1/(o*o)))}else t.push(new x(0,-100,0,1))}let n={uTime:{value:0},uTimePhase:{value:.86},uSunDir:{value:new A(-.98,-.07,-.1)},uMoonDir:{value:new A(.92,.34,.19)},uSkyZenith:{value:new k(`#0D1B32`)},uSkyMid:{value:new k(`#1D3251`)},uHorizonColor:{value:new k(`#2F4A6E`)},uSunGlowColor:{value:new k(`#7496C4`)},uDaySkyTint:{value:new k(`#7E9EC7`)},uNightWarmTint:{value:new k(`#FFB25B`)},uEnvWeights:{value:new x(.28,1.15,.62,0)},uSeason:{value:0},uSeasonWeights:{value:new x(1,0,0,0)},uWeather:{value:new x(0,0,0,.45)},uWindDir:{value:new O(.84,.54).normalize()},uMeltZones:{value:t},uWaterIrradiance:{value:.38},uNormalStrength:{value:.48},uShallowWaterColor:{value:tu.clone()},uDeepWaterColor:{value:au.clone()},uBakedAOStrength:{value:.85}};return rd(n,.86,!1),id(n,0,0,.25),n}function rd(e,t,n){let r=td(t,ou);e.uTimePhase.value=r.timePhase,e.uSunDir.value.copy(r.sunDir),e.uMoonDir.value.copy(r.moonDir),e.uSkyZenith.value.copy(r.skyZenith),e.uSkyMid.value.copy(r.skyMid),e.uHorizonColor.value.copy(r.horizonColor),e.uSunGlowColor.value.copy(r.sunGlowColor),e.uDaySkyTint.value.copy(r.daySkyTint),e.uNightWarmTint.value.copy(r.nightWarmTint);let i=n?.35*r.nightWarmWeight:0;e.uEnvWeights.value.set(r.daySkyWeight,r.nightWarmWeight,r.nightStarWeight,i),e.uWaterIrradiance.value=r.waterIrradiance}function id(e,t,n,r){let i=(t%4+4)%4;e.uSeason.value=i;let a=Math.min(Math.abs(+i),4-Math.abs(+i)),o=Math.min(Math.abs(i-1),4-Math.abs(i-1)),s=Math.min(Math.abs(i-2),4-Math.abs(i-2)),c=Math.min(Math.abs(i-3),4-Math.abs(i-3)),l=lu(1,0,a),u=lu(1,0,o),d=lu(1,0,s),f=lu(1,0,c);e.uSeasonWeights.value.set(l,u,d,f);let p=lu(.08,.88,f),m=lu(.05,.85,f),h=cu(n),g=cu(r),_=Math.min(2,Math.max(.15,.35+g*1.35+f*.16+d*.1));e.uWeather.value.set(p,m,h,_),e.uNormalStrength.value=.44+g*.22+h*.08,e.uShallowWaterColor.value.setRGB(tu.r*l+nu.r*u+ru.r*d+iu.r*f,tu.g*l+nu.g*u+ru.g*d+iu.g*f,tu.b*l+nu.b*u+ru.b*d+iu.b*f)}var ad=new WeakSet,od=`
uniform float uTime;
uniform vec4 uWeather;
uniform vec2 uWindDir;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
`,sd=`
#include <begin_vertex>
#if defined( USE_COLOR_ALPHA )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( color.a, 0.15, 1.0 );
#elif defined( USE_COLOR )
  vDeciduousMask = color.r;
  vSakuraMask = color.g;
  vCardSeed = clamp( color.b, 0.0, 1.0 );
  float cpWindWeight = clamp( 0.35 + position.y * 0.15, 0.2, 1.0 );
#else
  vDeciduousMask = 0.0;
  vSakuraMask = 0.0;
  vCardSeed = 0.5;
  float cpWindWeight = 0.5;
#endif
vec4 cpFolWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  cpFolWp = instanceMatrix * cpFolWp;
#endif
cpFolWp = modelMatrix * cpFolWp;
float cpWindPhase = dot( cpFolWp.xz, uWindDir ) * 0.48 + vCardSeed * 6.283185;
float cpGust = sin( uTime * ( 1.45 + uWeather.w * 0.35 ) + cpWindPhase );
float cpFlutter = sin( uTime * 3.85 + cpFolWp.x * 1.9 - cpFolWp.z * 1.6 + vCardSeed * 12.566 ) * 0.30;
float cpHeightEnv = clamp( 0.38 + cpFolWp.y * 0.14, 0.35, 1.15 );
float cpAmp = cpWindWeight * ( 0.032 + 0.048 * uWeather.w ) * cpHeightEnv;
vec2 cpPerp = vec2( -uWindDir.y, uWindDir.x );
vec2 cpDispXZ = uWindDir * ( ( cpGust * 0.78 + 0.22 ) * cpAmp ) + cpPerp * ( cpFlutter * cpAmp * 0.65 );
transformed.x += cpDispXZ.x;
transformed.z += cpDispXZ.y;
transformed.y -= abs( cpGust ) * cpAmp * 0.22;
`,cd=`
uniform vec4 uSeasonWeights;
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;
varying vec3 vFoliageWorldNormal;

vec3 linearToOklab( vec3 c ) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  vec3 lms = pow( max( vec3( l, m, s ), 1e-6 ), vec3( 0.33333334 ) );
  return vec3(
    0.2104542553 * lms.x + 0.7936177850 * lms.y - 0.0040720468 * lms.z,
    1.9779984951 * lms.x - 2.4285922050 * lms.y + 0.4505937099 * lms.z,
    0.0259040371 * lms.x + 0.7827717662 * lms.y - 0.8086757660 * lms.z
  );
}

vec3 oklabToLinear( vec3 lab ) {
  vec3 lms = vec3(
    lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z,
    lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z,
    lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z
  );
  lms = lms * lms * lms;
  return max( vec3(
     4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.7076147010 * lms.z
  ), 0.0 );
}
`,ld=`
// Intentionally skip default vColor multiply because COLOR_0 encodes botanical masks/seeds
vec3 cpLab = linearToOklab( max( diffuseColor.rgb, vec3( 1e-5 ) ) );
float cpIsDeciduous = step( 0.45, vDeciduousMask );
float cpIsSakura = step( 0.45, vSakuraMask );

// Spring: warm sakura petal blush + fresh luminous spring shoots
vec3 cpSakuraTarget = vec3( clamp( cpLab.x + 0.25, 0.72, 0.90 ), 0.068 + 0.018 * vCardSeed, 0.006 + 0.010 * vCardSeed );
vec3 cpSpringLab = mix( cpLab + vec3( 0.042, -0.014, 0.024 ), mix( cpLab, cpSakuraTarget, 0.86 ), cpIsSakura );

// Summer: lush coastal emerald chlorophyll with subtle per-card tonal relief
vec3 cpSummerLab = cpLab + vec3( ( vCardSeed - 0.5 ) * 0.036, -0.010, 0.008 );

// Autumn: Kyoto maple crimson -> ginkgo gold on deciduous, warm olive undertone on evergreens
vec3 cpMapleLab = vec3( clamp( cpLab.x * 0.92, 0.36, 0.56 ), 0.155, 0.082 );
vec3 cpGinkgoLab = vec3( clamp( cpLab.x * 1.24, 0.62, 0.80 ), 0.032, 0.152 );
vec3 cpAutumnDecid = mix( cpMapleLab, cpGinkgoLab, smoothstep( 0.22, 0.82, vCardSeed ) );
vec3 cpAutumnLab = mix( cpLab + vec3( 0.006, 0.010, 0.022 ), cpAutumnDecid, cpIsDeciduous );

// Winter: cool evergreen needles + subtle upward frost dusting
vec3 cpWinterLab = cpLab + vec3( -0.022, -0.016, -0.030 );
if ( uWeather.x > 0.004 ) {
  float cpFrost = smoothstep( 0.30, 0.86, vFoliageWorldNormal.y ) * uWeather.x * 0.50;
  cpWinterLab = mix( cpWinterLab, vec3( 0.87, -0.006, -0.018 ), cpFrost );
}

vec3 cpFinalLab =
  cpSpringLab * uSeasonWeights.x +
  cpSummerLab * uSeasonWeights.y +
  cpAutumnLab * uSeasonWeights.z +
  cpWinterLab * uSeasonWeights.w;
diffuseColor.rgb = oklabToLinear( cpFinalLab );
`,ud=`
if ( uWeather.y > 0.004 && vDeciduousMask > 0.45 && vCardSeed < uWeather.y * 0.78 ) {
  discard;
}
#include <alphatest_fragment>
`;function dd(e,t){let n=new y({depthPacking:d,map:e,alphaTest:.45,side:2});return n.vertexColors=!0,n.customProgramCacheKey=()=>`cp-foliage-depth-v1`,n.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${od}
${e.vertexShader}`.replace(`#include <begin_vertex>`,sd),e.fragmentShader=`
uniform vec4 uWeather;
varying float vDeciduousMask;
varying float vSakuraMask;
varying float vCardSeed;

${e.fragmentShader}`.replace(`#include <alphatest_fragment>`,ud)},n.needsUpdate=!0,n}function ef(e,t,n){e.vertexColors=!0,e.alphaTest=.45,e.side=2,e.alphaToCoverage=!n,ad.has(e)||(ad.add(e),e.customProgramCacheKey=()=>`cp-foliage-v1`,e.onBeforeCompile=e=>{e.uniforms.uTime=t.uTime,e.uniforms.uSeasonWeights=t.uSeasonWeights,e.uniforms.uWeather=t.uWeather,e.uniforms.uWindDir=t.uWindDir,e.vertexShader=`${od}
varying vec3 vFoliageWorldNormal;
${e.vertexShader}`.replace(`#include <begin_vertex>`,sd).replace(`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec3 cpFolWn = objectNormal;
#ifdef USE_INSTANCING
  cpFolWn = mat3( instanceMatrix ) * cpFolWn;
#endif
vFoliageWorldNormal = normalize( mat3( modelMatrix ) * cpFolWn );
`),e.fragmentShader=`${cd}
${e.fragmentShader}`.replace(`#include <color_fragment>`,ld).replace(`#include <alphatest_fragment>`,ud)},e.needsUpdate=!0)}function tf(e,t,n){let r=new Map;for(let i=0;i<e.length;i++){let a=e[i],o=Array.isArray(a.material)?a.material:[a.material],s=null;for(let e=0;e<o.length;e++){let r=o[e];r instanceof b&&(ef(r,t,n),s===null&&r.map&&(s=r.map))}let c=r.get(s);c||(c=dd(s,t),r.set(s,c)),a.customDepthMaterial=c}}var nf=new WeakSet,rf=`
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,af=`
#include <worldpos_vertex>
vec4 cpWp = vec4( transformed, 1.0 );
vec3 cpWn = objectNormal;
#ifdef USE_BATCHING
  cpWp = batchingMatrix * cpWp;
  cpWn = mat3( batchingMatrix ) * cpWn;
#endif
#ifdef USE_INSTANCING
  cpWp = instanceMatrix * cpWp;
  cpWn = mat3( instanceMatrix ) * cpWn;
#endif
cpWp = modelMatrix * cpWp;
vCpWorldPos = cpWp.xyz;
vCpWorldNormal = normalize( mat3( modelMatrix ) * cpWn );
`,of=`
uniform vec3 uDaySkyTint;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform vec4 uWeather;
uniform vec4 uMeltZones[ 6 ];
uniform float uBakedAOStrength;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,sf=`
float cpBakedAo = 1.0;
#if defined( RE_IndirectDiffuse )
  #ifdef USE_LIGHTMAP
    vec3 cpLm = texture2D( lightMap, vLightMapUv ).rgb;
    cpBakedAo = mix( 1.0, cpLm.r, uBakedAOStrength );
    vec3 cpDayIrr = cpLm.g * uDaySkyTint * uEnvWeights.x * 2.35;
    vec3 cpWarmIrr = cpLm.b * uNightWarmTint * ( uEnvWeights.y + uEnvWeights.w ) * 3.35;
    irradiance += ( cpDayIrr + cpWarmIrr ) * lightMapIntensity;
  #endif
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
    #if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
      iblIrradiance += getIBLIrradiance( geometryNormal );
    #endif
  #endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
  radiance += iblRadiance;
#endif
`,cf=`
#include <aomap_fragment>
#ifdef USE_LIGHTMAP
  reflectedLight.indirectDiffuse *= cpBakedAo;
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float cpDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( cpDotNV, cpBakedAo, material.roughness );
  #endif
#endif
`,lf=`
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform float uWaterIrradiance;
varying vec3 vCpWorldPos;
varying vec3 vCpWorldNormal;
`,uf=`
vec3 cpGlassV = normalize( cameraPosition - vCpWorldPos );
vec3 cpGlassN = normalize( vCpWorldNormal );
if ( !gl_FrontFacing ) cpGlassN = -cpGlassN;
float cpGlassF = pow( 1.0 - max( dot( cpGlassN, cpGlassV ), 0.0 ), 4.0 );
vec3 cpSkyEdge = mix( uHorizonColor, uSkyMid, 0.45 ) * ( 0.32 + 0.58 * uWaterIrradiance );
outgoingLight += cpSkyEdge * ( cpGlassF * 0.34 );
diffuseColor.a = clamp( diffuseColor.a + cpGlassF * 0.24, 0.0, 0.92 );
#include <opaque_fragment>
`;function df(e,t,n){if(e.aoMap=null,e.lightMap=t,e.lightMapIntensity=1,nf.has(e))return;nf.add(e);let r=e.name===`Mat_Basalt_Plinth`||e.name===`Mat_Basalt_Paver`,i=r?`cp-terrain-v1`:`cp-arch-v1`,a=function(e){return`
#include <color_fragment>
float cpSnowMask = 0.0;
float cpWetMask = 0.0;
if ( uWeather.x > 0.004 ) {
  float cpUpMask = smoothstep( 0.54, 0.84, vCpWorldNormal.y );
  float cpSeaGuard = smoothstep( 0.10, 0.40, vCpWorldPos.y );
  float cpEdgeNoise = 0.075 * sin( vCpWorldPos.x * 2.4 + vCpWorldPos.z * 2.1 )
                    + 0.045 * cos( vCpWorldPos.x * 5.3 - vCpWorldPos.z * 4.7 );
  float cpMelt = 0.0;
  for ( int i = 0; i < 6; i++ ) {
    vec3 dp = vCpWorldPos - uMeltZones[ i ].xyz;
    float d2 = dot( dp.xz, dp.xz ) * uMeltZones[ i ].w + ( dp.y * dp.y ) * ( uMeltZones[ i ].w * 0.28 ) + cpEdgeNoise;
    cpMelt = max( cpMelt, smoothstep( 1.0, 0.28, d2 ) );
  }
  cpSnowMask = clamp( cpUpMask * cpSeaGuard * uWeather.x * ( 1.0 - cpMelt * 0.96 ), 0.0, 1.0 );
  float cpMeltRim = smoothstep( 0.12, 0.58, cpMelt ) * ( 1.0 - smoothstep( 0.68, 0.96, cpMelt ) ) * cpUpMask * uWeather.x;
  diffuseColor.rgb *= mix( 1.0, 0.78, cpMeltRim );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.76, 0.82, 0.90 ), cpSnowMask );
}
if ( uWeather.z > 0.004 ) {
  float cpUpWet = smoothstep( 0.22, 0.85, vCpWorldNormal.y );
  cpWetMask = clamp( cpUpWet * uWeather.z * ( 1.0 - cpSnowMask ), 0.0, 1.0 );
  diffuseColor.rgb *= mix( 1.0, ${e?`0.68`:`0.84`}, cpWetMask );
}
`}(r),o=function(e){return`
#include <roughnessmap_fragment>
if ( uWeather.x > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.84, cpSnowMask );
}
if ( uWeather.z > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, ${e?`0.24`:`0.36`}, cpWetMask );
}
`}(r);e.customProgramCacheKey=()=>i,e.onBeforeCompile=e=>{e.uniforms.uDaySkyTint=n.uDaySkyTint,e.uniforms.uNightWarmTint=n.uNightWarmTint,e.uniforms.uEnvWeights=n.uEnvWeights,e.uniforms.uWeather=n.uWeather,e.uniforms.uMeltZones=n.uMeltZones,e.uniforms.uBakedAOStrength=n.uBakedAOStrength,e.vertexShader=`${rf}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,af),e.fragmentShader=`${of}
${e.fragmentShader}`.replace(`#include <color_fragment>`,a).replace(`#include <roughnessmap_fragment>`,o).replace(`#include <lights_fragment_maps>`,sf).replace(`#include <aomap_fragment>`,cf)},e.needsUpdate=!0}function ep(e,t){e.transparent=!0,e.depthWrite=!1,e.side=2,e.forceSinglePass=!0,e.aoMap=null,e.name===`Mat_Glass_LowIron`?(e.roughness=.05,e.metalness=.04,e.opacity=.16):e.name===`Mat_Water_Onsen`&&(e.roughness=.09,e.metalness=.04,e.opacity=.82),nf.has(e)||(nf.add(e),e.customProgramCacheKey=()=>`cp-glass-v1`,e.onBeforeCompile=e=>{e.uniforms.uSkyMid=t.uSkyMid,e.uniforms.uHorizonColor=t.uHorizonColor,e.uniforms.uWaterIrradiance=t.uWaterIrradiance,e.vertexShader=`${rf}
${e.vertexShader}`.replace(`#include <worldpos_vertex>`,af),e.fragmentShader=`${lf}
${e.fragmentShader}`.replace(`#include <opaque_fragment>`,uf)},e.needsUpdate=!0)}function tp(e,t,n,r){t.channel=1,t.flipY=!1,t.colorSpace=``;for(let r=0;r<e.lightmappedMaterials.length;r++)df(e.lightmappedMaterials[r],t,n);tf(e.foliageMeshes,n,r);for(let t=0;t<e.glassMaterials.length;t++)ep(e.glassMaterials[t],n)}var np=`
varying vec3 vLocalDir;

void main() {
  vLocalDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,rp=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec4 uEnvWeights;

varying vec3 vLocalDir;

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

vec3 evalStarLayer(vec3 dir, float scale, float density, float brightness) {
  vec3 p = dir * scale;
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 rnd = hash33(cell);
  float present = step(density, rnd.x);
  vec3 starPos = 0.2 + 0.6 * rnd;
  float dist = length(f - starPos);
  float core = smoothstep(0.26, 0.02, dist) * present;
  float twinkle = 0.72 + 0.28 * sin(uTime * (1.7 + rnd.y * 2.2) + rnd.z * 62.8318);
  vec3 kelvin = mix(
    vec3(0.72, 0.85, 1.0),
    mix(vec3(0.98, 0.97, 0.94), vec3(1.0, 0.80, 0.58), smoothstep(0.55, 0.95, rnd.y)),
    smoothstep(0.15, 0.70, rnd.y)
  );
  return kelvin * (core * twinkle * brightness);
}

void main() {
  vec3 dir = normalize(vLocalDir);
  float elev = clamp(dir.y, 0.0, 1.0);

  // 3-stop architectural diurnal atmospheric gradient
  float midBlend = smoothstep(0.02, 0.28, elev);
  float zenithBlend = pow(smoothstep(0.14, 0.92, elev), 0.72);
  vec3 sky = mix(uHorizonColor, uSkyMid, midBlend);
  sky = mix(sky, uSkyZenith, zenithBlend);

  // Subtle horizon atmospheric scattering veil
  float horizonBand = exp(-max(dir.y, 0.0) * 9.5);
  sky = mix(sky, uHorizonColor, horizonBand * 0.42);

  // Solar Mie aureole + disc
  vec3 sunD = normalize(uSunDir);
  float sunDot = max(dot(dir, sunD), 0.0);
  float sunVis = smoothstep(-0.14, 0.08, sunD.y);
  float aboveHorizon = smoothstep(0.02, 0.14, dir.y);
  float sunMie = pow(sunDot, 7.0) * 0.22 + pow(sunDot, 42.0) * 0.52;
  float sunDisc = smoothstep(0.9986, 0.9995, sunDot) * smoothstep(-0.01, 0.07, sunD.y) * 1.4;
  sky += uSunGlowColor * (sunMie * sunVis + sunDisc) * aboveHorizon;

  // Lunar halo + crisp moon disc at twilight & night
  vec3 moonD = normalize(uMoonDir);
  float moonDot = max(dot(dir, moonD), 0.0);
  float moonVis = smoothstep(-0.04, 0.14, moonD.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  float moonHalo = pow(moonDot, 16.0) * 0.16 + pow(moonDot, 140.0) * 0.38;
  float moonDisc = smoothstep(0.9991, 0.9996, moonDot) * 0.95;
  sky += vec3(0.68, 0.80, 0.98) * (moonHalo + moonDisc) * moonVis * aboveHorizon;

  // Uniform-guarded procedural Milky Way + twinkling Kelvin stars (0 ALU by day)
  if (uEnvWeights.z > 0.004) {
    float starMask = smoothstep(0.05, 0.32, dir.y) * uEnvWeights.z;
    float moonClear = 1.0 - smoothstep(0.994, 0.999, moonDot);

    vec3 galNormal = normalize(vec3(0.35, 0.72, -0.59));
    float bandDist = abs(dot(dir, galNormal));
    float band = exp(-pow(bandDist, 1.55) * 9.5);
    float dustWave = 0.55 + 0.45 * sin(dir.x * 9.0 + cos(dir.z * 7.0 + dir.y * 5.0));
    float darkRift = 1.0 - 0.52 * exp(-pow(bandDist * 18.0 + 0.4 * sin(dir.x * 11.0 - dir.z * 8.0), 2.0));
    vec3 milkyWay = mix(vec3(0.08, 0.12, 0.24), vec3(0.16, 0.19, 0.29), dustWave) * band * dustWave * darkRift;

    vec3 stars = evalStarLayer(dir, 145.0, 0.968, 1.15) + evalStarLayer(dir + 0.37, 235.0, 0.976, 0.65);
    float galBoost = 1.0 + band * 0.65;
    sky += (milkyWay + stars * galBoost * moonClear) * starMask;
  }

  // Exact horizon clamp for dir.y <= 0.02 matching Ocean outer skirt seamlessly
  float clampMask = smoothstep(0.02, 0.085, dir.y);
  sky = mix(uHorizonColor, sky, clampMask);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function ip(e){let t=new c(280,32,16),n=new l({name:`Mat_SkyDome`,side:1,depthWrite:!1,fog:!1,uniforms:{uTime:e.uTime,uSunDir:e.uSunDir,uMoonDir:e.uMoonDir,uSkyZenith:e.uSkyZenith,uSkyMid:e.uSkyMid,uHorizonColor:e.uHorizonColor,uSunGlowColor:e.uSunGlowColor,uEnvWeights:e.uEnvWeights},vertexShader:np,fragmentShader:rp});n.customProgramCacheKey=()=>`cp-sky-v1`;let r=new N(t,n);return r.name=`Sky_Dome`,r.frustumCulled=!1,r.renderOrder=-10,r.castShadow=!1,r.receiveShadow=!1,r}var ap=`
uniform vec4 uSdfLobe0;
uniform vec4 uSdfLobe1;
uniform vec4 uSdfLobe2;
uniform vec3 uSdfSmoothK;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.001), 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdEllipse(vec2 p, vec2 c, vec2 r) {
  vec2 q = (p - c) / max(r, vec2(0.01));
  float k0 = length(q);
  if (k0 < 1e-4) return -min(r.x, r.y);
  float k1 = length(q / max(r, vec2(0.01)));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Returns signed distance in meters outside the sea-level basalt shoreline (0 at cliff edge)
float sdIsland(vec2 p) {
  float d0 = sdEllipse(p, uSdfLobe0.xy, uSdfLobe0.zw);
  float d1 = sdEllipse(p, uSdfLobe1.xy, uSdfLobe1.zw);
  float d2 = sdEllipse(p, uSdfLobe2.xy, uSdfLobe2.zw);
  float d = smin(d0, d1, uSdfSmoothK.y);
  d = smin(d, d2, uSdfSmoothK.z);

  // Synced with build_terrain.py octagonal basalt faceting (Blender y = -Three.z)
  float ang = atan(-p.y, p.x);
  d += 0.14 * cos(8.0 * ang + 0.35) + 0.06 * cos(16.0 * ang - 0.5);

  // Synced East & West harbor coves flanking South Tidal Jetty + pier core
  float eastCove = sdEllipse(p, vec2(2.95, 10.05), vec2(2.25, 2.05));
  float westCove = sdEllipse(p, vec2(-2.95, 10.05), vec2(2.05, 1.90));
  d = max(d, -eastCove);
  d = max(d, -westCove);
  float jettyCore = sdEllipse(p, vec2(0.0, 9.85), vec2(1.50, 1.60));
  d = smin(d, jettyCore, 0.25);

  // Sea-level y=0.0 contour sits at iso=-0.18m on the volcanic strata plinth
  return d + 0.18;
}
`,op=`
uniform float uTime;
uniform vec4 uWeather;
${ap}

varying vec3 vWorldPos;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float d = sdIsland(wp.xz);
  float shoreDamp = smoothstep(0.0, 3.6, max(d, 0.0));
  float farDamp = 1.0 - smoothstep(55.0, 195.0, length(wp.xz));
  float swellAmp = (0.036 + 0.022 * clamp(uWeather.w, 0.0, 2.0)) * shoreDamp * farDamp;

  float w1 = sin(wp.x * 0.24 + wp.z * 0.19 + uTime * 1.05);
  float w2 = cos(wp.x * 0.17 - wp.z * 0.29 + uTime * 0.82);
  wp.y += (w1 * 0.62 + w2 * 0.38) * swellAmp;

  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,sp=`
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uHorizonColor;
uniform vec3 uSunGlowColor;
uniform vec3 uNightWarmTint;
uniform vec4 uEnvWeights;
uniform float uWaterIrradiance;
uniform float uNormalStrength;
uniform vec3 uShallowWaterColor;
uniform vec3 uDeepWaterColor;
uniform sampler2D uWaterNormalMap;
${ap}

varying vec3 vWorldPos;

vec3 evalSkyReflection(vec3 reflDir) {
  float h = clamp(reflDir.y, 0.0, 1.0);
  vec3 sky = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.30, h));
  sky = mix(sky, uSkyZenith, pow(smoothstep(0.16, 0.90, h), 0.78));
  float sunDot = max(dot(reflDir, normalize(uSunDir)), 0.0);
  float sunVis = smoothstep(-0.12, 0.08, uSunDir.y);
  sky += uSunGlowColor * pow(sunDot, 12.0) * 0.45 * sunVis;
  return sky;
}

void main() {
  vec2 p = vWorldPos.xz;
  float distXZ = length(p);
  float d = sdIsland(p);

  // Dual scrolling tangent-space normal maps at prime-ratio scales & speeds
  vec2 uv1 = p * 0.095 + uTime * vec2(0.022, 0.015);
  vec2 uv2 = p * 0.165 - uTime * vec2(0.017, 0.026);
  vec3 n1 = texture(uWaterNormalMap, uv1).xyz * 2.0 - 1.0;
  vec3 n2 = texture(uWaterNormalMap, uv2).xyz * 2.0 - 1.0;

  float farMask = smoothstep(28.0, 145.0, distXZ);
  float nStrength = uNormalStrength * mix(1.0, 0.22, farMask);
  vec3 N = normalize(vec3((n1.x + n2.x) * nStrength, 1.0, (n1.y + n2.y) * nStrength));

  // Beer-Lambert coastal jade/teal -> pelagic Prussian navy absorption
  float openDist = max(d, 0.0);
  float depth = openDist * 0.42 + smoothstep(0.0, 12.0, openDist) * 3.5;
  vec3 absorb = exp(-vec3(0.42, 0.13, 0.07) * depth);
  vec3 bodyCol = mix(uDeepWaterColor, uShallowWaterColor, absorb) * uWaterIrradiance;

  // Subtle sunlit shallow caustic shimmer hugging volcanic coves
  float caustic = smoothstep(0.32, 0.92, 0.5 + 0.5 * sin(n1.x * 7.5 + n2.y * 6.5 - uTime * 1.4));
  bodyCol += uShallowWaterColor * (caustic * smoothstep(4.2, 0.2, openDist) * 0.14 * uWaterIrradiance);

  // Warm 2450K coastal bounce shimmer at twilight & midnight near island harbor
  float islandGlow = smoothstep(11.0, 0.2, openDist) * clamp(uEnvWeights.y, 0.0, 1.5);
  float shimmer = 0.55 + 0.45 * abs(n1.x + n2.y);
  bodyCol += uNightWarmTint * (islandGlow * shimmer * 0.045);

  // Schlick Fresnel sky reflection + crisp sun/moon specular glitter
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NoV = max(dot(N, V), 0.0);
  float F = 0.02 + 0.98 * pow(1.0 - NoV, 5.0);
  vec3 reflCol = evalSkyReflection(reflect(-V, N));

  vec3 Lsun = normalize(uSunDir);
  float sunSpecVis = smoothstep(-0.08, 0.12, Lsun.y);
  vec3 Hsun = normalize(Lsun + V);
  float sunGlitter = pow(max(dot(N, Hsun), 0.0), 220.0) * 2.1 + pow(max(dot(N, Hsun), 0.0), 36.0) * 0.14;

  vec3 Lmoon = normalize(uMoonDir);
  float moonSpecVis = smoothstep(0.02, 0.22, Lmoon.y) * smoothstep(0.08, 0.55, uEnvWeights.z);
  vec3 Hmoon = normalize(Lmoon + V);
  float moonGlitter = pow(max(dot(N, Hmoon), 0.0), 170.0) * 0.72;

  vec3 col = mix(bodyCol, reflCol, clamp(F * 0.92, 0.0, 0.94));
  col += uSunGlowColor * (sunGlitter * sunSpecVis) + vec3(0.68, 0.82, 1.0) * (moonGlitter * moonSpecVis);

  // Organic lacy shoreline foam (normal-warped breakup, zero cartoon concentric rings)
  float warp = (n1.x - n2.y) * 0.42 + (n1.y + n2.x) * 0.24;
  float warpedDist = max(openDist + warp, 0.0);
  float lacyNoise = smoothstep(0.28, 0.78, 0.5 + 0.5 * (n1.y - n2.x) + 0.32 * sin(vWorldPos.x * 1.9 - vWorldPos.z * 1.7 + uTime * 0.55));
  float contactFoam = smoothstep(0.46, 0.0, warpedDist) * (0.42 + 0.58 * lacyNoise);
  float whisperWave = smoothstep(0.76, 0.97, sin(warpedDist * 4.4 - uTime * 1.65 + warp * 4.2))
                    * smoothstep(1.95, 0.12, openDist) * lacyNoise * 0.38;
  float foam = clamp(contactFoam + whisperWave, 0.0, 1.0) * smoothstep(-0.32, 0.04, d);
  vec3 foamTint = uHorizonColor * 0.42 + vec3(0.58) * uWaterIrradiance;
  col = mix(col, foamTint, foam * 0.44);

  // Zero-seam radial fade into uHorizonColor before AgX tone mapping & sRGB encode
  float horizonFade = smoothstep(54.0, 228.0, distXZ);
  col = mix(col, uHorizonColor, horizonFade);

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,cp=[4,7.5,10,11.4,12.6,13.8,15,16.4,18,20,22.5,25.5,29,34,45,64,96,142,196,250];function lp(e=72){let t=cp.length,n=1+t*e,r=new Float32Array(n*3),i=new Float32Array(n*3),a=new Float32Array(n*2);r[0]=0,r[1]=0,r[2]=0,i[0]=0,i[1]=1,i[2]=0,a[0]=.5,a[1]=.5;let o=cp[t-1],s=1;for(let n=0;n<t;n++){let t=cp[n];for(let n=0;n<e;n++){let c=n/e*Math.PI*2,l=Math.cos(c)*t,u=Math.sin(c)*t;r[s*3]=l,r[s*3+1]=0,r[s*3+2]=u,i[s*3]=0,i[s*3+1]=1,i[s*3+2]=0,a[s*2]=.5+l/(2*o),a[s*2+1]=.5+u/(2*o),s++}}let c=[];for(let t=0;t<e;t++){let n=1+t,r=1+(t+1)%e;c.push(0,r,n)}for(let n=0;n<t-1;n++){let t=1+n*e,r=1+(n+1)*e;for(let n=0;n<e;n++){let i=(n+1)%e,a=t+n,o=t+i,s=r+n,l=r+i;c.push(a,o,s,o,l,s)}}let l=new E;return l.setAttribute(`position`,new h(r,3)),l.setAttribute(`normal`,new h(i,3)),l.setAttribute(`uv`,new h(a,2)),l.setIndex(c),l.computeBoundingSphere(),l}function up(e,t,r){r.wrapS=n,r.wrapT=n,r.colorSpace=``;let i=e.island.sdfLobes,a=i[0]??{cx:0,cz:0,rx:13,rz:11,sminK:2.2},o=i[1]??{cx:-10.2,cz:-2.4,rx:4.4,rz:4.4,sminK:2.2},s=i[2]??{cx:0,cz:9.6,rx:2.6,rz:1.6,sminK:1.8},c=lp(72),u=new l({name:`Mat_Ocean_Water`,transparent:!1,depthWrite:!0,fog:!1,uniforms:{uTime:t.uTime,uSunDir:t.uSunDir,uMoonDir:t.uMoonDir,uSkyZenith:t.uSkyZenith,uSkyMid:t.uSkyMid,uHorizonColor:t.uHorizonColor,uSunGlowColor:t.uSunGlowColor,uNightWarmTint:t.uNightWarmTint,uEnvWeights:t.uEnvWeights,uWeather:t.uWeather,uWaterIrradiance:t.uWaterIrradiance,uNormalStrength:t.uNormalStrength,uShallowWaterColor:t.uShallowWaterColor,uDeepWaterColor:t.uDeepWaterColor,uWaterNormalMap:{value:r},uSdfLobe0:{value:new x(a.cx,a.cz,a.rx,a.rz)},uSdfLobe1:{value:new x(o.cx,o.cz,o.rx,o.rz)},uSdfLobe2:{value:new x(s.cx,s.cz,s.rx,s.rz)},uSdfSmoothK:{value:new A(a.sminK,o.sminK,s.sminK)}},vertexShader:op,fragmentShader:sp});u.customProgramCacheKey=()=>`cp-water-v1`;let d=new N(c,u);return d.name=`Ocean_Water`,d.position.y=e.island.seaLevelY,d.frustumCulled=!1,d.castShadow=!1,d.receiveShadow=!1,d}var dp=`chillpark_home_prefs_v1`,em=.86,tm=.001,nm=[null,`hq`,`jp`,`ielts8`,`1takepass`,`workout`,`pillsreminder`],rm={hq:1,jp:2,ielts8:3,"1takepass":4,workout:5,pillsreminder:6};function im(e){let t=(e%1+1)%1;return t===0?0:t}function am(e){return e===0||e===1||e===2||e===3}function om(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&am(t)?t:null}function sm(e){if(e===null||e===``)return null;let t=Number(e);return Number.isInteger(t)&&t>=0&&t<=6?t:null}function cm(){try{if(typeof window>`u`||!window.localStorage)return{};let e=window.localStorage.getItem(dp);if(!e)return{};let t=JSON.parse(e);if(!t||typeof t!=`object`)return{};let n={};return(t.lang===`zh`||t.lang===`en`)&&(n.lang=t.lang),(t.quality===`eco`||t.quality===`ultra`)&&(n.quality=t.quality),am(t.targetSeason)&&(n.targetSeason=t.targetSeason),n}catch{return{}}}function lm(e){try{if(typeof window>`u`||!window.localStorage)return;window.localStorage.setItem(dp,JSON.stringify(e))}catch{}}function um(){if(typeof window>`u`||!window.location)return{quality:null,lang:null,timePhase:null,season:null,station:null};let e=new URLSearchParams(window.location.search),t=e.get(`quality`),n=e.get(`lang`),r=e.get(`time`),i=r!==null&&r!==``?Number(r):NaN;return{quality:t===`eco`||t===`ultra`?t:null,lang:n===`zh`||n===`en`?n:null,timePhase:Number.isFinite(i)?im(i):null,season:om(e.get(`season`)),station:sm(e.get(`station`))}}function dm(e,t){return e===t||e.source===t.source&&e.tempC===t.tempC&&e.weatherCode===t.weatherCode&&e.windKmh===t.windKmh&&e.rainWeight===t.rainWeight&&e.mistWeight===t.mistWeight&&e.windNorm===t.windNorm&&e.isDay===t.isDay&&e.labelZh===t.labelZh&&e.labelEn===t.labelEn&&e.updatedAt===t.updatedAt}function eh(e,t){let n=cm(),r=um(),i={...n},a=r.season??n.targetSeason??0,o=r.station??0,s=nm[o]??null,c=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,l={ready:!1,mode:`boot`,station:o,focusedLandmark:s,lang:r.lang??n.lang??`zh`,quality:r.quality??n.quality??e,isMobileViewport:typeof window<`u`&&window.innerWidth<768,timePhase:r.timePhase??em,season:a,targetSeason:a,weatherSyncEnabled:!0,weather:t,audioState:`idle`,mechanicPulseCount:{hq:0,jp:0,ielts8:0,"1takepass":0,workout:0,pillsreminder:0},reducedMotion:c?c.matches:!1},u=new Set;function d(e){let t=l;l=e;for(let e of u)e(l,t)}return c&&typeof c.addEventListener==`function`&&c.addEventListener(`change`,e=>{if(l.reducedMotion===e.matches)return;let t=e.matches?l.targetSeason:l.season;d({...l,reducedMotion:e.matches,season:t})}),{getState:()=>l,subscribe(e){return u.add(e),()=>{u.delete(e)}},setReady(e){if(l.ready===e)return;let t=e&&l.mode===`boot`?l.focusedLandmark===null?`overview`:`focus`:l.mode;d({...l,ready:e,mode:t})},setMode(e){if(e===`overview`){if(l.mode===`overview`&&l.station===0&&l.focusedLandmark===null)return;d({...l,mode:`overview`,station:0,focusedLandmark:null})}else l.mode!==e&&d({...l,mode:e})},setStation(e,t=!1){let n=Math.max(0,Math.min(6,Math.round(e))),r=n>0&&t?nm[n]:null,i=l.mode===`boot`?`boot`:n===0?`overview`:t?`focus`:`rail_scrub`;(l.station!==n||l.focusedLandmark!==r||l.mode!==i)&&d({...l,station:n,focusedLandmark:r,mode:i})},focusLandmark(e){let t=e===null?0:rm[e],n=l.mode===`boot`?`boot`:e===null?`overview`:`focus`;(l.focusedLandmark!==e||l.station!==t||l.mode!==n)&&d({...l,focusedLandmark:e,station:t,mode:n})},triggerMechanic(e){d({...l,mechanicPulseCount:{...l.mechanicPulseCount,[e]:l.mechanicPulseCount[e]+1}})},setLang(e){l.lang!==e&&(i.lang=e,lm(i),d({...l,lang:e}))},setQuality(e){l.quality!==e&&(i.quality=e,lm(i),d({...l,quality:e}))},setMobileViewport(e){l.isMobileViewport!==e&&d({...l,isMobileViewport:e})},setTimePhase(e){if(!Number.isFinite(e))return;let t=im(e);Math.abs(t-l.timePhase)<1e-6||d({...l,timePhase:t})},setSeasonTarget(e){let t=l.reducedMotion?e:l.season,n=l.targetSeason!==e;(n||l.season!==t)&&(n&&(i.targetSeason=e,lm(i)),d({...l,targetSeason:e,season:t}))},stepSeasonContinuous(e){let t=(l.season%4+4)%4,n=l.targetSeason,r=(n-t+6)%4-2;if(r<=-2+1e-9&&(r=2),Math.abs(r)<tm){l.season!==n&&d({...l,season:n});return}if(l.reducedMotion){d({...l,season:n});return}if(!Number.isFinite(e)||e<=0)return;let i=r*(1-Math.exp(-3.6*(e>.1?.1:e))),a=Math.abs(r-i)<tm?n:((t+i)%4+4)%4;a!==l.season&&d({...l,season:a})},setWeatherSyncEnabled(e){l.weatherSyncEnabled!==e&&d({...l,weatherSyncEnabled:e})},setWeather(e){dm(l.weather,e)||d({...l,weather:e})},setAudioState(e){l.audioState!==e&&d({...l,audioState:e})}}}var th=[{key:`dawn`,phase:.22},{key:`noon`,phase:.5},{key:`golden`,phase:.76},{key:`night`,phase:.86}],nh={zh:{brandSub:`微縮主嶼`,seasons:{0:`春`,1:`夏`,2:`秋`,3:`冬`},seasonFull:{0:`春季`,1:`夏季`,2:`秋季`,3:`冬季`},timeStops:{midnight:`宵`,dawn:`晨`,noon:`晝`,golden:`昏`,night:`夜`},quality:{eco:`流暢`,ultra:`精細`},audio:{idle:`音效`,on:`音效開`,muted:`靜音`,interrupted:`輕觸恢復`},weatherSync:`實時天氣`,weatherFallback:`香港實時`,portal:{replayMechanic:`重播機關`,backToOverview:`返回總覽`,close:`關閉`,dragToClose:`向下滑動關閉面板`},aria:{topBar:`主嶼頂部控制列`,brandHome:`返回 ChillPark 全島總覽`,chapterRail:`海島地標章節導覽`,atmosphereBar:`四季與日夜氣候控制`,atmosphereToggle:`展開或收合氣候控制`,timeSlider:`調整日夜光影時刻`,qualityToggle:`切換畫質模式（流暢或精細）`,audioToggle:`切換海島環境音效`,langToggle:`切換介面語言（繁體中文或英文）`,weatherToggle:`切換香港實時天氣同步`,portalRegion:`地標詳情面板`,announceStation:(e,t)=>e===0?`已返回全島總覽`:`已聚焦第 ${e} 站：${t}`}},en:{brandSub:`Island HQ`,seasons:{0:`Spr`,1:`Sum`,2:`Aut`,3:`Win`},seasonFull:{0:`Spring`,1:`Summer`,2:`Autumn`,3:`Winter`},timeStops:{midnight:`Late`,dawn:`Dawn`,noon:`Noon`,golden:`Dusk`,night:`Night`},quality:{eco:`Eco`,ultra:`Ultra`},audio:{idle:`Sound`,on:`Sound`,muted:`Muted`,interrupted:`Tap Audio`},weatherSync:`Live Weather`,weatherFallback:`HK Live`,portal:{replayMechanic:`Replay Mechanic`,backToOverview:`Back to Overview`,close:`Close`,dragToClose:`Swipe down to close panel`},aria:{topBar:`Island control bar`,brandHome:`Return to ChillPark Island Overview`,chapterRail:`Island landmark chapters`,atmosphereBar:`Season and diurnal atmosphere controls`,atmosphereToggle:`Toggle atmosphere controls`,timeSlider:`Adjust day and night light phase`,qualityToggle:`Toggle quality tier between Eco and Ultra`,audioToggle:`Toggle ambient island audio`,langToggle:`Switch interface language between Traditional Chinese and English`,weatherToggle:`Toggle live Hong Kong weather sync`,portalRegion:`Landmark portal panel`,announceStation:(e,t)=>e===0?`Returned to Island Overview`:`Focused station ${e}: ${t}`}}};function rh(e){return nh[e]}function ih(e){let t=(e%1+1)%1;return t>=.16&&t<.34?`dawn`:t>=.34&&t<.67?`noon`:t>=.67&&t<.81?`golden`:t>=.81&&t<.94?`night`:`midnight`}function ah(e){let t=Math.max(0,Math.min(99,Math.trunc(e)));return t<10?`0${t}`:String(t)}var oh=`http://www.w3.org/2000/svg`,sh=64,ch=.45,lh=.22;function uh(e){let t=document.createElementNS(oh,`svg`);t.setAttribute(`class`,`hud-icon`),t.setAttribute(`viewBox`,`0 0 16 16`),t.setAttribute(`aria-hidden`,`true`);for(let n=0;n<e.length;n+=1){let r=document.createElementNS(oh,`path`);r.setAttribute(`d`,e[n]),t.appendChild(r)}return t}function dh(e,t,n){let r=new Map;for(let e=0;e<t.landmarks.length;e+=1){let n=t.landmarks[e];r.set(n.id,n)}let i=document.createElement(`div`);i.className=`mobile-sheet-backdrop`,i.setAttribute(`aria-hidden`,`true`);let a=document.createElement(`aside`);a.className=`portal-sheet`,a.setAttribute(`data-portal-sheet`,``),a.setAttribute(`role`,`region`),a.setAttribute(`aria-modal`,`false`),a.setAttribute(`aria-hidden`,`true`),a.setAttribute(`aria-labelledby`,`portal-sheet-title`),a.tabIndex=-1;let o=document.createElement(`div`);o.className=`sheet-drag-handle`,o.setAttribute(`aria-hidden`,`true`);let s=document.createElement(`span`);s.className=`sheet-drag-pill`,o.appendChild(s);let c=document.createElement(`div`);c.className=`portal-body`;let l=document.createElement(`div`);l.className=`portal-header`;let u=document.createElement(`div`);u.className=`portal-title-group`;let d=document.createElement(`h2`);d.className=`portal-title`,d.id=`portal-sheet-title`;let f=document.createElement(`span`);f.className=`portal-route tnum`,u.append(d,f);let p=document.createElement(`button`);p.type=`button`,p.className=`portal-close`,p.setAttribute(`data-sheet-close`,``),p.appendChild(uh([`M4 4L12 12`,`M12 4L4 12`])),l.append(u,p);let m=document.createElement(`p`);m.className=`portal-summary`;let h=document.createElement(`div`);h.className=`portal-actions`;let g=document.createElement(`button`);g.type=`button`,g.className=`portal-replay`,g.setAttribute(`data-replay-mechanic`,``),g.appendChild(uh([`M13 8a5 5 0 1 1-1.4-3.46`,`M13 3v3.5H9.5`]));let _=document.createElement(`span`);g.appendChild(_);let v=document.createElement(`a`);v.className=`portal-cta`,v.setAttribute(`data-portal-cta`,``),v.href=`/`;let y=document.createElement(`span`);v.append(y,uh([`M4.5 11.5L11.5 4.5`,`M6 4.5H11.5V10`])),h.append(g,v),c.append(l,m,h),a.append(o,c),e.append(i,a);let b=null,x=null,S=!1,C=null,w=!1,T=null,E=0,D=0,O=0,k=0,A=0;function j(){k=0,A=0,a.classList.remove(`is-dragging`),a.style.setProperty(`--dy`,`0px`)}function M(){S&&n.onClose()}function N(){S&&n.onClose()}function P(){b!==null&&n.onReplayMechanic(b)}function F(e){if(S&&T===null&&(e.button===0||e.pointerType!==`mouse`)){T=e.pointerId,E=e.clientY,D=e.clientY,O=e.timeStamp,k=0,A=0,a.classList.add(`is-dragging`);try{o.setPointerCapture(e.pointerId)}catch{}}}function I(e){if(T===null||e.pointerId!==T)return;let t=e.clientY-E,n=Math.max(1,e.timeStamp-O);A=(e.clientY-D)/n,D=e.clientY,O=e.timeStamp,k=t<0?t*lh:t,a.style.setProperty(`--dy`,`${k.toFixed(1)}px`)}function L(e,t){if(T===null||e.pointerId!==T)return;let r=T;T=null;try{o.hasPointerCapture(r)&&o.releasePointerCapture(r)}catch{}let i=!t&&(k>sh||A>ch);j(),i&&S&&n.onClose()}function R(e){L(e,!1)}function z(e){L(e,!0)}function B(e){if(!S||e.key!==`Tab`)return;let t=[p,g,v],n=t[0],r=t[t.length-1],i=document.activeElement;e.shiftKey&&(i===n||i===a)?(e.preventDefault(),r.focus()):!e.shiftKey&&i===r&&(e.preventDefault(),n.focus())}return i.addEventListener(`click`,M),p.addEventListener(`click`,N),g.addEventListener(`click`,P),o.addEventListener(`pointerdown`,F),o.addEventListener(`pointermove`,I),o.addEventListener(`pointerup`,R),o.addEventListener(`pointercancel`,z),a.addEventListener(`keydown`,B),{sync:function(e,t){if(w||e===b&&t===x)return;let n=rh(t),s=e!==null&&r.has(e),c=t!==x,l=e!==b;if(c&&(p.setAttribute(`aria-label`,n.portal.close),_.textContent=n.portal.replayMechanic,a.setAttribute(`aria-label`,n.aria.portalRegion),o.setAttribute(`title`,n.portal.dragToClose)),s&&e!==null&&(l||c)){let i=r.get(e);if(i){let e=i.copy[t];d.textContent=e.title,f.textContent=i.route,m.textContent=e.summary,_.textContent=e.mechanicLabel||n.portal.replayMechanic,g.setAttribute(`title`,e.mechanicLabel),g.setAttribute(`aria-label`,`${n.portal.replayMechanic}${t===`zh`?`：`:`: `}${e.mechanicLabel}`),v.setAttribute(`href`,i.route),y.textContent=e.cta.replace(/\s*[↗→]\s*$/u,``).trim()}}if(s!==S){if(S=s,s){let e=document.activeElement;C=e instanceof HTMLElement&&!a.contains(e)?e:null,j(),i.classList.add(`is-open`),a.classList.add(`is-open`),a.setAttribute(`aria-hidden`,`false`),queueMicrotask(()=>{!w&&S&&a.focus({preventScroll:!0})})}else{T=null,j(),i.classList.remove(`is-open`),a.classList.remove(`is-open`),a.setAttribute(`aria-hidden`,`true`);let e=C;C=null,e&&e.isConnected&&e.focus({preventScroll:!0})}}b=e,x=t},dispose:function(){w||(w=!0,i.removeEventListener(`click`,M),p.removeEventListener(`click`,N),g.removeEventListener(`click`,P),o.removeEventListener(`pointerdown`,F),o.removeEventListener(`pointermove`,I),o.removeEventListener(`pointerup`,R),o.removeEventListener(`pointercancel`,z),a.removeEventListener(`keydown`,B),i.remove(),a.remove())}}}var eg=`http://www.w3.org/2000/svg`,tg=[0,1,2,3];function ng(e,t=``){let n=document.createElementNS(eg,`svg`);n.setAttribute(`class`,t?`hud-icon ${t}`:`hud-icon`),n.setAttribute(`viewBox`,`0 0 16 16`),n.setAttribute(`aria-hidden`,`true`);for(let t=0;t<e.length;t+=1){let r=document.createElementNS(eg,`path`);r.setAttribute(`d`,e[t]),n.appendChild(r)}return n}function rg(e){return Number.isFinite(e)?e<0?0:e>.99?.99:e:.86}function ig(e,t,n){e.replaceChildren();let r=document.createElement(`header`);r.className=`hud-topbar`;let i=document.createElement(`div`);i.className=`hud-brand-pill`;let a=document.createElement(`button`);a.type=`button`,a.className=`hud-brand-btn`,a.append(ng([`M2 12.5H14`,`M3.5 11L6 8.5H10.5L12.5 11`,`M6.5 8.5V4H8.5V8.5`,`M8.5 6.5H12`]));let o=document.createElement(`span`);o.className=`hud-brand-name`,o.textContent=`ChillPark`;let s=document.createElement(`span`);s.className=`hud-brand-sub`,a.append(o,s);let c=document.createElement(`span`);c.className=`hud-divider`,c.setAttribute(`aria-hidden`,`true`);let l=document.createElement(`div`);l.className=`hud-weather-badge`,l.setAttribute(`data-live`,`false`);let u=document.createElement(`span`);u.className=`hud-weather-dot`,u.setAttribute(`aria-hidden`,`true`);let d=document.createElement(`span`);d.className=`hud-weather-text tnum`,l.append(u,d),i.append(a,c,l);let f=document.createElement(`div`);f.className=`hud-utility-pill`;let p=document.createElement(`button`);p.type=`button`,p.className=`hud-util-btn`,p.setAttribute(`data-quality-toggle`,``),p.setAttribute(`aria-pressed`,`false`),p.appendChild(ng([`M8 2.2L13.2 5.2L8 8.2L2.8 5.2Z`,`M2.8 8.2L8 11.2L13.2 8.2`,`M2.8 11L8 14L13.2 11`],`hud-quality-icon`));let m=document.createElement(`span`);p.appendChild(m);let h=document.createElement(`button`);h.type=`button`,h.className=`hud-util-btn`,h.setAttribute(`data-audio-toggle`,``),h.setAttribute(`aria-pressed`,`false`),h.setAttribute(`data-audio-state`,`idle`),h.append(ng([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 5.6A3.2 3.2 0 0 1 11.2 10.4`,`M12.9 3.8A5.6 5.6 0 0 1 12.9 12.2`],`hud-audio-icon-on`),ng([`M3 6.2H5.6L9 3.5V12.5L5.6 9.8H3Z`,`M11.2 6.2L14 9`,`M14 6.2L11.2 9`],`hud-audio-icon-off`));let g=document.createElement(`span`);h.appendChild(g);let _=document.createElement(`button`);_.type=`button`,_.className=`hud-util-btn`,_.setAttribute(`data-lang-toggle`,``);let v=document.createElement(`span`);v.className=`hud-lang-seg`;let y=document.createElement(`span`);y.className=`hud-lang-code`,y.textContent=`繁`;let b=document.createElement(`span`);b.className=`hud-lang-sep`,b.textContent=`/`,b.setAttribute(`aria-hidden`,`true`);let x=document.createElement(`span`);x.className=`hud-lang-code`,x.textContent=`EN`,v.append(y,b,x),_.appendChild(v),f.append(p,h,_),r.append(i,f);let S=document.createElement(`div`);S.className=`hud-dock`;let C=document.createElement(`section`);C.className=`hud-atmosphere`;let w=document.createElement(`div`);w.className=`hud-seasons`,w.setAttribute(`role`,`group`);let T=[];for(let e=0;e<tg.length;e+=1){let t=tg[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-season-btn`,n.setAttribute(`data-season`,String(t)),n.setAttribute(`aria-pressed`,`false`),w.appendChild(n),T.push(n)}let E=document.createElement(`span`);E.className=`hud-divider`,E.setAttribute(`aria-hidden`,`true`);let D=document.createElement(`div`);D.className=`hud-time-group`;let O=document.createElement(`span`);O.className=`hud-time-readout`;let k=document.createElement(`span`),A=document.createElement(`span`);A.className=`hud-time-clock tnum`,O.append(k,A);let j=document.createElement(`input`);j.type=`range`,j.className=`hud-time-slider`,j.min=`0`,j.max=`0.99`,j.step=`0.01`,j.value=`0.86`,j.setAttribute(`data-time-slider`,``);let M=document.createElement(`div`);M.className=`hud-time-presets`;let N=[];for(let e=0;e<th.length;e+=1){let t=th[e],n=document.createElement(`button`);n.type=`button`,n.className=`hud-preset-btn`,n.setAttribute(`data-time-preset`,t.phase.toFixed(2)),M.appendChild(n),N.push(n)}D.append(O,j,M);let P=document.createElement(`span`);P.className=`hud-divider`,P.setAttribute(`aria-hidden`,`true`);let F=document.createElement(`button`);F.type=`button`,F.className=`hud-weather-toggle`,F.setAttribute(`data-weather-toggle`,``),F.setAttribute(`aria-pressed`,`false`),F.appendChild(ng([`M4.5 11.5H11.8A2.4 2.4 0 0 0 12 6.7A3.6 3.6 0 0 0 5.1 5.6A2.9 2.9 0 0 0 4.5 11.5Z`]));let I=document.createElement(`span`);I.className=`hud-weather-toggle-label`,F.appendChild(I),C.append(w,E,D,P,F);let L=document.createElement(`button`);L.type=`button`,L.className=`hud-atmo-trigger`,L.setAttribute(`data-atmo-popover-toggle`,``),L.setAttribute(`aria-expanded`,`false`),L.appendChild(ng([`M8 2.5V4M8 12V13.5M2.5 8H4M12 8H13.5`,`M4.1 4.1L5.2 5.2M10.8 10.8L11.9 11.9M11.9 4.1L10.8 5.2M5.2 10.8L4.1 11.9`,`M8 5.5A2.5 2.5 0 1 0 8 10.5A2.5 2.5 0 1 0 8 5.5Z`]));let R=document.createElement(`nav`);R.className=`hud-rail`;let z=[],B=[],V=1+t.landmarks.length;for(let e=0;e<V;e+=1){let t=document.createElement(`button`);t.type=`button`,t.className=`hud-station-btn`,t.setAttribute(`data-station`,String(e));let n=document.createElement(`span`);n.className=`hud-station-code tnum`,n.textContent=ah(e);let r=document.createElement(`span`);r.className=`hud-station-label`,t.append(n,r),R.appendChild(t),z.push(t),B.push(r)}S.append(C,R,L);let H=document.createElement(`div`);H.className=`sr-only`,H.setAttribute(`role`,`status`),H.setAttribute(`aria-live`,`polite`),H.setAttribute(`aria-atomic`,`true`),e.append(r,S,H);let U=dh(e,t,{onClose:n.onCloseFocus,onReplayMechanic:n.onReplayMechanic}),W=document.getElementById(`lcp-preloader`),G=document.getElementById(`lcp-progress-fill`),K=W?.querySelector(`.lcp-track`)??null,q=document.getElementById(`meta-theme-color`),J=null,Y=-1,ee=!1,X=null,te=!1,ne=!1;function re(e){te!==e&&(te=e,C.classList.toggle(`is-popover-open`,e),L.setAttribute(`aria-expanded`,e?`true`:`false`))}let ie=()=>n.onSelectStation(0),ae=()=>n.onToggleQuality(),Z=()=>n.onToggleAudio(),oe=()=>n.onToggleLang(),se=()=>n.onToggleWeatherSync(),ce=()=>re(!te),le=()=>{let e=Number.parseFloat(j.value);Number.isFinite(e)&&n.onTimePhaseChange(rg(e))},ue=e=>{let t=e.target?.closest(`[data-station]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-station`)??``,10);Number.isFinite(r)&&r>=0&&r<V&&n.onSelectStation(r)},de=e=>{let t=e.target?.closest(`[data-season]`);if(!t)return;let r=Number.parseInt(t.getAttribute(`data-season`)??``,10);(r===0||r===1||r===2||r===3)&&n.onSeasonSelect(r)},et=e=>{let t=e.target?.closest(`[data-time-preset]`);if(!t)return;let r=Number.parseFloat(t.getAttribute(`data-time-preset`)??``);Number.isFinite(r)&&n.onTimePhaseChange(rg(r))};a.addEventListener(`click`,ie),p.addEventListener(`click`,ae),h.addEventListener(`click`,Z),_.addEventListener(`click`,oe),F.addEventListener(`click`,se),L.addEventListener(`click`,ce),j.addEventListener(`input`,le),R.addEventListener(`click`,ue),w.addEventListener(`click`,de),M.addEventListener(`click`,et);function tt(e){if(ne||ee)return;let t=Math.max(0,Math.min(100,Math.round(e)));t!==Y&&(Y=t,G&&G.style.setProperty(`--p`,(t/100).toFixed(2)),K&&K.setAttribute(`aria-valuenow`,String(t)))}function nt(e,n){if(e<=0)return t.overview.copy[n].title;let r=t.landmarks[e-1];return r?r.copy[n].title:t.overview.copy[n].title}return{railElement:R,sync:function(e){if(ne)return;let n=rg(e.timePhase),i=Math.round(n*100),o=`${e.weather.source}|${e.weather.tempC??``}|${e.weather.weatherCode}|${e.weather.labelZh}|${e.weather.labelEn}`,c=function(e){let t=(e%1+1)%1;return t>=.32&&t<=.68?`#8fa8be`:t>=.18&&t<.32||t>.68&&t<=.84?`#1b2636`:`#0c1118`}(n);if(J!==null&&J.station===e.station&&J.mode===e.mode&&J.focusedLandmark===e.focusedLandmark&&J.lang===e.lang&&J.targetSeason===e.targetSeason&&J.timeBucket===i&&J.weatherSyncEnabled===e.weatherSyncEnabled&&J.weatherKey===o&&J.audioState===e.audioState&&J.quality===e.quality&&J.themeColor===c&&J.reducedMotion===e.reducedMotion)return;let u=rh(e.lang),f=J===null||J.lang!==e.lang,v=J===null||J.station!==e.station,b=J===null||J.targetSeason!==e.targetSeason,S=J===null||J.timeBucket!==i,w=J===null||J.weatherSyncEnabled!==e.weatherSyncEnabled,E=J===null||J.weatherKey!==o,D=J===null||J.quality!==e.quality,O=J===null||J.audioState!==e.audioState,M=J===null||J.mode!==e.mode,P=J===null||J.focusedLandmark!==e.focusedLandmark,V=J===null||J.themeColor!==c;if(f){let n=e.lang===`zh`?`zh-Hant`:`en`;document.documentElement.lang!==n&&(document.documentElement.lang=n),r.setAttribute(`aria-label`,u.aria.topBar),a.setAttribute(`aria-label`,u.aria.brandHome),s.textContent=u.brandSub,R.setAttribute(`aria-label`,u.aria.chapterRail),C.setAttribute(`aria-label`,u.aria.atmosphereBar),L.setAttribute(`aria-label`,u.aria.atmosphereToggle),j.setAttribute(`aria-label`,u.aria.timeSlider),p.setAttribute(`aria-label`,u.aria.qualityToggle),h.setAttribute(`aria-label`,u.aria.audioToggle),_.setAttribute(`aria-label`,u.aria.langToggle),F.setAttribute(`aria-label`,u.aria.weatherToggle),I.textContent=u.weatherSync,y.classList.toggle(`is-current`,e.lang===`zh`),x.classList.toggle(`is-current`,e.lang===`en`),B[0].textContent=t.overview.copy[e.lang].shortLabel;for(let n=0;n<t.landmarks.length;n+=1)B[n+1].textContent=t.landmarks[n].copy[e.lang].shortLabel;for(let e=0;e<tg.length;e+=1){let t=tg[e];T[e].textContent=u.seasons[t],T[e].setAttribute(`aria-label`,u.seasonFull[t])}for(let e=0;e<th.length;e+=1)N[e].textContent=u.timeStops[th[e].key]}if(v){J!==null&&z[J.station]&&(z[J.station].classList.remove(`is-active`),z[J.station].removeAttribute(`aria-current`));let t=z[e.station];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-current`,`true`),J!==null&&e.isMobileViewport&&t.scrollIntoView({behavior:e.reducedMotion?`auto`:`smooth`,inline:`center`,block:`nearest`}))}if(b){J!==null&&T[J.targetSeason]&&(T[J.targetSeason].classList.remove(`is-active`),T[J.targetSeason].setAttribute(`aria-pressed`,`false`));let t=T[e.targetSeason];t&&(t.classList.add(`is-active`),t.setAttribute(`aria-pressed`,`true`))}if(S||f){let e=ih(n);k.textContent=u.timeStops[e],A.textContent=function(e){let t=(e%1+1)%1,n=Math.round(t*1440)%1440,r=Math.floor(n/60),i=n%60;return`${r<10?`0${r}`:String(r)}:${i<10?`0${i}`:String(i)}`}(n);let t=(i/100).toFixed(2);j.value!==t&&(j.value=t);for(let e=0;e<th.length;e+=1){let t=th[e],r=t.key===`night`?n>=.8||n<.14:Math.abs(t.phase-n)<.05;N[e].classList.toggle(`is-active`,r)}}if(w){let t=e.weatherSyncEnabled;F.classList.toggle(`is-active`,t),F.setAttribute(`aria-pressed`,t?`true`:`false`),l.setAttribute(`data-live`,t?`true`:`false`)}if((E||f)&&(d.textContent=function(e,t){let n=t===`zh`?e.labelZh:e.labelEn,r=nh[t].weatherFallback,i=n||r;return e.tempC!==null&&Number.isFinite(e.tempC)?`${Math.round(e.tempC)}° ${i}`:i}(e.weather,e.lang)),(D||f)&&(m.textContent=u.quality[e.quality],p.setAttribute(`aria-pressed`,e.quality===`ultra`?`true`:`false`)),(O||f)&&(g.textContent=u.audio[e.audioState],h.setAttribute(`data-audio-state`,e.audioState),h.setAttribute(`aria-pressed`,e.audioState===`on`?`true`:`false`)),M||P||f){let t=e.mode===`focus`?e.focusedLandmark:null;t!==null&&te&&re(!1),U.sync(t,e.lang)}V&&q&&q.getAttribute(`content`)!==c&&q.setAttribute(`content`,c),J!==null&&(v||P)&&(H.textContent=u.aria.announceStation(e.station,nt(e.station,e.lang))),J={station:e.station,mode:e.mode,focusedLandmark:e.focusedLandmark,lang:e.lang,targetSeason:e.targetSeason,timeBucket:i,weatherSyncEnabled:e.weatherSyncEnabled,weatherKey:o,audioState:e.audioState,quality:e.quality,themeColor:c,reducedMotion:e.reducedMotion}},hidePreloader:function(){if(ne||ee||(tt(100),ee=!0,!W))return;W.classList.add(`is-hidden`);let e=J?.reducedMotion===!0||typeof window<`u`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,t=()=>{X=null,W.style.display=`none`,W.setAttribute(`aria-hidden`,`true`)};e?t():X=setTimeout(t,280)},setPreloaderProgress:tt,dispose:function(){ne||(ne=!0,X!==null&&(clearTimeout(X),X=null),a.removeEventListener(`click`,ie),p.removeEventListener(`click`,ae),h.removeEventListener(`click`,Z),_.removeEventListener(`click`,oe),F.removeEventListener(`click`,se),L.removeEventListener(`click`,ce),j.removeEventListener(`input`,le),R.removeEventListener(`click`,ue),w.removeEventListener(`click`,de),M.removeEventListener(`click`,et),U.dispose(),e.replaceChildren())}}}var $=U,ag=2,og=1.5,sg=5200,cg={source:`fallback`,tempC:null,weatherCode:0,windKmh:9,rainWeight:0,mistWeight:.08,windNorm:.25,isDay:!0,labelZh:`晴朗`,labelEn:`Clear`,updatedAt:0};function lg(e){if(e<=0)return null;let t=$.landmarks.find(t=>t.stationIndex===e);return t?t.id:$.landmarks[e-1]?.id??null}(function(){let e=document.getElementById(`island-canvas`),t=document.getElementById(`hud-root`),n=document.getElementById(`app-shell`)??e?.parentElement??document.body;if(!e||!t)return;let r=ei(),i=null,a=nl(e=>{i?.setWeather(e)}),o=eh(r,a.getFallbackSnapshot());i=o;let s=ne(e=>{o.setAudioState(e)}),c=ti(e,o.getState().quality),l=c.getQualityTier();l!==o.getState().quality&&o.setQuality(l);let u=nd($),d=oa(c.scene,l),f=ip(u);c.scene.add(f);let p=ec(l===`ultra`?ag:og,e=>{c.setDpr(e)}),m=null,h=null,g=null,_=!1,v=0,y=!1,x=-1,S=null,C=-1,w=-1,T=-1,E=-1;function D(e,t=!1){let n=e.quality===`eco`,{rain:r,mist:i,wind:a}=e.weatherSyncEnabled?{rain:e.weather.rainWeight,mist:e.weather.mistWeight,wind:e.weather.windNorm}:{rain:0,mist:.08,wind:.25};(t||Math.abs(e.timePhase-x)>1e-5||e.quality!==S||Math.abs(i-E)>1e-4)&&(rd(u,e.timePhase,n),d.update(e.timePhase,i,e.quality,c.markShadowDirty),x=e.timePhase,S=e.quality,E=i),(t||Math.abs(e.season-C)>1e-5||Math.abs(r-w)>1e-4||Math.abs(a-T)>1e-4)&&(id(u,e.season,r,a),C=e.season,w=r,T=a)}function O(e){e.weatherSyncEnabled?s.sync(e):s.sync({...e,weather:cg})}function k(e){c.markActive(),v=performance.now()+sg,o.triggerMechanic(e),g?.trigger(e),s.playSfx(`mechanic`)}async function A(e){c.markActive(),o.setQuality(e);let t=await c.setQualityTier(e);t!==o.getState().quality&&o.setQuality(t);let n=t===`eco`;if(h?.setTier(n),m)for(let e=0;e<m.foliageMeshes.length;e+=1){let t=m.foliageMeshes[e],r=Array.isArray(t.material)?t.material:[t.material];for(let e=0;e<r.length;e+=1){let t=r[e];t instanceof b&&(t.alphaToCoverage=!n)}}return p.setDprCap(n?og:ag),D(o.getState(),!0),t}let j=ut(c.camera,e,$,()=>{c.markActive();let e=o.getState().mode;(e===`flying`||e===`rail_scrub`)&&o.setMode(`overview`)},(e,t)=>{if(t===`focus`&&e>0){o.setStation(e,!0);let t=lg(e);t&&k(t)}else o.setMode(`overview`)});j.controls.addEventListener(`start`,()=>{_=!0,c.markActive()}),j.controls.addEventListener(`end`,()=>{_=!1});function M(e,t=!1){let n=Math.max(0,Math.min($.landmarks.length,Math.round(e)));c.markActive(),n===0?(o.setStation(0,!1),j.flyToStation(0,`overview`,t),j.isFlying()&&o.setMode(`flying`)):(o.setStation(n,!1),j.flyToStation(n,`focus`,t),j.isFlying()&&(o.setMode(`flying`),s.playSfx(`fly`)))}function N(e=!1){let t=o.getState();(t.focusedLandmark!==null||t.station!==0||t.mode!==`overview`)&&(c.markActive(),s.playSfx(`dismiss`),o.focusLandmark(null),j.returnFromFocus(e),j.isFlying()&&o.setMode(`flying`))}let P=ig(t,$,{onSelectStation(e){s.playSfx(e===0?`dismiss`:`rail`),M(e,!1)},onCloseFocus(){N(!1)},onReplayMechanic(e){k(e)},onTimePhaseChange(e){c.markActive(),o.setTimePhase(e)},onSeasonSelect(e){c.markActive(),s.playSfx(`tap`),o.setSeasonTarget(e)},onToggleWeatherSync(){c.markActive(),s.playSfx(`tap`),o.setWeatherSyncEnabled(!o.getState().weatherSyncEnabled)},onToggleQuality(){s.playSfx(`tap`),A(o.getState().quality===`ultra`?`eco`:`ultra`)},onToggleLang(){c.markActive(),s.playSfx(`tap`),o.setLang(o.getState().lang===`zh`?`en`:`zh`)},onToggleAudio(){c.markActive(),s.toggle()}});rr(P.railElement,()=>o.getState().station,e=>{s.playSfx(e===0?`dismiss`:`rail`),M(e,!1)},()=>N(!1),()=>{c.markActive(),s.toggle()});let F=an(e,c.camera,c.scene,$,()=>_,e=>{c.markActive(),s.playSfx(`tap`);let t=o.getState();if(t.mode===`focus`&&t.focusedLandmark===e){k(e);return}let n=function(e){let t=$.landmarks.find(t=>t.id===e);return t?t.stationIndex:0}(e);n>0&&M(n,!1)});o.subscribe(e=>{P.sync(e),O(e),D(e)});let I=o.getState();P.sync(I),O(I),D(I,!0);let L=0,R=0,z=null;function B(e,t){let n=Math.max(1,Math.round(e)),r=Math.max(1,Math.round(t));L=n,R=r;let i=n<768;o.setMobileViewport(i),c.resize(n,r);let a=o.getState();j.handleResize(n,r,i,a.mode===`focus`&&a.focusedLandmark!==null)}B(n.clientWidth||window.innerWidth,n.clientHeight||window.innerHeight),typeof ResizeObserver<`u`&&new ResizeObserver(e=>{let t=e[e.length-1]?.contentRect;if(!t)return;let n=Math.round(t.width),r=Math.round(t.height);Math.abs(n-L)<=2&&Math.abs(r-R)<=2||(z!==null&&clearTimeout(z),z=setTimeout(()=>{z=null,B(n,r)},120))}).observe(n);let V=typeof window.matchMedia==`function`?window.matchMedia(`(hover: hover) and (pointer: fine)`):null,H=()=>c.markActive();window.addEventListener(`pointerdown`,H,{passive:!0}),window.addEventListener(`wheel`,H,{passive:!0}),window.addEventListener(`touchstart`,H,{passive:!0}),window.addEventListener(`keydown`,H,{passive:!0}),e.addEventListener(`pointermove`,e=>{if(c.markActive(),e.pointerType!==`mouse`||V&&!V.matches)return;let t=L||window.innerWidth||1,n=R||window.innerHeight||1;j.setPointerParallax(e.clientX/t*2-1,-(e.clientY/n)*2+1)},{passive:!0}),e.addEventListener(`pointerleave`,()=>{j.setPointerParallax(0,0)}),window.__CHILLPARK_DEBUG__={getTelemetry:()=>({...c.getTelemetry(),emaMs:Math.round(p.getEmaMs()*100)/100}),getState:()=>o.getState(),selectStation:(e,t=!1)=>M(e,t),closeFocus:(e=!1)=>N(e),setTimePhase:e=>{c.markActive(),o.setTimePhase(e),D(o.getState(),!0),c.markShadowDirty()},setSeason:(e,t=!1)=>{if(c.markActive(),o.setSeasonTarget(e),t){for(let t=0;t<60&&o.getState().season!==e;t+=1)o.stepSeasonContinuous(.1);D(o.getState(),!0)}},setQuality:e=>A(e),setLang:e=>{c.markActive(),o.setLang(e)},triggerMechanic:e=>k(e)},async function(){let e=o.getState().quality,{world:t,lightmapTex:n,waterNormalTex:r}=await ul($,e,e=>P.setPreloaderProgress(8+e*80));m=t,c.scene.add(t.root);let i=e===`eco`;tp(t,n,u,i),d.setEmissiveMaterials(t.emissiveMaterials);let s=up($,u,r);c.scene.add(s),h=es($,u,i),c.scene.add(h.group),g=ui($,t);let l=o.getState();l.station>0&&j.flyToStation(l.station,`focus`,!0),D(o.getState(),!0),h.update(.016,0,o.getState().focusedLandmark),g.update(.016,0,o.getState().timePhase),P.setPreloaderProgress(94),await c.prewarm(c.scene,c.camera),c.renderOnce(0),P.hidePreloader(),o.setReady(!0),a.start(),c.start(e=>{o.stepSeasonContinuous(e.dt);let t=o.getState();t.reducedMotion||(u.uTime.value=e.elapsed);let n=Math.abs(t.season-t.targetSeason)>.001,r=j.isFlying()||n||performance.now()<v;r!==y&&(y=r,c.setBusy(r)),j.update(e.dt,e.elapsed,e.isIdle),F.updateHover(),D(t),h?.update(t.reducedMotion?0:e.dt,e.elapsed,t.focusedLandmark),g?.update(t.reducedMotion?0:e.dt,t.reducedMotion?0:e.elapsed,t.timePhase),p.sample(e.frameMs,e.isIdle)})}().catch(()=>{P.hidePreloader(),o.setReady(!0)})})();