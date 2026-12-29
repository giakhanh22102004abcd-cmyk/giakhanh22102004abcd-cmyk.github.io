// chia-se.mjs <thư mục web> <thư mục ra> [thư mục đã cài playwright]   Dựng ảnh xem trước khi gửi link và ảnh danh thiếp từ đúng trang bio.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [,, root, out, where = process.cwd() + '/'] = process.argv, { chromium } = createRequire(where)('playwright');
const T = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'};
const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); r.end(b); }); });
await new Promise(d => s.listen(0, '127.0.0.1', d));
const b = await chromium.launch({channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const GON = '*{animation:none!important}.about,.puff{display:none!important}.desk{padding:0!important;min-height:0!important;display:block!important}.tools,.rows,.keys,.quick,.seek,.reachable,.notice,.bubble,.role i,.role em,.at{display:none!important}.reach,.places,.role{position:absolute!important;padding:0!important;margin:0!important}';
const ANH = [
  ['og', 1200, 630, GON + `.desk{--craft:0!important;--m:390px!important;--side:132px!important;--ox:605px!important;--oy:106px!important;height:630px!important}.plate{display:none!important}
    .places{left:628px;top:358px}.shelf{--p:80px!important;--s:.19!important;margin:0 0 0 146px!important}.shelf b,.shelf small{display:none!important}
    .role{left:664px;top:392px}.role b{position:static!important;display:block!important;font-size:46px!important;line-height:1.15;letter-spacing:0}.role span{font-size:30px;line-height:1.4}
    .reach{left:128px;top:494px;width:1000px}.number{font-size:116px!important}
    .keys{display:block!important;position:absolute!important;left:812px!important;top:14px!important;margin:0!important}.keys .key{display:none!important}.call{display:grid!important;place-items:center;width:116px!important;height:100px!important;min-height:0!important;padding:0!important;border-radius:24px!important}.call span{display:none!important}.call svg{width:62px!important;height:62px!important}`],
  ['danh-thiep', 540, 675, GON + `.desk{--page:540px!important;--m:330px!important;--side:37px!important;--ox:354px!important;--oy:110px!important;height:675px!important}.places{display:none!important}
    .reach{left:28px;top:441px;width:500px}.number{font-size:73px!important}
    .role{left:29px;top:526px}.role b{display:block!important;font-size:23px!important;line-height:1.25}.role span{font-size:18px;line-height:1.35}
    .desk::after{content:'khanhdgqe180087@fpt.edu.vn';position:absolute;left:29px;top:612px;font-weight:700;font-size:17px;line-height:1.5}
    .desk::before{content:'';position:absolute;z-index:3;left:382px;top:524px;width:129px;height:129px;background:url(qr.svg) 0 0/100% 100%}`]];
for (const [ten, w, h, css] of ANH) { if (process.env.CHI && process.env.CHI !== ten) continue;
  const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 2, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh'}); await c.addInitScript(() => localStorage.setItem('gk-bio-3d', '1')); const p = await c.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => { console.log('LỖI', e.message); process.exitCode = 1; });
  await p.route('**/style.css*', async r => { const a = await r.fetch(); await r.fulfill({response: a, body: await a.text() + css}); }); await p.route('https://api.github.com/**', r => r.abort());
  await p.goto(`http://127.0.0.1:${s.address().port}/bio/`); await p.waitForSelector('.desk.alive', {timeout: 90000}); await p.waitForTimeout(2200);
  await p.waitForSelector('canvas.robot', {state: 'attached', timeout: 60000}); await p.waitForTimeout(400);
  if (ten === 'og') { await p.waitForSelector('.shelf.drawn', {timeout: 60000}); await p.waitForTimeout(900); }
  await p.waitForSelector('.number.cast', {timeout: 120000}); await p.waitForSelector('.reach.fired', {state: 'attached', timeout: 60000}).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(ten => { eval('raised').pose({}); eval('tiles')?.pose({}); eval('live').pose({looks: 24, ex: 0, ey: 0}); eval('robot').pose(ten === 'og' ? {grows: [1.3, -.09], works: [['ai.learn(anh)'], ['ai.predict(anh)'], ['đúng 97,4%', 'good']], hands: [[.62, .42, 1.95], [.50, .30, 1.95]], mood: 'laugh', nod: .05, yaw: .30, tilt: .06} : {grows: [1.12, 0], hands: [[1.18, .06, 1.05], [1.20, 1.65, .80]], signs: ['one', 'call'], mood: 'laugh', lean: -.04, yaw: .16, nod: .04, tilt: -.08}); }, ten); await p.waitForTimeout(500);
  await p.screenshot({path: `${out}/${ten}.png`, clip: {x: 0, y: 0, width: w, height: h}}); console.log(ten, w * 2, h * 2); await c.close();
}
await b.close(); s.close();
