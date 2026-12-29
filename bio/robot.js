/* A small robot keeps him company on the step. It greets whoever comes in, follows them with its eyes and shows where the number is.
   Left alone it is never quite still: it walks about, sits down on the edge and dangles its legs, dances, wonders at something.
   And now and then it leaves the room: it leaps down onto the figures of his number, and dials it with its feet; or it hides behind his legs.
   Its face tells what it feels (MOODS), and it answers to being patted, tickled, stroked, shaken and clapped. It has things of its own:
   a computer, a telephone with which it also takes a picture of the two of them, a board that it rides along the step and along his number, a ball that anybody may throw (it runs after it),
   soap bubbles that anybody may burst, and paper for a plane that it sends to the key with which one writes to him.
   It has a small canvas of its own, laid over the room and drawn for the same eye (see the.js), so the room can rest while it moves.
   The light that reaches the place where it stands, what its glass and plastic mirror, and the soft shade it throws on the oak
   were worked out in the same room, ray by ray, and are kept in one tiny picture (robot.webp).
   Lengths are metres: x to the right, y up from the step, z towards the visitor. */
'use strict';
const robotLight = new Image(); robotLight.src = 'robot.webp?v=1';      // on its way before the room is ready
window.liveRobot = async function ({desk, chip, still, bubble, day, off = false}) {
  const {PI, sin, cos, tan, min, max, abs, sign, hypot, round, floor, ceil, pow, sqrt, atan2, random} = Math;
  const finger_ = () => matchMedia('(pointer:coarse)').matches;
  const HOME = -.62, STAND = [HOME, -.955, -.28], NECK = [0, .186, 0], TOP = .366, LONG = .068, FAR = 2.3;      // where it stands in the room, where its head turns, how long an arm is, how far away the eye is
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), breathe = () => new Promise(done => setTimeout(done));
  const canvas = document.createElement('canvas'); canvas.className = 'robot'; canvas.setAttribute('aria-hidden', 'true');
  const touch = document.createElement('button'); touch.className = 'poke'; touch.tabIndex = -1; touch.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, depth: true, ...chip}); if (!gl) throw new Error('no WebGL 2');
  await robotLight.decode();

  /* Its body: solids that are round all over, |x/a|^n + |y/b|^n + |z/c|^n = 1, or turned on a lathe. Every point knows its part and what it is made of. */
  const data = [], index = [];
  const blob = (part, stuff, middle, size, n, fine, axis = -1) => {
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
      const first = data.length / 7, u = (k + 1) % 3, v = (k + 2) % 3;
      for (let j = 0; j <= fine; j++) for (let i = 0; i <= fine; i++) {
        const d = []; d[k] = s; d[u] = tan(PI / 4 * (i / fine * 2 - 1)); d[v] = tan(PI / 4 * (j / fine * 2 - 1));
        let r, g;
        if (axis < 0) { r = pow(d.reduce((sum, x) => sum + pow(abs(x), n), 0), -1 / n); g = d.map((x, i) => sign(x) * pow(abs(x) * r, n - 1) / size[i]); }
        else { const e = (axis + 1) % 3, f = (axis + 2) % 3, ring = hypot(d[e], d[f]) || 1e-9; r = pow(pow(abs(d[axis]), n) + pow(ring, n), -1 / n); g = []; g[axis] = sign(d[axis]) * pow(abs(d[axis]) * r, n - 1) / size[axis]; for (const i of [e, f]) g[i] = d[i] / ring * pow(ring * r, n - 1) / size[i]; }
        const l = hypot(...g) || 1; data.push(...middle.map((c, i) => c + d[i] * r * size[i]), ...g.map(x => x / l), part * 16 + stuff);
      }
      for (let j = 0; j < fine; j++) for (let i = 0; i < fine; i++) { const p = first + j * (fine + 1) + i; index.push(p, p + 1, p + fine + 2, p, p + fine + 2, p + fine + 1); }
    }
  };
  const hose = (part, stuff, r, x = 0, top = 0, long = LONG, along = 14) => {
    const first = data.length / 7, around = 18;
    for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const t = i / around * 2 * PI; data.push(x + cos(t) * r, top - j / along * long, sin(t) * r, cos(t), 0, sin(t), part * 16 + stuff); }
    for (let j = 0; j < along; j++) for (let i = 0; i < around; i++) { const p = first + j * (around + 1) + i; index.push(p, p + 1, p + around + 2, p, p + around + 2, p + around + 1); }
  };
  const cone = (part, stuff, [x, y, z], r, high, [side, back] = [0, 0], along = 6, around = 36) => {      // side, back: how far it leans that way
    const first = data.length / 7, [cs, ss, cb, sb] = [cos(side), sin(side), cos(back), sin(back)], put = ([a, b, c]) => { [b, c] = [b * cb + c * sb, c * cb - b * sb]; return [a * cs + b * ss, b * cs - a * ss, c]; }, l = hypot(r, high);
    for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const t = i / around * 2 * PI, k = 1 - j / along, a = put([cos(t) * r * k, high * j / along, sin(t) * r * k]), n = put([cos(t) * high / l, r / l, sin(t) * high / l]); data.push(x + a[0], y + a[1], z + a[2], ...n, part * 16 + stuff); }
    for (let j = 0; j < along; j++) for (let i = 0; i < around; i++) { const p = first + j * (around + 1) + i; index.push(p, p + 1, p + around + 2, p, p + around + 2, p + around + 1); }
  };
  const sleeve = (part, stuff, [a, b, c, d], z, r, end, flat, along = 26, around = 40) => {      // cloth along a bent line: r and end, how wide it is where it starts and where it ends; flat: how deep it is there
    const first = data.length / 7, on = (t, k) => (1 - t) ** 3 * a[k] + 3 * t * (1 - t) ** 2 * b[k] + 3 * t * t * (1 - t) * c[k] + t ** 3 * d[k], wide = t => end + (r - end) * (1 - t) ** 1.25;
    for (let j = 0; j <= along; j++) { const t = j / along, e = 1e-3, x = on(t, 0), y = on(t, 1), dx = on(t + e, 0) - on(t - e, 0), dy = on(t + e, 1) - on(t - e, 1), l = hypot(dx, dy), [u, v] = [dy / l, -dx / l], w = wide(t), deep = 1 - (1 - flat) * (1 - t) ** 2, slope = (wide(max(0, t - e)) - wide(min(1, t + e))) / l;
      for (let i = 0; i <= around; i++) { const q = i / around * 2 * PI, p = cos(q), s = sin(q), n = [u * p + dx / l * slope, v * p + dy / l * slope, s / deep], h = hypot(...n); data.push(x + u * p * w, y + v * p * w, z + s * w * deep, ...n.map(x => x / h), part * 16 + stuff); } }
    for (let j = 0; j < along; j++) for (let i = 0; i < around; i++) { const p = first + j * (around + 1) + i; index.push(p, p + 1, p + around + 2, p, p + around + 2, p + around + 1); }
  };
  const skin = (part, stuff, rows, along, around, n = 2) => {      // cloth in rings one above the other, [how high, how wide, how deep], smooth from one to the next; n: how square they are
    const first = data.length / 7, at = (u, v) => { const k = u * (rows.length - 1), i = min(rows.length - 2, floor(k)), t = k - i, [a, b, c, d] = [-1, 0, 1, 2].map(j => rows[clamp(i + j, 0, rows.length - 1)]), [y, w, z] = [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)), p = cos(v * 2 * PI), s = sin(v * 2 * PI), r = pow(pow(abs(p), n) + pow(abs(s), n), -1 / n); return [w * p * r, y, z * s * r]; };
    for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const u = j / along, v = i / around, e = .002, p = at(u, v), [a, b] = [[at(min(1, u + e), v), at(max(0, u - e), v)], [at(u, v + e), at(u, v - e)]].map(([x, y]) => x.map((q, k) => q - y[k])), g = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = hypot(...g) || 1; data.push(...p, ...g.map(x => x / l), part * 16 + stuff); }
    for (let j = 0; j < along; j++) for (let i = 0; i < around; i++) { const p = first + j * (around + 1) + i; index.push(p, p + 1, p + around + 2, p, p + around + 2, p + around + 1); }
  };
  const WHITE = 0, DARK = 1, BLUE = 2, PAPER = 3, LEAF = 4, METAL = 5, PHONE = 6, BALL = 7, CLOTH = 8, CUFF = 9, SUIT = 10, SHIRT = 11, SHOE = 12, POM = 13, FINGER = 14, SHADES = 15, MUG = 15.2, STRAW = 15.4;                       // parts: 0 and 5 the feet, 1 body, 2 head, 3 and 4 the arms, 6 and 7 the legs, 8 and 9 the two halves of its computer, 10 its ball, 11 its board, 12 an iced coffee
  for (const s of [-1, 1]) {
    blob(s < 0 ? 0 : 5, SHOE, [.041 * s, .0165, .012], [.031, .0165, .043], 3.2, 12); hose(s < 0 ? 6 : 7, SUIT, .0226, .0385 * s, .096, .076, 9);
    blob(2, BLUE, [.1035 * s, .258, -.004], [.0135, .037, .037], 4.5, 12, 0); blob(2, WHITE, [.1165 * s, .258, -.004], [.006, .023, .023], 4, 10, 0);
    const arm = s < 0 ? 3 : 4; blob(1, SUIT, [.0625 * s, .1490, 0], [.0200, .0190, .0230], 2.3, 10); hose(arm, SUIT, .0158, 0, 0, .0630); hose(arm, SHIRT, .0134, 0, -.0560, .0125, 3); blob(arm, WHITE, [0, -.0765, .0005], [.0142, .0165, .0168], 2.5, 10); blob(arm, FINGER + .4, [-.0040, -.0760, .0172], [.0058, .0120, .0060], 2.4, 6, 1);
    for (let i = 0; i < 4; i++) blob(arm, FINGER + i / 10, [0, -.0900 - (i % 3 ? .0012 : 0), -.0108 + i * .0074], [.0056, .0118, .0046], 3, 5, 1);      // hands, each with a thumb and four fingers
    if (s > 0) { hose(arm, BLUE, .0143, 0, -.0630, .0050, 2); blob(arm, DARK, [.0150, -.0655, 0], [.0028, .0056, .0062], 4, 6); }      // and a watch on the left one
  }
  await breathe();
  skin(1, SUIT, [[.0580, .0620, .0480], [.0590, .0745, .0590], [.0700, .0765, .0610], [.0900, .0740, .0590], [.1120, .0735, .0580], [.1340, .0750, .0578], [.1520, .0745, .0535], [.1640, .0640, .0450], [.1725, .0430, .0350], [.1755, .0300, .0290]], 26, 48, 2.5); blob(1, SUIT, [0, .0720, 0], [.0605, .0260, .0470], 3, 10); skin(1, SHIRT, [[.1600, .0345, .0335], [.1690, .0342, .0332], [.1790, .0318, .0308], [.1815, .0290, .0280], [.1780, .0270, .0262]], 8, 28); blob(1, BLUE, [0, .1665, .0338], [.0076, .0070, .0052], 3, 8); blob(1, DARK, [0, .180, 0], [.025, .016, .025], 4, 8, 1);      // dressed as he is: a jacket, a white shirt, and a tie of its own blue
  blob(2, WHITE, [0, .258, 0], [.100, .072, .068], 3.4, 26); blob(2, DARK, [0, .340, -.004], [.0034, .020, .0034], 6, 4, 1); blob(2, BLUE, [0, .366, -.004], [.0110, .0110, .0110], 2, 10);
  blob(8, METAL, [0, 0, 0], [.0560, .0034, .0370], 9, 10); blob(9, METAL, [0, .0370, 0], [.0560, .0370, .0030], 9, 12); for (const s of [4, 3]) blob(s, PHONE, [s > 3 ? .004 : -.004, -.092, 0], [.0052, .0330, .0165], 6, 8); blob(10, BALL, [0, 0, 0], [1, 1, 1], 2, 12); blob(11, BLUE, [0, 0, 0], [.0900, .0045, .0265], 4, 10); for (const s of [-1, 1]) for (const k of [-1, 1]) blob(11, WHITE, [.056 * s, -.0090, .0165 * k], [.0078, .0078, .0058], 2.4, 6);      // things of its own, out of sight until it wants them
  for (const s of [-1, 1]) { blob(2, SHADES, [.0335 * s, .2585, .0735], [.0290, .0228, .0040], 4.2, 9); blob(2, SHADES, [.0680 * s, .2725, .0690], [.0085, .0030, .0036], 3, 5); } blob(2, SHADES, [0, .2675, .0735], [.0085, .0030, .0030], 3, 5);      // sunglasses
  skin(12, MUG, [[-.0195, .0010, .0010], [-.0200, .0085, .0085], [-.0185, .0122, .0122], [-.0060, .0136, .0136], [.0080, .0152, .0152], [.0190, .0165, .0165], [.0205, .0160, .0160], [.0180, .0140, .0140], [.0165, .0010, .0010]], 22, 26); hose(12, STRAW, .0021, .0050, .0440, .0480, 4);
  const PARTY = {at: [.046, .3225, .006], r: .031, high: .080, lean: .21};      // on the first days of a year it wears a hat: of leaves at Tết, else one of paper
  if (!day) { sleeve(2, CLOTH, [[0, .318], [.012, .398], [.134, .402], [.147, .292]], -.006, .083, .009, .80); blob(2, CUFF, [0, .3180, -.006], [.0890, .0125, .0715], 2.6, 16, 1); blob(2, POM, [.1475, .2800, -.006], [.0165, .0165, .0165], 2, 10); }      // a nightcap, for when he is off
  if (day === 'Tết') cone(2, LEAF, [0, .3060, -.006], .138, .082, [0, .10], 8, 56); else if (day) { const {at: [x, y, z], r, high, lean} = PARTY; cone(2, PAPER, [x, y, z], r, high, [lean, 0]); blob(2, WHITE, [x + sin(lean) * high, y + cos(lean) * high, z], [.0105, .0105, .0105], 2, 8); }
  await breathe();

  const HEAD = `#version 300 es
    precision highp float; precision highp sampler2D;
    uniform vec4 view, kid; uniform vec3 eye, stand; uniform float m, size, mirror, up, bright;      // kid: whether it is the little one (lab.js), how much of it is only light in the air, how bright its face is, and how much there is of a nightcap
    uniform sampler2D light, sign_, person, relief; uniform float veiled; uniform vec4 grown; const float PI = 3.14159265, LONG = ${LONG.toFixed(3)};
    float bare(vec3 p) {                      // how much of a spot one can see past him, who sits before it: he is as deep as his relief tells (see the.js)
      if (veiled < .5) return 1.; vec2 r = (grown.xy + grown.z * (eye.xy - eye.z * (p.xy - eye.xy) / (p.z - eye.z)) - eye.xy) / -eye.z, u; float z = -.26, deep = grown.w + (p.z - grown.w) * grown.z;      // grown: how far it moves because it is drawn larger than the room, how much larger that is, and how deep it is at home
      for (int i = 0; i < 3; i++) { u = (vec2(193., 138.) + vec2(1375., -1375.) * (eye.xy + r * (z - eye.z)) / (2.3 - z)) / vec2(440., 672.); if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 1.; z = -.05 - .60 * textureLod(relief, u, 0.).r; }
      return z > deep + .004 ? 1. - textureLod(person, u, 0.).a : 1.;
    }
  `, SEEN = `
    vec4 seen(vec3 p) {                       // as in the room: what lies in the plane of the page stays where it is
      float d = eye.z - p.z, q = d / eye.z; vec2 s = view.zw * q + m * vec2(1., -1.) * (eye.xy * (q - 1.) + p.xy);
      return vec4(s.x / view.x * 2. - q, q - s.y / view.y * 2., (1.2857 * d - 2.2857) / eye.z, q);
    }`;
  const making = [[`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in float made;
    uniform mat4 joint[9]; uniform vec4 arm[2], grips[2]; uniform float shades; uniform vec2 whip, holds, thumbs; out vec3 here, N, own; flat out float kind;
    void main() {
      int part = int(made + .5) / 16; float stuff = made - float(part * 16); kind = stuff; own = at; vec3 p = at, n = nor, a0 = at; if (stuff > 5.5 && stuff < 6.5) a0 = vec3(0., -.079, 0.) + (at - vec3(0., -.079, 0.)) * (part == 4 ? holds.x : holds.y);
      if (part == 3 || part == 4) {           // an arm is a hose that bends evenly: how it leaves the shoulder, how much it bends, how far it points forward
        vec4 a = arm[part - 3], g = grips[part - 3]; vec3 m_ = nor; float b = part == 3 ? thumbs.x : thumbs.y, raised = smoothstep(1.35, 2.25, a.x + a.y), open = raised * (1. - max(max(abs(g.x), abs(g.y)), max(abs(g.z), abs(g.w))));
        if (stuff > 14.35) {                  // its thumb: along the hand, out to the side, or across the fingers that are bent
          float c = b + .5 * open * (1. - abs(b)), d = (-a0.y - .0660) * (1. + .45 * max(c, 0.)); vec3 D = normalize(c > 0. ? mix(vec3(0., -1., 0.), vec3(0., -.12, 1.), c) : mix(vec3(0., -1., 0.), vec3(-.10, -.35, -.95), -c)), U = normalize(cross(D, vec3(1., 0., 0.))), W = cross(U, D);
          a0 = mix(vec3(-.0040, -.0660, .0172), c > 0. ? vec3(-.0010, -.0720, .0110) : vec3(-.0215, -.0800, .0150), abs(c)) + D * d + W * (a0.x + .0040) + U * (a0.z - .0172); m_ = W * nor.x - D * nor.y + U * nor.z;
        } else if (stuff > 13.5) {            // a finger. g: how far each of them is out, or bent into the palm. When it waves, all are spread
          float f = floor((stuff - 14.) * 10. + .5), k = f > 2.5 ? g.x : f > 1.5 ? g.y : f > .5 ? g.z : g.w, d = max(0., -a0.y - .0860) * (1. + .45 * open) * (1. + (k > 0. ? .95 : -.80) * k), q = 116. * max(0., -k), w = q * d; vec2 to = vec2(-sin(w), -cos(w)), off = vec2(cos(w), -sin(w));
          a0.z += (.0074 * f - .0108) * (9. + 30. * max(open, g.z)) * d * min(1., 1. + k) + min(max(g.x, 0.), max(g.y, 0.)) * (1. - max(g.z, 0.)) * (f > 2.5 ? .34 : f > 1.5 ? -.20 : 0.) * d - max(g.w, 0.) * (1. - max(g.z, 0.)) * (f < .5 ? .70 : 0.) * d;
          if (d > 0.) { a0.xy = vec2(0., -.0860) + (q < .5 ? vec2(0., -d) : vec2(cos(w) - 1., -sin(w)) / q) + off * a0.x; m_.xy = off * nor.x - to * nor.y; }
        }
        if (stuff < .5 || stuff > 13.5) { float q = 1.40 * max(raised, b); mat2 turned = mat2(cos(q), -sin(q), sin(q), cos(q)); a0.xz = turned * a0.xz; m_.xz = turned * m_.xz; }      // a hand that is raised shows its palm
        float s = clamp(-a0.y / LONG, 0., 1.), over = max(0., -a0.y - LONG), side = part == 3 ? -1. : 1., t = a.x + a.y * s, half_ = a.y * s * .5, mid = a.x + half_;
        vec2 along = vec2(sin(t), -cos(t)), out_ = vec2(cos(t), sin(t)), c = LONG * s * (abs(half_) < .001 ? 1. : sin(half_) / half_) * vec2(sin(mid), -cos(mid)) + out_ * a0.x + along * over, k = out_ * m_.x - along * m_.y;
        vec3 X = vec3(side * cos(a.z), 0., sin(a.z)), Z = vec3(-side * sin(a.z), 0., cos(a.z));
        p = vec3(side * .0665, .149, 0.) + (X * c.x + vec3(0., c.y, 0.) + Z * a0.z) * (1. - a.w); n = X * k.x + vec3(0., k.y, 0.) + Z * m_.z; part = 1;
      }
      if (part == 2 && stuff > 14.5) p = mix(vec3(0., .2585, .070), p, clamp(shades * 3., .0001, 1.)) + vec3(0., .085, .010) * (1. - min(shades, 1.));      // they come down over its eyes
      if (part == 2 && (stuff > 12.5 && stuff < 13.5 || stuff > 7.5 && stuff < 9.5)) p = mix(vec3(.02, .325, -.006), p, kid.w);
      if (part == 2 && stuff < 2.5 && at.y > .331 && abs(at.x) < .02) { float k = (at.y - .331) / .035; p.xz += whip * k * k; }      // its antenna sways
      mat4 its = joint[part > 7 ? part - 4 : part > 4 ? part == 5 || part == 7 ? 3 : 0 : part]; p = (its * vec4(p, 1.)).xyz; n = mat3(its) * n;
      if (part == 6 || part == 7) { float k = smoothstep(.026, .080, at.y); p = mix(p, (joint[1] * vec4(at, 1.)).xyz, k); n = mix(n, mat3(joint[1]) * nor, k); }      // a leg goes with its foot below, and with the body above
      p *= size; p.y += up; if (mirror > 0.) { p.y = -p.y; n.y = -n.y; }
      here = stand + p; N = n; gl_Position = seen(here);
    }`, `
    in vec3 here, N, own; flat in float kind; out vec4 o; float stuff;
    uniform vec4 lump[2], gaze, feel, lip, brow; uniform vec3 mouth; uniform float tell, spark, wink, cheek, spin, now; uniform vec4 glow;      // mouth: how much of it is to be seen while it speaks, how far it is open, and whether it is round as for an o or wide as for an i
    // What it feels. feel: how its lids slope, how far they are down, how wide its eyes are open, and what they turn into: 1 hearts, 2 stars, 3 it is dizzy, 4 pressed shut with laughter; lip: how its mouth bends, how far it is open, how wide it is, how much of it there is
    vec3 around(vec3 d, float soft) {         // the room as it is seen from here
      vec2 s = vec2(fract(atan(d.x, -d.z) / (2. * PI)), .5 - asin(clamp(d.y, -1., 1.)) / PI);
      s = soft > .5 ? vec2(clamp(s.x, .008, .992) * .5, 2./3. + clamp(s.y, .016, .984) / 3.) : vec2(clamp(s.x, .004, .996), clamp(s.y, .008, .992) * 2./3.);
      return pow(textureLod(light, s, 0.).rgb, vec3(2.2)) * 2.4;
    }
    vec3 falls(vec3 n) {                      // the light that falls on something that faces this way
      return max(vec3(.1456, .1361, .1253) + vec3(.0488, .0607, .0702) * n.y + vec3(-.0069, .0011, .0100) * n.z - vec3(.0601, .0592, .0575) * n.x - vec3(.0391, .0421, .0446) * n.x * n.y
        + vec3(.0128, .0150, .0180) * n.y * n.z + vec3(.0134, .0134, .0128) * (3. * n.z * n.z - 1.) + vec3(.0133, .0082, .0019) * n.x * n.z + vec3(-.0009, .0005, .0018) * (n.x * n.x - n.y * n.y), 0.);
    }
    vec3 film(vec3 c) {                       // AgX, as in the room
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
    float pad(vec2 p, vec2 half_, float r) { vec2 q = abs(p) - half_ + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    float heart(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
    float star(vec2 p, float r) {
      const vec2 k = vec2(.809017, -.587785), l = vec2(-k.x, k.y); p.x = abs(p.x); p -= 2. * max(dot(k, p), 0.) * k; p -= 2. * max(dot(l, p), 0.) * l; p.x = abs(p.x); p.y -= r;
      vec2 a = .5 * vec2(-k.y, k.x) - vec2(0., 1.); float h = clamp(dot(p, a) / dot(a, a), 0., r); return length(p - a * h) * sign(p.y * a.x - p.x * a.y);
    }
    float line(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
    float eyes(vec2 p) {                      // two bars that open and close, or two bows when it is glad
      p -= gaze.xy + vec2(0., .0115 * mouth.x); float one = p.x > 0. ? wink : 0., side = sign(p.x); p.x = abs(p.x) - .0310;
      if (feel.w > .5) {
        vec2 q = vec2(p.x, p.y / max(gaze.z, .07)); if (feel.w < 1.5) return heart(q / .0350 + vec2(0., .52)) * .0350; if (feel.w < 2.5) return star(q - vec2(.0010, .0035), .0225) - .0014;
        if (feel.w < 3.5) { float r = length(q), k = r / .0076 - atan(q.y, q.x * side) / (2. * PI) + spin; return max(abs(fract(k) - .5) * .0076 - .0016, r - .0215); }
        if (feel.w > 4.5) { q = vec2(abs(p.x), -p.y - .0050); return (.40 * q.x > .9165 * q.y ? length(q - .0165 * vec2(.9165, .40)) : abs(length(q) - .0165)) - .0036; }      // asleep
        return line(vec2(q.x, abs(q.y)), vec2(-.0100, 0.), vec2(.0100, .0118)) - .0042;
      }
      float h = max((.0225 + .0010 * feel.z) * gaze.z, .0016), w = .0130 + .0062 * feel.z, bar = pad(p, vec2(w, h), min(w, h)), bow; vec2 q = vec2(abs(p.x), p.y + .0130);
      bar = max(bar, (p.y - h * (1. - 2. * feel.y) - feel.x * p.x) / sqrt(1. + feel.x * feel.x));      // its lids
      bow = (.40 * q.x > .9165 * q.y ? length(q - .0170 * vec2(.9165, .40)) : abs(length(q) - .0170)) - .0050; one = max(gaze.w, one); if (one <= 0.) return bar;
      return mix(bar, bow, one);
    }
    float brows(vec2 p) { p -= vec2(gaze.x, gaze.y * .8 + .0362 + .0080 * brow.x + .0065 * mouth.x); float side = sign(p.x); p.x = abs(p.x) - .0310; p.y += 10. * p.x * p.x - brow.y * p.x - side * brow.z * .0042; return pad(p, vec2(.0128, .0025), .0025); }      // how high they are, how they slope, and how much higher one of them is
    float lips(vec2 p) { p -= vec2(gaze.x * .7, gaze.y * .5 - .0240); vec2 h = vec2((.0165 - .0040 * mouth.y) * (1. + .36 * mouth.z), (.0021 + .0125 * mouth.y) * (1. - .22 * mouth.z)) * mix(.25, 1., mouth.x); float u = p.x / h.x; p.y += .0020 * (1. - min(u * u, 1.4)); return pad(p, h, min(h.x, h.y)); }      // while it speaks
    float says(vec2 p) {                      // a mouth that shows what it feels: a line that bends, a round one, or one that laughs
      p -= vec2(gaze.x * .7, gaze.y * .5 - .0255); vec2 h = vec2(.0150 * lip.z, .0022 + .0105 * lip.y) * mix(.3, 1., lip.w), q = p; float u = p.x / h.x; q.y += lip.x * .0058 * (1. - min(u * u, 1.4)); float bent = pad(q, h, min(h.x, h.y));
      vec2 r = vec2(h.x, max(h.y * 1.9, .003)); q = p - vec2(0., .0055); return mix(bent, max((length(q / r) - 1.) * min(r.x, r.y), q.y), smoothstep(.4, .8, lip.x) * smoothstep(.15, .4, lip.y));
    }
    float smile(vec2 p) { p -= vec2(gaze.x * .7, gaze.y * .5 - .0150); vec2 q = vec2(abs(p.x), -p.y); return (.40 * q.x > .9165 * q.y ? length(q - .0118 * vec2(.9165, .40)) : abs(length(q) - .0118)) - .0033; }      // when it is glad
    void main() {
      stuff = kid.x > .5 && kind > 9.5 && kind < 11.5 || kind > 13.5 && kind < 14.7 ? 0. : kind;      // the little one wears no suit
      vec3 n = normalize(N), E = normalize(eye - here), p = (here - stand) / size;
      if (kid.y > .003) {                     // drawn in light: its rim, rings all over it, and a brighter one that runs up
        float f = 1. - abs(dot(E, n)), y = kind > 4.5 && kind < 5.5 ? own.z : own.y, k = fwidth(y) / .0105, ring = smoothstep(.62, .95, abs(fract(y / .0105) - .5) * 2.) * clamp(1.4 - k * 1.6, 0., 1.), runs = exp(-pow((p.y - fract(now * .34) * .52) / .012, 2.)), bright = step(1.5, kid.x), a = clamp(mix(.20, .30, bright) + .72 * f * f + .34 * ring + .55 * runs, 0., .97) * (.88 + .12 * sin(here.y * 1900. - now * 7.)) * kid.y;
        o = vec4(mix(mix(vec3(.055, .300, .930), vec3(.26, .66, 1.), bright), mix(vec3(.72, .90, 1.), vec3(.93, .99, 1.), bright), clamp(runs * .9 + ring * .30 + pow(f, 6. - 3.5 * bright) * (.5 + .5 * bright), 0., 1.)) * a, a) * bare(here); return;
      } if (mirror > 0.) { p.y = -p.y; vec3 g = eye + (here - eye) * (stand.y - eye.y) / (here.y - eye.y); if (g.z > .006 || here.y > stand.y) discard; }
      float nook = 1.; for (int i = 0; i < 2; i++) { vec3 d = lump[i].xyz + vec3(0., up, 0.) - p; float l = length(d), h = max(l / lump[i].w, 1.); nook *= 1. - .85 * clamp(dot(n, d / l), 0., 1.) / (h * h); }
      nook *= mix(1., .30 + .70 * smoothstep(0., .15, p.y), clamp(.45 - .65 * n.y, 0., 1.));
      vec3 r = reflect(-E, n), sky = falls(n) * nook, c; float F = pow(1. - clamp(dot(E, n), 0., 1.), 5.);
      if (stuff < .5) c = vec3(.80, .795, .785) * sky + (around(r, 1.) * (.020 + .40 * F) + around(r, 0.) * .022) * nook;
      else if (stuff < 1.5) {
        float sole = own.z > -.04 && own.y >= 0. && own.y < .034 ? clamp((.0115 - own.y) / max(fwidth(own.y), 1e-5) + .5, 0., 1.) : 0.;      // its shoes have white soles
        c = mix(vec3(.026, .027, .030) * sky + around(r, 1.) * (.030 + .35 * F) * nook, vec3(.70, .695, .685) * sky, sole);
      }
      else if (stuff < 2.5) c = vec3(.0035, .026, .40) * sky + around(r, 0.) * (.030 + .60 * F) * nook + spark * vec3(.02, .10, .30) * step(.35, own.y);
      else if (stuff < 3.5) { vec2 q = own.xy - vec2(.046, .3225); q = vec2(q.x * .9780 - q.y * .2085, q.x * .2085 + q.y * .9780); float w = q.y / .0160 + atan(q.x, own.z - .006) / PI, e = abs(fract(w) - .5) * 2., k = max(fwidth(w), 1e-4) * 2., s = clamp((e - .5) / k + .5, 0., 1.); if (k > 1.) s = .5; c = mix(vec3(.80, .43, .035), vec3(.0035, .026, .40), s) * sky + around(r, 1.) * (.02 + .25 * F) * nook; }      // stripes that wind up to its top
      else { vec2 q = own.xz + vec2(0., .006); float r_ = length(q), rings = r_ / .0100, k = fwidth(rings), line = 1. - smoothstep(.10, .10 + max(k, .05), abs(fract(rings) - .5) * 2.), rays = .5 + .5 * sin(atan(q.y, q.x) * 90.); c = vec3(.74, .60, .36) * (1. - .34 * line * clamp(1.6 - k, 0., 1.)) * (.94 + .06 * rays * smoothstep(.02, .06, r_)) * sky + around(r, 1.) * (.012 + .16 * F) * nook; }      // leaves, sewn to rings of bamboo
      if (stuff > 4.5 && stuff < 5.5) {       // its computer: metal, with his mark in light on the back of the screen, and what it writes on the front
        c = vec3(.42, .43, .455) * sky + around(r, 1.) * (.10 + .40 * F) * nook + around(r, 0.) * .06 * nook; float back = step(own.z, 0.) * step(.0015, abs(own.z)) * step(.004, own.y);
        if (own.y > .004 && own.z > .0012) { vec2 f = (own.xy - vec2(0., .0375)) / .0205; float mark = texture(sign_, vec2(.75 + .5 * f.x, .5 - f.y)).r * step(abs(f.x), .49) * step(abs(f.y), .49); c = mix(c, vec3(.16, .17, .19), mark); }
        if (back > .5) { vec2 f = own.xy / vec2(.0510, .0660) - vec2(0., .06); float on = step(abs(f.x), .97) * step(abs(f.y - .5), .47); vec2 cell = vec2(f.x * 9. + 9., floor((1. - f.y) * 9. + now * .9)); float w = fract(sin(cell.y * 91.7) * 47.3), text = step(cell.x, 2. + w * 13.) * step(floor(fract(cell.y * .37) * 4.), cell.x) * step(.45, fract((1. - f.y) * 9. + now * .9)) * step(.22, fract(cell.x * .8 + w)); c = mix(c, mix(vec3(.004, .010, .022), fract(w * 7.) < .4 ? vec3(.10, .42, .75) : vec3(.42, .50, .56), text) * .16, on); }
      } else if (stuff > 15.3) { float s = fract(own.y / .0105 + atan(own.z, own.x - .0050) / (2. * PI)), k = max(fwidth(s), 1e-3); c = mix(vec3(.78, .78, .78), vec3(.0035, .026, .40), clamp((abs(s - .5) - .25) / min(k, .4) + .5, 0., 1.)) * sky + around(r, 1.) * .03; }      // its straw
      else if (stuff > 15.1) {                // coffee over sweet milk, with ice, in a glass
        float y = own.y, a = atan(own.z, own.x) / PI * 3.5, row = floor((y - .0010) / .0072), k = abs(fract(a + row * .37) - .5) * 2., h = abs(fract((y - .0010) / .0072) - .5) * 2., ice = smoothstep(.86, .70, max(k, h)) * step(.0010, y) * step(y, .0154) * step(.25, fract(sin(row * 7.1 + floor(a + row * .37) * 3.3) * 9.7)); vec3 drink = mix(vec3(.66, .42, .20), vec3(.075, .028, .010), smoothstep(-.0125, -.0020, y)); c = mix(mix(drink, vec3(.40, .27, .17), ice * .72), vec3(.60, .66, .72), smoothstep(.0150, .0172, y) * .75) * sky + around(r, 0.) * (.07 + .60 * F) * nook + around(r, 1.) * .03;
      } else if (stuff > 14.5) {              // dark frames, and glass that shines blue
        vec2 d = vec2(abs(own.x) - .0335, own.y - .2585); float u = d.x - .55 * d.y, w = max(fwidth(u), 1e-5), e = pow(pow(abs(d.x) / .0290, 4.2) + pow(abs(d.y) / .0228, 4.2), .238), lens = clamp((.875 - e) / max(fwidth(e), 1e-4) + .5, 0., 1.) * step(.5, n.z), streak = clamp((.0042 - abs(u + .0060)) / w + .5, 0., 1.) + .7 * clamp((.0015 - abs(u - .0035)) / w + .5, 0., 1.);
        c = mix(vec3(.0040, .0045, .0060) * sky + around(r, 0.) * (.06 + .60 * F) + around(r, 1.) * .02, mix(vec3(.020, .150, .62), vec3(.004, .024, .20), smoothstep(.0150, -.0170, d.y)) * sky * .62 + around(r, 0.) * (.10 + .60 * F) + streak * vec3(.10, .15, .24), lens);
      } else if (stuff > 12.5) c = vec3(.76, .77, .80) * sky + pow(1. - clamp(dot(E, n), 0., 1.), 3.) * .10 * sky;      // the pompon of its nightcap
      else if (stuff > 11.5) {                // white trainers, as his are: a sole, a line above it, a cap, laces
        float w = max(fwidth(own.y), 1e-5), sole = clamp((.0092 - own.y) / w + .5, 0., 1.), x = abs(abs(own.x) - .041), seam = max(clamp(1.5 - abs(own.y - .0100) / max(w, .0006), 0., 1.), clamp(1.3 - abs(own.z - .0370 + .5 * (own.y - .02)) / max(fwidth(own.z), .0006), 0., 1.) * step(.0100, own.y) * .55), lace = step(x, .0115) * step(.0200, own.y) * step(.0060, own.z) * step(own.z, .0365) * smoothstep(.45, .75, abs(fract(own.z / .0102) - .5) * 2.), side_ = smoothstep(.0012, .0, abs(own.y - .0185 - .22 * (own.z + .008)) - .0022) * step(abs(own.z + .006), .017) * step(.024, x);
        c = mix(mix(mix(vec3(.72, .71, .695), vec3(.20, .20, .205), max(seam * .7, lace * .62)), vec3(.0035, .026, .40), side_), vec3(.30, .30, .305), sole) * sky + around(r, 1.) * (.012 + .20 * F) * nook;
      } else if (stuff > 10.5) c = vec3(.74, .755, .79) * sky + pow(1. - clamp(dot(E, n), 0., 1.), 3.) * .05 * sky;      // his white shirt
      else if (stuff > 9.5) {                 // black cloth. In front the jacket lies open over the shirt, with its lapels, two buttons, and his mark where a jacket has its pocket
        float g = pow(1. - clamp(dot(E, n), 0., 1.), 3.), x = abs(own.x), y = own.y, w = max(fwidth(own.x), 1e-5), t = clamp((y - .1060) / .0620, 0., 1.), v = .0262 * pow(t, .82), a = v + .0205 * smoothstep(0., .5, t) * (1. - .42 * smoothstep(.70, .78, t)), front_ = step(.012, own.z) * step(.056, y);
        vec3 cloth = vec3(.0140, .0145, .0172) * sky + g * .055 * sky + around(r, 1.) * (.0025 + .05 * F) * nook; float lapel = front_ * step(.106, y) * clamp((a - x) / w + .5, 0., 1.), rim = front_ * step(.108, y) * clamp(1.3 - abs(x - a) / max(w, .0006), 0., 1.), shut_ = front_ * step(y, .106) * clamp(1.2 - abs(own.x - .0016) / max(w, .0005), 0., 1.), flap = front_ * clamp(1.2 - abs(y - .0835) / max(fwidth(y), .0005), 0., 1.) * step(.036, x) * step(x, .060);
        c = cloth + lapel * (.012 * sky + around(r, 1.) * .008 * nook); c *= 1. - .62 * max(rim, max(shut_, flap));
        for (int i = 0; i < 2; i++) { float d = length(own.xy - vec2(.0002, .1000 - .0195 * float(i))); c = mix(c, vec3(.050, .052, .060) * sky + around(r, 1.) * .04, front_ * clamp((.0032 - d) / w + .5, 0., 1.)); }
        float open_ = front_ * step(.106, y) * clamp((v - x) / w + .5, 0., 1.), tie = y > .1590 ? .0080 : mix(.0094, .0048, smoothstep(.108, .157, y)), band = fract((own.x + y) / .0115), in_ = clamp((tie - x) / w + .5, 0., 1.);
        vec3 linen = vec3(.74, .755, .79) * sky * (.62 + .38 * smoothstep(0., .0075, v - x)), silk = mix(vec3(.0035, .026, .40), vec3(.20, .30, .72), .55 * smoothstep(.20, .12, abs(band - .5))) * sky * (.72 + .28 * smoothstep(0., .004, tie - x)) + around(r, 1.) * .05 * nook;
        c = mix(c, mix(linen, silk, in_), open_);
        vec2 f = (own.xy - vec2(.0445, .1285)) / .0215; c = mix(c, vec3(.72, .74, .80) * sky, front_ * texture(sign_, vec2(.75 + .5 * f.x, .5 - f.y)).r * step(abs(f.x), .49) * step(abs(f.y), .49));
      } else if (stuff > 7.5) {               // the cloth of its nightcap
        float a = atan(own.y - .300, own.x - .066) / PI * 9.5, w = max(fwidth(a), 1e-4), s = stuff > 8.5 ? 0. : clamp((abs(fract(a) - .5) - .32) / w + .5, 0., 1.); c = mix(vec3(.012, .050, .40), vec3(.74, .75, .78), s * clamp(1.4 - w, 0., 1.)) * sky + pow(1. - clamp(dot(E, n), 0., 1.), 3.) * .10 * sky;
      } else if (stuff > 6.5) {               // six gores, white and blue, and a white cap at either end
        float a = atan(own.z, own.x) / PI * 3., w = fwidth(a); w = w > 2. ? .02 : w; float s = clamp((abs(fract(a * .5) - .5) * 2. - .5) / max(w, 1e-4) + .5, 0., 1.), cap = clamp((abs(own.y) - .93) / max(fwidth(own.y), 1e-4) + .5, 0., 1.); s = mix(s, 0., cap);
        c = mix(vec3(.80, .795, .785), vec3(.0035, .026, .40), s) * falls(n) + around(r, 1.) * (.020 + .36 * F) + around(r, 0.) * .030;
      } else if (stuff > 5.5) c = vec3(.012, .013, .016) * sky + around(r, 0.) * (.05 + .55 * F) * nook + vec3(.02, .09, .22) * .30 * step(own.x, .0005);
      if (stuff < 2.5 && glow.w > .01) { vec3 to = glow.xyz - p; float l = length(to); c += (stuff < .5 ? .80 : .10) * vec3(.030, .062, .120) * glow.w * max(dot(n, to / l), 0.) / (.35 + l * l / .0055); }      // the light of its screen falls on it
      if (stuff < .5) {                       // where the two halves of its head and of its body meet, there is a fine joint
        float a = own.y > .18 ? own.z + .010 : own.y - .0835, w = max(fwidth(a), 1e-5), gap = abs(own.x) > .108 || own.y < .05 ? 0. : clamp((.00075 - abs(a)) / w + .5, 0., 1.) * min(1., .0011 / w); c *= 1. - .55 * gap;
      }
      vec3 shown = vec3(0.); float lit = 0., blushes = 0.;
      if (kid.x > .5 && kind > 9.5 && kind < 10.5 && own.z > .02 && own.y < .17) { float d = length(own.xy - vec2(0., .1160)), w = max(fwidth(d), 1e-5); c = mix(c, vec3(.05, .055, .065) * sky + around(r, 0.) * .06, clamp((.0225 - d) / w + .5, 0., 1.)); lit = clamp((.0160 - d) / w + .5, 0., 1.) * kid.z * (.80 + .20 * sin(now * 3.2)); shown = mix(vec3(.10, .42, 1.), vec3(.80, .95, 1.), smoothstep(.0150, .0, d)); c += kid.z * .10 * vec3(.02, .10, .30) * exp(-max(d - .016, 0.) / .010); }      // a light on its chest
      if (stuff < .5 && own.y > .18 && own.z > .02 && abs(own.x) < .1) {      // its face is a pane of dark glass, let into the shell
        vec2 f = own.xy - vec2(0., .2575); float d = pad(f, vec2(.0790, .0520), .0370), w = max(fwidth(d), 1e-5), glass = clamp(.5 - d / w, 0., 1.), rim = exp(-max(d, 0.) / .0022);
        vec3 inside = vec3(.0008, .0010, .0016) + around(r, 0.) * (.020 + .60 * F);
        c = mix(c * (1. - .50 * rim), inside, glass);
        float e = eyes(f), l = 1., joy = max(gaze.w, wink); if (mouth.x > .02) l = lips(f); else if (joy > .05 && lip.w < .9) l = smile(f) + .0036 * (1. - joy); else if (lip.w > .02) l = says(f); float we = max(fwidth(e), 1e-5), wl = max(fwidth(l), 1e-5), see = clamp(.5 - e / we, 0., 1.), b = brows(f), on = max(max(see, clamp(.5 - l / wl, 0., 1.)), .92 * brow.w * clamp(.5 - b / max(fwidth(b), 1e-5), 0., 1.)), halo = .30 * exp(-max(min(e, l), 0.) / .0052);
        vec3 hue = feel.w > .5 && feel.w < 1.5 ? vec3(1., .40, .53) : feel.w > 1.5 && feel.w < 2.5 ? vec3(1., .84, .38) : vec3(.90, .97, 1.);
        vec2 warm = vec2(abs(f.x - gaze.x * .6) - .0560, f.y - gaze.y * .5 + .0185); blushes = glass * (1. - tell) * cheek * .80 * smoothstep(.0135, .0045, length(warm * vec2(1., 1.35)));
        float sign1 = texture(sign_, vec2(.25 + f.x / .1720, .5 - f.y / .0860)).r * step(abs(f.x), .042) * step(abs(f.y), .042);
        on *= kid.z; halo *= kid.z; blushes *= kid.z; lit = glass * mix(on, sign1, tell); shown = mix(vec3(.90, .97, 1.), hue, see * (1. - tell)); c += glass * (1. - tell) * halo * vec3(.004, .017, .030);
      }
      c = mix(mix(film(c * bright), vec3(1., .47, .57), blushes), shown, lit);
      o = vec4(c, 1.) * (mirror > 0. ? mirror * smoothstep(.13, .0, p.y) : 1.) * bare(here);
    }`], [`
    out vec2 at; void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec3 p = vec3(stand.x + mix(-.3024, .4176, at.x), stand.y + .0004, stand.z + mix(-.31, .29, at.y)); gl_Position = seen(p); }`, `
    in vec2 at; out vec4 o; uniform float lifted, sits; uniform vec4 sole[2];      // sole: where a foot is, which way it points, how far it is off the ground
    float foot(vec2 p, vec4 f) { p -= f.xy; float c = cos(f.z), s = sin(f.z); vec2 q = abs(vec2(c * p.x - s * p.y, s * p.x + c * p.y) / size - vec2(0., .012)) - vec2(.031, .043) + .022; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .022; }
    void main() {                             // the shade under it; the light that is left was measured with and without it
      vec2 p = stand.xz + vec2(mix(-.3024, .4176, at.x), mix(-.31, .29, at.y)), k = clamp(at, vec2(.008, .016), vec2(.992, .984)); if (p.y > .011) discard; float s = pow(textureLod(light, vec2(.5 + k.x * .5, 2./3. + k.y / 3.), 0.).r, 2.2), dark = 0.;
      for (int i = 0; i < 2; i++) { float l = sole[i].w; dark = max(dark, exp(-max(foot(p, sole[i]), 0.) / (.0050 + .05 * l)) * (1. - .8 * l)); }
      dark = max(dark, sits * exp(-max(length(max(abs(p - stand.xz) - vec2(.030, .020), 0.)) - .020, 0.) / .010)); s = mix(1., s, 1. - .75 * lifted) * (1. - .62 * dark);
      vec2 e = smoothstep(vec2(0.), vec2(.10, .12), min(at, 1. - at)); o = vec4(0., 0., 0., (1. - pow(s, .55)) * e.x * smoothstep(0., .1, at.y) * smoothstep(1., .985, at.y) * bare(vec3(p.x, stand.y, p.y)));
    }`], [`
    out vec2 at; void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * vec2(.72, .64) - vec2(.32, .09); at.y += up; gl_Position = seen(vec3(stand.xy + at, .001)); }`, `
    in vec2 at; out vec4 o; uniform float front;
    float soft(vec2 p, vec2 r) { return 1. - smoothstep(.45, 1.55, length(p / r)); }
    void main() {                             // out of the room, it throws a soft shade on the front of the step, away from the window
      vec2 p = at - vec2(.034, up - .028); float s = 1. - (1. - soft(p - vec2(0., .258), vec2(.116, .092))) * (1. - soft(p - vec2(0., .112), vec2(.086, .090))) * (1. - .8 * soft(p - vec2(0., .024), vec2(.070, .040)));
      o = vec4(0., 0., 0., .26 * front * s * smoothstep(-.09, -.05, at.y));
    }`], [`
    uniform vec4 round_; out vec2 at; void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; gl_Position = seen(vec3(round_.x + at.x * .085, stand.y + .0005, round_.y + at.y * .085)); }`, `
    in vec2 at; out vec4 o; uniform vec4 round_;
    void main() { vec3 p = vec3(round_.x + at.x * .085, stand.y, round_.y + at.y * .085); if (p.z > .004) discard; float h = round_.z, d = length(at * .085); o = vec4(0., 0., 0., round_.w * bare(p) * (.62 * exp(-h / .035) * exp(-d * d / .00035) + .30 * exp(-h / .20) * (1. - smoothstep(.010 + h * .10, .055 + h * .12, d)))); }`]].map(([vertex, fragment]) => {
    const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, HEAD + SEEN + vertex], [gl.FRAGMENT_SHADER, HEAD + fragment]].map(([type, text]) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); return s; });
    gl.linkProgram(p); return {p, parts, at: {}};
  });
  const aside = gl.getExtension('KHR_parallel_shader_compile');
  for (const {p, parts, at} of making) {
    while (aside && !gl.getProgramParameter(p, aside.COMPLETION_STATUS_KHR)) await new Promise(done => setTimeout(done, 12));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map(s => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const {name} = gl.getActiveUniform(p, i); at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
  }
  const [itself, shade, thrown, spot_] = making, vao = gl.createVertexArray(), nothing = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); [[3, 0], [3, 12], [1, 24]].forEach(([n, from], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, from); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); const count = index.length;
  const texture = (unit, image, soft) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); if (soft) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0, robotLight); const speck = document.createElement('canvas'); speck.width = speck.height = 1; texture(2, speck); texture(3, speck);
  let veiled = 0; const veil = async () => { if (veiled) return; const [him, deep] = await Promise.all(['vest.webp?v=2', 'vest-sau.webp?v=1'].map(async name => { const image = new Image(); image.src = name; await image.decode(); return image; })); if (gone || veiled) return; texture(2, him); texture(3, deep); veiled = 1; };      // his picture, for when it hides behind him
  // The signs its face can show, drawn from the same shapes as the keys of the page. On the other half: his mark, for its chest.
  const drawing = document.createElement('canvas'); drawing.width = 384; drawing.height = 192; const pen = drawing.getContext('2d'); texture(1, drawing, true);
  const SIGNS = {phone: 'M7 3H4.9a2 2 0 0 0-2 2.3A18.4 18.4 0 0 0 18.7 21a2 2 0 0 0 2.3-2v-2.5a2 2 0 0 0-1.6-2l-3.4-.8a1.9 1.9 0 0 0-1.8.5l-1.6 1.6a15.4 15.4 0 0 1-4.5-4.5l1.5-1.5a2 2 0 0 0 .6-1.9L9 4.4A2 2 0 0 0 7 3Z',
    chat: 'M6 3.5h12a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5h-6.5L6.5 21.5v-4H6A3.5 3.5 0 0 1 2.5 14V7A3.5 3.5 0 0 1 6 3.5Z', tick: 'm4 12.8 5.2 5.2L20.5 6.2', heart: 'M12 20.8C5.2 16 2.4 12.5 2.4 8.7 2.4 5.7 4.7 3.5 7.5 3.5 9.4 3.5 11 4.5 12 6.2 13 4.5 14.6 3.5 16.5 3.5 19.3 3.5 21.6 5.7 21.6 8.7 21.6 12.5 18.8 16 12 20.8Z', left: 'M12 15.4C12 10.6 8.4 7.9 2.8 7.9 2.8 12.7 6.4 15.4 12 15.4Z', right: 'M12 12.2C12 6.9 15.7 3.6 21.4 3.6 21.4 8.9 17.7 12.2 12 12.2Z', beat: 'M1.2 12.6H6l2.2-6.2 4 12.2 2.8-9 1.6 3h6.2', mark: 'M29.5 1 54 15l-6.9 4L29.5 9 11 19.5v21L26 49V35H16v-7h17v31L4 44V15zM54 21v8l-9 5 11 9-7 4-10-9v15l-4 2V20l4 2v8z'};
  let drawn = '', began = 0, ink = 9, inked = 9; const alive = () => drawn === 'sprout' || drawn === 'pulse';      // two of them move: how long ago one of these began, for the picture on the canvas now and for the next
  function draw(which) {
    if (drawn === which && (ink === inked || !alive())) return; drawn = which; inked = ink; pen.setTransform(1, 0, 0, 1, 0, 0); pen.fillStyle = '#000'; pen.fillRect(0, 0, 384, 192); pen.strokeStyle = pen.fillStyle = '#fff'; pen.lineCap = pen.lineJoin = 'round';
    pen.setTransform(2.9, 0, 0, 2.9, 201, 9); pen.fill(new Path2D(SIGNS.mark)); pen.setTransform(6.6, 0, 0, 6.6, 16.8, 16.8); const path = SIGNS[which] && new Path2D(SIGNS[which]);
    if (which === 'sprout') {                 // a seedling comes up, and one leaf opens after the other
      const part = (a, b) => { const t = clamp((ink - a) / (b - a)); return t * t * (3 - 2 * t); }; pen.lineWidth = 2.7; pen.beginPath(); pen.moveTo(12, 21.6); pen.lineTo(12, 21.6 - 9.8 * part(0, .45)); pen.stroke();
      for (const [leaf, y, k] of [[SIGNS.left, 15.4, part(.28, .70)], [SIGNS.right, 12.2, part(.50, .95)]]) { pen.save(); pen.translate(12, y); pen.scale(k, k); pen.translate(-12, -y); pen.fill(new Path2D(leaf)); pen.restore(); }
    } else if (which === 'pulse') {           // a heartbeat runs across, as on a monitor: what was there before stays dim until it is written over
      const all = 43.3, run = ink / 1.05, at = run % 1, line = new Path2D(SIGNS.beat), stroke = (from, to, how) => { if (to <= from) return; pen.globalAlpha = how; pen.setLineDash([all * (to - from), all * 2]); pen.lineDashOffset = -all * from; pen.stroke(line); };
      pen.lineWidth = 2.3; if (run >= 1) stroke(at + .14, 1, .34); stroke(0, run > 7 ? 1 : at, 1); pen.setLineDash([]); pen.globalAlpha = 1;
    } else
    if (which instanceof Image) { pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(which, 15, 15, 162, 162); } else
    if (!path) { pen.setTransform(1, 0, 0, 1, 0, 0); pen.font = '700 72px Be, sans-serif'; pen.textAlign = 'center'; pen.fillText(which, 96, 121, 184); } else
    if (which === 'tick') { pen.lineWidth = 3.6; pen.stroke(path); } else { pen.lineWidth = 1.4; pen.fill(path); if (which !== 'chat') pen.stroke(path); else { pen.strokeStyle = '#000'; pen.lineWidth = 2.6; pen.stroke(new Path2D('M8 10.5v.01M12 10.5v.01M16 10.5v.01')); } }
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawing); gl.generateMipmap(gl.TEXTURE_2D);
  }
  draw('phone');

  /* How it moves: every joint is pulled towards its goal by a spring of its own */
  const spring = (value, stiff, damp) => ({x: value, v: 0, to: value, stiff, damp, step(dt) { this.v += ((this.to - this.x) * this.stiff - this.v * this.damp) * dt; this.x += this.v * dt; return abs(this.v) * .1 + abs(this.to - this.x); }});
  const yaw = spring(.23, 80, 13.5), nod = spring(.12, 90, 15), lean = spring(0, 60, 9), turn = spring(.10, 34, 10), eyeX = spring(0, 420, 38), eyeY = spring(0, 420, 38), open = spring(0, 900, 56), glad = spring(0, 300, 34), tell = spring(0, 300, 34), talk = spring(0, 260, 30), spark = spring(0, 60, 14), squash = spring(0, 420, 17), swing = spring(0, 74, 6.5), bow = spring(0, 80, 15), pullX = spring(0, 420, 30), pullY = spring(0, 420, 30), tilt = spring(0, 70, 10), wink = spring(0, 420, 38), hip = spring(0, 190, 17), seat = spring(0, 78, 14), whipX = spring(0, 540, 6), whipZ = spring(0, 540, 6);
  const arms = [spring, spring].map(s => [s(.30, 90, 13), s(-.12, 110, 12), s(.25, 90, 15)]), springs = [yaw, nod, lean, turn, open, glad, tell, talk, spark, squash, swing, bow, tilt, wink, hip, seat, whipX, whipZ, ...arms.flat()];
  // What its face can say. Lids: slope, down; eyes: wide; cheeks; mouth: bend, open, wide, shown
  const MOODS = {calm: [0, 0, 0, 0, .75, 0, .62, .8, 0, 0, 0], wow: [0, 0, 1, 0, 0, .62, .44, 1, 1, -.10, 0], sad: [-.62, .10, 0, 0, -.9, 0, .72, 1, .15, -.52, 0], firm: [.34, .10, 0, 0, .45, 0, .62, 1, -.48, .34, 0], keen: [.10, .14, 0, .15, .85, .10, .50, 1, -.18, .12, .25], lost: [-.22, 0, .30, .25, -.30, .16, .34, 1, .62, -.34, .85], blow: [.10, .30, 0, .7, 0, .34, .24, 1, .30, -.18, 0], tired: [-.10, .54, 0, 0, 0, 0, .46, 1, -.45, -.16, 0], shy: [-.12, .16, 0, 1, .8, 0, .46, 1, .30, -.34, 0], love: [0, 0, 0, .9, 1, .55, .80, 1, .55, -.08, 0], star: [0, 0, 0, .35, 1, .75, 1, 1, .75, 0, 0], dizzy: [0, 0, 0, 0, -.5, .16, .8, 1, .25, -.35, 0], laugh: [0, 0, 0, .85, 1, .95, 1.05, 1, .55, -.08, 0], sleep: [0, 0, 0, .40, .30, .18, .34, 1, .10, -.26, 0], think: [.04, .15, 0, 0, .30, .08, .34, 1, .48, -.04, 1.1], yawn: [-.10, .80, 0, 0, 0, 1.05, .74, 1, .60, -.40, 0], chat: [0, 0, 0, .12, .5, .2, .72, 1, .30, 0, 0], cool: [0, 0, 0, .10, .95, .10, .86, 1, .42, -.06, .95], sip: [0, 0, 0, .75, 0, .34, .24, 1, .35, 0, 0]}, SHAPES = {love: 1, star: 2, dizzy: 3, laugh: 4, sleep: 5};
  const face = [spring(0, 260, 27), spring(0, 260, 27), spring(0, 420, 25), spring(0, 70, 14), spring(0, 260, 26), spring(0, 340, 27), spring(1, 260, 27), spring(0, 300, 30), spring(0, 230, 22), spring(0, 230, 22), spring(0, 230, 22)]; springs.push(...face); let mood = 'calm', shape = 0, spin = 0;
  const feel = (what = 'calm', long = 0) => {      // long: for how many seconds
    if (what !== mood) { mood = what; MOODS[what].forEach((v, i) => { face[i].to = v; }); if ((SHAPES[what] || 0) !== shape) { open.to = .02; soon(.07, () => { shape = SHAPES[mood] || 0; if (!asleep) open.to = 1; }); } }
    if (long) soon(long, () => { if (mood === what) feel(); });
  };
  const lap = spring(0, 210, 17), phone = spring(0, 260, 20), board = spring(0, 260, 20), camera = spring(0, 260, 20); let posing = false, typing = false, riding = false, under = -1, flight = null; const cap = spring(off ? 1 : 0, 130, 13); const digits = [0, 1].map(() => Array.from({length: 5}, () => spring(0, 260, 22))); const shades = spring(0, 150, 15), mug = spring(0, 240, 19); springs.push(lap, phone, board, camera, cap, shades, mug, ...digits.flat());      // how much of its computer, of its telephone, of its nightcap there is
  let absorbed = false, napping = false, shown_ = null;      // absorbed: it is at work, and not to be led astray by every little thing; napping: it sleeps, until somebody wakes it
  let held = null, finger = false, hung = false, drift = 0, dropped = 0, tipped = 0;      // the hand that holds it, whether it is a finger, whether it hangs by its antenna, how fast it flies to the side, when it was let go; how far the phone is tipped to the side
  let up = 0, rise = 0, wave = 0, whirl = 0, flip = 0, aim = null;
  /* It goes about on its own two feet. Each of them stays where it is for as long as it can, and is then lifted and put where it belongs:
     so the feet walk, turn and shuffle about by themselves, wherever the body goes. */
  const FRONT = -.19, DEEP = STAND[2], OAK = STAND[1], EDGE = -.112, LIFT = .016; let BACK = DEEP;            // how deep in the room it is at home (on a telephone further to the front, so that it leaves his name alone), how high the step is, how deep in the room it is when it stands on the edge of it; how high it lifts a foot
  let leap = null, dialing = 0; const dip = spring(0, 380, 17), low = () => STAND[1] < OAK - .01, out = () => !!leap || afar || low(); let afar = false; const trail = [];      // leap: on its way from one place to stand on to another; dialing: 1 on its way down to his number and along it, 2 on its way back; dip: how far what it stands on gives way; low: it stands on his number, out: it has left the room
  const feet = [-1, 1].map(s => ({s, x: 0, z: 0, h: 0, up: 0, tip: 0, t: 1, long: .18, from: [0, 0, 0]}));
  let goal = null, vx = 0, vz = 0, life = 0, dancing = false, party = 0, tapping = false, shiver = 0, dart = [0, 0], darts = 0, was = [0, 0];      // life: how much it stirs while it does nothing; party: how much it dances; shiver: what is left of a shake; dart: where its eyes stray to; was: how fast its head went
  const below = ({s}, ahead = 0) => [STAND[0] + .041 * s * cos(turn.x) + vx * ahead, STAND[2] - .041 * s * sin(turn.x) + vz * ahead, turn.x], plant = () => { for (const f of feet) { [f.x, f.z, f.h] = below(f); f.t = 1; f.up = f.tip = 0; } };
  function tread(dt) {
    if (riding) {                             // on its board; and on his number every figure that it rolls over goes down and lights up
      plant(); lean.to = -vx * .34; hip.to = 0; if (!low() || !way) return; const i = way.xs.reduce((it, x, i) => abs(x - STAND[0]) < abs(way.xs[it] - STAND[0]) ? i : it, 0); if (i !== under) { under = i; press(way.xs[i], 1); dip.v -= .10; } return;
    }
    const fast = hypot(vx, vz), t = clock();
    for (const f of feet) if (f.t < 1) {
      f.t = min(1, f.t + dt / f.long); const e = f.t * f.t * (3 - 2 * f.t); [f.x, f.z, f.h] = below(f, .075).map((v, i) => f.from[i] + (v - f.from[i]) * e); f.up = LIFT * (dancing ? 1.5 : 1) * sin(PI * f.t); f.tip = .42 * sin(2 * PI * f.t) * min(1, fast * 9);
      if (f.t === 1) { f.up = f.tip = 0; squash.v += .22 + fast * .8; if (afar || low()) { dip.v -= .10; if (!afar) press(f.x, .4); } else if (STAND[2] > EDGE - .05) desk.dispatchEvent(new CustomEvent('tread', {detail: project([f.x, STAND[1], f.z])[0]})); }
    }
    const off = feet.map(f => { if (f.t < 1) return -1; const [x, z, h] = below(f); return hypot(x - f.x, z - f.z) / .016 + abs(h - f.h) / .15; }), who = off[0] > off[1] ? 0 : 1, next = feet[who], other = feet[1 - who], beat = dancing && other.t >= 1 && next.t >= 1 ? feet[floor(t * 7.1 / PI) % 2] : null;
    const go = off[who] > 1 && (other.t >= 1 || other.t > .72 && fast > .12) ? next : beat && beat !== stepped ? beat : null; if (go) { stepped = go; go.from = [go.x, go.z, go.h]; go.t = 0; go.long = fast > .05 ? .155 : .20; }
    const lifted = feet.find(f => f.t < 1); hip.to = lifted ? -lifted.s * (fast > .05 ? .055 : .035) : 0; if (!lifted) feet[1].tip = tapping ? -.44 * max(0, sin(t * 12.5)) : 0;
  }
  let stepped = null, palm = false, purring = 0, startled = -99, shook = {n: 0, way: 0}, lids = 1, blinks = 0, rub = {x: 0, way: 0, turns: 0, at: 0}, spotted = {x: 0, y: 0, at: 0};      // palm: it holds out its hand for somebody to clap it; shook: how often it was swung to and fro while it hung; rub: how a hand strokes it; spotted: where the pointer was; lids: how far its lids are open while it blinks, blinks: when it does so next
  const press = (x, hard) => desk.dispatchEvent(new CustomEvent('press', {detail: [ox + m * x, hard]}));      // it stands on one of his figures; hard: from 0, none any more, to 1, with both feet
  // From one place to stand on to another, no matter how high: from the step down onto his number, from figure to figure, and up again. top: how far above the higher of the two it goes.
  const over = (x, y, z, top, then) => {
    squash.to = .10; soon(.07, () => {
      const from = STAND[1], rises = max(from, y) + top - from, v = sqrt(15 * rises), long = v / 7.5 + sqrt(2 * (from + rises - y) / 7.5), clear = y > from ? [(v - sqrt(v * v - 15 * (y - from))) / 7.5, long] : [0, y < from ? 2 * v / 7.5 : long];
      leap = {from: [STAND[0], STAND[2]], to: [x, y, z], t: 0, long, clear, then}; squash.to = 0; squash.v = -min(1.6, 9 * sqrt(top) - .6); rise = v; up = .0005; if (y < from) { up += from - y; STAND[1] = y; } if (abs(from - y) + top > reach) { reach = abs(from - y) + top; fit(); }
    });
  };
  function fly(dt) {                          // it goes forward or back only while it is above the step, so it never cuts through its edge
    const {from, to, long, clear: [a, b]} = leap, high = STAND[1] + up; leap.t += dt; STAND[0] = from[0] + (to[0] - from[0]) * min(1, leap.t / long); STAND[2] = from[1] + (to[2] - from[1]) * clamp((leap.t - a) / (b - a)); if (to[1] > STAND[1] && high > to[1]) { up = high - to[1]; STAND[1] = to[1]; }
  }
  function go(dt) {                           // the body, on its way
    let x = 0, z = 0; if (goal) { const dx = goal.x - STAND[0], dz = goal.z - STAND[2], d = hypot(dx, dz), v = min(goal.pace, goal.on ? 9 : d * 6 + .01); if (d < (goal.on ? .03 : .004)) { const {then} = goal; goal = null; then?.(); } else { x = dx / d * v; z = dz / d * v; } }
    const k = min(1, dt * 10); vx += (x - vx) * k; vz += (z - vz) * k; if (!goal && hypot(vx, vz) < .003) vx = vz = 0; STAND[0] += vx * dt; STAND[2] += vz * dt;
  }
  // where things are: the scale of the page, and where on it the eye looks straight ahead
  let m = 0, ox = 0, oy = 0, eye = [0, 0, 0], box = null; const size = 1;
  /* It is drawn larger than the room is, so that one sees what its hands do: everything about it grows from the spot where it is at home. room_: what the room says; near_: how far it may go towards his shoes, which do not grow; there_: a spot in the room, as it sees it */
  let room_ = [1, 0, 0], grow = 1; const near_ = x => HOME + (x + .09) / grow - .09 - (tall ? .022 : 0), there_ = (x, z) => [HOME + (x - HOME) / grow, BACK + (z - BACK) / grow];
  const enlarged = ([m_, x_, y_], [ex, ey]) => { if (grow === 1) return [m_, x_, y_]; const q = (FAR - BACK) / FAR, M = m_ * grow, a = (ex * (q - 1) + HOME) / q, b = (ey * (q - 1) + OAK) / q; return [M, x_ + (m_ - M) * a + (tall ? .022 * M : 0), y_ - (m_ - M) * b]; };
  const mul = (a, b) => { const c = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.push(a[j] * b[i * 4] + a[j + 4] * b[i * 4 + 1] + a[j + 8] * b[i * 4 + 2] + a[j + 12] * b[i * 4 + 3]); return c; };
  const joint = ([x, y, z], a, b, c, sx = 1, sy = 1) => {      // turned about a point: a to the side, b up, c over; and squeezed
    const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)], r = [ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc, -ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc, sa * cb, -sb, ca * cb], k = r.map((v, i) => v * (i > 2 && i < 6 ? sy : sx));
    return [k[0], k[1], k[2], 0, k[3], k[4], k[5], 0, k[6], k[7], k[8], 0, x - k[0] * x - k[3] * y - k[6] * z, y - k[1] * x - k[4] * y - k[7] * z, z - k[2] * x - k[5] * y - k[8] * z, 1];
  };
  const put = ([x, y, z], tip, k) => { k = max(k, .0001); const c = cos(tip) * k, s = sin(tip) * k; return [k, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, x, y, z, 1]; };      // a thing, so large, leaning forward, there
  const move = (a, [x, y, z]) => [a[0] * x + a[4] * y + a[8] * z + a[12], a[1] * x + a[5] * y + a[9] * z + a[13], a[2] * x + a[6] * y + a[10] * z + a[14]];
  const give = (at, values) => { for (const what in values) if (at[what] !== undefined) { const v = values[what]; if (typeof v === 'number') gl.uniform1f(at[what], v); else if (what === 'joint') gl.uniformMatrix4fv(at[what], false, v); else if (what === 'arm' || what === 'grips' || what === 'lump' || what === 'sole' || what === 'round_') gl.uniform4fv(at[what], v); else gl[`uniform${v.length}fv`](at[what], v); } };
  function paint() {
    if (!box || gl.isContextLost()) return;
    // What it does without a reason: it breathes, shifts its weight, looks about a little; and all of that much larger when it dances
    const t = clock(), above = STAND[1] + up - OAK, oak = [STAND[0], OAK, STAND[2]], k = life * (napping ? 1.5 : 1), g = party * party * (3 - 2 * party), w = sin(t * 7.1), sit = clamp(seat.x), air = hung || up > 0, fast = min(1, hypot(vx, vz) / .16), swept = x => x * x * (3 - 2 * x), shift = [STAND[0], STAND[2]];
    const sway = k * (.020 * sin(t * .83) + .013 * sin(t * 1.37 + 1)) + g * .19 * w + sit * k * .045 * sin(t * 1.55), breath = k * sin(t * (napping ? 1.7 : 2.3)), way = yaw.x + k * (.040 * sin(t * .61 + 2) + .020 * sin(t * 1.73)) + g * .34 * sin(t * 3.55) + shiver * .30 * sin(t * 27) - turn.x, roll = tilt.x + k * (.030 * sin(t * .53 + 1) + .016 * sin(t * 1.21)) - g * .24 * w;
    const s = squash.x - .012 * breath + g * .065 * cos(t * 14.2), base = mul(joint([0, hung ? TOP : 0, 0], 0, 0, swing.x), mul(joint([0, 0, 0], turn.x + 2 * PI * swept(whirl), 0, 0, 1 + s * .35, 1 - s * .7), joint([0, .19, 0], 0, -2 * PI * swept(flip), 0))); base[13] += .005 * max(feet[0].up, feet[1].up) / LIFT + g * .007 * abs(w) - .046 * sit + .0210 * board.x;
    const body = mul(base, joint([0, .06, 0], way * .22, bow.x * .42 - nod.x * .06 + .09 * fast - .05 * sit, lean.x * .5 + sway * .6 + hip.x)), head = mul(body, joint(NECK, way * .78, bow.x * .30 - nod.x - .014 * k * sin(t * 2.3 - .9) - .07 * fast, lean.x + sway * .4 + roll - hip.x * .8 - (hung ? 0 : swing.x * .5))), [cw, ch] = [canvas.width, canvas.height];
    const ahead = feet.map(f => ((f.x - shift[0]) * sin(turn.x) + (f.z - shift[1]) * cos(turn.x)) * fast);      // how far in front of it each foot is: the arms swing the other way
    const reach_ = arms.map(([a, b, c], i) => { const free = clamp(1.6 - a.x * 1.6), t2 = t * 7.1 + i * PI; return [a.x + (hung ? 0 : abs(swing.x) * 2.2) + k * .05 * sin(t * 2.3 - .7 + i * .5) + free * .16 * fast + g * (.85 + .95 * sin(t2)) + voice * free * (.20 + .16 * sin(t * 5.3 + i * 2)), b.x + k * .06 * sin(t * 1.7 + i * 2) + g * (.45 + .35 * sin(t2)) + voice * free * .3 * sin(t * 4.1 + i), c.x - free * ahead[i] * 34, 0].map((v, k) => typing && k < 2 ? v + (k ? .30 : .10) * max(0, sin(t * (15 + i * 2.3) + i * 2 + 2 * sin(t * 3.1))) * clamp(sin(t * 1.9) * 3 + 2) : v); });
    const grips = digits.flatMap(d => d.slice(1).map(s => clamp(s.x, -1.1, 1.1))), thumbs = digits.map(d => clamp(d[0].x, -1.1, 1.1)); shown_ = {arms: reach_, grips, thumbs, shades: clamp(shades.x, 0, 1.15), tilt: tilt.x, lean: lean.x + hip.x * .6 + g * .12 * w, squash: squash.x, yaw: yaw.x, nod: nod.x - bow.x * .5, turn: turn.x, whirl, flip, mood, up, at: STAND};
    const place = f => {                      // a foot: on the ground where it was put, in the air below the body, or, when it sits, over the edge, dangling from the knee
      if (air && sit < .01) return mul(base, joint([.041 * f.s, .035, 0], 0, f.tip, 0)); const [gx, gz, gh] = air ? below(f) : [f.x, f.z, f.h], q = .16 + .50 * k * sin(t * 3.1 + (f.s > 0 ? 2.6 : 0)), shin = grow > 1 ? .037 : .046, z1 = .058 + shin * sin(q), y1 = .004 - shin * cos(q), n = .041 * f.s, mix = (a, b) => a + (b - a) * sit;
      const at = joint([0, 0, 0], mix(gh, turn.x), mix(f.tip, -q), 0), x = mix(gx - shift[0], n * cos(turn.x) + z1 * sin(turn.x)), y = mix(f.up + .0210 * board.x + (f.tip < 0 ? .031 : .055) * abs(sin(f.tip)), y1), z = mix(gz - shift[1], z1 * cos(turn.x) - n * sin(turn.x)); at[12] = x - at[0] * n; at[13] = y - at[1] * n; at[14] = z - at[2] * n; return at;
    };
    const values = {grown: [(ox - room_[1]) / room_[0], (room_[2] - oy) / room_[0], grow, BACK], view: [box.w, box.h, ox - box.x, oy - box.y], m, eye: [eye[0], eyed(), eye[2]], stand: [STAND[0], STAND[1] + dip.x, STAND[2]], size, up, veiled: veiled && (STAND[2] < -.40 && STAND[0] > HOME - .10 || ball.on && ball.z < -.36 && ball.x > -.50) ? 1 : 0, bright: 10.4 * (1 - .26 * clamp((-.42 - STAND[2]) / .22) * clamp((STAND[0] + .55) / .22)), joint: [...place(feet[0]), ...body, ...head, ...place(feet[1]), ...mul(base, put([0, .058, .078], 0, lap.x)), ...mul(base, put([0, .058 + .0034 * lap.x, .078 + .0350 * lap.x], .32 - 1.80 * clamp(1 - lap.x), lap.x)), ...rolled(), ...put([0, .0170 * board.x, 0], 0, board.x), ...cupped(body, reach_[1])], shades: clamp(shades.x, 0, 1.15), holds: [max(phone.x, 0), max(camera.x, 0)], grips, thumbs, kid: [0, 0, 1, clamp(cap.x, 0, 1.1)], now: t, glow: [0, .098 + up - .046 * sit, .105, lap.x * (.9 + .1 * sin(t * 13) * +typing)], arm: reach_.flat(), whip: hung ? [0, 0] : [whipX.x, whipZ.x].map(v => clamp(v, -.022, .022)), lump: [...move(body, [0, .112, 0]), .060, ...move(head, [0, .258, 0]), .080], gaze: [eyeX.x, eyeY.x, clamp(open.x, 0, 1.3) * lids * (1 - .40 * clamp(shades.x)), clamp(glad.x)], feel: [face[0].x, clamp(face[1].x), max(face[2].x, -.3), shape], cheek: clamp(face[3].x), lip: [face[4].x, clamp(face[5].x, 0, 1.2), max(face[6].x, .1), clamp(face[7].x)], brow: [face[8].x + .55 * voice * clamp(talk.x) + (dart[1] > .003 ? .12 * life : 0), face[9].x, face[10].x, 1], spin, tell: clamp(tell.x), mouth: [clamp(talk.x), voice, vowel], spark: clamp(spark.x), wink: clamp(wink.x), lifted: clamp(above / .12), front: out() ? clamp((STAND[2] + .05) / .05) : 0, sits: sit, sole: feet.flatMap(f => air ? [...below(f), clamp(above / .12)] : [f.x, f.z, f.h, max(clamp(f.up / .12), sit)]), mirror: 0};
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const use = ({p, at}, more) => { gl.useProgram(p); gl.uniform1i(at.light, 0); if (at.sign_) gl.uniform1i(at.sign_, 1); if (at.person) { gl.uniform1i(at.person, 2); gl.uniform1i(at.relief, 3); } give(at, {...values, ...more}); };
    const wood = above > -.004 && STAND[2] < 0; gl.disable(gl.DEPTH_TEST); const shaded = lab?.shades(), draws = more => { use(itself, more); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); }; gl.bindVertexArray(nothing); if (values.front) { use(thrown); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } if (wood) { use(shade, {stand: oak}); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } if (ball.on > .02 && ball.z < .05 && ball.y > OAK) { use(spot_, {stand: oak, round_: [ball.x, ball.z, max(0, ball.y - OAK - ROUND), ball.on]}); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } if (shaded) { use(spot_, {stand: oak, round_: shaded}); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(vao); if (wood) draws({mirror: .16, stand: oak, up: above}); if (shaded) lab.paint(more => draws({mirror: .16, ...more}), true); if (wood || shaded) gl.clear(gl.DEPTH_BUFFER_BIT);
    draws(); lab?.paint(draws, false);
  }
  const project = ([x, y, z]) => { const q = (FAR - z) / FAR; return [ox + m * x / q, oy - m * y / q]; };      // seen from the usual place
  // The part of the page its canvas takes, on whole dots of the screen. For a jump from high up it reaches higher.
  let reach = 0, fitted = 0, coarse = 1; try { coarse = min(1, +localStorage.getItem('gk-bio-3d') || 1); } catch {}      // coarse: drawn with fewer dots, for testing
  const where = () => STAND[0] + STAND[2] * 7 + STAND[1] * 13 + (ball.on ? ball.x * 31 + ball.y * 37 + ball.z * 41 + 5 : 0) + (lab?.box() || []).reduce((sum, x, i) => sum + x * (17 + i * 6), 0);
  function fit() {
    const dpr = devicePixelRatio || 1, k = dpr * (dpr < 2 ? 2 : 1) * coarse, snap = v => round(v * dpr) / dpr, own = lab?.box(), [lx, rx, ly, hy, lz] = own || [9, -9, 9, -9, 0], out_ = ball.on ? [min(lx, ball.x - .07), max(rx, ball.x + .07)] : [lx, rx], step_ = v => ball.on || own ? ceil(v / 24) * 24 : v, [x0] = project([min(STAND[0] - .36, out_[0]), 0, .01]), [xe] = project([max(STAND[0] + .46, out_[1]), 0, .01]), [, y1] = project([0, min(STAND[1], ly, ball.on ? ball.y - ROUND : 9), .02]), [, ys] = project([STAND[0], max(STAND[1] + .50 + reach, hy, ball.on ? ball.y + .08 : -9), min(STAND[2], lz, ball.on ? ball.z : 0)]), x = snap(x0), y = snap(ys - .03 * m), w = snap(ball.on ? step_(xe - x0) : .84 * m), h = snap(step_(y1 - ys + .10 * m)), dots = [round(w * k), round(h * k)];
    box = {x, y, w, h}; Object.assign(canvas.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); if (canvas.width !== dots[0] || canvas.height !== dots[1]) [canvas.width, canvas.height] = dots; fitted = where();
    if (ball.on) { const q = (FAR - ball.z) / FAR; grab.style.left = (ox + m * (eye[0] * (q - 1) + ball.x) / q).toFixed(1) + 'px'; grab.style.top = (oy - m * (eye[1] * (q - 1) + ball.y) / q).toFixed(1) + 'px'; }
    if (bubble) bubble.classList.toggle('brief', m < parseFloat(getComputedStyle(desk).getPropertyValue('--word'))); hang();
  }
  // Where one can take hold of it, and what it is asked to speak with, beside its head: both go with it, from wherever it is looked at
  const eyed = () => eye[1] + min(0, STAND[1] + up + 1.25);      // out on the page, far below the room, it is still looked at from in front
  const seen_ = ([x, y, z]) => { const q = (FAR - z) / FAR; return [ox + m * (eye[0] * (q - 1) + x) / q, oy - m * (eyed() * (q - 1) + y) / q]; };      // where on the page a place in the room is, from wherever it is looked at
  function hang() {
    lab?.lay();
    const dpr = devicePixelRatio || 1, snap = v => (round(v * dpr) / dpr).toFixed(2) + 'px', at = ([x, y, z]) => { const q = (FAR - z) / FAR; return [ox + m * (eye[0] * (q - 1) + x) / q, oy - m * (eye[1] * (q - 1) + y) / q]; };
    const [bx, by] = at([STAND[0], STAND[1] + .37, STAND[2]]), [, bottom] = at([0, STAND[1], STAND[2] + .05]), wide = .27 * m / 1.12; Object.assign(touch.style, {left: snap(bx - wide / 2), top: snap(by), width: snap(wide), height: snap(bottom - by), pointerEvents: out() ? 'none' : ''}); canvas.classList.toggle('out', out());      // out there it is in nobody's way
    if (!bubble) return; if (dialing || out()) { bubble.classList.toggle('off', tall && dialing === 1 && !out() && !meter); return; }      // while it is out there, what it is asked with waits where it was
    const [l, t] = at([STAND[0] - .125, STAND[1] + (tall ? .305 : .325), STAND[2]]), [r] = at([STAND[0] + (cap.to ? .178 : .125), 0, STAND[2]]); for (const [k, v] of [['--l', l], ['--r', r], ['--t', t]]) bubble.style.setProperty(k, snap(v));
    bubble.classList.toggle('off', posing || !tall && STAND[0] < HOME - .10 || STAND[2] < -.50);
  }

  /* What it does. Where it looks is a point in the room, or nothing in particular: then it is the visitor. */
  let tag = '';                               // what is planned while it does one thing can be taken back together
  const clock = () => performance.now() / 1000, HIM = [.12, .02, -.2], plan = [], soon = (after, act) => plan.push({at: clock() + after, act, tag}), quits = which => { for (let i = plan.length; i--;) if (plan[i].tag === which) plan.splice(i, 1); }, forget = () => { plan.length = 0; goal = null; dancing = tapping = false; seat.to = tilt.to = wink.to = squash.to = lap.to = phone.to = board.to = camera.to = shades.to = mug.to = 0; posing = false; typing = riding = false; if (leap) leap.then = null; if (dialing || afar) { dialing = 0; press(0, 0); } feel(); if (shape) { shape = 0; open.to = 1; } palm = eyeing = false; ball.heads = 0; wand?.remove(); wand = null; if (flight?.p) flight.then = null; else if (flight) { flight.el.remove(); flight = null; } if (wave > 0) { wave = 0; point(false); } absorbed = ordered = glows = looks_ = false; errand = glanced = null; lab?.stops(); if (raving) { raving = null; desk.dispatchEvent(new CustomEvent('music')); } }; let raving = null, looks_ = false;
  const spot = (x, y) => [(x - ox) / m, (oy - y) / m, .5], middle = el => { const a = desk.getBoundingClientRect(), b = el.getBoundingClientRect(); return b.width ? spot(b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top) : null; };
  // Where a hand is in the body's own space; a glass in it is held upright, whichever way the arm goes
  const grasp = ([a, b, c], way_) => { const h = b / 2, r = LONG * (abs(h) < .001 ? 1 : sin(h) / h), u = r * sin(a + h) + .024 * sin(a + b); return [way_ * (.0665 + cos(c) * u), .149 - r * cos(a + h) - .024 * cos(a + b), sin(c) * u]; };
  const cupped = (body, arm) => { const [x, y, z] = move(body, grasp(arm, 1)); return put([x - .004, y + .004, z + .016], -.10, mug.x); };
  /* At its work on the edge, its eyes on it: so it is first seen, and so the picture shows it that stands in its place until it comes itself (.first, nguon/robot-tinh.mjs) */
  const settles = () => {
    STAND[0] = HOME; STAND[2] = -.050; plant(); open.x = open.to = 1; seat.x = seat.to = lap.x = lap.to = 1; mood = 'keen'; MOODS.keen.forEach((v, i) => { face[i].x = face[i].to = v; }); aim = [STAND[0], STAND[1] + .13, .16]; stretch(arms, .50, .30, 1.95); fit(); look();
    for (const s of [yaw, nod, turn, ...arms.flat()]) s.x = s.to; look(); eyeX.x = eyeX.to; eyeY.x = eyeY.to;
  };
  function look() {
    const [x, y, z] = aim || [eye[0], eye[1], FAR], a = atan2(x - STAND[0], z - STAND[2]), b = atan2(y - STAND[1] - .26 - up, hypot(x - STAND[0], z - STAND[2]));
    yaw.to = clamp(a, -1, 1.1); nod.to = clamp(b * .8, tell.to ? -.26 : -.44, .34); turn.to = goal && hypot(vx, vz) > .03 ? clamp(atan2(vx, abs(vz) + .05), -1.1, 1.1) : clamp(a * .4, -.3, .42) * (1 - seat.to * .6); eyeX.to = clamp((a - yaw.x) * .034 + (goal && !aim ? clamp(vx * .10, -.016, .016) : dart[0] * life), -.021, .021); eyeY.to = clamp((b - nod.x) * .030 + dart[1] * life, -.014, .012);
  }
  let minding = false, murmur = null, asked = false, glanced = null, heard_ = false, ordered = false, errand = null, tricks = 0, tall = false, seen = 0, asleep = false, left = 0, lit = '', meter = null, wide = null, voice = 0, vowel = 0;      // lit: which word of the line about his work it is speaking of; meter: tells how loud it is while it speaks, voice: how wide its mouth is open, vowel: how round or broad it is
  const blink = () => { blinks = clock(); }, field = which => { if (which !== lit) desk.dispatchEvent(new CustomEvent('field', {detail: lit = which})); }, say = which => { field(which === 'sprout' ? 'farm' : which === 'pulse' ? 'health' : ''); if (which) { if (drawn !== which && tell.x > .5) tell.x = .15; if (drawn !== which || !tell.to) { began = clock(); ink = 0; } draw(which); } tell.to = which ? 1 : 0; }, rest = () => { aim = null; glad.to = 0; say(''); point(false); lean.to = bow.to = 0; };
  const FINGERS = {one: [-.5, 1, -1, -1, -1], two: [-1, 1, 1, -1, -1], three: [-1, 1, 1, 1, -1], good: [1, -1, -1, -1, -1], gun: [1, 1, -1, -1, -1], call: [1, -1, -1, -1, 1], little: [.60, .35, -1, -1, -1], flat: [.90, .15, .15, .15, .15], fist: [-1, -1, -1, -1, -1], heart: [.42, -.32, -1, -1, -1], hold: [-.3, -.55, -.6, -.6, -.6], cup: [.2, -.25, -.25, -.25, -.25]}, fingers = (hand, which) => digits[hand].forEach((s, i) => { s.to = FINGERS[which]?.[i] || 0; });      // what its fingers do, the thumb first: 1 is out, -1 bent
  const stretch = (which, ...how) => which.forEach(arm => { const [a, b, c] = arm; [a.to, b.to, c.to] = how; fingers(arms.indexOf(arm), how[3]); }), point = on => { if (on) stretch([arms[0]], 1.18, .06, 1.05, 'one'); else stretch(arms, .30, -.12, .25); };
  const good = () => stretch([arms[1]], .95, 1.10, .95, 'good');      // well done
  const jump = v => { squash.to = .10; soon(.09, () => { squash.to = 0; if (leap) return; squash.v = -1.6; rise = v; up = .0005; }); };
  /* Its ball. It rolls about on the step, bounces off his shoes and the edges of the page, and off the figures of his number when it falls down there.
     Whoever likes may take it and throw it: the robot runs after it. */
  const ROUND = .034, ball = {on: 0, to: 0, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, spun: [1, 0, 0, 0, 1, 0, 0, 0, 1], by: null, off: false, heads: 0, pit: null, falls: 0}, grab = document.createElement('button'); grab.className = 'ball'; grab.tabIndex = -1; grab.setAttribute('aria-hidden', 'true');
  let eyeing = false;                         // it keeps its eyes on the ball
  const rolled = () => { const r = ROUND * max(ball.on, .0001), a = ball.spun; return [a[0] * r, a[1] * r, a[2] * r, 0, a[3] * r, a[4] * r, a[5] * r, 0, a[6] * r, a[7] * r, a[8] * r, 0, ball.x - STAND[0], ball.y - STAND[1] - up, ball.z - STAND[2], 1]; };
  const edge = (z = ball.z) => -ox / m * (FAR - z) / FAR + ROUND * 1.1;      // where the page ends, on the left
  function roll(dt) {
    ball.on = clamp(ball.on + sign(ball.to - ball.on) * dt * 7, 0, 1); if (!ball.on) { if (ball.to === 0 && grab.isConnected) grab.remove(); return; } const {x, z} = ball;
    if (ball.by) { const k = min(1, dt * 30); ball.u = clamp((ball.by.x - ball.x) * 14, -4, 4); ball.v = clamp((ball.by.y - ball.y) * 14, -4, 4); ball.x += (ball.by.x - ball.x) * k; ball.y += (ball.by.y - ball.y) * k; ball.w = 0; }
    else {
      ball.v -= 7.5 * dt; ball.x += ball.u * dt; ball.y += ball.v * dt; ball.z += ball.w * dt; const over_ = ball.z < .004 && !ball.falls;
      if (over_) {                            // on the step
        if (ball.y < OAK + ROUND) { ball.y = OAK + ROUND; if (ball.v < -.35) { squash.v += .1; ball.v *= -.58; } else ball.v = 0; } if (ball.y < OAK + ROUND + .002) { const slow = Math.exp(-dt * .85); ball.u *= slow; ball.w *= slow; }
        const end = ball.z > -.42 ? -.355 : -.06; if (ball.x > end) { ball.x = end; ball.u = -abs(ball.u) * .62; } if (ball.x < edge()) { ball.x = edge(); ball.u = abs(ball.u) * .62; } if (ball.z < -.86) { ball.z = -.86; ball.w = abs(ball.w) * .5; } if (!ball.off && ball.z > -.11 && ball.w > 0) ball.w *= Math.exp(-dt * 16);      // by itself it does not roll over the edge
       
        const dx = ball.x - STAND[0], dz = ball.z - STAND[2], d = hypot(dx, dz), near = .070 + ROUND; if (d < near && d > 1e-4 && !ball.heads && ball.y < OAK + .20 && !out()) { ball.x = STAND[0] + dx / d * near; ball.z = STAND[2] + dz / d * near; const push = max(0, -(ball.u * dx + ball.w * dz) / d) * 1.4 + (vx * dx + vz * dz) / d * 1.25; if (push > 0) { ball.u += dx / d * push; ball.w += dz / d * push; } if (!ball.off && ball.z > -.036) { ball.z = -.036; ball.w = min(0, ball.w); } ball.u = clamp(ball.u, -2.4, 2.4); ball.w = clamp(ball.w, -1.6, 1.6); }
        if (ball.heads && ball.v < 0 && ball.y < STAND[1] + up + .345 + ROUND && ball.y > STAND[1] + .28 && hypot(dx, dz) < .09) headed();
      } else {                                // over the edge: onto his figures, and gone
        if (!ball.falls) { ball.falls = 1; grab.style.pointerEvents = 'none';      // what lies below it can still be pressed
          ball.pit = line(); ball.w = max(ball.w, .12); } const p = ball.pit;
        if (p && ball.falls < 7 && ball.v < 0 && ball.y < p.y + ROUND && ball.y > p.y - .05 && ball.x > p.xs[0] - .09 && ball.x < p.xs.at(-1) + .09) {      // from each of them on to the next
          const next_ = p.xs.find(x => x > ball.x + .03) ?? ball.x + .10; ball.y = p.y + ROUND; ball.v = max(.95, -ball.v * .74); ball.falls++; press(ball.x, .8); ball.z = min(ball.z, .035); ball.w = ball.falls > 6 ? .75 : 0; ball.u = (next_ - ball.x) / (2 * ball.v / 7.5);
        } if (ball.y < (p ? p.y : OAK) - .42) ball.to = 0;
      }
    }
    const a = (ball.x - x) / ROUND, b = (ball.z - z) / ROUND, turn_ = hypot(a, b); if (turn_ > 1e-5) {      // it turns as it rolls
      const [kx, kz] = [b / turn_, -a / turn_], c = cos(turn_), s = sin(turn_), t = 1 - c, r = [t * kx * kx + c, s * kz, t * kx * kz, -s * kz, c, s * kx, t * kx * kz, -s * kx, t * kz * kz + c], q = ball.spun, n = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) n.push(r[j] * q[i * 3] + r[j + 3] * q[i * 3 + 1] + r[j + 6] * q[i * 3 + 2]); ball.spun = n;
    }
  }
  // What it does with it
  const until = (what, act, left = 5) => { if (what() || left <= 0) act(); else soon(.05, () => until(what, act, left - .05)); }, toBall = () => hypot(ball.x - STAND[0], ball.z - STAND[2]);
  let count_ = 0, chased = 0;
  const headed = () => {                      // up it goes again, off its head
    ball.heads--; squash.v += 1.4; nod.v -= 2; ball.v = sqrt(15 * (.105 + .04 * random())); const t = 2 * ball.v / 7.5; ball.u = (STAND[0] - ball.x + (random() - .5) * .03) / t; ball.w = (STAND[2] - ball.z) / t; puff(String(++count_)); if (ball.heads) return;
    ball.v = 1.5; ball.u = 1.05; ball.w = .10; feel('laugh'); point(false); soon(1.0, () => { eyeing = false; aim = HIM; puff('heart'); }); soon(2.0, () => { aim = null; feel(); glad.to = 1; stretch([arms[0]], 1.35, .10, .95); puff(document.documentElement.lang === 'en' ? 'Your turn!' : 'Bạn ném đi!'); squash.v = -1; }); soon(3.2, () => { point(false); eyeing = true; jump(.55); }); soon(5.0, () => { glad.to = 0; away_(); });
  };
  const away_ = () => {                       // and at last it goes over the edge
    if (!ball.on || ball.falls) return gone_(); if (ball.by) return; eyeing = true; feel('firm'); goal = {x: clamp(ball.x + .035, max(edge() + .12, HOME - .62), near_(.14)), z: clamp(ball.z - .115, -.80, EDGE - .06), pace: .40, on: false, then: null}; wake();
    until(() => !goal, () => { if (ball.by) return; if (!ball.on || ball.falls) return gone_(); hip.v += 2; squash.v -= .8; feet[0].tip = -.5; const t = .42, p = line(), i = p ? p.xs.findIndex(x => x > ball.x - .04) : 0; ball.off = true; ball.v = 1.55; ball.u = p ? clamp((p.xs[min(i < 0 ? 99 : i, max(0, p.xs.length - 5))] - ball.x) / (t + .09), -.9, .9) : -.10; ball.w = (.03 - ball.z) / t; until(() => ball.falls, gone_, 3); }, 3);
  };
  const gone_ = () => { eyeing = true; feel('wow'); walk(clamp(ball.x, HOME - .30, HOME + .10), EDGE, null, .30); soon(1.5, () => { eyeing = false; aim = null; feel('sad'); }); soon(2.5, () => { feel(); glad.to = 1; wave = 1.0; }); soon(3.7, () => { rest(); home(() => next()); }); wake(); };
  const chases = () => {                      // somebody threw it
    if (!ball.on || ball.falls) return gone_(); if (ball.by) return; eyeing = true; if (toBall() < .15 && ball.y < OAK + .10) { chased = 0; const t = .45; ball.v = 1.7; ball.u = clamp((HOME - .10 - ball.x) / t, -1, 1); ball.w = clamp((BACK - .02 - ball.z) / t, -1, 1); goal = null; feel('star'); jump(.7); soon(1.0, () => home(() => { eyeing = true; feel('wow'); jump(.6); soon(.6, () => jump(.6)); })); soon(8, away_); return; }
    if (++chased > 38) { chased = 0; ball.u = -.85; ball.w = .10; hip.v += 2; }      // it lies behind his legs, where the robot cannot reach it: he gives it a push
    goal = {x: clamp(ball.x, max(edge() + .12, HOME - .62), near_(.14)), z: clamp(ball.z, -.80, EDGE), pace: .55, on: true, then: null}; soon(.10, chases); wake();
  };
  function step(dt) {
    if (soap.length || wand) floats(dt); if (scraps.length) settle_(dt); if (flight) { soar(dt); if (flight?.p && eyeing) aim = spot(...flight.at); } if (ball.on || ball.to) roll(dt); if (eyeing && ball.on) aim = [ball.x, ball.y, ball.z + .25]; look();
    if (held) {                               // it hangs by its antenna, and what is below stays behind when the hand moves on
      const t = clock(); pullX.to = held.x; pullY.to = held.y; pullX.step(dt); pullY.step(dt); STAND[0] = pullX.x; up = max(.0005, pullY.x); rise = 0; swing.to = clamp(-pullX.v * .30, -.75, .75); open.to = 1;
      shook.n = max(0, shook.n - dt * .9); if (abs(pullX.v) > .45 && sign(pullX.v) !== shook.way) { shook.way = sign(pullX.v); shook.n++; } if (shook.n > 4.5) feel('dizzy'); else if (mood !== 'dizzy') feel(t - lifted_ < .7 ? 'wow' : 'laugh');
      arms.forEach(([a, b, c], i) => { a.to = 2.05 + .30 * sin(t * 12 + i * 2.4); b.to = .45 * sin(t * 9 + i); c.to = .15; }); feet.forEach((f, i) => { f.tip = .60 * sin(t * 13 + i * PI); }); vx = vz = 0;
    } else if (up > 0) {
      rise -= 7.5 * dt; up += rise * dt; if (leap) fly(dt); else if (!low() && !afar) STAND[0] = within(STAND[0] + drift * dt); vx = vz = 0; for (const f of feet) f.tip += ((rise > 0 ? .50 : -.22) - f.tip) * min(1, dt * 13);
      if (up <= 0) { const {to, then} = leap || {}; leap = null; up = 0; if (to) { [STAND[0], STAND[1], STAND[2]] = to; } plant(); squash.v = min(3.2, -rise * 2.1); whipX.v += (random() - .5) * .5; whipZ.v += .22 * min(2, -rise); if (hung) { STAND[0] += TOP * sin(swing.x); hung = false; const hard = clamp(-rise / 2.5); if (hard > .35) { desk.dispatchEvent(new CustomEvent('thud', {detail: hard})); if (finger) navigator.vibrate?.(round(4 + 12 * hard)); } } if (rise < -1.3 && !to) { rise *= -.22; up = .0005; drift *= .4; } else rise = drift = 0; if (reach && !low()) { reach = 0; fit(); } then?.(); }
    }
    if (!held && !(up > 0)) { go(dt); tread(dt); }
    if (!hung) swing.to = tipped;
    const head = [vx + (lean.v + swing.v + hip.v * .3) * .28 + (up > 0 ? drift : 0), vz + (bow.v * .7 - nod.v) * .10]; whipX.v -= (head[0] - was[0]) * .8; whipZ.v -= (head[1] - was[1]) * .8; was = head;      // the ball on its antenna lags behind
    if (clock() > darts) { darts = clock() + .5 + random() * 1.7; dart = [(random() - .5) * .016, (random() - .5) * .009]; }
    party = clamp(party + (dancing ? dt : -dt) * 3); shiver = max(0, shiver - dt / .7); flip = max(0, flip - dt / .46);
    if (wave > 0) { const [a, b, c] = arms[0]; wave -= dt; if (wave > 0) { a.to = 1.86; c.to = .15; b.to = .55 + .52 * sin(wave * 15); lean.to = -.07; } else { a.to = .30; b.to = -.12; c.to = .25; lean.to = 0; } }
    whirl = max(0, whirl - dt / .44); dip.step(dt); if (shape === 3) spin += dt * .9; const since = clock() - blinks; if (since > .17) blinks = clock() + (random() < .22 ? .10 : 1.8 + random() * 3.4); lids = since > 0 ? clamp(abs(since - .075) / .075, .04) : 1; let busy = held || flight || scraps.length || soap.length || wand || ball.on || ball.to || shape === 3 || up > 0 || wave > 0 || whirl > 0 || flip > 0 || goal || party > 0 || tapping || shiver > 0 || abs(dip.v) > .004 || feet.some(f => f.t < 1) ? 1 : 0; for (const s of springs) busy = max(busy, s.step(dt)); return max(busy, 20 * eyeX.step(dt), 20 * eyeY.step(dt));
  }
  const within = x => clamp(x, max(HOME - .62, -ox / m * (FAR - STAND[2]) / FAR + .13), near_(.17));      // as far as the step is free: not over the edge of the page, not into his shoes
  // How far it may go to either side: it does not stand before what is written on the wall next to it, nor before his knee with what it is asked to speak with.
  const roam = z => {
    const q = (FAR - z) / FAR, room = x => (x - ox) / m * q, a = desk.getBoundingClientRect(), word = desk.querySelector('.role b').getBoundingClientRect(), own = bubble?.isConnected ? bubble.offsetWidth + 8 : 0;
    if (tall) return [max(HOME - .36, room(6 + own) + .125), near_(.15)]; const free = project([0, STAND[1] + .330, z])[1] > word.bottom - a.top; return [max(HOME - .62, room(free ? 0 : word.right - a.left) + .14), HOME + .03];
  };
  const walk = (x, z, then, pace = .20, on = false) => { const [a, b] = roam(z); goal = {x: clamp(x, min(a, HOME), b), z, then, pace, on}; wake(); };      // on: only a corner of its way, there it does not slow down
  const away = () => low() || hypot(STAND[0] - HOME, STAND[2] - BACK) > .02, home = (then, pace = .24) => afar ? retreats(then, pace) : low() ? climb(then, pace) : STAND[0] < HOME - .10 && STAND[2] > EDGE - .05 ? walk(HOME - .02, STAND[2], () => walk(HOME, BACK, then, pace), pace, true) : walk(HOME, BACK, then, pace), told = () => desk.classList.contains('telling');
  // From his number back up to the step: along the figures, to where the step is free, and with one leap onto it
  const climb = (then, pace) => {
    if (up > 0) return soon(.1, () => home(then, pace)); const [a, b] = roam(EDGE), x = clamp(STAND[0], max(a, HOME - .16), tall ? min(b, HOME + .08) : HOME - .01); dialing = 2;
    goal = {x, z: STAND[2], pace: max(.62, pace), on: true, then: () => over(x, OAK, EDGE - .012, .060, () => home(() => { dialing = 0; hang(); then?.(); }, pace))}; wake();
  };
  /* Out on the page: it goes wherever one sends it. From the step down onto his number, and on from one thing to the next: each stone is a place to stand on, [x, y] on the page,
     and trail keeps those behind it, for the way back. */
  const stone = ([x, y], z = .012) => [(x - ox) / m, (oy - y) / m * (FAR - z) / FAR, z], runs = (x, then, pace = 1.15) => { goal = {x, z: STAND[2], pace, on: true, then: () => { vx *= .3; then?.(); }}; wake(); };
  const leaps = (stones, then) => {
    const next = stones.shift(); if (!next) return then?.(); const [x, y, z] = stone(next.at), high = y - STAND[1], wide = abs(x - STAND[0]); afar = true; aim = [x, y + .05, .4];
    const goes = () => { trail.push([...STAND]); flap(high > .1 ? 2.3 : 1.7); if (high > .22) whirl = 1; over(x, y, z, high > .1 ? .055 : .030 + min(.06, wide * .16), () => { dip.v = -.22; sounds('land'); if (next.on) desk.dispatchEvent(new CustomEvent('stomp', {detail: next.on})); flap(.7); leaps(stones, then); }); };
    if (abs(high) < .02) return runs(x, () => leaps(stones, then)); if (wide > .55 && next.along) { const near = x - sign(x - STAND[0]) * .16; return runs(near, goes); } goes();
  };
  const retreats = (then, pace) => {          // the same way back
    if (up > 0) return soon(.1, () => home(then, pace)); const back = trail.pop(); if (!back) { afar = false; return home(then, pace); } const [x, y, z] = back; aim = null; flap(1.6);
    if (y > OAK - .01 && z < 0) { afar = false; trail.length = 0; } if (abs(y - STAND[1]) < .02) return runs(x, () => retreats(then, pace)); over(x, y, z, .045, () => { if (y > OAK - .01 && z < 0) { dialing = 0; hang(); walk(HOME, BACK, then, .4); } else retreats(then, pace); });
  };
  // Which stones lead to a key of the page: over his number, and then from row to row; on a wide page along the edge of the list
  const ways = el => {
    const a = desk.getBoundingClientRect(), box_ = who => { const b = who?.getBoundingClientRect(); return b?.width ? {l: b.left - a.left, r: b.right - a.left, t: b.top - a.top, b: b.bottom - a.top} : null; }, spot_ = who => { const told_ = {el: who}; desk.dispatchEvent(new CustomEvent('ledge', {detail: told_})); const b = box_(who); return told_.at || b && [(b.l + b.r) / 2, b.t]; }, own = m * .06;
    const to = spot_(el), way = line(), stones = []; if (!to) return null; const inside = (b, x) => clamp(x, b.l + own * 1.5, b.r - own * 1.5), rows = desk.querySelector('.rows'), list = box_(rows), figure = x => way && {at: [ox + m * way.xs.reduce((best, v) => abs(v * m + ox - x) < abs(best * m + ox - x) ? v : best), oy - m * way.y * FAR / (FAR - .012)]};
    if (el.closest('.rows')) { const b = box_(el), text = box_([...el.children].find(child => child.matches('b, strong, span')) || el); to[0] = clamp((text || b).l + m * .16, b.l + own * 2, b.r - own * 2); to[1] = b.b - 3; }
    if (tall) {
      const above = [...desk.querySelectorAll('.reach .call, .reach .copy, .quick .key')].map(key => ({key, ...box_(key)})).filter(b => b.t && b.t < to[1] - 8 && b.key !== el), first = figure(to[0]); if (first) stones.push(first);
      for (const t of [...new Set(above.map(b => Math.round(b.t)))].sort((p, q) => p - q)) { const row = above.filter(b => Math.round(b.t) === t).sort((p, q) => abs((p.l + p.r) / 2 - to[0]) - abs((q.l + q.r) / 2 - to[0]))[0]; stones.push({at: [inside(row, to[0]), row.t], on: row.key}); }
      if (el.closest('.rows') && list) { const shelf = [...desk.querySelectorAll('.shelf a')].map(link => spot_(link)).filter(Boolean).sort((p, q) => abs(p[0] - to[0]) - abs(q[0] - to[0]))[0]; if (shelf) stones.push({at: shelf}); stones.push({at: [inside(list, to[0]), list.t]}); }
    } else if (el.closest('.rows, .shelf') && list) { const first = figure(1e5); if (first) stones.push(first); stones.push({at: [list.l + own * 2, list.t]}); if (to[0] - list.l > m * .3) stones.push({at: [clamp(to[0] - (el.closest('.shelf') ? m * .12 : 0), list.l + own * 2, list.r - own * 2), list.t]}); }
    else { const first = figure(to[0]); if (first) stones.push(first); if (el.closest('.quick')) { const call = box_(desk.querySelector(to[0] < box_(desk.querySelector('.call')).r ? '.call' : '.reach .copy')); stones.push({at: [inside(call, to[0]), call.t]}); } }
    stones.push({at: to, on: el}); return stones;
  };
  // Put down somewhere else, it walks home.
  const trot = () => { if (held) return; if (up > 0) return soon(.2, trot); aim = null; home(() => { glad.to = 1; jump(.55); soon(1.0, () => { glad.to = 0; }); next(1.2); }, .30); };
  const doze = () => { asleep = true; rest(); aim = [STAND[0] + .1, STAND[1] - .2, .5]; bow.to = .30; open.to = .02; spark.to = 0; for (let i = 0; i < 4; i++) soon(.9 + i * 1.15, () => puff('z')); };      // nobody there for a while: it nods off, and nothing is drawn any more
  const rouse = () => { seen = clock(); heard_ = true; if (napping) { napping = asleep = false; forget(); rest(); bow.to = tilt.to = 0; open.to = 1; squash.v = -.8; cap.to = off ? 1 : 0; return; } if (!asleep) return; asleep = false; aim = null; bow.to = 0; open.to = 1; squash.v = -.8; forget(); soon(.7, () => acts.stretch()); };
  // While he is off it sleeps, and says so: seated on the edge, with its nightcap on, until somebody wakes it. Whoever only passes by has it blink with one eye.
  const snore = () => { if (!napping || asleep) return; puff('z'); squash.v += .22; if (random() < .18) { bow.v -= 2.6; soon(.4, () => { tilt.to = -tilt.to; }); } if (clock() - seen > 110) { asleep = true; return; } soon(2.4 + random() * .7, snore); };
  const nods = () => { if (STAND[2] < -.07) return walk(HOME, -.050, nods, .16); const again = napping; napping = true; seen = clock(); glad.to = 0; feel('sleep'); seat.to = 1; bow.to = .40; tilt.to = .10; aim = [STAND[0] + .08, STAND[1] - .1, .5]; stretch(arms, .60, .42, 1.95); if (!again) soon(.8, snore); wake(); };
  const peeks = () => { if (clock() - startled < 5) return; startled = clock(); shape = 0; open.to = .55; wink.to = 0; feel('tired'); nod.v -= 1.2; aim = null; soon(1.5, () => { if (napping) nods(); }); wake(); };
  const startles = () => {                    // woken up
    rouse(); utter('woke'); aim = null; feel('wow'); puff('!'); jump(.90); soon(.75, () => { feel('tired'); stretch([arms[1]], 1.55, 1.50, 1.30, 'fist'); }); for (let i = 0; i < 5; i++) soon(.95 + i * .15, () => { arms[1][1].to = i % 2 ? 1.55 : 1.20; }); soon(1.8, () => { point(false); feel(); glad.to = 1; wave = 1.3; });
    soon(3.2, () => { glad.to = 0; if (off) tells(); else home(() => next()); }); wake();
  };
  const tells = () => { const key = desk.querySelector('.quick .key'); if (!key) return home(() => next()); aim = middle(key); say('chat'); point(true); calls(); soon(2.4, () => { rest(); next(3); }); };      // he is off: better write to him
  const calls = () => { const detail = {}; desk.dispatchEvent(new CustomEvent('calls', {detail})); return middle(detail.el || desk.querySelector('.call')); };      // look, here one reaches him: the page shows which key that is
  const utter = what => { if (heard_) desk.dispatchEvent(new CustomEvent('utter', {detail: what})); }, sounds = what => { if (heard_) desk.dispatchEvent(new CustomEvent('noise', {detail: what})); };      // something it says while it is busy, and the noise it makes: only for whoever has just had to do with it, never by itself
  const number = () => middle(desk.querySelector('.number')), places = () => middle(desk.querySelector('.shelf')), next = (after = 0) => soon(after + .4 + random() * 1.1, live);
  // What he works on: it looks at the two words, one after the other, and its face shows a seedling, for which it stretches, and then a heartbeat, which goes through it
  const works = () => {
    const [farm, health] = ['.farm', '.health'].map(word => [...desk.querySelectorAll(word)].map(middle).find(Boolean)); if (!farm || !health) return false;
    aim = farm; say('sprout'); soon(.5, () => { projects('leaf'); }); soon(1.0, () => { aim = beside(); shown_at(); squash.v += 1.2; }); soon(2.7, () => { point(false); aim = health; say('pulse'); projects('heart'); }); soon(3.4, () => { aim = beside(); shown_at(); }); for (const at of [3.05, 3.25, 4.05, 4.25]) soon(at, () => { squash.v += .9; }); soon(5.3, () => { rest(); lab?.closes(); }); return true;
  };
  // His projects on a screen of light beside it; it points at them
  const PROJECTS = {leaf: ['Lá sầu riêng', 'Durian leaf'], bees: ['Tiếng ong', 'Bee sounds'], heart: ['Khám đột quỵ', 'Stroke check']}, beside = () => [STAND[0] + .36, STAND[1] + .16, .34], shown_at = () => stretch([arms[1]], 1.42, .10, .85, 'one');
  const projects = what => { if (!lab) return; const wide_ = tall ? .29 : .27, high = wide_ * .72; sounds('open'); lab.opens(false, what, PROJECTS[what][+(document.documentElement.lang === 'en')], () => [STAND[0] + .150 + wide_ / 2, STAND[1] + (tall ? .125 : .130), .035], wide_, high); };
  // Its hands speak along with it: an open hand to one side or the other, both of them, a hand on its heart, one that counts; and it nods, and tilts its head
  const GESTURES = [[[1.05, .55, .95], 0], [0, [1.05, .55, .95]], [[1.10, .45, .80], [1.10, .45, .80]], [0, [.72, 1.25, 1.45]], [[1.85, .95, .75, 'one'], 0], [0, [1.85, .95, .75, 'one']], [[.85, .95, 1.30], [.85, .95, 1.30]], [0, 0]]; let gesture = -1, counted = 0;      // counted: until when its hand has something to show
  /* What its hands say along with a word (does): how one arm is held and what its fingers do, then the other, how far its head leans, and what its face does.
     It lays a hand on its chest, shrugs, thanks with both hands, hushes, hides a cheek, claps, wags a finger, and shows with thumb and little finger that one should call. */
  const CHEEK = [1.35, 1.65, 1.45, 'flat'], CLASP = [1.10, .84, 2.20, 'hold'], OPEN = [1.25, .45, .55, 'cup'], HIGH = [2.35, .20, .20], CALL = [1.20, 1.65, .80, 'call'];
  const MIME = {me: [0, [.70, 1.0, 2.18, 'flat'], -.05], shrug: [OPEN, OPEN, .15, 'lost'], pray: [CLASP, CLASP, 0, 'laugh'], tie: [CLASP, CLASP, 0], shh: [0, [1.22, 1.62, 1.94, 'one'], -.10], cheek: [0, CHEEK, -.12, 'shy'], fright: [CHEEK, CHEEK, 0, 'wow'], belly: [0, [.55, .95, 2.10, 'flat'], 0], short: [0, [.55, .10, .75, 'flat'], 0, 'shy'], little: [0, [1.30, 1.50, .95, 'little'], 0, 'shy'], no: [0, [1.30, 1.50, .95, 'one'], 0], think: [0, [1.45, 1.60, 1.55, 'hold'], .08, 'think'], ear: [0, [1.95, 1.0, .62, 'cup'], -.16, 'wow'], cheer: [HIGH, HIGH, 0, 'laugh'], love: [0, [1.40, 1.35, .80, 'heart'], .10, 'love'], callme: [0, CALL, -.08, 'laugh'], clap: [[1.0, .78, 1.74, 'flat'], [1.0, .78, 1.74, 'flat'], 0, 'laugh']};
  const mimes = what => {
    const [one, other, over_, how] = MIME[what], [x, y] = STAND; counted = clock() + 1.5; const at_ = aim = {think: [x + .22, y + .62, .45], short: [x + .34, y - .10, .34], shh: [x + .36, y + .20, .70], tie: [x, y + .13, .34]}[what] || null; if (at_) soon(1.4, () => { if (aim === at_) aim = null; });
    if (one) stretch([arms[0]], ...one); if (other) stretch([arms[1]], ...other); tilt.to = over_; nod.v += .7; if (how) feel(how, 1.45); if (what === 'pray') { bow.to = .55; soon(.85, () => { bow.to = 0; }); } else if (what === 'cheer') { if (!(up > 0)) jump(.42); } else if (what === 'love') { const [x, y, z] = hand_(1); soon(.25, () => puff('heart', 2, seen_([x, y + .05, z]))); }
    else if (what === 'clap') for (let i = 0; i < 7; i++) soon(.16 + i * .15, () => stretch(arms, 1.08, .82, i % 2 ? 1.74 : 2.20, 'flat')); else if (what === 'no') for (let i = 0; i < 6; i++) soon(.20 + i * .17, () => { arms[1][2].to = i % 2 ? .95 : .45; }); else if (what === 'callme') for (let i = 0; i < 4; i++) soon(.35 + i * .16, () => { arms[1][0].v += i % 2 ? 5 : -5; });
  };
  const phones = () => { point(true); stretch([arms[1]], ...CALL); };      // that number: call it
  const gestures = () => {
    if (!meter) return; if (clock() > counted && !aim && !held && !(up > 0) && !out() && wave <= 0 && !goal) { let i = gesture; while (i === gesture) i = floor(random() * GESTURES.length); gesture = i; GESTURES[i].forEach((how, k) => stretch([arms[k]], ...(how || [.34, -.08, .30]))); if (random() < .55) nod.v += 1.0 + random(); tilt.to = (random() - .5) * .24; lean.to = (random() - .5) * .07; hip.v += (random() - .5) * 2.2; }
    soon(.55 + random() * .80, gestures);
  };
  // What comes out of its head: hearts, stars, notes, a drop of sweat, a word. They are little pictures of the page, that rise and are gone.
  const BITS = {heart: SIGNS.heart, chat: SIGNS.chat, star: 'M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.8L2.2 9.3l6.9-.8z', note: 'M9 17.6V4.9l11.4-2.3v12.6a3.6 3.6 0 1 1-2.2-3.3V7.5L11.2 9v10.1A3.6 3.6 0 1 1 9 15.8z', drop: 'M12 2.6c3.4 4.6 6 8 6 11.6a6 6 0 0 1-12 0c0-3.6 2.6-7 6-11.6z', bulb: 'M12 2.4a7 7 0 0 0-4.2 12.6c.8.7 1.2 1.4 1.2 2.4h6c0-1 .4-1.7 1.2-2.4A7 7 0 0 0 12 2.4zM9.4 18.8h5.2v1.1a2.6 2.6 0 0 1-5.2 0z'};
  function puff(what, many = 1, where) {
    for (let i = 0; i < many; i++) soon(i * .13, () => {
      const bit = document.createElement('i'), q = (FAR - STAND[2]) / FAR, side = many > 1 ? (i + .5) / many * 2 - 1 : what === 'drop' || what === 'z' ? .8 : random() < .5 ? -.35 : .35; const chip = !BITS[what] && /\p{L}{2}|:/u.test(what); bit.className = 'puff ' + (BITS[what] ? what : chip ? 'chip' : 'sign'); if (BITS[what]) bit.innerHTML = `<svg viewBox="0 0 24 24"><path d="${BITS[what]}"/></svg>`; else bit.textContent = what;
      bit.style.cssText = `left:${(ox + m * (eye[0] * (q - 1) + STAND[0] + side * .085) / q).toFixed(1)}px;top:${(oy - m * (eyed() * (q - 1) + STAND[1] + up + (BITS[what] || what.length < 2 ? .345 : .415)) / q).toFixed(1)}px;--dx:${(side * .075 + (random() - .5) * .03).toFixed(3)};--r:${(side * 16).toFixed(0)}deg`; if (where) Object.assign(bit.style, {left: where[0] + 'px', top: where[1] + 'px'}); bit.addEventListener('animationend', () => bit.remove()); desk.append(bit);
      if (chip) { const at_ = parseFloat(bit.style.left), half = bit.offsetWidth / 2, x = clamp(at_, half + 8, desk.clientWidth - half - 8); bit.style.left = x + 'px'; bit.style.setProperty('--tail', clamp(at_ - x, 16 - half, half - 16).toFixed(1) + 'px'); }      // words stand on a little board, whole and readable whatever is behind them
    });
  }
  const hum = long => { for (let t = .2; t < long; t += .55) soon(t, () => puff('note')); }, shakes = () => { for (let i = 0; i < 5; i++) soon(i * .15, () => { yaw.v += i % 2 ? 8 : -8; }); };      // it hums a tune; it shakes its head
  /* A paper plane, that flies over the page: from its hand up, once round, and down to the key with which one writes to him. */
  const hand_ = i => { const [a, b, c] = arms[i].map(s => s.x), h = b / 2, r = LONG * (abs(h) < .001 ? 1 : sin(h) / h), u = r * sin(a + h) + .024 * sin(a + b), way_ = i ? 1 : -1; return [STAND[0] + way_ * (.0665 + cos(c) * u), STAND[1] + up + .149 - r * cos(a + h) - .024 * cos(a + b), STAND[2] + sin(c) * u]; };      // where its hand is
  const folds = key => { const el = document.createElement('i'); el.className = 'plane'; el.innerHTML = '<svg viewBox="0 0 40 26"><path d="M1 2.5 39.4 12.6 14.6 15.4z" fill="#fff"/><path d="M1 2.5 14.6 15.4 12.4 24.6z" fill="#c3cde2"/><path d="M12.4 24.6 14.6 15.4 39.4 12.6 19.6 18.6z" fill="#e4e9f4"/></svg>'; desk.append(el); flight = {el, key, p: null, t: 0, big: 0, at: [0, 0]}; };
  const soars = () => {
    const f = flight, a = desk.getBoundingClientRect(), b = f.key.getBoundingClientRect(), [x0, y0] = f.at, x1 = b.left + b.width / 2 - a.left, y1 = b.top + b.height * .40 - a.top;
    f.p = [[x0 - .02 * m, y0 + .01 * m], [x0, y0], [x0 + .22 * m, y0 - .17 * m], [x0 + .50 * m, y0 - .24 * m], [x0 + .68 * m, y0 - .08 * m], [x0 + .52 * m, y0 + .07 * m], [x0 + .37 * m, y0 - .07 * m], [x0 + .55 * m, y0 - .20 * m], [x0 + .84 * m, y0 + .06 * m], [x0 + .66 * m, (y0 + y1) / 2], [x1 + .16 * m, y1 - .10 * m], [x1, y1], [x1 - .10 * m, y1 + .04 * m]]; f.end = [x1, y1];
  };
  function soar(dt) {
    const f = flight; f.big = min(1, f.big + dt * 5); if (!f.p) { const [x, y, z] = hand_(0), q = (FAR - z) / FAR; f.at = [ox + m * (eye[0] * (q - 1) + x) / q, oy - m * (eye[1] * (q - 1) + y) / q]; f.el.style.transform = `translate(${f.at.map(v => v.toFixed(1) + 'px')}) rotate(-.30rad) scale(${f.big.toFixed(3)})`; return; }      // still in its hand
    f.t += dt / 2.7; const n = f.p.length - 3, spline = u => { u = clamp(u, 0, 1) * n; const i = min(n - 1, floor(u)), t = u - i, [a, b, c, d] = f.p.slice(i, i + 4); return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); }, e = f.t < 1 ? f.t * (.55 + .45 * f.t) : 1, [x, y] = spline(e), [x2, y2] = spline(min(1, e + .004)), [x3, y3] = e < .996 ? [x2, y2] : [f.p.at(-1)[0], f.p.at(-1)[1]], turn_ = atan2(y3 - y, x3 - x);
    f.at = [x, y]; f.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${turn_.toFixed(3)}rad) scale(${(1 - .55 * clamp((f.t - .86) / .14)).toFixed(3)},${((.72 + .28 * cos(e * 9)) * (1 - .55 * clamp((f.t - .86) / .14)) * (cos(turn_) < -.15 ? -1 : 1)).toFixed(3)})`; if (f.t < 1) return;
    f.el.remove(); flight = null; desk.dispatchEvent(new CustomEvent('landed', {detail: f.key})); f.then?.(f.end);
  }
  /* Soap bubbles. They drift up along the wall and burst after a while, or when somebody touches them. */
  const soap = []; let wand = null, blows_ = 1;      // blows_: with which hand, and so to which side: where there is room for them
  const burst = b => { const at = soap.indexOf(b); if (at < 0) return; soap.splice(at, 1); b.el.classList.add('burst'); setTimeout(() => b.el.remove(), 240); };
  const blown = (r, long, u) => {
    const way_ = blows_ ? 1 : -1, [x, y, z] = hand_(blows_), el = document.createElement('button'), b = {el, r, long, x: x + way_ * r * .6, y: y + .052, z: z + .02, u: u * way_, v: .01 + random() * .04, t: 0, own: random() * 9}; el.className = 'soap'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'; desk.append(el); soap.push(b);
    hear(el, 'pointerdown', event => { event.stopPropagation(); if (soap.indexOf(b) < 0) return; burst(b); if (finger || event.pointerType === 'touch') navigator.vibrate?.(8); if (held || up > 0 || out() || meter) return; aim = [b.x, b.y, b.z + .2]; feel('laugh', 1.2); jump(.62); wake(); });
  };
  const floats = dt => {
    if (wand) { const [x, y, z] = hand_(blows_), q = (FAR - z) / FAR; wand.style.transform = `translate(${(ox + m * (eye[0] * (q - 1) + x) / q).toFixed(1)}px,${(oy - m * (eye[1] * (q - 1) + y) / q).toFixed(1)}px)`; }
    for (const b of [...soap]) {
      b.t += dt; b.u += (.035 + .055 * sin(b.t * 1.5 + b.own) - b.u) * min(1, dt * 1.3); b.v += (.105 + .035 * sin(b.t * 2.1 + b.own * 2) - b.v) * min(1, dt * 1.5); b.x += b.u * dt; b.y += b.v * dt; if (b.t > b.long) { burst(b); continue; }
      const q = (FAR - b.z) / FAR, k = b.r / .10 * min(1, .12 + b.t * 2.6), soft = .05 * sin(b.t * 5.2 + b.own) * Math.exp(-b.t * .5); b.el.style.transform = `translate(${(ox + m * (eye[0] * (q - 1) + b.x) / q).toFixed(1)}px,${(oy - m * (eye[1] * (q - 1) + b.y) / q).toFixed(1)}px) scale(${(k * (1 + soft)).toFixed(3)},${(k * (1 - soft)).toFixed(3)})`;
    }
  };
  /* Paper in all colours, thrown up with both hands: for a new year, for a birthday, for a game that is won. It sways down and comes to lie on the step around it. */
  const HUES = [['#2a68f5', '#1a47b8'], ['#ffb717', '#d08a00'], ['#f2496f', '#bb2a4c'], ['#19b574', '#0d8451'], ['#8ccbff', '#5b9fdb'], ['#ffffff', '#d9dfe8']], scraps = []; let strewn = null, tossed = 0;
  const strews = () => {
    if (!strewn) { strewn = document.createElement('canvas'); strewn.className = 'strewn'; strewn.setAttribute('aria-hidden', 'true'); } strewn.under = false; strewn.style.zIndex = ''; desk.append(strewn);
    const dpr = min(devicePixelRatio || 1, 2), [x0, y0] = seen_([STAND[0] - .80, OAK + .92, BACK]), [x1, y1] = seen_([STAND[0] + .80, OAK - .04, 0]), l = max(0, floor(x0)), t = max(0, floor(y0)), w = min(desk.clientWidth, ceil(x1)) - l, h = ceil(y1) - t; strewn.at = [l, t, dpr]; strewn.width = w * dpr; strewn.height = h * dpr; Object.assign(strewn.style, {left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px'});
    for (let i = 0; i < (lazy ? 36 : 66); i++) { const [x, y, z] = hand_(i % 2), way_ = random() * 2 * PI, s = .3 + random() * .7; scraps.push({x, y: y + .02, z: z + .03, u: cos(way_) * .95 * s + (i % 2 ? .18 : -.18), v: 1.25 + random() * 1.45, w: i % 2 ? .10 + random() * .55 : -.35 + random() * .95, a: random() * 6.3, s: 5 + random() * 8, b: random() * 6.3, r: .0080 + random() * .0055, hue: HUES[i % HUES.length], own: random() * 6.3, t: 0, lies: 0, stays: 2.2 + random() * 2.4}); }
  };
  const settle_ = dt => {
    const [l, t, dpr] = strewn.at, g = strewn.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, strewn.width, strewn.height); const k = Math.exp(-2.4 * dt);
    for (const p of [...scraps]) {
      p.t += dt; if (!p.lies) { p.u *= k; p.w *= k; p.v = (p.v + .46) * k - .46; p.x += (p.u + .17 * sin(p.t * 4.6 + p.own)) * dt; p.y += p.v * dt; p.z = min(-.02, p.z + p.w * dt); p.a += p.s * dt; p.b += .9 * sin(p.t * 3 + p.own) * dt; if (p.x > HOME + .44) p.u = -.05; if (p.y < OAK + .002 && p.v < 0) { p.y = OAK + .002; p.lies = p.t; } }
      const rest_ = p.lies ? p.t - p.lies - p.stays : -1; if (rest_ > .6) { scraps.splice(scraps.indexOf(p), 1); continue; }
      const [x, y] = seen_([p.x, p.y, p.z]), r = p.r * m * FAR / (FAR - p.z) * dpr, turned = cos(p.a), flat = p.lies ? .34 : max(.08, abs(turned)), c = cos(p.b), s = sin(p.b), X = (x - l) * dpr, Y = (y - t) * dpr, at_ = dy => p.lies ? g.setTransform(c, s * flat, -s, c * flat, X, Y + dy) : g.setTransform(c, s, -s * flat, c * flat, X, Y + dy);
      g.globalAlpha = 1 - clamp(rest_ / .6); if (p.lies) { at_(1.2 * dpr); g.fillStyle = 'rgba(62,42,22,.30)'; g.fillRect(-r, -r * .62, 2 * r, 1.24 * r); } at_(0); g.fillStyle = p.hue[turned < 0 && !p.lies ? 1 : 0]; g.fillRect(-r, -r * .62, 2 * r, 1.24 * r);
    }
    if (!scraps.length) { strewn.remove(); strewn = null; } else if (!strewn.under && scraps.every(p => p.lies)) { strewn.under = true; strewn.style.zIndex = 'auto'; canvas.before(strewn); }      // now it is the robot that stands before it
  };
  const tosses = () => {                      // down with both hands, and up they go
    const my = ++tossed; aim = null; feel('star'); squash.to = .10; stretch(arms, .85, .45, .90, 'cup'); soon(.40, () => { squash.to = 0; squash.v = -1.5; stretch(arms, 2.60, .12, .30, 'ten'); arms.forEach(arm => { arm[0].v = 20; }); if (!(up > 0)) jump(.60); }); soon(.52, () => { strews(); sounds('spark'); }); soon(1.1, () => { if (my !== tossed) return; feel('laugh'); aim = [STAND[0], STAND[1] + .8, .2]; }); soon(2.0, () => { if (my === tossed) aim = null; });      // my: until it is to do something else
  };
  // Somebody touches it
  let pats = 0, reading = 0; const calmly = (after, then = .7) => { soon(after, () => { rest(); feel(); tilt.to = 0; }); soon(after + then, live); wake(); };
  const patted = u => { const how = pats++ % 3; utter(how === 1 ? 'pat2' : 'pat1'); squash.v = 2.9; nod.v += 2.6; tilt.to = -u * .15; aim = null; soon(.55, () => { squash.v = -1.1; }); soon(.8, () => { squash.v = 1.3; }); if (how === 1) { feel('love'); puff('heart', 3); } else { glad.to = 1; feel('shy'); puff('heart'); } if (how === 2) soon(.5, () => { for (let i = 0; i < 6; i++) soon(i * .12, () => { hip.v += i % 2 ? 1.3 : -1.3; }); }); calmly(1.7); };
  const tickled = () => { utter('tickle'); feel('laugh'); stretch(arms, .50, 1.10, 2.10); for (let i = 0; i < 12; i++) soon(i * .115, () => { hip.v += i % 2 ? 2.6 : -2.6; squash.v += .9; lean.v += i % 2 ? -1.5 : 1.5; }); soon(.35, () => jump(.55)); soon(.85, () => jump(.60)); soon(1.45, () => { point(false); }); };
  const found = () => { rouse(); forget(); rest(); utter('found'); feel('wow'); puff('!'); jump(.95); soon(.8, () => { feel('laugh'); puff('heart'); }); soon(1.7, () => { feel(); home(() => { feel('shy'); glad.to = 1; calmly(1.2); }, .40); }); wake(); };      // it was hiding, and somebody saw it
  const trodden = () => { utter('foot'); feel('wow'); puff('!'); aim = [STAND[0] + .04, STAND[1] - .1, .25]; jump(.72); soon(.42, () => jump(.60)); soon(.95, () => { aim = null; feel('firm'); shakes(); }); calmly(2.1); };
  const claps = () => { const p = [STAND[0] - .125, STAND[1] + .235, 0]; desk.dispatchEvent(new CustomEvent('knock', {detail: [ox + m * p[0], oy - m * p[1]]})); forget(); rest(); utter('clap'); if (finger) navigator.vibrate?.(12); feel('star'); puff('star', 4); point(false); jump(1.0); soon(.45, () => jump(.8)); soon(1.7, () => { feel(); home(() => next()); }); wake(); };
  const stroked = (x, y) => {                 // a hand that goes to and fro over its head
    const t = clock(), a = touch.getBoundingClientRect(), d = x - rub.x; if (t - rub.at > .6) rub.turns = rub.way = 0; if (abs(d) > 1.5) { if (sign(d) !== rub.way) { rub.way = sign(d); rub.turns++; } rub.x = x; } rub.at = t; if (rub.turns < 4 || (y - a.top) / a.height > .62 || up > 0 || palm || out()) return;
    if (t > purring) { rouse(); forget(); rest(); aim = null; point(false); glad.to = 1; feel('shy'); puff('heart'); const on = () => { if (clock() < purring) { if (random() < .30) puff('heart'); return soon(.3, on); } rest(); feel(); tilt.to = 0; next(.4); }; soon(.6, on); }
    purring = t + .7; tilt.to = -clamp((x - a.left) / a.width * 2 - 1, -1, 1) * .17; squash.v += .10; wake();
  };
  /* Left alone, it does one thing after the other. Each of them says itself when it is over. */
  const acts = {
    works() { if (works()) next(5.5); else live(); },
    him() { aim = HIM; soon(.35, () => { stretch([arms[1]], 1.70, .75, .70); }); for (let i = 0; i < 5; i++) soon(.6 + i * .17, () => { arms[1][1].to = i % 2 ? .75 : .10; }); soon(1.6, () => { point(false); }); soon(2.0, () => { aim = null; }); next(2.1); },      // it waves to him
    number() { aim = number(); lean.to = .09; point(true); desk.dispatchEvent(new Event('number')); soon(1.0, () => { aim = calls(); phones(); }); soon(2.4, rest); next(2.6); },
    places() { aim = places(); stretch([arms[1]], 1.35, .10, .85); fingers(1, 'one'); desk.dispatchEvent(new Event('glance')); soon(.2, () => jump(.60)); soon(1.7, rest); next(1.9); },
    stroll() {                                // forward to the edge and along it, over his number: the figures below answer to its steps
      const [a, b] = roam(EDGE), far = b - a > .22 ? a + random() * .10 : b; walk(HOME, EDGE, () => walk(far, EDGE, () => { aim = number(); bow.to = .42; soon(.5, () => { point(true); }); soon(1.5, () => { rest(); glad.to = 1; jump(.70); }); soon(2.3, () => { glad.to = 0; home(() => next()); }); }), .22, far < HOME);
    },
    pace() {                                  // a few steps to one side and to the other
      const [a, b] = roam(BACK - .06); walk(a, BACK - .06, () => { aim = [STAND[0] - .28, STAND[1] + .60, .25]; tilt.to = -.16; soon(1.2, () => { aim = null; tilt.to = 0; walk(b, BACK + .05, () => { wave = 1.0; soon(1.3, () => home(() => next())); }); }); });
    },
    sit() {                                   // on the edge, as he does, and it dangles its legs
      aim = HIM; soon(.8, () => { aim = null; walk(HOME, -.050, () => {
        seat.to = 1; squash.v = .8; soon(.9, () => { aim = number(); }); soon(2.4, () => { aim = HIM; glad.to = 1; }); soon(3.9, () => { aim = null; tilt.to = .14; }); soon(5.4, () => { tilt.to = -.14; glad.to = 0; feel('love'); puff('heart', 2); }); soon(6.9, () => { feel(); tilt.to = 0; });
        soon(7.4, () => { seat.to = glad.to = 0; jump(.80); }); soon(8.1, () => home(() => next()));
      }); });
    },
    blows() {                                 // soap bubbles; and the last of them it bursts itself
      blows_ = tall ? 1 : 0; walk(HOME, BACK + .04, () => {
        const ring = document.createElement('i'); ring.className = 'wand'; ring.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 22.5v-8.6"/><circle cx="12" cy="8" r="5.8"/></svg>'; const off_ = aim = [STAND[0] + (blows_ ? .60 : -.60), STAND[1] + .30, .28]; stretch([arms[blows_]], 1.66, .95, 1.10, 'fist'); soon(.25, () => { wand = ring; desk.append(ring); }); soon(.55, () => { feel('blow'); squash.to = -.05; aim = off_; });
        for (let i = 0; i < 9; i++) soon(.75 + i * .30, () => { squash.v += .5; blown(.020 + random() * .036, 3.0 + random() * 3.4, .22 + random() * .42); }); soon(3.6, () => { squash.to = -.09; blown(.072, 9, blows_ ? .13 : .03); });
        soon(4.2, () => { wand?.remove(); wand = null; squash.to = 0; point(false); feel('wow'); const big = soap.at(-1), sees = () => { if (soap.includes(big)) { aim = [big.x, big.y, big.z + .1]; soon(.08, sees); } }; if (big?.r !== .072) return; big.own = 4.5; sees();
          soon(.6, () => { if (soap.includes(big)) walk(big.x + .02, BACK + .04, null, .36); }); soon(1.5, () => { if (!soap.includes(big)) return; stretch(arms, 2.5, .10, .10); reach = .2; fit(); jump(1.30); soon(.10, () => { drift = clamp((big.x - STAND[0]) * 1.9, -.45, .45); }); until(() => STAND[1] + up > big.y - big.r - .37 && up > .02, () => { if (soap.includes(big)) burst(big); puff('star', 3); feel('laugh'); }, .45); }); });
        soon(7.0, () => { rest(); feel(); }); soon(7.4, () => home(() => next()));
      });
    },
    selfies() {                               // a picture of the two of them
      const flash = () => { const [x, y, z] = hand_(0), q = (FAR - z) / FAR, el = document.createElement('i'); el.className = 'flash'; Object.assign(el.style, {left: ox + m * (eye[0] * (q - 1) + x) / q + 'px', top: oy - m * (eye[1] * (q - 1) + y + .02) / q + 'px'}); el.addEventListener('animationend', () => el.remove()); desk.append(el); squash.v += .8; };
      walk(near_(.14), EDGE - .09, () => {
        aim = HIM; posing = true; hang(); soon(.5, () => { camera.to = 1; stretch([arms[0]], 2.22, -.05, .50, 'hold'); }); soon(.9, () => { const [x, y, z] = hand_(0); aim = [x - .02, y + .14, z + .32]; glad.to = 1; tilt.to = .15; stretch([arms[1]], 1.30, 1.50, .95, 'two'); puff(document.documentElement.lang === 'en' ? 'Say cheese!' : 'Cười lên nào!'); });
        soon(2.2, () => { wink.to = 1; }); soon(2.35, flash); soon(2.75, () => { wink.to = 0; feel('laugh'); stretch([arms[1]], 2.50, .20, .20); jump(.55); }); soon(3.55, flash);
        soon(4.1, () => { feel(); tilt.to = 0; point(false); stretch([arms[0]], 1.25, .85, 1.35, 'hold'); aim = [STAND[0] - .06, STAND[1] + .16, STAND[2] + .20]; }); soon(4.9, () => { feel('love'); puff('heart', 3); }); soon(5.9, () => { camera.to = 0; rest(); feel(); posing = false; hang(); }); soon(6.2, () => home(() => next()));
      });
    },
    pops() {                                  // it dances: sixteen beats, half a second each, with lights. Asked for, with music where that may be heard: the page plays it, and says when it begins
      const me = raving = {}, L = [arms[0]], R = [arms[1]], detail = {}; aim = null; feel('cool'); stretch(arms, 1.45, 1.45, .95, 'hold'); soon(.20, () => { shades.to = 1; }); soon(.45, () => stretch(arms, .45, .30, 1.60, 'fist'));
      const goes = () => {
        const on = (i, act) => soon(i * .5 + .03, act), side = (s, how = .15) => { tilt.to = s * how; hip.v += s * 5; squash.v += 1.5; }; if (lab) { screen(true, 'eq'); screen(false, 'eq'); }
        for (let i = 0; i < 4; i++) { on(i, () => { side(i % 2 ? 1 : -1); stretch(arms, 1.08, .82, 1.74, 'flat'); }); on(i + .38, () => { stretch(arms, 1.08, .82, 2.20, 'flat'); squash.v -= .8; }); }      // it claps, from one foot to the other
        [[1.45, 1.50, .10, 1.75, -1.60, .10, -1], [1.75, -1.60, .10, 1.45, 1.50, .10, 1], [1.55, 0, 1.45, .30, -.12, .25, -1], [.30, -.12, .25, 1.55, 0, 1.45, 1]].forEach(([a, b, c, d, e, f, s], i) => on(4 + i, () => { stretch(L, a, b, c); stretch(R, d, e, f); side(s, .18); aim = [STAND[0] + s * 1.6, STAND[1] + .30, .9]; }));      // from pose to pose
        on(8, () => { aim = null; dancing = true; feel('laugh'); walk(HOME - .09, BACK + .03, null, .34); }); on(10, () => walk(HOME + .05, BACK + .03, null, .34)); on(11.8, () => walk(HOME, BACK, null, .4)); for (let i = 8; i < 12; i++) on(i, () => { stretch(i % 2 ? L : R, 2.60, .10, .10, 'one'); stretch(i % 2 ? R : L, .45, .55, 1.70, 'fist'); side(i % 2 ? 1 : -1); });      // up to the ceiling, one hand and the other
        on(12, () => { dancing = false; stretch(arms, 1.50, 1.45, .10); whirl = 1; jump(.8); }); on(13.4, () => { stretch(arms, .55, .60, 1.90, 'fist'); squash.to = .10; bow.to = .25; }); on(14, () => { squash.to = bow.to = 0; tilt.to = 0; feel('wow'); reach = .24; fit(); jump(1.75); flip = 1; stretch(arms, 1.2, .3, .3); });
        on(16, () => { feel('star'); stretch(arms, 2.30, .35, .10); squash.v += 2; strews(); puff('star', 4); }); on(18.4, () => { lab?.closes(); shades.to = 0; rest(); feel('laugh'); }); on(19, () => { raving = null; aim = number(); phones(); say('phone'); }); on(22.4, () => { rest(); feel(); }); on(23, () => next());
      };
      detail.go = () => { if (raving !== me) return; detail.go = () => {}; if (tag !== 'rave') quits('rave'); goes(); }; if (asked) desk.dispatchEvent(new CustomEvent('music', {detail})); if (detail.wait) { const kept = tag; tag = 'rave'; soon(1.4, () => detail.go()); tag = kept; } else soon(.6, () => detail.go());
    },
    dance() { aim = null; glad.to = 1; dancing = true; hum(3.4); soon(3.6, () => { dancing = false; jump(.75); }); soon(4.3, () => { glad.to = 0; }); next(4.4); },
    stretch() { open.to = .02; squash.to = -.11; stretch(arms, 2.72, .12, .10); soon(1.0, () => { squash.to = 0; point(false); open.to = 1; feel('wow', .8); shiver = 1; }); next(1.9); },
    wonder() {                                // something up there: it scratches its head
      const side = random() < .5 ? -1 : 1; aim = [STAND[0] + side * (.25 + random() * .3), STAND[1] + .55 + random() * .4, .55]; tilt.to = .20 * side; open.to = 1.16;
      feel('think'); soon(1.1, () => { tilt.to = -.20 * side; puff('?'); stretch([arms[side > 0 ? 1 : 0]], 2.05, 1.05, .40); }); for (let i = 0; i < 4; i++) soon(1.4 + i * .16, () => { arms[side > 0 ? 1 : 0][1].to = i % 2 ? 1.05 : .75; }); soon(2.4, () => { tilt.to = 0; open.to = 1; rest(); feel(); }); next(2.5);
    },
    teeters() {                               // too near the edge: it waves its arms about, and only just keeps its balance
      const [a, b] = roam(EDGE); walk(clamp(HOME - .15, a, b), -.088, () => {
        aim = number(); soon(.4, () => { feel('wow'); puff('!'); aim = null; }); for (let i = 0; i < 7; i++) soon(.4 + i * .20, () => { bow.to = i % 2 ? -.22 : .78; bow.v += i % 2 ? -2.5 : 2.5; lean.to = i % 2 ? .10 : -.10; }); for (let i = 0; i < 13; i++) soon(.4 + i * .11, () => { arms.forEach(([a, b, c], k) => { const w = i * 1.25 + k * 1.6; a.to = 1.6 + .95 * sin(w); b.to = .2; c.to = .35 + .8 * cos(w); }); });
        soon(1.85, () => { bow.to = lean.to = 0; point(false); over(STAND[0], OAK, -.20, .055, () => { feel('tired'); puff('drop'); }); }); soon(2.5, () => { stretch([arms[1]], 1.60, 1.45, 1.20, 'hold'); }); soon(3.0, () => { arms[1][1].to = 1.05; }); soon(3.6, () => { rest(); feel(); home(() => next()); });
      }, .26);
    },
    like() {                                  // it looks at how he sits, sits down just so, and is rather pleased with itself
      aim = HIM; feel('think'); soon(1.1, () => { aim = null; feel(); walk(HOME + .02, -.050, () => {
        const so = () => { aim = [STAND[0] - .55, STAND[1] + .34, .30]; }; seat.to = 1; squash.v = .8; soon(.7, () => { stretch(arms, .82, .05, 2.42); so(); }); soon(2.4, () => { aim = HIM; }); soon(3.2, so); soon(4.4, () => { aim = null; glad.to = 1; feel('shy'); good(); }); soon(5.0, () => { wink.to = 1; }); soon(5.35, () => { wink.to = 0; });
        soon(6.0, () => { rest(); feel(); seat.to = 0; jump(.80); }); soon(6.7, () => home(() => next()));
      }); });
    },
    five() {                                  // it holds out its palm: will anybody clap it?
      walk(HOME, -.070, () => { aim = null; palm = true; glad.to = 1; tilt.to = -.10; stretch([arms[0]], 2.30, -.10, .80); puff(document.documentElement.lang === 'en' ? 'High five!' : 'Đập tay!'); for (let i = 0; i < 4; i++) soon(1.0 + i * .5, () => { arms[0][0].v += i % 2 ? 2.2 : -2.2; });
        soon(3.8, () => { palm = false; point(false); glad.to = tilt.to = 0; aim = [STAND[0] - .1, STAND[1], .3]; feel('sad'); }); soon(5.0, () => { rest(); feel(); home(() => next()); }); }, .24);
    },
    thinks() {                                // it has an idea
      aim = [STAND[0] + .22, STAND[1] + .62, .45]; feel('think'); stretch([arms[1]], 1.45, 1.60, 1.55, 'hold'); for (let i = 0; i < 3; i++) soon(.4 + i * .5, () => puff('…')); soon(2.1, () => { aim = null; feel('star'); puff('bulb'); stretch(arms, 2.2, .15, .15); fingers(1, 'one'); jump(.95); }); soon(3.1, () => { rest(); feel(); }); next(3.3);
    },
    codes() { walk(HOME, -.050, () => { seat.to = 1; squash.v = .8; soon(.7, () => { lap.to = 1; stretch(arms, .50, .30, 1.95); }); soon(1.1, () => labours()); }); },      // it sits down on the edge with its computer, and works
    writes() {                                // a letter, for whoever has asked for one: it sits down and writes it on a screen of light
      const {length} = letter, ends = 1.0 + length * .30; walk(HOME, -.050, () => {
        seat.to = 1; squash.v = .8; soon(.40, () => { lap.to = 1; typing = true; feel('keen'); aim = [STAND[0], STAND[1] + .13, .16]; stretch(arms, .50, .30, 1.95); if (!lab) return; screen(true, 'code', document.documentElement.lang === 'en' ? 'To Khánh' : 'Gửi Khánh').classList.add('fast'); letter.forEach((row, i) => soon(.12 + i * .30, () => lab.writes(true, row, 'plain'))); });
        soon(ends, () => { typing = false; feel('star'); aim = null; puff('star', 3); good(); }); soon(ends + .7, () => { const done = written; written = null; done?.(); }); soon(ends + 1.6, () => { lab?.closes(); lap.to = 0; rest(); feel(); soon(.4, () => { seat.to = 0; jump(.80); }); soon(1.1, () => home(() => next())); });
      }, .6);
    },
    builds() {                                // with a plan in light before it, it puts together a small one of its own kind, writes a program for it, and sends it to work
      if (!lab || lazy && !asked) return acts.codes(); const en = document.documentElement.lang === 'en', T = (vi, other) => en ? other : vi, {kid, plan, tool} = lab, keys_ = [STAND[0], STAND[1] + .13, .16];
      walk(HOME, -.050, () => {
        absorbed = true; const site = [STAND[0] - .222, OAK, -.088], here_ = [site[0] - .02, OAK + .07, .24],      // as on a stage: it looks at the little one, and one still sees its face
          types = () => { typing = true; feel('keen'); aim = [STAND[0], STAND[1] + .13, .16]; stretch(arms, .50, .30, 1.95); }; let t = 0; const then = (long, act) => soon(t += long, act);
        seat.to = 1; squash.v = .8; lab.begins(site); plan.at = () => [STAND[0] + .130 + (tall ? .235 : .225) / 2, STAND[1] + (tall ? .085 : .095), .040];
        then(.5, () => { aim = null; feel('star'); puff('bulb'); stretch(arms, 1.9, .2, .3); utter('build'); });
        then(1.0, () => { lap.to = 1; types(); });
        then(.7, () => { typing = false; screen(false, 'plan', T('robot con', 'little one')); plan.on = true; plan.apart.x = plan.apart.to = 1; plan.show.to = 1; aim = [STAND[0] + .28, STAND[1] + .18, .36]; feel('think'); });      // the plan comes up,
        then(.9, () => { stretch([arms[1]], 1.42, .10, .85, 'one'); }); then(.35, () => { arms[1][2].v -= 9; plan.fast = 15; lab.turns(false); feel('star', .9); });      // and it turns it round with its hand
        then(1.0, () => { point(false); lap.to = 0; tool.busy = 0; lab.takes(0, 1.15); aim = here_; lean.to = -.10; feel('firm'); });
        [['body', .052], ['legs', .018], ['arms', .066], ['head', .100]].forEach(([part, y], i) => {      // piece by piece: it comes out of the plan, and is screwed on
          then(i ? .55 : .35, () => { lab.parts[part].to = 1; plan.apart.to = 1 - (i + 1) / 4; stretch([arms[0]], 1.02 + .12 * i, .30, .62, 'fist'); hip.v += 1; });
          then(.40, () => { tool.busy = 1; lab.own.squash.v -= .6; lab.sparks([site[0] + .045, OAK + y, site[2] + .03]); nod.v += .8; }); then(.22, () => { lab.sparks([site[0] + .030, OAK + y + .012, site[2] + .04]); lab.own.tilt.v += i % 2 ? 1.2 : -1.2; }); then(.20, () => { tool.busy = 0; });
        });
        then(.35, () => { lab.takes(-1); point(false); lean.to = 0; aim = null; feel('laugh'); glad.to = 1; squash.v = -1; });      // done, it thinks
        then(1.1, () => { glad.to = 0; aim = here_; feel(); }); then(.55, () => { feel('wow'); puff('?!'); utter('bug'); nod.v -= 3; }); then(.8, () => { feel('think'); stretch([arms[1]], 2.10, 1.10, .60, 'hold'); }); for (let i = 0; i < 4; i++) then(.17, () => { arms[1][1].to = i % 2 ? 1.10 : .72; });      // its head is on back to front
        then(.35, () => { stretch([arms[1]], .34, -.08, .30); stretch([arms[0]], 1.42, .25, .72, 'hold'); lean.to = -.10; feel('firm'); }); then(.35, () => { lab.own.back.to = 0; arms[0][2].v += 9; lab.sparks([site[0] + .03, OAK + .085, site[2] + .04]); }); then(.65, () => { feel('tired'); puff('drop'); point(false); lean.to = 0; });
        then(.8, () => { plan.show.to = 0; lab.closes(false); lap.to = 1; types(); utter('program'); }); then(.45, () => { plan.on = false; screen(false, 'code', 'robot_con.py'); });
        for (const [text, how] of [[T('con = Robot()', 'kid = Robot()')], [T("con.hoc('chao')", "kid.learn('hi')")], [T("con.hoc('nhay')", "kid.learn('dance')")], [T('con.chay()', 'kid.start()')], [T('Lỗi: chưa nối pin', 'Error: no power'), 'bad']]) then(.62, () => lab.writes(false, text, how));
        then(.2, () => { typing = false; aim = null; feel('sad'); sounds('wrong'); utter('error'); stretch(arms, 2.30, 1.10, .75); }); for (let i = 0; i < 4; i++) then(.22, () => { yaw.v += i % 2 ? 6 : -6; }); then(.55, () => { feel('star'); puff('bulb'); utter('fixed'); point(false); good(); }); then(.85, types);
        then(.35, () => lab.writes(false, T('con.pin = 100', 'kid.power = 100'))); then(.6, () => lab.writes(false, T('con.chay()', 'kid.start()'))); then(.6, () => { typing = false; feel('firm'); utter('run'); stretch([arms[1]], 2.35, .15, .45, 'one'); lean.to = .05; });
        then(.65, () => { stretch([arms[1]], .55, .30, 1.95, 'one'); arms[1][0].v = -12; squash.v += 1.6; lean.to = 0; lab.writes(false, T('OK, đã chạy', 'OK, running'), 'good'); lab.turns(false); sounds('land'); }); then(.15, () => { lab.wakes(); sounds('power'); aim = here_; feel('wow'); lab.sparks([site[0], OAK + .05, site[2] + .05]); });      // and on it goes
        then(1.6, () => { feel('love'); puff('heart', 4); utter('alive'); stretch(arms, 1.6, .5, .5); squash.v = -1.4; }); then(1.2, () => { kid.aim = null; kid.wave = 1.6; utter('kid1'); if (!tall) puff(T('Chào!', 'Hi!'), 1, seen_([site[0] - .02, OAK + .31, site[2]])); point(false); aim = null; glad.to = 1; });
        then(1.7, () => { lap.to = 0; lab.closes(); glad.to = 0; feel('laugh'); aim = here_; kid.aim = 'him'; }); then(.4, () => { seat.to = 0; jump(.80); }); then(.8, () => home(() => leads(site)));
      });
    },
    naps() {                                  // it yawns, puts on its nightcap, sits down, and sleeps
      aim = null; feel('tired'); utter('sleepy'); soon(.5, () => { feel('yawn'); stretch(arms, 2.45, .15, .10, 'fist'); squash.to = -.09; nod.v -= 2; }); soon(1.9, () => { squash.to = 0; feel('tired'); stretch([arms[0]], .30, -.12, .25); stretch([arms[1]], 1.55, 1.50, 1.30, 'fist'); cap.to = 1; }); for (let i = 0; i < 4; i++) soon(2.2 + i * .16, () => { arms[1][1].to = i % 2 ? 1.55 : 1.20; });
      soon(3.0, () => { point(false); walk(HOME, -.050, () => { seat.to = 1; squash.v = .8; soon(.8, nods); }, .16); });
    },
    rings() {                                 // its telephone rings: it is for him
      feel('wow'); shiver = .8; puff('note'); soon(.5, () => { feel(); phone.to = 1; stretch([arms[1]], 1.95, 1.0, .62, 'hold'); tilt.to = -.10; aim = [STAND[0] + .3, STAND[1] + .3, .5]; }); soon(1.1, () => { feel('chat'); for (let i = 0; i < 9; i++) soon(i * .15, () => { face[5].to = i % 2 ? .1 : .4 + random() * .7; }); }); soon(2.6, () => { feel(); nod.v += 2; }); soon(3.0, () => { aim = HIM; glad.to = 1; tilt.to = 0; stretch([arms[1]], 1.45, .15, .45, 'hold'); puff(document.documentElement.lang === 'en' ? 'For you!' : 'Anh Khánh ơi!'); });
      soon(4.9, () => { phone.to = 0; rest(); aim = calls(); phones(); say('phone'); }); soon(6.4, rest); next(6.6);
    },
    plays() {                                 // a ball comes rolling in: it stops it with its foot, plays it up onto its head a few times, and sends it off his shoe
      const z = BACK + .015; Object.assign(ball, {to: 1, on: .01, z, y: OAK + ROUND, v: 0, w: 0, falls: 0, heads: 0, off: false, by: null}); ball.x = edge(); ball.u = .26 + .85 * max(0, STAND[0] - .11 - ball.x); grab.style.pointerEvents = ''; desk.append(grab); count_ = 0; eyeing = true; feel('wow');
      until(() => ball.x > STAND[0] - .115, () => { ball.u = 0; squash.v = 1; feet[0].tip = -.35; feel('laugh'); soon(.7, () => { if (ball.by || !ball.on) return; hip.v -= 2; feet[0].tip = -.6; const t = .49; ball.heads = 5; ball.v = 2.55; ball.u = (STAND[0] - ball.x) / t; ball.w = (STAND[2] - ball.z) / t; stretch(arms, 1.25, .25, .30); feel('firm'); soon(1.2, () => { if (ball.heads === 5 && !ball.by) { ball.heads = 0; point(false); feel('laugh'); soon(1.0, away_); } }); }); });      // missed: then it just sends it off
    },
    mails() {                                 // it folds a paper plane and sends it to the key with which one writes to him
      const key = desk.querySelector('.quick .key'), b = key?.getBoundingClientRect(); if (!b || b.top < 0 || b.bottom > innerHeight || flight) return live();
      feel('keen'); aim = [STAND[0], STAND[1] + .10, STAND[2] + .4]; stretch(arms, .55, .75, 2.05); typing = true; soon(.8, () => folds(key)); soon(1.4, () => { typing = false; point(false); feel(); aim = key ? middle(key) : null; stretch([arms[0]], 2.25, .15, .45, 'hold'); lean.to = .06; }); soon(2.15, () => { if (!flight) return next(); stretch([arms[0]], 1.55, .05, .85); arms[0][0].v = -9; lean.to = -.07; squash.v -= .9; feel('wow'); eyeing = true; soars(); flight.then = at => {
        eyeing = false; aim = middle(key); feel('star'); puff('chat', 1, [at[0], at[1] - 6]); jump(.95); point(false); lean.to = 0; soon(.5, () => jump(.75)); soon(1.7, () => { rest(); feel(); }); next(1.9); }; });
    },
    rides() {                                 // on its board along the edge, with a leap in the middle
      const left = clamp(max(edge(EDGE) + .17, tall ? -9 : roam(EDGE)[0] + .02), -9, HOME - .06); walk(HOME, EDGE, () => {
        board.to = 1; feel('firm'); soon(.35, () => jump(.75)); soon(.75, () => { riding = true; stretch(arms, 1.20, .15, .15); goal = {x: left, z: EDGE, pace: .60, then: () => {
          feel('star'); soon(.25, () => { goal = {x: HOME + .06, z: EDGE, pace: 1.05, then: () => { feel('wow'); puff('!'); lean.v -= 1.6; soon(.6, () => { riding = false; board.to = 0; feel('laugh'); point(false); lean.to = 0; jump(.95); }); soon(1.5, () => { aim = HIM; puff('star', 2); }); soon(2.6, () => { rest(); feel(); home(() => next()); }); }};
            const half = (left + HOME + .06) / 2; until(() => STAND[0] > half - .10, () => { if (!riding) return; drift = max(.55, vx * .9); reach = .16; fit(); jump(1.35); puff('star', 3); }, 3); }); }}; wake(); });
      }, .30);
    },
    slides() {                                // on its board down onto his number and along it: a leap over each gap, and one with a turn at its end
      if (!line()) return live(); dialing = 1; hang(); walk(HOME - .04, EDGE, () => {
        board.to = 1; feel('firm'); soon(.35, () => jump(.75)); soon(.85, () => {
          if (!(way = line())) { board.to = dialing = 0; hang(); rest(); feel(); return home(() => next()); } const {xs, y} = way, last = xs.length - 1, ends = xs.length === 10 ? [3, 6, 9] : [last]; riding = true; under = 0; stretch(arms, 1.20, .15, .15);
          const along = k => {                // from group to group
            feel('star'); stretch(arms, 1.30, .15, .15); aim = null; goal = {x: xs[ends[k]], z: STAND[2], pace: .95, on: true, then: () => {
              const i = ends[k] + 1; if (i <= last) return over(xs[i], y, .002, .060, () => { under = i; press(xs[i], 1); dip.v = -.25; along(k + 1); }); feel('wow'); soon(.02, () => { whirl = 1; }); over(xs[last], y, .002, .125, () => {
                press(xs[last], 1); dip.v = -.35; riding = false; board.to = lean.to = 0; flap(.75); feel('laugh'); puff('star', 4); soon(.7, () => { feel(); press(0, 0); point(true); say('phone'); aim = middle(desk.querySelector('.call')); desk.dispatchEvent(new Event('number')); }); soon(2.4, () => { rest(); home(() => next()); }); });
            }}; wake();
          };
          goal = {x: max(xs[0] + .05, tall ? HOME - .20 : roam(EDGE)[0]), z: EDGE, pace: .60, then: () => { aim = [xs[0], y, .3]; bow.to = .30; soon(.16, () => { bow.to = 0; onto(0, () => along(0), .070); }); }}; wake();
        });
      }, .30);
    },
    hides() {                                 // it hides behind his legs, looks out, and leaps back into the light
      if (!veiled) return live(); const go_ = (x, z, then, pace = .30, on = false) => { [x, z] = there_(x, z); goal = {x, z, then, pace, on}; wake(); }, deep = -.70;
      aim = null; feel('shy'); squash.to = .06; soon(.5, () => go_(HOME + .02, -.60, () => go_(-.140, deep, () => {
        squash.to = 0; aim = null; feel('firm'); soon(1.0, () => { feel('wow'); go_(-.245, deep, () => { lean.to = .13; soon(.8, () => { lean.to = 0; feel('laugh'); go_(-.135, deep, () => {
          soon(.8, () => { bow.to = .20; go_(-.250, deep, () => { feel('shy'); soon(.35, () => { wink.to = 1; }); soon(.75, () => { wink.to = 0; }); soon(1.0, () => { bow.to = 0; feel(); go_(-.135, deep, () => { soon(.7, () => { feel('star');
            go_(-.42, -.58, () => { puff(document.documentElement.lang === 'en' ? 'Boo!' : 'Ú òa!'); puff('star', 3); stretch(arms, 2.2, .2, .3); jump(1.05); soon(1.2, () => { rest(); feel(); home(() => next()); }); }, .55); }); }); }); }, .30); }); }, .34); }); }, .26); });
      }, .34), .42, true));
    },
    trains() {                                // some gymnastics: one, two, three, four
      aim = null; feel('firm'); for (let i = 0; i < 4; i++) soon(.2 + i * .62, () => { puff(String(i + 1)); stretch(arms, 2.55, .10, .10); jump(.92); soon(.30, () => { stretch(arms, .35, -.10, .20); }); }); soon(2.8, () => { feel('tired'); puff('drop'); stretch([arms[1]], 1.60, 1.45, 1.20, 'hold'); }); soon(3.3, () => { arms[1][1].to = 1.05; }); soon(3.9, () => { rest(); feel(); }); next(4.1);
    },
    yawns() {                                 // late at night
      aim = null; feel('tired'); soon(.6, () => { feel('yawn'); stretch(arms, 2.45, .15, .10, 'fist'); squash.to = -.09; nod.v -= 2; }); soon(2.0, () => { squash.to = 0; point(false); feel('tired'); }); soon(2.9, () => { feel(); shakes(); }); next(3.6);
    },
    flips() { feel('wow'); squash.to = .10; reach = .24; fit(); soon(.25, () => { squash.to = 0; jump(1.75); soon(.09, () => { flip = 1; }); stretch(arms, 1.2, .3, .3); }); soon(.95, () => { point(false); feel('star'); puff('star', 3); }); soon(2.0, () => { rest(); feel(); }); next(2.2); },      // head over heels
    hearts() {                                // a heart between its thumb and its finger, for whoever is nice to it
      aim = null; feel('love'); tilt.to = .14; utter('heart'); stretch([arms[1]], 1.40, 1.35, .80, 'heart'); for (let i = 0; i < 4; i++) soon(.42 + i * .34, () => { const [x, y, z] = hand_(1); puff('heart', 1, seen_([x, y + .045, z])); });
      soon(.95, () => { squash.v += 1.2; hip.v += 2; }); soon(2.2, () => { rest(); tilt.to = 0; feel(); }); next(2.6);
    },
    tosses() { tosses(); soon(3.0, () => { rest(); feel(); }); next(3.6); },
    counts() {                                // on its fingers; and after three comes ten
      aim = null; feel('chat'); utter('count'); ['one', 'two', 'three'].forEach((how, i) => soon(.22 + i * .70, () => { stretch([arms[1]], 1.40, 1.35, .80, how); puff(String(i + 1)); squash.v -= .8; nod.v += .8; }));
      soon(2.30, () => { feel('laugh'); stretch(arms, 1.60, 1.05, .70); puff('10!'); jump(.90); }); soon(3.7, () => { rest(); feel(); }); next(4.1);
    },
    ties() {                                  // it puts its tie straight and pulls its jacket down, as one does before meeting somebody
      aim = [STAND[0], STAND[1] + .13, STAND[2] + .34]; feel('chat'); stretch(arms, 1.10, .84, 2.18, 'hold'); for (let i = 0; i < 4; i++) soon(.50 + i * .22, () => { tilt.to = i % 2 ? -.06 : .06; arms[i % 2][1].v += 5; });
      soon(1.45, () => { tilt.to = 0; stretch(arms, .62, .55, 1.95, 'hold'); squash.v -= 1.1; }); soon(1.85, () => { aim = null; stretch(arms, .42, .10, 1.10); squash.v += 1.5; }); soon(2.2, () => { feel('laugh'); utter('tie'); point(false); good(); }); soon(3.7, () => { rest(); feel(); }); next(4.1);
    },
    clocks() {                                // what time is it where he is? A good one to call him
      const at = new Date(Date.now() + 252e5), time = `${at.getUTCHours()}:${String(at.getUTCMinutes()).padStart(2, '0')}`; aim = [STAND[0] + .03, STAND[1] + .12, STAND[2] + .20]; feel('think'); stretch([arms[1]], 1.00, .75, 1.90, 'fist'); soon(.30, () => { stretch([arms[0]], 1.25, .35, 2.20, 'one'); }); for (let i = 0; i < 3; i++) soon(.70 + i * .20, () => { arms[0][0].v += 6; });
      soon(1.0, () => { puff(document.documentElement.lang === 'en' ? `${time} in Da Nang` : time); }); soon(1.9, () => { feel('star', 1.2); utter('late'); aim = calls(); phones(); say('phone'); jump(.60); }); soon(4.1, () => { rest(); feel(); }); next(4.4);
    },
    cool() {                                  // sunglasses on; and it is rather pleased with itself
      aim = null; feel('cool'); stretch(arms, 1.45, 1.45, .95, 'hold'); soon(.20, () => { shades.to = 1; sounds('land'); }); soon(.80, () => { tilt.to = .13; stretch(arms, 1.12, .55, 1.12, 'gun'); squash.v -= 1.3; puff('star', 3); utter('cool'); });
      for (const at of [1.35, 1.75]) soon(at, () => { for (const arm of arms) arm[1].v += 10; squash.v += 1.1; }); soon(2.4, () => { tilt.to = -.11; point(false); good(); }); soon(3.8, () => { shades.to = tilt.to = 0; rest(); feel(); }); next(4.2);
    },
    sips() {                                  // it sits down with an iced coffee. Would one not like to have one with him?
      const en = document.documentElement.lang === 'en'; walk(HOME, -.050, () => {
        const holds_ = () => stretch([arms[1]], .95, 1.05, 1.60, 'hold'), look_ = () => { aim = [STAND[0] + .05, STAND[1] + .13, STAND[2] + .28]; }; seat.to = 1; squash.v = .8; soon(.55, () => { mug.to = 1; holds_(); look_(); feel('star', .9); sounds('open'); });
        for (const at of [1.7, 4.6]) { soon(at, () => { aim = [STAND[0] + .42, STAND[1] + .17, .70]; tilt.to = -.10; stretch([arms[1]], 1.22, 1.62, 1.94, 'hold'); feel('sip'); glad.to = 1; }); for (let i = 0; i < 3; i++) soon(at + .45 + i * .22, () => { squash.v -= .5; }); soon(at + 1.25, () => { aim = null; tilt.to = glad.to = 0; holds_(); feel(at < 2 ? 'love' : 'laugh'); if (at < 2) { puff(en ? 'So good!' : 'Ngon quá!'); utter('yum'); } }); }
        soon(6.4, () => { aim = null; feel('laugh'); utter('coffee'); puff(en ? 'Coffee with him?' : 'Cà phê với Khánh nhé?'); stretch([arms[0]], 1.05, .55, .95); squash.v -= 1; }); soon(8.0, () => { feel(); aim = calls(); stretch([arms[0]], 1.18, .06, 1.05, 'one'); say('phone'); });
        soon(9.8, () => { mug.to = 0; rest(); feel(); soon(.4, () => { seat.to = 0; jump(.80); }); soon(1.1, () => home(() => next())); });
      }, .5);
    },
    signs() {                                 // it holds up a sign made of light. It says what one is here for: to ring him, or else to ask
      const en = document.documentElement.lang === 'en', asks_ = !off && bubble && signed++ % 3 === 2, el = asks_ && bubble; aim = hails(3.3, {text: off ? en ? 'Write to him!' : 'Nhắn Khánh nhé!' : asks_ ? en ? 'Ask me anything!' : 'Cứ hỏi mình nhé!' : en ? 'Give him a call!' : 'Gọi Khánh nhé!'}); if (!glows) return next(.2);
      feel('star'); if (!off && !asks_) utter('callme'); stretch(arms, 2.05, .20, .30); jump(.7); soon(.9, () => { stretch([arms[0]], .45, .30, .60); feel('laugh'); for (let i = 0; i < 6; i++) soon(i * .17, () => { arms[1][1].to = i % 2 ? .80 : .05; }); });
      soon(2.1, () => { feel('star'); aim = el ? middle(el) : calls(); if (el) { el.classList.add('nudge'); setTimeout(() => el.classList.remove('nudge'), 2400); } else phones(); }); soon(3.6, () => { rest(); aim = null; feel(); }); next(4.0);
    },
    callme() {                                // thumb and little finger out: call him!
      const en = document.documentElement.lang === 'en'; aim = null; feel('laugh'); mimes('callme'); soon(.30, () => { puff(en ? 'Call him!' : 'Gọi nhé!'); utter('callme'); }); soon(1.35, () => { feel(); glad.to = 1; }); soon(2.0, () => { glad.to = 0; aim = calls(); phones(); say('phone'); }); soon(4.0, () => { rest(); tilt.to = 0; }); next(4.3);
    },
    thumbs() { aim = null; feel('laugh'); good(); jump(.55); puff('star', 3); soon(2.1, () => { rest(); feel(); }); next(2.5); },
    wink() { aim = null; tilt.to = .17; lean.to = -.05; stretch([arms[1]], 1.30, 1.50, .95, 'two'); soon(.55, () => { wink.to = 1; }); soon(1.0, () => { wink.to = 0; }); soon(1.6, () => { tilt.to = lean.to = 0; point(false); }); next(1.8); },
    knock() {                                 // it comes close and knocks on the glass that is between it and the visitor
      walk(HOME, -.066, () => { aim = null; feel('wow'); bow.to = .10; stretch([arms[0]], 2.10, .10, 1.24, 'fist'); for (let i = 0; i < 3; i++) { soon(.45 + i * .27, () => { arms[0][1].to = -1.05; }); soon(.58 + i * .27, () => { arms[0][1].to = -.05; arms[0][1].v += 9; const p = [STAND[0] - .100, STAND[1] + .186, 0]; desk.dispatchEvent(new CustomEvent('knock', {detail: [ox + m * p[0], oy - m * p[1]]})); }); }
        soon(1.6, () => { feel(); bow.to = 0; point(false); glad.to = 1; tilt.to = .16; }); soon(1.8, () => { wave = 1.1; }); soon(3.1, () => { glad.to = tilt.to = 0; home(() => next()); }); }, .24);
    },
    hop() { feel('laugh'); stretch(arms, 1.90, .30, .20); jump(.85); soon(.42, () => jump(1.05)); soon(1.05, () => { point(false); feel(); }); next(1.2); },
    wait() {                                  // hands on its hips, a foot that taps: is nobody going to ring him?
      stretch(arms, 1.02, -1.85, .28); tapping = true; tilt.to = .12; feel('tired'); soon(1.9, () => { feel(); tapping = false; tilt.to = 0; point(false); aim = calls(); point(true); say('phone'); }); soon(3.4, rest); next(3.6);
    },
    dials(shine) {                            // out of the room and down onto his number, from figure to figure, as one dials it; and then it shows what to press
      if (!steps(() => {
        let i = 0; const on = () => { if (++i < way.xs.length) return soon(.02, () => onto(i, on)); aim = null; soon(.10, () => { whirl = 1; onto(i - 1, shown, .080); }); }, shown = () => {
          feel('star'); puff('star', 3); soon(.55, () => { feel(); });
          soon(.62, () => { press(0, 0); point(true); say('phone'); aim = middle(desk.querySelector('.call')); shine ? shine() : desk.dispatchEvent(new Event('number')); soon(.75, calls); }); soon(2.4, () => { rest(); home(() => next()); });
        }; feel('firm'); on();
      })) return shine ? false : live(); return true;
    }
  };
  // His figures, for it to stand on. way: where they are, seen from the step; there is none where there is no room to come down to them, or where nobody would see it.
  let way = null; const flap = v => stretch(arms, v, .20, .35), line = () => {
    const where = {}; desk.dispatchEvent(new CustomEvent('figures', {detail: where})); const {xs, top, foot} = where, from = desk.getBoundingClientRect().top; if (!xs?.length || from + top < .42 * m || from + foot > innerHeight) return null;
    const y = (oy - top) / m * (FAR - .008) / FAR; return OAK - y > .05 && OAK - y < .42 ? {xs: xs.map(x => (x - ox) / m), y} : null;
  };
  const onto = (i, then, top) => {            // onto one of them, which sinks a little under it and lights up
    const {xs, y} = way, x = xs[i]; flap(top ? 1.9 : 1.45); aim = top ? null : [(xs[i + 1] ?? x) + .06, y, .30]; over(x, y, .002, top || .026 + min(.03, 1.3 * (x - STAND[0]) ** 2), () => { press(x, 1); dip.v = -.30; flap(.75); then?.(); });
  };
  const steps = (then, pace = .42) => {       // along the edge to where the first of them is, and down
    if (!(way = line())) return false; const {xs: [x], y} = way; dialing = 1; hang(); aim = [x, y, .3];
    const near = {x: max(x + .05, tall ? HOME - .20 : roam(EDGE)[0]), z: EDGE, pace, then: () => { bow.to = .30; soon(.28 - .20 * (pace > .5), () => { bow.to = 0; onto(0, then, .050); }); }};
    goal = tall ? near : {x: HOME - .08, z: EDGE, pace, on: true, then: () => { goal = near; }}; wake(); return true;      // on a wide page first forward, so that its head stays below what stands on the wall
  };
  // At work: what it writes stands in light on one side of it, and on the other one sees how that learns. long: for how many seconds, or until somebody comes
  const screen = (left, kind, name) => { const wide_ = left ? clamp((seen_([STAND[0] - .135, 0, 0])[0] - 5) / m, .13, .36) : tall ? .235 : .225, high = kind === 'plan' ? .270 : min(.215, wide_ * .82), mid = [left ? -.135 - wide_ / 2 : .130 + wide_ / 2, tall ? .115 : left ? .150 : .125]; sounds('open'); return lab.opens(left, kind, name, () => [STAND[0] + mid[0], STAND[1] + mid[1] + (kind === 'plan' ? .03 : 0), .035], wide_, high); };
  const labours = (long = 11, then = () => { lap.to = 0; rest(); feel(); soon(.5, () => { seat.to = 0; jump(.80); }); soon(1.2, () => home(() => next())); }, first = false) => {
    const en = document.documentElement.lang === 'en', T = (vi, other) => en ? other : vi, down = [STAND[0], STAND[1] + .13, .16], types = () => { typing = true; feel('keen'); aim = down; stretch(arms, .50, .30, 1.95); }; absorbed = true; types(); if (!lab) return soon(5, then);
    screen(true, 'code', 'ai.py'); utter('code'); const text = T(['# AI xem lá cây', 'anh = open("la.jpg")', 'ai = Model()', 'for i in range(50):', '  ai.learn(anh)', 'ai.predict(anh)'], ['# AI for leaves', 'img = open("leaf.jpg")', 'ai = Model()', 'for i in range(50):', '  ai.learn(img)', 'ai.predict(img)']); text.forEach((line_, i) => soon(.35 + i * .62, () => lab.writes(true, line_)));
    const learns = first ? 0 : 1.7; soon(.2 + learns, () => { screen(false, 'net', T('đang học', 'learning')); }); soon(.8 + learns, () => lab.learns(false));
    soon(4.3, () => { typing = false; aim = [STAND[0] - .45, STAND[1] + .20, .48]; feel('think'); stretch([arms[0]], 1.42, .10, .85, 'one'); }); soon(4.75, () => { arms[0][2].v -= 9; lab.turns(true, -1); feel('star', .8); }); soon(5.5, types);      // a hand goes over it
    soon(7.4, () => { typing = false; feel('think'); aim = [STAND[0] + .30, STAND[1] + .22, .3]; tilt.to = .10; }); soon(8.4, () => { lab.writes(true, T('đúng 97,4%', '97.4% right'), 'good'); sounds('right'); tilt.to = 0; aim = null; feel('star'); puff('star', 3); stretch(arms, 2.0, .3, .3); squash.v = -1.2; }); soon(9.0, () => { point(false); good(); });
    if (long > 11) soon(10, () => { rest(); labours(long - 9.4, then); }); else soon(9.8, () => { lab.closes(); then(); });
  };
  // Somebody it has been told about is greeted in light, above its head. hail: {name, text}
  let hail = null, glows = false; const above_ = () => { const wide_ = tall ? .80 : .74, x_ = max(tall ? .16 : .235, (12 - ox) / m - HOME + wide_ / 2); return [wide_, x_, tall ? .395 : .445]; };
  const hails = (long, whom = hail) => {      // over its head where it sits; where it stands it holds it before itself, and hides neither its face nor his name
    if (!lab || !whom) return null; const [wide_, x_, over_] = above_(), before = seat.to < .5; sounds('open'); lab.opens('up', 'sum', whom.text, () => [STAND[0] + x_, STAND[1] + (before ? .088 : over_), before ? STAND[2] + .17 : .06], wide_, wide_ * .185); glows = true; soon(long, () => { lab.closes('up'); glows = false; });
    return before ? null : [STAND[0] + x_ * .8, STAND[1] + over_, .30];
  };
  // His number in light, above its head; and from there down to its place
  const throws = () => {
    const el = desk.querySelector('.number'), node = el?.firstElementChild?.firstChild, text = node?.data?.trim() || ''; if (!lab || !/^[+\d][\d ]+$/.test(text)) return false; const spot_ = () => { const a = desk.getBoundingClientRect(), r = document.createRange(), xs = []; let y = 0; [...node.data].forEach((c, i) => { if (!c.trim()) return; r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(); xs.push((b.left + b.right) / 2 - a.left); y = (b.top + b.bottom) / 2 - a.top; }); return [xs, y]; };
    const en = document.documentElement.lang === 'en', T = (vi, other) => en ? other : vi, size = parseFloat(getComputedStyle(el).fontSize), [wide_, x_, over_] = above_(), whom = hail, late_ = whom ? 2.2 : 0, then_ = (at, act) => soon(late_ + at, act);
    settles(); absorbed = typing = true; tag = 'work';
    screen(true, 'code', 'khanh.py').classList.add('fast'); if (whom) { [T(`khach = "${whom.name}"`, `guest = "${whom.name}"`), T('chao(khach)', 'greet(guest)')].forEach((line_, i) => soon(.10 + i * .25, () => lab.writes(true, line_))); soon(.62, () => { aim = hails(1.75, whom); typing = false; feel('laugh'); tilt.to = .10; stretch([arms[1]], 2.2, .35, .30, 'ten'); for (let i = 0; i < 7; i++) soon(.2 + i * .16, () => { arms[1][1].to = i % 2 ? .75 : .05; }); }); soon(2.2, () => { typing = true; feel('keen'); tilt.to = 0; aim = [STAND[0], STAND[1] + .13, .16]; stretch(arms, .50, .30, 1.95); }); }
    [T('ten = "Đặng Gia Khánh"', 'name = "Đặng Gia Khánh"'), T('nghe = "AI Engineer"', 'job = "AI Engineer"'), T(`so = "${text}"`, `phone = "${text.replace(/ /g, '')}"`), T('chieu(so)', 'show(phone)')].forEach((line_, i) => then_(.16 + i * .25, () => lab.writes(true, line_))); soon(.2, () => { screen(false, 'net', T('đang học', 'learning')); }); soon(.6, () => lab.learns(false));
    then_(1.10, () => { typing = false; stretch([arms[1]], 2.30, .15, .45, 'one'); lean.to = .05; }); then_(1.32, () => { stretch([arms[1]], .50, .30, 1.95, 'one'); arms[1][0].v = -12; squash.v += 1.2; lean.to = 0; });      // and Enter
    then_(1.38, () => { sounds('open'); lab.opens('up', 'sum', text, () => [STAND[0] + x_, STAND[1] + over_, .06], wide_, wide_ * .185); aim = [STAND[0] + x_ * .8, STAND[1] + over_, .30]; feel('star'); });
    then_(2.18, () => { stretch(arms, 2.35, .20, .30); lean.to = -.03; }); then_(2.40, () => { stretch(arms, .95, .35, .60); arms.forEach(arm => { arm[0].v = -14; }); squash.v += 1.4; lean.to = 0; aim = number(); feel('firm'); lab.shoots('up', ...spot_(), size); });
    then_(2.65, () => desk.dispatchEvent(new Event('number'))); then_(3.42, () => { lab.closes('up'); feel('laugh'); calls(); aim = middle(desk.querySelector('.call')); }); tag = '';
    then_(3.91, () => { quits('work'); absorbed = typing = false; lap.to = 0; lab.closes(); rest(); feel('wow'); puff('!'); aim = null; nod.v -= 1.5; }); then_(4.41, () => { seat.to = 0; feel('laugh'); jump(.80); }); then_(4.96, () => { feel(); if (!goal) walk(HOME, BACK, null, .30); }); return true;
  };
  // The little one does as it does, goes to work on his number, and then they dance
  const leads = site => {
    const {kid} = lab, near = [HOME - .228, OAK, BACK + .055]; absorbed = true; lab.kid.aim = 'him'; lab.hops(.03);
    const dances = () => { calls(); kid.works = false; kid.copies = true; feel('laugh'); utter('kid2'); soon(.2, () => { stretch([arms[0]], 1.12, .02, .42); }); soon(.75, () => { puff('star', 3, seen_([HOME - .15, OAK + .15, BACK + .05])); squash.v = -1; }); soon(1.5, () => { point(false); absorbed = false; kid.until = clock() + 26; acts.pops(); }); };
    aim = [site[0], OAK + .08, .22]; feel('laugh'); utter('follow'); soon(.7, () => { kid.copies = true; aim = null; stretch(arms, 2.45, .10, .20); }); soon(1.5, () => { stretch([arms[0]], 1.5, .1, .2, 'one'); stretch([arms[1]], .4, -.1, .2); tilt.to = .18; }); soon(2.2, () => { stretch([arms[1]], 1.5, .1, .2, 'one'); stretch([arms[0]], .4, -.1, .2); tilt.to = -.18; }); soon(2.9, () => { tilt.to = 0; point(false); whirl = 1; jump(.9); }); soon(3.9, () => { feel('star'); jump(.8); });
    soon(4.8, () => {                         // and now to work
      feel('laugh'); aim = number(); point(true); say('phone'); if (!line() || !lab.works(near, dances)) { rest(); lab.hops(.05); return soon(.6, dances); } const looks = () => { if (!kid.works) return; aim = [kid.at[0], kid.at[1] + .1, kid.at[2] + .2]; soon(.12, looks); }; kid.works = true; soon(.9, () => { point(false); say(''); looks(); feel('wow'); });
    });
  };
  const ASKS = ['wait', 'signs', 'rings', 'number', 'dials']; let asks = 0, fun = 0, signed = 0;      // whatever it does, before long it comes back to why people are here: to ring him
  const ORDER = ['dials', 'works', 'signs', 'callme', 'ties', 'builds', 'clocks', 'cool', 'codes', 'sips', 'hides', 'plays', 'mails', 'slides', 'blows', 'five', 'selfies', 'pops', 'like', 'rings', 'stroll', 'wink', 'rides', 'trains', 'places', 'teeters', 'sit', 'thinks', 'knock', 'dance', 'number', 'wonder', 'flips', 'pace', 'him', 'wait', 'hop', 'stretch'], HERE = ['him', 'wonder', 'hop', 'stretch', 'wink', 'ties'], BLIND = ['stroll', 'pace', 'dance', 'pops', 'hop', 'stretch', 'sit', 'knock', 'teeters', 'five'], turns = [...ORDER]; if (day) turns.splice(4, 0, 'tosses');      // HERE: what it can do while words of its own stand beside it, BLIND: while it watches the pointer
  function live() {
    if (ordered) seen = clock(); ordered = false;      // told to do something, it does that to the end: a pointer that merely passes by, or a card that is closed, does not keep it from it
    if (!asked_) { asked_ = true; costs(); }      // when it came in, the room was busy too: only now does one see how fast this device really is
    if (off && !minding && !meter && !held && clock() - seen > 9 && !(up > 0) && !out()) return acts.naps();
    if (clock() - seen > 100) return doze(); if (held || meter) return; if (up > 0) return soon(.2, live); if (ball.on && ball.to) return ball.by ? next(.5) : away_(); if (away()) return home(() => next()); if (document.querySelector('dialog[open]')) return next(1);      // his card is up: all eyes on that
    if (minding) { veil().catch(() => {}); blink(); return soon(1.5 + random() * 2.5, () => { if (minding) acts[HERE[floor(random() * HERE.length)]](); else live(); }); }      // it is being talked to
    veil().catch(() => {}); blink(); const hour = new Date(Date.now() + 252e5).getUTCHours(); if ((hour > 21 || hour < 5) && !aim && random() < .22) return acts.yawns(); if (hour > 4 && hour < 8 && !aim && random() < .15) return acts.trains();      // by the clock of Da Nang
    heard_ = false; if (turns.length < 5) turns.push(...ORDER.filter(what => !turns.includes(what)).sort(() => random() - .5));
    if (++fun > 3 && !aim && !told() && !off) { fun = 0; const what = ASKS[asks++ % ASKS.length]; if (what !== 'dials' || !lazy) return acts[what](); }
    const at = turns.findIndex(what => (what !== 'dials' && what !== 'slides' || !lazy) && (!told() || HERE.includes(what)) && (!aim || BLIND.includes(what))); if (at < 0) return next(.5); acts[turns.splice(at, 1)[0]]();
  }

  let letter = [], written = null, frame = 0, nap = 0, last = 0, there = true, gone = false, first = true, eased = false, late = 0, lazy = false, heavy = false;      // eased: nothing moves but its breath, so every other picture will do; late: how often a picture came late, lazy: this device had better not draw all the time, heavy: it is slow even at that
  const wake = () => { clearTimeout(nap); if (!frame && !gone && !still && there && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  function loop(now) {
    frame = 0; if (gone) return; if (eased && now - last < 30) { frame = requestAnimationFrame(loop); return; }
    const gap = now - last, dt = clamp(gap / 1000, 0, .05); last = now; let busy = 0; late = gap > 45 ? late + 1 : max(0, late - 2); if (late > 60) { late = 0; costs(); }
    for (const t = clock(), due = plan.filter(p => p.at <= t); due.length;) { const p = due.shift(), i = plan.indexOf(p); if (i < 0) continue; plan.splice(i, 1); tag = p.tag; p.act(); tag = ''; }
    if (typing && heard_ && random() < dt * 9) sounds('key'); if (held) carry(); for (let n = 4; n--;) busy = step(dt / 4); if (lab) busy = max(busy, lab.step(dt, shown_ || {arms: [[0, 0, 0], [0, 0, 0]], at: STAND, mood}));
    vowel += ((wide && (meter || murmur) ? wide() * clamp(voice * 4) : 0) - vowel) * min(1, dt * 20);
    if (meter) { busy = 1; seen = clock(); voice += (clamp(meter()) - voice) * min(1, dt * 26); if (!held && !up) squash.to = -.035 * voice; } else if (murmur) { busy = 1; const loud = clamp(murmur.how()); if (murmur.kid) lab.kid.voice = max(.02, loud); else voice += (loud - voice) * min(1, dt * 26); } else if (voice) voice = voice < .01 ? 0 : voice * .8;
    if (tell.to && alive()) { ink = clock() - began; draw(drawn); if (ink < 1 || drawn === 'pulse') busy = 1; }
    life = max(0, min(1, life + (asleep || lazy || first ? -dt : dt) * 1.2)); eased = busy <= .004 && !meter;
    if (fitted !== where()) fit(); paint(); if (!there || document.hidden) return;
    if (busy > .004 || life > 0) frame = requestAnimationFrame(loop); else if (plan.length) nap = setTimeout(wake, max(0, (min(...plan.map(p => p.at)) - clock()) * 1000));
  }
  const lab = still ? null : window.liveLab?.({desk, canvas, spring, mul, joint, move, at: seen_, hand: i => hand_(i), clock, line: () => line(), press, puff, noise: what => sounds(what), OAK, MOODS, SHAPES}); lab?.place(() => lap.x > .4 || lab.plan.on ? [STAND[0], STAND[1] + .075, STAND[2] + .10] : [STAND[0] + .036, STAND[1] + up + .118, STAND[2] + .062], () => m);      // the light comes from its computer, or else from the badge on its jacket
  let once_ = 1e3, asked_ = false; const costs = () => { const dot = new Uint8Array(4), t = performance.now(); paint(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); const took = performance.now() - t; lazy = took > 9; heavy = min(took, once_) > 26; once_ = took; return took; };      // how long one picture of it takes: where that is long, it keeps still between two things it does
  // Whatever may have come between: if for a while nothing at all is planned for it, it goes home and begins again. It never stands there for good
  let idle_ = 0; const cared = setInterval(() => {
    if (gone) return clearInterval(cared); const waits = still || first || held || meter || asleep || napping || document.hidden || !there || plan.length || goal || leap || flight || riding || up > 0 || ball.on && ball.to || lab?.kid.works; idle_ = waits ? 0 : idle_ + 1; if (idle_ < 3) return;
    idle_ = 0; forget(); rest(); dialing = 0; if (away()) home(() => next()); else live(); wake();
  }, 2500);
  const ears = new AbortController(), hear = (who, what, act) => who.addEventListener(what, act, {passive: true, signal: ears.signal});
  const leave = () => { const kept = errand; errand = null; gone = true; cancelAnimationFrame(frame); clearTimeout(nap); ears.abort(); watch.disconnect(); lab?.leave(); canvas.remove(); touch.remove(); grab.remove(); flight?.el.remove(); wand?.remove(); strewn?.remove(); for (const b of soap) b.el.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); kept?.(); };
  const watch = new IntersectionObserver(news => { there = news.at(-1).isIntersecting; wake(); }); watch.observe(canvas);
  hear(document, 'visibilitychange', () => { if (document.hidden) { left = clock(); drop(); return; } if (!first && !still && clock() - left > 12) { rouse(); wave = 1.2; glad.to = 1; soon(1.5, () => { glad.to = 0; }); } wake(); });      // welcome back
  hear(canvas, 'webglcontextlost', leave); hear(desk, 'lost', () => { if (m) leave(); });      // made before it had a room, it does not mind that one was lost

  /* It can be picked up: by the mouse at once, by a finger that rests on it for a moment. A finger that moves on scrolls the page, as anywhere else. */
  let hand = null, lifted_ = 0; const HIGHEST = .42;
  const grip = () => { const a = desk.getBoundingClientRect(), q = (FAR - STAND[2]) / FAR; return [(hand.x - a.left - ox) / m * q - eye[0] * (q - 1), (oy + a.top - hand.y) / m * q - eye[1] * (q - 1)]; };      // where in the room, as far away as it stands, the hand is
  const carry = () => { const [x, y] = grip(); held.x = within(x + held.dx); held.y = clamp(y + held.dy, .02, HIGHEST); };
  const lift = () => {
    if (out()) return hand = null; rouse(); forget(); rest(); wave = whirl = flip = 0; const [x, y] = grip(); held = {x: STAND[0], y: max(up, .03), dx: STAND[0] - x, dy: up - y}; pullX.x = STAND[0]; pullY.x = up; pullX.v = pullY.v = 0;
    hung = true; lifted_ = clock(); shook.n = 0; reach = HIGHEST; fit(); touch.classList.add('held'); touch.dataset.known = '1'; finger = hand.finger; if (finger) navigator.vibrate?.(14); utter('lift'); wake();
  };
  const drop = () => {
    if (hand) clearTimeout(hand.wait); hand = null; if (!held) return; held = null; dropped = clock(); touch.classList.remove('held');
    rise = clamp(pullY.v * .7, -1, sqrt(15 * max(0, HIGHEST - up))); drift = clamp(pullX.v * .5, -1, 1); swing.to = 0; open.to = 1; point(false); if (mood !== 'dizzy') { if (up > .15) utter('drop'); feel(up > .15 ? 'wow' : 'calm'); soon(.55, () => feel()); soon(.9, trot); wake(); return; }
    utter('dizzy'); for (let i = 0; i < 5; i++) soon(.5 + i * .40, () => { lean.to = i % 2 ? .17 : -.17; tilt.to = i % 2 ? -.12 : .12; hip.v += i % 2 ? 1 : -1; }); soon(2.5, () => { lean.to = tilt.to = 0; feel(); shiver = 1; }); soon(3.2, trot); wake();      // everything goes round
  };
  // Under the mouse it holds up its arms: it would like to be picked up.
  hear(touch, 'pointerenter', event => { if (event.pointerType !== 'mouse' || still || first || held || up > 0 || meter || absorbed || ordered && !napping) return; if (napping) return peeks(); rouse(); forget(); rest(); stretch(arms, 1.95, .25, .20); glad.to = 1; for (let i = 0; i < 3; i++) soon(.35 + i * .62, () => { if (!held) jump(.62); }); soon(3.4, live); wake(); });      // and hops for it
  hear(touch, 'pointerleave', () => { if (held || !glad.to) return; point(false); glad.to = 0; wake(); });
  hear(touch, 'pointerdown', event => {
    event.stopPropagation(); if (still || first || event.button || hand) return; const finger = event.pointerType === 'touch', {pointerId: id, clientX: x, clientY: y} = event; hand = {id, x, y, from: [x, y], finger};
    if (finger) hand.wait = setTimeout(() => { if (hand) lift(); }, 230); else touch.setPointerCapture(id);
  });
  hear(touch, 'pointermove', event => {
    if (!hand && event.pointerType === 'mouse' && !still && !first && !meter && !held) return stroked(event.clientX, event.clientY); if (event.pointerId !== hand?.id) return; if (hand.rubs) return stroked(event.clientX, event.clientY); if (!hand.finger && !event.buttons) return drop(); [hand.x, hand.y] = [event.clientX, event.clientY];      // no button down any more: it was let go somewhere else
    if (!held) { if (hypot(hand.x - hand.from[0], hand.y - hand.from[1]) < 6) return; if (hand.finger) { if (abs(hand.x - hand.from[0]) < abs(hand.y - hand.from[1]) || meter) return drop(); clearTimeout(hand.wait); hand.rubs = true; return; } lift(); }
    wake();
  });
  for (const what of ['pointerup', 'pointercancel', 'lostpointercapture']) hear(touch, what, event => { if (event.pointerId === hand?.id) drop(); });
  hear(window, 'blur', () => { drop(); let_(); });
  // The ball: it is taken, and thrown
  const at_ = event => { const a = desk.getBoundingClientRect(), q = (FAR - ball.z) / FAR; return [(event.clientX - a.left - ox) / m * q - eye[0] * (q - 1), (oy + a.top - event.clientY) / m * q - eye[1] * (q - 1)]; }, let_ = () => { if (!ball.by) return; const tapped = !ball.by.gone; ball.by = null; grab.classList.remove('held'); ball.u = clamp(ball.u, -2.2, 2.2); ball.v = clamp(ball.v, -1, 2.6); ball.w = -.10 * abs(ball.v); if (tapped) { ball.v = 2.1; ball.u = ball.x < HOME - .20 ? .40 : -.45; ball.w = -.12; } feel('laugh'); if (tapped) soon(.45, chases); else chases(); };      // only touched, it bounces up
  hear(grab, 'pointerdown', event => { event.stopPropagation(); if (event.button || ball.falls || held || meter) return; grab.setPointerCapture(event.pointerId); const [x, y] = at_(event); rouse(); forget(); rest(); eyeing = true; feel('wow'); ball.heads = 0; ball.by = {id: event.pointerId, x, y: max(y, OAK + ROUND), from: [event.clientX, event.clientY], gone: false}; grab.classList.add('held'); const eager = () => { if (!ball.by) return; jump(.6); soon(.9, eager); }; soon(.7, eager); wake(); });
  hear(grab, 'pointermove', event => { if (event.pointerId !== ball.by?.id) return; const [x, y] = at_(event); if (hypot(event.clientX - ball.by.from[0], event.clientY - ball.by.from[1]) > 6) ball.by.gone = true; ball.by.x = clamp(x, edge(), HOME + .22); ball.by.y = clamp(y, OAK + ROUND, OAK + .62); wake(); });
  for (const what of ['pointerup', 'pointercancel', 'lostpointercapture']) hear(grab, what, event => { if (event.pointerId === ball.by?.id) let_(); });
  for (const what of ['touchmove', 'contextmenu']) touch.addEventListener(what, event => { if (held) event.preventDefault(); }, {passive: false, signal: ears.signal});

  let watching = 0, waved = clock(), scrolled = scrollY;
  hear(window, 'scroll', () => { const by = clamp((scrollY - scrolled) / 60, -1, 1); scrolled = scrollY; if (still || first || asleep || held) return; whipZ.v += by * .12; squash.v += by * .5; hip.v += by * .25 * (random() - .5); wake(); });      // it feels the page move under it
  // Whoever points at the step beside it, or taps on it, has it come there
  const come = (x, y) => {
    const q = -m * STAND[1] / (y - oy), z = FAR * (1 - q); if (!(q > 0) || out() || z < -.92 || z > .03 || (x - ox) / m * q > .05 || seat.to || told() || up > 0 || dancing) return; const deep = clamp(z, -.34, EDGE), [a, b] = roam(deep), to = clamp((x - ox) / m * q, a, b);
    if (hypot(to - STAND[0], deep - STAND[2]) < .06 || goal && hypot(to - goal.x, deep - goal.z) < .03) return; forget(); walk(to, deep, () => { glad.to = 1; jump(.62); soon(1.0, () => { glad.to = 0; }); soon(1.8, live); }, .32);
  };
  // How it comes in: never twice in the same way, one after the other
  let comes = 'labours'; if (!still) { try { const n = +localStorage.getItem('gk-bio-vao') || 0; localStorage.setItem('gk-bio-vao', (n + 1) % 4); comes = off ? 'sleeps' : ['labours', 'rides', 'labours', 'peeps'][n] || 'labours'; } catch {} if (comes === 'peeps') await Promise.race([veil().catch(() => {}), new Promise(done => setTimeout(done, 900))]); }
  const entrances = {
    drops() { reach = .24; fit(); up = .24; rise = 0; soon(.55, () => { open.to = 1; spark.to = 1; }); soon(.80, () => { spark.to = 0; }); soon(1.05, () => { aim = HIM; }); },
    rides() {                                 // on its board, from beyond the edge of the page, and with a turn in the air
      const from = edge(EDGE) - .22, to = HOME - .10; STAND[0] = from; STAND[2] = EDGE; plant(); open.x = open.to = 1; board.x = board.to = 1; riding = true; feel('star'); stretch(arms, 1.25, .15, .15); fit();
      goal = {x: to, z: EDGE, pace: max(1, (to - from) / .70), on: true, then: () => { soon(.06, () => { whirl = 1; }); over(HOME, OAK, BACK, .120, () => { riding = false; board.to = lean.to = 0; point(false); feel('laugh'); puff('star', 3); soon(.6, () => { feel(); aim = HIM; }); }); }};
    },
    peeps() {                                 // it was hiding behind his legs
      const go_ = (x, z, then, pace, on = false) => { [x, z] = there_(x, z); goal = {x, z, then, pace, on}; wake(); }; [STAND[0], STAND[2]] = there_(-.135, -.70); plant(); open.x = open.to = 1; feel('shy'); fit();
      soon(.15, () => go_(-.255, -.70, () => { feel('wow'); lean.to = .10; soon(.40, () => { lean.to = 0; go_(-.42, -.58, () => { feel('star'); puff(document.documentElement.lang === 'en' ? 'Boo!' : 'Ú òa!'); puff('star', 3); stretch(arms, 2.2, .2, .3); jump(1.0); soon(.60, () => { point(false); feel(); walk(HOME, BACK, null, .75); }); }, .8, true); }); }, .50)); return .5;
    },
    labours() {                               // whoever comes in finds it at work, between its screens: it writes who this is, and throws his number out of its computer, figure by figure, down to where it belongs; and then it looks up
      const greeted = hail; if (throws()) { hail = null; return greeted ? 5.31 : 3.11; }
      settles(); tag = 'work'; labours(99, null, true); tag = '';
      soon(3.6, () => { quits('work'); absorbed = typing = false; lap.to = 0; lab?.closes(); rest(); feel('wow'); puff('!'); aim = null; nod.v -= 1.5; }); soon(4.2, () => { seat.to = 0; feel('laugh'); jump(.80); }); soon(4.9, () => { feel(); if (!goal) walk(HOME, BACK, null, .30); }); return 3.0;
    },
    rises() {                                 // its picture was there before it: it looks up from its work, and gets to its feet
      settles(); absorbed = typing = true; soon(.7, () => { absorbed = typing = false; lap.to = 0; rest(); feel('wow'); puff('!'); aim = null; nod.v -= 1.5; }); soon(1.2, () => { seat.to = 0; feel('laugh'); jump(.80); }); soon(1.75, () => { feel(); if (!goal) walk(HOME, BACK, null, .30); }); return 1.0;
    },
    sleeps() {                                // he is off, and it sleeps
      STAND[0] = HOME; STAND[2] = -.050; plant(); seat.x = seat.to = 1; cap.x = cap.to = 1; shape = 5; open.x = open.to = 1; bow.x = bow.to = .40; tilt.x = tilt.to = .10; fit(); nods(); return 1e6;
    }
  };
  return {
    canvas, touch, leave, get mood() { return mood; }, get busy() { return ordered && !napping && !asleep || absorbed; }, get sleeps() { return napping || asleep; }, does_: Object.keys(acts),      // what it feels, and what it can do by itself
    cost: costs,
    /* Held still, for a picture of it */
    pose({hands = [], signs = [], sign: which = '', mood: how = 'calm', ...o}, ...where) {
      ink = 9; digits.forEach((d, i) => { fingers(i, signs[i]); for (const s of d) { s.x = s.to; s.v = 0; } });
      forget(); clearTimeout(nap); cancelAnimationFrame(frame); if (where.length) { [m, ox, oy] = room_ = where; grow = 1; eye = [0, 0, FAR]; } if (o.grows) { [grow] = o.grows; [m, ox, oy] = enlarged(room_, eye); ox += o.grows[1] * m; } up = o.up || 0; reach = max(0, up - .02); aim = leap = null; dialing = 0; dip.x = dip.v = 0; STAND[0] = HOME; STAND[1] = OAK; STAND[2] = BACK; fit(); look(); if (which) draw(which);
      STAND[0] = HOME; STAND[2] = BACK; vx = vz = life = party = shiver = whirl = flip = 0; for (const s of [tilt, wink, hip, seat, whipX, whipZ]) s.x = s.v = 0;
      const all = {yaw, nod, lean, turn, open, glad, tell, spark, bow, eyeX, eyeY}, rest_ = {yaw: yaw.to, nod: nod.to, turn: turn.to, open: 1, tell: +!!which}; for (const what in all) all[what].x = o[what] ?? rest_[what] ?? 0;
      arms.forEach((arm, i) => arm.forEach((s, k) => { s.x = hands[i]?.[k] ?? [.30, -.12, .25][k]; })); squash.x = 0; gone = true; MOODS[how].forEach((v, i) => { face[i].x = v; }); board.x = 0; riding = false; shape = SHAPES[how] || 0; lap.x = cap.x = 0; shades.x = o.shades || 0; mug.x = o.mug || 0;
      if (o.works) { STAND[2] = -.050; seat.x = lap.x = 1; fit(); const text = o.works; if (lab) { screen(true, 'code', 'ai.py'); text.forEach(([line_, how_]) => lab.writes(true, line_, how_)); screen(false, 'net', '').classList.add('done'); desk.querySelector('.screen.net em').textContent = '97,4%'; } }      // at work
      if (o.settles) settles(); plant(); paint();
    },
    /* The room tells for which eye it was drawn, and where everything is. */
    at(m_, ox_, oy_, eye_) {
      if (gone) return; const moved = room_[0] !== m_ || room_[1] !== ox_ || room_[2] !== oy_, turned = eye[0] !== eye_[0] || eye[1] !== eye_[1]; if (!moved && !turned) return;
      if (moved) { room_ = [m_, ox_, oy_]; tall = !!parseFloat(getComputedStyle(desk).getPropertyValue('--tall')); grow = tall ? 1.17 : 1.15; const old = BACK; BACK = tall ? FRONT : DEEP; if (STAND[2] === old) STAND[2] = BACK; } eye = [...eye_]; [m, ox, oy] = enlarged(room_, eye); if (moved && (out() || dialing)) { const kept = errand; forget(); rest(); kept?.(); leap = null; afar = false; trail.length = 0; [STAND[0], STAND[1], STAND[2]] = [HOME, OAK, BACK]; up = rise = reach = 0; plant(); soon(1, live); }      // the page was turned while it was out there
      if (moved) fit(); else hang();
      if (still) { look(); for (const s of [...springs, eyeX, eyeY]) s.x = s.to; open.x = 1; eyeX.x = eyeY.x = 0; plant(); paint(); } else if (first) return; else { paint(); wake(); }
    },
    /* It comes in, looks up at him, waves, shows where the number is, and then turns to the places where one finds him (glance: they answer). shine: what the page does at the number; hello: the sign of the place somebody comes from, which it shows while it waves; hail_: whom the link has been made for. */
    enter(shine, hello, hail_) {
      if (still) { shine(); return 0; } first = false; seen = clock(); aim = null; hail = hail_ || null; if (hail && !off) comes = 'labours'; const after = entrances[heavy || comes === 'peeps' && !veiled ? desk.querySelector('.first') ? 'rises' : 'drops' : comes]() || 0; paint(); if (off) { shine(); soon(2.6, () => { napping = false; feel('tired'); shape = 0; open.to = .8; bow.to = tilt.to = 0; aim = null; stretch([arms[1]], 1.55, 1.50, 1.30, 'fist'); for (let i = 0; i < 4; i++) soon(.2 + i * .15, () => { arms[1][1].to = i % 2 ? 1.55 : 1.20; }); }); soon(3.6, () => { point(false); wave = 1.5; }); soon(5.3, () => { aim = middle(desk.querySelector('.quick .key')); say('chat'); point(true); calls(); }); soon(7.6, () => { say(''); point(false); nods(); }); wake(); return 3.6; }
      soon(2.0, () => { aim = null; }); soon(after + 2.15, () => { if (day) { tosses(); soon(1.45, () => { if (!goal) rest(); }); } else wave = 1.5; if (hello) say(hello); else glad.to = 1; }); soon(after + 3.75, () => { if (riding) { riding = false; board.to = 0; } glad.to = 0; say(''); if (!told() && !lazy && acts.dials(shine)) { turns.splice(turns.indexOf('dials'), 1); return; }
        aim = number(); if (!told()) walk(HOME, EDGE, null, .26); soon(.45, () => { phones(); say('phone'); shine(); }); soon(2.15, () => { rest(); home(() => { const first = () => told() ? soon(.25, first) : live(); soon(.1, first); }); }); }); wake(); return after + 2.15;      // when it waves
    },
    /* The pointer, or something on the page, that it follows for a while */
    follow(x, y) {
      if (still || first || held || meter || absorbed) return; if (napping) { const a = desk.getBoundingClientRect(), [hx, hy] = project([STAND[0], STAND[1] + .2, STAND[2]]); if (hypot(x - a.left - hx, y - a.top - hy) < .24 * m) peeks(); return; } if (ordered) return; rouse(); const a = desk.getBoundingClientRect(), t = clock(), fast = hypot(x - spotted.x, y - spotted.y) / m / max(.012, t - spotted.at), [hx, hy] = project([STAND[0], STAND[1] + .2, STAND[2]]), u = x - a.left - hx, near = hypot(u, y - a.top - hy) < .30 * m; spotted = {x, y, at: t};
      if (near && fast > 6 && t - startled > 14 && !(up > 0) && !out() && !seat.to) { startled = t; forget(); rest(); feel('wow'); puff('!'); jump(.95); drift = clamp(-u / m, -1, 1) > 0 ? .16 : -.16; soon(1.0, () => { feel('shy'); glad.to = 1; }); soon(2.0, () => { feel(); glad.to = 0; }); soon(2.6, live); return wake(); }      // something rushes at it
      aim = spot(x - a.left, y - a.top); clearTimeout(watching); watching = setTimeout(() => { aim = null; }, 2600); come(x - a.left, y - a.top); wake(); },
    // On its face: one of its own signs, a word, or a picture; el: what it looks at; long: for how many seconds; points: with its arm as well; what lies to its right it always points at
    shows(which, el, long = 0, points = which === 'phone') { if (still || first || held || meter) return; if (absorbed || ordered || napping) { const at_ = el && middle(el); if (which === 'tick') { squash.v += 1; puff('star', 3); } else if (!napping && at_ && !afar && !dialing) { if (!glanced) glanced = [aim]; aim = at_; say(which); quits('glance'); const kept = tag; tag = 'glance'; soon(1.9, () => { say(''); if (aim === at_) [aim] = glanced; glanced = null; }); tag = kept; wake(); } return; } rouse(); forget(); soon(max(3, long + 2), live); if (!el && out()) home(null, .5); if (el) aim = middle(el); wave = min(wave, .01); say(which); point(points); if (el && aim && !points && aim[0] > STAND[0] + .45) stretch([arms[1]], 1.25, .10, .85, 'one'); if (which === 'tick') { jump(.62); good(); } if (long) { const where = aim; soon(long, () => { say(''); point(false); }); soon(long + 1.4, () => { if (aim === where) rest(); }); } wake(); },
    // The phone is tipped to the side, from -1 to 1: it stays upright, and holds out its arms to do so
    tip(x) { if (still || first || asleep || napping) return; tipped = x * .24; wake(); },
    rests() { if (still || first || held || meter || absorbed || ordered || napping) return; rest(); wake(); },
    waves() { if (still || first || held || meter || asleep || napping || absorbed || ordered || up > 0 || clock() - waved < 20) return; waved = clock(); rest(); wave = 1.3; glad.to = 1; soon(1.4, () => { glad.to = 0; }); wake(); },      // not at every turn
    // It holds his card up to the visitor, with a little hop. Says whether it could.
    gives() { if (still || first || held || meter || up > 0) return false; rouse(); forget(); rest(); aim = null; reach = .10; fit(); paint(); jump(1.15); stretch(arms, 2.05, .18, .30); feel('star'); puff('star', 3); soon(.75, () => { point(false); }); soon(1.6, () => { feel(); }); soon(3.4, live); wake(); return true; },
    // It speaks, for as long as there is somebody who tells how loud it is: from 0 to 1. What it does meanwhile it is told as well.
    talks(how, shape_) {
      if (still || first) return; meter = how; wide = shape_ || null; rouse(); forget(); rest(); talk.to = how ? 1 : 0; if (how) { soon(.45, gestures); if (away()) home(null, .5); else if (!held && !up) jump(.50); } else { squash.to = 0; field(''); glad.to = 1; soon(1.2, () => { glad.to = 0; if (out()) home(null, .5); }); soon(4, live); } wake();
    },
    does(what) {
      if (still || first || held || !meter) return; if (PROJECTS[what]) { if (!lab) return; projects(what); if (clock() > counted) { counted = clock() + 1.5; aim = beside(); shown_at(); soon(1.5, () => { aim = null; }); } return wake(); } point(false); tossed++; wave = min(wave, .01); field(what === 'farm' || what === 'health' ? what : ''); glad.to = 0;
      if (what === 'hello') { aim = null; wave = 1.3; } else if (what === 'him') { aim = HIM; stretch([arms[1]], .95, .30, .70); } else if (what === 'number') { if (!lazy && steps(null, .85)) { wake(); return tall; } aim = number(); point(true); } else if (what === 'call') { aim = middle(desk.querySelector('.call')); phones(); }
      else if (what === 'you') aim = null; else if (what === 'toss') { counted = clock() + 1.5; tosses(); } else if (MIME[what]) mimes(what); else if (what === 'ten' || FINGERS[what]) { counted = clock() + 1.15; aim = null; if (what === 'good') good(); else stretch(what === 'ten' ? arms : [arms[1]], 1.40, 1.35, .80, what); nod.v += .8; }      // it counts on its fingers
      else aim = [...desk.querySelectorAll('.' + what)].map(middle).find(Boolean) || null;
      wake();
    },
    /* Somebody talks with it. minds: it stays where it is and pays attention; reads: it looks at what is being written; hears: a hand at its ear; ponders: it thinks for a moment; feels: how what it says makes it feel */
    minds(on) { if (still || first) return; minding = on; rouse(); if (meter || held || !on && (ordered || absorbed)) return; forget(); rest(); if (away()) home(() => next(), .5); else { if (on) jump(.55); soon(on ? 1.2 : .8, live); } wake(); },
    reads(el) { if (still || first || held || meter || out() || up > 0 || !minding) return; if (ordered || absorbed) return void this.shows('', el); rouse(); if (!reading) { forget(); rest(); } reading = clock(); aim = middle(el); feel('keen'); nod.v -= .35; soon(1.6, () => { if (clock() - reading < 1.5) return; reading = 0; aim = null; feel(); live(); }); wake(); },
    hears(on) { if (still || first || held || meter || ordered && !on || absorbed && (afar || dialing || !on)) return; rouse(); forget(); rest(); if (away()) home(null, .5); if (!on) { feel(); return soon(.6, live); } aim = null; feel('wow'); face[5].to = .12; tilt.to = -.16; bow.to = .10; stretch([arms[1]], 1.95, 1.0, .62, 'cup'); const nods = () => { nod.v += 1.1; soon(1.3 + random(), nods); }; soon(1.1, nods); wake(); },
    nears() { if (still || first || held || meter || absorbed || ordered) return; rouse(); aim = null; nod.v -= 1.4; feel('wow', 1.2); wake(); },      // it thinks it was called
    ponders() { if (still || first || held || meter) return; rouse(); forget(); rest(); if (away()) home(null, .5); feel('think'); aim = [STAND[0] + .22, STAND[1] + .62, .45]; stretch([arms[1]], 1.45, 1.60, 1.55, 'hold'); puff('…'); soon(5, () => { rest(); feel(); live(); }); wake(); },
    feels(what, long = 0) { if (still || first || held) return; feel(what, long); if (what === 'love') puff('heart', 3); else if (what === 'star') puff('star', 3); else if (what === 'laugh') { hip.v += 3; squash.v += 1.2; } wake(); },
    // The figure that is about to be named: it leaps onto it, to be there in time
    names(i) { if (!i || !meter || !way || !out() || way.xs[i] === undefined) return; if (up > 0) return soon(.03, () => this.names(i)); onto(i); wake(); },
    // Somebody keeps his number or passes him on: two hops, a heart on its face, and then it bows
    thanks() { if (still || first || held || meter || up > 0) return; rouse(); forget(); rest(); aim = null; wave = 0; reach = .10; fit(); paint(); feel('love'); puff('heart', 4); stretch(arms, 1.95, .25, .20); jump(1.15); soon(.18, strews); soon(.50, () => jump(.95)); soon(1.05, () => { point(false); }); soon(1.35, () => { bow.to = 1; }); soon(2.15, () => { bow.to = 0; }); soon(3.0, () => { feel(); glad.to = 1; }); soon(3.9, () => { glad.to = 0; }); soon(5.6, live); wake(); },
    // Pressed. On its head it is patted, on its feet it hops; elsewhere it is tickled, and then shows what it can: a pirouette, down to his number, a somersault, its heart, a dance, one after the other. In the end it always shows where the number is.
    poke(shine, event) {
      if (still || first || meter || up > 0 || clock() - dropped < .5) return; if (palm) return claps(); if (napping) return startles(); if (STAND[2] < -.50) return found(); const a = touch.getBoundingClientRect(), v = event?.clientY ? (event.clientY - a.top) / a.height : .6;
      rouse(); forget(); rest(); wave = 0; if (v < .46) return patted(((event.clientX - a.left) / a.width - .5) * 2); if (v > .87) return trodden();
      let trick = tricks++ % 6; if (trick === 2 && !lazy && acts.dials(shine)) return; const long = [1.7, 1.0, 1.0, 1.1, 1.9, 2.9][trick]; reach = .24; fit(); paint();
      if (trick === 0) tickled(); else if (trick < 3) { glad.to = 1; jump(1.5); soon(.09, () => { whirl = 1; }); } else if (trick === 3) { feel('wow'); jump(1.75); soon(.09, () => { flip = 1; }); stretch(arms, 1.2, .3, .3); soon(.6, () => { point(false); feel('star'); puff('star', 3); }); }
      else if (trick === 4) { feel('love'); puff('heart', 4); stretch(arms, 1.95, .25, .20); jump(1.0); soon(.45, () => jump(1.1)); soon(1.0, () => { point(false); }); } else { glad.to = 1; dancing = true; hum(2.6); soon(2.7, () => { dancing = false; }); }
      soon(long, () => { feel(); glad.to = 0; aim = number(); point(true); say('phone'); shine(); }); soon(long + 1.9, rest); soon(long + 2.6, live); wake();
    },
    /* It goes to a key of the page, and presses it: down from the step, from one thing to the next, a leap onto it, and with both feet. then: what the page does once it is pressed. Says whether it can. */
    presses(el, then) {
      if (still || first || held || !el) return false; const stones = ways(el); if (!stones) return false; rouse(); forget(); rest(); seen = clock(); absorbed = true; dialing = 1; errand = () => then(el); hang(); feel('firm'); const [{at: [x0]}] = stones, x = (x0 - ox) / m, sets = () => leaps(stones, () => {
        aim = [STAND[0], STAND[1] - .3, .5]; bow.to = .35; stretch(arms, 2.5, .10, .15); feel('star'); soon(.10, () => { bow.to = 0; reach = .12; fit(); jump(1.15); until(() => up > .05, () => until(() => !(up > .012), () => { squash.v += 2; dip.v = -.5; sounds('right'); if (finger_()) navigator.vibrate?.(16); desk.dispatchEvent(new CustomEvent('stomp', {detail: el})); puff('star', 4); feel('laugh'); point(false); soon(.16, () => { errand = null; then(el); }); soon(1.3, () => { feel(); absorbed = false; home(() => next(), .5); }); }, .8), .5); });
      }); if (afar || low()) { const way_ = line(), i = way_ && way_.xs.reduce((best, v, k) => abs(v - STAND[0]) < abs(way_.xs[best] - STAND[0]) ? k : best, 0); trail.length = 0; if (way_ && afar) trail.push([way_.xs[i], way_.y, .002]); stones.splice(0, max(0, stones.length - 2)); sets(); wake(); return true; }      // from wherever it is just now
      goal = {x: clamp(x, roam(EDGE)[0], HOME + .05), z: EDGE + .02, pace: .75, on: true, then: () => { bow.to = .30; soon(.10, () => { bow.to = 0; sets(); }); }}; if (seat.x > .2) { jump(.6); } wake(); return true;
    },
    // He is off, or there again
    off(on) { if (off === on) return; off = on; cap.to = on ? 1 : 0; if (still || first) return; if (!on && napping) startles(); else if (on && !meter && !held && !minding && !absorbed && !ordered) { forget(); rest(); home(() => acts.naps()); } wake(); },
    wakes() { if (still || first) return; if (napping || asleep) { napping = true; startles(); } else { forget(); rest(); acts.hop(); } },
    // Something it says by the way: only its mouth moves along. who: 'kid' for the little one
    mutters(how, who, shape_) { if (still || first) return; if (!meter) wide = who === 'kid' ? null : shape_ || null; if (who === 'kid') { if (lab) murmur = how && {how, kid: true}; } else murmur = how && {how}; if (!murmur && lab) lab.kid.voice = 0; if (!meter) talk.to = murmur && !murmur.kid ? 1 : 0; wake(); },
    throws(which, word) {                     // rock, paper or scissors: its fist goes down twice, and then it shows its hand
      if (still || first || held || meter) return; rouse(); forget(); rest(); aim = null; feel('keen'); for (let i = 0; i < 3; i++) { soon(i * .26, () => stretch([arms[1]], 1.45, 1.30, .85, 'fist')); if (i < 2) soon(.13 + i * .26, () => { stretch([arms[1]], .95, .85, 1.05, 'fist'); squash.v += .7; }); }
      soon(.64, () => { feel('star'); puff(word); squash.v = -1.4; stretch([arms[1]], 1.40, 1.35, .80, ['fist', '', 'two'][which]); arms[1][0].v = 6; }); soon(2.6, () => { point(false); feel(); }); soon(3.6, live); wake();
    },
    // A network of neurons looks at what somebody draws, in light beside it. what: true while it looks, then how sure it is, or null when it need not look any more
    sees(what) {
      if (still || first || held || !lab) return; const en = document.documentElement.lang === 'en'; if (what === true) {
        if (looks_) return; rouse(); forget(); rest(); ordered = looks_ = true; const opens = () => { ordered = looks_ = true; const el = screen(false, 'net', en ? 'looking' : 'đang nhìn'); el.classList.add('busy'); el.querySelector('em').textContent = '…'; feel('keen'); aim = [STAND[0] + .32, STAND[1] + .10, STAND[2] + .30]; stretch([arms[0]], .95, .55, .95); };
        soon(30, live); if (up > 0) soon(.3, opens); else if (away()) home(opens, .55); else opens(); return wake();
      }
      looks_ = false; if (what === null) { forget(); rest(); aim = null; soon(1, live); return wake(); } const el = desk.querySelector('.screen.net:not(.off)'); if (el) { el.classList.remove('busy'); el.classList.toggle('done', what !== '?'); el.querySelector('em').textContent = what; } aim = null; feel(what === '?' ? 'lost' : 'star'); squash.v += 1.4; wake();
    },
    beams(text) {                             // words in light: a name it has just been told, or whatever it was asked to write
      if (still || first || held || !lab) return; rouse(); forget(); rest(); ordered = true; const does = () => {
        ordered = true; aim = hails(3.6, {text}); feel('star'); stretch([arms[1]], 2.2, .35, .30, 'ten'); for (let i = 0; i < 7; i++) soon(.2 + i * .16, () => { arms[1][1].to = i % 2 ? .75 : .05; });
        soon(1.5, () => { stretch(arms, 2.05, .20, .30); feel('laugh'); jump(.8); }); soon(3.7, () => { rest(); aim = null; feel(); }); soon(5.0, live);
      }; if (up > 0) soon(.3, () => this.beams(text)); else if (away()) home(does, .55); else does(); wake();
    },
    writes(text, done) { if (still || first || held) return false; const rows = []; for (const word of text.split(' ')) { const last = rows.at(-1); if (last && last.length + word.length < 20) rows[rows.length - 1] = `${last} ${word}`; else rows.push(word); } letter = rows.slice(0, 9); written = done; this.act('writes'); return true; },      // a letter to him; done: it stands there
    act(what) { if (still || first || held) return; const does = () => { asked = true; acts[what](); asked = false; }; rouse(); forget(); rest(); ordered = true; if (up > 0) soon(.3, () => this.act(what)); else if (away() && !['dials', 'slides'].includes(what)) home(does, .55); else does(); wake(); },      // one of the things it does by itself, asked for
    /* What it says stands on paper next to the place where it is at home. On a wide page it hurries back there, elsewhere it stays where the paper points to. */
    stays() { if (still || first || held || absorbed && (afar || dialing) || !away() && !goal && !seat.to) return; if (out() || dialing) { if (meter) return; forget(); rest(); soon(3.5, live); return home(null, .55); } if (goal?.then) soon(2.5, live); goal = null; seat.to = 0; if (!tall) home(null, .55); }
  };
};
document.dispatchEvent(new Event('robot'));
