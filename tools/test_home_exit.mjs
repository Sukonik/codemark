// v0.39.1.1: leaving any home must put you on a free tile (Rosegold Manor's exit used to land inside the workshop wall next door and froze you).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const W = rd('data/world.json'), I = rd('data/interiors.json').homes, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows];
const SOLIDCH = new Set(['^', '~', 'T', 'R', 'Q', 'H', 'J', 'V', 'A', 'Y', 'G', 'K', 'b', 'κ']);
const inB = (x, y) => [...W.buildings, ...W.pois].some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
const open = (x, y) => !SOLIDCH.has(rows[y + N0]?.[x] || 'H') && !inB(x, y);
for (const h of I) { const [x, y] = h.out; assert.ok([[x, y + 1], [x, y], [x, y - 1], [x - 1, y + 1], [x + 1, y + 1]].some(([a, b]) => open(a, b)), h.id + ' has a free tile to step out onto'); }
const src = fs.readFileSync(new URL('../js/interior.js', import.meta.url), 'utf8'); assert.ok(/export function leaveHome[\s\S]*find\(/.test(src), 'leaveHome picks a free tile');
console.log('Home exit tests passed.');
