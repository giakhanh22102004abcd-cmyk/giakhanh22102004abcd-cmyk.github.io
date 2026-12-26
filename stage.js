/* The 3D stage in the hero: four projects, one model at a time, with a label on the detail
   that matters. This file keeps the state (which model, the camera angle, the slideshow)
   and the captions. stage-world.js draws the models in a worker.

   Without WebGL, without off-screen canvas or with effects turned off, the same tabs and
   labels work on still pictures rendered from the same models. */
(()=>{
'use strict';
const stage=document.querySelector('.stage');
if(!stage)return;
const hero=stage.closest('.hero'),view=stage.querySelector('.stage-view');
let canvas=view.querySelector('canvas');
const still=view.querySelector('.stage-still'),pin=view.querySelector('.stage-pin'),tag=view.querySelector('.stage-tag');
const route=pin.querySelector('path'),dot=pin.querySelector('circle');
const note=stage.querySelector('.stage-note'),pause=stage.querySelector('.stage-pause');
const tabs=[...stage.querySelectorAll('[data-shape]')];
const {sin,min,max,abs,PI}=Math;
const revision=new URL(document.currentScript.src).search;

// turn and tilt: the resting angle. sway: how far it swings. spot: the label, in per cent of
// the view. mark: the landmark on the still picture, from -1 to 1. ring: the size of the circle
// round the landmark, on the same scale. Without one the landmark gets a dot.
const shapes={
 tree:{tab:'leaf',field:'agri',hold:4.6,turn:0,tilt:.07,sway:.5,spot:[80,9],mark:[.22,.31],ring:.125,label:tr('Lá cần kiểm tra','Leaf to inspect')},
 leaf:{tab:'leaf',field:'agri',hold:5.4,turn:0,tilt:.02,sway:.42,spot:[84,88],mark:[.37,-.01],label:tr('Vết bệnh','Diseased area')},
 hive:{tab:'hive',field:'agri',hold:6.2,turn:-.42,tilt:.24,sway:.3,spot:[15,88],mark:[-.08,.19],label:tr('Máy ghi tiếng ong','Hive audio recorder')},
 head:{tab:'health',field:'bio',hold:6.4,turn:0,tilt:.05,sway:.42,spot:[21,7],mark:[-.15,.27],label:tr('Chỗ mạch máu bị tắc','Blocked artery')},
 airway:{tab:'m1',field:'bio',hold:6,turn:0,tilt:.03,sway:.34,spot:[22,15],mark:[-.02,.3],label:tr('Dị vật chặn đường thở','Object blocking the airway')}
};
const about={
 leaf:[tr('Nhận diện bệnh trên lá sầu riêng','Durian leaf disease detection'),tr('AI chỉ ra vùng lá dẫn đến dự đoán.','The AI shows which part of the leaf led to its prediction.')],
 hive:[tr('Nghe tiếng ong tìm đàn mất chúa','Listening for hives without a queen'),tr('Gợi ý tổ nào nên mở kiểm tra trước.','Suggests which hive to open first.')],
 health:[tr('Nghiên cứu AI về tiền sử đột quỵ','AI study of stroke history'),tr('162.637 hồ sơ khảo sát, giải thích từng điểm số.','162,637 survey records, with a reason for every score.')],
 m1:[tr('Hỗ trợ sơ cứu hóc dị vật','Choking first aid support'),tr('Đang nghiên cứu','Research in progress')]
};
const order=Object.keys(shapes);
const firstOf=id=>id==='leaf'?'leaf':order.find(name=>shapes[name].tab===id);
const following=name=>order[(order.indexOf(name)+1)%order.length];

let from='tree',to='tree',next=null,morph=1,rest=0,touring=true;
let level=1,live=false,time=0,worker=null,failed=false,opened=false;
let yaw=0,pitch=0,turnBy=0,tiltBy=0,spinSpeed=0,quiet=0,drag=null;
let hand=[0,0],lean=[0,0],near=false;
const loaded=new Set(),asked=new Set();

function caption(name,byVisitor){
 const {tab,field,label}=shapes[name];
 hero.dataset.field=field;
 for(const button of tabs){
  const on=button.dataset.shape===tab;
  button.setAttribute('aria-pressed',String(on));
  if(!on)button.style.removeProperty('--fill');
 }
 note.setAttribute('aria-live',byVisitor?'polite':'off');
 [note.querySelector('strong').textContent,note.querySelector('span').textContent]=about[tab];
 note.querySelector('button').dataset.detail=tab;
 tag.textContent=label;
}
function picture(name){
 point(shapes[name].mark,true);
 if((still.dataset.shape||'tree')===name)return;
 still.dataset.shape=name;
 const sharp=still.parentElement.querySelector('source');
 sharp.removeAttribute('sizes');sharp.srcset='assets/stage/'+name+(name==='tree'?'-1100':'')+'.avif'+revision;still.src='assets/stage/'+name+'.webp'+revision;
}
function choose(name,byVisitor=false){
 if(byVisitor){touring=false;syncPause()}
 rest=0;
 if(live&&opened){
  if(name!==(next||to))next=name;
  else if(name===to)next=null;
  request(name);
  if(byVisitor)caption(name,true);
 }else{
  from=to=name;morph=1;next=null;
  caption(name,byVisitor);picture(name);
 }
}
for(const button of tabs)button.addEventListener('click',()=>{
 const id=button.dataset.shape;
 // A second tap on the leaf tab goes back from the single leaf to the whole tree.
 choose(id==='leaf'&&(next||to)==='leaf'?'tree':firstOf(id),true);
});
function syncPause(){
 const label=touring?tr('Dừng tự đổi mô hình','Stop the slideshow'):tr('Tự đổi mô hình','Play the slideshow');
 pause.dataset.on=touring;pause.title=label;pause.setAttribute('aria-label',label);
 if(!touring)for(const button of tabs)button.style.removeProperty('--fill');
}
pause.addEventListener('click',()=>{touring=!touring;rest=0;syncPause()});

// Draws a line from the label to its landmark, given in the coordinates of the camera.
function point(mark,isStill=false){
 const w=view.clientWidth,h=view.clientHeight,side=min(w,h);
 const px=isStill?w/2+mark[0]*side/2:w*(.5+mark[0]/2),py=isStill?h/2-mark[1]*side/2:h*(.5-mark[1]/2);
 const [left,top]=shapes[to].spot,half=tag.offsetWidth/2+2,tall=tag.offsetHeight/2;
 const tx=max(half,min(w-half,left/100*w)),ty=max(tall,min(h-tall,top/100*h));
 tag.style.left=tx.toFixed(1)+'px';tag.style.top=ty.toFixed(1)+'px';
 const down=ty<py?1:-1,edge=ty+down*tall,bend=edge+down*16;
 const ring=(shapes[to].ring||0)*side/2,start=ring/Math.hypot(tx-px,bend-py);
 route.setAttribute('d',`M${(px+(tx-px)*start).toFixed(1)} ${(py+(bend-py)*start).toFixed(1)}L${tx.toFixed(1)} ${bend.toFixed(1)}V${edge.toFixed(1)}`);
 dot.setAttribute('cx',px.toFixed(1));dot.setAttribute('cy',py.toFixed(1));dot.setAttribute('r',ring?ring.toFixed(1):3.5);
 dot.classList.toggle('ring',ring>0);
}

let width=0,height=0,busy=false,sent=0;
const pace=window.portfolioFX.pacer(()=>fit());
function fit(){
 const w=view.clientWidth,h=view.clientHeight;
 // Sharp on a dense screen, within a limit of about 1.8 million pixels.
 const density=pace.density(w*h,level,1.8e6);
 width=max(2,Math.round(w*density));height=max(2,Math.round(h*density));
}
function draw(){
 if(!worker||!opened||busy||!loaded.has(from)||!loaded.has(to))return;
 busy=true;sent=performance.now();
 worker.postMessage({type:'draw',from,to,morph,time,yaw,pitch,w:width,h:height});
}
function drawn({mark}){
 busy=false;
 if(live)pace.frame(performance.now()-sent,level);
 const settled=morph>=1&&!next;
 pin.style.opacity=tag.style.opacity=settled?1:0;
 if(settled&&mark)point(mark);
 if(!stage.classList.contains('live')&&live){canvas.hidden=false;stage.classList.add('live')}
}
function request(name){
 if(!worker||asked.has(name))return;
 asked.add(name);worker.postMessage({type:'load',name});
}
function begin(name){
 if(!loaded.has(name)){request(name);return}
 from=to;to=name;morph=0;rest=0;
 if(next===name)next=null;
 caption(name,!touring);
 request(following(name));
}
let filled=0;
function step(dt){
 dt=min(dt,.06);time+=dt;
 if(morph<1){
  morph=min(1,morph+dt/(next?.9:2));
  if(morph>=1)from=to;
 }else if(next)begin(next);
 else if(touring&&!drag){
  if(quiet<=0)rest+=dt;
  if(rest>shapes[to].hold)begin(following(to));
 }
 // Swing to show the depth, lean towards the pointer, coast after a flick and drift back.
 quiet=max(0,quiet-dt);
 if(!drag){
  turnBy+=spinSpeed*dt;spinSpeed*=Math.exp(-2.6*dt);
  if(!quiet){const ease=1-Math.exp(-.9*dt);turnBy+=(Math.round(turnBy/(2*PI))*2*PI-turnBy)*ease;tiltBy-=tiltBy*ease}
 }
 const follow=1-Math.exp(-5*dt);
 lean=lean.map((x,i)=>x+((near?hand[i]:0)-x)*follow);
 const now=shapes[to],was=shapes[from],m=morph*morph*(3-2*morph),mix=key=>was[key]+(now[key]-was[key])*m;
 yaw=turnBy+mix('turn')+mix('sway')*sin(time*.42)+.18*lean[0];
 pitch=tiltBy+mix('tilt')+.03*sin(time*.31)-.09*lean[1];
 draw();
 if(touring&&abs(time-filled)>.1){
  filled=time;
  const share=min(1,rest/now.hold),pair=now.tab==='leaf';
  tabs.find(b=>b.dataset.shape===now.tab)?.style.setProperty('--fill',(pair?(to==='leaf'?50:0)+share*50:share*100).toFixed(1)+'%');
 }
 return level===3?60:30;
}
/* Far outside the window, or with effects turned off, the scene hands back its worker. */
function doze(){
 if(!worker)return;
 worker.terminate();worker=null;opened=busy=false;loaded.clear();asked.clear();
 from=to;morph=1;next=null;
 stage.classList.remove('live');canvas=window.portfolioFX.renew(canvas);listen();picture(to);
}
function retreat(){
 failed=true;opened=false;worker?.terminate();worker=null;
 stage.classList.remove('live');stage.classList.add('flat');
 canvas.hidden=true;caption(to,false);picture(to);
}
function start(){
 if(worker||failed||!live)return;
 if(!window.Worker||!canvas.transferControlToOffscreen){retreat();return}
 try{
  worker=new Worker('stage-world.js'+revision);
  worker.onerror=event=>{event.preventDefault();retreat()};
  worker.onmessage=({data})=>{
   if(data.type==='drawn')drawn(data);
   else if(data.type==='ready'){
    loaded.add(data.name);
    if(!opened){opened=true;pace.begin();fit();request(following(to))}
   }else if(data.type==='failed'){
    // No graphics chip: the other figures need not find out for themselves.
    if(/WebGL2/.test(data.reason))window.portfolioFX.flatten();
    // A model that did not load is skipped. Without the first one the pictures stay.
    if(opened&&data.name){asked.delete(data.name);if(next===data.name)next=null}
    else retreat();
   }
  };
  const surface=canvas.transferControlToOffscreen();asked.add(to);
  // Without a graphics chip the pictures stay. Tests set window.stageAnyGPU to draw anyway.
  worker.postMessage({type:'open',canvas:surface,name:to,anyGPU:!!window.stageAnyGPU,shadow:innerWidth<760?1024:2048},[surface]);
 }catch{retreat()}
}
// The page itself comes first. The scene starts once everything else has loaded.
const later=()=>window.requestIdleCallback?requestIdleCallback(start,{timeout:1500}):setTimeout(start,300);
window.portfolioFX.watch(view,(visible,quality)=>{
 level=quality;live=quality>1&&!failed;
 if(live){
  fit();
  if(document.readyState==='complete')later();else addEventListener('load',later,{once:true});
 }else if(stage.classList.contains('live')||!opened){
  stage.classList.remove('live');canvas.hidden=true;
  if(quality<2){doze();caption(to,false);picture(to);pin.style.opacity=tag.style.opacity=1}
 }
},dt=>opened&&loaded.has(to)?step(dt):8,true);
window.portfolioFX.nearby(view,()=>{},doze);
new ResizeObserver(()=>{fit();if(!stage.classList.contains('live'))point(shapes[to].mark,true)}).observe(view);

/* Pointer, touch and keyboard. A vertical swipe still scrolls the page. */
function listen(){
 canvas.addEventListener('pointermove',event=>{
  if(drag&&event.pointerId===drag.id){
   const dx=event.clientX-drag.x,dy=event.clientY-drag.y,gap=max(8,event.timeStamp-drag.t);
   turnBy+=dx*.0085;tiltBy=max(-.5,min(.7,tiltBy+dy*.005));
   spinSpeed=.6*spinSpeed+.4*max(-5,min(5,dx*.0085/gap*1000));
   Object.assign(drag,{x:event.clientX,y:event.clientY,t:event.timeStamp});quiet=5;
  }
  if(event.pointerType==='mouse'){
   const box=canvas.getBoundingClientRect();near=!drag;
   hand=[(event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2];
  }
 });
 canvas.addEventListener('pointerleave',()=>{near=false});
 canvas.addEventListener('pointerdown',event=>{
  if(event.button)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,t:event.timeStamp};
  spinSpeed=0;near=false;canvas.setPointerCapture(event.pointerId);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{
  if(drag?.id===event.pointerId){drag=null;quiet=5}
 });
 canvas.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const keys={ArrowLeft:()=>{spinSpeed=-1.7},ArrowRight:()=>{spinSpeed=1.7},Home:()=>{spinSpeed=turnBy=tiltBy=0}};
  if(!Object.hasOwn(keys,event.key))return;
  event.preventDefault();quiet=5;keys[event.key]();
 });
}
listen();
syncPause();caption(to,false);
document.fonts?.ready.then(()=>{if(!stage.classList.contains('live'))point(shapes[to].mark,true)});
})();
