import { background, swell } from 'asciify-engine/kit';

(function initTruthMeterSwell() {
  let bg = null;
  let hostEl = null;
  const INTERACTIVE_SELECTOR = 'button, a, input, select, summary, textarea, label';

  function forwardPointerMove(ev) {
    if (!hostEl || !bg) return;
    hostEl.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: false,
        clientX: ev.clientX,
        clientY: ev.clientY,
        pointerId: ev.pointerId,
        pointerType: ev.pointerType,
      })
    );
  }

  function forwardPointerDown(ev) {
    if (!hostEl || !bg) return;
    if (ev.target instanceof Element && ev.target.closest(INTERACTIVE_SELECTOR)) return;
    hostEl.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: false,
        button: ev.button,
        clientX: ev.clientX,
        clientY: ev.clientY,
        pointerId: ev.pointerId,
        pointerType: ev.pointerType,
      })
    );
  }

  function forwardPointerLeave() {
    if (!hostEl || !bg) return;
    hostEl.dispatchEvent(new PointerEvent('pointerleave', { bubbles: false }));
  }

  function mount() {
    hostEl = document.getElementById('page-bg');
    if (!hostEl || bg) return;

    try {
      const clearTarget = document.getElementById('landing-hero-copy') || false;

      // Swell, as picked on asciify.org/backgrounds: thermal-prism ink, dots, lantern hover, ring on click
      bg = background(hostEl, {
        preset: swell,
        clear: clearTarget,
        palette: 'thermal-prism',
        speed: 1,
        cellSize: 10,
        opacity: 0.6,
        dither: 0,
        cursor: 'ripple', // ripples where the pointer moves, then settle (no glow or tail following it)
        tap: 'ring',
        mark: 'dot',
        texture: 'letters',
        finish: 'plain',
        cpuFallback: true,
      });

      // hide the fallback image only once a canvas is really drawn
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const c = hostEl.querySelector('canvas');
        if (c && c.width > 0 && c.height > 0) hostEl.classList.add('bg-live');
      }));

      window.addEventListener('pointermove', forwardPointerMove, { passive: true });
      window.addEventListener('pointerdown', forwardPointerDown, { passive: true });
      document.addEventListener('pointerleave', forwardPointerLeave);
      window.addEventListener('blur', forwardPointerLeave);

      window.TruthMeterBg = {
        pulse(el) {
          try {
            bg?.field?.pulse?.(el ? { element: el } : undefined);
          } catch (_err) {
            // Ignore pulse errors on inert/fallback handles
          }
        },
        destroy() {
          cleanup();
        },
      };
    } catch (_err) {
      bg = null;
    }
  }

  function handleEnterDashboard() {
    if (!bg) return;
    try {
      bg.update({ clear: false });
    } catch (_err) {
      // Ignore if handle is inert
    }
  }

  function handleEnterStartup() {
    if (!bg) return;
    try {
      const clearTarget = document.getElementById('landing-hero-copy') || false;
      bg.update({ clear: clearTarget });
    } catch (_err) {
      // Ignore if handle is inert
    }
  }

  function cleanup() {
    window.removeEventListener('pointermove', forwardPointerMove);
    window.removeEventListener('pointerdown', forwardPointerDown);
    document.removeEventListener('pointerleave', forwardPointerLeave);
    window.removeEventListener('blur', forwardPointerLeave);
    if (!bg) return;
    try {
      bg.destroy();
    } catch (_err) {
      // Ignore cleanup errors
    }
    bg = null;
    if (hostEl) hostEl.classList.remove('bg-live');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }

  window.addEventListener('truthmeter:enter-dashboard', handleEnterDashboard);
  window.addEventListener('truthmeter:enter-startup', handleEnterStartup);
  window.addEventListener('pagehide', cleanup);
  window.addEventListener('beforeunload', cleanup);
})();
