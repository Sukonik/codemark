// Game state + rules that don't depend on rendering.
// The whole save is one plain object, which is also the Packet format.

export const SAVE_KEY = 'codemark.save.v1';
export const PACKET_KIND = 'codemark-packet';

export let D = null;       // loaded data
export let S = null;       // current state
const listeners = new Set();

export function setData(d) { D = d; }
export function setState(s) { S = migrate(s); emit('load'); }
export function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function emit(type, info) { for (const fn of listeners) fn(type, info); }

// Every state field and its default lives here, and only here. Older saves get any
// missing field filled in on load (see migrate), so adding a field is one line below.
function defaults() {
  const [sx, sy] = D.world.spawn;
  return {
    hp: 20, maxHp: 20, gold: 20,
    inv: {},
    skills: Object.fromEntries(D.skills.skills.map(s => [s.id, 0])),
    time: { day: 1, min: 8 * 60 },
    pos: { x: sx * 32 + 16, y: sy * 32 + 16 },
    owns: {},
    biz: { brewery: { grain: 0, ale: 0, progress: 0, upgrades: [], manager: false, staff: 0, ledger: null } },
    quests: {},
    stats: { sold: {}, kills: {}, earned: 0 },
    deeds: [],
    tips: {},
    familiar: { name: D.familiar.name, form: 'orb' },
  };
}
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function fill(target, def) {
  for (const k of Object.keys(def)) {
    if (target[k] === undefined) target[k] = structuredClone(def[k]);
    else if (isObj(def[k]) && isObj(target[k])) fill(target[k], def[k]);
  }
}
// Steps for changes defaults can't express (renames, reshaping, converting values).
// Append only, never edit or reorder: entry i upgrades a save from rev i to rev i+1.
const MIGRATIONS = [
  // s => { s.owns.brewery = s.owns.oldBrewery; delete s.owns.oldBrewery; },
];
export function migrate(s) {
  fill(s, defaults());
  if (!s.crest.marks) s.crest.marks = [];
  for (let r = s.rev || 0; r < MIGRATIONS.length; r++) MIGRATIONS[r](s);
  s.rev = MIGRATIONS.length;
  return s;
}

export function newState(house, hero, crest) {
  return { v: 1, rev: MIGRATIONS.length, house, hero, crest: { ...crest, marks: [] }, ...defaults() };
}

// ---------- skills ----------
export function xpFor(level) { return Math.floor(40 * Math.pow(level - 1, 1.7)); }
export function levelOf(xp) {
  const max = D.skills.maxLevel; let l = 1;
  while (l < max && xp >= xpFor(l + 1)) l++;
  return l;
}
export function skillLevel(id) { return levelOf(S.skills[id] || 0); }
export function addXp(id, amt) {
  const before = skillLevel(id);
  S.skills[id] = (S.skills[id] || 0) + amt;
  const after = skillLevel(id);
  emit('xp', { id, amt });
  if (after > before) emit('levelup', { id, level: after });
  checkDeeds();
}

// ---------- inventory & money ----------
export const item = id => D.items.items.find(i => i.id === id);
export function give(id, n = 1) { S.inv[id] = (S.inv[id] || 0) + n; emit('inv'); }
export function take(id, n = 1) {
  if ((S.inv[id] || 0) < n) return false;
  S.inv[id] -= n; if (!S.inv[id]) delete S.inv[id]; emit('inv'); return true;
}
export function spend(g) { if (S.gold < g) return false; S.gold -= g; emit('gold'); return true; }
export function priceFor(id) {
  const bonus = 1 + 0.03 * (skillLevel('commerce') - 1);
  return Math.max(1, Math.round(item(id).value * bonus));
}
export function sell(id, n) {
  n = Math.min(n, S.inv[id] || 0); if (!n) return 0;
  const g = priceFor(id) * n;
  take(id, n); S.gold += g;
  S.stats.sold[id] = (S.stats.sold[id] || 0) + n; S.stats.earned += g;
  emit('gold'); addXp('commerce', g * 2);
  return g;
}

