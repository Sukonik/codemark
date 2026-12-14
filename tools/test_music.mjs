// v0.37.3 electronic music: data is well formed, tracks are picked by place, night and horseback, kits parse, themes point at real tracks.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { pickTrack, kitHits, parseBar, noteMidi, midiHz } from '../js/music.js';
const M = JSON.parse(fs.readFileSync(new URL('../data/music.json', import.meta.url))), T = M.tracks, by = id => T.find(t => t.id === id);
assert.equal(T.length, 15); assert.equal(new Set(T.map(t => t.id)).size, 15);
for (const t of T) {
  assert.ok(M.modes[t.mode], t.id); assert.ok(t.bpm >= 60 && t.bpm <= 180, t.id); assert.ok(t.prog.length >= 4 && t.melody.length === 4, t.id);
  for (const b of t.melody) assert.equal(String(b).trim().split(/\s+/).length, 16, t.id + ' bar length');
  if (t.kit) {
    for (const k of ['kick', 'snare', 'hat', 'tom']) { const tok = String(t.kit[k] || '').trim(); if (tok) assert.equal(tok.split(/\s+/).length, 16, `${t.id} kit ${k}`); }
    assert.ok(t.kit.kick, t.id + ' has a kick');
    for (let s = 0; s < 16; s++) assert.ok(Object.values(kitHits(t.kit, s)).every(v => v === 0 || v === 0.5 || v === 1));
  }
  const hz = midiHz(noteMidi(t, M.modes, t.melody[0].includes('-1') ? -1 : 0)); assert.ok(hz > 40 && hz < 2000, t.id);
  assert.ok(!/—/.test(JSON.stringify(t)), 'no em dashes ' + t.id);
}
assert.equal(kitHits(by('tribal_rush').kit, 0).kick, 1); assert.equal(kitHits(by('tribal_rush').kit, 2).kick, 0); assert.equal(kitHits(by('tribal_rush').kit, 4).snare, 1);
for (const id of Object.values(M.themes)) assert.ok(by(id), 'theme ' + id);
assert.deepEqual(Object.keys(M.themes).sort(), ['bella_kingsley', 'dara_lyravale', 'madi_bellrose', 'mya_thalia_storm']);
const P = c => pickTrack(T, { place: 'camp', night: false, ...c }).id;
assert.equal(P({ sea: true }), 'tide'); assert.equal(P({ sea: true, deep: true }), 'abyss');
assert.equal(P({ place: 'emberwell' }), 'hearth'); assert.equal(P({ place: 'emberwell', night: true }), 'lullaby'); assert.equal(P({}), 'road');
assert.equal(P({ place: 'gloomwilds' }), 'tribal_rush'); assert.equal(P({ place: 'gloomwilds', night: true }), 'jaguar_hour');
assert.equal(P({ place: 'lumot' }), 'night_canopy'); assert.equal(P({ place: 'lumot', night: true }), 'night_canopy'); assert.equal(P({ place: 'kawayan', night: true }), 'howler_moon');
assert.equal(P({ place: 'voltgard' }), 'lunar_drift'); assert.equal(P({ place: 'unlit_road' }), 'penumbra'); assert.equal(P({ place: 'oriomark', night: true }), 'penumbra');
assert.equal(P({ riding: true }), 'neon_highway'); assert.equal(P({ riding: true, night: true }), 'midnight_radio'); assert.equal(P({ riding: true, place: 'emberwell' }), 'hearth', 'towns keep their tune on horseback');
assert.equal(P({ themes: ['lunar_drift'] }), 'lunar_drift', 'a companion theme plays on open ground'); assert.equal(P({ themes: ['lunar_drift'], place: 'emberwell' }), 'hearth');
assert.equal(P({ themes: ['lunar_drift'], night: true }), 'lullaby');
assert.equal(parseBar(by('lunar_drift').melody[0])[0].len, 4);
console.log('Music tests passed.');
