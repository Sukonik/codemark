// v0.42.1 Wardrobe outfits for the V9 engine (DRAFT art, drawn in code): swimwear (swim_onepiece, swim_twopiece, swim_sport, swim_trunks, swim_board),
// sleepwear (night_sleep) and court formal wear (formal: a gown on feminine bodies, a suit on masculine ones). Colors come from the recipe: primary is the main color, accent the trim.
const arc = (x0, x1, y, n, up) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` Q${x0 + w * (i + .5)} ${y + up} ${x0 + w * (i + 1)} ${y}`; return d; };
const LEG = 'M-7 -5 H7 L8 25 5 43 -6 43 -8 24Z', FOOT = 'M-7 40 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z';
const bareLeg = X => { const { p, k } = X; p(LEG, k); p(FOOT, k); p('M-4 14 Q0 17 4 14', null, X.ks, 1); };   // bare legs and feet
const skinTorso = (X, to = 80) => { const { p, shoulder, top, waist, k } = X; p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 1} ${to} L-${waist + 1} ${to}Z`, k); };
const bareArm = (X, side) => { const { p, k } = X, back = side < 0; p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k); };
export const SWIM = {
  swim_onepiece: {   // a sporty one-piece with a halter neck, bare shoulders and arms, a high-cut hip
    shade: '#cbd8e0', noSash: true, noScarf: true,
    leg(X) { bareLeg(X); },
    torso(X) { const { p, shoulder, top, waist, hip, base, t, ks } = X; skinTorso(X, 86);
      p(`M-11 ${top + 8} Q0 ${top + 20} 11 ${top + 8} L${waist + 3} 78 Q0 82 -${waist + 3} 78Z`, base);                                              // the suit body
      p(`M-9 ${top + 9} L-5 ${top} M9 ${top + 9} L5 ${top}`, null, base, 2.6);                                                                     // halter straps
      p(`M-${waist + 3} 70 Q0 73 ${waist + 3} 70`, null, t, 2.2); p(`M-3 ${top + 14} Q0 ${top + 17} 3 ${top + 14}`, null, t, 1.2);               // accent band and neckline trim
      p(`M-${waist + 3} 78 Q0 82 ${waist + 3} 78 L${hip - 4} 94 Q0 101 -${hip - 4} 94Z`, base); },
    belt(X) { const { p, hip, k, base } = X; p(`M-${X.waist + 1} 75 Q0 78 ${X.waist + 1} 75 V83 Q0 86 -${X.waist + 1} 83Z`, X.base); p(`M-${hip + 2} 86 L-${hip - 3} 95 L-${hip + 2} 100Z M${hip + 2} 86 L${hip - 3} 95 L${hip + 2} 100Z`, k, null); p(`M-${hip - 5} 99 Q0 104 ${hip - 5} 99`, null, X.t, 1.4); },
    arm(X, side) { bareArm(X, side); },
    head(X) { const { p, t } = X; p('M-9 -22 Q0 -26 9 -22', null, t, 0); },
  },
  swim_twopiece: {   // an athletic two-piece, tasteful and sporty: a bandeau top and fitted bottoms, a visible waist
    shade: '#cbd8e0', noSash: true, noScarf: true,
    leg(X) { bareLeg(X); },
    torso(X) { const { p, shoulder, top, waist, base, t } = X; skinTorso(X, 86);
      p(`M-${shoulder - 4} ${top + 9} Q0 ${top + 6} ${shoulder - 4} ${top + 9} L${waist + 4} ${top + 22} Q0 ${top + 26} -${waist + 4} ${top + 22}Z`, base);       // bandeau top
      p(`M-${shoulder - 4} ${top + 15} Q0 ${top + 12} ${shoulder - 4} ${top + 15}`, null, t, 1.6); },
    belt(X) { const { p, hip, waist, k, base, t } = X; p(`M-${X.waist + 1} 75 Q0 78 ${X.waist + 1} 75 V83 Q0 86 -${X.waist + 1} 83Z`, X.base); 
      p(`M-${hip + 3} 80 L${hip + 3} 80 L${hip + 2} 100 L-${hip + 2} 100Z`, k, null);                                                              // skin over the hips
      p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80 L${hip + 1} 90 L${hip - 4} 99 Q0 103 -${hip - 4} 99 L-${hip + 1} 90Z`, base);                       // fitted bottoms
      p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80`, null, t, 1.8); },
    arm(X, side) { bareArm(X, side); },
  },
  swim_sport: {   // a short-sleeved rash top and fitted board shorts, for anyone
    shade: '#cbd8e0', noSash: true, noScarf: true,
    leg(X) { bareLeg(X); const { p, base, t } = X; p('M-8 -5 H8 L9 17 -9 17Z', base); p('M-9 15 H9', null, t, 1.4); },
    torso(X) { const { p, shoulder, top, waist, base, t } = X;
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 80 L-${waist + 3} 80Z`, base);
      p(`M-${shoulder} ${top + 2} Q-${shoulder + 1} ${top + 8} -${shoulder - 1} ${top + 12}`, null, t, 1.6); p(`M-8 ${top + 8} Q0 ${top + 14} 8 ${top + 8}`, null, t, 1.4); p('M0 ' + (top + 14) + ' V76', null, t, 1); },
    belt(X) { const { p, hip, waist, base, t } = X; p(`M-${waist + 3} 78 Q0 82 ${waist + 3} 78 L${hip + 3} 100 L-${hip + 3} 100Z`, base); p(`M-${hip + 3} 98 Q0 103 ${hip + 3} 98`, null, t, 1.8); },
    arm(X, side) { const { p, k, base } = X, back = side < 0; p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k); p(back ? 'M-10.4 -3 L5.4 -4 L5 11 Q-3 15 -9 11Z' : 'M-5.4 -4 L9 -7 L10 8 Q4 13 -4 9Z', base); },
  },
  swim_trunks: {   // swim trunks and a bare chest
    shade: '#cbd8e0', noSash: true, noScarf: true,
    leg(X) { bareLeg(X); const { p, base } = X; p('M-8 -5 H8 L9 13 -9 13Z', base); },
    torso(X) { const { p, shoulder, top, waist, ks } = X; skinTorso(X, 82); p(`M-8 ${top + 8} Q-3 ${top + 12} 0 ${top + 9} Q3 ${top + 12} 8 ${top + 8}`, null, ks, 1.2); p('M0 ' + (top + 15) + ' V66', null, ks, .8); },
    belt(X) { const { p, hip, waist, base, t } = X; p(`M-${waist + 2} 76 Q0 80 ${waist + 2} 76 L${hip + 2} 99 L-${hip + 2} 99Z`, base); p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78`, null, t, 2); p('M-2 80 L-3 86 M2 80 L3 86', null, t, 1); },
    arm(X, side) { bareArm(X, side); },
  },
  swim_board: {   // long board shorts and a loose open shirt
    shade: '#cbd8e0', noSash: true, noScarf: true,
    leg(X) { bareLeg(X); const { p, base, t } = X; p('M-8.4 -5 H8.4 L9.6 24 -9.6 24Z', base); p('M-9.4 21 H9.4', null, t, 1.6); },
    torso(X) { const { p, shoulder, top, waist, k, ks, base, t } = X; skinTorso(X, 80);
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -8 ${top} L-4 ${top + 4} L-5 78 L-${waist + 4} 78Z`, t); p(`M${shoulder} ${top + 2} Q13 ${top - 3} 8 ${top} L4 ${top + 4} L5 78 L${waist + 4} 78Z`, t);      // an open shirt over a bare chest
      p('M-4 ' + (top + 4) + ' L-5 78 M4 ' + (top + 4) + ' L5 78', null, X.s, 1); },
    belt(X) { const { p, hip, waist, base, t } = X; p(`M-${waist + 2} 76 Q0 80 ${waist + 2} 76 L${hip + 3} 101 L-${hip + 3} 101Z`, base); p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78`, null, t, 2); },
    arm(X, side) { const { p, k, t } = X, back = side < 0; p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k); p(back ? 'M-10.4 -3 L5.4 -4 L5 13 Q-3 17 -9 13Z' : 'M-5.4 -4 L9 -7 L10 11 Q4 16 -4 12Z', t); },
  },
  night_sleep: {   // soft button pajamas with long sleeves and a small nightcap
    shade: '#c8c8e0', noSash: true,
    leg(X) { const { p, base, t, k } = X; p(FOOT, k); p('M-7.6 -5 H7.8 L8.4 38 -8.4 38Z', base); p('M-8.4 35 H8.4', null, t, 2); },
    torso(X) { const { p, e, shoulder, top, waist, base, t } = X; p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 4} 82 L-${waist + 4} 82Z`, base);
      p(`M-6 ${top} L0 ${top + 9} 6 ${top}`, null, t, 1.8); for (let y = top + 12; y < 76; y += 9) e(0, y, 1.5, 1.5, t, null); p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80`, null, t, 1.6);
      for (let j = 0; j < 4; j++) p(`M${-12 + j * 8} ${top + 18 + (j % 2) * 8} l1.6 -2.6 1.6 2.6 -1.6 2.6Z`, t, null); },   // little stars
    arm(X, side) { const { p, base, t } = X, back = side < 0; p(back ? 'M-10.4 -3 L5.4 -4 L5 24 Q-3 29 -8.4 24Z' : 'M-5.4 -4 L9 -7 L10.6 17 Q7 26 0 26 L-5.4 16Z', base); p(back ? 'M-8.6 21 Q-2 25 4.8 21' : 'M-4.8 18 Q2 22 10 17', null, t, 1.6); },
    head(X) { const { p, e, t, base } = X; p('M-14 -13 Q-4 -30 16 -22 Q14 -26 22 -30 L18 -14 Q2 -10 -14 -13Z', base); p('M-14 -13 Q2 -10 18 -14', null, t, 2.4); e(22, -30, 3.2, 3.2, t); },
  },
  formal: {   // a court gown (feminine bodies) or a court suit (masculine bodies): same colors, different cut
    shade: '#d8d0c8',
    back(X) { const { p, top, flow, fe, t } = X; if (fe) p(`M-14 ${top} Q-22 90 ${-24 + flow} 128 Q0 134 ${24 + flow} 128 Q22 90 14 ${top}Z`, X.s); else p(`M-12 ${top} L-16 100 L-6 106 L0 96 6 106 16 100 12 ${top}Z`, X.s); },
    leg(X) { const { p, fe, base } = X; if (fe) { p('M-7 40 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z', '#2a2a36'); } else { p('M-7.6 -5 H7.8 L8.4 36 -8.4 36Z', '#22222c'); p('M-7 37 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z', '#14141a'); } },
    skirt(X) { const { p, hip, waist, flow, base, t, fe } = X; if (!fe) return;
      p(`M-${waist + 1} 74 Q-${hip + 8} 98 -${hip + 20} 124${arc(-hip - 20, hip + 20 + flow * .4, 126, 6, 5)} Q${hip + 8} 98 ${waist + 1} 74Z`, base); p(`M-${hip + 18} 122${arc(-hip - 18, hip + 18 + flow * .4, 124, 6, 4)}`, null, t, 2.4); p('M0 80 Q-3 104 -8 124 M0 80 Q3 104 8 124', null, X.s, 1); },
    torso(X) { const { p, e, shoulder, top, waist, base, t, fe, k, ks } = X;
      if (fe) { p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 1} ${top + 11} Q0 ${top + 19} -${shoulder - 1} ${top + 11}Z`, k);
        p(`M-${shoulder - 1} ${top + 11} Q0 ${top + 19} ${shoulder - 1} ${top + 11} L${waist + 3} 76 Q0 80 -${waist + 3} 76Z`, base); p(`M-${shoulder - 1} ${top + 11} Q-4 ${top + 14} 0 ${top + 20} Q4 ${top + 14} ${shoulder - 1} ${top + 11}`, null, t, 1.6); e(0, top + 21, 2.6, 2.6, t, '#252c3a', 1); }
      else { p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 5} 82 L-${waist + 5} 82Z`, base);
        p(`M-6 ${top} L0 ${top + 22} 6 ${top} L3 ${top + 4} 0 ${top + 12} -3 ${top + 4}Z`, '#f6f2ea'); p(`M-2.2 ${top + 4} L0 ${top + 16} 2.2 ${top + 4}Z`, t); p(`M-9 ${top + 3} L-3 ${top + 21} L-12 ${top + 22}Z M9 ${top + 3} L3 ${top + 21} L12 ${top + 22}Z`, X.s);
        for (let y = top + 26; y < 78; y += 9) e(0, y, 1.5, 1.5, t, null); p(`M-${waist + 5} 80 L${waist + 5} 80`, null, t, 1.6); } },
    belt(X) { const { p, waist, t, fe } = X; if (fe) { p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V80 Q0 83 -${waist + 1} 80Z`, t); } },
    arm(X, side) { const { p, k, base, t, fe } = X, back = side < 0; if (fe) { p(back ? 'M-9.6 6 L5 5 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 5 L9.4 3 L10 18 Q7 25 0 25 L-5 18Z', '#f6f2ea'); p(back ? 'M-8.6 14 Q-2 18 4.6 14' : 'M-4 14 Q2 18 9 13', null, t, 1.2); }   // long evening gloves
      else { p(back ? 'M-10.4 -3 L5.4 -4 L5 23 Q-3 28 -8.4 23Z' : 'M-5.4 -4 L9 -7 L10.6 17 Q7 25 0 25 L-5.4 16Z', base); p(back ? 'M-8.6 20 Q-2 24 4.8 20' : 'M-4.8 17 Q2 21 10 16', null, '#f6f2ea', 2.2); } },
    head(X) { const { p, e, t, fe } = X; if (fe) { p('M-12 -14 L-8 -22 -3 -16 0 -25 3 -16 8 -22 12 -14Z', t); e(0, -18, 1.6, 1.6, '#fff', null); } },
  },
};

