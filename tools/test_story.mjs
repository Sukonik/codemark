// v0.20.3.2 The story so far and the guild leaders as followers.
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
// chapters: data is well formed and written in the house style
const ids = new Set();
for (const c of D.story.chapters) {
  assert.ok(c.id && c.title && c.recap && c.when && !ids.has(c.id), c.id); ids.add(c.id);
  if (c.when.quest) assert.ok(G.quest(c.when.quest), c.id + ' quest'); for (const q of c.when.also || []) assert.ok(G.quest(q), c.id + ' also');
  assert.ok(!/[—–]/.test(c.recap + (c.hint || '')), c.id + ' style');
}
assert.equal(G.storyChapters().filter(c => c.done).length, 0, 'a new game remembers nothing');
S.quests.mark_remembers = { done: true }; S.flags.knighted = true; S.guilds.redaxe = { joined: 1 }; S.bases.red_camp = { clears: 1 };
const done = G.storyChapters().filter(c => c.done).map(c => c.id); for (const id of ['mark', 'knight', 'guild', 'bases']) assert.ok(done.includes(id), id);
assert.ok(!done.includes('seal'), 'the seal is still ahead');
S.quests.cairn_charter = { done: true }; assert.ok(!G.storyChapters().find(c => c.id === 'cairn').done, 'needs both Cairn quests'); S.quests.cairn_axe = { done: true }; assert.ok(G.storyChapters().find(c => c.id === 'cairn').done);
// the guild leaders follow their members
for (const [id, guild] of [['valeria', 'silveredge'], ['odessa_moreau', 'quietknives'], ['saffi_morad', 'lantern_exchange'], ['gwen_barleycote', 'brewers_hall']]) {
  const f = G.followerDef(id); assert.ok(f && f.guild === guild && f.guildNudge && !f.quest && !f.rescue, id);
  assert.ok(D.story.voices[id] && !/[—–]/.test(D.story.voices[id]), id + ' voice');
  for (const t of Object.values(f.talk.later)) assert.ok(t.length, id);
  S = fresh(); G.meet(id); assert.match(G.recruitWhy(id), /Join the/, id);
  S.gold = 1000; for (const k of ['melee', 'commerce', 'brewing']) S.skills[k] = 99999; assert.ok(G.joinGuild(guild)); assert.equal(G.recruitWhy(id), '', id + ' can join');
}
console.log('story ok');
