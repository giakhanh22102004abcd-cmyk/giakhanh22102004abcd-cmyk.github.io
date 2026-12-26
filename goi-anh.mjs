// dung-anh.mjs <thư mục web> <thư mục ra> [đường dẫn playwright]   Dựng lại hai ảnh tĩnh của căn phòng từ đúng mã 3D của trang.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [,, root, out, where = '/opt/npm-tools/node_modules/'] = process.argv, { chromium } = createRequire(where)('playwright');
const T = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'};
const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); });
await new Promise(d => s.listen(0, '127.0.0.1', d)); const url = `http://127.0.0.1:${s.address().port}/bio/`;
const b = await chromium.launch({channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
for (const [ten, w, dpr, tx, ty, tw, th] of [['bac-ngang', 1760, 1, -.9, .731, 4.25, 2.14], ['bac-doc', 600, 2, -.35, .334, 2.1146, 1.8]]) {
  const m = w / tw, h = Math.round(m * th);
  const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh'}); await c.addInitScript(() => localStorage.setItem('gk-bio-3d', '1')); const p = await c.newPage(); p.on('pageerror', e => { console.log('LỖI', e.message); process.exitCode = 1; });
  await p.route('**/style.css*', async r => { const a = await r.fetch(); await r.fulfill({response: a, body: await a.text() + `
    .desk{--m:${m}px!important;--side:${-tx * m}px!important;--oy:${ty * m}px!important;width:${w}px!important;height:${h}px!important;min-height:0!important;padding:0!important}
    .things{left:0!important;top:0!important;width:${w}px!important;height:${m * th}px!important}.live{height:${h}px!important}.reach,.places,.tools,.plate,.role,.reachable,.notice{visibility:hidden!important}*{animation:none!important}`}); });
  await p.goto(url); await p.waitForSelector('.desk.alive', {timeout: 90000}); await p.waitForTimeout(1500);
  await p.evaluate(() => { eval('live').pose({looks: 32, ex: 0, ey: 0}); }); await p.waitForTimeout(500);
  await p.screenshot({path: `${out}/${ten}.png`, clip: {x: 0, y: 0, width: w, height: h}}); console.log(ten, w * dpr, h * dpr); await c.close();
}
await b.close(); s.close();
