// v0.12.3 PaperCraft People: every person is drawn by Sprite Studio v6 (recipes in data/sprites.json).
// Only the idle frames are rendered, once, at a small size, so 60+ people stay cheap. A missing recipe or a failure
// falls back to the old sprite (makePerson), so nobody ever disappears.
import { hasArt, artFrame } from './desertart.js';
import { frame, layout, normalizeRecipe } from '../sprite-studio/versions/v9/engine.js';

function shrink(src, px) {                                  // halve in steps, so the paper-cut edges stay smooth
  let cur = src;
  while (cur.width / 2 >= px) {
    const h = document.createElement('canvas'); h.width = h.height = Math.round(cur.width / 2);
    const c = h.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cur, 0, 0, h.width, h.height); cur = h;
  }
  const t = document.createElement('canvas'); t.width = t.height = px;
  const tc = t.getContext('2d'); tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high'; tc.drawImage(cur, 0, 0, px, px);
  // v0.12.7 paper finish: a little seeded grain on the sheets, then one soft cast shadow (light from the upper left), the same for every frame so nothing shimmers
  tc.globalCompositeOperation = 'source-atop'; let sd = 12345; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < px * px / 40; i++) { tc.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; tc.fillRect(rnd() * px, rnd() * px, 1, 1); }
  const o = document.createElement('canvas'); o.width = o.height = px;
  const c = o.getContext('2d'); c.shadowColor = 'rgba(20,12,4,.34)'; c.shadowBlur = px / 40; c.shadowOffsetX = px / 90; c.shadowOffsetY = px / 60; c.drawImage(t, 0, 0);
  return o;
}

export function registerPerson(scene, id, recipe, px = 96) {
  const key = 'v6_' + id;
  if (scene.textures.exists(key)) return key;
  try {
    const r = normalizeRecipe(recipe), n = layout(r).counts.idle, sheet = document.createElement('canvas');
    sheet.width = n * px; sheet.height = px;
    const sc = sheet.getContext('2d');
    for (let i = 0; i < n; i++) sc.drawImage(shrink(frame(r, 'idle', i), px), i * px, 0);
    const t = scene.textures.addCanvas(key, sheet);
    for (let i = 0; i < n; i++) t.add('idle_' + i, 0, i * px, 0, px, px);
    scene.anims.create({ key: key + ':idle', frames: Array.from({ length: n }, (_, i) => ({ key, frame: 'idle_' + i })), frameRate: 3, repeat: -1 });
    return key;
  } catch (e) { console.warn('v6 person failed', id, e); return null; }
}

// v0.46.36.10: the same picture drawn one frame per step (a generator), so the world can spread the work over several frames. Returns the texture key, or null.
export function* registerPersonSteps(scene, id, recipe, px = 96) {
  const key = 'v6_' + id;
  if (scene.textures.exists(key)) return key;
  try {
    const r = normalizeRecipe(recipe), n = layout(r).counts.idle, sheet = document.createElement('canvas');
    sheet.width = n * px; sheet.height = px;
    const sc = sheet.getContext('2d');
    for (let i = 0; i < n; i++) { sc.drawImage(shrink(frame(r, 'idle', i), px), i * px, 0); yield; }
    if (scene.textures.exists(key)) return key;
    const t = scene.textures.addCanvas(key, sheet);
    for (let i = 0; i < n; i++) t.add('idle_' + i, 0, i * px, 0, px, px);
    scene.anims.create({ key: key + ':idle', frames: Array.from({ length: n }, (_, i) => ({ key, frame: 'idle_' + i })), frameRate: 3, repeat: -1 });
    return key;
  } catch (e) { console.warn('v6 person failed', id, e); return null; }
}

export function registerPeople(scene, data, only) {       // v0.26: pass `only` (a list of ids) to draw just those; the world draws the rest when you walk near them
  const out = {}, all = { ...(data?.people || {}), ...(data?.outfits || {}) };
  for (const [id, recipe] of Object.entries(all)) { if (only && !only.includes(id)) continue; const k = registerPerson(scene, id, recipe, data.px || 96); if (k) out[id] = k; }
  return out;
}

