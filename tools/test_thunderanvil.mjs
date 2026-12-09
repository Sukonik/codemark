// v0.25.3 The Thunder Anvil: Hammerdeep's hammer guild and six dwarf followers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest));
const D = G.D, W = D.world;
const g = G.guildDef('thunderanvil'); assert.ok(g && g.kind === 'combat' && g.leader === 'Bolverk Stonefist' && g.base === 'Hammerdeep' && g.weaponId === 'thunder_anvil');
const w = G.weaponDef('thunder_anvil'); assert.ok(w.guild === 'thunderanvil' && w.fx.splash.r > 0 && w.source.ref === 'thunderanvil');
assert.ok(D.crest.deeds.find(d => d.id === 'combat:thunderanvil'));
const hall = W.buildings.find(b => b.id === 'thunder_anvil_hall'); assert.equal(hall.kind, 'guild'); assert.equal(hall.guild, 'thunderanvil');
assert.ok(D.weapons.guilds.find(x => x.id === 'thunderanvil').built);
const F = G.FD().followers, ids = ['bolverk_stonefist', 'durik_deepstone', 'dagna_flintvein', 'yrsa_flintbraid', 'gilda_deepstone', 'hildra_deepstone'];
for (const id of ids) { const f = F.find(x => x.id === id); assert.ok(f, id); assert.ok(D.npcs.npcs.find(n => n.id === id) && D.sprites.people[id], id);
  assert.ok(f.talk.join.length >= 8 && f.talk.kinship.length >= 4 && f.talk.romance.length >= 6 && f.talk.later.any.length >= 2, id + ' talk');
  for (const l of [...f.talk.join, ...f.talk.kinship, ...f.talk.romance, f.join, f.buffText, f.guildNudge || '', ...f.advice.map(a => a.text)]) assert.doesNotMatch(l, /[–—]/, id);
  assert.ok(!f.quest); }
for (const id of ['bolverk_stonefist', 'durik_deepstone']) assert.equal(F.find(x => x.id === id).guild, 'thunderanvil');
for (const id of ids.slice(2)) assert.ok(!F.find(x => x.id === id).guild);
G.setState(G.newState('T', 'H', crest)); G.meet('durik_deepstone'); assert.match(G.recruitWhy('durik_deepstone'), /Join the .* first/);
G.S.gold = 1000; G.S.skills.melee = 99999; assert.ok(G.joinGuild('thunderanvil')); assert.ok(G.S.weapons.includes('thunder_anvil')); assert.ok(G.S.markbook.met.bolverk_stonefist);
assert.equal(G.recruitWhy('durik_deepstone'), ''); G.meet('yrsa_flintbraid'); assert.equal(G.recruitWhy('yrsa_flintbraid'), '');
console.log('thunderanvil ok');
