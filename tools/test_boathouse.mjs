// v0.21.8: Saltby gets a real Boathouse next to the pier, and the Snow Monkey and Wild Boar get new paper-cut art.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const W = rd('world'), B = rd('businesses'), S = rd('sprites'), N = rd('npcs').npcs;
const bh = W.buildings.find(b => b.id === 'saltby_boathouse'); assert.ok(bh && bh.kind === 'shop' && bh.look === 'boathouse' && bh.keeper === 'Nils Ottar');
const pier = W.docks.find(d => d.id === 'saltby_pier'); assert.ok(Math.hypot(bh.x - pier.rect[0], bh.y - pier.rect[1]) < 12, 'it stands beside the pier');
assert.ok(B.shops.saltby_boathouse.boatyard, 'it opens the boatyard'); assert.ok(N.find(n => n.id === 'nils'));
assert.ok(!/[—–]/.test(JSON.stringify(bh) + JSON.stringify(B.shops.saltby_boathouse)));
for (const [id, v] of [['wild_boar', 'wild_boar'], ['snow_monkey', 'snow_monkey']]) { const r = S.mobs[id].recipe; assert.equal(r.category, 'fauna'); assert.equal(r.variant, v); }
const fauna = fs.readFileSync(new URL('../sprite-studio/versions/v6/fauna.js', import.meta.url), 'utf8');
for (const v of ['wild_boar', 'snow_monkey']) assert.ok(fauna.includes(`v === '${v}'`) && fauna.includes(`'${v}'`), v + ' is drawn');
console.log('boathouse ok');
