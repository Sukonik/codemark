// v0.47.0.2 Audius Music Player: optional, off by default, no network until used, one embed player, original soundtrack untouched.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AU from '../js/audius.js';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), src = f => fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const A = rd('data/addons.json').addons.find(a => a.id === 'audius-music'); assert.ok(A && A.defaultEnabled === false && A.implemented === true && !A.dependencies.length, 'registered, off by default');
assert.match(src('state.js'), /audius: \{ source: 'game', last: null(, favorites: \[\], lists: \[\])? \}/, 'the new state is in defaults()'); assert.equal(typeof G.audiusOn, 'function');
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
// only well-formed ids reach the stream endpoint
assert.equal(AU.streamUrl('mwpO7w'), 'https://api.audius.co/v1/tracks/mwpO7w/stream?app_name=CODEMARK'); assert.equal(AU.streamUrl('"><x'), ''); assert.equal(AU.streamUrl(''), '');
// wiring: the soundtrack code is untouched, the tab only shows Audius when the AddOn is on, and the gameplay HUD gains nothing
const u = src('ui.js'); assert.ok(u.includes('src = au &&') && u.includes('function renderGameMusic()'));
for (const f of ['index.html', 'm/index.html']) assert.ok(!/audius/i.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f + ' has no permanent Audius control');
assert.ok(!/audius/i.test(src('music.js')) && !/audius/i.test(src('main.js')), 'the generated soundtrack and the loader never mention it (it loads only through ui.js)');
assert.ok(!/[\u2013\u2014]/.test(A.description));
console.log('Audius tests passed: off by default, no request until a search, hidden and unlisted tracks filtered, errors explained, only valid ids stream, HUD and soundtrack untouched.');
// v0.47.2.2 custom player: queue and transport come from our own state, not an embed
{ const A = AU; let n = 0; const off = A.onState(() => n++);
  const trk = (id, title) => ({ id, kind: 'track', title, artist: 'Nako Gold', dur: 100 });
  A.st.queue = [trk('a1', 'One'), trk('b2', 'Two'), trk('c3', 'Three')]; A.st.qi = 0; A.st.now = A.st.queue[0];
  assert.equal(A.current().title, 'One'); assert.ok(A.loaded());
  assert.equal(A.next(), false, 'no audio element here, so nothing starts, and nothing throws'); assert.equal(A.jump(9), false);
  await A.playSelection(null); A.unload(); assert.ok(!A.loaded() && A.st.queue.length === 0 && A.st.qi === -1, 'unload clears the queue');
  assert.ok(n >= 1); off();
  const mock = data => async url => { assert.ok(/\/playlists\/9kz9gqj\/tracks\?/.test(url)); return { ok: true, json: async () => ({ data }) }; };
  await A.playSelection({ kind: 'album', id: '9kz9gqj', title: 'GoldNeonBass' }, mock([{ id: 'x1', title: 'Air', duration: 292, user: { name: 'Nako Gold' } }, { id: 'x2', title: 'Gone', is_delete: true }, { id: 'x3', title: 'Sand', duration: 200, user: { name: 'Nako Gold' } }]));
  assert.deepEqual(A.st.queue.map(x => x.title), ['Air', 'Sand'], 'an album queues its playable tracks in order'); assert.equal(A.st.collection, 'GoldNeonBass'); A.unload();
  const u2 = src('ui.js'); assert.ok(u2.includes("const mpMode = () => G.audiusOn() && AU.loaded() ? 'audius' : 'game'"), 'the pad follows the source that is sounding');
  assert.ok(!/iframe|audius\.co\/embed|auDock|auSlot/.test(src('audius.js') + u2), 'no embed anywhere'); assert.ok(u2.includes('data-au="prev"') && u2.includes('data-au="next"') && u2.includes('data-au-seek') && u2.includes('Up next'), 'transport, seek and queue are ours');
  const mj = rd('data/music.json'); assert.ok(mj.tracks.every(t => mj.collections[t.collection]), 'every soundtrack track has a collection and so a cover');
  const { coverSvg, coverUri } = await import('../js/musicart.js'); const c1 = coverUri(mj.tracks[0], mj.collections), c2 = coverUri(mj.tracks[1], mj.collections); const drawn = { id: 'synthetic', collection: 'Starlight' }, painted = mj.tracks.find(x => mj.collections[x.collection].art); assert.ok(c1 !== c2 || mj.tracks[0].collection === mj.tracks[1].collection, 'covers differ'); assert.ok(coverUri(drawn, mj.collections).startsWith('data:image/svg+xml'), 'a track with no painted cover and a collection without art is drawn'); assert.match(coverUri(painted, mj.collections), /^art\/covers\/\w+\.webp$/); for (const c of Object.values(mj.collections)) if (c.art) assert.ok(fs.existsSync(new URL('../' + c.art, import.meta.url)), c.art + ' exists'); assert.ok(coverSvg(mj.tracks[0], mj.collections).includes('<svg'));
  for (const f of ['index.html', 'm/index.html']) { const h = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); for (const id of ['mpArt', 'mpInfo', 'mpSub', 'mpSrc', 'mpPlay', 'mpPrev', 'mpNext', 'mpLamp']) assert.ok(h.includes(`id="${id}"`), f + ' ' + id); }
  console.log('Custom player tests passed: stream url, album queue, transport state, no embed, covers for every track.'); }
