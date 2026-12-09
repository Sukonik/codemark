// v0.25.2 The Sandglass Guild: the Reach's own combat guild, its scimitar, and six desert followers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// guild, weapon, badge, hall
const g = G.guildDef('sandglass'); assert.ok(g && g.kind === 'combat' && g.leader === 'Zeyna Kessar' && g.base === 'Barren Reach' && !g.locked);
const w = G.weaponDef('dune_scimitar'); assert.ok(w && w.tier === 'guild' && w.guild === 'sandglass' && w.source.ref === 'sandglass' && w.fx.slow.secs > 0);
assert.ok(D.crest.deeds.find(d => d.id === 'combat:sandglass'));
const hall = W.buildings.find(b => b.id === 'br_sandglass'); assert.ok(hall && hall.guild === 'sandglass' && hall.keeper === 'Zeyna Kessar');
assert.ok(hall.x >= 142 && hall.y >= 450 && hall.y + hall.h < 480, 'the hall stands in the Barren Reach');
// reachable from the East Gate road, and Zeyna stands on open sand
const blocked = new Set(); for (const b of W.buildings) for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) blocked.add(i + ',' + j);
const seen = new Set(['189,470']), q = [[189, 470]];
while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!seen.has(k) && nx >= 142 && nx < 258 && ny >= 450 && ny < 506 && !SOLID.has(W.rows[ny][nx]) && !blocked.has(k)) { seen.add(k); q.push([nx, ny]); } } }
assert.ok(seen.has(hall.door.join()), 'the door is reachable'); const zk = D.npcs.npcs.find(n => n.id === 'zeyna_kessar'); assert.ok(zk.proposed && seen.has(zk.x + ',' + zk.y) && !blocked.has(zk.x + ',' + zk.y));
assert.ok(D.sprites.people.zeyna_kessar.iris);
// joining: gold and melee, then the weapon and the perk
S.gold = 1000; S.skills.melee = 99999; assert.equal(G.guildWhy('sandglass'), ''); assert.ok(G.joinGuild('sandglass')); assert.equal(G.guildWhy('sandglass'), 'Member');
assert.ok(S.weapons.includes('dune_scimitar'), 'joining hands over the scimitar'); S.equipped = 'dune_scimitar'; assert.equal(G.guildPerk('damage'), 1); S.equipped = null; assert.equal(G.guildPerk('damage'), 0);
// followers: guild people need the membership and never a quest; Ama and Rosa need neither
const F = G.FD().followers, ids = ['zeyna_kessar', 'darius_kane', 'tobias_penhallow', 'samira_vale', 'ama_owusu', 'rosa_lindqvist'];
for (const id of ids) { const f = F.find(x => x.id === id); assert.ok(f, id); assert.ok(D.npcs.npcs.find(n => n.id === id) && D.sprites.people[id], id + ' npc and sprite');
  assert.ok(f.talk.join.length >= 8 && f.talk.kinship.length >= 4 && f.talk.romance.length >= 6 && f.talk.later.any.length >= 2, id + ' talk set');
  for (const l of [...f.talk.join, ...f.talk.kinship, ...f.talk.romance, f.join, f.buffText, f.guildNudge || '', ...f.advice.map(a => a.text)]) assert.doesNotMatch(l, /[–—]/, id);
  assert.ok(!f.quest, id + ' is never locked behind a quest'); if (f.weapon) assert.ok(G.weaponDef(f.weapon) || ['sword', 'spear'].includes(f.weapon), id + ' weapon'); }
for (const id of ['zeyna_kessar', 'darius_kane', 'tobias_penhallow', 'samira_vale']) assert.equal(F.find(x => x.id === id).guild, 'sandglass');
for (const id of ['ama_owusu', 'rosa_lindqvist']) assert.ok(!F.find(x => x.id === id).guild);
const S2 = G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }); G.setState(S2);
G.meet('darius_kane'); assert.match(G.recruitWhy('darius_kane'), /Join the .* first/); G.S.gold = 1000; G.S.skills.melee = 99999; G.joinGuild('sandglass'); assert.ok(G.S.markbook.met.zeyna_kessar, 'joining introduces the leader');
assert.equal(G.recruitWhy('darius_kane'), ''); assert.ok(G.joinParty('darius_kane')); G.meet('ama_owusu'); assert.equal(G.recruitWhy('ama_owusu'), '');
assert.equal(D.npcs.npcs.find(n => n.id === 'darius_kane').stages, undefined, 'Darius stays stage-free');
const reg = Object.values(rd('docs/lore/characters.json').people).flat(); assert.ok(reg.some(p => p.name === 'Zeyna Kessar' && p.proposed));
console.log('sandglass ok');
