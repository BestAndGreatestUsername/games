// High tide: a hill town under a dam that has started to spill over. Same rules as deep-places.js.
window.Places8 = (k, { floors, group, glow, say, thump }) => {
  const T = THREE, TAU = Math.PI * 2, HZ = Math.PI / 2, LH = .9, { Bag, box, pull, arch, slab, lancet, crenels, lathe } = Build;
  const glazeM = () => k.mats.glaze = k.mats.glaze || Stone.marble({ a: [.012, .150, .170], b: [.030, .300, .290], vein: [.10, .52, .46], ga: .30, rough: .56, k: .9, env: .9 });

  // a pitched roof with rows of round tiles running down it. hip: how far the ends lean in
  function roofOn(r, g, x, y, z, wd, d, ry, up, hip = 0) {
    const e = wd / 2 + .17, l = d / 2 + .17, m = l - hip, p = [], tri = (a, b, c) => p.push(...a, ...b, ...c), bag = new Bag(), gold = new Bag();
    for (const s of [-1, 1]) { const A = [s * e, 0, l], B = [s * e, 0, -l], C = [0, up, -m], D = [0, up, m]; if (s > 0) { tri(A, B, C); tri(A, C, D); } else { tri(B, A, D); tri(B, D, C); } }
    tri([-e, 0, l], [e, 0, l], [0, up, m]); tri([e, 0, -l], [-e, 0, -l], [0, up, -m]); tri([-e, 0, -l], [e, 0, -l], [e, 0, l]); tri([-e, 0, -l], [e, 0, l], [-e, 0, l]);
    const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(p, 3)); s.computeVertexNormals(); bag.add(s);
    const len = Math.hypot(e, up), tilt = Math.atan2(up, e), n = Math.max(3, Math.round(l * 2 / .30)); // the tiles
    for (let i = 0; i < n; i++) { const q = -l + (i + .5) * l * 2 / n, cut = hip ? Math.max(0, (Math.abs(q) - m) / hip) : 0, ll = len * (1 - cut); if (ll < .12) continue; for (const o of [-1, 1]) bag.add(new T.CylinderGeometry(.052, .052, ll, 5).rotateZ(HZ), o * (e - Math.cos(tilt) * ll / 2), Math.sin(tilt) * ll / 2 + .012, q, 0, 1, 0, -o * tilt); }
    if (hip) { const h2 = Math.hypot(hip, up), t2 = Math.atan2(up, hip), c = Math.max(3, Math.round(e * 2 / .30)); for (let i = 0; i < c; i++) { const q = -e + (i + .5) * e * 2 / c, ll = h2 * (1 - Math.abs(q) / e); if (ll < .12) continue; for (const o of [-1, 1]) bag.add(new T.CylinderGeometry(.052, .052, ll, 5).rotateX(HZ), q, Math.sin(t2) * ll / 2 + .012, o * (l - Math.cos(t2) * ll / 2), 0, 1, o * t2); } }
    gold.add(new T.CylinderGeometry(.055, .055, Math.max(.1, m * 2), 8).rotateX(HZ), 0, up + .02, 0); for (const o of [-1, 1]) gold.add(new T.SphereGeometry(.085, 10, 8), 0, up + .03, o * m);
    r.add(bag.geo(), x, y, z, ry); g.add(gold.geo(), x, y, z, ry);
  }
  // one house. kind 0 gable, 1 hipped, 2 a flat roof with a parapet and an awning post, 3 a little dome
  function villa(b, g, w, r, x, y, z, wd, h, d, ry, kind, foot = -12.6) {
    const c = Math.cos(ry), s = Math.sin(ry), at = (u, v) => [x + c * u + s * v, z - s * u + c * v]; b.add(box(wd, h + y - foot, d, .04), x, foot, z, ry); b.add(box(wd + .16, .13, d + .16, .025), x, y + h - .12, z, ry);
    const rows = Math.max(1, Math.floor(h / 1.35)); for (let f = 0; f < rows; f++) { const yy = y + .32 + f * 1.35; if (f) { b.add(box(wd + .07, .07, d + .07, .015), x, yy - .26, z, ry); } for (const [face, l, off] of [[0, wd, d / 2], [HZ, d, wd / 2], [-HZ, d, wd / 2], [Math.PI, wd, d / 2]]) { const n = Math.max(1, Math.round(l / 1.05)); for (let i = 0; i < n; i++) { const t = (i + .5) / n * l - l / 2, fc = Math.cos(face), fs = Math.sin(face), [X, Z] = at(fc * t + fs * (off + .012), -fs * t + fc * (off + .012)); w.add(lancet(.32, .74), X, yy, Z, ry + face); const [X2, Z2] = at(fc * t + fs * (off + .05), -fs * t + fc * (off + .05)); b.add(box(.46, .06, .14, .01), X2, yy - .07, Z2, ry + face); } } }
    const top = y + h; if (kind === 0) { const t = new T.Shape(), e = wd / 2; t.moveTo(-e, 0); t.lineTo(e, 0); t.lineTo(0, wd * .33); t.closePath(); b.add(pull(t, d, .01).translate(0, 0, -d / 2), x, top, z, ry); roofOn(r, g, x, top, z, wd, d, ry, wd * .38); }
    else if (kind === 1) roofOn(r, g, x, top, z, wd, d, ry, Math.min(wd, d) * .36, d * .30);
    else if (kind === 2) { for (const q of [-1, 1]) { const [X, Z] = at(0, q * (d / 2 - .05)), [X2, Z2] = at(q * (wd / 2 - .05), 0); b.add(box(wd + .06, .30, .12, .02), X, top, Z, ry).add(box(.12, .30, d + .06, .02), X2, top, Z2, ry); } const [X, Z] = at(-wd * .20, -d * .18); b.add(box(wd * .42, .85, d * .42, .03), X, top, Z, ry); roofOn(r, g, X, top + .85, Z, wd * .42, d * .42, ry, wd * .15, d * .12); }
    else { b.add(new T.CylinderGeometry(wd * .40, wd * .42, .34, 28).translate(0, .17, 0), x, top, z); r.add(new T.SphereGeometry(wd * .39, 28, 12, 0, TAU, 0, HZ), x, top + .33, z); g.add(new T.TorusGeometry(wd * .395, .035, 6, 40).rotateX(HZ), x, top + .35, z); g.add(new T.CylinderGeometry(.03, .05, .42, 8), x, top + .33 + wd * .39 + .16, z); g.add(new T.SphereGeometry(.09, 12, 8), x, top + .33 + wd * .39 + .40, z); }
    if (kind < 2 && wd > 1.7) { const [X, Z] = at(wd * .24, -d * .2); b.add(box(.24, wd * .34 + .30, .24, .02), X, top, Z, ry); b.add(box(.32, .07, .32, .015), X, top + wd * .34 + .28, Z, ry); }
  }

  k.villa = villa; k.roofOn = roofOn; // the second layer of scenery builds with these too
  const DAM = { x: 0, z: 9, R: 32, top: 9.6, n: 14, from: -1.16, to: 1.16 }; // its curve wraps round the back of the town
  const tide = {
    scene(b, g, w) { // people lived on these terraces: their houses stop light like any wall
      floors(b, g); const { G, wx, wz } = k, roof = new Bag(), r = Build.seeded(23); let i = 0;
      for (const [x, y] of G.map.blocks) { const l = G.map.ground.find(q => q[0] === x && q[1] === y)[4] * LH; b.add(box(.94, .10, .94, .02), wx(x), l, wz(y)); villa(b, g, w, roof, wx(x), l + .1, wz(y), .76, 1.05 + r() * .30, .76, r() < .5 ? 0 : HZ, [0, 1, 3][i++ % 3], l); }
      k.scene.add(roof.mesh(glazeM()));
    },
    beyond(b, g, w) {
      const r = Build.seeded(29), roof = new Bag(), { W, H } = k;
      // the lower town, in rings round the hill. The further out, the deeper it already is
      for (const [e, y, gap, hh] of [[3.3, -2.5, 3.05, 1.7], [6.7, -3.0, 3.2, 3.9], [10.4, -3.2, 3.7, 5.4], [14.6, -3.4, 4.3, 6.6]]) { const a = W / 2 + e, c = H / 2 + e, len = (a + c) * 4, n = Math.floor(len / gap); for (let i = 0; i < n; i++) { let u = (i + .5 + (r() - .5) * .22) * len / n, x, z, ry; if (u < a * 2) { x = -a + u; z = -c; ry = Math.PI; } else if ((u -= a * 2) < c * 2) { x = a; z = -c + u; ry = HZ; } else if ((u -= c * 2) < a * 2) { x = a - u; z = c; ry = 0; } else { u -= a * 2; x = -a; z = c - u; ry = -HZ; }
        if (r() < .13 || (Math.abs(x) > a - 1.6 && Math.abs(z) > c - 1.6 && r() < .5)) continue; if (x < -W / 2 && Math.abs(z - 2.5) < 2.6 && e < 4) continue; if (Math.hypot(x - DAM.x, z - DAM.z) > DAM.R - 4) continue; const front = z > H / 2, far = z < 0 ? 1 + (-z) * .05 : 1; villa(b, g, w, roof, x + (r() - .5) * .8, y + r() * .5, z + (r() - .5) * .8, 1.7 + r() * .9, (front ? .62 : 1) * (hh * (.62 + r() * .72)) * far, 1.7 + r() * .8, ry + (r() - .5) * .34, Math.floor(r() * 3.35)); } }
      for (const [x, z, r0, h] of [[-19.5, -10.5, 1.5, 15.5], [20.5, -8.5, 1.6, 17.5], [-25, 3, 1.3, 12.6]]) { Build.tower(b, g, w, x, z, -12, r0, h, { levels: 4 }); }
      // the dam: one tall bay after another between buttresses
      const { R, top, n } = DAM, step = (DAM.to - DAM.from) / n, wide = 2 * R * Math.tan(step / 2), high = top + 12.6, at = (a, d, y) => [DAM.x + Math.sin(a) * d, y, DAM.z - Math.cos(a) * d], spills = { 2: 1.5, 5: 2.6, 8: 1.7, 11: 2.3 };
      const bay = new Bag(), bg = new Bag(), notch = new Bag(); for (const [bag, open] of [[bay, 0], [notch, 1]]) { const s = new T.Shape(), hw = wide / 2; s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, high); if (open) { s.lineTo(hw * .56, high); s.lineTo(hw * .50, high - 1.1); s.lineTo(-hw * .50, high - 1.1); s.lineTo(-hw * .56, high); } s.lineTo(-hw, high); s.closePath(); arch(s, 0, wide * .58, 12.6, 12.6 + top * .42, false); bag.add(pull(s, 1.2, .04), 0, 0, -.2); bag.add(box(wide * .64, high - 2.2, .5, .02), 0, 0, -.5); bag.add(box(wide, .34, 1.9, .04), 0, high - 2.0, .35); bag.add(box(wide, .22, 1.6, .03), 0, 12.6 + top * .10, .35); if (!open) bag.add(box(wide, .30, 1.7, .04), 0, high - .06, .3); }
      bg.add(new T.BoxGeometry(wide, .07, 1.94), 0, high - 1.68, .35).add(new T.BoxGeometry(wide, .05, 1.64), 0, 12.84 + top * .10, .35).add(new T.TorusGeometry(wide * .33, .05, 6, 30, Math.PI), 0, 12.6 + top * .42, 1.02);
      const lit = lancet(wide * .30, top * .40), A = [bay.geo(), notch.geo()], C = bg.geo(), post = new Bag(), pg = new Bag(); post.add(box(1.25, high + .35, 2.6, .06), 0, 0, .35).add(box(1.6, .42, 3.0, .05), 0, high - 2.05, .35).add(box(1.55, .40, 2.9, .05), 0, high + .30, .35).add(box(1.7, 12.6 + top * .10, 3.4, .07), 0, 0, .35); pg.add(new T.BoxGeometry(1.64, .08, 3.04), 0, high - 1.60, .35).add(new T.TorusGeometry(.40, .055, 8, 36), 0, high - .95, 1.68).add(new T.TorusGeometry(.25, .035, 8, 32), 0, high - .95, 1.68).add(lathe([[0, 0], [.42, 0], [.34, .16], [.14, .26], [.12, .60], [.46, .86], [.56, 1.02], [0, 1.02]], 22), 0, high + .70, .35); const P = post.geo(), PG = pg.geo();
      for (let i = 0; i < n; i++) { const a = DAM.from + (i + .5) * step, [x, , z] = at(a, R, 0); b.add(A[spills[i] ? 1 : 0], x, -12.6, z, -a); g.add(C, x, -12.6, z, -a); const [lx, , lz] = at(a, R + .22, 0); if (!spills[i]) w.add(lit, lx, .5, lz, -a); }
      const lamp = [0, 3, 6, 8, 11, 14]; for (let i = 0; i <= n; i++) { const a = DAM.from + i * step, [x, , z] = at(a, R / Math.cos(step / 2), 0); b.add(P, x, -12.6, z, -a); g.add(PG, x, -12.6, z, -a); if (lamp.includes(i)) glow(3.4, [2.4, .95, .24], new T.Vector3(x, top + 2.0, z), 2.0); }
      for (const i in spills) { const a = DAM.from + (+i + .5) * step, [x, , z] = at(a, R - 1.0, 0); k.pour(x, top - 1.05, z, -a, wide * .54, spills[i], top + 3.6, 1.06); }
      for (const [x, z, t, ry, who] of [[-10.6, -16.4, 17.5, .30, 'orator'], [11.6, -16.8, 18.5, -.34, 'minerva']]) Build.giant(b, x, -7.2, z, t, ry, who);
      k.scene.add(roof.mesh(glazeM()));
    },
    live() { },
    event(e) { if (e.type !== 'tide') return; k.quake(1); say('swell', .7, 12, .5); say('gong', .5, 12, .55, .4); say('drum', .6, 12, .5, 1.6); thump(12, .8); },
  };
  Places8.parts = { villa, roofOn, glazeM };
  return { tide };
};
