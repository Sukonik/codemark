// v0.22 Hawkfall: the town's data, the gate, standing, requests and the shop discount.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S;
const W = G.D.world, npcs = G.D.npcs.npcs;

// the place, buildings and gate exist, and the town sits before the ridge so placeOfTile finds it first
const place = W.places.find(p => p.id === 'hawkfall'); assert.ok(place);
assert.ok(W.places.findIndex(p => p.id === 'hawkfall') < W.places.findIndex(p => p.id === 'sunscar_ridge'));
for (const id of ['hawk_eyrie', 'hawk_updraft', 'hawk_feather']) { const b = W.buildings.find(x => x.id === id); assert.ok(b, id); assert.ok(b.x >= place.rect[0] && b.x + b.w <= place.rect[2] && b.y >= place.rect[1], id + ' inside the town'); assert.ok(G.D.biz.shops[id].beast === 'hawkfall'); }
assert.equal(G.placeOfTile(170, 392), 'hawkfall');
const gate = W.gates.find(g => g.id === 'hawkfall_gate'); assert.equal(gate.flag, G.BF().gate.hawkfall.flag);
assert.equal(W.rows[gate.rect[1]][gate.rect[0]], ':', 'the gate stands on the pass');
// every Hawkfall person is a proposed character, listed, with a sprite recipe
for (const id of ['hawk_warden', 'hawk_elder', 'hawk_innkeeper', 'hawk_fletcher', 'hawk_scout']) { const n = npcs.find(x => x.id === id); assert.ok(n && n.proposed, id + ' proposed'); assert.ok(G.D.sprites.people[id], id + ' recipe'); }

// the warden opens the pass for a Hawkline archer or for two freed captives
const warden = npcs.find(n => n.id === 'hawk_warden');
assert.equal(G.npcStage(warden), undefined, 'closed to a stranger');
S.guilds.hawkline = { joined: 1 }; assert.ok(G.npcStage(warden), 'open to the Hawkline'); delete S.guilds.hawkline;
assert.equal(G.npcStage(warden), undefined);

// standing: greet, sell at the shop for standing, deliver a request, tiers add a sell perk
assert.equal(G.bfStanding('hawkfall'), 0); assert.ok(G.bfGreet('hawkfall')); assert.ok(!G.bfGreet('hawkfall')); assert.equal(G.bfStanding('hawkfall'), 3);
G.give('feather', 400); const base = G.priceFor('feather', 'store');
const g1 = G.sell('feather', 300, 'hawk_feather'); assert.ok(g1 > 0); assert.ok(G.bfStanding('hawkfall') > 3, 'selling earns standing');
const c = G.bfTown('hawkfall').contracts.find(x => x.id === 'c_feather');
const gold0 = S.gold; assert.equal(G.bfContractWhy('hawkfall', c), ''); assert.ok(G.bfDeliver('hawkfall', 'c_feather')); assert.equal(S.gold, gold0 + c.gold);
assert.ok(G.bfContractWhy('hawkfall', c).startsWith('Back in'), 'cooldown'); assert.ok(!G.bfDeliver('hawkfall', 'c_feather'));
G.bfGain('hawkfall', 50); assert.ok(G.bfTierIndex('hawkfall') >= 3); assert.ok(G.bfSellPerk('hawk_feather') > 0 && G.priceFor('feather', 'hawk_feather') > base, 'tier perk at Hawkfall shops');
assert.equal(G.bfSellPerk('store'), 0);
// old saves: the field is filled by migrate
const old = JSON.parse(JSON.stringify(S)); delete old.beastfolk; assert.deepEqual(G.migrate(old).beastfolk, {});
console.log('hawkfall ok');
