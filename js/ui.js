// DOM interface: title, crest creator, HUD, dialog, and sheet panels.
// The Phaser scene only draws the world; anything with text lives here.
import * as G from './state.js';
import { crestSVG, ICONS } from './crest.js';
import * as C from './controls.js';
import { runCommand } from './terminal.js';
import { VERSION, VERSION_NAME, ARCHIVE, VERSIONS_URL } from './version.js';
import { weaponIconURL } from './textures.js';
import { initPress, wireTabs, dialogOpen, dialogClose } from './royal.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (k, cls = '') => `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true">${ICONS[k] || ''}</svg>`;
const fill = t => String(t).replace(/\{house\}/g, G.S?.house || '').replace(/\{charge\}/g, (chargeName() || '').toLowerCase());
const chargeName = () => G.D?.crest.charges.find(c => c.id === G.S?.crest.charge)?.name;

export const UI = {
  joy: { x: 0, y: 0 },
  onAction: null,
  cast: null,   // set by the world: cast(id) -> lines
  handlers: {},
  busy() { return !$('dialog').hidden || !$('sheet').hidden || !$('wheel').hidden; },
};

// ---------- title ----------
export function showTitle(save, h) {
  UI.handlers = { ...UI.handlers, ...h };
  $('title').hidden = false; $('creator').hidden = true; $('hud').hidden = true;
  const demo = { shape: 'heater', division: 'per-bend', c1: '#b3262d', c2: '#1d1d22', charge: 'star', marks: [] };
  $('titleCrest').innerHTML = crestSVG(save ? save.crest : demo, { size: 128 });
  $('titleButtons').innerHTML =
    (save ? `<button class="primary" id="tContinue">Continue House ${esc(save.house)}<small class="stamp">${esc(G.saveStamp(save))}</small></button>` : '') +
    `<button class="${save ? 'ghost' : 'primary'}" id="tNew">Found a new house</button>` +
    `<button class="ghost" id="tImport">Load a save file</button>` +
    `<p class="note">Single-player slice. Your save stays in this browser, and you can export it as a packet file any time.</p>` +
    `<p class="note version-note">${ARCHIVE ? 'Archived ' : ''}${esc(VERSION)} · ${esc(VERSION_NAME)} · <a href="${VERSIONS_URL}">All versions</a></p>`;
  if (save) $('tContinue').onclick = () => h.onContinue(save);
  $('tNew').onclick = () => { if (!save || confirmInline($('tNew'), 'Start over? Tap again.')) showCreator(h.onNew); };
  $('tImport').onclick = () => $('importFile').click();
  $('importFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { h.onContinue(await G.parseImport(await f.text())); } catch (err) { $('tImport').textContent = err.message; }
  };
}
// A save arrived by link or code: offer it first on the title screen.
export function offerShared(state, h, hasLocal) {
  const b = document.createElement('button');
  b.className = 'primary'; b.id = 'tShared';
  b.textContent = `Load House ${state.house}, ${G.saveStamp(state)}, from the link`;
  b.onclick = () => {
    if (hasLocal && !confirmInline(b, 'This replaces the save on this device. Tap again.')) return;
    history.replaceState(null, '', location.pathname + location.search);
    h.onLoad(state);
  };
  $('titleButtons').prepend(b);
}
function confirmInline(btn, msg) {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = 1; btn.textContent = msg; return false;
}

