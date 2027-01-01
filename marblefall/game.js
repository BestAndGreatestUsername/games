// right-clicking a picture or a button must not open the browser's own menu, and pictures must not be dragged off the page
for (const t of ['contextmenu', 'dragstart']) document.addEventListener(t, e => e.preventDefault());
// Slow light: the board on screen, the pointer, the panels.
{
  const $ = id => document.getElementById(id), { W, H, DIRS, N8, PIECES, FOES, LEVELS, key, inside } = Sim, { TAU, clamp, mix, canvas, rgba } = Art;
  const cv = $('board'), top = cv.getContext('2d'), lit = $('light'); let ctx = top; if (!/plain/.test(location.hash)) Stage.init(lit); const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- what is remembered in this browser ----------
  const KEY = 'slow-light-1', mem = { marks: {}, best: {}, seen: {}, run: null, mute: false, music: .6, fx: 1 };
  try { Object.assign(mem, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } };
  Sound.set(!mem.mute); Sound.level('music', mem.music); Sound.level('fx', mem.fx);

  // ---------- state ----------
  let G, levelIndex = 0, home = true, tool = null, rot = 1, hover = null, picked = null, drag = null, speed = 1, ease = 1, undo = [], before = null;
  let c = 40, ox = 0, oy = 0, flip = false, dpr = 1, ground = null, glow = null, glowTick = 0, tex = {};
  let shards = [], blooms = [], sparks = [], rings = [], nums = [], now = 0, acc = 0, trace = null, ghostTrace = null, ghostKey = '', shownGlass = 0, dim = 0, hush = 0, sun, motes = [];

  const P = (x, y) => flip ? [ox + (y + .5) * c, oy + (x + .5) * c] : [ox + (x + .5) * c, oy + (y + .5) * c];
  const V = (x, y) => flip ? [y, x] : [x, y];

  // ---------- stone ----------
  const VERDE = Studio.FLOOR, ROSSO = { uF1: [.17, .055, .075], uF2: [.40, .15, .17], uF3: [.88, .74, .66], uF4: [.88, .74, .66] };
  const HALLS = [ // each four levels stand in a hall of their own
    { floor: VERDE, path: ROSSO, tone: '#1a4a40', line: '#7a3b45' },
    { floor: { uF1: [.030, .052, .125], uF2: [.085, .150, .315], uF3: [.70, .76, .86], uF4: [.74, .62, .36] }, path: { uF1: [.20, .115, .075], uF2: [.45, .30, .205], uF3: [.90, .81, .66], uF4: [.9, .8, .66] }, tone: '#1b2c58', line: '#8a6248' },
    { floor: { uF1: [.020, .020, .026], uF2: [.082, .080, .092], uF3: [.72, .71, .70], uF4: [.86, .64, .28] }, path: { uF1: [.13, .035, .055], uF2: [.36, .10, .13], uF3: [.86, .68, .50], uF4: [.9, .7, .5] }, tone: '#1d1c22', line: '#70303c' },
    { floor: { uF1: [.040, .016, .062], uF2: [.135, .062, .190], uF3: [.80, .70, .86], uF4: [.84, .64, .34] }, path: { uF1: [.022, .085, .080], uF2: [.075, .230, .205], uF3: [.72, .88, .80], uF4: [.86, .74, .48] }, tone: '#2c1b3a', line: '#2f5f57' },
  ], hall = i => HALLS[i < 12 ? Math.floor(i / 4) : 3];
  let ready = !Stage.ok, glazed = Stage.ok, quality = 1, slow = 0, seen = 0, under, over, obj, occ, uc, vc, bc, kc, half = .5; const FIRST = ['floor', 'breccia', 'rim', 'mirror', 'splitter', 'cobalt', 'rose', 'lens', 'lamp', 'bead', 'gloss', 'sliver'], began = performance.now();
  if (Stage.ok) Studio.warm(FIRST); // the rest follow once these are done

  // ---------- size and ground ----------
  let was = '';
  const fits = () => { const s = $('stage').getBoundingClientRect(); return was === Math.round(s.width) + 'x' + Math.round(s.height); };
  function resize() {
    const s = $('stage').getBoundingClientRect(); if (s.width < 10 || s.height < 10) return; was = Math.round(s.width) + 'x' + Math.round(s.height);
    flip = s.height > s.width * 1.05; const w = (flip ? H : W) + .56, h = (flip ? W : H) + .56, size = Math.min(s.width / w, s.height / h, 104);
    dpr = Math.min(window.devicePixelRatio || 1, 2); while (size * w * dpr * size * h * dpr > 2.6e6 * quality) dpr *= .92;
    cv.style.width = size * w + 'px'; cv.style.height = size * h + 'px'; cv.width = Math.round(size * w * dpr); cv.height = Math.round(size * h * dpr);
    c = size * dpr; ox = oy = .28 * c; glazed = Stage.ok && Studio.ok; lit.hidden = !glazed; if (glazed) layers(); shards = []; sparks = []; rings = []; nums = [];
    glow = canvas(cv.width / 3, cv.height / 3); sun = Art.windows(cv.width / 4, cv.height / 4); motes = Array.from({ length: 46 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, z: .3 + Math.random() * .7, p: Math.random() * 9 })); if (G && ready) paintGround(); place();
  }
  function layers() { // floor light, air light, things that stand, and what blocks the light
    lit.width = cv.width; lit.height = cv.height; lit.style.width = cv.style.width; lit.style.height = cv.style.height; half = c > 70 ? .5 : .7; const make = k => canvas(cv.width * k, cv.height * k);
    under = make(half); over = make(half); obj = make(1); occ = make(.25); [uc, vc, bc, kc] = [under, over, obj, occ].map(q => q.getContext('2d')); Stage.resize(c, ox, oy, flip ? H : W, flip ? W : H); Studio.forget(); for (const k in icons) delete icons[k];
  }
  function paintHall(mini) {
    const h = hall(levelIndex), w = mini ? mini[0] : cv.width, t = mini ? mini[1] : cv.height, gw = flip ? H : W, gh = flip ? W : H, L = LEVELS[levelIndex], brass = (x, a = 1) => { const g = x.createLinearGradient(0, 0, w, t); [[0, '#e9c98a'], [.2, '#a67a38'], [.42, '#f0d59c'], [.62, '#94692c'], [.82, '#dcb873'], [1, '#8a6026']].forEach(s => g.addColorStop(...s)); return g; };
    Art.stones(h.floor, h.path); const whole = Studio.picture('rim', w, t, { uSpan: c, uOrg: [ox, oy], uK: 3, uF1: [.76, .76, .735], uF2: [.93, .925, .905], uF3: [.42, .45, .47] }, 1); const x = whole.getContext('2d'), k = levelIndex * 5 + 1;
    x.drawImage(Studio.picture('floor', w, t, { uSpan: c, uOrg: [ox, oy], uK: k, ...h.floor }, 1), ox, oy, gw * c, gh * c, ox, oy, gw * c, gh * c);
    const high = canvas(w, t), y = high.getContext('2d'); y.fillStyle = '#d0d0d0'; y.fillRect(0, 0, w, t); y.fillStyle = '#808080'; y.fillRect(ox, oy, gw * c, gh * c);
    const joint = Math.max(1, c * .016), on = new Set(G.pathCells), isPath = (i, j) => on.has(flip ? key(j, i) : key(i, j));
    for (let i = 1; i < gw; i++) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(ox + i * c - joint / 2, oy, joint, gh * c); y.fillStyle = '#626262'; y.fillRect(ox + i * c - joint, oy, joint * 2, gh * c); }
    for (let j = 1; j < gh; j++) { x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(ox, oy + j * c - joint / 2, gw * c, joint); y.fillStyle = '#626262'; y.fillRect(ox, oy + j * c - joint, gw * c, joint * 2); }
    for (let i = 1; i < gw; i++) for (let j = 1; j < gh; j++) { // a small brass stud where four slabs meet
      if ((i + j) % 2 || [[i, j], [i - 1, j], [i, j - 1], [i - 1, j - 1]].some(q => isPath(...q))) continue; const u = ox + i * c, v = oy + j * c, r = c * .075, dia = (q, s) => { q.beginPath(); q.moveTo(u, v - s); q.lineTo(u + s, v); q.lineTo(u, v + s); q.lineTo(u - s, v); q.closePath(); q.fill(); };
      x.fillStyle = 'rgba(0,0,0,.6)'; dia(x, r * 1.3); x.fillStyle = brass(x); dia(x, r); y.fillStyle = '#9a9a9a'; dia(y, r);
    }
    const line = q => { q.beginPath(); for (const p of L.paths) p.forEach(([a, b], i) => { const [u, v] = P(a, b); q[i ? 'lineTo' : 'moveTo'](u, v); }); }, stroke = (q, s, wd) => { line(q); q.strokeStyle = s; q.lineWidth = c * wd; q.stroke(); };
    for (const q of [x, y]) { q.save(); q.beginPath(); q.rect(ox, oy, gw * c, gh * c); q.clip(); q.lineJoin = 'miter'; q.lineCap = 'square'; }
    stroke(x, 'rgba(0,0,0,.55)', .985); stroke(x, brass(x), .955); stroke(x, 'rgba(12,4,6,.9)', .895); stroke(x, x.createPattern(Studio.picture('breccia', w, t, { uSpan: c, uOrg: [ox, oy], uK: k + 2, ...h.path }, 1), 'no-repeat'), .865);
    stroke(y, '#a8a8a8', .955); stroke(y, '#3c3c3c', .89); stroke(y, '#4c4c4c', .865);
    for (const q of on) { const [u, v] = P(q % W, Math.floor(q / W)), i = Math.round((u - ox) / c - .5), j = Math.round((v - oy) / c - .5); x.fillStyle = 'rgba(0,0,0,.42)'; y.fillStyle = '#383838'; if (isPath(i + 1, j)) { x.fillRect(u + c * .5 - joint / 2, v - c * .43, joint, c * .86); y.fillRect(u + c * .5 - joint, v - c * .43, joint * 2, c * .86); } if (isPath(i, j + 1)) { x.fillRect(u - c * .43, v + c * .5 - joint / 2, c * .86, joint); y.fillRect(u - c * .43, v + c * .5 - joint, c * .86, joint * 2); } }
    x.lineJoin = y.lineJoin = 'miter'; x.lineCap = y.lineCap = 'butt'; // brass arrows let into the stone
    for (const p of G.paths) for (let i = 1; i < p.length - 2; i += 3) { const [u, v] = P(...p[i]), [a, b] = V(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (a * (p[i][0] - p[i - 1][0]) + b * (p[i][1] - p[i - 1][1]) === 0 && !flip) continue; for (const [q, s, wd] of [[x, 'rgba(0,0,0,.5)', .062], [x, brass(x), .034], [y, '#707070', .036]]) { q.strokeStyle = s; q.lineWidth = c * wd; q.beginPath(); q.moveTo(u - a * c * .055 - b * c * .11, v - b * c * .055 + a * c * .11); q.lineTo(u + a * c * .055, v + b * c * .055); q.lineTo(u - a * c * .055 + b * c * .11, v - b * c * .055 - a * c * .11); q.stroke(); } }
    // the last of the path falls into shadow under its own edge
    x.globalCompositeOperation = 'multiply'; for (const [d, a] of [[.05, .30], [.10, .16]]) { const s = canvas(w, t), z = s.getContext('2d'); z.lineJoin = 'miter'; z.lineCap = 'square'; stroke(z, '#000', .865); z.globalCompositeOperation = 'destination-out'; z.translate(c * d, c * d * .8); stroke(z, '#000', .865); x.globalAlpha = a + .25; x.drawImage(s, 0, 0); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    for (const q of [x, y]) q.restore();
    for (const p of G.paths) { const [u, v] = P(...p[p.length - 1]); for (const [q, s, r] of [[x, 'rgba(0,0,0,.45)', .495], [x, '#e6e3da', .478], [x, brass(x), .425], [x, '#04161a', .405], [y, '#c8c8c8', .478], [y, '#a0a0a0', .43], [y, '#404040', .405]]) { q.fillStyle = s; q.beginPath(); q.arc(u, v, c * r, 0, TAU); q.fill(); } }
    { const a = c * .055; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(ox - a, oy - a * 1.4, gw * c + a * 2, a * .5); x.strokeStyle = brass(x); x.lineWidth = a; x.strokeRect(ox - a / 2, oy - a / 2, gw * c + a, gh * c + a); y.strokeStyle = '#ececec'; y.lineWidth = a; y.strokeRect(ox - a / 2, oy - a / 2, gw * c + a, gh * c + a); const g = x.createLinearGradient(0, oy, 0, oy + c * .16); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(ox, oy, gw * c, c * .16); const l = x.createLinearGradient(ox, 0, ox + c * .13, 0); l.addColorStop(0, 'rgba(0,0,0,.4)'); l.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = l; x.fillRect(ox, oy, c * .13, gh * c); }
    for (const p of G.paths) { // a doorway through the rim, dark inside, with a brass sill
      const [u, v] = P(...p[0]), [a, b] = V(p[1][0] - p[0][0], p[1][1] - p[0][1]), mx = u + a * c * .5, my = v + b * c * .5, bx = mx - (a ? (a > 0 ? c * .28 : 0) : c * .43), by = my - (b ? (b > 0 ? c * .28 : 0) : c * .43), bw = a ? c * .28 : c * .86, bh = b ? c * .28 : c * .86; const g = x.createLinearGradient(mx - a * c * .28, my - b * c * .28, mx + a * c * .5, my + b * c * .5); g.addColorStop(0, '#000'); g.addColorStop(.36, 'rgba(8,3,5,.94)'); g.addColorStop(1, 'rgba(8,3,5,0)');
      x.fillStyle = brass(x); x.fillRect(bx - (a ? 0 : c * .045), by - (b ? 0 : c * .045), bw + (a ? 0 : c * .09), bh + (b ? 0 : c * .09)); x.fillStyle = '#050203'; x.fillRect(bx, by, bw, bh); x.fillStyle = g; x.fillRect(a ? Math.min(mx - a * c * .28, mx + a * c * .5) : mx - c * .43, b ? Math.min(my - b * c * .28, my + b * c * .5) : my - c * .43, a ? c * .78 : c * .86, b ? c * .78 : c * .86); y.fillStyle = '#404040'; y.fillRect(bx, by, bw, bh);
    }
    if (mini) return whole; ground = whole;
    const soft = canvas(w, t), z = soft.getContext('2d'); if ('filter' in z) z.filter = `blur(${Math.max(.6, c * .011)}px)`; z.drawImage(high, 0, 0); Stage.ground(ground, soft);
  }
  const thumbs = [];
  function thumb(i) { // a small painting of a level for the start page
    const was = [G, levelIndex, c, ox, oy, flip]; [G, levelIndex, c, ox, oy, flip] = [new Sim.Game(LEVELS[i]), i, 30, 0, 0, false]; let im;
    try {
      im = paintHall([W * c, H * c]); const x = im.getContext('2d');
      for (const p of G.paths) { const [u, v] = P(...p[p.length - 1]), g = x.createRadialGradient(u - 3, v - 4, 0, u, v, c * .4); g.addColorStop(0, '#a5f4ec'); g.addColorStop(1, '#16707a'); x.fillStyle = g; x.beginPath(); x.arc(u, v, c * .4, 0, TAU); x.fill(); }
      const all = [...LEVELS[i].blocks.map(([a, b]) => [b, () => Art.column(x, ...P(a, b), c)]), ...G.rings.map(q => [q.y, () => Art.portal(x, ...P(q.x, q.y), c)]), ...LEVELS[i].lamps.map(([a, b, d]) => [b, () => { const [u, v] = P(a, b), [p, q] = V(...DIRS[d]); x.globalCompositeOperation = 'lighter'; x.drawImage(Art.halo[0], u - c * 1.5, v - c * 1.5, c * 3, c * 3); x.lineCap = 'round'; const g = x.createLinearGradient(u, v, u + p * c * 5, v + q * c * 5); g.addColorStop(0, 'rgba(255,224,160,.75)'); g.addColorStop(1, 'rgba(255,224,160,0)'); x.strokeStyle = g; x.lineWidth = 4; x.beginPath(); x.moveTo(u, v); x.lineTo(u + p * c * 5, v + q * c * 5); x.stroke(); x.globalCompositeOperation = 'source-over'; Art.lamp(x, u, v, c, [p, q], .8); }])];
      all.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    } finally { [G, levelIndex, c, ox, oy, flip] = was; const h = hall(levelIndex); Art.stones(h.floor, h.path); }
    thumbs[i] = im; const b = $('levels').children[i], s = b && b.querySelector('svg'); if (s) s.replaceWith(im);
  }
  const paintThumbs = () => { chores = LEVELS.flatMap((_, i) => thumbs[i] ? [] : [() => { if (Studio.done(['column', 'lamp', 'portal'])) thumb(i); else chores.push(() => thumb(i)); }, ...Array(9).fill(() => { })]); };
  function paintGround() {
    if (glazed) return paintHall();
    ground = canvas(cv.width, cv.height); const x = ground.getContext('2d'), w = flip ? H : W, h = flip ? W : H, r = Art.seeded(LEVELS[levelIndex].name.length * 97 + 5);
    if (!tex.floor) { tex.floor = Art.marble(960, 590, Art.STONE.floor); tex.path = Art.marble(720, 440, Art.STONE.path); tex.white = Art.marble(420, 260, Art.STONE.white); }
    x.drawImage(tex.white, 0, 0, cv.width, cv.height); x.save(); x.beginPath(); x.rect(ox, oy, w * c, h * c); x.clip();
    x.imageSmoothingQuality = 'high'; x.drawImage(tex.floor, ox, oy, w * c, h * c);
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { // slabs cut from one block, laid side by side
      const v = r(); x.fillStyle = v < .5 ? `rgba(0,0,0,${v * .22})` : `rgba(190,230,214,${(v - .5) * .12})`; x.fillRect(ox + i * c, oy + j * c, c, c);
      x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(ox + i * c, oy + j * c, c, Math.max(1, c * .016)); x.fillRect(ox + i * c, oy + j * c, Math.max(1, c * .016), c);
      x.fillStyle = 'rgba(210,240,226,.13)'; x.fillRect(ox + i * c, oy + j * c + c * .016, c, Math.max(1, c * .012)); x.fillRect(ox + i * c + c * .016, oy + j * c, Math.max(1, c * .012), c);
    }
    const line = () => { x.beginPath(); for (const p of LEVELS[levelIndex].paths) p.forEach(([a, b], i) => { const [u, v] = P(a, b); x[i ? 'lineTo' : 'moveTo'](u, v); }); };
    x.lineJoin = 'miter'; x.lineCap = 'square'; line(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = c * .99; x.stroke(); line(); x.strokeStyle = '#cfc5ae'; x.lineWidth = c * .93; x.stroke();
    const pt = canvas(cv.width, cv.height), y = pt.getContext('2d'); y.drawImage(tex.path, 0, 0, cv.width, cv.height); line(); x.strokeStyle = x.createPattern(pt, 'repeat'); x.lineWidth = c * .86; x.stroke();
    for (const k of G.pathCells) { const [u, v] = P(k % W, Math.floor(k / W)), q = r(); x.fillStyle = `rgba(0,0,0,${q * .16})`; x.fillRect(u - c * .43, v - c * .43, c * .86, c * .86); }
    x.strokeStyle = 'rgba(240,226,200,.5)'; x.lineWidth = c * .035; x.lineCap = 'round'; x.lineJoin = 'round'; // which way they walk
    for (const p of G.paths) for (let i = 1; i < p.length - 2; i += 3) { const [u, v] = P(...p[i]), [a, b] = V(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); x.beginPath(); x.moveTo(u - a * c * .06 - b * c * .12, v - b * c * .06 + a * c * .12); x.lineTo(u + a * c * .07, v + b * c * .07); x.lineTo(u - a * c * .06 + b * c * .12, v - b * c * .06 - a * c * .12); x.stroke(); }
    x.restore();
    let g = x.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, 'rgba(255,255,240,.13)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,10,12,.34)'); x.fillStyle = g; x.fillRect(ox, oy, w * c, h * c);
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(ox, oy, w * c, c * .06); x.fillRect(ox, oy, c * .04, h * c); x.strokeStyle = '#8a7a52'; x.lineWidth = c * .035; x.strokeRect(ox - c * .018, oy - c * .018, w * c + c * .036, h * c + c * .036);
    for (const p of G.paths) { // a doorway through the rim
      const [u, v] = P(...p[0]), [a, b] = V(p[1][0] - p[0][0], p[1][1] - p[0][1]), k = .36; x.fillStyle = '#150c10'; const cx = u + a * c * k, cy = v + b * c * k; x.fillRect(cx - (a ? c * .16 : c * .43), cy - (b ? c * .16 : c * .43), a ? c * .32 : c * .86, b ? c * .32 : c * .86);
    }
  }

  // ---------- light on the floor ----------
  const retrace = () => { trace = G ? pack(G.trace()) : null; ghostKey = ''; };
  function pack(t) { // many passes over one tile become one brighter line
    const m = new Map(), tiles = new Map();
    for (const s of t.steps) {
      const k = Math.min(key(s.x0 + 1, s.y0 + 1), key(s.x + 1, s.y + 1)) * 2 + (s.x0 === s.x ? 1 : 0), e = m.get(k), life = clamp(s.left / Sim.REACH, 0, 1), f = s.power * s.rate / Sim.POWER;
      if (e) { e.f += f; e.life = Math.max(e.life, life); e.tint |= s.tint; } else m.set(k, { ...s, f, life });
      if (s.path) { const q = key(s.x, s.y), a = tiles.get(q); if (a) { a.f += f; a.tint |= s.tint; } else tiles.set(q, { x: s.x, y: s.y, f, tint: s.tint }); }
    }
    return { lines: [...m.values()], lit: [...tiles.values()], tiles: t.tiles };
  }
  function drawTrace(t, a) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const q of t.lit) { const [u, v] = P(q.x, q.y); ctx.fillStyle = rgba(Art.TINT[q.tint], a * Math.min(.3, .07 + q.f * .06)); ctx.fillRect(u - c * .43, v - c * .43, c * .86, c * .86); }
    ctx.lineCap = 'round';
    for (const s of t.lines) {
      const [u, v] = P(s.x0, s.y0); let [p, q] = P(s.x, s.y); if (s.stop || !inside(s.x, s.y)) { p = mix(u, p, .6); q = mix(v, q, .6); }
      ctx.strokeStyle = rgba(Art.TINT[s.tint], a * (.12 + .5 * s.life) * Math.min(1, .45 + s.f * .4)); ctx.lineWidth = c * Math.min(.075, .02 + s.f * .014); ctx.beginPath(); ctx.moveTo(u, v); ctx.lineTo(p, q); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- things that fly ----------
  function burst(list, x, y, dir, o = {}) {
    const [px, py] = P(x, y), [dx, dy] = dir === undefined ? [0, 0] : V(...DIRS[dir]), big = o.big || 1;
    for (const s of list) {
      const a = Math.atan2(s.y, s.x) + (Math.random() - .5) * .6, v = (1.2 + Math.random() * 2.6) * c * big, push = (1.5 + Math.random() * 3.5) * c;
      shards.push({ img: s.img, w: s.w, h: s.h, x: px + s.x, y: py + s.y * .9, z: c * (.1 + Math.random() * .25), vx: Math.cos(a) * v + dx * push, vy: Math.sin(a) * v * .8 + dy * push, vz: (1.6 + Math.random() * 3.4) * c * Math.sqrt(big), rot: 0, vr: (Math.random() - .5) * 11, f: 0, vf: (Math.random() - .5) * 15, rest: false, age: 0, glint: Math.random() * 9 });
    }
    for (let i = 0; i < 10 * big; i++) { const a = Math.random() * TAU, v = (1 + Math.random() * 5) * c; sparks.push({ x: px, y: py - c * .1, vx: Math.cos(a) * v + dx * c * 3, vy: Math.sin(a) * v + dy * c * 3, life: .35 + Math.random() * .5, max: .85, tint: o.tint || 0 }); }
    if (blooms.length < 24) blooms.push({ x: px, y: py, t: 0, r: c * (1.1 + big * .9), k: ['lens', 'cobalt', 'rose', 'oneway'][o.tint || 0], a: Math.random() * TAU });
    if (shards.length > 620) shards.splice(0, shards.length - 620);
    if (sparks.length > 360) sparks.splice(0, sparks.length - 360);
  }
  const ring = (x, y, r, a = .5, col = [255, 250, 230]) => { if (rings.length < 40) rings.push({ x, y, r, a, col, t: 0 }); };
  function sweep() { shards.forEach((s, i) => { if (!s.go) { s.go = true; s.wait = .5 + Math.random() * .8 + i * .0012; s.sx = 0; } }); if (!home) Sound.sweep(shards.length); }
  const slowly = v => { if (!calmMotion && speed === 1) ease = Math.min(ease, v); };

  function handle(e) {
    switch (e.type) {
      case 'touch': Sound.touch(e.x, e.y, e.piece.type, e.power, e.tint); break;
      case 'warp': Sound.touch(e.to.x, e.to.y, 'oneway', 10, e.tint); ring(e.from.x, e.from.y, .5, .22, Art.CAST.portal); ring(e.to.x, e.to.y, .5, .3, Art.CAST.portal); break;
      case 'pour': Sound.pour(e.x); ring(e.x, e.y, .8, .5); break;
      case 'lamp': if (!e.i) Sound.bar({ phase: G.phase, foes: home ? 0 : G.foes.length, boss: G.foes.some(f => FOES[f.type].boss), home, rate: home ? 1 : speed }); if (!home) Sound.lamp(e.x); break;
      case 'enter': hush = 1; Sound.wave(true); ring(e.x, e.y, 4, .5); break;
      case 'hit': if (!home) Sound.hit(e.x, e.power, e.foe.type); { const [px, py] = P(e.x, e.y); for (let i = 0; i < 3; i++) sparks.push({ x: px, y: py - c * .1, vx: (Math.random() - .5) * c * 4, vy: (Math.random() - .7) * c * 4, life: .3, max: .4, tint: 0 }); } break;
      case 'dull': case 'guarded': Sound.dull(e.x); if (e.jar) ring(e.jar.x, e.jar.y, 1.3, .22, [200, 244, 244]); break;
      case 'shatter': {
        const boss = FOES[e.foe.type].boss; burst(Art.foeShards(e.foe, c), e.x, e.y, e.dir, { big: boss ? 2.4 : 1, tint: e.tint }); Sound.shatter(e.x, e.line, boss ? 'boss' : { shield: 'turner', twin: 'prism', sleeve: 'prism', wary: 'turner', azure: 'clear', ruby: 'clear', small: 'sliver', heavy: 'onyx' }[e.foe.type] || e.foe.type);
        ring(e.x, e.y, boss ? 5 : .75, boss ? .7 : .3); if (e.line >= 3) nums.push({ x: e.x, y: e.y, n: e.line, t: 0 }); if (boss) slowly(.16); else if (e.line === 4 || e.line === 8) slowly(.4); if (!home && !G.queue.length && !G.foes.length) { slowly(.2); ring(e.x, e.y, 3.4, .32); } break; // the last one of a wave falls slowly
      }
      case 'pane': burst(Art.paneShards(e.n, c), e.x, e.y, undefined, { big: 1.7 }); Sound.shatter(e.x, 6, 'pane'); slowly(.35); ring(e.x, e.y, 2, .4); break;
      case 'shell': burst(Art.foeShards({ ...e.foe, layer: e.layer - 1 }, c), e.x, e.y, e.dir, { big: 2 }); Sound.shatter(e.x, 9, 'boss'); slowly(.2); ring(e.x, e.y, 4, .6); break;
      case 'blocked': Sound.dull(e.x); if (!home) { const [px, py] = P(e.x, e.y), [a, b] = V(...DIRS[e.dir]); ring(e.x, e.y, .42, .4, [240, 204, 130]); for (let i = 0; i < 7; i++) { const q = (Math.random() - .5) * 2.2, v = (1.5 + Math.random() * 3) * c; sparks.push({ x: px, y: py - c * .15, vx: -(a * Math.cos(q) - b * Math.sin(q)) * v, vy: -(b * Math.cos(q) + a * Math.sin(q)) * v, life: .25 + Math.random() * .3, max: .55, tint: e.tint }); } } break;
      case 'turned': Sound.turned(e.x); break;
      case 'drink': Sound.drink(e.x); ring(e.x, e.y, .5, .4, [150, 110, 230]); break;
      case 'spread': ring(e.x, e.y, 1.35, .16, [255, 130, 165]); break;
      case 'leak': last_ = e.foe.type; Sound.leak(); ring(e.x, e.y, 2.4, .7, [130, 220, 224]); ring(e.x, e.y, 1.4, .7, [130, 220, 224]); dim = 1; hud(); break;
      case 'clear': if (!home) { sweep(); if (G.wave > G.level.waves.length) mem.best[G.level.name] = Math.max(mem.best[G.level.name] || 0, G.wave); if (G.wave !== G.level.waves.length) Sound.clear(); planning(); } else sweep(); break;
      case 'won': if (!home) finish(true); break;
      case 'lost': if (!home) { const [one] = MANY[last_].split(','); rewind(`${/^[aeiou]/.test(one) ? 'An' : FOES[last_].boss ? 'The' : 'A'} ${one} reached the water. Change something and try again.`); } break;
    }
  }

  // ---------- drawing ----------
  function angleTo(a, b, k) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; }
  function guard(e, dt) { if (e.type !== 'wary' || e.guard === undefined) return; const [a, b] = V(...DIRS[e.guard]), g = Math.atan2(-b, -a); e.ga = e.ga === undefined ? g : angleTo(e.ga, g, Math.min(1, dt * 11)); }
  function draw(dt) {
    if (glazed) return drawLit(dt); ctx = top;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(ground, 0, 0);
    const plan = G.phase === 'plan', t = now;
    // pools
    for (const p of G.paths) {
      const [u, v] = P(...p[p.length - 1]), q = G.calm / Sim.CALM, r = c * .4; let g = ctx.createRadialGradient(u - r * .3, v - r * .3, 0, u, v, r); g.addColorStop(0, rgba([mix(60, 196, q), mix(70, 250, q), mix(78, 244, q)])); g.addColorStop(1, rgba([mix(14, 30, q), mix(24, 116, q), mix(30, 124, q)]));
      ctx.fillStyle = '#e9e6da'; ctx.beginPath(); ctx.arc(u, v, c * .46, 0, TAU); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(u, v, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = c * .015;
      for (let i = 0; i < 2; i++) { const k = (t * .22 + i / 2) % 1; ctx.globalAlpha = (1 - k) * .7; ctx.beginPath(); ctx.arc(u, v, r * k, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
    }
    // where the light goes
    const tr = !home && plan && tool && hover && G.free(hover.x, hover.y) ? ghost() : drag && drag.moved ? ghost() : trace; if (tr) drawTrace(tr, home ? .35 : plan ? 1 : .32);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .1 * (1 - hush * .75); ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, cv.width - ox * 2, cv.height - oy * 2); ctx.clip(); ctx.drawImage(sun, Math.sin(t * .021) * cv.width * .09, 0, cv.width, cv.height); ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // light that lingers
    const gx = glow.getContext('2d'); if (++glowTick % 3 === 0) { gx.globalCompositeOperation = 'destination-out'; gx.fillStyle = `rgba(0,0,0,${clamp(dt * 3.6, .03, .3)})`; gx.fillRect(0, 0, glow.width, glow.height); }
    gx.globalCompositeOperation = 'lighter'; gx.lineCap = 'round';
    for (const o of G.orbs) { const [u, v] = P(o.x, o.y); if (o.lu !== undefined && Math.hypot(u - o.lu, v - o.lv) < c * 1.5) { gx.strokeStyle = rgba(Art.TINT[o.tint], clamp(.1 + o.power * .008, .1, .5)); gx.lineWidth = c * .05; gx.beginPath(); gx.moveTo(o.lu / 3, o.lv / 3); gx.lineTo(u / 3, v / 3); gx.stroke(); } o.lu = u; o.lv = v; }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .75; ctx.drawImage(glow, 0, 0, cv.width, cv.height); ctx.globalAlpha = .55;
    for (const o of G.orbs) { const [u, v] = P(o.x, o.y), r = c * (1.15 + Math.min(1, o.power / 60)); ctx.drawImage(Art.halo[o.tint], u - r, v - r, r * 2, r * 2); ctx.drawImage(Art.halo[o.tint], u - c * .13, v - c * .02, c * .26, c * .62); }
    for (const p of G.pieces.values()) if (p.lit > .02) { const [u, v] = P(p.x, p.y), r = c * (1 + (1 - p.lit) * .35); ctx.globalAlpha = p.lit * .8; ctx.drawImage(Art.cast[p.type], u - r, v - r + c * .06, r * 2, r * 2); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // glass lying on the floor
    for (const s of shards) if (s.rest && !s.go) shard(s);
    ctx.globalCompositeOperation = 'lighter'; for (const b of blooms) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.globalAlpha = .75 * Math.pow(1 - b.t, 2); const r = b.r * (.55 + .45 * b.t); ctx.drawImage(Art.cast[b.k], -r, -r, r * 2, r * 2); ctx.restore(); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    for (const r of rings) { const [u, v] = P(r.x, r.y), k = 1 - Math.pow(1 - r.t, 3); ctx.strokeStyle = rgba(r.col, r.a * (1 - r.t)); ctx.lineWidth = c * .05 * (1 - r.t) + 1; ctx.beginPath(); ctx.arc(u, v, r.r * c * k, 0, TAU); ctx.stroke(); }
    // everything that stands
    const list = []; for (const k of G.blocks) list.push({ q: P(k % W, Math.floor(k / W)), k: 0 }); for (const l of G.lamps) list.push({ q: P(l.x, l.y), k: 1, l }); for (const p of G.pieces.values()) if (!(drag && drag.moved && drag.p === p)) list.push({ q: P(p.x, p.y), k: 2, p }); for (const e of G.foes) list.push({ q: P(e.x, e.y), k: 3, e }); for (const r of G.rings) list.push({ q: P(r.x, r.y), k: 4, r });
    list.sort((a, b) => a.q[1] - b.q[1]);
    for (const { q, k, l, p, e, r: gate } of list) {
      if (k === 0) Art.column(ctx, q[0], q[1], c); else if (k === 1) Art.lamp(ctx, q[0], q[1], c, V(...DIRS[l.dir]), Math.pow(l.clock / Sim.PERIOD, 2));
      else if (k === 4) { gate.lit = Math.max(0, gate.lit - dt * 2.6); Art.portal(ctx, q[0], q[1], c, gate.lit, t); }
      else if (k === 2) { p.lit = Math.max(0, p.lit - dt * 2.6); p.vr = p.vr === undefined ? p.rot : p.vr + (near8(p.vr, p.rot, PIECES[p.type].turns) - p.vr) * Math.min(1, dt * 16); Art.piece(ctx, p.type, normal(p.vr), q[0], q[1], c, { lit: p.lit, held: p.held.length, t }); if (picked === p) { ctx.strokeStyle = '#fff'; ctx.lineWidth = c * .03; ctx.beginPath(); ctx.arc(q[0], q[1], c * .47, 0, TAU); ctx.stroke(); } }
      else { const [a, b] = V(e.hx, e.hy), h = Math.atan2(b, a); e.ang = e.ang === undefined ? h : angleTo(e.ang, h, Math.min(1, dt * 9)); if (e.type === 'turner') { const n = V(...N8[e.flip ? 3 : 1]), w = Math.atan2(n[1], n[0]) + Math.PI / 2; e.va = e.va === undefined ? w : mix(e.va, w, Math.min(1, dt * 12)); } guard(e, dt); if (e.type === 'window') e.va0 = flip ? Math.PI / 2 - e.spin : e.spin; const gone = clamp(e.age * 2, 0, 1); ctx.globalAlpha = gone; Art.foe(ctx, e, q[0], q[1], c, e.ang, t); if (e.hurt > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.hurt * .3; const r = c * FOES[e.type].r * 2; ctx.drawImage(Art.halo[0], q[0] - r, q[1] - c * .1 - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; } ctx.globalAlpha = 1; }
    }
    for (const s of shards) if (!s.rest || s.go) shard(s);
    // orbs
    ctx.globalCompositeOperation = 'lighter';
    for (const o of G.orbs) {
      if (o.jx) { o.jx *= .8; o.jy *= .8; } const [u, v] = P(o.x + (o.jx || 0), o.y + (o.jy || 0)), life = clamp(o.left / Sim.REACH, 0, 1), y = v - c * .13;
      const tl = o.tl || (o.tl = []); tl.push([u, y]); if (tl.length > 13) tl.shift(); const w = c * (.1 + Math.min(.16, o.power * .003));
      for (let i = 1; i < tl.length; i++) { if (Math.abs(tl[i][0] - tl[i - 1][0]) + Math.abs(tl[i][1] - tl[i - 1][1]) > c * 1.5) continue; ctx.strokeStyle = rgba(Art.TINT[o.tint], i / tl.length * .5 * (.4 + life * .6)); ctx.lineWidth = w * i / tl.length; ctx.beginPath(); ctx.moveTo(...tl[i - 1]); ctx.lineTo(...tl[i]); ctx.stroke(); }
      const r = c * (.2 + Math.min(.24, Math.sqrt(o.power) * .026)) * (.7 + life * .3); ctx.globalAlpha = .55 + life * .45; ctx.save(); ctx.translate(u, y); ctx.rotate(t * 3 + o.id); ctx.drawImage(Art.core[o.tint], -r, -r, r * 2, r * 2); ctx.restore(); ctx.globalAlpha = .7; ctx.drawImage(Art.halo[o.tint], u - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); ctx.globalAlpha = 1;
    }
    for (const s of sparks) { ctx.fillStyle = rgba(Art.TINT[s.tint].map(q => mix(q, 255, .5)), clamp(s.life / s.max, 0, 1)); const r = c * .028; ctx.fillRect(s.x - r / 2, s.y - r / 2, r, r); }
    ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const n of nums) { const [u, v] = P(n.x, n.y); ctx.font = `${c * .5}px Marcellus, serif`; ctx.fillStyle = `rgba(255,250,236,${1 - n.t})`; ctx.fillText(n.n, u, v - c * (.6 + n.t * .5)); }
    ctx.globalCompositeOperation = 'lighter'; for (const m of motes) { const u = (m.x + t * c * .07 * m.z + Math.sin(t * .3 + m.p) * c * .3 + cv.width) % cv.width, v = (m.y - t * c * .05 * m.z + Math.cos(t * .23 + m.p * 2) * c * .2 + cv.height * 9999) % cv.height; ctx.globalAlpha = .2 * m.z * (.5 + .5 * Math.sin(t * .5 + m.p * 3)); const r = c * .09 * m.z; ctx.drawImage(Art.halo[0], u - r, v - r, r * 2, r * 2); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    { const boss = G.foes.some(e => FOES[e.type].boss); hush = clamp(hush + (boss ? dt : -dt) * .5, 0, 1); if (hush > 0) { const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .25, cv.width / 2, cv.height / 2, cv.width * .62); g.addColorStop(0, 'rgba(6,8,20,0)'); g.addColorStop(1, `rgba(6,8,20,${hush * .5})`); ctx.fillStyle = g; ctx.fillRect(ox, oy, cv.width - ox * 2, cv.height - oy * 2); } }
    if (dim > 0) { ctx.fillStyle = `rgba(4,14,18,${dim * .28})`; ctx.fillRect(ox, oy, cv.width - ox * 2, cv.height - oy * 2); dim -= dt * 1.2; }
    if (!home) numerals(); if (!home && plan) { doors(); pointer(); }
  }
  const WARM = Art.TINT.map((q, i) => q.map(v => mix(v, 255, i ? .1 : .4)));
  // the same board, laid out in layers for the stage to light
  function drawLit(dt) {
    const plan = G.phase === 'plan', t = now, w = cv.width, h = cv.height, lights = [], at = (u, v) => [(u - ox) / c, (v - oy) / c]; top.setTransform(1, 0, 0, 1, 0, 0); top.globalAlpha = 1; top.clearRect(0, 0, w, h);
    for (const q of [uc, vc]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, under.width, under.height); q.setTransform(half, 0, 0, half, 0, 0); q.globalCompositeOperation = 'lighter'; }
    // light on the floor
    ctx = uc; const tr = !home && plan && tool && hover && G.free(hover.x, hover.y) ? ghost() : drag && drag.moved ? ghost() : trace; if (tr) drawTrace(tr, home ? .3 : plan ? .85 : .26); ctx.globalCompositeOperation = 'lighter';
    const gx = glow.getContext('2d'); if (++glowTick % 3 === 0) { gx.globalCompositeOperation = 'destination-out'; gx.fillStyle = `rgba(0,0,0,${clamp(dt * 3.6, .03, .3)})`; gx.fillRect(0, 0, glow.width, glow.height); } gx.globalCompositeOperation = 'lighter'; gx.lineCap = 'round';
    for (const o of G.orbs) {
      const [u, v] = P(o.x, o.y), life = clamp(o.left / Sim.REACH, 0, 1); if (o.lu !== undefined && Math.hypot(u - o.lu, v - o.lv) < c * 1.5) { gx.strokeStyle = rgba(Art.TINT[o.tint], clamp(.1 + o.power * .008, .1, .5)); gx.lineWidth = c * .05; gx.beginPath(); gx.moveTo(o.lu / 3, o.lv / 3); gx.lineTo(u / 3, v / 3); gx.stroke(); } o.lu = u; o.lv = v;
      lights.push([...at(u, v), 3.4 + Math.min(1.4, o.power / 40), (.75 + Math.min(.9, o.power / 45)) * (.35 + .65 * life), WARM[o.tint]]);
    }
    ctx.globalAlpha = .6; ctx.drawImage(glow, 0, 0, w, h);
    for (const p of G.pieces.values()) if (p.lit > .02) { const [u, v] = P(p.x, p.y), r = c * (1 + (1 - p.lit) * .35); ctx.globalAlpha = p.lit * .5; ctx.drawImage(Art.cast[p.type], u - r, v - r + c * .06, r * 2, r * 2); if (p.type !== 'mirror') lights.push([...at(u, v), 2.4, p.lit * .5, Art.CAST[p.type]]); }
    for (const b of blooms) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.globalAlpha = .5 / Math.max(1, blooms.length * .45) * Math.pow(1 - b.t, 2); const r = b.r * (.55 + .45 * b.t); ctx.drawImage(Art.cast[b.k], -r, -r, r * 2, r * 2); ctx.restore(); lights.push([...at(b.x, b.y), 1.2 + b.r / c, .5 / Math.max(1, blooms.length * .5) * Math.pow(1 - b.t, 2), Art.CAST[b.k]]); } ctx.globalAlpha = 1;
    for (const r of rings) { const [u, v] = P(r.x, r.y), k = 1 - Math.pow(1 - r.t, 3); ctx.strokeStyle = rgba(r.col, r.a * .7 * (1 - r.t)); ctx.lineWidth = c * .05 * (1 - r.t) + 1; ctx.beginPath(); ctx.arc(u, v, r.r * c * k, 0, TAU); ctx.stroke(); }
    // what stands in the way of it
    kc.setTransform(1, 0, 0, 1, 0, 0); kc.fillStyle = '#000'; kc.fillRect(0, 0, occ.width, occ.height); kc.setTransform(.25, 0, 0, .25, 0, 0); kc.lineCap = 'butt'; const spot = (u, v, r, a) => { kc.fillStyle = `rgba(255,255,255,${a})`; kc.beginPath(); kc.arc(u, v, r, 0, TAU); kc.fill(); };
    // things
    ctx = bc; bc.setTransform(1, 0, 0, 1, 0, 0); bc.globalAlpha = 1; bc.globalCompositeOperation = 'source-over'; bc.clearRect(0, 0, w, h); bc.imageSmoothingQuality = 'medium';
    for (const s of shards) if (s.rest && !s.go) shard(s);
    ctx.fillStyle = 'rgba(0,0,0,.26)'; for (const s of shards) if (!s.rest && s.z > 1) { ctx.beginPath(); ctx.ellipse(s.x + s.z * .5, s.y - s.z * .1, s.w * .42, s.h * .30, s.rot, 0, TAU); ctx.fill(); }
    const list = []; for (const k of G.blocks) list.push({ q: P(k % W, Math.floor(k / W)), k: 0 }); for (const l of G.lamps) list.push({ q: P(l.x, l.y), k: 1, l }); for (const p of G.pieces.values()) if (!(drag && drag.moved && drag.p === p)) list.push({ q: P(p.x, p.y), k: 2, p }); for (const e of G.foes) list.push({ q: P(e.x, e.y), k: 3, e }); for (const r of G.rings) list.push({ q: P(r.x, r.y), k: 4, r });
    list.sort((a, b) => a.q[1] - b.q[1]);
    for (const { q, k, l, p, e, r: gate } of list) {
      if (k === 0) { spot(...q, c * .36, .95); Art.column(ctx, q[0], q[1], c); }
      else if (k === 1) { const f = Math.pow(l.clock / Sim.PERIOD, 2); spot(...q, c * .33, .9); lights.push([...at(...q), 2.1, .12 + f * .5, Art.TINT[0]]); Art.lamp(ctx, q[0], q[1], c, V(...DIRS[l.dir]), f); }
      else if (k === 4) { gate.lit = Math.max(0, gate.lit - dt * 2.6); spot(...q, c * .2, .4); lights.push([...at(...q), 2.2, .3 + gate.lit * .5, Art.CAST.portal]); Art.portal(ctx, q[0], q[1], c, gate.lit, t); }
      else if (k === 2) {
        p.lit = Math.max(0, p.lit - dt * 2.6); p.vr = p.vr === undefined ? p.rot : p.vr + (near8(p.vr, p.rot, PIECES[p.type].turns) - p.vr) * Math.min(1, dt * 16); const n = normal(p.vr);
        if (p.type === 'mirror' || p.type === 'splitter' || p.type === 'oneway') { const a = Math.atan2(n[1], n[0]) + Math.PI / 2, m = Math.cos(a) * c * .4, z = Math.sin(a) * c * .4; kc.strokeStyle = p.type === 'splitter' ? 'rgba(255,255,255,.45)' : '#fff'; kc.lineWidth = c * .13; kc.beginPath(); kc.moveTo(q[0] - m, q[1] - z); kc.lineTo(q[0] + m, q[1] + z); kc.stroke(); spot(...q, c * .42, .28); } else spot(...q, c * .3, .7);
        Art.piece(ctx, p.type, n, q[0], q[1], c, { lit: p.lit, held: p.held.length, t }); if (picked === p) { top.strokeStyle = '#fff'; top.lineWidth = c * .035; top.beginPath(); top.arc(q[0], q[1], c * .47, 0, TAU); top.stroke(); }
      } else {
        const [a, b] = V(e.hx, e.hy), g = Math.atan2(b, a), f = FOES[e.type]; e.ang = e.ang === undefined ? g : angleTo(e.ang, g, Math.min(1, dt * 9)); if (e.type === 'turner') { const n = V(...N8[e.flip ? 3 : 1]), m = Math.atan2(n[1], n[0]) + Math.PI / 2; e.va = e.va === undefined ? m : mix(e.va, m, Math.min(1, dt * 12)); } guard(e, dt); if (e.type === 'window') { e.va0 = flip ? Math.PI / 2 - e.spin : e.spin; e.vs = flip ? -1 : 1; }
        const gone = clamp(e.age * 2, 0, 1); spot(...q, c * f.r * (e.type === 'moon' ? .8 : .85), gone * (e.type === 'clear' ? .3 : e.type === 'window' ? .5 : .85)); if (e.type === 'moon' && e.layer === 2) lights.push([...at(...q), 4, .8 + .2 * Math.sin(t * 1.4), [150, 96, 255]]);
        if (e.type === 'window') { const d = c * f.r * 2.7; uc.globalAlpha = .5 * gone; uc.filter = `blur(${c * .09 * half}px)`; Studio.live(uc, 'window', 180, { uSpan: 2.16, uAng: e.va0, uK: e.vs, uHp: e.panes.map(p => Math.max(0, p.hp / p.max)) }, q[0] - d / 2 + c * .62, q[1] - d / 2 + c * .1, d); uc.filter = 'none'; uc.globalAlpha = 1; } // its colours, thrown across the floor
        ctx.globalAlpha = gone; Art.foe(ctx, e, q[0], q[1], c, e.ang, t); ctx.globalAlpha = 1; if (e.hurt > 0) { vc.globalAlpha = e.hurt * .26; const r = c * f.r * 1.8; vc.drawImage(Art.halo[0], q[0] - r, q[1] - c * .1 - r, r * 2, r * 2); vc.globalAlpha = 1; }
      }
    }
    for (const s of shards) if (!s.rest || s.go) shard(s);
    // orbs and everything in the air
    ctx = vc; const crowd = G.orbs.length, hop = crowd > 70 ? 5 : crowd > 35 ? 3 : 1; for (const o of G.orbs) {
      if (o.jx) { o.jx *= .8; o.jy *= .8; } const [u, v] = P(o.x + (o.jx || 0), o.y + (o.jy || 0)), life = clamp(o.left / Sim.REACH, 0, 1), y = v - c * .17, tint = Art.TINT[o.tint];
      const tl = o.tl || (o.tl = []); tl.push([u, y]); if (tl.length > 16) tl.shift(); const n = tl.length, wd = c * (.085 + Math.min(.13, o.power * .0026)); ctx.lineCap = 'round';
      for (let i = n - 1; i > 0; i -= hop) { const j = Math.max(0, i - hop); if (Math.abs(tl[i][0] - tl[j][0]) + Math.abs(tl[i][1] - tl[j][1]) > c * 1.5) continue; const k = i / n; ctx.strokeStyle = rgba(tint, k * k * .42 * (.4 + life * .6)); ctx.lineWidth = wd * k; ctx.beginPath(); ctx.moveTo(...tl[j]); ctx.lineTo(...tl[i]); ctx.stroke(); }
      const r = c * (.17 + Math.min(.19, Math.sqrt(o.power) * .021)) * (.72 + life * .28); ctx.globalAlpha = .6 + life * .4; ctx.save(); ctx.translate(u, y); ctx.rotate(t * 1.3 + o.id); ctx.drawImage(Art.orb[o.tint], -r, -r, r * 2, r * 2); if (hop < 5) { ctx.rotate(-t * 3.1); ctx.globalAlpha *= .55; ctx.drawImage(Art.orb[o.tint], -r * .8, -r * .8, r * 1.6, r * 1.6); } ctx.restore(); ctx.globalAlpha = .42; ctx.drawImage(Art.halo[o.tint], u - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6); ctx.globalAlpha = 1;
    }
    for (const s of sparks) { const k = clamp(s.life / s.max, 0, 1); ctx.strokeStyle = rgba(Art.TINT[s.tint].map(q => mix(q, 255, .5)), k); ctx.lineWidth = c * .022 * (.4 + k); ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .022, s.y - s.vy * .022); ctx.stroke(); }
    for (const m of motes) { const u = (m.x + t * c * .07 * m.z + Math.sin(t * .3 + m.p) * c * .3 + w) % w, v = (m.y - t * c * .05 * m.z + Math.cos(t * .23 + m.p * 2) * c * .2 + h * 9999) % h; ctx.globalAlpha = .16 * m.z * (.5 + .5 * Math.sin(t * .5 + m.p * 3)); const r = c * .09 * m.z; ctx.drawImage(Art.halo[0], u - r, v - r, r * 2, r * 2); } ctx.globalAlpha = 1;
    hush = clamp(hush + (G.foes.some(e => FOES[e.type].boss) ? dt : -dt) * .5, 0, 1); dim = Math.max(0, dim - dt * .8); dawn += ((risen && !home ? 1.1 : 0) - dawn) * Math.min(1, dt * 1.1);
    const pools = new Map(); for (const p of G.paths) { const z = p[p.length - 1]; pools.set(z.join(), [...at(...P(...z)), G.calm / Sim.CALM]); }
    Stage.show({ obj, under, over, occ, lights, pools: [...pools.values()], t, hush: hush - dawn, dim });
    // what is written over it
    ctx = top; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const n of nums) { const [u, v] = P(n.x, n.y); ctx.font = `${c * .5}px Marcellus, serif`; ctx.fillStyle = `rgba(255,250,236,${1 - n.t})`; ctx.fillText(n.n, u, v - c * (.6 + n.t * .5)); }
    if (!home) numerals(); if (!home && plan) { doors(); pointer(); }
  }
  const normal = r => { const a = r * Math.PI / 4; return V(Math.cos(a), Math.sin(a)); };
  const near8 = (from, to, n) => { while (to - from > n / 2) to -= n; while (from - to > n / 2) to += n; return to; };
  function shard(s) {
    ctx.save(); ctx.translate(s.x, s.y - s.z); ctx.rotate(s.rot); ctx.scale(1, s.rest ? 1 : Math.cos(s.f)); if (s.fade !== undefined) ctx.globalAlpha = s.fade; ctx.drawImage(s.img, -s.w / 2, -s.h / 2); if (!s.rest) { const k = Math.pow(Math.abs(Math.sin(s.f * .5 + s.glint)), 10); if (k > .05) { ctx.globalCompositeOperation = 'source-atop'; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= k * .8; ctx.drawImage(s.img, -s.w / 2, -s.h / 2); } } ctx.restore();
    if (s.rest && Math.sin(now * 1.3 + s.glint * 7) > .985) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(Art.halo[0], s.x - c * .16, s.y - c * .16, c * .32, c * .32); ctx.globalCompositeOperation = 'source-over'; }
  }
  // what will come through each door
  let plaques = [];
  function countWave() {
    plaques = G.paths.map(() => ({})); if (home) return;
    for (const q of Sim.parseWave(Sim.waveSpec(G.level, G.wave), G.paths.length)) plaques[q.path][q.type] = (plaques[q.path][q.type] || 0) + 1;
    chores = []; const breaks = [], list = new Set(plaques.flatMap(Object.keys)); if (list.has('urn') || list.has('jar')) list.add('bead');
    for (const type of list) { // pictures the coming wave will need, made one at a time while the player thinks
      const r = FOES[type].r, base = { type, hp: 1, max: 1, slow: 0, layer: 0, va: .6, va0: .2, panes: Array.from({ length: 8 }, () => ({ hp: 1, max: 1 })) }, layers = type === 'moon' ? [0, 1, 2] : [0];
      for (const layer of layers) for (const seed of type === 'bead' || type === 'small' ? [.1, .3, .5, .7, .9] : [.45]) { if (type !== 'window') for (let k = 0; k < 28; k++) chores.push(() => Art.foe(spare, { ...base, layer, seed, s: (k + .5) / 28 * r * TAU }, 0, 0, c, k / 28 * TAU, k / 4.6)); for (let k = 0; k < 3; k++) breaks.push(() => Art.foeShards({ ...base, layer, seed }, c, k)); }
    }
    chores = breaks.concat(chores); // breaking first: a late one of those would be felt
  }
  let chores = []; const spare = canvas(8, 8).getContext('2d');
  // The coming wave is played ahead in small slices between frames; signs keep the last answer until the new one is in.
  let signs = [];
  let scout = null, scoutKey = '', fate = null, fateAt = 0;
  function foresee() {
    if (home || !G || G.phase !== 'plan' || ending === G) { scout = null; scoutKey = ''; fate = null; return; }
    const lifted = drag && drag.moved, g = lifted ? { type: drag.p.type, rot: drag.p.rot, lift: drag.p } : tool ? { type: tool, rot } : null, ghost = g && hover && G.free(hover.x, hover.y) ? { ...g, x: hover.x, y: hover.y } : null;
    const at = levelIndex + ':' + G.wave, k = at + '|' + [...G.pieces.values()].map(p => p.type + p.x + ',' + p.y + ',' + p.rot).join() + '|' + (ghost ? [ghost.type, ghost.x, ghost.y, ghost.rot, lifted ? 1 : 0].join() : '');
    if (fate && fate.at !== at) fate = null;
    if (k !== scoutKey || (!scout && now - fateAt > 3)) { scoutKey = k; scout = new Sim.Scout(G, ghost); } // looked at again now and then, as long loops fill with light
    if (!scout || !scout.run(3)) return;
    const was = fate && fate.leaks; fate = { at, far: scout.far, leaks: scout.leaks }; scout = null; fateAt = now; if (was !== fate.leaks && !$('tray').matches(':hover')) info();
  }
  function doors() { // each sign shows how far its marbles would get: green breaks in time, red reaches the water
    signs = [];
    plaques.forEach((m, i) => {
      const names = Object.keys(m), far = fate && fate.far[i]; if (!names.length) return; const p = G.paths[i];
      if (far) {
        const worst = Math.max(...names.map(n => far[n] || 0)), q = worst > 1 ? p.length - 1 : worst * (p.length - 1), k = Math.min(p.length - 2, Math.floor(q)), f = q - k, [u, v] = P(mix(p[k][0], p[k + 1][0], f), mix(p[k][1], p[k + 1][1], f));
        if (worst > 1) { const s = .5 + .5 * Math.sin(now * 2.4); ctx.strokeStyle = `rgba(255,120,120,${.45 + s * .4})`; ctx.lineWidth = c * .045; ctx.beginPath(); ctx.arc(u, v, c * (.5 + s * .05), 0, TAU); ctx.stroke(); }
        else if (worst > 0) for (const [o, w] of [['rgba(10,4,6,.55)', .075], ['rgba(255,250,236,.92)', .032]]) { ctx.strokeStyle = o; ctx.lineWidth = c * w; ctx.lineCap = 'round'; ctx.beginPath(); for (let n = 0; n < 6; n++) { const g = n / 6 * TAU + .4, e = n % 2 ? .13 : .2; ctx.moveTo(u + Math.cos(g) * c * .055, v + Math.sin(g) * c * .055); ctx.lineTo(u + Math.cos(g + .14) * c * e, v + Math.sin(g + .14) * c * e); } ctx.stroke(); }
      }
      const [u, v] = P(...p[1]), [a, b] = V(p[1][0] - p[0][0], p[1][1] - p[0][1]), s = c * .62, wd = s * 1.28, ht = s * 1.13, w = wd * (a ? names.length : 1) + c * .1, h = ht * (a ? 1 : names.length) + c * .08; // signs lie along the path, clear of the pieces beside it
      const x0 = clamp(u + (a ? a * c * .1 : 0) - w / 2, ox, cv.width - ox - w), y0 = clamp(v + (b ? b * c * .05 : 0) - h / 2, oy, cv.height - oy - h); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(x0 + c * .02, y0 + c * .05, w, h, c * .1); ctx.fill(); ctx.fillStyle = '#f4f2ea'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, c * .1); ctx.fill();
      names.forEach((n, k) => {
        const px = x0 + c * .05 + (a ? k * wd : 0), py = y0 + c * .03 + (a ? 0 : k * ht), v = far ? far[n] || 0 : null; signs.push({ type: n, x: px, y: py, w: wd, h: ht }); ctx.drawImage(icon(n), px + (FOES[n].boss ? (wd - s) / 2 - c * .02 : 0), py, s, s); ctx.fillStyle = v > 1 ? '#a3263a' : '#1c2b28'; ctx.font = `700 ${c * .3}px "Alegreya Sans", sans-serif`; ctx.textAlign = 'left'; if (!FOES[n].boss) ctx.fillText(m[n], px + s * .84, py + s * .54);
        if (v === null) return; const bx = px + s * .1, bw = wd - s * .2, by = py + s * .98, bh = Math.max(2, c * .06); ctx.fillStyle = 'rgba(28,43,40,.16)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.fill(); ctx.fillStyle = v > 1 ? '#b52b41' : '#2b8273'; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(bh, bw * Math.min(1, v)), bh, bh / 2); ctx.fill();
      });
    });
  }
  // which door is which, cut into the rim, and beside the board what the wave after this one will bring
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  function numerals() {
    if (G.paths.length < 2) return; ctx.font = `${c * .23}px Marcellus, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e9c98a';
    G.paths.forEach((p, i) => { const [u, v] = P(...p[0]), [a, b] = V(p[1][0] - p[0][0], p[1][1] - p[0][1]); ctx.fillText(ROMAN[i], u + a * c * .37, v + b * c * .37 + c * .01); });
  }
  const BRIEF = { bead: 'Just rolls along.', sliver: 'Thin and quick.', urn: 'Every hit does 4 less. Three marbles inside.', turner: 'Turns your orbs aside.', onyx: 'Swallows every orb that hits it.', prism: 'Splits orbs off sideways.', jar: 'Nothing beside it can be hurt.', clear: 'Only plain light can hurt it.', shield: 'Hit it from behind or the side.', twin: 'Hit it from the side only.', sleeve: 'Hit it from the front or behind only.', wary: 'Never hurt twice in a row from one side.', azure: 'Only blue light can hurt it.', ruby: 'Only rose light can hurt it.', small: 'Tiny, in a tight crowd.', heavy: 'Big, and very hard to break.', window: 'Break a pane, then shine through the gap.', moon: 'Three layers, each different.' };
  function portrait(type, s) { // the enemy heading right, with green arrows where light gets in and red bars where it does not
    const q = canvas(s, s), x = q.getContext('2d'), f = FOES[type], sided = f.shut || type === 'wary', z = s * (f.boss ? .4 : sided ? .58 : .8), m = s / 2;
    Art.foe(x, { type, seed: .45, s: .2, hp: 1, max: 1, slow: 0, layer: 0, va: .6, va0: .2, panes: Array.from({ length: 8 }, () => ({ hp: 1, max: 1 })) }, m, m + z * (type === 'urn' || type === 'turner' || type === 'jar' ? .18 : f.boss ? .1 : .09), z, 0, .8, true);
    if (sided) for (const [a, rel] of [[0, -1], [Math.PI, 1], [-Math.PI / 2, 0], [Math.PI / 2, 0]]) {
      x.save(); x.translate(m, m); x.rotate(a); if (type === 'wary' ? rel === -1 : f.shut.includes(rel)) { x.fillStyle = '#b52b41'; x.beginPath(); x.roundRect(s * .435, -s * .13, s * .05, s * .26, s * .02); x.fill(); } else { x.fillStyle = '#1f8a72'; x.beginPath(); x.moveTo(s * .365, 0); x.lineTo(s * .485, -s * .085); x.lineTo(s * .485, s * .085); x.fill(); } x.restore();
    }
    return q;
  }
  const hits = (type, wave) => { const f = FOES[type]; if (f.boss) return ''; const n = Math.ceil(f.hp * G.foeHp(wave) / (Sim.POWER - f.armour)); return `Breaks after ${n} ${f.need === 1 ? 'blue' : f.need === 2 ? 'rose' : 'plain'} ${n > 1 ? 'hits' : 'hit'}`; };
  function tell(type, wave, r) { // a card beside whatever was pointed at
    const b = $('card'); if (!type) { b.hidden = true; b.dataset.k = ''; return; } const k = type + wave; if (b.dataset.k !== k) { b.dataset.k = k; b.textContent = ''; b.append(portrait(type, 208)); const d = document.createElement('div'); d.innerHTML = `<b>${esc(FOES[type].name)}</b>${esc(FOES[type].text)}<small>${esc(hits(type, wave))}</small>`; b.append(d); }
    b.hidden = false; const w = b.offsetWidth, t = b.offsetHeight; b.style.left = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10) + 'px'; b.style.top = (r.top - t - 8 > 6 ? r.top - t - 8 : Math.min(innerHeight - t - 6, r.bottom + 8)) + 'px';
  }
  function tells(b, type, wave) { b.onpointerenter = e => { if (e.pointerType !== 'touch') tell(type, wave, b.getBoundingClientRect()); }; b.onpointerleave = () => tell(); b.onfocus = () => { if (b.matches(':focus-visible')) tell(type, wave, b.getBoundingClientRect()); }; b.onblur = () => tell(); b.onclick = () => tell(type, wave, b.getBoundingClientRect()); }
  let whoKey = '';
  function showWho() {
    const key = [levelIndex, G.wave, glazed].join(); if (key === whoKey) return; whoKey = key; tell(); const box = $('who'); box.textContent = ''; box.scrollLeft = 0;
    for (const type of new Set(plaques.flatMap(Object.keys))) { const b = document.createElement('button'), d = document.createElement('span'); d.innerHTML = `<b>${esc(FOES[type].name)}${mem.seen[type] ? '' : ' <em>new</em>'}</b>${esc(BRIEF[type])}`; b.append(portrait(type, 104), d); tells(b, type, G.wave); box.append(b); }
  }
  // which enemy is under the pointer: one on its way, or one on a door's sign
  function under_(e) {
    const r = cv.getBoundingClientRect(), u = (e.clientX - r.left) * dpr, v = (e.clientY - r.top) * dpr, near = G.foes.filter(f => { const [a, b] = P(f.x, f.y); return Math.hypot(a - u, b - v) < c * (FOES[f.type].r + .22); })[0];
    if (near) return { type: near.type, x: e.clientX, y: e.clientY }; if (G.phase === 'plan') for (const s of signs) if (u > s.x && u < s.x + s.w && v > s.y && v < s.y + s.h) return { type: s.type, x: e.clientX, y: e.clientY }; return null;
  }
  const point = e => { const q = !drag && !home && under_(e); if (q) tell(q.type, G.wave, { left: q.x - 14, width: 28, top: q.y - 24, bottom: q.y + 24 }); else tell(); return q; };
  let nextKey = '';
  function showNext() {
    const w = G.wave + 1, key = [levelIndex, w, Math.round(c), glazed].join(); if (key === nextKey) return; nextKey = key; const box = $('next'), n = G.level.waves.length; box.textContent = ''; box.className = G.paths.length > 3 ? 'many' : '';
    const add = (tag, text, into = box) => { const q = document.createElement(tag); if (text !== undefined) q.textContent = text; into.append(q); return q; };
    if (w === n) { add('span', 'This is the last wave.'); return; } add('span', `Next, wave ${w + 1}`); const doors = G.paths.map(() => ({}));
    for (const q of Sim.parseWave(Sim.waveSpec(G.level, w), doors.length)) doors[q.path][q.type] = (doors[q.path][q.type] || 0) + 1;
    doors.forEach((m, i) => { const names = Object.keys(m); if (!names.length) return; const d = add('span'); d.className = 'door'; if (doors.length > 1) add('i', ROMAN[i], d); for (const t of names) { const im = icon(t), o = add('button', undefined, d), q = add('canvas', undefined, o); tells(o, t, w); q.width = im.width; q.height = im.height; q.getContext('2d').drawImage(im, 0, 0); o.setAttribute('aria-label', `${m[t]} ${FOES[t].name}`); if (!FOES[t].boss) add('b', m[t], o); } });
  }
  const icons = {};
  function icon(type) {
    const k = type + Math.round(c); if (icons[k]) return icons[k]; const s = Math.ceil(c * .62), q = canvas(s, s), f = FOES[type], z = s * (f.boss ? .43 : f.shut || type === 'wary' ? .76 : .92);
    Art.foe(q.getContext('2d'), { type, seed: .45, s: .2, hp: 1, max: 1, slow: 0, layer: 0, va: .6, va0: .2, panes: Array.from({ length: 8 }, () => ({ hp: 1, max: 1 })) }, s * (f.boss ? .5 : .47), s * (type === 'urn' || type === 'turner' || type === 'jar' ? .66 : f.boss ? .52 : .56), z, 0, .8, true); return icons[k] = q;
  }
  function pointer() {
    const g = drag && drag.moved ? drag.p : tool ? { type: tool, rot } : null; if (!g || !hover) return; const [u, v] = P(hover.x, hover.y);
    if (G.free(hover.x, hover.y)) { ctx.globalAlpha = drag || G.glass >= G.cost(tool) ? .82 : .4; Art.piece(ctx, g.type, normal(g.rot), u, v, c, { lit: .15, t: now }); ctx.globalAlpha = 1; }
    else if (!G.at(hover.x, hover.y)) { ctx.strokeStyle = 'rgba(255,235,225,.55)'; ctx.lineWidth = c * .04; ctx.beginPath(); ctx.moveTo(u - c * .14, v - c * .14); ctx.lineTo(u + c * .14, v + c * .14); ctx.moveTo(u + c * .14, v - c * .14); ctx.lineTo(u - c * .14, v + c * .14); ctx.stroke(); }
  }
  function ghost() {
    const g = drag && drag.moved ? { type: drag.p.type, rot: drag.p.rot, lift: drag.p } : { type: tool, rot }, ok = hover && G.free(hover.x, hover.y); if (!ok) return trace;
    const k = [g.type, g.rot, hover.x, hover.y, G.wave].join(); if (k !== ghostKey) { ghostKey = k; ghostTrace = pack(G.trace({ ...g, x: hover.x, y: hover.y })); info(); } return ghostTrace;
  }

  // ---------- time ----------
  function flyThings(dt) {
    for (const s of shards) {
      s.age += dt;
      if (s.go) { s.wait -= dt; if (s.wait > 0) { continue; } s.rest = false; s.sx += dt * 1.5; const k = s.sx * s.sx, tx = cv.width * .74, ty = -c * .4; s.x += (tx - s.x) * Math.min(1, k * dt * 7); s.y += (ty - s.y) * Math.min(1, k * dt * 7); s.z += dt * c * 1.2 * (1 - Math.min(1, s.sx)); s.rot += s.vr * dt; s.f += dt * 7; s.fade = clamp((s.y + c * .4) / c, 0, 1); if (s.y < 0) s.dead = true; continue; }
      if (s.rest) { if (home && s.age > 14) { s.fade = 1 - (s.age - 14); if (s.fade <= 0) s.dead = true; } continue; }
      s.vz -= 15 * c * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.rot += s.vr * dt; s.f += s.vf * dt;
      if (s.x < ox + 4 || s.x > cv.width - ox - 4) { s.vx *= -.5; s.x = clamp(s.x, ox + 4, cv.width - ox - 4); } if (s.y < oy + 4 || s.y > cv.height - oy - 4) { s.vy *= -.5; s.y = clamp(s.y, oy + 4, cv.height - oy - 4); }
      if (s.z <= 0) { s.z = 0; if (Math.abs(s.vz) < c * 1.1) { s.rest = true; s.f = 0; } else { s.vz *= -.36; s.vx *= .55; s.vy *= .55; s.vf *= .5; s.vr *= .6; } }
    }
    shards = shards.filter(s => !s.dead);
    for (const s of sparks) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 3; s.vy *= 1 - dt * 3; } sparks = sparks.filter(s => s.life > 0);
    for (const b of blooms) b.t += dt * 1.9; blooms = blooms.filter(b => b.t < 1); for (const r of rings) r.t += dt * 1.3; rings = rings.filter(r => r.t < 1); for (const n of nums) n.t += dt * .8; nums = nums.filter(n => n.t < 1);
  }
  let last = 0, frames = 0;
  function frame(ts) {
    requestAnimationFrame(frame); const dt = clamp((ts - last) / 1000, 0, .05); const raw = ts - last; last = ts; if (!ready) { if ((Stage.done() && Studio.done(FIRST)) || performance.now() - began > 14000) { ready = true; Stage.check(); Studio.warm(); resize(); if (!home) tray(); document.body.classList.add('lit'); } return; }
    if (glazed !== (Stage.ok && Studio.ok)) { resize(); if (!home) tray(); } if (!G || !ground) return; if (glazed && raw < 200 && !document.hidden) { slow += raw; if (++seen === 120) { if (slow / seen > 30 && quality > .4) { quality *= .68; resize(); } slow = seen = 0; } } if (++frames % 20 === 0 && !fits()) resize();
    if (glazed && chores.length && (G.phase === 'plan' || frames % 4 === 0) && Studio.idle()) { chores.shift()(); Studio.mark(); }
    ease = Math.min(1, ease + dt * 1.1); const k = (home ? 1 : speed) * ease; tick(dt * k); flyThings(dt * Math.min(1.5, k)); foresee(); draw(dt);
    if (!home) { showWho(); showNext(); } if (Math.abs(shownGlass - G.glass) > .5) { shownGlass = mix(shownGlass, G.glass, .2); if (Math.abs(shownGlass - G.glass) < 1) shownGlass = G.glass; $('glass').textContent = Math.round(shownGlass); }
  }
  function tick(dt) {
    now += dt; if (rew) return unwind(dt); acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; if (G.phase === 'wave' && !home) record(); G.step(1 / 60); if (home && G.phase !== 'lost' && G.foes.length < 9 && Math.random() < .014) { const e = G.spawn(Math.random() < .75 ? 'bead' : 'sliver', Math.floor(Math.random() * G.paths.length)); e.hp = e.max = 30; } }
    if (home) G.calm = Sim.CALM; const ev = G.events; G.events = []; for (const e of ev) handle(e);
  }

  // ---------- panels ----------
  const poorest = () => Math.min(...G.level.pieces.map(p => G.cost(p)));
  function hud() {
    $('name').textContent = G.level.name; const n = G.level.waves.length, w = Math.min(G.wave + 1, 999); $('wave').textContent = G.wave >= n ? `Wave ${w}, going on` : `Wave ${w} of ${n}`;
    $('go').disabled = !!rew || G.phase !== 'plan' && G.phase !== 'wave'; $('go').textContent = G.phase === 'plan' ? 'Let them in' : 'Rewind'; $('undo').disabled = !undo.length || G.phase !== 'plan'; $('undo').style.opacity = $('undo').disabled ? .35 : 1; $('sweep').disabled = !G.pieces.size || G.phase !== 'plan'; $('sweep').style.opacity = $('sweep').disabled ? .35 : 1;
    for (const b of $('tray').children) { const t = b.dataset.t, p = G.cost(t); b.querySelector('b').textContent = p; b.classList.toggle('poor', G.glass < p); b.setAttribute('aria-pressed', tool === t); }
  }
  function tray() {
    $('tray').innerHTML = G.level.pieces.map((t, i) => `<button data-t="${t}" aria-pressed="false" title="${PIECES[t].name} (${i + 1})"><canvas width="104" height="104"></canvas><span>${PIECES[t].name}</span><b></b></button>`).join('');
    for (const b of $('tray').children) { const t = b.dataset.t; if (ready) Art.piece(b.firstChild.getContext('2d'), t, [1, 1], 52, 60, glazed ? 96 : 104); b.onclick = () => choose(tool === t ? null : t); b.onpointerenter = () => { say(PIECES[t].name, PIECES[t].text); }; b.onpointerleave = info; }
  }
  const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
  const say = (b, t) => $('info').innerHTML = `<span>${b ? `<b>${esc(b)}.</b> ` : ''}${esc(t)}</span>`;
  function info() {
    if (home) return; const n = trace ? trace.tiles : 0;
    if (G.phase === 'plan' && hover && ghostTrace && ghostKey && (tool || drag) && G.free(hover.x, hover.y)) { const d = ghostTrace.tiles - n; $('info').innerHTML = `<span>Light would cross <b>${ghostTrace.tiles}</b> path tiles${d ? ` <span class="gain">(${d > 0 ? d + ' more' : -d + ' fewer'})</span>` : ''}. Scroll or press R to turn it.</span>`; return; }
    if (hover) { const e = G.foes.find(f => Math.hypot(f.x - hover.fx, f.y - hover.fy) < FOES[f.type].r + .25); if (e) return say(FOES[e.type].name, BRIEF[e.type]); const p = G.at(hover.x, hover.y); if (p && !tool) return say(PIECES[p.type].name, PIECES[p.type].text); if (G.ringAt(hover.x, hover.y)) return say('Portal', 'Light that goes in here comes out of the other one, still heading the same way.'); }
    if (G.wave === 0 && !G.pieces.size && G.phase === 'plan' && !failed) return say('', G.level.hint);
    if (tool && !failed) return say(PIECES[tool].name, PIECES[tool].text);
    if (G.phase === 'plan') {
      if (failed) return say('', failed);
      if (G.wave === 0 || !G.pieces.size) return say('', G.level.hint);
      return say('', `Light crosses ${n} of ${G.pathCells.size} path tiles.` + (!fate ? '' : !fate.leaks ? ' As it stands, nothing reaches the water.' : ` As it stands, ${fate.leaks} ${fate.leaks > 1 ? 'reach' : 'reaches'} the water.`));
    }
    say('', rew ? '' : 'If anything reaches the water, the wave rewinds.');
  }
  function place() { // the little menu beside a piece
    const b = $('bubble'); if (!picked || home || !G || G.at(picked.x, picked.y) !== picked) { b.hidden = true; picked = null; return; }
    b.hidden = false; $('turnIt').hidden = PIECES[picked.type].turns === 1; $('liftIt').disabled = G.phase !== 'plan'; $('liftIt').textContent = `Pick up (+${G.refund(picked.type)})`;
  }
  function choose(t) { tool = t; picked = null; place(); if (t && PIECES[t].turns > 1) rot = rot % PIECES[t].turns | 1; ghostKey = ''; hud(); info(); }

  // ---------- doing things ----------
  const snap = () => { undo.push(G.save()); if (undo.length > 60) undo.shift(); };
  const STAY = 'Pieces stay put while a wave runs. Rewind to change them.';
  const changed = () => { failed = ''; retrace(); hud(); info(); place(); keep(); };
  function keep() { if (home || G.phase !== 'plan') return; mem.run = { v: 4, level: G.level.name, state: G.save() }; remember(); }
  function put(x, y) {
    if (G.phase !== 'plan') return say('', STAY);
    if (!G.free(x, y)) return; if (G.glass < G.cost(tool)) { say('', `Not enough glass for that. You need ${G.cost(tool)}.`); return; }
    if (G.phase === 'plan') snap(); const p = G.place(tool, x, y, rot); if (!p) return; Sound.place(); ring(x, y, .7, .35); changed();
  }
  function turn(p, by = 1) { if (PIECES[p.type].turns === 1) return; if (G.phase !== 'plan') return say('', STAY); if (G.phase === 'plan') snap(); G.turn(p, by); if (p.type === tool) rot = p.rot; Sound.turn(); changed(); }
  function lift(p) { if (G.phase !== 'plan') return say('', STAY); snap(); G.lift(p); picked = null; Sound.lift(); changed(); }
  function gather() { if (home || G.phase !== 'plan' || !G.pieces.size) return; snap(); for (const p of [...G.pieces.values()]) G.lift(p); picked = null; Sound.lift(); changed(); }
  function back() { if (!undo.length || G.phase !== 'plan') return; G.load(undo.pop()); picked = null; Sound.lift(); changed(); }
  const MANY = { bead: 'marble,marbles', sliver: 'sliver,slivers', urn: 'urn,urns', turner: 'looking glass,looking glasses', onyx: 'onyx,onyxes', prism: 'prism,prisms', jar: 'bell jar,bell jars', clear: 'clear one,clear ones', shield: 'shielded marble,shielded marbles', twin: 'twice shielded marble,twice shielded marbles', sleeve: 'side-shielded marble,side-shielded marbles', wary: 'wary marble,wary marbles', azure: 'blue marble,blue marbles', ruby: 'rose marble,rose marbles', small: 'small marble,small marbles', heavy: 'heavy marble,heavy marbles', window: 'rose window', moon: 'moon' };
  let last_ = 'bead', ending = null;
  let rew = null, tape = [], tapeAt = 0, failed = '';
  const copy = () => ({ foes: G.foes.map(e => ({ ...e, hurt: 0, panes: e.panes && e.panes.map(p => ({ ...p })) })), orbs: G.orbs.map(o => ({ ...o, near: new Set(), tl: undefined, lu: undefined })), lamps: G.lamps.map(l => l.clock), shards: shards.length });
  const record = () => { if (tape.length && G.waveTime - tapeAt < .1) return; tapeAt = G.waveTime; tape.push(copy()); };
  function rewind(why) { if (rew || !before) return; failed = why; rew = { t: 0, len: calmMotion ? .25 : clamp(.7 + tape.length * .004, .8, 2), n: tape.length }; tell(); Sound.quiet(); Sound.rewind(); for (const s of shards) { s.go = false; s.rest = s.rest || s.z <= 0; } hud(); info(); }
  function unwind(dt) { // backwards, quick in the middle, and the glass on the floor goes back piece by piece
    rew.t += dt / rew.len; const q = clamp(rew.t, 0, 1), k = q * q * (3 - 2 * q), s = tape[Math.max(0, Math.round((1 - k) * (rew.n - 1)))];
    if (s) { G.foes = s.foes; G.orbs = s.orbs.map(o => ({ ...o })); if (shards.length > s.shards) shards.length = s.shards; } sparks.length = 0; dim = Math.max(dim, .5 * (1 - q));
    if (rew.t < 1) return; const first = tape[0]; rew = null; tape = []; G.load({ ...before, leaked: (before.leaked || 0) + 1 }); G.phase = 'plan'; G.calm = Sim.CALM; G.queue = []; G.foes = []; G.events = []; G.due = 0; if (first) { G.orbs = first.orbs; G.lamps.forEach((l, i) => { l.clock = first.lamps[i]; }); } shownGlass = G.glass; $('glass').textContent = G.glass; const w = failed; planning(); failed = w; info(); place();
  }
  function go() { if (rew) return; if (G.phase === 'wave') return rewind('Back to before the wave.'); if (G.phase !== 'plan' || ending === G) return; failed = ''; tape = []; tapeAt = -9; before = G.save(); for (const m of plaques) for (const t in m) mem.seen[t] = 1; keep(); undo = []; G.startWave(); picked = null; place(); Sound.wave(false); hud(); info(); }
  function planning() { undo = []; countWave(); retrace(); hud(); info(); keep(); }
  function setSpeed() { speed = speed % 3 + 1; $('speed').textContent = speed + '×'; }
  function setSound(v) { mem.mute = !v; Sound.set(v); if (v) Sound.start(); remember(); drawSound(); }
  const drawSound = () => { $('mute').textContent = mem.mute ? 'Turn sound on' : 'Mute everything'; $('sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/>${mem.mute ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>'}</svg>`; };

  let risen = false, dawn = 0;
  function open(i, state) {
    rew = null; tape = []; failed = '';
    risen = false; const n = $('title'); n.textContent = LEVELS[i].name; n.className = ''; void n.offsetWidth; n.className = 'on';
    levelIndex = i; G = new Sim.Game(LEVELS[i]); if (state) G.load(state); home = false; Sound.tune(i); tool = null; rot = 1; picked = null; drag = null; undo = []; hover = null; ease = 1; dim = 1; acc = 0; $('end').hidden = true; if (ready && glazed) Studio.forget();
    document.body.classList.remove('home'); shownGlass = G.glass; $('glass').textContent = G.glass; tray(); countWave(); resize(); retrace(); choose(state && state.pieces.length ? null : G.level.pieces[0]); hud(); showWho(); showNext(); info(); if (!fits()) resize(); keep();
  }
  const list = m => `<ul>${m.map(([on, t]) => `<li class="${on ? 'on' : ''}"><span class="mark"></span>${esc(t)}</li>`).join('')}</ul>`;
  function finish(won) {
    const L = G.level, e = $('end'); G.won = true; risen = won;
    Sound.quiet(); if (won) {
      for (const p of G.paths) for (let k = 1; k < 4; k++) ring(...p[p.length - 1], k * 2.2, .6, [170, 236, 232]);
      const m = [true, !G.leaked, G.maxPieces <= L.par], old = mem.marks[L.name] || []; mem.marks[L.name] = m.map((v, i) => v || !!old[i]); mem.run = null; remember(); Sound.won(); const next = LEVELS[levelIndex + 1];
      e.innerHTML = `<h2>${next ? 'All quiet' : 'The last lamp still burns'}</h2><p>${G.broken} broken. The best line broke ${G.bestLine} with one orb.</p>${list([[m[0], 'Every wave finished'], [m[1], 'No wave had to be rewound'], [m[2], `Never more than ${L.par} pieces (you used ${G.maxPieces})`]])}<div class="btns">${next ? '<button class="go" id="e1">Next level</button>' : ''}<button class="go plain" id="e2">Keep going</button><button class="go plain" id="e3">All levels</button></div>`;
      if (next) $('e1').onclick = () => open(levelIndex + 1); $('e2').onclick = () => { e.hidden = true; ending = null; risen = false; keep(); hud(); };
    }
    $('e3').onclick = goHome; const wait = won ? 1500 : 500, g = ending = G; setTimeout(() => { if (ending === g && G === g) e.hidden = false; }, wait);
  }
  function goHome() {
    home = true; rew = null; tape = []; failed = ''; tell(); whoKey = ''; $('title').className = ''; risen = false; Sound.quiet(); tool = null; picked = null; hover = null; drag = null; $('end').hidden = true; $('bubble').hidden = true; document.body.classList.add('home'); levels(); paintThumbs();
    levelIndex = 2; G = new Sim.Game(LEVELS[2]); G.glass = 9999; G.level = { ...LEVELS[2], pieces: Object.keys(PIECES) };
    for (const p of [['cobalt', 7, 4, 0], ['splitter', 12, 4, 1], ['mirror', 12, 2, 3], ['mirror', 13, 4, 3], ['mirror', 13, 6, 1], ['rose', 12, 6, 0], ['lens', 4, 4, 0]]) G.place(...p); resize(); retrace();
  }
  function levels() {
    const open_ = i => i === 0 || i >= 12 || !!mem.marks[LEVELS[i - 1].name] || !!mem.marks[LEVELS[i].name];
    $('levels').innerHTML = LEVELS.map((L, i) => {
      const d = L.paths.map(p => 'M' + p.map(([x, y]) => `${x + .5} ${y + .5}`).join('L')).join(''), m = mem.marks[L.name] || [], ok = open_(i);
      return `<button data-i="${i}" ${ok ? '' : 'disabled'} aria-label="${L.name}${ok ? '' : ', locked'}"><svg viewBox="0 0 15 9" style="background:${hall(i).tone}"><path d="${d}" fill="none" stroke="#c9a565" stroke-width=".95"/><path d="${d}" fill="none" stroke="${hall(i).line}" stroke-width=".74"/>${L.lamps.map(([x, y]) => `<circle cx="${x + .5}" cy="${y + .5}" r=".5" fill="#ffd792"/>`).join('')}${(L.rings || []).flat().map(([x, y]) => `<circle cx="${x + .5}" cy="${y + .5}" r=".34" fill="#0e4a55" stroke="#5ae2ea" stroke-width=".16"/>`).join('')}${L.paths.map(p => `<circle cx="${p[p.length - 1][0] + .5}" cy="${p[p.length - 1][1] + .5}" r=".45" fill="#8fe3e0"/>`).join('')}</svg><span>${L.name}</span><span class="marks">${[0, 1, 2].map(k => `<span class="mark ${m[k] ? 'on' : ''}"></span>`).join('')}</span></button>`;
    }).join('');
    for (const b of $('levels').children) if (thumbs[+b.dataset.i]) b.querySelector('svg').replaceWith(thumbs[+b.dataset.i]);
    for (const b of $('levels').children) b.onclick = () => { Sound.start(); open(+b.dataset.i); };
    const r = mem.run && LEVELS.findIndex(L => L.name === mem.run.level), next = LEVELS.findIndex(L => !mem.marks[L.name]);
    $('begin').textContent = r >= 0 && mem.run && (mem.run.state.wave || mem.run.state.pieces.length) ? `Continue ${mem.run.level}` : next > 0 ? `Play ${LEVELS[next].name}` : 'Begin';
    $('begin').onclick = () => { Sound.start(); if ($('begin').textContent.startsWith('Continue')) open(r, mem.run.state); else open(Math.max(0, next)); };
  }

  // ---------- pointer and keys ----------
  function cell(e) { const r = cv.getBoundingClientRect(), u = ((e.clientX - r.left) * dpr - ox) / c, v = ((e.clientY - r.top) * dpr - oy) / c, [x, y] = flip ? [v, u] : [u, v]; return { x: Math.floor(x), y: Math.floor(y), fx: x - .5, fy: y - .5 }; }
  cv.addEventListener('pointermove', e => { if (home) return; const h = cell(e), moved = !hover || h.x !== hover.x || h.y !== hover.y; hover = inside(h.x, h.y) ? h : null; if (drag && hover && (h.x !== drag.p.x || h.y !== drag.p.y) && G.phase === 'plan') drag.moved = true; if (moved || G.phase !== 'plan') { if (!(tool || drag) || !hover || !G.free(hover.x, hover.y)) info(); } const q = e.pointerType !== 'touch' && point(e); cv.style.cursor = q ? 'help' : hover && G.at(hover.x, hover.y) ? 'pointer' : 'default'; });
  cv.addEventListener('pointerleave', e => { if (!drag) hover = null; if (e.pointerType !== 'touch') tell(); info(); });
  cv.addEventListener('pointerdown', e => {
    if (home || e.button || !$('end').hidden) return; Sound.start(); hover = cell(e); const p = G.at(hover.x, hover.y); if (e.pointerType === 'touch') { if (p) tell(); else if (point(e)) return; } try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    if (p) drag = { p, moved: false }; else if (tool) put(hover.x, hover.y); if (!p && picked) { picked = null; place(); }
  });
  cv.addEventListener('pointerup', e => {
    if (!drag) { if (e.pointerType === 'touch') hover = null; return; } const { p, moved } = drag; drag = null; const h = cell(e);
    if (moved) { if (G.free(h.x, h.y)) { snap(); G.move(p, h.x, h.y); picked = null; Sound.place(); } changed(); } else { turn(p); picked = p; place(); } if (e.pointerType === 'touch') hover = null;
  });
  cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (home) return; const h = cell(e), p = G.at(h.x, h.y); if (p) lift(p); else choose(null); });
  cv.addEventListener('wheel', e => { if (home) return; e.preventDefault(); spin(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  let lastSpin = 0;
  function spin(by) { const t = performance.now(); if (t - lastSpin < 70) return; lastSpin = t; const p = hover && G.at(hover.x, hover.y); if (p) return turn(p, by); if (tool) { const n = PIECES[tool].turns; if (n === 1) return; rot = (rot + by * 2 + n) % n; Sound.turn(); if (hover) ghost(); } }
  addEventListener('keydown', e => {
    if (home || e.ctrlKey && e.key !== 'z' || e.metaKey && e.key !== 'z') return; const k = e.key.toLowerCase(), n = +k;
    if (n >= 1 && n <= G.level.pieces.length) choose(tool === G.level.pieces[n - 1] ? null : G.level.pieces[n - 1]);
    else if (k === 'r' || k === 'e') { lastSpin = 0; spin(1); } else if (k === 'q') { lastSpin = 0; spin(-1); } else if (k === 'z') back(); else if (k === 'c') gather(); else if (k === 'f') setSpeed(); else if (k === 'm') setSound(mem.mute); else if (k === 'escape') choose(null);
    else if (k === 'x' || k === 'delete' || k === 'backspace') { const p = hover && G.at(hover.x, hover.y) || picked; if (p) lift(p); } else if (k === ' ' && $('end').hidden) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); go(); } else return;
  });
  $('go').onclick = () => { Sound.start(); go(); }; $('undo').onclick = back; $('sweep').onclick = gather; $('speed').onclick = setSpeed; $('sound').onclick = () => { $('mix').hidden = !$('mix').hidden; Sound.start(); }; $('mute').onclick = () => setSound(mem.mute); $('begin').addEventListener('pointerdown', Sound.start);
  for (const k of ['music', 'fx']) { $(k).value = mem[k] * 100; $(k).oninput = () => { mem[k] = $(k).value / 100; Sound.level(k, mem[k]); if (mem.mute) setSound(true); if (k === 'fx') Sound.place(); remember(); }; }
  addEventListener('pointerdown', e => { if (e.target !== cv && !e.target.closest('#who button,#next button')) tell(); if (!$('mix').hidden && !e.target.closest('#mix,#sound')) $('mix').hidden = true; }, true); $('back').onclick = goHome;
  $('turnIt').onclick = () => picked && turn(picked); $('liftIt').onclick = () => picked && lift(picked);
  document.addEventListener('visibilitychange', () => { last = performance.now(); });

  // ---------- begin ----------
  const sheet = Art.marble(760, 480, { ...Art.STONE.white, seed: 11 }); document.body.style.backgroundImage = `url(${sheet.toDataURL('image/jpeg', .85)})`;
  if (mem.run && mem.run.v === 3) { const { level, state } = mem.run, L = LEVELS.find(q => q.name === level), n = L && L.purse.length; mem.run = L ? { v: 4, level, state: { ...state, pieces: [], glass: state.wave < n ? L.purse[state.wave] : L.purse[n - 1] + 30 * (state.wave - n + 1) } } : null; } // saved before each level had its own few pieces: keep the wave, hand the glass back
  if (mem.run && mem.run.v !== 4) mem.run = null;
  drawSound(); goHome(); new ResizeObserver(() => { if (!fits()) resize(); }).observe($('stage')); if (ready) document.body.classList.add('lit'); requestAnimationFrame(frame);
  const hot = window.claude && window.claude.hot, start = d => { if (d && d.playing && mem.run) { const i = LEVELS.findIndex(L => L.name === mem.run.level); if (i >= 0) open(i, mem.run.state); } };
  if (hot && hot.snapshot) hot.snapshot(() => ({ playing: !home })); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);

  // for the checks in test/
  window.slowLight = { get G() { return G; }, get glazed() { return glazed; }, get ready() { return ready; }, get quality() { return quality; }, open, go, tick, draw, flyThings, choose, changed, mem, get shards() { return shards; }, setSpeed: v => { speed = v; }, count: countWave, get rig() { return { c, ox, oy, dpr, flip, P }; } };
}
