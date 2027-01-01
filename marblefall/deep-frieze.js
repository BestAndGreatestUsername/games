// The big words: a piece of temple frieze, red porphyry between white mouldings, with raised gold letters.
// Its blocks drop in from above, lock together one by one along the top of the view, and at the end crumble away before they get far.
const Frieze = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), { Bag, box, TAU } = Build, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const UP = 60, FACE = 1.36, STEP = 1.42, Z = .27; // the scene hangs far above the halls, out of their haze; height of the red field; one course to the next; its front
  const SHADE = V(.150, .118, .100); let R, scene, cam, mats, glint, sun, rt, quad, quadScene, quadCam, now = null, fill, geos = {}, chips, puffs, puffTex, kept = [], w = 0, h = 0;

  // one letter, standing on the line, as a raised piece of metal
  function letter(c) {
    if (geos[c]) return geos[c]; const [ha, o] = LETTERS[c] || LETTERS['-'], k = .95 / 1000, p = new T.ShapePath(), l = o.split(' '); let i = 0; const n = () => l[i++] * k;
    while (i < l.length) { const q = l[i++]; if (q === 'm') { const x = n(), y = n(); p.moveTo(x, y); } else if (q === 'l') { const x = n(), y = n(); p.lineTo(x, y); } else if (q === 'q') { const x = n(), y = n(), a = n(), b = n(); p.quadraticCurveTo(a, b, x, y); } else if (q === 'b') { const x = n(), y = n(), a = n(), b = n(), c1 = n(), d = n(); p.bezierCurveTo(a, b, c1, d, x, y); } }
    const g = new T.ExtrudeGeometry(p.toShapes(), { depth: .05, bevelEnabled: true, bevelThickness: .075, bevelSize: .052, bevelOffset: -.038, bevelSegments: 1, curveSegments: 6 }); g.computeBoundingBox(); const b = g.boundingBox; return geos[c] = { g, ha: ha * k, mid: (b.min.x + b.max.x) / 2 };
  }

  function boot(renderer, m) {
    R = renderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(26, 1, 1, 120); const K = Stone.marble;
    mats = { red: K({ keep: 1, a: [.34, .022, .036], b: [.15, .008, .016], vein: [.52, .20, .17], ga: .12, rough: .20, k: .42, env: .95 }), white: K({ keep: 1, rough: .32, k: .34, ga: .3 }), gold: K({ plain: 1, a: [1.06, .70, .27], metal: 1, rough: .26, env: 1.15 }) };
    sun = new T.DirectionalLight(0xfff0dc, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; glint = new T.PointLight(0xffd9a0, 0, 9, 1.6); scene.add(sun, sun.target, glint, new T.HemisphereLight(0xfff2e0, 0xff9a5a, .62)); fill = new T.DirectionalLight(0xffe9c8, .55); scene.add(fill, fill.target);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.38)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new T.CanvasTexture(c);
    puffs = Array.from({ length: 46 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0, color: new T.Color(.62, .50, .42) })); s.visible = false; s.life = 0; s.v = V(0, 0, 0); scene.add(s); return s; });
    const bits = [0, 1, 2, 3].map(i => { const g = new T.IcosahedronGeometry(1, 0).toNonIndexed(), p = g.attributes.position, seen = {}; for (let j = 0; j < p.count; j++) { const k = [p.getX(j), p.getY(j), p.getZ(j)].map(v => v.toFixed(2)).join(), s = seen[k] = seen[k] || .62 + ((i * 7 + Object.keys(seen).length * 5) % 9) * .07; p.setXYZ(j, p.getX(j) * s, p.getY(j) * s * .8, p.getZ(j) * s); } g.computeVertexNormals(); return g; });
    chips = Array.from({ length: 52 }, (_, i) => { const q = new T.Mesh(bits[i % 4], i % 5 < 2 ? mats.red : mats.white); q.visible = false; q.castShadow = false; q.v = V(0, 0, 0); q.s = V(0, 0, 0); scene.add(q); return q; });
    quadScene = new T.Scene(); quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { tD: { value: null }, px: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      // the same tone as the halls, a little light spilling from the gold, and a soft shadow on whatever lies behind
      fragmentShader: `uniform sampler2D tD;uniform vec2 px;varying vec2 vUv;void main(){vec4 s=texture2D(tD,vUv);float sh=0.;vec3 gl=vec3(0.);for(int i=0;i<20;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/20.);vec2 o=vec2(cos(a),sin(a))*r;sh+=texture2D(tD,vUv+vec2(0.,.022)+o*.034*vec2(px.x/px.y,1.)).a;vec3 g=texture2D(tD,vUv+o*.020*vec2(px.x/px.y,1.)).rgb;gl+=max(vec3(0.),min(g,vec3(6.))-1.1)*(1.-r*.7);}
        vec3 c=s.rgb*.80+gl/20.*.55;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.10);c=pow(clamp(c,0.,1.),vec3(1./2.2));float ga=clamp(max(gl.r,gl.g)/20.*.6,0.,.6),a=max(s.a,ga);float dark=sh/20.*.52*(1.-a);gl_FragColor=vec4(c*a,a+dark);}` })); quadScene.add(quad);
  }

  // where the words may be parted: letters are gathered into blocks, never cut through
  function rows(words) {
    const t = words.toUpperCase().replace(/'/g, '\u2019'); if (t.length <= 24) return [t]; const l = t.split(' '); let best = null; for (let i = 1; i < l.length; i++) { const a = l.slice(0, i).join(' '), b = l.slice(i).join(' '), d = Math.abs(a.length - b.length) + (a.length < b.length ? .5 : 0); if (!best || d < best[0]) best = [d, [a, b]]; } return best ? best[1] : [t];
  }
  // a cast rosette: eight broad petals over eight narrow ones, round a small boss
  let rose = null; function flower(go, x, y, s) {
    if (!rose) { rose = [[.45, .075, 0, .86], [.29, .14, .5, .80]].map(([R0, hi, turn, slim]) => { const NR = 7, NA = 96, P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * TAU, w = Math.abs(Math.cos(4 * (a + turn * TAU / 8))), u = i / NR, r = R0 * u * (1 - (1 - slim * .78) * (1 - Math.pow(w, .55)) * u), rib = 1 - .30 * Math.exp(-Math.pow((1 - w) * 9, 2)), z = hi * (.35 + .65 * Math.sin(Math.min(1, u * 1.12) * Math.PI * .86)) * (.25 + .75 * Math.pow(w, .7)) * rib * (i === NR ? 0 : 1); P.push(Math.sin(a) * r, Math.cos(a) * r, z); if (i && j) { const q = i * (NA + 1) + j, d = q - NA - 1; I.push(d - 1, d, q, d - 1, q, q - 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }); }
    go.add(rose[0], x, y, Z, 0, s).add(rose[1], x, y, Z + .025, 0, s); go.add(new T.TorusGeometry(.50 * s, .028, 8, 40), x, y, Z + .012); go.add(new T.LatheGeometry([[.085, 0], [.08, .05], [.05, .085], [0, .095]].map(q => new T.Vector2(...q)), 18).rotateX(Math.PI / 2), x, y, Z + .11, 0, s);
  }
  // a length of moulding: soft along its edges, cut dead flat at the ends, so that two of them meet without a line
  function bar(w, h, d, r) { const s = new T.Shape(), a = d / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2, false); s.absarc(-a, b, r, Math.PI / 2, Math.PI, false); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5, false); s.absarc(a, -b, r, Math.PI * 1.5, TAU, false); return new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2); }
  function block(x0, x1, y, top, bottom, end, row, first, final) { // built round its own middle, out of one long slab: the veins run on from block to block
    const w = x1 - x0, cx = (x0 + x1) / 2, r = new Bag(), a = new Bag(), go = new Bag(), g = -.003; r.add(bar(w - g, FACE, .54, .022), 0, 0, 0);
    for (const s of [-1, 1]) go.add(new T.BoxGeometry(w - g, .04, .05), 0, s * (FACE / 2 - .075), Z + .012);
    if (top) { const o = FACE / 2; a.add(bar(w - g, .11, .64, .02), 0, o + .055, .02).add(bar(w - g, .15, .60, .01), 0, o + .185, 0).add(bar(w - g, .15, 1.02, .025), 0, o + .335, .10).add(bar(w - g, .11, 1.16, .045), 0, o + .465, .14); for (let k = Math.ceil((x0 + (first ? .08 : 0)) / .21); k * .21 < x1 - (final ? .07 : 0); k++) a.add(new T.BoxGeometry(.115, .125, .17), k * .21 - cx, o + .19, .37); go.add(new T.BoxGeometry(w - g, .03, .04), 0, o + .275, .612); }
    if (bottom) { const o = -FACE / 2; a.add(bar(w - g, .10, .62, .02), 0, o - .05, .02).add(bar(w - g, .15, .70, .03), 0, o - .175, .04); go.add(new T.BoxGeometry(w - g, .03, .04), 0, o - .095, .335); }
    if (end) flower(go, 0, 0, 1.15); const q = new T.Group(); q.add(r.mesh(mats.red)); if (top || bottom) q.add(a.mesh(mats.white)); q.add(go.mesh(mats.gold)); for (const m of q.children) { m.geometry.translate(cx, row * 7, 0); m.position.set(-cx, -row * 7, 0); } return q;
  }

  function clear() { if (!now) return; for (const b of now.blocks) { scene.remove(b.g); b.g.traverse(o => { if (o.isMesh && !o.userData.letter) o.geometry.dispose(); }); } for (const l of now.letters) scene.remove(l.m); for (const c of chips) c.visible = false; for (const p of puffs) { p.visible = false; p.life = 0; } glint.intensity = 0; now = null; }

  function show(words, secs, on = {}) {
    clear(); const list = rows(words), END = 1.5, TRACK = .075, lines = list.map(t => { let x = 0; const l = []; for (const c of t) { if (c === ' ') { x += .44; continue; } const q = letter(c); l.push({ c, x, w: q.ha }); x += q.ha + TRACK; } return { l, len: x - TRACK }; }), inner = Math.max(...lines.map(q => q.len)) + .5, len = inner + END * 2, blocks = [], letters = [], n = lines.length, X0 = -len / 2;
    lines.forEach((q, r) => {
      const y = UP + ((n - 1) / 2 - r) * STEP, off = X0 + END + (inner - q.len) / 2, cuts = [X0, X0 + END]; let at = X0 + END, want = 1.9 + (r % 2) * .7; q.l.forEach((c, i) => { const p = q.l[i + 1]; if (!p) return; const gap = off + (c.x + c.w + p.x) / 2, wide = p.x - c.x - c.w > .3; if (gap - at > want * (wide ? .75 : 1) && X0 + END + inner - gap > 1.4) { cuts.push(gap); at = gap; want = rnd(1.9, 3.0); } }); cuts.push(X0 + END + inner, X0 + len);
      for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1], cx = (a + b) / 2, g = block(a, b, y, r === 0, r === n - 1, i === 0 || i === cuts.length - 2, r, i === 0, i === cuts.length - 2), B = { g, to: V(cx, y, 0), w: b - a, held: [] }; scene.add(g); blocks.push(B); for (const c of q.l) { const mid = off + c.x + c.w / 2; if (mid < a || mid >= b) continue; const gl = letter(c.c), m = new T.Mesh(gl.g, mats.gold); m.userData.letter = 1; m.castShadow = m.receiveShadow = true; m.position.set(off + c.x - cx, -.45, Z - .12); g.add(m); const L = { m, B, x: mid, at: m.position.clone() }; B.held.push(L); letters.push(L); } }
    });
    // from the middle outwards, and the lower course first
    const order = [...blocks].sort((a, b) => a.to.y - b.to.y || Math.abs(a.to.x) - Math.abs(b.to.x)), each = Math.min(.06, .36 / order.length); order.forEach((b, i) => { b.t0 = i * each; b.dur = .46; const s = Math.sign(b.to.x || rnd(-1, 1)); b.from = V(b.to.x * 1.35 + s * rnd(1, 4), UP + rnd(4, 7), rnd(2, 5)); b.turn = new T.Quaternion().setFromEuler(new T.Euler(rnd(-1.5, 1.5), rnd(-1.1, 1.1), s * rnd(-1.3, 1.3))); b.g.position.copy(b.from); });
    const set = order[order.length - 1].t0 + .46; const last = [...blocks].sort((a, b) => a.to.x - b.to.x), side = Math.random() < .5 ? 1 : -1; last.forEach((b, i) => { b.go = (side > 0 ? i : last.length - 1 - i) * Math.min(.05, .3 / last.length) + rnd(.04); });
    now = { t: 0, secs, on, blocks, letters, len, n, set, end: Math.max(set + 1.15, secs - .75), kick: 0, vk: 0, big: 0, off: 0 }; fit(); if (Chisel.calm) { now.t = set + 1; now.big = 1; blocks.forEach(b => { b.in = 1; }); }
  }

  function fit() { const tn = Math.tan(cam.fov * Math.PI / 360), asp = w / h, high = FACE * now.n + 1.1, d = Math.max(now.len / (.40 * 2 * tn * asp), high / ((now.n > 1 ? .165 : .105) * 2 * tn)), view = 2 * tn * d, up = view * .468 - high / 2; cam.aspect = asp; cam.updateProjectionMatrix(); cam.position.set(0, UP - up, d); cam.lookAt(0, UP - up, 0); cam.updateMatrixWorld(); now.view = view; const a = now.len / 2 + 2; sun.position.set(-a * .55, UP + 13, 15); sun.target.position.set(0, UP, 0); fill.position.set(0, UP - view * .10, d * .7); fill.target.position.set(0, UP, 0); const s = sun.shadow.camera; s.left = -a; s.right = a; s.top = 3.4; s.bottom = -3.4; s.near = 4; s.far = 40; s.updateProjectionMatrix(); }

  let pi = 0, ci = 0; function puff(p, v, s, life) { const q = puffs[pi++ % puffs.length]; q.visible = true; q.position.copy(p); q.v.copy(v); q.size = s; q.life = q.full = life; }
  function chip(p, v, s) { const q = chips[ci++ % chips.length]; q.visible = true; q.position.copy(p); q.v.copy(v); q.scale.setScalar(s); q.s.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); q.rotation.set(rnd(6), rnd(6), 0); }
  const qa = new T.Quaternion(), qi = new T.Quaternion(), e3 = new T.Euler();

  function step(dt) {
    const N = now, was = N.t; N.t += dt; const t = N.t; N.vk += (-N.kick * 420 - N.vk * 17) * dt; N.kick += N.vk * dt;
    if (t < N.end) {
      for (const b of N.blocks) { if (b.in === 1) { b.push = (b.push || 0); b.vp = (b.vp || 0) + (-b.push * 700 - (b.vp || 0) * 26) * dt; b.push += b.vp * dt; b.g.position.set(b.to.x, b.to.y + N.kick, b.push); b.g.quaternion.identity(); continue; }
        const u = clamp((t - b.t0) / b.dur, 0, 1); b.g.visible = u > 0; if (!b.g.visible) continue; const e = 1 - Math.pow(1 - Math.min(1, u / .80), 3), d = u < .80 ? 1 : 1 - Math.pow((u - .80) / .20, 2.2); // sweeps up in front of its place, squares up, then is driven home
        b.g.position.set(b.from.x + (b.to.x - b.from.x) * e, b.from.y + (b.to.y - b.from.y) * e, b.from.z * (1 - e) + 1.15 * e * d); b.g.quaternion.copy(b.turn).slerp(qi, 1 - Math.pow(1 - Math.min(1, u / .78), 2.4));
        if (u >= 1) { b.in = 1; b.push = 0; b.vp = 0; N.vk -= .55; for (const o of N.blocks) if (o !== b && o.in === 1 && Math.abs(o.to.x - b.to.x) < o.w + b.w) o.vp -= 1.1; const y = b.to.y; for (const s of [-1, 1]) { const x = b.to.x + s * b.w / 2; for (let k = 0; k < 2; k++) puff(V(x, y + rnd(-.6, .6), Z + .1), V(s * rnd(.1, .7), rnd(-.2, .4), rnd(.4, 1.1)), rnd(.5, 1.0), rnd(.45, .8)); if (Math.random() < .7) chip(V(x, y + rnd(-.5, .5), Z + .1), V(rnd(-1, 1), rnd(0, 2.2), rnd(1, 2.6)), rnd(.03, .075)); } N.on.lock && N.on.lock(b.to.x / N.len + .5, b.w / 3); } }
      if (t >= N.set && !N.big) { N.big = 1; N.vk -= 2.3; for (let i = 0; i < 18; i++) puff(V(rnd(-.5, .5) * N.len, UP - FACE * N.n / 2 - .2, rnd(.2, .6)), V(rnd(-.4, .4), rnd(-1.2, -.2), rnd(.2, .8)), rnd(.7, 1.5), rnd(.7, 1.3)); for (let i = 0; i < 12; i++) chip(V(rnd(-.5, .5) * N.len, UP - FACE * N.n / 2 - .2, rnd(.1, .5)), V(rnd(-.5, .5), rnd(-.5, .8), rnd(0, 1)), rnd(.03, .09)); N.on.set && N.on.set(); }
      // the gold rises out of the stone behind a light that runs along it
      const run = (t - N.set + .30) / .75, gx = -N.len / 2 - 1 + run * (N.len + 2); for (const l of N.letters) { const k = clamp((gx - l.x) / 1.3 + .1, 0, 1), o = k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 7) : 1; l.m.position.z = Z - .13 + .125 * o; } const run2 = clamp((t - N.set - 1.35) / .9, 0, 1), on = run < 1.15 ? clamp(run * 6, 0, 1) * clamp((1.15 - run) * 6, 0, 1) : run2 > 0 && run2 < 1 ? Math.sin(run2 * Math.PI) * .6 : 0; glint.position.set(run < 1.15 ? gx : (run2 - .5) * (N.len + 2), UP + .25, 1.7); glint.intensity = on * 21;
      const shiver = clamp((t - N.end + .38) / .38, 0, 1); if (shiver > 0) { for (const b of N.blocks) { b.g.position.x += Math.sin(t * 83 + b.to.x * 5) * .018 * shiver; b.g.position.y += Math.sin(t * 71 + b.to.x * 9) * .014 * shiver; if (Math.random() < dt * 9 * shiver) { const x = b.to.x + b.w / 2; puff(V(x, b.to.y - .5, Z + .1), V(0, -.8, .3), rnd(.3, .7), .6); chip(V(x, b.to.y - rnd(.6), Z), V(rnd(-.3, .3), 0, rnd(.3, .9)), rnd(.025, .06)); } } if (was < N.end - .38) N.on.crack && N.on.crack(); }
      return;
    }
    glint.intensity = 0; const T0 = t - N.end; let up = 0; for (const b of N.blocks) {
      const u = T0 - b.go; if (u <= 0) { up++; b.g.position.set(b.to.x + Math.sin(t * 83 + b.to.x) * .02, b.to.y, 0); continue; }
      if (!b.off) { b.off = 1; const s = side_(b); b.v = V(rnd(-.7, .7), rnd(.1, 1.2), rnd(.4, 2.2)); b.s = V(rnd(-.4, 1.3), rnd(-.7, .7), s * rnd(.4, 1.5)); N.on.fall && N.on.fall(b.to.x / N.len + .5, b.w / 3); for (let k = 0; k < 3; k++) { chip(V(b.to.x + rnd(-.5, .5) * b.w, b.to.y + rnd(-.6, .6), .2), V(rnd(-2, 2), rnd(0, 3), rnd(.5, 3)), rnd(.05, .15)); puff(V(b.to.x + rnd(-.5, .5) * b.w, b.to.y + rnd(-.6, .6), .3), V(rnd(-.6, .6), rnd(-.4, .4), .6), rnd(.8, 1.6), rnd(.5, .9)); }
        for (const l of b.held) if (Math.random() < .55) { scene.attach(l.m); l.v = V(b.v.x + rnd(-1.2, 1.2), b.v.y + rnd(.2, 2.4), b.v.z + rnd(.8, 2.6)); l.s = V(rnd(-5, 5), rnd(-5, 5), rnd(-4, 4)); } }
      b.v.y -= 21 * dt; b.g.position.addScaledVector(b.v, dt); qa.setFromEuler(e3.set(b.s.x * dt, b.s.y * dt, b.s.z * dt)); b.g.quaternion.premultiply(qa); const z = clamp(1 - (u - .30) / .50, 0, 1); b.g.scale.setScalar(Math.max(.001, z)); if (z) up++; else b.g.visible = false;
    }
    for (const l of N.letters) if (l.v) { l.v.y -= 21 * dt; l.m.position.addScaledVector(l.v, dt); qa.setFromEuler(e3.set(l.s.x * dt, l.s.y * dt, l.s.z * dt)); l.m.quaternion.premultiply(qa); l.k = (l.k ?? 1.5) - dt * 1.9; l.m.scale.setScalar(clamp(l.k, .001, 1)); if (l.k > 0) up++; else l.m.visible = false; }
    if (!up && T0 > .3) clear();
  }
  const side_ = b => Math.sign(b.to.x) || 1;
  function loose(dt) { for (const c of chips) if (c.visible) { c.v.y -= 19 * dt; c.position.addScaledVector(c.v, dt); c.rotation.x += c.s.x * dt; c.rotation.y += c.s.y * dt; if (c.position.y < UP - 26) c.visible = false; } for (const p of puffs) if (p.life > 0) { p.life -= dt; const k = clamp(1 - p.life / p.full, 0, 1); p.v.multiplyScalar(1 - Math.min(.9, dt * 2.6)); p.position.addScaledVector(p.v, dt); p.scale.setScalar(p.size * (.55 + k * 1.2)); p.material.opacity = .42 * Math.pow(1 - k, 1.6) * Math.min(1, k * 9); if (p.life <= 0) p.visible = false; } }

  function target(a, b) { if (rt && a === w && b === h) return; w = a; h = b; if (rt) rt.dispose(); rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); quad.material.uniforms.tD.value = rt.texture; quad.material.uniforms.px.value.set(1 / w, 1 / h); if (now) fit(); }
  function draw(real) { // after the halls are on the screen
    if (!now) { if (rt && (idle += real) > 6) { rt.dispose(); rt = null; } return; } idle = 0; const c = R.domElement; target(c.width, c.height); if (!now.fit) { now.fit = 1; fit(); }
    const dt = Math.min(real, .05); if (!Frieze.hold) for (let n = Math.ceil(dt * 60 - .01), i = 0; i < n && now; i++) { step(dt / n); loose(dt / n); } if (!now) return; const U = Stone.U, was = [U.uHalf.value, U.uDark.value, U.uHeal.value], sh = U.uShade.value, al = R.getClearAlpha(), auto = R.autoClear; U.uHalf.value = U.uDark.value = U.uHeal.value = 0; U.uShade.value = SHADE; R.shadowMap.needsUpdate = true; R.setClearAlpha(0); R.setRenderTarget(rt); R.clear(); R.autoClear = false; R.render(scene, cam); R.setRenderTarget(null); R.setClearAlpha(al); [U.uHalf.value, U.uDark.value, U.uHeal.value] = was; U.uShade.value = sh; R.render(quadScene, quadCam); R.autoClear = auto;
  }
  let idle = 0;
  function warm() { const g = new T.Group(); for (const k in mats) { const m = new T.Mesh(new T.BoxGeometry(.1, .1, .1), mats[k]); m.castShadow = m.receiveShadow = true; g.add(m); } scene.add(g); try { (R.compileAsync ? R.compileAsync(scene, cam) : Promise.resolve(R.compile(scene, cam))).catch(() => { }).then(() => scene.remove(g)); } catch (e) { scene.remove(g); } } // ready before it is first needed
  return { boot, show, draw, clear, warm, hold: false, get busy() { return !!now; }, get now() { return now; }, seek(t) { while (now && now.t < t) { step(1 / 60); loose(1 / 60); } } };
})();
