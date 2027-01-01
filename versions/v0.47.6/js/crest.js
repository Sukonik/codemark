// Primary crest rendering: shape, division, colors and charge. Legacy marks are deliberately not drawn.
// Everything here turns that data into SVG, so the same crest shows in menus,
// on the HUD and on banners in the world.

import { NEW_ICONS } from './crest_icons.js';

export const SHAPES = {   // v0.28: twelve silhouettes in one 100 x 120 box; every charge fits every one
  heater: 'M10 8 H90 V55 C90 85 70 102 50 114 C30 102 10 85 10 55 Z',
  round:  'M50 10 A46 50 0 1 1 49.9 10 Z',
  kite:   'M50 4 C78 8 92 22 90 46 C86 78 64 100 50 116 C36 100 14 78 10 46 C8 22 22 8 50 4 Z',
  banner: 'M14 6 H86 V114 L50 94 L14 114 Z',
  tower: 'M16 6 H84 V94 L50 114 L16 94 Z',
  teardrop: 'M50 6 C84 40 92 70 78 94 C68 110 32 110 22 94 C8 70 16 40 50 6 Z',
  pavise: 'M20 10 Q50 0 80 10 V100 Q50 116 20 100 Z',
  ornate: 'M10 16 Q22 4 36 16 Q50 4 64 16 Q78 4 90 16 V56 C90 86 70 102 50 114 C30 102 10 86 10 56 Z',
  oval: 'M50 6 A38 54 0 1 1 49.9 6 Z',
  diamond: 'M50 4 L92 60 L50 116 L8 60 Z',
  scalloped: 'M10 8 H90 V64 Q90 72 82 74 Q84 90 70 90 Q66 104 50 114 Q34 104 30 90 Q16 90 18 74 Q10 72 10 64 Z',
  hexagonal: 'M50 4 L92 28 V74 L50 116 L8 74 V28 Z',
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

// v0.28 field divisions: each returns the second colour's shapes drawn over the first colour. Same ids as the data, so old saves render as before.
const stripes = (n, vertical, c) => Array.from({ length: n }, (_, i) => i % 2 ? '' : vertical ? `<rect x="${i * 100 / n}" width="${100 / n}" height="120" fill="${c}"/>` : `<rect y="${i * 120 / n}" width="100" height="${120 / n}" fill="${c}"/>`).join('');
export const FIELDS = {
  plain: () => '',
  'per-pale': c => `<rect x="50" width="50" height="120" fill="${c}"/>`,
  'per-fess': c => `<rect y="58" width="100" height="62" fill="${c}"/>`,
  'per-bend': c => `<path d="M0 0 H100 V120 Z" fill="${c}"/>`,
  quarterly: c => `<rect x="50" width="50" height="58" fill="${c}"/><rect y="58" width="50" height="62" fill="${c}"/>`,
  'per-bend-sinister': c => `<path d="M100 0 H0 V120 Z" fill="${c}"/>`,
  chevron: c => `<path d="M-4 84 L50 34 L104 84 V108 L50 58 L-4 108Z" fill="${c}"/>`,
  cross: c => `<path d="M41 0H59V120H41Z M0 50H100V68H0Z" fill="${c}"/>`,
  saltire: c => `<path d="M0 0 L100 120 M100 0 L0 120" stroke="${c}" stroke-width="20" fill="none"/>`,
  chief: c => `<rect width="100" height="38" fill="${c}"/>`,
  base: c => `<rect y="82" width="100" height="38" fill="${c}"/>`,
  bordure: c => `<path fill-rule="evenodd" d="M0 0H100V120H0Z M12 12V108H88V12Z" fill="${c}"/>`,
  tierced: c => `<rect x="34" width="32" height="120" fill="${c}"/>`,
  paly: c => stripes(6, true, c),
  barry: c => stripes(8, false, c),
  checkered: c => Array.from({ length: 30 }, (_, i) => { const x = i % 5, y = Math.floor(i / 5); return (x + y) % 2 ? `<rect x="${x * 20}" y="${y * 20}" width="20" height="20" fill="${c}"/>` : ''; }).join(''),
  gyronny: c => `<path d="M50 60 L50 0 L100 0Z M50 60 L100 60 L100 120Z M50 60 L50 120 L0 120Z M50 60 L0 60 L0 0Z" fill="${c}"/>`,
};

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
  // v0.28 unified symbol library (stable ids; categories live in data/crest.json)
  lion: '<path fill-rule="evenodd" d="M50 6a44 44 0 1 0 .1 0Z M50 22a28 28 0 1 1-.1 0Z" fill="currentColor"/><path fill-rule="evenodd" d="M50 28a22 22 0 1 0 .1 0Z M39 46a4 4 0 1 0 .1 0Z M61 46a4 4 0 1 0 .1 0Z M43 60H57L50 69Z" fill="currentColor"/>',
  wolf: '<path fill-rule="evenodd" d="M12 8 L38 28 H62 L88 8 L86 52 Q80 82 50 96 Q20 82 14 52Z M30 50 L44 55 L38 60Z M70 50 L56 55 L62 60Z M43 80H57L50 90Z" fill="currentColor"/>',
  eagle: '<path d="M50 18 L58 32 L96 12 L86 52 L66 60 L57 88 L50 98 L43 88 L34 60 L14 52 L4 12 L42 32Z" fill="currentColor"/>',
  stag: '<path d="M34 94 L28 60 Q50 46 72 60 L66 94Z" fill="currentColor"/><path d="M34 58 L22 36 L14 8 M22 36 L6 30 M27 46 L10 48 M66 58 L78 36 L86 8 M78 36 L94 30 M73 46 L90 48" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  bear: '<circle cx="22" cy="24" r="14" fill="currentColor"/><circle cx="78" cy="24" r="14" fill="currentColor"/><path fill-rule="evenodd" d="M50 20a36 36 0 1 0 .1 0Z M36 48a4 4 0 1 0 .1 0Z M64 48a4 4 0 1 0 .1 0Z M42 66Q50 60 58 66 Q50 76 42 66Z" fill="currentColor"/>',
  fox: '<path fill-rule="evenodd" d="M6 6 L36 30 H64 L94 6 L90 54 L50 98 L10 54Z M28 48 L42 54 L36 60Z M72 48 L58 54 L64 60Z M45 84H55L50 92Z" fill="currentColor"/>',
  raven: '<path fill-rule="evenodd" d="M16 76 Q8 40 40 28 Q54 10 72 22 L96 30 L72 38 Q82 66 46 82 L28 98 L36 80Z M62 26a3 3 0 1 0 .1 0Z" fill="currentColor"/>',
  dragon: '<path d="M6 82 Q16 42 46 36 L38 12 L58 28 Q72 18 92 30 L76 40 Q98 58 82 86 Q72 62 52 64 Q40 70 34 94Z" fill="currentColor"/>',
  horse: '<path fill-rule="evenodd" d="M28 96 L36 62 Q20 54 18 34 L30 8 L38 26 Q58 12 74 30 Q88 48 80 72 L70 96Z M56 36a4 4 0 1 0 .1 0Z" fill="currentColor"/>',
  owl: '<path fill-rule="evenodd" d="M16 22 L34 34 H66 L84 22 V68 Q84 96 50 98 Q16 96 16 68Z M24 52a12 12 0 1 0 .1 0Z M76 52a12 12 0 1 0 -.1 0Z M45 70H55L50 80Z" fill="currentColor"/><circle cx="36" cy="52" r="5" fill="currentColor"/><circle cx="64" cy="52" r="5" fill="currentColor"/>',
  leaf: '<path d="M12 88 C12 40 44 10 92 8 C92 56 62 88 12 88Z" fill="currentColor"/><path d="M12 88 L60 40" stroke="#0007" stroke-width="4" fill="none" stroke-linecap="round"/>',
  rose: '<g fill="currentColor"><circle cx="50" cy="24" r="19"/><circle cx="76" cy="43" r="19"/><circle cx="66" cy="72" r="19"/><circle cx="34" cy="72" r="19"/><circle cx="24" cy="43" r="19"/></g><circle cx="50" cy="52" r="13" fill="none" stroke="#0008" stroke-width="4"/><circle cx="50" cy="52" r="5" fill="none" stroke="#0008" stroke-width="3"/>',
  mountain: '<path d="M2 92 L36 22 L52 54 L66 34 L98 92Z" fill="currentColor"/><path d="M36 22 L28 38 L36 34 L42 40Z" fill="#fff8"/>',
  feather: '<path d="M18 92 Q12 38 72 6 Q96 40 62 76 Q40 92 18 92Z" fill="currentColor"/><path d="M18 92 L68 18" stroke="#0007" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  flower: '<g><ellipse cx="76.0" cy="50.0" rx="12" ry="8" transform="rotate(0 76.0 50.0)" fill="currentColor"/><ellipse cx="68.4" cy="68.4" rx="12" ry="8" transform="rotate(45 68.4 68.4)" fill="currentColor"/><ellipse cx="50.0" cy="76.0" rx="12" ry="8" transform="rotate(90 50.0 76.0)" fill="currentColor"/><ellipse cx="31.6" cy="68.4" rx="12" ry="8" transform="rotate(135 31.6 68.4)" fill="currentColor"/><ellipse cx="24.0" cy="50.0" rx="12" ry="8" transform="rotate(180 24.0 50.0)" fill="currentColor"/><ellipse cx="31.6" cy="31.6" rx="12" ry="8" transform="rotate(225 31.6 31.6)" fill="currentColor"/><ellipse cx="50.0" cy="24.0" rx="12" ry="8" transform="rotate(270 50.0 24.0)" fill="currentColor"/><ellipse cx="68.4" cy="31.6" rx="12" ry="8" transform="rotate(315 68.4 31.6)" fill="currentColor"/></g><circle cx="50" cy="50" r="12" fill="none" stroke="#0008" stroke-width="4"/>',
  wheat: '<path d="M50 96 V30" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><ellipse cx="39" cy="22" rx="6" ry="11" transform="rotate(-28 39 22)" fill="currentColor"/><ellipse cx="61" cy="22" rx="6" ry="11" transform="rotate(28 61 22)" fill="currentColor"/><ellipse cx="39" cy="40" rx="6" ry="11" transform="rotate(-28 39 40)" fill="currentColor"/><ellipse cx="61" cy="40" rx="6" ry="11" transform="rotate(28 61 40)" fill="currentColor"/><ellipse cx="39" cy="58" rx="6" ry="11" transform="rotate(-28 39 58)" fill="currentColor"/><ellipse cx="61" cy="58" rx="6" ry="11" transform="rotate(28 61 58)" fill="currentColor"/><ellipse cx="50" cy="10" rx="6" ry="11" fill="currentColor"/>',
  sun: '<circle cx="50" cy="50" r="22" fill="currentColor"/><path d="M79.8 46.4 L96.0 50.0 L79.8 53.6Z M77.6 61.8 L89.8 73.0 L74.0 68.0Z M68.0 74.0 L73.0 89.8 L61.8 77.6Z M53.6 79.8 L50.0 96.0 L46.4 79.8Z M38.2 77.6 L27.0 89.8 L32.0 74.0Z M26.0 68.0 L10.2 73.0 L22.4 61.8Z M20.2 53.6 L4.0 50.0 L20.2 46.4Z M22.4 38.2 L10.2 27.0 L26.0 32.0Z M32.0 26.0 L27.0 10.2 L38.2 22.4Z M46.4 20.2 L50.0 4.0 L53.6 20.2Z M61.8 22.4 L73.0 10.2 L68.0 26.0Z M74.0 32.0 L89.8 27.0 L77.6 38.2Z" fill="currentColor"/>',
  crescent: '<path d="M64 6 A44 44 0 1 0 94 68 A36 36 0 1 1 64 6Z" fill="currentColor"/>',
  moonstar: '<path d="M54 8 A42 42 0 1 0 90 66 A34 34 0 1 1 54 8Z" fill="currentColor"/><path d="M76 18 L80 29 L92 31 L83 39 L86 51 L76 44 L66 51 L69 39 L60 31 L72 29Z" fill="currentColor"/>',
  comet: '<path d="M74 26 L8 92 L26 94 L90 44Z M8 70 L52 40 L44 50Z" fill="currentColor"/><circle cx="72" cy="28" r="20" fill="currentColor"/>',
  castle: '<path fill-rule="evenodd" d="M8 96 V34 H20 V20 H32 V34 H40 V20 H60 V34 H68 V20 H80 V34 H92 V96Z M40 96 V68 a10 10 0 0 1 20 0 V96Z" fill="currentColor"/>',
  chalice: '<path d="M24 8 H76 Q76 52 56 58 V80 H74 V92 H26 V80 H44 V58 Q24 52 24 8Z" fill="currentColor"/>',
  sceptre: '<path d="M50 42 V96" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="26" r="18" fill="currentColor"/><path d="M50 2 V50 M26 26 H74" stroke="#0007" stroke-width="3.5"/>',
  fleur: '<path d="M50 4 Q64 26 56 44 Q70 36 82 22 Q98 52 68 64 L60 64 L66 80 H34 L40 64 L32 64 Q2 52 18 22 Q30 36 44 44 Q36 26 50 4Z" fill="currentColor"/><path d="M30 84H70V94H30Z" fill="currentColor"/>',
  arrow: '<path d="M12 88 L72 28" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><path d="M94 6 L68 14 L86 32Z" fill="currentColor"/><path d="M12 88 L12 66 M12 88 L34 88 M26 74 L26 52 M26 74 L48 74" stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"/>',
  lightning: '<path d="M60 4 L20 56 H46 L36 96 L82 38 H56Z" fill="currentColor"/>',
  rune: '<path d="M36 6 V94 M36 24 L68 50 L36 76 M20 94 H52" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  crystal: '<path d="M50 4 L84 34 L66 96 H34 L16 34Z" fill="currentColor"/><path d="M16 34 H84 M50 4 L40 34 L50 96 L60 34Z" stroke="#0007" stroke-width="3" fill="none" stroke-linejoin="round"/>',
  orb: '<path fill-rule="evenodd" d="M50 6a44 44 0 1 0 .1 0Z M30 30a12 8 -35 1 0 .1 0Z" fill="currentColor"/>',
  knot: '<g fill="none" stroke="currentColor" stroke-width="9"><circle cx="38" cy="40" r="23"/><circle cx="62" cy="40" r="23"/><circle cx="50" cy="62" r="23"/></g>',
  coin: '<path fill-rule="evenodd" d="M50 6a44 44 0 1 0 .1 0Z M50 18a32 32 0 1 1-.1 0Z" fill="currentColor"/><path d="M42 30H58V70H42Z M34 38H66V46H34Z" fill="currentColor"/>',
  anvil: '<path d="M6 28 H84 Q94 28 92 42 Q70 42 62 54 V70 H78 V88 H22 V70 H38 V54 Q30 42 8 42Z" fill="currentColor"/>',
  scales: '<path d="M50 10 V86 M16 26 H84 M30 92 H70" stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M16 26 L4 58 H28Z M84 26 L72 58 H96Z" fill="currentColor"/>',
  barrel: '<path d="M26 8 H74 Q94 50 74 92 H26 Q6 50 26 8Z" fill="currentColor"/><path d="M14 28 H86 M10 50 H90 M14 72 H86" stroke="#0008" stroke-width="3.5"/>',
  anchor: '<circle cx="50" cy="16" r="9" fill="none" stroke="currentColor" stroke-width="7"/><path d="M50 25 V88 M30 40 H70 M14 60 Q18 90 50 90 Q82 90 86 60 M14 60 L8 70 M86 60 L92 70" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  book: '<path d="M4 20 Q28 12 50 24 Q72 12 96 20 V82 Q72 74 50 86 Q28 74 4 82Z" fill="currentColor"/><path d="M50 24 V86" stroke="#0008" stroke-width="3.5"/>',
  compass: '<path fill-rule="evenodd" d="M50 4a46 46 0 1 0 .1 0Z M50 14a36 36 0 1 1-.1 0Z" fill="currentColor"/><path d="M50 20 L62 50 L50 80 L38 50Z" fill="currentColor"/><circle cx="50" cy="50" r="5" fill="none" stroke="#0008" stroke-width="3"/>',
  quill: '<path d="M88 6 Q40 14 22 72 L12 96 L36 84 Q88 60 88 6Z" fill="currentColor"/><path d="M84 12 L18 90" stroke="#0007" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  scroll: '<path d="M26 10 H86 V76 Q86 90 72 90 H14 Q30 90 30 76 V22 Q30 10 26 10Z" fill="currentColor"/><path d="M42 30H74 M42 44H74 M42 58H66" stroke="#0008" stroke-width="4" stroke-linecap="round"/>',
  lantern: '<path d="M38 6 H62 V16 H72 V30 Q88 52 72 80 H66 V92 H34 V80 H28 Q12 52 28 30 V16 H38Z" fill="currentColor"/><path d="M50 36 Q62 50 50 68 Q38 50 50 36Z" fill="#0008"/>',
  circuit: '<path d="M14 22 H46 V50 H86 M14 78 H40 V62 M70 22 V36 M60 78 H86" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="14" cy="22" r="8" fill="currentColor"/><circle cx="86" cy="50" r="8" fill="currentColor"/><circle cx="14" cy="78" r="8" fill="currentColor"/><circle cx="70" cy="16" r="8" fill="currentColor"/><circle cx="86" cy="78" r="8" fill="currentColor"/>',
  terminal: '<path fill-rule="evenodd" d="M6 14 H94 V86 H6Z M14 22 V78 H86 V22Z" fill="currentColor"/><path d="M24 36 L40 50 L24 64 M48 66 H70" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  chip: '<rect x="24" y="24" width="52" height="52" rx="5" fill="currentColor"/><path d="M36 8V24 M50 8V24 M64 8V24 M36 76V92 M50 76V92 M64 76V92 M8 36H24 M8 50H24 M8 64H24 M76 36H92 M76 50H92 M76 64H92" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><rect x="38" y="38" width="24" height="24" rx="3" fill="#0008"/>',
  glyph: '<path d="M18 14 H82 M18 14 V56 H50 M50 30 V90 M50 72 L82 46 M50 72 L82 90" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  power: '<path d="M50 6 V50 M28 20 A38 38 0 1 0 72 20" stroke="currentColor" stroke-width="10" stroke-linecap="round" fill="none"/>',
};
Object.assign(ICONS, NEW_ICONS);   // v0.28.3: the redrawn symbols replace the first-draft ones

const lum = hex => { const n = parseInt(String(hex).slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); };
export function chargeColor(crest) {   // v0.28: light fields get dark ink (gold and silver kept their old result)
  return lum(crest.c1) > 140 ? '#1d1d22' : '#f1e3bd';
}

let uid = 0;
export function crestSVG(crest, { size = 100, title = '' } = {}) {
  const id = 'cr' + (uid++);
  const shape = SHAPES[crest.shape] || SHAPES.heater;
  const { c1, c2 } = crest;
  const field = `<rect width="100" height="120" fill="${c1}"/>` + (FIELDS[crest.division] || FIELDS.plain)(c2);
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
