// v0.12.3 PaperCraft People: every person is drawn by Sprite Studio v6 (recipes in data/sprites.json).
// Only the idle frames are rendered, once, at a small size, so 60+ people stay cheap. A missing recipe or a failure
// falls back to the old sprite (makePerson), so nobody ever disappears.
import { frame, layout, normalizeRecipe } from '../sprite-studio/versions/v6/engine.js';

function shrink(src, px) {                                  // halve in steps, so the paper-cut edges stay smooth
  let cur = src;
  while (cur.width / 2 >= px) {
    const h = document.createElement('canvas'); h.width = h.height = Math.round(cur.width / 2);
    const c = h.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cur, 0, 0, h.width, h.height); cur = h;
  }
  const o = document.createElement('canvas'); o.width = o.height = px;
  const c = o.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cur, 0, 0, px, px);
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

export function registerPeople(scene, data) {
  const out = {};
  for (const [id, recipe] of Object.entries(data?.people || {})) { const k = registerPerson(scene, id, recipe, data.px || 96); if (k) out[id] = k; }
  return out;
}
