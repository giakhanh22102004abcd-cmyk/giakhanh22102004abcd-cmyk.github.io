/* His number, cast in blue enamel: every figure is a solid thing that stands on the front of the step, round at its edges, which catch
   the light of the window behind the visitor. It is seen by the same eye as the room. A figure comes out to meet whoever is near it,
   and all of them go in when they are pressed. The number itself stays the words of the page, right below, to be pressed, marked and
   read aloud; where nothing can be drawn, the figures made of plain style (style.css) stay. Lengths are dots of the page, y downwards. */
'use strict';
/* The kiln, for his number and for the keys (keys.js): a canvas on which something cast in this enamel is drawn. What it looks like from every
   spot is told by the words that come along (GLSL); here is what they have in common: what falls on it, and what is mirrored in it.
   view: how wide and high the canvas is, how many dots of the screen one of the page has, how far away the eye is; eye: where it looks straight ahead. */
window.kiln = async function (name, light, words) {
  const canvas = document.createElement('canvas'); canvas.className = name; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: false, depth: false}); if (!gl) throw new Error('no WebGL 2');
  if (!light.complete || !light.naturalWidth) await light.decode();
  const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, `#version 300 es
    void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1., 0., 1.); }`], [gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float; precision highp int; precision highp sampler2D; const float PI = 3.14159265;
    uniform sampler2D light; uniform vec4 view; uniform vec2 eye; out vec4 o;
    vec3 around(vec3 d, float soft) {
      vec2 s = vec2(fract(atan(d.x, -d.z) / (2. * PI)), .5 - asin(clamp(d.y, -1., 1.)) / PI);
      s = soft > .5 ? vec2(clamp(s.x, .008, .992) * .5, 2./3. + clamp(s.y, .016, .984) / 3.) : vec2(clamp(s.x, .004, .996), clamp(s.y, .008, .992) * 2./3.);
      return pow(textureLod(light, s, 0.).rgb, vec3(2.2)) * 2.4;
    }
    vec3 falls(vec3 n) {                      // the light that falls on something that faces this way
      return max(vec3(.0851, .0813, .0762) + vec3(.0385, .0433, .0466) * n.y + vec3(.0340, .0362, .0379) * n.z - vec3(.0229, .0242, .0254) * n.x - vec3(.0162, .0170, .0177) * n.x * n.y
        + vec3(.0168, .0178, .0186) * n.y * n.z + vec3(.0077, .0079, .0080) * (3. * n.z * n.z - 1.) - vec3(.0342, .0359, .0373) * n.x * n.z + vec3(.0056, .0052, .0048) * (n.x * n.x - n.y * n.y), 0.);
    }
    vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
    float part(float a, vec2 of) { float w = clamp(fwidth(a), .02, 1.2); return clamp((min(of.y, a + w * .5) - max(of.x, a - w * .5)) / w, 0., 1.); }      // how much of this dot sees something that reaches from one angle to another
    vec3 enamel(vec3 base, vec3 n, vec3 E, float tint, float run) {      // tint: how much of the colour of the light one sees on it; run: a light that runs over it
      vec3 r = reflect(-E, n), sharp = vec3(.10), soft = sharp; float F = pow(1. - clamp(dot(E, n), 0., 1.), 5.); if (r.z > 0.) { sharp = around(r, 0.); soft = around(r, 1.); }      // what looks towards the front sees nothing but white
      float lamp = r.z > -.2 ? part(atan(r.x, max(r.z, .02)), vec2(-.62, .06)) * part(asin(clamp(r.y, -1., 1.)), vec2(.24, .74)) : 0.;      // the window behind the visitor, a little to the left: a clear line of light along every edge that faces it
      vec3 light_ = falls(n); light_ = mix(vec3(dot(light_, vec3(.3333))), light_, tint); vec3 c = base * light_ / .133 + (soft * (.008 + .07 * F) + sharp * (.007 + .05 * F)) / .118 + lamp * .85 + run * (.10 + 1.6 * max(dot(n, vec3(-.45, .80, .10)), 0.));
      return pow(clamp(c / (1. + .08 * c * c), 0., 1.), vec3(1. / 2.2));
    }
    ${words}`]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); return s; });
  gl.linkProgram(p); const aside = gl.getExtension('KHR_parallel_shader_compile'), at = {};
  while (aside && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 12));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map(s => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
  gl.useProgram(p); for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const {name} = gl.getActiveUniform(p, i); at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
  gl.bindVertexArray(gl.createVertexArray());
  const texture = unit => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0); gl.uniform1i(at.light, 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, light);
  return {canvas, gl, at, texture, seen() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }};      // seen: waits until what was drawn is there
};
window.spring = (stiff, damp) => ({x: 0, v: 0, to: 0, stiff, damp, step(dt) { this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt; this.x += this.v * dt; return Math.abs(this.v) * .05 + Math.abs(this.to - this.x); }});

window.liveNumber = async function ({desk, number, light, still}) {
  const {min, max, abs, exp, round, ceil, sqrt, sin, PI} = Math, FAR = 2.3, MANY = 14, word = number.querySelector('span');
  const {canvas, gl, at, texture, seen} = await window.kiln('figures', light, `
    uniform sampler2D field; uniform vec4 body;      // how thick the figures are, how round, how far they are pressed in, and where along them a light runs
    uniform vec2 line; uniform vec3 figure[${MANY}]; uniform int many, told;      // line: where the figures begin and end, from above; figure: where each of them begins, how far it comes out, and how far it sinks under somebody's feet; told: which one is being read out
    float away(vec2 q) { return texture(field, q / view.xy).r; }      // how far it is to the edge of a figure, less than nothing inside
    vec2 slope(vec2 q) { float e = max(.5, 1.3 / view.z); vec2 g = vec2(away(q + vec2(e, 0.)) - away(q - vec2(e, 0.)), away(q + vec2(0., e)) - away(q - vec2(0., e))); return g / max(length(g), 1e-3); }
    int which(float x) { int it = 0; for (int i = 1; i < many; i++) if (x >= figure[i].x) it = i; return it; }
    void main() {
      vec2 q = vec2(gl_FragCoord.x, view.y * view.z - gl_FragCoord.y) / view.z, run = (q - eye) / view.w; vec3 E = normalize(vec3(eye.x - q.x, q.y - eye.y, view.w));      // run: how far the look goes to the side for every dot it goes deeper
      int it = which(q.x); float w = 1. / view.z, thick = body.x, face = body.z - figure[it].y, side = 0., foot = thick; vec2 f = q - vec2(0., figure[it].z), on = f + run * face, hit = on; float d = away(on), top = clamp(.5 - d / w, 0., 1.); bool found = d < 0.; if (found) foot = face;
      side = top;
      for (int i = 1; i <= 12; i++) { float z = mix(face, thick, float(i) / 12.); vec2 a = f + run * z; float e = away(a), c = clamp(.5 - e / w, 0., 1.); side = max(side, c); if (!found && e < 0.) { found = true; hit = a; foot = z; } }
      float t = clamp((on.y - line.x) / line.y, 0., 1.); vec3 base = mix(mix(vec3(.140, .380, .945), vec3(.050, .268, .800), smoothstep(.05, .58, t)), vec3(.030, .240, .735), smoothstep(.5, 1., t));
      float s = (q.x + (q.y - line.x) * .32 - body.w) / (line.y * .19), band = exp(-s * s) * .6; if (it == told) base = mix(base, vec3(.16, .54, 1.), .72);
      // its face, round towards the edge; and its side, darker the deeper it goes
      float in_ = clamp(1. + d / body.y, 0., 1.); vec2 g = slope(on); vec3 nt = vec3(g.x * in_, -g.y * in_, sqrt(max(1. - in_ * in_, 0.)) + .02); vec3 ct = enamel(lin(base), normalize(nt), E, 1., band);
      vec2 gs = slope(hit); float deep = clamp((foot - face) / max(thick - face, .01), 0., 1.); vec3 ns = normalize(vec3(gs.x, -gs.y, .10)), cs = pow(lin(vec3(.050, .185, .600)) * (.55 + .45 * falls(ns).b / .115) * mix(1.05, .62, deep) + band * .10, vec3(1. / 2.2));
      // the shade it throws on the front, away from the window, and the dark right beside it
      vec2 low = f + run * thick; float near = away(low), thrown = away(low - vec2(.50, .80) * thick), shade = .20 * smoothstep(thick * .75, -thick * .60, thrown) + .16 * exp(-max(near, 0.) / (thick * .14));
      vec4 c = vec4(vec3(.050, .100, .300) * shade, shade); c = mix(c, vec4(cs, 1.), side); c = mix(c, vec4(ct, 1.), top);
      vec2 rim = min(q, view.xy - q); o = c * smoothstep(0., 3., min(rim.x, rim.y));
    }`);
  texture(1); gl.uniform1i(at.field, 1);

  /* The mould: how far every spot is from the edge of the figures, exact, in two sweeps (Felzenszwalb and Huttenlocher) */
  const spring = window.spring, press = spring(900, 44), breathe = () => new Promise(done => setTimeout(done)); let figures = [], size = 0, box = null, line = [0, 1], turn = 0;
  async function cast() {
    const now = ++turn, dpr = devicePixelRatio || 1, own = number.getBoundingClientRect(), b = word.getBoundingClientRect(), style = getComputedStyle(word), node = word.firstChild, text = node.data; if (!b.width) return false;
    const em = parseFloat(style.fontSize), pad = .20 * em, snap = v => round(v * dpr) / dpr, x = snap(b.left - own.left - pad), y = snap(b.top - own.top - pad * .5), wide = ceil(b.width + 2 * pad), high = ceil(b.height + pad), k = min(max(dpr, 2), 3, 1400 / wide), w = round(wide * k), h = round(high * k);
    const sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h; const pen = sheet.getContext('2d', {willReadFrequently: true}), range = document.createRange(), set = much => { pen.font = `700 ${em * much}px ${style.fontFamily}`; }; pen.setTransform(k, 0, 0, k, 0, 0); set(1);
    range.selectNodeContents(node); const much = (range.getBoundingClientRect().width - text.length * (parseFloat(style.letterSpacing) || 0)) / pen.measureText(text).width; if (abs(much - 1) > .02 && much > .4 && much < 2.5) set(much);
    const {fontBoundingBoxAscent: up, fontBoundingBoxDescent: down, actualBoundingBoxAscent: tall} = pen.measureText('0'), starts = []; let foot = 0;
    for (let i = 0; i < text.length; i++) { if (!text[i].trim()) continue; range.setStart(node, i); range.setEnd(node, i + 1); const l = range.getBoundingClientRect(), left = l.left - own.left - x; foot = l.top - own.top - y + up * l.height / (up + down); pen.fillText(text[i], left, foot); const ink = pen.measureText(text[i]); starts.push([left, l.width, left - ink.actualBoundingBoxLeft, left + ink.actualBoundingBoxRight]); }
    const dots = pen.getImageData(0, 0, w, h).data, none = 1e12, n = max(w, h), f = new Float64Array(n), z = new Float64Array(n + 1), v = new Uint16Array(n), sweep = (field, from, step, n) => {
      for (let i = 0; i < n; i++) f[i] = field[from + i * step]; let k = 0; v[0] = 0; z[0] = -none; z[1] = none;
      for (let i = 1; i < n; i++) { let t; do { const j = v[k]; t = (f[i] - f[j] + i * i - j * j) / (i - j) / 2; } while (t <= z[k] && --k > -1); v[++k] = i; z[k] = t; z[k + 1] = none; }
      for (let i = 0, j = 0; i < n; i++) { while (z[j + 1] < i) j++; field[from + i * step] = f[v[j]] + (i - v[j]) ** 2; }
    }, reach = async start => { const field = new Float32Array(w * h); for (let i = 0; i < field.length; i++) field[i] = start(dots[i * 4 + 3] / 255); for (let x = 0; x < w; x++) sweep(field, x, w, h); await breathe(); for (let y = 0; y < h; y++) sweep(field, y * w, 1, w); await breathe(); return field; };
    const out = await reach(a => a >= 1 ? 0 : a <= 0 ? none : max(0, .5 - a) ** 2), into = await reach(a => a <= 0 ? 0 : a >= 1 ? none : max(0, a - .5) ** 2); if (now !== turn || gone) return false;      // it was asked for again meanwhile
    for (let i = 0; i < out.length; i++) out[i] = (sqrt(out[i]) - sqrt(into[i])) / k;
    gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, out);
    figures = starts.map(([x, wide, from], i) => ({x: i ? (starts[i - 1][3] + from) / 2 : 0, middle: x + wide / 2, up: spring(260, 15), dip: spring(380, 17)})); size = em; line = [foot - tall, tall]; const fine = dpr * (dpr < 2 ? 2 : 1); box = {x, y, wide, high, fine};
    Object.assign(canvas.style, {left: x + 'px', top: y + 'px', width: wide + 'px', height: high + 'px'}); canvas.width = round(wide * fine); canvas.height = round(high * fine); place(); return true;
  }

  let m = 0, ox = 0, oy = 0, eye = [0, 0, FAR], home = [0, 0], gone = false, frame = 0, last = 0, sweepAt = -1, told = -1;      // told: which figure is being read out
  const place = () => { const a = desk.getBoundingClientRect(), b = number.getBoundingClientRect(); home = [a.left - b.left - box.x, a.top - b.top - box.y]; };      // where the page begins, seen from the canvas
  function paint() {
    if (!box || !m || gl.isContextLost()) return; const thick = .0165 * m, run = sweepAt < 0 ? -1e4 : -.25 * box.wide + sweepAt * 1.6 * box.wide;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform4f(at.view, canvas.width / box.fine, canvas.height / box.fine, box.fine, FAR * m); gl.uniform4f(at.body, thick, .040 * size, press.x * thick * .82, run); gl.uniform2f(at.eye, home[0] + ox + eye[0] * m, home[1] + oy - eye[1] * m); gl.uniform2f(at.line, ...line); gl.uniform1i(at.told, told);
    gl.uniform1i(at.many, figures.length); gl.uniform3fv(at.figure, figures.flatMap(({x, up, dip}) => [x, up.x, dip.x])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const wake = () => { if (still) { press.x = press.to; for (const {up} of figures) up.x = up.to; return paint(); } if (!frame && !gone) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  function loop(now) {
    frame = 0; if (gone) return; const dt = min(.05, max(0, (now - last) / 1000)); last = now; let busy = 0; const runs = sweepAt >= 0;
    if (runs) { const was = sweepAt; sweepAt += dt / 1.15; for (const f of figures) { const at = (f.middle / box.wide + .25) / 1.6; if (was < at && sweepAt >= at) { f.up.to = max(0, f.up.to); f.up.v += .115 * m; } } if (sweepAt >= 1) sweepAt = -1; }      // a light runs over them, and each gives a small jump as it passes
    for (let n = 4; n--;) { busy = press.step(dt / 4); for (const {up, dip} of figures) busy = max(busy, up.step(dt / 4) / m * 40, dip.step(dt / 4) / m * 40); }
    if (busy <= .004) for (const s of [press, ...figures.flatMap(({up, dip}) => [up, dip])]) { s.x = s.to; s.v = 0; }
    paint(); if (runs || busy > .004) frame = requestAnimationFrame(loop);
  }
  const ears = new AbortController(), hear = (who, what, act) => who.addEventListener(what, act, {passive: true, signal: ears.signal});
  const leave = () => { gone = true; cancelAnimationFrame(frame); ears.abort(); eyes.disconnect(); canvas.remove(); number.classList.remove('cast'); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const rest = () => { for (const {up} of figures) up.to = 0; }, near = event => { const x = event.clientX - number.getBoundingClientRect().left - box.x; for (const f of figures) f.up.to = .0105 * m * exp(-(((x - f.middle) / (.52 * size)) ** 2)); wake(); };
  hear(number, 'pointermove', event => { if (event.pointerType === 'mouse' && box) near(event); }); hear(number, 'pointerleave', () => { rest(); press.to = 0; wake(); });
  hear(number, 'pointerdown', event => { if (event.button) return; rest(); press.to = 1; wake(); }); for (const what of ['pointerup', 'pointercancel']) hear(window, what, () => { if (press.to) { press.to = 0; wake(); } });
  hear(canvas, 'webglcontextlost', leave); hear(desk, 'lost', leave);
  let later = 0; const again = () => { clearTimeout(later); later = setTimeout(async () => { number.classList.remove('cast'); if (await cast()) { paint(); number.classList.add('cast'); } }, 70); }, eyes = new ResizeObserver(() => { const b = word.getBoundingClientRect(); if (!gone && box && (abs(b.width + .40 * size - box.wide) > 1.5 || parseFloat(getComputedStyle(word).fontSize) !== size)) again(); });
  const rise = () => { for (const {up} of figures) up.x = up.to = -.0132 * m; setTimeout(() => { if (sweepAt < 0) sweepAt = 0; wake(); }, 330); };      // flat at first, they rise out of the front, each as the light reaches it
  await document.fonts?.ready; if (!await cast()) throw new Error('no number'); eyes.observe(number);
  const finer = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { if (gone) return; again(); finer(); }, {once: true}); finer();      // taken to another screen, with other dots
  return {
    canvas, leave, cast: again,
    show() { number.prepend(canvas); paint(); const t = performance.now(); paint(); seen(); const took = performance.now() - t; if (!still) { rise(); paint(); } number.classList.add('cast'); return took; },      // tells how long one picture takes
    shine() { if (still || !box || sweepAt >= 0) return; sweepAt = 0; wake(); },
    tap(x) { if (still || !box || gone) return; const at = x + home[0]; let it = null; for (const f of figures) if (!it || abs(f.middle - at) < abs(it.middle - at)) it = f; if (!it || abs(it.middle - at) > .8 * size) return; it.up.v += .085 * m; wake(); },      // somebody steps on the ledge above it, x from the left of the page: the figure below gives a small jump
    spots() { if (!box || gone) return {}; place(); return {xs: figures.map(f => f.middle - home[0]), top: line[0] - home[1], foot: line[0] + line[1] - home[1]}; },      // where they stand, seen from where the page begins
    press(x, hard) { if (still || !box || gone) return; told = -1; if (hard) { const at = x + home[0], which = figures.reduce((it, f, i) => abs(f.middle - at) < abs(figures[it].middle - at) ? i : it, 0), f = figures[which]; f.dip.v += .30 * hard * m; if (hard === 1) { told = which; f.up.v += .05 * m; } } wake(); },      // somebody stands on them, x from the left of the page: the figure below him sinks a little and lights up. hard: from 0, nobody any more, to 1
    count(which) { if (!box) return; told = which < figures.length ? which : -1; figures.forEach((f, i) => { f.up.to = i === told ? .0165 * m : 0; if (i === told && !still) f.up.v += .10 * m; }); wake(); },      // read out figure by figure: this one comes out into the light, -1: none
    pose({run = -1, ups = [], pressed = 0} = {}) { sweepAt = run; press.x = pressed; figures.forEach((f, i) => { f.up.x = f.up.to = (ups[i] || 0) * .0105 * m; }); gone = true; paint(); },      // held still, for a picture of it
    at(m_, ox_, oy_, eye_) { if (gone) return; const moved = m !== m_ || ox !== ox_ || oy !== oy_; if (!moved && max(abs(eye[0] - eye_[0]), abs(eye[1] - eye_[1])) < 2e-4) return; [m, ox, oy, eye] = [m_, ox_, oy_, [...eye_]]; if (moved) place(); paint(); }
  };
};
