// Character costumes for v6 people. Each costume is a set of hooks that art.js calls at the right layer
// (back hair and cloaks, legs, skirt, arms, torso, belt, neck, head), so every piece moves with the body in
// idle, walk and action frames. Used by the Three Crowns of Yuhold: battle (Elin), vestal (Peri), warden (Tauri), aether (Zevi).
import { WANDERERS } from './costumes_wanderers.js';
import { SWIM } from './costumes_swim.js';
const gold = '#e0b43c';
const arc = (x0, x1, y, n, up) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` Q${x0 + w * (i + .5)} ${y + up} ${x0 + w * (i + 1)} ${y}`; return d; };
const hemPath = (x0, x1, y, n, bump, top0, top1) => `M${x0} ${top0} L${x0} ${y}${arc(x0, x1, y, n, bump)} L${x1} ${top1}Z`;

export const COSTUMES = {
  // Elin Dawnflare: red, white and black light battle attire
  battle: {
    shade: '#e6e0d4',
    noSash: true,
    leg(X, side) { const { p } = X; const brown = '#5e3b20';
      p('M-7.4 16 H7.6 L8 31 H-8Z', '#c8323a', null);                                                  // red stocking above the boot
      p('M-8.4 14 Q-4 18 0 14 Q4 18 8.4 14 L8.4 17 Q4 21 0 17 Q-4 21 -8.4 17Z', '#fbf6ee');              // frilled stocking top
      p('M-8 29 H8 L8.6 36 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 36Z', brown);                       // tall dark brown boot
      p('M-8.2 29 H8.2 V33 H-8.2Z', '#7a4e2c'); p('M-6 41 H5', null, '#c8a060', 1.2); },
    skirt(X) { const { p, e, hip, waist, flow } = X, white = '#f8f4ec';
      p(`M-${hip - 1} 86 Q0 91 ${hip - 1} 86 L${hip} 101 Q0 104 -${hip} 101Z`, '#17171e');            // black mini-shorts
      const L = `M-${waist + 1} 75 Q-${hip + 3} 86 -${hip + 8} 104${arc(-hip - 8, -3, 104, 3, 3.6)} Q-7 90 -6 77Z`;
      const R = `M${waist + 1} 75 Q${hip + 3} 86 ${hip + 8 + flow * .3} 104${arc(hip + 8, 3 + flow * .3, 104, 3, 3.6).replace(/Q/g, 'Q')} Q7 90 6 77Z`;
      p(L, white); p(`M${waist + 1} 75 Q${hip + 3} 86 ${hip + 8 + flow * .3} 104 Q${hip - 2} 108 ${hip - 6} 104 Q${hip - 4} 90 6 77Z`, white);   // open front overskirt, one panel each side
      p(`M-${hip + 6} 100 Q-${hip - 4} 104 -${hip - 12} 102`, null, '#d8d2c4', 1.1); }, 
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X, red = '#b8282a', white = '#f8f4ec';
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 1} ${top + 12} Q0 ${top + 17} -${shoulder - 1} ${top + 12}Z`, k);   // bare shoulders
      p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 17} ${shoulder - 1} ${top + 12} L${waist + 4} 67 Q0 70 -${waist + 4} 67Z`, red);   // strapless red corset
      p(`M-4 ${top + 14} L4 ${top + 14} L3 68 L-3 68Z`, white, null);
      for (let y = top + 17; y < 64; y += 5) p(`M-3 ${y} L3 ${y + 3} M3 ${y} L-3 ${y + 3}`, null, '#17171e', .9);
      p(`M-${waist + 4} 67 Q0 70 ${waist + 4} 67`, null, '#17171e', 1.4);
      p(`M-${waist + 3} 68 H${waist + 3} L${waist + 1} 75 H-${waist + 1}Z`, k, null); p(`M-${waist + 3} 68 Q-${waist + 2} 72 -${waist + 1} 75 M${waist + 3} 68 Q${waist + 2} 72 ${waist + 1} 75`, null, ks, 1); },     // bare midriff
    belt(X) { const { p, e, hip, waist } = X;
      p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, '#6a4424'); p('M-3 77 H3 V82 H-3Z', gold);
      e(-hip - 3, 90, 8.6, 8.6, '#aab6c4'); e(-hip - 3, 90, 5.2, 5.2, '#d4dce6', '#252c3a', 1.1); e(-hip - 3, 90, 1.9, 1.9, gold, null);   // small round buckler on the belt
      p(`M${hip - 2} 80 Q${hip + 4} 84 ${hip + 2} 92`, null, '#6a4424', 2); },
    arm(X, side) { const { p, k } = X, back = side < 0;
      p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k);   // bare arm
      p(back ? 'M-10 9 L5 8.4 L4.4 21 Q-3 25 -8.4 21Z' : 'M-5 8 L9 5.6 L10 17 Q7 23 0 23 L-5 16Z', '#faf6ee');   // detached white sleeve
      p(back ? 'M-8.6 20.4 Q-2 25 4.4 20.4 L4 24 Q-3 28.6 -8.2 24Z' : 'M-4.6 17 Q2 21 9.4 15.6 L8.4 20 Q2 25 -3 22Z', gold); },   // gold forearm strap
    back(X) { const { p, e, neck, flow } = X, h = X.h; for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { e(s * (22 - j * .6), neck + 18 + j * 6, 4.4, 4.6, h); } },
    head(X) { const { p, e, h, mix } = X;
      p('M5 -24 L16 -29 14 -20Z', '#c8323a'); p('M5 -24 L-5 -29 -3 -20Z', '#c8323a'); e(5, -24, 2.6, 2.6, '#a02028');   // red hair ribbon
      for (let j = 0; j < 3; j++) e(-17, 8 + j * 5, 4.2, 4.2, h); },
    neck(X) { const { p, e, neck, top } = X; p(`M-6 ${neck + 2} Q0 ${top + 12} 6 ${neck + 2}`, null, gold, 1.1); e(0, top + 11, 2.4, 2.4, '#c8323a', '#252c3a', 1); },   // family pendant
  },

  // Peri Vel'Shara: light tunic with gold, one bare shoulder, large dark green robe
  vestal: {
    shade: '#e2dccb',
    back(X) { const { p, top, flow } = X, green = '#24462c';
      p(`M-17 ${top} Q-31 76 ${-30 + flow} 128 Q-12 123 0 131 Q12 123 ${29 + flow} 128 Q27 74 17 ${top}Z`, green);
      p(`M-3 ${top + 10} Q-4 90 0 128 Q10 123 ${28 + flow} 128 Q24 80 12 ${top + 8}Z`, '#17321f', null);
      p(`M${-30 + flow} 126 Q-12 121 0 129 Q12 121 ${29 + flow} 126`, null, gold, 1.6); },
    leg(X, side) { const { p } = X; p('M-8 30 H8 L8.6 36 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 36Z', '#2b2a36'); p('M-8.2 30 H8.2 V33.4 H-8.2Z', gold, null); },
    skirt(X) { const { p, hip, waist, flow } = X;
      p(`M-${waist + 1} 74 Q-${hip + 5} 90 -${hip + 8} 111 Q0 116 ${hip + 8 + flow * .3} 111 Q${hip + 5} 90 ${waist + 1} 74Z`, '#f1ede2');
      p(`M-${hip + 7} 107 Q0 113 ${hip + 7 + flow * .3} 107`, null, gold, 2.6);
      for (let j = 0; j < 7; j++) p(`M${-18 + j * 6} 102 l1.6 2.4 -1.6 2.4 -1.6 -2.4Z`, gold, null);
      p(`M-4 76 L0 111 L4 76`, null, '#d8d0bc', 1.2); },
    torso(X) { const { p, e, shoulder, top, waist, k } = X, green = '#24462c';
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L-1 ${top + 6} Q-6 ${top + 14} -${shoulder - 3} ${top + 16} L-${shoulder - 1} ${top + 10}Z`, k);   // bare shoulder on the left
      p(`M-1 ${top + 6} Q-6 ${top + 14} -${shoulder - 3} ${top + 16}`, null, gold, 2);                                                                 // gold edge of the neckline
      e(shoulder - 2, top + 5, 3.8, 3.4, gold); e(shoulder - 2, top + 5, 1.5, 1.5, '#7a5a9a', null);
      p(`M-4 ${top + 10} Q0 ${top + 22} 5 ${top + 10}`, null, gold, 1.1);
      for (let y = top + 22; y < 68; y += 7) e(0, y, 1.3, 1.3, gold, null); },
    belt(X) { const { p, e, waist } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, gold); e(0, 79.5, 3.6, 3.6, '#7a5a9a'); },
    arm(X, side) { const { p, k } = X, back = side < 0, green = '#24462c';
      if (back) { p('M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z', k); p('M-9.6 3 Q-2 7 5 2.4 L4.6 6 Q-2 10 -9.8 7Z', gold); p('M-8.6 21 Q-2 25 4.4 21 L4 24 Q-3 28 -8.2 24Z', gold); }
      else { p('M-6 -5 Q6 -8 10 2 L13 21 Q9 29 -1 28 L-7 17Z', green); p('M-7 17 Q3 24 13 20 L12 24 Q3 31 -6.4 22Z', gold); } },
    head(X) { const { p, e } = X; p('M-3.6 -13 L0 -17 3.6 -13 0 -9Z', gold); e(0, -13, 1.3, 1.3, '#7a5a9a', null); },
  },

  // Tauri Silverbough: woodland guard, forest green cloth and brown leather
  warden: {
    shade: '#183820',
    back(X) { const { p, top } = X;
      p(`M13 ${top + 2} L24 ${top - 3} 27 ${top + 24} 17 ${top + 28}Z`, '#5a3a1e'); p(`M20 ${top} L22 ${top - 9} M24 ${top - 1} L27 ${top - 8}`, null, '#d8d0b0', 1.4); p(`M21 ${top - 9} l-2 -3 4 0Z M27 ${top - 8} l-2 -3 4 0Z`, '#8aa070', null); },   // quiver and fletching behind the shoulder
    leg(X, side) { const { p } = X; p('M-8 26 H8 L8.6 36 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 36Z', '#4a321c'); p('M-8.8 25 H8.8 V31 Q0 34 -8.8 31Z', '#2f5a34'); p('M-6 41 H5', null, '#7a5a38', 1.2); },
    skirt(X) { const { p, hip, waist, flow } = X, g = '#1f4228';
      p(`M-${waist + 1} 74 Q-${hip + 5} 90 -${hip + 8} 106 ${arc(-hip - 8, hip + 8 + flow * .3, 108, 8, 6)} Q${hip + 5} 90 ${waist + 1} 74Z`, g);
      p(`M-${hip + 7} 104 Q0 109 ${hip + 7 + flow * .3} 104`, null, '#6a4524', 2.6); },
    torso(X) { const { p, e, shoulder, top, waist } = X, leaf = '#4f8a46', lea = '#6a4524';
      p(`M-12 ${top - 2} Q0 ${top + 3} 12 ${top - 2} L11 ${top + 6} Q0 ${top + 10} -11 ${top + 6}Z`, '#14301a');                  // high hood collar
      p(`M${-shoulder - 1} ${top + 1} Q-${shoulder - 4} ${top - 5} -${shoulder - 9} ${top + 3} L-${shoulder - 9} ${top + 12} Q-${shoulder - 3} ${top + 14} -${shoulder + 1} ${top + 9}Z`, lea);   // leather pauldron
      p(`M-9 ${top + 12} Q-5 ${top + 8} 0 ${top + 13} Q-4 ${top + 18} -9 ${top + 12}Z`, leaf);                                  // leaf brooch
      p(`M0 ${top + 13} V${top + 18}`, null, '#14301a', 1);
      p(`M-${waist + 2} 70 H${waist + 2}`, null, '#14301a', 1.2); },
    belt(X) { const { p, e, waist, hip } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, '#6a4524'); p('M-3 77 H3 V82 H-3Z', '#c8a040'); p(`M${hip - 2} 79 H${hip + 7} V92 Q${hip + 2} 95 ${hip - 2} 92Z`, '#5a3a1e'); },
    arm(X, side) { const { p } = X, back = side < 0, g = '#1f4228', lea = '#6a4524';
      p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', g);
      p(back ? 'M-9.4 13 L5 12 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 12 L9.4 10 L10 18 Q7 25 0 25 L-5 18Z', lea); },   // leather bracers
    head(X) { const { p } = X; p('M-15 -6 L-26 -14 -19 3 -15 5Z', X.k, null); },
  },

  // Zevi Aetherveil: pale blue and white fantasy mage outfit (human)
  aether: {
    shade: '#d8e6f0',
    noSash: true, noScarf: true,
    back(X) { const { p, neck, flow } = X, h = X.h; p(`M-18 ${neck + 4} Q-25 ${neck + 40} -19 108 Q-6 114 0 104 Q6 114 ${20 + flow} 108 Q26 ${neck + 40} 18 ${neck + 4}Z`, h); },   // hip-length hair
    leg(X, side) { const { p } = X, blue = '#7ab8e0';
      p('M-7.6 12 H7.8 L8.2 28 5.4 43 -6.4 43 -8.2 28Z', '#fafcfe'); p('M-8 20 H8.2 V24 H-8Z', blue, null); p('M-7.4 12 Q0 15 7.8 12', null, blue, 1.4);   // thigh-high white stockings, blue bands
      p('M-7 37 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z', '#e8f0f6'); p('M-9 53 H12', null, blue, 1.5); },
    skirt(X) { const { p, e, hip, flow } = X, w = '#fafcfe', blue = '#7ab8e0';
      p(`M-${hip - 1} 84 Q-${hip + 7} 94 -${hip + 4} 102 L-3 101 Q0 98 3 101 L${hip + 4} 102 Q${hip + 7} 94 ${hip - 1} 84Z`, w);                     // short high-waisted bloomers
      p(`M-${hip + 4} 100 ${arc(-hip - 4, hip + 4, 102, 6, 3.4)}`, null, blue, 1.3);
      p(`M${hip - 4} 80 Q${hip + 4} 90 ${hip + 2 + flow * .5} 106 L${hip - 3 + flow * .5} 104 Q${hip - 5} 92 ${hip - 8} 82Z`, blue);          // sash tail
      e(-hip + 2, 88, 3, 3, gold); e(hip - 2, 90, 2.6, 2.6, gold); },
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X, blue = '#8ac8e8', w = '#fafcfe';
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 1} ${top + 12} Q0 ${top + 19} -${shoulder - 1} ${top + 12}Z`, k);   // bare shoulders, low neckline
      p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 19} ${shoulder - 1} ${top + 12} L${waist + 3} 66 Q0 69 -${waist + 3} 66Z`, blue);          // cropped off-shoulder bodice
      p(`M-4 ${top + 16} L4 ${top + 16} L3 67 L-3 67Z`, w, null);
      p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 19} ${shoulder - 1} ${top + 12}`, null, gold, 1.6); p(`M-${waist + 3} 66 Q0 69 ${waist + 3} 66`, null, gold, 1.6);
      p(`M-${waist + 3} 67 H${waist + 3} L${waist + 1} 75 H-${waist + 1}Z`, k, null); },
    belt(X) { const { p, e, waist } = X; p(`M-${waist + 2} 74 Q0 77 ${waist + 2} 74 V82 Q0 85 -${waist + 2} 82Z`, gold); p(`M-${waist + 2} 77 Q0 80 ${waist + 2} 77`, null, '#8ac8e8', 2); e(0, 79, 3.2, 3.2, '#8ac8e8', '#252c3a', 1); },
    arm(X, side) { const { p, k } = X, back = side < 0, w = '#fafcfe', blue = '#7ab8e0';
      p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k);
      p(back ? 'M-10.4 5 L5.4 4 L5 23 Q-3 28 -8.4 23Z' : 'M-5.4 4 L9 1 L10.6 17 Q7 26 0 26 L-5.4 16Z', w); p(back ? 'M-8.6 20 Q-2 24.4 4.8 20 L4.6 23 Q-3 27.6 -8.4 23Z' : 'M-4.8 17 Q2 21 10 16 L9.2 20 Q2 26 -3.6 23Z', blue); },   // long detached opera sleeves
    neck(X) { const { p, e, neck } = X; p(`M-6 ${neck + 7} Q0 ${neck + 11} 6 ${neck + 7}`, null, '#6aa8d8', 2); e(0, neck + 10, 1.8, 1.8, gold, null); },   // choker
    head(X) { const { p, e, h } = X;
      for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283; e(-14 + Math.cos(a) * 3.6, -15 + Math.sin(a) * 3.6, 2.8, 2.8, '#fdfdfd'); } e(-14, -15, 2.2, 2.2, '#f4b6cc', '#252c3a', 1);   // flower hair ornament
      p('M3 -15 Q13 -13 12 3 Q9 9 6.4 3 Q8 -5 2.4 -9Z', h); p('M5 -11 Q9 -6 8 0', null, X.hs, 1.1); },   // peek-a-boo bang over one eye
  },
};

