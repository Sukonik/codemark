// v0.40.1.2: non-destructive mob identity. No new attacks or damage rules.
export function identityTraits(ad, schema) {
  if (!ad || !schema) return [];
  const all = [...(ad.mutations || []).map(k => ({key:k,...schema.mutations[k]})), ...(ad.unique ? [{key:ad.unique,...schema.unique_mutations[ad.unique]}] : [])].filter(t=>t.type);
  return all.sort((a,b)=>a.priority-b.priority);
}
export function identityVisible(sl,view) {
  return !!(sl.ad && sl.hp>0 && sl.s?.active && sl.s.visible && !sl.hidden &&
    sl.x>=view.x-70 && sl.x<=view.right+70 && sl.y>=view.y-100 && sl.y<=view.bottom+100);
}
// No persistent graphics over enemy art. Existing layers are safely disposed.
export function updateMobIdentity(scene, sl) {
  if (!sl.identityVisual) return;
  for (const g of [sl.identityVisual.ground, sl.identityVisual.front]) if (g?.scene) g.destroy();
  delete sl.identityVisual;
}
