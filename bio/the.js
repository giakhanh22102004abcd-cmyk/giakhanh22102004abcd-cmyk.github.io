/* Khánh's desk as a place, not a picture. The page is the desk top; whatever stands on it rises out of
   the page towards the visitor: a framed portrait he leans out of, a string of wooden beads, and his
   business card in green cotton paper with raised gold lettering, floating above it all.
   The picture is drawn for one eye in front of the page. When the pointer moves, or the phone is
   tilted, the eye moves, and everything shifts by exactly how high it stands.
   One light falls on all of it: the sun through a window with a tree outside.
   Plain WebGL 2, no library. Lengths are centimetres, z points from the page to the visitor. */
'use strict';

/* The artwork of the card, at whatever size is needed. Units here are millimetres on a card of 90 x 55.
   ink    the colour of paper and print
   plate  red: gold, green: how high it stands, blue: red lacquer */
window.cardArt = function ({side, size, words, qr}) {
  const W = 90, H = 55, k = size / W;
  const GK = new Path2D('M29.5 1 54 15l-6.9 4L29.5 9 11 19.5v21L26 49V35H16v-7h17v31L4 44V15zM54 21v8l-9 5 11 9-7 4-10-9v15l-4 2V20l4 2v8z');
  const make = () => {
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d'); g.scale(c.width / W, c.height / H); return [c, g];
  };
  const [ink, i] = make(), [plate, p] = make();
  // Type is set at its real size, not enlarged from a tiny one: some browsers round the widths of small letters.
  const SERIF = 'Fraunces, Georgia, serif', SANS = 'Inter, sans-serif';
  const write = (g, text, x, y, family, s, track = 0) => {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `700 ${s * k}px ${family}`;
    if (!track) g.fillText(text, x * k, y * k);
    else for (const [n, letter] of [...text].entries()) g.fillText(letter, x * k + g.measureText([...text].slice(0, n + 1).join('')).width - g.measureText(letter).width + track * s * k * n, y * k);
    g.restore();
  };
  const span = (text, family, s, track = 0) => { i.save(); i.setTransform(1, 0, 0, 1, 0, 0); i.font = `700 ${s * k}px ${family}`; const wide = i.measureText(text).width / k + s * track * ([...text].length - 1); i.restore(); return wide; };
  p.fillStyle = '#000'; p.fillRect(0, 0, W, H);
  if (side === 'front') {
    i.fillStyle = '#0a3b2f'; i.fillRect(0, 0, W, H);
    p.save(); p.translate(49, -7); p.scale(1.1, 1.1); p.fillStyle = 'rgb(0,26,0)'; p.fill(GK); p.restore();       // raised in the paper, without ink
    const gold = (high, draw) => { p.fillStyle = `rgb(255,${high},0)`; i.fillStyle = '#e2b564'; draw(p); draw(i); };
    const s = 11.6 * Math.min(1, 78.4 / span(words.name, SERIF, 11.6, -.02));
    gold(230, g => write(g, words.name, 5.6, 19.4, SERIF, s, -.02));
    gold(110, g => write(g, words.role, 6, 27.6, SANS, 4.1));
    gold(84, g => { write(g, words.phone, 6, 43.6, SANS, 3.75); write(g, words.email, 6, 49.2, SANS, 3.35); });
    for (const g of [i, p]) {
      g.save(); g.translate(76.3, 41.9); g.rotate(-.05);
      const box = (r, q) => { g.beginPath(); g.moveTo(-r + q, -r); g.arcTo(r, -r, r, r, q); g.arcTo(r, r, -r, r, q); g.arcTo(-r, r, -r, -r, q); g.arcTo(-r, -r, r, -r, q); g.closePath(); };
      box(7, 1.7); g.fillStyle = g === p ? 'rgb(0,150,255)' : '#a62316'; g.fill();
      if (g === p) { g.strokeStyle = 'rgb(0,220,255)'; g.lineWidth = .5; box(6.2, 1.1); g.stroke(); g.fillStyle = 'rgb(255,250,0)'; } else g.fillStyle = '#e2b564';
      g.translate(-4.7, -4.7); g.scale(9.4 / 60, 9.4 / 60); g.fill(GK); g.restore();
    }
  } else {
    i.fillStyle = '#fffcf3'; i.fillRect(0, 0, W, H);
    if (words.dial) {                                      // a code that rings him: what a computer shows to a telephone
      const bits = atob('/suL/Bd9UG6XkLt1wDXbrRyuwW85B/qqr+APsAASJEHfzSLk0fXihbD3y+XxOTXKM4igraIJPreHMEdakMEMcsFp3RGmEkUOOChm/oBoxFf5WKuQSicfujxP3dQ4vW6EY2METmev5fAnAA=='), n = 29;
      const box = (x, y, w, r) => { i.beginPath(); i.roundRect ? i.roundRect(x, y, w, w, r) : i.rect(x, y, w, w); };
      i.save(); i.translate(5.6, 5.6); i.scale(43.8 / 53.4, 43.8 / 53.4); i.fillStyle = i.strokeStyle = '#b8331f'; i.lineWidth = 1.1; box(.75, .75, 51.9, 3.7); i.stroke(); i.translate(6.2, 6.2); i.scale(41 / n, 41 / n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const at = y * n + x, eye = (x < 7 || x > 21) && y < 7 || x < 7 && y > 21, sign = Math.abs(x - 14) < 4 && Math.abs(y - 14) < 4;
        if (!eye && !sign && bits.charCodeAt(at >> 3) >> 7 - at % 8 & 1) i.fillRect(x, y, 1.02, 1.02);
      }
      for (const [x, y] of [[0, 0], [22, 0], [0, 22]]) { i.lineWidth = 1; box(x + .5, y + .5, 6, 1.1); i.stroke(); box(x + 2, y + 2, 3, .7); i.fill(); }
      i.translate(11.45, 11.45); i.scale(.254, .254); i.lineWidth = 2.5; i.lineJoin = 'round'; i.stroke(new Path2D('M7 3H4.9a2 2 0 0 0-2 2.3A18.4 18.4 0 0 0 18.7 21a2 2 0 0 0 2.3-2v-2.5a2 2 0 0 0-1.6-2l-3.4-.8a1.9 1.9 0 0 0-1.8.5l-1.6 1.6a15.4 15.4 0 0 1-4.5-4.5l1.5-1.5a2 2 0 0 0 .6-1.9L9 4.4A2 2 0 0 0 7 3Z')); i.restore();
    } else if (qr) { i.globalCompositeOperation = 'multiply'; i.drawImage(qr, 5.6, 5.6, 43.8, 43.8); i.globalCompositeOperation = 'source-over'; }
    const line = (text, x, y, family, s, colour) => { i.fillStyle = colour; write(i, text, x, y, family, s); p.fillStyle = 'rgb(0,60,0)'; write(p, text, x, y, family, s); };
    const s = Math.min(6.4, ...words.scan.map(text => 6.4 * 30 / span(text, SERIF, 6.4)));
    words.scan.forEach((text, n) => line(text, 54.4, 9.2 + s + n * s * 1.156, SERIF, s, '#0d4537'));
    line(words.city, 54.4, 47.6, SANS, 3.3, '#7d2417');
  }
  return {ink, plate};
};

