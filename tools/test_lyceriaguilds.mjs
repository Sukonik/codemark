// v0.21.6 Lyceria Guilds: the Long Spear, the Spark Wands and the Saffron Table, plus guild ranks and the guild board for every guild.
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
const NEW = { longspear: ['long_spear_hall', 'tariq_mansour', 'Tariq Mansour'], sparkwands: ['spark_wands_annex', 'vera_lindt', 'Vera Lindt'], saffron_table: ['saffron_table', 'hadiya_rahim', 'Hadiya Rahim'] };
for (const [id, [bid, npc, leader]] of Object.entries(NEW)) {
  const g = G.guildDef(id); assert.ok(g, id); assert.equal(g.base, id === 'sparkwands' ? 'Voltgard' : 'Lyceria'); assert.equal(g.leader, leader);
  const b = D.world.buildings.find(x => x.id === bid); assert.ok(b && b.kind === 'guild' && b.guild === id && b.lines.length >= 3 && b.keeper === leader, bid);
  assert.ok(D.npcs.npcs.find(n => n.id === npc && n.name === leader), npc);
  assert.ok(D.crest.box.awards.find(a => a.when?.id === id && a.id === g.crest), id + ' crest award');
  assert.equal(G.guildBoard(id).length, id === 'sparkwands' ? 5 : 3, id + ' has its own jobs');   // v0.23.4: the Voltgard hall added two
  assert.ok(!/[—–]/.test(JSON.stringify(g) + JSON.stringify(b.lines) + JSON.stringify(D.npcs.npcs.find(n => n.id === npc))), id + ' house style');
  if (g.kind === 'combat') { const w = G.weaponDef(g.weaponId); assert.ok(w && w.guild === id && w.tier === 'guild', id + ' guild weapon'); }
}
assert.equal(D.npcs.npcs.find(n => n.id === 'hadiya_rahim').proposed, true, 'new character is proposed'); assert.ok(!D.npcs.npcs.find(n => n.id === 'tariq_mansour').proposed && !D.npcs.npcs.find(n => n.id === 'vera_lindt').proposed, 'registry characters are not');
// guild followers need membership, never a quest
for (const [fid, gid] of [['tariq_mansour', 'longspear'], ['vera_lindt', 'sparkwands']]) {
  const f = G.followerDef(fid); assert.equal(f.guild, gid); assert.equal(f.talk.join.length, 8); assert.equal(f.talk.kinship.length, 4); assert.equal(f.talk.romance.length, 6);
  S = fresh(); G.meet(fid); assert.match(G.recruitWhy(fid), /Join the/); S.gold = 1000; S.skills.melee = 99999; assert.ok(G.joinGuild(gid)); assert.equal(G.recruitWhy(fid), '', fid + ' joins you once you are a member');
}
// perks: spear damage and wand double strike only with the guild weapon; cooking xp
S = fresh(); S.gold = 1000; S.skills.melee = 99999; assert.ok(G.joinGuild('longspear')); assert.ok(S.weapons.includes('long_spear'));
S.equipped = 'spear'; const d0 = G.guildPerk('damage'); S.equipped = 'long_spear'; assert.equal(G.guildPerk('damage'), d0 + 1, 'Long Spear +1 damage with its spear');
S = fresh(); S.gold = 1000; S.skills.melee = 99999; assert.ok(G.joinGuild('sparkwands')); S.equipped = 'spark_wand'; assert.equal(G.guildPerk('doubleStrike'), 0.15);
S = fresh(); S.gold = 1000; S.skills.cooking = 99999; G.joinGuild('saffron_table'); const c0 = S.skills.cooking; G.addXp('cooking', 100); assert.equal(S.skills.cooking - c0, 125, 'Saffron Table adds 25% cooking xp');
// the board: any member of any guild gets one; ranks, daily limit, pay, court standing
S = fresh(); S.gold = 1000; S.skills.melee = 99999; S.skills.cooking = 99999;
assert.equal(G.guildJobWhy('longspear', 'tents'), 'Members only'); G.joinGuild('longspear'); G.joinGuild('silveredge');
assert.equal(G.guildRank('longspear').id, 'recruit'); assert.equal(G.guildNextRank('longspear').id, 'member');
assert.match(G.guildJobWhy('longspear', 'tents'), /Needs 5 Hide/); S.inv.hide = 20; S.inv.iron_bar = 10; S.inv.bread = 20;
const g0 = S.gold; let r = G.doGuildJob('longspear', 'tents'); assert.ok(r.ok && r.gold === 52 && S.gold === g0 + 52 && S.inv.hide === 15 && G.guildJobs('longspear') === 1);
assert.match(G.guildJobWhy('longspear', 'tents'), /Done today/, 'once per job per day'); assert.equal(G.doGuildJob('longspear', 'tents').ok, false);
const st0 = S.lyceria?.standing || 0; assert.ok(G.doGuildJob('longspear', 'heads').ok); r = G.doGuildJob('longspear', 'rations'); assert.ok(r.ok && r.up && r.rank.id === 'member' && r.court === 1, 'third job: promoted and the royals notice'); assert.equal(S.lyceria.standing, st0 + 1);
assert.equal(G.guildPay('longspear', G.guildBoard('longspear')[0]), Math.round(52 * 1.1), 'a Member is paid 10% more');
S.time.day++; assert.equal(G.guildJobWhy('longspear', 'tents'), '', 'a new day, a new shift');
// old guilds get the default boards by kind, and old members (no jobs field) still work
assert.ok(G.guildBoard('silveredge').length === 3 && G.guildBoard('silveredge')[0].id === 'hides'); assert.ok(G.guildBoard('lantern_exchange').length === 3);
delete S.guilds.silveredge.jobs; delete S.guilds.silveredge.last; S.inv.hide = 10; assert.ok(G.doGuildJob('silveredge', 'hides').ok); assert.equal(G.guildJobs('silveredge'), 1);
assert.ok(!/[—–]/.test(JSON.stringify(D.guilds)), 'guild data style');
const ui = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8'); assert.ok(/id: 'board'/.test(ui) && /data-gjob/.test(ui), 'the guild hall has a Board tab');
console.log('lyceria guilds ok');
