// Three sieges where every wave is planned, and where the building is the map: the top of a lighthouse round its own lamp,
// the inside of a cathedral, and a hill town the lava is climbing.
{
  const row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]), one = (x, y, l, kind) => [x, y, x, y, l, kind];
  const cellsOf = ways => { const on = new Set(); for (const way of ways) for (let i = 1; i < way.length; i++) { let [x, y] = way[i - 1]; const [u, v] = way[i]; for (;;) { on.add(x + ',' + y); if (x === u && y === v) break; x += Math.sign(u - x); y += Math.sign(v - y); } } return on; };

  // ---------- the lighthouse: they have come to put the lamp out, and the lamp is also your only gun ----------
  const LP = {
    A: [[7, -1], [7, 2], [4, 2], [4, 7], [10, 7]], A2: [[7, -1], [7, 2], [16, 2], [16, 7], [10, 7]], B: [[13, 15], [13, 12], [10, 12], [10, 7]], C: [[21, 9], [16, 9], [16, 7], [10, 7]],
    F: [[21, 5], [15, 5], [15, 10], [13, 10], [13, 11], [10, 11], [10, 7]],
  }, rock = [], later = new Set(['14,7', '15,7', '10,11']);
  { const on = cellsOf([LP.A, LP.A2, LP.B, LP.C]); for (let y = 0; y < 15; y++) for (let x = 0; x < 21; x++) { const dx = x - 10, dy = y - 7, r = Math.hypot(dx / 1.28, dy), d = Math.hypot(dx, dy); if (later.has(x + ',' + y)) continue; if (d <= 3.7) rock.push(one(x, y, 0, d < 1.5 ? 'court' : 'ridge')); else if (on.has(x + ',' + y)) rock.push(one(x, y, 0, 'field')); else if (r >= 5.3 && r <= 7.45 && !(y === 5 && x > 16)) rock.push(one(x, y, 0, 'field')); } }
  const LIGHTHOUSE = {
    name: 'Lighthouse', scene: 'beacon', theme: 'gale', mode: 'test', size: [21, 15], lives: 1, glass: 0, strength: 1, stock: { mirror: 2, splitter: 1 }, quiet: 'Still burning.', core: true,
    blurb: 'Don’t let them put the lamp out. It shines four ways at once.', air: { F: 0 },
    view: { half: 14.4, yaw: -.10, pitch: .92, x: 0, z: .5 }, hero: [[-8, -2.4, 33], [-3.5, -1.4, 0], [1, 0, 0]],
    ground: rock, ramps: [], blocks: [[2, 9], [13, 1]], lamps: [[10, 7, 0, 'beacon']], start: ['A'], paths: LP,
    shots: { intro: { secs: 9, keys: [[-11, -7, 13, 0, -4, 0], [-4, 1, 14, 0, 0, 0], [3, 7, 12, 0, .4, 0]] }, falls: { secs: 5.5, keys: [[-9.5, 2.4, 5.5, -5, -.4, 0], [-8.5, 4.6, 6.5, -4.5, -.8, 0]] }, won: { secs: 11, keys: [[-5, 1.8, 6, 0, 1, 0], [0, 4, 13, 0, .4, -2], [8, 8, 15, 0, 0, -5]] } },
    script: [
      ['act'], ['plan', 4], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['give', { mirror: 1 }], ['plan', 2.02], ['wave', 'd5@1/A'], ['clear'],
      ['act', 'A new way in'], ['grow', [[10, 11]], 0], ['wait', 1.6], ['gate', 'B'], ['give', { splitter: 1 }], ['plan', 1.76], ['wave', 'b5@1/A+h5@1/B'], ['clear'],
      ['act', 'The long way round', 'They’ll come round the other side', 'falls'], ['shatter', [[5, 7], [6, 7]], 1.0, .3], ['grow', [[15, 7], [14, 7]], 0], ['wait', 1.6], ['gate', 'A2', 1], ['reroute', 'A', 'A2'], ['give', { mirror: 1 }], ['plan', 2.6], ['wave', 't4@1/A2+b6@.9/B'], ['clear'],
      ['act'], ['gate', 'F'], ['kit', { splitter: 3, mirror: 2 }], ['plan', 1.38], ['wave', 'w6@1/F+h6@.9/A2'], ['clear'],
      ['act'], ['gate', 'C'], ['kit', { oneway: 3, mirror: 3 }], ['plan', 0.954], ['wave', 'g2@2.6/C+d6@.9/B'], ['clear'],
      ['act'], ['kit', { mirror: 6, splitter: 4 }], ['plan', 1.22], ['wave', 'N1@1/A2+y3@1.3/B w6@1/F'], ['clear'], ['win'],
    ],
  };

  // ---------- stained glass: inside the cathedral. No crystals and one cannon: the windows are the only colour there is ----------
  const CHAPEL = {
    name: 'Stained glass', scene: 'chapel', theme: 'rose', mode: 'test', size: [22, 13], lives: 1, glass: 100, strength: 1, pieces: ['mirror'], quiet: 'Not one window broken.', sealed: true,
    blurb: 'Light takes the colour of the glass it goes through.',
    view: { half: 14.4, yaw: .08, pitch: .90, x: 0, z: -.2 }, hero: [[-11, 1.6, 14], [3.4, 5.4, -4], [-1.5, 5.4, -4]],
    ground: [[0, 3, 18, 9, 0, 'field'], [8, 0, 13, 12, 0, 'court'], [19, 4, 20, 8, 0, 'court'], [21, 5, 21, 7, 0, 'court']], ramps: [], blocks: [[2, 4], [6, 4], [2, 8], [6, 8], [15, 4], [15, 8]],
    lamps: [[0, 9, 0]], panes: [[8, 7, 'cobalt']], start: ['A'],
    paths: { A: [[-1, 6], [4, 6], [4, 3], [10, 3], [10, 6], [20, 6]], A2: [[-1, 6], [4, 6], [4, 9], [10, 9], [10, 6], [20, 6]], B: [[9, 13], [9, 10], [13, 10], [13, 6], [20, 6]], C: [[12, -1], [12, 2], [13, 2], [13, 6], [20, 6]] },
    shots: { intro: { secs: 9, keys: [[-9, 2.4, 1.2, 4, 3, -3], [-4, 3.4, 8, 1, 2.4, -3], [2, 8, 12, 0, .6, -1]] }, door: { secs: 5, keys: [[2.6, 2.2, 3.2, 1.5, 1.8, -7], [1.2, 3.2, 5.4, 1.5, 1.6, -6]] }, falls: { secs: 5.5, keys: [[-9, 3, 5.5, -3.5, .2, -3], [-6, 4.8, 6.5, -3.5, -.8, -3]] }, won: { secs: 11, keys: [[4, 2.2, 5, 9, 1.4, 0], [0, 4, 10, 2, 4, -6], [-6, 8, 14, 0, 4, -7]] } },
    script: [
      ['act'], ['plan', 3.36], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['glass', 40], ['plan', 4.1], ['wave', 'a3@1/A h4@1/A'], ['clear'],
      ['act', 'The side door', '', 'door'], ['show', 'door'], ['wait', 1.2], ['gate', 'C'], ['pane', [10, 1, 'rose']], ['glass', 40], ['plan', 1.87], ['wave', 'r6@.9/C'], ['clear'],
      ['act'], ['give', ['splitter']], ['glass', 60], ['plan', 5.6], ['wave', 'a4@1.1/A+b4@1.1/C'], ['clear'],
      ['act', 'The floor falls', '', 'falls'], ['shatter', row(3, 5, 7), 1.0, .2], ['gate', 'A2', 1], ['reroute', 'A', 'A2'], ['gate', 'B'], ['pane', [17, 3, 'amber']], ['kit', ['mirror', 'splitter', 'amber'], 280], ['plan', 2.85], ['wave', 'k5@1/B+h5@.9/A2'], ['clear'],
      ['act'], ['kit', ['mirror', 'splitter', 'lens', 'well'], 340], ['plan', 0.321], ['wave', 'q4@1.3/B+h8@.8/A2*2'], ['clear'],
      ['act'], ['kit', ['mirror', 'splitter', 'lens'], 420], ['plan', 1.57], ['wave', 'W1@1/B+h5@.9/C'], ['clear'], ['win'],
    ],
  };

  // ---------- high tide: a hill town. Every time the lava takes a street you carry the light one terrace higher ----------
  const steps = []; for (let y = 0; y < 15; y++) for (let x = 0; x < 23; x++) { const dx = Math.abs(x - 11), dy = Math.abs(y - 7), l = dx <= 4 && dy <= 2 ? 3 : dx <= 7 && dy <= 4 ? 2 : dx <= 9 && dy <= 6 ? 1 : 0; if (dx + dy > 16) continue; steps.push(one(x, y, l, l === 3 ? 'court' : l === 1 ? 'field' : 'ridge')); }
  const TIDE = {
    name: 'High tide', scene: 'tide', theme: 'coral', mode: 'test', size: [23, 15], lives: 1, glass: 120, strength: 1, pieces: ['mirror'], quiet: 'The top stayed dry.', sea: -2.4, homes: true,
    blurb: 'The lava keeps rising. Every time it does, you move up the hill.', air: { F: 3 },
    view: { half: 15.2, yaw: -.12, pitch: .93, x: 0, z: .6 }, hero: [[0, 6, 24], [0, 5, -8], [9.4, 5, -8]],
    ground: steps, ramps: [[1, 10, 0], [21, 4, 2], [3, 3, 0], [19, 5, 2], [6, 9, 0], [16, 6, 2]], blocks: [[4, 11], [6, 1], [15, 1], [3, 7], [16, 12], [13, 3], [5, 6], [17, 9]],
    lamps: [[4, 1, 0], [20, 13, 2]], start: ['A'],
    paths: {
      A: [[-1, 10], [2, 10], [2, 12], [11, 12]], B: [[23, 4], [20, 4], [20, 12], [11, 12]],
      A1: [[1, 3], [4, 3], [4, 10], [11, 10]], C1: [[21, 5], [18, 5], [18, 10], [11, 10]],
      A2: [[3, 9], [7, 9], [7, 5], [11, 5], [11, 7]], D: [[19, 6], [15, 6], [15, 9], [11, 9], [11, 7]],
      E: [[6, 5], [15, 5], [15, 9], [9, 9], [9, 7], [11, 7]], F: [[18, 9], [9, 9], [9, 7], [11, 7]],
    },
    shots: { intro: { secs: 9, keys: [[-16, .4, 10, 0, 1.6, 0], [-5, 3, 14, 0, 1.6, 0], [5, 8, 13, 0, 1, 0]] }, rises: { secs: 5, keys: [[-13, 2.2, 11, -2, 1.2, 1], [-10, 3.8, 12.5, -1, 1.4, 1]] }, won: { secs: 11, keys: [[-7, 4.6, 7, 0, 2.8, 0], [0, 6, 11, 0, 2.6, 0], [7, 9, 15, 0, 2, -4]] } },
    script: [
      ['act'], ['plan', 0.818], ['wave', 'h6@1/A'], ['clear'],
      ['act'], ['gate', 'B'], ['kit', ['mirror', 'splitter'], 180], ['plan', 0.82], ['wave', 'h3@1.3/B+b4@1.2/A'], ['clear'],
      ['act', 'The lava rises', 'Up the hill!', 'rises'], ['shut', 'A'], ['shut', 'B'], ['tide', 0], ['lamp', [18, 11, 2]], ['wait', 3.4], ['gate', 'A1'], ['kit', ['mirror', 'splitter'], 170], ['plan', 0.687], ['wave', 'h5@1.1/A1'], ['clear'],
      ['act'], ['gate', 'C1'], ['kit', ['mirror', 'lens'], 230], ['plan', 1.27], ['wave', 't4@1.2/C1'], ['clear'],
      ['act', 'Still rising', '', 'rises'], ['shut', 'A1'], ['shut', 'C1'], ['tide', 1], ['lamp', [14, 8, 2]], ['wait', 3.4], ['gate', 'A2'], ['gate', 'D'], ['kit', ['mirror', 'splitter', 'amber'], 250], ['plan', 1.88], ['wave', 'k5@1/D+m16@.3/D*2'], ['clear'],
      ['act'], ['kit', ['mirror', 'oneway', 'lens', 'splitter'], 320], ['plan', 1.28], ['wave', 's6@.8/D+l4@1/A2'], ['clear'],
      ['act', 'The last rock', '', 'rises'], ['shut', 'A2'], ['shut', 'D'], ['tide', 2], ['lamp', [7, 7, 0]], ['wait', 3.4], ['gate', 'E'], ['gate', 'F'], ['glass', 60], ['plan', 4.15], ['wave', 'L1@1/E+E1@2.8/F'], ['clear'], ['win'],
    ],
  };

  const M = { beacon: LIGHTHOUSE, glass: CHAPEL, tide: TIDE };
  if (typeof module !== 'undefined') module.exports = M; else Object.assign(window.MORE_MAPS = window.MORE_MAPS || {}, M);
}
