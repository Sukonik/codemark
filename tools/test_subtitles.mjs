// v0.21.1 follower subtitles: one clean movie-subtitle style (black, bright yellow, short) for follower chatter and advice, on both pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ui = rd('js/ui.js'), world = rd('js/world.js'), css = rd('css/style.css'), mob = rd('css/mobile.css');
for (const p of ['index.html', 'm/index.html']) assert.ok(/id="subs"/.test(rd(p)), p + ' has the subtitle box (kept in sync)');
assert.ok(/export function subtitle\(/.test(ui), 'ui exports subtitle');
assert.ok(/\.sub\{[^}]*color:#ffe94d/.test(css) && /\.sub\{[^}]*background:#000/.test(css), 'black with bright yellow text');
assert.ok(/\.subs\{[^}]*bottom/.test(mob), 'phones keep subtitles clear of the thumbs');
assert.ok(/subtitle\(n\.name\.split/.test(world) && /subtitle\(G\.npcInfo\(id\)/.test(world), 'banter and advice use subtitles');
assert.ok(!/backgroundColor: '#0d1310e6'/.test(world), 'the old grey follower bubble is gone');
assert.ok(!/toast\(`\$\{G\.npcInfo\(id\)\.name\.split/.test(world), 'advice is not a green toast any more');
console.log('subtitles ok');
