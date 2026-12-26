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
const contactChoices=$('#lien-he .reach'),quickContact=$('.quick-contact');
const menuItems=$$('.nav-item');
const submenuFor=button=>document.getElementById(button.getAttribute('aria-controls'));
$('#nav-projects').innerHTML=groups.map((group,i)=>`<div role="group" aria-labelledby="menu-${i}"><p id="menu-${i}">${group.name}</p>${group.projects.map(id=>`<button type="button" data-detail="${id}" aria-haspopup="dialog">${projects.find(p=>p.id===id).card.title}</button>`).join('')}</div>`).join('');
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
const navigation=$$('#nav a[href^="#"]').map(a=>[a,$(a.hash)]);
let current;
function scrollState(){
 header.classList.toggle('scrolled',scrollY>20);
 const showChoices=contactChoices.getBoundingClientRect().top<innerHeight-60;
 quickContact.hidden=scrollY<innerHeight*.8||showChoices && document.activeElement!==quickContact;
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

// A single atlas holds the photographs of the projects without a 3D model.
const atlas=['attend','video','intern','pdf','','retail','','','yolo'];
const pictures={leaf:'photo-leaf',hive:'photo-hive',health:'health-data',m1:'photo-m1'};
function thumbnail(id){
 if(pictures[id])return '<span class="project-photo '+pictures[id]+'" aria-hidden="true"></span>';
 const n=atlas.indexOf(id);
 return '<span class="project-photo" aria-hidden="true" style="--x:'+(n%3)*50+'%;--y:'+Math.floor(n/3)*50+'%"></span>';
}

// These four run entirely in the browser, so a visitor can try them on this site.
const projectDemos=window.projectDemos=Object.fromEntries(['leaf','hive','health','retail','intern'].map(id=>[id,'demo/'+id+'/index.html'+(isEnglish?'?lang=en':'')]));
const tryIt=(id,look)=>projectDemos[id]?`<a class="${look}" href="${projectDemos[id]}" target="_blank" rel="noopener">${tr('Dùng thử ngay','Try it now')}${icon('case-open')}</a>`:'';
// Every group has one goal, and every project in it states its own goal and result.
const names={goal:tr('Mục tiêu','Goal'),result:tr('Kết quả','Result'),source:tr('Mã nguồn','Source code')};
function projectRow({id,repo,stack,card:{title,goal,metric,context,status}}){
 // The button covers the whole row. The link to the source code stays on top of it.
 const source=repo?`<a href="${gh}/${repo}" target="_blank" rel="noopener noreferrer" aria-label="${names.source}: ${title}">${icon('github')}${names.source}</a>`:'';
 const film=window.projectFilms?.markup(id,title);
 if(film)return `<li class="project-row has-film" data-project="${id}">
  <div class="project-text">
   <div class="project-lead"><h4><button type="button" data-detail="${id}" aria-haspopup="dialog">${title}</button></h4>
   ${goal?`<p><b>${names.goal}:</b> ${goal}</p>`:''}</div>
   ${film.steps}
  </div>
  <div class="film-side">${film.picture}${film.real}</div>
  <div class="project-foot">
   <p class="project-result"><b>${names.result}</b>${status?`<span class="research-status">${status}</span>`:`<strong>${metric}</strong> <span>${context}</span>`}</p>
   <div class="project-doors"><button type="button" class="more" data-detail="${id}" aria-haspopup="dialog">${status?tr('Xem đề tài','See the project'):tr('Xem cách làm','See how it works')}</button>${tryIt(id,'try')}<button type="button" class="ask" data-contact="${id}">${icon('chat')}${tr('Tôi có bài toán tương tự','I have a similar problem')}</button></div>
   ${stack?`<p class="project-tools">${stack.replaceAll(' · ',', ')}${source}</p>`:''}
  </div>
 </li>`;
 return `<li class="project-row" data-project="${id}">
  ${thumbnail(id)}
  <div class="project-text">
   <h4><button type="button" data-detail="${id}" aria-haspopup="dialog">${title}</button></h4>
   ${goal?`<p><b>${names.goal}:</b> ${goal}</p><p class="project-tools">${stack.replaceAll(' · ',', ')}${source}</p>`:''}
  </div>
  <p class="project-result"><b>${names.result}</b>${status?`<span class="research-status">${status}</span>`:`<strong>${metric}</strong> <span>${context}</span>`}</p>
  <span class="project-open">${icon('case-open')}</span>
 </li>`;
}
$('#cases').innerHTML=groups.map((group,i)=>`<section class="project-group" aria-labelledby="goal-${i}">
  <div class="group-goal"><h3 id="goal-${i}">${group.name}</h3><p>${group.goal}</p></div>
  <ul role="list">${group.projects.map(id=>projectRow(projectOf(id))).join('')}</ul>
 </section>`).join('');
for(const row of $$('.project-row.has-film'))window.projectFilms.mount(row);
if(window.projectFilms){
 const tour=$('#tour');
 tour.innerHTML=window.projectFilms.markupTour(Object.fromEntries(projects.map(p=>[p.id,p.card.title])));
 tour.hidden=false;window.projectFilms.mount(tour);
}

// The search box and the tick box hide the rows that do not match.
const query=$('#project-query'),sourceOnly=$('#project-source'),resetFilters=$('.finder button');
const normalizeQuery=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const searchIndex=new Map(projects.map(p=>[p.id,normalizeQuery([
 p.name,p.id==='health'?'Stroke Risk Explainer':'',p.domain,p.stack,p.approach,p.card.title,p.card.goal,groupOf(p.id).name,groupOf(p.id).goal
].join(' '))]));
function filterProjects(){
 const terms=normalizeQuery(query.value).split(/\s+/).filter(Boolean),active=terms.length>0||sourceOnly.checked;
 let found=0;
 for(const group of $$('.project-group')){
  const rows=[...group.querySelectorAll('.project-row')];
  for(const row of rows){
   const p=projectOf(row.dataset.project);
   row.hidden=sourceOnly.checked&&!p.repo||!terms.every(term=>searchIndex.get(p.id).includes(term));
  }
  const left=rows.filter(row=>!row.hidden).length;
  group.hidden=!left;found+=left;
 }
 resetFilters.hidden=!active;
 $('#count').textContent=!active?'':found?tr(found+' trên '+projects.length+' dự án',found+' of '+projects.length+' projects'):tr('Không có dự án nào khớp','No matching projects');
 requestScrollState();
}
function showProjects({text='',source=false}={}){query.value=text;sourceOnly.checked=source;filterProjects()}
showProjects({text:typeof restored.query==='string'?restored.query:'',source:restored.sourceOnly===true});
query.addEventListener('input',filterProjects);
sourceOnly.addEventListener('change',filterProjects);
resetFilters.onclick=()=>{showProjects();query.focus()};
addEventListener('gk-switch',event=>{
 const state={url:event.detail,query:query.value,sourceOnly:sourceOnly.checked};
 try{sessionStorage.setItem('gk-switch',JSON.stringify(state))}catch{}
});
// One of the three doors under the introduction leads to the eight projects with public code.
for(const link of $$('a[href="#du-an"]'))link.addEventListener('click',()=>showProjects({source:link.dataset.door==='code'}));
function goToSection(id){
 const el=document.getElementById(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();
}
// A skill opens the list of projects that used it.
for(const list of $$('[data-tools]')){
 const tools=list.textContent.split(',').map(tool=>tool.trim());
 list.replaceChildren(...tools.map(tool=>{
  const parts=normalizeQuery(tool).split(' '),uses=projects.filter(p=>p.stack&&parts.every(part=>normalizeQuery(p.stack+' '+p.name).split(/[^a-z0-9.+-]+/).includes(part))).length;
  const chip=document.createElement(uses?'button':'span');
  chip.textContent=tool;
  if(uses){
   chip.type='button';
   chip.insertAdjacentHTML('beforeend',' <small>'+uses+'<span class="sr">'+tr(' dự án',uses===1?' project':' projects')+'</span></small>');
   chip.onclick=()=>{showProjects({text:tool});goToSection('du-an')};
  }
  return chip;
 }));
}
const panel=$('#panel'),inner=$('#inner');
let closeViewer;
function openDialog(html){
 closeViewer?.();closeViewer=null;closeFilm?.();closeFilm=null;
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
const guidedProjects={
 leaf:['durian-leaf',tr('Từ tán sầu riêng đến các đốm nâu trên lá','From a durian tree to the brown spots on a leaf')],
 hive:['hive-audio',tr('Micro và máy ghi âm gắn trên thùng ong, kèm cảnh báo minh họa cho người nuôi','A hive-mounted microphone and recorder, with a sample alert for the beekeeper')],
 health:['stroke-survey',tr('Tắc mạch não và tình huống mất thăng bằng','A blocked brain artery and a possible loss of balance')],
 m1:['practice',tr('Người hỗ trợ dùng thiết bị minh họa trên nộm có dị vật đường thở','A helper operates a fictional device on a manikin with an obstructed airway')]
};
function projectViewer(id){
 const info=guidedProjects[id],film=window.projectFilms?.markup(id,projectOf(id).card.title);
 const story=film?`<h3>${id==='m1'?tr('Tình huống hóc dị vật','When someone chokes'):tr('Dự án hoạt động thế nào','How the project works')}</h3><div class="film-stage">${film.picture}${film.steps}${film.real}${film.note}</div>`:'';
 return story+(info?(film?`<h3>${tr('Tự xoay mô hình 3D','Turn the 3D model yourself')}</h3>`:'')+tourOf(id,info):'');
}
let closeFilm;
function startFilm(){const stage=inner.querySelector('.film-stage');closeFilm?.();closeFilm=stage?window.projectFilms.mount(stage):null}
function tourOf(id,info){
 const [image,description]=info;
 if(window.projectTour&&window.openProjectViewer)return window.projectTour.markup(id,image,description);
 return `<figure class="agri-demo"><img src="assets/${image}.webp" alt="${description}"></figure>`;
}
function showResearch(p){
 openDialog(`<div class="info project-info guided-project">
  <div class="project-title"><h2 id="panel-title">${p.name}</h2></div>
  <p class="research-status">${p.card.status}</p>
  ${projectViewer('m1')}
  <div class="actions"><button type="button" class="btn small-btn" data-contact="m1">${icon('chat')}${tr('Liên hệ tìm hiểu dự án','Ask about the project')}</button></div>${neighbours('m1')}
 </div>`);
 const stage=inner.querySelector('.agri-stage');
 if(stage)closeViewer=window.openProjectViewer(stage);
 startFilm();
}
// The previous and the next project, in the order of the list.
function neighbours(id){
 const at=orderedProjects.findIndex(p=>p.id===id),all=orderedProjects.length;
 const link=(step,label)=>{
  const p=orderedProjects[(at+step+all)%all];
  return `<button type="button" data-detail="${p.id}"><small>${label}</small>${p.card.title}</button>`;
 };
 return `<div class="project-nav" role="group" aria-label="${tr('Dự án khác','Other projects')}">${link(-1,tr('Dự án trước','Previous project'))}${link(1,tr('Dự án sau','Next project'))}</div>`;
}
function showDetail(id,fromURL=false){
 const p=projectOf(id);if(!p)return;
 const hash='#du-an-'+p.id;
 if(!fromURL&&location.hash!==hash){
  const state={project:id,previous:location.hash};
  // Moving from one open project to the next keeps a single step in the history.
  if(panel.open)history.replaceState(history.state?.project?state:null,'',hash);
  else history.pushState(state,'',hash);
 }
 if(id==='m1')return showResearch(p);
 const guide=projectGuides[id];
 const instructions=guide&&p.repo?ext(gh+'/'+p.repo+'#'+guide[0],tr(guide[1],guide[2]),'code'):'';
 const sources=(p.repo?ext(gh+'/'+p.repo,tr('Mã nguồn','Source code'),'github')+instructions+ext(p.proof,tr('Kiểm chứng kết quả','Check results'),'book')+(id==='health'?ext(gh+'/'+p.repo+'/blob/main/NGUON.md',tr('Nguồn dữ liệu','Data sources')):''):'')+(p.notion?ext(notion+p.notion+'?pvs=23',tr('Nhật ký Notion','Project notes')):'');
 const guided=!!guidedProjects[id],{goal,metric,context}=p.card;
 openDialog(`<div class="info project-info${guided?' guided-project':''}"><div class="project-title">${guided?'':thumbnail(p.id)}<h2 id="panel-title">${p.name.replace(/ · (.+)$/,'\u00a0· <span>$1</span>')}</h2></div>
  <dl class="brief"><div><dt>${names.goal}</dt><dd>${goal}</dd></div><div><dt>${names.result}</dt><dd><strong>${metric}</strong> ${context}</dd></div><div><dt>${tr('Vai trò','Role')}</dt><dd>${p.role}</dd></div></dl>
  ${projectViewer(id)}<h3>${tr('Cách làm','How it works')}</h3><p>${p.approach}</p>${id==='health'?(window.evidence?.render('invite',true)||'')+`<h3>${tr('Vì sao một người được mời?','Why is someone invited?')}</h3>`:''}${window.evidence?.render(id,true)||''}
  <div class="detail"><strong>${tr('Kết quả và phạm vi','Results and scope')}</strong><p class="result">${p.result}</p><p class="scope">${p.limit}</p></div>
  ${p.stack?'<p class="stack">'+p.stack+'</p>':''}
  ${sources?'<div class="links">'+sources+'</div>':''}
  <div class="actions">${tryIt(id,'btn small-btn try')}<button class="${projectDemos[id]?'secondary':'btn small-btn'}" data-contact="${p.id}">${icon('chat')}${tr('Trao đổi dự án','Discuss a project')}</button><button class="secondary" data-share>${icon('copy')}${tr('Sao chép liên kết','Copy link')}</button></div>
  <span role="status" class="share-status"></span>${neighbours(id)}</div>`);
 const stage=inner.querySelector(".agri-stage");
 if(stage)closeViewer=window.openProjectViewer(stage);
 startFilm();
}
function routeProject(){
 const id=location.hash.match(/^#du-an-([a-z0-9]+)$/)?.[1];
 if(id&&projects.some(p=>p.id===id))showDetail(id,true);
 else if(panel.open)panel.close();
}
addEventListener('hashchange',routeProject);
panel.addEventListener('close',()=>{
 closeViewer?.();closeViewer=null;closeFilm?.();closeFilm=null;
 if(!location.hash.startsWith('#du-an-'))return;
 if(history.state?.project)history.back();
 else{
  history.replaceState(null,'','#du-an');
  document.getElementById('du-an').scrollIntoView({behavior:'instant'});
 }
});
document.addEventListener('click',async e=>{
 if(!e.target.closest('[data-share]'))return;
 const display=$('.share-status'),url='https://giakhanh22102004abcd-cmyk.github.io/'+(isEnglish?'?lang=en':'')+location.hash;
 try{await navigator.clipboard.writeText(url);display.textContent=tr('Đã sao chép liên kết.','Link copied.')}
 catch{display.textContent=url}
});
routeProject();
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-detail]'),talk=e.target.closest('[data-contact]');
 if(e.target.closest('[data-vessels]'))window.showVessels();else if(detail)showDetail(detail.dataset.detail);else if(talk)window.contact(talk.dataset.contact);
});
$('.dismiss').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};

if(isEnglish)for(const link of $$('.pf-garden,main a[href^="demo/"],a[href="bio/index.html"]'))if(!link.search)link.search='?lang=en';
// The tool that compares a job post with the profile loads when its section comes near.
{const desk=document.getElementById('tuyen-dung');
 new IntersectionObserver(([entry],watcher)=>{
  if(!entry.isIntersecting)return;
  watcher.disconnect();
  document.head.append(Object.assign(document.createElement('script'),{src:'match.js?v=20261226b'}));
 },{rootMargin:'1200px'}).observe(desk)}
