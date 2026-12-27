// v0.13.3 access: nobody loses a character, the phone or a shop's buy list; magic needs the JumpDrive.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { tryCast } from '../js/terminal.js';

const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S;

// every shop that is not a forge or a smith lets you buy something
const forgeLike = new Set(G.D.world.buildings.filter(b => b.kind === 'blacksmith').map(b => b.id));
for (const [id, cfg] of Object.entries(G.D.biz.shops)) if (!forgeLike.has(id) && !/forge|smithy|armor|weapons/.test(id)) assert.ok(cfg.sells.length || cfg.ruin || cfg.contracts || cfg.rooms || cfg.kitchen || cfg.dogs || cfg.pets || cfg.horses || cfg.vehicles || cfg.boatyard || cfg.beast || cfg.craftOnly, id + ' sells nothing');
for (const id of ['bakery', 'kingsreach_market', 'saltby_fish']) assert.ok(G.D.biz.shops[id].sells.length, id + ' has goods');

// Georgy's quest can start by day 2 or skill 3 even if Oren was never met
const gq = G.quest('georgy_arrives'); S.time.day = 1; assert.equal(G.questAvailable(gq), false); S.time.day = 2; assert.equal(G.questAvailable(gq), true);

// spells can be learned and held, but not cast until Georgy's JumpDrive
S.magic.entries.push('red.flamewheel'); G.learnSpell('red.flamewheel'); S.mana = 99;
assert.equal(tryCast('red.flamewheel').ok, false, 'no cast without the JumpDrive'); assert.equal(G.hasJumpDrive(), false);
S.flags.jumpDrive = true; assert.equal(tryCast('red.flamewheel').ok, true); assert.equal(G.hasJumpDrive(), true);
console.log('access ok');
