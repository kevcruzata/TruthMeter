import { background, estuary } from 'asciify-engine/kit';

(function initTruthMeterEstuary() {
  let bg = null;
  let hostEl = null;
  const INTERACTIVE_SELECTOR = 'button, a, input, select, summary, textarea, label';

  // --- keep the field (and the cursor glow) quiet behind text ---
  // every element with 'data-bg-clear' gives its text lines and images as clear rects
  let clearRects = [];
  let dirty = true;
  let dirtyUntil = 0; // keep measuring for a moment after a change (css transitions)

  function markDirty() {
    dirty = true;
    dirtyUntil = performance.now() + 900;
  }

  function measureClearRects() {
    const rects = [];
    const range = document.createRange();
    document.querySelectorAll('[data-bg-clear]').forEach((root) => {
      if (!root.getClientRects().length) return; // hidden
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue.trim()) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (r.width && r.height) rects.push({ left: r.left, top: r.top, width: r.width, height: r.height });
        }
      }
      root.querySelectorAll('img').forEach((img) => {
        const r = img.getBoundingClientRect();
        if (r.width && r.height) rects.push({ left: r.left, top: r.top, width: r.width, height: r.height });
      });
    });
    return rects;
  }

  // read by the engine once per frame: only measure again when something moved
  function getClearRects() {
    if (dirty || performance.now() < dirtyUntil) {
      clearRects = measureClearRects();
      dirty = false;
    }
    return clearRects;
  }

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
      bg = background(hostEl, {
        preset: estuary,
        clear: getClearRects,
        clearPadding: 10,
        clearSoftness: 32,
        clearStrength: 0.95,
        palette: { dark: '#8f8d86', light: '#8f8d86' },
        speed: 1,
        cellSize: 10,
        opacity: 1,
        dither: 0,
        cursor: 'lantern',
        mark: 'glyph',
        texture: 'letters',
        cpuFallback: true,
      });

      window.addEventListener('pointermove', forwardPointerMove, { passive: true });
      window.addEventListener('pointerdown', forwardPointerDown, { passive: true });
      document.addEventListener('pointerleave', forwardPointerLeave);
      window.addEventListener('blur', forwardPointerLeave);

      window.addEventListener('scroll', markDirty, { passive: true, capture: true });
      window.addEventListener('resize', markDirty);
      document.fonts?.ready.then(markDirty);
      // when the page is done loading, let the field measure itself again (layout can settle late)
      window.addEventListener('load', () => {
        markDirty();
        window.dispatchEvent(new Event('resize'));
      }, { once: true });
      // layout can change without a mutation (late styles, fonts, wrapping): watch the sizes too
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(markDirty);
        ro.observe(document.documentElement);
        document.querySelectorAll('[data-bg-clear]').forEach((el) => ro.observe(el));
      }
      // ignore the 3D logo canvas, it changes its style every frame
      new MutationObserver((records) => {
        if (records.some((r) => !(r.target instanceof Element && r.target.classList.contains('title3d-canvas')))) markDirty();
      }).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden'],
      });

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

  // switching screens moves the text: measure again
  function handleEnterDashboard() {
    markDirty();
  }

  function handleEnterStartup() {
    markDirty();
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
