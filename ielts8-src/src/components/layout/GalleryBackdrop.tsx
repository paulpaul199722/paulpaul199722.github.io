import { useEffect, useRef, useState } from 'react';

export type GalleryChapter =
  | 'home'
  | 'study'
  | 'vocab'
  | 'sunday'
  | 'dashboard'
  | 'complete';

export interface GalleryBackdropProps {
  chapter: GalleryChapter;
  theme: 'light' | 'dark';
  className?: string;
}

export interface GalleryBackdropDiagnostics {
  chapter: GalleryChapter;
  theme: 'light' | 'dark';
  mode: 'webgl2' | 'fallback';
  isSleeping: boolean;
  calls: number;
  triangles: number;
  dpr: number;
  renderCount: number;
}

declare global {
  interface Window {
    __IELTS8_BG_DIAG__?: () => GalleryBackdropDiagnostics;
  }
}

type Vec3 = readonly [number, number, number];

const DEG = Math.PI / 180;
const TAN_HALF_FOV = Math.tan(17 * DEG);
const SETTLE_CEILING_MS = 1050;
const EPS = 5e-4;
const CHAPTER_OMEGA = 11.5;
const POINTER_OMEGA = 8.5;
const THEME_OMEGA = 14.0;
const MAX_PX_YAW = 4.0 * DEG;
const MAX_PX_PITCH = 2.0 * DEG;
const SPRING_COUNT = 22;
const I_TR = 16;
const I_THEME = 19;
const I_PX = 20;
const I_PY = 21;

const SAGE_L: Vec3 = [0.271, 0.4, 0.341];
const SAGE_D: Vec3 = [0.486, 0.639, 0.565];
const DONE_L: Vec3 = [0.184, 0.38, 0.302];
const DONE_D: Vec3 = [0.475, 0.749, 0.631];
const SUN_L: Vec3 = [0.357, 0.42, 0.384];
const SUN_D: Vec3 = [0.545, 0.639, 0.592];

const PRESETS: Record<GalleryChapter, { v: readonly number[]; tl: Vec3; td: Vec3 }> = {
  home: { v: [34 * DEG, 0.38, 0.5, 0, 14.5, 0.016, 0.17, 0.56, -0.1, 0.03, 5.65, 0.05, 0.94, 0.9, 0.48, 0], tl: SAGE_L, td: SAGE_D },
  complete: { v: [29 * DEG, 0.44, 0.54, 0.24, 13.5, 0.017, 0.24, 0.54, -0.08, 0.04, 5.55, 0.12, 0.96, 0.94, 0.45, 0], tl: DONE_L, td: DONE_D },
  study: { v: [40 * DEG, 0.34, 0.24, 0, 12.5, 0.022, 0.1, 0.88, -0.16, 0.02, 6.05, -0.04, 0.8, 0.46, 0.82, 1], tl: SAGE_L, td: SAGE_D },
  vocab: { v: [36 * DEG, 0.36, 0.28, 0, 16, 0.02, 0.12, 0.84, -0.14, 0.02, 5.95, 0.02, 0.84, 0.52, 0.78, 1], tl: SAGE_L, td: SAGE_D },
  sunday: { v: [26 * DEG, 0.4, 0.26, 0.08, 11.5, 0.021, 0.11, 0.86, -0.12, 0.03, 6, 0.06, 0.82, 0.48, 0.8, 1], tl: SUN_L, td: SUN_D },
  dashboard: { v: [44 * DEG, 0.38, 0.3, 0, 18.5, 0.018, 0.13, 0.82, -0.15, 0.04, 5.9, -0.08, 0.85, 0.54, 0.76, 1], tl: SAGE_L, td: SAGE_D },
};

const BLADES: readonly (readonly [number, number, number, number, number, number])[] = [
  [0.34, 2.74, -1.0, -0.08, 0.92, -0.08],
  [0.22, 2.94, -0.71, 0.04, 1.12, 0.04],
  [0.31, 2.54, -0.43, -0.14, 0.98, -0.03],
  [0.39, 2.86, -0.14, -0.02, 0.88, 0.02],
  [0.25, 2.4, 0.14, -0.16, 1.08, 0.06],
  [0.31, 2.38, 0.43, -0.22, 0.96, -0.05],
  [0.23, 2.02, 0.71, -0.32, 1.14, 0.09],
  [0.33, 2.16, 1.0, -0.28, 0.94, -0.04],
];

