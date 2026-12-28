// v0.46.36.8: the loading screen. It opens at once (before any file is read) and shows five stages, a real progress bar while reading,
// an animated bar while the work has no percentage, and, if something goes wrong, what happened with Retry and Return buttons.
export const STAGES = ['Reading save', 'Validating', 'Restoring progress', 'Building world', 'Ready'];
let timer = 0, el = null, state = { stage: -1 }, hideTimer = 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function build() {
  if (el) return el;
  el = document.createElement('div'); el.id = 'loadScreen'; el.className = 'loadScreen'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'loadTitle'); el.setAttribute('aria-describedby', 'loadDetail'); el.hidden = true;
  el.innerHTML = `<div class="loadCard"><h2 id="loadTitle">Loading your save</h2>
    <ol class="loadStages" aria-label="Loading stages">${STAGES.map((s, i) => `<li data-stage="${i}"><i aria-hidden="true"></i><span>${s}</span></li>`).join('')}</ol>
    <div class="loadBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Loading progress"><b></b></div>
    <p id="loadDetail" class="loadDetail" aria-live="polite"></p>
    <p class="loadClock" aria-hidden="true"><span id="loadStageName"></span> <span id="loadElapsed"></span></p>
    <div class="loadError" hidden><p class="loadErrMsg"></p><p class="loadErrHint"></p></div>
    <div class="loadBtns"><button class="primary" data-load="retry" hidden>Retry</button><button class="ghost" data-load="back" hidden>Return to game</button><button class="ghost" data-load="cancel" hidden>Cancel</button></div></div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => { const b = e.target.closest('[data-load]'); if (!b) return; const h = state.handlers?.[b.dataset.load]; if (h) h(); });
  return el;
}
const $ = sel => el.querySelector(sel);
function tick() {   // elapsed time: the whole load, and how long the current stage has been going
  if (!el || el.hidden) return; const f = ms => (ms / 1000).toFixed(1) + ' s', now = performance.now();
  $('#loadElapsed').textContent = `${f(now - state.t0)} elapsed` + (state.stage >= 0 && state.stage < STAGES.length - 1 ? ` (${f(now - state.stageAt)} in this stage)` : '');
  $('#loadStageName').textContent = state.failed ? 'Stopped.' : state.stage >= 0 ? STAGES[state.stage] + '.' : '';
}
function paint() {
  el.querySelectorAll('.loadStages li').forEach((li, i) => { li.className = i < state.stage ? 'done' : i === state.stage ? (state.failed ? 'failed' : 'active') : ''; if (i === state.stage) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
}
// opts: { title, retry(), back(), backLabel, cancel() }  (retry and back show only when something fails; cancel shows while reading and validating)
export function open(opts = {}) {
  build(); clearTimeout(hideTimer); state = { stage: -1, handlers: { retry: opts.retry, back: opts.back, cancel: opts.cancel }, opts, opened: performance.now() };
  $('#loadTitle').textContent = opts.title || 'Loading your save'; $('.loadError').hidden = true; el.classList.remove('failed', 'closing');
  el.querySelectorAll('[data-load]').forEach(b => b.hidden = true); $('[data-load="back"]').textContent = opts.backLabel || 'Return to game';
  el.hidden = false; document.body.classList.add('loading-save'); state.t0 = performance.now(); state.stageAt = state.t0; tick(); clearInterval(timer); timer = setInterval(tick, 200); setBar(null); $('#loadDetail').textContent = 'Starting…'; paint();
  const card = $('.loadCard'); card.tabIndex = -1; card.focus({ preventScroll: true });

  return api;
}
function setBar(frac) {
  const bar = $('.loadBar'); if (frac == null) { bar.classList.add('indeterminate'); bar.removeAttribute('aria-valuenow'); bar.firstElementChild.style.width = ''; }
  else { bar.classList.remove('indeterminate'); const p = Math.max(0, Math.min(1, frac)); bar.firstElementChild.style.width = (p * 100).toFixed(1) + '%'; bar.setAttribute('aria-valuenow', Math.round(p * 100)); }
}
export function stage(i, detail) {
  if (!el || el.hidden) return; if (state.stage !== i) state.stageAt = performance.now(); state.stage = i; paint(); tick(); if (detail !== undefined) $('#loadDetail').textContent = detail;
  const c = $('[data-load="cancel"]'); c.hidden = !(state.handlers?.cancel && i <= 1);   // a cancel is only possible before the game is touched
}
export function progress(frac, detail) { if (!el || el.hidden) return; setBar(frac); if (detail !== undefined && detail !== '') $('#loadDetail').textContent = detail; }
export function fail(message, hint, handlers) {
  if (!el) return; if (handlers) state.handlers = { ...state.handlers, ...handlers };
  state.failed = true; paint(); tick(); clearInterval(timer); el.classList.add('failed'); setBar(0); $('.loadBar').classList.remove('indeterminate');
  $('.loadError').hidden = false; $('.loadErrMsg').textContent = message; $('.loadErrHint').textContent = hint || ''; $('#loadDetail').textContent = '';
  $('#loadTitle').textContent = 'The save could not be loaded';
  $('[data-load="retry"]').hidden = !state.handlers?.retry; $('[data-load="back"]').hidden = !state.handlers?.back; $('[data-load="cancel"]').hidden = true;
  const b = el.querySelector('[data-load]:not([hidden])'); if (b) b.focus({ preventScroll: true });
}
export function done() {
  if (!el || el.hidden) return; stage(STAGES.length - 1, 'Ready'); progress(1);
  el.classList.add('closing'); hideTimer = setTimeout(() => close(), 280);
}
export function nudge() { if (!el || el.hidden) return; $('.loadCard').classList.remove('nudge'); void $('.loadCard').offsetWidth; $('.loadCard').classList.add('nudge'); $('#loadDetail').textContent = 'A load is already underway. Please wait for it to finish.'; }
export function close() { if (!el) return; clearTimeout(hideTimer); clearInterval(timer); el.hidden = true; el.classList.remove('closing', 'failed'); document.body.classList.remove('loading-save'); state = { stage: -1 }; }
export const isOpen = () => !!el && !el.hidden;
export const api = { stage, progress, fail, done, close };
