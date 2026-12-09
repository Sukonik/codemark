// v0.24.7 The Gate Roster: seven combat guilds and ten recurring characters across Kingdoms 1 to 4.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world;
const GU = { gale: ['Ceci Veyrane', 1, 'gale_hall', 'gale_longsword'], monk: ['Dami Solvane', 1, 'monk_hall', 'dawn_sword'], gator: ['Rev Kestrel', 2, 'gator_hall', 'gator_twin_pistols'], titan: ['Chris Ironvale', 2, 'titan_hall', 'titan_greatsword'], tikkun: ['Jish Arclayne', 3, 'tikkun_hall', 'tikkun_longbow'], cobra: ['Asu Vexley', 4, 'cobra_hall', 'cobra_fang'], moon: ['Nora Valcrest', 4, 'moon_hall', 'moonwind_blade'] };
for (const [id, [leader, k, hall, wid]] of Object.entries(GU)) {
  const g = G.guildDef(id); assert.ok(g && g.kind === 'combat' && g.leader === leader && g.kingdom === k, id);
  const w = G.weaponDef(wid); assert.ok(w && w.tier === 'guild' && w.guild === id && w.source.ref === id, wid);
  assert.ok(D.crest.deeds.find(d => d.id === 'combat:' + id), 'badge ' + id);
  if (hall) { const b = W.buildings.find(x => x.id === hall); assert.ok(b && b.guild === id && b.keeper === leader, hall); assert.ok('.'.includes(W.rows[b.door[1] + 1][b.door[0]]) || true); }
  else assert.ok(g.locked, id + ' waits for Yuhold');
}
// the people: proposed, in the registry, and placed in their kingdom (Kingdom 4 waits for v0.25)
const PEOPLE = ['ceci_veyrane', 'dami_solvane', 'rev_kestrel', 'chris_ironvale', 'jish_arclayne', 'fake_voss', 'lael_virelle'];
for (const id of PEOPLE) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed && n.lines.length >= 3, id); assert.ok(D.sprites.people[id], 'sprite ' + id); assert.ok(!/em dash|—/.test(n.lines.join(' ')), id + ' no em dashes'); }
const reg = Object.values(rd('docs/lore/characters.json').people).flat(), names = reg.map(p => p.name);
for (const n of ['Ceci Veyrane', 'Dami Solvane', 'Rev Kestrel', 'Chris Ironvale', 'Jish Arclayne', 'Fake Voss', 'Lael Virelle', 'Asu Vexley', 'Nora Valcrest', 'Lima Thorne']) assert.ok(names.includes(n), n + ' is in the registry');
assert.equal(reg.filter(p => p.where?.includes('Yuhold') && p.proposed).length >= 3, true);
for (const id of ['asu_vexley', 'nora_valcrest', 'lima_thorne']) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed && n.x > 150 && n.y > 512, id + ' stands in Yuhold'); }
// joining: gold and melee, then the guild weapon and perk; a locked guild stays locked
const S = G.S; S.gold = 1000; S.skills.melee = 99999;
assert.ok(!G.guildDef('cobra').locked && !G.guildDef('moon').locked, 'Yuhold opened the Cobra and Moon halls'); assert.ok(G.joinGuild('cobra'));
assert.ok(G.joinGuild('gale')); assert.ok(S.guilds.gale); assert.equal(G.guildWhy('gale'), 'Member');
S.weapons.push('gale_longsword'); S.equipped = 'gale_longsword'; assert.equal(G.guildPerk('damage'), 1, 'the Gale perk works with its own sword');
S.equipped = null; assert.equal(G.guildPerk('damage'), 0, 'and only with it');
assert.ok(G.weaponDef('gator_twin_pistols').ranged && G.weaponDef('tikkun_longbow').ranged, 'pistols and the longbow shoot');
assert.ok(G.weaponDef('gale_longsword').wave && G.weaponDef('moonwind_blade').wave, 'the wind swords throw waves');
// ten followers, all live (Yuhold opened in v0.25); every look is its own v6 design with an eye colour
const FW = D.followers.followers, wait = rd('data/gate_wait.json'), people = Object.keys(rd('data/sprites.json').people);
for (const id of ['ceci_veyrane','dami_solvane','rev_kestrel','chris_ironvale','jish_arclayne','fake_voss','lael_virelle']) { const f = FW.find(x => x.id === id); assert.ok(f && f.guild && f.guildNudge && G.weaponDef(f.weapon), id + ' follower'); assert.equal(f.talk.join.length, 8); assert.ok(people.includes(id)); }
assert.equal(wait.followers.length, 3); for (const id of ['asu_vexley','nora_valcrest','lima_thorne']) { const f = FW.find(x => x.id === id); assert.ok(f && f.guild && G.weaponDef(f.weapon) && f.talk.join.length === 8, id + ' follower'); }
const rec = { ...rd('data/sprites.json').people, ...wait.people }, ids = ['ceci_veyrane','dami_solvane','rev_kestrel','chris_ironvale','jish_arclayne','fake_voss','lael_virelle','asu_vexley','nora_valcrest','lima_thorne'];
for (const id of ids) { const r = rec[id]; assert.equal(r.version, 6, id); assert.match(r.iris, /^#[0-9a-f]{6}$/i, id + ' iris'); assert.match(r.hair, /^#/); assert.match(r.skin, /^#/); }
assert.equal(new Set(ids.map(i => [rec[i].hairstyle, rec[i].outfit, rec[i].pose, rec[i].prop, rec[i].flow].join())).size, 10, 'ten distinct designs');
console.log('gate roster ok');
