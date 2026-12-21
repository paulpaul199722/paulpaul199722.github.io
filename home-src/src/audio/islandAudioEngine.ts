import type { VinylMood, WorldState } from '../types/world';
import type { MicroSfxKind } from './audioBridge';

export interface IslandAudioHandle {
  update(state: WorldState): void;
  updateSpatial(camDistToWaterfall: number, camHeight: number): void;
  setMuted(muted: boolean): void;
  playSfx(kind: MicroSfxKind): void;
  setVinylMood(mood: VinylMood | null): void;
  playFireworksFinale(): void;
  fadeOut(ms: number): void;
  fadeIn(ms: number): void;
  dispose(): void;
}

const NOISE_SECONDS = 4;
const MASTER_LEVEL = 0.82;
const SMOOTH_TC = 0.35;
const SPATIAL_TC = 0.22;
const PENTATONIC_HZ: readonly number[] = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];

const NIGHT_STOPS: readonly [number, number][] = [
  [0.0, 1.0],
  [0.22, 0.12],
  [0.5, 0.0],
  [0.76, 0.08],
  [0.86, 0.62],
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-6) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / denom);
  return t * t * (3 - 2 * t);
}

function safeFreq(ctx: AudioContext, hz: number): number {
  return clamp(hz, 20, ctx.sampleRate * 0.45);
}

function computeNightWeight(timePhase: number): number {
  const phase = ((timePhase % 1) + 1) % 1;
  const count = NIGHT_STOPS.length;
  let idxA = count - 1;
  for (let i = 0; i < count; i += 1) {
    if (phase >= NIGHT_STOPS[i][0]) idxA = i;
    else break;
  }
  const idxB = (idxA + 1) % count;
  const [pA, wA] = NIGHT_STOPS[idxA];
  const [pB, wB] = NIGHT_STOPS[idxB];
  const span = idxB === 0 ? 1 - pA + pB : pB - pA;
  const dist = phase >= pA ? phase - pA : 1 - pA + phase;
  const rawT = span > 1e-5 ? clamp(dist / span, 0, 1) : 0;
  const t = rawT * rawT * (3 - 2 * rawT);
  return wA + (wB - wA) * t;
}

function seasonProximity(season: number, target: number): number {
  const s = ((season % 4) + 4) % 4;
  const d = Math.min(Math.abs(s - target), 4 - Math.abs(s - target));
  const t = clamp(1 - d, 0, 1);
  return t * t * (3 - 2 * t);
}

function crossfadeLoopSeam(data: Float32Array, fadeLen: number): void {
  const n = data.length;
  const len = Math.min(fadeLen, Math.floor(n / 8));
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const wA = Math.cos(t * Math.PI * 0.5);
    const wB = Math.sin(t * Math.PI * 0.5);
    const tailIdx = n - len + i;
    const blended = data[tailIdx] * wA + data[i] * wB;
    data[tailIdx] = blended;
  }
}

function createWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * NOISE_SECONDS));
  const buf = ctx.createBuffer(2, length, ctx.sampleRate);
  const fadeLen = Math.floor(ctx.sampleRate * 0.06);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.55;
    }
    crossfadeLoopSeam(data, fadeLen);
  }
  return buf;
}

function createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * NOISE_SECONDS));
  const buf = ctx.createBuffer(2, length, ctx.sampleRate);
  const fadeLen = Math.floor(ctx.sampleRate * 0.08);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buf.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    // Warm up Paul Kellet filter state before recording buffer
    for (let w = 0; w < 2048; w += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      b6 = white * 0.115926;
    }

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.075;
      b6 = white * 0.115926;
      data[i] = clamp(pink, -0.9, 0.9);
    }
    crossfadeLoopSeam(data, fadeLen);
  }
  return buf;
}

function createLoopSource(ctx: AudioContext, buffer: AudioBuffer, offsetSec: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.start(0, offsetSec % buffer.duration);
  return src;
}

function triggerCricketBurst(ctx: AudioContext, dest: AudioNode, gainScale: number): void {
  const now = ctx.currentTime + 0.01;
  const freq = safeFreq(ctx, 4300 + Math.random() * 400);
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  const peak = 0.013 * gainScale;
  env.gain.setValueAtTime(0.0001, now);
  for (let p = 0; p < 3; p += 1) {
    const t0 = now + p * 0.068;
    env.gain.linearRampToValueAtTime(peak, t0 + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);
  }

  let outNode: AudioNode = env;
  let panner: StereoPannerNode | null = null;
  if (typeof ctx.createStereoPanner === 'function') {
    panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime((Math.random() * 2 - 1) * 0.65, now);
    env.connect(panner);
    outNode = panner;
  }

  osc.connect(env);
  outNode.connect(dest);
  osc.onended = () => {
    osc.disconnect();
    env.disconnect();
    panner?.disconnect();
  };
  osc.start(now);
  osc.stop(now + 0.24);
}

function triggerModalChime(ctx: AudioContext, dest: AudioNode, gainScale: number): void {
  const now = ctx.currentTime + 0.01;
  const baseHz = PENTATONIC_HZ[Math.floor(Math.random() * PENTATONIC_HZ.length)];
  const partialHz = safeFreq(ctx, baseHz * 2.76);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  const gain2 = ctx.createGain();
  const mix = ctx.createGain();

  osc1.type = 'sine';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(safeFreq(ctx, baseHz), now);
  osc2.frequency.setValueAtTime(partialHz, now);

  const peak = 0.03 * gainScale;
  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.linearRampToValueAtTime(peak, now + 0.012);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

  gain2.gain.setValueAtTime(0.0001, now);
  gain2.gain.linearRampToValueAtTime(peak * 0.28, now + 0.008);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

  osc1.connect(gain1);
  osc2.connect(gain2);
  gain1.connect(mix);
  gain2.connect(mix);

  let panner: StereoPannerNode | null = null;
  if (typeof ctx.createStereoPanner === 'function') {
    panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime((Math.random() * 2 - 1) * 0.5, now);
    mix.connect(panner);
    panner.connect(dest);
  } else {
    mix.connect(dest);
  }

  osc1.onended = () => {
    osc1.disconnect();
    osc2.disconnect();
    gain1.disconnect();
    gain2.disconnect();
    mix.disconnect();
    panner?.disconnect();
  };
  osc1.start(now);
  osc2.start(now);
  osc2.stop(now + 0.96);
  osc1.stop(now + 2.26);
}

function triggerMicroSfx(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  pinkBuf: AudioBuffer,
  kind: MicroSfxKind,
  v4State: V4SfxState,
): void {
  if (triggerV4MicroSfx(ctx, dest, whiteBuf, pinkBuf, kind, v4State)) return;
  if (triggerV3MicroSfx(ctx, dest, whiteBuf, kind)) return;
  if (triggerV2MicroSfx(ctx, dest, whiteBuf, kind)) return;
  const now = ctx.currentTime;

  if (kind === 'tap') {
    const click = ctx.createBufferSource();
    click.buffer = whiteBuf;
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.setValueAtTime(safeFreq(ctx, 2200), now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.005);
    click.connect(hpf);
    hpf.connect(clickGain);
    clickGain.connect(dest);
    click.onended = () => {
      click.disconnect();
      hpf.disconnect();
      clickGain.disconnect();
    };
    click.start(now, Math.random() * 2, 0.006);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.026);
    oscGain.gain.setValueAtTime(0.14, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(oscGain);
    oscGain.connect(dest);
    osc.onended = () => {
      osc.disconnect();
      oscGain.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.032);
    return;
  }

  if (kind === 'rail') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(520, now);
    osc2.frequency.setValueAtTime(1040, now);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.13, now + 0.003);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.045, now + 0.002);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(dest);
    g2.connect(dest);
    osc1.onended = () => {
      osc1.disconnect();
      osc2.disconnect();
      g1.disconnect();
      g2.disconnect();
    };
    osc1.start(now);
    osc2.start(now);
    osc2.stop(now + 0.045);
    osc1.stop(now + 0.068);
    return;
  }

  if (kind === 'fly') {
    const src = ctx.createBufferSource();
    src.buffer = whiteBuf;
    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.Q.setValueAtTime(2.2, now);
    bpf.frequency.setValueAtTime(280, now);
    bpf.frequency.exponentialRampToValueAtTime(980, now + 0.11);
    bpf.frequency.exponentialRampToValueAtTime(360, now + 0.26);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.075);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    src.connect(bpf);
    bpf.connect(gain);
    gain.connect(dest);
    src.onended = () => {
      src.disconnect();
      bpf.disconnect();
      gain.disconnect();
    };
    src.start(now, Math.random() * 2, 0.28);
    return;
  }

  if (kind === 'dismiss') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.045);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
    osc.connect(gain);
    gain.connect(dest);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.055);
    return;
  }

  // 'mechanic': tactile wood/brass detent + subtle warm harmonic chime
  const tick = ctx.createBufferSource();
  tick.buffer = whiteBuf;
  const tickBpf = ctx.createBiquadFilter();
  tickBpf.type = 'bandpass';
  tickBpf.frequency.setValueAtTime(safeFreq(ctx, 1800), now);
  tickBpf.Q.setValueAtTime(3.2, now);
  const tickGain = ctx.createGain();
  tickGain.gain.setValueAtTime(0.09, now);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.008);
  tick.connect(tickBpf);
  tickBpf.connect(tickGain);
  tickGain.connect(dest);
  tick.onended = () => {
    tick.disconnect();
    tickBpf.disconnect();
    tickGain.disconnect();
  };
  tick.start(now, Math.random() * 2, 0.012);

  const chimeA = ctx.createOscillator();
  const chimeB = ctx.createOscillator();
  const gA = ctx.createGain();
  const gB = ctx.createGain();
  chimeA.type = 'sine';
  chimeB.type = 'sine';
  chimeA.frequency.setValueAtTime(587.33, now + 0.006);
  chimeB.frequency.setValueAtTime(880.0, now + 0.042);
  gA.gain.setValueAtTime(0.0001, now + 0.006);
  gA.gain.linearRampToValueAtTime(0.11, now + 0.012);
  gA.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  gB.gain.setValueAtTime(0.0001, now + 0.042);
  gB.gain.linearRampToValueAtTime(0.085, now + 0.048);
  gB.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
  chimeA.connect(gA);
  chimeB.connect(gB);
  gA.connect(dest);
  gB.connect(dest);
  chimeB.onended = () => {
    chimeA.disconnect();
    chimeB.disconnect();
    gA.disconnect();
    gB.disconnect();
  };
  chimeA.start(now + 0.006);
  chimeA.stop(now + 0.15);
  chimeB.start(now + 0.042);
  chimeB.stop(now + 0.21);
}

