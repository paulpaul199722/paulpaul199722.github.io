/**
 * Zero-Asset Procedural Web Audio 4-Season & Fireplace Soundscape Engine.
 *
 * 100% pure Web Audio API synthesis (no external audio files).
 * Strictly silent and unallocated until `setEnabled(true)` is called from
 * a user gesture (vinyl turntable or HUD audio toggle).
 */

import type { VinylMood } from '../state/cabinStore';

export type SfxKind =
  | 'click'
  | 'wood_door'
  | 'glass_slide'
  | 'hearth_ignite'
  | 'hearth_damp'
  | 'vinyl_drop'
  | 'espresso_brew'
  | 'water_ripple'
  | 'chime'
  | 'shutter'
  | 'blinds'
  | 'mirror_touch'
  | 'suzu_bell'
  | 'shishi_clack'
  | 'vending_clunk'
  | 'crane_collect'
  | 'stamp_hanko'
  | 'matcha_whisk'
  | 'onsen_splash'
  | 'hop'
  | 'matsuri_fanfare';

export interface AudioFrameParams {
  enabled: boolean;
  seasonValue: number;
  fireplaceOn: boolean;
  hearthIntensity: number;
  isInterior: boolean;
  dayFactor: number;
  vinylMood?: VinylMood;
  espressoBrewing?: boolean;
  terraceTubOn?: boolean;
}

export type AudioUpdateParams = AudioFrameParams;

export interface SeasonAudioEngine {
  setEnabled(enabled: boolean): Promise<void>;
  update(params: AudioFrameParams): void;
  playSfx(kind: SfxKind): void;
  dispose(): void;
}

interface SeasonWeights {
  spring: number;
  summer: number;
  autumn: number;
  winter: number;
}

interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  compressor: DynamicsCompressorNode;
  preMasterBus: GainNode;

  whiteBuffer: AudioBuffer;
  pinkBuffer: AudioBuffer;
  brownBuffer: AudioBuffer;

  // Fireplace layer
  hearthBus: GainNode;
  rumbleFilter: BiquadFilterNode;
  rumbleGain: GainNode;
  emberBodyGain: GainNode;
  crackleBus: GainNode;
  crackleWarmFilter: BiquadFilterNode;

  // Spring layer
  springBus: GainNode;
  springBreezeGain: GainNode;
  springMistGain: GainNode;
  springMistFilter: BiquadFilterNode;
  springDropBus: GainNode;

  // Summer layer
  summerBus: GainNode;
  summerBreezeGain: GainNode;
  summerCricketGain: GainNode;

  // Autumn layer
  autumnBus: GainNode;
  autumnBodyGain: GainNode;
  autumnRustleGain: GainNode;

  // Winter layer
  winterBus: GainNode;
  winterWhistleFilter: BiquadFilterNode;
  winterWhistleGain: GainNode;
  winterBedGain: GainNode;

  // Vinyl Mood: Rain layer
  rainBus: GainNode;
  rainBodyFilter: BiquadFilterNode;
  rainBodyGain: GainNode;
  rainResonanceGain: GainNode;
  rainDropBus: GainNode;

  // Vinyl Mood: Lo-Fi Rhodes/FM chord layer & vinyl warmth
  lofiBus: GainNode;
  lofiWarmFilter: BiquadFilterNode;
  lofiGain: GainNode;
  vinylWarmthGain: GainNode;
  vinylTickBus: GainNode;

  // Espresso brewing pump & steam layer
  espressoBus: GainNode;
  espressoPumpGain: GainNode;
  espressoSteamGain: GainNode;

  // Terrace Hinoki soaking tub subtle spa circulation
  terraceTubGain: GainNode;

  // Tactile UI / prop micro-foley bus
  sfxBus: GainNode;

  sources: AudioScheduledSourceNode[];
  nodes: AudioNode[];
}

type WebkitAudioWindow = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

const MASTER_GAIN = 0.38;
const MASTER_FADE_TAU = 0.145; // ~0.6s to settle smoothly (<1.6% residual)
const SUSPEND_DELAY_MS = 650;
const SEASON_FADE_TAU = 0.22;
const INTERIOR_FADE_TAU = 0.24;
const HEARTH_FADE_TAU = 0.20;
const UPDATE_MIN_INTERVAL_S = 0.03; // ~33Hz cap for smooth continuous ramps
const PARAM_EPSILON = 0.0005;

const NOISE_DURATION_S = 4.0;
const CROSSFADE_SAMPLES = 4096;
const LOFI_CHORD_INTERVAL_MS = 6800;

// Warm Nordic D-minor / F-major pentatonic electric-piano chord progression (Hz)
const LOFI_CHORDS_HZ: readonly (readonly number[])[] = [
  [146.83, 220.0, 261.63, 329.63], // Dm9 (D3, A3, C4, E4)
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7 (Bb2, F3, A3, D4)
  [174.61, 220.0, 261.63, 329.63], // Fmaj9 (F3, A3, C4, E4)
  [130.81, 196.0, 220.0, 329.63], // C6/9 (C3, G3, A3, E4)
];

function normalizeVinylMood(value: unknown): VinylMood {
  if (value === 'rain' || value === 'lofi') {
    return value;
  }
  return 'hearth';
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function wrapSeasonValue(value: number): number {
  if (!Number.isFinite(value)) {
    return 2; // Default autumn
  }
  return ((value % 4) + 4) % 4;
}

/**
 * Equal-power cyclic crossfade weights for `seasonValue` in `[0, 4)`:
 * `0 = spring`, `1 = summer`, `2 = autumn`, `3 = winter`, wrapping mod 4.
 */
function computeSeasonWeights(seasonValue: number): SeasonWeights {
  const s = wrapSeasonValue(seasonValue);
  const weightAt = (center: number): number => {
    const raw = Math.abs(s - center);
    const dist = Math.min(raw, 4 - raw);
    if (dist >= 1) {
      return 0;
    }
    return Math.cos(dist * Math.PI * 0.5);
  };

  return {
    spring: weightAt(0),
    summer: weightAt(1),
    autumn: weightAt(2),
    winter: weightAt(3),
  };
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Normalizes a sample buffer and applies an equal-power overlap crossfade
 * from `[length, length + crossfade)` into `[0, crossfade)` for click-free looping.
 */
function finalizeLoopChannel(
  extended: Float32Array,
  target: Float32Array,
  crossfadeSamples: number,
  targetPeak: number,
): void {
  const length = target.length;
  const fadeLen = Math.min(crossfadeSamples, Math.floor(length * 0.25));

  let sum = 0;
  for (let i = 0; i < extended.length; i++) {
    sum += extended[i];
  }
  const mean = sum / extended.length;

  for (let i = 0; i < fadeLen; i++) {
    const theta = (i / fadeLen) * Math.PI * 0.5;
    const head = (extended[i] - mean) * Math.sin(theta);
    const tail = (extended[length + i] - mean) * Math.cos(theta);
    target[i] = head + tail;
  }

  for (let i = fadeLen; i < length; i++) {
    target[i] = extended[i] - mean;
  }

  let maxAbs = 0;
  for (let i = 0; i < length; i++) {
    const abs = Math.abs(target[i]);
    if (abs > maxAbs) {
      maxAbs = abs;
    }
  }

  if (maxAbs > 1e-6) {
    const scale = targetPeak / maxAbs;
    for (let i = 0; i < length; i++) {
      target[i] *= scale;
    }
  }
}

function createNoiseBuffers(ctx: AudioContext): {
  whiteBuffer: AudioBuffer;
  pinkBuffer: AudioBuffer;
  brownBuffer: AudioBuffer;
} {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(4096, Math.floor(sampleRate * NOISE_DURATION_S));
  const fadeLen = Math.min(CROSSFADE_SAMPLES, Math.floor(length * 0.2));
  const totalLen = length + fadeLen;

  const whiteBuffer = ctx.createBuffer(2, length, sampleRate);
  const pinkBuffer = ctx.createBuffer(2, length, sampleRate);
  const brownBuffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const rngWhite = createRng(0x9e3779b9 ^ (ch * 0x85ebca6b));
    const rngPink = createRng(0xc2b2ae35 ^ (ch * 0x27d4eb2f));
    const rngBrown = createRng(0x165667b1 ^ (ch * 0x94d049bb));

    const extWhite = new Float32Array(totalLen);
    const extPink = new Float32Array(totalLen);
    const extBrown = new Float32Array(totalLen);

    for (let i = 0; i < totalLen; i++) {
      extWhite[i] = rngWhite() * 2 - 1;
    }

    // Paul Kellet 7-pole pinking filter with warm-up
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = -256; i < totalLen; i++) {
      const white = rngPink() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      if (i >= 0) {
        extPink[i] = pink;
      }
    }

    // Leaky brown-noise integrator with warm-up
    let brown = 0;
    for (let i = -1024; i < totalLen; i++) {
      const white = rngBrown() * 2 - 1;
      brown = (brown + 0.024 * white) / 1.024;
      if (i >= 0) {
        extBrown[i] = brown;
      }
    }

    finalizeLoopChannel(extWhite, whiteBuffer.getChannelData(ch), fadeLen, 0.65);
    finalizeLoopChannel(extPink, pinkBuffer.getChannelData(ch), fadeLen, 0.78);
    finalizeLoopChannel(extBrown, brownBuffer.getChannelData(ch), fadeLen, 0.80);
  }

  return { whiteBuffer, pinkBuffer, brownBuffer };
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof globalThis !== 'undefined' && typeof globalThis.AudioContext === 'function') {
    return globalThis.AudioContext;
  }
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as WebkitAudioWindow;
  if (typeof win.AudioContext === 'function') {
    return win.AudioContext;
  }
  if (typeof win.webkitAudioContext === 'function') {
    return win.webkitAudioContext;
  }
  return null;
}

function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden === true;
}