window.liveDesk = async function ({desk, things, card, reach, words: say, still, state}) {
  const {PI, sin, cos, min, max, abs, hypot, round, random, sqrt} = Math, TAU = PI * 2;
  const W = 9, H = 5.5, T = .15;                            // the card
  const FRAME = {x: -2.3, y: 1.75, turn: 4.5 * PI / 180, hx: 3.2, hy: 4.15, wx: 2.5, wy0: -3.1, wy1: 3.6, high: .85};
  const SETS = {wide:{beads:[-3.76,-5.85,.36,-3.41,-5.24,.36,-3.21,-4.57,.36,-3.16,-3.87,.36,-3.27,-3.25,.58,-3.46,-2.82,1.11,-3.82,-2.25,1.21,-4.27,-1.71,1.21,-4.78,-1.22,1.21,-5.28,-.72,1.21,-5.73,-.31,.95,-6.11,-.02,.43,-6.69,.34,.36,-7.35,.59,.36,-8.05,.69,.36,-8.74,.61,.36,-9.4,.35,.36,-9.98,-.04,.36,-10.5,-.52,.36,-10.92,-1.08,.36,-11.23,-1.71,.36,-11.42,-2.39,.36,-11.5,-3.09,.36,-11.46,-3.79,.36,-11.32,-4.48,.36,-11.08,-5.15,.36,-10.74,-5.76,.36,-10.33,-6.33,.36,-9.85,-6.85,.36,-9.3,-7.29,.36,-8.69,-7.64,.36,-8.03,-7.9,.36,-7.34,-8.0,.36,-6.64,-7.98,.36,-5.95,-7.81,.36,-5.32,-7.51,.36],guru:[-4.33,-6.72,.43],tassel:-33},tall:{beads:[-16.69,3.04,.36,-16.06,3.34,.36,-15.44,3.63,.36,-14.81,3.91,.36,-14.17,4.17,.36,-13.52,4.4,.36,-12.84,4.56,.36,-12.16,4.67,.36,-11.48,4.72,.36,-10.79,4.72,.36,-10.1,4.64,.36,-9.43,4.47,.36,-8.79,4.22,.36,-8.19,3.89,.36,-7.63,3.48,.36,-7.17,2.97,.36,-6.79,2.39,.36,-6.57,1.74,.36,-6.45,1.06,.36,-6.35,.38,.36,-6.3,-.31,.36,-6.2,-.99,.36,-6.02,-1.66,.36,-5.79,-2.3,.36,-5.44,-2.9,.36,-4.95,-3.38,.36,-4.38,-3.77,.36,-3.73,-4.01,.36],guru:[-2.72,-4.22,.43],tassel:-5}};
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const breathe = () => new Promise(done => setTimeout(done));        // lets the page answer a tap between two pieces of work
  const picture = src => { const image = new Image(); image.src = src; return image.decode().then(() => image); };
  const said = name => parseFloat(getComputedStyle(card).getPropertyValue(name)) || 0;

  let words = say(), kind = said('--tall') ? 'tall' : 'wide';
  const canvas = document.createElement('canvas');
  canvas.className = 'live'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, powerPreference: 'high-performance'});
  if (!gl) throw new Error('no WebGL 2');
  const light = which => picture(which === 'tall' ? 'bong-doc.webp?v=1' : 'bong-ngang.webp?v=1');
  const [qr, room, stone, leaf, glow, person, relief, garden, silk, twig] = await Promise.all([picture('qr.svg?v=2'), picture('phong.webp?v=1'), picture('mat-ban.webp?v=1'), picture('la.webp?v=1'),
    light(kind), picture(things.getBoundingClientRect().width / 15.2 * Math.min(devicePixelRatio || 1, 3) < 90 ? 'nguoi-nho.webp?v=1' : 'nguoi.webp?v=1'), picture('sau.webp?v=1'), picture('vuon.webp?v=1'), picture('tua.webp?v=1'), picture('canh.webp?v=1'),
    document.fonts.load('700 40px Fraunces', words.name), document.fonts.load('700 40px Inter', words.email)]);

  /* Light, measured in the room the desk was modelled in */
  const SUN = [-.4061, .4621, .7881], SKY = [[5.4313,4.6945,4.2886],[-1.3669,-1.3379,-1.3717],[.053,.2032,.3158],[1.4633,1.6494,2.0817],[-.4578,-.4997,-.5923],[.1781,.1354,.0924],[-.2392,-.3414,-.4743],[-.0578,-.0177,.0318],[.1835,.2824,.4674]];

  const HEAD = '#version 300 es\nprecision highp float; precision highp sampler2D;\n';
  // Seen through the page: the desk stays square, and a point z above it moves against the eye.
  const SPACE = `
    uniform vec4 view; uniform vec3 eye; uniform float c;
    vec4 seen(vec3 p) {
      float d = eye.z - p.z, q = d / eye.z;
      vec2 s = view.zw * q + c * vec2(p.x - eye.x * p.z / eye.z, eye.y * p.z / eye.z - p.y);
      return vec4(s.x / view.x * 2. - q, q - s.y / view.y * 2., (42. * d - 160.) / (38. * eye.z), q);
    }`;
  const LIGHT = `
    const float PI = 3.14159265; const vec3 SUNLIGHT = vec3(3.89, 3.44, 2.80), DESK = vec3(1.08, .90, .69);
    uniform sampler2D leaf, room; uniform vec4 wind; uniform vec3 lamp, sun, hour, SH[9]; uniform float evening, open;
    uniform mat3 M; uniform vec3 P; uniform vec2 span; uniform vec4 plain;
    float leaves(vec2 p) {                    // how much sun comes through the tree: a near twig and a far one
      if (plain.a > .5) return 1.;            // (a plain sheet, for cutting pictures out)
      vec2 a = p - vec2(-15., 13.), b = p - vec2(-12., 15.);
      a += wind.x * vec2(-a.y, a.x) + vec2(wind.y, 0.) + vec2(-15., 13.); b += wind.z * vec2(-b.y, b.x) + vec2(wind.w, 0.) + vec2(-12., 15.);
      return mix(.05, 1., textureLod(leaf, vec2((a.x + 21.) / 36., min((14. - a.y) / 54., .4995)), 0.).r * textureLod(leaf, vec2((b.x + 21.) / 36., clamp(.5 + (14. - b.y) / 54., .5005, 1.)), 0.).r);
    }
    float cover(vec3 here, vec3 way, float grow, float least) {       // how much of the card stands in the way of this light
      float lean = dot(way, M[2]); lean = abs(lean) < .05 ? (lean < 0. ? -.05 : .05) : lean;
      float t = dot(P - here, M[2]) / lean;
      if (t < 0.) return 0.;
      vec3 q = here + way * t - P;
      vec2 d = abs(vec2(dot(q, M[0]), dot(q, M[1]))) - span;
      float s = min(max(d.x, d.y), 0.) + length(max(d, 0.)), w = least + t * grow;
      return 1. - smoothstep(-w, w, s);
    }
    float sunny(vec3 here) { return leaves(here.xy - sun.xy / sun.z * here.z) * (1. - open * cover(here, sun, .024, .02)); }
    float free(vec3 here) { return 1. - open * cover(here, normalize(vec3(-.10, .09, 1.)), .62, .10) / (1. + pow(max(P.z - here.z, 0.) / 2.9, 1.6)); }
    vec3 dim(float direct, float sky) { return pow(vec3(max(.31 * sky + .69 * direct, .004)), vec3(.285, .365, .45)); }       // what that does to a printed colour
    vec3 soft(vec3 n) {
      return max(vec3(0.), SH[0]*.282095 + SH[1]*.488603*n.y + SH[2]*.488603*n.z + SH[3]*.488603*n.x + SH[4]*1.092548*n.x*n.y
        + SH[5]*1.092548*n.y*n.z + SH[6]*.315392*(3.*n.z*n.z - 1.) + SH[7]*1.092548*n.x*n.z + SH[8]*.546274*(n.x*n.x - n.y*n.y));
    }
    vec3 mirror(vec3 r, float blur, vec2 aside) {         // the room above, the desk below
      vec2 at = r.xy / (1. + max(r.z, 0.)) + aside;
      return mix(pow(textureLod(room, vec2(.5 + .5*at.x, .5 - .5*at.y), blur).rgb, vec3(2.2)) * 8., DESK, smoothstep(.10, -.16, r.z));
    }
    vec3 film(vec3 c) {                       // AgX, the film response the desk was developed with
      c = mat3(.6274,.0691,.0164, .3293,.9195,.0880, .0433,.0113,.8956) * c;
      c = mat3(.856627,.137319,.111898, .0951212,.761242,.0767994, .0482516,.101439,.811302) * c;
      c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      vec3 x = c*c, y = x*x;
      c = 15.5*y*x - 40.14*y*c + 31.96*y - 6.868*x*c + .4298*x + .1191*c - .00232;
      c = pow(max(c, 0.), vec3(1.16));
      c = mat3(1.1271,-.14133,-.14133, -.110607,1.15782,-.110607, -.0164939,-.0164939,1.25194) * c;
      c = pow(max(c, 0.), vec3(2.2));
      c = mat3(1.6605,-.1246,-.0182, -.5876,1.1329,-.1006, -.0728,-.0083,1.1187) * c;
      return pow(clamp(c, 0., 1.), vec3(1./2.2));
    }
    vec3 rich(vec3 c, float much) { return max(mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, much), 0.); }
    vec3 goldleaf(float l) {                  // what 24 carats make of a reflection this bright
      l = clamp(log2(max(l, .001)) * .175 + .455, 0., 1.);
      vec3 c = mix(vec3(.56, .37, .135), vec3(.79, .57, .245), smoothstep(0., .42, l));
      c = mix(c, vec3(.925, .735, .37), smoothstep(.36, .68, l));
      return mix(c, vec3(1., .955, .80), smoothstep(.68, 1., l));
    }
    // sunlight and room on a surface: .x of sheen is how rough it is, .y how much it mirrors
    vec3 shine(vec3 n, vec3 E, vec2 sheen, float direct, float sky) {
      float nl = max(dot(n, sun), 0.), nv = max(dot(n, E), .03), a2 = pow(sheen.x, 4.), k = sheen.x*sheen.x*.5;
      vec3 h = normalize(sun + E); float nh = max(dot(n, h), 0.), d = nh*nh*(a2 - 1.) + 1.;
      float F = sheen.y + (1. - sheen.y) * pow(1. - max(dot(h, E), 0.), 5.);
      vec3 s = SUNLIGHT * direct * nl * F * a2 / (PI*d*d) * .25 / ((nl*(1. - k) + k) * (nv*(1. - k) + k));
      vec4 r4 = sheen.x * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04);
      vec2 ab = vec2(-1.04, 1.04) * (min(r4.x*r4.x, exp2(-9.28*nv)) * r4.x + r4.y) + r4.zw;
      s += mirror(reflect(-E, n), mix(.4, 6.5, smoothstep(.12, .9, sheen.x)), sheen.y > .5 ? vec2(-.085, .095) : vec2(.09, -.12)) * mix(.5, 1., direct) * sky * (sheen.y * ab.x + ab.y);
      return sheen.y > .5 ? s * mix(vec3(1.), vec3(1.06, .78, .47), evening) : s;         // gold stays gold under the lamp
    }
    vec3 body(vec3 base, vec3 n, float direct, float sky, float floor_) { return base * (SUNLIGHT * max(dot(n, sun), 0.) * direct + soft(n) * sky + DESK * PI * (.5 - .5*n.z) * floor_) / PI; }
    vec3 develop(vec3 c, vec2 p, float dusk) {            // in the evening the sun is a lamp; then the grain of the film
      vec2 d = (p - lamp.xy) / lamp.z; float glow = 1.45 / pow(1. + dot(d, d), 2.6);
      vec3 l = pow(max(c, 0.), vec3(2.2)) * mix(hour, vec3(1.2, .87, .56) * glow + vec3(.0135, .0155, .0195), dusk);
      l = mix(l, min(l, .8 + .2 * (1. - exp(5. * (.8 - max(l, .8))))), dusk);      // close to the lamp the paper keeps its drawing
      vec2 s = fract(gl_FragCoord.xy * vec2(.1031, .1030)); s += dot(s, s.yx + 33.33);
      return pow(l, vec3(1. / 2.2)) + (fract((s.x + s.y) * s.x) - .5) * .006;
    }`;
  // The graphics driver translates these programs on the side, while the page goes on.
  const making = [], program = (vertex, fragment) => {
    const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, SPACE + vertex], [gl.FRAGMENT_SHADER, LIGHT + fragment]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, HEAD + text); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); making.push({p, at: {}, parts});
    return making.at(-1);
  };
  const made = async () => {
    const aside = gl.getExtension('KHR_parallel_shader_compile');
    for (const {p, at, parts} of making) {
      while (aside && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 12));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map(s => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const {name} = gl.getActiveUniform(p, i); at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
    }
  };
  // How coarse a pattern may be where one dot of the screen covers this much of it
  const COARSE = `
    float coarse(vec2 x, vec2 y) { return .5 * log2(max(max(dot(x, x), dot(y, y)), 1e-8)); }`;

  /* The desk top: the whole page. The words and buttons of the contact board stand out of it. */
  const table = program(`
    out vec2 xy;
    void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); xy = (q * view.xy - view.zw) / c * vec2(1., -1.); gl_Position = vec4(q.x*2. - 1., 1. - q.y*2., seen(vec3(0.)).z, 1.); }`, `
    in vec2 xy; out vec4 o;
    uniform sampler2D stone, fibre, glow, rise, tone; uniform vec4 field, board, under, flash; uniform float down, tap, up, level, run; uniform vec3 eye; float stones, threads;` + COARSE + `
    const float TALL = .28;                                // the highest thing on the board, in centimetres
    vec2 onto(vec2 p) { return vec2(p.x - board.x, board.y - p.y) / board.zw; }
    float high(vec2 p) {
      vec2 q = onto(p), two = textureLod(rise, q, 0.).ra; float h = (two.x + two.y / 255.) * TALL;
      // A thing under the finger goes down as one piece, and more on the side where it is pressed.
      if (p.x > under.x && p.x < under.z && p.y > under.y && p.y < under.w) h = max(h - down * (1. - .55 * abs((p.x - under.x) / (under.z - under.x) - tap)) * smoothstep(0., .04, h), 0.);
      return h * smoothstep(0., 1., up * 1.7 - q.y * .7);
    }
    vec3 desk(vec2 xy) {
      vec2 at = vec2(xy.x - field.x, field.y - xy.y) / field.zw, cut = clamp(at, vec2(.002), vec2(.998)), e = abs(at - cut);
      vec2 baked = vec2(textureLod(glow, cut * vec2(1., .5), 0.).r, textureLod(glow, cut * vec2(1., .5) + vec2(0., .5), 0.).r) * 1.4;      // sun and sky the still things leave
      baked = mix(baked, vec2(1.), clamp((e.x + e.y) * 20., 0., 1.));
      vec3 c = textureLod(stone, xy / vec2(22., -16.), stones).rgb * (1. + (textureLod(fibre, xy / 2.3, threads).b - .5) * .16);
      if (plain.a > .5) c = plain.rgb; if (plain.a > 1.5) baked = vec2(1.);
      vec3 here = vec3(xy, 0.); float direct = sunny(here) * baked.x, sky = free(here) * baked.y; vec2 q = onto(xy); vec3 halo = vec3(0.);
      if (plain.a < .5 && q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) {
        halo = vec3(1., .70, .36) * (textureLod(rise, q, 3.4 + level).b * .30 + textureLod(rise, q, 5. + level).b * .34 + textureLod(rise, q, 6.4 + level).b * .5) * up * evening * .55 * smoothstep(0., .09, min(min(q.x, 1. - q.x), min(q.y, 1. - q.y)));
        if (textureLod(rise, q, 5.2 + level).r > .004) {
          vec2 way = (eye.xy - xy) / eye.z, b = xy; float h = 0., over = TALL; const float N_ = 18.;
          for (float i = 1.; i <= N_; i++) {               // the ray from the eye comes down until it meets something
            h = TALL * (1. - i / N_);
            if (high(xy + way * h) >= h) { for (int k = 0; k < 5; k++) { float m = (h + over) * .5; if (high(xy + way * m) >= m) h = m; else over = m; } break; }
            over = h;
          }
          b = xy + way * h; h = max(high(b), 0.); vec2 to = sun.xy / sun.z; float shut = 0.;
          for (float i = 1.; i < 12.; i++) { float z = (TALL + .02 - h) * i / 11.; shut = max(shut, (high(b + to * z) - h - z) / (.010 + z * .13)); }
          direct *= 1. - clamp(shut, 0., 1.);
          vec2 s = onto(b); float nook = 1. - clamp((textureLod(rise, s, 4.6 + level).r * TALL * up - h) * 4.2, 0., .5); sky *= nook;
          if (max(h, textureLod(rise, s, 0.).r * TALL * .2) > .012) {           // (before it rises, a thing lies there as a print)
            float px = board.z / float(textureSize(rise, 0).x) * 1.3; vec3 m = textureLod(rise, s, 0.).rgb, E = normalize(eye - vec3(b, h));
            vec3 n = normalize(vec3(high(b - vec2(px, 0.)) - high(b + vec2(px, 0.)), high(b - vec2(0., px)) - high(b + vec2(0., px)), px * 2.6));
            float gold = smoothstep(.25, .75, m.g); direct *= mix(1., smoothstep(-.1, .55, dot(n, sun)), gold); vec3 base = pow(textureLod(tone, s, .4).rgb, vec3(2.2)), gleam = shine(n, E, mix(mix(vec2(.17, .05), vec2(.42, .04), m.b), vec2(.27, 1.), gold), direct, sky);
            c = rich(film((body(base, n, direct, sky, .5) + gleam * mix(.15, .45, m.b)) * 1.266), 1.25) + base * (.05 + .05 * m.b);
            c = mix(c, goldleaf(dot(gleam, vec3(.3, .55, .15)) * 1.1) * mix(.7, 1., nook), gold);
            if (run > 0. && b.x > flash.x && b.x < flash.z && b.y > flash.y && b.y < flash.w) {      // a light passes over it, from one side to the other
              float at = b.x - (b.y - flash.y) * .45 - mix(flash.x - 1.3, flash.z + .4, run); c += vec3(1., .93, .76) * exp(-at * at * 9.) * mix(.075 + .03 * m.b, .62, gold) * smoothstep(0., .5, n.z);
            }
            vec3 day = develop(c, xy, evening), lit = mix(vec3(1., .90, .70), vec3(1., .80, .46), gold) * (.62 + .38 * n.z);
            return mix(day, lit, smoothstep(.3, .8, m.b) * evening);
          }
        }
      }
      return develop(c * dim(direct, sky), xy, evening) + halo * c;
    }
    void main() {
      vec2 dx = dFdx(xy), dy = dFdy(xy), wide = vec2(textureSize(stone, 0)) / vec2(22., 16.);
      stones = max(coarse(dx * wide, dy * wide) - .35, 0.); threads = max(coarse(dx * 222.6, dy * 222.6), 0.);
      o = vec4(desk(xy), 1.);
    }`);

  /* The frame: white lacquer with a gilded slope around the opening. Beads and the man himself throw their shadow on it. */
  const FRAMED = `
    uniform vec4 frame, opening; uniform float high, swell; uniform sampler2D person, relief;
    vec2 into(vec2 p) { p -= frame.xy; return vec2(dot(p, frame.zw), dot(p, vec2(-frame.w, frame.z))); }
    vec2 turned(vec2 v) { return vec2(dot(v, frame.zw), dot(v, vec2(-frame.w, frame.z))); }
    vec2 onto(vec2 q) { return vec2((q.x - .1) * .178889 + .501667, (3.9 - q.y) * .1325102 + .0246914); }       // from the frame to the picture of him
    float rise(vec2 q) { float r = clamp((q.y + 3.1) / 1.4, 0., 1.); return mix(-.15, (.40 + .60 * textureLod(relief, onto(q), 0.).r) * swell, r*r*(3. - 2.*r)); }      // how far he stands out of it
    float shaded(vec3 here) {                  // his shadow
      vec2 q = into(here.xy), way = turned(sun.xy / sun.z), s = q + way * .5;
      s = q + way * max(rise(s) + high - here.z, 0.); s = q + way * max(rise(s) + high - here.z, 0.);
      float gap = max(rise(s) + high - here.z, 0.); vec2 uv = onto(s);
      return uv.y > .995 || uv.y < 0. ? 0. : textureLod(person, uv, clamp(1.5 + gap * 2.6, 0., 5.)).a * smoothstep(0., .06, gap);
    }`;
  const wood = program(`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in float part;
    uniform vec4 frame; out vec3 here, N; flat out float side;
    void main() {
      mat2 R = mat2(frame.z, frame.w, -frame.w, frame.z);
      here = vec3(R * at.xy + frame.xy, at.z); N = vec3(R * nor.xy, nor.z); side = part; gl_Position = seen(here);
    }`, FRAMED + `
    in vec3 here, N; flat in float side; out vec4 o; uniform vec3 eye; uniform vec4 near[10]; uniform sampler2D fibre;
    void main() {
      vec3 n = normalize(N), E = normalize(eye - here); float direct = sunny(here) * (1. - shaded(here)), sky = free(here);
      n = normalize(n + (texture(fibre, here.xy / 1.4 + here.z).rgb - .5) * .05);
      for (int i = 0; i < 10; i++) {
        vec3 to = near[i].xyz - here; float t = dot(to, sun), far = length(to);
        if (t > 0.) direct *= smoothstep(near[i].w - .012*t - .012, near[i].w + .012*t + .012, sqrt(max(far*far - t*t, 0.)));
        sky *= 1. - .75 * clamp(dot(n, to) / far, 0., 1.) * near[i].w * near[i].w / (far * far);
      }
      vec3 c;
      if (side > .5 && side < 1.5) c = goldleaf(dot(shine(n, E, vec2(.34, 1.), direct, sky), vec3(.3, .55, .15)) * 1.25 + .12);
      else c = film((body(vec3(.94, .905, .845), n, direct, sky, clamp(here.z / high, 0., 1.) * .55 + .3) + shine(n, E, vec2(.42, .035), direct, sky)) * 1.33) * vec3(1.03, 1.008, .962);
      o = vec4(develop(c, here.xy, evening), 1.);
    }`);

  /* What the opening looks out on: the garden the photograph was taken in, some way behind the frame */
  const outside = program(`
    layout(location=0) in vec3 at; uniform vec4 frame; out vec3 here;
    void main() { here = vec3(mat2(frame.z, frame.w, -frame.w, frame.z) * at.xy + frame.xy, at.z); gl_Position = seen(here); }`, FRAMED + `
    in vec3 here; out vec4 o; uniform vec3 eye; uniform sampler2D garden;
    void main() {
      vec2 q = into(here.xy), far = q + turned(here.xy - eye.xy) / (eye.z - here.z) * 2.7;
      vec2 at = vec2((far.x - .1) * 58. + 375.5, (3.9 - far.y) * 58. + 262.) / vec2(770., 730.);
      vec3 c = texture(garden, at).rgb;
      vec2 edge = vec2(min(q.x - opening.x, opening.z - q.x), min(q.y - opening.y, opening.w - q.y));
      float well = (1. - .42 * exp(-max(q.x - opening.x, 0.) / .22)) * (1. - .50 * exp(-max(opening.w - q.y, 0.) / .26)) * (1. - .2 * exp(-max(min(edge.x, edge.y), 0.) / .12));
      o = vec4(develop(c * mix(vec3(1.), dim(leaves(here.xy), 1.), .6) * well * mix(1., .78, shaded(here - vec3(0., 0., .5))), here.xy, evening), 1.);
    }`);

  /* Himself, on a skin that follows how near each part of him was to the camera */
  const man = program(`
    layout(location=0) in vec2 at; uniform vec4 frame; uniform float high, swell; uniform sampler2D relief; out vec3 here; out vec2 uv; out float up;
    float rise(vec2 u) { float y = 3.9 - (u.y - .0246914) / .1325102, r = clamp((y + 3.1) / 1.4, 0., 1.); return mix(-.15, (.40 + .60 * textureLod(relief, u, 0.).r) * swell, r*r*(3. - 2.*r)); }
    void main() {
      uv = at; vec2 q = vec2((at.x - .501667) / .178889 + .1, 3.9 - (at.y - .0246914) / .1325102); up = rise(at);
      here = vec3(mat2(frame.z, frame.w, -frame.w, frame.z) * q + frame.xy, high + up); gl_Position = seen(here);
    }`, `
    in vec3 here; in vec2 uv; in float up; out vec4 o; uniform sampler2D person, relief; uniform vec4 frame;
    void main() {
      vec4 t = texture(person, uv, -.6); if (t.a < .02) discard;
      vec4 far = texture(person, uv, 1.5); t.rgb = clamp(t.rgb + (t.rgb - far.rgb) * .30 * smoothstep(.93, 1., far.a), 0., t.a);
      vec2 e = vec2(1. / 150., 1. / 200.); vec2 g = vec2(textureLod(relief, uv + vec2(e.x, 0.), 1.).r - textureLod(relief, uv - vec2(e.x, 0.), 1.).r, textureLod(relief, uv - vec2(0., e.y), 1.).r - textureLod(relief, uv + vec2(0., e.y), 1.).r);
      vec3 n = normalize(vec3(-g * 1.6, 1.)); float turnedTo = clamp(dot(n, sun) / sun.z, .55, 1.25);
      float direct = sunny(here), foot = smoothstep(-.12, .22, up);
      vec3 c = t.rgb * dim(direct * turnedTo, free(here) * mix(.45, 1., foot));
      o = vec4(develop(c / t.a, here.xy, evening) * t.a, t.a);
    }`);

  /* Beads, turned from dark wood; one of red lacquer, and the thread */
  const bead = program(`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in vec4 spot; layout(location=3) in vec3 before; layout(location=4) in vec3 after; layout(location=5) in vec3 make; layout(location=6) in float roll;
    out vec3 here, N, inside; flat out vec4 own; flat out vec3 prev, next; flat out float seed;
    void main() {
      vec3 x = normalize(after - before), z = normalize(cross(x, vec3(0., 1., .3))), y = cross(z, x); float r = make.x * 40. + roll;
      mat3 B = mat3(x, y * cos(r) + z * sin(r), z * cos(r) - y * sin(r)); vec3 s = vec3(make.y, make.z, make.z);
      here = spot.xyz + B * (at * s); N = normalize(B * (nor / s)); inside = at; own = spot; prev = before; next = after; seed = make.x; gl_Position = seen(here);
    }`, FRAMED + `
    in vec3 here, N, inside; flat in vec4 own; flat in vec3 prev, next; flat in float seed; out vec4 o; uniform vec3 eye;
    float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) {
      vec3 i = floor(x), f = fract(x); f = f*f*(3. - 2.*f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    float past(vec3 from, vec3 way, vec3 ball, float r, float grow) {      // how much light gets past a neighbour
      vec3 to = ball - from; float t = dot(to, way); return t < 0. ? 1. : smoothstep(r - grow*t - .01, r + grow*t + .01, sqrt(max(dot(to, to) - t*t, 0.)));
    }
    float dark(vec3 from, vec3 n, vec3 ball, float r) { vec3 to = ball - from; float d = length(to); return 1. - clamp(dot(n, to) / d * .8 + .2, 0., 1.) * r*r / (d*d); }
    void main() {
      vec3 n = normalize(N), E = normalize(eye - here), base; float direct = sunny(here), sky = free(here), r = own.w; vec2 sheen;
      direct *= past(here, sun, prev, r, .012) * past(here, sun, next, r, .012); sky *= dark(here, n, prev, r) * dark(here, n, next, r);
      if (here.z < high) { float w = .02 + .014 * (high - here.z); vec2 k = abs(into(here.xy + sun.xy / sun.z * (high - here.z))) - vec2(3.2, 4.15); direct *= smoothstep(-w, w, max(k.x, k.y)); }
      sky *= mix(.42, 1., smoothstep(-.5, .9, n.z)); float low = here.z - (own.z - r), floor_ = smoothstep(0., .8, low / r) * .42 + .05;
      if (seed > 1.5) { base = vec3(.42, .014, .010); sheen = vec2(.13, .055); }
      else if (seed < 0.) { base = vec3(.30, .014, .008); sheen = vec2(.7, .03); }
      else {
        vec3 q = inside * r, s = q + seed * 31.; float a = seed * 57., w = .62*noise(s * 5.5) + .27*noise(s * 12.) + .11*noise(s * 27.);
        float ring = .5 + .5 * sin(dot(q.yz, vec2(cos(a), sin(a))) * 62. + (w * 2. - 1.) * 5.6 + q.x * 7.);
        base = mix(vec3(.022, .0095, .0056), vec3(.100, .040, .020), smoothstep(.1, 1., ring)) * mix(.75, 1.4, fract(seed * 13.7)); base *= 1. - .9 * smoothstep(.915, .95, abs(inside.x)); sheen = vec2(.24, .043);
      }
      vec3 way = reflect(-E, n); float seenPast = min(past(here, way, prev, r, .16), past(here, way, next, r, .16));
      seenPast = mix(.30, 1., seenPast) * mix(1., mix(.12, .55, smoothstep(.0, .7, low / r)), smoothstep(.05, -.2, way.z));
      vec3 c = film((body(base, n, direct, sky, floor_) + shine(n, E, sheen, direct, sky * seenPast) * (seed > 1.5 ? .55 : 1.)) * 1.266);
      o = vec4(develop(rich(c, seed > 1.5 ? 1.35 : 1.14), here.xy, evening), 1.);
    }`);

  /* The silk tassel: photographed strand by strand, laid down as a thin layer */
  const tuft = program(`
    layout(location=0) in vec2 at; uniform vec4 quad[4]; out vec2 uv; out vec3 here;
    void main() { vec4 q = quad[gl_VertexID]; here = q.xyz; uv = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)); gl_Position = seen(here); }`, `
    in vec2 uv; in vec3 here; out vec4 o; uniform sampler2D silk;
    void main() { vec4 t = texture(silk, uv, -.4); if (t.a < .01) discard; o = vec4(develop(t.rgb / t.a * dim(sunny(here), free(here)), here.xy, evening) * t.a, t.a); }`);

  /* Dust in the sun, seen only while something stirs the air: sharp at the height of the card, soft discs nearer to the eye */
  const mote = program(`
    uniform float age, dots; uniform vec4 board; out vec3 here; flat out float faint;
    float lot(float n) { return fract(sin(n * 127.1) * 43758.5453); }
    void main() {
      float i = float(gl_VertexID); vec3 p = fract(vec3(lot(i + .3), lot(i + 17.7), lot(i + 41.1)) + age * vec3(.011, -.007, .005) * (.4 + lot(i + 5.5)));
      here = vec3(mix(-view.z / c - 2., (view.x - view.z) / c + 2., p.x), mix(view.w / c + 2., -11., p.y), 1. + 12. * p.z); gl_Position = seen(here);
      float wide = .06 + .021 * abs(here.z - 2.4); gl_PointSize = max(1.5, c * dots * wide * eye.z / (eye.z - here.z)); faint = min(.8, .0042 / (wide * wide)) * (.45 + .55 * lot(i + 9.1)) * smoothstep(0., .08, p.z) * smoothstep(1., .92, p.z);
      vec2 at = (gl_Position.xy / gl_Position.w * vec2(.5, -.5) + .5) * view.xy - view.zw; faint *= 1. - smoothstep(-.6, .2, at.x / c - board.x) * smoothstep(-.6, .2, board.y + at.y / c);      // none where one reads
    }`, `
    in vec3 here; flat in float faint; out vec4 o; uniform float air;
    void main() {
      vec2 d = gl_PointCoord * 2. - 1.; float r = dot(d, d), a = smoothstep(1., .72, r) * (.72 + .28 * r); vec2 l = (here.xy - lamp.xy) / lamp.z;
      o = vec4(mix(vec3(1., .95, .84) * sunny(here) * .42, vec3(1., .70, .34) * 1.1 / pow(1. + dot(l, l), 1.6), evening) * a * faint * air, 0.);
    }`);


  /* The card: cotton paper, and on it lettering that really stands up. A ray walks down to it from the eye. */
  const paper = program(`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in vec2 uv; layout(location=3) in float face;
    uniform mat3 M; uniform vec3 P; uniform float bend, fit;
    out vec3 here, N, U, V; out vec2 st; flat out float side;
    void main() {
      float a = at.x / 4.5, slope = bend * 2. * a / 4.5;
      vec3 p = at; p.z += bend * (a * a - .33); p *= fit;
      float back = face > .5 && face < 1.5 ? -1. : 1.;
      here = M * p + P; st = uv; side = face;
      N = M * (face < 1.5 ? normalize(vec3(-slope, 0., 1.)) * back : nor);
      U = M * normalize(vec3(1., 0., slope)) * back; V = M * vec3(0., -1., 0.);
      gl_Position = seen(here);
    }`, `
    in vec3 here, N, U, V; in vec2 st; flat in float side; out vec4 o;
    uniform sampler2D ink, plate, fibre; uniform vec2 texels; uniform vec3 eye; uniform float relief_; float threads;` + COARSE + `
    const float TOP = .135;                                // the highest letter, in centimetres
    float high(vec2 a) { return (textureLod(plate, a, max(log2(texels.x / 1900.) + 1.15, 0.)).g * .75 + textureLod(plate, a, max(log2(texels.x / 1900.) + 2.4, .6)).g * .25) * TOP * relief_; }
    vec3 card(vec2 st, vec3 here) {
      vec3 E = normalize(eye - here), F0 = normalize(N), n = F0, base = vec3(0.); float metal = 1., wall = 0.; vec2 sheen = vec2(.26, 1.);
      vec3 f = textureLod(fibre, st * vec2(9., 5.5) / 2.1, threads).rgb;
      float through = 1., nook = 1.; vec3 point = here;
      if (side < 1.5) {
        vec3 u = normalize(U), v = normalize(V), way = vec3(dot(E, u), dot(E, v), dot(E, F0)), sunny_ = vec3(dot(sun, u), dot(sun, v), dot(sun, F0));
        vec2 cm = vec2(1. / 9., .5 / 5.5), step_ = way.xy / max(way.z, .25) * cm, a = vec2(st.x, (st.y + side) * .5), b = a;
        float h = 0., was = 0.;
        const float N_ = 18.;
        for (float i = 0.; i <= N_; i++) {                     // down through the layer until something is hit
          h = TOP * (1. - i / N_); b = a + step_ * h; float k = high(b);
          if (k >= h) { if (i > 0.) { float up = TOP / N_, over = was, under = k - h; h += up * under / max(under + over, 1e-4); b = a + step_ * h; } break; }
          was = h - k;
        }
        h = max(high(b), 0.); point = here + F0 * h;
        float lod = max(log2(texels.x / 1900.) + .8, 0.); vec2 e = 1.25 / texels;
        vec2 g = vec2(high(b + vec2(e.x, 0.)) - high(b - vec2(e.x, 0.)), high(b + vec2(0., e.y)) - high(b - vec2(0., e.y))) / (2.5 * vec2(9., 11.) / texels);
        vec3 p = textureLod(plate, b, lod).rgb; float gold = smoothstep(.12, .42, p.r), lacquer = smoothstep(.12, .42, p.b);
        vec2 weave = (f.rg * 2. - 1.) * mix(.42, .035, max(gold, lacquer));
        vec2 cut = max(abs(st - .5) * vec2(9., 5.5) - vec2(4.468, 2.718), 0.) / .032 * sign(st - .5);      // the edge the knife left
        n = normalize(n - (g.x * .55 + weave.x) * u - (g.y * .55 + weave.y) * v + (cut.x * u + cut.y * v) * .6);
        base = pow(textureLod(ink, b, lod * .5).rgb, vec3(2.2)) * mix(.82 + .36 * f.b, 1., lacquer);
        metal = gold; sheen = mix(mix(vec2(.88, .022), vec2(.16, .055), lacquer), vec2(.22, 1.), gold);
        if (sunny_.z > .02) {                                  // and up again towards the sun
          vec2 to = sunny_.xy / max(sunny_.z, .15) * cm; float shut = 0.;
          for (float i = 1.; i < 11.; i++) { float z = (TOP + .02 - h) * i / 10.; shut = max(shut, (high(b + to * z) - h - z) / (.006 + z * .16)); }
          through = 1. - clamp(shut, 0., 1.);
        }
        nook = 1. - clamp((textureLod(plate, b, 4.2 + log2(texels.x / 1900.)).g * TOP * relief_ - h) * 9., 0., .55);
      } else n = normalize(n + .12 * vec3(f.rg * 2. - 1., 0.));
      float direct = leaves(point.xy - sun.xy / sun.z * point.z) * through * smoothstep(-.01, .05, dot(F0, sun));
      vec3 gleam = shine(n, E, sheen, direct, nook);
      vec3 c = rich(film((body(base * (1. - metal), n, direct, nook, .55) + gleam * mix(1., .62, metal)) * 1.266), 1.22);
      c *= side == 1. ? 1.045 : 1.;
      c = mix(c, goldleaf(dot(gleam, vec3(.3, .55, .15))) * mix(.72, 1., nook), metal);
      return develop(c, here.xy, side == 1. ? evening * .86 : evening);      // a code has to be read at night, too
    }
    void main() {
      vec2 sx = dFdx(st), sy = dFdy(st); threads = max(coarse(sx * vec2(2194., 1341.), sy * vec2(2194., 1341.)), 0.);
      o = vec4(card(st, here), 1.);
    }`);

  // The board is drawn with knife edges. Worked over once, it has the soft ones of a cast thing; its height then takes two bytes.
  const press = program(`out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`, `
    in vec2 uv; out vec4 o; uniform sampler2D rise; uniform float grain;
    void main() {
      vec2 px = grain / vec2(textureSize(rise, 0)); float near = 0., far = 0., a = 0., b = 0., level = log2(grain);
      for (float y = -3.; y < 4.; y++) for (float x = -3.; x < 4.; x++) {
        vec2 d = vec2(x, y); float r = dot(d, d), k = exp(-r * .5), l = exp(-r * .32);
        near += k * textureLod(rise, uv + d * px * .8, 0.).r; a += k; far += l * textureLod(rise, uv + d * px * 2., 1. + level).r; b += l;
      }
      vec2 made = textureLod(rise, uv, 0.).gb; float soft_ = .28 * (1. - smoothstep(.93, 1., made.y));          // letters and signs keep a sharp edge
      float h = mix(near / a, far / b, soft_) * 255.; o = vec4(floor(h) / 255., made, fract(h));
    }`);
  /* Out of focus: while the card is close to the eye, the rest is not sharp */
  const haze = program(`out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(uv * 2. - 1., seen(vec3(0.)).z, 1.); }`, `
    in vec2 uv; out vec4 o; uniform sampler2D scene; uniform vec2 wide;
    void main() {
      float turn = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = vec3(0.);
      for (float i = .5; i < 20.; i++) c += textureLod(scene, uv + wide * sqrt(i / 20.) * vec2(cos(i * 2.4 + turn), sin(i * 2.4 + turn)), 0.).rgb;
      o = vec4(c / 20., 1.);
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

  await breathe();

  /* Shapes */
  const mesh = (data, sizes, index) => {
    const vao = gl.createVertexArray(), stride = sizes.reduce((a, b) => a + b) * 4; let from = 0; gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    sizes.forEach((n, slot) => { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, gl.FLOAT, false, stride, from); from += n * 4; });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return {vao, count: index.length};
  };
  const nothing = gl.createVertexArray();
  // a strip of quads between two rows of points
  const strip = (index, n, at) => { for (let i = 0; i < n; i++) { const a = at + i * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
  const sheet = (() => {                                      // the card: two faces with enough points to bend, and a gilded rim
    const cells = 28, data = [], index = [], point = (x, y, z, n, u, v, face) => { data.push(x, y, z, ...n, u, v, face); };
    for (const face of [0, 1]) { strip(index, cells, data.length / 9); for (let i = 0; i <= cells; i++) { const u = i / cells, x = (face ? .5 - u : u - .5) * W, z = face ? -T / 2 : T / 2, n = [0, 0, face ? -1 : 1]; point(x, H / 2, z, n, u, 0, face); point(x, -H / 2, z, n, u, 1, face); } }
    const rim = (path, n) => { strip(index, path.length - 1, data.length / 9); path.forEach(([x, y], i) => { point(x, y, T / 2, n, i / cells, 0, 2); point(x, y, -T / 2, n, i / cells, .02, 2); }); };
    const along = Array.from({length: cells + 1}, (_, i) => (i / cells - .5) * W);
    rim(along.map(x => [x, -H / 2]), [0, -1, 0]); rim(along.map(x => [-x, H / 2]), [0, 1, 0]);
    rim([[W / 2, -H / 2], [W / 2, H / 2]], [1, 0, 0]); rim([[-W / 2, H / 2], [-W / 2, -H / 2]], [-1, 0, 0]);
    return mesh(data, [3, 3, 2, 1], index);
  })();
  const bevel = .13, chamfer = .05, back = FRAME.high - bevel;
  const moulding = (() => {                                   // the frame: rings of four corners, from the outside over the top into the opening
    const {hx, hy, wx, wy0, wy1, high} = FRAME, data = [], index = [], ring = (x0, y0, x1, y1, z) => [[x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]];
    const rings = [ring(-hx, -hy, hx, hy, 0), ring(-hx, -hy, hx, hy, high - chamfer), ring(-hx + chamfer, -hy + chamfer, hx - chamfer, hy - chamfer, high), ring(-wx, wy0, wx, wy1, high), ring(-wx + bevel, wy0 + bevel, wx - bevel, wy1 - bevel, back), ring(-wx + bevel, wy0 + bevel, wx - bevel, wy1 - bevel, back - .2)];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) {
      const [a, b, d, e] = [rings[r][k], rings[r][(k + 1) % 4], rings[r + 1][k], rings[r + 1][(k + 1) % 4]], s = [0, 1, 2].map(i => b[i] - a[i]), t = [0, 1, 2].map(i => d[i] - a[i]);
      let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = hypot(...n); n = n.map(v => v / l);
      const at = data.length / 7; for (const p of [a, b, d, e]) data.push(...p, ...n, r === 3 ? 1 : 0); index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
    }
    return mesh(data, [3, 3, 1], index);
  })();
  const pane = (() => { const {wx, wy0, wy1} = FRAME, b = bevel - .01; return mesh([-wx + b, wy1 - b, back - .02, wx - b, wy1 - b, back - .02, -wx + b, wy0 + b, back - .02, wx - b, wy0 + b, back - .02], [3], [0, 2, 1, 1, 2, 3]); })();
  const skin = (() => { const nx = 64, ny = 86, data = [], index = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) data.push(i / nx, j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; index.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } return mesh(data, [2], index); })();
  const ball = (() => {                                       // a turned bead: round, a little flat where the thread goes in
    const data = [], index = [], rings = 22, seg = 34;
    for (let i = 0; i <= rings; i++) for (let s = 0; s <= seg; s++) { const a = PI * i / rings, b = TAU * s / seg, x = -cos(a) * .955, q = max(sin(a), .10); data.push(x, q * cos(b), q * sin(b), -cos(a), sin(a) * cos(b), sin(a) * sin(b)); }
    for (let i = 0; i < rings; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s; index.push(a, a + 1, a + seg + 1, a + seg + 1, a + 1, a + seg + 2); }
    return mesh(data, [3, 3], index);
  })();
  const beads = gl.createBuffer(), rolled = gl.createBuffer(); let strung = 0, near = [], quad = [], field = [0, 0, 1, 1], wooden = [], roll = new Float32Array(1), tip = [0, 0, 0, 0];
  function string() {                                         // lay out the beads of this arrangement
    const {beads: list, guru, tassel} = SETS[kind], R = .36, at = Array.from({length: list.length / 3}, (_, i) => list.slice(i * 3, i * 3 + 3)), rows = [], sub = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const dice = i => fract(sin(i * 12.9898 + 4.1) * 43758.5453), fract = v => v - Math.floor(v);
    at.forEach((p, i) => { const a = at[i - 1] || (kind === 'wide' ? guru : sub(p, at[1], -1)), b = at[i + 1] || guru, k = R * (.975 + .05 * dice(i + 50)); rows.push([...p, R, ...a, ...b, dice(i), k, k]); });
    const thread = (p, q) => { const m = sub(p, q, .5); rows.push([...m, .05, ...p, ...q, -1, hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 2, .045]); };
    thread(at[at.length - 1], guru); if (kind === 'wide') thread(at[0], guru);
    const d = tassel * PI / 180; rows.push([...guru, .43, guru[0] - 30 * cos(d), guru[1] - 30 * sin(d), guru[2], guru[0] + 30 * cos(d), guru[1] + 30 * sin(d), guru[2], 2, .43, .43]);
    strung = rows.length; gl.bindVertexArray(ball.vao); gl.bindBuffer(gl.ARRAY_BUFFER, beads); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows.flat()), gl.STATIC_DRAW);
    [[2, 4, 0], [3, 3, 16], [4, 3, 28], [5, 3, 40]].forEach(([slot, n, from]) => { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, gl.FLOAT, false, 52, from); gl.vertexAttribDivisor(slot, 1); });
    wooden = rows.map(([x, y, , , ax, ay, , bx, by, , seed], i) => { const l = hypot(bx - ax, by - ay) || 1; return {i, x, y, px: (by - ay) / l, py: (ax - bx) / l, v: 0, wood: seed >= 0 && seed < 1.5}; }).filter(bead => bead.wood); roll = new Float32Array(rows.length);
    gl.bindBuffer(gl.ARRAY_BUFFER, rolled); gl.bufferData(gl.ARRAY_BUFFER, roll, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 1, gl.FLOAT, false, 4, 0); gl.vertexAttribDivisor(6, 1); gl.bindVertexArray(null);
    near = at.map(p => [...p, R]).sort((a, b) => gap(a) - gap(b)).slice(0, 10).flat(); function gap([x, y]) { const q = inFrame(x, y); return hypot(max(abs(q[0]) - FRAME.hx, 0), max(abs(q[1]) - FRAME.hy, 0)); }
    const home = SETS.wide, a = (tassel - home.tassel) * PI / 180, [l, b, r, t] = [-5.2, -10.2, -.2, -6];
    quad = [[l, t], [r, t], [l, b], [r, b]].flatMap(([x, y]) => { x -= home.guru[0]; y -= home.guru[1]; return [guru[0] + x * cos(a) - y * sin(a), guru[1] + x * sin(a) + y * cos(a), .2, 1]; });
    tip = [guru[0], guru[1], cos(d), sin(d)];                 // where the tassel hangs from, and which way it lies
    field = kind === 'wide' ? [-12.8, 7.2, 18.4, 17.6] : [-12.6, 7.2, 18.2, 13.8];
  }
  const inFrame = (x, y) => { x -= FRAME.x; y -= FRAME.y; return [x * cos(FRAME.turn) + y * sin(FRAME.turn), -x * sin(FRAME.turn) + y * cos(FRAME.turn)]; };

  /* Textures: one unit each, for good */
  const units = ['ink', 'plate', 'fibre', 'room', 'stone', 'leaf', 'glow', 'person', 'relief', 'garden', 'silk', 'twig', 'scene', 'rise', 'tone'], crisp = gl.getExtension('EXT_texture_filter_anisotropic');
  const texture = (name, image, repeat) => {
    const unit = units.indexOf(name), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    const fill = image => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, name === 'person' || name === 'silk' || name === 'twig');
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
    };
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (crisp && unit < 3) gl.texParameteri(gl.TEXTURE_2D, crisp.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(crisp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    if (image) fill(image);
    return fill;
  };
  const inkFace = texture('ink'), plateFace = texture('plate');
  texture('fibre', felt(), true); texture('room', room); texture('stone', stone, true); texture('leaf', leaf); texture('person', person); texture('relief', relief); texture('garden', garden); texture('silk', silk); texture('twig', twig);
  const lit = texture('glow', glow), riseBoard = texture('rise'), toneBoard = texture('tone');
  string();
  // Cotton paper: thousands of short fibres, turned into slopes. It repeats without a seam.
  function felt() {
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d', {willReadFrequently: true}); g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
    for (let i = 0; i < 5200; i++) {
      const x = random() * n, y = random() * n, a = random() * TAU, l = 5 + random() * 20, b = a + (random() - .5) * 1.6;
      const near = v => v < 30 ? [0, n] : v > n - 30 ? [0, -n] : [0];
      g.strokeStyle = random() < .5 ? `rgba(255,255,255,${.05 + random() * .15})` : `rgba(0,0,0,${.05 + random() * .15})`; g.lineWidth = .7 + random() * 1.5;
      for (const dx of near(x)) for (const dy of near(y)) {
        g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + cos(a) * l * .5, y + dy + sin(a) * l * .5, x + dx + (cos(a) + cos(b)) * l * .5, y + dy + (sin(a) + sin(b)) * l * .5); g.stroke();
      }
    }
    const image = g.getImageData(0, 0, n, n), d = image.data, h = Uint8Array.from({length: n * n}, (_, i) => d[i * 4]);
    const at = (x, y) => h[(y + n) % n * n + (x + n) % n];
    for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) {
      d[i] = 128 + (at(x + 1, y) - at(x - 1, y)) * 1.1; d[i + 1] = 128 + (at(x, y + 1) - at(x, y - 1)) * 1.1; d[i + 2] = at(x, y);
    }
    g.putImageData(image, 0, 0);
    return c;
  }
  await breathe();
  let printed = 0, texels = [1, 1];
  function print(force) {
    const size = clamp(round(W * c * max(full(), 2) * 1.3), 900, 2000);
    if (!force && abs(size - printed) < printed * .12) return;
    printed = size;
    const sides = ['front', 'back'].map(side => window.cardArt({side, size, words, qr})), one = sides[0].ink, both = document.createElement('canvas');
    both.width = one.width; both.height = one.height * 2;
    const g = both.getContext('2d');
    for (const [layer, fill] of [['ink', inkFace], ['plate', plateFace]]) { sides.forEach((s, i) => g.drawImage(s[layer], 0, i * one.height)); fill(both); }
    texels = [both.width, both.height];
  }

  /* The contact board: what the page says there, cut out as a height and a colour. Every thing is moved so
     that its top, seen from the usual place of the eye, lies exactly where the page has it. */
  const keys = [...reach.querySelectorAll('[data-rise]')], ROW = .115, NEAR = 4.8;
  let board = [0, 0, 1, 1], rough = null, trying = false, grade = 0;
  function emboss() {
    const box = desk.getBoundingClientRect(), it = reach.getBoundingClientRect(), pad = 30, w = it.width + pad * 2, h = it.height + pad * 2, k = min(full(), sqrt(3.6e6 / (w * h))), x0 = it.left - box.left - pad, y0 = it.top - box.top - pad;
    const sheets = ['rise', 'tone'].map(() => { const s = document.createElement('canvas'); s.width = round(w * k); s.height = round(h * k); const g = s.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, s.width, s.height); g.lineJoin = g.lineCap = 'round'; return g; });
    // high: in centimetres. The colour reaches a little further than the height does, so that the sides have it too.
    const at = (high, draw, {gold = 0, light = 0, colour = '#0b3d31', side = 0}) => {
      const q = (home[2] - high) / home[2], place = g => g.setTransform(k * q, 0, 0, k * q, k * (ox * (1 - q) + c * home[0] * high / home[2] - x0), k * (oy * (1 - q) - c * home[1] * high / home[2] - y0));
      const [up, hue] = sheets; place(hue); hue.fillStyle = hue.strokeStyle = colour; hue.lineWidth = 6; if (side) { draw(hue, true); hue.lineWidth = 6; } draw(hue);
      place(up);
      if (side) { up.globalCompositeOperation = 'lighten'; up.fillStyle = up.strokeStyle = `rgb(0,${gold * 255},${light * 255})`; up.lineWidth = 6; draw(up, true); up.globalCompositeOperation = 'source-over'; }
      up.fillStyle = up.strokeStyle = `rgb(${round(high / .28 * 255)},${gold * 255},${light * 255})`; draw(up);
    };
    const slab = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const tablet = (x, y, r) => (g, around) => { const e = around ? -5 : 0; slab(g, x + e, y + e, r.width - 2 * e, r.height - 2 * e, 13 - e); g.fill(); };
    for (const key of keys) {
      const r = key.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top, kind = key.dataset.rise;
      if (kind === 'letters') {
        const node = key.firstChild, range = document.createRange(), style = getComputedStyle(key);
        // Like a good shop sign: a brass letter with a face of green enamel. The face is the page's own type, which nothing can draw more sharply.
        const text = edge => (g, around) => {
          g.font = `700 ${style.fontSize} ${style.fontFamily}`; const m = g.measureText('H'), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent; if (!around) g.lineWidth = edge || 1;
          for (let i = 0; i < node.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); const l = range.getBoundingClientRect(); if (l.width && node.data[i].trim()) { const spot = [node.data[i], l.left - box.left, l.top - box.top + up * l.height / all]; if (around || edge) g.strokeText(...spot); if (!around) g.fillText(...spot); } }
        };
        at(.068, text(1), {gold: 1, light: 1, side: 1}); at(.06, text(0), {light: 1});
      } else if (kind === 'row') {
        // A lacquered plate, with a hollow for the thumb where the number can be copied.
        const dish = key.querySelector('.copy').getBoundingClientRect();
        at(ROW, tablet(x, y, r), {colour: '#fffaf0', side: 1}); at(ROW - .022, g => { g.beginPath(); g.arc(dish.left - box.left + dish.width / 2, y + r.height / 2, 17, 0, TAU); g.fill(); }, {colour: '#f1e9da'});
      } else if (kind === 'tray') {
        // One larger plate for the places he can be found at, with a groove between each and the next.
        at(ROW, tablet(x, y, r), {colour: '#fffaf0', side: 1}); const slots = [...key.children].slice(1).map(slot => slot.getBoundingClientRect().top - box.top), from = key.querySelector('span').getBoundingClientRect().left - box.left;
        at(ROW - .035, g => { g.lineWidth = 1.3; for (const y of slots) { g.beginPath(); g.moveTo(from, y); g.lineTo(x + r.width - 11, y); g.stroke(); } }, {colour: '#dfd3bf'});
      } else if (kind === 'coin') {
        const X = x + r.width / 2, Y = y + r.height / 2, R = r.width / 2, rim = key.closest('[data-rise=row], [data-rise=tray]') ? 2.4 : 5, disc = R => (g, around) => { g.beginPath(); g.arc(X, Y, R + (around ? rim : 0), 0, TAU); g.fill(); };
        at(.165, disc(R), {gold: 1, light: .5, side: 1}); at(.140, disc(R - 2.1), {});
      } else if (kind !== 'slot') {
        const main = kind === 'main', high = main ? .245 : .19, plate = d => (g, around) => { const e = around ? -5 : d; slab(g, x + e, y + e, r.width - 2 * e, r.height - 2 * e, 13 - e); g.fill(); };
        at(high, plate(0), {gold: 1, light: .9, side: 1}); at(high - .022, plate(main ? 2.4 : 2), {colour: main ? '#0b3d31' : '#fbf4e4'});
      }
    }
    riseBoard(sheets[0].canvas); toneBoard(sheets[1].canvas); board = [(x0 - ox) / c, (oy - y0) / c, w / c, h / c]; rough = [round(w * k), round(h * k), k * c / 122]; grade = Math.log2(k / 2);
  }

  /* Where things are on the page: the picture of the portrait gives the scale, the button gives the card its place */
  let c = 50, dpr = 1, dense = 1, able = 1, swift = false, looks = 0, exact = [0, 0], wide = 1, high = 1, ox = 0, oy = 0, turn = 0, low = 2.4, lean = .2, from = [2, -16], rest = [0, 0], home = [0, -9, 30], fit = 1, lamp = [0, 0, 7], room_ = [9, 9], bough = [0, 9, .3, 0];
  const full = () => clamp(devicePixelRatio || 1, 1.5, 3);       // for what is printed and cast
  // The canvas has exactly the dots of the screen. What moves is drawn as finely as this device can (flow); what rests always has every dot.
  function size() {
    const most = sqrt(8.4e6 / (wide * high)), own = devicePixelRatio || 1; dense = min(clamp(own, 1, 3), most) * (forced || 1); dpr = min(clamp(own, 1.5, swift ? 2.5 : 2), most) * able;
    const [w, h] = [wide, high].map((v, i) => { const own = round(v * dense), told = exact[i]; return abs(told - own) < 2 && !forced ? told : own; });
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; looks = 0; }
  }
  function measure() {
    const box = desk.getBoundingClientRect(), it = things.getBoundingClientRect(); card.style.translate = ''; const own = card.getBoundingClientRect();
    if (!it.width || !box.width) return false;
    low = said('--z'); lean = said('--lean'); from = [said('--fx'), said('--fy')]; lamp = ['--lx', '--ly', '--lr'].map(said); home = ['--ex', '--ey', '--ed'].map(said); turn = -said('--turn') * PI / 180;
    wide = box.width; high = box.height; c = it.width / said('--tw');
    ox = it.left - box.left - said('--tx') * c; oy = it.top - box.top + said('--ty') * c;
    fit = (home[2] - low) / home[2];                         // the card hangs nearer to the eye, so it is made a little smaller and moved, to be seen where the button is
    const x = (own.left - box.left + own.width / 2 - ox) / c, y = (oy - own.top + box.top - own.height / 2) / c; rest = [home[0] + (x - home[0]) * fit, home[1] + (y - home[1]) * fit];
    // The eye goes only as far to either side as the card has room to move the other way.
    const k = low / (home[2] - low) * c; room_ = [((said('--tall') ? box.right + 8 : reach.getBoundingClientRect().left - 6) - own.right) / k, (own.left - box.left + 8) / k].map(far => clamp(far, 3, 9));
    bough = [said('--tall') ? max(.2 - ox / c, said('--bx')) : said('--bx'), oy / c + said('--by'), said('--bs'), said('--bt') * PI / 180];
    size(); print(); emboss();
    return true;
  }

  let forced = 0; try { forced = +localStorage.getItem('gk-bio-3d') || 0; } catch {}      // how sharp, whatever the device can do (for testing)
  if (forced) able = forced;

  /* How it moves: every number is pulled towards its goal by a spring */
  const spring = (value, stiff, damp) => ({x: value, v: 0, to: value, stiff, damp, step(dt) { this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt; this.x += this.v * dt; return abs(this.v) + abs(this.to - this.x); }});
  const lift = spring(low, 70, 13), pitch = spring(0, 90, 13), yaw = spring(0, 90, 13), spin = spring(0, 62, 11.5), eyeX = spring(0, 26, 9), eyeY = spring(0, 26, 9), sink = spring(0, 420, 30), forth = spring(0, 60, 8.5), sway = spring(0, 34, 2.6);      // the eye: how far from its usual place
  let under = [0, 0, 0, 0], flash = [0, 0, 0, 0], run = 0, rolling = false, turning = null, nod = 0, drift = still ? 0 : 1, flicker = 9, known = false, deep_ = .2, tap = .5, time = 0, last = 0, frame = 0, over = false, held = null, breeze = still ? 0 : 1, entrance = 1, night = 0, nightGoal = 0, visible = true, slow = 0, pace = 26, told = true, M = [], P = [], eye = [0, 0, 30];
  // The light on the desk goes by the visitor's own clock: a little pale early in the morning, clear all day, golden before dusk.
  const HOURS = [[0, 1, 1, 1], [5.4, 1.03, .955, .90], [7, 1.035, .99, .93], [9, 1, 1, 1], [15.4, 1, 1, 1], [16.6, 1.06, .975, .83], [17.6, 1.10, .93, .70], [18.6, 1.04, .86, .64], [24, 1, 1, 1]];
  const daylight = () => { const d = new Date(), t = d.getHours() + d.getMinutes() / 60, n = HOURS.findIndex(h => h[0] > t), [a, b] = [HOURS[n - 1], HOURS[n]], k = ease((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(i => mix(a[i], b[i], k)); };
  let hour = daylight();
  function pose() {
    // The card comes in from beside the visitor, turning over once and a half, and stops above the desk.
    const land = 1 - (1 - entrance) ** 3, far = 1 - land;
    const adrift = ease(drift);
    const a = lean + pitch.x + nod + adrift * .04 * sin(time * 1.1) + far * 1.1, b = yaw.x + adrift * .06 * sin(time * .83 + .6) + spin.x - far * PI * 3, r = turn + far * 1.2;
    const [sa, ca, sb, cb, sr, cr] = [sin(a), cos(a), sin(b), cos(b), sin(r), cos(r)];
    // columns of Rz(r) Rx(a) Ry(b)
    const about = ([x, y, w]) => [cr * x - sr * y, sr * x + cr * y, w];
    M = [...about([cb, sa * sb, -ca * sb]), ...about([0, ca, sa]), ...about([sb, -sa * cb, ca * cb])];
    const reach = (abs(M[2]) * W + abs(M[5]) * H) / 2 * fit;            // never through what lies beneath
    P = [rest[0] + far * from[0], rest[1] + far * from[1], max(lift.x + adrift * .09 * sin(time * 1.3) + far * 13 + 6 * far * land, reach + .9 * min(1, reach / 2))];
    const walk = (1 - ease(entrance * 1.05)) ** 1.5;
    eye = [home[0] + eyeX.x - walk * 13 + adrift * 1.5 * sin(time * .55), home[1] + eyeY.x - walk * 5 + adrift * sin(time * .41 + 1), home[2]];
  }
  const give = (at, values) => { for (const name in values) if (at[name]) { const v = values[name], l = at[name]; if (name === 'M') gl.uniformMatrix3fv(l, false, v); else if (typeof v === 'number') gl.uniform1f(l, v); else gl[`uniform${name === 'SH' ? 3 : v.length > 4 ? 4 : v.length}fv`](l, v); } };
  const use = ({p, at}, values) => { gl.useProgram(p); units.forEach((name, unit) => at[name] && gl.uniform1i(at[name], unit)); give(at, values); };
  const shape = ({vao, count}, many) => { gl.bindVertexArray(vao); many ? gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0, many) : gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); };
  const square = () => { gl.bindVertexArray(nothing); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  /* Canvases behind the canvas: what is drawn there is a picture that can be used again */
  const behind = {}, samples = min(4, gl.getParameter(gl.MAX_SAMPLES)), fine = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGB10_A2, SCENE = gl.TEXTURE0 + units.indexOf('scene');
  function hidden(name, w, h, form, depth, many) {
    const old = behind[name], s = {w, h, frames: [], stores: [], t: null}; if (old && old.w === w && old.h === h) return old;
    if (old) { old.frames.forEach(f => gl.deleteFramebuffer(f)); old.stores.forEach(r => gl.deleteRenderbuffer(r)); gl.deleteTexture(old.t); }
    gl.activeTexture(SCENE); gl.bindTexture(gl.TEXTURE_2D, s.t = gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, form, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const frame = () => { const f = gl.createFramebuffer(); s.frames.push(f); gl.bindFramebuffer(gl.FRAMEBUFFER, f); return f; }, store = (kind, at) => { const r = gl.createRenderbuffer(); s.stores.push(r); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many || 0, kind, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); };
    const painted = () => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.t, 0);
    s.f = frame(); if (many) store(form, gl.COLOR_ATTACHMENT0); else painted(); if (depth) store(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no canvas behind the canvas');
    if (many) { s.r = frame(); painted(); }
    return behind[name] = s;
  }
  const cast = gl.createTexture(), mould = gl.createFramebuffer();
  function polish() {
    const [w, h, grain] = rough, t = gl.TEXTURE_2D; rough = null;
    gl.activeTexture(gl.TEXTURE0 + units.length); gl.bindTexture(t, cast); gl.texImage2D(t, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mould); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, cast, 0); gl.viewport(0, 0, w, h);
    for (const what of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE]) gl.disable(what);
    use(press, {grain}); square(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.generateMipmap(t);
    gl.activeTexture(gl.TEXTURE0 + units.indexOf('rise')); gl.bindTexture(t, cast);
  }
  function paint(to, w, h, aside = [0, 0]) {                   // the whole place, drawn into one of those canvases; aside: by how much of a dot it is shifted
    pose(); if (rough && !trying) polish();
    if (rolling) { gl.bindBuffer(gl.ARRAY_BUFFER, rolled); gl.bufferSubData(gl.ARRAY_BUFFER, 0, roll); }
    const {turn: a, wx, wy0, wy1} = FRAME, swing = sway.x + .012 * breeze * sin(time * 1.3), hang = [...quad];
    for (let i = 0; i < 16; i += 4) { const x = quad[i] - tip[0], y = quad[i + 1] - tip[1]; hang[i] = tip[0] + x * cos(swing) - y * sin(swing); hang[i + 1] = tip[1] + x * sin(swing) + y * cos(swing); }
    const values = {view: [wide, high, ox + aside[0], oy + aside[1]], c, eye, lamp, hour, sun: SUN, SH: SKY.flat(), evening: night * (1 - .6 * Math.exp(-flicker * 5) * (.5 + .5 * sin(flicker * 47)) * (flicker < 1.2)), open: posed && posed.bare ? 0 : ease(entrance * 1.6), M, P, span: [W / 2 * fit, H / 2 * fit], fit,
      wind: [breeze * (.011 * sin(time * .9) + .006 * sin(time * 2.3 + 1)), breeze * .16 * sin(time * .7 + 2), breeze * (.014 * sin(time * .62 + 1.4) + .005 * sin(time * 1.7)), breeze * .3 * sin(time * .5)],
      frame: [FRAME.x, FRAME.y, cos(a), sin(a)], opening: [-wx + bevel, wy0 + bevel, wx - bevel, wy1 - bevel], high: FRAME.high, near, field, quad: hang, board, under, flash, run, level: grade, plain: posed && posed.plain || [0, 0, 0, 0], down: sink.x * deep_, tap, up: posed && (posed.bare || posed.alone) ? 0 : ease((entrance - .25) * 1.5), swell: (.15 + .85 * ease((entrance - .1) * 1.5)) * (1 + .6 * forth.x), texels, age: time, dots: w / wide, air: ease(breeze * 1.4) * ease(entrance * 3 - .6),
      bend: clamp(-spin.v * .035 + (1 - entrance) * .5, -.5, .5), relief_: ease((entrance - .55) * 2.4)};
    const scene = () => {
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      use(table, values); square();
      if (posed && posed.alone) return;
      use(wood, values); shape(moulding); use(outside, values); shape(pane);
      use(bead, values); shape(ball, strung);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(tuft, values); square(); use(man, values); shape(skin); gl.disable(gl.BLEND);
    };
    const blur = clamp((P[2] - low - 2) * .03, 0, .32) * ease(entrance * 4), frame = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); };
    if (blur > .012) {
      const s = blur > .1 ? .4 : .62, v = hidden('veil', max(1, round(w * s)), max(1, round(h * s)), gl.RGBA8, true, samples);
      gl.bindFramebuffer(gl.FRAMEBUFFER, v.f); gl.viewport(0, 0, v.w, v.h); scene(); settle(v);
      frame(); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.activeTexture(SCENE); gl.bindTexture(gl.TEXTURE_2D, v.t); use(haze, {...values, wide: [blur * c / wide, blur * c / high]}); square();
    } else { frame(); scene(); }
    // A twig of the tree reaches in at the window, so close to the eye that it is out of focus.
    const twigs = () => {
      if (posed && (posed.bare || posed.plain || posed.alone)) return;
      const z = NEAR, q = (home[2] - z) / home[2], [X, Y, k, lie] = bough, a = lie + breeze * (.022 * sin(time * .8) + .012 * sin(time * 1.9 + 1)) + clamp(eyeX.v * .0022, -.05, .05), [s, d] = [sin(a), cos(a)].map(v => v * k * q);
      // It never swings over his face or over the words.
      const far = z / (home[2] - z), aside = max(0, (home[0] - eye[0]) * far - (kind === 'tall' ? .3 : .35)), under = max(0, (eye[1] - home[1]) * far - (kind === 'tall' ? .1 : .3));
      const quad = [[-9, 0], [11.5, 0], [-9, -18.5], [11.5, -18.5]].flatMap(([x, y]) => [q * (X - aside) + home[0] * z / home[2] + d * x - s * y, q * (Y + under) + home[1] * z / home[2] + s * x + d * y, z, 0]);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(tuft, {...values, quad}); gl.uniform1i(tuft.at.silk, units.indexOf('twig')); square(); gl.disable(gl.BLEND);
    };
    if (P[2] > NEAR) twigs();
    if (entrance > 0 && !(posed && posed.bare)) { gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.CULL_FACE); use(paper, values); shape(sheet); }
    if (P[2] <= NEAR) twigs();
    if (values.air > .01) { gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use(mote, values); gl.bindVertexArray(nothing); gl.drawArrays(gl.POINTS, 0, 54); gl.disable(gl.BLEND); gl.depthMask(true); }
    // The words of the page lie on top of the things, and go with them.
    { const k = low / (home[2] - low) * c, d = c / home[2] * min(1, values.up); card.style.translate = `${(home[0] - eye[0]) * k}px ${(eye[1] - home[1]) * k}px`; reach.style.setProperty('--px', `${((home[0] - eye[0]) * d).toFixed(2)}px`); reach.style.setProperty('--py', `${((eye[1] - home[1]) * d).toFixed(2)}px`); }
  }
  const flat = () => { for (const what of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE]) gl.disable(what); };
  const lay = (s, to, w, h, keen) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); gl.activeTexture(SCENE); gl.bindTexture(gl.TEXTURE_2D, s.t); use(lens, {dot_: [1 / min(s.w, w), 1 / min(s.h, h)], keen}); square(); };
  const show = (s, keen) => { flat(); lay(s, null, canvas.width, canvas.height, keen); };
  // Where every edge was looked at several times, the looks are laid together
  const settle = s => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, s.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, s.r); gl.blitFramebuffer(0, 0, s.w, s.h, 0, 0, s.w, s.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); };
  // One frame of a movement
  let drawn = false;
  function sketch() {
    if (gl.isContextLost()) return;
    const w = round(wide * dpr), h = round(high * dpr), s = hidden('flow', w, h, gl.RGBA8, true, dpr > 2.1 ? min(2, samples) : samples);
    paint(s.f, w, h); settle(s); show(s, .15); looks = 0; drawn = true;
  }
  /* What rests is looked at again and again, each time from a fraction of a dot aside, and all the looks are laid over one another.
     So the picture comes into focus within a few frames, and ends finer than any single one could be. */
  const spread = (i, b) => { let f = 1, r = 0; for (; i; i = i / b | 0) { f /= b; r += f * (i % b); } return r - .5; };
  function look(most = 99) {
    if (gl.isContextLost()) return;
    const w = canvas.width, h = canvas.height, s = hidden('look', w, h, gl.RGBA8, true), m = hidden('memory', w, h, fine);
    if (!looks && drawn) { flat(); lay(behind.flow, m.f, w, h, .1); looks = 2; }
    const n = min(looks++, most); paint(s.f, w, h, [spread(looks, 2) / dense, spread(looks, 3) / dense]);
    flat(); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (n + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); lay(s, m.f, w, h, 0);
    show(m, .185);
  }
  // How long one picture takes, from the first line to the last
  const pixel = new Uint8Array(4), once = (act = sketch) => { const t = performance.now(); act(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - t; };
  const again = () => { frame = requestAnimationFrame(loop); };
  function loop(now) {
    const gap = now - last, dt = clamp(gap / 1000, 0, .05); last = now; time += dt; flicker += dt;
    // A device that cannot keep up gets a softer picture while things move, or goes back to the still one.
    // Frames also come late when the browser holds them back (battery saver, a window out of sight): then nothing is wrong with the picture.
    slow = gap > pace && !looks ? slow + min(gap, 400) / 26 : max(0, slow - 1);
    if (slow > 40) {
      slow = 0;
      if (!forced) { const cost = min(once(), once()); if (cost > 170) return lose(); if (cost > 14 && able > .5) { able *= .72; size(); } else if (cost > 33) return lose(); else pace = clamp(gap * 1.3, 26, 60); }
    }
    if (entrance < 1) { const was = entrance; entrance = min(1, entrance + dt / 2.1); if (was < .5 && entrance >= .5) forth.v = 6.5; if (entrance === 1) landed(); }      // he steps out of the picture, a little too far at first
    else drift = max(0, drift - dt / 1.5);
    if (abs(nightGoal - night) > .002) night += (nightGoal - night) * (1 - Math.exp(-dt * 6)); else night = nightGoal;
    lift.to = low + (held ? 2.4 : over ? .7 : ease(drift) * .25);
    if (!over && !held) pitch.to = yaw.to = 0;
    if (entrance === 1) breeze = max(0, breeze - dt / (swift ? 5 : 2.2));
    if (turning) {                                             // it draws back a little, is lifted, turns over with the far edge first, goes a little too far, and settles
      const x = turning.t = min(1, turning.t + dt / .88), was = spin.x, u = 2 * x ** .86, w = u - 2, over_ = .6;
      spin.x = mix(turning.from, spin.to, u < 1 ? u * u * ((over_ + 1) * u - over_) / 2 : (w * w * ((over_ + 1) * w + over_) + 2) / 2); spin.v = dt ? (spin.x - was) / dt : 0;
      lift.to = low + 3.5 * sin(PI * ease(x * 1.08)); nod = -.17 * sin(PI * x);
      if (x === 1) { turning = null; nod = spin.v = 0; sway.v += .24; card.dispatchEvent(new Event('rested')); }
    } else if (abs(spin.to - spin.x) > .05) lift.to = max(lift.to, low + 2.6 * abs(sin(spin.x)));
    if (run > 0 && (run += dt / .85) > 1) run = 0;
    if (rolling) { rolling = false; const rub = Math.exp(-dt * 3.4); for (const one of wooden) if (one.v) { roll[one.i] += one.v * dt; one.v *= rub; if (abs(one.v) < .04) one.v = 0; else rolling = true; } }
    let busy = 0;
    for (let n = 4; n--;) for (const s of [lift, pitch, yaw, spin, eyeX, eyeY, sink, forth, sway]) if (s !== spin || !turning) busy = max(busy, s.step(dt / 4));
    frame = 0;                                                 // only now may a new one be asked for
    if (!visible || document.hidden) return;
    const lives = breeze > 0 || night !== nightGoal;
    // Only the light still changes: then the picture may already come into focus. Otherwise it is a movement.
    if (busy > .003 || entrance < 1 || drift > 0 || held || turning || run > 0 || rolling || flicker < 1.2 || lives && !swift) { sketch(); again(); }
    else if (lives || looks < (swift ? 26 : 12)) { look(lives ? 9 : 99); again(); }
    else if (!known && !forced) {                              // at rest there is time to find out how fast this device really is
      known = true; const cost = min(once(look), once(look)), move = min(once(), once()); swift = cost < 11.5; if (move > 10.5) able *= max(.6, sqrt(10 / move));
      size(); looks = 99; show(behind.memory, .185);
    }
  }
  let posed = null;                                           // set while a picture of the page is being made
  const wake = air => {
    if (posed) return;
    hour = daylight();
    if (still) { for (const s of [lift, pitch, yaw, spin, eyeX, eyeY, sink, forth, sway]) { s.to = s === spin ? s.to : s === lift ? low : 0; s.x = s.to; s.v = 0; } night = nightGoal; entrance = 1; breeze = drift = looks = 0; flicker = 9; drawn = false; }
    else breeze = max(breeze, air || 0);
    if (!frame && visible && !document.hidden) { last = performance.now(); again(); }
  };

  // Going back to the still picture: nothing here may listen or draw any more.
  const ears = new AbortController(), eyes = [], hear = (who, what, act, how) => who.addEventListener(what, act, {...how, signal: ears.signal});
  const lose = () => { cancelAnimationFrame(frame); posed = {}; ears.abort(); eyes.forEach(e => e.disconnect()); canvas.remove(); card.style.translate = ''; gl.getExtension('WEBGL_lose_context')?.loseContext(); card.dispatchEvent(new Event('lost')); };

  await made();
  // Things may have changed while the pictures were on their way: the language, the light, the side up.
  const now = state(); words = say(); night = nightGoal = now.dark ? 1 : 0; told = now.front;
  spin.x = spin.to = now.front ? 0 : PI; entrance = now.landed || still ? 1 : 0;
  measure(); lift.x = lift.to = low;
  // Two small trials tell how long a whole picture would take. Without a graphics chip it would crawl, and the still picture serves better.
  if (!forced) {
    trying = true;
    const at = s => { able = s; size(); return min(once(), once()); }, area = () => wide * high * dpr * dpr;
    able = .25; size(); once(); await breathe(); const a = at(.25), few = area(), b = at(.5), many = area(), each = max(0, b - a) / (many - few); able = 1; size(); trying = false;
    if (a + 5 * max(0, b - a) > 95) { lose(); throw new Error('no graphics chip'); }
    swift = a + each * (canvas.width * canvas.height - few) < 11.5; size();
  }
  sketch();

  /* The hand */
  const tallness = key => ({main: .245, side: .19}[key.dataset.rise] || ROW);
  const place = key => {                                       // where on the desk a thing of the board lies: left, bottom, right, top
    const b = desk.getBoundingClientRect(), r = key.getBoundingClientRect(), h = tallness(key) / home[2], m = 3, q = 1 - h, sx = c * home[0] * h, sy = -c * home[1] * h, [l, t, R, B] = [r.left - b.left - m, r.top - b.top - m, r.right - b.left + m, r.bottom - b.top + m];
    return [((l - ox) * q + sx) / c, -((B - oy) * q + sy) / c, ((R - ox) * q + sx) / c, -((t - oy) * q + sy) / c];
  };
  const sweep = key => { if (still) return; flash = place(key); run = .001; wake(); };
  // The card has come to rest: once, a light runs over the button with the number.
  const landed = () => { const main = keys.find(key => key.dataset.rise === 'main'); if (main) sweep(main); card.dispatchEvent(new Event('landed')); };
  // Wooden beads roll under the hand, each about the thread; the tassel gives way and swings back.
  let hand = null;
  const stroke = event => {
    const b = desk.getBoundingClientRect(), x = (event.clientX - b.left - ox) / c, y = (oy - event.clientY + b.top) / c, t = event.timeStamp, gone = hand ? (t - hand.t) / 1000 : 0;
    if (gone > .002 && gone < .12) {
      const vx = (x - hand.x) / gone, vy = (y - hand.y) / gone, dx = x - tip[0], dy = y - tip[1], along = dx * tip[2] + dy * tip[3];
      for (const one of wooden) { const near = 1 - hypot(one.x - x, one.y - y) / .8; if (near > 0) { one.v = clamp(mix(one.v, (vx * one.px + vy * one.py) / .36, min(.7, near * 1.4)), -26, 26); rolling = true; } }
      if (along > .3 && along < 5 && abs(dy * tip[2] - dx * tip[3]) < .8) sway.v = clamp(sway.v + (vy * tip[2] - vx * tip[3]) * along * .003, -1.1, 1.1);
    }
    hand = {x, y, t};
  };
  const faceUp = () => cos(spin.to) > 0;
  let dragged = false;
  const tell = () => { if (told !== faceUp()) { told = faceUp(); card.dispatchEvent(new CustomEvent('turned', {detail: {front: told}})); } };
  const flip = (way = 1) => { spin.to = (round(spin.to / PI) + way) * PI; if (!still) turning = {from: spin.x, t: 0}; wake(.6); tell(); };
  const aim = (x, y) => {
    const box = card.getBoundingClientRect(), u = clamp((x - box.left) / box.width * 2 - 1, -1.6, 1.6), v = clamp((y - box.top) / box.height * 2 - 1, -1.6, 1.6);
    yaw.to = u * .22; pitch.to = v * .18;
  };
  const gaze = (x, y) => { eyeX.to = clamp(x, -1, 1) * room_[+(x > 0)]; eyeY.to = clamp(y, -1, 1) * 7; };        // where the visitor's eye goes
  hear(card, 'pointerdown', event => {
    if (event.button) return;
    held = {id: event.pointerId, x: event.clientX, y: event.clientY, from: spin.x, moved: 0, px: event.clientX, v: 0};
    try { card.setPointerCapture(event.pointerId); } catch {}
    aim(event.clientX, event.clientY); wake();
  });
  hear(card, 'pointermove', event => {
    if (!held || held.id !== event.pointerId) return;
    const dx = event.clientX - held.x, dy = event.clientY - held.y;
    held.moved = max(held.moved, hypot(dx, dy)); held.v = mix(held.v, event.clientX - held.px, .5); held.px = event.clientX;
    if (held.moved > 7) { turning = null; nod = 0; spin.to = held.from + dx / (W * c) * PI * 1.15; pitch.to = clamp(dy / (H * c), -1, 1) * .5; yaw.to = 0; }
  });
  const release = event => {
    if (!held || held.id !== event.pointerId) return;
    dragged = held.moved > 7;
    if (dragged) { spin.to = round((spin.x + held.v * .06) / PI) * PI; tell(); }
    held = null; if (event.pointerType === 'touch') over = false; pitch.to = 0; wake(.6);
  };
  hear(card, 'pointerup', release); hear(card, 'pointercancel', release);
  hear(card, 'click', event => {
    if (dragged) { dragged = false; return; }
    const box = card.getBoundingClientRect();
    flip(event.detail && event.clientX < box.left + box.width / 2 ? -1 : 1);
  });
  const atHim = event => { const b = desk.getBoundingClientRect(); return abs(event.clientX - b.left - ox - FRAME.x * c) < FRAME.hx * c && abs(event.clientY - b.top - oy + FRAME.y * c) < FRAME.hy * c; };
  if (!still) {
    hear(window, 'pointermove', event => {
      if (event.pointerType === 'touch' || held) return;
      gaze(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
      const box = card.getBoundingClientRect(), gap = hypot(max(box.left - event.clientX, 0, event.clientX - box.right), max(box.top - event.clientY, 0, event.clientY - box.bottom));
      over = gap < box.width * .12;
      if (over) aim(event.clientX, event.clientY);
      if (gap > 0) stroke(event); else hand = null;
      forth.to = !over && atHim(event) ? 1 : 0;
      wake(.4);
    }, {passive: true});
    hear(document.documentElement, 'pointerleave', () => { over = false; hand = null; forth.to = 0; gaze(0, 0); wake(); });
    // On a phone a finger drawn across the desk walks the eye around it; the page still scrolls up and down.
    let finger = null;
    hear(desk, 'pointerdown', event => { if (event.pointerType === 'touch' && !held) { finger = {id: event.pointerId, x: event.clientX, y: event.clientY}; if (atHim(event)) forth.v = 9; } wake(.6); }, {passive: true});
    hear(desk, 'pointermove', event => { if (finger && finger.id === event.pointerId && !held) { stroke(event); gaze((event.clientX - finger.x) / 130, (finger.y - event.clientY) / 160); wake(.4); } }, {passive: true});
    for (const end of ['pointerup', 'pointercancel']) hear(window, end, event => { if (finger && finger.id === event.pointerId) { finger = hand = null; if (!level) gaze(0, 0); wake(.4); } });
    hear(window, 'scroll', () => { if (!level) eyeY.to = -clamp(scrollY / 260, 0, 1) * 6; wake(.4); }, {passive: true});
  }
  hear(card, 'focus', () => { if (card.matches(':focus-visible')) { over = true; pitch.to = -.06; yaw.to = .1; wake(); } });
  hear(card, 'blur', () => { over = false; wake(); });
  // Things come up to meet the pointer and go down under the finger, most on the side where it presses.
  if (!still) for (const key of keys) {
    const kind = key.dataset.rise, row = key.closest('[data-rise=row], [data-rise=slot]'); if (kind === 'letters' || kind === 'tray' || row && row !== key) continue;
    const own = row || key.closest('a, button'), tall = tallness(key);
    const set = (to, event) => { const r = key.getBoundingClientRect(); under = place(key); deep_ = tall; tap = clamp((event.clientX - r.left) / r.width); sink.to = to; wake(); };
    hear(own, 'pointerenter', event => { if (event.pointerType !== 'touch') { sink.x = 0; sweep(key); set(-.032 / tall, event); } }); let since = 0, up = 0; hear(own, 'pointerdown', event => { clearTimeout(up); since = performance.now(); if (event.pointerType === 'touch') sweep(key); set(.66, event); });
    const release = to => { clearTimeout(up); up = setTimeout(() => { sink.to = to; wake(); }, max(0, 130 - performance.now() + since)); };      // even the shortest tap is seen to press
    for (const end of ['pointerup', 'pointercancel']) hear(own, end, event => release(event.pointerType === 'touch' ? 0 : -.032 / tall)); hear(own, 'pointerleave', () => release(0));
  }
  // A phone held at an angle is an eye that moves around the desk.
  let level = null, felt_ = null;
  const tilt = ({beta, gamma}) => {
    if (beta === null || gamma === null || held) return;
    level = level ? {beta: mix(level.beta, beta, .012), gamma: mix(level.gamma, gamma, .012)} : {beta, gamma}; felt_ = felt_ ? {beta: mix(felt_.beta, beta, .16), gamma: mix(felt_.gamma, gamma, .16)} : {beta, gamma};      // (a hand trembles)
    const x = clamp((felt_.gamma - level.gamma) / 22, -1, 1), y = clamp((felt_.beta - level.beta) / 22, -1, 1);
    if (hypot(x - eyeX.to / room_[+(x > 0)], y + eyeY.to / 7) > .035) { gaze(x, -y); yaw.to = -x * .12; wake(.3); }
  };
  const asks = !still && window.DeviceOrientationEvent && matchMedia('(hover: none)').matches && DeviceOrientationEvent.requestPermission && CSS.supports('-webkit-touch-callout', 'none');      // only iPhones and iPads do
  if (!still && !asks && window.DeviceOrientationEvent && matchMedia('(hover: none)').matches) hear(window, 'deviceorientation', tilt);


  desk.insertBefore(canvas, card); desk.classList.add('alive'); document.documentElement.classList.remove('arriving');
  const refit = async () => {
    if (ears.signal.aborted) return;
    const next = said('--tall') ? 'tall' : 'wide';
    if (next !== kind) { const image = await light(next).catch(() => null); if (!image) return; kind = next; lit(image); string(); }
    if (measure()) { sketch(); wake(); }
  };
  let later; eyes.push(new ResizeObserver(() => { clearTimeout(later); later = setTimeout(refit, 60); }), new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); })); eyes.forEach(e => e.observe(desk));
  // Where a dot of the page is not a whole number of dots of the screen, only the browser knows how many the canvas covers. One too few, and all of it would be blurred.
  try {
    const count = new ResizeObserver(([entry]) => { const its = entry.devicePixelContentBoxSize?.[0]; if (!its || ears.signal.aborted) return; exact = [its.inlineSize, its.blockSize]; const was = canvas.width + canvas.height; size(); if (canvas.width + canvas.height !== was) { sketch(); wake(); } });
    count.observe(canvas, {box: 'device-pixel-content-box'}); eyes.push(count);
  } catch {}
  hear(things, 'load', refit);
  hear(document, 'visibilitychange', () => { if (document.hidden) return; if (!still) eyeX.v += 26; wake(.8); });          // welcome back
  hear(canvas, 'webglcontextlost', lose);
  wake();
  return {
    flip,
    asks: !!asks,                                                    // whether this phone wants a yes before it tells how it is held
    follow: () => DeviceOrientationEvent.requestPermission().then(answer => { if (answer === 'granted') { hear(window, 'deviceorientation', tilt); return true; } return false; }, () => false),
    night(state) { if (state && !nightGoal && !still) flicker = 0; nightGoal = state ? 1 : 0; wake(.6); },
    code(text) { words = text; print(true); sketch(); wake(); },                                 // another code on the back
    speak(text) { words = text; print(true); emboss(); sketch(); wake(); },
    emboss() { emboss(); sketch(); wake(); },
    glance() { yaw.v += 2.2; pitch.v -= 1; wake(.4); },                // the light runs over the gold once
    offer() { if (still) return; lift.v += 46; pitch.v -= 3.4; yaw.v += 1.1; sway.v += .22; wake(.6); },      // the card is held out to the visitor for a moment
    pose(o) { posed = o; hour = o.hour || [1, 1, 1]; Object.assign(lift, {x: o.z ?? low, to: o.z ?? low}); pitch.x = pitch.to = o.pitch || 0; yaw.x = yaw.to = o.yaw || 0; spin.x = spin.to = o.spin || 0; eyeX.x = eyeX.to = o.ex || 0; eyeY.x = eyeY.to = o.ey || 0; entrance = o.entrance ?? 1; breeze = o.air || 0; time = o.time || time; forth.x = forth.to = o.forth || 0; sway.x = sway.to = o.sway || 0; run = o.run || 0; if (o.flash) flash = place(keys[o.flash - 1]); drift = o.drift || 0; flicker = 9; night = nightGoal = o.night || 0; cancelAnimationFrame(frame); frame = 0; looks = 0; drawn = false; if (o.moving) return sketch(); for (let n = o.looks || 6; n--;) look(); }      // for pictures of it
  };
};