const N_BLADES = BLADES.length;
const FADE_CLS = 'transition-opacity duration-[420ms] ease-[var(--ease-out)] motion-reduce:transition-none';

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function safeMql(q: string): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try {
    return window.matchMedia(q);
  } catch {
    return null;
  }
}

function canAttemptWebGL2(stage: HTMLElement): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (stage.getClientRects().length === 0) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return false;
  return !safeMql('(prefers-reduced-data: reduce)')?.matches && !safeMql('(forced-colors: active)')?.matches;
}

const VERT_SRC = `#version 300 es
layout(location=0)in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

// uP[0]=(res.xy,asp,dark) uP[1]=(lAng,shW,shad,warm) uP[2]=(tintA,mob,flute,frost)
// uP[3]=(opac,veil,foc,tan) uP[4]=(lShf.xy,par.xy)
const FRAG_SRC = `#version 300 es
precision highp float;
uniform vec4 uP[5],uBP[${N_BLADES}],uBS[${N_BLADES}],uBM[${N_BLADES}],uBW[${N_BLADES}];
uniform vec3 uTint,uCP,uCR,uCU,uCF;
out vec4 fragColor;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h21(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.45);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
struct GS{vec3 c;float s,t;};
GS field(vec2 uv,float fb){
float asp=uP[0].z,dk=uP[0].w,la=uP[1].x,sw=uP[1].y,shd=uP[1].z,wm=uP[1].w,mob=uP[2].y,foc=uP[3].z;
vec2 p=(uv-.5)*vec2(asp,1.),anc=mix(vec2(mix(.27,.42,foc)*min(asp,1.85),.03),vec2(.1,.24),mob);
vec2 q=p-anc+uP[4].xy+vec2(-uP[4].z*.03,uP[4].w*.022);
float ca=cos(la),sa=sin(la),al=q.x*ca+q.y*sa,ac=-q.x*sa+q.y*ca,pen=mix(.018,.098,clamp(.55-al*.72,0.,1.))+fb;
float ap=1.-smoothstep(sw-pen,sw+pen,abs(ac)),m1=smoothstep(.046,.046+pen*.85,abs(ac-.115)),m2=smoothstep(.034,.034+pen*.85,abs(ac+.165)),lf=smoothstep(-.92,.56,al);
float tc=mix(smoothstep(mix(-.18,.1,foc),mix(.32,.56,foc),p.x),smoothstep(mix(-.18,.05,foc),.34,p.y),mob);
float sh=ap*(.14+.86*m1*m2)*lf*mix(.2,1.,tc),pl=((vn(vec2(p.x*6.,p.y*.7))-.5)*.014+(vn(p*26.)-.5)*.015+(vn(p*74.)-.5)*.007)*mix(.45,1.,tc);
float rd=clamp(1.-length(p-anc*.45)*.3,0.,1.),ls=ap*(1.-m1*m2)*lf*tc;
vec3 lS=vec3(.545,.545,.53),lB=vec3(1.092,1.092,1.032),lSun=mix(vec3(1.585,1.58,1.52),vec3(1.645,1.595,1.46),wm);
vec3 cL=mix(mix(mix(lS,lB,.52+.48*rd+pl),lS*1.1,ls*(.44+.3*shd)),lSun,sh*(.58+.28*shd));
vec3 cD=mix(vec3(.0074,.008,.0088),vec3(.011,.0118,.013),.48+.52*rd+pl*.22)+mix(vec3(.056,.062,.068),vec3(.064,.074,.068),wm)*sh*(.68+.54*shd);
return GS(mix(cL,cD,dk),sh,tc);
}
vec3 aces(vec3 c){
const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
vec3 v=I*(c*(1.04/.6));return clamp(O*((v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081)),0.,1.);
}
void main(){
vec2 res=uP[0].xy,uv=gl_FragCoord.xy/res;
float asp=uP[0].z,dk=uP[0].w,la=uP[1].x,shd=uP[1].z,tA=uP[2].x,mob=uP[2].y,fl=uP[2].z,frst=uP[2].w,op=uP[3].x,tanF=uP[3].w;
GS gs=field(uv,0.);vec3 col=gs.c;
vec2 cd=vec2(-cos(la),-sin(la))*vec2(.092/max(asp,.5),.072);
float sa=0.,ca=0.;
for(int i=0;i<${N_BLADES};i++){
vec4 b=uBW[i];vec2 d=(uv-cd)-vec2(b.x,(b.z+b.w)*.5);
float hh=max((b.w-b.z)*.5,.04),vm=1.-smoothstep(hh*.68,hh*1.18,abs(d.y)),nx=abs(d.x)/max(b.y,.012),pw=uBM[i].y;
sa+=((1.-smoothstep(0.,1.45,nx))*.45+smoothstep(.45,1.05,nx)*(1.-smoothstep(1.05,1.85,nx))*.55)*vm*pw;
ca+=exp(-nx*nx*2.8)*vm*pw;
}
float wm=op*mix(.35,1.,gs.t),sm=clamp(sa*.2,0.,.4)*(.25+.75*gs.s)*shd*wm,cm=clamp(ca*.22,0.,.44)*gs.s*wm;
vec3 cLgt=mix(vec3(1.46,1.45,1.4)*mix(vec3(1.),uTint*1.22,tA*1.15),mix(vec3(.068,.076,.084),uTint*.22,tA*1.8),dk);
col=mix(col*(1.-sm*mix(.3,.42,dk)),cLgt,cm*mix(.4,.62,dk));
vec2 ndc=uv*2.-1.;vec3 rd=normalize(uCR*(ndc.x*tanF*asp)+uCU*(ndc.y*tanF)+uCF),V=-rd;
float eOp=op*mix(1.,.65,mob);vec2 tAx=normalize(vec2(1.,.22));
float w[5];w[0]=.12;w[1]=.22;w[2]=.32;w[3]=.22;w[4]=.12;
for(int i=0;i<${N_BLADES};i++){
vec3 bc=uBP[i].xyz;float hw=uBP[i].w,hh=uBS[i].x,cR=uBS[i].y,sR=uBS[i].z,fm=uBS[i].w,ph=uBM[i].x,sc=max(uBM[i].z,.01);
vec3 Nb=vec3(sR,0.,cR),T=vec3(cR,0.,-sR);
float dn=dot(rd,Nb);if(abs(dn)<1e-4)continue;
float th=dot(bc-uCP,Nb)/dn;if(th<=.05)continue;
vec3 rel=(uCP+rd*th)-bc;float lx=dot(rel,T),ly=rel.y,pxW=(2.*th*tanF)/max(res.y,1.),pxX=pxW/max(abs(dn),.25),aaE=max(pxX,pxW)*1.15,rc=.018*sc;
vec2 qb=abs(vec2(lx,ly))-(vec2(hw,hh)-rc);float sdf=length(max(qb,0.))+min(max(qb.x,qb.y),0.)-rc;
if(sdf>aaE)continue;
float hm=1.-smoothstep(-aaE,aaE,sdf),bv=smoothstep(-.044,-.004,sdf/sc);
vec3 N=Nb*(dn<0.?1.:-1.);
float fc=(lx/sc)*fl*fm+ph,ru=fract(fc)*2.-1.,aa=1.-smoothstep(.22,.85,abs(fl*fm/sc)*pxX),rs=sin(ru*1.42)*aa,gv=smoothstep(.84,.99,abs(ru))*aa;
vec3 Nf=normalize(N+T*(rs*(1.-bv)*.68)),rfDir=refract(-V,Nf,1./1.52),dd=dot(rfDir,rfDir)>0.?rfDir-rd:vec3(0.);
vec2 bd=vec2(dot(dd,uCR),dot(dd,uCU))*mix(.148,.045,bv)+vec2(0.,rs*.02*sin(la)*(1.-bv));
float sp=frst*mix(1.,.35,bv),shA=0.;vec3 ref=vec3(0.);
for(int t=0;t<5;t++){GS rg=field(clamp(uv+bd+tAx*(float(t-2)*sp),vec2(.002),vec2(.998)),sp*1.5);ref+=rg.c*w[t];shA+=rg.s*w[t];}
vec3 gbt=mix(mix(vec3(.95,.955,.945),uTint*.85+.26,tA*1.25),mix(vec3(.68,.72,.74),uTint*.95+.18,tA*1.6),dk),eab=mix(uTint*.56+.09,uTint*.45+.05,dk);
vec3 tr=ref*mix(gbt,eab,bv*.78)*(1.+rs*(1.-bv)*mix(.085,.06,dk))+mix(vec3(.056,.056,.052),mix(vec3(.025,.03,.034),uTint*.09,tA*2.),dk)*shA;
float NV=clamp(dot(Nf,V),0.,1.),invNV=max(1.-NV,1e-4),fr=.04+.96*pow(invNV,3.6);
vec3 sD=normalize(vec3(cos(la)*.72+uP[4].z*.24,sin(la)*.62+.34+uP[4].w*.14,.58)),rD=normalize(vec3(-.68+uP[4].z*.16,.52,.48)),Hs=normalize(sD+V);
float dHs=max(dot(Nf,Hs),1e-4),sB=pow(dHs,22.),sS=pow(dHs,128.),sE=pow(max(dot(N,Hs),1e-4),76.)*bv,rC=pow(max(dot(Nf,normalize(rD+V)),1e-4),32.);
vec3 sCol=mix(vec3(1.52,1.51,1.46),mix(vec3(.46,.5,.53),uTint*.85+.26,tA*1.4),dk),fSky=mix(vec3(1.2,1.2,1.16),mix(vec3(.085,.098,.11),uTint*.24+.05,tA*1.7),dk);
vec3 bC=tr*(1.-gv*.28)+sCol*(smoothstep(.74,.9,abs(ru))*(1.-gv)*aa*mix(.11,.1,dk)*(.4+.6*shA));
bC=mix(bC,fSky,fr*mix(.38,.66,dk))+sCol*(sB*.14+sS*mix(.46,.38,dk)+sE*mix(.68,.55,dk)+rC*mix(.06,.12,dk));
bC+=mix(uTint*.42+.22,uTint*.45+.24,dk)*(pow(invNV,5.)*mix(.14,.26,dk));
col=mix(col,bC,clamp(.76+fr*.18+bv*.14+sS*.12+sE*.1,.74,.97)*eOp*hm);
}
vec3 lc=aces(col),srgb=mix(lc*12.92,1.055*pow(max(lc,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),lc));
srgb=mix(srgb,mix(vec3(.90196,.90196,.88627),vec3(.03922,.04314,.04706),dk),(1.-gs.t)*uP[3].y);
fragColor=vec4(clamp(srgb+(ign(gl_FragCoord.xy)-.5)*mix(.0055,.0035,dk),0.,1.),1.);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
}

