// v0.43.3 Springs III: bottled spring water and the spring canteen keep desert heat off, mineral and hidden springs, the Springkeepers, spring tea, private springs, the Lantern Soak.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x], sl = G.springList();
// the desert: heat hurts, unless a bottle or the canteen is in the bag
const reach = D.world.places.find(p => p.id === 'barren_reach').rect; const dry = () => { const S = fresh(); S.time.min = 12 * 60; S.reach = { water: 0 }; S.hp = 10; S.maxHp = 40; return S; };
let S = dry(); assert.equal(G.heatWard(), false); let r = G.reachTick(1); assert.equal(r.hurt, 1, 'normally the heat burns'); assert.equal(S.hp, 9);
S = dry(); S.inv.spring_water = 1; assert.ok(G.heatWard()); r = G.reachTick(1); assert.equal(r.hurt, 0, 'one bottle of spring water keeps the heat off'); assert.equal(r.warded, true); assert.equal(S.hp, 10); for (let i = 0; i < 20; i++) G.reachTick(1); assert.equal(S.hp, 10, 'no damage over time');
S = dry(); S.inv.spring_canteen = 1; r = G.reachTick(1); assert.equal(r.hurt, 0, 'the canteen keeps the heat off too'); assert.equal(G.waterCap(), 100, 'and holds 40 more water'); S.inv.waterskin = 1; assert.equal(G.waterCap(), 200);
S = dry(); S.inv.spring_water = 1; G.useItem?.('spring_water'); S.inv.spring_water = 0; r = G.reachTick(1); assert.equal(r.hurt, 1, 'when the bottle is gone the heat is back');
for (const id of ['spring_water', 'spring_canteen']) { const i = D.items.items.find(x => x.id === id); assert.ok(i.heatWard && /heat/i.test(i.blurb), id); } assert.equal(D.items.items.find(x => x.id === 'spring_water').name, 'Bottled spring water'); assert.ok(!D.items.items.find(x => x.id === 'spring_canteen').use, 'the canteen is never used up');
for (const sh of ['saltby_market', 'lantern_market']) { const o = D.biz.shops[sh].sells; assert.ok(o.some(x => x.give?.spring_canteen) && o.some(x => x.give?.spring_water), 'sold at ' + sh); }
S = fresh(); S.gold = 1000; const bt = G.drinkSpring(sl[0].id); assert.ok(S.inv.spring_water >= 1, 'drinking at a spring gives a bottle'); 
// mineral springs
const min = sl.filter(s => s.mineral); assert.ok(min.length >= 5 && min.every(s => s.cure?.includes('poison') && s.kind !== 'cool'), 'five mineral springs: ' + min.length); assert.ok(min.some(s => s.hot), 'one is hot');
S = fresh(); G.addPoison(5); assert.ok(S.status.poison > 0); G.drinkSpring(min[0].id); assert.equal(S.status.poison, 0, 'a mineral spring cures poison');
S = fresh(); G.addPoison(5); G.noteSoak(min[min.length - 1]); assert.equal(S.status.poison, 0, 'so does soaking in one');
S = fresh(); G.addPoison(5); G.drinkSpring(sl.find(s => !s.mineral && !s.hot).id); assert.ok(S.status.poison > 0, 'an ordinary spring does not');
S = fresh(); for (const m of min.slice(0, 3)) G.drinkSpring(m.id); assert.ok(S.flags.minerals3Drunk, 'three mineral springs drunk');
// hidden springs
const hid = sl.filter(s => s.hidden); assert.ok(hid.length >= 2); S = fresh(); const h = hid[0]; const cx = (h.box[0] + h.box[2] + 1) / 2 * 32, cy = (h.box[1] + h.box[3] + 1) / 2 * 32;
assert.equal(G.springNear(h.box[0] * 32 - 5 * 32, cy, 6), null, 'a hidden spring does not show itself from six tiles'); assert.equal(G.springNear(h.box[0] * 32 - 2 * 32, cy, 6)?.id, h.id, 'only when you are close');
G.meet('kou_heio'); G.joinParty('kou_heio'); assert.equal(G.springNear(h.box[0] * 32 - 8 * 32, cy, 6 + G.springSense())?.id, h.id, 'Kou finds hidden springs from further away');
S = fresh(); const g0 = S.gold; G.noteSpringFound(h.id); assert.equal(S.gold - g0, 80, 'a little gold is tucked beside a hidden spring'); assert.equal(S.inv.spring_water, 2);
// finding every spring in a kingdom
S = fresh(); for (const s of sl.filter(x => x.kingdom === 'Yuhold' && !x.hidden)) G.noteSpringFound(s.id); assert.ok(S.flags.springsKingdomDone && S.springs.kingdomsDone.Yuhold, 'a kingdom done'); S = fresh(); G.noteSpringFound(sl[0].id); assert.ok(!S.flags.springsKingdomDone);
// the Lantern Soak festival
assert.ok(D.springs.festival.every === 10); S = fresh(); S.time.day = 10; assert.equal(G.springFestival(), true); G.noteSoak(sl.find(s => s.hot)); assert.ok(S.springs.buff.pct >= 90 && /Lantern Soak/.test(S.springs.buff.label), 'soaks are stronger on the festival day'); S = fresh(); S.time.day = 9; assert.equal(G.springFestival(), false);
// spring tea
const rec = D.recipes.recipes.find(x => x.id === 'r_spring_tea'); assert.ok(rec && rec.needs.spring_water && rec.makes.spring_tea && rec.station === 'teatable'); assert.ok(D.items.items.find(x => x.id === 'spring_tea').use.heal >= 14);
// private spring
const up = D.land.upgrades.find(x => x.id === 'private_spring'); assert.ok(up && up.gives.spring_water === 2 && up.level === 2);
// the Springkeepers
const maren = D.npcs.npcs.find(n => n.id === 'maren_brook'), q = D.quests.quests.find(x => x.id === 'springkeepers'), es = G.springDef('emberwell_seep'); assert.ok(maren && maren.proposed && D.sprites.people.maren_brook && maren.quest === 'springkeepers'); assert.ok(Math.hypot(maren.x - es.drinkTile[0], maren.y - es.drinkTile[1]) < 4, 'Maren stands at Millrace Seep'); assert.ok('.,n'.includes(t(maren.x, maren.y)));
assert.ok(q.steps.some(s => s.wait?.flag === 'minerals3Drunk') && q.steps.some(s => s.wait?.flag === 'firstSoak') && q.steps.some(s => s.wait?.flag === 'springsKingdomDone')); for (const st of q.steps) if (st.wait) assert.ok(st.mapTargets?.length, 'map targets');
S = fresh(); S.flags.springs3Found = true; assert.ok(G.questAvailable(q)); S.quests.springkeepers = { step: 4, done: false }; assert.ok(G.completeQuest(q)); assert.ok(S.inv.spring_canteen === 1 && S.gearOwned.includes('springkeeper_pendant') && S.flags.springkeeper, 'the keeper gets a canteen and a pendant');
S = fresh(); S.quests.cleo_beach_days = { step: 5, done: false }; assert.ok(G.completeQuest(D.quests.quests.find(x => x.id === 'cleo_beach_days'))); assert.ok(S.gearOwned.includes('cleo_flourish_ring'), 'quest gear rewards work (Cleo\'s ring)');
assert.ok(!/\u2014/.test(JSON.stringify([maren, q, D.items.items.filter(i => /spring/.test(i.id)), min, hid])), 'no em dashes');
const old = JSON.parse(JSON.stringify(fresh())); old.springs = { found: {}, dips: {}, drank: {}, buff: null }; const mig = G.migrate ? G.migrate(old) : old; assert.ok(mig.springs.soaks === 0 || !G.migrate);
console.log('Springs III tests passed: heat ward, mineral and hidden springs, the Lantern Soak, spring tea, private springs and the Springkeepers.');
