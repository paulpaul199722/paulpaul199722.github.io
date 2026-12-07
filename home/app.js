(() => {
  const THEME_STORAGE_KEY = 'paul_home_theme';
  const LIGHT_THEME_COLOR = '#FBFAF8';
  const DARK_THEME_COLOR = '#0F1411';
  const TOOL_IDS = ['ielts8', '1takepass', 'workout', 'pillsreminder'];

  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const stageEl = document.getElementById('specimen-stage');
  const canvasEl = document.getElementById('specimen-canvas');

  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function getSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function getResolvedTheme() {
    const current = root.dataset.theme;
    if (current === 'light' || current === 'dark') return current;
    return darkQuery.matches ? 'dark' : 'light';
  }

  function syncThemeColorMeta(theme, isExplicit) {
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    if (!metas.length) return;
    if (isExplicit) {
      const color = theme === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
      metas.forEach((meta) => {
        meta.removeAttribute('media');
        meta.setAttribute('content', color);
      });
    }
  }

  function syncToggleState(theme) {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  function applyTheme(theme, { persist = false, animateIcon = false, source = 'init' } = {}) {
    const previousTheme = getResolvedTheme();

    if (animateIcon) {
      root.dataset.themeReady = 'true';
      root.dataset.themeSwitching = 'true';
    }

    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    syncToggleState(theme);

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {}
      syncThemeColorMeta(theme, true);
    }

    if (animateIcon) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          delete root.dataset.themeSwitching;
        });
      });
    }

    if (source !== 'init' && previousTheme !== theme) {
      window.dispatchEvent(
        new CustomEvent('paul-home:theme-change', {
          detail: {
            theme,
            previousTheme,
            source,
            immediate: reducedMotionQuery.matches,
          },
        }),
      );
    }
  }

  // Initialize theme state synchronously without firing entrance transitions
  const initialTheme = getResolvedTheme();
  root.dataset.theme = initialTheme;
  syncToggleState(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = getResolvedTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, { persist: true, animateIcon: true, source: 'toggle' });
    });
  }

  // Follow OS theme changes live when the user has not set a manual override
  darkQuery.addEventListener('change', (event) => {
    if (getSavedTheme() !== null) return;
    applyTheme(event.matches ? 'dark' : 'light', {
      persist: false,
      animateIcon: false,
      source: 'system',
    });
  });

  // Honest Hong Kong time-of-day cue (05-11 ielts8, 12-17 1takepass, 18-22 workout, 23-04 neutral)
  function getHongKongNowTool() {
    try {
      const hourStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Hong_Kong',
        hour: 'numeric',
        hour12: false,
      }).format(new Date());
      const hour = Number.parseInt(hourStr, 10);
      if (Number.isNaN(hour)) return null;
      if (hour >= 5 && hour <= 11) return 'ielts8';
      if (hour >= 12 && hour <= 17) return '1takepass';
      if (hour >= 18 && hour <= 22) return 'workout';
      return null;
    } catch {
      return null;
    }
  }

  const rows = Array.from(document.querySelectorAll('.tool-row[data-tool]'));
  const panels = Array.from(document.querySelectorAll('.dossier-panel[data-dossier]'));
  const specimenSvgs = Array.from(document.querySelectorAll('.specimen-svg[data-specimen-svg]'));
  const specimenCaptions = Array.from(
    document.querySelectorAll('.specimen-caption[data-specimen-caption]'),
  );
  const specimenTabs = Array.from(document.querySelectorAll('.specimen-tab[data-specimen-tab]'));

  let activeApp = null;

  function setActiveDossier(toolId, source = 'init') {
    if (!toolId) return;
    if (toolId === activeApp && source !== 'init') return;

    let found = false;
    panels.forEach((panel) => {
      const match = panel.dataset.dossier === toolId;
      panel.hidden = !match;
      if (match) found = true;
    });
    if (!found) return;

    const previousAppId = activeApp;
    const index = TOOL_IDS.indexOf(toolId);
    const prevIndex = previousAppId ? TOOL_IDS.indexOf(previousAppId) : -1;
    const direction = prevIndex >= 0 && index !== prevIndex ? Math.sign(index - prevIndex) : 1;

    activeApp = toolId;
    root.dataset.activeApp = toolId;
    if (stageEl) stageEl.dataset.activeApp = toolId;

    rows.forEach((row) => {
      row.dataset.active = String(row.dataset.tool === toolId);
    });

    specimenSvgs.forEach((svg) => {
      svg.toggleAttribute('hidden', svg.dataset.specimenSvg !== toolId);
    });

    specimenCaptions.forEach((caption) => {
      caption.toggleAttribute('hidden', caption.dataset.specimenCaption !== toolId);
    });

    specimenTabs.forEach((btn) => {
      const match = btn.dataset.specimenTab === toolId;
      btn.setAttribute('aria-pressed', String(match));
      btn.tabIndex = match ? 0 : -1;
    });

    if (source !== 'init') {
      window.dispatchEvent(
        new CustomEvent('paul-home:app-change', {
          detail: {
            id: toolId,
            appId: toolId,
            previousAppId,
            index,
            direction,
            source,
            immediate: reducedMotionQuery.matches,
          },
        }),
      );
    }
  }

  const nowTool = getHongKongNowTool();
  if (nowTool) {
    document.querySelectorAll(`[data-now-cue="${nowTool}"]`).forEach((el) => {
      el.hidden = false;
    });
    const nowRow = document.querySelector(`.tool-row[data-tool="${nowTool}"]`);
    if (nowRow) nowRow.dataset.now = 'true';
    setActiveDossier(nowTool, 'init');
  } else {
    setActiveDossier('ielts8', 'init');
  }

  // Sync left specification dossier & specimen stage on fine-pointer hover or keyboard focus (0ms instant)
  rows.forEach((row) => {
    const toolId = row.dataset.tool;
    row.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' || finePointerQuery.matches) {
        setActiveDossier(toolId, 'hover');
      }
    });
    row.addEventListener('focusin', () => {
      setActiveDossier(toolId, 'focus');
    });
  });

  // Compact mobile/touch roving-tabindex specimen toolbar
  specimenTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      setActiveDossier(btn.dataset.specimenTab, 'selector');
    });

    btn.addEventListener('keydown', (event) => {
      let nextIdx = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % specimenTabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + specimenTabs.length) % specimenTabs.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = specimenTabs.length - 1;
      }
      if (nextIdx < 0) return;

      event.preventDefault();
      const targetBtn = specimenTabs[nextIdx];
      if (!targetBtn) return;
      setActiveDossier(targetBtn.dataset.specimenTab, 'selector');
      targetBtn.focus();
    });
  });

  let isNavigatingAway = false;
  window.addEventListener(
    'pagehide',
    () => {
      isNavigatingAway = true;
    },
    { passive: true },
  );

  document.addEventListener(
    'click',
    (event) => {
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (
        anchor &&
        !event.defaultPrevented &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        anchor.target !== '_blank' &&
        !anchor.hasAttribute('download') &&
        !anchor.getAttribute('href')?.startsWith('mailto:')
      ) {
        isNavigatingAway = true;
      }
    },
    true,
  );

  // Keyboard shortcuts 1-4 for immediate launch (0ms delay)
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT')
    ) {
      return;
    }

    if (event.key >= '1' && event.key <= '4') {
      const link = document.querySelector(`a.row-link[data-shortcut="${event.key}"]`);
      if (link instanceof HTMLAnchorElement) {
        event.preventDefault();
        const rowTool = link.closest('.tool-row[data-tool]')?.dataset.tool;
        if (rowTool) setActiveDossier(rowTool, 'shortcut');
        isNavigatingAway = true;
        link.click();
      }
    }
  });

  function canAttemptWebGL(stage) {
    if (isNavigatingAway || !stage || stage.getClientRects().length === 0) return false;
    if (navigator.onLine === false) return false;
    if (navigator.connection?.saveData === true) return false;
    if (window.matchMedia?.('(prefers-reduced-data: reduce)').matches) return false;
    if (window.matchMedia?.('(forced-colors: active)').matches) return false;
    if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) return false;
    return true;
  }

  function markFallback(reason) {
    if (stageEl) stageEl.dataset.sceneState = 'fallback';
    window.dispatchEvent(new CustomEvent('paul-home:scene-fallback', { detail: { reason } }));
  }

  // Zero-block post-paint Three.js boot (static SVG stays visible on offline/WebGL-off with 0 console.error)
  function scheduleSpecimen3DBoot() {
    if (!stageEl || !(canvasEl instanceof HTMLCanvasElement)) return;

    const boot = async () => {
      if (!canAttemptWebGL(stageEl)) return;
      if (document.visibilityState === 'hidden') {
        document.addEventListener(
          'visibilitychange',
          () => {
            if (document.visibilityState === 'visible') void boot();
          },
          { once: true },
        );
        return;
      }

      const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      const contextAttrs = {
        alpha: true,
        antialias: true,
        depth: true,
        stencil: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        powerPreference: isCoarse ? 'default' : 'low-power',
        failIfMajorPerformanceCaveat: false,
      };

      let gl = null;
      try {
        gl = canvasEl.getContext('webgl2', contextAttrs);
      } catch {
        gl = null;
      }
      if (!gl || gl.isContextLost()) {
        markFallback('no-webgl2');
        return;
      }

      try {
        const { initHomeSpecimenStage } = await import('/home/scene3d.js');
        if (isNavigatingAway || gl.isContextLost()) {
          if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
          return;
        }
        await initHomeSpecimenStage({
          stageEl,
          canvas: canvasEl,
          gl,
          contextAttrs,
          initialApp: activeApp || 'ielts8',
          initialTheme: getResolvedTheme(),
        });
      } catch {
        markFallback('import-or-init-failed');
        try {
          if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {}
      }
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(() => {
            void boot();
          }, { timeout: 1200 });
        } else {
          setTimeout(() => {
            void boot();
          }, 48);
        }
      });
    });
  }

  scheduleSpecimen3DBoot();
})();
