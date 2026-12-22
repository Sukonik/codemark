// v0.16.5 castles: Horse Stable (six horses), companion dogs, and Cass's wedding.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
const fresh = () => { G.setState(G.newState('T', 'H', crest)); return G.S; };
let S = fresh(); const D = G.D, C = D.castle;
for (const id of C.blueprints) assert.ok(G.blueprint(id)?.castle, id + ' is a castle blueprint');
assert.deepEqual(C.dogs.breeds.filter(b => b.castle).map(b => b.id), ['akita', 'brittany', 'pointer']);
const cols = new Set(); for (const b of C.dogs.breeds) { const a = D.sprites.animals[b.id]; assert.ok(a && /^dog(_|$)/.test(a.recipe.variant), b.id + ' sprite'); cols.add(a.recipe.primary + a.recipe.accent); }
assert.equal(cols.size, C.dogs.breeds.length, 'each breed looks different');
for (const t of [...C.wedding.hint, ...C.wedding.propose, ...C.wedding.yes, C.wedding.no, C.stable.gift, C.dogs.prompt, ...C.dogs.breeds.map(b => b.blurb)]) assert.doesNotMatch(t, /[–—]/, 'no dashes');
// no castle, nothing
assert.ok(!G.castleOwned() && !G.stableAdopt().ok && !G.dogBuy('akita').ok);
// buy a castle
const p = D.land.plots.find(x => x.id === 'al_hartwall_keep'); S.pos = { x: (p.rect[0] + 1) * 32, y: (p.rect[1] + 1) * 32 }; S.gold = 99999; S.kingdom.standing = 99;
assert.ok(G.buyPlot(p.id) && G.castleOwned()); assert.ok(S.castle.stable && S.castle.dogPending, 'the castle brings a stable and a dog');
assert.ok(!G.dogChoose('nope')); assert.ok(G.dogChoose('pointer')); assert.equal(S.castle.dog, 'pointer'); assert.ok(!G.S.castle.dogPending && !G.dogChoose('akita'), 'one free dog');
assert.equal(G.dogOut().id, 'pointer'); assert.ok(G.dogBuy('akita').ok && !G.dogBuy('akita').ok); assert.ok(G.dogSet('akita') && G.dogOut().id === 'akita'); assert.ok(!G.dogSet('brittany')); assert.ok(G.dogSet(null) && !G.dogOut());
S.gold = 100; assert.ok(!G.dogBuy('brittany').ok, 'needs gold');
// stable holds ten
S.gold = 99999; for (let i = 0; i < 10; i++) assert.ok(G.stableAdopt().ok, 'horse ' + i); assert.equal(G.stableHorses().length, 10); assert.ok(!G.stableAdopt().ok, 'full at ten');
assert.equal(new Set(G.stableHorses().map(h => h.name)).size, 10, 'unique names');
const first = S.mounts.horse.name, other = S.castle.horses[0].name; assert.ok(G.stableSwap(0)); assert.equal(S.mounts.horse.name, other); assert.ok(S.castle.horses.some(h => h.name === first)); assert.equal(G.stableHorses().length, 10);
// Cass: only romance marries, and a duke needs the castle in the story
S = fresh(); G.meet('cass_tidelove'); assert.ok(!G.marry('cass_tidelove'), 'no marriage without romance');
G.maxBond('cass_tidelove', 'romance'); assert.ok(G.marry('cass_tidelove')); assert.equal(G.spouse(), 'cass_tidelove'); assert.equal(G.dukeTitle(), 'Duke'); assert.equal(G.standingTitle(), 'Duke');
assert.ok(!G.marry('nissa_tidelove'), 'one spouse');
S = fresh(); S.look.gender = 'female'; G.meet('cass_tidelove'); G.maxBond('cass_tidelove', 'romance'); G.marry('cass_tidelove'); assert.equal(G.dukeTitle(), 'Duchess');
// old saves
S = fresh(); const pk = G.toPacket(); delete pk.state.castle; delete pk.state.wedding; G.setState(G.fromPacket(JSON.stringify(pk)));
assert.deepEqual(G.S.castle, { stable: false, horses: [], dogs: [], dog: null, dogPending: false, homes: {} }); assert.deepEqual(G.S.wedding, { spouse: null, day: 0 });
console.log('castle ok');
