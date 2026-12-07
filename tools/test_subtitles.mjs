// v0.21.1 follower subtitles: one clean movie-subtitle style (black, bright yellow, short) for follower chatter and advice, on both pages.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ui = rd('js/ui.js'), world = rd('js/world.js'), css = rd('css/style.css'), mob = rd('css/mobile.css');
for (const p of ['index.html', 'm/index.html']) assert.ok(/id="subs"/.test(rd(p)), p + ' has the subtitle box (kept in sync)');
assert.ok(/export function subtitle\(/.test(ui), 'ui exports subtitle');
assert.ok(/\.sub\{[^}]*color:var\(--sub-fc,#ffe94d\)/.test(css) && /\.sub\{[^}]*background:#000/.test(css), 'black with bright yellow text');
assert.ok(/\.subs\{[^}]*bottom/.test(mob), 'phones keep subtitles clear of the thumbs');
assert.ok(/subtitle\(n\.name\.split/.test(world) && /subtitle\(G\.npcInfo\(id\)/.test(world), 'banter and advice use subtitles');
assert.ok(!/backgroundColor: '#0d1310e6'/.test(world), 'the old grey follower bubble is gone');
assert.ok(!/toast\(`\$\{G\.npcInfo\(id\)\.name\.split/.test(world), 'advice is not a green toast any more');
console.log('subtitles ok');
// ---- v0.21.2: colour and font choices, Lumen's own colour ----
import * as G from '../js/state.js';
const rdj = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const names = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(names.map(f => [f === 'businesses' ? 'biz' : f, rdj(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
G.setState(G.newState('T', 'H', { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] }));
const SB = G.SUBS();
for (const id of ['yellow', 'pink', 'green', 'cyan', 'white', 'red', 'orange']) assert.ok(SB.colors.find(c => c.id === id && /^#[0-9a-f]{6}$/i.test(c.hex)), id + ' is a colour option');
assert.equal(SB.fonts.length, 10, 'ten fonts altogether'); assert.equal(SB.fonts.filter(f => f.google).length, 10, 'all Google Fonts'); assert.equal(SB.fonts[0].family, 'Inter', 'Inter is first'); assert.equal(SB.fonts[0].id, 'default', 'and the default');
for (const f of ['Roboto', 'DM Sans', 'Poppins', 'Work Sans', 'Sora', 'Bebas Neue', 'Space Mono', 'Geist', 'Manrope']) assert.ok(SB.fonts.find(x => x.family === f), f);
assert.equal(new Set(SB.fonts.map(f => f.family)).size, SB.fonts.length, 'all unique'); assert.ok(SB.fonts.find(f => f.id === 'default'));
assert.equal(G.S.subs.follower, 'yellow'); assert.equal(G.S.subs.companion, 'lightyellow'); assert.equal(G.S.subs.followerFont, 'default'); assert.equal(G.S.subs.companionFont, 'default');
assert.notEqual(G.subColor('follower'), G.subColor('companion'), 'Lumen gets his own light yellow');
assert.equal(G.subKind('lumen'), 'companion'); assert.equal(G.subKind('salt_knight'), 'companion'); assert.equal(G.subKind('ines'), 'follower');
assert.ok(G.setSub('follower', 'cyan') && G.subColor('follower') === SB.colors.find(c => c.id === 'cyan').hex);
assert.ok(G.setSub('companion', 'pink') && G.setSub('companionFont', 'bebas') && G.subFont('companion').family === 'Bebas Neue' && G.subFont('follower').family === 'Inter' && G.setSub('followerFont', 'spacemono') && G.subFont('follower').family === 'Space Mono');
assert.equal(G.setSub('follower', 'nope'), false); assert.equal(G.setSub('companionFont', 'comic sans'), false); assert.equal(G.setSub('font', 'caveat'), false); assert.equal(G.setSub('weird', 'cyan'), false);
assert.ok(!/[—–]/.test(JSON.stringify(SB)), 'house style');
assert.ok(/subtitle\('Lumen'/.test(ui) && /kind: 'companion'/.test(ui), 'Lumen speaks as a subtitle');
assert.ok(/data-subk/.test(ui) && /subtitleSettings/.test(ui), 'Settings has the subtitle section'); assert.ok(/Follower Chat Options/.test(ui) && /Companion Chat Options/.test(ui), 'two small sections: Follower Chat and Companion Chat options');
// ---- v0.21.3: Inter default, menu font, old picks fall back ----
assert.equal(G.S.subs.uiFont, 'default'); assert.equal(G.uiFont().family, 'Inter');
assert.ok(G.setSub('uiFont', 'manrope') && G.uiFont().family === 'Manrope'); assert.equal(G.setSub('uiFont', 'caveat'), false);
const old = JSON.parse(JSON.stringify(G.S)); old.rev = 11; old.subs = { follower: 'pink', companion: 'cyan', followerFont: 'caveat', companionFont: 'pixel' }; delete old.subs.uiFont;
const m = G.migrate(old); assert.equal(m.subs.followerFont, 'default'); assert.equal(m.subs.companionFont, 'default'); assert.equal(m.subs.uiFont, 'default'); assert.equal(m.subs.follower, 'pink', 'colours are kept');
assert.ok(/--ui-ff/.test(css) && /Inter/.test(rd('index.html')) && /Inter/.test(rd('m/index.html')), 'Inter loads on both pages and styles the body');
assert.ok(/Menu Text Options/.test(ui) && /applyUiFont/.test(ui), 'Settings has the Menu Text section');
// ---- v0.21.5: size, time, position, reset, and the Terminal fits the screen ----
assert.deepEqual(SB.sizes.map(x => x.id), ['small', 'normal', 'large']); assert.deepEqual(SB.times.map(x => x.id), ['short', 'normal', 'long']); assert.deepEqual(SB.places.map(x => x.id), ['bottom', 'top']);
assert.equal(G.S.subs.size, 'normal'); assert.equal(G.S.subs.time, 'normal'); assert.equal(G.S.subs.place, 'bottom'); assert.equal(G.subSize(), 1); assert.equal(G.subTime(), 1); assert.equal(G.subPlace(), 'bottom');
assert.ok(G.setSub('size', 'large') && G.subSize() > 1 && G.setSub('time', 'short') && G.subTime() < 1 && G.setSub('place', 'top') && G.subPlace() === 'top');
assert.equal(G.setSub('size', 'huge'), false); assert.equal(G.setSub('place', 'middle'), false);
G.resetSubs(); assert.deepEqual(G.S.subs, SB.defaults, 'reset puts every text style back'); assert.equal(G.uiFont().family, 'Inter');
{ const o = JSON.parse(JSON.stringify(G.S)); o.rev = 12; o.subs = { follower: 'cyan', companion: 'pink', followerFont: 'bebas', companionFont: 'sora', uiFont: 'manrope' }; const m = G.migrate(o); assert.equal(m.subs.size, 'normal'); assert.equal(m.subs.time, 'normal'); assert.equal(m.subs.place, 'bottom'); assert.equal(m.subs.follower, 'cyan', 'old picks kept'); assert.equal(m.subs.uiFont, 'manrope'); }
assert.ok(/Subtitle Display Options/.test(ui) && /data-subreset/.test(ui) && /Reset text style/.test(ui), 'Settings has the display options and a reset');
assert.ok(/--sub-sz/.test(css) && /\.subs\.top/.test(css) && /\.subs\.top/.test(mob), 'size and top placement on both pages');
assert.ok(/var\(--ui-ff/.test(css) && /\.action\{[^}]*var\(--ui-ff/.test(mob), 'the menu font reaches the action button on both pages');
// the Terminal: fills the visible screen, input pinned, spells in a sideways row
assert.ok(/--vvh/.test(ui) && /visualViewport/.test(ui), 'tracks the visible height (phone keyboard)'); assert.ok(/\.sheet-card\.term-on\{[^}]*--vvh/.test(css) && /\.term-full/.test(css), 'terminal card sized to the visible screen, with a full screen mode');
assert.ok(/\.term-screen\{flex:1;min-height:56px;overflow:auto/.test(css) && /\.termline\{[^}]*flex:none/.test(css), 'the output scrolls and the input line stays pinned');
assert.ok(/class="crow spellrow"/.test(ui) && /\.crow\{[^}]*overflow-x:auto/.test(css), 'spells sit in a row you swipe sideways'); assert.ok(/id="termFull"/.test(ui), 'full screen toggle');
console.log('subtitle styles ok');
