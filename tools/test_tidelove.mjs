// v0.16.1 Nissa Tidelove, the Katana and the Yumi Bow.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, T = D.tidelove;

// ---- data ----
const nissa = D.npcs.npcs.find(n => n.id === 'nissa_tidelove'); assert.ok(nissa && nissa.proposed, 'Nissa is a proposed character');
assert.ok(D.sprites.people.nissa_tidelove.gender === 'female' && D.sprites.people.nissa_tidelove.hairstyle === 'ponytail');
const b = D.world.buildings.find(x => x.id === 'tidelove_blades'); assert.ok(b && b.kind === 'blacksmith' && D.biz.shops.tidelove_blades.house);
assert.equal(G.placeOfTile(b.x, b.y), 'gateway', 'the shop is in the Aldermark Gateway');
assert.equal(G.placeOfTile(nissa.x, nissa.y), 'gateway'); assert.ok(Math.abs(nissa.x - b.door[0]) <= 4 && Math.abs(nissa.y - b.door[1]) <= 4, 'Nissa stands by her shop');
const hw = G.houseWeapons('tidelove_blades'); assert.ok(hw.length >= 10);
for (const fam of ['katana', 'yumi']) {
  const tiers = ['ok', 'epic', 'super'].map(t => hw.filter(w => w.family === fam && w.tier === t)); assert.ok(tiers.every(l => l.length >= 1), fam + ' has OK, epic and super');
  assert.ok(tiers[1].length >= 2 && tiers[2].length >= 2, fam + ' has varied epics and supers');
  const price = w => w.price ?? w.shop.price; assert.ok(Math.max(...tiers[0].map(price)) < Math.min(...tiers[1].map(price)) && Math.max(...tiers[1].map(price)) < Math.max(...tiers[2].map(price)), 'prices rise with tier');
  assert.ok(tiers[2].some(w => price(w) === 1000), fam + ' premium super is 1000');
}
for (const w of hw) { const p = w.price ?? w.shop.price; assert.ok(p > 100 && p <= 1000, w.id + ' price ' + p); assert.ok(D.buffs.kinds[w.buff] || !w.buff, w.id + ' buff'); assert.doesNotMatch(w.blurb, /[–—]/); }
assert.ok(G.weaponDef('katana').double > 0 && G.weaponDef('yumi').ranged && G.weaponDef('yumi').reach > G.weaponDef('bow').reach && G.weaponDef('yumi').mounted === 2 && G.weaponDef('hayate_yumi').mounted === 2, 'yumi family keeps its horseback bonus');
assert.ok(G.weaponDef('moonwave_katana').damage >= G.weaponDef('saltwind_katana').damage + 2);
for (const t of [...T.lore, ...T.intro.any, ...T.intro.light, ...T.intro.dark, T.ask, T.yes, T.no, ...T.after, ...T.milestones.map(m => m.text)]) assert.doesNotMatch(t, /[–—]/, 'no dashes');
const fd = D.followers.followers.find(f => f.id === 'nissa_tidelove'); assert.ok(fd.promise && fd.role === 'combat' && G.weaponDef(fd.weapon).family === 'katana');

// ---- the shop ----
S.gold = 2000; assert.ok(G.buyWeapon('tidelove_blade').ok && S.gold === 1200 && S.weapons.includes('tidelove_blade')); assert.ok(!G.buyWeapon('tidelove_blade').ok, 'only one'); S.gold = 100; assert.match(G.buyWeapon('moonwave_katana').msg, /1000/);
assert.equal(G.weaponsOfTier('ok').filter(w => !w.shop).length, 14, 'ordinary forges do not sell them');

// ---- yumi: horseback and hunting ----
S = fresh(); S.weapons.push('yumi'); G.equipWeapon('yumi'); const r0 = () => 0.9; const plain = G.weaponDamage(r0).dmg;
S.mounts.horse = { name: 'Dun' }; S.mounts.riding = false; assert.equal(G.weaponDamage(r0).dmg, plain); S.mounts.riding = true; assert.equal(G.weaponDamage(r0).dmg, plain * 2, '2x power on horseback');
S.mounts.riding = false; assert.ok(G.weaponDamage(r0, { hunt: true }).dmg > plain, 'bonus when hunting');
G.equipWeapon(null); assert.equal(G.weaponDamage(r0, { hunt: true }).dmg, G.weaponDamage(r0).dmg, 'other weapons get no hunting bonus');

