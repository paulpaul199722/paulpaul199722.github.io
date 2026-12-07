// Load CSS layers in cascade order when present (tokens before HUD).
import.meta.glob('./styles/tokens.css', { eager: true });
import.meta.glob('./styles/hud.css', { eager: true });

export function initCabinEntry(): void {
  const canvas = document.getElementById('cabin-canvas');
  if (!canvas) {
    return;
  }
  canvas.setAttribute('data-cabin-boot', 'scaffold');
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCabinEntry, { once: true });
  } else {
    initCabinEntry();
  }
}
