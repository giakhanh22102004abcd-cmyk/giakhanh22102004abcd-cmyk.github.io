/* What the robot works with. Its computer throws screens of light into the air, on which one sees what it writes and how that learns;
   and with a plan in light before it, it puts together a small one of its own kind, writes a program for it, and switches it on. From then on the
   little one does as it does, a moment later, and goes to work: it dials his number.
   robot.js owns the picture and says what happens when; here is what the things look like, and how they move. Lengths are metres, as there. */
'use strict';
window.liveLab = ({desk, canvas, spring, mul, joint, move, at, hand, clock, line, press, puff, noise, OAK, MOODS, SHAPES}) => {
  const {PI, sin, cos, min, max, abs, floor, random, exp, sqrt} = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = x => x * x * (3 - 2 * x), make = (name, html = '') => { const el = document.createElement('i'); el.className = name; el.innerHTML = html; return el; }, english = () => document.documentElement.lang === 'en';

  /* The screens. Each has a place in the room and is turned a little towards the robot; from its computer the light goes up to them. */
  let fine = 2; const light = make('light', '<svg aria-hidden="true"><defs><linearGradient id="ray" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#5fa8ff" stop-opacity=".62"/><stop offset="1" stop-color="#3d86ff" stop-opacity=".10"/></linearGradient></defs></svg>'), rays = light.firstChild, screens = new Map(); let lit = 0;
  const NET = (() => {                        // a small net of neurons: three, four, four, two
    const rows = [3, 4, 4, 2].map((n, i) => Array.from({length: n}, (_, k) => [14 + i * 24, 32 + (k - (n - 1) / 2) * 15])), lines = rows.slice(1).flatMap((row, i) => row.flatMap(([x, y], k) => rows[i].map(([u, v], j) => `<path style="--t:${((i * 3 + j + k * 2) % 7) / 7}" d="M${u} ${v}L${x} ${y}"/>`)));
    return `<svg viewBox="0 0 100 64">${lines.join('')}${rows.flatMap((row, i) => row.map(([x, y], k) => `<circle style="--t:${((i * 2 + k * 3) % 7) / 7}" cx="${x}" cy="${y}" r="3.1"/>`)).join('')}</svg>`;
  })();
  // His three projects: a leaf that is looked over, spot by spot; hives that are listened to; people whose heart is watched. Each time one is picked out
  const LEAF = '<svg viewBox="0 0 100 52"><path class="skin" d="M8 29C20 7 60 2 94 23 66 47 26 51 8 29z"/><path class="rib" d="M2 31Q44 27 94 23M24 28.6 36 13M24 28.6 38 43M40 27.4 54 10M40 27.4 55 42M57 26 70 11.5M57 26 71 38"/><circle class="spot" cx="33" cy="21" r="3.6"/><circle class="spot" cx="61" cy="33" r="4.4"/><path class="box" d="M24 12h18v18H24z"/><path class="box" style="--t:1" d="M51 23h20v20H51z"/><rect class="scan" y="1" width="3.4" height="49" rx="1.7"/></svg>';
  const BEES = `<svg viewBox="0 0 100 52">${Array.from({length: 17}, (_, i) => `<rect class="bar" style="--t:${(i * 7 % 17) / 17};--h:${(.35 + .65 * abs(sin(i * 1.9 + .6))).toFixed(2)}" x="${6 + i * 5.3}" y="1" width="2.7" height="20" rx="1.35"/>`).join('')}${[20, 50, 80].map((x, i) => `<g class="one${i === 1 ? ' pick' : ''}" transform="translate(${x} 38)"><path d="M-11 12C-11 -1 -6 -10 0 -10S11 -1 11 12z"/><path class="band" d="M-7.6 -3.4H7.6M-10.2 3.6H10.2"/><circle class="door" cy="8.2" r="2.3"/></g>`).join('')}</svg>`;
  const HEART = `<svg viewBox="0 0 100 52"><path class="beat dim" d="M0 15H20L25 9 30 15H37L42 1 48 27 53 15H64L69 10 74 15H100"/><path class="beat" pathLength="100" d="M0 15H20L25 9 30 15H37L42 1 48 27 53 15H64L69 10 74 15H100"/>${[12, 31, 50, 69, 88].map((x, i) => `<g class="one${i === 3 ? ' pick' : ''}" transform="translate(${x} 40)"><circle cy="-4.4" r="4"/><path d="M-7 10C-7 3.4 -4 1.4 0 1.4S7 3.4 7 10z"/></g>`).join('')}</svg>`;
  const KINDS = {
    leaf: name => `<b>${name}</b>${LEAF}<em>${english() ? '97.4%' : '97,4%'}</em>`, bees: name => `<b>${name}</b>${BEES}`, heart: name => `<b>${name}</b>${HEART}`,
    eq: () => `<div class="bars">${Array.from({length: 8}, (_, i) => `<i style="--t:${(i * 5 % 8) / 8};--h:${(.45 + .55 * abs(sin(i * 1.7 + 1))).toFixed(2)}"></i>`).join('')}</div>`,      // how loud the music is, from low to high
    code: name => `<b>${name}</b><div class="lines"></div>`, net: name => `<b>${name}</b>${NET}<em>12%</em>`, plan: name => `<b>${name}</b><div class="grid"></div><div class="ring"></div>`,
    sum: name => { const gaps = name.split(' ').length - 1, n = name.length - gaps; let i = 0; return `<div class="sum" style="--f:${Math.min(13.2, 86 / (.63 * n + .30 * gaps)).toFixed(2)}">${[...name].map(c => c === ' ' ? '<u></u>' : `<em style="--i:${i++}">${c}</em>`).join('')}</div>`; }      // his number, figure by figure
  };
  const lay = () => {                         // where they stand on the page, seen from wherever the eye is
    if (!screens.size) return; const [px, py] = at(lap()), k = scale();
    for (const [, s] of screens) { const [x, y] = at(s.spot()); Object.assign(s.el.style, {left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: (s.wide * k).toFixed(1) + 'px', height: (s.high * k).toFixed(1) + 'px'}); if (s.kind === 'sum') { s.ray.setAttribute('points', `${px - 3},${py} ${px + 3},${py} ${x + s.wide * k * .47},${y + s.high * k * .46} ${x - s.wide * k * .47},${y + s.high * k * .46}`); continue; } const way = s.left ? 1 : -1, a = x + way * s.wide * k * .46, b = x - way * s.wide * k * .42; s.ray.setAttribute('points', `${px - 3},${py} ${px + 3},${py} ${a},${y + s.high * k * .44} ${b},${y + s.high * k * .48} ${b},${y - s.high * k * .30} ${a},${y - s.high * k * .34}`); }
  };
  let lap = () => [0, 0, 0], scale = () => 0;
  const opens = (left, kind, name, spot, wide, high) => {      // left: on which side of it; spot: where in the room
    closes(left); if (!light.isConnected) canvas.before(light); const el = make(`screen ${kind}${left ? ' left' : ''}`, `<span>${KINDS[kind](name)}</span>`), ray = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); ray.setAttribute('fill', 'url(#ray)'); rays.append(ray); fine = devicePixelRatio > 2.2 ? 3 : 2; el.style.setProperty('--k', fine); el.setAttribute('aria-hidden', 'true');
    screens.set(left, {el, ray, kind, left, spot, wide, high, far: 0, up: 0}); if (kind === 'plan') canvas.before(el); else canvas.after(el); lay(); return el;
  };
  const closes = left => { for (const [key, s] of [...screens]) if (left === undefined || key === left) { screens.delete(key); s.el.classList.add('off'); s.ray.remove(); setTimeout(() => s.el.remove(), 260); } if (!screens.size) light.remove(); };
  // The figures leave their screen one after the other and fly down to where they belong. xs: where that is on the page, y: how high, size: how large they are there; each: how long after the one before, long: how long one is on its way. Says when the last one is there
  const shoots = (left, xs, y, size, each = .08, long = .43) => {
    const s = screens.get(left), figures = s ? [...s.el.querySelectorAll('em')] : []; if (figures.length !== xs.length) return 0; const a = desk.getBoundingClientRect();
    figures.forEach((el, i) => setTimeout(() => {
      if (!el.isConnected || !desk.isConnected) return; const b = el.getBoundingClientRect(), x0 = (b.left + b.right) / 2 - a.left, y0 = (b.top + b.bottom) / 2 - a.top, k = b.height / size, fly = make('shot', `<b>${el.textContent}</b>`); fly.style.fontSize = size + 'px'; desk.append(fly); el.classList.add('gone');
      const at_ = (x, y, k) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(3)})`, dx = xs[i] - x0, dy = y - y0;
      fly.animate?.([{transform: at_(x0, y0, k), easing: 'cubic-bezier(.2,.7,.5,1)'}, {transform: at_(x0 + dx * .06, y0 - size * .34, k * 1.18), offset: .30, easing: 'cubic-bezier(.6,0,.9,.55)'}, {transform: at_(xs[i], y0 + dy, 1)}], {duration: long * 1000, fill: 'forwards'});
      setTimeout(() => { noise('key'); fly.classList.add('home'); setTimeout(() => fly.remove(), 420); }, long * 1000);
    }, i * each * 1000)); return (xs.length - 1) * each + long;
  };
  const COLOURS = [[/^(&quot;.*?&quot;|'[^']*')/, 's'], [/^#.*/, 'c'], [/^\d+([.,]\d+)?%?/, 'n'], [/^(import|def|if|for|in|return|True|while)\b/, 'k'], [/^\p{L}[\p{L}\d_]*(?=\()/u, 'f'], [/^\p{L}[\p{L}\d_]*/u, '']];
  const writes = (left, text, how = '') => {     // one line more; how: 'bad', or 'good'
    const box = screens.get(left)?.el.querySelector('.lines'); if (!box) return; let rest = text, html = ''; while (rest) { const [, name, hit] = COLOURS.map(([is, name]) => [is, name, is.exec(rest)?.[0]]).find(([, , hit]) => hit) || [0, '', rest[0]]; html += hit === ' ' ? hit : `<s class="${name}">${hit}</s>`; rest = rest.slice(hit.length); }
    const p = make('row ' + how, html || '&nbsp;'); p.style.setProperty('--n', text.length); box.append(p); while (box.children.length > 9) box.firstChild.remove();
  };
  const flips_ = (left, way = 1) => { const s = screens.get(left); if (s) { s.far = way; s.el.firstChild.animate?.([{translate: '0 0'}, {translate: `${way * 9 / fine}% 0`, filter: 'brightness(1.6)'}, {translate: '0 0'}], {duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)'}); } };      // a hand has gone over it
  const learns = left => { const s = screens.get(left); if (s) { s.learns = .001; s.el.classList.add('busy'); } };

  /* The little one: the same body, smaller, in white, with a light on its chest. Its parts come one after the other. */
  const SIZE = .54, parts = {body: spring(0, 120, 13), legs: spring(0, 120, 13), arms: spring(0, 130, 13), head: spring(0, 120, 13)}, own = {turn: spring(0, 60, 12), yaw: spring(0, 80, 13), nod: spring(0, 90, 14), tilt: spring(0, 80, 11), lean: spring(0, 80, 11), squash: spring(0, 420, 17), back: spring(0, 70, 11), open: spring(0, 700, 50), glad: spring(0, 300, 34), power: spring(0, 60, 15), fade: spring(1, 60, 15), talk: spring(0, 260, 30)}, arms = [0, 1].map(() => [spring(.30, 110, 13), spring(-.12, 110, 12), spring(.25, 100, 14)]), face = MOODS.calm.map((v, i) => spring(v, i === 2 ? 420 : 260, 26));
  const all = [...Object.values(parts), ...Object.values(own), ...arms.flat(), ...face], kid = {on: false, awake: false, copies: false, at: [0, OAK, 0], up: 0, whirl: 0, flip: 0, hop: null, way: [], aim: null, wave: 0, mood: 'calm', shape: 0, ghost: 0, until: 0, blinks: 0, blinked: -9, plan: [], voice: 0};
  const soon = (after, act) => kid.plan.push({at: clock() + after, act}), moods = (what = 'calm', long = 0) => { kid.mood = what; MOODS[what].forEach((v, i) => { face[i].to = v; }); kid.shape = SHAPES[what] || 0; if (long) soon(long, () => { if (kid.mood === what) moods(); }); }, reach = (which, ...how) => which.forEach(arm => arm.forEach((s, k) => { s.to = how[k]; })), rests = () => reach(arms, .30, -.12, .25);
  const begins = where => { kid.plan.length = kid.way.length = 0; Object.assign(kid, {on: true, awake: false, copies: false, at: [...where], up: 0, whirl: 0, flip: 0, hop: null, aim: null, wave: 0, ghost: 0, until: 0, gone: false}); for (const s of Object.values(parts)) s.x = s.v = s.to = 0; for (const s of Object.values(own)) s.x = s.v = s.to = 0; own.fade.x = own.fade.to = 1; own.back.x = own.back.to = PI; rests(); moods(); own.nod.x = own.nod.to = .20; arms.flat().forEach(s => { s.x = s.to; }); };
  const wakes = () => {                       // it is switched on: its light flickers, its eyes open, and it looks about
    own.power.to = 1; own.power.x = .5; soon(.10, () => { own.power.x = .15; }); soon(.22, () => { own.power.x = .8; }); soon(.35, () => { own.power.x = .3; }); soon(.55, () => { own.open.to = .45; own.nod.to = 0; }); soon(.70, () => { own.open.to = .08; }); soon(.95, () => { own.open.to = 1; moods('wow', 1.4); kid.awake = true; own.squash.v = -1; });
    soon(1.25, () => { kid.aim = [kid.at[0] - .5, OAK + .2, .4]; }); soon(1.75, () => { kid.aim = 'him'; }); soon(2.35, () => { kid.aim = null; moods('laugh', 1.2); hops(.050); });
  };
  const jumps = (to, top, then) => { const g = 7.5, from = [...kid.at], rises = max(from[1], to[1]) + top - from[1], v = sqrt(2 * g * rises); own.squash.v = -1.6; kid.hop = {from, to, v, t: 0, long: v / g + sqrt(2 * max(1e-6, from[1] + rises - to[1]) / g), then}; }, hops = (top, then) => jumps([...kid.at], top, then);
  const walks = (points, then) => { kid.way = points.map(p => [...p]); kid.then = then; kid.hop || onward(); }, onward = () => { const next = kid.way.shift(); if (!next) { const {then} = kid; kid.then = null; return then?.(); } const {top = .045, hard = 0} = next[3] || {}; jumps(next.slice(0, 3), top, () => { if (hard) press(next[0], hard); onward(); }); };
  // Down onto his number, over all of its figures, and up again
  const works = (back, then) => {
    const way = line(); if (!way) return false; const {xs, y} = way; kid.copies = false; kid.aim = [xs[0], y, .3]; walks([[clamp(xs[0] + .04, kid.at[0] - .12, kid.at[0] + .10), OAK, -.018], ...xs.map((x, i) => [x, y, .003, {top: i ? .040 : .060, hard: .8}])], () => { moods('star', 1.4); kid.aim = null; kid.whirl = 1; hops(.09, () => { press(kid.at[0], .8); soon(.35, () => { press(0, 0); walks([[back[0] + .02, OAK, -.02, {top: .075}], [...back, {top: .04}]], then); }); }); }); return true;
  };
  const leaves = () => { if (!kid.on || kid.gone) return; kid.gone = true; kid.copies = false; kid.plan.length = 0; if (!kid.awake) { own.fade.to = 0; kid.ghost = 1; soon(.6, () => { kid.on = false; }); return; } kid.aim = null; moods('laugh'); kid.wave = 1.5; soon(1.7, () => { kid.ghost = 1; kid.rises = 1; own.fade.to = 0; puff('star', 3, at([kid.at[0], kid.at[1] + .24, kid.at[2]])); }); soon(2.6, () => { kid.on = false; }); };      // it goes back into the light it came from

  const past = []; let guide = null;          // what the large one did a moment ago
  const follows = (now, dt) => {
    past.push([clock(), now]); while (past.length > 2 && past[1][0] < clock() - .30) past.shift(); guide = past[0][1]; if (!kid.copies || !kid.awake) return;
    arms.forEach((arm, i) => arm.forEach((s, k) => { s.to = guide.arms[i][k]; })); own.tilt.to = guide.tilt; own.lean.to = guide.lean; own.squash.to = guide.squash; own.yaw.to = guide.yaw * .8; own.nod.to = guide.nod; own.turn.to = guide.turn; kid.whirl = guide.whirl; kid.flip = guide.flip; if (guide.mood !== kid.mood) moods(guide.mood); if (!kid.hop) { if (kid.up > 0 && guide.up <= 0) own.squash.v = 2; kid.up = guide.up * .62; }
  };
  function step(dt, now) {
    let busy = 0; for (const [, s] of screens) if (s.learns) { s.learns = min(1, s.learns + dt / 5.2); const e = ease(s.learns), v = 12 + 85.4 * e; if (s.said !== v.toFixed(1)) { s.said = v.toFixed(1); s.el.querySelector('em').textContent = `${english() ? s.said : s.said.replace('.', ',')}%`; } if (s.learns === 1) { s.learns = 0; s.el.classList.remove('busy'); s.el.classList.add('done'); } busy = 1; }
    if (tool.el) { const [x, y] = at(hand(tool.i)); tool.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(tool.turn + .5 * sin(clock() * 21) * tool.busy).toFixed(3)}rad)`; busy = 1; } if (plan.on || plan.show.x > .01) { plan.show.step(dt); plan.apart.step(dt); plan.turn += dt * plan.fast; plan.fast += (.9 - plan.fast) * min(1, dt * 1.6); busy = 1; }
    if (!kid.on) { past.length = 0; return busy; } const t = clock(); for (const due of kid.plan.filter(p => p.at <= t)) { const i = kid.plan.indexOf(due); if (i >= 0) { kid.plan.splice(i, 1); due.act(); } } follows(now, dt);
    if (kid.hop) { const h = kid.hop; h.t += dt; const e = min(1, h.t / h.long); kid.at[0] = h.from[0] + (h.to[0] - h.from[0]) * e; kid.at[1] = h.from[1] + h.v * h.t - 3.75 * h.t * h.t; kid.at[2] = h.to[2] > h.from[2] ? h.from[2] + (h.to[2] - h.from[2]) * clamp(e * 1.9) : h.from[2] + (h.to[2] - h.from[2]) * clamp(e * 1.9 - .9); if (e >= 1) { kid.at = [...h.to]; kid.hop = null; own.squash.v = 2.4; h.then?.(); } }
    if (!kid.copies) {
      const [x, y, z] = kid.aim === 'him' ? [now.at[0], OAK + .28, now.at[2] + .22] : kid.aim || [0, OAK + .30, 2.3], a = Math.atan2(x - kid.at[0], z - kid.at[2]), b = Math.atan2(y - kid.at[1] - .11, Math.hypot(x - kid.at[0], z - kid.at[2])); if (kid.awake) { own.yaw.to = clamp(a, -1.1, 1.1); own.nod.to = clamp(b * .8, -.40, .34); own.turn.to = kid.hop && abs(kid.hop.to[0] - kid.hop.from[0]) > .02 ? clamp((kid.hop.to[0] - kid.hop.from[0]) * 9, -1, 1) : clamp(a * .4, -.45, .45); }
      kid.whirl = max(0, kid.whirl - dt / .44); if (kid.wave > 0) { kid.wave -= dt; reach([arms[0]], 1.90, .50 + .50 * sin(kid.wave * 15), .15); if (kid.wave <= 0) rests(); } else if (kid.awake && kid.hop) reach(arms, 1.5, .2, .3); else if (kid.awake && !kid.holds) rests();
    }
    if (kid.rises) { kid.rises += dt; kid.up += dt * .16; } own.talk.to = kid.voice > 0 ? 1 : 0; if (kid.awake && t > kid.blinks) { kid.blinked = t; kid.blinks = t + 1.6 + random() * 3; } if (kid.until && t > kid.until && !kid.hop && !kid.copies) { kid.until = 0; leaves(); }
    for (const s of all) busy = max(busy, s.step(dt)); return kid.awake || kid.hop || kid.plan.length || kid.ghost ? 1 : busy;
  }

  /* The plan it works from: the little one in light, taken apart, turning above the screen */
  const plan = {on: false, show: spring(0, 90, 15), apart: spring(1, 50, 13), turn: 0, fast: .9, at: () => [0, 0, 0]}, tool = {el: null, i: 0, turn: 0, busy: 0};
  const shift = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], none = [.0001, 0, 0, 0, 0, .0001, 0, 0, 0, 0, .0001, 0, 0, .1, 0, 1], things = [none, none, none, none, none];
  const body_ = ({turn, squash = 0, way = 0, nod = 0, lean = 0, tilt = 0, back = 0, whirl = 0, flip = 0, have = [1, 1, 1], from = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], breath = 0}) => {      // its joints. have: how far its body, its legs and its head have come; from: where from
    const base = mul(joint([0, 0, 0], turn + 2 * PI * ease(whirl), 0, 0, 1 + squash * .35, 1 - squash * .7 - breath * .006), joint([0, .19, 0], 0, -2 * PI * ease(flip), 0)), comes = (m, i, pivot) => { const e = have[i], k = 1 - e, [x, y, z] = from[i]; return k < .0005 && k > -.0005 ? m : mul(shift(x * k, y * k + .30 * k * e, z * k), mul(m, joint(pivot, k * 2.6, 0, k * 1.1, clamp(e * 2.4, .0001, 1), clamp(e * 2.4, .0001, 1)))); };
    const body = mul(base, joint([0, .06, 0], way * .2, 0, lean)), head = mul(body, joint([0, .186, 0], way * .8 + back, -nod, tilt)), foot = s => comes(mul(base, joint([.041 * s, .035, 0], 0, 0, 0)), 1, [.041 * s, .04, 0]); return [foot(-1), comes(body, 0, [0, .11, 0]), comes(head, 2, [0, .258, 0]), foot(1)];
  };
  const looks = extra => ({shades: 0, holds: [0, 0], grips: [0, 0, 0, 0, 0, 0, 0, 0], thumbs: [0, 0], whip: [0, 0], glow: [0, 0, 0, 0], tell: 0, wink: 0, spin: 0, feel: [0, 0, 0, 0], ...extra});
  // draw: robot.js draws the same solids once more, with these joints, there. mirrored: in the wood
  const paint = (draw, mirrored) => {
    const t = clock(); if (kid.on) {
      const up = kid.up, have = [parts.body.x, parts.legs.x, parts.head.x], [feet, body, head, other] = body_({turn: own.turn.x, squash: own.squash.x, way: own.yaw.x - own.turn.x * .6, nod: own.nod.x, lean: own.lean.x + (kid.awake ? .02 * sin(t * 1.3) : 0), tilt: own.tilt.x + (kid.awake ? .03 * sin(t * .9 + 1) : 0), back: own.back.x, whirl: kid.whirl, flip: kid.flip, have, from: [[.55, .30, .10], [0, .05, 0], [.45, .45, .10]], breath: kid.awake ? sin(t * 2.6) : 0}), lids = t - kid.blinked < .13 ? .06 : 1;
      if (!mirrored || kid.at[1] >= OAK - .001 && kid.at[2] < 0) draw(looks({stand: mirrored ? [kid.at[0], OAK, kid.at[2]] : [...kid.at], size: SIZE, up: mirrored ? up + kid.at[1] - OAK : up, joint: [...feet, ...body, ...head, ...other, ...things.flat()], arm: arms.flatMap(arm => [...arm.map(s => s.x), clamp(1 - parts.arms.x, 0, 1)]), ...kid.copies && guide?.grips && {grips: guide.grips, thumbs: guide.thumbs, shades: guide.shades}, lump: [...move(body, [0, .112, 0]), .060, ...move(head, [0, .258, 0]), .080], gaze: [clamp((kid.aim ? .008 : 0) * Math.sign(own.yaw.to - own.yaw.x), -.02, .02), 0, clamp(own.open.x, 0, 1.3) * lids, clamp(own.glad.x)], feel: [face[0].x, clamp(face[1].x), max(face[2].x, -.3), kid.awake ? kid.shape : 0], cheek: clamp(face[3].x), lip: [face[4].x, clamp(face[5].x, 0, 1.2), max(face[6].x, .1), clamp(face[7].x) * clamp(own.open.x)], brow: [face[8].x, face[9].x, face[10].x, clamp(own.open.x)], mouth: [clamp(own.talk.x), kid.voice, 0], spark: kid.awake ? .35 + .35 * sin(t * 3) : own.power.x > .4 && own.power.to ? 1 : 0, kid: [1, kid.ghost ? own.fade.x : 0, clamp(own.power.x), 0]}));
    }
    if (!mirrored && plan.show.x > .01) {
      const a = plan.apart.x, [feet, body, head, other] = body_({turn: plan.turn}), lifts = (m, y) => mul(shift(0, y * a, 0), m); draw(looks({stand: plan.at(), size: .40 * clamp(plan.show.x, .01, 1.2), up: 0, joint: [...lifts(feet, -.055), ...body, ...lifts(head, .085), ...lifts(other, -.055), ...things.flat()], arm: [.95 * a + .3, -.1, .1, 0, .95 * a + .3, -.1, .1, 0], lump: [0, .1, 0, .001, 0, .2, 0, .001], gaze: [0, 0, 1, 0], cheek: 0, lip: [0, 0, 1, 0], brow: [0, 0, 0, 0], mouth: [0, 0, 0], spark: 0, kid: [2, clamp(plan.show.x), 1, 0]}));
    }
  };
  const sparks = where => { noise('spark'); const [x, y] = at(where), el = make('sparks', Array.from({length: 9}, () => `<b style="--a:${(random() * 360).toFixed(0)}deg;--d:${(.5 + random() * .7).toFixed(2)}"></b>`).join('')); Object.assign(el.style, {left: x + 'px', top: y + 'px'}); desk.append(el); setTimeout(() => el.remove(), 520); };
  const takes = (i, turn = 0) => { tool.el?.remove(); tool.el = i < 0 ? null : make('tool', '<svg viewBox="0 0 12 40"><rect x="3" y="0" width="6" height="15" rx="2.6" fill="#1f55e0"/><path d="M4.6 1.6v11.6M7.4 1.6v11.6" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/><path d="M5.1 15h1.8v18l.9 3.6H4.2l.9-3.6z" fill="#b9c1cd"/></svg>'); tool.i = max(0, i); tool.turn = turn; tool.busy = 0; if (tool.el) desk.append(tool.el); };
  // Everything stops here: what is finished stays, what is not goes out
  const stops = () => { closes(); takes(-1); plan.on = false; plan.show.to = 0; if (kid.on && !kid.awake) leaves(); else if (kid.on) { kid.copies = false; if (!kid.until) kid.until = clock() + 14; } };

  return {
    kid, own, parts, tool, plan, arms, step, paint, opens, closes, shoots, writes, learns, turns: flips_, begins, wakes, works, leaves, sparks, takes, stops, moods, soon, reach, rests, hops: top => hops(top), lay, size: SIZE,
    place(lap_, scale_) { lap = lap_; scale = scale_; },
    get busy() { return kid.on || screens.size > 0; },
    // What of the room it takes up: from where to where, for the picture to be large enough
    box() { if (!kid.on && plan.show.x < .01) return null; const xs = [], ys = [], zs = []; if (kid.on) { xs.push(kid.at[0] - .12, kid.at[0] + .12); ys.push(kid.at[1] - .02, kid.at[1] + kid.up + .26); zs.push(kid.at[2]); } if (plan.show.x > .01) { const [x, y, z] = plan.at(); xs.push(x - .09, x + .09); ys.push(y - .04, y + .20); zs.push(z); } return [min(...xs), max(...xs), min(...ys), max(...ys), min(...zs)]; },
    shades: () => kid.on && kid.at[2] < .01 && kid.at[1] >= OAK - .001 ? [kid.at[0], kid.at[2], max(0, kid.at[1] + kid.up - OAK) + .004, .9 * clamp(parts.body.x) * (kid.ghost ? own.fade.x : 1)] : null,
    leave() { closes(); takes(-1); light.remove(); }
  };
};
