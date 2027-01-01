// Burning mirrors: ships tie up under a city wall, and one small cannon has to hold the quay. Light that is let into a ring of mirrors
// through the back of a one-way mirror stays there and piles up; a half mirror in the ring lets it out as a beam.
{
  const HARBOUR = {
    name: 'Burning mirrors', scene: 'harbour', theme: 'bay', mode: 'test', size: [21, 13], lives: 1, glass: 0, strength: 1, stock: { mirror: 4, oneway: 1, splitter: 1, lens: 1 }, quiet: 'The harbour is clear.',
    blurb: 'Trap light in a ring of mirrors and it keeps building up.',
    view: { half: 13.2, yaw: -.10, pitch: .90, x: 0, z: .3 }, hero: [[15, 3.6, 13.5], [-2.5, 1.6, 0], [2.6, 1.8, -3]],
    ground: [[0, 0, 20, 12, 0, 'field'], [12, 0, 16, 2, 0, 'court']], ramps: [], blocks: [[17, 1], [11, 1], [8, 11]], lamps: [[0, 2, 0]], start: ['A'],
    paths: { A: [[-1, 8], [14, 8], [14, 0]], B: [[4, 13], [4, 10], [17, 10], [17, 5], [14, 5], [14, 0]], C: [[21, 3], [14, 3], [14, 0]] },
    shots: { intro: { secs: 9, keys: [[-13, 1.4, 9, -4, 1.6, 0], [-6, 2.4, 11, 0, 1.6, -2], [2, 8, 12, 0, .8, 0]] }, won: { secs: 10, keys: [[-6, 2, 7, 0, 1.6, -3], [0, 4, 11, 0, 1.4, -2], [6, 8, 13, 0, 1.6, -3]] } },
    script: [
      ['act'], ['plan', 2.02], ['wave', 'g2@2.6/A'], ['clear'],
      ['act'], ['kit', { splitter: 1, lens: 1, mirror: 4 }], ['plan', 1.4], ['wave', 'y4@1.2/A'], ['clear'],
      ['act'], ['gate', 'B'], ['kit', { mirror: 5, oneway: 1, splitter: 1, lens: 2 }], ['plan', 2.15], ['wave', 'j2@3/B'], ['clear'],
      ['act'], ['kit', { oneway: 1, rose: 1, mirror: 5 }], ['plan', 2.65], ['wave', 'r4@1.2/B+s6@.7/A'], ['clear'],
      ['act'], ['lamp', [20, 11, 2]], ['kit', { mirror: 6, oneway: 2, splitter: 2, lens: 2 }], ['plan', 7.3], ['wave', 'y5@1.3/B'], ['clear'],
      ['act'], ['gate', 'C'], ['kit', { well: 2, mirror: 5 }], ['plan', 1.87], ['wave', 'h8@.7/C+l4@1/B'], ['clear'],
      ['act'], ['kit', { mirror: 7, oneway: 2, splitter: 3, lens: 3 }], ['plan', 2.2], ['wave', 'Y1@1/A+y4@1.6/B'], ['clear'], ['win'],
    ],
  };
  // ---------- behind the wall: the cannons stand inside, everyone else outside, and only strong light gets out ----------
  const WALL = 10, at = ys => ys.map(y => [WALL, y, 0]), shut = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const RAMPART = {
    name: 'Behind the wall', scene: 'rampart', theme: 'siege', mode: 'test', size: [21, 13], lives: 1, glass: 0, strength: 1, stock: { mirror: 3, oneway: 1, lens: 2, sorter: 1 }, quiet: 'The wall is still standing.',
    blurb: 'Weak light can’t get out through the gates. Build it up behind the wall first.',
    view: { half: 13.2, yaw: .10, pitch: .90, x: 0, z: .3 }, hero: [[12, 2, 17], [-3.6, 5.3, -6], [-1.5, 6, -6]],
    ground: [[0, 0, 20, 12, 0, 'field']], ramps: [], blocks: shut.filter(y => ![2, 6, 10].includes(y)).map(y => [WALL, y]).concat([[2, 11], [18, 4]]), seals: at([2, 6, 10]), lamps: [[0, 6, 0]], start: ['A'],
    paths: { A: [[21, 6], [11, 6]], B: [[21, 2], [12, 2], [12, 6], [11, 6]], C: [[21, 10], [14, 10], [14, 6], [11, 6]] },
    shots: { intro: { secs: 9, keys: [[10.2, 1.6, 9.8, 1, 1.7, 0], [6, 2.6, 11, 0, 1.6, -1], [-2, 8, 12, 0, .8, 0]] }, won: { secs: 10, keys: [[8, 2, 7, 0, 1.6, -1], [0, 5, 11, 0, 1.4, -1], [-6, 8, 13, 0, 1.6, -2]] } },
    script: [
      ['act'], ['plan', 3.88], ['wave', 'b8@1/A'], ['clear'],
      ['act', 'Brick it up!'], ['gate', 'B'], ['brick', [[WALL, 6]]], ['wait', 1.4], ['give', { mirror: 1 }], ['plan', 1.2], ['wave', 'g2@2.6/B'], ['clear'],
      ['act'], ['seal', at([8])], ['wait', 1.4], ['kit', { well: 1, splitter: 1, mirror: 5 }], ['plan', 0.441], ['wave', 'b6@1/A+b5@1/B'], ['clear'],
      ['act'], ['gate', 'C'], ['lamp', [0, 12, 0]], ['kit', { mirror: 5, oneway: 1, lens: 3, sorter: 1, splitter: 1 }], ['plan', 2.6], ['wave', 'l4@1/C+m16@.3/B*2'], ['clear'],
      ['act'], ['brick', [[WALL, 2]]], ['seal', at([4])], ['wait', 1.4], ['give', { oneway: 1, mirror: 1 }], ['plan', 1.73], ['wave', 'y4@1.6/B+b6@.8/C'], ['clear'],
      ['act', 'Two gates left'], ['brick', [[WALL, 10]]], ['wait', 1.4], ['give', { sorter: 1, mirror: 1 }], ['plan', 2.6], ['wave', 'h10@.6/B+s8@.6/C'], ['clear'],
      ['act', 'They’re through'], ['brick', [[WALL, 4], [WALL, 8]]], ['seal', at([6])], ['wait', 1.4], ['give', { lens: 1, mirror: 1 }], ['plan', 1.07], ['wave', 'V1@1/A'], ['clear'], ['win'],
    ],
  };

  // ---------- hall of mirrors: a throne room full of panes that weak light only bounces around in ----------
  const PALACE = {
    name: 'Hall of mirrors', scene: 'palace', theme: 'opal', mode: 'test', size: [19, 13], lives: 1, glass: 0, strength: 1, stock: { mirror: 3, oneway: 1, lens: 1 }, quiet: 'Long live the queen.',
    blurb: 'Weak light bounces around in here. Strong light goes straight through the panes.',
    view: { half: 12.6, yaw: -.08, pitch: .92, x: 0, z: .3 }, hero: [[-8, 2.4, 11], [1.2, 1.8, -1], [1.6, 1.4, 0]],
    ground: [[0, 0, 18, 12, 0, 'field'], [7, 0, 11, 2, 0, 'court']], ramps: [], blocks: [[2, 0], [16, 0]], lamps: [[0, 11, 0]], start: ['A'],
    seals: [[4, 11, 3], [4, 3, 1], [14, 3, 3], [14, 10, 1], [2, 6, 1], [16, 7, 3], [6, 7, 3], [12, 8, 1], [11, 4, 1], [7, 2, 3], [10, 5, 0], [10, 9, 0]],
    paths: { A: [[9, 13], [9, 1]], B: [[-1, 5], [9, 5], [9, 1]], C: [[19, 9], [11, 9], [11, 6], [9, 6], [9, 1]] },
    shots: { intro: { secs: 9, keys: [[-9, 1.4, 9, 0, 1.6, -3], [-3, 2.4, 10, 0, 1.6, -4], [2, 8, 12, 0, .8, 0]] }, won: { secs: 10, keys: [[-3, 2, 4, 0, 1.6, -5], [0, 4, 9, 0, 1.4, -4], [4, 8, 12, 0, 1.6, -3]] } },
    script: [
      ['act'], ['plan', 1.24], ['wave', 'b8@1/A'], ['clear'],
      ['act'], ['gate', 'B'], ['kit', { sorter: 1, oneway: 1, mirror: 3, lens: 2 }], ['plan', 1], ['wave', 'g2@2.6/B'], ['clear'],
      ['act'], ['kit', { mirror: 4, oneway: 1, lens: 1, sorter: 1 }], ['plan', 2.5], ['wave', 'h6@.9/A+b8@.8/B'], ['clear'],
      ['act'], ['seal', [[3, 9, 1], [15, 5, 3], [8, 3, 0]]], ['wait', 1.2], ['kit', { splitter: 2, oneway: 1, mirror: 3 }], ['plan', 1.22], ['wave', 'd5@1/A+s6@.8/B'], ['clear'],
      ['act'], ['gate', 'C'], ['lamp', [18, 2, 2]], ['kit', { mirror: 5, oneway: 1, lens: 2, sorter: 1, splitter: 1 }], ['plan', 8.04], ['wave', 'd4@1.1/C+p4@1.2/A'], ['clear'],
      ['act'], ['unseal', [[6, 7], [12, 8]]], ['seal', [[7, 9, 1], [13, 6, 3], [5, 1, 1]]], ['wait', 1.2], ['give', { oneway: 1, mirror: 1 }], ['plan', 2.81], ['wave', 'l5@1/C+h5@.9/A'], ['clear'],
      ['act'], ['kit', { mirror: 6, splitter: 1, oneway: 1, lens: 3 }], ['plan', 5.7], ['wave', 'Q1@1/C+t4@1.4/A'], ['clear'], ['win'],
    ],
  };
  const MORE = { harbour: HARBOUR, rampart: RAMPART, palace: PALACE };
  if (typeof module !== 'undefined') module.exports = MORE; else Object.assign(window.MORE_MAPS = window.MORE_MAPS || {}, MORE);
}
