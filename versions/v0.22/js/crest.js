// Primary crest rendering: shape, division, colors and charge. Legacy marks are deliberately not drawn.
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
  greatsword: '<path d="M50 2 L60 14 V66 H40 V14 Z M22 66H78V76H22Z M44 76H56V92H44Z" fill="currentColor"/>',
  blades: '<path d="M30 6 L36 14 V62 H24 V14 Z M70 6 L76 14 V62 H64 V14 Z M16 62H44V70H16Z M56 62H84V70H56Z M26 70H34V90H26Z M66 70H74V90H66Z" fill="currentColor"/>',
  bow: '<path d="M26 8 Q84 50 26 92" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M26 8 L26 92" stroke="currentColor" stroke-width="3"/><path d="M12 50 H78 M66 40 L80 50 L66 60" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  staff: '<path d="M50 28 V96" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="20" r="14" fill="currentColor"/>',
  wand: '<path d="M26 92 L64 40" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M72 8 L77 22 L92 27 L77 32 L72 46 L67 32 L52 27 L67 22Z" fill="currentColor"/>',
  spear: '<path d="M50 2 L64 28 H36 Z M46 28H54V96H46Z" fill="currentColor"/>',
  shield: '<path d="M16 12 H84 V50 C84 74 66 88 50 96 C34 88 16 74 16 50 Z" fill="currentColor"/>',
  dagger: '<path d="M50 4 L60 16 V58 H40 V16 Z M30 58H70V66H30Z M45 66H55V90H45Z" fill="currentColor"/>',
  trident: '<path d="M50 96 V30 M22 12 V40 Q22 52 50 52 Q78 52 78 40 V12" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 4 L58 22 H42Z" fill="currentColor"/>',
  slingshot: '<path d="M50 96 V58 M50 58 L24 14 M50 58 L76 14" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M24 14 Q50 34 76 14" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="26" r="7" fill="currentColor"/>',
  thrownaxe: '<path d="M20 80 L66 34" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M52 8 Q92 12 92 48 Q70 44 52 8Z" fill="currentColor"/><path d="M8 40 Q18 36 28 40 M10 52 Q20 48 30 52" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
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
  const ink = chargeColor(crest);
  const cy = 60, cs = 48;
  const charge = `<g transform="translate(${50 - cs / 2} ${cy - cs / 2}) scale(${cs / 100})" color="${ink}" stroke="#00000055" stroke-width="3" paint-order="stroke">${ICONS[crest.charge] || ''}</g>`;
  const h = Math.round(size * 1.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${size}" height="${h}" role="img" aria-label="${title || 'Crest'}">` +
    `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath>` +
    `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>` +
    `<g clip-path="url(#${id})">${field}${charge}<rect width="100" height="120" fill="url(#${id}g)"/></g>` +
    `<path d="${shape}" fill="none" stroke="#e8c15a" stroke-width="4"/>` +
    `<path d="${shape}" fill="none" stroke="#2a1f12" stroke-width="1.2" transform="translate(50 60) scale(.93) translate(-50 -60)" opacity=".6"/>` +
    `</svg>`;
}

export function crestDataURI(crest, size = 100) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(crestSVG(crest, { size }));
}
