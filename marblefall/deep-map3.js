// The climb: a tower with its front torn away. They walk up it in a spiral, between the outer wall and the core,
// and light gets at them through the holes in the wall, or by flying in level with a higher floor.
{
  const row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]), col = (x, y0, y1) => row(x, y0, y1).map(([y, q]) => [q, y]);
  // floors: the corridor is 0, the first terrace and what is left of the outer wall are 2, the top is 4. Middle of the tower: 12, 7
  const TOWER = {
    pieces: ['mirror', 'lens', 'splitter', 'oneway', 'sorter'], name: 'The climb', scene: 'tower', theme: 'storm', size: [25, 15], lives: 20, glass: 150, pay: .25, strength: 0.648, quiet: 'Long way down.',
    blurb: 'They’re climbing the stairs, and you’re at the top.', sealed: [[4, 0, 5], [5, 0, 4], [6, 0, 5], [18, 0, 5], [4, 1, 5], [5, 1, 5], [3, 2, 3], [4, 2, 3], [3, 3, 2], [4, 3, 2]],
    view: { half: 15.4, yaw: -.16, pitch: .92, x: -.2, z: .4 }, hero: [[-17, -3, 22], [4, 2.5, -2], [1, 0, 0]],
    ground: [
      [6, 1, 18, 13, 0, 'field'], [8, 3, 16, 11, 2, 'ridge'], [10, 5, 14, 9, 4, 'court'], // corridor, terrace, top
      [7, 0, 17, 0, 2, 'wall'], [5, 2, 5, 3, 2, 'wall'], [5, 9, 5, 9, 2, 'wall'], [19, 2, 19, 4, 2, 'wall'], [19, 10, 19, 10, 2, 'wall'], [8, 14, 9, 14, 2, 'wall'], [14, 14, 16, 14, 2, 'wall'], // the outer wall, what stands of it
      [18, 5, 18, 5, 0, 'field'], [18, 6, 18, 6, 1, 'field'], [17, 7, 18, 7, 2, 'ridge'], [18, 8, 18, 8, 1, 'field'], [18, 9, 18, 9, 0, 'field'], // stairs up to the terrace, from both sides
      [8, 9, 8, 9, 2, 'ridge'], [8, 8, 8, 8, 3, 'ridge'], [8, 7, 9, 7, 4, 'court'], [8, 6, 8, 6, 3, 'ridge'], [8, 5, 8, 5, 2, 'ridge'], // and to the top
      [0, 10, 1, 12, 0, 'court'], [23, 2, 24, 4, 2, 'court'], [0, 3, 1, 5, 4, 'court'], // three stumps outside, for the cannons
    ],
    ramps: [[18, 5, 1], [18, 6, 1], [18, 8, 3], [18, 9, 3], [8, 9, 3], [8, 8, 3], [8, 6, 1], [8, 5, 1]], blocks: [],
    lamps: [[1, 11, 0]], start: ['A'],
    paths: {
      A: [[5, 6], [6, 6], [6, 1], [18, 1], [18, 7], [16, 7], [16, 11], [8, 11], [8, 7], [12, 7]],
      A2: [[5, 6], [6, 6], [6, 13], [18, 13], [18, 7], [16, 7], [16, 3], [8, 3], [8, 7], [12, 7]],
      B: [[25, 7], [16, 7], [16, 3], [8, 3], [8, 7], [12, 7]],
      F: [[-1, 9], [7, 9], [7, 7], [12, 7]],
    }, air: { F: 4 },
    shots: {
      intro: { secs: 9, keys: [[-15, 1.5, 12, 0, 1, 0], [-4, 3.5, 15, 0, 3, -2], [9, 8, 14, 0, 2.6, -1]] }, falls: { secs: 5.5, keys: [[-7, 6.5, 2.5, 0, .6, -5.5], [2.5, 7.5, 3, 0, .2, -5.5]] },
      bridge: { secs: 6, keys: [[15.5, 6, 9, 9.5, 1.6, 0], [10, 6.5, 9.5, 8.5, 1.6, -1]] }, bottom: { secs: 6, keys: [[-12, 6, 12, 0, 0, 3], [3, 8, 14, 0, -.6, 3]] },
      won: { secs: 11, keys: [[-9, 3, 11, 0, 2, 0], [3, 7, 14, 0, 4, -2], [11, 12, 13, 0, 5, -3]] },
    },
    script: [
      ['act'], ['ready'], ['wave', 'b8@.9/A'], ['wait', 23], ['wave', 'm20@.3/A*2+b6@.8/A'], ['clear', 4],
      ['act'], ['give', ['rose', 'well']], ['lamp', [23, 2, 2]], ['glass', 55], ['ready'],
      ['strength', 0.713], ['wave', 'h10@.75/A*2'], ['wait', 16], ['fire', [[5, 'ground', [[10, 0], [11, 0]]]]], ['wave', 's12@.5/A'], ['wait', 23], ['strength', 0.501], ['fire', [[8, 'ground', [[19, 2], [19, 3]]]]], ['wave', 'g2@2.5/A+m24@.3/A*3'], ['clear', 4],
      ['act', 'The stairs fall'], ['give', ['amber']], ['gate', 'A2', 1], ['shatter', [[7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1], [14, 1], [15, 1], [16, 1], [17, 1], [17, 2], [16, 2], [15, 2], [14, 2], [13, 2], [12, 2], [11, 2], [10, 2], [9, 2], [8, 2], [7, 2], [6, 1], [6, 2], [6, 3], [18, 1], [18, 2], [18, 3], [18, 4]], 1.2, 0.07], ['reroute', 'A', 'A2'], ['glass', 55], ['ready'],
      ['strength', 0.827], ['wave', 's16@.42/A2'], ['wait', 16], ['fire', [[6, 'ground', [[14, 14], [15, 14]]]]], ['wave', 'm42@.27/A2*3'], ['wait', 23], ['strength', 0.701], ['fire', [[5, 'ground', [[8, 14], [9, 14]]]]], ['wave', 'h10@.7/A2*2'], ['clear', 4],
      ['act'], ['give', ['cobalt']], ['grow', [[19, 7], [20, 7], [21, 7], [22, 7], [23, 7], [24, 7]], 2], ['gate', 'B'], ['glass', 55], ['ready'],
      ['strength', 0.878], ['wave', 's16@.45/B'], ['wait', 16], ['fire', [[6, 'ground', [[15, 0], [16, 0], [17, 0]]]]], ['wave', 'd9@.9/B'], ['wait', 23], ['strength', 0.674], ['wave', 't6@1/A2+e8@.7/B*2'], ['clear', 4],
      ['act'], ['gate', 'F'], ['lamp', [1, 5, 0]], ['glass', 55], ['ready'],
      ['strength', 0.5], ['wave', 'w10@.8/F'], ['wait', 16], ['fire', [[4, 'ground', [[5, 2], [5, 3]]], [12, 'ground', [[19, 10]]]]], ['wave', 's12@.5/A2+w6@.9/F'], ['wait', 23], ['wave', 'm30@.28/A2*3+w8@.8/F+h8@.7/A2*2'], ['clear', 4],
      ['act', 'The bottom falls'], ['shatter', [[6, 13], [7, 13], [8, 13], [9, 13], [10, 13], [11, 13], [12, 13], [13, 13], [14, 13], [15, 13], [16, 13], [17, 13], [18, 13], [18, 12], [17, 12], [16, 12], [15, 12], [14, 12], [13, 12], [12, 12], [11, 12], [10, 12], [9, 12], [8, 12], [7, 12], [6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [6, 5], [6, 4], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7], [7, 8], [7, 9], [7, 10], [7, 11], [17, 11], [17, 10], [17, 9], [17, 8], [18, 10], [18, 11], [17, 6], [17, 5], [17, 4], [17, 3]], 1.2, 0.06], ['reroute', 'A2', 'B'], ['glass', 65], ['ready'],
      ['strength', 0.66], ['wave', 'c10@.7/B'], ['wait', 23], ['strength', 0.3], ['wave', 'C1@1/B'], ['wait', 16], ['strength', 0.70], ['fire', [[8, 'ground', [[11, 11], [12, 11], [13, 11]]]]], ['wave', 'u3@2.6/B+w8@.8/F'], ['wait', 23], ['wave', 'U1@1/F+m36@.27/B*3+c5@.9/B'], ['clear'], ['win'],
    ],
  };
  // Four arms winding into the middle, each the same as the last a quarter turn on. The floor they are on turns too, and takes the mirrors with it.
  const C = [10, 7], rel = (dx, dy, q = 0) => { for (; q > 0; q--) [dx, dy] = [-dy, dx]; return [C[0] + dx, C[1] + dy]; }, arm = q => [[3, -8], [3, -3], [-2, -3], [-2, -1], [0, -1], [0, 0]].map(([a, b]) => rel(a, b, q));
  const roundFloor = []; for (let y = 0; y < 15; y++) for (let x = 0; x < 21; x++) { const d = Math.hypot(x - C[0], y - C[1]); if (d <= 7.4) roundFloor.push([x, y, x, y, 0, d <= 5.4 ? 'court' : 'field']); } for (const q of [0, 1, 2, 3]) { const [x, y] = rel(3, -7, q); roundFloor.push([x, y, x, y, 0, 'court']); }
  const wall = (dx, dy, q) => { const [x, y] = rel(dx, dy, q); roundFloor.push([x, y, x, y, 2, 'ridge']); };
  wall(-3, -4); wall(-2, -4); wall(4, -1, 0); wall(4, 0, 0); wall(-1, 4, 0); wall(1, 5, 0); // what stands on the dial, and turns with it
  const PINWHEEL = {
    name: 'Pinwheel', scene: 'dial', theme: 'onyx', disc: C, mode: 'test', size: [21, 15], lives: 1, glass: 66, strength: 1, pieces: ['mirror'], quiet: 'Round and round.', seals: [[...rel(-5, -1), 1, 1], [...rel(-4, 2), 3, 1], [...rel(2, -4), 1, 1]], // mirrors that belong to the floor, and go round with it
    blurb: 'The whole floor turns after every wave.',
    view: { half: 11.6, yaw: -.12, pitch: .96, x: 0, z: .2 }, hero: [[-12, 1.6, 16], [1.6, 4.0, -3], [-1, 4.2, -3]],
    ground: roundFloor, ramps: [], blocks: [], lamps: [[4, 6, 0]], start: ['A', 'B', 'D', 'E'], paths: { A: arm(3), B: arm(0), D: arm(1), E: arm(2) },
    shots: {
      intro: { secs: 8, keys: [[-13, 2.5, 12, 0, 1, -2], [-3, 5, 15, 0, 1, -2], [6, 9, 13, 0, .6, 0]] }, turn: { secs: 5.4, keys: [[-9, 4.2, 10, 0, -.4, 0], [-1, 6.4, 12.4, 0, 0, 0]] },
      won: { secs: 11, keys: [[-9, 3, 11, 0, 1, 0], [3, 6, 13, 0, 2, -3], [11, 9, 12, 0, 3, -4]] },
    },
    script: [
      ['act'], ['plan', 1.78], ['wave', 'b8@1/A'], ['clear'],
      ['act', 'The floor turns', '', 'turn'], ['spin', C, 5.4], ['wait', 4.4], ['lamp', [16, 8, 2]], ['glass', 24], ['plan', 1.34], ['wave', 'h6@.9/A+m18@.3/A*3'], ['clear'],
      ['act'], ['kit', ['mirror', 'splitter'], 140], ['plan', 1.68], ['wave', 'b6@.9/A+e6@.9/B'], ['clear'],
      ['act', '', '', 'turn'], ['spin', C, 5.4], ['wait', 4.4], ['kit', ['mirror', 'lens', 'oneway'], 180], ['plan', 1.36], ['wave', 'd5@.7/B+b8@.7/A'], ['clear'],
      ['act'], ['lamp', [...rel(0, -5), 1]], ['give', ['splitter']], ['glass', 40], ['plan', 1.42], ['wave', 's8@.7/D+l4@1/A+b6@.8/B'], ['clear'],
      ['act', '', '', 'turn'], ['spin', C, 5.4], ['wait', 4.4], ['rise', [[10, 12]], 1, 'ridge'], ['kit', ['mirror', 'lens', 'splitter'], 250], ['plan', 0.83], ['wave', 'n1@1/E+m24@.3/E*3+l5@.9/D'], ['clear'],
      ['act', '', '', 'turn'], ['spin', C, 5.4], ['wait', 4.4], ['kit', ['mirror', 'well', 'cobalt', 'rose', 'amber'], 420], ['plan', 1.87], ['wave', 'i4@1/E P1@1/E'], ['clear'], ['win'],
    ],
  };
  const M = { tower: TOWER, pinwheel: PINWHEEL };
  if (typeof module !== 'undefined') module.exports = M; else window.MORE_MAPS = Object.assign(window.MORE_MAPS || {}, M);
}