// v0.12.4: an animated actor (idle and walk) for the hero and for Lumen's human form. Rebuilt whenever the look changes.
export function registerActor(scene, key, recipe, px = 96, actions = ['idle', 'walk']) { const g = registerActorSteps(scene, key, recipe, px, actions); let r; while (!(r = g.next()).done); return r.value; }
// v0.46.36.10: the same, one frame per step
export function* registerActorSteps(scene, key, recipe, px = 96, actions = ['idle', 'walk']) {
  try {
    const r = normalizeRecipe(recipe), counts = layout(r).counts;
    if (scene.textures.exists(key)) { for (const a of [...actions, 'attack']) if (scene.anims.exists(key + ':' + a)) scene.anims.remove(key + ':' + a); scene.textures.remove(key); }
    const cols = Math.max(...actions.map(a => counts[a])), sheet = document.createElement('canvas'); sheet.width = cols * px; sheet.height = actions.length * px;
    const sc = sheet.getContext('2d');
    for (const [row, a] of actions.entries()) for (let i = 0; i < counts[a]; i++) { sc.drawImage(shrink(frame(r, a, i), px), i * px, row * px); yield; }
    const t = scene.textures.addCanvas(key, sheet);
    actions.forEach((a, row) => {
      for (let i = 0; i < counts[a]; i++) t.add(a + '_' + i, 0, i * px, row * px, px, px);
      scene.anims.create({ key: key + ':' + a, frames: Array.from({ length: counts[a] }, (_, i) => ({ key, frame: a + '_' + i })), frameRate: a === 'walk' ? 10 : 3, repeat: -1 });
    });
    if (actions.includes('action')) scene.anims.create({ key: key + ':attack', frames: Array.from({ length: counts.action }, (_, i) => ({ key, frame: 'action_' + i })), frameRate: 14, repeat: 0 });
    return key;
  } catch (e) { console.warn('v6 actor failed', key, e); return null; }
}
// v0.24.7: hand-drawn paper-cut creatures (js/desertart.js): idle, walk and action frames, four each
function registerArt(scene, key, spec, actions) {
  try {
    const px = spec.px || 96, n = 4, sheet = document.createElement('canvas'); sheet.width = n * px; sheet.height = actions.length * px; const sc = sheet.getContext('2d');
    if (!hasArt(spec.art)) return null;
    actions.forEach((a, row) => { for (let i = 0; i < n; i++) sc.drawImage(shrink(artFrame(spec.art, a, i, n), px), i * px, row * px); });
    const t = scene.textures.addCanvas(key, sheet);
    actions.forEach((a, row) => { for (let i = 0; i < n; i++) t.add(a + '_' + i, 0, i * px, row * px, px, px); scene.anims.create({ key: key + ':' + a, frames: Array.from({ length: n }, (_, i) => ({ key, frame: a + '_' + i })), frameRate: a === 'walk' ? 10 : a === 'action' ? 12 : 3, repeat: a === 'action' ? 0 : -1 }); });
    if (actions.includes('action')) scene.anims.create({ key: key + ':attack', frames: Array.from({ length: n }, (_, i) => ({ key, frame: 'action_' + i })), frameRate: 14, repeat: 0 });
    return key;
  } catch (e) { console.warn('art creature failed', key, e); return null; }
}
// v0.12.5: one creature per enemy id, drawn once, the first time it spawns (idle, walk, attack). Returns the texture key or null.
export function registerMob(scene, enemyId, spec) {
  const key = 'v6m_' + enemyId; if (scene.textures.exists(key)) return key;
  if (spec.art) return registerArt(scene, key, spec, ['idle', 'walk', 'action']);
  return registerActor(scene, key, spec.recipe, spec.px || 96, ['idle', 'walk', 'action']);
}
// v0.12.6: farm and wild animals, drawn the first time a zone needs them (idle and walk).
export function registerAnimal(scene, id, spec) {
  const key = 'v6a_' + id; if (scene.textures.exists(key)) return key;
  if (spec.art) return registerArt(scene, key, spec, ['idle', 'walk']);
  return registerActor(scene, key, spec.recipe, spec.px || 96, ['idle', 'walk']);
}

// v0.23.5.6: walk frames for townsfolk, built the first time a person strolls (not all at launch), one texture row per person.
export function ensureWalk(scene, key, recipe, px = 96) {
  if (scene.anims.exists(key + ':walk')) return true;
  try {
    const r = normalizeRecipe(recipe), n = layout(r).counts.walk, wk = key + 'w', sheet = document.createElement('canvas');
    sheet.width = n * px; sheet.height = px;
    const sc = sheet.getContext('2d');
    for (let i = 0; i < n; i++) sc.drawImage(shrink(frame(r, 'walk', i), px), i * px, 0);
    const t = scene.textures.exists(wk) ? scene.textures.get(wk) : scene.textures.addCanvas(wk, sheet);
    for (let i = 0; i < n; i++) if (!t.has('walk_' + i)) t.add('walk_' + i, 0, i * px, 0, px, px);
    scene.anims.create({ key: key + ':walk', frames: Array.from({ length: n }, (_, i) => ({ key: wk, frame: 'walk_' + i })), frameRate: 8, repeat: -1 });
    return true;
  } catch (e) { console.warn('v6 walk failed', key, e); return false; }
}
