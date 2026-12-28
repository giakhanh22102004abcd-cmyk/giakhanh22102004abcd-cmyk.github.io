/* The four large scenes. Each is a 3D film that acts out a whole project, from the first look to the last
   step: a camera scans a durian tree, photographs a leaf, the AI marks and names the disease, the phone
   tells the grower and the tree is fenced off. Whichever scene fills the window plays, the others wait.
   The films carry no words. Names and captions are part of the page and follow the clock of the film, so
   they stay sharp and exist in both languages. opening-marks.js says where the named things are in the
   picture. Every machine that plays a video can show all of this. On a machine that can draw 3D the visitor
   can also stop the film and turn its scene right there, see live.js: the names stay on their things. */
(()=>{
'use strict';
const films=window.projectFilms?.films,marks=window.openingMarks;
if(!films||!marks)return;
const {min,max,abs,hypot}=Math,revision=new URL(document.currentScript.src).search,line=navigator.connection;
const calm=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:760px)');

/* film: the name of the file. seconds: how long each step lasts, its sentence comes from films.js.
   names: text, its place on the wide and on the square picture (0 to 1), and the kind. find is the result,
   say a message to a person, row a line of a list, whose place is its left edge. A second text is smaller. */
const stories={
 leaf:{film:'leaf',seconds:[4.2,4,5,4.6,6.8],
  names:[
   [tr('Camera trong vườn','Orchard camera'),[.90,.40],[.79,.50]],
   [tr('Lá nghi bệnh','Suspicious leaf'),[.485,.23],[.25,.17]],
   [tr('Thán thư','Anthracnose'),[.905,.36],[.79,.73],'find',tr('bệnh do nấm','a fungal disease')],
   [tr('Bệnh thán thư,\nđộ chắc 99,1%','Anthracnose,\n99.1% sure'),[.55,.22],[.84,.12],'say'],
   [tr('Khoanh vùng cây bệnh','The sick tree is fenced off'),[.89,.66],[.70,.90]]
  ]},
 hive:{film:'hive',seconds:[4.2,4.2,4.4,4.2,7.4],
  names:[
   [tr('Máy ghi tiếng ong','Hive audio recorder'),[.89,.26],[.74,.13]],
   [tr('522 con số','522 numbers'),[.90,.25],[.72,.20],'find',tr('từ một phút tiếng ong','from one minute of sound')],
   [tr('Khác lúc tổ còn khỏe','Unlike when it was healthy'),[.88,.22],[.68,.16],'find'],
   [tr('Nghi có vấn đề\nvề ong chúa','Something may be\nwrong with the queen'),[.55,.22],[.84,.12],'say'],
   [tr('Ong chúa','The queen'),[.93,.50],[.80,.60]]
  ]},
 health:{film:'health',seconds:[4.2,4.6,3.8,5.4,4.8],rest:[3.5],
  names:[
   [tr('Một bảng là một cây quyết định','One board is one decision tree'),[.88,.15],[.68,.09]],
   [tr('300 cây quyết định','300 decision trees'),[.70,.15],[.5,.10],'find'],
   [tr('6,3%','6.3%'),[.90,.30],[.76,.13],'find',tr('vượt mức cần lưu ý 3,5%','above the 3.5% attention level')],
   [tr('Tăng huyết áp +1,6','High blood pressure +1.6'),[.825,.16],[.62,.06],'row'],
   [tr('Hút thuốc +1,5','Smoking +1.5'),[.825,.235],[.62,.13],'row'],
   [tr('Tuổi +0,9','Age +0.9'),[.825,.31],[.62,.20],'row'],
   [tr('Mỡ máu cao +0,7','High cholesterol +0.7'),[.825,.385],[.62,.27],'row'],
   [tr('Không đái tháo đường −0,3','No diabetes −0.3'),[.90,.46],[.70,.075]],
   [tr('6,3%: nên mời\nkhám chuyên sâu','6.3%: invite for\na full check-up'),[.93,.34],[.80,.09],'say']
  ]},
 m1:{film:'airway',seconds:[4.4,4.4,4,4.6,4.6],
  names:[
   [tr('Dị vật chặn đường thở','An object blocks the airway'),[.87,.30],[.77,.085],'find'],
   [tr('Phổi không nhận được khí','No air reaches the lungs'),[.87,.60],[.75,.87],'find'],
   [tr('Không khí xuống phổi trở lại','Air reaches the lungs again'),[.885,.42],[.74,.13]],
   [tr('Gọi 115 ngay','Call 115 at once'),[.90,.26],[.78,.12],'find']
  ]}
};
for(const s of Object.values(stories)){s.starts=s.seconds.map((_,i)=>s.seconds.slice(0,i).reduce((a,b)=>a+b,0));s.total=s.seconds.reduce((a,b)=>a+b,0)}

const shape=()=>narrow.matches?'square':'wide';
/* A film starts by itself unless the visitor or the machine asks for quiet. */
const lively=()=>!calm.matches&&!line?.saveData&&document.documentElement.dataset.fxChoice!=='off';
const kit=window.projectFilms.live,scenes=[];
let front=null,arrived=document.readyState==='complete'; // the scene that fills most of the window, and whether the page itself is there

const whole=new IntersectionObserver(choose,{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
function choose(){
 if(!arrived)return;
 let best=null,most=innerHeight*.3;
 for(const s of scenes){const r=s.screen.getBoundingClientRect(),h=(min(r.bottom,innerHeight)-max(r.top,0))*(s===front?1.15:1);if(h>most){most=h;best=s}}
 if(best===front)return;
 const before=front;front=best;before?.sync();best?.sync();
}
for(const opening of document.querySelectorAll('.opening'))stage(opening);
// The first film waits until the page itself has arrived.
if(arrived)choose();else addEventListener('load',()=>{arrived=true;choose();for(const s of scenes)s.sync()},{once:true});
function stage(opening){
const id=opening.dataset.scene,story=stories[id],steps=films[id].steps;
const pick=s=>opening.querySelector(s),screen=pick('.screen'),telling=pick('.telling'),intro=pick('.intro');
const caption=pick('.telling-now span'),list=pick('.telling-steps'),note=pick('.telling-note'),toggle=pick('.telling-play'),turner=pick('.telling-turn');
let wanted=lively(),live=null,places=null,resting=false,step=-1,reel={shape:shape(),box:pick('.reel'),video:null},labels=[],clock=0,close=false;
const me={screen,sync,rest(){if(live){leave();wanted=lively()}unload()}};scenes.push(me);

/* The names on the film */
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),layer=document.createElement('div');
layer.className='names';layer.setAttribute('aria-hidden','true');layer.append(svg);screen.append(layer);
const draw=(name,parent)=>parent.appendChild(document.createElementNS('http://www.w3.org/2000/svg',name));
function rename(){
 for(const l of labels){l.tag.remove();l.group?.remove()}
 labels=story.names.map(([text,wide,square,kind='',small],i)=>{
  const tag=document.createElement('span'),mark=marks[story.film][i];tag.className=kind;tag.textContent=text;
  if(small)tag.append(Object.assign(document.createElement('small'),{textContent:small}));
  layer.append(tag);
  let group=null,path,dot;
  if(mark.wide){tag.dataset.goes='';tag.addEventListener('click',()=>live?.visit(i))} // in a turned scene the name leads to its thing
  if(mark.wide&&kind!=='say'){group=draw('g',svg);path=draw('path',group);dot=draw('circle',group);dot.setAttribute('r',4)}
  return {tag,mark,wide,square,group,path,dot,on:false};
 });
 lay();
}
/* Where object-fit puts the film, and the part of it that no words cover. */
let film={x:0,y:0,w:1,h:1};
function lay(){
 const w=screen.clientWidth,h=screen.clientHeight,ratio=shape()==='wide'?2:1,fw=max(w,h*ratio),fh=fw/ratio;
 const [ox,oy]=getComputedStyle(reel.box.querySelector('img')).objectPosition.split(' ').map(v=>parseFloat(v)/100);
 film={x:(w-fw)*ox,y:(h-fh)*oy,w:fw,h:fh};
 const box=screen.getBoundingClientRect(),over=getComputedStyle(screen).position==='absolute';
 // Beside the words of the first scene. In the others the words stand lower than any name.
 const words=intro.getBoundingClientRect(),left=over&&words.top<box.top+h/2?max(10,words.right-box.left+14):10,top=over?document.getElementById('header').offsetHeight+6:8,bottom=over?telling.getBoundingClientRect().top-box.top-10:h-62;
 const row=l=>l.tag.className.includes('row'),longest=max(0,...labels.filter(row).map(l=>l.tag.offsetWidth));
 for(const l of labels){
  const [u,v]=l[shape()],a=l.tag.offsetWidth/2,b=l.tag.offsetHeight/2;
  l.x=row(l)?min(w-10-longest,film.x+u*film.w)+a:max(left+a,min(w-10-a,film.x+u*film.w));l.y=max(top+b,min(bottom-b,film.y+v*film.h));l.a=a;l.b=b;
 }
 // The reasons stand one under the other, evenly, also on a low window that pushes the first one down.
 const lines=labels.filter(l=>row(l)&&l.b),step=max((lines.at(-1)?.y-lines[0]?.y)/max(1,lines.length-1)||0,2*lines[0]?.b+5||0);lines.forEach((l,k)=>{l.y=lines[0].y+k*step});
 for(const l of labels){l.tag.style.left=l.x.toFixed(1)+'px';l.tag.style.top=l.y.toFixed(1)+'px'}
 tie(clock);
}
function tie(t){
 for(const [n,l] of labels.entries()){
  const p=places?.[n],lost=p===false||!!places&&!!l.group&&!(p&&p[0]>0&&p[0]<1&&p[1]>0&&p[1]<1),on=t>=l.mark.from&&t<=l.mark.to&&!lost;
  if(on!==l.on){l.on=on;l.tag.classList.toggle('on',on);l.group?.classList.toggle('on',on)}
  if(!l.group||t<l.mark.start||t>l.mark.to+.4)continue;
  if(places){if(!lost)point(l,p[0]*screen.clientWidth,p[1]*screen.clientHeight);continue}
  const track=l.mark[shape()],at=max(0,min(track.length/2-1.001,(t-l.mark.start)*5)),i=at|0,k=at-i,read=n=>(track[2*i+n]+(track[2*i+2+n]-track[2*i+n])*k)/1000;
  point(l,film.x+read(0)*film.w,film.y+read(1)*film.h);
 }
}
// The line from a name to the place x, y of its thing.
function point(l,x,y){
 const dx=x-l.x,dy=y-l.y,cut=min(l.a/max(.01,abs(dx)),l.b/max(.01,abs(dy)));
 // The rows of a list have no ground of their own, so their lines leave from the left end and cross no other row.
 // On a phone the rows stand too close to their things for lines. They come up together with them.
 const row=l.tag.classList.contains('row');if(row&&shape()==='square'){l.path.setAttribute('d','');l.dot.style.opacity=0;return}
 const from=!row?[l.x+dx*cut,l.y+dy*cut]:x<l.x-l.a-10?[l.x-l.a-7,l.y+2]:[max(x,l.x-l.a+4),l.y+l.b];
 l.path.setAttribute('d',cut<1?`M${from[0].toFixed(1)} ${from[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`:'');
 l.dot.setAttribute('cx',x.toFixed(1));l.dot.setAttribute('cy',y.toFixed(1));l.dot.style.opacity=hypot(dx,dy)>max(l.a,l.b)?1:0;
}

/* The caption and the five steps, which show how far the film is */
const stills=kit.rests(story.starts,story.seconds,marks[story.film].map(m=>[m.from,m.to]),story.rest);
[...list.children].forEach((item,i)=>{const button=item.firstChild;button.setAttribute('aria-label',steps[i]);button.title=steps[i];button.addEventListener('click',()=>{wanted=true;jump(live?stills[i]:story.starts[i]+.03)})});
function show(t){
 clock=t;
 let i=story.starts.length-1;while(i&&t<story.starts[i]-.02)i--;
 if(i!==step){
  step=i;caption.textContent=steps[i];
  [...list.children].forEach((item,n)=>{item.className=n===i?'on':n<i?'done':'';if(n===i)item.firstChild.setAttribute('aria-current','step');else item.firstChild.removeAttribute('aria-current')});
 }
 list.children[i].style.setProperty('--go',min(1,(t-story.starts[i])/story.seconds[i]).toFixed(3));
 tie(t);
}

/* The films. A sharper copy goes to large screens on a good line. */
function address(){
 const file='assets/opening/'+story.film+'-'+shape();
 if(shape()==='square')return file+'.mp4'+revision;
 const sharp=screen.clientWidth*min(2,devicePixelRatio||1)>1420&&!line?.saveData&&!/[23]g/.test(line?.effectiveType||'');
 return file+(sharp?'':'-small')+'.mp4'+revision;
}
function thread(r){
 const video=document.createElement('video');
 // A phone only opens the film of the next scene. The rest of it comes once somebody looks at it.
 Object.assign(video,{muted:true,playsInline:true,loop:true,disablePictureInPicture:true,preload:front===me||shape()==='wide'?'auto':'metadata',tabIndex:-1});
 video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
 video.src=address();r.video=video;r.shape=shape();r.box.append(video);
 video.addEventListener('playing',()=>{r.box.classList.add('live');if(r===reel){state();watch(r)}setTimeout(()=>{if(front===me&&!video.paused)kit.ahead(story.film)},1500)});
 video.addEventListener('pause',()=>{if(r===reel)state()});
 // The sentence follows the pictures; on a machine that is too busy to announce each of them it follows the clock.
 for(const type of ['seeked','timeupdate'])video.addEventListener(type,()=>{if(r===reel)show(video.currentTime)});
 video.addEventListener('error',()=>{if(r===reel&&r.video===video){wanted=false;opening.classList.add('still');state()}});
 return r;
}
function watch(r){
 if(r!==reel||!r.video||r.video.paused)return;
 show(r.video.currentTime);
 if(r.video.requestVideoFrameCallback)r.video.requestVideoFrameCallback(()=>watch(r));else requestAnimationFrame(()=>watch(r));
}
// A scene far from the window gives its film back. Its picture stays.
function unload(){
 const v=reel.video;if(!v)return;
 reel.video=null;reel.box.classList.remove('live');v.pause();v.removeAttribute('src');v.load();v.remove();show(0);
}
function jump(t){
 if(live){live.seek(t);return}
 if(!reel.video)thread(reel);
 const v=reel.video,set=()=>{v.currentTime=t;sync()};
 if(v.readyState)set();else{v.addEventListener('loadedmetadata',set,{once:true});sync()}
 show(t);
}
function sync(){
 const covered=!!document.querySelector('dialog[open]'),seen=front===me;
 // A project page over the scene stops it as well. It goes on when the page is closed.
 if(live){if((covered||!seen)&&live.playing){live.play(false);resting=true}else if(!covered&&seen&&resting){resting=false;live.play(true)}}
 // The film of the next scene is fetched while this one still plays.
 if(arrived&&wanted&&close&&!live&&!reel.video&&!covered)thread(reel);
 if(wanted&&!live&&seen&&!document.hidden&&!covered){
  if(!reel.video)thread(reel);
  reel.video.preload='auto';
  if(reel.video.paused)reel.video.play().catch(error=>{if(error.name==='NotAllowedError'){wanted=false;state()}});
 }else reel.video?.pause();
 state();
}
function state(){
 const on=live?live.playing:wanted&&!(reel.video?.paused&&front!==me),text=on?tr('Dừng phim','Pause the film'):tr('Phát phim','Play the film');
 toggle.dataset.on=String(on);toggle.setAttribute('aria-label',text);toggle.title=text;
}
toggle.addEventListener('click',()=>{if(live){live.play(!live.playing);state();return}wanted=!wanted;sync()});
/* "Turn it": the film stops and the scene of the same moment takes its place. */
const face=on=>{turner.innerHTML=(on?kit.film:kit.turn)+`<span>${on?tr('Về phim','Back to film'):tr('Xoay 360° và tự thử','Turn it and try it')}</span>`};
// Leaves the scene. The film goes on from the moment that it showed.
function leave(){const t=live?live.t:0;live?.close();live=places=null;resting=false;face(false);turner.disabled=false;screen.classList.remove('waiting');return t}
async function enter(){
 const resume=wanted;wanted=false;sync();turner.disabled=true;screen.classList.add('waiting');const note=kit.announce(screen);
 const cannot=reason=>{note.remove();kit.refused(reason);live=places=null;broken=true;offer();screen.classList.remove('waiting');caption.textContent=tr('Máy này chưa dựng được cảnh 3D, phim vẫn xem bình thường.','This machine cannot build the 3D scene. The film still plays.');wanted=resume;sync()};
 kit.ahead(story.film,true);let open;try{({open}=await kit.load())}catch{cannot();return}
 // Only one scene is alive at a time.
 dispatchEvent(new CustomEvent('gk-scene',{detail:screen}));
 live=open(screen,{name:story.film,shape:shape(),rests:stills,label:steps[max(0,step)],total:story.total,time:reel.video?.currentTime||clock,before:layer,seat:row=>telling.append(row),
  part:()=>{const w=screen.clientWidth,h=screen.clientHeight;return [film.w/w,film.h/h,-film.x/w,-film.y/h]},
  onTime:show,onPlaces:list=>{places=list;tie(clock)},onFail:cannot,onReady:()=>{turner.disabled=false;screen.classList.remove('waiting');face(true);show(live.t);state();live.focus()}});
 state();
}
// The button comes and goes with the effects switch.
let broken=false;const offer=()=>{const can=!!live||!broken&&kit.can();turner.hidden=!can;opening.classList.toggle('graspable',can)};
if(kit){
 face(false);turner.addEventListener('click',()=>{if(live){const t=leave();wanted=true;jump(t)}else enter()});
 kit.grasp(screen,()=>{if(!live&&!turner.hidden&&!turner.disabled)enter()});offer();kit.offers.add(offer);
}
addEventListener('gk-scene',e=>{if(live&&e.detail!==screen){const t=leave();wanted=lively();clock=t;sync()}});
// Another shape of window has another film.
narrow.addEventListener('change',()=>{if(live){leave();wanted=true}unload();reel.shape=shape();rename();sync()});
new IntersectionObserver(([entry])=>{close=entry.isIntersecting;if(close)sync()},{rootMargin:'70% 0px'}).observe(screen);
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)me.rest()},{rootMargin:'220% 0px'}).observe(screen);
whole.observe(screen);
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.getElementById('panel'),{attributeFilter:['open']});
document.addEventListener('close',sync,true);
let choice=document.documentElement.dataset.fxChoice;
new MutationObserver(()=>{const now=document.documentElement.dataset.fxChoice;if(now!==choice){choice=now;wanted=lively();sync()}}).observe(document.documentElement,{attributeFilter:['data-fx-choice']});
{const size=new ResizeObserver(lay);size.observe(opening);size.observe(telling)}
document.fonts?.ready.then(lay);
rename();show(0);state();opening.classList.add('ready');
}
})();
