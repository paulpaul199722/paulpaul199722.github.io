import{At as e,H as t,Ln as n,Nn as r,Ot as i,V as a,Vn as o,_t as s,c,ft as l,l as u,m as d,nr as f,o as p,vt as m,wt as h}from"./vendor-three-core-C4tErbmX.js";import{i as g,r as _}from"./vendor-three-walAvedp.js";var v=[`Prop_Torii_Gate`,`Prop_Vending_Machine`,`Prop_Jizo_Shrine`,`Prop_Tea_Pavilion`,`Prop_Shishi_Odoshi`,`Prop_Inari_Shrine`,`Prop_Ema_Board`,`Prop_Onsen_Pool`],ee=11.8,te=-.22,y=4.9,ne=2.1,re=2.4,b=[-12.6,.25,-10.8],x=44,ie=28,ae=9,S=7.45,oe=196,C=[{pos:[-6.4,1.45,12.8],groundY:0,haloRadius:.72,poolRadius:1.85,weight:.34,colorMix:.05,group:0},{pos:[-2,1.45,12.8],groundY:0,haloRadius:.72,poolRadius:1.85,weight:.34,colorMix:.05,group:0},{pos:[-1.2,1.05,9.4],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[6.4,1.05,8.8],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[9.2,1.05,.6],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[11,1.65,-8.8],groundY:.6,haloRadius:.64,poolRadius:1.6,weight:.31,colorMix:.05,group:0},{pos:[13.4,1.65,-8.8],groundY:.6,haloRadius:.64,poolRadius:1.6,weight:.31,colorMix:.05,group:0},{pos:[-9.8,1.05,2],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[-10.4,1.05,-7.8],groundY:0,haloRadius:.62,poolRadius:1.55,weight:.3,colorMix:0,group:0},{pos:[-14.6,1.05,-9.8],groundY:0,haloRadius:.68,poolRadius:1.75,weight:.32,colorMix:.12,group:0},{pos:[3.4,1.15,10.6],groundY:0,haloRadius:.96,poolRadius:2.15,weight:.26,colorMix:.85,group:1},{pos:[13.4,2.35,5.2],groundY:.32,haloRadius:.84,poolRadius:2.05,weight:.36,colorMix:.35,group:0},{pos:[10.8,2.1,-11.6],groundY:.6,haloRadius:.72,poolRadius:1.85,weight:.35,colorMix:.28,group:0},{pos:[13.6,2.1,-11.6],groundY:.6,haloRadius:.72,poolRadius:1.85,weight:.35,colorMix:.28,group:0},{pos:[-11,1.1,10.8],groundY:0,haloRadius:.64,poolRadius:1.6,weight:.3,colorMix:.1,group:0}];function se(e){return e<0?0:e>1?1:e}function ce(e){return Number.isFinite(e)?(e%4+4)%4:2}function le(e,t,n){let r=se((n-e)/(t-e));return r*r*(3-2*r)}function ue(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function de(e,t){let n=t??`/home/`??`/home/`;return`${n.endsWith(`/`)?n:`${n}/`}${e.startsWith(`/`)?e.slice(1):e}`}function w(e){return Array.isArray(e)?e:[e]}function fe(e,t){return w(e.material).some(e=>t(e.name||``))}function pe(e){let t=e.name||``,n=e.parent?.name||``;return t.includes(`Glass`)||n.includes(`Glass`)?!0:fe(e,e=>e===`Mat_JP_Glass_Vending`||e.startsWith(`Mat_JP_Glass`)||e.startsWith(`Mat_Glass_`))}function me(e){let t=e.name||``,n=e.parent?.name||``;return t===`Japan_Koi_Pond_Water`||n===`Japan_Koi_Pond_Water`||t===`Japan_Onsen_Water`||n===`Japan_Onsen_Water`}function he(e,t,n,r){if(r||!(e instanceof s))return e;let i=e.name||``;if(i.includes(`Glass`)||i.includes(`Water`))return e;let a=t.get(e.uuid);if(a)return a;let o=new m({name:e.name,color:e.color.clone(),map:e.map,normalMap:e.normalMap,normalScale:e.normalScale.clone(),normalMapType:e.normalMapType,roughness:e.roughness,roughnessMap:e.roughnessMap,metalness:e.metalness,metalnessMap:e.metalnessMap,aoMap:e.aoMap,aoMapIntensity:e.aoMapIntensity,emissive:e.emissive.clone(),emissiveMap:e.emissiveMap,emissiveIntensity:e.emissiveIntensity,vertexColors:e.vertexColors,side:e.side,alphaTest:e.alphaTest,transparent:e.transparent,opacity:e.opacity,alphaMap:e.alphaMap,depthWrite:e.depthWrite,depthTest:e.depthTest,envMapIntensity:e.envMapIntensity,flatShading:e.flatShading,fog:e.fog,toneMapped:e.toneMapped,forceSinglePass:e.transparent?!0:e.forceSinglePass});return Object.assign(o.userData,e.userData),t.set(e.uuid,o),n.add(e),o}function T(e,t,n){let r=e=>{for(let t of e.children)if(t.name===n)return t;let t=null,r=null;return e.traverse(e=>{r||e.name!==n||(e instanceof l?t||=e:r=e)}),r??t};if(e){let t=r(e);if(t)return t}return r(t)}function E(e,t,n){let r=e?.getObjectByName(n)??t.getObjectByName(n);if(!r)return null;if(r instanceof l)return r;let i=null;return r.traverse(e=>{!i&&e instanceof l&&(i=e)}),i}function ge(e,t){let n=e.name||``,r=`${e.parent?.name||``} ${n} ${t}`;return r.includes(`Crane`)||r.includes(`crane`)?`crane`:r.includes(`Vending`)||r.includes(`vending`)?`vending`:r.includes(`Onsen`)||r.includes(`onsen`)?`onsen`:r.includes(`Lantern`)||r.includes(`Chochin`)||r.includes(`Emissive_JP`)||t.startsWith(`Mat_JP_Emissive`)?`lantern`:null}function _e(e,t){let n=t.toLowerCase();if(n.includes(`bark`)||n.includes(`cedar`)||n.includes(`wood`)||n.includes(`trunk`)||n.includes(`stone`)||n.includes(`basalt`)||n.includes(`gold`)||n.includes(`vermilion`)||n.includes(`cloth`)||n.includes(`tatami`)||n.includes(`hinoki`)||n.includes(`soil`))return null;if(n.includes(`sakura`)||n.includes(`blossom`))return`sakura`;if(n.includes(`maple`)||n.includes(`momiji`))return`maple`;if(n.includes(`bamboo`)||n.includes(`take`))return`bamboo`;if(n.includes(`pine`)||n.includes(`matsu`))return`pine`;let r=e.name||``,i=`${e.parent?.name||``} ${r}`.toLowerCase();if(i.includes(`trunk`)||i.includes(`bark`))return null;if(n.includes(`foliage`)||n.includes(`leaf`)||n===``){if(i.includes(`sakura`)||i.includes(`blossom`))return`sakura`;if(i.includes(`maple`)||i.includes(`momiji`))return`maple`;if(i.includes(`bamboo`)||i.includes(`take`))return`bamboo`;if(i.includes(`pine`)||i.includes(`matsu`))return`pine`}return null}function ve(e,t,n){if(!t.has(e)){t.add(e);for(let t of Object.values(e))t instanceof o&&!n.has(t)&&(n.add(t),t.dispose());e.dispose()}}var ye=`
attribute vec4 aHaloMeta; // x = group (0 lantern, 1 vending), y = radius, z = colorMix, w = modeWeight (>=0 air halo, <0 ground pool)

uniform float uTime;
uniform float uLanternDrive;
uniform float uVendingDrive;
uniform float uMatsuriBoost;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  vUv = uv;
  float groupId = aHaloMeta.x;
  float radius = aHaloMeta.y;
  vColorMix = aHaloMeta.z;
  float signedWeight = aHaloMeta.w;
  vIsPool = signedWeight < 0.0 ? 1.0 : 0.0;
  float weight = abs(signedWeight);

  float baseDrive = groupId > 0.5 ? uVendingDrive : uLanternDrive;
  // Gentle organic candle / washi lantern shimmer (paused in reducedMotion)
  vec3 centerWorld = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float seed = centerWorld.x * 1.7 + centerWorld.z * 2.3;
  float calm = mix(1.0, 0.15, uReducedMotion);
  float flicker = groupId > 0.5
    ? 1.0
    : 1.0 + (0.055 * sin(uTime * 2.7 + seed) + 0.035 * cos(uTime * 4.3 - seed * 1.3)) * calm;

  float festivalBoost = groupId > 0.5 ? 1.0 : (1.0 + uMatsuriBoost * 0.48);
  vIntensity = baseDrive * weight * flicker * festivalBoost;

  if (vIntensity <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  float effRadius = radius * (0.90 + 0.14 * clamp(baseDrive * festivalBoost, 0.0, 1.6));

  if (vIsPool > 0.5) {
    // Horizontal ground-hugging light pool disc on stone/gravel
    vec3 worldPos = centerWorld + vec3(position.x * effRadius, 0.018, position.y * effRadius);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    return;
  }

  // Camera-facing soft lantern glow halo billboard pulled slightly toward camera
  vec3 toCam = cameraPosition - centerWorld;
  float camDist = max(length(toCam), 0.001);
  vec3 viewDir = toCam / camDist;
  vec3 billboardCenter = centerWorld + viewDir * min(0.09, camDist * 0.12);
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 worldPos = billboardCenter + (camRight * position.x + camUp * position.y) * effRadius;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,be=`
uniform vec3 uWarmLantern;
uniform vec3 uFestivalCoral;
uniform vec3 uVendingGlow;
uniform float uMatsuriBoost;

varying vec2 vUv;
varying float vIntensity;
varying float vColorMix;
varying float vIsPool;

void main() {
  if (vIntensity <= 0.002) discard;

  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 >= 1.0) discard;

  float edgeFeather = smoothstep(1.0, 0.36, r2);
  float radial = vIsPool > 0.5
    ? exp(-r2 * 3.1) * edgeFeather * 0.72
    : (exp(-r2 * 6.2) * 0.58 + exp(-r2 * 2.2) * 0.42) * edgeFeather;

  float alpha = min(vIsPool > 0.5 ? 0.36 : 0.48, radial * vIntensity);
  if (alpha <= 0.001) discard;

  vec3 lanternCol = mix(uWarmLantern, uFestivalCoral, clamp(vColorMix * 0.55 + uMatsuriBoost * 0.38, 0.0, 1.0));
  vec3 col = mix(lanternCol, uVendingGlow, smoothstep(0.60, 0.95, vColorMix));

  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function xe(){let e=C.length*2,n=new i(1,1),o=new Float32Array(e*4),s=new a(o,4);n.setAttribute(`aHaloMeta`,s);let c={uTime:{value:0},uLanternDrive:{value:1},uVendingDrive:{value:1},uMatsuriBoost:{value:0},uReducedMotion:{value:0},uWarmLantern:{value:new d(`#ffb860`)},uFestivalCoral:{value:new d(`#ff7a3c`)},uVendingGlow:{value:new d(`#dff2ff`)}},l=new r({name:`Mat_JP_Glow_Halos`,vertexShader:ye,fragmentShader:be,uniforms:c,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,side:2,toneMapped:!0}),u=new t(n,l,e);u.name=`Japan_Glow_Halos`,u.castShadow=!1,u.receiveShadow=!1,u.frustumCulled=!1,u.renderOrder=4;let f=new h,p=0;for(let e=0;e<C.length;e++){let t=C[e];f.position.set(t.pos[0],t.pos[1],t.pos[2]),f.rotation.set(0,0,0),f.scale.set(1,1,1),f.updateMatrix(),u.setMatrixAt(p,f.matrix),o[p*4]=t.group,o[p*4+1]=t.haloRadius,o[p*4+2]=t.colorMix,o[p*4+3]=t.weight,p+=1,f.position.set(t.pos[0],t.groundY,t.pos[2]),f.updateMatrix(),u.setMatrixAt(p,f.matrix),o[p*4]=t.group,o[p*4+1]=t.poolRadius,o[p*4+2]=t.colorMix,o[p*4+3]=-(t.weight*.65),p+=1}return u.count=p,u.instanceMatrix.needsUpdate=!0,s.needsUpdate=!0,{mesh:u,uniforms:c,dispose:()=>{n.dispose(),l.dispose()}}}var D=`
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
`;function Se(){let e={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uLanternDrive:{value:1},uMatsuriBoost:{value:0},uReducedMotion:{value:0}};return{material:new r({name:`Mat_JP_Koi_Pond_Water_Shader`,uniforms:e,vertexShader:`
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uLanternDrive;
      uniform float uMatsuriBoost;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        float calm = mix(1.0, 0.16, uReducedMotion);
        float t = uTime * calm;

        // Normalized pond coordinates relative to pond center [12.1, 4.8] & approximate UV
        vec2 pondLocal = (vWorldPos.xz - vec2(12.1, 4.8)) / vec2(3.3, 3.8);
        float edgeDist = clamp(length(pondLocal), 0.0, 1.15);

        // Twin concentric gentle ripples (bridge arch & koi swim zone) + capillary wavelets
        vec2 rCenterA = vWorldPos.xz - vec2(11.4, 4.6);
        vec2 rCenterB = vWorldPos.xz - vec2(12.6, 5.7);
        float dA = length(rCenterA);
        float dB = length(rCenterB);

        float ringA = sin(dA * 7.8 - t * 1.85) * exp(-dA * 0.34);
        float ringB = sin(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38);

        vec2 dir1 = vec2(0.84, 0.54);
        vec2 dir2 = vec2(-0.58, 0.81);
        float w1 = dot(vWorldPos.xz, dir1) * 6.5 + t * 1.15;
        float w2 = dot(vWorldPos.xz, dir2) * 8.2 - t * 1.42;

        vec2 slope = (
          (rCenterA / max(dA, 0.04)) * (cos(dA * 7.8 - t * 1.85) * exp(-dA * 0.34) * 0.042)
          + (rCenterB / max(dB, 0.04)) * (cos(dB * 9.2 - t * 2.15 + 1.4) * exp(-dB * 0.38) * 0.036)
          + dir1 * (cos(w1) * 0.026)
          + dir2 * (cos(w2) * 0.022)
        ) * calm;

        vec3 baseN = normalize(vWorldNormal);
        vec3 N = normalize(baseN + vec3(-slope.x, 0.0, slope.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.4);
        float schlick = 0.05 + 0.95 * fresnel;

        // Sleek dark reflective pond water + subtle depth vignette
        float depthVignette = smoothstep(0.15, 0.98, edgeDist);
        vec3 nightDeep = vec3(0.015, 0.038, 0.052);
        vec3 dayDeep = vec3(0.034, 0.095, 0.112);
        vec3 shallowEdge = mix(vec3(0.032, 0.064, 0.072), vec3(0.078, 0.155, 0.152), uDayFactor);
        vec3 bodyCol = mix(mix(nightDeep, dayDeep, uDayFactor), shallowEdge, depthVignette * 0.55);

        // Sky / twilight reflection
        vec3 nightSky = vec3(0.085, 0.145, 0.245);
        vec3 daySky = vec3(0.36, 0.52, 0.68);
        vec3 skyRefl = mix(nightSky, daySky, uDayFactor);
        skyRefl = mix(skyRefl, skyRefl * vec3(0.95, 1.0, 1.08), uWinterWeight * 0.4);

        // Warm amber specular glints from Tea Pavilion Chochin [13.4, 2.35, 5.2] & Path Lantern [9.2, 1.05, 0.6]
        vec3 lanternPosA = vec3(13.4, 2.35, 5.2);
        vec3 lanternDirA = normalize(lanternPosA - vWorldPos);
        float specA = pow(max(dot(N, normalize(lanternDirA + V)), 0.0001), 46.0);
        float distAttenA = exp(-length(lanternPosA.xz - vWorldPos.xz) * 0.28);

        vec3 lanternPosB = vec3(9.2, 1.05, 0.6);
        vec3 lanternDirB = normalize(lanternPosB - vWorldPos);
        float specB = pow(max(dot(N, normalize(lanternDirB + V)), 0.0001), 54.0);
        float distAttenB = exp(-length(lanternPosB.xz - vWorldPos.xz) * 0.34);

        vec3 moonSunDir = normalize(mix(vec3(-0.35, 0.72, -0.58), vec3(0.45, 0.80, 0.35), uDayFactor));
        float skySpec = pow(max(dot(N, normalize(moonSunDir + V)), 0.0001), 72.0) * (0.20 + 0.36 * uDayFactor);

        vec3 amberGlintCol = mix(vec3(1.18, 0.64, 0.22), vec3(1.25, 0.48, 0.16), uMatsuriBoost * 0.5);
        float lanternStrength = uLanternDrive * (0.65 + 0.45 * uMatsuriBoost);
        vec3 lanternGlints = amberGlintCol * (specA * distAttenA * 0.95 + specB * distAttenB * 0.72) * lanternStrength;

        // Subtle animated caustic shimmer along ripple crests
        float crest = pow(clamp(0.5 + 0.5 * (ringA + ringB) * 0.65, 0.0, 1.0), 3.0);
        vec3 finalCol = mix(bodyCol, skyRefl, schlick * 0.52)
          + skyRefl * (skySpec + crest * 0.04)
          + lanternGlints;
        finalCol *= (1.0 - 0.25 * smoothstep(0.86, 1.05, edgeDist));
        finalCol = min(finalCol, vec3(1.28, 1.08, 0.96));

        // Translucent enough looking down so swimming Koi_Fish_0..4 at Y=-0.22 read cleanly beneath Y=-0.16!
        float alpha = clamp(mix(0.46, 0.84, schlick) + depthVignette * 0.14, 0.44, 0.88);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:e}}function Ce(){let e={uTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uOnsenSteaming:{value:1},uReducedMotion:{value:0}};return{material:new r({name:`Mat_JP_Onsen_Water_Shader`,uniforms:e,vertexShader:`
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
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uWinterWeight;
      uniform float uOnsenSteaming;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      ${D}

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

        // Milky turquoise-jade geothermal hot spring (nigori-yu)
        vec3 jadeDeep = mix(vec3(0.065, 0.22, 0.23), vec3(0.11, 0.34, 0.34), uDayFactor);
        vec3 turquoiseMilky = mix(vec3(0.18, 0.48, 0.46), vec3(0.32, 0.66, 0.62), uDayFactor);
        vec3 steamCream = vec3(0.56, 0.78, 0.75);

        vec3 waterCol = mix(jadeDeep, turquoiseMilky, smoothstep(0.25, 0.82, mineralSwirl));
        waterCol = mix(waterCol, steamCream, smoothstep(0.66, 0.94, mineralSwirl) * 0.42 * activity);

        // Glowing submerged amber/teal rim around boulder shelf
        float rimBand = smoothstep(0.42, 0.80, dist) * (1.0 - smoothstep(0.85, 1.08, dist));
        float pulse = 0.88 + 0.12 * sin(t * 1.3);
        vec3 tealSubGlow = vec3(0.18, 0.78, 0.72) * rimBand * 0.52 * activity * pulse;
        vec3 amberSubGlow = vec3(1.02, 0.58, 0.18) * (exp(-dist * dist * 2.2) * 0.30 + rimBand * 0.38) * activity * pulse * (1.0 - 0.45 * uDayFactor);

        // Specular & cool sky sheen
        vec3 skyRefl = mix(vec3(0.20, 0.34, 0.46), vec3(0.52, 0.70, 0.82), uDayFactor);
        vec3 lightDir = normalize(mix(vec3(-0.32, 0.75, -0.52), vec3(0.42, 0.82, 0.36), uDayFactor));
        float spec = pow(max(dot(N, normalize(lightDir + V)), 0.0001), 64.0) * (0.22 + 0.28 * uDayFactor);

        vec3 finalCol = mix(waterCol + tealSubGlow + amberSubGlow, skyRefl, fresnel * 0.38)
          + skyRefl * (spec + max(spoutRipples, 0.0) * 0.08);
        finalCol *= (1.0 - 0.28 * smoothstep(0.86, 1.06, dist));
        finalCol = min(finalCol, vec3(1.22, 1.12, 1.06));

        float alpha = clamp(mix(0.76, 0.94, fresnel) + smoothstep(0.6, 0.95, mineralSwirl) * 0.06, 0.74, 0.96);
        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:0,toneMapped:!0}),uniforms:e}}function we(t){let i=ue(742913),a=new u,o=new Float32Array(132),s=new Float32Array(176),l=new Float32Array(176);for(let e=0;e<x;e++){let t=e/x*Math.PI*2+(i()-.5)*.45,n=Math.sqrt(i())*1.45,r=Math.cos(t)*n*1.15,a=Math.sin(t)*n*.92;o[e*3]=0,o[e*3+1]=0,o[e*3+2]=0,s[e*4]=(e+i()*.8)/x,s[e*4+1]=.14+i()*.08,s[e*4+2]=44+i()*28,s[e*4+3]=i()*Math.PI*2,l[e*4]=r,l[e*4+1]=a,l[e*4+2]=.14+i()*.14,l[e*4+3]=i()*Math.PI*2}a.setAttribute(`position`,new c(o,3)),a.setAttribute(`aSteam`,new c(s,4)),a.setAttribute(`aSpawn`,new c(l,4)),a.setDrawRange(0,t?ie:x),a.boundingSphere=new n(new f(0,.85,0),3.6);let d={uMotionTime:{value:0},uDayFactor:{value:0},uWinterWeight:{value:0},uSteamBoost:{value:1},uOnsenSteaming:{value:1},uReducedMotion:{value:0},uPixelRatio:{value:typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1}},p=new r({name:`Mat_JP_Onsen_Steam_Points`,uniforms:d,vertexShader:`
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

      ${D}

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
    `,transparent:!0,depthWrite:!1,blending:1,toneMapped:!0}),m=new e(a,p);return m.name=`Japan_Onsen_Steam`,m.position.set(b[0],b[1],b[2]),m.renderOrder=12,m.frustumCulled=!1,{points:m,geometry:a,material:p,uniforms:d}}var Te=new d(`#ffb8cf`),Ee=new d(`#74ae6e`),De=new d(`#de6138`),Oe=new d(`#cbd7e6`),ke=new d(`#95c26c`),Ae=new d(`#3b7644`),je=new d(`#d83f20`),Me=new d(`#9aa8b8`),Ne=new d(`#5a8846`),Pe=new d(`#477139`),Fe=new d(`#52683a`),Ie=new d(`#647f76`),Le=new d(`#355e3c`),Re=new d(`#284c31`),ze=new d(`#24422c`),Be=new d(`#486862`),O=new d,Ve=new f,k=new p,A=new f;function j(e,t,n,r,i,a){let o=e-Math.floor(e),s=o*o*(3-2*o);return e<1?a.lerpColors(t,n,s):e<2?a.lerpColors(n,r,s):e<3?a.lerpColors(r,i,s):a.lerpColors(i,t,s)}async function He(e,t,n,r){if(t)try{return{gltf:await e.loadAsync(n),variant:`mobile`}}catch{}try{return{gltf:await e.loadAsync(r),variant:`desktop`}}catch{return null}}async function Ue(e,t){let n=t?.qualityMode===`eco`||t?.qualityMode===void 0&&t?.isMobile===!0,r=de(`models/japan_sanctuary_mobile.glb`,e),i=de(`models/japan_sanctuary.glb`,e),a=null;try{await _.ready;let e=new g;e.setMeshoptDecoder(_),a=await He(e,n,r,i)}catch{return null}if(!a)return null;let{gltf:o,variant:s}=a,c=o.scene;c.name=`Japan_Sanctuary_Root`,c.updateMatrixWorld(!0);let u={},d=new Set;for(let e of v){let t=c.getObjectByName(e);t&&(u[e]=t,d.add(t))}let p=c.getObjectByName(`Col_Japan_Floors`)??null,h=c.getObjectByName(`Col_Japan_Blockers`)??null,b=c.getObjectByName(`Japan_Foliage`)??null,C=c.getObjectByName(`Japan_Dynamic`)??null,ue=c.getObjectByName(`Japan_Water`)??null,fe=c.getObjectByName(`Japan_Emissive`)??null;p&&(p.visible=!1),h&&(h.visible=!1);let ye=[],be=[],D=new Set,Ue=new Set,We=new Map,M=new Set,Ge=[],Ke=new Map,qe=[],Je=new Set,N=[],P=(e,t)=>{if(!t)return!1;let n=e;for(;n;){if(n===t)return!0;n=n.parent}return!1},Ye=e=>{let t=e;for(;t;){if(d.has(t))return!0;t=t.parent}return!1};c.traverse(e=>{if(!(e instanceof l))return;let t=e.name||``,r=e.parent?.name||``,i=P(e,p)||t.startsWith(`Col_Japan_Floor`)||r.startsWith(`Col_Japan_Floor`),a=P(e,h)||t.startsWith(`Col_Japan_Blocker`)||r.startsWith(`Col_Japan_Blocker`);if(i||a){e.visible=!1,e.castShadow=!1,e.receiveShadow=!1,i&&!D.has(e)?(D.add(e),ye.push(e)):a&&!Ue.has(e)&&(Ue.add(e),be.push(e));return}let o=pe(e),s=me(e);if(!o&&!s){if(Array.isArray(e.material)){let t=!1,n=e.material.map(e=>{let n=he(e,We,M,!1);return n!==e&&(t=!0),n});t&&(e.material=n)}else if(e.material){let t=he(e.material,We,M,!1);t!==e.material&&(e.material=t)}}if(s){e.castShadow=!1,e.receiveShadow=!1;return}if(o){e.castShadow=!1,e.receiveShadow=!0,e.renderOrder=2;for(let t of w(e.material))t.transparent=!0,t.depthWrite=!1,t.forceSinglePass=!0,t instanceof m&&t.name.includes(`Glass_Vending`)&&(t.vertexColors=!1,t.side=0,e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));return}let c=P(e,fe),u=P(e,C),d=t.startsWith(`Collectible_Crane_`)||r.startsWith(`Collectible_Crane_`),f=t.startsWith(`Koi_Fish_`)||r.startsWith(`Koi_Fish_`),g=!1,_=w(e.material),v=[],ee=!1;for(let t=0;t<_.length;t++){let r=_[t],i=r.name||``,a=ge(e,i);if(a!==null&&r instanceof m&&(c||d||i.startsWith(`Mat_JP_Emissive`)||r.emissiveIntensity>.25)){g=!0;let e=`${a}::${r.uuid}`,t=Ke.get(e);t||(t=r.clone(),t.name=`${r.name||`Mat_JP_Emissive`}__${a}`,t.toneMapped=n,Ke.set(e,t),Ge.push({material:t,bucket:a,baseColor:t.emissive.clone(),baseIntensity:Math.max(.6,t.emissiveIntensity||1)})),v.push(t),t!==r&&(ee=!0)}else v.push(r)}if(ee&&(e.material=Array.isArray(e.material)?v:v[0]),g||c||d||f){e.castShadow=!1,e.receiveShadow=!0;for(let t of w(e.material))t.transparent&&(t.forceSinglePass=!0);return}let te=P(e,b);for(let t of w(e.material)){if(!(t instanceof m))continue;(t.name.includes(`Detail_Atlas`)||t.name.includes(`Sanctuary_Art`))&&t.map&&!t.emissiveMap&&(t.emissiveMap=t.map,t.emissive.setHex(0),t.emissiveIntensity=0),t.name.includes(`Gold_Brass`)&&t.vertexColors&&(t.vertexColors=!1,t.color.setHex(0xcfa24a),e.geometry&&e.geometry.getAttribute(`color`)&&e.geometry.deleteAttribute(`color`));let n=_e(e,t.name||``);n&&!Je.has(t)&&(Je.add(t),qe.push({material:t,bucket:n})),te&&t.alphaTest>0&&(t.side=2)}let y=`${r} ${t}`;if(e.castShadow=!(y.includes(`Plinth`)||y.includes(`Terrain`)||y.includes(`Ground`)||y.includes(`Gravel`)||y.includes(`Karesansui`)||y.includes(`Stepping`)||y.includes(`Tobi`)||y.includes(`Pebble`)||y.includes(`Moss`)||y.includes(`Basin`)),e.receiveShadow=!0,!u&&!Ye(e)&&!y.includes(`Japan_Arch_Bridge`)&&!y.includes(`Bridge`)&&!y.includes(`Plinth`)&&!y.includes(`Terrain`)&&!y.includes(`Ground`)&&!y.includes(`Stair`)&&!y.includes(`Terrace`)){let t=e.geometry;if(t&&(t.boundingBox||t.computeBoundingBox(),t.boundingBox&&!t.boundingBox.isEmpty())){k.copy(t.boundingBox).applyMatrix4(e.matrixWorld),k.getCenter(A);let n=k.max.x-k.min.x,r=k.max.z-k.min.z;(te||n<4.5&&r<4.5)&&N.push({mesh:e,cx:A.x,cy:A.y,cz:A.z,culled:!1})}}});for(let e of M)e.dispose();M.clear();let F=E(ue??void 0,c,`Japan_Koi_Pond_Water`),I=Se();F&&(F.material=I.material,F.castShadow=!1,F.receiveShadow=!1,F.renderOrder=2);let L=E(ue??void 0,c,`Japan_Onsen_Water`),R=Ce();L&&(L.material=R.material,L.castShadow=!1,L.receiveShadow=!1,L.renderOrder=2);let z=xe();c.add(z.mesh);let B=we(n);c.add(B.points);let Xe=E(u.Prop_Vending_Machine,c,`Vending_Showcase_Glass`),Ze=E(fe??void 0,c,`Emissive_JP_Onsen_Glow`),V=[];for(let e=0;e<5;e++){let t=T(C??void 0,c,`Koi_Fish_${e}`);if(!t)continue;let n=null;if(t.parent&&t.parent!==c){t.parent.updateMatrixWorld(!0);let e=t.parent.matrixWorld.elements;(e[12]!==0||e[13]!==0||e[14]!==0||e[0]!==1||e[5]!==1||e[10]!==1)&&(n=t.parent.matrixWorld.clone().invert())}t.rotation.order=`YXZ`,V.push({node:t,parentInv:n,phaseOffset:e/5*Math.PI*2,speed:.34+e*.045,rxScale:.56+e%3*.19,rzScale:.62+(e+1)%3*.16,figureEightMix:e%2==0?.32:.14,baseY:te-e%3*.015,swimWiggleFreq:7.2+e*.7})}let H=T(u.Prop_Shishi_Odoshi,c,`Shishi_Arm_Pivot`),Qe=`x`,$e=0,et=0;if(H){$e=H.rotation.x,et=H.rotation.z;let e=0,t=0;H.traverse(n=>{if(n instanceof l&&n.geometry){n.geometry.boundingBox||n.geometry.computeBoundingBox();let r=n.geometry.boundingBox;r&&!r.isEmpty()&&(e=Math.max(e,r.max.x-r.min.x),t=Math.max(t,r.max.z-r.min.z))}}),(e>0||t>0)&&(Qe=t>=e?`x`:`z`)}let U=T(u.Prop_Inari_Shrine,c,`Shrine_Suzu_Pivot`),tt=U?U.rotation.x:0,nt=U?U.rotation.z:0,W=[],rt=[],G=new f;for(let e=0;e<8;e++){let t=T(C??void 0,c,`Collectible_Crane_${e}`);t&&(t.getWorldPosition(G),Number.isFinite(G.x)&&Number.isFinite(G.z)&&rt.push([G.x,G.y,G.z]),W.push({index:e,node:t}))}W.length;let it=!1,K=0,q=0,at=0,J=0,Y=0,X=0,Z=1,Q=0,$=1,ot=-999,st=null,ct=null,lt=!1;return{root:c,assetVariant:s,props:u,floorColliderMeshes:ye,blockerColliderMeshes:be,cranePositions:rt,triggerSuzuBell:()=>{Y=1,X=.04},triggerShishiClack:()=>{J=S},triggerCraneBurst:e=>{},update:e=>{let t=0;if(!it)it=!0,K=e.time,q=e.time,at=e.time,Z=+!!e.lanternsLit,Q=+!!e.matsuriFestival,$=+!!e.onsenSteaming,e.dt>0&&(t=Math.min(e.dt,.1));else{let n=e.dt>0?e.dt:Math.max(0,e.time-K);t=Math.min(Math.max(n,0),.1),K=e.time}let n=e.reducedMotion?.15:1;q+=t*n;let r=se(e.dayFactor),i=ce(e.seasonValue),a=i<2?0:i<=3?le(2.15,2.95,i):1-le(3.05,3.88,i),o=i>=1&&i<=3?1-Math.min(1,Math.abs(i-2)):0,s=e.viewMode===`isometric`;for(let e=0;e<V.length;e++){let t=V[e].node;t.visible===s&&(t.visible=!s)}U&&U.visible===s&&(U.visible=!s),H&&H.visible===s&&(H.visible=!s),Xe&&Xe.visible===s&&(Xe.visible=!s),Ze&&Ze.visible===s&&(Ze.visible=!s);let c=e.viewMode===`interior`&&Math.abs(e.playerPos[0])<4.5&&e.playerPos[2]>-3.4&&e.playerPos[2]<2.2;if(c){lt=!0;let t=e.playerPos[0],n=e.playerPos[1],r=e.playerPos[2];for(let e=0;e<N.length;e++){let i=N[e],a=i.cx-t,o=i.cy-n,s=i.cz-r,c=a*a+o*o+s*s>oe;i.culled!==c&&(i.culled=c,i.mesh.visible=!c)}}else if(lt){lt=!1;for(let e=0;e<N.length;e++){let t=N[e];t.culled&&(t.culled=!1,t.mesh.visible=!0)}}let l=+!!e.lanternsLit,u=+!!e.matsuriFestival,d=+!!e.onsenSteaming;if(t>0){let e=1-Math.exp(-t*5);Z+=(l-Z)*e,Q+=(u-Q)*e,$+=(d-$)*e}else Z=l,Q=u,$=d;let f=1-.72*r,p=Z*f,m=.24+.86*(1-r);z.uniforms.uTime.value=q,z.uniforms.uLanternDrive.value=p,z.uniforms.uVendingDrive.value=m,z.uniforms.uMatsuriBoost.value=Q,z.uniforms.uReducedMotion.value=+!!e.reducedMotion,z.mesh.visible=p>.004||m>.004;let h=st!==e.singlePass;st=e.singlePass;let g=e.singlePass?.92:1.75;for(let t=0;t<Ge.length;t++){let n=Ge[t],i=n.material.emissiveMap!==null;if(h&&(n.material.toneMapped=i?!0:e.singlePass),i){let t=.65+.55*(1-r),i=e.singlePass?1.05:1.28;if(n.bucket===`vending`)n.material.emissiveIntensity=Math.min(i,t*1.12);else{let e=Z*(1+.22*Q);n.material.emissiveIntensity=Math.min(i,Math.max(.28,e*t*1.15))}}else if(n.bucket===`lantern`){let e=Z*(.28+.85*(1-r))*(1+.35*Q);n.material.emissiveIntensity=n.baseIntensity*e*g}else if(n.bucket===`vending`){let t=.55+.65*(1-r);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.88:1.35)}else if(n.bucket===`onsen`){let e=.88+.12*Math.sin(q*1.4);n.material.emissiveIntensity=n.baseIntensity*$*e*(.55+.65*(1-r))*g}else{let t=.82+.18*Math.sin(q*2.6);n.material.emissiveIntensity=n.baseIntensity*t*(e.singlePass?.95:1.45)}}I.uniforms.uTime.value=q,I.uniforms.uDayFactor.value=r,I.uniforms.uWinterWeight.value=a,I.uniforms.uLanternDrive.value=Z*(.4+.75*(1-r)),I.uniforms.uMatsuriBoost.value=Q,I.uniforms.uReducedMotion.value=+!!e.reducedMotion,R.uniforms.uTime.value=q,R.uniforms.uDayFactor.value=r,R.uniforms.uWinterWeight.value=a,R.uniforms.uOnsenSteaming.value=$,R.uniforms.uReducedMotion.value=+!!e.reducedMotion,ct!==e.isMobile&&(ct=e.isMobile,B.geometry.setDrawRange(0,e.isMobile?ie:x)),c||(at+=t*n);let _=1+.45*a+.2*o;if(B.uniforms.uMotionTime.value=at,B.uniforms.uDayFactor.value=r,B.uniforms.uWinterWeight.value=a,B.uniforms.uSteamBoost.value=_,B.uniforms.uOnsenSteaming.value=$,B.uniforms.uReducedMotion.value=+!!e.reducedMotion,B.uniforms.uPixelRatio.value=typeof window<`u`?Math.min(window.devicePixelRatio||1,1.5):1,B.points.visible=$>.004,Math.abs(i-ot)>.002){ot=i;for(let e=0;e<qe.length;e++){let t=qe[e];t.bucket===`sakura`?j(i,Te,Ee,De,Oe,O):t.bucket===`maple`?j(i,ke,Ae,je,Me,O):t.bucket===`bamboo`?j(i,Ne,Pe,Fe,Ie,O):j(i,Le,Re,ze,Be,O),t.material.color.copy(O)}}if(H){J=(J+t)%ae;let e=0;if(J<S)e=-.18+J/S*.34;else{let t=se((J-S)/1.5499999999999998);if(t<.2){let n=t/.2;e=.16+n*n*.44}else if(t<.45){let n=(t-.2)/.25;e=.6-.84*Math.sin(n*Math.PI*.5)}else{let n=(t-.45)/.55,r=Math.exp(-n*5.2)*Math.sin(n*Math.PI*3.5)*.14;e=-.24+n*.06+r}}Qe===`x`?H.rotation.x=$e+e:H.rotation.z=et+e}if(U&&Y>.001){X+=t,Y*=Math.exp(-t*2.35);let e=Y*.42*Math.sin(X*11.5),n=Y*.14*Math.cos(X*8.4);U.rotation.x=tt+e,U.rotation.z=nt+n,Y<=.001&&(Y=0,U.rotation.x=tt,U.rotation.z=nt)}if(!c)for(let e=0;e<V.length;e++){let t=V[e],n=q*t.speed+t.phaseOffset,r=ne*t.rxScale,i=re*t.rzScale,a=t.figureEightMix,o=Math.sin(n),s=Math.cos(n),c=Math.sin(n*2),l=Math.cos(n*2),u=ee+r*o,d=y+i*((1-a)*s+a*c),f=t.baseY+Math.sin(q*1.4+t.phaseOffset)*.012,p=r*s,m=i*(-(1-a)*o+a*2*l),h=Math.atan2(p,m),g=Math.sin(q*t.swimWiggleFreq+t.phaseOffset)*.14;t.parentInv?(Ve.set(u,f,d).applyMatrix4(t.parentInv),t.node.position.copy(Ve)):t.node.position.set(u,f,d),t.node.rotation.y=h+g,t.node.rotation.z=g*.35}if(W.length>0&&e.collectedCranes&&e.collectedCranes.length>0)for(let e=0;e<W.length;e++){let t=W[e];t.node.visible=!0}},dispose:()=>{let e=new Set,t=new Set,n=new Set;c.remove(z.mesh),c.remove(B.points),z.dispose(),I.material.dispose(),R.material.dispose(),B.geometry.dispose(),B.material.dispose(),c.traverse(r=>{if(r instanceof l){r.geometry&&!e.has(r.geometry)&&(e.add(r.geometry),r.geometry.dispose());for(let e of w(r.material))ve(e,t,n)}})}}}export{Ue as t};