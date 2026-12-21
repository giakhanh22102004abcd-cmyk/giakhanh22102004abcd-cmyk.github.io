'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const email=$('#profile-email').textContent.trim();
const gh='https://github.com/giakhanh22102004abcd-cmyk';
const notion='https://app.notion.com/p/';
const ext=(url,title,ico)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+(ico?icon(ico):'')+title+'</a>';
const header=$('#header'),nav=$('#nav'),menu=$('.mobile-nav'),fx=$('.fx');
const prefer=matchMedia('(prefers-reduced-motion: reduce)');
const cpus=navigator.hardwareConcurrency||6,mem=navigator.deviceMemory||6;
const autoTier=navigator.connection?.saveData||cpus<3||mem<3?1:cpus<5||mem<4?2:3;
let tier=1,scene=null,kind='orchard';
let selectedFx=null;
try{selectedFx=localStorage.getItem('gk-effects')}catch{}
function setFX(){
 tier=selectedFx==='off'?1:selectedFx==='on'?Math.max(2,autoTier):prefer.matches?1:autoTier;
 document.documentElement.dataset.fx=tier;
 const label=tier===1?tr('Bật hiệu ứng','Enable effects'):tr('Tắt hiệu ứng','Disable effects');
 fx.querySelector('span').textContent=label;fx.setAttribute('aria-label',label);fx.title=label;fx.setAttribute('aria-pressed',tier>1);

 scene?.setMotion(tier===3);
}
fx.onclick=()=>{selectedFx=tier===1?'on':'off';try{localStorage.setItem('gk-effects',selectedFx)}catch{}setFX()};
prefer.addEventListener?.('change',()=>{selectedFx=null;setFX()});
setFX();
const contactChoices=$('#lien-he .reach'),quickContact=$('.quick-contact');
const menuItems=$$('.nav-item');
const submenuFor=button=>document.getElementById(button.getAttribute('aria-controls'));
for(const item of $$('.directory [data-detail]'))$('#nav-projects').append(item.cloneNode(true));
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
  const options=[...submenuFor(control).children];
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
 if(menu.contains(e.target)||e.target.closest('.disclose'))return;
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
let navId='';
function scrollState(){
 header.classList.toggle('scrolled',scrollY>20);
 const showChoices=contactChoices.getBoundingClientRect().top<innerHeight-60;
 quickContact.hidden=showChoices && document.activeElement!==quickContact;
 const active=navigation.filter(([a,section])=>section.getBoundingClientRect().top<innerHeight*.33).at(-1)||navigation[0];
 if(active[0].hash!==navId){navId=active[0].hash;for(const [a] of navigation)if(a===active[0])a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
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
const detailButton=(id,title)=>'<button class="secondary" data-detail="'+id+'">'+title+'</button>';
const sceneEl=$('#world');
function setScene(mode){
 kind=mode;
 const orchard=mode==='orchard';
 stage.dataset.kind=mode;
 $$('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===mode));
 $('#description').innerHTML=orchard?
 (isEnglish?'<p class="tag">Computer vision · Audio</p><h3>Durian trees and honeybees</h3><p>Bees pollinate durian flowers as they gather nectar. A camera records signs of disease in the trees, while a microphone at the hive entrance helps beekeepers decide which hives to inspect first.</p><p class="note">This scene shows where the devices go. We evaluated the image and audio models separately.</p><div class="actions">':'<p class="tag">Thị giác máy tính · Âm thanh</p><h3>Vườn sầu riêng và đàn ong</h3><p>Ong lấy mật từ hoa sầu riêng và giúp cây thụ phấn. Trong vườn, camera ghi lại dấu hiệu bệnh trên cây. Micro ở cửa tổ thu tiếng ong để người nuôi chọn tổ cần kiểm tra trước.</p><p class="note">Đây là mô phỏng cách đặt thiết bị. Hai mô hình ảnh và âm thanh được đánh giá riêng.</p><div class="actions">')+detailButton('leaf',tr('Phân tích ảnh cây','Plant images'))+detailButton('hive',tr('Phân tích tiếng ong','Bee sounds'))+'</div>':
 (isEnglish?'<p class="tag">Stroke Risk Explainer · SHAP</p><h3>Understanding survey scores</h3><p>Why might two people of the same age receive different model scores? Our team used SHAP to show how each survey response contributed to a score for self-reported stroke history.</p><p class="note">The brain model is illustrative. The study uses self-reported data. It cannot predict future strokes or replace a medical diagnosis.</p><div class="actions">':'<p class="tag">Stroke Risk Explainer · SHAP</p><h3>Giải thích điểm số từ khảo sát</h3><p>Vì sao hai người cùng tuổi có điểm mô hình khác nhau? Nhóm tôi dùng SHAP để chỉ ra đóng góp của từng yếu tố trong khảo sát về tiền sử đột quỵ.</p><p class="note">Hình não bộ chỉ để minh họa. Mô hình nghiên cứu dữ liệu tự khai, không dự báo đột quỵ trong tương lai và không thay thế chẩn đoán của bác sĩ.</p><div class="actions">')+detailButton('health',tr('Kết quả nghiên cứu','Study results'))+'<button class="secondary" data-vessels>'+tr('Hai thể đột quỵ','Types of stroke')+'</button></div>';
 sceneEl.setAttribute('aria-label',(orchard?tr('Mô hình vườn sầu riêng, tổ ong và camera.','Durian orchard with a hive and camera.'):tr('Mô hình bộ não minh họa nghiên cứu sức khỏe.','Brain model illustrating the health study.'))+tr(' Kéo hoặc dùng phím trái, phải để xoay. Dùng phím cộng, trừ để đổi độ phóng đại. Nhấn Home để đặt lại.',' Drag or use the left and right arrows to rotate. Zoom with plus and minus. Press Home to reset.'));
 setDisplay('photo');
}
const scripts=new Map();
function loadRenderer(file){
 if(!scripts.has(file)){
  const pending=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=file+'?v=16';
   script.onload=resolve;
   script.onerror=()=>{script.remove();scripts.delete(file);reject(new Error(file))};
   document.head.append(script);
  });
  scripts.set(file,pending);
 }
 return scripts.get(file);
}
let sceneVersion=0;
async function setDisplay(mode){
 const version=++sceneVersion;
 const status=$('#scene-status');
 status.textContent='';
 if(mode==='orbit'){
  status.textContent=tr('Đang tải mô hình…','Loading model…');
  try{
   const needMaterials=kind==='orchard';
   await loadRenderer(needMaterials?'models.js':'brain3d.js');
   if(needMaterials&&!(window.Worker&&window.OffscreenCanvas&&OffscreenCanvas.prototype.transferToImageBitmap)){
     await window.loadOrchardMaterials?.();
   }
  }
  catch{if(version===sceneVersion)status.textContent=tr('Chưa tải được mô hình. Chọn Xoay 3D để thử lại.','Could not load the model. Select Rotate 3D to try again.');return}
  if(version!==sceneVersion)return;
  status.textContent='';
 }
 const orbit=mode==='orbit';
 stage.dataset.displayMode=mode;
 updateZoom(1);
 scene?.destroy();scene=null;
 $('#orchardPhoto').hidden=orbit||kind!=='orchard';
 $('#healthPhoto').hidden=orbit||kind!=='health';
 sceneEl.hidden=!orbit;
 $('.orbit-tools').hidden=!orbit;
 $$('[data-display]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.display===mode));
 if(orbit)scene=kind==='health'?window.mountBrain(sceneEl,tier===3):window.mountScene(sceneEl,kind,tier===3);
}
$$('[data-display]').forEach(b=>b.onclick=()=>{if($('#scene-status').textContent||b.getAttribute('aria-pressed')!=='true')setDisplay(b.dataset.display)});
$$('[data-model]').forEach(b=>b.onclick=()=>{if(b.dataset.model!==kind)setScene(b.dataset.model)});
function updateZoom(factor){
 for(const b of $$('[data-scale]')){
  b.disabled=Number(b.dataset.scale)<0?factor<=1:factor>=1.75;
 }
}
function zoomModel(step){
 if(scene)updateZoom(scene.zoom(step));
}
function resetModel(){scene?.reset();updateZoom(1)}
$$('[data-scale]').forEach(b=>b.onclick=()=>zoomModel(Number(b.dataset.scale)));
$$('[data-rotate]').forEach(b=>b.onclick=()=>{
 const d=Number(b.dataset.rotate);
 if(d)scene?.rotate(d*Math.PI/5);else resetModel();
});
sceneEl.onkeydown=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const actions={
   ArrowLeft:()=>scene?.rotate(-.22),ArrowRight:()=>scene?.rotate(.22),
   Home:resetModel,'+':()=>zoomModel(1),'=':()=>zoomModel(1),'-':()=>zoomModel(-1)
 };
 if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
};
// Move the live viewport so the renderer keeps its angle, clock and observers.
const stage=$('.viewport'),zoomDialog=$('#scene-zoom'),zoomToggle=$('.scene-toggle');
const stageSpace=document.createElement('div');
function zoomState(open){
 const label=open?tr('Thu nhỏ mô hình','Exit full screen'):tr('Mở rộng mô hình','Expand model');
 zoomToggle.title=label;
 zoomToggle.setAttribute('aria-label',label);
 zoomToggle.setAttribute('aria-expanded',String(open));
 zoomToggle.innerHTML=icon(open?'reduce':'enlarge');
 zoomToggle.focus({preventScroll:true});
}
zoomToggle.onclick=()=>{
 if(zoomDialog.open){zoomDialog.close();return}
 stageSpace.style.height=stage.getBoundingClientRect().height+'px';
 stage.before(stageSpace);
 zoomDialog.append(stage);
 $('#scene-title').textContent=kind==='orchard'?tr('Vườn sầu riêng và đàn ong','Durian trees and honeybees'):tr('Mô hình não bộ','Brain model');
 zoomDialog.showModal();
 zoomState(true);
};
zoomDialog.addEventListener('click',e=>{
 if(e.target!==zoomDialog)return;
 const r=zoomDialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)zoomDialog.close();
});
zoomDialog.addEventListener('close',()=>{
 stageSpace.replaceWith(stage);
 zoomState(false);
});
// Restore the selected controls only for the page reached by a language switch.
const restored=(()=>{
 try{
  const saved=JSON.parse(sessionStorage.getItem('gk-switch'));
  sessionStorage.removeItem('gk-switch');
  return saved?.url===location.href ? saved : {};
 }catch{return {}}
})();
setScene(restored.kind==='health'?'health':'orchard');
// A link from GitHub or Notion to the model opens the interactive scene.
// Load the renderer only when a visitor reaches the model.
function openModel(){
 if(location.hash==='#mo-hinh'&&stage.dataset.displayMode!=='orbit')setDisplay('orbit');
}
addEventListener('hashchange',openModel);
if(restored.display==='orbit')setDisplay('orbit');
else if(restored.display!=='photo')openModel();
const listButton=document.createElement('button');
listButton.type='button';
listButton.dataset.view='list';
listButton.setAttribute('aria-controls','cases');
listButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/></svg>'+tr('Danh sách','List');
$('.catalog-modes').append(listButton);
let view=['tech','list'].includes(restored.view)?restored.view:'business';
let cat=Number.isInteger(restored.cat)&&categories[restored.cat]?restored.cat:0;
let showAll=restored.showAll===true;
addEventListener('gk-switch',event=>{
 const state={url:event.detail,kind,display:stage.dataset.displayMode,view,cat,showAll,query:query.value,sourceOnly:sourceOnly.checked,team:!$('#team').hidden};
 try{sessionStorage.setItem('gk-switch',JSON.stringify(state))}catch{}
});
const filterBar=$('.filters'),caseList=$('#cases');
const featuredIds=['leaf','attend','retail'];
const catalogToggle=$('#catalog-toggle'),featuredCount=featuredIds.length;
const orderedProjects=[...featuredIds.map(id=>projects.find(p=>p.id===id)),...projects.filter(p=>!featuredIds.includes(p.id))];
const filterIcons=['cat-layout','cat-flow','leaf','cat-trend','cat-lab'];
filterBar.innerHTML=categories.map((label,i)=>{
 const size=i===0?projects.length:projects.filter(p=>p.cat===i).length;
 return `<button type="button" aria-controls="cases" data-cat="${i}">${label}<span aria-hidden="true">${size}</span></button>`;
}).join('');

