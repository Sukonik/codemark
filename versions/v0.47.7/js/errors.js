// v0.46.36.12: errors are recorded, counted and shown, never swallowed. The game loop (Phaser) stops asking for new frames if update() throws,
// so a single bad frame used to freeze the whole game with no message. Now every part of a frame runs inside guard(): the error is kept in
// CODEMARK_ERRORS (count, first and last time, stack), the rest of the frame still runs, and the player is told once per kind of error, again
// when it keeps happening, and the console shows it every 100th time. A part that fails many frames in a row is skipped for a short while
// (so it cannot eat the frame rate) and then tried again.
const book = new Map(); let toaster = null, total = 0;
export const onNotice = fn => { toaster = fn; };
export function report(where, err, extra) {
  total++; const msg = String(err?.message || err), key = where + '|' + msg.slice(0, 80), now = Date.now(); let e = book.get(key);
  if (!e) { e = { where, message: msg, stack: String(err?.stack || '').split('\n').slice(0, 6).join('\n'), count: 0, first: now, last: now, noticed: 0, extra: extra || null }; book.set(key, e); if (book.size > 80) book.delete(book.keys().next().value); console.error(`[CODEMARK] ${where}: ${msg}\n${e.stack}`); }
  e.count++; e.last = now;
  if (e.count % 100 === 0) console.error(`[CODEMARK] ${where} has failed ${e.count} times: ${msg}`);
  const gap = e.noticed === 0 ? 0 : e.noticed === 1 ? 30000 : 120000;   // first time at once, then after 30 s if it continues, then every 2 minutes
  if (toaster && now - (e.lastNotice || 0) >= gap && (e.noticed === 0 || e.count > e.countAtNotice + 20)) { e.lastNotice = now; e.noticed++; e.countAtNotice = e.count; try { toaster(e); } catch { /* the notice must never throw */ } }
  return e;
}
const strikes = new Map();   // part -> { n: consecutive failing frames, until: skip until }
export function guard(scene, where, fn) {
  const s = strikes.get(where); const t = scene.time?.now ?? performance.now();
  if (s && t < s.until) return;
  try { fn(); if (s) s.n = 0; }
  catch (err) { report(where, err); const x = s || { n: 0, until: 0 }; x.n++; if (x.n >= 30) { x.until = t + 5000; x.n = 0; } strikes.set(where, x); }
}
export const list = () => [...book.values()].sort((a, b) => b.count - a.count).map(e => ({ ...e }));
export const summary = () => ({ kinds: book.size, total, top: list().slice(0, 5).map(e => `${e.where} x${e.count}: ${e.message}`) });
export const clear = () => { book.clear(); strikes.clear(); total = 0; };
if (typeof addEventListener === 'function') { addEventListener('error', e => report('window', e.error || e.message)); addEventListener('unhandledrejection', e => report('promise', e.reason)); }
globalThis.CODEMARK_ERRORS = { list, summary, clear, report };
