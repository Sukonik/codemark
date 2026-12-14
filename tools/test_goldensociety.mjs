// v0.37.2 Golden Society roster: 16 members, income and per-kingdom totals match the handoff, art exists, registry entries are proposed.
import assert from 'node:assert/strict'; import fs from 'node:fs';
const J = p => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url)));
const G = J('data/golden_society.json'), M = G.members;
assert.equal(M.length, 16); assert.equal(new Set(M.map(m => m.id)).size, 16);
assert.equal(M.reduce((a, m) => a + m.gold[0], 0), 670); assert.equal(M.reduce((a, m) => a + m.gold[1], 0), 1100);
const K = {}; for (const m of M) { K[m.kingdom] ??= [0, 0]; K[m.kingdom][0] += m.gold[0]; K[m.kingdom][1] += m.gold[1]; }
assert.deepEqual(K, { 1: [50, 95], 2: [110, 190], 3: [200, 320], 4: [80, 135], 5: [50, 85], 6: [180, 275] });
assert.equal(M.filter(m => m.combat).length, 2);
for (const m of M) {
  assert.ok(m.proposed && m.estate && m.estateText && m.physical && m.look.skin && m.look.hair, m.id);
  assert.ok(fs.existsSync(new URL('../docs/art/golden-society/' + m.id + '.svg', import.meta.url)), 'portrait ' + m.id);
  assert.ok(!/—/.test(JSON.stringify(m)), 'no em dashes ' + m.id);
}
for (const g of Object.values(G.groups)) for (const id of g) assert.ok(M.some(m => m.id === id), id);
const kw = M.filter(m => m.family === 'The Kingswell sisters'); assert.equal(kw.length, 3);
assert.ok(M.find(m => m.id === 'klea_kingswell').look.h > M.find(m => m.id === 'kira_kingswell').look.h && M.find(m => m.id === 'kira_kingswell').look.h > M.find(m => m.id === 'kora_kingswell').look.h);
assert.ok(M.find(m => m.id === 'gina_castellan').look.sh > M.find(m => m.id === 'gala_goldshield').look.sh, 'Gina is built broader than Gala');
const reg = J('docs/lore/characters.json').people['The Golden Society (proposed)']; assert.equal(reg.length, 16); assert.ok(reg.every(r => r.proposed));
console.log('Golden Society tests passed.');
