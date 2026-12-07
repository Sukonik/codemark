// v0.20.3.1 Guilds and Combat Guilds 2: Silver Edge, Hawkline, Quiet Knives, Lantern Exchange, Brewers' Hall.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D;
const NEW = { silveredge: ['silver_edge', 'Kingsreach', 'valeria'], hawkline: ['hawkline_lodge', 'Lyceria', 'zainab_qadir'], quietknives: ['quiet_door', 'Port Marisol', 'odessa_moreau'], lantern_exchange: ['lantern_exchange', 'Lyceria', 'saffi_morad'], brewers_hall: ['brewers_hall', 'Emberwell', 'gwen_barleycote'] };
for (const [id, [bid, town, leader]] of Object.entries(NEW)) {
  const g = G.guildDef(id); assert.ok(g, id); assert.equal(g.base, town);
  const b = D.world.buildings.find(x => x.id === bid); assert.ok(b && b.kind === 'guild' && b.guild === id && b.lines.length >= 2, bid);
  assert.ok(D.npcs.npcs.find(n => n.id === leader && n.name === g.leader), leader);
  assert.ok(D.crest.box.awards.find(a => a.when?.id === id), id + ' crest');
  assert.ok(!/[—–]/.test(JSON.stringify(g) + JSON.stringify(b.lines)), id + ' style');
  if (g.kind === 'combat') { const w = G.weaponDef(g.weaponId); assert.ok(w && w.guild === id, id + ' weapon'); }
}
// joining: dues and skills
S.gold = 1000; assert.match(G.guildWhy('silveredge'), /Melee/); S.skills.melee = 99999;
assert.equal(G.guildWhy('silveredge'), ''); assert.ok(G.joinGuild('silveredge')); assert.ok(S.weapons.includes('silver_edge')); assert.equal(S.gold, 850);
// combat perk only while wielding the guild weapon
S.equipped = 'sword'; const d0 = G.guildPerk('damage'); S.equipped = 'silver_edge'; assert.equal(G.guildPerk('damage'), d0 + 1);
// base prizes pay more per combat guild
const b = D.bases.bases[0]; const base = Math.round(b.prize.gold * 1.1);
S.bases[b.id] ||= { kills: 0, clears: 0, cleared: false, last: 0, taken: 0 }; const out = G.baseClear(b.id); assert.equal(out.gold, base, 'one combat guild adds 10%');
// trade perks
S = fresh(); S.gold = 1000; S.skills.commerce = 99999; const big = Object.values(D.items.items).sort((a, b) => b.value - a.value)[0].id, p0 = G.priceFor(big); assert.ok(G.joinGuild('lantern_exchange')); assert.ok(G.priceFor(big) > p0, 'Lantern Exchange sells better');
S = fresh(); S.gold = 1000; S.skills.brewing = 99999; G.joinGuild('brewers_hall'); const x0 = S.skills.brewing; G.addXp('brewing', 100); assert.equal(S.skills.brewing - x0, 125, 'Brewers Hall adds 25% brewing xp');
// Zainab is a guild follower now
const z = G.followerDef('zainab_qadir'); assert.equal(z.guild, 'hawkline'); S = fresh(); G.meet('zainab_qadir'); assert.match(G.recruitWhy('zainab_qadir'), /Join the/); S.gold = 500; S.skills.melee = 99999; G.joinGuild('hawkline'); assert.equal(G.recruitWhy('zainab_qadir'), '');
console.log('guilds 2 ok');
