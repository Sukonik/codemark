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

// ---- old saves ----
S = fresh(); const pk = G.toPacket(); delete pk.state.tidelove; G.setState(G.fromPacket(JSON.stringify(pk))); assert.deepEqual(G.S.tidelove, { promised: false, gifts: [] }, 'old saves fill in');
console.log('tidelove ok');
