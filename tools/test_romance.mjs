// v0.12.4 Kinship and Romance: hero looks, Lumen's form, courtship and kinship stages.
// Run: node tools/test_romance.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { SOLID } from '../js/textures.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'archive', 'sprites', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'star', marks: [] };
let S; const fresh = () => { G.setState(G.newState('Test', 'Hero', crest)); S = G.S; return S; };
import { normalizeRecipe, isHuman } from '../sprite-studio/versions/v6/engine.js';
const D = G.D, W = D.world, npc = id => D.npcs.npcs.find(n => n.id === id);
// ---- the hero: Sunblade male by default, female option, no weapon ----
fresh(); assert.equal(S.look.gender, 'male'); assert.equal(S.familiar.human, false);
let r = G.heroRecipe(); assert.equal(r.gender, 'male'); assert.equal(r.seed, 48360476); assert.equal(r.prop, 'none'); assert.equal(r.primary, crest.c1);
assert.ok(isHuman(normalizeRecipe(r)));
assert.ok(G.setLook('gender', 'female')); r = G.heroRecipe(); assert.equal(r.seed, 1300451301); assert.equal(r.prop, 'none'); assert.equal(r.hairstyle, 'ponytail');
assert.ok(G.setLook('hairstyle', 'braid') && G.setLook('hair', '#8a3a2a') && G.setLook('skin', '#7a4e35') && G.setLook('headwear', 'circlet') && G.setLook('body', 'lean'));
r = G.heroRecipe(); assert.deepEqual([r.hairstyle, r.hair, r.skin, r.headwear, r.body], ['braid', '#8a3a2a', '#7a4e35', 'circlet', 'lean']); assert.ok(isHuman(normalizeRecipe(r)));
assert.equal(G.setLook('gender', 'robot'), false); G.setLook('gender', 'male'); assert.equal(G.heroRecipe().hairstyle, 'bob', 'switching gender resets the style');
for (const g of ['male', 'female']) for (const h of D.sprites.look.hairstyles[g]) { G.setLook('gender', g); G.setLook('hairstyle', h); assert.ok(normalizeRecipe(G.heroRecipe())); }
assert.ok(isHuman(normalizeRecipe(D.sprites.lumen)), 'Lumen has a human form'); assert.equal(G.setLumenHuman(true), true); assert.equal(S.familiar.human, true); G.setLumenHuman(false);
// ---- old saves gain look and familiar.human ----
const old = JSON.parse(fs.readFileSync(new URL('./saves/era14-v0123-knights.json', import.meta.url), 'utf8')); delete old.look;
G.setState(G.fromPacket(old)); assert.equal(G.S.look.gender, 'male'); assert.equal(G.S.familiar.human, false);
// ---- the new people ----
fresh(); const P = D.sprites.people;
for (const id of ['rowan', 'isolde', 'maren', 'clara']) { const n = npc(id); assert.ok(n && !n.proposed && n.where === 'Kingsreach' && P[id], id); assert.ok(n.name.endsWith('Valcrest')); for (const l of n.likes) assert.ok(D.items.items.find(i => i.id === l), id + ' likes ' + l); }
assert.equal(P.rowan.gender, 'male'); assert.equal(P.isolde.gender, 'female');
// ---- courtship ----
const meet = id => { G.S.markbook.met[id] ||= { first: 1, last: 1, affection: 0, today: 0, todayDay: 1 }; };
G.S.flags.kingMet = true; G.S.kingdom.standing = 25; const rowan = npc('rowan'), isolde = npc('isolde');
G.applyStage(G.npcStage(rowan), rowan); assert.ok(S.flags.rowanMet); meet('rowan'); G.S.markbook.met.rowan.affection = 50;
assert.equal(G.npcStage(rowan).bond, undefined, 'no ring of ale, no courtship'); G.give('ale', 1);
const st = G.npcStage(rowan); assert.equal(st.bond, 'romance'); G.applyStage(st, rowan);
assert.ok(G.rel('rowan').bond.romance && S.flags.romanced && S.flags.rowanRomance);
meet('isolde'); G.S.flags.isoldeMet = true; G.S.markbook.met.isolde.affection = 90; G.give('honey_tea', 1);
assert.equal(G.npcStage(isolde).bond, undefined, 'one courtship at a time');
// ---- kinship ----
const maren = npc('maren'); G.applyStage(G.npcStage(maren), maren); meet('maren'); G.S.markbook.met.maren.affection = 40; G.give('honey_tea', 1);
G.applyStage(G.npcStage(maren), maren); assert.ok(G.rel('maren').bond.kinship && S.flags.marenKin);
// ---- no em dashes in player-facing text ----
assert.ok(!JSON.stringify(D.npcs).includes('\u2014'), 'no em dashes in npcs');
console.log('Romance tests passed.');