// ---------- time ----------
export function isNight(min = S.time.min) { return min >= 20 * 60 || min < 5 * 60; }
export function darkness(min = S.time.min) {
  const h = min / 60;
  if (h >= 21 || h < 4.5) return 1;
  if (h >= 18.5) return (h - 18.5) / 2.5;     // dusk
  if (h < 7) return 1 - (h - 4.5) / 2.5;       // dawn
  return 0;
}
export function clock() {
  const h = Math.floor(S.time.min / 60), m = Math.floor(S.time.min % 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
// Advance game minutes; runs business production in the same step so
// sleeping or long absences pay out exactly what was produced.
export function advance(minutes) {
  while (minutes > 0) {
    const step = Math.min(minutes, 5);
    minutes -= step;
    const before = S.time.min;
    S.time.min += step;
    if (S.time.min >= 1440) { S.time.min -= 1440; S.time.day++; emit('day'); }
    if (before < 360 && S.time.min >= 360) dawn();
    produce(step);
  }
}

// ---------- brewery ----------
export function produce(minutes) {
  if (!S.owns.brewery) return;
  const b = S.biz.brewery, cfg = D.biz.brewery;
  const vats = b.upgrades.includes('vats') ? 2 : 1;
  const need = cfg.input.grain;
  if (b.grain < need || b.ale >= cfg.capacity) { b.progress = 0; return; }
  b.progress += minutes * vats;
  while (b.progress >= cfg.minutesPerBatch && b.grain >= need && b.ale < cfg.capacity) {
    b.progress -= cfg.minutesPerBatch;
    b.grain -= need; b.ale += cfg.output.ale;
    addXp('brewing', cfg.ownerXp);
    emit('brewed');
  }
}
// A manager runs the brewery each dawn: sells the cellar at market price, restocks
// grain for the day, and keeps a cut of the profit. Staff raise the sale price.
function runManager(b) {
  const cfg = D.biz.brewery, m = cfg.manager, st = cfg.staff;
  const staff = Math.min(b.staff || 0, st.max);
  const made = b.ale, unit = item('ale').value * (1 + st.bonusPct / 100 * staff);
  const revenue = Math.round(made * unit);
  b.ale = 0;
  if (made) S.stats.sold.ale = (S.stats.sold.ale || 0) + made;
  const vats = b.upgrades.includes('vats') ? 2 : 1, price = item('grain').value;
  const want = cfg.input.grain * m.batchesPerDay * vats;
  const buy = Math.min(Math.max(0, want - b.grain), Math.floor((S.gold + revenue) / price));
  const cost = buy * price; b.grain += buy;
  const net = revenue - cost, cut = net > 0 ? Math.round(net * m.cutPct / 100) : 0, keep = net - cut;
  S.gold += keep; S.stats.earned += Math.max(0, revenue - cut);
  if (!made && !buy) return;
  b.ledger = { day: S.time.day, made, revenue, cost, cut, keep };
  emit('manager', b.ledger); emit('gold'); checkDeeds();
}
function dawn() {
  const b = S.biz.brewery;
  if (S.owns.brewery && b.manager) return runManager(b);
  if (S.owns.brewery && b.upgrades.includes('contract') && b.ale > 0) {
    const g = b.ale * 6;
    S.stats.sold.ale = (S.stats.sold.ale || 0) + b.ale;
    S.stats.earned += g; S.gold += g;
    emit('contract', { ale: b.ale, gold: g });
    b.ale = 0;
    emit('gold'); checkDeeds();
  }
}

// ---------- conditions, deeds, quests ----------
export function met(c) {
  switch (c.type) {
    case 'anySkill': return Object.keys(S.skills).some(k => skillLevel(k) >= c.level);
    case 'skill': return skillLevel(c.skill) >= c.level;
    case 'day': return S.time.day >= c.day;
    case 'owns': return !!S.owns[c.id];
    case 'sold': return (S.stats.sold[c.item] || 0) >= c.count;
    case 'kills': return (S.stats.kills[c.enemy] || 0) >= c.count;
    case 'quest': return !!S.quests[c.id]?.done;
  }
  return false;
}
export function checkDeeds() {
  if (!S) return;
  for (const d of D.crest.deeds) {
    if (S.deeds.includes(d.id) || !met(d.when)) continue;
    S.deeds.push(d.id);
    S.crest.marks.push(d.mark);
    emit('deed', d);
  }
}
export const quest = id => D.quests.quests.find(q => q.id === id);
export function questAvailable(q) {
  const st = S.quests[q.id];
  if (st) return !st.done;
  return q.appearsWhen.some(met);
}

// ---------- Packets: a save file the player holds ----------
export function toPacket() {
  return { kind: PACKET_KIND, game: 'CODEMARK', version: 1, savedAt: new Date().toISOString(), state: S };
}
export function fromPacket(text) {
  const p = typeof text === 'string' ? JSON.parse(text) : text;
  if (!p || p.kind !== PACKET_KIND || !p.state || !p.state.crest) throw new Error('That file is not a CODEMARK packet.');
  return p.state;
}
export function autosave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(toPacket())); return true; } catch { return false; }
}
export function loadLocal() {
  try { const t = localStorage.getItem(SAVE_KEY); return t ? fromPacket(t) : null; } catch { return null; }
}
