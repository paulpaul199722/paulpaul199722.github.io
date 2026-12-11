import{At as e,C as t,Et as n,Fn as r,Gn as i,Mt as a,St as o,U as s,Ut as c,W as l,Wn as u,ar as d,bt as f,c as p,l as m,m as h,mt as g,nt as _,o as v,or as y,p as b,rt as x,ut as ee,yt as S,zn as C}from"./vendor-three-core-DqZCyGsq.js";import{i as te,r as ne}from"./vendor-three-DzZHyG81.js";var re=[`Prop_Torii_Gate`,`Prop_Vending_Machine`,`Prop_Jizo_Shrine`,`Prop_Tea_Pavilion`,`Prop_Shishi_Odoshi`,`Prop_Inari_Shrine`,`Prop_Ema_Board`,`Prop_Onsen_Pool`],ie=11.8,ae=-.22,oe=4.9,se=2.1,ce=2.4,w=[-12.6,.25,-10.8],T=44,le=28,ue=9,E=7.45,de=196,D=[{pos:[-6.4,1.45,12.8],groundY:0,haloRadius:.92,poolRadius:1.9,weight:.36,colorMix:.05,group:0},{pos:[-2,1.45,12.8],groundY:0,haloRadius:.92,poolRadius:1.9,weight:.36,colorMix:.05,group:0},{pos:[-1.2,1.05,9.4],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[6.4,1.05,8.8],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[9.2,1.05,.6],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[11,1.65,-8.8],groundY:.6,haloRadius:.8,poolRadius:1.65,weight:.33,colorMix:.05,group:0},{pos:[13.4,1.65,-8.8],groundY:.6,haloRadius:.8,poolRadius:1.65,weight:.33,colorMix:.05,group:0},{pos:[-9.8,1.05,2],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[-10.4,1.05,-7.8],groundY:0,haloRadius:.78,poolRadius:1.6,weight:.32,colorMix:0,group:0},{pos:[-14.6,1.05,-9.8],groundY:0,haloRadius:.84,poolRadius:1.75,weight:.34,colorMix:.12,group:0},{pos:[3.4,1.15,10.6],groundY:0,haloRadius:1.15,poolRadius:2.15,weight:.27,colorMix:.85,group:1},{pos:[13.4,2.35,5.2],groundY:.32,haloRadius:1.08,poolRadius:2.1,weight:.38,colorMix:.32,group:0},{pos:[10.8,2.1,-11.6],groundY:.6,haloRadius:.9,poolRadius:1.85,weight:.36,colorMix:.25,group:0},{pos:[13.6,2.1,-11.6],groundY:.6,haloRadius:.9,poolRadius:1.85,weight:.36,colorMix:.25,group:0},{pos:[-11,1.1,10.8],groundY:0,haloRadius:.8,poolRadius:1.6,weight:.32,colorMix:.1,group:0},{pos:[-12.6,.52,-10.8],groundY:.22,haloRadius:1.85,poolRadius:0,weight:.24,colorMix:.42,group:2}];function fe(e){return e<0?0:e>1?1:e}function pe(e){return Number.isFinite(e)?(e%4+4)%4:2}function me(e,t,n){let r=fe((n-e)/(t-e));return r*r*(3-2*r)}function he(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function ge(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function O(e){return Array.isArray(e)?e:[e]}function _e(e,t){return O(e.material).some(e=>t(e.name||``))}function ve(e){let t=e.name||``,n=e.parent?.name||``;return t.includes(`Glass`)||n.includes(`Glass`)?!0:_e(e,e=>e===`Mat_JP_Glass_Vending`||e.startsWith(`Mat_JP_Glass`)||e.startsWith(`Mat_Glass_`))}function ye(e){let t=e.name||``,n=e.parent?.name||``;return t===`Japan_Koi_Pond_Water`||n===`Japan_Koi_Pond_Water`||t===`Japan_Onsen_Water`||n===`Japan_Onsen_Water`}function be(e,t,n,r){if(r||!(e instanceof S))return e;let i=e.name||``;if(i.includes(`Glass`)||i.includes(`Water`))return e;let a=t.get(e.uuid);if(a)return a;let o=new f({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(o.userData,e.userData),t.set(e.uuid,o),n.add(e),o}function xe(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof g?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function k(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof g)return r;let i=null;return r.traverse(e=>{!i&&e instanceof g&&(i=e)}),i}function Se(e,t){let n=e.name||``,r=`${e.parent?.name||``} ${n} ${t}`;return r.includes(`Crane`)||r.includes(`crane`)?`crane`:r.includes(`Vending`)||r.includes(`vending`)?`vending`:r.includes(`Onsen`)||r.includes(`onsen`)?`onsen`:r.includes(`Lantern`)||r.includes(`Chochin`)||r.includes(`Emissive_JP`)||t.startsWith(`Mat_JP_Emissive`)?`lantern`:null}function Ce(e,t,n){let r=t.toLowerCase();if(r.includes(`bark`)||r.includes(`cedar`)||r.includes(`timber`)||r.includes(`wood`)||r.includes(`trunk`)||r.includes(`stalk`)||r.includes(`culm`)||r.includes(`pole`)||r.includes(`dry`)||r.includes(`fence`)||r.includes(`stone`)||r.includes(`granite`)||r.includes(`kawara`)||r.includes(`roof`)||r.includes(`moss`)||r.includes(`basalt`)||r.includes(`gold`)||r.includes(`vermilion`)||r.includes(`lacquer`)||r.includes(`cloth`)||r.includes(`tatami`)||r.includes(`hinoki`)||r.includes(`soil`)||r.includes(`atlas`)||r.includes(`sanctuary_art`)||!(n||r.includes(`foliage`)||r.includes(`leaf`)||r.includes(`blossom`)))return null;if(r.includes(`sakura`)||r.includes(`blossom`))return`sakura`;if(r.includes(`maple`)||r.includes(`momiji`))return`maple`;if(r.includes(`bamboo`)||r.includes(`take`))return`bamboo`;if(r.includes(`pine`)||r.includes(`matsu`))return`pine`;let i=e.name||``,a=`${e.parent?.name||``} ${i}`.toLowerCase();if(a.includes(`trunk`)||a.includes(`bark`)||a.includes(`stalk`))return null;if(r.includes(`foliage`)||r.includes(`leaf`)||r===``){if(a.includes(`sakura`)||a.includes(`blossom`))return`sakura`;if(a.includes(`maple`)||a.includes(`momiji`))return`maple`;if(a.includes(`bamboo`)||a.includes(`take`))return`bamboo`;if(a.includes(`pine`)||a.includes(`matsu`))return`pine`}return null}function we(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof u&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var Te=new h().setRGB(.28,.44,.78),Ee=[new h().setRGB(.9,.91,.88),new h().setRGB(.84,.9,.94),new h().setRGB(.94,.9,.82),new h().setRGB(.88,.93,.98)],De=[.8,.84,.78,.86],Oe=.18,ke=new h().setRGB(.55,.72,1),Ae=new h().setRGB(.92,.94,.98),je=new h(`#27354d`),Me=new h(`#9ab2c8`),Ne=new h,Pe=new h,Fe=new h,Ie=new y(0,0,0,0);function A(e,t,n){return e.includes(t)?e.replace(t,n):e}function Le(){let e=new t(new Uint8Array([255,196,0,255]),1,1,c);return e.name=`Japan_Fallback_Lightmap_1x1`,e.channel=1,e.colorSpace=``,e.flipY=!1,e.minFilter=o,e.magFilter=o,e.generateMipmaps=!1,e.wrapS=b,e.wrapT=b,e.needsUpdate=!0,e}function Re(e,t,n){if(n)return Ie.clone();let r=`${e} ${t}`.toLowerCase(),i=r.includes(`sanctuary_art`)||r.includes(`noren`)||r.includes(`nobori`);return r.includes(`kawara`)||r.includes(`roof`)?new y(.48,0,1,.65):r.includes(`granite`)||r.includes(`basalt`)||r.includes(`stone_mossy`)?new y(.84,0,1,1):r.includes(`vermilion`)||r.includes(`lacquer`)&&!r.includes(`semi`)?new y(.72,0,1,.95):r.includes(`cedar`)||r.includes(`hinoki`)||r.includes(`timber`)?new y(.34,0,1,.85):r.includes(`bamboo`)?new y(.32,0,1,.82):r.includes(`moss`)?new y(.2,0,1,.52):i?new y(.16,1,1,.62):r.includes(`detail_atlas`)?new y(.22,0,1,.68):r.includes(`lacquer_semi`)?new y(.62,0,1,.88):r.includes(`stone_matte`)?new y(.45,0,1,.78):new y(.3,0,1,.75)}function ze(e,t,n,r,i){if(e.userData.__japanLookdevPatched)return;e.userData.__japanLookdevPatched=!0,e.lightMap=t,e.lightMapIntensity=0,e.map?(e.vertexColors=!1,e.side=0,e.toneMapped=!0,i||(e.emissiveMap=e.map,e.emissive.setHex(0),e.emissiveIntensity=0,e.name===`Mat_JP_Moss_Ground`&&e.color.setHex(0xbfd4b4))):e.side=0;let a={value:r};e.customProgramCacheKey=()=>`japan-master-lookdev-v1`;let o=e.onBeforeCompile;e.onBeforeCompile=(e,t)=>{o&&o(e,t),e.uniforms.uMotionTime=n.uMotionTime,e.uniforms.uDayFactor=n.uDayFactor,e.uniforms.uWinterWeight=n.uWinterWeight,e.uniforms.uLanternDrive=n.uLanternDrive,e.uniforms.uMatsuriBoost=n.uMatsuriBoost,e.uniforms.uHasLightmap=n.uHasLightmap,e.uniforms.uLanternBounceStrength=n.uLanternBounceStrength,e.uniforms.uSkyBounceColor=n.uSkyBounceColor,e.uniforms.uSkyBounceStrength=n.uSkyBounceStrength,e.uniforms.uRimColor=n.uRimColor,e.uniforms.uRimStrength=n.uRimStrength,e.uniforms.uMistColor=n.uMistColor,e.uniforms.uMistStrength=n.uMistStrength,e.uniforms.uReducedMotion=n.uReducedMotion,e.uniforms.uSurfaceFlags=a,e.vertexShader=A(e.vertexShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
`),e.vertexShader=A(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
if ( uSurfaceFlags.y > 0.5 ) {
  vec3 jpInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
  float jpCalm = mix( 1.0, 0.25, uReducedMotion );
  vec3 jpWorldSway = vec3( 0.0 );

  // 1) Enrich_Tea_Noren (West Tea Pavilion lintel: X~11.70, Z in [4.3..6.1], top pinned Y=2.385)
  if ( abs( jpInitWp.x - 11.70 ) < 0.35 && abs( jpInitWp.z - 5.20 ) < 1.05 && jpInitWp.y > 1.72 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.385 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 2.1 + drop * 1.8 )
               + 0.32 * sin( uMotionTime * 3.4 - jpInitWp.z * 3.2 );
    jpWorldSway = vec3( wave * 0.038 * flex * jpCalm, 0.0, wave * 0.008 * flex * jpCalm );
  }
  // 2) Enrich_Onsen_Noren (SE Onsen arch: [-8.85, -9.75], top pinned Y=1.868, normal ~ (0.829, 0, 0.559))
  else if ( length( jpInitWp.xz - vec2( -8.85, -9.75 ) ) < 1.05 && jpInitWp.y > 1.20 && jpInitWp.y < 1.91 ) {
    float drop = clamp( ( 1.868 - jpInitWp.y ) / 0.56, 0.0, 1.0 );
    float flex = drop * drop;
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + jpInitWp.z * 1.5 + drop * 1.9 )
               + 0.30 * cos( uMotionTime * 3.1 + jpInitWp.x * 2.8 );
    jpWorldSway = vec3( 0.829, 0.0, 0.559 ) * ( wave * 0.036 * flex * jpCalm );
  }
  // 3) Enrich_Shrine_Nobori (Twin Inari banners at X=9.8 & 14.6, Z=-7.2; top Y=2.384 & pole edges pinned!)
  else if ( abs( jpInitWp.z + 7.20 ) < 0.45 && ( abs( jpInitWp.x - 9.48 ) < 0.45 || abs( jpInitWp.x - 14.92 ) < 0.45 ) && jpInitWp.y > 0.78 && jpInitWp.y < 2.42 ) {
    float drop = clamp( ( 2.384 - jpInitWp.y ) / 1.54, 0.0, 1.0 );
    float poleX = jpInitWp.x < 12.2 ? 9.80 : 14.60;
    float poleDist = clamp( ( abs( jpInitWp.x - poleX ) - 0.042 ) / 0.56, 0.0, 1.0 );
    float flex = pow( max( poleDist, 0.0001 ), 1.15 ) * ( 0.25 + 0.75 * drop ) * smoothstep( 0.0, 0.08, drop );
    float wave = sin( uMotionTime * 1.9 + jpInitWp.x * 1.7 + drop * 3.1 )
               + 0.35 * sin( uMotionTime * 3.5 + jpInitWp.y * 2.9 - jpInitWp.x * 1.4 );
    jpWorldSway = vec3( wave * 0.012 * flex * jpCalm, 0.0, wave * 0.048 * flex * jpCalm );
  }

  if ( dot( jpWorldSway, jpWorldSway ) > 1e-10 ) {
    // Quantization-safe world-meter -> local-space conversion (inverse orthogonal column projection)
    mat3 jpSwayM3 = mat3( modelMatrix );
    vec3 jpLocalSway = vec3(
      dot( jpWorldSway, jpSwayM3[0] ) / max( dot( jpSwayM3[0], jpSwayM3[0] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[1] ) / max( dot( jpSwayM3[1], jpSwayM3[1] ), 1e-6 ),
      dot( jpWorldSway, jpSwayM3[2] ) / max( dot( jpSwayM3[2], jpSwayM3[2] ), 1e-6 )
    );
    transformed += jpLocalSway;
  }
}
`),e.vertexShader=A(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 jpWp = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  jpWp = batchingMatrix * jpWp;
#endif
#ifdef USE_INSTANCING
  jpWp = instanceMatrix * jpWp;
#endif
jpWp = modelMatrix * jpWp;
vJpWorldPos = jpWp.xyz;

vec3 jpObjNorm = objectNormal;
#ifdef USE_BATCHING
  jpObjNorm = mat3( batchingMatrix ) * jpObjNorm;
#endif
#ifdef USE_INSTANCING
  jpObjNorm = mat3( instanceMatrix ) * jpObjNorm;
#endif
mat3 jpNormM3 = mat3( modelMatrix );
vec3 jpCol0 = jpNormM3[0];
vec3 jpCol1 = jpNormM3[1];
vec3 jpCol2 = jpNormM3[2];
vec3 jpInvSqNorm = vec3(
  dot( jpCol0, jpCol0 ) > 1e-6 ? jpObjNorm.x / dot( jpCol0, jpCol0 ) : 0.0,
  dot( jpCol1, jpCol1 ) > 1e-6 ? jpObjNorm.y / dot( jpCol1, jpCol1 ) : 0.0,
  dot( jpCol2, jpCol2 ) > 1e-6 ? jpObjNorm.z / dot( jpCol2, jpCol2 ) : 0.0
);
vec3 jpWorldNormRaw = jpNormM3 * jpInvSqNorm;
vJpWorldNormal = length( jpWorldNormRaw ) > 1e-5 ? normalize( jpWorldNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=A(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform float uLanternDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uLanternBounceStrength;
uniform vec3 uSkyBounceColor;
uniform float uSkyBounceStrength;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform vec3 uMistColor;
uniform float uMistStrength;
uniform vec4 uSurfaceFlags;

varying vec3 vJpWorldPos;
varying vec3 vJpWorldNormal;
`),e.fragmentShader=A(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 jpLm = vec3( 1.0, 0.72, 0.0 );
float jpHasValidLm = 0.0;
#ifdef USE_LIGHTMAP
  if ( uHasLightmap > 0.5 && uSurfaceFlags.z > 0.5 && dot( vLightMapUv, vLightMapUv ) > 1e-6 ) {
    jpLm = texture2D( lightMap, vLightMapUv ).rgb;
    jpHasValidLm = 1.0;
  }
#endif

vec3 jpWorldN = length( vJpWorldNormal ) > 1e-5 ? normalize( vJpWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpWorldN = -jpWorldN;
}

float jpSnowMask = 0.0;
if ( uWinterWeight > 0.004 && uSurfaceFlags.w > 0.05 ) {
  float jpUpDot = dot( jpWorldN, vec3( 0.0, 1.0, 0.0 ) );
  float jpSnowVar = sin( vJpWorldPos.x * 2.3 + vJpWorldPos.z * 1.9 ) * 0.07
                  + cos( vJpWorldPos.x * 5.1 - vJpWorldPos.z * 4.3 ) * 0.04;
  // Gate winter snow by Cycles sky openness so sheltered eaves & pavilion tatami stay dry!
  float jpSkyOpen = mix( 1.0, smoothstep( 0.14, 0.62, jpLm.g ), jpHasValidLm );
  // Subtle radiant thaw right beside warm glowing lanterns
  float jpLanternMelt = mix( 1.0, 1.0 - smoothstep( 0.25, 0.85, jpLm.b ) * 0.45, jpHasValidLm );
  jpSnowMask = smoothstep( 0.46, 0.80, jpUpDot + jpSnowVar ) * jpSkyOpen * jpLanternMelt * uWinterWeight;
  vec3 jpSnowLinear = vec3( 0.828, 0.891, 0.956 );
  diffuseColor.rgb = mix( diffuseColor.rgb, jpSnowLinear, jpSnowMask * 0.88 );
}
`),e.fragmentShader=A(e.fragmentShader,`#include <roughnessmap_fragment>`,`
#include <roughnessmap_fragment>
if ( uSurfaceFlags.x > 0.05 ) {
  float jpDampUp = smoothstep( 0.08, 0.82, jpWorldN.y );
  float jpDampMask = uSurfaceFlags.x * jpDampUp * ( 1.0 - jpSnowMask ) * mix( 1.0, 0.45, uDayFactor );
  roughnessFactor = mix( roughnessFactor, max( 0.18, roughnessFactor * 0.62 ), jpDampMask * 0.55 );
}
if ( uWinterWeight > 0.004 ) {
  roughnessFactor = mix( roughnessFactor, 0.86, jpSnowMask );
}
`),e.fragmentShader=A(e.fragmentShader,`#include <metalnessmap_fragment>`,`
#include <metalnessmap_fragment>
if ( uWinterWeight > 0.004 ) {
  metalnessFactor = mix( metalnessFactor, 0.0, jpSnowMask );
}
`),e.fragmentShader=A(e.fragmentShader,`#include <lights_fragment_maps>`,`
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
  if ( jpHasValidLm > 0.5 ) {
    irradiance = irradiance * mix( 0.38, 1.0, smoothstep( 0.04, 0.92, jpLm.g ) )
               + uSkyBounceColor * ( jpLm.g * uSkyBounceStrength );
  }
#endif
`),e.fragmentShader=A(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 jpViewRaw = cameraPosition - vJpWorldPos;
vec3 jpViewDirW = length( jpViewRaw ) > 1e-5 ? normalize( jpViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpNdotV = clamp( dot( jpWorldN, jpViewDirW ), 0.0, 1.0 );
float jpFresnel = pow( max( 1.0 - jpNdotV, 0.0001 ), 3.2 );

float jpAo = 1.0;
if ( jpHasValidLm > 0.5 ) {
  // 1) Channel R: Deep Cycles Contact & Architectural Ambient Occlusion
  jpAo = mix( 0.14, 1.0, smoothstep( 0.04, 0.94, jpLm.r ) );
  reflectedLight.indirectDiffuse *= jpAo;
  reflectedLight.directDiffuse *= mix( 1.0, jpAo, 0.58 );
  #if defined( USE_ENVMAP ) && defined( STANDARD )
    float jpSpecDotNV = saturate( dot( geometryNormal, geometryViewDir ) );
    reflectedLight.indirectSpecular *= computeSpecularOcclusion( jpSpecDotNV, jpAo, material.roughness );
  #else
    reflectedLight.indirectSpecular *= mix( 1.0, jpAo, 0.62 );
  #endif

  // 2) Channel B: Path-Traced 2350K Honey-Amber Lantern & Chochin GI Bounce (pow(lm.b, 1.39) decode)
  float jpBounce = pow( clamp( jpLm.b, 0.0, 1.0 ), 1.39 );
  float jpLanternMod = uLanternDrive * ( 1.0 - 0.68 * uDayFactor ) * ( 1.0 + 0.32 * uMatsuriBoost );
  vec3 jpBounceTint = mix( vec3( 1.0, 0.56, 0.21 ), vec3( 1.0, 0.44, 0.14 ), uMatsuriBoost * 0.45 );
  vec3 jpBounceAlbedo = max( diffuseColor.rgb, vec3( 0.065, 0.056, 0.048 ) );
  reflectedLight.indirectDiffuse += jpBounceAlbedo * jpBounceTint * jpBounce * uLanternBounceStrength * jpLanternMod * mix( 1.0, jpAo, 0.30 );

  // Sumptuous warm golden grazing shimmer on damp granite stepping stones, Kawara tiles & lacquer near lanterns
  if ( uSurfaceFlags.x > 0.05 && jpBounce > 0.008 ) {
    float jpGrazing = pow( max( 1.0 - jpNdotV, 0.0001 ), 2.2 );
    float jpUpCatch = smoothstep( 0.05, 0.75, jpWorldN.y );
    float jpWarmKiss = jpBounce * jpLanternMod * uSurfaceFlags.x
                     * ( 0.16 + 0.84 * jpGrazing )
                     * ( 0.35 + 0.65 * jpUpCatch )
                     * ( 1.0 - jpSnowMask * 0.8 );
    reflectedLight.indirectSpecular += vec3( 1.0, 0.62, 0.24 ) * jpWarmKiss * 0.68;
  }
}

// 3) Cool Moonlit Silver-Blue Grazing Rim Light (Blue-Hour Chiaroscuro!)
if ( uSurfaceFlags.w > 0.05 ) {
  float jpSkyVis = mix( 0.72, smoothstep( 0.06, 0.85, jpLm.g ), jpHasValidLm );
  float jpUpMod = clamp( jpWorldN.y * 0.65 + 0.45, 0.0, 1.0 );
  float jpRimFactor = jpFresnel * jpSkyVis * jpUpMod * uSurfaceFlags.w * uRimStrength;
  float jpSnowRimLift = 1.0 + jpSnowMask * 0.45;
  reflectedLight.indirectSpecular += uRimColor * jpRimFactor * jpSnowRimLift;
}
`),e.fragmentShader=A(e.fragmentShader,`#include <opaque_fragment>`,`
if ( uMistStrength > 0.001 ) {
  float jpCamDist = length( cameraPosition - vJpWorldPos );
  float jpDistFactor = smoothstep( 16.0, 48.0, jpCamDist );
  float jpAltFactor = 1.0 - smoothstep( -0.35, 2.35, vJpWorldPos.y );
  float jpMistWisp = 0.84 + 0.16 * sin( vJpWorldPos.x * 0.26 + vJpWorldPos.z * 0.21 + uMotionTime * 0.18 );
  float jpValleyMist = clamp( jpDistFactor * jpAltFactor * jpMistWisp * uMistStrength, 0.0, 0.24 );
  outgoingLight = mix( outgoingLight, uMistColor, jpValleyMist );
}
#include <opaque_fragment>
`)},e.needsUpdate=!0}function Be(e,t){if(e.userData.__japanFoliagePatched)return;e.userData.__japanFoliagePatched=!0,e.side=2,e.customProgramCacheKey=()=>`japan-foliage-lookdev-v1`;let n=e.onBeforeCompile;e.onBeforeCompile=(e,r)=>{n&&n(e,r),e.uniforms.uMotionTime=t.uMotionTime,e.uniforms.uDayFactor=t.uDayFactor,e.uniforms.uWinterWeight=t.uWinterWeight,e.uniforms.uRimColor=t.uRimColor,e.uniforms.uMistColor=t.uMistColor,e.uniforms.uMistStrength=t.uMistStrength,e.uniforms.uReducedMotion=t.uReducedMotion,e.vertexShader=A(e.vertexShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uReducedMotion;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`),e.vertexShader=A(e.vertexShader,`#include <begin_vertex>`,`
#include <begin_vertex>
vec3 jpFolInitWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
float jpFolCalm = mix( 1.0, 0.22, uReducedMotion );
float jpFolHeightW = smoothstep( 0.65, 4.4, jpFolInitWp.y );
float jpFolPhase = uMotionTime * 1.48 + jpFolInitWp.x * 0.72 + jpFolInitWp.z * 0.64;
float jpFolGust = sin( jpFolPhase ) + 0.36 * sin( jpFolPhase * 2.15 + jpFolInitWp.y * 1.6 );
float jpFolCross = cos( jpFolPhase * 0.88 - jpFolInitWp.z * 0.82 ) * 0.62;
float jpFolAmp = 0.036 * jpFolHeightW * jpFolCalm;
vec3 jpFolWorldOff = vec3(
  jpFolGust * jpFolAmp,
  sin( jpFolPhase * 1.7 + jpFolInitWp.x ) * jpFolAmp * 0.20,
  jpFolCross * jpFolAmp
);
mat3 jpFolM3 = mat3( modelMatrix );
vec3 jpFolLocalOff = vec3(
  dot( jpFolWorldOff, jpFolM3[0] ) / max( dot( jpFolM3[0], jpFolM3[0] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[1] ) / max( dot( jpFolM3[1], jpFolM3[1] ), 1e-6 ),
  dot( jpFolWorldOff, jpFolM3[2] ) / max( dot( jpFolM3[2], jpFolM3[2] ), 1e-6 )
);
transformed += jpFolLocalOff;
`),e.vertexShader=A(e.vertexShader,`#include <worldpos_vertex>`,`
#include <worldpos_vertex>
vec4 jpFolWp = modelMatrix * vec4( transformed, 1.0 );
vJpFolWorldPos = jpFolWp.xyz;
mat3 jpFolNormM3 = mat3( modelMatrix );
vec3 jpFCol0 = jpFolNormM3[0];
vec3 jpFCol1 = jpFolNormM3[1];
vec3 jpFCol2 = jpFolNormM3[2];
vec3 jpFInvSq = vec3(
  dot( jpFCol0, jpFCol0 ) > 1e-6 ? objectNormal.x / dot( jpFCol0, jpFCol0 ) : 0.0,
  dot( jpFCol1, jpFCol1 ) > 1e-6 ? objectNormal.y / dot( jpFCol1, jpFCol1 ) : 0.0,
  dot( jpFCol2, jpFCol2 ) > 1e-6 ? objectNormal.z / dot( jpFCol2, jpFCol2 ) : 0.0
);
vec3 jpFolNormRaw = jpFolNormM3 * jpFInvSq;
vJpFolWorldNormal = length( jpFolNormRaw ) > 1e-5 ? normalize( jpFolNormRaw ) : vec3( 0.0, 1.0, 0.0 );
`),e.fragmentShader=A(e.fragmentShader,`#include <common>`,`
#include <common>
uniform float uMotionTime;
uniform float uDayFactor;
uniform float uWinterWeight;
uniform vec3 uRimColor;
uniform vec3 uMistColor;
uniform float uMistStrength;

varying vec3 vJpFolWorldPos;
varying vec3 vJpFolWorldNormal;
`),e.fragmentShader=A(e.fragmentShader,`#include <color_fragment>`,`
#include <color_fragment>
vec3 jpFolWN = length( vJpFolWorldNormal ) > 1e-5 ? normalize( vJpFolWorldNormal ) : vec3( 0.0, 1.0, 0.0 );
if ( !gl_FrontFacing ) {
  jpFolWN = normalize( mix( jpFolWN, vec3( 0.0, 1.0, 0.0 ), 0.28 ) );
}
float jpFolFrost = 0.0;
if ( uWinterWeight > 0.004 ) {
  float jpFUp = dot( jpFolWN, vec3( 0.0, 1.0, 0.0 ) );
  float jpFNoise = sin( vJpFolWorldPos.x * 2.7 + vJpFolWorldPos.z * 2.1 ) * 0.12;
  jpFolFrost = smoothstep( 0.28, 0.78, jpFUp + jpFNoise ) * uWinterWeight * 0.72;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.828, 0.891, 0.956 ), jpFolFrost );
}
`),e.fragmentShader=A(e.fragmentShader,`#include <normal_fragment_begin>`,`
#include <normal_fragment_begin>
if ( !gl_FrontFacing ) {
  #ifndef FLAT_SHADED
    vec3 jpRawViewNorm = length( vNormal ) > 1e-5 ? normalize( vNormal ) : normal;
  #else
    vec3 jpRawViewNorm = normal;
  #endif
  vec3 jpViewUpRaw = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 jpViewUpDir = length( jpViewUpRaw ) > 1e-5 ? normalize( jpViewUpRaw ) : vec3( 0.0, 1.0, 0.0 );
  vec3 jpSoftBack = normalize( mix( jpRawViewNorm, jpViewUpDir, 0.30 ) );
  normal = normalize( mix( jpSoftBack, normal, 0.20 ) );
  nonPerturbedNormal = normal;
}
`),e.fragmentShader=A(e.fragmentShader,`#include <aomap_fragment>`,`
#include <aomap_fragment>
vec3 jpFolViewRaw = cameraPosition - vJpFolWorldPos;
vec3 jpFolViewDir = length( jpFolViewRaw ) > 1e-5 ? normalize( jpFolViewRaw ) : vec3( 0.0, 0.0, 1.0 );
float jpFolFresnel = pow( max( 1.0 - clamp( dot( jpFolWN, jpFolViewDir ), 0.0, 1.0 ), 0.0001 ), 3.0 );
float jpFolUpLift = clamp( jpFolWN.y * 0.55 + 0.45, 0.0, 1.0 );
vec3 jpFolSssTint = mix( uRimColor * 0.65, vec3( 1.12, 0.95, 0.64 ), uDayFactor );
reflectedLight.indirectDiffuse += diffuseColor.rgb * jpFolSssTint * ( jpFolFresnel * 0.32 + 0.06 ) * jpFolUpLift * mix( 0.28, 0.44, uDayFactor );
`),e.fragmentShader=A(e.fragmentShader,`#include <opaque_fragment>`,`
if ( uMistStrength > 0.001 ) {
  float jpFCamDist = length( cameraPosition - vJpFolWorldPos );
  float jpFDist = smoothstep( 16.0, 48.0, jpFCamDist );
  float jpFAlt = 1.0 - smoothstep( 0.2, 5.2, vJpFolWorldPos.y );
  float jpFMist = clamp( jpFDist * ( 0.35 + 0.65 * jpFAlt ) * uMistStrength * 0.72, 0.0, 0.22 );
  outgoingLight = mix( outgoingLight, uMistColor, jpFMist );
}
#include <opaque_fragment>
`)},e.needsUpdate=!0}var Ve=`
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending, 2 onsen mist), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uOnsenDrive;
uniform float uMatsuriBoost;
uniform float uHasLightmap;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  vGroupId = groupId;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 1.5 ? uOnsenDrive : (groupId > 0.5 ? uVendingDrive : uLanternDrive);
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? (groupId > 1.5 ? (0.94 + 0.06 * sin(uTime * 1.2 + seed)) : 1.0)
    : 1.0 + (0.048 * sin(uTime * 2.7 + seed) + 0.030 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.45);
  // When true Cycles UV2 path-traced lightmap is active, keep ground pools whisper-subtle so real contact AO shines!
  float poolLightmapAtten = vIsPool > 0.5 ? mix(1.0, 0.30, uHasLightmap) : 1.0;
  vIntensity = baseDrive * weight * flicker * festivalBoost * poolLightmapAtten;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius * (0.92 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6));

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft volumetric mist halo billboard pulled slightly toward camera
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;
  vec3 billboardCenter = centerWorld + viewDir * min(0.09, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,He=`
uniform vec3 uWarmLantern;
uniform vec3 uLanternAirTail;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform vec3 uOnsenMistGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;
varying float vGroupId;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  // Silky C1-continuous quadratic-exponential atmospheric mist falloff (zero hard circle edges!)
  float outerFeather = pow(max(1.0 - r2, 0.0), 2.2);
  float airCore = exp(-r2 * 8.5) * 0.44;
  float airMist = exp(-r2 * 3.8) * 0.56;
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.8) * outerFeather * 0.62
    : (vGroupId > 1.5 ? exp(-r2 * 3.4) * outerFeather * 0.78 : (airCore + airMist) * outerFeather);

  float alpha = min(vIsPool > 0.5 ? 0.28 : 0.40, radial * vIntensity);
  if (alpha <= 0.001) discard;

  // Warm glowing honey core transitioning smoothly into misty twilight amber scatter toward outer rim
  vec3 baseWarm = mix(uWarmLantern, uLanternAirTail, smoothstep(0.05, 0.62, r2));
  vec3 lanternCol = mix(baseWarm, uFestivalCoral, clamp(vColorMix * 0.48 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));
  col = mix(col, uOnsenMistGlow, step(1.5, vGroupId));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function Ue(){let t=D.length*2,i=new e(1,1),a=new Float32Array(t*4),o=new s(a,4);i.setAttribute(`aHaloMeta`,o);let c={uTime:{value:0},uLanternDrive:{value:1},uVendingDrive:{value:1},uOnsenDrive:{value:1},uMatsuriBoost:{value:0},uHasLightmap:{value:0},uReducedMotion:{value:0},uWarmLantern:{value:new h(`#ffcb7d`)},uLanternAirTail:{value:new h(`#df7c34`)},uFestivalCoral:{value:new h(`#ff7a3c`)},uVendingGlow:{value:new h(`#d8eeff`)},uOnsenMistGlow:{value:new h(`#78a8b2`)}},u=new r({name:`Mat_JP_Glow_Halos`,vertexShader:Ve,fragmentShader:He,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),d=new l(i,u,t);d.name=`Japan_Glow_Halos`,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,d.renderOrder=4;let f=new n,p=0;for(let e=0;e<D.length;e++){let t=D[e];f.position.set(t.pos[0],t.pos[1],t.pos[2]),f.rotation.set(0,0,0),f.scale.set(1,1,1),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*4]=t.group,a[p*4+1]=t.haloRadius,a[p*4+2]=t.colorMix,a[p*4+3]=t.weight,p+=1,t.poolRadius>.01&&(f.position.set(t.pos[0],t.groundY,t.pos[2]),f.updateMatrix(),d.setMatrixAt(p,f.matrix),a[p*4]=t.group,a[p*4+1]=t.poolRadius,a[p*4+2]=t.colorMix,a[p*4+3]=-(t.weight*.62),p+=1)}return d.count=p,d.instanceMatrix.needsUpdate=!0,o.needsUpdate=!0,{mesh:d,uniforms:c,dispose:()=>{i.dispose(),u.dispose()}}}var j=`
float jpHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float jpValueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = jpHash21(i);
  float b = jpHash21(i + vec2(1.0, 0.0));
  float c = jpHash21(i + vec2(0.0, 1.0));
  float d = jpHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float jpFbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * jpValueNoise(p);
    p = p * 2.05 + vec2(1.7, 3.1);
    amp *= 0.48;
  }
  return v;
}
`;function We(e){let t={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uReducedMotion:{value:0},uMistColor:e.uMistColor,uMistStrength:e.uMistStrength};return{material:new r({name:`Mat_JP_Koi_Pond_Water_Shader`,uniforms:t,vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // Anisotropic rippled reflection streak column (crisp broken golden ripple bars matching master_lighting_bible.jpg!)
      float koiLanternStreak(vec3 wp, vec3 R, vec3 V, vec3 N, vec3 lightPos, float rangeScale, float rippleBar) {
        vec3 toLight = lightPos - wp;
        float distXZ = max(length(toLight.xz), 0.15);
        vec3 L = normalize(toLight);
        // Tight horizontal azimuthal alignment along reflection ray R, broken into crisp horizontal ripple bars
        vec2 rXZ = length(R.xz) > 1e-4 ? normalize(R.xz) : vec2(0.0, 1.0);
        vec2 lXZ = toLight.xz / distXZ;
        float azimAlign = max(dot(rXZ, lXZ), 0.0);
        float streakCol = pow(azimAlign, 44.0) * smoothstep(-0.08, 0.72, R.y);
        // Sharp Blinn-Phong ripple-crest sparkle + high-contrast horizontal water-bar breakup
        float spec = pow(max(dot(N, normalize(L + V)), 0.0001), 96.0);
        float barWave = pow(max(0.0, 0.5 + 0.5 * sin(distXZ * 22.0 + rippleBar * 24.0)), 2.2);
        float atten = exp(-distXZ * rangeScale);
        return (streakCol * barWave * 0.92 + spec * 1.15) * atten;
      }

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8]
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + fine capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float ringA = sin(dA * 7.8 - t * 1.85) * exp(-dA * 0.34);
        float ringB = sin(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38);

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        vec2 dir3 = vec2(0.28, -0.96);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.6 - t * 1.42;
        float w3 = dot(vWorldPos.xz, dir3) * 14.5 + t * 1.95;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * 1.85) * exp(-dA * 0.34) * 0.044)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38) * 0.038)
          + dir1 * (cos(w1) * 0.028)
          + dir2 * (cos(w2) * 0.024)
          + dir3 * (cos(w3) * 0.015)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.3);
        float schlick = 0.05 + 0.95 * fresnel;

        // Deep obsidian-emerald reflective pond base for crisp golden ripple bar contrast
        float depthVignette = smoothstep(0.14, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.004, 0.014, 0.020);
        vec3 dayDeep = vec3(0.018, 0.056, 0.068);
        vec3 shallowEdge = mix(vec3(0.012, 0.030, 0.034), vec3(0.048, 0.112, 0.108), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.44);

        // Velvety blue-hour twilight sky reflection -> crisp Kyoto morning reflection
        vec3 nightSky = vec3(0.052, 0.098, 0.192);
        vec3 daySky = vec3(0.30, 0.46, 0.64);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Shimmering animated golden-amber lantern reflection streaks across the ripples!
        float rippleBar = slope.x * 1.4 + slope.y * 1.1 + ringA * 0.18 + ringB * 0.16;
        float streakChochin = koiLanternStreak(vWorldPos, R, V, N, vec3(13.4, 2.35, 5.2), 0.24, rippleBar);
        float streakPathN = koiLanternStreak(vWorldPos, R, V, N, vec3(9.2, 1.05, 0.6), 0.30, rippleBar + 0.4);
        float streakPathS = koiLanternStreak(vWorldPos, R, V, N, vec3(6.4, 1.05, 8.8), 0.32, rippleBar - 0.3);

        // Subtle dark vermilion-amber bridge arch reflection beneath Japan_Arch_Bridge (X~9.2..11.2, Z~4.8)
        float bridgeFootX = 1.0 - smoothstep(0.55, 1.65, abs(vWorldPos.x - 10.2));
        float bridgeFootZ = 1.0 - smoothstep(0.45, 1.55, abs(vWorldPos.z - 4.8));
        float bridgeReflMask = bridgeFootX * bridgeFootZ * (0.65 + 0.35 * sin(w2 * 1.3 + t * 0.8));
        vec3 bridgeRefl = vec3(0.24, 0.048, 0.024) * bridgeReflMask * mix(0.28, 0.46, uDayFactor);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 84.0) * (0.20 + 0.34 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.28, 0.68, 0.20), vec3(1.34, 0.50, 0.15), uMatsuriBoost * 0.48);
        float lanternStrength = uLanternDrive * (0.85 + 0.45 * uMatsuriBoost) * (1.0 - 0.55 * uDayFactor);
        vec3 lanternReflections = amberGlintCol
          * (streakChochin * 1.25 + streakPathN * 0.92 + streakPathS * 0.78)
          * lanternStrength;

        // Subtle animated caustic shimmer along ripple crests
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.44)
          + bridgeRefl
          + skyRefl * (skySpec + crest * 0.04)
          + lanternReflections;
        finalCol *= (1.0 - 0.28 * smoothstep(0.84, 1.06, edgeDist));

        // Synced Kyoto valley mist along distant water surfaces (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.80, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.35, 1.12, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.48, 0.88, schlick) + depthVignette * 0.14, 0.46, 0.90);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:t}}function Ge(e){let t={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uOnsenSteaming:{value:1},uLanternDrive:{value:1},uReducedMotion:{value:0},uMistColor:e.uMistColor,uMistStrength:e.uMistStrength};return{material:new r({name:`Mat_JP_Onsen_Water_Shader`,uniforms:t,vertexShader:`
      uniform float uTime;
      uniform float uReducedMotion;
      uniform float uOnsenSteaming;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.4, 1.0, uOnsenSteaming);

        vec2 onsenLocal = (position.xz);
        float wave = sin(onsenLocal.x * 3.5 + uTime * 1.45) * 0.004
                   + cos(onsenLocal.y * 4.1 - uTime * 1.25) * 0.003;
        vec3 nDir = length(normal) > 0.001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 displaced = position + nDir * (wave * calm * activity);

        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 m3 = mat3(modelMatrix);
        vec3 c0 = m3[0];
        vec3 c1 = m3[1];
        vec3 c2 = m3[2];
        vec3 invSqN = vec3(
          dot(c0, c0) > 1e-6 ? normal.x / dot(c0, c0) : 0.0,
          dot(c1, c1) > 1e-6 ? normal.y / dot(c1, c1) : 0.0,
          dot(c2, c2) > 1e-6 ? normal.z / dot(c2, c2) : 0.0
        );
        vec3 wn = m3 * invSqN;
        vWorldNormal = length(wn) > 1e-5 ? normalize(wn) : vec3(0.0, 1.0, 0.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uLanternDrive;
      uniform float uReducedMotion;
      uniform vec3 uMistColor;
      uniform float uMistStrength;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${j}

      void main() {
        float calm = mix(1.0, 0.18, uReducedMotion);
        float activity = mix(0.35, 1.0, uOnsenSteaming);
        float t = uTime * calm;

        // Centered relative to Prop_Onsen_Pool [-12.6, 0.22, -10.8] (approx 5.4m x 4.6m)
        vec2 poolLocal = (vWorldPos.xz - vec2(-12.6, -10.8)) / vec2(2.35, 1.95);
        float dist = clamp(length(poolLocal), 0.0, 1.15);

        // Steamy swirling geothermal mineral currents
        vec2 swirlUv = poolLocal * 2.2 + vec2(sin(t * 0.35 + poolLocal.y * 1.8), cos(t * 0.31 - poolLocal.x * 1.6)) * 0.28;
        float mineralA = jpFbm3(swirlUv + vec2(t * 0.08, -t * 0.06));
        float mineralB = jpFbm3(swirlUv * 1.65 - vec2(t * 0.11, t * 0.07));
        float mineralSwirl = clamp(mineralA * 0.58 + mineralB * 0.42, 0.0, 1.0);

        // Soft thermal convection rings from bamboo kakehi spout
        float spoutDist = length(vWorldPos.xz - vec2(-13.6, -11.9));
        float spoutRipples = sin(spoutDist * 11.0 - t * 2.4) * exp(-spoutDist * 0.55);

        vec2 grad = (poolLocal / max(length(poolLocal), 0.04)) * cos(dist * 10.0 - t * 1.6) * 0.024
                  + vec2(cos(swirlUv.x * 5.2 + t), sin(swirlUv.y * 5.2 - t)) * 0.022;
        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-grad.x, 0.0, grad.y) * calm * activity);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.2);

        // Translucent dark smoky mineral geothermal spring so golden floating Yuzu & lantern shimmer shine!
        vec3 jadeDeep = mix(vec3(0.018, 0.058, 0.072), vec3(0.065, 0.20, 0.21), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.045, 0.135, 0.148), vec3(0.16, 0.36, 0.35), uDayFactor);
        vec3 steamCream = vec3(0.24, 0.34, 0.36);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.24 * activity);

        // Subtle submerged mineral/amber glow around volcanic boulder shelf (never opaque mint!)
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.14, 0.68, 0.66) * rimBand * 0.18 * activity * pulse;
        vec3 amberSubGlow = vec3(1.04, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.20 + rimBand * 0.26) * activity * pulse * (1.0 - 0.52 * uDayFactor);

        // Crisp warm golden lantern shimmer across Onsen ripples from flanking stone lanterns
        vec3 onsenLanternA = normalize(vec3(-14.6, 1.05, -9.8) - vWorldPos);
        vec3 onsenLanternB = normalize(vec3(-10.4, 1.05, -7.8) - vWorldPos);
        float onsenSpecA = pow(max(dot(N, normalize(onsenLanternA + V)), 0.0001), 54.0) * exp(-length(vec2(-14.6, -9.8) - vWorldPos.xz) * 0.30);
        float onsenSpecB = pow(max(dot(N, normalize(onsenLanternB + V)), 0.0001), 62.0) * exp(-length(vec2(-10.4, -7.8) - vWorldPos.xz) * 0.28);
        vec3 lanternShimmer = vec3(1.24, 0.68, 0.22) * (onsenSpecA * 1.05 + onsenSpecB * 0.82) * uLanternDrive * (1.0 - 0.58 * uDayFactor);

        // Specular & cool blue-hour sky sheen
        vec3 skyRefl = mix(vec3(0.10, 0.20, 0.34), vec3(0.42, 0.60, 0.74), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 72.0) * (0.20 + 0.26 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.36)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08)
          + lanternShimmer;
        finalCol *= (1.0 - 0.32 * smoothstep(0.84, 1.06, dist));

        // Synced Kyoto valley mist (pushed past 16m to avoid double-fog wash)
        if (uMistStrength > 0.001) {
          float camDist = length(cameraPosition - vWorldPos);
          float mistFac = clamp(smoothstep(16.0, 48.0, camDist) * uMistStrength * 0.75, 0.0, 0.22);
          finalCol = mix(finalCol, uMistColor, mistFac);
        }

        finalCol = min(finalCol, vec3(1.24, 1.12, 1.06));

        float alpha = clamp(mix(0.52, 0.80, fresnel) + smoothstep(0.65, 0.95, mineralSwirl) * 0.04, 0.50, 0.82);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:t}}function Ke(e){let t=he(742913),n=new m,i=new Float32Array(132),o=new Float32Array(176),s=new Float32Array(176);for(let e=0;e<T;e++){let n=e/T*Math.PI*2+(t()-.5)*.45,r=Math.sqrt(t())*1.45,a=Math.cos(n)*r*1.15,c=Math.sin(n)*r*.92;i[e*3]=0,i[e*3+1]=0,i[e*3+2]=0,o[e*4]=(e+t()*.8)/T,o[e*4+1]=.14+t()*.08,o[e*4+2]=44+t()*28,o[e*4+3]=t()*Math.PI*2,s[e*4]=a,s[e*4+1]=c,s[e*4+2]=.14+t()*.14,s[e*4+3]=t()*Math.PI*2}n.setAttribute(`position`,new p(i,3)),n.setAttribute(`aSteam`,new p(o,4)),n.setAttribute(`aSpawn`,new p(s,4)),n.setDrawRange(0,e?le:T),n.boundingSphere=new C(new d(0,.85,0),3.6);let c={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uSteamBoost:{value:1},uOnsenSteaming:{value:1},uReducedMotion:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1}},l=new r({name:`Mat_JP_Onsen_Steam_Points`,uniforms:c,vertexShader:`
      attribute vec4 aSteam;
      attribute vec4 aSpawn;

      uniform float uMotionTime;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;
      uniform float uPixelRatio;

      varying float vLife;
      varying float vSeed;

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vLife = 0.0;
          vSeed = 0.0;
          return;
        }

        float t = mod(uMotionTime * aSteam.y + aSteam.x, 1.0);
        vLife = t;
        vSeed = aSteam.w;

        float calm = mix(1.0, 0.25, uReducedMotion);
        float w = uMotionTime * 0.55 * calm + aSteam.w;

        float riseY = pow(max(t, 0.0001), 0.88) * 1.68;
        float driftScale = smoothstep(0.0, 0.65, t);
        vec3 offset = vec3(
          aSpawn.x + (sin(t * 5.4 + w) * aSpawn.z + pow(max(t, 0.0001), 1.3) * 0.26) * driftScale * calm,
          riseY,
          aSpawn.y + (cos(t * 4.8 + aSpawn.w) * aSpawn.z - pow(max(t, 0.0001), 1.25) * 0.14) * driftScale * calm
        );

        vec4 mvPos = modelViewMatrix * vec4(position + offset, 1.0);
        float coldGrow = mix(0.92, 1.24, clamp((uSteamBoost - 1.0) / 0.65, 0.0, 1.0));
        float lifeGrow = 0.55 + 0.72 * pow(max(t, 0.0001), 0.65);
        float distScale = clamp(12.0 / max(1.8, -mvPos.z), 0.35, 2.2);
        gl_PointSize = clamp(aSteam.z * lifeGrow * coldGrow * distScale * uPixelRatio * (0.65 + 0.35 * steamActive), 6.0, 118.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uDayFactor;
      uniform float uSteamBoost;
      uniform float uOnsenSteaming;

      varying float vLife;
      varying float vSeed;

      ${j}

      void main() {
        float steamActive = clamp(uOnsenSteaming, 0.0, 1.0);
        if (steamActive <= 0.002) discard;

        vec2 p = gl_PointCoord - vec2(0.5);
        float r2 = dot(p, p);
        if (r2 >= 0.25) discard;

        float radial = smoothstep(0.25, 0.02, r2);
        float lifeEnv = smoothstep(0.0, 0.18, vLife) * pow(max(1.0 - smoothstep(0.26, 1.0, vLife), 0.0001), 1.3);

        vec2 nUv = p * 4.4 + vec2(vSeed * 1.1, vLife * -2.6);
        float vapor = jpFbm3(nUv);
        float wisp = smoothstep(0.26, 0.86, vapor * 0.75 + radial * 0.35);

        float alpha = clamp(radial * lifeEnv * wisp * 0.25 * uSteamBoost * steamActive, 0.0, 0.44);
        if (alpha <= 0.002) discard;

        vec3 warmGeothermal = vec3(0.92, 0.88, 0.82);
        vec3 coolMistNight = vec3(0.68, 0.80, 0.90);
        vec3 dayMist = vec3(0.90, 0.94, 0.97);
        vec3 topCol = mix(coolMistNight, dayMist, uDayFactor);
        vec3 col = mix(warmGeothermal, topCol, smoothstep(0.06, 0.58, vLife));

        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:1,toneMapped:!0}),u=new a(n,l);return u.name=`Japan_Onsen_Steam`,u.position.set(w[0],w[1],w[2]),u.renderOrder=12,u.frustumCulled=!1,{points:u,geometry:n,material:l,uniforms:c}}var qe=new h(`#ffb8cf`),Je=new h(`#74ae6e`),Ye=new h(`#de6138`),Xe=new h(`#cbd7e6`),Ze=new h(`#95c26c`),Qe=new h(`#3b7644`),$e=new h(`#d83f20`),et=new h(`#9aa8b8`),tt=new h(`#5a8846`),nt=new h(`#477139`),rt=new h(`#52683a`),it=new h(`#647f76`),at=new h(`#355e3c`),ot=new h(`#284c31`),st=new h(`#24422c`),ct=new h(`#486862`),M=new h,lt=new d,N=new v,ut=new d;function dt(e,t,n,r,i,a){let o=e-Math.floor(e),s=o*o*(3-2*o);return e<1?a.lerpColors(t,n,s):e<2?a.lerpColors(n,r,s):e<3?a.lerpColors(r,i,s):a.lerpColors(i,t,s)}function P(e){return e.name=`japan_lightmap`,e.channel=1,e.colorSpace=``,e.flipY=!1,e.generateMipmaps=!0,e.minFilter=x,e.magFilter=_,e.wrapS=b,e.wrapT=b,e.needsUpdate=!0,e}async function ft(e,t,n,r){if(t)try{return{texture:P(await e.loadAsync(n)),variant:`mobile-webp`}}catch{}try{return{texture:P(await e.loadAsync(r)),variant:`webp`}}catch{return{texture:null,variant:`none`}}}function pt(e){let t=`${e.parent?.name||``} ${e.name||``}`;return t.includes(`_Frame`)?!1:t.includes(`Enrich_Tea_Noren`)||t.includes(`Enrich_Onsen_Noren`)||t.includes(`Enrich_Shrine_Nobori`)}async function mt(e,t,n,r){if(t)try{return{gltf:await e.loadAsync(n),variant:`mobile`}}catch{}try{return{gltf:await e.loadAsync(r),variant:`desktop`}}catch{return null}}async function ht(e,t){let n=t?.qualityMode===`eco`||t?.qualityMode===void 0&&t?.isMobile===!0,r=ge(`models/japan_sanctuary_mobile.glb`,e),a=ge(`models/japan_sanctuary.glb`,e),o=ge(`textures/japan_lightmap_mobile.webp`,e),s=ge(`textures/japan_lightmap.webp`,e),c=null,l={texture:null,variant:`none`};try{await ne.ready;let e=new te;e.setMeshoptDecoder(ne);let t=new i,[u,d]=await Promise.all([mt(e,n,r,a),ft(t,n,o,s)]);c=u,l=d}catch{return null}if(!c)return l.texture?.dispose(),null;let{gltf:u,variant:p}=c,m=l.texture,h=l.variant,_=m!==null,v=_?null:Le(),b=m??v,x={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uHasLightmap:{value:+!!_},uLanternBounceStrength:{value:n?3.55:3.25},uSkyBounceColor:{value:Te.clone()},uSkyBounceStrength:{value:Oe},uRimColor:{value:ke.clone()},uRimStrength:{value:.15},uMistColor:{value:je.clone()},uMistStrength:{value:.18},uReducedMotion:{value:0}},S=u.scene;S.name=`Japan_Sanctuary_Root`,S.updateMatrixWorld(!0);let C={},w=new Set;for(let e of re){let t=S.getObjectByName(e);t&&(C[e]=t,w.add(t))}let D=S.getObjectByName(`Col_Japan_Floors`)??null,he=S.getObjectByName(`Col_Japan_Blockers`)??null,A=S.getObjectByName(`Japan_Foliage`)??null,Ve=S.getObjectByName(`Japan_Dynamic`)??null,He=S.getObjectByName(`Japan_Water`)??null,j=S.getObjectByName(`Japan_Emissive`)??null;D&&(D.visible=!1),he&&(he.visible=!1);let P=[],ht=[],gt=new Set,_t=new Set,vt=new Map,yt=new Set,bt=[],xt=new Map,St=new Map,Ct=[],wt=new Set,F=[],Tt=!1,Et=null,I=(e,t)=>{if(!t)return!1;let n=e;for(;n;){if(n===t)return!0;n=n.parent}return!1},Dt=e=>{let t=e;for(;t;){if(w.has(t))return!0;t=t.parent}return!1};S.traverse(e=>{if(!(e instanceof g))return;let t=e.name||``,r=e.parent?.name||``,i=I(e,D)||t.startsWith(`Col_Japan_Floor`)||r.startsWith(`Col_Japan_Floor`),a=I(e,he)||t.startsWith(`Col_Japan_Blocker`)||r.startsWith(`Col_Japan_Blocker`);if(i||a){e.visible=!1,e.castShadow=!1,e.receiveShadow=!1,i&&!gt.has(e)?(gt.add(e),P.push(e)):a&&!_t.has(e)&&(_t.add(e),ht.push(e));return}let o=ve(e),s=ye(e);if(!o&&!s){if(Array.isArray(e.material)){let t=!1,n=e.material.map(e=>{let n=be(e,vt,yt,!1);return n!==e&&(t=!0),n});t&&(e.material=n)}else if(e.material){let t=be(e.material,vt,yt,!1);t!==e.material&&(e.material=t)}}if(s){e.castShadow=!1,e.receiveShadow=!1;return}if(o){e.castShadow=!1,e.receiveShadow=!0,e.renderOrder=2;for(let t of O(e.material))t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,t instanceof f&&t.name.includes(`Glass_Vending`)&&(t.vertexColors=!1,t.side=0,!Array.isArray(e.material)&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));return}let c=I(e,j),l=I(e,Ve),u=t.startsWith(`Collectible_Crane_`)||r.startsWith(`Collectible_Crane_`),d=t.startsWith(`Koi_Fish_`)||r.startsWith(`Koi_Fish_`),p=!1,m=O(e.material),h=[],_=!1;for(let t=0;t<m.length;t++){let r=m[t],i=r.name||``,a=Se(e,i);if(a!==null&&r instanceof f&&(c||u||i.startsWith(`Mat_JP_Emissive`)||r.emissiveIntensity>.25)){p=!0;let t=`${a}::${r.uuid}`,i=xt.get(t);if(!i){i=r.clone(),i.name=`${r.name||`Mat_JP_Emissive`}__${a}`,delete i.userData.__japanLookdevPatched,i.onBeforeCompile=ee.prototype.onBeforeCompile;let e=i.map!==null&&i.emissiveMap!==null;i.toneMapped=e?!0:n,e&&ze(i,b,x,Ie,!0),xt.set(t,i),bt.push({material:i,bucket:a,baseColor:i.emissive.clone(),baseIntensity:Math.max(.6,i.emissiveIntensity||1)})}i.map&&i.emissiveMap&&!Array.isArray(e.material)&&e.geometry?.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`),h.push(i),i!==r&&(_=!0)}else h.push(r)}if(_&&(e.material=Array.isArray(e.material)?h:h[0]),p||c||u||d){e.castShadow=!1,e.receiveShadow=!0;for(let t of O(e.material))t.transparent&&(t.forceSinglePass=!0);return}if(pt(e)){Tt=!0;let t=O(e.material),n=!1,r=t.map(e=>{if(!(e instanceof f)||!e.map)return e;let t=St.get(e.uuid);return t||(t=e.clone(),t.name=`${e.name||`Mat_JP_Sanctuary_Art`}__fabric`,delete t.userData.__japanLookdevPatched,t.onBeforeCompile=ee.prototype.onBeforeCompile,ze(t,b,x,new y(.16,1,1,.62),!1),St.set(e.uuid,t)),n=!0,t});n&&(e.material=Array.isArray(e.material)?r:r[0])}let v=I(e,A),S=!Array.isArray(e.material);for(let n of O(e.material)){if(!(n instanceof f))continue;let r=n.name||``;if(r.includes(`Gold_Brass`)){n.vertexColors&&(n.vertexColors=!1,n.color.r>.95&&n.color.g>.95&&n.color.b>.95&&n.color.setHex(0xcfa24a)),S&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`);continue}let i=v||n.alphaTest>0?Ce(e,r,v):null;if(i)wt.has(n)||(wt.add(n),Ct.push({material:n,bucket:i}),Be(n,x)),n.alphaTest>0&&(n.side=2);else if(n.map&&!n.transparent&&n.alphaTest===0){if(S&&e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`),!n.userData.__japanLookdevPatched){let e=Re(r,t,!1);r.includes(`Sanctuary_Art`)&&!r.includes(`__fabric`)&&(e.y=0,Et=e),ze(n,b,x,e,!1)}}else if(!n.map&&!n.transparent&&n.alphaTest===0&&n.vertexColors&&!n.userData.__japanLookdevPatched){let e=Re(r,t,!1);e.y=0,ze(n,b,x,e,!1)}}let C=`${r} ${t}`;if(e.castShadow=!(C.includes(`Plinth`)||C.includes(`Terrain`)||C.includes(`Ground`)||C.includes(`Gravel`)||C.includes(`Karesansui`)||C.includes(`Stepping`)||C.includes(`Tobi`)||C.includes(`Pebble`)||C.includes(`Moss`)||C.includes(`Basin`)||_e(e,e=>e===`Mat_JP_Moss_Ground`)),e.receiveShadow=!0,!l&&!Dt(e)&&!C.includes(`Japan_Arch_Bridge`)&&!C.includes(`Bridge`)&&!C.includes(`Plinth`)&&!C.includes(`Terrain`)&&!C.includes(`Ground`)&&!C.includes(`Stair`)&&!C.includes(`Terrace`)){let t=e.geometry;if(t&&(t.boundingBox||t.computeBoundingBox(),t.boundingBox&&!t.boundingBox.isEmpty())){N.copy(t.boundingBox).applyMatrix4(e.matrixWorld),N.getCenter(ut);let n=N.max.x-N.min.x,r=N.max.z-N.min.z;(v||n<4.5&&r<4.5)&&F.push({mesh:e,cx:ut.x,cy:ut.y,cz:ut.z,culled:!1})}}}),!Tt&&Et!==null&&(Et.y=1);for(let e of yt)e.dispose();yt.clear();let L=k(He??void 0,S,`Japan_Koi_Pond_Water`),R=We(x);L&&(L.material=R.material,L.castShadow=!1,L.receiveShadow=!1,L.renderOrder=2);let z=k(He??void 0,S,`Japan_Onsen_Water`),B=Ge(x);z&&(z.material=B.material,z.castShadow=!1,z.receiveShadow=!1,z.renderOrder=2);let V=Ue();V.uniforms.uHasLightmap.value=+!!_,S.add(V.mesh);let H=Ke(n);S.add(H.points);let Ot=k(C.Prop_Vending_Machine,S,`Vending_Showcase_Glass`),kt=k(j??void 0,S,`Emissive_JP_Onsen_Glow`),At=k(He??void 0,S,`Japan_Water_Trickles_Glass`),jt=k(C.Prop_Shishi_Odoshi,S,`Shishi_Odoshi_Stand`),Mt=k(C.Prop_Jizo_Shrine,S,`Jizo_Shrine_Sculpt`),U=[];for(let e=0;e<5;e++){let t=xe(Ve??void 0,S,`Koi_Fish_${e}`);if(!t)continue;let n=null;if(t.parent&&t.parent!==S){t.parent.updateMatrixWorld(!0);let e=t.parent.matrixWorld.elements;(e[12]!==0||e[13]!==0||e[14]!==0||e[0]!==1||e[5]!==1||e[10]!==1)&&(n=t.parent.matrixWorld.clone().invert())}t.rotation.order=`YXZ`,U.push({node:t,parentInv:n,phaseOffset:e/5*Math.PI*2,speed:.34+e*.045,rxScale:.56+e%3*.19,rzScale:.62+(e+1)%3*.16,figureEightMix:e%2==0?.32:.14,baseY:ae-e%3*.015,swimWiggleFreq:7.2+e*.7})}let W=xe(C.Prop_Shishi_Odoshi,S,`Shishi_Arm_Pivot`),Nt=`x`,Pt=0,Ft=0;if(W){Pt=W.rotation.x,Ft=W.rotation.z;let e=0,t=0;W.traverse(n=>{if(n instanceof g&&n.geometry){n.geometry.boundingBox||n.geometry.computeBoundingBox();let r=n.geometry.boundingBox;r&&!r.isEmpty()&&(e=Math.max(e,r.max.x-r.min.x),t=Math.max(t,r.max.z-r.min.z))}}),(e>0||t>0)&&(Nt=t>=e?`x`:`z`)}let G=xe(C.Prop_Inari_Shrine,S,`Shrine_Suzu_Pivot`),It=G?G.rotation.x:0,Lt=G?G.rotation.z:0,K=[],Rt=[],q=new d;for(let e=0;e<8;e++){let t=xe(Ve??void 0,S,`Collectible_Crane_${e}`);t&&(t.getWorldPosition(q),Number.isFinite(q.x)&&Number.isFinite(q.z)&&Rt.push([q.x,q.y,q.z]),K.push({index:e,node:t}))}K.length;let zt=!1,Bt=0,J=0,Vt=0,Y=0,X=0,Ht=0,Z=1,Q=0,$=1,Ut=-999,Wt=null,Gt=null,Kt=!1;return{root:S,assetVariant:p,lightmapVariant:h,hasLightmap:_,props:C,floorColliderMeshes:P,blockerColliderMeshes:ht,cranePositions:Rt,triggerSuzuBell:()=>{X=1,Ht=.04},triggerShishiClack:()=>{Y=E},triggerCraneBurst:e=>{},update:e=>{let t=0;if(!zt)zt=!0,Bt=e.time,J=e.time,Vt=e.time,Z=+!!e.lanternsLit,Q=+!!e.matsuriFestival,$=+!!e.onsenSteaming,e.dt>0&&(t=Math.min(e.dt,.1));else{let n=e.dt>0?e.dt:Math.max(0,e.time-Bt);t=Math.min(Math.max(n,0),.1),Bt=e.time}let n=e.reducedMotion?.15:1;J+=t*n;let r=fe(e.dayFactor),i=pe(e.seasonValue),a=i<2?0:i<=3?me(2.15,2.95,i):1-me(3.05,3.88,i),o=i>=1&&i<=3?1-Math.min(1,Math.abs(i-2)):0,s=e.viewMode===`isometric`;for(let e=0;e<U.length;e++){let t=U[e].node;t.visible===s&&(t.visible=!s)}G&&G.visible===s&&(G.visible=!s),W&&W.visible===s&&(W.visible=!s),Ot&&Ot.visible===s&&(Ot.visible=!s),kt&&kt.visible===s&&(kt.visible=!s),At&&At.visible===s&&(At.visible=!s),jt&&jt.visible===s&&(jt.visible=!s),Mt&&Mt.visible===s&&(Mt.visible=!s);let c=e.viewMode===`interior`&&Math.abs(e.playerPos[0])<4.5&&e.playerPos[2]>-3.4&&e.playerPos[2]<2.2;if(c){Kt=!0;let t=e.playerPos[0],n=e.playerPos[1],r=e.playerPos[2];for(let e=0;e<F.length;e++){let i=F[e],a=i.cx-t,o=i.cy-n,s=i.cz-r,c=a*a+o*o+s*s>de;i.culled!==c&&(i.culled=c,i.mesh.visible=!c)}}else if(Kt){Kt=!1;for(let e=0;e<F.length;e++){let t=F[e];t.culled&&(t.culled=!1,t.mesh.visible=!0)}}let l=+!!e.lanternsLit,u=+!!e.matsuriFestival,d=+!!e.onsenSteaming;if(t>0){let e=1-Math.exp(-t*5);Z+=(l-Z)*e,Q+=(u-Q)*e,$+=(d-$)*e}else Z=l,Q=u,$=d;let f=1-.72*r,p=Z*f,m=.24+.86*(1-r),h=$*(.35+.65*(1-r));V.uniforms.uTime.value=J,V.uniforms.uLanternDrive.value=p,V.uniforms.uVendingDrive.value=m,V.uniforms.uOnsenDrive.value=h,V.uniforms.uMatsuriBoost.value=Q,V.uniforms.uReducedMotion.value=+!!e.reducedMotion,V.mesh.visible=p>.004||m>.004||h>.004;let g=Math.floor(i)%4,_=(g+1)%4,v=i-Math.floor(i);Ne.copy(Ee[g]),Pe.copy(Ee[_]),Ne.lerp(Pe,v);let y=De[g]*(1-v)+De[_]*v,b=Oe+a*.1;x.uMotionTime.value=J,x.uDayFactor.value=r,x.uWinterWeight.value=a,x.uLanternDrive.value=Z,x.uMatsuriBoost.value=Q,x.uLanternBounceStrength.value=e.singlePass?3.55:3.25,x.uSkyBounceColor.value.copy(Te).lerp(Ne,r),x.uSkyBounceStrength.value=b+(y-b)*r,x.uRimColor.value.copy(ke).lerp(Ae,r),x.uRimStrength.value=(.15+.06*a)*(1-.68*r),e.skyMistColor?x.uMistColor.value.copy(e.skyMistColor):(Fe.copy(je).lerp(Me,r),x.uMistColor.value.copy(Fe)),x.uMistStrength.value=(.18+.04*Math.max(o,a))*(1-.72*r),x.uReducedMotion.value=+!!e.reducedMotion;let ee=Wt!==e.singlePass;Wt=e.singlePass;let S=e.singlePass?.92:1.75;for(let t=0;t<bt.length;t++){let n=bt[t],i=n.material.emissiveMap!==null;if(ee&&(n.material.toneMapped=i?!0:e.singlePass),i){let t=.65+.55*(1-r),i=e.singlePass?1.05:1.28;if(n.bucket===`vending`)n.material.emissiveIntensity=Math.min(i,t*1.12);else{let e=Z*(1+.22*Q);n.material.emissiveIntensity=Math.min(i,Math.max(.28,e*t*1.15))}}else if(n.bucket===`lantern`){let e=Z*(.28+.85*(1-r))*(1+.35*Q);n.material.emissiveIntensity=n.baseIntensity*e*S}else if(n.bucket===`vending`){let t=.55+.65*(1-r);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.88:1.35)}else if(n.bucket===`onsen`){let e=.88+.12*Math.sin(J*1.4);n.material.emissiveIntensity=n.baseIntensity*$*e*(.55+.65*(1-r))*S}else{let t=.82+.18*Math.sin(J*2.6);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.95:1.45)}}R.uniforms.uTime.value=J,R.uniforms.uDayFactor.value=r,R.uniforms.uWinterWeight.value=a,R.uniforms.uLanternDrive.value=Z*(.4+.75*(1-r)),R.uniforms.uMatsuriBoost.value=Q,R.uniforms.uReducedMotion.value=+!!e.reducedMotion,B.uniforms.uTime.value=J,B.uniforms.uDayFactor.value=r,B.uniforms.uWinterWeight.value=a,B.uniforms.uOnsenSteaming.value=$,B.uniforms.uLanternDrive.value=Z,B.uniforms.uReducedMotion.value=+!!e.reducedMotion,Gt!==e.isMobile&&(Gt=e.isMobile,H.geometry.setDrawRange(0,e.isMobile?le:T)),c||(Vt+=t*n);let C=1+.45*a+.2*o;if(H.uniforms.uMotionTime.value=Vt,H.uniforms.uDayFactor.value=r,H.uniforms.uWinterWeight.value=a,H.uniforms.uSteamBoost.value=C,H.uniforms.uOnsenSteaming.value=$,H.uniforms.uReducedMotion.value=+!!e.reducedMotion,H.uniforms.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1,H.points.visible=$>.004,Math.abs(i-Ut)>.002){Ut=i;for(let e=0;e<Ct.length;e++){let t=Ct[e];t.bucket===`sakura`?dt(i,qe,Je,Ye,Xe,M):t.bucket===`maple`?dt(i,Ze,Qe,$e,et,M):t.bucket===`bamboo`?dt(i,tt,nt,rt,it,M):dt(i,at,ot,st,ct,M),t.material.color.copy(M)}}if(W){Y=(Y+t)%ue;let e=0;if(Y<E)e=-.18+Y/E*.34;else{let t=fe((Y-E)/1.5499999999999998);if(t<.2){let n=t/.2;e=.16+n*n*.44}else if(t<.45){let n=(t-.2)/.25;e=.6-.84*Math.sin(n*Math.PI*.5)}else{let n=(t-.45)/.55,r=Math.exp(-n*5.2)*Math.sin(n*Math.PI*3.5)*.14;e=-.24+n*.06+r}}Nt===`x`?W.rotation.x=Pt+e:W.rotation.z=Ft+e}if(G&&X>.001){Ht+=t,X*=Math.exp(-t*2.35);let e=X*.42*Math.sin(Ht*11.5),n=X*.14*Math.cos(Ht*8.4);G.rotation.x=It+e,G.rotation.z=Lt+n,X<=.001&&(X=0,G.rotation.x=It,G.rotation.z=Lt)}if(!c)for(let e=0;e<U.length;e++){let t=U[e],n=J*t.speed+t.phaseOffset,r=se*t.rxScale,i=ce*t.rzScale,a=t.figureEightMix,o=Math.sin(n),s=Math.cos(n),c=Math.sin(n*2),l=Math.cos(n*2),u=ie+r*o,d=oe+i*((1-a)*s+a*c),f=t.baseY+Math.sin(J*1.4+t.phaseOffset)*.012,p=r*s,m=i*(-(1-a)*o+a*2*l),h=Math.atan2(p,m),g=Math.sin(J*t.swimWiggleFreq+t.phaseOffset)*.14;t.parentInv?(lt.set(u,f,d).applyMatrix4(t.parentInv),t.node.position.copy(lt)):t.node.position.set(u,f,d),t.node.rotation.y=h+g,t.node.rotation.z=g*.35}if(K.length>0&&e.collectedCranes&&e.collectedCranes.length>0)for(let e=0;e<K.length;e++){let t=K[e];t.node.visible=!0}},dispose:()=>{let e=new Set,t=new Set,n=new Set;S.remove(V.mesh),S.remove(H.points),V.dispose(),R.material.dispose(),B.material.dispose(),H.geometry.dispose(),H.material.dispose(),S.traverse(r=>{if(r instanceof g){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of O(r.material))we(e,t,n)}}),m&&!n.has(m)&&(n.add(m),m.dispose()),v&&!n.has(v)&&(n.add(v),v.dispose())}}}export{ht as t};