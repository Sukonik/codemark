// v0.46.36.8 Save import: reading, validating and restoring keep the whole save, errors are understandable, and timings are recorded.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
import { decodeSave, shapeProblem, SaveError } from '../js/save-decode.js';
import { importSave, readFile } from '../js/save-import.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
G.setData(Object.fromEntries(fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const mk = () => { G.setState(G.newState('Test', 'Hero', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); return G.S; };
const S = mk();
// a save with history, followers and a lot of flags
S.log = Array.from({ length: 400 }, (_, i) => ({ at: new Date(1.7e12 + i * 60000).toISOString(), day: 1 + (i >> 5), text: 'Entry ' + i })); S.log[S.log.length - 1].at = new Date().toISOString();
for (let i = 0; i < 20000; i++) S.flags['bulk_' + i] = true; S.gold = 12345; S.followers.party = ['tem_ogi']; S.inv.grain = 77;
const packet = JSON.stringify(G.toPacket()), kb = Math.round(packet.length / 1024);
// 1. a file, as bytes and as text, gives the same save as the old importer
const old = await G.parseImport(packet);
for (const input of [{ text: packet }, { bytes: new TextEncoder().encode(packet) }]) { const r = await decodeSave(input); assert.deepEqual(r.state, old); assert.equal(r.stats.via, 'file'); }
// 2. a code and a link (gzip and plain)
globalThis.location = { origin: 'https://x.test', pathname: '/codemark/' };
const code = await G.encodeTransfer(10); assert.deepEqual((await decodeSave({ text: code })).state, (await G.parseImport(code)));
const link = G.transferLink(code); assert.equal((await decodeSave({ text: link })).stats.via, 'code');
const plain = 'CMK0.' + Buffer.from(JSON.stringify({ k: 'codemark-packet', s: { crest: {}, house: 'X' } })).toString('base64url'); assert.equal((await decodeSave({ text: plain })).state.house, 'X');
// 3. old saves from every era still decode
for (const f of fs.readdirSync(new URL('./saves/', import.meta.url))) { const t = fs.readFileSync(new URL('./saves/' + f, import.meta.url), 'utf8'); const r = await decodeSave({ text: t }); assert.ok(r.state.crest, f); }
// 4. nothing is dropped: restoring the decoded save keeps every flag, item, follower, gold and all 400 history lines
{ const st = (await decodeSave({ text: packet })).state; G.setState(st); const T = G.S;
  assert.equal(Object.keys(T.flags).length, Object.keys(S.flags).length); assert.equal(T.gold, 12345); assert.equal(T.inv.grain, 77); assert.deepEqual(T.followers.party, ['tem_ogi']);
  assert.equal(T.log.length, 400, 'history kept'); assert.equal(T.log[5].text, 'Entry 5'); assert.equal(T.log[399].text, 'Entry 399'); }
// 5. errors are understandable, and each one is a SaveError with a hint
const cases = [['', /empty/], ['{"a":', /cut off or damaged/], ['{"hello":1}', /not a CODEMARK save/], ['CMK1.AAAA', /could not be read/], [JSON.stringify({ kind: 'codemark-packet', state: { crest: {}, pos: 'x' } }), /position/], [JSON.stringify({ kind: 'codemark-packet', state: { crest: {}, flags: [] } }), /flags/]];
for (const [text, re] of cases) { await assert.rejects(decodeSave({ text }), e => e instanceof SaveError && re.test(e.message) && e.hint.length > 5 && !/[\u2013\u2014]/.test(e.message + e.hint), text.slice(0, 20)); }
assert.equal(shapeProblem({ crest: {}, time: { day: 1, min: 5 }, pos: { x: 1, y: 2 } }), '');
// 6. importSave reports its stages and real byte progress for a file
{ const events = [], ui = { stage: (i, d) => events.push(['stage', i]), progress: (f, d) => events.push(['p', f, d]) };
  const file = new File([packet], 'x.json'); const r = await importSave(file, ui); assert.deepEqual(r.state, old);
  assert.deepEqual(events.filter(e => e[0] === 'stage').map(e => e[1]), [0, 1]); const ps = events.filter(e => e[0] === 'p' && typeof e[1] === 'number'); assert.ok(ps.at(-1)[1] === 1 && ps[0][1] === 0, 'progress runs 0 to 1');
  assert.ok(ps.some(p => /KB of \d+ KB/.test(p[2])), 'the bar says how many KB have been read');
  const ac = new AbortController(); ac.abort(); await assert.rejects(importSave(file, ui, ac.signal), /Cancelled/); }
// 7. timings: reading, validating and restoring are measured apart (the world build is timed in the browser)
const T = {}; let t = performance.now(); const bytes = await readFile(new File([packet], 'x.json')); T.read = performance.now() - t;
t = performance.now(); const dec = await decodeSave({ bytes }); T.validate = performance.now() - t; t = performance.now(); G.setState(dec.state); T.restore = performance.now() - t;
console.log(`Save import tests passed (${kb} KB save: read ${T.read.toFixed(1)} ms, validate ${T.validate.toFixed(1)} ms, restore ${T.restore.toFixed(1)} ms; the world build is timed in the browser).`);
