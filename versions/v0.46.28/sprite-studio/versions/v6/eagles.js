// v0.18.4 Eagles: seven breeds drawn in flight (wings flap with the frame), feathered rather than fuzzy.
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
  }[id]; if (!B) return;
  const L = bob * 7;                                              // wing lift: -14 .. +14
  const wing = (dx, dy, col, edgeCol) => {                       // one wing: arm, hand and feathered trailing edge
    const x0 = -6 + dx, y0 = 80 + dy, tipY = 34 - L + dy;
    p(`M${x0} ${y0} Q${x0 + 6} ${tipY + 20} ${x0 + 34} ${tipY} L${x0 + 30} ${tipY + 11} L${x0 + 40} ${tipY + 14} L${x0 + 30} ${tipY + 23} L${x0 + 38} ${tipY + 29} L${x0 + 26} ${tipY + 34} L${x0 + 28} ${tipY + 44} L${x0 + 10} ${y0 + 6} L${x0 - 4} ${y0 + 8}Z`, col, edgeCol);
    p(`M${x0 + 6} ${y0 - 4} Q${x0 + 14} ${tipY + 24} ${x0 + 30} ${tipY + 12}`, null, mix(col, I, .35), 1.2);
  };
  wing(10, -3, mix(B.body, I, .28), null);                       // far wing
  // tail fan
  p('M22 84 L48 78 L52 86 L50 94 L22 94Z', B.tail);
  for (let i = 0; i < 4; i++) p(`M${30 + i * 5} 80 L${31 + i * 5} 94`, null, mix(B.tail, I, .35), 1);
  // body, belly, legs
  e(2, 86, 28, 12, B.body); e(-2, 93, 20, 6, B.belly, null);
  if (B.patch) { e(2, 82, 11, 5, B.patch, null); if (id === 'bonelli') for (let i = 0; i < 5; i++) p(`M${-12 + i * 5} 92 L${-12 + i * 5} 98`, null, '#5a5148', 1); }
  p('M-6 96 L-8 104 L-3 104 L-2 97Z', '#e8c44a'); p('M6 96 L5 104 L10 104 L10 97Z', '#e8c44a');
  // head, beak, eye
  e(-26, 76, 11, 10, B.head); e(-22, 84, 9, 6, B.head, null);
  p('M-35 72 Q-46 72 -44 82 Q-41 78 -36 79Z', B.beak); p('M-44 82 Q-45 86 -41 84Z', mix(B.beak, I, .5), null);
  e(-30, 73, 2.6, 2.4, B.eye, null); e(-30, 73, 1.1, 1.1, I, null); p('M-37 69 Q-31 67 -26 71', null, mix(B.head, I, .5), 1.6);
  wing(0, 0, B.body, null);                                      // near wing
  if (B.patch && id !== 'bonelli') p(`M-8 78 Q0 ${70 - L * .4} 10 ${66 - L * .6} L6 ${78 - L * .2}Z`, B.patch, null);
}
