'use strict';
// Reuse the catalog's translated records, search index and project router.
(() => {
 const label=tr('Tìm nhanh','Quick search');
 const lens='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
 const trigger=document.createElement('button');
 trigger.className='quick-open';
 trigger.title=label+' (Ctrl / ⌘ K)';
 trigger.setAttribute('aria-label',label);
 trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-keyshortcuts','Control+k Meta+k');
 trigger.innerHTML=lens+'<kbd>Ctrl K</kbd>';
 const box=document.createElement('dialog');
 box.id='quick';
 box.setAttribute('aria-label',label);
 box.innerHTML=`
  <div class="quick-field">${lens}
   <input autofocus type="search" maxlength="100" autocomplete="off" aria-label="${label}"
    placeholder="${tr('Tìm dự án, công nghệ, CV…','Search projects, skills, CV…')}">
   <button aria-label="${tr('Đóng','Close')}">${icon('close')}</button>
  </div>
  <div class="quick-links"></div>
  <div class="quick-count" role="status"></div>
  <div class="quick-list"></div>`;
 const input=box.querySelector('input'), list=box.querySelector('.quick-list');
 const links=box.querySelector('.quick-links'), count=box.querySelector('.quick-count');
 const shortcuts=[
  ['.hero-actions [type="application/pdf"]','CV','book','resume ho so'],
  ['.hero-actions [href^="https://github"]','GitHub','github','code'],
  ['#nav a[href="#ve-toi"]',tr('Về tôi','About'),'globe','profile'],
  ['#nav a[href="#lien-he"]',tr('Liên hệ','Contact'),'mail','email']
 ].map(([selector,name,symbol,extra])=>{
  const a=$(selector).cloneNode(false);
  a.removeAttribute('class');
  a.removeAttribute('aria-current');
  a.innerHTML=icon(symbol)+name;
  links.append(a);
  return {a,key:normalizeQuery(name+' '+extra)};
 });
 function render(){
  const words=normalizeQuery(input.value).split(/\s+/).filter(Boolean);
  const matches=key=>words.every(w=>key.includes(w));
  shortcuts.forEach(({a,key})=>a.hidden=!matches(key));
  const results=orderedProjects.filter(p=>matches(searchIndex.get(p.id)))
   .sort((a,b)=>Number(matches(normalizeQuery(b.name)))-Number(matches(normalizeQuery(a.name))));
  count.textContent=results.length+' '+tr('dự án','project'+(results.length===1?'':'s'));
  list.replaceChildren();
  for(const p of results){
   const row=document.createElement('button');
   row.dataset.detail=p.id;
   row.setAttribute('aria-haspopup','dialog');
   row.innerHTML=icon(filterIcons[p.cat])+'<span><strong></strong><small></small></span><span aria-hidden="true">↗</span>';
   row.querySelector('strong').textContent=p.name;
   row.querySelector('small').textContent=p.stack||categories[p.cat];
   list.append(row);
  }
  if(!results.length&&!links.querySelector('a:not([hidden])')){
   count.textContent=tr('Không tìm thấy. Thử “Python”, “ong” hoặc “CV”.','No results. Try “Python”, “bee” or “CV”.');
  }
  list.scrollTop=0;
 }
 function open(){
  if($('dialog[open]'))return;
  input.value='';
  render();
  box.showModal();
 }
 trigger.onclick=open;
 input.oninput=render;
 box.addEventListener('click',e=>{
  if(e.target.closest('a,button')||e.target===box)box.close();
 });
 box.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  const rows=[...box.querySelectorAll('.quick-list button,.quick-links a:not([hidden])')];
  if(e.key==='Enter'&&e.target===input){
   e.preventDefault();
   const exact=shortcuts.find(({a})=>normalizeQuery(a.textContent)===normalizeQuery(input.value));
   (exact?.a||list.firstElementChild||rows[0])?.click();
  }else if(['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();
   const items=[input,...rows],step=e.key==='ArrowDown'?1:-1;
   items[(items.indexOf(e.target)+step+items.length)%items.length].focus();
  }
 });
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.shiftKey){
   e.preventDefault();
   open();
  }
 });
 document.body.append(box);
 $('#header .tools').prepend(trigger);
})();
