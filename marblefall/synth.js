// Slow light: the raw sounds, worked out sample by sample. Glass, stone and water are modelled as
// many small ringing modes, the way struck objects really sound. No recordings, no Web Audio here,
// so test/listen.js can measure them in node.
const Synth = (() => {
  const TAU = Math.PI * 2;
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const stereo = (sr, dur) => { const n = Math.ceil(sr * dur); return { sr, n, L: new Float32Array(n), R: new Float32Array(n) }; };

  // One ringing mode: a sine that dies away. t60 is how long it takes to fade by 60 dB.
  function mode(b, at, f, amp, t60, pan = 0, soft = 0) {
    if (f > b.sr * .45 || amp === 0) return;
    const w = TAU * f / b.sr, r = Math.pow(.001, 1 / (t60 * b.sr)), k = 2 * r * Math.cos(w), r2 = r * r, gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
    let i = Math.floor(at * b.sr), y1 = 0, y0 = amp * Math.sin(w); const end = Math.min(b.n, i + Math.ceil(t60 * 1.25 * b.sr)), a = soft * b.sr; let n = 0;
    for (; i < end; i++, n++) { const e = n < a ? n / a : 1; b.L[i] += y0 * gl * e; b.R[i] += y0 * gr * e; const y = k * y0 - r2 * y1; y1 = y0; y0 = y; }
  }
  // A puff of filtered noise with a sharp start.
  function burst(b, at, dur, amp, lo, hi, rnd, pan = 0, curve = 5) {
    const s = Math.floor(at * b.sr), n = Math.min(b.n - s, Math.floor(dur * b.sr)), al = 1 - Math.exp(-TAU * hi / b.sr), ah = 1 - Math.exp(-TAU * lo / b.sr), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4); let l = 0, h = 0, l2 = 0;
    for (let i = 0; i < n; i++) { l += (rnd() * 2 - 1 - l) * al; l2 += (l - l2) * al; h += (l2 - h) * ah; const v = (l2 - h) * amp * Math.exp(-curve * i / n) * Math.min(1, i / 12) * (1 - i / n); b.L[s + i] += v * gl; b.R[s + i] += v * gr; }
  }
  function finish(b, peak) {
    let m = 0; for (let i = 0; i < b.n; i++) m = Math.max(m, Math.abs(b.L[i]), Math.abs(b.R[i])); const g = m ? peak / m : 0, tail = Math.min(b.n, Math.floor(b.sr * .05));
    for (let i = 0; i < b.n; i++) { const e = i > b.n - tail ? (b.n - i) / tail : 1; b.L[i] *= g * e; b.R[i] *= g * e; } return b;
  }

  // ---------- things breaking ----------
  // body: ringing of the whole thing as it goes. crack: noise. bits: pieces landing and skipping on marble.
  const BREAK = {
    bead:   { dur: 1.7, body: [9, 1500, 7800, .05, .34], crack: [.055, 2200, 11000, .95], thud: [210, .16, .3], bits: [15, .85, 3000, 10500, .16] },
    sliver: { dur: 1.2, body: [7, 2300, 8200, .05, .26], crack: [.03, 2600, 10000, .7], thud: [320, .07, .3], bits: [9, .6, 3300, 9500, .13] },
    urn:    { dur: 1.7, body: [12, 520, 3400, .035, .15], crack: [.08, 700, 5200, 1.1], thud: [128, .22, .75], bits: [17, .9, 1500, 5600, .075] },
    onyx:   { dur: 1.7, body: [10, 300, 2400, .04, .17], crack: [.07, 500, 4200, 1], thud: [82, .34, 1.1], bits: [14, .8, 1200, 5200, .08] },
    turner: { dur: 2.2, body: [16, 1300, 9000, .12, .72], crack: [.075, 1800, 12000, 1], thud: [165, .18, .4], bits: [24, 1.2, 2800, 11500, .22] },
    prism:  { dur: 2, body: [12, 1800, 9600, .1, .6], crack: [.05, 2500, 12000, .9], thud: [190, .14, .3], bits: [18, 1, 3300, 11000, .2] },
    jar:    { dur: 2.4, body: [9, 1050, 6400, .3, 1.25], crack: [.09, 1500, 11000, 1], thud: [150, .2, .45], bits: [27, 1.4, 2500, 10500, .2] },
    clear:  { dur: 1.6, body: [8, 1700, 6800, .2, .85], crack: [.035, 2400, 9500, .4], thud: [260, .08, .25], bits: [11, .8, 3000, 9000, .2] },
    pane:   { dur: 3, body: [18, 900, 9000, .12, .9], crack: [.14, 1200, 12000, 1.2], thud: [98, .45, 1.1], bits: [40, 1.9, 2200, 10500, .2] },
    boss:   { dur: 5, body: [30, 240, 8000, .12, 1.5], crack: [.34, 500, 11000, 1.3], thud: [46, 1.5, 2.6], bits: [100, 3.6, 1400, 10500, .22] },
  };
  function shatter(kind, sr, seed) {
    const k = BREAK[kind], r = seeded(seed * 7919 + kind.length * 131), b = stereo(sr, k.dur);
    burst(b, 0, .004, 2.2, 1500, 14000, r, 0, 2); burst(b, .001, k.crack[0], k.crack[3] * 2.4, k.crack[1], k.crack[2], r, -.25); burst(b, .003, k.crack[0] * 1.4, k.crack[3] * 1.9, k.crack[1], k.crack[2], r, .25);
    burst(b, .012 + r() * .02, k.crack[0] * 2.4, k.crack[3] * .9, k.crack[1] * 1.5, k.crack[2], r, (r() - .5));
    const [n, lo, hi, t0, t1] = k.body; for (let i = 0; i < n; i++) { const u = (i + r() * .8) / n, f = lo * Math.pow(hi / lo, u); mode(b, r() * .012, f, (.34 - .2 * u) * (.5 + r() * .7), t0 + (t1 - t0) * r() * (1 - u * .55), (r() - .5) * 1.1); }
    if (k.thud) { mode(b, 0, k.thud[0], k.thud[2] * .2, k.thud[1] * 2, 0, .002); mode(b, 0, k.thud[0] * 1.59, k.thud[2] * .09, k.thud[1], 0, .002); }
    const [m, span, bl, bh, bt] = k.bits;
    for (let i = 0; i < m; i++) { // each bit lands, then skips a few times, quicker and quieter
      let t = .035 + Math.pow(r(), 1.5) * span, gap = .05 + r() * .09, a = .3 * Math.pow(1 - t / (span + .4), 1.4) * (.35 + r() * .8); const f = bl * Math.pow(bh / bl, r()), p = (r() - .5) * 1.7, hops = 1 + Math.floor(r() * 3.6);
      for (let h = 0; h < hops && t < k.dur - .1; h++) { const d = 1 + (r() - .5) * .05, tt = bt * (.4 + r()) * Math.pow(3500 / f, .35); mode(b, t, f * d, a, tt, p); mode(b, t, f * d * 1.53, a * .45, tt * .6, p); mode(b, t, f * d * 2.31, a * .22, tt * .35, p); burst(b, t, .003, a * .5, 3000, 14000, r, p, 2); t += gap; gap *= .6; a *= .5; }
    }
    return finish(b, kind === 'boss' ? .95 : .85);
  }

  // ---------- notes ----------
  // Each piece on the board has its own voice.
  const VOICE = {
    glass:  { parts: [[1, 1, 2.9], [1.0016, .5, 2.6], [2.01, .1, 1.5], [2.76, .27, .95], [4.07, .07, .6], [5.42, .11, .34], [8.93, .035, .14]], knock: .16 },
    half:   { parts: [[1, .8, 2.6], [1.5, .42, 2.3], [2.76, .2, .8], [4.14, .1, .5], [5.42, .07, .3]], knock: .14 },
    lens:   { parts: [[1, .7, 3.4], [2, .55, 3.1], [2.004, .3, 2.9], [3.01, .16, 2], [4.02, .1, 1.2], [6.05, .04, .5]], knock: .03, soft: .012 },
    felt:   { parts: [[1, 1, 1.7], [1.001, .3, 1.5], [3.93, .16, .32], [9.6, .03, .07]], knock: .1 },
    rose:   { parts: [[1, 1, 2.5], [1.0035, .7, 2.4], [2.003, .2, 1.4], [3.01, .09, .8], [5.4, .04, .25]], knock: .05, soft: .006 },
    hush:   { parts: [[1, 1, 1.1], [2.76, .3, .28], [5.42, .1, .1]], knock: .2 },
    bowl:   { parts: [[1, 1, 6], [1.0045, .75, 5.8], [2.71, .36, 3.4], [2.722, .26, 3.2], [5.15, .13, 1.6], [8.12, .05, .8]], knock: .05, soft: .008 },
  };
  function note(name, midi, sr) {
    const v = VOICE[name], f = 440 * Math.pow(2, (midi - 69) / 12), scale = Math.pow(440 / f, .38), dur = Math.min(6.5, Math.max(...v.parts.map(p => p[2])) * scale * 1.05), b = stereo(sr, dur), r = seeded(midi * 31 + name.length);
    v.parts.forEach(([q, a, t], i) => mode(b, 0, f * q, a, t * scale, (i % 2 ? .22 : -.22) * (i ? 1 : .3), v.soft || .0012)); burst(b, 0, .006, v.knock, 1800, 9000, r, 0, 3); return finish(b, .7);
  }

  // ---------- hands on stone, water, rolling ----------
  function clack(sr, seed) { const b = stereo(sr, .5), r = seeded(seed * 911); for (const [t, a] of [[0, 1], [.021 + r() * .01, .34], [.036 + r() * .012, .14]]) { burst(b, t, .004, a * .8, 900, 8000, r, 0, 2); [168, 415, 930, 1610, 2480, 3720].forEach((f, i) => mode(b, t, f * (1 + (r() - .5) * .06), a * [.9, .7, .5, .34, .2, .12][i], [.13, .075, .06, .045, .035, .025][i], (r() - .5) * .4)); } return finish(b, .8); }
  function tick(sr, seed) { const b = stereo(sr, .4), r = seeded(seed * 577); burst(b, 0, .03, .25, 2600, 9000, r, 0, 2); [2350, 3480, 5210, 7100].forEach((f, i) => mode(b, .016, f * (1 + (r() - .5) * .05), [.5, .36, .2, .1][i], [.12, .09, .06, .04][i], (r() - .5) * .5)); mode(b, .016, 640, .3, .05); return finish(b, .6); }
  function plop(sr) { // something falling into still water
    const b = stereo(sr, 1.6), r = seeded(77); for (const [t0, f0, f1, d, a, p] of [[0, 210, 520, .2, 1, -.1], [.09, 380, 940, .13, .45, .3], [.19, 520, 1300, .1, .25, -.4], [.33, 440, 1050, .1, .14, .2]]) { let ph = 0; const s = Math.floor(t0 * sr), n = Math.floor(d * 2.4 * sr); for (let i = 0; i < n && s + i < b.n; i++) { const t = i / sr; ph += TAU * (f0 + (f1 - f0) * (1 - Math.exp(-t / (d * .6)))) / sr; const v = Math.sin(ph) * a * Math.min(1, i / 60) * Math.exp(-t / (d * .42)); b.L[s + i] += v * (1 - p) * .7; b.R[s + i] += v * (1 + p) * .7; } }
    burst(b, 0, .5, .2, 300, 2600, r, 0, 4); mode(b, 0, 73.4, .9, 1.4, 0, .01); mode(b, 0, 110, .3, 1.1, 0, .01); return finish(b, .85);
  }
  function whoom(sr) { const b = stereo(sr, .9), r = seeded(5); let ph = 0, l = 0, h = 0; for (let i = 0; i < b.n; i++) { const t = i / sr, e = Math.min(1, t / .03) * Math.exp(-t / .16); ph += TAU * (74 + 62 * (1 - Math.exp(-t / .06))) / sr; l += (r() * 2 - 1 - l) * (.03 + .16 * Math.exp(-t / .07)); h += (l - h) * .02; const v = Math.sin(ph) * e * .8 + (l - h) * Math.min(1, t / .02) * Math.exp(-t / .1) * .9; b.L[i] = v; b.R[i] = v; } return finish(b, .8); }
  function rolling(sr) { // marbles rolling over laid stone; loops without a seam
    const D = 6, X = 1, raw = stereo(sr, D + X), r = seeded(1213); for (const ch of ['L', 'R']) { let a = 0, b2 = 0, c = 0, m = 0; const w = r() * 9; for (let i = 0; i < raw.n; i++) { const t = i / sr; a += (r() * 2 - 1 - a) * .11; b2 += (a - b2) * .11; c += (b2 - c) * .012; m += (r() - m) * .0006; raw[ch][i] = (b2 - c) * (.55 + .45 * Math.sin(t * 7.3 + w) * Math.sin(t * 1.7 + w * 2)) * (.4 + m * 1.6); } }
    for (let i = 0; i < 26; i++) { const t = r() * D, p = (r() - .5) * 1.4, a = .02 + r() * .03; mode(raw, t, 900 + r() * 900, a, .03, p); mode(raw, t, 2300 + r() * 1800, a * .6, .025, p); }
    const b = stereo(sr, D), x = Math.floor(X * sr); for (const ch of ['L', 'R']) for (let i = 0; i < b.n; i++) { const u = i / x; b[ch][i] = i < x ? raw[ch][i] * Math.sqrt(u) + raw[ch][b.n + i] * Math.sqrt(1 - u) : raw[ch][i]; }
    let m = 0; for (let i = 0; i < b.n; i++) m = Math.max(m, Math.abs(b.L[i]), Math.abs(b.R[i])); for (let i = 0; i < b.n; i++) { b.L[i] *= .6 / m; b.R[i] *= .6 / m; } return b;
  }
  function hall(sr) { // a tall marble room: a few clear early echoes, then a long, darkening tail
    const b = stereo(sr, 4.6), r = seeded(909), taps = [[.013, .5], [.019, .42], [.029, .4], [.037, .3], [.047, .3], [.061, .24], [.079, .2]];
    for (const [ch, off] of [['L', 0], ['R', .0031]]) {
      let l1 = 0, l2 = 0, h = 0; for (let i = Math.floor(.022 * sr); i < b.n; i++) { const t = i / sr, bright = .07 + .4 * Math.exp(-t / .7), w = r() * 2 - 1; l1 += (w - l1) * bright; l2 += (l1 - l2) * Math.min(1, bright * 1.6); h += (l2 - h) * .018; b[ch][i] = (l2 - h) * Math.pow(.001, t / 4.1) * Math.min(1, (t - .022) / .05) * (1 / Math.sqrt(bright)) * .5; }
      for (const [t, a] of taps) b[ch][Math.floor((t + off * (1 + r())) * sr)] += a * .9;
    }
    let e = 0; for (let i = 0; i < b.n; i++) e += b.L[i] * b.L[i] + b.R[i] * b.R[i]; const g = 1 / Math.sqrt(e / 2); for (let i = 0; i < b.n; i++) { b.L[i] *= g; b.R[i] *= g; } return b;
  }
  return { BREAK, VOICE, shatter, note, clack, tick, plop, whoom, rolling, hall };
})();
if (typeof module !== 'undefined') module.exports = Synth;
