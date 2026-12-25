// v0.43.1 Natural Springs: twenty springs in different shapes, the Spring Log, drinking, dipping, and the four who live at springs (Sara, Kou, Cleo, Wilma).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const fresh = () => { G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); G.S.followers.cap = 6; return G.S; };
const D = G.D;
const W = D.world, N0 = W.north.rows.length, rows = [...W.north.rows, ...W.rows], t = (x, y) => rows[y + N0][x], sp = G.springList();
assert.ok(sp.length >= 18, 'many springs: ' + sp.length); assert.ok(new Set(sp.map(s => s.kingdom)).size >= 7, 'in every kingdom and the frontier'); assert.ok(new Set(sp.map(s => s.shape)).size >= 8, 'different shapes: ' + [...new Set(sp.map(s => s.shape))]);
assert.ok(new Set(sp.map(s => s.id)).size === sp.length && new Set(sp.map(s => s.name)).size === sp.length, 'unique ids and names');
for (const s of sp) {
  const [x0, y0, x1, y1] = s.box; let water = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (t(x, y) === '~') water++;
  assert.ok(water >= s.tiles * 0.9 && water >= 15, `${s.id} has water tiles (${water})`);
  const [dx, dy] = s.drinkTile; assert.ok('.,n%'.includes(t(dx, dy)), `${s.id} drinking stone on dry ground`); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => t(dx + i, dy + j) === '~'), `${s.id} stone is at the water`);
  assert.ok(!(x1 >= 142 && x0 <= 258 && y1 >= 450 && y0 <= 509), s.id + ' is outside the Barren Reach (no swimming there)');
  for (const b of W.buildings) assert.ok(x1 < b.x - 1 || x0 > b.x + b.w || y1 < b.y - 1 || y0 > b.y + b.h + 1, `${s.id} clear of ${b.id}`);
  assert.ok(s.uses.includes('swim') && s.uses.includes('drink') && s.effect.buff && s.effect.hp, s.id + ' has uses and an effect'); assert.ok(!/\u2014/.test(JSON.stringify(s)), s.id + ' no em dashes');
  assert.ok(['regen', 'xp', 'damage', 'sailSpeed', 'swimSpeed'].includes(s.effect.buff.kind));
  assert.equal(G.springAtTile(x0 + 1, y0 + 1)?.id === s.id || !!G.springAtTile(x0 + 1, y0 + 1), true);
}
// the Spring Log
let S = fresh(); const s0 = sp[0]; assert.equal(G.springsFound(), 0); assert.ok(G.noteSpringFound(s0.id) && !G.noteSpringFound(s0.id), 'found once'); assert.equal(G.springsFound(), 1);
const xp0 = S.skills.swimming || 0; assert.ok(G.noteSpringDip(sp[1].id) && !G.noteSpringDip(sp[1].id), 'first dip only'); assert.ok((S.skills.swimming || 0) > xp0, 'a first dip gives swimming XP'); assert.ok(S.springs.found[sp[1].id], 'a dip also finds it');
S.hp = 1; S.maxHp = 40; const r = G.drinkSpring(s0.id); assert.ok(r.ok && S.hp > 1 && S.inv.spring_water === 1 && G.springBuffLeft(), 'drinking heals, gives water and a buff'); assert.ok(!G.drinkSpring(s0.id).ok, 'once a day'); G.advance(24 * 60); assert.ok(G.drinkSpring(s0.id).ok, 'again the next day');
const k = s0.effect.buff.kind; assert.ok(G.songBuff(k) > 0, 'the spring buff counts like a song buff'); G.advance(60); assert.equal(G.springBuffLeft(), null, 'it fades');
for (const s of sp.slice(2, 6)) G.noteSpringDip(s.id); assert.ok(S.flags.springs3Found && S.flags.springs3Dipped, 'flags at three found and three swum'); for (const s of sp.slice(0, 6)) { S.springs.drank[s.id] = 1; } G.noteSpringFound(sp[6].id); assert.ok(S.flags.springs5Drank, 'five drunk');
// Kou senses springs
S = fresh(); G.meet('kou_heio'); G.joinParty('kou_heio'); assert.equal(G.springSense(), 8, 'Kou finds springs from further away'); assert.ok(S.inv.wd_swim_kou_blue === 1, 'he gifts you the matching trunks');
// the four
const F = id => D.followers.followers.find(f => f.id === id), Nn = id => D.npcs.npcs.find(n => n.id === id), P = D.sprites.people;
const homes = { sara_pulso: 'teahaven_heron', kou_heio: 'marches_mirror', cleo_petra: 'saltby_driftwood', wilma_portia: 'starfall_basin' };
for (const [id, spr] of Object.entries(homes)) { const n = Nn(id), s = G.springDef(spr); assert.ok(n && F(id) && P[id] && n.proposed, id); assert.equal(n.where, s.name, id + ' waits at their spring'); assert.ok(Math.hypot(n.x - s.drinkTile[0], n.y - s.drinkTile[1]) < 8, id + ' stands by the stone'); assert.ok('.,n%'.includes(t(n.x, n.y)), id + ' on dry ground');
  assert.ok(G.weaponDef(F(id).weapon), id + ' weapon ' + F(id).weapon); assert.ok(F(id).perk && F(id).perkText && F(id).talk.join.length === 8 && F(id).talk.romance.length === 6, id + ' perk and voice'); assert.ok(!/\u2014/.test(JSON.stringify([n, F(id)])), id + ' no em dashes'); assert.ok(P[id].age >= 19); }
