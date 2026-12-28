/* The garden story: how a photo of a leaf and the sound of a hive become a short list of
   places to look at first. The visitor picks a step and the camera flies to it.
   field-world.js draws the scene in a worker. Without WebGL, or with effects turned off,
   the same four steps show still pictures of the same scene. */
(()=>{
'use strict';
const story=document.querySelector('.story');
if(!story||!window.portfolioFX)return;
const pinned=story.querySelector('.story-pin'),scene=story.querySelector('.story-scene');
let canvas=scene.querySelector('canvas');
const still=scene.querySelector('.story-still'),lines=scene.querySelector('.story-lines'),tags=scene.querySelector('.story-tags');
const head=story.querySelector('.section-head'),list=story.querySelector('.story-steps'),items=[...list.children];
const {sin,min,max,abs,exp,hypot,tan,PI}=Math;
const revision=new URL(document.currentScript.src).search;
const first=tr('Kiểm tra trước','Check first'),later=tr('Chưa cần','Not yet');

// at: what the camera looks at. turn and tilt: the direction it looks from. wide and tall: how
// much of the garden has to fit. face: how far the marked leaf turns. see, find and hear: the
// beam of the camera, the brown spots and the sound of the hive. wide is at most 1.25 times tall: only then the still picture,
// whose middle is 5:4, shows the garden as large as the live one. tags: name, text, the place of
// the label next to its landmark in units of the view, and what kind it is. A wide label is left
// out where the text stands above the scene, as on a phone.
const overview={at:[1.35,-.55,0],turn:.2,tilt:.16,wide:7.2,tall:4.9,face:0,see:0,find:0,hear:0,tags:[]};
const views=[
 {at:[1.05,-.42,.7],turn:-.42,tilt:.09,wide:4.6,tall:3.68,face:.12,see:1,find:0,hear:0,
  tags:[['camera',tr('Camera','Camera'),-.13,-.27],['leaf',tr('Lá cần chụp','Leaf to photograph'),-.36,.42],['solar',tr('Pin mặt trời','Solar panel'),.17,.25,'calm wide'],['power',tr('Ắc quy và bộ sạc','Battery and charger'),.34,.12,'calm wide']]},
 {at:[.78,.2,.66],turn:.1,tilt:.03,wide:1.62,tall:1.42,face:0,see:0,find:1,hear:0,
  tags:[['leaf',tr('Vết bệnh','Diseased area'),.42,.5,'ring']]},
 {at:[2.78,-1.4,.78],turn:.12,tilt:.19,wide:2.2,tall:1.85,face:0,see:0,find:0,hear:1,
  tags:[['mic',tr('Máy ghi tiếng ong','Hive audio recorder'),-.34,.62]]},
 {at:[1.5,-.62,0],turn:-.24,tilt:.19,wide:5.7,tall:4.56,face:.05,see:0,find:0,hear:0,
  tags:[['tree',first,0,.17,'first'],['mic',first,-.06,-.34,'first'],['tree2',later,0,.15,'calm'],['hive2',later,.09,.2,'calm']]}
];
// Where the landmarks sit on the still pictures, from -1 to 1.
const places=[[[.185,.301],[-.268,.286],[.379,.493],[.407,-.2]],[[-.324,-.144]],[[-.117,-.2]],[[-.578,.907],[.536,-.475],[.371,.703],[.739,-.183]]];

let step=-1,level=1,live=false,worker=null,failed=false,opened=false,busy=false,sent=0;
const pace=window.portfolioFX.pacer(()=>measure());
let width=0,height=0,core=1,area={x:0,y:0,w:1,h:1},time=0,settled=false,arrived=false;
let turnBy=0,tiltBy=0,spin=0,quiet=0,drag=null,hand=[0,0],lean=[0,0],near=false,beside=true,whole=false,early=0;

/* The steps */
function show(next){
 if(next===step)return;
 step=next;
 const now=max(0,step);
 items.forEach((item,i)=>{
  item.classList.toggle('on',i===now);item.classList.toggle('done',i<now);
  const button=item.firstElementChild;
  if(i===now)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
 });
 label(views[now]);aim(step<0?overview:views[now]);settled=false;
 if(story.classList.contains('live'))story.classList.add('moving');else picture(now);
}
items.forEach((item,i)=>item.firstElementChild.addEventListener('click',()=>show(i)));
// The camera starts from the whole garden and flies in once most of the section can be seen.
new IntersectionObserver(([entry],watcher)=>{if(entry.isIntersecting){watcher.disconnect();if(step<0)show(0)}},{threshold:.55}).observe(pinned);

/* Layout: the part of the scene that the text leaves free */
function measure(){
 const box=scene.getBoundingClientRect(),h=head.getBoundingClientRect(),l=list.getBoundingClientRect();
 const was=beside,bar=document.getElementById('header').offsetHeight;
 beside=l.right-box.left<box.width*.6;
 if(was!==beside&&step>=0)label(views[step]);
 area=beside
  ?{x:l.right-box.left+24,y:bar+8,w:box.width-(l.right-box.left)-48,h:box.height-bar-32}
  :{x:10,y:h.bottom-box.top+6,w:box.width-20,h:max(120,l.top-h.bottom-14)};
 const density=pace.density(box.width*box.height,level,2.4e6);
 width=max(2,Math.round(box.width*density));height=max(2,Math.round(box.height*density));
 // The middle of the still picture, 5:4, covers the same part. The orchard goes on round it, to the edges of most windows.
 core=min(area.w,area.h*1.25);
 still.style.width=core*2.2+'px';still.style.left=area.x+(area.w-core*2.2)/2+'px';still.style.top=area.y+(area.h-core*1.1)/2+'px';
}
function picture(i){
 const file='assets/story/'+(i+1);
 if(!still.getAttribute('src').startsWith(file+'.')){still.previousElementSibling.srcset=file+'.avif';still.src=file+'.webp'}
 const w=core,x=parseFloat(still.style.left)+.6*core,y=parseFloat(still.style.top)+.15*core;
 draw2D((places[i]||[]).map(([a,b])=>[x+w*(.5+a/2),y+w/1.25*(.5-b/2)]),w/1.25);
 // The names wait for the picture that they point into.
 story.classList.toggle('moving',!still.complete);
}
for(const type of ['load','error'])still.addEventListener(type,()=>{if(!story.classList.contains('live'))story.classList.remove('moving')});

/* Labels */
let shown=[];
function label(view){
 shown=view.tags.filter(t=>beside||!t[4]?.includes('wide')).map(([name,text,dx,dy,kind=''])=>{
  const tag=document.createElement('span');tag.textContent=text;tag.className=kind==='ring'?'':kind;tag.style.visibility='hidden'; // until it has its place
  return {name,dx,dy,kind,tag};
 });
 tags.replaceChildren(...shown.map(s=>s.tag));lines.replaceChildren();
}
const svg=name=>lines.appendChild(document.createElementNS('http://www.w3.org/2000/svg',name));
function draw2D(points,size){
 const w=scene.clientWidth;
 for(const [i,s] of shown.entries()){
  const p=points[i];
  if(!p)continue;
  s.line??=svg('path');s.dot??=svg('circle');
  const half=s.tag.offsetWidth/2+6,tall=s.tag.offsetHeight/2;
  const x=max(half,min(w-half,p[0]+s.dx*size/2)),y=max(area.y+tall,p[1]-s.dy*size/2),ring=s.kind==='ring'?.17*size:0;
  s.tag.style.left=x.toFixed(1)+'px';s.tag.style.top=y.toFixed(1)+'px';s.tag.style.visibility='';
  const end=y+(y<p[1]?tall:-tall),gap=hypot(x-p[0],end-p[1])||1,k=ring/gap;
  s.line.setAttribute('d',`M${(p[0]+(x-p[0])*k).toFixed(1)} ${(p[1]+(end-p[1])*k).toFixed(1)}L${x.toFixed(1)} ${end.toFixed(1)}`);
  s.dot.setAttribute('cx',p[0].toFixed(1));s.dot.setAttribute('cy',p[1].toFixed(1));s.dot.setAttribute('r',ring?ring.toFixed(1):3.5);
  for(const el of [s.line,s.dot])el.setAttribute('class',(ring&&el===s.dot?'ring ':'')+(s.kind.startsWith('calm')?'calm':''));
 }
}

/* The flight: every quantity follows its goal like a damped spring, so a new step can start
   before the last one has ended. */
const keys=['x','y','z','turn','tilt','far','face','see','find','hear'],state={},goal={},speed={};
const LENS=26*PI/180;
function aim(view){
 const box=scene.clientHeight||1,scale=min(area.w/view.wide,area.h/view.tall);
 Object.assign(goal,{x:view.at[0],y:view.at[1],z:view.at[2],turn:view.turn,tilt:view.tilt,far:Math.log(box/(scale*2*tan(LENS/2))),face:view.face,see:view.see,find:view.find,hear:view.hear});
 for(const k of keys)if(state[k]===undefined){state[k]=goal[k];speed[k]=0}
}
// The camera starts at the whole garden, or, when somebody already sees the still picture, where
// that one was taken: two gardens of different sizes must not fade into each other.
const share=()=>{const box=scene.getBoundingClientRect();return max(0,min(box.bottom,innerHeight)-max(box.top,0))/max(1,box.height)};
function place(){
 whole=step<0&&share()<.3;
 if(!whole)for(const k of keys)delete state[k];
 aim(whole?overview:views[max(0,step)]);
}
function fly(dt){
 let rest=0;
 for(const k of keys){
  const pull=k==='see'||k==='find'||k==='hear'?4.6:2.75;
  speed[k]+=(pull*pull*(goal[k]-state[k])-2*pull*speed[k])*dt;state[k]+=speed[k]*dt;
  rest=max(rest,abs(goal[k]-state[k])*(k==='far'?2:1),abs(speed[k])*.4);
 }
 settled=rest<.05;
}
function send(){
 if(!opened||busy)return;
 busy=true;sent=performance.now();arrived=settled&&step>=0;
 const box=scene.getBoundingClientRect();
 worker.postMessage({type:'draw',time,turn:state.turn+turnBy+.045*sin(time*.4)+.1*lean[0],tilt:max(-.02,min(.9,state.tilt+tiltBy-.05*lean[1])),
  far:exp(state.far),at:[state.x,state.y,state.z],shift:(area.x+area.w/2)/box.width-.5,rise:.5-(area.y+area.h/2)/box.height,
  step:{see:state.see,find:state.find,hear:state.hear},face:state.face-.6*max(-.5,min(.5,turnBy)),names:shown.map(s=>s.name),w:width,h:height,sure:!story.classList.contains('live')});
}
function drawn({names,marks}){
 busy=false;
 if(!live)return;
 if(story.classList.contains('live'))pace.frame(performance.now()-sent,level);
 else{
  // The still picture leaves once the model has drawn a few frames in front of somebody.
  const part=share();
  if(!part)return;
  if(whole&&part>.3){place();return}
  if(canvas.hidden){canvas.hidden=false;early=0}
  if(++early<3)return;
  story.classList.add('live');
 }
 const ready=arrived&&settled&&names.length===shown.length&&names.every((n,i)=>n===shown[i].name);
 story.classList.toggle('moving',!ready);
 if(ready){const w=scene.clientWidth,h=scene.clientHeight;draw2D(marks.map(([x,y])=>[w*(.5+x/2),h*(.5-y/2)]),area.h)}
}
function move(dt){
 time+=dt;
 for(let i=0;i<4;i++)fly(dt/4);
 quiet=max(0,quiet-dt);
 // All the way round, and back by the shorter way.
 if(!drag){turnBy+=spin*dt;spin*=exp(-2.6*dt);turnBy-=2*PI*Math.round(turnBy/(2*PI));if(!quiet){const k=1-exp(-1.4*dt);turnBy-=turnBy*k;tiltBy-=tiltBy*k}}
 const k=1-exp(-4*dt);lean=lean.map((x,i)=>x+((near?hand[i]:0)-x)*k);
 send();
 return level===3?60:30;
}

/* The worker starts when the story is about one window away, and is handed back further off. */
function doze(){
 if(!worker)return;
 worker.terminate();worker=null;opened=busy=false;
 story.classList.remove('live','moving');canvas=window.portfolioFX.renew(canvas);listen();picture(max(0,step));
}
function retreat(){
 failed=true;live=opened=false;worker?.terminate();worker=null;
 story.classList.remove('live','moving');canvas.hidden=true;picture(max(0,step));
}
function start(){
 if(worker||failed||level<2||!free)return;
 if(!window.Worker||!canvas.transferControlToOffscreen){retreat();return}
 try{
  worker=new Worker('field-world.js'+revision);
  worker.onerror=event=>{event.preventDefault();retreat()};
  worker.onmessage=({data})=>{
   if(data.type==='drawn')drawn(data);
   else if(data.type==='ready'){
    opened=true;pace.begin();measure();place();
    // Nobody there yet: one frame in advance builds the shaders.
    if(!share())send();
   }
   else{if(/WebGL2/.test(data.reason))window.portfolioFX.flatten();retreat()}
  };
  const surface=canvas.transferControlToOffscreen();
  worker.postMessage({type:'open',canvas:surface,anyGPU:!!window.stageAnyGPU,level:innerWidth<760?2:level},[surface]);
 }catch{retreat()}
}
// On a low window the garden is near from the start, but the first seconds belong to the film at the top.
// Whoever scrolls earlier gets the garden at once.
let free=false;
const release=()=>{if(!free){free=true;if(close)start()}},soon=()=>setTimeout(release,2500);
addEventListener('scroll',release,{once:true,passive:true});
if(document.readyState==='complete')soon();else addEventListener('load',soon,{once:true});
let close=false;
window.portfolioFX.nearby(story,()=>{close=true;start()},()=>{close=false;doze()},'110% 0px');
window.portfolioFX.watch(scene,(visible,quality)=>{
 level=quality;live=quality>1&&!failed;
 if(live){if(close)start()}
 else{story.classList.remove('live','moving');canvas.hidden=true;if(quality<2)doze();picture(max(0,step))}
},dt=>opened?move(dt):8,true);

/* Pointer, touch and keyboard. A vertical swipe still scrolls the page. */
function listen(){
 canvas.addEventListener('pointermove',event=>{
  if(drag&&event.pointerId===drag.id){
   const dx=event.clientX-drag.x,dy=event.clientY-drag.y,gap=max(8,event.timeStamp-drag.t);
   turnBy-=dx*.0065;tiltBy=max(-.3,min(.55,tiltBy+dy*.004));
   spin=.6*spin+.4*max(-3,min(3,-dx*.006/gap*1000));
   Object.assign(drag,{x:event.clientX,y:event.clientY,t:event.timeStamp});quiet=3.5;
  }
  if(event.pointerType==='mouse'){near=!drag;hand=[event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2]}
 });
 canvas.addEventListener('pointerleave',()=>{near=false});
 canvas.addEventListener('pointerdown',event=>{
  if(event.button)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,t:event.timeStamp};spin=0;canvas.setPointerCapture(event.pointerId);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{if(drag?.id===event.pointerId){drag=null;quiet=3.5}});
 canvas.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const turns={ArrowLeft:-1.5,ArrowRight:1.5};
  if(event.key==='Home'){spin=turnBy=tiltBy=0}
  else if(turns[event.key]){spin=turns[event.key];quiet=3.5}
  else return;
  event.preventDefault();
 });
}
listen();

story.classList.add('ready');
label(views[0]);measure();step=-2;show(-1);
const again=()=>{measure();aim(step<0?overview:views[step]);if(!story.classList.contains('live'))picture(max(0,step))};
new ResizeObserver(again).observe(pinned);new ResizeObserver(again).observe(list);
document.fonts?.ready.then(again);
})();
