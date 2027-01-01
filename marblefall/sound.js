// Slow light: the band. The lamps keep time: one pulse of a lamp is one bar, and an orb crosses ten tiles in that bar,
// so every piece it meets lands on the beat and the layout plays its own tune over the chords.
const Sound = (() => {
  const BAR = 1.6, STEP = .16, TIMBRE = { mirror: 'glass', splitter: 'half', lens: 'lens', cobalt: 'felt', rose: 'rose', oneway: 'hush', sorter: 'glass', cannon: 'bowl', well: 'bowl' };
  // Chords as notes in midi numbers, lowest first. The first is the bass.
  const SONGS = [
    [[38, 57, 62, 64, 66, 69, 73], [35, 57, 59, 62, 64, 66, 69], [31, 55, 59, 62, 66, 69, 71], [33, 57, 59, 62, 64, 69, 71], [30, 57, 59, 61, 64, 66, 71], [31, 55, 57, 62, 64, 66, 71]],
    [[33, 55, 57, 60, 64, 66, 71], [38, 54, 57, 60, 64, 69, 71], [36, 55, 59, 62, 64, 67, 71], [31, 55, 57, 62, 66, 69, 71], [28, 55, 59, 62, 64, 66, 71], [38, 57, 60, 62, 66, 69, 73 - 1]],
    [[38, 53, 57, 60, 62, 64, 69], [34, 53, 57, 60, 62, 65, 69], [31, 55, 58, 62, 65, 69, 70], [36, 55, 58, 60, 62, 67, 70], [29, 53, 57, 60, 64, 67, 69], [33, 55, 57, 60, 62, 64, 69]],
  ];
  // for the deep halls: D minor, with the flat second leaning on it
  const DARK = [[38, 57, 62, 65, 69, 74, 77], [34, 58, 62, 65, 70, 74, 77], [31, 55, 58, 62, 67, 70, 74], [39, 55, 58, 63, 67, 70, 75], [33, 57, 61, 64, 69, 73, 76], [38, 57, 62, 65, 69, 74, 77], [36, 55, 60, 63, 67, 72, 75], [33, 57, 61, 64, 67, 73, 76]];
  // Every hall has a song of its own: its chords, a short tune and what plays it, a pulse underneath, and how the drums go.
  // Chords are written as names. A tune is [step, note of the chord] over four bars of ten steps; a pulse is the same over one bar.
  const HALLS = {
    first: ['Dadd9 Bm7 Gadd9 Asus D Bm7 Em7 A', 'glass', [[0, 5], [4, 6], [8, 7], [14, 9], [22, 8], [26, 7]], [[0, 0], [6, 2]], ''],
    weave: ['G F Cadd9 G Em7 F Am7 D', 'half', [[0, 5], [2, 7], [4, 6], [6, 8], [8, 7], [10, 9], [20, 8], [22, 6], [24, 7], [26, 5]], [[0, 0], [3, 2], [5, 1], [8, 3]], 'roll'],
    spires: ['Eadd9 F#m7 C#m7 Aadd9 E B', 'lens', [[0, 10], [10, 5], [16, 11], [26, 6]], [[0, 0], [5, 3]], 'slow'],
    glass: ['F Dm7 Bbadd9 Csus F Am7 Bb C', 'rose', [[0, 7], [5, 6], [10, 5], [15, 6], [20, 8]], [[0, 0]], 'slow', 1.5],
    vigil: ['Am9 FM7 Dm9 Esus Am E', 'hush', [[0, 9], [12, 8], [24, 7]], [[0, 0]], 'slow'],
    hourglass: ['D Eb Cm D Gm Eb', 'half', [[0, 7], [2, 8], [4, 7], [10, 6], [12, 7], [14, 5], [20, 4]], [[0, 0], [2.5, 3], [5, 1], [7.5, 3]], ''],
    sleepers: ['EbM7 Cm7 AbM7 Bbsus Gm7 AbM7', 'lens', [[0, 7], [6, 6], [9, 5], [15, 7], [21, 6], [24, 4]], [[0, 0], [6, 2]], ''],
    bridge: null,
    crumble: ['Bm G Em F#sus Bm F#', 'glass', [[0, 11], [3, 10], [6, 8], [9, 7], [12, 6], [15, 4]], [[0, 0], [7, 1]], 'roll'],
    beacon: ['Am G D Am C G Em Am', 'rose', [[0, 5], [3, 7], [5, 8], [10, 7], [13, 6], [20, 5], [23, 6], [25, 4]], [[0, 0], [5, 2], [7.5, 1]], 'roll'],
    lamps: ['AbM7 Fm9 Dbadd9 Ebsus Cm7 Fm9 Bbm7 Eb', 'glass', [[0, 8], [4, 7], [7, 9], [10, 6], [17, 5], [20, 7], [27, 8]], [[0, 0], [4, 2], [7, 1]], 'slow', 1.3],
    halves: ['Eadd9 Em7 Cadd9 C#m7 A Am7 Bsus B', 'lens', [[0, 5], [3, 7], [6, 9], [10, 9], [13, 7], [16, 5], [20, 8]], [[0, 0], [5, 2], [7, 1]], ''],
    palace: ['EM7 C#m7 AM7 F#m7 Bsus E', 'glass', [[0, 4], [3, 6], [6, 8], [9, 10], [20, 10], [23, 8], [26, 6], [29, 4]], [[0, 0], [5, 4]], 'slow'],
    rings: ['Dadd9 Em7 Gadd9 Asus Bm7 Gadd9', 'bowl', [[0, 4], [4, 6], [6, 7], [16, 6], [20, 8]], [[0, 0], [4, 2], [7, 3]], ''],
    tower: ['Gm Adim Bb Cm D Eb F D', 'half', [[0, 4], [5, 5], [10, 6], [15, 7], [20, 8], [25, 9]], [[0, 0], [2.5, 1], [5, 2], [7.5, 3]], 'march'],
    breach: ['Cm Ab Fm G Cm Bb Ab G', 'bowl', [[0, 5], [2, 5], [4, 5], [6, 7], [16, 6], [20, 5]], [[0, 0], [4, 0], [5, 1]], 'march'],
    floors: ['Bbadd9 Gm7 Ebadd9 Fsus Dm7 Eb', 'half', [[0, 4], [5, 9], [10, 5], [15, 10], [20, 6], [25, 8]], [[0, 0], [5, 3]], ''],
    harbour: ['Dm7 G Cadd9 G Dm7 Am7 Bb C', 'rose', [[0, 6], [4, 7], [7, 6], [10, 5], [17, 4], [20, 7]], [[0, 0], [3, 1], [6, 2], [8, 1]], 'roll'],
    foundry: ['Em F Em Dm G F Em Bsus', 'bowl', [[0, 4], [5, 5], [10, 4], [20, 3], [25, 4]], [[0, 0], [5, 0], [7.5, 1]], 'anvil'],
    tide: ['F#m D E F#m D E A B', 'lens', [[0, 4], [4, 5], [8, 6], [12, 7], [20, 6], [24, 8]], [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2]], 'roll'],
    pass: ['C#m A E Bsus F#m C#m', 'hush', [[0, 8], [10, 7], [15, 5], [25, 6]], [[0, 0], [5, 0]], 'march'],
    pinwheel: ['Dm Fm Abm Bm', 'glass', [[0, 5], [3, 6], [6, 7], [9, 5], [12, 6], [15, 7], [20, 9]], [[0, 0], [2.5, 2], [5, 1], [7.5, 2]], ''],
    rampart: ['Bbm Gb Ebm F Bbm Ab Gb F', 'bowl', [[0, 4], [5, 5], [8, 6], [10, 7], [20, 6], [25, 5]], [[0, 0], [4, 0], [5, 1], [9, 0]], 'march', 1.3],
    relay: ['Gm7 C Fadd9 Bb Eb Dsus', 'half', [[0, 4], [3, 6], [6, 9], [20, 9], [23, 6], [26, 4]], [[0, 0], [3, 1], [6, 2]], 'roll'],
    giants: ['Dm Bb Gm A Dm F C A', 'bowl', [[0, 3], [6, 4], [10, 5], [16, 6], [22, 5], [28, 4]], [[0, 0], [3, 0], [6, 1], [10, 0]], 'march', 1.5],
    eclipse: ['C Fm Ab G Cm Fm Db G', 'rose', [[0, 9], [6, 8], [10, 6], [20, 5], [26, 6]], [[0, 0], [5, 1]], 'slow', 1.3],
    eye: ['C#m Am Fm C#m D A G#sus G#', 'bowl', [[0, 4], [8, 5], [10, 4], [20, 7], [28, 6]], [[0, 0], [7, 0]], 'march', 1.6],
    last: ['Dm Bb F C Gm Dm Eb A', 'bowl', [[0, 5], [3, 6], [5, 7], [8, 9], [10, 8], [15, 7], [20, 9], [23, 10], [25, 11], [30, 9]], [[0, 0], [2.5, 2], [5, 0], [7.5, 3]], 'march', 1.2],
  };
  const KINDS = { '': [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 2, 3, 7, 10], add9: [0, 2, 4, 7], sus: [0, 5, 7], dim: [0, 3, 6] };
  const spell = c => { const [, l, a, k] = /^([A-G])([#b]?)(.*)$/.exec(c), r = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[l] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + 12) % 12, has = KINDS[k].map(q => (r + q) % 12), out = [28 + (r + 8) % 12]; for (let m = 55; out.length < 7; m++) if (has.includes(m % 12)) out.push(m); return out; };
  let hall = null; const songOf = {};
  const smp = {}, FILES = ['organ_36', 'organ_42', 'organ_48', 'organ_54', 'organ_60', 'organ_66', 'organ_72', 'pedal_24', 'pedal_30', 'bell_50', 'bell_60', 'gong', 'drum', 'drum2', 'swell', 'anvil']; let deepOn = false, asked = false;
  let ac, bus = {}, buf = {}, on = true, vol = { music: .8, fx: .9 }, song = SONGS[0], chord = SONGS[0][0], step = 0, chordAt = -99, bars = 0, when = null, mood = {}, roll, live = 0, lastAt = {}, lead = 9, key = 0, built = false;
  const T = () => when === null ? ac.currentTime : when, ok = () => on && built && (when !== null || ac.state === 'running');
  const toBuffer = b => { const q = ac.createBuffer(2, b.n, b.sr); q.copyToChannel(b.L, 0); q.copyToChannel(b.R, 1); return q; };
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };

  function build(ctx) {
    ac = ctx; const sr = ac.sampleRate;
    const limit = ac.createDynamicsCompressor(); limit.threshold.value = -5; limit.knee.value = 4; limit.ratio.value = 14; limit.attack.value = .002; limit.release.value = .16; limit.connect(ac.destination);
    const glue = ac.createDynamicsCompressor(); glue.threshold.value = -22; glue.knee.value = 18; glue.ratio.value = 2; glue.attack.value = .03; glue.release.value = .3; glue.connect(limit);
    bus.master = gain(1.12, glue); bus.music = gain(vol.music, bus.master); const air = ac.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 1800; air.gain.value = 4; const low = ac.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 150; low.gain.value = -7; air.connect(low); low.connect(bus.music); bus.duck = gain(1, air); bus.fx = gain(vol.fx, bus.master);
    const hall = ac.createConvolver(); hall.normalize = false; hall.buffer = toBuffer(Synth.hall(sr)); const back = gain(.5, bus.master); hall.connect(back); bus.hall = hall;
    bus.roomM = gain(.62 * vol.music, hall); bus.roomF = gain(.42 * vol.fx, hall); const md = gain(1, bus.roomM); bus.duckRoom = md;
    // echoes that cross from side to side, three and five steps later
    const dl = ac.createDelay(2), dr = ac.createDelay(2), fl = ac.createBiquadFilter(), pl = ac.createStereoPanner(), pr = ac.createStereoPanner(); dl.delayTime.value = STEP * 3; dr.delayTime.value = STEP * 5; fl.type = 'lowpass'; fl.frequency.value = 2600; pl.pan.value = -.7; pr.pan.value = .7;
    bus.echo = gain(.34); bus.echo.connect(fl); fl.connect(dl); fl.connect(dr); const fb = gain(.3, fl); dr.connect(fb); dl.connect(pl); dr.connect(pr); pl.connect(bus.duck); pr.connect(bus.duck); pl.connect(md); pr.connect(md);
    // the glass voices, one sample per octave; the rest follow while the page is idle
    const jobs = [() => buf.whoom = toBuffer(Synth.whoom(sr)), () => buf.tick = [1, 2, 3].map(s => toBuffer(Synth.tick(sr, s))), () => buf.clack = [1, 2, 3].map(s => toBuffer(Synth.clack(sr, s)))];
    for (const v in Synth.VOICE) for (const m of [45, 57, 69, 81]) jobs.push(() => { (buf[v] = buf[v] || {})[m] = toBuffer(Synth.note(v, m, sr)); });
    for (const k of ['bead', 'sliver', 'urn', 'turner', 'onyx', 'prism', 'jar', 'clear', 'pane', 'boss']) for (let s = 1; s <= (k === 'boss' ? 1 : k === 'bead' || k === 'sliver' ? 4 : 2); s++) jobs.push(() => { (buf['x' + k] = buf['x' + k] || []).push(toBuffer(Synth.shatter(k, sr, s))); });
    jobs.push(() => buf.plop = toBuffer(Synth.plop(sr)), () => { buf.roll = toBuffer(Synth.rolling(sr)); startRoll(); }); built = true;
    if (when !== null) jobs.forEach(j => j()); else { const more = () => { const t = performance.now(); while (jobs.length && performance.now() - t < 7) jobs.shift()(); if (jobs.length) setTimeout(more, 12); }; more(); }
  }
  function startRoll() { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = buf.roll; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1500; roll = gain(0, bus.fx); s.connect(f); f.connect(roll); s.start(); }
  function start() { if (!on) return; if (built) { if (ac.state === 'suspended') ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (C) build(new C({ latencyHint: .08 })); }

  function play(b, t, v, pan = 0, rate = 1, o = {}) {
    if (!b || live > 90 && v < .12) return; live++; const s = ac.createBufferSource(), g = gain(v), p = ac.createStereoPanner(); s.buffer = b; s.playbackRate.value = rate; p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(g);
    let last = g; if (o.cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.cut; g.connect(f); last = f; } last.connect(p); const m = o.music; p.connect(m ? bus.duck : bus.fx); const w = gain(o.wet ?? 1, m ? bus.duckRoom : bus.roomF); p.connect(w); if (o.echo) p.connect(gain(o.echo, bus.echo));
    s.start(t); s.onended = () => { live--; p.disconnect(); };
  }
  function note(v, midi, t, a, pan, o) { const set = buf[v]; if (!set) return; let best; for (const m in set) if (best === undefined || Math.abs(m - midi) < Math.abs(best - midi)) best = +m; play(set[best], t, a, pan, Math.pow(2, (midi - best) / 12), o); }
// The i-th note above A3 that belongs to the chord, always rising. Notes a semitone apart are thinned so nothing clashes.
  const ladders = new Map();
  function ladder(ch) {
    if (ladders.has(ch)) return ladders.get(ch); let pcs = [...new Set(ch.map(m => m % 12))].sort((p, q) => p - q); const root = ch[0] % 12;
    pcs = pcs.filter(p => { const up = pcs.includes((p + 1) % 12), down = pcs.includes((p + 11) % 12); return p === root || !((up && (p + 1) % 12 === root) || down); });
    const l = []; for (let m = 57; m < 110; m++) if (pcs.includes(m % 12)) l.push(m); ladders.set(ch, l); return l;
  }
  const rung = (ch, i) => { const l = ladder(ch); return l[Math.max(0, Math.min(l.length - 1, i))] + key; }, tone = i => rung(clock.on && T() < chordAt && was ? was : chord, i), sung = i => rung(chord, i);
  const side = x => (x / 14 - .5) * 1.3;

  // ---------- the music ----------
  function pads(t, long) { const b = baked('pad', chord, long); if (b) lay(b, t, 1); else swell(t, long); under(t, long); }
  function swell(t, long) {
    const dark = mood.boss ? .6 : 1; chord.slice(1, 6).forEach((m, i) => {
      const f = 440 * Math.pow(2, (m + key - 69) / 12), g = ac.createGain(), lp = ac.createBiquadFilter(), p = ac.createStereoPanner(); p.pan.value = [-.75, .7, -.45, .85, -.9][i]; lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.setValueAtTime(420 * dark, t); lp.frequency.linearRampToValueAtTime((1500 + i * 320) * dark, t + long * .5); lp.frequency.linearRampToValueAtTime(260 * dark, t + long + 4);
      const a = [.062, .06, .056, .05, .044][i]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 3.2 + i * .35); g.gain.setValueAtTime(a, t + long); g.gain.linearRampToValueAtTime(0, t + long + 5); lp.connect(g); g.connect(p); p.connect(bus.duck); p.connect(bus.duckRoom);
      for (const d of [-6, 5]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f / (i < 2 ? 1 : 1); o.detune.value = d + i; o.connect(lp); o.start(t); o.stop(t + long + 5.1); if (d > 0) o.onended = () => p.disconnect(); }
      // a wet finger on the rim of a glass
      const s = ac.createOscillator(), sg = ac.createGain(), v = ac.createOscillator(), vg = gain(f * .0022), tr = ac.createOscillator(), tg = gain(a * .16); s.frequency.value = f * 2; v.frequency.value = 4.3 + i * .23; tr.frequency.value = .21 + i * .07; v.connect(vg); vg.connect(s.frequency); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(a * .8, t + 4 + i * .6); sg.gain.linearRampToValueAtTime(0, t + long + 4.5); tr.connect(tg); const tm = gain(1); tg.connect(tm.gain); s.connect(sg); sg.connect(tm); tm.connect(p); for (const q of [s, v, tr]) { q.start(t); q.stop(t + long + 5); }
    });
  }
  function under(t, long) { // the bass
    const o = ac.createOscillator(), g = ac.createGain(); o.setPeriodicWave(ac.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0]), new Float32Array([0, 1, .55, .22, .1]), { disableNormalization: true })); o.frequency.value = 440 * Math.pow(2, (chord[0] + key - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.036, t + 2.5); g.gain.setValueAtTime(.036, t + long); g.gain.linearRampToValueAtTime(0, t + long + 3.5); o.connect(g); g.connect(bus.duck); o.start(t); o.stop(t + long + 3.6);
  }
  // The long chords are many tones at once. Each is rendered once, off to the side and before its turn, by the very same instruments, and then played back like a recording.
  let store = new Map(), storeOf = null; const LONG = { pad: 5.2, choir: 2.6, low: 2.6 };
  const label = (kind, ch, long) => kind + '|' + ch.join() + '|' + key + '|' + long.toFixed(2) + (kind === 'pad' && mood.boss ? '|b' : '');
  function bake(kind, ch, long) {
    if (when !== null || !built || !window.OfflineAudioContext) return; if (storeOf !== song) { store = new Map(); storeOf = song; } const k = label(kind, ch, long); if (store.has(k)) return; store.set(k, null);
    const off = new OfflineAudioContext(2, Math.ceil((long + LONG[kind]) * ac.sampleRate), ac.sampleRate), held = [ac, bus, chord], mine = store; ac = off; bus = { duck: off.destination, duckRoom: off.createGain() }; chord = ch;
    try { if (kind === 'pad') swell(0, long); else choir(kind === 'low' ? [ch[1] - 12, ch[2] - 12] : ch.slice(2, 7), 0, long, 1); } finally { [ac, bus, chord] = held; }
    off.startRendering().then(b => { if (mine === store) store.set(k, b); }).catch(() => mine.delete(k));
  }
  const baked = (kind, ch, long) => store.get(label(kind, ch, long)) || null;
  function lay(b, t, v) { const s = ac.createBufferSource(), g = gain(v, bus.duck); g.connect(bus.duckRoom); s.buffer = b; s.connect(g); s.start(t); s.onended = () => g.disconnect(); }
  function sing(kind, t, long, v) { const b = baked(kind, chord, long); if (b) lay(b, t, v); else choir(kind === 'low' ? [chord[1] - 12, chord[2] - 12] : chord.slice(2, 7), t, long, v); }
  function ready(n, span, d) { for (let i = 0; i < n; i++) { const ch = song[(step + i) % song.length]; bake('pad', ch, BAR * span); if (d > .12) bake('choir', ch, BAR * span - 1); if (d > .6) bake('low', ch, BAR * span - 1); } }
  // real pipe organ (its files are named an octave low), a synthetic choir, and drums
  function organ(midi, t, long, v, pan) { let best = null, bd = 99; for (const n in smp) if (n.startsWith(midi < 45 ? 'pedal' : 'organ')) { const q = +n.split('_')[1] + 12, d = Math.abs(q - midi); if (d < bd) { bd = d; best = [smp[n], q]; } } if (!best) return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), f = ac.createBiquadFilter(); s.buffer = best[0]; s.playbackRate.value = Math.pow(2, (midi - best[1]) / 12); f.type = 'lowpass'; f.frequency.value = 2600; p.pan.value = pan; const end = Math.min(long, best[0].duration / s.playbackRate.value - .7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setValueAtTime(v, t + end - .6); g.gain.linearRampToValueAtTime(0, t + end + .5); s.connect(f); f.connect(g); g.connect(p); p.connect(bus.duck); p.connect(bus.duckRoom); s.start(t); s.stop(t + end + .6); s.onended = () => p.disconnect(); }
  function choir(ch, t, long, v) { ch.forEach((m, i) => { const f0 = 440 * Math.pow(2, (m + key - 69) / 12), out = ac.createGain(), p = ac.createStereoPanner(); p.pan.value = [-.8, .8, -.45, .45, 0][i % 5]; out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(v, t + 1.8 + i * .15); out.gain.setValueAtTime(v, t + long); out.gain.linearRampToValueAtTime(0, t + long + 2.4); const src = ac.createGain(); src.gain.value = .5; for (const d of [-9, 2, 8]) { const o = ac.createOscillator(), lf = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f0; o.detune.value = d; lf.frequency.value = 4.6 + i * .27 + d * .03; lg.gain.value = f0 * .0055; lf.connect(lg); lg.connect(o.frequency); o.connect(src); for (const q of [o, lf]) { q.start(t); q.stop(t + long + 2.5); } if (d === 8) o.onended = () => p.disconnect(); } for (const [f, q, a] of [[640, 7, 1], [1060, 9, .55], [2500, 11, .22], [3300, 12, .10]]) { const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(f * .72, t); b.frequency.linearRampToValueAtTime(f, t + 2.4); b.Q.value = q; g.gain.value = a; src.connect(b); b.connect(g); g.connect(out); } out.connect(p); p.connect(bus.duck); p.connect(bus.duckRoom); }); }
  function darkBar(m, t) { const d = m.dark || 0, f = m.fight || 0, z = 1 / (m.rate || 1), way = hall && hall[4]; if (!smp.drum) return; const hit = (n, s, v, r = 1) => play(smp[n], t + s * STEP * z, v, (Math.random() - .5) * .5, r, { music: 1, wet: .8 });
    if (way && (d > .05 || f > .15)) { const q = Math.max(d, f); if (way === 'march') { hit('drum', 5, .08 + q * .22, .9); for (const s of [2, 4, 7, 9]) hit('drum2', s, .05 + q * .13, 1.25); } if (way === 'roll') for (let s = 0; s < 10; s += 2.5) hit('drum2', s + (bars % 2 ? 1.25 : 0), .05 + q * .10, .9 + s * .05); if (way === 'anvil' && smp.anvil) { hit('anvil', 2.5, .05 + q * .07, .8); hit('anvil', 7.5, .06 + q * .09, .6); } if (way === 'slow' && bars % 2) hit('drum', 0, .10 + q * .16, .75); }
    if (d > .05 || f > .3) { hit('drum', 0, .16 + d * .34 + f * .12); if (d > .2) hit('drum2', 5, .10 + d * .22, 1.12); if (d > .2 && f > .25) { hit('drum2', 3, .08 + f * .2, 1.3); hit('drum2', 8, .10 + f * .22, 1.3); } if (d > .45) { hit('drum2', 6, .16 * f + .05, 1.5); hit('drum2', 9, .2 * f + .05, 1.5); } if (d > .7 && bars % 2) for (const s of [7, 7.5, 8.5, 9.5]) hit('drum2', s, .1 + f * .12, 1.7); } if (bars % (d > .5 ? 6 : 12) === 2) note('bowl', chord[0] + 12 + key, t, .1, 0, { music: 1 }); if (d > .15 && bars % 12 === 7) play(smp.bell_50, t, .10 + d * .12, .3, 1, { music: 1, wet: 1.4 }); }
  // the hall's own tune: said once, answered higher, a rest, then said again and closed
  function tuneBar(t, f, m) {
    const b = Math.max(0, Math.round((t - chordAt) / BAR)) % 4, turn = (step - 1) % 4, [, voice, tune, pulse] = hall, busy = Math.min(1, (m.foes || 0) / 14);
    pulse.forEach(([s, n], i) => { if (i && b % 2 && !busy && i > 1) return; const p = n ? sung(n - 1) - 12 : chord[0] + 12 + key; note('felt', p, t + s * STEP / f, (i ? .075 : .13) + busy * .03, n ? (i % 2 ? .3 : -.3) : 0, { music: 1, wet: .5, cut: 1500 }); });
    if (turn === 2) return; const top = Math.max(...tune.map(q => q[1]));
    for (const [s, n] of tune) if (s >= b * 10 && s < b * 10 + 10) note(voice, sung(turn === 1 ? n + 2 : turn === 3 && s === tune[tune.length - 1][0] ? 5 : n), t + (s - b * 10) * STEP / f, (.11 - (n === top ? 0 : .02)) * (turn === 1 ? .8 : 1), .35 - n * .07, { music: 1, wet: 1.2, echo: .4 });
    if (m.boss) note('bowl', chord[0] + 19 + key, t, .15, 0, { music: 1, wet: 1.2 });
  }
  // In the halls the music keeps its own time and is written down a little ahead, so a slow picture never makes it stumble.
  const clock = { on: false, next: 0, fed: -1e9, slow: 0, last: 0, timer: null, m: {} }; let was = null;
  function pulse(m) { if (!ok()) return; clock.m = m; clock.fed = performance.now(); if (!clock.timer) { clock.last = performance.now(); clock.timer = setInterval(turnOver, 60); } if (!clock.on) turnOver(); }
  function turnOver() {
    const p = performance.now(), gap = (p - clock.last) / 1000; clock.last = p; clock.slow = Math.max(gap, clock.slow * .985); if (!ok() || !deepOn) return; const now = ac.currentTime;
    if (p - clock.fed > 900 + clock.slow * 1500) { clock.on = false; return; } if (!clock.on || clock.next < now - .02) { clock.on = true; clock.next = now + .06; }
    const ahead = Math.min(1.3, .22 + clock.slow * 2.5); while (clock.next < now + ahead) { bar(clock.m, clock.next); clock.next += BAR / (clock.m.rate || 1); }
  }
  function bar(m = {}, at) { // called each time the first lamp fires
    if (!ok()) return; mood = m; const t = at ?? T(), wave = m.phase === 'wave';
    const span = deepOn ? 4 : 6; if (t - chordAt > BAR * (span - .5)) { was = chord; chordAt = t; chord = song[step++ % song.length]; pads(t, BAR * span); const d = Math.min(1, (m.dark || 0) * (hall && hall[5] || 1) + (hall && hall[5] ? .06 : 0)); if (deepOn && smp.organ_48) { organ(chord[0] + key, t, BAR * span, .10 + d * .16, 0); if (d > .12) chord.slice(1, d > .5 ? 7 : 5).forEach((n, i) => organ(n + key, t, BAR * span, (.03 + d * .055) * (1 - i * .08), i % 2 ? .35 : -.35)); if (d > .2) sing('choir', t, BAR * span - 1, .02 + d * .05); if (d > .7) sing('low', t, BAR * span - 1, .05); } if (deepOn) ready(2, span, d); }
    if (roll) roll.gain.setTargetAtTime(Math.min(.2, (m.foes || 0) * .016), t, .8);
    bars++; const f = m.rate || 1;
    if (deepOn) darkBar(m, t);
    if (hall) tuneBar(t, f, m);
    if (wave && !m.home && !hall) { // a low felt mallet under the wave, busier as the hall fills
      note('felt', chord[0] + 12 + key, t, .13, 0, { music: 1, wet: .5, cut: 1500 }); if (bars % 2) note('felt', chord[0] + 19 + key, t + STEP * 6 / f, .085, -.15, { music: 1, wet: .5, cut: 1500 });
      if ((m.foes || 0) > 7) note('felt', tone(1) - 12, t + STEP * 3 / f, .09, .3, { music: 1, cut: 1500 }), note('felt', tone(3) - 12, t + STEP * 8 / f, .08, -.3, { music: 1, cut: 1500 });
      if (m.boss) note('bowl', chord[0] + 19 + key, t, .15, 0, { music: 1, wet: 1.2 });
    }
    if (!hall && bars % 3 === 1 && Math.random() < (wave ? .4 : .75)) { // now and then, a few notes sung on glass
      const n = 2 + Math.floor(Math.random() * 3); let at = Math.floor(Math.random() * 3) * 2; for (let i = 0; i < n; i++) { lead = Math.max(6, Math.min(14, lead + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); note(Math.random() < .5 ? 'rose' : 'lens', tone(lead), t + at * STEP, .1 - i * .01, (Math.random() - .5) * .9, { music: 1, wet: 1.5, echo: .8 }); at += [2, 3, 4, 5][Math.floor(Math.random() * 4)]; }
    }
  }
  function duck(depth, time) { const t = T(); for (const g of [bus.duck.gain, bus.duckRoom.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(depth, t, .03); g.setTargetAtTime(1, t + time, time * .7); } }
  function run(list, t, gap, v, voice, o = {}) { list.forEach((n, i) => note(voice, tone(n), t + i * gap, v * (1 - i * .04), (i / list.length - .5) * .9, { wet: 1.3, echo: .5, ...o })); }

  // many orbs at once should murmur, not clatter: the more often a sound comes, the softer it gets
  let clinkAt = -9; const crowd = {}; const soften = (k, room) => { const t = T(), q = crowd[k] || (crowd[k] = { n: 0, t }); q.n = q.n * Math.exp(-Math.max(0, t - q.t) / .8) + 1; q.t = t; return Math.min(1, Math.pow(room / q.n, .7)); };

  function deep(v, where) { deepOn = v; if (!v || !built) return; hall = HALLS[where] || null; song = hall ? songOf[where] = songOf[where] || hall[0].split(' ').map(spell) : DARK; key = 0; step = 0; chordAt = -99; clock.on = false; mood = {}; ready(2, 4, 0); if (asked) return; asked = true; for (const n of FILES) fetch('snd/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { smp[n] = b; }).catch(() => { }); }
  return {
    halls: HALLS, deep, big(n, v = .5, x = 7, rate = 1, later = 0) { if (ok() && smp[n]) play(smp[n], T() + later, v * 1.1, side(x) * .6, rate, { wet: 1.1 }); }, smp,
    cannon(x) { if (!ok()) return; play(buf.whoom, T(), .16, side(x), .72 + Math.random() * .06, { wet: .7 }); if (smp.drum2) play(smp.drum2, T(), .07, side(x), 1.7, { wet: .6 }); },
    start, build, bar, pulse, BAR, STEP, get clock() { return clock; }, get store() { return store; },
    get on() { return on; }, get vol() { return vol; }, get ready() { return built; },
    at(t) { when = t; }, // for test/, which plays into a file instead of a speaker
    set(v) { on = v; if (built && ac.suspend) v ? ac.resume() : ac.suspend(); },
    level(k, v) { vol[k] = v; if (!built) return; const t = T(); bus[k].gain.setTargetAtTime(v, t, .05); (k === 'music' ? bus.roomM : bus.roomF).gain.setTargetAtTime(v * (k === 'music' ? .62 : .42), t, .05); },
    tune(i) { const s = SONGS[Math.min(2, Math.floor(i / 4))]; if (s !== song) { song = s; step = 0; chordAt = -99; } key = [0, 2, -2, 3, 0, 2, -3, 0, 0, -2, 2, 0][i % 12]; },
    touch(x, y, type, power, tint) { // an orb meets a piece: its place on the board is its note
      if (!ok()) return; const t = T(), k = x * 16 + y, gap = t - (lastAt[k] || -9), quick = gap < .35; if (gap < .09 && gap >= 0) return; lastAt[k] = t; const i = Math.round((8 - y) * .75 + x * .42);
      note(TIMBRE[type], tone(i + (type === 'lens' ? 6 : type === 'well' ? -2 : 1)), t, Math.min(.25, .1 + power * .004) * (quick ? .4 : 1) * (mood.home ? .5 : 1) * soften('touch', 4), side(x), { wet: 1.1, echo: quick ? 0 : .35, cut: 2200 + Math.min(9000, power * 260) });
    },
    pour(x) { if (ok()) run([0, 2, 4, 6, 8], T(), STEP / 2, .13, 'bowl'); },
    lamp(x) { if (ok()) play(buf.whoom, T(), .075, side(x), .95 + Math.random() * .1, { wet: .5 }); },
    hit(x, power, type) { if (!ok()) return; const t = T(), stone = type === 'urn' || type === 'onyx'; play(buf.tick && buf.tick[Math.floor(Math.random() * 3)], t, Math.min(.3, .12 + power * .004) * soften('hit', 7), side(x), (stone ? .5 : 1.05) + Math.random() * .25, { wet: .7 }); },
    dull(x) { if (ok()) play(buf.clack && buf.clack[0], T(), .1 * soften('dull', 4), side(x), .7 + Math.random() * .1, { wet: .4 }); },
    // glass giving way: a few small clicks running along the crack, lower and longer the worse it gets
    crack(x, k = .5) { if (!ok() || !buf.tick) return; const t = T(), s = soften('crack', 5), n = 2 + Math.round(k * 4); let at = 0; for (let i = 0; i < n; i++) { play(buf.tick[i % 3], t + at, (.17 - i * .02) * s, side(x) + (Math.random() - .5) * .3, 2.1 - k * .9 + Math.random() * .5, { wet: .7 }); at += .012 + Math.random() * .035; } const set = buf.xsliver; if (set && k > .4) play(set[Math.floor(Math.random() * set.length)], t + .01, .09 * k * s, side(x), 1.5 - k * .4, { wet: .9 }); },
    // a gold hoop letting go: a bright ping, then it rings on the floor
    snap(x) { if (!ok()) return; const t = T(), s = soften('snap', 3); if (smp.anvil) { play(smp.anvil, t, .16 * s, side(x), 1.55 + Math.random() * .15, { wet: 1, cut: 5200 }); play(smp.anvil, t + .17 + Math.random() * .05, .05 * s, side(x) + .1, 2.05, { wet: 1, cut: 5200 }); } play(buf.clack && buf.clack[1], t, .16 * s, side(x), 1.7, { wet: .6 }); },
    // a slab of stone splitting
    stone(x, k = .5) { if (!ok()) return; const t = T(); play(buf.clack && buf.clack[0], t, .24, side(x), .55 - k * .12, { wet: .8 }); play(buf.clack && buf.clack[2], t + .05, .18, side(x) + .15, .7, { wet: .8 }); if (smp.drum2) play(smp.drum2, t, .10 + k * .13, side(x), .85 - k * .2, { wet: .9 }); },
    // the weight behind a break: a low knock, then small bits still landing after the ball is gone
    thump(x, v = .3) { if (!ok()) return; const t = T(), s = soften('thump', 5); play(buf.whoom, t, v * .8 * s, side(x), .42 + Math.random() * .06, { wet: .4 }); if (smp.drum2) play(smp.drum2, t, v * .5 * s, side(x), 1.25, { wet: .5 }); const set = buf.xsliver || buf.xbead; if (set) for (let i = 0; i < 3; i++) play(set[Math.floor(Math.random() * set.length)], t + .16 + i * .11 + Math.random() * .08, v * (.30 - i * .07) * s, side(x) + (Math.random() - .5) * .3, 1.5 + Math.random() * .7, { wet: 1.2 }); },
    smash(x) { if (!ok()) return; const t = T(), set = buf.xturner || buf.xbead; if (set) play(set[Math.floor(Math.random() * set.length)], t, .3, side(x), 1.1 + Math.random() * .15, { wet: .7 }); play(buf.clack && buf.clack[0], t, .3, side(x), .8, { wet: .5 }); },
    clink() { if (!ok()) return; const t = T(); if (t - clinkAt < .05) return; clinkAt = t; play(buf.tick && buf.tick[Math.floor(Math.random() * 3)], t, .05 * soften('clink', 5), -.6, 1.9 + Math.random() * .8, { wet: .8 }); },
    // Every further thing the same orb breaks sings one step higher in the chord.
    shatter(x, line, type) {
      if (type === 'splinter') { // one hard snap, a bright crack, then the bits skittering off
        if (!ok()) return; const t = T(), s = soften('splinter', 4), set = buf.xsliver || buf.xbead, any = l => l[Math.floor(Math.random() * l.length)], way = (Math.random() < .5 ? -1 : 1) * .05; if (buf.clack) play(any(buf.clack), t, .42 * s, side(x), 2.15 + Math.random() * .2, { wet: .25 }); if (set) { play(any(set), t + .004, .50 * s, side(x), 1.22 + Math.random() * .12, { wet: .8 }); play(any(set), t + .045, .20 * s, side(x), 1.75 + Math.random() * .25, { wet: 1.1 }); }
        if (buf.tick) { let at = .09; for (let i = 0; i < 8; i++) { play(any(buf.tick), t + at, .15 * s * Math.pow(.84, i), Math.max(-1, Math.min(1, side(x) + way * i)), 2.5 - i * .09 + Math.random() * .5, { wet: .9 }); at += .035 + i * .011 + Math.random() * .03; } }
        note('glass', tone(6 + Math.min(line, 9)), t + .012, .15 * s, side(x), { wet: 1.4, echo: .5 }); return; }
      if (!ok()) return; const t = T(), set = buf['x' + type] || buf.xbead, big = type === 'boss' ? 1 : type === 'pane' ? .72 : type === 'sliver' ? .34 : .46; if (!set) return;
      play(set[Math.floor(Math.random() * set.length)], t, big * (.85 + Math.random() * .2), side(x), type === 'boss' ? 1 : .92 + Math.random() * .16, { wet: type === 'boss' ? 1.5 : .9 });
      note('glass', tone(4 + Math.min(line, 11)), t + .012, .17, side(x), { wet: 1.4, echo: .5 }); if (line >= 4) note('lens', tone(4 + Math.min(line, 11)) - 12, t + .012, .11, side(x), { wet: 1.5 });
      if (type === 'boss') { duck(.12, 1.8); run([0, 2, 4, 6, 8, 10, 12], t + .55, .19, .15, 'bowl'); } else if (type === 'pane') duck(.45, .5);
    },
    turned(x) { if (ok()) note('hush', tone(12), T(), .08, side(x), { echo: .6 }); },
    drink(x) { if (ok()) note('bowl', tone(0) - 12, T(), .16, side(x), { cut: 500 }); },
    rewind() { if (ok()) run([13, 11, 9, 8, 6, 4, 2, 0], T() + .1, .1, .1, 'glass', { wet: 1.6, echo: .3 }); },
    leak() { if (!ok()) return; const t = T(); play(buf.plop, t, .75, 0, .95 + Math.random() * .1, { wet: 1.4 }); duck(.35, .7); },
    place() { if (ok()) { play(buf.clack && buf.clack[Math.floor(Math.random() * 3)], T(), .5, 0, .95 + Math.random() * .1, { wet: .7 }); } },
    turn() { if (ok()) play(buf.tick && buf.tick[Math.floor(Math.random() * 3)], T(), .26, 0, .7 + Math.random() * .08, { wet: .5 }); },
    lift() { if (ok()) { note('hush', tone(8), T(), .16, 0); } },
    wave(boss) { if (!ok()) return; const t = T(); note('bowl', chord[0] + 12 + key, t, .22, 0, { wet: 1.4 }); note('bowl', chord[0] + 24 + key, t + STEP, .16, .2, { wet: 1.4 }); if (boss) note('bowl', chord[0] + 12 + key, t, .3, 0, { wet: 1.6 }), duck(.4, 1.5); },
    sweep(n) { if (!ok() || !n) return; const t = T() + .35, k = Math.min(30, 6 + n / 7); for (let i = 0; i < k; i++) note('lens', tone(8 + Math.floor(i / k * 8 + Math.random() * 2)), t + i / k * 1.3 + Math.random() * .03, .035, (Math.random() - .5) * 1.4, { wet: 1.5, echo: .3 }); },
    clear() { if (ok()) run([4, 6, 8], T(), STEP * 2, .12, 'rose'); },
    won() { if (ok()) { clock.fed = -1e9; clock.on = false; const t = T(); chordAt = t; chord = song[0]; pads(t, BAR * 5); run([0, 2, 4, 5, 7, 9, 11, 12], t + .1, STEP * 1.5, .19, 'glass'); run([10, 12, 14], t + STEP * 13, STEP * 2, .1, 'lens'); } },
    lost() { if (ok()) { const t = T(); duck(.3, 3); run([6, 4, 3, 1, 0], t + .2, STEP * 4, .2, 'bowl', { cut: 900 }); } },
    quiet() { if (roll) roll.gain.setTargetAtTime(0, T(), .4); },
  };
})();
