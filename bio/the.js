/* A room one can look into. Khánh sits on a wooden step by a white wall, his name is fixed to the wall, and the sun comes
   in through a window on the left. The page itself is the front edge of the steps: everything else lies behind it and
   shifts, when the pointer moves or the phone is tilted, by exactly how far away it is.
   How the light spreads through the room was worked out once, ray by ray, and is kept in a small picture (anh-sang.webp).
   The sun, the shadows it throws and what the oak mirrors are drawn anew for every picture. It stands where it stands over Da Nang
   at this hour; when it is dark there, two lamps are lit.
   Plain WebGL 2, no library. Lengths are metres: x to the right, y up, z towards the visitor, whose eye is 2.3 m away. */
'use strict';
window.liveRoom = async function ({desk, things, name, craft, sign, near = [], chip, still}) {
  const {PI, sin, cos, min, max, abs, hypot, round, sqrt, random} = Math;
  const FAR = 2.3, WALL = 1, STEP = .06, LOW = -.955, HIGH = -.615, BOARD = .032, NOSE = .012, DEEP = .011, THIN = .006, RISE = .050;      // the eye, the wall behind, where the upper step begins, how high both are; how thick a board is, how far it stands out, how thick the letters of his name are, and those of his craft; how far they come out to meet a pointer
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const breathe = () => new Promise(done => setTimeout(done));        // lets the page answer a tap between two pieces of work
  const picture = src => { const image = new Image(); image.src = src; return image.decode().then(() => image); };
  const said = what => parseFloat(getComputedStyle(desk).getPropertyValue(what)) || 0;

  const canvas = document.createElement('canvas');
  canvas.className = 'live'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', ...chip});
  const maker = () => { const name = gl.getParameter(gl.RENDERER), own = /webkit/i.test(name) && gl.getExtension('WEBGL_debug_renderer_info'); return own ? gl.getParameter(own.UNMASKED_RENDERER_WEBGL) : name; };      // who draws: a graphics chip, or a program that reckons every dot
  if (!gl || chip?.failIfMajorPerformanceCaveat && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(maker())) throw new Error('no WebGL 2');
  const [person, relief, glow, leaf] = await Promise.all([picture('vest.webp?v=2'), picture('vest-sau.webp?v=1'), picture('anh-sang.webp?v=1'), picture('la.webp?v=1'), document.fonts.load('700 40px Be', name.textContent)]);

  const HEAD = '#version 300 es\nprecision highp float; precision highp sampler2D;\n';
  // Seen through the page: what lies in its plane stays where it is, and what lies behind it moves with the eye.
  const SPACE = `
    uniform vec4 view; uniform vec3 eye; uniform float m;
    vec4 seen(vec3 p) {
      float d = eye.z - p.z, q = d / eye.z; vec2 s = view.zw * q + m * vec2(1., -1.) * (eye.xy * (q - 1.) + p.xy);
      return vec4(s.x / view.x * 2. - q, q - s.y / view.y * 2., (1.2857 * d - 2.2857) / eye.z, q);
    }`;
  const LIGHT = `
    const float PI = 3.14159265; uniform vec3 SUN, SUNLIGHT, air; uniform vec4 lamp;      // where the sun stands and how bright it is, the colour of all other light; two lamps under the ceiling: how far to the right they hang, how bright they are (and, third, how much higher the window is than usual, so that the sun always falls on his name)
    uniform sampler2D glow, grain, leaf, person, rise; uniform vec4 wind; uniform vec3 eye; uniform float shift, bright, m;
    float slot(float v, float a, float b, float w) { return smoothstep(-.5, .5, (v - a) / w) * smoothstep(-.5, .5, (b - v) / w); }
    float through(vec3 p, float soft) {       // how much of the sun comes through the window to this point: the frame, its bars, the leaves outside
      float t = (p.x - shift + 2.71) / -SUN.x, w = .0157 * t + soft; vec2 k = vec2(-p.z - SUN.z * t, p.y + SUN.y * t - lamp.z);
      float open = slot(k.x, -.07, .32, w) * slot(k.y, .212, 1.288, w); if (open <= 0.) return 0.;
      open *= (1. - slot(k.x, .105, .145, w)) * (1. - slot(k.y, .559, .605, w)) * (1. - slot(k.y, .967, 1.013, w));
      vec2 l = k * vec2(-1., 1.) - vec2(-.30, .98); l += wind.x * vec2(-l.y, l.x) + wind.yz;
      return open * mix(1. - LEAVES, 1., textureLod(leaf, vec2(clamp(l.x / 1.15 + .5, 0., 1.), .5 + clamp(.5 - l.y / .95, .01, .995) * .5), 0.).r);
    }
    vec3 kept(vec4 cell, vec2 at) { return pow(textureLod(glow, cell.xy + clamp(at, 0., 1.) * cell.zw, 0.).rgb, vec3(2.2)) * 0.39773 * air; }
    vec3 spread(vec3 p, float kind) {         // the light that comes from everywhere else
      if (kind < .5) return kept(vec4(0.01630, 0.97903, 0.69203, -0.26774), vec2((p.x + 2.6) / 6., (p.y - LOW) / 2.6));
      if (kind < 1.5) return kept(vec4(0.01630, 0.33387, 0.96014, -0.31935), vec2((p.x + 2.6) / 2.66, (NOSE - p.z) / 1.012));
      if (kind < 2.5) return kept(vec4(0.01630, 0.68226, 0.57609, -0.31935), vec2((p.x - .048) / 1.6, (NOSE - p.z) / 1.012));
      return kept(vec4(0.62500, 0.42419, 0.17754, -0.04839), vec2(1. + p.z, (p.y - LOW) / .308));
    }
    vec3 bulb(int i) { return vec3(i < 1 ? lamp.x : lamp.y, 1.50, -.62); }
    vec3 lit(vec3 p, vec3 n) {                // what the lamps give, when the sun is gone
      vec3 c = vec3(0.); if (lamp.w > 0.) for (int i = 0; i < 2; i++) { vec3 d = bulb(i) - p; float r = dot(d, d); d /= sqrt(r); c += vec3(1.55, 1.08, .66) * max(dot(n, d), 0.) * smoothstep(.72, .95, d.y) / r; } return c * lamp.w;
    }
    vec3 film(vec3 c) {                       // AgX, the film response it was all developed with
      c = mat3(.6274,.0691,.0164, .3293,.9195,.0880, .0433,.0113,.8956) * c;
      c = mat3(.856627,.137319,.111898, .0951212,.761242,.0767994, .0482516,.101439,.811302) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      vec3 x = c*c, y = x*x;
      c = 15.5*y*x - 40.14*y*c + 31.96*y - 6.868*x*c + .4298*x + .1191*c - .00232;
      c = mat3(1.1271,-.14133,-.14133, -.110607,1.15782,-.110607, -.0164939,-.0164939,1.25194) * c;
      c = pow(max(c, 0.), vec3(2.2));
      c = mat3(1.6605,-.1246,-.0182, -.5876,1.1329,-.1006, -.0728,-.0083,1.1187) * c;
      return pow(clamp(c, 0., 1.), vec3(1./2.2));
    }
    float dust() { vec2 s = fract(gl_FragCoord.xy * vec2(.1031, .1030)); s += dot(s, s.yx + 33.33); return (fract((s.x + s.y) * s.x) - .5) / 255.; }      // no steps in the soft shades
  `.split('LOW').join(LOW.toFixed(3)).split('NOSE').join(NOSE.toFixed(3)).split('LEAVES').join('.42');
  // The graphics driver translates these programs on the side, while the page goes on.
  const making = [], program = (vertex, fragment) => {
    const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, SPACE + vertex], [gl.FRAGMENT_SHADER, LIGHT + fragment]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, HEAD + text); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); making.push({p, at: {}, parts});
    return making[making.length - 1];
  };

  /* The room: wall, boards, the fronts below them. kind: 0 the wall, 1 the lower board, 2 the upper one, 3 the riser between, 4 the fronts */
  const room = program(`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in float made; out vec3 here, N; flat out float kind;
    void main() { here = at; N = nor; kind = made; gl_Position = seen(at); }`, `
    in vec3 here, N; flat in float kind; out vec4 o; uniform sampler2D whose; uniform vec4 box, touch; uniform vec3 front; uniform float below;      // touch: where on the wall somebody is, how far the letters there come out, and 0 when it is a wave through all the lines
    float type(vec2 p, float lod) { vec2 q = vec2(p.x - box.x, box.y - p.y) / box.zw; return q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1. ? 0. : textureLod(rise, q, lod).r; }
    float deep(vec2 p) {                      // how far the letter this spot belongs to stands off the wall: it comes out as one piece
      vec2 off = (textureLod(whose, vec2(p.x - box.x, box.y - p.y) / box.zw, 0.).xy - touch.xy) * vec2(1., touch.w); return p.y < below ? ${THIN.toFixed(3)} + .5 * touch.z * exp(-dot(off, off) / .014) : ${DEEP.toFixed(3)} + touch.z * exp(-dot(off, off) / .014);
    }
    vec3 wall(vec2 p) {                       // the wall with his name on it, as cut letters that stand off it
      vec4 g = texture(grain, p * .62), far = texture(grain, p.yx * .17 + .3); float sun = through(vec3(p, -1.), 0.), dots = m * float(textureSize(rise, 0).x) / (box.z * m), rake = 1. + ((g.b - .5) * 1.1 + (far.b - .5) * .9);
      vec3 sky = spread(vec3(p, -1.), 0.), base = vec3(.80, .795, .78) * (1. + (far.r - .5) * .05 + (g.r - .5) * .025);
      vec2 q = vec2(p.x - box.x, box.y - p.y) / box.zw;
      if (q.x < -.05 || q.y < -.05 || q.x > 1.08 || q.y > 1.08) return base * (sky + (SUNLIGHT * SUN.z * sun + lit(vec3(p, -1.), vec3(0., 0., 1.))) * rake);
      vec2 way = (eye.xy - p) / (eye.z + 1.), to = SUN.xy / SUN.z, from = bulb(0).xy - p; from /= .38; float px = float(textureSize(rise, 0).x) / box.z, most = max(max(deep(p), deep(p + way * .04)), max(max(deep(p + to * .02), deep(p + to * .045)), deep(p + from * .02))), fine = clamp(ceil(most * 850.), 9., 40.);      // dots of the lettering in a metre; how far out one has to look, and in how many steps
      float shut = 0., dim = 0.; for (float i = 1.; i <= fine; i++) { float k = most * i / fine; vec2 s = p + to * k; shut = max(shut, smoothstep(.35, .65, type(s, log2(1. + k * .022 * px))) * step(k, deep(s) + .0005)); if (lamp.w > 0.) { s = p + from * k; dim = max(dim, smoothstep(.35, .65, type(s, log2(1. + k * .10 * px))) * step(k, deep(s) + .0005)); } }
      float nook = 1. - .34 * smoothstep(0., 1., type(p, log2(.035 * px)));
      vec3 c = base * (sky * nook + (SUNLIGHT * SUN.z * sun * (1. - shut) + lit(vec3(p, -1.), vec3(0., 0., 1.)) * (1. - dim)) * rake);
      vec2 b = p; float h = 0.; bool side = false;
      for (float i = 1.; i < fine; i++) { h = most * (1. - i / fine); vec2 s = p + way * h; if (type(s, 0.) > .5 && h <= deep(s)) { side = true; break; } }
      if (side) {                             // its edge: what looks towards the window is lit
        b = p + way * h; float e = 2. / px; vec2 g2 = vec2(type(b + vec2(e, 0.), 1.) - type(b - vec2(e, 0.), 1.), type(b + vec2(0., e), 1.) - type(b - vec2(0., e), 1.)); vec3 n = normalize(vec3(-g2, .02));
        c = vec3(.030, .031, .034) * (sky + SUNLIGHT * (max(dot(n, SUN), 0.) + .10 * through(vec3(b + n.xy * .05, -1.), .02)) * sun + lit(vec3(b, -.99), n)) + .010 * sky;
      }
      float one = deep(p + way * deep(p + way * most)), two = deep(p + way * deep(p)); vec2 face = p + way * one, back = p + way * two; float a = type(face, 0.) * step(abs(deep(face) - one), .001), a2 = type(back, 0.) * step(abs(deep(back) - two), .001); if (a2 > a) { a = a2; face = back; one = two; } float w = max(fwidth(a) * .75, .08);      // the face of a letter, or of its neighbour behind it
      vec3 cloth = vec3(.0040, .0043, .0052) * (sky + vec3(.90, .81, .68) * SUN.z * through(vec3(face, -1. + one), 0.) * step(.01, SUNLIGHT.r) + .3 * lit(vec3(face, -.99), vec3(0., 0., 1.))) + .0016 * sky;      // black enamel: the sun only warms it, so the name reads as well in the light as in the shade
      return mix(c, cloth, smoothstep(.5 - w, .5 + w, a));
    }
    float sole(vec2 p, vec4 s, float r) { vec2 a = p - s.xy, b = s.zw - s.xy; return max(length(a - b * clamp(dot(a, b) / dot(b, b), 0., 1.)) - r, 0.); }
    float under(vec2 p, vec4 s) { return (1. - .74 * exp(-sole(p, vec4(mix(s.xy, s.zw, .30), s.zw), .040) / .016)) * (1. - .60 * exp(-sole(p - vec2(.020, -.004), s, .032) / .046)); }      // a sole on the ground, from its toe, which it lifts a little, to its heel
    // His shoes stand a hand's breadth apart, one behind the other, each a little askew: in the oil on the boards each of them is seen again, upside down, clear where it touches and lost a little further on
    vec4 again(vec3 p, vec3 r, vec3 where) {      // where: how deep in the room the shoe stands at x = 0, how much deeper for every metre to the right, and where its toe is
      float z = where.x + where.y * clamp(p.x, where.z, where.z + .28), t = (z - p.z) / r.z; if (t <= 0.) return vec4(0.); vec3 h = p + r * t; float up = h.y - ${LOW.toFixed(3)}, k = 1375. / (2.3 - z);
      vec4 s = textureLod(person, vec2(193. + k * h.x, 138. - k * h.y) / vec2(440., 672.), .6 + t * 16.); return s * (smoothstep(where.z - .02, where.z + .01, h.x) * (1. - smoothstep(where.z + .27, where.z + .30, h.x)) * exp(-up / .085));
    }
    vec3 oak(vec3 p, vec3 n) {
      vec2 at = vec2(p.x * .56 + (kind > 1.5 ? .37 : 0.), (p.z - (n.y < .5 ? p.y : 0.)) * 1.9); vec4 g = texture(grain, at), fine = texture(grain, at * vec2(1.7, 4.3) + .21);
      float t = (g.g - .5) * 1.7 + (fine.g - .5) * .7 + .54; float age = texture(grain, vec2(at.x * .23 + .4, at.y * .31)).g - .5; vec3 base = mix(vec3(.275, .152, .070), vec3(.585, .392, .214), clamp(t + age * .7, 0., 1.));
      vec3 E = normalize(eye - p), sky = spread(p, kind); float up = clamp(n.y, 0., 1.), open = 1.;
      if (kind > 1.5) { vec2 u = vec2(193. + 1375. * p.x / (2.3 - p.z), 135. - 1375. * p.y / (2.3 - p.z)) / vec2(440., 672.); float by = smoothstep(-.78, -.30, p.z); sky *= (1. - .62 * by * textureLod(person, u, 2.8).a) * (1. - .30 * by * textureLod(person, u, 4.6).a); }      // where he sits, hardly any light gets under him
      else sky *= open = under(p.xz, vec4(-.255, -.228, -.045, -.288)) * under(p.xz, vec4(-.335, -.590, -.120, -.620));      // nor under his shoes
      vec3 c = base * (mix(vec3(.105, .110, .118), sky, up) + SUNLIGHT * max(dot(n, SUN), 0.) * through(p, 0.) + lit(p, n));
      // It is oiled: seen this flat it mirrors a little of the wall and of him.
      vec3 r = reflect(-E, normalize(n + vec3(0., 0., (fine.g - .5) * .04))); float F = .035 + .75 * pow(1. - max(dot(E, n), 0.), 5.); vec3 seen_ = vec3(.10);
      if (r.z < -.01) {
        float t2 = (-1. - p.z) / r.z; vec3 at2 = p + r * t2; seen_ = vec3(.80, .795, .78) * (spread(at2, 0.) + SUNLIGHT * SUN.z * through(at2, .09 + .10 * abs(t2)) + lit(at2, vec3(0., 0., 1.)));
        float t3 = (-.21 - p.z) / r.z; if (t3 > 0.) { vec3 at3 = p + r * t3; vec2 u = vec2(at3.x / 2.51 * 1375. + 193., 138. - at3.y / 2.51 * 1375.) / vec2(440., 672.); if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) { vec4 s = textureLod(person, u, 2.6 + min(t3 * 9., 2.5)); seen_ = seen_ * (1. - s.a) + pow(s.rgb, vec3(2.2)) * .16; } }
        if (kind < 1.5 && n.y > .5) for (int i = 0; i < 2; i++) { vec4 s = again(p, r, i < 1 ? vec3(-.637, -.140, -.375) : vec3(-.301, -.286, -.290)); seen_ = seen_ * (1. - s.a) + pow(s.rgb, vec3(2.2)) * .92; }
      }
      return c + seen_ * F * open * mix(.35, 1., up);
    }
    void main() {
      vec3 n = normalize(N), c;
      if (kind > 3.5) {                       // the fronts are the page itself; only the edge of the board above throws a little shade on them
        float a = max(${(LOW - BOARD).toFixed(3)} - here.y, 0.), b = ${(HIGH - BOARD).toFixed(3)} - here.y, w = .008 + a * .7; vec2 s = (.26 * exp(-vec2(a, b) / .007) + .085 * exp(-vec2(a, b) / .05)) * vec2((1. - smoothstep(-w, w, here.x - ${STEP.toFixed(3)})) * step(here.y, ${(LOW - BOARD + .0001).toFixed(4)}), step(${STEP.toFixed(3)}, here.x));
        o = vec4(front * (1. - max(s.x, s.y)) + dust() * step(.0005, max(s.x, s.y)), 1.); return;
      }
      if (kind < .5) c = wall(here.xy);
      else if (kind < 2.5) c = oak(here, n);
      else c = vec3(.80, .805, .81) * (spread(here, 3.) * 1.25 + SUNLIGHT * max(dot(n, SUN), 0.) * through(here, 0.) + lit(here, n));
      o = vec4(film(c * bright) + dust(), 1.);
    }`);

  /* Himself, on a skin that follows how far each part of him was from the camera. Seen from the usual place he is his photograph, dot by dot. */
  const man = program(`
    layout(location=0) in vec2 at; uniform sampler2D relief; out vec2 uv; out vec3 here;
    void main() { uv = at; float d = 2.35 + .60 * textureLod(relief, at, 0.).r; here = vec3((at.x * 440. - 193.) / 1375. * d, (138. - at.y * 672.) / 1375. * d, ${FAR.toFixed(1)} - d); gl_Position = seen(here); }`, `
    in vec2 uv; in vec3 here; out vec4 o;
    void main() {
      vec4 t = texture(person, uv, -.5); if (t.a < .01) discard;
      vec4 far = texture(person, uv, 1.2); vec3 c = t.rgb / t.a; c = clamp(c + (c - far.rgb / max(far.a, .05)) * .35 * smoothstep(.9, 1., far.a), 0., 1.);
      c = pow(c, vec3(1.04)) * vec3(.985, 1., 1.012) * mix(vec3(1.), air, .6);                                                   // the room is a little cooler than the steps he sat on
      o = vec4((c + dust()) * t.a, t.a);
    }`);
  /* The last lens. It lays a picture on the dots of the screen, and brings back the edge that a grid of dots takes away:
     more where there is room for it, none where it would leave a halo (contrast adaptive sharpening). */
  const lens = program(`out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`, `
    in vec2 uv; out vec4 o; uniform sampler2D scene; uniform vec2 dot_; uniform float keen;
    vec3 at(float x, float y) { return textureLod(scene, uv + vec2(x, y) * dot_, 0.).rgb; }
    void main() {
      vec3 e = at(0., 0.); if (keen <= 0.) { o = vec4(e, 1.); return; }
      vec3 a = at(0., 1.), b = at(-1., 0.), d = at(1., 0.), f = at(0., -1.), lo = min(e, min(min(a, b), min(d, f))), hi = max(e, max(max(a, b), max(d, f)));
      vec3 k = sqrt(clamp(min(lo, 1. - hi) / max(hi, 1e-3), 0., 1.)) * -keen; o = vec4(clamp((e + (a + b + d + f) * k) / (1. + 4. * k), 0., 1.), 1.);
    }`);
  const made = async () => {
    const aside = gl.getExtension('KHR_parallel_shader_compile');
    for (const {p, at, parts} of making) {
      while (aside && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 12));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map(s => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const {name} = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); }
    }
  };
  await breathe();

  /* Shapes */
  const mesh = (data, sizes, index) => {
    const vao = gl.createVertexArray(), stride = sizes.reduce((a, b) => a + b) * 4; let from = 0; gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    sizes.forEach((n, slot) => { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, gl.FLOAT, false, stride, from); from += n * 4; });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return {vao, count: index.length};
  };
  const nothing = gl.createVertexArray(), WIDE = 9;
  const place = (() => {
    const data = [], index = [], quad = (kind, points, normals) => { const n = data.length / 7; points.forEach((p, i) => data.push(...p, ...(normals[i] || normals[0]), kind)); index.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const board = (kind, y, a, b) => {                      // a board with a softened edge
      const r = .007, z = NOSE - r, steps = 5; quad(kind, [[a, y, -WALL], [b, y, -WALL], [b, y, z], [a, y, z]], [[0, 1, 0]]);
      for (let i = 0; i < steps; i++) { const [s, t] = [i, i + 1].map(k => [sin(k / steps * PI / 2), cos(k / steps * PI / 2)]), at = ([x, u]) => [y - r + r * u, z + r * x], [y1, z1] = at(s), [y2, z2] = at(t), n1 = [0, s[1], s[0]], n2 = [0, t[1], t[0]]; quad(kind, [[a, y1, z1], [b, y1, z1], [b, y2, z2], [a, y2, z2]], [n1, n1, n2, n2]); }
      quad(kind, [[a, y - r, NOSE], [b, y - r, NOSE], [b, y - BOARD, NOSE], [a, y - BOARD, NOSE]], [[0, 0, 1]]);
    };
    quad(0, [[-WIDE, 3, -WALL], [WIDE, 3, -WALL], [WIDE, LOW, -WALL], [-WIDE, LOW, -WALL]], [[0, 0, 1]]);
    board(1, LOW, -WIDE, STEP); quad(3, [[STEP, HIGH - BOARD, -WALL], [STEP, HIGH - BOARD, 0], [STEP, LOW, 0], [STEP, LOW, -WALL]], [[-1, 0, 0]]);
    quad(2, [[STEP - NOSE, HIGH, -WALL], [STEP - NOSE, HIGH, NOSE], [STEP - NOSE, HIGH - BOARD, NOSE], [STEP - NOSE, HIGH - BOARD, -WALL]], [[-1, 0, 0]]); board(2, HIGH, STEP - NOSE - .0004, WIDE);
    quad(4, [[-WIDE, LOW - BOARD, 0], [STEP, LOW - BOARD, 0], [STEP, -9, 0], [-WIDE, -9, 0]], [[0, 0, 1]]); quad(4, [[STEP, HIGH - BOARD, 0], [WIDE, HIGH - BOARD, 0], [WIDE, -9, 0], [STEP, -9, 0]], [[0, 0, 1]]);
    return mesh(data, [3, 3, 1], index);
  })();
  const skin = (() => { const nx = 55, ny = 84, data = [], index = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) data.push(i / nx, j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; index.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } return mesh(data, [2], index); })();

  /* Textures: one unit each, for good */
  const units = ['grain', 'glow', 'leaf', 'person', 'relief', 'rise', 'whose', 'scene'], crisp = gl.getExtension('EXT_texture_filter_anisotropic');
  const texture = (what, image, repeat) => {
    const unit = units.indexOf(what), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    const fill = (image, w, h) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (w) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.FLOAT, image); for (const how of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, how, gl.NEAREST); return; } gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, what === 'person');
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
    };
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (crisp && repeat) gl.texParameteri(gl.TEXTURE_2D, crisp.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(crisp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    if (image) fill(image);
    return fill;
  };
  // Clouds upon clouds, each finer than the one before. They repeat without a seam. Even clouds make plaster, long ones the grain of oak.
  function clouds(layers) {
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', {willReadFrequently: true}); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.imageSmoothingQuality = 'high';
    for (const [across, down, much] of layers) {
      const s = document.createElement('canvas'), w = s.width = across + 4, h = s.height = down + 4, p = s.getContext('2d'), image = p.createImageData(w, h), dots = new Uint32Array(image.data.buffer), v = Uint8Array.from({length: across * down}, () => random() * 256);
      for (let y = 0; y < h; y++) for (let x = 0, row = (y - 2 + down) % down * across; x < w; x++) dots[y * w + x] = 0xff000000 | v[row + (x - 2 + across) % across] * 0x10101;
      p.putImageData(image, 0, 0); g.globalAlpha = much; g.drawImage(s, -2 * n / across, -2 * n / down, w * n / across, h * n / down);
    }
    return g.getImageData(0, 0, n, n).data;
  }
  async function grain() {
    const n = 512, wall = clouds([[3, 3, .55], [7, 7, .42], [15, 15, .34], [34, 34, .24], [80, 80, .16], [220, 220, .12]]); await breathe();
    const oak = clouds([[2, 9, .6], [3, 22, .5], [5, 50, .42], [9, 110, .34], [22, 240, .26], [60, 500, .18]]), image = new ImageData(n, n), d = image.data, at = (x, y) => wall[((y + n) % n * n + (x + n) % n) * 4]; await breathe();
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { d[i] = wall[i]; d[i + 1] = oak[i]; d[i + 2] = 128 + (at(x - 2, y + 1) - at(x + 2, y - 1)) * 1.6; d[i + 3] = 255; }      // blue: how steeply it looks towards the window
    return image;
  }
  texture('grain', await grain(), true); await breathe(); texture('glow', glow); texture('leaf', leaf); texture('relief', relief); const lettering = texture('rise'), belonging = texture('whose'); await breathe();
  texture('person', person); await breathe();

  /* Where things are on the page: the still picture gives the scale */
  let m = 276, ox = 0, oy = 0, wide = 1, high = 1, dpr = 1, dense = 1, able = 1, swift = false, looks = 0, exact = [0, 0], box = [0, 0, 1, 1], shift = 0, free = [.2, .3], tall = true, front = [1, 1, 1], below = -9, hangs = 9;
  let forced = 0; try { forced = +localStorage.getItem('gk-bio-3d') || 0; } catch {}      // how sharp, whatever the device can do (for testing)
  if (forced) able = forced;
  // His name, letter by letter where the page has it, and on a wide page what he does: seen from the usual place, the faces of the cut letters cover the words below them.
  function emboss() {
    const lines = [...name.children], b = desk.getBoundingClientRect(); if (craft && said('--craft')) lines.push(craft);
    const areas = lines.map(line => line.getBoundingClientRect()), pad = 10, x0 = min(...areas.map(a => a.left)) - b.left - pad, y0 = min(...areas.map(a => a.top)) - b.top - pad, w = max(...areas.map(a => a.right)) - b.left + pad - x0, h = max(...areas.map(a => a.bottom)) - b.top + pad - y0;
    const k = min(clamp(devicePixelRatio || 1, 2, 3), 2000 / w), c = document.createElement('canvas'); c.width = round(w * k); c.height = round(h * k);
    const g = c.getContext('2d'), range = document.createRange(), letters = [], W = 512, H = 256, small = document.createElement('canvas'), s = small.getContext('2d', {willReadFrequently: true}); small.width = W; small.height = H; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.fillStyle = '#fff';
    for (const line of lines) {
      const node = line.firstChild, style = getComputedStyle(line); const set = much => { g.font = `700 ${parseFloat(style.fontSize) * much}px ${style.fontFamily}`; }; set(1);
      range.selectNodeContents(node); const own = (range.getBoundingClientRect().width - node.length * (parseFloat(style.letterSpacing) || 0)) / g.measureText(node.data).width; if (abs(own - 1) > .02 && own > .4 && own < 2.5) set(own);      // where words are enlarged for large print, those on a canvas may be so twice over
      const {fontBoundingBoxAscent: up, fontBoundingBoxDescent: down} = g.measureText('H');
      for (let i = 0; i < node.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); const l = range.getBoundingClientRect(); const at = [node.data[i], l.left - b.left, l.top - b.top + up * l.height / (up + down)]; g.fillText(...at); letters.push({at, font: g.font, x: l.left + l.width / 2 - b.left, y: l.top + l.height / 2 - b.top, l}); }
    }
    const q = (FAR + WALL - DEEP) / FAR / m; box = [(x0 - ox) * q, (oy - y0) * q, w * q, h * q]; below = lines.length > name.children.length ? (oy - areas[areas.length - 1].top + b.top) * q : -9; lettering(c);
    // Which letter every spot belongs to, its own ink first and then whatever is nearest to it: for each spot the middle of that letter
    const owner = new Int16Array(W * H).fill(-1), most = new Uint8Array(W * H), queue = new Int32Array(W * H), map = new Float32Array(W * H * 2), clip = (v, top) => min(top, max(0, round(v))); let n = 0;
    letters.forEach(({at, font, l}, who) => {
      const left = clip((l.left - b.left - x0 - l.width * .15) * W / w, W - 1), top = clip((l.top - b.top - y0) * H / h, H - 1), across = clip((l.right - b.left - x0 + l.width * .15) * W / w, W) - left, down = clip((l.bottom - b.top - y0) * H / h, H) - top; if (across < 1 || down < 1) return;
      s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(left, top, across, down); s.setTransform(W / w, 0, 0, H / h, -x0 * W / w, -y0 * H / h); s.font = font; s.fillText(...at); const ink = s.getImageData(left, top, across, down).data;
      for (let j = 0, k = 3; j < down; j++) for (let i = 0, to = (top + j) * W + left; i < across; i++, to++, k += 4) if (ink[k] > max(most[to], 12)) { most[to] = ink[k]; if (owner[to] < 0) queue[n++] = to; owner[to] = who; }
      s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, W, H);
    });
    for (let i = 0; i < n; i++) { const p = queue[i], x = p % W; for (const [ok, to] of [[x > 0, p - 1], [x < W - 1, p + 1], [p >= W, p - W], [p < W * H - W, p + W]]) if (ok && owner[to] < 0) { owner[to] = owner[p]; queue[n++] = to; } }
    for (let i = 0; i < W * H; i++) { const l = letters[owner[i]]; if (l) { map[i * 2] = (l.x - ox) * q; map[i * 2 + 1] = (oy - l.y) * q; } } belonging(map, W, H);
  }
  // The canvas has exactly the dots of the screen. What moves is drawn as finely as this device can (flow); what rests always has every dot.
  function size() {
    const most = sqrt(8.4e6 / (wide * high)), own = devicePixelRatio || 1; dense = min(clamp(own, 1, 3), most) * (forced || 1); dpr = min(clamp(own, 1.5, swift ? 2.5 : 2), most) * able;
    const [w, h] = [wide, high].map((v, i) => { const own = round(v * dense), told = exact[i]; return abs(told - own) < 2 && !forced ? told : own; });
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; looks = 0; }
  }
  function measure() {
    const b = desk.getBoundingClientRect(), it = things.getBoundingClientRect(); if (!it.width || !b.width) return false;
    m = it.width / said('--tw'); ox = it.left - b.left + (said('--him') - said('--tx')) * m; oy = it.top - b.top + said('--ty') * m; shift = said('--sun'); tall = !!said('--tall'); free = [min(.42, max(.06, (name.getBoundingClientRect().left - b.left - 7) / (m * WALL / (FAR + WALL)))), tall ? .30 : .42];      // the name never leaves the page
    front = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(v => v / 255);
    wide = b.width; high = canvas.isConnected ? canvas.getBoundingClientRect().height : round(oy + 1.25 * m); size(); emboss(); const at = !tall && sign?.getBoundingClientRect(); hangs = at ? ((at.left + at.right) / 2 - b.left - ox) / m * (FAR + WALL) / FAR : 9; return true;
  }

  /* The hour in Da Nang, where he is, tells where the sun stands: low and red in the morning and in the evening, high and white at noon. When it is gone, the lamps are lit.
     The still picture has the sun of one certain hour. From there it moves to where it is now, within a few seconds. */
  const STILL = {sun: [-.7993, .4495, .3995], light: [2.85, 1.76, .82], air: [1, 1, 1], lamps: 0, raise: 0}, tone = (at, list) => { const i = max(1, list.findIndex(([x]) => x >= at)), [a, b] = at > list[list.length - 1][0] ? [list[list.length - 1], list[list.length - 1]] : [list[i - 1], list[i]], t = b[0] > a[0] ? clamp((at - a[0]) / (b[0] - a[0])) : 0; return a[1].map((v, k) => mix(v, b[1][k], t)); };
  function daylight(asked) {      // asked: any other hour, for pictures of it
    const at = new Date(Date.now() + 252e5), hour = asked ?? at.getUTCHours() + at.getUTCMinutes() / 60, day = (at - Date.UTC(at.getUTCFullYear(), 0, 0)) / 864e5, lat = .2801, tilt = -.4091 * cos(2 * PI * (day + 10) / 365), turn = PI / 12 * (hour - 11.82);
    const high = Math.asin(sin(lat) * sin(tilt) + cos(lat) * cos(tilt) * cos(turn)) * 180 / PI, long = Math.acos(clamp(-Math.tan(lat) * Math.tan(tilt), -1, 1)), along = clamp(turn / long, -1, 1);      // how high it stands, in degrees, and how far it has come on its way from east to west
    const up = (13 + 24 * clamp(high / 58)) * PI / 180, side = (63.6 + 1.6 * along) * PI / 180, sun = [-sin(side) * cos(up), sin(up), cos(side) * cos(up)];
    return {high, sun, light: tone(high, [[-2, [0, 0, 0]], [1.5, [1.25, .36, .085]], [8, [2.35, .98, .27]], [20, [2.85, 1.66, .70]], [30, [2.85, 1.80, .88]], [50, [2.75, 2.0, 1.2]]]), air: tone(high, [[-6, [.99, .94, .87]], [1, [1.03, .94, .86]], [9, [1.05, .98, .90]], [24, [1, 1, 1]]]), lamps: clamp((1 - high) / 5), raise: tone(high, [[0, [.10]], [26, [-.20]], [52, [-.40]]])[0] - .75 + sun[1] * .875 / sun[2]};
  }
  let sky = STILL, sky0 = STILL, sky1 = STILL, dawn = 1, looked = 0; const bar = document.querySelector('meta[name=theme-color]');
  const wander = () => { if (still || posed || Date.now() - looked < 24e4) return; looked = Date.now(); sky0 = sky; sky1 = daylight(); dawn = 0; };

  /* How it moves: the eye is pulled towards its goal by a spring */
  const spring = (value, stiff, damp) => ({x: value, v: 0, to: value, stiff, damp, step(dt) { this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt; this.x += this.v * dt; return abs(this.v) + abs(this.to - this.x); }});
  const eyeX = spring(0, 26, 9), eyeY = spring(0, 26, 9), feelX = spring(0, 190, 22), feelY = spring(0, 190, 22), lift = spring(0, 120, 11), springs = [eyeX, eyeY, feelX, feelY, lift];      // feelX, feelY, lift: the letters that feel somebody near them
  let guests = [], time = 0, last = 0, frame = 0, breeze = still ? 0 : 1, entrance = 1, visible = true, slow = 0, pace = 26, known = false, posed = null, ripple = 0, eye = [0, 0, FAR];      // ripple: what is left of a wave that runs along his name
  const give = (at, values) => { for (const what in values) if (at[what]) { const v = values[what]; typeof v === 'number' ? gl.uniform1f(at[what], v) : gl[`uniform${v.length}fv`](at[what], v); } };
  const use = ({p, at}, values) => { gl.useProgram(p); units.forEach((what, unit) => at[what] && gl.uniform1i(at[what], unit)); give(at, values); };
  const shape = ({vao, count}) => { gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); };
  const square = () => { gl.bindVertexArray(nothing); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  /* Canvases behind the canvas: what is drawn there is a picture that can be used again */
  const behind = {}, samples = min(4, gl.getParameter(gl.MAX_SAMPLES)), fine = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGB10_A2, SCENE = gl.TEXTURE0 + units.indexOf('scene');
  function hidden(what, w, h, form, depth, many) {
    const old = behind[what], s = {w, h, frames: [], stores: [], t: null}; if (old && old.w === w && old.h === h) return old;
    if (old) { old.frames.forEach(f => gl.deleteFramebuffer(f)); old.stores.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteTexture(old.t); }
    gl.activeTexture(SCENE); gl.bindTexture(gl.TEXTURE_2D, s.t = gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, form, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const frame = () => { const f = gl.createFramebuffer(); s.frames.push(f); gl.bindFramebuffer(gl.FRAMEBUFFER, f); return f; }, store = (kind, at) => { const r = gl.createRenderbuffer(); s.stores.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many || 0, kind, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); };
    const painted = () => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    s.f = frame(); if (many) store(form, gl.COLOR_ATTACHMENT0); else painted(); if (depth) store(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no canvas behind the canvas');
    if (many) { s.r = frame(); painted(); }
    return behind[what] = s;
  }
  function paint(to, w, h, aside = [0, 0]) {                   // the whole room, drawn into one of those canvases; aside: by how much of a dot it is shifted
    eye = [eyeX.x, eyeY.x, FAR]; const now = posed ? posed.sky || STILL : sky;
    const values = {view: [wide, high, ox + aside[0], oy + aside[1]], m, eye, box, front, shift, below, touch: posed ? posed.touch || [0, 0, 0, 1] : ripple ? [box[0] - .15 + (box[2] + .30) * ease(1 - ripple), 0, RISE * .74 * sin(PI * ripple) ** .7, 0] : [feelX.x, feelY.x, max(lift.x, -.006), 1], bright: 10.4, SUN: now.sun, SUNLIGHT: now.light, air: now.air, lamp: [box[0] + box[2] * .42, tall ? 9 : hangs, now.raise, now.lamps], wind: [breeze * (.030 * sin(time * .9) + .014 * sin(time * 2.3)), breeze * .016 * sin(time * .7), breeze * .010 * sin(time * 1.3), 0]};
    gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    use(room, values); shape(place); gl.disable(gl.DEPTH_TEST);
    if (!(posed && posed.alone)) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(man, values); shape(skin); gl.disable(gl.BLEND); }
    // What hangs on the wall as a part of the page goes with it.
    if (!tall && sign) { const far = WALL / (FAR + WALL) * m; sign.style.translate = `${(eye[0] * far).toFixed(2)}px ${(-eye[1] * far).toFixed(2)}px`; }
    for (const thing of near) { thing.style.setProperty('--ex', eye[0].toFixed(4)); thing.style.setProperty('--ey', eye[1].toFixed(4)); }      // the blocks and the figures of his number are seen by the same eye
    for (const guest of guests) guest.at(m, ox, oy, eye);     // and so is whoever else is in the room
  }
  const flat = () => { for (const what of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE]) gl.disable(what); };
  const lay = (s, to, w, h, keen) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); gl.activeTexture(SCENE); gl.bindTexture(gl.TEXTURE_2D, s.t); use(lens, {dot_: [1 / min(s.w, w), 1 / min(s.h, h)], keen}); square(); };
  const show = (s, keen) => { flat(); lay(s, null, canvas.width, canvas.height, keen); };
  // One frame of a movement: every edge is looked at several times, and the looks are laid together
  let drawn = false;
  function sketch() {
    if (gl.isContextLost()) return;
    const w = round(wide * dpr), h = round(high * dpr), s = hidden('flow', w, h, gl.RGBA8, true, dpr > 2.1 ? min(2, samples) : samples);
    paint(s.f, w, h); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.r); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    show(s, .12); looks = 0; drawn = true;
  }
  /* What rests is looked at again and again, each time from a fraction of a dot aside, and all the looks are laid over one another.
     So the picture comes into focus within a few frames, and ends finer than any single one could be. */
  const spread = (i, b) => { let f = 1, r = 0; for (; i; i = i / b | 0) { f /= b; r += f * (i % b); } return r - .5; };
  function look(most = 99) {
    if (gl.isContextLost()) return;
    const w = canvas.width, h = canvas.height, s = hidden('look', w, h, gl.RGBA8, true), all = hidden('memory', w, h, fine);
    if (!looks && drawn) { flat(); lay(behind.flow, all.f, w, h, .1); looks = 2; }
    const n = min(looks++, most); paint(s.f, w, h, [spread(looks, 2) / dense, spread(looks, 3) / dense]);
    flat(); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (n + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); lay(s, all.f, w, h, 0);
    show(all, .16);
  }
  // How long one picture takes, from the first line to the last
  const pixel = new Uint8Array(4), once = (act = sketch) => { const t = performance.now(); act(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - t; };
  const again = () => { frame = requestAnimationFrame(loop); };
  function loop(now) {
    const gap = now - last, dt = clamp(gap / 1000, 0, .05); last = now; time += dt;
    // A device that cannot keep up gets a softer picture while things move, or goes back to the still one.
    // Frames also come late when the browser holds them back (battery saver, a window out of sight): then nothing is wrong with the picture.
    slow = gap > pace && !looks ? slow + min(gap, 400) / 26 : max(0, slow - 1);
    if (slow > 40) {
      slow = 0;
      if (!forced) { const cost = min(once(), once()); if (cost > 170) return lose(); if (cost > 14 && able > .5) { able *= .72; size(); } else if (cost > 33) return lose(); else pace = clamp(gap * 1.3, 26, 60); }
    }
    if (entrance < 1 && (entrance = min(1, entrance + dt / 1.5)) === 1) { desk.dispatchEvent(new Event('landed')); ripple = 1; }
    ripple = max(0, ripple - dt / 1.25);
    if (dawn < 1) { dawn = min(1, dawn + dt / 3.2); const e = ease(dawn), of = (a, b) => a.map((v, i) => mix(v, b[i], e)), sun = of(sky0.sun, sky1.sun), l = hypot(...sun); sky = {sun: sun.map(v => v / l), light: of(sky0.light, sky1.light), air: of(sky0.air, sky1.air), lamps: mix(sky0.lamps, sky1.lamps, e), raise: mix(sky0.raise, sky1.raise, e)}; if (dawn === 1 && bar) { const warm = clamp((1 - sky.air[2]) / .14); bar.content = `rgb(${[213, 214, 213].map((v, i) => round(mix(v, [230, 225, 219][i], warm))).join()})`; } }      // and the bar of the browser above it takes the colour of the wall
    breeze = max(0, breeze - dt / (swift ? 9 : 4));
    let busy = 0; for (let n = 4; n--;) for (const s of springs) busy = max(busy, s.step(dt / 4));
    frame = 0;                                                 // only now may a new one be asked for
    if (!visible || document.hidden) return;
    // Only the shade of the leaves still changes: then the picture may already come into focus. Otherwise it is a movement.
    if (busy > .0012 || entrance < 1 || ripple || dawn < 1 || breeze > 0 && !swift) { sketch(); again(); }
    else if (breeze > 0 || looks < (swift ? 24 : 12)) { look(breeze > 0 ? 7 : 99); again(); }
    else if (!known && !forced) {                              // at rest there is time to find out how fast this device really is
      known = true; const cost = min(once(look), once(look)), move = min(once(), once()); swift = cost < 11.5; if (move > 10.5) able *= max(.6, sqrt(10 / move));
      size(); looks = 99; show(behind.memory, .16);
    }
  }
  const wake = air => {
    if (posed) return;
    if (still) { for (const s of springs) { s.x = s.to = s.v = 0; } entrance = 1; ripple = 0; breeze = looks = 0; drawn = false; }
    else breeze = max(breeze, air || 0);
    wander(); if (!frame && visible && !document.hidden) { last = performance.now(); again(); }
  };

  // Going back to the still picture: nothing here may listen or draw any more.
  const ears = new AbortController(), eyes = [], hear = (who, what, act, how) => who.addEventListener(what, act, {...how, signal: ears.signal});
  const lose = event => { cancelAnimationFrame(frame); posed = {}; ears.abort(); eyes.forEach(e => e.disconnect()); canvas.remove(); if (sign) sign.style.translate = ''; for (const thing of near) { thing.style.removeProperty('--ex'); thing.style.removeProperty('--ey'); } gl.getExtension('WEBGL_lose_context')?.loseContext(); desk.dispatchEvent(new CustomEvent('lost', {detail: !!event})); };      // detail: it was taken away, and might be had again

  await made();
  if (!measure()) throw new Error('no page to stand on');
  if (!still) { entrance = 0; eyeX.v = tall ? 2.0 : 2.6; }          // the still picture comes to life: one leans to the side and back again
  // Two small trials tell how long a whole picture would take. Without a graphics chip it would crawl, and the still picture serves better.
  if (!forced) {
    const at = s => { able = s; size(); return min(once(), once()); }, area = () => wide * high * dpr * dpr;
    able = .25; size(); once(); await breathe(); const a = at(.25), few = area(), b = at(.5), many = area(), each = max(0, b - a) / (many - few); able = 1; size();
    if (a + 5 * max(0, b - a) > 95) { lose(); throw new Error('no graphics chip'); }
    swift = a + each * (canvas.width * canvas.height - few) < 11.5; size();
  }
  sketch();

  /* The visitor's eye follows the pointer, a finger drawn across, the way a phone is held. */
  const gaze = (x, y) => { x = clamp(x, -1, 1); eyeX.to = x * free[+(x > 0)]; eyeY.to = clamp(y, -1, 1) * (tall ? y > 0 ? .08 : .13 : .17); };
  // The letters of his name come out to meet whoever is near them. A spot of the page lies on the wall where one sees it from here.
  const feel = event => {
    const b = desk.getBoundingClientRect(), q = (FAR + WALL) / FAR, x = eyeX.x + ((event.clientX - b.left - ox) / m - eyeX.x) * q, y = eyeY.x + ((oy - event.clientY + b.top) / m - eyeY.x) * q, near = x > box[0] - .05 && x < box[0] + box[2] + .05 && y < box[1] + .05 && y > box[1] - box[3] - .05;
    lift.to = near ? RISE : 0; if (!near) return; if (lift.x < .003) { feelX.x = x; feelY.x = y; } feelX.to = x; feelY.to = y;
  };
  if (!still) {
    hear(window, 'pointermove', event => { if (event.pointerType === 'touch') return; gaze(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2); feel(event); wake(.4); }, {passive: true});
    hear(document.documentElement, 'pointerleave', () => { gaze(0, 0); lift.to = 0; wake(); });
    let finger = null;
    hear(window, 'pointerdown', event => { if (event.pointerType === 'touch') { finger = {id: event.pointerId, x: event.clientX, y: event.clientY}; feel(event); } wake(.6); }, {passive: true});
    hear(window, 'pointermove', event => { if (finger && finger.id === event.pointerId) { gaze((finger.x - event.clientX) / 130, (event.clientY - finger.y) / 160); feel(event); wake(.4); } }, {passive: true});      // the room, or the card held up before it, is pushed along with the finger
    for (const end of ['pointerup', 'pointercancel']) hear(window, end, event => { if (finger && finger.id === event.pointerId) { finger = null; lift.to = 0; if (!level) gaze(0, 0); wake(.4); } });
    hear(window, 'scroll', () => { if (!level) eyeY.to = -clamp(scrollY / 300, 0, 1) * .15; wake(.4); }, {passive: true});
  }
  let level = null, felt = null;
  const tilt = ({beta, gamma}) => {
    if (beta === null || gamma === null) return;
    level = level ? {beta: mix(level.beta, beta, .012), gamma: mix(level.gamma, gamma, .012)} : {beta, gamma}; felt = felt ? {beta: mix(felt.beta, beta, .16), gamma: mix(felt.gamma, gamma, .16)} : {beta, gamma};      // (a hand trembles)
    const x = clamp((felt.gamma - level.gamma) / 20, -1, 1), y = clamp((felt.beta - level.beta) / 22, -1, 1), was = [eyeX.to, eyeY.to]; gaze(x, -y);
    if (hypot(eyeX.to - was[0], eyeY.to - was[1]) > .007) { wake(.3); for (const guest of guests) guest.tip?.(x); } else [eyeX.to, eyeY.to] = was;
  };
  const asks = !still && window.DeviceOrientationEvent && matchMedia('(hover: none)').matches && DeviceOrientationEvent.requestPermission && CSS.supports('-webkit-touch-callout', 'none');      // only iPhones and iPads do
  if (!still && !asks && window.DeviceOrientationEvent && matchMedia('(hover: none)').matches) hear(window, 'deviceorientation', tilt);

  things.parentElement.after(canvas); desk.classList.add('alive'); document.documentElement.classList.remove('arriving');
  const refit = () => { if (!ears.signal.aborted && measure()) { sketch(); wake(); } };
  let later; eyes.push(new ResizeObserver(() => { clearTimeout(later); later = setTimeout(refit, 60); }), new IntersectionObserver(news => { visible = news.at(-1).isIntersecting; if (visible) wake(); })); eyes[0].observe(desk); eyes[1].observe(canvas);
  // Where a dot of the page is not a whole number of dots of the screen, only the browser knows how many the canvas covers. One too few, and all of it would be blurred.
  try {
    const count = new ResizeObserver(([entry]) => { const its = entry.devicePixelContentBoxSize?.[0]; if (!its || ears.signal.aborted) return; exact = [its.inlineSize, its.blockSize]; const was = canvas.width + canvas.height; size(); if (canvas.width + canvas.height !== was) { sketch(); wake(); } });
    count.observe(canvas, {box: 'device-pixel-content-box'}); eyes.push(count);
  } catch {}
  hear(things, 'load', refit);
  hear(document, 'visibilitychange', () => { if (document.hidden) return; if (!still) { eyeX.v += 1.6; ripple = 1; } wake(.8); });          // welcome back
  hear(canvas, 'webglcontextlost', lose);
  wake();
  return {
    canvas,
    asks: !!asks,                                                    // whether this phone wants a yes before it tells how it is held
    follow: () => DeviceOrientationEvent.requestPermission().then(answer => { if (answer === 'granted') { hear(window, 'deviceorientation', tilt); return true; } return false; }, () => false),
    receive(who) { guests.push(who); who.at(m, ox, oy, eye); },
    nod(much = 1) { if (still) return; eyeX.v += 1.1 * much; wake(.5); },
    thud(hard) { if (still) return; eyeY.v -= 1.3 * hard; wake(.5); },
    pose(o) { posed = o; eyeX.x = eyeX.to = o.ex || 0; eyeY.x = eyeY.to = o.ey || 0; entrance = 1; o.sky = o.sky || (o.hour === undefined ? STILL : daylight(o.hour)); breeze = o.air || 0; time = o.time || 0; cancelAnimationFrame(frame); frame = 0; looks = 0; drawn = false; if (o.moving) return sketch(); for (let n = o.looks || 6; n--;) look(); }      // for pictures of it
  };
};
document.dispatchEvent(new Event('room'));      // it can be opened now
