// right-clicking a picture or a button must not open the browser's own menu, and pictures must not be dragged off the page
for (const t of ['contextmenu', 'dragstart']) document.addEventListener(t, e => e.preventDefault());
// The stone that words are cut into: how a tablet falls into place, and how it leaves.
const Chisel = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a), el = (c, p) => { const d = document.createElement('div'); d.className = c; if (p) p.append(d); return d; };
  const FALL = 'cubic-bezier(.5,.02,.95,.55)', DROP = 'cubic-bezier(.45,.0,.85,.45)';
  // bits of stone thrown out along the bottom edge of something, and the dust under it
  function grit(host, n, power = 1, at = null) {
    if (calm) return; const w = host.offsetWidth, h = host.offsetHeight;
    for (let i = 0; i < n; i++) { const g = el(Math.random() < .3 ? 'grit d' : 'grit', host), s = rnd(3, 11) * (Math.random() < .2 ? 1.6 : 1), x = at ? at[0] + rnd(-14, 14) : rnd(.03, .97) * w, y = at ? at[1] * rnd(.1, 1) : h - 4, vx = (x / w - .5) * 260 * power + rnd(-60, 60), up = rnd(20, 120) * power, t = rnd(620, 1150); g.style.setProperty('--s', s + 'px'); const a = rnd(-300, 300), F = []; for (let k = 0; k <= 8; k++) { const q = k / 8; F.push({ transform: `translate(${x + vx * q}px,${y - up * 4 * q * (1 - q) * .9 + 330 * q * q}px) rotate(${a * q}deg)`, opacity: k > 6 ? 0 : 1 }); } g.animate(F, { duration: t, easing: 'linear', fill: 'both' }).onfinish = () => g.remove(); }
  }
  function dust(host, n, power = 1) { if (calm) return; const w = host.offsetWidth, h = host.offsetHeight; for (let i = 0; i < n; i++) { const p = el('puff', host), s = rnd(70, 170) * power, x = (i + .5) / n * w + rnd(-20, 20), dx = (x / w - .5) * 190 * power; Object.assign(p.style, { width: s + 'px', height: s * .55 + 'px', left: x - s / 2 + 'px', top: h - s * .30 + 'px', zIndex: -3 }); p.animate([{ transform: 'scale(.25,.2)', opacity: .95 }, { transform: `translate(${dx * .7}px,${-14 * power}px) scale(1.05,.9)`, opacity: .55, offset: .4 }, { transform: `translate(${dx}px,${-30 * power}px) scale(1.5,1.3)`, opacity: 0 }], { duration: rnd(900, 1500), easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).onfinish = () => p.remove(); } }
  // comes down from above, lands hard, rocks once and lies still
  function land(n, o = {}) {
    const { from = -(n.getBoundingClientRect().bottom + 80), tilt = rnd(-3.4, 3.4), time = 420, soft = 0, delay = 0 } = o; if (calm) return Promise.resolve();
    return n.animate([{ transform: `translateY(${from}px) rotate(${tilt}deg)`, easing: FALL }, { transform: `translateY(0) rotate(${tilt * .16}deg)`, offset: .60, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(${-9 * (1 - soft)}px) rotate(${-tilt * .30}deg)`, offset: .74, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translateY(0) rotate(${tilt * .06}deg)`, offset: .87 }, { transform: 'none' }], { duration: time / .6, delay, fill: 'backwards' });
  }
  // leaves in one piece: something at the side of the screen slides back off it, anything else comes loose and drops out of sight
  function drop(n, done) {
    const end = () => { n.remove(); done && done(); }; if (calm) return end(); const r = n.getBoundingClientRect(), side = r.right > innerWidth - 70 && r.width < innerWidth * .6, k = Math.random() < .5 ? 1 : -1; n.style.pointerEvents = 'none';
    const F = side ? [{ transform: 'none', easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: 'translateX(-9px)', offset: .26, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translateX(${innerWidth - r.left + 40}px)` }] : [{ transform: 'none', easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: `translateY(-7px) rotate(${k * .5}deg)`, offset: .22, easing: DROP }, { transform: `translateY(${innerHeight - r.top + 80}px) rotate(${k * rnd(4, 8)}deg)` }];
    n.animate(F, { duration: side ? 380 : 600, fill: 'both' }).onfinish = end;
  }
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  // the three kinds of level, each with its own mark: a counted set of pieces, a purse of glass, or a battle that doesn't wait
  const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, KINDS = {
    pieces: { name: 'Limited pieces', text: 'You get a set number of each piece.', icon: SVG('<path class="a" d="M3.500 17.500L12 4l3 1.900-8.500 13.500z"/><path class="b" d="M12.500 19.500L18 10.500l2.700 1.700-5.500 9z"/>') },
    glass: { name: 'Limited glass', text: 'Every piece costs glass, and there’s only so much of it.', icon: SVG('<path class="a" d="M12 2l6.500 7L12 22 5.500 9z"/><path class="b" d="M12 2l6.500 7H12zM5.500 9H12v13z"/>') },
    live: { name: 'Real time', text: 'Marbles keep coming while you build.', icon: SVG('<circle class="a" cx="12" cy="12" r="9.500"/><path class="c" d="M12 6v6.300l4.200 2.600"/>') } };
  function kind(k, tag = 'span') { const n = document.createElement(tag); n.className = 'kind ' + k; n.innerHTML = KINDS[k].icon; const b = document.createElement('b'); b.textContent = KINDS[k].name; n.append(b); n.title = KINDS[k].text; return n; }
  return { kind, KINDS, land, drop, grit, dust, calm, roman: n => ROMAN[n] || n };
})();