function playSinePartial(
  ctx: AudioContext,
  dest: AudioNode,
  hz: number,
  startAt: number,
  attack: number,
  decay: number,
  peak: number,
  type: OscillatorType = 'sine',
  endHz?: number,
): void {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(safeFreq(ctx, hz), startAt);
  if (endHz !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(safeFreq(ctx, endHz), startAt + decay);
  }
  env.gain.setValueAtTime(0.0001, startAt);
  env.gain.linearRampToValueAtTime(peak, startAt + Math.max(0.002, attack));
  env.gain.exponentialRampToValueAtTime(0.0001, startAt + decay);
  osc.connect(env);
  env.connect(dest);
  osc.onended = () => {
    osc.disconnect();
    env.disconnect();
  };
  osc.start(startAt);
  osc.stop(startAt + decay + 0.02);
}

function playNoiseTransient(
  ctx: AudioContext,
  dest: AudioNode,
  buf: AudioBuffer,
  startAt: number,
  dur: number,
  filterType: BiquadFilterType,
  hz: number,
  q: number,
  peak: number,
): void {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const flt = ctx.createBiquadFilter();
  flt.type = filterType;
  flt.frequency.setValueAtTime(safeFreq(ctx, hz), startAt);
  flt.Q.setValueAtTime(q, startAt);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startAt);
  env.gain.linearRampToValueAtTime(peak, startAt + Math.min(0.002, dur * 0.25));
  env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
  src.connect(flt);
  flt.connect(env);
  env.connect(dest);
  src.onended = () => {
    src.disconnect();
    flt.disconnect();
    env.disconnect();
  };
  src.start(startAt, Math.random() * Math.max(0.1, buf.duration - dur - 0.1), dur + 0.01);
}

function triggerV2MicroSfx(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  kind: MicroSfxKind,
): boolean {
  const now = ctx.currentTime;

  if (kind === 'bell') {
    // Authentic cast-brass Star Ferry ship's bell: 660 + 1320 + 1995 Hz inharmonic bronze partials
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.008, 'bandpass', 3100, 3.0, 0.065);
    playSinePartial(ctx, dest, 660, now, 0.005, 1.65, 0.145);
    playSinePartial(ctx, dest, 1320, now, 0.004, 1.05, 0.075);
    playSinePartial(ctx, dest, 1995, now, 0.003, 0.68, 0.042);
    return true;
  }

  if (kind === 'omikuji') {
    // 3 rapid wooden bamboo/cedar rattle clicks + gentle temple chime
    const clicks: readonly [number, number, number][] = [
      [0.0, 1520, 510],
      [0.088, 1760, 595],
      [0.175, 1960, 545],
    ];
    for (let i = 0; i < clicks.length; i += 1) {
      const [off, noiseHz, woodHz] = clicks[i];
      playNoiseTransient(ctx, dest, whiteBuf, now + off, 0.02, 'bandpass', noiseHz, 6.2, 0.085);
      playSinePartial(ctx, dest, woodHz, now + off, 0.002, 0.028, 0.072);
    }
    playSinePartial(ctx, dest, 528, now + 0.27, 0.008, 1.15, 0.092);
    playSinePartial(ctx, dest, 1056, now + 0.27, 0.006, 0.62, 0.028);
    return true;
  }

  if (kind === 'correct') {
    // Crisp ascending two-note jade chime: C5 -> G5
    playSinePartial(ctx, dest, 523.25, now, 0.005, 0.34, 0.12);
    playSinePartial(ctx, dest, 1046.5, now, 0.004, 0.16, 0.022, 'triangle');
    playSinePartial(ctx, dest, 783.99, now + 0.075, 0.005, 0.54, 0.135);
    playSinePartial(ctx, dest, 1567.98, now + 0.075, 0.004, 0.24, 0.025, 'triangle');
    return true;
  }

  if (kind === 'wrong') {
    // Soft damped wooden knock: 220 Hz -> 165 Hz
    const osc = ctx.createOscillator();
    const lpf = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.085);
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(safeFreq(ctx, 620), now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.145, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
    osc.connect(lpf);
    lpf.connect(env);
    env.connect(dest);
    osc.onended = () => {
      osc.disconnect();
      lpf.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.12);
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.012, 'bandpass', 460, 2.6, 0.05);
    return true;
  }

  if (kind === 'shutter') {
    // Vintage twin-lens SLR double-click: 2ms filtered noise burst + 18ms mirror return
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.005, 'highpass', 2800, 0.8, 0.18);
    playSinePartial(ctx, dest, 1150, now, 0.001, 0.008, 0.075, 'sine', 440);
    playNoiseTransient(ctx, dest, whiteBuf, now + 0.018, 0.014, 'bandpass', 1850, 1.8, 0.145);
    playSinePartial(ctx, dest, 290, now + 0.018, 0.002, 0.024, 0.088, 'sine', 115);
    return true;
  }

  if (kind === 'glass_chime') {
    // Delicate crystalline apothecary bell: 1046 Hz + 2093 Hz soft sine
    playSinePartial(ctx, dest, 1046.5, now, 0.007, 1.15, 0.098);
    playSinePartial(ctx, dest, 2093.0, now, 0.005, 0.75, 0.052);
    return true;
  }

  if (kind === 'chime' || kind === 'chime_done') {
    // Warm acoustic harmonic pluck: D4 + A4 + F#5
    const notes: readonly [number, number, number][] = [
      [293.66, 0.0, 0.095],
      [440.0, 0.026, 0.085],
      [739.99, 0.052, 0.075],
    ];
    for (let i = 0; i < notes.length; i += 1) {
      const [hz, off, peak] = notes[i];
      const t0 = now + off;
      const oscT = ctx.createOscillator();
      const oscS = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const env = ctx.createGain();
      oscT.type = 'triangle';
      oscS.type = 'sine';
      oscT.frequency.setValueAtTime(safeFreq(ctx, hz), t0);
      oscS.frequency.setValueAtTime(safeFreq(ctx, hz), t0);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(safeFreq(ctx, 2200), t0);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peak, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.05);
      oscT.connect(lpf);
      oscS.connect(lpf);
      lpf.connect(env);
      env.connect(dest);
      oscT.onended = () => {
        oscT.disconnect();
        oscS.disconnect();
        lpf.disconnect();
        env.disconnect();
      };
      oscT.start(t0);
      oscS.start(t0);
      oscT.stop(t0 + 1.08);
      oscS.stop(t0 + 1.08);
    }
    return true;
  }

  if (kind === 'page') {
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.036, 'highpass', 2400, 0.9, 0.07);
    return true;
  }

  return false;
}

