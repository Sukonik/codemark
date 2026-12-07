// v0.21.10 intelligent maps: data checks (layers, informants, the Ines explainer, the pref).
import fs from 'node:fs'; import assert from 'node:assert/strict';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url)));
const maps = rd('maps.json'), npcs = rd('npcs.json').npcs, fol = rd('followers.json').followers, world = rd('world.json');
const I = maps.intelligent; assert.ok(I);
assert.ok(npcs.some(n => n.id === I.explainer), 'explainer is a real npc');
const roles = new Set(fol.map(f => f.role)), srcs = new Set(['bases', 'fires', 'chests', 'caves', 'caches']);
for (const L of I.layers) {
  assert.ok(srcs.has(L.src), 'known source ' + L.id);
  if (L.party?.role) assert.ok(roles.has(L.party.role), 'real follower role ' + L.id);
  for (const id of L.party?.ids || []) assert.ok(fol.some(f => f.id === id), 'real follower ' + id);
  if (L.told) assert.ok(I.informants[L.told], 'told layers have an informant ' + L.id);
  assert.ok(!/—|–/.test(L.why + L.label), 'no em dashes');
}
for (const id of Object.keys(I.informants)) assert.ok(npcs.some(n => n.id === id), 'informant npc ' + id);
for (const l of [...I.explain, I.yesSay, I.noSay, ...Object.values(I.informants).map(x => x.line)]) assert.ok(!/—|–/.test(l), 'no em dashes: ' + l);
assert.equal(new Set(I.layers.map(l => l.id)).size, I.layers.length);
assert.ok(world.fires.length && world.chests.length && world.caches.length);
console.log('intelligent maps data ok');