assert.equal(P.sara_pulso.hair, '#b88a5a'); assert.equal(P.sara_pulso.iris, '#3a7ad8'); assert.equal(F('sara_pulso').weapon, 'silver_katana'); assert.equal(P.kou_heio.gender, 'male'); assert.equal(P.kou_heio.costume.col.top, '#f8f8fc', 'all white'); assert.equal(F('kou_heio').weapon, 'mystic_gauntlet');
assert.equal(P.cleo_petra.species, 'human', 'Cleo is a human NPC'); assert.ok(P.cleo_petra.hairStreak && !P.cleo_petra.fur && P.cleo_petra.skin === '#c8946a', 'tanned, with purple strands in black hair'); assert.equal(F('cleo_petra').weapon, 'gold_flourish'); assert.equal(Nn('cleo_petra').quest, 'cleo_beach_days'); assert.equal(P.wilma_portia.iris, '#8a4ad0', 'purple eyes'); assert.ok(F('wilma_portia').bomb.radius && F('wilma_portia').bomb.lines.length >= 3, 'odd explosives'); assert.equal(F('wilma_portia').weapon, 'star_cascade');
// unique swimsuits, only for their owner
const sw = (id, who) => D.wardrobe.styles.find(x => x.id === id && G.styleFits(x, who));
S = fresh(); for (const [style, who, other] of [['swim_sara_red', 'sara_pulso', 'cleo_petra'], ['swim_cleo_gold', 'cleo_petra', 'sara_pulso'], ['swim_wilma_navy', 'wilma_portia', 'sara_pulso'], ['swim_kou_blue', 'kou_heio', 'sara_pulso']]) { assert.ok(sw(style, who), style + ' fits ' + who); assert.ok(!sw(style, other), style + ' is not for ' + other); }
assert.ok(sw('swim_kou_blue', 'you'), 'a matching pair for you'); G.meet('cleo_petra'); G.joinParty('cleo_petra'); assert.ok(G.setOutfit('cleo_petra', 'swim', 'swim_cleo_gold'), 'Cleo can change into her gold bikini'); assert.equal(G.outfitPatch('cleo_petra').primary, '#e0b030');
G.meet('wilma_portia'); G.joinParty('wilma_portia'); assert.ok(G.setOutfit('wilma_portia', 'casual', 'casual_wilma_blue')); const wp = G.outfitPatch('wilma_portia'); assert.ok(wp.costume && wp.costume.col.top === '#2a5ab8', 'Wilma has an alternate blue outfit'); assert.ok(G.followerWardrobeRecipe('wilma_portia').costume, 'and it keeps its costume');
G.meet('sara_pulso'); G.joinParty('sara_pulso'); assert.ok(G.setOutfit('sara_pulso', 'swim', 'swim_sara_red')); assert.equal(G.outfitPatch('sara_pulso').outfit, 'swim_onepiece');
// Cleo's quest: find three, swim three, drink five, a unique ring
const q1 = D.quests.quests.find(q => q.id === 'cleo_beach_days'); assert.ok(q1 && q1.giver === 'cleo_petra'); assert.ok(q1.steps.some(s => s.wait?.flag === 'springs3Found') && q1.steps.some(s => s.wait?.flag === 'springs3Dipped') && q1.steps.some(s => s.wait?.flag === 'springs5Drank')); assert.equal(q1.reward.gear, 'cleo_flourish_ring'); assert.ok(G.gearDef('cleo_flourish_ring').buff, 'a unique ring');
// old saves
const old = JSON.parse(JSON.stringify(fresh())); delete old.springs; const mig = G.migrate ? G.migrate(old) : old; assert.ok(mig.springs?.found || !G.migrate, 'migration fills the Spring Log');
console.log('Natural Springs tests passed: ' + sp.length + ' springs in ' + new Set(sp.map(s => s.shape)).size + ' shapes, the Spring Log, drinking and dipping, and the four who live at springs.');