// ---------- v0.42.1 more swimwear: a small generator so every cut is its own V9 costume (six more for each body type) ----------
const baseHooks = { shade: '#cbd8e0', noSash: true, noScarf: true };
function swimCut(o) {   // o: top, bottom, legs (extra leg cover), arms ('bare' | 'short' | 'long'), cover (a wrap or an open shirt)
  return { ...baseHooks,
    leg(X) { bareLeg(X); const { p, base, t } = X;
      if (o.legs === 'jammer') { p('M-8.4 -5 H8.4 L9.2 30 -9.2 30Z', base); p('M-9.2 27 H9.2', null, t, 1.6); }
      if (o.legs === 'shorty') { p('M-8.2 -5 H8.2 L9 17 -9 17Z', base); p('M-9 15 H9', null, t, 1.4); }
      if (o.legs === 'cargo') { p('M-8.6 -5 H8.6 L9.6 21 -9.6 21Z', base); p('M-9.6 19 H9.6', null, t, 1.6); p('M3 6 H8 V12 H3Z', null, t, 1); } },
    torso(X) { const { p, e, shoulder, top, waist, hip, base, t, k, ks } = X; skinTorso(X, 86);
      const strapless = (y0, y1) => p(`M-${shoulder - 4} ${y0} Q0 ${y0 - 3} ${shoulder - 4} ${y0} L${waist + 4} ${y1} Q0 ${y1 + 4} -${waist + 4} ${y1}Z`, base);
      switch (o.top) {
        case 'halter': p(`M-8 ${top + 10} L-1 ${top + 11} L-5 ${top + 21}Z M8 ${top + 10} L1 ${top + 11} L5 ${top + 21}Z`, base); p(`M-8 ${top + 10} L-3 ${top} M8 ${top + 10} L3 ${top}`, null, base, 1.8); p(`M-5 ${top + 21} H5`, null, t, 1.4); break;
        case 'retro': p(`M-10 ${top + 3} Q0 ${top + 9} 10 ${top + 3} L${waist + 3} 80 Q0 84 -${waist + 3} 80Z`, base); p(`M-10 ${top + 3} Q0 ${top + 9} 10 ${top + 3}`, null, t, 2); p(`M0 ${top + 12} V76`, null, t, 1); break;
        case 'racer': p(`M-10 ${top + 2} L-4 ${top + 2} L-2 ${top + 14} L${waist + 3} 80 Q0 84 -${waist + 3} 80Z M10 ${top + 2} L4 ${top + 2} L2 ${top + 14} L-${waist + 3} 80Q0 84 ${waist + 3} 80Z`, base); p(`M-${waist + 3} 70 Q0 73 ${waist + 3} 70`, null, t, 2); break;
        case 'ruffle': strapless(top + 9, top + 22); for (let j = 0; j < 5; j++) e(-9 + j * 4.5, top + 9, 3.2, 2.8, base); p(`M-${shoulder - 4} ${top + 17} Q0 ${top + 14} ${shoulder - 4} ${top + 17}`, null, t, 1.4); break;
        case 'wet': p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 80 L-${waist + 3} 80Z`, base); p(`M0 ${top + 4} V72`, null, t, 1.4); p(`M-6 ${top + 2} Q0 ${top + 8} 6 ${top + 2}`, null, t, 1.2); p(`M-${shoulder - 1} ${top + 6} L-${waist + 3} 76 M${shoulder - 1} ${top + 6} L${waist + 3} 76`, null, X.s, 1); break;
        case 'rash': p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 80 L-${waist + 3} 80Z`, base); p(`M-8 ${top + 8} Q0 ${top + 14} 8 ${top + 8}`, null, t, 1.4); p(`M-${shoulder - 2} ${top + 2} Q-${shoulder} ${top + 14} -${waist + 3} 80`, null, t, 1.2); break;
        case 'floral': p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -8 ${top} L-4 ${top + 4} L-5 78 L-${waist + 4} 78Z`, base); p(`M${shoulder} ${top + 2} Q13 ${top - 3} 8 ${top} L4 ${top + 4} L5 78 L${waist + 4} 78Z`, base);
          for (const [fx, fy] of [[-13, top + 10], [-9, top + 30], [-15, top + 36], [12, top + 14], [9, top + 32], [15, top + 24]]) { e(fx, fy, 2.4, 2.4, t, null); e(fx, fy, 0.9, 0.9, '#f8e0a0', null); } break;
        case 'tank': p(`M-10 ${top + 2} L-5 ${top + 2} L-4 ${top + 10} Q0 ${top + 14} 4 ${top + 10} L5 ${top + 2} L10 ${top + 2} L${waist + 3} 80 L-${waist + 3} 80Z`, base); p(`M-${waist + 3} 76 Q0 80 ${waist + 3} 76`, null, t, 1.4); break;
      }
    },
    belt(X) { const { p, hip, waist, k, base, t } = X; p(`M-${X.waist + 1} 75 Q0 78 ${X.waist + 1} 75 V83 Q0 86 -${X.waist + 1} 83Z`, k, null);
      switch (o.bottom) {
        case 'bikini': p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80 L${hip + 1} 90 L${hip - 4} 99 Q0 103 -${hip - 4} 99 L-${hip + 1} 90Z`, base); p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80`, null, t, 1.8); break;
        case 'highwaist': p(`M-${waist + 3} 72 Q0 76 ${waist + 3} 72 L${hip + 1} 88 L${hip - 3} 100 Q0 104 -${hip - 3} 100 L-${hip + 1} 88Z`, base); p(`M-${waist + 3} 72 Q0 76 ${waist + 3} 72`, null, t, 1.8); break;
        case 'sarong': p(`M-${waist + 4} 80 Q0 84 ${waist + 4} 80 L${hip + 1} 90 L${hip - 4} 99 Q0 103 -${hip - 4} 99 L-${hip + 1} 90Z`, base);
          p(`M-${waist + 3} 79 Q-${hip + 4} 92 -${hip + 10} 113 Q-${hip - 2} 117 -2 112 L0 84Z`, t); p(`M-${hip + 9} 111 Q-${hip} 116 -3 111`, null, base, 1.6); p(`M-${waist + 3} 79 Q0 83 ${waist + 3} 79`, null, base, 2); break;
        case 'onepiece': p(`M-${waist + 3} 78 Q0 82 ${waist + 3} 78 L${hip - 2} 92 L${hip - 6} 100 Q0 104 -${hip - 6} 100 L-${hip - 2} 92Z`, base); break;
        case 'trunks': p(`M-${waist + 2} 76 Q0 80 ${waist + 2} 76 L${hip + 3} 100 L-${hip + 3} 100Z`, base); p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78`, null, t, 2); break;
        case 'brief': p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78 L${hip - 2} 94 Q0 101 -${hip - 2} 94Z`, base); p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78`, null, t, 1.8); break;
        case 'suit': p(`M-${waist + 3} 76 Q0 80 ${waist + 3} 76 L${hip + 3} 100 L-${hip + 3} 100Z`, base); p(`M-${waist + 3} 76 Q0 80 ${waist + 3} 76`, null, t, 1.4); break;
      } },
    arm(X, side) { const { p, k, base, t } = X, back = side < 0, A = back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z'; p(A, k);
      if (o.arms === 'short') p(back ? 'M-10.4 -3 L5.4 -4 L5 11 Q-3 15 -9 11Z' : 'M-5.4 -4 L9 -7 L10 8 Q4 13 -4 9Z', base);
      if (o.arms === 'long') { p(back ? 'M-10.4 -3 L5.4 -4 L5 24 Q-3 29 -8.4 24Z' : 'M-5.4 -4 L9 -7 L10.6 18 Q7 26 0 26 L-5.4 17Z', base); p(back ? 'M-8.6 20 Q-2 24 4.8 20' : 'M-4.8 18 Q2 22 10 17', null, t, 1.4); }
      if (o.arms === 'open') p(back ? 'M-10.4 -3 L5.4 -4 L5 12 Q-3 16 -9 12Z' : 'M-5.4 -4 L9 -7 L10 10 Q4 15 -4 11Z', t); },
  };
}
Object.assign(SWIM, {
  // six more for feminine bodies
  swim_halter: swimCut({ top: 'halter', bottom: 'bikini', arms: 'bare' }),
  swim_retro: swimCut({ top: 'retro', bottom: 'onepiece', arms: 'bare' }),
  swim_sarong: swimCut({ top: 'halter', bottom: 'sarong', arms: 'bare' }),
  swim_racer: swimCut({ top: 'racer', bottom: 'onepiece', arms: 'bare' }),
  swim_ruffle: swimCut({ top: 'ruffle', bottom: 'highwaist', arms: 'bare' }),
  swim_surf: swimCut({ top: 'wet', bottom: 'suit', legs: 'shorty', arms: 'short' }),
  // six more for masculine bodies
  swim_jammer: swimCut({ top: 'bare', bottom: 'suit', legs: 'jammer', arms: 'bare' }),
  swim_brief: swimCut({ top: 'bare', bottom: 'brief', arms: 'bare' }),
  swim_longrash: swimCut({ top: 'rash', bottom: 'trunks', arms: 'long' }),
  swim_wetsuit: swimCut({ top: 'wet', bottom: 'suit', legs: 'shorty', arms: 'short' }),
  swim_floral: swimCut({ top: 'floral', bottom: 'trunks', arms: 'open' }),
  swim_cargo: swimCut({ top: 'tank', bottom: 'trunks', legs: 'cargo', arms: 'bare' }),
});