interface BackdropController {
  setChapter: (next: GalleryChapter) => void;
  setTheme: (next: 'light' | 'dark') => void;
}

export function GalleryBackdrop({ chapter, theme, className = '' }: GalleryBackdropProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef<BackdropController | null>(null);
  const chRef = useRef(chapter);
  const thRef = useRef(theme);
  const [sceneState, setSceneState] = useState<'fallback' | 'ready'>('fallback');

  chRef.current = chapter;
  thRef.current = theme;

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;

    let activeChapter = chRef.current;
    let activeTheme = thRef.current;
    let mode: 'webgl2' | 'fallback' = 'fallback';
    let isDisposed = false;
    let isContextLost = false;
    let isInViewport = true;
    let dirtyWhilePaused = false;
    let rafId = 0;
    let resizeRafId = 0;
    let renderCount = 0;
    let currentDpr = 0;
    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;
    let responsiveMobile = 0;
    let lastImpulseAt = 0;
    let lastTickAt = 0;

    const getDiag = (): GalleryBackdropDiagnostics => ({
      chapter: activeChapter,
      theme: activeTheme,
      mode,
      isSleeping: rafId === 0,
      calls: mode === 'webgl2' ? 1 : 0,
      triangles: mode === 'webgl2' ? 2 : 0,
      dpr: mode === 'webgl2' ? currentDpr : 0,
      renderCount,
    });
    window.__IELTS8_BG_DIAG__ = getDiag;

    const installFallback = () => {
      ctrlRef.current = {
        setChapter(next) { activeChapter = next; },
        setTheme(next) { activeTheme = next; },
      };
      return () => {
        isDisposed = true;
        ctrlRef.current = null;
        if (window.__IELTS8_BG_DIAG__ === getDiag) delete window.__IELTS8_BG_DIAG__;
      };
    };

    if (!canAttemptWebGL2(stageEl)) return installFallback();

    const coarseMql = safeMql('(pointer: coarse)');
    const reducedMql = safeMql('(prefers-reduced-motion: reduce)');
    const getDpr = () => Math.min(window.devicePixelRatio || 1, coarseMql?.matches ? 1.5 : 2);

    let gl: WebGL2RenderingContext | null = null;
    try {
      const ctx = canvas.getContext('webgl2', {
        alpha: true, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: true, preserveDrawingBuffer: false,
        powerPreference: coarseMql?.matches ? 'default' : 'low-power',
        failIfMajorPerformanceCaveat: false,
      });
      if (ctx && typeof ctx.createVertexArray === 'function') gl = ctx;
    } catch { gl = null; }
    if (!gl || gl.isContextLost()) return installFallback();

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const program = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !program) {
      if (!gl.isContextLost()) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        if (program) gl.deleteProgram(program);
      }
      return installFallback();
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
    gl.detachShader(program, vs);
    gl.detachShader(program, fs);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!linked) {
      if (!gl.isContextLost()) gl.deleteProgram(program);
      return installFallback();
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) {
      if (!gl.isContextLost()) {
        if (vao) gl.deleteVertexArray(vao);
        if (vbo) gl.deleteBuffer(vbo);
        gl.deleteProgram(program);
      }
      return installFallback();
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    const [lP, lTint, lCP, lCR, lCU, lCF, lBP, lBS, lBM, lBW] = [
      'uP[0]', 'uTint', 'uCP', 'uCR', 'uCU', 'uCF', 'uBP[0]', 'uBS[0]', 'uBM[0]', 'uBW[0]',
    ].map((n) => gl!.getUniformLocation(program, n) ?? gl!.getUniformLocation(program, n.replace('[0]', '')));

    const sVal = new Float64Array(SPRING_COUNT);
    const sTgt = new Float64Array(SPRING_COUNT);
    const sVel = new Float64Array(SPRING_COUNT);
    sTgt[I_THEME] = activeTheme === 'dark' ? 1 : 0;

    const paramArr = new Float32Array(20);
    const bladePosArr = new Float32Array(N_BLADES * 4);
    const bladeSizeArr = new Float32Array(N_BLADES * 4);
    const bladeMetaArr = new Float32Array(N_BLADES * 4);
    const bladeWallArr = new Float32Array(N_BLADES * 4);
    const bladeOrder = new Int32Array(N_BLADES);
    const bladeDepthSq = new Float64Array(N_BLADES);

    const resizeStage = (ew?: number, eh?: number) => {
      const w = Math.max(1, Math.round(ew ?? (stageEl.clientWidth || window.innerWidth)));
      const h = Math.max(1, Math.round(eh ?? (stageEl.clientHeight || window.innerHeight)));
      const dpr = getDpr();
      if (w === lastW && h === lastH && dpr === lastDpr) return false;
      lastW = w;
      lastH = h;
      lastDpr = dpr;
      currentDpr = dpr;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      responsiveMobile = 1.0 - smoothstep(0.72, 1.15, w / h);
      return true;
    };

    const applyUniforms = () => {
      if (!gl || isDisposed || isContextLost || gl.isContextLost()) return;
      const aspect = Math.max(lastW, 1) / Math.max(lastH, 1);
      const rigScale = lerp(clamp(aspect * 0.6, 0.72, 0.94), 0.54, responsiveMobile);
      const dist = sVal[10] + responsiveMobile * 1.65;
      const yaw = sVal[8] + sVal[I_PX] * MAX_PX_YAW;
      const pitch = sVal[9] + sVal[I_PY] * MAX_PX_PITCH;
      const lookX = lerp(0.14, 0, responsiveMobile);
      const lookY = lerp(0, 0.12, responsiveMobile);
      const phi = clamp(Math.PI * 0.5 - pitch, 1.05, 1.85);
      const sinPhi = Math.sin(phi);
      const camX = lookX + dist * sinPhi * Math.sin(yaw);
      const camY = lookY + dist * Math.cos(phi);
      const camZ = dist * sinPhi * Math.cos(yaw);

      let fwdX = lookX - camX;
      let fwdY = lookY - camY;
      let fwdZ = -camZ;
      const fLen = Math.hypot(fwdX, fwdY, fwdZ) || 1;
      fwdX /= fLen; fwdY /= fLen; fwdZ /= fLen;

      let rightX = -fwdZ;
      let rightZ = fwdX;
      const rLen = Math.hypot(rightX, rightZ) || 1;
      rightX /= rLen; rightZ /= rLen;

      const upX = -rightZ * fwdY;
      const upY = rightZ * fwdX - rightX * fwdZ;
      const upZ = rightX * fwdY;

      const visHalfW = dist * TAN_HALF_FOV * aspect;
      const rigX = lerp(lookX + sVal[7] * visHalfW, lerp(0.16, 0.42, sVal[15]) * visHalfW, responsiveMobile);
      const rigY = lerp(0.02, lerp(1.18, 1.38, sVal[15]), responsiveMobile);
      const spread = sVal[12];
      const twist = sVal[11];

      const proj = (wx: number, wy: number, wz: number): [number, number] => {
        const rx = wx - camX, ry = wy - camY, rz = wz - camZ;
        const cz = Math.max(rx * fwdX + ry * fwdY + rz * fwdZ, 0.1);
        return [
          ((rx * rightX + rz * rightZ) / (cz * TAN_HALF_FOV * aspect)) * 0.5 + 0.5,
          ((rx * upX + ry * upY + rz * upZ) / (cz * TAN_HALF_FOV)) * 0.5 + 0.5,
        ];
      };

      for (let i = 0; i < N_BLADES; i++) {
        const [, , t, yBias] = BLADES[i];
        const wx = rigX + t * 1.2 * spread * rigScale;
        const wy = rigY + (yBias + t * twist * 0.14) * rigScale;
        const wz = (-Math.cos(t * 1.15) * 0.56 + Math.sin(t * 1.4) * 0.14) * rigScale;
        const dx = wx - camX, dy = wy - camY, dz = wz - camZ;
        bladeDepthSq[i] = dx * dx + dy * dy + dz * dz;
        bladeOrder[i] = i;
      }

      for (let i = 1; i < N_BLADES; i++) {
        const key = bladeOrder[i], kd = bladeDepthSq[key];
        let j = i - 1;
        while (j >= 0 && bladeDepthSq[bladeOrder[j]] < kd) {
          bladeOrder[j + 1] = bladeOrder[j];
          j--;
        }
        bladeOrder[j + 1] = key;
      }

      for (let slot = 0; slot < N_BLADES; slot++) {
        const idx = bladeOrder[slot];
        const [bw, bh, t, yBias, fluteMul, yawBias] = BLADES[idx];
        const wx = rigX + t * 1.2 * spread * rigScale;
        const wy = rigY + (yBias + t * twist * 0.14) * rigScale;
        const wz = (-Math.cos(t * 1.15) * 0.56 + Math.sin(t * 1.4) * 0.14) * rigScale;
        const hw = bw * 0.5 * rigScale, hh = bh * 0.5 * rigScale;
        const rotY = t * 0.34 * spread + twist + yawBias;
        const cR = Math.cos(rotY), sR = Math.sin(rotY);
        const [cu] = proj(wx, wy, wz);
        const [lu] = proj(wx - hw * cR, wy, wz + hw * sR);
        const [ru] = proj(wx + hw * cR, wy, wz - hw * sR);
        const [, bv] = proj(wx, wy - hh, wz);
        const [, tv] = proj(wx, wy + hh, wz);
        const b = slot * 4;
        bladePosArr[b] = wx; bladePosArr[b + 1] = wy; bladePosArr[b + 2] = wz; bladePosArr[b + 3] = hw;
        bladeSizeArr[b] = hh; bladeSizeArr[b + 1] = cR; bladeSizeArr[b + 2] = sR; bladeSizeArr[b + 3] = fluteMul;
        bladeMetaArr[b] = idx * 0.37; bladeMetaArr[b + 1] = 0.35 + 0.65 * Math.abs(cR); bladeMetaArr[b + 2] = rigScale; bladeMetaArr[b + 3] = 0;
        bladeWallArr[b] = cu; bladeWallArr[b + 1] = Math.max(Math.abs(ru - lu) * 0.5, 0.012);
        bladeWallArr[b + 2] = Math.min(bv, tv); bladeWallArr[b + 3] = Math.max(bv, tv);
      }

      paramArr[0] = Math.max(1, canvas.width); paramArr[1] = Math.max(1, canvas.height);
      paramArr[2] = aspect; paramArr[3] = clamp(sVal[I_THEME], 0, 1);
      paramArr[4] = sVal[0]; paramArr[5] = sVal[1]; paramArr[6] = sVal[2]; paramArr[7] = sVal[3];
      paramArr[8] = sVal[6]; paramArr[9] = responsiveMobile; paramArr[10] = sVal[4]; paramArr[11] = sVal[5];
      paramArr[12] = sVal[13]; paramArr[13] = sVal[14]; paramArr[14] = sVal[15]; paramArr[15] = TAN_HALF_FOV;
      paramArr[16] = sVal[I_PX] * 0.02; paramArr[17] = -sVal[I_PY] * 0.015;
      paramArr[18] = sVal[I_PX]; paramArr[19] = sVal[I_PY];

      gl.useProgram(program);
      gl.uniform4fv(lP, paramArr);
      gl.uniform3f(lTint, sVal[I_TR], sVal[I_TR + 1], sVal[I_TR + 2]);
      gl.uniform3f(lCP, camX, camY, camZ);
      gl.uniform3f(lCR, rightX, 0, rightZ);
      gl.uniform3f(lCU, upX, upY, upZ);
      gl.uniform3f(lCF, fwdX, fwdY, fwdZ);
      gl.uniform4fv(lBP, bladePosArr);
      gl.uniform4fv(lBS, bladeSizeArr);
      gl.uniform4fv(lBM, bladeMetaArr);
      gl.uniform4fv(lBW, bladeWallArr);
    };

    const renderFrame = () => {
      if (!gl || isDisposed || isContextLost || document.hidden || !isInViewport) {
        dirtyWhilePaused = true;
        return;
      }
      if (gl.isContextLost()) {
        enterFallback();
        return;
      }
      gl.viewport(0, 0, Math.max(1, canvas.width), Math.max(1, canvas.height));
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);
      renderCount += 1;
    };

    const snapAll = () => { sVal.set(sTgt); sVel.fill(0); };
    const sleepLoop = () => { if (rafId !== 0) { cancelAnimationFrame(rafId); rafId = 0; } };
    const isSettled = () => {
      for (let i = 0; i < SPRING_COUNT; i++) {
        if (Math.abs(sVal[i] - sTgt[i]) >= EPS || Math.abs(sVel[i]) >= EPS) return false;
      }
      return true;
    };

    const stepAll = (dt: number) => {
      for (let i = 0; i < SPRING_COUNT; i++) {
        const w = i < I_THEME ? CHAPTER_OMEGA : i === I_THEME ? THEME_OMEGA : POINTER_OMEGA;
        const e = sVal[i] - sTgt[i], exp = Math.exp(-w * dt), c2 = sVel[i] + w * e;
        sVal[i] = sTgt[i] + exp * (e + c2 * dt);
        sVel[i] = exp * (sVel[i] - c2 * w * dt);
      }
      return isSettled();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (isDisposed || isContextLost || document.hidden || !isInViewport) {
        dirtyWhilePaused = true;
        return;
      }
      const dt = clamp((now - lastTickAt) / 1000, 0.001, 0.05);
      lastTickAt = now;
      if (stepAll(dt) || now - lastImpulseAt >= SETTLE_CEILING_MS) {
        snapAll(); applyUniforms(); renderFrame(); sleepLoop(); return;
      }
      applyUniforms(); renderFrame();
      rafId = requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (isDisposed || isContextLost) return;
      lastImpulseAt = performance.now();
      if (document.hidden || !isInViewport) { dirtyWhilePaused = true; return; }
      if (reducedMql?.matches) {
        sleepLoop(); snapAll(); applyUniforms(); renderFrame(); return;
      }
      if (rafId === 0) { lastTickAt = lastImpulseAt; rafId = requestAnimationFrame(tick); }
    };

    const updateTargets = () => {
      const p = PRESETS[activeChapter] || PRESETS.home;
      sTgt.set(p.v, 0);
      sTgt.set(sTgt[I_THEME] >= 0.5 ? p.td : p.tl, I_TR);
    };

    const teardownGpu = (fromLost: boolean) => {
      sleepLoop();
      if (resizeRafId !== 0) { cancelAnimationFrame(resizeRafId); resizeRafId = 0; }
      if (gl && !fromLost && !gl.isContextLost()) {
        gl.useProgram(null); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.deleteProgram(program); gl.deleteBuffer(vbo); gl.deleteVertexArray(vao);
      }
    };

    const enterFallback = () => {
      isContextLost = true;
      mode = 'fallback';
      stageEl.dataset.sceneState = 'fallback';
      setSceneState('fallback');
      teardownGpu(true);
    };

    ctrlRef.current = {
      setChapter(next) { if (next !== activeChapter) { activeChapter = next; updateTargets(); wakeLoop(); } },
      setTheme(next) { if (next !== activeTheme) { activeTheme = next; sTgt[I_THEME] = next === 'dark' ? 1 : 0; updateTargets(); wakeLoop(); } },
    };

    resizeStage();
    updateTargets();
    snapAll();
    applyUniforms();
    renderFrame();

    if (!isContextLost && !gl.isContextLost()) {
      mode = 'webgl2';
      stageEl.dataset.sceneState = 'ready';
      setSceneState('ready');
    }

    const lifecycle = new AbortController();
    const { signal } = lifecycle;

    window.addEventListener('pointermove', (e: PointerEvent) => {
      if (isDisposed || isContextLost || reducedMql?.matches || e.pointerType === 'touch') return;
      const nx = clamp((e.clientX / Math.max(window.innerWidth, 320)) * 2 - 1, -1, 1);
      const ny = clamp((e.clientY / Math.max(window.innerHeight, 320)) * 2 - 1, -1, 1);
      if (Math.abs(nx - sTgt[I_PX]) < 1e-4 && Math.abs(ny - sTgt[I_PY]) < 1e-4) return;
      sTgt[I_PX] = nx; sTgt[I_PY] = ny;
      wakeLoop();
    }, { passive: true, signal });

    const resetPtr = () => {
      if (isDisposed || isContextLost || reducedMql?.matches) return;
      sTgt[I_PX] = 0; sTgt[I_PY] = 0; wakeLoop();
    };
    document.addEventListener('mouseleave', resetPtr, { passive: true, signal });
    window.addEventListener('blur', resetPtr, { passive: true, signal });

    reducedMql?.addEventListener('change', () => {
      if (reducedMql.matches) {
        sleepLoop(); sTgt[I_PX] = 0; sTgt[I_PY] = 0;
        snapAll(); applyUniforms(); renderFrame();
      }
    }, { signal });

    let pw = lastW, ph = lastH;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => {
      const box = Array.isArray(entries[0]?.contentBoxSize) ? entries[0].contentBoxSize[0] : entries[0]?.contentBoxSize;
      pw = Math.round(box ? box.inlineSize : stageEl.clientWidth);
      ph = Math.round(box ? box.blockSize : stageEl.clientHeight);
      if (resizeRafId !== 0) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        if (!isDisposed && !isContextLost && resizeStage(pw, ph)) {
          applyUniforms();
          if (rafId === 0) renderFrame();
        }
      });
    }) : null;
    ro?.observe(stageEl);

    const resume = () => {
      if (!dirtyWhilePaused || document.hidden || !isInViewport) return;
      dirtyWhilePaused = false;
      if (!isSettled()) wakeLoop();
      else { applyUniforms(); renderFrame(); }
    };

    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => {
      isInViewport = entries.some((e) => e.isIntersecting);
      if (!isInViewport) sleepLoop(); else resume();
    }, { threshold: 0.01 }) : null;
    io?.observe(stageEl);

    document.addEventListener('visibilitychange', () => (document.hidden ? sleepLoop() : resume()), { signal });

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); enterFallback(); }, { signal });

    window.addEventListener('pagehide', (e) => {
      sleepLoop();
      if (!e.persisted) {
        isDisposed = true;
        teardownGpu(false);
        if (gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }, { signal });

    window.addEventListener('pageshow', (e) => {
      if (!e.persisted || isDisposed) return;
      if (!gl || gl.isContextLost()) { enterFallback(); return; }
      resizeStage(); snapAll(); applyUniforms(); renderFrame();
    }, { signal });

    return () => {
      if (isDisposed) return;
      isDisposed = true;
      ctrlRef.current = null;
      lifecycle.abort();
      ro?.disconnect();
      io?.disconnect();
      teardownGpu(isContextLost);
      if (window.__IELTS8_BG_DIAG__ === getDiag) delete window.__IELTS8_BG_DIAG__;
    };
  }, []);

  useEffect(() => { ctrlRef.current?.setChapter(chapter); }, [chapter]);
  useEffect(() => { ctrlRef.current?.setTheme(theme); }, [theme]);

  const ready = sceneState === 'ready';
  return (
    <div
      ref={stageRef}
      className={['gallery-stage fixed inset-0 z-0 pointer-events-none overflow-hidden', className].filter(Boolean).join(' ')}
      data-scene-state={sceneState}
      data-chapter={chapter}
      data-theme={theme}
      aria-hidden="true"
    >
      <div className={`gallery-css-fallback absolute inset-0 pointer-events-none ${FADE_CLS} ${ready ? 'opacity-0 invisible' : 'opacity-100 visible'}`}>
        <div className="gallery-fallback-wall" />
        <div className="gallery-fallback-flutes">
          {BLADES.map((_, i) => <span key={i} className="gallery-fallback-blade" />)}
        </div>
        <div className="gallery-fallback-veil" />
      </div>
      <canvas
        ref={canvasRef}
        className={`gallery-canvas block h-full w-full pointer-events-none ${FADE_CLS} ${ready ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
}
