/* The two biomedical figures: a head, where blood cannot reach part of the brain, and a chest,
   where air cannot reach the lungs. Each one tells its story in three moments with one thing in
   focus at a time. A second mode turns the figure into a page of an atlas: layers that come off,
   and a name for every structure.
   atlas-world.js draws each figure in a worker of its own. Without WebGL, or with effects turned
   off, the same moments and the same names stand on still pictures. */
(()=>{
'use strict';
if(!window.portfolioFX)return;
const {names,alias}=window.anatomyNames,{sin,exp,min,max,abs,tan,hypot,round,PI}=Math;
const revision=new URL(document.currentScript.src).search;
const mouse=matchMedia('(hover:hover) and (pointer:fine)');
const nameOf=mark=>names[mark]?mark:alias[mark]||mark,about=name=>name?names[name]||names[alias[name]]||names.branch:null;

/* The views. turn and tilt: where the viewer stands. at: what he looks at. wide and tall: how much
   of the body has to fit. layers: the state of the model.
   A moment has a focus: its mark on the model, the side of its label and the word on it.
   A page of the atlas has labels: the mark, the column, whether a phone shows it too, and the
   parts that light up. */
const L=0,R=1;
const figures={
 blood:{
  body:'head',swing:[2.7,.7],
  rate:{skin:.95,muscle:.95,cap:1,calm:1.2,stroke:.9,area:.55},
  may:(want,now)=>({skin:want.skin||now.muscle<.1,muscle:want.muscle?now.skin>.6:now.cap<.1,cap:!want.cap||now.muscle>.7,calm:!want.calm||now.cap>.15,stroke:!want.stroke||now.cap>.95,area:!want.area||now.stroke>.7}),
  moments:[
   {turn:1.36,tilt:.07,at:[0,-.02,0],wide:2.9,tall:3.56,layers:{skin:1,muscle:1,cap:1,calm:1},focus:['internal',R,'Máu đi lên não','Blood climbs to the brain']},
   {turn:1.28,tilt:.09,at:[.1,.50,.12],wide:2.3,tall:1.92,layers:{skin:1,muscle:1,cap:1,calm:1,stroke:1},focus:['clot',L,'Cục máu đông','Blood clot']},
   {turn:1.40,tilt:.10,at:[0,.52,0],wide:2.5,tall:2.42,layers:{skin:1,muscle:1,cap:1,calm:1,stroke:1,area:1},focus:['stroke',L,'Vùng não thiếu oxy','Brain short of oxygen']}
  ],
  pages:[
   {turn:.95,tilt:.06,at:[0,-.02,0],wide:2.36,tall:3.58,layers:{},
    labels:[['forehead',L,0],['cheek',L,1],['adam',L,1],['temple',R,1],['ear',R,0,'earL'],['jawangle',R,1],['pulse',R,1]]},
   {turn:1.02,tilt:.06,at:[0,-.02,0],wide:2.36,tall:3.58,layers:{skin:1},
    labels:[['frontalis',L,1,'frontalis'],['oculi',L,1,'oculi'],['zygmajor',L,1,'zygmajor'],['oris',L,1,'oris'],['facial',L,0,'facial'],['depanguli',L,1,'depanguli'],['omohyoid',L,0,'omohyoid'],
     ['scalp',R,0,'scalp'],['temporalis',R,1,'temporalis'],['sta',R,0,'sta','parietalbranch'],['masseter',R,1,'masseter'],['splenius',R,0,'splenius'],['scm',R,1,'scm'],['trapezius',R,1,'trapezius']]},
   {turn:1.4,tilt:.08,at:[0,-.02,0],wide:2.36,tall:3.58,layers:{skin:1,muscle:1,cap:1,stroke:1,area:1},
    labels:[['lobefront',L,1,'gfs','gpre'],['stroke',L,1],['mca',L,1,'mca','m2lower'],['clot',L,1],['jawbone',L,0,'jaw'],['external',L,0,'external'],['jugular',L,0,'jugular','jugulartop'],
     ['centralsulcus',R,0,'gpre','gpost'],['lobepar',R,1,'gpost','lps'],['lobeocc',R,0,'locc'],['lobetemp',R,1,'gts','gph'],['internal',R,1,'internal','siphon'],['vertebral',R,1,'vertebral'],['common',R,1,'common']]}
  ],opens:2
 },
 air:{
  body:'chest',swing:[1.15,.45],
  rate:{open:.75,glass:1.3,calm:1.2,air:.85,starve:.5},
  may:(want,now)=>({glass:!want.glass||now.open>.9,air:!want.air||now.open>.9,starve:!want.starve||now.air>.9}),
  moments:[
   {turn:.30,tilt:.04,at:[0,-1.18,0],wide:4.5,tall:5.86,layers:{open:1,calm:1},focus:['airflow',R,'Khí đi xuống phổi','Air goes down to the lungs']},
   {turn:.24,tilt:.05,at:[0,-.86,0],wide:2.7,tall:2.86,layers:{open:1,calm:1,air:1},focus:['thing',R,'Dị vật','Stuck object']},
   {turn:.30,tilt:.04,at:[0,-1.62,0],wide:4,tall:4.86,layers:{open:1,calm:1,air:1,starve:1},focus:['starved',R,'Phổi không nhận được khí','No air reaches the lungs']}
  ],
  pages:[
   {turn:.16,tilt:.04,at:[0,-2.02,0],wide:3.5,tall:4.2,layers:{},
    labels:[['rib1',L,1,'ribR1'],['collarbone',L,1,'clavR'],['rib5',L,0,'ribR5'],['costal',L,1,'cartR'],['xiphoid',L,1,'xiphoid'],
     ['manubrium',R,1,'manubrium'],['lungbehind',R,1,'rul','lll'],['breastbone',R,1,'sternum'],['rib3',R,0,'ribL3']]},
   {turn:.12,tilt:.04,at:[0,-2.02,0],wide:3.5,tall:4.2,layers:{open:1},
    labels:[['thyroidfront',L,1,'larynx'],['cava',L,0,'cava'],['rul',L,1,'rul'],['rml',L,1,'rml'],['rll',L,1,'rll'],
     ['windpipe',R,1,'trachea'],['arch',R,1,'aorta'],['lul',R,1,'lul'],['heart',R,1,'heart'],['lll',R,1,'lll']]},
   {turn:.12,tilt:.04,at:[0,-2.02,0],wide:3.5,tall:4.2,layers:{open:1,glass:1},
    labels:[['hyoidfront',L,0,'hyoid'],['thyroidtree',L,1,'larynx'],['cricoidtree',L,0,'cricoid'],['mainR',L,1],['twigR',L,1,'bronchi'],
     ['windpipetree',R,1,'trachea'],['carina',R,1],['mainL',R,1]]}
  ],opens:1
 }
};
// Where the labels point to on the still pictures, from 0 to 1: moments 1 to 3, pages 4 to 6. A
// picture is half as wide again as it is tall, so that the shoulders do not end in a hard edge.
const WIDE=1.5,places={blood:{1:{internal:[.497,.574]},
  2:{clot:[.448,.505]},
  3:{stroke:[.406,.398]},
  4:{forehead:[.445,.263],cheek:[.467,.5],adam:[.437,.73],temple:[.492,.343],ear:[.576,.48],jawangle:[.521,.619],pulse:[.523,.706]},
  5:{frontalis:[.412,.233],oculi:[.409,.45],zygmajor:[.422,.545],oris:[.378,.565],facial:[.453,.655],depanguli:[.417,.645],omohyoid:[.456,.699],scalp:[.581,.131],temporalis:[.618,.278],sta:[.511,.325],masseter:[.479,.54],splenius:[.574,.619],scm:[.519,.677],trapezius:[.622,.768]},
  6:{lobefront:[.395,.233],stroke:[.438,.268],mca:[.467,.3],clot:[.449,.355],jawbone:[.44,.569],external:[.482,.587],jugular:[.459,.871],centralsulcus:[.536,.179],lobepar:[.582,.201],lobeocc:[.65,.364],lobetemp:[.53,.365],internal:[.495,.574],vertebral:[.511,.678],common:[.478,.749]}},
 air:{1:{airflow:[.492,.548]},
  2:{thing:[.485,.443]},
  3:{starved:[.57,.675]},
  4:{rib1:[.418,.342],collarbone:[.349,.371],rib5:[.303,.678],costal:[.364,.75],xiphoid:[.467,.82],manubrium:[.49,.446],lungbehind:[.606,.546],breastbone:[.478,.648],rib3:[.643,.5]},
  5:{thyroidfront:[.476,.193],cava:[.477,.466],rul:[.375,.486],rml:[.358,.73],rll:[.371,.836],windpipe:[.499,.337],arch:[.508,.445],lul:[.614,.51],heart:[.513,.705],lll:[.651,.895]},
  6:{hyoidfront:[.476,.151],thyroidtree:[.476,.193],cricoidtree:[.482,.239],mainR:[.467,.532],twigR:[.403,.619],windpipetree:[.5,.351],carina:[.5,.488],mainL:[.535,.533]}}};

function start(root,key){
 const {body,swing,rate,may,moments,pages,opens}=figures[key],spots=places[key]||{};
 const scene=root.querySelector('.case-scene'),still=scene.querySelector('.case-still'),lines=scene.querySelector('.case-lines'),focus=scene.querySelector('.case-focus');
 let canvas=scene.querySelector('canvas');
 const story=root.querySelector('.case-beats'),beats=[...story.querySelectorAll('button')],layers=root.querySelector('.case-layers'),tabs=[...layers.children],list=root.querySelector('.case-names'),note=root.querySelector('.case-note'),change=root.querySelector('.case-mode');
 let atlas=false,moment=2,page=opens,begun=false,playing=false,waited=0;
 let level=1,live=false,worker=null,failed=false,opened=false,busy=false,sent=0,marks=null;
 const pace=window.portfolioFX.pacer(()=>measure());
 let width=0,height=0,area={x:0,y:0,w:1,h:1},tops={[L]:2,[R]:2},columns=true,time=0,arrived=false,points=null;
 let turnBy=0,tiltBy=0,spin=0,quiet=0,drag=null,fresh=false;
 const view=()=>atlas?pages[page]:moments[opened&&live&&!begun?0:moment]; // the still picture before that shows the last moment

 /* The moment or the page that is open */
 function show(){
  pin(null);waited=0;
  beats.forEach((b,i)=>{const on=!atlas&&i===moment;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.style.setProperty('--go',playing&&on?0:1)});
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(atlas&&i===page)));
  root.classList.toggle('as-atlas',atlas);change.lastElementChild.textContent=atlas?tr('Quay lại câu chuyện','Back to the story'):tr('Sách giải phẫu','Anatomy atlas');
  layers.hidden=list.hidden=!atlas;story.hidden=atlas;
  measure();label();aim();
  if(!root.classList.contains('live'))picture();
 }
 const settleDown=()=>{playing=false;begun=true;turnBy=tiltBy=spin=0};
 beats.forEach((b,i)=>b.addEventListener('click',()=>{settleDown();atlas=false;moment=i;show()}));
 tabs.forEach((b,i)=>b.addEventListener('click',()=>{settleDown();page=i;show()}));
 change.addEventListener('click',()=>{settleDown();atlas=!atlas;show()});

 /* Labels of a page. In a wide figure they stand in two columns and a line leads to the
    structure. On a phone they are numbered. A moment has a ring and one word. */
 let labels=[];
 const svg=(name,parent=lines)=>parent.appendChild(document.createElementNS('http://www.w3.org/2000/svg',name));
 function label(){
  lines.replaceChildren();points=null;root.classList.add('moving');
  if(!atlas){
   const [mark,side,vi,en]=view().focus,entry={mark,name:nameOf(mark),side,lit:[]};
   entry.line=svg('path');entry.halo=svg('circle');entry.halo.classList.add('halo');entry.dot=svg('circle');entry.dot.classList.add('ring');
   focus.textContent=tr(vi,en);focus.style.visibility='hidden';labels=[entry]; // the new word waits for its new place
   list.replaceChildren();return;
  }
  labels=view().labels.filter(([,,phone])=>columns||phone).map(([mark,side,,...lit],i)=>{
   const item=document.createElement('li'),button=document.createElement('button'),name=nameOf(mark);
   button.type='button';button.textContent=tr(...names[name].slice(0,2)).replace(' (',columns?'\n(':' (');button.setAttribute('aria-pressed','false');
   item.append(button);if(side)item.className='right';
   const entry={mark,name,side,lit,item,button,y:null};
   button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')hint(entry)});
   button.addEventListener('pointerleave',()=>hint(null));
   button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))hint(entry)});
   button.addEventListener('blur',()=>hint(null));
   button.addEventListener('click',()=>pin(pinned?.mark===mark?null:entry));
   entry.line=svg('path');entry.dot=svg('circle');
   if(!columns){entry.text=svg('text');entry.text.textContent=i+1}
   if(['clot','stroke'].includes(mark))for(const el of [entry.dot,entry.line,item])el.classList.add('key');
   return entry;
  });
  list.replaceChildren(...labels.map(l=>l.item));
 }
 /* One name is explained at a time: the one under the pointer, or else the one that was chosen. */
 let pinned=null,pointed=null,told='';
 function pin(entry){pinned=entry;pointed=null;tell()}
 function hint(entry){pointed=entry;tell()}
 function tell(){
  const now=pointed||pinned,text=now&&about(now.name);
  if(atlas)for(const l of labels){const on=!!now&&l.mark===now.mark;l.button?.setAttribute('aria-pressed',String(!!pinned&&l.mark===pinned.mark));for(const el of [l.item,l.line,l.dot,l.text])el?.classList.toggle('on',on)}
  const word=(now?now.name+(now.mark||''):'')+live+atlas;
  if(word===told&&note.childNodes.length)return;
  told=word;
  if(text){
   const strong=document.createElement('strong');strong.textContent=tr(text[0],text[1]);
   note.replaceChildren(strong,...(text[2]?[' '+tr(text[2],text[3])]:[]));
  }else note.textContent=!live?atlas?tr('Chọn một tên để đọc chú thích.','Choose a name to read about it.'):''
   :mouse.matches?tr('Kéo để xoay','Drag to turn')
   :tr('Vuốt ngang để xoay','Swipe sideways to turn');
  if(opened)worker.postMessage({type:'light',names:now?.lit?.length?now.lit:null});
 }

 /* Layout: labels keep the height of their point and give way to each other. */
 function settle(group,top,bottom){
  const blocks=[];
  for(const l of group){
   let block={want:l.want-l.tall/2,tall:l.tall,items:[l],n:1};
   for(let last=blocks.at(-1);last&&last.want+last.tall>block.want;last=blocks.at(-1)){
    blocks.pop();
    block={want:(last.want*last.n+(block.want-last.tall)*block.n)/(last.n+block.n),tall:last.tall+block.tall,items:[...last.items,...block.items],n:last.n+block.n};
   }
   blocks.push(block);
  }
  let floor=top;
  for(const b of blocks){let y=max(floor,b.want);b.y=y;floor=y+b.tall}
  let roof=bottom;
  for(const b of blocks.reverse()){b.y=min(b.y,roof-b.tall);roof=b.y;let y=b.y;for(const l of b.items){l.goal=y+l.tall/2;y+=l.tall}}
 }
 function draw2D(now,offset,dt){
  const w=scene.clientWidth,h=scene.clientHeight;
  if(!atlas){
   const [l]=labels,[x,y]=now[0],small=w<600,reach=small?.16*w:min(170,.19*w),wide=focus.offsetWidth,tall=focus.offsetHeight,ring=small?15:19;
   l.p=now[0];
   let left=l.side===L?x-reach-wide:x+reach;
   left=max(8,min(w-wide-8,left));
   const top=max(8,min(h-tall-8,y-(small?64:72)-tall/2)),from=l.side===L?left+wide:left,dx=from-x,dy=top+tall/2-y,far=hypot(dx,dy)||1;
   for(const c of [l.dot,l.halo]){c.setAttribute('cx',x.toFixed(1));c.setAttribute('cy',y.toFixed(1));c.setAttribute('r',ring)}
   l.line.setAttribute('d',`M${(x+dx/far*ring).toFixed(1)} ${(y+dy/far*ring).toFixed(1)}L${from.toFixed(1)} ${(top+tall/2).toFixed(1)}`);
   focus.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`;focus.style.visibility='';
   return;
  }
  const column=columns?list.firstElementChild?.offsetWidth||0:0;
  labels.forEach((l,i)=>{
   l.p=now[i];const range=marks?.[l.mark];
   l.away=!!range&&live&&(offset<range[3]||offset>range[4]);
   for(const el of [l.item,l.line,l.dot,l.text])el?.classList.toggle('away',l.away);
  });
  if(columns)for(const side of [L,R]){
   const group=labels.filter(l=>l.side===side);
   for(const l of group){l.tall??=l.button.offsetHeight+4;l.want=l.p[1]}
   settle(group.sort((a,b)=>a.want-b.want),tops[side],h-2);
  }
  for(const l of labels){
   const [x,y]=l.p;
   l.dot.setAttribute('cx',x.toFixed(1));l.dot.setAttribute('cy',y.toFixed(1));l.dot.setAttribute('r',columns?2.6:10);
   if(l.text){l.text.setAttribute('x',x.toFixed(1));l.text.setAttribute('y',(y+4).toFixed(1));continue}
   l.y=l.y===null||!dt?l.goal:l.y+(l.goal-l.y)*(1-exp(-9*dt));
   l.item.style.transform=`translateY(${(l.y-l.tall/2).toFixed(1)}px)`;
   const from=l.side===L?column+5:w-column-5;
   l.line.setAttribute('d',`M${from} ${l.y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`);
  }
 }
 function measure(){
  const w=scene.clientWidth,h=scene.clientHeight;
  columns=w>=600;root.classList.toggle('numbered',!columns);
  const side=columns&&atlas?min(178,.232*w):0;
  list.style.setProperty('--column',side+'px');
  area={x:side,y:4,w:max(100,w-2*side),h:max(100,h-8)};
  // The heading stands over the left column and the button over the right one: the names begin below them.
  const top=scene.getBoundingClientRect().top;for(const [at,over] of [[L,'.case-head'],[R,'.case-bar']]){const e=root.querySelector(over),low=e?.offsetParent?e.getBoundingClientRect().bottom-top:0;tops[at]=side&&low>0?low+4:2}
  const density=pace.density(w*h,level,2.2e6);
  width=max(2,round(w*density));height=max(2,round(h*density));
  for(const l of labels)l.tall=null;
 }
 // The scale of the view in pixels for each unit of the body.
 const scaleOf=v=>min(area.w/v.wide,area.h/v.tall);
 function picture(){
  const v=view(),tall=scaleOf(v)*v.tall,wide=WIDE*tall,x=area.x+(area.w-wide)/2,y=area.y+(area.h-tall)/2,number=atlas?page+4:moment+1,file=`assets/atlas/${key}-${number}`;
  if(!still.getAttribute('src').startsWith(file+'.')){still.previousElementSibling.srcset=file+'.avif'+revision;still.src=file+'.webp'+revision}
  Object.assign(still.style,{width:wide+'px',left:x+'px',top:y+'px'});
  const at=spots[number]||{};
  draw2D(labels.map(l=>{const [a,b]=at[l.mark]||[.5,.5];return [x+a*wide,y+b*tall]}),0,0);
  // The names wait for the picture that they point into.
  root.classList.toggle('moving',!still.complete);
 }
 for(const type of ['load','error'])still.addEventListener(type,()=>{if(!root.classList.contains('live'))root.classList.remove('moving')});

 /* The flight: the viewer follows like a damped spring. The layers come off one after another,
    and go back on in the opposite order. */
 const LENS=22*PI/180,keys=['x','y','z','turn','tilt','far'],state={},goal={},speed={},layer=Object.fromEntries(Object.keys(rate).map(k=>[k,0]));
 const ease=t=>t*t*(3-2*t);
 function aim(){
  const v=view(),h=scene.clientHeight||1;
  Object.assign(goal,{x:v.at[0],y:v.at[1],z:v.at[2],turn:v.turn,tilt:v.tilt,far:Math.log(h/(scaleOf(v)*2*tan(LENS/2)))});
  for(const k of keys)if(state[k]===undefined){state[k]=goal[k];speed[k]=0}
  arrived=false;
 }
 // Before the story starts, the body is still closed.
 const wanted=()=>live&&!begun?{}:view().layers;
 function fly(dt){
  let rest=0;
  for(const k of keys){
   speed[k]+=(7.6*(goal[k]-state[k])-5.5*speed[k])*dt;state[k]+=speed[k]*dt;
   rest=max(rest,abs(goal[k]-state[k]),abs(speed[k])*.4);
  }
  const target=wanted(),want=Object.fromEntries(Object.keys(layer).map(k=>[k,target[k]||0])),free=may(want,layer);
  for(const k in layer){
   if(free[k]??true)layer[k]+=max(-1.6*rate[k]*dt,min(rate[k]*dt,want[k]-layer[k]));
   rest=max(rest,abs(want[k]-layer[k]));
  }
  return rest<.03;
 }
 function send(){
  if(!opened||busy)return;
  busy=true;sent=performance.now();fresh=arrived;
  const w=scene.clientWidth,h=scene.clientHeight,sway=.035*sin(time*.45),step={};
  for(const k in layer)step[k]=ease(layer[k]);
  worker.postMessage({type:'draw',time,turn:state.turn+turnBy+sway,tilt:max(-.5,min(.9,state.tilt+tiltBy)),far:exp(state.far),at:[state.x,state.y,state.z],
   shift:(area.x+area.w/2)/w-.5,rise:.5-(area.y+area.h/2)/h,step,names:labels.map(l=>l.mark),w:width,h:height,sure:!root.classList.contains('live')});
 }
 /* Whoever is already looking at the still picture sees the same moment come alive: the same layers are off, and the
    viewer stands where the picture was taken. Seen for a while, the picture stays; otherwise the story begins. */
 const inView=()=>{const box=scene.getBoundingClientRect();return box.top<innerHeight*.9&&box.bottom>innerHeight*.1};
 let before=0,frames=0,same=false;
 function alike(){
  if(!begun){begun=true;if(!root.dataset.seen){playing=true;moment=0}}
  same=true;Object.assign(layer,view().layers);for(const k of keys)delete state[k];show();
 }
 function drawn({names:asked,marks:at}){
  busy=false;
  const now=performance.now();
  if(!live)return;
  if(root.classList.contains('live'))pace.frame(now-sent,level);
  // The still picture leaves once the scene has had time to show a few frames of its own.
  if(!root.classList.contains('live')){canvas.hidden=false;if(++frames<4)return;if(!same&&inView()){alike();frames=2;return}root.classList.add('live');tell()}
  const ready=fresh&&arrived&&asked.length===labels.length&&asked.every((n,i)=>n===labels[i].mark);
  root.classList.toggle('moving',!ready);
  if(ready){const w=scene.clientWidth,h=scene.clientHeight;draw2D(at.map(([x,y])=>[w*(.5+x/2),h*(.5-y/2)]),turnBy*180/PI,points?min(.1,(now-before)/1000):0);points=at;before=now}
 }
 const HOLD=3; // seconds for a moment, once the figure has come to rest
 function move(dt){
  time+=dt;
  // The story starts once the figure is well inside the window.
  if(!begun&&opened){const box=scene.getBoundingClientRect();if(box.top<innerHeight*.5&&box.bottom>innerHeight*.4){begun=playing=true;moment=0;show()}}
  let there=true;
  for(let i=0;i<4;i++)there=fly(dt/4)&&there;
  arrived=there&&begun;
  if(playing&&arrived&&!drag){
   waited+=dt;beats[moment].style.setProperty('--go',min(1,waited/HOLD).toFixed(3));
   if(waited>HOLD){if(moment<2){moment++;show()}else playing=false}
  }
  quiet=max(0,quiet-dt);
  if(!drag){turnBy+=spin*dt;spin*=exp(-2.6*dt);if(!quiet){const k=1-exp(-1.3*dt);turnBy-=turnBy*k;tiltBy-=tiltBy*k}}
  turnBy=max(-swing[0],min(swing[0],turnBy));
  send();
  return level===3?60:30;
 }

 /* The worker starts when the figure is about one window away, and is handed back further off. */
 function doze(){
  if(!worker)return;
  worker.terminate();worker=null;opened=busy=same=false;frames=0;
  root.classList.remove('live');canvas=window.portfolioFX.renew(canvas);listen();show();
 }
 function retreat(){
  failed=true;live=opened=false;begun=true;playing=false;moment=2;worker?.terminate();worker=null;
  root.classList.remove('live');canvas.hidden=true;show();tell();
 }
 function wake(){
  if(worker||failed||level<2)return;
  if(!window.Worker||!canvas.transferControlToOffscreen||!window.DecompressionStream){retreat();return}
  try{
   worker=new Worker('atlas-world.js'+revision);
   worker.onerror=event=>{event.preventDefault();retreat()};
   worker.onmessage=({data})=>{
    if(data.type==='drawn')drawn(data);
    else if(data.type==='picked')picked(data);
    else if(data.type==='ready'){
     opened=true;marks=data.marks;pace.begin();
     for(const k of keys)delete state[k];
     if(inView())alike();else show();
    }
    else{if(/WebGL2/.test(data.reason))window.portfolioFX.flatten();retreat()}
   };
   const surface=canvas.transferControlToOffscreen();
   worker.postMessage({type:'open',canvas:surface,anyGPU:!!window.stageAnyGPU,level:innerWidth<760?2:level,body},[surface]);
  }catch{retreat()}
 }
 let close=false;
 window.portfolioFX.nearby(root,()=>{close=true;wake()},()=>{close=false;doze()},'90% 0px');
 // Seen for a while as a still picture: then it must not jump back to the first moment.
 new IntersectionObserver((entries,watcher)=>{
  if(!entries.some(e=>e.isIntersecting))return;
  watcher.disconnect();setTimeout(()=>{if(!opened)root.dataset.seen=1},1200);
 },{threshold:.4}).observe(scene);
 window.portfolioFX.watch(scene,(visible,quality)=>{
  const was=live;
  level=quality;live=quality>1&&!failed;
  if(live&&close)wake();
  if(!live){root.classList.remove('live');canvas.hidden=true;frames=0;playing=false;if(quality<2)doze()}
  if(was!==live){told=null;if(!live){if(!begun)moment=2;begun=true}show();tell()}
 },dt=>opened?move(dt):8,true);

 /* Pointer, touch and keyboard. A vertical swipe still scrolls the page. */
 let asked=0,answered=0,last=0,kept=null,finger=[0,0];
 const spotOf=event=>{const box=canvas.getBoundingClientRect();return {x:(event.clientX-box.left)/box.width*2-1,y:1-(event.clientY-box.top)/box.height*2}};
 function find(event,keep){
  if(!opened||!arrived)return;
  const spot=spotOf(event);kept=keep;last=performance.now();
  finger=[(spot.x+1)/2*scene.clientWidth,(1-spot.y)/2*scene.clientHeight];worker.postMessage({type:'pick',id:++asked,...spot});
 }
 function picked({id,name}){
  answered=max(answered,id);
  if(id!==asked)return;
  let found=name?atlas&&labels.find(l=>l.name===nameOf(name))||{name,lit:[name],mark:''}:null;
  if(name==='skin'){ // the skin has no parts, so the closest landmark answers
   const near=labels.filter(l=>l.p&&!l.away).map(l=>[hypot(l.p[0]-finger[0],l.p[1]-finger[1]),l]).sort((a,b)=>a[0]-b[0])[0];
   found=atlas&&body==='head'&&page===0&&near&&near[0]<.13*scene.clientHeight?near[1]:null;
  }
  canvas.style.cursor=found?'pointer':'';
  if(kept)pin(found&&pinned&&pinned.name===found.name?null:found);else hint(found);
 }
 function listen(){
  canvas.addEventListener('pointermove',event=>{
   if(drag&&event.pointerId===drag.id){
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y,gap=max(8,event.timeStamp-drag.t);
    drag.way+=hypot(dx,dy);
    if(drag.way<5)return;
    turnBy=max(-swing[0],min(swing[0],turnBy-dx*.007));tiltBy=max(-.5,min(swing[1],tiltBy+dy*.004));
    spin=.6*spin+.4*max(-3,min(3,-dx*.007/gap*1000));
    Object.assign(drag,{x:event.clientX,y:event.clientY,t:event.timeStamp});quiet=4;
   }else if(event.pointerType==='mouse'&&answered===asked&&performance.now()-last>90)find(event,false);
  });
  canvas.addEventListener('pointerleave',()=>{asked++;answered=asked;hint(null);canvas.style.cursor=''});
  canvas.addEventListener('pointerdown',event=>{
   if(event.button)return;
   drag={id:event.pointerId,x:event.clientX,y:event.clientY,t:event.timeStamp,way:0};spin=0;canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointerup',event=>{if(drag?.id===event.pointerId&&drag.way<5)find(event,true)});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,event=>{if(drag?.id===event.pointerId){if(drag.way>=5)quiet=4;drag=null}});
  canvas.addEventListener('keydown',event=>{
   if(event.ctrlKey||event.altKey||event.metaKey)return;
   const turns={ArrowLeft:-1.5,ArrowRight:1.5};
   if(event.key==='Home')spin=turnBy=tiltBy=0;
   else if(turns[event.key]){spin=turns[event.key];quiet=4}
   else return;
   event.preventDefault();
  });
 }
 listen();
 root.addEventListener('keydown',event=>{if(event.key==='Escape'&&(pinned||pointed))pin(null)});

 root.classList.add('ready');
 show();tell();
 const again=()=>{measure();aim();if(!root.classList.contains('live'))picture()};
 new ResizeObserver(again).observe(scene);
 document.fonts?.ready.then(again);
}
for(const key in figures){const root=document.querySelector('.case.'+key);if(root)start(root,key)}
// "See other profiles" opens the chart of the stroke study.
document.querySelector('.case [data-chart]')?.addEventListener('click',event=>document.querySelector(`[data-proof=${event.currentTarget.dataset.chart}]`)?.click());
})();
