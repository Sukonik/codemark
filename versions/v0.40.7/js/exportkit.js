// v0.28.2: plain-text and JSON exports for a house and its hero. Pure functions, no DOM, so tests can run them.
const nm = (C, id) => (C.charges.find(c => c.id === id) || {}).name || id;
const tn = (C, hex) => (C.tinctures.find(t => t.hex === hex) || {}).name || hex;
export function houseText(C, o) {
  const c = o.crest, l = o.look || {}, tags = [c.shape, c.division, tn(C, c.c1), tn(C, c.c2), nm(C, c.charge)].map(x => String(x).toLowerCase());
  return `House ${o.house}\nFounded by ${o.hero}\n\nShield: ${c.shape}\nField: ${c.division.replace(/-/g, ' ')}\nColours: ${tn(C, c.c1)} and ${tn(C, c.c2)}\nSymbol: ${nm(C, c.charge)}\n\nCharacter: ${l.gender || 'male'}${l.hairstyle ? ', ' + l.hairstyle + ' hair' : ''}${l.headwear && l.headwear !== 'none' ? ', ' + l.headwear : ''}\n\nTags: ${tags.join(', ')}\n`;
}
export function houseJSON(C, o) {
  return JSON.stringify({ kind: 'codemark-house', version: 1, house: o.house, hero: o.hero, crest: o.crest, look: o.look, tags: [o.crest.shape, o.crest.division, nm(C, o.crest.charge).toLowerCase()] }, null, 1) + '\n';
}