// ---- the promise, the gift and the follower ----
S = fresh(); G.meet('nissa_tidelove'); assert.ok(!G.promised()); assert.match(G.recruitWhy('nissa_tidelove'), /Promise/);
const g0 = S.gold, res = G.promiseNissa(); assert.ok(G.promised() && res.gold === 150 && S.gold === g0 + 150 && S.weapons.includes('katana') && res.weapon === 'Katana'); assert.equal(G.promiseNissa(), null, 'once');
assert.equal(G.recruitWhy('nissa_tidelove'), ''); assert.ok(G.joinParty('nissa_tidelove') && G.partyIds().includes('nissa_tidelove')); assert.ok(G.followerPool('nissa_tidelove').length >= 8);
// jobs and milestones
assert.equal(G.nextMilestone(), null); const tip = G.nissaTip(); assert.ok(tip && tip.text && tip.where);
G.acceptRescue('millers_apprentice'); S.rescues.millers_apprentice.negotiated = true; G.resolveRescue('millers_apprentice', { role: 'safety' });
assert.equal(G.rescuesDone(), 1); const mg = G.nextMilestone(); assert.equal(mg.n, 1); const gg = S.gold; assert.ok(G.claimMilestone() && S.gold === gg + 150 && G.nextMilestone() === null, 'each milestone once');
assert.notEqual(G.nissaTip().id, 'millers_apprentice');
// ---- v0.16.2: the family and Cass ----
S = fresh(); const fam = ['cass_tidelove', 'sefa_tidelove', 'hale_tidelove', 'ione_tidelove', 'torin_tidelove'];
for (const id of fam) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed && D.sprites.people[id], id); assert.equal(G.placeOfTile(n.x, n.y), 'gateway', id + ' lives in the Gateway'); n.lines.forEach(l => assert.doesNotMatch(l, /[–—]/)); }
const cn = D.npcs.npcs.find(x => x.id === 'cass_tidelove'), sn = D.npcs.npcs.find(x => x.id === 'sefa_tidelove'), ni = D.npcs.npcs.find(x => x.id === 'nissa_tidelove');
assert.ok(Math.hypot(cn.x - b.door[0], cn.y - b.door[1]) <= 5, 'Cass stands outside the shop'); assert.ok(Math.hypot(sn.x - cn.x, sn.y - cn.y) <= 8, 'with Gran nearby');
assert.equal(D.sprites.people.cass_tidelove.skin, D.sprites.people.nissa_tidelove.skin, 'family skin'); assert.equal(D.sprites.people.cass_tidelove.gender, 'male');
assert.match(G.recruitWhy('cass_tidelove'), /not met/); G.meet('cass_tidelove'); assert.equal(G.recruitWhy('cass_tidelove'), '', 'talking to him is all it takes; no promise, no quest, no guild');
assert.ok(G.joinParty('cass_tidelove')); const cdef = G.followerDef('cass_tidelove'); assert.deepEqual(cdef.weapons, ['hunters_yumi', 'sefas_keepsake']);
assert.equal(G.followerWeapon('cass_tidelove').id, 'hunters_yumi'); assert.ok(G.followerWeapon('cass_tidelove').ranged); const dm = G.followerDamage('cass_tidelove', () => 0.5).dmg;
assert.equal(G.switchFollowerWeapon('cass_tidelove').id, 'sefas_keepsake'); assert.ok(!G.followerWeapon('cass_tidelove').ranged && G.followerWeapon('cass_tidelove').family === 'katana' && G.weaponDef('sefas_keepsake').unique);
assert.ok(G.followerDamage('cass_tidelove', () => 0.5).dmg >= 1); assert.equal(G.packWeapon('cass_tidelove').id, 'sefas_keepsake'); assert.equal(G.switchFollowerWeapon('cass_tidelove').id, 'hunters_yumi', 'and back'); assert.equal(G.switchFollowerWeapon('tova'), null, 'one-weapon followers have no toggle');
assert.equal(G.followerPool('cass_tidelove').length >= 8, true); assert.ok(!(G.weaponsOfTier('epic').some(w => w.id === 'sefas_keepsake')), 'his katana is unique, not a drop');
S = fresh(); const pk2 = G.toPacket(); delete pk2.state.followers.wield; G.setState(G.fromPacket(JSON.stringify(pk2))); assert.deepEqual(G.S.followers.wield, {}, 'old saves fill in the weapon choice');