function triggerGullCall(ctx: AudioContext, dest: AudioNode, gainScale = 1.0): void {
  const now = ctx.currentTime;
  const jitter = 0.97 + Math.random() * 0.06;
  const oscTri = ctx.createOscillator();
  const oscSine = ctx.createOscillator();
  const bpf = ctx.createBiquadFilter();
  const env = ctx.createGain();

  oscTri.type = 'triangle';
  oscSine.type = 'sine';
  const startHz = safeFreq(ctx, 1480 * jitter);
  const apexHz = safeFreq(ctx, 2080 * jitter);
  const endHz = safeFreq(ctx, 1180 * jitter);
  oscTri.frequency.setValueAtTime(startHz, now);
  oscTri.frequency.exponentialRampToValueAtTime(apexHz, now + 0.09);
  oscTri.frequency.exponentialRampToValueAtTime(endHz, now + 0.37);
  oscSine.frequency.setValueAtTime(startHz, now);
  oscSine.frequency.exponentialRampToValueAtTime(apexHz, now + 0.09);
  oscSine.frequency.exponentialRampToValueAtTime(endHz, now + 0.37);

  bpf.type = 'bandpass';
  bpf.frequency.setValueAtTime(safeFreq(ctx, 1750), now);
  bpf.Q.setValueAtTime(3.2, now);

  const peak = 0.055 * gainScale;
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(peak, now + 0.065);
  env.gain.linearRampToValueAtTime(peak * 0.85, now + 0.14);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.39);

  oscTri.connect(bpf);
  oscSine.connect(bpf);
  bpf.connect(env);
  const pan = (Math.random() * 2 - 1) * 0.65;
  const panner = connectWithPan(ctx, env, dest, pan, now);
  oscTri.onended = () => {
    oscTri.disconnect();
    oscSine.disconnect();
    bpf.disconnect();
    env.disconnect();
    panner?.disconnect();
  };
  oscTri.start(now);
  oscSine.start(now);
  oscTri.stop(now + 0.41);
  oscSine.stop(now + 0.41);
}

function triggerV3MicroSfx(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  kind: MicroSfxKind,
): boolean {
  const now = ctx.currentTime;

  if (kind === 'ferry_horn') {
    // Authentic warm Victoria Harbour dual low-brass horn (130.81 Hz saw + 196.00 Hz tri +4c)
    const oscSaw = ctx.createOscillator();
    const oscTri = ctx.createOscillator();
    const lpf = ctx.createBiquadFilter();
    const env = ctx.createGain();
    oscSaw.type = 'sawtooth';
    oscTri.type = 'triangle';
    oscSaw.frequency.setValueAtTime(safeFreq(ctx, 130.81), now);
    oscTri.frequency.setValueAtTime(safeFreq(ctx, 196.0), now);
    oscTri.detune.setValueAtTime(4, now);

    lpf.type = 'lowpass';
    lpf.Q.setValueAtTime(1.4, now);
    lpf.frequency.setValueAtTime(safeFreq(ctx, 460), now);
    lpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 340), now + 1.23);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.06);
    env.gain.linearRampToValueAtTime(0.16, now + 0.68);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.23);

    oscSaw.connect(lpf);
    oscTri.connect(lpf);
    lpf.connect(env);
    env.connect(dest);
    oscSaw.onended = () => {
      oscSaw.disconnect();
      oscTri.disconnect();
      lpf.disconnect();
      env.disconnect();
    };
    oscSaw.start(now);
    oscTri.start(now);
    oscSaw.stop(now + 1.25);
    oscTri.stop(now + 1.25);
    return true;
  }

  if (kind === 'water_plink') {
    // Crystalline ocean droplet sine (620 -> 1180 Hz in 65ms, +-6% jitter) + upper shimmer
    const jitter = 0.94 + Math.random() * 0.12;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(safeFreq(ctx, 620 * jitter), now);
    osc.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 1180 * jitter), now + 0.065);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(env);
    env.connect(dest);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.24);
    playSinePartial(ctx, dest, 1860 * jitter, now, 0.004, 0.08, 0.035, 'sine', 2360 * jitter);
    return true;
  }

  if (kind === 'gull_call') {
    triggerGullCall(ctx, dest, 1.0);
    return true;
  }

  if (kind === 'blueprint_toggle') {
    // Crisp architectural drafting click: 10ms HPF noise snap + dual-sine detent
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.01, 'highpass', 3400, 0.9, 0.09);
    playSinePartial(ctx, dest, 880, now, 0.002, 0.045, 0.075);
    playSinePartial(ctx, dest, 1320, now + 0.003, 0.002, 0.045, 0.05);
    return true;
  }

  return false;
}

interface V4SfxState {
  lastThunderAt: number;
}

const THUNDER_COOLDOWN_SEC = 8.0;
const LANTERN_CHIME_NOTES: readonly [number, number][] = [
  [523.25, 0.0], // C5
  [587.33, 0.11], // D5
  [783.99, 0.22], // G5
  [880.0, 0.34], // A5
  [1174.66, 0.48], // D6
];

function triggerV4MicroSfx(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  pinkBuf: AudioBuffer,
  kind: MicroSfxKind,
  state: V4SfxState,
): boolean {
  const now = ctx.currentTime;

  if (kind === 'lantern_chime') {
    const lastIdx = LANTERN_CHIME_NOTES.length - 1;
    for (let i = 0; i < LANTERN_CHIME_NOTES.length; i += 1) {
      const [hz, offset] = LANTERN_CHIME_NOTES[i];
      const u = i / lastIdx;
      const t0 = now + offset;
      const fundDecay = 1.15 + u * 0.5;
      const fundPeak = 0.085 - u * 0.02;
      const pan = -0.35 + u * 0.7;

      const noteBus = ctx.createGain();
      const panner = connectWithPan(ctx, noteBus, dest, pan, t0);

      const osc1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(safeFreq(ctx, hz), t0);
      g1.gain.setValueAtTime(0.0001, t0);
      g1.gain.linearRampToValueAtTime(fundPeak, t0 + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.0001, t0 + fundDecay);
      osc1.connect(g1);
      g1.connect(noteBus);

      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(safeFreq(ctx, hz * 2), t0);
      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.linearRampToValueAtTime(0.022, t0 + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
      osc2.connect(g2);
      g2.connect(noteBus);

      const osc3 = ctx.createOscillator();
      const g3 = ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(safeFreq(ctx, hz * 3.98), t0);
      g3.gain.setValueAtTime(0.0001, t0);
      g3.gain.linearRampToValueAtTime(0.009, t0 + 0.003);
      g3.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
      osc3.connect(g3);
      g3.connect(noteBus);

      let remaining = 3;
      const releaseBus = (): void => {
        remaining -= 1;
        if (remaining > 0) return;
        noteBus.disconnect();
        panner?.disconnect();
      };
      osc3.onended = () => {
        osc3.disconnect();
        g3.disconnect();
        releaseBus();
      };
      osc2.onended = () => {
        osc2.disconnect();
        g2.disconnect();
        releaseBus();
      };
      osc1.onended = () => {
        osc1.disconnect();
        g1.disconnect();
        releaseBus();
      };

      osc1.start(t0);
      osc2.start(t0);
      osc3.start(t0);
      osc3.stop(t0 + 0.37);
      osc2.stop(t0 + 0.67);
      osc1.stop(t0 + fundDecay + 0.02);
    }
    return true;
  }

  if (kind === 'thunder_distant') {
    if (now - state.lastThunderAt < THUNDER_COOLDOWN_SEC) return true;
    state.lastThunderAt = now;

    const dur = 2.6;
    const thunderMix = ctx.createGain();
    const pan = (Math.random() * 2 - 1) * 0.45;
    const panner = connectWithPan(ctx, thunderMix, dest, pan, now);

    // Pink noise 2.6s slice through 2 cascaded lowpass filters
    const src = ctx.createBufferSource();
    src.buffer = pinkBuf;
    const lpf1 = ctx.createBiquadFilter();
    lpf1.type = 'lowpass';
    lpf1.Q.setValueAtTime(1.6, now);
    lpf1.frequency.setValueAtTime(safeFreq(ctx, 95), now);
    lpf1.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 42), now + dur);

    const lpf2 = ctx.createBiquadFilter();
    lpf2.type = 'lowpass';
    lpf2.Q.setValueAtTime(0.8, now);
    lpf2.frequency.setValueAtTime(safeFreq(ctx, 88), now);
    lpf2.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 48), now + dur);

    const noiseEnv = ctx.createGain();
    noiseEnv.gain.setValueAtTime(0.0001, now);
    noiseEnv.gain.linearRampToValueAtTime(0.14, now + 0.38);
    noiseEnv.gain.linearRampToValueAtTime(0.075, now + 1.05);
    noiseEnv.gain.linearRampToValueAtTime(0.11, now + 1.55);
    noiseEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(lpf1);
    lpf1.connect(lpf2);
    lpf2.connect(noiseEnv);
    noiseEnv.connect(thunderMix);

    // Soft 48 -> 36 Hz sub-bass sine body following twin-crest roll
    const body = ctx.createOscillator();
    const bodyEnv = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(safeFreq(ctx, 48), now);
    body.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 36), now + dur);
    bodyEnv.gain.setValueAtTime(0.0001, now);
    bodyEnv.gain.linearRampToValueAtTime(0.045, now + 0.38);
    bodyEnv.gain.linearRampToValueAtTime(0.024, now + 1.05);
    bodyEnv.gain.linearRampToValueAtTime(0.035, now + 1.55);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    body.connect(bodyEnv);
    bodyEnv.connect(thunderMix);

    let remaining = 2;
    const releaseMix = (): void => {
      remaining -= 1;
      if (remaining > 0) return;
      thunderMix.disconnect();
      panner?.disconnect();
    };
    src.onended = () => {
      src.disconnect();
      lpf1.disconnect();
      lpf2.disconnect();
      noiseEnv.disconnect();
      releaseMix();
    };
    body.onended = () => {
      body.disconnect();
      bodyEnv.disconnect();
      releaseMix();
    };

    const maxOffset = Math.max(0, pinkBuf.duration - dur - 0.06);
    src.start(now, Math.random() * maxOffset, dur + 0.02);
    body.start(now);
    body.stop(now + dur + 0.04);
    return true;
  }

  if (kind === 'camera_film') {
    // 0-10ms brass detent
    playNoiseTransient(ctx, dest, whiteBuf, now, 0.01, 'bandpass', 2900, 3.8, 0.11);
    playSinePartial(ctx, dest, 940, now, 0.002, 0.009, 0.065, 'sine', 420);

    // 10-45ms sprocket ratchet whirr
    const whirrStart = now + 0.01;
    const whirrDur = 0.035;
    const wSrc = ctx.createBufferSource();
    wSrc.buffer = whiteBuf;
    const wBpf = ctx.createBiquadFilter();
    wBpf.type = 'bandpass';
    wBpf.Q.setValueAtTime(4.5, whirrStart);
    wBpf.frequency.setValueAtTime(safeFreq(ctx, 1450), whirrStart);
    wBpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 2150), whirrStart + whirrDur);
    const wEnv = ctx.createGain();
    wEnv.gain.setValueAtTime(0.0001, whirrStart);
    wEnv.gain.linearRampToValueAtTime(0.06, whirrStart + 0.004);
    wEnv.gain.linearRampToValueAtTime(0.052, whirrStart + whirrDur - 0.005);
    wEnv.gain.exponentialRampToValueAtTime(0.0001, whirrStart + whirrDur);
    wSrc.connect(wBpf);
    wBpf.connect(wEnv);
    wEnv.connect(dest);
    wSrc.onended = () => {
      wSrc.disconnect();
      wBpf.disconnect();
      wEnv.disconnect();
    };
    wSrc.start(whirrStart, Math.random() * Math.max(0.1, whiteBuf.duration - whirrDur - 0.1), whirrDur + 0.01);

    // 3 sprocket micro-ticks at 12/24/36ms + crisp 44ms latch click
    playNoiseTransient(ctx, dest, whiteBuf, now + 0.012, 0.004, 'bandpass', 3400, 5.5, 0.055);
    playNoiseTransient(ctx, dest, whiteBuf, now + 0.024, 0.004, 'bandpass', 3750, 5.5, 0.055);
    playNoiseTransient(ctx, dest, whiteBuf, now + 0.036, 0.004, 'bandpass', 4100, 5.5, 0.055);
    playNoiseTransient(ctx, dest, whiteBuf, now + 0.044, 0.005, 'highpass', 3600, 1.0, 0.095);
    playSinePartial(ctx, dest, 1680, now + 0.044, 0.002, 0.006, 0.048, 'sine', 980);
    return true;
  }

  return false;
}

