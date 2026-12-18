// v0.39.7.4.1 Estate life: crops, hives and cattle are drawn where they are grown, nothing floats over people's heads, and people tell you what they are doing when asked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), HL = rd('data/heartland.json'), NJ = rd('data/npcs.json').npcs, TR = rd('data/trees.json').trees, IT = rd('data/items.json').items, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows];
const at = (x, y) => rows[y + N0][x], count = (s, ch) => { const [x, y, w, h] = s.rect; let n = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (at(i, j) === ch) n++; return n; };
const WANT = { golden_pineapple: ['φ', 'ω'], passion_valley: ['ω', 'λ'], crimson_hibiscus: ['ψ', 'σ'], mandarin_coast: ['μ', 'π'], jadeleaf: ['σ'], silver_blossom: ['π', 'μ', 'λ'], golden_harvest: ['ξ'], emerald_fields: ['ι', 'ν'], silver_orchard_winery: ['π', 'μ'], sunset_winery: ['φ', 'ω'], crimson_flower_winery: ['ω', 'ψ'], golden_blossom_apiary: ['Ħ', 'ψ'], tropical_honey: ['Ħ', 'ψ'] };
for (const [id, chars] of Object.entries(WANT)) { const s = HL.sites.find(x => x.id === id); for (const ch of chars) assert.ok(count(s, ch) >= 3, `${id} shows ${ch}`); }
for (const id of ['golden_blossom_apiary', 'tropical_honey']) assert.ok(count(HL.sites.find(s => s.id === id), 'Ħ') >= 6, id + ' has a row of hives');
assert.ok(count(HL.sites.find(s => s.id === 'imperial_rice_winery'), 'ρ') >= 40 && count(HL.sites.find(s => s.id === 'golden_harvest'), 'ρ') >= 40, 'rice paddies');
for (const [sp, ch] of Object.entries({ mandarin_tree: 'μ', pear_tree: 'π', kiwi_arbor: 'λ', tea_bush: 'σ', pineapple_plant: 'φ', hibiscus_bush: 'ψ', passion_vine: 'ω', cabbage_patch: 'ξ', bean_poles: 'ι', soy_patch: 'ν', bee_hive: 'Ħ' })) { assert.deepEqual(W.treeChars[ch], [sp, 0]); const t = TR.find(x => x.id === sp); assert.ok(t && ['logs', 'plant_fiber'].includes(t.item) && t.drops.every(d => IT.find(i => i.id === d.item)), sp); }
const hive = TR.find(t => t.id === 'bee_hive'); assert.ok(hive.drops.some(d => d.item === 'honey') && hive.shape === 'hive');
for (const id of ['green_valley_ranch', 'highland_cattle']) { const f = W.fauna.filter(a => a.zone === id + '_pasture'); assert.ok(f.some(a => a.animal === 'cow'), id + ' has cattle'); const s = HL.sites.find(x => x.id === id); for (const a of f) assert.ok(a.rect[0] >= s.rect[0] && a.rect[2] <= s.rect[0] + s.rect[2], 'inside the ranch'); }
// no floating text: nothing over heads, and the people tell you when asked
const world = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(!world.includes('_actAt') && !/n\.act = G\.manorVisitDay/.test(world), 'no floating chore text');
const mj = fs.readFileSync(new URL('../js/manors.js', import.meta.url), 'utf8'); assert.ok(mj.includes('What are you working on?') && mj.includes('handTalk'));
const crew = NJ.filter(n => n.manor || n.hand); assert.ok(crew.length >= 68); for (const n of crew) { assert.ok(!n.act, n.id + ' has no floating act'); assert.ok(n.doing?.length && n.doing.every(l => l.length > 20 && !/—/.test(l) && !/^(tends|checks|waters)\b/.test(l)), n.id + ' tells you what they do in a sentence'); }
console.log('Estate art tests passed.');
