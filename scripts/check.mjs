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
assert.equal(ids.size,10);
const original = catalog.filter(p=>p.id!=='m1');
const m1 = catalog.find(p=>p.id==='m1');
assert.ok(m1 && m1.cat===4, 'M1 belongs to Research');
assert.ok(!m1.repo && !m1.proof && !m1.notion && !m1.stack);
assert.equal(m1.card.description,'Đang nghiên cứu');
const en = JSON.parse(get('projects.en.js').split('const englishProjects=')[1].trim().replace(/;$/, ''));
assert.deepEqual(new Set(Object.keys(en)),ids);
assert.equal(en.m1.card.description,'Research in progress');
for (const entry of [m1,en.m1]) {
  assert.deepEqual(Object.keys(entry.card).sort(),['description','title']);
  assert.ok(Object.keys(entry).every(k=>['id','cat','name','domain','stack','card'].includes(k)));
}
for(const id of ids){
  if(id==='m1')continue;
  for(const field of ['name','domain','summary','approach','result','limit','question']){
    assert.ok(en[id][field] && !/[<>]/.test(en[id][field]), id+' '+field);
  }
}
assert.equal((html.match(/class="language"/g)||[]).length,2);
assert.ok(html.indexOf('src="i18n.js')<html.indexOf('src="app.js'));
assert.equal(original.filter(p=>p.repo).length,8);
for (const project of catalog) {
  for (const field of ['name','domain','summary','approach','result','limit','question','stack']) {
    if(project===m1 && !['name','domain'].includes(field))continue;
    assert.ok(project[field], project.id+' '+field);
    assert.ok(!/[<>]/.test(project[field]));
  }
  for(const entry of [project, en[project.id]]) {
    for(const key of project===m1?['title','description']:['title','description','metric','context','method']) {
      const value=entry.card?.[key];
      assert.ok(typeof value==='string' && value.trim() && !/[<>]/.test(value), project.id+' card.'+key);
    }
    assert.ok(!/["<>]/.test(entry.name), project.id+' accessible label');
  }
  const digits=str=>str.replace(/[^0-9]/g,'');
  if(project!==m1)assert.equal(digits(project.card.metric), digits(en[project.id].card.metric), project.id+' metric');
  assert.ok(proof.includes('#du-an-'+project.id),project.id);
  if (project.repo) {
    const repo = project.repo;
    assert.ok(project.proof.includes('/'+repo+'/blob/'));
    assert.match(project.proof,/\/blob\/[a-f0-9]{40}\//);
    assert.ok(proof.includes(project.proof),project.proof);
  }
}
for (const m of (html+app).matchAll(/data-detail="([a-z0-9]+)"/g)) assert.ok(ids.has(m[1]),m[1]);
for (const m of html.matchAll(/href="#([a-z0-9-]+)"/g)) {
  assert.ok(html.includes('id="'+m[1]+'"'),m[1]);
}
for (const m of html.matchAll(/(?:src|href)="((?:assets\/|[a-z0-9-]+\.(?:js|css))[^"]*)"/g)) assert.ok(existsSync(m[1].split('?')[0]),m[1]);
for (const f of readdirSync('.').filter(f=>/\.(css|js|html)$/.test(f))) {
  for (const m of get(f).matchAll(/(?<![\w/-])(?:\.?\/)?((?:tn03\/)?assets\/(?:[\w.-]+\/)*[\w.-]+\.(?:pdf|webp|svg|woff2?|png|jpe?g))\b/g)) assert.ok(existsSync(m[1]),m[1]);
}
for (const cut of ['Regular','Bold','BoldItalic']) {
  const headlineFont = 'assets/Fraunces-VI-'+cut+'.woff2';
  assert.equal(read(headlineFont).subarray(0,4).toString(), 'wOF2');
  assert.ok(get('style.css').includes('url('+headlineFont+')'));
  if (cut !== 'Regular') assert.ok(html.includes('href="'+headlineFont+'"'));
}
assert.ok(existsSync('assets/fraunces-LICENSE.txt'));
const directory = html.split('<footer ')[1].split('</footer>')[0];
assert.ok(directory.includes('href="#trang-chu"'));
const order=['index-rule','directory','profile-icons','language','footnote','imprint'].map(value=>directory.indexOf('class="'+value+'"'));
assert.ok(order.every((i,n)=>i>=0 && (n===0||i>order[n-1])));
assert.ok(!/facebook|tiktok|#github/.test(html.split('<header')[1].split('</header>')[0]));
assert.deepEqual(new Set([...directory.matchAll(/data-detail="([a-z0-9]+)"/g)].map(m=>m[1])),ids);
const profiles = ['https://www.facebook.com/share/1ECPLjd8nV/?mibextid=wwXIfr','https://www.tiktok.com/@giakhanhh2210'];
for(const url of profiles) {
  assert.equal(html.split(url).length, 2);
  assert.ok(directory.includes('href="'+url+'"'));
}
for(const key of ['facebook','tiktok','github','notion']) {
  assert.ok(html.includes('<symbol id="'+key+'"'));
  assert.ok(directory.includes('<use href="#'+key+'"'));
}
for (const m of directory.matchAll(/href="(https:[^"]+|assets\/[^"]+)"/g)) {
  assert.ok(profiles.includes(m[1]) || html.slice(0,html.indexOf('<footer ')).includes(m[0]), m[1]);
}
assert.ok(!html.includes('anatomy.webp')&&!app.includes('brain3d.js'));
for (const name of ['index.html','app.js','i18n.js','projects.js','projects.en.js','agri-viewer.js','showcase.css','README.md','KIEM-CHUNG.md']) {
  assert.doesNotMatch(get(name),/tn03|m1-viewer|m1-training|m1-photos|m1-video/i, name);
}
for (const src of ['models.js']) {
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
const contactArea=html.split('<section id="lien-he"')[1].split('</section>')[0];
for(const [scheme,direct] of [['mailto:',mailbox],['tel:',phone]]){
  assert.ok(contactArea.includes('href="'+scheme+direct[1]+'"'));
  assert.ok(contactArea.includes('</svg>'+direct[2]+'</a>'));
}
for(const type of ['consult','interview']){
  assert.equal(contactArea.split('data-contact="'+type+'"').length,2);
}
assert.ok(app.includes('#profile-email') && contact.includes('#profile-phone'));
assert.ok(contact.includes("'mailto:'+email"));
assert.ok(!/mailto:[^" ]+@/.test(app+contact));
console.log('OK: contact details, syntax, 10 projects, 8 source permalinks, local assets, CV, on-demand 3D.');

// Keep the landing page and its shared sources in step.
const hero = html.split('class="hero-actions"')[1].split('</div>')[0];
assert.match(hero, /href="#du-an"[^>]*>.*Xem dự án/);
assert.ok(hero.includes('Dang-Gia-Khanh-CV.pdf') && hero.includes('>GitHub</a>'));
assert.ok(html.includes('id="giai-phap"'));
const guides = new Script('(' + app.split('const projectGuides=')[1].split(';')[0] + ')').runInNewContext();
assert.deepEqual(Object.keys(guides).sort(),catalog.filter(p=>p.repo).map(p=>p.id).sort());
for(const entry of Object.values(guides)) assert.ok(entry.length===3 && entry.every(Boolean));
assert.match(html,/href="showcase\.css(?:\?[^"]*)?"/);
assert.match(html,/src="assets\/portrait\.webp(?:\?[^"]*)?"/);
assert.ok(html.includes('class="beehouse"') && html.includes('id="foragers"'));
assert.ok(app.includes("['leaf','attend','m1']"));
const route = app.match(/function routeProject\(\)\s*\{[\s\S]*?\n\}/)?.[0];
assert.ok(route,'Project router');
for(const id of ids){
  let opened;
  new Script('('+route+')()').runInNewContext({
    location:{hash:'#du-an-'+id}, projects:catalog, panel:{open:false}, showDetail:target=>{opened=target}
  });
  assert.equal(opened,id,'Cannot open #du-an-'+id);
}
assert.equal((html.match(/data-door=/g)||[]).length,3);
assert.equal((html.match(/class="btn quick-contact"/g)||[]).length,1);
assert.ok(!app.includes('introduceWork('));
assert.equal(new Set(original.map(p=>p.notion.slice(-32))).size,9);
assert.equal(new Set(original.filter(p=>p.repo).map(p=>p.repo)).size,8);
for(const p of original)assert.match(p.notion,/^[^<>]*[a-f0-9]{32}$/);
const garden = get('garden.html');
for(const file of ['valley.js','leaves.js','flight.js','blossoms.js','weather.js']){
  assert.ok(garden.includes('src="'+file),file);
  assert.ok(existsSync(file));
}
for(const m of (html+garden).matchAll(/srcset="([^"]+)"/g)){
  for(const item of m[1].split(','))assert.ok(existsSync(item.trim().split(/[\s?#]/)[0]),item);
}
for(const part of ['low','high'])assert.ok(existsSync('assets/cloud-'+part+'.webp'));
for(const name of ['portrait','robot','referee','khanh'])assert.ok(existsSync('assets/'+name+'.webp'));
for(const m of html.matchAll(/aria-controls="([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'),m[1]);
const bioCards = html.split('class="bio-work"')[1].split('</div>')[0];
assert.ok(bioCards.includes('tiền sử đột quỵ') && bioCards.includes('hóc dị vật'));
assert.ok(bioCards.includes('assets/practice.webp') && bioCards.includes('assets/stroke-survey.webp'));
const agriCards = html.split('class="agri-work"')[1].split('</div>')[0];
for(const [id,photo] of [['leaf','durian-leaf'],['hive','hive-audio']]){
  const card = agriCards.split('data-detail="'+id+'"')[1].split('</button>')[0];
  assert.ok(card.includes('assets/'+photo+'.webp') && card.includes('aria-haspopup="dialog"'));
}
const viewer=get('agri-viewer.js');
for(const [id,file] of Object.entries({health:'stroke',m1:'practice',leaf:'durian',hive:'hive'})){
  const card=(bioCards+agriCards).split('data-detail="'+id+'"')[1].split('</button>')[0];
  assert.ok(card.includes('data-src="assets/'+file+'.mp4"') && card.includes('muted loop playsinline'));
  assert.equal(read('assets/'+file+'.mp4').subarray(4,8).toString(),'ftyp');
  assert.ok(viewer.includes(id+":['"+file+"'") && existsSync(file+'-model.js'));
}
assert.ok(bioCards.includes('Đang nghiên cứu') && agriCards.includes('lá sầu riêng'));
assert.ok(!existsSync('assets/practice-result.svg'));
const worker = get('performance.js');
assert.equal(worker.match(/importScripts\(.*?(\?v=\d+)/)?.[1],app.match(/script.src=file\+'(\?v=\d+)/)?.[1]);
for (const f of ['models.js','brain3d.js','performance.js'])assert.ok(get(f).includes('magnification'));
console.log('OK: public project scope and routes, archived garden, interactive layers, responsive images, model and worker version.');
