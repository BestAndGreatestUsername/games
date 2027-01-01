// Slow light, the deep halls: rules for battles with layers, moving ground and cannons. No drawing, no sound; runs in node too.
// A cell has a floor level (0, 1, ...) or is void. An orb keeps its level when the ground drops away, so it can cross a gap.
const Deep = (() => {
  const EDGE = 6.4, LEAD = 4.4; // how long a stone's mark is on the ground before it lands
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], N8 = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const STRONG = 25, SEAL = typeof process !== 'undefined' && process.env && +process.env.SEAL || 100, SPEED = 6.25, REACH = 220, TURN = 4, FULL = 30, WEAR = .85, RATE = typeof process !== 'undefined' && process.env && +process.env.RATE || 2, MOST = 64 * RATE, WAKE = typeof process !== 'undefined' && process.env && process.env.WAKE || 'even', BLUE = 1, ROSE = 2, AMBER = 4, ALL = 7;
  const PIECES = {
    mirror:   { name: 'Mirror', cost: 20, step: 2, turns: 4, text: 'Bounces light.' },
    splitter: { name: 'Half mirror', cost: 40, step: 8, turns: 4, text: 'Splits light into two strong beams.' },
    oneway:   { name: 'One-way mirror', cost: 50, step: 15, turns: 8, text: 'Light goes through with the arrows. From the other side it bounces.' },
    cannon:   { name: 'Cannon', cost: 300, step: 150, turns: 8, text: 'Fires light. Put it where you like.' },
    lens:     { name: 'Lens', cost: 60, step: 25, turns: 1, text: 'Makes light stronger, up to 30.' },
    cobalt:   { name: 'Blue crystal', cost: 45, step: 15, turns: 1, text: 'Blue light slows.' },
    rose:     { name: 'Rose crystal', cost: 55, step: 20, turns: 1, text: 'Rose light splashes.' },
    amber:    { name: 'Amber crystal', cost: 55, step: 20, turns: 1, text: 'Amber light burns.' },
    well:     { name: 'Well', cost: 70, step: 25, turns: 1, text: 'Three orbs in, one big one out. Colours mix.' },
    sorter:   { name: 'Sorter', cost: 50, step: 15, turns: 4, text: 'Strong light goes through. Weak light bounces off.' },
    portal:   { name: 'Portal', cost: 40, step: 15, turns: 1, text: 'Place two. What goes into one comes out of the other, on any height.' },
  };
  const FOES = {
    bead:   { name: 'Marble', hp: 1, speed: .85, r: .27, pay: 4, brief: 'Nothing special.' },
    small:  { name: 'Small marble', hp: .38, speed: .95, r: .15, pay: 1, brief: 'Comes in crowds.' },
    sliver: { name: 'Sliver', hp: .6, speed: 1.7, r: .22, pay: 4, brief: 'Fast.' },
    shield: { name: 'Shield bearer', hp: 1.3, speed: .75, r: .27, pay: 6, shut: [-1], brief: 'Hit it from behind or the side.' },
    ember:  { name: 'Ember', hp: 1.1, speed: .8, r: .28, pay: 5, brief: 'Blows up. Takes its neighbours with it.' },
    heavy:  { name: 'Heavy marble', hp: 7, speed: .55, r: .42, pay: 16, brief: 'Takes a beating.' },
    clear:  { name: 'Clear marble', hp: 1.3, speed: .85, r: .27, pay: 6, brief: 'Colours go right through it.' },
    banner: { name: 'Drummer', hp: 2.6, speed: .8, r: .3, pay: 9, brief: 'Everyone near it hurries.' },
    turner: { name: 'Mirror bearer', hp: 1.1, speed: .75, r: .28, pay: 6, brief: 'Its mirror bounces your light, and flips each time.' },
    prism:  { name: 'Prism', hp: 1.2, speed: .8, r: .28, pay: 6, brief: 'Throws your light out both sides.' },
    eagle:  { name: 'Eagle', hp: 9, speed: .62, r: .44, pay: 20, brief: 'Flies, and takes a beating.' },
    wing:   { name: 'Winged marble', hp: 1, speed: 1.1, r: .3, pay: 5, brief: 'Flies straight over.' },
    urn:    { name: 'Urn', hp: 2.8, speed: .6, r: .32, pay: 10, armour: 4, brief: 'Weak hits bounce off. Three marbles inside.' },
    onyx:   { name: 'Onyx', hp: 1.15, speed: .7, r: .29, pay: 7, brief: 'Swallows any light that hits it.' },
    jar:    { name: 'Bell jar', hp: 8, speed: .6, r: .33, pay: 16, heal: .045, brief: 'Heals all the time. Hit it hard and fast.' },
    twin:   { name: 'Double shield', hp: .8, speed: .65, r: .27, pay: 7, shut: [-1, 1], brief: 'Only its sides are open.' },
    sleeve: { name: 'Side shields', hp: 1.1, speed: .7, r: .27, pay: 7, shut: [0], brief: 'Only its front and back are open.' },
    wary:   { name: 'Wary marble', hp: .95, speed: .65, r: .27, pay: 7, brief: 'Turns its shield to wherever you last hit it. Takes at least three hits.' },
    azure:  { name: 'Blue marble', hp: 1, speed: .78, r: .27, pay: 6, need: BLUE, brief: 'Only blue light hurts it.' },
    ruby:   { name: 'Rose marble', hp: 1, speed: .78, r: .27, pay: 6, need: ROSE, brief: 'Only rose light hurts it.' },
    topaz:  { name: 'Amber marble', hp: 1, speed: .74, r: .28, pay: 6, need: AMBER, brief: 'Only amber light hurts it.' },
    iris:   { name: 'Rainbow marble', hp: 1.5, speed: .62, r: .31, pay: 12, need: ALL, brief: 'Only rainbow light hurts it.' },
    opal:   { name: 'Opal', hp: 1.4, speed: .7, r: .29, pay: 9, need: BLUE | ROSE, brief: 'Only blue and rose light mixed together hurts it.' },
    window: { name: 'The Rose Window', hp: 16, speed: .32, r: .64, pay: 70, lives: 8, boss: true, brief: 'Eight panes, and each one throws light back. Break one and shine in.' },
    moon:   { name: 'The Moon', hp: 13, speed: .31, r: .62, pay: 80, lives: 8, boss: true, brief: 'Marble, then mirror, then something dark.' },
    colossus: { name: 'The Eye', hp: 46, speed: .34, r: .62, pay: 70, lives: 8, boss: true, brief: 'Big, old and angry.' },
    lion: { name: 'The Lion', hp: 19, speed: 0.42, r: 0.56, pay: 70, lives: 8, boss: true, shut: [-1], brief: 'Its face stops any light from the front.' },
    spool: { name: 'The Spool', hp: 19, speed: 0.36, r: 0.56, pay: 70, lives: 8, boss: true, brief: 'A lot of thread to get through.' },
    bell: { name: 'The Great Bell', hp: 15, speed: 0.38, r: 0.58, pay: 70, lives: 8, boss: true, armour: 5, brief: 'Weak hits only make it ring.' },
    dreamer: { name: 'The Dreamer', hp: 19, speed: 0.4, r: 0.56, pay: 70, lives: 8, boss: true, heal: .022, brief: 'Sleeps, and heals the whole way.' },
    crucible: { name: 'The Crucible', hp: 19, speed: 0.38, r: 0.58, pay: 70, lives: 8, boss: true, thirds: ['ember', 2], brief: 'Spills embers when it cracks.' },
    saturn: { name: 'The Ringed One', hp: 17, speed: 0.4, r: 0.54, pay: 70, lives: 8, boss: true, shut: [0], brief: 'Its rings cover both sides. Hit it from the front or behind.' },
    whirl: { name: 'The Pinwheel', hp: 15, speed: 0.4, r: 0.56, pay: 70, lives: 8, boss: true, turns: 1, brief: 'Closed in front and on one side.' },
    glasser: { name: 'The Hourglass', hp: 17, speed: 0.4, r: 0.56, pay: 70, lives: 8, boss: true, thirds: ['small', 4], brief: 'Little ones pour out when it cracks.' },
    janus: { name: 'Two-Face', hp: 17, speed: 0.4, r: 0.56, pay: 70, lives: 8, boss: true, shut: [-1, 1], brief: 'A face in front and one behind. Only its sides are open.' },
    phoenix: { name: 'The Phoenix', hp: 14, speed: 0.5, r: 0.48, pay: 70, lives: 8, boss: true, reborn: 1, brief: 'Burns up, then gets back up once.' },
    snuffer: { name: 'The Snuffer', hp: 17, speed: 0.38, r: 0.56, pay: 70, lives: 8, boss: true, swallow: 1, brief: 'Swallows every light that hits it.' },
    leviathan: { name: 'The Leviathan', hp: 17, speed: 0.4, r: 0.58, pay: 70, lives: 8, boss: true, thirds: ['sliver', 3], brief: 'Small ones swim out when its shell cracks.' },
    elephant: { name: 'The Elephant', hp: 20, speed: 0.36, r: 0.6, pay: 70, lives: 8, boss: true, thirds: ['bead', 2], brief: 'Riders jump off as it gets hurt.' },
    weight: { name: 'The Weight', hp: 29, speed: 0.32, r: 0.62, pay: 70, lives: 8, boss: true, brief: 'The heaviest thing there is.' },
    siege: { name: 'The Siege Tower', hp: 20, speed: 0.34, r: 0.58, pay: 70, lives: 8, boss: true, thirds: ['shield', 1], brief: 'Lets someone out when it cracks.' },
    galley: { name: 'The Galley', hp: 20, speed: 0.4, r: 0.58, pay: 70, lives: 8, boss: true, armour: 3, brief: 'A thick hull. Weak hits barely scratch it.' },
    ram: { name: 'The Ram', hp: 20, speed: 0.42, r: 0.58, pay: 70, lives: 8, boss: true, hasten: .7, brief: 'Gets faster as it gets hurt.' },
    queen: { name: 'The Queen of Mirrors', hp: 15, speed: 0.38, r: 0.56, pay: 70, lives: 8, boss: true, mirror: 1, brief: 'Bounces your light, and flips each time.' },
    shade: { name: 'The Shade', hp: 17, speed: 0.4, r: 0.56, pay: 70, lives: 8, boss: true, heal: .022, brief: 'Heals in the dark between your hits.' },
    daynight: { name: 'Day and Night', hp: 17, speed: 0.38, r: 0.58, pay: 70, lives: 8, boss: true, shut: [1], brief: 'Its night half is closed. Light from behind does nothing.' },
    titan: { name: 'The Bronze Head', hp: 24, speed: 0.34, r: 0.62, pay: 70, lives: 8, boss: true, armour: 3, brief: 'Solid bronze. Weak hits barely scratch it.' },
    abyss: { name: 'The Black Marble', hp: 170, speed: 0.2, r: 1.2, pay: 200, lives: 30, boss: true, final: true, thirds: [['lion', 1], ['siege', 1], ['elephant', 1], ['titan', 1]], brief: 'Every time it cracks, its shell seals for a few seconds and something you beat climbs back out. It rolls flat whatever is in its way.' },
    griffin: { name: 'The Griffin', hp: 19, speed: 0.5, r: 0.52, pay: 70, lives: 8, boss: true, brief: 'Flies, and takes a beating.' },
    seal:   { name: 'Seal', hp: 34, speed: 0, r: .55, pay: 40, boss: true, still: true, shut: [-1, 0], brief: 'Break all three.' },
    heart:  { name: 'The Heart', hp: 72, speed: 0, r: .8, pay: 0, boss: true, still: true, shut: [-1, 0], brief: 'Break it and this is over.' },
  };
  const reflect = (dir, rot) => { const [dx, dy] = DIRS[dir], [nx, ny] = N8[rot & 7], dot = dx * nx + dy * ny; if (!dot) return dir; const k = nx && ny ? 1 : 2, x = dx - k * dot * nx, y = dy - k * dot * ny; return DIRS.findIndex(d => d[0] === x && d[1] === y); };
  const turned = (o, dir) => dir === o.dir ? o : { ...o, dir, left: o.left - TURN };
  const strong = o => o.power * RATE > STRONG - .01;
  function pass(p, o) {
    switch (p.type) {
      case 'mirror': return [turned(o, reflect(o.dir, p.rot))];
      case 'sorter': return [strong(o) ? o : turned(o, reflect(o.dir, p.rot))];
      case 'oneway': { const [dx, dy] = DIRS[o.dir], [nx, ny] = N8[p.rot]; return [dx * nx + dy * ny < 0 ? turned(o, reflect(o.dir, p.rot)) : o]; }
      case 'splitter': { const d = reflect(o.dir, p.rot); return d === o.dir ? [o] : [{ ...o, power: o.power * .7 }, { ...turned(o, d), power: o.power * .7 }]; }
      case 'lens': return [{ ...o, power: Math.max(o.power, Math.min(FULL / RATE, o.power + 5 / RATE)) }];
      case 'cobalt': return [{ ...o, tint: o.tint === ALL ? ALL : BLUE }];
      case 'rose': return [{ ...o, tint: o.tint === ALL ? ALL : ROSE }];
      case 'amber': return [{ ...o, tint: o.tint === ALL ? ALL : AMBER }];
    }
    return [o];
  }
  const wideR = (row, e) => { row.R = Math.max(row.R, e.r); };
  const slant = (type, rot) => PIECES[type].turns > 1 ? (rot % PIECES[type].turns + PIECES[type].turns) % PIECES[type].turns | 1 : 0;
  function expand(way) { const out = [way[0].slice()]; for (let i = 1; i < way.length; i++) { let [x, y] = way[i - 1]; const [bx, by] = way[i]; while (x !== bx || y !== by) { x += Math.sign(bx - x); y += Math.sign(by - y); out.push([x, y]); } } return out; }

  class Battle {
    constructor(map) {
      if (map.frame) this.frame = map.frame;
      this.map = map; this.glow = []; const [W, H] = [this.W, this.H] = map.size, n = W * H; this.time = 0; this.events = []; this.ids = 1; this.nth = 0;
      this.lev = new Int8Array(n).fill(-1); this.ramp = new Int8Array(n).fill(-1); this.kind = new Array(n).fill(''); this.rot = new Float32Array(n); this.block = new Uint8Array(n); // rot is how far the corruption has got
      for (const [x0, y0, x1, y1, lev, kind] of map.ground) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = this.key(x, y); this.lev[k] = lev; this.kind[k] = kind; }
      for (const [x, y, up] of map.ramps || []) this.ramp[this.key(x, y)] = up;
      for (const [x, y] of map.blocks || []) this.block[this.key(x, y)] = 1;
      this.wards = (map.wards || []).map(([x, y], i) => ({ x, y, lev: this.lev[this.key(x, y)], id: i, lit: 0 })); this.woken = 0; this.rings = []; for (const [a, b] of map.rings || []) this.addRing(a, b); this.panes = []; for (const q of map.panes || []) this.addPane(q); this.sealed = Array.from(this.lev, l => map.sealed === true && l < 0 ? 99 : 0); for (const [x, y, l] of Array.isArray(map.sealed) ? map.sealed : []) this.sealed[this.key(x, y)] = l; for (const a of map.script) if (a[0] === 'rise' && a[3] === 'draw') this.sealed[this.key(...a[1][0])] = 99; // [x, y, n]: solid below level n
      this.seals = new Map(); for (const q of map.seals || []) this.addSeal(q);
      this.mounts = map.mounts ? new Set(map.mounts.map(([x, y]) => this.key(x, y))) : null; /* the only places a cannon can stand */ this.fold = !!map.fold; /* whatever goes down on one half goes down on the other too, the other way round */ this.lanterns = (map.lanterns || []).map((l, i) => this.lantern_(l, i));
      this.spans = []; for (const q of map.spans || []) this.addSpan(q);
      this.pieces = new Map(); this.lamps = []; this.orbs = []; this.foes = []; this.paths = {}; this.queue = []; this.jobs = []; this.pits = new Set();
      this.lives = this.full = map.lives; this.glass = map.glass; this.stock = map.stock ? { ...map.stock } : null; this.allowed = (map.pieces || Object.keys(map.stock)).slice(); this.strength = map.strength || 1; this.act = 0; this.step_ = 0; this.hold = 0; this.phase = 'play'; this.test = map.mode === 'test'; this.wave = 0; this.waves = map.script.filter(a => a[0] === 'plan').length; this.broken = 0; this.best = 0; this.lost = 0; this.shown = map.start.slice();
      for (const id in map.paths) if (map.start.includes(id)) this.openPath(id);
      for (const l of map.lamps) this.addLamp(l, true);
    }
    addSeal([x, y, rot, set]) { const k = this.key(x, y), s = { x, y, rot, lev: this.lev[k], id: 's' + this.ids++, set: !!set }; this.seals.set(k, s); this.block[k] = 0; return s; } // rot 1 or 3: slanted; 0: across a row; 2: across a column
    key(x, y) { return y * this.W + x; }
    // a drawbridge: { sun: [x, y, 1 if only strong light will do], cells, wall: [the cell it is hinged in, the cell behind it], turn: { road over it: road round it } }
    addSpan(q) { const s = { cells: q.cells, wall: q.wall, turn: q.turn, x: q.sun[0], y: q.sun[1], big: !!q.sun[2], lev: this.lev[this.key(q.sun[0], q.sun[1])], up: false, till: -1, id: 'p' + this.spans.length, at: {}, end: {} }; for (const id in q.turn) { const a = expand(this.map.paths[id]), b = expand(this.map.paths[q.turn[id]]); let i = 0; while (a[i + 1][0] === b[i + 1][0] && a[i + 1][1] === b[i + 1][1]) i++; s.at[id] = i; s.end[id] = i + q.cells.length + .6; } this.spans.push(s); return s; }
    sunAt(x, y) { return this.spans.find(s => s.x === x && s.y === y); }
    lift(s, up) { const was = s.up; s.up = up; for (const [x, y] of s.cells) this.lev[this.key(x, y)] = up ? -1 : s.lev; if (was !== up) this.emit('span', { span: s, up }); }
    bridges() { // up as soon as there is light and nobody on it; down again when the light goes
      for (const s of this.spans) { const lit = s.till > this.time; if (lit === s.up) continue; if (lit && this.foes.some(e => !e.dead && !e.fly && s.turn[e.path] && e.s > s.at[e.path] && e.s < s.end[e.path])) continue; this.lift(s, lit); }
    }
    rouse() { // when a wave begins the bridges already stand the way your light will have them
      if (!this.spans.length) return; const old = this.spans.map(s => s.up); for (const s of this.spans) s.up = false; for (let n = 0; n < 2; n++) { const hit = new Set(); for (const t of this.trace(null, 500)) if (!t.climb) for (const s of this.spans) if (t.x === s.x && t.y === s.y && t.z1 === s.lev && (!s.big || strong(t))) hit.add(s); for (const s of this.spans) s.up = hit.has(s); } this.spans.forEach((s, i) => { const up = s.up; s.up = old[i]; s.till = up ? this.time + 6 : -1; this.lift(s, up); });
    }
    // a street lamp: [x, y, how far it shines, 1 if only strong light gets it going]. Light passing through keeps it lit for a while, and nobody can be hit out in the dark
    lantern_([x, y, r, big], i) { return { x, y, r, big: !!big, lev: this.lev[this.key(x, y)], till: -1, id: 'l' + x + ',' + y }; }
    lanternAt(x, y) { return this.lanterns.find(l => l.x === x && l.y === y); }
    lit(l) { return l.till > this.time; }
    seen(x, y) { if (!this.map.lanterns) return true; for (const l of this.lanterns) if (l.till > this.time && (x - l.x) * (x - l.x) + (y - l.y) * (y - l.y) < l.r * l.r) return true; return false; }
    flip(type, rot) { const n = PIECES[type].turns; return n > 1 ? (n * 2 + 4 - rot) % n : rot; }
    mate(p) { const q = this.fold && this.at(this.W - 1 - p.x, p.y); return q && q !== p && q.type === p.type ? q : null; }
    face(p, rot) { const q = this.mate(p); p.rot = rot; if (q) q.rot = this.flip(p.type, rot); }
    shift(p, x, y) { const q = this.mate(p); this.pieces.delete(this.key(p.x, p.y)); if (q) { this.pieces.delete(this.key(q.x, q.y)); q.x = this.W - 1 - x; q.y = y; this.pieces.set(this.key(q.x, y), q); if ((p.x * 2 < this.W) !== (x * 2 < this.W)) { p.rot = this.flip(p.type, p.rot); q.rot = this.flip(p.type, p.rot); } } p.x = x; p.y = y; this.pieces.set(this.key(x, y), p); }
    inside(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
    emit(type, d) { if (!this.scouting) this.events.push({ type, ...d }); }
    openPath(id, keepFoes) { const p = this.paths[id] = { id, cells: expand(this.map.paths[id]) }; if (this.map.air && id in this.map.air) p.air = this.map.air[id]; } // an air route is flown at that level: it needs no floor and takes up no ground
    onPath(x, y) { for (const id in this.paths) if (this.paths[id].air === undefined) for (const c of this.paths[id].cells) if (c[0] === x && c[1] === y) return true; return false; }
    addLamp(l, quiet) { const lamp = { x: l[0], y: l[1], dir: l[2], type: l[3] || 'cannon', clock: 0, kick: 0, id: this.ids++ }; lamp.period = lamp.type === 'rapid' ? .4 : 1.6 / RATE; lamp.power = lamp.type === 'rapid' ? 2.5 : 10 / RATE; if (lamp.type === 'beacon') lamp.base = lamp.dir; lamp.clock = this.lamps.length ? this.lamps[0].clock % lamp.period : lamp.period * .5; /* always in step with the first */ this.lamps.push(lamp); const p = this.at(l[0], l[1]); if (p) this.sell(p, 1); if (!quiet) this.emit('lamp+', { lamp }); return lamp; }
    // cannons you place yourself: every one on the board is a lamp like any other
    mount() {
      if (!this.allowed.includes('cannon')) return; const own = new Map(); for (const p of this.pieces.values()) if (p.type === 'cannon') own.set(p.id, p); if (this.lamps.some(l => l.pid !== undefined && !own.has(l.pid))) this.lamps = this.lamps.filter(l => l.pid === undefined || own.has(l.pid));
      for (const p of own.values()) { let l = this.lamps.find(q => q.pid === p.id); if (!l) { l = { x: p.x, y: p.y, dir: 0, type: 'cannon', kick: 0, id: this.ids++, pid: p.id, period: 1.6 / RATE, power: 10 / RATE }; l.clock = this.lamps.length ? this.lamps[0].clock % l.period : 0; this.lamps.push(l); } l.x = p.x; l.y = p.y; l.dir = (p.rot >> 1) & 3; }
    }
    lampAt(x, y) { return this.lamps.find(l => l.x === x && l.y === y); }
    at(x, y) { return this.inside(x, y) ? this.pieces.get(this.key(x, y)) : undefined; }
    // height of the ground under a point, following slopes
    floor(x, y) { const cx = Math.round(x), cy = Math.round(y); if (!this.inside(cx, cy)) { const k = this.key(Math.max(0, Math.min(this.W - 1, cx)), Math.max(0, Math.min(this.H - 1, cy))); return Math.max(0, this.lev[k]); } const k = this.key(cx, cy); if (this.lev[k] < 0) return 0; const u = this.ramp[k]; return u < 0 ? this.lev[k] : this.lev[k] + .5 + (x - cx) * DIRS[u][0] + (y - cy) * DIRS[u][1]; }
    addRing(a, b) { const m = ([x, y]) => ({ x, y, lev: (this.jobs || []).reduce((l, j) => j.what === 'rise' && j.x === x && j.y === y ? j.lev : l, this.lev[this.key(x, y)]), pair: this.rings.length >> 1, id: this.ids++, lit: 0 }), p = m(a), q = m(b); p.to = q; q.to = p; this.rings.push(p, q); return [p, q]; }
    addPane([x, y, type]) { const p = { x, y, type, tint: { cobalt: BLUE, rose: ROSE, amber: AMBER }[type], lev: this.lev[this.key(x, y)], id: this.ids++, lit: 0 }; this.panes.push(p); return p; }
    paneAt(x, y) { return this.panes.find(p => p.x === x && p.y === y); }
    ringAt(x, y) { return this.rings.find(r => r.x === x && r.y === y); }
    wardAt(x, y) { return this.wards.find(w => w.x === x && w.y === y); }
    free(x, y, type) { return this.bare(x, y, type) && (!this.fold || x !== this.W - 1 - x && this.bare(this.W - 1 - x, y, type)); }
    nest(x, y) { return this.foes.some(e => e.type === 'heart' && x === e.home[0] && (y === e.home[1] || y === e.home[1] - 1)); } // the heart and the stone at its back
    bare(x, y, type) { if (this.mounts && type && this.mounts.has(this.key(x, y)) !== (type === 'cannon') || this.lanterns.length && this.lanternAt(x, y) || this.spans.length && this.sunAt(x, y) || !this.test && this.nest(x, y)) return false; if (this.map.shut && this.map.shut.some(q => q[0] === x && q[1] === y)) return false; const w = this.map.road; if (w && x >= w[0] && y >= w[1] && x <= w[2] && y <= w[3]) return false; if (!this.inside(x, y) || this.frame && (x < this.frame[0] || x > this.frame[1])) return false; const k = this.key(x, y); if (this.seals.has(k) || this.wards.length && this.wardAt(x, y) || this.rings.length && this.ringAt(x, y) || this.panes.length && this.paneAt(x, y)) return false; return this.lev[k] >= 0 && this.ramp[k] < 0 && !this.block[k] && this.rot[k] < .5 && !this.pieces.has(k) && !this.onPath(x, y) && !this.lampAt(x, y); }
    count(type) { let n = 0; for (const p of this.pieces.values()) if (p.type === type) n++; return this.fold ? n / 2 : n; }
    cost(type) { return this.stock ? 0 : PIECES[type].cost + PIECES[type].step * this.count(type); }
    has(type) { return this.stock ? this.stock[type] > 0 : this.glass >= this.cost(type); }
    worth(type) { return this.stock ? 0 : Math.round((PIECES[type].cost + PIECES[type].step * (this.count(type) - 1)) * (this.test ? 1 : .75)); }
    get early() { const n = this.map.script[this.step_]; return !this.test && this.phase === 'play' && !this.jobs.some(j => !j.live) && this.until === undefined && (this.calm || this.hold > this.time + .5) && !!n && /wave|strength|loop/.test(n[0]); }
  send() { if (this.calm || this.early) this.hold = this.time; }
  begin() { if (this.phase !== 'plan') return; this.phase = 'play'; if (this.forced) this.strength = this.forced; this.brace(); this.nth = 0; this.armed = true; this.done = false; this.hold = 1e9; this.mount(); this.fresh(); if (!this.lamps.length) { this.armed = false; this.still = 0; this.time = this.hold = Math.round(this.time * 60) / 60; } this.emit('begin'); } // the wave starts on the very step the first cannon fires, so it always plays out the same
    brace() { if (this.test) for (const e of this.foes) if (e.home) e.hp = e.max = e.type === 'seal' ? SEAL : FOES[e.type].hp * 20 * this.strength; } // what you planned against is whole again when the wave begins
    dark() { for (const o of this.orbs) this.emit('fade', { x: o.x, y: o.y, z: o.z, how: 'go', tint: o.tint, power: o.power }); this.orbs = []; this.glow = []; for (const p of this.pieces.values()) p.held = []; }
    fresh() { this.dark(); for (const l of this.lanterns) l.till = -1; for (const s of this.spans) s.till = -1; for (const p of this.pieces.values()) p.flip = false; for (const l of this.lamps) { l.clock = l.period; if (l.base !== undefined) l.dir = l.base; } this.rouse(); } // nothing left in the air, and every cannon fires at once: what the check foretold is what happens
    pay(e) { if (!this.test) this.glass += FOES[e.type].pay * (this.map.pay ?? 1); }
    coming(n = 0) { let k = this.step_, seen = 0; const m = {}; for (; k < this.map.script.length; k++) { const a = this.map.script[k]; if (a[0] === 'plan') { if (seen++ >= n) break; } else if (a[0] === 'wave' && seen === n) for (const q of this.parse(a[1])) { const id = q.path; (m[id] = m[id] || {})[q.type] = (m[id][q.type] || 0) + 1; } } return seen < n ? null : m; }
    place(type, x, y, rot = 1) { if (!this.allowed.includes(type) || !this.free(x, y, type) || !this.has(type)) return null; this.glass -= this.cost(type); if (this.stock) this.stock[type]--; const p = { type, x, y, rot: slant(type, rot), held: [], id: this.ids++, lit: 0, born: this.time }; this.pieces.set(this.key(x, y), p); if (this.fold) { const u = this.W - 1 - x; this.pieces.set(this.key(u, y), { ...p, x: u, rot: this.flip(type, p.rot), held: [], id: this.ids++ }); } return p; }
    turn(p, by = 1) { const n = PIECES[p.type].turns; if (n > 1) this.face(p, (p.rot + by * 2 + n) % n); }
    sell(p, all) { if (this.stock) this.stock[p.type]++; const v = this.stock ? 0 : all ? PIECES[p.type].cost + PIECES[p.type].step * (this.count(p.type) - 1) : this.worth(p.type); this.glass += v; const q = this.mate(p); if (q) this.pieces.delete(this.key(q.x, q.y)); this.pieces.delete(this.key(p.x, p.y)); if (p.type === 'cannon') this.mount(); return v; }
    twin(p) { const l = [...this.pieces.values()].filter(q => q.type === 'portal').sort((a, b) => a.id - b.id), i = l.indexOf(p); return l[i ^ 1]; }

    // ---------- the script: waves, waits and everything the arena does ----------
    run(a) {
      switch (a[0]) {
        case 'wave': if (this.ram) this.ram.go = 1; if (this.doom) { const [cells, wait, step] = this.doom; for (const [i, [x, y]] of cells.entries()) this.jobs.push({ what: 'fall', x, y, t: this.time + wait + i * step, doom: 1 }); this.doom = null; } this.queue.push(...this.parse(a[1]).map(q => ({ ...q, t: q.t + this.time }))); this.emit('wave', { spec: a[1] }); break;
        case 'wait': this.hold = this.time + a[1]; break;
        case 'ready': if (this.test) break; this.hold = Math.max(this.time, this.showing()) + (a[1] || (this.act < 2 ? 18 : 14)); break; // a breather, then they come whether you are ready or not
      case 'clear': this.until = this.test ? a[1] || 0 : 0; this.press = this.hunt = this.storm = null; break;
        case 'storm': this.storm = { every: a[1], i: 0, at: this.time + a[1] }; break; // stones all round the last one as it comes
        case 'press': this.press = a[1].map(([every, ...l], i) => ({ every, l, i: 0, at: this.time + 1.5 + i * 1.9 })); break; // small parties that keep coming, down every road at once, whatever else is going on
        case 'hunt': this.hunt = { every: a[1], n: a[2] || 1, wide: a[3] || 0, at: this.time + a[1] * .7, last: [] }; break; // catapults that look for the pieces your light leans on most
        case 'act': if (this.ram) { this.unblock(this.ram.gate); this.ram = null; } this.act++; if (this.act > 1) this.lives = Math.min(this.full, this.lives + 6); // the sanctum gathers itself between acts
          if (!this.test && this.act > 1 && !a[4] && (a[1] || a[3])) this.show = this.time + (a[3] ? (this.map.shots && this.map.shots[a[3]] ? this.map.shots[a[3]].secs : 6) + .4 : 4.4);
          this.emit('act', { n: this.act, title: a[1], text: a[2], look: a[3], live: a[4] }); break;
        case 'say': this.emit('say', { text: a[1] }); break;
        case 'give': for (const p of Array.isArray(a[1]) ? a[1] : Object.keys(a[1])) { if (!this.allowed.includes(p)) this.allowed.push(p); if (this.stock) this.stock[p] = (this.stock[p] || 0) + (a[1][p] || 0); } this.emit('give', { pieces: a[1] }); break;
        case 'kit': { for (const p of [...this.pieces.values()]) if (this.pieces.has(this.key(p.x, p.y))) { this.sell(p, 1); this.emit('returned', { x: p.x, y: p.y, piece: p }); } this.allowed = Array.isArray(a[1]) ? a[1].slice() : Object.keys(a[1]); if (this.stock) this.stock = { ...a[1] }; else if (a[2] !== undefined) this.glass = a[2]; this.emit('give', { pieces: a[1], kit: true }); break; } // the floor is cleared, and this wave has pieces of its own
        case 'glass': this.glass += a[1]; this.emit('gift', { n: a[1] }); break;
        case 'strength': this.strength = a[1]; break;
        case 'lamp': this.addLamp(a[1]); break;
        case 'omen': this.emit('omen', { cells: expand(this.map.paths[a[1]]).filter(c => this.inside(...c)) }); break;
        case 'gate': { const [id, shown] = [a[1], a[2]]; this.openPath(id); if (!shown && !this.shown.includes(id)) this.shown.push(id); const air = this.paths[id].air; for (const [x, y] of air === undefined ? this.paths[id].cells : []) { const p = this.at(x, y); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } } this.emit('gate', { id, at: this.paths[id].cells[0], cells: this.paths[id].cells, quiet: shown, air }); break; }
        case 'rot': this.jobs.push({ what: 'rot', at: a[1], r: a[2], v: a[3] || .8, now: 0 }); break;
        case 'grow': for (const [i, [x, y]] of a[1].entries()) this.jobs.push({ what: 'grow', x, y, lev: a[2], t: this.time + i * .16 }); break;
        case 'rise': for (const [i, [x, y]] of a[1].entries()) this.jobs.push({ what: 'rise', x, y, lev: a[2], kind: a[3], t: this.time + (a[3] === 'draw' ? 0 : i * .1) }); break;
        case 'slope': for (const [x, y, lev] of a[1]) this.jobs.push({ what: 'slope', x, y, lev, t: this.time + 2.3 }); this.emit('swing', { cells: a[1] }); break; // a ramp thrown across: which way it climbs is in map.ramps
        case 'shatter': for (const [i, [x, y]] of a[1].entries()) this.jobs.push({ what: 'fall', x, y, t: this.time + (a[2] || 0) + i * (a[3] ?? .12) }); this.emit('crack', { cells: a[1], secs: a[2] || 0 }); break;
        case 'fire': for (const [t, what, cells, lev] of a[1]) this.jobs.push({ what: 'aim', live: 1, hit: what, cells, lev, t: this.time + t }); break; // stones thrown at the place while the fight goes on: first a mark, then the stone
        case 'spin': this.spin(a[1], a[2]); break;
        case 'reroute': this.reroute(a[1], a[2]); break;
        case 'shut': delete this.paths[a[1]]; this.emit('closed', { id: a[1] }); break;
        case 'show': this.did = { ...this.did, [a[1]]: (this.did && this.did[a[1]] || 0) + 1 }; this.emit('show', { what: a[1] }); break; // something out there moves; the picture knows what
        case 'rings': { const [p, q] = this.addRing(a[1], a[2]); this.emit('ring+', { rings: [p, q] }); break; }
        case 'pane': { const [x, y] = a[1], p = this.at(x, y); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } this.emit('pane+', { pane: this.addPane(a[1]) }); break; }
        case 'tide': this.tide(a[1]); break;
        case 'ward': for (const [x, y] of a[1]) { const p = this.at(x, y); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } const w = { x, y, lev: this.lev[this.key(x, y)], id: this.ids++, lit: 0 }; this.wards.push(w); this.emit('ward+', { ward: w }); } break;
        case 'seal': for (const q of a[1]) { const p = this.at(q[0], q[1]); if (p) { this.sell(p, 1); this.emit('returned', { x: q[0], y: q[1], piece: p }); } this.emit('seal+', { seal: this.addSeal(q) }); } break;
        case 'brick': for (const [x, y] of a[1]) { const k = this.key(x, y), s = this.seals.get(k); this.seals.delete(k); this.block[k] = 1; this.emit('brick', { x, y, seal: s }); } break; // a gate walled up: nothing gets through there now
        case 'lantern': for (const q of a[1]) { const p = this.at(q[0], q[1]); if (p) { this.sell(p, 1); this.emit('returned', { x: q[0], y: q[1], piece: p }); } const l = this.lantern_(q); this.lanterns.push(l); this.emit('lantern+', { l }); } break;
        case 'snuff': for (const [x, y] of a[1]) { const l = this.lanternAt(x, y); if (l) { this.lanterns = this.lanterns.filter(q => q !== l); this.emit('lantern-', { l }); } } break;
        case 'unseal': for (const [x, y] of a[1]) { const k = this.key(x, y), s = this.seals.get(k); if (s) { this.seals.delete(k); this.emit('seal-', { seal: s }); } } break;
        case 'boss': { const e = this.spawn(a[1], null, 0); [e.x, e.y] = a[2]; e.home = a[2]; if (FOES[a[1]].shut) [e.hx, e.hy] = DIRS[a[3] ?? 3]; /* the only way light can be going when it gets in */ e.z = this.floor(e.x, e.y); for (const q of [0, 1]) { const o = this.at(e.x, e.y - q); if (o && a[1] === 'heart') { this.sell(o, 1); this.emit('returned', { x: o.x, y: o.y, piece: o }); } } this.emit('boss', { foe: e }); break; }
        case 'loop': this.loop = { list: a[1], every: a[2], i: 0, at: this.time + (this.test ? a[2] : 0) }; break; // keeps sending these until the boss falls
        case 'doom': this.doom = [a[1], a[2] ?? 3, a[3] ?? 1]; this.emit('doom', { cells: a[1] }); break;
        case 'unward': for (const [x, y] of a[1]) { const w = this.wardAt(x, y); if (w) { this.wards = this.wards.filter(q => q !== w); this.emit('ward-', { ward: w }); } } break;
        case 'frame': this.frame = a[1]; this.emit('frame', { frame: a[1] }); break; // which columns the fight is over just now
        case 'span': { const s = this.addSpan(a[1]), l = [[s.x, s.y]]; for (const id of Object.values(s.turn)) if (!this.paths[id]) { this.openPath(id); l.push(...this.paths[id].cells); } for (const [x, y] of l) { const p = this.at(x, y); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } } this.emit('span+', { span: s }); break; }
        case 'sun': { const s = this.spans[a[1]], [x, y, big] = a[2], p = this.at(x, y); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } const from = [s.x, s.y]; s.x = x; s.y = y; s.big = !!big; s.till = -1; this.emit('sun', { span: s, from }); break; } // the stone is carried somewhere else
        case 'ram': this.ram = { ...a[1], n: 0, t: 0, go: 0 }; this.emit('ram', { ram: this.ram }); break;
        case 'open': this.unblock(a[1]); break;
        case 'plan': for (const j of this.jobs) if (j.doom) j.t = this.time; this.phase = 'plan'; this.wave++; this.strength = this.forced || a[1] || 1; this.brace(); this.emit('plan', { wave: this.wave }); break;
        case 'win': this.phase = 'won'; this.emit('won'); break;
      }
    }
    parse(str) { // "b8@.8/A x2" : what, how many, how far apart, which way in; parts run one after another unless joined with +
      const code = { b: 'bead', m: 'small', s: 'sliver', h: 'shield', e: 'ember', g: 'heavy', c: 'clear', n: 'banner', t: 'turner', p: 'prism', w: 'wing', E: 'eagle', C: 'colossus', u: 'urn', o: 'onyx', j: 'jar', d: 'twin', l: 'sleeve', y: 'wary', a: 'azure', r: 'ruby', q: 'opal', k: 'topaz', i: 'iris', W: 'window', M: 'moon', K: 'lion', S: 'spool', B: 'bell', D: 'dreamer', F: 'crucible', R: 'saturn', P: 'whirl', H: 'glasser', J: 'janus', X: 'phoenix', N: 'snuffer', L: 'leviathan', A: 'elephant', G: 'weight', T: 'siege', Y: 'galley', V: 'ram', Q: 'queen', Z: 'shade', I: 'daynight', O: 'titan', U: 'griffin', x: 'abyss' }, out = []; let t = 0;
      for (const part of str.split(' ')) { let long = 0; for (const one of part.split('+')) { const m = one.match(/^(\w)(\d+)@([\d.]+)\/(\w+)(?:\*(\d))?$/); if (!m) throw Error('bad wave ' + one); const f = FOES[code[m[1]]], wide = +(m[5] || 1), gap = Math.max(+m[3], (m[1] === 'w' ? 1.12 : f.r * 2.14 + .06 + (f.shut ? .12 : 0)) / f.speed), span = wide > 1 ? Math.max(.62, f.r * 2.16 * (wide - 1)) : 0; for (let i = 0; i < +m[2]; i++) { const row = Math.floor(i / wide), c = i % wide; out.push({ t: t + row * gap, type: code[m[1]], path: m[4], side: wide > 1 ? (c / (wide - 1) - .5) * span : 0 }); } long = Math.max(long, Math.ceil(+m[2] / wide) * gap); } t += long + .9; }
      return out.sort((a, b) => a.t - b.t);
    }
    // a round piece of the floor makes a quarter turn and takes everything on it along: walls, cannons, pieces
    spin([cx, cy], r) {
      const cells = [], old = ['lev', 'ramp', 'block', 'rot', 'kind'].map(n => [n, this[n].slice()]); for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) if (Math.hypot(x - cx, y - cy) <= r) cells.push([x, y, cx + (y - cy), cy - (x - cx)]); // to here, from there
      for (const [n, was] of old) for (const [x, y, u, v] of cells) this[n][this.key(x, y)] = n === 'ramp' && was[this.key(u, v)] >= 0 ? (was[this.key(u, v)] + 1) % 4 : was[this.key(u, v)];
      const on = o => Math.hypot(o.x - cx, o.y - cy) <= r, go = o => { const dx = o.x - cx, dy = o.y - cy; o.x = cx - dy; o.y = cy + dx; }, moved = [...this.pieces.values()].filter(on); for (const p of moved) this.pieces.delete(this.key(p.x, p.y)); for (const l of this.lamps) if (on(l)) { go(l); l.dir = (l.dir + 1) % 4; if (l.base !== undefined) l.base = (l.base + 1) % 4; } for (const l of [this.wards, this.rings, this.panes]) for (const o of l) if (on(o)) go(o); { const l = [...this.seals.values()].filter(on); for (const q of l) this.seals.delete(this.key(q.x, q.y)); for (const q of l) { const n = { ...q, rot: (q.rot + 2) % 8 }; go(n); this.seals.set(this.key(n.x, n.y), n); } }
      for (const p of moved) { go(p); const n = PIECES[p.type].turns; if (n > 1) p.rot = (p.rot + 2) % n; this.pieces.set(this.key(p.x, p.y), p); } for (const p of moved) if (this.onPath(p.x, p.y)) { this.sell(p, 1); this.emit('returned', { x: p.x, y: p.y, piece: p }); }
      this.orbs = []; this.glow = []; this.still = this.time + 4.6; this.emit('spin', { cx, cy, r, cells, moved: moved.map(p => p.id) });
    }
    tide(n) {
      for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { const k = this.key(x, y); if (this.lev[k] < 0 || this.lev[k] > n) continue; const p = this.pieces.get(k); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p }); } if (this.block[k]) this.sealed[k] = this.lev[k] + 2; /* the roof still sticks out */ this.lev[k] = -1; this.ramp[k] = -1; this.block[k] = 0; }
      const gone = this.lamps.filter(l => this.lev[this.key(l.x, l.y)] < 0); this.lamps = this.lamps.filter(l => !gone.includes(l)); for (const l of gone) this.emit('lamp-', { lamp: l }); this.orbs = this.orbs.filter(o => o.lev > n); this.sea = n; this.emit('tide', { n });
    }
    reroute(from, to) { // everyone still short of the break takes the new way
      const a = this.paths[from], b = this.paths[to]; if (!a || !b) return;
      for (const e of this.foes) if (e.path === from) { const i = Math.round(e.s), c = a.cells[Math.min(i, a.cells.length - 1)], j = b.cells.findIndex(q => q[0] === c[0] && q[1] === c[1]); if (j >= 0) { e.path = to; e.s = j + (e.s - i); } }
      for (const q of this.queue) if (q.path === from) q.path = to; this.past = { ...this.past, [from]: a }; delete this.paths[from]; /* whoever is already past the break walks the old way to its end */ this.emit('closed', { id: from });
    }
    unblock(cells) { const l = cells.filter(([x, y]) => this.block[this.key(x, y)]); for (const [x, y] of l) this.block[this.key(x, y)] = 0; if (l.length) this.emit('open', { cells: l }); }
    // a ram rolls up its road, swings at the gate until it gives, and goes to pieces with it. Nothing you have can hurt it, and light stops at its walls
    haul(dt) {
      const r = this.ram; if (!this.paths[r.path]) { this.ram = null; return; } if (!r.go) return; if (r.s < r.to) { r.s = Math.min(r.to, r.s + r.v * dt); return; }
      r.t += dt; if (r.t < (r.n + 1) * r.beat - 1e-6) return; r.n++; const c = this.paths[r.path].cells[0], x = c[0] + r.s; this.emit('bash', { n: r.n, of: r.hits, x, y: c[1], cells: r.gate }); if (r.n < r.hits) return;
      this.unblock(r.gate); for (const e of this.foes) if (!e.dead && !e.fly && e.path in r.with) e.sure = 1; /* whoever is still behind it pours in, and nothing stops them now */ this.ram = null; this.emit('ram-', { x, y: c[1], ram: r });
    }
    walled(x, y) { const r = this.ram, p = r && this.paths[r.path]; if (!p) return false; const u = x - p.cells[0][0] - r.s, v = y - p.cells[0][1]; if (u > 1.2 || u < -5 || v > 1.2 || v < -1.2) return false; for (const w of r.walls) if (u > w[0] && u < w[2] && v > w[1] && v < w[3]) return true; return false; }
    behind(x0, y0, x1, y1) { if (!this.ram) return false; for (let i = 0; i <= 12; i++) if (this.walled(x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12)) return true; return false; } // a wall of the ram stands between them
    queueUp() { // whoever marches with the ram keeps its pace, rank behind rank
      const r = this.ram; for (const id in r.with) { const l = this.foes.filter(e => e.path === id && !e.dead && !e.fly).sort((a, b) => b.s - a.s || a.id - b.id); let lim = r.s + r.with[id], row = null, wide = 0; for (const e of l) { if (row && row.s - e.s < .1 && e.side !== row.side && wide < 3) { wide++; wideR(row, e); e.lim = lim; continue; } if (row) lim = Math.min(lim, row.s) - (row.R + e.r) * 1.07 - .04; row = { s: e.s, side: e.side, R: e.r }; wide = 1; e.lim = lim; } }
    }
    work() {
      for (const j of this.jobs) {
        if (j.what === 'rot') { j.now += j.v * this.dt; const [cx, cy] = j.at; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) { const k = this.key(x, y), d = Math.hypot(x - cx, y - cy) + Math.sin(x * 5.1 + y * 3.7) * .6, v = Math.max(0, Math.min(1, (j.now - d) * .6)); if (this.lev[k] >= 0 && v > this.rot[k]) { this.rot[k] = v; const p = v >= .5 && this.pieces.get(k); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p, rot: true }); } } } if (j.now > j.r) j.done = true; }
        else if (this.time >= j.t - 1e-6 && j.live) this.stone(j);
        else if (this.time >= j.t - 1e-6) {
          const k = this.key(j.x, j.y); j.done = true;
          if (j.what === 'fall') { if (this.lev[k] < 0) continue; const p = this.pieces.get(k); if (p) { this.sell(p, 1); this.emit('returned', { x: j.x, y: j.y, piece: p, fell: true }); } this.emit('fall', { x: j.x, y: j.y, lev: this.lev[k], kind: this.kind[k] }); (this.old = { ...this.old })[k] = this.lev[k]; this.lev[k] = -1; this.pits.add(k); const gun = this.lampAt(j.x, j.y); if (gun && gun.pid === undefined) { this.lamps = this.lamps.filter(l => l !== gun); this.emit('lamp-', { lamp: gun }); } for (const e of this.foes) if (!e.home && !e.fly && Math.round(e.x) === j.x && Math.round(e.y) === j.y) { e.dead = true; this.pay(e); this.broken++; this.emit('drop', { foe: e, x: e.x, y: e.y, z: e.z }); } }
          else { if (this.pieces.has(k)) this.sell(this.pieces.get(k), 1); const slope = j.what === 'slope'; this.lev[k] = j.lev; this.ramp[k] = slope ? this.map.ramps.find(r => r[0] === j.x && r[1] === j.y)[2] : -1; this.block[k] = 0; this.kind[k] = j.what === 'grow' || slope ? 'thorn' : j.kind; this.rot[k] = j.what === 'grow' || slope ? 1 : 0; this.emit(j.what, { x: j.x, y: j.y, lev: j.lev, kind: this.kind[k] }); }
        }
      }
      this.jobs = this.jobs.filter(j => !j.done);
    }

    // a stone from outside: marked first, then it lands and something is gone
    stone(j) {
      if (typeof j.hit === 'string' && j.hit.startsWith('show:')) { j.done = true; return this.run(['show', j.hit.slice(5)]); } // nothing to do with the rules: something happens out there
      if (j.what === 'aim') { const secs = j.hit === 'edge' ? EDGE : LEAD; j.what = 'hit'; j.t = this.time + secs; j.id = this.ids++; if (j.hit === 'edge') j.cells = j.cells.filter(c => this.loose(...c)); if (j.hit === 'edge' && !j.cells.length) { j.done = true; return; } this.emit('stone', { id: j.id, cells: j.cells, hit: j.hit, secs, dir: j.lev }); return; }
      j.done = true; this.emit('struck', { id: j.id, cells: j.cells, hit: j.hit }); if (typeof j.hit === 'string' && j.hit.startsWith('tower')) return this.run(['show', j.hit]);
      if (j.hit === 'post') return this.unblock(j.cells);
      if (j.hit === 'edge') return this.tear(j.cells.filter(c => this.loose(...c)), j.lev);
      if (j.hit === 'pit') { let n = 0; for (const [x, y] of j.cells) { const p = this.at(x, y), k = this.key(x, y); if (p && p.type === 'cannon') continue; if (p) { this.pieces.delete(k); this.emit('returned', { x, y, piece: p, fell: true, smashed: 1 }); } if (this.loose(x, y) && this.roomy(x, y)) { this.pits.add(k); this.jobs.push({ what: 'fall', live: 0, soft: 1, x, y, t: this.time + .03 + n++ * .07 }); } } return; }
      if (j.hit === 'piece') { for (const [x, y] of j.cells) { const p = this.at(x, y); if (p && p.type !== 'cannon') { this.pieces.delete(this.key(x, y)); this.emit('returned', { x, y, piece: p, fell: true, smashed: 1 }); } } return; }
      for (const [x, y] of j.cells) { const k = this.key(x, y); if (this.lev[k] < 0) continue; if (j.hit === 'ground') { this.jobs.push({ what: 'fall', live: 0, soft: 1, x, y, t: this.time + .05 }); continue; } if (this.lev[k] <= j.lev) continue; const p = this.pieces.get(k); if (p) { this.sell(p, 1); this.emit('returned', { x, y, piece: p, fell: true }); } this.emit('breach', { x, y, from: this.lev[k], lev: j.lev }); this.lev[k] = j.lev; }
    }

    // floor that can go: nobody walks on it, now or later, and nothing that has to stay stands there
    loose(x, y) { if (!this.keep) { this.keep = new Set(); const add = ([x, y]) => this.keep.add(this.key(x, y)), m = this.map; for (const id in m.paths) if (!(m.air || {})[id]) expand(m.paths[id]).filter(c => this.inside(...c)).forEach(add); (m.ramps || []).forEach(add); (m.keep || []).forEach(add); m.lamps.forEach(add); for (const a of m.script) if (a[0] === 'lamp') add(a[1]); const w = m.road; if (w) for (let y = w[1]; y <= w[3]; y++) for (let x = w[0]; x <= w[2]; x++) add([x, y]); } const k = this.key(x, y); return this.inside(x, y) && this.lev[k] >= 0 && !this.block[k] && !this.keep.has(k) && !this.lampAt_(x, y); }
    lampAt_(x, y) { return this.lamps.some(l => l.pid === undefined && l.x === x && l.y === y); }
    // never more than a third of the floor round any one place
    roomy(x, y) { let gone = 1, left = -1; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (this.inside(x + i, y + j)) { const k = this.key(x + i, y + j); if (this.pits.has(k) && this.lev[k] < 0) gone++; else if (this.loose(x + i, y + j)) left++; } return gone <= .34 * (gone + left); }
    // a whole side comes off in one piece, with everything on it
    tear(cells, dir) {
      if (!cells.length) return; const on = cells.map(([x, y]) => this.at(x, y)).filter(p => p); this.emit('tear', { x: cells[0][0], y: cells[0][1], cells: cells.map(([x, y]) => [x, y, this.lev[this.key(x, y)]]), dir, pieces: on });
      for (const p of on) { if (p.type === 'cannon') this.sell(p, 1); else this.pieces.delete(this.key(p.x, p.y)); this.emit('returned', { x: p.x, y: p.y, piece: p, fell: true, rode: 1 }); }
      this.old = { ...this.old }; for (const [x, y] of cells) { const k = this.key(x, y); if (this.lev[k] >= 0) this.old[k] = this.lev[k]; this.lev[k] = -1; this.pits.add(k); } this.mount();
    }

    // where the light turns most, and not twice in the same place: every mark is on the ground long enough to drag the piece away
    seek() {
      const h = this.hunt; h.at = this.time + h.every; const now = p => (p.busy || 0) * Math.exp(((p.seen || 0) - this.time) / 5), l = [...this.pieces.values()].filter(p => p.type !== 'cannon' && this.time - (p.born || 0) > 6).map(p => [p, now(p)]).filter(q => q[1] > .5).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id);
      for (let n = h.n; n-- > 0;) { const q = l.find(([p]) => !h.last.some(([x, y]) => Math.abs(p.x - x) + Math.abs(p.y - y) < 7)) || (n === h.n - 1 && l[0]); if (!q) break; const { x, y } = q[0], cells = [[x, y]]; if (h.wide) for (const [i, j] of DIRS) if (this.inside(x + i, y + j) && this.lev[this.key(x + i, y + j)] === this.lev[this.key(x, y)]) cells.push([x + i, y + j]); h.last.push([x, y]); if (h.last.length > 3) h.last.shift(); this.jobs.push({ what: 'aim', live: 1, hit: 'pit', cells, t: this.time + (h.n - 1 - n) * .8 }); }
    }
    // the floor round the last one gets it too, first one side of the road and then the other
    pound() {
      const s = this.storm; s.at = this.time + s.every; const e = this.foes.find(e => FOES[e.type].final && !e.dead); if (!e) return; const AT = [[3, -1], [2, 2], [5, 1], [4, -2], [1, 1], [6, -1], [2, -2], [5, 2], [0, -1], [4, 1], [7, -2], [3, 2]];
      for (let n = 0; n < AT.length; n++) { const [i, j] = AT[s.i++ % AT.length], x = Math.round(e.x) + i, y = Math.round(e.y) + j; if (!this.inside(x, y) || this.lev[this.key(x, y)] < 0 || this.lampAt(x, y) || this.block[this.key(x, y)]) continue; this.jobs.push({ what: 'aim', live: 1, hit: 'pit', cells: s.i % 3 ? [[x, y]] : [[x, y], [x + 1, y], [x, y + (j < 0 ? -1 : 1)]].filter(c => this.inside(...c) && this.lev[this.key(...c)] === this.lev[this.key(x, y)]), t: this.time }); break; }
    }
    // nothing left standing on the road stops it
    crush() { const e = this.foes.find(e => FOES[e.type].final && !e.dead); if (!e) return; const r = FOES[e.type].r + .25, on = q => Math.hypot(q.x - e.x, q.y - e.y) < r; for (const p of [...this.pieces.values()]) if (on(p)) { this.pieces.delete(this.key(p.x, p.y)); this.emit('returned', { x: p.x, y: p.y, piece: p, fell: true, smashed: 1 }); if (p.type === 'cannon') this.mount(); } for (const l of this.lamps.filter(l => l.pid === undefined && on(l))) { this.lamps = this.lamps.filter(q => q !== l); this.emit('lamp-', { lamp: l }); } }
    // and all their engines let go together whenever it cracks
    crashes(e) { if (this.hunt) { const { n, wide, every } = this.hunt; Object.assign(this.hunt, { n: 4, wide: 1 }); this.seek(); Object.assign(this.hunt, { n, wide, at: this.time + every }); } this.emit('sealed', { foe: e, x: e.x, y: e.y, z: e.z, secs: 5 }); }
    // ---------- time ----------
    // in real time, when whatever is falling, rising or being shown will be over
    showing() { let t = this.show || 0; for (const j of this.jobs) if (!j.done && !j.live && !j.soft && j.what !== 'rot' && j.t !== undefined) t = Math.max(t, j.t + 1.4); return t; }
    step(dt) { this.mount();
      if (this.phase === 'over') return; this.dt = dt; this.time += dt; this.work();
      if (this.phase === 'play') {
        while (this.phase === 'play' && this.step_ < this.map.script.length && this.time >= this.hold - 1e-6 && (this.until === undefined || (this.foes.filter(e => this.test || !e.home).length <= this.until && !this.queue.length && !(this.ram && this.ram.go)))) { if (this.test && this.until !== undefined && this.armed === false) { this.done = true; this.dark(); } this.until = undefined; this.calm = false; this.run(this.map.script[this.step_++]); }
        const heart = this.foes.find(e => e.home); if (heart) this.met = true; if (this.met && !heart && this.phase === 'play') this.fallen(); else if (this.loop) { { if (this.time >= this.loop.at - 1e-6) { this.loop.at = this.time + this.loop.every; const w = this.loop.list[this.loop.i++ % this.loop.list.length]; this.strength *= 1.03; this.run(['wave', w]); } } }
      }
      if (this.held = !this.test && this.phase === 'play' && this.time < this.showing() && (this.queue.length || this.foes.some(e => !e.home)) ? 1 : 0) { for (const q of this.queue) q.t += dt; if (this.loop) this.loop.at += dt; if (this.press) for (const p of this.press) p.at += dt; if (this.hunt) this.hunt.at += dt; if (this.storm) this.storm.at += dt; return; }
      if (this.phase === 'play' && this.storm && this.time >= this.storm.at) this.pound(); if (this.storm) this.crush();
      if (this.phase === 'play' && this.press) for (const p of this.press) if (this.time >= p.at) { p.at = this.time + p.every; this.queue.push(...this.parse(p.l[p.i++ % p.l.length]).map(q => ({ ...q, t: q.t + this.time }))); this.queue.sort((a, b) => a.t - b.t); }
      if (this.phase === 'play' && this.hunt && this.time >= this.hunt.at) this.seek();
      while (this.queue.length && this.queue[0].t <= this.time + 1e-6) { const q = this.queue.shift(); if (this.paths[q.path]) this.spawn(q.type, q.path, q.side).n = this.nth++; } this.queue.sort((a, b) => a.t - b.t);
      for (const l of this.lamps) { l.kick = Math.max(0, l.kick - dt * 5); l.clock += dt; if (l.clock >= l.period - 1e-6) { l.clock = Math.abs(l.clock - l.period) < 1e-6 ? 0 : l.clock - l.period; if ((this.time < this.still || this.done && this.phase === 'play') && !this.armed) continue; if (this.armed && l === this.lamps[0]) { this.armed = false; this.still = 0; this.time = this.hold = Math.round(this.time * 60) / 60; const turns = this.lamps.some(q => q.base !== undefined); if (turns) for (const q of this.lamps) if (q.base !== undefined) q.dir = q.base; if (turns || [...this.pieces.values()].some(p => p.type === 'well')) { this.orbs = []; for (const p of this.pieces.values()) p.held = []; } } l.kick = 1; const lev = this.lev[this.key(l.x, l.y)]; this.addOrb({ cx: l.x, cy: l.y, dir: l.dir, lev, t: 0, power: l.power, tint: 0, left: REACH, kills: 0, gap: l.period }); this.emit('shot', { lamp: l, dir: l.dir }); if (l.base !== undefined) for (const q of [1, 2, 3]) { const dir = (l.dir + q) % 4; this.addOrb({ cx: l.x, cy: l.y, dir, lev, t: 0, power: l.power, tint: 0, left: REACH, kills: 0, gap: l.period }); this.emit('shot', { lamp: l, dir, twin: 1 }); } /* a lighthouse shines all four ways at once */ if (l.base !== undefined) l.dir = (l.dir + 1) % 4; } }
      if (this.ram) { this.haul(dt); if (this.ram) this.queueUp(); }
      this.banners = this.foes.filter(e => e.type === 'banner' && !e.dead);
      for (const e of this.foes) this.walk(e, dt); if (this.spans.length && this.phase === 'play') this.bridges();
      if (this.foes.length > 1) this.apart(dt);
      for (const o of this.orbs) if (!o.dead) this.moveOrb(o, SPEED * dt); if (this.glow.length) this.embers(SPEED * dt);
      this.orbs = this.orbs.filter(o => !o.dead); this.foes = this.foes.filter(e => !e.dead);
    }
    fallen() { this.loop = this.press = this.hunt = this.storm = null; this.phase = 'won'; this.queue = []; this.jobs = []; for (const e of this.foes) { e.dead = true; this.broken++; this.emit('shatter', { x: e.x, y: e.y, z: e.z, foe: e, dir: 0, line: 1, tint: 0, late: Math.hypot(e.x, e.y) * .08 }); } this.emit('won'); }
    // Who makes room: the smaller one; of two alike the faster; of two just the same the one behind. It picks a side a little early, keeps to it until it is past, and rolls back.
    apart(dt) {
      const l = this.foes; for (const e of l) { e.goal = 0; if (e.pass) { e.passT -= dt; if (e.passT <= 0) e.pass = 0; } }
      for (let i = 0; i < l.length; i++) { const a = l[i]; if (a.dead || a.home) continue; for (let j = i + 1; j < l.length; j++) {
        const b = l[j]; if (b.dead || b.home) continue; const dx = b.x - a.x; if (dx > 1.7 || dx < -1.7) continue; const dy = b.y - a.y; if (dy > 1.7 || dy < -1.7 || Math.abs(a.z - b.z) > .6) continue;
        const va = FOES[a.type].speed, vb = FOES[b.type].speed, y = a.r > b.r * 1.2 ? b : b.r > a.r * 1.2 ? a : va !== vb ? (va > vb ? a : b) : dx * (a.hx + b.hx) + dy * (a.hy + b.hy) > 0 ? a : b, h = y === a ? b : a;
        const rx = y.x - h.x, ry = y.y - h.y, need = (a.r + b.r) * 1.04, al = Math.max(0, Math.abs(rx * y.hx + ry * y.hy) - (va !== vb ? .5 : 0)); if (al >= need) continue; const across = ry * y.hx - rx * y.hy; if (Math.abs(across) > need) continue;
        if (!y.pass) y.pass = this.wayRound(y, h, across); y.passT = .45; const g = h.side + (h.nudge || 0) + y.pass * Math.sqrt(need * need - al * al) - y.side; if (Math.abs(g) > Math.abs(y.goal)) y.goal = g; } }
      const most = .95 * dt; for (const e of l) if (e.goal || e.nudge) { const g = Math.max(-.42 - e.side, Math.min(.42 - e.side, e.goal)), d = g - (e.nudge || 0); e.nudge = Math.abs(d) <= most ? g : (e.nudge || 0) + Math.sign(d) * most; }
    }
    wayRound(y, h, across) { // the side it is on already; past something big, the side with floor on it
      if (h.r > .4 && !y.fly) { const cx = Math.round(h.x), cy = Math.round(h.y), open = q => { const x = cx - y.hy * q, z = cy + y.hx * q; return this.inside(x, z) && !this.block[this.key(x, z)] && Math.abs(this.lev[this.key(x, z)] - y.z) < .6 ? 1 : 0; }, d = open(1) - open(-1); if (d) return d; }
      return across > .04 ? 1 : across < -.04 ? -1 : y.n & 1 ? 1 : -1;
    }
    walk(e, dt) {
      e.age += dt; if (e.slow > 0) e.slow -= dt; if (e.hurt > 0) e.hurt -= dt * 4; if (e.home) { if (e.burn > 0) this.fire(e, dt); return; }
      if (e.burn > 0) { this.fire(e, dt); if (e.dead) return; }
      const heal = FOES[e.type].heal; if (heal && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * heal * dt);
      const led = e.type !== 'banner' && this.banners.some(b => Math.hypot(b.x - e.x, b.y - e.y) < 1.8); e.led = led;
      const was_ = e.s; e.s += e.sure ? 3.4 * dt : FOES[e.type].speed * (this.map.pace || 1) * (FOES[e.type].hasten ? 1 + FOES[e.type].hasten * (1 - Math.max(0, e.hp) / e.max) : 1) * (e.slow > 0 ? .5 : 1) * (led ? 1.3 : 1) * dt; if (e.lim !== undefined) { if (this.ram) e.s = Math.max(was_, Math.min(e.s, e.lim)); else e.lim = undefined; } if (e.panes) e.spin += dt * .35; if (this.spans.length && !e.fly) for (const s of this.spans) if (s.up && s.turn[e.path] && was_ < s.at[e.path] && e.s >= s.at[e.path]) { e.path = s.turn[e.path]; this.emit('detour', { foe: e, span: s }); break; } this.locate(e); if (e.dead) return;
      const p = this.paths[e.path] || this.past && this.past[e.path]; if (!p || e.s >= p.cells.length - 1) { e.dead = true; const n = FOES[e.type].lives || 1; if (this.scouting) { this.lost += n; if (this.through) this.through[e.type] = (this.through[e.type] || 0) + 1; this.pain = (this.pain || 0) + (n > 1 ? 5 : 1) * (.4 + e.hp / e.max); } else if (this.phase === 'play') { this.lives = Math.max(0, this.lives - n); this.lost += n; this.emit('leak', { x: e.x, y: e.y, z: e.z, foe: e, n }); if (!this.lives) { this.phase = 'lost'; this.emit('lost'); } } }
    }
    fire(e, dt) { e.burn -= dt; this.damage(e, e.heat * dt * (e.led ? .5 : 1), null, 0, true); }
    locate(e) {
      const p = this.paths[e.path] || this.past && this.past[e.path]; if (!p) return; const c = p.cells, i = Math.max(0, Math.min(c.length - 2, Math.floor(e.s))), f = e.s - i, hx = c[i + 1][0] - c[i][0], hy = c[i + 1][1] - c[i][1];
      e.hx = hx; e.hy = hy; const q = Math.min(1, (this.dt || .016) * 7); const sd = e.side && !e.nudge ? e.side : e.side ? Math.max(-.42, Math.min(.42, e.side + e.nudge)) : e.nudge || 0; e.ox += (-hy * sd - e.ox) * q; e.oy += (hx * sd - e.oy) * q; const x = c[i][0] + hx * f, y = c[i][1] + hy * f; e.x = x + e.ox; e.y = y + e.oy; e.z = e.fly ? p.air : e.s < .5 && this.inside(...c[0]) && this.lev[this.key(...c[0])] < 0 ? this.floor(...c[1]) : this.floor(x, y); if (e.fly) return;
      const cx = Math.round(x), cy = Math.round(y); if (this.inside(cx, cy) && this.lev[this.key(cx, cy)] < 0 && e.age > .5 && !(e.s < .6)) { e.dead = true; this.broken++; this.pay(e); this.emit('drop', { foe: e, x: e.x, y: e.y, z: e.z }); }
    }
    spawn(type, path, side = 0) { const f = FOES[type], hp = f.hp * 20 * this.strength, e = { id: this.ids++, n: 0, type, path, s: 0, hp, max: hp, r: f.r, side, ox: 0, oy: 0, slow: 0, burn: 0, heat: 0, hurt: 0, age: 0, hx: 1, hy: 0, x: 0, y: 0, z: 0, seed: (this.ids * .618) % 1 }; if (path) { e.fly = this.paths[path].air !== undefined; const c = this.paths[path].cells; e.ox = -(c[1][1] - c[0][1]) * side; e.oy = (c[1][0] - c[0][0]) * side; this.locate(e); }
      if (type === 'wary') e.guard = DIRS.findIndex(d => d[0] === -e.hx && d[1] === -e.hy); // held in front, to begin with
      if (type === 'window') { const p = 44 * this.strength; e.spin = 0; e.panes = Array.from({ length: 8 }, () => ({ hp: p, max: p })); }
      if (type === 'moon') e.layer = 0; if (type === 'urn') e.k = this.strength; if (f.boss) e.might = this.strength;
      this.foes.push(e); return e; }
    spill(e, type, n, gap, back = 0, strength = this.strength) { // what was inside rolls out
      const s = this.strength; this.strength = strength; for (let i = 0; i < n; i++) { const c = this.spawn(type, e.path, 0); c.n = e.n + i; c.s = Math.max(0, e.s + back + i * gap); c.ox = c.oy = 0; c.age = .6; this.locate(c); } this.strength = s;
    }
    addOrb(o) {
      if (this.orbs.length >= (this.map.orbs || MOST)) { let f = null, n = 0; for (const q of this.orbs) if (!q.dead) { n++; if (!f || q.power * q.left < f.power * f.left) f = q; } if (n >= (this.map.orbs || MOST) && f) f.dead = true; }
      const n = { cx: o.cx, cy: o.cy, dir: o.dir, lev: o.lev, t: o.t, power: o.power, tint: o.tint, left: o.left, kills: o.kills || 0, id: this.ids++, near: new Set(o.near || []), dead: false, climb: o.climb || 0, gap: o.gap || 1.6 / RATE, run: 0 }; this.spot(n); this.orbs.push(n); return n;
    }
    spot(o) { o.x = o.cx + DIRS[o.dir][0] * o.t; o.y = o.cy + DIRS[o.dir][1] * o.t; const cx = Math.round(o.x), cy = Math.round(o.y), k = this.inside(cx, cy) ? this.key(cx, cy) : -1; o.z = k >= 0 && this.ramp[k] >= 0 && this.lev[k] >= 0 && o.climb ? this.floor(o.x, o.y) : o.lev; }
    end(o, how) { o.dead = true; this.emit('fade', { x: o.x, y: o.y, z: o.z, how, tint: o.tint, power: o.power }); }
    // may an orb at this level go from its cell into the next? Slopes carry it up or down, higher ground stops it.
    enter(o, x, y) {
      if (this.spans.length && (o.dir & 1)) for (const s of this.spans) if (s.up && o.lev === s.lev && x === s.wall[0][0] && Math.min(y, o.cy) === Math.min(s.wall[0][1], s.wall[1][1]) && Math.max(y, o.cy) === Math.max(s.wall[0][1], s.wall[1][1])) return 'stone';
      if (!this.inside(x, y)) return 'edge'; const k = this.key(x, y), l = this.lev[k]; if (l < 0) return this.sealed && this.sealed[k] > o.lev ? 'stone' : ''; const u = this.ramp[k];
      if (u >= 0) { if (o.lev === l && o.dir === u) { o.climb = 1; return ''; } if (o.lev === l + 1 && o.dir === (u + 2) % 4) { o.climb = -1; return ''; } return o.lev <= l ? 'stone' : ''; }
      if (l > o.lev) return 'stone'; if (this.block[k] && o.lev <= l + 1 && o.lev >= l) return 'stone'; const seal = this.seals.get(k); if (seal && !(seal.rot & 1) && o.lev === l && !strong(o)) return 'seal'; const lamp = this.lampAt(x, y); return lamp && o.lev === l ? 'stone' : '';
    }
    moveOrb(o, d) {
      const was = o.t, x0 = o.x, y0 = o.y, z0 = o.z; o.t += d;
      if (was < .5 && o.t >= .5) { if (o.leave) { o.lev += o.leave; o.leave = 0; o.climb = 0; } const why = this.enter(o, o.cx + DIRS[o.dir][0], o.cy + DIRS[o.dir][1]); if (why === 'edge' && o.left > 12) o.left = 12; else if (why && why !== 'edge') { this.spot(o); this.linger(o, o.dir, o.run, o.x, o.y, o.power, o.tint); if (why === 'seal') { const [dx, dy] = DIRS[o.dir], q = this.seals.get(this.key(o.cx + dx, o.cy + dy)); this.emit('seal', { x: q.x, y: q.y, seal: q, on: false, power: o.power, tint: o.tint }); } return this.end(o, why); } }
      while (o.t >= 1 && !o.dead) {
        const dir0 = o.dir, pow0 = o.power, tint0 = o.tint, px = o.cx + DIRS[o.dir][0], py = o.cy + DIRS[o.dir][1], run0 = o.run;
        o.t -= 1; o.cx += DIRS[o.dir][0]; o.cy += DIRS[o.dir][1]; o.left--; if (o.climb) o.leave = o.climb;
        if (this.lanterns.length && !o.climb) { const l = this.lanternAt(o.cx, o.cy); if (l && l.lev === o.lev) { if (!l.big || strong(o)) { if (!this.lit(l)) this.emit('kindle', { l, x: l.x, y: l.y }); l.till = this.time + 3; } else this.emit('unlit', { l, x: l.x, y: l.y }); } }
        if (this.spans.length && !o.climb) { const s = this.sunAt(o.cx, o.cy); if (s && s.lev === o.lev) { const on = !s.big || strong(o); this.emit('sunlit', { span: s, on, x: s.x, y: s.y }); if (on) s.till = this.time + 3; } }
        if (this.wards.length) { const w = this.wardAt(o.cx, o.cy); if (w && w.lev === o.lev && !o.climb) { this.spot(o); return this.wake(o, w); } } if (this.rings.length && !o.climb) { const r = this.ringAt(o.cx, o.cy); if (r && r.lev === o.lev) { o.cx = r.to.x; o.cy = r.to.y; o.lev = r.to.lev; r.lit = r.to.lit = 1; this.emit('warp', { from: r, to: r.to, tint: o.tint, x: r.x }); } } if (this.seals.size && !o.climb) { const q = this.seals.get(this.key(o.cx, o.cy)); if (q && q.lev === o.lev) { const on = !q.set && strong(o); if (!on) { o.dir = reflect(o.dir, q.rot); o.left -= TURN; } this.emit('seal', { x: q.x, y: q.y, seal: q, on, power: o.power, tint: o.tint }); } } if (this.panes.length && !o.climb) { const q = this.paneAt(o.cx, o.cy); if (q && q.lev === o.lev && o.tint !== ALL) { o.tint = q.tint; if (!this.scouting) q.lit = 1; this.emit('tint', { pane: q, x: q.x, tint: q.tint }); } } if (this.inside(o.cx, o.cy)) { const p = this.pieces.get(this.key(o.cx, o.cy)); if (p && !o.climb && this.lev[this.key(o.cx, o.cy)] === o.lev) this.touch(o, p); } if (o.dead || o.dir !== dir0 || o.cx !== px || o.cy !== py) this.linger(o, dir0, run0, px, py, pow0, tint0, o.t); if (!o.dead && o.left <= 0) { this.spot(o); this.linger(o, o.dir, o.run, o.x, o.y, o.power, o.tint); return this.end(o, 'old'); }
      }
      if (o.dead) return; this.spot(o); o.run = o.face === o.dir && o.z === z0 && Math.abs(o.x - x0 - DIRS[o.dir][0] * d) + Math.abs(o.y - y0 - DIRS[o.dir][1] * d) < .01 ? o.run + d : 0; o.face = o.dir; if (this.ram && o.z < 1.2 && this.walled(o.x, o.y)) return this.end(o, 'ram');
      const base = this.lamps.find(l => l.type === 'beacon'); for (const e of this.foes) {
        if (e.dead || base && Math.round(e.x) === base.x && Math.round(e.y) === base.y) continue; /* whoever has reached the foot of the lighthouse is under its light */ const along = o.dir % 2, r = e.r + .17; let dx = e.x - o.x - (along ? e.ox : 0), dy = e.y - o.y - (along ? 0 : e.oy); const back = -dx * DIRS[o.dir][0] - dy * DIRS[o.dir][1]; if (back > 0 && back < 6) { const lag = Math.min(back, o.run, this.wake_(e, o.gap)); dx += DIRS[o.dir][0] * lag; dy += DIRS[o.dir][1] * lag; } // light down a lane hits everyone in it, however far to the side they walk
        if (dx * dx + dy * dy >= r * r || Math.abs(e.z - o.z) > .55) { if (o.near.size) o.near.delete(e.id); continue; }
        if (o.near.has(e.id) || e.sure || !e.fly && !e.home && !this.inside(Math.round(e.x), Math.round(e.y)) /* not out of its gate yet */ || this.ram && this.behind(e.x - dx, e.y - dy, e.x, e.y)) continue; o.near.add(e.id); this.hit(o, e); if (o.dead) return;
      }
    }
    wake(o, w) { w.lit = 1; this.end(o, 'ward'); this.emit('ward', { ward: w, x: w.x, y: w.y }); if (this.phase !== 'play' || this.done) return; this.woken++; if (this.scouting) { this.pain = (this.pain || 0) + .5; if (this.woke) this.woke.add(w.id); } else if (this.test) { this.phase = 'lost'; this.emit('lost', { ward: w }); } }
    // where light turns aside or stops, the lane it came down stays lit exactly as long as if it had gone straight on
    linger(o, dir, run, x, y, power, tint, past = 0) { if (run > .3 && this.foes.length) this.glow.push({ of: o, dir, run: Math.min(run, 6), x, y, z: o.z, far: past - SPEED * (this.dt || .016), power, tint, gap: o.gap, near: new Set(o.near) }); }
    embers(d) {
      let n = 0; for (const g of this.glow) { g.far += d; if (g.far < 5.1 && !g.dead) this.glow[n++] = g; } this.glow.length = n; const base = n && this.lamps.find(l => l.type === 'beacon');
      for (const g of this.glow) for (const e of this.foes) {
        if (g.dead) break; if (e.dead || e.sure || g.near.has(e.id) || Math.abs(e.z - g.z) > .55 || base && Math.round(e.x) === base.x && Math.round(e.y) === base.y) continue; const w = this.wake_(e, g.gap); if (w < g.far) continue;
        const [hx, hy] = DIRS[g.dir], along = g.dir % 2, r = e.r + .17, ex = e.x - (along ? e.ox : 0), ey = e.y - (along ? 0 : e.oy), back = (g.x - ex) * hx + (g.y - ey) * hy, lag = Math.max(0, Math.min(back, g.run, w - g.far)), dx = ex - g.x + hx * lag, dy = ey - g.y + hy * lag; if (dx * dx + dy * dy >= r * r) continue;
        if (!e.fly && !e.home && !this.inside(Math.round(e.x), Math.round(e.y)) || this.ram && this.behind(e.x - dx, e.y - dy, e.x, e.y)) continue; g.near.add(e.id);
        const q = { x: e.x - dx, y: e.y - dy, z: g.z, dir: g.dir, power: g.power, tint: g.tint, gap: g.gap, near: g.near, left: 99, kills: 0, cx: Math.round(e.x), cy: Math.round(e.y), lev: Math.round(g.z), t: 0 }; this.hit(q, e); if (q.dead) g.dead = true; if (g.of && !g.of.dead) g.of.power *= q.power / g.power; g.power = q.power;
      }
    }
    // the trail an orb leaves still burns for a moment: just long enough that nobody gets across a lit lane between two shots
    wake_(e, gap) {
      if (!FOES[e.type].speed /* nothing to catch up with */ || WAKE === 'none' || e.panes || FOES[e.type].mirror || e.type === 'turner' || e.type === 'prism' || e.type === 'moon') return 0; if (WAKE !== 'even') return SPEED * +WAKE;
      const D = 2 * (e.r + .17) / (FOES[e.type].speed * (this.map.pace || 1) * (e.slow > 0 ? .5 : 1)); return SPEED * Math.min(.8, Math.max(0, Math.ceil(D / gap - .1) * gap - D));
    }
    snap(o, dir) { o.cx = Math.round(o.x); o.cy = Math.round(o.y); o.t = 0; o.dir = dir; o.climb = 0; this.spot(o); } // an orb turned in the middle of a lane goes back onto the grid
    touch(o, p) {
      p.lit = 1; if (this.hunt) { p.busy = (p.busy || 0) * Math.exp(((p.seen || 0) - this.time) / 5) + 1; p.seen = this.time; } this.emit('touch', { x: p.x, y: p.y, piece: p, tint: o.tint, power: o.power });
      if (p.type === 'portal') { const q = this.twin(p); if (q) { q.lit = 1; o.cx = q.x; o.cy = q.y; o.lev = this.lev[this.key(q.x, q.y)]; this.emit('warp', { from: p, to: q, tint: o.tint }); } return; }
      if (p.type === 'well') {
        p.held.push({ power: o.power, tint: o.tint, left: o.left, gap: o.gap }); o.dead = true;
        if (p.held.length >= 3) { const h = p.held; p.held = []; const gap = h.reduce((s, a) => s + a.gap, 0); const tint = h.reduce((s, a) => s | a.tint, 0); this.addOrb({ cx: o.cx, cy: o.cy, dir: o.dir, lev: o.lev, t: o.t, power: h.reduce((s, a) => s + a.power, 0) * (tint === ALL ? 2 : 1), tint, left: Math.min(...h.map(a => a.left)), gap }); this.emit('pour', { x: p.x, y: p.y, tint }); } return;
      }
      const out = pass(p, o); o.dir = out[0].dir; o.power = out[0].power; o.tint = out[0].tint; o.left = out[0].left; if (out[1]) this.addOrb({ cx: o.cx, cy: o.cy, dir: out[1].dir, lev: o.lev, t: o.t, power: out[1].power, tint: o.tint, left: out[1].left, kills: o.kills, near: o.near, gap: o.gap });
    }
    hit(o, e) {
      const f = FOES[e.type], was = o.dir; if (this.lanterns.length && !this.seen(e.x, e.y)) return this.emit('through', { foe: e, dark: 1 }); if (e.type === 'clear' && o.tint || f.need && (o.tint & f.need) !== f.need) return this.emit('through', { foe: e });
      if (f.turns ? this.closed(e, was) : f.shut ? f.shut.includes(DIRS[was][0] * e.hx + DIRS[was][1] * e.hy) : e.type === 'wary' && e.guard === was) { /* -1 is head on, 1 from behind, 0 from the side */ o.dead = true; e.hurt = .4; return this.emit('blocked', { x: o.x, y: o.y, z: o.z, foe: e, dir: o.dir, tint: o.tint }); }
      if (e.panes) { const [dx, dy] = DIRS[was], n = ((Math.round((Math.atan2(-dy, -dx) - e.spin) / (Math.PI / 4)) % 8) + 8) % 8, p = e.panes[n];
        if (p.hp > 0) { p.hp -= o.power; e.hurt = .7; if (o.tint & BLUE) e.slow = .8; this.emit('hit', { x: o.x, y: o.y, z: o.z, foe: e, dir: was, power: o.power, pane: n }); if (p.hp <= 0) { this.emit('pane', { x: e.x, y: e.y, z: e.z, foe: e, n, dir: was }); this.spill(e, 'sliver', 2, .4, .5); } o.left--; o.power *= WEAR; this.snap(o, (was + 2) % 4); return; } }
      const power = o.power; this.damage(e, power, o, o.dir); if (e.type === 'wary') e.guard = was; if (e.home) { this.end(o, 'heart'); }
      if (o.tint & BLUE) e.slow = f.boss ? .8 : 2.2; if (o.tint & AMBER && !e.dead) { e.heat = Math.max(e.burn > 0 ? e.heat : 0, power * .32 * RATE); e.burn = 3; }
      if (o.tint & ROSE) { this.emit('spread', { x: e.x, y: e.y, z: e.z }); this.around(e, 1.35, power / 2, o); } if (o.tint !== ALL) o.power *= WEAR;
      if (e.type === 'onyx' || f.swallow || e.type === 'moon' && e.layer === 2) { o.dead = true; return this.emit('drink', { x: e.x, y: e.y, z: e.z, foe: e, dir: was }); }
      if (e.type === 'turner' || f.mirror || e.type === 'moon' && e.layer === 1) { e.flip = (e.flip || 0) ^ 1; const d = reflect(o.dir, e.flip ? 1 : 3); this.snap(o, d); this.emit('turned', { x: e.x, y: e.y, z: e.z, foe: e }); }
      else if (e.type === 'prism') { o.power /= 2; const a = (o.dir + 1) % 4, b = (o.dir + 3) % 4; this.snap(o, a); this.addOrb({ cx: o.cx, cy: o.cy, dir: b, lev: o.lev, t: 0, power: o.power, tint: o.tint, left: o.left, kills: o.kills, near: o.near, gap: o.gap }); this.emit('turned', { x: e.x, y: e.y, z: e.z, foe: e }); }
    }
    around(e, r, amount, o) { for (const f of [...this.foes]) if (f !== e && !f.dead && !(f.home && f.type === 'heart') /* the stone round it takes the blast */ && (f.fly || f.home || this.inside(Math.round(f.x), Math.round(f.y))) && (!this.lanterns.length || this.seen(f.x, f.y)) && f.type !== 'clear' && !(FOES[f.type].need && ((o ? o.tint : 0) & FOES[f.type].need) !== FOES[f.type].need) && !(f.panes && f.panes.some(p => p.hp > 0)) && Math.abs(f.z - e.z) < .8 && Math.hypot(f.x - e.x, f.y - e.y) < r && !this.behind(e.x, e.y, f.x, f.y)) { this.damage(f, amount, o, o ? o.dir : 0); if (o && o.tint & BLUE) f.slow = 2.2; } }
    // which way it is closed, told by the way the light is going: 0 from behind, 2 from the front. Two sides next to each other at a time
    closed(e, dir) { const at = Math.abs(e.hx) > Math.abs(e.hy) ? (e.hx > 0 ? 0 : 2) : e.hy > 0 ? 1 : 3, rel = (dir - at + 4) % 4; return rel === 2 || rel === 3; }
    damage(e, amount, o, dir, quiet) { if (e.sure) return; if (e.type === 'wary' && !quiet) amount = Math.min(amount, e.max / 3 + 1e-6); /* three hits at the least, and it turns after each */ if (e.home && this.test && this.phase !== 'play') return;
      if (e.dead) return; const f = FOES[e.type]; if (f.final && e.shell > this.time) { if (!quiet) this.emit('dull', { x: e.x, y: e.y, z: e.z, foe: e }); return; }
      if (!quiet && (f.armour || e.type === 'moon' && e.layer === 0)) { amount -= (f.armour || 4) / (o && o.gap < .5 ? 1 : RATE); if (amount <= 0) return this.emit('dull', { x: e.x, y: e.y, z: e.z, foe: e }); }
      if (f.final) { const m = f.thirds.length + 1, low = e.max * (m - 1 - (e.third || 0)) / m; if (low > 0 && e.hp - amount <= low) { amount = e.hp - low; e.shell = this.time + 5; e.burn = 0; this.crashes(e); } } // one layer at a time: nothing goes straight through to the next
      e.hp -= amount; if (!quiet) e.hurt = 1;
      if (f.thirds) { const m = f.final ? f.thirds.length + 1 : 3, n = Math.min(m - 1, m - Math.ceil(Math.max(0, e.hp) / e.max * m - 1e-6)); while ((e.third || 0) < n) { e.third = (e.third || 0) + 1; this.emit('third', { x: e.x, y: e.y, z: e.z, foe: e, n: e.third }); const [ty, many] = Array.isArray(f.thirds[0]) ? f.thirds[e.third - 1] : f.thirds; this.spill(e, ty, many, .6, -.9, e.might); } }
      if (e.hp <= 0 && f.reborn && !e.again) { e.again = 1; e.hp = e.max * .5; e.burn = 0; this.emit('reborn', { x: e.x, y: e.y, z: e.z, foe: e }); return; }
      if (e.hp > 0) { if (!quiet) this.emit('hit', { x: e.x, y: e.y, z: e.z, foe: e, dir, power: amount }); return; }
      if (e.type === 'moon' && e.layer < 2) { e.layer++; e.hp = e.max; e.burn = 0; this.emit('shell', { x: e.x, y: e.y, z: e.z, foe: e, dir, layer: e.layer }); this.spill(e, e.layer === 1 ? 'bead' : 'sliver', 5, .45, -.8); return; }
      e.dead = true; this.broken++; if (o) { o.kills++; this.best = Math.max(this.best, o.kills); } this.pay(e); this.emit('shatter', { x: e.x, y: e.y, z: e.z, foe: e, dir, line: o ? o.kills : 1, tint: o ? o.tint : AMBER }); if (f.final && this.phase === 'play') return this.fallen();
      if (e.type === 'urn') this.spill(e, 'bead', 3, .5, -.5, e.k); if (e.type === 'ember') { this.emit('burst', { x: e.x, y: e.y, z: e.z }); this.around(e, 1.7, e.max * .9, null); }
    }

    scout(ghost) { const c = this.copy(); c.scouting = true; if (ghost) c.place(ghost.type, ghost.x, ghost.y, ghost.rot); c.lost = 0; c.woken = 0; c.begin(); return c; }
    look(ms) { const end = performance.now() + ms; while (this.phase === 'play') { for (let i = 0; i < 10 && this.phase === 'play'; i++) this.step(1 / 60); if (performance.now() > end) return false; } return true; } // true when the wave is over
    copy() { const c = Object.create(Object.getPrototypeOf(this)); for (const k in this) c[k] = this[k]; c.events = []; c.pits = new Set(this.pits); for (const k of ['lev', 'ramp', 'rot', 'block']) c[k] = this[k].slice(); for (const k of ['kind', 'allowed', 'shown']) c[k] = this[k].slice(); c.paths = { ...this.paths }; c.seals = new Map(this.seals); c.wards = this.wards.map(w => ({ ...w })); c.lanterns = this.lanterns.map(l => ({ ...l })); c.spans = this.spans.map(q => ({ ...q })); c.rings = this.rings.map(r => ({ ...r })); for (const r of c.rings) r.to = c.rings.find(q => q.id === r.to.id); if (this.stock) c.stock = { ...this.stock }; c.through = {}; c.woke = new Set(); c.pieces = new Map([...this.pieces].map(([k, p]) => [k, { ...p, held: p.held.map(h => ({ ...h })) }])); c.lamps = this.lamps.map(l => ({ ...l })); c.orbs = this.orbs.map(o => ({ ...o, near: new Set(o.near), tail: null })); c.glow = this.glow.map(g => ({ ...g, near: new Set(g.near) })); c.foes = this.foes.map(e => e.panes ? { ...e, panes: e.panes.map(p => ({ ...p })) } : { ...e }); c.queue = this.queue.map(q => ({ ...q })); if (this.ram) c.ram = { ...this.ram }; c.jobs = this.jobs.map(j => ({ ...j })); if (this.loop) c.loop = { ...this.loop }; if (this.press) c.press = this.press.map(p => ({ ...p })); if (this.hunt) c.hunt = { ...this.hunt, last: this.hunt.last.slice() }; if (this.storm) c.storm = { ...this.storm }; return c; }

    // the line light would follow, for drawing; `ghost` tries out one more piece
    trace(ghost, cap = 700) {
      const sorts = this.seals.size || this.allowed.includes('sorter'); this.mount(); const steps = [], gone = ghost && ghost.skip && this.at(ghost.skip.x, ghost.skip.y), guns = this.lamps.filter(l => !gone || l.pid !== gone.id); if (ghost && ghost.type === 'cannon') guns.push({ x: ghost.x, y: ghost.y, dir: (ghost.rot >> 1) & 3, power: 10 / RATE }); const todo = guns.flatMap(l => l.type === 'beacon' ? [0, 1, 2, 3].map(dir => ({ ...l, dir })) : [l]).map(l => ({ cx: l.x, cy: l.y, dir: l.dir, lev: this.lev[this.key(l.x, l.y)], power: l.power, tint: 0, left: REACH, climb: 0 })), gk = ghost ? this.key(ghost.x, ghost.y) : -1, twin_ = ghost && this.fold ? { ...ghost, x: this.W - 1 - ghost.x, rot: this.flip(ghost.type, ghost.rot) } : null, gt = twin_ ? this.key(twin_.x, twin_.y) : -1, off = ghost && ghost.skip ? this.key(ghost.skip.x, ghost.skip.y) : -1, seen = new Set();
      while (todo.length && steps.length < cap) {
        let o = todo.shift(), last = 0; while (o && steps.length < cap) {
          if (o.left <= 0) break; const mark = [o.cx, o.cy, o.dir, o.lev, o.tint, sorts ? Math.min(6, Math.floor(o.power * RATE / 5 + .01)) : ''].join(); if (seen.has(mark)) break; seen.add(mark); const x = o.cx + DIRS[o.dir][0], y = o.cy + DIRS[o.dir][1], q = { ...o, lev: o.lev + (o.climb || 0), climb: 0 }, why = this.enter(q, x, y), z0 = o.z ?? o.lev; let z1 = o.lev; if (q.climb) z1 = this.lev[this.key(x, y)] + .5; else if (o.climb) z1 = o.lev + o.climb;
          steps.push({ climb: q.climb || o.climb, x0: o.cx, y0: o.cy, z0, x: why ? o.cx + DIRS[o.dir][0] * (why === 'edge' ? 3 : .48) : x, y: why ? o.cy + DIRS[o.dir][1] * (why === 'edge' ? 3 : .48) : y, z1, tint: o.tint, power: o.power, path: !why && this.onPath(x, y) }); if (why) break; if (this.ram && z0 < 1.2) { let cut = 0; for (let i = 1; i <= 10 && !cut; i++) if (this.walled(o.cx + DIRS[o.dir][0] * i / 10, o.cy + DIRS[o.dir][1] * i / 10)) cut = i / 10; if (cut) { const l = steps[steps.length - 1]; l.x = o.cx + DIRS[o.dir][0] * (cut - .05); l.y = o.cy + DIRS[o.dir][1] * (cut - .05); break; } } if (this.wards.length) { const w = this.wardAt(x, y); if (w && w.lev === (o.climb ? o.lev + o.climb : o.lev)) { steps[steps.length - 1].ward = w; break; } }
          o = { ...o, cx: x, cy: y, lev: o.climb ? o.lev + o.climb : o.lev, climb: q.climb, z: z1, left: o.left - 1 }; if (++last > 200) break; if (o.climb) continue; if (this.rings.length) { const r = this.ringAt(x, y); if (r && r.lev === o.lev) { o.cx = r.to.x; o.cy = r.to.y; o.lev = r.to.lev; o.z = o.lev; continue; } }
          if (this.seals.size) { const q = this.seals.get(this.key(x, y)); if (q && q.lev === o.lev) { if (q.set || !strong(o)) o = turned(o, reflect(o.dir, q.rot)); continue; } }
          if (this.panes.length) { const q = this.paneAt(x, y); if (q && q.lev === o.lev && o.tint !== ALL) { o = { ...o, tint: q.tint }; continue; } }
          const k = this.key(x, y), p = k === gk ? ghost : k === gt ? twin_ : k === off ? null : this.pieces.get(k); if (!p || this.lev[k] !== o.lev) continue; if (p.type === 'well') { o.power *= 3; continue; } if (p.type === 'portal') { const t = p.id ? this.twin(p) : null; if (t && k !== off) { o.cx = t.x; o.cy = t.y; o.lev = this.lev[this.key(t.x, t.y)]; o.z = o.lev; } continue; }
          const out = pass(p, o); o = out[0]; if (out[1]) todo.push({ ...out[1] });
        }
      }
      return steps;
    }
  }
  return { DIRS, N8, SPEED, RATE, STRONG, SEAL, strong, PIECES, FOES, BLUE, ROSE, AMBER, ALL, Battle, expand, reflect, pass, slant };
})();
if (typeof module !== 'undefined') module.exports = Deep;
