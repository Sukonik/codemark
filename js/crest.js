// Crest rendering. A crest is plain data: { shape, division, c1, c2, charge, marks[] }.
// Everything here turns that data into SVG, so the same crest shows in menus,
// on the HUD and on banners in the world.

const SHAPES = {
  heater: 'M10 8 H90 V55 C90 85 70 102 50 114 C30 102 10 85 10 55 Z',
  round:  'M50 10 A46 50 0 1 1 49.9 10 Z',
  kite:   'M50 4 C78 8 92 22 90 46 C86 78 64 100 50 116 C36 100 14 78 10 46 C8 22 22 8 50 4 Z',
  banner: 'M14 6 H86 V114 L50 94 L14 114 Z',
};

function starPath(points, outer, inner, cx = 50, cy = 50) {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / points) * i - Math.PI / 2;
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) + ' ';
  }
  return d + 'Z';
}

// Icons live in a 100x100 box and draw with currentColor.
export const ICONS = {
  hammer: '<path d="M44 40H56V94H44Z M22 16H78V40H22Z" fill="currentColor"/>',
  star: `<path d="${starPath(5, 46, 19)}" fill="currentColor"/>`,
  spark: `<path d="${starPath(4, 46, 12)}" fill="currentColor"/>`,
  wave: '<path d="M6 40 Q20 24 34 40 T62 40 T94 40 M6 66 Q20 50 34 66 T62 66 T94 66" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>',
  tree: '<path d="M50 6 L84 62 H16 Z M43 60H57V94H43Z" fill="currentColor"/>',
  flame: '<path d="M50 4 C64 28 84 42 78 68 C74 88 62 96 50 96 C34 96 20 84 22 66 C24 50 38 44 40 28 C46 40 50 44 54 48 C58 34 56 20 50 4Z" fill="currentColor"/>',
  key: '<circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="11"/><path d="M44 44 L86 86 M68 68 L80 56 M78 78 L90 66" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
  crown: '<path d="M12 74 L16 26 L34 50 L50 18 L66 50 L84 26 L88 74 Z M12 80H88V92H12Z" fill="currentColor"/>',
  eye: '<path fill-rule="evenodd" d="M4 50 Q50 6 96 50 Q50 94 4 50Z M37 50 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0Z" fill="currentColor"/>',
  tower: '<path fill-rule="evenodd" d="M20 96 V30 H30 V16 H42 V30 H46 V16 H54 V30 H58 V16 H70 V30 H80 V96 Z M42 96 V74 a8 8 0 0 1 16 0 V96Z" fill="currentColor"/>',
  tankard: '<rect x="20" y="30" width="44" height="62" rx="5" fill="currentColor"/><path d="M64 42 H80 V76 H64" fill="none" stroke="currentColor" stroke-width="9"/><circle cx="28" cy="26" r="10" fill="currentColor"/><circle cx="44" cy="22" r="12" fill="currentColor"/><circle cx="58" cy="27" r="9" fill="currentColor"/>',
  axe: '<path d="M45 10H55V94H45Z M55 16 C82 16 92 32 92 44 C92 58 82 72 55 72Z" fill="currentColor"/>',
  pick: '<path d="M30 92 L64 30" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M10 40 Q50 2 92 32 Q52 20 10 40Z" fill="currentColor"/>',
  sword: '<path d="M50 4 L57 14 V64 H43 V14 Z M28 64H72V73H28Z M45 73H55V88H45Z" fill="currentColor"/><circle cx="50" cy="93" r="6" fill="currentColor"/>',
};

const LIGHT = new Set(['#d9a933', '#e9e7e1']);

export function chargeColor(crest) {
  return LIGHT.has(crest.c1) ? '#1d1d22' : '#f1e3bd';
}

let uid = 0;
export function crestSVG(crest, { size = 100, title = '' } = {}) {
  const id = 'cr' + (uid++);
  const shape = SHAPES[crest.shape] || SHAPES.heater;
  const { c1, c2 } = crest;
  let field = `<rect width="100" height="120" fill="${c1}"/>`;
  switch (crest.division) {
    case 'per-pale': field += `<rect x="50" width="50" height="120" fill="${c2}"/>`; break;
    case 'per-fess': field += `<rect y="58" width="100" height="62" fill="${c2}"/>`; break;
    case 'per-bend': field += `<path d="M0 0 H100 V120 Z" fill="${c2}"/>`; break;
    case 'quarterly': field += `<rect x="50" width="50" height="58" fill="${c2}"/><rect y="58" width="50" height="62" fill="${c2}"/>`; break;
  }
  const marks = (crest.marks || []).slice(0, 6);
  const hasChief = marks.length > 0;
  let chief = '';
  if (hasChief) {
    const n = marks.length, step = 76 / n;
    chief = `<rect y="0" width="100" height="27" fill="#16141a" opacity=".88"/>` +
      marks.map((m, i) => {
        const cx = 12 + step * i + step / 2, s = Math.min(15, step - 2);
        return `<g transform="translate(${(cx - s / 2).toFixed(1)} 6) scale(${(s / 100).toFixed(3)})" color="#e8c15a">${ICONS[m] || ''}</g>`;
      }).join('');
  }
  const ink = chargeColor(crest);
  const cy = hasChief ? 70 : 60, cs = hasChief ? 40 : 48;
  const charge = `<g transform="translate(${50 - cs / 2} ${cy - cs / 2}) scale(${cs / 100})" color="${ink}" stroke="#00000055" stroke-width="3" paint-order="stroke">${ICONS[crest.charge] || ''}</g>`;
  const h = Math.round(size * 1.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${size}" height="${h}" role="img" aria-label="${title || 'Crest'}">` +
    `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath>` +
    `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>` +
    `<g clip-path="url(#${id})">${field}${chief}${charge}<rect width="100" height="120" fill="url(#${id}g)"/></g>` +
    `<path d="${shape}" fill="none" stroke="#e8c15a" stroke-width="4"/>` +
    `<path d="${shape}" fill="none" stroke="#2a1f12" stroke-width="1.2" transform="translate(50 60) scale(.93) translate(-50 -60)" opacity=".6"/>` +
    `</svg>`;
}

export function crestDataURI(crest, size = 100) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(crestSVG(crest, { size }));
}
