import type { WorldState } from '../types/world';
import type { MicroSfxKind } from './audioBridge';

export interface IslandAudioHandle {
  update(state: WorldState): void;
  setMuted(muted: boolean): void;
  playSfx(kind: MicroSfxKind): void;
  fadeOut(ms: number): void;
  fadeIn(ms: number): void;
  dispose(): void;
}

const NOISE_SECONDS = 4;
const MASTER_LEVEL = 0.82;
const SMOOTH_TC = 0.35;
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
  kind: MicroSfxKind,
): void {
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

  let disposed = false;
  let isMuted = false;
  let isFadedOut = false;
  let onsenTargetGain = 0.015;
  let nightWeight = 0.62;
  let rainWeight = 0;
  let lastChimeAt = 0;
  let onsenTimer: ReturnType<typeof setTimeout> | null = null;
  let nightTimer: ReturnType<typeof setTimeout> | null = null;

  const stopTimers = (): void => {
    if (onsenTimer !== null) {
      clearTimeout(onsenTimer);
      onsenTimer = null;
    }
    if (nightTimer !== null) {
      clearTimeout(nightTimer);
      nightTimer = null;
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

  const syncSchedulers = (): void => {
    if (!canSchedule()) {
      stopTimers();
      return;
    }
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
  };

  const rampMaster = (target: number, durationSec: number): void => {
    const now = ctx.currentTime;
    const current = Math.max(0.0001, masterGain.gain.value);
    const goal = Math.max(0.0001, target);
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(current, now);
    masterGain.gain.exponentialRampToValueAtTime(goal, now + Math.max(0.015, durationSec));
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

    // 2. Coastal breeze: scaled by wind & autumn/winter crispness
    const seasonWindScale = 1 + autumnW * 0.15 + winterW * 0.25;
    const breezeGain = (0.025 + windNorm * 0.095) * seasonWindScale;
    const breezeHz = clamp(320 + windNorm * 440 + winterW * 70, 320, 850);
    breezeLayerGain.gain.setTargetAtTime(breezeGain, now, SMOOTH_TC);
    breezeBpf.frequency.setTargetAtTime(safeFreq(ctx, breezeHz), now, SMOOTH_TC);

    // 3. Rain: strictly gated to 0.0 when rainWeight < 0.02
    const rainGain = rainWeight < 0.02 ? 0.0 : 0.03 + rainWeight * 0.21;
    rainLayerGain.gain.setTargetAtTime(rainGain, now, SMOOTH_TC);
    rainLpf.frequency.setTargetAtTime(safeFreq(ctx, 3800 + rainWeight * 2400), now, SMOOTH_TC);

    // 4. Onsen trickle: boosted prominently when focused on /jp/
    onsenTargetGain = focused === 'jp' ? 0.26 : mode === 'overview' ? 0.016 : 0.0;
    onsenLayerGain.gain.setTargetAtTime(onsenTargetGain, now, SMOOTH_TC);

    syncSchedulers();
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
    triggerMicroSfx(ctx, sfxBus, whiteBuf, kind);
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    stopTimers();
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
  }

  update(initialState);
  rampMaster(MASTER_LEVEL, 0.32);

  return {
    update,
    setMuted,
    playSfx,
    fadeOut,
    fadeIn,
    dispose,
  };
}
