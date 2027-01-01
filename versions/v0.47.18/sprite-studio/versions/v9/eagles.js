// Eagles: thirteen breeds drawn in flight (wings flap with the frame), feathered rather than fuzzy.
// Faces LEFT. Body floats around y=84 so the world can hover it like Lumen. Recipe: b = body, t = head and nape, h = pale.
export function drawEagle(k, id) {
  const { p, e, I, mix, bob } = k;
  const B = {
    golden: { body: '#5a3f26', head: '#c8963e', tail: '#4a3320', beak: '#d9b04a', patch: null, belly: '#6b4a2c', eye: '#e8b030' },
    bonelli: { body: '#3d3631', head: '#4a423b', tail: '#8a8d92', beak: '#c8c4a8', patch: '#f1ece2', belly: '#f1ece2', eye: '#e8c030' },
    steppe: { body: '#6e5236', head: '#7c5e3c', tail: '#4a3a28', beak: '#c8a83c', patch: null, belly: '#7a5c3a', eye: '#5a3a1c' },
    tawny: { body: '#a9783d', head: '#b88b4c', tail: '#8a5e2c', beak: '#d8b84a', patch: null, belly: '#c49a5a', eye: '#d8a030' },
    eastern_imperial: { body: '#33261c', head: '#e2b96a', tail: '#4a4a52', beak: '#6a6a70', patch: '#f4ede0', belly: '#3d2e22', eye: '#c8a030' },
    spanish_imperial: { body: '#2e231b', head: '#f2e3b4', tail: '#46464e', beak: '#6a6a70', patch: '#fbf8ee', belly: '#3a2c22', eye: '#c8a030' },
    bald: { body: '#4a3626', head: '#fbfaf5', tail: '#fbfaf5', beak: '#f2c230', patch: null, belly: '#52402e', eye: '#f0d040' },
    white_tailed: { body: '#785b40', head: '#b89c77', tail: '#eee9dd', beak: '#e8b62d', belly: '#9f7c55', eye: '#e8c050', feet: '#e6b832', layered: true },
    philippine: { body: '#6d7177', head: '#b7b4ad', tail: '#666b72', beak: '#a5a7a9', belly: '#e2ded5', eye: '#9ea9a7', feet: '#c4a34b', crest: 'shaggy', layered: true },
    harpy: { body: '#30353b', head: '#bfc5c9', tail: '#8d969b', beak: '#626970', belly: '#f5f2e9', eye: '#d4b55d', feet: '#c9a442', crest: 'smooth', layered: true, band: true },
    stellers_sea: { body: '#353c43', head: '#41474c', tail: '#fff8e9', beak: '#d7a31b', belly: '#f4f0e8', patch: '#fff8ee', eye: '#d9aa31', feet: '#d7a31b', layered: true, heavyBeak: true },
    martial: { body: '#4e382b', head: '#624937', tail: '#82715d', beak: '#a2a09a', belly: '#f3eee6', eye: '#dfb93d', feet: '#d4b64d', layered: true, spots: true },
    wedge_tailed: { body: '#624632', head: '#876341', tail: '#513a2d', beak: '#b7aa91', belly: '#886346', eye: '#d5a443', feet: '#cba14a', layered: true, wedge: true, speckled: true },
  }[id]; if (!B) throw new Error('Unknown eagle artwork: '+id);
  const L = bob * 7;                                              // wing lift: -14 .. +14
  const wing = (dx, dy, col, edgeCol) => {                       // one wing: arm, hand and feathered trailing edge
    const x0 = -6 + dx, y0 = 80 + dy, tipY = 34 - L + dy;
    p(`M${x0} ${y0} Q${x0 + 6} ${tipY + 20} ${x0 + 34} ${tipY} L${x0 + 30} ${tipY + 11} L${x0 + 40} ${tipY + 14} L${x0 + 30} ${tipY + 23} L${x0 + 38} ${tipY + 29} L${x0 + 26} ${tipY + 34} L${x0 + 28} ${tipY + 44} L${x0 + 10} ${y0 + 6} L${x0 - 4} ${y0 + 8}Z`, col, edgeCol);
    if (B.layered) {
      for (let i=0;i<4;i++) {
        const x=x0+14+i*4, y=tipY+21+i*6;
        p(`M${x-8} ${y+10} Q${x} ${y-1} ${x+9} ${y-5} Q${x+4} ${y+7} ${x-8} ${y+10}Z`, mix(col,i%2?'#e9d8ba':I,i%2?.20:.18),null);
      }
      if (B.speckled) for(let i=0;i<6;i++) e(x0+12+i%3*7,tipY+27+Math.floor(i/3)*9,1.9,1.3,'#b48b60',null);
    }
    p(`M${x0 + 6} ${y0 - 4} Q${x0 + 14} ${tipY + 24} ${x0 + 30} ${tipY + 12}`, null, mix(col, I, .35), 1.2);
  };
  wing(10, -3, mix(B.body, I, .28), null);                       // far wing
  // tail fan
  p(B.wedge?'M22 84 L47 78 L66 87 L47 98 L22 94Z':'M22 84 L48 78 L52 86 L50 94 L22 94Z', B.tail);
  for (let i = 0; i < 4; i++) p(`M${30 + i * 5} 80 L${31 + i * 5} 94`, null, mix(B.tail, I, .35), 1);
  // body, belly, legs
  e(2, 86, 28, 12, B.body); e(-2, 93, 20, 6, B.belly, null);
  if (B.patch) { e(2, 82, 11, 5, B.patch, null); if (id === 'bonelli') for (let i = 0; i < 5; i++) p(`M${-12 + i * 5} 92 L${-12 + i * 5} 98`, null, '#5a5148', 1); }
  p('M-6 96 L-8 104 L-3 104 L-2 97Z', B.feet || '#e8c44a'); p('M6 96 L5 104 L10 104 L10 97Z', B.feet || '#e8c44a');
  if (B.spots || B.speckled) for(let i=0;i<6;i++) e(-15+i*5,94+i%2*2,1.45,1.2,B.spots?'#6d5441':'#c19a71',null);
  if (B.band) p('M-26 84 Q-18 90 -6 92 L-9 96 Q-22 94 -28 88Z','#34383e',null);
  // head, beak, eye
  e(-26, 76, 11, 10, B.head); e(-22, 84, 9, 6, B.head, null);
  if(B.crest==='shaggy') p('M-34 70 L-29 54 -25 62 -17 49 -18 64 -8 55 -14 72 -17 84 -28 83Z',B.head);
  if(B.crest==='smooth') p('M-34 69 Q-31 58 -25 53 Q-21 52 -20 63 Q-13 53 -9 60 Q-9 70 -17 79Z',B.head);
  p(B.heavyBeak?'M-35 70 Q-51 68 -48 83 L-44 88 Q-42 79 -35 79Z':'M-35 72 Q-46 72 -44 82 Q-41 78 -36 79Z', B.beak); p('M-44 82 Q-45 86 -41 84Z', mix(B.beak, I, .5), null);
  e(-30, 73, 2.6, 2.4, B.eye, null); e(-30, 73, 1.1, 1.1, I, null); p('M-37 69 Q-31 67 -26 71', null, mix(B.head, I, .5), 1.6);
  wing(0, 0, B.body, null);                                      // near wing
  if (B.patch && id !== 'bonelli') p(`M-8 78 Q0 ${70 - L * .4} 10 ${66 - L * .6} L6 ${78 - L * .2}Z`, B.patch, null);
}
