// v0.11.2 Mobs 2 data and rules.
// Run: node tools/test_gloomwild.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { BEAST_KEYS } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
// v0.11.2 Mobs 2: tiers on every mob, ambush, packs, spit, regeneration, the Bestiary and knocked-out followers.
// Run: node tools/test_mobs2.mjs
const D = G.D; const E = D.items.enemies, W = D.world, ids = Object.keys(E);
const tierOf = id => G.enemyDef(id).tier;
for (const id of ids) assert.ok(['weak', 'common', 'epic', 'super'].includes(tierOf(id)), id + ' has a tier');
for (const t of ['weak', 'common', 'epic', 'super']) assert.ok(D.items.enemyTiers[t], 'label for ' + t);
assert.equal(tierOf('slime'), 'weak'); assert.equal(tierOf('troll'), 'epic'); assert.equal(tierOf('kraken'), 'super');
// the four new mobs
for (const id of ['vine_lurker', 'rot_hound', 'mire_archer', 'bog_troll']) { assert.equal(E[id].tier, 'epic'); assert.ok(E[id].jungle && E[id].sprite === id && E[id].drops.table.length, id + ' complete'); assert.ok(BEAST_KEYS.includes(id), id + ' has a sprite'); assert.ok(!/\u2014/.test(JSON.stringify(E[id]))); }
assert.ok(E.vine_lurker.ambush.trigger < E.vine_lurker.ambush.hideBeyond && E.vine_lurker.root.secs > 0, 'ambush then root');
assert.ok(E.rot_hound.pack.spread > 0 && E.rot_hound.lunge, 'packs circle then dash');
assert.ok(E.mire_archer.spit.range > E.mire_archer.spit.keep && E.mire_archer.spit.speed < 200 && E.mire_archer.spit.ttl >= 1000, 'a slow, dodgeable glob');
assert.ok(E.bog_troll.regen.amount > 0 && E.bog_troll.hp > E.troll.hp, 'the Bog Troll is a bigger, regenerating Troll');
for (const id of ['vine_lurker', 'rot_hound', 'mire_archer', 'bog_troll']) assert.ok(W.spawns.some(s => s.enemy === id && s.near), id + ' spawns near you');
assert.equal(W.spawns.find(s => s.enemy === 'rot_hound').max >= 3, true, 'enough hounds for a pack');
// drops follow tiers
const sup = id => E[id].drops.table.find(t => t.kind === 'super')?.w || 0;
assert.equal(sup('bog_troll'), sup('velociraptor')); assert.ok(sup('dire_wolf') > sup('bog_troll'));
// the Bestiary
fresh(); assert.deepEqual(S.bestiary, {}); G.noteMob('rot_hound', 'seen'); assert.deepEqual(S.bestiary.rot_hound, { seen: true, kills: 0 }); G.noteMob('rot_hound', 'kills'); G.noteMob('rot_hound', 'kills'); assert.equal(S.bestiary.rot_hound.kills, 2); G.noteMob('slime', 'kills'); assert.equal(S.bestiary.slime.seen, true, 'a kill counts as seen');
assert.ok(G.mobTraits(E.mire_archer).includes('spits globs') && G.mobTraits(E.vine_lurker).includes('ambushes and roots') && G.mobTraits(E.rot_hound).includes('hunts in packs'));
assert.equal(G.enemyTierLabel('epic'), 'Strong');
// knocked-out followers never die, and the rule is data
const K = D.followers.jungleKnock; assert.ok(K.chance > 0 && K.chance < 0.5 && K.ms >= 30000, 'knock-out tuning');
assert.ok(D.followers.followers.find(f => f.id === 'orrin').advice.some(a => a.place === 'gloomwilds') && D.followers.followers.find(f => f.id === 'ines').advice.some(a => a.place === 'gloomwilds'), 'jungle advice');
// old saves gain the Bestiary
const sv = JSON.parse(JSON.stringify(G.toPacket())); delete sv.state.bestiary; sv.state.rev = 5; G.setState(G.migrate ? G.migrate(sv.state) : sv.state); assert.deepEqual(G.S.bestiary, {});
// v0.11.3: the Jellyspark Slime (Sprite Studio art)
import { normalizeRecipe, FRAME, registerSprite } from '../sprite-studio/generator.js';
const J = G.enemyDef('jellyspark_slime'), sl = G.enemyDef('slime');
assert.equal(J.tier, 'epic'); assert.equal(J.damage, sl.damage * 3, 'three times a slime\'s damage'); assert.ok(J.speed > sl.speed && J.speed < sl.speed * 1.5, 'a little faster than a slime'); assert.ok(J.thunder && J.drop === 'gel');
assert.equal(normalizeRecipe(J.studio.recipe).family, 'slime'); assert.equal(J.studio.recipe.seed, 71); assert.ok(J.studio.key.startsWith('studio_slime_71'));
const js = W.spawns.find(s => s.enemy === 'jellyspark_slime'); assert.ok(js && js.near && js.rect[2] - js.rect[0] > 100, 'found almost anywhere on land'); assert.ok(js.rect[2] < 118, 'never over the sea');
assert.ok(FRAME === 96 && typeof registerSprite === 'function');
assert.ok(G.mobTraits(J).includes('crackles with thunder'));
console.log('Mobs 2 tests passed: tiers on every mob, 4 new mobs, Bestiary, knock-outs and old saves.');
