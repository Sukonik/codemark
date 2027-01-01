// v0.47.0.2 Audius Music Player (optional AddOn, off by default). Search and browse use Audius' public API;
// playback uses the API's own stream endpoint in ONE audio element that CODEMARK controls (v0.47.2.2). Nothing is downloaded or bundled, and nothing here runs until the AddOn is on and you search.
// Only a generic app name goes out with a request: no save data, name or house.
export const API = 'https://api.audius.co/v1', APP = 'CODEMARK', FEATURED = { handle: 'nakogold', label: 'Nako Gold' };
export const st = { mood: 'trending', lib: { tab: 'fav', open: null }, playing: false, loading: false, pos: 0, dur: 0, queue: [], qi: -1, volume: 1, playErr: '', q: '', kind: 'tracks', status: 'idle', items: [], artist: null, view: '', err: '', now: null };
const qs = o => Object.entries({ ...o, app_name: APP }).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
export const art = o => o?.artwork?.['480x480'] || o?.artwork?.['150x150'] || o?.profile_picture?.['480x480'] || o?.profile_picture?.['150x150'] || '';
export const artSmall = o => o?.artwork?.['150x150'] || o?.profile_picture?.['150x150'] || art(o);
export const artMirrors = o => (o?.artwork?.mirrors || o?.profile_picture?.mirrors || []).slice(0, 2);
// one shape for every result, so the screen has one way to draw them
export function norm(kind, o) {
  if (kind === 'artists') return { kind: 'artist', id: o.id, title: o.name, sub: `@${o.handle}${o.track_count != null ? ` · ${o.track_count} tracks` : ''}`, art: art(o), thumb: artSmall(o), handle: o.handle };
  if (kind === 'tracks') return { kind: 'track', id: o.id, title: o.title, sub: `${o.user?.name || 'Unknown artist'}${o.genre ? ' · ' + o.genre : ''}`, art: art(o), thumb: artSmall(o), artist: o.user?.name || '', dur: o.duration || 0, album: o.album_backlink?.playlist_name || '' };
  return { kind: o.is_album ? 'album' : 'playlist', id: o.id, title: o.playlist_name, sub: `${o.user?.name || 'Unknown artist'} · ${o.is_album ? 'Album' : 'Playlist'}${o.track_count != null ? ` · ${o.track_count} tracks` : ''}`, art: art(o), thumb: artSmall(o), artist: o.user?.name || '' };
}
async function get(path, params, f = globalThis.fetch, tries = 2) {   // one quiet retry: the public API is sometimes slow on the first call
  try { return await get1(path, params, f); } catch (e) { if (tries > 1) return get(path, params, f, tries - 1); throw e; }
}
async function get1(path, params, f) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = ctl && setTimeout(() => ctl.abort(), 9000);
  try { const r = await f(`${API}${path}?${qs(params)}`, ctl ? { signal: ctl.signal } : {}); if (!r.ok) throw new Error('Audius answered ' + r.status); const j = await r.json(); return j.data || []; } finally { if (to) clearTimeout(to); }
}
const fail = e => { st.status = 'error'; st.err = /abort/i.test(String(e)) ? 'Audius took too long. Check your connection and try again.' : 'Could not reach Audius. Check your connection and try again.'; };
export async function search(q, kind = st.kind, f) {
  st.q = String(q || '').trim().slice(0, 80); st.kind = kind; st.artist = null; st.view = 'results'; if (st.q.length < 2) { st.status = 'idle'; st.items = []; return; }
  st.status = 'loading'; st.err = ''; const mine = st.q + '|' + kind; st._tok = mine;
  try { const path = kind === 'artists' ? '/users/search' : kind === 'tracks' ? '/tracks/search' : '/playlists/search';
    const d = await get(path, { query: st.q, limit: 20 }, f); if (st._tok !== mine) return;
    st.items = d.filter(o => !o.is_delete && !o.is_unlisted).filter(o => kind === 'albums' ? o.is_album : kind === 'playlists' ? !o.is_album : true).map(o => norm(kind, o)); st.status = st.items.length ? 'ok' : 'empty';
  } catch (e) { if (st._tok === mine) fail(e); }
}
// v0.47.2.3 browse without typing: moods give the Playlists, Tracks and Albums tabs a lot to open with
export const MOODS = [{ id: 'trending', label: 'Trending' }, { id: 'chill', label: 'Chill', q: 'chill' }, { id: 'focus', label: 'Focus', q: 'lofi focus' }, { id: 'synth', label: 'Synthwave', q: 'synthwave' }, { id: 'jazz', label: 'Jazz', q: 'jazz' }, { id: 'epic', label: 'Epic', q: 'epic cinematic' }, { id: 'acoustic', label: 'Acoustic', q: 'acoustic' }, { id: 'workout', label: 'Workout', q: 'workout' }];
export async function browse(kind = 'playlists', mood = 'trending', f) {
  const m = MOODS.find(x => x.id === mood) || MOODS[0]; st.kind = kind; st.q = ''; st.artist = null; st.view = 'results'; st.mood = m.id; st.status = 'loading'; st.err = ''; const key = 'b|' + kind + '|' + m.id; st._tok = key;
  try {
    const d = kind === 'tracks' ? await get(m.q ? '/tracks/search' : '/tracks/trending', m.q ? { query: m.q, limit: 25 } : { time: 'week', limit: 25 }, f)
      : kind === 'playlists' ? await get(m.q ? '/playlists/search' : '/playlists/trending', m.q ? { query: m.q, limit: 25 } : { time: 'week', limit: 25 }, f)
      : await get('/playlists/search', { query: (m.q || 'album'), limit: 25 }, f);
    if (st._tok !== key) return;
    st.items = d.filter(o => !o.is_delete && !o.is_unlisted).filter(o => kind === 'albums' ? o.is_album : kind === 'playlists' ? (!o.is_album && (o.track_count || 0) >= 3) : true).map(o => norm(kind, o)); st.status = st.items.length ? 'ok' : 'empty';
  } catch (e) { if (st._tok === key) fail(e); }
}
export async function openArtist(it, f) {   // an artist's tracks, then their albums and playlists
  st.view = 'artist'; st.artist = it; st.status = 'loading'; st.err = '';
  try { const [t, p] = await Promise.all([get(`/users/${it.id}/tracks`, { limit: 30 }, f), get(`/users/${it.id}/albums`, { limit: 20 }, f).catch(() => [])]);
    st.items = [...p.filter(o => !o.is_delete && (!o.user || o.user.id === it.id)).map(o => norm('albums', { ...o, is_album: true })), ...t.filter(o => !o.is_delete && !o.is_unlisted).map(o => norm('tracks', { ...o, user: o.user || { name: it.title } }))]; st.status = st.items.length ? 'ok' : 'empty';
  } catch (e) { fail(e); }
}
export async function openFeatured(f) {
  st.view = 'artist'; st.status = 'loading'; st.err = '';
  try { const [u] = await get(`/users/handle/${FEATURED.handle}`, {}, f).then(d => [d]); const it = norm('artists', Array.isArray(u) ? u[0] : u); return openArtist(it, f); } catch (e) { fail(e); }
}
export const back = () => { st.view = st.q ? 'results' : ''; st.artist = null; if (st.q) { st.status = 'idle'; return search(st.q, st.kind); } st.items = []; st.status = 'idle'; };
// ---- the player: one <audio> element, fed from the API's stream endpoint (browser only). The same state drives the HUD pad and the Music tab.
let audio = null; const subs = new Set(); const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
export const onState = f => { subs.add(f); return () => subs.delete(f); };
const fire = () => { for (const f of subs) { try { f(); } catch (e) { /* a display listener must never break playback */ } } };
export const streamUrl = id => /^[A-Za-z0-9]+$/.test(String(id || '')) ? `${API}/tracks/${id}/stream?app_name=${APP}` : '';
export const current = () => st.queue[st.qi] || null;
export const loaded = () => !!st.now;
function engine() {
  if (audio || typeof Audio === 'undefined') return audio; audio = new Audio(); audio.preload = 'auto'; audio.volume = st.volume;
  const on = (n, f) => audio.addEventListener(n, f);
  on('playing', () => { st.playing = true; st.loading = false; st.playErr = ''; fire(); }); on('pause', () => { if (!audio.ended) { st.playing = false; fire(); } });
  on('waiting', () => { st.loading = true; fire(); }); on('canplay', () => { st.loading = false; fire(); });
  on('timeupdate', () => { st.pos = audio.currentTime || 0; st.dur = isFinite(audio.duration) ? audio.duration : st.dur; fire(); });
  on('durationchange', () => { if (isFinite(audio.duration)) st.dur = audio.duration; fire(); });
  on('ended', () => { if (st.qi < st.queue.length - 1) next(); else { st.playing = false; st.pos = 0; fire(); } });
  on('error', () => { st.playing = false; st.loading = false; st.playErr = 'This track could not be played. Try the next one.'; fire(); });
  return audio;
}
function startAt(i) {
  const a = engine(); const it = st.queue[i]; if (!a || !it) return false; st.qi = i; st.now = it; st.pos = 0; st.dur = it.dur || 0; st.loading = true; st.playErr = ''; a.src = streamUrl(it.id); fire();
  try { const p = a.play(); if (p && p.catch) p.catch(e => { st.loading = false; st.playing = false; st.playErr = /NotAllowed/i.test(String(e)) ? 'Press play to start.' : 'This track could not be played. Try the next one.'; fire(); }); } catch (e) { st.playErr = 'This track could not be played.'; }
  mediaSession(it); return true;
}
function mediaSession(it) { try { if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: it.title, artist: it.artist || '', artwork: it.art ? [{ src: it.art, sizes: '480x480' }] : [] }); navigator.mediaSession.setActionHandler('previoustrack', prev); navigator.mediaSession.setActionHandler('nexttrack', next); navigator.mediaSession.setActionHandler('play', resume); navigator.mediaSession.setActionHandler('pause', pause); } } catch (e) { /* optional */ } }
// pick something: a track plays alone, an album or playlist queues all its tracks
export async function playSelection(it, f) {
  if (!it) return false; const tok = (st._play = (st._play || 0) + 1);
  const a0 = engine(); if (a0 && !st.now) { try { a0.src = SILENT; const p0 = a0.play(); p0 && p0.catch && p0.catch(() => {}); } catch (e) { /* unlock only */ } }   // keeps the tap's permission alive while an album's track list loads
  if (it.kind === 'track') { st.queue = [it]; return startAt(0); }
  st.loading = true; st.playErr = ''; st.now = { ...it, title: it.title, artist: it.artist || '' }; fire();
  try { const d = await get(`/playlists/${it.id}/tracks`, { limit: 100 }, f); if (st._play !== tok) return false;
    const list = d.filter(o => !o.is_delete && !o.is_unlisted).map(o => norm('tracks', o)); if (!list.length) { st.loading = false; st.now = null; st.playErr = 'That has no playable tracks.'; fire(); return false; }
    st.queue = list; st.collection = it.title; return startAt(0);
  } catch (e) { if (st._play === tok) { st.loading = false; st.now = null; st.playErr = 'Could not load that. Check your connection and try again.'; fire(); } return false; }
}
// queue: add to the end, play next, remove, clear what is still to come
export async function tracksOf(it, f) { if (it.kind === 'track') return [it]; const d = await get(`/playlists/${it.id}/tracks`, { limit: 100 }, f); return d.filter(o => !o.is_delete && !o.is_unlisted).map(o => norm('tracks', o)); }
export function enqueue(items, mode = 'end') { items = [].concat(items).filter(i => i && i.kind === 'track' && streamUrl(i.id)); if (!items.length || !st.now) return false; const at = mode === 'next' ? st.qi + 1 : st.queue.length; st.queue.splice(at, 0, ...items); fire(); return true; }
export function removeAt(i) { if (i === st.qi || i < 0 || i >= st.queue.length) return false; st.queue.splice(i, 1); if (i < st.qi) st.qi--; fire(); return true; }
export function clearNext() { if (st.qi < 0) return false; st.queue.length = st.qi + 1; fire(); return true; }
export function playTracks(list, title, at = 0) { list = list.filter(i => i && streamUrl(i.id)); if (!list.length) return false; const a0 = engine(); if (a0 && !st.now) { try { a0.src = SILENT; const p0 = a0.play(); p0 && p0.catch && p0.catch(() => {}); } catch (e) { /* unlock only */ } } st.queue = list.slice(); st.collection = title || ''; return startAt(Math.max(0, Math.min(at, list.length - 1))); }
export const jump = i => (i >= 0 && i < st.queue.length) ? startAt(i) : false;
export function next() { return st.qi < st.queue.length - 1 ? startAt(st.qi + 1) : false; }
export function prev() { if (audio && audio.currentTime > 3) { audio.currentTime = 0; return true; } return st.qi > 0 ? startAt(st.qi - 1) : (audio ? (audio.currentTime = 0, true) : false); }
export function pause() { audio && audio.pause(); }
export function resume() { if (!audio || !st.now) return; const p = audio.play(); p && p.catch && p.catch(() => { st.playErr = 'Press play to start.'; fire(); }); }
export const toggle = () => { if (st.playing) pause(); else resume(); };
export function seek(sec) { if (audio && isFinite(audio.duration)) { audio.currentTime = Math.max(0, Math.min(audio.duration, sec)); } }
export function setVolume(v) { st.volume = Math.max(0, Math.min(1, v)); if (audio) audio.volume = st.volume; }
export function unload() { if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); } st.queue = []; st.qi = -1; st.now = null; st.playing = false; st.loading = false; st.pos = st.dur = 0; st.playErr = ''; st._play = (st._play || 0) + 1; fire(); }
