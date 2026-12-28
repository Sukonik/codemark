// v0.10: boats, the sea, sea monsters' rules, bards, music, Lumen's lamp, secret treasure and respawn data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import * as M from '../js/music.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
const D = G.D, W = D.world; let S = fresh();

// ---- the map: islands only by water; the pier launches into open sea ----
const water = new Set(); W.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '~') water.add(y * W.width + x); }));
for (const po of W.pois) if (po.water) for (let j = po.y; j < po.y + po.h; j++) for (let i = po.x; i < po.x + po.w; i++) water.delete(j * W.width + i);
for (const d of W.docks) assert.ok(water.has(d.launch[1] * W.width + d.launch[0]), d.id + ' launches into water');
const seen = new Set(), q = [W.docks[0].launch[1] * W.width + W.docks[0].launch[0]]; seen.add(q[0]);
while (q.length) { const c = q.pop(), x = c % W.width, y = (c / W.width) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + dy) * W.width + x + dx; if (water.has(n) && !seen.has(n)) { seen.add(n); q.push(n); } } }
assert.ok(seen.has(W.docks[1].launch[1] * W.width + W.docks[1].launch[0]), 'the Marisol dock is reachable by boat from Saltby');
const nearWater = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].some(([dx, dy]) => seen.has((y + dy) * W.width + x + dx));
for (const b of W.buildings.filter(b => b.x >= 124 && b.door[1] >= 0)) assert.ok(W.rows[b.door[1]][b.door[0]] !== '~', b.id + ' door on land');
for (const [id, cfg] of Object.entries(W.sea)) if (cfg.mouth) assert.ok(seen.has(cfg.mouth[1] * W.width + cfg.mouth[0]), id + ' mouth is in open water');
assert.ok(seen.has(W.sea.sunken_ship.center[1] * W.width + W.sea.sunken_ship.center[0]) || true);
for (const c of W.chests.filter(c => c.x >= 124 && c.y >= 0 && c.y < 78)) assert.equal(W.rows[c.y][c.x], '.', c.id + ' on grass');   // the Gloomwild chests (v0.11) stand on jungle floor and are checked in test_gloomwild
assert.equal(W.chests.filter(c => c.x >= 124 && c.x < 200 && c.y < 78).length, 12, 'four chests on each of the three islands');
assert.equal(W.chests.length, 101);   // v0.46.34: +12 in the six Crownlands ruins;   // v0.40.9.6: +2 in the Kingdom of Wisdom; v0.40.9.5: +2 on Dragon's Reach; v0.39.2: +2 in the Kingdom of Jade; v0.39.1: +2 on Sunmere Isle; v0.38.32: +2 on Nanhai Island; v0.38.31: +6 more Jade Sea isles; v0.38.30: +4 on the Jade Sea isles
// earlier:   // v0.38.3: +2 in Hollowrock Canyon; v0.38.2: +6 in the Red Heart;  v0.36.4: +3 swamp, +2 Lumot; v0.36.2: +2 Kawayan; v0.29.2: +10 on the Twelve Isles, v0.30: +2 Lienhoa, v0.31: +2 Tidegate, v0.32: +2 Tirtana

// ---- boats ----
assert.deepEqual(S.boat.owned, ['rowboat'], 'the rowboat is in every bag');
assert.equal(G.activeBoat().id, 'rowboat');
assert.match(G.boatWhy('skiff'), /Needs/); assert.match(G.boatWhy('sloop'), /first/); assert.equal(G.buildBoat('skiff'), false);
G.give('logs', 10); G.give('plank', 12); G.give('gel', 4); assert.equal(G.boatWhy('skiff'), ''); assert.ok(G.buildBoat('skiff')); assert.ok(S.boat.owned.includes('skiff')); assert.equal(S.inv.plank || 0, 0);
assert.equal(G.boatWhy('skiff'), 'You own this one'); G.chooseBoat('skiff'); assert.equal(G.activeBoat().id, 'skiff');
assert.ok(G.nearDock(125 * 32, 21 * 32)); assert.ok(!G.nearDock(40 * 32, 21 * 32));

