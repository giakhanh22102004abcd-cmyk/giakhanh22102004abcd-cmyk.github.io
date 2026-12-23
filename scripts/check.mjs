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
  assert.ok(!entry.stack);
  assert.doesNotMatch(JSON.stringify(entry),/[<>/\\]|https?:|www\.|mailto:/i,'No links or file paths in the M1 catalog');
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
const privateResearch = /tn03|m1-(?:viewer|training|photos|video|model)/i;
for (const name of ['index.html','app.js','i18n.js','projects.js','projects.en.js','agri-viewer.js','contact.js','project-tour.js','practice-model.js','body-motion.js','showcase.css','README.md','KIEM-CHUNG.md']) {
  assert.doesNotMatch(get(name),privateResearch,name);
}
for (const name of [...readdirSync('.'), ...readdirSync('assets',{recursive:true})]) {
  assert.doesNotMatch(name,privateResearch,'Private project files must stay outside the site');
  assert.doesNotMatch(name,/(?:^|[./_-])m1(?:[./_-]|$)/i,'Use only generic illustration assets for M1');
}
const researchNote=proof.split('#du-an-m1)')[1]?.split(/\n(?:## |---)/)[0].trim();
assert.equal(researchNote,'Đang nghiên cứu.');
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
assert.equal((html.match(/class="model-cover"/g)||[]).length,4);
assert.ok(html.includes('class="field-showcase"') && viewer.includes('video.dataset.src+revision'));
const tour=get('project-tour.js');
assert.match(html,/src="project-tour\.js(?:\?[^"]*)?"/);
assert.ok(app.includes('projectTour.markup(') && viewer.includes('projectTour.mount('));
assert.ok(viewer.includes('body-motion.js') && get('stroke-model.js').includes('buildBodyMotion('));
assert.match(get('body-motion.js'),/window\.buildBodyMotion\s*=/);
assert.ok(tour.includes("file+'-guide.mp4'") && viewer.includes('models[root.dataset.agri][0]'));
assert.ok(app.includes('data-contact="m1"') && app.includes('showResearch(p,statusOnly)'));
const anchors=JSON.parse(tour.match(/const anchors\s*=\s*(\{[\s\S]*?\})\s*;/)[1]);
const stages={health:4,hive:3,leaf:3,m1:3};
assert.deepEqual(Object.keys(anchors).sort(),Object.keys(stages));
for (const language of [0,1]) {
  const context={window:{},tr:(...options)=>options[language]};
  new Script(tour,{filename:'project-tour.js'}).runInNewContext(context);
  for(const [id,count] of Object.entries(stages)){
    const image={health:'stroke-survey',m1:'practice',leaf:'durian-leaf',hive:'hive-audio'}[id];
    const markup=context.window.projectTour.markup(id,image,'');
    assert.deepEqual([...markup.matchAll(/data-phase="(\d+)"/g)].map(m=>+m[1]),Array.from({length:count},(_,i)=>i),id+' stages');
    if(id==='m1'){
      assert.doesNotMatch(markup,/\bhref\s*=|https?:|www\.|mailto:/i);
      assert.deepEqual([...markup.matchAll(/\bsrc="([^"]+)"/g)].map(m=>m[1].split('?')[0]),['assets/practice.webp']);
    }
  }
}
// The generated, short MP4s carry a version 0 or 1 movie header.
function checkVideo(path,seconds){
  const bytes=read(path);
  assert.equal(bytes.subarray(4,8).toString(),'ftyp',path);
  if(!seconds)return;
  const header=bytes.indexOf('mvhd');
  assert.ok(header>0,path+' movie header');
  const wide=bytes[header+4]===1;
  const offset=header+(wide?24:16);
  const rate=bytes.readUInt32BE(offset);
  const ticks=wide?Number(bytes.readBigUInt64BE(offset+4)):bytes.readUInt32BE(offset+4);
  assert.ok(Math.abs(ticks/rate-seconds)<.1,path+' must run for '+seconds+'s');
}
for(const [id,file] of Object.entries({m1:'practice',health:'stroke',leaf:'durian',hive:'hive'})){
  const card=(bioCards+agriCards).split('data-detail="'+id+'"')[1].split('</button>')[0];
  const preview='assets/'+file+'-story.mp4';
  assert.ok(card.includes('data-src="'+preview+'"') && card.includes('muted loop playsinline'),preview);
  checkVideo(preview,stages[id]*3);
  assert.ok(viewer.includes(id+":['"+file+"'") && existsSync(file+'-model.js'));
  const duration=stages[id]*6;
  checkVideo('assets/'+file+'-guide.mp4',duration);
  assert.equal(anchors[id].length,duration*5,id+' guide positions at 5 Hz');
  for(const pair of anchors[id]) {
    assert.ok(Array.isArray(pair) && pair.length===2 && pair.every(n=>Number.isFinite(n)&&n>=0&&n<=1000),id+' position');
  }
}
assert.ok(bioCards.includes('Đang nghiên cứu') && agriCards.includes('lá sầu riêng'));
assert.ok(!existsSync('assets/practice-result.svg'));
const worker = get('performance.js');
assert.equal(worker.match(/importScripts\(.*?(\?v=\d+)/)?.[1],app.match(/script.src=file\+'(\?v=\d+)/)?.[1]);
for (const f of ['models.js','brain3d.js','performance.js'])assert.ok(get(f).includes('magnification'));
console.log('OK: public project scope and routes, archived garden, interactive layers, project tours and fallback videos, responsive images, model and worker version.');
