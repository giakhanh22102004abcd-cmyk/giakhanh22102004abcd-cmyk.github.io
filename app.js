'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const email=$('#profile-email').textContent.trim();
const gh='https://github.com/giakhanh22102004abcd-cmyk';
const notion='https://app.notion.com/p/';
const ext=(url,title,ico)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+(ico?icon(ico):'')+title+'</a>';
const header=$('#header'),nav=$('#nav'),menu=$('.mobile-nav'),effectButtons=$$('button.fx');
const prefer=matchMedia('(prefers-reduced-motion: reduce)');
const cpus=navigator.hardwareConcurrency||6,mem=navigator.deviceMemory||6;
let autoTier=navigator.connection?.saveData||cpus<3||mem<3?1:cpus<5||mem<4?2:3;
// A machine that fell behind during this visit keeps the light effects.
try{if(sessionStorage.getItem('gk-light'))autoTier=Math.min(2,autoTier)}catch{}
let tier=1;
let selectedFx=null;
try{selectedFx=localStorage.getItem('gk-effects')}catch{}
function setFX(){
 tier=selectedFx==='off'?1:selectedFx==='on'?Math.max(2,autoTier):prefer.matches?1:autoTier;
 document.documentElement.dataset.fx=tier;
 // The films ask what the visitor chose, not what the machine can do.
 document.documentElement.dataset.fxChoice=selectedFx==='off'?'off':'';
 const label=tier===1?tr('Bật hiệu ứng','Enable effects'):tr('Tắt hiệu ứng','Disable effects');
 for(const fx of effectButtons){
  // The name stays the same and the switch shows the state.
  fx.querySelector('span').textContent=tr('Hiệu ứng','Effects');
  fx.setAttribute('aria-label',tr('Hiệu ứng','Effects'));
  fx.title=label;fx.setAttribute('aria-pressed',tier>1);
 }
}
for(const fx of effectButtons)fx.onclick=()=>{
 selectedFx=tier===1?'on':'off';try{localStorage.setItem('gk-effects',selectedFx)}catch{}
 // Whoever turns the effects on again wants to see the 3D figures try again.
 if(selectedFx==='on')window.portfolioFX?.forget();
 setFX();
};
addEventListener('gk-slow',()=>{autoTier=Math.min(2,autoTier);try{sessionStorage.setItem('gk-light','1')}catch{}setFX()});
prefer.addEventListener?.('change',()=>{selectedFx=null;setFX()});
setFX();
const menuItems=$$('.nav-item');
const submenuFor=button=>document.getElementById(button.getAttribute('aria-controls'));
$('#nav-projects').innerHTML=groups.map((group,i)=>`<div role="group" aria-labelledby="menu-${i}"><p id="menu-${i}">${group.name}</p>${group.projects.map(id=>`<button type="button" data-detail="${id}" aria-haspopup="dialog">${projects.find(p=>p.id===id).card.title}</button>`).join('')}</div>`).join('')
 +`<button type="button" class="tour-open" aria-haspopup="dialog" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>${tr('Cả 10 dự án trong một phút','All 10 projects in one minute')}</button>`;
for(const item of $$('.profile-links a:not([href*="KIEM-CHUNG.md"])'))$('#nav-profile').append(item.cloneNode(true));
function reveal(button){
 for(const item of menuItems){
  const control=item.querySelector('.disclose'),active=control===button;
  control.setAttribute('aria-expanded',active);
  submenuFor(control).hidden=!active;
 }
}
function menuOpen(open){
 reveal();
 header.classList.toggle('expanded',open);
 menu.setAttribute('aria-expanded',open);
 menu.setAttribute('aria-label',open?tr('Đóng trình đơn','Close menu'):tr('Mở trình đơn','Open menu'));
 menu.innerHTML=icon(open?'close':'menu');
}
matchMedia('(max-width:740px)').addEventListener('change',()=>menuOpen(false));
menu.onclick=()=>menuOpen(!header.classList.contains('expanded'));
for(const item of menuItems){
 const control=item.querySelector('.disclose');
 control.hidden=false;
 control.onclick=()=>reveal(submenuFor(control).hidden?control:null);
 item.addEventListener('keydown',e=>{
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();
  reveal(control);
  const options=[...submenuFor(control).querySelectorAll('a,button')];
  const i=options.indexOf(e.target),down=e.key==='ArrowDown';
  options[i<0?(down?0:options.length-1):(i+(down?1:-1)+options.length)%options.length].focus();
 });
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const open=$('.disclose[aria-expanded="true"]');
 if(open){reveal();open.focus()}
 else if(header.classList.contains('expanded')){menuOpen(false);menu.focus()}
});
document.addEventListener('click',e=>{
 if(e.composedPath().includes(menu)||e.target.closest('.disclose'))return;
 if(!nav.contains(e.target)||e.target.closest('a,button')){
  if(e.target.closest('#nav-projects'))(header.classList.contains('expanded')?menu:$('#nav-projects').previousElementSibling).focus();
  if(header.classList.contains('expanded'))menuOpen(false);
  else reveal();
 }
});
document.addEventListener('focusin',e=>{
 if(!header.contains(e.target)&&header.classList.contains('expanded'))menuOpen(false);
 const open=$('.disclose[aria-expanded="true"]');
 if(open&&!open.parentElement.contains(e.target))reveal();
});
// Contact forms use the same account URLs as the footer.
const socialURL=key=>document.querySelector('.profile-icons use[href="#'+key+'"]').closest('a').href;
/* The rooms: results, experience, the job post, questions and the list. Outside stands only their name, the
   words wait inside until someone asks for them. */