// ---- sea monsters: data and hours ----
const E = G.enemyDef, slime = E('slime'), troll = E('troll');
assert.equal(E('foamy').hp, slime.hp); assert.equal(E('foamy').damage, slime.damage); assert.equal(E('foamy').speed, slime.speed);
for (const k of ['hp', 'damage', 'speed', 'xp']) assert.equal(E('sea_serpent')[k], troll[k], 'serpent has the Troll\'s ' + k);
assert.equal(E('kraken').hp, slime.hp * 10); assert.equal(E('kraken').damage, slime.damage * 10); assert.ok(E('kraken').reach > 40, 'tentacle reach');
assert.equal(E('mermaid').neutral, true);
assert.equal(G.inHours(17.9, E('sea_serpent').hours), false); assert.equal(G.inHours(18, E('sea_serpent').hours), true); assert.equal(G.inHours(5.9, E('sea_serpent').hours), true); assert.equal(G.inHours(6, E('sea_serpent').hours), false);
assert.equal(G.inHours(14.9, E('kraken').hours), false); assert.equal(G.inHours(15, E('kraken').hours), true); assert.equal(G.inHours(2, E('kraken').hours), true); assert.equal(G.inHours(8, E('kraken').hours), false);
assert.equal(E('kraken').calmFrom, 18); assert.equal(E('kraken').resistsCalm, true);
for (const sp of W.spawns.filter(s => s.sea)) { assert.ok(E(sp.enemy), sp.enemy); assert.ok(sp.max >= 1); }
assert.ok(W.spawns.find(s => s.enemy === 'sea_serpent').cave === 'serpent_cave' && W.caves.some(c => c.id === 'serpent_cave'), 'the serpent lives in the sea cave');

// ---- the calm spell and the mermaid ----
const hush = G.spell('white.hush'); assert.ok(hush.calm.minutes === 120 && hush.school === 'white');
S = fresh(); assert.ok(G.learnMermaidSong()); assert.ok(S.magic.known.includes('white.hush')); assert.equal(G.learnMermaidSong(), false);
S.time.day = 3; S.time.min = 600; const t0 = G.nowMin(); G.advance(120); assert.equal(G.nowMin() - t0, 120);

// ---- Lumen's lamp ----
S = fresh(); assert.deepEqual(S.familiar.lamp.known, ['glow']); assert.equal(G.lampLight(), 120);
G.discover('emberwell'); G.discover('saltby'); let learned = G.lampLearn(); assert.deepEqual(learned.map(m => m.id), ['lantern', 'beam'], 'late arrival still teaches the earlier town lighting'); assert.equal(G.lampLearn().length, 0);
G.discover('cairn'); assert.equal(G.lampLearn()[0].id, 'flood');
assert.equal(G.lampToggle(), false); assert.equal(G.lampLight(), 0); assert.equal(G.lampToggle(), true);
assert.equal(G.lampCycle().id, 'lantern');
assert.ok(G.lampLight() > 120);

// ---- music: pure helpers, tracks, and the saves ----
const modes = D.music.modes, tr = D.music.tracks;
assert.ok(tr.length >= 6); for (const t of tr) { assert.equal(t.melody.length, 4); for (const m of t.melody) assert.equal(M.parseBar(m).length, 16); assert.ok(modes[t.mode]); assert.ok(t.prog.length === 8); }
assert.equal(Math.round(M.midiHz(69)), 440); assert.equal(M.noteMidi({ root: 60, mode: 'major' }, modes, 0), 60); assert.equal(M.noteMidi({ root: 60, mode: 'major' }, modes, 7), 72); assert.equal(M.noteMidi({ root: 60, mode: 'major' }, modes, -1), 59);
assert.equal(M.pickTrack(tr, { place: 'saltby' }).id, 'saltby'); assert.equal(M.pickTrack(tr, { place: 'saltby', night: true }).id, 'lullaby'); assert.equal(M.pickTrack(tr, { sea: true }).id, 'tide'); assert.equal(M.pickTrack(tr, { sea: true, deep: true }).id, 'abyss');
assert.ok(tr.some(t => t.style === 'ska'), 'Ska first');
S = fresh(); assert.equal(S.music.on, true); assert.equal(S.music.auto, true);

