// v0.27.5 deep-water sea mobs, the Robot Guild outfits and follower rules, the Gantry Gauntlets and Rayna's Field Workshop.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const D = G.D, W = D.world, S = G.S;
// map: the lane is water from the inlet down to the Gate Pier, and both launches are water tiles
const IDS = ['rift_hammerhead', 'vortex_barracuda', 'cold_manta', 'aegis_sea_turtle', 'topaz_octopus', 'abyssal_eel'];
const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8');
for (const id of IDS) {
  const e = G.enemyDef(id); assert.ok(e && e.sea && e.cutout && e.sprite.startsWith('sm_') && e.tip, id);
  assert.ok(new RegExp(`cv\\('${e.sprite}'`).test(tex), 'art ' + id);
  const sp = W.spawns.filter(s => s.enemy === id && s.sea); assert.ok(sp.length, 'spawn ' + id);
  for (const s of sp) { const [x0, y0, x1, y1] = s.rect; for (let y = y0; y <= y1; y += 5) for (let x = x0; x <= x1; x += 3) assert.equal(W.rows[y][x], '~', `${id} water ${x},${y}`); }
}
assert.ok(G.enemyDef('rift_hammerhead').stun && G.enemyDef('cold_manta').chill && G.enemyDef('topaz_octopus').poison && G.enemyDef('abyssal_eel').drain && G.enemyDef('abyssal_eel').hours);
assert.ok(G.enemyDef('aegis_sea_turtle').neutral && G.enemyDef('aegis_sea_turtle').drops.every === 1);
// outfits: each Robot Guild member has their own made-to-measure costume and a distinct look
const P = D.sprites.people, six = ['damon_cash', 'chip_croc', 'george_dachamp', 'rayna_kimura', 'lina_beardsley', 'natali_zabigov'];
for (const id of six) { assert.equal(P[id].outfit, 'custom', id); assert.ok(P[id].costume?.col?.top, id); }
assert.equal(new Set(six.map(id => P[id].costume.col.top + P[id].hair)).size, 6);
// all six can join once you are in the guild
for (const id of six) { const f = G.followerDef(id); assert.equal(f.guild, 'robot_guild', id); assert.ok(f.guildNudge, id); }
// gauntlets: +30% when fighting without a weapon
S.guilds.robot_guild = { rank: 0 }; G.giveWeapon('gantry_gauntlets'); G.equipWeapon('gantry_gauntlets');
assert.equal(G.weaponDef('gantry_gauntlets').fists, 0.3);
const plain = (() => { const w = G.equippedWeapon(); return w.damage + Math.floor(G.skillLevel('melee') / 3) + 1 + G.guildPerk('damage'); })();
assert.ok(G.weaponDamage(() => 0.99).dmg >= Math.round(plain * 1.3) - 1);
// Rayna: the Field Workshop item opens a portable shop, and she gathers supplies each morning
assert.equal(G.item('mechanic_pack').opens, 'shop:rayna_pack'); const shop = D.biz.shops.rayna_pack; assert.ok(shop.sells.length >= 5);
for (const o of shop.sells) { const k = Object.keys(o.give)[0]; assert.ok(o.price > G.item(k).value, 'shop profit ' + k); }
S.followers.party.push('rayna_kimura'); S.inv.logs = 0; S.inv.stone = 0; S.inv.plank = 0; S.inv.nails = 0; S.inv.bamboo = 0;
G.advance(1440); const got = ['logs', 'stone', 'plank', 'nails', 'bamboo'].reduce((t, k) => t + (S.inv[k] || 0), 0); assert.ok(got >= 3, 'Rayna gathered ' + got);
assert.ok(!/—/.test(JSON.stringify(IDS.map(i => G.enemyDef(i).tip))), 'no em dashes');
console.log('deep sea and outfits tests passed');
