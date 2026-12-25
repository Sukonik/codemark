// v0.43.3 swimming extras: a Fish button beside the Magic button, pets that swim (dogs, cats, fish), and swimmers that stay put when the world is paused.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const w = rd('js/world.js'), ui = rd('js/ui.js'), css = rd('css/style.css'), mob = rd('css/mobile.css');
for (const f of ['index.html', 'm/index.html']) { const h = rd(f); const i = h.indexOf('id="btnRod"'), c = h.indexOf('id="btnCast"'); assert.ok(i > 0 && c > 0, f + ' has both buttons'); assert.ok(i < c && c - i < 2400, f + ': the Fish button sits just before (left of) the Magic button'); assert.ok(/<button id="btnRod"[^>]*hidden[^>]*aria-label="Fish"/.test(h) && /class="[^"]*castbtn/.test(h.slice(i, i + 120)), f + ': same white-ring style, hidden until needed'); }
assert.ok(/\.rodbtn\{right:calc\(34px \+ 68px/.test(css), 'desktop: 68px left of the Magic button'); assert.ok(/body\.lefty \.rodbtn/.test(css) && /\.rb\.rodbtn/.test(mob), 'left-handed and phone layouts');
assert.ok(/export function showRodButton/.test(ui) && /UI\.handlers\.onRod/.test(w) && /updateRodButton\(\)/.test(w), 'wired up'); assert.ok(/rodButton\(\) \{[^}]*this\.fish\(\)/.test(w), 'the button fishes');
assert.ok(/this\.swimming \|\| this\.sailing/.test(w.slice(w.indexOf('updateRodButton() {'), w.indexOf('updateRodButton() {') + 400)), 'shown while swimming');
// pets swim: dogs, cats and the fish companion
assert.ok(/swimPet\(sp, time, 'dog'/.test(w) && /swimPet\(sp, time, 'cat'/.test(w) && /endPetSwim\(sp\)/.test(w), 'dogs and cats swim and climb out'); assert.ok(/const sea=\(this\.sailing\|\|this\.swimming\)/.test(w), 'the fish companion swims with you'); assert.ok((w.match(/if \(style === 0\)/g) || []).length >= 2 && (w.match(/else if \(style === 1\)/g) || []).length >= 2, 'a different style each, chosen from the pet\'s name');
// swimmers do not distort when the world is paused: the follower swim pose starts from a saved base position every frame
assert.ok(/n\.baseY = n\.s\.y/.test(w) && /if \(n\.baseY !== undefined\) n\.s\.y = n\.baseY/.test(w), 'idempotent swim pose');
// the bug that hid Cleo's ring is fixed in code and data
assert.ok(/if \(r\.gear\) giveGear\(r\.gear\)/.test(rd('js/state.js')));
// the Wardrobe card labels wrap inside their card (they used to run over the neighbours)
assert.ok(/\.wd-tag\{white-space:normal;max-width:100%/.test(css) && /function wdWhere\(st\)/.test(ui) && /class="tag-planned wd-tag"/.test(ui), 'wrapping labels'); assert.ok(css.indexOf('.wd-tag{') > css.indexOf('.tag-planned{'), 'and they win over the pill style');
console.log('Swim extras tests passed: Fish button, swimming pets, steady swimmers.');
