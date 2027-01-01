// The index: everything there is to meet, a card the first time you meet it, and a page with all of them.
const Codex = (() => {
  const LIST = [
    ['Your pieces', [
      ['mirror', 'Mirror', 'Bounces light to the side.'],
      ['splitter', 'Half mirror', 'Splits light into two beams. Each one keeps 70% of its strength.'],
      ['cannon', 'Cannon', 'Fires light in a straight line.'],
      ['oneway', 'One-way mirror', 'Light passes along the arrows. From the other side it bounces.'],
      ['sorter', 'Sorter', 'Strong light goes through. Weak light bounces off. The gem on top glows when the light is strong enough.'],
      ['lens', 'Lens', 'Light that goes through it hits harder.'],
      ['cobalt', 'Blue crystal', 'Turns light blue. Blue light slows marbles down.'],
      ['rose', 'Rose crystal', 'Turns light rose. Rose light also hits everyone close by.'],
      ['amber', 'Amber crystal', 'Turns light amber. Amber light keeps burning after it hits.'],
      ['well', 'Well', 'Collects three orbs, then fires them as one big one. Colours mix in it, and all three colours together hit twice as hard.'],
    ]],
    ['Enemies', [
      ['bead', 'Marble', 'Just a marble.'],
      ['small', 'Small marbles', 'Weak, but there are lots of them.'],
      ['sliver', 'Sliver', 'Very fast.'],
      ['shield', 'Shield bearer', 'Its shield blocks the front. Hit it from the side or behind.'],
      ['heavy', 'Heavy marble', 'Has a lot of health.'],
      ['turner', 'Mirror bearer', 'Its mirror bounces your light and flips after every hit.'],
      ['wing', 'Winged marble', 'Flies. Only light that is high enough can hit it.'],
      ['eagle', 'Eagle', 'Flies slowly and takes a lot of hits.'],
      ['ember', 'Ember', 'Explodes when it breaks and hurts the others near it.'],
      ['clear', 'Clear marble', 'Coloured light goes right through it. Use plain light.'],
      ['prism', 'Prism', 'Splits light that hits it and sends it out both sides.'],
      ['banner', 'Drummer', 'Everyone close to it moves faster.'],
      ['urn', 'Urn', 'Weak hits do nothing. Three marbles fall out when it breaks.'],
      ['twin', 'Double shield', 'Shields in front and behind. Hit it from the side.'],
      ['sleeve', 'Side shields', 'Shields on both sides. Hit it from the front or behind.'],
      ['wary', 'Wary marble', 'Turns its shield to wherever you last hit it. Takes at least three hits.'],
      ['azure', 'Blue marble', 'Only blue light hurts it.'],
      ['ruby', 'Rose marble', 'Only rose light hurts it.'],
      ['topaz', 'Amber marble', 'Only amber light hurts it.'],
      ['iris', 'Rainbow marble', 'Only rainbow light hurts it. Send blue, rose and amber into the same well.'],
      ['opal', 'Opal', 'Only blue and rose light mixed together hurts it. Send both into a well.'],
      ['jar', 'Bell jar', 'Lots of health, and it keeps healing. Hit it hard.'],
      ['onyx', 'Onyx', 'Swallows any orb that hits it.'],
      ['window', 'The Rose Window', 'Its glass panes bounce light. Break one, then hit the inside.'],
      ['moon', 'The Moon', 'Three layers: thick stone, then a mirror, then one that swallows light.'],
      ['colossus', 'The Eye', 'Huge, with a huge amount of health.'],
      ['lion', 'The Lion', 'Its face stops any light from the front.'],
      ['spool', 'The Spool', 'A lot of thread to get through.'],
      ['bell', 'The Great Bell', 'Weak hits only make it ring.'],
      ['dreamer', 'The Dreamer', 'Sleeps, and heals the whole way.'],
      ['crucible', 'The Crucible', 'Spills embers when it cracks.'],
      ['saturn', 'The Ringed One', 'Its rings cover both sides. Hit it from the front or behind.'],
      ['whirl', 'The Pinwheel', 'Closed in front and on one side.'],
      ['glasser', 'The Hourglass', 'Little ones pour out when it cracks.'],
      ['janus', 'Two-Face', 'A face in front and one behind. Only its sides are open.'],
      ['phoenix', 'The Phoenix', 'Burns up, then gets back up once.'],
      ['snuffer', 'The Snuffer', 'Swallows every light that hits it.'],
      ['leviathan', 'The Leviathan', 'Small ones swim out when its shell cracks.'],
      ['elephant', 'The Elephant', 'Riders jump off as it gets hurt.'],
      ['weight', 'The Weight', 'The heaviest thing there is.'],
      ['siege', 'The Siege Tower', 'Lets someone out when it cracks.'],
      ['galley', 'The Galley', 'A thick hull. Weak hits barely scratch it.'],
      ['ram', 'The Ram', 'Gets faster as it gets hurt.'],
      ['queen', 'The Queen of Mirrors', 'Bounces your light, and flips each time.'],
      ['shade', 'The Shade', 'Heals in the dark between your hits.'],
      ['daynight', 'Day and Night', 'Its night half is closed. Light from behind does nothing.'],
      ['titan', 'The Bronze Head', 'Solid bronze. Weak hits barely scratch it.'],
      ['griffin', 'The Griffin', 'Flies, and takes a beating.'],
      ['abyss', 'The Black Marble', 'Each time it cracks, its shell seals for a few seconds and something you beat climbs back out.'],
      ['heart', 'The Heart', 'Destroy it to win. The stone round it is open on one side.'],
      ['seal', 'Seal', 'There are three, at three heights, each open on one side. Break them all to win.'],
    ]],
    ['Places', [
      ['high', 'High ground', 'Light stays at its own height, so taller walls block it. Ramps carry it up or down.'],
      ['gate', 'Light gates', 'Only strong light gets through. The gem on top glows when it is enough. Slanted ones bounce weak light, straight ones stop it.'],
      ['bolted', 'Bolted mirrors', 'They belong to the floor, so you can’t move them. When the floor turns, they turn with it.'],
      ['lamp', 'Street lamps', 'Light passing through keeps one lit. You can’t hit anything out in the dark.'],
      ['biglamp', 'The big lamp', 'Reaches a long way, but only strong light gets it going. The gem on top glows when it is enough.'],
      ['mount', 'Gun platforms', 'The only places a cannon can stand.'],
      ['fold', 'Two halves', 'What you put down on one side goes down on the other too, facing the other way.'],
      ['sunstone', 'Sun stones', 'Keep light going through one and its bridge stays up. Marbles have to take the long way round. One with a gem on top needs strong light.'],
      ['fall', 'Loose floor', 'It cracks, then it falls. You get back anything you had on it.'],
      ['sleeper', 'Sleepers', 'If your light hits one, it wakes up and the wave is lost.'],
      ['ring', 'Portals', 'Light goes in one and comes out of the other, in the same direction.'],
      ['beacon', 'Lighthouse lamp', 'Fires all four ways at once. Its light can’t reach marbles at its own foot.'],
      ['ram', 'The ram', 'Light can’t get through its walls. It breaks one gate each wave, then falls apart.'],
      ['pane', 'Coloured windows', 'Light that goes through one takes its colour.'],
      ['tide', 'Rising lava', 'It covers the lowest floor. You get back anything you had there.'],
      ['dial', 'The dial', 'Turns a quarter after every wave and takes your pieces with it.'],
    ]],
  ];
  const ALL = LIST.flatMap(([kind, l]) => l.map(([id, name, text]) => ({ id, name, text, kind }))), by = Object.fromEntries(ALL.map(e => [e.id, e])), KEY = 'marblefall-met';
  let met = {}; try { met = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(met)); } catch (e) { } }, src = e => `img/i-${e.id}.${e.kind === 'Places' ? 'jpg' : 'webp'}`;
  const css = document.createElement('style'); css.textContent = `
#meet{position:fixed;z-index:4;right:14px;top:66px;display:flex;flex-direction:row-reverse;align-items:flex-start;gap:14px}
#meet button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:84px 1fr;align-items:center;gap:4px 14px;width:min(286px,44vw);padding:12px 20px 16px 12px}#meet button.stone{position:relative;isolation:isolate}#meet button:nth-child(even){--at:80% 90%}
#meet img{width:84px;height:84px;object-fit:contain;filter:drop-shadow(0 6px 3px #3a120e66)}#meet img.p,#codex img.p,#what img.p{border-radius:42px 42px 0 0;object-fit:cover;filter:none;box-shadow:0 0 0 2px #8e1712,0 2px 0 2px #fffaf0,inset 0 3px 6px #000}
#meet b,#what b{display:block;font:700 21px/1.06 var(--carve);color:var(--paint)}#meet span,#what span{display:block;margin-top:5px;font:400 17px/1.2 "Alegreya Sans",sans-serif;color:var(--dark)}#meet i{display:block;margin-bottom:3px;font:400 15px/1 "Alegreya Sans",sans-serif;color:var(--faint)}
#what{position:fixed;z-index:4;box-sizing:border-box;display:grid;grid-template-columns:92px 1fr;align-items:center;gap:4px 14px;width:312px;padding:12px 20px 16px 12px}#what.stone{position:fixed}#what img{width:92px;height:92px;object-fit:contain;filter:drop-shadow(0 6px 3px #3a120e66)}#what span{font-size:18px}
#what em,#who em{display:block;margin-top:6px;font:700 17px/1 var(--carve);color:var(--paint)}
#codex{position:fixed;inset:0;z-index:20;overflow-y:auto;scrollbar-color:#a5685c #e9dcd2;scrollbar-width:thin;background:radial-gradient(120% 100% at 50% 0,#fff0 40%,#6e2a2442),var(--stone) 0 0/1500px;color:var(--dark);text-shadow:var(--cut);padding:34px max(4vw,24px) 70px;font:17px/1.25 "Alegreya Sans",sans-serif}
#codex header{padding:0 0 16px;display:flex;align-items:center;gap:22px;max-width:1240px;margin:0 auto;border-bottom:2px solid #8e1712;box-shadow:0 1px 0 #fffaf0}#codex h2{font-size:clamp(38px,4.600vw,62px);margin:0}#codex header span{color:var(--faint);font-size:19px}#codex header button{all:unset;box-sizing:border-box;cursor:pointer;margin-left:auto;padding:14px 30px 16px;font:700 19px/1 var(--carve);color:var(--gilt);text-shadow:var(--gild)}#codex header button.stone{position:relative;isolation:isolate}#codex header button:focus-visible{outline:3px solid #d29a45;outline-offset:3px}
#codex h3{max-width:1240px;margin:36px auto 16px;font:700 27px/1 var(--carve);color:var(--paint);text-shadow:var(--cut-big)}#codex h3 small{display:block;margin-top:9px;font:400 18px/1.2 "Alegreya Sans",sans-serif;color:var(--faint);text-shadow:var(--cut)}
#codex ul{list-style:none;margin:0 auto;padding:0;max-width:1240px;display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:26px 18px}
#codex li{text-align:center}#codex img{width:132px;height:132px;object-fit:contain;filter:drop-shadow(0 9px 4px #3a120e59);transition:transform .14s ease-out}#codex img.p{border-radius:66px 66px 0 0}#codex li:hover img:not(.p){transform:translateY(-7px)}
#codex li b{display:block;margin:9px 0 3px;font:700 19px/1.1 var(--carve);color:var(--paint)}#codex li span{display:block;max-width:22ch;margin:0 auto;line-height:1.18}
#codex li.no img{filter:brightness(0) opacity(.16);transform:none}#codex li.no b{color:#8e171266}
@media(prefers-reduced-motion:reduce){#codex img{transition:none}}`; document.head.append(css);
  const pic = e => { const i = new Image(); i.src = src(e); i.alt = ''; if (e.kind === 'Places') i.className = 'p'; return i; };
  let box = null, line = [], linger = 0;
  const LABEL = { 'Your pieces': 'New piece', Enemies: 'New enemy', Places: 'New here' };
  let later = 0; function show() { // at most two at once; the rest wait their turn, and all of them wait for a wave's title
    if (performance.now() < foldT) { clearTimeout(later); later = setTimeout(show, foldT - performance.now() + 30); return; } if (document.body.classList.contains('film')) { clearTimeout(later); later = setTimeout(show, 400); return; }
    if (!box) { box = document.createElement('div'); box.id = 'meet'; document.body.append(box); }
    while (line.length && box.querySelectorAll('button:not(.off)').length < 2) { const e = line.shift(), b = document.createElement('button'), d = document.createElement('div'), i = document.createElement('i'), n = document.createElement('b'), t = document.createElement('span'); i.textContent = LABEL[e.kind]; n.textContent = e.name; t.textContent = e.text; d.append(i, n, t); b.append(pic(e), d); b.title = 'Click to close'; b.className = 'stone'; b.onclick = () => off(b); const late = box.children.length * 150; box.append(b); Chisel.land(b, { delay: late, time: 330 }); setTimeout(() => { if (b.isConnected) Chisel.dust(b, 3, .5); }, 330 + late); if (linger) setTimeout(() => off(b), linger * 1000); }
  }
  function off(b) { if (!b.isConnected || b.classList.contains('off')) return; b.classList.add('off'); Chisel.drop(b, show); }
  // a click on somebody's picture says what they do; a second click, or one anywhere else, puts the card away
  var foldT = 0; const fold = ms => { foldT = performance.now() + ms; if (box) for (const b of [...box.children]) off(b); }; // a big title is coming: cards make room
  let what = null, shut = [0, '']; const hush = () => { if (!what) return; shut = [performance.now(), what.id_]; what.remove(); what = null; };
  addEventListener('pointerdown', e => { if (what && !what.contains(e.target)) hush(); }, true); addEventListener('resize', hush);
  return {
    ALL, hush, fold, get told() { return !!what; },
    tell(id, el, more) { // more: something that is only true here and now, like how many hits it takes
      const e = by[id]; if (!e || shut[1] === id && performance.now() - shut[0] < 60) return; hush(); const d = what = document.createElement('div'), t = document.createElement('div'), n = document.createElement('b'), s = document.createElement('span'); d.id = 'what'; d.className = 'stone'; d.id_ = id; d.setAttribute('role', 'status'); n.textContent = e.name; s.textContent = e.text; t.append(n, s); if (more) { const u = document.createElement('em'); u.textContent = more; t.append(u); } d.append(pic(e), t); document.body.append(d);
      const r = el.getBoundingClientRect(), box = (el.closest('#coming,#doors>div') || el).getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, right = box.right + 10 + w < innerWidth - 8; d.style.left = (right ? box.right + 10 : Math.max(8, box.left - 10 - w)) + 'px'; d.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2)) + 'px'; Chisel.land(d, { from: -26, time: 150, soft: .7, tilt: right ? 2 : -2 });
    }, has: id => !!met[id],
    meet(ids) { const l = ids.map(id => by[id]).filter(e => e && !met[e.id]); if (!l.length) return 0; for (const e of l) { met[e.id] = 1; if (Deep.FOES[e.id] && Deep.FOES[e.id].boss) line.unshift(e); else line.push(e); } keep(); show(); return l.length; },
    set linger(s) { linger = s; }, // in a battle that does not wait, cards leave by themselves
    clear() { line = []; if (box) for (const b of [...box.children]) off(b); },
    get isOpen() { return !!document.getElementById('codex'); },
    close() { const n = document.getElementById('codex'); if (n) n.remove(); },
    open() {
      if (document.getElementById('codex')) return; const n = document.createElement('div'); n.id = 'codex'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-label', 'Index'); const h = document.createElement('header'), t = document.createElement('h2'), c = document.createElement('span'), x = document.createElement('button'); t.textContent = 'Index'; t.className = 'carved'; x.className = 'stone red press'; c.textContent = `${ALL.filter(e => met[e.id]).length} of ${ALL.length} met`; x.textContent = 'Close'; x.onclick = () => this.close(); h.append(t, c, x); n.append(h);
      for (const [kind, l] of LIST) { const k = document.createElement('h3'), u = document.createElement('ul'); k.textContent = kind; if (kind === 'Enemies') { const w = document.createElement('small'); w.textContent = 'Gold hoops hold the tough ones together. They snap one by one, and the glass chips and cracks the closer it gets to breaking.'; k.append(w); } for (const [id] of l) { const e = by[id], li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'), yes = met[id]; if (!yes) li.className = 'no'; b.textContent = yes ? e.name : '?'; s.textContent = yes ? e.text : ''; li.append(pic(e), b, s); u.append(li); } n.append(k, u); }
      document.body.append(n); x.focus(); n.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); } });
    },
  };
})();
