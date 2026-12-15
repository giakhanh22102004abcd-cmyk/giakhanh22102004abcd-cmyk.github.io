// Run from the repository root with node scripts/check.mjs.
import { readFileSync as read, existsSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { Script } from "node:vm";

const get = name => read(name, 'utf8');
const app = get('app.js');
const html = get('index.html');
const proof = get('KIEM-CHUNG.md');
for (const js of readdirSync('.').filter(f => f.endsWith('.js'))) {
  new Script(get(js), {filename:js});
}
const catalog = JSON.parse(get('projects.js').split('const projects=')[1].trim().replace(/;$/, ''));
const ids = new Set(catalog.map(p=>p.id));
assert.equal(ids.size,catalog.length);
assert.equal(ids.size,9);
assert.equal(catalog.filter(p=>p.repo).length,8);
for (const project of catalog) {
  for (const field of ['name','summary','approach','result','limit','question','notion','stack']) {
    assert.ok(project[field], project.id+' '+field);
    assert.ok(!/[<>]/.test(project[field]));
  }
  assert.ok(proof.includes('#du-an-'+project.id),project.id);
  if (project.repo) {
    assert.ok(project.proof.includes('/'+project.repo+'/blob/'));
    assert.match(project.proof,/\/blob\/[a-f0-9]{40}\//);
    assert.ok(proof.includes(project.proof),project.proof);
  }
}
for (const m of (html+app).matchAll(/data-detail="([a-z]+)"/g)) assert.ok(ids.has(m[1]));
for (const m of html.matchAll(/href="#([a-z-]+)"/g)) assert.ok(html.includes('id="'+m[1]+'"'),m[1]);
for (const m of html.matchAll(/(?:src|href)="((?:assets\/|[a-z0-9-]+\.(?:js|css))[^"]*)"/g)) assert.ok(existsSync(m[1].split('?')[0]),m[1]);
for (const f of readdirSync('.').filter(f=>/\.(css|js|html)$/.test(f))) {
  for (const m of get(f).matchAll(/assets\/[\w.-]+\.(?:pdf|webp|svg|woff)/g)) assert.ok(existsSync(m[0]),m[0]);
}
for (const src of ['models.js','brain3d.js']) {
  assert.ok(!html.includes('src="'+src+'"'));
  assert.ok(app.includes(src)&&existsSync(src));
}
for(const name of ['Dang-Gia-Khanh-CV.pdf','Dang-Gia-Khanh-CV-ATS.pdf']) {
  assert.ok(html.includes(name));
  assert.equal(read('assets/'+name).subarray(0,5).toString(),'%PDF-');
}
assert.ok(get('contact.js').includes('iq-calendar'));
assert.ok(app.includes('NGUON.md'));
assert.ok(!app.includes('Kiểu thùng ong'));
const contact = get("contact.js");
const mailbox = html.match(/id="profile-email" href="mailto:([^"]+)">([^<]+)/);
assert.ok(mailbox && mailbox[1]===mailbox[2]);
const phone = html.match(/id="profile-phone" href="tel:([^"]+)">([^<]+)/);
assert.ok(phone && phone[1]==='+84'+phone[2].replace(/\s/g,'').slice(1));
assert.ok(app.includes('#profile-email') && contact.includes('#profile-phone'));
assert.ok(contact.includes("'mailto:'+email"));
assert.ok(!/mailto:[^" ]+@/.test(app+contact));
console.log('OK: contact details, syntax, 9 projects, 8 source permalinks, local assets, routes, CV, on-demand 3D.');