// ---------- v0.42.1 casual outfits: jeans and a tee, ripped jeans and flannel, tight sporty looks, a leather jacket with dark navy jeans, a tank top with shorts and sandals ----------
const JEANS = '#3a5a8a', JEANS_D = '#243456', NAVY = '#1c2640', KHAKI = '#c8b078';
function casualCut(o) {   // o: shirt, pants, shoes
  const legPath = (len, w = 8) => `M-${w - .4} -5 H${w - .2} L${w + .4} ${len} -${w + .4} ${len}Z`;
  return { shade: '#cbd0d8', noSash: true, noScarf: true,
    leg(X) { const { p, k, t } = X; p(LEG, k);
      const pants = { jeans: [JEANS, 40], ripped: [JEANS, 40], tight: ['#22222c', 40], navy: [NAVY, 40], shorts: [KHAKI, 19] }[o.pants], col = pants[0], len = pants[1];
      p(o.pants === 'tight' ? 'M-7 -5 H7 L7.6 40 -7.6 40Z' : legPath(len, 8.2), col);
      if (o.pants === 'ripped') { p('M-4 12 L3 11 L4 15 -3 16Z', k); p('M-5 13 H4 M-4 11 V16 M2 11 V16', null, '#e8e8f0', .8); p('M-4 27 L3 26 L4 29 -3 30Z', k); }
      if (o.pants === 'tight') p('M-6.6 -2 L-6.6 38', null, t, 1.4);
      if (o.pants === 'shorts') { p('M-8.6 17 H8.6', null, '#a08850', 1.6); }
      if (['jeans', 'ripped', 'navy'].includes(o.pants)) { p('M-8 38 H8.2', null, '#ffffff55', 1); p('M-3 -3 L-3 6', null, JEANS_D, .8); }
      const shoe = { sneaker: '#f4f4f8', boot: '#3a2418', sandal: null }[o.shoes];
      if (shoe) { p(FOOT, shoe); p('M-9 53 H12', null, o.shoes === 'sneaker' ? t : '#241408', 1.6); } else { p(FOOT, k); p('M-5 44 L5 46 M-6 50 L6 51', null, '#7a5230', 1.6); } },   // sandals: bare feet with straps
    torso(X) { const { p, e, shoulder, top, waist, base, t, k, ks, fe } = X;
      const body = (col, to = 80, sleeves = 'short') => p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} ${to} L-${waist + 3} ${to}Z`, col);
      switch (o.shirt) {
        case 'tee': body(base); p(`M-7 ${top + 1} Q0 ${top + 7} 7 ${top + 1}`, null, t, 1.6); p(`M-${waist + 3} 78 H${waist + 3}`, null, t, 1); break;
        case 'tank': skinTorso(X, 82); p(`M-10 ${top + 2} L-5 ${top + 2} L-4 ${top + 10} Q0 ${top + 14} 4 ${top + 10} L5 ${top + 2} L10 ${top + 2} L${waist + 3} 80 L-${waist + 3} 80Z`, base); p(`M-${waist + 3} 77 Q0 81 ${waist + 3} 77`, null, t, 1.4); break;
        case 'flannel': body(base); p(`M-${shoulder - 2} ${top + 4} V78 M-${shoulder - 8} ${top + 4} V78 M${shoulder - 2} ${top + 4} V78 M${shoulder - 8} ${top + 4} V78`, null, t, 1); for (let y = top + 8; y < 78; y += 8) p(`M-${waist + 3} ${y} H${waist + 3}`, null, t, 1); p(`M-6 ${top} L0 ${top + 9} 6 ${top}`, null, '#1c1c24', 1.6); p(`M0 ${top + 9} V80`, null, '#1c1c24', 1); break;
        case 'sporty': if (fe) { skinTorso(X, 84); p(`M-${shoulder - 3} ${top + 7} Q0 ${top + 4} ${shoulder - 3} ${top + 7} L${waist + 4} ${top + 22} Q0 ${top + 26} -${waist + 4} ${top + 22}Z`, base); p(`M-${shoulder - 3} ${top + 12} Q0 ${top + 9} ${shoulder - 3} ${top + 12}`, null, t, 1.6); p(`M-${shoulder - 1} ${top + 7} L-5 ${top} M${shoulder - 1} ${top + 7} L5 ${top}`, null, base, 2.4); } else { body(base, 80); p(`M-${shoulder - 1} ${top + 2} Q-${shoulder - 3} ${top + 14} -${waist + 2} 80 M${shoulder - 1} ${top + 2} Q${shoulder - 3} ${top + 14} ${waist + 2} 80`, null, t, 1.6); } break;
        case 'leather': body('#e8e4dc'); p(`M-6 ${top} L0 ${top + 8} 6 ${top}`, null, '#b8b4ac', 1);
          p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -8 ${top} L-3 ${top + 5} L-4 82 L-${waist + 5} 82Z`, base); p(`M${shoulder} ${top + 2} Q13 ${top - 3} 8 ${top} L3 ${top + 5} L4 82 L${waist + 5} 82Z`, base);
          p(`M-8 ${top} L-3 ${top + 12} L-11 ${top + 14}Z M8 ${top} L3 ${top + 12} L11 ${top + 14}Z`, mixDark(base)); p(`M0 ${top + 6} V82`, null, '#c8c8d0', 1.2); p(`M-${waist + 5} 79 H${waist + 5}`, null, '#10101a', 1.6); p(`M-9 ${top + 24} H-3 M3 ${top + 24} H9`, null, '#c8c8d0', 1.2); break;
      } },
    belt(X) { const { p, hip, waist, base, t } = X; const pc = { jeans: JEANS, ripped: JEANS, tight: '#22222c', navy: NAVY, shorts: KHAKI }[o.pants];
      p(`M-${X.waist + 1} 75 Q0 78 ${X.waist + 1} 75 V83 Q0 86 -${X.waist + 1} 83Z`, pc); p(`M-${waist + 3} 76 Q0 80 ${waist + 3} 76 L${hip + 3} 100 L-${hip + 3} 100Z`, pc);
      if (o.pants !== 'tight') { p(`M-${waist + 2} 77 Q0 81 ${waist + 2} 77`, null, '#3a2418', 2); p('M-2 76 H2 V80 H-2Z', '#d8b050'); }
      if (o.pants === 'tight') p(`M-${waist + 2} 78 Q0 82 ${waist + 2} 78`, null, t, 2); },
    arm(X, side) { const { p, k, base, t } = X, back = side < 0, A = back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z'; p(A, k);
      if (o.shirt === 'tee') p(back ? 'M-10.4 -3 L5.4 -4 L5 10 Q-3 14 -9 10Z' : 'M-5.4 -4 L9 -7 L10 7 Q4 12 -4 8Z', base);
      if (o.shirt === 'sporty' && !X.fe) p(back ? 'M-10.4 -3 L5.4 -4 L5 8 Q-3 12 -9 8Z' : 'M-5.4 -4 L9 -7 L10 6 Q4 11 -4 7Z', base);
      if (o.shirt === 'flannel') { p(back ? 'M-10.4 -3 L5.4 -4 L5 15 Q-3 19 -9 15Z' : 'M-5.4 -4 L9 -7 L10.4 13 Q4 18 -4 14Z', base); p(back ? 'M-9 7 H4.6 M-9 11 H4.8' : 'M-4 5 H9.6 M-4 9 H9.8', null, t, .9); p(back ? 'M-9.2 14 Q-2 18 5 14' : 'M-4 13 Q3 17 10 12', null, '#f0e8d8', 1.6); }   // rolled sleeves
      if (o.shirt === 'leather') { p(back ? 'M-10.4 -3 L5.4 -4 L5 24 Q-3 29 -8.4 24Z' : 'M-5.4 -4 L9 -7 L10.6 17 Q7 26 0 26 L-5.4 16Z', base); p(back ? 'M-8.6 21 Q-2 25 4.8 21' : 'M-4.8 18 Q2 22 10 17', null, '#c8c8d0', 1.2); } },
  };
}
const mixDark = c => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * .7).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };
Object.assign(SWIM, {
  casual_tee: casualCut({ shirt: 'tee', pants: 'jeans', shoes: 'sneaker' }),
  casual_flannel: casualCut({ shirt: 'flannel', pants: 'ripped', shoes: 'boot' }),
  casual_sporty: casualCut({ shirt: 'sporty', pants: 'tight', shoes: 'sneaker' }),
  casual_leather: casualCut({ shirt: 'leather', pants: 'navy', shoes: 'boot' }),
  casual_tank: casualCut({ shirt: 'tank', pants: 'shorts', shoes: 'sandal' }),
});