// ---- v0.16.3: Nissa's dream, the Silver Mansion and the Silver Shop ----
S = fresh(); const mp = G.plotDef('al_silver_mansion'), sb = D.world.buildings.find(x => x.id === 'silver_shop');
assert.ok(mp && mp.price === 4000 && mp.prebuilt && G.blueprint('silver_mansion') && sb && sb.kind === 'shop', 'mansion plot and the vacant shop next door');
assert.equal(G.placeOfTile(mp.rect[0], mp.rect[1]), mp.place); assert.ok(Math.abs(sb.x - (mp.rect[0] + mp.rect[2])) <= 40 && Math.abs(sb.y - mp.rect[1]) <= 2, 'next door');
for (let y = mp.rect[1]; y < mp.rect[1] + mp.rect[3]; y++) for (let x = mp.rect[0]; x < mp.rect[0] + mp.rect[2]; x++) assert.equal(D.world.rows[y][x], '.', 'mansion lot is clear');
for (const t of [...T.mansion.dream, ...T.mansion.buyAfter, ...T.mansion.saveAfter, ...T.mansion.deedAfter, T.mansion.laterAfter, T.mansion.buyShort, T.mansion.fundsLine]) assert.doesNotMatch(t, /[–—]/, 'no dashes');
const sv = D.ventures.ventures.find(v => v.id === 'silver_shop'); assert.equal(sv.choices.length, 3);
for (const c of sv.choices) { for (const k of Object.keys(c.needs)) assert.ok(G.item(k)); for (const k of Object.keys(c.makes)) assert.ok(G.item(k) && G.item(k).value > 0); }
const net = c => (Object.entries(c.makes).reduce((a, [k, n]) => a + n * G.item(k).value, 0) - Object.entries(c.needs).reduce((a, [k, n]) => a + n * G.item(k).value, 0)) * sv.manager.batchesPerDay;
const brew = D.biz.brewery, brewNet = (G.item(Object.keys(brew.output)[0]).value * Object.values(brew.output)[0] - Object.entries(brew.input).reduce((a, [k, n]) => a + n * G.item(k).value, 0)) * brew.manager.batchesPerDay;
assert.ok(sv.choices.every(c => net(c) >= 2 * brewNet), 'every choice earns at least double a brewery: ' + sv.choices.map(net) + ' vs ' + brewNet);
// the dream needs romance
G.meet('nissa_tidelove'); assert.ok(!G.dreamReady()); G.maxBond('nissa_tidelove', 'romance'); assert.ok(G.dreamReady());
S.gold = 1000; assert.ok(G.mansionChoose('buy').short && !G.mansionOwned(), 'too little gold: no sale'); G.dreamTold(); assert.equal(S.mansion.stage, 1);
// save together
assert.ok(G.mansionChoose('save').ok && S.mansion.stage === 2 && G.mansionFunds() === 200); G.advance(1440); assert.equal(G.mansionFunds(), 215, 'Nissa adds her own each morning');
const g1 = S.gold; assert.equal(G.mansionGive(500).added, 500); assert.equal(S.gold, g1 - 500); assert.equal(G.mansionFunds(), 715); S.gold = 5000; const rr5 = G.mansionGive(99999); assert.equal(rr5.added, 3285); assert.ok(rr5.done && G.mansionOwned() && S.mansion.stage === 3, 'funds reach the price: bought');
assert.equal(S.land.plots.al_silver_mansion.done, true); assert.ok(G.blueprint(S.land.plots.al_silver_mansion.bp), 'it comes built'); assert.equal(S.gold, 5000 - 3285);
// the Silver Shop
S.gold = 300; assert.ok(G.buyVenture('silver_shop').ok, 'free to lease once the mansion is yours'); assert.equal(G.ventureDef('silver_shop').choice, 'everyday'); assert.ok(G.setVentureChoice('silver_shop', 'cloaks').ok && G.ventureDef('silver_shop').makes.travel_cloak === 1);
assert.ok(G.ventureHire('silver_shop', 'manager')); S.gold = 500; S.inv.wool = 30; S.inv.hide = 10; G.ventureStock('silver_shop'); const gg3 = S.gold; G.advance(1440); assert.ok(S.gold > gg3, 'the shop earns by itself');
assert.ok(!G.setVentureChoice('silver_shop', 'nope').ok);
// without the mansion no shop
S = fresh(); S.gold = 9000; assert.match(G.buyVenture('silver_shop').msg, /Silver Mansion/);
// shelter rescued people
S = fresh(); G.acceptRescue('greywater_cook'); S.rescues.greywater_cook.negotiated = true; let k2x = S.emancipation.k2; const rs = G.resolveRescue('greywater_cook', { role: 'mansion' }); assert.ok(rs.ok && S.mansion.guests === 0, 'without a mansion it becomes safety'); assert.equal(S.emancipation.safe, 1);
S = fresh(); S.land.plots.al_silver_mansion = { since: 1, bp: 'silver_mansion', stage: 1, done: true }; G.acceptRescue('greywater_cook'); S.rescues.greywater_cook.negotiated = true; assert.ok(G.resolveRescue('greywater_cook', { role: 'mansion' }).ok && S.mansion.guests === 1 && S.rescues.greywater_cook.outcome === 'mansion' && S.crew.length === 0);
S = fresh(); const pk3 = G.toPacket(); delete pk3.state.mansion; G.setState(G.fromPacket(JSON.stringify(pk3))); assert.deepEqual(G.S.mansion, { stage: 0, path: null, funds: 0, guests: 0 }, 'old saves fill in');

