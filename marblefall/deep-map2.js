// Two more battles: one built around quick cannons, wells and heavy marbles, one around fixed rings on broken islands.
{
  const row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]), col = (x, y0, y1) => row(x, y0, y1).map(([y, q]) => [q, y]);
  // The kiln: a hall around an open fire pit. Quick little shots, wells to gather them, amber to make them burn.
  const KILN = {
    name: 'The kiln', scene: 'forge', theme: 'kiln', mode: 'test', size: [21, 13], lives: 1, glass: 0, strength: 1, stock: { mirror: 4, amber: 1 }, quiet: 'Out cold.',
    blurb: 'Small, fast cannons around a pit of fire.',
    view: { half: 13.0, yaw: -.12, pitch: .95, x: -.45, z: .7 }, hero: [[-15, 5.5, 19], [3, 1, -4], [1, 0, 0]],
    ground: [[0, 4, 4, 8, 0, 'field'], [5, 0, 13, 3, 0, 'field'], [5, 9, 13, 12, 0, 'field'], [5, 4, 6, 8, 0, 'field'], [12, 4, 13, 8, 0, 'field'], [14, 4, 20, 8, 0, 'court']], ramps: [], blocks: [[2, 4], [18, 8]],
    lamps: [[13, 12, 2, 'rapid']], start: ['S'],
    paths: { A: [[-1, 6], [19, 6]], S: [[-1, 6], [6, 6], [6, 9], [12, 9], [12, 6], [19, 6]], N: [[-1, 6], [6, 6], [6, 3], [12, 3], [12, 6], [19, 6]], D: [[9, -1], [9, 3], [12, 3], [12, 6], [19, 6]], K: [[9, 13], [9, 9], [12, 9], [12, 6], [19, 6]] },
    shots: {
      intro: { secs: 8, keys: [[-12, 2.6, 9, -2, .6, 0], [-3, 1.8, 10, 2, .2, 0], [4, 5, 11, 1, .4, 0]] }, falls: { secs: 5.5, keys: [[-5, 3.4, 6.5, 0, -.2, 0], [2.5, 4.8, 6.5, 0, -.8, 0]] },
      won: { secs: 10, keys: [[-7, 2.6, 8, 0, .4, 0], [0, 3.6, 10, 2, .8, -1], [6, 5, 10, 6, 2.5, -2]] },
    },
    script: [
      ['act'], ['plan', 4.7], ['wave', 'm12@.3/S*2 b6@1/S'], ['clear'],
      ['act'], ['shatter', row(9, 7, 11), .8, .2], ['gate', 'N', 1], ['reroute', 'S', 'N'], ['give', { well: 1 }], ['plan', 1.77], ['wave', 'g3@2.6/N'], ['clear'],
      ['act'], ['gate', 'D'], ['give', { mirror: 1 }], ['plan', 2.24], ['wave', 'h8@.9/D*2+l2@2.2/N'], ['clear'],
      ['act'], ['rise', row(6, 7, 11), 0, 'bridge'], ['rise', col(20, 5, 7), 1, 'ridge'], ['gate', 'A', 1], ['reroute', 'N', 'A'], ['give', { well: 1 }], ['plan', 0.261], ['wave', 'c7@.9/A u2@2.4/A'], ['clear'],
      ['act'], ['lamp', [0, 8, 0, 'rapid']], ['give', { mirror: 1, oneway: 1 }], ['plan', 2.8], ['wave', 'n1@1/A+y2@2.4/A+s8@.6/D'], ['clear'],
      ['act'], ['give', { mirror: 1 }], ['plan', 4.75], ['wave', 'k8@.9/D+h5@.9/A'], ['clear'],
      ['act', 'The south door'], ['rise', row(9, 7, 11), 0, 'bridge'], ['gate', 'K'], ['give', { splitter: 1 }], ['plan', 2.25], ['wave', 'h7@.9/D+h7@.9/K'], ['clear'],
      ['act'], ['kit', { mirror: 5, splitter: 2, well: 1, cobalt: 1, rose: 1, amber: 1 }], ['plan', 11.8], ['wave', 'i4@1.8/A'], ['clear'],
      ['act', 'The floor falls', '', 'falls'], ['shatter', row(6, 7, 11), .8, .2], ['gate', 'S', 1], ['reroute', 'A', 'S'], ['kit', { mirror: 8, amber: 2, well: 2, oneway: 1, splitter: 1, lens: 1 }], ['plan', 5.5], ['wave', 'F1@1/S+h6@.9/D*2+g1@1/K'], ['clear'], ['win'],
    ],
  };
  // The broken steps: islands at three heights. Light keeps its height, so only the rings bring it down to them.
  const ISLES = {
    name: 'Stepping stones', scene: 'isles', theme: 'jade', mode: 'test', size: [23, 13], lives: 1, glass: 110, strength: 1, pieces: ['mirror', 'cobalt'], quiet: 'Mind the gap.',
    blurb: 'Three heights, joined by portals.',
    view: { half: 14.2, yaw: -.10, pitch: .95, x: -.4, z: .6 }, hero: [[-9, 5.2, 16], [.5, 1, 0], [3, 1.4, 0]],
    ground: [[6, 0, 15, 2, 2, 'ridge'], [0, 3, 4, 9, 2, 'ridge'], [8, 4, 14, 8, 1, 'ridge'], [6, 10, 15, 12, 0, 'field'], [18, 3, 22, 10, 0, 'court'], [5, 6, 7, 6, 1, 'bridge'], [15, 6, 15, 6, 1, 'bridge'], [16, 6, 17, 6, 0, 'bridge'], [10, 9, 10, 9, 0, 'bridge'], [16, 1, 16, 1, 1, 'bridge'], [17, 1, 19, 1, 0, 'bridge'], [19, 2, 19, 2, 0, 'bridge']],
    ramps: [[5, 6, 2], [16, 6, 2], [10, 9, 3], [16, 1, 2], [17, 1, 2]], blocks: [],
    lamps: [[15, 0, 2]], rings: [[[8, 1], [12, 6]]], start: ['A'],
    paths: {
      A: [[-1, 6], [10, 6], [10, 8], [14, 8], [14, 6], [21, 6]], B: [[11, -1], [11, 1], [19, 1], [19, 6], [21, 6]], A2: [[-1, 6], [10, 6], [10, 11], [19, 11], [19, 6], [21, 6]], C: [[7, 13], [7, 11], [19, 11], [19, 6], [21, 6]], F: [[-1, 10], [5, 10], [5, 9], [17, 9], [17, 11], [19, 11], [19, 6], [21, 6]],
    }, air: { F: 1 }, // flown, one level up
    shots: {
      intro: { secs: 8, keys: [[-14, 4.5, 9, -3, 1.4, 0], [-3, 3, 12, 2, .8, 0], [6, 6, 11, 2, .6, 0]] }, falls: { secs: 6, keys: [[-5.5, 4.2, 6.5, 0, .6, 0], [2.5, 5.6, 7, 0, -.8, 0]] },
      won: { secs: 10, keys: [[-9, 4, 9, 0, 1, 0], [0, 5, 12, 2, 1, 0], [7, 6, 11, 6, 2, -1]] },
    },
    script: [
      ['act'], ['plan', 4.01], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['rise', row(0, 7, 6), 3, 'ridge'], ['glass', 30], ['plan', 2.01], ['wave', 'h6@.9/A*2 s6@.6/A'], ['clear'],
      ['act'], ['gate', 'B'], ['glass', 40], ['plan', 0.884], ['wave', 'l6@1/B b6@.9/B'], ['clear'],
      ['act'], ['shatter', [[15, 6], [16, 6], [17, 6]], .8, .3], ['rise', [[16, 11], [17, 11], [18, 11], [19, 11]], 0, 'draw'], ['gate', 'A2', 1], ['reroute', 'A', 'A2'], ['rings', [14, 2], [8, 10]], ['give', ['rose']], ['glass', 40], ['plan', 3.92], ['wave', 'm18@.3/A2*3 r6@1/A2'], ['clear'],
      ['act'], ['rise', col(13, 5, 7), 2, 'ridge'], ['rise', [[16, 4], [17, 4], [16, 3], [17, 3]], 1, 'ridge'], ['gate', 'F'], ['glass', 20], ['plan', 0.8], ['wave', 'w10@.8/F'], ['clear'],
      ['act'], ['gate', 'C'], ['lamp', [6, 12, 0]], ['rings', [2, 8], [20, 4]], ['glass', 50], ['plan', 1.56], ['wave', 'a6@.9/C+r6@.9/A2'], ['clear'],
      ['act', 'The middle falls', '', 'falls'], ['reroute', 'A2', 'C'], ['shatter', [...row(6, 5, 11), ...col(10, 7, 9), ...row(8, 11, 14), ...row(5, 8, 11), ...row(4, 8, 11), ...row(7, 8, 9), ...row(8, 8, 9), [11, 7], [20, 9], [21, 9], [22, 9], [20, 10], [21, 10], [22, 10], [22, 8], [21, 8]], 1.2, .1], ['lamp', [22, 3, 2]], ['glass', 60], ['plan', 0.585], ['wave', 'R1@1/B+h6@.8/C*2'], ['clear'], ['win'],
    ],
  };
  const M = { foundry: KILN, rings: ISLES };
  if (typeof module !== 'undefined') module.exports = M; else window.MORE_MAPS = M;
}
