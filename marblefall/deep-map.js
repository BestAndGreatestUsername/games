// The bridge: a field, a white citadel, and one crossing over a river of lava.
const row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]);
const THE_BRIDGE = {
  name: 'The bridge', quiet: 'Held.', scene: 'citadel', theme: 'lava', blurb: 'Hold them off for as long as the bridge stands.', size: [25, 13], lives: 20, glass: 170, pay: .25, strength: 0.46, pieces: ['mirror', 'splitter', 'oneway', 'lens', 'sorter'],
  ground: [ // x0, y0, x1, y1, level, kind
    [0, 0, 9, 12, 0, 'field'], [0, 0, 9, 2, 1, 'ridge'], [10, 5, 15, 7, 0, 'bridge'], [16, 3, 24, 9, 0, 'court'], [16, 0, 24, 2, 1, 'wall'], [16, 10, 24, 12, 1, 'wall'],
    [2, 11, 2, 11, 1, 'plinth'], [6, 11, 6, 11, 1, 'plinth'],
  ],
  ramps: [[8, 3, 3], [22, 3, 3]], // which way is up
  blocks: [[2, 4], [3, 10], [1, 8], [18, 4], [18, 8]],
  lamps: [[16, 4, 2]],
  start: ['A'],
  paths: {
    A: [[-1, 6], [4, 6], [4, 8], [8, 8], [8, 6], [23, 6]],
    B: [[2, -1], [2, 1], [8, 1], [8, 6], [23, 6]],
    A2: [[-1, 6], [4, 6], [4, 8], [8, 8], [8, 9], [20, 9], [20, 6], [23, 6]],
    B2: [[2, -1], [2, 1], [8, 1], [8, 9], [20, 9], [20, 6], [23, 6]],
    C: [[-1, 2], [22, 2], [22, 6], [23, 6]],
  },
  script: [
      ['act'], ['gate', 'A', 1], ['rot', [0, 6], 1.6, 0.5], ['ready'], ['wave', 'b6@1.4/A'], ['wait', 23], ['wave', 'h6@.9/A'], ['wait', 23], ['fire', [[5, 'post', [[2, 4]]]]], ['wave', 'm20@.3/A*2+s5@.8/A'], ['clear', 2], ['omen', 'B'], ['wait', 3],
      ['act'], ['give', ['rose', 'well']], ['gate', 'B'], ['rot', [2, 0], 2.2, 0.6], ['lamp', [16, 1, 2]], ['glass', 65], ['ready'],
      ['strength', 0.59], ['wave', 's16@.42/B'], ['wait', 16], ['fire', [[2, 'ground', [[12, 5]]], [13, 'ground', [[13, 7]]]]], ['wave', 'h16@.62/B*2'], ['wait', 23], ['strength', 0.506], ['wave', 'm30@.28/A*3+g1@1/B'], ['wait', 23], ['fire', [[2, 'ground', [[11, 7]]], [8, 'post', [[18, 4]]], [15, 'ground', [[14, 5]]]]], ['wave', 'n1@1/A+h8@.7/A*2+e6@.9/B'], ['clear', 3],
      ['act', 'The bridge falls'], ['give', ['amber', 'cobalt']], ['fire', [[0, 'ground', [[12, 6], [12, 7], [11, 6], [11, 5]]], [1.3, 'ground', [[13, 6], [13, 5], [14, 6], [14, 7]]]]], ['wait', 6.4], ['grow', [[10, 9], [11, 9], [12, 9], [13, 9], [14, 9], [15, 9]], 0], ['wait', 1.2], ['gate', 'A2', 1], ['reroute', 'A', 'A2'], ['gate', 'B2', 1], ['reroute', 'B', 'B2'], ['rot', [15, 9], 1.6, 0.5], ['lamp', [16, 11, 2]], ['glass', 75], ['ready'],
      ['strength', 0.926], ['wave', 's16@.42/B2'], ['wait', 16], ['wave', 'm42@.27/A2*3'], ['wait', 23], ['strength', 0.787], ['wave', 'c8@.8/B2+l8@.9/A2'], ['wait', 23], ['fire', [[3, 'post', [[18, 8]]], [14, 'wall', [[18, 10], [19, 10], [18, 11], [19, 11]], 0]]], ['wave', 'g2@3/A2+e8@.7/B2*2'], ['clear', 3], ['omen', 'C'], ['wait', 3],
      ['act'], ['grow', [[10, 2], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2]], 1], ['gate', 'C'], ['rot', [0, 2], 3.4, 0.6], ['lamp', [20, 12, 3, 'rapid']], ['glass', 100], ['ready'],
      ['strength', 1.13], ['wave', 's18@.4/C'], ['wait', 16], ['fire', [[3, 'wall', [[17, 0], [18, 0], [17, 1], [18, 1]], 0], [9, 'show:reply'], [16, 'wall', [[22, 10], [23, 10], [22, 11], [23, 11]], 0]]], ['wave', 'u3@2.4/C+h10@.7/C*2'], ['wait', 23], ['strength', 0.364], ['wave', 'C1@1/C'], ['wait', 16], ['strength', 0.995], ['wave', 'm36@.28/B2*3+b10@.7/C'], ['wait', 23], ['fire', [[8, 'show:reply2'], [13, 'edge', [[5, 12], [6, 12], [7, 12], [8, 12], [9, 12]], 1]]], ['wave', 'n1@1/C+e8@.7/C*2+h8@.7/A2*2'], ['clear', 3], ['wait', 2],
      ['act', 'Strike the heart', '', 'heart'], ['rise', [[1, 10], [1, 9], [0, 10], [0, 9], [0, 11], [1, 11]], 0, 'field'],
      ['strength', 0.62], ['boss', 'heart', [1, 10]], ['rot', [1, 10], 1.9, 0.8], ['strength', 0.58], ['glass', 130], ['ready'], ['loop', ['b14@.55/A2+m18@.3/C*3', 'h12@.7/A2*2+s8@.5/B2', 'g2@2/C+e8@.7/A2*2', 'n1@1/B2+b12@.55/B2+c6@.9/A2', 'h10@.7/C*2+m24@.3/B2*3'], 27],
    ],
};
const col = (x, y0, y1) => row(x, y0, y1).map(([y, xx]) => [xx, y]);
// Twin spires: two stepped towers over a green deep. Light only meets what stands on its own floor, so each cannon owns a terrace.
const TWIN_SPIRES = {
  name: 'Twin spires', scene: 'spires', theme: 'acid', mode: 'test', size: [23, 11], lives: 1, glass: 150, strength: 0.475, pieces: ['mirror'], quiet: 'Quiet over there.',
  blurb: 'Your cannons are stuck on the wrong tower.',
  view: { half: 14, yaw: -.05, pitch: .88, x: -1.1, z: .9 }, hero: [[-5, 1.6, 29], [2.2, 7.4, -6], [6.4, 7.6, -8]],
  ground: [[0, 0, 2, 10, 3, 'ridge'], [3, 0, 4, 10, 2, 'ridge'], [5, 0, 6, 10, 1, 'ridge'], [7, 0, 8, 10, 0, 'field'], [9, 5, 13, 5, 0, 'bridge'], [14, 0, 15, 10, 0, 'court'], [16, 0, 17, 10, 1, 'court'], [18, 0, 19, 10, 2, 'court'], [20, 0, 22, 10, 3, 'court']],
  ramps: [[3, 9, 2], [5, 1, 2], [7, 9, 2]], blocks: [],
  lamps: [[20, 10, 2], [18, 4, 2]], start: ['A'],
  paths: { A: [[1, -1], [1, 9], [4, 9], [4, 1], [6, 1], [6, 9], [8, 9], [8, 5], [15, 5]], B: [[6, -1], [6, 9], [8, 9], [8, 5], [15, 5]], C: [[4, 11], [4, 1], [6, 1], [6, 9], [8, 9], [8, 5], [15, 5]] },
  shots: {
    intro: { secs: 8, keys: [[-13, 6.5, 9, -4, 2, -1], [-3, 1.2, 13, 2, 1.2, 0], [6, 5.5, 12, 1, 2, 0]] }, wake: { secs: 5, keys: [[1, 3.2, 8, 6.5, 1.4, 0], [3.5, 3.4, 6, 7, 1.4, 1]] }, rot: { secs: 5, keys: [[-3, 5.6, 8.5, -10, 2.6, 2.5], [-5.5, 5, 7.5, -10, 2.4, 3]] },
    gate: { secs: 5, keys: [[-1, 3.4, 1, -5, 1.4, -5], [-2, 3.8, .5, -5, 1.2, -4]] }, rise: { secs: 5.5, keys: [[-3, 1.2, 11, 0, 1.4, 0], [3.4, 4.4, 9.5, 0, 1.8, 0]] }, fall: { secs: 6, keys: [[-3.4, 5.6, 7, -10, 2.4, -1], [-4.5, 4.2, 7.6, -9.5, 1.6, 0]] }, won: { secs: 10, keys: [[-8, 5, 10, -5, 2, 0], [0, 6, 14, 3, 2, 0], [5, 6, 13, 9, 5, 0]] },
  },
  script: [
    ['act'], ['plan', 4.01], ['wave', 'b8@1.1/A'], ['clear'],
    ['glass', 20], ['plan', 1.23], ['wave', 'h8@.9/A*2'], ['clear'],
    ['act'], ['gate', 'B'], ['rot', [6, 0], 1.3, .8], ['lamp', [16, 7, 2]], ['give', ['lens']], ['glass', 30], ['plan', 3.5], ['wave', 'b5@1.1/B'], ['clear'],
    ['act'], ['rot', [1, 10], 2.6, .9], ['give', ['cobalt']], ['glass', 70], ['plan', 1.93], ['wave', 'a6@.9/A s6@.6/A'], ['clear'],
    ['act'], ['gate', 'C'], ['glass', 40], ['plan', 1.55], ['wave', 'h6@.9/C*2+b8@.8/B'], ['clear'],
    ['act'], ['rise', [[11, 1], [11, 2], [11, 3], [10, 2], [12, 2]], 2, 'ridge'], ['rise', [[11, 7], [11, 8], [11, 9], [10, 8], [12, 8]], 1, 'ridge'], ['rings', [11, 2], [11, 8]], ['shatter', [[5, 7]], .8, .15], ['glass', 70], ['plan', 3.08], ['wave', 'c5@1/A+l4@1.1/B'], ['clear'],
    ['act', 'The top falls', '', 'fall'], ['shatter', col(1, 0, 10), 1.2, .1], ['shatter', col(0, 0, 10), 1.6, .1], ['shatter', col(2, 0, 10), 2, .1], ['reroute', 'A', 'C'], ['glass', 80], ['plan', 0.409], ['wave', 'J1@1/C+b8@.9/B'], ['clear'], ['win'],
  ],
};
// The sleepers: a cross-shaped floor over a starry void, and glass angels that no light may touch.
const SLEEPERS = {
  name: 'The sleepers', scene: 'nave', theme: 'void', mode: 'test', size: [21, 13], lives: 1, glass: 0, strength: 1, stock: { mirror: 4, splitter: 1 }, quiet: 'Still asleep.',
  blurb: 'Don’t let your light touch the blue statues.',
  view: { half: 13.0, yaw: -.12, pitch: .93, x: -.45, z: .7 }, hero: [[-9, 3.2, 14.5], [1.8, 2.1, -1], [3, 2, 0]],
  ground: [[0, 4, 20, 8, 0, 'field'], [8, 0, 12, 12, 0, 'field'], [17, 3, 20, 9, 0, 'court']], ramps: [], blocks: [[2, 4], [18, 8]],
  lamps: [[12, 0, 1], [0, 8, 0]], start: ['A'], wards: [[12, 4], [5, 8], [15, 4], [8, 10]],
  paths: { A: [[-1, 6], [19, 6]], B: [[10, -1], [10, 6], [19, 6]], C: [[10, 13], [10, 6], [19, 6]] },
  shots: {
    intro: { secs: 8.5, keys: [[-12, 2.2, 8, -2, 1.2, 0], [-1.5, 1.5, 8.5, 4, 1.2, -1], [6, 3.6, 9, 1, .8, 0]] }, mirrors: { secs: 5, keys: [[-11.5, 2.2, 4, -10, .5, 0], [-7, 1.8, 4.2, -9, .5, 0]] }, gateB: { secs: 5, keys: [[4, 2.6, -2.5, 0, 1, -7], [2.5, 3, -.8, 0, .8, -5]] }, more: { secs: 5, keys: [[-4, 1.6, 4.6, -5, .7, -1.5], [1.5, 1.9, 5.6, 5, .7, 1.6]] },
    gateC: { secs: 5, keys: [[-4.6, 2.2, 8.2, 0, .6, 6], [-3, 3, 7, 0, .4, 3]] }, breaks: { secs: 6, keys: [[-7.5, 3.2, 7, -5.5, 0, 0], [-3, 4.6, 7.8, -5, -.4, 0]] }, won: { secs: 10, keys: [[-8, 2.6, 7, 0, 1, 0], [0, 3, 9, 3, 1.2, -1], [6, 5, 10, 6, 2.5, -2]] },
  },
  script: [
    ['act'], ['plan', 1.22], ['wave', 'b8@1/A'], ['clear'],
    ['act'], ['give', { mirror: 1, lens: 1 }], ['plan', 1.46], ['wave', 'h6@.9/A t3@1.4/A'], ['clear'],
    ['act'], ['gate', 'B'], ['rot', [10, 0], 1.3, .8], ['give', { mirror: 1, rose: 1 }], ['plan', 5.36], ['wave', 'r6@.9/B+m16@.3/A*2'], ['clear'],
    ['act'], ['ward', [[5, 5], [15, 8], [11, 8]]], ['give', { mirror: 1 }], ['plan', 1.33], ['wave', 'p5@1.5/A+o4@1.2/B'], ['clear'],
    ['act'], ['gate', 'C'], ['rot', [10, 12], 1.3, .8], ['lamp', [20, 4, 2]], ['give', { splitter: 1, mirror: 1 }], ['plan', 1.32], ['wave', 't4@1.6/C+p4@1.6/A+e6@.8/B*2'], ['clear'],
    ['act', 'The floor falls', '', 'breaks'], ['shatter', [[3, 4], [3, 8], [4, 5], [4, 7], [3, 5], [3, 7], [4, 4], [4, 8], [3, 6], [4, 6]], 1.4, .16], ['reroute', 'A', 'B'], ['give', { lens: 1, mirror: 1 }], ['plan', 0.842], ['wave', 'D1@1/B+t4@1.8/C o3@1.4/C'], ['clear'], ['win'],
  ],
};
const MAPS = { sleepers: SLEEPERS, bridge: THE_BRIDGE, spires: TWIN_SPIRES };
Object.assign(MAPS, typeof module !== 'undefined' ? Object.assign({}, ...['/deep-map2.js', '/deep-map3.js', '/deep-map4.js', '/deep-map5.js', '/deep-map6.js', '/deep-map7.js', '/deep-map8.js', '/deep-map9.js', '/deep-map10.js'].map(f => require('fs').existsSync(__dirname + f) ? require(__dirname + f) : {})) : window.MORE_MAPS || {});
if (typeof module !== 'undefined') module.exports = { THE_BRIDGE, TWIN_SPIRES, SLEEPERS, MAPS };
