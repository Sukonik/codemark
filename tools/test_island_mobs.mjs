// v0.28.5 Island land mobs: Coco Crab, Eclipse Fox Bat, Mirage Heron, Cinder Skink.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8');
const names = ['coco_crab', 'eclipse_fox_bat', 'mirage_heron', 'cinder_skink'];
const items = new Set(D.items.items.map(i => i.id));
const maravel = W.places.find(p => p.id === 'maravel');
for (const id of names) {
  const e = D.items.enemies[id]; assert.ok(e, id + ' defined'); assert.ok(tex.includes(`'${e.sprite}'`), id + ' has art');
  assert.ok(items.has(e.drop), id + ' drop item exists'); assert.ok(e.tip && !/—/.test(e.tip), id + ' has a tip, no em dashes');
  assert.ok(e.hp > 0 && e.damage > 0 && e.xp > 0 && !e.sea, id + ' is a land mob');
  const sp = W.spawns.filter(s => s.enemy === id); assert.ok(sp.length, id + ' spawns');
  for (const s of sp) {
    assert.ok(maravel.wildRects.some(r => r[0] === s.rect[0] && r[1] === s.rect[1] && r[2] === s.rect[2] && r[3] === s.rect[3]), id + ' rect is wild');
    for (const q of D.land.plots.filter(q => q.place === 'maravel')) { const [x, y, w, h] = q.rect; assert.ok(s.rect[2] < x - 1 || s.rect[0] > x + w || s.rect[3] < y - 1 || s.rect[1] > y + h, `${id} stays off plot ${q.id}`); }
    for (const b of W.buildings) if (b.id?.startsWith('mv_')) assert.ok(b.x < s.rect[0] - 6 || b.x > s.rect[2] + 2 || b.y < s.rect[1] - 5 || b.y > s.rect[3] + 1, `${id} stays off ${b.id}`);
    const land = [...Array(s.rect[3] - s.rect[1] + 1).keys()].some(dy => [...Array(s.rect[2] - s.rect[0] + 1).keys()].some(dx => '.,:%nP48W'.includes(W.rows[s.rect[1] + dy][s.rect[0] + dx])));
    assert.ok(land, id + ' rect has walkable ground');
  }
}
assert.equal(D.items.enemies.eclipse_fox_bat.hours[0], 19); assert.ok(D.items.enemies.mirage_heron.spit);
console.log('island mobs ok');
