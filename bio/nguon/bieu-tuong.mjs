// bieu-tuong.mjs <thư mục web> <thư mục ra> [thư mục đã cài playwright]   Biểu tượng của trang bio: chính con robot mặc vest trong bio/robot.js, vẽ thật lớn, đứng trên nền xanh của số điện thoại.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [,, root, out, where = process.cwd() + '/'] = process.argv, { chromium } = createRequire(where)('playwright');
const T = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'};
const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); });
await new Promise(d => s.listen(0, '127.0.0.1', d));
const b = await chromium.launch({channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}), c = await b.newContext({viewport: {width: 1366, height: 768}, locale: 'vi-VN'}), p = await c.newPage(); p.setDefaultTimeout(240000); await c.addInitScript(() => localStorage.setItem('gk-bio-3d', '1')); await p.route('https://api.github.com/**', r => r.abort());
await p.goto(`http://127.0.0.1:${s.address().port}/bio/`); await p.waitForSelector('canvas.robot', {state: 'attached'}); await p.waitForTimeout(1500);
// to: bề ngang của đầu so với biểu tượng; cao: đỉnh ăng-ten nằm ở đâu
const anh = await p.evaluate(async () => {
  const r = eval('robot'); r.pose({yaw: 0, nod: -.02, turn: 0, lean: 0, hands: [[.30, -.12, .25], [.30, -.12, .25]]}, 2400, 1000, 1200); const N = 1024, tam = (w, h = w) => Object.assign(document.createElement('canvas'), {width: w, height: h}), lon = tam(r.canvas.width, r.canvas.height); lon.getContext('2d').drawImage(r.canvas, 0, 0);
  const ve = (to, cao) => {
    const k = N * to / 1084, k_ = tam(N), g = k_.getContext('2d'), nen = g.createLinearGradient(0, 0, N * .14, N * .86); nen.addColorStop(0, 'rgb(52,108,246)'); nen.addColorStop(1, 'rgb(18,56,172)'); g.fillStyle = nen; g.fillRect(0, 0, N, N);
    const nang = g.createRadialGradient(N * .30, N * .16, 0, N * .30, N * .16, N * .9); for (let i = 0; i <= 10; i++) nang.addColorStop(i / 10, `rgba(110,170,255,${.72 * Math.exp(-((i * .09) ** 2) / .16)})`); g.fillStyle = nang; g.fillRect(0, 0, N, N);
    g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(6,18,70,.55)'; g.shadowBlur = 52; g.shadowOffsetX = 16; g.shadowOffsetY = 26; g.filter = 'brightness(1.1)'; g.drawImage(lon, N / 2 - 2068 * k, N * cao - 668 * k, lon.width * k, lon.height * k); return k_;
  };
  const nho = (k, c) => { while (k.width > c * 2) { const n = tam(k.width / 2), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, n.width, n.height); k = n; } const n = tam(c), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, c, c); return n; };
  const thuong = ve(.765, .058), ra = {}; for (const [ten, k, c] of [['icon-512.webp', thuong, 512], ['icon-192.webp', thuong, 192], ['icon-day.webp', ve(.62, .20), 512], ['icon-180.png', thuong, 180], ['icon-64.png', ve(.98, .015), 64]]) ra[ten] = nho(k, c).toDataURL(/webp$/.test(ten) ? 'image/webp' : 'image/png', .9);      // day: ảnh cho máy tự cắt tròn, chừa mép; 64: chỉ có đầu
  return ra;
});
for (const ten in anh) { const d = Buffer.from(anh[ten].split(',')[1], 'base64'); fs.writeFileSync(path.join(out, ten), d); console.log(ten, d.length); } await b.close(); s.close();