// ---------- crest creator ----------
export function showCreator(onDone) {
  const C = G.D.crest;
  $('title').hidden = true; $('creator').hidden = false;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const crest = { shape: 'heater', division: 'per-pale', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
  const chips = (el, arr, key) => {
    $(el).innerHTML = arr.map(v => `<button type="button" data-v="${v}" aria-pressed="${crest[key] === v}">${v.replace('-', ' ')}</button>`).join('');
    $(el).onclick = e => { const b = e.target.closest('button'); if (b) { crest[key] = b.dataset.v; render(); } };
  };
  const swatch = (el, key) => {
    $(el).innerHTML = C.tinctures.map(t => `<button type="button" data-v="${t.hex}" title="${t.name}" aria-label="${t.name}" style="background:${t.hex}" aria-pressed="${crest[key] === t.hex}"></button>`).join('');
    $(el).onclick = e => { const b = e.target.closest('button'); if (b) { crest[key] = b.dataset.v; render(); } };
  };
  function render() {
    chips('optShape', C.shapes, 'shape'); chips('optDivision', C.divisions, 'division');
    swatch('optC1', 'c1'); swatch('optC2', 'c2');
    $('optCharge').innerHTML = C.charges.map(c => `<button type="button" data-v="${c.id}" title="${c.name}" aria-label="${c.name}" aria-pressed="${crest.charge === c.id}">${icon(c.id)}</button>`).join('');
    $('optCharge').onclick = e => { const b = e.target.closest('button'); if (b) { crest.charge = b.dataset.v; render(); } };
    $('crestPreview').innerHTML = crestSVG(crest, { size: 240, title: 'Your crest' });
    const t = h => C.tinctures.find(x => x.hex === h)?.name || '';
    const ch = C.charges.find(c => c.id === crest.charge).name;
    $('crestBlazon').textContent = crest.division === 'plain'
      ? `${t(crest.c1)}, a ${ch.toLowerCase()}.`
      : `${t(crest.c1)} and ${t(crest.c2).toLowerCase()}, ${crest.division.replace('-', ' ')}, a ${ch.toLowerCase()}.`;
  }
  $('btnRandom').onclick = () => {
    crest.shape = pick(C.shapes); crest.division = pick(C.divisions); crest.charge = pick(C.charges).id;
    crest.c1 = pick(C.tinctures).hex; do { crest.c2 = pick(C.tinctures).hex; } while (crest.c2 === crest.c1);
    render();
  };
  $('creatorForm').onsubmit = e => {
    e.preventDefault();
    const house = $('fHouse').value.trim() || 'Nameless', hero = $('fHero').value.trim() || 'Wanderer';
    $('creator').hidden = true;
    onDone(house, hero, { ...crest }, $('fOrigin').value);
  };
  render();
}

// ---------- HUD ----------
let lumenTimer = 0;
export function startHud() {
  $('title').hidden = true; $('creator').hidden = true; $('hud').hidden = false;
  const touch = document.body.classList.contains('mobile') || matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  document.body.classList.toggle('touch', touch);
  if (!$('keyhint')) {
    const k = document.createElement('div'); k.id = 'keyhint'; k.className = 'keyhint';
    $('hud').appendChild(k);
  }
  refreshHint();
  initPress(); $('toasts').setAttribute('role', 'status');
  $('btnMenu').onclick = () => openMenu('skills');
  $('hudCrest').onclick = () => openMenu('crest');
  document.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => openMenu(b.dataset.tab); });
  $('btnAction').onclick = () => UI.onAction && UI.onAction();
  $('btnCast').onclick = () => UI.onCast && UI.onCast();
  $('btnWeapon').onclick = () => openWheel();
  $('sheetClose').onclick = closeSheet;
  $('sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
  $('dialog').onclick = () => advanceDialog();
  setupJoystick();
  refreshHud();
}
export function refreshHud() {
  const S = G.S; if (!S) return;
  $('hudCrest').innerHTML = crestSVG(S.crest, { size: 44 });
  $('hudHouse').textContent = 'House ' + S.house;
  $('hpBar').style.width = (100 * S.hp / S.maxHp) + '%';
  $('hpText').textContent = `${Math.ceil(S.hp)} / ${S.maxHp}`;
  $('hudGold').textContent = S.gold + ' gold';
  refreshWeaponIcon();
  refreshClock();
  refreshMana();
  refreshQuest();
}
export function refreshMana() {
  const b = $('btnCast'), S = G.S; if (!b || !S) return;
  b.hidden = !S.magic.known.length;
  $('manaTxt').textContent = Math.floor(S.mana);
}
export function refreshClock() { $('hudClock').innerHTML = `<span class="d">Day ${G.S.time.day}</span>${G.clock()}`; }
export function refreshQuest() {
  const el = $('questTrack');
  const active = G.D.quests.quests.find(q => G.S.quests[q.id] && !G.S.quests[q.id].done);
  if (!active) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<b>${esc(active.title)}</b>${esc(active.steps[G.S.quests[active.id].step].text)}`;
}
export function setAction(label) {
  const b = $('btnAction');
  b.disabled = !label; (b.querySelector('.lbl') || b).textContent = label || 'Act';
}
export function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg;
  $('toasts').appendChild(t);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
  setTimeout(() => t.remove(), kind.includes('big') ? 4200 : 2400);
}
export function lumen(msg, ms = 5200) {
  const el = $('lumen'); el.querySelector('p').textContent = msg; el.hidden = false;
  clearTimeout(lumenTimer); lumenTimer = setTimeout(() => { el.hidden = true; }, ms);
}

function setupJoystick() {
  const joy = $('joy'), knob = joy.querySelector('.knob'), zone = $('touchzone');
  let id = null;
  const move = e => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const max = r.width / 2 - 10, d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    UI.joy.x = dx / max; UI.joy.y = dy / max;
  };
  const end = e => {
    if (e && e.pointerId !== id) return;
    id = null; knob.style.transform = ''; UI.joy.x = UI.joy.y = 0;
    joy.classList.remove('live'); joy.style.left = joy.style.top = joy.style.bottom = '';
  };
  const down = (e, floating) => {
    if (id !== null) return;
    id = e.pointerId; e.currentTarget.setPointerCapture(id); joy.classList.add('live');
    if (floating) { // centre the stick where the thumb landed
      const w = joy.offsetWidth, clamp = (v, max) => Math.max(w / 2 + 6, Math.min(max - w / 2 - 6, v)) - w / 2;
      joy.style.left = clamp(e.clientX, innerWidth) + 'px';
      joy.style.top = clamp(e.clientY, innerHeight) + 'px';
      joy.style.bottom = 'auto';
    }
    move(e);
  };
  for (const [el, floating] of [[joy, false], [zone, true]]) {
    if (!el) continue;
    el.onpointerdown = e => down(e, floating);
    el.onpointermove = e => { if (e.pointerId === id) move(e); };
    el.onpointerup = el.onpointercancel = end;
  }
}

// ---------- dialog ----------
let dlg = null;
export function dialog(lines, onDone) {
  dlg = { lines: lines.map(([n, t]) => [fill(n), fill(t)]), i: 0, onDone };
  $('dialog').hidden = false; showLine();
}
function showLine() {
  const [n, t] = dlg.lines[dlg.i];
  $('dlgName').textContent = n; $('dlgName').hidden = !n;
  $('dlgText').textContent = t;
}
export function advanceDialog() {
  if (!dlg) return;
  dlg.i++;
  if (dlg.i >= dlg.lines.length) { const d = dlg; dlg = null; $('dialog').hidden = true; d.onDone && d.onDone(); }
  else showLine();
}

// ---------- sheets ----------
let sheet = null;
function openSheet(title, tabs, active) {
  const wasOpen = !!sheet;
  sheet = { title, tabs, active: active || tabs[0].id };
  $('sheet').hidden = false; renderSheet();
  if (!wasOpen) dialogOpen($('sheet'), document.querySelector('.sheet-card'), $('sheetTitle'), $('tab-' + sheet.active) || $('sheetClose'));
}
export function closeSheet() { closeWheel(); const was = !!sheet; sheet = null; $('sheet').hidden = true; if (was) dialogClose(); }
export function renderSheet() {
  if (!sheet) return;
  const body = $('sheetBody'), keep = sheet.shown === sheet.active ? body.scrollTop : 0;   // same tab: keep your place
  const tabFocus = $('sheetTabs').contains(document.activeElement);
  // if a button in the body had focus, find it again after the re-render so keyboard users keep their place
  const ae = document.activeElement, bodyKey = ae && body.contains(ae) && ae !== body ? [...ae.attributes].find(a => a.name.startsWith('data-')) : null;
  $('sheetTitle').textContent = sheet.title;
  $('sheetTabs').innerHTML = sheet.tabs.length > 1
    ? sheet.tabs.map(t => `<button role="tab" data-t="${t.id}" aria-selected="${t.id === sheet.active}">${t.label}</button>`).join('') : '';
  const activate = (id, focus) => { sheet.active = id; renderSheet(); if (focus) $('tab-' + id)?.focus(); };
  $('sheetTabs').onclick = e => { const b = e.target.closest('button'); if (b) activate(b.dataset.t); };
  wireTabs($('sheetTabs'), body, sheet.active, activate);
  const tab = sheet.tabs.find(t => t.id === sheet.active);
  body.onchange = null;
  body.innerHTML = tab.render();
  tab.bind && tab.bind(body);
  body.scrollTop = keep; sheet.shown = sheet.active;
  if (tabFocus) $('tab-' + sheet.active)?.focus({ preventScroll: true });
  else if (bodyKey) (body.querySelector(`[${bodyKey.name}="${CSS.escape(bodyKey.value)}"]`) || body).focus({ preventScroll: true });
}
G.on(type => { if (sheet && !['terminal', 'controls'].includes(sheet.active) && ['gold', 'inv', 'xp', 'brewed', 'deed', 'crest-award', 'contract', 'manager', 'land', 'guild'].includes(type)) renderSheet(); if (G.S) refreshHud(); });

// ---------- menu ----------

// ---------- JumpDrive menus: Profile, Terminal, Phone, Companions ----------
function renderProfile() {
  const S = G.S, p = S.profile, path = p.path ? G.pathInfo(p.path) : null;
  const days = S.time.day, mins = Math.floor(S.stats.played / 60);
  return `<div class="crest-page">${crestSVG(S.crest, { size: 120 })}<div><h3>${esc(S.hero)}</h3><p>House ${esc(S.house)}</p></div></div>
    <h3 class="section">Earth origin</h3>
    <p>Where you lived before. Optional, can be made up, and gives no bonus.</p>
    <div class="btns"><input id="pCity" class="textin" maxlength="40" value="${esc(p.originCity)}" placeholder="Somewhere on Earth" autocomplete="off"><button class="ghost" id="pCitySave">Save</button></div>
    <h3 class="section">Your path</h3>
    <ul class="list"><li class="row"><span class="grow"><b>${path ? esc(path.name) : 'Undecided'}</b><small>${path ? esc(path.blurb) : 'The question comes after you have played a little. Nothing is locked either way.'}</small></span></li></ul>
    <h3 class="section">Statistics</h3>
    <ul class="list"><li class="row"><span class="grow"><b>Day ${days}</b><small>${mins} minutes played · ${S.gold} gold · ${S.deeds.length} deeds</small></span></li></ul>`;
}
function bindProfile(body) {
  body.onclick = e => {
    if (!e.target.closest('#pCitySave')) return;
    G.setOriginCity($('pCity').value); toast('Profile updated', 'good'); renderSheet();
  };
}

let termLines = null, termHist = [], termPos = 0;
const termBanner = () => ['CODEMARK TERMINAL v0.1', 'USB-C JumpDrive detected.', 'Mana interface: ONLINE', 'Internet connection: UNAVAILABLE', 'Type help.'].map(t => ({ t }));
const termPrompt = () => (String(G.S.house).toLowerCase().replace(/[^a-z0-9]/g, '') || 'hero') + '@codemark ~ %';
const termChips = () => ['help', 'status', 'spells', ...G.S.magic.entries.map(id => (G.S.magic.known.includes(id) ? 'cast ' : 'learn ') + id)]
  .map(c => `<button type="button" data-cmd="${esc(c)}">${esc(c)}</button>`).join('');
const termHtml = () => termLines.map(l => l.c ? `<div class="cmd"><span class="ps1">${esc(termPrompt())}</span> ${esc(l.t)}</div>` : `<div>${esc(l.t) || '&nbsp;'}</div>`).join('');
function renderTerminal() {
  if (!termLines) termLines = termBanner();
  return `<div class="term"><div class="term-win">
    <div class="term-bar"><i class="d r"></i><i class="d y"></i><i class="d g"></i><span>${esc(String(G.S.house).toLowerCase().replace(/[^a-z0-9]/g, '') || 'hero')} - codemark - 80x24</span></div>
    <div class="term-screen" id="termScreen"><div id="termOut" aria-live="polite">${termHtml()}</div>
      <form id="termForm" class="termline" autocomplete="off"><span class="ps1">${esc(termPrompt())}</span><input id="termIn" maxlength="60" enterkeyhint="go" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Terminal command"></form></div></div>
    <div class="chips" id="termChips">${termChips()}</div></div>`;
}
// The terminal updates in place (no sheet re-render), so typing and running stay instant.
function bindTerminal() {
  const screen = $('termScreen'), out = $('termOut'), inp = $('termIn'), chips = $('termChips');
  const down = () => { screen.scrollTop = screen.scrollHeight; };
  const focus = () => { if (!matchMedia('(pointer: coarse)').matches) inp.focus({ preventScroll: true }); };
  const run = text => {
    termHist.push(text); termHist = termHist.slice(-40); termPos = termHist.length;
    termLines.push({ t: text, c: 1 });
    const r = runCommand(text, { cast: id => UI.cast ? UI.cast(id) : ['Casting needs the world open.'] });
    if (r.clear) termLines = []; else termLines.push(...r.lines.map(t => ({ t })));
    if (termLines.length > 120) termLines = termLines.slice(-120);
    out.innerHTML = termHtml(); chips.innerHTML = termChips(); inp.value = ''; down(); focus();
  };
  $('termForm').onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) run(t); };
  inp.onkeydown = e => {
    if (e.key === 'ArrowUp' && termHist.length) { e.preventDefault(); termPos = Math.max(0, termPos - 1); inp.value = termHist[termPos]; }
    if (e.key === 'ArrowDown') { e.preventDefault(); termPos = Math.min(termHist.length, termPos + 1); inp.value = termHist[termPos] || ''; }
    e.stopPropagation();
  };
  screen.onclick = e => { if (!window.getSelection().toString()) inp.focus({ preventScroll: true }); };
  chips.onclick = e => { const b = e.target.closest('[data-cmd]'); if (!b) return; const c = b.dataset.cmd; if (/^(learn|cast) /.test(c) || true) run(c); };
  down(); focus();
}

function renderPhone() {
  const S = G.S;
  return `<p>Your phone woke up with the JumpDrive. There is still no signal.</p><ul class="list">
    <li class="row"><span class="grow"><b>Camera</b><small>Planned. Photos of the world.</small></span><span class="tag-planned">Planned</span></li>
    <li class="row"><span class="grow"><b>Journal</b><small>${S.log.length} entries in your play log</small></span><button data-go="log">Open</button></li>
    <li class="row"><span class="grow"><b>Save sharing</b><small>Send your save to another device by link, code or file</small></span><button data-go="save">Open</button></li>
    <li class="row"><span class="grow"><b>Messages</b><small>No signal. Nobody to message yet.</small></span></li></ul>`;
}
function bindPhone(body) {
  body.onclick = e => { const b = e.target.closest('[data-go]'); if (b) { sheet.active = b.dataset.go; renderSheet(); } };
}

function renderCompanions() {
  const S = G.S, F = G.D.familiar, form = F.forms?.[S.familiar.form];
  const mems = (F.memories || []).filter(m => S.flags[m.flag]);
  return `<ul class="list"><li class="row"><span class="orb"></span><span class="grow"><b>${esc(S.familiar.name)}</b><small>${S.flags.lumenOrigin ? 'LUMEN-FAMILIAR v1.0, made by Jonathan "Jon" Saphir' : 'A small light that follows you'}${form?.name ? ' · ' + esc(form.name) : ''}</small></span></li></ul>
    <h3 class="section">Memories</h3>
    ${mems.length ? `<ul class="list">${mems.map(m => `<li class="row"><span class="grow"><b>${esc(m.title)}</b><small>${esc(m.text)}</small></span></li>`).join('')}</ul>` : '<p class="empty">Lumen does not remember much yet.</p>'}
    <h3 class="section">Followers</h3><p>More companions are planned (AddOn 02).</p>`;
}

// One-time Light/Dark question. Closing the sheet asks again later.
export function openPathChoice() {
  const A = G.D.alignment; G.deferPath();
  openSheet(A.prompt.title, [{
    id: 'c', label: 'Choice',
    render: () => `<p>${esc(A.prompt.text)}</p><ul class="list">${A.paths.map(p => `<li class="row"><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.blurb)}</small></span><button data-path="${p.id}">Choose</button></li>`).join('')}</ul><p>${esc(A.prompt.footnote)}</p>`,
    bind: body => body.onclick = e => { const b = e.target.closest('[data-path]'); if (b && G.choosePath(b.dataset.path)) { closeSheet(); toast(`You walk the ${G.pathInfo(b.dataset.path).name} path`, 'gold big'); } },
  }]);
}

export function refreshHint() { const k = $('keyhint'); if (k && G.S) k.textContent = C.hintText(); }

// Eat the first food in the bag (shared by the Bag button and the hotkey).
export function eatItem(id) {
  const it = G.item(id), S = G.S;
  if (!it?.use || !(S.inv[it.id] > 0)) return false;
  if (it.use.heal && S.hp >= S.maxHp) { toast('You are already at full health.'); return false; }
  G.take(it.id, 1);
  if (it.use.heal) S.hp = Math.min(S.maxHp, S.hp + it.use.heal);
  toast(`${it.name}: +${it.use.heal} health`, 'good'); refreshHud(); if (!$('sheet').hidden) renderSheet();
  return true;
}
// Open a menu tab from a hotkey. JumpDrive tabs say so when locked.
export function openTab(id) {
  if (['profile', 'terminal', 'phone', 'companions'].includes(id) && !G.hasJumpDrive()) { toast('That needs a JumpDrive. Finish the traveler\'s quest first.'); return; }
  openMenu(id);
}
export function hotkey(r) {
  if (r.id === 'followers') return openTab('companions');
  if (r.id === 'build') return openConstruction();
  if (r.id === 'wheel') return openWheel();
  if (r.id === 'enhance') return openEnhance();
  if (r.id === 'buffs') return openBuffs();
  if (r.id === 'slotK' || r.id === 'slotL') {
    if (r.target === 'none') return;
    if (r.target === 'eat') { const f = Object.keys(G.S.inv).find(k => G.S.inv[k] > 0 && G.item(k)?.use?.heal); return f ? eatItem(f) : toast('You have nothing to eat.'); }
    return openTab(r.target);
  }
}

export function openMenu(active) {
  openSheet('House ' + G.S.house, [
    { id: 'skills', label: 'Skills', render: renderSkills },
    { id: 'bag', label: 'Bag', render: renderBag, bind: bindBag },
    { id: 'weapons', label: 'Weapons', render: renderWeapons, bind: bindWeapons },
    { id: 'quests', label: 'Quests', render: renderQuests },
    { id: 'markbook', label: 'MarkBook', render: renderMarkBook, bind: bindMarkBook },
    { id: 'crest', label: 'Crests', render: renderCrest },
    { id: 'land', label: 'Land', render: renderLand, bind: bindLand },
    { id: 'guilds', label: 'Guilds', render: renderGuilds },
    { id: 'settings', label: 'Settings', render: renderSettings, bind: bindSettings },
    ...(G.hasJumpDrive() ? [
      { id: 'profile', label: 'Profile', render: renderProfile, bind: bindProfile },
      { id: 'terminal', label: 'Terminal', render: renderTerminal, bind: bindTerminal },
      { id: 'phone', label: 'Phone', render: renderPhone, bind: bindPhone },
      { id: 'companions', label: 'Companions', render: renderCompanions },
    ] : []),
    { id: 'log', label: 'Log', render: renderLog },
    { id: 'controls', label: 'Controls', render: renderControls, bind: bindControls },
    { id: 'save', label: 'Save', render: renderSave, bind: bindSave },
    { id: 'addons', label: 'AddOns', render: renderAddons, bind: bindAddons },
  ], active);
}
function renderLand() {
  const S = G.S, mine = Object.keys(S.land.plots).map(G.plotDef).filter(Boolean);
  const rows = mine.map(def => { const p = S.land.plots[def.id], bp = G.blueprint(p.bp);
    return `<li class="row"><span class="grow"><b>${esc(def.name)}</b><small>${p.done ? esc(bp.name) + ' finished' : bp ? `${esc(bp.name)}: stage ${p.stage + 1} of ${bp.stages.length}` : p.damaged ? 'Damaged, choose a restoration' : 'Empty plot'} · ${esc(G.D.world.places.find(x => x.id === def.place)?.name || '')}</small></span></li>`; }).join('');
  return `<p>Construction level ${G.skillLevel('construction')}. Plots are sold in Emberwell, Saltby and Cairn.</p>${mine.length ? `<ul class="list">${rows}</ul>` : '<p class="empty">You own no land yet.</p>'}
    <div class="btns"><button id="openBuild">Open Construction</button></div>`;
}
function bindLand(body) { body.onclick = e => { if (e.target.closest('#openBuild')) openConstruction(); }; }
function renderGuilds() {
  const S = G.S, rows = (G.D.guilds?.guilds || []).map(g => { const m = S.guilds[g.id];
    return `<li class="row"><span class="grow"><b>${esc(g.name)}</b><small>${esc(g.leader)} · ${esc(g.base)} · ${esc(g.perkText)}</small></span>${m ? `<span class="num">Day ${m.joined}</span>` : '<span class="tag-planned">Not joined</span>'}</li>`; }).join('');
  return `<p>Guilds sign you up at their halls. Walk to the door and press the action button.</p><ul class="list">${rows}</ul>`;
}
function renderAddons() {
  const cards = (G.D.addons?.addons || []).map(a => {
    const st = G.getAddonStatus(a.id);
    return `<div class="addon-card"><div><h3>${String(a.number).padStart(2,'0')} · ${esc(a.name)}</h3><p>${esc(a.description)}</p><small>${esc(st.reason)}${st.requested ? ' · Preference selected' : ''}</small></div><label class="addon-toggle"><input type="checkbox" data-addon="${esc(a.id)}" ${st.requested ? 'checked' : ''}><span>Enable when available</span></label></div>`;
  }).join('');
  return `<h3 class="section">Optional world expansions</h3><p>Choose your AddOns for this save. This preview records preferences only; no guilds, quests or rewards activate until their gameplay is implemented.</p>${cards || '<p>No AddOns registered.</p>'}<h3 class="section">Audio preferences</h3><p>Independent of AddOns. Playback will use these preferences when implemented.</p><div class="addon-card"><label class="addon-toggle"><input type="checkbox" data-audio="soundtrack" ${G.S.audio.soundtrack ? 'checked' : ''}><span>Game soundtrack</span></label><label class="addon-toggle"><input type="checkbox" data-audio="performances" ${G.S.audio.performances ? 'checked' : ''}><span>Musical performances</span></label></div><p class="addon-feedback" role="status" aria-live="polite"></p>`;
}
function bindAddons(body) {
  body.onchange = e => {
    const el = e.target;
    if (!el.matches('input[data-addon],input[data-audio]')) return;
    const ok = el.dataset.addon ? G.preferAddon(el.dataset.addon, el.checked) : G.preferAudio(el.dataset.audio, el.checked);
    renderSheet();
    const msg = document.querySelector('.addon-feedback');
    if (msg) msg.textContent = ok ? 'Preference saved.' : 'Local save unavailable; export a save packet to retain the change.';
  };
}

let rebinding = null, ctlMsg = '';
function renderControls() {
  const c = G.S.controls;
  const rows = C.actions().map(a => {
    const code = c.keys[a.id];
    const slot = a.slot ? `<select data-slot="${a.id}" aria-label="${esc(a.label)} action">${C.slotTargets().map(t => `<option value="${t.id}"${(c.slots[a.id] || 'none') === t.id ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select>` : '';
    const note = `<small>${esc(a.hint)}</small>`;
    return `<li class="row"><span class="grow"><b>${esc(a.label)}</b>${note}${slot}</span><button class="keycap${rebinding === a.id ? ' listening' : ''}" data-rebind="${a.id}">${rebinding === a.id ? 'Press a key' : C.keyLabel(code)}</button></li>`;
  }).join('');
  return `<h3 class="section">Keyboard</h3><p>Tap a key button, then press the new key. Backspace clears it. Movement (WASD and arrows), Space, E, M and Esc stay fixed.</p>
    <ul class="list">${rows}</ul><p class="addon-feedback" role="status" aria-live="polite">${esc(ctlMsg)}</p>
    <button class="btn" id="ctlReset">Reset to defaults</button>
    <h3 class="section">Touch</h3><p>Phones and iPads use the on-screen joystick and buttons. Custom touch layouts are planned.</p>`;
}
function bindControls(body) {
  const redo = msg => { ctlMsg = msg || ''; rebinding = null; refreshHint(); renderSheet(); };
  body.onclick = e => {
    const b = e.target.closest('[data-rebind]');
    if (b) { rebinding = b.dataset.rebind; ctlMsg = ''; renderSheet(); return; }
    if (e.target.id === 'ctlReset') redo(C.resetControls().msg);
  };
  body.onchange = e => {
    if (e.target.dataset.slot) redo(C.setSlot(e.target.dataset.slot, e.target.value).msg);
  };
}
// A focused HUD button must never react to Space or Enter: those belong to Act. (This was opening the menu at random.)
document.addEventListener('keydown', e => {
  if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return;
  const b = e.target.closest?.('button, a, [role="button"]');
  if (b && !b.closest('#sheet, #dialog, #title, #creator')) { e.preventDefault(); b.blur(); }
}, true);
document.addEventListener('pointerup', e => { const b = e.target.closest?.('button'); if (b && !b.closest('#sheet, #dialog, #title, #creator')) setTimeout(() => b.blur(), 0); }, true);
// While a key button is waiting, the next key press becomes the binding.
document.addEventListener('keydown', e => {
  if (!rebinding) return;
  e.preventDefault(); e.stopPropagation();
  if (e.code === 'Escape') { rebinding = null; ctlMsg = ''; renderSheet(); return; }
  const r = C.setKey(rebinding, e.code);
  ctlMsg = r.msg; if (r.ok) rebinding = null;
  refreshHint(); renderSheet();
}, true);

