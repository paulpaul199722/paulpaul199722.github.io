import type { AudioState, WorldState } from '../types/world';

export type MicroSfxKind = 'tap' | 'rail' | 'fly' | 'dismiss' | 'mechanic';

export interface AudioBridge {
  toggle(): Promise<void>;
  sync(state: WorldState): void;
  playSfx(kind: MicroSfxKind): void;
  getState(): AudioState;
  dispose(): void;
}

interface IslandAudioHandle {
  update(state: WorldState): void;
  setMuted(muted: boolean): void;
  playSfx(kind: MicroSfxKind): void;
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
      set('on');
    } else if (cs === 'interrupted' || cs === 'suspended') {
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

  return {
    async toggle(): Promise<void> {
      if (dead || !win) return;
      if (wantOn && state === 'on') {
        wantOn = false;
        setRecovery(false);
        clearHide();
        engine?.setMuted(true);
        set('muted');
        return;
      }
      if (!ctx) {
        const Ctor =
          win.AudioContext ||
          (win as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        ctx = new Ctor();
        bind(ctx, 'addEventListener');
      }
      // Synchronous iOS Safari audio unlock before any await
      wantOn = true;
      setRecovery(false);
      clearHide();
      unlockSync(ctx);

      const audioCtx = ctx;
      const mounted =
        engine ??
        (await (loading ??= import('./islandAudioEngine')
          .then((mod) => {
            if (dead || ctx !== audioCtx) return null;
            engine = mod.mountIslandAudio(audioCtx, (latest ?? {}) as WorldState);
            if (latest) engine.update(latest);
            return engine;
          })
          .catch(() => {
            loading = null;
            return null;
          })));
      if (dead || !ctx) return;
      if (!mounted) {
        wantOn = false;
        set('idle');
      } else if (!wantOn) {
        mounted.setMuted(true);
        set('muted');
      } else if (doc?.hidden) {
        onVis();
      } else if ((ctx.state as string) === 'running') {
        syncCtx();
      } else {
        await resumeNow();
      }
    },

    sync(s: WorldState): void {
      latest = s;
      engine?.update(s);
    },

    playSfx(kind: MicroSfxKind): void {
      if (!dead && state === 'on' && engine && (ctx?.state as string) === 'running') {
        engine.playSfx(kind);
      }
    },

    getState: () => state,

    dispose(): void {
      if (dead) return;
      dead = true;
      wantOn = false;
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
