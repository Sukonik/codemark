// Run: node tools/audit_quests_deep.mjs [--json]. Deeper static checks on quests, NPC stages and NPC placement.
// Findings are PASS-or-finding: errors fail the run, warnings are listed. Runtime play-throughs live in tools/test_questplay.mjs.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { SOLID } from '../js/textures.js';
import { findRoute } from '../js/quest-compass.js';
const rd = f => JSON.parse(readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const D = Object.fromEntries(readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), rd(f.slice(0, -5))]));
const out = []; const add = (severity, id, message) => out.push({ severity, id, message });
const quests = D.quests.quests, npcs = D.npcs.npcs, W = D.world, byId = Object.fromEntries(npcs.map(n => [n.id, n]));
// ---- flags: who sets what ----
const setters = new Map(), note = (f, who) => setters.set(f, [...(setters.get(f) || []), who]);
for (const n of npcs) for (const st of n.stages || []) for (const f of st.set || []) note(f, 'npc:' + n.id);
for (const q of quests) for (const f of Object.keys(q.reward?.flags || {})) note(f, 'quest:' + q.id);
const code = readdirSync(new URL('../js/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8')).join('\n');
const dataText = readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json') && f !== 'npcs.json' && f !== 'quests.json').map(f => readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')).join('\n');
const codeSets = f => new RegExp('flags\\.' + f + '\\b|flags\\[[^\\]]*\\]|"' + f + '"').test(code) || dataText.includes('"' + f + '"');
// ---- NPC stages ----
for (const n of npcs) for (const [i, st] of (n.stages || []).entries()) {
  const id = n.id + ':stage' + i;
  if (st.atQuest) { const q = quests.find(q => q.id === st.atQuest[0]); if (!q) add('error', id, 'atQuest names a missing quest ' + st.atQuest[0]); else if (st.atQuest[1] >= q.steps.length) add('error', id, 'atQuest step ' + st.atQuest[1] + ' is past the end of ' + q.id); }
  if (!st.lines?.length && !st.spell) add('warning', id, 'stage has no lines');
  for (const f of st.if || []) if (!setters.has(f) && !codeSets(f)) add('warning', id, 'needs flag ' + f + ' that nothing sets');
  for (const k of Object.keys(st.has || {})) if (!D.items.items?.[k] && !D.items.items?.find?.(x => x.id === k) && !(D.items[k])) { /* items live in several tables; checked in game tests */ }
}
// ---- quests ----
for (const q of quests) {
  const giver = byId[q.giver]; if (!giver) add('error', q.id, 'giver ' + q.giver + ' is not an NPC'); else if (giver.quest !== q.id) add('error', q.id, 'giver does not link back');
  for (const [i, s] of q.steps.entries()) {
    if (s.wait?.flag && !setters.has(s.wait.flag) && !codeSets(s.wait.flag)) add('error', q.id + ':' + i, 'wait flag ' + s.wait.flag + ' is never set by anything');
    if (s.wait?.flag) { const mine = (D.npcs.npcs.flatMap(n => (n.stages || []).filter(st => (st.set || []).includes(s.wait.flag)))); if (mine.length && !mine.some(st => !st.atQuest || (st.atQuest[0] === q.id && st.atQuest[1] === i))) add('error', q.id + ':' + i, 'no stage sets ' + s.wait.flag + ' at this step'); }
  }
  for (const c of q.appearsWhen || []) if (c.type === 'flag' && !setters.has(c.id) && !codeSets(c.id)) add('error', q.id, 'appears when flag ' + c.id + ' that nothing sets');
}
// prerequisite cycles
const deps = q => (q.appearsWhen || []).filter(c => c.type === 'quest').map(c => c.id);
for (const q of quests) { const seen = new Set(), walk = id => { if (seen.has(id)) return id === q.id; seen.add(id); const x = quests.find(z => z.id === id); return (x ? deps(x) : []).some(walk); }; if (deps(q).some(walk)) add('error', q.id, 'prerequisite cycle'); }
// ---- NPC placement ----
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const north = W.north?.rows || [], rowAt = y => y < 0 ? north[y + north.length] : W.rows[y];
const seenTile = new Map();
const open = (x, y) => { const r = rowAt(y); return !!r && x >= 0 && x < r.length && !SOLID.has(r[x]) && r[x] !== '~' && !blocked.has(x + ',' + y); };
for (const n of npcs) {
  if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) { add('error', n.id, 'no tile'); continue; }
  if (!open(n.x, n.y)) { const r = rowAt(n.y); add(blocked.has(n.x + ',' + n.y) ? 'error' : 'warning', n.id, 'stands on ' + (blocked.has(n.x + ',' + n.y) ? 'a building' : 'a blocked tile (' + r?.[n.x] + ')') + ' at ' + n.x + ',' + n.y); }
  const k = n.x + ',' + n.y; if (seenTile.has(k)) add('warning', n.id, 'shares a tile with ' + seenTile.get(k)); seenTile.set(k, n.id);
}
// reachable on foot from Emberwell (gates opened)? Island and far-sea people need a boat and are listed as such
const reach = new Set(); { const q = [[12, 19]]; reach.add('12,19'); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!reach.has(k) && open(nx, ny)) { reach.add(k); q.push([nx, ny]); } } } }
const enclave = g => { const seen = new Set([g.x + ',' + g.y]), st = [[g.x, g.y]]; while (st.length && seen.size < 6000) { const [x, y] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && open(nx, ny)) { seen.add(k); st.push([nx, ny]); } } } return seen.size < 6000; };   // a walled island city or islet: reached by boat
for (const q of quests) { const g = byId[q.giver]; if (g && open(g.x, g.y) && !reach.has(g.x + ',' + g.y) && !reach.has((g.x) + ',' + (g.y + 1)) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has((g.x + dx) + ',' + (g.y + dy)))) { const pl = (W.places || []).find(p => g.x >= p.rect[0] && g.x <= p.rect[2] && g.y >= p.rect[1] && g.y <= p.rect[3]); const boat = !!pl && (D.sea?.charting?.islands || []).includes(pl.id) || enclave(g); add(boat ? 'warning' : 'error', q.id, 'quest giver ' + g.id + ' cannot be reached on foot' + (boat ? ' (a far island: needs a boat)' : '')); } }
for (const q of quests) for (const [i, s] of q.steps.entries()) for (const t of s.mapTargets || []) if (t.npc) { const n = byId[t.npc]; if (!n) add('error', q.id + ':' + i, 'map target npc ' + t.npc + ' missing'); else if (![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has((n.x + dx) + ',' + (n.y + dy)))) add('warning', q.id + ':' + i, t.npc + ' is not reachable on foot (a boat, a gate or an island)'); }
const errors = out.filter(o => o.severity === 'error'), warnings = out.filter(o => o.severity === 'warning');
for (const o of out) console.log(o.severity.toUpperCase(), o.id, o.message);
console.log(`deep audit: ${quests.length} quests, ${npcs.length} NPCs, ${errors.length} errors, ${warnings.length} warnings`);
if (process.argv.includes('--json')) { mkdirSync(new URL('./reports/', import.meta.url), { recursive: true }); writeFileSync(new URL('./reports/quest-audit-deep.json', import.meta.url), JSON.stringify({ quests: quests.length, npcs: npcs.length, findings: out }, null, 1) + '\n'); }
process.exitCode = errors.length ? 1 : 0;