Object.assign(COSTUMES, WANDERERS, SWIM);   // v0.40.9.7.1: silverknight, ranger, lantern, pasture, hexweave, inkcoat, hearthhide, sunscale

// ---------- v9 custom outfits: any outfit from a small spec, or from a written description ----------
const mixc = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const CUSTOM_OPTIONS = {
  top: ['tunic', 'corset', 'bodice', 'robe'], shoulders: ['covered', 'bare', 'one'], sleeves: ['none', 'short', 'long', 'detached'],
  skirt: ['none', 'mini', 'overskirt', 'bloomers', 'tunic', 'long'], legs: ['none', 'stockings', 'thighhigh'], boots: ['none', 'short', 'tall'], cloak: ['none', 'short', 'long'],
  extras: ['ribbon', 'flower', 'choker', 'pendant', 'circlet', 'bracers', 'armlets', 'buckler', 'pauldron', 'quiver', 'ruffles', 'gems', 'ninjabelt', 'bandages', 'insectmark', 'headband', 'obi', 'mesh'],
};
const COLOR_PARTS = ['top', 'skirt', 'legs', 'boots', 'cloak', 'sleeves', 'trim'];
const hexOk = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
export const DEFAULT_CUSTOM = { top: 'tunic', shoulders: 'covered', sleeves: 'long', skirt: 'tunic', legs: 'none', boots: 'short', cloak: 'none', extras: [], col: { top: '#597f70', skirt: '#597f70', legs: '#597f70', boots: '#5a3a22', cloak: '#2a4a32', sleeves: '#597f70', trim: '#e0b43c' } };
export function cleanCostume(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}, c = { ...DEFAULT_CUSTOM, col: { ...DEFAULT_CUSTOM.col } };
  for (const [k, vals] of Object.entries(CUSTOM_OPTIONS)) if (k !== 'extras' && vals.includes(o[k])) c[k] = o[k];
  c.extras = Array.isArray(o.extras) ? [...new Set(o.extras.filter(x => CUSTOM_OPTIONS.extras.includes(x)))] : [];
  for (const k of COLOR_PARTS) if (hexOk(o.col?.[k])) c.col[k] = o.col[k];
  return c;
}
const COLORS = { red: '#b8282a', crimson: '#9a1f2a', scarlet: '#c8322a', white: '#f8f4ec', ivory: '#f4efe0', cream: '#f1ede2', black: '#1c1c24', gold: '#e0b43c', golden: '#e0b43c', yellow: '#e8d050', blue: '#3a6ab8', 'light blue': '#8ac8e8', 'pale blue': '#a8d4ee', 'sky blue': '#8ac8e8', 'dark blue': '#243a6a', navy: '#243a6a', teal: '#2a9a98', green: '#3a7a3a', 'dark green': '#1f4228', 'forest green': '#1f4228', 'light green': '#8ac07a', brown: '#6a4524', 'dark brown': '#4a321c', tan: '#b89868', purple: '#6a4a9a', violet: '#7a5aa8', lavender: '#b8a4d8', pink: '#e08aa8', orange: '#d8782a', silver: '#b4bcc8', grey: '#808894', gray: '#808894' };
const COLOR_RE = new RegExp('\\b(' + Object.keys(COLORS).sort((a, b) => b.length - a.length).join('|') + ')\\b', 'g');
const PART_WORDS = [['top', /corset|bodice|top|tunic|shirt|vest|robe|gown|dress|bustier/], ['skirt', /skirt|bloomer|shorts|kilt/], ['legs', /stocking|thigh[- ]?high|socks|leggings|tights|trousers|pants/], ['boots', /boots?|shoes|sandals/], ['cloak', /cloak|cape|mantle/], ['sleeves', /sleeves?|gloves/], ['trim', /trim|ornaments?|bands?|straps?|edging|embroidery|detail/]];
export function parseOutfit(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9,;.\- ]/g, ' ') + ' ', has = re => re.test(t), c = cleanCostume({});
  c.top = has(/corset|bustier/) ? 'corset' : has(/crop|bodice|strapless|cropped/) ? 'bodice' : has(/\brobe\b|\bgown\b|\bdress\b/) ? 'robe' : 'tunic';
  c.shoulders = has(/(one|single)[- ]shoulder/) ? 'one' : has(/bare shoulders|exposed shoulders|off[- ]the[- ]shoulder|strapless|shoulders? (bare|exposed)/) || c.top === 'corset' || c.top === 'bodice' ? 'bare' : 'covered';
  c.sleeves = has(/sleeveless|no sleeves|strapless/) && !has(/detached|opera/) ? 'none' : has(/detached|opera/) ? 'detached' : has(/short sleeve/) ? 'short' : has(/sleeve|gloves/) ? 'long' : (c.top === 'corset' || c.top === 'bodice') ? 'none' : 'long';
  const longSkirt = has(/long (skirt|dress|robe|gown)|floor[- ]length|\bgown\b/);
  c.skirt = has(/overskirt|open[- ]front|frilly skirt|frilled skirt/) ? 'overskirt' : has(/bloomer|puffy shorts/) ? 'bloomers' : has(/\bmini\b|short skirt|miniskirt/) ? 'mini' : longSkirt ? 'long' : has(/no skirt|trousers|pants|leggings/) ? 'none' : has(/shorts/) ? 'bloomers' : (c.top === 'corset' || c.top === 'bodice') ? 'mini' : 'tunic';
  c.legs = has(/thigh[- ]?high[a-z ]{0,10}(stocking|sock)|thigh[- ]?highs|over[- ]the[- ]knee/) ? 'thighhigh' : has(/stocking|\bsocks\b|tights/) ? 'stockings' : 'none';
  c.boots = has(/(tall|thigh[- ]high|knee[- ]high|high)[a-z ]{0,12}boots/) ? 'tall' : has(/barefoot|sandals/) ? 'none' : has(/boots/) ? 'short' : 'short';
  c.cloak = has(/(large|long|big|great|heavy)[a-z ]{0,14}(cloak|cape|mantle|robe)|\b(cloak|cape)\b/) ? (has(/large|long|big|great|heavy/) ? 'long' : 'short') : 'none';
  const E = { ribbon: /ribbon|bow\b/, flower: /flower|blossom/, choker: /choker|collar/, pendant: /pendant|necklace|amulet/, circlet: /circlet|tiara|crown|headband/, bracers: /bracer/, armlets: /arm ?(band|strap)|armlet|bangle|forearm/, buckler: /buckler|small shield|round shield/, pauldron: /pauldron|shoulder guard/, quiver: /quiver/, ruffles: /ruffle|frill/, gems: /gem|jewel|ornament/ };
  c.extras = Object.entries(E).filter(([, re]) => re.test(t)).map(([k]) => k);
  // colors: a clause (split on , ; . "with" "under" "over") gives its first color to the first part it names
  const all = [], got = new Set(), clauses = t.split(/[,;.]| with | under | over | beneath | layered | and (?=a |an |the |tall |long |short )/);
  for (const cl of clauses) { const cols = [...cl.matchAll(COLOR_RE)].map(m => COLORS[m[1]]); if (!cols.length) continue; all.push(...cols);
    const part = PART_WORDS.find(([, re]) => re.test(cl)); if (part) { c.col[part[0]] = cols[0]; got.add(part[0]); } }
  COLOR_RE.lastIndex = 0;
  if (!got.has('top')) c.col.top = all[0] || c.col.top;
  if (!got.has('skirt')) c.col.skirt = c.col.top;
  if (!got.has('legs')) c.col.legs = c.legs === 'none' ? c.col.skirt : '#f8f4ec';
  if (!got.has('sleeves')) c.col.sleeves = c.sleeves === 'detached' ? '#f8f4ec' : c.col.top;
  if (!got.has('cloak')) c.col.cloak = mixc(c.col.top, '#102018', .55);
  if (!got.has('trim')) c.col.trim = /gold/.test(t) ? '#e0b43c' : (all.find(x => x !== c.col.top) || '#e0b43c');
  return c;
}
export function describeCostume(c) { const x = cleanCostume(c); return `${x.top} · shoulders ${x.shoulders} · sleeves ${x.sleeves} · skirt ${x.skirt} · legs ${x.legs} · boots ${x.boots} · cloak ${x.cloak}` + (x.extras.length ? ' · ' + x.extras.join(', ') : ''); }

