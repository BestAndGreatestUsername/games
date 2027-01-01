// Slow light: everything that gets drawn as an object. Marble, glass, foes, and the shards they break into.
const Art = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  // ---------- marble ----------
  const lat = new Float32Array(65536); { const r = seeded(4242); for (let i = 0; i < 65536; i++) lat[i] = r(); }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = (yi & 255) << 8, b = ((yi + 1) & 255) << 8, x0 = xi & 255, x1 = (xi + 1) & 255;
    return mix(mix(lat[a + x0], lat[a + x1], fx), mix(lat[b + x0], lat[b + x1], fx), fy);
  }
  const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / (1 - Math.pow(.5, o)); };
  function marble(w, h, m) {
    const c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(c.width, c.height), d = im.data, g = seeded(m.seed + 7);
    for (let j = 0, i = 0; j < c.height; j++) for (let k = 0; k < c.width; k++, i += 4) {
      const X = k * m.scale, Y = j * m.scale, u = X * .84 + Y * .54 + m.seed * 3.1, v = (Y * .84 - X * .54) * 1.9 + m.seed * 1.7;
      const qx = fbm(u, v, 3), qy = fbm(u + 5.2, v + 1.3, 3), n = fbm(u + 2.4 * qx, v + 2.4 * qy);
      const r1 = 1 - Math.abs(2 * fbm(u * .42 + 1.5 * qx + 9, v * .75 + 1.9 * qy, 5) - 1), r2 = 1 - Math.abs(2 * fbm(u * 1.1 + 1.3 * qy, v * 1.9 + 1.3 * qx + 4, 4) - 1), thin = clamp(noise(u * .9 + 40, v * .5 + 7) * 2.1 - .45, 0, 1);
      const vein = clamp((Math.pow(r1, m.sharp) + Math.pow(r1, m.sharp * .16) * .13) * m.vein[3] * (.25 + thin) + Math.pow(r2, m.sharp * 1.7) * m.vein[3] * .55 * thin, 0, 1), t = clamp((n - .25) * 1.9, 0, 1), gr = (g() - .5) * m.grain;
      for (let q = 0; q < 3; q++) d[i + q] = mix(mix(m.dark[q], m.base[q], t), m.vein[q], vein) + gr;
      d[i + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c;
  }
  const STONE = {
    floor: { base: [30, 74, 63], dark: [9, 30, 27], vein: [204, 228, 212, .52], sharp: 44, scale: .0088, seed: 3, grain: 5 },
    path: { base: [122, 62, 68], dark: [66, 29, 38], vein: [244, 212, 200, .6], sharp: 36, scale: .011, seed: 8, grain: 5 },
    white: { base: [240, 239, 234], dark: [212, 213, 212], vein: [138, 146, 150, .5], sharp: 24, scale: .0062, seed: 5, grain: 3 },
  };

  // ---------- balls, turned pixel by pixel so they really roll ----------
  const BEADS = [[[74, 206, 196], [10, 92, 116]], [[250, 176, 62], [196, 70, 26]], [[128, 178, 244], [30, 66, 168]], [[250, 226, 196], [190, 30, 62]], [[176, 220, 110], [22, 112, 72]]];
  const FRAMES = 20, ballCache = {};
  function skin(kind, x, y, z) { // colour and opacity at a point on a unit ball
    if (kind[0] === 'b') {
      const [a, b] = BEADS[+kind[1]], w = y + .42 * Math.sin(x * 2.6 + z * 1.8), s = clamp(1.25 - Math.abs(w) * 4.6, 0, 1), s2 = clamp(1 - Math.abs(w - .42) * 9, 0, 1);
      return [mix(mix(a[0], b[0], s), 255, s2 * .8), mix(mix(a[1], b[1], s), 255, s2 * .8), mix(mix(a[2], b[2], s), 255, s2 * .8), mix(.62, 1, Math.max(s, s2))];
    }
    if (kind === 'onyx') { const v = clamp(1 - Math.abs(Math.sin(x * 3 + 2 * Math.sin(y * 3 + z) + z * 2)) * 11, 0, 1); return [mix(17, 150, v), mix(14, 140, v), mix(24, 166, v), 1]; }
    if (kind === 'clear') { const v = clamp(1 - Math.abs(x * .8 + y * .5 - .3 * Math.sin(z * 4)) * 14, 0, 1); return [225, 245, 250, .1 + v * .22]; }
    const n = fbm(x * 1.7 + 8 + z, y * 1.7 + z * 1.3 + 3, 4), r = Math.pow(1 - Math.abs(2 * fbm(x * 1.4 + n * 2 + 20, y * 1.4 + z * 1.4 + 11, 4) - 1), 16);
    if (kind === 'moon0') return [mix(mix(196, 242, n), 108, r * .8), mix(mix(196, 239, n), 112, r * .8), mix(mix(198, 230, n), 122, r * .8), 1];
    if (kind === 'moon2') return [mix(12, 120, r), mix(9, 84, r), mix(20, 160, r), 1];
    return [255, 255, 255, 0];
  }
  function ball(kind, px) {
    px = Math.ceil(px / 8) * 8; const key = kind + px; if (ballCache[key]) return ballCache[key];
    const frames = [];
    for (let f = 0; f < FRAMES; f++) {
      const c = canvas(px, px), x = c.getContext('2d'), im = x.createImageData(px, px), a = f / FRAMES * TAU, ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0, i = 0; j < px; j++) for (let k = 0; k < px; k++, i += 4) {
        const u = (k + .5) / px * 2 - 1, v = (j + .5) / px * 2 - 1, q = u * u + v * v; if (q > 1) continue;
        const z = Math.sqrt(1 - q), s = skin(kind, u * ca - z * sa, v, u * sa + z * ca), e = clamp((1 - Math.sqrt(q)) * px * .5, 0, 1);
        im.data[i] = s[0]; im.data[i + 1] = s[1]; im.data[i + 2] = s[2]; im.data[i + 3] = s[3] * 255 * e;
      }
      x.putImageData(im, 0, 0); frames.push(c);
    }
    // the light on it never turns
    const o = canvas(px, px), x = o.getContext('2d'), r = px / 2; x.beginPath(); x.arc(r, r, r, 0, TAU); x.clip();
    let g = x.createRadialGradient(r * .7, r * .6, r * .1, r, r, r); const deep = kind === 'clear' ? .12 : .5;
    g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.55, 'rgba(10,20,30,0)'); g.addColorStop(1, `rgba(6,12,20,${deep})`); x.fillStyle = g; x.fillRect(0, 0, px, px);
    g = x.createRadialGradient(r * 1.35, r * 1.5, 0, r * 1.35, r * 1.5, r * .75); g.addColorStop(0, kind === 'onyx' || kind === 'moon2' ? 'rgba(150,120,220,.5)' : 'rgba(255,244,214,.55)'); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; x.fillRect(0, 0, px, px);
    if (kind === 'clear') { g = x.createLinearGradient(0, 0, px, px); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.4, 'rgba(160,235,240,.7)'); g.addColorStop(.7, 'rgba(240,180,220,.75)'); g.addColorStop(1, 'rgba(255,240,190,.9)'); x.strokeStyle = g; x.lineWidth = px * .06; x.beginPath(); x.arc(r, r, r * .95, 0, TAU); x.stroke(); }
    x.save(); x.translate(r * .62, r * .5); x.rotate(-.7); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(0, 0, r * .24, r * .12, 0, 0, TAU); x.fill(); x.restore();
    return ballCache[key] = { frames, shade: o };
  }
  function drawBall(x, kind, cx, cy, r, turn, ang) {
    const b = ball(kind, clamp(r * 2, 16, 220)), f = b.frames[((Math.floor(turn * FRAMES) % FRAMES) + FRAMES) % FRAMES];
    x.save(); x.translate(cx, cy); x.rotate(ang); x.drawImage(f, -r, -r, r * 2, r * 2); x.restore();
    x.drawImage(b.shade, cx - r, cy - r, r * 2, r * 2);
  }
  function mirrorBall(x, cx, cy, r, t) {
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
    const g = x.createLinearGradient(cx, cy - r, cx, cy + r); g.addColorStop(0, '#f7fbfb'); g.addColorStop(.42, '#b9cccb'); g.addColorStop(.5, '#17322e'); g.addColorStop(.62, '#4e2a32'); g.addColorStop(1, '#d9c3bd'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = r * .05;
    for (let i = 0; i < 4; i++) { const w = r * Math.cos((t * .25 + i / 4) % 1 * Math.PI); x.beginPath(); x.ellipse(cx, cy, Math.abs(w), r, 0, 0, TAU); x.stroke(); }
    x.restore(); x.drawImage(ball('clear', 96).shade, cx - r, cy - r, r * 2, r * 2);
  }

  // ---------- upright slabs ----------
  // A box standing on the floor, seen from above and slightly in front. `face(i, a, b)` picks each side's fill.
  function slab(x, cx, cy, hw, ht, ang, h, face, top) {
    const c = Math.cos(ang), s = Math.sin(ang), p = [[-hw, -ht], [hw, -ht], [hw, ht], [-hw, ht]].map(([a, b]) => [cx + a * c - b * s, cy + a * s + b * c]);
    for (let i = 0; i < 4; i++) {
      const a = p[i], b = p[(i + 1) % 4], ny = -(b[0] - a[0]); // outward normal's y for this winding
      if (ny <= .01) continue;
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(b[0], b[1] - h); x.lineTo(a[0], a[1] - h); x.closePath(); x.fillStyle = face(i, a, b); x.fill();
    }
    x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1] - h)); x.closePath(); x.fillStyle = top; x.fill();
    return p;
  }
  function silver(x, a, b, dark) {
    const g = x.createLinearGradient(a[0], a[1], b[0], b[1]);
    (dark ? ['#2c2440', '#584a78', '#251d36', '#3d3358'] : ['#7f9896', '#f4fbfa', '#a8c0be', '#ffffff', '#6f8886']).forEach((s, i, l) => g.addColorStop(i / (l.length - 1), s)); return g;
  }
  function plinth(x, cx, cy, c, lit) {
    const r = c * .41;
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx + c * .05, cy + c * .09, r * 1.04, r, 0, 0, TAU); x.fill();
    x.fillStyle = '#8f8d86'; x.beginPath(); x.arc(cx, cy + c * .045, r, 0, TAU); x.fill();
    const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#fbfaf5'); g.addColorStop(1, '#bdbbb2'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(80,84,84,.35)'; x.lineWidth = c * .014; x.beginPath(); x.arc(cx, cy, r * .84, 0, TAU); x.stroke();
    if (lit > 0) { x.fillStyle = `rgba(255,232,180,${lit * .5})`; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  }
  // `n` is the normal of a mirror's face on screen.
  function piece(x, type, n, cx, cy, c, o = {}) {
    const lit = o.lit || 0, plate = Math.atan2(n[1], n[0]) + Math.PI / 2, h = c * .3;
    plinth(x, cx, cy, c, lit);
    if (type === 'mirror') slab(x, cx, cy + h * .25, c * .4, c * .055, plate, h, (i, a, b) => silver(x, a, b), '#ffffff');
    else if (type === 'splitter') {
      const g = (a, b) => { const l = x.createLinearGradient(a[0], a[1], b[0], b[1]); l.addColorStop(0, 'rgba(70,176,186,.62)'); l.addColorStop(.45, 'rgba(206,250,248,.7)'); l.addColorStop(1, 'rgba(52,150,166,.62)'); return l; };
      slab(x, cx, cy + h * .25, c * .4, c * .05, plate, h, (i, a, b) => g(a, b), 'rgba(170,244,240,.95)');
      x.strokeStyle = 'rgba(20,90,100,.75)'; x.lineWidth = c * .02; x.setLineDash([c * .06, c * .06]); x.beginPath(); x.moveTo(cx - Math.cos(plate) * c * .38, cy - h * .75 - Math.sin(plate) * c * .38); x.lineTo(cx + Math.cos(plate) * c * .38, cy - h * .75 + Math.sin(plate) * c * .38); x.stroke(); x.setLineDash([]);
    } else if (type === 'oneway') {
      const l = Math.hypot(...n), nx = n[0] / l, ny = n[1] / l;
      x.strokeStyle = 'rgba(64,44,92,.85)'; x.lineWidth = c * .035; x.lineJoin = 'round';
      for (const k of [-.29, .24]) { const px = cx + nx * c * k, py = cy + ny * c * k; x.beginPath(); x.moveTo(px - nx * c * .05 - ny * c * .08, py - ny * c * .05 + nx * c * .08); x.lineTo(px + nx * c * .04, py + ny * c * .04); x.lineTo(px - nx * c * .05 + ny * c * .08, py - ny * c * .05 - nx * c * .08); x.stroke(); }
      const off = c * .035, back = () => slab(x, cx - nx * off, cy - ny * off + h * .25, c * .4, c * .035, plate, h, (i, a, b) => silver(x, a, b, true), '#4a3d6b'), front = () => slab(x, cx + nx * off, cy + ny * off + h * .25, c * .4, c * .035, plate, h, (i, a, b) => silver(x, a, b), '#ffffff');
      if (ny > 0) { back(); front(); } else { front(); back(); }
    } else if (type === 'lens') {
      const r = c * .27, y = cy - c * .13; x.fillStyle = 'rgba(30,60,60,.28)'; x.beginPath(); x.ellipse(cx + c * .03, cy + c * .1, r * .9, r * .5, 0, 0, TAU); x.fill();
      let g = x.createRadialGradient(cx - r * .3, y - r * .4, r * .1, cx, y, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.6, 'rgba(190,232,230,.42)'); g.addColorStop(.92, 'rgba(58,120,122,.7)'); g.addColorStop(1, 'rgba(235,255,255,.95)'); x.fillStyle = g; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill();
      g = x.createRadialGradient(cx + r * .3, y + r * .4, 0, cx + r * .3, y + r * .4, r * .7); g.addColorStop(0, `rgba(255,236,186,${.75 + lit * .25})`); g.addColorStop(1, 'rgba(255,236,186,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(cx - r * .38, y - r * .48, r * .24, r * .12, -.7, 0, TAU); x.fill();
    } else if (type === 'cobalt' || type === 'rose') {
      const k = type === 'cobalt' ? [[36, 78, 196], [122, 168, 255], [20, 44, 130]] : [[206, 52, 98], [255, 158, 184], [130, 22, 58]];
      slab(x, cx, cy + h * .3, c * .2, c * .2, Math.PI / 4, h * 1.25, (i, a, b) => { const g = x.createLinearGradient(0, a[1] - h, 0, a[1] + h * .3); g.addColorStop(0, rgba(k[i % 2 ? 0 : 1], .86)); g.addColorStop(1, rgba(k[2], .9)); return g; }, rgba(k[1], .95));
      x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = c * .015; x.beginPath(); x.moveTo(cx, cy + h * .3 + c * .28); x.lineTo(cx, cy + h * .3 + c * .28 - h * 1.25); x.stroke();
    } else if (type === 'well') {
      const r = c * .33; x.fillStyle = '#6d6a62'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
      let g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#d9b36a'); g.addColorStop(.5, '#fff0c4'); g.addColorStop(1, '#8f6a2c'); x.strokeStyle = g; x.lineWidth = c * .06; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke();
      g = x.createRadialGradient(cx, cy + r * .2, 0, cx, cy, r); g.addColorStop(0, '#1b4a4e'); g.addColorStop(1, '#071a1e'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * .88, 0, TAU); x.fill();
      const held = o.held || 0; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - Math.PI / 2 + (o.t || 0) * .8, px = cx + Math.cos(a) * r * .45, py = cy + Math.sin(a) * r * .45; x.fillStyle = i < held ? '#fff3cf' : 'rgba(160,200,200,.28)'; x.beginPath(); x.arc(px, py, c * (i < held ? .075 : .04), 0, TAU); x.fill(); }
    }
    if (lit > 0 && 'mirror splitter oneway'.includes(type)) { x.strokeStyle = `rgba(255,250,225,${lit * .9})`; x.lineWidth = c * .05; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - Math.cos(plate) * c * .37, cy - h * .75 - Math.sin(plate) * c * .37); x.lineTo(cx + Math.cos(plate) * c * .37, cy - h * .75 + Math.sin(plate) * c * .37); x.stroke(); x.lineCap = 'butt'; }
  }
  function portalGlow(x, cx, cy, c, lit, t) { // light winding into the middle of the hoop
    const y = cy - c * .31, rx = c * .30, ry = c * .232; x.save(); x.translate(cx, y); x.scale(1, ry / rx); x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.save(); x.clip();
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, '#f4ffff'); g.addColorStop(.22, '#9df4ff'); g.addColorStop(.6, '#1f9fd6'); g.addColorStop(1, '#0b2f7a'); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (let i = 0; i < 4; i++) for (const [w, a] of [[.10, .22], [.035, .55]]) { x.strokeStyle = `rgba(190,246,255,${a + lit * .3})`; x.lineWidth = c * w; x.beginPath(); for (let k = 0; k < 14; k++) { const d = rx * (.10 + k * .074), b = i / 4 * TAU - t * 1.5 + 2.6 * Math.log(1 + k * .5); x[k ? 'lineTo' : 'moveTo'](Math.cos(b) * d, Math.sin(b) * d); } x.stroke(); }
    if (lit > .02) { x.fillStyle = `rgba(255,255,255,${lit * .7})`; x.fillRect(-rx, -rx, rx * 2, rx * 2); } x.restore();
    x.globalCompositeOperation = 'lighter'; const h = x.createRadialGradient(0, 0, rx * .8, 0, 0, rx * 1.9); h.addColorStop(0, `rgba(80,190,255,${.26 + lit * .4})`); h.addColorStop(1, 'rgba(40,120,255,0)'); x.fillStyle = h; x.beginPath(); x.arc(0, 0, rx * 1.9, 0, TAU); x.fill(); x.restore();
  }
  function portal(x, cx, cy, c, lit = 0, t = 0) {
    plinth(x, cx, cy, c, lit); const y = cy - c * .31, g = x.createLinearGradient(cx - c * .3, y - c * .25, cx + c * .3, y + c * .25); g.addColorStop(0, '#fff0c4'); g.addColorStop(.5, '#c4954a'); g.addColorStop(1, '#7d5a24'); portalGlow(x, cx, cy, c, lit, t); x.strokeStyle = g; x.lineWidth = c * .07; x.beginPath(); x.ellipse(cx, y, c * .335, c * .26, 0, 0, TAU); x.stroke();
  }
  function column(x, cx, cy, c) {
    const r = c * .36, h = c * .34; x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(cx + c * .1, cy + c * .12, r * 1.2, r * 1.05, 0, 0, TAU); x.fill();
    x.fillStyle = '#9b9a93'; x.fillRect(cx - r * 1.12, cy - r * 1.02, r * 2.24, r * 2.14); x.fillStyle = '#dddbd2'; x.fillRect(cx - r * 1.12, cy - r * 1.12, r * 2.24, r * 2.14);
    const g = x.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, '#f7f5ee'); g.addColorStop(.45, '#d4d1c6'); g.addColorStop(1, '#77766f'); x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI); x.lineTo(cx - r, cy - h); x.lineTo(cx + r, cy - h); x.lineTo(cx + r, cy); x.fill();
    x.strokeStyle = 'rgba(70,72,72,.35)'; x.lineWidth = c * .02; for (let i = -3; i <= 3; i++) { const u = Math.sin(i / 3.6 * Math.PI / 2) * r; x.beginPath(); x.moveTo(cx + u, cy - h); x.lineTo(cx + u, cy + Math.sqrt(Math.max(0, r * r - u * u))); x.stroke(); }
    const t = x.createLinearGradient(cx - r, cy - h - r, cx + r, cy - h + r); t.addColorStop(0, '#ffffff'); t.addColorStop(1, '#c4c1b6'); x.fillStyle = t; x.beginPath(); x.arc(cx, cy - h, r * 1.06, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(90,92,92,.4)'; x.beginPath(); x.arc(cx, cy - h, r * .74, 0, TAU); x.stroke();
  }
  function lamp(x, cx, cy, c, d, charge) {
    const r = c * .4; x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(cx + c * .05, cy + c * .09, r * 1.05, 0, TAU); x.fill();
    let g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#f6dfa8'); g.addColorStop(.5, '#a97c36'); g.addColorStop(1, '#5a3c16'); x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.save(); x.translate(cx, cy); x.rotate(Math.atan2(d[1], d[0])); x.beginPath(); x.moveTo(r * .55, -r * .5); x.lineTo(r * 1.18, -r * .34); x.lineTo(r * 1.18, r * .34); x.lineTo(r * .55, r * .5); x.fill(); x.fillStyle = '#2a1a0c'; x.fillRect(r * 1.02, -r * .22, r * .18, r * .44); x.restore();
    x.fillStyle = '#1d130b'; x.beginPath(); x.arc(cx, cy, r * .68, 0, TAU); x.fill();
    g = x.createRadialGradient(cx, cy, 0, cx, cy, r * .68); const a = .25 + charge * .75; g.addColorStop(0, `rgba(255,252,238,${a})`); g.addColorStop(.35, `rgba(255,214,140,${a * .9})`); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * .68, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,236,190,.55)'; x.lineWidth = c * .015; x.beginPath(); x.arc(cx, cy, r * .82, 0, TAU); x.stroke();
  }

  // ---------- foes ----------
  const SHOWN = { shield: 'b1', twin: 'b3', sleeve: 'b0', wary: 'b4' }, plates = (e, ang) => e.type === 'twin' ? [ang, ang + Math.PI] : e.type === 'sleeve' ? [ang - Math.PI / 2, ang + Math.PI / 2] : [e.type === 'wary' && e.ga !== undefined ? e.ga : ang];
  const GLASS = [[190, 40, 62], [38, 86, 190], [226, 158, 48], [40, 140, 104], [150, 60, 160], [58, 160, 190], [214, 92, 48], [92, 70, 180]];
  const crackSet = Array.from({ length: 3 }, (_, k) => { const r = seeded(91 + k * 13), l = []; for (let i = 0; i < 7; i++) { let a = i / 7 * TAU + r(), d = .05; const p = [[(r() - .5) * .2, (r() - .5) * .2]]; while (d < 1) { d += .14 + r() * .16; a += (r() - .5) * .7; p.push([Math.cos(a) * d, Math.sin(a) * d]); } l.push(p); } return l; });
  function cracks(x, cx, cy, r, amount, seed) {
    if (amount < .12) return; const set = crackSet[Math.floor(seed * 3) % 3], n = Math.ceil(amount * 7);
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); x.lineWidth = Math.max(.7, Math.min(r * .036, .8 + r * .014));
    for (const [c, o] of [['rgba(20,24,34,.55)', r * .04], ['rgba(255,255,255,.9)', 0]]) { x.strokeStyle = c; x.beginPath(); for (let i = 0; i < n; i++) set[i].forEach((p, k) => x[k ? 'lineTo' : 'moveTo'](cx + p[0] * r + o, cy + p[1] * r + o)); x.stroke(); }
    x.restore();
  }
  function vase(x, cx, cy, c) {
    x.beginPath(); x.moveTo(cx - c * .1, cy - c * .47); x.bezierCurveTo(cx - c * .08, cy - c * .3, cx - c * .3, cy - c * .28, cx - c * .27, cy - c * .05); x.bezierCurveTo(cx - c * .24, cy + c * .14, cx - c * .12, cy + c * .2, cx - c * .12, cy + c * .26);
    x.lineTo(cx + c * .12, cy + c * .26); x.bezierCurveTo(cx + c * .12, cy + c * .2, cx + c * .24, cy + c * .14, cx + c * .27, cy - c * .05); x.bezierCurveTo(cx + c * .3, cy - c * .28, cx + c * .08, cy - c * .3, cx + c * .1, cy - c * .47); x.closePath();
  }
  function bell(x, cx, cy, c) { x.beginPath(); x.moveTo(cx - c * .28, cy + c * .2); x.lineTo(cx - c * .28, cy - c * .16); x.bezierCurveTo(cx - c * .28, cy - c * .5, cx + c * .28, cy - c * .5, cx + c * .28, cy - c * .16); x.lineTo(cx + c * .28, cy + c * .2); x.closePath(); }
  const beadKind = e => ['b0', 'b1', 'b4'][Math.floor(e.seed * 5) % 3]; // never blue or rose: those colours mean something
  // cx, cy is the point on the floor. `ang` is the way it is heading on screen.
  function foe(x, e, cx, cy, c, ang, t, bare) {
    const R = Sim.FOES[e.type].r * c, dmg = 1 - e.hp / e.max, turn = e.s / (Sim.FOES[e.type].r * TAU), boss = Sim.FOES[e.type].boss;
    if (!bare && e.type !== 'window') { x.fillStyle = `rgba(0,0,0,${e.type === 'clear' ? .16 : .36})`; x.beginPath(); x.ellipse(cx + R * .25, cy + R * .35, R * 1.05, R * .8, 0, 0, TAU); x.fill(); }
    const y = cy - (boss ? c * .12 : c * .1);
    switch (e.type) {
      case 'heavy': drawBall(x, 'b1', cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); break;
      case 'bead': case 'small': drawBall(x, beadKind(e), cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); break;
      case 'clear': drawBall(x, 'clear', cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); break;
      case 'azure': case 'ruby': { const rose = e.type === 'ruby', [d, m, l] = rose ? ['110,4,44', '222,30,96', '255,170,200'] : ['8,20,120', '34,92,240', '170,208,255']; if (!bare) { const q = x.createRadialGradient(cx, y, R * .8, cx, y, R * 1.7); q.addColorStop(0, `rgba(${m},.5)`); q.addColorStop(1, `rgba(${m},0)`); x.fillStyle = q; x.beginPath(); x.arc(cx, y, R * 1.7, 0, TAU); x.fill(); } drawBall(x, 'clear', cx, y, R, turn, ang); const g = x.createRadialGradient(cx - R * .3, y - R * .35, R * .05, cx, y, R); g.addColorStop(0, `rgba(${l},.75)`); g.addColorStop(.35, `rgba(${m},.82)`); g.addColorStop(1, `rgba(${d},.94)`); x.fillStyle = g; x.beginPath(); x.arc(cx, y, R * .985, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx - R * .36, y - R * .44, R * .2, R * .12, -.6, 0, TAU); x.fill(); x.strokeStyle = `rgba(${l},.7)`; x.lineWidth = R * .09; x.beginPath(); x.arc(cx, y, R * .82, .35, 1.5); x.stroke(); cracks(x, cx, y, R, dmg, e.seed); break; }
      case 'shield': case 'twin': case 'sleeve': case 'wary': {
        const plate = g => { x.lineCap = 'round'; for (const [s, w] of [['#5a3b16', .13], ['#c08d3e', .09], ['#f3d999', .025]]) { x.strokeStyle = s; x.lineWidth = c * w; x.beginPath(); x.arc(cx, y, R * 1.38, g - .85, g + .85); x.stroke(); } };
        drawBall(x, SHOWN[e.type], cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); plates(e, ang).forEach(plate); break;
      }
      case 'onyx': drawBall(x, 'onyx', cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); break;
      case 'sliver': {
        x.save(); x.translate(cx, y); x.rotate(ang + Math.sin(t * 5 + e.seed * 9) * .08); const L = c * .34, w = c * .13, f = (p, s) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fillStyle = s; x.fill(); };
        f([[L, 0], [L * .2, -w], [-L * .7, -w * .7], [-L, 0]], 'rgba(222,252,250,.95)'); f([[L, 0], [-L, 0], [-L * .7, w * .7], [L * .2, w]], 'rgba(72,160,172,.95)'); f([[L, 0], [L * .2, -w], [-L * .1, 0]], '#ffffff'); f([[L * .2, w], [-L * .1, 0], [-L * .7, w * .7]], 'rgba(140,214,218,.95)');
        x.restore(); cracks(x, cx, y, R, dmg, e.seed); break;
      }
      case 'urn': {
        x.save(); x.translate(cx, cy); x.rotate(bare ? 0 : Math.sin(t * 3 + e.seed * 9) * .05); x.translate(-cx, -cy); const s = c * 1.02; vase(x, cx, cy - c * .06, s); const g = x.createLinearGradient(cx - s * .28, 0, cx + s * .28, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#eceae2'); g.addColorStop(1, '#8c97a4'); x.fillStyle = g; x.fill(); x.save(); x.clip();
        x.strokeStyle = '#2b4c97'; x.lineWidth = s * .035; for (const v of [-.3, .1]) { x.beginPath(); x.ellipse(cx, cy + s * v - c * .06, s * .3, s * .05, 0, 0, Math.PI); x.stroke(); }
        x.lineWidth = s * .022; x.beginPath(); for (let i = -14; i <= 14; i++) x.lineTo(cx + i * s * .022, cy - s * .16 + Math.sin(i * 1.05 + e.seed * 6) * s * .055); x.stroke(); x.restore();
        x.fillStyle = '#c99a45'; x.beginPath(); x.ellipse(cx, cy - s * .53, s * .115, s * .04, 0, 0, TAU); x.fill(); x.fillStyle = '#2a1c14'; x.beginPath(); x.ellipse(cx, cy - s * .535, s * .08, s * .022, 0, 0, TAU); x.fill();
        cracks(x, cx, cy - s * .12, s * .3, dmg, e.seed); x.restore(); break;
      }
      case 'turner': {
        const a = e.va ?? Math.PI / 4, h = c * .46; x.fillStyle = '#5c3a1c'; x.beginPath(); x.ellipse(cx, cy + c * .04, c * .2, c * .14, 0, 0, TAU); x.fill();
        slab(x, cx, cy + c * .02, c * .33, c * .06, a, h, () => '#a5752f', '#f0d391'); const u = Math.cos(a), v = Math.sin(a), k = Math.abs(u) > .1;
        if (k) { const p = [[-1, .06], [1, .06], [1, .9], [-1, .9]].map(([m, n]) => [cx + u * c * .27 * m - Math.sign(u) * v * c * .061, cy + c * .02 + v * c * .27 * m + Math.abs(u) * c * .062 - h * n]); x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fillStyle = silver(x, p[0], p[1]); x.fill(); if (dmg > .12) { x.save(); x.clip(); cracks(x, cx, cy - h * .4, c * .32, dmg, e.seed); x.restore(); } }
        break;
      }
      case 'prism': {
        x.save(); const h = c * .28, a = t * .5 + e.seed * 6, p = [0, 1, 2].map(i => [cx + Math.cos(a + i * TAU / 3) * c * .3, cy + Math.sin(a + i * TAU / 3) * c * .3]);
        for (let i = 0; i < 3; i++) { const q = p[i], w = p[(i + 1) % 3]; if (-(w[0] - q[0]) <= 0) continue; const g = x.createLinearGradient(q[0], q[1], w[0], w[1]);['rgba(255,120,120,.85)', 'rgba(255,224,130,.85)', 'rgba(140,240,180,.85)', 'rgba(130,190,255,.85)', 'rgba(210,140,255,.85)'].forEach((s, k) => g.addColorStop(k / 4, s)); x.fillStyle = g; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(w[0], w[1]); x.lineTo(w[0], w[1] - h); x.lineTo(q[0], q[1] - h); x.fill(); }
        x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1] - h)); x.closePath(); x.fillStyle = 'rgba(240,252,255,.82)'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = c * .025; x.stroke(); x.restore(); cracks(x, cx, cy - h * .6, R, dmg, e.seed); break;
      }
      case 'jar': {
        if (!bare) { x.strokeStyle = `rgba(225,248,248,${.3 + .1 * Math.sin(t * 2)})`; x.fillStyle = 'rgba(210,244,244,.07)'; x.lineWidth = c * .03; x.beginPath(); x.arc(cx, cy, c * 1.3, 0, TAU); x.fill(); x.stroke(); }
        const s = c * 1.1; x.fillStyle = '#6b3f22'; x.beginPath(); x.ellipse(cx, cy + s * .16, s * .31, s * .12, 0, 0, TAU); x.fill(); drawBall(x, beadKind(e), cx, cy + s * .02, c * .12, t * .2, 0);
        bell(x, cx, cy - c * .02, s); const g = x.createLinearGradient(cx - s * .3, 0, cx + s * .3, 0); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.25, 'rgba(210,240,242,.25)'); g.addColorStop(.75, 'rgba(180,226,230,.2)'); g.addColorStop(1, 'rgba(255,255,255,.6)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(245,255,255,.85)'; x.lineWidth = c * .025; x.stroke();
        x.fillStyle = 'rgba(245,255,255,.95)'; x.beginPath(); x.arc(cx, cy - s * .47, s * .055, 0, TAU); x.fill(); cracks(x, cx, cy - s * .12, s * .28, dmg, e.seed); break;
      }
      case 'window': {
        x.fillStyle = 'rgba(0,0,0,.42)'; x.beginPath(); x.arc(cx + c * .12, cy + c * .18, R, 0, TAU); x.fill();
        for (let i = 0; i < 8; i++) {
          const p = e.panes[i], m = e.va0 + i * TAU / 8, a = m - TAU / 16, b = m + TAU / 16; if (p.hp <= 0) continue;
          const [q, u] = [GLASS[i], 1 - p.hp / p.max], g = x.createRadialGradient(cx, cy, R * .2, cx, cy, R); g.addColorStop(0, rgba(q.map(v => mix(v, 255, .55)), .95)); g.addColorStop(1, rgba(q, .95)); x.fillStyle = g; x.strokeStyle = '#1b1a20'; x.lineWidth = c * .05;
          x.beginPath(); x.moveTo(cx + Math.cos(a) * R * .34, cy + Math.sin(a) * R * .34); x.lineTo(cx + Math.cos(a) * R * .8, cy + Math.sin(a) * R * .8); x.quadraticCurveTo(cx + Math.cos(m) * R * 1.22, cy + Math.sin(m) * R * 1.22, cx + Math.cos(b) * R * .8, cy + Math.sin(b) * R * .8); x.lineTo(cx + Math.cos(b) * R * .34, cy + Math.sin(b) * R * .34); x.closePath(); x.fill(); x.stroke();
          x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(cx + Math.cos(m) * R * .68, cy + Math.sin(m) * R * .68, R * .1, 0, TAU); x.fill(); cracks(x, cx + Math.cos(m) * R * .65, cy + Math.sin(m) * R * .65, R * .26, u, (e.seed + i * .37) % 1);
        }
        x.strokeStyle = '#1b1a20'; x.lineWidth = c * .06; x.beginPath(); x.arc(cx, cy, R * .34, 0, TAU); x.stroke(); drawBall(x, 'b3', cx, cy, R * .32, t * .1, t * .3); cracks(x, cx, cy, R * .32, dmg, e.seed); break;
      }
      case 'moon': {
        if (e.layer === 1) mirrorBall(x, cx, y, R * .9, t); else drawBall(x, e.layer ? 'moon2' : 'moon0', cx, y, R * (e.layer ? .78 : 1), turn * .8, ang);
        cracks(x, cx, y, R * (1 - e.layer * .1), dmg, e.seed); break;
      }
    }
    if (e.slow > 0 && !bare) { x.fillStyle = 'rgba(90,140,255,.26)'; x.beginPath(); x.arc(cx, y, R * 1.12, 0, TAU); x.fill(); x.strokeStyle = 'rgba(190,212,255,.7)'; x.lineWidth = c * .02; x.stroke(); }
  }

  // ---------- breaking ----------
  function voronoi(n, R, r) { // convex pieces, smaller towards the middle
    const s = Array.from({ length: n }, () => { const a = r() * TAU, d = Math.pow(r(), .7) * R; return [Math.cos(a) * d, Math.sin(a) * d]; });
    return s.map((p, i) => {
      let poly = [[-R, -R], [R, -R], [R, R], [-R, R]];
      s.forEach((q, j) => {
        if (i === j) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], side = v => (v[0] - mx) * nx + (v[1] - my) * ny, out = [];
        poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b); if (sa <= 0) out.push(a); if (sa * sb < 0) { const t = sa / (sa - sb); out.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } }); poly = out;
      }); return poly;
    }).filter(p => p.length > 2);
  }
  const breakCache = {};
  function shardsOf(key, R, n, draw, want) { // cut a drawing into real pieces of itself, three ways; `want` asks for one of them, otherwise any that is ready will do
    key += '|' + Math.round(R); let v = want; if (v === undefined) { const have = [0, 1, 2].filter(i => breakCache[key + i]); v = have.length ? have[Math.floor(Math.random() * have.length)] : 0; } const k = key + v; if (breakCache[k]) return breakCache[k];
    const S = Math.ceil(R * 2), src = canvas(S, S), sx = src.getContext('2d', { willReadFrequently: true }); draw(sx, R, R); const out = []; // read back from the card once, then cut without it
    for (const poly of voronoi(n, R, seeded(17 + v * 31 + n))) {
      const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; if (w < 2 || h < 2) continue;
      const c = canvas(w + 2, h + 2), x = c.getContext('2d', { willReadFrequently: true }); x.beginPath(); poly.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] - x0 + 1, p[1] - y0 + 1)); x.closePath(); x.save(); x.clip(); x.drawImage(src, -R - x0 + 1, -R - y0 + 1); x.restore();
      x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 1.6; x.stroke();
      const d = x.getImageData(0, 0, c.width, c.height).data; let a = 0; for (let i = 3; i < d.length; i += 16) a += d[i] > 40; if (a * 4 < c.width * c.height * .1) continue;
      out.push({ img: c, x: x0 + w / 2, y: y0 + h / 2, w: c.width, h: c.height });
    }
    return breakCache[k] = out;
  }
  function foeShards(e, c, want) {
    const f = Sim.FOES[e.type], tag = e.type + (e.type === 'bead' || e.type === 'small' ? beadKind(e) : '') + (e.layer || '');
    const dummy = { ...e, hp: 1, max: 1, slow: 0, panes: e.panes && e.panes.map(() => ({ hp: 1, max: 1 })), va0: 0, va: Math.PI / 4 };
    const R = f.boss ? f.r * c * 1.25 : c * .62;
    return shardsOf(tag, R, f.boss ? 54 : e.type === 'sliver' ? 11 : e.type === 'small' ? 8 : e.type === 'heavy' ? 30 : 20, (x, a, b) => Studio.ok ? foeS(x, dummy, a, b + (e.type === 'window' ? 0 : f.boss ? c * .3 : c * .17), c, 0, 0, true) : foe(x, dummy, a, b + (f.boss ? 0 : c * .1), c, 0, 0, true), want);
  }
  const paneShards = (n, c) => shardsOf('pane' + n, c * .4, 13, (x, a, b) => { const g = x.createLinearGradient(0, 0, a * 2, b * 2); g.addColorStop(0, rgba(GLASS[n].map(v => mix(v, 255, .6)), .95)); g.addColorStop(1, rgba(GLASS[n], .95)); x.fillStyle = g; x.beginPath(); x.moveTo(a - c * .2, b + c * .35); x.lineTo(a - c * .33, b - c * .1); x.quadraticCurveTo(a, b - c * .55, a + c * .33, b - c * .1); x.lineTo(a + c * .2, b + c * .35); x.fill(); });

  // ---------- light ----------
  const TINT = [[255, 216, 150], [104, 158, 255], [255, 112, 152], [196, 126, 255]];
  const halo = TINT.map(t => { const c = canvas(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, rgba(t, .85)); g.addColorStop(.14, rgba(t, .5)); g.addColorStop(.4, rgba(t, .15)); g.addColorStop(1, rgba(t, 0)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; });
  const core = TINT.map(t => { const c = canvas(96, 96), x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 34); g.addColorStop(0, '#fff'); g.addColorStop(.42, '#fff'); g.addColorStop(.62, rgba(t.map(v => mix(v, 255, .35)), .95)); g.addColorStop(1, rgba(t, 0)); x.fillStyle = g; x.fillRect(0, 0, 96, 96); const r = seeded(5); x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, l = 24 + r() * 20, b = a + (r() - .5) * .5; x.strokeStyle = rgba(t.map(v => mix(v, 255, .6)), .75); x.lineWidth = 1.6; x.beginPath(); x.moveTo(48 + Math.cos(a) * 17, 48 + Math.sin(a) * 17); x.lineTo(48 + Math.cos(b) * l * .8, 48 + Math.sin(b) * l * .8); x.lineTo(48 + Math.cos(a) * l, 48 + Math.sin(a) * l); x.stroke(); } return c; });

  // afternoon light through tall windows, laid over the whole floor
  function windows(w, h) {
    const c = canvas(w, h), x = c.getContext('2d'); x.filter = `blur(${Math.max(1, w * .006)}px)`; x.transform(1, 0, -.62, 1, h * .5, 0);
    for (let i = 0; i < 3; i++) { const px = w * (.02 + i * .32), pw = w * .19; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,238,204,.95)'); g.addColorStop(1, 'rgba(255,226,180,.25)'); x.fillStyle = g; for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) x.fillRect(px + a * pw * .52, h * (.04 + b * .235), pw * .46, h * .205); }
    return c;
  }
  // the coloured light a piece throws on the floor when an orb goes through it
  const CAST = { mirror: [255, 246, 220], splitter: [120, 232, 232], lens: [255, 232, 170], oneway: [190, 160, 255], cobalt: [70, 120, 255], rose: [255, 80, 130], well: [255, 206, 120], portal: [90, 226, 234] };
  const cast = {}; for (const k in CAST) { const c = canvas(160, 160), x = c.getContext('2d'); x.translate(80, 80); const g = x.createRadialGradient(0, 0, 4, 0, 0, 78); g.addColorStop(0, rgba(CAST[k], .75)); g.addColorStop(.35, rgba(CAST[k], .28)); g.addColorStop(1, rgba(CAST[k], 0)); x.fillStyle = g; x.fillRect(-80, -80, 160, 160); x.globalCompositeOperation = 'lighter'; const r = seeded(k.length * 37); for (let i = 0; i < 16; i++) { const a = r() * TAU, l = 34 + r() * 42, w = .03 + r() * .07, q = x.createRadialGradient(0, 0, 8, 0, 0, l); q.addColorStop(0, rgba(CAST[k], .5)); q.addColorStop(1, rgba(CAST[k], 0)); x.fillStyle = q; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, l, a - w, a + w); x.fill(); } cast[k] = c; }

  // a Portal kind of orb: a white heart in a shell of slow lightning
  const orb = TINT.map((t, q) => { const c = canvas(192, 192), x = c.getContext('2d'), r = seeded(31 + q); let g = x.createRadialGradient(96, 96, 0, 96, 96, 80); g.addColorStop(0, '#fff'); g.addColorStop(.30, '#fff'); g.addColorStop(.46, rgba(t.map(v => mix(v, 255, .45)), .9)); g.addColorStop(.70, rgba(t, .42)); g.addColorStop(.86, rgba(t, .62)); g.addColorStop(.92, rgba(t.map(v => mix(v, 255, .5)), .55)); g.addColorStop(1, rgba(t, 0)); x.fillStyle = g; x.fillRect(0, 0, 192, 192); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (let i = 0; i < 11; i++) { let a = i / 11 * TAU + r() * .5, d = 26; x.strokeStyle = rgba(t.map(v => mix(v, 255, .7)), .5 + r() * .4); x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.moveTo(96 + Math.cos(a) * d, 96 + Math.sin(a) * d); while (d < 70) { d += 7 + r() * 9; a += (r() - .5) * .55; x.lineTo(96 + Math.cos(a) * d, 96 + Math.sin(a) * d); } x.stroke(); } return c; });

  // ---------- the same things, traced in the studio ----------
  const LEAN = .62, unit = b => b.map(v => v / 255); let ground = Studio.FLOOR, road = null;
  const stones = (floor, path) => { if (road !== path) for (const k in breakCache) delete breakCache[k]; ground = floor; road = path; };
  function set(x, k, u, cx, cy, c, tag = '', a = 1) { // stand a traced picture with its foot at cx, cy
    const px = Math.max(8, Math.round(1.25 * c)), im = Studio.keep(k + px + tag, () => Studio.picture(k, px, px, { uSpan: 1.25, uOff: .2, ...u })), ga = x.globalAlpha; x.globalAlpha = ga * a; x.drawImage(im, cx - px / 2, cy - .825 * c, px, px); x.globalAlpha = ga;
  }
  const notch = (a, n = 64, span = TAU) => { const q = Math.round(((a % span) + span) % span / span * n) % n; return [q, q / n * span]; };
  function pieceS(x, type, n, cx, cy, c, o) {
    const th = Math.atan2(n[1], n[0]), flatTurn = type === 'mirror' || type === 'splitter', [q, a] = flatTurn ? notch(th + Math.PI / 2, 32, Math.PI) : type === 'oneway' ? notch(th - Math.PI / 2) : [0, 0], lit = o.lit || 0;
    set(x, type, { uAng: a, ...ground }, cx, cy, c, '|' + q); if (lit > .02) set(x, type, { uAng: a, uLit: 1, ...ground }, cx, cy, c, '|l' + q, Math.min(1, lit));
    if (type === 'well') { const r = c * .3, y = cy - c * .07, held = o.held || 0, g = x.createRadialGradient(cx, y, 0, cx, y, r); g.addColorStop(0, `rgba(${held ? '255,206,120' : '60,150,160'},${.22 + held * .13})`); g.addColorStop(1, 'rgba(20,60,70,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill(); for (let i = 0; i < 3; i++) { const w = i / 3 * TAU - Math.PI / 2 + (o.t || 0) * .8, px = cx + Math.cos(w) * r * .48, py = y + Math.sin(w) * r * .48; if (i < held) { const s = c * .22; x.drawImage(core[0], px - s, py - s, s * 2, s * 2); } else { x.strokeStyle = 'rgba(214,176,104,.75)'; x.lineWidth = Math.max(1, c * .012); x.beginPath(); x.arc(px, py, c * .055, 0, TAU); x.stroke(); } } }
  }
  function lampS(x, cx, cy, c, d, charge) {
    const [q, a] = notch(Math.atan2(d[1], d[0]), 8); set(x, 'lamp', { uAng: a, ...ground }, cx, cy, c, '|' + q);
    const y = cy - c * .13, r = c * .25, g = x.createRadialGradient(cx, y, 0, cx, y, r), k = .18 + charge * .82; g.addColorStop(0, `rgba(255,250,232,${k})`); g.addColorStop(.35, `rgba(255,206,122,${k * .85})`); g.addColorStop(1, 'rgba(120,52,14,.35)'); x.fillStyle = g; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(cx - r * .3, y - r * .42, r * .42, r * .22, -.5, 0, TAU); x.fill();
  }
  const portalS = (x, cx, cy, c, lit = 0, t = 0) => { set(x, 'portal', ground, cx, cy, c); portalGlow(x, cx, cy, c, lit, t); };
  const columnS = (x, cx, cy, c) => set(x, 'column', ground, cx, cy, c * .88);
  const ROLL = 28, CLEAR = { bead: 1, clear: 1 };
  function ballS(x, kind, cx, cy, r, turn, ang) {
    const b = kind[0] === 'b', k = b ? 'bead' : kind, px = Math.max(8, Math.ceil(r * 2.04 / 6) * 6), f = ((Math.floor(turn * ROLL) % ROLL) + ROLL) % ROLL, col = b ? BEADS[+kind[1]].map(unit) : [[.7, .8, .8], [1, 1, 1]], d = r * 2.04, solid = CLEAR[k] ? 0 : 1;
    const im = Studio.keep(kind + px + '|' + f, () => Studio.picture(k, px, px, { uSpan: 2.04, uRoll: -f / ROLL * TAU, uC1: col[0], uC2: col[1], uK: 0, ...road, ...(k === 'moon1' ? { uF1: [.20, .25, .30], uF2: [.42, .48, .54] } : {}) })), gl = Studio.keep('gloss' + px + (solid || kind), () => Studio.picture('gloss', px, px, { uSpan: 2.04, uK: solid, uC1: col[0], ...road }));
    x.save(); x.translate(cx, cy); if (kind !== 'moon1') x.rotate(ang); x.drawImage(im, -d / 2, -d / 2, d, d); x.restore(); if (kind !== 'moon1') x.drawImage(gl, cx - d / 2, cy - d / 2, d, d);
  }
  function foeS(x, e, cx, cy, c, ang, t, bare) {
    const f = Sim.FOES[e.type], R = f.r * c, dmg = 1 - e.hp / e.max, turn = e.s / (f.r * TAU), y = cy - (f.boss ? c * .3 : R * LEAN), roll = e.type === 'moon' ? ['moon0', 'moon1', 'moon2'][e.layer || 0] : { bead: beadKind(e), small: beadKind(e), heavy: 'b1', clear: 'clear', onyx: 'onyx' }[e.type];
    if (roll) {
      const r = e.type === 'moon' ? R * [1, .9, .78][e.layer || 0] : R; if (!bare && !f.boss) { x.save(); x.globalAlpha *= .17; ballS(x, roll, cx, y + r * 1.7, r * .98, -turn, ang); x.restore(); } // seen upside down in the polish
      ballS(x, roll, cx, y, r, turn, ang); cracks(x, cx, y, r, dmg, e.seed);
    } else switch (e.type) {
      case 'azure': case 'ruby': { const rose = e.type === 'ruby', [d, m, l] = rose ? ['110,4,44', '222,30,96', '255,170,200'] : ['8,20,120', '34,92,240', '170,208,255']; if (!bare) { const q = x.createRadialGradient(cx, y, R * .8, cx, y, R * 1.7); q.addColorStop(0, `rgba(${m},.5)`); q.addColorStop(1, `rgba(${m},0)`); x.fillStyle = q; x.beginPath(); x.arc(cx, y, R * 1.7, 0, TAU); x.fill(); } ballS(x, 'clear', cx, y, R, turn, ang); const g = x.createRadialGradient(cx - R * .3, y - R * .35, R * .05, cx, y, R); g.addColorStop(0, `rgba(${l},.75)`); g.addColorStop(.35, `rgba(${m},.82)`); g.addColorStop(1, `rgba(${d},.94)`); x.fillStyle = g; x.beginPath(); x.arc(cx, y, R * .985, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(cx - R * .36, y - R * .44, R * .2, R * .12, -.6, 0, TAU); x.fill(); x.strokeStyle = `rgba(${l},.7)`; x.lineWidth = R * .09; x.beginPath(); x.arc(cx, y, R * .82, .35, 1.5); x.stroke(); cracks(x, cx, y, R, dmg, e.seed); break; }
      case 'sliver': { const [q, a] = notch(ang + Math.sin(t * 5 + e.seed * 9) * .1, 48); set(x, 'sliver', { uAng: a, ...road }, cx, cy, c, '|' + q); cracks(x, cx, cy - c * .08, R, dmg, e.seed); break; }
      case 'urn': x.save(); x.translate(cx, cy); x.rotate(bare ? 0 : Math.sin(t * 3 + e.seed * 9) * .045); set(x, 'urn', road, 0, 0, c * 1.08); cracks(x, 0, -c * .2, c * .28, dmg, e.seed); x.restore(); break;
      case 'turner': { const [q, a] = notch(e.va ?? Math.PI / 4); set(x, 'turner', { uAng: a, ...road }, cx, cy, c * 1.04, '|' + q); if (dmg > .12) cracks(x, cx, cy - c * .25, c * .2, dmg, e.seed); break; }
      case 'shield': case 'twin': case 'sleeve': case 'wary': { // a marble behind a curved bronze shield, or between two
        const plate = g => { const [q, a] = notch(g, 28); set(x, 'shield', { uAng: a, ...road }, cx, cy, c, '|' + q); }, sides = plates(e, ang), back = g => Math.sin(g) < -.01;
        sides.filter(back).forEach(plate); ballS(x, SHOWN[e.type], cx, y, R, turn, ang); cracks(x, cx, y, R, dmg, e.seed); sides.filter(g => !back(g)).forEach(plate); break;
      }
      case 'prism': { const [q, a] = notch(t * .5 + e.seed * 6, 60); set(x, 'prism', { uAng: a, ...road }, cx, cy, c * 1.05, '|' + q); cracks(x, cx, cy - c * .1, R, dmg, e.seed); break; }
      case 'jar': {
        if (!bare) { const g = x.createRadialGradient(cx, cy, c * .7, cx, cy, c * 1.3); g.addColorStop(0, 'rgba(200,244,244,0)'); g.addColorStop(.9, `rgba(200,244,244,${.13 + .05 * Math.sin(t * 2)})`); g.addColorStop(.97, 'rgba(230,252,252,.42)'); g.addColorStop(1, 'rgba(230,252,252,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, c * 1.3, 0, TAU); x.fill(); }
        set(x, 'jarfoot', road, cx, cy, c * 1.08); ballS(x, beadKind(e), cx, cy - c * .15, c * .15, t * .2, .4); set(x, 'dome', road, cx, cy, c * 1.08); cracks(x, cx, cy - c * .3, c * .28, dmg, e.seed); break;
      }
      case 'window': {
        const s = e.vs || 1, d = R * 2.16, px = Math.round(Math.min(d, 420)), u = { uSpan: 2.16, uAng: e.va0, uK: s, uHp: e.panes.map(p => Math.max(0, p.hp / p.max)), ...road }; Studio.live(x, 'window', px, u, cx - d / 2, cy - d / 2, d);
        e.panes.forEach((p, i) => { if (p.hp <= 0) return; const m = e.va0 + s * i * TAU / 8; cracks(x, cx + Math.cos(m) * R * .68, cy + Math.sin(m) * R * .68, R * .27, 1 - p.hp / p.max, (e.seed + i * .37) % 1); });
        ballS(x, 'b3', cx, cy, R * .3, t * .1, t * .3); cracks(x, cx, cy, R * .3, dmg, e.seed); break;
      }
    }
    if (e.slow > 0 && !bare) { const g = x.createRadialGradient(cx, y, R * .3, cx, y, R * 1.35); g.addColorStop(0, 'rgba(110,160,255,.10)'); g.addColorStop(.72, 'rgba(110,160,255,.42)'); g.addColorStop(1, 'rgba(110,160,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, y, R * 1.35, 0, TAU); x.fill(); }
  }
  const either = (a, b) => (...v) => Studio.ok ? a(...v) : b(...v);

  return { stones, orb, CAST, windows, cast, TAU, clamp, mix, canvas, seeded, rgba, marble, STONE, piece: (x, t, n, cx, cy, c, o = {}) => Studio.ok ? pieceS(x, t, n, cx, cy, c, o) : piece(x, t, n, cx, cy, c, o), column: either(columnS, column), portal: either(portalS, portal), lamp: either(lampS, lamp), foe: either(foeS, foe), foeShards, paneShards, TINT, halo, core, drawBall };
})();
