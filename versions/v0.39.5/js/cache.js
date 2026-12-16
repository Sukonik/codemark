// v0.38.17 The Unclaimed Fortune (DRAFT lines): the hidden cache in Alex's lair. It appears after you turn down the rival's reward (G.k7Refuse),
// holds two weapons, a Banknote Stack and a bank deed, and opens the Eighth Signal Gate (flag k8Open).
import * as G from './state.js';
import { dialog, toast, refreshHud } from './ui.js';
const T = 32;
export function cacheArt(sc) {                       // the chest only exists in the world once the reward was refused
  const ca = G.D.k7story?.cache, S = G.S; if (!ca) return;
  if (S.flags.k7Refused && !sc.k7cache && sc.textures.exists('chest')) sc.k7cache = sc.add.image(ca.x * T + 16, ca.y * T + 30, S.flags.k7CacheOpened ? 'chest_open' : 'chest').setOrigin(0.5, 1).setDepth(ca.y * T + 70);   // a little higher than its row: the lair's own layers sit just above a chest drawn at its true depth
  if (sc.k7cache && S.flags.k7CacheOpened && sc.k7cache.texture.key !== 'chest_open') sc.k7cache.setTexture('chest_open');
}
export function openCache(sc) {
  const ca = G.D.k7story.cache;
  if (G.S.flags.k7CacheOpened) return dialog([['Note', ca.empty]]);
  const r = G.k7CacheOpen(); if (!r) return;
  cacheArt(sc); sc.cameras.main.flash(300, 255, 240, 200);
  dialog(ca.open.map(t => [ca.name, t]), () => { toast('Tranter Revolver, Blacksmith Knife, Banknote Stack and a bank deed', 'gold big'); toast('The Eighth Signal Gate is open', 'good big'); refreshHud(); });
}
