// v0.12.11: screen-size aware controls. Sets --ui (a scale for the on-screen buttons and HUD) and data-ui on <html>.
//   phone / tablet (touch): fixed layouts in css/mobile.css (iPhone 12 to 18, iPad), scale stays 1.
//   laptop (short side under 900, e.g. a 2015 MacBook Pro at 1280x800): 1.
//   desktop (21 inch, 1080p), large (27 inch, 1440p), tv (4K and bigger): the HUD grows with the screen, up to 3x.
// Try it: add ?ui=2 to the address to force a scale.
(function () {
  const root = document.documentElement;
  function apply() {
    const w = innerWidth, h = innerHeight, short = Math.min(w, h), touch = matchMedia('(pointer:coarse)').matches;
    let kind, ui = 1;
    if (touch) kind = short < 600 ? 'phone' : 'tablet';
    else if (short < 900) kind = 'laptop';
    else { kind = short < 1200 ? 'desktop' : short < 1700 ? 'large' : 'tv'; ui = Math.min(3, 1 + (short - 900) * 0.00075); }
    const q = parseFloat(new URLSearchParams(location.search).get('ui')); if (q > 0.5 && q <= 4) ui = q;
    root.dataset.ui = kind; root.style.setProperty('--ui', ui.toFixed(2));
  }
  apply(); addEventListener('resize', apply); addEventListener('orientationchange', apply);
})();
