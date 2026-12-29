/* The robot guesses a digit that somebody draws. This is a small neural network: three layers of filters and one that decides, @SO@ numbers in all, taught with
   handwritten digits (MNIST) and with ways of writing that are common in Vietnam (nguon/doan/). It runs right here, on the device of whoever draws; nothing is sent anywhere.
   reads(strokes): [[x, y], …] for each stroke, any size, anywhere → {digit, sure, all}; digit is -1 for what is no digit at all. */
'use strict';
window.liveGuess = (() => {
  const N = 28, {min, max, sqrt, exp, hypot} = Math;
  const SHAPES = @HINH@, SCALES = @THANG@;      // of each layer: how it is laid out, and what 1 stands for in the bytes below
  const bytes = Int8Array.from(atob('@MA@'), c => c.charCodeAt(0));
  const net = {}; let at = 0; for (const [name, ...size] of SHAPES) { const n = size.reduce((a, b) => a * b), scale = SCALES[name]; net[name] = Float32Array.from(bytes.subarray(at, at + n), v => v * scale); at += n; }

  // The drawing as the network has learnt to see it: 28 by 28, its longer side 20, its middle in the middle, all lines equally thick
  const inked = (parts, r) => {
    const a = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let near = 99; for (const [x0, y0, x1, y1] of parts) { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, t = l ? max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / l)) : 0; near = min(near, hypot(x - x0 - t * dx, y - y0 - t * dy)); } a[y * N + x] = max(0, min(1, r + .5 - near)); } return a;
  };
  const framed = (strokes, r = 1.35) => {
    const parts = strokes.flatMap(s => s.length < 2 ? [[...s[0], ...s[0]]] : s.slice(1).map((p, i) => [...s[i], ...p])), xs = parts.flatMap(p => [p[0], p[2]]), ys = parts.flatMap(p => [p[1], p[3]]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), k = (20 - 2 * r) / max(x1 - x0, y1 - y0, 1e-6);
    const moved = (dx, dy) => parts.map(([a, b, c, d]) => [(a - (x0 + x1) / 2) * k + dx, (b - (y0 + y1) / 2) * k + dy, (c - (x0 + x1) / 2) * k + dx, (d - (y0 + y1) / 2) * k + dy]), first = inked(moved(13.5, 13.5), r); let sum = 0, cx = 0, cy = 0; first.forEach((v, i) => { sum += v; cx += v * (i % N); cy += v * (i / N | 0); });
    return inked(moved(27 - cx / sum, 27 - cy / sum), r);
  };
  // One layer of filters: w wide each, two steps at a time, and nothing below zero
  const layer = (x, size, deep, weights, bias, w, wide) => {
    const out = (size + 1) >> 1, pad = max(0, (out - 1) * 2 + w - size) >> 1, y = new Float32Array(out * out * wide);
    for (let i = 0; i < out; i++) for (let j = 0; j < out; j++) for (let k = 0; k < wide; k++) { let sum = bias[k]; for (let u = 0; u < w; u++) { const a = i * 2 + u - pad; if (a < 0 || a >= size) continue; for (let v = 0; v < w; v++) { const b = j * 2 + v - pad; if (b < 0 || b >= size) continue; for (let d = 0; d < deep; d++) sum += x[(a * size + b) * deep + d] * weights[((u * w + v) * deep + d) * wide + k]; } } y[(i * out + j) * wide + k] = max(0, sum); } return y;
  };
  const thinks = image => {
    const [, w1, , , a] = SHAPES[0], [, w2, , , b] = SHAPES[2], [, w3, , , c] = SHAPES[4]; let x = layer(image, 28, 1, net.c1, net.b1, w1, a); x = layer(x, 14, a, net.c2, net.b2, w2, b); x = layer(x, 7, b, net.c3, net.b3, w3, c);
    const says = Array.from({length: 11}, (_, k) => { let sum = net.bd[k]; for (let i = 0; i < x.length; i++) sum += x[i] * net.d[i * 11 + k]; return sum; }), top = max(...says), all = says.map(v => exp(v - top)), whole = all.reduce((p, q) => p + q); return all.map(v => v / whole);
  };
  const reads = strokes => { const all = thinks(framed(strokes)), best = all.indexOf(max(...all)); return {digit: best > 9 ? -1 : best, sure: all[best], all}; };
  return {reads, thinks, framed};
})();
