// Slow light: the rules of the game, with no drawing or sound.
// Runs in the page and in node (for the robot players in test/bot.js).
const Sim = (() => {
  const W = 15, H = 9;
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // right, down, left, up
  const N8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const POWER = 10, REACH = 240, SPEED = 6.25, PERIOD = 1.6, MOST = 48, CALM = 1, FULL = 30, WEAR = .85; // everything an orb hits takes this much out of it
  const TURN = 4; // tiles of life an orb loses each time it is turned, so long straights beat short bounces
  const COBALT = 1, ROSE = 2;

  const PIECES = {
    mirror:   { name: 'Mirror', cost: 20, step: 3, turns: 4, text: 'Turns an orb a corner. It always stands at an angle.' },
    splitter: { name: 'Half mirror', cost: 40, step: 12, turns: 4, text: 'Makes two orbs of one, every time and from both sides: half the light turns, half goes on.' },
    lens:     { name: 'Lens', cost: 60, step: 30, turns: 1, text: 'An orb gets 5 stronger every time it passes through, from any side, until it reaches 30. Orbs start at 10 and lose a little with every hit.' },
    oneway:   { name: 'One-way mirror', cost: 60, step: 25, turns: 8, text: 'Light from behind goes straight through, light from the front turns. Good for letting an orb into a loop.' },
    cobalt:   { name: 'Blue glass', cost: 45, step: 20, turns: 1, text: 'Turns an orb blue. Blue light slows whatever it hits. An orb keeps only the last colour it passed through.' },
    rose:     { name: 'Rose glass', cost: 55, step: 25, turns: 1, text: 'Turns an orb rose. Its hits also hurt everything close by, for half. An orb keeps only the last colour it passed through.' },
    well:     { name: 'Well', cost: 70, step: 30, turns: 1, text: 'Joins three orbs into one, with all their strength and all their colours.' },
  };

  const FOES = {
    bead:   { name: 'Marble', hp: 1, speed: .8, armour: 0, worth: 2, r: .26, text: 'Rolls along. Nothing more.' },
    sliver: { name: 'Sliver', hp: .55, speed: 1.55, armour: 0, worth: 2, r: .24, text: 'Thin and quick. Breaks easily.' },
    urn:    { name: 'Urn', hp: 2.8, speed: .6, armour: 4, worth: 5, r: .32, text: 'Thick porcelain: every hit does 4 less. Three marbles inside.' },
    turner: { name: 'Looking glass', hp: .95, speed: .7, armour: 0, worth: 5, r: .3, text: 'Turns your orbs aside, first one way, then the other.' },
    onyx:   { name: 'Onyx', hp: 1.05, speed: .65, armour: 0, worth: 5, r: .3, text: 'Drinks every orb that hits it, so nothing behind it is touched.' },
    prism:  { name: 'Prism', hp: 1.1, speed: .75, armour: 0, worth: 5, r: .3, text: 'Breaks an orb into two halves that fly off sideways.' },
    jar:    { name: 'Bell jar', hp: 2.6, speed: .6, armour: 0, worth: 6, r: .32, text: 'Nothing beside it can be hurt until the jar itself is broken.' },
    clear:  { name: 'Clear one', hp: 1.3, speed: .8, armour: 0, worth: 3, r: .27, text: 'Only plain light can hurt it. Coloured light goes straight through.' },
    shield: { name: 'Shielded marble', hp: 1.05, speed: .7, armour: 0, worth: 5, r: .27, shut: [-1], text: 'Stops light that meets it head on. Break it from behind or from the side.' },
    twin:   { name: 'Twice shielded', hp: .5, speed: .6, armour: 0, worth: 6, r: .25, shut: [-1, 1], text: 'Shielded in front and behind. Only light from the side can break it.' },
    sleeve: { name: 'Side-shielded', hp: .9, speed: .7, armour: 0, worth: 6, r: .25, shut: [0], text: 'Shielded on both sides. Only light travelling along its path can break it, from the front or from behind.' },
    wary:   { name: 'Wary marble', hp: .9, speed: .6, armour: 0, worth: 6, r: .26, text: 'Turns its shield toward the last light that hit it. The next hit has to come from another direction.' },
    azure:  { name: 'Blue marble', hp: 1, speed: .75, armour: 0, worth: 5, r: .27, need: COBALT, text: 'Only blue light can hurt it. Any other light goes straight through.' },
    ruby:   { name: 'Rose marble', hp: 1, speed: .75, armour: 0, worth: 5, r: .27, need: ROSE, text: 'Only rose light can hurt it. Any other light goes straight through.' },
    small:  { name: 'Small marble', hp: .4, speed: .75, armour: 0, worth: 1, r: .17, text: 'Tiny, and always packed in a crowd.' },
    heavy:  { name: 'Heavy marble', hp: 3.6, speed: .6, armour: 0, worth: 8, r: .36, text: 'Big, and very hard to break. They always come far apart.' },
    window: { name: 'The rose window', hp: 14, speed: .3, armour: 0, worth: 60, r: .95, boss: true, text: 'Its eight panes throw light back. Break one, then shine through the gap.' },
    moon:   { name: 'The moon', hp: 22, speed: .26, armour: 0, worth: 100, r: .95, boss: true, text: 'Marble outside, mirror beneath, and something dark in the middle.' },
  };

  // Each path runs from a door at the edge to a pool. Straights are the whole point.
  const LEVELS = [
    { name: 'First light', hint: 'Place a mirror in the lamp’s way and bend the light down a long straight. Expect to move things before every wave.',
      paths: [[[1, -1], [1, 2], [11, 2], [11, 6], [3, 6]]], lamps: [[13, 8, 3]], blocks: [],
      pieces: ['mirror'], par: 3,
      waves: ['b6@1.2', 'd5@1.6', 'h4@1.4 s8@.55', 'd3@1.6 b6@.7', 's7@.55 d3@1.6'],
      purse: [95, 105, 115, 125, 135],
      hps: [1.83, 2.24, 1.23, 0.901, 1.46] },
    { name: 'The long gallery', hint: 'A half mirror lets one lamp light two lanes.',
      paths: [[[-1, 1], [12, 1], [12, 4], [2, 4], [2, 7], [12, 7]]], lamps: [[0, 8, 3]], blocks: [[14, 2]],
      pieces: ['mirror', 'splitter'], par: 6,
      waves: ['b6@1.2', 'd5@1.6', 's8@.55 h4@1.4', 'h4@1.4 d3@1.6', 's8@.55 d4@1.6'],
      purse: [165, 175, 185, 195, 205],
      hps: [4.09, 4.38, 3.1, 3.09, 2.22] },
    { name: 'Two doors', hint: 'One lamp and two ways in. Nothing here splits light, so one line has to reach both lanes.',
      paths: [[[-1, 2], [11, 2], [11, 3]], [[-1, 6], [11, 6], [11, 5]]], lamps: [[0, 4, 0]], blocks: [],
      pieces: ['mirror', 'lens'], par: 6,
      waves: ['d5@1.6:*', 's7@.55:* d3@1.6:*', 'b6@.7:* h4@1.4:*', 'b7@.7:0 h4@1.4:1', 'm14@.2:* b8@.6:*', 'h4@1.4:0 s8@.55:1'],
      purse: [200, 210, 220, 230, 240, 250],
      hps: [2.69, 0.742, 1.01, 1.06, 0.853, 1.03] },
    { name: 'Colonnade', hint: 'Columns stop light. There are only half mirrors here, so every turn costs half the light. A lens gives some back.',
      paths: [[[-1, 4], [4, 4], [4, 1], [11, 1], [11, 7], [4, 7]]], lamps: [[0, 0, 1]], blocks: [[13, 4], [7, 4], [2, 7], [13, 7], [8, 5]],
      pieces: ['splitter', 'lens'], par: 5,
      waves: ['d5@1.6', 'u2@2.2 e3@1.5', 'w5@1.7', 'b10@.6:*', 's7@.55 w3@1.7', 's8@.55 d4@1.6', 'h4@1.4 u2@2.2'],
      purse: [300, 310, 320, 330, 340, 350, 360],
      hps: [2.05, 0.559, 1.61, 2.26, 1.44, 1.59, 1.19] },
    { name: 'The corridor', hint: 'Let an orb in through a one-way mirror, and corner mirrors can send it round and round.',
      paths: [[[7, -1], [7, 1], [12, 1], [12, 4], [2, 4], [2, 7], [12, 7]]], lamps: [[14, 8, 3]], blocks: [[5, 2], [9, 6]],
      pieces: ['mirror', 'oneway'], par: 7,
      waves: ['d5@1.6', 'e3@1.5 u2@2.2', 'h4@1.4 d4@1.6', 'h4@1.4 b6@.7', 'd3@1.6 b6@.7', 'g3@3:* b8@.5:*', 'e5@1.5'],
      purse: [270, 280, 290, 300, 310, 320, 330],
      hps: [7.95, 1.42, 6.78, 7.04, 7.31, 4.85, 12] },
    { name: 'The rose window', hint: 'One lamp in the middle of a spiral. Something large arrives at the end.',
      paths: [[[-1, 1], [13, 1], [13, 7], [2, 7], [2, 4], [9, 4]], [[-1, 7], [2, 7], [2, 4], [9, 4]]], lamps: [[0, 3, 0]], blocks: [[7, 6], [7, 2], [5, 5]],
      pieces: ['mirror', 'splitter', 'oneway'], par: 8,
      waves: ['w5@1.7:*', 'e4@1.5:1 b7@.7:0', 'w4@1.7:1 t3@1.6:0', 'e5@1.5:*', 'w4@1.7:1 h4@1.4:0', 'm14@.2:* b8@.6:*', 'W1@1 b6@2:1'],
      purse: [310, 320, 330, 340, 350, 360, 370],
      hps: [2.89, 5.41, 3.43, 10.6, 3.93, 5.96, 1.53] },
    { name: 'Two lamps', hint: 'Two lamps, two doors. Blue glass slows what it touches.',
      paths: [[[-1, 1], [11, 1], [11, 3], [5, 3]], [[15, 7], [3, 7], [3, 5], [9, 5]]], lamps: [[0, 8, 3], [14, 0, 1]], blocks: [[13, 4], [1, 4]],
      pieces: ['mirror', 'lens', 'cobalt'], par: 9,
      waves: ['d5@1.6:*', 'g3@4:*', 't2@1.6:* e3@1.5:*', 'b7@.7:1 e4@1.5:0', 'w3@1.7:* o2@1.7:*', 'a4@1.4:0 w4@1.7:1'],
      purse: [345, 355, 365, 375, 385, 395],
      hps: [9.63, 3.93, 7.73, 7.81, 3.43, 4.79] },
    { name: 'Crossing', hint: 'The paths cross here. Some marbles only feel blue light and some only rose.',
      paths: [[[-1, 2], [10, 2], [10, 7], [5, 7]], [[4, -1], [4, 5], [12, 5], [12, 1]]], lamps: [[0, 8, 0], [14, 0, 2]], blocks: [[7, 0], [2, 4], [13, 6]],
      pieces: ['mirror', 'cobalt', 'rose'], par: 10,
      waves: ['w5@1.7:*', 'd3@1.6:* m8@.2:*', 'p4@1.6:*', 'a3@1.4:* r3@1.4:*', 'g2@4:1 w4@1.7:0', 'h6@1.4:*', 'm14@.2:*'],
      purse: [365, 375, 385, 395, 405, 415, 425],
      hps: [3.76, 8.89, 5.07, 2.42, 5.38, 5.64, 27.6] },
    { name: 'Three doors', hint: 'One lamp and three ways in. A line straight across the lanes is worth a lot.',
      paths: [[[-1, 1], [8, 1], [8, 2]], [[15, 4], [5, 4]], [[-1, 7], [8, 7], [8, 6]]], lamps: [[0, 4, 0]], blocks: [[4, 3], [5, 6]],
      pieces: ['splitter', 'lens', 'oneway'], par: 6,
      waves: ['w6@1.7:*', 'b8@.7:* d4@1.6:*', 'h8@1.4:*', 'm11@.2:* w4@1.7:*', 'e4@1.5:* m11@.2:*', 'm14@.2:* b9@.6:*', 'g2@4:2 h4@1.4:1'],
      purse: [385, 395, 405, 415, 425, 435, 445],
      hps: [0.703, 0.584, 0.677, 0.738, 0.804, 2.18, 0.73] },
    { name: 'Clear water', hint: 'Colour decides everything here, and clear marbles want none at all. A well can join blue and rose.',
      paths: [[[2, -1], [2, 6], [8, 6]], [[15, 2], [6, 2], [6, 4], [12, 4], [12, 6], [10, 6]]], lamps: [[0, 8, 0], [14, 8, 3]], blocks: [[4, 4], [10, 7], [9, 0]],
      pieces: ['mirror', 'cobalt', 'rose', 'well'], par: 10,
      waves: ['d5@1.6:*', 'e3@1.5:* h4@1.4:*', 'a3@1.4:* r3@1.4:*', 'd4@1.6:0 c5@1:1', 'w5@1.7:*', 'e5@1.5:*', 'b12@.6:*', 'a4@1.4:0 h4@1.4:1'],
      purse: [395, 405, 415, 425, 435, 445, 455, 465],
      hps: [8.71, 3.14, 4.4, 3.36, 24.9, 5.04, 15.1, 13.8] },
    { name: 'Four doors', hint: 'Light that goes into one portal comes out of the other, still heading the same way.',
      paths: [[[-1, 1], [5, 1], [5, 3], [2, 3]], [[15, 1], [9, 1], [9, 3], [12, 3]], [[-1, 7], [5, 7], [5, 5], [2, 5]], [[15, 7], [9, 7], [9, 5], [12, 5]]], lamps: [[7, 0, 1], [7, 8, 3]], blocks: [[7, 4]], rings: [[[7, 2], [4, 0]]],
      pieces: ['mirror', 'splitter', 'lens'], par: 10,
      waves: ['e6@1.5:*', 'h4@1.4:2 g2@4:3', 'j2@2.6:* d4@1.6:*', 'd4@1.6:* m11@.2:*', 'w6@1.7:*', 'h5@1.4:* o3@1.7:*', 'g4@3:* b8@.5:*', 'w4@1.7:* u4@2.2:*'],
      purse: [430, 440, 450, 460, 470, 480, 490, 500],
      hps: [6.3, 7.4, 4.26, 13.9, 3.48, 6.08, 6.42, 1.44] },
    { name: 'The moon', hint: 'Three lamps, four doors. A well makes one strong orb out of three.',
      paths: [[[-1, 1], [12, 1], [12, 4], [2, 4], [2, 7], [6, 7]], [[15, 7], [8, 7]], [[7, -1], [7, 1], [12, 1], [12, 4], [2, 4], [2, 7], [6, 7]], [[15, 2], [12, 2], [12, 4], [2, 4], [2, 7], [6, 7]]], lamps: [[0, 8, 3], [14, 0, 1], [14, 8, 3]], blocks: [[5, 2], [10, 5], [13, 5]],
      pieces: ['mirror', 'lens', 'well'], par: 12,
      waves: ['w6@1.7:*', 'd6@1.6:*', 'u4@2.2:* e4@1.5:*', 'o3@1.7:3 e4@1.5:0', 'h8@1.4:*', 'm10@.2:2 d4@1.6:0', 'g4@4:*', 'M1@1 b8@1.8:*'],
      purse: [500, 510, 520, 530, 540, 550, 560, 570],
      hps: [4.81, 7.92, 2.14, 9.36, 4.2, 18.6, 3.4, 2.09] },
    { name: 'The weave', hint: 'Two paths that keep crossing. One line of light can serve both.',
      paths: [[[-1,2],[11,2],[11,6],[4,6]],[[3,-1],[3,4],[13,4],[13,7]]], lamps: [[0,8,0],[14,0,2]], blocks: [[7,5],[8,3],[1,5]], rings: [[[9, 7], [5, 1]]],
      pieces: ['splitter', 'cobalt', 'rose'], par: 7,
      waves: ['e5@1.5:*', 'w3@1.7:* e3@1.5:*', 'd4@1.6:0 o3@1.7:1', 'p2@1.6:* w3@1.7:*', 'd5@1.6:*', 'm8@.2:* g2@4:*', 'a3@1.4:* r3@1.4:*'],
      purse: [480, 490, 500, 510, 520, 530, 540],
      hps: [2.01, 2.36, 1.74, 1.99, 4.76, 1.05, 0.775] },
    { name: 'Pinwheel', hint: 'Four ways in turn around one lamp. What works for one arm works for all of them, turned a quarter.',
      paths: [[[-1,1],[6,1],[6,3]],[[13,-1],[13,3],[8,3]],[[15,7],[8,7],[8,5]],[[1,9],[1,5],[6,5]]], lamps: [[7,4,0],[14,8,3]], blocks: [[10,5],[4,3]],
      pieces: ['mirror', 'lens', 'oneway'], par: 10,
      waves: ['w4@1.7:0 m10@.2:2', 'o3@1.7:2 e4@1.5:0', 'd4@1.6:1 h4@1.4:0', 'p4@1.6:* e4@1.5:*', 'h8@1.4:*', 'g4@3:* b8@.5:*', 'd4@1.6:* h5@1.4:*'],
      purse: [530, 540, 550, 560, 570, 580, 590],
      hps: [3.43, 3.65, 7.54, 1.44, 5.15, 3.55, 8.68] },
    { name: 'Braid', hint: 'Two streams run down and one cuts across both.',
      paths: [[[2,-1],[2,3],[6,3],[6,7]],[[12,-1],[12,3],[8,3],[8,7]],[[-1,5],[13,5]]], lamps: [[7,0,1],[0,8,0],[14,8,3]], blocks: [[4,6],[10,1]], rings: [[[13, 6], [0, 2]]],
      pieces: ['mirror', 'splitter', 'well'], par: 11,
      waves: ['e6@1.5:*', 'g2@4:2 w4@1.7:1', 'e4@1.5:0 g2@4:1', 't3@1.6:* w4@1.7:*', 'j2@2.6:* e4@1.5:*', 'd6@1.6:*', 'm14@.2:* b9@.6:*', 'h4@1.4:1 o3@1.7:0'],
      purse: [540, 550, 560, 570, 580, 590, 600, 610],
      hps: [5.15, 4.66, 2.94, 3.22, 6.16, 8.85, 4.99, 4.68] },
    { name: 'Five doors', hint: 'Five short lanes and three lamps. Lines that cross many lanes earn their keep here.',
      paths: [[[-1,1],[9,1]],[[15,3],[9,3]],[[-1,4],[6,4]],[[15,5],[9,5]],[[-1,7],[9,7]]], lamps: [[0,0,1],[7,0,1],[14,8,3]], blocks: [[3,2],[11,7],[11,1]],
      pieces: ['mirror', 'splitter', 'cobalt'], par: 13,
      waves: ['d6@1.6:*', 'm10@.2:1 w4@1.7:2', 'w6@1.7:*', 'h5@1.4:* c5@1:*', 'e4@1.5:0 h4@1.4:2', 'd4@1.6:* a4@1.4:*', 'b18@.5:*', 'h4@1.4:4 a4@1.4:3'],
      purse: [580, 590, 600, 610, 620, 630, 640, 650],
      hps: [3.21, 4.64, 1.59, 0.819, 2.6, 1.09, 1.4, 2.8] },
    { name: 'Hourglass', hint: 'Everything narrows to the middle. Three lamps, four doors.',
      paths: [[[-1,2],[6,2],[6,4]],[[15,6],[8,6],[8,4]],[[3,-1],[3,6],[6,6]],[[11,9],[11,2],[8,2]]], lamps: [[7,0,1],[0,8,0],[14,0,2]], blocks: [[1,4],[13,4],[7,8]], rings: [[[4, 3], [10, 5]]],
      pieces: ['mirror', 'oneway', 'rose'], par: 11,
      waves: ['d6@1.6:*', 'w4@1.7:* r4@1.4:*', 'h4@1.4:1 r4@1.4:3', 'e4@1.5:1 m10@.2:2', 'e4@1.5:* g2@4:*', 'w6@1.7:*', 'g4@3:* b8@.5:*', 'W1@1:0 d4@1.6:3 h4@1.4:2'],
      purse: [600, 610, 620, 630, 640, 650, 660, 670],
      hps: [5.15, 1.26, 8.85, 7.34, 0.938, 2.21, 1.86, 1.6] },
    { name: 'Eclipse', hint: 'The moon and the rose window share the hall tonight.',
      paths: [[[-1,1],[13,1],[13,4],[7,4]],[[15,7],[1,7],[1,4],[5,4]],[[5,-1],[5,1],[13,1],[13,4],[7,4]],[[9,9],[9,7],[1,7],[1,4],[5,4]]], lamps: [[0,0,0],[14,8,2],[6,4,3]], blocks: [[3,2],[11,6]],
      pieces: ['mirror', 'lens', 'cobalt', 'well'], par: 13,
      waves: ['a6@1.4:*', 'm10@.2:2 w4@1.7:3', 'g2@4:* e4@1.5:*', 'd4@1.6:* t3@1.6:*', 'a4@1.4:0 e4@1.5:1', 'c5@1:3 d4@1.6:0', 'm14@.2:* b10@.6:*', 'M1@4:0 W1@1:1 h4@1.4:2'],
      purse: [640, 650, 660, 670, 680, 690, 700, 710],
      hps: [8.27, 10.7, 3.93, 7.01, 11, 8.78, 8.53, 1.69] },
  ];
  const CODE = { b: 'bead', s: 'sliver', u: 'urn', t: 'turner', o: 'onyx', p: 'prism', j: 'jar', c: 'clear', h: 'shield', d: 'twin', e: 'sleeve', w: 'wary', a: 'azure', r: 'ruby', m: 'small', g: 'heavy', W: 'window', M: 'moon' };

  function parseWave(str, nPaths) {
    const list = []; let t = .3, k = 0;
    for (const part of str.split(' ')) {
      const m = part.match(/^(\w)(\d+)@([\d.]+)(?::(.+))?$/);
      const n = +m[2], gap = +m[3];
      for (let i = 0; i < n; i++) {
        list.push({ t, type: CODE[m[1]], path: m[4] === '*' ? k++ % nPaths : +(m[4] || 0) });
        t += gap;
      }
      t += 1.4;
    }
    return list;
  }
  // After the last wave a level can go on for ever. Each wave mixes what the level has taught.
  function endlessWave(level, w) {
    let s = 1234 + w * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const seen = [...new Set(level.waves.join(' ').match(/\b[a-z](?=\d)/g))];
    const over = w - level.waves.length, out = [];
    for (let i = 0; i < 3 + (over > 5); i++) {
      const c = seen[Math.floor(rnd() * seen.length)], small = 'bscm'.includes(c);
      out.push(`${c}${Math.round((small ? 14 : 5) * (1 + over * .06))}@${(small ? .35 : .9).toFixed(2)}:*`);
    }
    if (over % 5 === 4) out.push((over % 10 === 9 ? 'M' : 'W') + '1@1');
    return out.join(' ');
  }
  const waveSpec = (level, w) => level.waves[w] || endlessWave(level, w);

  function expand(way) { // corner points to a list of every cell on the way
    const out = [way[0].slice()];
    for (let i = 1; i < way.length; i++) {
      let [x, y] = way[i - 1]; const [bx, by] = way[i];
      while (x !== bx || y !== by) { x += Math.sign(bx - x); y += Math.sign(by - y); out.push([x, y]); }
    }
    return out;
  }
  const key = (x, y) => y * W + x;
  const slant = (type, rot) => PIECES[type].turns > 1 ? rot % PIECES[type].turns | 1 : 0; // mirrors only ever stand at an angle, never flat
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

  function reflect(dir, rot) {
    const [dx, dy] = DIRS[dir], [nx, ny] = N8[rot & 7], dot = dx * nx + dy * ny;
    if (!dot) return dir;
    const k = nx && ny ? 1 : 2, x = dx - k * dot * nx, y = dy - k * dot * ny;
    return DIRS.findIndex(d => d[0] === x && d[1] === y);
  }
  const turned = (o, dir) => dir === o.dir ? o : { ...o, dir, left: o.left - TURN };
  // What a piece does to an orb: the list of orbs that leave it. Used by the game and by the preview.
  function pass(p, o) {
    switch (p.type) {
      case 'mirror': return [turned(o, reflect(o.dir, p.rot))];
      case 'oneway': {
        const [dx, dy] = DIRS[o.dir], [nx, ny] = N8[p.rot];
        return [dx * nx + dy * ny < 0 ? turned(o, reflect(o.dir, p.rot)) : o];
      }
      case 'splitter': {
        const d = reflect(o.dir, p.rot);
        if (d === o.dir) return [o];
        return [{ ...o, power: o.power / 2 }, { ...turned(o, d), power: o.power / 2 }];
      }
      case 'lens': return [{ ...o, power: Math.max(o.power, Math.min(FULL, o.power + 5)) }];
      case 'cobalt': return [{ ...o, tint: COBALT }];
      case 'rose': return [{ ...o, tint: ROSE }];
    }
    return [o];
  }

  class Game {
    constructor(level, opts = {}) {
      this.level = level; this.events = []; this.pieces = new Map();
      this.glass = level.purse[0]; this.calm = CALM; this.due = 0; this.heads = 1; this.gone = 0; this.wave = 0; this.phase = 'plan';
      this.time = 0; this.orbs = []; this.foes = []; this.queue = []; this.ids = 1; this.leaked = 0;
      this.broken = 0; this.bestLine = 0; this.maxPieces = 0;
      this.paths = level.paths.map(expand); this.jars = []; this.rings = [];
      for (const [a, b] of level.rings || []) { const m = ([x, y]) => ({ x, y, lit: 0 }), p = m(a), q = m(b); p.to = q; q.to = p; this.rings.push(p, q); }
      this.pathCells = new Set(); for (const p of this.paths) for (const [x, y] of p) if (inside(x, y)) this.pathCells.add(key(x, y));
      this.blocks = new Set(level.blocks.map(([x, y]) => key(x, y)));
      this.lamps = level.lamps.map(([x, y, dir], i) => ({ x, y, dir, clock: PERIOD - .48 - i * Math.round(10 / level.lamps.length) * .16 }));
      this.lampCells = new Set(level.lamps.map(([x, y]) => key(x, y)));
      Object.assign(this, opts);
    }
    emit(type, data) { this.events.push({ type, ...data }); }
    count(type) { let n = 0; for (const p of this.pieces.values()) if (p.type === type) n++; return n; }
    cost(type) { return PIECES[type].cost + PIECES[type].step * this.count(type); }
    refund(type) { return PIECES[type].cost + PIECES[type].step * (this.count(type) - 1); }
    free(x, y) { const k = key(x, y); return inside(x, y) && !this.pathCells.has(k) && !this.blocks.has(k) && !this.lampCells.has(k) && !this.pieces.has(k) && !this.ringAt(x, y); }
    ringAt(x, y) { for (const r of this.rings) if (r.x === x && r.y === y) return r; return undefined; }
    place(type, x, y, rot = 0) {
      if (!this.level.pieces.includes(type) || !this.free(x, y) || this.glass < this.cost(type)) return null;
      this.glass -= this.cost(type);
      const p = { type, x, y, rot: slant(type, rot), held: [], id: this.ids++, lit: 0 };
      this.pieces.set(key(x, y), p); this.maxPieces = Math.max(this.maxPieces, this.pieces.size);
      return p;
    }
    at(x, y) { return inside(x, y) ? this.pieces.get(key(x, y)) : undefined; }
    turn(p, by = 1) { const n = PIECES[p.type].turns; if (n > 1) p.rot = (p.rot + by * 2 + n) % n; }
    lift(p) { if (this.phase !== 'plan') return false; this.glass += this.refund(p.type); this.pieces.delete(key(p.x, p.y)); return true; }
    move(p, x, y) {
      if (this.phase !== 'plan' || !this.free(x, y)) return false;
      this.pieces.delete(key(p.x, p.y)); p.x = x; p.y = y; this.pieces.set(key(x, y), p); return true;
    }
    foeHp(wave = this.wave) {
      const a = this.level.hps, n = a.length; return 20 * (wave < n ? a[wave] : a[n - 1] * .8 * Math.pow(1.08, wave - n));
    }
    startWave() {
      if (this.phase !== 'plan') return;
      this.queue = parseWave(waveSpec(this.level, this.wave), this.paths.length);
      const a = this.level.purse; this.due = this.wave + 1 < a.length ? a[this.wave + 1] - a[this.wave] : 30; this.heads = this.queue.length; this.gone = 0; // what the wave pays, shared out among those that came in by the door
      this.waveTime = this.lamps.length ? this.lamps[0].clock - PERIOD : 0; this.phase = 'wave'; this.maxPieces = Math.max(0, this.pieces.size);
      this.emit('wave', { wave: this.wave });
    }
    spawn(type, path, s = 0) {
      const f = FOES[type], base = this.foeHp();
      const e = { id: this.ids++, type, path, s, hp: f.hp * base, max: f.hp * base, r: f.r, slow: 0, flip: 0, hurt: 0, age: 0, seed: Math.random() };
      if (type === 'window') { e.panes = Array.from({ length: 8 }, () => ({ hp: base * 2.2, max: base * 2.2 })); e.spin = 0; }
      if (type === 'moon') { e.layer = 0; e.layers = [base * 12, base * 12, base * 12]; e.hp = e.max = e.layers[0]; }
      this.locate(e); if (type === 'wary') e.guard = DIRS.findIndex(d => d[0] === -e.hx && d[1] === -e.hy); // its shield starts in front
      this.foes.push(e); return e;
    }
    locate(e) {
      const p = this.paths[e.path], i = Math.max(0, Math.min(p.length - 2, Math.floor(e.s))), f = e.s - i;
      e.x = p[i][0] + (p[i + 1][0] - p[i][0]) * f; e.y = p[i][1] + (p[i + 1][1] - p[i][1]) * f;
      e.hx = p[i + 1][0] - p[i][0]; e.hy = p[i + 1][1] - p[i][1];
    }
    step(dt) {
      this.time += dt;
      for (const [i, l] of this.lamps.entries()) {
        l.clock += dt;
        if (l.clock >= PERIOD) {
          l.clock -= PERIOD;
          this.addOrb({ cx: l.x, cy: l.y, dir: l.dir, t: 0, power: POWER, tint: 0, left: REACH, kills: 0 });
          this.emit('lamp', { x: l.x, y: l.y, dir: l.dir, i });
        }
      }
      if (this.phase === 'wave') {
        this.waveTime += dt;
        while (this.queue.length && this.queue[0].t <= this.waveTime) { const q = this.queue.shift(), foe = this.spawn(q.type, q.path); foe.head = true; if (FOES[q.type].boss) this.emit('enter', { foe, x: foe.x, y: foe.y }); }
      }
      for (const e of this.foes) {
        e.age += dt; if (e.slow > 0) e.slow -= dt; if (e.hurt > 0) e.hurt -= dt * 4;
        const v = FOES[e.type].speed * (e.slow > 0 ? .5 : 1);
        e.s += v * dt; if (e.spin !== undefined) e.spin += dt * .35;
        this.locate(e);
        if (e.s >= this.paths[e.path].length - 1) {
          e.dead = true; const n = FOES[e.type].boss ? 10 : 1;
          this.calm = Math.max(0, this.calm - n); this.leaked += n; this.emit('leak', { x: e.x, y: e.y, foe: e, n });
        }
      }
      this.jars = this.foes.filter(e => e.type === 'jar' && !e.dead);
      for (const o of this.orbs) if (!o.dead) this.moveOrb(o, SPEED * dt);
      this.orbs = this.orbs.filter(o => !o.dead);
      this.foes = this.foes.filter(e => !e.dead);
      if (this.phase === 'wave') {
        if (this.calm <= 0) { this.phase = 'lost'; this.emit('lost', {}); }
        else if (!this.queue.length && !this.foes.length) this.endWave();
      }
    }
    endWave() {
      const bonus = this.due; this.glass += bonus; this.due = 0; this.wave++; // leaks cost calm, never glass
      this.phase = 'plan'; this.emit('clear', { wave: this.wave, bonus });
      if (this.wave === this.level.waves.length) this.emit('won', {});
    }
    addOrb(o) {
      if (this.orbs.length >= MOST) { // a split always happens; when the board is full the faintest orb gives way
        let f = null, n = 0; for (const q of this.orbs) if (!q.dead) { n++; if (!f || q.power * q.left < f.power * f.left) f = q; } if (n >= MOST && f) f.dead = true;
      }
      const n = { cx: o.cx, cy: o.cy, dir: o.dir, t: o.t, power: o.power, tint: o.tint, left: o.left, kills: o.kills || 0, id: this.ids++, near: new Set(o.near || []), dead: false };
      n.x = n.cx + DIRS[n.dir][0] * n.t; n.y = n.cy + DIRS[n.dir][1] * n.t;
      this.orbs.push(n); return n;
    }
    end(o, how) { o.dead = true; this.emit('fade', { x: o.x, y: o.y, how, tint: o.tint, power: o.power }); }
    moveOrb(o, d) {
      o.t += d;
      while (o.t >= 1 && !o.dead) {
        o.t -= 1; o.cx += DIRS[o.dir][0]; o.cy += DIRS[o.dir][1]; o.left--;
        o.x = o.cx; o.y = o.cy;
        if (!inside(o.cx, o.cy)) return this.end(o, 'edge');
        const k = key(o.cx, o.cy);
        if (this.blocks.has(k) || this.lampCells.has(k)) return this.end(o, 'stone');
        const p = this.pieces.get(k);
        if (p) this.touch(o, p);
        const r = this.rings.length && this.ringAt(o.cx, o.cy); if (r) { r.lit = r.to.lit = 1; o.cx = o.x = r.to.x; o.cy = o.y = r.to.y; this.emit('warp', { from: r, to: r.to, tint: o.tint }); } // in at one portal, out of the other, same heading
        if (!o.dead && o.left <= 0) return this.end(o, 'old');
      }
      if (o.dead) return;
      o.x = o.cx + DIRS[o.dir][0] * o.t; o.y = o.cy + DIRS[o.dir][1] * o.t;
      for (const e of this.foes) {
        if (e.dead) continue;
        const dx = e.x - o.x, dy = e.y - o.y, r = e.r + .16, close = dx * dx + dy * dy < r * r;
        if (!close) { if (o.near.size) o.near.delete(e.id); continue; }
        if (o.near.has(e.id)) continue;
        o.near.add(e.id); this.hit(o, e);
        if (o.dead) return;
      }
    }
    touch(o, p) {
      p.lit = 1; this.emit('touch', { x: p.x, y: p.y, piece: p, tint: o.tint, power: o.power });
      if (p.type === 'well') {
        p.held.push({ power: o.power, tint: o.tint, left: o.left }); o.dead = true;
        if (p.held.length >= 3) {
          const h = p.held; p.held = [];
          this.addOrb({ cx: o.cx, cy: o.cy, dir: o.dir, t: o.t, power: h.reduce((s, a) => s + a.power, 0), tint: h.reduce((s, a) => s | a.tint, 0), left: Math.max(...h.map(a => a.left)) });
          this.emit('pour', { x: p.x, y: p.y });
        }
        return;
      }
      const out = pass(p, o);
      o.dir = out[0].dir; o.power = out[0].power; o.tint = out[0].tint; o.left = out[0].left;
      if (out[1]) this.addOrb({ cx: o.cx, cy: o.cy, dir: out[1].dir, t: o.t, power: out[1].power, tint: o.tint, left: out[1].left, kills: o.kills, near: o.near });
    }
    snap(o, dir) { // turn an orb in the middle of a lane, keeping it on the grid
      const cx = Math.round(o.x), cy = Math.round(o.y);
      o.jx = o.x - cx; o.jy = o.y - cy; o.cx = cx; o.cy = cy; o.t = 0; o.dir = dir; o.x = cx; o.y = cy;
    }
    hit(o, e) {
      if (e.type === 'clear' && o.tint || FOES[e.type].need && !(o.tint & FOES[e.type].need)) { this.emit('through', { x: e.x, y: e.y, foe: e }); return; }
      const was = o.dir, shut = FOES[e.type].shut;
      if (shut ? shut.includes(DIRS[was][0] * e.hx + DIRS[was][1] * e.hy) : e.type === 'wary' && e.guard === was) { o.dead = true; e.hurt = .4; this.emit('blocked', { x: o.x, y: o.y, foe: e, dir: was, tint: o.tint }); return; } // -1 is head on, 1 from behind, 0 from the side
      if (e.type === 'window') {
        const [dx, dy] = DIRS[o.dir], a = Math.atan2(-dy, -dx) - e.spin, n = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, pane = e.panes[n];
        if (pane.hp > 0) {
          pane.hp -= o.power; e.hurt = 1; this.effects(o, e); this.emit('hit', { x: o.x, y: o.y, foe: e, dir: was, power: o.power, boss: true });
          if (pane.hp <= 0) { this.emit('pane', { x: e.x, y: e.y, foe: e, n, dir: was }); for (let i = 0; i < 2; i++) this.spawn('sliver', e.path, e.s + .5 + i * .4); }
          o.left -= 1; o.power *= WEAR; this.snap(o, (o.dir + 2) % 4); return;
        }
      }
      this.damage(e, o.power, o, was); this.effects(o, e); if (e.type === 'wary') e.guard = was; o.power *= WEAR;
      if (e.type === 'turner' || (e.type === 'moon' && e.layer === 1)) {
        e.flip ^= 1; const d = reflect(o.dir, e.flip ? 1 : 3); this.snap(o, d); this.emit('turned', { x: e.x, y: e.y, foe: e, dir: d });
      } else if (e.type === 'onyx' || (e.type === 'moon' && e.layer === 2)) {
        o.dead = true; this.emit('drink', { x: e.x, y: e.y, foe: e, dir: was });
      } else if (e.type === 'prism') {
        o.power /= 2; const near = o.near, a = (was + 1) % 4, b = (was + 3) % 4; this.snap(o, a);
        this.addOrb({ cx: o.cx, cy: o.cy, dir: b, t: 0, power: o.power, tint: o.tint, left: o.left, kills: o.kills, near });
        this.emit('turned', { x: e.x, y: e.y, foe: e, dir: a });
      }
    }
    effects(o, e) {
      if (o.tint & COBALT) for (const f of [e]) f.slow = FOES[f.type].boss ? .8 : 2.2;
      if (o.tint & ROSE) {
        this.emit('spread', { x: e.x, y: e.y });
        for (const f of this.foes) if (f !== e && !f.dead && Math.hypot(f.x - e.x, f.y - e.y) < 1.35) {
          if (f.type === 'window' && f.panes.some(p => p.hp > 0) || f.type === 'clear' || FOES[f.type].need && !(o.tint & FOES[f.type].need)) continue;
          this.damage(f, o.power / 2, o, o.dir);
          if (o.tint & COBALT) f.slow = FOES[f.type].boss ? .8 : 2.2;
        }
      }
    }
    damage(e, amount, o, dir) {
      if (e.dead) return;
      if (e.type !== 'jar' && !FOES[e.type].boss) for (const j of this.jars) if (!j.dead && Math.hypot(j.x - e.x, j.y - e.y) < 1.3) { this.emit('guarded', { x: e.x, y: e.y, jar: j }); return; }
      const a = e.type === 'moon' && e.layer === 0 ? 4 : FOES[e.type].armour, dmg = Math.max(0, amount - a);
      if (!dmg) { this.emit('dull', { x: e.x, y: e.y, foe: e }); return; }
      e.hp -= dmg; e.hurt = 1;
      if (e.hp > 0) { this.emit('hit', { x: e.x, y: e.y, foe: e, dir, power: dmg }); return; }
      if (e.type === 'moon' && e.layer < 2) {
        e.layer++; e.hp = e.max = e.layers[e.layer]; this.emit('shell', { x: e.x, y: e.y, foe: e, dir, layer: e.layer });
        for (let i = 0; i < 5; i++) this.spawn(e.layer === 1 ? 'bead' : 'sliver', e.path, Math.max(0, e.s - .8 + i * .45));
        return;
      }
      e.dead = true; this.broken++; o.kills++; this.bestLine = Math.max(this.bestLine, o.kills);
      let worth = 0; if (e.head) { worth = Math.floor(this.due / Math.max(1, this.heads - this.gone++)); this.due -= worth; this.glass += worth; }
      this.emit('shatter', { x: e.x, y: e.y, foe: e, dir, line: o.kills, worth, tint: o.tint });
      if (e.type === 'urn') for (const ds of [-.4, 0, .4]) { const b = this.spawn('bead', e.path, Math.max(0, e.s + ds)); b.hp = b.max = b.max * .6; o.near.add(b.id); }
    }

    // Where the light goes: every step of every orb the lamps would send out now. `ghost` tries out one more piece.
    trace(ghost, cap = 2600) {
      let r = null; const mix = new Map(); for (let i = 0; i < 3; i++) { const n = [...mix.values()].join(); r = this.follow(ghost, cap, mix); if ([...mix.values()].join() === n) break; }
      return r;
    }
    follow(ghost, cap, mix) {
      const steps = [], onPath = new Set(); let score = 0;
      const todo = this.lamps.map(l => ({ cx: l.x, cy: l.y, dir: l.dir, power: POWER, tint: 0, left: REACH, rate: 1 }));
      const gk = ghost ? key(ghost.x, ghost.y) : -1, ok = ghost && ghost.lift ? key(ghost.lift.x, ghost.lift.y) : -1;
      while (todo.length && steps.length < cap) {
        let o = todo.shift();
        while (o && steps.length < cap) {
          const x0 = o.cx, y0 = o.cy, x = x0 + DIRS[o.dir][0], y = y0 + DIRS[o.dir][1];
          if (o.left <= 0) break;
          const s = { x0, y0, x, y, dir: o.dir, power: o.power, tint: o.tint, left: o.left, rate: o.rate }; steps.push(s);
          if (!inside(x, y)) break;
          const k = key(x, y);
          if (this.blocks.has(k) || this.lampCells.has(k)) { s.stop = true; break; }
          if (this.pathCells.has(k)) { onPath.add(k); score += o.power * o.rate; s.path = true; }
          const r = this.rings.length && this.ringAt(x, y); o = { ...o, cx: r ? r.to.x : x, cy: r ? r.to.y : y, left: o.left - 1 };
          if (o.left <= 0) break; if (r) continue;
          const p = k === gk ? ghost : k === ok ? null : this.pieces.get(k);
          if (p) {
            if (p.type === 'well') { mix.set(k, (mix.get(k) || 0) | o.tint); o.power *= 3; o.rate /= 3; o.tint = mix.get(k); continue; }
            const out = pass(p, o); o = out[0]; if (out[1]) todo.push(out[1]);
          }
        }
      }
      return { steps, tiles: onPath.size, onPath, score };
    }
    save() { return { wave: this.wave, glass: this.glass, calm: this.calm, leaked: this.leaked, broken: this.broken, bestLine: this.bestLine, maxPieces: this.maxPieces, pieces: [...this.pieces.values()].map(p => [p.type, p.x, p.y, p.rot]) }; }
    load(s) {
      this.pieces.clear();
      for (const [type, x, y, rot] of s.pieces) if (PIECES[type] && this.free(x, y)) this.pieces.set(key(x, y), { type, x, y, rot: slant(type, rot), held: [], id: this.ids++, lit: 0 });
      for (const k of ['wave', 'glass', 'leaked', 'broken', 'bestLine', 'maxPieces']) if (typeof s[k] === 'number') this[k] = s[k];
    }
  }
  // Plays the coming wave ahead of time on a copy of the board, a little at a time, to see who would reach the water.
  class Scout extends Game {
    constructor(g, ghost) {
      super(g.level); this.wave = g.wave; this.calm = 1e9; this.ids = g.ids; this.done = false; this.leaks = 0; this.far = this.paths.map(() => ({})); this.from = null;
      for (const [i, l] of g.lamps.entries()) this.lamps[i].clock = l.clock;
      for (const p of g.pieces.values()) if (!(ghost && ghost.lift === p)) this.pieces.set(key(p.x, p.y), { ...p, held: p.held.map(q => ({ ...q })) });
      if (ghost) this.pieces.set(key(ghost.x, ghost.y), { type: ghost.type, x: ghost.x, y: ghost.y, rot: slant(ghost.type, ghost.rot), held: [], id: 0, lit: 0 });
      this.orbs = g.orbs.filter(o => !o.dead).map(o => ({ cx: o.cx, cy: o.cy, x: o.x, y: o.y, dir: o.dir, t: o.t, power: o.power, tint: o.tint, left: o.left, kills: 0, id: o.id, near: new Set(), dead: false }));
      this.startWave();
    }
    emit(type, d) { if (type === 'leak') { this.leaks += d.n; this.far[d.foe.path][d.foe.kin] = 2; } }
    spawn(type, path, s) { const e = super.spawn(type, path, s); e.kin = this.from ? this.from.kin : type; return e; } // what falls out of an urn counts as the urn
    hit(o, e) { const was = this.from; this.from = e; super.hit(o, e); this.from = was; }
    damage(e, a, o, d) { const was = this.from; this.from = e; super.damage(e, a, o, d); this.from = was; }
    endWave() { this.done = true; this.phase = 'over'; }
    run(ms) { // true once the whole wave has been played
      const until = performance.now() + ms;
      while (!this.done) {
        for (let i = 0; i < 12 && !this.done; i++) { this.step(1 / 60); for (const e of this.foes) { const f = this.far[e.path], v = e.s / (this.paths[e.path].length - 1); if (!(f[e.kin] >= v)) f[e.kin] = v; } }
        if (performance.now() > until) break;
      }
      return this.done;
    }
  }
  return { Scout, CALM, W, H, DIRS, N8, POWER, REACH, SPEED, PERIOD, COBALT, ROSE, PIECES, FOES, LEVELS, CODE, Game, parseWave, waveSpec, reflect, pass, expand, key, inside };
})();
if (typeof module !== 'undefined') module.exports = Sim;