export function createSeasonAudio(): SeasonAudioEngine {
  let graph: AudioGraph | null = null;
  let desiredEnabled = false;
  let disposed = false;
  let suspendTimer: ReturnType<typeof setTimeout> | null = null;
  let crackleTimer: ReturnType<typeof setTimeout> | null = null;
  let raindropTimer: ReturnType<typeof setTimeout> | null = null;
  let lofiTimer: ReturnType<typeof setTimeout> | null = null;
  let vinylTickTimer: ReturnType<typeof setTimeout> | null = null;
  let lastAutomationTime = -Infinity;
  let lofiChordIndex = 0;

  const transientSources = new Set<AudioScheduledSourceNode>();

  let latestParams: AudioFrameParams = {
    enabled: false,
    seasonValue: 2,
    fireplaceOn: true,
    hearthIntensity: 0.85,
    isInterior: false,
    dayFactor: 0,
    vinylMood: 'hearth',
    espressoBrewing: false,
    terraceTubOn: true,
  };

  let lastEffectiveEnabled = false;
  let lastFireplaceOn = false;
  let lastIsInterior = false;
  let lastVinylMood: VinylMood = 'hearth';
  let lastEspressoBrewing = false;
  let lastTerraceTubOn = true;
  let currentHearthLevel = 0;
  let currentSpringWeight = 0;
  let currentVinylMood: VinylMood = 'hearth';

  const paramCache = new Map<AudioParam, number>();

  function clearSuspendTimer(): void {
    if (suspendTimer !== null) {
      clearTimeout(suspendTimer);
      suspendTimer = null;
    }
  }

  function stopTransientSources(): void {
    for (const src of Array.from(transientSources)) {
      try {
        src.stop();
      } catch {
        // Ignore if already stopped
      }
      try {
        src.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    transientSources.clear();
  }

  function stopSchedulers(stopVoices = false): void {
    if (crackleTimer !== null) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }
    if (raindropTimer !== null) {
      clearTimeout(raindropTimer);
      raindropTimer = null;
    }
    if (lofiTimer !== null) {
      clearTimeout(lofiTimer);
      lofiTimer = null;
    }
    if (vinylTickTimer !== null) {
      clearTimeout(vinylTickTimer);
      vinylTickTimer = null;
    }
    if (stopVoices) {
      stopTransientSources();
    }
  }

  function isAudioActivelyAudible(): boolean {
    if (disposed || !graph || !desiredEnabled || !latestParams.enabled) {
      return false;
    }
    if (isDocumentHidden()) {
      return false;
    }
    return graph.ctx.state === 'running';
  }

  function setSmoothParam(
    param: AudioParam,
    target: number,
    now: number,
    tau: number,
  ): void {
    const safeTarget = Number.isFinite(target) ? target : 0;
    const prev = paramCache.get(param);
    if (prev !== undefined && Math.abs(safeTarget - prev) <= PARAM_EPSILON) {
      return;
    }
    paramCache.set(param, safeTarget);
    param.setTargetAtTime(safeTarget, now, tau);
  }

  function createGraph(): AudioGraph | null {
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) {
      return null;
    }

    let ctx: AudioContext;
    try {
      ctx = new AudioCtx({ latencyHint: 'playback' });
    } catch {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    const sources: AudioScheduledSourceNode[] = [];
    const nodes: AudioNode[] = [];

    const trackNode = <T extends AudioNode>(node: T): T => {
      nodes.push(node);
      return node;
    };

    const createLoopSource = (
      buffer: AudioBuffer,
      playbackRate = 1,
    ): AudioBufferSourceNode => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.playbackRate.value = playbackRate;
      sources.push(src);
      return src;
    };

    const createLfo = (
      frequencyHz: number,
      depth: number,
      target: AudioParam,
    ): OscillatorNode => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequencyHz;
      const gain = trackNode(ctx.createGain());
      gain.gain.value = depth;
      osc.connect(gain);
      gain.connect(target);
      sources.push(osc);
      return osc;
    };

    const createPanner = (pan: number): AudioNode => {
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = trackNode(ctx.createStereoPanner());
        panner.pan.value = clamp(pan, -1, 1);
        return panner;
      }
      const pass = trackNode(ctx.createGain());
      pass.gain.value = 1;
      return pass;
    };

    const { whiteBuffer, pinkBuffer, brownBuffer } = createNoiseBuffers(ctx);

    // Master chain: preMasterBus -> DynamicsCompressorNode -> masterGain(0..0.38) -> destination
    const preMasterBus = trackNode(ctx.createGain());
    preMasterBus.gain.value = 1.0;

    const compressor = trackNode(ctx.createDynamicsCompressor());
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.22;

    const masterGain = trackNode(ctx.createGain());
    masterGain.gain.value = 0;

    preMasterBus.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // ------------------------------------------------------------------
    // 1. Cozy Fireplace Hearth Layer
    // ------------------------------------------------------------------
    const hearthBus = trackNode(ctx.createGain());
    hearthBus.gain.value = 1.0;
    hearthBus.connect(preMasterBus);

    const rumbleSource = createLoopSource(brownBuffer, 1.0);
    const rumbleFilter = trackNode(ctx.createBiquadFilter());
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 150;
    rumbleFilter.Q.value = 0.72;
    createLfo(0.21, 22, rumbleFilter.frequency);

    const rumbleGain = trackNode(ctx.createGain());
    rumbleGain.gain.value = 0;
    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(hearthBus);

    const emberSource = createLoopSource(pinkBuffer, 0.85);
    const emberFilter = trackNode(ctx.createBiquadFilter());
    emberFilter.type = 'bandpass';
    emberFilter.frequency.value = 330;
    emberFilter.Q.value = 0.9;
    const emberBodyGain = trackNode(ctx.createGain());
    emberBodyGain.gain.value = 0;
    emberSource.connect(emberFilter);
    emberFilter.connect(emberBodyGain);
    emberBodyGain.connect(hearthBus);

    const crackleWarmFilter = trackNode(ctx.createBiquadFilter());
    crackleWarmFilter.type = 'lowpass';
    crackleWarmFilter.frequency.value = 4200;
    crackleWarmFilter.Q.value = 0.6;
    const crackleBus = trackNode(ctx.createGain());
    crackleBus.gain.value = 0;
    crackleBus.connect(crackleWarmFilter);
    crackleWarmFilter.connect(hearthBus);

    // ------------------------------------------------------------------
    // 2. Spring Layer (Soft Breeze + Distant Raindrop / Mist Texture)
    // ------------------------------------------------------------------
    const springBus = trackNode(ctx.createGain());
    springBus.gain.value = 1.0;
    springBus.connect(preMasterBus);

    const springBreezeSource = createLoopSource(pinkBuffer, 1.0);
    const springBreezeFilter = trackNode(ctx.createBiquadFilter());
    springBreezeFilter.type = 'bandpass';
    springBreezeFilter.frequency.value = 520;
    springBreezeFilter.Q.value = 0.75;
    createLfo(0.11, 140, springBreezeFilter.frequency);
    const springBreezeGain = trackNode(ctx.createGain());
    springBreezeGain.gain.value = 0;
    springBreezeSource.connect(springBreezeFilter);
    springBreezeFilter.connect(springBreezeGain);
    springBreezeGain.connect(springBus);

    const springMistSource = createLoopSource(pinkBuffer, 1.07);
    const springMistFilter = trackNode(ctx.createBiquadFilter());
    springMistFilter.type = 'bandpass';
    springMistFilter.frequency.value = 1650;
    springMistFilter.Q.value = 0.9;
    createLfo(0.17, 320, springMistFilter.frequency);
    const springMistGain = trackNode(ctx.createGain());
    springMistGain.gain.value = 0;
    springMistSource.connect(springMistFilter);
    springMistFilter.connect(springMistGain);
    springMistGain.connect(springBus);

    const springDropBus = trackNode(ctx.createGain());
    springDropBus.gain.value = 0;
    springDropBus.connect(springBus);

    // ------------------------------------------------------------------
    // 3. Summer Layer (Warm Nordic Evening Breeze + Soft Cricket Shimmer)
    // ------------------------------------------------------------------
    const summerBus = trackNode(ctx.createGain());
    summerBus.gain.value = 1.0;
    summerBus.connect(preMasterBus);

    const summerBreezeSource = createLoopSource(pinkBuffer, 0.94);
    const summerBreezeFilter = trackNode(ctx.createBiquadFilter());
    summerBreezeFilter.type = 'bandpass';
    summerBreezeFilter.frequency.value = 410;
    summerBreezeFilter.Q.value = 0.58;
    createLfo(0.085, 95, summerBreezeFilter.frequency);
    const summerBreezeGain = trackNode(ctx.createGain());
    summerBreezeGain.gain.value = 0;
    summerBreezeSource.connect(summerBreezeFilter);
    summerBreezeFilter.connect(summerBreezeGain);
    summerBreezeGain.connect(summerBus);

    const cricketSmoothFilter = trackNode(ctx.createBiquadFilter());
    cricketSmoothFilter.type = 'lowpass';
    cricketSmoothFilter.frequency.value = 5100;
    cricketSmoothFilter.Q.value = 0.6;
    const summerCricketGain = trackNode(ctx.createGain());
    summerCricketGain.gain.value = 0;
    cricketSmoothFilter.connect(summerCricketGain);
    summerCricketGain.connect(summerBus);

    const addCricketPair = (
      freqA: number,
      freqB: number,
      pulseHz: number,
      phraseHz: number,
      pan: number,
    ): void => {
      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = freqA;
      const oscB = ctx.createOscillator();
      oscB.type = 'sine';
      oscB.frequency.value = freqB;
      sources.push(oscA, oscB);

      const pairSum = trackNode(ctx.createGain());
      pairSum.gain.value = 0.22;

      const trillGate = trackNode(ctx.createGain());
      trillGate.gain.value = 0.5;
      createLfo(pulseHz, 0.44, trillGate.gain);

      const phraseGate = trackNode(ctx.createGain());
      phraseGate.gain.value = 0.5;
      createLfo(phraseHz, 0.46, phraseGate.gain);

      const panner = createPanner(pan);

      oscA.connect(pairSum);
      oscB.connect(pairSum);
      pairSum.connect(trillGate);
      trillGate.connect(phraseGate);
      phraseGate.connect(panner);
      panner.connect(cricketSmoothFilter);
    };

    addCricketPair(3860, 4140, 18.0, 0.34, -0.32);
    addCricketPair(4290, 4560, 21.0, 0.26, 0.34);

    // ------------------------------------------------------------------
    // 4. Autumn Layer (Rich Crisp Foliage Rustling Wind — Dual Bandpass)
    // ------------------------------------------------------------------
    const autumnBus = trackNode(ctx.createGain());
    autumnBus.gain.value = 1.0;
    autumnBus.connect(preMasterBus);

    const autumnBodySource = createLoopSource(pinkBuffer, 0.97);
    const autumnBodyFilter = trackNode(ctx.createBiquadFilter());
    autumnBodyFilter.type = 'bandpass';
    autumnBodyFilter.frequency.value = 360;
    autumnBodyFilter.Q.value = 0.85;
    createLfo(0.12, 125, autumnBodyFilter.frequency);
    const autumnBodyGain = trackNode(ctx.createGain());
    autumnBodyGain.gain.value = 0;
    autumnBodySource.connect(autumnBodyFilter);
    autumnBodyFilter.connect(autumnBodyGain);
    autumnBodyGain.connect(autumnBus);

    const autumnRustleSource = createLoopSource(whiteBuffer, 0.92);
    const autumnRustleHP = trackNode(ctx.createBiquadFilter());
    autumnRustleHP.type = 'highpass';
    autumnRustleHP.frequency.value = 740;
    autumnRustleHP.Q.value = 0.65;
    const autumnRustleFilter = trackNode(ctx.createBiquadFilter());
    autumnRustleFilter.type = 'bandpass';
    autumnRustleFilter.frequency.value = 1950;
    autumnRustleFilter.Q.value = 1.05;
    createLfo(0.18, 460, autumnRustleFilter.frequency);

    const autumnRustleSwell = trackNode(ctx.createGain());
    autumnRustleSwell.gain.value = 0.6;
    createLfo(0.23, 0.36, autumnRustleSwell.gain);

    const autumnRustleGain = trackNode(ctx.createGain());
    autumnRustleGain.gain.value = 0;

    autumnRustleSource.connect(autumnRustleHP);
    autumnRustleHP.connect(autumnRustleFilter);
    autumnRustleFilter.connect(autumnRustleSwell);
    autumnRustleSwell.connect(autumnRustleGain);
    autumnRustleGain.connect(autumnBus);

    // ------------------------------------------------------------------
    // 5. Winter Layer (Deep Calm Nordic Wind Whistle 220–420Hz)
    // ------------------------------------------------------------------
    const winterBus = trackNode(ctx.createGain());
    winterBus.gain.value = 1.0;
    winterBus.connect(preMasterBus);

    const winterWhistleSource = createLoopSource(pinkBuffer, 0.88);
    const winterWhistleFilter = trackNode(ctx.createBiquadFilter());
    winterWhistleFilter.type = 'bandpass';
    winterWhistleFilter.frequency.value = 320;
    winterWhistleFilter.Q.value = 2.6;
    createLfo(0.075, 100, winterWhistleFilter.frequency); // Sweeps 220..420Hz
    const winterWhistleGain = trackNode(ctx.createGain());
    winterWhistleGain.gain.value = 0;
    winterWhistleSource.connect(winterWhistleFilter);
    winterWhistleFilter.connect(winterWhistleGain);
    winterWhistleGain.connect(winterBus);

    const winterBedSource = createLoopSource(brownBuffer, 0.80);
    const winterBedFilter = trackNode(ctx.createBiquadFilter());
    winterBedFilter.type = 'lowpass';
    winterBedFilter.frequency.value = 170;
    winterBedFilter.Q.value = 0.6;
    const winterBedGain = trackNode(ctx.createGain());
    winterBedGain.gain.value = 0;
    winterBedSource.connect(winterBedFilter);
    winterBedFilter.connect(winterBedGain);
    winterBedGain.connect(winterBus);

    // ------------------------------------------------------------------
    // 6. Vinyl Mood: Nordic Window Rain & Soft Indoor Resonance
    // ------------------------------------------------------------------
    const rainBus = trackNode(ctx.createGain());
    rainBus.gain.value = 1.0;
    rainBus.connect(preMasterBus);

    const rainBodySource = createLoopSource(pinkBuffer, 1.03);
    const rainBodyHP = trackNode(ctx.createBiquadFilter());
    rainBodyHP.type = 'highpass';
    rainBodyHP.frequency.value = 240;
    rainBodyHP.Q.value = 0.65;
    const rainBodyFilter = trackNode(ctx.createBiquadFilter());
    rainBodyFilter.type = 'lowpass';
    rainBodyFilter.frequency.value = 1650;
    rainBodyFilter.Q.value = 0.7;
    const rainBodySwell = trackNode(ctx.createGain());
    rainBodySwell.gain.value = 0.85;
    createLfo(0.09, 0.14, rainBodySwell.gain);
    const rainBodyGain = trackNode(ctx.createGain());
    rainBodyGain.gain.value = 0;
    rainBodySource.connect(rainBodyHP);
    rainBodyHP.connect(rainBodyFilter);
    rainBodyFilter.connect(rainBodySwell);
    rainBodySwell.connect(rainBodyGain);
    rainBodyGain.connect(rainBus);

    const rainResonanceSource = createLoopSource(brownBuffer, 0.91);
    const rainResonanceFilter = trackNode(ctx.createBiquadFilter());
    rainResonanceFilter.type = 'lowpass';
    rainResonanceFilter.frequency.value = 135;
    rainResonanceFilter.Q.value = 1.15;
    const rainResonanceGain = trackNode(ctx.createGain());
    rainResonanceGain.gain.value = 0;
    rainResonanceSource.connect(rainResonanceFilter);
    rainResonanceFilter.connect(rainResonanceGain);
    rainResonanceGain.connect(rainBus);

    const rainDropBus = trackNode(ctx.createGain());
    rainDropBus.gain.value = 0;
    rainDropBus.connect(rainBus);

    // ------------------------------------------------------------------
    // 7. Vinyl Mood: Nordic Lo-Fi Rhodes/FM Chord Bed + Vinyl Surface Warmth
    // ------------------------------------------------------------------
    const lofiBus = trackNode(ctx.createGain());
    lofiBus.gain.value = 1.0;
    lofiBus.connect(preMasterBus);

    const lofiWarmFilter = trackNode(ctx.createBiquadFilter());
    lofiWarmFilter.type = 'lowpass';
    lofiWarmFilter.frequency.value = 920;
    lofiWarmFilter.Q.value = 0.65;
    const lofiGain = trackNode(ctx.createGain());
    lofiGain.gain.value = 0;
    lofiWarmFilter.connect(lofiGain);
    lofiGain.connect(lofiBus);

    const vinylWarmthSource = createLoopSource(pinkBuffer, 0.98);
    const vinylWarmthFilter = trackNode(ctx.createBiquadFilter());
    vinylWarmthFilter.type = 'bandpass';
    vinylWarmthFilter.frequency.value = 1480;
    vinylWarmthFilter.Q.value = 0.85;
    const vinylWarmthGain = trackNode(ctx.createGain());
    vinylWarmthGain.gain.value = 0;
    vinylWarmthSource.connect(vinylWarmthFilter);
    vinylWarmthFilter.connect(vinylWarmthGain);
    vinylWarmthGain.connect(preMasterBus);

    const vinylTickBus = trackNode(ctx.createGain());
    vinylTickBus.gain.value = 0;
    vinylTickBus.connect(preMasterBus);

    // ------------------------------------------------------------------
    // 8. Espresso Brewing Pump (240Hz hum) & Steam Hiss
    // ------------------------------------------------------------------
    const espressoBus = trackNode(ctx.createGain());
    espressoBus.gain.value = 1.0;
    espressoBus.connect(preMasterBus);

    const pumpOsc = ctx.createOscillator();
    pumpOsc.type = 'triangle';
    pumpOsc.frequency.value = 240;
    const pumpSubOsc = ctx.createOscillator();
    pumpSubOsc.type = 'sine';
    pumpSubOsc.frequency.value = 120;
    sources.push(pumpOsc, pumpSubOsc);

    const pumpSubGain = trackNode(ctx.createGain());
    pumpSubGain.gain.value = 0.45;
    const pumpFilter = trackNode(ctx.createBiquadFilter());
    pumpFilter.type = 'lowpass';
    pumpFilter.frequency.value = 480;
    pumpFilter.Q.value = 0.8;

    const pumpTremolo = trackNode(ctx.createGain());
    pumpTremolo.gain.value = 0.84;
    createLfo(6.5, 0.14, pumpTremolo.gain);

    const espressoPumpGain = trackNode(ctx.createGain());
    espressoPumpGain.gain.value = 0;

    pumpOsc.connect(pumpFilter);
    pumpSubOsc.connect(pumpSubGain);
    pumpSubGain.connect(pumpFilter);
    pumpFilter.connect(pumpTremolo);
    pumpTremolo.connect(espressoPumpGain);
    espressoPumpGain.connect(espressoBus);

    const espressoSteamSource = createLoopSource(pinkBuffer, 1.12);
    const espressoSteamFilter = trackNode(ctx.createBiquadFilter());
    espressoSteamFilter.type = 'bandpass';
    espressoSteamFilter.frequency.value = 2900;
    espressoSteamFilter.Q.value = 1.1;
    const espressoSteamGain = trackNode(ctx.createGain());
    espressoSteamGain.gain.value = 0;
    espressoSteamSource.connect(espressoSteamFilter);
    espressoSteamFilter.connect(espressoSteamGain);
    espressoSteamGain.connect(espressoBus);

    // ------------------------------------------------------------------
    // 9. Terrace Hinoki Soaking Tub Subtle Spa Water Presence
    // ------------------------------------------------------------------
    const tubSource = createLoopSource(pinkBuffer, 0.86);
    const tubFilter = trackNode(ctx.createBiquadFilter());
    tubFilter.type = 'lowpass';
    tubFilter.frequency.value = 340;
    tubFilter.Q.value = 0.7;
    createLfo(0.14, 85, tubFilter.frequency);
    const terraceTubGain = trackNode(ctx.createGain());
    terraceTubGain.gain.value = 0;
    tubSource.connect(tubFilter);
    tubFilter.connect(terraceTubGain);
    terraceTubGain.connect(preMasterBus);

    // ------------------------------------------------------------------
    // 10. Tactile Micro-Foley SFX Bus
    // ------------------------------------------------------------------
    const sfxBus = trackNode(ctx.createGain());
    sfxBus.gain.value = 0.75;
    sfxBus.connect(preMasterBus);

    // Start all continuous oscillators and loop sources once
    const startAt = ctx.currentTime;
    for (let i = 0; i < sources.length; i++) {
      try {
        sources[i].start(startAt);
      } catch {
        // Ignore if source cannot be started in restricted state
      }
    }

    return {
      ctx,
      masterGain,
      compressor,
      preMasterBus,
      whiteBuffer,
      pinkBuffer,
      brownBuffer,
      hearthBus,
      rumbleFilter,
      rumbleGain,
      emberBodyGain,
      crackleBus,
      crackleWarmFilter,
      springBus,
      springBreezeGain,
      springMistGain,
      springMistFilter,
      springDropBus,
      summerBus,
      summerBreezeGain,
      summerCricketGain,
      autumnBus,
      autumnBodyGain,
      autumnRustleGain,
      winterBus,
      winterWhistleFilter,
      winterWhistleGain,
      winterBedGain,
      rainBus,
      rainBodyFilter,
      rainBodyGain,
      rainResonanceGain,
      rainDropBus,
      lofiBus,
      lofiWarmFilter,
      lofiGain,
      vinylWarmthGain,
      vinylTickBus,
      espressoBus,
      espressoPumpGain,
      espressoSteamGain,
      terraceTubGain,
      sfxBus,
      sources,
      nodes,
    };
  }

  function spawnCrackleGrain(
    g: AudioGraph,
    delayOffsetS: number,
    gainScale: number,
  ): void {
    const { ctx } = g;
    const now = ctx.currentTime + delayOffsetS;
    const inside = latestParams.isInterior;

    const dur = 0.016 + Math.random() * 0.030;
    const maxOffset = Math.max(0.1, NOISE_DURATION_S - 0.12);
    const bufferOffset = Math.random() * maxOffset;

    const src = ctx.createBufferSource();
    src.buffer = Math.random() < 0.72 ? g.whiteBuffer : g.pinkBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = inside
      ? 1100 + Math.random() * 2200
      : 680 + Math.random() * 820;
    bp.Q.value = 1.7 + Math.random() * 2.3;

    const env = ctx.createGain();
    const peak = clamp((0.045 + Math.random() * 0.095) * gainScale, 0.005, 0.16);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.0022);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    let tail: AudioNode = env;
    let panner: StereoPannerNode | null = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      panner.pan.value = (Math.random() - 0.5) * 0.56;
      env.connect(panner);
      tail = panner;
    }

    src.connect(bp);
    bp.connect(env);
    tail.connect(g.crackleBus);

    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };

    try {
      src.start(now, bufferOffset, dur + 0.012);
    } catch {
      // Ignore if context closed mid-schedule
    }
  }

  function scheduleNextCrackle(): void {
    if (crackleTimer !== null || !graph) {
      return;
    }
    if (!isAudioActivelyAudible() || currentHearthLevel <= 0.02) {
      return;
    }

    const rateScale = 0.55 + currentHearthLevel * 0.65;
    const minMs = 85 / rateScale;
    const maxMs = 490 / rateScale;
    const delayMs = minMs + Math.random() * (maxMs - minMs);

    crackleTimer = setTimeout(() => {
      crackleTimer = null;
      if (!graph || !isAudioActivelyAudible() || currentHearthLevel <= 0.02) {
        return;
      }

      spawnCrackleGrain(graph, 0.006, 0.75 + currentHearthLevel * 0.35);

      // Occasional soft secondary ember pop
      if (Math.random() < 0.24) {
        const followS = 0.022 + Math.random() * 0.042;
        spawnCrackleGrain(graph, followS, 0.45 + Math.random() * 0.25);
      }

      scheduleNextCrackle();
    }, delayMs);
  }

  function spawnRaindropGrain(g: AudioGraph): void {
    const { ctx } = g;
    const now = ctx.currentTime + 0.008;
    const inside = latestParams.isInterior;

    const dur = 0.045 + Math.random() * 0.045;
    const bufferOffset = Math.random() * Math.max(0.1, NOISE_DURATION_S - 0.15);

    const src = ctx.createBufferSource();
    src.buffer = g.pinkBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = inside
      ? 720 + Math.random() * 680
      : 950 + Math.random() * 980;
    bp.Q.value = 3.2 + Math.random() * 1.8;

    const env = ctx.createGain();
    const peak = 0.014 + Math.random() * 0.02;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    let tail: AudioNode = env;
    let panner: StereoPannerNode | null = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      panner.pan.value = (Math.random() - 0.5) * 0.85;
      env.connect(panner);
      tail = panner;
    }

    src.connect(bp);
    bp.connect(env);
    tail.connect(g.springDropBus);

    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };

    try {
      src.start(now, bufferOffset, dur + 0.012);
    } catch {
      // Ignore if context closed mid-schedule
    }
  }

  function trackTransient(
    src: AudioScheduledSourceNode,
    cleanup: () => void,
  ): void {
    transientSources.add(src);
    src.onended = () => {
      transientSources.delete(src);
      cleanup();
    };
  }

  function spawnWindowRaindropGrain(g: AudioGraph): void {
    const { ctx } = g;
    const now = ctx.currentTime + 0.006;
    const inside = latestParams.isInterior;

    const dur = 0.028 + Math.random() * 0.038;
    const bufferOffset = Math.random() * Math.max(0.1, NOISE_DURATION_S - 0.15);

    const src = ctx.createBufferSource();
    src.buffer = g.pinkBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = inside
      ? 520 + Math.random() * 780
      : 820 + Math.random() * 1450;
    bp.Q.value = 2.6 + Math.random() * 2.2;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = inside ? 1500 : 3200;

    const env = ctx.createGain();
    const peak = 0.018 + Math.random() * 0.028;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    let tail: AudioNode = env;
    let panner: StereoPannerNode | null = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      panner.pan.value = (Math.random() - 0.5) * 0.92;
      env.connect(panner);
      tail = panner;
    }

    src.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    tail.connect(g.rainDropBus);

    trackTransient(src, () => {
      try {
        src.disconnect();
        bp.disconnect();
        lp.disconnect();
        env.disconnect();
        panner?.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    });

    try {
      src.start(now, bufferOffset, dur + 0.012);
    } catch {
      transientSources.delete(src);
    }
  }

  function spawnVinylTickGrain(g: AudioGraph): void {
    const { ctx } = g;
    const now = ctx.currentTime + 0.005;
    const dur = 0.009 + Math.random() * 0.014;
    const bufferOffset = Math.random() * Math.max(0.1, NOISE_DURATION_S - 0.1);

    const src = ctx.createBufferSource();
    src.buffer = g.whiteBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 1900;
    bp.Q.value = 2.4;

    const env = ctx.createGain();
    const peak = 0.008 + Math.random() * 0.012;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.0015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(env);
    env.connect(g.vinylTickBus);

    trackTransient(src, () => {
      try {
        src.disconnect();
        bp.disconnect();
        env.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    });

    try {
      src.start(now, bufferOffset, dur + 0.008);
    } catch {
      transientSources.delete(src);
    }
  }

  function spawnLofiChord(g: AudioGraph): void {
    const { ctx } = g;
    const chord = LOFI_CHORDS_HZ[lofiChordIndex % LOFI_CHORDS_HZ.length]!;
    lofiChordIndex = (lofiChordIndex + 1) % LOFI_CHORDS_HZ.length;

    const baseStart = ctx.currentTime + 0.03;
    const noteDuration = 7.4;

    for (let i = 0; i < chord.length; i++) {
      const freq = chord[i]!;
      const noteStart = baseStart + i * 0.045;
      const pan = -0.28 + i * (0.56 / Math.max(1, chord.length - 1));

      // Warm detuned Rhodes carrier pair (sine + mellow triangle)
      const oscMain = ctx.createOscillator();
      oscMain.type = 'sine';
      oscMain.frequency.value = freq;
      oscMain.detune.value = -3.5;

      const oscWarm = ctx.createOscillator();
      oscWarm.type = 'triangle';
      oscWarm.frequency.value = freq;
      oscWarm.detune.value = 3.5;

      // Subtle electric-piano bell tine transient
      const oscTine = ctx.createOscillator();
      oscTine.type = 'sine';
      oscTine.frequency.value = freq * 2;

      const warmGain = ctx.createGain();
      warmGain.gain.value = 0.34;

      const tineEnv = ctx.createGain();
      tineEnv.gain.setValueAtTime(0.0001, noteStart);
      tineEnv.gain.linearRampToValueAtTime(0.011, noteStart + 0.012);
      tineEnv.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.55);

      const noteEnv = ctx.createGain();
      noteEnv.gain.setValueAtTime(0.0001, noteStart);
      noteEnv.gain.linearRampToValueAtTime(0.034, noteStart + 0.08);
      noteEnv.gain.setTargetAtTime(0.014, noteStart + 0.35, 1.4);
      noteEnv.gain.exponentialRampToValueAtTime(0.0001, noteStart + noteDuration);

      let panner: StereoPannerNode | null = null;
      if (typeof ctx.createStereoPanner === 'function') {
        panner = ctx.createStereoPanner();
        panner.pan.value = pan;
        noteEnv.connect(panner);
        tineEnv.connect(panner);
        panner.connect(g.lofiWarmFilter);
      } else {
        noteEnv.connect(g.lofiWarmFilter);
        tineEnv.connect(g.lofiWarmFilter);
      }

      oscMain.connect(noteEnv);
      oscWarm.connect(warmGain);
      warmGain.connect(noteEnv);
      oscTine.connect(tineEnv);

      const cleanupNote = (): void => {
        try {
          oscMain.disconnect();
          oscWarm.disconnect();
          oscTine.disconnect();
          warmGain.disconnect();
          tineEnv.disconnect();
          noteEnv.disconnect();
          panner?.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      };

      let remaining = 3;
      const onSingleEnd = (src: AudioScheduledSourceNode): void => {
        transientSources.delete(src);
        remaining -= 1;
        if (remaining <= 0) {
          cleanupNote();
        }
      };

      transientSources.add(oscMain);
      transientSources.add(oscWarm);
      transientSources.add(oscTine);
      oscMain.onended = () => onSingleEnd(oscMain);
      oscWarm.onended = () => onSingleEnd(oscWarm);
      oscTine.onended = () => onSingleEnd(oscTine);

      try {
        oscMain.start(noteStart);
        oscWarm.start(noteStart);
        oscTine.start(noteStart);
        oscMain.stop(noteStart + noteDuration + 0.04);
        oscWarm.stop(noteStart + noteDuration + 0.04);
        oscTine.stop(noteStart + 0.62);
      } catch {
        transientSources.delete(oscMain);
        transientSources.delete(oscWarm);
        transientSources.delete(oscTine);
        cleanupNote();
      }
    }
  }

  function scheduleNextRaindrop(): void {
    if (raindropTimer !== null || !graph) {
      return;
    }
    const rainActive = currentVinylMood === 'rain' || currentSpringWeight > 0.08;
    if (!isAudioActivelyAudible() || !rainActive) {
      return;
    }

    const isRainMood = currentVinylMood === 'rain';
    const delayMs = isRainMood
      ? 45 + Math.random() * 85
      : 150 + Math.random() * 340;

    raindropTimer = setTimeout(() => {
      raindropTimer = null;
      if (!graph || !isAudioActivelyAudible()) {
        return;
      }
      if (currentVinylMood === 'rain') {
        spawnWindowRaindropGrain(graph);
        if (Math.random() < 0.35) {
          spawnWindowRaindropGrain(graph);
        }
      }
      if (currentSpringWeight > 0.08) {
        spawnRaindropGrain(graph);
      }
      scheduleNextRaindrop();
    }, delayMs);
  }

  function scheduleNextLofiChord(immediate: boolean): void {
    if (lofiTimer !== null || !graph) {
      return;
    }
    if (!isAudioActivelyAudible() || currentVinylMood !== 'lofi') {
      return;
    }

    if (immediate) {
      spawnLofiChord(graph);
    }

    lofiTimer = setTimeout(() => {
      lofiTimer = null;
      if (!graph || !isAudioActivelyAudible() || currentVinylMood !== 'lofi') {
        return;
      }
      spawnLofiChord(graph);
      scheduleNextLofiChord(false);
    }, LOFI_CHORD_INTERVAL_MS);
  }

  function scheduleNextVinylTick(): void {
    if (vinylTickTimer !== null || !graph) {
      return;
    }
    const vinylActive = currentVinylMood === 'rain' || currentVinylMood === 'lofi';
    if (!isAudioActivelyAudible() || !vinylActive) {
      return;
    }

    const delayMs = 360 + Math.random() * 880;
    vinylTickTimer = setTimeout(() => {
      vinylTickTimer = null;
      if (!graph || !isAudioActivelyAudible()) {
        return;
      }
      if (currentVinylMood === 'rain' || currentVinylMood === 'lofi') {
        spawnVinylTickGrain(graph);
        scheduleNextVinylTick();
      }
    }, delayMs);
  }

  function syncSchedulers(): void {
    if (!isAudioActivelyAudible()) {
      stopSchedulers(true);
      return;
    }

    if (currentHearthLevel > 0.02) {
      scheduleNextCrackle();
    } else if (crackleTimer !== null) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }

    if (currentVinylMood === 'rain' || currentSpringWeight > 0.08) {
      scheduleNextRaindrop();
    } else if (raindropTimer !== null) {
      clearTimeout(raindropTimer);
      raindropTimer = null;
    }

    if (currentVinylMood === 'lofi') {
      scheduleNextLofiChord(lofiTimer === null);
    } else if (lofiTimer !== null) {
      clearTimeout(lofiTimer);
      lofiTimer = null;
    }

    if (currentVinylMood === 'rain' || currentVinylMood === 'lofi') {
      scheduleNextVinylTick();
    } else if (vinylTickTimer !== null) {
      clearTimeout(vinylTickTimer);
      vinylTickTimer = null;
    }
  }

  function synthesizeSfx(g: AudioGraph, kind: SfxKind): void {
    const { ctx } = g;
    const baseNow = ctx.currentTime + 0.002;

    const playTone = (opts: {
      type?: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      delay?: number;
      dur: number;
      attack?: number;
      peak: number;
      pan?: number;
    }): void => {
      const startAt = baseNow + (opts.delay ?? 0);
      const osc = ctx.createOscillator();
      osc.type = opts.type ?? 'sine';
      osc.frequency.setValueAtTime(opts.freqStart, startAt);
      if (opts.freqEnd !== undefined && opts.freqEnd !== opts.freqStart) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, opts.freqEnd),
          startAt + opts.dur,
        );
      }

      const env = ctx.createGain();
      const attack = opts.attack ?? 0.004;
      env.gain.setValueAtTime(0.0001, startAt);
      env.gain.linearRampToValueAtTime(opts.peak, startAt + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, startAt + opts.dur);

      let tail: AudioNode = env;
      let panner: StereoPannerNode | null = null;
      if (opts.pan !== undefined && typeof ctx.createStereoPanner === 'function') {
        panner = ctx.createStereoPanner();
        panner.pan.value = clamp(opts.pan, -1, 1);
        env.connect(panner);
        tail = panner;
      }

      osc.connect(env);
      tail.connect(g.sfxBus);

      trackTransient(osc, () => {
        try {
          osc.disconnect();
          env.disconnect();
          panner?.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      });

      try {
        osc.start(startAt);
        osc.stop(startAt + opts.dur + 0.015);
      } catch {
        transientSources.delete(osc);
      }
    };

    const playNoise = (opts: {
      buffer: AudioBuffer;
      filterType: BiquadFilterType;
      freqStart: number;
      freqEnd?: number;
      q?: number;
      delay?: number;
      dur: number;
      attack?: number;
      peak: number;
      pan?: number;
    }): void => {
      const startAt = baseNow + (opts.delay ?? 0);
      const src = ctx.createBufferSource();
      src.buffer = opts.buffer;
      const offset = Math.random() * Math.max(0.1, NOISE_DURATION_S - opts.dur - 0.1);

      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.Q.value = opts.q ?? 1.2;
      filter.frequency.setValueAtTime(opts.freqStart, startAt);
      if (opts.freqEnd !== undefined && opts.freqEnd !== opts.freqStart) {
        filter.frequency.exponentialRampToValueAtTime(
          Math.max(40, opts.freqEnd),
          startAt + opts.dur,
        );
      }

      const env = ctx.createGain();
      const attack = opts.attack ?? 0.004;
      env.gain.setValueAtTime(0.0001, startAt);
      env.gain.linearRampToValueAtTime(opts.peak, startAt + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, startAt + opts.dur);

      let tail: AudioNode = env;
      let panner: StereoPannerNode | null = null;
      if (opts.pan !== undefined && typeof ctx.createStereoPanner === 'function') {
        panner = ctx.createStereoPanner();
        panner.pan.value = clamp(opts.pan, -1, 1);
        env.connect(panner);
        tail = panner;
      }

      src.connect(filter);
      filter.connect(env);
      tail.connect(g.sfxBus);

      trackTransient(src, () => {
        try {
          src.disconnect();
          filter.disconnect();
          env.disconnect();
          panner?.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      });

      try {
        src.start(startAt, offset, opts.dur + 0.015);
      } catch {
        transientSources.delete(src);
      }
    };

    const playFmBell = (opts: {
      carrierHz: number;
      modRatio: number;
      modIndexHz: number;
      delay?: number;
      dur: number;
      attack?: number;
      peak: number;
      pan?: number;
    }): void => {
      const startAt = baseNow + (opts.delay ?? 0);
      const carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(opts.carrierHz, startAt);

      const modulator = ctx.createOscillator();
      modulator.type = 'sine';
      modulator.frequency.setValueAtTime(opts.carrierHz * opts.modRatio, startAt);

      const modGain = ctx.createGain();
      const modPeak = Math.max(1, opts.modIndexHz);
      modGain.gain.setValueAtTime(modPeak, startAt);
      modGain.gain.exponentialRampToValueAtTime(0.5, startAt + opts.dur * 0.65);

      const env = ctx.createGain();
      const attack = opts.attack ?? 0.002;
      env.gain.setValueAtTime(0.0001, startAt);
      env.gain.linearRampToValueAtTime(opts.peak, startAt + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, startAt + opts.dur);

      let tail: AudioNode = env;
      let panner: StereoPannerNode | null = null;
      if (opts.pan !== undefined && typeof ctx.createStereoPanner === 'function') {
        panner = ctx.createStereoPanner();
        panner.pan.value = clamp(opts.pan, -1, 1);
        env.connect(panner);
        tail = panner;
      }

      modulator.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      tail.connect(g.sfxBus);

      let remaining = 2;
      const cleanupFm = (): void => {
        remaining -= 1;
        if (remaining > 0) return;
        try {
          modulator.disconnect();
          modGain.disconnect();
          carrier.disconnect();
          env.disconnect();
          panner?.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      };

      trackTransient(carrier, cleanupFm);
      trackTransient(modulator, cleanupFm);

      try {
        modulator.start(startAt);
        carrier.start(startAt);
        modulator.stop(startAt + opts.dur + 0.015);
        carrier.stop(startAt + opts.dur + 0.015);
      } catch {
        transientSources.delete(carrier);
        transientSources.delete(modulator);
      }
    };

    const playKotoNote = (opts: {
      freq: number;
      delay?: number;
      dur: number;
      peak: number;
      pan?: number;
      shimmer?: boolean;
    }): void => {
      // Plucked silk-string koto body (warm triangle + slight pitch settle) + harmonic sparkle
      playTone({
        type: 'triangle',
        freqStart: opts.freq * 1.008,
        freqEnd: opts.freq,
        delay: opts.delay,
        dur: opts.dur,
        attack: 0.0025,
        peak: opts.peak,
        pan: opts.pan,
      });
      playTone({
        type: 'sine',
        freqStart: opts.freq * 2.0,
        delay: opts.delay,
        dur: opts.dur * 0.62,
        attack: 0.002,
        peak: opts.peak * 0.42,
        pan: opts.pan,
      });
      if (opts.shimmer) {
        playTone({
          type: 'sine',
          freqStart: opts.freq * 3.0,
          delay: (opts.delay ?? 0) + 0.006,
          dur: opts.dur * 0.45,
          attack: 0.002,
          peak: opts.peak * 0.22,
          pan: opts.pan,
        });
      }
    };

    switch (kind) {
      case 'click':
        playTone({ freqStart: 195, freqEnd: 92, dur: 0.018, attack: 0.002, peak: 0.05 });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 2400,
          q: 2.2,
          dur: 0.014,
          attack: 0.001,
          peak: 0.055,
        });
        return;

      case 'wood_door':
        playTone({
          type: 'triangle',
          freqStart: 145,
          freqEnd: 58,
          dur: 0.085,
          attack: 0.004,
          peak: 0.095,
        });
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 920,
          q: 2.0,
          delay: 0.014,
          dur: 0.028,
          attack: 0.002,
          peak: 0.06,
        });
        return;

      case 'glass_slide':
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 640,
          freqEnd: 1380,
          q: 1.5,
          dur: 0.24,
          attack: 0.045,
          peak: 0.048,
        });
        playTone({
          freqStart: 165,
          freqEnd: 88,
          delay: 0.20,
          dur: 0.032,
          attack: 0.003,
          peak: 0.045,
        });
        return;

      case 'hearth_ignite':
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 220,
          freqEnd: 580,
          q: 0.9,
          dur: 0.26,
          attack: 0.035,
          peak: 0.075,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 2200,
          q: 2.4,
          delay: 0.045,
          dur: 0.022,
          peak: 0.065,
          pan: -0.2,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 3400,
          q: 2.6,
          delay: 0.11,
          dur: 0.018,
          peak: 0.055,
          pan: 0.2,
        });
        return;

      case 'hearth_damp':
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'lowpass',
          freqStart: 760,
          freqEnd: 150,
          q: 0.8,
          dur: 0.24,
          attack: 0.012,
          peak: 0.065,
        });
        playTone({
          type: 'triangle',
          freqStart: 112,
          freqEnd: 56,
          dur: 0.065,
          attack: 0.003,
          peak: 0.07,
        });
        return;

      case 'vinyl_drop':
        playTone({
          freqStart: 120,
          freqEnd: 68,
          dur: 0.035,
          attack: 0.003,
          peak: 0.055,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 1650,
          q: 1.8,
          delay: 0.018,
          dur: 0.048,
          attack: 0.002,
          peak: 0.04,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 3100,
          q: 2.5,
          delay: 0.055,
          dur: 0.012,
          peak: 0.035,
        });
        return;

      case 'espresso_brew':
        playTone({
          type: 'triangle',
          freqStart: 960,
          freqEnd: 780,
          dur: 0.038,
          attack: 0.002,
          peak: 0.05,
        });
        playTone({
          freqStart: 1480,
          freqEnd: 1320,
          delay: 0.015,
          dur: 0.035,
          attack: 0.002,
          peak: 0.035,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 3100,
          freqEnd: 2400,
          q: 1.2,
          delay: 0.05,
          dur: 0.18,
          attack: 0.018,
          peak: 0.045,
        });
        return;

      case 'water_ripple':
        playTone({
          freqStart: 520,
          freqEnd: 880,
          dur: 0.06,
          attack: 0.004,
          peak: 0.045,
          pan: -0.15,
        });
        playTone({
          freqStart: 690,
          freqEnd: 1080,
          delay: 0.075,
          dur: 0.05,
          attack: 0.004,
          peak: 0.035,
          pan: 0.18,
        });
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 1180,
          freqEnd: 780,
          q: 1.4,
          dur: 0.11,
          attack: 0.012,
          peak: 0.035,
        });
        return;

      case 'chime':
        playTone({
          freqStart: 880,
          dur: 0.42,
          attack: 0.004,
          peak: 0.045,
        });
        playTone({
          freqStart: 1760,
          dur: 0.24,
          attack: 0.004,
          peak: 0.014,
        });
        return;

      case 'shutter':
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 2900,
          q: 2.0,
          dur: 0.016,
          attack: 0.001,
          peak: 0.07,
        });
        playTone({
          freqStart: 195,
          freqEnd: 95,
          dur: 0.022,
          attack: 0.002,
          peak: 0.05,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 2150,
          q: 2.0,
          delay: 0.034,
          dur: 0.014,
          attack: 0.001,
          peak: 0.055,
        });
        return;

      case 'blinds':
        for (let step = 0; step < 3; step++) {
          playNoise({
            buffer: g.pinkBuffer,
            filterType: 'bandpass',
            freqStart: 1120 + step * 110,
            q: 2.1,
            delay: step * 0.045,
            dur: 0.026,
            attack: 0.003,
            peak: 0.045,
          });
        }
        playTone({
          type: 'triangle',
          freqStart: 110,
          dur: 0.14,
          attack: 0.02,
          peak: 0.025,
        });
        return;

      case 'mirror_touch':
        playTone({
          freqStart: 1320,
          dur: 0.17,
          attack: 0.003,
          peak: 0.04,
        });
        playTone({
          freqStart: 1980,
          dur: 0.13,
          attack: 0.003,
          peak: 0.016,
        });
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 3600,
          q: 2.4,
          dur: 0.009,
          attack: 0.001,
          peak: 0.025,
        });
        return;

      case 'suzu_bell':
        // Soft braided hemp rope (suzu-o) rustle before brass shrine bell cluster jingles
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 680,
          freqEnd: 1180,
          q: 1.3,
          dur: 0.14,
          attack: 0.018,
          peak: 0.032,
        });
        // Three staggered inharmonic FM shrine brass bell bursts
        playFmBell({
          carrierHz: 1185,
          modRatio: 1.414,
          modIndexHz: 460,
          delay: 0.035,
          dur: 0.34,
          peak: 0.040,
          pan: -0.18,
        });
        playFmBell({
          carrierHz: 1560,
          modRatio: 2.73,
          modIndexHz: 620,
          delay: 0.075,
          dur: 0.38,
          peak: 0.038,
          pan: 0.20,
        });
        playFmBell({
          carrierHz: 1940,
          modRatio: 1.618,
          modIndexHz: 520,
          delay: 0.13,
          dur: 0.44,
          peak: 0.034,
          pan: -0.06,
        });
        // Delicate metallic high-partial shimmer tail
        playTone({
          freqStart: 3120,
          delay: 0.08,
          dur: 0.28,
          attack: 0.003,
          peak: 0.014,
          pan: 0.12,
        });
        return;

      case 'shishi_clack':
        // Gentle water spill prior to tip
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 1420,
          freqEnd: 780,
          q: 1.5,
          dur: 0.085,
          attack: 0.008,
          peak: 0.026,
        });
        // Iconic hollow bamboo strike on basalt stone: crisp transient + 520Hz / 1080Hz modes
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 1850,
          q: 2.4,
          delay: 0.03,
          dur: 0.014,
          attack: 0.001,
          peak: 0.068,
        });
        playTone({
          type: 'triangle',
          freqStart: 545,
          freqEnd: 512,
          delay: 0.03,
          dur: 0.115,
          attack: 0.0015,
          peak: 0.082,
        });
        playTone({
          type: 'sine',
          freqStart: 1110,
          freqEnd: 1065,
          delay: 0.03,
          dur: 0.068,
          attack: 0.0015,
          peak: 0.044,
        });
        playTone({
          type: 'triangle',
          freqStart: 190,
          freqEnd: 92,
          delay: 0.03,
          dur: 0.042,
          attack: 0.0015,
          peak: 0.048,
        });
        // Soft secondary bamboo rebound tap + water splash
        playTone({
          type: 'triangle',
          freqStart: 522,
          freqEnd: 505,
          delay: 0.145,
          dur: 0.075,
          attack: 0.0015,
          peak: 0.028,
        });
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 1150,
          freqEnd: 640,
          q: 1.3,
          delay: 0.065,
          dur: 0.13,
          attack: 0.012,
          peak: 0.024,
        });
        return;

      case 'vending_clunk':
        // Tactile backlit jihanki button click + crisp Japanese chime beep
        playNoise({
          buffer: g.whiteBuffer,
          filterType: 'bandpass',
          freqStart: 2800,
          q: 2.2,
          dur: 0.010,
          attack: 0.001,
          peak: 0.045,
        });
        playTone({
          freqStart: 1760,
          delay: 0.008,
          dur: 0.055,
          attack: 0.002,
          peak: 0.036,
        });
        playTone({
          freqStart: 2349,
          delay: 0.058,
          dur: 0.062,
          attack: 0.002,
          peak: 0.028,
        });
        // Chute drop rattle + heavy chilled drink can tumble clunk into tray
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 780,
          freqEnd: 540,
          q: 1.6,
          delay: 0.145,
          dur: 0.055,
          attack: 0.003,
          peak: 0.038,
        });
        playTone({
          type: 'triangle',
          freqStart: 138,
          freqEnd: 62,
          delay: 0.21,
          dur: 0.078,
          attack: 0.002,
          peak: 0.088,
        });
        playTone({
          type: 'sine',
          freqStart: 445,
          freqEnd: 380,
          delay: 0.21,
          dur: 0.075,
          attack: 0.002,
          peak: 0.032,
        });
        playTone({
          type: 'triangle',
          freqStart: 162,
          freqEnd: 78,
          delay: 0.27,
          dur: 0.048,
          attack: 0.002,
          peak: 0.046,
        });
        return;

      case 'crane_collect': {
        // Ascending Japanese Hirajoshi pentatonic koto/chime arpeggio (D5 -> E5 -> F5 -> A5 -> D6)
        const hirajoshi = [
          { freq: 587.33, delay: 0.0, dur: 0.34, pan: -0.24 },
          { freq: 659.25, delay: 0.065, dur: 0.34, pan: -0.12 },
          { freq: 698.46, delay: 0.13, dur: 0.36, pan: 0.0 },
          { freq: 880.0, delay: 0.195, dur: 0.42, pan: 0.14 },
          { freq: 1174.66, delay: 0.265, dur: 0.62, pan: 0.24 },
        ];
        for (let i = 0; i < hirajoshi.length; i++) {
          const n = hirajoshi[i]!;
          playKotoNote({
            freq: n.freq,
            delay: n.delay,
            dur: n.dur,
            peak: i === hirajoshi.length - 1 ? 0.052 : 0.042,
            pan: n.pan,
            shimmer: true,
          });
        }
        return;
      }

      case 'stamp_hanko':
        // Tactile warm washi-paper cushion + carved hanko seal press thud + tiny zen bell shimmer
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'lowpass',
          freqStart: 920,
          q: 0.8,
          dur: 0.045,
          attack: 0.004,
          peak: 0.032,
        });
        playTone({
          type: 'triangle',
          freqStart: 162,
          freqEnd: 66,
          delay: 0.022,
          dur: 0.072,
          attack: 0.002,
          peak: 0.088,
        });
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 1650,
          q: 1.8,
          delay: 0.022,
          dur: 0.022,
          attack: 0.001,
          peak: 0.040,
        });
        playTone({
          freqStart: 1046.5,
          delay: 0.085,
          dur: 0.36,
          attack: 0.003,
          peak: 0.028,
        });
        playTone({
          freqStart: 2093.0,
          delay: 0.085,
          dur: 0.22,
          attack: 0.003,
          peak: 0.011,
        });
        return;

      case 'matcha_whisk':
        // Soft rhythmic bamboo chasen whisking M-strokes in ceramic chawan bowl
        for (let stroke = 0; stroke < 4; stroke++) {
          const isEven = stroke % 2 === 0;
          playNoise({
            buffer: g.pinkBuffer,
            filterType: 'bandpass',
            freqStart: isEven ? 1320 : 1850,
            freqEnd: isEven ? 2050 : 1240,
            q: 1.4,
            delay: stroke * 0.092,
            dur: 0.074,
            attack: 0.014,
            peak: isEven ? 0.048 : 0.040,
            pan: isEven ? -0.14 : 0.14,
          });
        }
        playTone({
          freqStart: 392,
          delay: 0.045,
          dur: 0.15,
          attack: 0.008,
          peak: 0.012,
        });
        return;

      case 'onsen_splash':
        // Soothing warm low-pass geothermal water swirl
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'lowpass',
          freqStart: 280,
          freqEnd: 620,
          q: 0.9,
          dur: 0.22,
          attack: 0.04,
          peak: 0.068,
          pan: -0.12,
        });
        playNoise({
          buffer: g.brownBuffer,
          filterType: 'lowpass',
          freqStart: 540,
          freqEnd: 240,
          q: 0.85,
          delay: 0.14,
          dur: 0.28,
          attack: 0.03,
          peak: 0.072,
          pan: 0.12,
        });
        playTone({
          freqStart: 360,
          freqEnd: 520,
          delay: 0.06,
          dur: 0.065,
          attack: 0.006,
          peak: 0.020,
          pan: -0.16,
        });
        playTone({
          freqStart: 440,
          freqEnd: 630,
          delay: 0.15,
          dur: 0.06,
          attack: 0.006,
          peak: 0.018,
          pan: 0.18,
        });
        return;

      case 'hop':
        // Playful ultra-light soft footstep hop whoosh
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'bandpass',
          freqStart: 420,
          freqEnd: 940,
          q: 1.1,
          dur: 0.065,
          attack: 0.008,
          peak: 0.030,
        });
        playTone({
          freqStart: 215,
          freqEnd: 325,
          dur: 0.055,
          attack: 0.004,
          peak: 0.022,
        });
        playNoise({
          buffer: g.brownBuffer,
          filterType: 'lowpass',
          freqStart: 360,
          q: 0.8,
          delay: 0.085,
          dur: 0.028,
          attack: 0.002,
          peak: 0.028,
        });
        return;

      case 'matsuri_fanfare': {
        // Soft ceremonial taiko drum swell + celebratory Japanese pentatonic koto cascade
        playNoise({
          buffer: g.pinkBuffer,
          filterType: 'lowpass',
          freqStart: 230,
          freqEnd: 95,
          q: 0.85,
          dur: 0.22,
          attack: 0.035,
          peak: 0.052,
        });
        playTone({
          type: 'triangle',
          freqStart: 88,
          freqEnd: 54,
          delay: 0.03,
          dur: 0.34,
          attack: 0.006,
          peak: 0.092,
        });
        playTone({
          type: 'triangle',
          freqStart: 94,
          freqEnd: 58,
          delay: 0.31,
          dur: 0.28,
          attack: 0.006,
          peak: 0.068,
        });

        const fanfareNotes = [
          { freq: 293.66, delay: 0.06, dur: 0.45, pan: -0.26, shimmer: false },
          { freq: 440.0, delay: 0.13, dur: 0.45, pan: -0.16, shimmer: false },
          { freq: 587.33, delay: 0.20, dur: 0.50, pan: -0.06, shimmer: true },
          { freq: 659.25, delay: 0.27, dur: 0.48, pan: 0.06, shimmer: true },
          { freq: 698.46, delay: 0.34, dur: 0.50, pan: 0.16, shimmer: true },
          { freq: 880.0, delay: 0.42, dur: 0.65, pan: 0.24, shimmer: true },
          { freq: 1174.66, delay: 0.50, dur: 0.85, pan: 0.0, shimmer: true },
        ];
        for (let i = 0; i < fanfareNotes.length; i++) {
          const n = fanfareNotes[i]!;
          playKotoNote({
            freq: n.freq,
            delay: n.delay,
            dur: n.dur,
            peak: i >= 5 ? 0.052 : 0.042,
            pan: n.pan,
            shimmer: n.shimmer,
          });
        }
        // Luminous Matsuri festival lantern-chime chord tail
        playFmBell({
          carrierHz: 1174.66,
          modRatio: 2.0,
          modIndexHz: 240,
          delay: 0.52,
          dur: 0.62,
          peak: 0.024,
          pan: -0.18,
        });
        playFmBell({
          carrierHz: 1760.0,
          modRatio: 1.5,
          modIndexHz: 260,
          delay: 0.56,
          dur: 0.64,
          peak: 0.020,
          pan: 0.18,
        });
        return;
      }

      default: {
        const exhaustive: never = kind;
        return exhaustive;
      }
    }
  }

  function applyTargets(forceImmediate: boolean): void {
    if (!graph || disposed) {
      return;
    }

    const now = graph.ctx.currentTime;
    const effectiveEnabled = desiredEnabled && Boolean(latestParams.enabled) && !isDocumentHidden();
    const fireplaceOn = Boolean(latestParams.fireplaceOn);
    const isInterior = Boolean(latestParams.isInterior);
    const vinylMood = normalizeVinylMood(latestParams.vinylMood);
    const espressoBrewing = Boolean(latestParams.espressoBrewing);
    const terraceTubOn = Boolean(latestParams.terraceTubOn);
    const booleanChanged =
      effectiveEnabled !== lastEffectiveEnabled ||
      fireplaceOn !== lastFireplaceOn ||
      isInterior !== lastIsInterior ||
      vinylMood !== lastVinylMood ||
      espressoBrewing !== lastEspressoBrewing ||
      terraceTubOn !== lastTerraceTubOn;

    if (!forceImmediate && !booleanChanged && now - lastAutomationTime < UPDATE_MIN_INTERVAL_S) {
      return;
    }

    lastAutomationTime = now;
    lastEffectiveEnabled = effectiveEnabled;
    lastFireplaceOn = fireplaceOn;
    lastIsInterior = isInterior;
    lastVinylMood = vinylMood;
    lastEspressoBrewing = espressoBrewing;
    lastTerraceTubOn = terraceTubOn;
    currentVinylMood = vinylMood;

    const hearthIntensity = clamp01(latestParams.hearthIntensity);
    const hearthLevel = fireplaceOn ? hearthIntensity : 0;
    currentHearthLevel = hearthLevel;

    const dayFactor = clamp01(latestParams.dayFactor);
    const weights = computeSeasonWeights(latestParams.seasonValue);
    currentSpringWeight = weights.spring;

    // Master gain (0.38 when active, 0.0 when muted/hidden, 0.6s smooth fade)
    setSmoothParam(
      graph.masterGain.gain,
      effectiveEnabled ? MASTER_GAIN : 0,
      now,
      MASTER_FADE_TAU,
    );

    const moodHearthScale =
      vinylMood === 'hearth' ? 1.0 : vinylMood === 'rain' ? 0.62 : 0.48;
    const moodSeasonScale =
      vinylMood === 'hearth' ? 1.0 : vinylMood === 'rain' ? 0.42 : 0.36;

    // Fireplace layer (louder & warmer indoors; subtly muffled outdoors; 0 when OFF)
    const rumbleCutoff = isInterior ? 158 : 108;
    const crackleCutoff = isInterior ? 4200 : 1550;
    const rumbleTarget = hearthLevel * moodHearthScale * (isInterior ? 0.42 : 0.11);
    const emberTarget = hearthLevel * moodHearthScale * (isInterior ? 0.095 : 0.018);
    const crackleTarget = hearthLevel * moodHearthScale * (isInterior ? 0.28 : 0.048);

    setSmoothParam(graph.rumbleFilter.frequency, rumbleCutoff, now, INTERIOR_FADE_TAU);
    setSmoothParam(graph.crackleWarmFilter.frequency, crackleCutoff, now, INTERIOR_FADE_TAU);
    setSmoothParam(graph.rumbleGain.gain, rumbleTarget, now, HEARTH_FADE_TAU);
    setSmoothParam(graph.emberBodyGain.gain, emberTarget, now, HEARTH_FADE_TAU);
    setSmoothParam(graph.crackleBus.gain, crackleTarget, now, HEARTH_FADE_TAU);

    // Acoustic attenuation when inside the insulated cabin
    const exteriorBodyScale = (isInterior ? 0.36 : 1.0) * moodSeasonScale;
    const exteriorDetailScale = (isInterior ? 0.22 : 1.0) * moodSeasonScale;
    const dayBreezeLift = 0.88 + 0.14 * dayFactor;

    // Spring: soft breeze + gentle raindrop/mist texture
    setSmoothParam(
      graph.springBreezeGain.gain,
      weights.spring * 0.15 * exteriorBodyScale * dayBreezeLift,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.springMistFilter.frequency,
      isInterior ? 1150 : 1650,
      now,
      INTERIOR_FADE_TAU,
    );
    setSmoothParam(
      graph.springMistGain.gain,
      weights.spring * 0.065 * exteriorDetailScale,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.springDropBus.gain,
      weights.spring * 0.55 * (isInterior ? 0.30 : 1.0) * moodSeasonScale,
      now,
      SEASON_FADE_TAU,
    );

    // Summer: warm evening breeze + delicate nocturnal cricket chorus shimmer
    const nightCricketFactor = 1.0 - 0.65 * dayFactor;
    setSmoothParam(
      graph.summerBreezeGain.gain,
      weights.summer * 0.14 * exteriorBodyScale * (0.94 + 0.08 * dayFactor),
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.summerCricketGain.gain,
      weights.summer * 0.032 * nightCricketFactor * (isInterior ? 0.28 : 1.0) * moodSeasonScale,
      now,
      SEASON_FADE_TAU,
    );

    // Autumn: rich crisp foliage rustling wind (dual-bandpass)
    setSmoothParam(
      graph.autumnBodyGain.gain,
      weights.autumn * 0.18 * exteriorBodyScale * dayBreezeLift,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.autumnRustleGain.gain,
      weights.autumn * 0.11 * exteriorDetailScale * (0.9 + 0.15 * dayFactor),
      now,
      SEASON_FADE_TAU,
    );

    // Winter: calm deep Nordic wind whistle (220–420Hz), attenuated inside warm cabin
    const winterDayMod = 1.0 - 0.16 * dayFactor;
    setSmoothParam(
      graph.winterWhistleFilter.Q,
      isInterior ? 1.65 : 2.6,
      now,
      INTERIOR_FADE_TAU,
    );
    setSmoothParam(
      graph.winterWhistleGain.gain,
      weights.winter * (isInterior ? 0.062 : 0.18) * winterDayMod * moodSeasonScale,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.winterBedGain.gain,
      weights.winter * (isInterior ? 0.068 : 0.17) * winterDayMod * moodSeasonScale,
      now,
      SEASON_FADE_TAU,
    );

    // Vinyl Mood: Nordic window rain patter + soft indoor resonance
    const isRainMood = vinylMood === 'rain';
    setSmoothParam(
      graph.rainBodyFilter.frequency,
      isInterior ? 880 : 1920,
      now,
      INTERIOR_FADE_TAU,
    );
    setSmoothParam(
      graph.rainBodyGain.gain,
      isRainMood ? (isInterior ? 0.075 : 0.115) : 0,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.rainResonanceGain.gain,
      isRainMood ? (isInterior ? 0.095 : 0.024) : 0,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.rainDropBus.gain,
      isRainMood ? (isInterior ? 0.44 : 0.75) : 0,
      now,
      SEASON_FADE_TAU,
    );

    // Vinyl Mood: Mellow Nordic pentatonic Rhodes/FM ambient chords
    const isLofiMood = vinylMood === 'lofi';
    setSmoothParam(
      graph.lofiWarmFilter.frequency,
      isInterior ? 960 : 720,
      now,
      INTERIOR_FADE_TAU,
    );
    setSmoothParam(
      graph.lofiGain.gain,
      isLofiMood ? (isInterior ? 0.46 : 0.25) : 0,
      now,
      SEASON_FADE_TAU,
    );

    // Subtle vinyl surface warmth (active in Rain & Lo-Fi vinyl moods)
    const hasVinylWarmth = isRainMood || isLofiMood;
    setSmoothParam(
      graph.vinylWarmthGain.gain,
      hasVinylWarmth ? (isInterior ? 0.011 : 0.006) : 0,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.vinylTickBus.gain,
      hasVinylWarmth ? (isInterior ? 0.28 : 0.14) : 0,
      now,
      SEASON_FADE_TAU,
    );

    // Espresso brewing: soft quiet 240Hz pump hum + gentle steam hiss
    setSmoothParam(
      graph.espressoPumpGain.gain,
      espressoBrewing ? (isInterior ? 0.036 : 0.013) : 0,
      now,
      0.16,
    );
    setSmoothParam(
      graph.espressoSteamGain.gain,
      espressoBrewing ? (isInterior ? 0.026 : 0.009) : 0,
      now,
      0.16,
    );

    // Terrace Hinoki soaking tub subtle spa water ripple bed
    setSmoothParam(
      graph.terraceTubGain.gain,
      terraceTubOn ? (isInterior ? 0.006 : 0.028) : 0,
      now,
      SEASON_FADE_TAU,
    );

    syncSchedulers();
  }

  function handleVisibilityChange(): void {
    if (disposed || !graph) {
      return;
    }

    if (isDocumentHidden()) {
      stopSchedulers(true);
      clearSuspendTimer();
      if (graph.ctx.state === 'running') {
        graph.masterGain.gain.setTargetAtTime(0, graph.ctx.currentTime, 0.02);
        paramCache.set(graph.masterGain.gain, 0);
        void graph.ctx.suspend().catch(() => {});
      }
      return;
    }

    // Returning to foreground tab: auto-resume if enabled
    if (desiredEnabled && latestParams.enabled) {
      clearSuspendTimer();
      try {
        graph.masterGain.gain.setValueAtTime(0, graph.ctx.currentTime);
        paramCache.set(graph.masterGain.gain, 0);
      } catch {
        // Ignore if context state prevents direct automation
      }
      void graph.ctx
        .resume()
        .then(() => {
          if (!disposed && desiredEnabled && !isDocumentHidden()) {
            applyTargets(true);
          }
        })
        .catch(() => {});
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  return {
    async setEnabled(enabled: boolean): Promise<void> {
      if (disposed) {
        return;
      }

      desiredEnabled = Boolean(enabled);
      latestParams = { ...latestParams, enabled: desiredEnabled };
      clearSuspendTimer();

      if (desiredEnabled) {
        // Lazy unlock: AudioContext is created ONLY here inside user gesture
        if (!graph) {
          graph = createGraph();
          if (!graph) {
            return;
          }
        }

        if (isDocumentHidden()) {
          applyTargets(true);
          return;
        }

        // Initiate resume synchronously inside gesture stack for Safari compatibility
        let resumePromise: Promise<void> = Promise.resolve();
        if (graph.ctx.state === 'suspended') {
          try {
            resumePromise = graph.ctx.resume();
          } catch {
            return;
          }
        }

        try {
          await resumePromise;
        } catch {
          return;
        }

        if (disposed || !desiredEnabled || isDocumentHidden()) {
          return;
        }

        applyTargets(true);
        return;
      }

      // Disabled: smoothly fade out over ~0.6s, then suspend AudioContext
      stopSchedulers(true);
      if (!graph) {
        return;
      }

      applyTargets(true);
      const activeGraph = graph;
      suspendTimer = setTimeout(() => {
        suspendTimer = null;
        if (!disposed && !desiredEnabled && activeGraph.ctx.state === 'running') {
          void activeGraph.ctx.suspend().catch(() => {});
        }
      }, SUSPEND_DELAY_MS);
    },

    update(params: AudioFrameParams): void {
      if (disposed) {
        return;
      }
      latestParams = {
        enabled: Boolean(params.enabled),
        seasonValue: params.seasonValue,
        fireplaceOn: Boolean(params.fireplaceOn),
        hearthIntensity: params.hearthIntensity,
        isInterior: Boolean(params.isInterior),
        dayFactor: params.dayFactor,
        vinylMood: normalizeVinylMood(params.vinylMood),
        espressoBrewing: Boolean(params.espressoBrewing),
        terraceTubOn: Boolean(params.terraceTubOn),
      };
      // Never initialize or resume AudioContext inside rAF update()
      if (!graph) {
        return;
      }
      applyTargets(false);
    },

    playSfx(kind: SfxKind): void {
      if (!graph || !isAudioActivelyAudible()) {
        return;
      }
      try {
        synthesizeSfx(graph, kind);
      } catch {
        // Strictly safe: never throw if AudioContext is restricted or unavailable
      }
    },

    dispose(): void {
      if (disposed) {
        return;
      }
      disposed = true;
      desiredEnabled = false;

      clearSuspendTimer();
      stopSchedulers(true);

      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }

      if (!graph) {
        paramCache.clear();
        return;
      }

      const activeGraph = graph;
      graph = null;
      paramCache.clear();

      for (let i = 0; i < activeGraph.sources.length; i++) {
        const src = activeGraph.sources[i];
        try {
          src.stop();
        } catch {
          // Ignore if source already stopped or never started
        }
        try {
          src.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }

      for (let i = 0; i < activeGraph.nodes.length; i++) {
        try {
          activeGraph.nodes[i].disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }

      try {
        void activeGraph.ctx.close().catch(() => {});
      } catch {
        // Ignore close errors
      }
    },
  };
}
