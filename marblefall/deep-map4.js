// First light, The weave, Hourglass, Eclipse and The open eye.
{
  const row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]), one = (x, y, l, kind) => [x, y, x, y, l, kind];

  // ---------- 1. a landing at the end of an avenue of giants ----------
  const FIRST = {
    name: 'First light', scene: 'dawn', theme: 'dawn', mode: 'test', size: [15, 9], lives: 1, glass: 0, strength: 1, stock: { mirror: 2 }, quiet: 'Good morning.',
    blurb: 'Use mirrors to bounce the light across the path.',
    view: { half: 9.6, yaw: -.16, pitch: .88, x: 0, z: .3 }, hero: [[-3, 3.6, 17], [1.5, 4.0, -4], [4.4, 3.6, -3]],
    ground: [[0, 1, 14, 7, 0, 'field'], [3, 8, 11, 8, 0, 'court'], [6, 1, 8, 2, -1, ''], [6, 0, 8, 0, 0, 'bridge']], ramps: [], blocks: [[2, 5], [12, 5]],
    lamps: [[0, 4, 0]], start: ['A'],
    paths: { A: [[-1, 3], [4, 3], [4, 6], [10, 6], [10, 3], [13, 3]], B: [[7, -1], [7, 6], [10, 6], [10, 3], [13, 3]] },
    shots: { intro: { secs: 7, keys: [[-9, 1.6, 12, 0, 2, -4], [-2, 3.4, 13, 0, 2.4, -6], [2, 7, 12, 0, .6, 0]] }, bridge: { secs: 4.6, keys: [[-4.5, 3.2, 4.5, 0, 1.2, -3.4], [-3, 3.6, 5.2, 0, .8, -2.6]] }, won: { secs: 10, keys: [[-5, 2.4, 9, 0, 1.4, -2], [0, 3.6, 11, 0, 4, -10], [2, 6, 13, 0, 7, -20]] } },
    script: [
      ['act'], ['plan', 2.4], ['wave', 'b6@1.1/A'], ['clear'],
      ['act'], ['give', { mirror: 1 }], ['plan', 1.46], ['wave', 'h5@1.1/A'], ['clear'],
      ['act', '', '', 'bridge'], ['rise', [[7, 2], [7, 1]], 0, 'draw'], ['wait', 3.2], ['gate', 'B'], ['kit', { splitter: 2, mirror: 2 }], ['plan', 1.2], ['wave', 'h7@.9/A+b6@.8/B'], ['clear'],
      ['act'], ['lamp', [14, 7, 2]], ['kit', { oneway: 2, mirror: 3 }], ['plan', 1.76], ['wave', 'y4@1.3/B+b6@.8/A'], ['clear'],
      ['act'], ['rise', [[11, 4]], 1, 'ridge'], ['kit', { splitter: 1, oneway: 1, mirror: 4 }], ['plan', 0.45], ['wave', 'K1@1/A+h6@.9/B'], ['clear'], ['win'],
    ],
  };

  // ---------- 2. real time: the floor is cloth on a loom. Three bands run down, two run across, and they go in like thread ----------
  const WEAVE = {
    name: 'The weave', scene: 'loom', theme: 'noon', size: [17, 11], lives: 20, glass: 150, pay: .25, strength: 0.978, pieces: ['mirror', 'splitter', 'oneway'], quiet: 'All tied off.',
    blurb: 'Your first battle that doesn’t stop for you.',
    view: { half: 11.6, yaw: -.14, pitch: .90, x: 0, z: .5 }, hero: [[-9, 3.0, 15], [1.8, 4.6, -5], [1, 2, 0]],
    ground: [[2, 0, 4, 10, 0, 'field'], [7, 0, 9, 10, 0, 'field'], [12, 0, 14, 10, 0, 'field'], [0, 1, 16, 3, 0, 'court'], [0, 7, 16, 9, 0, 'court'], [7, 1, 9, 3, 0, 'field'], [2, 7, 4, 9, 0, 'field'], [12, 7, 14, 9, 0, 'field']], ramps: [], blocks: [[5, 3], [11, 7]],
    lamps: [[2, 10, 0]], start: ['A'],
    paths: { A: [[-1, 9], [3, 9], [3, 2], [8, 2], [8, 8], [13, 8], [13, 2], [15, 2]], B: [[8, -1], [8, 8], [13, 8], [13, 2], [15, 2]], C: [[-1, 5], [8, 5], [8, 8], [13, 8], [13, 2], [15, 2]] },
    shots: { intro: { secs: 8, keys: [[-12, 1.4, 12, 0, 3, -6], [-2, 5, 14, 0, 4, -8], [3, 8, 13, 0, .6, 0]] }, shuttle: { secs: 5, keys: [[-11, 4.6, 7, -4, .2, 0], [-8, 5.6, 9, -3.4, .2, 0]] }, won: { secs: 10, keys: [[-7, 3, 10, 0, 1, 0], [0, 6, 14, 0, 6, -10], [5, 9, 16, 0, 8, -18]] } },
    script: [
      ['act'], ['ready'], ['wave', 'b6@1.4/A'], ['wait', 23], ['wave', 'h6@.9/A'], ['wait', 23], ['fire', [[6, 'post', [[5, 3]]]]], ['wave', 'm16@.3/A*2 b5@.9/A'], ['clear', 2],
      ['act'], ['give', ['lens']], ['gate', 'B'], ['lamp', [14, 0, 2]], ['glass', 65], ['ready'],
      ['strength', 1.4], ['wave', 'b12@.6/B'], ['wait', 16], ['fire', [[5, 'ground', [[12, 5], [12, 6]]]]], ['wave', 's12@.5/B+m30@.28/B*3'], ['wait', 23], ['fire', [[8, 'post', [[11, 7]]]]], ['wave', 'h8@.9/B+b8@.8/A'], ['wait', 23], ['strength', 1.62], ['wave', 'h8@.8/A*2+s6@.7/B'], ['clear', 2],
      ['act', 'Another way in'], ['grow', [[0, 5], [1, 5], [5, 5], [6, 5]], 0], ['wait', 3], ['gate', 'C'], ['lamp', [16, 9, 2]], ['glass', 100], ['ready'],
      ['strength', 2.17], ['fire', [[6, 'ground', [[9, 0], [9, 4]]]]], ['wave', 'h14@.65/C*2'], ['wait', 16], ['fire', [[6, 'ground', [[14, 5], [14, 4]]]]], ['wave', 'm30@.28/C*3+s8@.6/A'], ['wait', 23], ['strength', 2.52], ['wave', 'g3@2/B+h8@.8/C*2'], ['wait', 23], ['fire', [[5, 'ground', [[2, 4], [2, 6]]], [14, 'ground', [[0, 1], [0, 2]]]]], ['wave', 'b8@.7/A+s10@.5/B+h6@.9/C'], ['wait', 23], ['strength', 2.88], ['fire', [[6, 'ground', [[16, 7], [16, 8]]], [15, 'ground', [[7, 4], [7, 6]]]]], ['wave', 'S1@1/C+s12@.5/A+m24@.28/B*3'], ['clear'], ['win'],
    ],
  };

  // ---------- 4. everything narrows to the middle, under a glass that turns over ----------
  const hour = [[0, 0, 3, 8, 0, 'field'], [4, 1, 4, 7, 0, 'field'], [5, 1, 5, 7, 0, 'field'], [6, 2, 8, 6, 0, 'court'], [9, 1, 10, 7, 0, 'field'], [11, 0, 14, 8, 0, 'field'], one(7, 0, 0, 'plinth'), one(7, 8, 0, 'plinth')];
  const HOURGLASS = {
    name: 'Hourglass', scene: 'hourglass', theme: 'dune', mode: 'test', size: [15, 9], lives: 1, glass: 0, strength: 1, stock: { mirror: 4, oneway: 1 }, quiet: 'Time’s up. For them.',
    blurb: 'When the hourglass flips, the doors swap.', rings: [[[4, 3], [10, 5]]],
    view: { half: 9.8, yaw: -.12, pitch: .92, x: 0, z: .3 }, hero: [[-7.5, 2.8, 13.5], [1.6, 4.4, -5], [1, 2, 0]],
    ground: hour, ramps: [], blocks: [[1, 4], [13, 4], [7, 5]], lamps: [[7, 0, 1], [0, 8, 0]], start: ['A', 'C'],
    paths: { A: [[-1, 2], [6, 2], [6, 4], [7, 4]], C: [[3, -1], [3, 6], [6, 6], [6, 4], [7, 4]], B: [[15, 6], [8, 6], [8, 4], [7, 4]], D: [[11, 9], [11, 2], [8, 2], [8, 4], [7, 4]] },
    shots: { intro: { secs: 8, keys: [[-10, 1.8, 11, 0, 5, -10], [-1, 4, 14, 0, 6, -12], [3, 8, 12, 0, .6, 0]] }, flip: { secs: 5.4, keys: [[-4, 3.6, 13.5, 0, 7.4, -14], [1, 4.4, 14.5, 0, 6.8, -14]] }, won: { secs: 10, keys: [[-7, 3, 10, 0, 1, 0], [0, 5, 14, 0, 6, -12], [4, 8, 16, 0, 8, -18]] } },
    script: [
      ['act'], ['plan', 2.29], ['wave', 'b8@.9/A'], ['clear'],
      ['act'], ['give', { mirror: 1 }], ['plan', 1.25], ['wave', 'l5@1/C+h4@1/A'], ['clear'],
      ['act', '', '', 'flip'], ['show', 'flip'], ['wait', 4.6], ['gate', 'B'], ['gate', 'D'], ['shut', 'A'], ['shut', 'C'], ['rise', [[5, 4]], 1, 'ridge'], ['lamp', [14, 0, 2]], ['kit', { splitter: 2, mirror: 3 }], ['plan', 1.6], ['wave', 's8@.7/B+m16@.3/D*2'], ['clear'],
      ['act'], ['rise', [[7, 6]], 1, 'ridge'], ['kit', { mirror: 6, oneway: 1 }], ['plan', 0.48], ['wave', 'h4@1/D+g1@1/B'], ['clear'],
      ['act', '', '', 'flip'], ['show', 'flip'], ['wait', 4.6], ['gate', 'A'], ['gate', 'C'], ['shut', 'B'], ['shut', 'D'], ['give', { oneway: 1, mirror: 1 }], ['plan', 1.06], ['wave', 'y4@1.2/A+t4@1.2/C'], ['clear'],
      ['act', 'The glass flips', '', 'flip'], ['show', 'flip'], ['wait', 4.6], ['gate', 'B'], ['gate', 'D'], ['give', { mirror: 1 }], ['plan', 0.55], ['wave', 'H1@1/A+y2@1.4/B'], ['clear'], ['win'],
    ],
  };

  // ---------- 11. real time, in the dark ----------
  const near = [], EP = { A: [[-1, 1], [15, 1], [15, 5], [8, 5]], B: [[17, 9], [1, 9], [1, 5], [8, 5]], C: [[4, -1], [4, 1], [15, 1], [15, 5], [8, 5]], F: [[12, -2], [12, 5], [8, 5]] };
  { const on = new Set(); for (const id of ['A', 'B']) for (let i = 1; i < EP[id].length; i++) { let [x, y] = EP[id][i - 1]; const [u, v] = EP[id][i]; for (;;) { on.add(x + ',' + y); if (x === u && y === v) break; x += Math.sign(u - x); y += Math.sign(v - y); } }
    for (let y = 0; y < 11; y++) for (let x = 0; x < 17; x++) { const r = Math.hypot((x - 8) / 8.6, (y - 5) / 5.6), dais = Math.abs(x - 8) <= 2 && Math.abs(y - 5) <= 2; if (dais) near.push(one(x, y, 1, 'ridge')); else if (on.has(x + ',' + y)) near.push(one(x, y, 0, 'court')); else if (r <= 1.12 && !(Math.hypot((x - 12.6) / 1.5, (y - 3.4) / 1.4) < 1 || Math.hypot((x - 3.4) / 1.5, (y - 6.6) / 1.4) < 1)) near.push(one(x, y, 0, 'field')); } }
  const ECLIPSE = {
    name: 'Eclipse', scene: 'eclipse', theme: 'eclipse', size: [17, 11], lives: 20, glass: 180, pay: .25, strength: 0.359, pieces: ['mirror', 'cobalt', 'rose', 'lens', 'oneway'], quiet: 'And there’s the sun.',
    blurb: 'The sun goes out halfway through.', air: { F: 1 },
    view: { half: 11.4, yaw: -.12, pitch: .92, x: 0, z: .3 }, hero: [[-8.5, 3.0, 15], [1.8, 5.0, -5], [1, 2, 0]],
    ground: near, ramps: [[11, 5, 2], [5, 5, 0]], blocks: [[13, 7], [3, 3]], lamps: [[2, 2, 0], [10, 7, 3]], start: ['A'], paths: EP,
    shots: { intro: { secs: 8, keys: [[-11, 1.6, 11, 0, 5, -8], [-1, 4, 15, 0, 7, -14], [3, 8, 13, 0, .6, 0]] }, dark: { secs: 6, keys: [[-3, 2.4, 13, 1, 9, -20], [1, 3.4, 13.5, 1, 10, -20]] }, won: { secs: 11, keys: [[-7, 3, 10, 0, 1, 0], [0, 4, 14, 1, 8, -18], [2, 7, 16, 1, 10, -24]] } },
    script: [
      ['act'], ['ready'], ['wave', 'b10@.9/A'], ['wait', 23], ['wave', 'c5@1/A+m14@.3/A*2'], ['wait', 23], ['fire', [[6, 'post', [[3, 3]]]]], ['wave', 'h8@.8/A*2 s6@.6/A'], ['clear', 2],
      ['act', 'Darkness'], ['give', ['splitter', 'sorter']], ['gate', 'B'], ['lamp', [14, 8, 2]], ['glass', 65], ['ready'],
      ['strength', 0.58], ['wave', 'h14@.65/B*2'], ['wait', 16], ['fire', [[5, 'ground', [[0, 2], [0, 3]]]]], ['wave', 's12@.5/B'], ['wait', 23], ['fire', [[6, 'post', [[13, 7]]]]], ['wave', 'm30@.27/B*3'], ['wait', 23], ['strength', 0.453], ['fire', [[8, 'ground', [[4, 10], [5, 10]]]]], ['wave', 'a6@.9/B+r6@.9/A'], ['wait', 23], ['wave', 'n1@1/B+e6@.8/B*2+s10@.5/A'], ['clear', 2],
      ['act'], ['give', ['amber', 'well']], ['shatter', [[12, 0], [12, 2]], .9, .3], ['gate', 'F'], ['lamp', [6, 3, 1]], ['glass', 90], ['ready'],
      ['strength', 0.48], ['wave', 'w12@.7/F'], ['wait', 16], ['fire', [[6, 'ground', [[16, 6], [16, 7]]]]], ['wave', 'w8@.8/F+c10@.7/A'], ['wait', 23], ['strength', 0.08], ['wave', 'M1@1/B'], ['wait', 16], ['strength', 0.47], ['fire', [[5, 'ground', [[8, 0], [9, 0]]]]], ['wave', 'q4@1.5/A+w6@.8/F'], ['wait', 23], ['wave', 'm36@.26/A*3+w10@.7/F+c4@.9/B'], ['wait', 23], ['strength', 0.08], ['wave', 'M1@1/B'], ['wait', 5], ['strength', 0.34], ['fire', [[4, 'ground', [[10, 10], [11, 10]]], [12, 'ground', [[0, 7], [0, 8]]]]], ['wave', 's12@.5/A+w8@.8/F'], ['clear'], ['win'],
    ],
  };

  // ---------- 12. the last one: the floor is an eye, and so is what hangs over it ----------
  const lid = []; for (let y = 0; y < 15; y++) for (let x = 0; x < 27; x++) { const dx = x - 13, dy = y - 7, d = Math.hypot(dx, dy); if (Math.abs(dy) > 7.7 * (1 - (dx / 13.6) ** 2)) continue; if (d <= 2.3) continue; const ring = dy === 0 && Math.abs(dx) === 6 || Math.abs(dx) <= 5 && Math.abs(dy) <= 4 && d <= 6.3; /* the two roads go through the wall, not over it */ lid.push(one(x, y, ring || Math.abs(dx) > 6 ? 0 : dx === 0 && dy > 0 ? 0 : x === 9 && y < 3 && y > 0 ? 2 - y : y <= 1 ? 2 : 1, ring ? 'court' : Math.abs(dx) > 6 ? 'field' : 'ridge')); }
  const OPEN_EYE = {
    name: 'The open eye', scene: 'eye', theme: 'eye', mode: 'test', size: [27, 15], lives: 1, glass: 0, strength: 1, stock: { mirror: 3, splitter: 1 }, quiet: 'It’s shut.',
    blurb: 'Something huge is chained up over this one.', air: { F: 2 },
    view: { half: 15.6, yaw: -.10, pitch: .90, x: 0, z: .4 }, hero: [[9, 2.6, 16], [-5, 7.6, -14], [-1.2, 7, -14]],
    ground: lid, ramps: [[9, 1, 3], [9, 2, 3]], blocks: [[8, 9], [18, 5]], lamps: [[3, 8, 0], [11, 9, 3]], start: ['A'],
    paths: { A: [[-1, 7], [9, 7], [9, 3], [17, 3], [17, 11], [13, 11], [13, 13]], B: [[27, 7], [17, 7], [17, 3], [9, 3], [9, 11], [13, 11], [13, 13]], C: [[9, -12], [9, 3], [17, 3], [17, 11], [13, 11], [13, 13]], F: [[16, -2], [16, 5], [13, 5], [13, 13]] },
    shots: {
      intro: { secs: 10, keys: [[-15, 1.2, 14, 0, 4, -8], [-3, 3, 18, 0, 11, -24], [5, 10, 17, 0, .4, 0]] }, look: { secs: 6, keys: [[-2, 2.6, 15, 0, 12, -30], [1, 3.4, 16, 0, 13, -30]] }, topple: { secs: 6.4, keys: [[-15, 4.5, 3, -3, 5.5, -17], [-11, 6.5, 6, -3, 1.4, -10]] },
      seals: { secs: 7, keys: [[-10, 5.2, 13, 0, 5, -8], [3, 7.4, 15.5, 0, 3, -5]] }, won: { secs: 13, keys: [[-7, 3, 15, 0, 10, -26], [0, 4, 18, 0, 3, -26], [5, 8, 20, 0, 1, -14]] },
    },
    script: [
      ['act'], ['plan', 2.23], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['give', { lens: 1 }], ['plan', 1.36], ['wave', 'h5@1.1/A+b5@.9/A'], ['clear'],
      ['act', 'It’s awake', '', 'look'], ['show', 'wake'], ['gate', 'B'], ['lamp', [23, 6, 2]], ['kit', { oneway: 2, mirror: 4, splitter: 1 }], ['plan', 0.821], ['wave', 'g2@2.6/B'], ['clear'],
      ['act'], ['kit', { mirror: 5, splitter: 1, lens: 1, oneway: 1 }], ['plan', 4.1], ['wave', 'b6@.8/B+h6@.8/A'], ['clear'],
      ['act', '', '', 'topple'], ['show', 'topple'], ['wait', 4.6], ['gate', 'C'], ['shatter', [[16, 0], [16, 1], [16, 2]], .9, .25], ['gate', 'F'], ['lamp', [13, 0, 1]], ['give', { rose: 1, mirror: 1 }], ['plan', 1.6], ['wave', 'w6@1/F+h6@.8/C'], ['clear'],
      ['act'], ['give', { splitter: 1, lens: 1 }], ['plan', 1.57], ['wave', 'y3@1.4/C+h6@.9/A'], ['clear'],
      ['act'], ['lamp', [16, 4, 2, 'rapid']], ['kit', { cannon: 1, mirror: 5, splitter: 2, lens: 1 }], ['plan', 0.516], ['wave', 'E2@2.6/F+g2@2.6/C'], ['clear'],
      ['act', 'Three seals', '', 'seals'], ['lamp', [7, 11, 0]], ['boss', 'seal', [6, 5], 1], ['boss', 'seal', [18, 1], 0], ['boss', 'seal', [18, 12], 3], ['kit', { mirror: 7 }], ['plan', 0.47], ['wave', 'h10@.7/B+s10@.6/A'], ['loop', ['h8@.8/A+w4@1/F', 'g2@2/C+s8@.6/B', 'h8@.8/B+m16@.3/A*2'], 20], ['clear'], ['win'],
    ],
  };

  const M = { first: FIRST, weave: WEAVE, hourglass: HOURGLASS, eclipse: ECLIPSE, eye: OPEN_EYE };
  if (typeof module !== 'undefined') module.exports = M; else window.MORE_MAPS = Object.assign(window.MORE_MAPS || {}, M);
}