// ---------- v0.42.2 unique outfits and swimwear for the regional shops ----------
// casual specials (Voltgard neon jacket, Yuhold forge apron) reuse casualCut with two new shirts; long garments come from longCut
const baseCasual = casualCut;
const neon = (() => { const c = baseCasual({ shirt: 'leather', pants: 'tight', shoes: 'sneaker' }), t0 = c.torso; c.torso = X => { t0(X); const { p, shoulder, top, waist, t } = X; p(`M-${shoulder - 1} ${top + 4} L-${waist + 4} 80 M${shoulder - 1} ${top + 4} L${waist + 4} 80 M-9 ${top + 10} H-3 M3 ${top + 10} H9`, null, t, 1.8); p(`M0 ${top + 6} V82`, null, t, 1.6); }; return c; })();
const forge = (() => { const c = baseCasual({ shirt: 'tee', pants: 'jeans', shoes: 'boot' }), t0 = c.torso; c.torso = X => { t0(X); const { p, e, top, waist, shoulder } = X; p(`M-8 ${top + 8} L8 ${top + 8} L${waist + 5} 84 L-${waist + 5} 84Z`, '#6a4524'); p(`M-8 ${top + 8} L-${shoulder - 4} ${top} M8 ${top + 8} L${shoulder - 4} ${top} M-${waist + 4} 76 H${waist + 4}`, null, '#4a2e14', 1.6); p(`M-5 ${top + 18} H5 V${top + 28} H-5Z`, null, '#3a2410', 1); e(0, top + 13, 1.6, 1.6, '#d8b050', null); }; return c; })();
function longCut(o) {   // o.type: tabard | scholar | jade | silk
  const L = { tabard: 112, scholar: 124, jade: 116, silk: 126 }[o.type];
  return { shade: '#cfc8d4', noSash: true,
    back(X) { const { p, top, flow, s } = X; if (o.type === 'tabard') p(`M-15 ${top} Q-24 76 ${-23 + flow} 116 Q0 122 ${23 + flow} 116 Q22 76 15 ${top}Z`, s); },
    leg(X) { const { p, k } = X; p('M-7.6 -5 H7.8 L8.4 36 -8.4 36Z', o.type === 'silk' ? X.t : '#2a2a34'); p('M-7 37 H6 L7 49 Q15 51 12 56 H-9 Q-12 54 -8 47Z', o.type === 'silk' ? k : '#1a1a22'); },
    skirt(X) { const { p, hip, waist, flow, base, t } = X, hem = L, sp = o.type === 'scholar' || o.type === 'silk' ? 14 : 10;
      p(`M-${waist + 1} 74 Q-${hip + 6} 92 -${hip + sp} ${hem} Q0 ${hem + 5} ${hip + sp + flow * .3} ${hem} Q${hip + 6} 92 ${waist + 1} 74Z`, base);
      p(`M-${hip + sp - 1} ${hem - 4} Q0 ${hem + 1} ${hip + sp - 1 + flow * .3} ${hem - 4}`, null, t, 2.2);
      if (o.type === 'jade') { p(`M${hip - 2} 90 L${hip + 4} ${hem - 4}`, null, t, 1.2); p(`M-${hip - 2} 90 L-${hip + 4} ${hem - 4}`, null, t, 1.2); }
      if (o.type === 'tabard') { p('M-7 78 L7 78 L8.4 ' + (hem - 2) + ' L0 ' + (hem + 4) + ' -8.4 ' + (hem - 2) + 'Z', t); p('M0 90 L3 97 0 104 -3 97Z', base, null); } },
    torso(X) { const { p, e, shoulder, top, waist, base, t, k } = X;
      const body = c => p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 4} 82 L-${waist + 4} 82Z`, c);
      if (o.type === 'tabard') { body('#9aa4b4'); p(`M-9 ${top} L9 ${top} L${waist + 3} 82 L-${waist + 3} 82Z`, t); e(0, top + 14, 4.4, 4.4, base, '#252c3a', 1); p(`M0 ${top + 9} L1.4 ${top + 13} 5.6 ${top + 13} 2.2 ${top + 16} 3.4 ${top + 20} 0 ${top + 17.6} -3.4 ${top + 20} -2.2 ${top + 16} -5.6 ${top + 13} -1.4 ${top + 13}Z`, '#fff3c8', null); }
      else if (o.type === 'scholar') { body(base); p(`M-4 ${top} L0 ${top + 12} 4 ${top}`, null, t, 2); p(`M-${waist + 4} 72 Q0 76 ${waist + 4} 72 L${waist + 3} 78 Q0 82 -${waist + 3} 78Z`, t); for (let j = 0; j < 4; j++) e(-8 + j * 5.4, top + 6 + (j % 2) * 3, 1.3, 1.3, t, null); }
      else if (o.type === 'jade') { body(base); p(`M-7 ${top} L7 ${top} L7 ${top + 5} Q0 ${top + 9} -7 ${top + 5}Z`, t); p(`M-3 ${top + 6} L${waist + 2} 60 M0 ${top + 8} L${waist + 3} 70`, null, t, 1.4); for (let j = 0; j < 4; j++) e(-5 + j * 3.4, top + 10 + j * 8, 1.6, 1.6, t, null); }
      else { body(base); p(`M-${waist + 4} 76 Q0 80 ${waist + 4} 76`, null, t, 2); p(`M-3 ${top} L0 ${top + 14} 3 ${top}`, null, X.s, 1.2); } },
    belt(X) { const { p, e, waist, t } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, o.type === 'silk' ? X.base : t); if (o.type !== 'silk') e(0, 78.6, 3.2, 3.2, X.base, '#252c3a', 1); },
    arm(X, side) { const { p, k, base, t } = X, back = side < 0, w = o.type === 'scholar' || o.type === 'silk';
      p(back ? 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z' : 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z', k);
      p(back ? (w ? 'M-12 -3 L5.4 -4 L5 30 Q-4 34 -11 30Z' : 'M-10.4 -3 L5.4 -4 L5 24 Q-3 29 -8.4 24Z') : (w ? 'M-5.4 -4 L10 -7 L14 29 Q6 34 -3 28Z' : 'M-5.4 -4 L9 -7 L10.6 18 Q7 26 0 26 L-5.4 17Z'), o.type === 'tabard' ? '#9aa4b4' : base);
      p(back ? 'M-8.6 21 Q-2 25 4.8 21' : 'M-4.8 18 Q2 22 10 17', null, t, 1.6); },
    head(X) { },
  };
}
Object.assign(SWIM, {
  casual_neon: neon, casual_forge: forge,
  formal_tabard: longCut({ type: 'tabard' }), formal_scholar: longCut({ type: 'scholar' }), formal_jade: longCut({ type: 'jade' }), night_silk: longCut({ type: 'silk' }),
  // formal cloak: the court formal outfit with a long cloak behind
  formal_cloak: { ...SWIM.formal, back(X) { const { p, top, flow } = X; p(`M-17 ${top} Q-30 80 ${-30 + flow} 134 Q-10 126 0 136 Q10 126 ${30 + flow} 134 Q30 78 17 ${top}Z`, X.s); p(`M${-29 + flow} 130 Q-10 124 0 134 Q10 124 ${30 + flow} 130`, null, X.t, 1.6); } },
  // swim specials: pearl-trimmed and scale-pattern cuts, and a robe cover-up for anyone
  swim_pearl: (() => { const c = swimCut({ top: 'halter', bottom: 'sarong', arms: 'bare' }), t0 = c.torso; c.torso = X => { t0(X); for (let j = 0; j < 5; j++) X.e(-8 + j * 4, X.top + 22 + Math.sin(j * 1.2) * 1.6, 1.3, 1.3, '#fff8f0', '#8a8a98', .4); }; return c; })(),
  swim_pearlshorts: (() => { const c = swimCut({ top: 'bare', bottom: 'trunks', arms: 'bare' }), b0 = c.belt; c.belt = X => { b0(X); for (let j = 0; j < 4; j++) X.e(-6 + j * 4, 84, 1.3, 1.3, '#fff8f0', '#8a8a98', .4); }; return c; })(),
  swim_drake: (() => { const c = swimCut({ top: 'racer', bottom: 'onepiece', arms: 'bare' }), t0 = c.torso; c.torso = X => { t0(X); for (let j = 0; j < 12; j++) X.p(`M${-9 + (j % 4) * 6} ${X.top + 16 + Math.floor(j / 4) * 10} l3 3 3 -3`, null, X.t, 1); }; return c; })(),
  swim_drakeshorts: (() => { const c = swimCut({ top: 'bare', bottom: 'suit', legs: 'jammer', arms: 'bare' }), b0 = c.belt; c.belt = X => { b0(X); for (let j = 0; j < 9; j++) X.p(`M${-9 + (j % 3) * 7} ${82 + Math.floor(j / 3) * 6} l2.6 2.6 2.6 -2.6`, null, X.t, 1); }; return c; })(),
  swim_wrap: (() => { const c = swimCut({ top: 'bare', bottom: 'trunks', arms: 'open' }), t0 = c.torso, a0 = c.arm; c.torso = X => { t0(X); const { p, shoulder, top, waist, t } = X; p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -8 ${top} L-3 ${top + 5} L-5 100 L-${waist + 10} 100Z`, t); p(`M${shoulder} ${top + 2} Q13 ${top - 3} 8 ${top} L3 ${top + 5} L5 100 L${waist + 10} 100Z`, t); p(`M-${waist + 6} 80 Q0 84 ${waist + 6} 80`, null, X.base, 3); }; return c; })(),
});
