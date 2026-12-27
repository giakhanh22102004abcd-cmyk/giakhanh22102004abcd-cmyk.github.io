/* A small robot keeps him company on the step. It greets whoever comes in, follows them with its eyes and shows where the number is.
   It has a small canvas of its own, laid over the room and drawn for the same eye (see the.js), so the room can rest while it moves.
   The light that reaches the place where it stands, what its glass and plastic mirror, and the soft shade it throws on the oak
   were worked out in the same room, ray by ray, and are kept in one tiny picture (robot.webp).
   Lengths are metres: x to the right, y up from the step, z towards the visitor. */
'use strict';
const robotLight = new Image(); robotLight.src = 'robot.webp?v=1';      // on its way before the room is ready
window.liveRobot = async function ({desk, still, bubble}) {
  const {PI, sin, cos, tan, min, max, abs, sign, hypot, round, pow, sqrt, atan2, random} = Math;
  const HOME = -.62, STAND = [HOME, -.955, -.28], NECK = [0, .186, 0], TOP = .366, LONG = .068, FAR = 2.3;      // where it stands in the room, where its head turns, how long an arm is, how far away the eye is
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), breathe = () => new Promise(done => setTimeout(done));
  const canvas = document.createElement('canvas'); canvas.className = 'robot'; canvas.setAttribute('aria-hidden', 'true');
  const touch = document.createElement('button'); touch.className = 'poke'; touch.tabIndex = -1; touch.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', {alpha: true, antialias: true, depth: true}); if (!gl) throw new Error('no WebGL 2');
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
        const l = hypot(...g) || 1; data.push(...middle.map((c, i) => c + d[i] * r * size[i]), ...g.map(x => x / l), part * 8 + stuff);
      }
      for (let j = 0; j < fine; j++) for (let i = 0; i < fine; i++) { const p = first + j * (fine + 1) + i; index.push(p, p + 1, p + fine + 2, p, p + fine + 2, p + fine + 1); }
    }
  };
  const hose = (part, stuff, r) => {
    const first = data.length / 7, around = 18, along = 14;
    for (let j = 0; j <= along; j++) for (let i = 0; i <= around; i++) { const t = i / around * 2 * PI; data.push(cos(t) * r, -j / along * LONG, sin(t) * r, cos(t), 0, sin(t), part * 8 + stuff); }
    for (let j = 0; j < along; j++) for (let i = 0; i < around; i++) { const p = first + j * (around + 1) + i; index.push(p, p + 1, p + around + 2, p, p + around + 2, p + around + 1); }
  };
  const WHITE = 0, DARK = 1, BLUE = 2;                       // parts: 0 feet, 1 body, 2 head, 3 and 4 the arms
  for (const s of [-1, 1]) {
    blob(0, DARK, [.041 * s, .0165, .012], [.031, .0165, .043], 3.2, 10); blob(0, DARK, [.040 * s, .045, 0], [.0165, .022, .0165], 5, 8, 1);
    blob(2, BLUE, [.1035 * s, .258, -.004], [.0135, .037, .037], 4.5, 12, 0); blob(2, WHITE, [.1165 * s, .258, -.004], [.006, .023, .023], 4, 10, 0);
    blob(1, DARK, [.0665 * s, .149, 0], [.0165, .0165, .0165], 2, 8); hose(s < 0 ? 3 : 4, DARK, .0105); blob(s < 0 ? 3 : 4, WHITE, [0, -.079, 0], [.0175, .0205, .0195], 2.4, 10);
  }
  await breathe();
  blob(1, WHITE, [0, .112, 0], [.070, .062, .056], 2.7, 16); blob(1, DARK, [0, .180, 0], [.026, .016, .026], 4, 8, 1);
  blob(2, WHITE, [0, .258, 0], [.100, .072, .068], 3.4, 26); blob(2, DARK, [0, .340, -.004], [.0034, .020, .0034], 6, 4, 1); blob(2, BLUE, [0, .366, -.004], [.0110, .0110, .0110], 2, 10);
  await breathe();

  const HEAD = `#version 300 es
    precision highp float; precision highp sampler2D;
    uniform vec4 view; uniform vec3 eye, stand; uniform float m, size, mirror, up, bright;
    uniform sampler2D light, sign_; const float PI = 3.14159265, LONG = ${LONG.toFixed(3)};
  `, SEEN = `
    vec4 seen(vec3 p) {                       // as in the room: what lies in the plane of the page stays where it is
      float d = eye.z - p.z, q = d / eye.z; vec2 s = view.zw * q + m * vec2(1., -1.) * (eye.xy * (q - 1.) + p.xy);
      return vec4(s.x / view.x * 2. - q, q - s.y / view.y * 2., (1.2857 * d - 2.2857) / eye.z, q);
    }`;
  const making = [[`
    layout(location=0) in vec3 at; layout(location=1) in vec3 nor; layout(location=2) in float made;
    uniform mat4 joint[3]; uniform vec4 arm[2]; out vec3 here, N, own; flat out float stuff;
    void main() {
      int part = int(made + .5) / 8; stuff = made - float(part * 8); own = at; vec3 p = at, n = nor;
      if (part > 2) {                         // an arm is a hose that bends evenly: how it leaves the shoulder, how much it bends, how far it points forward
        vec4 a = arm[part - 3]; float s = clamp(-at.y / LONG, 0., 1.), over = max(0., -at.y - LONG), side = part == 3 ? -1. : 1., t = a.x + a.y * s, half_ = a.y * s * .5, mid = a.x + half_;
        vec2 along = vec2(sin(t), -cos(t)), out_ = vec2(cos(t), sin(t)), c = LONG * s * (abs(half_) < .001 ? 1. : sin(half_) / half_) * vec2(sin(mid), -cos(mid)) + out_ * at.x + along * over, k = out_ * nor.x - along * nor.y;
        if (over > 0. || at.y > 0.) c += vec2(0.);
        vec3 X = vec3(side * cos(a.z), 0., sin(a.z)), Z = vec3(-side * sin(a.z), 0., cos(a.z));
        p = vec3(side * .0665, .149, 0.) + X * c.x + vec3(0., c.y, 0.) + Z * at.z; n = X * k.x + vec3(0., k.y, 0.) + Z * nor.z; part = 1;
      }
      p = (joint[part] * vec4(p, 1.)).xyz * size; n = mat3(joint[part]) * n;
      p.y += up; if (mirror > 0.) { p.y = -p.y; n.y = -n.y; }
      here = stand + p; N = n; gl_Position = seen(here);
    }`, `
    in vec3 here, N, own; flat in float stuff; out vec4 o;
    uniform vec4 lump[2], gaze; uniform vec2 mouth; uniform float tell, spark;      // mouth: how much of it is to be seen, and how wide it is open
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
    float eyes(vec2 p) {                      // two bars that open and close, or two bows when it is glad
      p -= gaze.xy + vec2(0., .0115 * mouth.x); p.x = abs(p.x) - .0310; float h = max(.0225 * gaze.z, .0016), bar = pad(p, vec2(.0130, h), min(.0130, h)), bow; vec2 q = vec2(abs(p.x), p.y + .0130);
      bow = (.40 * q.x > .9165 * q.y ? length(q - .0170 * vec2(.9165, .40)) : abs(length(q) - .0170)) - .0050; if (gaze.w <= 0.) return bar;
      return mix(bar, bow, gaze.w);
    }
    float lips(vec2 p) { p -= vec2(gaze.x * .7, gaze.y * .5 - .0240); vec2 h = vec2(.0165 - .0040 * mouth.y, .0021 + .0125 * mouth.y) * mix(.25, 1., mouth.x); return pad(p, h, min(h.x, h.y)); }      // while it speaks
    void main() {
      vec3 n = normalize(N), E = normalize(eye - here), p = (here - stand) / size; if (mirror > 0.) { p.y = -p.y; vec3 g = eye + (here - eye) * (stand.y - eye.y) / (here.y - eye.y); if (g.z > .006 || here.y > stand.y) discard; }
      float nook = 1.; for (int i = 0; i < 2; i++) { vec3 d = lump[i].xyz - p; float l = length(d), h = max(l / lump[i].w, 1.); nook *= 1. - .85 * clamp(dot(n, d / l), 0., 1.) / (h * h); }
      nook *= mix(1., .30 + .70 * smoothstep(0., .15, p.y), clamp(.45 - .65 * n.y, 0., 1.));
      vec3 r = reflect(-E, n), sky = falls(n) * nook, c; float F = pow(1. - clamp(dot(E, n), 0., 1.), 5.);
      if (stuff < .5) c = vec3(.80, .795, .785) * sky + (around(r, 1.) * (.020 + .40 * F) + around(r, 0.) * .022) * nook;
      else if (stuff < 1.5) c = vec3(.026, .027, .030) * sky + around(r, 1.) * (.030 + .35 * F) * nook;
      else c = vec3(.0035, .026, .40) * sky + around(r, 0.) * (.030 + .60 * F) * nook + spark * vec3(.02, .10, .30) * step(.35, own.y);
      if (stuff < .5 && own.y > .05 && own.y < .18 && own.z > .02) {      // his mark on its chest
        vec2 f = (own.xy - vec2(0., .1185)) / .0360; float mark = texture(sign_, vec2(.75 + .5 * f.x, .5 - f.y)).r * step(abs(f.x), .49) * step(abs(f.y), .49);
        c = mix(c, vec3(.0035, .026, .40) * sky + around(r, 1.) * .03 * nook, mark);
      }
      vec3 shown = vec3(0.); float lit = 0.;
      if (stuff < .5 && own.y > .18 && own.z > .02 && abs(own.x) < .1) {      // its face is a pane of dark glass, let into the shell
        vec2 f = own.xy - vec2(0., .2575); float d = pad(f, vec2(.0790, .0520), .0370), w = max(fwidth(d), 1e-5), glass = clamp(.5 - d / w, 0., 1.), rim = exp(-max(d, 0.) / .0022);
        vec3 inside = vec3(.0008, .0010, .0016) + around(r, 0.) * (.020 + .60 * F);
        c = mix(c * (1. - .50 * rim), inside, glass);
        float e = eyes(f); if (mouth.x > .02) e = min(e, lips(f)); float we = max(fwidth(e), 1e-5), on = clamp(.5 - e / we, 0., 1.), halo = .30 * exp(-max(e, 0.) / .0052);
        float sign1 = texture(sign_, vec2(.25 + f.x / .1720, .5 - f.y / .0860)).r * step(abs(f.x), .042) * step(abs(f.y), .042);
        lit = glass * mix(on, sign1, tell); shown = vec3(.90, .97, 1.); c += glass * (1. - tell) * halo * vec3(.004, .017, .030);
      }
      c = mix(film(c * bright), shown, lit);
      o = vec4(c, 1.) * (mirror > 0. ? mirror * smoothstep(.13, .0, p.y) : 1.);
    }`], [`
    out vec2 at; void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec3 p = vec3(stand.x + mix(-.3024, .4176, at.x), stand.y + .0004, mix(-.59, .01, at.y)); gl_Position = seen(p); }`, `
    in vec2 at; out vec4 o; uniform float lifted;
    float foot(vec2 p, float s) { vec2 q = abs(p - vec2(stand.x + .041 * s * size, stand.z + .012 * size)) / size - vec2(.031, .043) + .022; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .022; }
    void main() {                             // the shade under it; the light that is left was measured with and without it
      vec2 p = vec2(stand.x + mix(-.3024, .4176, at.x), mix(-.59, .01, at.y)), k = clamp(at, vec2(.008, .016), vec2(.992, .984)); float s = pow(textureLod(light, vec2(.5 + k.x * .5, 2./3. + k.y / 3.), 0.).r, 2.2), d = min(foot(p, -1.), foot(p, 1.));
      s = mix(1., s, 1. - .75 * lifted) * (1. - .62 * exp(-max(d, 0.) / (.0050 + .05 * lifted)) * (1. - .8 * lifted));
      vec2 e = smoothstep(vec2(0.), vec2(.10, .12), min(at, 1. - at)); o = vec4(0., 0., 0., (1. - pow(s, .55)) * e.x * smoothstep(0., .1, at.y) * smoothstep(1., .985, at.y));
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
  const [itself, shade] = making, vao = gl.createVertexArray(), nothing = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); [[3, 0], [3, 12], [1, 24]].forEach(([n, from], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, from); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); const count = index.length;
  const texture = (unit, image, soft) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); if (soft) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  texture(0, robotLight);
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
  const yaw = spring(.23, 80, 13.5), nod = spring(.12, 90, 15), lean = spring(0, 60, 9), turn = spring(.10, 34, 10), eyeX = spring(0, 420, 38), eyeY = spring(0, 420, 38), open = spring(0, 900, 56), glad = spring(0, 300, 34), tell = spring(0, 300, 34), talk = spring(0, 260, 30), spark = spring(0, 60, 14), squash = spring(0, 420, 17), swing = spring(0, 74, 6.5), bow = spring(0, 80, 15), pullX = spring(0, 420, 30), pullY = spring(0, 420, 30);
  const arms = [spring, spring].map(s => [s(.30, 90, 13), s(-.12, 110, 12), s(.25, 90, 15)]), springs = [yaw, nod, lean, turn, open, glad, tell, talk, spark, squash, swing, bow, ...arms.flat()];
  let held = null, finger = false, hung = false, drift = 0, dropped = 0, tipped = 0;      // the hand that holds it, whether it is a finger, whether it hangs by its antenna, how fast it flies to the side, when it was let go; how far the phone is tipped to the side
  let up = 0, rise = 0, wave = 0, whirl = 0, aim = null;
  // where things are: the scale of the page, and where on it the eye looks straight ahead
  let m = 0, ox = 0, oy = 0, eye = [0, 0, 0], box = null; const size = 1;
  const mul = (a, b) => { const c = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.push(a[j] * b[i * 4] + a[j + 4] * b[i * 4 + 1] + a[j + 8] * b[i * 4 + 2] + a[j + 12] * b[i * 4 + 3]); return c; };
  const joint = ([x, y, z], a, b, c, sx = 1, sy = 1) => {      // turned about a point: a to the side, b up, c over; and squeezed
    const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)], r = [ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc, -ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc, sa * cb, -sb, ca * cb], k = r.map((v, i) => v * (i > 2 && i < 6 ? sy : sx));
    return [k[0], k[1], k[2], 0, k[3], k[4], k[5], 0, k[6], k[7], k[8], 0, x - k[0] * x - k[3] * y - k[6] * z, y - k[1] * x - k[4] * y - k[7] * z, z - k[2] * x - k[5] * y - k[8] * z, 1];
  };
  const move = (a, [x, y, z]) => [a[0] * x + a[4] * y + a[8] * z + a[12], a[1] * x + a[5] * y + a[9] * z + a[13], a[2] * x + a[6] * y + a[10] * z + a[14]];
  const give = (at, values) => { for (const what in values) if (at[what] !== undefined) { const v = values[what]; if (typeof v === 'number') gl.uniform1f(at[what], v); else if (what === 'joint') gl.uniformMatrix4fv(at[what], false, v); else if (what === 'arm' || what === 'lump') gl.uniform4fv(at[what], v); else gl[`uniform${v.length}fv`](at[what], v); } };
  function paint() {
    if (!box || gl.isContextLost()) return;
    const s = squash.x, base = mul(joint([0, hung ? TOP : 0, 0], 0, 0, swing.x), joint([0, 0, 0], turn.x + 2 * PI * whirl * whirl * (3 - 2 * whirl), 0, 0, 1 + s * .35, 1 - s * .7)), body = mul(base, joint([0, .06, 0], (yaw.x - turn.x) * .22, bow.x * .42 - nod.x * .06, lean.x * .5)), head = mul(body, joint(NECK, (yaw.x - turn.x) * .78, bow.x * .30 - nod.x, lean.x - (hung ? 0 : swing.x * .5))), [w, h] = [canvas.width, canvas.height];
    const values = {view: [box.w, box.h, ox - box.x, oy - box.y], m, eye, stand: STAND, size, up, bright: 10.4, joint: [...base, ...body, ...head], arm: arms.flatMap(([a, b, c]) => [a.x + (hung ? 0 : abs(swing.x) * 2.2), b.x, c.x, 0]), lump: [...move(body, [0, .112, 0]), .060, ...move(head, [0, .258, 0]), .080], gaze: [eyeX.x, eyeY.x, clamp(open.x, 0, 1.3), clamp(glad.x)], tell: clamp(tell.x), mouth: [clamp(talk.x), voice], spark: clamp(spark.x), lifted: clamp(up / .12), mirror: 0};
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const use = ({p, at}, more) => { gl.useProgram(p); gl.uniform1i(at.light, 0); if (at.sign_) gl.uniform1i(at.sign_, 1); give(at, {...values, ...more}); };
    gl.disable(gl.DEPTH_TEST); use(shade); gl.bindVertexArray(nothing); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(vao); use(itself, {mirror: .16}); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); gl.clear(gl.DEPTH_BUFFER_BIT);
    use(itself); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  const project = ([x, y, z]) => { const q = (FAR - z) / FAR; return [ox + m * x / q, oy - m * y / q]; };      // seen from the usual place
  // The part of the page its canvas takes, on whole dots of the screen. For a jump from high up it reaches higher.
  let reach = 0, fitted = 0;
  function fit() {
    const dpr = devicePixelRatio || 1, k = dpr * (dpr < 2 ? 2 : 1), snap = v => round(v * dpr) / dpr, [x0] = project([STAND[0] - .36, 0, .01]), [, y1] = project([STAND[0] + .46, STAND[1], .02]), [, ys] = project([STAND[0], STAND[1] + .50 + reach, STAND[2]]), x = snap(x0), y = snap(ys - .03 * m), w = snap(.84 * m), h = snap(y1 - ys + .06 * m), dots = [round(w * k), round(h * k)];
    box = {x, y, w, h}; Object.assign(canvas.style, {left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px'}); if (canvas.width !== dots[0] || canvas.height !== dots[1]) [canvas.width, canvas.height] = dots; fitted = STAND[0];
    const [bx, by] = project([STAND[0], STAND[1] + .37, STAND[2]]), [, bottom] = project([0, STAND[1], STAND[2] + .05]), wide = .27 * m / 1.12; Object.assign(touch.style, {left: bx - wide / 2 + 'px', top: by + 'px', width: wide + 'px', height: bottom - by + 'px'});
    if (bubble) { const [l, t] = project([STAND[0] - .125, STAND[1] + .325, STAND[2]]), [r] = project([STAND[0] + .125, 0, STAND[2]]); for (const [k, v] of [['--l', l], ['--r', r], ['--t', t]]) bubble.style.setProperty(k, v.toFixed(1) + 'px'); bubble.classList.toggle('brief', m < parseFloat(getComputedStyle(desk).getPropertyValue('--word'))); }      // what it is asked to speak with hangs beside its head
  }

  /* What it does. Where it looks is a point in the room, or nothing in particular: then it is the visitor. */
  const clock = () => performance.now() / 1000, HIM = [.12, .02, -.2], plan = [], soon = (after, act) => plan.push({at: clock() + after, act}), forget = () => { plan.length = 0; };
  const spot = (x, y) => [(x - ox) / m, (oy - y) / m, .5], middle = el => { const a = desk.getBoundingClientRect(), b = el.getBoundingClientRect(); return b.width ? spot(b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top) : null; };
  function look() {
    const [x, y, z] = aim || [eye[0], eye[1], FAR], a = atan2(x - STAND[0], z - STAND[2]), b = atan2(y - STAND[1] - .26 - up, hypot(x - STAND[0], z - STAND[2]));
    yaw.to = clamp(a, -1, 1.1); nod.to = clamp(b * .8, tell.to ? -.26 : -.44, .34); turn.to = clamp(a * .4, -.3, .42); eyeX.to = clamp((a - yaw.x) * .034, -.021, .021); eyeY.to = clamp((b - nod.x) * .030, -.014, .012);
  }
  let blinks = 0, idle = 0, seen = 0, asleep = false, left = 0, lit = '', meter = null, voice = 0;      // lit: which word of the line about his work it is speaking of; meter: tells how loud it is while it speaks, voice: how wide its mouth is open
  const blink = () => { open.to = .02; soon(.10, () => { open.to = 1; }); }, field = which => { if (which !== lit) desk.dispatchEvent(new CustomEvent('field', {detail: lit = which})); }, say = which => { field(which === 'sprout' ? 'farm' : which === 'pulse' ? 'health' : ''); if (which) { if (drawn !== which && tell.x > .5) tell.x = .15; if (drawn !== which || !tell.to) { began = clock(); ink = 0; } draw(which); } tell.to = which ? 1 : 0; }, rest = () => { aim = null; glad.to = 0; say(''); point(false); lean.to = bow.to = 0; };
  const stretch = (which, ...how) => which.forEach(([a, b, c]) => { [a.to, b.to, c.to] = how; }), point = on => on ? stretch([arms[0]], 1.18, .06, 1.05) : stretch(arms, .30, -.12, .25);
  const jump = v => { squash.to = .10; soon(.09, () => { squash.to = 0; squash.v = -1.6; rise = v; up = .0005; }); };
  function step(dt) {
    look();
    if (held) {                               // it hangs by its antenna, and what is below stays behind when the hand moves on
      const t = clock(); pullX.to = held.x; pullY.to = held.y; pullX.step(dt); pullY.step(dt); STAND[0] = pullX.x; up = max(.0005, pullY.x); rise = 0; swing.to = clamp(-pullX.v * .30, -.75, .75); open.to = 1.22;
      arms.forEach(([a, b, c], i) => { a.to = 2.05 + .30 * sin(t * 12 + i * 2.4); b.to = .45 * sin(t * 9 + i); c.to = .15; });
    } else if (up > 0) {
      rise -= 7.5 * dt; up += rise * dt; STAND[0] = within(STAND[0] + drift * dt);
      if (up <= 0) { up = 0; squash.v = min(3.2, -rise * 2.1); if (hung) { STAND[0] += TOP * sin(swing.x); hung = false; const hard = clamp(-rise / 2.5); if (hard > .35) { desk.dispatchEvent(new CustomEvent('thud', {detail: hard})); if (finger) navigator.vibrate?.(round(4 + 12 * hard)); } } if (rise < -1.3) { rise *= -.22; up = .0005; drift *= .4; } else rise = drift = 0; if (reach) { reach = 0; fit(); } }
    }
    if (!hung) swing.to = tipped;
    if (wave > 0) { const [a, b, c] = arms[0]; wave -= dt; if (wave > 0) { a.to = 1.86; c.to = .15; b.to = .55 + .52 * sin(wave * 15); lean.to = -.07; } else { a.to = .30; b.to = -.12; c.to = .25; lean.to = 0; } }
    whirl = max(0, whirl - dt / .44); let busy = held || up > 0 || wave > 0 || whirl > 0 ? 1 : 0; for (const s of springs) busy = max(busy, s.step(dt)); return max(busy, 20 * eyeX.step(dt), 20 * eyeY.step(dt));
  }
  const within = x => clamp(x, max(HOME - .36, -ox / m * (FAR - STAND[2]) / FAR + .13), HOME + .17);      // as far as the step is free: not over the edge of the page, not into his shoes
  // Put down somewhere else, it goes home in small hops.
  const trot = () => {
    if (held) return; if (up > 0) return soon(.2, trot); const d = HOME - STAND[0]; if (abs(d) < .01) { STAND[0] = HOME; aim = null; glad.to = 1; soon(1.1, () => { glad.to = 0; }); soon(3, live); return wake(); }
    const stride = clamp(d, -.09, .09); aim = [STAND[0] + sign(d) * .8, STAND[1] + .24, .1]; jump(.85); soon(.092, () => { drift = stride / .2267; }); soon(.44, trot); wake();
  };
  const doze = () => { asleep = true; rest(); aim = [STAND[0] + .1, STAND[1] - .2, .5]; open.to = .02; spark.to = 0; };      // nobody there for a while: it nods off, and nothing is drawn any more
  const rouse = () => { seen = clock(); if (!asleep) return; asleep = false; aim = null; open.to = 1; squash.v = -.8; forget(); soon(3, live); };
  function live() {                           // left alone, it blinks, and now and then looks about
    if (clock() - seen > 75) return doze(); if (abs(STAND[0] - HOME) > .01 && !up) return trot();
    blink(); if (!(++blinks % 3) && !aim && !tell.to) { const what = ++idle % 4; if (what === 3 && works()) return soon(8, live); const [where, long] = [[HIM, 1.5], [number(), 1.3], [places(), 1.7], [HIM, 1.5]][what]; aim = where; if (what === 2) desk.dispatchEvent(new Event('glance')); if (what === 1) desk.dispatchEvent(new Event('number')); soon(long, () => { if (aim === where) aim = null; }); if (what === 1) soon(.4, () => { lean.to = .09; }), soon(long, () => { lean.to = 0; }); }
    soon(2.4 + random() * 3.6, live);
  }
  const number = () => middle(desk.querySelector('.number')), places = () => middle(desk.querySelector('.shelf'));
  // What he works on: it looks at the two words, one after the other, and its face shows a seedling and then a heartbeat
  const works = () => {
    const [farm, health] = ['.farm', '.health'].map(word => [...desk.querySelectorAll(word)].map(middle).find(Boolean)); if (!farm || !health) return false;
    aim = farm; say('sprout'); soon(2.0, () => { aim = health; say('pulse'); }); soon(4.3, rest); return true;
  };

  let frame = 0, nap = 0, last = 0, there = true, gone = false, first = true;
  const wake = () => { clearTimeout(nap); if (!frame && !gone && !still && there && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  function loop(now) {
    frame = 0; if (gone) return; const dt = clamp((now - last) / 1000, 0, .05); last = now; let busy = 0;
    for (const t = clock(), due = plan.filter(p => p.at <= t); due.length;) { const p = due.shift(); plan.splice(plan.indexOf(p), 1); p.act(); }
    if (held) carry(); for (let n = 4; n--;) busy = step(dt / 4);
    if (meter) { busy = 1; seen = clock(); voice += (clamp(meter()) - voice) * min(1, dt * 26); if (!held && !up) squash.to = -.035 * voice; } else if (voice) voice = voice < .01 ? 0 : voice * .8;
    if (tell.to && alive()) { ink = clock() - began; draw(drawn); if (ink < 1 || drawn === 'pulse') busy = 1; }
    if (fitted !== STAND[0]) fit(); paint(); if (!there || document.hidden) return;
    if (busy > .004) frame = requestAnimationFrame(loop); else if (plan.length) nap = setTimeout(wake, max(0, (min(...plan.map(p => p.at)) - clock()) * 1000));
  }
  const ears = new AbortController(), hear = (who, what, act) => who.addEventListener(what, act, {passive: true, signal: ears.signal});
  const leave = () => { gone = true; cancelAnimationFrame(frame); clearTimeout(nap); ears.abort(); watch.disconnect(); canvas.remove(); touch.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const watch = new IntersectionObserver(([entry]) => { there = entry.isIntersecting; wake(); }); watch.observe(canvas);
  hear(document, 'visibilitychange', () => { if (document.hidden) { left = clock(); drop(); return; } if (!first && !still && clock() - left > 12) { rouse(); wave = 1.2; glad.to = 1; soon(1.5, () => { glad.to = 0; }); } wake(); });      // welcome back
  hear(canvas, 'webglcontextlost', leave); hear(desk, 'lost', leave);

  /* It can be picked up: by the mouse at once, by a finger that rests on it for a moment. A finger that moves on scrolls the page, as anywhere else. */
  let hand = null; const HIGHEST = .42;
  const grip = () => { const a = desk.getBoundingClientRect(), q = (FAR - STAND[2]) / FAR; return [(hand.x - a.left - ox) / m * q - eye[0] * (q - 1), (oy + a.top - hand.y) / m * q - eye[1] * (q - 1)]; };      // where in the room, as far away as it stands, the hand is
  const carry = () => { const [x, y] = grip(); held.x = within(x + held.dx); held.y = clamp(y + held.dy, .02, HIGHEST); };
  const lift = () => {
    rouse(); forget(); rest(); wave = whirl = 0; const [x, y] = grip(); held = {x: STAND[0], y: max(up, .03), dx: STAND[0] - x, dy: up - y}; pullX.x = STAND[0]; pullY.x = up; pullX.v = pullY.v = 0;
    hung = true; reach = HIGHEST; fit(); touch.classList.add('held'); touch.dataset.known = '1'; finger = hand.finger; if (finger) navigator.vibrate?.(14); wake();
  };
  const drop = () => {
    if (hand) clearTimeout(hand.wait); hand = null; if (!held) return; held = null; dropped = clock(); touch.classList.remove('held');
    rise = clamp(pullY.v * .7, -1, sqrt(15 * max(0, HIGHEST - up))); drift = clamp(pullX.v * .5, -1, 1); swing.to = 0; open.to = 1; point(false); soon(.9, trot); wake();
  };
  // Under the mouse it holds up its arms: it would like to be picked up.
  hear(touch, 'pointerenter', event => { if (event.pointerType !== 'mouse' || still || first || held || up > 0) return; rouse(); say(''); stretch(arms, 1.95, .25, .20); glad.to = 1; wake(); });
  hear(touch, 'pointerleave', () => { if (held || !glad.to) return; point(false); glad.to = 0; wake(); });
  hear(touch, 'pointerdown', event => {
    event.stopPropagation(); if (still || first || event.button || hand) return; const finger = event.pointerType === 'touch', {pointerId: id, clientX: x, clientY: y} = event; hand = {id, x, y, from: [x, y], finger};
    if (finger) hand.wait = setTimeout(() => { if (hand) lift(); }, 230); else touch.setPointerCapture(id);
  });
  hear(touch, 'pointermove', event => {
    if (event.pointerId !== hand?.id) return; if (!hand.finger && !event.buttons) return drop(); [hand.x, hand.y] = [event.clientX, event.clientY];      // no button down any more: it was let go somewhere else
    if (!held) { if (hypot(hand.x - hand.from[0], hand.y - hand.from[1]) < 6) return; if (hand.finger) return drop(); lift(); }
    wake();
  });
  for (const what of ['pointerup', 'pointercancel', 'lostpointercapture']) hear(touch, what, event => { if (event.pointerId === hand?.id) drop(); });
  hear(window, 'blur', drop);
  for (const what of ['touchmove', 'contextmenu']) touch.addEventListener(what, event => { if (held) event.preventDefault(); }, {passive: false, signal: ears.signal});

  let away = 0, waved = clock();
  return {
    canvas, touch, leave,
    cost() { const dot = new Uint8Array(4), t = performance.now(); paint(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return performance.now() - t; },      // how long one picture of it takes
    /* Held still, for a picture of it */
    pose({hands = [], sign: which = '', ...o}, ...where) {
      ink = 9;
      forget(); clearTimeout(nap); cancelAnimationFrame(frame); if (where.length) { [m, ox, oy] = where; eye = [0, 0, FAR]; } up = o.up || 0; reach = max(0, up - .02); aim = null; fit(); look(); if (which) draw(which);
      const all = {yaw, nod, lean, turn, open, glad, tell, spark, bow, eyeX, eyeY}, rest_ = {yaw: yaw.to, nod: nod.to, turn: turn.to, open: 1, tell: +!!which}; for (const what in all) all[what].x = o[what] ?? rest_[what] ?? 0;
      arms.forEach((arm, i) => arm.forEach((s, k) => { s.x = hands[i]?.[k] ?? [.30, -.12, .25][k]; })); squash.x = 0; gone = true; paint();
    },
    /* The room tells for which eye it was drawn, and where everything is. */
    at(m_, ox_, oy_, eye_) {
      if (gone) return; const moved = m !== m_ || ox !== ox_ || oy !== oy_, turned = eye[0] !== eye_[0] || eye[1] !== eye_[1]; if (!moved && !turned) return;
      [m, ox, oy, eye] = [m_, ox_, oy_, [...eye_]]; if (moved) fit();
      if (still) { look(); for (const s of [...springs, eyeX, eyeY]) s.x = s.to; open.x = 1; eyeX.x = eyeY.x = 0; paint(); } else if (first) return; else { paint(); wake(); }
    },
    /* It drops onto the step, opens its eyes, looks up at him, waves, shows where the number is, and then turns to the places where one finds him (glance: they answer). told: what the page does at the number; hello: the sign of the place somebody comes from, which it shows while it waves. */
    enter(told, hello) {
      if (still) return told(); first = false; seen = clock(); reach = .24; fit(); up = .24; rise = 0; aim = null; paint();
      soon(.55, () => { open.to = 1; spark.to = 1; }); soon(.80, () => { spark.to = 0; }); soon(1.05, () => { aim = HIM; }); soon(2.0, () => { aim = null; }); soon(2.15, () => { wave = 1.5; if (hello) say(hello); else glad.to = 1; }); soon(3.75, () => { glad.to = 0; say(''); aim = number(); });
      soon(4.0, () => { point(true); say('phone'); told(); }); soon(5.7, rest);
      const then = [...desk.querySelectorAll('.farm')].some(word => word.offsetWidth) ? 4.8 : 0; soon(6.1, () => { if (!aim) works(); });
      soon(6.2 + then, () => { if (aim) return; const where = aim = places(); desk.dispatchEvent(new Event('glance')); soon(1.8, () => { if (aim === where) aim = null; }); }); soon(9 + then, live); wake();
    },
    /* The pointer, or something on the page, that it follows for a while */
    follow(x, y) { if (still || first || held || meter) return; rouse(); const a = desk.getBoundingClientRect(); aim = spot(x - a.left, y - a.top); clearTimeout(away); away = setTimeout(() => { aim = null; }, 2600); wake(); },
    // On its face: one of its own signs, a word, or a picture; el: what it looks at; long: for how many seconds; points: with its arm as well
    shows(which, el, long = 0, points = which === 'phone') { if (still || first || held || meter) return; rouse(); forget(); soon(max(3, long + 2), live); if (el) aim = middle(el); wave = min(wave, .01); say(which); point(points); if (which === 'tick') { jump(.62); } if (long) { const where = aim; soon(long, () => { say(''); point(false); }); soon(long + 1.4, () => { if (aim === where) rest(); }); } wake(); },
    // The phone is tipped to the side, from -1 to 1: it stays upright, and holds out its arms to do so
    tip(x) { if (still || first || asleep) return; tipped = x * .24; wake(); },
    rests() { if (still || first || held || meter) return; rest(); wake(); },
    waves() { if (still || first || held || meter || asleep || up > 0 || clock() - waved < 20) return; waved = clock(); rest(); wave = 1.3; glad.to = 1; soon(1.4, () => { glad.to = 0; }); wake(); },      // not at every turn
    // It holds his card up to the visitor, with a little hop. Says whether it could.
    gives() { if (still || first || held || meter || up > 0) return false; rouse(); forget(); rest(); aim = null; reach = .10; fit(); paint(); jump(1.15); stretch(arms, 2.05, .18, .30); glad.to = 1; soon(.75, () => { point(false); }); soon(1.6, () => { glad.to = 0; }); soon(3.4, live); wake(); return true; },
    // It speaks, for as long as there is somebody who tells how loud it is: from 0 to 1. What it does meanwhile it is told as well.
    talks(how) {
      if (still || first) return; meter = how; rouse(); forget(); rest(); talk.to = how ? 1 : 0; if (how) { if (!held && !up) jump(.62); } else { squash.to = 0; field(''); glad.to = 1; soon(1.2, () => { glad.to = 0; }); soon(4, live); } wake();
    },
    does(what) {
      if (still || first || held || !meter) return; point(false); wave = min(wave, .01); field(what === 'farm' || what === 'health' ? what : ''); glad.to = 0;
      if (what === 'hello') { aim = null; wave = 1.3; } else if (what === 'him') { aim = HIM; stretch([arms[1]], .95, .30, .70); } else if (what === 'number') { aim = number(); point(true); } else if (what === 'call') { aim = middle(desk.querySelector('.call')); point(true); }
      else if (what === 'you') aim = null; else aim = [...desk.querySelectorAll('.' + what)].map(middle).find(Boolean) || null;
      wake();
    },
    // Somebody keeps his number or passes him on: two hops, a heart on its face, and then it bows
    thanks() { if (still || first || held || meter || up > 0) return; rouse(); forget(); rest(); aim = null; wave = 0; reach = .10; fit(); paint(); say('heart'); stretch(arms, 1.95, .25, .20); jump(1.15); soon(.50, () => jump(.95)); soon(1.05, () => { point(false); }); soon(1.35, () => { bow.to = 1; }); soon(2.15, () => { bow.to = 0; }); soon(3.0, () => { say(''); glad.to = 1; }); soon(3.9, () => { glad.to = 0; }); soon(5.6, live); wake(); },
    poke(told) { if (still || first || meter || up > 0 || clock() - dropped < .5) return; rouse(); forget(); rest(); reach = .10; fit(); paint(); jump(1.5); soon(.09, () => { whirl = 1; }); glad.to = 1; soon(1.0, () => { glad.to = 0; aim = number(); point(true); say('phone'); told(); }); soon(2.9, rest); soon(4.5, live); wake(); }
  };
};