function bindBag(body) {
  body.onclick = e => {
    const eq = e.target.closest('[data-equip]');
    if (eq) { G.equipWeapon(eq.dataset.equip === 'none' ? null : eq.dataset.equip); renderSheet(); return; }
    const b = e.target.closest('[data-use]'); if (!b) return;
    eatItem(b.dataset.use);
  };
}
function renderSkills() {
  const by = {};
  G.D.skills.skills.forEach(s => (by[s.category] ||= []).push(s));
  return Object.entries(by).map(([cat, list]) => `<h3 class="section">${cat}</h3><ul class="list">` + list.map(s => {
    if (s.planned) return `<li class="row planned"><span class="lvl">·</span><span class="grow"><b>${s.name}</b><small>${esc(s.blurb)}</small></span><span class="tag-planned">Planned</span></li>`;
    const xp = G.S.skills[s.id], l = G.levelOf(xp), a = G.xpFor(l), b = G.xpFor(l + 1);
    const pct = l >= G.D.skills.maxLevel ? 100 : Math.round(100 * (xp - a) / (b - a));
    return `<li class="row"><span class="lvl">${l}</span><span class="grow"><b>${s.name}</b><small>${s.blurb} · ${xp} xp</small>
      <div class="meter"><i style="width:${pct}%;background:${s.color}"></i></div></span></li>`;
  }).join('') + '</ul>').join('') + `<p style="margin-top:14px">No classes. Every skill grows by doing it.</p>`;
}
function weaponLine(w) {
  const bits = [`${w.damage} damage`, `${(w.cooldown / 1000).toFixed(2).replace(/0$/, '')}s swing`];
  if (w.ranged) bits.push('ranged'); else if (w.reach >= 62) bits.push('long reach');
  return bits.join(' · ');
}
function renderArms() {
  const S = G.S, cur = G.equippedWeapon();
  const rows = S.weapons.map(id => { const w = G.weaponDef(id); if (!w) return '';
    return `<li class="row"><span class="dot" style="background:${w.color}"></span><span class="grow"><b>${esc(w.name)}</b><small>${esc(weaponLine(w))} · ${esc(w.blurb)}</small></span>${cur.id === id ? '<span class="tag-planned">Wielded</span>' : `<button data-equip="${id}">Equip</button>`}</li>`; }).join('');
  const fists = `<li class="row"><span class="dot" style="background:#d9b38c"></span><span class="grow"><b>Fists</b><small>${esc(weaponLine(G.FISTS()))}</small></span>${cur.id === 'fists' ? '<span class="tag-planned">Wielded</span>' : '<button data-equip="none">Bare hands</button>'}</li>`;
  return `<h3 class="section">Weapons</h3><ul class="list">${rows}${fists}</ul>${S.weapons.length ? '' : '<p class="note">Blacksmiths in Saltby and Cairn sell the weapons of the combat guilds.</p>'}<h3 class="section">Items</h3>`;
}
function renderBag() {
  const rows = Object.entries(G.S.inv).map(([id, n]) => {
    const it = G.item(id);
    return `<li class="row"><span class="dot" style="background:${it.color}"></span><span class="grow"><b>${esc(it.name)}</b><small>${it.quest ? 'Quest item' : 'Worth ' + G.priceFor(id) + ' gold each'}</small></span><span class="num">× ${n}</span>${it.use ? `<button data-use="${id}">${esc(it.use.label || 'Use')}</button>` : ''}</li>`;
  }).join('');
  return renderArms() + (rows ? `<ul class="list">${rows}</ul>` : `<p class="empty">Nothing yet. Chop a tree or harvest some wheat.</p>`);
}
// ---------- MarkBook: the people you have met ----------
let mbSel = null;
const hearts = a => `<div class="meter"><i style="width:${a}%;background:#e5849b"></i></div>`;
function renderMarkBook() {
  const S = G.S, ids = Object.keys(S.markbook.met).filter(id => G.npcInfo(id));
  if (mbSel && S.markbook.met[mbSel]) {
    const n = G.npcInfo(mbSel), m = S.markbook.met[mbSel], left = Math.max(0, G.DAILY_CAP - (m.todayDay === S.time.day ? m.today : 0));
    const gifts = G.giftable().map(k => { const it = G.item(k), liked = (n.likes || []).includes(k);
      return `<li class="row"><span class="dot" style="background:${it.color}"></span><span class="grow"><b>${esc(it.name)}</b><small>You have ${S.inv[k]}${liked ? ' · ' + esc(n.name.split(' ')[0]) + ' likes this' : ''}</small></span><button data-gift="${k}" ${left ? '' : 'disabled'}>Give</button></li>`; }).join('');
    const look = S.flags.markbookUpgrade
      ? `<h3 class="section">Look tags</h3><p>Copy these into PixAI or any image generator. Nothing is sent anywhere by the game.</p><textarea id="mbTags" readonly rows="3">${esc(n.tags || '')}</textarea><div class="btns"><button class="ghost" id="mbCopy">Copy tags</button></div><p class="note">Portrait upload is planned.</p>`
      : `<p class="note">Georgy can upgrade your MarkBook with the JumpDrive. Look tags unlock then.</p>`;
    return `<button class="ghost" data-back>Back to the book</button><h3 class="section">${esc(n.name)}</h3><p>${esc(n.role)} · ${esc(n.where)}${n.rank ? ' · ' + esc(n.rank) : ''}${n.visiting ? ' · visiting' : ''}${n.proposed ? ' · new draft character' : ''}</p><p>${esc(n.bio)}</p>
      <ul class="list"><li class="row"><span class="grow"><b>${G.stageOf(m.affection)}</b><small>Affection ${m.affection}% · met on day ${m.first}, last seen day ${m.last}</small>${hearts(m.affection)}</span></li></ul>
      <p class="note">Affection from talking and gifts is capped at ${G.DAILY_CAP} per person per day (${left} left today). High affection does not unlock romance or kinship by itself.</p>
      <h3 class="section">Give a gift</h3><ul class="list">${gifts || '<li class="row"><span class="grow"><small>Nothing in your bag to give.</small></span></li>'}</ul><p class="addon-feedback" id="mbMsg" role="status"></p>${look}`;
  }
  const rows = ids.map(id => { const n = G.npcInfo(id), m = S.markbook.met[id];
    return `<li class="row" data-mb="${id}" role="button" tabindex="0"><span class="grow"><b>${esc(n.name)}</b><small>${esc(n.role)} · ${esc(n.where)} · ${G.stageOf(m.affection)}</small>${hearts(m.affection)}</span><span class="num">${m.affection}%</span></li>`; }).join('');
  return `<p>People you have actually met. Talk to someone to add them; ${ids.length} so far.</p>${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">Nobody yet. Talk to the people of Emberwell.</p>'}`;
}
function bindMarkBook(body) {
  body.onclick = async e => {
    const row = e.target.closest('[data-mb]'), back = e.target.closest('[data-back]'), gift = e.target.closest('[data-gift]');
    if (row) { mbSel = row.dataset.mb; renderSheet(); }
    else if (back) { mbSel = null; renderSheet(); }
    else if (gift) { const r = G.giveGift(mbSel, gift.dataset.gift); renderSheet(); const m = $('mbMsg'); if (m) m.textContent = r.msg; }
    else if (e.target.id === 'mbCopy') {
      const t = $('mbTags'); try { await navigator.clipboard.writeText(t.value); e.target.textContent = 'Copied'; } catch { t.select(); e.target.textContent = 'Select and copy'; }
    }
  };
  body.onkeydown = e => { const row = e.target.closest?.('[data-mb]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mbSel = row.dataset.mb; renderSheet(); } };
}

function renderQuests() {
  const rows = G.D.quests.quests.filter(q => G.S.quests[q.id]).map(q => {
    const st = G.S.quests[q.id];
    return `<li class="row"><span class="grow"><b>${esc(q.title)}</b><small>${st.done ? 'Complete' : esc(q.steps[st.step].text)}</small></span></li>`;
  }).join('');
  return rows ? `<ul class="list">${rows}</ul>` : `<p class="empty">No quests yet. The world will offer them when you've made a name for yourself.</p>`;
}
function renderCrest() {
  const S = G.S, cfg = G.D.crest.box, owned = new Set(S.crestBox.awards);
  const known = new Set(cfg.awards.map(a => a.id));
  const count = owned.size + S.crestBox.legacyMarks.length;
  const badge = (a, got, detail) => `<li class="crest-badge ${got ? 'earned' : 'unearned'}"><span class="crest-badge-icon">${icon(a.icon)}</span><span class="crest-badge-copy"><b>${esc(a.name)}</b><small>${esc(detail)}</small><span class="crest-status">${got ? 'Earned' : a.future ? 'Future' : 'Not earned'}</span></span></li>`;
  const groups = cfg.categories.map(c => {
    const list = cfg.awards.filter(a => a.category === c.id);
    const extras = c.id === 'legacy' ? [
      ...S.crestBox.legacyMarks.map(mark => ({name: 'Legacy mark: ' + mark, icon: mark, description: 'Preserved from an earlier save.'})),
      ...[...owned].filter(id => !known.has(id)).map(id => ({name: id, icon: 'star', description: 'Preserved award from an unrecognized catalog.'}))
    ] : [];
    if (c.id === 'legacy' && !extras.length) return '';
    const earned = list.filter(a => owned.has(a.id)).length + extras.length;
    return `<details class="crest-category" ${earned || c.id === 'skill' ? 'open' : ''}><summary><span>${esc(c.name)}</span><small>${earned} earned</small></summary><p>${esc(c.description)}</p>` +
      (list.length || extras.length ? '<ul class="crest-badges">' + list.map(a => {
        const got = owned.has(a.id), deed = G.D.crest.deeds.find(d => d.id === a.deed);
        return badge(a, got, got || a.future ? a.description : deed ? hint(deed.when) : a.when ? hint(a.when) : a.description);
      }).join('') + extras.map(a => badge(a, true, a.description)).join('') + '</ul>' : '<p class="crest-empty">No crests available in this category yet.</p>') + '</details>';
  }).join('');
  return `<h3 class="section">Primary Crest</h3><div class="crest-page">${crestSVG(S.crest, { size: 120 })}<div><h3>House ${esc(S.house)}</h3><p>Founded by ${esc(S.hero)}. Your house shield stays unchanged as you earn honors.</p></div></div>
    <div class="crest-box-header"><span class="crest-box-symbol" aria-hidden="true">${icon('key')}</span><div><h3>Crest Box</h3><p>Always carried with you · ${count} earned</p></div></div>
    <p>Collect crests as you train, explore and build your reputation. Your collection is permanent and travels with your save.</p>${groups}`;
}
function hint(w) {
  switch (w.type) {
    case 'owns': return 'Own the ' + w.id + '.';
    case 'sold': return `Sell ${w.count} ${w.item} (${G.S.stats.sold[w.item] || 0} so far).`;
    case 'skill': return `Reach ${w.skill} level ${w.level}.`;
    case 'kills': return `Defeat ${w.count} ${w.enemy}s (${G.S.stats.kills[w.enemy] || 0} so far).`;
    case 'quest': return 'Finish a certain quest.';
    case 'spell': return 'Learn the spell in your Terminal.';
  }
  return '';
}
function renderLog() {
  const log = G.S.log;
  if (!log.length) return '<p class="empty">Nothing yet.</p>';
  const groups = new Map();
  for (const e of [...log].reverse()) {
    const d = new Date(e.at), key = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(`<li class="row logrow"><span class="grow">${esc(e.text)}</span><small>Day ${e.day} · ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</small></li>`);
  }
  return `<p>Your play history, newest first, grouped by the real date. It travels with your save.</p>` +
    [...groups].map(([k, rows]) => `<h3 class="section">${k}</h3><ul class="list">${rows.join('')}</ul>`).join('');
}

function renderSave() {
  const S = G.S, when = new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  return `<div class="packet"><p>Your game autosaves in this browser. To move it to another device, send yourself a link by text or email, open it there, and tap the load button.</p>
    <ul class="list"><li class="row"><span class="grow"><b>House ${esc(S.house)}</b><small>${esc(S.hero)} · ${esc(G.saveStamp())} · ${S.gold} gold · ${S.log.length} log entries · ${esc(when)}</small></span></li></ul>
    <div class="btns"><button class="primary" id="pSend">Send to my other device</button><button class="ghost" id="pLink">Copy link</button><button class="ghost" id="pCode">Copy code</button><button class="ghost" id="pDownload">Download file</button></div>
    <p class="note" id="pMsg" role="status">The link holds your whole save plus your latest log lines. The file keeps the full log.</p>
    <h3 class="section">Load a save</h3>
    <textarea id="pText" placeholder="Paste a link, a code, or the text of a save file here." spellcheck="false"></textarea>
    <div class="btns"><button class="ghost" id="pLoad">Load pasted save</button><button class="ghost" id="pFile">Load file</button><button class="ghost" id="pTitle">Title screen</button></div></div>`;
}
function bindSave() {
  const msg = t => { $('pMsg').textContent = t; };
  const link = async () => { G.autosave(); return G.transferLink(await G.encodeTransfer()); };
  const copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); msg(ok); }
    catch { $('pText').value = text; $('pText').select(); msg('Copy blocked here. The text is in the box below, select it and copy.'); }
  };
  $('pSend').onclick = async () => {
    const url = await link();
    if (navigator.share) {
      try { await navigator.share({ title: 'CODEMARK save', text: `CODEMARK: House ${G.S.house}, ${G.saveStamp()}. Open this link on your other device to load it.`, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    copy(url, 'Link copied. Paste it into a text or email to yourself.');
  };
  $('pLink').onclick = async () => copy(await link(), 'Link copied. Paste it into a text or email to yourself.');
  $('pCode').onclick = async () => { G.autosave(); copy(await G.encodeTransfer(), 'Code copied. Paste it into the load box on the other device.'); };
  $('pDownload').onclick = () => {
    G.autosave();
    try {
      const text = JSON.stringify(G.toPacket(), null, 1), name = G.packetName();
      const file = new File([text], name, { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      msg(`Saved ${name} (${Math.max(1, Math.round(text.length / 1024))} KB). Files can't go by text message; use the link for that.`);
    } catch { msg('Downloads are blocked here. Use Copy link instead.'); }
  };
  const load = async text => { try { const st = await G.parseImport(text); UI.handlers.onLoad(st); G.logEvent('Save loaded from another device'); closeSheet(); } catch (e) { msg(e.message); } };
  $('pLoad').onclick = () => load($('pText').value);
  $('pFile').onclick = () => { $('importFile').onchange = async e => { const f = e.target.files[0]; if (f) load(await f.text()); }; $('importFile').click(); };
  $('pTitle').onclick = () => { G.autosave(); closeSheet(); UI.handlers.onTitle(); };
}

// ---------- places ----------
export function openShop(kind) {
  const cfg = G.D.biz.shops[kind];
  const b = G.D.world.buildings.find(x => x.id === kind);
  openSheet(b.name, [{
    id: 'shop', label: 'Trade',
    render: () => {
      const sellRows = cfg.buys.map(id => {
        const n = G.S.inv[id] || 0, it = G.item(id), p = G.priceFor(id);
        return `<li class="row"><span class="dot" style="background:${it.color}"></span><span class="grow"><b>${it.name}</b><small>${p} gold each · you have ${n}</small></span>
          <button data-sell="${id}" data-n="1" ${n ? '' : 'disabled'}>Sell 1</button><button data-sell="${id}" data-n="all" ${n ? '' : 'disabled'}>All</button></li>`;
      }).join('');
      const buyRows = cfg.sells.map(o => `<li class="row"><span class="grow"><b>${o.name}</b><small>${o.price} gold</small></span><button data-buy="${o.id}" ${G.S.gold >= o.price ? '' : 'disabled'}>Buy</button></li>`).join('');
      return `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p>${cfg.buys.length ? `<h3 class="section">Sell</h3><ul class="list">${sellRows}</ul>` : ''}${cfg.sells.length ? `<h3 class="section">Buy</h3><ul class="list">${buyRows}</ul>` : ''}
        ${cfg.buys.length ? `<p style="margin-top:12px">Commerce level ${G.skillLevel('commerce')} adds ${3 * (G.skillLevel('commerce') - 1)}% to what you get.</p>` : ''}`;
    },
    bind: body => body.onclick = e => {
      const s = e.target.closest('[data-sell]'), bb = e.target.closest('[data-buy]');
      if (s) { const id = s.dataset.sell, n = s.dataset.n === 'all' ? G.S.inv[id] : 1; const g = G.sell(id, n); if (g) toast(`+${g} gold`, 'gold'); G.checkDeeds(); }
      if (bb) {
        const o = cfg.sells.find(x => x.id === bb.dataset.buy);
        if (G.spend(o.price)) {
          if (o.give) Object.entries(o.give).forEach(([k, n]) => G.give(k, n));
          if (o.heal) { G.S.hp = G.S.maxHp; toast('Fully healed', 'good'); }
          refreshHud(); renderSheet();
        }
      }
    },
  }, ...(cfg.rooms ? [roomsTab(kind, cfg)] : []), ...(cfg.kitchen ? [kitchenTab(cfg)] : [])], cfg.rooms && !cfg.buys.length && !cfg.sells.length ? 'rooms' : undefined);
}
// A blacksmith: every guild weapon for coin, and a note on which guild it belongs to.
export function openForge(id) {
  const cfg = G.D.biz.shops[id], b = G.D.world.buildings.find(x => x.id === id);
  openSheet(b.name, [{
    id: 'forge', label: 'Weapons',
    render: () => {
      const S = G.S;
      const rows = G.weaponsOfTier('ok').map(w => {
        const own = S.weapons.includes(w.id), on = G.equippedWeapon().id === w.id;
        const btn = on ? '<span class="tag-planned">Wielded</span>' : own ? `<button data-equip="${w.id}">Equip</button>` : `<button data-buyw="${w.id}" ${S.gold >= w.price ? '' : 'disabled'}>${w.price} gold</button>`;
        const joined = S.guilds[w.guild] ? ' · you are a member' : '';
        return `<li class="row"><span class="dot" style="background:${w.color}"></span><span class="grow"><b>${esc(w.name)}</b><small>${esc(w.guildName)}${joined} · ${esc(weaponLine(w))}<br>${esc(w.blurb)}</small></span>${btn}</li>`;
      }).join('');
      const armor = G.D.gear.gear.filter(g => g.price).map(g => {
        const own = S.gearOwned.includes(g.id), on = S.gear[g.slot] === g.id;
        const btn = on ? '<span class="tag-planned">Worn</span>' : own ? `<button data-wear="${g.id}">Wear</button>` : `<button data-buyg="${g.id}" ${S.gold >= g.price ? '' : 'disabled'}>${g.price} gold</button>`;
        return `<li class="row"><span class="dot" style="background:${g.color}"></span><span class="grow"><b>${esc(g.name)}</b><small>Armor · blocks ${g.defense}% of damage</small></span>${btn}</li>`;
      }).join('');
      return `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p><h3 class="section">Weapons</h3><ul class="list">${rows}</ul><h3 class="section">Armor</h3><ul class="list">${armor}</ul><p class="note">Better weapons, armor and jewelry are found in chests and dropped by enemies. Spend buzzstones at Enhancements (${C.keyLabel(G.S.controls.keys.enhance)}). A guild's perk works only while you wield that guild's own weapon. Equip from here or from your Bag.</p>`;
    },
    bind: body => body.onclick = e => {
      const bw = e.target.closest('[data-buyw]'), eq = e.target.closest('[data-equip]'), bg = e.target.closest('[data-buyg]'), wr = e.target.closest('[data-wear]');
      if (bg) { const r = G.buyGear(bg.dataset.buyg); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }
      if (wr) { G.equipGear(wr.dataset.wear); refreshHud(); renderSheet(); }
      if (bw) { const r = G.buyWeapon(bw.dataset.buyw); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }
      if (eq) { G.equipWeapon(eq.dataset.equip); renderSheet(); }
    },
  }]);
}
function roomsTab(shopId, cfg) {
  return {
    id: 'rooms', label: 'Rooms',
    render: () => `<p class="note">${cfg.rooms.some(r => r.kind === 'night') ? 'Beds, baths and chairs. Sleeping passes the night and your businesses keep working.' : 'Somewhere to soak and recover.'}</p><ul class="list">${cfg.rooms.map(r => {
      const fee = G.roomFee(r), why = G.roomWhy(r);
      return `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>${esc(r.blurb)}${why && !why.startsWith('Needs') ? `<br><i>${esc(why)}</i>` : ''}</small></span><button data-room="${r.id}" ${why ? 'disabled' : ''}>${fee ? fee + ' gold' : 'Free'}</button></li>`;
    }).join('')}</ul>`,
    bind: body => body.onclick = e => {
      const b = e.target.closest('[data-room]'); if (!b) return;
      const r = G.lodge(shopId, b.dataset.room);
      if (!r.ok) return toast('You cannot take that room right now.');
      refreshHud(); closeSheet(); UI.handlers.onSleep(r.full);
      if (r.room.kind === 'bath') { refreshMana(); toast('Soaked and steaming. Mana restored.', 'good'); }
    },
  };
}
function kitchenTab(cfg) {
  return {
    id: 'kitchen', label: 'Kitchen',
    render: () => {
      const lvl = G.skillLevel('cooking');
      const rows = cfg.kitchen.map(r => { const have = Object.entries(r.needs).every(([k, n]) => (G.S.inv[k] || 0) >= n);
        const needs = Object.entries(r.needs).map(([k, n]) => `${n} ${G.item(k).name} (${G.S.inv[k] || 0})`).join(', ');
        return `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>${esc(needs)} · cooking level ${r.level} · heals ${G.item(Object.keys(r.makes)[0]).use.heal}</small></span><button data-cook="${r.id}" ${have && lvl >= r.level ? '' : 'disabled'}>Cook</button></li>`; }).join('');
      return `<p>${esc(cfg.keeper)}: “Bring me the fish and the salt. I'll show you the fire.”</p><p class="note">Cooking level ${lvl}. Meals heal when you eat them from the Bag, or with your hotkey.</p><ul class="list">${rows}</ul><p class="addon-feedback" id="cookMsg" role="status"></p>`;
    },
    bind: body => body.onclick = e => {
      const b = e.target.closest('[data-cook]'); if (!b) return;
      const r = G.cook(cfg.kitchen.find(x => x.id === b.dataset.cook)); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet();
    },
  };
}

function manageHtml(S, b, cfg) {
  const m = cfg.manager, st = cfg.staff, l = b.ledger;
  let h = '<h3 class="section">Management</h3><ul class="list">';
  h += `<li class="row"><span class="grow"><b>${m.name}</b><small>${m.desc}</small></span>${b.manager ? '<span class="num">Hired</span>' : `<button id="bManager" ${S.gold >= m.cost ? '' : 'disabled'}>${m.cost} gold</button>`}</li>`;
  h += `<li class="row"><span class="grow"><b>${st.name} (${b.staff}/${st.max})</b><small>${st.desc}</small></span>${b.staff >= st.max ? '<span class="num">Full</span>' : `<button id="bStaff" ${b.manager && S.gold >= st.cost ? '' : 'disabled'}>${st.cost} gold</button>`}</li>`;
  if (b.manager) h += `<li class="row"><span class="grow"><b>Daily profits</b><small>${l ? `Day ${l.day}: ${l.made} ale sold for ${l.revenue}, grain ${l.cost}, manager's cut ${l.cut}. You kept ${l.keep} gold.` : 'The first report arrives at dawn.'}</small></span></li>`;
  return h + '</ul>';
}

export function openBrewery() {
  const cfg = G.D.biz.brewery;
  openSheet(cfg.name, [{
    id: 'b', label: 'Brewery',
    render: () => {
      const S = G.S, b = S.biz.brewery;
      if (!S.owns.brewery) {
        return `<p>${esc(cfg.seller)} wants ${cfg.cost} gold for the deed. Once it's yours, it turns ${cfg.input.grain} grain into ${cfg.output.ale} ale every in-game hour, even while you're out adventuring.</p>
          <ul class="list"><li class="row"><span class="grow"><b>Deed to the Old Brewery</b><small>You have ${S.gold} gold</small></span><button id="bBuy" ${S.gold >= cfg.cost ? '' : 'disabled'}>Buy for ${cfg.cost}</button></li></ul>`;
      }
      const vats = b.upgrades.includes('vats') ? 2 : 1;
      const pct = Math.round(100 * b.progress / cfg.minutesPerBatch);
      const status = b.grain < cfg.input.grain ? 'Idle: needs grain' : b.ale >= cfg.capacity ? 'Idle: cellar full' : `Brewing (${vats} vat${vats > 1 ? 's' : ''})`;
      return `<ul class="list">
        <li class="row"><span class="grow"><b>${status}</b><div class="meter"><i style="width:${pct}%;background:#b5823a"></i></div></span></li>
        <li class="row"><span class="dot" style="background:#d9b54a"></span><span class="grow"><b>Grain in the vats</b><small>You carry ${S.inv.grain || 0}</small></span><span class="num">${b.grain}</span><button id="bDeposit" ${S.inv.grain ? '' : 'disabled'}>Add all</button></li>
        <li class="row"><span class="dot" style="background:#b5823a"></span><span class="grow"><b>Ale in the cellar</b><small>Holds ${cfg.capacity}</small></span><span class="num">${b.ale}</span><button id="bTake" ${b.ale ? '' : 'disabled'}>Take all</button></li>
        <li class="row"><span class="grow"><b>Brew by hand</b><small>Uses ${cfg.input.grain} grain you carry, +${cfg.handBrewXp} brewing xp</small></span><button id="bHand" ${(S.inv.grain || 0) >= cfg.input.grain ? '' : 'disabled'}>Brew</button></li>
        </ul><h3 class="section">Upgrades</h3><ul class="list">` +
        cfg.upgrades.map(u => {
          const has = b.upgrades.includes(u.id);
          return `<li class="row"><span class="grow"><b>${u.name}</b><small>${u.desc}</small></span>${has ? '<span class="num">Owned</span>' : `<button data-up="${u.id}" ${S.gold >= u.cost ? '' : 'disabled'}>${u.cost} gold</button>`}</li>`;
        }).join('') + '</ul>' + manageHtml(S, b, cfg);
    },
    bind: body => body.onclick = e => {
      const S = G.S, b = S.biz.brewery, id = e.target.closest('button')?.id, up = e.target.closest('[data-up]');
      if (id === 'bBuy' && G.spend(cfg.cost)) { S.owns.brewery = true; G.logEvent(`Bought the Old Brewery for ${cfg.cost} gold`); toast('The Old Brewery is yours', 'gold big'); UI.handlers.onOwned?.('brewery'); G.checkDeeds(); }
      if (id === 'bDeposit') { const n = S.inv.grain || 0; G.take('grain', n); b.grain += n; toast(`${n} grain into the vats`); }
      if (id === 'bTake') { G.give('ale', b.ale); toast(`Took ${b.ale} ale`); b.ale = 0; }
      if (id === 'bHand' && G.take('grain', cfg.input.grain)) { G.give('ale', 1); G.addXp('brewing', cfg.handBrewXp); toast('+1 ale', 'good'); }
      if (id === 'bManager' && !b.manager && G.spend(cfg.manager.cost)) { b.manager = true; G.logEvent(`Hired a brewery manager for ${cfg.manager.cost} gold`); toast('Your manager takes over the brewery', 'gold big'); }
      if (id === 'bStaff' && b.manager && b.staff < cfg.staff.max && G.spend(cfg.staff.cost)) { b.staff++; G.logEvent(`Hired brewery staff (${b.staff}/${cfg.staff.max})`); toast(`Staff hired (${b.staff}/${cfg.staff.max})`, 'gold'); }
      if (up) { const u = cfg.upgrades.find(x => x.id === up.dataset.up); if (G.spend(u.cost)) { b.upgrades.push(u.id); G.logEvent(`Bought: ${u.name}`); toast(u.name + ' bought', 'gold'); } }
      renderSheet(); refreshHud();
    },
  }]);
}


// ---------- Construction: land plots, building and restoring (Cairn Update) ----------
const needsText = (needs) => Object.entries(needs).map(([k, n]) => `${n} ${esc(G.item(k)?.name || k)} (${G.S.inv[k] || 0})`).join(', ');
export function openConstruction(tab) {
  if (!G.D.land) return;
  const S = () => G.S, place = () => G.D.world.places.find(p => p.id === G.placeNow());
  openSheet('Construction', [
    { id: 'plots', label: 'Plots',
      render: () => {
        const here = G.plotsHere(), all = G.D.land.plots.filter(p => !here.includes(p));
        const row = def => { const own = S().land.plots[def.id], why = G.plotWhy(def);
          return `<li class="row"><span class="grow"><b>${esc(def.name)}</b><small>${esc(def.size)} plot${def.damaged ? ' · damaged, restore only' : ''} · sold by ${esc(def.seller)}<br>${esc(def.blurb)}${own ? '' : why && why !== `Needs ${def.price} gold` ? `<br><i>${esc(why)}</i>` : ''}</small></span>
            ${own ? '<span class="num">Yours</span>' : `<button data-buy="${def.id}" ${why ? 'disabled' : ''}>${def.price} gold</button>`}</li>`; };
        return `<p>${place() ? `You are in ${esc(place().name)}.` : 'You are out in the wilds. Plots are sold in town.'} Walk to a plot's stakes to see it. Construction level ${G.skillLevel('construction')}.</p>
          ${here.length ? `<h3 class="section">Here</h3><ul class="list">${here.map(row).join('')}</ul>` : '<p class="note">No plots for sale in this spot.</p>'}
          <h3 class="section">Elsewhere</h3><ul class="list">${all.map(row).join('')}</ul>
          <p class="note">Builder's charters come from Orrin Slate of the Stonebound in Cairn. Bastien Rochefort in Saltby sells without one.</p>`;
      },
      bind: body => body.onclick = e => { const b = e.target.closest('[data-buy]'); if (!b) return;
        if (G.buyPlot(b.dataset.buy)) { toast('Plot bought. Open the Build tab.', 'good big'); refreshHud(); } else toast(G.plotWhy(G.plotDef(b.dataset.buy)), ''); renderSheet(); } },
    { id: 'build', label: 'Build',
      render: () => {
        const mine = Object.keys(S().land.plots).map(G.plotDef).filter(Boolean);
        if (!mine.length) return '<p>You own no land yet. Buy a plot on the Plots tab first.</p>';
        return mine.map(def => { const p = S().land.plots[def.id], bp = G.blueprint(p.bp);
          let inner;
          if (p.done) inner = `<p><b>${esc(bp.name)}</b> is finished.${bp.income ? ` It earns ${bp.income} gold every morning.` : ' Walk to its door to rest.'}</p>`;
          else if (!bp) inner = `<p>Choose a blueprint:</p><ul class="list">${G.blueprintsFor(def).map(b => `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.blurb)} Level ${b.level} · ${b.stages.length} stages</small></span><button data-bp="${def.id}|${b.id}">Choose</button></li>`).join('') || '<li class="row">Nothing fits this plot yet.</li>'}</ul>`;
          else { const st = bp.stages[p.stage], why = G.buildWhy(def.id);
            inner = `<p><b>${esc(bp.name)}</b>: stage ${p.stage + 1} of ${bp.stages.length}, ${esc(st.name)}.</p><p class="note">Needs ${needsText(G.stageNeeds(bp, p.stage))}.${G.guildPerk('buildDiscount') ? ' Stonebound discount applied.' : ''}</p>
              <div class="btns"><button data-stage="${def.id}" ${why ? 'disabled' : ''}>Build ${esc(st.name)}</button></div>${why ? `<p class="note">${esc(why)}</p>` : ''}`; }
          return `<h3 class="section">${esc(def.name)}${def.damaged && !p.done ? ' (damaged)' : ''}</h3>${inner}`; }).join('');
      },
      bind: body => body.onclick = e => {
        const c = e.target.closest('[data-bp]'), b = e.target.closest('[data-stage]');
        if (c) { const [pl, bp] = c.dataset.bp.split('|'); G.chooseBlueprint(pl, bp); renderSheet(); }
        if (b) { const def = G.plotDef(b.dataset.stage), bp = G.blueprint(G.S.land.plots[def.id].bp); const done = G.buildStage(def.id);
          if (done) { const p = G.S.land.plots[def.id]; toast(p.done ? `${bp.name} finished` : 'Stage complete', 'good big'); refreshHud(); } renderSheet(); }
      } },
    { id: 'planned', label: 'Planned', render: () => `<p>Construction grows over the next updates.</p><ul class="list">${G.D.land.planned.map(x => `<li class="row"><span class="grow"><b>${esc(x)}</b></span><span class="tag-planned">Planned</span></li>`).join('')}</ul>` },
  ], tab);
}
export function openPlotHome(plotId) {
  const p = G.S.land.plots[plotId], def = G.plotDef(plotId), bp = p && G.blueprint(p.bp);
  if (!bp) return;
  if (bp.income) return dialog([[def.name, `A roofed stall with a rented hand. It earns ${bp.income} gold every morning, paid when the day turns.`]]);
  openHome(def.name);
}

// ---------- Guilds ----------
export function openGuild(id, bld) {
  const g = G.guildDef(id); if (!g) return;
  openSheet(g.name, [{
    id: 'g', label: 'Guild',
    render: () => {
      const member = G.S.guilds[id], why = G.guildWhy(id), j = g.join || {};
      const reqs = [j.gold ? `${j.gold} gold dues` : '', ...Object.entries(j.skills || {}).map(([k, v]) => `${G.D.skills.skills.find(x => x.id === k)?.name || k} level ${v}`), j.flag ? (j.hint || 'An introduction') : '', (j.discovered || []).length ? 'Visit ' + j.discovered.map(d => G.D.world.places.find(p => p.id === d)?.name || d).join(', ') : ''].filter(Boolean);
      return `<p>${esc(g.blurb)}</p>
        <ul class="list"><li class="row"><span class="grow"><b>${esc(g.leader)}</b><small>Head of the guild · ${esc(g.base)}${g.weapon ? ' · ' + esc(g.weapon) : ''}</small></span></li>
        <li class="row"><span class="grow"><b>Perk</b><small>${esc(g.perkText)}</small></span></li>
        <li class="row"><span class="grow"><b>${member ? 'Member' : 'To join'}</b><small>${member ? `Since day ${member.joined}` : esc(reqs.join(' · ') || 'Open to all')}</small></span>${member ? '<span class="num">Joined</span>' : `<button id="gJoin" ${why ? 'disabled' : ''}>Join</button>`}</li></ul>
        ${!member && why ? `<p class="note">${esc(why)}</p>` : ''}
        ${(bld?.lines || []).map(l => `<p class="note">${esc(l)}</p>`).join('')}`;
    },
    bind: body => body.onclick = e => { if (e.target.closest('#gJoin')) { if (G.joinGuild(id)) { toast(`Welcome to ${g.name}`, 'good big'); refreshHud(); } renderSheet(); } },
  }]);
}

export function openHome(name) {
  openSheet(name || 'Your Hall', [{
    id: 'h', label: 'Hall',
    render: () => {
      const h = G.S.time.min / 60, evening = h >= 18 || h < 5;
      return `<p>A small hall with a big future. Rest here to heal and pass the time. Your brewery keeps working while you sleep.</p>
        <ul class="list">
          <li class="row"><span class="grow"><b>Sleep until morning</b><small>${evening ? 'Heal fully and wake at 6 am' : 'Available after 6 pm'}</small></span><button id="hSleep" ${evening ? '' : 'disabled'}>Sleep</button></li>
          <li class="row"><span class="grow"><b>Rest an hour</b><small>Heal fully</small></span><button id="hRest">Rest</button></li>
        </ul>`;
    },
    bind: body => body.onclick = e => {
      const id = e.target.closest('button')?.id;
      if (id === 'hSleep') { closeSheet(); UI.handlers.onSleep(true); }
      if (id === 'hRest') { closeSheet(); UI.handlers.onSleep(false); }
    },
  }]);
}

// ---------- weapons, wheel, enhancements, buffs, settings (Mobs 1 & Weapons 3) ----------
const tierOf = w => G.D.weapons.tiers[w.tier];
const wIcon = w => `<img class="wicon" alt="" src="${weaponIconURL(w)}">`;
function weaponStats(w) {
  const dmg = w.damage + (G.enchantLevel(w.id) * (G.D.enchant?.per?.weapon?.damage || 1));
  const bits = [`${dmg} damage`, `${(w.cooldown / 1000).toFixed(2).replace(/0$/, '')}s swing`];
  if (w.ranged) bits.push('ranged'); else if (w.reach >= 62) bits.push('long reach');
  if (G.enchantLevel(w.id)) bits.push('+' + G.enchantLevel(w.id));
  return bits.join(' · ');
}
export function refreshWeaponIcon() {
  const b = $('btnWeapon'), img = $('weaponIcon'); if (!b || !G.S) return;
  const w = G.equippedWeapon(), src = weaponIconURL(w.id === 'fists' ? { ...w, type: 'fists', color: '#d9b38c' } : w);
  if (img.getAttribute('src') !== src) img.src = src;
  b.style.setProperty('--tier', (G.D.weapons.tiers[w.tier || 'ok']?.color) || '#9fa8a4');
  b.title = w.name; b.setAttribute('aria-label', `Weapon wheel. Wielding ${w.name}`);
}
function renderWeapons() {
  const S = G.S, tiers = G.D.weapons.tiers, order = tiers.order, cur = G.equippedWeapon();
  const k = id => C.keyLabel(S.controls.keys[id]);
  const head = `<div class="btns"><button data-open="enhance">Enhancements (${k('enhance')})</button><button data-open="buffs" class="ghost">Buffs (${k('buffs')})</button><button data-open="wheel" class="ghost">Weapon wheel (${k('wheel')})</button></div>`;
  const owned = order.map(t => {
    const list = S.weapons.map(G.weaponDef).filter(w => w && w.tier === t); if (!list.length) return '';
    return `<h3 class="section">${esc(tiers[t].label)} weapons</h3><ul class="list">` + list.map(w => `<li class="row" style="--tier:${tiers[t].color}">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><span class="tier-chip">${esc(tiers[t].label)}</span>${G.isNewWeapon(w.id) ? '<span class="tier-chip" style="background:#e8c15a">New</span>' : ''}<br><small>${esc(weaponStats(w))}${w.buff ? '<br>' + esc(G.buffName(typeof w.buff === 'string' ? { kind: w.buff } : w.buff) + ': ' + G.buffText(typeof w.buff === 'string' ? { kind: w.buff } : w.buff, G.enchantLevel(w.id))) : ''}</small></span><button class="fav ${S.favorites.includes(w.id) ? 'on' : ''}" data-fav="${w.id}" aria-label="Favorite ${esc(w.name)}">${S.favorites.includes(w.id) ? '★' : '☆'}</button>${cur.id === w.id ? '<span class="tag-planned">Wielded</span>' : `<button data-equip="${w.id}">Equip</button>`}</li>`).join('') + '</ul>';
  }).join('');
  const fists = `<ul class="list"><li class="row"><span class="grow"><b>Fists</b><small>${esc(weaponStats(G.FISTS()))}</small></span>${cur.id === 'fists' ? '<span class="tag-planned">Wielded</span>' : '<button data-equip="none">Bare hands</button>'}</li></ul>`;
  const gear = ['armor', 'jewelry'].map(slot => {
    const own = S.gearOwned.map(G.gearDef).filter(g => g.slot === slot), on = S.gear[slot];
    return `<h3 class="section">${slot === 'armor' ? 'Armor' : 'Jewelry'}</h3>` + (own.length ? '<ul class="list">' + own.map(g => { const b = S.buffs[g.id], lv = G.enchantLevel(g.id);
      return `<li class="row" style="--tier:${tiers[g.tier || 'ok'].color}"><span class="dot" style="background:${g.color}"></span><span class="grow"><b>${esc(g.name)}</b><span class="tier-chip">${esc(tiers[g.tier || 'ok'].label)}</span><br><small>${g.defense ? `blocks ${g.defense + lv * (G.D.enchant.per.armor.defense)}%` : Object.entries(g.stat).map(([s, n]) => `+${n + lv * G.D.enchant.per.jewelry.stat} ${s === 'maxHp' ? 'health' : s}`).join(', ')}${lv ? ` · +${lv}` : ''}${b ? '<br>' + esc(G.buffName(b) + ': ' + G.buffText(b, lv)) : ''}</small></span>${on === g.id ? `<button class="ghost" data-unwear="${slot}">Take off</button>` : `<button data-wear="${g.id}">Wear</button>`}</li>`; }).join('') + '</ul>' : '<p class="note">None yet. Armor is sold at forges; better pieces turn up in chests.</p>');
  }).join('');
  const missing = order.map(t => {
    const list = G.weaponsOfTier(t).filter(w => !S.weapons.includes(w.id)); if (!list.length) return '';
    const src = w => w.source.kind === 'forge' ? `Sold at forges in Saltby and Cairn for ${w.price} gold` : w.source.kind === 'chest' ? 'Found in scattered chests (about 1 in 20)' : w.source.kind === 'join' ? `Join ${esc(G.D.guilds.guilds.find(g => g.id === w.source.ref)?.name || 'its guild')}` : 'Dropped by slimes and trolls (rare)';
    return `<details class="find"><summary>${esc(tiers[t].label)} (${list.length} to find)</summary><ul class="list">${list.map(w => `<li class="row">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><small>${src(w)}</small></span></li>`).join('')}</ul></details>`;
  }).join('');
  return head + owned + fists + gear + `<h3 class="section">Find more weapons</h3>${missing}`;
}
function bindWeapons(body) {
  body.onclick = e => {
    const el = e.target.closest('[data-equip],[data-fav],[data-wear],[data-unwear],[data-open]'); if (!el) return;
    if (el.dataset.equip !== undefined) G.equipWeapon(el.dataset.equip === 'none' ? null : el.dataset.equip);
    else if (el.dataset.fav) G.toggleFavorite(el.dataset.fav);
    else if (el.dataset.wear) G.equipGear(el.dataset.wear);
    else if (el.dataset.unwear) G.unequipGear(el.dataset.unwear);
    else if (el.dataset.open) { closeSheet(); return ({ enhance: openEnhance, buffs: openBuffs, wheel: openWheel })[el.dataset.open](); }
    refreshHud(); renderSheet();
  };
}

export function openEnhance() {
  openSheet('Enhancements', [{
    id: 'enh', label: 'Enhancements',
    render: () => {
      const S = G.S, stones = S.inv[G.D.enchant.item] || 0, tiers = G.D.weapons.tiers;
      const rows = G.enchantable().map(({ id, kind, def }) => { const lv = G.enchantLevel(id), cap = G.enchantCap(def), why = G.enchantWhy(id), cost = G.enchantCost(id);
        const gain = kind === 'weapon' ? `+${G.D.enchant.per.weapon.damage} damage` : kind === 'armor' ? `+${G.D.enchant.per.armor.defense}% blocked` : `+${G.D.enchant.per.jewelry.stat} to its bonus`;
        return `<li class="row" style="--tier:${tiers[def.tier || 'ok'].color}">${kind === 'weapon' ? wIcon(def) : `<span class="dot" style="background:${def.color}"></span>`}<span class="grow"><b>${esc(def.name)}</b><span class="tier-chip">${esc(tiers[def.tier || 'ok'].label)}</span><br><small>Level ${lv} of ${cap}${lv < cap ? ` · next: ${gain}, ${cost} buzzstone${cost > 1 ? 's' : ''}` : ''}</small></span><button data-ench="${id}" ${why ? 'disabled' : ''}>${lv >= cap ? 'Max' : 'Enchant'}</button></li>`; }).join('');
      return `<p>Buzzstones: <b>${stones}</b>. They drop from enemies, turn up in chests, and are mined (rarely) in the Gloomwilds.</p>${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">You own nothing to enchant yet. Buy a weapon at a forge.</p>'}<p class="note">Enchantments make weapons hit harder, armor block more and jewelry stronger, and they strengthen the buffs on the item too.</p>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-ench]'); if (!b) return; const r = G.enchant(b.dataset.ench); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); },
  }]);
}
export function openBuffs() {
  openSheet('Buffs', [{
    id: 'buffs', label: 'Buffs',
    render: () => {
      const list = G.activeBuffs();
      const rows = list.map(b => `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.text)}<br>From your ${esc(b.from)}${b.level ? ` (+${b.level})` : ''}</small></span></li>`).join('');
      const armor = G.armorDefense();
      return `${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">No buffs right now. Guild, epic and super weapons carry one, and so does most armor and jewelry.</p>'}<ul class="list"><li class="row"><span class="grow"><b>Armor</b><small>Blocks ${armor}% of damage</small></span></li><li class="row"><span class="grow"><b>Health</b><small>${G.S.maxHp} (20, +10 for each of your ${Object.keys(G.S.guilds).length} guild${Object.keys(G.S.guilds).length === 1 ? '' : 's'}${G.gearStat('maxHp') ? `, +${G.gearStat('maxHp')} from jewelry` : ''})</small></span></li></ul><p class="note">Buffs rise as you enchant the item that carries them.</p>`;
    },
  }]);
}

// The weapon wheel: hold the key and release on a slice, or tap it open and pick. Favorites first.
let wheelSel = -1;
export function openWheel() {
  if (!$('wheel').hidden) return closeWheel();
  if (!$('sheet').hidden || !$('dialog').hidden) return;
  const ids = G.wheelWeapons(); if (!ids.length) return toast('No weapons yet. Blacksmiths in Saltby and Cairn sell them.');
  const w = $('wheel'), tiers = G.D.weapons.tiers, cur = G.S.equipped;
  w.innerHTML = `<div class="wheel-ring">${ids.map((id, i) => { const d = G.weaponDef(id);
    return `<button class="wheel-slice ${id === cur ? 'cur' : ''} ${G.isNewWeapon(id) ? 'new' : ''}" data-w="${id}" data-i="${i}" style="--a:${Math.round(i * 360 / ids.length)}deg;--tier:${tiers[d.tier].color}" aria-label="${esc(d.name)}">${G.S.favorites.includes(id) ? '<span class="star">★</span>' : ''}<img alt="" src="${weaponIconURL(d)}"></button>`; }).join('')}<div class="wheel-mid" id="wheelMid"></div></div>`;
  w.hidden = false; wheelSel = Math.max(0, ids.indexOf(cur));
  const show = i => { wheelSel = i; const d = G.weaponDef(ids[i]); w.querySelectorAll('.wheel-slice').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); $('wheelMid').innerHTML = `<div><b>${esc(d.name)}</b><small>${esc(tiers[d.tier].label)} · ${esc(weaponStats(d))}</small></div>`; };
  w._ids = ids; w._show = show; show(wheelSel);
  w._at = Date.now(); w._hover = false;
  w.onpointerover = e => { const b = e.target.closest('.wheel-slice'); if (b) { w._hover = true; show(+b.dataset.i); } };
  w.onclick = e => { const b = e.target.closest('.wheel-slice'); if (b) { wheelPick(+b.dataset.i); } else if (e.target === w) closeWheel(); };
}
export function closeWheel() { const w = $('wheel'); if (w && !w.hidden) { w.hidden = true; w.innerHTML = ''; } }
function wheelPick(i) {
  const w = $('wheel'), id = w._ids?.[i]; closeWheel(); if (!id) return;
  if (G.equipWeapon(id)) { toast(`Wielding the ${G.weaponDef(id).name}`, 'good'); refreshHud(); }
}
export const wheelOpen = () => !$('wheel').hidden;
export function wheelStep(d) { const w = $('wheel'); if (w.hidden) return; const n = w._ids.length; w._show((wheelSel + d + n) % n); }
export function wheelConfirm() { if (!$('wheel').hidden) wheelPick(wheelSel); }
export function wheelRelease() { const w = $('wheel'); if (!w.hidden && w._hover && Date.now() - w._at > 200) wheelPick(wheelSel); }   // hold the key, release over a slice to pick it; a quick tap leaves the wheel open

function renderSettings() {
  const p = G.S.prefs;
  return `<h3 class="section">Performance</h3><ul class="list">
    <li class="row"><span class="grow"><b>RAM saver</b><small>On by default. Smaller drawing size, fewer things updated off screen, and less memory used. Turn it off only on a strong computer.</small></span><label class="switch"><input type="checkbox" data-pref="ramSaver" ${p.ramSaver ? 'checked' : ''}> ${p.ramSaver ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Battery saver</b><small>Off by default. Caps the game at 30 frames per second and turns off the night glow, so phones stay cooler.</small></span><label class="switch"><input type="checkbox" data-pref="batterySaver" ${p.batterySaver ? 'checked' : ''}> ${p.batterySaver ? 'On' : 'Off'}</label></li></ul>
    <p class="note">These are saved with this device's game. A change applies right away.</p>`;
}
function bindSettings(body) { body.onchange = e => { const k = e.target.dataset.pref; if (!k) return; G.setPref(k, e.target.checked); renderSheet(); }; }
