import { paintVenue, insideHtml, venueStaff } from './venue.js';
import { LEGENDS, legendKey } from './legendary-adversaries.js';
import { CATS, inventoryGroups, questRequirements, itemTags } from './inventory.js';
// DOM interface: title, crest creator, HUD, dialog, and sheet panels.
// The Phaser scene only draws the world; anything with text lives here.
import { houseText, houseJSON } from './exportkit.js';
import { vehiclePreview } from './vehart.js';
import { registerAnimal } from './v6people.js';
import { Archive } from './archive.js';
import { zipRead } from './zip.js';
import * as G from './state.js';
import { crestSVG, ICONS, SHAPES, FIELDS } from './crest.js';
import * as C from './controls.js';
import * as AU from './audius.js';
import { coverUri } from './musicart.js';
import { runCommand } from './terminal.js';
import { VERSION, VERSION_NAME, ARCHIVE, VERSIONS_URL } from './version.js';
import { weaponIconURL } from './textures.js';
import { itemIcon } from './itemart.js';
import * as Music from './music.js';
import * as Maps from './maps.js';
import * as WM from './worldmap.js';
import * as QC from './quest-compass.js';
import * as V from './viewport.js';
import { frame as v6frame } from '../sprite-studio/versions/v9/engine.js';
import { initPress, wireTabs, dialogOpen, dialogClose } from './royal.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (k, cls = '') => `<svg viewBox="0 0 100 100" class="${cls}" aria-hidden="true">${ICONS[k] || ''}</svg>`;
const fill = t => String(t).replace(/\{house\}/g, G.S?.house || '').replace(/\{charge\}/g, (chargeName() || '').toLowerCase());
const chargeName = () => G.D?.crest.charges.find(c => c.id === G.S?.crest.charge)?.name;

export const UI = {
  openRescue: id => openRescue(id),
  openMansion: () => openMansion(),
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
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;   // v0.46.36.8: the loading screen opens first, then the file is read with progress
    h.onImport(f, { title: true });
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

// ---------- Found Your House 2.0 (v0.28): one unified creator ----------
const miniShape = (id, c1 = '#d8d2c0') => `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="${SHAPES[id]}" fill="${c1}" stroke="#e8c15a" stroke-width="5"/></svg>`;
const miniField = (id, c1, c2) => `<svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="120" fill="${c1}"/>${(FIELDS[id] || FIELDS.plain)(c2)}</svg>`;
const label = id => id.replace(/-/g, ' ');
function runExport(kind, o) {
  const C = G.D.crest, base = `codemark-${String(o.house).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (kind === 'svg') return saveBlob(new Blob([crestSVG(o.crest, { size: 512, title: 'House ' + o.house })], { type: 'image/svg+xml' }), base + '-crest.svg');
  if (kind === 'txt') return saveBlob(new Blob([houseText(C, o)], { type: 'text/plain' }), base + '-house.txt');
  if (kind === 'json') return saveBlob(new Blob([houseJSON(C, o)], { type: 'application/json' }), base + '-profile.json');
  const img = new Image(), url = URL.createObjectURL(new Blob([crestSVG(o.crest, { size: 512, title: 'House ' + o.house })], { type: 'image/svg+xml' }));
  img.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; cv.getContext('2d').drawImage(img, 0, 0, 512, 512); URL.revokeObjectURL(url); cv.toBlob(b => saveBlob(b, base + '-crest.png')); };
  img.src = url;
}
function saveBlob(b, name) { const a = document.createElement('a'), url = URL.createObjectURL(b); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast('Saved ' + name, 'good'); }
export function showCreator(onDone) {
  const C = G.D.crest, LD = G.lookData();
  $('title').hidden = true; $('creator').hidden = false;
  $('lnkLatest').href = ARCHIVE ? VERSIONS_URL + '../' : './'; $('lnkLatest').textContent = ARCHIVE ? 'Play latest version' : `Play latest version ${VERSION}`;
  $('lnkVersions').href = VERSIONS_URL;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const crest = { shape: 'heater', division: 'per-pale', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
  const look = { gender: 'male', hairstyle: '', hair: '', skin: '', body: '', headwear: '' };
  let q = '', cat = 'Classic';   // Classic = the original eight, in line first; the other tags are the categories
  const bind = (el, fn) => { $(el).onclick = e => { const b = e.target.closest('button'); if (b) fn(b.dataset.v); }; };
  const dot = t => `<button type="button" data-v="${t.hex}" title="${t.name}" aria-label="${t.name}" style="background:${t.hex}" aria-pressed="false"></button>`;
  const swatch = (el, key) => { $(el).innerHTML = C.tinctures.map(t => dot(t).replace('aria-pressed="false"', `aria-pressed="${crest[key] === t.hex}"`)).join(''); bind(el, v => { crest[key] = v; render(); }); };
  function drawChar() {
    const rec = G.heroRecipeFor(look, crest, $('fHero').value || 'Hero'), cv = $('charPreview'); if (!rec) return;
    try { const src = v6frame(rec, 'idle', 0), x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, cv.width, cv.height); } catch (e) { console.warn('preview failed', e); }
  }
  const symBtn = c => `<button type="button" data-v="${c.id}" title="${c.emoji ? c.emoji + ' ' : ''}${c.name}" aria-label="${c.name}" aria-pressed="${crest.charge === c.id}">${icon(c.id)}</button>`;
  function drawSymbols() {
    const tags = ['Classic', 'All', ...C.categories];
    $('optCat').innerHTML = tags.map(v => `<button type="button" data-v="${v}" aria-pressed="${cat === v}">${v}</button>`).join('');
    const hit = c => (cat === 'All' || cat === 'Classic' ? true : c.cat === cat) && (!q || (c.name + ' ' + c.tags.join(' ') + ' ' + c.cat).toLowerCase().includes(q));
    let list = (cat === 'Classic' && !q ? C.charges.slice(0, 8) : C.charges.filter(hit));
    const picked = C.charges.find(c => c.id === crest.charge); if (picked && !list.includes(picked) && !q) list = [picked, ...list];
    $('optCharge').innerHTML = list.map(symBtn).join('') || '<p class="fyh-label">No symbols match.</p>';
    $('symCount').textContent = `${list.length} of ${C.charges.length} symbols`;
  }
  function lookRows() {
    const g = look.gender, row = (k, label, vals, fmt) => `<p class="fyh-label">${label}</p><div class="chips" data-look="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${(look[k] || '') === v}">${fmt(v)}</button>`).join('')}</div>`;
    const sw = (k, label, vals) => `<p class="fyh-label">${label}</p><div class="swatches" data-look="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-label="${label} ${v}" style="background:${v}" aria-pressed="${look[k] === v}"></button>`).join('')}</div>`;
    $('optLook').innerHTML = row('hairstyle', 'Hair style', ['', ...LD.hairstyles[g]], v => v || 'Default') + sw('hair', 'Hair colour', LD.hair) + sw('skin', 'Skin tone', LD.skin) + row('body', 'Build', ['', ...LD.bodies[g]], v => v || 'Default') + row('headwear', 'Headwear', LD.headwear, v => v);
  }
  function render() {
    const tile = (v, svg, key) => `<button type="button" class="tile" data-v="${v}" aria-pressed="${crest[key] === v}" title="${label(v)}">${svg}<span>${label(v)}</span></button>`;
    $('optShape').innerHTML = C.shapes.map(v => tile(v, miniShape(v, crest.c1), 'shape')).join(''); bind('optShape', v => { crest.shape = v; render(); });
    $('optDivision').innerHTML = C.divisions.map(v => tile(v, miniField(v, crest.c1, crest.c2), 'division')).join(''); bind('optDivision', v => { crest.division = v; render(); });
    swatch('optC1', 'c1'); swatch('optC2', 'c2');
    drawSymbols(); bind('optCharge', v => { crest.charge = v; render(); }); bind('optCat', v => { cat = v; drawSymbols(); });
    $('optGender').innerHTML = ['male', 'female'].map(v => `<button type="button" data-v="${v}" aria-pressed="${look.gender === v}">${v === 'male' ? 'Male' : 'Female'}</button>`).join('');
    lookRows();
    $('crestPreview').innerHTML = crestSVG(crest, { size: 240, title: 'Your crest' });
    const t = h => C.tinctures.find(x => x.hex === h)?.name || '';
    const ch = C.charges.find(c => c.id === crest.charge).name;
    $('crestHouse').textContent = `House ${$('fHouse').value.trim() || 'Nameless'}`;
    $('crestBlazon').textContent = crest.division === 'plain'
      ? `${t(crest.c1)}, a ${ch.toLowerCase()}.`
      : `${t(crest.c1)} and ${t(crest.c2).toLowerCase()}, ${label(crest.division)}, a ${ch.toLowerCase()}.`;
    drawChar();
  }
  bind('optGender', v => { Object.assign(look, { gender: v, hairstyle: '', body: '', headwear: '' }); render(); });
  $('optLook').onclick = e => { const b = e.target.closest('button'), w = b && b.closest('[data-look]'); if (!b || !w) return; look[w.dataset.look] = b.dataset.v; lookRows(); drawChar(); };
  $('symSearch').oninput = e => { q = e.target.value.trim().toLowerCase(); if (q && cat === 'Classic') cat = 'All'; drawSymbols(); };
  $('exportRow').onclick = e => { const b = e.target.closest('button'); if (b) runExport(b.dataset.v || b.dataset.x, { house: $('fHouse').value.trim() || 'Nameless', hero: $('fHero').value.trim() || 'Hero', crest, look }); };
  $('fHouse').oninput = () => { $('crestHouse').textContent = `House ${$('fHouse').value.trim() || 'Nameless'}`; };
  $('fHero').oninput = () => drawChar();
  $('btnRandom').onclick = () => {   // never touches the names or the city
    crest.shape = pick(C.shapes); crest.division = pick(C.divisions); crest.charge = pick(C.charges).id;
    crest.c1 = pick(C.tinctures).hex; do { crest.c2 = pick(C.tinctures).hex; } while (crest.c2 === crest.c1);
    render();
  };
  $('creatorForm').onsubmit = e => {
    e.preventDefault();
    const house = $('fHouse').value.trim() || 'Nameless', hero = $('fHero').value.trim() || 'Wanderer';
    $('creator').hidden = true;
    onDone(house, hero, { ...crest }, $('fOrigin').value, { ...look });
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
    k.innerHTML = '<button type="button" class="cab-tab" data-cab="toggle" aria-expanded="true"><span class="cab-ico" aria-hidden="true">&#9000;</span><span class="cab-lbl">Shortcuts</span></button><span class="cab-body" id="cabBody"></span><button type="button" class="cab-x" data-cab="min" aria-label="Minimize shortcuts">&minus;</button><button type="button" class="cab-x" data-cab="closed" aria-label="Close shortcuts (reopen in System, Settings)">&times;</button>';
    k.onclick = e => { const b = e.target.closest('[data-cab]'); if (!b) return; const v = b.dataset.cab; G.setCabinet(v === 'toggle' ? (G.cabinetMode() === 'open' ? 'min' : 'open') : v); refreshHint(); };
    $('hud').appendChild(k);
  }
  refreshHint(); applyRoyalStyle(); G.checkLore(); setInterval(() => { if (G.S) G.checkLore(); }, 2500);
  initPress(); $('toasts').setAttribute('role', 'status');
  $('btnMenu').onclick = () => { if (matchMedia('(max-width:640px)').matches) toggleQuick(); else openMenu('skills'); };
  document.addEventListener('pointerdown', e => { if (!$('quickMenu').hidden && !e.target.closest('#quickMenu,#btnMenu')) closeQuick(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('quickMenu').hidden) { closeQuick(); $('btnMenu').focus(); } });
  $('btnSave').onclick = () => openMenu('save');
  $('btnTerm').onclick = () => openMenu('terminal');
  $('btnPhone').onclick = () => openMenu('phone');
  $('btnBoat').onclick = () => UI.handlers.onBoat && UI.handlers.onBoat();
  $('sheetSave').onclick = () => openMenu('save');
  $('hudCrest').onclick = () => openMenu('crest');
  document.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => openMenu(b.dataset.tab); });
  $('btnAction').onclick = () => UI.onAction && UI.onAction();
  { const c = $('btnCombat'); if (c) { const on = e => { e.preventDefault(); UI.combatHeld = true; UI.onCombat && UI.onCombat(); }, off = () => { UI.combatHeld = false; }; c.addEventListener('pointerdown', on); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(t, off); } }   // v0.26.4.1: tap swings, hold keeps swinging
  $('btnCast').onclick = () => UI.onCast && UI.onCast();
  $('btnRod').onclick = () => UI.handlers.onRod && UI.handlers.onRod();
  { const h = $('btnHunt'); if (h) h.onclick = () => UI.handlers.onHunt && UI.handlers.onHunt(); const c2 = $('btnChop'); if (c2) c2.onclick = () => UI.handlers.onChop && UI.handlers.onChop(); const sw = $('btnSwim'); if (sw) sw.onclick = () => UI.handlers.onSwim && UI.handlers.onSwim(); }   // v0.44: the Hunt button
  $('btnCamp').onclick = () => UI.handlers.onCamp && UI.handlers.onCamp();   // v0.44: the camp button (a fireplace) at the top left   // v0.43.3: fish from the water, with the fishing rod
  $('btnWeapon').onclick = () => openWheel();
  document.querySelectorAll('[data-qi]').forEach(b => { b.onclick = () => openMenu(b.dataset.qi); });   // v0.12.7: backpack, weapons, magic
  $('btnRide').onclick = () => (UI.onHorse || UI.onRide)();
  $('btnMap').onclick = () => openMapChooser();
  $('btnQuestCompass').onclick = () => openQuestCompass(); refreshCompassButton();
  $('questCompassGuide').onclick = () => openQuestCompass();
  { const r = $('compassRibbon'); let t = null, held = false;   // v0.35: tapping the compass works like the Locate pin (guide me, or stop); hold it for the Quest Compass
    r.onpointerdown = e => { held = false; clearTimeout(t); t = setTimeout(() => { held = true; openQuestCompass(); }, 500); };
    r.onpointerup = () => { clearTimeout(t); if (!held) locateBest(); held = false; }; r.onpointercancel = () => clearTimeout(t); r.onclick = null;
    r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); locateBest(); } }; }
  wireLocateButton(); { const tt = $('questTrack'); if (tt) tt.addEventListener('click', e => { if (e.target.closest('[data-qtx]')) { e.stopPropagation(); dismissedQuest = lastQuestHtml; refreshQuest(); refreshCompassGuide(); return; } const b = e.target.closest('[data-locate]'); if (b) { e.stopPropagation(); locate(b.dataset.locate); } }); }
  $('btnVehicle').onclick = () => { if (G.vehRiding()) { toast(G.vehDismount().msg, 'good'); refreshHud(); } else openMenu('vehicle'); };
  if ($('btnTransport')) $('btnTransport').onclick = () => openTransporter(); $('btnDog').onclick = () => UI.onDog && UI.onDog(); $('btnCat').onclick = () => UI.onCat && UI.onCat(); $('btnEagle').onclick = () => UI.onEagle && UI.onEagle(); if ($('btnFish')) $('btnFish').onclick = () => UI.onFish && UI.onFish();
  if (!window.__spellTimer) window.__spellTimer = setInterval(() => { if (G.S && !$('hud').hidden) { refreshSpellBar(); refreshCastBtn(); } }, 300);
  G.on(t => { if (t === 'spell' || t === 'load') refreshSpellBar(); });
  $('sheetClose').onclick = closeSheet;
  $('sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
  $('dialog').onclick = () => advanceDialog();
  setupJoystick(); wireMusicPad(); Music.arm();
  refreshHud();
}
export function setSeaChip(z, note = '') {   // v0.28.4: where you are on the water, and how hard it bites
  const el = $('hudSea'); if (!el) return;
  if (!z) { el.hidden = true; return; }
  el.hidden = false; el.dataset.level = z.level; $('seaName').textContent = z.name;
  const hz = G.seaHazardNames(z); $('seaLevel').textContent = `${'●'.repeat(z.level)}${'○'.repeat(3 - z.level)} ${z.levelName}${hz ? ' · ' + hz : ''}${note ? ' · ' + note : ''}`;   // v0.45.1: hazards in the chip
}
export function refreshHud() {
  const S = G.S; if (!S) return;
  $('hudCrest').innerHTML = crestSVG(S.crest, { size: 44 });
  $('hudHouse').textContent = 'House ' + S.house;
  $('hpBar').style.width = (100 * S.hp / S.maxHp) + '%';
  $('hpText').textContent = `${Math.ceil(S.hp)} / ${S.maxHp}`;
  $('hudGold').textContent = S.gold + ' gold';
  $('btnTerm').hidden = $('btnPhone').hidden = !G.hasJumpDrive();   // the JumpDrive wakes both
  refreshWeaponIcon();
  refreshLocateButton();
  { const p = G.S.prefs || {}; $('btnCombat').hidden = !p.combatButton; document.body.classList.toggle('has-combat', !!p.combatButton); document.body.classList.toggle('lefty', !!p.leftHanded); }   // v0.26.4.1
  { const tb = $('btnTransport'); if (tb) tb.hidden = !(G.S.prefs?.transportButton !== false && G.transporterOwned()); }   // v0.39.3
  { for (const [id, act] of [['btnHunt', 'hunt'], ['btnChop', 'chop']]) { const b = $('btnHunt') && $(id); if (b) { const k = C.keyLabel(G.S.controls?.keys?.[act]); b.dataset.key = k === 'None' ? '' : k; b.title = (act === 'hunt' ? 'Hunt' : 'Chop trees') + (k === 'None' ? '' : ' (' + k + ')'); b.setAttribute('aria-label', b.title); } } }   // v0.44.7: key hints follow your key settings
  { const cb = $('btnCamp'); if (cb) cb.hidden = !(G.campingOn() && G.hasCampKit() && G.S.prefs?.campButton !== false); }   // v0.44
  { const vb = $('btnVehicle'); if (vb) { vb.hidden = !(G.S.prefs?.vehicleButton && G.vehOwned().length); vb.classList.toggle('on', G.vehRiding()); } }
  { const r = $('btnRide'); if (r) { r.hidden = false; r.classList.toggle('on', !!G.S.mounts?.riding); r.setAttribute('aria-pressed', !!G.S.mounts?.riding); }
    for (const [k, id] of [['dog', 'btnDog'], ['cat', 'btnCat'], ['eagle', 'btnEagle'], ['fish', 'btnFish']]) { const d = $(id); if (d) { d.hidden = (k === 'fish' && !G.fishOn()) || G.S.pets?.buttons?.[k] === false || (k !== 'dog' && !G.S.pets?.buttons?.[k]); d.classList.toggle('on', !!G.petOutId(k)); } } }
  refreshClock();
  refreshMana();
  refreshQuest();
}
// v0.12.8: quick spell buttons. Tap to cast; the dark fill shows the cooldown and the small number is the mana cost.
export function refreshSpellBar() {
  const bar = $('spellBar'), S = G.S; if (!bar || !S) return;
  const sp = G.spellSlots(), any = S.magic.known.length > 0; bar.hidden = !any; if (!any) { bar.innerHTML = ''; bar.dataset.sig = ''; return; }
  const sc = Object.fromEntries(G.D.magic.schools.map(s => [s.id, s.color])), now = Date.now(), btns = !!S.prefs.spellButtons, sig = (btns ? sp.map(x => x ? x.id : '-').join(',') : 'wheel') + G.D.controls.actions.length;
  if (bar.dataset.sig !== sig) {
    bar.dataset.sig = sig;
    bar.innerHTML = (btns ? sp : []).map((x, i) => x ? `<button class="sb" data-slot="${i}" style="--c:${sc[x.school] || '#fff'}" aria-label="Cast ${esc(x.name)} (key ${i + 1})" title="${esc(x.name)} (${i + 1})"><b>${esc(x.name.split(' ').filter(w => !/^(of|the|a)$/i.test(w)).map(w => w[0]).slice(0, 2).join('').toUpperCase())}</b><small>${x.mana}</small><i class="cd"></i></button>` : '').join('') + `<button class="sb wheelb" data-wheel aria-label="Magic wheel (${esc(C.keyLabel(S.controls.keys.spellwheel) || 'U')})" title="Magic wheel"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.200" fill="currentColor"/><path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4" stroke="currentColor" stroke-width="2"/></svg></button>`;
    bar.onclick = e => { if (e.target.closest('[data-wheel]')) return openSpellWheel(); const b = e.target.closest('[data-slot]'); if (b && UI.onCastSlot) UI.onCastSlot(+b.dataset.slot); };
    bar.onpointerdown = e => e.stopPropagation();
  }
  if (S.prefs.spellButtons) bar.querySelectorAll('.sb[data-slot]').forEach(b => { const x = sp[+b.dataset.slot], left = Math.max(0, (S.magic.cooldownUntil[x.id] || 0) - now), pct = left ? Math.min(100, 100 * left / (x.cooldown * 1000)) : 0;
    b.querySelector('.cd').style.height = pct + '%'; b.classList.toggle('low', S.mana < x.mana); });
}
export function refreshMana() {
  refreshSpellBar();
  const b = $('btnCast'), S = G.S; if (!b || !S) return;
  b.hidden = !S.magic.known.length || !S.flags.jumpDrive;
  $('manaTxt').textContent = Math.floor(S.mana);
  refreshCastBtn();
}
// v0.12.9: the cast button shows your Z spell. Red magic is fire (the default), white is a light sparkle, black is a diamond;
// a few spells get their own icon. For a moment after any cast it shows the spell you used, pulses, and fills dark while it cools down.
const CAST_ICONS = {
  fire: ['#ffb36a', '<path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z" fill="currentColor"/>'],
  spark: ['#fff6cf', '<path d="M12 2l2.200 7.800L22 12l-7.800 2.200L12 22l-2.200-7.800L2 12l7.800-2.200z" fill="currentColor"/><circle cx="19" cy="5" r="1.600" fill="currentColor"/>'],
  diamond: ['#b48be0', '<path d="M12 2l8 10-8 10-8-10z" fill="#1c1228" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 6l4 6-4 6-4-6z" fill="currentColor" opacity=".55"/>'],
  ice: ['#bfe9ff', '<path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'],
  water: ['#6ab8ff', '<path d="M12 2c4 5 7 8.500 7 12a7 7 0 0 1-14 0c0-3.500 3-7 7-12z" fill="currentColor"/>'],
  bolt: ['#ffe46a', '<path d="M14 2L5 13.500h6L9 22l10-12.500h-6z" fill="currentColor"/>'],
  steel: ['#cfd6de', '<path d="M12 2l3 3v10l-3 3-3-3V5z M9 18h6v2H9z" fill="currentColor"/>'],
  heal: ['#8be08b', '<path d="M9.500 3h5v6.500H21v5h-6.500V21h-5v-6.500H3v-5h6.500z" fill="currentColor"/>'],
  tech: ['#6ad0e8', '<rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M9 9h6v6H9zM2 9h3M2 15h3M19 9h3M19 15h3" stroke="currentColor" stroke-width="2"/>'],
};
function castIconKind(sp) {
  if (!sp) return 'fire';
  if (sp.heal) return 'heal'; if (sp.id === 'red.iceshot') return 'ice'; if (sp.barrier) return 'water'; if (sp.zap) return 'bolt'; if (sp.steel) return 'steel';
  return { white: 'spark', black: 'diamond', tech: 'tech' }[sp.school] || 'fire';
}
const castSeen = {}; let castFlash = { id: null, until: 0 };
function refreshCastBtn() {
  const b = $('btnCast'), S = G.S; if (!b || !S || b.hidden) return;
  const now = Date.now(), cu = S.magic.cooldownUntil;
  for (const id of Object.keys(cu)) { if ((cu[id] || 0) > (castSeen[id] || 0) && cu[id] > now) { if (castSeen[id] !== undefined) { castFlash = { id, until: now + 1300 }; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); } } castSeen[id] = cu[id] || 0; }
  const act = G.spell(S.magic.known.includes(S.magic.active) ? S.magic.active : S.magic.known[0]), shown = castFlash.until > now ? G.spell(castFlash.id) : act;
  const kind = castIconKind(shown), sig = kind + (shown ? shown.id : '');
  if (b.dataset.sig !== sig) {
    b.dataset.sig = sig; const [col, svg] = CAST_ICONS[kind]; b.style.setProperty('--ic', col);
    b.querySelector('svg').outerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${svg}</svg>`;
    b.setAttribute('aria-label', `Cast ${shown ? shown.name : 'spell'}`);
  }
  const x = act, left = x ? Math.max(0, (cu[x.id] || 0) - now) : 0;
  b.style.setProperty('--cd', (left && x ? Math.min(100, 100 * left / (x.cooldown * 1000)) : 0) + '%');
  b.classList.toggle('low', !!x && S.mana < x.mana);
}
// v0.47.0.4 one pad for both sources: what is shown comes from the source that is actually sounding
const gameCover = t => coverUri(t, G.D.music.collections);
const mpMode = () => G.audiusOn() && AU.loaded() ? 'audius' : 'game';
const PLAYSVG = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 4.500l13 7.500-13 7.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', PAUSESVG = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>', STOPSVG = '<svg viewBox="0 0 24 24" width="16" height="16"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
const ICON_NOTES = '<svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M212.92,17.69a8,8,0,0,0-6.86-1.45l-128,32A8,8,0,0,0,72,56V166.08A36,36,0,1,0,88,196V110.25l112-28v51.83A36,36,0,1,0,216,164V24A8,8,0,0,0,212.92,17.69ZM52,216a20,20,0,1,1,20-20A20,20,0,0,1,52,216ZM88,93.75V62.25l112-28v31.5ZM180,184a20,20,0,1,1,20-20A20,20,0,0,1,180,184Z"/></svg>', ICON_CARET = '<svg viewBox="0 0 256 256" width="9" height="9" fill="currentColor" aria-hidden="true"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"/></svg>', ICON_CHECK = '<svg viewBox="0 0 256 256" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/></svg>';   // Phosphor Icons, MIT
export function refreshMusicPad() {
  if (!G.S) return; const m = G.S.music, on = m.on && G.S.audio.soundtrack !== false, l = G.S.familiar.lamp, t = Music.current();
  const pl = $('mpPlay'); if (!pl) return; const au = mpMode() === 'audius', now = AU.st.now, pad = $('musicPad');
  pad.classList.toggle('au', au); pad.classList.toggle('au-on', G.audiusOn());
  const curA = au ? (AU.current() || now) : null, art = $('mpArt'), cov = au ? (curA?.thumb || curA?.art) : gameCover(t), sig = (au ? 'a' + (curA?.id || '') : 'g' + (t?.id || ''));
  if (art.dataset.sig !== sig) { art.dataset.sig = sig; art.innerHTML = cov ? `<img src="${esc(cov)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '\u266b'; }
  if (au) {
    const cur = AU.current() || now, busy = AU.st.loading && !AU.st.playing;
    pl.innerHTML = AU.st.playing ? PAUSESVG : PLAYSVG; pl.setAttribute('aria-label', AU.st.playing ? 'Pause' : 'Play'); pl.classList.remove('off'); pl.classList.toggle('live', AU.st.playing); pl.classList.toggle('busy', busy);
    $('mpName').textContent = cur?.title || 'Audius'; $('mpSub').textContent = `${cur?.artist || (cur?.sub || '').split(' \u00b7 ')[0] || ''} \u00b7 Audius`.replace(/^ \u00b7 /, '');
    $('musicPad').style.setProperty('--prog', AU.st.dur ? (100 * AU.st.pos / AU.st.dur).toFixed(1) + '%' : '0%');
    $('musicPad').title = `${AU.st.playing ? 'Playing' : 'Paused'}: ${cur?.title || ''}. Tap the title to open the Music tab.`;
  } else {
    pl.innerHTML = on ? PAUSESVG : PLAYSVG; pl.setAttribute('aria-label', 'Pause or play music'); pl.classList.toggle('off', !on); pl.classList.remove('live');
    $('mpName').textContent = t ? t.name : ''; $('mpSub').textContent = t ? `${t.collection || 'CODEMARK'} · Game`.replace(/^/, '') : ''; $('musicPad').style.setProperty('--prog', '0%');
    $('musicPad').title = t ? `Now playing: ${t.name} (${t.mood})` : '';
  }
  $('mpPrev').hidden = $('mpNext').hidden = false; $('mpPrev').disabled = $('mpNext').disabled = au && AU.st.queue.length < 2; $('mpLamp').classList.toggle('on', l?.on !== false);
  const sw = $('mpSrc'); sw.hidden = !G.audiusAvailable(); if (!sw.dataset.ic) { sw.dataset.ic = 1; sw.innerHTML = ICON_NOTES + ICON_CARET; } sw.title = 'Choose music source'; sw.setAttribute('aria-haspopup', 'true'); sw.setAttribute('aria-label', `Choose music source. Current source: ${au ? 'Audius' : 'Game soundtrack'}`);
}
// v0.47.2.1 the music source selector: one button, a labelled menu, never a silent switch
let srcToken = 0;
export function chooseSource(src) {   // game or audius; the same source is a no-op; late work from an older choice is ignored
  const cur = mpMode(); if (src === cur) return false; const tok = ++srcToken;
  if (src === 'game') { audiusStop(); G.setAudiusSource('game'); }
  else { if (!G.audiusOn()) return false; G.setAudiusSource('audius'); const last = G.S.audius?.last; if (last && tok === srcToken) audiusStart(last); else if (!last) openTab('music'); }
  refreshMusicPad(); return true;
}
function closeSourceMenu(back = true) { const m = $('mpSrcMenu'); if (!m) return; const trig = m._trig; m.remove(); document.removeEventListener('pointerdown', m._out, true); document.removeEventListener('keydown', m._key, true); if (back && trig) trig.focus(); trig?.setAttribute('aria-expanded', 'false'); }
function openSourceMenu(trig) {
  if ($('mpSrcMenu')) return closeSourceMenu(); const au = G.audiusOn(), cur = mpMode(), phone = window.innerWidth <= 640;
  const m = document.createElement('div'); m.id = 'mpSrcMenu'; m.className = 'mp-menu' + (phone ? ' sheet' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Music source'); m._trig = trig;
  const row = (id, name, sub, on, dis) => `<button role="radio" aria-checked="${on}" data-src="${id}" class="mp-opt${on ? ' on' : ''}" ${dis ? 'disabled' : ''}><span class="grow"><b>${name}</b><small>${sub}</small></span>${on ? ICON_CHECK : ''}</button>`;
  m.innerHTML = `<h3>Music source</h3><div role="radiogroup" aria-label="Music source">${row('game', 'Game soundtrack', 'Contextual music from CODEMARK.', cur === 'game')}${au ? row('audius', 'Audius', 'Your Audius music and queue.', cur === 'audius') : `<div class="mp-opt off"><span class="grow"><b>Audius</b><small>Optional independent music. Nothing is contacted until you turn it on.</small></span><button data-src="enable" class="primary">Enable Audius</button></div>`}</div><button class="mp-more" data-src="more">More music settings</button>`;
  document.body.appendChild(m); trig.setAttribute('aria-expanded', 'true');
  if (!phone) { const r = trig.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px'; }
  const items = () => [...m.querySelectorAll('[role=radio]:not([disabled])')];
  m.onclick = e => { const b = e.target.closest('[data-src]'); if (!b) return; const s = b.dataset.src;
    if (s === 'enable') { G.preferAddon('audius-music', true); toast('Audius Music Player is on. Choose it from this menu.', 'good'); closeSourceMenu(false); refreshMusicPad(); openSourceMenu(trig); return; }
    if (s === 'more') { closeSourceMenu(false); openTab('music'); return; }
    chooseSource(s); closeSourceMenu(); };
  m._out = e => { if (!m.contains(e.target) && e.target !== trig && !trig.contains(e.target)) closeSourceMenu(false); };
  m._key = e => { if (e.key === 'Escape') { e.preventDefault(); closeSourceMenu(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const it = items(), i = it.indexOf(document.activeElement); e.preventDefault(); it[(i + (e.key === 'ArrowDown' ? 1 : it.length - 1)) % it.length]?.focus(); } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.matches?.('[role=radio]')) { e.preventDefault(); document.activeElement.click(); } };
  document.addEventListener('pointerdown', m._out, true); document.addEventListener('keydown', m._key, true);
  (m.querySelector('[role=radio].on') || m.querySelector('button'))?.focus();
}
export function wireMusicPad() {
  const q = id => $(id); if (!q('mpPlay')) return;
  q('mpPlay').onclick = () => { if (mpMode() === 'audius') AU.toggle(); else Music.toggle(); }; q('mpNext').onclick = () => { if (mpMode() === 'audius') AU.next(); else Music.next(); }; q('mpPrev').onclick = () => { if (mpMode() === 'audius') AU.prev(); else Music.prev(); };
  q('mpLamp').onclick = () => { const on = G.lampToggle(); toast(on ? 'Lumen: light on' : 'Lumen: light off'); refreshMusicPad(); };
  q('mpArt').onclick = q('mpInfo').onclick = () => openTab('music');
  q('mpSrc').onclick = e => { e.stopPropagation(); openSourceMenu(q('mpSrc')); };
  let lastTick = 0, sig = ''; AU.onState(() => {   // progress arrives about four times a second: the pad needs it about once, the open Music tab updates its own bar in place
    const n = Date.now(), s2 = `${AU.st.qi}|${AU.st.playing}|${AU.st.loading}|${AU.st.playErr}|${AU.st.now?.id}`;
    if (s2 !== sig) { sig = s2; refreshMusicPad(); if (document.getElementById('auPlayer')) renderSheet(); return; }
    const pos = document.querySelector('[data-au-pos]'); if (pos) { const sk = document.querySelector('[data-au-seek]'); pos.textContent = fmtTime(AU.st.pos); if (sk && document.activeElement !== sk) { sk.max = Math.max(1, Math.floor(AU.st.dur)); sk.value = Math.floor(AU.st.pos); sk.style.setProperty('--p', AU.st.dur ? (100 * AU.st.pos / AU.st.dur) + '%' : '0%'); } const du = document.querySelector('[data-au-dur]'); if (du) du.textContent = fmtTime(AU.st.dur); }
    if (n - lastTick > 900) { lastTick = n; refreshMusicPad(); } });
  for (const b of document.querySelectorAll('.mp-btn,.mp-art,.mp-info')) b.addEventListener('pointerdown', e => e.stopPropagation());
  G.on(t => { if (t === 'music' || t === 'inv' || t === 'load' || t === 'addon-settings') refreshMusicPad(); });
G.on(t => { if ((t === 'addon-settings' || t === 'load') && AU.loaded() && !G.audiusOn()) audiusStop(); });
G.on((t, i) => { if (t === 'gift' && i?.text) toast(i.text, 'gold big'); });
G.on((t, i) => { if (t === 'talent' && i) toast(`${i.name} awakens a talent: ${i.talent}. ${i.text}`, 'gold big'); });   // v0.47.13   // v0.47.8 a follower's gift   // turning the AddOn off (or loading another save) stops the stream and gives the soundtrack back
  refreshMusicPad();
}
export function refreshClock() { $('hudClock').innerHTML = `<span class="d">Day ${G.S.time.day}</span>${G.clock()}`; }
let dismissedQuest = null, lastQuestHtml = null;
export function refreshQuest() {
  const el = $('questTrackText'); if (!el || !G.S) return;
  const live = G.D.quests.quests.filter(q => G.S.quests[q.id] && !G.S.quests[q.id].done), list = !!G.S.prefs?.questList, pin = id => locatePin(id);
  const active = list ? null : live[0];
  // v0.15.4: open rescue jobs show here too
  const jobItems = Object.entries(G.S.rescues || {}).filter(([, st]) => st.state === 'active').map(([id]) => {
    const r = G.rescueDef(id), left = G.captorsLeft(id);
    return { id: 'rescue:' + id, title: r.title, text: left ? `${left} captor${left > 1 ? 's' : ''} left to deal with` : `The way is clear. Free ${G.npcInfo(r.hostage).name.split(' ')[0]}.` };
  });
  const jobs = jobItems.map(j => `<b>${esc(j.title)}${pin(j.id)}</b>${esc(j.text)}`);
  el.hidden = !live.length && !jobItems.length;
  let html;
  if (list) {   // v0.26.2: numbered list, quest names always visible (Settings > Navigation)
    const items = [...live.map(q => ({ id: 'quest:' + q.id, title: q.title, text: q.steps[G.S.quests[q.id].step]?.text || 'Objective needs review' })), ...jobItems];
    html = `<ol class="qlist">${items.map((it, i) => `<li><span class="qn">${i + 1}.</span><span class="qb"><b>${esc(it.title)}</b>${esc(it.text)}</span>${pin(it.id)}</li>`).join('')}</ol>`;
  } else html = (active ? `<b>${esc(active.title)}${pin('quest:' + active.id)}</b>${esc(active.steps[G.S.quests[active.id].step]?.text || 'Objective needs review')}` : '') + jobs.join('');
  // v0.26.4.1: a small grey x hides the tracker until the objective changes
  lastQuestHtml = html;
  if (html && dismissedQuest === html) el.hidden = true;
  if (html && !el.hidden) html += '<button class="qt-x" data-qtx type="button" aria-label="Dismiss quest tracker" title="Dismiss">×</button>';
  if(el.innerHTML!==html)el.innerHTML=html;
  refreshCompassGuide();
}
let lastAction = null, actionBtn = null;
export function setAction(label) {   // v0.23.5.6: the target scan calls this every 80 ms, so only touch the page when the label changes (no needless layout near doors and signs)
  const l = label || null; if (l === lastAction && actionBtn) return; lastAction = l;
  const b = actionBtn = $('btnAction');
  b.disabled = !l; (b.querySelector('.lbl') || b).textContent = l || 'Act';
}
export function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg;
  $('toasts').appendChild(t);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
  setTimeout(() => t.remove(), kind.includes('big') ? 4200 : 2400);
}
// v0.21.1: follower and companion chatter appears like movie subtitles: black box, bright text, short, gone in a few seconds.
// v0.21.2: the text colour and font are the player's choice (Settings > Subtitles); Lumen and the Salt-Knight are companions.
// v0.21.3: ten Google Fonts (Inter first and the default); the same list also sets the menu text font. The Terminal keeps its own mono font.
let subFontsLoaded = false;
export function loadSubFonts() {   // the ten Google Fonts, fetched only when someone picks one or opens the settings
  if (subFontsLoaded || typeof document === 'undefined') return; subFontsLoaded = true;
  const fams = (G.SUBS().fonts || []).filter(f => f.google).map(f => 'family=' + f.google).join('&'); if (!fams) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?${fams}&display=swap`; document.head.appendChild(l);
}
export function applyUiFont() {   // v0.21.3: menu and screen text font (Inter unless the player picked another); Cinzel headings and the Terminal stay as they are
  if (typeof document === 'undefined' || !G.S) return; const f = G.uiFont(); if (f.google) loadSubFonts();
  document.documentElement.style.setProperty('--ui-ff', `'${f.family}', Inter, system-ui, sans-serif`);
}
G.on(t => { if (t === 'subs' || t === 'load') { applyUiFont(); const b = $('subs'); if (b && G.S) styleSubs(b); } });
function styleSubs(box) {
  const f = G.subFont('follower'), c = G.subFont('companion'); if (f.google || c.google) loadSubFonts();
  box.style.setProperty('--sub-sz', G.subSize()); box.classList.toggle('top', G.subPlace() === 'top');
  box.style.setProperty('--sub-fc', G.subColor('follower')); box.style.setProperty('--sub-cc', G.subColor('companion'));
  box.style.setProperty('--sub-ff', `'${f.family}', Inter, sans-serif`); box.style.setProperty('--sub-fs', f.scale || 1);
  box.style.setProperty('--sub-cf', `'${c.family}', Inter, sans-serif`); box.style.setProperty('--sub-cs', c.scale || 1);
}
export function subtitle(name, text, opts = {}) {
  const box = $('subs'); if (!box || !text) return;
  styleSubs(box);
  const el = document.createElement('div'); el.className = 'sub' + (opts.kind === 'companion' ? ' companion' : '');
  if (name) { const b = document.createElement('b'); b.textContent = name + ': '; el.appendChild(b); }
  el.appendChild(document.createTextNode(text)); box.appendChild(el);
  while (box.children.length > 2) box.firstChild.remove();
  const ms = Math.round(Math.min(8000, Math.max(3200, 2400 + text.length * 45, opts.ms || 0)) * G.subTime());   // v0.21.5: short, normal or long
  setTimeout(() => el.classList.add('out'), ms - 450); setTimeout(() => el.remove(), ms);
}
export function lumen(msg, ms = 5200, force = false) {
  if (!force && G.S?.companions && (G.S.companions.lumen?.talk || 'often') !== 'often') return;   // v0.14.5: Companions > Lumen > chatter
  subtitle('Lumen', msg, { kind: 'companion', ms });   // v0.21.2: Lumen speaks in the same subtitle format, in his own light yellow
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
// v0.16.1: a dialog line with a Yes and a No (Nissa's promise, her tips)
export function ask(name, text, onYes, onNo, yes = 'Yes', no = 'Not yet') {
  dlg = { lines: [[fill(name), fill(text)]], i: 0, choice: true };
  const d = $('dialog'); d.hidden = false; showLine();
  let box = $('dlgChoices'); if (!box) { box = document.createElement('div'); box.id = 'dlgChoices'; box.className = 'dlg-choices'; d.appendChild(box); }
  box.hidden = false; box.innerHTML = `<button class="primary" data-y="1">${esc(yes)}</button><button class="ghost" data-y="0">${esc(no)}</button>`;
  d.querySelector('.dlg-next').hidden = true;
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); dlg = null; d.hidden = true; box.hidden = true; d.querySelector('.dlg-next').hidden = false; (b.dataset.y === '1' ? onYes : onNo)?.(); };
}
// A dialog line with several buttons (Nissa's dream). options: [{ id, label }]; onPick gets the id
export function choose(name, text, options, onPick) {
  dlg = { lines: [[fill(name), fill(text)]], i: 0, choice: true };
  const d = $('dialog'); d.hidden = false; showLine();
  let box = $('dlgChoices'); if (!box) { box = document.createElement('div'); box.id = 'dlgChoices'; box.className = 'dlg-choices'; d.appendChild(box); }
  box.hidden = false; box.innerHTML = options.map((o, i) => `<button class="${i === 0 ? 'primary' : 'ghost'}" data-pick="${esc(o.id)}">${esc(o.label)}${o.sub ? `<small class="dlg-sub">${esc(o.sub)}</small>` : ''}</button>`).join('');
  d.querySelector('.dlg-next').hidden = true;
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); dlg = null; d.hidden = true; box.hidden = true; d.querySelector('.dlg-next').hidden = false; onPick(b.dataset.pick); };
}
export function advanceDialog() {
  if (!dlg || dlg.choice) return;
  dlg.i++;
  if (dlg.i >= dlg.lines.length) { const d = dlg; dlg = null; $('dialog').hidden = true; d.onDone && d.onDone(); }
  else showLine();
}

// v0.21.5: the visible height (it shrinks when a phone keyboard opens) so the Terminal never runs off the bottom
const setVvh = () => document.documentElement.style.setProperty('--vvh', Math.round((window.visualViewport ? visualViewport.height : innerHeight)) + 'px');
if (typeof window !== 'undefined') { setVvh(); addEventListener('resize', setVvh); if (window.visualViewport) visualViewport.addEventListener('resize', setVvh); }

// ---------- sheets ----------
let sheet = null;
function openSheet(title, tabs, active, groups) {
  const wasOpen = !!sheet;
  sheet = { title, tabs, active: active || tabs[0].id, groups: groups || null, last: {} };
  $('sheet').hidden = false; renderSheet();
  if (!wasOpen) dialogOpen($('sheet'), document.querySelector('.sheet-card'), $('sheetTitle'), $('tab-' + sheet.active) || $('sheetClose'));
}
export function closeSheet() { closeWheel(); const was = !!sheet; sheet = null; $('sheet').hidden = true; if (was) dialogClose(); }
export function renderSheet() {
  if (!sheet) return;
  const body = $('sheetBody'), keep = sheet.shown === sheet.active ? body.scrollTop : 0;   // same tab: keep your place
  const tabFocus = $('sheetTabs').contains(document.activeElement), groupFocus = $('sheetGroups').contains(document.activeElement) ? document.activeElement.dataset.t : '';
  // if a button in the body had focus, find it again after the re-render so keyboard users keep their place
  const ae = document.activeElement, bodyKey = ae && body.contains(ae) && ae !== body ? [...ae.attributes].find(a => a.name.startsWith('data-')) : null;
  $('sheetTitle').textContent = sheet.title;
  // The main menu has two levels: a few groups, then the pages inside the open group. Nothing scrolls sideways.
  const grp = sheet.groups && sheet.groups.find(g => g.pages.includes(sheet.active));
  const vis = grp ? sheet.tabs.filter(t => grp.pages.includes(t.id)) : sheet.tabs;
  $('sheetSave').hidden = $('sheetSaved').hidden = !sheet.groups;
  if (sheet.groups) $('sheetSaved').textContent = G.savedAgo();
  $('sheetGroups').hidden = !sheet.groups;
  $('sheetTabs').classList.toggle('wrap', !!sheet.groups);
  const activate = (id, focus) => { sheet.active = id; renderSheet(); if (focus) $('tab-' + id)?.focus(); };
  if (sheet.groups) {
    const gs = sheet.groups.filter(g => g.pages.some(p => sheet.tabs.some(t => t.id === p)));
    $('sheetGroups').innerHTML = gs.map(g => `<button role="tab" data-t="g:${g.id}" aria-selected="${g === grp}">${g.label}</button>`).join('');
    $('sheetGroups').onclick = e => { const b = e.target.closest('button'); if (b) pickGroup(b.dataset.t); };
    const pickGroup = (gid, focus) => { const g = gs.find(x => 'g:' + x.id === gid); if (!g) return; if (grp) sheet.last[grp.id] = sheet.active; const ids = g.pages.filter(p => sheet.tabs.some(t => t.id === p)); activate(sheet.last[g.id] && ids.includes(sheet.last[g.id]) ? sheet.last[g.id] : ids[0], false); if (focus) $('tab-' + gid)?.focus(); };
    wireTabs($('sheetGroups'), body, 'g:' + (grp ? grp.id : ''), pickGroup);
  }
  $('sheetTabs').innerHTML = vis.length > 1
    ? vis.map(t => `<button role="tab" data-t="${t.id}" aria-selected="${t.id === sheet.active}">${t.tab || t.label}</button>`).join('') : '';
  $('sheetTabs').onclick = e => { const b = e.target.closest('button'); if (b) activate(b.dataset.t); };
  wireTabs($('sheetTabs'), body, sheet.active, activate);
  const tab = sheet.tabs.find(t => t.id === sheet.active);
  body.onchange = null; body.onkeydown = null;
  body.innerHTML = tab.render();
  tab.bind && tab.bind(body);
  body.scrollTop = keep; sheet.shown = sheet.active;
  const card = document.querySelector('.sheet-card'); card.classList.toggle('term-on', sheet.active === 'terminal'); card.classList.toggle('term-full', sheet.active === 'terminal' && termFull);
  if (groupFocus) $('tab-g:' + (grp ? grp.id : ''))?.focus({ preventScroll: true });
  else if (tabFocus) $('tab-' + sheet.active)?.focus({ preventScroll: true });
  else if (bodyKey) (body.querySelector(`[${bodyKey.name}="${CSS.escape(bodyKey.value)}"]`) || body).focus({ preventScroll: true });
}
G.on(t => { if (['rescue','load','quest-step','quest-done','race','discover'].includes(t)) { if (G.S) refreshQuest(); if (sheet?.active === 'questCompass') renderSheet(); } });
G.on(type => { if (type === 'mail') { const m = G.mailList().at(-1); if (m && !m.read) toast(`Terminal: new message from ${m.from}`, 'good'); }
   if (sheet && !['terminal', 'controls'].includes(sheet.active) && ['gold', 'inv', 'xp', 'brewed', 'deed', 'crest-award', 'contract', 'manager', 'land', 'guild', 'followers', 'estate'].includes(type)) renderSheet(); if (G.S) refreshHud(); });

// ---------- menu ----------

// The Boat button: only while you stand by water (or sail). On phones it also joins the quick menu.
let boatBtn = { on: false, sailing: false };
export function showBoatButton(on, sailing) {
  if (boatBtn.on === on && boatBtn.sailing === sailing) return;
  boatBtn = { on, sailing }; const b = $('btnBoat'); if (!b) return;
  b.hidden = !on; b.setAttribute('aria-label', sailing ? 'Land the boat' : 'Boat'); b.classList.toggle('sailing', !!sailing);
}
// v0.45.2: the Jade bank ledger. Reserves move between branches for free; profit builds in the drawer (self-run) or arrives at dawn (managers).
const BNKS = id => G.bankBranch(id)?.short || id;
export function openBank(focus) {
  openSheet('The Jade banks', [{ id: 'ledger', label: 'Ledger',
    render: () => {
      const B = G.S.bank, V = G.bankView(), M = G.BNK().modes, P = G.BNK().params, n = G.nfmt, drawer = V.reduce((a, b) => a + b.drawer, 0);
      const cards = V.map(b => `<div class="r-card bk-card${b.id === focus ? ' sel' : ''}"><b>${esc(b.name)}</b><div class="sv-chips">${[['Deposits', b.deposits], ['Loans', b.loans], ['Reserves', b.reserves], ['Last day', (b.last >= 0 ? '+' : '') + b.last], ['Lifetime profit', b.profit]].map(([k, v]) => `<span class="sv-chip">${k} <b>${typeof v === 'number' ? n(v) : v}</b></span>`).join('')}</div><small>Reserves needed: ${n(b.need)} (a quarter of deposits). Free to move: ${n(b.free)}.</small></div>`).join('');
      const moves = V.length === 2 ? `<div class="btns">${V.map((b, i) => `<button class="ghost" data-bmove="${b.id}" data-to="${V[1 - i].id}" ${b.free >= 1 ? '' : 'disabled'}>Move ${n(Math.min(P.moveStep, b.free))} reserves: ${esc(BNKS(b.id))} to ${esc(BNKS(V[1 - i].id))}</button>`).join('')}</div><small>Moving reserves between your two branches costs nothing.</small>` : '';
      return `<p class="note">Mode: <b>${esc(M[B.mode]?.name || '')}</b>${B.pending ? ` (changing to ${esc(M[B.pending.mode].name.toLowerCase())} on day ${B.pending.day})` : ''}. ${esc(M[B.mode]?.blurb || '')}</p>${cards}
        ${B.mode === 'self' ? `<div class="btns"><button class="primary" data-bcollect="1" ${drawer > 0 ? '' : 'disabled'}>Collect ${n(drawer)} gold from the drawers</button></div>` : ''}
        ${moves}<h3 class="section">Management</h3><div class="btns">${Object.entries(M).map(([k, m]) => `<button class="${B.mode === k ? 'primary' : 'ghost'}" data-bmode="${k}" ${B.mode === k || B.pending ? 'disabled' : ''}>${esc(m.name)}</button>`).join('')}</div><small>Changing takes ${P.switchDays} days to hand over. Income comes from loans and fees, minus salaries, and a bad loan now and then. Lifetime profit ${n(B.lifetime)} gold.</small>`;
    },
    bind: body => body.onclick = e => {
      const c = e.target.closest('[data-bcollect]'), m = e.target.closest('[data-bmove]'), md = e.target.closest('[data-bmode]');
      if (c) { const g = G.bankCollect(); toast(g ? `Collected ${G.nfmt(g)} gold` : 'Nothing in the drawers', g ? 'gold' : ''); refreshHud(); }
      else if (m) { const g = G.bankMove(m.dataset.bmove, m.dataset.to); toast(g ? `Moved ${G.nfmt(g)} gold of reserves` : 'No free reserves to move', g ? 'good' : ''); }
      else if (md) { toast(G.bankSwitch(md.dataset.bmode) ? 'Handover begins' : 'Cannot change right now', 'good'); }
      renderSheet();
    } }]);
}
// v0.44.2: the camp chest. Store from your bag, take back what you left.
export function openCampChest() {
  openSheet('Camp chest', [{ id: 'chest', label: 'Chest',
    render: () => {
      const bag = Object.entries(G.S.inv).filter(([k, n]) => n > 0 && G.item(k) && !G.item(k).quest).map(([k, n]) => `<li class="row"><span class="dot" style="background:${G.item(k).color || '#888'}"></span><span class="grow"><b>${esc(G.item(k).name)}</b><small>you have ${n}</small></span><button data-put="${k}" data-n="1">Store 1</button><button data-put="${k}" data-n="all">All</button></li>`).join('');
      const ch = G.chestItems().map(([k, n]) => `<li class="row"><span class="dot" style="background:${G.item(k).color || '#888'}"></span><span class="grow"><b>${esc(G.item(k).name)}</b><small>${n} in the chest</small></span><button data-take="${k}" data-n="1">Take 1</button><button data-take="${k}" data-n="all">All</button></li>`).join('');
      return `<p class="note">${G.chestItems().length} of ${G.CP().furniture.camp_chest.slots} kinds stored. It stays with you when you pack up camp.</p><h3 class="section">In the chest</h3><ul class="list">${ch || '<li class="empty">Empty.</li>'}</ul><h3 class="section">Your bag</h3><ul class="list">${bag || '<li class="empty">Nothing to store.</li>'}</ul>`;
    },
    bind: body => body.onclick = e => {
      const p = e.target.closest('[data-put]'), t = e.target.closest('[data-take]'); if (!p && !t) return;
      const r = p ? G.chestPut(p.dataset.put, p.dataset.n === 'all' ? 'all' : 1) : G.chestTake(t.dataset.take, t.dataset.n === 'all' ? 'all' : 1);
      if (!r.ok) toast(r.msg, ''); refreshHud(); renderSheet();
    } }]);
}
export function showChopButton(on, idle) { const b = $('btnChop'); if (!b) return; if (b.hidden === on) b.hidden = !on; b.classList.toggle('idle', !!idle); }   // v0.44.7
let swimBtn = { on: false, swimming: false };
export function showSwimButton(on, swimming) {   // v0.44.7: by the water, next to the Boat button; while you swim it says Get out
  if (swimBtn.on === on && swimBtn.swimming === swimming) return; swimBtn = { on, swimming }; const b = $('btnSwim'); if (!b) return;
  b.hidden = !on; b.classList.toggle('swimming', !!swimming); const t = swimming ? 'Get out of the water' : 'Swim'; b.setAttribute('aria-label', t); b.title = t;
}
export function showHuntButton(on, idle) { const b = $('btnHunt'); if (!b) return; if (b.hidden === on) b.hidden = !on; b.classList.toggle('idle', !!idle); }   // v0.44: shown with Camping and Hunting on
export function showRodButton(on) { const b = $('btnRod'); if (b && b.hidden === on) b.hidden = !on; }   // v0.43.3: the Fish button, only with a rod, at the water's edge or while swimming
// Phone quick menu: the Menu button drops a short list of the places you use most (the full menu is the last row).
const quickItems = () => {
  const jd = G.hasJumpDrive();
  return [boatBtn.on && ['boat', boatBtn.sailing ? 'Land the boat' : 'Boat'], ['bag', 'Bag'], ['skills', 'Skills'], ['quests', 'Quests'], G.compassOn() && ['questCompass', 'Quest Compass'], G.followersOn() && ['followers', 'Followers'], ['music', 'Music'], ['lamp', 'Lamp'],
    jd && ['phone', 'Phone'], jd && ['terminal', 'Terminal'], ['save', 'Save and Load'], ['settings', 'Settings']].filter(Boolean);
};
function closeQuick() { const q = $('quickMenu'); q.hidden = true; $('btnMenu').setAttribute('aria-expanded', 'false'); }
function toggleQuick() {
  const q = $('quickMenu');
  if (!q.hidden) return closeQuick();
  q.innerHTML = quickItems().map(([id, t]) => `<button role="menuitem" data-q="${id}">${t}</button>`).join('') + '<button role="menuitem" data-q="all" class="all">All menus</button>';
  q.onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; closeQuick(); if (b.dataset.q === 'boat') return UI.handlers.onBoat && UI.handlers.onBoat(); openMenu(b.dataset.q === 'all' ? 'skills' : b.dataset.q); };
  q.hidden = false; $('btnMenu').setAttribute('aria-expanded', 'true'); q.querySelector('button')?.focus();
}
// ---------- JumpDrive menus: Profile, Terminal, Phone, Companions ----------
// v0.12.5: the six noble houses, read from flags the people's stages set (data/houses.json).
let furnOpen = new Set();                                      // which Furnish and display sections stay open between redraws
function furnishHtml(p) {                                      // v0.38.22: furniture slots, the weapon wall and the memory wall of one home
  const h = G.homeOfDest(p.dest); if (!h || !G.homeOwned(h)) return '';
  const st = G.homeStats(h), items = G.FURN().items, dec = G.S.household.decor[h.id] || {}, wp = G.S.household.weapons[h.id] || [], mem = G.S.household.memories[h.id] || [];
  const det = (k, title, body) => `<details data-dk="${esc(h.id + k)}" ${furnOpen.has(h.id + k) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
  const fopt = cur => `<option value="">Empty</option>${items.map(i => `<option value="${esc(i.id)}" ${i.id === cur ? 'selected' : ''}>${esc(i.name)} (${i.price} gold)</option>`).join('')}`;
  const rooms = h.rooms.map((r, ri) => { const sl = h.slots.filter(x => x.room === ri); return sl.length ? det('r' + ri, `${esc(r.name)} · ${sl.filter(x => dec[x.id]).length} of ${sl.length} spots`, sl.map((x, k) => `<div class="row"><span class="grow">Spot ${k + 1}</span><select class="r-input" data-fslot="${esc(h.id)}|${esc(x.id)}" aria-label="Spot ${k + 1}">${fopt(dec[x.id])}</select></div>`).join('')) : ''; }).join('');
  const owned = G.S.weapons.map(id => G.weaponDef(id)).filter(Boolean).sort((a, b) => a.name < b.name ? -1 : 1), wopt = cur => `<option value="">Empty</option>${owned.map(w => `<option value="${esc(w.id)}" ${w.id === cur ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}`;
  const wall = det('w', `Weapon wall · ${wp.filter(Boolean).length} of ${h.mounts.length}`, `<p class="note">A displayed weapon stays yours. It is shown, never moved or copied, and can hang in one place at a time.</p>${h.mounts.map((m, i) => `<div class="row"><span class="grow">Mount ${i + 1}</span><select class="r-input" data-wmount="${esc(h.id)}|${i}" aria-label="Weapon mount ${i + 1}">${wopt(wp[i])}</select></div>`).join('')}`);
  const mo = G.memoryOptions(), mopt = cur => `<option value="">Empty</option>${mo.map(o => `<option value="${esc(o.key)}" ${o.key === cur ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}`;
  const hall = det('m', `Hall of Memories · ${mem.filter(Boolean).length} of ${h.plaques.length}`, `<p class="note">Portraits of people you know, crests you earned and your house, on the hall wall.</p>${h.plaques.map((m, i) => `<div class="row"><span class="grow">Frame ${i + 1}</span><select class="r-input" data-mplaque="${esc(h.id)}|${i}" aria-label="Frame ${i + 1}">${mopt(mem[i])}</select></div>`).join('')}`);
  return `<details class="furn" data-dk="${esc(h.id)}f" ${furnOpen.has(h.id + 'f') ? 'open' : ''}><summary><b>Furnish and display</b> · Comfort ${st.comfort} · Prestige ${st.prestige}</summary><p class="note">Furniture is bought with gold and placed in a spot. Selling one back returns half. Go inside to see it.</p>${rooms}${wall}${hall}</details>`;
}
function residentsHtml(p) {                                    // v0.38.16: who lives at this home, and who could
  const h = G.homeOfDest(p.dest); if (!h) return '';
  const jobsFor = r => `<select class="r-input" data-hjob="${esc(r.id)}" aria-label="Job for ${esc(r.name)}"><option value="">Job: none</option>${G.OCC().jobs.filter(j => !G.jobFit(r.id, j.id, h)).map(j => `<option value="${j.id}" ${G.S.household.job[r.id] === j.id ? 'selected' : ''}>${esc(j.name)}</option>`).join('')}</select>`;
  const cap = G.homeCap(h), rs = G.residentsOf(h), cands = G.residentCandidates(h), n = w => rs.filter(r => r.where === w).length;
  const row = r => `<li class="row" style="flex-wrap:wrap;gap:.4rem"><span class="grow" style="flex-basis:100%"><b>${esc(r.name)}</b> <small>${esc(G.residentLocation(r.id))}${G.jobOf(r.id) ? ' · ' + esc(G.jobOf(r.id).name) + ': ' + esc(G.jobOf(r.id).text) : ''}</small></span>${jobsFor(r)}<button data-hjoin="${esc(r.id)}">Rejoin party</button><button data-hmove="${esc(r.id)}|${esc(p.dest)}|${r.where === 'in' ? 'out' : 'in'}">Move ${r.where === 'in' ? 'outside' : 'inside'}</button>${r.where === 'in' ? `<select class="r-input" data-hact="${esc(r.id)}" aria-label="Activity for ${esc(r.name)}"><option value="">Activity: by the hour</option>${Object.entries(G.ACTS).map(([k, a]) => `<option value="${k}" ${G.S.household.activity[r.id] === k ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}</select>` : ''}</li>`;
  const opt = c => `<option value="${esc(c.id)}">${esc(c.name)}${c.at ? ' (waiting elsewhere)' : ' (in your party)'}</option>`;
  return `<div class="note"><b>Residents</b> · inside ${n('in')}/${cap.in} · outside ${n('out')}/${cap.out}. Residents do not count toward your party of ${G.followerCap()}.</div>
  ${rs.length ? `<ul class="list">${rs.map(row).join('')}</ul>` : '<p class="empty">Nobody lives here yet.</p>'}
  ${cands.length ? `<div class="row"><select data-hpick="${esc(p.dest)}">${cands.map(opt).join('')}</select><button data-hassign="${esc(p.dest)}|in">Live inside</button><button data-hassign="${esc(p.dest)}|out">Live outside</button></div>` : '<p class="note">Recruit followers to invite them to live here.</p>'}`;
}
function renderProperty() {                                  // v0.38.15: Menu > Property (hotkey 9). v0.38.16: residents
  const ps = G.propertyList(); if (!ps.length) return '<p class="empty">You do not own any land or homes yet. Buy a plot at a Plot Board, or earn a deed. Your Hall is always yours.</p>';
  const lo = ps.reduce((a, p) => a + p.gold[0], 0), hi = ps.reduce((a, p) => a + p.gold[1], 0), kinds = { land: 'Land', home: 'Home', castle: 'Castle', estate: 'Estate' }, ev = G.pendingEvent();
  return `<p class="note"><b>${ps.length}</b> propert${ps.length === 1 ? 'y' : 'ies'}. Together they pay <b>${lo === hi ? lo : lo + ' to ' + hi}</b> gold every morning. Walk up to a home's front door to go inside, rest or sleep.${ev ? ` <b>Something is happening at ${esc(ev.h.name)}: ${esc(ev.e.name)}.</b> Go inside to see.` : ''}</p>
  <ul class="list">${ps.map(p => `<li class="row" style="flex-wrap:wrap"><span class="grow"><b>${esc(p.name)}</b> <small>${kinds[p.kind]} · ${esc(p.where)} · ${esc(p.status)}</small><br><small>${p.gold[1] ? `Earns ${p.gold[0] === p.gold[1] ? p.gold[0] : p.gold[0] + ' to ' + p.gold[1]} gold a day` : 'No gold income'}${Object.keys(p.items).length ? ' · ' + Object.entries(p.items).map(([k, n]) => `${n} ${esc(G.item(k)?.name || k)}`).join(', ') + ' a day' : ''}${p.beds ? ` · ${p.beds} garden beds` : ''}${p.ups ? ` · ${p.ups} upgrade${p.ups === 1 ? '' : 's'}` : ''}${p.lifetime ? ` · ${p.lifetime} gold earned so far` : ''}${p.home ? ' · has an interior to explore' : ''}</small></span>${p.home ? `<div style="flex-basis:100%">${residentsHtml(p)}${furnishHtml(p)}</div>` : ''}</li>`).join('')}</ul>`;
}
function bindProperty(body) {
  body.addEventListener('toggle', e => { const k = e.target.dataset?.dk; if (k) { e.target.open ? furnOpen.add(k) : furnOpen.delete(k); } }, true);
  body.onchange = e => {
    const t = e.target, say = r => { toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }, h = id => G.interiors().find(x => x.id === id);
    if (t.dataset.fslot !== undefined) { const [hid, slot] = t.dataset.fslot.split('|'); say(t.value ? G.furnPlace(h(hid), slot, t.value) : G.furnRemove(h(hid), slot)); }
    else if (t.dataset.wmount !== undefined) { const [hid, i] = t.dataset.wmount.split('|'); say(G.mountSet(h(hid), +i, t.value || null)); }
    else if (t.dataset.mplaque !== undefined) { const [hid, i] = t.dataset.mplaque.split('|'); say(G.memorySet(h(hid), +i, t.value || null)); }
    else if (t.dataset.hjob !== undefined) { say(G.jobSet(t.dataset.hjob, t.value || null)); }
    else if (t.dataset.hact !== undefined) { G.residentActSet(t.dataset.hact, t.value || null); renderSheet(); }
  };
  body.onclick = e => {
    const q = a => e.target.closest(`[data-${a}]`)?.dataset[a], say = r => { toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); };
    if (q('hjoin')) say(G.residentRejoin(q('hjoin')));
    else if (q('hmove')) { const [id, dest, where] = q('hmove').split('|'); say(G.householdAssign(id, G.homeOfDest(dest), where)); }
    else if (q('hassign')) { const [dest, where] = q('hassign').split('|'), sel = body.querySelector(`[data-hpick="${dest}"]`); if (sel) say(G.householdAssign(sel.value, G.homeOfDest(dest), where)); }
  };
}
function renderCases() {                                       // v0.46.19: Investigation, the cases you have opened, their clues and persons of interest (data/quests.json "case": true)
  const all = (G.D.quests?.quests || []).filter(q => q.case), mine = all.filter(q => G.S.quests?.[q.id]);
  if (!mine.length) return `<p class="note">No cases yet. Investigators in Kingdom 10 take cases when you meet them. Clues you find are written down here.</p>`;
  const one = q => { const st = G.S.quests[q.id], done = !!st.done, step = q.steps?.[st.step], clues = (q.clues || []).filter(c => G.S.flags[c.flag]), who = (q.suspects || []).filter(s => G.S.markbook?.met?.[s.npc]);
    return `<section class="card"><h3 class="section">${esc(q.title)} <small>${done ? 'Closed' : 'Open'}</small></h3>${done ? '' : `<p class="note">Next: ${esc(step?.text || '')}</p>`}<h4>Clues <small>${clues.length} of ${(q.clues || []).length}</small></h4><ul class="list">${clues.map(c => `<li class="row"><span class="grow">${esc(c.text)}</span></li>`).join('') || '<li class="row"><span class="grow"><small>Nothing yet.</small></span></li>'}</ul>${who.length ? `<h4>Persons of interest</h4><ul class="list">${who.map(s => `<li class="row"><span class="grow"><b>${esc(G.npcInfo(s.npc)?.name || s.npc)}</b> <small>${esc(s.note)}</small></span></li>`).join('')}</ul>` : ''}</section>`; };
  return mine.map(one).join('');
}
function renderRings() {                                      // v0.38.21: the 16 signature rings, their perks, and the two that have controls
  const all = (G.D.gear?.gear || []).filter(g => g.perk), RPd = G.RP(), mine = all.filter(g => G.S.gearOwned.includes(g.id)), worn = new Set(G.wornIds());
  const row = g => { const own = G.S.gearOwned.includes(g.id), n = G.npcInfo(g.member), q = G.romanceQuest(g.member), st = G.questState(g.member);
    const how = own ? (worn.has(g.id) ? 'Worn' : 'Owned, not worn (wear it from Backpack)') : G.bondKind(g.member) === 'romance' ? (st ? `Her quest: ${esc(q.title)}` : 'Her quest starts when you talk to her') : `Seal romance with ${esc(n?.name || g.member)} to begin her quest`;
    return `<li class="row"><span class="grow"><b>${esc(g.name)}</b> <small>${esc(n?.name || '')} · ${esc(how)}</small><br><small>${esc(RPd[g.perk]?.text || '')} +21 health.</small></span></li>`; };
  const env = all.find(g => g.perk === 'envoy' && G.S.gearOwned.includes(g.id)), el = all.find(g => g.perk === 'elemental' && G.S.gearOwned.includes(g.id)), R = G.S.rings;
  const envo = env ? `<h3 class="section">Envoy</h3>${R.envoy ? `<p class="note">${esc(G.npcInfo(R.envoy.who).name)} is away in ${esc(G.KINGDOMS.find(k => k[0] === R.envoy.kingdom)[1])}. She is back on day ${R.envoy.back}.</p>` : `<div class="row"><select data-envk aria-label="Kingdom">${G.KINGDOMS.map(([n, nm]) => `<option value="${n}">${esc(nm)}${R.standing[n] ? ' (standing ' + R.standing[n] + ')' : ''}</option>`).join('')}</select><button data-envsend>Send Priya</button></div><p class="note">${esc(G.envoyWhy(1) && G.envoyWhy(1).includes('traveling') ? 'Priya has to be traveling with you to be sent.' : '')}</p>`}<p class="note">Standing so far: ${G.KINGDOMS.filter(([n]) => R.standing[n]).map(([n, nm]) => `${esc(nm)} ${R.standing[n]}`).join(', ') || 'none yet'}.</p>` : '';
  const elem = el ? `<h3 class="section">Elemental familiar</h3><div class="row"><span class="grow">Your spirit is <b>${R.elemental.on ? 'on' : 'off'}</b>.</span><button data-elon>${R.elemental.on ? 'Turn off' : 'Turn on'}</button><select data-elk aria-label="Element">${['fire', 'electric', 'ice'].map(k => `<option value="${k}" ${R.elemental.kind === k ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select></div>` : '';
  return `<p class="note"><b>${mine.length}</b> of ${all.length} signature rings. Each one comes from a Golden Society member's romance quest. Every ring gives +21 health and a perk of its own.</p>${envo}${elem}<ul class="list">${all.map(row).join('')}</ul>`;
}
function bindRings(body) {
  body.onclick = e => {
    if (e.target.closest('[data-envsend]')) { const r = G.envoySend(+body.querySelector('[data-envk]').value); toast(r.msg, r.ok ? 'good' : ''); renderSheet(); }
    else if (e.target.closest('[data-elon]')) { G.elementalSet(!G.S.rings.elemental.on); renderSheet(); }
  };
  body.onchange = e => { const k = e.target.closest('[data-elk]'); if (k) { G.elementalSet(undefined, k.value); renderSheet(); } };
}
function renderHouses() {
  const hs = G.houseStatus();
  if (!hs.length) return '<p class="empty">No houses known yet.</p>';
  const done = hs.filter(h => h.quest.state === 'done').length;
  return `<p>The old houses of Aldermark. Each has one favour to ask. ${done} of ${hs.length} done.</p><ul class="list">${hs.map(h => `<li class="row"><span class="grow"><b>${esc(h.name)}${h.honest ? ' (honest)' : ''}</b><small>${esc(h.crest)} · ${esc(h.who)}</small><br>
    <small>${esc(h.quest.title)}: ${h.quest.state === 'done' ? 'done' : h.quest.state === 'active' ? 'in progress' : 'not started'}${h.quest.state === 'done' ? '' : ' · ' + esc(h.quest.hint)}</small>
    ${h.curse ? `<br><small>Curse, ${esc(h.curse.name)}: ${h.curse.state === 'broken' ? 'broken' : h.curse.state === 'rite' ? 'rite worked, tell the family' : h.quest.state === 'unseen' ? 'unknown' : 'active'}</small>` : ''}</span></li>`).join('')}</ul>`;
}
function appearanceHtml() {
  const L = G.S.look || {}, ld = G.lookData(), g = L.gender === 'female' ? 'female' : 'male', cur = G.heroRecipe() || {};
  if (!ld.hairstyles) return '';
  const chips = (k, list) => `<div class="chips">${list.map(v => `<button data-look="${k}" data-v="${v}" aria-pressed="${(L[k] || cur[k]) === v}">${v}</button>`).join('')}</div>`;
  const sw = (k, list) => `<div class="swatches">${list.map(v => `<button data-look="${k}" data-v="${v}" style="background:${v}" aria-label="${k} ${v}" aria-pressed="${(L[k] || cur[k]) === v}"></button>`).join('')}</div>`;
  return `<h3 class="section">Appearance</h3><p>Your look on the map. The default is a Sunblade base with no sword in hand, and your crest colours become your armour.</p>
    <div class="chips">${['male', 'female'].map(v => `<button data-look="gender" data-v="${v}" aria-pressed="${g === v}">${v}</button>`).join('')}</div>
    <p><b>Hair style</b></p>${chips('hairstyle', ld.hairstyles[g])}<p><b>Hair color</b></p>${sw('hair', ld.hair)}
    <p><b>Skin</b></p>${sw('skin', ld.skin)}<p><b>Build</b></p>${chips('body', ld.bodies[g])}<p><b>Headwear</b></p>${chips('headwear', ld.headwear)}`;
}
const styleChooser = () => { const cur = G.royalStyle(); return `<div class="btns" id="rsChoose">${[['anime', 'Royal Anime', 'Soft, smooth, storybook portraits.'], ['papercraft', 'Royal Papercraft', 'Crisp paper-cut art, like the game world.']].map(([v, n, t]) => `<button data-rs="${v}" class="${cur === v ? 'primary' : 'ghost'}" aria-pressed="${cur === v}" title="${esc(t)}">${n}</button>`).join('')}</div><small>Same character either way. Switching never changes your progress, portraits, relationships, equipment or discoveries.</small>`; };
function renderProfile() {
  const S = G.S, p = S.profile, path = p.path ? G.pathInfo(p.path) : null;
  const days = S.time.day, mins = Math.floor(S.stats.played / 60);
  return `<div class="crest-page">${crestSVG(S.crest, { size: 120 })}<div><h3>${esc(S.hero)}</h3><p>House ${esc(S.house)}</p></div></div>
    ${appearanceHtml()}
    <h3 class="section">Portrait and notes</h3><p>Upload your own portrait, keep notes and export your MarkBook from the MarkBook page.</p><div class="btns"><button class="ghost" id="profMb">Open my MarkBook profile</button></div>
    <h3 class="section">Royal Style</h3>${styleChooser()}
    <h3 class="section">Export</h3><p>Take your house with you: the crest, a description and your profile.</p><div class="chips" id="profExport"><button data-x="svg">Crest SVG</button><button data-x="png">Crest PNG</button><button data-x="txt">Description</button><button data-x="json">Profile JSON</button></div>
    <h3 class="section">Earth origin</h3>
    <p>Where you lived before. Optional, can be made up, and gives no bonus.</p>
    <div class="btns"><input id="pCity" class="textin" maxlength="40" value="${esc(p.originCity)}" placeholder="Somewhere on Earth" autocomplete="off"><button class="ghost" id="pCitySave">Save</button></div>
    <h3 class="section">Your path</h3>
    <ul class="list"><li class="row"><span class="grow"><b>${path ? esc(path.name) : 'Undecided'}</b><small>${path ? esc(path.blurb) : 'The question comes after you have played a little. Nothing is locked either way.'}</small></span></li></ul>
    <h3 class="section">Standing in Aldermark</h3>
    <ul class="list"><li class="row"><span class="grow"><b>${esc(G.standingTitle())}</b><small>${G.standing()} standing. Earn it by helping the people of the Marches and the Alder Archive.</small></span></li></ul>
    <h3 class="section">Statistics</h3>
    <ul class="list"><li class="row"><span class="grow"><b>Day ${days}</b><small>${mins} minutes played · ${S.gold} gold · ${S.deeds.length} deeds</small></span></li></ul>`;
}
function bindProfile(body) {
  body.onclick = e => {
    const ex = e.target.closest('#profExport button'); if (ex) return runExport(ex.dataset.x, { house: G.S.house, hero: G.S.hero, crest: G.S.crest, look: G.S.look });
    if (e.target.id === 'profMb') { mbTab = 'people'; mbSel = 'player'; return openMenu('markbook'); }
    const rs = e.target.closest('[data-rs]'); if (rs) { G.setRoyalStyle(rs.dataset.rs); return renderSheet(); }
    const lk = e.target.closest('[data-look]'); if (lk) { G.setLook(lk.dataset.look, lk.dataset.v); return renderSheet(); }
    if (!e.target.closest('#pCitySave')) return;
    G.setOriginCity($('pCity').value); toast('Profile updated', 'good'); renderSheet();
  };
}

let termLines = null, termHist = [], termPos = 0;
const termBanner = () => ['CODEMARK TERMINAL v0.1', 'USB-C JumpDrive detected.', 'Mana interface: ONLINE', 'Internet connection: UNAVAILABLE', 'Type help.'].map(t => ({ t }));
const termPrompt = () => (String(G.S.house).toLowerCase().replace(/[^a-z0-9]/g, '') || 'hero') + '@codemark ~ %';
const termChips = () => {   // v0.21.5: two single-line rows you swipe sideways, so the spells are always one thumb away
  const b = c => `<button type="button" data-cmd="${esc(c)}">${esc(c)}</button>`, sp = G.S.magic.entries.map(id => (G.S.magic.known.includes(id) ? 'cast ' : 'learn ') + id);
  const rg = G.runeStatus(), mail = G.unreadMail(), extra = [...(G.mailList().length ? ['mail'] : []), ...(G.mailList().length ? G.mailList().map((m, i) => 'read ' + (i + 1)).slice(-2) : []), ...(rg === 'offered' ? ['bank', `wire ${G.RGB().cost}`, 'later'] : [])];
  return `<div class="crow" aria-label="Commands">${['help', 'status', 'spells', ...extra, 'clear'].map(b).join('')}</div>${sp.length ? `<div class="crow spellrow" aria-label="Spells"><span class="clabel">Spells</span>${sp.map(b).join('')}</div>` : ''}`;
};
let termFull = null;   // null until first opened: short screens (a phone on its side) start in full screen
const termHtml = () => termLines.map(l => l.c ? `<div class="cmd"><span class="ps1">${esc(termPrompt())}</span> ${esc(l.t)}</div>` : `<div>${esc(l.t) || '&nbsp;'}</div>`).join('');
function renderTerminal() {
  if (!termLines) termLines = termBanner();
  if (termFull === null) termFull = innerHeight < 560;
  return `<div class="term"><div class="term-win">
    <div class="term-bar"><i class="d r"></i><i class="d y"></i><i class="d g"></i><span>${esc(String(G.S.house).toLowerCase().replace(/[^a-z0-9]/g, '') || 'hero')} - codemark - 80x24</span><button type="button" class="tfull" id="termFull" aria-pressed="${termFull}" aria-label="${termFull ? 'Leave full screen terminal' : 'Full screen terminal'}">${termFull ? '\u2715' : '\u2922'}</button></div>
    <div class="term-screen" id="termScreen"><div id="termOut" aria-live="polite">${termHtml()}</div></div>
    <form id="termForm" class="termline" autocomplete="off"><span class="ps1">${esc(termPrompt())}</span><input id="termIn" maxlength="60" enterkeyhint="go" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Terminal command"></form></div>
    <div class="term-chips" id="termChips">${termChips()}</div></div>`;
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
  $('termFull').onclick = () => { termFull = !termFull; renderSheet(); };
  chips.onwheel = e => { const r = e.target.closest('.crow'); if (r && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { r.scrollLeft += e.deltaY; e.preventDefault(); } };   // a mouse wheel scrolls the rows sideways
  chips.onclick = e => { const b = e.target.closest('[data-cmd]'); if (!b) return; const c = b.dataset.cmd; if (/^(learn|cast) /.test(c) || true) run(c); };
  down(); focus();
}

function renderPhone() {
  const S = G.S;
  return `<p>Your phone woke up with the JumpDrive. There is still no signal.</p><ul class="list">
    <li class="row"><span class="grow"><b>Terminal</b><small>Spells and commands. It is also the button next to Save at the top.</small></span><button data-go="terminal" class="primary">Open</button></li>
    <li class="row"><span class="grow"><b>Camera</b><small>Planned. Photos of the world.</small></span><span class="tag-planned">Planned</span></li>
    <li class="row"><span class="grow"><b>Journal</b><small>${S.log.length} entries in your play log</small></span><button data-go="log">Open</button></li>
    <li class="row"><span class="grow"><b>Save sharing</b><small>Send your save to another device by link, code or file</small></span><button data-go="save">Open</button></li>
    <li class="row"><span class="grow"><b>Messages</b><small>No signal. Nobody to message yet.</small></span></li></ul>`;
}
function bindPhone(body) {
  body.onclick = e => { const b = e.target.closest('[data-go]'); if (b) { sheet.active = b.dataset.go; renderSheet(); } };
}

// ---------- Followers (F): expandable party, existing relationship rules ----------
let packSel = null, wardrobeSel = null;
function renderPack(id) {
  const S = G.S, p = G.packOf(id), n = G.npcInfo(id), w = G.packWeapon(id), first = n.name.split(' ')[0];
  const theirs = Object.entries(p.items).map(([k, c]) => { const it = G.item(k); return `<li class="row">${ico(it)}<span class="grow"><b>${esc(it.name)}</b><small>× ${c} · yours for ${G.packBuyPrice(k)} gold</small></span><button class="ghost" data-a="ptake" data-id="${id}" data-item="${k}">Take</button><button data-a="pbuy" data-id="${id}" data-item="${k}">Buy</button></li>`; }).join('');
  const mine = Object.entries(S.inv).filter(([k, c]) => c > 0 && G.item(k) && !G.item(k).quest).map(([k, c]) => { const it = G.item(k); return `<li class="row">${ico(it)}<span class="grow"><b>${esc(it.name)}</b><small>× ${c} · they pay ${G.packSellPrice(k)}</small></span><button class="ghost" data-a="pgive" data-id="${id}" data-item="${k}">Give</button><button data-a="psell" data-id="${id}" data-item="${k}">Sell</button></li>`; }).join('');
  return `<button class="ghost" data-a="pback" data-id="${id}">Back to followers</button><h3 class="section">${esc(n.name)}'s pack</h3><p>${w ? `Carries a ${esc(w.name)}, sheathed in the pack. It does not show on screen; ${esc(first)} draws it when a fight starts.` : 'Carries no weapon.'}</p>
    <p><b>${p.gold} gold</b> in the pack. You have ${S.gold}. <button class="ghost" data-a="pgold" data-id="${id}" data-n="10">Give 10</button><button class="ghost" data-a="pgold" data-id="${id}" data-n="-10">Take 10</button></p>
    <h3 class="section">In the pack</h3><ul class="list">${theirs || '<li class="row"><small>Nothing but the weapon.</small></li>'}</ul><h3 class="section">From your backpack</h3><ul class="list">${mine || '<li class="row"><small>Your backpack is empty.</small></li>'}</ul>`;
}
// ---------- v0.42.1 Wardrobe: one tab for your outfits and your followers' outfits ----------
let wdPerson = 'you', wdSet = null, wdPick = null;
const WD_SWATCH = c => `<button class="ghost wdsw" data-w="color" data-v="${c}" style="background:${c};width:26px;height:26px;border-radius:50%;padding:0;border:2px solid #fff6" aria-label="${c}"></button>`;
// v0.43.3: where a style you do not own yet comes from (the label wraps inside its card now)
function wdWhere(st) {
  if (st.exclusiveTo) { const who = [].concat(st.exclusiveTo).find(x => x !== 'you'); const nm = who && G.npcInfo(who)?.name; return st.id === 'swim_kou_blue' ? 'A gift from Kou when he joins you' : `Belongs to ${esc(nm || 'one follower')}`; }
  if (st.spa) return `${st.price} gold · sold at the bathhouse counters`;
  return `${st.price} gold · ${st.only ? 'sold only in ' + esc(G.D.world.places.find(q => q.id === st.only)?.name || 'one town') : 'sold in clothing stores and swim shops'}`;
}
// v0.44.6: clothing and swim shops get a fitting mirror. Click a style to see it on you or a follower before you buy it.
const shopTry = { style: null, person: 'you' };
function fitRoomData(cfg) {
  const offers = (cfg.sells || []).filter(o => Object.keys(o.give || {}).length === 1 && Object.values(o.give)[0] === 1).map(o => ({ o, st: G.WD().styles.find(s => s.item === Object.keys(o.give)[0]) })).filter(x => x.st);
  // Multi-outfit bundles belong in the Buy list, never masquerade as their first style.
  const seen = new Set(); offers.splice(0, offers.length, ...offers.filter(x => !seen.has(x.st.id) && seen.add(x.st.id)));
  return offers.length ? { offers } : null;
}
function fitRoomHtml(kind, fit) {
  const people = G.wardrobePeople(); if (!people.includes(shopTry.person)) shopTry.person = 'you';
  const cur = fit.offers.find(x => x.st.id === shopTry.style) || fit.offers.find(x => G.styleFits(x.st, shopTry.person)) || fit.offers[0]; shopTry.style = cur.st.id;
  const first = id => id === 'you' ? 'You' : G.wardrobeName(id).split(' ')[0], price = o => G.stallDeal(o.price, kind), fits = G.styleFits(cur.st, shopTry.person), own = G.styleOwned(cur.st), lock = G.thStandWhy(cur.o);
  return `<div class="fit-room r-card" style="padding:12px"><b>Fitting mirror</b><small> Tap a look to see it on ${shopTry.person === 'you' ? 'you' : esc(first(shopTry.person))} before you buy.</small>
    <div class="fit-people">${people.map(id => `<button class="${id === shopTry.person ? 'primary' : 'ghost'}" data-fitperson="${id}">${esc(first(id))}</button>`).join('')}</div>
    <div class="wd-mirror" style="margin:6px 0"><canvas class="wd-big" data-fitbig="${cur.st.id}" width="128" height="128" aria-label="${esc(first(shopTry.person))} in the ${esc(cur.st.name)}"></canvas><div class="wd-mirror-info"><span class="r-badge ${own ? 'kin' : ''}">${own ? 'Owned' : 'Trying on'}</span><h3>${esc(cur.st.name)}</h3><p>${esc(cur.st.blurb)}</p>${fits ? '' : `<p class="wd-where">This one does not fit ${esc(first(shopTry.person))}. You can still buy it for someone else.</p>`}
      <div class="btns">${own ? `<button class="primary" data-fitwear="${cur.st.id}" ${fits ? '' : 'disabled'}>Wear it now</button>` : `<button class="primary" data-buy="${cur.o.id}" ${G.S.gold >= price(cur.o) && !lock ? '' : 'disabled'}>Buy outfit · ${price(cur.o)} gold</button>`}</div></div></div>
    <ul class="fit-grid">${fit.offers.map(({ o, st }) => `<li><div class="fit-card${st.id === cur.st.id ? ' sel' : ''}" data-try="${st.id}" role="button" tabindex="0" aria-pressed="${st.id === cur.st.id}"><canvas data-fitprev="${st.id}" width="72" height="72"></canvas><b>${esc(st.name)}</b><small>${G.styleOwned(st) ? 'Owned' : price(o) + ' gold'}</small></div><button class="ghost" data-buy="${o.id}" aria-label="Buy ${esc(st.name)} for ${price(o)} gold" ${G.styleOwned(st) || G.S.gold < price(o) || G.thStandWhy(o) ? 'disabled' : ''}>${G.styleOwned(st) ? 'Owned' : 'Buy · ' + price(o) + ' gold'}</button></li>`).join('')}</ul></div>`;
}
function drawFitRoom(body) {
  const big = body.querySelector('canvas[data-fitbig]'); if (big) wdDrawTo(big, shopTry.person, G.WD().styles.find(s => s.id === big.dataset.fitbig), null);
  body.querySelectorAll('canvas[data-fitprev]').forEach(cv => wdDrawTo(cv, shopTry.person, G.WD().styles.find(s => s.id === cv.dataset.fitprev), null));
}
// v0.44.6: the Wardrobe is a fitting room. A mirror shows the person in the style you are looking at (owned or not), portraits pick who,
// icon tabs pick the set, filters split what you own from what is for sale, and every card says Wearing, Owned or its price.
let wdFilter = 'all', wdTry = null;
function wdDrawTo(cv, person, st, color) {
  if (!cv || !st) return;
  try { const rec = G.outfitPreview(person, st, color || null); if (!rec) return; const f = v6frame(rec, 'idle', 0), c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false; c.drawImage(f, 0, 0, cv.width, cv.height); } catch (e) { /* no preview */ }
}
function presetsHtml() {
  const first = id => id === 'you' ? 'You' : G.wardrobeName(id).split(' ')[0], sets = G.WD().sets, ic = id => sets.find(s => s.id === id)?.icon || '';
  return `<div class="wd-presets">${G.PRESET_SLOTS.map(n => { const p = G.outfitPreset(n);
    return `<div class="r-card wd-preset${p ? ' full' : ''}"><div class="wd-preset-head"><span class="wd-preset-n">${n}</span><b>Preset ${n}</b><small>${p ? 'Saved on day ' + p.at : 'Empty'}</small></div>${p ? `<ul class="wd-preset-list">${G.presetSummary(p).map(r => `<li><span aria-hidden="true">${ic(r.set)}</span>${esc(r.name)} <small>${esc(sets.find(s => s.id === r.set)?.name || 'Everyday')}</small></li>`).join('')}</ul>` : '<p class="fmeta">Dress everyone the way you like, then save it here.</p>'}
      <div class="btns"><button class="primary" data-w="preset-apply" data-v="${n}" ${p ? '' : 'disabled'}>Apply ${n}</button><button class="ghost" data-w="preset-save" data-v="${n}">${p ? 'Overwrite' : 'Save'} ${n}</button>${p ? `<button class="ghost" data-w="preset-clear" data-v="${n}" aria-label="Clear preset ${n}">Clear</button>` : ''}</div></div>`; }).join('')}</div>
    <h3 class="section">Default outfits</h3><div class="btns"><button class="ghost" data-w="wear" data-v="everyday">${G.wornSet('you') === 'everyday' ? 'Wearing Every Day Clothes' : 'Wear Every Day Clothes'}</button><button class="ghost" data-w="partydefault">Return my Party to Default Outfits</button></div><small>Default outfits are everyday clothes in their original colors.</small>`;
}
function renderWardrobe() {
  const people = G.wardrobePeople(); if (!people.includes(wdPerson)) wdPerson = 'you';
  const worn = G.wornSet(wdPerson), set = wdSet || worn, sets = G.WD().sets, setDef = sets.find(s => s.id === set) || sets[0], first = id => id === 'you' ? 'You' : G.wardrobeName(id).split(' ')[0];
  let h = `<p class="fmeta">Outfits are cosmetic. Swimwear can be worn anywhere; its swimming XP bonus counts only while the wearer swims (+${G.WD().bonus.swimHeroPct}% for you, +${G.WD().bonus.swimFollowerPct}% for each follower in swimwear, up to +${G.WD().bonus.swimCapPct}%). Right now: <b>+${G.swimBonusPct()}%</b>.</p>`;
  h += `<div class="wd-people" role="tablist" aria-label="Who to dress">${people.map(id => `<button class="wd-person${id === wdPerson ? ' on' : ''}" role="tab" aria-selected="${id === wdPerson}" data-w="person" data-v="${id}"><span class="wd-face" style="--c:${id === 'you' ? '#3a6ab0' : G.npcInfo(id)?.cloak || '#556'}">${esc(first(id)[0])}</span><b>${esc(first(id))}</b><small>${esc(sets.find(s => s.id === G.wornSet(id))?.name || 'Everyday')}</small></button>`).join('')}</div>`;
  h += `<div class="wd-sets" role="tablist" aria-label="Outfit sets">${sets.map(s => `<button class="wd-set${s.id === set ? ' on' : ''}" role="tab" aria-selected="${s.id === set}" data-w="set" data-v="${s.id}"><span aria-hidden="true">${s.icon || ''}</span><b>${esc(s.name)}</b>${s.id === worn ? '<i>worn</i>' : ''}</button>`).join('')}<button class="wd-set${set === 'presets' ? ' on' : ''}" role="tab" aria-selected="${set === 'presets'}" data-w="set" data-v="presets"><span aria-hidden="true">🤖</span><b>Presets</b></button></div><p class="fmeta wd-blurb">${set === 'presets' ? 'Save what you and your followers are wearing as a preset (six slots), apply it later, or send everyone back to default outfits.' : esc(setDef.blurb)}</p>`;
  if (set === 'presets') return h + presetsHtml();
  if (set === 'everyday') {
    const own = wdPerson !== 'you' && G.followerWardrobeAvailable(wdPerson), chosen = own ? G.followerWardrobe(wdPerson) : null;
    h += `<div class="btns" style="margin-top:8px"><button class="${worn === 'everyday' ? 'primary' : 'ghost'}" data-w="wear" data-v="everyday">${worn === 'everyday' ? 'Wearing Every Day Clothes' : 'Wear Every Day Clothes'}</button><button class="ghost" data-w="partydefault">Return my Party to Default Outfits</button></div>`;
    if (own) h += `<div class="fquest"><b>Clothing colors</b><div class="btns"><button class="${!chosen ? 'primary' : 'ghost'}" data-w="ecolor" data-v="original">Original</button>${G.WARDROBE_PRESETS.map(p => `<button class="${chosen?.id === p.id ? 'primary' : 'ghost'}" data-w="ecolor" data-v="${p.id}">${p.name}</button>`).join('')}<label class="ghost" style="padding:6px 10px">Custom <input type="color" data-w="ecustom" value="${chosen?.color || G.D.sprites.people[wdPerson].primary}"></label></div></div>`;
    else h += `<p class="fmeta">Your everyday look comes from your crest colors and your gear.</p>`;
    return h;
  }
  const all = G.wardrobeStyles(set).filter(st => G.styleFits(st, wdPerson)), cur = G.S.wardrobe.sets?.[wdPerson]?.[set], wearing = G.outfitChoice(wdPerson)?.style.id;
  const styles = all.filter(st => wdFilter === 'all' || (wdFilter === 'owned') === G.styleOwned(st));
  const sel = wdPick && all.some(s => s.id === wdPick) ? wdPick : (cur?.style || all.find(G.styleOwned)?.id || all[0]?.id); wdPick = sel;
  const selSt = all.find(s => s.id === sel), selOwn = selSt && G.styleOwned(selSt), isOn = selSt && wearing === sel && worn === set, color = wdTry || cur?.color || G.WD().colors[0];
  if (selSt) h += `<div class="wd-mirror r-card"><canvas class="wd-big" data-big="1" width="128" height="128" aria-label="${esc(first(wdPerson))} in the ${esc(selSt.name)}"></canvas><div class="wd-mirror-info"><span class="r-badge ${isOn ? 'love' : selOwn ? 'kin' : ''}">${isOn ? 'Wearing' : selOwn ? 'Owned' : 'Trying on'}</span><h3>${esc(selSt.name)}</h3><p>${esc(selSt.blurb)}</p>${selOwn ? '' : `<p class="wd-where">${wdWhere(selSt)}</p>`}<div class="btns">${selOwn ? `<button class="${isOn ? 'ghost' : 'primary'}" data-w="style" data-v="${selSt.id}" ${isOn ? 'disabled' : ''}>${isOn ? 'Wearing it' : 'Wear ' + (wdPerson === 'you' ? 'it' : 'on ' + esc(first(wdPerson)))}</button>` : '<button class="ghost" disabled>Not owned yet</button>'}${styles.some(G.styleOwned) ? '<button class="ghost" data-w="all">Dress my party like this</button>' : ''}</div></div></div>`;
  h += `<div class="fquest"><b>Color</b><div class="btns wd-colors">${G.WD().colors.map(c => `<button class="ghost wdsw${c.toLowerCase() === String(color).toLowerCase() ? ' on' : ''}" data-w="color" data-v="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}<label class="ghost" style="padding:6px 10px">Custom <input type="color" data-w="ccustom" value="${color}"></label></div></div>`;
  h += `<div class="wd-filters" role="group" aria-label="Show">${[['all', 'All'], ['owned', 'Owned'], ['shop', 'To buy']].map(([k, l]) => `<button class="${wdFilter === k ? 'primary' : 'ghost'}" data-w="filter" data-v="${k}">${l}${k === 'all' ? ` (${all.length})` : k === 'owned' ? ` (${all.filter(G.styleOwned).length})` : ` (${all.filter(s => !G.styleOwned(s)).length})`}</button>`).join('')}</div>`;
  h += `<ul class="wd-grid">` + (styles.length ? styles.map(st => { const own = G.styleOwned(st), on = wearing === st.id && worn === set;
    return `<li><button class="wd-card${st.id === sel ? ' sel' : ''}${on ? ' worn' : ''}" data-w="pick" data-v="${st.id}" aria-pressed="${st.id === sel}"><canvas data-prev="${st.id}" width="96" height="96"></canvas><b>${esc(st.name)}</b><span class="wd-state ${on ? 'on' : own ? 'own' : 'buy'}">${on ? 'Wearing' : own ? 'Owned' : st.exclusiveTo ? 'Follower gift' : st.price + ' gold'}</span></button></li>`; }).join('') : `<li class="empty">Nothing here.</li>`) + '</ul>';
  return h;
}
function bindWardrobe(body) {
  const draw = () => { const set = wdSet || G.wornSet(wdPerson), sets = G.S.wardrobe.sets?.[wdPerson] || {}, big = body.querySelector('canvas[data-big]'), ps = G.WD().styles.find(s => s.id === wdPick); if (big && ps) wdDrawTo(big, wdPerson, ps, wdTry || sets[set]?.color || null); body.querySelectorAll('canvas[data-prev]').forEach(cv => { const st = G.WD().styles.find(s => s.id === cv.dataset.prev); wdDrawTo(cv, wdPerson, st, wdTry || sets[st?.set]?.color || null); }); };
  draw();
  body.onchange = e => { const t = e.target; if (t.matches('[data-w="ecustom"]')) { G.setFollowerWardrobe(wdPerson, 'custom', t.value); renderSheet(); } else if (t.matches('[data-w="ccustom"]')) { const set = wdSet || G.wornSet(wdPerson); wdTry = t.value; if (wdPick) G.setOutfit(wdPerson, set, wdPick, t.value); renderSheet(); } };
  body.onclick = e => {
    const b = e.target.closest('[data-w]'); if (!b) return; const a = b.dataset.w, v = b.dataset.v, set = wdSet || G.wornSet(wdPerson);
    if (a === 'person') { wdPerson = v; if (wdSet !== 'presets') wdSet = null; wdPick = null; wdTry = null; }
    else if (a === 'pick') { wdPick = v; }
    else if (a === 'filter') { wdFilter = v; }
    else if (a === 'set') { wdSet = v; wdPick = null; wdTry = null; if (v === 'everyday') { /* browse only; Wear everyday clothes puts them on */ } }
    else if (a === 'wear') { G.setWornSet(a === 'wear' && wdSet === 'presets' ? 'you' : wdPerson, v); if (wdSet === 'presets') toast('You are wearing every day clothes.', 'good'); }
    else if (a === 'preset-save') { if (G.savePreset(v)) toast(`Preset ${v} saved: everyone's outfit.`, 'good'); }
    else if (a === 'preset-apply') { const r = G.applyPreset(v); if (r) toast(r.applied ? `Preset ${v} applied to ${r.applied} ${r.applied === 1 ? 'person' : 'people'}.${r.skipped ? ` ${r.skipped} not here right now.` : ''}` : 'Nobody from that preset is here right now.', r.applied ? 'good' : ''); }
    else if (a === 'preset-clear') { G.clearPreset(v); toast(`Preset ${v} cleared.`, ''); }
    else if (a === 'partydefault') { const n = G.partyToDefault(); toast(n ? 'Your party is back in default outfits.' : 'No followers to change.', n ? 'good' : ''); }
    else if (a === 'ecolor') G.setFollowerWardrobe(wdPerson, v);
    else if (a === 'style') { wdPick = v; if (G.setOutfit(wdPerson, set, v)) toast(`${G.wardrobeName(wdPerson).split(' ')[0]} puts on the ${G.WD().styles.find(s => s.id === v).name.toLowerCase()}.`, 'good'); }
    else if (a === 'color') { wdTry = v; if (wdPick) G.setOutfit(wdPerson, set, wdPick, v); }   // preview the color; recolor it too when you own it
    else if (a === 'all') { const n = G.dressEveryone(set, wdPick, G.S.wardrobe.sets?.[wdPerson]?.[set]?.color); toast(n ? `Dressed ${n} ${n === 1 ? 'person' : 'people'}.` : 'That outfit does not fit everyone yet.', n ? 'good' : ''); }
    renderSheet();
  };
}
function renderFollowers() {
  if (packSel && G.partyIds().includes(packSel)) return renderPack(packSel); packSel = null;
  const S = G.S, F = G.D.followers, party = G.partyIds(), dests = G.destinations();
  const cards = G.followerList().map(def => {
    const n = G.npcInfo(def.id), m = S.markbook.met[def.id], act = party.includes(def.id), wait = G.waitingAt(def.id);
    const d = G.relDays(def.id), kind = G.bondKind(def.id), why = G.recruitWhy(def.id), st = G.questState(def.id);
    const miss = G.missingInfo(def.id), where = act ? 'Traveling with you' : miss ? 'Missing: ' + G.missingStatus(def.id) : wait ? 'Waiting at ' + (dests.find(x => x.id === wait)?.name || 'home') : m ? `At home in ${n.where}` : `In ${n.where}, not met yet`;
    const badge = kind === 'romance' ? '<span class="r-badge love">Romance</span>' : kind === 'kinship' ? '<span class="r-badge kin">Kinship</span>' : '';
    let h = `<li class="r-card fcard" data-f="${def.id}"><div class="fhead"><span class="fport" style="--c:${n.cloak};--s:${n.skin}">${esc(n.name[0])}</span><span class="grow"><b>${esc(n.name)}</b> ${badge}<small>${esc(def.roleLabel)}${def.guild ? ' · ' + esc(G.guildDef(def.guild).name) : ''}<br>${esc(where)}${m ? ` · affection ${m.affection}%` : ''}</small></span></div>`;
    if (!m) return h + '</li>';
    const bonus = kind === 'romance' ? F.romance.bonus : kind === 'kinship' ? F.kinship.bonus : 0;
    h += `<p class="fmeta">Days together: <b>${d.actual}</b> · Kinship ${kind ? 'bonded' : Math.min(d.kin, def.kinFrom ?? F.kinship.from) + '/' + (def.kinFrom ?? F.kinship.from) + ' days'} · Romance ${kind === 'romance' ? 'bonded' : Math.min(d.rom, F.romance.from) + '/' + F.romance.from + ' days'}${bonus ? ` · morning XP +${bonus}%` : ''}${(def.weapons || []).length > 1 ? ` · wielding <b>${esc(G.followerWeapon(def.id).name)}</b> (${G.followerWeapon(def.id).ranged ? 'ranged' : 'close up'})` : ''}</p>`;
    { const tasks = G.lifeTasks(def.id); if (tasks.length) h += `<details class="fplans"><summary><b>${esc(n.name.split(' ')[0])}'s plans</b> · ${tasks.filter(t => t.done).length} of ${tasks.length} done</summary><ul class="list">${tasks.map(t => `<li class="row"><span class="grow"><b>${t.done ? '✓ ' : ''}${esc(t.task)}</b><small>${t.done ? 'Done' : esc(t.progress)}${!t.done && !act ? ' · travel with them to make progress' : ''}</small></span></li>`).join('')}</ul></details>`; }
    if (miss) h += `<p class="fmeta"><b>Party status: removed (missing).</b> ${esc(G.missingStatus(def.id))}. ${G.kidnapLeft(def.id)} captor(s) left.</p><div class="btns"><button class="primary" data-a="findmissing" data-id="${def.id}">Show on compass</button></div>`;
    h += '<div class="btns">';
    h += act ? `<button class="ghost" disabled>In your party</button>` : `<button class="primary" data-a="join" data-id="${def.id}" ${why ? 'disabled' : ''}>Join Party${G.followerFee(def.id) ? ` (${G.followerFee(def.id).toLocaleString('en-US')} G, once)` : ''}</button>`;
    if (def.endorse && S.followers.paid?.[def.id]) h += S.followers.endorsed?.[def.id] ? `<span class="r-badge kin">Endorsed</span>` : `<button class="ghost" data-a="endorse" data-id="${def.id}" ${G.endorseWhy(def.id) ? 'disabled' : ''} title="${esc(G.endorseWhy(def.id))}">Endorsement (${def.endorse.cost} G, once)</button>`;
    h += `<select class="r-input" data-dest="${def.id}" aria-label="Property for ${esc(n.name)}" ${act ? '' : 'disabled'}>${dests.filter(x => !x.only || x.only === def.id).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button class="ghost" data-a="send" data-id="${def.id}" ${act ? '' : 'disabled'}>Send to Property</button>`;
    if (def.id === 'annastasia') h += `<button class="ghost" data-a="outfit" data-id="${def.id}">Wardrobe: ${esc((G.annaOutfits().find(o => o.id === S.anna.outfit) || {}).name || 'Blue gown')}</button>`;
    if (G.followerWardrobeAvailable(def.id)) { const chosen = G.followerWardrobe(def.id); h += `<button class="ghost" data-a="wardrobe" data-id="${def.id}" aria-expanded="${wardrobeSel === def.id}">Wardrobe: ${esc(G.WARDROBE_PRESETS.find(p=>p.id===chosen?.id)?.name || (chosen ? 'Custom' : 'Original'))}</button>`; }
    if ((def.weapons || []).length > 1) { h += G.followerWeapons(def.id).map(w=>`<button class="${G.followerWeapon(def.id)?.id===w.id?'primary':'ghost'}" data-a="wchoose" data-id="${def.id}" data-weapon="${w.id}" aria-pressed="${G.followerWeapon(def.id)?.id===w.id}" ${act?'':'disabled'}>${w.ranged?'Ranged':'Melee'}: ${esc(w.name)}</button>`).join(''); }
    h += `<button class="ghost" data-a="talk" data-id="${def.id}" ${act && G.followerTalk() !== 'never' ? '' : 'disabled'}>Talk</button><button class="ghost" data-a="dance" data-id="${def.id}" ${act ? '' : 'disabled'}>Dance</button><button class="ghost" data-a="pack" data-id="${def.id}" ${act ? '' : 'disabled'}>Pack and trade</button><button class="ghost" data-a="book" data-id="${def.id}">MarkBook</button></div>`;
    if (wardrobeSel === def.id && G.followerWardrobeAvailable(def.id)) {
      const chosen = G.followerWardrobe(def.id), initial = chosen?.color || G.D.sprites.people[def.id].primary;
      h += `<div class="fquest"><b>Clothing colors</b><div class="btns">${G.WARDROBE_PRESETS.map(p=>`<button class="${chosen?.id===p.id?'primary':'ghost'}" data-a="wardrobe-preset" data-id="${def.id}" data-v="${p.id}" aria-pressed="${chosen?.id===p.id}"><span style="display:inline-block;width:12px;height:12px;border-radius:2px;background:${p.color}"></span> ${p.name}</button>`).join('')}<button class="ghost" data-a="wardrobe-preset" data-id="${def.id}" data-v="original" aria-pressed="${!chosen}">Original</button></div><p><label>Custom color <input type="color" data-wardrobe-color="${def.id}" value="${/^#[0-9a-f]{6}$/i.test(initial)?initial:'#42634f'}"></label></p><small>Appearance only. Your follower keeps their equipment, abilities and relationship.</small></div>`;
    }
    if (!act && why) h += `<p class="note">${esc(why)}</p>`;
    // sealing and gifts (they must be with you)
    if (act) {
      const kw = G.offerWhy(def.id, 'kinship'), rw = G.offerWhy(def.id, 'romance'), rows = [];
      if (!kind) rows.push(`<button class="ghost" data-a="kin" data-id="${def.id}" ${kw ? 'disabled' : ''}>Offer necklace</button>`);
      if (kind !== 'romance') rows.push(`<button class="ghost" data-a="rom" data-id="${def.id}" ${rw ? 'disabled' : ''}>Offer ring</button>`);
      for (const o of F.offers.filter(o => o.days && (S.inv[o.item] > 0))) rows.push(`<button class="ghost" data-a="gift" data-id="${def.id}" data-item="${o.item}" ${G.acceleratorWhy(def.id, o.item) ? 'disabled' : ''}>Give ${esc(o.name)} (${S.inv[o.item]})</button>`);
      if (rows.length) h += `<div class="btns">${rows.join('')}</div>`;
      const hint = !kind ? kw : kind === 'kinship' ? rw : '';
      if (hint) h += `<p class="note">${esc(hint)}</p>`;
    }
    if (def.talents?.length) h += `<div class="fquest"><b>Latent talents</b><ul class="list">${G.talentStatus(def.id).map(t => `<li class="row"><span class="grow"><b>${esc(t.name)}</b><small>${t.unlocked ? esc(t.text) : `Awakens after ${t.days} days together (${Math.min(t.have, t.days)} so far)`}</small></span><span class="num">${t.unlocked ? 'Awake' : 'Latent'}</span></li>`).join('')}</ul></div>`;   // v0.47.13
    if (kind === 'romance') {
      h += `<p class="note"><b>${esc(def.buffName)}:</b> ${esc(def.buffText)}</p>`;
      if (def.perkText) h += `<p class="note"><b>Perk while with you:</b> ${esc(def.perkText)}</p>`;   // v0.41
      if (def.id === 'ines') h += `<div class="btns"><button class="ghost" data-a="route" data-id="ines" ${act ? '' : 'disabled'}>Ask Ines for a route hint</button></div>`;
      const q = def.quest;
      if (st && q) {
        h += `<div class="fquest"><b>${esc(q.title)}</b>`;
        if (st.step === 0) h += `<small>${esc(q.accept)}</small><div class="btns"><button class="primary" data-a="qaccept" data-id="${def.id}">Accept the quest</button></div>`;
        else if (st.step === 1) h += `<small>${esc(q.clue)}</small>`;
        else if (st.step === 2) h += `<small>You have ${esc(q.itemName)}.</small><div class="btns"><button class="primary" data-a="qdone" data-id="${def.id}" ${act ? '' : 'disabled'}>Hand it over</button></div>${act ? '' : '<small>They must be with you.</small>'}`;
        else h += `<small>Done. 150 gold and a keepsake, with thanks.</small><div class="btns"><button class="ghost" data-a="qscene" data-id="${def.id}">Replay the scene</button></div>`;
        h += '</div>';
      }
    }
    return h + '</li>';
  }).join('');
  const st = S.followers.settings || {}, opt = (list, cur, k) => list.map(o => `<button class="${o.id === cur ? 'primary' : 'ghost'}" data-fs="${k}" data-v="${o.id}" aria-pressed="${o.id === cur}">${esc(o.name)}</button>`).join('');
  const settings = `<h3 class="section">Follower settings</h3><div class="r-card fcard"><b>How far behind you</b><div class="btns">${opt(F.distances, st.distance, 'distance')}</div><small>${esc((F.distances.find(d => d.id === st.distance) || {}).text || '')}</small>
    <p><b>How much they talk</b></p><div class="btns">${opt(F.talkModes, st.talk, 'talk')}</div><small>${esc((F.talkModes.find(d => d.id === st.talk) || {}).text || '')}</small></div><div class="r-card fcard"><b>Combat orders</b><p><label><input type="checkbox" data-fauto ${st.autoAttack!==false?'checked':''}> Attack aggressive mobs</label></p><div class="btns">${opt([{id:'hold',name:'Hold formation'},{id:'guard',name:'Guard'},{id:'charge',name:'Charge'}],st.pattern||'hold','pattern')}</div><small>Hold stays in rank (default). Guard intercepts nearby foes; Charge pursues farther, then returns. Ranged fighters retain their weapon range. Peaceful mobs are protected in every mode.</small></div>`;
  const cap = G.followerCap(), progress = G.followerProgress(), expanded = G.entourageOn();
  const skill = (id, name, color) => {
    const xp = S.skills[id] || 0, lv = G.levelOf(xp), lo = G.xpFor(lv), hi = G.xpFor(lv + 1);
    const pct = lv >= G.D.skills.maxLevel ? 100 : Math.max(0, Math.min(100, Math.round((xp - lo) * 100 / (hi - lo))));
    return `<li class="row"><span class="lvl">${lv}</span><span class="grow"><b>${name}</b><small>${xp.toLocaleString()} XP · ${lv >= G.D.skills.maxLevel ? 'Max level' : (hi - xp).toLocaleString() + ' XP to next level'}</small><div class="meter"><i style="width:${pct}%;background:${color}"></i></div></span></li>`;
  };
  const next = progress.next, available = Math.max(0, cap - party.length);
  const slotLabel = party.length > cap ? 'Over capacity by ' + (party.length - cap) : available === 0 ? 'Party full' : available + (available === 1 ? ' slot available' : ' slots available');
  return `<h3 class="section">The Entourage: Followers II 👑</h3>
    <div class="r-card fcard">
      <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px"><b>Followers ${party.length} / ${cap}</b><small>${slotLabel}</small></div>
      <div class="meter" role="meter" aria-label="Active follower capacity" aria-valuemin="0" aria-valuemax="${cap}" aria-valuenow="${Math.min(cap, party.length)}"><i style="width:${Math.min(100, Math.round(party.length * 100 / cap))}%;background:#d7b85e"></i></div>
      <div style="display:block;margin-top:8px"><small style="display:block">${progress.levels} skill levels earned</small><p class="note" style="margin:4px 0 0">${expanded ? (next ? 'Next unlock: ' + next.cap + ' followers · ' + (next.levels - progress.levels) + ' more skill levels.' : 'Maximum capacity unlocked') : 'Classic capacity · Enable The Entourage in System > AddOns.'}</p></div>
      ${party.length > cap ? '<p class="note">Your followers are safe. Send some to a property before recruiting more.</p>' : ''}
      <p class="note" style="margin-bottom:0"><b>Travel tip:</b> Four followers are recommended for easier navigation and combat.</p>
    </div>
    <h3 class="section">Relationship experience</h3><ul class="list">${skill('kinship', 'Kinship', '#8fbf7a')}${skill('romance', 'Romance', '#d67a9a')}</ul>
    <p class="note">Each full day together earns 10 Kinship XP and 5 Romance XP. Friendship gifts, romantic gifts, sealed bonds and household activities also build experience. Existing relationship days and sealed bonds count. XP does not replace the necklace, ring or existing relationship requirements.</p>
    <p class="note">Fighters fight, medics heal and advisers give tips. Followers cannot die. The two researchers do not travel together. Recruit eligible people individually, or send them to your properties. People you freed who become Followers or Thanes appear here (People > Staff). Press F to open this menu.</p>
    <p class="note">${esc(G.S.followers.bonus?.percent && G.bonusPercent() ? `Today's morning bonus: +${G.bonusPercent()}% XP.` : 'Sleep at an inn or your Hall with a bonded follower for a morning XP bonus (up to 20%).')}</p>
    ${settings}<h3 class="section">Your followers</h3><ul class="list fcards">${cards}</ul>`;
}
function bindFollowers(body) {
  body.onchange=e=>{if(e.target.matches('[data-wardrobe-color]')){G.setFollowerWardrobe(e.target.dataset.wardrobeColor,'custom',e.target.value);renderSheet();return;}if(e.target.matches('[data-fauto]')){G.setFollowerSetting('autoAttack',e.target.checked);renderSheet();}};
  body.onclick = e => {
    const fs = e.target.closest('[data-fs]'); if (fs) { G.setFollowerSetting(fs.dataset.fs, fs.dataset.v); renderSheet(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.dataset.id, a = b.dataset.a, name = G.npcInfo(id).name.split(' ')[0];
    if (a === 'wardrobe') { wardrobeSel = wardrobeSel===id ? null : id; renderSheet(); return; }
    if (a === 'wardrobe-preset') { G.setFollowerWardrobe(id,b.dataset.v); renderSheet(); return; }
    if (a === 'pack') { packSel = id; renderSheet(); return; }
    if (a === 'pback') { packSel = null; renderSheet(); return; }
    if (a === 'pgold' || a === 'ptake' || a === 'pgive' || a === 'pbuy' || a === 'psell') { const it = b.dataset.item, nn = +b.dataset.n || 0;
      const r = a === 'pgold' ? (nn > 0 ? G.packGive(id, 'gold', nn) : G.packTake(id, 'gold', -nn)) : a === 'ptake' ? G.packTake(id, it) : a === 'pgive' ? G.packGive(id, it) : a === 'pbuy' ? G.packBuy(id, it) : G.packSell(id, it);
      toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); return; }
    if (a === 'findmissing') { G.S.compass.guide = { kind: 'objective', id: 'rescue:kidnap_' + id }; G.S.compass.show = true; G.autosave(); toast(G.missingStatus(id), 'gold'); refreshHud(); }
    if (a === 'join') { if (G.joinParty(id)) toast(G.followerDef(id).join, 'good'); }
    else if (a === 'endorse') { if (G.endorse(id)) toast(`${name} will support your claim.`, 'gold big'); }
    else if (a === 'send') { const dest = body.querySelector(`[data-dest="${id}"]`).value; G.sendToProperty(id, dest); toast(`${name} will wait outside. Join Party when you are back.`); }
    else if (a === 'outfit') { const L = G.annaOutfits(), i = L.findIndex(o => o.id === G.S.anna.outfit); G.setAnnaOutfit(L[(i + 1) % L.length].id); toast(`Annastasia changes into the ${L[(i + 1) % L.length].name.toLowerCase()}.`, 'good'); renderSheet(); return; }
    else if(a==='wchoose'){const w=G.chooseFollowerWeapon(id,b.dataset.weapon);if(w)toast(`${name} switches to the ${w.name}.`,'good');renderSheet();return;}
    else if (a === 'wswitch') { const w = G.switchFollowerWeapon(id); if (w) toast(`${name} switches to the ${w.name}.`, 'good'); renderSheet(); return; }
    else if (a === 'dance') { const why = UI.handlers.onDance(id); if (why) toast(why); else closeSheet(); }
    else if (a === 'talk') { const l = G.followerChat(id); toast(l ? `${name}: ${l}` : `${name} has nothing to say.`, ''); return; }
    else if (a === 'book') return openMenu('markbook');
    else if (a === 'kin' || a === 'rom') { const r = G.offerBond(id, a === 'kin' ? 'kinship' : 'romance'); toast(r.msg, r.ok ? 'gold big' : ''); }
    else if (a === 'gift') { const r = G.giveAccelerator(id, b.dataset.item); toast(r.msg, r.ok ? 'good' : ''); }
    else if (a === 'route') { const tx = Math.floor(G.S.pos.x / 32), ty = Math.floor(G.S.pos.y / 32); toast(`Ines: ${G.placeNow() && /gloom/.test(G.placeNow()) ? G.campHint(tx, ty) : G.nearestChestHint(tx, ty)}`, 'good big'); }
    else if (a === 'qaccept') { G.acceptRomanceQuest(id); toast('Quest started. Check the glowing spot.', 'good'); }
    else if (a === 'qdone') { const q = G.completeRomanceQuest(id); if (q) { refreshHud(); closeSheet(); UI.handlers.onCutscene(q.cutscene); toast(`Quest complete: ${q.title}`, 'gold big'); return; } }
    else if (a === 'qscene') { UI.handlers.onCutscene(G.romanceQuest(id).cutscene); return; }
    refreshHud(); renderSheet();
  };
}

let compSel = null;
const EMO = { lumen: '💡', horse: '🐎', dog: '🐕', cat: '🐈', eagle: '🦅', fish: '🐠' };
function renderCompanions() {
  const S = G.S, jd = G.hasJumpDrive(), sel = compSel || (jd ? 'lumen' : 'horse'), cnt = { horse: `${G.stableHorses().length}/${G.HORSE_CAP()}`, dog: `${G.petList('dog').length}/${G.PET_CAP}`, cat: `${G.petList('cat').length}/${G.PET_CAP}`, eagle: `${G.petList('eagle').length}/${G.PET_CAP}`, fish: `${G.petList('fish').length}/${G.PET_CAP}` };
  const badge = (k, name, c) => `<button class="comp-badge ${sel === k ? 'on' : ''}" data-comp="${k}" aria-pressed="${sel === k}" aria-label="${name}"><span class="circ"><span class="emo" aria-hidden="true">${EMO[k]}</span></span><small>${name}${c ? ' ' + c + (c.split('/')[0] === c.split('/')[1] ? ' · Full' : '') : ''}</small></button>`;
  const badges = `<div class="comp-badges">${jd ? badge('lumen', S.familiar.name || 'Lumen', '') : ''}${badge('horse', 'Horse', cnt.horse)}${badge('dog', 'Dog', cnt.dog)}${badge('cat', 'Cat', cnt.cat)}${badge('eagle', 'Eagle', cnt.eagle)}${G.fishOn() || G.petList('fish').length || G.giftedCompanions().some(g=>g.pet_type==='fish') ? badge('fish', 'Fish', cnt.fish) : ''}</div><p class="note">You can keep ${G.PET_CAP} of each kind of pet (dogs, cats, eagles, fish) and ${G.HORSE_CAP()} horses. One of each kind travels with you at a time.</p>`;
  const kind=sel==='lumen'?'dog':sel;
  return badges + (sel === 'lumen' && jd ? renderLumenCompanions() : (kind === 'horse' ? horseCard() : petCard(kind)) + companionOwnership(kind));
}
// Use the same rendered sprite as gameplay, rather than a generic emoji or coat swatch.
const animalPreviewCache=new Map();
function companionArt(id) {
  const sc=globalThis.CODEMARK_GAME?.()?.scene?.scenes?.find(x=>x.slimes);
  if(!sc)return '';
  if(!animalPreviewCache.has(id)){
    try {
      const spec=G.D.sprites?.animals?.[id],key=spec?registerAnimal(sc,id,spec):'fishpet_'+id;
      if(!key||!sc.textures.exists(key))return id.startsWith('fish_')?'<span class="note" role="img" aria-label="Artwork unavailable">🐟</span>':id.startsWith('eagle_')?'<span class="note" role="img" aria-label="Artwork unavailable">🦅</span>':'';
      const tex=sc.textures.get(key),frame=spec?tex.get('idle_0'):tex.get();
      let c=document.createElement('canvas');c.width=frame.cutWidth;c.height=frame.cutHeight;
      c.getContext('2d').drawImage(frame.source.image,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,0,0,c.width,c.height);
      if(id.startsWith('eagle_')||id.startsWith('fish_')||G.breedDef(id)?.breedBonus){
        // The gameplay frame includes transparent flight space. Crop only the shop thumbnail.
        const {data}=c.getContext('2d').getImageData(0,0,c.width,c.height);
        let x0=c.width,y0=c.height,x1=-1,y1=-1;
        for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
        if(x1<x0)return '<span class="note" role="img" aria-label="Artwork unavailable">'+(id.startsWith('fish_')?'🐟':id.startsWith('eagle_')?'🦅':'🐕')+'</span>';
        const cropped=document.createElement('canvas');cropped.width=x1-x0+5;cropped.height=y1-y0+5;
        cropped.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,2,2,x1-x0+1,y1-y0+1);c=cropped;
      }
      animalPreviewCache.set(id,c.toDataURL());
    }catch(e){return id.startsWith('fish_')?'<span class="note" role="img" aria-label="Artwork unavailable">🐟</span>':id.startsWith("eagle_")?'<span class="note" role="img" aria-label="Artwork unavailable">🦅</span>':'';}
  }
  return '<img src="'+animalPreviewCache.get(id)+'" alt="" width="58" height="58" style="object-fit:contain;image-rendering:auto;flex:none">';
}
function companionOwnership(kind) {
 const own=kind==='horse'?G.stableHorses().map((h,i)=>({key:i,name:h.name})):G.petList(kind).map(id=>({key:id,name:G.petName(id)}));
 const recipients=G.companionRecipients(), places=kind==='fish'?G.fishSeaHomes():G.petPlaces();
 const aquaria=kind==='fish'?G.fishAquariumPlaces():[];
 const opts=places.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+(kind==='fish'?' ('+x.x+', '+x.y+')':'')+'</option>').join('');
 return '<h3 class="section">Owned companions</h3>'+own.map(a=>{
  const tank=kind==='fish'&&G.fishAquariumEligible(a.key)&&aquaria.length?'<label>Estate aquarium <select data-aquarium>'+aquaria.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+(G.fishAquariumOccupant(x.id)?' · occupied':'')+'</option>').join('')+'</select></label><button data-animal-action="aquarium" data-kind="fish" data-key="'+esc(a.key)+'">Place in aquarium</button>':'';
  return '<div class="r-card" data-animal-row>'+ (kind==='fish'?companionArt(a.key):'')+'<b>'+esc(a.name)+'</b>'+ (kind==='fish'?'<small>'+esc('Damage: '+G.fishBehavior(a.key).hit+'/4 · '+(G.petDef(a.key)?.specialty?.label||G.petDef(a.key)?.blurb||''))+'</small>':'')+'<p><button data-animal-action="release" data-kind="'+kind+'" data-key="'+esc(a.key)+'">Release</button></p>'+tank+(recipients.length?'<label>Gift to follower <select data-recipient>'+recipients.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('')+'</select></label><label>'+(kind==='fish'?'Sea':'Home')+' <select data-home>'+(kind==='fish'?'':'<option value="">Follower home</option>')+opts+'</select></label><button data-animal-action="gift" data-kind="'+kind+'" data-key="'+esc(a.key)+'">Gift</button>':'')+'</div>';
 }).join('')+'<h3 class="section">Gifted companions</h3>'+G.giftedCompanions().filter(x=>x.pet_type===kind).map(g=>'<div class="r-card"><b>'+esc(g.custom_name)+'</b><p>'+esc(G.companionHome(g)?.name||'Home unavailable')+(kind==='fish'&&G.companionHome(g)?' ('+G.companionHome(g).x+', '+G.companionHome(g).y+')':'')+'</p><button data-animal-action="reclaim" data-key="'+esc(g.id)+'">Bring back (visit '+(kind==='fish'?'sea':'home')+')</button></div>').join('');
}
function horseCard() {
  const S = G.S, h = G.horse(), nh = G.stableHorses().length;
  return `<h3 class="section">Horse <small>${nh}/${G.HORSE_CAP()} owned</small></h3>${h ? `<ul class="list"><li class="row"><span class="grow"><b>${esc(h.name)}</b><small>${S.mounts.riding ? 'Riding' : G.horseKin() ? 'Follows you' : 'Needs more bond to follow'} · bond ${h.bond}/100</small></span><button data-pc="ride">${S.mounts.riding ? 'Dismount' : 'Mount'}</button></li></ul>
      <form class="r-card" data-pc-form="horse"><label>Name <input class="r-input" id="pcHorse" maxlength="16" value="${esc(h.name)}"></label> <button class="ghost" type="submit">Rename</button></form>` : '<p class="empty">No horse yet. Hartfield Ranch has them.</p>'}`;
}
function petCard(kind) {
  const S = G.S, id = G.petActive(kind), d = id && G.petDef(id), st = id ? G.petState(id) : '', pf = S.pets.dungeon, cap = G.PET_CAP, P = G.PETS();
  const noun = kind[0].toUpperCase() + kind.slice(1), aggro = Math.round(((id && d?.traits?.aggro) ?? P.aggro?.[kind] ?? 1) * 100), on = S.pets.buttons?.[kind] !== false && (kind === 'dog' || S.pets.buttons?.[kind]);
  const tr = id && d?.traits, trl = tr ? ` ${esc(d.blurb)} Hits for ${tr.hit}${tr.nightHit ? ' (more at night)' : ''} every ${(tr.everyMs / 1000).toFixed(1)}s${tr.game ? ' and hunts game too' : ''}.` : '';
  const extra = trl + (kind === 'fish' ? ' Aquatic companions swim beside your boat and underwater, never on land. Bold fish seek hostile targets; calm companions find reef goods and defend in nearby fights. Damage: '+(d?G.fishBehavior(d.id).hit:0)+'/4. Turn them off any time in Settings.' : kind === 'eagle' ? ' Eagles catch fish for you when you are near water and scout the area, then come back.' : kind === 'cat' ? ' Cats are the quietest company. Strays and house cats around town can be adopted.' : ' Dogs fetch drops and hunt for you.' + (d?.breedBonus ? ' ' + esc(d.breedBonus.label) : ''));
  return `<h3 class="section">${noun} <small>${G.petList(kind).length}/${cap} owned</small></h3>${id ? `<ul class="list"><li class="row"><span class="grow"><b>${esc(G.petName(id))}</b><small>${esc(d.name)} · ${st}</small></span></li></ul>
      <p><button class="${st === 'with you' ? 'primary' : 'ghost'}" data-pc="call" data-k="${kind}">Call</button> <button class="ghost" data-pc="wait" data-k="${kind}" ${st === 'with you' ? '' : 'disabled'}>Wait here</button> <button class="ghost" data-pc="camp" data-k="${kind}" ${st === 'at camp' ? 'disabled' : ''}>Send to camp</button>${kind === 'eagle' ? ` <button class="ghost" data-pc="fish">Catch a fish</button> <button class="ghost" data-pc="scout">Scout</button>` : ''}</p>
      <p><b>When you enter a dungeon</b><br><button class="${pf === 'wait' ? 'primary' : 'ghost'}" data-pc="dun" data-v="wait" aria-pressed="${pf === 'wait'}">Wait at the entrance</button> <button class="${pf === 'along' ? 'primary' : 'ghost'}" data-pc="dun" data-v="along" aria-pressed="${pf === 'along'}">Come along</button></p>
      <form class="r-card" data-pc-form="${kind}"><label>Name <input class="r-input" id="pcName" maxlength="16" value="${esc(G.petName(id))}"></label> <button class="ghost" type="submit">Rename</button></form>
      <p class="note">${kind==='fish'?'':`Joins a fight about ${aggro} percent of the time.`}${extra} The ${kind} travels one at a time. Call it from the ${noun} button on the screen any time.</p>` : `<p class="empty">No ${kind} yet. ${kind === 'dog' ? 'The Dog Shop in Aldermark sells them, and a castle gives you one.' : kind === 'cat' ? 'The Cat Shop sells them, and strays can be adopted.' : kind === 'fish' ? 'The Finwise Fish Shop in Coral Square sells them.' : 'The Bird Shop sells them.'}</p>`}
    <p><button class="${on ? 'primary' : 'ghost'}" data-pc="btn" data-k="${kind}" aria-pressed="${!!on}">${on ? `${noun} button on the screen: on (tap to hide)` : `${noun} button on the screen: off (tap to show)`}</button></p>`;
}
function renderLumenCompanions() {
  const S = G.S, F = G.D.familiar, form = F.forms?.[S.familiar.form];
  const mems = (F.memories || []).filter(m => S.flags[m.flag]);
  return `<ul class="list"><li class="row"><span class="orb"></span><span class="grow"><b>${esc(S.familiar.name)}</b><small>${S.flags.lumenOrigin ? 'LUMEN-FAMILIAR v1.0, made by Jonathan "Jon" Saphir' : 'A small light that follows you'}${form?.name ? ' · ' + esc(form.name) : ''}</small></span></li></ul>
    ${compCard('lumen', S.familiar.name || 'Lumen', 'Light familiar')}${S.flags.saltKnightPledged ? compCard('salt_knight', 'The Salt-Knight', 'Pledged blade (DRAFT)') : ''}
    <h3 class="section">Memories</h3>
    ${mems.length ? `<ul class="list">${mems.map(m => `<li class="row"><span class="grow"><b>${esc(m.title)}</b><small>${esc(m.text)}</small></span></li>`).join('')}</ul>` : '<p class="empty">Lumen does not remember much yet.</p>'}
    <h3 class="section">Form</h3><p>Lumen is a glowing orb. If you like, they can walk beside you in human form. The orb still gives the light and still switches on and off with the lamp.</p>
    <p><button data-lamp="human" class="ghost" aria-pressed="${!!S.familiar.human}">${S.familiar.human ? 'Human form: on (tap for orb only)' : 'Human form: off (tap to turn on)'}</button></p>
    <h3 class="section">Lamp</h3><p>Lumen's lamp has its own page now: Menu > Hero > Lamp.</p><p><button data-lamp="page" class="ghost">Open Lamp</button></p>
    <h3 class="section">Followers</h3><p>Tova, Orrin, Ines and Kaia can travel with you. Press F, or open People > Followers.</p>`;
}
function compCard(id, name, role) {   // v0.14.5: show or hide, follow distance and chatter, the way Followers has them
  const c = G.compCfg(id), F = G.D.followers, btn = (list, cur, k) => list.map(o => `<button class="${o.id === cur ? 'primary' : 'ghost'}" data-cs="${k}" data-id="${id}" data-v="${o.id}" aria-pressed="${o.id === cur}">${esc(o.name)}</button>`).join(' ');
  return `<h3 class="section">${esc(name)} <small>${esc(role)}</small></h3>
    <p><button class="${c.show !== false ? 'primary' : 'ghost'}" data-cs="show" data-id="${id}" data-v="${c.show !== false ? '0' : '1'}">${c.show !== false ? 'Showing (tap to hide)' : 'Hidden (tap to show)'}</button>${id === 'lumen' ? ' <small>Hidden still lights the way.</small>' : ''}</p>
    <p><b>Follow distance</b><br>${btn(F.distances, c.distance, 'distance')}</p><p><b>Chatter</b><br>${btn(F.talkModes, c.talk, 'talk')}</p>`;
}
function lampHtml() {
  const l = G.S.familiar.lamp, key = C.keyLabel(G.S.controls.keys.lamp) || 'unbound';
  return `<p>${esc(G.D.familiar.lamp.intro.replace('Press L', 'Press ' + key))}</p><p><button data-lamp="toggle" class="primary">${l.on ? 'Light on (tap to switch off)' : 'Light off (tap to switch on)'}</button></p>
    <ul class="list">${G.lampModes().map(m => { const known = l.known.includes(m.id), cur = l.mode === m.id;
      return `<li class="row"><span class="grow"><b>${esc(m.name)}${cur ? ' (active)' : ''}</b><small>${known ? `Radius ${m.light}` : 'Lumen learns this in ' + esc(G.D.world.places.find(p => p.id === m.unlock)?.name || 'a town')}</small></span>${known && !cur ? `<button data-lamp="${m.id}">Use</button>` : ''}</li>`; }).join('')}</ul>`;
}
function renderLamp() {
  const style = G.lampStyle();
  return lampHtml() + `<h3 class="section">Light style</h3><ul class="list">
    <li class="row"><span class="grow"><b>Classic${style === 'classic' ? ' (active)' : ''}</b><small>The original night light from the first versions: Lumen and you cut soft circles out of the dark. The modes above only change how far it reaches.</small></span><button data-lstyle="classic" ${style === 'classic' ? 'disabled' : ''}>Use</button></li>
    <li class="row"><span class="grow"><b>Soft${style === 'soft' ? ' (active)' : ''}</b><small>A newer, stronger light centred on you, with a bright core.</small></span><button data-lstyle="soft" ${style === 'soft' ? 'disabled' : ''}>Use</button></li>
    <li class="row"><span class="grow"><b>Simple${style === 'simple' ? ' (active)' : ''}</b><small>A flat shade with one warm glow on you. Steadier if the light ever flickers, jumps or looks cut off.</small></span><button data-lstyle="simple" ${style === 'simple' ? 'disabled' : ''}>Use</button></li></ul>
    <p><button data-lamp="reset" class="ghost">Reset the light</button></p><p class="note">If the light ever sticks or drifts, Reset puts Lumen back beside you and redraws the night. Tell us what you saw so we can fix it for good.</p>`;
}
function bindLamp(body) {
  body.onclick = e => { const b = e.target.closest('[data-lamp],[data-lstyle]'); if (!b) return;
    if (b.dataset.lstyle) G.setLampStyle(b.dataset.lstyle);
    else if (b.dataset.lamp === 'reset') { UI.handlers.onResetLight && UI.handlers.onResetLight(); toast('Lumen is back beside you', 'good'); }
    else if (b.dataset.lamp === 'toggle') G.lampToggle(); else { G.S.familiar.lamp.mode = b.dataset.lamp; G.S.familiar.lamp.on = true; G.emit('inv'); G.autosave(); }
    refreshMusicPad(); renderSheet(); };
}
function bindCompanions(body) {
  body.onsubmit = e => { e.preventDefault(); const k = e.target.dataset.pcForm; if (k === 'horse') { if (G.renameHorse($('pcHorse').value)) toast('Renamed.', 'good'); } else if (G.renamePet(G.petActive(k), $('pcName').value)) toast('Renamed.', 'good'); renderSheet(); };
  body.onclick = e => { const cb = e.target.closest('[data-comp]'); if (cb) { compSel = cb.dataset.comp; return renderSheet(); }
    const animal=e.target.closest('[data-animal-action]');
    if(animal){
      const {animalAction:a,kind:k,key}=animal.dataset;let r;
      if(a==='release'){if(!window.confirm('Release this companion? This cannot be undone.'))return; r={ok:k==='horse'?G.horseRelease(Number(key)):G.petRelease(key),msg:'Companion released.'};}
      else if(a==='gift'){const row=animal.closest('[data-animal-row]');if(!window.confirm('Gift this companion and free an owned slot?'))return;r=G.giftCompanion(k,key,row.querySelector('[data-recipient]').value,row.querySelector('[data-home]').value);}
      else if(a==='aquarium'){const row=animal.closest('[data-animal-row]');r=G.fishAquarium(key,row.querySelector('[data-aquarium]').value);}
      else r=G.reclaimCompanion(key);
      toast(r.msg,r.ok?'good':'');refreshHud();return renderSheet();
    }
    const pc = e.target.closest('[data-pc]'); if (pc) { const a = pc.dataset.pc, k = pc.dataset.k || 'dog', S = G.S, id = G.petActive(k);
      if (a === 'ride') UI.onRide && UI.onRide(); else if (a === 'call') { G.petCall(id); toast(`${G.petName(id)} ${k === 'eagle' ? 'swoops in' : 'comes running'}.`, 'good'); }
      else if (a === 'wait') { const p = UI.dogPos ? UI.dogPos(k) : S.pos; G.petWait(k, p.x, p.y); } else if (a === 'camp') G.petCamp(id); else if (a === 'dun') G.setDungeonPref(pc.dataset.v);
      else if (a === 'btn') G.setPetButton(k, !(S.pets.buttons?.[k])); else if (a === 'fish') { closeSheet(); return UI.eagleFish && UI.eagleFish(); } else if (a === 'scout') { closeSheet(); return UI.eagleScout && UI.eagleScout(); }
      refreshHud(); return renderSheet(); }
 const cs = e.target.closest('[data-cs]'); if (cs) { G.setCompanion(cs.dataset.id, cs.dataset.cs, cs.dataset.cs === 'show' ? cs.dataset.v === '1' : cs.dataset.v); return renderSheet(); }
    const b = e.target.closest('[data-lamp]'); if (!b) return;
    if (b.dataset.lamp === 'page') return openMenu('lamp');
    if (b.dataset.lamp === 'human') { G.setLumenHuman(!G.S.familiar.human); return renderSheet(); }
    if (b.dataset.lamp === 'toggle') G.lampToggle(); else { G.S.familiar.lamp.mode = b.dataset.lamp; G.S.familiar.lamp.on = true; G.emit('inv'); G.autosave(); }
    refreshMusicPad(); renderSheet(); };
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

function renderBestiary() {
  const E = G.D.items.enemies, B = G.S.bestiary || {}, ids = Object.keys(E).filter(k => !E[k].like || true);
  const seen = ids.filter(k => B[k]?.seen).length;
  const rows = ids.map(k => {
    const e = G.enemyDef(k), r = B[k];
    if (!r?.seen) return `<li class="row"><span class="grow"><b>???</b><small>Not seen yet</small></span></li>`;
    const tr = G.mobTraits(e);
    return `<li class="row"><span class="grow"><b>${esc(e.name)}</b> <span class="r-badge">${esc(G.enemyTierLabel(e.tier))}</span><br><small>Health ${e.hp} · hits for ${e.damage} · beaten ${r.kills} time${r.kills === 1 ? '' : 's'}${tr.length ? '<br>' + esc(tr.join(', ')) : ''}${e.jungle ? '<br>Lives in the Gloomwild' : e.sea ? '<br>Lives at sea' + (e.pirate ? ', in the wake of the ' + esc(G.boatDef(e.pirate)?.name || '') : '') : ''}</small></span></li>`;
  }).join('');
  const legends=Object.values(LEGENDS).map(p=>{const r=B[legendKey(p)];return r?.seen?`<li class="row"><span class="grow"><b>${esc(p.name)}</b> <span class="r-badge">Legendary</span><br><small>${esc(p.lore)} · defeated ${r.kills} time(s)</small></span></li>`:'<li class="row"><span class="grow"><b>???</b><small>Rare elite, not seen yet</small></span></li>';}).join('');
  return `<p>Everything you have met is written down here. Seen ${seen} of ${ids.length}.</p><h4>Legendary adversaries</h4><small>Rare encounters with Enemy Intelligence enabled.</small><ul class="list">${legends}</ul><h4>Known creatures</h4><ul class="list">${rows}</ul>`;
}
// v0.36.5: the Bestiary's field notes on Adaptations. A card shows the real facts once you have met it; until then, Lumen's guess.
function renderAdaptations() {
  const A = G.adaptConfig(), L = G.S.adaptLog || {}; if (!A) return '<p>Nothing here yet.</p>';
  const chip = (txt, col) => `<span class="r-badge" style="border-color:${col};color:${col}">${esc(txt)}</span>`, nm = id => A.elements[id].name;
  const total = Object.keys(A.elements).length + Object.keys(A.mutations).length + Object.keys(A.unique).filter(k => typeof A.unique[k] === 'object').length;
  const met = Object.keys(L).filter(k => k !== 'abs').length;
  const card = (key, name, col, body, guess) => L[key] ? `<li class="row"><span class="grow">${chip(name, col)} <small>met ${L[key]} time${L[key] === 1 ? '' : 's'}</small><br><small>${body}</small></span></li>` : `<li class="row"><span class="grow"><b>???</b><br><small><i>Lumen guesses: ${esc(guess)}</i></small></span></li>`;
  const els = Object.entries(A.elements).map(([id, e]) => card('e:' + id, e.name, e.color, `Weak to ${e.weak.map(nm).join(' and ')}. Resists ${e.resist.map(nm).join(' and ')}. Immune to ${nm(id)}. Plain weapons do a quarter damage.`, A.lumen.elements[id])).join('');
  const muts = Object.entries(A.mutations).map(([id, m]) => card('m:' + id, m.name, m.color, esc(m.blurb), A.lumen.mutations[id])).join('');
  const uni = Object.entries(A.unique).filter(([, u]) => typeof u === 'object').map(([id, u]) => card('u:' + id, u.name, u.color, esc(u.blurb) + ' <b>Unique.</b>', A.lumen.unique[id])).join('');
  const abs = L.abs ? `<li class="row"><span class="grow">${chip('Absolute Physical Resistance', '#ff9d8f')} <small>met ${L.abs} time${L.abs === 1 ? '' : 's'}</small><br><small>Plain weapons do nothing. Only elements hurt it.</small></span></li>` : `<li class="row"><span class="grow"><b>???</b><br><small><i>Lumen guesses: ${esc(A.lumen.absolute)}</i></small></span></li>`;
  return `<p>About ${Math.round(A.chance * 100)} in 100 foes are adapted. Weapons and spells with an element count as elemental, not plain. Met ${met} of ${total}.</p>
    <h4>Elements</h4><ul class="list">${els}</ul><h4>Mutations</h4><ul class="list">${muts}</ul><h4>Unique mutations</h4><p><small>Rare, and common on the toughest creatures.</small></p><ul class="list">${uni}</ul><h4>Absolute</h4><ul class="list">${abs}</ul>`;
}
// v0.36.7 The Tea Party Guild: the rank board and the Roll of Seven (data: jon.json teaParty; Sprite Studio v6 faces from the duel art)
const tpFace = {};
function teaFace(npc) {
  if (tpFace[npc]) return tpFace[npc];
  try { const sc = window.CODEMARK_GAME?.()?.scene?.scenes?.find(x => x.slimes); sc?.finishLate?.(); const tx = sc?.textures?.get('boss_tp_' + npc.split('_')[0]); const src = tx?.getSourceImage?.(); if (src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); const px = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h); return (tpFace[npc] = o.toDataURL()); } } catch (e) { /* the card still works without a face */ }
  return '';
}
function renderTeaParty() {
  const T = G.teaParty(); if (!T) return '<p>Nothing here yet.</p>';
  const wins = G.teaWins(), rk = G.teaRank(), cur = T.ranks[rk], nxt = T.ranks[rk + 1], mem = G.teaMembers(), found = (G.S.discovered || []).includes('merienda');
  const stat = { unmet: ['Not met', '#9aa6b2'], met: ['Met', '#9fd0ff'], tried: ['Tried', '#ffd88a'], won: ['Signed', '#8fe0a0'], waiting: ['Signed, at home', '#8fe0a0'], party: ['With you', '#ffe08a'] };
  const ladder = T.ranks.map((x, i) => { const got = i <= rk, claim = G.teaClaimable(i), done = x.reward && G.S.flags['tpRank_' + i];
    const rw = x.reward ? `${x.reward.gold} gold${Object.entries(x.reward.items || {}).map(([k, n]) => `, ${n} ${esc(G.item(k)?.name || k)}`).join('')}` : 'No reward';
    return `<li class="row"><span class="grow"><b style="${got ? '' : 'opacity:.55'}">${i + 1}. ${esc(x.name)}</b> <small>${x.wins} duel${x.wins === 1 ? '' : 's'}</small><br><small>${esc(x.blurb)}${x.reward ? ' Reward: ' + rw + '.' : ''}</small></span>${claim ? `<button class="r-btn primary" data-tpclaim="${i}">Claim</button>` : done ? '<span class="r-badge">Claimed</span>' : ''}</li>`; }).join('');
  const cards = mem.map(m => { const st = G.teaStatus(m.id), [lab, col] = stat[st], won = st === 'won' || st === 'waiting' || st === 'party', seen = won || st === 'tried', f = m.follower, face = teaFace(m.npc);
    return `<li class="row"><span style="width:56px;height:56px;flex:none;display:grid;place-items:center;border-radius:12px;background:${won ? 'rgba(232,200,104,.18)' : 'rgba(255,255,255,.06)'};border:1px solid ${won ? '#e8c868' : 'rgba(255,255,255,.15)'}">${face ? `<img src="${face}" alt="" style="max-width:52px;max-height:52px;image-rendering:pixelated;${st === 'unmet' ? 'filter:brightness(0) opacity(.5)' : ''}">` : ''}</span>
      <span class="grow"><b>${st === 'unmet' ? '???' : esc(m.name)}</b> ${f ? `<small>${esc(f.roleLabel)}</small>` : ''} <span class="r-badge" style="border-color:${col};color:${col}">${lab}</span><br>
      <small>${esc(T.hints[st])}</small>${seen ? `<br><small><span style="font-weight:700">Duel:</span> ${esc(m.gimmick)}</small>` : ''}${won ? `<br><small><span style="font-weight:700">${esc(f.buffName)}:</span> ${esc(f.buffText)}. Carries the ${esc(m.weapon?.name || 'signature weapon')}.</small>` : ''}</span></li>`; }).join('');
  return `<p>${esc(T.blurb)}</p>${found ? '' : '<p><small>Find Merienda Green on the north border of Kingdom 6 to begin.</small></p>'}
    <h4>Rank: ${esc(cur.name)}</h4><p><small>${wins} of 7 on the Roll.${nxt ? ` Next: ${esc(nxt.name)} at ${nxt.wins} duel${nxt.wins === 1 ? '' : 's'}.` : ' Nothing left to earn but the tea.'}</small></p>
    <h4>The Roll of Seven</h4><ul class="list">${cards}</ul><h4>Rank board</h4><ul class="list">${ladder}</ul>`;
}
function bindTeaParty(body) {
  body.onclick = e => { const b = e.target.closest('[data-tpclaim]'); if (!b) return; const x = G.teaClaim(+b.dataset.tpclaim); if (x) { toast(`Rank reward: ${x.name}`, 'gold big'); refreshHud(); renderSheet(); } };
}
export function openInvest(id) {
  const i = G.investments().find(x => x.id === id); if (!i) return;
  openSheet(i.name, [{
    id: 'i', label: 'Invest',
    render: () => { const why = G.investWhy(id), done = G.invested(id); return `<p>${esc(i.blurb)}</p><p class="note">Cost ${i.cost} gold. You have ${G.S.gold}.</p><div class="btns">${done ? '<span class="r-badge">Backing them</span>' : `<button class="primary" data-inv="${id}" ${why ? 'disabled' : ''}>Invest ${i.cost} gold</button>`}</div>${!done && why ? `<small>${esc(why)}</small>` : ''}`; },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-inv]'); if (!b) return; const r = G.invest(b.dataset.inv); if (r.ok) { closeSheet(); toast(r.msg, 'gold big'); dialog(i.thanks.map(l => [G.npcInfo(i.npc).name, l])); } },
  }]);
}

// v0.29.3 Royal Style: one record, two looks. Only a body flag changes; nothing in the save is touched.
export function applyRoyalStyle() { if (G.S) document.body.dataset.royal = G.royalStyle(); }
export const illustrationSVG = (il, px = 72) => `<svg class="mbill" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}" role="img" aria-label="${esc(il.title)}"><rect width="100" height="100" rx="10" fill="${il.c1}"/><circle cx="50" cy="50" r="38" fill="${il.c2}" opacity=".22"/><g transform="translate(18 18) scale(.64)" color="${il.c2}" stroke="#00000055" stroke-width="3" paint-order="stroke">${ICONS[il.icon] || ''}</g><rect x="2" y="2" width="96" height="96" rx="9" fill="none" stroke="#e8c15a" stroke-width="2.5"/></svg>`;
function onLore(list) {   // one calm toast pair, or a single summary when several arrive at once
  const L = list.filter(e => !e.silent); if (!L.length) return;
  if (L.length > 1) return toast(`${L.length} new MarkBook entries and illustrations. See People > MarkBook > Knowledge.`, 'gold');
  toast(`New MarkBook Entry: ${L[0].title}`, 'gold'); setTimeout(() => toast(`New Illustration Unlocked: ${L[0].illustration.title}`, 'good'), 900);
}
G.on(t => { if (t === 'prefs' || t === 'load') applyRoyalStyle(); });
G.on((t, info) => { if (t === 'lore') onLore(info); });
export function refreshHint() {
  const k = $('keyhint'); if (!k || !G.S) return;
  const m = G.cabinetMode(); k.dataset.cab = m; k.hidden = m === 'closed';
  const body = $('cabBody'); if (body) body.textContent = C.hintText();
  const t = k.querySelector('.cab-tab'); if (t) t.setAttribute('aria-expanded', String(m === 'open'));
}
G.on(t => { if (t === 'prefs' || t === 'load') refreshHint(); });

// Eat the first food in the bag (shared by the Bag button and the hotkey).
export function eatItem(id) {
  const it = G.item(id), S = G.S;
  if (!it?.use || !(S.inv[it.id] > 0)) return false;
  if (it.use.map) { const a = WM.readChart(it.use.map); if (!a) return false; G.take(it.id, 1); G.logEvent(`Read the ${a.name}`); toast(`${a.name}: it is now on your World Map.`, 'good'); refreshHud(); if (!$('sheet').hidden) renderSheet(); return true; }
  const thirsty = it.use.water && G.inReach(Math.floor(S.pos.x / 32), Math.floor(S.pos.y / 32)) ? Math.max(0, G.waterCap() - (S.reach?.water ?? 60)) : 0;   // v0.24.1: coconuts and baobab pulp count as a drink in the desert
  if (it.use.heal && !it.use.meal && S.hp >= S.maxHp && !thirsty) { toast('You are already at full health.'); return false; }
  G.take(it.id, 1);
  if (thirsty) S.reach.water = Math.min(G.waterCap(), S.reach.water + it.use.water);
  if (it.use.heal) S.hp = Math.min(S.maxHp, S.hp + it.use.heal);
  const m = it.use.meal && G.startMeal(it.use.meal), bonus = m ? ` · ${G.MEAL_LABEL[m.kind]} (${it.use.meal.minutes} min)` : '';
  toast(it.use.heal ? `${it.name}: +${it.use.heal} health${bonus}` : `${it.name}${bonus}`, 'good'); refreshHud(); if (!$('sheet').hidden) renderSheet();
  return true;
}
// Open a menu tab from a hotkey. JumpDrive tabs say so when locked.
export function openTab(id) {
  if (JUMPDRIVE_PAGES.includes(id) && !G.hasJumpDrive()) { toast('That needs a JumpDrive. Finish the traveler\'s quest first.'); return; }
  openMenu(id);
}
export function hotkey(r) {
  if (r.id === 'followers') return G.followersOn() ? openMenu('followers') : toast('Followers is switched off in Menu > System > AddOns.');
  if (r.id === 'lamp') { const on = G.lampToggle(); return toast(on ? 'Lumen: light on' : 'Lumen: light off'); }
  if (r.id === 'music') return Music.toggle();
  if (r.id === 'build') return openConstruction();
  if (r.id === 'wheel') return openWheel();
  if (r.id === 'spellwheel') return openSpellWheel();
  if (/^spell[1-4]$/.test(r.id)) return UI.onCastSlot && UI.onCastSlot(+r.id.slice(5) - 1);
  if (r.id === 'map') return openMapChooser();
  if (r.id === 'property') return openMenu('property');
  if (r.id === 'locate') return locateBest();
  if (r.id === 'ride') return UI.onRide && UI.onRide();
  if (r.id === 'enhance') return openEnhance();
  if (r.id === 'buffs') return openBuffs();
  if (r.id === 'slotK' || r.id === 'slotL') {
    if (r.target === 'none') return;
    if (r.target === 'eat') { const f = Object.keys(G.S.inv).find(k => G.S.inv[k] > 0 && G.item(k)?.use?.heal); return f ? eatItem(f) : toast('You have nothing to eat.'); }
    return openTab(r.target);
  }
}

// The main menu. Groups first, then the pages in each group (CodeMark Royal UI two-level tabs).
// Adding a page is one line here; hotkeys and openTab read this same list.
const MENU = [
  { id: 'hero', label: 'Hero', pages: ['skills', 'crest', 'profile', 'music', 'lamp'] },
  { id: 'gear', label: 'Backpack', pages: ['bag', 'equip'] },
  { id: 'arms', label: 'Weapons', pages: ['weapons', 'enh', 'buffs'] },
  { id: 'spells', label: 'Magic', pages: ['magic'] },
  { id: 'quests', label: 'Quests', pages: ['quests', 'cases', 'questCompass', 'jobs', 'story'] },
  { id: 'status', label: 'Status', pages: ['status'] },
  { id: 'world', label: 'World', pages: ['worldmap', 'guide', 'map', 'land', 'farm', 'guilds', 'teaparty', 'houses', 'bestiary', 'adapt', 'log'] },
  { id: 'property', label: 'Property', pages: ['property'] },
  { id: 'business', label: 'Business', pages: ['books', 'reports', 'ventures', 'estates'] },
  { id: 'people', label: 'People', pages: ['followers', 'wardrobe', 'companions', 'staff', 'horse', 'vehicle', 'markbook', 'rings'] },
  { id: 'drive', label: 'JumpDrive', pages: ['terminal', 'phone'] },
  { id: 'save', label: 'Save', pages: ['save'] },
  { id: 'system', label: 'System', pages: ['settings', 'controls', 'addons', 'difficulty'] },
];
const JUMPDRIVE_PAGES = ['profile', 'terminal', 'phone'];
export function openMenu(active) {
  const jd = G.hasJumpDrive();
  const pages = [
    { id: 'skills', label: 'Skills', render: renderSkills },
    { id: 'crest', label: 'Crests', render: renderCrest },
    { id: 'profile', label: 'Profile', render: renderProfile, bind: bindProfile, on: jd },
    { id: 'bag', label: 'Items', render: renderBag, bind: bindBag },
    { id: 'equip', label: 'Gear', render: renderEquip, bind: bindEquip },
    { id: 'weapons', label: 'Weapons', render: renderWeapons, bind: bindWeapons },
    { id: 'magic', label: 'Spells', render: renderMagic, bind: bindMagic },
    enhTab(), buffsTab(),
    { id: 'quests', label: 'Quests', render: renderQuests, bind: bindQuestJournal },
    { id: 'questCompass', label: 'Quest Compass', render: renderQuestCompass, bind: bindQuestCompass, on: G.compassOn() },
    { id: 'jobs', label: 'Jobs and Bases', render: renderJobs, bind: bindJobs },
    { id: 'story', label: 'Story', render: renderStory },
    { id: 'status', label: 'Kingdom Status', render: renderStatus },
    { id: 'worldmap', label: 'World Map', render: renderWorldMap, bind: bindWorldMap },
    { id: 'guide', label: 'Travel Guide', render: renderTravelGuide, bind: bindTravelGuide },
    { id: 'map', label: 'Town Map', render: renderMap, bind: bindMap },
    { id: 'land', label: 'Land', render: renderLand, bind: bindLand },
    { id: 'farm', label: 'Farm', render: renderFarm, bind: bindFarm, on: G.ownsLand() },
    { id: 'books', label: 'Daily Profits', render: renderBooks, on: bizOn() },
    { id: 'reports', label: 'Reports', render: renderReports, on: bizOn() },
    { id: 'ventures', label: 'Businesses', render: renderVentures, bind: ventureBind, on: G.ownedVentures().length > 0 || G.S.crew.length > 0 },
    { id: 'estates', label: 'Estates', render: renderEstates, bind: bindEstates, on: true },
    { id: 'guilds', label: 'Guilds', render: renderGuilds },
    { id: 'teaparty', label: 'Tea Party', render: renderTeaParty, bind: bindTeaParty, on: (G.S.discovered || []).includes('merienda') || G.teaWins() > 0 },
    { id: 'property', label: 'Property', render: renderProperty, bind: bindProperty },
    { id: 'houses', label: 'Houses', render: renderHouses },
    { id: 'bestiary', label: 'Bestiary', render: renderBestiary },
    { id: 'adapt', label: 'Adaptations', render: renderAdaptations },
    { id: 'log', label: 'Log', render: renderLog, bind: body => { body.onclick = e => { const b = e.target.closest('[data-logmore]'); if (!b) return; logShown = b.dataset.logmore === 'all' ? 1e9 : logShown + 80; renderSheet(); }; } },
    { id: 'followers', label: 'Followers', render: renderFollowers, bind: bindFollowers, on: G.followersOn() },
    { id: 'wardrobe', label: 'Wardrobe', render: renderWardrobe, bind: bindWardrobe, on: true },   // v0.42.1
    { id: 'horse', label: 'Horse', render: renderHorse, bind: bindHorse, on: !!G.horse() },
    { id: 'vehicle', label: 'Vehicle', render: renderVehicle, bind: bindVehicle, on: G.vehOwned().length > 0 },
    { id: 'staff', label: 'Staff', render: renderStaff, bind: bindStaff, on: G.S.crew.length > 0 || Object.keys(G.S.rescues || {}).length > 0 },
    { id: 'companions', label: 'Companions', render: renderCompanions, bind: bindCompanions, on: true },
    { id: 'music', label: 'Music', render: renderMusic, bind: bindMusic },
    { id: 'lamp', label: 'Lamp', render: renderLamp, bind: bindLamp },
    { id: 'markbook', label: 'MarkBook', render: renderMarkBook, bind: bindMarkBook },
    { id: 'rings', label: 'Rings', render: renderRings, bind: bindRings },
    { id: 'cases', label: 'Cases', render: renderCases },   // v0.46.19: the MarkBook's Investigation section
    { id: 'phone', label: 'Phone', render: renderPhone, bind: bindPhone, on: jd },
    { id: 'save', label: 'Save and Load', render: renderSave, bind: bindSave },
    { id: 'settings', label: 'Settings', render: renderSettings, bind: bindSettings },
    { id: 'controls', label: 'Controls', render: renderControls, bind: bindControls },
    { id: 'addons', label: 'AddOns', render: renderAddons, bind: bindAddons },
    { id: 'difficulty', label: 'Difficulty', render: renderDifficulty, bind: bindDifficulty },
    { id: 'terminal', label: 'Terminal', render: renderTerminal, bind: bindTerminal, on: jd },
  ].filter(p => p.on !== false);
  openSheet('House ' + G.S.house, pages, pages.some(p => p.id === active) ? active : 'skills', MENU);
}
// v0.21.9 Town Map: a flat one-colour map of the town you are in, plus a Key (symbols and the places you have been).
// Quest Compass is independent of intelligent-map perks. All targets are derived from current state.
// Session-only guidance: never mutate a save or auto-move the player.
let compassView = { filter:'active', map:'', selected:'', point:0, labels:true, placing:false };
function compassRows() { return QC.objectives(G.D,G.S,G.questAvailable); }
const COMPASS_MODES = [['minimal', 'Minimal', 'Just the direction and distance'], ['classic', 'Classic RPG', 'Ribbon, arrow and name (default)'], ['detailed', 'Detailed', 'Adds the place and the current step']];
// v0.40.9.4: the Travel Guide (with Jon Saphir's travel notes, DRAFT): where to eat, sleep, soak and be entertained, in towns you have found
let guideFilter = 'all';
function renderTravelGuide() {
  const all = G.destinationGuide(), known = all.filter(d => d.known), types = [...new Set(all.map(d => d.type))], list = known.filter(d => guideFilter === 'all' || d.type === guideFilter).sort((a, b) => a.dist - b.dist);
  const chips = `<div class="guide-chips" role="group" aria-label="Filter">${['all', ...types].map(t => `<button class="${guideFilter === t ? 'primary' : 'ghost'}" data-gf="${t}">${t === 'all' ? 'All' : esc(G.DEST_LABEL[t])}</button>`).join('')}</div>`;
  const rows = list.map(d => `<li class="row"><span class="grow"><b>${esc(d.name)}</b>${d.seen ? '<span class="tier-chip" style="background:#7fe08c;color:#111">Visited</span>' : ''}<small>${esc(d.label)} · ${esc(d.town)} · ${d.dist} tiles away<br>${esc(d.services.join(' · ') || 'Take a look inside')}</small></span><button data-gg="${d.id}">Guide me</button></li>`).join('');
  return `<p class="note"><b>Travel Guide.</b> Notes gathered by Jon Saphir for travelers: where to eat, sleep, soak and be entertained. Places show up here once you have found their town. ${known.length} of ${all.length} found.</p>${chips}${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">Nothing here yet. Find a town and its hotels, restaurants and baths appear.</p>'}`;
}
function bindTravelGuide(body) {
  body.onclick = e => {
    const f = e.target.closest('[data-gf]'), g = e.target.closest('[data-gg]');
    if (f) { guideFilter = f.dataset.gf; renderSheet(); }
    else if (g) { const d = G.destinationGuide().find(x => x.id === g.dataset.gg); if (!d) return; const nav = compassNav(), p = { x: d.x, y: d.y, label: d.name }; nav.waypoint = p; nav.guide = { kind: 'waypoint', point: p }; nav.show = true; refreshCompassGuide(); toast(`Guiding you to ${d.name}.`, 'good'); }
  };
}
function compassNav(){ const n = G.S.compass || (G.S.compass = { guide: null, waypoint: null, show: true, mode: 'classic' }); if (!COMPASS_MODES.some(m => m[0] === n.mode)) n.mode = 'classic'; return n; }
let compassRoute = null;   // session only: { key, route, aim } for the tracked target, set by the world scene
export function setCompassRoute(r) { compassRoute = r; }
export function compassTracked() { const n = G.S?.compass; return n?.guide ? n : null; }
// ---- v0.26.2: Locate everywhere. One call starts the compass guide for a quest, rescue or mission. ----
function locatePin(id) { return G.compassOn() ? `<button type="button" class="loc-pin r-btn r-btn--sm r-btn--outline" data-locate="${esc(id)}" aria-label="Locate" title="Locate">📍</button>` : ''; }
export function locate(id, quiet) {
  if (!G.compassOn()) { if (!quiet) toast('The Quest Compass is switched off in Menu > System > AddOns.'); return false; }
  const row = compassRows().find(r => r.id === id) || compassRows().find(r => r.id === id.replace(/^available:/, 'quest:'));
  const p = row?.points?.[0];
  if (!row || !p) { if (!quiet) toast('That place is not on the map yet. Ask around.'); return false; }
  setCompassGuide(row, p); toast('Locating: ' + row.title, 'good'); refreshLocateButton(); return true;
}
export function locateBest() {   // the 7 key and the floating pin: stop if guiding, else guide to the best objective, else open the Compass
  if (!G.compassOn()) return toast('The Quest Compass is switched off in Menu > System > AddOns.');
  const nav = compassNav();
  if (nav.guide && nav.show) { nav.guide = null; refreshCompassGuide(); refreshLocateButton(); return toast('Guide stopped.'); }
  const rows = compassRows().filter(r => r.type !== 'available' && r.points.length);
  if (rows.length) return void locate(rows[0].id);
  openQuestCompass();
}
export function offerLocate(id, title, why = 'accept') {   // a yes/no at the end of a talk. 'accept' follows locatePrompt (on), 'talk' follows locateDialog (off)
  const pr = G.S.prefs || {}; if (!G.compassOn() || !(why === 'accept' ? pr.locatePrompt !== false : pr.locateDialog)) return;
  const row = compassRows().find(r => r.id === id); if (!row?.points?.length) return;
  setTimeout(() => ask('', `Show the way to "${title}"? The compass will guide you there.`, () => locate(id, true) && undefined, null, 'Locate it', 'Not now'), 60);
}
export function refreshLocateButton() {
  const b = $('btnLocate'); if (!b || !G.S) return;
  b.hidden = !(G.S.prefs?.locateButton && G.compassOn()); b.classList.toggle('on', !!(G.S.compass?.guide && G.S.compass.show));
}
function wireLocateButton() {
  const b = $('btnLocate'); if (!b) return; let t = null, held = false;
  const down = e => { e.preventDefault(); held = false; clearTimeout(t); t = setTimeout(() => { held = true; openQuestCompass(); }, 500); };
  const up = e => { e.preventDefault(); clearTimeout(t); if (!held) locateBest(); held = false; };
  b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => clearTimeout(t));
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); locateBest(); } });
  b.addEventListener('contextmenu', e => e.preventDefault());
}
function openQuestCompass(id = '') {
  if (!G.compassOn()) return toast('The Quest Compass is switched off in Menu > System > AddOns.');
  const nav=compassNav(),tracked=nav.guide?.kind==='objective'?nav.guide.id:'';
  id=id||tracked;
  compassView={...compassView,filter:id.startsWith('available:')?'available':'active',map:'',selected:id,point:0,placing:false};
  openMenu('questCompass'); refreshCompassGuide();
}
function bindQuestJournal(body) { body.onclick=e=>{const l=e.target.closest('[data-locate]');if(l){if(locate(l.dataset.locate))closeSheet();return;}const b=e.target.closest('[data-qc-open]');if(b)openQuestCompass(b.dataset.qcOpen);}; }
function setCompassGuide(row,p){
  if(!row||!p)return;
  const nav=compassNav();nav.guide={kind:'objective',id:row.id,label:p.label,x:p.x,y:p.y};nav.show=true;refreshCompassGuide();
}
// ---- v0.25.3.5: the horizontal compass ribbon (Classic RPG). Heading comes from the way you last walked; the arrow stays north-up. ----
const RIB = { k: 1.5, half: 100 };   // pixels per degree, half the strip width
const RIB_MARKS = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
let ribHeading = 0, ribGoal = 0, ribDrawn = -999, ribState = null, ribAt = 0, ribArrow = 0;
const turn = (a, b) => ((b - a + 540) % 360) - 180;
export function setCompassHeading(deg) { ribGoal = (deg + 360) % 360; }
export function tickCompassRibbon(now) {   // called from the scene; cheap, and only touches the page when the heading really moved
  if (!ribState || now - ribAt < 90) return; ribAt = now;
  const d = turn(ribHeading, ribGoal); if (Math.abs(d) < .4 && Math.abs(ribHeading - ribDrawn) < .4) return;
  ribHeading = (ribHeading + (Math.abs(d) < 3 ? d : d * .35) + 360) % 360; drawRibbon();
}
function buildRibbon(el) {
  const t = el.querySelector('.cr-track'); if (t.dataset.built) return; let h = '';
  for (let tr = -1; tr <= 1; tr++) for (let d = 0; d < 360; d += 15) { const m = RIB_MARKS.find(x => x[1] === d); h += `<span class="cr-t${m ? ' m' + (m[0].length === 1 ? ' c' : '') : ''}" style="left:${(d + tr * 360) * RIB.k}px">${m ? m[0] : ''}</span>`; }
  t.innerHTML = h; t.dataset.built = 1;
}
function drawRibbon() {
  const el = $('compassRibbon'); if (!el || !ribState || el.hidden) return; ribDrawn = ribHeading;
  el.querySelector('.cr-track').style.transform = `translateX(${(-ribHeading * RIB.k).toFixed(1)}px)`;
  const mk = el.querySelector('.cr-mark'), rel = turn(ribHeading, ribState.degrees), lim = RIB.half - 26, px = Math.max(-lim, Math.min(lim, rel * RIB.k)), edge = Math.abs(rel * RIB.k) > lim;
  mk.style.transform = `translateX(${px.toFixed(1)}px)`; mk.style.color = ribState.color; mk.classList.toggle('edge', edge); mk.dataset.side = edge ? (rel < 0 ? 'l' : 'r') : '';
}
function showRibbon(t) {   // t: { title, text, degrees, color, near, mode, detail } or null to hide
  const el = $('compassRibbon'); if (!el) return;
  if (!t) { el.hidden = true; ribState = null; updateCompassCard(null); return; }
  buildRibbon(el); const was = el.hidden; el.hidden = false; ribState = t;
  el.dataset.mode = t.mode || 'classic';
  const key = t.title + '|' + t.text + '|' + t.detail; if (el.dataset.sig !== key) { el.dataset.sig = key; el.querySelector('.cr-text').textContent = t.text; el.querySelector('.cr-title').textContent = t.title; el.querySelector('.cr-detail').textContent = t.detail || ''; el.title = t.title + ': ' + t.text; }
  ribArrow += turn(((ribArrow % 360) + 360) % 360, t.degrees); const a = el.querySelector('.cr-arrow'); a.style.transform = `rotate(${Math.round(ribArrow)}deg)`; a.style.color = t.color; el.classList.toggle('near', !!t.near);
  if (was) ribDrawn = -999; drawRibbon();
}
function compassCardHtml(nav, guide) {
  const modes = `<div class="btns" role="group" aria-label="Compass style">${COMPASS_MODES.map(([id, name, tip]) => `<button data-qc-mode="${id}" aria-pressed="${nav.mode === id}" title="${esc(tip)}">${esc(name)}</button>`).join('')}</div>`;
  const body = guide ? `<svg class="qcc-arrow" data-qcc="arrow" viewBox="0 0 32 32" width="56" height="56" aria-hidden="true"><path d="M16 2 27 27 16 20 5 27Z" fill="currentColor" stroke="#fff" stroke-width="1.4"/></svg><div class="qcc-text"><b data-qcc="title"></b><span data-qcc="how"></span><small data-qcc="where"></small><small data-qcc="detail"></small></div>` : `<div class="qcc-text"><b>No destination tracked</b><small>Choose Track objective on a quest, rescue or mission below, or place a waypoint.</small></div>`;
  return `<div class="qc-card" data-qc-card><div class="qcc-main">${body}</div>${modes}<p class="mapNote">${esc(COMPASS_MODES.find(m => m[0] === nav.mode)?.[2] || '')}. The small compass on screen follows this choice.</p></div>`;
}
let cardArrow = 0;
function updateCompassCard(t) {
  if (!t || sheet?.active !== 'questCompass') return; const c = document.querySelector('[data-qc-card]'); if (!c) return;
  const set = (k, v) => { const e = c.querySelector(`[data-qcc="${k}"]`); if (e && e.textContent !== v) e.textContent = v; };
  set('title', t.title); set('how', t.how); set('where', t.where); set('detail', t.detail);
  const a = c.querySelector('[data-qcc="arrow"]'); if (a) { cardArrow += turn(((cardArrow % 360) + 360) % 360, t.degrees); a.style.transform = `rotate(${Math.round(cardArrow)}deg)`; a.style.color = t.color; }
}
export function refreshCompassButton(){ const b=$('btnQuestCompass'); if(b&&G.S)b.hidden=!G.compassOn(); }
G.on(t=>{ if(t==='addon-settings'||t==='load'){ refreshCompassButton(); if(G.S)refreshCompassGuide(); } });
export function refreshCompassGuide(){
  const el=$('questCompassGuide'),track=$('questTrack'),text=$('questTrackText');
  if(!el||!G.S)return;
  refreshLocateButton();
  if(!G.compassOn()){ el.hidden=true; showRibbon(null); if(track&&text)track.hidden=text.hidden; return; }
  const nav=compassNav();let target=null;
  if(nav.guide){
    target=QC.guidanceTarget(G.D,G.S,nav.guide.kind==='objective'?compassRows():[],nav.guide);
    if(!target)nav.guide=null;
    else if(nav.guide.kind==='objective')nav.guide={kind:'objective',id:target.id,label:target.label,x:target.x,y:target.y};
  }
  const show=!!target&&nav.show;el.hidden=true;   // the old text panel gives way to the ribbon (it returns as Detailed mode in v0.25.3.6)
  if(!show)showRibbon(null);
  if(show){
    const tk=target.x+','+target.y,r=compassRoute&&compassRoute.key===tk?compassRoute:null,aim=r?.route?.ok?QC.routeAim(r.route,G.S.pos):null;
    const direct=QC.bearing(G.S.pos,target),b=aim&&!direct.near&&aim.left>1?QC.bearing(G.S.pos,aim.point):direct;
    const how=aim&&aim.left>1?'by the way, ~'+aim.left+' tiles':r?.route&&!r.route.ok?'direct, '+(r.route.reason||'no walkable way found'):'direct, '+Math.ceil(direct.tiles)+' tiles';
    const type=target.type==='waypoint'?'waypoint':target.type,msg=direct.near?(QC.ARRIVE[type]||'You are here.'):b.direction+' · '+how;
    const short=direct.near?'You are here':b.direction+' · '+(aim&&aim.left>1?'~'+aim.left:Math.ceil(direct.tiles))+' tiles';
    const row=nav.guide.kind==='objective'?compassRows().find(r=>r.id===target.id):null,detail=[target.label,row?.detail].filter(Boolean).join(' · ');
    showRibbon({title:target.title,text:short,degrees:b.degrees,color:target.color,near:direct.near,mode:nav.mode,detail});
    updateCompassCard({title:target.title,where:QC.locationText(G.D,target),how:direct.near?(QC.ARRIVE[type]||'You are here.'):b.direction+' · '+how,degrees:b.degrees,color:target.color,detail:row?.detail||''});
  }
  if(track&&text)track.hidden=el.hidden&&text.hidden;
}
function renderQuestCompass() {
  const all=compassRows(),D=G.D,S=G.S,nav=compassNav(),views=QC.regions(D),current=QC.mapFor(D,{x:S.pos.x/32,y:S.pos.y/32});
  const rows=all.filter(r=>compassView.filter==='all'||(compassView.filter==='active'?r.type!=='available':compassView.filter==='mission'?['bounty','companion'].includes(r.type):r.type===compassView.filter));
  const selected=rows.find(r=>r.id===compassView.selected)||rows.find(r=>r.points.length)||null;
  if(selected?.id!==compassView.selected)compassView.point=0;
  compassView.selected=selected?.id||'';
  const target=selected?.points[compassView.point]||selected?.points[0],guide=QC.guidanceTarget(D,S,all,nav.guide);
  const view=views.find(v=>v.id===compassView.map)||(target?QC.mapFor(D,target):nav.waypoint?QC.mapFor(D,nav.waypoint):current);
  const ids=new Set([view.id,current.id,...views.filter(v=>!v.id.startsWith('place:')).map(v=>v.id),...rows.flatMap(r=>r.points.map(p=>QC.mapFor(D,p).id)),...(S.discovered||[]).map(id=>'place:'+id)]);
  if(nav.waypoint)ids.add(QC.mapFor(D,nav.waypoint).id);
  const options=views.filter(v=>ids.has(v.id));
  const filters=[['active','Active'],['all','All'],['quest','Quests'],['rescue','Rescues'],['mission','Missions'],['available','Available']];
  const filterHtml=filters.map(([id,name])=>`<option value="${id}"${id===compassView.filter?' selected':''}>${name}</option>`).join('');
  const pick=options.map(v=>`<option value="${esc(v.id)}"${v.id===view.id?' selected':''}>${v.town?'Town: ':v.id.startsWith('place:')?'Area: ':''}${esc(v.name)}</option>`).join('');
  const legend=`<span class="qc-key"><i style="background:${QC.PLAYER_COLOR}"></i>You</span> <span class="qc-key"><i style="background:${QC.TYPES.quest.color}"></i>Quest</span> <span class="qc-key"><i style="background:${QC.TYPES.rescue.color}"></i>Rescue</span> <span class="qc-key"><i style="background:${QC.TYPES.bounty.color}"></i>Mission</span> <span class="qc-key"><i style="background:${QC.WAYPOINT_COLOR}"></i>Waypoint</span>`;
  const list=rows.map(r=>`<li class="row"><span class="grow"><b><span style="color:${QC.TYPES[r.type].color}">◆</span> ${esc(r.title)}</b><small>${esc(r.detail)}${r.points.map(p=>'<br>'+esc(QC.locationText(D,p))).join('')||'<br>Location not mapped yet'}</small></span>${r.points.length?`<button data-qc-select="${esc(r.id)}" aria-pressed="${r.id===compassView.selected}">Locate</button>`:''}</li>`).join('');
  const more=selected&&selected.points.length>1?`<p>Choose a destination:</p><div class="btns">${selected.points.map((p,i)=>`<button data-qc-point="${i}" aria-pressed="${i===compassView.point}">${esc(p.label)}</button>`).join('')}</div>`:'';
  const tools=`<div class="btns"><button data-qc-place aria-pressed="${compassView.placing}">${compassView.placing?'Cancel placement':'Place waypoint'}</button><button data-qc-labels aria-pressed="${compassView.labels}">${compassView.labels?'Hide labels':'Show labels'}</button><button data-qc-off title="Hides the Compass button, menu page, map pins and arrow. Turn it back on in Menu > System > AddOns.">Turn Quest Compass off</button></div>`;
  const waypoint=nav.waypoint?`<p><b>Personal waypoint</b><br>${esc(QC.locationText(D,nav.waypoint))}</p><div class="btns"><button data-qc-waypoint>Track waypoint</button><button data-qc-remove>Remove waypoint</button></div>`:'';
  return compassCardHtml(nav,guide)+`<p>Tap a marker or choose Locate. Select Track to follow its current objective in game.</p><div class="mapTabs"><label>Filter <select data-qc-filter>${filterHtml}</select></label> <button data-qc-here>My location</button></div><label class="mapPick">Map <select data-qc-map>${pick}</select></label>${tools}${compassView.placing?'<p class="mapNote">Tap an exact map tile or enter coordinates below.</p>':''}<div class="mapBox qc-map-box${compassView.placing?' placing':''}" data-qc-view="${esc(view.id)}">${QC.mapSvg(D,S,view,rows,compassView.selected,{target:guide,waypoint:nav.waypoint,labels:compassView.labels,route:guide&&compassRoute&&compassRoute.key===guide.x+','+guide.y?compassRoute.route:null})}</div><div class="qc-legend">${legend}</div>${compassView.placing?`<div class="qc-coordinate"><label>Tile X <input type="number" data-qc-x min="${view.rect[0]}" max="${view.rect[2]}" step="1" value="${Math.floor(S.pos.x/32)}"></label><label>Tile Y <input type="number" data-qc-y min="${view.rect[1]}" max="${view.rect[3]}" step="1" value="${Math.floor(S.pos.y/32)}"></label><button data-qc-coordinate>Set waypoint</button></div>`:''}${selected?`<h4>${esc(selected.title)}</h4><p>${esc(selected.detail)}</p>${target?`<p><b>${esc(QC.locationText(D,target))}</b></p><div class="btns"><button data-qc-track>Track objective</button></div>`:''}`:''}${more}${waypoint}<h4>In-game compass</h4><div class="btns"><button data-qc-toggle aria-pressed="${nav.show}">${nav.show?'Hide in-game compass':'Show in-game compass'}</button>${guide?'<button data-qc-stop>Stop tracking</button>':''}</div><p class="mapNote">Arrow and dashed line show direct direction, not a safe or walkable route. Gates and terrain still apply.</p><h3 class="section">Objectives (${rows.length})</h3><ul class="list">${list||'<li class="empty">No objectives in this filter. Ask at an inn or quest board.</li>'}</ul>`;
}
function bindQuestCompass(body) {
 const choosePin=(id,index=0,track=false)=>{const r=compassRows().find(r=>r.id===id);if(!r)return;compassView.selected=id;compassView.point=index;const p=r.points[index];if(p){compassView.map=QC.mapFor(G.D,p).id;if(track)setCompassGuide(r,p);}};
 const place=p=>{if(!p){toast('Choose a valid map tile.');return;}const nav=compassNav();nav.waypoint=p;nav.guide={kind:'waypoint',point:p};nav.show=true;compassView.placing=false;refreshCompassGuide();renderSheet();};
 body.onchange=e=>{if(e.target.matches('[data-qc-filter]')){compassView.filter=e.target.value;compassView.selected='';compassView.point=0;compassView.map='';renderSheet();}else if(e.target.matches('[data-qc-map]')){compassView.map=e.target.value;renderSheet();}};
 body.onkeydown=e=>{const pin=e.target.closest('[data-qc-pin]');if(pin&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choosePin(pin.dataset.qcPin,Number(pin.dataset.qcIndex),true);renderSheet();}};
 body.onclick=e=>{
  const nav=compassNav(),box=body.querySelector('[data-qc-view]'),view=QC.regions(G.D).find(v=>v.id===box?.dataset.qcView);
  const svg=e.target.closest('svg.qc-map');
  if(svg&&compassView.placing&&view){const matrix=svg.getScreenCTM();if(!matrix)return;const a=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());place(QC.waypointAt(G.D,view,a.x,a.y));return;}
  const pin=e.target.closest('[data-qc-pin]');if(pin){choosePin(pin.dataset.qcPin,Number(pin.dataset.qcIndex),true);renderSheet();return;}
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-qc-here'))compassView.map=QC.mapFor(G.D,{x:G.S.pos.x/32,y:G.S.pos.y/32}).id;
  else if(b.dataset.qcSelect)choosePin(b.dataset.qcSelect,0,true);
  else if(b.dataset.qcPoint!=null)choosePin(compassView.selected,Number(b.dataset.qcPoint),true);
  else if(b.hasAttribute('data-qc-track')){const r=compassRows().find(r=>r.id===compassView.selected);setCompassGuide(r,r?.points[compassView.point]||r?.points[0]);closeSheet();return;}
  else if(b.hasAttribute('data-qc-place'))compassView.placing=!compassView.placing;
  else if(b.hasAttribute('data-qc-labels'))compassView.labels=!compassView.labels;
  else if(b.hasAttribute('data-qc-coordinate')&&view){const x=body.querySelector('[data-qc-x]').valueAsNumber,y=body.querySelector('[data-qc-y]').valueAsNumber;if(!Number.isInteger(x)||!Number.isInteger(y)){toast('Enter whole tile coordinates.');return;}place(QC.waypointAt(G.D,view,(x-view.rect[0]+.5)*8,(y-view.rect[1]+.5)*8));return;}
  else if(b.hasAttribute('data-qc-waypoint')&&nav.waypoint){nav.guide={kind:'waypoint',point:nav.waypoint};nav.show=true;}
  else if(b.hasAttribute('data-qc-remove')){nav.waypoint=null;if(nav.guide?.kind==='waypoint')nav.guide=null;}
  else if(b.hasAttribute('data-qc-off')){G.preferAddon('quest-compass',false);toast('Quest Compass is off. Turn it on again in Menu > System > AddOns.');closeSheet();return;}
  else if(b.dataset.qcMode){nav.mode=b.dataset.qcMode;}
  else if(b.hasAttribute('data-qc-toggle'))nav.show=!nav.show;
  else if(b.hasAttribute('data-qc-stop'))nav.guide=null;
  else return;
  renderSheet();refreshCompassGuide();
 };
}


// ---- v0.35: the Map button offers the World Map or the Town Map; the World Map has fog, discovery markers, a place marker and a full screen view ----
export function openMapChooser() {
  choose('Map', 'Which map would you like to open?', [{ id: 'world', label: 'World Map' }, { id: 'town', label: 'Town Map' }, { id: 'x', label: 'Never mind' }], id => { if (id === 'world') openMenu('worldmap'); else if (id === 'town') openMenu('map'); });
}
let wmView = { zoom: 1, placing: false, sel: '', key: false, big: false };
let wmFull = null;   // the full screen overlay element, when open
function wmHtml() {
  if (!wmView.keepScroll && !wmView.center && wmView.zoom < 2) wmView.zoom = 2;   // v0.39.2.1: a fresh open starts zoomed in a little, centred on you
  WM.syncDiscovered(); const d = WM.dims(), nav = compassNav(), mk = WM.markers(), you = WM.youAt(), cnt = WM.counts(), pct = (v, t) => (v / t * 100).toFixed(2) + '%';
  const sel = mk.find(m => m.id === wmView.sel), full = !!wmFull;
  const insetOn = wmView.inset ?? wmView.zoom >= 3;   // v0.46.36.7: the Where-you-are inset hid Kingdoms 8 and 9 in the overview, so it opens at zoom 3 or by its button

  const tool = (a, label, on = false) => `<button class="r-btn r-btn--sm ${on ? 'r-btn--default' : 'r-btn--outline'}" data-wm="${a}" ${on ? 'aria-pressed="true"' : ''}>${label}</button>`;
  const tools = `<div class="wmTools" role="group" aria-label="Map tools">${tool('zout', 'Zoom −')}<span class="wmZ" aria-live="polite">${wmView.zoom}×</span>${tool('zin', 'Zoom +')}${tool('me', 'Find me')}${`<button class="r-btn r-btn--sm ${insetOn ? 'r-btn--default' : 'r-btn--outline'} wmAreaBtn" data-wm="inset" aria-pressed="${insetOn}" title="Close-up map of where you are">Area map: ${insetOn ? 'on' : 'off'}</button>`}${G.transporterOwned() ? tool('transport', '✈️ Transporter') : ''}${tool('place', wmView.placing ? 'Cancel marker' : 'Place marker', wmView.placing)}${nav.waypoint ? tool('clear', 'Clear marker') : ''}${tool('full', full ? 'Standard map' : 'Full screen')}${full ? tool('close', 'Close') : ''}</div>`;
  const lab = WM.labels().filter(l => !l.minZoom || wmView.zoom >= l.minZoom).map(l => l.kingdom
    ? `<span class="wmKd${l.on ? ' on' : ''}" style="left:${pct(l.x, d.w)};top:${pct(l.my, d.h)}" data-kd="${esc(l.id)}"><i class="wmCrest" style="${l.crest ? 'background:' + l.crest : ''}">${WM.iconSvg(l.icon, 16)}</i><span class="wmKdT"><b>${esc(l.text)}</b>${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</span></span>`
    : l.passage ? `<button class="wmLb on passage wmPassBtn${l.id === wmView.pass ? ' sel' : ''}" style="left:${pct(l.x, d.w)};top:${pct(l.my, d.h)}" data-wmpass="${esc(l.id)}" aria-label="${esc(l.text)}: ${l.gated ? (l.open ? 'open' : 'charter required') : 'open'}">${esc(l.text)}<em class="wmBadge ${l.open ? 'open' : 'lock'}">${l.open ? 'Open' : 'Charter required'}</em></button>`
    : l.dock ? `<span class="wmLb on dock" style="left:${pct(l.x, d.w)};top:${pct(l.my, d.h)}">${WM.iconSvg('anchor', 11)} ${esc(l.text)}</span>`
    : `<span class="wmLb${l.on ? ' on' : ''}${l.unknown ? ' unk' : ''}" style="left:${pct(l.x, d.w)};top:${pct(l.my, d.h)}">${esc(l.text)}</span>`).join('');
  const kl = WM.kingdomList(), find = `<div class="wmFind" role="group" aria-label="Find Kingdom"><span class="wmFindL">Find Kingdom</span>${kl.filter(k => +k.text.replace('Kingdom ', '') < 8).map(k => `<button class="r-btn r-btn--sm r-btn--outline" data-wm="find" data-kid="${esc(k.id)}" aria-label="Find ${esc(k.text)}">${k.text.replace('Kingdom ', '')}</button>`).join('')}</div><div class="wmFind wmFind3" role="group" aria-label="Find the southern kingdoms">${kl.filter(k => +k.text.replace('Kingdom ', '') >= 8).map(k => `<button class="r-btn r-btn--sm r-btn--default" data-wm="find" data-kid="${esc(k.id)}">Find ${esc(k.text)}</button>`).join('')}</div>`;
  const pins = mk.filter(m => m.major || wmView.zoom >= 2 || m.id === wmView.sel).map(m => `<button class="wmMk k-${m.kind}${m.charted ? ' charted' : ''}${m.id === wmView.sel ? ' sel' : ''}" style="left:${pct(m.x, d.w)};top:${pct(m.my, d.h)}" data-wmk="${m.id}" aria-label="${esc(m.name)} (${esc(m.kindLabel)})" title="${esc(m.name)}">${WM.iconSvg(m.icon, 15)}</button>`).join('');
  const qpins = G.compassOn() ? compassRows().filter(r => (r.type === 'quest' || r.type === 'available') && G.quest(r.id.split(':')[1])?.mapPin).flatMap(r => r.points.map(p => `<span class="wmQuest" style="left:${pct(p.x, d.w)};top:${pct(p.y + WM.oy(), d.h)}" title="${esc(r.title + (p.label ? ': ' + p.label : ''))}" aria-label="Quest destination: ${esc(p.label || r.title)}">${WM.iconSvg('star', 15, '#5a3a08')}</span>`)).join('') : '';   // v0.39.8: gold quest destinations on the World Map
  const wp = nav.waypoint ? `<span class="wmPin" style="left:${pct(nav.waypoint.x, d.w)};top:${pct(nav.waypoint.y + WM.oy(), d.h)}" title="Your marker">${WM.iconSvg('pin', 22)}</span>` : '';
  const pinfo = wmView.pass && WM.passageInfo(wmView.pass), kinfo = wmView.kfind && WM.kingdomDestinations(wmView.kfind);
  const passCard = pinfo ? `<div class="wmCard wmPassCard"><span class="grow"><b>${esc(pinfo.name)}</b> <span class="wmBadge ${pinfo.open ? 'open' : 'lock'}">${pinfo.open ? 'Open' : 'Charter required'}</span><small>${esc(pinfo.note)}</small>${pinfo.open ? (pinfo.gated ? '<small>Your charter is in order. Boats may pass.</small>' : '<small>No charter needed.</small>') : `<small>${pinfo.quest ? `Needs the quest <b>${esc(pinfo.quest.title)}</b> (${pinfo.quest.status}).` : ''}${pinfo.contact ? ` See ${esc(pinfo.contact.name)}, ${esc(pinfo.contact.where || '')}.` : ''}</small>${pinfo.alt ? `<small>${esc(pinfo.alt)}</small>` : ''}`}</span>${!pinfo.open && pinfo.contact ? `<button class="r-btn r-btn--sm r-btn--default" data-wm="guidexy" data-x="${pinfo.contact.x}" data-y="${pinfo.contact.y}" data-label="${esc(pinfo.contact.name)}">Guide me to ${esc(pinfo.contact.name.split(' ')[0])}</button>` : ''}</div>` : '';
  const kindCard = kinfo ? `<div class="wmCard wmKindCard"><span class="grow"><b>${esc(kinfo.text)}${kinfo.sub ? ': ' + esc(kinfo.sub) : ''}</b><small>${kinfo.dests.length ? 'Where to go first:' : 'Details of this land stay hidden until you explore it. You can still head that way.'}</small></span>${kinfo.dests.map(q => `<button class="r-btn r-btn--sm r-btn--default" data-wm="guidexy" data-x="${q.x}" data-y="${q.y}" data-label="${esc(q.name)}">${esc(q.kind)}: ${esc(q.name)}</button>`).join('')}<button class="r-btn r-btn--sm r-btn--outline" data-wm="guidexy" data-x="${kinfo.x}" data-y="${kinfo.y}" data-label="${esc(kinfo.text)}">Head this way</button></div>` : '';
  const card = passCard || kindCard || (sel ? `<div class="wmCard"><span class="wmCardIc">${WM.iconSvg(sel.icon, 22)}</span><span class="grow"><b>${esc(sel.name)}</b><small>${esc(sel.kindLabel)}${sel.charted ? ' · charted, not visited yet' : ''}</small></span><button class="r-btn r-btn--sm r-btn--default" data-wm="guide">Guide me there</button></div>` : wmView.placing ? `<p class="wmNote">Tap the map to drop your marker. The compass will guide you to it.</p>` : `<p class="wmNote">Tap an icon for its name, or choose Place marker. Zoom in for smaller places. Pale land is unexplored. Regional charts from shops open a whole area. Area map shows a close-up of where you are. Tap a sea passage name to see whether it is open.</p>`);
  const kinds = Object.entries(G.D.worldmap.kinds).map(([k, v]) => ({ k, v, list: mk.filter(m => m.kind === k && !m.charted) })).filter(g => g.list.length);
  const key = `<details class="wmKey"${wmView.key ? ' open' : ''}><summary>Key and places found (${cnt.got} of ${cnt.all})</summary>${kinds.map(g => `<h4>${esc(g.v)}</h4><ul class="list">${g.list.map(m => `<li class="row"><i class="wmKi k-${m.kind}">${WM.iconSvg(m.icon, 14)}</i><span class="grow"><b>${esc(m.name)}</b></span></li>`).join('')}</ul>`).join('')}</details>`;
  const trv = WM.travelInfo(), travel = `<details class="wmKey wmTravel"${wmView.trv ? ' open' : ''}><summary>Ferries and sea passages</summary><h4>Ferries (no boat needed)</h4><ul class="list">${trv.ferries.map(f => `<li class="row"><span class="grow"><b>${esc(f.label)}</b>: ${f.fare === f.fareMax ? f.fare : f.fare + ' to ' + f.fareMax} G each way<small>${f.stops.length ? esc(f.stops.join(', ')) : 'No pier found yet'}${f.hidden ? `; ${f.hidden} more you have not found` : ''}</small></span></li>`).join('')}</ul><h4>Sea passages for your own boat</h4><ul class="list">${trv.passages.length ? trv.passages.map(p => `<li class="row"><span class="grow"><b>${esc(p.name)}</b> <span class="wmBadge ${p.open ? 'open' : 'lock'}">${p.open ? 'Open' : 'Charter required'}</span><small>${esc(p.note)}${p.open ? '' : (p.quest ? '. Needs ' + esc(p.quest.title) + ' (' + p.quest.status + ')' : '') + (p.contact ? ', from ' + esc(p.contact.name) : '')}</small></span></li>`).join('') : '<li class="row"><span class="grow"><small>Sail or look around to find the passages.</small></span></li>'}</ul></details>`;
  return `${tools}${find}<div class="wmFrame"><div class="wmScroll"><div class="wmStage" style="width:${wmView.zoom * 100}%" data-wmstage><canvas class="wmCanvas" aria-label="World map"></canvas>${lab}${pins}${qpins}${wp}<span class="wmYou" style="left:${pct(you.x, d.w)};top:${pct(you.my, d.h)}" title="You are here"></span><div class="wmRegion${insetOn ? '' : ' off'}" style="left:${pct(WM.inset().x, d.w)};top:${pct(WM.inset().y + WM.oy(), d.h)};width:${pct(WM.inset().w * (wmView.big ? 1.6 : 1), d.w)}" data-wmbig role="button" tabindex="0" aria-label="${wmView.big ? 'Shrink' : 'Enlarge'} the area map" title="Tap to ${wmView.big ? 'shrink' : 'enlarge'}"><div class="wmRegionHead"><b>Where you are</b><span>${esc(WM.regionName())}</span></div><div class="wmRegionBox"><canvas class="wmRegionCanvas" aria-label="Map of the area around you"></canvas>${WM.regionMarkers().map(m => `<button class="wmMk sm k-${m.kind}${m.charted ? ' charted' : ''}${m.id === wmView.sel ? ' sel' : ''}" style="left:${m.rx}%;top:${m.ry}%" data-wmk="${m.id}" aria-label="${esc(m.name)}" title="${esc(m.name)}">${WM.iconSvg(m.icon, 11)}</button>`).join('')}<span class="wmYou sm" style="left:50%;top:50%" title="You are here"></span></div></div></div></div><div class="wmFloat" role="group" aria-label="Zoom and locate"><button class="wmFb" data-wm="zin" aria-label="Zoom in">+</button><button class="wmFb" data-wm="zout" aria-label="Zoom out">&minus;</button><button class="wmFb me" data-wm="me" aria-label="Find me">${WM.iconSvg('pin', 18)}</button></div></div>${card}<p class="wmNote">You have explored about ${cnt.pct}% of the charted land. Walk, sail and dive to clear the fog.</p>${travel}${key}`;
}
function renderWorldMap() { return `<div class="wmWrap">${wmHtml()}</div>`; }
function bindWorldMap(body) { wmBind(body, () => renderSheet()); }
const youFrac = () => { const y = WM.youAt(), d = WM.dims(); return [y.x / d.w, y.my / d.h]; };
function centerOn(root, f) { const s = root.querySelector('.wmScroll'), st = root.querySelector('.wmStage'); if (s && st) { s.scrollLeft = st.clientWidth * f[0] - s.clientWidth / 2; s.scrollTop = st.clientHeight * f[1] - s.clientHeight / 2; } }
function viewFrac(root, at) {   // the map point under the middle of the view (or under a pointer), as fractions of the whole map
  const s = root.querySelector('.wmScroll'), st = root.querySelector('.wmStage'); if (!s || !st) return [0.5, 0.5];
  const r = s.getBoundingClientRect(), px = at ? at[0] - r.left : s.clientWidth / 2, py = at ? at[1] - r.top : s.clientHeight / 2;
  return [(s.scrollLeft + px) / st.clientWidth, (s.scrollTop + py) / st.clientHeight, px, py];
}
function zoomBy(root, dir, at) {   // v0.39.2.1: zoom keeps the point under the middle (or the pointer) where it is
  const nz = Math.max(1, Math.min(6, wmView.zoom + dir)); if (nz === wmView.zoom) return false;
  const v = viewFrac(root, at); wmView.zoom = nz; wmView.center = v; return true;
}
// v0.46.36.7: kingdom chips are never hidden; markers keep their place; the smaller labels (docks, passages, regions) step aside when they would sit on top of something more important
function declutter(root) {
  const st = root.querySelector('.wmStage'); if (!st) return; const R = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const chips = [...st.querySelectorAll('.wmKd')], pins = [...st.querySelectorAll('.wmMk')].map(R), placed = [];   // each kingdom chip tries above, right, left, below its seat and keeps the first spot that is clear of the other chips and of every marker
  for (const c of chips) {
    let best = null, bestN = 1e9;
    for (const pos of ['p-above', 'p-right', 'p-left', 'p-below', 'p-above2', 'p-below2', 'p-right2', 'p-left2']) {
      c.classList.remove('p-above', 'p-right', 'p-left', 'p-below', 'p-above2', 'p-below2', 'p-right2', 'p-left2'); c.classList.add(pos); const r = R(c), n = placed.filter(q => hit(r, q)).length * 10 + pins.filter(q => hit(r, q)).length;
      if (n < bestN) { bestN = n; best = pos; } if (!n) break;
    }
    c.classList.remove('p-above', 'p-right', 'p-left', 'p-below', 'p-above2', 'p-below2', 'p-right2', 'p-left2'); c.classList.add(best); placed.push(R(c));
  }
  const keep = [...st.querySelectorAll('.wmKd,.wmMk')].map(R), lbs = [...st.querySelectorAll('.wmLb')];
  const order = e => e.classList.contains('passage') ? 0 : e.classList.contains('dock') ? 1 : 2;   // passages first, then docks, then regions
  lbs.forEach(e => { e.style.visibility = ''; }); lbs.sort((a, b) => order(a) - order(b));
  for (const e of lbs) { const r = R(e); if (keep.some(k => hit(r, k))) e.style.visibility = 'hidden'; else keep.push(r); }
}
function wmBind(root, redo) {
  const cv = root.querySelector('.wmCanvas'); if (cv) WM.draw(cv); const rv = root.querySelector('.wmRegionCanvas'); if (rv) WM.drawRegion(rv);
  const sc = root.querySelector('.wmScroll'); setTimeout(() => declutter(root), 0);
  root.querySelectorAll('details.wmKey').forEach(d => { d.ontoggle = () => { if (d.classList.contains('wmTravel')) wmView.trv = d.open; else wmView.key = d.open; }; });
  if (wmView.reveal) { wmView.reveal = false; setTimeout(() => root.querySelector('.wmPassCard, .wmKindCard')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60); }   // on a phone the card sits below the map
  if (sc && wmView.center) { const c = wmView.center, st = root.querySelector('.wmStage'); wmView.center = null; wmView.keepScroll = null; if (st) { sc.scrollLeft = st.clientWidth * c[0] - (c[2] ?? sc.clientWidth / 2); sc.scrollTop = st.clientHeight * c[1] - (c[3] ?? sc.clientHeight / 2); } }
  else if (sc && wmView.keepScroll) { sc.scrollLeft = wmView.keepScroll[0]; sc.scrollTop = wmView.keepScroll[1]; wmView.keepScroll = null; }
  else if (sc) centerOn(root, youFrac());   // a fresh open lands on you, so you never have to hunt for yourself
  if (sc && !sc._gest) {   // wheel zoom, drag to pan, pinch to zoom
    sc._gest = true; let last = 0, drag = null, pin = null;
    const redoKeep = () => { const s = root.querySelector('.wmScroll'); if (s) wmView.keepScroll = null; redo(); };
    sc.addEventListener('wheel', e => { e.preventDefault(); const now = Date.now(); if (now - last < 140) return; last = now; if (zoomBy(root, e.deltaY < 0 ? 1 : -1, [e.clientX, e.clientY])) redoKeep(); }, { passive: false });
    sc.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0 || wmView.placing || e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false }; });
    sc.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; sc.style.cursor = 'grabbing'; } if (drag.moved) { sc.scrollLeft = drag.l - dx; sc.scrollTop = drag.t - dy; } });
    const endDrag = () => { if (drag?.moved) sc._justDragged = Date.now(); drag = null; sc.style.cursor = ''; };
    sc.addEventListener('pointerup', endDrag); sc.addEventListener('pointerleave', endDrag);
    sc.addEventListener('click', e => { if (sc._justDragged && Date.now() - sc._justDragged < 250) { e.stopPropagation(); e.preventDefault(); } }, true);
    const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    sc.addEventListener('touchstart', e => { if (e.touches.length === 2) pin = { d: dist(e.touches), done: false }; }, { passive: true });
    sc.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !pin || pin.done) return; const r = dist(e.touches) / pin.d; if (r > 1.35 || r < 0.74) { pin.done = true; if (zoomBy(root, r > 1 ? 1 : -1, [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2])) redoKeep(); } }, { passive: true });
    sc.addEventListener('touchend', () => { pin = null; }, { passive: true });
  }
  const again = () => { const s = root.querySelector('.wmScroll'); if (s) wmView.keepScroll = [s.scrollLeft, s.scrollTop]; redo(); };
  root.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-wmbig]')) { e.preventDefault(); e.target.click(); } };
  root.onclick = e => {
    const mk = e.target.closest('[data-wmk]'); if (mk) { wmView.sel = mk.dataset.wmk; wmView.pass = wmView.kfind = ''; wmView.placing = false; return again(); }
    const ps = e.target.closest('[data-wmpass]'); if (ps) { wmView.pass = wmView.pass === ps.dataset.wmpass ? '' : ps.dataset.wmpass; wmView.sel = wmView.kfind = ''; wmView.reveal = true; wmView.keepScroll = null; { const sc0 = root.querySelector('.wmScroll'); if (sc0) wmView.keepScroll = [sc0.scrollLeft, sc0.scrollTop]; } return again(); }
    if (e.target.closest('[data-wmbig]')) { wmView.big = !wmView.big; WM.setRegionBig(wmView.big); return again(); }
    const b = e.target.closest('[data-wm]');
    if (b) {
      const a = b.dataset.wm, nav = compassNav();
      if (a === 'zin' || a === 'zout') { zoomBy(root, a === 'zin' ? 1 : -1); return again(); }
      else if (a === 'transport') { if (wmFull) wmClose(true); openTransporter(); return; }
      else if (a === 'place') wmView.placing = !wmView.placing;
      else if (a === 'clear') { nav.waypoint = null; if (nav.guide?.kind === 'waypoint') nav.guide = null; refreshCompassGuide(); }
      else if (a === 'guide') { const m = WM.markers().find(x => x.id === wmView.sel); if (m) { const p = { x: m.x, y: m.y, label: m.name }; nav.waypoint = p; nav.guide = { kind: 'waypoint', point: p }; nav.show = true; refreshCompassGuide(); toast(`Guiding you to ${m.name}.`, 'good'); } }
      else if (a === 'full') { if (wmFull) return wmClose(); return wmOpenFull(); }
      else if (a === 'close') return wmClose();
      else if (a === 'inset') { wmView.inset = !(wmView.inset ?? wmView.zoom >= 3); }
      else if (a === 'guidexy') { const p = { x: +b.dataset.x, y: +b.dataset.y, label: b.dataset.label }; nav.waypoint = p; nav.guide = { kind: 'waypoint', point: p }; nav.show = true; refreshCompassGuide(); toast(`Guiding you to ${p.label}.`, 'good'); }
      else if (a === 'find') { const k = WM.kingdomList().find(q => q.id === b.dataset.kid); if (k) { const d0 = WM.dims(); wmView.sel = ''; wmView.pass = ''; wmView.kfind = k.id; wmView.reveal = true; if (wmView.zoom < 2) { wmView.zoom = 2; wmView.center = [k.x / d0.w, k.my / d0.h]; return again(); } wmView.center = [k.x / d0.w, k.my / d0.h]; return again(); } }
      else if (a === 'me') { if (wmView.zoom < 3) { wmView.zoom = 3; wmView.center = youFrac(); return again(); } centerOn(root, youFrac()); return; }   // v0.39.2.1: Find me zooms in a little and centres on you
      return again();
    }
    const st = e.target.closest('[data-wmstage]');
    if (st && wmView.placing) {   // drop a marker where you tapped
      const r = st.getBoundingClientRect(), d = WM.dims(), nav = compassNav(), p = { x: Math.max(0, Math.min(d.w - 1, Math.round((e.clientX - r.left) / r.width * d.w))), y: Math.max(-WM.oy(), Math.min(d.h - WM.oy() - 1, Math.round((e.clientY - r.top) / r.height * d.h) - WM.oy())), label: 'Map marker' };
      nav.waypoint = p; nav.guide = { kind: 'waypoint', point: p }; nav.show = true; wmView.placing = false; refreshCompassGuide(); toast('Marker placed. The compass will guide you there.', 'good'); again();
    }
  };
}
function wmOpenFull() {
  wmClose(true); const el = document.createElement('div'); el.id = 'wmFull'; el.className = 'wmFull'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'World map, full screen'); document.body.appendChild(el); wmFull = el;
  const redo = () => { el.innerHTML = `<div class="wmWrap full">${wmHtml()}</div>`; wmBind(el, redo); }; redo();
  el._esc = e => { if (e.key === 'Escape') { e.stopPropagation(); wmClose(); } }; document.addEventListener('keydown', el._esc, true);
}
function wmClose(quiet) { if (!wmFull) return; document.removeEventListener('keydown', wmFull._esc, true); wmFull.remove(); wmFull = null; if (!quiet) { try { renderSheet(); } catch {} } }
let mapView = { town: '', tab: 'map' };
function renderMap() {
  const here = Maps.currentTown(), id = mapView.town && Maps.towns().some(t => t.id === mapView.town) ? mapView.town : here, known = Maps.knownTowns();
  const tabs = `<div class="mapTabs" role="group" aria-label="Map view"><button class="r-btn r-btn--sm ${mapView.tab === 'map' ? 'r-btn--default' : 'r-btn--outline'}" data-mt="map">Map</button> <button class="r-btn r-btn--sm ${mapView.tab === 'key' ? 'r-btn--default' : 'r-btn--outline'}" data-mt="key">Key</button></div>`;
  if (!id) return `<p class="empty">You have not found a town yet. Walk into one and its map opens here.</p>`;
  const pick = known.length > 1 ? `<label class="mapPick">Town <select data-mtown>${known.map(t => `<option value="${t.id}"${t.id === id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>` : '';
  const c = Maps.contents(id), name = c.place.name;
  if (mapView.tab === 'key') {
    const used = new Set(c.blds.map(b => b.cat.id)), kinds = G.D.maps.kinds.filter(k => used.has(k.id)), pts = [...G.D.maps.points.filter(p => c.pts.some(q => q.type === p.id)), ...Maps.layers().filter(l => l.src !== 'bases' && c.pts.some(q => q.type === l.id))];
    const legend = kinds.map(k => `<li class="row"><i class="mapSw" style="background:${k.color}"></i><span class="grow"><b>${esc(k.label)}</b></span></li>`).join('') + pts.map(p => `<li class="row"><i class="mapSw pt" style="background:${p.color}">${p.glyph}</i><span class="grow"><b>${esc(p.label)}</b></span></li>`).join('');
    const nums = c.blds.map(b => `<li class="row"><i class="mapSw" style="background:${b.cat.color}">${b.n}</i><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.cat.label)}${b.seen ? ' · you have been here' : ''}</small></span></li>`).join('');
    const lay = Maps.layers(), been = known.map(t => esc(t.name)).join(', ');
    const smart = G.S.prefs.intelligentMaps ? `<h4>Intelligent map</h4><ul class="list">${lay.map(l => `<li class="row"><i class="mapSw pt" style="background:${l.color}">${l.glyph}</i><span class="grow"><b>${esc(l.label)}</b><small>${esc(l.from)} (${l.how}): ${esc(l.why)}</small></span></li>`).join('') || '<li class="empty">Nothing extra yet. Travel with a fighter or a medic, or ask a friend like Ines or Kaia what they know.</li>'}</ul>` : `<p class="mapNote">Regular map. Ask Ines in Saltby about intelligent maps, or switch them on in Settings.</p>`;
    return `${tabs}${pick}<h4>Key: ${esc(name)}</h4><ul class="list mapKey">${legend}<li class="row"><i class="mapSw you"></i><span class="grow"><b>You are here</b><small>Buildings with a dark outline are ones you have visited</small></span></li></ul><h4>Places in ${esc(name)}</h4><ul class="list">${nums || '<li class="empty">No buildings.</li>'}</ul>${smart}<h4>Towns you have been to</h4><p>${been || 'None yet.'}</p>`;
  }
  const seen = c.blds.filter(b => b.seen).length;
  return `${tabs}${pick}<h4>${esc(name)}</h4><div class="mapBox">${Maps.svg(id)}</div><p class="mapNote">${c.blds.length} buildings, you have visited ${seen}. Tap Key for what the colours and numbers mean.</p>`;
}
function bindMap(body) {
  body.onclick = e => { const t = e.target.closest('[data-mt]'); if (t) { mapView.tab = t.dataset.mt; renderSheet(); } };
  body.onchange = e => { const s = e.target.closest('[data-mtown]'); if (s) { mapView.town = s.value; G.S.maps.last = s.value; renderSheet(); } };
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
    return `<div class="addon-card"><div><h3>${String(a.number).padStart(2,'0')} · ${esc(a.name)}</h3><p>${esc(a.description)}</p>${Array.isArray(a.instructions) && a.instructions.length ? `<ul style="margin:8px 0 12px;padding-left:1.3em;list-style:disc;line-height:1.5">${a.instructions.map(t => `<li style="margin:.35em 0">${esc(t)}</li>`).join('')}</ul>` : ''}<small>${esc(st.reason)}${st.requested && !a.implemented ? ' · Preference selected' : ''}</small></div><label class="addon-toggle"><input type="checkbox" data-addon="${esc(a.id)}" ${st.requested ? 'checked' : ''}><span>${a.implemented ? (st.requested ? 'On' : 'Off') : 'Enable when available'}</span></label></div>`;
  }).join('');
  return `<h3 class="section">Optional world expansions</h3><p>Choose your AddOns for this save. Implemented expansions take effect when enabled; packs in development only record preferences.</p>${cards || '<p>No AddOns registered.</p>'}<h3 class="section">Audio preferences</h3><p>Independent of AddOns. Playback will use these preferences when implemented.</p><div class="addon-card"><label class="addon-toggle"><input type="checkbox" data-audio="soundtrack" ${G.S.audio.soundtrack ? 'checked' : ''}><span>Game soundtrack</span></label><label class="addon-toggle"><input type="checkbox" data-audio="performances" ${G.S.audio.performances ? 'checked' : ''}><span>Musical performances</span></label></div><p class="addon-feedback" role="status" aria-live="polite"></p>`;
}
function bindAddons(body) {
  body.onchange = e => {
    const el = e.target;
    if (!el.matches('input[data-addon],input[data-audio]')) return;
    if(el.dataset.addon==='enemy-intelligence' && UI.handlers.combatLocked?.()){renderSheet();toast('Finish combat before changing enemy intelligence.');return;}
    const blocked = el.dataset.addon && G.addonChangeWhy(el.dataset.addon, el.checked);
    if (blocked) { renderSheet(); toast(blocked); const msg = document.querySelector('.addon-feedback'); if (msg) msg.textContent = blocked; return; }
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
  if (b && !b.closest('#sheet, #dialog, #title, #creator, #mpSrcMenu')) { e.preventDefault(); b.blur(); }
}, true);
document.addEventListener('pointerup', e => { const b = e.target.closest?.('button'); if (b && !b.closest('#sheet, #dialog, #title, #creator, #mpSrcMenu')) setTimeout(() => b.blur(), 0); }, true);
// While a key button is waiting, the next key press becomes the binding.
document.addEventListener('keydown', e => {
  if (!rebinding) return;
  e.preventDefault(); e.stopPropagation();
  if (e.code === 'Escape') { rebinding = null; ctlMsg = ''; renderSheet(); return; }
  const r = C.setKey(rebinding, e.code);
  ctlMsg = r.msg; if (r.ok) rebinding = null;
  refreshHint(); renderSheet();
}, true);

// v0.44.4: the Hunting Journal. Every wild animal you have hunted, and the rare game with where to look once you find tracks.
function huntJournalHtml() {
  const rows = G.huntJournal(), master = G.S.flags.huntMaster;
  return `<h3 class="section">Hunting Journal${master ? ' · Master Hunter' : ''}</h3><ul class="list">` + rows.map(r => `<li class="row${r.kills || !r.rare ? '' : ' planned'}"><span class="lvl">${r.kills}</span><span class="grow"><b>${esc(r.rare && !r.found ? '???' : r.name)}</b>${r.rare ? ' <span class="r-badge">Rare</span>' : ''}<small>${r.rare ? esc(r.hint) : (r.kills ? 'Hunted ' + r.kills : 'Not hunted yet')}</small></span></li>`).join('') + '</ul>';
}
// v0.45.4: the Wildlife Collection (photographs of watch-only animals)
function wildlifeHtml() {
  const L = G.wildlifeList(); if (!L.length) return '';
  return `<h3 class="section">Wildlife Collection · ${L.filter(r => r.seen).length} of ${L.length}</h3><ul class="list">` + L.map(r => `<li class="row${r.seen ? '' : ' planned'}"><span class="lvl">${r.seen}</span><span class="grow"><b>${esc(r.seen ? r.name : '???')}</b><small>${esc(r.seen ? r.blurb : 'Not photographed yet. Step close and use the action button.')}</small></span></li>`).join('') + '</ul>';
}
function renderSkills() {
  const by = {};
  G.D.skills.skills.filter(s => !s.needsFlag || G.S.flags[s.needsFlag]).filter(s => s.id !== 'hunting' || G.huntingOn()).forEach(s => (by[s.category] ||= []).push(s));
  return Object.entries(by).map(([cat, list]) => `<h3 class="section">${cat}</h3><ul class="list">` + list.map(s => {
    if (s.planned) return `<li class="row planned"><span class="lvl">·</span><span class="grow"><b>${s.name}</b><small>${esc(s.blurb)}</small></span><span class="tag-planned">Planned</span></li>`;
    const xp = G.S.skills[s.id], mx = s.maxLevel || G.D.skills.maxLevel, l = G.levelOf(xp, mx), a = G.xpFor(l), b = G.xpFor(l + 1);
    const pct = l >= mx ? 100 : Math.round(100 * (xp - a) / (b - a));
    return `<li class="row"><span class="lvl">${l}</span><span class="grow"><b>${s.name}</b><small>${s.blurb} · ${xp} xp${s.id === 'swimming' ? ` · swim speed ${G.swimSpeed()}x` : ''}${s.id === 'hunting' ? `<br>${esc(G.huntPerkLine())}` : ''}</small>
      <div class="meter"><i style="width:${pct}%;background:${s.color}"></i></div></span></li>`;
  }).join('') + '</ul>').join('') + (G.huntingOn() ? huntJournalHtml() : '') + ((G.huntingOn() || Object.keys(G.S.wildlife?.seen || {}).length) ? wildlifeHtml() : '') + `<p style="margin-top:14px">No classes. Every skill grows by doing it.</p>`;
}
function weaponLine(w) {
  const bits = [`${w.damage} damage`, `${(w.cooldown / 1000).toFixed(2).replace(/0$/, '')}s swing`];
  if (w.ranged) bits.push(`ranged (reach ${w.reach})`); else if (w.reach >= 62) bits.push('long reach');
  if (w.mounted) bits.push(`${w.mounted}x power on horseback`); if (w.hunt) bits.push('bonus when hunting'); if (w.double && w.family === 'katana') bits.push(`${Math.round(w.double * 100)}% strikes twice`);
  return bits.join(' · ');
}
const ico = it => `<img class="ico" alt="" src="${itemIcon(it)}">`;
function renderBag() {
  const S = G.S, by = inventoryGroups(S.inv, G.item), required = questRequirements(G.D,S);
  const html = CATS.filter(([c]) => by[c]).map(([c, label]) => {
    const list = by[c].sort((a, b) => a[0].name.localeCompare(b[0].name)), total = list.reduce((t, [, n]) => t + n, 0);
    return `<details class="cat" data-cat="${c}" open><summary>${label}<small>${list.length} kind${list.length === 1 ? '' : 's'} · ${total}</small></summary><ul class="list">${list.map(([it, n]) =>
      `<li class="row">${it.unknown ? '' : ico(it)}<span class="grow"><b>${esc(it.name)}</b>${itemTags(it,required.get(it.id)).map(t=>` <span class="qtag">${esc(t)}</span>`).join('')}<small>${it.unknown ? 'Unrecognized saved item (retained)' : it.opens ? esc(it.blurb || 'Quest item') : it.quest ? 'Quest item' : 'Worth ' + G.priceFor(it.id) + ' gold each'}${it.use?.heal ? ` · heals ${it.use.heal}` : ''}${it.use?.meal ? ` · ${G.MEAL_LABEL[it.use.meal.kind]} (${it.use.meal.minutes} min)` : ''}${(required.get(it.id)||[]).map(r=>` · ${esc(r.quest)}: ${G.questMaterialCount(it.id)}/${r.count}`).join('')}</small></span><span class="num">× ${n}</span>${it.use ? `<button data-use="${it.id}">${esc(it.use.label || 'Use')}</button>` : it.opens ? `<button data-opens="${it.id}">${it.opens === 'note' ? 'Read' : 'Use'}</button>` : ''}</li>`).join('')}</ul></details>`;
  }).join('');
  const k = id => C.keyLabel(S.controls.keys[id]);
  return `<p class="note">Your backpack, sorted. Worn gear is on the Gear tab. Weapons have their own icon (the sword) and magic has the unicorn.</p>` + (html || `<p class="empty">Nothing yet. Chop a tree, harvest some wheat or plant a garden.</p>`);
}
function bindBag(body) {
  body.onclick = e => {
    const o = e.target.closest('[data-opens]'); if (o) { const itm = G.item(o.dataset.opens), op = itm?.opens; if (op === 'note') { closeSheet(); dialog(itm.note.lines.map((l, i) => [i ? '' : itm.note.title, l])); return; } if (op === 'questCompass') openQuestCompass(); else if (op === 'transporter') { closeSheet(); openTransporter(); } else if (op?.startsWith('shop:')) openShop(op.slice(5)); return; }   // v0.25.3.5: the Wayfinder's Compass opens the Quest Compass
    const b = e.target.closest('[data-use]'); if (!b) return;
    eatItem(b.dataset.use);
  };
}
// ----- Gear: what you wear, by body part -----
let eqOpen = null;
const TIERS = () => G.D.weapons.tiers;
function gearLine(g) {
  const out = [];
  if (g.defense) out.push(`blocks ${g.defense + G.enchantLevel(g.id) * (G.D.enchant?.per?.armor?.defense || 3)}%`);
  for (const [k, v] of Object.entries(g.stat || {})) out.push(k === 'maxHp' ? `+${v} health` : k === 'damage' ? `+${v} damage` : k === 'filter' ? 'filters spore air' : `${k} ${v}`);
  for (const sp of g.spells || []) out.push('teaches ' + (G.spell(sp)?.name || sp));
  return out.join(' · ') || 'no bonus';
}
function renderEquip() {
  const S = G.S, slots = G.gearSlots(), groups = [...new Set(slots.map(x => x.group))];
  const own = G.D.gear.gear.filter(g => S.gearOwned.includes(g.id)).length, all = G.D.gear.gear.length;
  const html = groups.map(gr => `<div class="slotgroup"><h4>${esc(gr)}</h4>` + slots.filter(x => x.group === gr).map(sl => {
    const id = S.gear[sl.id], g = id && G.gearDef(id), t = g && TIERS()[g.tier || 'ok'];
    const cands = S.gearOwned.map(G.gearDef).filter(c => c && (c.slot === sl.id || (c.slot === 'ring' && sl.ring)));
    const pick = eqOpen === sl.id ? `<div class="pickrow">${cands.map(c => `<button class="${S.gear[sl.id] === c.id ? 'primary' : 'ghost'}" data-wear="${c.id}" data-into="${sl.id}">${esc(c.name)}</button>`).join('') || '<small>You do not own anything for this slot yet.</small>'}${g ? `<button class="ghost" data-unwear="${sl.id}">Take off</button>` : ''}</div>` : '';
    return `<div class="slot ${g ? 'full' : ''}" ${g ? `style="--tier:${t.color}"` : ''}><span class="sl">${esc(sl.label)}</span><span class="grow">${g ? `<span class="dot" style="background:${g.color}"></span> <b>${esc(g.name)}</b>${g.tech ? ' <span class="tier-chip">Tech</span>' : ''}<br><small>${esc(gearLine(g))}</small>` : '<small>Empty</small>'}</span><button class="ghost" data-slot="${sl.id}" aria-expanded="${eqOpen === sl.id}">${cands.length ? 'Change' : 'View'}</button></div>${pick}`;
  }).join('') + '</div>').join('');
  return `<p>You own ${own} of ${all} pieces. Armor adds up across everything you wear (up to 80% blocked). Blacksmiths sell some; chests and kills drop the rest. Tech pieces are a 1% drop from kills.</p>${html}`;
}
function bindEquip(body) {
  body.onclick = e => {
    const el = e.target.closest('[data-slot],[data-wear],[data-unwear]'); if (!el) return;
    if (el.dataset.slot) eqOpen = eqOpen === el.dataset.slot ? null : el.dataset.slot;
    else if (el.dataset.wear) G.equipGear(el.dataset.wear, el.dataset.into);
    else if (el.dataset.unwear) G.unequipGear(el.dataset.unwear);
    refreshHud(); renderSheet();
  };
}
// ----- Magic: the unicorn -----
function renderMagic() {
  const S = G.S, M = G.D.magic, known = S.magic.known, ent = S.magic.entries, sc = Object.fromEntries(M.schools.map(x => [x.id, x.color]));
  if (!ent.length) return `<p class="empty">You have not found any magic yet. Learn your first spell in the Terminal, at a shrine, or from a piece of old tech.</p>`;
  const act = known.includes(S.magic.active) ? S.magic.active : known[0], slots = G.spellSlots();
  const bar = `<h3 class="section">Quick slots</h3><p class="note">Slotted spells are your favorites (★): they get touch buttons, keys (1 to 4 by default, rebindable in Controls) and sit first on the magic wheel (hold ${C.keyLabel(S.controls.keys.spellwheel) || 'U'}). On any learned spell, press a slot number to equip it.</p><div class="slotbar">${slots.map((x, i) => `<div class="qslot ${x ? 'full' : ''}" style="--c:${x ? sc[x.school] : '#555'}"><span class="n">${i + 1}</span><span class="grow">${x ? `<b>${esc(x.name)}</b><br><small>${x.mana} mana</small>` : '<small>Empty</small>'}</span>${x ? `<button class="ghost" data-sp="clear" data-i="${i}" aria-label="Clear slot ${i + 1}">×</button>` : ''}</div>`).join('')}</div>`;
  return `<p>Mana <b>${Math.floor(S.mana)}</b> of ${M.mana.max}. ${C.keyLabel(S.controls.keys.magic)} casts your Z spell.</p>` + bar +
    M.schools.map(s => { const list = M.spells.filter(sp => sp.school === s.id && ent.includes(sp.id)); if (!list.length) return '';
      return `<h3 class="section">${esc(s.name)}</h3>` + list.map(sp => { const k = known.includes(sp.id), at = S.magic.slots.indexOf(sp.id);
        return `<div class="spellcard"><span class="orbdot" style="background:${s.color}"></span><span class="grow"><b>${esc(sp.name)}</b>${at >= 0 ? ` <span class="tag-planned">★ Slot ${at + 1}</span>` : ''}${act === sp.id ? ' <span class="tag-planned">Z</span>' : ''}<br><small>${esc(sp.blurb || '')}<br>${sp.mana} mana · ${sp.cooldown}s cooldown${k ? '' : ' · not learned yet'}</small></span>
          ${k ? `<span class="btns"><span class="eqrow" role="group" aria-label="Equip ${esc(sp.name)}">${[0, 1, 2, 3].map(i => `<button class="${at === i ? 'primary' : 'ghost'}" data-sp="slot" data-i="${i}" data-id="${sp.id}" aria-pressed="${at === i}">${i + 1}</button>`).join('')}</span><button class="ghost" data-sp="active" data-id="${sp.id}">Z</button><button data-sp="cast" data-id="${sp.id}">Cast</button></span>` : `<button data-sp="learn" data-id="${sp.id}">Learn</button>`}</div>`; }).join(''); }).join('');
}
function bindMagic(body) {
  body.onclick = e => {
    const b = e.target.closest('[data-sp]'); if (!b) return; const id = b.dataset.id, i = +b.dataset.i;
    if (b.dataset.sp === 'active') { G.S.magic.active = id; toast(`${G.spell(id).name} is your Z spell.`, 'good'); }
    else if (b.dataset.sp === 'slot') { const at = G.S.magic.slots.indexOf(id); G.setSpellSlot(i, at === i ? null : id); }
    else if (b.dataset.sp === 'clear') G.setSpellSlot(i, null);
    else if (b.dataset.sp === 'learn') { const r = G.learnSpell(id); toast(r === 'ok' ? `Learned ${G.spell(id).name}.` : 'You cannot learn that yet.', r === 'ok' ? 'good' : ''); }
    else if (b.dataset.sp === 'cast') { closeSheet(); const lines = UI.cast ? UI.cast(id) : ['Not in the world right now.']; toast(lines[0] || '', ''); return; }
    refreshHud(); refreshSpellBar(); renderSheet();
  };
}
// ----- Farm: garden beds on your land -----
function renderFarm() {
  const S = G.S, C0 = G.D.crops, rows = G.beds(); if (!rows.length) return '<p class="empty">Buy a plot of land first.</p>';
  const opts = C0.groups.map(g => `<optgroup label="${esc(g.label)}">${C0.crops.filter(c => c.group === g.id).map(c => `<option value="${c.id}">${esc(c.name)} · ${c.seed}g · ${c.days}d${c.regrow ? ' · regrows' : ''}</option>`).join('')}</optgroup>`).join('');
  const byPlot = {}; rows.forEach(r => (byPlot[r.plot] ||= []).push(r));
  const ready = rows.filter(r => G.bedReady(r.bed)).length;
  return `<p>Farming level ${G.skillLevel('farming')}. Seeds cost gold and grow by the day. Fruit keeps giving after the first harvest.</p><div class="btns"><button class="primary" data-f="all" ${ready ? '' : 'disabled'}>Harvest all ready (${ready})</button><button class="ghost" data-f="waterall">Water every bed</button></div><p class="note">Watering a bed grows it a day closer, once a day per bed.${G.hasBloom() ? ' Your Bloom spell (Jon\'s thumb drive) does it for every bed at once.' : ' Hale Pruitt in Applewick has a spell that does it for the whole plot.'}</p>` +
    Object.entries(byPlot).map(([plot, list]) => `<h3 class="section">${esc(G.plotDef(plot)?.name || plot)}</h3><ul class="list">${list.map(({ i, bed }) => {
      if (!bed) return `<li class="row"><span class="grow"><b>Bed ${i + 1}</b><small>Empty</small></span><select class="r-input" data-sel="${plot}:${i}" aria-label="Crop for bed ${i + 1}">${opts}</select><button data-f="plant" data-plot="${plot}" data-i="${i}">Plant</button></li>`;
      const c = G.cropDef(bed.crop), ok = G.bedReady(bed), left = G.bedDaysLeft(bed), pct = Math.round(100 * (1 - left / c.days));
      return `<li class="row">${ico(G.item(c.id))}<span class="grow"><b>${esc(c.name)}</b><small>${ok ? 'Ready to harvest' : `${left} day${left === 1 ? '' : 's'} to go`}</small><div class="meter"><i style="width:${pct}%;background:#7fbf5a"></i></div></span>${ok ? `<button class="primary" data-f="harvest" data-plot="${plot}" data-i="${i}">Harvest</button>` : `<button class="ghost" data-f="water" data-plot="${plot}" data-i="${i}" ${bed.wetDay === S.time.day ? 'disabled' : ''}>${bed.wetDay === S.time.day ? 'Watered' : 'Water'}</button>`}</li>`; }).join('')}</ul>`).join('');
}
function bindFarm(body) {
  body.onclick = e => {
    const b = e.target.closest('[data-f]'); if (!b) return; let r;
    if (b.dataset.f === 'plant') { const sel = body.querySelector(`[data-sel="${b.dataset.plot}:${b.dataset.i}"]`); r = G.plant(b.dataset.plot, +b.dataset.i, sel.value); }
    else if (b.dataset.f === 'harvest') r = G.harvest(b.dataset.plot, +b.dataset.i);
    else if (b.dataset.f === 'water') r = G.waterBed(b.dataset.plot, +b.dataset.i);
    else if (b.dataset.f === 'waterall') { const n = G.waterAll(); r = { ok: !!n, msg: n ? `Watered ${n} bed${n === 1 ? '' : 's'}.` : 'Nothing needs water.' }; }
    else { const got = G.harvestAll(), t = Object.entries(got).map(([k, n]) => `${n} ${G.item(k).name}`).join(', '); r = { ok: !!t, msg: t ? 'Harvested ' + t : 'Nothing is ready.' }; }
    toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet();
  };
}
// ----- Horse -----
function renderHorse() {
  const S = G.S, h = G.horse(), cfg = G.horseCfg(); if (!h) return '<p class="empty">You have no horse. Own some land, then press the action button next to a horse at Hartfield Ranch.</p>';
  const food = (cfg.likes || []).map(id => `<button class="ghost" data-h="feed" data-id="${id}" ${S.inv[id] > 0 ? '' : 'disabled'}>Feed ${esc(G.item(id)?.name || id)} (${S.inv[id] || 0})</button>`).join('');
  return `<h3 class="section">${esc(h.name)}</h3><p>${G.horseKin() ? `${esc(h.name)} is kin. They follow you when you are on foot.` : `Feed ${esc(h.name)} carrots or oats to grow closer. At bond ${cfg.kinBond} they become kin and follow you.`}</p>
    <div class="meter"><i style="width:${h.bond}%;background:#e5849b"></i></div><small>Bond ${h.bond}/100 · fed ${h.fed.day === S.time.day ? h.fed.n : 0}/${cfg.feedPerDay} today</small>
    <div class="btns"><button class="primary" data-h="ride">${S.mounts.riding ? 'Get off' : 'Ride'} (${C.keyLabel(S.controls.keys.ride) || 'R'})</button>${food}</div><p class="note">Riding is ${cfg.rideSpeed}x your walking speed. You cannot ride on a boat.</p>
    <form class="r-card" data-hform><label>Name <input class="r-input" id="hName" maxlength="16" value="${esc(h.name)}"></label> <button class="ghost" type="submit">Rename</button></form>`;
}
function bindHorse(body) {
  body.onclick = e => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    if (b.dataset.h === 'feed') { const r = G.feedHorse(b.dataset.id); toast(r.msg, r.ok ? 'good' : ''); }
    else if (b.dataset.h === 'ride') { UI.onRide && UI.onRide(); }
    refreshHud(); renderSheet();
  };
  body.onsubmit = e => { e.preventDefault(); if (G.renameHorse($('hName').value)) toast('Renamed.', 'good'); renderSheet(); };
}
// ---------- MarkBook: the people you have met ----------
let mbSel = null, mbTab = 'people', mbPage = 0, mbBackupMsg = '', mbUsage = null;
const hearts = a => `<div class="meter"><i style="width:${a}%;background:#e5849b"></i></div>`;
// MarkBook portraits: the head and shoulders cut from the same v6 sprite the world uses, so a person looks the same everywhere
const faceCache = {};
function portrait(id, px = 56) {
  const key = id + px; if (key in faceCache) return faceCache[key];
  let url = '';
  try {
    const rec = G.D?.sprites?.people?.[id]; if (!rec) return faceCache[key] = '';
    const src = v6frame(rec, 'idle', 0), c = document.createElement('canvas'); c.width = c.height = px * 2;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#e4dcc4'; x.beginPath(); x.arc(px, px, px, 0, 7); x.fill(); x.save(); x.clip();
    const w = src.width, sx = w * .3, sy = w * .035, sw = w * .4; x.drawImage(src, sx, sy, sw, sw, 0, 0, px * 2, px * 2); x.restore(); url = c.toDataURL();
  } catch { url = ''; }
  return faceCache[key] = url;
}
const face = (id, px = 56, cls = 'mbface') => { const u = portrait(id, px); return u ? `<img class="${cls}" src="${u}" width="${px}" height="${px}" alt="" data-mbface="${id}" data-px="${px}">` : ''; };
// v0.29.4: swap in the player's own artwork where there is an override. Thumbnails for lists, a bigger variant for the profile.
async function hydrateFaces(root) {
  try {
    const all = await Archive.allOverrides(); if (!all || all.ok === false) return;
    for (const el of root.querySelectorAll('[data-mbface]')) {
      const o = all[el.dataset.mbface]; if (!o?.portrait) continue;
      const u = await Archive.url(o.portrait, +el.dataset.px > 100 ? 'preview' : 'thumb'); if (!u || !el.isConnected) continue;
      if (el.tagName === 'IMG') { el.src = u; el.classList.add('custom'); } else el.innerHTML = `<img class="mbport-img" src="${u}" alt="Your portrait">`;
    }
  } catch { /* the archive is optional; the official art stays */ }
}
const fmtBytes = n => n == null ? '?' : n > 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
function describeCharacter(id) {   // a plain text description, made locally, for any image generator or your own notes
  const r = G.characterRecord(id); if (!r) return '';
  if (r.kind === 'player') { const l = r.look || {}; return `${r.name}, ${r.role}. ${[l.gender, l.hairstyle && l.hairstyle + ' hair', l.headwear].filter(Boolean).join(', ')}. Crest: ${r.crest?.charge || 'none'} on ${r.crest?.c1 || ''} and ${r.crest?.c2 || ''}.`; }
  return `${r.name}, ${r.role}${r.where ? ', ' + r.where : ''}. ${r.bio || ''}${r.tags ? ' Look: ' + r.tags : ''}`.trim();
}
let mbMsg = '';
function portraitPanel(owner) {
  const official = owner === 'player' ? `<span class="mbport" data-mbface="player" data-px="200">${crestSVG(G.S.crest, { size: 120 })}</span>` : `<span class="mbport">${face(owner, 120, 'mbface big')}</span>`;
  return `<div class="mbpanel"><div class="mbportrow">${official}<div class="grow"><div class="btns"><button id="mbUp" class="primary" data-owner="${owner}">Upload portrait</button><button class="ghost" id="mbHd" data-owner="${owner}">View HD</button><button class="ghost" id="mbRestore" data-owner="${owner}">Use official art</button></div><small>PNG, JPEG or WebP. Saved only in this browser. The original is kept if you keep originals on (see Backup). Nothing is sent anywhere.</small></div></div>
    <input type="file" id="mbFile" accept="image/png,image/jpeg,image/webp" hidden><p class="addon-feedback" id="mbArc" role="status">${esc(mbMsg)}</p>
    <h3 class="section">Your notes</h3><textarea id="mbNotes" rows="3" maxlength="4000" placeholder="Private notes, only in this browser."></textarea><div class="btns"><button class="ghost" id="mbNotesSave" data-owner="${owner}">Save notes</button></div>
    <h3 class="section">Description</h3><textarea id="mbDesc" readonly rows="3">${esc(describeCharacter(owner))}</textarea><div class="btns"><button class="ghost" id="mbDescCopy">Copy description</button></div></div>`;
}
async function loadNotes(owner) { const o = await Archive.override(owner); const t = $('mbNotes'); if (t && o && o.ok !== false) t.value = o.notes || ''; }
async function viewHD(owner) {
  const o = await Archive.override(owner); const id = o?.portrait; if (!id) return toast('No custom portrait yet. Upload one first.');
  const u = await Archive.url(id, 'hd'); if (!u) return toast('That picture could not be opened.');
  const d = document.createElement('div'); d.className = 'mbhd'; d.innerHTML = `<button class="ghost" aria-label="Close picture">Close</button><img src="${u}" alt="Full size portrait">`;
  d.onclick = () => { d.remove(); Archive.releaseUrls('hd'); }; document.body.appendChild(d);
}
async function uploadFor(owner, file) {
  let keep = true; try { keep = localStorage.getItem('cmk-keep-originals') !== '0'; } catch { /* default on */ }
  mbMsg = 'Saving your picture...'; const m = $('mbArc'); if (m) m.textContent = mbMsg;
  const r = await Archive.addImage(file, { owner: owner || null, keepOriginal: keep });
  mbMsg = r.ok ? (owner ? 'Portrait saved. It will still be here after a reload.' : 'Picture added to your gallery.') : r.msg;
  G.logEvent(r.ok ? 'Added a picture to the MarkBook' : 'MarkBook picture was not saved'); renderSheet();
}
const GALLERY_PAGE = 24;
let galleryCache = null;
function galleryHtml() {
  const list = galleryCache; if (!list) { refreshGallery(); return '<p>Opening your gallery...</p>'; }
  const pages = Math.max(1, Math.ceil(list.length / GALLERY_PAGE)); mbPage = Math.min(mbPage, pages - 1);
  const cells = list.slice(mbPage * GALLERY_PAGE, (mbPage + 1) * GALLERY_PAGE).map(i => `<li class="mbcell"><span class="mbthumb" data-img="${i.id}"></span><small>${esc(i.name.slice(0, 22))}</small><small>${i.w}x${i.h} · ${fmtBytes(i.bytes)}</small><span class="btns"><button class="ghost" data-gview="${i.id}">View</button><button class="ghost" data-gdel="${i.id}">Delete</button></span></li>`).join('');
  return `<p>${list.length} picture${list.length === 1 ? '' : 's'} in your gallery. They live only in this browser until you export a .markbook.</p><div class="btns"><button class="primary" id="mbAdd">Add a picture</button></div><input type="file" id="mbFile" accept="image/png,image/jpeg,image/webp" hidden><p class="addon-feedback" id="mbArc" role="status">${esc(mbMsg)}</p>
    ${list.length ? `<ul class="mbgrid">${cells}</ul><div class="btns"><button class="ghost" data-gpage="-1" ${mbPage ? '' : 'disabled'}>Back</button><span>Page ${mbPage + 1} of ${pages}</span><button class="ghost" data-gpage="1" ${mbPage < pages - 1 ? '' : 'disabled'}>Next</button></div>` : '<p class="empty">No pictures yet. Upload art for yourself or anyone you have met.</p>'}`;
}
async function refreshGallery() { const l = await Archive.listImages(); galleryCache = Array.isArray(l) ? l : []; if (!Array.isArray(l)) mbMsg = l.msg; if (sheet?.active === 'markbook') renderSheet(); }
function backupHtml() {
  if (!mbUsage) { Archive.usage().then(u => { mbUsage = u; if (sheet?.active === 'markbook') renderSheet(); }); }
  const u = mbUsage, keep = (() => { try { return localStorage.getItem('cmk-keep-originals') !== '0'; } catch { return true; } })();
  return `<p>Your MarkBook is yours. Save it as one file you can keep, move to another computer or share. Pictures go in the same file.</p>
    <ul class="list"><li class="row"><span class="grow"><b>Storage</b><small>${u && u.ok ? `${u.images} picture${u.images === 1 ? '' : 's'}, ${fmtBytes(u.bytes)} used by the archive${u.quota ? ` · about ${fmtBytes(u.quota - (u.usage || 0))} free in this browser` : ''}` : 'Checking...'} · stored with ${Archive.backendKind === 'memory' ? 'temporary memory (this browser blocks IndexedDB)' : 'IndexedDB'}</small></span></li>
    <li class="row"><span class="grow"><b>Keep original pictures</b><small>On: your upload is kept untouched next to the optimized copies. Off: only the optimized copies are kept, which saves space.</small></span><label class="switch"><input type="checkbox" id="mbKeep" ${keep ? 'checked' : ''}> ${keep ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Also include my game save</b><small>One file with your game and your MarkBook together. Leave it off for a smaller, art-only file.</small></span><label class="switch"><input type="checkbox" id="mbIncSave"> Off</label></li></ul>
    <div class="btns"><button class="primary" id="mbExport">Export .markbook</button><button class="ghost" id="mbImport">Import .markbook</button></div><input type="file" id="mbImpFile" accept=".markbook,.zip,application/zip" hidden><p class="addon-feedback" id="mbBk" role="status">${esc(mbBackupMsg)}</p>
    <p class="note">A .markbook file is a standard ZIP. Importing adds your pictures and notes back and never overwrites ones you already have. If the file holds a game save, you are asked before it is loaded.</p>`;
}
function mbRelationships() { const r = {}; for (const [id, m] of Object.entries(G.S.markbook.met)) r[id] = { affection: m.affection, stage: G.stageOf(m.affection), bond: G.bondKind(id), following: G.isActive(id), first: m.first, last: m.last }; return r; }
async function mbHydrateGrid(root) { for (const el of root.querySelectorAll('[data-img]')) { const u = await Archive.url(el.dataset.img, 'thumb'); if (u && el.isConnected) el.innerHTML = `<img src="${u}" alt="">`; } }

function goldenCard(id) {                                      // v0.38.29: the Golden Society block on a member's MarkBook page
  const p = G.goldenProfile(id); if (!p) return '';
  const row = (k, v) => `<li class="row"><span class="grow"><small>${k}</small><br><b>${v}</b></span></li>`;
  return `<h3 class="section">Golden Society</h3><ul class="list">${row('Estate', `${esc(p.estate)} · Kingdom ${p.kingdom} · ${p.owned ? 'yours, pays ' + p.income[0] + ' to ' + p.income[1] + ' a day' : 'not yet yours'}`)}${p.country ? row('Built as', esc(p.country)) : ''}
    ${row('Where she is', esc(p.lives))}${row('Bond', esc(p.bond))}${p.group ? row('Group', `${esc(p.group)}${p.mates.length ? ' with ' + p.mates.map(m => esc(G.npcInfo(m)?.name.split(' ')[0] || m)).join(', ') : ''}`) : ''}
    ${p.ring ? row('Signature ring', `${esc(p.ring.name)} (${p.ring.worn ? 'worn' : p.ring.owned ? 'owned' : 'not yet'}) · ${esc(p.ring.perk)}`) : ''}${row('Her quest', esc(p.quest))}${p.keepsake ? row('Keepsake', `${esc(p.keepsake.name)} ${p.keepsake.owned ? '(collected)' : '(find it at her estate activity)'}`) : ''}${p.politics ? row('Kingdom 7 politics', esc(p.politics)) : ''}</ul>`;
}
function goldenTab() {
  const roll = G.goldenRoll(), met = roll.filter(p => p.met).length, rings = roll.filter(p => p.ring?.owned).length, estates = roll.filter(p => p.owned).length;
  const groups = ['The Golden Voices', 'The Kingswell sisters', 'The Highgarden sisters', 'The Iron Roses', ''];
  return `<p><b>${met}</b> of 16 met · <b>${estates}</b> estates · <b>${rings}</b> signature rings. Tap a name to open her page.</p>${groups.map(g => { const ms = roll.filter(p => p.group === g); if (!ms.length) return ''; return `<h3 class="section">${esc(g || 'Also of the Society')}</h3><ul class="list">${ms.map(p => `<li class="row" data-mb="${p.id}" role="button" tabindex="0">${p.met ? face(p.id) : '<span class="mbface" aria-hidden="true">?</span>'}<span class="grow"><b>${esc(p.name)}</b><small>${esc(p.prof)} · ${esc(p.bond)}</small><small>${p.owned ? 'Estate ' : ''}${p.ring?.owned ? '· Ring ' : ''}${p.keepsake?.owned ? '· Keepsake' : ''}</small></span></li>`).join('')}</ul>`; }).join('')}`;
}
function renderMarkBook() {
  const S = G.S, ids = Object.keys(S.markbook.met).filter(id => G.npcInfo(id));
  if (mbSel === 'player') {
    return `<button class="ghost" data-back>Back to the book</button><h3 class="section mbhead">${esc(S.hero)}</h3><p>Head of House ${esc(S.house)} · Day ${S.time.day}</p>${portraitPanel('player')}`;
  }
  if (mbSel && S.markbook.met[mbSel]) {
    const n = G.npcInfo(mbSel), m = S.markbook.met[mbSel], left = Math.max(0, G.DAILY_CAP - (m.todayDay === S.time.day ? m.today : 0));
    const gifts = G.giftable().map(k => { const it = G.item(k), liked = (n.likes || []).includes(k);
      return `<li class="row"><span class="dot" style="background:${it.color}"></span><span class="grow"><b>${esc(it.name)}</b><small>You have ${S.inv[k]}${liked ? ' · ' + esc(n.name.split(' ')[0]) + ' likes this' : ''}</small></span><button data-gift="${k}" ${left ? '' : 'disabled'}>Give</button></li>`; }).join('');
    const look = S.flags.markbookUpgrade
      ? `<h3 class="section">Look tags</h3><p>Copy these into PixAI or any image generator. Nothing is sent anywhere by the game.</p><textarea id="mbTags" readonly rows="3">${esc(n.tags || '')}</textarea><div class="btns"><button class="ghost" id="mbCopy">Copy tags</button></div>`
      : `<p class="note">Georgy can upgrade your MarkBook with the JumpDrive. Look tags unlock then.</p>`;
    return `<button class="ghost" data-back>Back to the book</button><h3 class="section mbhead">${face(mbSel, 88, 'mbface big')}${esc(n.name)}</h3><p>${esc(n.role)} · ${esc(n.where)}${n.rank ? ' · ' + esc(n.rank) : ''}${n.visiting ? ' · visiting' : ''}${n.proposed ? ' · new draft character' : ''}</p><p>${esc(n.bio)}</p>
      <ul class="list"><li class="row"><span class="grow"><b>${G.stageOf(m.affection)}</b><small>Affection ${m.affection}% · met on day ${m.first}, last seen day ${m.last}</small>${hearts(m.affection)}</span></li></ul>
      <p class="note">Affection from talking and gifts is capped at ${G.DAILY_CAP} per person per day (${left} left today). High affection does not unlock romance or kinship by itself.</p>
      ${goldenCard(mbSel)}
      ${portraitPanel(mbSel)}
      <h3 class="section">Give a gift</h3><ul class="list">${gifts || '<li class="row"><span class="grow"><small>Nothing in your bag to give.</small></span></li>'}</ul><p class="addon-feedback" id="mbMsg" role="status"></p>${look}`;
  }
  const tabs = `<div class="btns mbtabs" role="tablist">${[['people', 'People'], ['golden', 'Golden Society'], ['knowledge', 'Knowledge'], ['gallery', 'Gallery'], ['backup', 'Backup']].map(([k, l]) => `<button role="tab" data-mbtab="${k}" class="${mbTab === k ? 'primary' : 'ghost'}" aria-selected="${mbTab === k}">${l}</button>`).join('')}</div>`;
  if (mbTab === 'knowledge') {
    const all = G.loreEntries(), known = all.filter(e => G.loreKnown(e.id));
    return `${tabs}<p>${known.length} of ${all.length} entries recorded. Your MarkBook fills in as you meet people and find things. DRAFT lore.</p><ul class="list">${all.map(e => G.loreKnown(e.id)
      ? `<li class="row mbknow">${illustrationSVG(e.illustration, 64)}<span class="grow"><b>${esc(e.title)}</b><small>${esc(e.text)}</small><small class="mbill-t">Illustration: ${esc(e.illustration.title)}</small></span></li>`
      : `<li class="row mbknow locked"><span class="mbill locked" aria-hidden="true">?</span><span class="grow"><b>Not recorded yet</b><small>Keep exploring and meeting people.</small></span></li>`).join('')}</ul>`;
  }
  if (mbTab === 'golden') return `${tabs}${goldenTab()}`;
  if (mbTab === 'gallery') return `${tabs}${galleryHtml()}`;
  if (mbTab === 'backup') return `${tabs}${backupHtml()}`;
  const youRow = `<li class="row" data-mb="player" role="button" tabindex="0"><span class="mbface" data-mbface="player" data-px="56" style="display:inline-grid;place-items:center">${crestSVG(S.crest, { size: 38 })}</span><span class="grow"><b>${esc(S.hero)} (you)</b><small>House ${esc(S.house)} · your profile, portrait and notes</small></span></li>`;
  const rows = ids.map(id => { const n = G.npcInfo(id), m = S.markbook.met[id];
    return `<li class="row" data-mb="${id}" role="button" tabindex="0">${face(id)}<span class="grow"><b>${esc(n.name)}</b><small>${esc(n.role)} · ${esc(n.where)} · ${G.stageOf(m.affection)}</small>${hearts(m.affection)}</span><span class="num">${m.affection}%</span></li>`; }).join('');
  return `${tabs}<p>People you have actually met. Talk to someone to add them; ${ids.length} so far.</p><ul class="list">${youRow}${rows}</ul>${rows ? '' : '<p class="empty">Nobody else yet. Talk to the people of Emberwell.</p>'}`;
}
function bindMarkBook(body) {
  const saved = e => { mbBackupMsg = ''; };
  body.onclick = async e => {
    const t = e.target, row = t.closest('[data-mb]'), back = t.closest('[data-back]'), gift = t.closest('[data-gift]'), mt = t.closest('[data-mbtab]');
    if (mt) { mbTab = mt.dataset.mbtab; mbSel = null; mbMsg = ''; if (mbTab === 'gallery') galleryCache = null; if (mbTab === 'backup') mbUsage = null; renderSheet(); }
    else if (row) { mbSel = row.dataset.mb; mbMsg = ''; renderSheet(); }
    else if (back) { mbSel = null; renderSheet(); }
    else if (gift) { const r = G.giveGift(mbSel, gift.dataset.gift); renderSheet(); const m = $('mbMsg'); if (m) m.textContent = r.msg; }
    else if (t.id === 'mbCopy') { const x = $('mbTags'); try { await navigator.clipboard.writeText(x.value); t.textContent = 'Copied'; } catch { x.select(); t.textContent = 'Select and copy'; } }
    else if (t.id === 'mbDescCopy') { const x = $('mbDesc'); try { await navigator.clipboard.writeText(x.value); t.textContent = 'Copied'; } catch { x.select(); t.textContent = 'Select and copy'; } }
    else if (t.id === 'mbUp' || t.id === 'mbAdd') { const f = $('mbFile'); f.dataset.owner = t.id === 'mbUp' ? t.dataset.owner : ''; f.click(); }
    else if (t.id === 'mbHd') viewHD(t.dataset.owner);
    else if (t.id === 'mbRestore') { const r = await Archive.restoreOfficial(t.dataset.owner); mbMsg = r.ok === false ? r.msg : 'Back to the official art. Your uploaded picture is still in your gallery.'; renderSheet(); }
    else if (t.id === 'mbNotesSave') { const r = await Archive.setNotes(t.dataset.owner, $('mbNotes').value); mbMsg = r.ok === false ? r.msg : 'Notes saved.'; const m = $('mbArc'); if (m) m.textContent = mbMsg; }
    else if (t.closest('[data-gpage]')) { mbPage = Math.max(0, mbPage + +t.closest('[data-gpage]').dataset.gpage); renderSheet(); }
    else if (t.closest('[data-gdel]')) { const id = t.closest('[data-gdel]').dataset.gdel; if (confirm('Delete this picture from your MarkBook? Portraits using it go back to the official art.')) { await Archive.deleteImage(id); galleryCache = null; renderSheet(); } }
    else if (t.closest('[data-gview]')) { const id = t.closest('[data-gview]').dataset.gview, u = await Archive.url(id, 'hd'); if (u) { const d = document.createElement('div'); d.className = 'mbhd'; d.innerHTML = `<button class="ghost" aria-label="Close picture">Close</button><img src="${u}" alt="Full size picture">`; d.onclick = () => { d.remove(); Archive.releaseUrls('hd'); }; document.body.appendChild(d); } }
    else if (t.id === 'mbExport') await mbExport();
    else if (t.id === 'mbImport') { $('mbImpFile').click(); }
  };
  body.onchange = async e => {
    if (e.target.id === 'mbFile') { const file = e.target.files[0]; if (file) { await uploadFor(e.target.dataset.owner || null, file); if (mbTab === 'gallery') galleryCache = null; renderSheet(); } e.target.value = ''; return; }
    if (e.target.id === 'mbImpFile') { const file = e.target.files[0]; if (file) await mbImport(file); e.target.value = ''; return; }
    if (e.target.id === 'mbKeep') { try { localStorage.setItem('cmk-keep-originals', e.target.checked ? '1' : '0'); } catch { /* ignore */ } renderSheet(); } else if (e.target.id === 'mbIncSave') { e.target.parentElement.lastChild.textContent = e.target.checked ? ' On' : ' Off'; } };
  body.onkeydown = e => { const row = e.target.closest?.('[data-mb]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mbSel = row.dataset.mb; renderSheet(); } };
  hydrateFaces(body); mbHydrateGrid(body); if (mbSel && $('mbNotes')) loadNotes(mbSel);
}
async function mbExport() {
  const m = $('mbBk'); const say = t => { mbBackupMsg = t; if (m) m.textContent = t; };
  try {
    say('Packing your MarkBook...'); const S = G.S, inc = $('mbIncSave')?.checked, keep = $('mbKeep')?.checked !== false;
    const r = await Archive.exportMarkbook({ includeOriginals: keep, savePacket: inc ? JSON.stringify(G.toPacket()) : null,
      profile: { hero: S.hero, house: S.house, crest: S.crest, look: S.look, royalStyle: G.royalStyle(), day: S.time.day },
      characters: Object.fromEntries(Object.keys(S.markbook.met).map(id => [id, { name: G.npcInfo(id)?.name, role: G.npcInfo(id)?.role, first: S.markbook.met[id].first, last: S.markbook.met[id].last }])),
      relationships: mbRelationships(), discoveries: { places: S.discovered, seaZones: S.seaLog, isleNotes: S.isleNotes, lore: S.markbook.lore, secretBoxes: Object.keys(S.secrets?.found || {}) }, journal: S.log.slice(-500) });
    if (r.ok === false) return say(r.msg);
    const slug = S.house.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'house';
    saveBlob(new Blob([r.bytes], { type: 'application/zip' }), `${slug}-day${S.time.day}.markbook`);
    say(`Saved ${fmtBytes(r.bytes.length)} with ${r.manifest.images} picture${r.manifest.images === 1 ? '' : 's'}${r.manifest.includesSave ? ' and your game save' : ''}.`);
  } catch (e) { say('The export did not work: ' + (e.message || 'unknown problem') + '. Your game is untouched.'); }
}
async function mbImport(file) {
  const m = $('mbBk'); const say = t => { mbBackupMsg = t; if (m) m.textContent = t; };
  try {
    const rd = await Archive.readMarkbook(new Uint8Array(await file.arrayBuffer())); if (!rd.ok) return say(rd.msg);
    const ap = await Archive.applyImport(rd); if (ap.ok === false) return say(ap.msg);
    mbUsage = null; galleryCache = null; say(`Imported ${ap.images} new picture${ap.images === 1 ? '' : 's'}. Existing pictures and notes were kept.`);
    if (rd.hasSave && confirm('This file also holds a game save. Load that save now? Your current game will be replaced by it. Cancel keeps your current game.')) { closeSheet(); UI.handlers.onImport(rd.savePacket, { after: () => G.logEvent('MarkBook file loaded with its save') }); return; }
    renderSheet();
  } catch (e) { say('That file could not be imported: ' + (e.message || 'unknown problem') + '. Nothing was changed.'); }
}

const qTag = k => `<span class="qtag q-${k}">${{ prog: 'In progress', done: 'Complete', new: 'New' }[k]}</span>`;
function questRows() {                                  // v0.20.3: every quest, job and bounty with a status
  const S = G.S, out = { prog: [], done: [], new: [] }, add = (k, t, sm, id) => out[k].push(`<li class="row"><span class="grow"><b>${esc(t)} ${qTag(k)}</b><small>${sm}</small></span>${id && k !== 'done' ? locatePin(id) : ''}</li>`);
  for (const q of G.D.quests.quests) { const st = S.quests[q.id];
    if (st) { st.done ? add('done', q.title, 'Complete') : add('prog', q.title, esc(q.steps[st.step]?.text || 'Objective needs review'), 'quest:' + q.id); } else if (G.questAvailable(q)) add('new', q.title, esc(q.hint || 'Someone has something to ask.'), 'available:' + q.id); }
  for (const f of G.D.followers.followers.filter(f => f.quest && S.followers.quests[f.quest.id])) { const st = S.followers.quests[f.quest.id], q = f.quest, nm = G.npcInfo(f.id).name;
    st.done ? add('done', q.title, 'Complete') : add('prog', q.title, st.step === 0 ? `${esc(nm)} has something to ask. Open Followers (F).` : st.step === 1 ? esc(q.clue) : `Take ${esc(q.itemName)} back to ${esc(nm.split(' ')[0])}.`); }
  for (const [id, st] of Object.entries(S.rescues || {})) { const r = G.rescueDef(id); if (!r) continue; const left = G.captorsLeft(id);
    if (st.state === 'active') add('prog', r.title, `${esc(r.brief)}<br>${left ? left + ' captor' + (left > 1 ? 's' : '') + ' to deal with' : 'The way is clear. Go and free them.'}${r.base ? ` · Held at ${esc(G.baseDef(r.base)?.name || '')}` : ''}`, 'rescue:' + id);
    else if (st.state === 'done') add('done', r.title, `${r.enslaved ? 'Freed' : 'Rescued'} on day ${st.day}`); }
  for (const b of G.basesTaken()) add('prog', 'Bounty: ' + b.name, `${esc(b.region)} · ${G.baseLeft(b.id)} of ${G.baseTotal(b.id)} guards left · pays ${b.bounty} gold on top of the prize`);
  for (const b of G.BS().bases) { const st = S.bases?.[b.id]; if (st?.clears) add('done', 'Cleared: ' + b.name, `Cleared ${st.clears} time${st.clears > 1 ? 's' : ''}${G.baseUp(b.id) ? '. The garrison is back.' : '. It is quiet for now.'}`); }
  return out;
}
function renderQuests() {
  const q = questRows(), sec = (t, a) => a.length ? `<h3 class="section">${t}</h3><ul class="list">${a.join('')}</ul>` : '';
  const sc = G.secretCount(), found = G.secretBoxes().filter(b => G.secretFound(b.id));
  const treasure = `<h3 class="section">Secret treasure</h3><p>Purple plastic boxes are hidden in every large region. None are on any map. Lumen glows purple when you are close. Inns pass along rumors. Found: ${sc.found} of ${sc.total}.</p>${found.length ? `<ul class="list">${found.map(b => `<li class="row"><span class="grow"><b>${esc(G.D.world.places.find(p => p.id === b.place)?.name || b.place)}</b><small>Found on day ${G.S.secrets.found[b.id].day}</small></span></li>`).join('')}</ul>` : ''}`;
  const none = !q.prog.length && !q.done.length && !q.new.length;
  const recent = [...G.S.log].reverse().filter(e => /^(Rescue job|Rescued|Freed|Took the bounty|Cleared|Quest|Paid|Joined)/.test(e.text) || /quest|rescue|bounty|cleared/i.test(e.text)).slice(0, 12);
  const logHtml = `<h3 class="section">Quest log</h3>${recent.length ? `<ul class="list">${recent.map(e => `<li class="row logrow"><span class="grow">${esc(e.text)}</span><small>Day ${e.day}</small></li>`).join('')}</ul>` : '<p class="empty">Nothing logged yet. Take a job at an inn or a quest board.</p>'}`;
  return `<div class="btns"><button data-qc-open="">🧭 Quest Compass</button></div>` + (none ? `<p class="empty">No quests yet. Ask around at an inn, or read a quest board in town.</p>` : sec('In progress', q.prog) + sec('Available', q.new) + sec('Complete', q.done)) + logHtml + treasure;
}
function baseRow(b) {
  const st = G.baseStatus(b.id), K = G.baseKind(b.id), P = b.prize || {}, tag = { open: 'new', fighting: 'prog', taken: 'prog', cleared: 'done' }[st];
  const txt = st === 'cleared' ? 'Quiet for now' : st === 'fighting' ? 'Fighting' : st === 'taken' ? 'Bounty taken' : 'Open';
  const tk = G.S.bases?.[b.id]?.taken, canTake = G.baseUp(b.id) && !tk && b.bounty;
  return `<li class="row"><span class="grow"><b>${esc(b.name)} <span class="qtag q-${tag}">${txt}</span></b><small>${esc(K.name)} · ${esc(b.region)}${G.baseUp(b.id) ? ` · ${G.baseLeft(b.id)} guards` : ''} · prize ${P.gold || 0} gold${b.bounty ? ' + bounty ' + b.bounty : ''}</small></span>${canTake ? `<button data-btake="${b.id}">Take the bounty</button>` : ''}</li>`;
}
function renderJobs() {
  const S = G.S, bases = G.BS().bases;
  const byRegion = ['frontier', 'k1', 'k2'].map(k => ({ k, rows: bases.filter(b => b.kingdom === k || (k === 'k1' && b.kingdom === 'applewick')) }));
  const names = { frontier: 'The Frontier', k1: 'Aldermark and Applewick', k2: 'Lyceria' };
  const active = Object.entries(S.rescues || {}).filter(([, st]) => st.state === 'active');
  return `<p>Hostage jobs, bounties and the enemy bases around the kingdoms. Bases come back after a few days, so you can clear them again for a smaller prize. Walk up to one and use Scout to see what holds it.</p>
    <h3 class="section">Open jobs</h3>${active.length ? `<ul class="list">${active.map(([id]) => { const r = G.rescueDef(id), left = G.captorsLeft(id); return `<li class="row"><span class="grow"><b>${esc(r.title)} ${qTag('prog')}</b><small>${esc(r.brief)}${left ? ` · ${left} to deal with` : ' · The way is clear.'}</small></span></li>`; }).join('')}</ul>` : '<p class="empty">No hostage jobs open. Read the Rumors tab at an inn or the Quest board in town.</p>'}
    ${byRegion.map(g => `<h3 class="section">${names[g.k]}</h3><ul class="list">${g.rows.map(baseRow).join('')}</ul>`).join('')}`;
}
function renderStory() {
  const ch = G.storyChapters(), done = ch.filter(c => c.done).length, voices = G.storyVoices();
  const row = c => `<li class="row"><span class="grow"><b>${esc(c.title)} <span class="qtag q-${c.done ? 'done' : 'new'}">${c.done ? 'Remembered' : 'Still ahead'}</span></b><small>${c.done ? esc(c.recap) : esc(c.hint || 'Not yet. Keep exploring.')}</small></span></li>`;
  return `<p>Our story so far, kept in your own words. ${done} of ${ch.length} chapters are behind you. Everything here is DRAFT until it is reviewed.</p><ul class="list">${ch.map(row).join('')}</ul>
    ${voices.length ? `<h3 class="section">What your followers say</h3><ul class="list">${voices.map(v => `<li class="row"><span class="grow"><b>${esc(v.name)}</b><small>${esc(v.text)}</small></span></li>`).join('')}</ul>` : ''}`;
}
function bindJobs(body) { body.onclick = e => { const b = e.target.closest('[data-btake]'); if (b && G.baseTake(b.dataset.btake)) { toast(`Bounty taken: ${G.baseDef(b.dataset.btake).name}`, 'gold big'); refreshQuest(); renderSheet(); } }; }
const standTier = (tiers, v) => [...tiers].reverse().find(([min]) => v >= min)?.[1] || tiers[0][1];
function renderStatus() {
  const S = G.S, ST = G.D.status, em = S.emancipation || {};
  const val = { folk: em.folk || 0, k1: S.kingdom?.standing || 0, k2: G.lyStanding() }, cards = ST.kingdoms.map(k => {
    const tiers = k.tiersFrom === 'lyceria' ? G.LY().tiers : k.tiers, v = val[k.stand] ?? 0, noble = k.nobles ? em[k.nobles] || 0 : null;
    let gate = '';
    if (k.gate) { const open = !!S.flags[k.gate.flag], g = G.npcInfo(k.gate.guard), st = !open && g ? G.npcStage(g) : null, opens = !!st && (st.set || []).includes(k.gate.flag), talk = !!st && !opens && (st.set || []).length > 0, nm = esc(g?.name || 'The gate guard');
      gate = `<div class="gatebox ${open ? 'open' : opens || talk ? 'ready' : 'shut'}"><b>${esc(k.gate.title)}: ${open ? 'open' : opens ? 'ready to open' : talk ? 'the guard wants a word' : 'shut'}</b><small>${open ? 'You can pass.' : opens ? `Talk to ${nm} at ${esc(k.gate.where)}. They will open it for you.` : talk ? `Talk to ${nm} at ${esc(k.gate.where)}. They have something to tell you first.` : `${nm} keeps it, at ${esc(k.gate.where)}. ${esc((st?.lines || [])[0] || '')}`}</small></div>`; }
    const here = G.BS().bases.filter(b => (k.bases || []).includes(b.kingdom)), done = here.filter(b => S.bases?.[b.id]?.clears).length;
    return `<div class="statuscard"><h3 class="section">${esc(k.name)}</h3><small>${esc(k.sub)}</small>
      <ul class="list"><li class="row"><span class="grow"><b>${esc(k.label)}</b><small>${esc(standTier(tiers, v))}</small></span><span class="num">${v}</span></li>
      ${noble !== null ? `<li class="row"><span class="grow"><b>Name with the nobles</b><small>Freeing people the nobles hold costs you here.</small></span><span class="num">${noble}</span></li>` : ''}
      <li class="row"><span class="grow"><b>Enemy bases cleared</b><small>${esc(k.todo)}</small></span><span class="num">${done} of ${here.length}</span></li></ul>${gate}</div>`;
  }).join('');
  const order = S.order?.joined ? `<div class="statuscard"><h3 class="section">The BlackBeast Order</h3><ul class="list"><li class="row"><span class="grow"><b>Black Magic status</b><small>${esc(G.orderTitle())}</small></span><span class="num">${G.orderStatus()}</span></li></ul></div>` : '';
  const sl = G.springList(), sb = G.springBuffLeft(), kingdoms = [...new Set(sl.map(s => s.kingdom))];
  const springs = sl.length ? `<div class="statuscard"><h3 class="section">Spring Log</h3><small>${G.springsFound()} of ${sl.length} found · ${G.springsDipped()} swum · ${G.springsDrank()} drunk from${sb ? ` · ${esc(sb.name)}: ${sb.minutes} min left` : ''}</small>
      <ul class="list">${kingdoms.map(k => { const here = sl.filter(s => s.kingdom === k); return `<li class="row"><span class="grow"><b>${esc(k)}</b><small>${here.map(s => S.springs.found[s.id] ? `${esc(s.name)} (${esc(s.shape)}${s.hot ? ', hot' : s.mineral ? ', mineral' : ''}${s.hidden ? ', hidden' : ''}${S.springs.dips[s.id] ? ', swum' : ''}${S.springs.drank[s.id] ? ', drunk' : ''})` : '???').join(' · ')}</small></span><span class="num">${here.filter(s => S.springs.found[s.id]).length} of ${here.length}</span></li>`; }).join('')}</ul></div>` : '';
  const title = [G.dukeTitle(), ...G.landTitles()].filter(Boolean).join(', '), cp = S.flags?.cossackPeace;
  return `<p>Where you stand in each land, and what its gate guard is waiting for.${title ? ` You are ${esc(title)}.` : ''}</p>${cards}${springs}${order}
    <div class="statuscard"><h3 class="section">Everywhere</h3><ul class="list"><li class="row"><span class="grow"><b>People freed or rescued</b></span><span class="num">${G.rescuesDone()}</span></li><li class="row"><span class="grow"><b>Enemy bases cleared</b><small>All clears, counting repeats</small></span><span class="num">${G.basesCleared()}</span></li>${cp ? '<li class="row"><span class="grow"><b>Peace with the cossacks</b><small>The riders stand down at the camps.</small></span><span class="num">Yes</span></li>' : ''}</ul></div>`;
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
    case 'weaponKills': { const wk = G.S.stats.weaponKills || {}; return w.families ? `Defeat ${w.count} foes with each of the bow, slingshot and throwing axe (${w.families.map(f => wk[f] || 0).join(' / ')}).` : `Defeat ${w.count} foes with the ${G.weaponDef(w.family)?.name?.toLowerCase() || w.family} (${wk[w.family] || 0} so far).`; }
    case 'quest': return 'Finish a certain quest.';
    case 'spell': return 'Learn the spell in your Terminal.';
  }
  return '';
}
let logShown = 80;   // v0.44.8: a long history draws in pages, newest first, so the Log tab stays quick at 400 entries and more
function renderLog() {
  const log = G.S.log;
  if (!log.length) return '<p class="empty">Nothing yet.</p>';
  const groups = new Map(), shown = Math.min(log.length, logShown);
  for (const e of [...log].reverse().slice(0, shown)) {
    const d = new Date(e.at), key = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(`<li class="row logrow"><span class="grow">${esc(e.text)}</span><small>Day ${e.day} · ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</small></li>`);
  }
  const more = log.length - shown;
  return `<p>Your play history, newest first, grouped by the real date. It travels with your save. Showing ${G.nfmt(shown)} of ${G.nfmt(log.length)}.</p>` +
    [...groups].map(([k, rows]) => `<h3 class="section">${k}</h3><ul class="list">${rows.join('')}</ul>`).join('') +
    (more > 0 ? `<div class="btns" style="margin-top:10px"><button class="ghost" data-logmore="80">Show 80 older (${G.nfmt(more)} left)</button><button class="ghost" data-logmore="all">Show all</button></div>` : '');
}
function renderSave() {
  const S = G.S, h = G.saveHealth(), n = S.log.length, chip = (icon, text) => `<span class="sv-chip"><span aria-hidden="true">${icon}</span>${text}</span>`;
  return `<div class="packet">
    <div class="r-card savecard"><div class="sv-head"><span class="sv-crest" aria-hidden="true">${esc((S.house || '?')[0])}</span><span class="grow"><b>House ${esc(S.house)}</b><small>${esc(S.hero)}</small></span></div>
      <div class="sv-chips">${chip('📅', esc(G.saveStamp()))}${chip('🪙', G.nfmt(S.gold) + ' gold')}${chip('📜', G.nfmt(n) + (n === 1 ? ' log entry' : ' log entries'))}${chip('💾', h.kb + ' KB')}</div>
      <div class="btns"><button class="primary" id="pNow">Save now</button><button class="ghost" id="pDownload">Download file</button><button class="ghost" id="pSend">Send to my other device</button></div>
      <p class="note sv-status${h.failed ? ' bad' : ''}" id="pMsg" role="status">${esc(G.savedAgo())}. The game also saves on its own every 20 seconds.</p>
      <p id="pHealth" class="note sv-tip${h.failed || h.big ? ' bad' : ''}"${h.text ? '' : ' hidden'}>${esc(h.text)}</p></div>
    <h3 class="section">Load</h3>
    <div class="btns"><button class="primary" id="pFile">Load file</button><button class="ghost" id="pLoad">Load pasted save</button></div>
    <textarea id="pText" placeholder="Paste a link, a code, or the text of a save file here." spellcheck="false"></textarea>
    <details class="find"><summary>More ways to move your save</summary>
      <div class="btns"><button class="ghost" id="pLink">Copy link</button><button class="ghost" id="pCode">Copy code</button><button class="ghost" id="pTitle">Title screen</button></div>
      <p class="note">Your game autosaves in this browser. To move it to another device, send yourself a link by text or email, open it there, and tap Load. The link holds your whole save plus your latest 10 log lines. The file keeps the full log.</p></details>
  </div>`;
}
function bindSave() {
  const msg = (t, bad = false) => { $('pMsg').textContent = t; $('pMsg').classList.toggle('bad', bad); };
  const health = () => {
    const h = G.saveHealth(), el = $('pHealth');
    if (el) { el.textContent = h.text; el.hidden = !h.text; el.classList.toggle('bad', h.failed || h.big); }
  };
  const link = async () => { G.autosave(); return G.transferLink(await G.encodeTransfer()); };
  const copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); msg(ok); }
    catch { $('pText').value = text; $('pText').select(); msg('Copy blocked here. The text is in the box below, select it and copy.'); }
  };
  $('pNow').onclick = async () => {
    const b = $('pNow'); b.disabled = true; G.autosave(); health();
    msg('Saving progress...');
    const ok = await G.finishSave();
    if (!b.isConnected) return;
    health(); msg(ok ? 'Saved just now in this browser.' : G.saveHealth().text, !ok);
    b.disabled = false;
    if (ok) { toast('Game saved', 'good'); $('sheetSaved').textContent = G.savedAgo(); b.textContent = '✓ Saved'; b.disabled = true; setTimeout(() => { if (b.isConnected) { b.textContent = 'Save now'; b.disabled = false; } }, 1400); }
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
    G.autosave(); health(); G.finishSave().then(() => { if ($('pHealth')) health(); });
    try {
      const text = JSON.stringify(G.toPacket(), null, 1), name = G.packetName();
      const file = new File([text], name, { type: 'application/json' });
      const a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg(`Download requested: ${name} (${Math.max(1, Math.round(file.size / 1024))} KB). Check Downloads or save the file when prompted. Browser autosave status is shown below.`);
    } catch { msg('Could not start the download. Keep this page open and try Copy link or Copy code.', true); }
  };
  const load = source => { if (!source || (typeof source === 'string' && !source.trim())) return msg('Paste a link or code first, or choose a file.'); closeSheet(); UI.handlers.onImport(source, { after: () => G.logEvent('Save loaded from another device') }); };   // v0.46.36.8: the loading screen reads and checks it before the running game is touched
  $('pLoad').onclick = () => load($('pText').value);
  $('pFile').onclick = () => { $('importFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f); }; $('importFile').click(); };
  $('pTitle').onclick = async () => {
    G.autosave(); const ok = await G.finishSave();
    if (!$('pMsg')) return;
    if (!ok) { health(); msg('Progress could not be saved in this browser. Download a file before leaving the game.', true); return; }
    closeSheet(); UI.handlers.onTitle();
  };
}

// ---------- places ----------
function bindShopTrade(body, kind, cfg) {
  const act = e => {
    const button = e.target.closest('button'); if (button?.disabled) return;
    const tr = e.target.closest('[data-try]'), fp = e.target.closest('[data-fitperson]'), fw = e.target.closest('[data-fitwear]');
    if (tr) { shopTry.style = tr.dataset.try; renderSheet(); return; }
    if (fp) { shopTry.person = fp.dataset.fitperson; renderSheet(); return; }
    if (fw) {
      const st = G.WD().styles.find(x => x.id === fw.dataset.fitwear);
      const ok = st && G.setOutfit(shopTry.person, st.set, st.id);
      toast(ok ? `Wearing ${st.name}.` : 'This outfit does not fit the selected person.', ok ? 'good' : ''); renderSheet(); return;
    }
    const cs = e.target.closest('[data-clothes-sell]');
    if (cs) {
      const row = G.clothingResale(kind).find(r => r.id === cs.dataset.clothesSell);
      const r = G.sellClothing(kind, cs.dataset.clothesSell, cs.dataset.n === 'all' ? row?.count : 1);
      toast(r.msg, r.ok ? 'gold' : ''); refreshHud(); renderSheet(); return;
    }
    const bb = e.target.closest('[data-buy]');
    if (bb) { const r = G.shopPurchase(kind, bb.dataset.buy); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); return; }
    const s = e.target.closest('[data-sell]'), of = e.target.closest('[data-offer]');
    if (of && G.buyOffer(kind, of.dataset.offer)) { toast(`Bought ${G.item(of.dataset.offer).name}`, 'good'); refreshHud(); renderSheet(); return; }
    if (s) { const id = s.dataset.sell, n = s.dataset.n === 'all' ? G.S.inv[id] : 1; const gold = G.sell(id, n, kind); if (gold) toast(`+${gold} gold`, 'gold'); G.checkDeeds(); refreshHud(); renderSheet(); }
  };
  body.onclick = act;
  body.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-try]')) { e.preventDefault(); act(e); } };
  // A missing preview must never prevent the purchase controls being bound.
  drawFitRoom(body);
}
export function openShop(kind) {
  const cfg = G.D.biz.shops[kind];
  if (!G.shopOpen(kind)) return dialog([[cfg.keeper, cfg.closed || 'Closed for now.']]);   // v0.46.6: opening hours
  if (cfg.dogs) return openDogShop(kind);
  if (cfg.pets) return openPetShop(kind, cfg.pets);
  if (cfg.horses) return openHorseShop(kind);
  if (cfg.vehicles) return openVehicleShop(kind);
  if (cfg.boatyard) return openBoathouse(kind);
  const b = G.D.world.buildings.find(x => x.id === kind) || { name: cfg.name || kind };   // v0.27.5: a portable shop has no building
  if (cfg.destination) G.noteDestination(kind);   // v0.40.9.4
  if (cfg.beast && G.bfGreet(cfg.beast)) toast(`${G.bfTown(cfg.beast).elder} writes your name on the perch board`, 'good');
  if (kind === 'th_pagoda' && G.thGreet()) toast('The Elder writes your name in the ledger', 'good');
  openSheet(b.name, [...(cfg.destination && G.D.venues?.types?.[cfg.destination] ? [insideTab(kind, cfg, b)] : []), ...(cfg.craftOnly ? [] : [{
    id: 'shop', label: 'Trade',
    render: () => {
      const sellRows = cfg.buys.map(id => {
        const n = G.S.inv[id] || 0, it = G.item(id), p = G.priceFor(id, kind);
        return `<li class="row"><span class="dot" style="background:${it.color}"></span><span class="grow"><b>${it.name}</b><small>${p} gold each · you have ${n}</small></span>
          <button data-sell="${id}" data-n="1" ${n ? '' : 'disabled'}>Sell 1</button><button data-sell="${id}" data-n="all" ${n ? '' : 'disabled'}>All</button></li>`;
      }).join('');
      const rel = G.innOffers(kind).map(o => `<li class="row"><span class="grow"><b>${o.name}</b><small>${o.price} gold · ${o.blurb}</small></span><button data-offer="${o.item}" ${G.S.gold >= o.price ? '' : 'disabled'}>Buy</button></li>`).join('');
      const mkt = G.marketOn() && G.marketShop(kind);
      const fit = fitRoomData(cfg), fitHtml = fit ? fitRoomHtml(kind, fit) : '';
      const resale = fit ? G.clothingResale(kind) : [];
      const resaleHtml = fit ? `<h3 class="section">Sell spare outfits</h3><p class="note">Keep one copy of every outfit. Spare copies sell for 25% of the standard price; exclusive gifts stay yours.</p>${resale.length ? '<ul class="list">' + resale.map(r => `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>${r.count} spare · ${r.price} gold each</small></span><button data-clothes-sell="${r.id}" data-n="1">Sell 1</button><button class="ghost" data-clothes-sell="${r.id}" data-n="all">Sell ${r.count} spare · ${r.count * r.price} gold</button></li>`).join('') + '</ul>' : '<p class="empty">No spare outfits to sell.</p>'}` : '';
      const buyRows = cfg.sells.filter(o => !fit?.offers.some(x => x.o === o)).map(o => { const clothes = Object.keys(o.give || {}).map(id => G.WD().styles.find(st => st.item === id)), owned = clothes.length && clothes.every(Boolean) && clothes.every(G.styleOwned), lock = G.thStandWhy(o) || (owned ? 'Already owned' : ''), pr = G.stallDeal(o.price, kind), contents = clothes.length > 1 && clothes.every(Boolean) ? ' · Includes: ' + clothes.map(st => esc(st.name)).join(', ') : ''; return `<li class="row"><span class="grow"><b>${o.name}</b><small>${pr} gold${mkt ? ' (Market Day)' : pr < o.price ? ' (Valcrest discount)' : ''}${lock ? ' · ' + esc(lock) : ''}${contents}</small></span><button data-buy="${o.id}" ${G.S.gold >= pr && !lock ? '' : 'disabled'}>Buy</button></li>`; }).join('');
      return `<p class="note"><b>Your gold: ${G.nfmt(G.S.gold)}</b></p>${fitHtml}${resaleHtml}${G.marketShop(kind) ? `<p class="note"><b>${G.marketOn() ? 'Market Day today!' : 'Market Day in ' + G.marketDaysLeft() + ' day' + (G.marketDaysLeft() === 1 ? '' : 's') + '.'}</b> ${G.marketOn() ? 'Stalls are cheaper and pay more.' : 'Every ' + G.MK().every + ' days the plaza stalls sell cheaper and pay more.'}</p>` : ''}<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p>${cfg.buys.length ? `<h3 class="section">Sell</h3><ul class="list">${sellRows}</ul>` : ''}${rel ? `<h3 class="section">Gifts for your companions</h3><ul class="list">${rel}</ul>` : ''}${buyRows ? `<h3 class="section">${fit ? 'Bundles and other goods' : 'Buy'}</h3><ul class="list">${buyRows}</ul>` : ''}
        ${cfg.buys.length ? `<p style="margin-top:12px">Commerce level ${G.skillLevel('commerce')} adds ${3 * (G.skillLevel('commerce') - 1)}% to what you get.</p>` : ''}`;
    },
    bind: body => bindShopTrade(body, kind, cfg),
  }]), ...(cfg.rooms ? [roomsTab(kind, cfg), rumorsTab(kind)] : []), ...(cfg.teaRumors ? [teaRumorsTab()] : []), ...(cfg.legends ? [legendsTab(cfg.legends)] : []), ...(cfg.contracts ? [contractsTab()] : []), ...(cfg.ruin ? [ruinTab()] : []), ...(cfg.caravan ? [ledgerTab()] : []), ...(cfg.teahaven ? [standingTab()] : []), ...(cfg.beast ? [bfTab(cfg.beast)] : []), ...(G.RS().boards.includes(kind) ? [boardTab(kind)] : []), ...(cfg.kitchen ? [kitchenTab(cfg)] : []), ...(cfg.wardrobe ? [wardrobeTab()] : []), ...G.stationsAt(kind).map(st => craftTab(kind, st)), ...(G.venturesAt(kind).length ? [venturesTab(kind)] : []), ...(G.D.staff.shops.includes(kind) ? [crewTab(kind)] : [])], cfg.destination && G.D.venues?.types?.[cfg.destination] ? 'inside' : cfg.rooms && !cfg.buys.length && !cfg.sells.length ? 'rooms' : undefined);
}
// v0.40.9.4: the Inside tab of a destination, and a way back to a given tab of any shop
export function openShopTab(kind, tab) { openShop(kind); if (sheet && sheet.tabs.some(t => t.id === tab)) { sheet.active = tab; renderSheet(); } }
function insideTab(kind, cfg, b) {
  return { id: 'inside', label: 'Inside', render: () => insideHtml(b, cfg).html,
    bind: body => {
      const staff = venueStaff(b, cfg), cv = body.querySelector('canvas.venue-room'); if (cv) paintVenue(cv, b, cfg, staff);
      body.onclick = e => {
        const t = e.target.closest('[data-vtalk]'), a = e.target.closest('[data-vact]');
        if (t) { const p = staff[+t.dataset.vtalk]; closeSheet(); dialog((p.lines.length ? p.lines : ['Welcome.']).slice(0, 3).map(l => [p.name, l]), () => openShopTab(kind, 'inside')); }
        else if (a) { const p = staff[+a.dataset.vact]; const tab = p.action === 'rooms' ? 'rooms' : 'shop'; if (sheet.tabs.some(x => x.id === tab)) { sheet.active = tab; renderSheet(); } }
      };
    } };
}
// A blacksmith: every guild weapon for coin, and a note on which guild it belongs to.
export function openForge(id) {
  const cfg = G.D.biz.shops[id], b = G.D.world.buildings.find(x => x.id === id);
  openSheet(b.name, [{
    id: 'forge', label: 'Weapons',
    render: () => {
      const S = G.S;
      const list = cfg.house ? G.houseWeapons(id) : G.weaponsOfTier('ok').filter(w => !w.shop);
      const rows = list.map(w => {
        const price = G.deal(w.price ?? w.shop?.price ?? 0, 'weapons'), own = S.weapons.includes(w.id), on = G.equippedWeapon().id === w.id, tc = cfg.house ? G.D.weapons.tiers[w.tier] : null;
        const btn = on ? '<span class="tag-planned">Wielded</span>' : own ? `<button data-equip="${w.id}">Equip</button>` : `<button data-buyw="${w.id}" ${S.gold >= price ? '' : 'disabled'}>${price} gold</button>`;
        const joined = S.guilds[w.guild] ? ' · you are a member' : '';
        return `<li class="row"><span class="dot" style="background:${w.color}"></span><span class="grow"><b>${esc(w.name)}</b><small>${cfg.house ? `<span style="color:${tc.color}">${esc(tc.label)}</span>` : esc(w.guildName)}${joined} · ${esc(weaponLine(w))}<br>${esc(w.blurb)}</small></span>${btn}</li>`;
      }).join('');
      const armor = G.D.gear.gear.filter(g => g.price && !g.crafted && !g.fashion).map(g => {
        const own = S.gearOwned.includes(g.id), on = S.gear[g.slot] === g.id;
        const btn = on ? '<span class="tag-planned">Worn</span>' : own ? `<button data-wear="${g.id}">Wear</button>` : `<button data-buyg="${g.id}" ${S.gold >= G.deal(g.price, 'weapons') ? '' : 'disabled'}>${G.deal(g.price, 'weapons')} gold</button>`;
        return `<li class="row"><span class="dot" style="background:${g.color}"></span><span class="grow"><b>${esc(g.name)}</b><small>${g.slot === 'mask' ? 'Mask · filters the spore air of the Gloomwild' : `Armor · blocks ${g.defense}% of damage`}</small></span>${btn}</li>`;
      }).join('');
      return `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p>${cfg.focus === 'armor' ? '' : `<h3 class="section">Weapons</h3><ul class="list">${rows}</ul>`}${cfg.focus === 'weapons' ? '' : `<h3 class="section">Armor</h3><ul class="list">${armor}</ul>`}<p class="note">Better weapons, armor and jewelry are found in chests and dropped by enemies. Spend buzzstones at Enhancements (${C.keyLabel(G.S.controls.keys.enhance)}). A guild's perk works only while you wield that guild's own weapon. Equip from here or from your Bag.</p>`;
    },
    bind: body => body.onclick = e => {
      const bw = e.target.closest('[data-buyw]'), eq = e.target.closest('[data-equip]'), bg = e.target.closest('[data-buyg]'), wr = e.target.closest('[data-wear]');
      if (bg) { const r = G.buyGear(bg.dataset.buyg); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }
      if (wr) { G.equipGear(wr.dataset.wear); refreshHud(); renderSheet(); }
      if (bw) { const r = G.buyWeapon(bw.dataset.buyw); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }
      if (eq) { G.equipWeapon(eq.dataset.equip); renderSheet(); }
    },
  }, ...(cfg.focus === 'armor' ? [] : [rackTab(id)]), ...G.stationsAt(id).map(st => craftTab(id, st))]);
}
// v0.36.15: the Marksman's Rack, daily stock of ranged pack weapons at every forge (data/weapons.json "rack")
function rackTab(shopId) {
  return {
    id: 'rack', label: G.D.weapons.rack.title,
    render: () => {
      const R = G.D.weapons.rack, S = G.S; if (!G.rackOpen()) return `<p class="note">${esc(R.closed)}</p>`;
      const rows = G.rackStock(shopId).map(it => {
        const w = G.weaponDef(it.id), own = S.weapons.includes(it.id), price = G.deal(it.price, 'weapons');
        const btn = own ? '<span class="tag-planned">Owned</span>' : `<button data-buyr="${it.id}" ${S.gold >= price ? '' : 'disabled'}>${price} gold</button>`;
        const RR = G.D.weapons.rarities;
        return `<li class="row">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><span class="tier-chip" style="background:${RR.colors[it.rarity]};color:#111">${esc(RR.labels[it.rarity])}</span><br><small>${esc(weaponStats(w))}<br>${esc(w.blurb || '')}</small></span>${btn}</li>`;
      }).join('');
      return `<ul class="list">${rows}</ul><p class="note">${esc(R.note)}</p>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-buyr]'); if (!b) return; const r = G.buyRack(shopId, b.dataset.buyr); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); },
  };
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
      if (r.room.kind === 'bath') { refreshMana(); toast('Soaked and steaming. Mana restored.', 'good'); } else if (r.room.manaFull) { refreshMana(); toast('A proper rest. Mana restored.', 'good'); }
    },
  };
}
// v0.13.1: ventures (data/ventures.json). One card per business; the same card shows in the shop that sells the deed and in Menu > World > Businesses.
function ventureCard(v) {
  const S = G.S, b = S.ventures[v.id], [out] = Object.keys(v.makes), needs = Object.entries(v.needs).map(([k, n]) => `${n} ${G.item(k).name}`).join(', '), makes = Object.entries(v.makes).map(([k, n]) => `${n} ${G.item(k).name}`).join(', ');
  if (!b) { const why = G.ventureWhy(v); return `<li class="row"><span class="grow"><b>${esc(v.name)}</b><small>${esc(v.blurb)}<br>${needs ? `Turns ${esc(needs)} into ${esc(makes)}` : `Grows ${esc(makes)}`} each day at dawn (up to ${v.manager.batchesPerDay} batches), even while you are away.${v.fieldHands ? `<br>${v.fieldHands} ${Object.keys(v.needs).length ? 'cellar' : 'field'} hands stay on when you buy (wages come out of the sales).` : ''}</small></span><button data-vbuy="${v.id}" ${why ? 'disabled' : ''}>${why ? esc(why.replace('Needs ', '').slice(0, 22)) : G.ventureCost(v) + ' gold'}</button></li>`; }
  const fast = b.upgrades.includes('oven'), have = Object.entries(v.needs).every(([k, n]) => (b.stock[k] || 0) >= n), full = b.out + v.makes[out] > v.capacity;
  const status = full ? 'Idle: storeroom full' : have ? `Ready for dawn${fast ? ' (double batches)' : ''}` : 'Idle: needs ' + Object.keys(v.needs).filter(k => (b.stock[k] || 0) < v.needs[k]).map(k => G.item(k).name).join(', ');
  const pct = have && !full ? 100 : 0, stock = Object.entries(v.needs).map(([k, n]) => `${G.item(k).name} ${b.stock[k] || 0}`).join(' · '), carry = Object.keys(v.needs).reduce((a, k) => a + (S.inv[k] || 0), 0);
  const ups = v.upgrades.map(u => b.upgrades.includes(u.id) ? `<li class="row"><span class="grow"><b>${esc(u.name)}</b><small>${esc(u.desc)}</small></span><span class="num">Owned</span></li>` : `<li class="row"><span class="grow"><b>${esc(u.name)}</b><small>${esc(u.desc)}</small></span><button data-vup="${v.id}|${u.id}" ${S.gold >= u.cost ? '' : 'disabled'}>${u.cost} gold</button></li>`).join('');
  const led = b.ledger ? ledgerText(b.ledger, G.item(out).name) : 'The first report arrives at dawn.';
  return `<h3 class="section">${esc(v.name)}</h3><ul class="list">
    <li class="row"><span class="grow"><b>${esc(status)}</b><div class="meter"><i style="width:${pct}%"></i></div><small>${stock ? 'Stock: ' + esc(stock) : 'Fields: ' + esc(Object.keys(v.makes).map(k => G.item(k).name).join(', '))}${v.fieldHands ? ' · ' + v.fieldHands + (Object.keys(v.needs).length ? ' cellar hands' : v.pollinates ? ' beekeepers' : /ranch|cattle/i.test(v.name) ? ' ranch hands' : ' field hands') : ''}</small></span></li>
    ${v.choices ? `<li class="row"><span class="grow"><b>Sells</b><small>Choose what the shop makes. Changing it clears the shelves.</small></span><select data-vchoice="${v.id}" aria-label="What the shop sells">${v.choices.map(c => `<option value="${c.id}" ${c.id === v.choice ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></li>` : ''}
    ${v.pollinates?.length ? `<li class="row"><span class="grow"><b>Pollination</b><small>Your bees add a fifth to the fruit of ${esc(v.pollinates.map(id => (G.ventureDef(id) || {}).name || id).join(', '))} while you own both.</small></span></li>` : ''}
    ${G.pollinatedBy(v.id) && G.item(out)?.fruit ? `<li class="row"><span class="grow"><b>Pollinated</b><small>${esc(G.pollinatedBy(v.id).name)} adds a fifth to this fruit.</small></span></li>` : ''}
    <li class="row"><span class="grow"><b>${esc(G.item(out).name)} ready</b><small>Holds ${v.capacity}</small></span><span class="num">${b.out}</span><button data-vtake="${v.id}" ${b.out ? '' : 'disabled'}>Take</button></li>
    ${G.wineriesNeeding(out).length && !Object.keys(v.needs).length ? `<li class="row"><span class="grow"><b>Send to the winery</b><small>Moves the whole storeroom to ${esc(G.wineriesNeeding(out)[0].name)}. A farm with a manager does this on its own at dawn.</small></span><button data-vsend="${v.id}" ${b.out ? '' : 'disabled'}>Send</button></li>` : ''}
    ${Object.keys(v.needs).length ? `<li class="row"><span class="grow"><b>Stock the shelves</b><small>Puts what you carry (${esc(needs)} per batch) into the business</small></span><button data-vstock="${v.id}" ${carry ? '' : 'disabled'}>Stock</button></li>
    <li class="row"><span class="grow"><b>Make by hand</b><small>One batch from your bag, +${v.handXp} ${esc(v.skill)} xp</small></span><button data-vhand="${v.id}">Make</button></li>` : ''}
    ${ups}
    ${G.crewOf(v.id).length ? `<li class="row"><span class="grow"><b>On the payroll</b><small>${esc(G.crewOf(v.id).map(c => c.name + (c.kind === 'steward' ? ' (steward)' : '')).join(', '))}</small></span></li>` : ''}<li class="row"><span class="grow"><b>Hire a manager</b><small>Restocks, sells at dawn and keeps ${v.manager.cutPct}%. Commerce level ${G.skillLevel('commerce')} adds ${3 * (G.skillLevel('commerce') - 1)}% to the sale price.</small></span>${b.manager ? '<span class="num">Hired</span>' : `<button data-vhire="${v.id}|manager" ${S.gold >= v.manager.cost ? '' : 'disabled'}>${v.manager.cost} gold</button>`}</li>
    <li class="row"><span class="grow"><b>Staff (${b.staff}/${v.staff.max})</b><small>Each hand raises the sale price ${v.staff.bonusPct}%. Needs a manager.</small></span>${b.staff >= v.staff.max ? '<span class="num">Full</span>' : `<button data-vhire="${v.id}|staff" ${b.manager && S.gold >= v.staff.cost ? '' : 'disabled'}>${v.staff.cost} gold</button>`}</li>
    <li class="row"><span class="grow"><b>Daily report</b><small>${esc(led)}</small></span></li></ul>`;
}
function ventureBind(body, shopId) {
  body.onchange = e => { const ch = e.target.closest('[data-vchoice]'); if (ch) { const r = G.setVentureChoice(ch.dataset.vchoice, ch.value); if (r.msg) toast(r.msg, r.ok ? 'good' : ''); renderSheet(); return; } const s = e.target.closest('[data-vassign]'); if (!s) return; const r = G.assignCrew(s.dataset.vassign, s.value); toast(r.msg, r.ok ? 'good' : ''); renderSheet(); };
  body.onclick = e => {
    const q = a => e.target.closest(`[data-${a}]`)?.dataset[a]; let r;
    if (q('vbuy')) { r = G.buyVenture(q('vbuy')); toast(r.msg, r.ok ? 'gold big' : ''); }
    else if (q('vsend')) { r = G.ventureSend(q('vsend')); toast(r.msg, r.ok ? 'good' : ''); }
    else if (q('vstock')) { const n = G.ventureStock(q('vstock')); toast(n ? `${n} items onto the shelves` : 'Nothing to stock.'); }
    else if (q('vtake')) { const n = G.ventureTake(q('vtake')); if (n) toast(`Took ${n}`, 'good'); }
    else if (q('vhand')) { r = G.ventureHand(q('vhand')); toast(r.msg, r.ok ? 'good' : ''); }
    else if (q('vup')) { const [id, up] = q('vup').split('|'); if (G.ventureUpgrade(id, up)) toast('Upgrade bought', 'gold'); }
    else if (q('vcrew')) { r = G.hireCrew(shopId, q('vcrew')); toast(r.msg, r.ok ? 'gold big' : ''); }
    else if (q('vfire')) { G.dismissCrew(q('vfire')); toast('They head on their way.'); }
    else if (q('vhire')) { const [id, w] = q('vhire').split('|'); if (G.ventureHire(id, w)) toast(w === 'manager' ? 'Manager hired' : 'Staff hired', 'good'); }
    else return;
    refreshHud(); renderSheet();
  };
}
// v0.13.2: servants and stewards. People you hire at inns; each one works at a business and is paid at dawn.
function crewRows() {
  const own = G.ownedVentures(), K = G.D.staff.kinds;
  return G.S.crew.map(c => `<li class="row"><span class="grow"><b>${esc(c.name)}</b><small>${esc(K[c.kind].label)} · ${K[c.kind].wage} gold a day</small><select data-vassign="${c.id}" aria-label="Where ${esc(c.name)} works"><option value="">Waiting at home</option>${own.map(v => `<option value="${v.id}" ${c.assigned === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></span><button data-vfire="${c.id}">Let go</button></li>`).join('');
}
function crewTab(shopId) {
  return { id: 'hire', label: 'Hire',
    render: () => {
      const K = G.D.staff.kinds, cs = G.crewCandidates(shopId), pay = G.crewWages();
      return `<p class="note">People looking for work. A servant counts as staff at a business. A steward runs one like a manager but keeps only ${G.D.staff.stewardCutPct}%. Everyone is paid at dawn and leaves if you cannot pay. You pay ${pay} gold a day now (${G.S.crew.length}/${G.D.staff.max} hired).</p>
        <ul class="list">${cs.length ? cs.map(c => `<li class="row"><span class="grow"><b>${esc(c.name)}</b><small>${esc(K[c.kind].label)} · ${K[c.kind].wage} gold a day<br>${esc(K[c.kind].blurb)}</small></span><button data-vcrew="${c.cid}" ${G.S.gold >= K[c.kind].hire && G.S.crew.length < G.D.staff.max ? '' : 'disabled'}>${K[c.kind].hire} gold</button></li>`).join('') : '<li class="row"><span class="grow"><small>Nobody new today. Check back tomorrow.</small></span></li>'}</ul>
        ${G.S.crew.length ? `<h3 class="section">Your crew</h3><ul class="list">${crewRows()}</ul>` : ''}`;
    },
    bind: body => { ventureBind(body, shopId); } };
}
function venturesTab(shopId) {
  return { id: 'ventures', label: 'Businesses',
    render: () => `<p class="note">Buy a deed and the business works for you, even while you sleep. Stock it, hire a manager, and it sells at dawn.</p><ul class="list">${G.venturesAt(shopId).map(v => G.ventureOwned(v.id) ? '' : ventureCard(v)).join('')}</ul>${G.venturesAt(shopId).filter(v => G.ventureOwned(v.id)).map(ventureCard).join('')}`,
    bind: ventureBind };
}
function renderVentures() {
  const own = G.ownedVentures();
  return own.length ? `<p class="note">Your businesses keep working while you travel. Managers sell and restock at dawn. Deeds are sold at the bakery, the Royal Market, Mara's Goods and the Saltby fish market.</p>${own.map(ventureCard).join('')}${G.S.crew.length ? `<h3 class="section">Your crew</h3><ul class="list">${crewRows()}</ul><p class="note">Wages are ${G.crewWages()} gold a day, paid at dawn. Hire people at inns.</p>` : '<p class="note">Inns have people looking for work: servants for your businesses and stewards to run them.</p>'}` : '<p class="note">You do not own a business yet. Deeds are sold at the bakery in Emberwell, Mara\'s Goods, the Saltby fish market and the Royal Market.</p>';
}
// v0.13: the hearth and anvil. Recipes live in data/recipes.json; this page lists what you can make here.
function craftTab(shopId, st) {
  return {
    id: 'craft-' + st.id, label: st.name,
    render: () => {
      const lvl = G.skillLevel(st.skill), rows = G.recipesFor(st.id).map(r => {
        const needs = Object.entries(r.needs).map(([k, n]) => `${n} ${G.item(k).name} (${G.S.inv[k] || 0})`).join(', ');
        const made = r.weapon ? G.weaponDef(r.weapon).name + ' (weapon)' : r.gear ? G.gearDef(r.gear).name + ' (armor)' : Object.entries(r.makes).map(([k, n]) => `${n > 1 ? n + ' ' : ''}${G.item(k).name}${G.item(k).use?.heal ? ' heals ' + G.item(k).use.heal : ''}${G.item(k).use?.meal ? ', ' + G.MEAL_LABEL[G.item(k).use.meal.kind] : ''}`).join(', ');
        const have = Object.entries(r.needs).every(([k, n]) => (G.S.inv[k] || 0) >= n), owned = (r.gear && G.S.gearOwned.includes(r.gear)) || (r.weapon && G.S.weapons.includes(r.weapon)), ok = have && lvl >= r.level && !owned;
        return `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>Makes ${esc(made)}<br>${esc(needs)} · ${esc(st.skill)} level ${r.level}</small></span><button data-craft="${r.id}" ${ok ? '' : 'disabled'}>${owned ? 'Owned' : lvl < r.level ? 'Lv ' + r.level : 'Make'}</button></li>`;
      }).join('');
      return `<p class="note">${G.mealLeft() ? 'Active: ' + esc(G.MEAL_LABEL[G.mealNow().kind]) + ' for ' + G.mealLeft() + ' more minutes. ' : ''}${esc(st.blurb)} ${esc(st.skill[0].toUpperCase() + st.skill.slice(1))} level ${lvl}. Crops, meat and fish from your gardens and hunts all cook here; iron comes from mined ore.</p><ul class="list">${rows}</ul>`;
    },
    bind: body => body.onclick = e => {
      const b = e.target.closest('[data-craft]'); if (!b) return;
      const r = G.craft(b.dataset.craft, shopId); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet();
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
  if (b.manager) h += `<li class="row"><span class="grow"><b>Daily profits</b><small>${l ? esc(ledgerText(l, 'ale')) : 'The first report arrives at dawn.'}</small></span></li>`;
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
export function upgradeHtml(plotId) {   // v0.26.5: Construction levels unlock upgrades
  const L = G.skillLevel('construction'), have = G.plotUpgrades(plotId);
  return `<h4>Upgrades</h4><p class="note">Construction level ${L}. Higher levels unlock more upgrades. They never stop you from building.</p><ul class="list">${(G.D.land.upgrades || []).filter(u => G.upgradeFits(plotId, u)).map(u => { const has = have.includes(u.id), why = has ? '' : G.upgradeWhy(plotId, u.id);
    const perk = [Object.entries(u.gives || {}).map(([k, n]) => `${n} ${G.item(k)?.name || k} a day`).join(', '), u.income ? `${u.income} gold a day` : '', u.guard ? 'keeps trouble away' : ''].filter(Boolean).join(' · ');
    return `<li class="row"><span class="grow"><b>${esc(u.name)}</b> <span class="tag-planned">Level ${u.level}</span><small>${esc(u.blurb)}<br>${esc(perk)} · ${u.price + G.offsiteFee(G.plotDef(plotId))} gold, ${Object.entries(u.needs || {}).map(([k, n]) => `${n} ${esc(G.item(k)?.name || k)}`).join(', ')}</small>${why ? `<small class="note"><br>${esc(why)}</small>` : ''}</span>${has ? '<span class="num">Added</span>' : `<button data-up="${plotId}|${u.id}" ${why ? 'disabled' : ''}>Add${feeTag(G.plotDef(plotId))}</button>`}</li>`; }).join('')}</ul>${offNote(G.plotDef(plotId))}`;
}
let bbPick = '', mineOpen = '';
// v0.27.2: away from a plot you can still change it; builders do it for a flat fee
const offNote = def => { const f = G.offsiteFee(def); return f ? `<p class="note offsite">📍 You are away from this home. Builders will do it for you: a flat ${f} gold on top.</p>` : ''; };
const feeTag = def => { const f = G.offsiteFee(def); return f ? ` (+${f})` : ''; };
function bbList(def) {   // v0.26.5: buy the plot and have it built in one step
  return `<li class="row bb"><span class="grow"><b>Buy ${esc(def.name)} and build it now</b><small>Hired builders finish every stage for a gold price (materials included). You still get the Construction xp.</small>
    <ul class="list">${G.blueprintsFor(def).map(b => { const why = G.buyAndBuildWhy(def.id, b.id), total = G.deal(def.price, 'property') + G.autoCost(def.id, b.id) + G.offsiteFee(def);
      return `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.blurb)} · ${b.stages.length} stages</small>${why ? `<small class="note">${esc(why)}</small>` : ''}</span><button data-bb="${def.id}|${b.id}" ${why ? 'disabled' : ''}>${total} gold</button></li>`; }).join('')}</ul></span></li>`;
}
function openConstruction(tab) {
  if (!G.D.land) return;
  const S = () => G.S, place = () => G.D.world.places.find(p => p.id === G.placeNow());
  openSheet('Construction', [
    { id: 'plots', label: 'Plots',
      render: () => {
        const here = G.plotsHere(), all = G.D.land.plots.filter(p => !here.includes(p));
        const row = def => { const own = S().land.plots[def.id], why = G.plotWhy(def);
          return `<li class="row"><span class="grow"><b>${esc(def.name)}</b><small>${esc(def.size)} plot${def.damaged ? ' · damaged, restore only' : ''} · sold by ${esc(def.seller)}<br>${esc(def.blurb)}${G.houseDef(def.id) ? `<br><i>${esc(G.houseNote(def.id))}</i>` : ''}${own ? '' : why && !/^Needs \d+ gold$/.test(why) ? `<br><i>${esc(why)}</i>` : ''}</small></span>
            ${own ? '<span class="num">Yours</span>' : def.grant ? '<span class="num">Prize</span>' : `<span class="btns" style="display:flex;gap:6px;flex-wrap:wrap"><button data-buy="${def.id}" ${why ? 'disabled' : ''}>Buy ${G.deal(def.price, 'property') + G.offsiteFee(def)}</button>${G.blueprintsFor(def).length ? `<button data-bbopen="${def.id}" ${why && !why.startsWith('Needs') ? 'disabled' : ''} aria-expanded="${bbPick === def.id}">Buy + build</button>` : ''}</span>`}</li>${!own && bbPick === def.id ? bbList(def) : ''}`; };
        const owned = Object.keys(S().land.plots).map(G.plotDef).filter(Boolean), townName = d => G.D.world.places.find(q => q.id === d.place)?.name || '';
        const mineRow = def => { const p = S().land.plots[def.id], bp = G.blueprint(p.bp), state = p.done ? `${esc(bp.name)}, finished` : bp ? `${esc(bp.name)}, stage ${p.stage + 1} of ${bp.stages.length}` : p.damaged ? 'damaged, choose a restore plan' : 'bought, choose a blueprint';
          return `<li class="row"><span class="grow"><b>${esc(def.name)}</b><small>${esc(townName(def))} · ${state}${G.houseDef(def.id) ? ' · ' + esc(G.houseNote(def.id)) : ''}</small></span><button data-mine="${def.id}" ${p.done ? '' : 'class="primary"'}>${p.done ? 'Upgrades' : 'Build'}</button></li>`; };
        return `<p>${place() ? `You are in ${esc(place().name)}.` : 'You are out in the wilds. Plots are sold in town.'} Walk to a plot's stakes to see it. Construction level ${G.skillLevel('construction')}.</p>
          ${owned.length ? `<h3 class="section">Your properties (${owned.length})</h3><ul class="list">${owned.map(mineRow).join('')}</ul>` : ''}
          ${here.length ? `<h3 class="section">Here</h3><ul class="list">${here.map(row).join('')}</ul>` : '<p class="note">No plots for sale in this spot.</p>'}
          <h3 class="section">Elsewhere</h3><ul class="list">${all.map(row).join('')}</ul>
          <p class="note">You can buy and build any plot right away. Gideon Tolland in Emberwell can give you his frontier deed: 10% off every build stage and more blueprints.</p>`;
      },
      bind: body => body.onclick = e => {
        const mn = e.target.closest('[data-mine]'); if (mn) { mineOpen = mn.dataset.mine; return openConstruction('build'); }
        const o = e.target.closest('[data-bbopen]'); if (o) { bbPick = bbPick === o.dataset.bbopen ? '' : o.dataset.bbopen; return renderSheet(); }
        const bb = e.target.closest('[data-bb]'); if (bb) { const [pl, bp] = bb.dataset.bb.split('|'); if (G.buyAndBuild(pl, bp)) { toast(`${G.blueprint(bp).name} built`, 'good big'); bbPick = ''; refreshHud(); } else toast(G.buyAndBuildWhy(pl, bp), ''); return renderSheet(); }
        const b = e.target.closest('[data-buy]'); if (!b) return;
        if (G.buyPlot(b.dataset.buy)) { toast(G.S.land.plots[b.dataset.buy]?.done ? 'Plot bought. It comes finished: see Your properties.' : 'Plot bought. Open the Build tab.', 'good big'); refreshHud(); } else toast(G.plotWhy(G.plotDef(b.dataset.buy)), ''); renderSheet(); } },
    { id: 'build', label: 'Build',
      render: () => {
        const mine = Object.keys(S().land.plots).map(G.plotDef).filter(Boolean);
        if (!mine.length) return '<p>You own no land yet. Buy a plot on the Plots tab first.</p>';
        return mine.map(def => { const p = S().land.plots[def.id], bp = G.blueprint(p.bp);
          let inner;
          if (p.done) inner = `${offNote(def)}<p><b>${esc(bp.name)}</b> is finished.${bp.income ? ` It earns ${bp.income} gold every morning.` : ' Walk to its door to rest.'}</p>${upgradeHtml(def.id)}`;
          else if (!bp) inner = `${offNote(def)}<p>Choose a blueprint:</p><ul class="list">${G.blueprintsFor(def).map(b => `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.blurb)} · ${b.stages.length} stages · about ${G.autoCost(def.id, b.id)} gold if you hire builders</small></span><button data-bp="${def.id}|${b.id}">Choose</button></li>`).join('') || '<li class="row">Nothing fits this plot yet.</li>'}</ul>`;
          else { const st = bp.stages[p.stage], why = G.buildWhy(def.id);
            inner = `<p><b>${esc(bp.name)}</b>: stage ${p.stage + 1} of ${bp.stages.length}, ${esc(st.name)}.</p><p class="note">Needs ${needsText(G.stageNeeds(bp, p.stage))}.${G.guildPerk('buildDiscount') ? ' Stonebound discount applied.' : ''}</p>
              <div class="btns"><button data-stage="${def.id}" ${why ? 'disabled' : ''}>Build ${esc(st.name)}${feeTag(def)}</button><button data-auto="${def.id}" ${G.autoWhy(def.id) ? 'disabled' : ''} title="${esc(G.autoWhy(def.id))}">Hire builders to finish (${G.autoCost(def.id) + G.offsiteFee(def)} gold)</button></div>${offNote(def)}${why ? `<p class="note">${esc(why)}</p>` : ''}`; }
          return p.done ? `<details class="plot-done" ${mineOpen === def.id ? 'open' : ''}><summary><b>${esc(def.name)}</b> <span class="note">finished, ${esc(bp.name)}</span></summary>${inner}</details>` : `<h3 class="section">${esc(def.name)}${def.damaged && !p.done ? ' (damaged)' : ''}</h3>${inner}`; }).join('');
      },
      bind: body => body.onclick = e => {
        const up = e.target.closest('[data-up]'); if (up) { const [pl, id] = up.dataset.up.split('|'); if (G.upgradeBuy(pl, id)) { toast(`${G.upgradeDef(id).name} added`, 'good big'); refreshHud(); } else toast(G.upgradeWhy(pl, id), ''); return renderSheet(); }
        const au = e.target.closest('[data-auto]'); if (au) { if (G.autoBuild(au.dataset.auto)) { toast('The builders finished the job', 'good big'); refreshHud(); } return renderSheet(); }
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
  if (bp.castle) return openCastle(def.name, [upgradesTab(plotId)]);
  if (bp.income) return dialog([[def.name, `A roofed stall with a rented hand. It earns ${bp.income} gold every morning, paid when the day turns.`]]);
  const ups = upgradesTab(plotId);
  if (def.furnish) return openSheet(def.name, [homeTab('Home', `${bp.name}. Rest here to heal and pass the time, share the table with the guild and furnish it.`), ups, furnishTab(plotId)]);   // v0.46.28: the Rune House takes furniture
  if (def.place === G.H2().place) return openSheet(def.name, [homeTab(), ups, furnishTab(plotId), neighborsTab()]);   // v0.26.3: Yuhold homes
  openSheet(def.name, [homeTab('Home', `${bp.name}. Rest here to heal and pass the time.`), ups]);   // v0.27.1: every home shows what you have added to it
}
// v0.27.1: what is added to this home, what it pays each morning, and what you can still add (the same upgrades as Construction > Build)
function upgradesTab(plotId) {
  return {
    id: 'upg', label: 'Upgrades',
    render: () => {
      const have = G.plotUpgrades(plotId).map(G.upgradeDef).filter(Boolean), perk = u => [Object.entries(u.gives || {}).map(([k, n]) => `${n} ${G.item(k)?.name || k} each morning`).join(', '), u.income ? `${u.income} gold each morning` : '', u.guard ? 'keeps trouble away' : ''].filter(Boolean).join(' · ');
      const gold = have.reduce((a, u) => a + (u.income || 0), 0);
      return `<h3 class="section">In place (${have.length})</h3>${have.length ? `<ul class="list">${have.map(u => `<li class="row"><span class="grow"><b>${esc(u.name)}</b><small>${esc(perk(u) || u.blurb)}</small></span><span class="num">Added</span></li>`).join('')}</ul>${gold ? `<p class="note">Together they bring in ${gold} gold every morning, plus what they produce.</p>` : ''}` : '<p class="note">Nothing added yet. Pick an upgrade below.</p>'}
        ${upgradeHtml(plotId)}`;
    },
    bind: body => body.onclick = e => { const up = e.target.closest('[data-up]'); if (!up) return; const [pl, id] = up.dataset.up.split('|'); if (G.upgradeBuy(pl, id)) { toast(`${G.upgradeDef(id).name} added`, 'good big'); refreshHud(); } else toast(G.upgradeWhy(pl, id), ''); renderSheet(); },
  };
}
function furnishTab(plotId) {
  return {
    id: 'furnish', label: 'Furnish',
    render: () => {
      const own = G.furnishedSets(plotId), H = G.H2();
      const rows = G.furnishSetsFor(plotId).map(s => { const has = own.includes(s.id), why = has ? '' : G.furnishWhy(plotId, s.id);
        return `<li class="row"><span class="grow"><b>${esc(s.name)}</b><small>${esc(s.blurb)}<br>Comfort +${s.comfort} · ${Object.entries(s.needs || {}).map(([k, n]) => `${n} ${esc(G.item(k)?.name || k)}`).join(', ')} · ${G.deal(s.price, 'property')} gold</small>${why && !has ? `<small class="note">${esc(why)}</small>` : ''}</span>${has ? '<span class="num">In the home</span>' : `<button class="primary" data-furn="${s.id}" ${why ? 'disabled' : ''}>Furnish</button>`}</li>`; }).join('');
      return `<p>Comfort in this home: <b>${G.plotComfort(plotId)}</b>. All Yuhold homes together: <b>${G.yhComfort()}</b>. Comfort is what makes a block party worth it.</p><ul class="list">${rows}</ul>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-furn]'); if (!b) return; if (G.furnishBuy(plotId, b.dataset.furn)) { toast(`Furnished: ${G.furnishSet(b.dataset.furn).name}`, 'good big'); refreshHud(); } renderSheet(); },
  };
}
function neighborsTab() {
  return {
    id: 'neighbors', label: 'Neighbors',
    render: () => {
      const H = G.H2(), P = H.party, Y = G.S.yuhold || {}, homes = G.yhHomes().length;
      const rows = H.neighbors.map(n => { const info = G.npcInfo(n.id), here = G.S.flags[n.flag];
        return `<li class="row"><span class="grow"><b>${esc(info?.name || n.id)}</b><small>${here ? esc(info?.role || 'Neighbor') + ' · lives nearby' : `Moves in when you have ${n.homes} finished home${n.homes > 1 ? 's' : ''} in Yuhold`}</small></span><span class="num">${here ? 'Moved in' : `${Math.min(homes, n.homes)} of ${n.homes}`}</span></li>`; }).join('');
      const why = G.partyWhy();
      return `<p>Finish homes in Yuhold and neighbors move in. Every third day they leave a small gift at your door.</p><ul class="list">${rows}</ul>
        <h3 class="section">${esc(P.name)}</h3><p>${P.cost.gold} gold and ${P.cost.bread} bread. The street gives back ${P.goldPerNeighbor} gold per neighbor and ${P.goldPerComfort} per point of comfort, and your standing with the folk grows. Parties so far: <b>${Y.parties || 0}</b>.</p>
        <button class="primary" id="hostParty" ${why ? 'disabled' : ''}>Host a block party</button>${why ? `<p class="note">${esc(why)}</p>` : ''}`;
    },
    bind: body => body.onclick = e => { if (!e.target.closest('#hostParty')) return; const r = G.hostParty(); if (r) { closeSheet(); dialog(r.lines.map(l => ['', l]), () => { toast(`Block party! The street gave ${r.back} gold`, 'gold big'); refreshHud(); }); } else renderSheet(); },
  };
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
        <li class="row"><span class="grow"><b>${member ? 'Member' : 'To join'}</b><small>${member ? `Since day ${member.joined}` : esc(reqs.join(' · ') || 'Open to all')}</small></span>${member ? '<span class="num">' + esc(G.guildRank(id).name) + '</span>' : `<button id="gJoin" ${why ? 'disabled' : ''}>Join</button>`}</li></ul>
        ${!member && why ? `<p class="note">${esc(why)}</p>` : ''}
        ${(bld?.lines || []).map(l => `<p class="note">${esc(l)}</p>`).join('')}`;
    },
    bind: body => body.onclick = e => { if (e.target.closest('#gJoin')) { if (G.joinGuild(id)) { toast(`Welcome to ${g.name}`, 'good big'); refreshHud(); } renderSheet(); } },
  }, {
    id: 'board', label: 'Board',   // v0.21.6: guild jobs and your rank
    render: () => {
      const member = G.S.guilds[id]; if (!member) return `<p>Members get the guild board. Join the guild to see its jobs.</p>`;
      const rk = G.guildRank(id), nx = G.guildNextRank(id), jobs = G.guildBoard(id);
      return `<p>${esc(g.name)} · <b>${esc(rk.name)}</b> · ${G.guildJobs(id)} job${G.guildJobs(id) === 1 ? '' : 's'} done${nx ? ` · ${nx.jobs - G.guildJobs(id)} more for ${esc(nx.name)}` : ' · top rank'}</p>
        <ul class="list">${jobs.map(j => { const why = G.guildJobWhy(id, j.id); return `<li class="row"><span class="grow"><b>${esc(j.title)}</b><small>Bring ${Object.entries(j.ask).map(([k, n]) => `${n} ${esc(G.item(k)?.name || k)}`).join(', ')} · pays ${G.guildPay(id, j)} gold${why ? ' · ' + esc(why) : ''}</small></span><button data-gjob="${j.id}" ${why ? 'disabled' : ''}>Hand in</button></li>`; }).join('')}</ul>
        <p class="note">Each job counts toward your rank, and a higher rank pays a little more.${g.base === 'Lyceria' ? ' Every third job also earns a point of standing with the Lyceria royals.' : ''}</p>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-gjob]'); if (!b) return; const r = G.doGuildJob(id, b.dataset.gjob); toast(r.msg, r.ok ? 'good big' : ''); refreshHud(); renderSheet(); },
  }, ...(g.stage ? [stageTab()] : []), ...(g.weaponId ? [{
    id: 'armory', label: 'Armory',
    render: () => {
      const w = G.weaponDef(g.weaponId), own = G.S.weapons.includes(g.weaponId), why = G.armoryWhy(id);
      return `<p>${esc(own ? 'The ' + w.name + ' hangs in your kit. Equip it with Q.' : G.S.guilds[id] ? g.armoryLine || 'The guild weapon is yours to take.' : 'Members get the guild weapon. Join the guild to claim it.')}</p>
        <ul class="list"><li class="row" style="--tier:${G.D.weapons.tiers.guild.color}">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><span class="tier-chip">Guild</span><small>${esc(w.type)} · ${w.damage} damage<br>${esc(G.buffName(G.asBuff(w.buff)))}: ${esc(G.buffText(G.asBuff(w.buff)))}</small></span>
        ${own ? '<span class="num">Owned</span>' : `<button class="primary" id="gTake" ${why ? 'disabled' : ''}>Take it</button>`}</li></ul>
        ${why && !own ? `<p class="note">${esc(why)}</p>` : ''}`;
    },
    bind: body => body.onclick = e => { if (e.target.closest('#gTake')) { const r = G.takeGuildWeapon(id); if (r.ok) { toast(`You take the ${r.w.name}`, 'gold big'); refreshHud(); refreshWeaponIcon(); } renderSheet(); } },
  }] : [])]);
}

const homeTab = (label = 'Hall', blurb = 'A small hall with a big future. Rest here to heal and pass the time. Your brewery keeps working while you sleep.') => ({
    id: 'h', label,
    render: () => {
      const h = G.S.time.min / 60, evening = h >= 18 || h < 5;
      return `<p>${esc(blurb)}</p>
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
});
export function openHome(name) { openSheet(name || 'Your Hall', [homeTab()]); }

// v0.17.1: dogs: the castle kennel (original breeds) and the Dog Shop (every breed) share this panel
function dogsTab(forSale, atShop = false) {
  const C = () => G.CS(), S = () => G.S;
  return {
    id: 'dg', label: 'Dogs',
    render: () => {
      const own = S().castle.dogs.map(id => G.breedDef(id)).filter(Boolean), homes = G.homesOwned();
      const dot = b => `<span style="display:inline-block;width:.8em;height:.8em;border-radius:50%;background:${esc(b.color)};margin-right:.4em"></span>`;
      const where = b => { const h = G.dogHome(b.id), cur = S().castle.dog === b.id ? 'me' : h || 'rest'; return `<select data-dw="${b.id}" aria-label="Where ${esc(b.name)} stays"><option value="me" ${cur === 'me' ? 'selected' : ''}>With you</option><option value="rest" ${cur === 'rest' ? 'selected' : ''}>Resting at the kennel</option>${homes.map(p => `<option value="${p.id}" ${cur === p.id ? 'selected' : ''}>At ${esc(p.name)}</option>`).join('')}</select>`; };
      const bonus = b => b.breedBonus ? `<small><b>${esc(b.breedBonus.label)}</b></small>` : '';
      const mine = own.map(b => `<li class="row">${companionArt(b.id)}<span class="grow"><b>${dot(b)}${esc(b.name)}</b><small>${esc(b.blurb)}</small>${bonus(b)}${where(b)}</span></li>`).join('') || '<li class="empty">No dogs yet.</li>';
      const sale = (C().dogs?.breeds || []).filter(b => !own.includes(b) && forSale(b)).map(b => `<li class="row">${companionArt(b.id)}<span class="grow"><b>${dot(b)}${esc(b.name)}</b><small>${esc(b.blurb)}</small>${bonus(b)}</span><button data-a="buy" data-id="${b.id}" ${S().gold >= b.price && G.petsOwned("dog") < G.PET_CAP ? '' : 'disabled'}>${b.price} gold</button></li>`).join('');
      return `<p>${atShop ? esc(C().dogs.shop.keeper) + ': “' + esc(C().dogs.shop.greeting) + '”' : 'A companion dog follows you, goes for enemies, hunts wild game and fetches drops from the ground while you fight.'} One dog comes along at a time. ${esc(C().dogs.shop.home.replace('{gold}', C().dogs.homeGold))}</p>
        <h3 class="section">Your dogs (${own.length}/${G.PET_CAP})</h3><ul class="list">${mine}</ul>${sale ? `<h3 class="section">For sale</h3><ul class="list">${sale}</ul>` : ''}<p class="note" id="dgNote"></p>`;
    },
    bind: body => {
      body.onchange = e => { const sel = e.target.closest('[data-dw]'); if (!sel) return; const id = sel.dataset.dw; if (sel.value === 'me') G.dogSet(id); else G.dogSend(id, sel.value === 'rest' ? null : sel.value); renderSheet(); refreshHud(); };
      body.onclick = e => {
        const b = e.target.closest('button'); if (!b || b.dataset.a !== 'buy') return;
        const r = G.dogBuy(b.dataset.id, atShop); renderSheet(); const n = $('dgNote'); if (n) n.textContent = r.msg; refreshHud();
      };
    },
  };
}
// v0.39.3 the Transporter: one list, a kingdom at a time. Visited towns travel; towns you have not visited are greyed; kingdoms you have not reached are locked.
export function openTransporter(active) {
  if (!G.transporterOwned()) return toast('You do not have the USB-C Traveler Thumb Drive yet. It arrives in your bag when you reach Kingdom 4.');
  const go = (body, fn) => body.onclick = e => {
    const g = e.target.closest('[data-tg]'); if (g) { const i = G.transporterList().flatMap(r => r.inns).find(x => x.shop === g.dataset.tg); if (i?.door) { const nav = compassNav(), pt = { x: i.door[0], y: i.door[1] + 1, label: i.name }; nav.waypoint = pt; nav.guide = { kind: 'waypoint', point: pt }; nav.show = true; refreshCompassGuide(); closeSheet(); toast(`The compass will guide you to ${i.name}.`, 'good'); } return; }
    const b = e.target.closest('[data-tp]'); if (!b || b.disabled) return; closeSheet(); UI.onTransport && UI.onTransport(b.dataset.tp);
  };
  const row = (id, name, sub, label = 'Travel', attr = 'data-tp') => `<li class="row"><span class="grow"><b>${esc(name)}</b><small>${esc(sub)}</small></span><button ${label === 'Guide me' ? 'class="ghost" ' : ''}${attr}="${esc(id)}">${label}</button></li>`;
  openSheet('Transporter', [{
    id: 'tp', label: 'Inns',
    render: () => `<p class="note">Pick an inn you have visited and the Transporter takes you there (about 30 minutes pass). It works from a boat too (the boat goes back in your bag), but not underwater or in a fight. Your own properties and other beds you have slept in are on the next tab.</p>${G.transporterList().map(r => r.reached
      ? `<h3 class="section">${esc(r.name)}</h3><ul class="list">${r.inns.map((i, n) => (i.group && i.group !== r.inns[n - 1]?.group ? `<li class="tp-group">${esc(i.group)}</li>` : '') + row(i.visited ? i.shop : i.shop, i.name + (i.dock ? ' (harbor)' : ''), i.visited ? i.town : `${i.town} · not visited yet. About ${i.dist} steps to the ${i.dir}.`, i.visited ? 'Travel' : 'Guide me', i.visited ? 'data-tp' : 'data-tg')).join('')}</ul>`
      : `<h3 class="section">${esc(r.name.split(':')[0])}</h3><ul class="list"><li class="row"><span class="grow"><b>Not reached yet</b><small>${esc(r.clue || 'The Transporter only works in kingdoms you have reached.')}</small></span><button disabled>Locked</button></li></ul>`).join('')}`,
    bind: body => go(body),
  }, {
    id: 'tpp', label: 'Your places',
    render: () => { const ps = G.transporterProps(), sl = G.transporterSleeps();
      return `<p class="note">Any property you own, and any bed you have slept in, is a stop. You step out at the front door.</p><h3 class="section">Your properties (${ps.length})</h3><ul class="list">${ps.map(p => row(p.id, p.name, 'You own it')).join('') || '<li class="empty">None yet.</li>'}</ul><h3 class="section">Beds you have slept in (${sl.length})</h3><ul class="list">${sl.map(p => row(p.shop, p.name, p.town || 'Slept here before')).join('') || '<li class="empty">Sleep in a bed (a room, a cabin, a farmhouse) and it will show up here.</li>'}</ul>`; },
    bind: body => go(body),
  }, ...(G.hasMarketWatch() ? [{
    id: 'tpm', label: 'Markets',
    render: () => { const ms = G.transporterMarkets(), by = {}; for (const m of ms) (by[m.region] ||= []).push(m); const names = Object.fromEntries(G.transporterList().map(r => [r.id, r.name]));
      return `<p class="note">The Digital Bio-Based Watch adds every market, stall and trading hall in the towns you have visited.</p>${Object.entries(by).map(([r, list]) => `<h3 class="section">${esc(names[r] || r)}</h3><ul class="list">${list.map(m => row(m.shop, m.name, m.town)).join('')}</ul>`).join('') || '<li class="empty">Visit a town with a market and it will show up here.</li>'}`; },
    bind: body => go(body),
  }] : []), ...(G.hasFavWatch() ? [{
    id: 'fav', label: 'Favorite',
    render: () => { const f = G.favoriteSpot();
      return `<p class="note">The 8 Digit Calculator Resin Watch remembers one favorite spot. Stand on open ground, press Favorite this spot, and you can come back to it from here any time. A new favorite replaces the old one.</p><ul class="list">${f ? `<li class="row"><span class="grow"><b>${esc(f.label)}</b><small>Your favorite spot</small></span><button data-tfav="go">Travel</button></li>` : '<li class="empty">No favorite spot yet.</li>'}<li class="row"><span class="grow"><b>Favorite this spot</b><small>The ground you are standing on right now</small></span><button class="ghost" data-tfav="set">Favorite</button></li></ul>`; },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-tfav]'); if (!b) return; closeSheet(); if (b.dataset.tfav === 'go') UI.onTransportFav && UI.onTransportFav(); else UI.onSetFavorite && UI.onSetFavorite(); },
  }] : [])], active);
}
export function openDogShop(kind) {
  const b = G.D.world.buildings.find(x => x.id === kind);
  openSheet(b.name, [dogsTab(() => true, true)]);
}
// v0.18.5: Applewick Stables: ten horse coats, up to 6 horses, each with a name
export function openHorseShop(id) {
  const b = G.D.world.buildings.find(x => x.id === id), cfg = G.D.biz.shops[id];
  openSheet(b.name, [{
    id: 'hs', label: 'Horses',
    render: () => {
      const S = G.S, own = G.stableHorses(), nameOf = c => (G.horseCoats().find(x => x.id === c) || {}).name || c;
      const dot = c => `<span style="display:inline-block;width:.8em;height:.8em;border-radius:50%;background:${esc((G.horseCoats().find(x => x.id === c) || {}).primary || '#8a5a3a')};margin-right:.4em"></span>`;
      return `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p><p>Horses kept: ${own.length}/${G.HORSE_CAP()}. The one you ride shows in People > Companions; the rest are boarded here and you can ride any of them from the horse button.</p>
        <h3 class="section">Your horses</h3><ul class="list">${own.map((h, i) => `<li class="row"><span class="grow"><b>${dot(G.horseCoat(h))}${esc(h.name)}</b><small>${esc(nameOf(G.horseCoat(h)))}${i === 0 ? ' · the one you ride' : ''}</small><form data-hn="${i}"><input class="r-input" maxlength="16" value="${esc(h.name)}" aria-label="Name"> <button class="ghost" type="submit">Rename</button></form></span>${i === 0 ? '' : `<button data-ride="${i - 1}">Ride this one</button>`}</li>`).join('') || '<li class="empty">No horses yet.</li>'}</ul>
        <h3 class="section">For sale</h3><ul class="list">${G.horseCoatsFor(id).map(c => `<li class="row">${companionArt(G.horseSpriteId({coat:c.id}))}<span class="grow"><b>${dot(c.id)}${esc(c.name)}</b>${c.origin ? `<small>${esc(c.origin)}${c.desert ? ' · uses less water in the Reach' : ''}. ${esc(c.blurb || '')}</small>` : ''}</span><button data-hbuy="${c.id}" ${S.gold >= c.price && own.length < G.HORSE_CAP() ? '' : 'disabled'}>${c.price} gold</button></li>`).join('')}</ul><p class="note" id="hsNote"></p>`;
    },
    bind: body => {
      body.onclick = e => { const bt = e.target.closest('[data-hbuy]'), rd = e.target.closest('[data-ride]'); if (bt) { const r = G.horseBuy(bt.dataset.hbuy); renderSheet(); const n = $('hsNote'); if (n) n.textContent = r.msg; refreshHud(); } else if (rd) { G.stableSwap(+rd.dataset.ride); renderSheet(); refreshHud(); } };
      body.onsubmit = e => { e.preventDefault(); const f = e.target.closest('[data-hn]'); if (f && G.renameHorseAt(+f.dataset.hn, f.querySelector('input').value)) toast('Renamed.', 'good'); renderSheet(); };
    },
  }]);
}
// v0.18.4: the Cat Shop and the Bird Shop (cats and eagles share the 4-pet limit with dogs)
export function openPetShop(id, kind) {
  const b = G.D.world.buildings.find(x => x.id === id), cfg = G.D.biz.shops[id], noun = kind === 'eagle' ? 'eagle' : kind === 'fish' ? 'fish' : 'cat';
  openSheet(b.name, [{
    id: 'ps', label: kind === 'eagle' ? 'Eagles' : kind === 'fish' ? 'Fish' : 'Cats',
    render: () => {
      const S = G.S, own = G.petList(kind), sale = G.petDefs(kind).filter(d => !d.wild && !own.includes(d.id)), plural=kind==='fish'?'Fish':noun[0].toUpperCase()+noun.slice(1)+'s';
      const ability=d=>kind==='fish'?'<small><b>Damage: '+G.fishBehavior(d.id).hit+'/4 · '+(d.temper==='calm'?'Defensive':'Bold')+'</b></small>'+(d.finds?'<small>Finds '+esc(G.item(d.finds)?.name||d.finds)+'</small>':'')+(d.specialty?'<small>'+esc(d.specialty.label)+'</small>':''):'';
      return `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p><p>${plural} kept: ${G.petsOwned(kind)}/${G.PET_CAP} (each kind has its own limit). One ${noun} travels with you at a time.</p>
        <h3 class="section">Your ${plural.toLowerCase()}</h3><ul class="list">${own.map(i => { const d = G.petDef(i); return `<li class="row">${companionArt(i)}<span class="grow"><b>${esc(G.petName(i))}</b><small>${esc(d.name)} · ${G.petState(i)}</small>${ability(d)}</span></li>`; }).join('') || '<li class="empty">None yet.</li>'}</ul>
        <h3 class="section">For sale</h3><ul class="list">${sale.map(d => `<li class="row">${companionArt(d.id)}<span class="grow"><b>${esc(d.name)}</b><small>${esc(d.blurb)}</small>${ability(d)}</span><button data-buy="${d.id}" ${S.gold >= d.price && own.length < G.PET_CAP ? '' : 'disabled'}>${d.price} gold</button></li>`).join('') || '<li class="empty">You have them all.</li>'}</ul><p class="note" id="psNote"></p>`;
    },
    bind: body => { body.onclick = e => { const bt = e.target.closest('[data-buy]'); if (!bt) return; const r = G.petBuy(kind, bt.dataset.buy); renderSheet(); const n = $('psNote'); if (n) n.textContent = r.msg; refreshHud(); }; },
  }]);
}
// v0.16.6: the Silver Shop wardrobe: choose a piece and its design, wear it, and it shows on your hero
function wardrobeTab() {
  return {
    id: 'wd', label: 'Wardrobe',
    render: () => {
      const S = G.S, open = G.wardrobeOpen();
      return `<p>${open ? 'Pick a design, buy it, and wear it. What you wear shows on your hero, and each fashion piece worn adds 1 percent to what shops pay you (up to 6 percent). You are wearing ' + G.fashionWorn() + '.' : 'The wardrobe opens once you lease the Silver Shop (Businesses tab).'}</p><ul class="list">${G.fashionGear().map(g => {
        const own = S.gearOwned.includes(g.id), on = Object.values(S.gear).includes(g.id), cur = (S.fashion || {})[g.id] || g.designs[0].id;
        const sel = `<select data-fd="${g.id}" aria-label="Design for ${esc(g.name)}">${g.designs.map(d => `<option value="${d.id}" ${d.id === cur ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>`;
        const btn = on ? '<span class="tag-planned">Worn</span>' : own ? `<button data-fwear="${g.id}">Wear</button>` : `<button data-fbuy="${g.id}" ${open && S.gold >= g.price ? '' : 'disabled'}>${g.price} gold</button>`;
        return `<li class="row"><span class="dot" style="background:${G.fashionColor(g.id)}"></span><span class="grow"><b>${esc(g.name)}</b><small>${esc(G.gearSlots().find(x => x.id === g.slot)?.label || g.slot)}${g.defense ? ` · blocks ${g.defense}%` : ''}</small>${sel}</span>${btn}</li>`;
      }).join('')}</ul>`;
    },
    bind: body => {
      body.onchange = e => { const sel = e.target.closest('[data-fd]'); if (sel) { if (G.S.gearOwned.includes(sel.dataset.fd)) G.setDesign(sel.dataset.fd, sel.value); else { (G.S.fashion ||= {})[sel.dataset.fd] = sel.value; } refreshHud(); renderSheet(); } };
      body.onclick = e => {
        const b = e.target.closest('[data-fbuy]'), w = e.target.closest('[data-fwear]');
        if (b) { const sel = body.querySelector(`[data-fd="${b.dataset.fbuy}"]`); const r = G.buyFashion(b.dataset.fbuy, sel?.value); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); }
        if (w) { G.equipGear(w.dataset.fwear); refreshHud(); renderSheet(); }
      };
    },
  };
}
// v0.16.5: a castle: the hall, the Horse Stable and the dog kennel
export function openCastle(name, extra = []) {
  const C = G.CS(), c = () => G.S.castle;
  const stable = {
    id: 'st', label: 'Stable',
    render: () => {
      const hs = G.stableHorses(), act = G.S.mounts.horse, max = C.stable?.max || 6;
      return `<p>The Horse Stable keeps up to ${max} horses (${hs.length} now). The one you ride is marked; swap any other in.</p><ul class="list">${hs.map((h, i) => `<li class="row"><span class="grow"><b>${esc(h.name)}${h === act ? ' · riding' : ''}</b><small>Bond ${h.bond}</small></span>${h === act ? '' : `<button data-a="swap" data-i="${i - 1}">Ride</button>`}</li>`).join('') || '<li class="empty">No horses yet.</li>'}</ul>
        ${hs.length < max ? `<p><button data-a="adopt">Adopt a horse (${G.horseCfg().adoptCost || 150} gold)</button></p>` : ''}<p class="note" id="stNote"></p>`;
    },
    bind: body => body.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'swap') { G.stableSwap(+b.dataset.i); renderSheet(); }
      if (b.dataset.a === 'adopt') { const r = G.stableAdopt(); renderSheet(); const n = $('stNote'); if (n) n.textContent = r.msg; refreshHud(); }
    },
  };
  const dogs = dogsTab(b => b.castle);
  const show = () => openSheet(name || 'Your Castle', [homeTab('Castle', 'Your castle. Rest here to heal, and shelter people you have rescued.'), ...extra, stable, dogs]);
  if (c().dogPending) {
    const bs = C.dogs.breeds; return choose(name || 'Your Castle', C.dogs.prompt, bs.map(b => ({ id: b.id, label: `${b.name}: ${b.blurb.split('.')[0]}` })), id => { G.dogChoose(id); toast(`${G.breedDef(id).name} is yours`, 'gold big'); show(); });
  }
  show();
}

// ---------- weapons, wheel, enhancements, buffs, settings (Mobs 1 & Weapons 3) ----------
const tierOf = w => G.D.weapons.tiers[w.tier];
const wIcon = w => `<img class="wicon" alt="" src="${weaponIconURL(w)}">`;
function weaponStats(w) {
  const dmg = w.damage + (G.enchantLevel(w.id) * (G.D.enchant?.per?.weapon?.damage || 1));
  const bits = [`${dmg} damage`, `${(w.cooldown / 1000).toFixed(2).replace(/0$/, '')}s swing`];
  if (w.ranged) bits.push('ranged'); else if (w.reach >= 62) bits.push('long reach');
  if (G.enchantLevel(w.id)) bits.push('+' + G.enchantLevel(w.id));
  return bits.join(' · ') + G.fxLines(w).map(l => ' · ' + l).join('');
}
export function refreshWeaponIcon() {
  const b = $('btnWeapon'), img = $('weaponIcon'); if (!b || !G.S) return;
  const w = G.equippedWeapon(), src = weaponIconURL(w.id === 'fists' ? { ...w, type: 'fists', color: '#d9b38c' } : w);
  if (img.getAttribute('src') !== src) img.src = src;
  b.style.setProperty('--tier', (G.D.weapons.tiers[w.tier || 'ok']?.color) || '#9fa8a4');
  b.title = w.name; b.setAttribute('aria-label', `Weapon wheel. Wielding ${w.name}`);
}
function wheelPanel() {   // v0.40.9.4: your wheel, slot by slot, with what changed
  const S = G.S, slots = G.wheelSlots(), n = S.wheelNote, recent = n && Date.now() - n.at < 120000, chosen = G.wheelChosen().length;
  const chip = (x, i) => { const d = G.weaponDef(x.id), t = tierOf(d), just = recent && n.slot === i + 1 && n.in === x.id;
    return `<li class="wslot ${x.kind}${just ? ' just' : ''}" style="--tier:${t.color}"><span class="wn">${i + 1}</span>${wIcon(d)}<span class="wname"><b>${esc(d.name)}</b><small>${x.kind === 'chosen' ? esc(t.label) : x.kind === 'auto' ? 'Automatic: tap Wheel on a weapon to choose' : 'Wielded, not on your wheel (borrowing the last slot)'}</small></span>${x.kind === 'chosen' ? `<span class="wctl"><button data-wmove="${x.id}:-1" aria-label="Move ${esc(d.name)} earlier" ${i === 0 ? 'disabled' : ''}>◀</button><button data-wmove="${x.id}:1" aria-label="Move ${esc(d.name)} later" ${i === chosen - 1 ? 'disabled' : ''}>▶</button><button data-wrem="${x.id}" aria-label="Remove ${esc(d.name)} from the wheel">✕</button></span>` : ''}</li>`; };
  let note = '';
  if (recent) { const nm = id => id ? esc(G.weaponDef(id)?.name || id) : ''; note = n.best ? '<p class="wnote">Your eight strongest weapons are on the wheel now.</p>' : n.in && n.out ? `<p class="wnote">Swapped: <b>${nm(n.in)}</b> is in slot ${n.slot}, <b>${nm(n.out)}</b> is off the wheel.</p>` : n.in ? `<p class="wnote"><b>${nm(n.in)}</b> is on your wheel, slot ${n.slot}.</p>` : n.out ? `<p class="wnote"><b>${nm(n.out)}</b> was taken off your wheel.</p>` : ''; }
  return `<h3 class="section">Your weapon wheel (${chosen} of ${G.WHEEL_MAX} chosen)</h3><p class="note">Open it with Q. Choose up to eight weapons: tap <b>☆ Wheel</b> on any weapon below. If the wheel is full, you pick which weapon it replaces.</p>${note}<ol class="wslots">${slots.map(chip).join('') || '<li class="empty">No weapons yet.</li>'}</ol><div class="btns"><button class="ghost" data-wbest>Pick my 8 best</button></div>`;
}
function renderWeapons() {
  const S = G.S, tiers = G.D.weapons.tiers, order = tiers.order, cur = G.equippedWeapon();
  const k = id => C.keyLabel(S.controls.keys[id]);
  const head = `<div class="btns"><button data-open="enhance">Enhancements (${k('enhance')})</button><button data-open="buffs" class="ghost">Buffs (${k('buffs')})</button><button data-open="wheel" class="ghost">Weapon wheel (${k('wheel')})</button></div>`;
  const owned = order.map(t => {
    const list = S.weapons.map(G.weaponDef).filter(w => w && w.tier === t); if (!list.length) return '';
    return `<h3 class="section">${esc(tiers[t].label)} weapons</h3><ul class="list">` + list.map(w => `<li class="row" style="--tier:${tiers[t].color}">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><span class="tier-chip">${esc(tiers[t].label)}</span>${w.rarity ? `<span class="tier-chip" style="background:${G.D.weapons.rarities.colors[w.rarity]};color:#111">${esc(G.D.weapons.rarities.labels[w.rarity])}</span>` : ''}${G.isNewWeapon(w.id) ? '<span class="tier-chip" style="background:#e8c15a">New</span>' : ''}<br><small>${esc(weaponStats(w))}${[].concat(w.buff || []).map(bb => { const q = typeof bb === 'string' ? { kind: bb } : bb; return '<br>' + esc(G.buffName(q) + ': ' + G.buffText(q, G.enchantLevel(w.id))); }).join('')}</small></span><button class="fav wbtn ${G.wheelSlot(w.id) >= 0 ? 'on' : ''}" data-fav="${w.id}" aria-label="${G.wheelSlot(w.id) >= 0 ? 'Remove ' + esc(w.name) + ' from your wheel' : 'Add ' + esc(w.name) + ' to your wheel'}">${G.wheelSlot(w.id) >= 0 ? '★ Slot ' + (G.wheelSlot(w.id) + 1) : '☆ Wheel'}</button>${cur.id === w.id ? '<span class="tag-planned">Wielded</span>' : `<button data-equip="${w.id}">Equip</button>`}</li>`).join('') + '</ul>';
  }).join('');
  const fists = `<ul class="list"><li class="row"><span class="grow"><b>Fists</b><small>${esc(weaponStats(G.FISTS()))}</small></span>${cur.id === 'fists' ? '<span class="tag-planned">Wielded</span>' : '<button data-equip="none">Bare hands</button>'}</li></ul>`;
  const missing = order.map(t => {
    const list = G.weaponsOfTier(t, true).filter(w => !S.weapons.includes(w.id)); if (!list.length) return '';
    const src = w => w.source.kind === 'forge' ? `Sold at forges in Saltby and Cairn for ${w.price} gold` : w.source.kind === 'chest' ? 'Found in scattered chests (about 1 in 20)' : w.source.kind === 'shop' ? `Sold at Tidelove Blades in the Aldermark Gateway for ${w.shop?.price} gold` : w.source.kind === 'quest' ? esc(w.source.hint || 'A romance quest reward') : w.source.kind === 'join' ? `Join ${esc(G.D.guilds.guilds.find(g => g.id === w.source.ref)?.name || 'its guild')}` : 'Dropped by slimes and trolls (rare)';
    return `<details class="find"><summary>${esc(tiers[t].label)} (${list.length} to find)</summary><ul class="list">${list.map(w => `<li class="row">${wIcon(w)}<span class="grow"><b>${esc(w.name)}</b><small>${src(w)}</small></span></li>`).join('')}</ul></details>`;
  }).join('');
  return head + wheelPanel() + owned + fists + `<p class="note">What you wear is on the Backpack's Gear tab.</p><h3 class="section">Find more weapons</h3>${missing}`;
}
function bindWeapons(body) {
  body.onclick = e => {
    const el = e.target.closest('[data-equip],[data-fav],[data-wear],[data-unwear],[data-open],[data-wmove],[data-wrem],[data-wbest]'); if (!el) return;
    if (el.dataset.equip !== undefined) { const prev = G.S.equipped, to = el.dataset.equip === 'none' ? null : el.dataset.equip; if (G.equipWeapon(to) && prev !== to) toast(to ? `Switched to the ${G.weaponDef(to).name}. Put away: ${G.weaponDef(prev)?.name || 'fists'}` : `Switched to bare hands. Put away: ${G.weaponDef(prev)?.name || 'fists'}`, 'good'); }
    else if (el.dataset.wmove) { const [id, d] = el.dataset.wmove.split(':'); G.wheelMove(id, +d); }
    else if (el.dataset.wrem) { const d = G.weaponDef(el.dataset.wrem); if (G.wheelRemove(el.dataset.wrem)) toast(`${d.name} is off your wheel`, ''); }
    else if (el.dataset.wbest !== undefined) { G.wheelBest(); toast('Your eight strongest weapons are on the wheel', 'good'); }
    else if (el.dataset.fav) {
      const id = el.dataset.fav, d = G.weaponDef(id);
      if (G.wheelSlot(id) >= 0) { G.wheelRemove(id); toast(`${d.name} is off your wheel`, ''); }
      else { const r = G.wheelAdd(id); if (r.ok) toast(`${d.name} added to your wheel, slot ${r.slot}`, 'good');
        else if (r.full) return choose('Your wheel is full', `Which weapon should the ${d.name} replace?`, [...G.wheelChosen().map((x, i) => ({ id: x, label: `Slot ${i + 1}: ${G.weaponDef(x).name}` })), { id: '', label: 'Keep my wheel as it is' }], pick => { if (!pick) return; const r2 = G.wheelAdd(id, pick); if (r2.ok) toast(`${d.name} replaces ${G.weaponDef(pick).name} in slot ${r2.slot}`, 'good big'); refreshHud(); renderSheet(); }); }
    }
    else if (el.dataset.wear) G.equipGear(el.dataset.wear);
    else if (el.dataset.unwear) G.unequipGear(el.dataset.unwear);
    else if (el.dataset.open) { closeSheet(); return ({ enhance: openEnhance, buffs: openBuffs, wheel: openWheel })[el.dataset.open](); }
    refreshHud(); renderSheet();
  };
}

export const openEnhance = () => openMenu('enh');
export const openBuffs = () => openMenu('buffs');
const enhTab = () => ({
    id: 'enh', label: 'Enhancements', tab: 'Enchant',
    render: () => {
      const S = G.S, stones = S.inv[G.D.enchant.item] || 0, tiers = G.D.weapons.tiers;
      const rows = G.enchantable().map(({ id, kind, def }) => { const lv = G.enchantLevel(id), cap = G.enchantCap(def), why = G.enchantWhy(id), cost = G.enchantCost(id);
        const gain = kind === 'weapon' ? `+${G.D.enchant.per.weapon.damage} damage` : kind === 'armor' ? `+${G.D.enchant.per.armor.defense}% blocked` : `+${G.D.enchant.per.jewelry.stat} to its bonus`;
        return `<li class="row" style="--tier:${tiers[def.tier || 'ok'].color}">${kind === 'weapon' ? wIcon(def) : `<span class="dot" style="background:${def.color}"></span>`}<span class="grow"><b>${esc(def.name)}</b><span class="tier-chip">${esc(tiers[def.tier || 'ok'].label)}</span><br><small>Level ${lv} of ${cap}${lv < cap ? ` · next: ${gain}, ${cost} buzzstone${cost > 1 ? 's' : ''}` : ''}</small></span><button data-ench="${id}" ${why ? 'disabled' : ''}>${lv >= cap ? 'Max' : 'Enchant'}</button></li>`; }).join('');
      return `<p>Buzzstones: <b>${stones}</b>. They drop from enemies, turn up in chests, and are mined (rarely) in the Gloomwilds.</p>${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">You own nothing to enchant yet. Buy a weapon at a forge.</p>'}<p class="note">Enchantments make weapons hit harder, armor block more and jewelry stronger, and they strengthen the buffs on the item too.</p>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-ench]'); if (!b) return; const r = G.enchant(b.dataset.ench); toast(r.msg, r.ok ? 'good' : ''); refreshHud(); renderSheet(); },
});
const buffsTab = () => ({
    id: 'buffs', label: 'Buffs',
    render: () => {
      const list = G.activeBuffs();
      const rows = list.map(b => `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.text)}<br>From your ${esc(b.from)}${b.level ? ` (+${b.level})` : ''}</small></span></li>`).join('');
      const armor = G.armorDefense();
      return `${rows ? `<ul class="list">${rows}</ul>` : '<p class="empty">No buffs right now. Guild, epic and super weapons carry one, and so does most armor and jewelry.</p>'}<ul class="list"><li class="row"><span class="grow"><b>Armor</b><small>Blocks ${armor}% of damage</small></span></li><li class="row"><span class="grow"><b>Health</b><small>${G.S.maxHp} (20, +10 for each of your ${Object.keys(G.S.guilds).length} guild${Object.keys(G.S.guilds).length === 1 ? '' : 's'}${G.gearStat('maxHp') ? `, +${G.gearStat('maxHp')} from jewelry` : ''})</small></span></li></ul><p class="note">Buffs rise as you enchant the item that carries them.</p>`;
    },
});

// The weapon wheel: hold the key and release on a slice, or tap it open and pick. Favorites first.
let wheelSel = -1;
export function openWheel() {
  if (!$('wheel').hidden) return closeWheel();
  if (!$('sheet').hidden || !$('dialog').hidden) return;
  const slots = G.wheelSlots(), ids = slots.map(x => x.id); if (!ids.length) return toast('No weapons yet. Blacksmiths in Saltby and Cairn sell them.');
  const w = $('wheel'), tiers = G.D.weapons.tiers, cur = G.S.equipped, wn = G.S.wheelNote, fresh = wn && Date.now() - wn.at < 90000 && !wn.best;
  w.innerHTML = `<div class="wheel-ring">${slots.map((x, i) => { const d = G.weaponDef(x.id);
    return `<button class="wheel-slice ${x.kind} ${x.id === cur ? 'cur' : ''} ${G.isNewWeapon(x.id) ? 'new' : ''}" data-w="${x.id}" data-i="${i}" style="--a:${Math.round(i * 360 / ids.length)}deg;--tier:${tiers[d.tier].color}" aria-label="Slot ${i + 1}: ${esc(d.name)}${x.kind === 'temp' ? ', not on your wheel' : ''}"><span class="wnum">${i + 1}</span>${x.kind === 'temp' ? '<span class="tag">TEMP</span>' : x.kind === 'auto' ? '<span class="tag">AUTO</span>' : ''}<img alt="" src="${weaponIconURL(d)}"></button>`; }).join('')}<div class="wheel-mid" id="wheelMid"></div></div>`;
  w.hidden = false; w._kind = 'weapon'; wheelSel = Math.max(0, ids.indexOf(cur));
  const show = i => { wheelSel = i; const d = G.weaponDef(ids[i]); w.querySelectorAll('.wheel-slice').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); const k = slots[i].kind, sw = fresh && wn.slot === i + 1 && wn.in === ids[i] ? `<small class="wsw">${wn.out ? 'Just swapped in for ' + esc(G.weaponDef(wn.out)?.name || '') : 'Just added'}</small>` : ''; $('wheelMid').innerHTML = `<div><b>${esc(d.name)}</b><small>Slot ${i + 1} · ${esc(tiers[d.tier].label)} · ${esc(weaponStats(d))}</small>${k === 'temp' ? '<small class="wsw">Not on your wheel (it borrows the last slot). Add it in Menu &gt; Weapons.</small>' : k === 'auto' ? '<small class="wsw">Automatic slot. Choose your own in Menu &gt; Weapons.</small>' : ''}${sw}</div>`; };
  w._ids = ids; w._show = show; show(wheelSel);
  w._at = Date.now(); w._hover = false;
  w.onpointerover = e => { const b = e.target.closest('.wheel-slice'); if (b) { w._hover = true; show(+b.dataset.i); } };
  w.onclick = e => { const b = e.target.closest('.wheel-slice'); if (b) { wheelPick(+b.dataset.i); } else if (e.target === w) closeWheel(); };
}
export function closeWheel() { const w = $('wheel'); if (w && !w.hidden) { w.hidden = true; w.innerHTML = ''; } }
function wheelPick(i) {
  const w = $('wheel'), id = w._ids?.[i], kind = w._kind; closeWheel(); if (!id) return;
  if (kind === 'magic') { G.S.magic.active = id; toast(`${G.spell(id).name} is your Z spell.`, 'good'); refreshSpellBar(); return; }
  const prev = G.S.equipped, slot = G.wheelSlot(id);
  if (G.equipWeapon(id)) { toast(prev && prev !== id ? `Switched to the ${G.weaponDef(id).name}${slot >= 0 ? ' (slot ' + (slot + 1) + ')' : ' (not on your wheel)'}. Put away: ${G.weaponDef(prev)?.name || 'fists'}` : `Wielding the ${G.weaponDef(id).name}`, 'good'); refreshHud(); }
}
export const wheelOpen = () => !$('wheel').hidden;
export function wheelStep(d) { const w = $('wheel'); if (w.hidden) return; const n = w._ids.length; w._show((wheelSel + d + n) % n); }
export function wheelConfirm() { if (!$('wheel').hidden) wheelPick(wheelSel); }
export function wheelRelease() { const w = $('wheel'); if (!w.hidden && w._hover && Date.now() - w._at > 200) wheelPick(wheelSel); }   // hold the key, release over a slice to pick it; a quick tap leaves the wheel open
// v0.12.9: the magic wheel (U). Same wheel as the weapons: hold, slide, release. A slice sets your Z spell.
const SCHOOL_MARK = { red: 'Red', white: 'White', black: 'Black', tech: 'Tech' };
const spellIconCache = {};
export function spellIconURL(sp) {
  const key = sp.id; if (spellIconCache[key]) return spellIconCache[key];
  const sc = G.D.magic.schools.find(s => s.id === sp.school)?.color || '#fff', c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.translate(32, 32); x.fillStyle = sc; x.strokeStyle = sc; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round';
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 3; x.shadowOffsetY = 2;
  const kind = sp.heal ? 'heal' : sp.shot || sp.zap ? 'bolt' : sp.brace || sp.barrier || sp.steel ? 'shield' : sp.calm ? 'wave' : sp.radius ? 'burst' : sp.school === 'black' ? 'moon' : 'star';
  if (kind === 'heal') { x.fillRect(-5, -20, 10, 40); x.fillRect(-20, -5, 40, 10); }
  else if (kind === 'bolt') { x.beginPath(); x.moveTo(6, -24); x.lineTo(-12, 4); x.lineTo(0, 4); x.lineTo(-6, 24); x.lineTo(14, -6); x.lineTo(2, -6); x.closePath(); x.fill(); }
  else if (kind === 'shield') { x.beginPath(); x.moveTo(0, -22); x.lineTo(19, -14); x.quadraticCurveTo(19, 12, 0, 24); x.quadraticCurveTo(-19, 12, -19, -14); x.closePath(); x.fill(); }
  else if (kind === 'wave') { x.beginPath(); x.moveTo(-22, 0); x.quadraticCurveTo(-11, -16, 0, 0); x.quadraticCurveTo(11, 16, 22, 0); x.stroke(); x.beginPath(); x.moveTo(-22, 12); x.quadraticCurveTo(-11, -4, 0, 12); x.quadraticCurveTo(11, 28, 22, 12); x.stroke(); }
  else if (kind === 'burst') { for (let k = 0; k < 8; k++) { x.save(); x.rotate(k * Math.PI / 4); x.beginPath(); x.moveTo(0, -10); x.lineTo(0, -23); x.stroke(); x.restore(); } x.beginPath(); x.arc(0, 0, 8, 0, 6.3); x.fill(); }
  else if (kind === 'moon') { x.beginPath(); x.arc(0, 0, 20, 0.5, 5.8); x.arc(8, -3, 15, 5.4, 0.9, true); x.closePath(); x.fill(); }
  else { x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22, a = k * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
  return spellIconCache[key] = c.toDataURL();
}
export function openSpellWheel() {
  if (!$('wheel').hidden) return closeWheel();
  if (!$('sheet').hidden || !$('dialog').hidden) return;
  const ids = G.wheelSpells(); if (!ids.length) return toast('No spells yet. Learn one in the Terminal or at a shrine.');
  const w = $('wheel'), M = G.D.magic, cur = G.S.magic.known.includes(G.S.magic.active) ? G.S.magic.active : G.S.magic.known[0];
  w.innerHTML = `<div class="wheel-ring">${ids.map((id, i) => { const d = G.spell(id), sc = M.schools.find(s => s.id === d.school), at = G.S.magic.slots.indexOf(id);
    return `<button class="wheel-slice ${id === cur ? 'cur' : ''}" data-w="${id}" data-i="${i}" style="--a:${Math.round(i * 360 / ids.length)}deg;--tier:${sc.color}" aria-label="${esc(d.name)} (${esc(sc.name)})">${at >= 0 ? '<span class="star">★</span>' : ''}<img class="spellimg" alt="" src="${spellIconURL(d)}"><i class="dot" style="background:${sc.color}"></i></button>`; }).join('')}<div class="wheel-mid" id="wheelMid"></div></div>`;
  w.hidden = false; w._kind = 'magic';
  const show = i => { wheelSel = i; const d = G.spell(ids[i]), sc = M.schools.find(s => s.id === d.school); w.querySelectorAll('.wheel-slice').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); $('wheelMid').innerHTML = `<div><b>${esc(d.name)}</b><small>${esc(sc.name)} · ${d.mana} mana · ${d.cooldown}s</small></div>`; };
  wheelSel = Math.max(0, ids.indexOf(cur)); w._ids = ids; w._show = show; show(wheelSel);
  w._at = Date.now(); w._hover = false;
  w.onpointerover = e => { const b = e.target.closest('.wheel-slice'); if (b) { w._hover = true; show(+b.dataset.i); } };
  w.onclick = e => { const b = e.target.closest('.wheel-slice'); if (b) wheelPick(+b.dataset.i); else if (e.target === w) closeWheel(); };
}

function renderSettings() {
  const p = G.S.prefs;
  return `<h3 class="section">Performance</h3><ul class="list">
    <li class="row"><span class="grow"><b>iPad and iPhone compatibility</b><small>On by default. On an iPhone or iPad it uses a smaller drawing size and less memory so Safari keeps the game running. It does nothing on other devices.</small></span><label class="switch"><input type="checkbox" data-pref="compat" ${p.compat !== false ? 'checked' : ''}> ${p.compat !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>RAM saver</b><small>Off by default. Turn it on for a smaller drawing size and less memory use; the picture is a little softer. Good for older phones.</small></span><label class="switch"><input type="checkbox" data-pref="ramSaver" ${p.ramSaver ? 'checked' : ''}> ${p.ramSaver ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Spell buttons</b><small>Off by default. Shows your quick-slot spells as buttons on screen. The magic wheel (U) and keys 1 to 4 always work.</small></span><label class="switch"><input type="checkbox" data-pref="spellButtons" ${p.spellButtons ? 'checked' : ''}> ${p.spellButtons ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Reef fish pets 🐠</b><small>Off by default. Turn it on to keep fish companions from the Fish Shop in Coral Square. Aquatic companions swim beside your boat or underwater, never on land. Turning it off hides the fish shop menu, button and companion tab; your fish stay safe.</small></span><label class="switch"><input type="checkbox" data-pref="fishPets" ${p.fishPets === true ? 'checked' : ''}> ${p.fishPets === true ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Chop button 🌲</b><small>On by default. A tree button beside the Hunt button: tap it to chop the nearest tree. The T key does the same (change it under Menu > System > Keys). The Act button still chops as before.</small></span><label class="switch"><input type="checkbox" data-pref="chopButton" ${p.chopButton !== false ? 'checked' : ''}> ${p.chopButton !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Hunt button 🦌</b><small>On by default with Camping and Hunting. Adds a deer button on the left of the screen: tap it to shoot (with a bow or other ranged weapon) or slash at the nearest wild animal. The H key does the same, and you can change it under Menu > System > Keys. Act no longer hunts while this add-on is on.</small></span><label class="switch"><input type="checkbox" data-pref="huntButton" ${p.huntButton !== false ? 'checked' : ''}> ${p.huntButton !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Camp button 🔥</b><small>On by default once you have Jon's Thumb Drive 18. Adds a fireplace button at the top left that opens your camp: set up a campfire, cook, rest, build a cabin or lodge, pack up. Camping itself can be switched off under Add-ons.</small></span><label class="switch"><input type="checkbox" data-pref="campButton" ${p.campButton !== false ? 'checked' : ''}> ${p.campButton !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Vehicle button 🛞</b><small>Off by default. Adds a wheel button on screen once you own a vehicle: tap it to pick which bike, motorcycle or car to ride, and tap it again to get off.</small></span><label class="switch"><input type="checkbox" data-pref="vehicleButton" ${p.vehicleButton ? 'checked' : ''}> ${p.vehicleButton ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Intelligent maps 🧭</b><small>Off by default (regular maps). On, your town maps also use what your party and friends know: fighters mark enemy bases, a medic marks rest fires, and Ines and Kaia pencil in what they have found. Ask Ines in Saltby to explain.</small></span><label class="switch"><input type="checkbox" data-pref="intelligentMaps" ${p.intelligentMaps ? 'checked' : ''}> ${p.intelligentMaps ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Battery saver</b><small>Off by default. Caps the game at 30 frames per second and turns off the night glow, so phones stay cooler.</small></span><label class="switch"><input type="checkbox" data-pref="batterySaver" ${p.batterySaver ? 'checked' : ''}> ${p.batterySaver ? 'On' : 'Off'}</label></li></ul>
    <h3 class="section">Buttons</h3><ul class="list">
    <li class="row"><span class="grow"><b>Combat button ⚔️</b><small>Off by default. Adds a sword button up and to the left of the action button. Tap it to swing your weapon (or your fists), hold it to keep swinging. The hand button stays for talking and gathering, and gets a bit smaller. Handy on phones.</small></span><label class="switch"><input type="checkbox" data-pref="combatButton" ${p.combatButton ? 'checked' : ''}> ${p.combatButton ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Left-handed layout</b><small>Off by default. Flips the bottom controls: the stick moves to the right and the action, combat and weapon buttons move to the left.</small></span><label class="switch"><input type="checkbox" data-pref="leftHanded" ${p.leftHanded ? 'checked' : ''}> ${p.leftHanded ? 'On' : 'Off'}</label></li>
    </ul>
    <h3 class="section">Navigation 📍</h3><ul class="list">
    <li class="row"><span class="grow"><b>Transporter button ✈️</b><small>On by default once you own the USB-C Traveler Thumb Drive, which carries the Transporter (it arrives in your bag when you reach Kingdom 4, or right away if you are already past it). Shows a button on screen that takes you to an inn in a town you have visited. Turn it off here if you would rather keep the screen clean; the World Map and the Menu still open it.</small></span><label class="switch"><input type="checkbox" data-pref="transportButton" ${p.transportButton !== false ? 'checked' : ''}> ${p.transportButton !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Locate pin button 📍</b><small>Off by default. Adds a pin button beside the action button. Tap it to be guided to your quest (tap again to stop). Hold it to open the Quest Compass. The 7 key does the same.</small></span><label class="switch"><input type="checkbox" data-pref="locateButton" ${p.locateButton ? 'checked' : ''}> ${p.locateButton ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Offer to locate new quests</b><small>On by default. When you take a quest, a yes or no asks if you want the compass to guide you there.</small></span><label class="switch"><input type="checkbox" data-pref="locatePrompt" ${p.locatePrompt ? 'checked' : ''}> ${p.locatePrompt ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Locate offer after talks</b><small>Off by default. After you talk to a quest giver or a hostage, a yes or no offers to locate where to go next.</small></span><label class="switch"><input type="checkbox" data-pref="locateDialog" ${p.locateDialog ? 'checked' : ''}> ${p.locateDialog ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Numbered quest list</b><small>Off by default. The quest card on screen lists every active quest as 1, 2, 3 with its name and a pin to locate it.</small></span><label class="switch"><input type="checkbox" data-pref="questList" ${p.questList ? 'checked' : ''}> ${p.questList ? 'On' : 'Off'}</label></li>
    </ul>
    <h3 class="section">Royal Style</h3><ul class="list"><li class="row"><span class="grow"><b>Anime or Papercraft</b>${styleChooser()}</span></li></ul>
    <h3 class="section">Shortcut Cabinet</h3><ul class="list">
    <li class="row"><span class="grow"><b>Shortcut Cabinet</b><small>The key list at the bottom of the screen (desktop). Open shows every key, Minimize keeps a small tab you can tap to pull it open like a drawer, Close hides it until you come back here.</small></span><span class="btns">${[['open','Open'],['min','Minimize'],['closed','Close']].map(([v,l]) => `<button data-cabset="${v}" class="${G.cabinetMode() === v ? 'primary' : 'ghost'}" aria-pressed="${G.cabinetMode() === v}">${l}</button>`).join('')}</span></li></ul>
    <h3 class="section">Screen</h3><ul class="list">
    <li class="row"><span class="grow"><b>Match screen resolution</b><small>On by default. Draws the game at your screen's real sharpness and re-matches when the screen changes, like when you mirror with AirPlay or cast. Off draws at standard sharpness.</small></span><label class="switch"><input type="checkbox" data-pref="matchScreen" ${p.matchScreen !== false ? 'checked' : ''}> ${p.matchScreen !== false ? 'On' : 'Off'}</label></li>
    <li class="row"><span class="grow"><b>Fit screen now</b><small>${screenStatus()}</small></span><button data-scr="fit">Fit</button></li>
    <li class="row"><span class="grow"><b>Full screen</b><small>${fsNote()}</small></span><button data-scr="fs" ${V.fullscreenSupported() ? '' : 'disabled'}>${V.isFullscreen() ? 'Exit full screen' : 'Full screen'}</button></li></ul>
    ${subtitleSettings()}
    <p class="note">These are saved with this device's game. A change applies right away.</p>`;
}
function subtitleSettings() {   // v0.21.2: small sections, Follower Chat and Companion Chat, each with a colour and a font; v0.21.3 adds Menu Text (font only)
  const SB = G.SUBS(), s = G.S.subs || SB.defaults; loadSubFonts();
  const one = (kind, title, who, sample, cls) => {
    const f = G.subFont(kind), vars = `--sub-fc:${G.subColor('follower')};--sub-cc:${G.subColor('companion')};--sub-ff:'${f.family}',sans-serif;--sub-fs:${f.scale || 1};--sub-cf:'${f.family}',sans-serif;--sub-cs:${f.scale || 1}`;
    return `<h3 class="section">${title}</h3><p class="note">${who}</p>
    <div class="subprev" style="${vars}"><div class="sub${cls}">${esc(sample)}</div></div>
    <b>Colour</b><div class="chips swatch-chips" role="group" aria-label="${kind} chat colour">${SB.colors.map(c => `<button data-subk="${kind}" data-subv="${c.id}" aria-pressed="${s[kind] === c.id}"><i style="--c:${c.hex}"></i>${esc(c.name)}</button>`).join('')}</div>
    <b>Font</b>${fontChips(kind + 'Font', s[kind + 'Font'], kind + ' chat font')}`;
  };
  const optChips = (key, cur, list, label) => `<div class="chips" role="group" aria-label="${label}">${list.map(x => `<button data-subk="${key}" data-subv="${x.id}" aria-pressed="${(cur || SB.defaults[key]) === x.id}">${esc(x.name)}</button>`).join('')}</div>`;
  const fontChips = (key, cur, label) => `<div class="chips" role="group" aria-label="${label}">${SB.fonts.map(x => `<button data-subk="${key}" data-subv="${x.id}" aria-pressed="${(cur || 'default') === x.id}" style="font-family:'${x.family}',sans-serif;text-transform:none">${esc(x.name)}</button>`).join('')}</div>`;
  return one('follower', 'Follower Chat Options', 'What your followers say as you travel.', SB.sample.follower, '') + one('companion', 'Companion Chat Options', 'What Lumen and the Salt-Knight say.', SB.sample.companion, ' companion')
    + `<h3 class="section">Subtitle Display Options</h3><p class="note">How big follower and companion subtitles are, how long they stay, and where they sit on the screen.</p>
    <b>Size</b>${optChips('size', s.size, SB.sizes, 'subtitle size')}<b>Time on screen</b>${optChips('time', s.time, SB.times, 'subtitle time')}<b>Position</b>${optChips('place', s.place, SB.places, 'subtitle position')}
    <p><button type="button" class="ghost" data-subreset="1" style="border:1px solid var(--line);border-radius:999px;padding:8px 16px;min-height:40px">Reset text style</button> <small>Puts every colour, font, size and position back to the defaults.</small></p>`
    + `<h3 class="section">Menu Text Options</h3><p class="note">The font for menus, dialogue and the screen. Inter is the default. Headings and the Terminal keep their own looks.</p>` + fontChips('uiFont', s.uiFont, 'menu text font');
}
function screenStatus() {
  const i = V.info(G.S.prefs);
  const bits = [`Drawing ${i.W} by ${i.H} for a ${i.w} by ${i.h} view at ${i.dpr}x`];
  if (i.changedRecently) bits.push('The screen just changed (mirroring or casting is likely), so it re-matched');
  else if (i.external) bits.push('An extra display is connected');
  bits.push('Browsers cannot name AirPlay directly, so this watches for the screen changing and re-matches each time');
  return bits.join('. ') + '.';
}
function fsNote() {
  if (!V.fullscreenSupported()) return V.standalone() ? 'You are already running as a home screen app, which is full screen.' : 'This browser has no full screen for web pages (iPhone Safari). Use Share > Add to Home Screen, then open CODEMARK from the icon for a full screen app.';
  return V.isFullscreen() ? 'You are in full screen. Tap to leave it (Esc works on a keyboard).' : 'Hides the browser bars so the game fills the screen.';
}
function bindSettings(body) {
  body.onchange = e => { const k = e.target.dataset.pref; if (!k) return; G.setPref(k, e.target.checked); V.refit(); renderSheet(); refreshHud(); refreshQuest(); };
  body.onclick = e => { const rsb = e.target.closest('[data-rs]'); if (rsb) { G.setRoyalStyle(rsb.dataset.rs); return renderSheet(); } const cb = e.target.closest('[data-cabset]'); if (cb) { G.setCabinet(cb.dataset.cabset); refreshHint(); return renderSheet(); } if (e.target.closest('[data-subreset]')) { G.resetSubs(); toast('Text style reset', 'good'); return renderSheet(); } const sb = e.target.closest('[data-subk]'); if (sb) { if (G.setSub(sb.dataset.subk, sb.dataset.subv)) renderSheet(); return; } const b = e.target.closest('[data-scr]'); if (!b) return; if (b.dataset.scr === 'fit') { V.refit(); renderSheet(); } else V.toggleFullscreen().then(() => setTimeout(renderSheet, 300)); };
}

// ---------- v0.10: Music page, rumors, the pier, bards and the duet ----------
function rescueRows(list) {
  return list.map(r => `<li class="row"><span class="grow"><b>${esc(r.title)}</b><small>${esc(r.rumor || r.brief)}</small></span><button data-rescue="${r.id}" class="primary">Take the job</button></li>`).join('');
}
function bountyRows(list) {   // v0.20.3: enemy bases with a bounty and a prize, told at inns and posted on boards
  return list.map(b => `<li class="row"><span class="grow"><b>${esc(b.name)}</b><small>${esc(b.rumor)} Bounty ${b.bounty} gold, prize ${b.prize?.gold || 0}.</small></span><button data-btake="${b.id}" class="primary">Take the bounty</button></li>`).join('');
}
function bindRescueJobs(body) {
  const prev = body.onclick;
  body.onclick = e => {
    const t = e.target.closest('[data-btake]'); if (t) { if (G.baseTake(t.dataset.btake)) { toast(`Bounty taken: ${G.baseDef(t.dataset.btake).name}. It is in Menu > Quests.`, 'gold big'); refreshQuest(); } return renderSheet(); }
    const b = e.target.closest('[data-rescue]'); if (b) { if (G.acceptRescue(b.dataset.rescue)) { toast(`Rescue job: ${G.rescueDef(b.dataset.rescue).title}`, 'gold big'); refreshQuest(); closeSheet(); offerLocate('rescue:' + b.dataset.rescue, G.rescueDef(b.dataset.rescue).title, 'accept'); return; } return renderSheet(); } if (prev) prev(e); };
}
// v0.20.3.4: Teahaven's tea house rumors, the Trade Elder's contracts and the standing page
function teaRumorsTab() {
  return { id: 'tea', label: 'Travelers', render: () => `<p>Travelers pass through the Heron Pond and leave their news on the cushions.</p><ul class="list">${G.thRumors().map(r => `<li class="row"><span class="grow"><small>${esc(r)}</small></span></li>`).join('')}</ul><p class="note">${esc(G.TH().gloomwood || '')}</p>` };
}
function legendsTab(which) {
  const L0 = which === 'voltgard' ? G.D.jon.legend : G.TH().lore || { entries: [] }, L = { ...L0, entries: L0.entries.filter(e => !e.flag || G.S.flags[e.flag]) };   // v0.23.5: Voltgard's legends, some of them told only once you have met Jon
  return { id: 'legends', label: 'Legends', render: () => `<p>${esc(L.intro || '')}</p><ul class="list">${L.entries.map(e => `<li class="row"><span class="grow"><b>${esc(e.title)}</b><small>${esc(e.text)}</small></span></li>`).join('')}</ul><p class="note">Folk tales as the Blue Goblins tell them. DRAFT.</p>` };
}
function ruinTab() {   // v0.46.27 the Ruin Recovery Office: Raina identifies unsorted finds, Siara posts repeatable recovery contracts
  const R = () => G.RUIN(), nm = id => G.item(id).name;
  return { id: 'ruin', label: 'Recovery', render: () => {
    const f = G.S.inv.ruin_find || 0;
    const rows = R().contracts.map(c => { const why = G.ruinContractWhy(c); return `<li class="row"><span class="grow"><b>${esc(c.name)}</b><small>${esc(c.text)} · ${c.n} ${esc(c.items ? (c.what || 'trophy') : c.rarity + ' find')}${c.n === 1 ? '' : 's'}, paid at their value plus ${c.gold} gold${c.find ? ' and a fresh unsorted find' : ''}${why ? ' · ' + esc(why) : ''}</small></span><button data-ruin="${c.id}" ${why ? 'disabled' : ''}>Fill</button></li>`; }).join('');
    const price = R().items.map(i => `<li class="row"><span class="dot" style="background:${G.item(i.id).color}"></span><span class="grow"><b>${esc(nm(i.id))}</b><small>${esc(i.rarity)} · worth ${i.value} gold · you have ${G.S.inv[i.id] || 0}</small></span></li>`).join('');
    return `<p><b>Raina Bluesea</b> identifies what the ruins give up. <b>Siara Amberglow</b> posts the contracts. Quest items are never taken here.</p>
      <ul class="list"><li class="row"><span class="grow"><b>Unsorted ruin finds</b><small>Chests and boss fights in any kingdom leave them behind. You have ${f}.</small></span><button data-ident="1" ${f ? '' : 'disabled'}>Identify 1</button><button data-ident="all" ${f ? '' : 'disabled'}>All</button></li></ul>
      <h3>Contracts</h3><ul class="list">${rows}</ul><h3>Exchange values</h3><ul class="list">${price}</ul><p class="note">Sell identified finds on the Trade tab, one at a time or all at once.</p>`;
  }, bind: body => body.onclick = e => {
    const i = e.target.closest('[data-ident]'), c = e.target.closest('[data-ruin]');
    if (i) { const r = G.ruinIdentify(i.dataset.ident === 'all' ? 99 : 1); const t = Object.entries(r).map(([k, n]) => `${n} ${G.item(k).name}`).join(', '); if (t) toast('Raina identifies: ' + t, 'gold big'); refreshHud(); renderSheet(); }
    if (c) { const g = G.ruinDeliver(c.dataset.ruin); if (g) { toast(`Contract filled: ${g} gold.`, 'gold big'); refreshHud(); renderSheet(); } }
  } };
}
function contractsTab() {
  return { id: 'contracts', label: 'Contracts', render: () => `<p>Guild contracts. Honest goods, paid on delivery. Each one can be filled again after ${G.TH().contractDays} days.</p><ul class="list">${G.TH().contracts.map(c => { const why = G.thContractWhy(c); return `<li class="row"><span class="grow"><b>${esc(c.n + ' ' + G.item(c.item).name)}</b><small>${esc(c.text)} Pays ${c.gold} gold and ${c.stand} standing.${why ? ' · ' + esc(why) : ''}</small></span><button data-deliver="${c.id}" ${why ? 'disabled' : ''}>Deliver</button></li>`; }).join('')}</ul>`,
    bind: body => body.onclick = e => { const b = e.target.closest('[data-deliver]'); if (b && G.thDeliver(b.dataset.deliver)) { toast('Delivered. The guild remembers.', 'gold big'); refreshHud(); renderSheet(); } } };
}
function bfTab(id) {   // v0.22: standing and requests for a beastfolk town
  return { id: 'bf', label: 'Standing', render: () => { const t = G.bfTown(id), v = G.bfStanding(id), nx = G.bfNext(id);
    const reqs = t.contracts.map(c => { const why = G.bfContractWhy(id, c); return `<li class="row"><span class="grow"><b>${esc(c.text)}</b><small>${c.n} ${esc(G.item(c.item).name)} for ${c.gold} gold and ${c.stand} standing${why ? ' · ' + esc(why) : ''}</small></span><button data-bfd="${c.id}" ${why ? 'disabled' : ''}>Deliver</button></li>`; }).join('');
    return `<p><b>${esc(G.bfTier(id))}</b> · ${v} standing${nx ? ` · ${nx[0] - v} more for ${esc(nx[1])}` : ''}</p><p>${esc(t.perk.text)}</p><ul class="list">${t.tiers.map(([min, nm]) => `<li class="row"><span class="grow"><b>${esc(nm)}</b><small>${min} standing${v >= min ? ' · reached' : ''}</small></span></li>`).join('')}</ul><h3 class="section">Requests</h3><p>Honest goods, paid on delivery. Each can be filled again after ${t.contractDays} days.</p><ul class="list">${reqs}</ul>`; },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-bfd]'); if (b && G.bfDeliver(id, b.dataset.bfd)) { toast('Delivered. The Eyrie remembers.', 'gold big'); refreshHud(); renderSheet(); } } };
}
function ledgerTab() {   // v0.24.2: the Sahrani trade ledger
  return { id: 'ledger', label: 'Ledger', render: () => { const c = G.caravan(), nx = G.tradeNext(), t = G.tradeTier();
    return `<p>${esc(c.blurb)}</p><p><b>${esc(c.tiers[t][1])}</b> · ${G.S.trade.earned} gold traded in ${G.S.trade.sales} sales · +${Math.round((c.base + c.perTier * t) * 100)}% on caravan goods${nx ? ` · ${nx[0]} more gold for ${esc(nx[1])}` : ''}</p><ul class="list">${c.tiers.map(([min, nm], i) => `<li class="row"><span class="grow"><b>${esc(nm)}</b><small>${min} gold traded · +${Math.round((c.base + c.perTier * i) * 100)}%${i <= t ? ' · reached' : ''}</small></span></li>`).join('')}</ul>`; } };
}
function standingTab() {
  return { id: 'standing', label: 'Standing', render: () => { const v = G.thStanding(), nx = G.thNext(), P = G.TH().perk;
    return `<p><b>${esc(G.thTier())}</b> · ${v} standing${nx ? ` · ${nx[0] - v} more for ${esc(nx[1])}` : ''}</p><ul class="list">${G.TH().tiers.map(([min, nm]) => `<li class="row"><span class="grow"><b>${esc(nm)}</b><small>${min} standing${v >= min ? ' · reached' : ''}</small></span></li>`).join('')}</ul><p class="note">${esc(P.text || '')}</p><p class="note">Fill contracts at the Pagoda, sell goods at Teahaven stalls, and clear the trade roads of raiders to raise it. Rare Guildhall stock opens as you rise. Clearing Snagwood comes in a later update.</p>`; } };
}
function rumorsTab(inn) {
  return { id: 'rumors', label: 'Rumors', render: () => {
    const open = G.secretRumors(), day = G.S.time.day, pick = open.length ? [open[day % open.length], open[(day + 3) % open.length]].filter((r, i, a) => a.findIndex(x => x.id === r.id) === i) : [], jobs = G.rescueOffers('inn', undefined, inn), bounties = G.baseOffers(inn, 'tell'), news = G.baseNews(inn);
    return `<p>Overheard at the bar. Nobody agrees on the details.</p>${jobs.length ? `<h3 class="section">Someone needs help</h3><ul class="list">${rescueRows(jobs)}</ul>` : ''}${bounties.length ? `<h3 class="section">Trouble on the roads</h3><ul class="list">${bountyRows(bounties)}</ul>` : ''}${news.length ? `<h3 class="section">News</h3><ul class="list">${news.map(n => `<li class="row"><span class="grow"><small>${esc(n)}</small></span></li>`).join('')}</ul>` : ''}${pick.length ? `<h3 class="section">Odd talk</h3><ul class="list">${pick.map(r => `<li class="row"><span class="grow"><small>${esc(r.text)}</small></span></li>`).join('')}</ul>` : (jobs.length || bounties.length || news.length ? '' : '<p class="empty">No rumors tonight.</p>')}`;
  }, bind: bindRescueJobs };
}
function boardTab(kind) {   // v0.15.1: the quest board, v0.20.3: in most towns, with bounties on the enemy bases nearby
  return { id: 'wall', label: 'Quest board', render: () => { const jobs = G.rescueOffers('board'), bounties = G.baseOffers(kind, 'board');
    return `<p>Notices pinned up by townsfolk and the watch. Bounties pay on top of whatever the base itself holds.</p>${jobs.length ? `<h3 class="section">Hostages</h3><ul class="list">${rescueRows(jobs)}</ul>` : ''}${bounties.length ? `<h3 class="section">Bounties</h3><ul class="list">${bountyRows(bounties)}</ul>` : ''}${jobs.length || bounties.length ? '' : '<p class="empty">Nothing new on the board today.</p>'}`; }, bind: bindRescueJobs };
}
// ---------- Staff (v0.15.1): servants, stewards (and later thanes), with a task dropdown ----------
function renderStaff() {
  const S = G.S, K = G.D.staff.kinds, roles = G.staffRoles(), tasks = G.staffTasks(), own = G.ownedVentures(), R = G.RS();
  const rows = S.crew.map(c => {
    const k = K[c.kind], work = c.assigned ? G.ventureDef(c.assigned)?.name : '';
    return `<li class="row staffcard"><span class="grow"><b>${esc(c.name)}</b>${c.npc ? (c.freed ? ' (freed)' : ' (rescued)') : ''}<br><small>${esc(k.label)} · ${k.wage} gold a day${work ? ' · works at ' + esc(work) : ''}</small>
      <label class="staffrow">Role <select data-srole="${c.id}">${roles.map(r => `<option value="${r.id}" ${c.kind === r.id ? 'selected' : ''} ${r.open && !G.promoteWhy(c, r.id) ? '' : 'disabled'}>${esc(r.name)}${!r.open ? ' (soon)' : G.promoteWhy(c, r.id) ? ' (' + esc(G.promoteWhy(c, r.id)) + ')' : ''}</option>`).join('')}</select></label>
      ${c.npc && G.rescuedWhere(c.npc) ? `<small>Where: ${esc(G.rescuedWhere(c.npc))}</small><br>` : ''}
      ${c.npc || c.freed ? `<small>Trust ${G.trustOf(c)}/100 · ${c.days || 0} days of service${c.title ? ' · titled' : ''}</small>` : ''}
      ${c.kind === 'follower' || c.kind === 'thane' ? `<br><small>${G.partyIds().includes(c.npc) ? 'Travelling with you.' : c.kind === 'thane' ? 'At home: guards the hearth, brings in coin and raises your name with the townsfolk.' : 'At home.'} Send them out from People > Followers (Join Party).</small>` : ''}
      ${c.freed ? `<label class="staffrow">Travels as <select data-sdis="${c.id}"><option value="1" ${c.disguise !== false ? 'selected' : ''}>A plain servant (hidden)</option><option value="0" ${c.disguise === false ? 'selected' : ''}>Openly (Aldermark nobles will notice)</option></select></label>` : ''}
      ${(c.kind === 'steward' || c.kind === 'thane') && Object.keys(S.land.plots).length ? `<label class="staffrow">${c.kind === 'thane' ? 'Governs' : 'Tends'} <select data-shome="${c.id}"><option value="">Nothing</option>${Object.keys(S.land.plots).map(pid => `<option value="${pid}" ${c.home === pid ? 'selected' : ''}>${esc(G.plotDef(pid)?.name || pid)}</option>`).join('')}</select></label>` : ''}
      ${c.kind === 'servant' ? `<label class="staffrow">Task <select data-stask="${c.id}">${tasks.map(t => `<option value="${t.id}" ${(c.task || 'rest') === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>` : ''}
      ${own.length ? `<label class="staffrow">Business <select data-vassign="${c.id}"><option value="">None</option>${own.map(v => `<option value="${v.id}" ${c.assigned === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>` : ''}
      ${c.kind === 'servant' && c.task && c.task !== 'rest' ? `<small>${esc(G.staffTask(c.task)?.text || '')}</small>` : ''}
      ${(() => { const gifts = Object.keys(S.inv).filter(k => S.inv[k] > 0 && !G.giftWhy(c, k)); const e = G.errandOf(c); return `${gifts.length ? `<label class="staffrow">Gift <select data-sgift="${c.id}"><option value="">Choose a gift</option>${gifts.slice(0, 12).map(k => `<option value="${k}">${esc(G.item(k).name)}</option>`).join('')}</select></label>` : ''}${e && !c.errandDone ? `<small>${esc(e.text)}</small><button data-serr="${c.id}" ${G.errandWhy(c) ? 'disabled' : ''} title="${esc(G.errandWhy(c))}">${esc(e.name)}</button>` : ''}`; })()}</span>
      <button data-vfire="${c.id}">Let go</button></li>`;
  }).join('');
  const jobs = Object.entries(S.rescues || {}).filter(([, st]) => st.state === 'active').map(([id]) => {
    const r = G.rescueDef(id), left = G.captorsLeft(id), means = left ? G.rescueMeans(id) : [];
    return `<li class="row"><span class="grow"><b>${esc(r.title)}</b>${r.enslaved ? ' <small>(held in bondage)</small>' : ''}<small>${esc(r.brief)}<br>${left ? left + ' captor' + (left > 1 ? 's' : '') + ' to deal with' : 'The way is clear. Go and free them.'}${means.map(m => '<br>' + esc(m.text)).join('')}</small></span>${means.map(m => `<button data-neg="${id}" data-means="${m.id}" ${G.meansWhy(id, m.id) ? 'disabled' : ''} title="${esc(G.meansWhy(id, m.id))}">${esc(m.name)}</button>`).join('')}</li>`;
  }).join('');
  const em = S.emancipation || {}, KG = G.EM().kingdoms || {};
  const standing = em.freed || em.safe || em.k1 || em.k2 || em.folk ? `<h3 class="section">Emancipation</h3><p>Freed ${em.freed || 0} · sent to safety ${em.safe || 0}. Name with ${esc(KG.k1?.name || 'Aldermark')}'s nobles ${em.k1 || 0} · with ${esc(KG.k2?.name || 'Lyceria')} ${em.k2 || 0} · with townsfolk ${em.folk || 0}.</p>` : '';
  return `<p><b>Staff ${S.crew.length}/${G.D.staff.max}</b> · wages today ${G.crewWages()} gold, paid at dawn. Servants do almost anything you ask. Stewards keep a business for you. Servants earn Trust (fair wages, time, gifts, errands) and can rise to steward. Hire people at inns, or rescue them.${S.order?.joined ? ` Black Magic status ${G.orderStatus()} (${esc(G.orderTitle())}). Bound hands cost half the wage.` : ''}</p>
    ${S.crew.length ? `<ul class="list">${rows}</ul>` : '<p class="empty">Nobody on staff yet. Ask around at an inn, or find a rescue job.</p>'}
    ${jobs ? `<h3 class="section">Rescue jobs</h3><ul class="list">${jobs}</ul>` : ''}
    ${(() => { const out = Object.entries(S.rescues || {}).filter(([, st]) => st.state === 'done').map(([id]) => G.rescueDef(id)).filter(r => r && !S.crew.some(c => c.npc === r.hostage) && G.rescuedWhere(r.hostage)); return out.length ? `<h3 class="section">Rescued and settled</h3><ul class="list">${out.map(r => `<li class="row"><span class="grow"><b>${esc(G.npcInfo(r.hostage)?.name || r.hostage)}</b><small>${esc(G.rescuedWhere(r.hostage))}</small></span></li>`).join('')}</ul>` : ''; })()}
    ${standing}
    <details><summary>About service in Aldermark (DRAFT)</summary>${R.lore.map(l => `<p>${esc(l)}</p>`).join('')}</details>`;
}
function bindStaff(body) {
  body.onchange = e => {
    const r = e.target.closest('[data-srole]'), t = e.target.closest('[data-stask]'), v = e.target.closest('[data-vassign]'), h = e.target.closest('[data-shome]'), gf = e.target.closest('[data-sgift]'), dg = e.target.closest('[data-sdis]');
    const res = dg ? G.setDisguise(dg.dataset.sdis, dg.value === '1') : r ? G.setCrewRole(r.dataset.srole, r.value) : t ? G.setCrewTask(t.dataset.stask, t.value) : v ? G.assignCrew(v.dataset.vassign, v.value) : h ? G.assignHome(h.dataset.shome, h.value) : gf && gf.value ? G.giftCrew(gf.dataset.sgift, gf.value) : null;
    if (res && res.msg) toast(res.msg, res.ok ? 'good' : ''); renderSheet();
  };
  body.onclick = e => {
    const f = e.target.closest('[data-vfire]'), n = e.target.closest('[data-neg]'), er = e.target.closest('[data-serr]');
    if (f) { G.dismissCrew(f.dataset.vfire); toast('They head on their way.'); renderSheet(); }
    if (n && G.useMeans(n.dataset.neg, n.dataset.means)) { toast('The way is clear. Go and free them.', 'gold big'); refreshHud(); renderSheet(); }
    if (er) { const r = G.doErrand(er.dataset.serr); toast(r.msg, r.ok ? 'good' : ''); renderSheet(); }
  };
}
// v0.16.3: saving toward the Silver Mansion with Nissa
export function openMansion() {
  const p = G.mansionDef(); if (!p) return;
  openSheet('The Silver Mansion', [{
    id: 'm', label: 'Savings',
    render: () => {
      const m = G.S.mansion, f = G.mansionFunds(), pct = Math.min(100, Math.round(f / p.price * 100));
      if (G.mansionOwned()) return `<p>The Silver Mansion is yours and Nissa's. Rest and sleep there, shelter the people you free (${m.guests || 0} so far), and open the Silver Shop next door.</p>`;
      return `<p>${esc(G.MN().fundsLine.replace('{funds}', f).replace('{price}', p.price))} Nissa adds ${G.MN().daily || 15} gold of her own each morning. You have ${G.S.gold} gold.</p><div class="meter"><i style="width:${pct}%"></i></div>
        <div class="btns">${[100, 500, 1000].map(n => `<button class="ghost" data-give="${n}" ${G.S.gold >= 1 ? '' : 'disabled'}>Add ${n}</button>`).join('')}<button class="primary" data-give="${p.price}" ${G.S.gold >= 1 ? '' : 'disabled'}>Add all you can</button></div>
        <p class="note">When the savings reach ${p.price} gold, the mansion is bought. You can also add gold in any amount, any day.</p>`;
    },
    bind: body => body.onclick = e => { const b = e.target.closest('[data-give]'); if (!b) return; const r = G.mansionGive(+b.dataset.give);
      if (!r.ok) toast(r.msg, ''); else if (r.done) { toast('The Silver Mansion is yours', 'gold big'); closeSheet(); } else toast(`Added ${r.added} gold`, 'good'); refreshHud(); renderSheet(); },
  }]);
}
// The choice after a rescue: what do they become, and do you want the bond at its fullest
export function openRescue(id) {
  const r = G.rescueDef(id), n = G.npcInfo(r.hostage), K = G.EM().kingdoms || {}; let role = r.choices ? r.choices[0].id : 'role', bond = '';
  let dest = '';   // v0.25.4.1: The Three Crowns pick a home (or the safe residence in Yuhold) when they do not join the party right away
  const pickHome = () => { const homes = G.crownsHomes(), safe = G.CR().safe; if (!dest || ![...homes, safe].some(d => d?.id === dest)) dest = (homes[0] || safe)?.id || '';
    const full = G.recruitWhy(r.hostage);
    return `<h3 class="section">${role === 'recruit' && full ? 'No room in your party: choose where ' + esc(n.name.split(' ')[0]) + ' waits' : 'Where does ' + esc(n.name.split(' ')[0]) + ' wait?'}</h3><p class="note">${homes.length ? 'Any finished house, mansion, fort or castle you own works.' : 'You own no finished home yet, so she can wait at the guest hall in Yuhold.'} ${esc(n.name.split(' ')[0])} stays eligible to join you later whatever you pick.</p>
      <p><select data-dest aria-label="Where she waits">${[...homes, ...(safe ? [safe] : [])].map(d => `<option value="${esc(d.id)}" ${d.id === dest ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></p>`; };
  let town = '';   // v0.26.6.1: where a person sent to safety settles (blank: their home town)
  const townPick = () => { const ts = G.rescueTowns(); return `<h3 class="section">Which town?</h3><p class="note">${esc(n.name.split(' ')[0])} will be waiting there, and you can visit.</p><p><select data-town aria-label="Which town"><option value="">Their home town</option>${ts.map(t => `<option value="${esc(t.id)}" ${t.id === town ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></p>`; };
  const done = () => { const res = G.resolveRescue(id, { role, bond: bond || null, dest: dest || town || null }); closeSheet(); toast(res.msg, res.ok ? 'gold big' : ''); refreshHud(); refreshQuest(); };
  openSheet(`${r.enslaved ? 'Freed' : 'Rescued'}: ${n.name}`, [{
    id: 'c', label: 'Choice',
    render: () => `<p>${esc(r.brief)}${r.reward?.gold ? ` Reward: ${r.reward.gold} gold.` : ''}${r.enslaved ? ' The bond is gone for good: nobody can keep or assign them as enslaved again.' : ''} What now for ${esc(n.name.split(' ')[0])}?</p>
      ${r.choices ? `<ul class="list">${r.choices.map(c => `<li class="row"><span class="grow"><b>${esc(c.name)}</b><small>${esc(c.text)}</small></span><button data-role="${c.id}" class="${role === c.id ? 'primary' : 'ghost'}">${role === c.id ? 'Chosen' : 'Choose'}</button></li>`).join('')}</ul>${r.crowns && (role === 'send' || (role === 'recruit' && G.recruitWhy(r.hostage))) ? pickHome() : ''}<p><button data-go="1" class="primary">Done</button></p>` : `<ul class="list"><li class="row"><span class="grow"><b>Offer a role</b><small>They join your household as a free, paid servant. Trust opens the way up: steward, follower, thane.</small></span><button data-role="role" class="${role === 'role' ? 'primary' : 'ghost'}">${role === 'role' ? 'Chosen' : 'Choose'}</button></li>
      <li class="row"><span class="grow"><b>Send to safety</b><small>${r.enslaved ? `They go to ${esc(K.k2?.name || 'Lyceria')}, and your name rises there.` : 'They go home, safe.'}</small></span><button data-role="safety" class="${role === 'safety' ? 'primary' : 'ghost'}">${role === 'safety' ? 'Chosen' : 'Choose'}</button></li>
      ${G.mansionOwned() && (G.S.mansion.guests || 0) < (G.MN().guestMax || 12) ? `<li class="row"><span class="grow"><b>Shelter at the Silver Mansion</b><small>A bed in your and Nissa's mansion on the king's road (${G.S.mansion.guests || 0} sheltered so far).${r.enslaved ? ' Your name rises in Lyceria too.' : ''}</small></span><button data-role="mansion" class="${role === 'mansion' ? 'primary' : 'ghost'}">${role === 'mansion' ? 'Chosen' : 'Choose'}</button></li>` : ''}
      ${r.return ? `<li class="row"><span class="grow"><b>Return to their family</b><small>${esc(r.return.text)}</small></span><button data-role="return" class="${role === 'return' ? 'primary' : 'ghost'}">${role === 'return' ? 'Chosen' : 'Choose'}</button></li>` : ''}</ul>
      ${(role === 'safety' || role === 'return') && !r.enslaved && !r.crowns ? townPick() : ''}
      ${r.enslaved ? '<p class="note">Kinship and romance come with Trust, in time, never as a reward for a rescue.</p>' : `<h3 class="section">Bond (optional)</h3><p><button data-bond="" class="${!bond ? 'primary' : 'ghost'}">Leave it</button> <button data-bond="kinship" class="${bond === 'kinship' ? 'primary' : 'ghost'}">Max out kinship</button> <button data-bond="romance" class="${bond === 'romance' ? 'primary' : 'ghost'}">Max out romance</button></p>`}
      <p><button data-go="1" class="primary">Done</button></p>`}`,
    bind: body => { body.onchange = e => { const d = e.target.closest('[data-dest]'); if (d) dest = d.value; const tw = e.target.closest('[data-town]'); if (tw) town = tw.value; }; body.onclick = e => { const a = e.target.closest('[data-role]'), b = e.target.closest('[data-bond]'), g = e.target.closest('[data-go]');
      if (a) { role = a.dataset.role; renderSheet(); } if (b) { bond = b.dataset.bond; renderSheet(); } if (g) done(); }; },
  }]);
}

// v0.47.0.2 Audius Music Player: lives only in this tab, only when the AddOn is on
const AUK = ['artists', 'tracks', 'albums', 'playlists'];
const AUTRY = ['lofi', 'synthwave', 'ambient', 'jazz'];
const fmtTime = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// artwork: a quiet placeholder, fade in when loaded, one fallback size, then the note tile
const auImg = (it, big) => { const src = big ? (it.art || it.thumb) : (it.thumb || it.art); return src ? `<img src="${esc(src)}" alt="" ${big ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="no-referrer" onload="this.classList.add('in')" onerror="if(!this.dataset.r&&'${esc(it.art || '')}'&&this.src!=='${esc(it.art || '')}'){this.dataset.r=1;this.src='${esc(it.art || '')}'}else{this.remove()}">` : ''; };
const IC = { prev: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 5v14M19 5L9 12l10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', next: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', play: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', pause: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.700c0 5.600-7.500 10.200-7.500 10.200z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', heartOn: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.700c0 5.600-7.500 10.200-7.500 10.200z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', more: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>', x: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' };
const auFind = id => { const s = AU.st, A = G.S.audius || {}; return s.items.find(x => x.id === id) || s.queue.find(x => x.id === id) || (A.favorites || []).find(x => x.id === id) || (A.lists || []).flatMap(l => l.tracks).find(x => x.id === id) || (A.last?.id === id ? A.last : null) || (s.artist?.id === id ? s.artist : null); };
const itemRow = (it, o = {}) => `<li class="row au-row"><span class="au-art">${auImg(it)}<i>\u266b</i></span><span class="grow"><b>${esc(it.title)}</b><small>${esc(it.sub || it.artist || '')}</small></span>${it.kind === 'artist' ? `<button data-au="artist" data-i="${esc(it.id)}" aria-label="Browse ${esc(it.title)}">Browse</button>` : `${it.kind === 'track' ? `<button class="au-ic${G.audiusIsFav(it.id) ? ' on' : ''}" data-au="fav" data-i="${esc(it.id)}" aria-label="${G.audiusIsFav(it.id) ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${G.audiusIsFav(it.id)}">${G.audiusIsFav(it.id) ? IC.heartOn : IC.heart}</button>` : ''}<button class="au-ic" data-au="more" data-i="${esc(it.id)}" aria-label="More for ${esc(it.title)}" aria-haspopup="true">${IC.more}</button>${o.remove ? `<button class="au-ic" data-au="rmlist" data-i="${esc(it.id)}" aria-label="Remove from playlist">${IC.x}</button>` : ''}<button data-au="play" data-i="${esc(it.id)}" data-k="${it.kind}" class="primary" aria-label="Play ${esc(it.title)}">Play</button>`}</li>`;
function libPane() {
  const s = AU.st, L = s.lib, favs = G.audiusFavs(), lists = G.audiusLists(), open = L.open && lists.find(l => l.id === L.open);
  const tabs = `<div class="au-kinds" role="group" aria-label="Library"><button data-au="libtab" data-k="fav" class="${L.tab === 'fav' ? 'on' : ''}">\u2665 Favorites (${favs.length})</button><button data-au="libtab" data-k="lists" class="${L.tab === 'lists' ? 'on' : ''}">My playlists (${lists.length})</button></div>`;
  if (L.tab === 'fav') return `${tabs}${favs.length ? `<p class="au-crumb"><button data-au="playfavs" class="primary">Play all</button><button data-au="queuefavs">Add all to queue</button></p><ul class="list">${favs.map(t => itemRow(t)).join('')}</ul>` : '<div class="au-msg"><b>No favorites yet</b><span>Tap the heart on any track to keep it here.</span></div>'}`;
  if (open) return `${tabs}<p class="au-crumb"><button data-au="libback">\u2190 Back</button> <b>${esc(open.name)}</b></p>${open.tracks.length ? `<p class="au-crumb"><button data-au="playlist" data-i="${esc(open.id)}" class="primary">Play all</button><button data-au="queuelist" data-i="${esc(open.id)}">Add all to queue</button></p><ul class="list">${open.tracks.map(t => itemRow(t, { remove: true })).join('')}</ul>` : '<div class="au-msg"><b>Empty playlist</b><span>Use \u22ef on any track and choose Add to playlist.</span></div>'}`;
  return `${tabs}<div class="au-search"><input type="text" data-au-newlist placeholder="New playlist name" maxlength="40" aria-label="New playlist name"><button data-au="newlist" class="primary">Create</button></div>${lists.length ? `<ul class="list">${lists.map(l => `<li class="row au-row"><span class="au-art"><i style="position:static">\u266b</i></span><span class="grow"><b>${esc(l.name)}</b><small>${l.tracks.length} tracks</small></span><button class="au-ic" data-au="dellist" data-i="${esc(l.id)}" aria-label="Delete ${esc(l.name)}">${IC.x}</button><button data-au="openlist" data-i="${esc(l.id)}">Open</button><button data-au="playlist" data-i="${esc(l.id)}" class="primary" ${l.tracks.length ? '' : 'disabled'}>Play</button></li>`).join('')}</ul>` : '<div class="au-msg"><b>No playlists yet</b><span>Name one above, then add tracks with \u22ef on any track.</span></div>'}`;
}
function audiusPane() {
  const S = G.S, s = AU.st, last = S.audius?.last, cur = AU.current() || s.now, busy = s.loading && !s.playing, lib = s.view === 'lib';
  const sk = '<ul class="list">' + '<li class="row au-row au-sk"><span class="au-art"></span><span class="grow"><b>&nbsp;</b><small>&nbsp;</small></span></li>'.repeat(4) + '</ul>';
  const moods = !lib && s.view === 'results' && !s.q && ['tracks', 'playlists', 'albums'].includes(s.kind) ? `<div class="au-moods" role="group" aria-label="Mood">${AU.MOODS.map(m => `<button data-au="mood" data-k="${m.id}" class="${s.mood === m.id ? 'on' : ''}">${m.label}</button>`).join('')}</div>` : '';
  const body = lib ? libPane() : s.status === 'loading' ? sk
    : s.status === 'error' ? `<div class="au-msg"><b>Could not load music</b><span>${esc(s.err)}</span><button data-au="retry">Try again</button></div>`
    : s.status === 'empty' ? `<div class="au-msg"><b>Nothing found</b><span>Try another artist or song title.</span></div>`
    : s.items.length ? `<ul class="list">${s.items.map(it => itemRow(it)).join('')}</ul>`
    : `<div class="au-msg"><b>Find something to play</b><span>Browse, or search above.</span><div class="au-try"><button data-au="browse" data-k="playlists">Browse playlists</button><button data-au="browse" data-k="tracks">Trending tracks</button>${AUTRY.map(x => `<button data-au="try" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
  const up = s.queue.length > 1 ? `<h3 class="section au-uph">Up next <button data-au="clearq" class="au-link">Clear</button></h3><ol class="au-queue">${s.queue.map((t, i) => i === s.qi ? '' : `<li><button data-au="jump" data-i="${i}" class="${i < s.qi ? 'past' : ''}"><span class="n">${i + 1}</span><span class="grow"><b>${esc(t.title)}</b><small>${esc(t.artist || '')}</small></span><span class="d">${fmtTime(t.dur)}</span></button>${i > s.qi ? `<button class="au-ic" data-au="rmq" data-i="${i}" aria-label="Remove ${esc(t.title)} from the queue">${IC.x}</button>` : ''}</li>`).join('')}</ol>` : '';
  const curTrack = cur && cur.kind === 'track' ? cur : null;
  const player = cur ? `<section class="au-player" id="auPlayer" aria-label="Now playing"><div class="au-hero"><span class="au-cover">${auImg(cur, true)}<i>\u266b</i></span><div class="au-meta"><small class="mu-tag">${busy ? 'LOADING' : s.playing ? 'NOW PLAYING' : 'PAUSED'}</small><b class="au-title">${esc(cur.title)}</b><span class="au-artist">${esc(cur.artist || (cur.sub || '').split(' \u00b7 ')[0] || '')}</span>${s.collection ? `<small class="au-album">${esc(s.collection)}</small>` : ''}</div>${curTrack ? `<span class="au-side"><button class="au-ic${G.audiusIsFav(cur.id) ? ' on' : ''}" data-au="fav" data-i="${esc(cur.id)}" aria-label="${G.audiusIsFav(cur.id) ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${G.audiusIsFav(cur.id)}">${G.audiusIsFav(cur.id) ? IC.heartOn : IC.heart}</button><button class="au-ic" data-au="more" data-i="${esc(cur.id)}" aria-label="More for this track" aria-haspopup="true">${IC.more}</button></span>` : ''}</div>
      <div class="au-seek"><span data-au-pos>${fmtTime(s.pos)}</span><input type="range" min="0" max="${Math.max(1, Math.floor(s.dur))}" value="${Math.floor(s.pos)}" step="1" data-au-seek aria-label="Seek" style="--p:${s.dur ? 100 * s.pos / s.dur : 0}%"><span data-au-dur>${fmtTime(s.dur)}</span></div>
      <div class="au-ctl"><button data-au="prev" aria-label="Previous track">${IC.prev}</button><button data-au="toggle" class="au-big${busy ? ' busy' : ''}" aria-label="${s.playing ? 'Pause' : 'Play'}">${s.playing ? IC.pause : IC.play}</button><button data-au="next" aria-label="Next track" ${s.qi >= s.queue.length - 1 ? 'disabled' : ''}>${IC.next}</button></div>
      ${s.playErr ? `<p class="au-err">${esc(s.playErr)}</p>` : ''}<p class="au-back"><button data-au="stop">Back to game music</button></p>${up}</section>`
    : last ? `<div class="au-resume"><span class="au-art">${auImg(last)}<i>\u266b</i></span><span class="grow"><b>${esc(last.title)}</b><small>Last played</small></span><button data-au="play" data-i="${esc(last.id)}" data-k="${last.kind}" class="primary">Play again</button></div>` : '';
  const kindBtns = AUK.map(k => `<button data-au="kind" data-k="${k}" aria-pressed="${!lib && s.kind === k && s.view === 'results'}" class="${!lib && s.kind === k && s.view === 'results' ? 'on' : ''}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  return `${player}<div class="au-search"><input type="search" enterkeyhint="search" data-au-q placeholder="Search Audius" value="${esc(s.q)}" maxlength="80" aria-label="Search Audius"><button data-au="go" class="primary">Search</button></div>
    <div class="au-kinds" role="group" aria-label="Search for">${kindBtns}<button data-au="featured" class="${s.view === 'artist' && s.artist?.handle === AU.FEATURED.handle ? 'on' : ''}">\u2605 ${AU.FEATURED.label}</button><button data-au="lib" class="${lib ? 'on' : ''}">\u2665 Library</button></div>${moods}
    ${s.view === 'artist' && s.artist ? `<p class="au-crumb"><button data-au="back">\u2190 Back</button> <b>${esc(s.artist.title)}</b></p>` : ''}
    ${body}<p class="note au-credit">Powered by the Audius API. Streams over the internet, nothing is saved to your device but your favorites and playlist names. Turn it off any time in System > AddOns.</p>`;
}
// the \u22ef menu: queue, favorites and playlists for a track; queue and play for an album or playlist
function closeTrackMenu() { const m = $('auMenu'); if (!m) return; document.removeEventListener('pointerdown', m._out, true); document.removeEventListener('keydown', m._key, true); const t = m._trig; m.remove(); t?.focus?.(); }
function openTrackMenu(it, trig) {
  closeTrackMenu(); const phone = window.innerWidth <= 640, isT = it.kind === 'track', m = document.createElement('div'); m.id = 'auMenu'; m.className = 'mp-menu' + (phone ? ' sheet' : ''); m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Track options'); m._trig = trig; let step = 'main';
  const draw = () => { const fav = isT && G.audiusIsFav(it.id), can = AU.loaded();
    m.innerHTML = step === 'main' ? `<h3>${esc(it.title)}</h3><div class="au-mlist">${isT ? `<button role="menuitem" data-m="next" ${can ? '' : 'disabled'}><b>Play next</b><small>${can ? 'Right after this track.' : 'Start something first.'}</small></button><button role="menuitem" data-m="queue"><b>Add to queue</b><small>At the end of Up next.</small></button><button role="menuitem" data-m="fav"><b>${fav ? 'Remove from favorites' : 'Add to favorites'}</b></button><button role="menuitem" data-m="pl"><b>Add to playlist\u2026</b></button>` : `<button role="menuitem" data-m="play"><b>Play</b></button><button role="menuitem" data-m="queue"><b>Add all to queue</b></button>`}</div>`
      : `<h3>Add to playlist</h3><div class="au-mlist">${G.audiusLists().map(l => `<button role="menuitem" data-m="to" data-l="${esc(l.id)}"><b>${esc(l.name)}</b><small>${l.tracks.length} tracks</small></button>`).join('')}<div class="au-search"><input type="text" data-m-new placeholder="New playlist name" maxlength="40" aria-label="New playlist name"><button data-m="newto" class="primary">Create</button></div></div><button class="mp-more" data-m="back">\u2190 Back</button>`;
    m.querySelector('button:not([disabled]),input')?.focus?.(); };
  draw(); document.body.appendChild(m);
  if (!phone) { const r = trig.getBoundingClientRect(), W = Math.min(340, window.innerWidth - 16); m.style.top = Math.min(window.innerHeight - 260, Math.round(r.bottom + 6)) + 'px'; m.style.left = Math.max(8, Math.min(window.innerWidth - W - 8, Math.round(r.right - W))) + 'px'; }
  m.onclick = async e => { const b = e.target.closest('[data-m]'); if (!b) return; const a = b.dataset.m, done = msg => { closeTrackMenu(); if (msg) toast(msg, 'good'); renderSheet(); };
    if (a === 'pl') { step = 'pl'; return draw(); } if (a === 'back') { step = 'main'; return draw(); }
    if (a === 'fav') { const r = G.audiusToggleFav(it); return done(r.ok ? (r.fav ? 'Added to favorites.' : 'Removed from favorites.') : r.msg); }
    if (a === 'next' || (a === 'queue' && isT)) { if (!AU.loaded()) { audiusStart(it); return done('Playing.'); } AU.enqueue(it, a === 'next' ? 'next' : 'end'); return done(a === 'next' ? 'Playing next.' : 'Added to the queue.'); }
    if (a === 'to') { const r = G.audiusListAdd(b.dataset.l, it); return done(r.ok ? `Added to ${r.name}.` : r.msg); }
    if (a === 'newto') { const r = G.audiusNewList(m.querySelector('[data-m-new]').value); if (!r.ok) return toast(r.msg); const r2 = G.audiusListAdd(r.list.id, it); return done(r2.ok ? `Added to ${r.list.name}.` : r2.msg); }
    if (a === 'play') { closeTrackMenu(); audiusStart(it); return renderSheet(); }
    if (a === 'queue') { closeTrackMenu(); toast('Adding\u2026', 'good'); try { const list = await AU.tracksOf(it); if (!AU.loaded()) AU.playTracks(list, it.title), audiusPrep(); else AU.enqueue(list, 'end'); toast(`Added ${list.length} tracks to the queue.`, 'good'); } catch (err) { toast('Could not load that. Try again.'); } renderSheet(); } };
  m._out = e => { if (!m.contains(e.target) && !trig.contains(e.target)) closeTrackMenu(); };
  m._key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeTrackMenu(); } };
  document.addEventListener('pointerdown', m._out, true); document.addEventListener('keydown', m._key, true);
}
function audiusPrep() { const m = G.S.music; if (m.on) { AU.st.pausedGame = true; Music.toggle(); refreshMusicPad(); } AU.setVolume(G.S.music.volume ?? 1); }
function audiusStart(it) { const m = G.S.music; if (m.on) { AU.st.pausedGame = true; Music.toggle(); refreshMusicPad(); } AU.setVolume(G.S.music.volume ?? 1); AU.playSelection(it); G.setAudiusLast(it); }
function audiusStop() { const had = AU.loaded(); AU.unload(); const m = G.S.music; if (had && AU.st.pausedGame && !m.on && G.S.audio.soundtrack !== false) { Music.toggle(); refreshMusicPad(); } AU.st.pausedGame = false; }
async function audiusAct(b) {
  const a = b.dataset.au, s = AU.st, find = id => auFind(id), q = () => document.querySelector('[data-au-q]');
  const textQ = () => (q()?.value ?? s.q).trim();
  if (a === 'go') { s.view = 'results'; await AU.search(textQ(), s.kind); }
  else if (a === 'retry') { if (s.q) await AU.search(s.q, s.kind); else await AU.browse(s.kind, s.mood); }
  else if (a === 'kind') { s.view = 'results'; const t = textQ(); if (t.length >= 2) await AU.search(t, b.dataset.k); else await AU.browse(b.dataset.k, s.mood); }
  else if (a === 'mood') { await AU.browse(['tracks', 'playlists', 'albums'].includes(s.kind) ? s.kind : 'playlists', b.dataset.k); }
  else if (a === 'browse') await AU.browse(b.dataset.k, 'trending');
  else if (a === 'featured') { await AU.openFeatured(); }
  else if (a === 'try') { await AU.search(b.dataset.q, b.dataset.q === 'Nako Gold' ? 'artists' : 'tracks'); }
  else if (a === 'lib') { s.view = s.view === 'lib' ? 'results' : 'lib'; if (s.view === 'results' && !s.items.length) s.status = 'idle'; }
  else if (a === 'libtab') { s.lib.tab = b.dataset.k; s.lib.open = null; }
  else if (a === 'libback') s.lib.open = null;
  else if (a === 'openlist') s.lib.open = b.dataset.i;
  else if (a === 'newlist') { const r = G.audiusNewList(document.querySelector('[data-au-newlist]')?.value); if (!r.ok) toast(r.msg); else toast(`Created ${r.list.name}.`, 'good'); }
  else if (a === 'dellist') { const l = G.audiusLists().find(x => x.id === b.dataset.i); if (l && confirm(`Delete the playlist "${l.name}"?`)) G.audiusListDelete(l.id); }
  else if (a === 'rmlist') { G.audiusListRemove(s.lib.open, b.dataset.i); }
  else if (a === 'playfavs') { const f = G.audiusFavs(); if (f.length) { audiusPrep(); AU.playTracks(f, 'Favorites'); G.setAudiusLast(f[0]); } }
  else if (a === 'queuefavs') { const f = G.audiusFavs(); if (!AU.loaded()) { audiusPrep(); AU.playTracks(f, 'Favorites'); } else AU.enqueue(f, 'end'); toast(`Added ${f.length} tracks to the queue.`, 'good'); }
  else if (a === 'playlist' || a === 'queuelist') { const l = G.audiusLists().find(x => x.id === b.dataset.i); if (l?.tracks.length) { if (a === 'playlist' || !AU.loaded()) { audiusPrep(); AU.playTracks(l.tracks, l.name); } else { AU.enqueue(l.tracks, 'end'); toast(`Added ${l.tracks.length} tracks to the queue.`, 'good'); } } }
  else if (a === 'fav') { const t = find(b.dataset.i); if (t) { const r = G.audiusToggleFav(t); toast(r.ok ? (r.fav ? 'Added to favorites.' : 'Removed from favorites.') : r.msg, r.ok ? 'good' : ''); } }
  else if (a === 'more') { const t = find(b.dataset.i); if (t) openTrackMenu(t, b); return; }
  else if (a === 'clearq') AU.clearNext();
  else if (a === 'rmq') AU.removeAt(+b.dataset.i);
  else if (a === 'stop') { audiusStop(); G.setAudiusSource('game'); refreshMusicPad(); }
  else if (a === 'toggle') AU.toggle();
  else if (a === 'prev') AU.prev();
  else if (a === 'next') AU.next();
  else if (a === 'jump') AU.jump(+b.dataset.i);
  else if (a === 'artist') { const it = find(b.dataset.i); if (it) { s.view = 'results'; await AU.openArtist(it); } }
  else if (a === 'back') await AU.back();
  else if (a === 'play') { const it = find(b.dataset.i); if (it) { audiusStart({ ...it, kind: b.dataset.k || it.kind }); } }
}
function renderMusic() {
  const au = G.audiusOn(), door = !au && G.D.addons?.addons?.some(a => a.id === 'audius-music') ? `<p class="au-door">Want independent music? <button data-au="enable">Turn on Audius Music Player</button></p>` : '', 
 src = au && G.S.audius?.source === 'audius';
  const sw = au ? `<div class="au-source" role="tablist"><button data-mu="src" data-s="game" class="${src ? '' : 'on'}">🎼 Game Music</button><button data-mu="src" data-s="audius" class="${src ? 'on' : ''}">♫ Audius</button></div>` : '';
  return sw + (src ? audiusPane() : renderGameMusic() + door);
}
function renderGameMusic() {
  const cur = Music.current(), onG = G.S.music.on && G.S.audio.soundtrack !== false;
  const nowG = `<div class="au-now mu-now"><span class="au-art big"><img src="${esc(gameCover(cur))}" alt=""></span><span class="grow"><small class="mu-tag">NOW PLAYING</small><b>${esc(cur.name)}</b><small>CODEMARK Soundtrack \u00b7 ${esc(cur.collection || '')} \u00b7 ${onG ? 'playing' : 'paused'}</small></span></div>`;
  const S = G.S, m = S.music, t = Music.current(), tracks = G.D.music.tracks, B = S.bards, on = m.on && S.audio.soundtrack !== false;
  const bardsHtml = G.bardsOn() ? `<h3 class="section">Bards</h3><p>Music level ${G.skillLevel('music')}. Play duets with bards on the islands. The Ska Bard Guild in Port Marisol sells instruments.</p>
    <ul class="list">${G.D.bards.instruments.filter(i => S.inv[i.id] > 0).map(i => `<li class="row"><span class="grow"><b>${esc(i.name)}${B.instrument === i.id ? ' (in hand)' : ''}</b><small>${esc(i.blurb)}</small></span>${B.instrument === i.id ? '' : `<button data-inst="${i.id}">Use</button>`}</li>`).join('') || '<li class="row"><small>No instrument yet. You can still hum along.</small></li>'}</ul>
    <h3 class="section">Songs</h3>${B.songs.length ? `<ul class="list">${B.songs.map(id => { const so = G.D.bards.songs.find(x => x.id === id), act = G.songBuffLeft(); return `<li class="row"><span class="grow"><b>${esc(so.name)}</b><small>${esc(so.text)}${act && act.song.id === id ? ` · ${act.minutes} min left` : ''}</small></span><button data-song="${id}">Play</button></li>`; }).join('')}</ul>` : '<p class="empty">Play a good duet (70% or better) to learn songs.</p>'}` : '';
  return nowG + `<ul class="list"><li class="row"><span class="grow"><b>${esc(t.name)}</b><small>${esc(t.mood)} · ${on ? 'playing' : 'paused'}</small></span>
      <button data-mu="prev" aria-label="Previous track">Prev</button><button data-mu="toggle" class="primary">${on ? 'Pause' : 'Play'}</button><button data-mu="next" aria-label="Next track">Next</button></li></ul>
    <p><label><input type="checkbox" data-mu="auto" ${m.auto ? 'checked' : ''}> Follow the scene (town, road, night, sea)</label></p>
    <p><label>Volume <input type="range" min="0" max="100" value="${Math.round((m.volume ?? 1) * 100)}" data-mu="vol"></label></p>
    <h3 class="section">Tracks</h3><ul class="list">${tracks.map(x => `<li class="row au-row"><span class="au-art"><img src="${esc(gameCover(x))}" alt="" loading="lazy"></span><span class="grow"><b>${esc(x.name)}${x.id === t.id ? ' (now)' : ''}</b><small>${esc(x.mood)}</small></span><button data-mu="pick" data-id="${x.id}">Play</button></li>`).join('')}</ul>
    <h3 class="section">Regional sounds</h3><ul class="list">${(G.D.music.regions || []).map(r => `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>${esc(r.style)}</small></span><span class="${r.status === 'playing' ? 'r-badge' : 'tag-planned'}">${r.status === 'playing' ? 'Playing' : 'Planned'}</span></li>`).join('')}</ul>
    <p class="note">The soundtrack is made in your browser, so it costs no download. Turn it off any time in System > AddOns. Press ${esc(C.keyLabel(S.controls.keys.music) || 'the pad')} to pause.</p>${bardsHtml}`;
}
function bindMusic(body) {
  body.onkeydown = e => { if (e.key === 'Enter' && e.target.matches?.('[data-au-q]')) { e.preventDefault(); audiusAct({ dataset: { au: 'go' } }).then(renderSheet); } };
  body.onclick = e => {
    const au = e.target.closest('[data-au]'); if (au) { const run = audiusAct(au); if (au.dataset.au === 'enable') toast('Audius Music Player is on. Search in the Music tab.', 'good'); renderSheet(); run.then(renderSheet); return; }
    const sb = e.target.closest('[data-mu="src"]'); if (sb) { if (sb.dataset.s === 'game') audiusStop(); G.setAudiusSource(sb.dataset.s); renderSheet(); return; }
    const b = e.target.closest('[data-mu],[data-inst],[data-song]'); if (!b || b.dataset.mu === 'vol') return;
    if (b.dataset.inst) G.equipInstrument(b.dataset.inst);
    else if (b.dataset.song) { if (G.playSong(b.dataset.song)) toast(`Playing ${G.D.bards.songs.find(x => x.id === b.dataset.song).name}`, 'good'); }
    else { const a = b.dataset.mu; if (a === 'prev') Music.prev(); else if (a === 'next') Music.next(); else if (a === 'toggle') Music.toggle(); else if (a === 'pick') Music.pick(b.dataset.id); else if (a === 'auto') Music.setAuto(b.checked); }
    refreshMusicPad(); if (b.dataset.mu !== 'auto') renderSheet();
  };
  body.oninput = e => { const r = e.target.closest('[data-mu="vol"]'); if (r) { Music.setVolume(r.value / 100); AU.setVolume(r.value / 100); } const sk = e.target.closest('[data-au-seek]'); if (sk) { AU.seek(+sk.value); sk.style.setProperty('--p', (100 * sk.value / Math.max(1, sk.max)) + '%'); } };
}
// v0.21.8: the boatyard is one tab, shown at the pier and inside the Saltby Boathouse
function boatyardTab(shopId = 'saltby_boathouse', tier = '') {
  const list = () => G.boatsFor(shopId), cost = bt => [bt.price ? `${bt.price} gold` : '', ...Object.entries(bt.needs || {}).map(([k, n]) => `${n} ${G.item(k).name}`)].filter(Boolean).join(', ');
  return {
    id: 'yard', label: tier === 'shipyard' ? 'Shipyard' : 'Boatyard',
    render: () => `<p>${G.D.biz.shops[shopId]?.fleet ? (G.D.biz.shops[shopId].yardNote || 'Twelve unique pirate ships, sold nowhere else.') : 'Standard boats are sold in every boathouse. Boats marked <b>Local</b> are only sold here.'}</p><ul class="list">${list().map(bt => { const why = G.boatWhy(bt.id), own = G.S.boat.owned.includes(bt.id), use = G.activeBoat().id === bt.id;
      return `<li class="row"><span class="grow"><b>${esc(bt.name)}${bt.town ? (G.D.biz.shops[shopId]?.fleet ? '' : ' (Local)') : ''}${use ? ' (in use)' : ''}</b><small>${esc(bt.blurb)}${bt.perk?.text ? '<br><i>' + esc(bt.perk.text) + '</i>' : ''}<br>Speed x${bt.speed}${bt.reduce ? `, soaks ${Math.round(bt.reduce * 100)}% of hits` : ''}<br>${esc(cost(bt))}${!own && why ? '<br>' + esc(why) : ''}</small></span>
        ${own ? (use ? '' : `<button data-b="use" data-id="${bt.id}">Use</button>`) : `<button data-b="build" data-id="${bt.id}" ${why ? 'disabled' : ''}>${bt.price ? 'Buy' : 'Build'}</button>`}</li>`; }).join('')}</ul>${G.D.biz.shops[shopId]?.fittings ? `<h3 class="section">Ship fittings</h3><p>Fittings are fitted to every boat you sail. Joko does the work.</p><ul class="list">${G.fittingDefs().map(f => { const why = G.fitWhy(f.id), own = G.fitOwned(f.id); return `<li class="row"><span class="grow"><b>${esc(f.name)}${own ? ' (fitted)' : ''}</b><small>${esc(f.blurb)}<br>${[f.speed ? `Speed +${Math.round(f.speed * 100)}%` : '', f.reduce ? `Soaks ${Math.round(f.reduce * 100)}% more hits` : ''].filter(Boolean).join(', ')}<br>${esc([f.price ? f.price + ' gold' : '', ...Object.entries(f.needs || {}).map(([k, n]) => n + ' ' + G.item(k).name)].filter(Boolean).join(', '))}${!own && why ? '<br>' + esc(why) : ''}</small></span>${own ? '' : `<button data-b="fit" data-id="${f.id}" ${why ? 'disabled' : ''}>Fit</button>`}</li>`; }).join('')}</ul>` : ''}`,
    bind: body => body.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return;
      if (b.dataset.b === 'build' && G.buildBoat(b.dataset.id)) toast(`Got ${G.withThe(G.boatDef(b.dataset.id).name)}`, 'gold big'); else if (b.dataset.b === 'use') G.chooseBoat(b.dataset.id); else if (b.dataset.b === 'fit' && G.buyFitting(b.dataset.id)) toast(`Fitted: ${G.fittingDefs().find(f => f.id === b.dataset.id).name}`, 'gold big');
      renderSheet(); },
  };
}
export function openBoathouse(id) {
  const b = G.D.world.buildings.find(x => x.id === id), cfg = G.D.biz.shops[id], tab = boatyardTab(id);
  openSheet(b.name, [{ ...tab, render: () => `<p>${esc(cfg.keeper)}: “${esc(cfg.greeting)}”</p>` + tab.render() }]);
}
// The pier: fish, sail, or open the boatyard.
export function openDock(dock, api) {
  const rod = G.S.inv[G.D.items.fishing.rod] > 0;
  const tabs = [{
    id: 'pier', label: 'Pier',
    render: () => `<p><b>${dock.tier === 'shipyard' ? 'Regional shipyard' : 'Small pier'}.</b> ${dock.tier === 'shipyard' ? 'Set sail, take a ferry, hire a boat, use the boatyard, fish or swim.' : 'Set sail, fish, swim, and buy a basic boat.'}</p><p>${esc(G.D.boats.sailHint)}</p><ul class="list">
      <li class="row"><span class="grow"><b>Fish</b><small>${rod ? 'Cast from the pier. Keep pressing the action button.' : 'You need a fishing rod from Calderon\'s Fish Market.'}</small></span><button data-d="fish" ${rod ? '' : 'disabled'}>Fish</button></li>
      <li class="row"><span class="grow"><b>Swim</b><small>${api.canSwim && api.canSwim() ? 'Slip into the water here. Your companions wait on the pier.' : 'Step to the edge of the deck to swim.'}</small></span><button data-d="swim" ${api.canSwim && api.canSwim() ? '' : 'disabled'}>Swim</button></li>
      ${[].concat(dock.ferry?.to || []).map(tid => { const dd = (G.D.world.docks || []).find(x => x.id === tid); return `<li class="row"><span class="grow"><b>${esc(G.ferryLabelFor(dock, tid))}</b><small>To ${esc(dd?.name || 'the far pier')}. A flat ${G.ferryFareFor(dock, tid)} gold, no boat needed.${(() => { const z = dd?.launch && G.seaZoneAt(dd.launch[0], dd.launch[1]); return z ? ` Waters there: ${esc(z.name)}, ${esc(z.levelName.toLowerCase())}.` : ''; })()}</small></span><button data-d="ferry" data-to="${esc(tid)}" ${G.S.gold >= G.ferryFareFor(dock, tid) && !G.S.boat.using ? '' : 'disabled'}>Ride (${G.ferryFareFor(dock, tid)} G)</button></li>`; }).join('')}
      ${dock.rent ? G.rentalDefs().map(bt => { const mine = G.S.boat.rent?.id === bt.id; return `<li class="row"><span class="grow"><b>Rent: ${esc(bt.name)}</b><small>${esc(bt.blurb)}<br>Speed x${bt.speed}, soaks ${Math.round(bt.reduce * 100)}% of hits. ${esc(bt.perk?.text || '')}<br>${bt.fee} gold for one day.${mine ? ` Yours for another ${Math.ceil(G.rentLeft() / 60)} hours.` : ''}</small></span><button data-d="rent" data-id="${bt.id}" ${mine || G.S.boat.rent ? 'disabled' : ''}>Rent</button></li>`; }).join('') : ''}
      <li class="row"><span class="grow"><b>Sail</b><small>${esc(G.activeBoat().name)}: speed x${G.activeBoat().speed}${G.activeBoat().reduce ? `, soaks up ${Math.round(G.activeBoat().reduce * 100)}% of monster hits` : ''}</small></span><button data-d="sail" class="primary">Set sail</button></li></ul>
      <p class="note">Beware the sea: Foamies by day, a Sea Serpent after 6 pm, the Giant Kraken from 3 pm near the sunken ship. Past the old edge the far sea has more: sharks, rays, sawfish and worse. Mermaids are peaceful unless you strike them.</p>`,
    bind: body => body.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); if (b.dataset.d === 'fish') api.fish(); else if (b.dataset.d === 'swim') api.swim && api.swim(); else if (b.dataset.d === 'ferry') api.ferry(dock, b.dataset.to); else if (b.dataset.d === 'rent') { const r = G.rentBoat(b.dataset.id); toast(r.ok ? `${r.boat.name}: ${r.msg}` : r.msg, r.ok ? 'gold big' : ''); } else api.sail(dock); },
  }, boatyardTab(dock.yard ?? 'saltby_boathouse', dock.tier)];
  if (dock.shore) {   // from the shore: Sail, fish, and pick which boat you own to use. Building is done at a pier's boatyard.
    tabs.length = 1; const base = tabs[0];
    tabs[0] = { ...base, id: 'pier', label: 'Boat', render: () => base.render() + `<h3 class="section">Your boats</h3><ul class="list">${G.boatDefs().filter(bt => G.S.boat.owned.includes(bt.id)).map(bt => `<li class="row"><span class="grow"><b>${esc(bt.name)}${G.activeBoat().id === bt.id ? ' (in use)' : ''}</b><small>${esc(bt.blurb)}${bt.perk?.text ? '<br><i>' + esc(bt.perk.text) + '</i>' : ''}</small></span>${G.activeBoat().id === bt.id ? '' : `<button data-b="use" data-id="${bt.id}">Use</button>`}</li>`).join('')}</ul><p class="note">To build a bigger boat, visit the Boathouse next to the Saltby pier.</p>`,
      bind: body => body.onclick = e => { const u = e.target.closest('[data-b]'); if (u) { G.chooseBoat(u.dataset.id); return renderSheet(); } const b = e.target.closest('[data-d]'); if (!b) return; closeSheet(); if (b.dataset.d === 'swim') { api.swim && api.swim(); return; } if (b.dataset.d === 'fish') api.fish(); else api.sail(dock); } };
  }
  openSheet(dock.name, tabs, 'pier');
}
// A bard: chat (their own lines, traits and Kraken fear) and the duet.
export function openBard(id) {
  const bd = G.bardDef(id), n = G.npcInfo(id), talk = G.D.bards.talk[id]; let li = 0;
  openSheet(n.name, [{
    id: 'chat', label: 'Chat',
    render: () => { const night = G.hourNow() >= 15 || G.hourNow() < 6;
      return `<p><b>${esc(n.role)}</b> · ${esc(n.where)}</p><p>“${esc(talk.lines[li % talk.lines.length])}”</p>${night && G.S.sea.krakenSeen ? `<p class="note">“${esc(talk.fear)}”</p>` : ''}
        <ul class="list"><li class="row"><span class="grow"><b>Style</b><small>${esc(bd.tempo)} tempo (${bd.bpm} bpm) · plays ${esc(bd.instrument)} · ${esc(bd.mood)}</small></span></li>
        <li class="row"><span class="grow"><b>Nerve</b><small>${'●'.repeat(bd.courage)}${'○'.repeat(5 - bd.courage)} around the Kraken</small></span></li>
        <li class="row"><span class="grow"><b>Quirk</b><small>${esc(bd.quirk)}</small></span></li></ul><p><button data-c="next">Say something else</button></p>`; },
    bind: body => body.onclick = e => { if (e.target.closest('[data-c]')) { li++; renderSheet(); } },
  }, ...(G.bardsOn() || bd.always ? [{
    id: 'duet', label: 'Duet',
    render: () => { const su = G.duetSetup(id), ready = G.bardReady(id), best = G.S.bards.best[id];
      return `<p>Play off-beat with ${esc(n.name.split(' ')[0])}. Tap Skank (or Space) when the needle crosses a marker.</p><ul class="list">
        <li class="row"><span class="grow"><b>Tempo</b><small>${su.bpm} bpm · groove window ${su.windowMs} ms</small></span></li>
        <li class="row"><span class="grow"><b>Instrument</b><small>${su.instrument ? esc(su.instrument.name) : 'None. You hum along (smaller tips).'}</small></span></li>
        ${best ? `<li class="row"><span class="grow"><b>Best score</b><small>${best}%</small></span></li>` : ''}</ul>
        <div id="duetArea"><p><button class="primary" id="duetGo" ${ready ? '' : 'disabled'}>${ready ? 'Start duet' : 'They need a break (come back later)'}</button></p></div>`; },
    bind: body => { body.onclick = e => { if (e.target.closest('#duetGo')) startDuet(id, body.querySelector('#duetArea')); }; },
  }] : [])]);
}
let duet = null;
function startDuet(id, area) {
  const su = G.duetSetup(id), beat = 60000 / su.bpm, N = su.beats, dur = N * beat, lead = 1200;
  const marks = Array.from({ length: N }, (_, i) => ({ t: lead + i * beat + beat / 2, hit: null }));
  area.innerHTML = `<div class="duet-lane" style="position:relative;height:46px;background:#0d1310;border:1px solid #ffffff22;border-radius:10px;overflow:hidden;margin:8px 0">
    ${marks.map((m, i) => `<i data-m="${i}" style="position:absolute;top:8px;left:${(m.t / (lead + dur)) * 100}%;width:14px;height:30px;margin-left:-7px;border-radius:7px;background:#ffd36a;opacity:.85"></i>`).join('')}
    <b id="duetNeedle" style="position:absolute;top:0;bottom:0;left:0;width:3px;background:#fff"></b></div>
    <p><button class="primary" id="duetHit" style="width:100%;padding:16px;font-size:1.1em">Skank!</button></p><p id="duetMsg" class="note">Get ready...</p>`;
  const t0 = performance.now(); let done = false, perfect = 0, good = 0;
  const hit = () => {
    if (done) return; const now = performance.now() - t0; Music.blip(660, 0.05);
    let best = null, bd = 1e9; for (const m of marks) if (m.hit === null && Math.abs(m.t - now) < bd) { bd = Math.abs(m.t - now); best = m; }
    if (!best || bd > su.windowMs * 1.6) { $('duetMsg').textContent = 'Off the groove'; return; }
    best.hit = bd <= su.windowMs * 0.4 ? 'perfect' : bd <= su.windowMs ? 'good' : 'miss';
    const el = area.querySelector(`[data-m="${marks.indexOf(best)}"]`); if (el) el.style.background = best.hit === 'perfect' ? '#7be07b' : best.hit === 'good' ? '#9fd8ee' : '#e0574a';
    if (best.hit === 'perfect') perfect++; else if (best.hit === 'good') good++;
    $('duetMsg').textContent = best.hit === 'perfect' ? 'Perfect!' : best.hit === 'good' ? 'Good' : 'Late';
  };
  const key = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); if (e.type === 'keydown' && !e.repeat) hit(); } };
  const tick = () => {
    if (done) return; const now = performance.now() - t0;
    const nd = $('duetNeedle'); if (!nd) { stop(); return; }
    nd.style.left = Math.min(100, now / (lead + dur) * 100) + '%';
    if (now >= lead + dur + su.windowMs) { finish(); return; }
    duet.raf = requestAnimationFrame(tick);
  };
  const stop = () => { done = true; cancelAnimationFrame(duet?.raf); document.removeEventListener('keydown', key, true); document.removeEventListener('keyup', key, true); };
  const finish = () => {
    stop(); const r = G.finishDuet(id, perfect, good, N); refreshHud();
    area.innerHTML = `<h3 class="section">${Math.round(r.score * 100)}%</h3><p>${perfect} perfect, ${good} good, ${N - perfect - good} missed. Tips: ${r.tips} gold.${r.gain ? ` +${r.gain} ♥` : ''}</p>${r.learned ? `<p class="note">${esc(G.npcInfo(id).name.split(' ')[0])} taught you a song: <b>${esc(r.learned.name)}</b>. Play it from Hero > Music.</p>` : ''}<p><button id="duetDone">Done</button></p>`;
    area.querySelector('#duetDone').onclick = () => renderSheet();
  };
  area.querySelector('#duetHit').onpointerdown = e => { e.preventDefault(); hit(); };
  document.addEventListener('keydown', key, true); document.addEventListener('keyup', key, true);
  duet = { raf: requestAnimationFrame(tick) };
}
// The Ska Bard Guild's Stage tab: instruments for sale.
function stageTab() {
  return { id: 'stage', label: 'Instruments', render: () => `<p>Maribel keeps the instruments on the back wall. Members only.</p><ul class="list">${G.D.bards.instruments.map(i => { const own = G.S.inv[i.id] > 0, why = own ? '' : G.S.guilds.ska_bards ? (G.skillLevel('music') < i.level ? `Music level ${i.level}` : G.S.gold < i.price ? `${i.price} gold` : '') : 'Members only';
      return `<li class="row"><span class="grow"><b>${esc(i.name)}</b><small>${esc(i.blurb)} · ${i.price} gold${i.level > 1 ? ` · Music ${i.level}` : ''}</small></span>${own ? '<span class="num">Owned</span>' : `<button data-ins="${i.id}" ${why ? 'disabled' : ''}>${why ? esc(why) : 'Buy'}</button>`}</li>`; }).join('')}</ul>`,
    bind: body => body.onclick = e => { const b = e.target.closest('[data-ins]'); if (b) { const w = G.buyInstrument(b.dataset.ins); if (w) toast(w); else { toast('Bought ' + G.instrumentDef(b.dataset.ins).name, 'good'); refreshHud(); } renderSheet(); } } };
}

// ---- v0.20.1: Business menu: daily profit books and per-business reports ----
const signed = n => (n >= 0 ? '+' : '') + n;
export function ledgerText(l, what) {   // profit is what you sold minus the goods used; restocking is stock bought for tomorrow
  const sold = l.made ? `sold ${l.made} ${what} for ${l.revenue}` : 'nothing sold yet';
  const used = l.cost ? `, goods used ${l.cost}` : '', cut = l.cut ? `, manager's cut ${l.cut}` : '';
  const stock = l.restock ? ` Stocked ${l.restock} gold of goods for tomorrow${l.made ? '' : ' (opening stock, not a loss)'}.` : '';
  return `Day ${l.day}: ${sold}${used}${cut}. Profit ${signed(l.keep)} gold.${stock}`;
}
const bizOn = () => !!(G.S.owns.brewery || G.ownedVentures().length || G.bizReports().length || G.S.books?.days?.length);
function renderBooks() {
  const days = G.S.books?.days || [], d = days[days.length - 1];
  if (!d) return '<p class="empty">No books yet. Your businesses report once a day, at dawn: a manager (or steward) sells the goods and the day\'s profit is written here. Backed investments and stalls show up too.</p>';
  const row = l => `<tr><td>${esc(l.name)}</td><td>${l.kind === 'wages' ? '' : l.kind === 'business' ? l.revenue : l.revenue}</td><td>${l.cost ? '-' + l.cost : ''}${l.cut ? ' / -' + l.cut : ''}</td><td><b>${signed(l.profit)}</b></td></tr>`;
  const hist = days.slice().reverse().slice(0, 7).map(x => `<li class="row"><span class="grow"><b>Day ${x.day}</b><small>${x.lines.filter(l => l.kind !== 'wages').map(l => esc(l.name) + ' ' + signed(l.profit)).join(' · ')}${x.wages ? ' · staff wages -' + x.wages : ''}</small></span><span class="num">${signed(x.net)}</span></li>`).join('');
  const week = days.slice(-7), avg = Math.round(week.reduce((a, x) => a + x.net, 0) / week.length);
  return `<h3 class="section">Day ${d.day}</h3><table class="books"><thead><tr><th>Business</th><th>Sold for</th><th>Goods / cut</th><th>Profit</th></tr></thead><tbody>${[...d.lines].sort((x, y) => (x.kind === 'wages') - (y.kind === 'wages')).map(row).join('')}</tbody></table>
    <p><b>Net ${signed(d.net)} gold</b> (businesses ${signed(d.total)}${d.wages ? `, staff wages -${d.wages}` : ''}). Profit is what you sold minus the goods used. Stock bought for tomorrow is cash out now and is not counted as a loss.</p>
    <h3 class="section">Recent days (average ${signed(avg)} a day)</h3><ul class="list">${hist}</ul>`;
}
// v0.37.4: Golden Society estates. Property directory, ledger, banner, shop, sleep and assign.
function estateCard(c) {
  const bn = G.estateBanners(), cur = bn.find(b => b.id === c.banner) || bn[0], near = G.estateNear(c.id);
  const party = G.partyIds(), led = c.ledger.slice(-7).reverse().map(l => `<li><span>Day ${l.day}</span><b>+${l.gold}</b><small>${l.customers} customers</small></li>`).join('');
  const waiting = Object.entries(G.S.followers.waiting).filter(([, d]) => d === 'estate:' + c.id).map(([f]) => G.npcInfo(f)?.name).filter(Boolean);
  return `<section class="estate" style="border-left:6px solid ${esc(cur.color)}"><h3 class="section">${esc(c.estate)}</h3>
    <p class="note">Managed by ${esc(c.manager)} · Kingdom ${c.kingdom} · <b>Operating</b><br>${esc(c.text)}</p>
    <ul class="list">
      <li class="row"><span class="grow"><b>Today</b><small>${c.today.day ? `${c.today.customers} customers` : 'The first report arrives at dawn'} · pays ${c.range[0]} to ${c.range[1]} a day</small></span><span class="num">${c.today.day ? '+' + c.today.gold : '0'}</span></li>
      <li class="row"><span class="grow"><b>Lifetime earnings</b><small>${c.customers} customers served in all</small></span><span class="num">${c.lifetime}</span></li>
      <li class="row"><span class="grow"><b>Private bedroom</b><small>${near ? 'Sleep until morning or rest for an hour. You wake fully healed.' : 'Travel to this estate\'s town to use the bed.'}</small></span><button data-esleep="1" ${near ? '' : 'disabled'}>Sleep</button><button class="ghost" data-erest="1" ${near ? '' : 'disabled'}>Rest</button></li>
      <li class="row"><span class="grow"><b>Visit shop</b><small>${esc(c.wareName)}, exclusive to this estate</small></span><button data-ebuy="${c.id}" ${G.S.gold >= c.price ? '' : 'disabled'}>${c.price} gold</button></li>
      <li class="row"><span class="grow"><b>Assign followers</b><small>${waiting.length ? 'Waiting here: ' + esc(waiting.join(', ')) : 'Send a traveling follower to wait here.'}</small>${party.length ? `<select data-eassign="${c.id}" aria-label="Follower to send">${party.map(f => `<option value="${f}">${esc(G.npcInfo(f)?.name || f)}</option>`).join('')}</select>` : ''}</span>${party.length ? `<button data-esend="${c.id}">Send</button>` : ''}</li>
      <li class="row"><span class="grow"><b>Banner</b><small>${esc(cur.name)}</small></span><select data-ebanner="${c.id}" aria-label="Banner color">${bn.map(b => `<option value="${b.id}" ${b.id === c.banner ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></li>
    </ul>
    <details><summary>Business ledger${c.ledger.length ? ` (last ${c.ledger.length} day${c.ledger.length > 1 ? 's' : ''})` : ''}</summary><ul class="ledger">${led || '<li>No days recorded yet.</li>'}</ul></details></section>`;
}
let estSel = null;                                            // v0.38.18: the estate shown on the Estates page
function renderEstates() {
  const all = G.estateList(), cs = G.estateCards(), per = cs.reduce((a, c) => a + (c.range[0] + c.range[1]) / 2, 0), life = cs.reduce((a, c) => a + c.lifetime, 0);
  if (!estSel || !all.some(e => e.id === estSel)) estSel = (all.find(e => e.owned) || all[0]).id;
  const cur = all.find(e => e.id === estSel), card = cs.find(c => c.id === estSel);
  const opts = all.map(e => `<option value="${esc(e.id)}" ${e.id === estSel ? 'selected' : ''}>${esc(e.estate)} · Kingdom ${e.kingdom}${e.owned ? '' : ' (not yet yours)'}</option>`).join('');
  const body = card ? estateCard(card) : `<section class="estate"><h3 class="section">${esc(cur.estate)}</h3><p class="note">Kingdom ${cur.kingdom} · home of ${esc(cur.owner)} · pays ${cur.range[0]} to ${cur.range[1]} gold a day once it is yours.<br>${esc(cur.text)}${cur.country ? `<br>Built as ${esc(cur.country)}.` : ''}</p><p class="empty">${esc(cur.owner)} hands you the deed when they join you. Find them in their home town.</p></section>`;
  return `<p class="note"><b>Property directory</b>: ${cs.length} of ${all.length} estates. ${cs.length ? `They earn about ${Math.round(per)} gold a day together (${life} so far), even while their owners travel. The morning commerce report lands in your Log and Daily Profits.` : 'Golden Society members give you the deed to their estate when they join you.'}</p>
  <label class="row"><span class="grow"><b>Estate</b></span><select data-estsel aria-label="Choose an estate">${opts}</select></label>${body}`;
}
function bindEstates(body) {
  body.onchange = e => { const sel = e.target.closest('[data-estsel]'); if (sel) { estSel = sel.value; renderSheet(); return; } const b = e.target.closest('[data-ebanner]'); if (b) { G.estateBanner(b.dataset.ebanner, b.value); renderSheet(); } };
  body.onclick = e => {
    const q = a => e.target.closest(`[data-${a}]`)?.dataset[a];
    if (q('esleep')) { closeSheet(); UI.handlers.onSleep(true); }
    else if (q('erest')) { closeSheet(); UI.handlers.onSleep(false); }
    else if (q('ebuy')) { const r = G.estateBuy(q('ebuy')); toast(r.msg, r.ok ? 'gold' : ''); refreshHud(); renderSheet(); }
    else if (q('esend')) { const id = q('esend'), sel = body.querySelector(`[data-eassign="${id}"]`); if (sel && G.sendToProperty(sel.value, 'estate:' + id)) { toast(`${G.npcInfo(sel.value).name} will wait at ${G.estateDef(id).estate}.`, 'good'); renderSheet(); } }
  };
}
function renderReports() {
  const rs = G.bizReports(); if (!rs.length) return '<p class="empty">You do not own any business yet. Deeds are sold at shops across the frontier.</p>';
  const one = r => {
    const lastTxt = r.last ? `Last report: sold for ${r.last.revenue}, goods ${r.last.cost}${r.last.cut ? `, cut ${r.last.cut}` : ''}, profit ${signed(r.last.profit)}.` : 'No report yet (the first arrives at dawn).';
    const avgTxt = r.avg === null ? '' : ` Average profit over recent days: ${signed(r.avg)} a day.`;
    if (r.kind === 'business') return `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>Turns ${esc(r.needs)} into ${esc(r.makes)}. A batch costs ${r.cost} gold of goods and sells for about ${r.value} (margin ${signed(r.margin)}, ${signed(r.pct)}%).<br>${r.batches ? `Up to ${r.batches} batches a day${r.capacity ? ', holds ' + r.capacity : ''}. ` : ''}${r.manager ? 'Manager hired' : 'No manager yet: it does not sell while you are away'}${r.staffMax ? ` · staff ${r.staff}/${r.staffMax}` : ''}.<br>Shelves: ${esc(r.stock)} · ready: ${esc(r.ready)}.<br>${esc(lastTxt + avgTxt)}</small></span></li>`;
    return `<li class="row"><span class="grow"><b>${esc(r.name)}</b><small>${r.kind === 'investment' ? 'An investment: it sends' : 'A stall: it earns'} ${r.daily} gold every dawn.<br>${esc(lastTxt + avgTxt)}</small></span></li>`;
  };
  const sec = (title, kind) => { const l = rs.filter(r => r.kind === kind); return l.length ? `<h3 class="section">${title}</h3><ul class="list">${l.map(one).join('')}</ul>` : ''; };
  return sec('Shops and workshops', 'business') + sec('Stalls on your land', 'stall') + sec('Investments', 'investment');
}

// ---------- v0.21.7 The Three Brothers: the garage and the Vehicle menu ----------
function vehPic(model, color, w = 84) {                         // v0.38.19: a small picture of the model in its paint, drawn from the game's own art
  try { const sc = window.CODEMARK_GAME?.()?.scene?.scenes?.find(x => x.slimes); const url = sc && model ? vehiclePreview(sc, model, color) : ''; return url ? `<img src="${url}" alt="" width="${w}" style="image-rendering:pixelated;flex:none;margin-right:.6em">` : ''; } catch { return ''; }
}
function vehDot(c) { return `<span style="display:inline-block;width:.8em;height:.8em;border-radius:50%;background:${esc(c)};margin-right:.4em;border:1px solid rgba(255,255,255,.35)"></span>`; }
export function openVehicleShop(id) {
  const b = G.D.world.buildings.find(x => x.id === id), V = G.VEH();
  openSheet(b.name, [{
    id: 'garage', label: 'Garage',
    render: () => {
      const S = G.S, owned = new Set(G.vehOwned().map(v => v.model));
      const group = t => `<h3 class="section">${esc(t.icon)} ${esc(t.name)}s <small>${t.speed}x speed${t.reduce ? ', soaks ' + Math.round(t.reduce * 100) + '% of mob damage' : ''}</small></h3><p class="note">${esc(t.perk)}</p><ul class="list">${V.models.filter(m => m.type === t.id).map(m => `<li class="row">${vehPic(m.id, m.color)}<span class="grow"><b>${vehDot(m.color)}${esc(m.name)}</b><small>${esc(m.note)}${owned.has(m.id) ? ' · you own one' : ''}</small></span><button data-vbuy="${m.id}" ${S.gold >= m.price ? '' : 'disabled'}>${m.price} gold</button></li>`).join('')}</ul>`;
      return `<p>${esc(V.lines.greeting)}</p><p class="note">${esc(V.lines.fear)}</p>
        ${V.types.map(group).join('')}
        <p class="note">Every sale earns the garage a ${Math.round((V.shop.margin || 0.25) * 100)}% margin. Your sales so far: ${S.vehicles.sales}, worth ${S.vehicles.profit} gold of profit to the brothers. ${G.hasThumbDrive() ? "You carry Alex's Thumb Drive 99." : "Your first vehicle comes with Alex's Thumb Drive 99, free."}</p><p class="note" id="vsNote"></p>`;
    },
    bind: body => { body.onclick = e => { const bt = e.target.closest('[data-vbuy]'); if (!bt) return; const r = G.vehBuy(bt.dataset.vbuy); renderSheet(); const n = $('vsNote'); if (n) n.textContent = r.msg; if (r.ok) toast(r.first ? "Alex's Thumb Drive 99 is yours" : 'Vehicle bought', 'good'); refreshHud(); }; },
  }]);
}
function renderVehicle() {
  const S = G.S, V = G.VEH(), own = G.vehOwned(), act = S.vehicles.riding ? S.vehicles.active : null;
  const card = v => {
    const t = G.vehType(v.type), here = act === v.uid, drive = v.spot === 'drive';
    return `<li class="row" style="display:block"><div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">${vehPic(v.model, v.color, 96)}<b>${vehDot(v.color)}${esc(v.name)}</b><small>${esc(t.name)} · ${t.speed}x · ${esc(G.vehPlace(v))}</small></div>
      <form data-vn="${v.uid}" style="display:flex;gap:.4rem;margin:.5rem 0"><input class="r-input" style="flex:1;min-width:0" maxlength="16" value="${esc(v.name)}" aria-label="Name"> <button type="submit" style="flex:none">Name</button></form>
      <div style="display:flex;flex-wrap:wrap;gap:.4rem;margin:.2rem 0 .6rem">${V.palette.map(c => `<button type="button" data-vc="${v.uid}:${c.color}" aria-label="${esc(c.name)}" title="${esc(c.name)}" style="flex:none;width:28px;height:28px;min-width:0;min-height:0;padding:0;border-radius:50%;background:${c.color};border:2px solid ${c.color.toLowerCase() === v.color.toLowerCase() ? '#fff' : 'rgba(255,255,255,.25)'}"></button>`).join('')}</div>
      <div style="display:flex;gap:.4rem;flex-wrap:wrap">
        ${here ? `<button data-va="off:${v.uid}">Get off</button>` : `<button data-va="ride:${v.uid}">Ride</button>`}
        ${drive ? `<button data-va="out:${v.uid}">Bring out</button>` : `<button data-va="park:${v.uid}">Park here</button>${S.vehicles.drive ? `<button data-va="store:${v.uid}">Store</button>` : ''}`}</div></li>`;
  };
  const sec = t => { const l = own.filter(v => v.type === t.id); return l.length ? `<h3 class="section">${esc(t.icon)} ${esc(t.name)}s</h3><ul class="list">${l.map(card).join('')}</ul>` : ''; };
  return `<p>Pick what to ride, give it a name and a colour. You can park one within ${V.shop.homeRadius || 10} tiles of your own land${S.vehicles.drive ? ", or keep it in Alex's Thumb Drive 99 (" + G.vehStoredCount() + ' stored)' : ''}. ${S.vehicles.riding ? 'You are riding now.' : ''}</p>
    ${V.types.map(sec).join('')}<p class="note">${esc(V.lines.driveNote)} The Vehicle button on screen is in Settings. Walk away from a parked vehicle and it stays where you left it.</p><p class="note" id="vhNote"></p>`;
}
function bindVehicle(body) {
  const done = r => { renderSheet(); const n = $('vhNote'); if (n && r) n.textContent = r.msg; refreshHud(); };
  body.onclick = e => {
    const c = e.target.closest('[data-vc]'); if (c) { const [uid, col] = c.dataset.vc.split(':'); G.vehRecolor(+uid, col); return done(); }
    const b = e.target.closest('[data-va]'); if (!b) return; const [a, uid] = b.dataset.va.split(':'); const id = +uid;
    if (a === 'ride') return done(G.vehRide(id));
    if (a === 'off') return done(G.vehDismount()); if (a === 'park') return done(G.vehPark(id)); if (a === 'store') return done(G.vehStore(id)); if (a === 'out') return done(G.vehBringOut(id));
  };
  body.onsubmit = e => { e.preventDefault(); const f = e.target.closest('[data-vn]'); if (f && G.vehRename(+f.dataset.vn, f.querySelector('input').value)) toast('Renamed.', 'good'); done(); };
}

// v0.36.14: a big victory banner (title and a line under it) that fades on its own
export function banner(title, sub) {
  const b = document.createElement('div'); b.className = 'victory-banner'; b.innerHTML = `<div class="vb-title">${esc(title)}</div>${sub ? `<div class="vb-sub">${esc(sub)}</div>` : ''}`;
  document.body.appendChild(b); setTimeout(() => b.classList.add('out'), 2600); setTimeout(() => b.remove(), 3600);
}

function renderDifficulty(){
 const mode=G.difficultyMode(), locked=UI.handlers.combatLocked?.()||false;
 const choices=[['normal','Normal',1,'The original CODEMARK experience.'],['hard','Hard',2,'Enemies inflict twice their normal damage.'],['extreme','Extreme',4,'Enemies inflict four times their normal damage. Prepare carefully.']];
 return '<h3 class="section">Combat difficulty</h3><p>Choose your challenge. Enemy health, rewards and story access stay unchanged. Enemy Intelligence is independent in AddOns.</p>'+choices.map(([id,label,m,desc])=>'<div class="addon-card"><div><h3>'+label+' · '+m+'× damage</h3><p>'+desc+'</p></div><label class="addon-toggle"><input type="radio" name="combat-difficulty" data-difficulty="'+id+'" '+(mode===id?'checked ':'')+(locked?'disabled':'')+'><span>'+(mode===id?'Active':'Select')+'</span></label></div>').join('')+'<p class="note">'+(locked?'Combat in progress. Finish the encounter or move to safety before changing modes.':'Change modes any time outside combat. Settings are saved in your Packet.')+'</p><p>Enemy Intelligence: '+(G.intelligenceOn()?'On':'Off')+'</p><button data-difficulty-addons>Open AddOns</button>';
}
function bindDifficulty(body){
 body.onchange=e=>{const mode=e.target.dataset.difficulty;if(!mode)return;if(!G.setDifficulty(mode,UI.handlers.combatLocked?.()))toast('Finish combat before changing difficulty.');else toast('Difficulty: '+mode);renderSheet();};
 body.querySelector('[data-difficulty-addons]')?.addEventListener('click',()=>openMenu('addons'));
}
