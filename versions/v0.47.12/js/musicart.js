// v0.47.0.4 original cover art for the CodeMark soundtrack: drawn in code (a small SVG per track from its collection), nothing to download.
// DRAFT art direction; painted covers can replace it later under the same track ids.
const cache = new Map();
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const GLYPH = {
  road: '<path d="M20 92 Q50 52 80 20" stroke="#fff" stroke-opacity=".85" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M20 92 Q50 52 80 20" stroke="#000" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 7" fill="none"/>',
  wave: '<path d="M8 62 q14-18 28 0 t28 0 t28 0" stroke="#fff" stroke-opacity=".85" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M8 80 q14-14 28 0 t28 0 t28 0" stroke="#fff" stroke-opacity=".45" stroke-width="6" fill="none" stroke-linecap="round"/>',
  peak: '<path d="M6 92 L38 36 L58 66 L74 44 L94 92Z" fill="#fff" fill-opacity=".8"/><path d="M38 36 L46 50 L30 50Z" fill="#000" fill-opacity=".25"/>',
  leaf: '<path d="M22 84 Q16 30 78 20 Q84 74 22 84Z" fill="#fff" fill-opacity=".82"/><path d="M22 84 Q44 54 70 30" stroke="#000" stroke-opacity=".3" stroke-width="3" fill="none"/>',
  moon: '<path d="M62 18 a32 32 0 1 0 20 52 a26 26 0 1 1 -20 -52Z" fill="#fff" fill-opacity=".88"/>',
  star: '<path d="M50 14 L58 40 L86 42 L64 58 L72 86 L50 70 L28 86 L36 58 L14 42 L42 40Z" fill="#fff" fill-opacity=".85"/>',
};
export function coverSvg(track, collections) {
  const c = collections?.[track.collection] || { hue: [40, 150], glyph: 'road' }, h = hash(track.id), [a, b] = c.hue, tilt = h % 60 - 30, dots = [0, 1, 2, 3].map(i => `<circle cx="${(hash(track.id + i) % 90) + 5}" cy="${(hash(track.id + 'y' + i) % 60) + 5}" r="${2 + (h >> i) % 4}" fill="#fff" fill-opacity=".35"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" gradientTransform="rotate(${tilt + 45})"><stop offset="0" stop-color="hsl(${a} 55% 38%)"/><stop offset="1" stop-color="hsl(${b} 60% 16%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>${dots}<g>${GLYPH[c.glyph] || GLYPH.road}</g><rect x=".5" y=".5" width="99" height="99" fill="none" stroke="#e8c15a" stroke-opacity=".55"/></svg>`;
}
export function coverUri(track, collections) {
  if (!track) return ''; const k = track.id; if (cache.has(k)) return cache.get(k);
  const file = track.cover || collections?.[track.collection]?.art; if (file) { cache.set(k, file); return file; }   // painted cover first; the drawn one below is the fallback
  const u = 'data:image/svg+xml;utf8,' + encodeURIComponent(coverSvg(track, collections)); cache.set(k, u); return u;
}
