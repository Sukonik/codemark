// v0.20.3.4 Teahaven: the Blue Goblin village, its standing, contracts, gated stock and Emberwell perks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, W = D.world;
// the village exists, in the Frontier, with its unique buildings and a way in from the road
const th = W.buildings.filter(b => /^(th_|teahaven_)/.test(b.id)); assert.equal(th.length, 10);
for (const look of ['pagoda', 'machiya', 'gassho', 'shoin', 'sukiya', 'sandgarden', 'onsen', 'sakagura']) assert.ok(th.some(b => b.look === look), look);
for (const b of th) { assert.ok(W.places.some(p => /^teahaven/.test(p.id) && b.door[0] >= p.rect[0] && b.door[0] <= p.rect[2] && b.door[1] >= p.rect[1] && b.door[1] <= p.rect[3]), b.id + ' in the place'); assert.ok(b.y < 20 && b.x > 36, b.id + ' north-east of Emberwell'); }
for (const id of Object.keys(D.biz.shops).filter(k => /^(th_|teahaven_)/.test(k))) assert.ok(th.find(b => b.id === id), id + ' has a building');
assert.ok(D.biz.shops.teahaven_teahouse.rooms.some(r => r.kind === 'bath') && D.biz.shops.th_onsen.rooms.some(r => r.kind === 'bath'), 'hot springs restore mana');
// twelve named people: eleven blue goblins on the goober goblin frame, and one human guard, in house style
const folk = D.npcs.npcs.filter(n => n.where === 'Teahaven'); assert.equal(folk.length, 12);
for (const n of folk) { assert.ok(n.proposed && n.lines.length >= 2, n.id); if (n.id !== 'dorian_voss') assert.ok(n.goblin && n.hat && /goober goblin body/.test(n.tags), n.id + ' is a blue goblin on the goober frame'); else assert.ok(!n.goblin, 'Dorian is human'); assert.ok(!/[—–]/.test(n.lines.join('') + n.bio), n.id + ' style'); }
assert.ok(folk.some(n => /Gloomwood/.test(n.lines.join(''))), 'Gloomwood rumors');
assert.ok(!/[—–]/.test(JSON.stringify(D.teahaven)), 'data style');
// standing: greeting, tiers, sales, contracts, lanes
assert.equal(G.thStanding(), 0); assert.equal(G.thTier(), 'Stranger'); assert.ok(G.thGreet() && !G.thGreet()); assert.equal(G.thStanding(), 3);
S.inv.tea_leaves = 10; const c = D.teahaven.contracts[0]; S.gold = 0; assert.ok(G.thDeliver(c.id)); assert.equal(S.gold, c.gold); assert.equal(G.thStanding(), 3 + c.stand); assert.match(G.thContractWhy(c), /Back in/);
S.time.day += 3; S.inv.tea_leaves = 10; assert.equal(G.thContractWhy(c), '', 'repeatable after a few days');
const before = G.thStanding(); S.inv.rice = 50; const g = G.sell('rice', 50, 'teahaven_rice'); assert.ok(g > 0 && G.thStanding() > before, 'selling at stalls raises standing');
G.thLane(); assert.equal(S.teahaven.lanes, 1);
// tiers and perks
S = fresh(); S.inv.rice = 10; const p0 = G.priceFor('rice', 'teahaven_rice'); S.teahaven.standing = 60; assert.equal(G.thTier(), 'Guild Friend'); assert.ok(G.priceFor('rice', 'teahaven_rice') >= p0, 'a better price'); assert.equal(G.priceFor('rice', 'cairn_inn'), G.priceFor('rice'), 'no perk elsewhere');
const gh = D.biz.shops.th_guildhall.sells; S.teahaven.standing = 5; assert.ok(gh.every(o => G.thStandWhy(o) || o.stand <= 5)); assert.ok(G.thStandWhy(gh.find(o => o.stand === 30))); S.teahaven.standing = 100; assert.ok(gh.every(o => !G.thStandWhy(o)));
// Emberwell people grow fonder as Teahaven trusts you
S = fresh(); G.meet('mara'); S.markbook.met.mara.today = 0; const a0 = S.markbook.met.mara.affection; S.teahaven.standing = 100; S.time.day++; G.meet('mara'); assert.equal(S.markbook.met.mara.affection - a0, 2 + 4, 'extra affection at Honored Guest');
// lore, sake and tea
assert.ok(D.teahaven.lore.entries.length >= 5 && D.teahaven.lore.entries.some(e => /Jon Saphir/.test(e.text)) && D.teahaven.lore.entries.some(e => /Alex/.test(e.text)), 'Jon and Alex legends'); assert.ok(D.npcs.npcs.find(n => n.id === 'moku_longbrow').lines.some(l => /not finished/.test(l)), 'the sage tells it as far as he knows');
for (const id of ['sake', 'nigori_sake', 'alexs_reserve', 'genmaicha', 'hojicha', 'jons_blend', 'tea_mochi']) assert.ok(G.item(id), id);
assert.ok(D.biz.shops.teahaven_teahouse.sells.some(o => o.give?.sake) && D.biz.shops.th_sakagura.sells.some(o => o.give?.sake), 'sake sold at the inn and the Sakagura');
S = fresh(); S.skills.brewing = 99999; S.skills.cooking = 99999; S.inv.rice = 20; S.inv.honey = 4; S.inv.sea_salt = 2; assert.ok(G.craft('r_sake', 'th_sakagura').ok && S.inv.sake === 2, 'brew sake at the Sakagura'); assert.ok(!G.craft('r_sake', 'cairn_inn').ok, 'only at the Sakagura'); assert.match(G.craft('r_reserve', 'th_sakagura').msg, /Brewed/); S.inv.tea_leaves = 5; S.inv.rice = 3; assert.ok(G.craft('r_genmaicha', 'teahaven_teahouse').ok && S.inv.genmaicha === 2, 'steep tea at the tea house');
S = fresh(); assert.ok(!G.storyChapters().find(c => c.id === 'teahaven').done); G.thGreet(); assert.ok(G.storyChapters().find(c => c.id === 'teahaven').done, 'the Blue Goblins chapter');
// old saves load with the new field
const old = JSON.parse(JSON.stringify(S)); delete old.teahaven; G.setState(G.migrate ? G.migrate(old) : old); assert.ok(G.S.teahaven && G.S.teahaven.standing === 0, 'old saves get a Teahaven record');
console.log('teahaven ok');
assert.ok(/lazyArt: !n\.goblin && !!this\.v6recipe\(n\.id\)/.test(fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8')), 'goblin NPCs draw their own goblin art in the world, not the human paper-cut recipe');
for (const n of D.npcs.npcs.filter(x => x.goblin)) assert.ok(n.scale > 0.4 && n.scale <= 0.65, n.id + ' is about half a human tall');
assert.ok(/setScale\(n\.scale \|\| 1\)/.test(fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8')), 'world applies npc.scale');
// no blue people pretending to be goblins: blue skin only on goblins, and goblins only on goblin frames
for (const [id, r] of Object.entries(D.sprites.people)) { const n = D.npcs.npcs.find(x => x.id === id); if (!n) continue; const sk = r.skin || '', blue = sk.length === 7 && parseInt(sk.slice(1, 3), 16) < 0x60 && parseInt(sk.slice(5, 7), 16) > 0xb0; if (blue || n.goblin) assert.equal(!!n.goblin && r.species === 'goblin' && blue, true, id + ' blue skin and goblin flag go together'); }
