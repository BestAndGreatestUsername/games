// What stands around some of the older places: the reef under the lighthouse. Each one builds on the place it is
// given (was) and adds to it. Same rules as deep-places.js.
window.Places9 = (k, { floors, group, glow, shader, V, clamp, mix, brazier, fireM }, was) => {
  const T = THREE, TAU = Math.PI * 2, HZ = Math.PI / 2, LH = .9, { Bag, box, pull, arch, slab, lancet, crenels, lathe, seeded } = Build, { villa, roofOn } = Places8.parts;
  const basaltM = () => k.mats.basalt = k.mats.basalt || Stone.marble({ a: [.070, .072, .125], b: [.150, .150, .235], vein: [.34, .33, .46], ga: .10, rough: .60, k: .8, env: .8 });
  const slateM = () => k.mats.slateroof = k.mats.slateroof || Stone.marble({ a: [.030, .060, .160], b: [.070, .135, .290], vein: [.24, .34, .52], ga: .25, rough: .54, k: .9, env: .9 });
  const put = (bag, mat, cast = true) => { if (bag.p.length) k.scene.add(bag.mesh(mat, cast)); };

  // a knot of six-sided stone columns, tall in the middle and stepping down into the fire. slope: how fast they step down
  function reef(rock, x, z, R, top, seed, o = {}) {
    const r = seeded(seed), s = o.s || .62, dx = s * 1.732, dz = s * 1.5, n = Math.ceil(R / dz) + 1, hole = o.hole || 0, out = [];
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = (i + (j & 1) * .5) * dx, Z = j * dz, d = Math.hypot(X / (o.wide || 1), Z); if (d > R * (.82 + r() * .3) || d < hole) continue; const f = (d - hole) / (R - hole), y = top - Math.pow(f, 1.5) * (o.drop || 3.4) - Math.floor(r() * 4) * .24 - (r() < .1 ? .8 : 0); if (y < -11.9) continue; rock.add(new T.CylinderGeometry(s * .985, s * 1.0, y + 13, 6), x + X, (y - 13) / 2, z + Z); out.push([x + X, y, z + Z]); }
    return out;
  }
  // a galley that did not make it: its bow up on the stones, its stern under
  function wreck(x, y, z, ry, roll, pitch, s = 1) { const q = Places5.ship({ L: 10.2, B: 3.5, mast: -1.55 }, false); q.g.rotation.order = 'YZX'; q.g.rotation.set(roll, ry, pitch); q.g.position.set(x, y, z); q.g.scale.setScalar(s); q.sail.visible = false; k.scene.add(q.g); return q; }

  // ---------- the lighthouse ----------
  const beacon = { ...was.beacon,
    scene(b, g, w) {
      was.beacon.scene(b, g, w); const rock = new Bag(), roof = new Bag(), r = seeded(8);
      reef(rock, 0, 0, 14.5, -6.6, 5, { hole: 6.2, drop: 5.4, s: .74 }); // the rock it stands on
      for (const [a, d, wd, h, kind] of [[-1.05, 9.4, 2.2, 2.0, 0], [-.70, 10.2, 1.9, 1.5, 1], [-1.42, 10.0, 1.8, 1.6, 1], [.55, 9.8, 2.1, 1.7, 0], [.95, 10.0, 1.8, 2.2, 1], [2.5, 9.6, 2.0, 1.9, 0], [-2.5, 9.6, 2.1, 1.7, 1]]) villa(b, g, w, roof, Math.sin(a) * d, -7.6 + r() * .3, Math.cos(a) * d, wd, h, wd * 1.25, a + HZ * (kind ? 1 : 0), kind); // where the keepers live
      put(rock, basaltM()); put(roof, slateM());
    },
    beyond(b, g, w) {
      was.beacon.beyond(b, g, w); const rock = new Bag(), roof = new Bag(), r = seeded(23);
      { const s = k.bits.sweep; if (s) for (const q of [...s.g.children]) { const c = q.clone(); c.rotation.set(HZ, 0, 0); const t = new T.Group(); t.rotation.y = q.rotation.y; c.position.set(0, .9, 0); t.add(c); s.g.add(t); } } // the beam has a height as well as a width
      reef(rock, -16.6, 12.4, 5.2, -4.4, 11, { drop: 6.6, wide: 1.2 }); wreck(-14.2, -4.4, 10.8, -.75, .42, -.24, .9);
      reef(rock, 17.6, 12.6, 5.2, -4.4, 12, { drop: 6.6, wide: 1.2 }); wreck(15.0, -4.6, 11.2, .7, -.44, .26, .9);
      reef(rock, 27, -4, 5.5, -5.4, 13, { drop: 5.5 }); reef(rock, -29, -1, 5.0, -5.0, 14, { drop: 5.8 }); reef(rock, 11, -16.5, 5.0, -5.0, 15, { drop: 6.2, wide: 1.4 }); wreck(8.4, -4.8, -15.2, -2.6, .36, .24, .95);
      for (const [x, z, R, top, q] of [[-8, 19, 2.8, -8.4, 1], [9, 20, 3.0, -8.2, 2], [-14, -14, 3.4, -6.4, 3], [33, 10, 4, -6.0, 4], [-33, 13, 4, -6.0, 5]]) reef(rock, x, z, R, top, 30 + q, { drop: 4.2 });
      // the town it keeps safe, climbing the shore behind, and the long mole that shelters it
      for (const [x, z, t, ry] of [[-19, -24, 23, .40], [19.5, -25, 24, -.40]]) { reef(rock, x, z, 6.4, -8.6, 40 + Math.round(x), { drop: 3.4, s: .8 }); b.add(box(6.2, 3.4, 6.2, .1), x, -11.6, z, ry); b.add(box(6.8, .5, 6.8, .08), x, -8.4, z, ry); g.add(new T.BoxGeometry(6.84, .10, 6.84), x, -8.02, z, ry); Build.giant(b, x, -7.9, z, t * .86, ry, x < 0 ? 'minerva' : 'orator'); }
      for (let q = 0; q < 6; q++) { const z = -37 - q * 4.6, n = 11 + q, y = -9.6 + q * 2.3; b.add(box(n * 4.4 + 4, 13 + y, 5.2, .1), 0, -13, z); b.add(box(n * 4.4 + 4.3, .34, 5.5, .06), 0, y - .3, z); g.add(new T.BoxGeometry(n * 4.4 + 4.34, .07, 5.54), 0, y - .36, z); for (let i = 0; i < n; i++) villa(b, g, w, roof, (i - (n - 1) / 2) * 4.4 + (r() - .5) * 1.0, y, z + .3, 2.9 + r() * .8, 2.2 + r() * 2.2, 3.0, (r() - .5) * .3 + (r() < .4 ? HZ : 0), r() < .12 ? 3 : r() < .5 ? 0 : 1, y - 1); }
      Build.dome(b, g, w, -2, 2, -62, 5.4, 11, 20); for (const [x, z, y, h] of [[-23, -52, -3, 12], [18, -57, -1, 14], [31, -47, -5, 11]]) Build.tower(b, g, w, x, z, y, 2.0, h, { levels: 3 });
      for (const s of [-1, 1]) { const n = 9; for (let i = 0; i < n; i++) { const a = i / (n - 1), x = s * (38 - 19.5 * Math.sin(a * HZ)), z = -34 + a * 16; b.add(box(3.2, 3.0, 3.0, .08), x, -12.6, z, s * a * .8); b.add(box(3.4, .28, 3.2, .05), x, -9.7, z, s * a * .8); if (i % 2 === 0) { b.add(Build.slim(.12, 1.5), x, -9.4, z); g.add(new T.OctahedronGeometry(.26), x, -7.65, z); } } }
      put(rock, basaltM()); put(roof, slateM());
    },
  };

  // ---------- the last tower standing: a city built straight up ----------
  const leadM = () => k.mats.lead = k.mats.lead || Stone.marble({ a: [.040, .046, .080], b: [.095, .105, .165], vein: [.30, .30, .40], ga: .25, rough: .50, k: .9, env: .95 });
  const blueM = () => k.mats.bluecloth = k.mats.bluecloth || Stone.marble({ a: [.012, .045, .235], b: [.030, .100, .380], vein: [.10, .24, .62], ga: .05, rough: .62, k: .7 });
  const pennon = (c, g, x, y, z, wd, len, ry, off = 0) => { const s = new T.Shape(), h = wd / 2, X = x + Math.sin(ry) * off, Z = z + Math.cos(ry) * off; s.moveTo(-h, 0); s.lineTo(h, 0); s.lineTo(h, -len + h * .9); s.lineTo(0, -len); s.lineTo(-h, -len + h * .9); s.closePath(); c.add(new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), X, y, Z, ry); g.add(new T.CylinderGeometry(.035, .035, wd + .22, 8).rotateZ(HZ), X, y + .02, Z, ry); g.add(new T.TorusGeometry(h * .52, .035, 6, 24), x + Math.sin(ry) * (off + .05), y - len * .42, z + Math.cos(ry) * (off + .05), ry); g.add(new T.BoxGeometry(wd, .05, .02), x + Math.sin(ry) * (off + .045), y - .22, z + Math.cos(ry) * (off + .045), ry); };
  const sides = (x, z, wd, dp) => [[0, wd, dp / 2], [HZ, dp, wd / 2], [Math.PI, wd, dp / 2], [-HZ, dp, wd / 2]].map(([ry, l, o]) => ({ ry, l, at: (t, out = 0) => [x + Math.cos(ry) * t + Math.sin(ry) * (o + out), z - Math.sin(ry) * t + Math.cos(ry) * (o + out)] }));
  // a storey of open arches standing in front of lit windows
  function loggia(b, g, w, f, y, l, h, out = .16) { const n = Math.max(1, Math.round(l / 1.05)), s = slab(l, h), q = l / n; for (let i = 0; i < n; i++) { arch(s, -l / 2 + q * (i + .5), q * .66, .30, h - .28 - q * .33, false); const [X, Z] = f.at(-l / 2 + q * (i + .5), .012); w.add(lancet(q * .66, h - .56), X, y + .28, Z, f.ry); } const [X, Z] = f.at(0, .04); b.add(pull(s, out, .02), X, y, Z, f.ry); const [X2, Z2] = f.at(0, out / 2 + .06); g.add(new T.BoxGeometry(l, .045, out + .06), X2, y + .27, Z2, f.ry); for (let i = 0; i <= n; i++) { const [a, c] = f.at(-l / 2 + q * i, out + .05); if (i && i < n) b.add(Build.slim(.075, h - .75), a, y + .29, c, f.ry); } }
  // one of the city's own towers. top 0 a tall roof, 1 battlements round a lantern, 2 a belfry, 3 battlements and a flag, 4 broken off
  function keep(b, g, w, roof, cloth, x, z, s, h, top, r, foot = -12.6) {
    b.add(box(s, h, s, .06), x, foot, z); const F = sides(x, z, s, s), n = Math.floor((h - 1.6) / 3.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(box(s * .15, h - .3, s * .15, .04), x + sx * s * .455, foot, z + sz * s * .455);
    for (let i = 1; i <= n; i++) { const y = foot + i * 3.3; b.add(box(s + .34, .28, s + .34, .04), x, y, z); g.add(new T.BoxGeometry(s + .36, .06, s + .36), x, y + .30, z); if (i === n && top === 4) continue; for (const f of F) { if (i % 2) loggia(b, g, w, f, y + .5, s * .78, 2.15); else for (const q of s > 3.6 ? [-.27, 0, .27] : [-.22, .22]) { const [X, Z] = f.at(q * s, .012); w.add(lancet(s * .15, 1.75), X, y + .62, Z, f.ry); const [X2, Z2] = f.at(q * s, .08); b.add(box(s * .21, .09, .22, .015), X2, y + .54, Z2, f.ry); } } }
    const t = foot + h; if (top === 4) { for (let i = 0; i < 6; i++) b.add(box(s * (.2 + r() * .22), .5 + r() * 2.0, s * (.2 + r() * .2), .05), x + (r() - .5) * s * .66, t - .06, z + (r() - .5) * s * .66, r() * .3); return t; }
    const W2 = s + .9; for (const f of F) { const m = Math.round(s / .55); for (let i = 0; i < m; i++) { const [X, Z] = f.at(-s / 2 + s * (i + .5) / m, .2); b.add(box(.20, .46, .46, .03), X, t - .46, Z, f.ry); } } b.add(box(W2, 1.25, W2, .05), x, t - .04, z); g.add(new T.BoxGeometry(W2 + .04, .07, W2 + .04), x, t + .12, z); g.add(new T.BoxGeometry(W2 + .04, .07, W2 + .04), x, t + 1.08, z); const T2 = t + 1.2; // the overhanging walk
    if (top === 0) roofOn(roof, g, x, T2, z, W2 + .1, W2 + .1, 0, s * 1.15, W2 / 2 + .21);
    else if (top === 2) { const q = s * .74, hh = s * .95; for (const f of sides(x, z, q, q)) { const a = slab(q, hh); arch(a, 0, q * .56, .1, hh - q * .36, false); const [X, Z] = f.at(0, -.30); b.add(pull(a, .30, .03), X, T2, Z, f.ry); } b.add(box(q + .3, .28, q + .3, .04), x, T2 + hh, z); g.add(new T.BoxGeometry(q + .32, .06, q + .32), x, T2 + hh + .1, z); g.add(lathe([[0, .55], [.16, .52], [.26, .22], [.38, 0], [0, 0]], 20), x, T2 + hh * .45, z, 0, s * .26); roofOn(roof, g, x, T2 + hh + .28, z, q + .24, q + .24, 0, q * .95, q / 2 + .29); }
    else { for (const f of sides(x, z, W2, W2)) { const m = Math.max(3, Math.round(W2 / .95)); for (let i = 0; i < m; i++) { const [X, Z] = f.at(-W2 / 2 + W2 * (i + .5) / m, -.14); b.add(box(W2 / m * .56, .60, .28, .03), X, T2, Z, f.ry); } } if (top === 1) { Build.cupola(b, g, x, T2, z, s * .34, { n: 8 }); } else { b.add(Build.slim(.09, 2.6), x, T2, z); g.add(new T.OctahedronGeometry(.16), x, T2 + 2.7, z); pennon(cloth, g, x + s * .33, T2 + 2.4, z, s * .5, .9, 0); } }
    if (r() < .75) { const f = F[r() < .7 ? 0 : 1], [X, Z] = f.at(0, 0); pennon(cloth, g, X, t - .7, Z, s * .30, 3.6 + r() * 1.4, f.ry, .24); }
    return T2;
  }
  // a street in the air between two towers
  function span(b, g, x0, z0, x1, z1, y, wd = 1.3) { const l = Math.hypot(x1 - x0, z1 - z0), ry = -Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(l / 5)), rise = l / n * .40, s = slab(l, rise + 1.0); for (let i = 0; i < n; i++) arch(s, -l / 2 + l / n * (i + .5), l / n * .84, .001, rise - l / n * .42 + .62, false); const c = Math.cos(ry), q = Math.sin(ry), X = (x0 + x1) / 2, Z = (z0 + z1) / 2; b.add(pull(s, wd, .04), X - q * wd / 2, y - rise - 1.0, Z - c * wd / 2, ry); b.add(box(l, .2, wd + .3, .03), X, y - .12, Z, ry); g.add(new T.BoxGeometry(l, .05, wd + .33), X, y - .18, Z, ry); for (const e of [-1, 1]) b.add(box(l, .42, .14, .02), X + q * e * wd / 2, y + .06, Z + c * e * wd / 2, ry); }

  const relay = { ...was.relay,
    scene(b, g, w) {
      floors(b, g); const { G, W, wx, wz, scene, mats } = k, bits = k.bits, cl = new Bag(); bits.towers = [];
      const shaft = (B, O, L, C, x0, y0, x1, y1, lev, flags = []) => { const wd = x1 - x0 + 1, dp = y1 - y0 + 1, x = (wx(x0) + wx(x1)) / 2, z = (wz(y0) + wz(y1)) / 2, top = lev * LH - .72, h = top + 12.6, F = sides(x, z, wd - .30, dp - .30);
        B.add(box(wd - .30, h, dp - .30, .06), x, -12.6, z); B.add(box(wd + .10, .34, dp + .10, .05), x, top - .34, z); O.add(new T.BoxGeometry(wd + .12, .06, dp + .12), x, top - .40, z);
        for (const f of F) { const m = Math.round(f.l / .52); for (let i = 0; i < m; i++) { const [X, Z] = f.at(-f.l / 2 + f.l * (i + .5) / m, .14); B.add(box(.17, .40, .34, .02), X, top - .76, Z, f.ry); } }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const X = x + sx * (wd / 2 - .28), Z = z + sz * (dp / 2 - .28); B.add(box(.66, h - .5, .66, .05), X, -12.6, Z); O.add(new T.BoxGeometry(.70, .05, .70), X, top - 1.0, Z); }
        for (let q = 0; q * 3.2 < h - 3; q++) { const y = top - 3.6 - q * 3.2; B.add(box(wd + .06, .28, dp + .06, .04), x, y - .18, z); O.add(new T.BoxGeometry(wd + .08, .05, dp + .08), x, y + .12, z); if (y < -12) break;
          F.forEach((f, i) => { const l = f.l - 1.0; if ((q + i) % 2 === 0 && l > 1.4) loggia(B, O, L, f, y + .22, l, 2.35, .17); else { const m = Math.max(1, Math.floor(l / 1.25)); for (let j = 0; j < m; j++) { const t = (j - (m - 1) / 2) * 1.25, [X, Z] = f.at(t, .012), [X2, Z2] = f.at(t, .07); L.add(lancet(.54, 1.55), X, y + .62, Z, f.ry); B.add(box(.76, .09, .20, .015), X2, y + .53, Z2, f.ry); B.add(new T.TorusGeometry(.34, .05, 6, 18, Math.PI), X2, y + 1.90, Z2, f.ry); } } }); }
        for (const [i, t, len] of flags) { const f = F[i], [X, Z] = f.at(t, 0); pennon(C, O, X, top - .86, Z, .92, len, f.ry, .36); } };
      shaft(b, g, w, cl, 0, 3, 4, 9, 2, [[0, 0, 3.4], [3, -1.6, 4.2], [3, 1.6, 4.2], [1, 0, 4.2]]); shaft(b, g, w, cl, 0, 12, 4, 13, 0, [[0, -1.3, 3.6], [0, 1.3, 3.6]]); shaft(b, g, w, cl, 8, 10, 12, 14, 0, [[0, 0, 4.4], [1, 1.2, 3.6], [3, 1.2, 3.6]]); shaft(b, g, w, cl, 16, 5, 20, 9, 2, [[0, 1.3, 4.4], [1, -1.2, 4.0], [1, 1.2, 4.0], [0, -1.3, 4.4]]);
      for (const [x0, y0, x1, y1, l] of [[8, 6, 12, 8, 4], [8, 0, 12, 4, 2]]) { const B = new Bag(), O = new Bag(), L = new Bag(), C = new Bag(); shaft(B, O, L, C, x0, y0, x1, y1, l, y0 ? [[3, 0, 3.8], [1, 0, 3.8]] : [[1, 0, 3.8], [3, 0, 3.8]]); const m = group([[B, mats.white, true], [O, mats.gold, false], [L, mats.window, false], [C, blueM(), true]], 0, 0, 0), keys = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) keys.push(y * W + x); bits.towers.push({ m, keys, t: -1, x: (wx(x0) + wx(x1)) / 2, z: (wz(y0) + wz(y1)) / 2, s: y0 ? 1 : -1 }); if (keys.every(q => G.lev[q] < 0)) m.visible = false; }
      put(cl, blueM());
    },
    beyond(b, g, w) {
      const r = seeded(13), roof = new Bag(), cloth = new Bag(), all = [[-17.5, -9, 4.0, 13.5, 0], [-20.5, 2.5, 3.6, 8.4, 2], [18.5, -11, 4.2, 15.5, 1], [23, 1.5, 3.6, 9.5, 0], [-10, -20, 4.8, 19, 2], [2, -22, 4.4, 15.5, 3], [12, -23, 5.0, 22, 0], [25, -23, 5.2, 19, 2], [-24, -21, 5.0, 24, 1], [-34, -11, 4.6, 17, 0], [35, -12, 4.8, 19, 3], [-4, -36, 6.4, 30, 0], [15, -39, 6.0, 25, 1], [-22, -38, 6.0, 27, 3], [33, -36, 6.2, 31, 2], [-41, -30, 5.6, 22, 2], [47, -26, 5.4, 23, 0], [-29, 9, 3.4, 9, 4], [30, 10, 3.6, 10, 4], [3, -56, 7, 38, 2], [-38, -52, 7, 33, 0], [30, -56, 7, 36, 3]];
      for (const [x, z, s, h, top] of all) keep(b, g, w, roof, cloth, x, z, s, h, top, r);
      span(b, g, -24, -18.4, -11.6, -18.4, -1.4); span(b, g, 4, -21.5, 10, -21.5, -.4); span(b, g, 14.2, -21, 23, -21, 3.2, 1.6); span(b, g, -21.6, -21, -12.2, -21, 5.6, 1.6); span(b, g, -31.8, -11, -19.4, -9.4, -3.0); span(b, g, 20.4, -11.4, 32.8, -12, -1.0); span(b, g, -1, -36, 12, -38, 7.5, 2); span(b, g, -19, -38, -7, -36.6, 10.5, 2); span(b, g, 17.8, -38.6, 30, -36.4, 5.4, 2);
      // roofs of the streets below, where the ground is still above the fire
      for (const [x, z, n, y] of [[-15, -14.5, 3, -7.6], [6, -16, 4, -7.2], [22, -16.5, 3, -7.0], [-30, -16, 3, -6.6], [30, -18, 3, -6.4], [-13, -28, 4, -5.2], [8, -30, 5, -4.8], [24, -30, 4, -5.0]]) { b.add(box(n * 3.4 + 1, 13 + y, 4.6, .1), x, -13, z); for (let i = 0; i < n; i++) villa(b, g, w, roof, x + (i - (n - 1) / 2) * 3.3, y, z + (r() - .5), 2.5 + r() * .5, 1.8 + r() * 1.7, 2.9, (r() - .5) * .3 + (r() < .4 ? HZ : 0), r() < .5 ? 0 : 1, y - 1); }
      // the ones that fell over
      for (const [x, z, s, h, a, ry] of [[-14.5, 11.5, 2.8, 11, .62, .5], [17.5, 13, 2.6, 11, -.66, -.3]]) { const p = new Bag(), o = new Bag(), v = new Bag(), q = new Bag(); keep(p, o, v, q, new Bag(), 0, 0, s, h, 4, r, -5); b.add(p.geo(), x, -12.0, z, ry, 1, 0, a); g.add(o.geo(), x, -12.0, z, ry, 1, 0, a); w.add(v.geo(), x, -12.0, z, ry, 1, 0, a); }
      put(roof, leadM()); put(cloth, blueM());
    },
  };

  // ---------- the kiln: bottle ovens as tall as towers, the biggest one right behind the floor ----------
  const brickM = () => k.mats.brick = k.mats.brick || Stone.marble({ a: [.250, .062, .034], b: [.400, .130, .070], vein: [.66, .32, .17], ga: .18, rough: .60, k: .9, env: .8 });
  const mouthM = () => k.mats.mouth = k.mats.mouth || shader('void main(){vec2 u=vUv;float x=u.x*2.-1.;float n=texture2D(uStone,vec2(u.x*.7+.06*sin(uT*.6),u.y*.5-uT*.16)).r,m=texture2D(uStone,vec2(u.x*1.7,u.y*1.1-uT*.34)).r;float f=.80-u.y*.58-abs(x)*.26+(n-.5)*1.25+(m-.5)*.60;vec3 c=mix(vec3(.62,.040,.010),vec3(3.2,.70,.08),smoothstep(.15,.70,f));c=mix(c,vec3(4.2,2.3,.70),smoothstep(.78,1.18,f));gl_FragColor=vec4(c,1.);}', {}, { side: T.DoubleSide });
  const smokeM = () => k.mats.smoke = k.mats.smoke || shader('void main(){vec2 u=vUv;float w=.16+u.y*.62,x=(u.x*2.-1.)+.32*u.y*sin(u.y*3.2-uT*.22);float n=texture2D(uStone,vec2(u.x*.55,u.y*.62-uT*.045)).r,m=texture2D(uStone,vec2(u.x*1.3+.3,u.y*1.5-uT*.09)).r;float a=smoothstep(1.,.15,abs(x)/w)*smoothstep(.20,.80,n*.65+m*.45)*smoothstep(0.,.04,u.y)*pow(max(0.,1.-u.y),1.3);vec3 c=mix(vec3(2.4,.62,.14),vec3(.46,.23,.17),smoothstep(.0,.20,u.y));gl_FragColor=vec4(c,a*.75);}', {}, { side: T.DoubleSide, set: { transparent: true, depthWrite: false } });
  const OVEN = [[1.10, 0], [1.10, .03], [1.0, .045], [1.0, .30], [1.07, .31], [1.07, .335], [.985, .345], [.90, .46], [.74, .58], [.56, .70], [.43, .82], [.37, .93], [.45, .945], [.45, .985], [.36, 1.0], [.28, 1.0], [.28, .90]], wideAt = f => { for (let i = 1; i < 12; i++) if (f <= OVEN[i][1]) { const [a, p] = OVEN[i - 1], [c, q] = OVEN[i]; return mix(a, c, q > p ? (f - p) / (q - p) : 1); } return .37; };
  function oven(b, g, brick, hot, x, y, z, r, h, o = {}) {
    brick.add(lathe(OVEN.map(([a, c]) => [a * r, c * h]), 52), x, y, z); b.add(new T.CylinderGeometry(r * 1.16, r * 1.24, y + 13, 44).translate(0, -(y + 13) / 2, 0), x, y + .02, z); g.add(new T.TorusGeometry(r * 1.17, .06, 6, 72).rotateX(HZ), x, y - .10, z);
    for (const f of [.045, .322, .955]) b.add(new T.CylinderGeometry(r * wideAt(Math.min(f, .9)) * (f > .9 ? 1.30 : 1.10), r * wideAt(Math.min(f, .9)) * (f > .9 ? 1.30 : 1.10), h * .022, 48), x, y + f * h, z);
    for (const f of [.12, .20, .40, .50, .60, .70, .80, .90]) g.add(new T.TorusGeometry(r * wideAt(f) + .03, r * .013 + .012, 6, 72).rotateX(HZ), x, y + f * h, z); // the straps that hold it together
    const n = o.n || 12, P = [.345, .46, .58, .70, .82, .93], up = V(0, 1, 0); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, s = Math.sin(a), c = Math.cos(a); for (let j = 1; j < P.length; j++) { const r0 = r * wideAt(P[j - 1]) + .02, r1 = r * wideAt(P[j]) + .02, d = V(s * (r1 - r0), (P[j] - P[j - 1]) * h, c * (r1 - r0)), l = d.length(); b.add(new T.CylinderGeometry(r * .026, r * .032, l * 1.03, 6).applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.multiplyScalar(1 / l))), x + s * (r0 + r1) / 2, y + (P[j] + P[j - 1]) / 2 * h, z + c * (r0 + r1) / 2); }
      b.add(box(r * .10, h * .27, r * .10, .02), x + s * r, y + h * .045, z + c * r, a); const a2 = i / n * TAU, front = o.mouth !== undefined && Math.abs(Math.atan2(Math.sin(a2 - o.mouth), Math.cos(a2 - o.mouth))) < .62; if (!front) { const X = x + Math.sin(a2) * (r + .02), Z = z + Math.cos(a2) * (r + .02), q = r * .24, hh = h * .125; hot.add(lancet(q, hh), X, y + h * .10, Z, a2); b.add(new T.TorusGeometry(q / 2 + .04, r * .022, 6, 18, Math.PI), X, y + h * .10 + hh - q / 2, Z, a2); b.add(box(q * 1.6, .09, .22, .015), X, y + h * .10 - .08, Z, a2); } }
    if (o.mouth !== undefined) { const q = o.mouth, s = Math.sin(q), c = Math.cos(q), W2 = r * .80, H2 = h * .30, sl = slab(W2 * 1.62, H2 + r * .42); arch(sl, 0, W2, .001, H2 - W2 * .5, false); const at = d => [x + s * d, z + c * d], [X, Z] = at(r * .80); b.add(pull(sl, r * .40, .05), X, y + h * .02, Z, q); const [X2, Z2] = at(r * 1.09), m = new T.Mesh(new T.PlaneGeometry(W2 * 1.02, H2), mouthM()); m.position.set(X2, y + h * .02 + H2 / 2, Z2); m.rotation.y = q; k.scene.add(m); const [X3, Z3] = at(r * 1.21); g.add(new T.TorusGeometry(W2 * .5 + .10, .07, 6, 44, Math.PI), X3, y + h * .02 + H2 - W2 * .5, Z3, q); g.add(new T.BoxGeometry(W2 * 1.66, .09, r * .43), ...(p => [p[0], y + h * .02 + H2 + r * .26, p[1]])(at(r * 1.0)), q); b.add(box(W2 * 1.84, .30, r * .52, .04), ...(p => [p[0], y + h * .02 + H2 + r * .40, p[1]])(at(r * 1.0)), q); const [X4, Z4] = at(r * 1.5); glow(r * 2.6, [.70, .18, .03], V(X4, y + H2 * .5, Z4), 2.4); }
    glow(r * 2.4, [1.9, .55, .10], V(x, y + h * 1.03, z + r * .4), 2.0); if (o.smoke !== false) { const m = new T.Mesh(new T.PlaneGeometry(r * 3.4, h * .95).translate(0, h * .475, 0), smokeM()); m.position.set(x, y + h * .985, z); m.renderOrder = 4; k.scene.add(m); } (k.bits.ovens = k.bits.ovens || []).push(V(x, y + h, z));
  }
  const forge = {
    scene(b, g, w) {
      floors(b, g); const { wx, wz } = k, cx = wx(9), cz = wz(6), brick = new Bag(), hot = new Bag(); for (let i = 0; i < 5; i++) { const r = 2.35 - i * .26, y = -2.0 - i * 1.5; b.add(new T.TorusGeometry(r, .20, 4, 48), cx, y, cz, 0, 1, HZ); g.add(new T.TorusGeometry(r - .10, .035, 6, 60), cx, y + .20, cz, 0, 1, HZ); } for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; b.add(new T.BoxGeometry(.24, 10.2, .20).rotateX(Math.atan2(1.9, 11.4)), cx + Math.sin(a) * 1.50, -7.0, cz + Math.cos(a) * 1.50, a); }
      oven(b, g, brick, hot, wx(9), -1.4, -16.6, 6.2, 22, { mouth: 0, n: 16 }); k.pour(wx(9) - 3.9, .3, -10.0, -.35, 1.3, 1.6, 11.9); k.pour(wx(9) + 3.9, .3, -10.0, .35, 1.3, 1.6, 11.9); for (const q of [-1, 1]) { b.add(box(1.9, .5, 3.0, .05), wx(9) + q * 3.9, -.12, -11.2, q * .35); b.add(box(.26, .42, 3.0, .03), wx(9) + q * 3.9 - .82, .30, -11.2, q * .35).add(box(.26, .42, 3.0, .03), wx(9) + q * 3.9 + .82, .30, -11.2, q * .35); } // two runnels from its mouth
      oven(b, g, brick, hot, -12.2, -3.4, -11.6, 3.5, 13, { mouth: .55 }); oven(b, g, brick, hot, 10.8, -3.0, -12.4, 3.7, 14.5, { mouth: -.45 });
      Build.dome(b, g, w, wx(20) + 5.2, -.6, 0, 4.0, 4.6, 12); const ax = wx(20) + .9; for (let i = 0; i < 9; i++) { const a = -1.35 + i / 8 * 2.7, x = ax - .2 + Math.cos(a) * 1.4, z = Math.sin(a) * 4.1; if (Math.abs(z) < 1.2) continue; b.add(Build.col(.24, 3.6, 16), x, 0, z); g.add(new T.TorusGeometry(.27, .03, 6, 24), x, 3.3, z, 0, 1, HZ); Build.statue(b, g, x, 3.58, z, .62, -HZ); }
      b.add(new T.CylinderGeometry(1, .80, 1.2, 64).scale(1.7, 1, 4.8), ax + .95, -.65, 0); g.add(new T.CylinderGeometry(1.012, 1.012, .07, 64, 1, true).scale(1.7, 1, 4.8), ax + .95, -.22, 0); // the step in front of the great dome
      oven(b, g, brick, hot, -14.6, -5.2, 8.6, 2.3, 8.2, { mouth: 1.9, n: 10 }); oven(b, g, brick, hot, 13.4, -5.4, 9.6, 2.2, 7.6, { mouth: -1.9, n: 10 });
      put(brick, brickM()); if (hot.p.length) k.scene.add(hot.mesh(mouthM(), false));
    },
    beyond(b, g, w) {
      const brick = new Bag(), hot = new Bag(); b.add(box(110, 30, 2.4, .1), 0, -12.5, -31.5); for (const [y, d] of [[4.4, .5], [16.6, .9]]) { b.add(box(111, 1.0, 2.4 + d, .1), 0, y, -31.5); g.add(new T.BoxGeometry(111.1, .12, 2.5 + d), 0, y + .5, -31.5); } for (let i = 0; i < 13; i++) { const x = (i - 6) * 8.6; b.add(Build.col(.75, 11.4), x, 5.4, -29.6); b.add(box(2.6, 17.2, 1.6, .08), x, -12.2, -29.7); }
      for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 8.6; if (Math.abs(x) < 6) continue; b.add(Marbles('lion'), x, 11.2 - 2.7, -30.2, 0, 5.4); g.add(new T.TorusGeometry(2.7, .19, 8, 48), x, 11.2, -30.2); g.add(new T.TorusGeometry(3.08, .08, 6, 48), x, 11.2, -30.2); k.pour(x, 10.25, -28.6, 0, 1.5, 2.2, 21.75); }
      for (const [x, z, r, h, m] of [[-25, -18, 4.4, 17, .6], [25, -17, 4.6, 18, -.6], [-30, 0, 3.8, 14, 1.2], [31, 2, 3.6, 14, -1.2]]) oven(b, g, brick, hot, x, -5.0, z, r, h, { mouth: m });
      put(brick, brickM(), false); if (hot.p.length) k.scene.add(hot.mesh(mouthM(), false));
    },
    live(dt) { const l = k.bits.ovens || []; if (l.length && Math.random() < dt * 14) { const p = l[Math.floor(Math.random() * l.length)]; k.spark(V(p.x + (Math.random() - .5) * 1.4, p.y, p.z + (Math.random() - .5)), V((Math.random() - .5) * .8, 1.6 + Math.random() * 2.2, (Math.random() - .5) * .8), 1.6 + Math.random() * 1.8, [3.4, 1.0, .18], .10, -.4); } },
  };

  // ---------- the breach: a watch fire on each tower of the wall, and a floor laid for the people who stand there ----------
  const breach = { ...was.breach,
    scene(b, g, w) {
      was.breach.scene(b, g, w); const fire = new Bag(), tile = new Bag(), X = k.wx(7.5); for (const [y, r, up] of [[-2.4, 1.75, 3.4], [14.3, 1.7, -.1]]) { const z = k.wz(y), t = 2 * LH + up + .15; tile.add(new T.CylinderGeometry(r * .80, r * .80, .03, 48), X, t, z); for (const q of [.80, .56]) g.add(new T.TorusGeometry(r * q, .035, 5, 60).rotateX(HZ), X, t + .02, z); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, l = i % 2 ? .15 : .24; g.add(new T.CylinderGeometry(.001, .075, r * l, 4).rotateX(HZ), X + Math.sin(a) * r * (.56 + l / 2), t + .015, z + Math.cos(a) * r * (.56 + l / 2), a); } b.add(new T.CylinderGeometry(.44, .56, .24, 8), X, t + .10, z); brazier(b, g, fire, X, t + .2, z, 1.05); glow(3.0, [1.7, .55, .10], V(X, t + 1.3, z + .3), 2.2); (k.bits.fires = k.bits.fires || []).push(V(X, t + 1.1, z)); }
      put(tile, k.mats.enamel, false); k.scene.add(fire.mesh(fireM(), false));
    },
    live(dt) { was.breach.live && was.breach.live(dt); for (const p of k.bits.fires || []) if (Math.random() < dt * 9) k.spark(V(p.x + (Math.random() - .5) * .5, p.y, p.z + (Math.random() - .5) * .5), V((Math.random() - .5) * .5, 1.2 + Math.random() * 1.4, (Math.random() - .5) * .5), .7 + Math.random() * .8, [3.4, 1.1, .2], .06, -.4); },
  };

  // ---------- the pass: people live up on the steps of the mountain, under the snow ----------
  const pass = { ...was.pass,
    cliff(b, g, w, snow, r) {
      was.pass.cliff.call(this, b, g, w, snow, r); const q = seeded(57), roof = new Bag(), none = new Bag(), Z = k.wz(0) - 3.0;
      for (const [z, y, n, gap, wd, low] of [[Z - 2.5, 1.2, 28, 2.5, 1.75, 1], [Z - 5.9, 3.3, 21, 3.5, 2.5], [Z - 8.6, 3.9, 0, 3.5, 2.5], [Z - 9.9, 7.2, 18, 4.3, 3.0], [Z - 16.4, 12.8, 14, 5.8, 3.8]]) for (let i = 0; i < n; i++) { if (q() < .14) continue; const x = (i - (n - 1) / 2) * gap + (q() - .5) * .5, W2 = wd * (.85 + q() * .4), d = wd * (low ? .95 : 1.0 + q() * .3), h = wd * (.62 + q() * .65) + (low ? .5 : 0), kind = q() < .55 ? 0 : 1, ry = (q() - .5) * .16 + (q() < .45 ? HZ : 0), yy = low ? 1.25 + ((Math.floor((x + 39) / 5) * 7) % 5) * .34 : y + q() * .5, zz = z + (q() - .5) * (low ? .2 : 1.0); villa(b, g, w, roof, x, yy, zz, W2, h, d, ry, kind, yy - 3);
        const up = kind ? Math.min(W2, d) * .36 : W2 * .38, f = .62; roofOn(snow, none, x, yy + h + up * (1 - f) + .07, zz, (W2 + .34) * f - .34, kind ? d - d * .60 * (1 - f) : d + .06, ry, up * f, kind ? d * .30 * f : 0); }
      put(roof, slateM());
    },
  };
  // ---------- don't look down: the last floor of a round hall that goes a long way down ----------
  const crumble = { ...was.crumble,
    beyond(b, g, w) {
      const r = seeded(5), RX = 25, N = 36, st = TAU / N, L = RX * st + .06, H = 5.15, dark = new Bag();
      // the wall: galleries one above another, whole at the back and broken off lower and lower toward the front
      const tiers = a => { const q = Math.abs(a); return q < .75 ? 5 : q < 1.15 ? 4 : q < 1.55 ? 3 : q < 2.0 ? 2 : q < 2.5 ? 1 : 0; };
      const spot = (a, out) => [Math.sin(a) * (RX + out), -Math.cos(a) * (RX + out) + 1.5];
      for (let i = -N / 2; i < N / 2; i++) {
        const a = (i + .5) * st, n = tiers(a), ry = -a; if (!n) { if (r() < .6) { const [x, z] = spot(a, 0); b.add(box(L * (.5 + r() * .4), 1.6 + r() * 2.4, 1.6, .08), x, -12.8, z, ry + r() * .3, 1, (r() - .5) * .16); } continue; }
        for (let t = 0; t < n; t++) {
          const y = -12.6 + t * H, last = t === n - 1, torn = last && r() < .55, h = torn ? H * (.45 + r() * .35) : H, [x, z] = spot(a, 0), [xb, zb] = spot(a, 2.3), [xf, zf] = spot(a, -.75);
          const s = new T.Shape(), hw = L / 2; s.moveTo(-hw, 0); s.lineTo(hw, 0); if (torn) { s.lineTo(hw, h * (.6 + r() * .5)); s.lineTo(hw * .55, h * (.7 + r() * .4)); s.lineTo(hw * .2, h * (.45 + r() * .3)); s.lineTo(-hw * .3, h * (.6 + r() * .4)); s.lineTo(-hw * .7, h * (.4 + r() * .4)); s.lineTo(-hw, h * (.6 + r() * .4)); } else { s.lineTo(hw, H); s.lineTo(-hw, H); } s.closePath();
          if (!torn) arch(s, 0, L * .60, .42, 2.75, false); b.add(pull(s, 1.0, .05), x, y, z, ry);
          if (!torn) { dark.add(box(L * 1.10, H, .35, .02), xb, y, zb, ry); if (r() < .62) { const [xw, zw] = spot(a, 1.93); w.add(lancet(L * .26, 2.5), xw, y + .95, zw, ry); } g.add(new T.TorusGeometry(L * .33, .05, 6, 28, Math.PI), ...((q => [q[0], y + 2.75, q[1]])(spot(a, -1.02))), ry); }
          { const [xs, zs] = spot(a, .6); b.add(box(L * 1.04, .42, 3.7, .05), xs, y - .06, zs, ry); const [xc, zc] = spot(a, -1.27); g.add(new T.BoxGeometry(L * .985, .08, .06), xc, y + .22, zc, ry); }
          if (!torn) { const [xp, zp] = spot(a + st / 2, -1.28); b.add(Build.slim(.27, H - .42), xp, y + .36, zp, ry); } // half columns between the arches
          if (last && !torn) { const [xt, zt] = spot(a, .3); b.add(box(L * 1.03, .55, 2.6, .06), xt, y + H, zt, ry); g.add(new T.BoxGeometry(L * 1.0, .09, 2.64), xt, y + H + .10, zt, ry); if (r() < .7) b.add(box(L * .42, .9 + r() * .5, 1.1, .05), xt, y + H + .5, zt, ry); }
        }
      }
      put(dark, k.mats.teal = k.mats.teal || Stone.marble({ a: [.012, .070, .095], b: [.030, .140, .165], vein: [.30, .50, .46], ga: .18, rough: .55, k: .85, env: .85 }), false);
      // fire finds its way out through the broken galleries and falls the whole way down
      for (const [i, t] of [[-8, 2], [-4, 3], [2, 4], [6, 2], [10, 1]]) { const a = (i + .5) * st, y = -12.6 + t * H + .42, [x, z] = spot(a, -1.4); k.pour(x, y, z, -a, L * .52, 1.7, y + 11.6, .9); }
      // giants hold the floor up by its corners
      for (const [x, z, ry] of [[-9.4, 6.6, 2.2], [9.4, 6.6, -2.2], [-9.4, -6.6, .9], [9.4, -6.6, -.9]]) Build.giant(b, x, -12.6, z, 11.7, ry, 'orator');
      // what has already come down: whole pieces of floor, half under
      for (const [x, z, s, ry, tip, roll] of [[-13.5, 8.5, 4.2, .5, .42, .16], [14.0, 7.0, 3.8, -.7, -.36, .20], [-15.5, -6.5, 4.6, 1.2, .30, -.28], [15.5, -8.0, 4.4, 2.1, -.28, -.22], [1.5, 13.5, 3.6, .2, .30, .26], [-4, -13.5, 4.0, .9, .26, .24]]) { const q = new Bag(), o = new Bag(); q.add(box(s, .55, s * .82, .06), 0, 0, 0); for (let i = 1; i < 4; i++) { o.add(new T.BoxGeometry(.05, .02, s * .80), -s / 2 + s * i / 4, .56, 0); if (i < 3) o.add(new T.BoxGeometry(s * .98, .02, .05), 0, .56, -s * .41 + s * .82 * i / 3); } const m = group([[q, k.mats.white, true], [o, k.mats.gold, false]], x, -11.75, z); m.rotation.set(tip, ry, roll); }
      for (const [x, z, h, rz] of [[-19, 6, 6.5, .22], [19.5, 3.5, 7.5, -.18], [-10.5, 15, 4.6, -.3], [11, 14.5, 5.2, .26]]) b.add(Build.stump(1.0, h), x, -12.9, z, 0, 1, 0, rz);
    },
  };

  // ---------- twin spires: the two that gave the place its name. All lace: eight ribs, hoops between them, sky showing through ----------
  // a slim square pinnacle with four little gables
  function pinnacle(b, g, x, y, z, s, h) { b.add(box(s, h * .5, s, .03), x, y, z); b.add(box(s * 1.35, s * .3, s * 1.35, .02), x, y + h * .5, z); g.add(new T.BoxGeometry(s * 1.37, s * .07, s * 1.37), x, y + h * .5 + s * .22, z); for (let i = 0; i < 4; i++) { const q = s * (.92 - i * .20), l = h * .42 / 4; b.add(box(q, l + .02, q, .02), x, y + h * .5 + s * .3 + i * l, z); } g.add(new T.OctahedronGeometry(s * .20), x, y + h * .92 + s * .5, z); }
  function openspire(b, g, w, x, z, s, top, tall, foot = -12.6) {
    const F = sides(x, z, s, s), h = top - foot; b.add(box(s, h, s, .06), x, foot, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [d, k0] of [[.42, 1], [.30, .8], [.18, .6]]) b.add(box(s * d, h * k0 - (k0 < 1 ? 0 : .4), s * d, .05), x + sx * s * .53, foot, z + sz * s * .53); // buttresses, stepping in as they climb
    const floors_ = [.40, .62, .84].map(u => foot + h * u); for (const y of floors_) { b.add(box(s + .42, .30, s + .42, .04), x, y, z); g.add(new T.BoxGeometry(s + .44, .07, s + .44), x, y + .30, z); }
    for (const f of F) { for (let i = 0; i < 3; i++) { const y = floors_[i] + .55, hh = (i < 2 ? floors_[i + 1] : top) - y - .5; if (hh < 1.2) continue; for (const q of [-.2, .2]) { const [X, Z] = f.at(q * s, .015); w.add(lancet(s * .23, Math.min(hh, s * 1.1)), X, y, Z, f.ry); g.add(new T.TorusGeometry(s * .13, .03, 6, 20, Math.PI), X + Math.sin(f.ry) * .02, y + Math.min(hh, s * 1.1) - s * .115, Z + Math.cos(f.ry) * .02, f.ry); } }
      const [X, Z] = f.at(0, .12); const t = new T.Shape(); t.moveTo(-s * .5, 0); t.lineTo(s * .5, 0); t.lineTo(0, s * .62); t.closePath(); const c = new T.Path(); c.absarc(0, s * .21, s * .11, 0, TAU, true); t.holes.push(c); b.add(pull(t, .28, .03), X, top + .1, Z, f.ry); g.add(new T.TorusGeometry(s * .125, .035, 6, 28), X + Math.sin(f.ry) * .29, top + .1 + s * .21, Z + Math.cos(f.ry) * .29, f.ry); }
    b.add(box(s + .7, .42, s + .7, .05), x, top - .3, z); g.add(new T.BoxGeometry(s + .72, .08, s + .72), x, top - .02, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pinnacle(b, g, x + sx * s * .50, top + .1, z + sz * s * .50, s * .19, s * 1.05);
    // the bell stage: eight open arches
    const R = s * .47, ap = Math.PI / 8, bell = s * 1.05, sd = 2 * R * Math.tan(ap); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = slab(sd, bell); arch(q, 0, sd * .58, .10, bell - sd * .55, true); b.add(pull(q, .24, .02), x + Math.sin(a) * (R - .24), top + .1, z + Math.cos(a) * (R - .24), a); }
    g.add(lathe([[0, .5], [.14, .48], [.24, .2], [.36, 0], [0, 0]], 20), x, top + bell * .42, z, 0, s * .30);
    const y0 = top + bell + .1; b.add(new T.CylinderGeometry(R * 1.14, R * 1.14, .26, 8).rotateY(ap), x, y0 + .13, z); g.add(new T.CylinderGeometry(R * 1.15, R * 1.15, .07, 8).rotateY(ap), x, y0 + .22, z);
    // the spire
    const Y = y0 + .26, r0 = R * 1.02, r1 = .13, ca = Math.cos(ap), len = Math.hypot(tall, r0 - r1), tilt = Math.atan2(r0 - r1, tall), L = Math.hypot(tall, (r0 - r1) * ca), lean = Math.atan2((r0 - r1) * ca, tall), h0 = r0 * Math.sin(ap), h1 = r1 * Math.sin(ap), sh = new T.Shape(), rings = [];
    sh.moveTo(-h0, 0); sh.lineTo(h0, 0); sh.lineTo(h1, L); sh.lineTo(-h1, L); sh.closePath(); { let y = .22, j = 0; while (true) { const at = v => h0 + (h1 - h0) * v / L, tall_ = j % 2 === 0, u = at(y + at(y)), hh = tall_ ? u * 2.7 : u * 1.24; if (u < .11 || y + hh > L - .8) break; if (tall_) arch(sh, 0, u * 1.08, y, y + hh - u * 1.0, true); else { const c = new T.Path(), cy = y + hh / 2; c.absarc(0, cy, u * .60, 0, TAU, true); sh.holes.push(c); rings.push([cy, u * .66]); } y += hh + Math.max(.10, u * .24); j++; } }
    const face = pull(sh, .13, 0).translate(0, 0, -.13); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; b.add(face, x + Math.sin(a) * r0 * ca, Y, z + Math.cos(a) * r0 * ca, a, 1, -lean); for (const [cy, rr] of rings) { const u = cy / L, rad = r0 * ca + (r1 - r0) * ca * u + .012; g.add(new T.TorusGeometry(rr, Math.max(.018, rr * .07), 6, 24), x + Math.sin(a) * rad, Y + cy * Math.cos(lean), z + Math.cos(a) * rad, a, 1, -lean); } }
    for (let i = 0; i < 8; i++) { const a = ap + i * TAU / 8; b.add(new T.CylinderGeometry(.05, .10, len, 6).rotateX(-tilt), x + Math.sin(a) * (r0 + r1) / 2, Y + tall / 2, z + Math.cos(a) * (r0 + r1) / 2, a); for (let j = 1; j < 15; j++) { const u = j / 15.4, r = r0 + (r1 - r0) * u + .04; b.add(Build.leaf(.34 * (1.15 - u * .55), .8, 0), x + Math.sin(a) * r, Y + tall * u, z + Math.cos(a) * r, a); } }
    g.add(new T.SphereGeometry(.20, 14, 10), x, Y + tall + .12, z); g.add(new T.CylinderGeometry(.03, .03, 1.5, 8), x, Y + tall + .8, z); for (let i = 0; i < 4; i++) g.add(new T.OctahedronGeometry(1).scale(.05, .42, .05).rotateZ(i * Math.PI / 4), x, Y + tall + 1.55, z); // a star on the point
    return Y;
  }
  // a thin stone arch leaning from one wall to another
  function flyer(b, g, x0, y0, z0, x1, y1, z1, wd = .42) { const l = Math.hypot(x1 - x0, z1 - z0), d = y1 - y0, s = new T.Shape(), n = 16; s.moveTo(0, 0); for (let i = 1; i <= n; i++) { const u = i / n; s.lineTo(l * u, d * Math.sin(u * HZ)); } s.lineTo(l, d + .75); s.lineTo(0, .75); s.closePath(); const ry = -Math.atan2(z1 - z0, x1 - x0), c = Math.sin(ry), e = Math.cos(ry); b.add(pull(s, wd, .03).translate(0, 0, -wd / 2), x0, y0, z0, ry); }
  window.Places9.twins = (b, g, w) => { const z = -13.6; for (const q of [-1, 1]) { const x = q * 8.2; openspire(b, g, w, x, z, 4.4, 4.6, 11.0); for (const e of [-1, 1]) { b.add(box(1.1, 15.0, 1.1, .06), x + e * 5.4, -12.6, z + .4); b.add(box(1.4, .3, 1.4, .04), x + e * 5.4, 2.3, z + .4); g.add(new T.BoxGeometry(1.42, .07, 1.42), x + e * 5.4, 2.5, z + .4); pinnacle(b, g, x + e * 5.4, 2.6, z + .4, .62, 3.4); flyer(b, g, x + e * 4.9, -.6, z + .4, x + e * 2.2, 2.6, z + .4); flyer(b, g, x + e * 4.9, -6.4, z + .4, x + e * 2.2, -3.4, z + .4); } } };

  return { beacon, relay, forge, breach, pass, crumble };
};
