// ar-anh.mjs <thư mục web> <thư mục ra> [playwright]   Bốn tấm ảnh dán lên robot AR: mặt kính, ánh mắt, áo vest, tấm biển tên và số; vẽ bằng đúng phông chữ và dấu GK của trang.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [,, root, out, where = '/opt/npm-tools/node_modules/'] = process.argv, { chromium } = createRequire(where)('playwright');
const font = (tap, nang) => `data:font/woff2;base64,${fs.readFileSync(path.join(root, `bio/be-vietnam-pro-${tap}-${nang}-normal.woff2`)).toString('base64')}`, co = nang => fs.existsSync(path.join(root, `bio/be-vietnam-pro-latin-${nang}-normal.woff2`));
const DAU = fs.readFileSync(path.join(root, 'bio/robot.js'), 'utf8').match(/mark: '([^']+)'/)[1];
const b = await chromium.launch({channel: 'chrome'}), p = await b.newPage(); const nhe = co(400) ? 400 : 700;
await p.setContent(`<style>${[700, nhe].flatMap(n => [['vietnamese', 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F']].map(([t, r]) => `@font-face{font-family:Be;font-weight:${n};src:url(${font(t, n)}) format('woff2');unicode-range:${r}}`)).join('')}</style><b style="font:700 40px Be">Đặng Gia Khánh 0941</b><i style="font:${nhe} 40px Be">AI Engineer Đà Nẵng</i>`);
const anh = await p.evaluate(async ([nhe, dau]) => {
  await document.fonts.load('700 60px Be', 'Đặng Gia Khánh 0941 761 768'); await document.fonts.load(`${nhe} 60px Be`, 'AI Engineer, Đà Nẵng'); await document.fonts.ready;
  const tam = (w, h, ve) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ve(g, w, h); return c; };
  // mặt: x từ -.1 tới .1, y từ .186 tới .330 (mét)
  const W = 1024, H = 737, K = W / .2, X = x => (x + .1) * K, Y = y => (.330 - y) * K, mat = (g, mau) => { g.fillStyle = g.strokeStyle = mau; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(X(.031 * s - .0128), Y(.2560 + .0225), .0256 * K, .0450 * K, .0128 * K); g.fill(); g.lineWidth = .0046 * K; g.beginPath(); g.moveTo(X(.031 * s - .0112), Y(.2902)); g.quadraticCurveTo(X(.031 * s), Y(.2950), X(.031 * s + .0112), Y(.2902)); g.stroke(); }
    g.lineWidth = .0038 * K; g.beginPath(); g.moveTo(X(-.0085), Y(.2282)); g.quadraticCurveTo(X(0), Y(.2212), X(.0085), Y(.2282)); g.stroke(); };
  const kinh = (g, r) => { g.beginPath(); g.roundRect(X(-.079 - r), Y(.2575 + .052 + r), (.158 + 2 * r) * K, (.104 + 2 * r) * K, (.037 + r) * K); };
  const face = tam(1024, 1024, g => { g.scale(1, 1024 / H); g.fillStyle = 'rgb(231,230,229)'; g.fillRect(0, 0, W, H); for (let i = 5; i > 0; i--) { kinh(g, .0007 * i); g.fillStyle = `rgba(60,62,66,${.16})`; g.fill(); } kinh(g, 0); const n = g.createLinearGradient(0, Y(.31), 0, Y(.205)); n.addColorStop(0, '#20232a'); n.addColorStop(.45, '#0c0d11'); n.addColorStop(1, '#08090c'); g.fillStyle = n; g.fill(); mat(g, '#e6f8ff'); });
  const eyes = tam(512, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.scale(.5, 512 / H); mat(g, '#dff5ff'); });
  // áo vest nhìn thẳng từ trước, như trong robot.js: x từ -.08 tới .08, y từ .056 tới .176 (mét)
  const coat = tam(1024, 768, g => {
    const k = 6400, x = v => (v + .08) * k, y = v => (.176 - v) * k, muot = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, t = v => Math.min(1, Math.max(0, (v - .1060) / .0620)), ho = v => .0262 * t(v) ** .82, ve = v => ho(v) + .0205 * muot(0, .5, t(v)) * (1 - .42 * muot(.70, .78, t(v))), cv = v => v > .1590 ? .0080 : .0094 - .0046 * muot(.108, .157, v);
    const hinh = (rong, tu = .1060, toi = .178) => { g.beginPath(); for (let v = tu; v <= toi; v += .0004) g.lineTo(x(rong(v)), y(v)); for (let v = toi; v >= tu; v -= .0004) g.lineTo(x(-rong(v)), y(v)); g.closePath(); };
    g.fillStyle = 'rgb(32,32,35)'; g.fillRect(0, 0, 1024, 768); hinh(ve); g.fillStyle = 'rgb(48,49,53)'; g.fill(); g.strokeStyle = 'rgb(14,14,16)'; g.lineWidth = 3.4; g.stroke();      // ve áo
    g.save(); hinh(ho); g.clip(); g.fillStyle = 'rgb(224,226,231)'; g.fillRect(0, 0, 1024, 768); hinh(ho); g.strokeStyle = 'rgba(70,74,84,.30)'; for (const w of [14, 34, 60]) { g.lineWidth = w; g.stroke(); }      // sơ mi, tối dần vào mép ve
    hinh(cv, .1000); g.clip(); g.fillStyle = 'rgb(18,45,170)'; g.fillRect(0, 0, 1024, 768); g.strokeStyle = 'rgb(112,134,212)'; g.lineWidth = 19; for (let i = -14; i < 30; i++) { g.beginPath(); g.moveTo(i * 74 - 400, 768); g.lineTo(i * 74 + 368, 0); g.stroke(); } g.restore();      // cà vạt
    g.strokeStyle = 'rgb(14,14,16)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x(.0016), y(.1060)); g.lineTo(x(.0016), 768); for (const s of [-1, 1]) { g.moveTo(x(.036 * s), y(.0835)); g.lineTo(x(.060 * s), y(.0835)); } g.stroke(); g.fillStyle = 'rgb(66,68,73)'; for (const v of [.1000, .0805]) { g.beginPath(); g.arc(x(.0002), y(v), .0032 * k, 0, 7); g.fill(); }
    const o = .0140 * k, u = o / 192; g.save(); g.translate(x(.0530) - o / 2 + 9 * u, y(.1480) - o / 2 + 9 * u); g.scale(2.9 * u, 2.9 * u); g.fillStyle = 'rgb(221,224,231)'; g.fill(new Path2D(dau)); g.restore();
  });
  // biển: 236 x 112 mm
  const sign = tam(2048, 1024, g => {
    const w = 1536, h = 729; g.scale(2048 / w, 1024 / h);
    g.fillStyle = '#f7f8f9'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1746c8'; g.lineWidth = 15; g.beginPath(); g.roundRect(38, 38, w - 76, h - 76, 60); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const vua = (chu, nang, rong, lon) => { let s = lon; do { g.font = `${nang} ${s}px Be`; s -= 2; } while (g.measureText(chu).width > rong); return s; };
    g.fillStyle = '#15171a'; vua('Đặng Gia Khánh', 700, 1130, 150); g.fillText('Đặng Gia Khánh', w / 2, 232); g.fillStyle = '#2b3037'; vua('AI Engineer, Đà Nẵng', nhe, 940, 88); g.fillText('AI Engineer, Đà Nẵng', w / 2, 340); g.fillStyle = '#1746c8'; vua('0941 761 768', 700, 1290, 250); g.fillText('0941 761 768', w / 2, 592);
  });
  return {face: face.toDataURL('image/png'), eyes: eyes.toDataURL('image/png'), sign: sign.toDataURL('image/png'), coat: coat.toDataURL('image/png')};
}, [nhe, DAU]);
for (const f in anh) fs.writeFileSync(path.join(out, f + '.png'), Buffer.from(anh[f].split(',')[1], 'base64')); console.log(Object.keys(anh).join(' ')); await b.close();
