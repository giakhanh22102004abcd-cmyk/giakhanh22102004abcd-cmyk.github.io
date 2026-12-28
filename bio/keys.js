/* The keys that bring one to him, made as his number is: slabs that stand on the front of the step, one of blue enamel and the others white,
   round at their edges, which catch the light of the window behind the visitor. Under a hand a key comes out a little; pressed, it goes in,
   and the words on it go along. They stay the keys of the page all the time; where nothing can be drawn, so do their slabs made of plain
   style (style.css). Lengths are dots of the page, y downwards. */
'use strict';
window.liveKeys = async function ({desk, home, keys, idle = false, after = 0, light, still}) {      // home: what they lie in; idle: a slab that only bears something, and is not to be pressed itself; after: how long it waits before it rises
  const {min, max, abs, round, ceil} = Math, FAR = 2.3, MANY = keys.length;
  const {canvas, gl, at, seen} = await window.kiln('tiles', light, `
    uniform vec4 slab[${MANY}], how[${MANY}]; uniform vec3 body;      // slab: the middle of each, and half its size; how: how deep its face lies (less than nothing: it comes out), how round its corners are, where along it a light runs, and 1 if it is blue, with half as much more when a hand is near; body: how thick they are, how round their edges, how much their faces bulge
    float edge(vec2 p, vec2 h, float r) { vec2 a = abs(p) - h + r; return length(max(a, 0.)) + min(max(a.x, a.y), 0.) - r; }      // how far it is to the edge of a slab, less than nothing inside
    vec2 slope(vec2 p, vec2 h, float r) { vec2 a = abs(p) - h + r, g = a.x > 0. && a.y > 0. ? normalize(a + 1e-4) : a.x > a.y ? vec2(1., 0.) : vec2(0., 1.); return g * vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.); }
    void main() {
      vec2 q = vec2(gl_FragCoord.x, view.y * view.z - gl_FragCoord.y) / view.z, run = (q - eye) / view.w; vec3 E = normalize(vec3(eye.x - q.x, q.y - eye.y, view.w));
      int it = 0; float least = 1e9; for (int i = 0; i < ${MANY}; i++) { float e = edge(q - slab[i].xy, slab[i].zw, how[i].y); if (e < least) { least = e; it = i; } }
      vec2 h = slab[it].zw; vec4 k = how[it]; float w = 1. / view.z, thick = body.x, face = k.x, r = k.y, blue = step(.75, k.w), warm = fract(k.w) * 2.; q -= slab[it].xy;      // from here on, all is seen from the middle of the nearest
      if (least > thick * 3. + 2.) { o = vec4(0.); return; }
      vec2 on = q + run * face, hit = on; float d = edge(on, h, r), top = clamp(.5 - d / w, 0., 1.), side = top, foot = thick; bool found = d < 0.; if (found) foot = face;
      if (d > -1.) for (int i = 1; i <= 10; i++) { float z = mix(face, thick, float(i) / 10.); vec2 a = q + run * z; float e = edge(a, h, r); side = max(side, clamp(.5 - e / w, 0., 1.)); if (!found && e < 0.) { found = true; hit = a; foot = z; } }
      float t = clamp(on.y / h.y * .5 + .5, 0., 1.), s = (q.x + q.y * .32 - k.z) / (h.y * .42), band = exp(-s * s) * .6;
      vec3 deepBlue = mix(mix(vec3(.140, .380, .945), vec3(.050, .268, .800), smoothstep(.05, .58, t)), vec3(.030, .240, .735), smoothstep(.5, 1., t)), base = mix(vec3(1.12, 1.12, 1.13) - vec3(.09, .06, .02) * warm, lin(deepBlue + vec3(.03, .05, .06) * warm), blue);
      // its face, round towards the edge, and with a slight bulge; and its side, darker the deeper it goes
      float in_ = clamp(1. + d / body.y, 0., 1.); vec2 g = slope(on, h, r) * in_, u = on / h; vec3 nt = normalize(vec3(g.x + body.z * u.x * u.x * u.x, -g.y - body.z * u.y, sqrt(max(1. - in_ * in_, 0.)) + .02)), ct = enamel(base, nt, E, mix(.25, 1., blue), band * mix(.4, 1., blue));
      vec2 gs = slope(hit, h, r); float deep = clamp((foot - face) / max(thick - face, .01), 0., 1.); vec3 ns = normalize(vec3(gs.x, -gs.y, .10)), stuff = mix(vec3(.800, .830, .870), vec3(.050, .185, .600), blue), cs = pow(lin(stuff) * (.55 + .45 * falls(ns).b / .115) * mix(1.05, .62, deep) + band * .10, vec3(1. / 2.2));
      // the shade it throws on the front, away from the window, and the dark right beside it
      vec2 low = q + run * thick; float high = thick - face, near = edge(low, h, r), thrown = edge(low - vec2(.50, .85) * high, h, r), shade = .17 * smoothstep(high * 1.0, -high * .70, thrown) + .15 * exp(-max(near, 0.) / (thick * .16));
      vec4 c = vec4(mix(vec3(.10, .13, .20), vec3(.050, .100, .300), blue) * shade, shade); c = mix(c, vec4(cs, 1.), side); c = mix(c, vec4(ct, 1.), top); o = c;
    }`);

  const all = keys.map(el => ({el, blue: el.matches('.call'), press: window.spring(900, 44), up: window.spring(260, 22), x: 0, y: 0, wide: 0, high: 0, round: 0}));
  let m = 0, ox = 0, oy = 0, eye = [0, 0, FAR], home_ = [0, 0], box = null, gone = false, frame = 0, last = 0, sweep = -1, sight = true;
  /* Where they are. A key that is pressed right now is measured as if it were not. */
  function measure() {
    for (const key of all) { key.el.style.removeProperty('--in'); key.now = ''; }
    const own = home.getBoundingClientRect(), dpr = devicePixelRatio || 1, snap = v => round(v * dpr) / dpr, areas = all.map(({el}) => el.getBoundingClientRect()), there = areas.filter(a => a.width); if (!there.length) return false;
    const pad = ceil(.05 * m + 6), x = snap(min(...there.map(a => a.left)) - own.left - pad), y = snap(min(...there.map(a => a.top)) - own.top - pad), wide = ceil(max(...there.map(a => a.right)) - own.left + pad - x), high = ceil(max(...there.map(a => a.bottom)) - own.top + pad - y), fine = min(dpr * (dpr < 2 ? 2 : 1), 3);
    all.forEach((key, i) => { const a = areas[i]; Object.assign(key, {x: a.left - own.left - x + a.width / 2, y: a.top - own.top - y + a.height / 2, wide: a.width / 2, high: a.height / 2, round: min(parseFloat(getComputedStyle(key.el).borderTopLeftRadius) || 0, a.height / 2)}); });
    box = {x, y, wide, high, fine}; Object.assign(canvas.style, {left: x + 'px', top: y + 'px', width: wide + 'px', height: high + 'px'}); canvas.width = round(wide * fine); canvas.height = round(high * fine);
    const a = desk.getBoundingClientRect(); home_ = [a.left - own.left - x, a.top - own.top - y]; return true;
  }
  const thick = () => .0150 * m, depth = ({press, up}) => press.x * thick() * .82 - up.x * .0060 * m;
  function paint() {
    if (!box || !m || !sight || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform4f(at.view, canvas.width / box.fine, canvas.height / box.fine, box.fine, FAR * m); gl.uniform3f(at.body, thick(), max(1.6, .0085 * m), .05); gl.uniform2f(at.eye, home_[0] + ox + eye[0] * m, home_[1] + oy - eye[1] * m);
    gl.uniform4fv(at.slab, all.flatMap(({x, y, wide, high}) => wide ? [x, y, wide, high] : [-1e5, -1e5, 1, 1])); gl.uniform4fv(at.how, all.flatMap(key => [depth(key), key.round, sweep < 0 ? -1e4 : (sweep * 3.2 - 1.6) * key.wide - (key.blue ? 0 : .9 * key.wide), +key.blue + .5 * min(.96, max(0, key.up.x))])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    for (const key of all) { const now = (depth(key) / (FAR * m)).toFixed(5); if (now !== key.now) { key.now = now; if (+now) key.el.style.setProperty('--in', now); else key.el.style.removeProperty('--in'); } }
  }
  const wake = () => { if (gone) return; if (still) { for (const {press, up} of all) { press.x = press.to; up.x = up.to; } return paint(); } if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  function loop(now) {
    frame = 0; if (gone) return; const dt = min(.05, max(0, (now - last) / 1000)); last = now; let busy = 0;
    if (sweep >= 0) { const was = sweep; sweep += dt / 1.1; busy = 1; if (was < .42 && sweep >= .42) for (const {blue, up} of all) if (blue) up.v += 44; if (sweep >= 1) sweep = -1; }      // where the light passes, the blue one gives a small jump
    for (let n = 4; n--;) for (const {press, up} of all) busy = max(busy, press.step(dt / 4), up.step(dt / 4));
    if (busy <= .002) for (const {press, up} of all) { press.x = press.to; up.x = up.to; press.v = up.v = 0; }
    paint(); if (busy > .002) frame = requestAnimationFrame(loop);
  }
  const ears = new AbortController(), hear = (who, what, act) => who.addEventListener(what, act, {passive: true, signal: ears.signal});
  const leave = () => { gone = true; cancelAnimationFrame(frame); ears.abort(); eyes.disconnect(); view.disconnect(); canvas.remove(); home.classList.remove('fired'); for (const {el} of all) el.style.removeProperty('--in'); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  if (!idle) for (const key of all) {
    hear(key.el, 'pointerenter', event => { if (event.pointerType === 'mouse') { key.up.to = 1; wake(); } }); hear(key.el, 'pointerleave', () => { key.up.to = key.press.to = 0; wake(); });
    hear(key.el, 'pointerdown', event => { if (event.button) return; key.press.to = 1; key.up.to = 0; wake(); });
    hear(key.el, 'keydown', event => { if (event.key === 'Enter' || event.key === ' ') { key.press.to = 1; wake(); } }); for (const what of ['keyup', 'blur']) hear(key.el, what, () => { key.press.to = 0; wake(); });
  }
  for (const what of ['pointerup', 'pointercancel']) hear(window, what, () => { for (const key of all) if (key.press.to) { key.press.to = 0; wake(); } });
  hear(canvas, 'webglcontextlost', leave); hear(desk, 'lost', leave);
  const rise = () => all.forEach(({up}, i) => { up.x = up.to = -2; setTimeout(() => { if (up.to < 0) up.to = 0; wake(); }, after + 80 * i); });      // flat at first, they rise out of the front, one after the other
  const eyes = new ResizeObserver(() => { if (!gone && box && measure()) paint(); }), view = new IntersectionObserver(([{isIntersecting}]) => { sight = isIntersecting; if (sight && !gone) paint(); });      // out of sight, nothing is drawn
  const finer = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { if (gone) return; if (box && measure()) paint(); finer(); }, {once: true}); finer();      // taken to another screen, with other dots
  return {
    canvas, leave,
    show() { if (!measure()) throw new Error('no keys'); home.prepend(canvas); paint(); const t = performance.now(); paint(); seen(); const took = performance.now() - t; if (!still) { rise(); paint(); } home.classList.add('fired'); for (const {el} of all) eyes.observe(el); eyes.observe(home); view.observe(canvas); return took; },      // tells how long one picture takes
    shine() { if (still || !box || sweep >= 0) return; sweep = 0; wake(); },
    dip(el) { const key = all.find(key => key.el === el); if (still || !box || !key) return; key.press.to = 1; wake(); setTimeout(() => { key.press.to = 0; wake(); }, 140); },      // something lands on one of them
    pose({run = -1, ups = [], pressed = []} = {}) { sweep = run; all.forEach((key, i) => { key.up.x = key.up.to = ups[i] || 0; key.press.x = pressed[i] || 0; }); gone = true; paint(); },      // held still, for a picture of it
    at(m_, ox_, oy_, eye_) { if (gone) return; const moved = m !== m_ || ox !== ox_ || oy !== oy_; if (!moved && max(abs(eye[0] - eye_[0]), abs(eye[1] - eye_[1])) < 2e-4) return; [m, ox, oy, eye] = [m_, ox_, oy_, [...eye_]]; if (moved && box) measure(); paint(); }
  };
};
