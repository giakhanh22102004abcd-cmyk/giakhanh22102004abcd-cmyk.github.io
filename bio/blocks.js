/* The five blocks of his channels, drawn as solid, glossy things that stand on oak: their edges catch the light of the window behind the
   visitor, the oak mirrors them a little, and each lies in its own shade. The links themselves are the page's; where nothing can be
   drawn, the blocks made of plain style (style.css) stay. The light that reaches them was worked out in the same room (see robot.js).
   Lengths are metres, seen from the eye: x to the right, y up, z towards the visitor. */
'use strict';
window.liveBlocks = async function ({shelf, sign: signOf, still}) {
  const {PI, tan, sin, cos, min, max, abs, sign, round, pow, random} = Math, FAR = 2.3, links = [...shelf.querySelectorAll('a')], TILT = parseFloat(getComputedStyle(shelf).getPropertyValue('--turn')) * PI / 180;
  const canvas = document.createElement('canvas'); canvas.className = 'blocks'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, depth: true}); if (!gl) throw new Error('no WebGL 2');
  const load = async source => { const image = new Image(); image.src = source; await image.decode(); return image; }, light = await load('data:image/webp;base64,UklGRtYCAABXRUJQVlA4IMoCAADQGQCdASqAAGAAPj0aikMiIaEXqs2YIAPEtIBogHaH/5Y3/qWMCpWSZ0JhgwURDTM6nRKtSu/Y6SBUQpI1duudM3BbA2eVlTk1aeYWhuhcpMa0X0J6VjfuM5lpWO48ymVtYpbv5ODxTWr9Q15TDjBdPWCcdFyonyVVAc/TU4Ww2h58sdlBXJoy0MnrrYSnX2PtamjAU/kgVTOVKfFnITVhP/6SWIQPfZLJAWHBKIba+YuQuLL1c27FDCSYibbdD9TgxJGnZepghSGLOmCdIURJdz7np+4mwAD+/m21zjAi/Jr7PpbnAjJ+O7BVVnfdQ6H+DwygUCPKirrHZYtMB6IY/ufDzjONi6B8dIKEi0/myKy493T/l1cYwl1WvVl3uuoTV4YBqK9dK6sJu5hay2ERn4g/6Zj80Bgz23O2/kplRU5mW8cGkZ/QDzB8y12c0sz/pzcRfxhlq9brEVFxu8WLk5djiwpceXySoWfqLZKdP/ov/ndbozvIo8p3crorngHRb/alHwYYEuhsfor26ZWrdFslO+zNsuT+R/asRX0O80W83wR+wLBZt3NMXrqmEqj2G0QjSAfNLVi0/fXoAlwvYSV84k7g/lIlqpNtexNnJrsrXiUh7tKpMh8xkbIXh9GAWKujPGoeYVlKs09f7ICYGdaLbE4SxZwhNbBhIPDyviBjKfNbWNbE04snMl5w6DYrmBm4kbL7Iw8jzFC3i46q3yOxWjpP5M+7zHrxpqkupVUucfhB4xH2SEyLJuqnudA7u/J4COm4di3w8wldx32udBDJ+C7KchNy24rmXjXCV3L5Ra37P+T83OQCbJh/rZUcyYvlUc/XgKGfQ+REYyiH57qASFc4nkGPufWmotEczS044/2PvWEDzk3/TpW/sjOc/JiW0XvGTlL83TBm+sfzzPymy7qFXFhXt5KpaE/5rH3amRf3wBREAAA=');
  // Their signs, side by side in one picture
  const CELL = 128, sheet = document.createElement('canvas'), w = sheet.width = CELL * links.length, h = sheet.height = CELL, pen = sheet.getContext('2d', {willReadFrequently: true});
  (await Promise.all(links.map(signOf))).forEach((sign, i) => pen.drawImage(sign, i * CELL + 6, 6, CELL - 12, CELL - 12));
  // How far every spot is from the edge of its sign, inside less than nothing: from that the signs get a body with rounded edges (exact distances in two sweeps, Felzenszwalb and Huttenlocher)
  const relief = await (async () => {
    const dots = pen.getImageData(0, 0, w, h).data, none = 1e12, f = new Float64Array(w), z = new Float64Array(w + 1), v = new Uint16Array(w), sweep = (field, from, step, n) => {
      for (let i = 0; i < n; i++) f[i] = field[from + i * step]; let k = 0; v[0] = 0; z[0] = -none; z[1] = none;
      for (let i = 1; i < n; i++) { let t; do { const j = v[k]; t = (f[i] - f[j] + i * i - j * j) / (i - j) / 2; } while (t <= z[k] && --k > -1); v[++k] = i; z[k] = t; z[k + 1] = none; }
      for (let i = 0, j = 0; i < n; i++) { while (z[j + 1] < i) j++; field[from + i * step] = f[v[j]] + (i - v[j]) ** 2; }
    }, reach = start => { const field = Float64Array.from({length: w * h}, (_, i) => start(dots[i * 4 + 3] / 255)); for (let x = 0; x < w; x++) sweep(field, x, w, h); for (let y = 0; y < h; y++) sweep(field, y * w, 1, w); return field; };
    const out = reach(a => a >= 1 ? 0 : a <= 0 ? none : max(0, .5 - a) ** 2); await new Promise(done => setTimeout(done)); const into = reach(a => a <= 0 ? 0 : a >= 1 ? none : max(0, a - .5) ** 2); return Float32Array.from(out, (d, i) => (Math.sqrt(d) - Math.sqrt(into[i])) / CELL);
  })();

  // One block: a slab with the outline |x|^5 + |y|^5 = 1 and rounded edges, drawn five times. Each point of it: which corner of the slab it belongs to, and which way it faces
  const data = [], index = [], N = 5, round_ = 112, edges = [];
  for (const side of [1, -1]) for (let k = 0; k <= 7; k++) edges.push([side, side > 0 ? k / 7 : 1 - k / 7]);
  for (const [side, bend] of edges) for (let i = 0; i <= round_; i++) {
    const a = i / round_ * 2 * PI, c = cos(a), d = sin(a), far = pow(pow(abs(c), N) + pow(abs(d), N), -1 / N), n = [sign(c) * pow(abs(c), N - 1), sign(d) * pow(abs(d), N - 1)], long = Math.hypot(...n), t = max(bend * PI / 2, .045);
    data.push(c * far, d * far, side, n[0] / long * sin(t), n[1] / long * sin(t), side * cos(t));
  }
  const row = round_ + 1; for (let k = 0; k < edges.length - 1; k++) for (let i = 0; i < round_; i++) { const p = k * row + i; index.push(p, p + row, p + 1, p + 1, p + row, p + row + 1); }
  for (const side of [1, -1]) { const middle = data.length / 6, first = side > 0 ? 0 : (edges.length - 1) * row; data.push(0, 0, side, 0, 0, side); for (let i = 0; i < round_; i++) index.push(middle, first + i, first + i + 1); }
  const HEAD = `#version 300 es
    precision highp float; precision highp int; precision highp sampler2D; const float PI = 3.14159265, EDGE = .0065;
    uniform vec4 view, block[5]; uniform vec3 eye, size; uniform float m, ground, front;      // a block: where it is, x and z; how high it is lifted, how far it is turned
    uniform sampler2D light, relief;
  `, SEEN = `
    vec4 seen(vec3 p) { float d = eye.z - p.z, q = d / eye.z; vec2 s = view.zw * q + m * vec2(1., -1.) * (eye.xy * (q - 1.) + p.xy); return vec4(s.x / view.x * 2. - q, q - s.y / view.y * 2., (1.2857 * d - 2.2857) / eye.z, q); }`;
  const making = [[`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; uniform int which; uniform float mirror; out vec3 here, N, own; out float height;
    void main() {
      vec4 b = block[which]; mat3 turn = mat3(cos(b.w), 0., -sin(b.w), 0., 1., 0., sin(b.w), 0., cos(b.w)); vec3 p = at * (size - EDGE) + nor * EDGE; own = vec3(p.xy / size.xy, nor.z); p = turn * p + vec3(0., size.y + b.z, 0.); N = turn * nor; height = p.y;
      if (mirror > 0.) { p.y = -p.y; N.y = -N.y; } here = p + vec3(b.x, ground, b.y); gl_Position = seen(here);
    }`, `
    in vec3 here, N, own; in float height; out vec4 o; uniform int which; uniform float mirror;
    vec3 around(vec3 d, float soft) {
      vec2 s = vec2(fract(atan(d.x, -d.z) / (2. * PI)), .5 - asin(clamp(d.y, -1., 1.)) / PI);
      s = soft > .5 ? vec2(clamp(s.x, .008, .992) * .5, 2./3. + clamp(s.y, .016, .984) / 3.) : vec2(clamp(s.x, .004, .996), clamp(s.y, .008, .992) * 2./3.);
      return pow(textureLod(light, s, 0.).rgb, vec3(2.2)) * 2.4;
    }
    vec3 falls(vec3 n) {                      // the light that falls on something that faces this way
      return max(vec3(.0851, .0813, .0762) + vec3(.0385, .0433, .0466) * n.y + vec3(.0340, .0362, .0379) * n.z - vec3(.0229, .0242, .0254) * n.x - vec3(.0162, .0170, .0177) * n.x * n.y
        + vec3(.0168, .0178, .0186) * n.y * n.z + vec3(.0077, .0079, .0080) * (3. * n.z * n.z - 1.) - vec3(.0342, .0359, .0373) * n.x * n.z + vec3(.0056, .0052, .0048) * (n.x * n.x - n.y * n.y), 0.);
    }
    const float BEND = .0042, THICK[5] = float[5](.0085, .0080, .0085, .0070, .0050);      // how far in from the edge the tops of the signs are round, and how thick the signs are
    float away(vec2 q) { vec2 c = clamp(q, .004, .996); return texture(relief, vec2((float(which) + c.x) / 5., 1. - c.y)).r; }      // how far it is to the edge of the sign, in widths of its field
    vec2 slope(vec2 q) { vec2 e = vec2(.009, 0.), g = vec2(away(q + e) - away(q - e), away(q + e.yx) - away(q - e.yx)); return g / max(length(g), 1e-4); }
    vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
    void main() {
      vec3 n = normalize(N), E = normalize(eye - here); if (mirror > 0.) { vec3 g = eye + (here - eye) * (ground - eye.y) / (here.y - eye.y); if (g.z > front || here.y > ground) discard; }
      float face = smoothstep(.90, .97, own.z); vec2 q = own.xy / .78 * .5 + .5;
      vec3 base, ink = vec3(1.); vec2 on = own.xy * vec2(.5, -.5) + .5;
      if (which == 0) base = mix(vec3(.110, .500, .980), vec3(.070, .410, .890), on.y);
      else if (which == 1) { float t = length(on - vec2(.24, .98)) / 1.24; base = mix(mix(vec3(1., .745, .302), vec3(.918, .290, .173), smoothstep(0., .30, t)), mix(vec3(.804, .149, .451), vec3(.392, .255, .769), smoothstep(.60, .90, t)), smoothstep(.30, .60, t)); }
      else if (which == 2) base = vec3(.040, .043, .056);
      else if (which == 3) base = vec3(.135, .155, .182);
      else { base = vec3(.965, .965, .955); ink = vec3(.055); }
      base = lin(base); ink = lin(ink); float body = 1.;      // body: 0 deep in the shade of a sign
      if (face > .5) {                        // The sign is a solid thing on the block, HIGH metres thick: the eye runs down along its side
        vec4 b = block[which]; float c = cos(b.w), k = sin(b.w), unit = 1.56 * size.x, HIGH = THICK[which], wide = max(fwidth(q.x), fwidth(q.y)), top = 0., side = 0.; vec3 L = vec3(c * E.x - k * E.z, mirror > 0. ? -E.y : E.y, k * E.x + c * E.z);
        vec2 slide = L.xy / max(L.z, .25) * HIGH / unit, hit = q; bool found = false;
        for (int i = 0; i <= 8; i++) {
          float h = 1. - float(i) / 8.; vec2 p = q + slide * h; float d = away(p), on_ = clamp(.5 - d / wide, 0., 1.); if (i == 0) top = on_; if (on_ > side) side = on_;
          if (!found && d < 0.) { hit = p; found = true; }
        }
        vec2 up_ = q + slide; float inside = -away(up_) * unit; vec2 lean = slope(up_) * smoothstep(BEND, 0., inside) * .95; vec3 nt = normalize(vec3(lean, 1.)), ns = normalize(vec3(slope(hit), .22));      // its top, rounded towards the edge, and its side
        vec2 thrown = q + vec2(-.62, .72) * HIGH / unit; float foot = away(q) * unit; body = (1. - .42 * smoothstep(.0065, -.003, away(thrown) * unit)) * (1. - .30 * exp(-max(foot, 0.) / .0032));
        vec3 nl = mix(mix(vec3(0., 0., 1.), ns, side), nt, top); nl = normalize(nl); vec3 nw = vec3(c * nl.x + k * nl.z, mirror > 0. ? -nl.y : nl.y, -k * nl.x + c * nl.z); n = normalize(mix(n, nw, max(side, top)));
        base = mix(base, which == 4 ? vec3(.030) : ink, side); body = mix(body, .80, side);
        if (which == 2) {                     // the two colours beside the note lie right below its top
          const vec2 TWO = vec2(.027, -.018); vec2 p = q + slide * .8; float one = clamp(.5 - away(p + TWO) / wide, 0., 1.), two = clamp(.5 - away(p - TWO) / wide, 0., 1.); base = mix(mix(base, lin(vec3(.145, .957, .933)), one), lin(vec3(.996, .173, .333)), two); body = mix(body, 1., max(one, two)); n = normalize(mix(n, normalize(N), max(one, two) * (1. - top)));
        }
        base = mix(base, ink, top); body = mix(body, 1., top);
      }
      float nook = mix(.42, 1., smoothstep(0., .55, height / (2. * size.y) + .30 * max(n.y, 0.))); nook = mix(1., nook, clamp(.75 - .5 * n.y, 0., 1.));
      vec3 r = reflect(-E, n); float F = pow(1. - clamp(dot(E, n), 0., 1.), 5.), dull = which == 4 ? .6 : 1., deep = which == 2 ? .16 : which == 3 ? .30 : .62;
      vec3 gloss = around(r, 1.) * (.030 * deep + .45 * F) + around(r, 0.) * (.040 + .30 * F); if (deep < .5) gloss = mix(vec3(dot(gloss, vec3(1./3.))), gloss, .25);      // black is to look black, not like the floor it mirrors
      vec3 c = base * falls(n) * nook * body / .118 + gloss * dull * nook * body / .118;
      c = pow(clamp(c / (1. + .08 * c * c), 0., 1.), vec3(1. / 2.2)); o = vec4(c, 1.) * (mirror > 0. ? mirror * smoothstep(.55, 0., height / (2. * size.y)) : 1.);
    }`], [`
    uniform vec4 span; out vec2 at; void main() { vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); at = mix(span.xy, span.zw, c); gl_Position = seen(vec3(at.x, ground + .0003, at.y)); }`, `
    in vec2 at; out vec4 o; uniform float across;
    void main() {                             // the shade they lie in
      float s = 1.;
      for (int i = 0; i < 5; i++) {
        vec4 b = block[i]; vec2 d = at - b.xy; float up = b.z, c = cos(b.w), k = sin(b.w), thin = 1. - min(up / .10, 1.); vec2 q = vec2(c * d.x - k * d.y, k * d.x + c * d.y), h = size.xz;
        float gap = size.x * (1. - pow(max(1. - pow(min(abs(q.x) / h.x, 1.), 5.), 0.), .2)) + up, out_ = max(abs(q.y) - h.y + EDGE * .7, 0.) + max(abs(q.x) - h.x, 0.);      // how high the block is above this spot, and how far off it is
        s *= 1. - .80 * exp(-gap / .0075) * exp(-out_ / .0050); s *= 1. - .30 * exp(-gap / .030) * exp(-out_ / .018);
        vec2 w = abs(q - vec2(.014 + up * .3, -.018)) - (h - .012); float wide = length(max(w, 0.)) + min(max(w.x, w.y), 0.) - .012; s *= 1. - .30 * (.35 + .65 * thin) * exp(-max(wide, 0.) / (.040 + up * .4));      // the shade the window throws to the right
      }
      o = vec4(0., 0., 0., (1. - pow(s, .55)) * smoothstep(front, front - .012, at.y) * smoothstep(0., .05, gl_FragCoord.x / across) * smoothstep(1., .95, gl_FragCoord.x / across));      // it ends before the canvas does
    }`]].map(([vertex, fragment]) => {
    const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, HEAD + SEEN + vertex], [gl.FRAGMENT_SHADER, HEAD + fragment]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); return {p, parts, at: {}};
  });
  const aside = gl.getExtension('KHR_parallel_shader_compile');
  for (const {p, parts, at} of making) {
    while (aside && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 12));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map(s => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const {name} = gl.getActiveUniform(p, i); at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
  }
  const [solid, shade] = making, vao = gl.createVertexArray(), nothing = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); for (const slot of [0, 1]) { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 24, slot * 12); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  [light, relief].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); if (unit) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, image); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  });

  /* Where they stand: the page has laid out the links, and says for which eye */
  const spring = (value, stiff, damp) => ({x: value, v: 0, to: value, stiff, damp, step(dt) { this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt; this.x += this.v * dt; return abs(this.v) * .1 + abs(this.to - this.x); }});
  const own = links.map(() => ({up: spring(0, 190, 17), out: spring(0, 190, 19), turn: spring(TILT, 130, 13), hop: 0, rise: 0}));
  let m = 0, eye = [0, 0, FAR], home = [0, 0], box = null, spots = [], far = 0, ground = 0, half = [0, 0, 0], edge = 0;
  function fit() {
    const all = shelf.getBoundingClientRect(), style = getComputedStyle(links[0]), said = what => parseFloat(getComputedStyle(shelf).getPropertyValue(what)) || 0, areas = links.map(a => a.getBoundingClientRect()), dpr = devicePixelRatio || 1, snap = v => round(v * dpr) / dpr; if (!all.width) return false;
    m = parseFloat(style.perspective) / FAR; const [px, py] = style.perspectiveOrigin.split(' ').map(parseFloat); home = [areas[0].left - all.left + px - said('--ex') * m, areas[0].top - all.top + py + said('--ey') * m];
    far = said('--far'); half = [said('--s') / 2, said('--s') / 2, said('--t') / 2]; ground = said('--foot') - (areas[0].top - all.top - home[1]) / m; edge = .012; const q = (FAR + far) / FAR; spots = areas.map(a => (a.left + a.width / 2 - all.left - home[0]) / m * q);
    const at = (x, y, z) => { const q = (FAR - z) / FAR; return [home[0] + m * x / q, home[1] - m * y / q]; }, wide = half[0] * 1.9, [x0, y0] = at(spots[0] - wide, ground + 2 * half[1] + .10, -far), [x1] = at(spots[4] + wide, 0, -far), [, y1] = at(0, ground, .02);
    const x = snap(x0), y = snap(y0), w = snap(x1 - x0), h = snap(y1 - y0), k = dpr * (dpr < 2 ? 2 : 1); box = {x, y, w, h}; Object.assign(canvas.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); canvas.width = round(w * k); canvas.height = round(h * k); return true;
  }
  function paint() {
    if (!box || gl.isContextLost()) return;
    const block = own.flatMap((b, i) => [spots[i], b.out.x - far, max(b.up.x, 0) + b.hop, b.turn.x]), give = ({p, at}, more) => { gl.useProgram(p); gl.uniform1i(at.light, 0); gl.uniform1i(at.relief, 1); gl.uniform4f(at.view, box.w, box.h, home[0] - box.x, home[1] - box.y); gl.uniform4fv(at.block, block); gl.uniform3fv(at.eye, eye); gl.uniform3fv(at.size, half); gl.uniform1f(at.m, m); gl.uniform1f(at.ground, ground); gl.uniform1f(at.front, edge); for (const what in more) gl.uniform1f(at[what], more[what]); };
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST); give(shade); gl.uniform1f(shade.at.across, canvas.width); gl.uniform4f(shade.at.span, spots[0] - half[0] * 2.4, -far - .16, spots[4] + half[0] * 2.4, edge); gl.bindVertexArray(nothing); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(vao); for (const mirror of [.17, 0]) { give(solid, {mirror}); for (let i = 0; i < 5; i++) { gl.uniform1i(solid.at.which, i); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); } if (mirror) gl.clear(gl.DEPTH_BUFFER_BIT); }
  }

  let frame = 0, last = 0, gone = false; const ears = new AbortController(), hear = (who, what, act) => who.addEventListener(what, act, {passive: true, signal: ears.signal});
  const wake = () => {
    if (still) { for (const b of own) { b.hop = b.rise = 0; for (const s of [b.up, b.out, b.turn]) { s.x = s.to; s.v = 0; } } return paint(); }      // somebody who wants no movement sees where it ends
    if (!frame && !gone) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };
  function loop(now) {
    frame = 0; if (gone) return; const dt = min(.05, max(0, (now - last) / 1000)) / 4; last = now; let busy = 0;
    for (let n = 4; n--;) { busy = 0; for (const b of own) { if (b.hop > 0 || b.rise > 0) { b.rise -= 8 * dt; b.hop = max(0, b.hop + b.rise * dt); if (!b.hop) b.rise = b.rise < -.7 ? b.rise * -.25 : 0; busy = 1; } for (const s of [b.up, b.out, b.turn]) busy = max(busy, s.step(dt)); } }
    paint(); if (busy > .0006) frame = requestAnimationFrame(loop);
  }
  links.forEach((link, i) => {
    const b = own[i], near = on => { b.up.to = on ? .030 : 0; b.out.to = on ? .055 : 0; b.turn.to = on ? -.15 : TILT; wake(); };
    hear(link, 'pointerenter', event => { if (event.pointerType === 'mouse') near(true); }); hear(link, 'pointerleave', () => near(false)); hear(link, 'focus', () => { if (link.matches(':focus-visible')) near(true); }); hear(link, 'blur', () => near(false));
    hear(link, 'pointerdown', event => { if (event.button) return; b.rise = 1.0; b.hop = .0004; b.turn.v -= 9; wake(); });
  });
  const leave = () => { gone = true; cancelAnimationFrame(frame); ears.abort(); eyes.disconnect(); canvas.remove(); shelf.classList.remove('drawn'); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const eyes = new ResizeObserver(() => { if (!gone && fit()) paint(); }); if (!fit()) throw new Error('no shelf'); shelf.prepend(canvas); paint(); shelf.classList.add('drawn'); eyes.observe(shelf);
  hear(canvas, 'webglcontextlost', leave);
  // One after the other they give a small jump: somebody is looking at them
  const wave = hard => { if (!still) own.forEach((b, i) => setTimeout(() => { if (gone || b.hop || b.up.to) return; b.rise = hard ? .22 + .40 * hard : .66; b.hop = .0004; b.turn.v -= hard ? 5 * hard * (random() - .5) : 3.4; wake(); }, hard ? 30 + i * 28 : 320 + i * 90)); };      // hard: something heavy has fallen on the step, and they all jump
  // Where the top of one of them is on the page, for somebody to stand on; and what it does when that somebody comes down on it
  const place = el => { const i = links.indexOf(el), a = shelf.getBoundingClientRect(); if (i < 0 || !box) return null; const q = (FAR + far) / FAR; return [a.left + home[0] + m * (eye[0] * (q - 1) + spots[i]) / q, a.top + home[1] - m * (eye[1] * (q - 1) + ground + 2 * half[1]) / q + 2]; }, tread = el => { const b = own[links.indexOf(el)]; if (!b || still || gone) return; b.turn.v += (random() < .5 ? -1 : 1) * 5; b.out.v += .5; wake(); };
  let was = ''; return {canvas, leave, wave, place, tread, cost() { const dot = new Uint8Array(4), t = performance.now(); paint(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return performance.now() - t; }, at(m_, ox, oy, eye_) { const now = [m_, ox, oy].join(), moved = now !== was; if (gone || !moved && max(abs(eye[0] - eye_[0]), abs(eye[1] - eye_[1])) < 2e-4) return; was = now; eye = [...eye_]; if (moved) fit(); paint(); }};
};
