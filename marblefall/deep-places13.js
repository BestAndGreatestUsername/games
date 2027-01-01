// A second layer of scenery laid over places that are drawn elsewhere. Same rules as deep-places.js: scene() adds to the shared bags,
// live() moves things, event() hears what happens.
window.Dress = (k, { group, glow, clamp, mix, V }) => {
  const T = THREE, TAU = Math.PI * 2, { Bag, box, lathe, lancet } = Build;
  // flat bits of light lying in the air: thin lines and round spots, all in one mesh
  class Light { constructor() { this.p = []; this.u = []; }
    quad(a, b, c, d, o) { for (const [q, u, v] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]]) { this.p.push(...q); this.u.push(u + o, v); } }
    line(x0, y0, z0, x1, y1, z1, w) { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w; this.quad([x0 - nx, y0, z0 - nz], [x1 - nx, y1, z1 - nz], [x1 + nx, y1, z1 + nz], [x0 + nx, y0, z0 + nz], 0); }
    spot(x, y, z, r) { this.quad([x - r, y, z + r], [x + r, y, z + r], [x + r, y, z - r], [x - r, y, z - r], 2); }
    mesh(frag, order = 1) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); const m = new T.Mesh(g, Stone.glowMat(frag)); m.renderOrder = order; k.scene.add(m); return m; }
  }

  // ---------- the sleepers: giants asleep in the dark under the church, and the stars they dream of ----------
  const SIGNS = { // [stars], [lines]
    harp: [[[0, 0], [.2, .9], [.7, 1.5], [1.4, 1.7], [1.5, .9], [1.1, .1], [.55, -.2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 5], [2, 4]]],
    wing: [[[0, 0], [.6, .5], [1.3, .8], [2.1, .8], [2.9, .5], [2.2, .25], [1.5, 0], [.8, -.25]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 7], [2, 6], [3, 5]]],
    moon: [[[0, 0], [-.55, .35], [-.8, .95], [-.6, 1.6], [0, 1.95], [-.18, 1.35], [-.2, .65]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]]],
    ship: [[[0, 0], [.6, -.35], [1.5, -.35], [2.1, 0], [1.05, .1], [1.05, 1.5], [1.8, .4]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 4]]],
    key: [[[0, 0], [.4, .35], [.85, .1], [.75, -.4], [.25, -.45], [1.6, .45], [2.3, .8], [2.45, .45], [2.0, .65], [2.12, .35]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [5, 8], [8, 6], [6, 7], [8, 9]]],
  };
  const nave = {
    scene(b, g, w) {
      const S = k.bits.sleep = []; // each lies on its back, sunk to the ears
      for (const [x, z, tall, turn, lean, y] of [[-5.5, 15.6, 16, .16, .10, -7.6], [17.5, 13.5, 12, -.5, -.12, -8.2]]) { const p = new Bag(), o = new Bag(); Build.giant(p, 0, 0, 0, tall, 0, 'bust'); o.add(p.geo(), 0, 0, 0, 0, 1, -Math.PI / 2, lean); const m = o.mesh(k.mats.mega); m.position.set(x, y, z); m.rotation.y = turn; k.scene.add(m); S.push({ m, y, s: S.length * 1.9 }); }
      const L = new Light(), r = Build.seeded(77); for (const [name, x, z, s, a] of [['moon', 4.2, 9.4, 1.9, .3], ['harp', -15.5, 1.2, 2.3, -.3], ['ship', -8.5, -11.5, 2.4, .1], ['key', 6.2, 14.6, 2.2, .35], ['wing', -20, -7, 2.8, .2], ['wing', 14, -13, 2.4, -.5]]) { const [pts, edges] = SIGNS[name], c = Math.cos(a), q = Math.sin(a), y = -8.2, at = pts.map(([u, v]) => [x + (u * c + v * q) * s, z - (v * c - u * q) * s]);
        for (const [i, j] of edges) L.line(at[i][0], y, at[i][1], at[j][0], y, at[j][1], .045); at.forEach(([X, Z], i) => { L.spot(X, y + .01, Z, .46 + (i % 3 === 0 ? .30 : 0)); }); }
      for (let i = 0; i < 90; i++) L.spot((r() - .5) * 56, -10.5 + r() * 3.4, -16 + r() * 36, .10 + r() * r() * .26);
      L.mesh('void main(){float a;if(vUv.x<1.5){float v=abs(vUv.y*2.-1.);a=(1.-v)*(.34+.20*sin(vUv.x*6.2831-uT*.5+vP.x));}else{vec2 q=(vUv-vec2(2.,0.))*2.-1.;float r=length(q),tw=.72+.28*sin(uT*.8+vP.x*3.1+vP.z*1.7);a=(exp(-r*r*26.)*2.6+exp(-r*4.6)*.42*(1.-r)+max(0.,1.-abs(q.x)*14.)*max(0.,1.-abs(q.y)*1.1)*.5+max(0.,1.-abs(q.y)*14.)*max(0.,1.-abs(q.x)*1.1)*.5)*tw*step(r,1.);}gl_FragColor=vec4(vec3(.62,.95,1.75)*a,1.);}');
    },
    live(dt) { for (const s of k.bits.sleep || []) { s.m.position.y = s.y + Math.sin(k.now * .42 + s.s) * .16; } },
  };

  // ---------- the vigil: candles on every step ----------
  const wax = () => k.mats.wax = k.mats.wax || new T.MeshStandardMaterial({ color: 0xf6e4c6, roughness: .55, emissive: 0x5a2c0c, emissiveIntensity: .55 }), wick = () => k.mats.wick = k.mats.wick || new T.MeshBasicMaterial({ color: new T.Color(4.4, 2.5, .8) });
  function candle(c, f, x, y, z, h, r) { c.add(lathe([[0, 0], [r * 1.5, 0], [r * 1.35, .03], [r * 1.06, .06], [r, .12], [r * .97, h - .05], [r * 1.08, h - .02], [r * .82, h], [r * .5, h - .035], [0, h - .04]], 12), x, y, z); f.add(lathe([[0, 0], [.030, .035], [.036, .08], [.020, .16], [0, .26]], 8), x, y + h + .005, z, 0, .9 + r * 4); }
  const vigil = {
    scene(b, g, w) {
      const { W, H } = k, c = new Bag(), f = new Bag(), L = new Light(), r = Build.seeded(41), ways = Object.values(k.G.paths).map(p => p.cells[0]).filter(([x, y]) => x < 0 || y < 0 || x >= W || y >= H).map(([x, y]) => [k.wx(x), k.wz(y)]);
      const heap = (x, z, y, n, R, tall) => { if (ways.some(([X, Z]) => Math.hypot(X - x, Z - z) < 2.7)) return; L.spot(x, y + .015, z, R * 2.6 + .9); const at = []; for (let i = 0, t = 0; i < n && t < 60; t++) { const a = r() * TAU, d = Math.sqrt(r()) * R, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d, q = .07 + r() * .06; if (at.some(p => Math.hypot(p[0] - X, p[1] - Z) < q + p[2] + .02)) continue; at.push([X, Z, q]); candle(c, f, X, y, Z, tall * (.35 + r() * .65), q); i++; } };
      for (const s of [-1, 1]) for (const [len, off, turn] of [[W, H / 2, 0], [H, W / 2, 1]]) { const n = Math.round(len / 2.4); for (let i = 0; i <= n; i++) { const u = (i / n - .5) * (len + 1.2) + (r() - .5) * .7, v = s * (off + .85 + (r() - .5) * .3); heap(turn ? v : u, turn ? u : v, -.33, 4 + (r() * 5 | 0), .42, .50); } // the top step
        for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * (len + 6.4) + (r() - .5), v = s * (off + 4.02); heap(turn ? v : u, turn ? u : v, -2.19, 6 + (r() * 6 | 0), .44, 1.3); } } // and the bottom one
      k.scene.add(c.mesh(wax()), f.mesh(wick(), false)); L.mesh('void main(){vec2 q=(vUv-vec2(2.,0.))*2.-1.;float r=length(q);gl_FragColor=vec4(vec3(1.9,.80,.20)*pow(max(0.,1.-r),2.)*(.62+.07*sin(uT*3.1+vP.x*5.)+.05*sin(uT*4.7+vP.z*7.)),1.);}', 2);
    },
  };
  // ---------- the hourglass: a city the sand has nearly covered ----------
  const dune = () => k.mats.dune = k.mats.dune || new T.MeshStandardMaterial({ color: 0xd98a3e, roughness: 1, emissive: 0x5a2208, emissiveIntensity: .8 });
  const hourglass = {
    scene(b, g, w) {
      const s = new Bag(), Y = -7.2, r = Build.seeded(19), drift = (x, z, a, l, h) => { const N = 40, M = 14, P = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N * 2 - 1, v = j / M * 2 - 1, e = Math.pow(Math.max(0, 1 - u * u), .8), c = v < .25 ? (v + 1) / 1.25 : (1 - v) / .75, bend = .55 * u * u; P.push(u * l, h * e * Math.pow(Math.max(0, c), v < .25 ? 1.5 : 1.0) - .5, (v + bend) * l * .46); } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; I.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); s.add(G, x, Y, z, a); };
      for (const [x, z, a, l, h] of [[-15.5, 6.5, .3, 5, 1.5], [-15.5, -8, -.2, 5, 1.8], [-2.5, 11, .1, 7, 1.8], [7.5, 10.5, -.2, 6, 1.8], [15.5, 5, .4, 5, 1.8], [-9, -12, .2, 7, 1.8], [8, -12, -.3, 7, 1.8]]) drift(x, z, a, l, h);
      const lean = (x, z, h, a, t, whole) => { b.add(whole ? Build.col(.85, h) : Build.stump(.85, h), x, Y - .6, z, a, 1, t * .8, t); };
      lean(-13.0, -7.4, 4.4, .4, .26, false); lean(-16.6, -9.0, 3.2, 1.4, -.34, false); lean(6.2, 9.7, 2.2, .9, -.30, false); lean(15.4, 6.6, 3.4, .9, -.22, false); lean(-1.2, 9.6, 2.6, 2.0, .34, false);
      { const s2 = Build.slab(5.2, 4.2); Build.arch(s2, 0, 3.0, .02, 1.5, true); b.add(Build.pull(s2, .9, .06), -5.0, Y - 1.2, 9.8, .25, 1, -.10, .12); } // the top of a gateway
      k.scene.add(s.mesh(dune()));
    },
  };
  // ---------- the breach: their camp in front of the wall, and the low town behind it ----------
  const cloth = () => k.mats.cloth = k.mats.cloth || new T.MeshStandardMaterial({ color: 0xb01c22, roughness: .78, emissive: 0x3a0206, emissiveIntensity: .7, side: T.DoubleSide }), linen = () => k.mats.linen = k.mats.linen || new T.MeshStandardMaterial({ color: 0xf3dfc4, roughness: .9, emissive: 0x4a2410, emissiveIntensity: .35, side: T.DoubleSide });
  const breach = {
    scene(b, g, w) {
      const r = Build.seeded(23), red = new Bag(), pale = new Bag(), roof = new Bag(), f = new Bag(), L = new Light(), fires = k.bits.camp = [];
      const terrace = (x, z, wd, d, y) => { b.add(box(wd, .5, d, .06), x, y - .5, z); g.add(new T.BoxGeometry(wd + .03, .06, d + .03), x, y - .16, z); b.add(box(wd - .5, 12.5 + y, d - .5, .08), x, -12.6, z); b.add(box(wd + .1, .4, d + .1, .05), x, y - 2.6, z); };
      const tent = (x, z, y, s, a, striped) => { const N = 12, wall = [[.86, 0], [.90, .55]], top = [[1.02, .50], [.80, .72], [.44, 1.02], [.18, 1.38], [.05, 1.74]]; // cut like a cake, so that the cloth can change from slice to slice
        for (let i = 0; i < N; i++) { const cut = p => new T.LatheGeometry(p.map(q => new T.Vector2(q[0] * s, q[1] * s)), 1, i / N * TAU, TAU / N), B = striped && i % 2 ? pale : red; if (i) (striped ? B : pale).add(cut(wall), x, y, z, a); B.add(cut(top), x, y, z, a); }
        g.add(new T.TorusGeometry(1.0 * s, .035 * s, 5, 24).rotateX(Math.PI / 2), x, y + .50 * s, z); g.add(lathe([[0, 0], [.07, .02], [.05, .12], [.10, .20], [0, .36]], 10), x, y + 1.70 * s, z, 0, s); L.spot(x + Math.sin(a + TAU / 24) * s * 1.1, y + .02, z + Math.cos(a + TAU / 24) * s * 1.1, .9 * s); };
      const flag = (x, z, y, h) => { b.add(Build.slim(.05, h), x, y, z); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.62, 0); s.lineTo(.62, -1.5); s.lineTo(.31, -1.2); s.lineTo(0, -1.5); s.closePath(); red.add(new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), x - .31, y + h - .05, z + .06); g.add(new T.CylinderGeometry(.03, .03, .8, 6).rotateZ(Math.PI / 2), x, y + h - .05, z + .06); };
      const blaze = (x, z, y) => { for (let i = 0; i < 6; i++) b.add(box(.18, .14, .16, .03), x + Math.sin(i / 6 * TAU) * .32, y, z + Math.cos(i / 6 * TAU) * .32, i); for (const [q, e, s] of [[0, 0, 1.7], [.17, .08, 1.0], [-.16, .10, 1.2], [.03, -.18, 1.05]]) f.add(lathe([[0, 0], [.06, .015], [.105, .07], [.115, .13], [.095, .20], [.06, .27], [.028, .34], [.008, .40], [0, .41]], 14), x + q, y + .06, z + e, 0, s); L.spot(x, y + .03, z, 2.4); fires.push(V(x, y + .5, z)); };
      terrace(-8.2, 9.9, 8.6, 5.0, -2.5); terrace(-18.6, 1.0, 5.2, 7.0, -4.2); terrace(-9.0, -9.9, 9.0, 4.8, -2.7);
      for (const [x, z, y, s, a, q] of [[-10.6, 9.0, -2.5, 1.35, .4, 1], [-7.4, 8.5, -2.5, .85, 2.6, 0], [-5.3, 9.4, -2.5, 1.05, -.9, 0], [-8.3, 11.3, -2.5, .9, .4, 0], [-18.4, -.6, -4.2, 1.4, .9, 1], [-17.6, 2.6, -4.2, 1.0, -.3, 0], [-19.9, 3.2, -4.2, .8, -.3, 0], [-11.8, -9.7, -2.7, 1.0, .6, 0], [-8.8, -10.4, -2.7, 1.4, 0, 1], [-6.0, -9.8, -2.7, 1.0, -.5, 0]]) tent(x, z, y, s, a, q);
      for (const [x, z, y, h] of [[-12.2, 7.8, -2.5, 2.6], [-12.2, 12.0, -2.5, 2.8], [-4.2, 12.0, -2.5, 2.8], [-16.3, -2.1, -4.2, 3.2], [-16.3, 4.1, -4.2, 3.2], [-13.1, -8.0, -2.7, 2.6], [-4.9, -8.0, -2.7, 2.6]]) flag(x, z, y, h);
      blaze(-8.9, 9.7, -2.5); blaze(-16.8, 1.0, -4.2); blaze(-10.3, -8.4, -2.7);
      // the low town: streets of tiled roofs between the wall and the sea
      const X0 = k.wx(9) - .2; for (const [row, z, y] of [[0, 9.2, -3.4], [1, 12.2, -5.2], [2, 15.2, -7.0]]) { terrace(X0 + 7.0, z, 15.4 - row * .8, 2.9, y); for (let x = X0 + .1; x < X0 + 12.6;) { const wd = 1.35 + r() * .9, h = 1.35 + r() * 1.2, kind = r() < .5 ? 0 : 1; if (r() < .12) { x += 1.3; continue; } k.villa(b, g, w, roof, x + wd / 2, y, z - .25, wd, h, 1.55, r() < .4 && wd < 1.8 ? Math.PI / 2 : 0, kind, y - .1); x += wd + .34 + r() * .2; } }
      k.scene.add(red.mesh(cloth()), pale.mesh(linen()), roof.mesh(k.mats.roof8 = k.mats.roof8 || Stone.marble({ plain: 1, a: [.30, .026, .030], rough: .48, env: .8 })), f.mesh(k.mats.camp = k.mats.camp || new T.MeshBasicMaterial({ color: new T.Color(3.6, 1.15, .16) }), false)); L.mesh('void main(){vec2 q=(vUv-vec2(2.,0.))*2.-1.;float r=length(q);gl_FragColor=vec4(vec3(1.9,.74,.16)*pow(max(0.,1.-r),2.)*(.62+.10*sin(uT*3.3+vP.x*5.)+.06*sin(uT*5.1+vP.z*7.)),1.);}', 2);
    },
    live(dt) { for (const p of k.bits.camp || []) if (Math.random() < dt * 7) k.spark(V(p.x + (Math.random() - .5) * .3, p.y, p.z + (Math.random() - .5) * .3), V((Math.random() - .5) * .4, 1.1 + Math.random(), (Math.random() - .5) * .4), .7 + Math.random() * .7, [3.2, 1.1, .2], .05, -.3); },
  };
  // ---------- first light: a runner down the front stairs, and a still pool on each side with the morning in it ----------
  const dawn = {
    scene(b, g, w) {
      const Z1 = k.wz(k.H - 1) + .5, run = new Bag(), edge = new Bag(), pool = new Bag(), L = new Light(), y0 = -.6;
      for (let i = 0; i < 11; i++) { const y = y0 - i * .34, z = Z1 + .30 + i * .52 + .05; run.add(new T.BoxGeometry(2.5, .04, .54), 0, y + .02, z); run.add(new T.BoxGeometry(2.5, .34, .04), 0, y - .15, z + .28); for (const s of [-1, 1]) { edge.add(new T.BoxGeometry(.20, .05, .55), s * 1.08, y + .025, z); edge.add(new T.BoxGeometry(.20, .34, .05), s * 1.08, y - .15, z + .28); } g.add(new T.CylinderGeometry(.028, .028, 2.7, 6).rotateZ(Math.PI / 2), 0, y + .05, z - .22); for (const s of [-1, 1]) g.add(new T.SphereGeometry(.055, 8, 6), s * 1.37, y + .05, z - .22); }
      for (const s of [-1, 1]) { const x = s * 9.4, z = Z1 + 3.0, y = -2.7, W = 7.2, D = 5.4; b.add(box(W, .5, D, .06), x, y - .5, z); b.add(box(W - .5, 9.2, D - .5, .08), x, -12.6, z); b.add(box(W + .12, .4, D + .12, .05), x, y - 2.2, z); g.add(new T.BoxGeometry(W + .03, .06, D + .03), x, y - .16, z);
        for (const q of [-1, 1]) { b.add(box(W - 1.6, .34, .34, .04), x, y, z + q * (D / 2 - 1.0)); b.add(box(.34, .34, D - 1.66, .04), x + q * (W / 2 - 1.0), y, z); g.add(new T.BoxGeometry(W - 1.62, .04, .06), x, y + .34, z + q * (D / 2 - 1.0)); g.add(new T.BoxGeometry(.06, .04, D - 1.7), x + q * (W / 2 - 1.0), y + .34, z); }
        pool.add(new T.PlaneGeometry(W - 2.1, D - 2.1).rotateX(-Math.PI / 2), x, y + .22, z); L.quad([x - W / 2 + 1.05, y + .235, z + D / 2 - 1.05], [x + W / 2 - 1.05, y + .235, z + D / 2 - 1.05], [x + W / 2 - 1.05, y + .235, z - D / 2 + 1.05], [x - W / 2 + 1.05, y + .235, z - D / 2 + 1.05], 0);
        b.add(box(.9, .5, .9, .05), x, y + .1, z); Build.giant(b, x, y + .6, z, 2.3, Math.PI * (s > 0 ? .92 : 1.08), s > 0 ? 'minerva' : 'orator'); g.add(new T.TorusGeometry(.62, .04, 6, 40).rotateX(Math.PI / 2), x, y + .30, z);
        for (const q of [-1, 1]) for (const e of [-1, 1]) { const X = x + q * (W / 2 - .42), Z = z + e * (D / 2 - .42); b.add(box(.52, .30, .52, .04), X, y, Z); b.add(lathe([[0, 0], [.20, 0], [.09, .10], [.08, .22], [.30, .40], [.36, .62], [.33, .64], [0, .60]], 18), X, y + .30, Z); g.add(new T.TorusGeometry(.35, .025, 5, 24).rotateX(Math.PI / 2), X, y + .93, Z); } }
      k.scene.add(run.mesh(k.mats.saffron = k.mats.saffron || new T.MeshStandardMaterial({ color: 0xe08a1c, roughness: .8, emissive: 0x5a2404, emissiveIntensity: .7 })), edge.mesh(k.mats.enamel), pool.mesh(k.mats.pool = k.mats.pool || new T.MeshStandardMaterial({ color: 0x0a2c55, roughness: .12, metalness: .1, emissive: 0x06224a, emissiveIntensity: .9 }), false));
      L.mesh('void main(){vec2 p=vP.xz;float c=0.;vec2 q=p*2.1;for(int i=0;i<4;i++){float f=float(i);q+=vec2(sin(q.y*1.3+uT*.35+f),cos(q.x*1.2-uT*.28+f*1.7))*.55;c+=pow(1.-abs(sin(q.x+q.y*.6)),7.);}float a=c*.30,n=.5;vec2 e=min(vUv,1.-vUv);float rim=smoothstep(.10,.0,min(e.x*1.5,e.y));gl_FragColor=vec4(vec3(1.5,.86,.52)*a*.42+vec3(.30,.55,.85)*(rim*.35+.10*n),1.);}', 2);
    },
  };
  return { nave, vigil, hourglass, breach, dawn };
};