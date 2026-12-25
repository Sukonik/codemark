// v0.43.2 Hot springs: six outdoor hot springs, five walk-in bathhouses with indoor pools, soaking, Steamed and Crisp, and the spa robes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x];
const hot = G.springList().filter(s => s.hot), baths = G.bathList();
assert.ok(hot.length >= 6 && hot.every(s => s.kind === 'hot' && s.uses.includes('soak')), 'six outdoor hot springs: ' + hot.length); assert.ok(G.springList().filter(s => !s.hot).length >= 20, 'the cool springs are all still there');
assert.equal(baths.length, 5); const blocks = [];
for (const b of baths) {
  const bld = W.buildings.find(x => x.id === b.building); assert.ok(bld && bld.kind === 'shop' && D.biz.shops[b.building], b.id + ' has its bathhouse and counter'); assert.equal(G.bathFor(b.building).id, b.id);
  const [ox, oy] = b.origin, [bw, bh] = b.size; for (let x = ox; x < ox + bw; x++) { assert.equal(t(x, oy), 'H'); if (x !== ox + 11 && x !== ox + 12) assert.equal(t(x, oy + bh - 1), 'H', b.id + ' bottom wall'); } for (let y = oy; y < oy + bh; y++) { assert.equal(t(ox, y), 'H'); assert.equal(t(ox + bw - 1, y), 'H'); }
  assert.equal(t(ox + 11, oy + bh - 1), 'P'); assert.equal(t(ox + 12, oy + bh - 1), 'P', 'the room has its own door'); for (const [x, y] of [b.enter, b.exit]) assert.equal(t(x, y), 'P', b.id + ' enter and exit are floor');
  let water = 0; for (let y = b.pool[1]; y <= b.pool[3]; y++) for (let x = b.pool[0]; x <= b.pool[2]; x++) if (t(x, y) === '~') water++; assert.ok(water >= 30, b.id + ' has a pool to swim in (' + water + ')');
  assert.ok(!G.dungeonAtTile(...b.enter), 'a bathhouse is not a dungeon (swimming works)'); assert.ok(G.bathAtTile(...b.enter)?.id === b.id && G.poolAtTile(b.pool[0] + 2, b.pool[1] + 2)?.id === b.id);
  assert.ok('.,n%:'.includes(t(...b.out)), b.id + ' you step out onto the street'); assert.ok(b.lines.length >= 2 && !/\u2014/.test(JSON.stringify(b)));
  for (const o of blocks) assert.ok(ox + bw + 1 < o[0] || ox > o[0] + bw + 1 || oy + bh + 1 < o[1] || oy > o[1] + bh + 1, 'rooms do not overlap'); blocks.push([ox, oy]);
}
// soaking, steam buffs, half swim XP, too-warm slowdown
let S = fresh(); G.meet('sara_pulso'); G.joinParty('sara_pulso'); const body = hot[0]; const aff0 = S.markbook.met.sara_pulso.affection || 0; S.mana = 10; const mana0 = S.mana; const r = G.noteSoak(body);
assert.equal(S.springs.buff.label, 'Soaked'); assert.equal(S.springs.buff.pct, 60); assert.ok(S.mana > mana0 && S.springs.soaks === 1 && S.flags.firstSoak); assert.ok(r.bonded === 1 && S.markbook.met.sara_pulso.affection > aff0, 'followers warm to you');
const aff1 = S.markbook.met.sara_pulso.affection; G.noteSoak(body); assert.equal(S.markbook.met.sara_pulso.affection, aff1, 'the bond only grows once a day'); assert.ok(G.songBuff('regen') >= 60, 'Soaked is a strong regen buff');
S = fresh(); S.springs.inHot = false; const sw0 = S.skills.swimming || 0; G.noteSwim(120); const full = (S.skills.swimming || 0) - sw0; S.skills.swimming = sw0; S.swim.acc = 0; S.swim.tiles = 0; S.springs.inHot = true; G.noteSwim(120); const half = (S.skills.swimming || 0) - sw0; assert.ok(half < full && half >= Math.floor(full / 2) - 1, `hot water gives about half the XP (${half} of ${full})`);
S = fresh(); S.springs.tooWarm = false; const sp0 = G.swimSpeed(); S.springs.tooWarm = true; assert.ok(G.swimSpeed() < sp0, 'too warm slows you down'); assert.equal(G.fireProof(), false);
S = fresh(); assert.ok(G.noteWaterExit('hot') && S.springs.buff.label === 'Steamed'); S = fresh(); assert.ok(G.noteWaterExit('cool') && S.springs.buff.label === 'Crisp' && G.songBuff('swimSpeed') >= 10, 'cool springs give Crisp');
// spa robes, towels, the counters
const st = id => D.wardrobe.styles.find(x => x.id === id); for (const [id, g] of [['spa_robe', 'any'], ['towel_wrap', 'female'], ['towel_trunks', 'male']]) { assert.ok(st(id) && st(id).spa && st(id).gender === g && st(id).set === 'swim', id); for (const b of baths) assert.ok(D.biz.shops[b.building].sells.some(o => o.give?.[st(id).item]), `${id} sold at ${b.building}`); }
S = fresh(); G.give('wd_spa_robe', 1); G.meet('kou_heio'); G.joinParty('kou_heio'); G.meet('cleo_petra'); G.joinParty('cleo_petra'); assert.ok(G.bathDress('robes') >= 3, 'everyone can change into robes'); assert.equal(S.wardrobe.worn.you, 'swim'); assert.equal(G.outfitPatch('kou_heio').outfit, 'swim_wrap'); assert.ok(G.bathDress('everyday') >= 3); assert.equal(S.wardrobe.worn.you, 'everyday');
// old saves
const old = JSON.parse(JSON.stringify(fresh())); old.springs = { found: {}, dips: {}, drank: {}, buff: null }; const mig = G.migrate ? G.migrate(old) : old; assert.ok(mig.springs.soaks === 0 || !G.migrate, 'migration fills the soak fields');
console.log('Hot springs tests passed: ' + hot.length + ' hot springs and ' + baths.length + ' walk-in bathhouses with soaking, steam buffs and spa robes.');
