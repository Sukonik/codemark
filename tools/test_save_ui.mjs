import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8');
const body = source.slice(source.indexOf('function bindSave() {'), source.indexOf('// ---------- places ----------'));
const elements = new Map();
const el = id => elements.get(id) || (elements.set(id, { textContent: '', hidden: false, disabled: false, isConnected: true, classList: { toggle() {} } }), elements.get(id));
let ok = false, left = false, clicked = false, blob;
const G = { autosave: () => ok, finishSave: async () => ok, saveHealth: () => ({ failed: !ok, text: ok ? '' : 'Browser storage is full.' }), savedAgo: () => 'Saved just now',
 toPacket: () => ({kind:'codemark-packet',state:{gold:42}}), packetName: () => 'codemark-test.json' };
const ctx = { G, $: el, navigator: {}, UI: { handlers: { onTitle() { left = true; } } }, closeSheet() {}, toast() {}, setTimeout() {}, File,
 URL: { createObjectURL(file) { blob = file; return 'blob:save'; }, revokeObjectURL() {} },
 document: { createElement: () => ({ click() { clicked = true; }, remove() {} }), body: { appendChild() {} } } };
vm.runInNewContext(body + '\nbindSave();', ctx);
await el('pNow').onclick(); assert.match(el('pMsg').textContent, /storage is full/);
ok = true; await el('pNow').onclick(); assert.match(el('pMsg').textContent, /Saved just now in this browser/); assert.equal(el('pHealth').hidden, true);
ok = false; el('pDownload').onclick(); await Promise.resolve();
assert.equal(clicked, true); assert.equal(JSON.parse(await blob.text()).state.gold,42);
assert.match(el('pMsg').textContent, /Download requested/); assert.doesNotMatch(el('pMsg').textContent, /Files can't go by text/);
await el('pTitle').onclick(); assert.equal(left, false, 'failed save must not leave live progress for title');
ok = true; await el('pTitle').onclick(); assert.equal(left, true);
console.log('Save UI: confirmed status, download packet and failed-save navigation protection passed.');
