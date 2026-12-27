// v0.18.5 The Orchard Road: the road south of Kingsreach, Applewick, fruit plants, the horse shop and its ten coats.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S, D = G.D, W = D.world, row = (x, y) => W.rows[y][x];
// the road runs unbroken from Kingsreach to the Lyceria gate
for (let y = 279; y <= 343; y++) assert.ok(':P.'.includes(row(104, y)) && row(104, y) !== 'H', 'road at y' + y); for (let y = 280; y <= 343; y++) assert.equal(row(104, y), ":");
const gate = W.gates.find(g => g.id === 'lyceria_gate'); assert.ok(gate && gate.flag === 'lyceriaOpen' && /Kofi Mensah/.test(gate.msg)); assert.ok(!S.flags.lyceriaOpen);
// places
for (const id of ['applewick', 'orchard_road']) assert.ok(W.places.find(p => p.id === id), id);
assert.equal(G.placeOfTile(100, 310), 'applewick'); assert.equal(G.placeOfTile(70, 290), 'orchard_road');
// the dungeons slid down 64 rows and still work
assert.deepEqual(W.dungeons.map(d => d.enter[1]), [531, 555, 579, 673, 697, 721, 745, 769, 803, 609, 637, 609, 639, 688]); assert.equal(W.height, 910); for (const d of W.dungeons) assert.ok(G.dungeonDef(d.id) && d.enter[1] > 345);
// plants and the items they give
for (const [ch, id, item] of [['A', 'apple_tree', 'apple'], ['Y', 'pear_tree', 'pear'], ['G', 'grapevine', 'grapes'], ['K', 'kiwi_vine', 'kiwi']]) { const r = D.items.resources[ch]; assert.ok(r && r.id === id && r.item === item && r.skill === 'farming', ch); assert.ok(G.item(item), item + ' is an item'); assert.ok(W.rows.some(r2 => r2.includes(ch)), ch + ' is planted'); }
const tex = fs.readFileSync(new URL('../js/textures.js', import.meta.url), 'utf8'); for (const k of ['apple_tree', 'pear_tree', 'grapevine', 'kiwi_vine']) assert.ok(tex.includes(`'${k}'`), k + ' art'); for (const c of 'AYGK') assert.ok(tex.includes(`'${c}': 0`), c + ' tile');
// buildings: apart from each other, doors on open ground, every shop wired
const bs = ['applewick_kennel', 'applewick_cattery', 'applewick_aviary', 'applewick_stables', 'windfall_inn', 'cider_house', 'applewick_market'].map(id => W.buildings.find(b => b.id === id));
for (const b of bs) { assert.ok(b, 'building'); assert.ok('.P:'.includes(row(b.door[0], b.door[1])), b.id + ' door'); for (const o of W.buildings) if (o !== b) assert.ok(b.x + b.w < o.x || o.x + o.w < b.x || b.y + b.h < o.y || o.y + o.h < b.y, b.id + ' overlaps ' + o.id); if (b.id !== 'cider_house') assert.ok(D.biz.shops[b.id], b.id + ' shop'); }
assert.ok(D.biz.shops.applewick_kennel.dogs && D.biz.shops.applewick_cattery.pets === 'cat' && D.biz.shops.applewick_aviary.pets === 'eagle' && D.biz.shops.applewick_stables.horses, 'pet and horse shops');
assert.ok(D.biz.shops.applewick_market.buys.includes('apple') && D.biz.shops.windfall_inn.rooms.length >= 2);
// people: proposed, on open ground, not inside a building, with a recipe
const mine = ['tamsin_orchardson', 'dov_halloran', 'corwin_pike', 'hester_bloom', 'juno_marsh', 'falk_ardene', 'rue_tallow', 'marit_tallis', 'ysmay_fenn', 'pip_quill'];
for (const id of mine) { const n = D.npcs.npcs.find(x => x.id === id); assert.ok(n && n.proposed && n.lines.length >= 2 && !/—/.test(n.lines.join('')), id); assert.ok('.P:,'.includes(row(n.x, n.y)), id + ' stands on open ground'); for (const b of W.buildings) assert.ok(!(n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y < b.y + b.h), id + ' inside ' + b.id); assert.ok(D.sprites.people[id], id + ' sprite'); }
// fauna zones
for (const z of W.fauna.filter(z => /^orchard_/.test(z.zone))) { assert.ok(D.sprites.animals[z.animal], z.animal); assert.ok(z.rect[0] >= 60 && z.rect[2] <= 148 && z.rect[1] >= 282 && z.rect[3] <= 343); }
// horses: ten coats, each with art, six horses at most, old horses read as bay
const coats = D.animals.horse.coats.filter(c => !c.region); assert.equal(coats.length, 10); for (const c of coats) { assert.ok(c.price >= 150 && c.primary && c.accent); const sid = c.id === 'bay' ? 'horse' : 'horse_' + c.id; assert.equal(D.sprites.animals[sid].recipe.variant, sid); }
assert.equal(new Set(coats.map(c => c.primary)).size, 10, 'every coat looks different');
S.mounts.horse = { name: 'Old', bond: 0, fed: { day: 0, n: 0 } }; assert.equal(G.horseCoat(G.horse()), 'bay'); assert.equal(G.horseSpriteId(G.horse()), 'horse');
S.gold = 99999; for (const c of ['chestnut', 'black', 'grey', 'palomino', 'pinto', 'white', 'black', 'grey', 'pinto']) assert.ok(G.horseBuy(c).ok, c); assert.equal(G.stableHorses().length, 10); assert.ok(!G.horseBuy('white').ok && /10 horses/.test(G.horseBuy('white').msg), 'the cap is 10');
assert.equal(S.castle.horses[0].coat, 'chestnut'); assert.equal(new Set(G.stableHorses().map(h => h.name)).size, 10, 'names are unique'); assert.ok(G.renameHorseAt(2, 'Storm') && G.stableHorses()[2].name === 'Storm');
assert.ok(G.stableSwap(0) && G.horseCoat(G.horse()) === 'chestnut' && G.horseSpriteId(G.horse()) === 'horse_chestnut');
// an old save that was standing inside a dungeon moves with it (rev 9 -> 10)
const old = JSON.parse(JSON.stringify(G.S)); old.rev = 9; old.pos = { x: 15 * 32, y: 303 * 32 }; const m = G.migrate(old); assert.equal(m.pos.y, 531 * 32);
const open = JSON.parse(JSON.stringify(G.S)); open.rev = 9; open.pos = { x: 100 * 32, y: 250 * 32 }; assert.equal(G.migrate(open).pos.y, 250 * 32);
console.log('orchard ok');
