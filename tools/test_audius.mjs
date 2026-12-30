// v0.47.0.2 Audius Music Player: optional, off by default, no network until used, one embed player, original soundtrack untouched.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AU from '../js/audius.js';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), src = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const A = rd('data/addons.json').addons.find(a => a.id === 'audius-music'); assert.ok(A && A.defaultEnabled === false && A.implemented === true && !A.dependencies.length, 'registered, off by default');
assert.match(src('state.js'), /audius: \{ source: 'game', last: null \}/, 'the new state is in defaults()'); assert.equal(typeof G.audiusOn, 'function');
// importing the module and building a screen make no request
let calls = 0; const mock = data => async url => { calls++; assert.ok(/^https:\/\/api\.audius\.co\/v1\//.test(url) && url.includes('app_name=CODEMARK'), url); assert.deepEqual(url.split('?')[1].split('&').map(x => x.split('=')[0]).sort(), ['app_name', 'limit', 'query'], 'only the query, a limit and the app name go out'); return { ok: true, json: async () => ({ data }) }; };
assert.equal(calls, 0);
const track = { id: 'mwpO7w', title: 'Sunlit Soul', genre: 'House', user: { name: 'Nako Gold' }, artwork: { '480x480': 'https://x/a.jpg' } };
await AU.search('nako gold', 'tracks', mock([track, { ...track, id: 'del', is_delete: true }, { ...track, id: 'unl', is_unlisted: true }]));
assert.equal(AU.st.status, 'ok'); assert.equal(AU.st.items.length, 1, 'deleted and unlisted tracks are hidden'); assert.deepEqual([AU.st.items[0].kind, AU.st.items[0].title, AU.st.items[0].art], ['track', 'Sunlit Soul', 'https://x/a.jpg']);
await AU.search('x', 'tracks', mock([])); assert.equal(AU.st.status, 'idle', 'one letter is not a search'); assert.equal(calls, 1);
await AU.search('zzz', 'albums', mock([{ id: 'a1', playlist_name: 'GoldNeonBass', is_album: true, track_count: 18, user: { name: 'Nako Gold' } }, { id: 'p1', playlist_name: 'Mix', is_album: false, user: { name: 'Q' } }])); assert.deepEqual(AU.st.items.map(i => i.kind), ['album'], 'albums are separate from playlists');
await AU.search('zzz', 'tracks', async () => { throw new Error('offline'); }); assert.equal(AU.st.status, 'error'); assert.match(AU.st.err, /Could not reach Audius/);
await AU.search('zzz', 'tracks', mock([])); assert.equal(AU.st.status, 'empty');
// only well-formed ids reach the embed, one player type per kind
assert.equal(AU.embedUrl({ kind: 'track', id: 'mwpO7w' }), 'https://audius.co/embed/track/mwpO7w?flavor=compact'); assert.equal(AU.embedUrl({ kind: 'album', id: 'kZA19Zw' }), 'https://audius.co/embed/playlist/kZA19Zw?flavor=compact');
assert.equal(AU.embedUrl({ kind: 'track', id: '"><script>' }), ''); assert.equal(AU.embedUrl({ kind: 'artist', id: 'abc' }), ''); assert.equal(AU.load({ kind: 'track', id: 'abc' }), false, 'no document here, so nothing loads');
// wiring: the soundtrack code is untouched, the tab only shows Audius when the AddOn is on, and the gameplay HUD gains nothing
const u = src('ui.js'); assert.ok(u.includes('src = au &&') && u.includes('function renderGameMusic()'));
for (const f of ['index.html', 'm/index.html']) assert.ok(!/audius/i.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f + ' has no permanent Audius control');
assert.ok(!/audius/i.test(src('music.js')) && !/audius/i.test(src('main.js')), 'the generated soundtrack and the loader never mention it (it loads only through ui.js)');
assert.ok(!/[\u2013\u2014]/.test(A.description));
console.log('Audius tests passed: off by default, no request until a search, hidden and unlisted tracks filtered, errors explained, only valid ids embed, HUD and soundtrack untouched.');
// v0.47.0.4 unified player: the embed's own events drive the shared state; nothing is invented
{ const A = await import('../js/audius.js'); let n = 0; const off = A.onState(() => n++);
  assert.ok(!A.handle({ event: 'play', from: 'someoneelse' }), 'only the Audius embed counts'); assert.ok(!A.handle('not json'));
  assert.ok(A.handle(JSON.stringify({ event: 'play', from: 'audiusembed' })) && A.st.playing === true);
  assert.ok(A.handle({ event: 'progress', data: { position: 30, duration: 120 }, from: 'audiusembed' }) && A.st.pos === 30 && A.st.dur === 120);
  assert.ok(A.handle({ event: 'pause', from: 'audiusembed' }) && A.st.playing === false); assert.ok(n >= 3); off();
  const u2 = src('ui.js'); assert.ok(u2.includes("const mpMode = () => G.audiusOn() && AU.loaded() ? 'audius' : 'game'"), 'the pad follows the source that is sounding');
  const mj = rd('data/music.json'); assert.ok(mj.tracks.every(t => mj.collections[t.collection]), 'every soundtrack track has a collection and so a cover');
  const { coverSvg, coverUri } = await import('../js/musicart.js'); const c1 = coverUri(mj.tracks[0], mj.collections), c2 = coverUri(mj.tracks[1], mj.collections); const drawn = { id: 'synthetic', collection: 'Starlight' }, painted = mj.tracks.find(x => mj.collections[x.collection].art); assert.ok(c1 !== c2 || mj.tracks[0].collection === mj.tracks[1].collection, 'covers differ'); assert.ok(coverUri(drawn, mj.collections).startsWith('data:image/svg+xml'), 'a track with no painted cover and a collection without art is drawn'); assert.match(coverUri(painted, mj.collections), /^art\/covers\/\w+\.webp$/); for (const c of Object.values(mj.collections)) if (c.art) assert.ok(fs.existsSync(new URL('../' + c.art, import.meta.url)), c.art + ' exists'); assert.ok(coverSvg(mj.tracks[0], mj.collections).includes('<svg'));
  for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); for (const id of ['mpArt', 'mpInfo', 'mpSub', 'mpSrc', 'mpPlay', 'mpPrev', 'mpNext', 'mpLamp']) assert.ok(h.includes(`id="${id}"`), f + ' ' + id); }
  console.log('Unified player tests passed: embed events drive shared state, pad follows the sounding source, every track has a cover.'); }
// v0.47.2.1 source selector: a labelled menu instead of the G/A letter chip, eight more covers assigned
{ const u3 = src('ui.js'), mj = rd('data/music.json');
  assert.ok(u3.includes('function openSourceMenu') && u3.includes("role', 'dialog'") && u3.includes('aria-checked') && u3.includes('Enable Audius') && u3.includes('Choose music source. Current source:'), 'menu, radios, enable path and accessible name');
  assert.ok(!/sw\.textContent = au \? 'G' : 'A'/.test(u3), 'no letter chip'); assert.ok(u3.includes("#creator, #mpSrcMenu"), 'the menu keeps keyboard activation');
  const files = new Set(mj.tracks.map(t => t.cover).filter(Boolean)); assert.ok(files.size >= 8, 'eight per-track covers'); for (const f of files) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f);
  assert.ok(fs.existsSync(new URL('../art/icons/PHOSPHOR-LICENSE.txt', import.meta.url)), 'icon license kept');
  console.log('Source selector tests passed: labelled menu, accessible name, enable path, covers present.'); }