const FIREWORK_SHELLS: readonly [number, number, number, number, number][] = [
  // [burstSec, pan, weight, crackleCount, tailSec] — synced to CP_Fireworks 5 staggered shells (9.5s)
  [0.55, 0.06, 0.88, 10, 1.9],
  [1.75, 0.52, 0.84, 9, 1.8],
  [2.85, -0.5, 0.86, 11, 2.0],
  [4.05, 0.22, 0.92, 12, 2.1],
  [5.3, 0.0, 1.15, 18, 3.4],
];

function connectWithPan(
  ctx: AudioContext,
  from: AudioNode,
  dest: AudioNode,
  panValue: number,
  at: number,
): StereoPannerNode | null {
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(clamp(panValue, -0.85, 0.85), at);
    from.connect(p);
    p.connect(dest);
    return p;
  }
  from.connect(dest);
  return null;
}

function scheduleFireworksFinale(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  pinkBuf: AudioBuffer,
  activeStops: Set<() => void>,
): void {
  const base = ctx.currentTime + 0.02;
  const track = (
    src: AudioScheduledSourceNode,
    cleanupNodes: readonly (AudioNode | null)[],
  ): void => {
    const teardown = (): void => {
      activeStops.delete(teardown);
      try {
        src.stop();
      } catch {}
      for (let i = 0; i < cleanupNodes.length; i += 1) {
        try {
          cleanupNodes[i]?.disconnect();
        } catch {}
      }
    };
    activeStops.add(teardown);
    src.onended = () => {
      activeStops.delete(teardown);
      for (let i = 0; i < cleanupNodes.length; i += 1) {
        try {
          cleanupNodes[i]?.disconnect();
        } catch {}
      }
    };
  };

  for (let s = 0; s < FIREWORK_SHELLS.length; s += 1) {
    const [burstSec, pan, weight, crackleCount, tailSec] = FIREWORK_SHELLS[s];
    const tBurst = base + burstSec;
    const tWhistle = Math.max(base, tBurst - 0.5);
    const whistleDur = Math.max(0.18, tBurst - tWhistle - 0.02);

    // 1. Soft rising launch whistle sweep
    const wSrc = ctx.createBufferSource();
    wSrc.buffer = pinkBuf;
    const wBpf = ctx.createBiquadFilter();
    wBpf.type = 'bandpass';
    wBpf.Q.setValueAtTime(7.0, tWhistle);
    wBpf.frequency.setValueAtTime(safeFreq(ctx, 480 + s * 28), tWhistle);
    wBpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 1680 + s * 45), tWhistle + whistleDur);
    const wEnv = ctx.createGain();
    wEnv.gain.setValueAtTime(0.0001, tWhistle);
    wEnv.gain.linearRampToValueAtTime(0.044 * weight, tWhistle + whistleDur * 0.72);
    wEnv.gain.exponentialRampToValueAtTime(0.0001, tWhistle + whistleDur);
    wSrc.connect(wBpf);
    wBpf.connect(wEnv);
    const wPan = connectWithPan(ctx, wEnv, dest, pan, tWhistle);
    track(wSrc, [wSrc, wBpf, wEnv, wPan]);
    wSrc.start(tWhistle, (s * 0.73) % 2.5, whistleDur + 0.02);

    // 2. Warm low-pass sub-thump boom + air pressure bloom
    const sub = ctx.createOscillator();
    const subEnv = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(132 - s * 4, tBurst);
    sub.frequency.exponentialRampToValueAtTime(36, tBurst + 0.34);
    subEnv.gain.setValueAtTime(0.0001, tBurst);
    subEnv.gain.linearRampToValueAtTime(0.24 * weight, tBurst + 0.012);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, tBurst + 0.44);
    sub.connect(subEnv);
    const subPan = connectWithPan(ctx, subEnv, dest, pan * 0.65, tBurst);
    track(sub, [sub, subEnv, subPan]);
    sub.start(tBurst);
    sub.stop(tBurst + 0.46);

    const boom = ctx.createBufferSource();
    boom.buffer = pinkBuf;
    const boomLpf = ctx.createBiquadFilter();
    boomLpf.type = 'lowpass';
    boomLpf.Q.setValueAtTime(0.95, tBurst);
    boomLpf.frequency.setValueAtTime(safeFreq(ctx, 780), tBurst);
    boomLpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 165), tBurst + 0.68);
    const boomEnv = ctx.createGain();
    boomEnv.gain.setValueAtTime(0.0001, tBurst);
    boomEnv.gain.linearRampToValueAtTime(0.26 * weight, tBurst + 0.014);
    boomEnv.gain.exponentialRampToValueAtTime(0.0001, tBurst + 0.82);
    boom.connect(boomLpf);
    boomLpf.connect(boomEnv);
    const boomPan = connectWithPan(ctx, boomEnv, dest, pan, tBurst);
    track(boom, [boom, boomLpf, boomEnv, boomPan]);
    boom.start(tBurst, (s * 1.13 + 0.3) % 2.4, 0.86);

    // 3. Twinkling high-passed crackle tail
    for (let c = 0; c < crackleCount; c += 1) {
      const frac = (c + 0.4) / crackleCount;
      const tPop = tBurst + 0.16 + Math.pow(frac, 1.18) * tailSec + ((c * 17) % 7) * 0.012;
      const dur = 0.016 + ((c * 13) % 5) * 0.003;
      const cSrc = ctx.createBufferSource();
      cSrc.buffer = whiteBuf;
      const cHpf = ctx.createBiquadFilter();
      cHpf.type = 'highpass';
      cHpf.frequency.setValueAtTime(safeFreq(ctx, 3000 + ((c * 613 + s * 419) % 3400)), tPop);
      const cEnv = ctx.createGain();
      const fade = 1 - frac * 0.68;
      cEnv.gain.setValueAtTime(0.0001, tPop);
      cEnv.gain.linearRampToValueAtTime(0.046 * weight * fade, tPop + 0.002);
      cEnv.gain.exponentialRampToValueAtTime(0.0001, tPop + dur);
      cSrc.connect(cHpf);
      cHpf.connect(cEnv);
      const cPan = connectWithPan(ctx, cEnv, dest, pan + Math.sin(c * 2.3 + s) * 0.36, tPop);
      track(cSrc, [cSrc, cHpf, cEnv, cPan]);
      cSrc.start(tPop, ((c * 0.37 + s * 0.61) % 3.2), dur + 0.01);
    }
  }

  // 4. Crowning ceremonial D-major pentatonic shimmer on Shell 4 (5.30s -> ~9.25s)
  const finaleChord: readonly number[] = [587.33, 739.99, 880.0, 1174.66];
  for (let i = 0; i < finaleChord.length; i += 1) {
    const t0 = base + 5.36 + i * 0.085;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(safeFreq(ctx, finaleChord[i]), t0);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.055 - i * 0.007, t0 + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.4);
    osc.connect(env);
    const p = connectWithPan(ctx, env, dest, (i - 1.5) * 0.22, t0);
    track(osc, [osc, env, p]);
    osc.start(t0);
    osc.stop(t0 + 3.46);
  }
}

