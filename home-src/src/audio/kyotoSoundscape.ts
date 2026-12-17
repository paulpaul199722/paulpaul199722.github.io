/**
 * Zero-Asset Procedural Web Audio Kyoto Soundscape & Tactile Micro-SFX.
 * Designed for lazy dynamic `import()` (0 B cold boot, 0 external audio files).
 */

export type KyotoSfxId = 'furin' | 'suzu' | 'shishi' | 'vending' | 'lantern' | 'cutaway' | 'omikuji';

export interface KyotoSoundscapeController {
  unlock(): Promise<void>;
  setMuted(muted: boolean): Promise<void>;
  isMuted(): boolean;
  setPaused(paused: boolean): void;
  update(timePhase: number, seasonValue: number, hearthStage: number, reducedMotion: boolean): void;
  playSfx(id: KyotoSfxId): void;
  dispose(): void;
}

type VoiceMode = 'sine' | 'tri' | 'pink' | 'white';
// [mode, f0, dur, peak, delay?, f1?, q?, attack?, pan?]
type SfxStep = readonly [VoiceMode, number, number, number, number?, number?, number?, number?, number?];

interface SoundGraph {
  ctx: AudioContext;
  master: GainNode;
  ambientBus: GainNode;
  breezeGain: GainNode;
  breezeLfoGain: GainNode;
  breezeSwellGain: GainNode;
  cricketGain: GainNode;
  hearthBus: GainNode;
  emberGain: GainNode;
  sfxBus: GainNode;
  pinkBuf: AudioBuffer;
  whiteBuf: AudioBuffer;
  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

const MASTER_GAIN = 0.42;
const RAMP_TAU = 0.062; // ~0.25s smooth crossfade (4 * tau)
const SUSPEND_DELAY_MS = 280;
const UPDATE_MIN_INTERVAL_S = 0.045;
const SPARROW_SCALE = [1760, 1975.5, 2349.3, 2637.0, 2960.0];

const SFX_RECIPES: Readonly<Record<KyotoSfxId, readonly SfxStep[]>> = {
  furin: [
    ['white', 3800, 0.012, 0.03, 0, 0, 3.0], ['sine', 2180, 0.92, 0.052, 0, 0, 0, 0.003],
    ['sine', 2184, 0.8, 0.02, 0.015, 0, 0, 0.004], ['sine', 3490, 0.7, 0.035, 0, 0, 0, 0.003, -0.12],
    ['sine', 5120, 0.46, 0.018, 0, 0, 0, 0.003, 0.14],
  ],
  suzu: [
    ['pink', 740, 0.11, 0.028, 0, 1240, 1.3, 0.015], ['white', 4200, 0.12, 0.025, 0.035, 0, 2.2],
    ['tri', 1185, 0.36, 0.044, 0.02, 0, 0, 0.004, -0.18], ['sine', 1640, 0.4, 0.038, 0.05, 0, 0, 0.004, 0.18],
    ['sine', 2290, 0.34, 0.026, 0.085, 0, 0, 0.004, -0.06], ['sine', 3180, 0.26, 0.015, 0.11, 0, 0, 0.004, 0.12],
  ],
  shishi: [
    ['white', 520, 0.095, 0.15, 0, 0, 10.0, 0.001], ['white', 1180, 0.058, 0.105, 0, 0, 9.0, 0.001],
    ['white', 2200, 0.012, 0.05, 0, 0, 2.2, 0.001], ['tri', 530, 0.072, 0.042, 0, 506, 0, 0.001],
    ['white', 520, 0.05, 0.04, 0.12, 0, 8.5, 0.001],
  ],
  vending: [
    ['white', 3000, 0.01, 0.042, 0, 0, 2.0, 0.001], ['sine', 880, 0.055, 0.045, 0.006, 0, 0, 0.002],
    ['sine', 1320, 0.085, 0.044, 0.058, 0, 0, 0.002], ['pink', 920, 0.055, 0.036, 0.14, 640, 1.6],
    ['tri', 148, 0.085, 0.092, 0.2, 68, 0, 0.002], ['sine', 760, 0.075, 0.024, 0.205, 0, 0, 0.002],
  ],
  lantern: [
    ['tri', 587.33, 0.68, 0.052, 0, 0, 0, 0.018, -0.1],
    ['sine', 880, 0.72, 0.046, 0.085, 0, 0, 0.02, 0.1], ['sine', 1174.66, 0.52, 0.018, 0.16, 0, 0, 0.022],
  ],
  cutaway: [
    ['pink', 260, 0.32, 0.075, 0, 920, 1.35, 0.045], ['sine', 240, 0.08, 0.028, 0.2, 140, 0, 0.006],
  ],
  omikuji: [
    ['pink', 680, 0.034, 0.062, 0, 0, 3.2], ['white', 1480, 0.022, 0.034, 0.008, 0, 2.5],
    ['pink', 680, 0.034, 0.062, 0.065, 0, 3.2], ['white', 1480, 0.022, 0.034, 0.073, 0, 2.5],
    ['pink', 680, 0.034, 0.062, 0.13, 0, 3.2], ['white', 1480, 0.022, 0.034, 0.138, 0, 2.5],
    ['white', 2600, 0.13, 0.042, 0.21, 3800, 1.2, 0.015],
  ],
};

const clamp = (v: number, lo: number, hi: number): number => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
const wrap = (v: number, period: number, fb: number): number => (Number.isFinite(v) ? ((v % period) + period) % period : fb);
const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const seasonWeight = (s: number, c: number): number => {
  const d = Math.min(Math.abs(s - c), 4 - Math.abs(s - c));
  return d >= 1 ? 0 : Math.cos(d * Math.PI * 0.5);
};
const isDocHidden = (): boolean => typeof document !== 'undefined' && document.hidden === true;
const needsResume = (ctx: AudioContext): boolean => (ctx.state as string) !== 'running' && ctx.state !== 'closed';
const disconnectSafe = (n: AudioNode | null | undefined): void => { try { n?.disconnect(); } catch { /* ignore */ } };
const stopAndDisconnect = (s: AudioScheduledSourceNode): void => { try { s.stop(); } catch { /* ignore */ } disconnectSafe(s); };

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof globalThis !== 'undefined' && typeof globalThis.AudioContext === 'function') return globalThis.AudioContext;
  if (typeof window === 'undefined') return null;
  const w = window as Window & { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

function buildNoiseBuffer(ctx: AudioContext, seconds: number, pink: boolean): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(4096, Math.floor(sr * seconds));
  const fade = Math.min(2400, Math.floor(len * 0.2));
  const buf = ctx.createBuffer(2, len, sr);
  let seed = (pink ? 0xc2b2ae35 : 0x9e3779b9) >>> 0;
  const rand = (): number => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
  for (let ch = 0; ch < 2; ch++) {
    const ext = new Float32Array(len + fade);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = pink ? -128 : 0; i < ext.length; i++) {
      const w = rand();
      let s = w;
      if (pink) {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.153852;  b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        s = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926;
      }
      if (i >= 0) ext[i] = s;
    }
    const out = buf.getChannelData(ch);
    let peak = 0;
    for (let i = 0; i < len; i++) {
      const v = i < fade ? ext[i] * Math.sin((i / fade) * Math.PI * 0.5) + ext[len + i] * Math.cos((i / fade) * Math.PI * 0.5) : ext[i];
      out[i] = v;
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    const scale = peak > 1e-6 ? 0.72 / peak : 1;
    for (let i = 0; i < len; i++) out[i] *= scale;
  }
  return buf;
}

