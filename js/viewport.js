// v0.13.2: one place that decides how big the game canvas is, so every screen looks clean.
// Phones, iPads, laptops, TVs and mirrored screens all differ in two numbers: the page size in CSS pixels, and
// the device pixel ratio (how many real pixels sit in one CSS pixel). The canvas is drawn at CSS size x ratio
// (so an iPhone 12 Pro at 3x is crisp, not a small picture stretched up) and shown at CSS size.
// It re-measures whenever the screen changes: rotation, resizing, mirroring or casting, moving the window to
// another display (the ratio changes), full screen, or coming back from another app. A slow watchdog catches
// any change the browser forgot to announce, wakes a stalled loop, and puts the camera back on the player.
// v0.25.5.2 iPad and iPhone compatibility: iOS Safari kills a page that uses too much memory, so on iPhone and iPad (including iPadOS, which
// reports itself as a Mac with a touch screen) the game starts in a lighter mode unless the player turns "iPad and iPhone compatibility" off.
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const lite = prefs => !!(prefs && (prefs.ramSaver || (prefs.compat !== false && isIOS())));
const MAX_PIXELS = 9e6;     // about a 4K screen at 1x: past this we lower the ratio rather than melt a phone or TV

export function measure(prefs) {
  const host = document.getElementById('game'), r = host ? host.getBoundingClientRect() : { width: 0, height: 0 };
  const vv = window.visualViewport;
  const w = Math.max(160, Math.round(r.width || (vv ? vv.width : 0) || innerWidth)), h = Math.max(160, Math.round(r.height || (vv ? vv.height : 0) || innerHeight));
  let dpr = prefs && (lite(prefs) || prefs.matchScreen === false) ? 1 : Math.min(window.devicePixelRatio || 1, 3);
  dpr = Math.max(1, Math.min(dpr, Math.sqrt(MAX_PIXELS / (w * h))));
  dpr = Math.floor(dpr * 4) / 4;
  return { w, h, dpr, W: Math.round(w * dpr), H: Math.round(h * dpr) };
}

export function sync(game, prefs) {
  if (!game || !game.scale) return;
  const m = measure(prefs), s = game.scale;
  const cv = game.canvas, shown = cv ? cv.getBoundingClientRect() : null;
  const stale = shown && (Math.abs(shown.width - m.w) > 2 || Math.abs(shown.height - m.h) > 2);   // drawn at the right size but displayed at the wrong one
  if (s.width !== m.W || s.height !== m.H || Math.abs(s.zoom - 1 / m.dpr) > 1e-6 || stale) { s.resize(m.W, m.H); s.setZoom(1 / m.dpr); s.refresh(); }
  const sc = game.scene.getScene('world');
  if (sc && sc.sys.isActive() && sc.refollow) sc.refollow();
}

export function watch(game, getPrefs) {
  let timer = null, lastFrame = -1, lastTick = Date.now(), dprQuery = null;
  const go = () => { clearTimeout(timer); timer = setTimeout(() => sync(game, getPrefs()), 120); };
  const slow = () => { go(); setTimeout(go, 400); setTimeout(go, 1200); };       // iOS reports a rotation late
  addEventListener('resize', go); addEventListener('orientationchange', slow); addEventListener('pageshow', slow);
  document.addEventListener('fullscreenchange', slow); document.addEventListener('webkitfullscreenchange', slow);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') slow(); });
  addEventListener('focus', go);
  if (window.visualViewport) visualViewport.addEventListener('resize', go);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', slow);
  const watchDpr = () => {        // the ratio changes when the window moves to another display or a screen is mirrored
    if (dprQuery) dprQuery.removeEventListener && dprQuery.removeEventListener('change', onDpr);
    dprQuery = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    dprQuery.addEventListener && dprQuery.addEventListener('change', onDpr);
  };
  const onDpr = () => { slow(); watchDpr(); };
  watchDpr();
  setInterval(() => {            // watchdog
    const now = Date.now(); const slept = now - lastTick > 3000; lastTick = now;
    const m = measure(getPrefs()), s = game.scale;
    const shown = game.canvas && game.canvas.getBoundingClientRect();
    if (s.width !== m.W || s.height !== m.H || (shown && (Math.abs(shown.width - m.w) > 2 || Math.abs(shown.height - m.h) > 2))) sync(game, getPrefs());
    if (document.visibilityState === 'visible') {
      const f = game.loop && game.loop.frame;
      if (f === lastFrame && game.loop && typeof game.loop.wake === 'function') { game.loop.wake(true); }   // the loop stalled (a mirror or cast can do this): wake it
      lastFrame = f;
      const sc = game.scene.getScene('world'); if (sc && sc.sys.isActive() && sc.refollow) sc.refollow(true);
    }
    if (slept) go();
  }, 1500);
}

// ---------- v0.13.3: screen match, mirroring hints and full screen (Settings page) ----------
// Browsers cannot say "this is AirPlay". What they do tell us is when the screen changes (size, pixel ratio,
// orientation, another display). We treat any such change as "mirroring or casting likely" and re-match.
let _game = null, _getPrefs = () => ({}), _sig = null, _changedAt = 0;
const sigNow = () => `${screen.width}x${screen.height}@${window.devicePixelRatio || 1}/${innerWidth}x${innerHeight}`;
export function standalone() { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }
export function fullscreenSupported() { const e = document.documentElement; return !!(e.requestFullscreen || e.webkitRequestFullscreen); }
export function isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
export function toggleFullscreen() {
  const d = document, e = d.documentElement;
  if (isFullscreen()) return Promise.resolve((d.exitFullscreen || d.webkitExitFullscreen).call(d)).catch(() => {});
  const f = e.requestFullscreen || e.webkitRequestFullscreen;
  return f ? Promise.resolve(f.call(e)).catch(() => {}) : Promise.resolve();
}
export function refit() { if (_game) sync(_game, _getPrefs()); }
export function info(prefs) {
  const m = measure(prefs || _getPrefs()), ext = !!(screen.isExtended), recent = Date.now() - _changedAt < 60000 && _changedAt > 0;
  return { ...m, screenW: screen.width, screenH: screen.height, ratio: window.devicePixelRatio || 1, external: ext, changedRecently: recent, standalone: standalone(), fullscreen: isFullscreen(), canFullscreen: fullscreenSupported() };
}
export function startDetect(game, getPrefs) {
  _game = game; _getPrefs = getPrefs; _sig = sigNow();
  setInterval(() => { const s = sigNow(); if (s !== _sig) { _sig = s; _changedAt = Date.now(); refit(); setTimeout(refit, 400); setTimeout(refit, 1200); } }, 1000);
}