// 3-Mood Procedural HQ Vinyl Music Synthesizer (0 external files, 0 KB network)
const HEARTH_CHORDS: readonly (readonly number[])[] = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj7
  [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
  [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
];
const HEARTH_ARP: readonly number[] = [0, 1, 2, 3, 2, 4, 3, 1];

const RAIN_CHORDS: readonly (readonly number[])[] = [
  [110.0, 220.0, 246.94, 261.63, 329.63, 392.0], // Am9
  [87.31, 174.61, 196.0, 220.0, 261.63, 329.63], // Fmaj9
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
  [164.81, 220.0, 246.94, 293.66, 329.63], // E7sus4
];

const LOFI_CHORDS: readonly (readonly number[])[] = [
  [146.83, 261.63, 329.63, 349.23, 440.0], // Dm9
  [98.0, 246.94, 293.66, 329.63, 349.23], // G13
  [130.81, 246.94, 293.66, 329.63, 392.0], // Cmaj9
  [110.0, 196.0, 246.94, 261.63, 329.63], // Am9
];

function playFeltRhodesNote(
  ctx: AudioContext,
  dest: AudioNode,
  hz: number,
  at: number,
  dur: number,
  peak: number,
  cutoffHz: number,
  detuneCents = 0,
  pan = 0,
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const tineGain = ctx.createGain();
  const lpf = ctx.createBiquadFilter();
  const env = ctx.createGain();
  osc1.type = 'sine';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(safeFreq(ctx, hz), at);
  osc2.frequency.setValueAtTime(safeFreq(ctx, hz * 2), at);
  if (detuneCents !== 0) {
    osc1.detune.setValueAtTime(detuneCents, at);
    osc2.detune.setValueAtTime(detuneCents * 1.4, at);
  }
  tineGain.gain.setValueAtTime(0.18, at);
  tineGain.gain.exponentialRampToValueAtTime(0.015, at + Math.min(0.32, dur * 0.45));
  lpf.type = 'lowpass';
  lpf.Q.setValueAtTime(0.75, at);
  lpf.frequency.setValueAtTime(safeFreq(ctx, cutoffHz), at);
  lpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, cutoffHz * 0.58), at + dur);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(peak, at + 0.016);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc1.connect(lpf);
  osc2.connect(tineGain);
  tineGain.connect(lpf);
  lpf.connect(env);
  const p = connectWithPan(ctx, env, dest, pan, at);
  osc1.onended = () => {
    osc1.disconnect();
    osc2.disconnect();
    tineGain.disconnect();
    lpf.disconnect();
    env.disconnect();
    p?.disconnect();
  };
  osc1.start(at);
  osc2.start(at);
  osc1.stop(at + dur + 0.03);
  osc2.stop(at + dur + 0.03);
}

function playFoghornSwell(ctx: AudioContext, dest: AudioNode, at: number, rootHz: number): void {
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const lpf = ctx.createBiquadFilter();
  const env = ctx.createGain();
  oscA.type = 'sawtooth';
  oscB.type = 'triangle';
  oscA.frequency.setValueAtTime(safeFreq(ctx, rootHz), at);
  oscB.frequency.setValueAtTime(safeFreq(ctx, rootHz * 1.498), at);
  oscA.detune.setValueAtTime(-5, at);
  lpf.type = 'lowpass';
  lpf.Q.setValueAtTime(0.9, at);
  lpf.frequency.setValueAtTime(safeFreq(ctx, 210), at);
  lpf.frequency.linearRampToValueAtTime(safeFreq(ctx, 310), at + 1.1);
  lpf.frequency.exponentialRampToValueAtTime(safeFreq(ctx, 165), at + 2.75);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.linearRampToValueAtTime(0.045, at + 1.05);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 2.8);
  oscA.connect(lpf);
  oscB.connect(lpf);
  lpf.connect(env);
  const p = connectWithPan(ctx, env, dest, -0.34, at);
  oscA.onended = () => {
    oscA.disconnect();
    oscB.disconnect();
    lpf.disconnect();
    env.disconnect();
    p?.disconnect();
  };
  oscA.start(at);
  oscB.start(at);
  oscA.stop(at + 2.85);
  oscB.stop(at + 2.85);
}

function playVinylCrackle(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  at: number,
  warmWood: boolean,
): void {
  const hz = warmWood ? 1600 + Math.random() * 2600 : 3200 + Math.random() * 3400;
  const dur = warmWood ? 0.004 + Math.random() * 0.006 : 0.002 + Math.random() * 0.004;
  const peak = warmWood ? 0.022 + Math.random() * 0.026 : 0.012 + Math.random() * 0.018;
  playNoiseTransient(ctx, dest, whiteBuf, at, dur, 'bandpass', hz, 2.6, peak);
}

