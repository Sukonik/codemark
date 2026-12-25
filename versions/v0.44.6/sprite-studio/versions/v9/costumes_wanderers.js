// v0.40.9.7.1 Wanderers: eight original costumes for the V9 engine (DRAFT art, drawn in code like battle, vestal, warden and aether).
// silverknight (Onette), ranger (Nila), lantern (Mina), pasture (Cora), hexweave (Wyn), inkcoat (Gwyn), hearthhide (Dorra), sunscale (Tor).
const gold = '#e0b43c';
const arc = (x0, x1, y, n, up) => { let d = ''; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) d += ` Q${x0 + w * (i + .5)} ${y + up} ${x0 + w * (i + 1)} ${y}`; return d; };
const ARM_B = 'M-6 -4 Q-10 0 -10 10 L-8 25 Q-3 30 3 25 L5 9 5 -3Z', ARM_F = 'M-5 -4 Q5 -7 8 2 L10 17 Q7 25 0 25 L-5 16Z';
const boot = (p, col, y0 = 36) => p(`M-8 ${y0 - 10} H8 L8.6 ${y0} 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 ${y0}Z`, col);
export const WANDERERS = {
  // Onette Ursula: polished silver plate with blue enamel, a cinched visible waist, metal greaves, a blue cape
  silverknight: {
    shade: '#aab6c8',
    noSash: true,
    back(X) { const { p, top, flow } = X;
      p(`M-17 ${top} Q-28 70 ${-27 + flow} 112 Q-10 106 0 114 Q10 106 ${27 + flow} 112 Q28 68 17 ${top}Z`, '#2c52a8'); p(`M-3 ${top + 10} Q-4 90 0 112 Q10 106 ${27 + flow} 112 Q24 80 12 ${top + 8}Z`, '#1e3a80', null);
      p(`M${-27 + flow} 110 Q-10 104 0 112 Q10 104 ${27 + flow} 110`, null, '#d8e0ee', 1.6); },
    leg(X) { const { p, e } = X, steel = '#c4ceDC';
      p('M-7.6 12 H7.8 L8.2 28 -8Z', '#4a6ab8', null);                                                                       // blue cloth under the plates
      p('M-8.4 24 H8.4 L8.8 36 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.8 36Z', steel);                                        // metal greave and sabaton
      e(0, 25, 8, 5.6, '#e8eef6', '#252c3a', 1.2); p('M-8.4 36 H8.4 M-8 42 H7.6', null, '#6a7a94', 1.2); p('M-9 53 H12', null, '#6a7a94', 1.4); },   // knee cop, greave bands
    skirt(X) { const { p, hip } = X, blue = '#3a62b8';
      for (let j = 0; j < 4; j++) { p(`M-${hip + 5 - j} ${86 + j * 5} Q0 ${91 + j * 5} ${hip + 5 - j} ${86 + j * 5} L${hip + 7 - j} ${95 + j * 5} Q0 ${100 + j * 5} -${hip + 7 - j} ${95 + j * 5}Z`, j % 2 ? '#aebbd0' : '#d4dce8'); }   // overlapping tassets
      p(`M-6 80 L6 80 L8 112 L0 117 L-8 112Z`, blue); p('M0 88 L3 94 0 100 -3 94Z', gold, null); },                              // blue tabard front with a gold lozenge
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X, steel = '#d0d8e6', blue = '#3a62b8';
      p(`M-${shoulder - 1} ${top + 4} Q0 ${top + 12} ${shoulder - 1} ${top + 4} L${waist + 7} 62 Q0 66 -${waist - -7} 62Z`, steel);   // breastplate
      p(`M0 ${top + 8} V62`, null, '#8a9ab4', 1.4); p(`M-${shoulder - 4} ${top + 9} Q-8 ${top + 18} -${waist + 5} 60 M${shoulder - 4} ${top + 9} Q8 ${top + 18} ${waist + 5} 60`, null, '#98a8c0', 1.1);
      p(`M-${shoulder - 2} ${top + 5} Q0 ${top + 14} ${shoulder - 2} ${top + 5}`, null, blue, 2.4);                                    // blue enamel neckline
      p(`M-${waist + 6} 61 Q0 65 ${waist + 6} 61 L${waist + 3} 68 Q0 71 -${waist + 3} 68Z`, blue);                                     // blue waist band, narrow and visible
      p(`M-${waist + 2} 68 H${waist + 2} L${waist} 76 H-${waist}Z`, k, null); p(`M-${waist + 2} 68 Q-${waist + 1} 72 -${waist} 76 M${waist + 2} 68 Q${waist + 1} 72 ${waist} 76`, null, ks, 1);   // bare waist
      for (const s of [-1, 1]) { e(s * shoulder, top + 2, 10, 6.4, steel, '#252c3a', 1.4); e(s * shoulder, top + 4, 7.4, 3.4, '#aebbd0'); e(s * (shoulder + 1), top + 1, 3.2, 2, blue, null); } },   // layered pauldrons
    belt(X) { const { p, e, waist, hip } = X;
      p(`M-${waist + 2} 75 Q0 78 ${waist + 2} 75 V80.4 Q0 83.4 -${waist + 2} 80.4Z`, '#2c52a8'); e(0, 78.4, 3.8, 3.8, '#e8eef6', '#252c3a', 1); e(0, 78.4, 1.8, 1.8, gold, null);
      p(`M${hip - 2} 80 Q${hip + 5} 86 ${hip + 3} 100`, null, '#8a9ab4', 2.4); },
    arm(X, side) { const { p, e } = X, back = side < 0, steel = '#c4ceDC';
      p(back ? 'M-9.6 12 L5 11 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 11 L9.4 9 L10 18 Q7 25 0 25 L-5 19Z', steel);                          // vambrace
      e(back ? -2 : 3, back ? 10 : 8, 6, 3.2, '#e8eef6', '#252c3a', 1.1); },
    head(X) { const { p, e } = X; p('M-15 -10 Q0 -16 15 -10 L7 -12 0 -9 -7 -12Z', '#d0d8e6'); e(0, -11, 1.8, 1.8, '#3a62b8', null); },
  },
  // Nila Dawnflare: a high elf archer: short sleeveless green top, tight gold-yellow shorts, a bare waist, leather bracers, tall boots and a quiver
  ranger: {
    shade: '#2a5a34', noSash: true,
    back(X) { const { p, top } = X; p(`M13 ${top + 2} L24 ${top - 3} 27 ${top + 26} 17 ${top + 30}Z`, '#6a4524'); p(`M20 ${top} L22 ${top - 9} M24 ${top - 1} L27 ${top - 8} M17 ${top + 1} L17 ${top - 7}`, null, '#e8e0c0', 1.4); p(`M21 ${top - 9} l-2 -3 4 0Z M27 ${top - 8} l-2 -3 4 0Z M17 ${top - 7} l-2 -3 4 0Z`, '#7aa860', null); },
    leg(X) { const { p, k } = X; p('M-7.6 12 H7.8 L8.2 28 -8Z', k, null); p('M-7.6 10 H7.8 L8.2 21 -8Z', '#e8c040', null); p('M-8 27 H8 L8.6 37 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 37Z', '#7a5230'); p('M-8.4 26 H8.4 V31 Q0 34 -8.4 31Z', '#e8c040'); for (let j = 0; j < 4; j++) p(`M${-7 + j * 4.6} 29 l2.2 -5 2.2 5Z`, '#4f9a4a', null); p('M-6 41 H5 M-6 46 H5', null, '#4a321c', 1); },
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X, g = '#4f9a4a';
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 3} ${top + 12} Q0 ${top + 17} -${shoulder - 3} ${top + 12}Z`, k);   // bare shoulders
      p(`M-${shoulder - 4} ${top + 3} Q0 ${top + 12} ${shoulder - 4} ${top + 3} L${waist + 2} 59 Q0 62 -${waist + 2} 59Z`, g);                    // short sleeveless green top, cropped above the waist
      p(`M-${shoulder - 4} ${top + 3} Q0 ${top + 12} ${shoulder - 4} ${top + 3}`, null, '#d8e8a8', 1.4); p(`M-${waist + 2} 59 Q0 62 ${waist + 2} 59`, null, '#d8e8a8', 1.2);
      p(`M-${waist + 2} 60 H${waist + 2} L${waist + 1} 76 H-${waist + 1}Z`, k, null); p(`M-${waist + 2} 61 Q-${waist + 1} 69 -${waist + 1} 76 M${waist + 2} 61 Q${waist + 1} 69 ${waist + 1} 76`, null, ks, 1);   // bare waist, fully visible
      for (let j = 0; j < 5; j++) { const x = -shoulder - 3 + j * 4.6, y0 = top + 1 + j * .6; p(`M${x} ${y0} L${x + 5.6} ${y0 + 1} L${x + 1.4} ${y0 + 12 - j * .6}Z`, j % 2 ? '#2f7a3a' : '#3a8a44'); }   // a layered leaf mantle over the left shoulder
      p(`M-${shoulder + 3} ${top + 2} Q-${shoulder - 6} ${top - 3} -${shoulder - 14} ${top}`, null, '#e8c040', 1.6);
      p(`M-4 ${top + 10} l4 7 4 -7`, null, '#e8c040', 1.3); p(`M-1.8 ${top + 15} l1.8 3.4 1.8 -3.4Z`, '#e8c040', null); },   // gold leaf pendant
    belt(X) { const { p, e, waist, hip } = X, y = '#e8c040';
      p(`M-${hip - 1} 88 L-${hip + 9} 112 L-${hip - 3} 117 L-${hip - 8} 124 L-3 108 L-2 90Z`, '#3a8a44'); p(`M-${hip + 7} 112 L-${hip - 3} 117`, null, y, 1.4); for (let j = 0; j < 3; j++) p(`M-${hip + 3 - j * 2} ${98 + j * 6} l2 2.6 -2 2.6`, null, y, 1);   // a long leaf-green hip drape with gold stitching
      p(`M-${waist + 1} 76 Q-${hip + 3} 82 -${hip + 2} 100 L-1 102 L0 92 L1 102 L${hip + 2} 100 Q${hip + 3} 82 ${waist + 1} 76Z`, y); p(`M-${hip + 1} 98 L-1 100 M${hip + 1} 98 L1 100`, null, '#a88418', 1.3); p('M0 82 V92', null, '#a88418', 1);   // tight gold-yellow shorts
      p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V80 Q0 83 -${waist + 1} 80Z`, '#6a4524'); e(0, 77.8, 2.8, 2.8, '#e8c040', '#252c3a', 1); p(`M${hip - 3} 80 H${hip + 6} V90 Q${hip + 1} 93 ${hip - 3} 90Z`, '#5a3a1e'); },
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-9.4 14 L5 13 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 13 L9.4 11 L10 18 Q7 25 0 25 L-5 19Z', '#7a5230'); p(back ? 'M-9 17 H4.6' : 'M-5 15 H9.8', null, '#d8c070', 1); p(back ? 'M-9.6 4 Q-2 8 5 3.4' : 'M-5 4 Q3 7 8.6 2.6', null, '#e8c040', 2); },   // bare arms, leather bracers and a gold arm ring
    head(X) { const { p, e } = X; p('M-14 -13 Q-9 -19 -4 -13 Q-9 -10 -14 -13Z', '#e8c040'); p('M-9 -13 H-4', null, '#a88418', .9); },   // a small gold leaf hair clip
    neck(X) { const { p, neck } = X; p(`M-6 ${neck + 7} Q0 ${neck + 11} 6 ${neck + 7}`, null, '#e8c040', 1.8); },
  },
  // Mina Pearl: the Quiet Lantern's priestess in ivory and sky blue, a long stole and a small hanging lantern
  lantern: {
    shade: '#dcd6c4', noSash: true,
    leg(X) { const { p } = X; p('M-7.4 40 H6 L7 49 Q14 51 11 56 H-8 Q-11 54 -7 47Z', '#c8b890'); },
    skirt(X) { const { p, hip, waist, flow } = X;
      p(`M-${waist + 1} 74 Q-${hip + 6} 92 -${hip + 10} 118 Q0 124 ${hip + 10 + flow * .3} 118 Q${hip + 6} 92 ${waist + 1} 74Z`, '#f6f0e0');
      p(`M-${hip + 9} 114 Q0 120 ${hip + 9 + flow * .3} 114`, null, '#7aa0d8', 2.4); for (let j = 0; j < 5; j++) p(`M${-12 + j * 6} 108 l1.6 2.6 -1.6 2.6 -1.6 -2.6Z`, '#7aa0d8', null); },
    torso(X) { const { p, e, shoulder, top, waist, neck } = X, cream = '#f6f0e0', blue = '#7aa0d8';
      p(`M-${shoulder - 1} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder - 1} ${top + 2} L${waist + 3} 70 Q0 73 -${waist + 3} 70Z`, cream);
      p(`M-6 ${top} L-5 76 H5 L6 ${top}`, blue); p(`M0 ${top + 4} V76`, null, '#e8f0ff', 1.2);                                                // blue stole
      for (let y = top + 10; y < 72; y += 9) p(`M-5 ${y} H5`, null, gold, 1.2);
      e(0, top + 11, 4, 4, gold, '#252c3a', 1); p(`M0 ${top + 8} V${top + 14} M-3 ${top + 11} H3`, null, '#fff3c8', 1);                         // sun-star
      p(`M-${waist + 2} 70 Q0 74 ${waist + 2} 70`, null, '#c8b890', 1.2); },
    belt(X) { const { p, e, waist, hip } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V81 Q0 84 -${waist + 1} 81Z`, '#7aa0d8'); p('M-3 76 H3 V81 H-3Z', gold);
      p(`M${hip - 1} 80 V90`, null, '#8a6a3a', 1.2); p(`M${hip - 4} 90 H${hip + 3} V99 H${hip - 4}Z`, '#d8b050'); e(hip - .5, 94.5, 1.8, 2.4, '#fff3c8', null); p(`M${hip - 5} 90 Q${hip - .5} 86 ${hip + 4} 90`, null, '#8a6a3a', 1.2); },   // hanging lantern
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-10.4 3 L5.4 2 L5 24 Q-3 30 -8.4 24Z' : 'M-5.6 1 L9 -2 L11 18 Q7 28 -1 27 L-6 17Z', '#f6f0e0'); p(back ? 'M-8.6 20 Q-2 25 4.8 20 L4.6 24 Q-3 29 -8.4 24Z' : 'M-5 18 Q3 22 11 17 L10 22 Q3 28 -3 24Z', '#7aa0d8'); },
    head(X) { const { p, e } = X; p('M-17 -18 Q0 -34 17 -18 L19 -4 Q22 12 16 22 Q18 2 13 -12 Q0 -22 -13 -12 Q-18 2 -16 22 Q-22 12 -19 -4Z', '#f6f0e0'); p('M-14 -17 Q0 -26 14 -17', null, '#7aa0d8', 1.6); e(0, -17, 2, 2, gold, '#252c3a', .8); },   // a veil and white hood
  },
  // Cora Field: a farm girl's working dress, brown corset bodice, apron, rolled sleeves, a straw sun hat
  pasture: {
    shade: '#cdb890',
    leg(X) { const { p } = X; p('M-7.4 28 H6.6 L7 38 -7 38Z', '#f0e8d0', null); p('M-8 38 H8 L8.6 44 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 44Z', '#5a3a22'); p('M-6 44 H5', null, '#8a6a42', 1); },
    skirt(X) { const { p, hip, waist, flow } = X;
      p(`M-${waist + 1} 74 Q-${hip + 7} 92 -${hip + 12} 112 Q0 118 ${hip + 12 + flow * .3} 112 Q${hip + 7} 92 ${waist + 1} 74Z`, '#4a7a6a');
      p(`M-${waist - 1} 76 H${waist - 1} L${hip + 6} 108 Q0 112 -${hip + 6} 108Z`, '#f6f0dc'); p(`M-${hip + 4} 105 Q0 110 ${hip + 4} 105`, null, '#d8b878', 1.4); p('M-6 88 H6 V98 H-6Z', '#e8dcb8'); p('M-6 88 H6', null, '#b8985a', 1); },   // skirt, apron and pocket
    torso(X) { const { p, e, shoulder, top, waist } = X;
      p(`M-${shoulder - 1} ${top + 2} Q0 ${top + 9} ${shoulder - 1} ${top + 2} L${waist + 3} 70 Q0 73 -${waist + 3} 70Z`, '#f4ecd4');                  // blouse
      p(`M-${shoulder - 7} ${top + 8} Q0 ${top + 14} ${shoulder - 7} ${top + 8} L${waist + 4} 72 Q0 75 -${waist + 4} 72Z`, '#7a4a2a');                   // brown corset-bodice
      for (let y = top + 14; y < 70; y += 5) p(`M-3 ${y} L3 ${y + 3} M3 ${y} L-3 ${y + 3}`, null, '#e8d0a0', .9); },
    belt(X) { const { p, e, waist } = X; p(`M-${waist + 1} 76 Q0 79 ${waist + 1} 76 V80 Q0 83 -${waist + 1} 80Z`, '#e8d0a0'); },
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-10.4 -2 L5.4 -3 L5 11 Q-3 15 -9 11Z' : 'M-5.4 -3 L9 -6 L10 8 Q4 13 -4 9Z', '#f4ecd4'); p(back ? 'M-9.6 9 Q-2 13 5 9' : 'M-4 7 Q3 12 9.6 7', null, '#d8c490', 1.3); },   // rolled sleeves
    head(X) { const { p, e } = X; p('M-27 -14 Q0 -4 27 -14 Q14 -22 8 -30 Q0 -34 -8 -30 Q-14 -22 -27 -14Z', '#e0c070'); p('M-9 -22 Q0 -18 9 -22', null, '#b8402a', 2.4); p('M-22 -14 Q0 -7 22 -14', null, '#c89a40', 1); },   // straw hat with a red band
  },
  // Wyn Hex: a witch in plum and black, off-shoulder dress with a high slit, long cape, striped thigh-highs, a tall hat
  hexweave: {
    shade: '#2a1a44',
    back(X) { const { p, top, flow } = X; p(`M-17 ${top} Q-29 76 ${-30 + flow} 130 Q-12 122 0 132 Q12 122 ${30 + flow} 130 Q28 74 17 ${top}Z`, '#1c1228'); p(`M-3 ${top + 10} Q-4 90 0 130 Q10 122 ${29 + flow} 130 Q24 80 12 ${top + 8}Z`, '#120a1a', null); p(`M${-29 + flow} 127 Q-12 120 0 130 Q12 120 ${30 + flow} 127`, null, '#a070d8', 1.6); },
    leg(X) { const { p } = X; for (let j = 0; j < 6; j++) p(`M-7.8 ${12 + j * 5} H8 L8.2 ${17 + j * 5} H-8Z`, j % 2 ? '#a070d8' : '#2a1a44', null); p('M-8 36 H8 L8.6 41 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 41Z', '#1c1228'); p('M-8.2 36 H8.2 V39 H-8.2Z', '#a070d8', null); },
    skirt(X) { const { p, hip, waist, flow } = X;
      p(`M-${waist + 1} 76 Q-${hip + 3} 88 -${hip + 7} 108 Q-6 114 -2 110 L0 82Z`, '#3a2060'); p(`M${waist + 1} 76 Q${hip + 5} 90 ${hip + 12 + flow * .4} 126 Q${hip + 2} 130 -1 124 L2 82Z`, '#3a2060');   // asymmetric slit skirt
      p(`M${hip + 10 + flow * .4} 122 Q${hip} 128 -1 122`, null, '#a070d8', 1.6); },
    torso(X) { const { p, e, shoulder, top, waist, k, ks } = X;
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${shoulder - 1} ${top + 12} Q0 ${top + 18} -${shoulder - 1} ${top + 12}Z`, k);   // bare shoulders
      p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 18} ${shoulder - 1} ${top + 12} L${waist + 3} 70 Q0 73 -${waist + 3} 70Z`, '#3a2060');
      p(`M-${shoulder - 1} ${top + 12} Q0 ${top + 18} ${shoulder - 1} ${top + 12}`, null, '#a070d8', 1.6); p(`M-4 ${top + 17} L0 70 L4 ${top + 17}`, null, '#a070d8', 1);
      e(0, top + 21, 2.6, 2.6, '#d8c8f0', '#252c3a', 1); },                                                                                    // moon brooch
    belt(X) { const { p, e, waist } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V82 Q0 85 -${waist + 1} 82Z`, '#a070d8'); e(0, 79, 3, 3, '#1c1228', '#d8c8f0', 1); },
    arm(X, side) { const { p, k } = X, back = side < 0; p(back ? 'M-10.4 8 L5.4 7 L5 24 Q-3 30 -8.4 24Z' : 'M-5.4 7 L9 4 L10.6 18 Q7 27 0 27 L-5.4 17Z', '#1c1228'); p(back ? 'M-9 9 L4.8 8' : 'M-5 8 L9 5', null, '#a070d8', 1.4); },   // long black gloves
    head(X) { const { p, e } = X; p('M-26 -16 Q0 -8 26 -16 L16 -22 Q12 -29 6 -35 Q-1 -29 -14 -22Z', '#241638'); p('M-24 -16 Q0 -9 24 -16', null, '#a070d8', 2.2); p('M-14 -22 Q0 -17 14 -22', null, '#a070d8', 2); e(8, -20, 2.2, 2.2, '#d8c8f0', '#252c3a', 1); },   // tall pointed witch hat
  },
  // Gwyn Ledger: a former guild clerk in a navy tailcoat with brass buttons, cravat and pencil skirt, a satchel strap, a quill
  inkcoat: {
    shade: '#1c2a48',
    back(X) { const { p, top, flow } = X; p(`M-9 ${top + 40} L-12 ${top + 70} L-3 ${top + 66}Z M9 ${top + 40} L12 ${top + 70} L3 ${top + 66}Z`, '#243a68'); },
    leg(X) { const { p } = X; p('M-7.6 14 H7.8 L8.2 30 5.4 43 -6.4 43 -8.2 30Z', '#2a2a36', null); p('M-8 37 H8 L8.6 41 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 41Z', '#3a2418'); },
    skirt(X) { const { p, hip, waist, flow } = X; p(`M-${waist + 1} 74 Q-${hip + 3} 88 -${hip + 4} 106 Q0 110 ${hip + 4} 106 Q${hip + 3} 88 ${waist + 1} 74Z`, '#2a3a5a'); p('M0 82 V106', null, '#1c2a48', 1.2); },
    torso(X) { const { p, e, shoulder, top, waist } = X, navy = '#243a68';
      p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 76 Q0 80 -${waist + 3} 76Z`, navy);
      p(`M-5 ${top} L0 ${top + 14} 5 ${top}Z`, '#f6f2e8'); p(`M-2.4 ${top + 4} L0 ${top + 18} 2.4 ${top + 4}Z`, '#c8402a');                                      // shirt and cravat
      p(`M-9 ${top + 3} L-4 ${top + 15} -10 ${top + 18}Z M9 ${top + 3} L4 ${top + 15} 10 ${top + 18}Z`, '#2c4880');                                         // lapels
      for (let y = top + 19; y < 72; y += 7) e(-2, y, 1.4, 1.4, '#e0b43c', null), e(2, y, 1.4, 1.4, '#e0b43c', null);
      p(`M-14 ${top + 4} L12 74 9 78 -17 ${top + 8}Z`, '#6a4524'); e(5, 56, 2, 2, '#e0b43c', null); },                                                 // satchel strap
    belt(X) { const { p, waist } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V80 Q0 83 -${waist + 1} 80Z`, '#14203a'); },
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-10.4 3 L5.4 2 L5 22 Q-3 27 -8.4 22Z' : 'M-5.4 2 L9 -1 L10.6 17 Q7 25 0 25 L-5.4 16Z', '#243a68'); p(back ? 'M-9 19 Q-2 23 4.8 19' : 'M-4.8 17 Q2 21 10 16', null, '#e0b43c', 1.4); p(back ? 'M-9 21 L4.6 20 L4.4 24 Q-3 28 -8.4 24Z' : 'M-4 19 L9 16 L8 22 Q2 26 -3 23Z', '#e8e4d8'); },
    neck(X) { const { p, neck } = X; p(`M-6 ${neck + 5} L0 ${neck + 10} 6 ${neck + 5}`, null, '#c8402a', 1.6); },
    head(X) { const { p } = X; p('M-13 -9 L-19 -17 -11 -13Z', '#e8e4d8'); p('M-18 -16 L-21 -23', null, '#c8c0a8', 1.2); },                       // a quill behind the ear
  },
  // Dorra Stoneblow: a dwarf shaman in layered hides and fur, bone beads and turquoise rune stones
  hearthhide: {
    shade: '#4a3022',
    back(X) { const { p, top, flow } = X; p(`M-18 ${top} Q-27 70 ${-25 + flow} 100 L-8 96 0 102 8 96 ${25 + flow} 100 Q27 70 18 ${top}Z`, '#6a4a30'); for (let j = 0; j < 8; j++) p(`M${-24 + j * 6 + flow * .3} ${98 + (j % 2) * 3} l3 7 3 -7Z`, '#8a6a46', null); },
    leg(X) { const { p } = X; p('M-8 26 H8 L8.6 36 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 36Z', '#5a3a22'); p('M-8.8 24 H8.8 V31 Q0 36 -8.8 31Z', '#d8c8a8'); p('M-6 41 H5 M-6 46 H5', null, '#3a2418', 1.2); },
    skirt(X) { const { p, hip, waist, flow } = X; p(`M-${waist + 1} 74 Q-${hip + 6} 90 -${hip + 8} 104 ${arc(-hip - 8, hip + 8 + flow * .3, 106, 8, 6)} Q${hip + 6} 90 ${waist + 1} 74Z`, '#8a3a2a'); p(`M-${hip + 7} 102 Q0 108 ${hip + 7 + flow * .3} 102`, null, '#2aa8a0', 2.4); for (let j = 0; j < 5; j++) p(`M${-12 + j * 6} 94 l1.8 2.4 -1.8 2.4 -1.8 -2.4Z`, '#2aa8a0', null); },
    torso(X) { const { p, e, shoulder, top, waist } = X; p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 72 Q0 76 -${waist + 3} 72Z`, '#a86a3a');
      p(`M-${shoulder + 4} ${top} Q-${shoulder - 4} ${top - 8} -6 ${top} Q-${shoulder - 6} ${top + 10} -${shoulder + 5} ${top + 8}Z`, '#e8dcc0'); p(`M${shoulder + 4} ${top} Q${shoulder - 4} ${top - 8} 6 ${top} Q${shoulder - 6} ${top + 10} ${shoulder + 5} ${top + 8}Z`, '#e8dcc0');   // fur mantle
      for (let j = 0; j < 7; j++) e(-12 + j * 4, top + 9 + Math.sin(j) * 3, 2.2, 2.2, '#f4ecd4', '#252c3a', .8);                                  // bone beads
      p(`M-3 ${top + 14} L0 ${top + 22} 3 ${top + 14}Z`, '#2aa8a0'); p(`M0 ${top + 16} V${top + 20}`, null, '#f4ecd4', .9); },
    belt(X) { const { p, e, waist, hip } = X; p(`M-${waist + 1} 75 Q0 78 ${waist + 1} 75 V83 Q0 86 -${waist + 1} 83Z`, '#3a2418'); e(0, 79.4, 3.6, 3.6, '#2aa8a0', '#252c3a', 1); for (const x of [-hip + 1, hip - 1]) { p(`M${x - 3} 80 H${x + 3} V90 H${x - 3}Z`, '#5a3a22'); } },
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-10.4 2 L5.4 1 L5 22 Q-3 27 -8.4 22Z' : 'M-5.4 1 L9 -2 L10.6 17 Q7 25 0 25 L-5.4 16Z', '#a86a3a'); p(back ? 'M-9.4 15 L5 14 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 14 L9.4 12 L10 19 Q7 25 0 25 L-5 19Z', '#e8dcc0'); },
    head(X) { const { p, e } = X; for (let j = 0; j < 3; j++) e(-20 + j * 2, 6 + j * 6, 2.2, 3, '#e8dcc0'); p('M-14 -16 Q0 -22 14 -16', null, '#2aa8a0', 2); for (let j = 0; j < 4; j++) p(`M${-9 + j * 6} -18 l1.6 2.4 -1.6 2.4 -1.6 -2.4Z`, '#2aa8a0', null); },
  },
  // Tor Kheth: the Slow Sun's priest in orange and gold wraps with a sun-disc pectoral and a tail-hugging sash
  sunscale: {
    shade: '#8a4a1a',
    leg(X) { const { p } = X; p('M-7.4 14 H7.6 L8.2 30 5.4 43 -6.4 43 -8.2 30Z', '#d87a2a'); p('M-8 40 H8 L8.6 46 7 49 Q15 51 12 56 H-9 Q-12 54 -8 47 L-8.6 46Z', '#5a3a1e'); p('M-8 20 H8.2 M-7.6 28 H7.8', null, '#f0c050', 1.4); },
    skirt(X) { const { p, hip, waist, flow } = X; p(`M-${waist + 1} 74 Q-${hip + 7} 94 -${hip + 10} 118 Q0 124 ${hip + 10 + flow * .3} 118 Q${hip + 7} 94 ${waist + 1} 74Z`, '#e08a2a'); p(`M-${hip + 9} 114 Q0 120 ${hip + 9 + flow * .3} 114`, null, '#f0c050', 2.6); p('M0 80 V118', null, '#b8641a', 1.2); },
    torso(X) { const { p, e, shoulder, top, waist } = X; p(`M-${shoulder} ${top + 2} Q-13 ${top - 3} -6 ${top} L6 ${top} Q13 ${top - 3} ${shoulder} ${top + 2} L${waist + 3} 74 Q0 78 -${waist + 3} 74Z`, '#e08a2a');
      p(`M-${shoulder - 2} ${top + 4} L${waist} 74 M${shoulder - 2} ${top + 4} L-${waist} 74`, null, '#b8641a', 1.4);
      e(0, top + 14, 7.4, 7.4, '#f0c050', '#252c3a', 1.2); for (let a = 0; a < 8; a++) { const t = a / 8 * 6.283; p(`M${Math.cos(t) * 7.4} ${top + 14 + Math.sin(t) * 7.4} L${Math.cos(t) * 11.2} ${top + 14 + Math.sin(t) * 11.2}`, null, '#f0c050', 1.6); } e(0, top + 14, 3, 3, '#e8f0ff', null); },   // sun disc
    belt(X) { const { p, waist } = X; p(`M-${waist + 2} 74 Q0 77 ${waist + 2} 74 V83 Q0 86 -${waist + 2} 83Z`, '#2a6a4a'); p(`M-${waist + 2} 78 Q0 81 ${waist + 2} 78`, null, '#f0c050', 1.4); },
    arm(X, side) { const { p } = X, back = side < 0; p(back ? 'M-9.6 6 L5 5 L4.6 24 Q-3 28 -8.2 23Z' : 'M-5 5 L9.4 3 L10 18 Q7 25 0 25 L-5 18Z', '#e08a2a'); p(back ? 'M-8.6 18 Q-2 22 4.6 18' : 'M-4 17 Q2 20 9 16', null, '#f0c050', 1.8); },
    head(X) { const { p, e } = X; p('M-12 -14 Q0 -22 12 -14 L9 -10 0 -17 -9 -10Z', '#f0c050'); e(0, -16, 2, 2, '#e8f0ff', '#252c3a', .8); },
  },
};
