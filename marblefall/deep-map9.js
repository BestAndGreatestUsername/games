// A drawbridge two giants hold on chains. Keep light on its sun stone and they pull it up, and the marbles have to go the long way round.
{
  const GIANTS = {
    name: 'The giants', scene: 'giants', theme: 'titan', mode: 'test', size: [17, 11], lives: 1, glass: 0, strength: 1, stock: { mirror: 3 }, quiet: 'The giants can put it down now.',
    blurb: 'Keep light on the sun stone and the giants pull the bridge up. Then the marbles have to go round.',
    view: { half: 13.1, yaw: 0, pitch: .74, x: 0, z: -2, keep: [[-1, 3.7, -7.4]] }, hero: [[-12.5, 2.2, 15], [1.5, 4.2, -5], [-4.2, 4.6, -4]],
    ground: [[0, 1, 16, 3, 0, 'court'], [0, 6, 16, 10, 0, 'field'], [7, 4, 7, 5, 0, 'field'], [12, 4, 12, 5, 0, 'field'], [15, 4, 15, 5, 0, 'field']], ramps: [], blocks: [[5, 3], [10, 1], [1, 7], [10, 8], [4, 9]], lamps: [[0, 8, 0]], start: ['A', 'B'], tones: { A: 1, B: 2, C: 3 }, core: 1,
    spans: [{ sun: [9, 3], cells: [[7, 5], [7, 4]], wall: [[7, 4], [7, 3]], turn: { A: 'B' } }],
    paths: { A: [[7, 11], [7, 1]], B: [[7, 11], [7, 6], [12, 6], [12, 2], [7, 2], [7, 1]], C: [[7, 11], [7, 6], [12, 6], [12, 9], [15, 9], [15, 2], [7, 2], [7, 1]] },
    shots: { intro: { secs: 9, keys: [[-14, 1.6, 9, -2, 2.4, -3], [-6, 4.6, 13, 0, 2.4, -2], [2, 8, 13, 0, .4, 0]] }, second: { secs: 5, keys: [[2, 2.6, 6.4, 5, .8, 0], [3.4, 3.6, 7, 5, .6, 0]] }, won: { secs: 12, keys: [[-6, 2.2, 8, 0, 2.6, -4], [-2, 4, 12, 0, 6, -10], [3, 6, 15, 0, 9, -20]] } },
    script: [
      ['act'], ['kit', { mirror: 2, splitter: 1 }], ['plan', 1.5], ['wave', 'b8@.9/A'], ['clear'],
      ['act'], ['kit', { oneway: 1, mirror: 3 }], ['plan', 1.2], ['wave', 'g2@2.4/A'], ['clear'],
      ['act'], ['lamp', [16, 1, 2]], ['kit', { mirror: 4, splitter: 1 }], ['plan', 1.2], ['wave', 'l5@1/A+b6@.8/A'], ['clear'],
      ['act', 'A second bridge', '', 'second'], ['span', { sun: [11, 10], cells: [[12, 5], [12, 4]], wall: [[12, 4], [12, 3]], turn: { B: 'C' } }], ['kit', { splitter: 2, lens: 1, mirror: 4 }], ['plan', 1.37], ['wave', 's8@.7/A g1@1/A'], ['clear'],
      ['act', 'The stone moves'], ['sun', 0, [4, 2]], ['kit', { rose: 1, cobalt: 1, splitter: 2, mirror: 4 }], ['plan', 2.15], ['wave', 'a4@1/A+r4@1/A'], ['clear'],
      ['act'], ['sun', 1, [5, 9, 1]], ['kit', { rose: 1, well: 1, cobalt: 1, splitter: 1, mirror: 4 }], ['plan', 3.2], ['wave', 'q4@1/A'], ['clear'],
      ['act'], ['kit', { mirror: 7, splitter: 2, oneway: 1, lens: 2 }], ['plan', 1.27], ['wave', 'O1@1/A l6@.9/A*2'], ['clear'], ['win'],
    ],
  };
  const MORE = { giants: GIANTS };
  if (typeof module !== 'undefined') module.exports = MORE; else Object.assign(window.MORE_MAPS = window.MORE_MAPS || {}, MORE);
}