// ---- v0.16.4: Cass's hunting lodge and the Aldermark houses and castles ----
S = fresh(); const CA = G.CA(); assert.equal(CA.plot, 'al_hunting_lodge'); for (const k of ['ask', 'yes', 'where', 'done']) for (const t of CA[k]) assert.doesNotMatch(t, /[–—]/, 'no dashes');
assert.ok(G.weaponDef?.(CA.weapon) || [...G.wlist().values()].find(w => w.id === CA.weapon), 'the reward weapon exists');
const lp = D.land.plots.find(p => p.id === 'al_hunting_lodge'); assert.equal(lp.place, 'wardwood_east'); assert.equal(G.placeOfTile(lp.rect[0], lp.rect[1]), 'wardwood_east');
assert.equal(G.cassState(), 0); assert.equal(G.cassClaim(), null, 'no lodge, no thanks'); assert.equal(G.cassAsk('yes'), 1); assert.equal(G.cassAsk('later'), 1);
S.pos = { x: (lp.rect[0] + 1) * 32, y: (lp.rect[1] + 1) * 32 }; S.gold = 2000; assert.ok(G.buyPlot('al_hunting_lodge'), 'buy the lodge'); assert.ok(G.lodgeOwned());
const g4 = S.gold, cl = G.cassClaim(); assert.ok(cl && S.gold === g4 + 400 && cl.weaponName, 'Cass thanks you: gold and a unique yumi'); assert.equal(G.cassState(), 2); assert.equal(G.cassClaim(), null, 'only once');
const v0 = S.inv.venison || 0; G.advance(1440); assert.ok((S.inv.venison || 0) >= v0 + 2 && (S.inv.hide || 0) >= 1, 'the lodge stocks venison and hides each morning');
// six buyable buildings and two castles in Aldermark, all prebuilt, cleared, apart, and sold by real people
const AL = ['al_hunting_lodge', 'al_gateway_rowhouse', 'al_ashcombe_farmstead', 'al_officers_house', 'kr_townhouse', 'al_wardwood_cabin', 'al_silver_mansion'], CS = ['al_hartwall_keep', 'kr_stonecrown'];
const npcNames = new Set(D.npcs.npcs.map(n => n.name)); const placed = [];
for (const id of [...AL, ...CS]) {
  const p = D.land.plots.find(x => x.id === id); assert.ok(p && p.prebuilt && G.blueprint(p.prebuilt), id + ' is a prebuilt plot'); assert.ok(npcNames.has(p.seller), id + ' seller is a real NPC');
  const [x, y, w, h] = p.rect; assert.equal(G.placeOfTile(x, y), p.place, id + ' place'); assert.equal(G.placeOfTile(x + w - 1, y + h - 1), p.place);
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) assert.equal(D.world.rows[yy][xx], '.', id + ' lot is clear');
  for (const o of placed) assert.ok(x + w < o[0] || o[0] + o[2] < x || y + h < o[1] || o[1] + o[3] < y, id + ' does not touch ' + o[4]);
  for (const bd of D.world.buildings) assert.ok(x + w < bd.x || bd.x + bd.w < x || y + h < bd.y || bd.y + bd.h < y || (id === 'al_silver_mansion' && bd.id === 'silver_shop'), id + ' clear of ' + bd.id);
  for (const n of D.npcs.npcs) assert.ok(!(n.x >= x && n.x < x + w && n.y >= y && n.y < y + h), id + ' covers NPC ' + n.id);
  placed.push([x, y, w, h, id]);
}
assert.equal(AL.length, 7, 'the Silver Mansion plus six homes'); assert.ok(CS.every(id => D.land.plots.find(p => p.id === id).price >= 12000) && D.land.plots.find(p => p.id === 'kr_stonecrown').price > D.land.plots.find(p => p.id === 'al_hartwall_keep').price);
S = fresh(); for (const id of CS) { const p = D.land.plots.find(x => x.id === id); S.pos = { x: (p.rect[0] + 1) * 32, y: (p.rect[1] + 1) * 32 }; S.gold = 99999; S.kingdom = { ...(S.kingdom || {}), standing: 99 }; assert.equal(G.plotWhy(p), '', p.id + ' can be bought with the standing and gold'); assert.ok(G.buyPlot(p.id) && S.land.plots[p.id].done, 'it comes finished'); }
S = fresh(); const pk4 = G.toPacket(); delete pk4.state.tidelove.cass; G.setState(G.fromPacket(JSON.stringify(pk4))); assert.equal(G.cassState(), 0, 'old saves fill in cass');

// ---- old saves ----
S = fresh(); const pk = G.toPacket(); delete pk.state.tidelove; G.setState(G.fromPacket(JSON.stringify(pk))); assert.deepEqual(G.S.tidelove, { promised: false, gifts: [], cass: 0 }, 'old saves fill in');
console.log('tidelove ok');
