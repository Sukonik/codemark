// v0.36.19 The Swamp Guides: guild, gaff, lodge, followers (guild membership is the only gate).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D;
const g = G.guildDef('swamp_guides'); assert.ok(g && g.kingdom === 6 && g.base === 'Lumot');
const b = D.world.buildings.find(x => x.id === 'lm_lodge'); assert.ok(b && b.kind === 'guild' && b.guild === 'swamp_guides');
const w = G.weaponDef('guides_gaff'); assert.ok(w && w.guild === 'swamp_guides');
assert.ok(D.npcs.npcs.find(n => n.name === g.leader), 'leader exists');
assert.ok(D.crest.deeds.find(d => d.id === 'combat:swamp_guides'));
const ids = ['lagring_sapa', 'tonio_bakawan', 'mina_dapo'];
for (const id of ids) {
  const f = D.followers.followers.find(x => x.id === id); assert.ok(f && f.guild === 'swamp_guides' && f.talk.romance.length >= 6, id);
  assert.ok(D.npcs.npcs.find(n => n.id === id && n.proposed), id + ' proposed npc'); assert.ok(D.sprites.people[id], id + ' sprite');
}
assert.ok(!/[—–]/.test(JSON.stringify([g, w, ids.map(i => D.followers.followers.find(x => x.id === i))])), 'no em dashes');
S.gold = 1000; S.skills.melee = 99999; assert.equal(G.guildWhy('swamp_guides'), ''); assert.ok(G.joinGuild('swamp_guides')); assert.ok(S.weapons.includes('guides_gaff'));
for (const id of ids) assert.equal(G.recruitWhy(id), '', id + ' recruitable with membership only');
console.log('Swamp Guides tests passed.');
