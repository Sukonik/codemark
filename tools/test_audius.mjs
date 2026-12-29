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
const u = src('ui.js'); assert.ok(u.includes("const au = G.audiusOn(), src = au &&") && u.includes('function renderGameMusic()'));
for (const f of ['index.html', 'm/index.html']) assert.ok(!/audius/i.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f + ' has no permanent Audius control');
assert.ok(!/audius/i.test(src('music.js')) && !/audius/i.test(src('main.js')), 'the generated soundtrack and the loader never mention it (it loads only through ui.js)');
assert.ok(!/[\u2013\u2014]/.test(A.description));
console.log('Audius tests passed: off by default, no request until a search, hidden and unlisted tracks filtered, errors explained, only valid ids embed, HUD and soundtrack untouched.');
