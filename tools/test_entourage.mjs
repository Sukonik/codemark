import assert from 'node:assert/strict';
import { entourageProgress, relationshipCredit, relationshipDelta, backfillRelationshipXp } from '../js/entourage.js';
const levels = n => entourageProgress(['x'], () => n + 1);
for (const [n, cap] of [[0,6],[39,6],[40,8],[89,8],[90,10],[139,10],[140,12],[999,12]]) assert.equal(levels(n).cap, cap);
const m = { travel: {actualDays: 12, kinshipGiftDays: 5, romanceGiftDays: 6}, bond: {kinship: true, romance: false} };
assert.deepEqual(relationshipCredit(m), {kinship: 245, romance: 108});
const before = relationshipCredit(m); m.travel.actualDays++;
assert.deepEqual(relationshipDelta(m, before), {kinship: 10, romance: 5});
assert.deepEqual(relationshipDelta(m, relationshipCredit(m)), {kinship: 0, romance: 0});
const s = { skills: { kinship: 8, romance: 0 }, markbook: {met: {m}}, followers: {party: ['m'], waiting: {}} };
const original = JSON.stringify([s.markbook, s.followers]); backfillRelationshipXp(s);
assert.deepEqual(s.skills, {kinship: 263, romance: 113}); assert.equal(JSON.stringify([s.markbook, s.followers]), original);
assert.deepEqual(relationshipCredit({travel: {kinshipGiftDays: 100, romanceGiftDays: 100}, bond: {kinship:true, romance:true}}), {kinship:150, romance:360});
console.log('Entourage progression and relationship credit OK');

// Integration with the real state and existing follower data.
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); assert.equal(G.followerCap(),6);
for (const g of ['redaxe','stonebound','wayfinders','twinfangs']) G.S.guilds[g] = {joined:1};
for (const id of ['tova','orrin','ines','kaia','alex_oriomark','jon_saphir']) { G.meet(id); assert.ok(G.joinParty(id), id); }
assert.equal(G.partyIds().length,6);
assert.match(G.addonChangeWhy('the-entourage',false), /Send 2 followers/);
assert.equal(G.preferAddon('the-entourage',false),false); assert.equal(G.followerCap(),6); assert.equal(G.partyIds().length,6);
assert.equal(G.S.addons.preferences['the-entourage'],true);
// Preserve companions from saves made before the strict toggle guard.
const oversized = structuredClone(G.S); oversized.addons.preferences['the-entourage'] = false;
G.setState(oversized); assert.equal(G.S.addons.preferences['the-entourage'],true); assert.equal(G.partyIds().length,6);
for (const id of ['alex_oriomark','jon_saphir']) assert.ok(G.sendToProperty(id,'home'));
assert.equal(G.addonChangeWhy('the-entourage',false),'');
assert.ok(G.preferAddon('the-entourage',false)); assert.equal(G.followerCap(),4); assert.equal(G.partyIds().length,4);
assert.match(G.recruitWhy('jon_saphir'),/full/); assert.equal(G.joinParty('jon_saphir'),false);
assert.ok(G.preferAddon('the-entourage',true)); assert.equal(G.followerCap(),6);
for (const id of ['alex_oriomark','jon_saphir']) assert.ok(G.joinParty(id));
G.advance(1440); assert.equal(G.S.skills.kinship,60); assert.equal(G.S.skills.romance,30);
const saved = G.toPacket(); G.setState(G.fromPacket(saved)); assert.equal(G.S.skills.kinship,60);
const legacy = structuredClone(G.S); legacy.rev -= 2; legacy.skills.kinship = 0; legacy.skills.romance = 0;
G.setState(legacy); assert.equal(G.S.skills.kinship,60); assert.equal(G.S.skills.romance,30);
G.setState(G.migrate(G.S)); assert.equal(G.S.skills.kinship,60,'backfill only once');
assert.equal(G.partyIds().length,6);
console.log('Entourage state integration OK');

// Exercise every capacity tier through state, not just the pure helper.
G.setState(G.newState('T', 'H', crest));
const ids = G.D.skills.skills.map(s => s.id);
for (const [points, cap] of [[0,6],[40,8],[90,10],[140,12]]) {
  let remaining = points;
  for (const id of ids) { const earned = Math.min(19, remaining); G.S.skills[id] = G.xpFor(earned + 1); remaining -= earned; }
  assert.equal(G.followerCap(), cap);
  for (const def of G.followerList()) {
    if (G.partyIds().length === cap) break;
    if (def.guild || def.rescue || def.duel || def.promise || def.exclusive) continue;
    G.meet(def.id);
    G.joinParty(def.id);
  }
  assert.equal(G.partyIds().length, cap);
  const spare = G.followerList().find(f => !G.isActive(f.id) && !f.guild && !f.rescue && !f.duel && !f.promise && !f.exclusive);
  G.meet(spare.id); assert.match(G.recruitWhy(spare.id), /full/);
  assert.equal(G.joinParty(spare.id), false);
}
assert.ok(G.sendToProperty(G.partyIds()[0], 'home')); assert.equal(G.partyIds().length,11);
console.log('All capacity tiers, hard limits and rotation OK');
