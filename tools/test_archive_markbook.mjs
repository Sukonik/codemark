// v0.29.4 Enhanced MarkBook: image sizing, the archive service (in-memory backend), duplicates, overrides, restore, .markbook export/import, ZIP integrity.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createArchive, memoryBackend, fitSize, validateImage, STORES, VARIANTS, SCHEMA } from '../js/archive.js';
import { zipWrite, zipRead, crc32 } from '../js/zip.js';

// sizing: never upscale, keep the aspect ratio
assert.deepEqual(fitSize(3000, 4000, 1536, 2048), [1536, 2048]);
assert.deepEqual(fitSize(500, 600, 1536, 2048), [500, 600], 'small art is not upscaled');
assert.deepEqual(fitSize(4000, 3000, 192, 256), [192, 144]);
assert.deepEqual(VARIANTS.hd, [1536, 2048]); assert.deepEqual(VARIANTS.thumb, [192, 256]);
assert.ok(STORES.includes('imageAssets') && STORES.length === 10);
// validation
assert.ok(validateImage({ type: 'image/gif', size: 5000 })); assert.ok(validateImage({ type: 'image/png', size: 50 * 1048576 })); assert.ok(validateImage({ type: 'image/png', size: 10 }));
assert.equal(validateImage({ type: 'image/webp', size: 5000 }), '');
// zip
assert.equal(crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
const z = zipWrite([{ name: 'a/b.txt', data: 'hello' }, { name: 'c.bin', data: new Uint8Array([9, 8, 7]) }]);
assert.deepEqual(zipRead(z).map(f => f.name), ['a/b.txt', 'c.bin']);
const bad = z.slice(); bad[40] ^= 0xFF; assert.throws(() => zipRead(bad), /damaged|valid/);
assert.throws(() => zipRead(new Uint8Array(40)), /valid/);
const tmp = os.tmpdir() + '/cm-test.markbook'; fs.writeFileSync(tmp, z);
try { execFileSync('unzip', ['-t', tmp], { stdio: 'pipe' }); } catch (e) { if (e.code !== 'ENOENT') throw e; }   // a real unzip agrees (skipped where unzip is missing)

// a fake processor: the browser one needs canvas. Same shape as the real thing.
const fake = async file => { const [w, h] = [Number(file.name.match(/(\d+)x(\d+)/)?.[1] || 800), Number(file.name.match(/(\d+)x(\d+)/)?.[2] || 1000)]; const variants = {}; for (const [n, [mw, mh]] of Object.entries(VARIANTS)) { const [tw, th] = fitSize(w, h, mw, mh); variants[n] = { blob: new Blob([n + tw]), w: tw, h: th }; } return { w, h, variants }; };
const mk = (name, seed = 1) => { const a = new Uint8Array(200); a.fill(seed); return new File([a], name, { type: 'image/png' }); };
const A = createArchive({ backend: memoryBackend(), processor: fake });
let r = await A.addImage(mk('hero-3000x4000.png', 1), { owner: 'player' }); assert.ok(r.ok && !r.duplicate && r.id.length === 32);
const rec = (await A.listImages())[0]; assert.equal(rec.w, 3000); assert.deepEqual(rec.variants.sort(), ['hd', 'preview', 'standard', 'thumb']);
assert.equal((await A.variant(r.id, 'hd')).w, 1536); assert.equal((await A.variant(r.id, 'thumb')).h, 256);
assert.ok((await A.variant(r.id, 'original')).blob, 'original is kept');
assert.equal((await A.override('player')).portrait, r.id);
const dup = await A.addImage(mk('same-3000x4000.png', 1), { owner: 'imogen' }); assert.ok(dup.ok && dup.duplicate && dup.id === r.id, 'same picture is stored once');
assert.equal((await A.listImages()).length, 1);
const small = await A.addImage(mk('tiny-400x500.png', 2), { owner: 'benedict', keepOriginal: false }); assert.equal((await A.variant(small.id, 'hd')).w, 400, 'small art is not upscaled');
assert.equal((await A.listImages()).find(i => i.id === small.id).hasOriginal, false);
assert.ok(!(await A.addImage(new File([new Uint8Array(100)], 'x.gif', { type: 'image/gif' }))).ok, 'bad type refused');
// notes and restore the official portrait
await A.setNotes('imogen', 'Keeps the good tea.'); assert.equal((await A.override('imogen')).notes, 'Keeps the good tea.');
await A.restoreOfficial('imogen'); const o = await A.override('imogen'); assert.equal(o.portrait, null); assert.equal(o.notes, 'Keeps the good tea.', 'restoring the portrait keeps notes');
// many images stay cheap to list
for (let i = 0; i < 60; i++) await A.addImage(mk(`bulk${i}-800x1000.png`, 10 + i));
assert.equal((await A.listImages()).length, 62);
const u = await A.usage(); assert.ok(u.ok && u.images === 62 && u.bytes > 0);
// backup and restore into a brand-new archive
const exp = await A.exportMarkbook({ profile: { hero: 'Ari', house: 'Saphir' }, characters: { imogen: { affection: 12 } }, relationships: {}, discoveries: { discovered: ['ti_bodu'] }, savePacket: '{"kind":"codemark-packet"}' });
assert.ok(exp.ok && exp.manifest.images === 62 && exp.manifest.includesSave);
const names = zipRead(exp.bytes).map(f => f.name);
for (const n of ['manifest.json', 'profile.json', 'characters.json', 'relationships.json', 'discoveries.json', 'journal.json', 'collections.json', 'save.json']) assert.ok(names.includes(n), n);
assert.ok(names.some(n => n.startsWith('artwork/thumbnails/')) && names.some(n => n.startsWith('artwork/portraits/')) && names.some(n => n.startsWith('artwork/originals/')));
const B = createArchive({ backend: memoryBackend(), processor: fake });
const rd = await B.readMarkbook(exp.bytes); assert.ok(rd.ok && rd.hasSave && rd.manifest.schema === SCHEMA);
const ap = await B.applyImport(rd); assert.ok(ap.ok && ap.images === 62);
assert.equal((await B.listImages()).length, 62); assert.equal((await B.override('player')).portrait, r.id, 'player portrait restored');
assert.equal((await B.override('imogen')).notes, 'Keeps the good tea.');
assert.ok((await B.variant(r.id, 'original')).blob, 'originals travel too');
// a damaged or foreign file is refused without writing anything
assert.ok(!(await B.readMarkbook(new Uint8Array(100))).ok);
const foreign = zipWrite([{ name: 'manifest.json', data: '{"kind":"other"}' }]); assert.ok(!(await B.readMarkbook(foreign)).ok);
// a failing backend never throws: it reports
const broken = createArchive({ backend: { kind: 'x', get: async () => { throw new Error('quota'); }, put: async () => { throw new Error('quota'); }, all: async () => [], del: async () => {} }, processor: fake });
const f = await broken.addImage(mk('q-800x1000.png', 77)); assert.ok(f.ok === false && /game save is safe/.test(f.msg));
// export without originals is smaller
const lite = await A.exportMarkbook({ includeOriginals: false }); assert.ok(lite.bytes.length < exp.bytes.length && !zipRead(lite.bytes).some(f => f.name.startsWith('artwork/originals/')));
console.log('archive and markbook ok');
