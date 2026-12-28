// Keeps the game from getting stuck in a pinch or double-tap zoom on iPhone and iPad.
// iOS Safari ignores user-scalable=no, so the page has to refuse the gestures itself.
(() => {
  const stop = e => e.preventDefault();
  // iOS pinch (Safari-only events)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, stop, { passive: false }));
  // any multi-finger touch on the page (the game never uses two-finger gestures)
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // ctrl/cmd + wheel and trackpad pinch on iPad with a trackpad or desktop
  document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  // if a zoom still slips through, snap back to 100% by re-applying the viewport
  const vp = document.querySelector('meta[name=viewport]');
  if (vp && window.visualViewport) {
    const base = vp.content;
    let busy = false;
    visualViewport.addEventListener('resize', () => {
      if (busy || visualViewport.scale <= 1.02) return;
      busy = true;
      vp.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1';
      setTimeout(() => { vp.content = base; busy = false; }, 120);
    });
  }
})();