function playLofiStepGroove(
  ctx: AudioContext,
  dest: AudioNode,
  whiteBuf: AudioBuffer,
  stepInBar: number,
  at: number,
): void {
  // Muted low-pass sub-kick on beat 1 (step 0) & syncopated ghost (step 5)
  if (stepInBar === 0 || stepInBar === 5) {
    const osc = ctx.createOscillator();
    const lpf = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(62, at);
    osc.frequency.exponentialRampToValueAtTime(36, at + 0.09);
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(185, at);
    const peak = stepInBar === 0 ? 0.145 : 0.095;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(peak, at + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
    osc.connect(lpf);
    lpf.connect(env);
    env.connect(dest);
    osc.onended = () => {
      osc.disconnect();
      lpf.disconnect();
      env.disconnect();
    };
    osc.start(at);
    osc.stop(at + 0.125);
  }
  // Muted low-pass wooden rim + soft brush on beats 2 & 4 (steps 2, 6)
  if (stepInBar === 2 || stepInBar === 6) {
    playNoiseTransient(ctx, dest, whiteBuf, at, 0.016, 'bandpass', 740, 4.0, 0.058);
    playNoiseTransient(ctx, dest, whiteBuf, at + 0.003, 0.052, 'bandpass', 2400, 1.4, 0.032);
  }
  // Whisper brushed hi-hat on eighth notes
  const hatPeak = stepInBar % 2 === 1 ? 0.022 : 0.013;
  playNoiseTransient(ctx, dest, whiteBuf, at, 0.026, 'bandpass', 5400, 1.8, hatPeak);
}

interface VinylSynthController {
  setMood(mood: VinylMood | null): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

const VINYL_STEP_SEC: Record<VinylMood, number> = {
  hearth: 60 / 64 / 2, // 64 BPM eighth notes
  rain: 60 / 68 / 2, // 68 BPM eighth notes
  lofi: 60 / 74 / 2, // 74 BPM eighth notes
};

function createVinylSynth(
  ctx: AudioContext,
  mixBus: AudioNode,
  whiteBuf: AudioBuffer,
  pinkBuf: AudioBuffer,
): VinylSynthController {
  const vinylBus = ctx.createGain();
  vinylBus.gain.value = 0.0001;
  vinylBus.connect(mixBus);

  let activeMood: VinylMood | null = null;
  let paused = false;
  let disposed = false;
  let stepIndex = 0;
  let nextStepTime = 0;
  let schedulerTimer: ReturnType<typeof setInterval> | null = null;
  let cleanupTimer: ReturnType<typeof setTimeout> | null = null;
  let texSource: AudioBufferSourceNode | null = null;
  let texNodes: AudioNode[] = [];

  const stopTextureNow = (): void => {
    if (cleanupTimer !== null) {
      clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    if (texSource) {
      try {
        texSource.stop();
      } catch {}
      texSource = null;
    }
    for (let i = 0; i < texNodes.length; i += 1) {
      try {
        texNodes[i].disconnect();
      } catch {}
    }
    texNodes = [];
  };

  const stopScheduler = (): void => {
    if (schedulerTimer !== null) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  };

  const rampVinyl = (target: number, durSec: number): void => {
    const now = ctx.currentTime;
    const cur = Math.max(0.0001, vinylBus.gain.value);
    vinylBus.gain.cancelScheduledValues(now);
    vinylBus.gain.setValueAtTime(cur, now);
    vinylBus.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + Math.max(0.02, durSec));
  };

  const startTextureForMood = (mood: VinylMood): void => {
    stopTextureNow();
    if (mood === 'rain') {
      const src = createLoopSource(ctx, pinkBuf, 0.4);
      const bpf = ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = safeFreq(ctx, 2150);
      bpf.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.value = 0.052;
      src.connect(bpf);
      bpf.connect(g);
      g.connect(vinylBus);
      texSource = src;
      texNodes = [src, bpf, g];
    } else if (mood === 'lofi') {
      const src = createLoopSource(ctx, whiteBuf, 1.3);
      const hpf = ctx.createBiquadFilter();
      hpf.type = 'highpass';
      hpf.frequency.value = safeFreq(ctx, 2200);
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = safeFreq(ctx, 6800);
      const g = ctx.createGain();
      g.gain.value = 0.015;
      src.connect(hpf);
      hpf.connect(lpf);
      lpf.connect(g);
      g.connect(vinylBus);
      texSource = src;
      texNodes = [src, hpf, lpf, g];
    }
  };

  const scheduleStep = (mood: VinylMood, step: number, at: number): void => {
    const bar = Math.floor(step / 8) % 4;
    const inBar = step % 8;

    if (mood === 'hearth') {
      const chord = HEARTH_CHORDS[bar];
      const hz = chord[HEARTH_ARP[inBar]];
      const pan = ((inBar % 4) - 1.5) * 0.14;
      playFeltRhodesNote(ctx, vinylBus, hz, at, inBar === 0 ? 1.85 : 1.15, inBar === 0 ? 0.115 : 0.088, 1400, 0, pan);
      if (inBar === 0) {
        playFeltRhodesNote(ctx, vinylBus, chord[0] * 0.5, at, 2.4, 0.085, 820, 0, 0);
      }
      if (Math.random() < 0.48) {
        playVinylCrackle(ctx, vinylBus, whiteBuf, at + Math.random() * 0.34, true);
      }
      return;
    }

    if (mood === 'rain') {
      const chord = RAIN_CHORDS[bar];
      if (inBar === 0) {
        for (let i = 0; i < chord.length; i += 1) {
          playFeltRhodesNote(ctx, vinylBus, chord[i], at + i * 0.024, 2.75, 0.068 - i * 0.004, 1550, (i - 2) * 1.2, (i - 2.5) * 0.12);
        }
      } else if (inBar === 3 || inBar === 6) {
        const hi = chord[inBar === 3 ? chord.length - 1 : chord.length - 2];
        playFeltRhodesNote(ctx, vinylBus, hi * 2, at, 1.35, 0.042, 1850, 0, inBar === 3 ? 0.34 : -0.34);
      }
      if ((bar === 1 || bar === 3) && inBar === 4) {
        playFoghornSwell(ctx, vinylBus, at, bar === 1 ? 87.31 : 110.0);
      }
      return;
    }

    // 'lofi' (74 BPM, slight swing on odd steps)
    const swingAt = inBar % 2 === 1 ? at + 0.024 : at;
    const chord = LOFI_CHORDS[bar];
    if (inBar === 0 || inBar === 5) {
      const dur = inBar === 0 ? 1.55 : 0.85;
      const gain = inBar === 0 ? 0.064 : 0.044;
      for (let i = 0; i < chord.length; i += 1) {
        const detune = (Math.sin(step * 1.7 + i) * 3.5);
        playFeltRhodesNote(ctx, vinylBus, chord[i], swingAt + i * 0.014, dur, gain, 840, detune, (i - 2) * 0.11);
      }
    }
    playLofiStepGroove(ctx, vinylBus, whiteBuf, inBar, swingAt);
    if (Math.random() < 0.55) {
      playVinylCrackle(ctx, vinylBus, whiteBuf, swingAt + Math.random() * 0.28, false);
    }
  };

  const startLoop = (mood: VinylMood): void => {
    stopScheduler();
    startTextureForMood(mood);
    stepIndex = 0;
    nextStepTime = ctx.currentTime + 0.04;
    rampVinyl(0.38, 0.28);
    const stepSec = VINYL_STEP_SEC[mood];
    const pump = (): void => {
      if (disposed || paused || activeMood !== mood || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      if (nextStepTime < now - 0.5) nextStepTime = now + 0.04;
      while (nextStepTime < now + 0.16) {
        scheduleStep(mood, stepIndex, nextStepTime);
        stepIndex = (stepIndex + 1) % 32;
        nextStepTime += stepSec;
      }
    };
    pump();
    schedulerTimer = setInterval(pump, 75);
  };

  return {
    setMood(mood: VinylMood | null): void {
      if (disposed) return;
      if (mood === null) {
        activeMood = null;
        stopScheduler();
        rampVinyl(0.0001, 0.25);
        if (texSource && cleanupTimer === null) {
          cleanupTimer = setTimeout(() => {
            cleanupTimer = null;
            if (activeMood === null || paused) stopTextureNow();
          }, 270);
        }
        return;
      }
      if (activeMood === mood && schedulerTimer !== null && !paused) return;
      activeMood = mood;
      if (!paused) startLoop(mood);
    },

    setPaused(nextPaused: boolean): void {
      if (disposed || paused === nextPaused) return;
      paused = nextPaused;
      if (paused) {
        stopScheduler();
        rampVinyl(0.0001, 0.18);
        stopTextureNow();
      } else if (activeMood !== null) {
        startLoop(activeMood);
      }
    },

    dispose(): void {
      if (disposed) return;
      disposed = true;
      activeMood = null;
      stopScheduler();
      stopTextureNow();
      try {
        vinylBus.disconnect();
      } catch {}
    },
  };
}

export function mountIslandAudio(
  ctx: AudioContext,
  initialState: WorldState,
): IslandAudioHandle {
  const whiteBuf = createWhiteNoiseBuffer(ctx);
  const pinkBuf = createPinkNoiseBuffer(ctx);

  const sources: AudioScheduledSourceNode[] = [];
  const nodes: AudioNode[] = [];
  const trackNode = <T extends AudioNode>(n: T): T => {
    nodes.push(n);
    return n;
  };
  const trackSource = <T extends AudioScheduledSourceNode>(s: T): T => {
    sources.push(s);
    nodes.push(s);
    return s;
  };

  // Master safety strip: MixBus -> DynamicsCompressor (-14dB, 4:1) -> MasterGain -> destination
  const mixBus = trackNode(ctx.createGain());
  const sfxBus = trackNode(ctx.createGain());
  const compressor = trackNode(ctx.createDynamicsCompressor());
  const masterGain = trackNode(ctx.createGain());

  mixBus.gain.value = 1.0;
  sfxBus.gain.value = 0.68;
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.008;
  compressor.release.value = 0.18;
  masterGain.gain.value = 0.0001;

  mixBus.connect(compressor);
  sfxBus.connect(compressor);
  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Layer 1: Ocean Waves (pink noise -> dual LPF + 2 async sine LFOs)
  const oceanSrc = trackSource(createLoopSource(ctx, pinkBuf, 0));
  const oceanLpf1 = trackNode(ctx.createBiquadFilter());
  const oceanLpf2 = trackNode(ctx.createBiquadFilter());
  const oceanSwellGain = trackNode(ctx.createGain());
  const oceanLayerGain = trackNode(ctx.createGain());
  oceanLpf1.type = 'lowpass';
  oceanLpf1.frequency.value = safeFreq(ctx, 340);
  oceanLpf1.Q.value = 0.8;
  oceanLpf2.type = 'lowpass';
  oceanLpf2.frequency.value = safeFreq(ctx, 480);
  oceanLpf2.Q.value = 0.8;
  oceanSwellGain.gain.value = 0.65;
  oceanLayerGain.gain.value = 0.22;

  oceanSrc.connect(oceanLpf1);
  oceanLpf1.connect(oceanLpf2);
  oceanLpf2.connect(oceanSwellGain);
  oceanSwellGain.connect(oceanLayerGain);
  oceanLayerGain.connect(mixBus);

  const oceanLfo1 = trackSource(ctx.createOscillator());
  const oceanLfo1Freq = trackNode(ctx.createGain());
  const oceanLfo1Amp = trackNode(ctx.createGain());
  oceanLfo1.type = 'sine';
  oceanLfo1.frequency.value = 0.085;
  oceanLfo1Freq.gain.value = 155;
  oceanLfo1Amp.gain.value = 0.16;
  oceanLfo1.connect(oceanLfo1Freq);
  oceanLfo1.connect(oceanLfo1Amp);
  oceanLfo1Freq.connect(oceanLpf1.frequency);
  oceanLfo1Amp.connect(oceanSwellGain.gain);
  oceanLfo1.start(0);

  const oceanLfo2 = trackSource(ctx.createOscillator());
  const oceanLfo2Freq = trackNode(ctx.createGain());
  const oceanLfo2Amp = trackNode(ctx.createGain());
  oceanLfo2.type = 'sine';
  oceanLfo2.frequency.value = 0.127;
  oceanLfo2Freq.gain.value = 125;
  oceanLfo2Amp.gain.value = 0.12;
  oceanLfo2.connect(oceanLfo2Freq);
  oceanLfo2.connect(oceanLfo2Amp);
  oceanLfo2Freq.connect(oceanLpf2.frequency);
  oceanLfo2Amp.connect(oceanSwellGain.gain);
  oceanLfo2.start(0);

  // Layer 2: Coastal Breeze (white noise -> BPF + slow gust LFO)
  const breezeSrc = trackSource(createLoopSource(ctx, whiteBuf, 0.9));
  const breezeBpf = trackNode(ctx.createBiquadFilter());
  const breezeGustGain = trackNode(ctx.createGain());
  const breezeLayerGain = trackNode(ctx.createGain());
  breezeBpf.type = 'bandpass';
  breezeBpf.frequency.value = safeFreq(ctx, 500);
  breezeBpf.Q.value = 2.6;
  breezeGustGain.gain.value = 0.65;
  breezeLayerGain.gain.value = 0.05;

  breezeSrc.connect(breezeBpf);
  breezeBpf.connect(breezeGustGain);
  breezeGustGain.connect(breezeLayerGain);
  breezeLayerGain.connect(mixBus);

  const breezeLfo = trackSource(ctx.createOscillator());
  const breezeLfoFreq = trackNode(ctx.createGain());
  const breezeLfoAmp = trackNode(ctx.createGain());
  breezeLfo.type = 'sine';
  breezeLfo.frequency.value = 0.17;
  breezeLfoFreq.gain.value = 130;
  breezeLfoAmp.gain.value = 0.22;
  breezeLfo.connect(breezeLfoFreq);
  breezeLfo.connect(breezeLfoAmp);
  breezeLfoFreq.connect(breezeBpf.frequency);
  breezeLfoAmp.connect(breezeGustGain.gain);
  breezeLfo.start(0);

  // Layer 3: Rain (pink noise -> HPF 880Hz -> LPF 6200Hz + droplet BPF 2400Hz)
  const rainSrc = trackSource(createLoopSource(ctx, pinkBuf, 1.7));
  const rainHpf = trackNode(ctx.createBiquadFilter());
  const rainLpf = trackNode(ctx.createBiquadFilter());
  const rainBedGain = trackNode(ctx.createGain());
  const rainDropBpf = trackNode(ctx.createBiquadFilter());
  const rainDropGain = trackNode(ctx.createGain());
  const rainLayerGain = trackNode(ctx.createGain());
  rainHpf.type = 'highpass';
  rainHpf.frequency.value = safeFreq(ctx, 880);
  rainHpf.Q.value = 0.7;
  rainLpf.type = 'lowpass';
  rainLpf.frequency.value = safeFreq(ctx, 5200);
  rainLpf.Q.value = 0.7;
  rainBedGain.gain.value = 0.85;
  rainDropBpf.type = 'bandpass';
  rainDropBpf.frequency.value = safeFreq(ctx, 2400);
  rainDropBpf.Q.value = 3.5;
  rainDropGain.gain.value = 0.38;
  rainLayerGain.gain.value = 0.0;

  rainSrc.connect(rainHpf);
  rainHpf.connect(rainLpf);
  rainLpf.connect(rainBedGain);
  rainBedGain.connect(rainLayerGain);
  rainSrc.connect(rainDropBpf);
  rainDropBpf.connect(rainDropGain);
  rainDropGain.connect(rainLayerGain);
  rainLayerGain.connect(mixBus);

  // Layer 4: Onsen Water Trickle (white noise -> dual narrow BPF + micro-envelope)
  const onsenSrc = trackSource(createLoopSource(ctx, whiteBuf, 2.5));
  const onsenBpf1 = trackNode(ctx.createBiquadFilter());
  const onsenBpf2 = trackNode(ctx.createBiquadFilter());
  const onsenEnvGain = trackNode(ctx.createGain());
  const onsenLayerGain = trackNode(ctx.createGain());
  onsenBpf1.type = 'bandpass';
  onsenBpf1.frequency.value = safeFreq(ctx, 1150);
  onsenBpf1.Q.value = 6.0;
  onsenBpf2.type = 'bandpass';
  onsenBpf2.frequency.value = safeFreq(ctx, 2300);
  onsenBpf2.Q.value = 7.0;
  onsenEnvGain.gain.value = 0.55;
  onsenLayerGain.gain.value = 0.015;

  onsenSrc.connect(onsenBpf1);
  onsenSrc.connect(onsenBpf2);
  onsenBpf1.connect(onsenEnvGain);
  onsenBpf2.connect(onsenEnvGain);
  onsenEnvGain.connect(onsenLayerGain);
  onsenLayerGain.connect(mixBus);

  // Layer 5: Onsen Waterfall Cascade Bed (reuses pinkBuf & whiteBuf, 0 B extra alloc)
  const waterfallPinkSrc = trackSource(createLoopSource(ctx, pinkBuf, 2.9));
  const waterfallLpf = trackNode(ctx.createBiquadFilter());
  const waterfallWhiteSrc = trackSource(createLoopSource(ctx, whiteBuf, 3.1));
  const waterfallSprayBpf = trackNode(ctx.createBiquadFilter());
  const waterfallSprayGain = trackNode(ctx.createGain());
  const waterfallLayerGain = trackNode(ctx.createGain());
  waterfallLpf.type = 'lowpass';
  waterfallLpf.frequency.value = safeFreq(ctx, 520);
  waterfallLpf.Q.value = 0.85;
  waterfallSprayBpf.type = 'bandpass';
  waterfallSprayBpf.frequency.value = safeFreq(ctx, 1950);
  waterfallSprayBpf.Q.value = 1.6;
  waterfallSprayGain.gain.value = 0.38;
  waterfallLayerGain.gain.value = 0.002;

  waterfallPinkSrc.connect(waterfallLpf);
  waterfallLpf.connect(waterfallLayerGain);
  waterfallWhiteSrc.connect(waterfallSprayBpf);
  waterfallSprayBpf.connect(waterfallSprayGain);
  waterfallSprayGain.connect(waterfallLayerGain);
  waterfallLayerGain.connect(mixBus);

  const vinylSynth = createVinylSynth(ctx, mixBus, whiteBuf, pinkBuf);
  const fireworkStops = new Set<() => void>();
  const v4SfxState: V4SfxState = { lastThunderAt: -Infinity };

  const stopActiveFireworks = (): void => {
    const list = Array.from(fireworkStops);
    fireworkStops.clear();
    for (let i = 0; i < list.length; i += 1) {
      list[i]();
    }
  };

  let disposed = false;
  let isMuted = false;
  let isFadedOut = false;
  let onsenTargetGain = 0.015;
  let baseBreezeGain = 0.05;
  let baseBreezeHz = 500;
  let spatialAltLift = 0;
  let nightWeight = 0.62;
  let rainWeight = 0;
  let lastChimeAt = 0;
  let onsenTimer: ReturnType<typeof setTimeout> | null = null;
  let nightTimer: ReturnType<typeof setTimeout> | null = null;
  let gullTimer: ReturnType<typeof setTimeout> | null = null;

  const stopTimers = (): void => {
    if (onsenTimer !== null) {
      clearTimeout(onsenTimer);
      onsenTimer = null;
    }
    if (nightTimer !== null) {
      clearTimeout(nightTimer);
      nightTimer = null;
    }
    if (gullTimer !== null) {
      clearTimeout(gullTimer);
      gullTimer = null;
    }
  };

  const canSchedule = (): boolean => !disposed && !isMuted && !isFadedOut;

  const scheduleOnsenPulse = (): void => {
    if (!canSchedule() || onsenTargetGain <= 0.005) {
      onsenTimer = null;
      return;
    }
    const delayMs = 90 + Math.random() * 130;
    onsenTimer = setTimeout(() => {
      onsenTimer = null;
      if (!canSchedule() || onsenTargetGain <= 0.005) return;
      if (ctx.state === 'running') {
        const now = ctx.currentTime;
        const target = 0.36 + Math.random() * 0.64;
        const tau = delayMs / 2600;
        onsenEnvGain.gain.setTargetAtTime(target, now, tau);
        onsenBpf1.frequency.setTargetAtTime(
          safeFreq(ctx, 1150 * (0.93 + Math.random() * 0.14)),
          now,
          0.08,
        );
        onsenBpf2.frequency.setTargetAtTime(
          safeFreq(ctx, 2300 * (0.92 + Math.random() * 0.16)),
          now,
          0.08,
        );
      }
      scheduleOnsenPulse();
    }, delayMs);
  };

  const scheduleNightVoices = (): void => {
    if (!canSchedule() || nightWeight <= 0.35 || rainWeight >= 0.4) {
      nightTimer = null;
      return;
    }
    const delayMs = 1800 + Math.random() * 2400;
    nightTimer = setTimeout(() => {
      nightTimer = null;
      if (!canSchedule() || nightWeight <= 0.35 || rainWeight >= 0.4) return;
      if (ctx.state === 'running') {
        const factor = clamp((nightWeight - 0.35) / 0.65, 0.15, 1.0) * (1 - rainWeight * 1.4);
        if (Math.random() < 0.72) {
          triggerCricketBurst(ctx, mixBus, factor);
        }
        const nowMs = Date.now();
        if (nowMs - lastChimeAt > 4500 && Math.random() < 0.4) {
          lastChimeAt = nowMs;
          triggerModalChime(ctx, mixBus, factor);
        }
      }
      scheduleNightVoices();
    }, delayMs);
  };

  const scheduleDaytimeGulls = (): void => {
    if (!canSchedule() || nightWeight >= 0.25 || rainWeight >= 0.25) {
      gullTimer = null;
      return;
    }
    const delayMs = 13000 + Math.random() * 9000;
    gullTimer = setTimeout(() => {
      gullTimer = null;
      if (!canSchedule() || nightWeight >= 0.25 || rainWeight >= 0.25) return;
      if (ctx.state === 'running') {
        triggerGullCall(ctx, mixBus, 0.55);
      }
      scheduleDaytimeGulls();
    }, delayMs);
  };

  const syncSchedulers = (): void => {
    if (!canSchedule()) {
      stopTimers();
      vinylSynth.setPaused(true);
      return;
    }
    vinylSynth.setPaused(false);
    if (onsenTargetGain > 0.005) {
      if (onsenTimer === null) scheduleOnsenPulse();
    } else if (onsenTimer !== null) {
      clearTimeout(onsenTimer);
      onsenTimer = null;
    }
    if (nightWeight > 0.35 && rainWeight < 0.4) {
      if (nightTimer === null) scheduleNightVoices();
    } else if (nightTimer !== null) {
      clearTimeout(nightTimer);
      nightTimer = null;
    }
    if (nightWeight < 0.25 && rainWeight < 0.25) {
      if (gullTimer === null) scheduleDaytimeGulls();
    } else if (gullTimer !== null) {
      clearTimeout(gullTimer);
      gullTimer = null;
    }
  };

  const rampMaster = (target: number, durationSec: number): void => {
    const now = ctx.currentTime;
    const current = Math.max(0.0001, masterGain.gain.value);
    const goal = Math.max(0.0001, target);
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(current, now);
    masterGain.gain.exponentialRampToValueAtTime(goal, now + Math.max(0.015, durationSec));
  };

  const applyBreezeTargets = (now: number, tc: number): void => {
    const breezeGain = baseBreezeGain * (1 + 0.55 * spatialAltLift);
    const breezeHz = baseBreezeHz + 210 * spatialAltLift;
    breezeLayerGain.gain.setTargetAtTime(breezeGain, now, tc);
    breezeBpf.frequency.setTargetAtTime(safeFreq(ctx, breezeHz), now, tc);
  };

  function update(state: WorldState): void {
    if (disposed) return;
    const now = ctx.currentTime;
    const mode = state?.mode ?? 'overview';
    const focused = state?.focusedLandmark ?? null;
    const windNorm = clamp(state?.weather?.windNorm ?? 0.28, 0.1, 1.0);
    rainWeight = clamp(state?.weather?.rainWeight ?? 0, 0, 1);
    const season = typeof state?.season === 'number' ? state.season : 0;
    const timePhase = typeof state?.timePhase === 'number' ? state.timePhase : 0.86;
    nightWeight = computeNightWeight(timePhase);

    const autumnW = seasonProximity(season, 2);
    const winterW = seasonProximity(season, 3);

    // 1. Ocean waves: soft bed (0.22), subtle lift in overview
    const oceanGain = (mode === 'overview' ? 0.26 : 0.21) + windNorm * 0.04;
    oceanLayerGain.gain.setTargetAtTime(oceanGain, now, SMOOTH_TC);
    oceanLpf1.frequency.setTargetAtTime(safeFreq(ctx, 290 + windNorm * 130), now, SMOOTH_TC);

    // 2. Coastal breeze: scaled by wind, autumn/winter crispness & spatial altitude lift
    const seasonWindScale = 1 + autumnW * 0.15 + winterW * 0.25;
    baseBreezeGain = (0.025 + windNorm * 0.095) * seasonWindScale;
    baseBreezeHz = clamp(320 + windNorm * 440 + winterW * 70, 320, 850);
    applyBreezeTargets(now, SMOOTH_TC);

    // 3. Rain: strictly gated to 0.0 when rainWeight < 0.02
    const rainGain = rainWeight < 0.02 ? 0.0 : 0.03 + rainWeight * 0.21;
    rainLayerGain.gain.setTargetAtTime(rainGain, now, SMOOTH_TC);
    rainLpf.frequency.setTargetAtTime(safeFreq(ctx, 3800 + rainWeight * 2400), now, SMOOTH_TC);

    // 4. Onsen trickle: boosted prominently when focused on /jp/
    onsenTargetGain = focused === 'jp' ? 0.26 : mode === 'overview' ? 0.016 : 0.0;
    onsenLayerGain.gain.setTargetAtTime(onsenTargetGain, now, SMOOTH_TC);

    syncSchedulers();
  }

  function updateSpatial(camDistToWaterfall: number, camHeight: number): void {
    if (disposed || isMuted || isFadedOut) return;
    if (!Number.isFinite(camDistToWaterfall) || !Number.isFinite(camHeight)) return;
    const now = ctx.currentTime;
    const p = smoothstep(19.0, 4.5, camDistToWaterfall);
    waterfallLayerGain.gain.setTargetAtTime(0.002 + 0.168 * p, now, SPATIAL_TC);
    waterfallLpf.frequency.setTargetAtTime(safeFreq(ctx, 520 + 960 * p), now, SPATIAL_TC);
    spatialAltLift = clamp01((camHeight - 6.0) / 16.0);
    applyBreezeTargets(now, SPATIAL_TC);
  }

  function setMuted(muted: boolean): void {
    if (disposed) return;
    isMuted = muted;
    if (muted) {
      rampMaster(0.0001, 0.14);
    } else if (!isFadedOut) {
      rampMaster(MASTER_LEVEL, 0.18);
    }
    syncSchedulers();
  }

  function fadeOut(ms: number): void {
    if (disposed) return;
    isFadedOut = true;
    rampMaster(0.0001, Math.max(10, ms) / 1000);
    syncSchedulers();
  }

  function fadeIn(ms: number): void {
    if (disposed) return;
    isFadedOut = false;
    if (!isMuted) {
      rampMaster(MASTER_LEVEL, Math.max(10, ms) / 1000);
    }
    syncSchedulers();
  }

  function playSfx(kind: MicroSfxKind): void {
    if (disposed || isMuted || isFadedOut || ctx.state !== 'running') return;
    triggerMicroSfx(ctx, sfxBus, whiteBuf, pinkBuf, kind, v4SfxState);
  }

  function setVinylMood(mood: VinylMood | null): void {
    if (disposed) return;
    vinylSynth.setMood(mood);
  }

  function playFireworksFinale(): void {
    if (disposed || isMuted || isFadedOut || ctx.state !== 'running') return;
    stopActiveFireworks();
    scheduleFireworksFinale(ctx, sfxBus, whiteBuf, pinkBuf, fireworkStops);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    stopTimers();
    vinylSynth.dispose();
    stopActiveFireworks();
    for (let i = 0; i < sources.length; i += 1) {
      try {
        sources[i].stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    for (let i = 0; i < nodes.length; i += 1) {
      try {
        nodes[i].disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
    }
    sources.length = 0;
    nodes.length = 0;
    if (ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
  }

  update(initialState);
  rampMaster(MASTER_LEVEL, 0.32);

  return {
    update,
    updateSpatial,
    setMuted,
    playSfx,
    setVinylMood,
    playFireworksFinale,
    fadeOut,
    fadeIn,
    dispose,
  };
}