const cache = new Map();
export function getCostume(r) { if (r.outfit !== 'custom') return COSTUMES[r.outfit]; const key = JSON.stringify(r.costume || {}); if (!cache.has(key)) cache.set(key, makeCostume(cleanCostume(r.costume))); return cache.get(key); }
export function makeCostume(c) {
  const col = c.col, trim = col.trim, ex = x => c.extras.includes(x), bare = c.shoulders !== 'covered', skinArms = c.sleeves === 'none';
  const arc2 = (x0, x1, y, n, up) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` Q${x0 + w * (i + .5)} ${y + up} ${x0 + w * (i + 1)} ${y}`; return d; };
  const H = {
    shade: mixc(col.top, '#263042', .18),
    back(X) { const { p, top, flow, neck } = X;
      if (c.cloak !== 'none') { const L = c.cloak === 'long' ? 128 : 104, W = c.cloak === 'long' ? 30 : 24; p(`M-17 ${top} Q-${W + 1} 76 ${-W + flow} ${L} Q-12 ${L - 5} 0 ${L + 3} Q12 ${L - 5} ${W + flow} ${L} Q${W - 3} 74 17 ${top}Z`, col.cloak); p(`M-3 ${top + 10} Q-4 90 0 ${L} Q10 ${L - 5} ${W + flow} ${L} Q${W - 6} 80 12 ${top + 8}Z`, mixc(col.cloak, '#000000', .3), null); p(`M${-W + flow} ${L - 2} Q-12 ${L - 7} 0 ${L + 1} Q12 ${L - 7} ${W + flow} ${L - 2}`, null, trim, 1.5); }
      if (ex('quiver')) { p(`M13 ${top + 2} L24 ${top - 3} 27 ${top + 24} 17 ${top + 28}Z`, '#5a3a1e'); p(`M20 ${top} L22 ${top - 9} M24 ${top - 1} L27 ${top - 8}`, null, '#d8d0b0', 1.4); } },
    leg(X) { const { p } = X;
      if (c.legs !== 'none') { const y0 = c.legs === 'thighhigh' ? 12 : 16; p(`M-7.6 ${y0} H7.8 L8.2 28 5.4 43 -6.4 43 -8.2 28Z`, col.legs); p(`M-8 ${y0 + 8} H8.2 V${y0 + 12} H-8Z`, trim, null);
        if (ex('mesh')) { p(`M-8 ${y0 + 12} H8.2 V${y0 + 22} H-8Z`, '#26262f', null); for (let x = -8; x < 8; x += 3.2) p(`M${x} ${y0 + 12} l3.2 5 M${x} ${y0 + 17} l3.2 -5 M${x} ${y0 + 17} l3.2 5 M${x} ${y0 + 22} l3.2 -5`, null, '#9a9aa8', .6); } }
      if (c.boots !== 'none') { const y0 = c.boots === 'tall' ? 27 : 42; p(`M-8 ${y0} H8 L8.6 ${Math.max(y0 + 6, 36)} 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 ${Math.max(y0 + 6, 36)}Z`, col.boots); if (c.boots === 'tall') p('M-8.2 27 H8.2 V31 H-8.2Z', mixc(col.boots, '#ffffff', .22), null); }
      else p('M-7 40 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z', X.k); },
    skirt(X) { const { p, hip, waist, flow } = X, k = c.skirt, sc = col.skirt;
      if (k === 'none') return;
      const hem = { mini: 98, bloomers: 100, overskirt: 104, tunic: 108, long: 122 }[k], sp = { mini: 4, bloomers: 5, overskirt: 8, tunic: 8, long: 16 }[k];
      if (k === 'overskirt') p(`M-${hip - 1} 86 Q0 91 ${hip - 1} 86 L${hip} 101 Q0 104 -${hip} 101Z`, '#17171e');
      if (k === 'bloomers') p(`M-${hip - 1} 84 Q-${hip + 6} 94 -${hip + 3} 102 L-3 101 Q0 98 3 101 L${hip + 3} 102 Q${hip + 6} 94 ${hip - 1} 84Z`, sc);
      else if (k === 'overskirt') { p(`M-${waist + 1} 75 Q-${hip + 3} 86 -${hip + sp} ${hem}${arc2(-hip - sp, -3, hem, 3, 3.6)} Q-7 90 -6 77Z`, sc); p(`M${waist + 1} 75 Q${hip + 3} 86 ${hip + sp + flow * .3} ${hem} Q${hip - 2} ${hem + 4} ${hip - 6} ${hem} Q${hip - 4} 90 6 77Z`, sc); }
      else p(`M-${waist + 1} 74 Q-${hip + 5} 90 -${hip + sp} ${hem} Q0 ${hem + 5} ${hip + sp + flow * .3} ${hem} Q${hip + 5} 90 ${waist + 1} 74Z`, sc);
      if (k !== 'overskirt') p(`M-${hip + sp - 1} ${hem - 4} Q0 ${hem + 1} ${hip + sp - 1 + flow * .3} ${hem - 4}`, null, trim, 2.2);
      if (ex('ruffles')) for (let j = 0; j < 7; j++) X.e(-hip - sp + 4 + j * ((hip + sp) * 2 - 8) / 6, hem + 1, 3.6, 3.2, sc);
      if (ex('gems') && k !== 'bloomers') for (let j = 0; j < 5; j++) p(`M${-12 + j * 6} ${hem - 8} l1.6 2.4 -1.6 2.4 -1.6 -2.4Z`, trim, null); },
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X, strapless = c.top === 'corset' || c.top === 'bodice';
      if (bare) { const left = c.shoulders === 'one';
        p(left ? `M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L-1 ${top + 6} Q-6 ${top + 14} -${shoulder - 3} ${top + 16} L-${shoulder - 1} ${top + 10}Z` : `M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 1} ${top + 12} Q0 ${top + 17} -${shoulder - 1} ${top + 12}Z`, k);
        if (left) p(`M-1 ${top + 6} Q-6 ${top + 14} -${shoulder - 3} ${top + 16}`, null, trim, 2); }
      if (strapless) { p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 17} ${shoulder - 1} ${top + 12} L${waist + 4} 67 Q0 70 -${waist + 4} 67Z`, col.top); p(`M-4 ${top + 14} L4 ${top + 14} L3 68 L-3 68Z`, mixc(col.top, '#ffffff', .75), null); p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 17} ${shoulder - 1} ${top + 12}`, null, trim, 1.4); p(`M-${waist + 3} 68 H${waist + 3} L${waist + 1} 75 H-${waist + 1}Z`, k, null); }
      else if (c.top === 'tunic' || c.top === 'robe') { p(`M-5 ${top + 2} Q0 ${top + 14} 5 ${top + 2}`, null, trim, 1.4); if (c.top === 'robe') p(`M-3 ${top + 10} L0 76 3 ${top + 10}`, null, trim, 1); }
      if (ex('pauldron')) p(`M${-shoulder - 1} ${top + 1} Q-${shoulder - 4} ${top - 5} -${shoulder - 9} ${top + 3} L-${shoulder - 9} ${top + 12} Q-${shoulder - 3} ${top + 14} -${shoulder + 1} ${top + 9}Z`, '#6a4524');
      if (ex('mesh')) { p(`M-7.4 ${top + 2} Q0 ${top + 7} 7.4 ${top + 2} L5.2 ${top + 13} Q0 ${top + 16} -5.2 ${top + 13}Z`, '#26262f', null); for (let x = -6; x <= 4; x += 3) p(`M${x} ${top + 3.6} l3 4.6 M${x} ${top + 8.4} l3 -4.6 M${x + .5} ${top + 8.6} l3 4.4 M${x + .5} ${top + 13} l3 -4.4`, null, '#9a9aa8', .6); }
      if (ex('insectmark')) { e(0, top + 15, 2.2, 2.8, trim, null); p(`M-3.6 ${top + 12.6} L3.6 ${top + 17.4} M3.6 ${top + 12.6} L-3.6 ${top + 17.4} M-1 ${top + 11.5} L-2.4 ${top + 9.4} M1 ${top + 11.5} L2.4 ${top + 9.4}`, null, trim, .9); }
      if (ex('gems')) e(0, top + 15, 2.4, 2.4, trim, '#252c3a', 1); },
    belt(X) { const { p, e, waist, hip } = X;
      if (ex('obi')) { const ob = col.cloak; p(`M-${waist + 3} 70 Q0 73 ${waist + 3} 70 V81 Q0 84 -${waist + 3} 81Z`, ob); p(`M-${waist + 3} 72.5 Q0 75.5 ${waist + 3} 72.5 M-${waist + 3} 78 Q0 81 ${waist + 3} 78`, null, mixc(ob, '#ffffff', .2), .8); p('M-7 74 L-14 70 L-13 80 Z', mixc(ob, '#000000', .15)); p('M-7 74 L-14 78 L-12 84 Z', ob); e(-7, 75, 2.6, 2.6, mixc(ob, '#ffffff', .12), null); return; }
      if (ex('ninjabelt')) { p(`M-${waist + 1} 76 Q0 79 ${waist + 1} 76 V79.4 Q0 82.4 -${waist + 1} 79.4Z`, trim); p('M5 78 h8 v8 h-8Z', mixc(col.top, '#000000', .38)); p('M5 78 h8', null, trim, 1.2); p(`M-${waist + 1} 76 L${waist + 1} 79`, null, mixc(trim, '#000000', .35), .8); e(-2, 78.4, 1.6, 1.6, mixc(trim, '#ffffff', .4), null); return; }
      p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, trim); e(0, 79.5, 3.2, 3.2, col.top === trim ? '#7a5a9a' : col.top, '#252c3a', 1);
      if (ex('buckler')) { e(-hip - 3, 90, 8.6, 8.6, '#aab6c4'); e(-hip - 3, 90, 5.2, 5.2, '#d4dce6', '#252c3a', 1.1); e(-hip - 3, 90, 1.9, 1.9, trim, null); } },
    arm(X, side) { const { p, k } = X, back = side < 0, A = back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', one = c.shoulders === 'one' && back;
      if (skinArms || bare && c.sleeves !== 'long' || one) p(A, k);
      if (!one) { const sc = col.sleeves;
        if (c.sleeves === 'long') { p(back ? 'M-10.4 3 L5.4 2 L5 23 Q-3 28 -8.4 23Z' : 'M-5.4 2 L9 -1 L10.6 17 Q7 26 0 26 L-5.4 16Z', sc); p(back ? 'M-8.6 19 Q-2 23.4 4.8 19 L4.6 22 Q-3 26.6 -8.4 22Z' : 'M-4.8 16 Q2 20 10 15 L9.2 19 Q2 25 -3.6 22Z', trim); }
        else if (c.sleeves === 'detached') { p(back ? 'M-10.4 5 L5.4 4 L5 23 Q-3 28 -8.4 23Z' : 'M-5.4 4 L9 1 L10.6 17 Q7 26 0 26 L-5.4 16Z', sc); p(back ? 'M-8.6 20 Q-2 24.4 4.8 20 L4.6 23 Q-3 27.6 -8.4 23Z' : 'M-4.8 17 Q2 21 10 16 L9.2 20 Q2 26 -3.6 23Z', trim); }
        else if (c.sleeves === 'short') p(back ? 'M-10.4 -2 L5.4 -3 L5 10 Q-3 14 -9 10Z' : 'M-5.4 -3 L9 -6 L10 6 Q4 12 -4 8Z', sc); }
      if (ex('bandages')) for (const y of [13, 16.4, 19.8]) p(back ? `M-8.8 ${y} Q-2 ${y + 1.6} 4.2 ${y - .6}` : `M-4.4 ${y} Q2 ${y + 1.4} 9 ${y - 2.2}`, null, '#ece8dc', 1.3);
      if (ex('armlets')) p(back ? 'M-9.6 3 Q-2 7 5 2.4 L4.6 6 Q-2 10 -9.8 7Z' : 'M-5 3 Q3 6 9 1 L9.6 4.6 Q3 10 -5 7Z', trim);
      if (ex('bracers') && c.sleeves !== 'long') p(back ? 'M-9.4 13 L5 12 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 12 L9.4 10 L10 18 Q7 25 0 25 L-5 18Z', '#6a4524'); },
    neck(X) { const { p, e, neck, top } = X; if (ex('choker')) { p(`M-6 ${neck + 7} Q0 ${neck + 11} 6 ${neck + 7}`, null, mixc(col.top, '#4a78a8', .4), 2); e(0, neck + 10, 1.8, 1.8, trim, null); } if (ex('pendant')) { p(`M-6 ${neck + 2} Q0 ${top + 12} 6 ${neck + 2}`, null, trim, 1.1); e(0, top + 11, 2.4, 2.4, mixc(col.top, '#c8323a', .6), '#252c3a', 1); } },
    head(X) { const { p, e } = X;
      if (ex('headband')) { p('M-16.4 -13 Q0 -19 16.4 -13 L16.4 -9 Q0 -14.6 -16.4 -9Z', mixc(trim, '#000000', .12)); p('M-5.4 -15.6 H5.4 V-9.6 H-5.4Z', '#c8ccd8'); p('M-5.4 -15.6 H5.4 V-9.6 H-5.4Z', null, '#7a8296', .8); p('M-2.4 -12.6 H2.4', null, '#7a8296', 1); }
      if (ex('ribbon')) { p('M5 -24 L16 -29 14 -20Z', trim); p('M5 -24 L-5 -29 -3 -20Z', trim); e(5, -24, 2.6, 2.6, mixc(trim, '#000000', .25)); }
      if (ex('flower')) { for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283; e(-14 + Math.cos(a) * 3.6, -15 + Math.sin(a) * 3.6, 2.8, 2.8, '#fdfdfd'); } e(-14, -15, 2.2, 2.2, '#f4b6cc', '#252c3a', 1); }
      if (ex('circlet')) { p('M-15 -10 Q0 -15 15 -10 L3 -11 0 -7 -3 -11Z', trim); e(0, -11, 1.4, 1.4, mixc(col.top, '#7a5aa8', .5), null); } },
  };
  return H;
}
