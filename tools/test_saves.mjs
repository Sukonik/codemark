// Old-save check. Run before every push:  node tools/test_saves.mjs
// Loads every packet in tools/saves/ (real saves from earlier versions) through the same
// path the game uses, then plays a few days and round-trips transfer links.
// When you change the save shape, add a fixture from the LIVE version first (see CLAUDE.md).
import { readFileSync, readdirSync } from 'node:fs';
import * as G from '../js/state.js';

const rd = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const data = {};
for (const [k, f] of Object.entries({ world: 'world', skills: 'skills', items: 'items', biz: 'businesses', crest: 'crest', quests: 'quests', npcs: 'npcs', familiar: 'familiar', magic: 'magic', alignment: 'alignment', controls: 'controls', addons: 'addons' })) data[k] = rd(`../data/${f}.json`);
G.setData(data);
globalThis.location = { origin: 'https://example.test', pathname: '/codemark/m/index.html' };

let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log('  FAIL', msg); } };
const fresh = G.newState('Fresh', 'Test', { shape: 'heater', division: 'plain', c1: '#fff', c2: '#000', charge: 'star', marks: [] });
const shape = (a, b, path = '') => { for (const k of Object.keys(a)) { if (!(k in b)) ok(false, `missing ${path}${k}`); else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k] && typeof b[k] === 'object') shape(a[k], b[k], path + k + '.'); } };

for (const f of readdirSync(new URL('./saves/', import.meta.url))) {
  console.log('save:', f);
  const before = G.fromPacket(rd(`./saves/${f}`));
  const house = before.house, gold = before.gold, skills = JSON.stringify(before.skills), day = before.time.day;
  G.setState(before);
  const S = G.S;
  shape(fresh, S);                                        // every current field exists
  ok(S.house === house && S.gold === gold && S.time.day === day, 'player data kept');
  for (const [k, v] of Object.entries(JSON.parse(skills))) ok(S.skills[k] === v, `skill ${k} kept`);
  ok(Array.isArray(S.log) && S.log.length >= 1, 'log started');
  ok(S.rev === fresh.rev, 'rev current');
  for (let i = 0; i < 3; i++) G.advance(1440);            // days pass, brewery runs, dawn code runs
  if (S.owns.brewery) { S.biz.brewery.manager = true; S.biz.brewery.staff = 2; G.advance(1440 * 2); }
  ok(Number.isFinite(S.gold) && S.gold >= 0, 'gold sane after days');
  const code = await G.encodeTransfer(), back = await G.parseImport(code);
  ok(back.house === S.house && back.gold === S.gold, 'transfer code round-trips');
  const expectedAwards = JSON.stringify(S.crestBox);
  ok(JSON.stringify(back.crestBox) === expectedAwards, 'crest box transfer round-trips');
  const again = G.fromPacket(JSON.parse(JSON.stringify(G.toPacket())));
  G.setState(again); ok(G.S.gold === S.gold, 'file round-trips');
  ok(JSON.stringify(G.S.crestBox) === expectedAwards, 'crest box file round-trips');
}
console.log(fails ? `\n${fails} problem(s)` : '\nAll old saves load and play.');
process.exit(fails ? 1 : 0);
