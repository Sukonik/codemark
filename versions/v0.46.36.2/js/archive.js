// The Archive (v0.29.4): the player-owned side of the MarkBook. Local-first, no network.
//   JSON in data/ = official lore.  IndexedDB "CodeMarkArchive" = your records and image blobs.  LocalStorage = small preferences.
// Official data is never edited here: a character's portrait is an OVERRIDE you can remove, so a game update never replaces your art.
// Every call is wrapped: a storage problem returns { ok: false, msg } and never touches the game save.
import { zipWrite, zipRead, zipText } from './zip.js';

export const DB_NAME = 'CodeMarkArchive', DB_VERSION = 1, SCHEMA = 1;
export const STORES = ['playerProfiles', 'characterRecords', 'characterOverrides', 'imageAssets', 'imageVariants', 'relationships', 'discoveries', 'journalEntries', 'collections', 'archiveMetadata'];
export const VARIANTS = { thumb: [192, 256], preview: [384, 512], standard: [768, 1024], hd: [1536, 2048] };   // 3:4 boxes; images are only ever shrunk to fit
export const MAX_BYTES = 40 * 1024 * 1024, TYPES = ['image/png', 'image/jpeg', 'image/webp'];

// Fit inside a box without upscaling and keep the aspect ratio.
export function fitSize(w, h, maxW, maxH) { const k = Math.min(1, maxW / w, maxH / h); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; }
export function validateImage(file) {
  if (!file || !TYPES.includes(file.type)) return 'Use a PNG, JPEG or WebP picture.';
  if (file.size > MAX_BYTES) return `That file is over ${MAX_BYTES / 1048576} MB. Try a smaller copy.`;
  if (file.size < 64) return 'That file looks empty.';
  return '';
}
export async function sha256(buf) { const d = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }

// ---------- storage backends: IndexedDB for real, a Map for tests and for browsers that block IndexedDB ----------
export function memoryBackend() {
  const m = Object.fromEntries(STORES.map(s => [s, new Map()]));
  return { kind: 'memory',
    async get(s, k) { return m[s].get(k); }, async put(s, k, v) { m[s].set(k, v); }, async del(s, k) { m[s].delete(k); },
    async all(s) { return [...m[s].entries()].map(([key, value]) => ({ key, value })); }, async clear() { for (const s of STORES) m[s].clear(); } };
}
export function idbBackend(idb = globalThis.indexedDB) {
  const open = () => new Promise((res, rej) => {
    const rq = idb.open(DB_NAME, DB_VERSION);
    rq.onupgradeneeded = () => { const db = rq.result; for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); };   // later versions append migration steps here; never drop a store
    rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); rq.onblocked = () => rej(new Error('blocked'));
  });
  let dbp; const db = () => dbp ||= open();
  const tx = async (s, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(s, mode), st = t.objectStore(s); let out; const r = fn(st); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('aborted')); }); };
  return { kind: 'indexeddb',
    get: (s, k) => tx(s, 'readonly', st => st.get(k)), put: (s, k, v) => tx(s, 'readwrite', st => st.put(v, k)), del: (s, k) => tx(s, 'readwrite', st => st.delete(k)),
    async all(s) { const d = await db(); return new Promise((res, rej) => { const out = [], t = d.transaction(s, 'readonly'), c = t.objectStore(s).openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push({ key: cur.key, value: cur.value }); cur.continue(); } else res(out); }; c.onerror = () => rej(c.error); }); },
    async clear() { for (const s of STORES) await tx(s, 'readwrite', st => st.clear()); } };
}

// ---------- the browser image processor: decode once, make every variant as WebP ----------
export async function browserProcessor(file) {
  const bmp = await createImageBitmap(file), [w, h] = [bmp.width, bmp.height];
  if (!w || !h) throw new Error('That picture could not be read.');
  const variants = {};
  for (const [name, [mw, mh]] of Object.entries(VARIANTS)) {
    const [tw, th] = fitSize(w, h, mw, mh);
    const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(tw, th) : Object.assign(document.createElement('canvas'), { width: tw, height: th });
    const cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(bmp, 0, 0, tw, th);
    const blob = cv.convertToBlob ? await cv.convertToBlob({ type: 'image/webp', quality: name === 'thumb' ? 0.8 : 0.9 }) : await new Promise(r => cv.toBlob(r, 'image/webp', name === 'thumb' ? 0.8 : 0.9));
    variants[name] = { blob, w: tw, h: th };
  }
  bmp.close?.();
  return { w, h, variants };
}

