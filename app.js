'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = i => '<svg aria-hidden="true"><use href="#'+i+'"/></svg>';
const email=$('#profile-email').textContent.trim();
const gh='https://github.com/giakhanh22102004abcd-cmyk';
const notion='https://app.notion.com/p/';
const ext=(url,title,ico)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+(ico?icon(ico):'')+title+'</a>';
const header=$('#header'),nav=$('#nav'),menu=$('.mobile-nav'),fx=$('.fx');
// Keep the CV and its existing fallback URL when introducing the two paths.
function introduceWork(){
 const intro=$('.statement'), role=intro.querySelector('.position');
 const title=intro.querySelector('h1');
 const name=title.textContent.trim();
 role.prepend(name+' · ');
 intro.insertBefore(role,title);
 title.innerHTML='Bạn muốn tự động hóa<br><em>công việc nào?</em>';
 intro.querySelector('p').innerHTML='Tại <strong>B Productions</strong>, tôi cùng nhóm phát triển <strong>4 công cụ</strong> để chấm&nbsp;công, quản lý thực tập sinh, tra cứu tài liệu và sản xuất video.';
 const actions=intro.querySelector('.hero-actions');
 const explore=actions.querySelector('[href="#du-an"]');
 actions.querySelector('a[type="application/pdf"]').className='secondary';
 explore.className='btn primary';
 explore.innerHTML=icon('code')+'Khám phá giải pháp';
 actions.prepend(explore);
 $('#nav a[href="#du-an"]').textContent='9 dự án';
 const door=$('[data-door="profile"]');
 door.setAttribute('aria-controls','du-an');
 door.querySelector('strong').textContent='Giải pháp doanh nghiệp';
 door.querySelector('span').textContent='Từ chấm công đến sản xuất video';
 $('#team div:last-child p').textContent='Khi phát hiện 379 trường hợp tính thừa buổi thực tập, tôi sửa cách đếm và đối chiếu lại trên 20.000 tình huống giả lập.';
 const contact=$('.header-contact');
 contact.className='btn quick-contact';
 contact.dataset.contact='consult';
 contact.setAttribute('aria-haspopup','dialog');
 document.body.append(contact);
 $('.outro h2').innerHTML='Bạn muốn trao đổi về <em>công việc nào?</em>';
 $('.outro h2 + p').textContent='Hãy cho tôi biết bạn đang làm gì bằng tay và muốn nhận kết quả ra sao. Nếu bạn đang tuyển AI Engineer Intern, tôi có thể trình bày mã nguồn và phần việc tôi phụ trách.';
 const call=$('.outro [data-contact]');
 call.className='secondary';
 const group=document.createElement('div');
 group.className='reach';
 call.replaceWith(group);
 group.innerHTML='<button class="btn primary" data-contact="consult">'+icon('chat')+'Trao đổi dự án</button>';
 group.append(call);
}
introduceWork();
const prefer=matchMedia('(prefers-reduced-motion: reduce)');
const cpus=navigator.hardwareConcurrency||6,mem=navigator.deviceMemory||6;
const autoTier=navigator.connection?.saveData||cpus<3||mem<3?1:cpus<5||mem<4?2:3;
let tier=1,scene=null,kind='orchard';
let selectedFx=null;
try{selectedFx=localStorage.getItem('gk-effects')}catch{}
function setFX(){
 tier=selectedFx==='off'?1:selectedFx==='on'?Math.max(2,autoTier):prefer.matches?1:autoTier;
 document.documentElement.dataset.fx=tier;
 const label=tier===1?'Bật hiệu ứng':'Tắt hiệu ứng';
 fx.querySelector('span').textContent=label;fx.setAttribute('aria-label',label);fx.title=label;fx.setAttribute('aria-pressed',tier>1);

 scene?.setMotion(tier===3);
}
fx.onclick=()=>{selectedFx=tier===1?'on':'off';try{localStorage.setItem('gk-effects',selectedFx)}catch{}setFX()};
prefer.addEventListener?.('change',()=>{selectedFx=null;setFX()});
addEventListener('resize',()=>{if(innerWidth>740)menuOpen(false)},{passive:true});
setFX();
function menuOpen(open){header.classList.toggle('expanded',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Đóng trình đơn':'Mở trình đơn');menu.innerHTML=icon(open?'close':'menu')}
menu.onclick=event=>{event.stopPropagation();menuOpen(!header.classList.contains('expanded'))};
document.addEventListener('click',e=>{if(header.classList.contains('expanded')&&!menu.contains(e.target))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){menuOpen(false);menu.focus()}});
const navigation=$$('nav a').map(a=>[a,$(a.hash)]);
let navId='';
function scrollState(){
 header.classList.toggle('scrolled',scrollY>20);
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
 $$('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===mode));
 $('#description').innerHTML=orchard?
 '<p class="tag">Thị giác máy tính · Âm thanh</p><h3>Vườn sầu riêng và đàn ong</h3><p>Trong mùa hoa, người trồng nên kiểm tra cây nào, tổ ong nào trước? Ong lấy mật và giúp cây thụ phấn. Tôi đặt hai dự án cạnh nhau để minh họa cách dùng ảnh tìm dấu hiệu bệnh trên cây và dùng tiếng ong theo dõi từng tổ.</p><p class="note">Hai mô hình được đánh giá riêng. Cảnh vườn, đường bay và tín hiệu thu âm đều là mô phỏng.</p><div class="actions">'+detailButton('leaf','Phân tích ảnh cây')+detailButton('hive','Phân tích tiếng ong')+'</div>':
 '<p class="tag">Stroke Risk Explainer · SHAP</p><h3>Giải thích điểm số từ khảo sát</h3><p>Vì sao hai người cùng tuổi có điểm mô hình khác nhau? Nhóm tôi dùng SHAP để chỉ ra đóng góp của từng yếu tố trong khảo sát về tiền sử đột quỵ.</p><p class="note">Mô hình nghiên cứu dữ liệu tự khai, không dự đoán đột quỵ trong tương lai. Hình não bộ chỉ dùng để minh họa.</p><div class="actions">'+detailButton('health','Kết quả nghiên cứu')+'<button class="secondary" data-vessels>Hai thể đột quỵ</button></div>';
 sceneEl.setAttribute('aria-label',(orchard?'Mô hình vườn sầu riêng, tổ ong và camera.':'Mô hình bộ não minh họa nghiên cứu sức khỏe.')+' Kéo để xoay hoặc dùng phím trái, phải.');
 setDisplay('photo');
}
const scripts=new Map();
function loadRenderer(file){
 if(!scripts.has(file)){
  const pending=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=file+'?v=12';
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
  status.textContent='Đang tải mô hình…';
  try{
   const needMaterials=kind==='orchard';
   await loadRenderer(needMaterials?'models.js':'brain3d.js');
   if(needMaterials&&!(window.Worker&&window.OffscreenCanvas&&OffscreenCanvas.prototype.transferToImageBitmap)){
     await window.loadOrchardMaterials?.();
   }
  }
  catch{if(version===sceneVersion)status.textContent='Chưa tải được mô hình. Chọn Xoay 3D để thử lại.';return}
  if(version!==sceneVersion)return;
  status.textContent='';
 }
 const orbit=mode==='orbit';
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
$$('[data-rotate]').forEach(b=>b.onclick=()=>{const d=Number(b.dataset.rotate);if(d)scene?.rotate(d*Math.PI/5);else scene?.reset()});
sceneEl.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')scene?.reset();else scene?.rotate(e.key==='ArrowLeft'?-.22:.22)}};
// Move the live viewport so the renderer keeps its angle, clock and observers.
const stage=$('.viewport'),zoomDialog=$('#scene-zoom'),zoomToggle=$('.scene-toggle');
const stageSpace=document.createElement('div'),fieldImage=$('#orchardPhoto img');
// The legacy small image has a different composition. All pixel densities
// use the same sharp, lazily loaded scene so the landing spots stay aligned.
fieldImage.removeAttribute('srcset');
fieldImage.removeAttribute('sizes');
fieldImage.src='assets/field-dusk.webp';
function zoomState(open){
 const label=open?'Thu nhỏ mô hình':'Mở rộng mô hình';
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
 $('#scene-title').textContent=kind==='orchard'?'Vườn sầu riêng và đàn ong':'Mô hình não bộ';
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
setScene('orchard');
let view='business',cat=0,expanded=false;
const filterBar=$('.filters'),expand=$('#expand');
filterBar.innerHTML=categories.map((v,i)=>'<button data-cat="'+i+'">'+v+'</button>').join('');
// The decorative thumbnails share a single image request. Their positions are
// tied to project identifiers, independent of filtering or presentation order.
const previews=['attend','video','intern','pdf','leaf','retail','hive','health','yolo'];
function thumbnail(id){
 const n=previews.indexOf(id);
 if(n===-1)return '';
 return '<span aria-hidden="true" class="project-photo" style="--x:'+(n%3)*50+'%;--y:'+Math.floor(n/3)*50+'%"></span>';
}
function catalog(){
 const tech=view==='tech',subset=projects.filter(p=>!cat||cat===p.cat);
 $('#catalog-title').textContent=tech?'Mã nguồn và công nghệ':'9 dự án AI tôi đã dẫn dắt';
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.cat)===cat));
 $('#cases').innerHTML=subset.slice(0,expanded?9:4).map(p=>'<button class="case-row" aria-haspopup="dialog" data-detail="'+p.id+'">'+thumbnail(p.id)+'<small>'+categories[p.cat]+'</small><strong>'+p.name+'</strong><span class="meta">'+(tech?p.stack:p.summary)+'</span><span class="case-action">'+icon('plus')+'</span></button>').join('');
 $('#count').textContent=cat?subset.length+' dự án':expanded?'Tất cả 9 dự án':'4 dự án tiêu biểu';
 expand.setAttribute('aria-expanded',String(expanded));expand.hidden=subset.length<=4;expand.textContent=expanded?'Thu gọn':'Xem cả '+subset.length+' dự án';
}
function switchView(value,openAll=false){view=value;cat=0;expanded=openAll;catalog()}
$$('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view,expanded));
$$('[data-cat]').forEach(b=>b.onclick=()=>{cat=Number(b.dataset.cat);expanded=false;catalog()});
expand.onclick=()=>{expanded=!expanded;catalog();if(!expanded)$('#du-an').scrollIntoView();else $('#cases').children[4]?.focus({preventScroll:true})};
catalog();
function goToSection(id){
 const el=document.getElementById(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 el.setAttribute('tabindex','-1');el.focus({preventScroll:true});el.scrollIntoView();
}
$('.hero-actions a[href="#du-an"]').addEventListener('click',()=>{
 switchView('business',true);
});
$$('[data-door]').forEach(b=>b.onclick=()=>{
 const d=b.dataset.door;
 if(d==='profile'){switchView('business');goToSection('du-an')}
 else if(d==='visual'){setScene('orchard');goToSection('mo-hinh');}
 else{switchView(d,d==='tech');goToSection('du-an')}
});
$$('[data-skills]').forEach(b=>b.onclick=()=>{
 for(const option of $$('[data-skills]')){
  option.setAttribute('aria-pressed',option===b);
  document.getElementById(option.dataset.skills).hidden=option!==b;
 }
});
const panel=$('#panel'),inner=$('#inner');
function openDialog(html){
 inner.innerHTML=html;if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});
}
function showDetail(id,fromURL=false){
 const p=projects.find(x=>x.id===id);if(!p)return;
 const hash='#du-an-'+p.id;
 if(!fromURL&&location.hash!==hash)history.pushState({project:id,previous:location.hash},'',hash);
 const sources=(p.repo?ext(gh+'/'+p.repo,'Mã nguồn','github')+ext(p.proof,'Kiểm chứng kết quả','book')+(id==='health'?ext(gh+'/'+p.repo+'/blob/main/NGUON.md','Nguồn dữ liệu'):''):'')+ext(notion+p.notion+'?pvs=23','Nhật ký Notion');
 openDialog(`<div class="info project-info"><div class="project-title">${thumbnail(p.id)}<div><p class="overline">${categories[p.cat]} · ${p.domain}</p>
  <h2 id="panel-title">${p.name}</h2></div></div>
  <h3>${p.question}</h3><p>${p.approach}</p>
  <div class="detail"><strong>Kết quả và phạm vi</strong><p class="result">${p.result}</p><p class="scope">${p.limit}</p></div>
  <p class="stack">${p.stack}</p>
  <p class="next-step">${p.repo?'Bạn có thể xem cách xử lý trong mã nguồn và đối chiếu kết quả với bản đã kiểm thử.':'Bạn có thể xem cách thực hiện bài thực hành trong nhật ký dự án.'}</p>
  <div class="links">${sources}</div>
  <div class="actions"><button class="btn small-btn" data-contact="${p.id}">${icon('chat')}Trao đổi dự án</button><button class="secondary" data-share>${icon('copy')}Sao chép liên kết</button></div>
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
 const display=$('.share-status'),url='https://giakhanh22102004abcd-cmyk.github.io/'+location.hash;
 try{await navigator.clipboard.writeText(url);display.textContent='Đã sao chép liên kết.'}
 catch{display.textContent=url}
});
routeProject();
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-detail]'),talk=e.target.closest('[data-contact]');
 if(e.target.closest('[data-vessels]'))window.showVessels();else if(detail)showDetail(detail.dataset.detail);else if(talk)window.contact(talk.dataset.contact);
});
$('.dismiss').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
