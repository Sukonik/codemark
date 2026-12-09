// Arms & Smiths Update: weapons data, smiths, equip, combat numbers, gated perks, old saves.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
G.setData(Object.fromEntries(['world', 'skills', 'items', 'crops', 'businesses', 'crest', 'quests', 'npcs', 'familiar', 'magic', 'alignment', 'controls', 'addons', 'land', 'guilds', 'weapons', 'buffs', 'enchant', 'gear', 'chests', 'followers', 'music', 'boats', 'bards', 'treasure', 'sea'].map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('Test', 'Hero', crest));
const D = G.D;

const W = G.weaponsOfTier('ok'), combat = D.guilds.guilds.filter(g => g.kind === 'combat');
assert.equal(W.filter(w => !w.shop).length, 14, 'twelve guild weapons plus the slingshot and throwing axe (v0.10.4)');
assert.equal(new Set(W.filter(w => w.guild).map(w => w.guild)).size, 12, 'still twelve guilds; the slingshot joins the Hawkline and the throwing axe the Red Axe');
assert.equal(new Set(W.map(w => `${w.damage}/${w.cooldown}/${w.reach}`)).size >= 8, true, 'weapons feel different');
for (const g of combat) assert.ok(g.kingdom ? G.weaponDef(g.weaponId)?.guild === g.id : W.find(w => w.guild === g.id), 'weapon for built guild ' + g.id);   // v0.24.7: the Gate roster guilds carry a guild-tier weapon on a shared family
for (const g of D.weapons.guilds) assert.ok(W.find(w => w.id === g.weapon && w.guild === g.id), 'leader entry ' + g.id);

// blacksmiths: every town after Emberwell
const towns = D.world.places.filter(p => p.id !== 'emberwell' && ['saltby', 'cairn'].includes(p.id));
for (const t of towns) {
  const [x0, y0, x1, y1] = t.rect;
  const smith = D.world.buildings.find(b => b.kind === 'blacksmith' && b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1);
  assert.ok(smith, 'blacksmith in ' + t.id); assert.ok(D.biz.shops[smith.id]?.forge, 'forge config ' + smith.id);
}

// fists, buying, equipping
G.S.gold = 500;
assert.equal(G.equippedWeapon().id, 'fists');
assert.equal(G.buyWeapon('axe').ok, true); assert.equal(G.S.gold, 455); assert.equal(G.S.equipped, 'axe');
assert.equal(G.buyWeapon('axe').ok, false); G.S.gold = 1; assert.equal(G.buyWeapon('sword').ok, false);
G.S.gold = 500; G.buyWeapon('dagger'); assert.equal(G.S.equipped, 'axe', 'buying does not swap');
assert.equal(G.equipWeapon('trident'), false); assert.equal(G.equipWeapon('dagger'), true); assert.equal(G.equippedWeapon().id, 'dagger');
assert.equal(G.equipWeapon(null), true); assert.equal(G.equippedWeapon().id, 'fists');

// damage
G.S.skills.melee = 0;
assert.equal(G.weaponDamage(() => 0.9).dmg, 1, 'fists');
G.equipWeapon('axe'); assert.equal(G.weaponDamage(() => 0.9).dmg, 5);
G.equipWeapon('dagger'); assert.equal(G.weaponDamage(() => 0.9).dmg, 3); assert.deepEqual(G.weaponDamage(() => 0.1), { dmg: 8, crit: true });
// gathering bonuses
assert.equal(G.weaponGather('woodcutting'), 0); G.equipWeapon('axe'); assert.equal(G.weaponGather('woodcutting'), 0.12); assert.equal(G.weaponGather('mining'), 0);
// fishing bonus
G.S.weapons.push('trident'); G.equipWeapon('trident');
assert.equal(G.rollCatch(1, () => 0.7, 0), null); assert.ok(G.rollCatch(1, () => 0.7, 0.12));

// perks only with the guild's own weapon; trade perks always
G.S.guilds = {}; G.S.gold = 1000; G.S.flags.redAxeTrial = true; G.S.skills.melee = 300; G.joinGuild('redaxe');
G.equipWeapon('dagger'); assert.equal(G.guildPerk('damage'), 0);
G.equipWeapon('axe'); assert.equal(G.guildPerk('damage'), 1);
G.equipWeapon(null); assert.equal(G.guildPerk('damage'), 0);
G.S.guilds.stonebound = { joined: 1 }; assert.equal(G.guildPerk('buildDiscount'), 0.2, 'trade perk needs no weapon');
G.S.weapons.push('dual_blades'); G.S.guilds.twinfangs = { joined: 1 }; G.equipWeapon('dual_blades');
assert.ok(Math.abs(G.doubleChance() - 0.40) < 1e-9, 'blades 25% + guild 15%');

// leaders hold their weapons
for (const [id, w] of [['kaia', 'dual_blades'], ['tova', 'axe']]) assert.equal(D.npcs.npcs.find(n => n.id === id).weapon, w);

// old saves: no weapons field means fists
const packet = G.toPacket(); delete packet.state.weapons; delete packet.state.equipped;
G.setState(G.fromPacket(JSON.parse(JSON.stringify(packet))));
assert.deepEqual(G.S.weapons, []); assert.equal(G.S.equipped, null); assert.equal(G.equippedWeapon().id, 'fists');
console.log('Arms & Smiths tests passed.');