/** Creates the muted-by-default procedural Kyoto ambient + micro-SFX controller. */
export function createKyotoSoundscape(preUnlockedCtx?: AudioContext | null): KyotoSoundscapeController {
  let handoffCtx = preUnlockedCtx ?? null;
  let graph: SoundGraph | null = null;
  let muted = true, paused = false, disposed = false;
  let suspendTimer: ReturnType<typeof setTimeout> | null = null;
  let crackleTimer: ReturnType<typeof setTimeout> | null = null;
  let sparrowTimer: ReturnType<typeof setTimeout> | null = null;
  let lastAutoTime = -Infinity;
  let curPhase = 0.06, curSeason = 2.0, curHearth = 2, curReduced = false;
  let curHearthLevel = 1, curSparrowLevel = 0;
  const activeSources = new Set<AudioScheduledSourceNode>();
  const paramCache = new Map<AudioParam, number>();

  const isAudible = (): boolean => !disposed && !muted && !paused && !isDocHidden();
  const clearTimer = (t: ReturnType<typeof setTimeout> | null): null => (t !== null && clearTimeout(t), null);
  const stopSchedulers = (killVoices: boolean): void => {
    crackleTimer = clearTimer(crackleTimer);
    sparrowTimer = clearTimer(sparrowTimer);
    if (killVoices) { for (const s of activeSources) stopAndDisconnect(s); activeSources.clear(); }
  };
  const rampParam = (param: AudioParam, target: number, now: number, tau = RAMP_TAU): void => {
    const prev = paramCache.get(param);
    if (prev !== undefined && Math.abs(prev - target) < 0.0004) return;
    param.setTargetAtTime(target, now, tau);
    paramCache.set(param, target);
  };

  function ensureGraph(): SoundGraph | null {
    if (graph || disposed) return graph;
    let ctx: AudioContext | null = handoffCtx && handoffCtx.state !== 'closed' ? handoffCtx : null;
    handoffCtx = null;
    if (!ctx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;
      try { ctx = new Ctor(); } catch { return null; }
    }

    const sources: AudioScheduledSourceNode[] = [];
    const nodes: AudioNode[] = [];
    const track = <T extends AudioNode>(n: T): T => (nodes.push(n), n);
    const gain = (v: number, dest?: AudioNode): GainNode => { const g = track(ctx.createGain()); g.gain.value = v; if (dest) g.connect(dest); return g; };
    const filt = (type: BiquadFilterType, freq: number, q: number, dest: AudioNode): BiquadFilterNode => {
      const f = track(ctx.createBiquadFilter()); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(dest); return f;
    };
    const osc = (freq: number, dest: AudioNode): void => { const o = ctx.createOscillator(); o.frequency.value = freq; o.connect(dest); sources.push(o); };
    const lfo = (freq: number, depth: number, target: AudioParam): GainNode => { const g = gain(depth); g.connect(target); osc(freq, g); return g; };
    const loop = (buf: AudioBuffer, dest: AudioNode): void => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(dest); sources.push(s); };

    const pinkBuf = buildNoiseBuffer(ctx, 2.5, true);
    const whiteBuf = buildNoiseBuffer(ctx, 1.0, false);
    const master = gain(0, ctx.destination);
    const comp = track(ctx.createDynamicsCompressor());
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.18;
    comp.connect(master);
    const ambientBus = gain(1, comp), sfxBus = gain(1, comp);

    // 1. Arashiyama bamboo breeze (360-480Hz modulated bandpass)
    const breezeGain = gain(0.075, ambientBus);
    const breezeBp = filt('bandpass', 420, 1.15, breezeGain);
    loop(pinkBuf, breezeBp);
    const breezeLfoGain = lfo(0.09, 58, breezeBp.frequency);
    const breezeSwellGain = lfo(0.065, 0.015, breezeGain.gain);

    // 2. Nocturnal summer/autumn crickets (~4.15kHz AM-modulated sine)
    const cricketGain = gain(0, ambientBus);
    const cricketPhrase = gain(0.5, filt('lowpass', 4900, 0.7, cricketGain));
    const cricketPulse = gain(0.5, cricketPhrase);
    lfo(16.5, 0.48, cricketPulse.gain); lfo(0.28, 0.48, cricketPhrase.gain);
    osc(4145, cricketPulse); osc(4168, cricketPulse);

    // 3. Cozy hearth ember bed + warm crackle bus
    const hearthBus = gain(0, filt('lowpass', 3000, 0.7, ambientBus));
    const emberGain = gain(0.032, hearthBus);
    loop(pinkBuf, filt('lowpass', 260, 0.7, emberGain));

    for (const s of sources) s.start();
    return (graph = { ctx, master, ambientBus, breezeGain, breezeLfoGain, breezeSwellGain, cricketGain, hearthBus, emberGain, sfxBus, pinkBuf, whiteBuf, sources, nodes });
  }

  function playStep(step: SfxStep, dest?: AudioNode): void {
    if (!graph) return;
    const { ctx } = graph;
    const [mode, f0, dur, peak, delay = 0, f1 = 0, q = 1.5, attack, pan] = step;
    const isNoise = mode === 'pink' || mode === 'white';
    const t0 = ctx.currentTime + delay;
    const att = Math.min(attack ?? (isNoise ? 0.002 : 0.004), dur * 0.45);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + att);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    let panner: StereoPannerNode | null = null;
    if (pan !== undefined && typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner(); panner.pan.setValueAtTime(clamp(pan, -1, 1), t0);
      env.connect(panner); panner.connect(dest ?? graph.sfxBus);
    } else env.connect(dest ?? graph.sfxBus);

    let src: AudioScheduledSourceNode;
    let filtNode: BiquadFilterNode | null = null;
    let offset = 0;
    if (isNoise) {
      const buf = mode === 'white' ? graph.whiteBuf : graph.pinkBuf;
      const bSrc = ctx.createBufferSource(); bSrc.buffer = buf;
      filtNode = ctx.createBiquadFilter(); filtNode.type = 'bandpass'; filtNode.frequency.setValueAtTime(f0, t0);
      if (f1 > 0 && f1 !== f0) filtNode.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
      filtNode.Q.value = q; bSrc.connect(filtNode); filtNode.connect(env);
      offset = Math.random() * Math.max(0.05, buf.duration - dur - 0.05); src = bSrc;
    } else {
      const o = ctx.createOscillator(); o.type = mode === 'tri' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f0, t0);
      if (f1 > 0 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      o.connect(env); src = o;
    }
    activeSources.add(src);
    src.onended = () => { activeSources.delete(src); disconnectSafe(src); disconnectSafe(filtNode); disconnectSafe(env); disconnectSafe(panner); };
    try {
      if (isNoise) (src as AudioBufferSourceNode).start(t0, offset, dur + 0.02);
      else { (src as OscillatorNode).start(t0); src.stop(t0 + dur + 0.02); }
    } catch { activeSources.delete(src); }
  }

  function scheduleCrackle(): void {
    if (crackleTimer !== null || !graph || !isAudible() || curHearthLevel <= 0.02) return;
    crackleTimer = setTimeout(() => {
      crackleTimer = null;
      if (!graph || !isAudible() || curHearthLevel <= 0.02) return;
      playStep([Math.random() < 0.72 ? 'white' : 'pink', 980 + Math.random() * 1750, 0.015 + Math.random() * 0.022,
        0.016 + Math.random() * 0.026, 0, 0, 1.9 + Math.random() * 1.8, 0.002, (Math.random() - 0.5) * 0.45], graph.hearthBus);
      scheduleCrackle();
    }, (110 + Math.random() * 340) / (0.55 + curHearthLevel * 0.65));
  }

  function scheduleSparrow(): void {
    if (sparrowTimer !== null || !graph || !isAudible() || curSparrowLevel <= 0.04) return;
    sparrowTimer = setTimeout(() => {
      sparrowTimer = null;
      if (!graph || !isAudible() || curSparrowLevel <= 0.04) return;
      const count = Math.random() < 0.55 ? 2 : 3;
      const pan = (Math.random() - 0.5) * 0.65;
      for (let i = 0; i < count; i++) {
        const f0 = SPARROW_SCALE[Math.floor(Math.random() * SPARROW_SCALE.length)];
        playStep(['sine', f0, 0.055 + Math.random() * 0.025, (0.014 + Math.random() * 0.01) * curSparrowLevel,
          i * 0.095, f0 * (Math.random() < 0.6 ? 1.12 : 0.91), 0, 0.006, pan], graph.ambientBus);
      }
      scheduleSparrow();
    }, (curReduced ? 4400 : 2500) + Math.random() * 3200);
  }

  function applyTargets(force = false): void {
    if (!graph || disposed) return;
    const now = graph.ctx.currentTime;
    if (!force && now - lastAutoTime < UPDATE_MIN_INTERVAL_S) return;
    lastAutoTime = now;
    const audible = isAudible();
    rampParam(graph.master.gain, audible ? MASTER_GAIN : 0, now, RAMP_TAU);

    const p = wrap(curPhase, 1, 0.06), s = wrap(curSeason, 4, 2.0);
    const wSpring = seasonWeight(s, 0), wSummer = seasonWeight(s, 1), wAutumn = seasonWeight(s, 2), wWinter = seasonWeight(s, 3);
    const sunSin = Math.sin((38 * Math.PI) / 180) * Math.sin(2 * Math.PI * (p - 0.43)) - 0.14;
    const nightWeight = 1 - smoothstep(-0.08, 0.22, sunSin);

    rampParam(graph.breezeGain.gain, 0.062 + wSpring * 0.012 + wAutumn * 0.014 + wWinter * 0.022, now, 0.22);
    rampParam(graph.breezeLfoGain.gain, curReduced ? 0 : 58, now, 0.2);
    rampParam(graph.breezeSwellGain.gain, curReduced ? 0 : 0.015, now, 0.2);
    rampParam(graph.cricketGain.gain, 0.011 * (wSummer + wAutumn * 0.82) * nightWeight * (curReduced ? 0.5 : 1), now, 0.25);

    const dawnEnv = p >= 0.48 && p <= 0.72 ? smoothstep(0.48, 0.54, p) * (1 - smoothstep(0.65, 0.72, p)) : 0;
    curSparrowLevel = clamp(dawnEnv * (0.35 + wSpring * 0.65 + (wSummer + wAutumn) * 0.4), 0, 1);
    curHearthLevel = curHearth <= 0 ? 0 : curHearth >= 1.5 ? 1 : 0.48;
    rampParam(graph.hearthBus.gain, curHearthLevel, now, 0.18);
    rampParam(graph.emberGain.gain, 0.032 * curHearthLevel, now, 0.18);

    if (audible) {
      if (curHearthLevel > 0.02) scheduleCrackle(); else crackleTimer = clearTimer(crackleTimer);
      if (curSparrowLevel > 0.04) scheduleSparrow(); else sparrowTimer = clearTimer(sparrowTimer);
    } else stopSchedulers(false);
  }

  function scheduleSuspend(): void {
    suspendTimer = clearTimer(suspendTimer);
    const active = graph;
    if (!active) return;
    suspendTimer = setTimeout(() => {
      suspendTimer = null;
      if (!disposed && !isAudible() && active.ctx.state === 'running') void active.ctx.suspend().catch(() => {});
    }, SUSPEND_DELAY_MS);
  }

  async function resumeAndApply(): Promise<void> {
    if (disposed || !isAudible()) return;
    const g = ensureGraph();
    if (!g) return;
    let p: Promise<void> = Promise.resolve();
    if (needsResume(g.ctx)) { try { p = g.ctx.resume(); } catch { return; } }
    try { await p; } catch { return; }
    if (disposed) return;
    if (isAudible()) applyTargets(true);
    else if (g.ctx.state === 'running') { applyTargets(true); scheduleSuspend(); }
  }

  function syncPlayback(immediateSuspend = false): Promise<void> {
    suspendTimer = clearTimer(suspendTimer);
    if (isAudible()) return resumeAndApply();
    stopSchedulers(true);
    if (graph) {
      if (immediateSuspend) {
        rampParam(graph.master.gain, 0, graph.ctx.currentTime, 0.025);
        void graph.ctx.suspend().catch(() => {});
      } else { applyTargets(true); scheduleSuspend(); }
    }
    return Promise.resolve();
  }

  const onVisibility = (): void => { if (graph && !disposed) void syncPlayback(isDocHidden()); };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);

  return {
    async unlock(): Promise<void> {
      if (disposed) return;
      const g = ensureGraph();
      if (!g) return;
      if (needsResume(g.ctx)) { try { await g.ctx.resume(); } catch { return; } }
      if (!disposed) applyTargets(true);
    },
    setMuted(nextMuted: boolean): Promise<void> {
      if (disposed) return Promise.resolve();
      muted = Boolean(nextMuted);
      return syncPlayback();
    },
    isMuted: () => muted,
    setPaused(nextPaused: boolean): void {
      if (disposed) return;
      paused = Boolean(nextPaused);
      void syncPlayback();
    },
    update(timePhase: number, seasonValue: number, hearthStage: number, reducedMotion: boolean): void {
      if (disposed) return;
      curPhase = wrap(timePhase, 1, curPhase); curSeason = wrap(seasonValue, 4, curSeason);
      curHearth = clamp(hearthStage, 0, 2); curReduced = Boolean(reducedMotion);
      if (graph) applyTargets(false);
    },
    playSfx(id: KyotoSfxId): void {
      if (!graph || !isAudible() || graph.ctx.state === 'closed') return;
      const steps = SFX_RECIPES[id];
      if (!steps) return;
      if (needsResume(graph.ctx)) void graph.ctx.resume().catch(() => {});
      try { for (const s of steps) playStep(s); } catch { /* ignore */ }
    },
    dispose(): void {
      if (disposed) return;
      disposed = true; muted = true;
      suspendTimer = clearTimer(suspendTimer); stopSchedulers(true);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
      paramCache.clear();
      if (handoffCtx) {
        const h = handoffCtx; handoffCtx = null;
        if (h.state !== 'closed') { try { void h.close().catch(() => {}); } catch { /* ignore */ } }
      }
      if (!graph) return;
      const g = graph; graph = null;
      for (const s of g.sources) stopAndDisconnect(s);
      for (const n of g.nodes) disconnectSafe(n);
      try { void g.ctx.close().catch(() => {}); } catch { /* ignore */ }
    },
  };
}