const finder=document.createElement('div');
finder.className='project-finder';
finder.setAttribute('role','search');
const searchLabel=tr('Tìm dự án hoặc công nghệ','Search projects or technologies');
finder.innerHTML=`
 <label class="project-query">
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
  <input type="search" aria-label="${searchLabel}" placeholder="${tr('Tìm dự án, Python…','Search projects, Python…')}" aria-controls="cases" maxlength="100" autocomplete="off">
 </label>
 <label class="source-choice"><input type="checkbox" aria-controls="cases">${tr('Có mã nguồn GitHub','With GitHub source')}</label>
 <span class="match-total" aria-hidden="true"></span>
 <button type="button" hidden>${tr('Xóa bộ lọc','Reset filters')}</button>`;
$('#count').before(finder);
const query=finder.querySelector('[type=search]'),sourceOnly=finder.querySelector('[type=checkbox]');
const resetFilters=finder.querySelector('button');
query.value=typeof restored.query==='string'?restored.query:'';
sourceOnly.checked=restored.sourceOnly===true;
const normalizeQuery=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
const searching=()=>query.value.trim()!==''||sourceOnly.checked;
function resetSearch(){
 query.value='';
 sourceOnly.checked=false;
 cat=0;
 showAll=false;
}
query.addEventListener('input',catalog);
sourceOnly.addEventListener('change',catalog);
resetFilters.onclick=()=>{resetSearch();catalog();query.focus()};

