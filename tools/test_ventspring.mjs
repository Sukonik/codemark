// v0.33.5 The Vent Spring and the Coral Sand Garden (DRAFT).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
const D = G.D, W = D.world, row = (x, y) => (W.north.rows.concat(W.rows))[y + W.north.rows.length][x];
const sp = W.buildings.find(b => b.id === 'cs_vent_spring'), sg = W.buildings.find(b => b.id === 'cs_sand_garden');
assert.ok(sp && sp.look === 'onsen' && sg && sg.look === 'sandgarden');
for (const b of [sp, sg]) { assert.equal(row(b.door[0], b.door[1]), ':', b.id + ' door is a road'); assert.equal(row(b.x + 1, b.y + 1), '%', b.id + ' is built'); }
const shop = D.biz.shops.cs_vent_spring; assert.ok(shop.proposed && shop.rooms.some(r => r.kind === 'bath') && shop.rooms.some(r => r.kind === 'night') && shop.rooms.every(r => r.fee <= 10));
for (const s of shop.sells) for (const k of Object.keys(s.give)) assert.ok(G.item(k), k);
const pl = W.places.find(p => p.id === 'coral_square'); for (const b of [sp, sg]) assert.ok(b.x >= pl.rect[0] && b.x + b.w <= pl.rect[2] && b.y >= pl.rect[1], b.id + ' inside Coral Square');
for (const n of D.npcs.npcs) for (const b of [sp, sg]) assert.ok(!(n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y < b.y + b.h), n.id + ' not inside ' + b.id);
assert.ok(!/—/.test(JSON.stringify(shop) + JSON.stringify(sp.lines) + JSON.stringify(sg.lines)));
console.log('Vent spring tests passed.');
