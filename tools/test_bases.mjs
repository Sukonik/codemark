// v0.20.3 Enemy bases: real buildings, flank lands reached by path, guards shared with hostage jobs, prizes, bounties and respawn.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, W = D.world, rows = W.rows, BS = D.bases;
const SOLID = new Set(['~', 'T', 'R', 'H', 'J', 'V', 'A', 'Y', 'G', 'K']);
// 1. data and buildings
assert.equal(BS.bases.length, 24);   // v0.25.4.1: four Three Crowns camps in the Barren Reach sand assert.ok(BS.flanks.length === 6);
const kinds = new Set(BS.bases.map(b => b.kind)); for (const k of ['bandit', 'ninja', 'hireling', 'rebel', 'cossack', 'viking']) assert.ok(kinds.has(k) && BS.kinds[k], k);
for (const b of BS.bases) {
  const bl = G.baseBuilding(b.id); assert.ok(bl && bl.kind === 'base' && bl.look, b.id + ' has a building');
  assert.ok(BS.kinds[b.kind] && b.garrison.length && b.prize.gold > 0 && b.rumor && (b.late || (b.tell.length && b.board.length)) && b.power >= 1, b.id + ' fields');
  for (const g of b.garrison) assert.ok(G.enemyDef(g.enemy) && D.sprites.mobs[g.enemy], b.id + ' enemy ' + g.enemy);
  for (const it of Object.keys(b.prize.items || {})) assert.ok(G.item(it), b.id + ' prize item ' + it);
  const OPEN = b.late ? '.n' : '.'; assert.ok(OPEN.includes(rows[bl.door[1]][bl.door[0]]), b.id + ' door tile is open');
  for (let y = bl.door[1]; y <= bl.door[1] + 4; y++) for (let x = bl.door[0] - 4; x <= bl.door[0] + 4; x++) assert.ok(OPEN.includes(rows[y][x]), b.id + ' yard is open');
  for (const rid of b.rescues) { const r = G.rescueDef(rid); assert.equal(r.base, b.id, rid + ' knows its base'); assert.ok(Math.abs(r.site[0] - bl.door[0]) <= 6 && r.site[1] - bl.door[1] >= 1 && r.site[1] - bl.door[1] <= 3, rid + ' is held in the base yard'); }
  for (const inn of b.tell) assert.ok(D.biz.shops[inn]?.rooms, b.id + ' tells at a real inn ' + inn);
  for (const bd of b.board) assert.ok(D.rescues.boards.includes(bd), b.id + ' board ' + bd);
}
for (const r of D.rescues.rescues) if (r.base) assert.ok(G.baseDef(r.base).rescues.includes(r.id));
// no base building overlaps another building, a plot or a person
const cover = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (const b of W.buildings.filter(x => x.kind === 'base')) {
  for (const o of W.buildings) if (o !== b) assert.ok(!cover({ x: b.x - 1, y: b.y - 1, w: b.w + 2, h: b.h + 2 }, o), b.id + ' clear of ' + o.id);
  for (const p of D.land.plots) assert.ok(!cover(b, { x: p.rect[0], y: p.rect[1], w: p.rect[2], h: p.rect[3] }), b.id + ' clear of plot ' + p.id);
  for (const n of D.npcs.npcs) if (n.x != null) assert.ok(!(n.x >= b.x - 1 && n.x <= b.x + b.w && n.y >= b.y - 1 && n.y <= b.y + b.h), b.id + ' not on ' + n.id);
}
// 2. every base, and every hostage, can be walked to from the start by path (buildings block)
const blocked = new Uint8Array(W.width * W.height); rows.forEach((r, y) => [...r].forEach((c, x) => { if (SOLID.has(c)) blocked[y * W.width + x] = 1; }));
for (const b of W.buildings) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) blocked[y * W.width + x] = 1;
const seen = new Uint8Array(W.width * W.height), q = [[W.spawn[0], W.spawn[1]]]; seen[W.spawn[1] * W.width + W.spawn[0]] = 1;
for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W.width || ny >= W.height) continue; const k = ny * W.width + nx; if (seen[k] || blocked[k]) continue; seen[k] = 1; q.push([nx, ny]); } }
const reach = (x, y) => !!seen[y * W.width + x];
for (const b of BS.bases) { const bl = G.baseBuilding(b.id); assert.ok(reach(bl.door[0], bl.door[1] + 1), b.id + ' is reachable on foot'); for (const rid of b.rescues) assert.ok(reach(...G.rescueDef(rid).site), rid + ' reachable'); }
// flank lands sit in the mountain wall and join the old map by path
for (const f of BS.flanks) { assert.ok(W.places.some(p => p.id === f.id && p.name === f.name), f.id + ' is a named place'); for (const p of f.paths) assert.ok(reach(p[0], p[1]) && reach(p[2], p[3]), f.id + ' path is walkable from the old map'); assert.ok(f.rect[0] <= 10 || f.rect[2] >= 150, f.id + ' is east or west of the old maps'); }
const inFlank = b => BS.flanks.find(f => G.baseBuilding(b.id).x >= f.rect[0] && G.baseBuilding(b.id).x <= f.rect[2] && G.baseBuilding(b.id).y >= f.rect[1] && G.baseBuilding(b.id).y <= f.rect[3]);
for (const b of BS.bases.filter(x => x.kingdom === 'k1' || x.kingdom === 'applewick')) assert.ok(inFlank(b), b.id + ' (Kingdom 1 / Applewick) stands in an east or west region');
for (const b of BS.bases.filter(x => x.region.startsWith('Lyceria,'))) { const bl = G.baseBuilding(b.id); assert.ok(bl.x >= 60 && bl.x + bl.w <= 148, b.id + ' stands on the edge of Lyceria itself'); }
// 3. the clear: prize, standing, respawn, repeat
S = fresh(); const wy = G.baseDef('harrow_lodge'), total = G.baseTotal('harrow_lodge'); assert.equal(total, 3);
assert.equal(G.baseStatus('harrow_lodge'), 'open'); assert.equal(G.baseLeft('harrow_lodge'), 3);
let gold = S.gold, k1 = S.kingdom.standing;
G.baseKill('harrow_lodge'); G.baseKill('harrow_lodge'); assert.equal(G.baseStatus('harrow_lodge'), 'fighting'); assert.equal(G.baseLeft('harrow_lodge'), 1);
const done = G.baseKill('harrow_lodge'); assert.ok(done && done.gold === wy.prize.gold && done.bounty === 0);
assert.equal(S.gold, gold + wy.prize.gold); assert.equal(S.inv.hide, 2); assert.equal(S.kingdom.standing, k1 + 2); assert.equal(G.baseStatus('harrow_lodge'), 'cleared'); assert.equal(G.baseLeft('harrow_lodge'), 0);
assert.equal(G.baseKill('harrow_lodge'), null, 'a cleared base has nobody left to kill');
S.time.day += 3; assert.ok(!G.baseUp('harrow_lodge')); S.time.day += 1; assert.ok(G.baseUp('harrow_lodge'), 'the lodge refills after four days'); assert.equal(G.baseLeft('harrow_lodge'), 3);
gold = S.gold; for (let i = 0; i < 3; i++) G.baseKill('harrow_lodge'); assert.equal(S.gold, gold + Math.round(wy.prize.gold * 0.3)); assert.equal(S.inv.hide, 2, 'items come once'); assert.equal(S.kingdom.standing, k1 + 2, 'standing comes once'); assert.equal(S.bases.harrow_lodge.clears, 2); assert.equal(G.basesCleared(), 2);
assert.equal(G.baseRespawn('viking_camp'), 2, 'vikings keep coming');
// 4. bounties: pick up at an inn, extra gold on the clear, shown in the quest list
S = fresh(); assert.ok(G.baseOffers('windfall_inn', 'tell').some(b => b.id === 'harrow_lodge')); assert.ok(G.baseOffers('lamplit_cup', 'board').some(b => b.kingdom === 'k2') && G.baseOffers('lamplit_cup', 'board').some(b => b.kingdom === 'k1'), 'later inns tell of older lands too');
assert.ok(G.baseTake('harrow_lodge') && !G.baseTake('harrow_lodge')); assert.ok(!G.baseOffers('windfall_inn', 'tell').some(b => b.id === 'harrow_lodge'));
assert.deepEqual(G.basesTaken().map(b => b.id), ['harrow_lodge']); assert.equal(G.baseStatus('harrow_lodge'), 'taken');
gold = S.gold; for (let i = 0; i < 3; i++) G.baseKill('harrow_lodge'); assert.equal(S.gold, gold + wy.prize.gold + wy.bounty); assert.equal(S.bases.harrow_lodge.taken, 0); assert.deepEqual(G.basesTaken(), []);
assert.ok(G.baseNews('windfall_inn').some(t => /Harrow Bandit Lodge/.test(t)));
// 5. guards and hostage captors are the same men: the base does not clear while a captor of an open job stands
S = fresh(); G.acceptRescue('harrow_wick'); assert.ok(G.baseRescueRuns('harrow_lodge'));
for (let i = 0; i < 3; i++) G.baseKill('harrow_lodge'); assert.equal(G.baseStatus('harrow_lodge'), 'fighting', 'captors of the job still stand');
G.rescueState('harrow_wick').kills = 3; G.baseKill('harrow_lodge'); assert.equal(G.baseStatus('harrow_lodge'), 'cleared');
// 6. peace: the cossack camp stands down once Ilya's deal is struck
S = fresh(); assert.ok(!G.basePeace('red_camp')); S.flags.cossackPeace = true; assert.ok(G.basePeace('red_camp'));
// 7. old saves: new field fills in, nothing else moves
const old = G.newState('T', 'H', crest); delete old.bases; G.setState(G.migrate(JSON.parse(JSON.stringify(old)))); assert.deepEqual(G.S.bases, {});
// 8. Ilya does not ask for the rescue
const ilya = D.npcs.npcs.find(n => n.id === 'ilya_voronin'); assert.ok(!/free the ladies/i.test(ilya.lines.join(' ') + D.applewick.cossacks.wait.join(' ')) && /gold|purse|coin/i.test(D.applewick.cossacks.wait.join(' ')) && /talk/i.test(D.applewick.cossacks.wait.join(' ')));
// 9. Status data
for (const k of D.status.kingdoms) { assert.ok(k.name && (k.tiers || k.tiersFrom) && k.stand); if (k.gate) assert.ok(G.npcInfo(k.gate.guard), k.id + ' gate guard exists'); }
// 10. text style
for (const b of BS.bases) for (const t of [b.rumor, b.name]) assert.ok(!/—|–/.test(t), b.id + ' no dashes');
console.log('bases ok');
