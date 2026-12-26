// v0.46 Kingdom 9: pool pavilions (pools, hot tubs, relaxation service) and estate hamlets.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
fresh(); const W = D.world, P = D.platinum, S = G.S, N = id => D.npcs.npcs.find(n => n.id === id);
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']); const walk = (x, y) => { const c = W.rows[y][x]; return !SOLID.has(c) && !W.treeChars[c]; };
const seen = new Set(['271,141']), q = [[271, 141]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, k = a + ',' + b; if (!seen.has(k) && a >= 204 && a <= 324 && b >= 117 && b <= 262 && (walk(a, b) || W.rows[b][a] === '=')) { seen.add(k); q.push([a, b]); } } }
assert.ok(P.pools.length >= 12, 'pavilions: ' + P.pools.length);
for (const p of P.pools) {
  for (const [nm, r, min] of [['pool', p.pool, 16], ['tub', p.tub, 9]]) { let n = 0; for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) { assert.equal(W.rows[y][x], '~', p.id + ' ' + nm + ' is water'); n++; } assert.ok(n >= min, p.id + ' ' + nm + ' is big enough to swim in: ' + n); }
  assert.ok(p.pool[3] - p.pool[1] >= 2 && p.tub[3] - p.tub[1] >= 2, 'wide enough for the swim hitbox'); const [dx0, dy0, dx1, dy1] = p.deck; for (let y = dy0; y <= dy1; y++) for (let x = dx0; x <= dx1; x++) assert.ok(W.rows[y][x] === 'P' || W.rows[y][x] === '~', 'deck ' + x + ',' + y);
  assert.ok(seen.has(p.service.join(',')), p.id + ' lounge reachable on foot'); for (const [x, y] of [...p.loungers, p.umbrella]) assert.ok(W.rows[y][x] === 'P');
  const s = P.sites.find(x => x.id === p.estate), cx = (s.rect[0] + s.rect[2]) / 2, cy = (s.rect[1] + s.rect[3]) / 2; assert.ok(p.annex || Math.hypot(p.deck[0] - cx, p.deck[1] - cy) <= 36, p.id + ' stays near its manor');
  const att = N(p.attendant); assert.ok(att && att.estate === p.estate && att.pavilion === p.id && att.x >= dx0 && att.x <= dx1 && att.y >= dy0 && att.y <= dy1, 'attendant stands on the deck');
  for (const n of D.npcs.npcs) if (n.id !== att.id && n.x >= dx0 && n.x <= dx1 && n.y >= dy0 && n.y <= dy1) assert.fail(n.id + ' stands on the deck of ' + p.id);
  assert.ok(W.places.find(x => x.id === p.id), 'a place for ' + p.id);
  // pools and tubs behave like springs
  const b1 = G.waterBodyAt(p.pool[0] + 1, p.pool[1] + 1), b2 = G.waterBodyAt(p.tub[0] + 1, p.tub[1] + 1); assert.ok(b1 && !G.isHotWater(b1) && b2 && G.isHotWater(b2), 'cool pool, hot tub'); assert.equal(G.waterBodyAt(dx0, dy0), null, 'the deck is not water');
}
assert.ok(P.pools.some(p => p.estate === '03') && P.pools.some(p => p.estate === '14'), 'the beach resorts have pavilions');
// service: the owner must have been met; costs gold; heals and buffs; the bond happens once a day
const p = P.pools[0], PV = P.pavilion, owner = P.sites.find(s => s.id === p.estate).member; assert.equal(PV.services.length, 4);
S.gold = 500; S.hp = 10; S.maxHp = 40; let r = G.pavilionService(p.id, 'massage'); assert.ok(!r.ok && /Meet .* first/.test(r.msg), 'by invitation: ' + r.msg); assert.equal(S.gold, 500);
G.meet(owner); S.followers.cap = 6; const FID = P.sites.map(x => x.member).filter(m => m !== owner).slice(0, 2); for (const id of FID) { G.meet(id); assert.ok(G.joinParty(id), id); }
const g0 = S.gold; r = G.pavilionService(p.id, 'refreshments'); assert.ok(r.ok && S.gold === g0 - 15 && S.hp > 10 && S.springs.buff.label === 'Refreshed'); assert.match(r.msg, /iced tea/);
S.status.poison = 4; r = G.pavilionService(p.id, 'towels'); assert.ok(r.ok && !S.status.poison, 'cures poison');
const aff = () => FID.map(id => S.markbook.met[id].affection); const a0 = aff(); r = G.pavilionService(p.id, 'full'); assert.ok(r.ok && S.hp === 40 && r.bonded >= 1 && aff().every((a, i) => a >= a0[i]) && /your .* follower/.test(r.msg), r.msg); assert.equal(S.springs.buff.label, 'Pavilion service');
r = G.pavilionService(p.id, 'full'); assert.equal(r.bonded, 0, 'followers warm to you once a day'); S.gold = 5; assert.ok(!G.pavilionService(p.id, 'massage').ok, 'cannot afford it');
// estate hamlets
assert.ok(P.hamlets.length >= 4); for (const h of P.hamlets) { assert.ok(h.shops.length >= 2); for (const id of h.shops) { const b = W.buildings.find(x => x.id === id), cfg = D.biz.shops[id]; assert.ok(b && cfg && cfg.proposed && cfg.sells.length, id); assert.ok(seen.has(b.door.join(',')), id + ' door reachable'); const s = P.sites.find(x => x.id === h.estate); assert.ok(h.annex || Math.hypot(b.x - s.rect[0], b.y - s.rect[1]) <= 80, id + ' within a walk of the manor'); } assert.ok(W.places.find(x => x.id === h.id)); }
const old = JSON.parse(JSON.stringify(S)); delete old.pavilion; G.setState(old); assert.deepEqual(G.S.pavilion, { bondDay: 0, uses: 0 });
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(/pavilionMenu\(p\)/.test(w) && /makePavilions\(\)/.test(w) && /kind: 'pavilion'/.test(w)); assert.ok(!/\u2014/.test(JSON.stringify(P.pavilion)));
console.log('Kingdom 9 pavilion tests passed: pools, hot tubs, service, hamlets.');