export function createArchive({ backend = null, processor = browserProcessor } = {}) {
  let be = backend, urls = new Map(), ready;
  const init = () => ready ||= (async () => {
    if (!be) { try { be = globalThis.indexedDB ? idbBackend() : memoryBackend(); await be.get('archiveMetadata', 'meta'); } catch { be = memoryBackend(); } }
    const meta = await be.get('archiveMetadata', 'meta');
    if (!meta) await be.put('archiveMetadata', 'meta', { schema: SCHEMA, created: new Date().toISOString() });
    return be;
  })();
  const safe = async fn => { try { await init(); return await fn(); } catch (e) { return { ok: false, msg: `The archive could not save that (${e?.message || 'storage problem'}). Your game save is safe.` }; } };
  const A = {
    get backendKind() { return be?.kind || 'none'; }, init,
    // ----- images -----
    addImage: (file, { owner = null, name = '', keepOriginal = true } = {}) => safe(async () => {
      const bad = validateImage(file); if (bad) return { ok: false, msg: bad };
      const buf = await file.arrayBuffer(), id = (await sha256(buf)).slice(0, 32);
      const dup = await be.get('imageAssets', id);
      if (!dup) {
        const pr = await processor(file);
        const rec = { id, name: name || file.name || 'picture', mime: file.type, w: pr.w, h: pr.h, bytes: file.size, created: new Date().toISOString(), hasOriginal: !!keepOriginal, variants: Object.keys(pr.variants) };
        for (const [v, o] of Object.entries(pr.variants)) await be.put('imageVariants', `${id}:${v}`, { blob: o.blob, w: o.w, h: o.h });
        if (keepOriginal) await be.put('imageVariants', `${id}:original`, { blob: new Blob([buf], { type: file.type }), w: pr.w, h: pr.h });
        await be.put('imageAssets', id, rec);
      }
      if (owner) await A.setPortrait(owner, id);
      return { ok: true, id, duplicate: !!dup };
    }),
    variant: (id, v) => safe(async () => (await be.get('imageVariants', `${id}:${v}`)) || (v === 'original' ? await be.get('imageVariants', `${id}:hd`) : null)),
    url: async (id, v = 'thumb') => { const k = `${id}:${v}`; if (urls.has(k)) return urls.get(k); const r = await A.variant(id, v); if (!r || r.ok === false || !r.blob) return ''; const u = URL.createObjectURL(r.blob); urls.set(k, u); return u; },
    releaseUrls(prefixOnly = null) { for (const [k, u] of urls) if (!prefixOnly || !k.endsWith(':' + prefixOnly)) { URL.revokeObjectURL(u); urls.delete(k); } },
    listImages: () => safe(async () => (await be.all('imageAssets')).map(x => x.value).sort((a, b) => b.created.localeCompare(a.created))),
    deleteImage: id => safe(async () => {
      for (const { key, value } of await be.all('characterOverrides')) if (value.portrait === id) await be.put('characterOverrides', key, { ...value, portrait: null, updated: new Date().toISOString() });
      const rec = await be.get('imageAssets', id); for (const v of [...(rec?.variants || []), 'original']) await be.del('imageVariants', `${id}:${v}`);
      await be.del('imageAssets', id); A.releaseUrls(); return { ok: true };
    }),
    // ----- character overrides: a custom portrait and private notes, kept apart from official data -----
    override: owner => safe(async () => (await be.get('characterOverrides', owner)) || { id: owner, portrait: null, notes: '' }),
    allOverrides: () => safe(async () => Object.fromEntries((await be.all('characterOverrides')).map(x => [x.key, x.value]))),
    setPortrait: (owner, id) => safe(async () => { const o = (await be.get('characterOverrides', owner)) || { id: owner, notes: '' }; await be.put('characterOverrides', owner, { ...o, portrait: id, updated: new Date().toISOString() }); return { ok: true }; }),
    restoreOfficial: owner => A.setPortrait(owner, null),
    setNotes: (owner, text) => safe(async () => { const o = (await be.get('characterOverrides', owner)) || { id: owner, portrait: null }; await be.put('characterOverrides', owner, { ...o, notes: String(text).slice(0, 4000), updated: new Date().toISOString() }); return { ok: true }; }),
    // ----- general records for later collections (journal, atlas, bestiary ...): same stores, same rules -----
    putRecord: (store, key, value) => safe(async () => { if (!STORES.includes(store)) return { ok: false, msg: 'Unknown archive section.' }; await be.put(store, key, value); return { ok: true }; }),
    getRecord: (store, key) => safe(async () => be.get(store, key)),
    allRecords: store => safe(async () => (await be.all(store)).map(x => x.value)),
    // ----- how much room is the archive using -----
    usage: () => safe(async () => {
      const imgs = (await be.all('imageAssets')).map(x => x.value); let bytes = 0;
      for (const { value } of await be.all('imageVariants')) bytes += value.blob?.size || 0;
      let quota = null, usage = null; try { const e = await navigator.storage?.estimate?.(); quota = e?.quota ?? null; usage = e?.usage ?? null; } catch { /* not available */ }
      return { ok: true, images: imgs.length, bytes, quota, usage };
    }),
    // ----- .markbook backup: a standard ZIP -----
    exportMarkbook: ({ profile = {}, characters = {}, relationships = {}, discoveries = {}, journal = [], includeOriginals = true, savePacket = null } = {}) => safe(async () => {
      const ov = Object.fromEntries((await be.all('characterOverrides')).map(x => [x.key, x.value])), imgs = (await be.all('imageAssets')).map(x => x.value), files = [], used = {};
      for (const img of imgs) {
        const put = async (v, dir) => { const r = await be.get('imageVariants', `${img.id}:${v}`); if (r?.blob) files.push({ name: `artwork/${dir}/${img.id}.${v === 'original' ? (img.mime === 'image/png' ? 'png' : img.mime === 'image/jpeg' ? 'jpg' : 'webp') : 'webp'}`, data: new Uint8Array(await r.blob.arrayBuffer()) }); };
        await put('thumb', 'thumbnails'); await put('preview', 'previews'); await put('hd', 'portraits'); if (includeOriginals && img.hasOriginal) await put('original', 'originals');
      }
      const chars = {}; for (const id of new Set([...Object.keys(characters), ...Object.keys(ov)])) chars[id] = { ...(characters[id] || {}), portrait: ov[id]?.portrait || null, notes: ov[id]?.notes || '' };
      const manifest = { kind: 'codemark-markbook', schema: SCHEMA, game: 'CODEMARK', created: new Date().toISOString(), images: imgs.length, characters: Object.keys(chars).length, includesOriginals: !!includeOriginals, includesSave: !!savePacket, note: 'A standard ZIP. The world belongs to CodeMark; this book belongs to you.' };
      const j = o => JSON.stringify(o, null, 1);
      const all = [{ name: 'manifest.json', data: j(manifest) }, { name: 'profile.json', data: j({ ...profile, portrait: ov.player?.portrait || null, notes: ov.player?.notes || '' }) }, { name: 'characters.json', data: j(chars) }, { name: 'relationships.json', data: j(relationships) }, { name: 'discoveries.json', data: j(discoveries) }, { name: 'journal.json', data: j(journal) }, { name: 'collections.json', data: j({ gallery: imgs.map(i => ({ id: i.id, name: i.name, w: i.w, h: i.h, bytes: i.bytes, created: i.created, hasOriginal: i.hasOriginal })) }) }, ...files];
      if (savePacket) all.push({ name: 'save.json', data: typeof savePacket === 'string' ? savePacket : j(savePacket) });
      return { ok: true, bytes: zipWrite(all), manifest };
    }),
    // Reads and validates a .markbook; returns what it holds. Nothing is written until applyImport.
    readMarkbook: async bytes => {
      let files; try { files = zipRead(bytes); } catch (e) { return { ok: false, msg: e.message }; }
      const by = Object.fromEntries(files.map(f => [f.name, f])); let manifest;
      try { manifest = JSON.parse(zipText(by['manifest.json'])); } catch { return { ok: false, msg: 'That file has no readable manifest.' }; }
      if (manifest.kind !== 'codemark-markbook') return { ok: false, msg: 'That is not a CodeMark .markbook file.' };
      if (manifest.schema > SCHEMA) return { ok: false, msg: 'This MarkBook is from a newer version of the game. Update first.' };
      const json = n => { try { return by[n] ? JSON.parse(zipText(by[n])) : null; } catch { return null; } };
      return { ok: true, manifest, by, characters: json('characters.json') || {}, profile: json('profile.json') || {}, collections: json('collections.json') || { gallery: [] }, hasSave: !!by['save.json'], savePacket: by['save.json'] ? zipText(by['save.json']) : null };
    },
    applyImport: (rd, { replace = false } = {}) => safe(async () => {
      let n = 0;
      for (const g of rd.collections.gallery || []) {
        if (!replace && await be.get('imageAssets', g.id)) continue;
        const rec = { id: g.id, name: g.name, mime: 'image/webp', w: g.w, h: g.h, bytes: g.bytes, created: g.created || new Date().toISOString(), hasOriginal: false, variants: [] };
        for (const [v, dir] of [['thumb', 'thumbnails'], ['preview', 'previews'], ['hd', 'portraits']]) { const f = rd.by[`artwork/${dir}/${g.id}.webp`]; if (f) { await be.put('imageVariants', `${g.id}:${v}`, { blob: new Blob([f.data], { type: 'image/webp' }), w: g.w, h: g.h }); rec.variants.push(v); } }
        for (const ext of ['png', 'jpg', 'webp']) { const f = rd.by[`artwork/originals/${g.id}.${ext}`]; if (f) { rec.hasOriginal = true; rec.mime = ext === 'png' ? 'image/png' : ext === 'jpg' ? 'image/jpeg' : 'image/webp'; await be.put('imageVariants', `${g.id}:original`, { blob: new Blob([f.data], { type: rec.mime }), w: g.w, h: g.h }); } }
        if (rec.variants.length) { await be.put('imageAssets', g.id, rec); n++; }
      }
      const chars = { ...rd.characters, player: { portrait: rd.profile.portrait || null, notes: rd.profile.notes || '' } };
      for (const [id, c] of Object.entries(chars)) { if (!c.portrait && !c.notes) continue; const cur = await be.get('characterOverrides', id); if (cur && !replace && (cur.portrait || cur.notes)) continue; await be.put('characterOverrides', id, { id, portrait: c.portrait && (await be.get('imageAssets', c.portrait)) ? c.portrait : null, notes: c.notes || '', updated: new Date().toISOString() }); }
      return { ok: true, images: n };
    }),
    wipe: () => safe(async () => { await be.clear(); A.releaseUrls(); return { ok: true }; }),
  };
  return A;
}
export const Archive = createArchive();