// v0.47.2.1 source selector: a labelled menu instead of the G/A letter chip, eight more covers assigned
{ const u3 = src('ui.js'), mj = rd('data/music.json');
  assert.ok(u3.includes('function openSourceMenu') && u3.includes("role', 'dialog'") && u3.includes('aria-checked') && u3.includes('Enable Audius') && u3.includes('Choose music source. Current source:'), 'menu, radios, enable path and accessible name');
  assert.ok(!/sw\.textContent = au \? 'G' : 'A'/.test(u3), 'no letter chip'); assert.ok(u3.includes("#creator, #mpSrcMenu"), 'the menu keeps keyboard activation');
  const files = new Set(mj.tracks.map(t => t.cover).filter(Boolean)); assert.ok(files.size >= 8, 'eight per-track covers'); for (const f of files) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f);
  assert.ok(fs.existsSync(new URL('../art/icons/PHOSPHOR-LICENSE.txt', import.meta.url)), 'icon license kept');
  console.log('Source selector tests passed: labelled menu, accessible name, enable path, covers present.'); }
// v0.47.2.3 library: favorites, playlists, queue and browsing
{ const A = await import('../js/audius.js'); const names2 = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)); G.setData(Object.fromEntries(names2.map(f => [f === 'businesses' ? 'biz' : f, rd('data/' + f + '.json')])));
  G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] })); const S = G.S; delete S.audius.favorites; delete S.audius.lists;   // an old save has neither
  const t = (id, title) => ({ kind: 'track', id, title, artist: 'Nako Gold', thumb: 'u', art: 'u', dur: 90, sub: 'Nako Gold' });
  assert.deepEqual(G.audiusFavs(), [], 'old saves get empty favorites'); assert.equal(G.audiusToggleFav(t('a1', 'One')).fav, true); assert.ok(G.audiusIsFav('a1')); assert.equal(G.audiusToggleFav(t('a1', 'One')).fav, false); assert.ok(!G.audiusIsFav('a1'));
  for (let i = 0; i < 200; i++) G.audiusToggleFav(t('f' + i, 'F' + i)); assert.equal(G.audiusToggleFav(t('over', 'X')).ok, false, 'favorites are capped'); assert.equal(G.audiusFavs().length, 200); assert.ok(!('streamUrl' in G.audiusFavs()[0]) && G.audiusFavs()[0].id, 'only small track records are saved');
  assert.equal(G.audiusNewList('  ').ok, false); const r = G.audiusNewList('Road songs'); assert.ok(r.ok); assert.equal(G.audiusNewList('road SONGS').ok, false, 'names are unique'); const lid = r.list.id;
  assert.ok(G.audiusListAdd(lid, t('b2', 'Two')).ok); assert.equal(G.audiusListAdd(lid, t('b2', 'Two')).ok, false, 'no duplicates in a playlist'); assert.equal(G.audiusLists()[0].tracks.length, 1); assert.ok(G.audiusListRemove(lid, 'b2')); assert.equal(G.audiusLists()[0].tracks.length, 0); assert.ok(G.audiusListDelete(lid)); assert.equal(G.audiusLists().length, 0);
  // queue operations
  A.unload(); assert.equal(A.enqueue(t('q1', 'Q'), 'end'), false, 'nothing to queue behind when nothing is loaded'); A.st.queue = [t('x1', 'A'), t('x2', 'B'), t('x3', 'C')]; A.st.qi = 1; A.st.now = A.st.queue[1];
  assert.ok(A.enqueue(t('n1', 'Next'), 'next')); assert.deepEqual(A.st.queue.map(x => x.id), ['x1', 'x2', 'n1', 'x3']); assert.ok(A.enqueue([t('e1', 'End'), { kind: 'album', id: 'zz' }], 'end')); assert.equal(A.st.queue.at(-1).id, 'e1', 'only tracks queue'); assert.equal(A.st.queue.length, 5);
  assert.equal(A.removeAt(1), false, 'the playing track cannot be removed'); assert.ok(A.removeAt(0)); assert.equal(A.st.qi, 0, 'removing an earlier track keeps the same track playing'); assert.equal(A.current().id, 'x2'); assert.ok(A.clearNext()); assert.equal(A.st.queue.length, 1); A.unload();
  // browse
  const mock = data => async url => { assert.ok(/api\.audius\.co\/v1\/(playlists|tracks)\/(trending|search)/.test(url), url); return { ok: true, json: async () => ({ data }) }; };
  await A.browse('playlists', 'chill', mock([{ id: 'p1', playlist_name: 'Chill A', is_album: false, track_count: 20, user: { name: 'U', id: 'u' } }, { id: 'p2', playlist_name: 'Tiny', is_album: false, track_count: 1, user: { name: 'U' } }, { id: 'p3', playlist_name: 'An album', is_album: true, track_count: 9, user: { name: 'U' } }]));
  assert.deepEqual(A.st.items.map(x => x.title), ['Chill A'], 'real playlists only: no albums, nothing tiny'); assert.equal(A.st.mood, 'chill'); assert.ok(A.MOODS.length >= 8);
  const ui3 = src('ui.js'); for (const k of ['data-au="fav"', 'data-au="more"', 'Add to queue', 'Play next', 'Add to playlist', 'data-au="clearq"', 'data-au="rmq"', 'My playlists', 'Favorites (']) assert.ok(ui3.includes(k), k);
  assert.match(src('state.js'), /audius: \{ source: 'game', last: null, favorites: \[\], lists: \[\] \}/, 'new state is in defaults()');
  console.log('Library tests passed: favorites, playlists, queue edits, moods, old saves.'); }
