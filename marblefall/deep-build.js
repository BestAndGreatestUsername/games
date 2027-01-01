// Slow light, the deep halls: shapes. Everything is built from code: arcades, columns, temples, domes, statues, cannons, crystals, thorns.
const Build = (() => {
  const T = THREE, TAU = Math.PI * 2, LH = .9, M = new T.Matrix4(), seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, V = (x, y, z) => new T.Vector3(x, y, z);
  // a bag of shapes that ends up as one mesh
  class Bag {
    constructor() { this.p = []; this.n = []; }
    add(g, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { const q = g.index ? g.toNonIndexed() : g, m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s)), nm = new T.Matrix3().getNormalMatrix(m), P = q.attributes.position, N = q.attributes.normal, v = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); } return this; }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); return g; }
    mesh(mat, shadow = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
  }
  const lathe = (pts, seg = 20) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
  const box = (w, h, d, b = .03) => { const s = new T.Shape(), x = w / 2 - b, z = d / 2 - b; s.moveTo(-x, -z); s.lineTo(x, -z); s.lineTo(x, z); s.lineTo(-x, z); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g; }; // stands on its base
  // a fluted column with a leafy capital
  function shaft(r, y0, y1, r0 = 1, r1 = .85, n = 24, tilt = 0) { const p = [], ring = (y, q) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, w = r * q * (i % 2 ? .90 : 1), x = Math.sin(a) * w, z = Math.cos(a) * w; return [x, y + (tilt ? x * tilt + z * tilt * .5 : 0), z]; }), H = y1 - y0, R = tilt ? [ring(y0, r0), ring(y1, r1)] : [ring(y0, r0), ring(y0 + H * .4, (r0 * .985)), ring(y1, r1)]; if (R[0].some(q => q[1] !== y0)) R[0] = R[0].map(q => [q[0], y0, q[2]]);
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b, c, d] = [R[k][i], R[k][j], R[k + 1][j], R[k + 1][i]]; p.push(...a, ...b, ...c, ...a, ...c, ...d); } if (tilt) { const t = R[R.length - 1]; for (let i = 0; i < n; i++) p.push(...t[i], ...t[(i + 1) % n], 0, y1, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
  const foot = r => lathe([[r * 1.42, 0], [r * 1.42, r * .24], [r * 1.24, r * .32], [r * 1.36, r * .50], [r * 1.18, r * .68], [r * 1.02, r * .80]], 18), kept = {};
  // one acanthus leaf: wide in the middle, a rib down its back, its tip curling over. Stands on y 0 and leans out along z
  const leaf = (() => { const row = [[.00, .00, .17], [.05, .30, .26], [.10, .58, .27], [.20, .82, .22], [.36, .97, .14], [.47, .90, .035]], keep = {}; return (r, l, out) => { const key = r + '|' + l + '|' + out; if (keep[key]) return keep[key]; const make = side => { const p = [], ix = []; row.forEach(([z, y, w], i) => { for (const q of [-1, 0, 1]) p.push(q * w * r, y * l * r, (out + z + (q ? -.045 : .035) - (side < 0 ? .05 : 0)) * r); if (i) { const k = i * 3; for (const e of [0, 1]) { const a = k - 3 + e, b = a + 1, c = k + e, d = c + 1; side > 0 ? ix.push(a, b, d, a, d, c) : ix.push(a, d, b, a, c, d); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }; return (keep[key] = new Bag().add(make(1)).add(make(-1)).geo()); }; })();
  function col(r, h) { const key = r + '|' + h; if (kept[key]) return kept[key].clone(); const b = new Bag(), t = h - r * 1.9; b.add(foot(r)); b.add(shaft(r, r * .78, t)); b.add(lathe([[r * .84, t - r * .04], [r * .98, t + r * .06], [r * .80, t + r * .15], [r * .78, t + r * .8], [r * .86, t + r * 1.12], [r * 1.16, t + r * 1.40], [r * 1.16, t + r * 1.47]], 16));
    for (const [n, y, l, q, o] of [[8, .10, .74, 0, .86], [8, .44, .92, .5, .87]]) for (let i = 0; i < n; i++) b.add(leaf(r, l, o), 0, t + r * y, 0, (i + q) / n * TAU);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; b.add(new T.TorusGeometry(r * .20, r * .09, 5, 10), Math.sin(a) * r * 1.32, t + r * 1.22, Math.cos(a) * r * 1.32, a + Math.PI / 2); } b.add(box(r * 2.5, r * .44, r * 2.5, r * .06), 0, h - r * .44, 0); return (kept[key] = b.geo()).clone(); }
  const plume = {}; // a folded wing: rows of long feathers hanging from a raised arm. side -1 or 1, light for the small ones. Gives [feathers, gold edge]
  const wing = (side, light) => { const key = side + (light ? 'l' : ''); if (plume[key]) return plume[key].map(q => q.clone()); const p = new Bag(), o = new Bag(), arm = new T.CatmullRomCurve3([[.05, .74], [.17, 1.00], [.33, 1.20], [.50, 1.27], [.62, 1.20]].map(q => new T.Vector3(q[0], q[1], 0)));
    const feather = (l, w) => { const s = new T.Shape(); s.moveTo(-w * .30, 0); s.lineTo(w * .30, 0); s.bezierCurveTo(w * .56, -l * .30, w * .54, -l * .78, w * .10, -l); s.bezierCurveTo(-w * .34, -l * .92, -w * .52, -l * .40, -w * .30, 0); s.closePath(); return new T.ExtrudeGeometry(s, light ? { depth: .022, bevelEnabled: false, curveSegments: 4 } : { depth: .012, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1, curveSegments: 7 }).rotateY(light ? .24 : .16); };
    for (const [n, l0, l1, w, z, a0, a1] of light ? [[8, .46, 1.0, .165, 0, -.10, .34], [6, .28, .56, .165, .036, -.04, .46]] : [[13, .46, 1.02, .100, 0, -.10, .34], [12, .30, .60, .088, .030, -.06, .42], [11, .16, .32, .078, .058, 0, .52]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), at = arm.getPointAt(Math.min(1, .03 + t * .97)), l = l0 + (l1 - l0) * Math.pow(t, .8) * (t > .9 ? .94 : 1); p.add(feather(l, w).rotateZ(a0 + (a1 - a0) * t * t), at.x, at.y, z + (i % 2) * .006 + i * .0012); }
    p.add(new T.TubeGeometry(arm, light ? 9 : 24, light ? .042 : .034, light ? 5 : 8, false).scale(1, 1, 1.3), 0, 0, light ? .045 : .062); if (!light) o.add(new T.TubeGeometry(arm, 24, .010, 6, false), 0, .012, .108);
    return (plume[key] = [p.geo(), o.geo()].map(e => { if (side > 0) return e; e.scale(-1, 1, 1); for (const nm of ['position', 'normal']) { const ar = e.attributes[nm].array; for (let j = 0; j < ar.length; j += 9) for (let c = 0; c < 3; c++) { const v = ar[j + c]; ar[j + c] = ar[j + 3 + c]; ar[j + 3 + c] = v; } } return e; })).map(q => q.clone()); };
  const stump = (r, h) => { const b = new Bag(); b.add(foot(r)); b.add(shaft(r, r * .78, h, 1, .96, 24, .5)); return b.geo(); }; // snapped off
  const slim = (r, h) => new Bag().add(lathe([[r * 1.4, 0], [r * 1.4, r * .5], [r, r * .8], [r * .86, h - r * 1.6], [r * 1.0, h - r * 1.3], [r * 1.35, h - r * .5]], 8)).add(new T.BoxGeometry(r * 2.8, r * .5, r * 2.8), 0, h - r * .25, 0).geo(); // for far away
  function arch(shape, x, w, y0, spring, pointed) { // cuts an opening
    const h = new T.Path(), r = w / 2; h.moveTo(x - r, y0); h.lineTo(x + r, y0); h.lineTo(x + r, spring); if (pointed) { spring += r * .7; h.lineTo(x + r, spring); } h.absarc(x, spring, r, 0, Math.PI, false); h.lineTo(x - r, y0); shape.holes.push(h);
  }
  const slab = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); return s; };
  const pull = (s, d, b = .05) => { const g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 9 }); g.translate(0, 0, b); return g; };

  // a wall of great arches going down into the lava: three storeys, each with taller openings
  function arcade(bag, gold, len, depth, at, ry, top = -.62) {
    let y = top; const bay = 2.5, n = Math.max(1, Math.round(len / bay)), w = len / n;
    const place = (g, yy, zz = 0) => bag.add(g, at[0] + Math.sin(ry) * zz, yy, at[1] + Math.cos(ry) * zz, ry);
    for (const [h, open, thick] of [[2.2, .62, .5], [3.4, .66, .62], [6.4, .7, .8]]) {
      const s = slab(len, h); for (let i = 0; i < n; i++) arch(s, -len / 2 + w * (i + .5), w * open, .001, h - w * open / 2 - .42, false); y -= h; place(pull(s, thick, .04), y, -thick + (thick - .5));
      place(box(len + .16, .16, .3, .04), y + h - .16, thick - .42); for (let i = 0; i <= n; i++) { place(box(.44, h, .34, .04).translate(-len / 2 + w * i, 0, 0), y, thick - .40); }
      if (gold) gold.add(box(len + .1, .035, .06, .01), at[0] + Math.sin(ry) * (thick - .24), y + h - .19, at[1] + Math.cos(ry) * (thick - .24), ry);
    }
  }
  const lancet = (w, h) => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.closePath(); return new T.ShapeGeometry(s, 9); }; // a round-headed window

  // a real statue on a small base, k tall in units of 2.1: the orator or Minerva
  let turnS = 0; function statue(b, g, x, y, z, k = 1, ry = 0, who) {
    const n = who || (turnS++ % 2 ? 'minervaS' : 'oratorS'), H = 2.05; b.add(box(.92, .10, .92, .02), x, y, z, ry, k); b.add(box(.78, .16, .78, .02), x, y + .09 * k, z, ry, k); g.add(new T.BoxGeometry(.80, .025, .80), x, y + .20 * k, z, ry, k); b.add(Marbles(n), x, y + .24 * k, z, ry + FACE[n[0]], k * H);
  }
  const FACE = { o: 0, m: 0, b: 0 };
  // the same figures as tall as towers, standing in the fire
  function giant(b, x, y, z, tall, ry, who) { b.add(Marbles(who), x, y, z, ry + FACE[who[0]], tall); }
  // a solid pier: fills its square, as tall as the light it stops, flat on top, a lion on each side
  function pier(b, g, x, y, z, h) {
    b.add(box(.98, .16, .98, .03), x, y, z); b.add(box(.86, h - .30, .86, .02), x, y + .14, z); b.add(box(.98, .17, .98, .03), x, y + h - .17, z); for (const yy of [.175, h - .185]) g.add(new T.BoxGeometry(.90, .035, .90), x, y + yy, z);
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(box(.15, h - .36, .15, .02), x + a * .385, y + .19, z + c * .385); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.add(Marbles('lion'), x + Math.sin(a) * .40, y + h * .5 - .26, z + Math.cos(a) * .40, a, .54); g.add(new T.TorusGeometry(.235, .022, 6, 28), x + Math.sin(a) * .435, y + h * .5, z + Math.cos(a) * .435, a); }
  }
  // a victory column: a gilded band winds up the shaft to whoever stands on top
  function trajan(b, g, x, y, z, r, h, ry = 0, deep = 0) {
    if (deep) b.add(new T.BoxGeometry(r * 3.4, deep, r * 3.4), x, y - deep / 2, z); b.add(box(r * 3.4, r * .4, r * 3.4, .04), x, y, z); b.add(box(r * 2.9, r * 1.5, r * 2.9, .04), x, y + r * .4, z); b.add(box(r * 3.3, r * .3, r * 3.3, .04), x, y + r * 1.9, z); g.add(new T.BoxGeometry(r * 2.94, r * .10, r * 2.94), x, y + r * 1.72, z); const y0 = y + r * 2.2;
    b.add(lathe([[r * 1.4, 0], [r * 1.42, r * .3], [r * 1.05, r * .55], [r, r * .7], [r * .94, h * .5], [r * .88, h - r * .6], [r * 1.02, h - r * .5], [r * 1.25, h - r * .15], [r * 1.25, h]], 28), x, y0, z); b.add(box(r * 2.9, r * .3, r * 2.9, .04), x, y0 + h, z);
    const pts = [], n = Math.max(4, Math.round((h - r * 1.6) / (r * 1.15))); for (let i = 0; i <= n * 14; i++) { const u = i / (n * 14), a = u * n * TAU; pts.push(V(Math.sin(a) * r * (1.0 - .11 * u), r * .8 + u * (h - r * 1.6), Math.cos(a) * r * (1.0 - .11 * u))); } g.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 18, r * .075, 5), x, y0, z); statue(b, g, x, y0 + h + r * .3, z, r * 2.3, ry);
  }
  // rings of wall: a cylinder with thickness, all round or part of the way
  function wall(b, x, z, r0, r1, y0, y1, a = 0, l = TAU, seg = 48) { for (const p of [[[r0, y1], [r0, y0]], [[r1, y0], [r1, y1]], [[r1, y1], [r0, y1]]]) b.add(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), seg, a, l), x, 0, z); }
  // a stepped saucer dome with gilded ribs and an open eye
  function cupola(b, g, x, y, z, r, o = {}) {
    const rise = r * (o.rise ?? .74), eye = r * (o.eye ?? .17), n = o.n || 14, p = [], s = r * .07; for (let i = 0; i < 3; i++) { p.push([r * (1.06 - i * .07), s * i], [r * (1.06 - i * .07), s * (i + 1)]); } b.add(lathe(p, 48), x, y, z); const arc = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.acos(eye / (r * .93)); arc.push([r * .93 * Math.cos(a), s * 2.4 + rise * Math.sin(a)]); } b.add(lathe(arc, 48), x, y, z);
    const curve = new T.CatmullRomCurve3(arc.map(q => V(q[0] * 1.004, q[1] + .01, 0))); for (let i = 0; i < n; i++) g.add(new T.TubeGeometry(curve, 16, r * .016, 5), x, y, z, i / n * TAU); for (const k of [.33, .66]) { const q = arc[Math.round(14 * k)]; g.add(new T.TorusGeometry(q[0] * 1.005, r * .012, 5, 56), x, y + q[1], z, 0, 1, Math.PI / 2); } const t = arc[14]; g.add(new T.TorusGeometry(eye * 1.05, r * .035, 8, 32), x, y + t[1], z, 0, 1, Math.PI / 2); return y + t[1];
  }
  function tower(b, g, w, x, z, y, r, h, o = {}) { // a round tower: rings of columns, one on top of another, under a dome
    const levels = o.levels || 3; let yy = y, rr = r; b.add(lathe([[rr * 1.3, 0], [rr * 1.3, .18], [rr * 1.2, .18], [rr * 1.2, .36], [rr * 1.1, .36]], 32), x, yy, z); yy += .34;
    for (let i = 0; i < levels; i++) { const hh = h / levels, n = 10, e = rr * .22; b.add(new T.CylinderGeometry(rr * .78, rr * .78, hh, 28).translate(0, hh / 2, 0), x, yy, z); for (let k = 0; k < n; k++) { const a = k / n * TAU, c = a + TAU / n / 2; b.add(slim(rr * .085, hh - e), x + Math.sin(a) * rr * .98, yy, z + Math.cos(a) * rr * .98, a); w.add(lancet(rr * .27, hh * .56), x + Math.sin(c) * rr * .79, yy + hh * .14, z + Math.cos(c) * rr * .79, c); }
      b.add(lathe([[rr * .80, hh - e], [rr * 1.08, hh - e], [rr * 1.08, hh - e * .45], [rr * 1.20, hh - e * .30], [rr * 1.20, hh], [rr * .7, hh + .02]], 32), x, yy, z); g.add(new T.TorusGeometry(rr * 1.085, rr * .018, 5, 44), x, yy + hh - e * .72, z, 0, 1, Math.PI / 2); yy += hh; rr *= .85; }
    const t = cupola(b, g, x, yy, z, rr * 1.0, { n: 10, eye: .12 }); g.add(new T.SphereGeometry(rr * .14, 14, 10), x, t + rr * .10, z); g.add(new T.ConeGeometry(rr * .06, rr * .55, 8), x, t + rr * .46, z);
  }
  // a parapet of turned balusters between posts with gilded balls
  const crenels = (b, len, x, y, z, ry, g) => { const at = (u, q, yy) => b.add(q, x + Math.cos(ry) * u, yy, z - Math.sin(ry) * u, ry); at(0, box(len, .09, .26, .02), y - .06); at(0, box(len, .08, .24, .02), y + .34); const n = Math.floor(len / .22), bal = lathe([[.05, 0], [.028, .06], [.062, .16], [.03, .27], [.05, .34]], 7), m = Math.max(1, Math.round(len / 2.2)); for (let i = 0; i < n; i++) at(-len / 2 + (i + .5) * len / n, bal, y + .01); for (let i = 0; i <= m; i++) { const u = -len / 2 + i * len / m; at(u, box(.26, .50, .30, .02), y); at(u, lathe([[.05, 0], [.05, .04], [.13, .12], [.14, .20], [.10, .24], [.12, .27], [0, .27]], 12), y + .49); } };
  // a temple front: steps, columns, a frieze with a gold line, and a gable. It faces along ry
  function portico(b, g, x, y, z, ry, wd, hh, n, o = {}) {
    const q = new Bag(), go = new Bag(), r = o.r || hh * .062, d = o.d || .95; for (let i = 0; i < 3; i++) q.add(box(wd + 1.5 - i * .36, .16, d + 1.0 - i * .30, .02), 0, i * .155, 0); const y0 = .47, top = y0 + hh; for (let i = 0; i < n; i++) q.add(col(r, hh), -wd / 2 + r * 1.4 + i * (wd - r * 2.8) / (n - 1), y0, d / 2 - r * 1.3);
    q.add(box(wd + .12, .20, d, .02), 0, top, 0); q.add(box(wd + .02, .36, d - .08, .01), 0, top + .19, 0); q.add(box(wd + .55, .14, d + .40, .02), 0, top + .54, 0); for (const yy of [.215, .525]) go.add(new T.BoxGeometry(wd + .06, .03, d + .02), 0, top + yy, 0); const m = Math.round(wd / .42); for (let i = 0; i < m; i++) { q.add(new T.BoxGeometry(.10, .08, .14), -wd / 2 + (i + .5) * wd / m, top + .50, d / 2 + .06); if (i % 2 === 0) go.add(new T.SphereGeometry(.055, 10, 8), -wd / 2 + (i + .5) * wd / m, top + .37, d / 2 - .03); }
    const e = wd / 2 + .28, up = wd * .20, yb = top + .67, tri = k => { const s = new T.Shape(); s.moveTo(-e * k, 0); s.lineTo(e * k, 0); s.lineTo(0, up * k); s.closePath(); return s; }, frame = tri(1), in_ = tri(.76); frame.holes.push(new T.Path(in_.getPoints().map(p => new T.Vector2(p.x, p.y + up * .075)))); q.add(pull(frame, .5, .03), 0, yb, d / 2 - .30); q.add(pull(tri(.94), d - .2, .02), 0, yb, -d / 2 + .10); const len = Math.hypot(e, up); for (const s of [-1, 1]) go.add(new T.BoxGeometry(len, .035, .54), s * e / 2, yb + up / 2 + .03, d / 2 - .05, 0, 1, 0, -s * Math.atan2(up, e));
    for (const [X, Y, k] of [[-e + .06, yb + .05, .8], [e - .06, yb + .05, .8], [0, yb + up + .02, 1.25]]) for (let i = 0; i < 5; i++) go.add(new T.ConeGeometry(.055 * k, .42 * k, 4).translate(0, .24 * k, 0), X, Y, d / 2 - .1, 0, 1, 0, (i - 2) * .42); b.add(q.geo(), x, y, z, ry); g.add(go.geo(), x, y, z, ry); return { mid: yb + up * .36, front: d / 2 };
  }

  // the temple at the far side of the bridge, its face turned to the field
  function citadel(b, g, w, X, Z0, Z1) {
    const fx = X + 1.1, cx = fx + 6.6, R = 4.3, p = portico(b, g, fx + .35, 0, 0, -Math.PI / 2, 6.6, 4.3, 6);
    const s = slab(6.5, 5.3); arch(s, 0, 1.9, .001, 2.6, false); for (const q of [-2.1, 2.1]) arch(s, q, 1.0, 1.2, 2.6, false); b.add(pull(s, .8, .04), fx + 1.9, 0, 0, -Math.PI / 2); for (const q of [-2.1, 2.1]) statue(b, g, fx + 1.35, 1.2, q, .92, -Math.PI / 2); b.add(box(2.6, 5.3, 6.4, .04), fx + 3.1, 0, 0);
    b.add(new T.CylinderGeometry(R, R, 6.9, 56).translate(0, 3.45, 0), cx, 0, 0); for (const [y, q] of [[3.1, .18], [6.5, .30]]) { b.add(lathe([[R, 0], [R + q, .10], [R + q, .30], [R, .42]], 56), cx, y, 0); g.add(new T.TorusGeometry(R + q + .01, .035, 6, 72), cx, y + .20, 0, 0, 1, Math.PI / 2); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, c = a + TAU / 36; b.add(slim(.13, 2.75), cx + Math.sin(a) * (R + .06), 3.52, Math.cos(a) * (R + .06), a); w.add(lancet(.72, 1.9), cx + Math.sin(c) * (R + .015), 3.9, Math.cos(c) * (R + .015), c); } cupola(b, g, cx, 6.85, 0, R * 1.0, { n: 20, rise: .66 });
    for (const q of [-1, 1]) tower(b, g, w, fx + 1.5, q * 4.9, 0, 1.05, 5.6, { levels: 2 });
    return { rose: [fx - .16, p.mid, 0, .30], door: [fx + .3, 0, 0] };
  }

  // ---------- what the player handles ----------
  const base = r => lathe([[0, 0], [r, 0], [r, .05], [r * .93, .075], [r * .93, .10], [r * .8, .125], [0, .125]], 32);
  function crystal(r, h, n, sharp = .5) { const p = [[0, h], [r * .62, h * .72], [r, h * sharp], [r * .78, h * .14], [0, 0]], g = lathe(p, n).toNonIndexed(); g.computeVertexNormals(); return g; }
  // what hangs under a floating floor: a turned marble boss with gilded rings and a drop at its tip
  function pendant(b, g, x, y, z, r, l) {
    b.add(lathe([[0, -l], [r * .16, -l * .95], [r * .24, -l * .86], [r * .16, -l * .79], [r * .30, -l * .66], [r * .58, -l * .48], [r * .72, -l * .33], [r * .62, -l * .22], [r * .70, -l * .17], [r * .98, -l * .08], [r, 0]], 20), x, y, z);
    for (const [q, t, k] of [[.99, .055, -.05], [.66, .05, -.20], [.21, .045, -.80]]) g.add(new T.TorusGeometry(r * q, r * t, 6, 28), x, y + l * k, z, 0, 1, Math.PI / 2);
    g.add(new T.SphereGeometry(r * .15, 12, 10), x, y - l - r * .06, z); g.add(new T.ConeGeometry(r * .07, r * .5, 8).rotateX(Math.PI), x, y - l - r * .38, z);
  }
  // a floor's own leg, from its underside down into the lava
  function leg(b, g, x, y, z, r) { if (Build.loft) return pendant(b, g, x, y, z, r * .9, .8 + r * 1.4); const l = y + 12.5; b.add(lathe([[r * .92, -l], [r * .78, -l + 1.6], [r * .70, -.62], [r * .86, -.56], [r * .86, -.44], [r * .74, -.38], [r * .98, -.12], [r * 1.12, -.08], [r * 1.12, 0]], 22), x, y, z); for (const [q, d] of [[.88, -.50], [1.13, -.04]]) g.add(new T.CylinderGeometry(r * q, r * q, .045, 26, 1, true), x, y + d, z); for (let d = 3; d < l - 1; d += 3) { b.add(new T.CylinderGeometry(r * .92, r * .92, .16, 22), x, y - d, z); g.add(new T.CylinderGeometry(r * .93, r * .93, .035, 26, 1, true), x, y - d, z); } }
  // the underside of a floor: tiers that step inwards, brackets along the rim, gold where they meet, bosses below
  function under(b, g, W, H, solid, wx, wz, dy = 0, hung = false) {
    const far = (x, y) => { for (let d = 1; d < 6; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && !solid(x + i, y + j)) return d; return 6; }, D = [], at = (x, y) => D[y] && D[y][x] || 0;
    for (let y = 0; y < H; y++) { D[y] = []; for (let x = 0; x < W; x++) D[y][x] = solid(x, y) ? far(x, y) : 0; }
    const top = [-1.42, -1.80, -2.55, -3.45].map(q => q + dy), size = [.38, .75, .90, .95], inset = [.10, .34, .30, .26];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 4; k++) if (at(x, y) > (k < 2 ? 0 : k - 1)) {
      const lim = k < 2 ? 0 : k - 1, e = [at(x + 1, y) > lim, at(x - 1, y) > lim, at(x, y + 1) > lim, at(x, y - 1) > lim], q = inset[k], x0 = wx(x) - (e[1] ? .5 : .5 - q), x1 = wx(x) + (e[0] ? .5 : .5 - q), z0 = wz(y) - (e[3] ? .5 : .5 - q), z1 = wz(y) + (e[2] ? .5 : .5 - q), yb = top[k] - size[k];
      b.add(new T.BoxGeometry(x1 - x0, size[k], z1 - z0), (x0 + x1) / 2, yb + size[k] / 2, (z0 + z1) / 2);
      const line = (w, d, X, Z) => g.add(new T.BoxGeometry(w, .055, d), X, yb + .10, Z);
      if (!e[0]) line(.03, z1 - z0, x1 + .012, (z0 + z1) / 2); if (!e[1]) line(.03, z1 - z0, x0 - .012, (z0 + z1) / 2); if (!e[2]) line(x1 - x0, .03, (x0 + x1) / 2, z1 + .012); if (!e[3]) line(x1 - x0, .03, (x0 + x1) / 2, z0 - .012);
      if (k === 1) for (const u of [-.25, .25]) { const c = (X, Z) => b.add(lathe([[0, -.30], [.045, -.27], [.07, -.19], [.05, -.12], [.12, 0]], 8), X, -1.80 + dy, Z); if (!e[0]) c(wx(x) + .36, wz(y) + u); if (!e[1]) c(wx(x) - .36, wz(y) + u); if (!e[2]) c(wx(x) + u, wz(y) + .36); if (!e[3]) c(wx(x) + u, wz(y) - .36); }
    }
    const all = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) all.push([x, y, at(x, y)]); all.sort((p, q) => q[2] - p[2] || ((p[0] * 7 + p[1] * 13) % 11) - ((q[0] * 7 + q[1] * 13) % 11)); const got = [];
    for (const [x, y, d] of all) if (d >= 2 && got.every(p => Math.hypot(p[0] - x, p[1] - y) >= (d > 2 ? 2.9 : 2.4))) { got.push([x, y]); const k = Math.min(3, d); (hung ? pendant : leg)(b, g, wx(x), top[k] - size[k] + .02, wz(y), hung ? .30 + k * .085 : .38 + k * .10, 1.1 + k * .62); }
    if (hung) return; // every separate bit of floor gets at least one leg, however small it is
    const seen = new Set(), key = (x, y) => y * W + x; for (const [x0, y0] of all) { if (seen.has(key(x0, y0))) continue; const bit = [[x0, y0]]; seen.add(key(x0, y0)); for (let i = 0; i < bit.length; i++) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = bit[i][0] + a, y = bit[i][1] + c; if (at(x, y) && !seen.has(key(x, y))) { seen.add(key(x, y)); bit.push([x, y]); } }
      if (bit.some(p => got.some(q => q[0] === p[0] && q[1] === p[1]))) continue; const mx = bit.reduce((s, p) => s + p[0], 0) / bit.length, my = bit.reduce((s, p) => s + p[1], 0) / bit.length, by = bit.slice().sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my)), feet = bit.length > 6 ? [by[by.length - 1], by.find(p => Math.hypot(p[0] - by[by.length - 1][0], p[1] - by[by.length - 1][1]) > 3) || by[0]] : [by[0]]; for (const [x, y] of feet) leg(b, g, wx(x), top[1] - size[1] + .02, wz(y), .30); }
  }
  // a domed furnace: a drum with glowing mouths between columns, under a stepped dome
  function dome(b, g, w, x, y, z, r, hh, n = 10) {
    if (y > -11.4) { const d = y + 12.6; b.add(lathe([[r * 1.24, 0], [r * 1.24, .7], [r * 1.16, 1.0], [r * 1.16, d - .5], [r * 1.24, d - .3], [r * 1.24, d + .02], [r * .9, d + .02]], 48), x, -12.6, z); g.add(new T.TorusGeometry(r * 1.245, r * .014, 6, 60), x, y - .14, z, 0, 1, Math.PI / 2); }
    b.add(lathe([[r * 1.12, 0], [r * 1.12, .5], [r, .7], [r, hh - .5], [r * 1.14, hh - .2], [r * 1.14, hh], [r * .98, hh + .05]], 48), x, y, z); for (let i = 0; i < n; i++) { const a = i / n * TAU, a2 = a + Math.PI / n; b.add(col(r * .055, hh - 1.05), x + Math.sin(a) * r * 1.05, y + .55, z + Math.cos(a) * r * 1.05, a); w.add(lancet(r * .32, (hh - 1.6) * .78), x + Math.sin(a2) * (r + .02), y + 1.0, z + Math.cos(a2) * (r + .02), a2); }
    g.add(new T.TorusGeometry(r * 1.145, r * .016, 6, 60), x, y + hh - .1, z, 0, 1, Math.PI / 2); g.add(new T.TorusGeometry(r * 1.04, r * .012, 6, 60), x, y + hh - .42, z, 0, 1, Math.PI / 2); cupola(b, g, x, y + hh, z, r * 1.04, { n: n * 2, rise: .78 });
  }
  // a great stone hoop, squared in section, inlaid with gold on its faces; a and l say where it starts and how much is left
  function cradle(b, g, x, y, z, r) { const h = y + 12.6, l = [[r * 1.15, 0], [r * 1.15, h * .16], [r * .86, h * .22], [r * .62, h * .5], [r * .70, h * .72], [r * 1.0, h * .92], [r * 1.02, h], [r * .92, h], [r * .5, h - r * .22], [0, h - r * .30]]; b.add(lathe(l, 48), x, -12.6, z); for (const [q, u] of [[1.02, 1], [1.16, .16], [.64, .5]]) g.add(new T.TorusGeometry(r * q, r * .022, 6, 60), x, -12.6 + h * u, z, 0, 1, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.add(box(r * .10, h * .30, r * .16, .03), x + Math.sin(a) * r * .72, -12.6 + h * .2, z + Math.cos(a) * r * .72, a); } }
  function hoop(b, g, x, y, z, r, t, ry, a = 0, l = Math.PI * 2, rz = 0) {
    const s = new T.Shape(); s.absarc(0, 0, r + t, a, a + l, false); s.absarc(0, 0, r - t, a + l, a, true); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: t * 1.5, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 1, curveSegments: 48 }).translate(0, 0, -t * .75); b.add(e, x, y, z, ry, 1, 0, rz);
    for (const q of [-1, 1]) for (const k of [-.55, .55]) g.add(new T.TorusGeometry(r + t * k, .035, 6, 90, l).rotateZ(a).translate(0, 0, q * (t * .75 + .055)), x, y, z, ry, 1, 0, rz);
    const n = Math.round(l * r / 1.1); for (let i = 0; i < n; i++) { const c = a + (i + .5) / n * l; for (const q of [-1, 1]) g.add(new T.OctahedronGeometry(t * .16).translate(Math.cos(c) * r, Math.sin(c) * r, q * (t * .75 + .06)), x, y, z, ry, 1, 0, rz); }
  }
  function plate(w, h, d) { const g = box(w, h, d, .012); return g; }
  // the golden mouth that light leaves by: x is where it meets the barrel, turned to face -x if back is set
  function mouth(bag, x, y, back, s = 1) { const put = q => { q.scale(s, s, s).translate(x, 0, 0); if (back) q.rotateY(Math.PI); bag.add(q, 0, y, 0); }; put(lathe([[.165, 0], [.195, .01], [.195, .05], [.180, .07], [.190, .13], [.225, .20], [.285, .255], [.318, .272], [.318, .290], [.285, .290], [.215, .240], [.165, .16], [.150, .08], [0, .06]], 40).rotateZ(-Math.PI / 2)); put(new T.TorusGeometry(.318, .017, 8, 48).rotateY(Math.PI / 2).translate(.281, 0, 0)); for (let i = 0; i < 20; i++) put(new T.CylinderGeometry(.010, .010, .20, 6).rotateZ(-Math.PI / 2 + .62).translate(.185, .246, 0).rotateX(i / 20 * TAU)); }
  function beacon() { // a lantern that swings round, with a mouth on all four sides
    const g = new T.Group(), st = new Bag(), go = new Bag(), barrel = new T.Group(), bs = new Bag(), bg = new Bag(), bd = new Bag(), ring = (r, y, q) => bg.add(new T.TorusGeometry(r, q, 7, 44), 0, y, 0, 0, 1, Math.PI / 2);
    st.add(lathe([[0, 0], [.47, 0], [.47, .07], [.45, .10], [.41, .12], [.395, .19], [.42, .22], [.42, .255], [.36, .29], [.31, .36], [0, .36]], 44)); for (const [r, y, q] of [[.402, .155, .020], [.385, .275, .016], [.325, .345, .018]]) go.add(new T.TorusGeometry(r, q, 6, 44), 0, y, 0, 0, 1, Math.PI / 2);
    bd.add(lathe([[0, -.20], [.31, -.20], [.325, -.17], [.30, -.12], [.27, -.10], [0, -.10]], 36)); ring(.29, -.115, .014); bd.add(lathe([[0, .24], [.27, .24], [.32, .28], [.335, .33], [.30, .39], [.235, .44], [.20, .50], [0, .50]], 36)); ring(.337, .325, .018); ring(.215, .485, .016);
    for (let i = 0; i < 5; i++) ring(.245 + .035 * Math.sin((i + .5) / 5 * Math.PI), -.06 + i * .068, .012); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; bg.add(new T.CylinderGeometry(.016, .016, .36, 8), Math.sin(a) * .275, .07, Math.cos(a) * .275); } // the cage round the lens
    const lip = new Bag(); mouth(lip, .375, .06, 0, .98); for (const q of [0, 1, 2, 3]) { bd.add(lathe([[.13, 0], [.185, .02], [.180, .08], [.165, .20], [0, .20]], 32).rotateZ(-Math.PI / 2).translate(.20, 0, 0), 0, .06, 0, q * Math.PI / 2); bg.add(lip.geo(), 0, 0, 0, q * Math.PI / 2); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; bs.add(slim(.030, .52), Math.sin(a) * .20, .50, Math.cos(a) * .20); } for (let i = 0; i < 3; i++) ring(.150, .68 + i * .10, .010);
    bd.add(lathe([[0, 1.0], [.26, 1.0], [.29, 1.03], [.27, 1.08], [.22, 1.15], [.13, 1.23], [.05, 1.27], [0, 1.28]], 36)); ring(.29, 1.035, .018); ring(.178, 1.195, .012); bg.add(lathe([[0, 0], [.055, .01], [.060, .03], [.028, .06], [.050, .10], [.046, .13], [.012, .20], [0, .25]], 20), 0, 1.26, 0);
    barrel.userData = { stone: bs, gold: bg, dark: bd }; return { g, st, go, barrel };
  }
  function cannon(rapid) {
    const g = new T.Group(), st = new Bag(), go = new Bag(), dk = new Bag(), barrel = new T.Group(); st.add(lathe([[0, 0], [.47, 0], [.47, .07], [.45, .10], [.41, .12], [.395, .19], [.42, .22], [.42, .255], [.38, .28], [0, .28]], 40)); go.add(new T.TorusGeometry(.402, .020, 6, 40), 0, .155, 0, 0, 1, Math.PI / 2).add(new T.TorusGeometry(.385, .016, 6, 40), 0, .28, 0, 0, 1, Math.PI / 2);
    for (const q of [-1, 1]) { const s = new T.Shape(); s.moveTo(-.30, .02); s.lineTo(.30, .02); s.bezierCurveTo(.36, .16, .20, .17, .155, .24); s.bezierCurveTo(.12, .29, .135, .30, .13, .35); s.absarc(0, .34, .13, .08, Math.PI - .08, false); s.bezierCurveTo(-.135, .30, -.12, .29, -.155, .24); s.bezierCurveTo(-.20, .17, -.36, .16, -.30, .02); st.add(pull(s, .09, .018), 0, .24, q * .315 - .045); // cheeks like a lyre, with a scroll at each foot
      for (const e of [-1, 1]) { st.add(new T.CylinderGeometry(.092, .092, .125, 22).rotateX(Math.PI / 2), e * .255, .345, q * .315); const p = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = u * TAU * 1.4 + Math.PI / 2, r = .080 * (1 - .82 * u); p.push(V(e * (.255 + Math.cos(a) * r), .345 + Math.sin(a) * r, q * .383)); } go.add(new T.TubeGeometry(new T.CatmullRomCurve3(p), 30, .0125, 5)); }
      go.add(new T.CylinderGeometry(.088, .088, .05, 22), 0, .56, q * .385, 0, 1, Math.PI / 2).add(new T.CylinderGeometry(.036, .046, .04, 14), 0, .56, q * .42, 0, 1, q * Math.PI / 2); go.add(new T.TorusGeometry(.106, .010, 6, 32), 0, .56, q * .378); }
    if (rapid) { const bs = new Bag(), bg = new Bag(); bs.add(lathe([[0, -.42], [.17, -.42], [.23, -.36], [.23, .02], [.2, .06], [0, .06]], 20), 0, 0, 0, 0, 1, 0, -Math.PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, y = Math.cos(a) * .13, z = Math.sin(a) * .13; bg.add(lathe([[.052, -.05], [.05, .5], [.066, .52], [.07, .58], [.045, .6]], 12), 0, y, z, 0, 1, 0, -Math.PI / 2); } bg.add(new T.TorusGeometry(.2, .022, 8, 28), .3, 0, 0, Math.PI / 2); bg.add(new T.TorusGeometry(.235, .025, 8, 28), -.02, 0, 0, Math.PI / 2); barrel.userData = { stone: bs, gold: bg }; }
    else { // a black marble barrel held in gold leaves, opening like a trumpet
      const bs = new Bag(), bg = new Bag(), bd = new Bag(), lay = (bag, geo, x) => bag.add(geo.rotateZ(-Math.PI / 2), x, 0, 0); lay(bd, lathe([[0, -.44], [.10, -.43], [.19, -.39], [.255, -.31], [.275, -.20], [.268, -.08], [.235, .05], [.20, .18], [.178, .32], [.172, .46], [0, .46]], 40), 0);
      mouth(bg, .40, 0); lay(bg, lathe([[0, -.60], [.035, -.59], [.050, -.555], [.030, -.515], [.055, -.49], [.115, -.455], [.13, -.42], [0, -.42]], 22), 0);
      for (const [x, r, t] of [[-.335, .252, .022], [.055, .240, .020], [.10, .228, .012], [.30, .186, .016]]) bg.add(new T.TorusGeometry(r, t, 8, 40), x, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) bg.add(leaf(.24, 1.34, 1.16).clone().rotateY(i / 9 * TAU).rotateZ(-Math.PI / 2), -.33, 0, 0);
      barrel.userData = { stone: bs, gold: bg, dark: bd }; }
    return { g, st, go, barrel };
  }

  // ---------- black glass ----------
  // One long shard: a four or five sided blade, thickest near its foot. aTip.x runs foot to tip, aTip.y is 1 along its edges.
  class Jet { constructor() { this.p = []; this.n = []; this.t = []; } blade(foot, tip, r, seed = 1, sides = 5) { const rnd = seeded(Math.floor(seed * 971) + 7), ax = tip.clone().sub(foot), L = ax.length(); ax.normalize(); const u = Math.abs(ax.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), s = u.clone().cross(ax).normalize(), t = ax.clone().cross(s), a0 = rnd() * TAU, ring = (k, w) => Array.from({ length: sides }, (_, i) => { const a = a0 + i / sides * TAU + (i % 2 ? .18 : -.1), q = w * (.78 + .34 * ((i * 37 + seed * 13) % 10) / 10); return foot.clone().addScaledVector(ax, L * k).addScaledVector(s, Math.cos(a) * q).addScaledVector(t, Math.sin(a) * q); }), rings = [[-.04, r * .62], [.20, r], [.62, r * .56]].map(([k, w]) => [k, ring(k, w)]), end = tip.clone().addScaledVector(s, r * (rnd() - .5) * .5);
      const tri = (a, b, c, ta, tb, tc) => { const nn = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (const [v, q] of [[a, ta], [b, tb], [c, tc]]) { this.p.push(v.x, v.y, v.z); this.n.push(nn.x, nn.y, nn.z); this.t.push(...q); } };
      for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; for (let k = 0; k < rings.length - 1; k++) { const [ka, A] = rings[k], [kb, B] = rings[k + 1], mid = A[i].clone().add(A[j]).add(B[i]).add(B[j]).multiplyScalar(.25), km = (ka + kb) / 2; tri(A[i], A[j], mid, [ka, 1], [ka, 1], [km, 0]); tri(A[j], B[j], mid, [ka, 1], [kb, 1], [km, 0]); tri(B[j], B[i], mid, [kb, 1], [kb, 1], [km, 0]); tri(B[i], A[i], mid, [kb, 1], [ka, 1], [km, 0]); } const [k, A] = rings[rings.length - 1], mid = A[i].clone().add(A[j]).add(end).multiplyScalar(1 / 3); tri(A[i], A[j], mid, [k, 1], [k, 1], [.85, 0]); tri(A[j], end, mid, [k, 1], [1, 1], [.85, 0]); tri(end, A[i], mid, [1, 1], [k, 1], [.85, 0]); } return this; }
    mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('aTip', new T.Float32BufferAttribute(this.t, 2)); const m = new T.Mesh(g, mat); m.castShadow = true; return m; } }
  // a burst of blades leaning out from the middle, tall ones first
  function cluster(j, x, y, z, size, n, seed, lean = .9) { const rnd = seeded(Math.floor(seed * 7919) + 3); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd() * 1.1, k = i ? .35 + rnd() * .5 : 1, l = size * k, out = i ? lean * (.35 + rnd() * .8) : .12, d = i ? size * .16 * (.5 + rnd()) : 0; j.blade(V(x + Math.cos(a) * d, y - .06, z + Math.sin(a) * d), V(x + Math.cos(a) * (d + l * out), y + l, z + Math.sin(a) * (d + l * out)), size * (.10 + .05 * k), seed * 17 + i, 4 + i % 2); } return j; }
  // the way in: a great wheel of black stone and gold. It faces +z here; the wheel inside the frame turns by itself
  function portal() {
    const st = new Bag(), go = new Bag(), wst = new Bag(), wgo = new Bag(), n = 12, R1 = 1.62, R0 = 1.30, sect = (r0, r1, a, b2, d, bv = .02) => { const s = new T.Shape(); s.absarc(0, 0, r1, a, b2, false); s.absarc(0, 0, r0, b2, a, true); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -d / 2); };
    for (let i = 0; i < n; i++) { const a = (i - .5) / n * TAU + Math.PI / 2, b2 = a + TAU / n, big = i % 3 === 0; st.add(sect(R0, R1 + (big ? .10 : 0), a + .022, b2 - .022, big ? .56 : .44, .03), 0, 0, 0); const c = (a + b2) / 2; if (!big) for (const q of [-1, 1]) go.add(sect(R0 + .10, R1 - .08, a + .10, b2 - .10, .03, .012), 0, 0, q * .245); } // a frame of cut blocks, every third one standing proud
    for (const q of [-1, 1]) { go.add(new T.TorusGeometry(R0 - .005, .035, 8, 96), 0, 0, q * .215); go.add(new T.TorusGeometry(R1 + .0, .022, 6, 96), 0, 0, q * .235); }
    for (const a of [0, Math.PI / 2, Math.PI]) { go.add(Marbles('lion'), Math.cos(a) * 1.46, Math.sin(a) * 1.46 - .27, .27, 0, .56); } // gold lions on the proud blocks
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b2 = a + TAU / 24; wst.add(sect(1.05, R0 - .05, a + .012, b2 - .012, .26, .015), 0, 0, 0); if (i % 2) wgo.add(sect(1.12, 1.18, a + .05, b2 - .05, .30, .01), 0, 0, 0); else { const k = new T.Shape(); k.moveTo(1.085, 0); k.lineTo(1.16, .055); k.lineTo(1.21, 0); k.lineTo(1.16, -.055); k.closePath(); wgo.add(new T.ExtrudeGeometry(k, { depth: .31, bevelEnabled: false }).translate(0, 0, -.155).rotateZ((a + b2) / 2), 0, 0, 0); } } wgo.add(new T.TorusGeometry(1.045, .03, 8, 90), 0, 0, .14); wgo.add(new T.TorusGeometry(1.045, .03, 8, 90), 0, 0, -.14);
    const bs = new Bag(), bg = new Bag(); bs.add(box(3.1, .26, 1.0, .03), 0, -.28, -.08); bs.add(box(2.6, .24, .78, .03), 0, -.04, -.08); bg.add(new T.BoxGeometry(3.12, .035, 1.02), 0, -.09, -.08); bg.add(new T.BoxGeometry(2.62, .03, .80), 0, .13, -.08); for (const q of [-1, 1]) { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.62, 0); s.lineTo(.62, .16); s.quadraticCurveTo(.20, .34, .10, .98); s.lineTo(0, .98); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -.25); if (q < 0) { e.rotateY(Math.PI); } bs.add(e, q * 1.18, .14, -.08); }
    return { st, go, wst, wgo, bs, bg };
  }

  // ---------- thorns ----------
  function thorn(points, r, seed, spikes = 1) { // a twisting stem that carries spikes; returns one shape, laid out from start to end
    const rnd = seeded(seed), c = new T.CatmullRomCurve3(points), n = Math.max(8, Math.round(c.getLength() * 5)), g = new T.TubeGeometry(c, n, r, 7, false), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const ring = Math.floor(i / 8), u = ring / n, p = c.getPointAt(Math.min(1, u)), k = (.55 + .6 * Math.sin(u * 23 + seed) ** 2) * Math.min(1, (1 - u) * 5 + .12) * Math.min(1, u * 9 + .3); P.setXYZ(i, p.x + (P.getX(i) - p.x) * k, p.y + (P.getY(i) - p.y) * k, p.z + (P.getZ(i) - p.z) * k); } g.computeVertexNormals(); const b = new Bag().add(g);
    const m = Math.round(c.getLength() * 3 * spikes); for (let i = 0; i < m; i++) { const u = (i + rnd()) / m, p = c.getPointAt(u), t = c.getTangentAt(u), a = rnd() * TAU, s = V(Math.cos(a), Math.sin(a), rnd() - .5).cross(t).normalize(), l = r * (2.2 + rnd() * 3); const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), s.clone().addScaledVector(t, .5).normalize()), e = new T.Euler().setFromQuaternion(q, 'YXZ'); b.add(new T.ConeGeometry(r * .42, l, 5).translate(0, l / 2, 0), p.x, p.y, p.z, e.y, 1, e.x, e.z); } return b;
  }
  function gate(seed) { // a ring of thorns where they come through
    const rnd = seeded(seed), b = new Bag(); for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 14; i++) { const a = -.45 + i / 14 * (Math.PI + .9), r = 1.02 + .13 * k + rnd() * .16; pts.push(V((rnd() - .5) * .34, Math.sin(a) * r + .35, Math.cos(a) * r)); } const t = thorn(pts, .10 - k * .018, seed + k * 7); b.p.push(...t.p); b.n.push(...t.n); } return b;
  }

  // one floor block broken the way stone breaks: upright wedges with ragged feet. Each: its shape, and where its middle was
  function wedges(n = 6, seed = 3, deep = 1.36) {
    const rnd = seeded(seed * 577 + 5), pts = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rnd() * .5, r = i ? .20 + rnd() * .22 : .06; return [Math.cos(a) * r, Math.sin(a) * r]; });
    return pts.map((p, i) => { let poly = [[-.492, -.492], [.492, -.492], [.492, .492], [-.492, .492]]; pts.forEach((q, j) => { if (j === i) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], side = v => (v[0] - mx) * nx + (v[1] - my) * ny, o = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b); if (sa <= 0) o.push(a); if (sa * sb < 0) { const t = sa / (sa - sb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } poly = o; });
      const m = poly.length, cx = poly.reduce((s, v) => s + v[0], 0) / m, cz = poly.reduce((s, v) => s + v[1], 0) / m, Y = -deep / 2, P = [], N = [], tri = (a, b, c) => { const nn = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); for (const v of [a, b, c]) { P.push(v.x, v.y, v.z); N.push(nn.x, nn.y, nn.z); } }, top = poly.map(v => V(v[0] - cx, -Y, v[1] - cz)), waist = poly.map(v => V((v[0] - cx) * (.93 + rnd() * .1), (rnd() - .5) * .3, (v[1] - cz) * (.93 + rnd() * .1))), foot = poly.map(v => V((v[0] - cx) * .86, Y + rnd() * .42, (v[1] - cz) * .86)), c0 = V(0, -Y, 0), c1 = V(0, Y - .06, 0);
      for (let k = 0; k < m; k++) { const j = (k + 1) % m; tri(c0, top[j], top[k]); for (const [A, B] of [[top, waist], [waist, foot]]) { tri(A[k], A[j], B[j]); tri(A[k], B[j], B[k]); } tri(c1, foot[k], foot[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return { g, c: V(cx, Y, cz) }; });
  }
  // the rough stone that hangs under one square of floor
  function root() { const b = new Bag(); if (Build.loft) { const q = wedges(6, 3, 1.1); b.add(box(.97, .30, .97, .03), 0, -1.72, 0); q.forEach((w, i) => b.add(w.g, w.c.x * .92, -1.70 + w.c.y - (i * 7 % 5) * .16, w.c.z * .92, 0, [.94, 1 + (i * 7 % 5) * .16, .94])); return b.geo(); } b.add(box(.97, .30, .97, .03), 0, -1.72, 0); b.add(box(.80, .16, .80, .02), 0, -1.88, 0); b.add(lathe([[.44, -17], [.36, -8], [.31, -2.42], [.38, -2.38], [.38, -2.28], [.33, -2.24], [.42, -1.96], [.46, -1.92], [.46, -1.86]], 20)); for (const y of [-4.2, -7.0, -9.8]) b.add(new T.CylinderGeometry(.40, .40, .14, 20), 0, y, 0); return b.geo(); } // each square that will fall stands on a pier of its own
  // a ball cut into shards: every cut is a clean flat face from the skin to the inside, the skin stays round
  function shells(n = 16, seed = 5) {
    const rnd = seeded(seed * 977 + 1), pts = Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * 2, a = i * 2.39996 + rnd() * .9, r = Math.sqrt(1 - y * y); return V(Math.cos(a) * r + (rnd() - .5) * .5, y + (rnd() - .5) * .5, Math.sin(a) * r + (rnd() - .5) * .5).normalize(); }), G = new T.IcosahedronGeometry(1, 4).attributes.position;
    return pts.map((c0, k) => {
      const cuts = pts.filter((_, j) => j !== k).map(q => c0.clone().sub(q).normalize()), c = c0.clone().multiplyScalar(.80), deep = .40 + rnd() * .24, p = [], nn = [], inn = v => v.clone().multiplyScalar(deep), put = (vs, ns) => vs.forEach((v, i) => { p.push(v.x - c.x, v.y - c.y, v.z - c.z); nn.push(ns[i].x, ns[i].y, ns[i].z); });
      for (let i = 0; i < G.count; i += 3) {
        let poly = [0, 1, 2].map(q => V(G.getX(i + q), G.getY(i + q), G.getZ(i + q)));
        for (const m of cuts) { const out = []; for (let q = 0; q < poly.length; q++) { const s = poly[q], e = poly[(q + 1) % poly.length], ds = m.dot(s), de = m.dot(e); if (ds >= -1e-9) out.push(s); if ((ds > 1e-9 && de < -1e-9) || (ds < -1e-9 && de > 1e-9)) out.push(s.clone().lerp(e, ds / (ds - de)).normalize()); } poly = out; if (poly.length < 3) break; }
        if (poly.length < 3) continue;
        for (let q = 1; q < poly.length - 1; q++) { const f = [poly[0], poly[q], poly[q + 1]]; put(f, f); const h = [poly[0], poly[q + 1], poly[q]]; put(h.map(inn), h.map(v => v.clone().negate())); }
        for (let q = 0; q < poly.length; q++) { const s = poly[q], e = poly[(q + 1) % poly.length], m = cuts.find(m => Math.abs(m.dot(s)) < 1e-6 && Math.abs(m.dot(e)) < 1e-6); if (!m || s.distanceToSquared(e) < 1e-10) continue; const o = m.clone().negate(), si = inn(s), ei = inn(e); put([s, si, e], [o, o, o]); put([e, si, ei], [o, o, o]); }
      }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); return { g: q, c };
    });
  }

  return { LH, shells, Bag, lathe, box, leaf, col, wing, stump, slim, statue, giant, pier, trajan, wall, cupola, portico, arch, slab, pull, arcade, lancet, tower, crenels, citadel, base, crystal, pendant, leg, under, dome, hoop, cradle, plate, cannon, beacon, thorn, gate, Jet, cluster, portal, wedges, root, seeded, V, TAU };
})();