/* On a slow machine a smooth way to a section can end beside it, because the parts above it still change their height.
   Once the way has really ended, the section is brought to its place. Whoever scrolls by hand is left alone. */
let journey=0;for(const kind of ['wheel','touchmove','keydown'])addEventListener(kind,()=>{journey++},{passive:true});
function arrive(id){
 const goal=document.getElementById(id),mine=++journey;if(!goal||goal.closest('dialog')||!('onscrollend' in window))return;let looks=3,timer=0;
 const moved=()=>clearTimeout(timer),stop=()=>{moved();removeEventListener('scrollend',ended);removeEventListener('scroll',moved)};
 const ended=()=>{moved();timer=setTimeout(()=>{
  if(mine!==journey||!looks--||document.querySelector('dialog[open]'))return stop();
  if(Math.abs(goal.getBoundingClientRect().top-parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))>24)goal.scrollIntoView({behavior:'instant'});else stop();
 },250)};
 addEventListener('scrollend',ended);addEventListener('scroll',moved,{passive:true});setTimeout(stop,8000);
}
function enterRoom(id){const room=document.getElementById(id)?.closest('details.room');if(room)room.open=true;return room}
document.addEventListener('click',e=>{const link=e.target.closest('a[href^="#"]');if(link){enterRoom(link.hash.slice(1));arrive(link.hash.slice(1))}},true);
addEventListener('hashchange',()=>enterRoom(location.hash.slice(1)));
if(enterRoom(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView();
const navigation=$$('#nav a[href^="#"]').map(a=>[a,$(a.hash)]);
let current;
function scrollState(){
 header.classList.toggle('scrolled',scrollY>20);
 // At the top of the page no section is current yet.
 const active=navigation.filter(([,section])=>section.getBoundingClientRect().top<innerHeight*.33).at(-1)?.[0];
 if(active!==current){current?.removeAttribute('aria-current');active?.setAttribute('aria-current','location');current=active}
}
let scrollQueued=false;
function requestScrollState(){
 if(scrollQueued)return;
 scrollQueued=true;
 requestAnimationFrame(()=>{scrollQueued=false;scrollState()});
}
addEventListener('scroll',requestScrollState,{passive:true});
addEventListener('resize',requestScrollState,{passive:true});
scrollState();
// Restore the search only for the page reached by a language switch.
const restored=(()=>{
 try{
  const saved=JSON.parse(sessionStorage.getItem('gk-switch'));
  sessionStorage.removeItem('gk-switch');
  return saved?.url===location.href ? saved : {};
 }catch{return {}}
})();
const projectOf=id=>projects.find(p=>p.id===id),groupOf=id=>groups.find(g=>g.projects.includes(id));
const orderedProjects=groups.flatMap(g=>g.projects.map(projectOf));

// These nine run entirely in the browser, so a visitor can try them on this site.
const projectDemos=window.projectDemos=Object.fromEntries(['leaf','hive','health','attend','intern','pdf','video','retail','yolo'].map(id=>[id,'demo/'+id+'/index.html'+(isEnglish?'?lang=en':'')]));
const tryIt=(id,look,at='')=>projectDemos[id]?`<a class="${look}" href="${projectDemos[id]+at}" target="_blank" rel="noopener">${tr('Dùng thử ngay','Try it now')}${icon('case-open')}</a>`:'';
// What the picture of the app shows on the page of its project, and the place in the app where a press on it leads.
// The pictures are taken by scripts/pages/apps.mjs.
const appViews={
 leaf:[tr('Đưa một tấm ảnh lá, AI gọi tên bệnh, chỉ chỗ nó nhìn vào và nói việc nên làm. Mô hình của dự án chạy ngay trong trình duyệt.','Give it a photo of a leaf: the AI names the disease, shows where it looked and says what to do. The project’s model runs in the browser.')],
 hive:[tr('Trang thật của dự án. Trại ví dụ hiện trên hình 3D, vòng đỏ là tổ cần mở trước, bên cạnh nói vì sao.','The project’s real page. A sample apiary stands there in 3D, a red ring marks the hives to open first, and the reasons are beside it.'),'#hom-nay'],
 health:[tr('Trang thật của dự án. Bấm một người trong danh sách mẫu để thấy bệnh nằm ở đâu trên cơ thể 3D và đi tới não ra sao.','The project’s real page. Pick a person from the sample list to see where the illness sits on a 3D body and how it reaches the brain.'),'#danh-sach'],
 attend:[tr('Sửa một chữ trong tin nhắn, bộ luật Python của dự án tính lại bảng công ngay trên máy bạn.','Change a word in a message, and the project’s Python rules work out the timesheet again on your device.')],
 intern:[tr('Ứng dụng thật với thực tập sinh mẫu: ai vào làm, ai sắp hết hạn, 12 tuần tới còn bao nhiêu người.','The real app with sample interns: who starts, who is about to finish, and how many remain over the next 12 weeks.')],
 pdf:[tr('Gõ câu hỏi không dấu cũng được. Máy mở đúng trang và tô đoạn trả lời ngay trên trang gốc.','Type a question, even without Vietnamese accents. The app opens the right page and highlights the answer on it.')],
 video:[tr('Bộ luật của xưởng đọc từng cảnh trước khi dựng, nói chỗ nào sẽ hỏng và cách sửa.','The studio’s rules read every scene before it is made, and say what would go wrong and how to fix it.')],
 retail:[tr('Bảng điều khiển thật của dự án: doanh thu từ 2012 tới 2022 và dự báo cho từng tháng sau đó.','The project’s real dashboard: sales from 2012 to 2022 and the forecast for every month after that.')],
 yolo:[tr('Đưa một tấm ảnh, AI khoanh từng người rồi vẽ lại cả cảnh nhìn từ trên cao.','Give it a photo: the AI marks every person and redraws the scene from above.')]
};
const appView=id=>{
 const [text,at='']=appViews[id]||[];if(!text)return '';const file='assets/app/'+id,mark='?v=20261228p';
 return `<section class="page-app"><div class="app-words"><h3>${tr('Bản chạy thử','Try the app')}</h3><p>${text}</p>${tryIt(id,'secondary',at)}</div><a class="app-shot" href="${projectDemos[id]+at}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><picture>${['avif','webp'].map(kind=>`<source media="(max-width:600px)" type="image/${kind}" srcset="${file}-phone.${kind}${mark}" width="780" height="1240">`).join('')}<source type="image/avif" srcset="${file}.avif${mark}"><img src="${file}.webp${mark}" width="1440" height="900" loading="lazy" decoding="async" alt=""></picture></a></section>`;
};
// The list keeps to one headline, one result and one picture for each project. The film, the goal and
// the reasons wait on the page of the project.
const names={goal:tr('Mục tiêu','Goal'),source:tr('Mã nguồn','Source code')};
const resultOf=({metric,context,status})=>status?`<span class="research-status">${status}</span>`:`<strong>${metric}</strong> <span>${context}</span>`;
// The headline is a link to the page of its own, so it opens in a new tab or can be copied. A plain click
// opens the same project right here.
const openerOf=({id,page},content)=>page?`<a href="${page}" data-detail="${id}">${content}</a>`:`<button type="button" data-detail="${id}" aria-haspopup="dialog">${content}</button>`;
const sourceOf=({repo,card})=>repo?`<a class="source" href="${gh}/${repo}" target="_blank" rel="noopener noreferrer" aria-label="${names.source}: ${card.title}">${icon('github')}${names.source}</a>`:'';
$('#cases').innerHTML=groups.map((group,i)=>`<section class="project-group" data-group="${i}" aria-labelledby="goal-${i}">
  <div class="group-goal"><h3 id="goal-${i}">${group.name}</h3><p>${group.goal}</p></div>
  <ul role="list">${group.projects.map(projectOf).map(p=>`<li class="project-row" data-project="${p.id}">
   ${window.projectFilms?.still(p.id)??''}
   <div><h4>${openerOf(p,p.card.headline)}</h4><p class="project-name">${p.card.title}</p></div>
   <p class="project-result">${resultOf(p.card)}</p>
   <p class="project-ways">${tryIt(p.id,'try')}${sourceOf(p)}</p>
  </li>`).join('')}</ul>
 </section>`).join('');
for(const row of $$('.project-row'))window.projectFilms?.preview(row);
// The wall: every other project as a film that can be turned, with nothing but its name.
if(window.projectFilms)for(const tile of $$('.wall-tile')){
 const name=tile.querySelector('h3').textContent.trim();
 tile.querySelector('.film').outerHTML=window.projectFilms.markupTile(tile.dataset.scene,name);
 window.projectFilms.mount(tile);
}
// All ten films in one minute, for whoever has little time: on the first screen, in the menu and above the list.
if(window.projectFilms){
 for(const button of $$('.tour-open'))button.hidden=false;
 document.addEventListener('click',e=>{
  if(!e.target.closest('.tour-open'))return;
  openDialog(`<div class="page tour">${window.projectFilms.markupTour(Object.fromEntries(projects.map(p=>[p.id,p.card.title])))}</div>`);
  closeFilm=window.projectFilms.mount(inner.querySelector('.tour'),true);
 });
}

// The search box and the tick box hide the rows that do not match. The box also knows the skills in
// match.js: "LLM" finds every project with proof of it, and "Kubernetes" says that the profile has none.
const query=$('#project-query'),sourceOnly=$('#project-source'),resetFilters=$('.finder button');
const normalizeQuery=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
// Words that people search with and the short texts of a project do not use.
const alsoFind={
 leaf:'nông nghiệp, cây trồng, học sâu, phân loại ảnh, thị giác máy tính, Python, API, AI, agriculture, farming, crops, plant disease, deep learning, image classification, computer vision',
 hive:'nông nghiệp, nuôi ong, học máy, xử lý tín hiệu, AI, agriculture, farming, bees, machine learning, sound, signal processing',
 health:'y sinh, y tế, sức khỏe, học máy, bệnh án, xếp hạng, mô hình ngôn ngữ, language model, healthcare, health, medical, biomedical, machine learning, medical records, ranking',
 m1:'y sinh, y tế, sơ cứu, healthcare, first aid, choking',
 attend:'tự động hóa, nhân sự, tăng ca, mô hình ngôn ngữ, JSON, automation, HR, overtime, timesheet, attendance, language model',
 intern:'tự động hóa, nhân sự, xếp lịch, Python, automation, HR, schedule, scheduling, internship',
 pdf:'tự động hóa, tài liệu, tìm kiếm, tra cứu, ngôn ngữ tự nhiên, tiếng Việt, Vietnamese, automation, documents, search engine, information retrieval, natural language',
 video:'tự động hóa, quảng cáo, AI tạo sinh, mô hình ngôn ngữ, Claude, OpenAI, JSON, automation, advertising, marketing, generative AI, language model',
 retail:'bán lẻ, doanh thu, chuỗi thời gian, dữ liệu, học máy, dự báo, AI, retail, sales, time series, forecast, forecasting, data analysis, machine learning',
 yolo:'thị giác máy tính, học sâu, phát hiện đối tượng, camera, computer vision, deep learning, object detection'
};
const spaced=text=>' '+text.replace(/[^\p{L}\p{N}+#.]+/gu,' ').replace(/\.(?![\p{L}\p{N}])/gu,' ').replace(/\s+/g,' ').trim()+' ';
let searchIndex;
function indexProjects(){
 const words=new Map(projects.map(p=>[p.id,[p.name,p.id==='health'?'Stroke Risk Explainer':'',p.domain,p.stack,p.approach,p.card.title,p.card.headline,p.card.goal,alsoFind[p.id]]]));
 for(const skill of window.jobMatch?.skills??[])for(const {id} of skill.proof)if(id)words.get(id).push(...skill.names);
 searchIndex=[...words].map(([id,parts])=>{const text=spaced(parts.join(' , ').normalize('NFC').toLowerCase());return {id,text,bare:normalizeQuery(text)}});
 for(const entry of searchIndex)entry.bare=' '+entry.bare+' ';
}
// Whole words first, then the beginning of a word, then every word on its own. Accents count where
// they help: "Go" is not "gõ" and "y tế" is not in "cây tên", yet "dot quy" still finds "đột quỵ".
function withWords(typed,whole=false){
 if(!searchIndex)indexProjects();
 const exact=spaced(typed.normalize('NFC').toLowerCase()),plain=' '+normalizeQuery(exact)+' ',accents=/[^\x00-\x7f]/.test(exact);
 if(!exact.trim())return [];
 const find=(key,...parts)=>searchIndex.filter(e=>parts.every(part=>e[key].includes(part))).map(e=>e.id);
 const each=text=>text.trim().split(' ').filter(word=>word.length>1).map(word=>' '+word);
 const tries=[()=>find('text',exact),()=>find('bare',plain)];
 if(!whole){
  if(accents)tries.splice(1,0,()=>find('text',exact.trimEnd()),()=>each(exact).length>1?find('text',...each(exact)):[]);
  tries.push(()=>find('bare',plain.trimEnd()),()=>each(plain).length>1?find('bare',...each(plain)):[]);
 }
 for(const attempt of tries){const ids=attempt();if(ids.length)return ids}
 return [];
}
// Words around a skill that say nothing about it: "dự án nào dùng LLM".
const filler=/(?<![\p{L}\p{N}])(?:dự án|du an|nào|có|dùng|dung|về|làm|bằng|biết|và|hoặc|với|cho|projects?|which|that|uses?|using|used|with|about|and|or|for|in|the|an?|any|experience|kinh nghiệm|kỹ năng)(?![\p{L}\p{N}])/giu;
function findProjects(typed){
 const parts=[],notes=[],proofs=new Map();
 let rest='',at=0;
 for(const span of window.jobMatch?.read(typed).spans??[]){
  rest+=typed.slice(at,span.at)+' ';at=span.end;
  if(!span.entry.state)continue;
  const {name,state,near,proof}=span.entry,ids=[...proof.map(p=>p.id).filter(Boolean),...span.end-span.at>2?withWords(typed.slice(span.at,span.end),true):[]];
  // A skill shown outside the projects, such as Git, is answered in words and hides nothing.
  if(ids.length||state==='no'||state==='learned')parts.push(new Set(ids));
  else notes.push(name+': '+proof[0].say);
  if(state==='no')notes.push(name+': '+tr('chưa có trong hồ sơ.','not in the profile.')+(near?' '+near:''));
  if(state==='learned')notes.push(name+': '+tr('đã học, chưa có dự án.','studied, no project yet.'));
  for(const p of proof)if(p.id)proofs.set(p.id,[...proofs.get(p.id)??[],{...p,name}]);
 }
 rest=spaced(rest+typed.slice(at)).trim();
 if(parts.length||notes.length)rest=spaced(rest.replace(filler,' ')).trim();
 if(rest)parts.push(new Set(withWords(rest)));
 const all=projects.map(p=>p.id).filter(id=>parts.every(set=>set.has(id)));
 // No project has everything: show those with the most of it.
 const share=id=>parts.filter(set=>set.has(id)).length,best=Math.max(0,...projects.map(p=>share(p.id)));
 return {ids:new Set(all.length||!best?all:projects.map(p=>p.id).filter(id=>share(id)===best)),notes:[...new Set(notes)],proofs};
}
function filterProjects(){
 const typed=query.value.trim(),active=!!typed||sourceOnly.checked,guess=typed?findProjects(typed):{notes:[]};
 // One letter is the start of a word, not a search.
 const found=typed.length===1&&!guess.notes.length&&!withWords(typed,true).length?{notes:[]}:guess;
 let count=0;
 for(const group of $$('.project-group')){
  const rows=[...group.querySelectorAll('.project-row')];
  for(const row of rows){
   const p=projectOf(row.dataset.project);
   row.hidden=sourceOnly.checked&&!p.repo||!!found.ids&&!found.ids.has(p.id);
   // What this project did with the skill, and the lines of code that show it.
   row.querySelector('.project-proof')?.remove();
   const shown=[...new Map((found.proofs?.get(p.id)??[]).map(x=>[x.say,x])).values()].slice(0,2);
   if(shown.length&&!row.hidden)row.querySelector('.project-result').insertAdjacentHTML('beforeend','<span class="project-proof">'+shown.map(x=>`<span><b>${x.name}:</b> ${x.say}${x.at?` <a href="${window.jobMatch.file(p.id,x.at)}" target="_blank" rel="noopener noreferrer">${/(?:^|\/)docs\/|\.md(?:#|$)/.test(x.at)?tr('Tài liệu','Document'):tr('Đoạn mã','The code')}</a>`:''}</span>`).join('')+'</span>');
  }
  const left=rows.filter(row=>!row.hidden).length;
  group.hidden=!left;count+=left;
 }
 resetFilters.hidden=!active;
 $('#count').textContent=!active?'':count||found.notes.length?tr(count+' trên '+projects.length+' dự án',count+' of '+projects.length+' projects'):tr('Không có dự án nào khớp','No matching projects');
 const note=$('.finder-note');note.textContent=found.notes.join(' ');note.hidden=!found.notes.length;
 requestScrollState();
}
// The list of skills is only fetched by someone who is about to use it.
let skillList;
const loadSkills=window.loadSkills=()=>skillList??=new Promise(done=>document.head.append(Object.assign(document.createElement('script'),{src:'match.js?v=20261228p',onload(){searchIndex=null;done();drawTools();filterProjects()},onerror:()=>done()})));
query.addEventListener('focus',loadSkills,{once:true});
function showProjects({text='',source=false}={}){query.value=text;sourceOnly.checked=source;if(text)loadSkills();filterProjects()}
showProjects({text:typeof restored.query==='string'?restored.query:'',source:restored.sourceOnly===true});
query.addEventListener('input',filterProjects);
sourceOnly.addEventListener('change',filterProjects);
resetFilters.onclick=()=>{showProjects();query.focus()};
addEventListener('gk-switch',event=>{
 const state={url:event.detail,query:query.value,sourceOnly:sourceOnly.checked};
 try{sessionStorage.setItem('gk-switch',JSON.stringify(state))}catch{}
});
for(const link of $$('a[href="#du-an"]'))link.addEventListener('click',()=>showProjects());
function goToSection(id){
 const el=document.getElementById(id);enterRoom(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();arrive(id);
}
// A skill opens the list of projects that used it.
function drawTools(){
 for(const list of $$('[data-tools]')){
  list.replaceChildren(...(list.dataset.tools||=list.textContent).split(',').map(name=>{
   const tool=name.trim(),{ids}=findProjects(tool),uses=ids.size,open=uses>0&&uses<projects.length,chip=document.createElement(open?'button':'span');
   chip.textContent=tool;
   if(open){
    chip.type='button';
    chip.insertAdjacentHTML('beforeend','<span class="sr">, '+uses+tr(' dự án',uses===1?' project':' projects')+'</span>');
    chip.onclick=()=>{showProjects({text:tool});goToSection('du-an')};
   }
   return chip;
  }));
 }
}
drawTools();
const panel=$('#panel'),inner=$('#inner');
function openDialog(html){
 closeFilm?.();closeFilm=null;
 inner.innerHTML=html;if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
// Public README sections with instructions for running or evaluating each project.
const projectGuides={
 leaf:['chạy-thử-trên-cpu','Chạy trên CPU','Run on CPU'],
 hive:['dùng-thử-trên-máy-của-bạn','Chạy trên máy','Run locally'],
 pdf:['đo-lại','Đánh giá tìm kiếm','Evaluate retrieval'],
 attend:['cách-kiểm-chứng','Thử dữ liệu mẫu','Test sample data'],
 video:['chạy-thử-trên-máy','Chạy trên máy','Run locally'],
 intern:['cách-kiểm-chứng','Thử 20.000 lịch','Test 20,000 schedules'],
 retail:['cài-đặt-và-kiểm-thử','Chạy kiểm thử','Run tests'],
 health:['ai-cũng-tính-lại-được-các-con-số','Tính lại các con số','Recompute the figures']
};
const goalLine=text=>`<p class="goal-line"><span><strong>${names.goal}:</strong> <span>${text}</span></span></p>`;
let closeFilm;
// The previous and the next project, in the order of the list.
function neighbours(id){
 const at=orderedProjects.findIndex(p=>p.id===id),all=orderedProjects.length;
 const link=(step,label)=>{
  const p=orderedProjects[(at+step+all)%all];
  return `<button type="button" data-detail="${p.id}"><small>${label}</small>${p.card.headline}</button>`;
 };
 return `<nav class="project-nav paper" aria-label="${tr('Dự án khác','Other projects')}">${link(-1,tr('Dự án trước','Previous project'))}${link(1,tr('Dự án sau','Next project'))}</nav>`;
}
/* The page of a project opens with its headline and its film. The reasons follow in a calm column, the
   facts for a check stand beside it. */
function projectPage(p){
 const {id}=p,{headline,title,goal,status}=p.card,research=id==='m1',film=window.projectFilms?.markup(id,title);
 const guide=projectGuides[id],fact=(name,value)=>value?`<div><dt>${name}</dt><dd>${value}</dd></div>`:'';
 // Four repositories have an introduction in English. An English reader gets that one instead of a heading in the Vietnamese one.
 const abroad=tr(false,{hive:'README.en.md',health:'README.en.md',retail:'README.en.md',attend:'README_EN.md'}[id]);
 // Documents in the repository that a careful reader would look for next.
 const deeper={health:[['NGUON.md',tr('Nguồn dữ liệu','Data sources')]],hive:[...tr([['docs/xem_trong_7_phut.md','Xem cả dự án trong bảy phút']],[]),['docs/tom-tat-mot-trang.pdf',tr('Tóm tắt một trang, PDF','One-page summary, PDF in Vietnamese')],['docs/phan_bien.md',tr('Câu hỏi khó và câu trả lời','Hard questions, answered')]]};
 const sources=research?'':[p.repo&&ext(gh+'/'+p.repo,names.source,'github'),guide&&p.repo&&ext(gh+'/'+p.repo+(abroad?'/blob/main/'+abroad:'#'+guide[0]),abroad?'Read it in English':tr(guide[1],guide[2]),abroad?'book':'code'),p.repo&&ext(p.proof,tr('Kiểm chứng kết quả','Check results'),'book'),...(deeper[id]||[]).map(([file,name])=>ext(gh+'/'+p.repo+'/blob/main/'+file,name,'book')),p.notion&&ext(notion+p.notion+'?pvs=23',tr('Nhật ký Notion','Project notes'),'notion')].filter(Boolean).join('');
 const talk=`<button type="button" class="${projectDemos[id]?'secondary':'btn'}" data-contact="${id}">${icon('chat')}${research?tr('Liên hệ tìm hiểu dự án','Ask about the project'):tr('Trao đổi dự án','Discuss a project')}</button>`;
 return `<article class="page project-info" data-project="${id}" data-group="${groups.findIndex(g=>g.projects.includes(id))}">
  <div class="page-top">
   <div class="page-words">
    <p class="page-name">${p.name}</p>
    <h2 id="panel-title">${headline}</h2>
    ${research?'':goalLine(goal)}
    <p class="page-result">${resultOf(p.card)}</p>
    <div class="actions">${tryIt(id,'btn')}${talk}</div>
    ${id==='hive'?`<a class="watch" href="demo/hive/film/gioi-thieu.mp4" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>${tr('Phim 95 giây, có tiếng ong thật','95-second film with real bee sound, in Vietnamese')}</a>`:''}
   </div>
   ${film?`<div class="film-stage">${film.picture}${film.steps}</div>`:''}
  </div>
  <div class="page-body paper${research?' brief':''}">
   ${research?'':`<section class="page-way"><h3>${tr('Cách làm','How it works')}</h3><p class="lead">${p.approach}</p><div data-case="flow"></div></section>
   ${appView(id)}
   <div class="page-text">
    <section class="detail"><h3>${tr('Kết quả và phạm vi','Results and scope')}</h3>${window.evidence?.render(id==='health'?'invite':id,true)||''}<p class="result">${p.result}</p><p class="scope">${p.limit}</p></section>
    ${id==='health'?`<section><h3>${tr('Vì sao một người được mời?','Why is someone invited?')}</h3>${window.evidence?.render(id,true)||''}</section>`:''}
   </div>`}
   <aside class="page-facts" aria-label="${tr('Thông tin thêm','More about it')}">
    <dl>${fact(tr('Vai trò','Role'),p.role)}${fact(tr('Công cụ','Tools'),p.stack?.replaceAll(' · ',', '))}${fact(tr('Tự kiểm tra','Check it yourself'),sources&&`<span class="links">${sources}</span>`)}</dl>
    ${film?film.real+film.note:''}
    <button type="button" class="share" data-share>${icon('copy')}${tr('Sao chép liên kết','Copy link')}</button><span role="status" class="share-status"></span>
   </aside>
   ${research?'':'<div class="page-case" data-case="more"></div>'}
  </div>
  ${neighbours(id)}
 </article>`;
}
/* The way of the data, the decisions and the weak spots come from cases.js. It loads when the list of
   projects comes near, or when a project opens before that. */
let caseFile;
function loadCases(){
 return caseFile??=Promise.all([['script','src','cases.js?v=20261228p'],['link','href','cases.css?v=20261228p']].map(([tag,key,file])=>new Promise((done,failed)=>
  document.head.append(Object.assign(document.createElement(tag),{[key]:file,onload:done,onerror:failed},tag==='link'?{rel:'stylesheet'}:{}))))).catch(()=>{caseFile=null});
}
async function fillCase(p){
 await loadCases();
 const page=inner.querySelector(`.page[data-project="${p.id}"]`),parts=page&&window.cases?.render(p.id,isEnglish?'en':'vi',gh+'/'+p.repo);
 if(!parts)return;
 page.querySelector('[data-case=flow]').innerHTML=parts.flow;
 page.querySelector('[data-case=more]').innerHTML=parts.more;
}
new IntersectionObserver(([entry],watcher)=>{if(entry.isIntersecting){watcher.disconnect();loadCases()}},{rootMargin:'600px'}).observe($('#du-an'));
function showDetail(id,fromURL=false){
 const p=projectOf(id);if(!p)return;
 const hash='#du-an-'+p.id;
 if(!fromURL&&location.hash!==hash){
  const state={project:id,previous:location.hash};
  // Moving from one open project to the next keeps a single step in the history.
  if(panel.open)history.replaceState(history.state?.project?state:null,'',hash);
  else history.pushState(state,'',hash);
 }
 openDialog(projectPage(p));fillCase(p);
 const film=inner.querySelector('.film-stage');
 if(film)closeFilm=window.projectFilms.mount(film);
}
function routeProject(){
 const id=location.hash.match(/^#du-an-([a-z0-9]+)$/)?.[1];
 if(id&&projects.some(p=>p.id===id))showDetail(id,true);
 else if(panel.open)panel.close();
}
addEventListener('hashchange',routeProject);
panel.addEventListener('close',()=>{
 closeFilm?.();closeFilm=null;
 if(!location.hash.startsWith('#du-an-'))return;
 if(history.state?.project)history.back();
 else{
  // Whoever came by a link to one project finds its film behind the page.
  const place=$('[data-scene="'+location.hash.replace('#du-an-','')+'"]');
  history.replaceState(null,'',location.pathname+location.search);
  place?.scrollIntoView({behavior:'instant',block:place.matches('.wall-tile')?'center':'start'});
 }
});
document.addEventListener('click',async e=>{
 if(!e.target.closest('[data-share]'))return;
 const open=projectOf(location.hash.replace('#du-an-','')),display=$('.share-status');
 // A shared link leads to the page of its own, which carries a picture and a summary of the project.
 const url='https://giakhanh22102004abcd-cmyk.github.io/'+(open?.page||(isEnglish?'?lang=en':'')+location.hash);
 try{await navigator.clipboard.writeText(url);display.textContent=tr('Đã sao chép liên kết.','Link copied.')}
 catch{display.textContent=url}
});
routeProject();
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-detail]'),talk=e.target.closest('[data-contact]');
 if(detail){
  if(detail.href){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault()}
  showDetail(detail.dataset.detail);
 }else if(talk)window.contact(talk.dataset.contact);
});
$('.dismiss').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};

if(isEnglish)for(const link of $$('a[href^="demo/"],a[href="bio/index.html"]'))if(!link.search)link.search='?lang=en';
// The tool that compares a job post with the profile loads when its section comes near.
{const desk=document.getElementById('tuyen-dung');
 new IntersectionObserver(([entry],watcher)=>{
  if(!entry.isIntersecting)return;
  watcher.disconnect();
  loadSkills();
 },{rootMargin:'1200px'}).observe(desk)}
