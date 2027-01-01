// Four levels that each turn on one idea: light may only leave through one gap; the floor goes from under you in a set order;
// one cannon between two storeys; and towers you have to shoot across, until they fall.
{
  const one = (x, y, l, kind = 'field') => [x, y, x, y, l, kind], row = (y, x0, x1) => Array.from({ length: Math.abs(x1 - x0) + 1 }, (_, i) => [x0 + Math.sign(x1 - x0) * i, y]), col = (x, y0, y1) => row(x, y0, y1).map(([a, b]) => [b, a]);
  const rect = (x0, y0, x1, y1) => Array.from({ length: y1 - y0 + 1 }, (_, j) => row(y0 + j, x0, x1)).flat();
  const cellsOf = ways => { const on = new Set(); for (const way of ways) for (let i = 1; i < way.length; i++) { let [x, y] = way[i - 1]; const [u, v] = way[i]; for (;;) { on.add(x + ',' + y); if (x === u && y === v) break; x += Math.sign(u - x); y += Math.sign(v - y); } } return on; };
  const shuffled = (list, seed) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, l = list.slice(); for (let i = 0; i < 9; i++) r(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  // ---------- one way out: angels shoulder to shoulder all the way round, and a gap ----------
  const rim = [...row(0, 0, 14), ...col(14, 1, 9), ...row(10, 14, 0), ...col(0, 9, 1)], but = (...gaps) => rim.filter(c => !gaps.some(g => g[0] === c[0] && g[1] === c[1]));
  const VIGIL = {
    name: 'One way out', scene: 'vigil', theme: 'ivory', mode: 'test', size: [15, 11], lives: 1, glass: 120, strength: 1, pieces: ['mirror'], quiet: 'Not a feather out of place.',
    blurb: 'Don’t let your light touch the angels. It has to leave through the gap.',
    view: { half: 11.0, yaw: -.10, pitch: .94, x: 0, z: .4 }, hero: [[-6, 5.5, 14.5], [1.5, 2.4, -3], [1.6, 2.4, -3]],
    ground: [[0, 0, 14, 10, 0, 'field'], [5, 4, 9, 6, 0, 'court']], ramps: [], blocks: [], lamps: [[14, 8, 2]], start: ['A'], wards: [...but([0, 5], [14, 8]), [12, 5]],
    paths: { A: [[-1, 5], [3, 5], [3, 2], [11, 2], [11, 5], [7, 5]], B: [[10, -1], [10, 3], [4, 3], [4, 7], [7, 7], [7, 5]], C: [[4, 11], [4, 8], [11, 8], [11, 5], [7, 5]] },
    shots: { intro: { secs: 8, keys: [[-8, 1.3, 6.5, 0, .9, 0], [-3, 2.2, 8.5, 0, .7, 0], [3, 6.5, 9.5, 0, .3, 0]] }, moves: { secs: 5, keys: [[-1, 2.4, 1.5, 2.6, .8, -5], [.5, 3.4, 3, 2.6, .5, -4.5]] }, won: { secs: 10, keys: [[-5, 1.6, 5, 0, .9, 0], [0, 3.4, 9, 0, 1.6, -2], [5, 7, 12, 0, 2.4, -4]] } },
    script: [
      ['act'], ['plan', 1.04], ['wave', 'b8@1/A'], ['clear'],
      ['act', 'One steps aside'], ['unward', [[12, 5]]], ['wait', 1.2], ['glass', 30], ['plan', 1.06], ['wave', 'h12@.5/A'], ['clear'],
      ['act', 'They move', 'Now the gap is at the back', 'moves'], ['shut', 'A'], ['ward', [[0, 5]]], ['unward', [[10, 0]]], ['wait', 1.2], ['gate', 'B'], ['glass', 30], ['plan', 0.79], ['wave', 'h10@.6/B'], ['clear'],
      ['act'], ['give', ['lens']], ['glass', 50], ['plan', 1.39], ['wave', 'g3@1.8/B+e6@.8/B'], ['clear'],
      ['act', 'Two gaps'], ['unward', [[4, 10], [0, 6]]], ['lamp', [0, 6, 0]], ['wait', 1.2], ['gate', 'C'], ['kit', ['mirror', 'oneway'], 230], ['plan', 1.98], ['wave', 'l6@.9/C+s6@.7/B'], ['clear'],
      ['act'], ['ward', [[1, 5]]], ['wait', 1.2], ['kit', ['mirror', 'lens'], 320], ['plan', 3.05], ['wave', 'y4@1.1/C+h7@.8/B'], ['clear'],
      ['act', 'One gap'], ['shut', 'B'], ['ward', [[10, 0], [8, 7], [13, 6]]], ['unward', [[5, 10], [1, 5]]], ['glass', 50], ['plan', 1.035], ['wave', 'h5@1/C C1@1/C'], ['clear'], ['win'],
    ],
  };

  // ---------- don't look down: nearly every tile goes, in an order you can see coming ----------
  const DW = { A: [[-1, 2], [11, 2], [11, 5], [3, 5], [3, 8], [13, 8]], B: [[15, 4], [13, 4], [13, 6], [6, 6], [6, 8], [13, 8]] };
  const roads = cellsOf(Object.values(DW)), guns = new Set(['0,10', '14,0', '0,0']), loose = shuffled(rect(0, 0, 14, 10).filter(c => !roads.has(c.join()) && !guns.has(c.join())), 77), cut = [12, 14, 15, 16, 17, 16]; let from = 0; const drop = cut.map(n => loose.slice(from, from += n)); drop[0].unshift(...drop[1].splice(drop[1].findIndex(c => c[0] === 2 && c[1] === 10), 1)); drop[1].push(drop[0].pop()); drop[0].unshift([3, 10]); // the corner the first wave is won from goes at once
  const CRUMBLE = {
    name: 'Don’t look down', scene: 'crumble', theme: 'teal', mode: 'test', size: [15, 11], lives: 1, glass: 120, strength: 1, pieces: ['mirror'], quiet: 'Don’t move.',
    blurb: 'The cracked tiles fall during the wave. The most cracked ones go first.',
    view: { half: 11.0, yaw: .10, pitch: .94, x: 0, z: .4 }, hero: [[-15, 6.5, 22], [2.5, -1.8, -3], [1.4, .3, 0]],
    ground: [[0, 0, 14, 10, 0, 'field']], ramps: [], blocks: [], lamps: [[0, 10, 0]], start: ['A'], paths: DW,
    shots: { intro: { secs: 8, keys: [[-9, -4, 9, 0, -2, 0], [-6, 1.4, 11, 0, -.4, 0], [2, 7, 10, 0, .1, 0]] }, won: { secs: 10, keys: [[-5, 1.6, 6, 0, .2, 0], [0, 4, 10, 0, -.6, 0], [6, 9, 12, 0, -2, 0]] } },
    script: [
      ['act'], ['plan', 2.96], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['doom', drop[0], 3, .9], ['glass', 30], ['plan', 2.91], ['wave', 's8@.7/A'], ['clear'],
      ['act'], ['lamp', [14, 0, 2]], ['doom', drop[1], 3, .8], ['kit', ['mirror', 'splitter'], 170], ['plan', 3.2], ['wave', 'h8@.8/A'], ['clear'],
      ['act'], ['gate', 'B'], ['doom', drop[2], 3, .8], ['kit', ['mirror', 'oneway', 'lens'], 240], ['plan', 2.8], ['wave', 'g1@1/B+b6@.8/A'], ['clear'],
      ['act'], ['doom', drop[3], 2.5, .7], ['kit', ['mirror', 'oneway'], 240], ['plan', 1.13], ['wave', 'g2@2.6/A+l5@.9/B'], ['clear'],
      ['act'], ['doom', drop[4], 2.5, .7], ['kit', ['mirror', 'splitter', 'rose'], 330], ['plan', 3.5], ['wave', 'd6@.9/A+y5@.9/B'], ['clear'],
      ['act'], ['doom', drop[5], 2, .6], ['kit', ['mirror', 'lens'], 390], ['plan', 0.94], ['wave', 'G1@1/A+m18@.3/B*3'], ['clear'], ['win'],
    ],
  };

  // ---------- upstairs, downstairs: one cannon on the landing. Brutes come through the cellar, odd ones through the attic ----------
  const FLOORS = {
    name: 'Upstairs, downstairs', scene: 'floors', theme: 'candle', mode: 'test', size: [17, 15], lives: 1, glass: 140, strength: 1, pieces: ['mirror'], quiet: 'Both floors are clear.',
    blurb: 'One cannon, two floors. Send light up the stairs and down the stairs.',
    view: { half: 13.2, yaw: -.10, pitch: .86, x: 0, z: .2 }, hero: [[-13.5, 8.6, 17.5], [2.4, 3.2, -4], [1.6, 1.8, 0]],
    ground: [[0, 0, 16, 6, 4, 'field'], [0, 7, 16, 10, 2, 'court'], [0, 11, 16, 14, 0, 'field'], ...[3, 15].flatMap(x => [one(x, 5, 3), one(x, 6, 2)]), ...[6, 15].flatMap(x => [one(x, 9, 1), one(x, 10, 0)])],
    ramps: [3, 15].flatMap(x => [[x, 5, 3], [x, 6, 3]]).concat([6, 15].flatMap(x => [[x, 9, 3], [x, 10, 3]])), blocks: [[15, 0], [2, 3], [12, 5], [11, 13], [13, 8]],
    lamps: [[0, 8, 0]], start: ['D'],
    paths: { D: [[-1, 12], [4, 12], [4, 14], [9, 14], [9, 12], [15, 12], [15, 8]], U: [[-1, 1], [5, 1], [5, 4], [9, 4], [9, 1], [15, 1], [15, 8]], U2: [[8, -1], [8, 2], [13, 2], [13, 0], [1, 0], [1, 3], [15, 3], [15, 8]] },
    shots: { intro: { secs: 9, keys: [[-12, .8, 11, 0, 1, 2], [-5, 2.6, 13, 0, 1.6, 0], [2, 8, 13, 0, 1.6, 0]] }, attic: { secs: 5, keys: [[-9.5, 5.2, -1, -6, 3.9, -6], [-7.5, 6.4, 1, -4, 3.7, -6]] }, won: { secs: 10, keys: [[2, 3, 6, 7, 2.2, 1], [0, 5, 12, 2, 2, 0], [-6, 9, 15, 0, 2, -3]] } },
    script: [
      ['act'], ['plan', 2.75], ['wave', 'b8@1/D'], ['clear'],
      ['act', 'The attic', '', 'attic'], ['gate', 'U'], ['give', ['splitter']], ['glass', 50], ['plan', 1.1], ['wave', 'b5@1/D+h4@1/U'], ['clear'],
      ['act'], ['give', ['lens']], ['glass', 70], ['plan', 1.68], ['wave', 'b4@1/D+t3@1.2/U'], ['clear'],
      ['act'], ['glass', 50], ['plan', 5.17], ['wave', 'l5@1/U'], ['clear'],
      ['act', 'Another way up'], ['gate', 'U2'], ['shut', 'U'], ['kit', ['mirror', 'splitter', 'amber'], 320], ['plan', 1.82], ['wave', 'k3@1.2/U2+s8@.6/D'], ['clear'],
      ['act', 'Both ways'], ['shut', 'D'], ['gate', 'U'], ['kit', ['mirror', 'splitter', 'lens', 'oneway'], 430], ['plan', 9.64], ['wave', 'h4@.9/U+s5@.8/U2'], ['clear'],
      ['act'], ['shut', 'U'], ['gate', 'D'], ['shatter', [[13, 14], [12, 14], [11, 14], [10, 14]], .9, .16], ['glass', 60], ['plan', 1.95], ['wave', 'B1@1/U2+l5@.9/D'], ['clear'], ['win'],
    ],
  };

  // ---------- last tower standing: light goes from tower to tower, and some of the towers go ----------
  const TW = { A: [[10, -1], [10, 2], [17, 2], [17, 7], [16, 7]], B: [[10, 15], [10, 12], [17, 12], [17, 7], [16, 7]], A2: [[19, -1], [19, 7], [16, 7]], F: [[6, -1], [6, 9], [14, 9], [14, 7], [16, 7]] };
  const RELAY = {
    name: 'Last tower standing', scene: 'relay', theme: 'slate', mode: 'test', size: [21, 15], lives: 1, glass: 350, strength: 1, pieces: ['cannon', 'mirror'], quiet: 'It held.',
    blurb: 'Pick a platform for your cannon. Not every tower will stay up.', mounts: [[1, 5], [3, 8], [8, 3], [12, 1], [18, 5], [20, 8], [1, 13], [9, 14], [12, 10]], air: { F: 2 },
    view: { half: 14.6, yaw: -.12, pitch: .90, x: 0, z: .5 }, hero: [[-19, 4.6, 23], [2.5, .8, -2], [2, .8, 0]],
    ground: [[0, 3, 4, 9, 2, 'field'], one(2, 10, 1), one(2, 11, 0, 'ridge'), [0, 12, 4, 13, 0, 'ridge'], [8, 0, 12, 4, 2, 'field'], [13, 2, 17, 2, 2, 'bridge'], [17, 3, 17, 4, 2, 'bridge'], [8, 10, 12, 14, 0, 'ridge'], [13, 12, 17, 12, 0, 'bridge'], one(17, 11, 0, 'bridge'), one(17, 10, 1, 'bridge'), [16, 5, 20, 9, 2, 'court'], [8, 6, 12, 8, 4, 'ridge']],
    ramps: [[2, 10, 3], [2, 11, 3], [17, 11, 3], [17, 10, 3]], blocks: [], lamps: [], start: ['A', 'B'], paths: TW,
    shots: { intro: { secs: 9, keys: [[-15, -5, 12, 0, 0, 0], [-7, 2, 15, 0, 1, 0], [3, 8, 14, 0, .8, 0]] }, topple: { secs: 6, keys: [[-7, 4, 8, 0, 1.5, 0], [-5, 5.4, 9, .5, -1.5, 0]] }, topple2: { secs: 6, keys: [[-6, 4.6, 2, 0, 1, -6], [-4, 6, 4, .5, -2.5, -6]] }, won: { secs: 11, keys: [[3, 2.6, 6, 8, 1.8, 0], [0, 5, 13, 4, 1, 0], [-8, 9, 16, 0, 0, -3]] } },
    script: [
      ['act'], ['plan', 0.59], ['wave', 'b4@1.2/A+b4@1.2/B'], ['clear'],
      ['act'], ['glass', 450], ['plan', 0.6], ['wave', 'h4@1/A+h5@.9/B'], ['clear'],
      ['act'], ['glass', 30], ['plan', 0.8], ['wave', 's5@.9/A+l4@1.1/B'], ['clear'],
      ['act', 'A tower falls', '', 'topple'], ['shatter', shuffled(rect(8, 6, 12, 8), 5), 1.2, .12], ['wait', 3], ['glass', 30], ['plan', 0.602], ['wave', 'g1@1/A+t3@1.2/B'], ['clear'],
      ['act'], ['gate', 'F'], ['give', ['splitter']], ['glass', 40], ['plan', 1.65], ['wave', 'w8@1/F+d5@1/A'], ['clear'],
      ['act', 'Another falls', '', 'topple2'], ['shut', 'A'], ['shatter', shuffled([...rect(8, 0, 12, 4), ...row(2, 13, 17), [17, 3], [17, 4]], 9), 1.2, .08], ['wait', 4], ['grow', col(19, 0, 4), 2], ['wait', 1.6], ['gate', 'A2'], ['give', ['lens']], ['glass', 690], ['plan', 1.15], ['wave', 'y6@.9/A2+h8@.8/B*2'], ['clear'],
      ['act'], ['glass', 560], ['plan', 1.35], ['wave', 'X1@1/F+h8@.7/B*2+m18@.35/A2*2'], ['clear'], ['win'],
    ],
  };
  // ---------- the breach: you hold a castle wall, with your cannon on top of it. Each hole they make in it is one you can shoot out of ----------
  const BREACH = {
    name: 'The breach', scene: 'breach', theme: 'regal', mode: 'test', size: [22, 13], lives: 1, glass: 240, strength: 1, pieces: ['splitter'], quiet: 'The wall is still standing. Most of it.',
    blurb: 'They’re pulling your wall down. Shoot through the holes they leave.',
    view: { half: 14.8, yaw: -.10, pitch: .93, x: 0, z: .3 }, hero: [[-17, 1.5, 18], [-6.2, .7, 0], [-1.5, .4, 0]],
    ground: [[0, 0, 4, 12, 0, 'field'], [5, 6, 8, 6, 0, 'ridge'], [7, 0, 8, 5, 2, 'court'], [7, 7, 8, 12, 2, 'court'], [9, 0, 21, 12, 0, 'field'], one(9, 4, 1), one(9, 9, 1)],
    ramps: [[9, 4, 2], [10, 4, 2], [9, 9, 2], [10, 9, 2], [5, 10, 0], [6, 10, 0]], blocks: [[7, 5], [7, 7], [15, 4], [15, 8], [19, 10]], lamps: [[8, 12, 3]], start: ['A'],
    paths: { A: [[-1, 6], [12, 6], [12, 3], [17, 3], [17, 6], [20, 6]], B: [[-1, 1], [19, 1], [19, 6], [20, 6]], C: [[-1, 10], [8, 10], [8, 9], [14, 9], [14, 11], [17, 11], [17, 6], [20, 6]] },
    shots: { intro: { secs: 9, keys: [[-18, 1.6, 8, -4, 1, 0], [-9, 4, 13, -2, 1, 0], [2, 9, 13, 0, .4, 0]] }, falls: { secs: 7, keys: [[-12.2, 3.6, 2.2, -4.6, .2, -4.5], [-11, 5, 3.5, -4.4, .1, -4.5]] }, climb: { secs: 6, keys: [[-12, 3.0, 9.5, -5, .8, 4], [-10, 5, 11, -4, .8, 3.5]] }, won: { secs: 11, keys: [[-9, 2.6, 6, -3, 2, 0], [0, 6, 13, 2, 1.2, 0], [9, 9, 15, 2, 1, -4]] } },
    script: [
      ['act'], ['plan', 1.2], ['wave', 'b10@.7/A'], ['clear'],
      ['act'], ['glass', 40], ['plan', 0.841], ['wave', 'h7@.9/A'], ['clear'],
      ['act', 'They’re through', 'You can shoot out of that hole too', 'falls'], ['shatter', [[7, 1], [8, 1], [7, 2], [8, 2]], 1.0, .04], ['wait', 4.4], ['grow', [[5, 1], [6, 1], [7, 1], [8, 1], [7, 2], [8, 2]], 0], ['wait', 1.8], ['gate', 'B'], ['glass', 80], ['plan', 1.03], ['wave', 'l6@.9/B+b6@1/A'], ['clear'],
      ['act', 'Over the wall', '', 'climb'], ['slope', [[5, 10, 0], [6, 10, 1]]], ['wait', 3.0], ['gate', 'C'], ['glass', 80], ['plan', 1.22], ['wave', 'h8@.9/C'], ['clear'],
      ['act'], ['lamp', [21, 8, 2]], ['glass', 80], ['plan', 1.25], ['wave', 'd5@.9/B+b6@.9/A'], ['clear'],
      ['act'], ['glass', 80], ['plan', 0.785], ['wave', 'g2@2.6/B+y4@1.1/C'], ['clear'],
      ['act'], ['glass', 80], ['plan', 0.614], ['wave', 'T1@1/B+b6@.9/A+h5@1/C'], ['clear'], ['win'],
    ],
  };
  // ---------- the pass: a road with a gate every few steps. A ram takes one gate each round, and the fight moves back to the next ----------
  const GATES = [7, 12, 17, 22, 27, 32], PASS_W = 36, yard = [3, 4, 5, 9, 10, 11], bodyOf = [-.9, -.64, .95, .64], side = (v, a, b) => [-.85 - .66 * b, v < 0 ? -.78 : .62, -.85 - .66 * a, v < 0 ? -.62 : .78], upper = side(-1, 0, 6), lower = side(1, 0, 6); // its side walls are made of six panels, front to back
  const passWays = Object.fromEntries(GATES.flatMap((g, i) => { const o = g - 7, n = i + 1, end = [g + 2, 7]; return [['A' + n, [[o - 1, 7], end]], ...([3, 5, 6].includes(n) ? [['C' + n, [[o - 1, 0], [g + 2, 0], end]]] : [])]; }));
  const cellsIn = (x0, x1) => { const l = []; for (let x = x0; x <= x1; x++) for (const y of [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]) if (y !== 1 || x % 3) l.push([x, y]); if (x0 <= 19 && x1 >= 19) l.push([19, 2]); /* the bridge of round 3 goes with the ground it joined */ return l; };
  const wallOf = g => rect(g, 3, g, 11), ramAt = (n, walls) => ['ram', { path: 'A' + n, s: 2.2, to: 6.5, v: .3, hits: 3, beat: 1.5, walls: [bodyOf, ...walls], gate: [[GATES[n - 1], 6], [GATES[n - 1], 7], [GATES[n - 1], 8]], with: { ['A' + n]: n === 6 ? -1.6 : -1.35 } }];
  const back = (n, walls, lamps, more = []) => { const o = GATES[n - 1] - 7, was = ['A' + (n - 1)].concat(passWays['C' + (n - 1)] ? ['C' + (n - 1)] : []); return [['open', wallOf(GATES[n - 2])], ...was.map(p => ['shut', p]), ['shatter', shuffled(cellsIn(o - 5, o - 1), 31 + n).sort((a, b) => a[0] - b[0]), .8, .035], ['wait', 3.4], ['frame', [o, o + 10]], ...more, ...(passWays['C' + n] ? [['gate', 'C' + n]] : []), ['gate', 'A' + n], ...lamps.map(l => ['lamp', l]), ramAt(n, walls)]; };
  const span = n => [['show', 'span' + n], ['wait', 1.5], ['open', [[GATES[n - 1] + 2, 1]]], ['rise', [[GATES[n - 1] + 2, 2]], 0, 'bridge']];
  const RAM = {
    name: 'The pass', scene: 'pass', theme: 'frost', mode: 'test', size: [PASS_W, 12], lives: 1, glass: 120, strength: 1, pieces: ['mirror'], quiet: 'The city doors held.', homes: true,
    blurb: 'Light can’t get through the ram. Hit them from the side it leaves open, before the gate breaks.', frame: [0, 10],
    view: { half: 11, yaw: -.10, pitch: .92, x: -12, z: .3 }, hero: [[-24.8, 5.7, 6.2], [-13.0, .7, -1.7], [-15, 1, 0]],
    ground: [[0, 0, 35, 0, 0, 'ridge'], ...Array.from({ length: 36 }, (_, x) => x).filter(x => x % 3).map(x => one(x, 1, 0, 'ridge')), [0, 3, 35, 11, 0, 'field'], [0, 6, 35, 8, 0, 'court']],
    ramps: [], blocks: [...Array.from({ length: 36 }, (_, x) => x).filter(x => x % 3).map(x => [x, 1]), ...GATES.flatMap(wallOf)], lamps: [[6, 10, 2]], start: ['A1'], paths: passWays, tones: { A: 1, C: 0 }, road: [0, 6, 35, 8], // the ram needs the full width of it
    shots: { intro: { secs: 9, keys: [[-24, 1.8, 8, -14, 1, 0], [-20, 4, 12, -12, .6, 0], [-12, 9, 13, -12, 0, 0]] }, won: { secs: 11, keys: [[8, 2.6, 7, 15, 2, 0], [10, 6, 13, 15, 2, 0], [12, 9, 17, 15, 3, -4]] } },
    script: [
      ['act'], ramAt(1, []), ['plan', 0.899], ['wave', 'b8@.6/A1*2'], ['clear'],
      ['act'], ...back(2, [upper], [[11, 3, 2]]), ['glass', 40], ['plan', 0.69], ['wave', 'b5@.7/A2'], ['clear'],
      ['act'], ...back(3, [lower], [[16, 11, 2]], span(3)), ['give', ['splitter']], ['glass', 50], ['plan', 0.404], ['wave', 'b6@.7/A3+s5@1/C3'], ['clear'],
      ['act'], ...back(4, [side(-1, 0, 3), side(1, 3, 6)], [[21, 3, 2]]), ['give', ['rose']], ['glass', 60], ['plan', 0.62], ['wave', 'b8@.6/A4*2 s8@.6/A4*2'], ['clear'],
      ['act'], ...back(5, [upper], [[26, 9, 2]], span(5)), ['glass', 60], ['plan', 0.68], ['wave', 'e4@.8/A5+b5@.9/C5'], ['clear'],
      ['act'], ...back(6, [side(1, 0, 3), side(-1, 3, 6)], [[31, 11, 3]], span(6)), ['give', ['lens']], ['glass', 130], ['plan', 0.12], ['wave', 'A1@1/C6+h4@.9/A6'], ['clear'], ['win'],
    ],
  };
  const MORE = { pass: RAM, vigil: VIGIL, crumble: CRUMBLE, floors: FLOORS, relay: RELAY, breach: BREACH };
  if (typeof module !== 'undefined') module.exports = MORE; else Object.assign(window.MORE_MAPS = window.MORE_MAPS || {}, MORE);
}