// A single atlas keeps each photograph paired with its project across filters.
const previews=['attend','video','intern','pdf','leaf','retail','hive','health','yolo'];
function thumbnail(id){
 const n=previews.indexOf(id);
 if(n===-1)return '';
 return '<span aria-hidden="true" class="project-photo" style="--x:'+(n%3)*50+'%;--y:'+Math.floor(n/3)*50+'%"></span>';
}

// Short UI labels for the grid. The detail view still uses the complete case studies.
const cardLabels=tr({
 attend:['Từ tin nhắn Chatwork đến bảng công Excel','ca kiểm thử đạt'],
 video:['Dựng video quảng cáo','loại video'],
 intern:['Quản lý lịch thực tập','ca mô phỏng'],
 pdf:['Tìm đúng trang trong PDF','mục xếp đầu khi tìm theo tên'],
 leaf:['Phân loại 16 tình trạng qua ảnh lá, trái, cành và thân cây.','độ chính xác trên 2.637 ảnh kiểm thử','Nhận diện bệnh trên cây sầu riêng'],
 retail:['Ước tính doanh thu từng ngày','mức giảm sai số qua 3 kỳ kiểm định','Dự báo bán lẻ'],
 hive:['Nhận biết dấu hiệu mất ong chúa','AUROC theo tổ và theo đợt'],
 health:['Giải thích điểm từ dữ liệu khảo sát','hồ sơ khảo sát'],
 yolo:['Ước tính khoảng cách tương đối','thị giác máy tính']
},{
 attend:['Track hours via Chatwork','tests passed'],
 video:['Edit video ads','video types'],
 intern:['Manage intern schedules','simulations'],
 pdf:['Find the right page in a PDF','named sections ranked first'],
 leaf:['Classify 16 conditions from photos of leaves, fruit, branches and trunks.','accuracy on 2,637 test images','Detecting disease in durian trees'],
 retail:['Predict daily sales','lower forecast error','Retail forecasts'],
 hive:['Flag possible queen loss by sound','AUROC by hive and trial'],
 health:['Explain survey-based scores','survey records'],
 yolo:['Estimate relative distance','in computer vision']
});
const searchIndex=new Map(projects.map(p=>[p.id,normalizeQuery([
 p.name,p.domain,p.summary,p.stack,p.approach,p.card.title,p.card.method,categories[p.cat],...cardLabels[p.id]
].join(' '))]));
function projectCard(p,technical){
 const {metric,method}=p.card;
 const [description=p.card.description,context=p.card.context,title=p.card.title]=cardLabels[p.id]||[];
 const links=technical && (p.repo
  ?ext(gh+'/'+p.repo,tr('Mã nguồn','Source code'),'github')+ext(p.proof,tr('Kiểm chứng','Evidence'),'book')
  :ext(notion+p.notion+'?pvs=23',tr('Bài thực hành trên Notion','Exercise on Notion'),'book'));
 const label=tr('Xem chi tiết','View details for')+' '+p.name;
 const action='<span class="project-open">'+icon('case-open')+'</span>';
 const field=technical||!cat?'<span class="project-field">'+icon(filterIcons[p.cat])+categories[p.cat]+'</span>':'';
 // The button stretches across the art. Technical links stay independently focusable.
 return `<li class="project-entry" data-project="${p.id}" data-layout="${technical?'tech':view==='list'?'row':'tile'}">
   <div class="project-art" aria-hidden="true">${thumbnail(p.id)}</div>
   ${field}
   <h3><button type="button" data-detail="${p.id}" aria-haspopup="dialog" aria-label="${label}">${title}${action}</button></h3>
   <p class="project-intro">${technical?method:description}</p>
   ${technical
    ?`<p class="project-tools">${p.stack.split(' · ').map(tool=>`<span>${tool}</span>`).join(' ')}</p><div class="project-references">${links}</div>`
    :`<p class="project-measure"><strong>${metric}</strong><span>${context}</span></p>`}
  </li>`;
}