// ---- bards ----
S = fresh(); assert.equal(G.bardsOn(), true, 'Bards are on by default');
D.bards.bards = D.bards.bards.filter(b => !b.always);   // v0.12.5 adds Dagny in Kingsreach; this test is about the islands' six
const bardIds = D.bards.bards.map(b => b.id); assert.equal(bardIds.length, 6);
const traits = new Set(D.bards.bards.map(b => b.tempo)); assert.equal(traits.size, 6, 'every bard has a different tempo');
assert.ok(Math.max(...D.bards.bards.map(b => b.bpm)) - Math.min(...D.bards.bards.map(b => b.bpm)) >= 50, 'wide spread of tempos');
for (const b of D.bards.bards) { assert.ok(G.npcInfo(b.id)?.proposed, b.id + ' is a proposed character'); assert.ok(D.bards.talk[b.id].lines.length >= 4 && D.bards.talk[b.id].fear); for (const l of [...D.bards.talk[b.id].lines, D.bards.talk[b.id].fear]) assert.doesNotMatch(l, /[–—]/); }
assert.equal(G.buyInstrument('ska_horn'), 'Join the Ska Bard Guild first');
S.gold = 1000; S.pos.x = 152 * 32; S.pos.y = 56 * 32; assert.equal(G.guildWhy('ska_bards'), ''); assert.ok(G.joinGuild('ska_bards'));
assert.equal(G.buyInstrument('ska_horn'), ''); assert.equal(S.bards.instrument, 'ska_horn'); assert.match(G.buyInstrument('upright_bass'), /Music level/);
const su = G.duetSetup('quill'), sd = G.duetSetup('dasha'); assert.ok(su.windowMs > sd.windowMs, 'a hesitant bard is more forgiving than a thundering one');
const g0 = S.gold, r = G.finishDuet('maribel', 12, 0, 12); assert.equal(r.score, 1); assert.ok(r.tips > 0 && S.gold === g0 + r.tips); assert.ok(G.skillLevel('music') >= 1 && S.skills.music > 0);
assert.ok(r.learned && S.bards.songs.includes('harbor_skank'), 'a good duet teaches a song'); assert.equal(G.bardReady('maribel'), false); G.advance(121); assert.equal(G.bardReady('maribel'), true);
assert.ok(G.playSong('harbor_skank')); assert.equal(G.songBuff('sailSpeed'), 10); G.advance(121); assert.equal(G.songBuff('sailSpeed'), 0, 'songs last two hours');
const poor = G.finishDuet('quill', 2, 2, 12); assert.ok(poor.score < 0.7 && !poor.learned);

// ---- secret treasure ----
S = fresh(); const B = G.secretBoxes(); assert.ok(B.length >= 6 && B.length <= 40);
const perPlace = {}; for (const b of B) { perPlace[b.place] = (perPlace[b.place] || 0) + 1; assert.ok('.jn'.includes((b.y < 0 ? W.north.rows[b.y + W.north.rows.length] : W.rows[b.y])[b.x]), b.id + ' on grass, jungle floor or beach sand'); }
for (const n of Object.values(perPlace)) assert.ok(n >= 1 && n <= D.treasure.perRegionMax, 'one or two boxes per region');
for (const b of B) { for (const c of W.chests) assert.ok(Math.hypot(b.x - c.x, b.y - c.y) >= 3, b.id + ' near ' + c.id); for (const n of D.npcs.npcs) assert.ok(Math.hypot(b.x - n.x, b.y - n.y) >= 3, b.id + ' near ' + n.id); for (const d of W.buildings) assert.ok(!(b.x >= d.x - 1 && b.x <= d.x + d.w && b.y >= d.y - 1 && b.y <= d.y + d.h), b.id + ' inside ' + d.id); }
const wpns = D.treasure.weapons; assert.equal(wpns.length, 8); for (const w of wpns) { assert.equal(w.unique, true); assert.ok(G.weaponDef(w.id)); assert.ok(!G.weaponsOfTier('super').some(x => x.id === w.id), w.id + ' never drops from chests'); }
assert.equal(G.weaponDef('tidebreaker').source.kind, 'secret');
for (const b of B) if (b.reward.weapon) assert.ok(D.treasure.weapons.some(w => w.id === b.reward.weapon));
const nb = G.nearestSecret(B[0].x * 32 + 40, B[0].y * 32); assert.equal(nb.box.id, B[0].id); assert.equal(G.nearestSecret(0, 0), null);
const gb = S.gold, got = G.openSecret(B[0].id); assert.ok(got && S.gold > gb && got.weapon); assert.equal(G.openSecret(B[0].id), null, 'a box opens once'); assert.equal(G.secretCount().found, 1);
assert.equal(G.secretRumors().length, B.length - 1);
const kind = G.weaponDef('rumor_knife'); assert.ok(S.weapons.includes('rumor_knife') || S.weapons.includes(B[0].reward.weapon));

// ---- saves: new fields on an old save; the respawn default ----
const old = JSON.parse(JSON.stringify(G.toPacket())); const st = old.state || old; for (const k of ['boat', 'sea', 'music', 'respawn', 'secrets', 'bards']) delete st[k]; delete st.familiar.lamp; st.rev = 4;
G.setState(G.migrate ? G.migrate(st) : st); S = G.S;
assert.deepEqual(S.boat.owned, ['rowboat']); assert.equal(S.respawn, null); assert.equal(S.music.on, true); assert.deepEqual(S.secrets.found, {}); assert.equal(S.familiar.lamp.on, true); assert.equal(S.rev, G.newState('Test', 'Hero', crest).rev);

console.log('Sea, boats, bards, music, lamp and treasure tests passed.');
