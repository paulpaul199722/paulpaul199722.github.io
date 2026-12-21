import type { AudioState, VinylMood, WorldState } from '../types/world';

export type MicroSfxKind =
  | 'tap'
  | 'rail'
  | 'fly'
  | 'dismiss'
  | 'mechanic'
  | 'bell'
  | 'omikuji'
  | 'correct'
  | 'wrong'
  | 'shutter'
  | 'glass_chime'
  | 'chime'
  | 'page'
  | 'chime_done'
  | 'ferry_horn'
  | 'water_plink'
  | 'gull_call'
  | 'blueprint_toggle'
  | 'lantern_chime'
  | 'thunder_distant'
  | 'camera_film';

export type SfxKind = MicroSfxKind;

export interface AudioBridge {
  toggle(): Promise<void>;
  sync(state: WorldState): void;
  updateSpatial(camDistToWaterfall: number, camHeight: number): void;
  playSfx(kind: MicroSfxKind): void;
  setVinylMood(mood: VinylMood | null): void;
  playFireworksFinale(): void;
  getState(): AudioState;
  dispose(): void;
}

interface IslandAudioHandle {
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

interface AudioSessionLike {
  type: string;
  state?: string;
  addEventListener?: (t: string, fn: () => void) => void;
  removeEventListener?: (t: string, fn: () => void) => void;
}

const getSession = (): AudioSessionLike | null =>
  typeof navigator !== 'undefined' && 'audioSession' in navigator
    ? (navigator as unknown as { audioSession: AudioSessionLike }).audioSession
    : null;

function unlockSync(c: AudioContext): void {
  try {
    const s = getSession();
    if (s) s.type = 'ambient';
  } catch {}
  try {
    void c.resume().catch(() => {});
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.onended = () => src.disconnect();
    src.start(0);
  } catch {}
}

export function createAudioBridge(onStateChange: (s: AudioState) => void): AudioBridge {
  const win = typeof window !== 'undefined' ? window : null;
  const doc = typeof document !== 'undefined' ? document : null;
  let state: AudioState = 'idle';
  let wantOn = false;
  let ctx: AudioContext | null = null;
  let engine: IslandAudioHandle | null = null;
  let loading: Promise<IslandAudioHandle | null> | null = null;
  let latest: WorldState | null = null;
  let lastSpatialDist = Number.NaN;
  let lastSpatialHeight = Number.NaN;
  let desiredMood: VinylMood | null = null;
  let pendingFireworksUntil = 0;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;
  let armed = false;
  let dead = false;

  const set = (next: AudioState): void => {
    if (!dead && state !== next) onStateChange((state = next));
  };

  const clearHide = (): void => {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const canPlay = (): boolean => !dead && wantOn && !!ctx && !doc?.hidden;

  const setRecovery = (on: boolean): void => {
    if (!win || armed === on || (on && dead)) return;
    armed = on;
    if (on) win.addEventListener('pointerdown', onRecover, { capture: true, once: true });
    else win.removeEventListener('pointerdown', onRecover, { capture: true });
  };

  const syncCtx = (): void => {
    if (!canPlay() || !ctx) return;
    const cs = ctx.state as string;
    if (cs === 'running') {
      setRecovery(false);
      engine?.setMuted(false);
      engine?.fadeIn(200);
      if (engine && Number.isFinite(lastSpatialDist) && Number.isFinite(lastSpatialHeight)) {
        engine.updateSpatial(lastSpatialDist, lastSpatialHeight);
      }
      set('on');
      if (pendingFireworksUntil > 0 && engine) {
        const fresh = Date.now() <= pendingFireworksUntil;
        pendingFireworksUntil = 0;
        if (fresh) engine.playFireworksFinale();
      }
    } else if (cs === 'interrupted' || cs === 'suspended') {
      engine?.fadeOut(100);
      set('interrupted');
      setRecovery(true);
    }
  };

  const resumeNow = async (): Promise<void> => {
    if (!canPlay() || !ctx) return;
    await ctx.resume().catch(() => {});
    syncCtx();
  };

  function onRecover(): void {
    armed = false;
    if (canPlay() && ctx) {
      unlockSync(ctx);
      void resumeNow();
    }
  }

  const onSession = (): void => {
    if (getSession()?.state === 'active') void resumeNow();
  };

  const onVis = (): void => {
    clearHide();
    if (dead || !ctx || !wantOn) return;
    if (doc?.hidden) {
      engine?.fadeOut(180);
      hideTimer = setTimeout(() => {
        hideTimer = null;
        if (doc.hidden && ctx?.state === 'running') void ctx.suspend().catch(() => {});
      }, 220);
    } else {
      void resumeNow();
    }
  };

  const bind = (c: AudioContext, m: 'addEventListener' | 'removeEventListener'): void => {
    c[m]('statechange', syncCtx);
    getSession()?.[m]?.('statechange', onSession);
    doc?.[m]('visibilitychange', onVis);
    win?.[m]('pageshow', onVis);
  };

  const primeAudioSync = (): AudioContext | null => {
    if (dead || !win) return null;
    if (!ctx) {
      const Ctor =
        win.AudioContext ||
        (win as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      bind(ctx, 'addEventListener');
    }
    // Synchronous iOS Safari audio unlock before any await
    wantOn = true;
    setRecovery(false);
    clearHide();
    unlockSync(ctx);
    return ctx;
  };

  const activateAudio = async (audioCtx: AudioContext): Promise<void> => {
    const mounted =
      engine ??
      (await (loading ??= import('./islandAudioEngine')
        .then((mod) => {
          if (dead || ctx !== audioCtx) return null;
          engine = mod.mountIslandAudio(audioCtx, (latest ?? {}) as WorldState);
          if (latest) engine.update(latest);
          if (Number.isFinite(lastSpatialDist) && Number.isFinite(lastSpatialHeight)) {
            engine.updateSpatial(lastSpatialDist, lastSpatialHeight);
          }
          if (desiredMood !== null) engine.setVinylMood(desiredMood);
          return engine;
        })
        .catch(() => {
          loading = null;
          return null;
        })));
    if (dead || !ctx || ctx !== audioCtx) return;
    if (!mounted) {
      wantOn = false;
      pendingFireworksUntil = 0;
      set('idle');
    } else if (!wantOn) {
      pendingFireworksUntil = 0;
      mounted.setVinylMood(null);
      mounted.setMuted(true);
      set('muted');
    } else {
      mounted.setVinylMood(desiredMood);
      if (doc?.hidden) {
        onVis();
      } else if ((ctx.state as string) === 'running') {
        syncCtx();
      } else {
        await resumeNow();
      }
    }
  };

  return {
    async toggle(): Promise<void> {
      if (dead || !win) return;
      if (wantOn && state === 'on') {
        wantOn = false;
        pendingFireworksUntil = 0;
        setRecovery(false);
        clearHide();
        engine?.setMuted(true);
        set('muted');
        return;
      }
      const audioCtx = primeAudioSync();
      if (!audioCtx) return;
      await activateAudio(audioCtx);
    },

    sync(s: WorldState): void {
      latest = s;
      engine?.update(s);
    },

    updateSpatial(camDistToWaterfall: number, camHeight: number): void {
      if (dead) return;
      lastSpatialDist = camDistToWaterfall;
      lastSpatialHeight = camHeight;
      if (state !== 'on' || !engine || (ctx?.state as string) !== 'running') return;
      engine.updateSpatial(camDistToWaterfall, camHeight);
    },

    playSfx(kind: MicroSfxKind): void {
      // Strictly zero-op unless audio is actively 'on' (never auto-wakes AudioContext for storms/SFX)
      if (
        !dead &&
        wantOn &&
        state === 'on' &&
        !doc?.hidden &&
        engine &&
        (ctx?.state as string) === 'running'
      ) {
        engine.playSfx(kind);
      }
    },

    setVinylMood(mood: VinylMood | null): void {
      if (dead) return;
      desiredMood = mood;
      if (mood === null) {
        engine?.setVinylMood(null);
        return;
      }
      const audioCtx = primeAudioSync();
      if (!audioCtx) return;
      if (engine) {
        engine.setVinylMood(mood);
        if (doc?.hidden) {
          onVis();
        } else if ((audioCtx.state as string) === 'running') {
          syncCtx();
        } else {
          void resumeNow();
        }
        return;
      }
      void activateAudio(audioCtx);
    },

    playFireworksFinale(): void {
      if (dead || !win || doc?.hidden || state === 'muted') return;
      if (engine && ctx && wantOn) {
        if ((ctx.state as string) === 'running') {
          pendingFireworksUntil = 0;
          engine.playFireworksFinale();
          return;
        }
        pendingFireworksUntil = Date.now() + 2500;
        unlockSync(ctx);
        void resumeNow();
        return;
      }
      const audioCtx = primeAudioSync();
      if (!audioCtx) return;
      pendingFireworksUntil = Date.now() + 2500;
      void activateAudio(audioCtx);
    },

    getState: () => state,

    dispose(): void {
      if (dead) return;
      dead = true;
      wantOn = false;
      lastSpatialDist = Number.NaN;
      lastSpatialHeight = Number.NaN;
      desiredMood = null;
      pendingFireworksUntil = 0;
      clearHide();
      setRecovery(false);
      const closing = ctx;
      ctx = null;
      if (closing) bind(closing, 'removeEventListener');
      engine?.dispose();
      engine = null;
      if (closing && closing.state !== 'closed') void closing.close().catch(() => {});
    },
  };
}
