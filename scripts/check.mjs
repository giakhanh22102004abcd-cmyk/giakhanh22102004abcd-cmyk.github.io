// Run from the repository root with node scripts/check.mjs.
import { readFileSync as read, existsSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { Script } from "node:vm";
import { inflateSync } from "node:zlib";
import { execFileSync } from "node:child_process";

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
assert.ok(m1 && !m1.repo && !m1.proof && !m1.notion && !m1.stack);
assert.equal(m1.card.status,'Đang nghiên cứu');
const en = JSON.parse(get('projects.en.js').split('const englishProjects=')[1].trim().replace(/;$/, ''));
assert.deepEqual(new Set(Object.keys(en)),ids);
assert.equal(en.m1.card.status,'Research in progress');
for (const entry of [m1,en.m1]) {
  assert.deepEqual(Object.keys(entry.card).sort(),['headline','status','title']);
  assert.ok(Object.keys(entry).every(k=>['id','name','domain','card'].includes(k)));
  assert.doesNotMatch(JSON.stringify(entry),/[<>/\\]|https?:|www\.|mailto:/i,'No links or file paths in the M1 catalog');
}
// Every group states one goal in both languages, and every project stands in exactly one group.
const list = (file,name) => JSON.parse(get(file).split('const '+name+'=')[1].split('\n];')[0]+'\n]');
const groups = list('projects.js','groups'), englishGroups = list('projects.en.js','englishGroups');
assert.deepEqual(groups.flatMap(g=>g.projects),catalog.map(p=>p.id),'The order of the groups is the order of the projects');
assert.equal(groups.length,englishGroups.length);
for(const group of [...groups,...englishGroups])assert.ok(group.name && /\.$/.test(group.goal),group.name);
for(const id of ids){
  if(id==='m1')continue;
  for(const field of ['name','domain','approach','result','limit','question']){
    assert.ok(en[id][field] && !/[<>]/.test(en[id][field]), id+' '+field);
  }
}
assert.equal((html.match(/class="language"/g)||[]).length,2);
assert.ok(html.indexOf('src="i18n.js')<html.indexOf('src="app.js'));
assert.equal(original.filter(p=>p.repo).length,8);
for (const project of catalog) {
  for (const field of ['name','domain','approach','result','limit','question','stack']) {
    if(project===m1 && !['name','domain'].includes(field))continue;
    assert.ok(project[field], project.id+' '+field);
    assert.ok(!/[<>]/.test(project[field]));
  }
  for(const entry of [project, en[project.id]]) {
    for(const key of project===m1?['headline','title','status']:['headline','title','goal','metric','context']) {
      const value=entry.card?.[key];
      assert.ok(typeof value==='string' && value.trim() && !/[<>]/.test(value), project.id+' card.'+key);
    }
    assert.ok(!/["<>]/.test(entry.name), project.id+' accessible label');
  }
  const digits=str=>str.replace(/[^0-9]/g,'');
  assert.ok(project.card.headline.length<60 && en[project.id].card.headline.length<60,project.id+' headline fits the page');
  for(const [figure] of project.card.headline.matchAll(/\d+(?:,\d+)?%/g))assert.ok(proof.includes(figure)||proof.includes(figure.replace('%',',0')),project.id+' headline '+figure); // 23% stands for 23,0
  if(project!==m1){
    assert.equal(digits(project.card.metric), digits(en[project.id].card.metric), project.id+' metric');
    for(const [figure] of project.card.metric.matchAll(/\d[\d.,/]*\d/g))assert.ok(proof.includes(figure)||proof.includes(figure.replace('/',' / ')),project.id+' result '+figure);
  }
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
  for (const m of get(f).matchAll(/(?<![\w/-])(?:\.?\/)?((?:tn03\/)?assets\/(?:[\w.-]+\/)*[\w.-]+\.(?:pdf|webp|avif|svg|woff2?|png|jpe?g))\b/g)) assert.ok(existsSync(m[1]),m[1]);
}
// The main page sets its type in base.css, the garden and the error page in style.css.
for (const [sheet,cuts] of [['base.css',['Regular','Medium','SemiBold']],['style.css',['Regular','SemiBold','SemiBoldItalic']]]) for (const cut of cuts) {
  const headlineFont = 'assets/STIX-VI-'+cut+'.woff2';
  assert.equal(read(headlineFont).subarray(0,4).toString(), 'wOF2');
  assert.ok(get(sheet).includes('url('+headlineFont+')'));
  if(sheet==='base.css')assert.ok(html.includes('href="'+headlineFont+'"'));
}
// Every project has its plate for the list.
for (const id of ids) for (const kind of ['avif','webp']) assert.ok(existsSync('assets/works/'+(id==='m1'?'airway':id)+'.'+kind),'Plate of '+id);
assert.ok(existsSync('assets/stix-LICENSE.txt'));
const directory = html.split('<footer ')[1].split('</footer>')[0];
assert.ok(directory.includes('href="#trang-chu"'));
const order=['directory','profile-icons','language','footnote','imprint'].map(value=>directory.indexOf('class="'+value+'"'));
assert.ok(order.every((i,n)=>i>=0 && (n===0||i>order[n-1])));
assert.ok(!/facebook|tiktok|#github/.test(html.split('<header')[1].split('</header>')[0]));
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
for (const name of ['index.html','app.js','i18n.js','projects.js','projects.en.js','contact.js','body-motion.js','README.md','KIEM-CHUNG.md',
  'base.css','gallery.css','contact.css','footer.css','opening.js','opening-marks.js','opening.css','outside.css','scripts/films/hands.js','scripts/films/man.js','scripts/films/wear.js','works.css','films.js','films.css','film-names.js','live.js','world-kit.js','field.js','field-world.js','field.css','atlas.js','atlas-names.js','atlas-world.js','atlas-model.js','chest-model.js','anatomy-kit.js','atlas.css','sections.css','evidence.js','ask.js','cases.js','cases.css','project.js','project.css','garden.html','404.html','site.webmanifest','sitemap.xml']) {
  assert.doesNotMatch(get(name),privateResearch,name);
}
for (const name of [...readdirSync('.'), ...readdirSync('assets',{recursive:true})]) {
  assert.doesNotMatch(name,privateResearch,'Private project files must stay outside the site');
  assert.doesNotMatch(name,/(?:^|[./_-])m1(?:[./_-]|$)/i,'Use only generic illustration assets for M1');
}
const researchNote=proof.split('#du-an-m1)')[1]?.split(/\n(?:## |---)/)[0].trim();
assert.equal(researchNote,'Đang nghiên cứu.');
for(const name of ['Dang-Gia-Khanh-CV.pdf','Dang-Gia-Khanh-CV-ATS.pdf']) {
  assert.ok(html.includes(name));
  assert.equal(read('assets/'+name).subarray(0,5).toString(),'%PDF-');
}
assert.ok(get('contact.js').includes('iq-calendar'));
assert.ok(app.includes('NGUON.md'));
const contact = get("contact.js");
const mailbox = html.match(/id="profile-email" href="mailto:([^"]+)">([^<]+)/);
assert.ok(mailbox && mailbox[1]===mailbox[2]);
const phone = html.match(/id="profile-phone" href="tel:([^"]+)">([^<]+)/);
assert.ok(phone && phone[1]==='+84'+phone[2].replace(/\s/g,'').slice(1));
const contactArea=html.split('id="lien-he"')[1].split('</section>')[0];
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
assert.ok(hero.includes('Dang-Gia-Khanh-CV.pdf') && hero.includes('>GitHub</a>'));
// The outer page holds one scene for every project: four that fill the window and a wall with six. Texts stand in the
// rooms below, closed until somebody wants them.
const scenes = [...html.matchAll(/data-scene="([a-z0-9]+)"/g)].map(m=>m[1]);
assert.deepEqual(scenes,['leaf','hive','health','m1','attend','intern','pdf','video','retail','yolo']);
assert.equal((html.match(/<section class="opening[ "]/g)||[]).length,4);
assert.ok(/class="onward" href="#phim"/.test(html) && html.split('<nav')[1].includes('<a href="#phim">Dự án</a>'));
for(const id of scenes)assert.ok(html.split('data-scene="'+id+'"')[1].split(/<\/section>|<\/li>\n/)[0].includes('data-detail="'+id+'"'),id+': the way inside');
const rooms = [...html.matchAll(/<details class="room[^"]*" id="([a-z-]+)"/g)].map(m=>m[1]);
assert.deepEqual(rooms,['thuc-hanh','ve-toi','tuyen-dung','hoi-dap','du-an']);
assert.ok(!/<details[^>]*\sopen/.test(html));
const guides = new Script('(' + app.split('const projectGuides=')[1].split(';')[0] + ')').runInNewContext();
assert.deepEqual(Object.keys(guides).sort(),catalog.filter(p=>p.repo).map(p=>p.id).sort());
for(const entry of Object.values(guides)) assert.ok(entry.length===3 && entry.every(Boolean));
assert.match(html,/src="assets\/avatar\.webp(?:\?[^"]*)?"/);
const route = app.match(/function routeProject\(\)\s*\{[\s\S]*?\n\}/)?.[0];
assert.ok(route,'Project router');
for(const id of ids){
  let opened;
  new Script('('+route+')()').runInNewContext({
    location:{hash:'#du-an-'+id}, projects:catalog, panel:{open:false}, showDetail:target=>{opened=target}
  });
  assert.equal(opened,id,'Cannot open #du-an-'+id);
}
assert.equal((html.match(/class="quick-contact"/g)||[]).length,1);
assert.equal(new Set(original.map(p=>p.notion.slice(-32))).size,9);
assert.equal(new Set(original.filter(p=>p.repo).map(p=>p.repo)).size,8);
for(const p of original)assert.match(p.notion,/^[^<>]*[a-f0-9]{32}$/);
const garden = get('garden.html');
// It shows a bird box as a beehive, so nothing on the site leads there any more.
assert.ok(!html.includes('garden.html') && !get('sitemap.xml').includes('garden.html') && garden.includes('content="noindex"'));
assert.ok(garden.includes('class="beehouse"') && garden.includes('id="foragers"'));
for(const file of ['valley.js','leaves.js','flight.js','blossoms.js','weather.js']){
  assert.ok(garden.includes('src="'+file),file);
  assert.ok(existsSync(file));
}
for(const m of (html+garden).matchAll(/srcset="([^"]+)"/g)){
  for(const item of m[1].split(','))assert.ok(existsSync(item.trim().split(/[\s?#]/)[0]),item);
}
for(const part of ['low','high'])assert.ok(existsSync('assets/cloud-'+part+'.webp'));
for(const name of ['portrait','robot','referee','khanh'])for(const size of ['','-thumb'])assert.ok(existsSync('assets/'+name+size+'.webp'),name+size);
for(const m of html.matchAll(/aria-controls="([^"]+)"/g))assert.ok(html.includes('id="'+m[1]+'"'),m[1]);
// The figure of the films starts from this file.
assert.match(get('body-motion.js'),/window\.buildBodyMotion\s*=/);
// Every project page opens with its headline. The page of the research topic says no more than its status.
{
  const source = app.match(/const appViews=\{[\s\S]*?\n\};\nconst appView=[\s\S]*?\n\};/)[0]+'\n'+app.match(/function projectPage\(p\)\{[\s\S]*?\n\}/)[0], quiet = ()=>'';
  const box = {window:{projectFilms:{markup:()=>({picture:'',steps:'',real:'',note:''})},evidence:{render:quiet}},projectGuides:guides,projectDemos:Object.fromEntries(catalog.filter(p=>p!==m1).map(p=>[p.id,'demo/'+p.id+'/index.html'])),groups,names:{},gh:'https://github.com/x',notion:'https://app.notion.com/p/',tr:vi=>vi,icon:quiet,ext:(url,title)=>'<a href="'+url+'">'+title+'</a>',goalLine:text=>'<p class="goal-line">'+text+'</p>',resultOf:card=>card.status||card.metric,tryIt:quiet,tourOf:quiet,neighbours:quiet};
  new Script(source+';this.page=projectPage').runInNewContext(box);
  for(const project of catalog){
    const markup = box.page(project);
    assert.ok(markup.includes('<h2 id="panel-title">'+project.card.headline+'</h2>'),project.id+' page headline');
    assert.ok(project===m1?!/href=|Cách làm|goal-line/.test(markup)&&markup.includes('Đang nghiên cứu')&&markup.includes('data-contact="m1"'):markup.includes(project.card.goal)&&markup.includes(project.limit),project.id+' page');
    // The picture of the app: its four files are there, and the press on it leads to a place that the app has.
    const shot = markup.match(/<a class="app-shot" href="([^"#]+)(?:#([^"]+))?"/);
    assert.equal(!shot,project===m1,project.id+' picture of the app');
    if(shot){
      for(const file of markup.matchAll(/assets\/app\/[\w.-]+/g))assert.ok(existsSync(file[0]),file[0]);
      assert.ok(existsSync(shot[1])&&(!shot[2]||get(shot[1]).includes('id="'+shot[2]+'"')),shot[0]);
    }
  }
}
assert.ok(!existsSync('assets/practice-result.svg'));
// The archived garden is the only page that still draws the orchard of models.js.
assert.ok(!html.includes('models.js"') && !app.includes('models.js'));
assert.equal(get('performance.js').match(/importScripts\(.*?(\?v=\d+)/)?.[1],garden.match(/src="models\.js(\?v=\d+)"/)?.[1]);
for (const f of ['models.js','brain3d.js','performance.js'])assert.ok(get(f).includes('magnification'));
console.log('OK: public project scope and routes, archived garden, the ten scenes and five rooms, responsive images, model and worker version.');

// The files that are fetched ahead for the scenes that can be turned.
{const films=get('films.js'),part=films.slice(films.indexOf("const ui='scripts/films/ui/'"),films.indexOf('const fetched='));
 const {shared,own,crew,peopleOf}=new Function(part+';return {shared,own,crew,peopleOf}')();
 for(const f of [...shared,...Object.values(own).flat(),...Object.keys(own).map(n=>'scripts/films/'+n+'.js'),...Object.keys(crew).flatMap(peopleOf)])assert.ok(existsSync(f),'fetched ahead: '+f);assert.equal(Object.keys(own).length,10);
 // Everyone who plays in a scene is on its list, and the licences of the people and of the hands lie beside them.
 for(const [name,list] of Object.entries(crew)){const s=get('scripts/films/'+name+'.js'),cast=new Set([...s.matchAll(/who:'([a-z]+)'/g)].map(m=>m[1]));if(name==='yolo')for(const m of s.match(/const looks=\[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g))cast.add(m[1]);assert.deepEqual([...cast].sort(),[...list].sort(),name+': the people of the scene')}
 // What stands behind a scene is kept as a picture (surroundings.mjs): one for every room that a film asks for, and no more.
 const told=JSON.parse(get('assets/live/surroundings.json')),rooms=new Set(Object.keys(own).flatMap(n=>[...(get('scripts/films/'+n+'.js')+(n==='yolo'?get('scripts/films/crossing.js'):'')).matchAll(/behind\('([a-z]+)'/g)].map(m=>m[1])));
 assert.deepEqual([...rooms].sort(),Object.keys(told).sort());for(const n of rooms)assert.ok(existsSync('assets/live/'+n+'.avif')&&Number.isInteger(told[n].seed),'surroundings: '+n);
 assert.match(get('assets/people/LICENSE.txt'),/MIT/);assert.ok(existsSync('assets/hand-LICENSE.txt'))}

// The live 3D scenes load the same version of the shared model files.
const version = file => html.match(new RegExp('src="'+file+'\\.js(\\?v=[\\w-]+)"'))?.[1];
assert.ok(version('field'));
for(const file of ['atlas-names','atlas'])assert.equal(version('field'),version(file),file+' loads the same model files');
for(const file of ['field-world.js','atlas-world.js'])assert.ok(get(file).includes("importScripts('world-kit.js'"),file);

// The garden story: four steps, and for every step a view, a still picture and the places of its labels.
const story = html.split('class="story-steps"')[1].split('</ol>')[0], field = get('field.js');
const views = new Function('tr','first','later',field.match(/const views=\[[\s\S]*?\n\];/)[0]+'return views')(vi=>vi,'','');
const places = JSON.parse(field.match(/const places=(\[.*\]);/)[1].replace(/(?<=[[,-])\./g,'0.'));
assert.equal((story.match(/<li>/g)||[]).length,4);
assert.deepEqual([views.length,places.length],[4,4]);
views.forEach((view,i)=>{
  assert.equal(view.tags.length,places[i].length,'Labels of step '+(i+1));
  for(const kind of ['avif','webp'])assert.ok(existsSync('assets/story/'+(i+1)+'.'+kind),'Picture of step '+(i+1));
});
for(const [,figure] of story.matchAll(/<strong>([^<]+)<\/strong>/g))assert.ok(proof.includes(figure),'Story figure '+figure);

// The two biomedical figures: three moments and three pages of an atlas each. Every label has a
// mark on the model, a name in both languages, a place on the still picture and structures that exist.
const atlas = get('atlas.js'), chapters = html.split('<section class="bio').slice(1).map(part=>part.split('</section>')[0]).join('');
const {names:anatomy,alias} = (()=>{const context={window:{}};new Script(get('atlas-names.js')).runInNewContext(context);return context.window.anatomyNames})();
const {figures,spots} = new Function(atlas.match(/const L=0,R=1;\nconst figures=\{[\s\S]*?\n\};/)[0]+atlas.match(/const WIDE=[\s\S]*?\}\};/)[0].replace('places=','spots=')+'return {figures,spots}')();
assert.deepEqual(Object.keys(figures),['blood','air']);
for(const [key,figure] of Object.entries(figures)){
  const chapter = chapters.split('class="case '+key+'"')[1].split('</article>')[0];
  const packed = inflateSync(read('assets/atlas/'+(figure.body==='chest'?'chest':'head')+'.bin')), body = JSON.parse(packed.subarray(4,4+packed.readUInt32LE(0)).toString());
  const added = ['nasalair','pharynx','larynxair','tracheaair',...(figure.body==='chest'?[]:['tongue','softpalate','epiglottis','vocal'])];
  const structures = new Set([...body.parts.map(p=>p[0]),...Object.keys(body.vessels),...added]);
  assert.equal(body.parts.length+Object.keys(body.vessels).length+added.length,structures.size,key+': every structure has a name of its own');
  assert.equal((chapter.split('class="case-beats"')[1].split('</ol>')[0].match(/<li>/g)||[]).length,figure.moments.length,key+' moments');
  assert.equal((chapter.split('class="case-layers"')[1].split('</div>')[0].match(/<button/g)||[]).length,figure.pages.length,key+' pages');
  [...figure.moments,...figure.pages].forEach((view,i)=>{
    for(const layer in view.layers)assert.ok(figure.rate[layer],key+' layer '+layer);
    const labels = view.focus?[[view.focus[0]]]:view.labels;
    if(view.focus)assert.ok(view.focus.length===4 && view.focus.slice(2).every(t=>t.trim()),key+' focus '+(i+1));
    for(const [mark,,,...lit] of labels){
      const name = anatomy[mark]||anatomy[alias[mark]];
      assert.ok(body.marks[mark]?.length>=3,key+' mark '+mark);
      assert.ok(view.focus || name?.length===4 && name.every(t=>t.trim()),'Name and note of '+mark);
      assert.ok(spots[key][i+1][mark]?.every(v=>v>0&&v<1),key+' place of '+mark);
      for(const part of lit)assert.ok(structures.has(part),mark+' lights '+part);
    }
    for(const kind of ['avif','webp'])assert.ok(existsSync('assets/atlas/'+key+'-'+(i+1)+'.'+kind),key+' picture '+(i+1));
  });
  for(const [id] of body.parts)assert.ok(anatomy[id]||anatomy[alias[id]],'No name for '+id);
}
for(const [key,name] of Object.entries(anatomy))assert.ok(name.every(t=>typeof t==='string'&&t.trim())&&(name.length===2||name.length===4),'Name '+key);
for(const place of [html,proof,get('README.md'),get('atlas-model.js'),get('chest-model.js')])assert.match(place,/BodyParts3D[\s\S]{0,120}The Database Center for Life Science/,'Credit for the anatomy data');
assert.ok(html.includes('không dùng để chẩn đoán') && proof.includes('## Mô hình giải phẫu\n'));
for(const [figure] of chapters.replace(/<(svg|symbol)[\s\S]*?<\/\1>/g,'').matchAll(/\d{1,3}(?:\.\d{3})+|\d+,\d+/g))assert.ok(proof.includes(figure)||get('evidence.js').includes(figure.replace(',','.')),'Biomedical figure '+figure); // the sample record stands in the chart of the stroke study

// The charts: every figure in them can be found in KIEM-CHUNG.md.
const page = {window:{},document:{addEventListener(){}},matchMedia:()=>({matches:false}),isEnglish:false,tr:vi=>vi,URL,encodeURI};
new Script(get('evidence.js'),{filename:'evidence.js'}).runInNewContext(page);
const {render,source} = page.window.evidence;
const boards = [...html.matchAll(/data-proof="([a-z0-9]+)"/g)].map(m=>m[1]);
assert.equal(boards.length,7);
const headings = new Set([...proof.matchAll(/^## (.+)$/gm)].map(m=>m[1].toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,'').trim().replace(/\s/g,'-')));
for(const id of new Set([...boards,'intern','attend','video','yolo'])){
  assert.ok((ids.has(id)||id==='invite') && render(id).includes('evidence-limit'),id);
  assert.ok(headings.has(decodeURI(source(id).split('#')[1])),id+' source heading');
  if(id==='health')continue; // The three sample profiles come from a table in the project's own repository.
  const text = render(id).replace(/<(em|blockquote)\b[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' '); // without axis labels and the sample message
  for(const [figure] of text.matchAll(/\d{1,3}(?:\.\d{3})+|\d+,\d+|\d+\/\d+/g))assert.ok(proof.includes(figure)||proof.includes(figure.replace('/',' / ')),id+': '+figure);
}

// Both languages: each Vietnamese sentence in the page has its English version.
const known = new Script('('+get('i18n.js').split('const copy=')[1].split('\n };')[0]+'\n})').runInNewContext();
const names = new Set(['Đặng Gia Khánh','Đặng Gia','Khánh','Tiếng Việt','© Đặng Gia Khánh']);
const words = html.split('<body>')[1].replace(/<(script|noscript|symbol)\b[\s\S]*?<\/\1>/g,'').replace(/<!--[\s\S]*?-->/g,'');
const plain = s => s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const texts = [...words.matchAll(/>([^<]+)</g),...words.matchAll(/ (?:title|alt|aria-label|placeholder)="([^"]+)"/g)].map(m=>plain(m[1]));
for(const text of texts)if(/[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i.test(text) && !names.has(text))assert.ok(Object.hasOwn(known,text),'No English for: '+text);
for(const [vi,en] of Object.entries(known))assert.ok(vi.trim() && en.trim(),vi);

// The project films: one for every project, five steps that last as long as the film itself, a note on
// what is only an illustration, a source from outside, and no figure that KIEM-CHUNG.md does not know.
const seconds = file => { // the length written into the header of an mp4
  const b = read(file), i = b.indexOf('mvhd')+4, long = b[i]===1;
  return long ? Number(b.readBigUInt64BE(i+24))/b.readUInt32BE(i+20) : b.readUInt32BE(i+16)/b.readUInt32BE(i+12);
};
const spoken = {}, tours = {};
for(const lang of ['vi','en']){
  class Quiet { observe(){} unobserve(){} }
  const stage = {window:{},document:{currentScript:{src:'https://example.com/films.js?v=1'},documentElement:{dataset:{}},addEventListener(){}},navigator:{},URL,matchMedia:()=>({matches:false}),addEventListener(){},IntersectionObserver:Quiet,MutationObserver:Quiet,setTimeout(){},tr:(vi,en)=>lang==='vi'?vi:en};
  new Script(get('films.js'),{filename:'films.js'}).runInNewContext(stage);
  spoken[lang] = stage.window.projectFilms.films;tours[lang] = stage.window.projectFilms.tour;
}
assert.deepEqual(new Set(Object.keys(spoken.vi)),ids,'A film for every project');
for(const id of ids){
  const film = spoken.vi[id], other = spoken.en[id], name = film.file||id, total = film.seconds.reduce((a,b)=>a+b,0);
  assert.equal(film.steps.length,film.seconds.length,id+' steps');assert.equal(other.steps.length,film.steps.length,id+' steps in English');
  for(const kind of ['.mp4','-hd.mp4','.avif','.webp'])assert.ok(existsSync('assets/film/'+name+kind),name+kind);
  assert.ok(Math.abs(seconds('assets/film/'+name+'.mp4')-total)<.12,id+' film lasts '+seconds('assets/film/'+name+'.mp4')+' s, its steps '+total+' s');
  assert.ok(Math.abs(seconds('assets/film/'+name+'-hd.mp4')-total)<.12,id+' sharper film');
  assert.ok(read('assets/film/'+name+'.mp4').length<5e6 && read('assets/film/'+name+'-hd.mp4').length<8e6,name+' is too large');
  for(const [from,to,line] of film.say||[])assert.ok(from<to && to<=total && line.trim(),id+' say');
  assert.ok(film.note.trim() && other.note.trim() && film.note!==other.note,id+' note');
  const [line,link,source] = film.real;
  assert.ok(line.trim() && source.trim() && /^https:\/\//.test(link) && proof.includes(link),id+' source '+link);
  const words = [...film.steps,...(film.say||[]).map(s=>s[2]),film.note].join(' ');
  for(const [figure] of words.matchAll(/\d{1,3}(?:\.\d{3})+|\d+,\d+(?:–\d+,\d+)?|\d{3,}/g))assert.ok(proof.includes(figure)||html.includes(figure),id+' film: '+figure);
  // Vietnamese numbers its months, English names them, so "tháng 4" is not a figure to compare.
  const figures = steps=>steps.join(' ').replace(/tháng \d+/g,'').replace(/\D/g,'');
  assert.equal(figures(film.steps),figures(other.steps),id+' figures in English');
}
// The names on the films: known figures only, the same ones in both languages, inside the time of the film, and for
// every name the way of its thing. After a change to a film, a time or a thing: node scripts/films/names.mjs.
{
  const [vi,other] = ['vi','en'].map(lang=>{const page = {window:{},tr:(vi,en)=>lang==='vi'?vi:en};new Script(get('film-names.js'),{filename:'film-names.js'}).runInNewContext(page);return page.window.filmNames});
  assert.deepEqual(new Set(Object.keys(vi.names)),ids,'Names for every film');
  for(const id of ids){
    const total = spoken.vi[id].seconds.reduce((a,b)=>a+b,0);assert.equal(vi.tracks[id]?.length,vi.names[id].length,id+' tracks');
    vi.names[id].forEach(([thing,from,to,u,v,text,kind='',small=''],i)=>{
      const where = id+' name '+text, row = other.names[id][i], words = text+' '+small, abroad = row[5]+' '+(row[7]||''), figures = s=>s.replace(/tháng \d+/gi,'').replace(/\D/g,'');
      assert.ok(from<to && to<=total && u>0 && u<1 && v>0 && v<1 && text.trim() && row[5].trim(),where);assert.ok(['','find','wide'].includes(kind),where);
      assert.equal(figures(words),figures(abroad),where+' in English');
      for(const [figure] of words.matchAll(/\d+,\d+|\d{3,}/g))assert.ok(proof.includes(figure)||html.includes(figure),where+': '+figure);
      if(thing)assert.equal(vi.tracks[id][i].length,2*(Math.round((to-from+.8)*5)+1),where+': run node scripts/films/names.mjs '+id);
    });
  }
}

// The scenes that a visitor can turn: every film has its script, the first screen a view for both shapes, and the
// stage draws with its own copy of three.js.
{
  const plan = {};new Script(get('scripts/films/opening-plan.js')).runInNewContext(plan);
  const lib = {};lib.self=lib.window=lib.globalThis=lib;new Script(get('vendor/three-films.min.js')).runInNewContext(lib);
  assert.equal(lib.THREE.REVISION,'160');assert.equal(typeof lib.THREE.RoundedBoxGeometry,'function');
  for(const id of ids)assert.match(get('scripts/films/'+(spoken.vi[id].file||id)+'.js'),/self\.film=\{/,id+' scene');
  for(const [name,{wide,square}] of Object.entries(plan.openingPlan.views))for(const view of [wide,square])assert.ok(view.cx.length===5&&view.cy.length===5&&view.zoom.length===5,name+' view');
  assert.ok(get('scripts/films/live-engine.js').includes("importScripts('engine.js'")&&get('films.js').includes("load('live.js','liveScene'),loadNames=load('film-names.js','filmNames')")&&html.includes('class="telling-turn" hidden'));
}
assert.ok(html.indexOf('src="films.js')>0 && html.indexOf('src="films.js')<html.indexOf('src="app.js') && html.includes('href="films.css'));

// What a visitor can try in every scene: a sentence and choices in both languages, a script that knows the choice, and
// the sounds and pictures that go with it.
{
  const live=get('live.js'),trials=new Function(live.slice(live.indexOf('const trials={'),live.indexOf('return {open};'))+';return trials')();
  assert.deepEqual(new Set(Object.keys(trials)),new Set([...ids].map(id=>spoken.vi[id].file||id)),'Something to try in every scene');
  for(const [name,{ask,then,chips,type}] of Object.entries(trials)){
    const script=get('scripts/films/'+name+'.js');assert.match(script,/self\.act=/,name+' answers');
    for(const pair of [ask,...(then?[then]:[]),...(type?[type]:[]),...chips.map(c=>c.slice(1,3))])assert.ok(pair.length===2&&pair.every(w=>w.trim())&&pair[0]!==pair[1]||/^mat khau|^nghi om/.test(pair[0]),name+': '+pair);
    for(const [,,,sound,picture] of chips)for(const f of [sound,picture])if(f)assert.ok(existsSync(f),name+': '+f);
    assert.ok(chips.length>=2&&chips.length<=4,name+' choices');
  }
  // The hive: 29 steps by 18 bands, and the counts that the scene says aloud.
  const hive=JSON.parse(get('scripts/films/ui/hive-try.json')),told=get('scripts/films/hive.js');
  for(const key of ['queen','queenless','newqueen'])assert.ok(hive[key].columns.length===522&&hive[key].louder.length===522&&hive[key].day.length===24,'hive '+key);
  for(const key of ['queenless','newqueen'])assert.ok(told.includes(hive[key].louder.reduce((a,b)=>a+b,0)+' trong 522'),'hive '+key+': the count in the sentence');
  assert.ok(hive.queen.day.every(l=>l===0)&&hive.newqueen.day.every(l=>l===2)&&hive.queenless.day.indexOf(2)===5,'hive days');
  // The leaf: for every photo the page of the app that names it.
  for(const key of ['healthy','algal','thrips','coffee'])assert.ok(existsSync('scripts/films/ui/leaf-'+key+'-2.webp'),'leaf '+key);
}
// What the search film shows is what the search in demo/pdf answers today.
execFileSync(process.execPath,['scripts/films/pdf-data.mjs','check'],{stdio:['ignore','ignore','inherit']});

// The four large scenes, each a film. Each one lasts as long as its steps, has a
// name for every thing that is marked, and no figure that KIEM-CHUNG.md does not know.
{
  const source = get('opening.js').match(/const stories=(\{[\s\S]*?\n\});/)[1], box = {window:{}};
  new Script(get('opening-marks.js')).runInNewContext(box);
  const [vi,en] = [0,1].map(i=>new Function('tr','return '+source)((...options)=>options[i])), marks = box.window.openingMarks;
  assert.deepEqual(Object.keys(vi),['leaf','hive','health','m1']);
  const limits = {'-wide':9e6,'-wide-small':6.5e6,'-square':6e6};
  for(const [id,story] of Object.entries(vi)){
    const other = en[id], total = story.seconds.reduce((a,b)=>a+b,0), track = marks[story.film];
    assert.ok(story.seconds.length===5 && spoken.vi[id].steps.length===5,id+' steps');
    for(const [shape,limit] of Object.entries(limits)){
      const file = 'assets/opening/'+story.film+shape+'.mp4';
      assert.ok(Math.abs(seconds(file)-total)<.12,file+' lasts '+seconds(file)+' s, its steps '+total+' s');
      assert.ok(read(file).length<limit,file+' is too large: '+read(file).length);
    }
    for(const shape of ['-wide','-square'])for(const kind of ['.avif','.webp'])assert.ok(existsSync('assets/opening/'+story.film+shape+kind),story.film+shape+kind);
    assert.equal(story.names.length,track.length,id+' names');
    story.names.forEach(([text,wide,square,,small],i)=>{
      const mark = track[i];
      assert.ok(text.trim() && other.names[i][0].trim() && [...wide,...square].every(v=>v>0&&v<1),id+' name '+text);
      assert.ok(mark.from<mark.to && mark.to<=total,id+' time of '+text);
      if(mark.wide)for(const line of [mark.wide,mark.square])assert.ok(line.length%2===0 && mark.start+(line.length/2-1)/5>=mark.to-.01,id+' line of '+text);
      for(const [figure] of ((text+' '+(small||'')).matchAll(/\d+(?:,\d+)?%?/g)))assert.ok(proof.includes(figure),id+' name: '+figure);
      const digits = value=>value.replace(/\D/g,'');
      assert.equal(digits(text+(small||'')),digits(other.names[i][0]+(other.names[i][4]||'')),id+' figures of '+text+' in English');
    });
    // What the page says before any script runs is what the film says. The two scenes about health say what they are not.
    const start = html.split('data-scene="'+id+'"')[1].split('</section>')[0];
    assert.ok(start.includes('<span>'+spoken.vi[id].steps[0]+'</span>'),id+' first caption');
    assert.deepEqual([...start.split('class="telling-steps"')[1].split('</ol>')[0].matchAll(/<button type="button" aria-label="([^"]+)"/g)].map(m=>m[1]),[...spoken.vi[id].steps],id+' captions');
    const care = start.match(/class="telling-note">([^<]+)</)?.[1];
    assert.ok(id==='m1'?care.startsWith('Đang nghiên cứu.'):id==='health'?/không phải chẩn đoán/.test(care):!care,id+' note');
  }
}

// The overview film: ten scenes in the order of its list, as long as the file says.
assert.ok(html.includes('class="tour-open"') && app.includes('markupTour('));
{
  const [vi,en] = ['vi','en'].map(lang=>tours[lang]);
  assert.deepEqual(new Set(vi.order),ids,'Every project is in the overview film');
  for(const tour of [vi,en]){assert.equal(tour.lines.length,10);assert.equal(tour.seconds.length,10)}
  for(const size of ['','-hd'])assert.ok(Math.abs(seconds('assets/film/tour'+size+'.mp4')-vi.lead-vi.seconds.reduce((a,b)=>a+b,0))<.15,'tour'+size+' lasts '+seconds('assets/film/tour'+size+'.mp4')+' s');
  for(const kind of ['.avif','.webp'])assert.ok(existsSync('assets/film/tour'+kind));
}

// The apps that run on this site: each one leads back to its project, keeps search engines away and asks no other site for files.
const demos = ['leaf','hive','health','attend','intern','pdf','video','retail','yolo'];
assert.deepEqual([...app.matchAll(/projectDemos=window\.projectDemos=Object\.fromEntries\((\[[^\]]+\])/g)].map(m=>JSON.parse(m[1].replaceAll("'",'"')))[0],demos,'the demos in app.js');
assert.deepEqual([...html.matchAll(/<a href="demo\/(\w+)\/index\.html" target="_blank" rel="noopener">/g)].map(m=>m[1]).filter((id,i,all)=>all.indexOf(id)===i).sort(),[...demos].sort(),'the demos in the footer');
for(const id of demos){
  const page = get('demo/'+id+'/index.html');
  assert.ok(ids.has(id) && page.includes('href="../../index.html#du-an-'+id+'"') && page.includes('content="noindex"') && page.includes('../bar.js'),'demo '+id);
  for(const [,address] of page.matchAll(/<(?:script|link|img|iframe)\b[^>]*?(?:src|href)="(https?:[^"]+)"/g))assert.fail('demo '+id+' loads '+address);
}
{
  const script = get('demo/leaf/leaf.js'), sizes = script.match(/sizes=\[(\d+),(\d+)\]/).slice(1).map(Number);
  assert.deepEqual(sizes,['demo/leaf/ort/ort-wasm-simd-threaded.bin','demo/leaf/model/durian-v3-web.bin'].map(f=>read(f).length),'sizes in demo/leaf/leaf.js');
  const box = {window:{}};new Script(get('demo/leaf/conditions.js')).runInNewContext(box);
  assert.equal(box.window.conditions.length,16);
  for(const [key,...parts] of box.window.conditions)for(const pair of parts)assert.ok(pair.length===2 && pair[0].length && pair[1].length,key);
}

// The pages written for this site speak both languages: every text that carries Vietnamese has its English beside it.
for(const id of ['leaf','pdf','attend','video','yolo']){
  const body = get('demo/'+id+'/index.html').split('<main>')[1].split('</main>')[0];
  for(const [,tag,attributes,text] of body.matchAll(/<(h1|h2|p|li|button|b|small|span|legend|label|summary)\b([^>]*)>([^<]*[à-ỹđ][^<]*)</gi))assert.ok(/data-en=/.test(attributes),'demo '+id+': no English for "'+text.trim().slice(0,60)+'" in <'+tag+'>');
}
{
  const sizes = get('demo/yolo/yolo.js').match(/sizes=\[(\d+),(\d+)\]/).slice(1).map(Number), shown = JSON.parse(get('demo/yolo/mau/mau.json')), m = shown.measured;
  assert.deepEqual(sizes,['demo/leaf/ort/ort-wasm-simd-threaded.bin','demo/yolo/model/yolo11n-pose-web.bin'].map(f=>read(f).length),'sizes in demo/yolo/yolo.js');
  for(const s of shown.samples)for(const end of ['','-nho'])assert.ok(existsSync('demo/yolo/mau/'+s.file+end+'.webp'),s.file);
  for(const text of [m.right+' / '+m.pairs,m.boxOnly+' / '+m.pairs,m.near.join(' / '),m.distant.join(' / '),m.scenes+' cảnh',m.people+' người'])assert.ok(proof.includes(text),'demo yolo: '+text);
  assert.ok(existsSync('demo/yolo/LICENSE'));
}
for(const [file,part] of [['pyodide.asm.wasm.gz','demo/python/'],['python_stdlib.zip','demo/python/']])assert.ok(get('demo/python/boot.js').includes("'"+file+"':"+read(part+file).length),'size of '+file+' in demo/python/boot.js');

// What search engines and shared links read.
for(const name of ['robots.txt','sitemap.xml','site.webmanifest','404.html'])assert.ok(existsSync(name),name);
for(const icon of JSON.parse(get('site.webmanifest')).icons)assert.ok(existsSync(icon.src.split('?')[0]),icon.src);
const card = read('assets/share.jpg');
assert.equal(card.readUInt16BE(0),0xffd8);
assert.ok(html.includes('content="https://giakhanh22102004abcd-cmyk.github.io/assets/share.jpg"'));
JSON.parse(html.split('<script type="application/ld+json">')[1].split('</script>')[0]);
// What stands behind each project (cases.js) and the pages with their own address (scripts/pages/make.mjs).
let counted;
{
const cased = {window:{}};
new Script(get('cases.js'),{filename:'cases.js'}).runInNewContext(cased);
const {list:reasons,kinds} = cased.window.cases;
const catalog = {vi:new Script(get('projects.js')+';({projects,groups})').runInNewContext(),en:new Script(get('projects.en.js')+';englishProjects').runInNewContext()};
const paged = catalog.vi.projects.filter(p=>p.page);
assert.equal(JSON.stringify(Object.keys(reasons).sort()),JSON.stringify(paged.map(p=>p.id).sort()));
const both = (pair,where) => assert.ok(pair?.length===2 && pair.every(t=>typeof t==='string'&&t.trim()),'Two languages: '+where);
let sourced = 0;
for(const [id,c] of Object.entries(reasons)){
  assert.ok(c.flow.length>=4 && c.flow.length<=6 && c.flow[0].is==='in' && c.flow.every(step=>kinds[step.is]),id+' flow');
  for(const step of c.flow)for(const pair of [step.t,step.d,...(step.side?[step.side.t,step.side.d]:[])])both(pair,id);
  if(!catalog.vi.projects.find(p=>p.id===id).repo){ // without a repository the project notes are the source
    assert.ok(c.page?.startsWith('https://app.notion.com/p/') && c.page.includes(catalog.vi.projects.find(p=>p.id===id).notion));
    for(const part of [...c.picks,c.miss,c.next]){both(part.a,id);if(part.q)both(part.q,id)}
    continue;
  }
  assert.ok(/^[0-9a-f]{40}$/.test(c.at) && [3,4].includes(c.picks.length) && c.flow.some(step=>step.is==='man'),id+' decisions');
  for(const part of [...c.picks,c.miss,c.next]){both(part.a,id);if(part.q)both(part.q,id);if(part.try){both(part.try.t,id);assert.ok(get(part.try.go).length,id+' trial');}assert.match(part.src,/^[\w./-]+(#.+)?$/,id);sourced++}
  assert.ok(proof.includes(c.at.slice(0,8)),'KIEM-CHUNG.md names the version of '+id);
}
const map = get('sitemap.xml'), root = 'https://giakhanh22102004abcd-cmyk.github.io/';
const bare = s => s.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&').replace(/\s+/g,' ');
for(const lang of ['vi','en'])for(const p of paged){
  const q = lang==='vi'?p:catalog.en[p.id], other = lang==='vi'?catalog.en[p.id]:p, file = q.page+'index.html', n = lang==='vi'?0:1;
  assert.match(q.page,lang==='vi'?/^du-an\/[a-z-]+\/$/:/^en\/projects\/[a-z-]+\/$/);
  const page = get(file), body = bare(page), c = reasons[p.id], late = file+' is out of date: run scripts/pages/make.mjs';
  for(const text of [q.name,q.card.headline,q.card.goal,q.card.context,q.approach,q.result,q.limit])assert.ok(body.includes(bare(text).trim()),late+' ('+text.slice(0,40)+')');
  for(const step of c.flow)for(const pair of [step.t,step.d,...(step.side?[step.side.t,step.side.d]:[])])assert.ok(body.includes(pair[n]),late+' ('+pair[n]+')');
  for(const part of c.picks?[...c.picks,c.miss,c.next]:[]){assert.ok(body.includes(part.a[n]),late+' ('+part.a[n].slice(0,40)+')');assert.ok(page.includes(c.page||encodeURI(c.at+'/'+part.src)),file+' source '+part.src)}
  assert.ok(page.includes('<link rel="canonical" href="'+root+q.page+'">') && page.includes('hreflang="'+(lang==='vi'?'en':'vi')+'" href="'+root+other.page+'"'),file+' addresses');
  assert.ok(map.includes('<loc>'+root+q.page+'</loc>'),file+' in sitemap.xml');
  assert.ok(lang==='en'||html.includes('<li><a href="'+q.page+'">'),file+' in the list without scripts');
  const facts = JSON.parse(page.split('<script type="application/ld+json">')[1].split('</script>')[0]);
  assert.equal(facts['@graph'][0].url,root+q.page);
  assert.ok(!page.includes('class="names"'),file+' has names that nothing moves');
  const reel = facts['@graph'].find(f=>f['@type']==='VideoObject');
  for(const at of [reel.contentUrl,reel.thumbnailUrl])assert.ok(existsSync(at.slice(root.length)),file+' film '+at);
  assert.equal(page.match(/<h1\b/g).length,1);
  // <base> makes every address start at the root of the site.
  assert.ok(page.includes('<base href="'+'../'.repeat(q.page.split('/').length-1)+'">'));
  for(const [,at] of page.matchAll(/ (?:href|src|srcset)="([^"#][^"]*)"/g)){
    if(/^(https?:|mailto:|tel:|\.\.\/)/.test(at))continue;
    const local = decodeURI(at.split(/[?#]/)[0]);
    assert.ok(existsSync(local.endsWith('/')?local+'index.html':local),file+' leads to '+at);
  }
  const picture = page.match(/og:image" content="https:\/\/giakhanh22102004abcd-cmyk\.github\.io\/([^"?]+)/)[1];
  assert.equal(read(picture).readUInt16BE(0),0xffd8,picture);
  assert.doesNotMatch(page,privateResearch,file);
}
assert.equal(sourced,43);
counted = [paged.length,sourced];
}
console.log('OK: garden story, two biomedical figures, chart figures against KIEM-CHUNG.md, English for every Vietnamese text, four films of the first screen, ten project films and their overview, nine apps to try, '+counted[0]+' project pages in two languages, '+counted[1]+' decisions with their source, search and sharing files.');
await import('./match.mjs');
