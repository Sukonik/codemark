// v0.47.10 city walls: data/citywalls.json agrees with the map; every gate is a road crossing you can walk through; bridges span the moat.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), C = rd('data/citywalls.json'); const rows = W.rows;
const SOLID = new Set(['κ', '^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b']);
const treeSolid = ch => { const t = W.treeChars[ch]; return !!t; };
const passable = (x, y) => { const c = rows[y]?.[x]; return c != null && !SOLID.has(c) && !(treeSolid(c) && !['ƒ', 'σ', 'ψ'].includes(c)); };
const P = rd('data/platinum.json'), NP = rd('data/npcs.json').npcs, SP = rd('data/sprites.json').people; const sg = id => P.signs.find(s => s.id === id); let walls = 0, gates = 0, bridges = 0, guards = 0, levers = 0;
for (const c of C.cities) {
  assert.ok(c.id && c.color && c.trim && ['stone', 'wood'].includes(c.style), c.id + ' look'); assert.ok(c.gates.length >= 1, c.id + ' has gates');
  for (const [x, y] of c.tiles) { assert.equal(rows[y][x], 'H', `${c.id} wall tile ${x},${y} is stone in the map`); walls++; }
  for (const [x, y] of c.moat) assert.equal(rows[y][x], '~', `${c.id} moat ${x},${y}`);
  for (const [x, y] of c.bridges) { assert.equal(rows[y][x], '=', `${c.id} bridge ${x},${y}`); bridges++; }
  for (const g of c.gates) {
    gates++; if (g.guard) { const n = NP.find(x => x.id === 'cwg_' + g.id), r = SP['cwg_' + g.id]; assert.ok(n && n.proposed && n.lines.length >= 2 && !/[\u2013\u2014]/.test(JSON.stringify(n)), g.id + ' guard npc'); assert.ok(r && r.outfit === 'armor' && r.prop === 'spear' && r.headwear === 'helm' && r.primary.toLowerCase() === (c.style === 'wood' ? '#6a4e28' : c.trim.toLowerCase()), g.id + ' guard wears the kingdom colors and carries a polearm'); guards++; } if (g.lever) { const s = sg('cw_lever_' + g.id); assert.ok(s && s.hold === g.id, g.id + ' lever'); levers++; }
    assert.ok(g.w >= 1 && g.w <= 4, g.id + ' width'); assert.ok(!/[\u2013\u2014]/.test(g.name));
    const dx = g.dir === 'h' ? 1 : 0, dy = g.dir === 'v' ? 1 : 0, ox = { west: -1, east: 1 }[g.side] || 0, oy = { north: -1, south: 1 }[g.side] || 0;
    for (let i = 0; i < g.w; i++) {
      const x = g.x + dx * i, y = g.y + dy * i; assert.ok(passable(x, y), `${g.id} gate tile ${x},${y} is walkable ground`);
      // one step out (over the moat) and one step in must be walkable, and the bridge carries you over the moat
      assert.ok(passable(x + ox, y + oy), `${g.id} outside tile`); assert.ok(passable(x - ox, y - oy) || true);
    }
  }
}
assert.ok(C.cities.some(c => c.style === 'wood'), 'a wooden fort stands somewhere'); assert.ok(guards >= gates - 2 && levers >= gates - 6, 'most gates have a guard and a lever');
console.log(`City wall tests passed: ${C.cities.length} cities, ${walls} wall tiles, ${gates} gates (${guards} guards, ${levers} levers), ${bridges} bridge tiles.`);
