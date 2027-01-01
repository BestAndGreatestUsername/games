// Two levels that each change one rule: marbles you can only hit in lamplight, and a board where every piece goes down twice.
{
  const col = (x, y0, y1) => Array.from({ length: Math.abs(y1 - y0) + 1 }, (_, i) => [x, y0 + Math.sign(y1 - y0) * i]);

  // ---------- lamplight: a town at night. Nobody can be hit outside the light of a street lamp, and a lamp only burns while light goes through it ----------
  const LAMPS = {
    name: 'Lamplight', scene: 'lamps', theme: 'night', mode: 'test', size: [17, 11], lives: 1, glass: 0, strength: 1, stock: { mirror: 3 }, quiet: 'Good night, everyone.', homes: true,
    blurb: 'You can only hit marbles near a lit lamp. Shoot a lamp to light it.',
    view: { half: 11.4, yaw: 0, pitch: .92, x: 0, z: .1 }, hero: [[-13, 4.2, 16], [2.5, 2.6, -4], [1.5, 1.6, 0]],
    ground: [[0, 0, 16, 10, 0, 'field'], [14, 4, 16, 6, 0, 'court']], ramps: [], blocks: [[2, 0], [7, 1], [6, 4], [1, 7], [10, 1], [12, 9], [16, 8], [4, 10]], lamps: [[0, 6, 0]], start: ['A'],
    lanterns: [[3, 4, 3.1], [9, 8, 3.1]],
    paths: { A: [[-1, 2], [5, 2], [5, 7], [11, 7], [11, 2], [15, 2], [15, 5]], B: [[2, 11], [2, 9], [8, 9], [8, 4], [13, 4], [13, 8], [15, 8], [15, 5]] },
    shots: { intro: { secs: 9, keys: [[-14, 1.6, 9, -2, 1.4, -3], [-6, 4.6, 13, 0, 1.4, -2], [2, 8, 13, 0, .4, 0]] }, big: { secs: 5, keys: [[-4, 2.6, 5, .8, 1.4, 0], [-2.4, 3.6, 6, .8, 1.6, 0]] }, won: { secs: 12, keys: [[-6, 2.2, 8, 0, 2.6, -4], [-2, 4, 12, 0, 6, -10], [3, 6, 15, 0, 9, -20]] } },
    script: [
      ['act'], ['plan', 0.563], ['wave', 'b6@1/A'], ['clear'],
      ['act'], ['gate', 'B'], ['give', { mirror: 1 }], ['plan', 0.537], ['wave', 'h6@.9/B'], ['clear'],
      ['act', 'A lamp goes out'], ['snuff', [[9, 8]]], ['lantern', [[14, 6, 3.1]]], ['give', { splitter: 1 }], ['plan', 1.37], ['wave', 'h4@1/B+b5@1/A'], ['clear'],
      ['act'], ['lantern', [[9, 8, 3.1]]], ['lamp', [16, 10, 2]], ['kit', { splitter: 3, mirror: 2 }], ['plan', 1.6], ['wave', 's5@.9/A+h5@1/B'], ['clear'],
      ['act', 'The big lamp', 'It needs strong light', 'big'], ['lantern', [[9, 5, 4.3, 1]]], ['kit', { mirror: 6, splitter: 1, lens: 1, oneway: 1 }], ['plan', 1.9], ['wave', 'g2@2.4/A+d5@.9/B'], ['clear'],
      ['act', 'Two blown out'], ['snuff', [[3, 4], [9, 8]]], ['give', { mirror: 1, lens: 1 }], ['plan', 1.93], ['wave', 'l6@.9/A+y4@1.1/B'], ['clear'],
      ['act', 'New lamps'], ['snuff', [[14, 6]]], ['lantern', [[3, 7, 3.1], [12, 6, 3.1]]], ['give', { mirror: 1, splitter: 1 }], ['plan', 2.51], ['wave', 'Z1@1/B+h8@.7/A*2'], ['clear'], ['win'],
    ],
  };

  // ---------- day and night: one palace, two halves. What you put down on one side goes down on the other, the other way round ----------
  const HALVES = {
    name: 'Day and night', scene: 'halves', theme: 'halves', mode: 'test', size: [21, 11], lives: 1, glass: 0, strength: 1, stock: { mirror: 3 }, quiet: 'Both sides are quiet.', homes: true, fold: true,
    blurb: 'Whatever you build on one side shows up on the other side too.',
    view: { half: 13.2, yaw: 0, pitch: .90, x: 0, z: .1 }, hero: [[-1.5, 5.2, 19], [0, 3.6, -4], [0, 2.4, 0]],
    ground: [[0, 0, 20, 10, 0, 'field'], [9, 5, 11, 5, 0, 'court']], ramps: [], blocks: [...col(10, 0, 4), ...col(10, 6, 10), [5, 4], [14, 7]], lamps: [[1, 10, 0], [19, 10, 2]], start: ['A', 'D'], tones: { A: 0, B: 1, C: 0, D: 1 },
    paths: { A: [[-1, 1], [3, 1], [3, 8], [7, 8], [7, 5], [10, 5]], B: [[21, 9], [16, 9], [16, 2], [12, 2], [12, 5], [10, 5]], C: [[6, -1], [6, 3], [1, 3], [1, 6], [8, 6], [8, 5], [10, 5]], D: [[14, -1], [14, 1], [18, 1], [18, 5], [10, 5]] },
    shots: { intro: { secs: 9, keys: [[-13, 2.4, 10, -3, 1.2, 0], [0, 6, 15, 0, 1, 0], [6, 8, 13, 0, .4, 0]] }, wall: { secs: 6, keys: [[-3, 4.2, 8.4, 0, .4, -.5], [3, 5, 8.8, 0, .2, -.5]] }, won: { secs: 12, keys: [[-9, 3, 9, 0, 2, -2], [0, 4.4, 14, 0, 4, -8], [9, 6, 14, 0, 5, -12]] } },
    script: [
      ['act'], ['plan', 1.3], ['wave', 'b6@1/A+b6@1/D'], ['clear'],
      ['act'], ['shut', 'D'], ['gate', 'B'], ['give', { mirror: 1 }], ['plan', 1.22], ['wave', 'h6@.9/A+h6@.9/B'], ['clear'],
      ['act'], ['shut', 'A'], ['gate', 'C'], ['give', { splitter: 1 }], ['plan', 1.25], ['wave', 'l5@.9/C+t4@1/B'], ['clear'],
      ['act'], ['shut', 'B'], ['gate', 'D'], ['lamp', [9, 0, 2]], ['lamp', [11, 0, 0]], ['kit', { splitter: 1, oneway: 1, mirror: 3 }], ['plan', 0.98], ['wave', 'g1@1/C+b5@1/D'], ['clear'],
      ['act', 'The wall falls', '', 'wall'], ['open', [...col(10, 0, 4), ...col(10, 6, 10)]], ['wait', 3.4], ['kit', { oneway: 2, mirror: 3 }], ['plan', 3.15], ['wave', 'd5@.9/C+l6@.9/D'], ['clear'],
      ['act'], ['shut', 'C'], ['gate', 'A'], ['kit', { mirror: 6, splitter: 1, lens: 1, oneway: 1 }], ['plan', 6.13], ['wave', 'y5@.9/A+h8@.8/D'], ['clear'],
      ['act'], ['shut', 'D'], ['gate', 'B'], ['give', { mirror: 1 }], ['plan', 5.6], ['wave', 'I1@1/A+h8@.7/B*2'], ['clear'], ['win'],
    ],
  };
  const MORE = { lamps: LAMPS, halves: HALVES };
  if (typeof module !== 'undefined') module.exports = MORE; else Object.assign(window.MORE_MAPS = window.MORE_MAPS || {}, MORE);
}