// Keep the featured group in place when the rest of the list opens.
function updateProjectList(){
 const cards=caseList.children,total=cards.length;
 const canExpand=!searching()&&view!=='list'&&cat===0&&total>featuredCount;
 const visible=canExpand&&!showAll?featuredCount:total;
 for(let i=featuredCount;i<total;i++)cards[i].hidden=i>=visible;
 catalogToggle.hidden=!canExpand;
 catalogToggle.setAttribute('aria-expanded',String(canExpand&&showAll));
 if(canExpand){
  const more=total-featuredCount;
  catalogToggle.querySelector('span').textContent=showAll
   ?tr('Thu gọn','Show less')
   :tr('Xem thêm '+more+' dự án','Show '+more+' more '+(more===1?'project':'projects'));
 }
 const count=visible===total?total:visible+tr(' trên ',' of ')+total;
 resetFilters.hidden=!searching()&&!cat;
 finder.querySelector('.match-total').textContent=searching()||cat
  ?total?total+' / '+projects.length:tr('Không tìm thấy dự án','No matching projects')
  :'';
 const mode=view==='list'?tr('Danh sách','List'):view==='tech'?tr('Kỹ thuật','Technical'):tr('Kết quả','Results');
 $('#count').textContent=mode+' · '+categories[cat]+' · '+count+tr(' dự án',total===1?' project':' projects');
 requestScrollState();
}
catalogToggle.addEventListener('click',()=>{
 showAll=!showAll;
 updateProjectList();
 if(showAll){
  const firstNew=caseList.children[featuredCount];
  firstNew.querySelector('[data-detail]').focus({preventScroll:true});
  firstNew.scrollIntoView({behavior:'instant',block:'nearest'});
 }else{
  catalogToggle.focus({preventScroll:true});
  catalogToggle.scrollIntoView({behavior:'instant',block:'end'});
 }
});
function catalog(){
 const technical=view==='tech';
 const words=normalizeQuery(query.value).split(/\s+/).filter(Boolean);
 const subset=(cat?projects:orderedProjects).filter(p=>
  (!cat||cat===p.cat)&&(!sourceOnly.checked||p.repo)&&
  words.every(word=>searchIndex.get(p.id).includes(word))
 );
 if(cat)showAll=false;
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat)===cat));
 caseList.dataset.mode=technical?'tech':view==='list'?'list':cat||searching()?'filtered':'overview';
 caseList.innerHTML=subset.map(p=>projectCard(p,technical)).join('');
 updateProjectList();
}
function switchView(value){
 view=value;
 // The business shortcut opens all four tools. An unfiltered visit starts compact.
 resetSearch();
 cat=value==='business'?1:0;
 catalog();
}
$$('[data-view]').forEach(b=>b.onclick=()=>{if(view!==b.dataset.view){view=b.dataset.view;catalog()}});
$$('[data-cat]').forEach(b=>b.onclick=()=>{if(cat!==Number(b.dataset.cat)){cat=Number(b.dataset.cat);catalog()}});
$$('a[href="#du-an"]').forEach(link=>link.addEventListener('click',()=>{if(cat!==0||searching()){resetSearch();catalog()}}));
catalog();
function goToSection(id){
 const el=document.getElementById(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();
}
$$('[data-jump-model]').forEach(b=>b.onclick=()=>{
 if(b.dataset.jumpModel!==kind)setScene(b.dataset.jumpModel);
 goToSection('mo-hinh');
 openModel();
});
$$('[data-door]').forEach(b=>b.onclick=()=>{
 const d=b.dataset.door;
 if(d==='visual'){if(kind!=='orchard')setScene('orchard');goToSection('mo-hinh');openModel()}
 else{switchView(d);goToSection('du-an')}
});
$$('[data-skills]').forEach(b=>b.onclick=()=>{
 for(const option of $$('[data-skills]')){
  option.setAttribute('aria-pressed',option===b);
  document.getElementById(option.dataset.skills).hidden=option!==b;
 }
});
if(restored.team) $('[data-skills="team"]').click();
const panel=$('#panel'),inner=$('#inner');
function openDialog(html){
 inner.innerHTML=html;if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
// Public README sections with instructions for running or evaluating each project.
const projectGuides={
 leaf:['chạy-thử-trên-cpu','Chạy trên CPU','Run on CPU'],
 hive:['sổ-theo-dõi-trên-web','Nghe 29 bản ghi','Explore 29 recordings'],
 pdf:['đo-lại','Đánh giá tìm kiếm','Evaluate retrieval'],
 attend:['cách-kiểm-chứng','Thử dữ liệu mẫu','Test sample data'],
 video:['chạy-thử-trên-máy','Chạy trên máy','Run locally'],
 intern:['cách-kiểm-chứng','Thử 20.000 lịch','Test 20,000 schedules'],
 retail:['cài-đặt-và-kiểm-thử','Chạy kiểm thử','Run tests'],
 health:['cách-kiểm-chứng','Thử dữ liệu mẫu','Test sample data']
};
function showDetail(id,fromURL=false){
 const p=projects.find(x=>x.id===id);if(!p)return;
 const hash='#du-an-'+p.id;
 if(!fromURL&&location.hash!==hash)history.pushState({project:id,previous:location.hash},'',hash);
 const guide=projectGuides[id];
 const instructions=guide&&p.repo?ext(gh+'/'+p.repo+'#'+guide[0],tr(guide[1],guide[2]),'code'):'';
 const sources=(p.repo?ext(gh+'/'+p.repo,tr('Mã nguồn','Source code'),'github')+instructions+ext(p.proof,tr('Kiểm chứng kết quả','Check results'),'book')+(id==='health'?ext(gh+'/'+p.repo+'/blob/main/NGUON.md',tr('Nguồn dữ liệu','Data sources')):''):'')+ext(notion+p.notion+'?pvs=23',tr('Nhật ký Notion','Project notes'));
 openDialog(`<div class="info project-info"><div class="project-title">${thumbnail(p.id)}<div><p class="overline">${categories[p.cat]} · ${p.domain}</p>
  <h2 id="panel-title">${p.name}</h2></div></div>
  <h3>${p.question}</h3><p>${p.approach}</p>
  <div class="detail"><strong>${tr('Kết quả và phạm vi','Results and scope')}</strong><p class="result">${p.result}</p><p class="scope">${p.limit}</p></div>
  <p class="stack">${p.stack}</p>
  <div class="links">${sources}</div>
  <div class="actions"><button class="btn small-btn" data-contact="${p.id}">${icon('chat')}${tr('Trao đổi dự án','Discuss a project')}</button><button class="secondary" data-share>${icon('copy')}${tr('Sao chép liên kết','Copy link')}</button></div>
  <span role="status" class="share-status"></span></div>`);
}
function routeProject(){
 const id=location.hash.match(/^#du-an-([a-z]+)$/)?.[1];
 if(id&&projects.some(p=>p.id===id))showDetail(id,true);
 else if(panel.open)panel.close();
}
addEventListener('hashchange',routeProject);
panel.addEventListener('close',()=>{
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
