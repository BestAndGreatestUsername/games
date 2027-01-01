// The last fight and what comes after it: the Black Marble falls out of the hole and lands on the road, feeds from the hole
// while its shell is shut, and when it breaks the hole takes the whole army back. Then the castle puts itself together again.
window.Ending = (k, { cine, say, thump, clamp, V, CHIP }) => {
  const T = THREE, TAU = Math.PI * 2, LH = .9, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), ease = u => u * u * (3 - 2 * u), out = u => 1 - Math.pow(1 - u, 3), C = Hole.C, t1 = V(0, 0, 0), t2 = V(0, 0, 0), Q = new T.Quaternion();
  const T_ = { boom: 2.3, take: 2.7, shut: 5.5, gone: 7.6, floor: 9.4, tower: 10.0, gate: 11.2, salute: 13.6 };

  // a dark ball with a burning edge, always turned to whoever is looking
  const haloM = window.Ending.haloM = () => Stone.glowMat('uniform float uA;void main(){vec2 p=vUv*2.-1.;float r=length(p)*2.4,a=atan(p.y,p.x);float n=texture2D(uStone,vec2(a*.4775+uT*.10,r*.22-uT*.12)).r;float g=max(0.,r-1.);float e=exp(-g*g*260.)*2.6+exp(-g*3.4)*(.25+1.2*smoothstep(.35,.7,n));e*=smoothstep(.985,1.0,r)*smoothstep(2.4,1.5,r);gl_FragColor=vec4(mix(vec3(2.6,.42,.05),vec3(5.,3.,1.2),exp(-g*7.))*e*uA,1.);}', { uA: { value: 1 } },
    'varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=vec3(0.);float s=length(modelMatrix[0].xyz);vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*s;gl_Position=projectionMatrix*c;}');
  const halo = r => { const m = new T.Mesh(new T.PlaneGeometry(r * 4.8, r * 4.8), haloM()); m.frustumCulled = false; m.renderOrder = 5; return m; };

  // ---------- it falls out of the hole ----------
  function coming() {
    const { bits, scene } = k; if (bits.comet) return; const g = new T.Group(); g.add(new T.Mesh(new T.SphereGeometry(1.35, 36, 24), new T.MeshBasicMaterial({ color: 0x050203 })), halo(1.35)); scene.add(g);
    const from = C.clone().multiplyScalar(150); bits.comet = { g, t: 0, c: new T.CatmullRomCurve3([from, C.clone().multiplyScalar(96).add(V(-7, 18, 0)), V(-14, 8, -46), V(-19.5, 11.5, -17), V(-21.4, 1.5, 0)]) }; g.position.copy(from); say('swell', 1, 3, .32); say('gong', .5, 3, .3);
  }
  function falling(dt) {
    const { bits, scene } = k, q = bits.comet; if (!q || q.done) return; q.t += dt; const u = clamp(Math.pow(q.t / 3.7, 1.5), 0, 1); q.c.getPointAt(u, q.g.position); const p = q.g.position;
    if (dt) for (let i = 0; i < 7; i++) k.spark(t1.copy(p).add(t2.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1))), V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), rnd(.7, 1.7), i % 3 ? [4.2, 1.1, .15] : [5, 3, 1], rnd(.6, 1.9) * (1 + 2.2 * (1 - u)), 0, .6); q.g.scale.setScalar(1 + 1.6 * (1 - u));
    if (u < 1) return; q.done = 1; scene.remove(q.g); cine.boom(p.clone(), 2.7); k.ring(p.clone().setY(.12), 10, [3.8, 1.1, .16], 1.2); k.ring(p.clone().setY(.2), 5, [4.5, 2.4, .7], .7); k.jolt(p.x, 0, 3.0, 13); k.quake(1.2); say('gong', 1, 3, .42); say('drum', 1, 3, .45); say('stones', 1, 3, .5); k.dust(p.clone().setY(.2), 46, CHIP, 3.4); k.crumble(p.clone().setY(1.8), 22, .42, 3); k.burst(p.clone(), 1.1, [.03, .02, .03], -1, 34, 2.4);
    for (const m of bits.maws || []) if (m.id === 'Z') for (const s of m.g.userData.sh) s.userData.kick = 1;
  }

  // ---------- while its shell is shut, the hole feeds it ----------
  const N = 44; function strand() {
    const g = new T.BufferGeometry(), P = new Float32Array((N + 1) * 6), U = new Float32Array((N + 1) * 4), I = []; for (let i = 0; i <= N; i++) { U.set([i / N, 0, i / N, 1], i * 4); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } } g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I);
    const m = new T.Mesh(g, Stone.glowMat('uniform float uA;void main(){float e=abs(vUv.y*2.-1.),n=texture2D(uStone,vec2(vUv.x*2.6+uT*.55,vUv.y*.30)).r,n2=texture2D(uStone,vec2(vUv.x*5.+uT*.9,vUv.y*.6+.4)).r;float core=exp(-e*e*22.),body=pow(max(0.,1.-e),1.6)*smoothstep(.36,.70,n*.6+n2*.4);gl_FragColor=vec4((vec3(4.6,2.4,.8)*core*.9+vec3(3.,.55,.07)*body*1.5)*uA*smoothstep(1.,.80,vUv.x),1.);}', { uA: { value: 0 } })); m.frustumCulled = false; m.renderOrder = 5; return m;
  }
  function sealed(e) { const { bits, scene } = k; if (!bits.strand) scene.add(bits.strand = strand()); bits.feed = { foe: e.foe, t: 0, secs: e.secs || 5 }; say('swell', .9, 8, .5); bits.fury = (bits.fury || 0) + 1; const p = V(k.wx(e.x), e.z * LH + .1, k.wz(e.y)); k.ring(p, 13, [3.4, .8, .1], 1.5); k.jolt(p.x, p.z, 2.4, 10); }
  function feeding(dt) {
    const { bits, cam } = k, q = bits.feed, m = bits.strand; if (!m) return; if (q) { q.t += dt; if (q.t > q.secs || q.foe.dead) bits.feed = null; } const a = m.material.uniforms.uA; a.value += ((q ? 1 : 0) - a.value) * Math.min(1, dt * (q ? 3 : 5)); m.visible = a.value > .01; if (!m.visible) return; const f = (q || m.last).foe || m.last.foe; m.last = q || m.last;
    const A = V(k.wx(f.x), f.z * LH + f.r, k.wz(f.y)), B = A.clone().add(V(-5, 11, -15)), E = C.clone().multiplyScalar(130), P = m.geometry.attributes.position, was = A.clone(), p = V(0, 0, 0), side = V(0, 0, 0);
    for (let i = 0; i <= N; i++) { const u = i / N, w = 1 - u; p.set(0, 0, 0).addScaledVector(A, w * w).addScaledVector(B, 2 * u * w).addScaledVector(E, u * u); const s = Math.sin(u * 14 - k.now * 3) * .35 * Math.min(1, u * 6); p.x += s; p.y += s * .6; side.copy(p).sub(was).cross(t1.copy(k.cam.position).sub(p)).normalize(); const r = .55 + u * 5; P.setXYZ(i * 2, p.x + side.x * r, p.y + side.y * r, p.z + side.z * r); P.setXYZ(i * 2 + 1, p.x - side.x * r, p.y - side.y * r, p.z - side.z * r); was.copy(p); } for (const j of [0, 1]) P.setXYZ(j, P.getX(j + 2), P.getY(j + 2), P.getZ(j + 2)); P.needsUpdate = true;
    if (q && dt && Math.random() < dt * 30) { const a = rnd(TAU); k.spark(A.clone().add(V(Math.cos(a) * 2.4, rnd(-.4, 2), Math.sin(a) * 2.4)), V(-Math.cos(a) * 3, rnd(-.5, .5), -Math.sin(a) * 3), .7, [4, 1.3, .2], .13, 0, .2); }
  }

  // ---------- the end of it ----------
  function dies(e) {
    const { bits, scene, foes } = k, m = foes.get(e.foe.id); if (!m || bits.fin) return; e.hold = 1; foes.delete(e.foe.id); const p = m.g.position.clone(), g = new T.Group(); g.position.copy(p); scene.add(g);
    const core = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshBasicMaterial({ color: new T.Color(7, 4.4, 1.9) })), beams = []; core.scale.setScalar(.01); g.add(core); const geo = new T.ConeGeometry(.75, 11, 14, 1, true).translate(0, -5.5, 0);
    for (let i = 0; i < 11; i++) { const b = new T.Mesh(geo, Stone.glowMat('uniform float uA;void main(){float f=pow(clamp(vUv.y,0.,1.),2.6);gl_FragColor=vec4(vec3(4.4,2.2,.7)*f*uA*.55,1.);}', { uA: { value: 0 } })), y = 1 - (i + .5) / 11 * 1.5, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)); b.quaternion.setFromUnitVectors(V(0, -1, 0), V(Math.cos(a) * r, y, Math.sin(a) * r)); b.renderOrder = 5; b.frustumCulled = false; g.add(b); beams.push(b); }
    bits.fin = { t: 0, e, m, p, g, core, beams, took: [], done: {} }; bits.feed = null; if (bits.strand) bits.strand.visible = false; say('crack', 1, 12); say('anvil', .5, 12, .4); say('swell', 1, 12, .55); k.quake(.5);
    const sx = p.x < -9 ? 6 : -6; k.shoot({ secs: 21, flow: 1, keys: [[p.x + sx, 3.6, 9, p.x + .6, 1.5, 0], [p.x + sx * .8, 4.8, 11, p.x, 1.6, -1], [-11, 13, 21, -4, -6, -25], [-8, 14.5, 22, -3.6, -7, -30], [-15, 10, 20, 3, -.5, -2], [-4, 10, 22, 9, 1, -2], [0, 15, 31, 8, 4, -8], [-10, 21, 42, 5, 5, -10], [-14, 23, 45, 5, 4, -10]] });
  }
  const once = (F, name, at, f) => { if (F.t >= at && !F.done[name]) { F.done[name] = 1; f(); } };
  function drag(F, m, wait, o = {}) { F.took.push({ m, t: -wait, v: V(rnd(-1, 1), rnd(1, 3), rnd(-1, 1)).multiplyScalar(o.v ?? 1), w: V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), sp: o.sp ?? rnd(.4, 1.6), a: o.a ?? 1, p0: m.position.clone(), s0: m.scale.x }); }
  function take(F) { // everything they came with
    const { bits, gates } = k; bits.siege.forEach((q, i) => { if (q.out || q.home.y < -500) return; const m = q.m.clone(); m.position.copy(q.home); m.visible = true; k.scene.add(m); q.out = 1; q.goal = null; q.home.y = -900; if (q.shot) q.shot.visible = false; if (q.halo) q.halo.visible = false; drag(F, m, i * .16); });
    for (const q of bits.beach || []) if (q.m.visible) { q.t = -1; q.wait = 0; drag(F, q.m, .5 + rnd(.8)); } for (const id in gates) { const q = gates[id]; if (!q.g || id === 'D') continue; q.taken = 1; drag(F, q.g, .3 + rnd(1.1)); } (bits.span || []).forEach((m, i) => { if (m.visible) drag(F, m, .2 + i * .12); }); (bits.roadM || []).forEach(m => drag(F, m, 1.5, { sp: .05, a: .55, v: 0 }));
  }
  const PAL = [[4.2, .55, .35], [4.2, 2.2, .55], [.8, 1.7, 4.4], [3.8, 3.2, 2.6], [4.2, .8, 1.9]];
  function firework(p, i) { // forty threads of light, each with a tail, round a white heart; every third one hangs and droops
    const c = PAL[i % PAL.length], v = rnd(9, 14), n = 40, willow = i % 3 === 2; for (let j = 0; j < n; j++) { const y = 1 - (j + .5) / n * 2, a = j * 2.39996, r = Math.sqrt(1 - y * y), w = v * rnd(.94, 1.04), d = V(Math.cos(a) * r, y, Math.sin(a) * r), life = rnd(1.5, 2.1) * (willow ? 1.35 : 1); for (let q = 0; q < 3; q++) k.spark(p, d.clone().multiplyScalar(w * (1 - q * .085)), life * (1 - q * .12), willow ? [4.4, 2.5, .8] : q ? c : c.map(z => z * .6 + 1.7), (q ? .62 : .95) * (1 - q * .12), willow ? 3.2 : 1.9, 1.35); }
    for (let j = 0; j < 8; j++) k.spark(p, V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(3), rnd(.5, .9), [4, 3.6, 3], .7, 1, 1); k.flash(p, c, 8, .45); say('drum2', .16, 4 + (i * 5) % 16, rnd(1.1, 1.5)); }
  function rebuild(F, setBlock) {
    const { bits, G } = k, H = bits.heap;
    once(F, 'floor', T_.floor, () => { const old = G.old || {}; F.cells = [...G.pits].filter(c => G.lev[c] < 0 && old[c] !== undefined).map(c => ({ c, x: c % k.W, y: Math.floor(c / k.W), at: T_.floor + (k.W - c % k.W) / k.W * 3.0 + rnd(.45) })).sort((a, b) => a.at - b.at); say('swell', .8, 12, .8); });
    while (F.cells && F.cells.length && F.cells[0].at <= F.t) { const q = F.cells.shift(); G.lev[q.c] = (G.old || {})[q.c]; G.pits.delete(q.c); k.event({ type: 'grow', x: q.x, y: q.y, lev: G.lev[q.c], kind: G.kind[q.c] }); if (F.cells.length % 5 === 0) thump(q.x / 2, .22); }
    if (F.t > T_.tower) { if (!F.blocks) F.blocks = H.all.filter(p => p.on === 2 || p.on === 1).map(p => { p.on = 3; return { p, at: T_.tower + p.row * .13 + rnd(.4), a: V(p.h.x + rnd(-9, 3), p.h.y - rnd(8, 15), p.h.z + rnd(6, 13)), q: new T.Quaternion().random(), t: 0 }; }); let busy = 0; for (const b of F.blocks) { if (b.done || F.t < b.at) continue; busy = 1; const u = clamp((F.t - b.at) / 1.15, 0, 1), e = ease(u), p = b.p; p.k = Math.min(1, u * 4); p.p.lerpVectors(b.a, p.h, e); p.p.y += Math.sin(e * Math.PI) * 5; p.q.copy(b.q).slerp(Q.setFromAxisAngle(t1.set(0, 1, 0), p.ry), out(u)); setBlock(H, p); if (u >= 1) { b.done = 1; if (p.i % 9 === 0) { k.dust(p.p, 3, CHIP, .9); thump(16, .14); } } } if (busy) k.shadow(); }
    { const c = bits.corner2; if (c && (c.t !== -1 || !c.m.visible)) { once(F, 'corner', T_.gate - .4, () => { k.scene.add(c.m); c.t = -3; c.m.visible = true; c.m.quaternion.identity(); F.corner = c.m; }); if (F.corner) { const u = clamp((F.t - T_.gate + .4) / 1.6, 0, 1); c.m.position.set(3.2, 1.8 - 15 * Math.pow(1 - u, 3), -18.4); if (u < 1) k.shadow(); } } }
    once(F, 'gates', T_.gate, () => { F.gates = bits.gates.filter(m => !m.visible); for (const m of F.gates) m.visible = true; });
    if (F.gates) F.gates.forEach((m, i) => { const u = clamp((F.t - T_.gate - i * .5) / 1.4, 0, 1); m.visible = u > 0; m.position.y = -11 * Math.pow(1 - u, 2.4); if (u < 1) k.shadow(); else if (!m.userData.home) { m.userData.home = 1; k.quake(.5); say('drum', .7, 20, .6); for (const z of [-1.4, 0, 1.4]) k.dust(V(k.wx(i ? 32 : 23), i * LH + .2, z), 10, CHIP, 1.6); } });
    { const S = cine.s, u = clamp((F.t - T_.tower) / 3, 0, 1); if (S.woundM) { S.woundM.material.opacity = 1 - u; if (u === 1) S.woundM.visible = false; } for (const q of bits.scorch || []) { q.m.material.opacity = 1 - u; if (u === 1) q.m.visible = false; } }
    once(F, 'inlays', T_.salute - .4, () => { for (const m of bits.inlays || []) if (!m.visible) { m.visible = true; } });
  }
  function live(dt, h, setBlock) { // true while the last one is over and done with
    const { bits, G } = k; falling(dt); feeding(dt); for (const m of bits.maws || []) if (m.id === 'Z') for (const s of m.g.userData.sh) if (s.userData.kick > 0) { s.userData.kick = Math.max(0, s.userData.kick - dt * .35); const { a, kick } = s.userData, w = ease(kick) * 1.5; s.position.y += Math.sin(a) * w; s.position.z -= Math.cos(a) * w; }
    const F = bits.fin; if (!F || G.phase !== 'won') return false; F.t += dt; const t = F.t;
    if (t < T_.boom) { const u = t / T_.boom, last = clamp((t - T_.boom + .30) / .30, 0, 1); F.m.g.position.copy(F.p).add(t1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(.05 * u + .02)); F.m.g.position.y += u * u * .9; F.g.position.copy(F.m.g.position); F.m.g.scale.setScalar((1 + .10 * u) * (1 - .72 * last * last)); F.core.scale.setScalar(Math.max(.01, 1.36 * Math.min(1, u * 1.1) * (1 - .6 * last))); F.g.rotation.y += dt * .9; F.beams.forEach((b, i) => { const w = clamp(u * 1.5 - i * .075, 0, 1); b.material.uniforms.uA.value = w * (1 - last) * 1.2; b.scale.set(.5 + w * .5, .25 + ease(w) * .9, .5 + w * .5); }); k.quake(.06 + .16 * u * u);
      if (dt) for (let i = 0; i < 4; i++) { const a = rnd(TAU), d = rnd(4, 9), q = V(Math.cos(a) * d, rnd(-.3, 4), Math.sin(a) * d); k.spark(q.clone().add(F.g.position), q.multiplyScalar(-1.7), .55, [3.8, 1.5, .3], .16, 0, 0); } }
    once(F, 'boom', T_.boom, () => { const p = F.g.position.clone(); k.scene.remove(F.g); F.m.g.scale.setScalar(1); k.foes.set(F.e.foe.id, F.m); k.smash({ ...F.e, hold: 0 }); k.flash(p, [5, 3, 1.2], 26, .9); for (const [r, c, s] of [[34, [4.2, 2.2, .7], 2.0], [20, [4, 1.2, .2], 1.5], [9, [5, 3.4, 1.6], .9]]) k.ring(p.clone().setY(p.y - .9), r, c, s); k.star(p, [5, 3, 1.2], 22, 6, .5); k.burst(p, 1.7, [.05, .03, .05], -1, 70, 2.9); k.burst(p, 1.2, [1, .45, .10], -1, 34, 2.3); cine.boom(p, 2.4); k.jolt(p.x, p.z, 3.6, 34); k.quake(1.3); say('gong', 1, 12, .5); say('drum', 1, 12, .42); say('stones', 1, 12, .5); });
    once(F, 'take', T_.take, () => { k.way.m.visible = false; k.scene.traverse(o => { if (o.material && (o.material === k.mats.flight || o.material === k.mats.under)) o.visible = false; }); take(F); say('swell', 1, 6, .34); });
    if (t > T_.boom && G.orbs.length) G.orbs.length = 0;
    for (const q of F.took) { if (q.t > 6.5) { q.m.visible = false; continue; } q.t += dt; if (q.t < 0) { continue; } if (q.t < .5) { q.m.position.copy(q.p0).add(t1.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(.05 * q.a)); continue; } const s = q.t - .5; q.v.addScaledVector(C, dt * (3 + s * s * 16) * q.a); q.m.position.addScaledVector(q.v, dt); q.m.quaternion.premultiply(Q.setFromAxisAngle(q.w, q.sp * dt * Math.min(1, s))); q.m.scale.setScalar(q.s0 * Math.max(.001, 1 - Math.max(0, s - 2.4) / 2.2)); if (dt && s < 1 && Math.random() < dt * 14 && q.a === 1) k.dust(q.m.position, 2, CHIP, 1.4); k.shadow(); }
    if (t < T_.shut + 1.4) k.quake(clamp((t - T_.boom) * .04, 0, .14)); const base = 1.3 + .10 * (bits.fury || 0); h.uGrow.value = base + .55 * ease(clamp((t - T_.boom) / 2.4, 0, 1)); const u = clamp((t - T_.shut) / (T_.gone - T_.shut), 0, 1); h.uShut.value = u * u * u; h.uDawn.value = clamp((t - T_.gone - .1) / 2.7, 0, 1);
    once(F, 'gone', T_.gone - .1, () => { k.quake(1.2); say('gong', 1, 12, .62); say('drum', 1, 12, .5); say('bell_60', .8, 12); const p = C.clone().multiplyScalar(40); for (let i = 0; i < 90; i++) { const a = rnd(TAU), v = rnd(6, 17); k.spark(p, V(Math.cos(a) * v, Math.sin(a) * v * .8, rnd(0, 7)), rnd(1.6, 3.2), PAL[i % 2 ? 1 : 3], rnd(.5, 1.1), 0, .5); } });
    if (t > T_.floor) rebuild(F, setBlock);
    if (t > T_.salute) { F.next = F.next || T_.salute; if (t >= F.next) { const n = F.n = (F.n || 0) + 1, l = G.lamps, g = l[(n * 7) % l.length]; F.next = t + (n < 26 ? .26 : .5); if (g && t < 60) { const p = V(k.wx(g.x), (g.lev ?? 0) * LH + 1.0, k.wz(g.y)), to = V(rnd(-30, 12), rnd(9, 21), rnd(-38, -16)); k.flash(p, [4, 2, .5], 3, .2); cine.bolt(p, to, { v: 32, len: 2.2, w: .16, hit: q => firework(q, n) }); } } for (const [i, at] of [0, 1.9, 3.8, 5.7].entries()) once(F, 'bell' + i, T_.salute + at, () => say('bell_60', .55, 10 + i * 3, [1, .75, 1.125, 1][i])); }
    return true;
  }
  return { coming, sealed, dies, live, halo };
};

// the same burning edge, for the marble itself: a ball of size 1
window.Ending.halo = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), window.Ending.haloM()); m.frustumCulled = false; m.renderOrder = 5; return m; };
