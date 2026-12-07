(() => {
  const THEME_STORAGE_KEY = 'paul_home_theme';
  const LIGHT_THEME_COLOR = '#E6E6E2';
  const DARK_THEME_COLOR = '#0A0B0C';
  const TOOL_IDS = ['ielts8', '1takepass', 'workout', 'pillsreminder'];

  const CHAPTER_META = {
    ielts8: { indexText: '01 / 04', label: '晨間詞彙' },
    '1takepass': { indexText: '02 / 04', label: '香港筆試' },
    workout: { indexText: '03 / 04', label: '晚間訓練' },
    pillsreminder: { indexText: '04 / 04', label: '四日食藥' },
  };

  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const stageEl = document.getElementById('scene-stage');
  const canvasEl = document.getElementById('scene-canvas');
  const clockEl = document.getElementById('hk-clock');
  const ledgerIndexEl = document.getElementById('ledger-index');
  const ledgerLabelEl = document.getElementById('ledger-label');
  const nowPillEl = document.getElementById('now-pill');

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

  // Initialize theme synchronously without entrance animation
  const initialTheme = getResolvedTheme();
  root.dataset.theme = initialTheme;
  syncToggleState(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = getResolvedTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, { persist: true, animateIcon: true, source: 'toggle' });
    });
  }

  darkQuery.addEventListener('change', (event) => {
    if (getSavedTheme() !== null) return;
    applyTheme(event.matches ? 'dark' : 'light', {
      persist: false,
      animateIcon: false,
      source: 'system',
    });
  });

  // Live Hong Kong Time (HH:MM HKT)
  function updateHongKongClock() {
    if (!clockEl) return;
    try {
      const timeStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Hong_Kong',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      clockEl.textContent = `${timeStr} HKT`;
    } catch {
      clockEl.textContent = 'HKT';
    }
  }

  // HK Time-of-day active chapter (06-11 ielts8, 11-18 1takepass, 18-22 workout, 22-06 pillsreminder)
  function getHongKongNowTool() {
    try {
      const hourStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Hong_Kong',
        hour: 'numeric',
        hour12: false,
      }).format(new Date());
      const hour = Number.parseInt(hourStr, 10);
      if (Number.isNaN(hour)) return 'ielts8';
      if (hour >= 6 && hour < 11) return 'ielts8';
      if (hour >= 11 && hour < 18) return '1takepass';
      if (hour >= 18 && hour < 22) return 'workout';
      return 'pillsreminder';
    } catch {
      return 'ielts8';
    }
  }

  updateHongKongClock();
  const clockInterval = setInterval(updateHongKongClock, 30000);

  const chapterItems = Array.from(document.querySelectorAll('.chapter-item[data-tool]'));
  const chapterTabs = Array.from(document.querySelectorAll('.chapter-tab[data-chapter-tab]'));
  const nowTool = getHongKongNowTool();

  let activeApp = null;

  function setActiveChapter(toolId, source = 'init') {
    if (!toolId || !CHAPTER_META[toolId]) return;
    if (toolId === activeApp && source !== 'init') return;

    const previousAppId = activeApp;
    const index = TOOL_IDS.indexOf(toolId);
    const prevIndex = previousAppId ? TOOL_IDS.indexOf(previousAppId) : -1;
    const direction = prevIndex >= 0 && index !== prevIndex ? Math.sign(index - prevIndex) : 1;

    activeApp = toolId;
    root.dataset.activeApp = toolId;
    if (stageEl) stageEl.dataset.activeApp = toolId;

    chapterItems.forEach((item) => {
      const match = item.dataset.tool === toolId;
      item.dataset.active = String(match);
    });

    chapterTabs.forEach((btn) => {
      const match = btn.dataset.chapterTab === toolId;
      btn.setAttribute('aria-pressed', String(match));
      btn.tabIndex = match ? 0 : -1;
    });

    const meta = CHAPTER_META[toolId];
    if (ledgerIndexEl) ledgerIndexEl.textContent = meta.indexText;
    if (ledgerLabelEl) ledgerLabelEl.textContent = meta.label;
    if (nowPillEl) nowPillEl.toggleAttribute('hidden', toolId !== nowTool);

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

  setActiveChapter(nowTool, 'init');

  // Fine-pointer hover & keyboard focus chapter sync
  chapterItems.forEach((item) => {
    const toolId = item.dataset.tool;
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' || finePointerQuery.matches) {
        setActiveChapter(toolId, 'hover');
      }
    });
    item.addEventListener('focusin', () => {
      setActiveChapter(toolId, 'focus');
    });
  });

  // Compact mobile/touch roving-tabindex chapter preview toolbar
  chapterTabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      setActiveChapter(btn.dataset.chapterTab, 'selector');
    });

    btn.addEventListener('keydown', (event) => {
      let nextIdx = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % chapterTabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + chapterTabs.length) % chapterTabs.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = chapterTabs.length - 1;
      }
      if (nextIdx < 0) return;

      event.preventDefault();
      const targetBtn = chapterTabs[nextIdx];
      if (!targetBtn) return;
      setActiveChapter(targetBtn.dataset.chapterTab, 'selector');
      targetBtn.focus();
    });
  });

  let isNavigatingAway = false;
  window.addEventListener(
    'pagehide',
    () => {
      isNavigatingAway = true;
      clearInterval(clockInterval);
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

  // Silent 1-4 keyboard direct launch shortcuts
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
      const link = document.querySelector(`a.chapter-link[data-shortcut="${event.key}"]`);
      if (link instanceof HTMLAnchorElement) {
        event.preventDefault();
        const itemTool = link.closest('.chapter-item[data-tool]')?.dataset.tool;
        if (itemTool) setActiveChapter(itemTool, 'shortcut');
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

  // Zero-block post-paint Three.js gallery scene boot
  function scheduleGallery3DBoot() {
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
        const { initHomeGalleryScene } = await import('/home/scene3d.js');
        if (isNavigatingAway || gl.isContextLost()) {
          if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
          return;
        }
        await initHomeGalleryScene({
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

  scheduleGallery3DBoot();
})();
