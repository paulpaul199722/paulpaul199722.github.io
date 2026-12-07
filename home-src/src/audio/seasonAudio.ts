/**
 * Zero-Asset Procedural Web Audio 4-Season & Fireplace Soundscape Engine.
 *
 * 100% pure Web Audio API synthesis (no external audio files).
 * Strictly silent and unallocated until `setEnabled(true)` is called from
 * a user gesture (vinyl turntable or HUD audio toggle).
 */

export interface AudioFrameParams {
  enabled: boolean;
  seasonValue: number;
  fireplaceOn: boolean;
  hearthIntensity: number;
  isInterior: boolean;
  dayFactor: number;
}

export interface SeasonAudioEngine {
  setEnabled(enabled: boolean): Promise<void>;
  update(params: AudioFrameParams): void;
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
  let lastAutomationTime = -Infinity;

  let latestParams: AudioFrameParams = {
    enabled: false,
    seasonValue: 2,
    fireplaceOn: true,
    hearthIntensity: 0.85,
    isInterior: false,
    dayFactor: 0,
  };

  let lastEffectiveEnabled = false;
  let lastFireplaceOn = false;
  let lastIsInterior = false;
  let currentHearthLevel = 0;
  let currentSpringWeight = 0;

  const paramCache = new Map<AudioParam, number>();

  function clearSuspendTimer(): void {
    if (suspendTimer !== null) {
      clearTimeout(suspendTimer);
      suspendTimer = null;
    }
  }

  function stopSchedulers(): void {
    if (crackleTimer !== null) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }
    if (raindropTimer !== null) {
      clearTimeout(raindropTimer);
      raindropTimer = null;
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

  function scheduleNextRaindrop(): void {
    if (raindropTimer !== null || !graph) {
      return;
    }
    if (!isAudioActivelyAudible() || currentSpringWeight <= 0.08) {
      return;
    }

    const delayMs = 150 + Math.random() * 340;
    raindropTimer = setTimeout(() => {
      raindropTimer = null;
      if (!graph || !isAudioActivelyAudible() || currentSpringWeight <= 0.08) {
        return;
      }
      spawnRaindropGrain(graph);
      scheduleNextRaindrop();
    }, delayMs);
  }

  function syncSchedulers(): void {
    if (!isAudioActivelyAudible()) {
      stopSchedulers();
      return;
    }

    if (currentHearthLevel > 0.02) {
      scheduleNextCrackle();
    } else if (crackleTimer !== null) {
      clearTimeout(crackleTimer);
      crackleTimer = null;
    }

    if (currentSpringWeight > 0.08) {
      scheduleNextRaindrop();
    } else if (raindropTimer !== null) {
      clearTimeout(raindropTimer);
      raindropTimer = null;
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
    const booleanChanged =
      effectiveEnabled !== lastEffectiveEnabled ||
      fireplaceOn !== lastFireplaceOn ||
      isInterior !== lastIsInterior;

    if (!forceImmediate && !booleanChanged && now - lastAutomationTime < UPDATE_MIN_INTERVAL_S) {
      return;
    }

    lastAutomationTime = now;
    lastEffectiveEnabled = effectiveEnabled;
    lastFireplaceOn = fireplaceOn;
    lastIsInterior = isInterior;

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

    // Fireplace layer (louder & warmer indoors; subtly muffled outdoors; 0 when OFF)
    const rumbleCutoff = isInterior ? 158 : 108;
    const crackleCutoff = isInterior ? 4200 : 1550;
    const rumbleTarget = hearthLevel * (isInterior ? 0.42 : 0.11);
    const emberTarget = hearthLevel * (isInterior ? 0.095 : 0.018);
    const crackleTarget = hearthLevel * (isInterior ? 0.28 : 0.048);

    setSmoothParam(graph.rumbleFilter.frequency, rumbleCutoff, now, INTERIOR_FADE_TAU);
    setSmoothParam(graph.crackleWarmFilter.frequency, crackleCutoff, now, INTERIOR_FADE_TAU);
    setSmoothParam(graph.rumbleGain.gain, rumbleTarget, now, HEARTH_FADE_TAU);
    setSmoothParam(graph.emberBodyGain.gain, emberTarget, now, HEARTH_FADE_TAU);
    setSmoothParam(graph.crackleBus.gain, crackleTarget, now, HEARTH_FADE_TAU);

    // Acoustic attenuation when inside the insulated cabin
    const exteriorBodyScale = isInterior ? 0.36 : 1.0;
    const exteriorDetailScale = isInterior ? 0.22 : 1.0;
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
      weights.spring * 0.55 * (isInterior ? 0.30 : 1.0),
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
      weights.summer * 0.032 * nightCricketFactor * (isInterior ? 0.28 : 1.0),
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
      weights.winter * (isInterior ? 0.062 : 0.18) * winterDayMod,
      now,
      SEASON_FADE_TAU,
    );
    setSmoothParam(
      graph.winterBedGain.gain,
      weights.winter * (isInterior ? 0.068 : 0.17) * winterDayMod,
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
      stopSchedulers();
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
      stopSchedulers();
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
      };
      // Never initialize or resume AudioContext inside rAF update()
      if (!graph) {
        return;
      }
      applyTargets(false);
    },

    dispose(): void {
      if (disposed) {
        return;
      }
      disposed = true;
      desiredEnabled = false;

      clearSuspendTimer();
      stopSchedulers();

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
