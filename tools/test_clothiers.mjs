// v0.42.2 Clothing stores and swim shops: every kingdom has both, doors are reachable, stock exists, regional specials are sold only in their hub, deals are real.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const D = G.D, W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0]?.[x];
const cl = W.buildings.filter(b => b.id.startsWith('cl_')); assert.equal(cl.length, 34, '13 hubs plus UNIMODE and SHOHAN SUN (v0.46.4), four island shops (v0.46.16) and Markmel (v0.46.17)');
const HUB = { kingsreach: 'Aldermark', lyceria: 'Lyceria', voltgard: 'Voltgard', yuhold: 'Yuhold', tirtana: 'Thalassor', lumot: 'Shademere', bluepier: 'Oriomark', nanhai: 'Kingdom 8', dr_tangelo: "Dragon's Reach", ws_city: 'Wisdom', saltby: 'frontier', cairn: 'frontier' };
for (const hub of Object.keys(HUB)) for (const kind of ['cloth', 'swim']) { const b = cl.find(x => x.id === `cl_${hub}_${kind}`); assert.ok(b && b.kind === 'shop', hub + ' ' + kind); assert.ok(D.biz.shops[b.id]?.sells?.length >= 6, b.id + ' has stock'); }
const walk = c => '.,:%=nj'.includes(c) && c !== undefined;
for (const b of cl) {
  assert.ok(!cl.some(o => o !== b && !(o.x > b.x + b.w + 1 || o.x + o.w < b.x - 1 || o.y > b.y + b.h + 1 || o.y + o.h < b.y - 1)), b.id + ' does not touch another new shop');
  assert.ok(walk(t(b.door[0], b.door[1])) && walk(t(b.door[0], b.door[1] + 1)), b.id + ' door is on open ground');
  const seen = new Set([b.door.join()]), q = [[b.door[0], b.door[1] + 1]]; let road = false; seen.add(q[0].join());
  while (q.length && seen.size < 4000 && !road) { const [x, y] = q.shift(); if (t(x, y) === ':') { road = true; break; } for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + dx, y + dy]; if (!seen.has(n.join()) && walk(t(...n))) { seen.add(n.join()); q.push(n); } } }
  assert.ok(road, b.id + ' reaches a road');
  assert.ok(!W.chests.some(c => c.x >= b.x && c.x < b.x + b.w && c.y >= b.y && c.y < b.y + b.h), b.id + ' covers no chest');
  assert.ok(!D.npcs.npcs.some(n => n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y < b.y + b.h), b.id + ' covers no person');
  assert.ok(!W.lamps.some(l => l[0] >= b.x && l[0] <= b.x + b.w && l[1] >= b.y && l[1] <= b.y + b.h), b.id + ' has no lamp poking through');
  assert.ok(!/\u2014/.test(JSON.stringify([b, D.biz.shops[b.id]])), 'no em dashes');
}
const WD = D.wardrobe, items = new Set(D.items.items.map(i => i.id));
for (const st of WD.styles) if (st.only) { const sold = cl.filter(b => D.biz.shops[b.id].sells.some(o => o.give?.[st.item])).map(b => b.id.split('_').slice(1, -1).join('_')); assert.deepEqual([...new Set(sold)], [st.only], st.id + ' is sold only in its hub'); }
for (const b of cl) for (const o of D.biz.shops[b.id].sells) for (const i of Object.keys(o.give)) assert.ok(items.has(i), i + ' exists');
const bundles = cl.filter(b => D.biz.shops[b.id].sells.some(o => o.id.startsWith('bundle_'))), disc = cl.filter(b => D.biz.shops[b.id].sells.some(o => WD.styles.find(s => s.item && o.give[s.item] && Object.keys(o.give).length === 1 && o.price < s.price)));
assert.ok(bundles.length >= 8 && disc.length >= 10, 'bundles and discounts exist: ' + bundles.length + ' ' + disc.length);
const her = D.biz.shops['cl_lyceria_swim'].sells.find(o => o.id === 'bundle_her_beach'); assert.ok(her.price < ['wd_swim_onepiece', 'wd_swim_twopiece', 'wd_swim_sport'].reduce((a, i) => a + WD.styles.find(s => s.item === i).price, 0), 'a bundle is a real saving');
assert.ok(WD.styles.filter(s => s.only).length >= 12 && WD.styles.filter(s => s.set === 'swim').length >= 22);
console.log('Clothiers tests passed: 28 shops, specials, bundles and discounts.');
